// Diego de Riaño and Martín de Gaínza. The four arms, scallop shells,
// cabinet fronts and perspective pavement follow the May 2014 survey
// at 37.38536, -5.99281. Use open treasuries in place of museum cases.
import {material,reliefColour} from '../architecture/materials.js'
import {treasuryPaving} from './inlay.js'
import {repeatRelief} from '../architecture/nearby.js'
import {loft,revolve,samples} from '../architecture/geometry/surfaces.js'
import {carving,flower,blade} from '../architecture/ornament/relief.js'
import {drapedStatue} from '../architecture/ornament/figureRelief.js'
import {arch,arc,annulus,spandrel} from './cutwork.js'
import {carvers} from './chapelCarving.js'
import {panel} from './chapelPanels.js'
import {pi,sides,frame,candle,cross,niche,gold,gilt,tin,bronze,walnut,dark,oak,cream} from './metalwork.js'

const {sin,cos,sqrt}=Math,tau=2*pi
const alabaster=material('ashlar','#efdebe'),warm=material('ashlar','#dac6a2')
const shadow=material('ashlar','#ab9070'),bed=material('weatheredAshlar','#deccad')
const silver=material('brass','#d8d7ca'),pearl=material('stainedGlass','#fff6cf')
const jasper=material('marble','#934e3f'),marble=material('marble','#e6e0cd')
const r=7.462,spring=11.458

function pavement(f){
  f.box(0,.061,0,24,.094,23,shadow)
  treasuryPaving(f,0,0,24,23)
}

// The four pendentives are spherical sections tangent to the springing
// arches, clipped to the bearing circle of the dome. No square lid.
function pendentives(f,stamp){
  const angle=pi/4
  for(let i=0;i<4;i++){
    const a=angle+pi*i/2,g=frame(f,0,0,a)
    loft(g,reliefColour(warm),samples(22,v=>{
      const q=angle*v,d=r*sqrt(2)*cos(q),b=angle-Math.acos(Math.min(1,r/d))
      return samples(40,u=>[d*sin(b*(2*u-1)),spring+r*sqrt(2)*sin(q),d*cos(b*(2*u-1))])
    }),{closed:false})
    const t=frame(g,0,8.929,pi)
    stamp(t,'cherub',0,16.867,.083,1.712)
    for(const k of sides){
      stamp(t,'plume',k*1.014,17.152,.533,1.521,k*.183,k*.486)
      stamp(t,'plume',k*.367,15.771,-.511,.968,0,-k*.271)
    }
  }
}

// Use a single carving from the workshop for each circle of saints.
// Its bed is tilted to the tangent plane before placing it in azimuth.
function tier(f,q1,q2,n,k){
  const q=(q1+q2)/2,d=7.131*cos(q)-.138,y=19.171+5.31*sin(q)
  const a=Math.atan2(7.131*sin(q),5.31*cos(q))
  const poses=Array.from({length:n},(_,i)=>{
    const b=tau*(i+k*.23)/n
    return {x:d*sin(b),y,z:d*cos(b),yaw:b+pi,scale:i%2?.972:1.038}
  })
  repeatRelief(f,poses,g=>{
    const t={...g,add:o=>{o.rotateX(a);g.add(o)}}
    const h=k===0?1.694:k===1?1.73:1.524
    const v=carving(t,{colour:alabaster,range:53})
    drapedStatue(t,{x:0,y:-h/2,z:.012,height:h,lady:k===2,detail:1,folds:6,twist:.32,
      colour:alabaster,range:53,look:-.265,bow:.111,
      hands:k===0?[[-.39,1.417,.219],[.452,1.459,.27]]:
        k===1?[[-.073,1.215,.19],[.036,1.257,.25]]:[[-.354,1.274,.28],[.012,1.126,.284]]})
    for(const l of sides){
      if(k===2)blade(v.child(l*.156,.252,0,.524,-l*.988),{veins:false,lobes:3})
      else blade(v.child(l*.186,-.601,.028,.591,-l*.404),{veins:false,lobes:2})
    }
    if(k===1)v.tube(samples(15,u=>[.205*cos(u*tau),h*.41+.205*sin(u*tau),-.04],true),.031,{loop:true,steps:4})
  })
}

function judgment(f,stamp){
  pendentives(f,stamp)
  const ring=(points,c=alabaster)=>revolve(f,reliefColour(c),points,{steps:96})
  ring([[18.673,7.983],[18.766,7.317],[18.825,7.226],[18.911,7.213],[18.938,7.325],
    [19.036,7.344],[19.126,7.112],[19.189,7.103],[19.218,7.324],[19.361,7.578]])
  const crown=q=>[19.171+5.31*sin(q),7.131*cos(q)]
  ring(samples(38,u=>crown(1.383*u)).reverse(),warm)
  const cuts=[0,.438,.901,1.383]
  for(const [j,t] of cuts.entries()){
    const [y,d]=crown(t)
    if(j)ring([[y+.104,d+.139],[y-.083,d-.088],[y-.119,d-.073],[y-.133,d+.061],[y-.108,d+.122]])
    if(j===3)break
    const count=[48,36,24][j]
    tier(f,t,cuts[j+1],count,j)
    for(let i=0;i<count;i++){
      const a=tau*(i+.5+j*.23)/count
      const g=frame(f,0,0,a)
      let p
      for(let k=0;k<=4;k++){
        const [h,x]=crown(t+(cuts[j+1]-t)*k/4)
        const b=[0,h-.047,x-.066]
        if(p)g.beam(...p,...b,.077,alabaster)
        p=b
      }
    }
  }
  for(let j=0;j<96;j++){
    const a=tau*j/96
    f.box(7.169*sin(a),19.018,7.169*cos(a),.242,.142,.257,alabaster,a)
  }
  ring([[24.38,1.445],[24.425,1.247],[24.5,1.239],[24.545,1.302],[24.974,1.303]])
  f.cyl(0,24.894,0,1.366,1.369,.092,pearl,48)
  for(let i=0;i<12;i++){
    const a=i*pi/6
    f.beam(0,24.825,0,1.289*sin(a),24.825,1.289*cos(a),.044,warm)
  }
}

// Four short barrel vaults terminate in ornamental lunettes. Channels
// continue from the cornice across the soffit and return on the jamb.
function arm(g,stamp,daylight){
  const y=spring,z=-9.187
  loft(g,reliefColour(warm),[-r,z].map(v=>samples(56,t=>[r*cos(t*pi),y+r*sin(t*pi),v])),{closed:false})
  arc(g,0,y,z,2*r,r,.143,bed,true)
  g.box(0,y-.425,z,2*r,.854,.186,bed)
  for(const [v,a,w] of [[-r,1,.357],[-r+.157,.97,.152],[z+.13,.975,.336]])
    arch(g,0,y,v,2*r*a,r*a,w,alabaster,true)
  for(let i=0;i<25;i++){
    const a=(i+.5)*pi/25,c=sin(a),s=cos(a)
    for(const [depth,size] of [[-8.324,.853],[-7.371,.332]]){
      const d=depth===-8.324?r-.123:r-.246
      stamp(g,'flower',d*s,y+d*c,depth,size,0,a)
    }
    g.beam((r-.096)*s,y+(r-.096)*c,-r,(r-.096)*s,y+(r-.096)*c,z,.136,alabaster)
    stamp(g,i%2?'apostle':'virgin',(r-2.083)*s,y+(r-2.083)*c,z+.193,.842,0,a-pi/2)
  }
  for(const d of [5.34,6.924])arch(g,0,y,z+.121,d*2,d,.243,alabaster,true)
  arc(g,0,y,z+.187,9.952,5,.14,shadow,true)
  arc(g,0,y,z+.291,9.435,4.706,.12,warm,true)
  for(let i=-7;i<=7;i++){
    const a=i*.197
    stamp(g,'plume',4.193*sin(a),y+4.193*cos(a),z+.448,.978,0,-a)
  }
  arch(g,0,y,z+.529,8.062,3.961,.271,alabaster,true)
  if(daylight){
    arc(g,0,y,z+.46,7.387,3.65,.145,pearl,true)
    for(let j=-3;j<=3;j++){
      const a=j*pi/7
      g.beam(0,y,z+.565,3.737*sin(a),y+3.737*cos(a),z+.565,.087,bronze)
    }
    arch(g,0,y,z+.603,3.312,1.653,.088,bronze,true)
  }else{
    stamp(g,'cherub',0,y+1.773,z+.702,2.016)
    for(const k of sides)stamp(g,'plume',k*1.418,y+.43,z+.338,1.821,0,k*.163)
  }
  for(const [h,d,b] of [[11.378,.284,.923],[11.119,.109,.817],[10.743,.681,.629],[10.273,.156,.782],[10.141,.101,.695]]){
    g.box(0,h,-8.786,16.812,b*.141+d,b+.647,alabaster)
  }
  for(let j=-10;j<=10;j++){
    stamp(g,j%2?'cherub':'plume',j*.739,10.613,-8.116,j%2?.626:.774)
    g.box(j*.739,11.183,-7.956,.286,.153,.417,warm)
  }
}

function shell(g,stamp,breadth){
  const a=breadth/2
  const point=(t,r)=>{
    const q=t*pi,d=a*r*(1+.048*cos(32*q))
    return [d*cos(q),8.186+d*sin(q),-.118-.706*(1-r)]
  }
  loft(g,reliefColour(alabaster),samples(5,u=>samples(128,v=>point(v,.025+.975*u))),{closed:false})
  arc(g,0,8.188,-.966,breadth,a,.173,warm,true)
  arch(g,0,8.186,-.124,breadth,a,.282,alabaster,true)
  for(let i=0;i<=16;i++)g.beam(...point(i/16,.11),...point(i/16,1),.083,warm)
  stamp(g,'silver',0,8.238,-.578,.431)
  g.box(0,8.163,-.548,breadth,.132,1.038,alabaster)
}

function column(f,stamp,height,r,mode=0){
  const h=height
  f.box(0,1.445,0,2.37*r,2.708,2.37*r,warm)
  f.obstacle(0,0,2.64*r,2.64*r)
  for(const [y,c,b] of [[.294,3.09,.348],[.596,2.754,.282],[.862,2.631,.158],[2.429,2.723,.174],
    [2.622,2.81,.181],[2.774,2.979,.116],[h-.056,2.975,.112]])
    f.box(0,y,0,r*c,b,r*c,alabaster)
  for(const k of sides){
    f.box(0,1.654,k*r*1.12,r*1.781,1.206,r*.266,alabaster)
    f.box(k*r*1.12,1.654,0,r*.266,1.206,r*1.781,alabaster)
  }
  for(let j=0;j<4;j++){
    const t=frame(f,0,0,j*pi/2)
    for(const k of sides){
      t.box(k*r*.881,1.654,r*1.263,.062,1.223,.078,alabaster)
      t.box(0,1.654+.599*k,r*1.263,r*1.792,.073,.082,alabaster)
    }
    stamp(t,'silver',0,1.654,r*1.249,.624*r)
  }
  const top=h-r*2.18
  revolve(f,reliefColour(alabaster),[[2.809,1.272],[2.898,1.22],[3.005,1.066],
    [3.126,1.182],[3.239,1.015],[top-.175,.898],[top-.13,.964],[top,.931]].map(([y,d])=>[y,r*d]),
    {steps:28})
  if(mode<2)revolve(f,reliefColour(warm),samples(mode?57:1,u=>[3.225+u*(top-3.365),r*(1.073-u*.119)]),{
    steps:96,radius:(d,a,y)=>d*(1+.036*cos(24*a+(mode?7.541*y:0)))})
  else for(let i=0;i<9;i++)for(const k of sides){
    const t=i/9
    const g=frame(f,0,0,k*(.572+.18*sin(i*.97)))
    stamp(g,'plume',0,3.196+t*(top-3.241),r*(.982-.081*t),r*1.269,0,k*.36)
    if(i%2===0)stamp(g,'cherub',0,3.5+t*(top-3.241),r*.884,r*.896)
  }
  stamp(f,'corbel',0,top,0,r/.251)
}

function press(g,stamp,w){
  const count=Math.round(w/1.21),d=w/count
  g.box(0,.729,.536,w,1.173,1.022,dark)
  g.obstacle(0,.552,w,1.159)
  for(const y of [.215,1.217,1.361])g.box(0,y,.55,w+.178,.124,1.122,y===1.361?walnut:oak)
  for(let i=0;i<count;i++){
    const x=d*(i+.5)-w/2
    for(let j=0;j<3;j++){
      const y=.422+j*.313
      g.box(x,y,1.063,d-.031,.283,.131,walnut)
      g.box(x,y,1.129,d-.163,.201,.033,dark)
      g.box(x,y,1.157,d-.216,.153,.029,walnut)
      for(const k of sides){
        g.ball(x+k*.241,y,1.192,.061,.033,.031,gilt)
        annulus(g,x+k*.241,y-.049,1.209,.041,.024,gold)
      }
      stamp(g,'flower',x,y,1.187,.076)
    }
  }
}

function silverware(f,stamp,x,y,z,h){
  const profile=[[0,.234],[.023,.237],[.05,.203],[.081,.195],[.151,.087],[.263,.054],
    [.316,.097],[.383,.096],[.429,.068],[.475,.058],[.537,.084],[.57,.164],[.643,.171],
    [.701,.203],[.791,.178],[.818,.159],[.847,.193],[.867,.044],[.893,.028],[.96,.024],[.961,.003]]
  revolve(f,reliefColour(silver),profile.map(([t,d])=>[y+t*h,d*h]),{x,z,steps:24,radius:(d,a)=>d*(1+.058*cos(8*a))})
  for(const [p,d] of [[.092,.166],[.324,.093],[.608,.168],[.819,.184]])
    f.cyl(x,y+p*h,z,h*d,h*d,.024*h,gilt,12)
  stamp(f,'silver',x,y+.678*h,z+.195*h,.123*h)
  cross(f,x,y+.907*h,z,.164*h,gilt)
}

// Juan de Arfe's silver processional custodia, open arcades reducing
// in four stages. The chapel axis is left clear for the north entrance.
function custodia(g,stamp){
  for(const k of sides)for(const l of sides){
    g.cyl(.691*k,.674,.691*l,.074,.081,1.094,dark)
    for(const y of [.188,1.153])g.cyl(.691*k,y,.691*l,.116,.127,.126,bronze)
  }
  g.box(0,1.187,0,1.819,.17,1.819,walnut)
  g.obstacle(0,0,1.849,1.85)
  for(const [i,[y,h,d,n]] of [[1.279,1.366,.764,12],[2.645,1.067,.542,10],
      [3.712,.803,.379,8],[4.515,.478,.217,8]].entries()){
    for(const [dy,q,c] of [[.061,1.115,silver],[.147,1.072,tin],[.194,1.059,silver],[.935,1.059,silver],[.991,1.075,gilt]])
      g.cyl(0,y+h*dy,0,d*q,d*q,.078*h,c,n*2)
    for(let j=0;j<n;j++){
      const a=j*tau/n,t=frame(g,0,0,a)
      t.cyl(0,y+.566*h,d,.044*h,.052*h,.728*h,silver,10)
      for(const dy of [.252,.819,.862])t.cyl(0,y+dy*h,d,.066*h,.064*h,.036*h,gilt,8)
      const u=frame(g,0,0,a+pi/n),w=d*sin(pi/n)*2
      arch(u,0,y+h*.788,d*cos(pi/n),w,.159*h,.093,silver,true)
      u.ball(0,y+h*.914,d,.043*h,.079*h,.048*h,gilt)
      if(i<2){
        stamp(t,'silver',0,y+.146*h,d*1.102,.141*h)
        stamp(t,j%2?'apostle':'virgin',0,y+h*.955,d*.921,.161*(1-.192*i),0)
      }
    }
    if(i===1)stamp(g,'solar',0,y+h*.583,0,.644)
    else stamp(g,i===0?'virgin':'apostle',0,y+.183*h,0,h*.432)
  }
  g.cyl(0,5.126,0,.037,.241,.279,silver,16)
  cross(g,0,5.26,0,.289,gilt)
}

function altar(g,stamp){
  for(const [x,w,y,scene] of [[-5.338,3.824,5.792,'pieta'],[0,6.512,6.638,'descent'],[5.338,3.824,5.792,'francisco']]){
    const d=w*.5,t=frame(g,x,0)
    t.box(0,.299,1.424,w,.358,2.856,marble)
    treasuryPaving(t,0,1.424,w,2.856,.491,.203,.166)
    for(let j=0;j<3;j++){
      const z=3.516-.322*j,y=.24+.123*j
      t.box(0,y-.06,z,w,.12,.322,marble)
      t.box(0,y-.027,z+.182,w,.046,.042,marble)
      t.box(0,y-.048,z+.176,w,.021,.031,warm)
    }
    t.obstacle(0,1.914,w,3.827)
    t.box(0,y*.5,.162,w,y,.393,shadow)
    arc(t,0,y,.236,w,d,.213,shadow,true)
    arc(t,0,y,.367,w*.922,d*.918,.122,jasper,true)
    arch(t,0,y,.477,w*.945,d*.943,.243,gold,true)
    arch(t,0,y,3.354,w,d,.447,alabaster,true)
    spandrel(t,0,y,2.496,w,d,1.835,bed,true)
    t.box(0,(y+d+10.128)/2,2.495,w,10.138-d-y,1.832,bed)
    for(let j=0;j<15;j++){
      const a=pi*(j+.5)/15
      stamp(t,'cherub',d*cos(a),y+d*sin(a),3.568,w*.107,0,a-pi/2)
      for(const b of [1.879,2.487,3.104])t.ball(d*.951*cos(a),y+d*.951*sin(a),b,.108,.113,.108,alabaster)
    }
    panel(t,scene,0,(y+2.116)/2,.59,w*.713,y-2.18)
    t.box(0,1.03,1.017,w-.363,1.073,1.426,jasper)
    for(const p of [.643,1.471])t.box(0,p,1.724,w-.38,.102,.124,gold)
    for(let j=-1;j<=1;j++){
      niche(t,j*w*.294,1.063,1.73,w*.266,.667,jasper)
      stamp(t,'plume',j*w*.294,.837,1.826,.661)
    }
    t.box(0,1.569,.993,w-.184,.136,1.642,marble)
    t.box(0,1.834,.685,w-.348,.486,.905,gold)
    for(let j=-2;j<=2;j++){
      silverware(t,stamp,j*w*.148,1.633,1.527,j?.345:.411)
      stamp(t,'flower',j*w*.148,1.839,1.154,.287)
    }
    stamp(t,'plume',0,y+.279,.621,w*.311)
    for(let i=0;i<9;i++){
      const a=pi*(i+.5)/9
      stamp(t,'flower',d*.861*cos(a),y+d*.861*sin(a),.493,w*.055,0,a-pi/2)
    }
    stamp(t,'cherub',0,y+.439*d,.613,w*.195)
    for(const k of sides){
      candle(t,k*w*.423,1.632,1.42,.819)
      column(frame(t,k*d,.473),stamp,y,.171,2)
    }
  }
  for(const k of sides)column(frame(g,k*3.234,3.468),stamp,10.113,.512,2)
}

function framed(g,stamp,id){
  const panelY=5.512
  panel(g,id,0,panelY,.307,2.351,2.857)
  for(const j of sides){
    const x=j*1.446
    g.cyl(x,5.491,.493,.141,.179,3.099,warm,18)
    for(let i=0;i<6;i++)stamp(g,'plume',x,4.027+i*.479,.636,.415,0,j*.316)
    stamp(g,'corbel',x,6.932,.521,.646)
    g.box(x,3.631,.393,.494,.743,.679,warm)
  }
  for(const y of [3.912,7.373])for(const k of sides)g.box(0,y+k*.083,.421,3.714+k*.311,.131,.851+k*.114,alabaster)
  arc(g,0,7.412,.121,3.57,1.634,.311,shadow,true)
  arch(g,0,7.412,.322,3.626,1.715,.386,alabaster,true)
  stamp(g,'cherub',0,7.966,.335,.813)
  stamp(g,'father',0,3.422,.271,.972)
  annulus(g,0,3.422,.269,.327,.136,warm)
}

function reveal(f,stamp,w){
  arch(f,0,3.266,.112,w+.311,1.336,.324,alabaster,true)
  arch(f,0,3.266,.019,w+.641,1.523,.253,warm,true)
  for(let j=0;j<13;j++){
    const a=(j+.5)*pi/13
    stamp(f,'flower',(w*.5+.245)*cos(a),3.266+1.396*sin(a),.274,.243)
  }
  for(const k of sides)f.box(k*(w/2+.146),1.714,.14,.292,3.144,.291,alabaster)
}

function walls(g,stamp,face){
  const depth=face%2===0?11.5:12
  const wall=frame(g,0,-depth)
  // Transverse blocks stop over the wall panels. Deep corner reveals
  // are roofed by the conches, and are open below the shell.
  g.box(0,11.274,-(depth+8.11)/2,47-2*depth,2.892,depth-8.11,bed)
  for(const k of sides){
    const side=frame(g,k*5.728,-8.183)
    shell(side,stamp,3.741)
    side.box(0,9.071,-1.168,3.894,2.066,.229,warm)
    const p=frame(g,k*7.682,-7.558)
    if(face!==2&&!(face===1&&k<0)){
      for(const y of [.366,2.617,2.871])wall.box(5.863*k,y,.128,3.647,.143,.288,alabaster)
      for(let j=0;j<3;j++)niche(wall,5.887*k+(j-1)*1.126,1.477,.088,1.033,1.758,warm)
    }
    column(p,stamp,10.273,.638,face%2)
    g.box(k*8.538,5.247,-8.521,1.762,10.254,1.798,bed)
    g.obstacle(k*8.538,-8.521,1.762,1.798)
  }
  if(face===2){
    altar(wall,stamp)
    return
  }
  for(const [j,k] of sides.entries()){
    if(face===1&&k===-1){
      reveal(frame(wall,-6.5,.045),stamp,2.4)
    }
    panel(wall,[[2,'pentecost'],[4,'francisco'],[],['baptism','purification']][face][j],
      5.793*k,face===1&&k===-1?7.269:5.303,.141,2.418,face===1&&k===-1?2.512:3.627)
    if(face!==0||k<0)column(frame(g,3.845*k,-8.583),stamp,10.117,.358,2)
  }
  if(face===0){
    reveal(frame(wall,3,.024),stamp,2.64)
    for(let j=-1;j<=1;j++){
      const x=j*1.982+.604
      niche(wall,x,7.924,.013,1.268,1.722,alabaster)
      stamp(wall,'plume',x,8.587,.334,1.245)
      stamp(wall,'solar',x,7.871,.235,.743)
    }
    press(frame(wall,-1.462,.02),stamp,4.514)
    silverware(wall,stamp,-1.438,1.416,.539,1.247)
    custodia(frame(g,5.191,-8.144),stamp)
    panel(wall,'pieta',-1.571,4.913,.227,2.74,3.52)
  }else{
    const core=frame(g,0,-9.373)
    g.box(0,5.124,-(depth+9.373)/2,7.992,10.035,depth-9.373,bed)
    g.obstacle(0,-(depth+9.373)/2,7.992,depth-9.373)
    for(const y of [.381,2.511,2.776,9.327])core.box(0,y,.134,7.889,.186,.537,alabaster)
    for(let i=-4;i<=4;i++){
      const x=i*.761
      stamp(core,'plume',x,9.545,.13,.704)
      core.box(x,9.188,.181,.221,.138,.238,alabaster)
    }
    framed(core,stamp,face===1?'isidoro':'leandro')
    press(core,stamp,5.382)
    silverware(core,stamp,0,1.429,.654,1.14)
    for(const k of sides){
      silverware(core,stamp,k*1.841,1.419,.652,.748)
      for(let j=0;j<8;j++)stamp(core,'plume',3.119*k,2.833+.804*j,.19,1.083,0,j%2?.337:-.31)
    }
  }
}

export function sacristia(s){
  const f=frame(s,33,54.5)
  const {stamp,finish}=carvers(f)
  pavement(f)
  judgment(f,stamp)
  for(let i=0;i<4;i++){
    const g=frame(f,0,0,-pi*.5*i)
    arm(g,stamp,i%2)
    walls(g,stamp,i)
  }
  finish()
}
