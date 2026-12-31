import {reliefColour} from '../architecture/materials.js'
import {mouldings,repeatRelief} from '../architecture/nearby.js'
import {cap,loft,revolve,samples} from '../architecture/geometry/surfaces.js'
import {profile} from '../architecture/geometry/moulding.js'
import {compoundPier} from '../architecture/masonry/compoundPier.js'
import {acanthusSpray,carvedLeaf,carving} from '../architecture/ornament/relief.js'

const pi=Math.PI,weathered=c=>reliefColour(c,'weatheredAshlar')
const ashlar=c=>reliefColour(c,'ashlar')
const stone=['#e4cfad','#e8d3b1','#ecd7b2','#e7d1ab','#e0caa5','#d9c09e','#e7d0af']
  .map((c,i)=>i===2?weathered(c):ashlar(c))
const bed=weathered('#927c60'),arris=weathered('#bea47e'),light=ashlar('#f4e4c7')
const {sin,cos}=Math
const point=(a,r)=>[r*sin(a),r*cos(a)]
const shaftStart=1.726,firstImpost=17.224,lowerBeds=31

// Based on Rodríguez Estévez et al., Lexicon 38 (2024), figs. 7–16.
// Each pier is set out from its high side. The adjacent transverse arches
// receive triplets of rolls. The thicker formerets receive five rolls.
// The templates face the nave along +Z and the crossing along +Z,+X.
function orders(r){
  const central=r>1.6,cross=r>1.9
  return Array.from({length:8},(_,i)=>{
    const a=i*pi/4,diagonal=i%2===1
    const upper=central&&(i===0||i===1||i===7||cross&&(i===2||i===3))
    const broad=central&&(i===6||i===(cross?4:2))
    const keyed=!diagonal||upper
    const group={a,diagonal,upper,broad,rolls:[]}
    function roll(turn,d,t,main=false){
      group.rolls.push({a:a+turn,d:r*d,t:r*t,main,key:main&&keyed,upper,diagonal})
    }
    if(!diagonal)roll(0,.878,.106,true)
    else if(upper)roll(0,.815,.082,true)
    else roll(0,.785,.071,true)
    for(const k of [-1,1]){
      if(diagonal)roll((upper?.149:.192)*k,upper?.778:.735,upper?.034:.03)
      else roll((broad?.196:.212)*k,.819,.049)
      if(broad)roll(.341*k,.779,.043)
    }
    group.rolls.sort((a,b)=>a.a-b.a)
    return group
  })
}

function offset({a,d},x,z){
  return [sin(a)*(d+z)+cos(a)*x,cos(a)*(d+z)-sin(a)*x]
}

// A short listel on the arch roll gives the section its almond profile.
// The other rolls retain circular shoulders. A knife arris without base
// or capital separates each pair of coves between the eight orders.
function contour(m,abacus){
  const {key,t,main}=m
  const side=abacus?[[0,1.52],[.563,1.52],[1.017,.841],[1.023,.062]]:
    key?[[0,1.155],[.175,1.155],[.175,1.028],[.442,.92],[.709,.71],[.921,.393],[1,0],[.987,-.154]]:
    main?[[0,1],[.411,.912],[.717,.697],[.926,.379],[1,0],[.974,-.218]]:
      [[0,1],[.561,.828],[.939,.344],[.983,-.157]]
  return [...side.map(([x,z])=>offset(m,-x*t,z*t)).reverse(),...side.slice(1).map(([x,z])=>offset(m,x*t,z*t))]
}

function bundle(groups,r,abacus=false,upper=false){
  function fold(i){
    const left=groups[(i+7)%8],right=groups[i%8]
    const bias=(left.broad?.084:0)-(right.broad?.084:0)
    const a=(i-.5)*pi/4+bias
    const d=(left.upper||right.upper?.803:.782)*r
    return [a,d]
  }
  function hollow(path,a,b){
    const x=(a[0]+b[0])*.5,z=(a[1]+b[1])*.5
    const depth=abacus?.978:.956
    path.push([x*depth,z*depth])
  }
  return groups.map((g,i)=>{
    const [a,h]=fold(i),[b,d]=fold(i+1)
    const path=[point(a,h),point(a+.019,h*.936)]
    if(upper&&!g.upper)path.push(point(g.a,r*.674))
    else for(const m of g.rolls){
      const q=contour(m,abacus)
      hollow(path,path.at(-1),q[0])
      path.push(...q)
    }
    const end=point(b-.019,d*.936)
    hollow(path,path.at(-1),end)
    path.push(end,point(b,d))
    return path
  })
}
// Curved counterpart to the Oxford stone bed. Each stone spans a pair
// of shafts. Shift the bond one shaft per course. Cutting the arrises
// down to a common sunken bed preserves the contour around the hollows.
function drums(f,parts,lo,hi,rows){
  const face=(line,y,d)=>line.map(([x,z])=>[x*d,y,z*d])
  const along=parts.flatMap(p=>p.slice(1))
  for(let j=0;j<rows;j++){
    const y=lo+(hi-lo)*j/rows,top=lo+(hi-lo)*(j+1)/rows
    const k=j%2,bevel=.010,steps=parts.length
    // Higher up the millimetre bevels merge visually with the mortar.
    // Use a single mortar bed above the first twelve courses.
    const joint=.0054,bevelled=y<7.18
    for(let i=k;i<steps;i+=2){
      const path=[...parts[i],...parts[(i+1)%steps].slice(1)]
      const c=stone[(i*13+j*5+(i*j)%3)%stone.length]
      const d=bevelled?1+.0018*Math.sin(37*i+17*j):1
      const bottom=face(path,y+joint,d),upper=face(path,top-joint,d)
      loft(f,c,[bottom,upper],{closed:false})
      if(!bevelled)continue
      loft(f,arris,[face(path,y+.0011,.9958),bottom],{closed:false})
      loft(f,c,[upper,face(path,top-.0011,.9958)],{closed:false})
      for(const t of [0,path.length-1]){
        const edge=[path[t],path[t].map(p=>p*(1-bevel))]
        loft(f,bed,[face(edge,y,d),face(edge,top,d)],{closed:false})
      }
    }
    if(j&&!bevelled)loft(f,arris,[face(along,y-joint,1),face(along,y+joint,1)])
    else if(j)loft(f,bed,[face(along,y-.0011,.9958),face(along,y+.0011,.9958)])
  }
}

// Broached octagonal apron with smaller diagonal points. The upper
// surfaces of the slope curve in between buttresses. See the iron eyes
// and double scotia in the western nave survey dMo9DM6FyV4ZgNVlKdypQA.
function foot(f,r){
  function plan(s,curve=0){
    return Array.from({length:8},(_,i)=>{
      const a=i*pi/4,d=i%2?.982:1.069,e=i%2?1.069:.982
      const pos=t=>point(a+t,s*d*r)
      const p=pos(.079),q=point(a+pi/4-.079,s*e*r)
      const mid=t=>[(p[0]+(q[0]-p[0])*t)*(1-curve*sin(t*pi)),
        (p[1]+(q[1]-p[1])*t)*(1-curve*sin(t*pi))]
      return [pos(-.079),p,mid(.25),mid(.5),mid(.75)]
    }).flat()
  }
  const section=profile(-.024,0).projection(.038).fillet(.021).torus(.022,.051)
    .fillet(.024).weather(.039,.042).points
  const step=profile(-.018,0).projection(.046).fillet(.018).scotia(.021,.056)
    .fillet(.014).torus(.017,.058).weather(.038,.035).points
  const lower=plan(1)
  compoundPier(f,{free:true,colour:stone[2],plan:lower,
    stages:[{y:.116},{y:.172},{y:.187,plan:plan(.994)},{y:.447},{y:.471,plan:plan(.987),colour:bed},
      {y:.486,plan:plan(1)},{y:.571},{y:.716,plan:plan(.923,.036)},{y:.741,plan:plan(.919,.041),colour:arris},
      {y:.912,plan:plan(.861,.069)},{y:1.097,plan:plan(.753,.091)},{y:1.329,plan:plan(.687,.08)}],
    courses:[{y:.427,section,colour:stone[1]},{y:.683,section:step,colour:stone[0]}]})
  const pen=mouldings(f,46),iron=reliefColour('#58432c','iron')
  for(let j=0;j<8;j++){
    const a=lower[j*5+1],b=lower[(j*5+5)%40]
    const yaw=Math.atan2(a[1]-b[1],b[0]-a[0])
    for(const t of [.333,.666]){
      const x=a[0]+t*(b[0]-a[0]),z=a[1]+t*(b[1]-a[1])
      const p=(v,y)=>[x+v*cos(yaw)+.0018*sin(yaw),y,z-v*sin(yaw)+.0018*cos(yaw)]
      pen(bed,p(-.004,.128),p(.004,.128),p(.004,.467),p(-.004,.467))
    }
    const g=carving(f,{colour:iron,range:24,transform:([u,v,d])=>
      [(a[0]+b[0])*.5+u*cos(yaw)+d*sin(yaw),.318+v,(a[1]+b[1])*.5-u*sin(yaw)+d*cos(yaw)]})
    g.tube([[0,0,-.019],[0,0,.067]],.015,{steps:5})
    g.tube(samples(10,t=>[.047*cos(2*pi*t),-.027*sin(2*pi*t),.087+.04*sin(2*pi*t)],true),
      .009,{steps:4,loop:true})
  }
}

function pedestal(f,m){
  const {t,a,main,key,diagonal}=m,n=main&&key?8:6
  const flat=key?pi/n:0
  // A prismatic stem dies into the talus where it meets the plinth.
  // Each face of the pedestal is hollowed between the vertical arrises.
  const bottom=main?(diagonal?.669:.479):diagonal?.911:.714
  const y=shaftStart
  const ring=(height,r)=>samples(n*2,(u,j)=>{
    const b=u*2*pi+flat,d=t*r*(j%2?cos(pi/n)*.926:1)
    const [x,z]=offset(m,d*sin(b),d*cos(b))
    return [x,height,z]
  },true)
  const shoulder=y-.23*t
  loft(f,stone[main?0:2],[ring(bottom,1.286),ring(shoulder-1.448*t,1.286),
    ring(shoulder-1.376*t,1.191),ring(shoulder-1.317*t,1.199),ring(shoulder-1.217*t,1.369),
    ring(shoulder-1.119*t,1.396),ring(shoulder-.633*t,1.043),ring(shoulder-.437*t,1.022)],
    {smooth:false})
  const [x,z]=point(a,m.d)
  revolve(f,light,[[-.754,1.024],[-.653,1.179],[-.546,1.265],[-.389,1.307],
    [-.267,1.25],[-.186,1.139],[-.119,1.091],[-.086,1.132],[.036,1.132],[.046,.986]]
    .map(([q,k])=>[y+q*t,t*k]),{x,z,steps:main?14:9,caps:true})
}

function impost(f,groups,r,y,last){
  const plan=bundle(groups,r,true,last).flatMap(p=>p.slice(1))
  const ring=(h,k)=>plan.map(([x,z])=>[x*k,y+h,z*k])
  const trace=[[-.268,.877],[-.212,.941],[-.174,.992],[-.136,1],[-.102,.98],[-.077,1.007],[-.011,1.009],[0,.974]]
  loft(f,stone[1],trace.map(([h,k])=>ring(h,k)))
  const pen=mouldings(f)
  cap(pen,stone[2],ring(-.268,.877).reverse())
  cap(pen,stone[2],ring(0,.974))
  for(const g of groups)if(g.upper===last)for(const m of g.rolls){
    const {a,d,t,main}=m,[x,z]=point(a,d)
    const h=main?.507:.327
    revolve(f,stone[main?1:4],[[0,1.013],[.078,1.224],[.131,1.257],[.187,1.14],
      [.232,1.064],[.452,1.066],[.714,1.243],[1,1.564]]
      .map(([p,q])=>[y-.176+h*(p-1),t*q]),{x,z,steps:main?12:8})
  }
}

function clusteredPier(f,r,groups){
  foot(f,r)
  const plan=bundle(groups,r)
  // A quiet continuation behind the sloped stone closes the coves.
  revolve(f,stone[2],[[.832,r*.703],[1.751,r*.716]],{steps:24,caps:true})
  for(const g of groups)for(const m of g.rolls)pedestal(f,m)
  drums(f,plan,shaftStart,firstImpost,lowerBeds)
  impost(f,groups,r,17.25,false)
  if(r>1.6){
    drums(f,bundle(groups,r,false,true),firstImpost,27.22,19)
    impost(f,groups,r,27.25,true)
  }
}

// Across the nave each fillet and hollow still contributes to the
// silhouette, but the 5 mm mortar beds are narrower than one pixel.
// Sweep the same clustered section between the principal courses.
function distantPier(f,r,groups){
  const ring=(path,y,k)=>path.map(([x,z])=>[x*k,y,z*k])
  const apron=bundle(groups,r,true).flatMap(p=>p.slice(1))
  loft(f,stone[2],[[.115,1.068],[.58,1.068],[.72,1.006],[1.28,.936],[shaftStart,.95]]
    .map(([y,k])=>ring(apron,y,k)))
  function lift(upper,lo,hi){
    const parts=bundle(groups,r,false,upper)
    for(let i=0;i<parts.length;i++){
      const path=parts[i]
      loft(f,i%3===1?stone[2]:stone[i%stone.length],
        [ring(path,lo,1),ring(path,hi-.22,1)],{closed:false})
    }
    const band=bundle(groups,r,true,upper).flatMap(p=>p.slice(1))
    loft(f,stone[1],[[hi-.43,.86],[hi-.19,1],[hi-.02,1],[hi,.925]]
      .map(([y,k])=>ring(band,y,k)),{caps:true})
  }
  lift(false,1.22,17.25)
  if(r>1.6)lift(true,17.22,27.25)
}

// A real roll that receives a rib gets a crown of curled foliage.
// On the taller side the first band continues bare past the column.
function leaves(f,oak){
  const g=carving(f,{colour:light,range:51})
  acanthusSpray(g.child(0,0,-.045,1.066,0,.906),{fine:false})
  carvedLeaf(g.child(-.066,.02,.088,.979),{veins:oak,curl:oak?1.18:1.44,
    stations:oak?undefined:[[0,.038,0],[.173,.173,.041],[.261,.141,.07],
      [.411,.299,.122],[.527,.201,.193],[.734,.312,.25],[.824,.216,.329],[.792,.09,.412]]})
}

// The southern transept swifts cling at the bed joint on one of the
// three inward-facing shafts. The listel stands proud of its roll.
export function transeptJoint(side,index,row){
  const roll=orders(1.84)[0].rolls[1+side*index]
  const theta=roll.a-side*pi/2
  return {theta,radius:roll.d+roll.t*(roll.key?1.155:1),
    y:shaftStart+row*(firstImpost-shaftStart)/lowerBeds}
}

export function pierRow(s,r,places){
  const groups=orders(r),sprays=[[],[]]
  const poses=places.map(({x,z})=>{
    const side=r>1.9?Math.atan2(10.5-x,-z)-pi/4:
      r<1.6?0:Math.abs(z)===8.5?(z<0?0:pi):x===2?pi/2:-pi/2
    for(const g of groups)for(const m of g.rolls){
      const yaw=m.a+side,d=m.d+m.t*1.07
      const height=m.upper?27.25:17.25
      sprays[Number(m.diagonal===m.main)].push({x:x+d*sin(yaw),z:z+d*cos(yaw),
        y:height-(m.main?.655:.468),yaw,scale:m.main?.535:.322})
    }
    return {x,z,yaw:side}
  })
  repeatRelief(s,poses,f=>clusteredPier(f,r,groups),f=>distantPier(f,r,groups))
  sprays.forEach((list,key)=>repeatRelief(s,list,f=>leaves(f,key)))
}

// The engaged clusters have space for one pointed shaft on the centre
// line and a reduced succession of rolls beside each wall return.
export function responds(s,places,top){
  const poses=places.map(({x,z})=>({x,z,yaw:Math.abs(x)>50?-Math.sign(x)*pi/2:z<0?0:pi}))
  repeatRelief(s,poses,f=>{
    const arch=contour({a:0,d:0,t:.284,key:true,main:true},false)
    const parts=[arch,[arch.at(-1),...samples(8,t=>point(1.721+2.841*t,.28)),arch[0]]]
    drums(f,parts,shaftStart,top-.544,Math.round((top-2.265)/.482))
    revolve(f,stone[2],[[.117,.421],[.388,.421],[.421,.407],[.447,.406],[.493,.424],
      [.611,.415],[.794,.381],[.892,.354],[1.193,.354],[1.24,.347],[1.271,.386],[1.324,.393],
      [1.471,.302],[1.541,.31],[1.595,.359],[1.636,.368],[1.691,.314],[1.751,.307]],
      {steps:10,caps:true})
    for(const y of top>20?[17.25,top]:[top])
      revolve(f,stone[1],[[y-.603,.304],[y-.555,.339],[y-.538,.358],[y-.499,.346],
        [y-.48,.31],[y-.236,.402],[y-.146,.457],[y-.116,.441],[y-.088,.465],[y,.465]],
        {steps:10,caps:true})
  })
  repeatRelief(s,poses.map(({x,z,yaw})=>({x:x+.32*sin(yaw),y:top-.527,z:z+.32*cos(yaw),yaw,scale:.42})),f=>leaves(f,true))
}
