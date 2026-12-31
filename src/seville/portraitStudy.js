import * as T from 'three'
import {posedBody,headPose} from '../activity/people/posedBody.js'
import {sculpt} from '../activity/people/figure.js'
import {head} from '../activity/people/heads.js'

// In the paintings the heads of Oxford's living models replace the small
// relief faces. Resolve the entire pose into a depth buffer, including
// finger contacts, before painting it onto the canvas. A single study
// serves several differently sized panels without keeping a mesh alive.
const pi=Math.PI,{sin,cos}=Math
const studies=new Map(),models=new Map()
const open=[[-.611,1.491,.224],[.532,1.534,.236]]
const fold=[[-.028,1.273,.242],[.036,1.269,.253]]
const child=[[-.265,1.102,.372],[.245,1.184,.254]]
const speak=[[-.21,1.052,.273],[.261,1.445,.32]]
const jewel='#f2b740',ivory='#ffefca',lake='#c73921',blue='#185279',olive='#767749'
const roles={
  antonio:[2,'#945933','#644535',[[-.406,1.619,.272],[.231,1.282,.401]],-.538,-.643,-.27],
  francisco:[0,'#895537','#714928',open,-.26,-.536,.21],
  mother:[6,blue,lake,fold,-.243,.313,.168],
  dolorosa:[7,'#182344',ivory,fold,-.34,.642,.247],
  antigua:[6,'#d1b47c','#ebe1bd',child,.162,.197,-.294],
  young:[8,ivory,'#fff4e3',[[-.415,1.17,.369],[.43,1.407,.327]],-.362,.257,-.09],
  herald:[6,'#f1c480',lake,open,.148,.365,-.37],
  elder:[4,lake,olive,speak,-.357,.142,.213],
  disciple:[1,olive,'#eeac55',fold,.423,.149,.216],
  james:[0,lake,ivory,[[-.252,1.794,.176],[.28,1.084,.312]],-.156,-.09,-.342],
  john:[1,'#914735',olive,[[-.435,1.486,.257],[.277,.87,.25]],-.288,.282,-.42],
  christ:[0,ivory,lake,speak,.112,.11,-.482],
  calvary:[0,ivory,ivory,[[-.849,1.485,.03],[.849,1.485,.03]],.04,.454,-.331],
  andrew:[4,'#ad5338',ivory,open,-.124,-.265,.279],
  luke:[2,'#b67c39','#203755',fold,-.397,.177,.47]
}

function garment(name,veil){
  const pen=sculpt(0),{joint,loft,line,surface}=pen
  const raised=['herald','young','james','francisco'].includes(name)
  const friar=name==='francisco'||name==='antonio',kneel=name==='antonio'
  const short=name==='young'||name==='herald'
  const hem=kneel?.332:short?.212:.028
  const rows=[[hem,.303,.214,-.058],[hem+.047,.301,.204,-.034],[hem+.17,.267,.214],
    [.621,.257,.214,.05],[.754,.203,.176],[.892,.162,.143],[.968,.158,.136],
    [1.033,.161,.136],[1.117,.171,.132],[1.208,.196,.148],[1.279,.216,.147],
    [1.345,.227,.131],[1.389,.186,.115],[1.415,.132,.089],[1.461,.068,.081,.011]]
  joint(0,'robe')
  const fold=(p,t,i)=>{
    const a=9*t+sin(t*3+i*.423)+.17*i
    const d=(.024*cos(a)+.009*cos(2*a)+.007*sin(5*t))*(1-i/19)
    const v=Math.max(0,1-p[1])
    p[0]+=sin(t)*d+v*v*(raised?.235:-.075)
    p[1]+=.018*sin(7*t)+.044*v*sin(2*t)
    p[2]+=cos(t)*d+.064*v*sin(2*t)+.167*(kneel?1:0)*v*cos(t)
  }
  loft(rows,'white',75,fold,true)
  joint(0,'mantle')
  const cloth=(u,v)=>{
    const a=pi+(u-.5)*(5.621-(friar?.45:1.311)*v)
    const r=.115+.128*Math.min(1,v*4.2)+.09*v+.023*cos(14*a+5*v)+.018*cos(5*a-v*2)
    const flare=raised?.517*v*v*(.52-.43*cos(a)):.062*v
    return [r*sin(a)+flare,1.437-(1.427-hem)*v+.032*sin(6*a)+.093*v*cos(3*a)+flare*.714,
      r*cos(a)-.037,'white']
  }
  surface(68,24,cloth)
  joint(0,'edge')
  for(const v of [0,.954,.991])line('white',.012,Array.from({length:63},(_,i)=>cloth(i/62,v)))
  for(const u of [0,1])line('white',.018,Array.from({length:26},(_,i)=>cloth(u,i/25)))
  // Ruched sash sweeping down from one shoulder.
  joint(0,'mantle')
  surface(28,20,(u,v)=>{
    const a=-1.357+u*2.814
    const r=.194-.049*u+.019*sin(v*17+a*1.734)-.021*v
    return [r*sin(a),.814+.491*u+v*.23+.044*cos(2*a),.041+r*cos(a),'white']
  })
  joint(0,'edge')
  if(friar){
    loft([[.953,.178,.168],[.978,.181,.17],[1.003,.179,.169]],'white',35)
    for(const k of [-1,1])line('white',.012,[[.095,.989,.173],[.135,.89,.162],[.106,.327+k*.109,.24]])
  }
  if(veil&&!short){
    joint(3,'mantle')
    loft([[1.228,.213,.124,-.109],[1.39,.18,.123,-.061],[1.576,.123,.113,-.039],
      [1.68,.117,.116,-.004],[1.732,.09,.123,.02],[1.768,.017,.072]],'white',44,fold,true)
    joint(3,'edge')
    line('white',.009,[[-.147,1.293,.071],[-.119,1.509,.099],[-.097,1.677,.131],
      [0,1.736,.149],[.089,1.683,.139],[.117,1.564,.11],[.127,1.301,.071]],0,4,39)
  }
  return pen.finish(()=>{})
}

function paintStudy(name){
  const [model,coat,tunic,hands,yaw,bow,look]=roles[name]
  const lady=model>=5
  if(!models.has(model))models.set(model,head(model).filter(p=>!['spectacles','frock','sideburns'].includes(p.dye)))
  const face=models.get(model)
  const body=posedBody(lady,hands,look,0).filter(p=>p.joint!==3&&Math.abs(p.joint)!==8)
  const colours={mantle:coat,robe:tunic,edge:['antonio','francisco'].includes(name)?ivory:jewel,top:tunic,linen:ivory,
    hair:model===4?'#c2aa86':model===8?'#9f682f':'#523329',whiskers:'#684126',beard:model===4?'#ac9272':'#4f3225'}
  return renderStudy([...body,...garment(name,lady),...face],colours,yaw,bow,look,name)
}

export function renderStudy(parts,colours,yaw,bow,look,name,width=608,height=676,s=320,baseY=height-22){
  const canvas=document.createElement('canvas')
  canvas.width=width;canvas.height=height
  const ctx=canvas.getContext('2d'),pixels=ctx.createImageData(width,height),data=pixels.data
  const depth=new Float32Array(width*height).fill(-20)
  function triangle(v,i,j,k){
    const x=v[i],y=v[i+1],a=v[j]-x,b=v[j+1]-y,c=v[k]-x,d=v[k+1]-y
    const det=a*d-b*c
    if(Math.abs(det)<.001)return
    const x0=Math.max(0,Math.ceil(x+Math.min(a,c,0))),x1=Math.min(width-1,Math.floor(x+Math.max(a,c,0)))
    const y0=Math.max(0,Math.ceil(y+Math.min(b,d,0))),y1=Math.min(height-1,Math.floor(y+Math.max(b,d,0)))
    for(let m=y0;m<=y1;m++)for(let n=x0;n<=x1;n++){
      const u=((n-x)*d-(m-y)*c)/det,w=((m-y)*a-(n-x)*b)/det,t=1-u-w
      if(u<0||w<0||t<0)continue
      const h=m*width+n,z=t*v[i+2]+u*v[j+2]+w*v[k+2]
      if(z<=depth[h])continue
      depth[h]=z
      for(let l=0;l<3;l++)data[h*4+l]=t*v[i+l+3]+u*v[j+l+3]+w*v[k+l+3]
      data[h*4+3]=255
    }
  }
  const point=new T.Vector3(),normal=new T.Vector3()
  const turn=new T.Matrix4().makeRotationY(yaw)
  const nod=new T.Matrix4().makeTranslation(0,1.583,0)
    .multiply(new T.Matrix4().makeRotationX(bow)).multiply(new T.Matrix4().makeTranslation(0,-1.583,0))
  const portrait=turn.clone().multiply(nod).multiply(headPose(look))
  const sun=new T.Vector3(-.507,.672,.478).normalize()
  for(const part of parts){
    const {geometry:g,joint,dye}=part
    const matrix=joint===3?portrait:turn
    const {position:p,color:c}=g.attributes
    const v=new Float32Array(p.count*6)
    const pigment=new T.Color(colours[dye]??'#ffffff').toArray()
    let normals=g.attributes.normal
    if(!normals){
      const tmp=new T.BufferGeometry()
      tmp.setAttribute('position',p);tmp.setIndex(g.index);tmp.computeVertexNormals()
      normals=tmp.attributes.normal
    }
    for(let i=0;i<p.count;i++){
      point.fromBufferAttribute(p,i)
      if(name==='young'&&joint===3){
        point.x*=1.59
        point.y=1.58+1.514*(point.y-1.58)
        point.z*=1.4
      }
      if(name==='young'&&joint!==3){
        point.x*=1.184
        if(point.y<.898)point.y=.898+(point.y-.898)*.73
      }
      point.applyMatrix4(matrix)
      normal.fromBufferAttribute(normals,i).transformDirection(matrix)
      const a=normal.dot(sun),rim=Math.max(0,.38-normal.z)
      const wash=(.307+1.45*Math.max(0,a)+.226*rim)*(.613+.317*Math.min(1.58,point.y))
      const light=joint===3?wash*1.5:wash*(.912+.114*sin(point.x*15+point.y*9))
      const k=6*i
      v[k]=width*.5+s*point.x;v[k+1]=baseY-s*point.y;v[k+2]=point.z
      for(let j=0;j<3;j++){
        const raw=c.array[3*i+j],base=colours[dye]?pigment[j]*(.84+.16*raw):raw
        v[k+j+3]=Math.min(255,Math.sqrt(base*light)*(256-j*8)+[14,6,2][j])
      }
    }
    const ids=g.index.array
    for(let i=0;i<ids.length;i+=3)triangle(v,ids[i]*6,ids[i+1]*6,ids[i+2]*6)
  }
  ctx.putImageData(pixels,0,0)
  return canvas
}

export function sitter(ctx,name,x,feet,h,tilt=0,mirror=false,width=1){
  // The assembled canvases belong to the workshop. Retain neither
  // the intermediate surfaces nor the high-resolution portrait meshes.
  if(!studies.size)queueMicrotask(()=>{studies.clear();models.clear()})
  if(!studies.has(name))studies.set(name,paintStudy(name))
  const canvas=studies.get(name)
  ctx.save()
  ctx.translate(x,feet)
  ctx.rotate(tilt)
  const scale=h/(320*1.73)
  ctx.scale(scale*width*(mirror?-1:1),scale)
  ctx.drawImage(canvas,-canvas.width/2,-canvas.height+22)
  ctx.restore()
}
