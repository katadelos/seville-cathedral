// Portal carving on local elevation axes, positive Z outwards. The pointed
// recesses, rolled voussoirs and projecting brackets take their spacing from
// the west close views (August 2025). Figure poses and attributes are studies.
import {carving,blade,flower,acanthusSpray,crocket} from '../architecture/ornament/relief.js'
import {figureRelief} from '../architecture/ornament/figureRelief.js'
import {samples,sweep,revolve} from '../architecture/geometry/surfaces.js'
import {archPath} from '../architecture/profiles.js'
import {reliefColour} from '../architecture/materials.js'
import {repeatRelief} from '../architecture/nearby.js'
import {pi,sides} from './cutwork.js'

const chalk='#f0debc',ivory='#e7ceaa',calcite='#d2b692',shadow='#a98a66'
const clay='#b77553',earth='#955533',paleClay='#df9d76'
const ring=(x,y,z,r,n=20)=>samples(n,t=>[x+r*Math.sin(2*pi*t),y+r*Math.cos(2*pi*t),z],true)
const croix=[[-.031,-.22],[.031,-.22],[.031,.053],[.142,.053],[.142,.115],[.031,.115],
  [.031,.207],[-.031,.207],[-.031,.115],[-.142,.115],[-.142,.053],[-.031,.053]]

// All sheets in one hatch have identical local cuts. Tilt the miniature
// tabernacles along the arc and fan the full-sized ones across the jamb.
const frames=new WeakMap()
function station(f,draw,x,y,z,scale=1,roll=0,yaw=0){
  let h=frames.get(f)
  if(!h){
    h=new Map()
    frames.set(f,h)
    f.beforeBatch(()=>{
      for(const [emit,places] of h)repeatRelief(f,places,emit)
      frames.delete(f)
    })
  }
  if(!h.has(draw))h.set(draw,[])
  h.get(draw).push({x,y,z,scale,roll,yaw})
}

function leafCourse(f){
  const g=carving(f,{range:63,colour:ivory})
  g.child(0,0,0,1,0,.813).block(0,.234,-.108,.443,.484,.157,.038)
  acanthusSpray(g.child(0,-.036,.008,.641),{fine:false})
  g.oval(0,.244,.126,.049,.068,.049,7)
}
function bosses(f){
  const g=carving(f,{range:46,colour:chalk})
  flower(g.child(0,0,.006,.88),6)
}
function soffit(f){
  const g=carving(f,{range:52,ceiling:true,colour:ivory})
  g.block(0,0,-.043,.997,1.602,.111,.031)
  g.tint(calcite).block(0,0,.062,.872,1.429,.025,.013)
  for(const k of sides){
    g.tube([[k*.421,-.682,.089],[0,0,.088],[k*.421,.682,.089]],.033,{steps:6})
    g.tube([[k*.419,-.696,.083],[k*.419,.696,.083]],.021,{steps:5})
  }
  flower(g.child(0,0,.103,.718),8)
}
function curled(f){
  crocket(f,{size:.92,colour:chalk,range:68})
}
function patch(g,path,b=.015){
  g.tube(path,b,{steps:5,caps:true})
}
function spirelet(g,x,y,z,s){
  const p=g.child(x,y,z,s)
  p.skin([[0,.083],[.184,.083],[.205,.103],[.262,.102],[.296,.084],[.891,.017]].map(([v,r])=>
    samples(6,t=>[r*Math.sin(2*pi*t),v,r*Math.cos(2*pi*t)],true)),true,false,true)
  for(const k of sides)for(let j=0;j<3;j++){
    const r=.102-j*.016,h=.341+j*.173
    p.tube([[k*r*.525,h,0],[k*r,h+.017,.029],[k*(r+.023),h+.059,.041]],.02,{steps:4})
  }
  p.oval(0,.892,0,.052,.096,.052,6)
}

function tabernacle(f){
  // A hollow octagonal cap has a dark intrados, five cantilevered
  // canopies, drop finials, foliate bosses and a stepped abacus.
  const g=carving(f,{colour:ivory,range:95})
  const v=carving(f,{colour:chalk,range:52})
  const stone=reliefColour(calcite,'ashlar')
  const profile=[[.061,.187],[.214,.278],[.363,.374],[.555,.381],[.591,.411],[.629,.432],
    [.664,.412],[.694,.449],[.768,.452],[.789,.417],[.849,.417]]
  revolve(f,stone,profile,{start:pi/8,steps:8,caps:true,faceted:true,range:95})
  for(let i=-2;i<=2;i++){
    const a=i*pi/4
    const to=(u,d)=>[d*Math.sin(a)+u*Math.cos(a),d*Math.cos(a)-u*Math.sin(a)]
    const bed=[[-.155,0],[-.155,.178],[0,.436],[.155,.178],[.155,0]]
    const strips=bed.map(([u,h])=>{
      const [x,z]=to(u,.392)
      return [x,.093+h,z]
    })
    g.tube(strips,.026,{steps:5})
    for(const k of sides){
      const [x,z]=to(k*.141,.39)
      g.oval(x,.061,z,.037,.071,.037,7)
      spirelet(v,x,.211,z,.439)
      const [u,w]=to(k*.068,.404)
      v.tube([[x,.174,z],[u,.219,w],[u,.278,w]],.021,{steps:4})
      const [X,Z]=to(k*.111,.369)
      g.tube([[x,.347,z],[X,.517,Z],[X,.625,Z]],.024,{steps:4})
    }
    const [x,z]=to(0,.402)
    g.oval(x,.466,z,.053,.062,.055,7)
    const [U,V]=to(0,.422)
    g.tube([[U,.454,V],[U,.61,V]],.021,{steps:4})
    for(let j=-1;j<=1;j++){
      const [x,z]=to(.084*j,.409)
      v.oval(x,.659,z,.024,.043,.024,6)
    }
  }
  // The lobes face inward. A pendant occupies the common boss.
  g.oval(0,.037,0,.136,.111,.129)
  for(let i=0;i<8;i++){
    const a=i*pi/4
    g.tube([[0,.009,0],[.195*Math.sin(a),.119,.195*Math.cos(a)],
      [.34*Math.sin(a),.162,.34*Math.cos(a)]],.024,{steps:5})
  }
}

function canopy(f){
  tabernacle(f)
  const g=carving(f,{colour:chalk,range:53})
  for(let i=-2;i<=2;i++){
    const a=i*pi/5.32
    spirelet(g,.386*Math.sin(a),.739,.386*Math.cos(a),.313+.065*(2-Math.abs(i)))
  }
}

function stem(f){
  const g=carving(f,{colour:chalk,range:74})
  const p=carving(f,{colour:calcite,range:128})
  p.block(0,.561,-.173,.277,1.122,.179,.028)
  for(const k of sides){
    p.block(k*.143,.565,-.067,.067,1.156,.122,.016)
    g.tube([[k*.143,0,.012],[k*.143,1.101,.012]],.019,{steps:5})
  }
  for(let i=0;i<4;i++){
    const a=(i%2?1:-1)*.296
    const v=i*.263
    blade(g.child(0,v,.057,.346,a),{width:.62,lobes:2,curl:.35,veins:false})
    for(const k of sides)blade(g.child(0,v,-.007,.218,k*.707),{width:.566,lobes:2,curl:.424,veins:false})
    g.oval(0,v+.062,.078,.037,.049,.049,7)
  }
  g.tube([[0,0,.039],[0,1.114,.039]],.027,{steps:5})
}

const headgear=['mitre','hood','crown','tonsure','beard','veil']
const gesture=[
  [[-.21,1.206,.222],[.276,1.241,.304]],
  [[-.156,1.109,.268],[.172,1.281,.289]],
  [[-.18,1.233,.288],[.12,1.086,.264]],
  [[-.181,1.292,.312],[.143,1.134,.315]],
  [[-.226,.878,.232],[.174,1.421,.187]],
  [[-.112,1.178,.334],[.114,1.194,.331]]
]
// Lay out the fold columns before placing the arms. The falling mantle
// wraps back towards one wrist above a diagonal fold across the lap.
function robe({joint,loft,line,oval,surface},i){
  const k=i%2?1:-1
  joint(0,.977)
  const rows=[[.015,.283,.237],[.036,.289,.235],[.065,.263,.221],[.221,.236,.171],
    [.495,.231,.177],[.748,.202,.165],[.928,.17,.143],[1.085,.169,.145],
    [1.267,.19,.153],[1.366,.224,.132],[1.462,.09,.083]]
  loft(rows,'white',42,(p,t,j)=>{
    const frac=Math.min(1,j/8),q=1-frac*.53
    const d=(.026*Math.cos(9*t+.324*j)+.008*Math.cos(18*t+.641*j))*q
    p[0]+=d*Math.sin(t)+.042*k*Math.sin(pi*frac)
    p[2]+=d*Math.cos(t)+Math.max(0,k*Math.sin(t))*.036*q
    p[1]+=.008*q*Math.sin(5*t)
  })
  joint(0,.813)
  function mantle(u,v){
    const a=(u-.5)*5.433+pi+k*(.214+v*.422),r=.161+.137*v+.064*Math.sin(pi*v)
    const y=1.395-v*(1.198-.5*Math.pow(2*u-1,2))+.062*Math.cos(a+v*2.16)
    const d=r+.021*Math.sin(11*a+v*1.235)+.018*Math.sin(7*a-v)
    return [d*Math.sin(a),y,d*.766*Math.cos(a)-.025,'white']
  }
  surface(36,9,mantle)
  joint(0,1.057)
  for(const u of [0,1])line('white',.023,samples(12,t=>mantle(u,t).slice(0,3)))
  for(let j=0;j<4;j++){
    const dy=.074*j
    line('white',.022,samples(11,t=>[k*(t-.5)*.429,.75+.364*t-.17*Math.sin(pi*t)-dy,
      .161+.066*Math.sin(pi*t)+.014*j]))
  }
  line('white',.049,[[-.192*k,1.354,.109],[-.12*k,1.201,.172],[.047*k,1.161,.183],
    [.15*k,1.238,.178],[.184*k,1.358,.039]])
  oval('white',.143*k,1.272,.191,.054,.067,.043,10,6)
  const hat=headgear[i]
  joint(3,.951)
  if(hat==='mitre'){
    loft([[1.643,.112,.132],[1.686,.135,.131],[1.761,.154,.14],[1.883,.042,.084],[1.915,.008,.064]],'white',8)
    line('white',.015,[[0,1.648,.14],[0,1.749,.148],[0,1.904,.075]])
    line('white',.014,[[-.076,1.73,.123],[0,1.73,.146],[.076,1.73,.123]])
  }else if(hat==='hood'||hat==='veil'){
    loft([[1.337,.212,.14,-.059],[1.45,.149,.113,-.051],[1.571,.132,.094,-.067],
      [1.711,.125,.099,-.022],[1.77,.014,.028]],'white',24)
    for(const side of sides)line('white',.031,[[0,1.733,.052],[side*.092,1.685,.057],
      [side*.104,1.571,.059],[side*.115,1.427,.055],[side*.193,1.325,.074]])
  }else if(hat==='crown'){
    loft([[1.628,.105,.123],[1.674,.122,.133],[1.695,.127,.14]],'white',16)
    for(let j=0;j<7;j++){
      const x=.122*Math.sin(j*.897),z=.129*Math.cos(j*.897)
      oval('white',x,1.722,z,.026,.053,.024,6,4)
    }
  }
  if(i===0||i===2||i===4){
    joint(3,.764)
    for(let j=-2;j<=2;j++)line('white',.018,[[j*.031,1.558,.089],[j*.024,1.49,.105],
      [j*.016,1.366+.033*Math.abs(j),.138]])
  }
}

function attribute(g,i){
  if(i===0){
    patch(g,[[.271,.003,.304],[.269,1.615,.304]],.018)
    patch(g,samples(18,t=>[.375-.106*Math.cos(1.68*pi*t),1.615+.112*Math.sin(1.68*pi*t),.304]),.014)
    g.child(-.123,1.168,.269,.564,.213).block(0,0,0,.39,.557,.069,.018)
  }else if(i===1||i===3){
    const b=g.child(0,1.213,.276,.86,i===1?.17:-.23)
    for(const k of sides){
      b.child(0,0,0,1,0,.68).block(k*.091,0,0,.185,.244,.048,.009)
      b.block(k*.091,.003,.045,.155,.214,.021,.006)
      for(let j=-2;j<=2;j++)patch(b,[[k*.032,j*.029,.073],[k*.153,j*.029,.073]],.003)
    }
  }else if(i===2){
    g.oval(-.022,1.134,.276,.144,.146,.132,9)
    const p=g.child(-.022,1.316,.343,.284)
    p.slab(croix,0,.113,.017)
  }else if(i===4){
    g.tube([[-.212,.427,.242],[-.222,.939,.232],[-.251,1.326,.163]],.021,{steps:5})
    for(let j=0;j<6;j++)for(const k of sides)
      blade(g.child(-.251,1.129+j*.07,.165,.184,k*(1.232-.154*j)),{veins:false,lobes:1})
  }else g.child(0,1.241,.349,.582).slab(croix,0,.049,.01)
}
const models=[false,true].map(red=>headgear.map((_,i)=>function(f){
  const colour=red?clay:ivory,k=i%2?1:-1
  figureRelief(f,{x:0,y:1.58,z:0,colour,scale:1,range:134,compression:1,hands:gesture[i],
    look:k*(.114+i*.032),bow:i===3?.224:.076,stance:{twist:k*.16,bend:.052,shift:.027*k},
    lady:i===5,dress:g=>robe(g,i)})
  attribute(carving(f,{colour:red?paleClay:chalk,range:94}),i)
}))
export function jamb(f,x,y,z,h,variant,red,angle){
  const scale=h/1.79
  station(f,models[red?1:0][variant%6],x,y,z,scale,0,angle)
  const b=h*.516
  station(f,tabernacle,x,y-.852*b,z,b,0,angle)
  station(f,canopy,x,y+h*1.116,z,b,0,angle)
  f.cyl(x,y-.017,z,.218*h,.22*h,.041,ivory,8)
  for(const k of sides){
    const X=x+k*h*.207*Math.cos(angle),Z=z-k*h*.207*Math.sin(angle)
    station(f,stem,X,y,Z,h*.435,0,angle)
    station(f,stem,X,y+h*.479,Z,h*.435,0,angle)
  }
}

const mould=[[-.5,-.39],[-.5,.382],[-.456,.462],[-.432,.56],[-.391,.625],[-.338,.63],
  [-.303,.578],[-.271,.451],[-.247,.339],[-.21,.265],[-.12,.208],[0,.176],[.12,.208],
  [.21,.265],[.247,.339],[.271,.451],[.303,.578],[.338,.63],[.391,.625],[.432,.56],
  [.456,.462],[.5,.382],[.5,-.39]]

// Move each corbel with its voussoir. Each half carries the arcade back
// to a common vertical springing plane and follows the two-centred head.
export function archivolt(f,r,H,peak,n,step,projection,small){
  const bays=small?5:7
  for(let j=0;j<bays;j++)
    station(f,soffit,(j+.5-bays*.5)*2*r/bays,H,.027,2*r/bays)
  const count=small?3:4,width=n*step/count,retreat=n*projection/count
  for(let i=0;i<count;i++){
    const d=(i+.5)*width,z=.68+(i+.27)*retreat
    const path=archPath(0,H+.34,r+d,peak+d,true,small?40:50).map(([x,y])=>[x,y,z])
    const c=reliefColour(i%2?ivory:calcite,'ashlar')
    // Along a left-to-right arch the positive transverse axis points
    // towards the opening. The exposed edge steps *out* at each order.
    const section=mould.map(([v,h])=>[width*v*1.09,width*(h*.73-v*.717)])
    sweep(f,c,path,section,{up:[0,0,1],closed:true,caps:true,range:310})
    const ledge=width*.529,capWidth=small?.473:.739
    const course=small?6+i:7+i
    const half=archPath(0,H+.34,r+d,peak+d,true,course*2)
    for(let j=1;j<half.length-1;j++){
      const [X,Y]=half[j],[a,b]=half[j-1],[u,v]=half[j+1]
      const left=X<0
      if(!X)continue
      const roll=Math.atan2(left?a-u:u-a,left?v-b:b-v)
      if(j%2===1)station(f,tabernacle,X,Y,z+.334*width,capWidth,roll)
      else {
        const a=roll+(left?pi/2:-pi/2)
        f.box(X,Y,z+.11*width,ledge,.013,.029,shadow,0,roll)
        station(f,bosses,X,Y,z+.165*width,width*.217,a)
      }
    }
    if(i===count-1)continue
    const sprays=archPath(0,H+.34,r+d+width*.362,peak+d+width*.374,true,small?19:27)
    for(let j=0;j<sprays.length-1;j++){
      const [x,y]=sprays[j],[X,Y]=sprays[j+1]
      const l=Math.hypot(X-x,Y-y)
      station(f,leafCourse,x,y,z+.733*width,l*1.541,Math.atan2(x-X,Y-y))
    }
  }
}

export function ogee(f,x,y,z,r,h){
  const radius=r*1.071,rise=h*1.014
  const path=archPath(x,y,radius,rise,true,33).map(([u,v])=>[u,v,z+.093])
  for(const k of sides){
    const d=h*.047*k
    sweep(f,reliefColour(k>0?calcite:ivory,'ashlar'),path,
      [[d-.073,-.065],[d-.068,.021],[d-.051,.067],[d-.042,.107],[d,.144],
       [d+.037,.117],[d+.048,.061],[d+.094,.034],[d+.094,-.065]],
      {up:[0,0,1],closed:true,caps:true,range:156})
  }
  const points=archPath(x,y,radius,rise,true,h>5?26:19)
  for(let i=1;i<points.length;i++){
    const [X,Y]=points[i-1],[U,V]=points[i]
    station(f,leafCourse,X,Y,z+.17,Math.hypot(U-X,V-Y)*1.685,Math.atan2(X-U,V-Y))
  }
}

// Cusped blind lancets flank the label moulding. Beneath each gabled
// head a rib rolls into the narrow leaf panel of the shaft.
function lancet(f){
  const g=carving(f,{colour:ivory,range:91})
  const p=g.tint(shadow)
  p.slab([[-.281,.044],[-.281,1.621],[0,2.081],[.281,1.621],[.281,.044]],-.091,.169,.014)
  for(const k of sides){
    g.tube([[.276*k,0,.105],[.276*k,1.606,.105],[0,2.084,.105]],.048,{steps:6})
    for(let j=1;j<=2;j++){
      const u=k*.141*j
      g.tube([[u,.084,.114],[u,1.446,.114],[k*.149,1.642,.114]],.023,{steps:5})
    }
    g.tube([[0,1.691,.119],[k*.073,1.77,.119],[0,1.911,.119]],.017,{steps:5})
    spirelet(g,k*.298,1.464,.151,.62)
    blade(g.child(0,1.937,.144,.392,k*.641),{lobes:2,width:.603,veins:false})
  }
  g.block(0,.062,.052,.682,.127,.227,.022)
  g.tube([[0,.093,.119],[0,1.691,.119]],.024,{steps:5})
  g.oval(0,2.094,.146,.051,.119,.067,7)
  g.oval(0,1.581,.136,.064,.084,.075,6)
}
export function sideDress(f,x,z,H,Y,small){
  const count=small?3:4,dy=(Y-H-.733)/count
  for(let i=0;i<count;i++){
    const y=H+.267+i*dy
    station(f,lancet,x,y,z,dy/2.211)
    station(f,leafCourse,x,y-.15,z+.206,.446)
  }
}
export function shaftDress(f,x,z,H){
  station(f,lancet,x,H-2.046,z-.126,.876,0,-Math.sign(x)*.5)
  station(f,leafCourse,x,H-.241,z+.111,.674,0,-Math.sign(x)*.5)
}

export function eaves(f,x,y,z,X,Y,rich){
  const length=Math.hypot(X-x,Y-y),n=Math.round(length/(rich?.651:.462))
  const roll=Math.atan2(x-X,Y-y)
  for(let i=0;i<n;i++){
    const t=(i+.5)/n,A=x+(X-x)*t,B=y+(Y-y)*t
    station(f,curled,A,B,z,.41,roll)
    station(f,bosses,A,B,z+.062,.177,roll)
  }
}

export function frieze(f,x,y,z,w,step){
  const n=Math.round(w/step)
  for(let i=0;i<n;i++){
    const X=x+(i+.5-n/2)*w/n
    station(f,leafCourse,X,y,z,w/n*.801)
  }
}

// Comparable to the Examination Schools scholar panels, establish the
// limbs in the round and only then bring the back of the relief to bed.
// The subjects follow the surviving doors. Incidental figures, costume,
// gestures and depth of the carved landscape are reconstructed.
export function tympanum(f,kind,r,spring,rise){
  const terracotta=!['asuncion','concepcion','principe'].includes(kind)
  const colour=terracotta?clay:ivory,light=terracotta?paleClay:chalk
  const dark=terracotta?earth:shadow
  const scale=Math.min(r/2.694,rise/3.878)
  const sheet=carving(f,{x:0,y:spring,z:.689,size:scale,colour,range:132})
  const detail=carving(f,{x:0,y:spring,z:.689,size:scale,colour:light,range:76})
  const ground=sheet.tint(dark)
  const base=archPath(0,0,r*.98,rise*.975,true,29)
  const border=carving(f,{y:spring,z:.697,colour:light,range:144})
  for(const [j,b] of [[.994,.079],[.935,.066],[.901,.024]]){
    const line=base.map(([x,y])=>[j*x,j*y,.073])
    border.tube(line,b,{steps:7})
  }
  // Darker grounds bring out the undercut drapery and the bed mould.
  ground.slab(base.map(([u,v])=>[u*.916/scale,v*.916/scale]),-.071,.117)
  const count=terracotta?18:24
  const rinceau=archPath(0,0,r*.947,rise*.935,true,count)
  for(const [u,v] of rinceau)station(f,bosses,u,spring+v,.81,.144*scale)
  sheet.block(0,.061,.048,r*1.882/scale,.126,.224,.026)
  if(kind==='principe'){
    // The south doorway was still unfinished. Its plain tympanum
    // deliberately has no later group.
    return
  }
  function person(x,y,z,h,variant,options={}){
    const {angle=0,lean=0,bow=.072,look=0,hands=gesture[variant],child=false,halo=false}=options
    const level=y+1.58*h/1.762
    const P=figureRelief(f,{x:x*scale,y:spring+level*scale,z:.689+z*scale,
      scale:h*scale/1.762,bed:.718,colour:child?light:colour,range:129,
      yaw:angle,lean,bow,look,lady:variant===5||child,hands,
      depthCurve:d=>d*(d>0?.676:.471),dress:g=>robe(g,variant)})
    if(halo){
      const halo=detail.child(x,level,.125,h*.148)
      halo.tube(ring(0,0,0,1),.064,{loop:true})
      for(let i=0;i<13;i++){
        const a=pi*(i/12-.5)
        halo.tube([[.822*Math.sin(a),.822*Math.cos(a),.024],
          [1.222*Math.sin(a),1.222*Math.cos(a),.026]],.034,{steps:4})
      }
    }
    return P
  }
  function wing(g,k){
    for(let j=0;j<7;j++){
      const a=k*(.319+j*.139)
      const p=g.child(k*j*.027,.05-j*.032,.006*j,.846-j*.043,-a)
      blade(p,{lobes:1,curl:.098,width:.221,veins:false})
      patch(p,[[0,.044,.076],[0,.491,.116],[0,.934,.108]],.011)
    }
  }
  function cloud(x,y,z,size){
    const g=sheet.child(x,y,z,size)
    for(let i=-3;i<=3;i++){
      const a=i*.856
      g.oval(i*.173,.073*Math.cos(a),.065*Math.sin(a),.182,.142+.066*Math.cos(a),.133,10)
    }
    for(let i=-2;i<=2;i++){
      const p=g.child(i*.173,.051*Math.sin(i),.181,.082)
      p.tube(samples(10,t=>[t*Math.cos(t*pi*2.379),t*Math.sin(t*pi*2.379),0]),.133,{steps:4})
    }
  }
  function angel(x,y,z,size,k){
    const w=sheet.child(x,y+size*.538,z-.05,size)
    wing(w,k)
    if(x===0)wing(w,-k)
    person(x,y,z,size,5,{angle:-k*.573,lean:k*.401,child:true,
      hands:[[-.242,1.26,.336],[.217,1.42,.306]]})
  }
  function star(x,y,r){
    const g=detail.child(x,y,.179,r)
    g.slab(samples(16,t=>{
      const a=t*2*pi,r=Math.cos(8*a)>0?.92:.413
      return [r*Math.sin(a),r*Math.cos(a)]
    },true),0,.14)
    g.oval(0,0,.166,.273,.266,.146)
  }
  function staff(x,y,h){
    const g=detail.child(x,y,.417,h)
    patch(g,[[0,0,0],[.018,.464,.023],[0,1,0]],.013)
    patch(g,[[-.101,.872,0],[.103,.872,0]],.014)
  }
  function palm(x,y,h,s){
    const g=sheet.child(x,y,.098,h,s*.14)
    patch(g,[[0,0,0],[.048,.292,.027],[0,.666,.044],[0,1,.023]],.044)
    for(let i=-4;i<=4;i++){
      const q=g.child(0,.96,.041,.411,i*.448)
      blade(q,{lobes:4,width:.35,curl:.15,veins:false})
      patch(q,[[0,.063,.079],[.06,.482,.126],[0,.924,.147]],.021)
    }
  }
  if(kind==='asuncion'||kind==='concepcion'){
    const west=kind==='asuncion'
    if(west){
      // Empty tomb, raised lid and the knot of cherubim at her feet.
      sheet.block(0,.276,.112,2.04,.349,.263,.022)
      sheet.block(0,.123,.129,2.137,.055,.271,.013)
      sheet.block(0,.486,.125,2.144,.067,.318,.018)
      for(let i=-5;i<=5;i++){
        const g=detail.child(i*.164,.183,.387,.159)
        g.tube([[0,0,0],[0,1.097,0],[.463,1.395,0],[.887,1.031,0],[.887,0,0]],.053,{steps:4})
      }
      for(const k of sides){
        cloud(k*1.695,.422,.197,.618)
        cloud(k*1.462,1.015,.17,.65)
        angel(k*1.693,.529,.207,.746,k)
        angel(k*1.485,1.289,.187,.648,k)
        angel(k*.583,.493,.322,.667,-k)
      }
    }else{
      person(-1.398,.166,.186,1.785,0,{angle:.624,look:.217})
      person(1.373,.166,.189,1.707,3,{angle:-.413,look:-.202})
      staff(-1.741,.243,1.801)
      const crescent=samples(20,t=>[.745*(2*t-1),.501+.628*(2*t-1)**2,.341])
      sheet.tube(crescent,.106,{scale:t=>.08+Math.sin(t*pi),steps:7})
    }
    for(const k of sides){
      cloud(k*.772,1.981,.108,.565)
      cloud(k*.582,2.506,.123,.521)
      angel(k*.821,1.966,.239,.591,k)
      angel(k*.525,2.583,.205,.418,k)
      cloud(k*.295,.869,.232,.704)
      for(let j=0;j<4;j++){
        const a=(.292+j*.293)*k
        star(Math.sin(a)*.639,2.295+Math.cos(a)*.602,.102)
      }
    }
    cloud(0,3.076,.148,.453)
    angel(0,3.139,.211,.415,1)
    person(0,.803,.411,1.802,5,{lean:-.123,bow:-.116,halo:true,
      hands:west?[[-.532,1.563,.242],[.482,1.76,.235]]:[[-.072,1.271,.297],[.074,1.32,.235]]})
    for(const k of sides)detail.tube([[k*.216,2.051,.438],[k*.546,1.588,.447],
      [k*.446,1.338,.446],[k*.264,1.282,.459]],.076,{scale:t=>.46+Math.sin(pi*t)})
  }else if(kind==='bautismo'){
    palm(-1.533,.274,1.298,-1)
    palm(1.596,.224,1.221,1)
    person(-1,.208,.222,1.545,5,{bow:.181,angle:1.017})
    person(.786,.231,.261,2.236,4,{angle:-.442,hands:[[-.605,1.672,.217],[.254,1.154,.328]]})
    person(-.238,.149,.393,1.98,3,{halo:true,bow:.426,lean:-.146})
    staff(1.355,.139,2.033)
    detail.oval(-.145,2.388,.478,.159,.046,.124)
    for(let j=0;j<5;j++)detail.oval(-.182,2.314-j*.066,.441,.015,.022,.014,6)
    for(let j=0;j<3;j++)sheet.tube(samples(32,t=>[(t-.5)*3.175,.221+j*.075+.05*Math.sin(t*31+j),.464]),.032)
    const g=detail.child(0,2.823,.184,.631)
    wing(g,-1)
    wing(g,1)
    g.oval(0,.034,.137,.123,.238,.089)
  }else if(kind==='campanillas'){
    palm(-1.77,.212,1.369,-1)
    for(let i=0;i<6;i++){
      const x=1.114+i*.285
      ground.block(x,.833,.021,.281,1.448,.176)
      ground.block(x,1.653,.056,.163,.233,.148,.025)
    }
    person(-1.688,.139,.231,1.468,1,{angle:.946})
    person(-1.094,.151,.197,1.95,4,{angle:.762})
    person(-.318,.982,.26,1.866,3,{angle:.734,halo:true,hands:[[-.197,1.049,.29],[.251,1.493,.287]]})
    person(1.83,.154,.298,1.429,5,{angle:-.681,bow:.285})
    const g=sheet.child(0,0,.385)
    g.oval(-.167,1.097,0,.939,.346,.176,18)
    patch(g,[[.434,.938,0],[.637,1.426,.014],[.81,1.604,.028]],.144)
    g.oval(.874,1.604,.024,.237,.157,.102)
    g.oval(1.032,1.441,.034,.121,.169,.112)
    for(const k of sides){
      patch(g,[[.777,1.748,.055],[.825+k*.087,2.031,.038]],.049)
      for(const j of sides){
        const x=-.161+j*.637+k*.097
        patch(g,[[x,1.069,k*.067],[x-.092*k,.633,k*.067],[x+.114*k,.25,k*.058]],.061)
        g.oval(x+.166*k,.206,k*.073,.119,.057,.067,8)
      }
    }
    g.oval(.897,1.641,.147,.034,.028,.018)
    patch(g,[[-.99,1.198,0],[-1.15,.76,0],[-1.22,.448,0]],.057)
  }else{
    // Adoration of the Magi and Nativity use different witnesses.
    const magi=kind==='palos'
    if(magi)palm(1.706,.312,1.311,1)
    else for(const k of sides){
      ground.block(k*1.548,.897,.054,.118,1.613,.112,.019)
      ground.child(k*.77,2.031,0,1,-k*.44).block(0,0,.078,1.934,.115,.132,.026)
    }
    for(const k of sides)angel(k*.379,2.36,.201,.639,k)
    star(0,3.204,.217)
    person(-1.617,.211,.118,1.673,magi?2:4,{angle:.76})
    person(-.844,.156,.277,1.684,magi?2:1,{angle:.927,lean:-.353,bow:.338})
    if(magi)person(-.923,.362,.126,1.957,2,{angle:.446,bow:.198})
    person(1.377,.213,.166,1.777,4,{angle:-.623})
    person(.428,.213,.324,1.977,5,{angle:-.437,bow:.286,lean:.174,halo:true})
    sheet.block(-.076,.413,.273,1.177,.364,.224,.062)
    for(const k of sides)sheet.child(k*.418,.413,.291,1,k*.544).block(0,0,0,.104,.617,.299,.022)
    detail.oval(0,.697,.488,.486,.189,.136)
    detail.oval(.314,.834,.482,.177,.186,.13)
    for(let j=0;j<4;j++)patch(detail,[[-.41+j*.129,.593,.608],[-.24+j*.129,.826,.597]],.032)
    if(magi)for(const j of [-1,1]){
      sheet.oval(j*.748,.374,.556,.141,.157,.116)
      sheet.block(j*.748,.537,.529,.249,.061,.076,.011)
    }
  }
}
