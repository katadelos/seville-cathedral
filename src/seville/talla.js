// The same carving bench and swept sections used on the Examination
// Schools. Keep one pattern per cutting, even across differently oriented
// elevations. Positions are taken on the host builder's survey axes.
import {spire} from '../architecture/roofs/crowns.js'
import {marySpike,canopy} from './pinnacles.js'
import {repeatRelief} from '../architecture/nearby.js'
import {profile,runMoulding} from '../architecture/geometry/moulding.js'
import {carving,crocket,blade,acanthusSpray,scroll,rosette} from '../architecture/ornament/relief.js'
import {boss,gargoyle,arms} from '../architecture/ornament/sculpture.js'
import {portraitBust} from '../architecture/ornament/figureRelief.js'
import {pi,sides,trim,stone,arch,arc,honey,annulus,iron} from './cutwork.js'

const bench=new WeakMap()
export function stonework(s,build){
  const patterns=new Map()
  bench.set(s.beforeBatch,patterns)
  build()
  for(const [cut,places] of patterns)repeatRelief(s,places,cut)
  bench.delete(s.beforeBatch)
}
const ivory={colour:'#e5cfa7',range:90}
const patterns={
  mary:g=>marySpike(g,2.95),
  tabernacle:g=>canopy(g),
  openSpire:g=>spire(g,{radius:.751,height:3.343,sides:8,crockets:8,open:true}),
  hip:g=>spire(g,{radius:.702,height:3.343,sides:4,crockets:7,open:true}),
  beast:g=>gargoyle(g,{...ivory,length:1.14}),
  boss:g=>boss(g,{...ivory,mask:true}),
  spray:g=>acanthusSpray(carving(g,ivory),{fine:false}),
  bud:g=>crocket(g,ivory),
  leaf:g=>blade(carving(g,ivory),{width:.72,lobes:3,curl:.28,veins:false}),
  flower:g=>rosette(g,{...ivory,petals:6}),
  volute:g=>scroll(g,ivory),
  bust:g=>portraitBust(g,{...ivory,x:0,y:.422,z:.113,scale:2.11,yaw:1.043,compression:.63}),
  arms:g=>arms(g,{...ivory,charge:quarterings}),
  spear:f=>{
    const g=carving(f,{colour:iron,range:90})
    g.slab([[-.042,0],[.042,0],[.027,.354],[.092,.47],[0,.814],
      [-.092,.47],[-.027,.354]],-.045,.045,.014)
    for(const k of sides){
      g.tube([[0,.11,0],[k*.046,.207,0],[k*.149,.313,0],[k*.207,.292,0],
        [k*.231,.23,0],[k*.205,.179,0],[k*.141,.176,0]],.028)
      g.oval(k*.139,.191,0,.052,.053,.047)
    }
  }
}
export function carve(f,type,x,y,z,scale,yaw=0,roll=0){
  const map=bench.get(f.beforeBatch),cut=patterns[type]
  if(!map.has(cut))map.set(cut,[])
  const [X,Z]=f.survey(x,z)
  map.get(cut).push({x:X,z:Z,y:y+f.datum,yaw:f.yaw+yaw,scale,roll})
}

// Abbreviated relief of the crowned shields over the eastern sacristies.
// Castles and bars are among the devices. Small quarterings are inferred.
function quarterings(g){
  g.block(0,0,0,.029,.988,.033,.006)
  g.block(0,.058,0,.958,.027,.033,.006)
  for(const k of sides)for(const j of sides){
    const p=g.child(k*.237,.046+j*.221,0,j<0?.82:1)
    if(k===j){
      p.block(0,-.045,0,.274,.167,.055,.017)
      for(let i=-1;i<=1;i++){
        p.block(i*.108,.062,0,.071,i?.118:.164,.062,.013)
        p.block(i*.108,i?.119:.149,.005,.092,.023,.068,.005)
        p.oval(i*.108,.066,.062,.01,.022,.009)
      }
      p.child(0,0,0,1,0,.54).oval(0,-.088,.05,.029,.045,.01)
    }else for(let i=-2;i<=2;i++)p.block(i*.069,0,0,.031,.337,.031,.01)
  }
}

const drip=profile(-.018,-.19,.005).projection(.071).astragal(.032).cavetto(.105,.104)
  .fillet(.024).ovolo(.06,.061).drip(.046,.017).fillet(.092).weather(.27,.093).points
export function string(f,w,y,z,back=0){
  const r=w/2
  runMoulding(f,{path:[[-r,y,z],[r,y,z]],returns:[back,back],colour:trim,section:drip})
}

// A blind traceried panel on each projecting face. The shafts break
// forward at the springing, the cusp and two leaf stops sit inside it.
export function panel(f,x,y,z,w,h){
  const rise=w*.75,spring=y+h-rise
  f.box(x,(y+spring)/2,z,w,spring-y,.074,honey)
  arc(f,x,spring,z,w,rise,.075,honey)
  arch(f,x,spring,z+.094,w,rise,.198,trim)
  arch(f,x,spring,z+.077,w*.81,rise*.77,.128,stone)
  for(const k of sides){
    const X=x+k*w*.496
    f.cyl(X,(y+spring)*.5,z+.081,.061,.071,spring-y,trim,8)
    for(const v of [y+.083,spring-.094])f.cyl(X,v,z+.081,.115,.102,.155,stone,8)
    arch(f,x+k*w*.184,spring,z+.115,w*.364,w*.297,.111,trim)
    carve(f,'leaf',x+k*w*.22,spring-.089,z+.148,w*.241,0,k*.48)
  }
  f.box(x,(y+spring)*.5,z+.107,.064,spring-y,.112,trim)
  annulus(f,x,spring+w*.347,z+.122,w*.113,.124,trim)
  carve(f,'flower',x,spring+w*.347,z+.15,w*.183)
  f.box(x,y,z+.066,w+.146,.115,.239,trim)
}

export function pierDress(f,base,top,width,depth,z){
  const h=top-base
  for(const [a,b] of [[.082,1],[.5,1],[.87,.87],[1,.806]]){
    const y=base+a*h
    string(f,width*b+.082,y-.264,z+depth*b*.5,depth*b*.68)
  }
  const Z=z+depth*.403
  if(base<1){
    const y=base+.5*h,b=.37*h
    for(const k of sides){
      const x=k*width*.362
      f.cyl(x,y+b*.49,Z+.042,.131,.164,b*.98,stone,10)
      for(const v of [y+.187,y+b-.273])f.cyl(x,v,Z+.05,.207,.164,.234,trim,8)
    }
    const w=width*.494
    panel(f,0,y+.325,Z+.078,w,b-.96)
    panel(f,0,y+b+.114,Z+.011,w*.89,.13*h-.691)
    carve(f,'beast',0,top-.507,Z+.02,width*.604)
    carve(f,'boss',0,top-1.168,Z+.174,width*.347)
    for(const k of sides){
      const x=width*.446*k
      for(const j of [-1,1])f.cyl(x+j*.058,h*.29,z+depth*.494,.071,.076,h*.414,trim,8)
      carve(f,'spray',x,h*.5-.699,z+depth*.516,.514)
    }
  }else{
    panel(f,0,base+h*.096,z+depth*.5,width*.528,h*.391)
    carve(f,'beast',0,top-.445,Z+.012,.801)
  }
}

// Raised rolls trace the whole concave soffit on both faces. The double
// weathering on the sloping back is the channel carrying the roof water.
export function flyerRibs(f,low,span,lift){
  const run=Array.from({length:19},(_,i)=>{
    const a=i*pi/36
    return [span*Math.sin(a),low+.63*lift*Math.cos(a)]
  })
  const section=profile(-.057,-.019,.005).fillet(.092).ovolo(.064,.093)
    .astragal(.056).projection(.099).cavetto(.062,-.081).fillet(-.075).points
  for(const k of sides){
    const path=(k===1?run:run.slice().reverse()).map(([x,y])=>[x,y,k*.441])
    runMoulding(f,{path,plane:'elevation',section:section.map(([u,v])=>[u*k,v*k]),colour:trim})
    f.beam(0,low+lift,k*.42,span,low+.393*lift,k*.42,.178,trim)
    f.beam(0,low+lift-.253,k*.421,span,low+.393*lift-.253,k*.421,.127,honey)
  }
}
