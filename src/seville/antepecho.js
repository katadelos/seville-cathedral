import {material} from '../architecture/materials.js'
import {carving,blade} from '../architecture/ornament/relief.js'
import {mouldings,repeatRelief} from '../architecture/nearby.js'
import {stoneTrace,insetContour} from '../architecture/stoneTrace.js'
import {cuspedHead,roundel} from '../architecture/gothic/traceryLayout.js'
import {samples,sweep} from '../architecture/geometry/surfaces.js'
import {archPath} from '../architecture/profiles.js'
import {pi,sides,arc} from './cutwork.js'

const ash=material('ashlar','#d4bd9b'),light=material('ashlar','#ead6b5')
const shade=material('ashlar','#b49b7b'),deep=material('ashlar','#8e765c')
const cuts=new WeakMap()

// One sheet per carved pattern, including the pieces that turn the
// corners onto the end walls. Record them relative to the first bay.
function stamp(f,draw,x,y,z,scale=1,roll=0){
  let shop=cuts.get(f.beforeBatch)
  if(!shop){
    const [u,v]=f.survey(0,0)
    shop={u,v,base:f,c:Math.cos(f.yaw),s:Math.sin(f.yaw),pieces:new Map()}
    cuts.set(f.beforeBatch,shop)
    f.beforeBatch(()=>{
      for(const [draw,places] of shop.pieces)repeatRelief(shop.base,places,draw)
      cuts.delete(f.beforeBatch)
    })
  }
  const {u,v,base,c,s,pieces}=shop,[a,b]=f.survey(x,z)
  if(!pieces.has(draw))pieces.set(draw,[])
  pieces.get(draw).push({x:(a-u)*c-(b-v)*s,z:(a-u)*s+(b-v)*c,
    y:y+f.datum-base.datum,yaw:f.yaw-base.yaw,scale,roll})
}

function panel(f,lights){
  const art=stoneTrace(mouldings(f,136))
  const rim=[[-.28,-.029],[.28,-.029],[.28,.977],[-.28,.977]]
  art.plane(light,.079,rim,lights)
  art.plane(shade,-.073,rim,lights)
  art.bevel(ash,rim,.079,rim,-.073)
  for(const opening of lights){
    const throat=insetContour(opening,.014)
    art.bevel(ash,opening,.079,throat,.052)
    art.bevel(shade,throat,.052,throat,-.073)
  }
}
const reflect=(path,x,y,k=1)=>path.map(([a,b])=>[x+a*k,y+b])
const leaf=[[0,.184],[.061,.145],[.084,.102],[.081,.063],[.043,.033],[0,0],
  [-.041,.033],[-.059,.064],[-.058,.106],[-.035,.157]]

// Academia de San Fernando, longitudinal section AA-802/14. In the
// western bays the pierced railing has four panels between the shafts,
// usually four little double lights between successive square posts.
function paired(f){
  const holes=[[[0,.415],[.051,.484],[0,.546],[-.051,.484]]]
  for(const k of sides){
    const x=k*.131
    holes.push([[x-.109,.027],...cuspedHead(x,.286,.109,.156),[x+.109,.027]])
    holes.push(reflect(leaf,k*.143,.466,k),reflect(leaf,k*.092,.684,-k))
    holes.push([[.254*k,.932],[.115*k,.932],[.185*k,.874],[.25*k,.784]])
  }
  panel(f,holes)
  const g=carving(f,{colour:ash,range:85})
  for(const k of sides)g.tube([[.258*k,0,.083],[.258*k,.616,.083],[.247*k,.709,.083],
    [.208*k,.791,.083],[.146*k,.86,.083],[.084*k,.902,.083],[0,.929,.083]],.023,{steps:5})
}

// On the sanctuary side the lights change to trefoils, crosses and
// flamboyant leaves paired on either side of the horizontal rail.
function foils(f){
  const holes=[]
  for(const k of sides){
    holes.push(roundel(0,.461+k*.228,.218,3,k*pi/2))
    for(const j of sides)holes.push([[j*.241,.46+k*.007],[j*.169,.46+k*.022],
      [j*.241,.46+k*.078]])
  }
  panel(f,holes)
}
function palms(f){
  const holes=[roundel(0,.457,.174,4)]
  for(const k of sides)for(const j of sides){
    holes.push(leaf.map(([u,v])=>[k*(.111+u*1.25),.458+j*(.164+v*1.439)]))
    holes.push([[k*.198,.46+j*.027],[k*.244,.46+j*.184],[k*.254,.46+j*.023]])
  }
  panel(f,holes)
}

function scroll(f){
  const g=carving(f,{colour:ash,range:104})
  g.tube(samples(18,t=>[.527*(t-.5),.075*Math.sin(2*pi*t),.042]),.022,{steps:5})
  for(const k of sides){
    blade(g.child(.121*k,.017,.053,.216,-k*2.068),{width:.614,curl:.216,lobes:2,veins:false})
    g.oval(k*.039,.049*k,.093,.031,.036,.029,6)
  }
}

function bracket(f){
  const g=carving(f,{colour:light,range:90})
  g.block(0,.039,0,.267,.071,.223,.011)
  g.block(0,-.018,0,.22,.068,.172,.012)
  g.oval(0,-.103,0,.093,.091,.074)
  for(const k of sides)blade(g.child(k*.027,-.154,.037,.18,-k*.438),
    {width:.65,curl:.422,lobes:2,veins:false})
}

// Local +Z faces the church from the wall centre line. The walking
// surface sits on the crown course of the arcade below the window.
export function gallery(f,width,y,pierced=y>20,east=false){
  if(!pierced){
    f.box(0,y+.097,.63,width,.327,.19,shade)
    for(const d of [-.133,.327]){
      f.box(0,y+d,.701,width,.093,.197,ash)
      f.box(0,y+d-.046,.784,width,.035,.113,light)
    }
    const n=Math.round(width/.527)
    for(let i=0;i<n;i++)stamp(f,scroll,width*((i+.5)/n-.5),y+.099,.725,width/(n*.527))
    return
  }
  const z=1.338
  for(const [lo,h,d,c] of [[-.49,.051,.761,shade],[-.439,.072,.889,light],
    [-.367,.043,.968,ash],[-.324,.065,1.025,light],[-.259,.045,.991,shade],
    [-.214,.057,1.118,ash],[-.157,.127,1.214,ash],[-.03,.076,1.366,light],
    [.046,.054,1.472,ash],[.1,.047,1.507,light]]){
    f.box(0,y+lo+h/2,(d+.511)/2,width,h,d-.511,c)
  }
  const groups=Math.max(2,Math.round(width/2.398)),space=width/groups
  const count=Math.round((space-.163)/.557),step=(space-.163)/count
  for(let j=0;j<groups;j++){
    const mid=space*(j+.5-groups/2)
    const cut=east?(j%2?palms:foils):paired
    for(let i=0;i<count;i++)stamp(f,cut,mid+step*(i+.5-count/2),y+.131,z,step/.56)
  }
  const top=.131+.92*step/.56
  for(const [dy,h,d,c] of [[-.032,.056,.183,shade],[.017,.069,.206,light],
    [.061,.036,.266,ash],[.102,.048,.286,light]]){
    f.box(0,y+top+dy,z,width,h,d,c)
  }
  for(let i=0;i<=groups;i++){
    const x=space*(i-groups/2)
    f.box(x,y+top/2,z,.161,top,.215,ash)
    f.box(x,y+top/2,z+.09,.079,top,.114,light)
    for(const t of [.119,top+.023]){
      f.box(x,y+t,z,.222,.074,.283,ash)
      f.box(x,y+t+.044,z,.198,.039,.261,light)
    }
    f.box(x,y+top+.149,z,.191,.043,.224,ash)
    if(east)stamp(f,bracket,x,y+.006,z+.017,1.285)
  }
}

function neck(f){
  const g=carving(f,{colour:light,range:104})
  for(let i=-2;i<=2;i++){
    const a=i*pi/5
    blade(g.child(.148*Math.sin(a),-.098,.158*Math.cos(a),.184,-a*.207),
      {width:.739,curl:.419,lobes:2,veins:false})
  }
  g.oval(0,.027,.174,.041,.032,.044)
}

function jamb(f,x,sill,spring){
  f.cyl(x,(sill+spring)/2,.722,.083,.091,spring-sill,ash,10)
  for(const [a,r,R,h,tint] of [[sill+.074,.142,.153,.143,ash],[sill+.173,.119,.131,.06,light],
    [sill+.224,.097,.126,.043,shade],[spring-.183,.102,.089,.064,ash],
    [spring-.136,.127,.121,.036,light],[spring-.024,.147,.117,.188,ash],
    [spring+.092,.179,.158,.056,light],[spring+.137,.163,.176,.036,ash]])
    f.cyl(x,a,.722,r,R,h,tint,10)
  stamp(f,neck,x,spring-.013,.72,.941)
}

// The shafts and hollows of the formeret turn against the soffit.
// Keep the narrow last bays of the transept rounder to clear the lights.
function formeret(f,span,upper){
  const r=span/2-(span<9?.829:1.069)
  const base=upper?26.963:17.11,h=(upper?34.893:24.521)-base
  const path=archPath(0,base,r,h,true,22)
  const profile=[[-.412,.548],[-.413,.682],[-.387,.716],[-.362,.721],[-.333,.694],
    [-.321,.663],[-.313,.629],[-.288,.633],[-.254,.707],[-.223,.739],[-.19,.753],
    [-.154,.742],[-.112,.692],[-.095,.656],[-.061,.652],[-.05,.717],[-.036,.779],
    [.026,.829],[.074,.851],[.119,.837],[.166,.784],[.191,.711],[.193,.578]]
  const scale=span<9?.68:1
  const rail=path.map(([x,y])=>{
    const s=Math.abs(x/r),c=Math.sqrt(Math.max(0,1-s*s))
    const t=span<9?.806:.35
    return [x,y*(1-t)+(base+h*c)*t,0]
  })
  sweep(f,ash,rail,profile.map(([d,z])=>[d*scale,z]),{up:[0,0,1],range:212})
  for(const k of sides){
    const x=r*k
    f.box(x,base-.126,.669,.368,.283,.208,ash)
    f.box(x,base+.026,.694,.409,.077,.281,light)
    stamp(f,neck,x,base-.143,.724,1.23)
    if(upper){
      const a=k*(r-.405)
      if(Math.abs(a)>2.873){
        f.box(a,26.64,.623,.502,1.65,.094,shade)
        f.box(a,26.572,.679,.431,1.489,.042,deep)
        for(const s of sides)f.box(a+s*.237,26.612,.726,.061,1.628,.098,ash)
        f.box(a,27.446,.719,.583,.097,.154,light)
        f.box(a,27.521,.707,.427,.087,.139,ash)
      }
    }
  }
}

export function clerestory(f,span,w,sill,height,upper,east=false,walk=false){
  const y=upper?25.75:14.17,r=w/2,base=sill+height-.71*w
  gallery(f,span-(walk?5.42:upper?2.21:2.16),y,upper,east)
  formeret(f,span,upper)
  const outer=span<9?.376:.477
  const path=archPath(0,base,r+outer,w*.71+outer,true,17)
  // A broad chamfer is picked out in individually cut voussoirs. Stop
  // the bed shy of the glass and keep both returns on the same spring.
  const q=mouldings(f,138)
  const profile=[[-.109,.594],[-.105,.636],[-.069,.657],[-.042,.706],[0,.768],[.053,.776],
    [.116,.734],[.167,.664],[.196,.629],[.201,.59]]
  const rail=[[-r-outer,sill,0],...path.map(([x,h])=>[x,h,0]),[r+outer,sill,0]]
  sweep(f,shade,rail,profile,{up:[0,0,1],range:145})
  const outerPath=archPath(0,base,r+outer+.194,w*.71+outer+.194,true,17)
  for(let j=0;j<path.length-1;j++){
    const p=(a,t,z)=>[a[j][0]*(1-t)+a[j+1][0]*t,a[j][1]*(1-t)+a[j+1][1]*t,z]
    q(j%5===0?ash:light,p(path,.024,.784),p(path,.976,.784),p(outerPath,.976,.627),p(outerPath,.024,.627))
  }
  for(const k of sides)jamb(f,k*(r+outer),sill,base)
  for(const [dy,wc,d,c] of [[-.219,.732,.151,ash],[-.137,1.14,.286,light],[-.036,1.41,.352,ash]])
    f.box(0,sill+dy,.687,w+wc,.109,d,c)
}

// Three secondary lights under the transept galleries are divided by
// saddle bars only in AA-802/15 and /16. Fit a lightly tinted field of
// leaded panes to those openings, keeping the sculpted fourth light.
const pane=['#b2ab8f','#969f9d','#bcaa84','#9da6a9','#9d9381','#a09c83']
  .map(c=>material('stainedGlass',c))
const lead=material('lead','#5a534a')
export function barredLight(f,width,sill,spring){
  const r=width/2,rise=width*.71,h=spring-sill
  const head=archPath(0,spring,r,rise,true,24)
  const line=(x,y,u,v,w)=>f.beam(x,y,-.024,u,v,-.024,w,lead)
  arc(f,0,spring,0,width,rise,.023,pane[0])
  for(let i=0;i<head.length-1;i++){
    const [x,y]=head[i],[u,v]=head[i+1]
    if(i%3===2&&i!==head.length-2)line(u,spring,u,v,.019)
    for(let j=1;j<=4;j++)line(x,spring+(y-spring)*j/5,u,spring+(v-spring)*j/5,.018)
  }
  const n=8,m=16
  f.box(0,spring,0,width,.076,.089,lead)
  for(let i=0;i<n;i++){
    const x=width*(i/n-.5),u=x+width/n
    f.box(x,spring-h*.5,0,i%4?.017:.056,h,.068,lead)
    for(let j=0;j<m;j++){
      const y=sill+j*h/m,v=y+h/m,a=(x+u)/2,b=(y+v)/2
      f.box(a,b,0,u-x,v-y,.018,pane[(i*3+j*7)%6])
      f.box(a,b,-.014,(u-x)*.683,(v-y)*.683,.006,pane[(i*7+j*11+3)%6],0,pi/4)
      for(const k of sides)for(const l of sides)
        line(a+k*(u-x)/2,b,a,b+l*(v-y)/2,.014)
    }
  }
  for(let j=0;j<m;j++)f.box(0,sill+j*h/m,0,width,j%2?.019:.055,.072,lead)
  for(const k of sides){
    const outline=[[-r,sill,0],...head.map(([x,y])=>[x,y,0]),[r,sill,0]]
    sweep(f,light,outline,[[.069,0],[.068,.141],[.099,.213],[.078,.281],[.047,.319],
      [.06,.366],[.032,.417],[.012,.482],[-.048,.526],[-.089,.645],[-.168,.667],
      [-.266,.604],[-.298,.577]].map(([x,z])=>[x,k*z]),{up:[0,0,1],range:184})
    f.box(0,sill-.046,.394*k,width+.312,.108,.553,ash)
  }
}
