import {gallery} from './antepecho.js'
import {carve} from './talla.js'
import {pi,sides,stone,trim,dark,wall,honey,flank,iron,oak,arc,arch,crest,annulus,cut} from './cutwork.js'
import {placed} from '../core/placement.js'
import {archivolt,jamb,eaves,frieze,tympanum,shaftDress,sideDress,ogee} from './portalRelief.js'
import {drapedStatue,posedStatue,seatedStatue} from '../architecture/ornament/figureRelief.js'
import {carving} from '../architecture/ornament/relief.js'
import {material} from '../architecture/materials.js'
import {roundel} from '../architecture/gothic/traceryLayout.js'
import {panel} from './chapelPanels.js'
import {candle,crest as crestIron} from './metalwork.js'
import {repeatRelief} from '../architecture/nearby.js'

export function finial(f,x,y,z,h){
  carve(f,'mary',x,y,z,h/2.95)
}

export function pinnacle(f,x,y,z,h,cluster=false){
  // The abacus belongs to its bearing. The broaches under the open
  // spire carry flanking spirelets centred on the four corner shafts.
  const b=h/6
  f.box(x,y+.051*b,z,b*1.52,.159*b,1.52*b,flank)
  f.box(x,y+.169*b,z,b*1.586,.089*b,1.586*b,trim)
  carve(f,'tabernacle',x,y,z,b)
  carve(f,cluster?'openSpire':'hip',x,y+2.006*b,z,b,cluster?0:pi/4)
  if(cluster)for(const i of sides)for(const j of sides)
    finial(f,x+i*.581*b,y+1.932*b,z+j*.581*b,1.769*b)
}

// The jambs turn inward while the reliefs on the tympanum face the
// street. Share the cut of a robe across the figures on the same stage.
const orders=new WeakMap()
function saint(f,x,y,z,h,i,clay,angle=0){
  let figures=orders.get(f)
  if(!figures){
    figures=new Map()
    orders.set(f,figures)
    f.beforeBatch(()=>{
      for(const {height,colour,k,places} of figures.values()){
        repeatRelief(f,places,g=>drapedStatue(g,{x:0,y:0,z:0,height,colour,step:.093*k,
          folds:7,lady:k<0,twist:k*.234,bend:.074,look:k*.177,
          hands:[[-.174,k>0?1.067:1.222,.269],[.167,k>0?1.31:.895,.233]]}))
      }
      orders.delete(f)
    })
  }
  const k=i%2===0?-1:1,colour=clay?'#b77554':'#e6d5b8'
  const key=[h,colour,k].join('/')
  if(!figures.has(key))figures.set(key,{height:h*.95,k,colour,places:[]})
  figures.get(key).places.push({x,y:y+h*.056,z,yaw:angle})
  f.cyl(x,y+h*.025,z,h*.135,h*.147,.054*h,clay?'#ab6d47':stone,8)
}

function shrine(f,x,y,z,h,i,clay){
  // The three frontal niches on the western buttresses turn less
  // sharply than the orders splayed about the doorway.
  const frontal=Math.abs(x)>7.5
  if(frontal)z+=.509
  const yaw=-Math.sign(x)*(frontal?.127:.482)
  const d=h*.237
  f.box(x,y+.536*h,z-d-.209,.38*h,1.074*h,.418,flank)
  f.box(x-d*Math.sin(yaw),y+.537*h,z-d*Math.cos(yaw),.419*h,1.078*h,.101,stone,yaw)
  // Corbel heels bond the projecting bases and canopies back into
  // the stepped reveal. Keep the return visible from the threshold.
  for(const v of [y-.069*h,y+1.127*h]){
    f.box(x,v,z-.278*h,.271*h,.121*h,.452*h,stone)
    f.box(x,v+.062*h,z-.253*h,.307*h,.027*h,.455*h,trim)
  }
  const variation=(x<0?1:3)+i+(y>4?2:0)
  jamb(f,x,y,z,h,variation,clay,yaw)
}

function leaf(f,w,h){
  const bronze='#4e604e'
  f.box(0,h/2,0,w,h,.153,bronze)
  for(let i=0;i<3;i++)for(let j=0;j<7;j++){
    const x=(i-1)*w*.307,y=h*(.084+j*.138)
    f.box(x,y,0,w*.267,h*.115,.178,'#364438')
    f.box(x,y,0,w*.221,h*.101,.203,bronze)
    for(const k of sides)f.ball(x,y,k*.114,.034,.034,.022,iron)
  }
  for(let i=0;i<7;i++)for(let j=0;j<20;j++){
    const x=(i-3)*w*.149,y=h*(j+.5)/20
    for(const k of sides)f.cyl(x,y,k*.109,.024,.036,.044,'#927a45',8,0,pi/2)
  }
  for(const y of [.29,.67,.94])f.box(0,y*h,0,w,.11,.256,iron)
}

// Within each splay the spring follows the stair of jamb shafts.
// Distinct profiles and a narrower group of ribs distinguish the four
// terracotta entrances from the late nineteenth-century stone portals.
export function portal(f,kind){
  const main=kind==='asuncion',east=kind==='palos'||kind==='campanillas'
  const small=east||kind==='bautismo'||kind==='nacimiento'
  const open=main||east||!small
  const r=east?2.42:small?1.941:main?2.746:2.851,H=small?6.419:8.13,peak=small?3.066:4.119
  const n=small?7:12,step=small?.243:.319,projection=small?.167:.24
  const R=r+step*n,D=.68+(n-1)*projection,high=peak+n*step
  f.box(0,H+.17,0,2*r+.86,.34,1.76,stone)
  f.box(0,H+.42,.33,2*r+1.1,.129,1.19,trim)
  for(let i=0;i<3;i++)f.box(0,H+.117*i,.898,r*2+.122*i,.044,.141,i%2?trim:stone)
  arc(f,0,H+.485,.6,r*2,peak,.16,honey)
  tympanum(f,kind,r,H+.485,peak)
  archivolt(f,r,H,peak,n,step,projection,small)
  frieze(f,0,H-.081,.925,2*r,.139)
  for(let i=0;i<n;i++){
    const x=r+(i+.5)*step,z=.68+i*projection
    for(const k of sides){
      f.box(k*x,H*.5,(z+.5)*.5,step,H+.2,z-.42,flank)
      f.cyl(k*x,H*.52,z,step*.52,step*.52,H-.19,i%2?stone:trim,10)
      f.cyl(k*x,H+.157,z,step*.89,step*.56,.391,trim,8)
      f.cyl(k*x,H+.34,z,step*.936,step*.936,.125,stone,8)
      f.cyl(k*x,.48,z,step*.88,step*.93,.96,stone,8)
      f.cyl(k*x,1.11,z,step*.55,step*.885,.282,trim,8)
      for(const y of [.217,.764,.98,1.105,H-.216,H+.311])
        f.cyl(k*x,y,z,step*.887,step*.862,.058,trim,8)
    }
  }
  // Fit the gable and openwork crest above the outer archivolt.
  const tip=east?14.037:small?15.28:main?19.662:20.84
  const Y=small?16.673:22.857
  f.box(0,(H+high+.296+Y)/2,0.648,2*R+.14,Y-H-high-.296,.18,wall)
  wallTracery(f,2*R-.312,H+high+.185,Y,.812,small?8:14)
  hood(f,0,H+.34,D+.312,R*.903,high,tip)
  for(const k of sides){
    const g=open?placed(f,k*(r-.11),-r*.5,k*pi/2,.14):placed(f,k*r*.5,.186,0,.115)
    leaf(g,r-.06,H-.17)
    if(open){
      if(!small&&!main)cancel(placed(g,0,-.145,pi,0),r-.091,H-.174)
      g.obstacle(0,0,r,.229)
    }
    const x=k*(R+.468)
    const turret=kind==='principe'&&k>0||kind==='concepcion'&&k<0
    if(!turret){
      f.box(x,Y*.49,D*.436,1.05,Y*.98,D,wall)
      f.box(x,Y*.49,D*.895,.697,Y*.98,.611,stone)
      f.box(x,.53,D*.444,1.284,1.06,D+.38,flank)
    }
    const relief=turret?placed(f,0,.688,0,0):f
    f.obstacle(k*(r+(R+1-r)/2),D*.5,R+1-r,D+.31)
    const count=small?3:5
    // The two eastern jambs next to the Capilla Real abut the deep
    // flyer piers. Their last two niches sit on the return, in front
    // of the pier's plinth and ledge as well as the jamb rolls.
    const abutment=kind==='palos'&&k<0||kind==='campanillas'&&k>0
    for(let i=0;i<count;i++){
      const a=k*(r+.318+i*(small?.817:.784))
      const b=abutment?[1.612,2.712,3.067][i]:small?1.523+.554*i:1.585+.619*i
      shrine(f,a,2.18,b,small?1.554:1.629,i+(k+1),small)
      if(small){
        f.box(a,5.361,b-.597,.517,2.072,.713,stone)
        f.box(a,6.319,b-.374,.597,.172,.954,trim)
        shaftDress(f,a,b,H)
      }else{
        f.box(a,4.569,b-.547,.51,.642,.758,stone)
        shrine(f,a,5.253,b,1.556,i+k,false)
      }
      f.box(a,1.001,b-.383,.486,1.962,.748,stone)
      f.box(a,.398,b-.35,.655,.764,.992,flank)
      f.box(a,.758,b-.304,.663,.103,1.016,trim)
      f.obstacle(a,b-.339,.647,1.045)
      for(const j of sides){
        f.cyl(a+j*.258,1.374,b,.046,.046,1.423,stone,8)
        f.cyl(a+j*.213,1.204,b+.099,.047,.047,1.084,trim,8)
      }
    }
    pinnacle(relief,x,Y-.481,D*.72,small?3.672:5.317,true)
    sideDress(relief,x,D+.192,H,Y,small)
    for(const j of [-1,0,1]){
      const X=x+j*.291,z=D+.048-(j?.163:0)
      relief.cyl(X,Y*.524,z,.103,.106,Y*.942,trim,8)
      for(const y of [H+.176,H+2.84,Y-3.186,Y-.632]){
        relief.cyl(X,y,z,.216,.133,.316,stone,8)
        finial(relief,X,y+.158,z,1.362)
      }
      if(!small&&j===0){
        shrine(relief,X,3.16,z+.734,1.868,k,false)
        shrine(relief,X,6.882,z+.734,1.723,k+2,false)
      }
    }
    for(let i=0;i<3;i++){
      const y=H*.905+i*.459
      relief.box(x,y,D*.92,1.21,.115,.94,trim)
    }
  }
  if(!open){
    f.box(0,H*.5,.199,.101,H,.189,iron)
    f.obstacle(0,0,2*r,1.2)
  }
  f.box(0,Y-.196,.966,2*R+1,.416,1.144,flank)
  crest(f,2*R+1,Y,1.267)
  frieze(f,0,Y-.287,1.539,2*R,.266)
  if(!small){
    for(let i=-5;i<=5;i++) {
      const x=i*R*.174
      f.cyl(x,Y-.672,1.413,.27,.09,.526,trim,8)
      if(kind==='concepcion')saint(f,x,Y+1.24,1.312,i===0?1.53:1.14,i+5,false)
      else foliate(f,x,Y+1.38,1.231,.674)
    }
    innerDress(f,r,kind)
  }else lateralBack(f,r,H,kind)
}

// Blind tracery, foliate finials and the reversed ogee in a single
// triangular field are repeated on the western and eastern side doors.
function foil(f,x,y,z,h,a=0,c=trim){
  cut(f,'leaf',()=>[[0,0],[-.336,.232],[-.407,.396],[-.336,.636],[0,1],
    [.336,.636],[.407,.396],[.336,.232],[0,0.065],[.234,.277],[.307,.39],[.26,.625],[0,.906],
    [-.26,.625],[-.307,.39],[-.234,.277],[-.035,.077]],x,y,z,h*.674,h,.092,c,0,a)
}
function foliate(f,x,y,z,h){
  for(const k of sides){
    f.box(x+k*h*.137,y+h*.082,z,.096*h,.417*h,.163*h,stone,0,-k*.776)
    f.ball(x+k*h*.257,y+h*.184,z,.102*h,.139*h,.122*h,trim)
    f.ball(x+k*h*.152,y+h*.336,z,.126*h,.154*h,.129*h,stone)
  }
  f.cyl(x,y+h*.244,z,.034*h,.161*h,.636*h,trim,6)
}

function hood(f,x,y,z,r,rise,tip,rich=true){
  const mid=y+rise+(tip-y-rise)*.328
  const left=r*1.032,Y=y+rise*.526
  if(rich){

    const h=(tip-y-rise)*.613
    foil(f,x,mid,z+.133,h)
    foil(f,x,mid,z+.151,h*.85)
    for(const k of sides){
      foil(f,x,mid,z+.133,h*.844,k*2.022)
      foil(f,x,mid,z+.151,h*.72,k*2.022)
    }
    f.ball(x,mid,z+.21,.114,.132,.114,trim)
    arch(f,x,y,z+.112,r*2.148,rise*1.014,.119,stone)
    if(r>2)ogee(f,x,y,z,r,rise)
  }
  for(const k of sides){
    const u=x+k*left
    f.beam(u,Y,z,x,tip,z,.183,stone)
    f.beam(u,Y,z+.086,x,tip,z+.086,.087,trim)
    eaves(f,u,Y,z+.092,x,tip,tip>17)
    const n=Math.round((tip-Y)/.746)
    for(let i=1;i<n;i++){
      const t=i/n
      foliate(f,u*(1-t)+x*t,Y+(tip-Y)*t,z+.082,.44)
    }
  }
  finial(f,x,tip,z,1.116)
}

function wallTracery(f,w,y,top,z,count){
  const step=w/count
  for(let i=0;i<count;i++){
    const x=step*(i+.5-count/2),l=step*.897
    const upper=top-.234
    arch(f,x,upper-1.367,z,l,l*.904,.147,trim)
    for(const k of sides){
      arch(f,x+k*l*.229,upper-1.77,z,l*.472,l*.42,.112,stone)
      foil(f,x+k*l*.236,upper-1.433,z,.398)
      f.cyl(x+k*step*.5,(y+upper-1.38)/2,z,.039,.039,upper-1.38-y,trim,8)
    }
    f.cyl(x,(y+upper-1.77)/2,z,.036,.036,upper-1.77-y,stone,8)
    foil(f,x,upper-1.253,z+.016,.835)
    f.box(x,upper+.097,z-.026,step,.141,.246,stone)
  }
}

// The pointed heads of the small oratories sit in a carpet of quatrefoils.
// Cut one unit with scooped edges. Leave deep shadow behind the cusps.
function diaper(f){
  const g=carving(f,{colour:trim,range:70})
  const loop=roundel(0,0,.488,4).map(([x,y])=>[x,y,0])
  g.tube(loop,.048,{steps:6,loop:true})
  for(const k of sides){
    g.tube([[0,.485*k,0],[.485,.485*k,.014],[.485,0,0]],.035,{steps:4})
    g.tube([[.186*k,.194,-.015],[.361*k,.361,.008],[.468*k,.463,.023]],.033,{steps:5})
    g.oval(.303*k,.306,.053,.058,.057,.082,6)
  }
  g.oval(0,0,-.072,.081,.083,.111,7)
}

const leafGold=material('goldLeaf','#ddae5c'),ebony=material('wood','#38221b')
const timber=material('wood','#603526'),copper=material('brass','#775332')
const ivory=material('marble','#f1e3c6'),inlay=material('marble','#914941')

// The inner face of each open leaf carries a pair of high lancets.
function cancel(g,w,h){
  g.box(0,h/2,0,w,h,.082,timber)
  for(const v of [.136,.921,h-.11])g.box(0,v,.08,w,.164,.124,ebony)
  for(const j of [-1,0,1]){
    const u=j*(w/2-.09)
    g.cyl(u,h/2,.128,.068,.068,h,ebony,10)
    for(const y of [.297,.772,5.054,7.479])g.cyl(u,y,.128,.083,.085,.072,copper,10)
  }
  for(const k of sides){
    const x=k*(w/2-.09)/2
    g.box(x,2.957,.043,w*.416,4.009,.057,oak)
    arc(g,x,4.961,.044,w*.416,1.292,.059,oak)
    arch(g,x,4.963,.083,w*.455,1.323,.134,ebony)
    for(const j of sides){
      const u=x+j*.279
      g.cyl(u+j*.278,2.957,.093,.046,.046,4.118,ebony,9)
      arch(g,u,4.938,.117,.557,.622,.092,ebony)
      for(let i=0;i<6;i++)
        g.ball(x+j*(.538-.098*i),5.553+i*.198,.079,.034,.034,.039,copper)
    }
    g.cyl(x,2.949,.13,.036,.039,4.113,ebony,9)
    annulus(g,x,5.746,.115,.194,.076,ebony)
    for(let i=-1;i<=1;i++){
      const u=x+i*.346
      g.box(u,6.782,.041,.297,.664,.047,oak)
      arch(g,u,7.114,.063,.337,.422,.093,ebony)
    }
    g.ball(x,1.239,.093,.076,.076,.077,copper)
  }
}

function oratory(f,kind,k,tiles){
  // The east jamb turns back in front of the stair door. Keep the entire
  // return and the projecting feet of its grille west of the passage.
  const w=kind==='asuncion',P=kind==='principe',east=!w&&k===(P?-1:1)
  const x=k*(w?4.917:east?4.65:5.021),a=w?1.588:east?1.281:1.651
  const g=placed(f,x,0,0,0),head=4.748,tip=8.229,top=P?10.047:10.597
  const scene=P?(k<0?'pieta':'gamba'):(k<0?'durango':'belen')
  g.box(0,head/2,.082,2*a,head,.184,w?ebony:dark)
  arc(g,0,head,.082,2*a,1.964,.182,w?ebony:dark)
  if(w){
    g.box(0,3.263,.227,1.844,3.593,.121,'#5c2120')
    g.cyl(0,3.776,.334,.446,.446,.079,leafGold,38,0,pi/2)
    saint(g,0,1.442,.804,2.475,k+1,false)
  }else{
    panel(g,scene,0,3.323,.387,a*1.504,3.384)
    for(const j of sides){
      const u=j*.842*a
      g.cyl(u,3.314,.36,.088,.102,3.514,leafGold,12)
      for(const v of [1.605,1.691,4.932,5.028])g.box(u,v,.358,.236,.079,.236,copper)
    }
    for(const [y,b,h,d,c] of [[1.547,1.892,.117,.434,ebony],[5.092,1.831,.117,.423,timber],
      [5.177,1.885,.061,.475,leafGold]])g.box(0,y,d/2,b*a,h,d,c)
    arc(g,0,5.204,.212,a*1.593,.717,.328,timber,true)
    arch(g,0,5.204,.388,a*1.553,.691,.133,leafGold,true)
    g.cyl(0,5.408,.406,.177,.167,.111,leafGold,16,0,pi/2)
    for(const j of sides)candle(g,j*.656*a,1.448,.789,.733)
  }
  // A stone mensa and inset marble frontal behind the freestanding reja.
  const altar=a*1.72
  for(const [v,h,d,b,c] of [[.211,.213,1.212,2.044,stone],[.36,.124,1.109,1.932,ivory],
    [.862,.881,.923,1.72,inlay],[1.312,.076,.989,1.756,copper],[1.394,.106,1.057,1.82,ivory]])
    g.box(0,v,d/2,a*b,h,d,c)
  g.box(0,.856,.934,altar-.187,.722,.046,ivory)
  g.box(0,.856,.959,altar-.331,.58,.024,honey)
  for(let i=-2;i<=2;i++){
    const u=i*(altar-.42)/5
    g.box(u,.854,.982,(altar-.637)/5,.531,.03,ivory)
    g.box(u,.854,1.004,.186,.186,.029,inlay,0,pi/4)
  }

  // A recessed field behind the compound arches and the woven screen.
  const field=top-6.644
  g.box(0,top-field/2,.175,2*a+.282,field,.378,honey)
  for(const [d,rise,c] of [[.419,1.829,flank],[.496,1.943,trim],
    [.611,2.071,stone],[.754,2.209,trim]])arch(g,0,head,d,2*a,rise,.33,c)
  const n=east?5:6,step=(2*a+.18)/n
  for(let j=0;j<7;j++){
    const y=top-.234-j*step
    for(let i=0;i<n;i++){
      const u=(i-(n-1)/2)*step
      if(y<6.85||y<tip+.327-Math.abs(u)*1.618)continue
      tiles.push({x:x+u,y,z:.458,scale:step})
    }
  }
  const cap=top-.084
  for(let j=0;j<2*n;j++)carve(g,'flower',(j+.5-n)*step*.5,cap,.652,.115)
  g.box(0,cap,.474,2*a+.275,.315,.258,stone)
  g.box(0,cap-.194,.477,2*a+.275,.068,.393,trim)
  hood(g,0,head,.902,a,2.226,tip)
  for(const j of sides){
    const u=j*a
    g.box(u,head/2,.632,.304,head,1.223,flank)
    for(const [b,d,r] of [[-.053,.347,.09],[-.083,.588,.085],[-.089,.828,.106],[0,1.099,.092]])
      g.cyl(u+j*b,(head+.132)/2,d,r,r,head-.122,trim,9)
    for(const y of [.292,.582,1.302,3.815,4.697])
      g.box(u,y,.646,.324,y<1?.322:.079,1.272,trim)
    g.box(u,6.031,.369,.146,2.563,.682,stone)
    pinnacle(g,u,4.779,.833,2.64)
    finial(g,u,7.337,.523,1.672)
  }
  for(let i=-7;i<=7;i++){
    const u=i*(a-.122)/7
    g.cyl(u,2.336,1.321,.016,.019,4.232,iron,7)
    g.cyl(u,4.51,1.321,.006,.048,.165,copper,6)
    for(const y of [2.432,4.371])g.ball(u,y,1.334,.037,.049,.038,copper)
  }
  for(const v of [.233,2.363,2.498,4.365])g.box(0,v,1.326,2*a-.066,.075,.073,iron)
  for(const j of sides){
    crestIron(g,j*.524*a,4.424,1.321,a*.381,iron)
    g.beam(0,5.154,1.321,j*.57*a,4.436,1.321,.051,iron)
    carve(g,'spear',j*.82*a,4.362,1.324,.49)
  }
  g.cyl(0,4.768,1.321,.033,.038,.791,iron,7)
  g.box(0,4.759,1.352,.217,.305,.049,copper)
  g.box(0,4.782,1.379,.114,.192,.038,leafGold)
  g.obstacle(0,.689,2*a+.318,1.407)
}

function westCalvary(g){
  g.box(0,16.315,.291,.247,5.024,.287,ebony)
  g.box(0,17.376,.291,3.839,.229,.311,ebony)
  g.box(0,18.296,.452,.684,.217,.04,ivory)
  g.cyl(0,17.447,.454,.432,.432,.057,leafGold,28,0,pi/2)
  posedStatue(g,{x:0,y:14.97,z:.693,height:2.661,colour:oak,detail:0,bow:.483,
    hands:[[-.773,1.57,.026],[.771,1.57,.026]],
    dress({joint,loft}){
      joint(0,1)
      loft([[.488,.161,.157],[.664,.193,.184],[.897,.174,.154],[1.142,.167,.126],
        [1.334,.206,.134],[1.44,.082,.071]],'white',26)
      for(const k of sides)loft([[.011,.037,.037,.044,.036*k],[.313,.061,.065,0,.069*k],
        [.56,.071,.069,.036,.066*k]],'white',19)
    }})
  for(const k of sides){
    const x=k*1.876
    g.box(x,14.276,.314,.681,.293,.728,flank)
    g.cyl(x,14.314,.486,.457,.192,.522,stone,8)
    g.cyl(x,14.575,.486,.479,.479,.089,trim,8)
    saint(g,x,14.616,.519,2.131,k+1,false,-k*.681)
  }
}

// Timber canceles return against the open leaves. The upper register
// retains the sequence of narrow lancets above the architrave.
function innerDress(f,r,kind){
  const w=kind==='asuncion',P=kind==='principe',top=P?10.002:10.559
  const g=placed(f,0,-.607,pi,0)
  gallery(placed(f,0,0,pi,0),13.677,P?10.52:11.07,true)
  if(P)galleryClock(g)
  else if(w)westCalvary(g)
  else{
    panel(g,'concepcion',0,18.396,.342,8.714,6.431)
    for(const k of sides){
      for(const [z,b,c] of [[.226,.257,ebony],[.353,.164,leafGold],[.439,.047,ivory]]){
        g.box(0,18.396+k*3.366,z,9.26,b,.169,c)
        g.box(k*4.503,18.396,z,b,6.754,.169,c)
      }
    }
  }
  const tiles=[]
  for(const k of sides){
    oratory(g,kind,k,tiles)
    const x=k*(r+.078)
    for(let i=0;i<4;i++){
      const t=x+k*i*.064,z=.421+i*.181
      g.cyl(t,4.136,z,.137,.137,8.146,w?stone:ebony,10)
      for(const h of [.221,1.073,7.902])g.cyl(t,h,z,.169,.171,.144,w?trim:timber,10)
    }
  }
  repeatRelief(g,tiles,diaper)
  if(w)arch(g,0,8.197,.195,r*2.031,.456,.347,trim,true)
  else{
    const sill=8.089,h=top-sill
    g.box(0,sill+h/2,.492,2*r+.495,h,1.048,timber)
    for(const y of [sill,sill+.174,top-.028]){
      g.box(0,y,.563,2*r+.61,.119,1.174,ebony)
      g.box(0,y+.049,1.16,2*r+.61,.019,.04,oak)
    }
    const n=11,d=(2*r+.25)/n
    for(let i=0;i<n;i++){
      const u=(i-5)*d,base=sill+.247,j=top-.49
      g.box(u,(j+base)*.5,1.037,d-.075,j-base,.075,oak)
      arc(g,u,j,1.038,d-.075,.395,.075,oak)
      arch(g,u,j,1.082,d-.022,.392,.099,ebony)
      g.cyl(u-d*.5,(j+base)/2,1.083,.04,.04,j-base+.043,ebony,8)
      for(const k of sides)g.ball(u+k*.177,sill-.011,1.19,.042,.044,.046,copper)
    }
    for(const k of sides){
      const x=k*(r-.246)
      g.box(x,4.141,.482,.491,7.863,1.042,timber)
      for(let j=-1;j<=1;j++){
        const u=x+j*.142
        g.cyl(u,4.058,1.023,.081,.082,7.797,ebony,8)
        for(const y of [.342,1.004,6.074,6.239,7.923])g.cyl(u,y,1.02,.102,.112,.11,oak,8)
      }
      g.obstacle(x,.572,.539,1.158)
      for(const y of [6.271,7.931]){
        g.box(x,y,1.035,.684,.138,.467,ebony)
        g.box(x,y+.091,1.144,.67,.041,.272,copper)
      }
      finial(g,k*(r+.028),8.247,1.104,1.765)
    }
  }
}

// The clock projects in tiers. At the tribune the wainscot stays against
// the masonry so that the gallery passes beneath the base of the case.
function galleryClock(f){
  const y=18.278,wood=material('wood','#814b2d'),gilded=leafGold
  const bronze=material('iron','#211b16')
  f.box(0,11.737,.041,5.921,2.163,.111,wood)
  f.box(0,16.984,.448,5.528,7.729,.928,ebony)
  f.box(0,17.034,.936,4.983,7.634,.125,wood)
  const ledge=(v,b,d,h,c)=>f.box(0,v,d*.49,b,h,d,c)
  for(const [v,b,d,h,c] of [[12.819,5.89,.407,.197,ebony],[12.969,6.034,.641,.114,wood],
    [13.092,6.114,.852,.144,ebony],[13.264,6.213,1.203,.198,timber],
    [13.42,6.327,1.508,.121,ebony],[13.516,6.371,1.553,.055,gilded],
    [13.629,6.499,1.604,.163,ebony],[13.76,6.217,1.483,.108,wood],
    [20.592,6.072,1.481,.102,gilded],[20.671,6.163,1.542,.104,ebony],
    [20.866,6.307,1.546,.333,wood],[21.031,6.42,1.64,.046,gilded],
    [21.139,6.531,1.717,.185,timber],[21.277,6.828,1.923,.103,ebony],
    [21.376,6.954,1.984,.093,timber]])ledge(v,b,d,h,c)
  for(const k of sides){
    const x=k*2.448
    f.box(x,12.105,.122,1.127,1.411,.092,ebony)
    f.box(x,12.115,.166,.797,1.104,.021,gilded)
    f.box(x,12.111,.184,.733,1.049,.029,wood)
    f.box(k*1.814,12.065,.125,.039,1.256,.042,gilded)
    for(const u of [x,k*2.861]){
      const z=u===x?1.247:.616,r=u===x?.33:.267
      const g=placed(f,u,z,0,0)
      // Flutes follow an entasis. Narrow gilded collars catch light
      // between the shaft, cushion and egg-and-dart abacus.
      g.cyl(0,16.914,0,r*.856,r,5.799,timber,20)
      for(let i=0;i<18;i++){
        const a=i*pi/9,p=Math.sin(a)*r,q=Math.cos(a)*r
        g.beam(.937*p,14.037,.937*q,.793*p,19.792,.793*q,.071,wood)
      }
      for(const [v,b,h,c] of [[13.94,1.277,.184,ebony],[14.051,1.19,.068,gilded],
        [14.135,1.064,.111,wood],[19.716,1.009,.098,gilded],[19.872,1.187,.263,wood],
        [20.024,1.241,.071,gilded],[20.116,1.304,.126,ebony]])
        g.cyl(0,v,0,r*b,r*b,h,c,18)
      for(const j of sides){
        g.cyl(j*.257,19.965,.298,.114,.128,.157,gilded,12,0,pi/2)
        g.cyl(j*.257,19.965,.386,.071,.071,.04,copper,12,0,pi/2)
        g.cyl(j*.257,19.965,.419,.032,.032,.039,gilded,9,0,pi/2)
      }
      for(const [v,b,h,c] of [[13.814,.846,.132,timber],[20.205,.871,.086,gilded],
        [20.397,.809,.294,timber],[20.525,.917,.091,ebony]])g.box(0,v,0,b,h,b,c)
    }
    for(const d of [.027,.092])f.box(k*(1.927+d),17.139,1.011,.027,6.539,.083,gilded)
    for(const u of [2.356,3.014]){
      const x=k*u
      f.box(x,21.668,1.177,.417,.498,.419,ebony)
      f.cyl(x,22.329,1.177,.058,.169,.867,wood,4)
      f.ball(x,22.798,1.177,.085,.106,.085,gilded)
    }
    for(const [v,z,h,c] of [[21.324,1.753,.156,ebony],[21.447,1.785,.049,gilded],
      [21.552,1.783,.177,wood],[21.667,1.891,.081,ebony]])
      f.beam(k*3.337,v,z,0,v+1.031,z,h,c)
    for(let i=0;i<25;i++){
      const x=k*(.066+i*.131)
      f.box(x,21.091,1.735,.066,.089,.112,leafGold)
      f.box(x,22.25-Math.abs(x)*.313,1.769,.051,.096,.108,gilded,0,-k*.313)
    }
  }
  f.gable(0,21.354,1.068,1.389,1.067,6.681,timber,pi/2)
  f.cyl(0,23.063,1.423,.046,.153,.86,wood,4)
  f.ball(0,23.566,1.423,.089,.117,.089,gilded)
  // Winged Time, with the scythe reaching left across the robe.
  const relief=carving(f,{colour:gilded,range:78})
  for(const k of sides)for(let i=0;i<12;i++){
    const a=.045+.088*i,r=.964-.023*i
    const feather=relief.child(k*.161,15.292,1.111+.007*i,1,k*(a-pi/2))
    feather.slab([[-.032,0],[-.081,r*.53],[-.059,r*.88],[0,r],[.056,r*.835],
      [.081,r*.532],[.029,.01]],-.046,.085,.012)
    feather.tube([[0,0,.033],[0,r*.756,.039],[0,r*.932,.029]],.012,{steps:5})
  }
  const time=seatedStatue(f,{x:.041,y:14.82,z:1.156,height:1.747,colour:gilded,detail:0,bow:.157,
    yaw:.648,look:.241,legs:[{thigh:.058,shin:-.285},{thigh:.083,shin:.048}],
    folds:6,hands:[[-.435,1.296,.247],[.354,1.123,.232]],range:88})
  const [u,v,d]=time.hands[0],blade=relief.child(u-.826,v+.534,d)
  f.beam(u-.826,v+.534,d,u+1.064,v-.688,d,.052,gilded)
  blade.slab([[-.058,.031],[.119,.089],[.327,.107],[.446,.089],[.657,.021],[.813,-.073],
    [.609,-.012],[.383,.014],[.213,.001],[-.047,-.084]],-.029,.058,.008)
  const [a,b,c]=time.hands[1]
  for(const s of sides){
    f.cyl(a,b+.112*s,c,.082,.081,.027,gilded,10)
    f.cyl(a,b+.054*s,c,s===1?.058:.014,s===1?.014:.058,.089,gilded,10)
  }
  for(const [R,z,c] of [[1.883,1.017,ebony],[1.797,1.106,wood],[1.693,1.181,gilded],
    [1.627,1.254,bronze],[1.566,1.324,ivory]])f.cyl(0,y,z,R,R,.166,c,72,0,pi/2)
  for(const r of [1.429,.925])annulus(f,0,y,1.412,r,.024,copper,true)
  for(let i=0;i<72;i++){
    const a=i*pi/36
    f.ball(Math.cos(a)*1.711,y+Math.sin(a)*1.711,1.205,.034,.034,.036,gilded)
  }
  const numbers=['XII','I','II','III','IV','V','VI','VII','VIII','IX','X','XI']
  for(let i=0;i<60;i++){
    const a=i*pi/30
    f.box(1.487*Math.sin(a),y+1.487*Math.cos(a),1.424,.015,i%5?.063:.109,.023,bronze,0,-a)
    if(i%5!==0)continue
    const label=numbers[i/5]
    for(let j=0;j<label.length;j++){
      const glyph=label[j],u=(j-(label.length-1)/2)*.189
      const point=(x,v)=>[(x+u)*Math.cos(a)+v*Math.sin(a),y-(x+u)*Math.sin(a)+v*Math.cos(a),1.428]
      if(glyph==='I')f.beam(...point(0,.988),...point(0,1.352),.037,bronze)
      else for(const k of sides)f.beam(...point(k*.075,1.352),...point(glyph==='X'?-k*.075:0,.988),.034,bronze)
      for(const v of [.988,1.352])f.beam(...point(-.074,v),...point(.074,v),.017,bronze)
    }
  }
  for(const [a,r,z] of [[-1.128,.979,1.47],[.827,1.39,1.531]]){
    const sin=Math.sin(a),cos=Math.cos(a)
    f.beam(-.236*sin,y-.236*cos,z,.892*r*sin,y+.892*r*cos,z,.05,bronze)
    f.box(r*.846*sin,y+r*.846*cos,z,.137,.137,.046,bronze,0,pi/4-a)
    f.box(r*.97*sin,y+r*.97*cos,z,.029,r*.212,.039,bronze,0,-a)
    f.cyl(-.311*sin,y-.311*cos,z,.093,.093,.046,bronze,10,0,pi/2)
  }
  f.cyl(0,y,1.531,.127,.131,.158,gilded,16,0,pi/2)
  f.ball(0,y,1.623,.081,.081,.073,bronze)
}

function lateralBack(f,r,H,kind){
  const g=placed(f,0,-.6,pi,0)
  for(const [u,w,d] of [[.114,.214,.456],[.273,.173,.341],[.419,.108,.238]]){
    arch(g,0,H,r*.014,2*(r+u),2.415+u,d,trim)
    for(const k of sides)g.cyl(k*(r+u),H/2,.113,w/2,w/2,H,stone,8)
  }
  for(const k of sides){
    g.cyl(k*r,6.47,.171,.226,.231,.354,trim,8)
    finial(g,k*(r+.37),6.59,.147,2.554)
  }
  g.box(0,H+.077,.127,2*r+.892,.139,.465,stone)
  arc(g,0,H+.146,.062,2*r,2.226,.169,honey)
  foil(g,0,H+.241,.27,1.783)
  for(const k of sides)foil(g,0,H+.351,.27,1.43,k*1.086)
  const a=kind==='palos'||kind==='campanillas'
  if(a)for(const k of sides)finial(g,k*1.883,10.453,.212,1.392)
  for(const [y,h,d] of [[10.22,.219,.529],[10.514,.262,.731],[11.882,.139,.74]])
    g.box(0,y,.226,10.747,h,d,trim)
  for(let i=-6;i<=6;i++){
    annulus(g,i*.789,11.194,.502,.392,.173,stone)
    g.box(i*.789,11.194,.537,.059,.842,.118,trim)
    if(i%2===0)g.cyl(i*.789,9.902,.371,.238,.079,.58,stone,8)
  }
}

export function portalCarving(f,kind,r){
  const W=kind==='asuncion'
  for(const k of sides){
    const face=(kind==='principe'&&k>0||kind==='concepcion'&&k<0)?placed(f,0,1.534,0,0):f
    for(const u of [7.713,8.504,9.288]){
      const x=k*u,z=u===8.504?2.948:2.72
      face.box(x,8.831,z-.34,.736,17.676,.829,flank)
      for(const j of sides){
        face.cyl(x+j*.337,8.814,z+.112,.082,.082,17.627,trim,8)
        face.cyl(x+j*.213,8.814,z+.19,.039,.039,17.627,stone,8)
      }
      for(const y of [.71,1.117,2.906,5.55,8.516,9.11,13.12,17.296]){
        face.box(x,y,z,.758,.115,.672,stone)
        face.box(x,y+.104,z,.793,.069,.758,trim)
      }
      for(const y of [9.472,13.495]){
        face.box(x,y+1.433,z+.064,.491,2.884,.084,honey)
        arch(face,x,y+2.879,z+.154,.497,.467,.127,trim)
        for(const j of sides)face.cyl(x+j*.244,y+1.481,z+.18,.049,.049,2.955,trim,8)
        finial(face,x,y+.217,z+.152,2.381)
      }
      if(W){
        shrine(face,x,3.271,z+.186,1.63,u===8.504?2:1,false)
        shrine(face,x,6.012,z+.186,1.616,u===8.504?1:0,false)
      }else for(let j=0;j<3;j++)finial(face,x,1.362+j*2.475,z+.172,2.544)
      pinnacle(face,x,17.499,z,5.234)
    }
    face.obstacle(k*8.497,2.796,2.304,.91)
  }
  if(!W){
    for(let j=0;j<26;j++){
      const a=j*pi/13,dx=Math.sin(a),dy=Math.cos(a)
      const x=dx*(r+.455),y=28.84+dy*(r+.455)
      foil(f,x,y,.736,1.719,-a)
      foliate(f,dx*(r+2.17),28.84+dy*(r+2.17),.776,.435)
    }
  }else{
    for(const k of sides){
      f.beam(k*1.951,37.91,0,0,39.805,0,.158,stone)
      f.beam(k*1.951,37.942,.077,0,39.887,.077,.108,trim)
    }
    f.box(0,41.842,.066,.082,1.679,.084,iron)
    f.box(0,42.158,.066,.987,.079,.087,iron)
  }
}
