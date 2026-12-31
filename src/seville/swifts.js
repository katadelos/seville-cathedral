import * as T from 'three'
import {transeptJoint} from './piers.js'
import {birdRig} from '../activity/birds.js'
import {towerX,towerZ} from './ascent.js'

const {sin,cos,atan2,hypot,PI}=Math,tau=PI*2
const {clamp,smoothstep}=T.MathUtils
const swift={name:'Vencejos',span:.422,beat:7.65,sculpt}
function sculpt({loft,feather,vertex,indices,wing}){
  const back=0x382f2b,head=0x282328,tip=0x191923
  loft([[-.146,.009,.009,.006,tip],[-.091,.007,.029,.026,back],[-.032,.004,.045,.04,back],
    [.052,.004,.054,.048,back],[.104,.012,.04,.039,head],[.132,.015,.034,.033,head],
    [.155,.013,.024,.017,head],[.169,.013,.015,.009,tip],[.186,.01,0,0,tip]])
  loft([[.097,-.017,0,0,back],[.116,-.016,.025,.009,0xb6aa97],[.146,-.003,.012,.009,0x978a78]])
  for(const k of [-1,1]){
    loft([[.124,.018,0,0,tip],[.131,.019,.005,.005,0x0b0a10],[.137,.018,0,0,tip]],k*.033)
    // Fan the rectrices into two long points with a V between them.
    for(let j=0;j<5;j++){
      const t=j/4
      feather(k*.021*t,-.073,k*(.003+.062*t),-.161-.083*t*t,.009,.012,back,tip,0,.006)
    }
    // Sickle-shaped primary outline. Two chords meet at the Oxford
    // wrist station so the elbow flexes cleanly on the recovery stroke.
    for(const [x,leading,trailing,y] of [[.026,.103,-.056,.012],[.115,.114,-.044,.025],
      [.23,.099,-.047,.027],[.32,.059,-.066,.013],[.408,-.006,-.087,.007],
      [.466,-.077,-.111,.002],[.503,-.151,-.152,-.009]]){
      const n=wing.length
      vertex(k*x,y,leading,back,1)
      vertex(k*x,y+.012,(leading+trailing)*.5,0x493d37,1)
      vertex(k*x,y-.008,trailing,tip,1)
      if(x>.026)for(const i of [n,n+1])indices.push(i-3,i,i+1,i-3,i+1,i-2)
    }
    for(let j=0;j<10;j++){
      const t=j/9
      feather(k*(.083+.312*t),.056-.076*t,k*(.131+.371*t),-.052-.1*t*t,.009,.025,back,tip,1,.018)
    }
  }
}

// Closed, arc-length-parametrised paths. The two indoor runs use the
// clear nave and transept axes, in different height bands at the crossing.
function paths(){
  const lines=[]
  function flight(points,count,speed,spread,phase){
    const curve=new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p)),true)
    curve.arcLengthDivisions=512
    const length=curve.getLength()
    // Reject whole circuits before the three arc-length lookups per
    // bird. The margin includes the offsets and the span of a wing.
    const bounds=new T.Sphere().setFromPoints(curve.points)
    bounds.radius+=4+spread*1.42
    const group={bounds,curve,length,spread,members:[]}
    for(let i=0;i<count;i++){
      const key=total++*2.39996
      group.members.push({key,speed:speed*(1+.018*sin(key)),start:phase*length-i*2.36,
        across:.62*sin(key),above:.68*cos(key)})
    }
    lines.push(group)
  }
  let total=0
  function circle(x,y,z,a,b,rise,n,phase){
    flight(Array.from({length:12},(_,j)=>{
      const u=tau*j/12,r=1+.125*sin(3*u+.52)
      return [x+a*cos(u)*r,y+rise*sin(2*u+.25),z+b*sin(u)*r]
    }),n,12.6,1.58,phase)
  }
  circle(towerX,53,towerZ,15,14,5.6,6,.03)
  circle(towerX,73,towerZ,23,-19,9.8,4,.614)
  circle(92,25,-27,16,26,7.2,5,.43)
  circle(-4,24,-64,32,-15,5.3,5,.84)
  circle(-2,49,3,45,-25,3.83,4,.55)
  circle(13,26,83,31,12,6,4,.95)
  flight([[-52,18,-1],[-46,17,-4.2],[-26,21,-3.32],[-5,23,-3.7],[11,20.5,-3.8],
    [17,21,0],[13,22.4,4.17],[-2,23.2,3.98],[-23,21.6,2.3],[-44,15,3.6],[-50,16,2.7]],5,9.4,.51,.27)
  flight([[7.1,13,-21],[10,14,-26],[14,15,-21],[13.1,16,1],[14,14,21],
    [11,13,26],[7,12,21],[7.2,13.5,3]],4,8.34,.33,.69)
  // A higher circuit under the crossing lantern and a close flight
  // circling the Columbus monument, clear of the cross and the staves.
  flight([[5.2,25,-4],[9,26,-5.1],[15.6,28,-3.1],[15.3,27,4.3],[10,26.2,5.47],
    [5.3,25.2,3.23],[4.9,25,0]],3,8.2,.43,.81)
  flight([[10.3,5.74,24.76],[13.74,6.9,26.4],[15.05,7.74,30.38],[13.74,7.92,33.74],
    [10.48,7.7,35.27],[6.81,6.75,33.42],[5.76,5.47,30.1],[7.5,4.71,26.21]],4,7.36,.367,.33)
  return {lines,total}
}

// Swifts hang upright from the bed joints of the transept piers.
// A bird drops outward to launch, circles the bier and brakes upwards
// to return. The flight and rest times differ at each site.
function roosts(){
  const nests=[]
  for(const side of [-1,1])for(const [roll,row] of [[0,5],[-1,8],[0,11]]){
    const {theta,radius,y}=transeptJoint(side,roll,row)
    const nx=sin(theta),nz=cos(theta)
    const r=radius+.026
    const x=10.5+8.5*side+nx*r,z=30+nz*r
    const site=new T.Vector3(x,y,z)
    const point=(dx,dy,dz)=>new T.Vector3(x+nx*dx,y+dy,z+nz*dx+dz)
    const along=(a,h,b)=>new T.Vector3(10.5+side*a,h,30.37+side*b)
    const path=new T.CatmullRomCurve3([site,point(.44,-.38,.23*side),
      along(4.23,3.55,3.05),along(1.1,5.19,4.69),along(-3.42,6.32,3.25),
      along(-4.76,7.05,-.42),along(-2.19,6.19,-4.46),along(1.27,5.107,-5.2),
      along(4.51,3.82,-3.57),point(1.06,-.68,-1.18*side),point(.184,-.39,-.13*side),site])
    const i=nests.length
    nests.push({path,site,face:theta+PI,key:9.59+i*3.05,rest:12.6+2.27*i,span:5.28+.18*i,offset:[9.5,2.22,17.4,4.32,8.4,21.1][i]})
  }
  return nests
}

function returnToStone(rig,nest,time,night,dir,next){
  const {site,path,face,key,rest,span,offset}=nest
  const now=(time+offset)%(span+rest)
  const restPose=night||now>=span
  if(restPose){
    rig.position.copy(site)
    const twitch=.033*sin(key+time*4.11)*smoothstep(cos(key+time*1.3),.8,1)
    rig.draw(swift,key,face,-PI/2-.017+twitch,.026*sin(key),0,1)
    return
  }
  const u=now/span
  // Smooth the ends of the arc-length clock at the stone joint.
  const ramp=.158,d=Math.min(u,1-u)
  const eased=(d<ramp?d*d/(2*ramp):d-ramp*.5)/(1-ramp)
  const t=u<.5?eased:1-eased
  const along=path.getUtoTmapping(t)
  path.getPoint(along,rig.position)
  // Three's getTangentAt allocates the chord endpoints for each call.
  path.getPoint(Math.max(0,along-.0001),dir)
  path.getPoint(Math.min(1,along+.0001),next)
  dir.subVectors(next,dir)
  const flight=smoothstep(d,0,.102),yaw=atan2(dir.x,dir.z)
  const heading=face+atan2(sin(yaw-face),cos(yaw-face))*flight
  const pitch=-PI/2+flight*(PI/2-atan2(dir.y,hypot(dir.x,dir.z)))
  const bank=-.78*flight*smoothstep(d,.06,.24)
  const tuck=1-smoothstep(d,.01,.073)
  rig.draw(swift,key,heading,pitch,bank,.82-.74*smoothstep(d,.16,.37),tuck)
}

export function swifts(scene,uniforms){
  const {lines,total}=paths(),nests=roosts(),rig=birdRig(scene,new Map([[swift,total+nests.length]]))
  const prev=new T.Vector3(),next=new T.Vector3(),dir=new T.Vector3()
  const roost=new T.Sphere(new T.Vector3(10.5,5,30),10)
  const margin=new T.Sphere(rig.position)
  const wrap=t=>t-Math.floor(t)
  let time=0
  return (dt,camera,pixels)=>{
    time+=dt
    rig.begin(time,camera,pixels)
    const night=uniforms.night.value
    if(rig.view.intersectsSphere(roost))
      for(const nest of nests)returnToStone(rig,nest,time,night,dir,next)
    if(!night)for(const {curve,length,bounds,spread,members} of lines){
      if(!rig.view.intersectsSphere(bounds))continue
      margin.radius=1.02+1.42*spread
      for(const {key,speed,start,across,above} of members){
        const u=wrap((start+speed*time+.63*sin(1.34*time+key))/length)
        const p=curve.getPointAt(u,rig.position)
        if(!rig.view.intersectsSphere(margin))continue
        curve.getPointAt(wrap(u-1.3/length),prev)
        curve.getPointAt(wrap(u+1.3/length),next)
        dir.subVectors(next,prev).normalize()
        const side=spread*(across+.38*cos(key+time*1.61))
        const curveSide=((next.x+prev.x-2*p.x)*dir.z-(next.z+prev.z-2*p.z)*dir.x)/1.69
        const bank=clamp(-Math.atan(curveSide*speed*speed/9.81),-1.18,1.18)
        p.x+=dir.z*side
        p.z-=dir.x*side
        p.y+=spread*(above+.32*sin(time*2+key))+.016*sin(tau*time*swift.beat+key)
        const effort=smoothstep(sin(2.49*time+key)+dir.y*3,-.16,.73)
        rig.draw(swift,key,atan2(dir.x,dir.z),-atan2(dir.y,hypot(dir.x,dir.z)),bank,.045+.76*effort)
      }
    }
    rig.finish()
  }
}
