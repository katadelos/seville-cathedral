// Local elevation drawings in metres. Both sides of each aperture share
// the same piercing and glass bed. The reveal turns at each real cusp.
import {repeatRelief,mouldings} from '../architecture/nearby.js'
import {stoneTrace,insetContour} from '../architecture/stoneTrace.js'
import {sweep,samples} from '../architecture/geometry/surfaces.js'
import {roundel,cuspedHead} from '../architecture/gothic/traceryLayout.js'
import {archPath} from '../architecture/profiles.js'
import {reliefColour} from '../architecture/materials.js'
import {carving,flower,blade} from '../architecture/ornament/relief.js'

const {PI,sin,cos}=Math,tau=2*PI,sides=[-1,1]
const pigment=colour=>reliefColour(colour,'ashlar')
const pale=pigment('#ead3af'),gold=pigment('#cfb48e'),cove=pigment('#ab8a65')
const ash=pigment('#d8bf98'),ivory=pigment('#e7cda2')
const bench=new WeakMap()
export function stones(s,draw){
  const cuts=new Map()
  bench.set(s.beforeBatch,cuts)
  draw()
  for(const {draw,places} of cuts.values())repeatRelief(s,places,draw)
  bench.delete(s.beforeBatch)
}
function stamp(f,id,x,y,z,draw,roll=0,scale=1,back=false){
  const cuts=bench.get(f.beforeBatch)
  if(!cuts.has(id))cuts.set(id,{draw,places:[]})
  const [X,Z]=f.survey(x,z)
  cuts.get(id).places.push({x:X,y:y+f.datum,z:Z,yaw:f.yaw+(back?PI:0),roll,scale})
}

const circle=(r,n=96,x=0,y=0)=>samples(n,t=>[x+r*cos(t*tau),y+r*sin(t*tau)],true)
const radial=(a,r=1)=>p=>p.map(([u,v])=>[r*(u*cos(a)-v*sin(a)),r*(v*cos(a)+u*sin(a))])
const mirror=points=>[...points,...points.slice(1,-1).reverse().map(([x,y])=>[x,-y])]
const move=(path,x,y)=>path.map(([u,v])=>[u+x,v+y])
const roll=[[-1,-.29],[-.98,.41],[-.78,.76],[-.42,.934],[0,1],[.4,.94],[.78,.75],[1,.33],[1,-.29]]
const welt=[[-1,-.48],[-1,.34],[-.57,.91],[.47,.91],[1,.32],[1,-.48]]
function rail(f,path,z,w,h,c,section=roll,loop=true,range=184){
  sweep(f,c,path.map(([x,y])=>[x,y,z]),section.map(([x,y])=>[x*w,y*h]),
    {up:[0,0,1],loop,range,closed:true,smooth:section===roll,mitre:true})
}
function both(f,path,z,w,h,c,section,loop,range){
  for(const k of sides)rail(f,path,z*k,w,h*k,c,section,loop,range)
}

// Cut a double-faced stone web. The fillet follows a parallel to the
// true outline, so a cusp stays sharp when a light is particularly tall.
function plate(f,outline,holes,depth){
  const trace=stoneTrace(mouldings(f,240))
  for(const k of sides)trace.plane(ash,k*depth,outline,holes.map(h=>h.path))
  for(const {path,width,boss} of holes){
    const throat=insetContour(path,width)
    trace.bevel(cove,throat,-.077,throat,.077)
    for(const k of sides){
      trace.bevel(gold,path,k*depth,throat,k*.077)
      rail(f,path,k*depth,width*.48,k*width*.75,boss?pale:ivory,welt,true,116)
    }
  }
  trace.bevel(gold,outline,depth,outline,-depth)
}

// The west rose has a clear central medallion, twelve open rays and
// smaller lights set alternately between them. The widths and cusp
// sections are estimates from the view up the nave and the west close.
function western(f,r){
  const holes=[{path:circle(r*.296),width:.057,boss:true}]
  for(let i=0;i<12;i++){
    const a=i*PI/6
    const radialLight=(path,width,boss=false,turn=0)=>holes.push({path:radial(a+turn,r)(path),width,boss})
    // Retain a narrow neck between the lower drop and the five lobes.
    radialLight(mirror([[.326,0],[.341,.023],[.367,.047],[.401,.069],[.441,.082],
      [.483,.084],[.509,.074],[.519,.044],[.531,.052],[.553,.048],
      [.576,.032],[.593,0]]),.031)
    radialLight(roundel(.753,0,.152,5,0),.032,true)
    radialLight(roundel(.871,0,.078,4,0),.024,false,PI/12)
    radialLight(mirror([[.382,0],[.414,.014],[.476,.024],[.548,.056],[.593,.076],
      [.617,.075],[.637,.062],[.648,.038],[.646,.023],[.672,.032],
      [.709,.029],[.763,0]]),.021,false,PI/12)
  }
  plate(f,circle(r*.996,120),holes,.204)
  for(const [v,z,w,h,c] of [[.296,.203,.052,.07,pale],[.313,.214,.031,.046,gold],
    [.942,.214,.041,.066,pale],[.961,.215,.055,.053,ivory]])both(f,circle(v*r),z,w,h,c)
  // The forward order separates the petal pairs. It steps back into
  // the flat stone at each intersection with the secondary wheels.
  for(let i=0;i<12;i++){
    const a=PI*i/6
    for(const k of sides){
      const p=[[.313,.015],[.357,.059],[.421,.097],[.493,.109],[.543,.095],
        [.574,.056],[.609,.047],[.619,.082],[.641,.128],[.699,.163],
        [.762,.172],[.823,.162],[.882,.126],[.915,.072],[.937,.023]]
      both(f,radial(a,r)(p.map(([u,v])=>[u,v*k])),.209,.041,.066,ivory,roll,false)
    }
    both(f,move(circle(.154*r,39),.753*r*cos(a),.753*r*sin(a)),.207,.038,.056,pale)
  }
}

// Rosette carved on a raised stud. Two leaves spring from the same
// collar. Turn this small cutting with the local angle of the rim.
function blossom(f){
  const b=carving(f,{colour:'#e8d2aa',range:90})
  b.oval(0,0,.041,.263,.26,.122,10)
  flower(b.child(0,0,.113,.862),7)
  for(const k of sides)blade(b.child(.136*k,.118,.081,.425,-k*.77),
    {width:.47,curl:.22,lobes:2,veins:false})
}
function heart(f){
  const b=carving(f,{colour:'#ddbd96',range:116})
  for(const k of sides){
    const edge=[[0,0],[.123,.117],[.223,.132],[.273,.063],[.275,-.013],[.19,-.108],
      [.098,-.119],[.103,-.231],[.091,-.33],[0,-.47]]
    b.tube(edge.map(([x,y])=>[k*x,y,.045]),.038,{steps:7})
    blade(b.child(k*.062,.006,.037,.292,k*1.862),{width:.61,curl:.21,lobes:2,veins:false})
  }
  b.oval(0,-.169,.038,.059,.099,.065,9)
}

// Section from the daylight edge up to the face of the wall. Set the
// rebates back into the 1.2 m thickness instead of attaching a rim.
function surround(f,r,index){
  const width=index>=3?.655:1
  const reveal=[[-.165,.014],[-.165,.193],[-.156,.231],[-.125,.262],[-.086,.282],
    [-.079,.312],[-.054,.322],[-.054,.35],[-.079,.369],[-.089,.395],[-.072,.419],
    [-.041,.434],[.019,.439],[.031,.497],[.024,.536],[.051,.552],[.086,.566],
    [.099,.619],[.123,.697],[.196,.717],[.211,.693],[.243,.689],[.252,.621],[.291,.564],[.302,.356]]
  const ring=circle(r,128)
  for(const k of sides)rail(f,ring,0,width,k,gold,reveal)
  for(const [v,z,w,h,c] of [[-.128,.264,.061,.079,pale],[-.031,.434,.046,.059,ivory],
    [.077,.59,.072,.08,ivory],[.184,.698,.072,.086,pale],[.294,.626,.039,.059,cove],
    [.413,.619,.052,.105,gold],[.49,.633,.034,.067,pale]]){
    both(f,circle(r+width*v,112),z,w*width,h,c)
  }
  const belt=circle(r+.358*width,112)
  both(f,belt,.59,.113*width,.052,cove,welt)
  // Distinct rim sizes about the narrow western narrative roundels
  // and the large, unobstructed Renaissance transept medallions.
  if(index>=3)return
  const n=index===0?36:26
  for(let i=0;i<n;i++){
    const a=i*tau/n
    const q=radial(a+PI/2)
    const d=r+.457
    const curve=archPath(0,0,d*Math.sin(PI/n),index?.76:.482,true,9)
    const path=q(curve.map(([x,y])=>[x,y+d-.044]))
    rail(f,path,.658,.064,.088,pale,roll,false)
    const lobes=cuspedHead(0,d,.834*d*sin(PI/n),index?.57:.361,3)
    rail(f,q(lobes),.651,.039,.079,ivory,welt,false)
  }
}

export function roseStone(f,y,r,index){
  stamp(f,'rim'+r,0,y,0,g=>surround(g,r,index))
  if(index===0)stamp(f,'wheel',0,y,0,g=>western(g,r))
  const wide=index<3
  const orbit=(n,d,z,draw,id,scale,inside=false,phase=0)=>{
    for(let i=0;i<n;i++){
      const a=(i+phase)*tau/n
      stamp(f,id,d*cos(a),y+d*sin(a),inside?-z:z,draw,(inside?-1:1)*(a-PI/2),scale,inside)
    }
  }
  const count=index===0?36:wide?26:18
  for(const inside of [true,false]){
    orbit(count*3,r+(wide?.346:.232),.657,blossom,'stud',wide?.208:.14,inside)
    if(!index){
      orbit(12,r*.315,.261,blossom,'stud',.344,inside)
      orbit(12,r*.565,.252,blossom,'stud',.262,inside,.5)
      orbit(12,r*.926,.248,blossom,'stud',.256,inside)
      orbit(24,r*.728,.223,blossom,'stud',.19,inside,.5)
    }
  }
  if(wide){
    orbit(count,r+(index?1.273:.994),.661,blossom,'stud',.424)
    orbit(count,r+(index?1.024:.814),.679,heart,'heart',.538,false,.5)
  }
}

// The jamb profile runs continuously into the archivolt. Arch and
// upright share their springing point, so the hollow does not kink.
function standing(f,w,h,n,variant){
  const r=w*.5,rise=w*.71,step=w/n
  const arch=(d,start)=>[[-r-d,start],...archPath(0,h,r+d,rise+d,true,24),[r+d,start]]
  const outline=arch(.009,0)
  const holes=[]
  const aperture=(path,width=.026,boss=false)=>holes.push({path,width,boss})
  const head=(cx,y,radius,foils,phase=PI/2)=>{
    aperture(roundel(cx*w,h+y*w,radius*w,foils,phase),.021)
    both(f,circle(radius*w+.012,28,cx*w,h+y*w),.147,.031,.032,ivory,roll,true,138)
  }
  // A pair of dressed mullions land on each side of the lower cusp.
  // Minute leaf points at their heads return to the enclosing mould.
  for(let i=0;i<n;i++){
    const x=(i+.5-n/2)*step
    const b=step*.429,cusps=variant===1?5:3
    const mouth=cuspedHead(x,h,b,step*(n===3?.578:.618),cusps)
    aperture([[x-b,.019],...mouth,[x+b,.019]],.024,true)
    both(f,archPath(x,h,step*.5,step*.68,true,10),.158,.033,.041,pale,roll,false)
    if(i){
      const X=x-step/2
      both(f,[[X,0],[X,h]],.15,.051,.062,pale,roll,false)
      for(const k of sides){
        both(f,[[X+k*.059,.03],[X+k*.059,h]],.15,.022,.028,ivory,welt,false)
      }
    }
  }
  head(0,.402,.151,variant===0?6:variant===1?8:5)
  // Upper and lateral spandrels each have their own cusped opening.
  const apex=[[0,.57],[.047,.584],[.067,.599],[.079,.62],[.052,.619],[.049,.638],[.036,.651],[0,.677]]
  const crown=[...apex,...apex.slice(1,-1).reverse().map(([x,y])=>[-x,y])]
  const mount=(outline,k)=>outline.map(([x,y])=>[k*x*w,h+y*w])
  aperture(mount(crown,1),.016)
  for(const k of sides){
    head(k*.247,.273,.077,variant===1?5:4,PI/4)
    // The lateral dagger turns back into the common arch.
    const leaf=[[.286,.472],[.278,.434],[.297,.406],[.325,.402],[.339,.368],
      [.321,.349],[.288,.36],[.247,.374],[.221,.392],[.214,.413],
      [.18,.42],[.178,.46],[.15,.504],[.101,.551],[.12,.587],
      [.157,.569],[.179,.538],[.196,.53],[.228,.522],[.252,.503]]
    aperture(mount(leaf,k),.019)
    const pocket=[[.427,.215],[.399,.263],[.352,.319],[.35,.268],[.334,.224],
      [.358,.206],[.375,.179],[.39,.195]]
    if(n===4)aperture(mount(pocket,k),.017)
    const knee=[[.239,.068],[.208,.106],[.181,.151],[.169,.175],[.197,.178],
      [.213,.165],[.247,.183],[.294,.168],[.277,.115]]
    if(n===4)aperture(mount(knee,k),.016)
    const spandrel=n===4?
      [[.025,.22],[.091,.246],[.132,.256],[.145,.23],[.177,.213],[.146,.199],[.111,.188],[.083,.144],[.035,.099]]:
      [[.067,.226],[.102,.239],[.135,.242],[.131,.211],[.172,.182],[.174,.096],[.123,.162]]
    aperture(mount(spandrel,k),.019)
    // Each pair of lower lancets is bound by a larger pointed arch.
    if(n===4)both(f,archPath(k*w*.25,h,w*.248,w*.36,true,12),.154,.041,.055,pale,roll,false)
    if(n===3)both(f,archPath(k*w*.251,h,w*.237,w*.357,true,13),.148,.035,.047,pale,roll,false)
  }
  plate(f,outline,holes,.148)
  // The deep bed backs the first slender roll all along the edge.
  // Dressed drums flank the glass on the outer and inner faces.
  const rebate=[[-.182,.03],[-.182,.163],[-.173,.226],[-.119,.259],[-.095,.297],[-.092,.348],
    [-.126,.383],[-.124,.426],[-.085,.472],[-.053,.507],[-.018,.538],[-.017,.597],
    [.052,.637],[.092,.632],[.122,.576],[.218,.544],[.218,.046]]
  for(const k of sides)rail(f,arch(0,0),0,1,k,gold,rebate,false,236)
  for(const [u,z,a,b,c] of [[-.158,.19,.036,.051,pale],[-.093,.335,.042,.079,ash],
    [-.087,.414,.061,.093,ivory],[.017,.561,.067,.093,pale],[.102,.619,.053,.06,cove],
    [.204,.643,.076,.102,ivory],[.304,.613,.043,.058,gold]]){
    both(f,arch(u,0),z,a,b,c,roll,false)
  }
  // The string course underneath returns over a roll and a cavetto.
  const sill=[[-.195,-.045],[-.188,.113],[-.15,.164],[-.125,.178],[-.096,.151],
    [-.079,.115],[-.042,.113],[-.026,.184],[.012,.184],[.024,.118],[.019,-.093]]
  both(f,[[r+.383,0],[-r-.383,0]],.627,1,1,pale,sill,false)
}

export function windowStone(f,sill,spring,w,n,index){
  const h=spring-sill
  const variant=n===3?2:index%2
  stamp(f,['lancet',w,h,variant].join('/'),0,sill,0,g=>standing(g,w,h,n,variant))
  // Clustered angle shafts, drums, a carved neck and the sloping sill.
  for(const k of sides){
    for(const j of sides){
      const X=j*(w/2+.195)
      f.cyl(X,(sill+spring)*.5,k*.619,.081,.083,h,'#ddc39e',10)
      for(const [y,r,R,d] of [[sill+.072,.173,.178,.14],[sill+.203,.094,.168,.128],
        [sill+.271,.114,.12,.059],[spring-.189,.131,.093,.068],
        [spring-.092,.187,.103,.15],[spring,.182,.194,.065]])
        f.cyl(X,y,k*.619,r,R,d,'#e5cca6',10)
      stamp(f,'stud',X,spring-.134,k*.76,blossom,0,.246,k<0)
      stamp(f,'stud',j*w*.239,spring+w*.357,k*.176,blossom,0,.219,k<0)
    }
    const step=w/n
    for(let i=1;i<n;i++){
      const x=i*step-w*.5
      f.cyl(x,spring-.048,k*.157,.117,.083,.124,'#e0c59f',8)
      f.cyl(x,sill+.072,k*.157,.09,.131,.148,'#d3b48c',8)
      stamp(f,'stud',x,spring-.046,k*.243,blossom,0,.189,k<0)
    }
    f.box(0,sill-.061,k*.283,w+.5,.152,.66,'#caad84')
  }
}
