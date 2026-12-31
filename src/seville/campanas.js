import {Matrix4,DynamicDrawUsage,MathUtils} from 'three'
import {material} from '../architecture/materials.js'
import {repeatRelief} from '../architecture/nearby.js'
import {revolve} from '../architecture/geometry/surfaces.js'
import {carving} from '../architecture/ornament/relief.js'

const iron=material('iron','#43382f'),bronze=material('brass','#584d35')
const wood=material('wood','#5c3926'),cord=material('wood','#795539')
const sides=[-1,1],{smoothstep}=MathUtils

// The casting, headstock and axle share an origin. The clapper hangs
// from a second pivot 0.51 radii below the gudgeons.
function casting(f){
  const body=material('brass','#504638'),edge=material('brass','#887052')
  const cut=[[1.279,.036],[1.247,.267],[1.169,.391],[.77,.482],[.485,.572],[.268,.689],
    [.111,.862],[.057,.866],[0,.914],[.012,1],[.049,1.027],[.091,1.004],
    [.128,.953],[.156,.948],[.199,.884],[.253,.846],[.336,.793],
    [.482,.726],[.667,.657],[.89,.607],[1.122,.561],[1.21,.558],
    [1.269,.533],[1.316,.477],[1.379,.359],[1.415,.209],[1.422,.027]]
  revolve(f,body,cut.map(([v,u])=>[v-1.791,u]),{steps:48,creases:[8,9,12,14,20]})
  for(const [v,u] of [[.142,.958],[.235,.872],[.304,.826],[1.049,.59],[1.095,.58],[1.211,.573]]){
    revolve(f,edge,[[-.024,-.014],[-.014,.008],[.012,.008],[.024,-.014]]
      .map(([a,b])=>[v+a-1.791,u+b]),{steps:40,range:143})
  }
  const g=carving(f,{colour:wood,range:320}),strap=g.tint(iron)
  g.block(0,0,-.287,1.659,.434,.574,.02)
  strap.block(0,.227,-.294,1.735,.087,.588,.015)
  for(const k of sides){
    strap.block(k*.631,0,-.311,.104,.498,.622,.009)
    g.tint(bronze).block(k*.244,-.23,-.139,.089,.521,.278,.009)
    const cross=g.tint(edge)
    cross.tube([[0,-1.081,k*.683],[0,-.738,k*.581]],.026)
    cross.block(0,-.86,k*.598-.034,.299,.041,.068)
    for(const j of sides)g.tint(bronze).oval(k*.612,0,j*.326,.046,.046,.049)
  }
}
function counterweight(f){
  const g=carving(f,{colour:wood,range:320}),strap=g.tint(iron)
  for(const [a,w,d] of [[.36,1.263,.194],[.64,.921,.417],[.943,1.15,.243],[1.112,.89,.121]])
    g.block(0,a,-.205,w,d,.41,.026)
  for(const k of sides){
    strap.block(k*.313,.694,-.224,.068,1.016,.448,.008)
    strap.tube([[k*.715,.29,0],[k*.319,.798,0]],.044)
  }
  g.tube([[.692,0,0],[.692,-.364,-.881]],.039)
}
function clapper(f){
  const g=carving(f,{colour:iron,range:230})
  g.tube([[0,0,0],[0,-1.217,0]],.059,{steps:10})
  g.oval(0,-1.164,0,.123,.164,.123,12)
  g.tint(cord).tube([[0,-1.312,0],[0,-1.901,-.257]],.016)
}

// Time from the start of the untrimmed recording. The two low strokes
// and the responses are distinct even if a frame is dropped mid-peal.
const blows=[.255,4.12,5.12,6.48,7.64,8.72,9.21,9.88,10.89,12.08,12.81]
function pose(b,t){
  const {swing,phase,scale}=b
  let angle=0,hit=0
  if(t>=0&&t<20&&b.y<60){
    if(swing){
      const start=1.39+.38*phase,period=1.77+.51*(scale-.49)
      const a=(t-start)*2*Math.PI/period
      const energy=smoothstep(t,start,start+2.22)*(1-smoothstep(t,11.8+phase*.14,17.61+phase*.22))
      angle=energy*(.988+.115*Math.cos(phase))*Math.sin(a)
      hit=.53*energy*Math.sin(a-1.08)
    }
    const bass=!swing&&scale>1
    for(let i=0;i<blows.length;i++){
      const dt=t-blows[i]
      const toll=i===0||i===blows.length-1
      if(toll!==bass||(!toll&&i%3!==phase%3))continue
      if(dt<-.238||dt>1.56)continue
      const impact=dt<0?smoothstep(dt,-.238,0):Math.cos(dt*7.8)*Math.exp(-dt*3.6)
      const direction=hit?Math.sign(hit):((i+phase)%2?-1:1)
      hit+=direction*.52*impact
    }
  }
  hit=MathUtils.clamp(hit,-.512,.512)
  b.shellMoved=b.angle!==angle
  b.tongueMoved=b.shellMoved||b.hit!==hit
  if(b.shellMoved){
    b.angle=angle
    b.shell.copy(b.base).multiply(turn.makeRotationX(angle))
  }
  if(b.tongueMoved){
    b.hit=hit
    b.tongue.copy(b.shell).multiply(drop).multiply(turn.makeRotationX(hit))
  }
}
const turn=new Matrix4(),drop=new Matrix4().makeTranslation(0,-.51,0)

// One cast pattern per moving part, instanced over all four faces.
export function belfry(frame){
  const bells=[],parts=[]
  function hang(f,x,y,z,r,span,fixed=false){
    const yoke=y+1.791*r
    f.box(x,yoke,z,span,.206*r,.241*r,iron)
    for(const k of sides){
      f.box(x+k*span*.453,yoke,z,.183,.302,.407,iron)
      if(fixed)f.box(x+k*.27*r,yoke,z,.114*r,.772*r,.711*r,iron)
    }
    const [east,south]=f.survey(x,z),yaw=f.yaw
    const base=new Matrix4().makeRotationY(yaw).multiply(turn.makeScale(r,r,r)).setPosition(east,yoke+f.datum,south)
    bells.push({x:east,y:yoke+f.datum,z:south,yaw,scale:r,swing:!fixed,phase:bells.length%6,
      base,shell:new Matrix4(),tongue:new Matrix4()})
  }
  function group(rows,draw,part){
    repeatRelief({add(mesh){
      mesh.instanceMatrix.setUsage(DynamicDrawUsage)
      mesh.boundingSphere.radius+=2.5
      parts.push({mesh,rows,part,changed:part+'Moved'})
      frame.add(mesh)
    }},rows,draw)
  }
  function finish(){
    group(bells,casting,'shell')
    group(bells.filter(b=>b.swing),counterweight,'shell')
    group(bells,clapper,'tongue')
    let previous
    return t=>{
      if(t>=20)t=-1
      if(t===previous)return
      previous=t
      for(const bell of bells)pose(bell,t)
      for(const {mesh,rows,part,changed} of parts){
        let moved=false
        for(let i=0;i<rows.length;i++)if(rows[i][changed]){
          mesh.setMatrixAt(i,rows[i][part])
          moved=true
        }
        if(moved)mesh.instanceMatrix.needsUpdate=true
      }
    }
  }
  return {hang,finish}
}
