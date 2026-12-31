// Oxford's pedestrian joint weights and cloth cutting coordinates.
// Pack the native renderer's vertex columns once per garment and sitter.
import * as T from 'three'
import * as rig from './rig.js'

function blend(y,lo,hi){
  const t=Math.max(0,Math.min(1,(y-lo)/(hi-lo)))
  return t*t*(3-2*t)
}

// Bind adjacent segments through their common seam. Rigid accessories
// use one bone and skip the second sample entirely.
function weights(joint,x,y,z,dye){
  const side=+(joint>0)
  switch(Math.abs(joint)){
    case 0:
      if(dye==='academic'&&y<1.04)return [rig.pelvis,rig.gown,1-blend(y,.62,1.04)]
      // The knot and rear ties hang from the belt. Only the front
      // panel swings forward to clear a knee or the operator's bench.
      if(dye==='apron'&&z<0&&y<.96)return [rig.pelvis]
      if(dye==='apron'&&y<.94)return [rig.pelvis,rig.apron,1-blend(y,.55,.94)]
      // Let each skirt of the coat ride over its thigh. Ease both
      // sides back to the same seam at the vent and button stand.
      if(y<.96&&dye!=='academic'&&dye!=='trousers'&&dye!=='breeches'){
        if(y<.714)return [rig.coatHem,rig.coatHem+1,blend(x,-.053,.053)]
        if(y<=.82)return [rig.coat,rig.coat+1,blend(x,-.064,.064)]
        return [rig.pelvis,rig.coat+(x>0?1:0),1-blend(y,.82,.96)]
      }
      return [rig.pelvis,rig.chest,blend(y,.88,1.24)]
    case 1:{
      const arm=rig.upperArm+1-side
      return y>1.2?[arm,rig.chest,blend(y,1.29,1.38)]:
        [arm,rig.forearm+1-side,1-blend(y,.984,1.086)]
    }
    case 2:case 6:
      if(y<.2)return [rig.boot+side,rig.shin+side,blend(y,.076,.177)]
      return [rig.shin+side,rig.thigh+side,blend(y,.383,.49)]
    case 3:
      // Anchor the same skin under the collar while the jaw turns.
      if(dye==='skin'&&y<1.51&&z<.102)
        return [rig.head,rig.chest,(1-blend(y,1.441,1.51))*(1-blend(z,.067,.102))]
      return [rig.head]
    case 4:return y>.76?[rig.skirt,rig.pelvis,blend(y,.76,.95)]:
      [rig.skirt,rig.frontHem,blend(z,-.16,.1)]
    case 8:return [rig.boot+side,rig.shin+side,blend(y,.09,.18)]
    case 9:return y<.684?[rig.fingers+1-side,rig.tips+1-side,1-blend(y,.659,.684)]:
      [rig.forearm+1-side,rig.fingers+1-side,1-blend(y,.684,.714)]
    case 10:return [rig.parasol]
    case 11:return [rig.bag]
    case 12:return [rig.fingers+1-side]
    default:throw Error('Unknown joint '+joint)
  }
}

// Unroll a half breadth from the centre line to the back seam. Mirrored
// cuts meet at the centre front. Each sleeve has its own fabric axis.
function breadth(joint,x,y,z){
  x=Math.abs(x)
  switch(Math.abs(joint)){
    case 1:{
      // Follow the arm inwards from the elbow. Lay the rounded sleeve
      // cap flat across the grain so checks do not converge on the shoulder.
      const axis=.218-.055*blend(y,1.07,1.34)
      const angle=Math.atan2(Math.abs(x-axis)*(1+.21*blend(y,1.06,1.21)),z-.081*blend(1.04-y,0,.23))
      const arc=.068*angle
      return arc+(.034*Math.PI-z-arc)*blend(y,1.27,1.384)
    }
    case 2:return .074*Math.atan2(Math.abs(x-.092),z)
    case 3:return x+.31*z
    case 4:return .255*Math.atan2(x,z+.067)
    default:return .172*Math.atan2(x,z)
  }
}

const woven=new Set(['top','sleeve','suit','trousers','cap','waistcoat','apron','fichu','edging'])

export function clothing(parts){
  const n=parts.reduce((a,p)=>a+p.geometry.attributes.position.count,0)
  const len=parts.reduce((a,p)=>a+p.geometry.index.count,0)
  const pos=new Float32Array(3*n),norm=new Float32Array(3*n),tint=new Float32Array(3*n)
  const joints=new Uint8Array(4*n),uv=new Float32Array(2*n)
  const indices=n>65535?new Uint32Array(len):new Uint16Array(len)
  let base=0,at=0
  for(const {joint,dye,geometry,expression} of parts){
    const {position,normal,color}=geometry.attributes
    const paint=rig.paints.indexOf(dye)
    if(paint<0)throw Error('Unknown dye '+dye)
    pos.set(position.array,3*base)
    norm.set(normal.array,3*base)
    for(let j=0;j<color.array.length;j++)tint[3*base+j]=color.array[j]*(128/255)
    const cloth=woven.has(dye)
    for(let i=0;i<position.count;i++){
      const x=position.getX(i),y=position.getY(i),z=position.getZ(i)
      let [a,b=a,w=0]=weights(joint,x,y,z,dye)
      if(w===1&&a!==rig.skirt){a=b;w=0}
      const j=base+i
      joints[4*j]=a
      joints[4*j+1]=b
      joints[4*j+2]=Math.round(w*255)
      joints[4*j+3]=paint
      if(expression){
        uv[2*j]=expression[2*i]
        uv[2*j+1]=expression[2*i+1]
      }else if(cloth){
        // Two signed bytes encode the unwrapped breadth. Expression
        // travel occupies the same pair of channels on a living face.
        const span=Math.round(32768*breadth(joint,x,y,z))
        uv[2*j]=(span+128)>>8
        uv[2*j+1]=span<<24>>24
      }
    }
    for(const i of geometry.index.array)indices[at++]=base+i
    base+=position.count
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.BufferAttribute(pos,3))
  g.setAttribute('normal',new T.BufferAttribute(norm,3))
  g.setAttribute('color',new T.BufferAttribute(tint,3))
  g.setAttribute('binding',new T.BufferAttribute(joints,4))
  g.setAttribute('uv',new T.BufferAttribute(uv,2))
  g.setIndex(new T.BufferAttribute(indices,1))
  return g
}
