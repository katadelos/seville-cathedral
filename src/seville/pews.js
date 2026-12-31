// Movable nave and chapel benches. Positions and attendance are illustrative.
import {carving,flower} from '../architecture/ornament/relief.js'
import {repeatRelief} from '../architecture/nearby.js'
import {samples} from '../architecture/geometry/surfaces.js'
import {frame,pi,sides,bronze,dark,walnut,oak} from './metalwork.js'

const rows=[],parishRows=[],congregation=new WeakMap()
for(const k of sides){
  for(const x of [5.257,6.346,7.435,8.524,12.4,13.489,14.578])
    rows.push([x,k*3.848,pi/2,3.972])
  for(const x of [-36.511,-35.332,-32.58,-31.401,-30.222,-29.043,-27.864])
    rows.push([x,k*3.317,pi/2,3.884])
  for(const x of [-42.96,22.04,34.04])for(const v of [26.192,27.297])
    rows.push([x,v*k,k===1?0:pi,3.067])
}

for(const k of sides)for(let i=0;i<12;i++)
  parishRows.push([-45+k*3.505,-51.185-i*1.289,pi,3.323])

export const worshippers=s=>congregation.get(s)??[]

export function seatVisitors(s,seats){
  congregation.set(s,[...worshippers(s),...seats])
}

function attendees(layout){
  const seats=[]
  function seat(row,u,kind='lady'){
    const [a,b,heading]=layout[row]
    const x=a+Math.cos(heading)*u,z=b-Math.sin(heading)*u
    seats.push({x,z,y:.12,kind,heading,action:'seated',bare:true,speed:0,update(){}})
  }
  const man='gentleman'
  if(layout===parishRows){
    seat(1,-.846);seat(4,.281,man);seat(9,.453);seat(9,-.269)
    seat(15,-.734,man);seat(17,1.165);seat(21,.31);seat(23,.56,man)
    return seats
  }
  seat(0,-.66,man);seat(0,-1.32);seat(2,1.21);seat(3,-.32)
  seat(4,-1.15);seat(5,.24,man);seat(6,-.41);seat(6,.3)
  seat(7,.99);seat(9,-1.1,man);seat(11,.53);seat(11,1.19,man)
  seat(13,-.44);seat(15,.12);seat(17,-.78,man);seat(19,.65)
  seat(21,1.27);seat(21,.59);seat(23,-.92,man);seat(24,.51)
  seat(26,-1.21);seat(26,-.57,man);seat(29,.37);seat(32,-1.33)
  seat(33,1.11,man);seat(35,-.56);seat(37,.45);seat(38,-.84,man)
  return seats
}

// Quatrefoil cut through each end, surrounded by a bead on both faces.
// Local X runs along the depth of the bench, towards the seat front.
function cheek(f){
  const g=carving(f,{colour:walnut,range:65})
  const path=[[-.33,.152],[.302,.152],[.302,.201],[.248,.224],[.205,.288],
    [.169,.397],[.21,.462],[.267,.493],[.267,.533],[.213,.574],[.201,.65],
    [.218,.709],[.264,.746],[.264,.797],[.225,.83],[.065,.827],[-.026,.861],
    [-.098,.929],[-.135,1.044],[-.135,1.103],[-.16,1.14],[-.22,1.164],
    [-.271,1.14],[-.296,1.099],[-.284,1.036],[-.251,.835],[-.223,.549],
    [-.221,.298],[-.278,.226],[-.33,.201]]
  const foil=(r,z)=>samples(40,t=>{
    const a=t*2*pi,d=r*(.833-.167*Math.cos(4*a))
    return [.012+Math.sin(a)*d,.686+Math.cos(a)*d,z]
  },true)
  const holes=[foil(.114,0).map(([x,y])=>[x,y])]
  g.contour([-.048,.048].map(z=>({path,holes,z})))
  g.tint(dark).block(-.014,.147,-.062,.684,.054,.124,.009)
  g.tint(oak).block(.08,.824,-.063,.386,.04,.126,.013)
  for(const k of sides){
    const a=g.tint(oak)
    a.tube(foil(.13,k*.048),.009,{loop:true,steps:5})
    a.tube(path.map(([x,y])=>[x,y,k*.047]),.009,{loop:true,steps:5})
    for(const [x,y] of [[-.212,1.08],[-.165,.518],[.183,.516]]){
      a.oval(x,y,k*.049,.038,.038,.014)
      g.tint(bronze).oval(x,y,k*.062,.017,.017,.009)
    }
    g.tint(dark).slab([[-.181,.239],[.163,.239],[.105,.362],[.137,.435],[-.175,.435]],k*.049,.005)
    flower(a.child(-.019,.344,k*.056,.076),8)
  }
}

export function benches(s,parish=false){
  const ends=[],layout=parish?parishRows:rows
  seatVisitors(s,attendees(layout))
  for(const [a,b,yaw,w] of layout){
    const f=frame(s,a,b,yaw),span=w-.168
    for(const k of sides){
      const [x,z]=f.point(k*(w/2-.061),0)
      ends.push({x,y:0,z,yaw:yaw-pi/2})
    }
    f.box(0,.512,.041,span+.098,.056,.408,walnut)
    f.box(0,.51,.242,span+.094,.047,.03,oak)
    f.box(0,.425,.037,span+.083,.127,.062,dark)
    f.box(0,.308,-.014,.072,.375,.287,walnut)
    f.box(0,.145,0,.103,.05,.42,dark)
    f.box(0,.749,-.196,span+.08,.454,.05,walnut,0,0,-.117)
    f.box(0,.983,-.224,span+.084,.08,.094,dark)
    f.box(0,1.032,-.228,span+.084,.037,.125,oak)
    f.box(0,.65,-.263,span+.086,.035,.172,walnut)
    f.box(0,.668,-.342,span+.088,.058,.022,oak)
    const n=Math.round(span/.59)
    for(let j=0;j<n;j++){
      const x=span*((j+.5)/n-.5)
      f.box(x,.809,-.23,span/n-.065,.243,.028,dark,0,0,-.117)
      f.box(x,.809,-.24,span/n-.101,.204,.024,walnut,0,0,-.117)
      for(const y of [.713,.909])f.box(x,y,-.257-(y-.809)*.117,span/n-.111,.014,.012,oak)
      for(const k of sides)f.box(x+k*(span/n-.11)/2,.81,-.257,.013,.209,.012,oak,0,0,-.117)
    }
    f.obstacle(0,-.035,w,.633)
  }
  repeatRelief(s,ends,cheek)
}
