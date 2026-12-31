// F. Pinto Puerto, Evolución formal y constructiva de las escaleras de
// caracol en la Catedral de Sevilla (2023), figs 5, 12–14. Caracoles 8
// and 10 at the east corners of the transept. Turns and landings fitted
// to the regularised bays. Z below is distance from the crossing.
import {stairs} from '../architecture/circulation/stairs.js'
import {samples} from '../architecture/geometry/surfaces.js'
import {material,reliefColour} from '../architecture/materials.js'
import {placed} from '../core/placement.js'
import {pi,sides,stone,wall,trim,flank,iron} from './cutwork.js'
import {gallery} from './antepecho.js'
import {pinnacle} from './portals.js'
import {pierDress,panel} from './talla.js'
import {roofHeight} from './azoteas.js'

const cx=18.63,cz=40.23,door=17.32
const stoneBed=material('ashlar','#b39a79')
const limestone=material('ashlar','#dcc4a3')
const upperStops=[26.704,36.85],shortTurns=[3.5],longTurns=[3,1.5,3.5,3]
const levels=k=>[.12,k>0?10.667:11.217,15.17,25.897,36.85]
const eastX=54.4,eastZ=10.6

// The opening goes through the façade as well as the inner lining.
// Most of the original pier is hollow, with the stair inside its skin.
export function doorWall(f,k,r,head){
  const left=6.27,right=7.37
  for(const [a,b] of [[r,left],[right,8.5]]){
    f.box(k*(a+b)/2,head/2,0,b-a,head,1.2,wall)
    f.obstacle(k*(a+b)/2,0,b-a,1.2)
  }
  let last=0
  const gap=(a,b)=>f.box(6.82*k,(a+b)/2,0,right-left,b-a,1.2,wall)
  for(const y of levels(k)){
    if(y===15.17)continue
    if(y>head)break
    gap(last,y)
    last=y+2.32
  }
  gap(last,head)
}

function helix(f,k,heights,turns,start){
  // Flat radial landings occupy the sector in front of each doorway.
  // All heights for walking come from the Oxford stair tread records.
  const spiral=[]
  let a=start
  const radial=(a,d)=>[Math.cos(a)*d,k*Math.sin(a)*d]
  const section=t=>[radial(t,.123),radial(t,1.087)]
  const pad=pi/6
  for(const [i,y] of heights.entries()){
    stairs(f,{sections:samples(4,t=>section(a+pad*(2*t-1))),guards:[],rise:0,y,
      colour:reliefColour(limestone),nosing:0,thickness:.137})
    spiral.push({a:a-pad,b:a+pad,y})
    if(!turns[i])break
    const b=a+2*pi*turns[i],n=turns[i]*18-3
    const flight=stairs(f,{sections:samples(n,t=>section(a+pad+(b-a-2*pad)*t)),
      guards:[],y,rise:heights[i+1]-y,colour:reliefColour(stoneBed),thickness:.12,nosing:.012})
    for(const [j,step] of flight.walk.entries()){
      const da=(b-a-2*pad)/n
      spiral.push({a:a+pad+j*da,b:a+pad+(j+1)*da,y:step.y})
    }
    a=b
  }
  return (x,z,feet)=>{
    const near=y=>Math.abs(y-feet)<.231
    const r=Math.hypot(x,z)
    if(r<.384||r>.879)return null
    const theta=Math.atan2(z,x)
    for(const tread of spiral){
      if(!near(tread.y))continue
      const t=theta+Math.round((tread.a-theta)/(2*pi))*2*pi
      if(t>=tread.a-1e-7&&t<tread.b+1e-7)return tread.y
    }
    return null
  }
}

// The short paired stairs at the head of the church join the side
// terraces to the high nave (Pinto Puerto, fig. 8, nos. 15 and 16).
function eastStair(s,k){
  const x=eastX,z=eastZ,[base,top]=upperStops
  const f=placed(s,x,k*z,0,0)
  const spiral=helix(f,k,upperStops,shortTurns,pi/2)
  f.cyl(0,32.741,0,.15,.15,12.662,limestone,16)
  for(const side of sides){
    for(const t of sides){
      const y=t>0?base:top
      f.box(side*.799,32.886,k*t*1.153,.534,12.877,.302,wall)
      f.box(side*.556,y+1.123,k*t*1.307,.127,2.27,.144,trim)
    }
    f.box(side*1.196,32.886,0,.356,12.877,2.622,wall)
    for(const h of [27.102,31.113,35.652,39.168])f.box(side*1.386,h,0,.14,.171,2.79,limestone)
  }
  f.box(0,(base+2.29+39.33)/2,k*1.153,1.084,39.33-base-2.29,.302,wall)
  f.box(0,(26.45+top)/2,-k*1.153,1.084,top-26.45,.302,wall)
  f.box(0,39.177,-k*1.153,1.084,.297,.302,wall)
  f.box(0,top-.094,-1.97*k,1.115,.188,2.192,limestone)
  f.box(0,base-.091,1.201*k,1.117,.182,.815,limestone)
  const outside=placed(f,0,0,k===1?0:pi,0)
  // Recessed lancets above the stair door and clustered corner shafts.
  for(const side of sides){
    outside.cyl(side*1.08,32.792,1.303,.091,.121,12.647,limestone,10)
    for(const h of [27.194,29.245,35.82,39.11])
      outside.cyl(side*1.08,h,1.303,.179,.144,.162,stoneBed,10)
    panel(outside,side*.471,29.58,1.318,.803,5.778)
  }
  for(const y of [29.394,35.645,39.194]){
    f.box(0,y,1.34*k,2.812,.146,.25,limestone)
    f.box(0,y-.123,1.317*k,2.761,.095,.144,stoneBed)
  }
  f.box(0,39.37,0,2.89,.263,2.827,stone)
  pinnacle(f,0,39.52,0,6.72,true)
  return (X,Z,feet)=>{
    const u=X-x,v=Z-z
    if(feet<26||Math.abs(u)>1.607||Math.abs(v)>3.04)return
    if(Math.abs(u)<.864&&Math.abs(v)<.864)return spiral(u,v,feet)
    if(Math.abs(u)<.319){
      if(v>=.864&&v<1.566&&Math.abs(feet-base)<.23)return base
      if(v<=-.864&&Math.abs(feet-top)<.23)return top
    }
    if(Math.abs(v)<1.566)return null
  }
}

function turret(s,k){
  const f=placed(s,cx,k*cz,0,0)
  const heights=levels(k),decks=heights.filter(y=>y!==15.17)
  function block(x1,x2,z1,z2,y1,y2,c=wall){
    if(y2>y1)f.box((x1+x2)/2-cx,(y1+y2)/2,k*((z1+z2)/2-cz),x2-x1,y2-y1,z2-z1,c)
  }
  function slit(x1,x2,z1,z2,list){
    let y=0
    for(const h of list){
      block(x1,x2,z1,z2,y,h)
      y=h+2.32
    }
    block(x1,x2,z1,z2,y,39.42)
  }
  const west=16.78,east=20.05
  block(west,16.86,38.6,41.62,0,39.42)
  block(17.82,east,38.6,39.2,0,39.42)
  block(17.54,17.82,39.2,39.71,0,39.42)
  block(17.54,17.82,40.75,41.26,0,39.42)
  block(19.66,east,39.2,39.65,0,39.42)
  block(19.66,east,40.81,41.26,0,39.42)
  slit(19.66,east,39.65,40.81,[15.17])
  slit(16.86,17.82,38.6,41.26,decks)
  // Deep narrow lights through the outer wall, on the returns between
  // the dressed shafts of the elevation.
  for(const [a,b] of [[west,18.34],[18.54,19.13],[19.33,east]])
    block(a,b,41.26,41.62,0,39.42)
  for(const a of [18.34,19.13]){
    let y=0
    for(const h of [2.52,6.06,9.51,13.14,16.2,19.41,22.61,25.66,29.06,32.81,36.61]){
      block(a,a+.2,41.26,41.62,y,h)
      block(a-.064,a+.264,41.24,41.73,h-.11,h,stone)
      y=h+.862
    }
    block(a,a+.2,41.26,41.62,y,39.42)
  }
  s.obstacle((west+east)/2,40.11*k,east-west,3.02)
  for(const y of decks){
    block(16.84,17.88,y>36?36.6:37.34,40.77,y-.146,y,limestone)
    block(16.86,17.83,37.98,40.8,y+2.32,y+2.45,flank)
    for(const z of [38.126,38.987,39.716]){
      block(16.842,17.803,z-.058,z+.058,y+2.265,y+2.334,stone)
      for(const a of [16.867,17.777])block(a-.053,a+.053,z-.075,z+.075,y+2.16,y+2.269,stone)
    }
    if(y>36){
      block(16.739,16.891,37.03,38.66,y-.22,y+2.49,wall)
      block(17.789,17.989,37.03,38.66,y-.22,y+2.49,wall)
      block(16.679,18.072,36.977,38.71,y+2.264,y+2.47,stone)
      continue
    }
    for(const j of sides){
      const x=door+j*.61
      s.box(x,y+1.149,37.31*k,.135,2.298,.193,stone)
      s.box(x,y+.128,37.31*k,.169,.256,.244,trim)
    }
    s.box(door,y+2.356,37.295*k,1.49,.145,.251,trim)
    s.box(door,y+2.473,37.317*k,1.603,.086,.24,stone)
  }
  if(k<0)s.obstacle(21.15,-39.515,2.3,2.63)
  const shell=placed(s,cx,cz*k,k>0?0:pi,0)
  pierDress(shell,0,39.42,3.01,3.21,.021)
  for(const y of [.59,1.17,10.33,14.58,18.52,25.52,35.86,38.97,39.31]){
    block(16.66,20.14,41.58,41.81,y-.149,y,stone)
    for(const x of [16.74,20.08])block(x-.094,x+.094,38.66,41.81,y-.149,y,trim)
  }
  block(16.64,20.17,38.48,41.82,39.31,39.56,limestone)
  pinnacle(shell,0,39.56,0,8.27,true)

  const spiral=helix(f,k,heights,longTurns,pi)
  f.cyl(0,19.72,0,.157,.158,39.44,limestone,18)
  for(let i=0;i<32;i++)f.cyl(0,.563+1.219*i,0,.161,.161,.016,stoneBed,18)
  for(let i=0;i<20;i++){
    const a=i*pi/10
    // Line the rectangular pier with a circular well. Stop stones
    // beneath the slit windows. Leave the two landing reveals open.
    if(Math.abs(Math.sin(a))<.42||Math.sin(a)>.8)continue
    f.box(Math.cos(a)*1.081,19.71,k*Math.sin(a)*1.081,.234,39.42,.366,wall,-k*a)
  }
  // Chapel terrace and the two interior tribunes.
  block(19.47,22.38,39.63,40.83,14.958,15.17,stone)
  block(20.9,22.38,37.47,39.66,14.93,15.17,stone)
  block(20.9,22.38,37.05,37.48,14.84,15.024,flank)
  block(19.98,22.38,40.83,41,14.94,16.12,wall)
  block(22.24,22.41,38.14,40.94,14.94,16.12,wall)
  if(k<0)block(20,22.3,38.2,40.83,0,14.957,flank)
  for(const y of [heights[1],heights[3]]){
    block(16.58,17.86,36.51,37.48,y-.237,y,limestone)
    if(y===heights[1])block(16.87,17.86,36.51,36.71,y,y+1.02,flank)
  }
  const top=placed(s,10.5,38*k,k>0?pi:0,0)
  gallery(placed(top,k*.435,0,0,0),12.8,25.75,true,true)
  block(16.37,16.99,36.535,36.772,25.749,26.977,stone)
  block(16.81,17.002,35.28,36.772,25.749,26.977,stone)
  block(16.764,17.045,35.28,36.772,26.97,27.033,trim)
  // Short solid returns from the narrow pierced gallery to the stair.
  for(const [a,b] of [[10.12,11.36],[35.17,35.835]])
    block(17.52,18.44,a,b,25.628,25.897,stone)
  // Side walkway jogs around the springing of each vault. The ledge
  // continues under the projecting shafts with a wrought guard.
  for(const z of [19,30]){
    for(const i of sides){
      const a=17.97,b=16.04
      for(const [u,v] of [[a,b],[b,b]]){
        const za=z+i*(u===a?2.67:1.04),zb=u===a?z+i*1.04:z
        const length=Math.hypot(v-u,zb-za),angle=Math.atan2(k*(za-zb),v-u)
        for(const [dy,h,w,c] of [[-.137,.274,1.092,wall],[-.347,.147,.904,flank],[-.05,.091,1.155,limestone]])
          s.box((u+v)/2,25.897+dy,k*(za+zb)/2,length+.461,h,w,c,angle)
        const off=-i*.48
        const x1=u+off*Math.sin(angle)*k,z1=k*za+off*Math.cos(angle)*k
        const x2=v+off*Math.sin(angle)*k,z2=k*zb+off*Math.cos(angle)*k
        for(const y of [26.21,26.86])s.beam(x1,y,z1,x2,y,z2,.046,iron)
        for(let j=0;j<6;j++)s.cyl(x1+(x2-x1)*j/5,26.375,z1+(z2-z1)*j/5,.017,.022,.977,iron,7)
      }
    }
  }
  block(16.89,18.42,35.28,36.87,25.62,25.897,stone)
  block(17.51,18.41,35.15,35.46,25.62,25.897,stone)
  block(17.13,18.14,27.206,28.35,25.68,25.897,stone)
  for(let i=0;i<4;i++)block(18.09+i*.336,18.426+i*.336,27.186,28.35,25.73,26.067+i*.169,limestone)
  return (x,z,feet)=>{
    if(z<36.45||x<16.66||x>22.42)return
    const near=y=>Math.abs(y-feet)<.231
    if(x>=17.76&&x<=19.49&&z>39.35&&z<41.11){
      return spiral(x-cx,z-cz,feet)
    }
    if(x>=17.075&&x<=17.566&&z>=36.75&&z<=40.47||
       x>17.3&&x<17.8&&Math.abs(z-cz)<.254){
      for(const y of decks)if(near(y))return y
    }
    if(near(15.17)&&(x>=19.48&&x<22.036&&Math.abs(z-cz)<.345||
       x>=21.14&&x<22.03&&z>=37.48&&z<40.61))return 15.17
    if(x>=21.14&&x<22.03&&z>=37.07&&z<37.48&&near(15.024))return 15.024
  }
}

export function caracoles(s){
  const north=turret(s,-1),south=turret(s,1)
  const headNorth=eastStair(s,-1),headSouth=eastStair(s,1)
  return (x,signedZ,feet)=>{
    const z=Math.abs(signedZ),side=signedZ>0?south:north
    const turn=x>50?(signedZ>0?headSouth:headNorth)(x,z,feet):side(x,z,feet)
    if(turn!==undefined)return turn
    if(feet<.5)return
    const tribune=signedZ>0?10.667:11.217
    if(x>3.98&&x<=17.55&&z>36.91&&z<37.14){
      if(Math.abs(feet-tribune)<.23)return tribune
      if(Math.abs(feet-25.897)<.23)return 25.897
    }
    if(feet>25.65&&feet<26.86&&z>9.92&&z<37.1){
      if(z>27.483&&z<28.053&&x>16.977&&x<18.09&&feet<26.27)return 25.897
      if(z>27.483&&z<28.053&&x>=18.09&&x<19.44){
        const h=26.067+Math.min(3,Math.floor((x-18.09)/.336))*.169
        return Math.abs(h-feet)<.24?h:null
      }
      if(Math.abs(feet-25.897)<.23){
        if(z>35.52&&z<36.92&&x>17.1&&x<17.93)return 25.897
        const offset=Math.min(Math.abs(z-19),Math.abs(z-30))
        const axis=16.04+1.93*Math.min(1,Math.max(0,(offset-1.04)/1.63))
        if(z<35.9&&Math.abs(x-axis)<(offset<2.67?.347:.218))return 25.897
      }
    }
    if(x>20.42&&x<29.47&&z>31.12&&z<37.2&&feet>14.66&&feet<15.6||
       x>=19.44&&x<56.72&&z>9.96&&z<29.08&&feet>26.22&&feet<27.52||
       (x>2.96&&x<18.21&&z>9.95&&z<37.16||x>-57&&x<56.9&&z<7.59&&Math.abs(x-10.5)>9.86)&&feet>36.53&&feet<38.08){
      if(x>=19.44&&x<19.94&&(z<27.483||z>28.053))return null
      if(feet>25&&feet<28){
        if(Math.abs(x-31)<1.42||Math.abs(x-43)<1.42){
          if(z<10.96||z>17.36)return null
        }
        if(x<20.7&&(Math.abs(z-19)<1.53||z>28.72))return null
        if(z>28.45&&x<31.96)return null
      }
      const y=roofHeight(x,signedZ)
      return Math.abs(y-feet)<.247?y:null
    }
    if(feet>9&&x>-59&&x<60&&z<42&&!(x>49&&z>=37))return null
  }
}

// Optional steering follows a concentric path up to the next doorway.
// Use the same floor query as walking, including on the landing sectors.
export function spiralGuide(x,z,feet){
  const k=z>0?1:-1,east=x>50
  const X=east?eastX:cx,Z=east?eastZ:cz,dx=x-X,dz=k*z-Z
  if(Math.abs(dx)>1.45||Math.abs(dz)>1.45)return
  const radial=Math.hypot(dx,dz)
  if(radial>.89){
    if(east){
      if(Math.abs(dx)>.316||feet<26||feet>37.1)return
    }else if(Math.abs(dz)>.249||dx>0&&Math.abs(feet-15.17)>.21)return
  }
  if(radial<.37||east&&feet<26)return
  const heights=east?upperStops:levels(k)
  const landing=heights.indexOf(feet)
  const exit=east?(landing===0?pi/2:-pi/2):(landing===2?0:pi)
  return {k,X,Z,radial,angle:Math.atan2(dz,dx),heights,landing,exit}
}
