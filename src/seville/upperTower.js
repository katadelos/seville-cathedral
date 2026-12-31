import {placed} from '../core/placement.js'
import {material,reliefColour} from '../architecture/materials.js'
import {handrail,stairs} from '../architecture/circulation/stairs.js'
import {pi,sides,arch,spandrel,iron,stone} from './cutwork.js'

// RABASF AA-802/55, plans 9–13, and AA-802/58, east-west section.
// The outer stair starts on the west. The return flights lie south of
// the axis. Their treads and walking planes share one set of stations.
export const azucenas=60.635,clockFloor=65.337,stars=74.543
const deck=50.94,landing=52.48,run=1.572,edge=1.78
const marble=material('marble','#e9d4b7')
const wall=material('brick','#c4946f'),web=material('render','#e6c79f')
const base=material('weatheredAshlar','#cbb48e')
const positions=[
  [-2.37,-2.26,.211,.202,clockFloor,stars],
  [-.46,0,.143,.224,stars,82.426]
]
const onRung=(x,z,[X,Z,rx,rz])=>Math.abs(x-X)<=rx&&Math.abs(z-Z)<=rz

// Instituto Andaluz del Patrimonio Histórico, Programa de conservación
// del Giraldillo, pp.14–15. The final passages use vertical irons on the
// corner post and the pivot shaft, with a landing between the two.
export function ladderHeight(X,Z,feet,dy){
  if(!dy||feet<clockFloor)return
  for(const p of positions){
    if(feet<p[4]||feet>p[5]||!onRung(X-56.8,Z+44.8,p))continue
    const y=Math.min(p[5],Math.max(p[4],feet+dy))
    if(y!==feet)return y
  }
}

function steps(s){
  const flights=[]
  function flight(a,b,z,h,top,count,w){
    const f=placed(s,(a+b)/2,z,b>a?-pi/2:pi/2,h)
    const {walk}=stairs(f,{width:w,run:Math.abs(b-a),rise:top-h,count,thickness:.086,
      guards:a< -2?[]:[0],railStyle:'iron',railHeight:.902,railColour:'#4a382b',
      colour:reliefColour(marble),nosing:.019})
    flights.push({a,b,z,w,h,walk})
  }
  flight(-3.075,-edge,.95,deck,landing,7,1.147)
  const pad=(x,a,b,y)=>{
    s.box(x,y-.065,(a+b)/2,edge-run/2,.13,b-a,marble)
    s.box(x,y-.141,(a+b)/2,edge-run/2,.03,b-a,base)
  }
  for(let i=0;i<=11;i++){
    const level=j=>j<7?landing+(azucenas-landing)*j/7:azucenas+(clockFloor-azucenas)*(j-7)/4
    const k=i%2?1:-1,y=level(i)
    pad(k*(edge+run/2)/2,-.085,1.965,y)
    if(i===11)break
    const z=i%2?.419:1.461
    flight(k*run/2,-k*run/2,z,y,level(i+1),i<7?7:6,1.009)
    s.box(k*.789,y+.449,.94,.062,.954,.081,iron)
    s.ball(k*.789,y+.964,.94,.067,.067,.067,iron)
  }
  return (x,z,feet)=>{
    for(const {a,b,z:v,w,h,walk} of flights){
      if(Math.abs(z-v)>w/2-.156)continue
      const t=(x-a)/(b-a)
      if(t<0||t>=1)continue
      const y=h+walk[Math.floor(t*walk.length)].y
      if(Math.abs(feet-y)<.246)return y
    }
    if(x>=-edge&&x<=-run/2&&Math.abs(z-.95)<.388&&Math.abs(feet-landing)<.246)return landing
    if(Math.abs(x)>=run/2&&Math.abs(x)<edge-.162&&z>.08&&z<1.803){
      for(let i=x<0?0:1;i<=11;i+=2){
        const y=i===11?clockFloor:flights[i+1].h
        if(Math.abs(y-feet)<.246)return y
      }
    }
  }
}

function cancela(s){
  const f=placed(s,-3.078,.95,-pi/2,deck)
  for(const k of sides){
    f.box(k*.592,1.17,0,.138,2.363,.273,base)
    const g=placed(f,k*.519,0,k*pi/2,0)
    for(let j=0;j<6;j++){
      const u=k*j*.101
      g.box(u,1.049,0,.024,1.893,.034,iron)
      g.cyl(u,2.068,0,.001,.044,.135,iron,7)
    }
    for(const y of [.132,1.023,1.866])g.box(k*.253,y,0,.534,.053,.058,iron)
  }
  arch(f,0,2.33,.068,1.274,.631,.264,stone,true)
  spandrel(f,0,2.33,-.089,1.15,.576,.215,wall,true)
  f.box(0,3.295,-.086,1.165,.791,.207,wall)
}

function shell(s){
  const block=(a,b,c,d,y,h,m=wall)=>s.box((a+b)/2,(y+h)/2,(c+d)/2,b-a,h-y,d-c,m)
  // Two full walls enclose the return flights. The north wall conceals
  // the earlier stair and the arch of the public approach underneath.
  const r=3.075,b=-.085,d=1.965
  block(-r,r,-r,b,52.423,azucenas)
  block(-r,r,d,r,54.084,azucenas)
  block(-r,-edge,b,.376,deck,54.999)
  block(-r,-edge,1.524,d,deck,54.999)
  block(-r,-edge,b,d,54.999,azucenas)
  block(-r,-edge,.376,1.524,54.672,55.01)
  block(edge,r,b,d,deck,azucenas)
  block(-r,-.956,-r,b,deck,52.423)
  block(.956,r,-r,b,deck,52.423)
  block(-r,-.956,d,r,deck,54.084)
  block(.956,r,d,r,deck,54.084)
  block(.956,edge,b,d,deck,53.382)
  block(-edge,-.956,b,d,deck,52.347)
  block(-.956,.956,b,d,52.451,52.489,web)
  // The open terrace and the clock plinth over it. The east doorway
  // opens off the landing. Daylight also enters on the south.
  block(-6.87,6.87,-6.87,b,60.145,azucenas,base)
  block(-6.87,6.87,d,6.87,60.145,azucenas,base)
  for(const k of sides)block(k<0?-6.87:edge,k<0?-edge:6.87,b,d,60.145,azucenas,base)
  block(-3.92,3.92,-3.92,b,azucenas,clockFloor)
  for(const k of sides)block(k<0?-3.92:.374,k<0?-.374:3.92,d,3.92,azucenas,clockFloor)
  block(-.374,.374,d,3.92,azucenas,62.174)
  block(-.374,.374,d,3.92,63.887,clockFloor)
  for(let j=-2;j<=2;j++)s.box(j*.141,63.032,3.819,.024,1.715,.037,iron)
  for(const y of [62.176,63.82])s.box(0,y,3.825,.763,.048,.069,iron)
  block(-3.92,-edge,b,d,azucenas,clockFloor)
  block(edge,3.92,.995,d,azucenas,clockFloor)
  block(edge,3.92,b,.995,62.894,clockFloor)
  const f=placed(s,3.928,.455,pi/2,azucenas)
  for(const k of sides)f.box(k*.591,1.056,.033,.16,2.191,.194,base)
  f.box(0,2.232,.071,1.428,.179,.269,marble)
  cancela(s)
}

function irons(s){
  // The northwest pier has an entrance in its southern reveal. Its
  // ladder comes out beside the octagonal lantern, clear of the dome.
  function block(a,b,c,d,y,h,m=wall){
    s.box((a+b)/2,(y+h)/2,(c+d)/2,b-a,h-y,d-c,m)
  }
  block(-3.4,-3.004,-3.4,-1.7,clockFloor,stars)
  block(-3.004,-1.797,-3.4,-2.902,clockFloor,stars)
  block(-1.797,-1.682,-3.4,-1.7,clockFloor,stars)
  block(-3.05,-1.762,-1.7,-1.563,clockFloor+2.111,stars)
  block(-3.711,3.711,-1.54,3.711,74.031,stars,base)
  block(-3.711,3.711,-3.711,-2.902,74.031,stars,base)
  block(-3.711,-3.004,-2.902,-1.54,74.031,stars,base)
  block(-1.797,3.711,-2.902,-1.54,74.031,stars,base)
  for(const k of sides){
    s.cyl(-2.37+k*.265,70.383,-2.773,.029,.029,10.027,iron,8)
    for(let i=0;i<28;i++){
      const y=65.578+i*.321
      s.box(-2.37,y,-2.757,.589,.053,.079,iron)
      if(i%4===0)s.box(-2.37+k*.267,y,-2.84,.053,.053,.176,iron)
    }
  }
  // Staggered footholds on the fixed portion of the weather-vane shaft.
  s.cyl(0,81.221,0,.075,.096,13.366,iron,16)
  for(let i=0;i<33;i++){
    const k=i%2?-1:1,y=74.843+i*.349
    s.box(0,y,k*.149,.087,.051,.337,iron)
    s.beam(0,y-.166,k*.031,0,y,k*.261,.039,iron)
  }
  for(const y of [74.618,79.905,82.132,85.183])s.cyl(0,y,0,.152,.161,.136,iron,12)
}

function galleryRail(g,z,w,y,n){
  for(const h of [.091,1.051])g.box(0,y+h,z,w,.163,.181,stone)
  for(let i=0;i<=n;i++){
    const x=w*(i/n-.5)
    g.cyl(x,y+.575,z,.039,.066,.916,base,9)
    g.cyl(x,y+.424,z,.091,.042,.182,marble,9)
    g.cyl(x,y+.616,z,.044,.091,.205,marble,9)
  }
}

function clockRoom(s){
  for(let i=0;i<4;i++){
    const g=placed(s,0,0,i*pi/2,0)
    galleryRail(g,3.77,7.633,clockFloor,20)
    galleryRail(g,3.483,6.36,stars,19)
    for(const k of sides){
      g.box(k*3.767,clockFloor+.558,3.779,.31,1.142,.31,base)
      g.ball(k*3.767,clockFloor+1.293,3.779,.185,.188,.185,marble)
    }
  }
  // Protect the stair opening without railing across the last tread.
  for(const [x,z,a,b] of [[-1.796,-.079,.784,-.079],[-1.796,1.967,.784,1.967],
    [-1.796,-.079,-1.796,1.967],[.784,-.079,.784,.928]]){
    handrail(s,[[x,66.314,z],[a,66.314,b]],{colour:iron})
    const n=Math.ceil(Math.hypot(x-a,z-b)/.18)
    for(let i=0;i<=n;i++)s.box(x+(a-x)*i/n,65.812,z+(b-z)*i/n,.026,1.028,.026,iron)
  }
  irons(s)
}

function chamber(x,z,y){
  const a=Math.abs(x),b=Math.abs(z),r=Math.max(a,b),rho=Math.hypot(x,z)
  if(y===clockFloor){
    if(r>3.43)return null
    if(a>1.467&&b>1.46&&!(x< -2.008&&x> -2.79&&z> -2.59&&z<0))return null
    if(x> -1.98&&x<.975&&z>-.252&&z<2.15)return null
    if(rho<1.54)return null
    return y
  }
  if(y===stars){
    if(r>3.153||rho<.297||a>2.433&&b>2.466)return null
    if(rho>1.539&&rho<2.883&&Math.abs(Math.sin(Math.atan2(x,z)*4))<.91)return null
    return y
  }
}

export function upperTower(s){
  const stair=steps(s)
  shell(s)
  clockRoom(s)
  return (x,z,feet)=>{
    if(feet<deck-.018)return
    if(feet>clockFloor&&feet!==stars){
      const p=positions[feet<stars?0:1]
      return onRung(x,z,p)?feet:null
    }
    if(feet===clockFloor||feet===stars){
      const h=chamber(x,z,feet)
      if(h!==null)return h
    }
    const h=stair(x,z,feet)
    if(h!==undefined)return h
    if(Math.abs(feet-deck)<.246&&x>=-3.34&&x<=-3.075&&Math.abs(z-.95)<.388)return deck
    if(Math.abs(feet-azucenas)<.246){
      if(x>=edge-.186&&z>.09&&z<.803&&x<=4.25)return azucenas
      const a=Math.abs(x),b=Math.abs(z),r=Math.max(a,b)
      if(r>=4.218&&r<6.19&&Math.min(a,b)<5.267)return azucenas
    }
  }
}
