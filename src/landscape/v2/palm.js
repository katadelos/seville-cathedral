import * as T from 'three'
import {V,up,radial,random,Batch,limb} from './wood.js'
import {leafAtlas} from './leaves.js'
import {canopyMaterial,specimenBark} from './treeMaterials.js'

function pinna(g,rand){
  for(const side of [-1,1]){
    g.beginPath()
    g.moveTo(0,0)
    g.lineTo(side*131,0)
    g.bezierCurveTo(side*279,63,side*(176+rand()*55),358,0,505)
    g.fillStyle=side>0?'#c7cfa2':'#95a477'
    g.fill()
  }
  return []
}

// Phoenix. The old leaf bases spiral up the stem in the same order as
// the opening fronds. A midrib carries two ranks of pleated leaflets.
export function datePalm(scene,seed){
  const rand=random(seed),wood=new Batch(scene),lean=rand()*.52-.22
  const at=y=>new V(y*lean*.12+.13*Math.sin(.71*y),y,.16*Math.sin(.45*y))
  const radius=y=>.289+.17*Math.exp(-1.64*y)+.115*Math.exp(-((y-8.3)**2))
  const axis=Array.from({length:75},(_,i)=>at(i*.12))
  limb(wood,axis,axis.map(p=>radius(p.y)),20,0xb49a74,.4)
  const turn=Math.PI*(3-Math.sqrt(5))
  for(let i=0;i<312;i++){
    const angle=turn*i,y=.13+i*.027,r=radius(y),p=at(y)
    const depth=.035+rand()*.043+.092*(y/8.5)**9
    const q=(t,h,d)=>p.clone().addScaledVector(radial(t+angle),r+d).addScaledVector(up,h)
    const base=wood.p.length/3,c=new T.Color(i%4===0?0x9a7953:0xb29875)
    wood.point(q(0,-.158,-.014),c,.51)
    wood.point(q(-.389,0,.013),c,.8)
    wood.point(q(.389,0,.013),c,.9)
    wood.point(q(0,.105,-.013),c,.62)
    wood.point(q(0,.048+depth*.41,depth),c,1.16)
    for(const [a,b] of [[0,1],[1,3],[3,2],[2,0]])wood.index.push(base+a,base+b,base+4)
  }
  const position=[],color=[],twigOffset=[],uv=[],indices=[]
  for(let j=0;j<48;j++){
    const age=j/47,a=turn*(312+j)+.18*rand()
    const out=radial(a),side=out.clone().cross(up),foot=at(8.28+.57*age)
    const length=3.49+.86*Math.sin(age*3.6)+.56*rand()
    const lift=-.16+1.64*age+rand()*.23,fall=1.5-.95*age+.3*rand(),twist=rand()*.48-.24
    const path=[foot]
    for(let k=1;k<=22;k++){
      const t=(k-.5)/22,theta=lift-fall*t
      const v=out.clone().multiplyScalar(Math.cos(theta)).addScaledVector(up,Math.sin(theta))
      v.addScaledVector(side,t*twist)
      path.push(path.at(-1).clone().addScaledVector(v,length/22))
    }
    limb(wood,path,path.map((_,i)=>.008+.091*(1-i/22)**2.52),6,age<.12?0xc4a568:0xd1c57b,.2)
    const green=new T.Color().setHSL(age<.08?.111:.207+rand()*.038,.32+.2*rand(),.29+.114*age+rand()*.064,T.SRGBColorSpace)
    for(let k=0;k<46;k++)for(const sign of [-1,1]){
      const t=.125+.86*(k+rand()*.74)/46,i=Math.floor(t*22)
      const p=path[i].clone().lerp(path[i+1],t*22-i)
      const dir=path[i+1].clone().sub(path[i]).normalize()
      const normal=side.clone().cross(dir).normalize()
      const len=.112+(.384+.24*rand())*Math.sin(t*3.12)**.64
      const v=side.clone().multiplyScalar(sign).addScaledVector(dir,.32+.89*t+.35*rand())
        .addScaledVector(normal,.61*rand()-.15).normalize()
      const w=normal.clone().cross(v).normalize(),tile=k%4
      const width=.042+.029*rand(),sag=.28+.32*rand()
      const col=green.clone().multiplyScalar(.69+rand()*.56)
      for(const u of [0,.56,1])for(const b of [-1,0,1]){
        const offset=v.clone().multiplyScalar(u*len).addScaledVector(w,b*width*.5)
          .addScaledVector(normal,Math.abs(b)*.011).addScaledVector(up,-sag*u*u*len)
        twigOffset.push(...offset)
        position.push(...offset.add(p))
        color.push(...col.clone().multiplyScalar((.7+u*.41)*(1+.15*b)))
        uv.push((tile%2+.5+.49*b)/2,(1-Math.floor(tile/2)+u)/2)
        if(u&&b!==-1){
          const n=position.length/3-1
          indices.push(n-4,n-3,n,n-4,n,n-1)
        }
      }
    }
  }
  wood.finish(scene,'Phoenix · trunk, leaf bases and rachises',new V(),1,specimenBark('palm'))
  const g=new T.BufferGeometry()
  g.userData.blade=true
  for(const [name,array] of Object.entries({position,color,twigOffset,uv}))
    g.setAttribute(name,new T.Float32BufferAttribute(array,name==='uv'?2:3))
  g.setIndex(indices)
  g.computeVertexNormals()
  const fronds=new T.Mesh(g,canopyMaterial(leafAtlas(rand,pinna,'palm'),false,.29))
  fronds.name='Phoenix · pinnae'
  scene.add(fronds)
}
