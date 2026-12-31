import {fountainWater} from './fountains.js'
// Chapter ranges, after Jiménez / Pérez, planta a nivel de suelo
// (RABASF AA-802_02) and the cathedral's descriptions of the additions.
import {annex,works,deck} from './annex.js'
import {spire} from '../architecture/roofs/crowns.js'
import {carve,string} from './talla.js'
import {placed} from '../core/placement.js'
import {revolve,loft,samples} from '../architecture/geometry/surfaces.js'
import {material,reliefColour} from '../architecture/materials.js'
import {stockLoft} from '../architecture/geometry/stock.js'
import {pi,sides,stone,trim,dark,wall,honey,flank,iron,oak,arc,arch} from './cutwork.js'

const face=(s,x,z,a=0)=>placed(s,x,z,a,0)
const marble=material('marble','#eadcba'), tile=material('tile','#bf8867')
const brass=material('brass','#b69554')
function cornice(f,w,y,z=0){
  string(f,w,y-.244,z+.119)
  for(const [v,h,d,c] of [[-.53,.34,.22,honey],[-.37,.085,.35,trim],[-.26,.12,.45,stone],
    [-.16,.085,.54,honey],[-.06,.124,.723,trim]])f.box(0,y+v,z,w,h,d,c)
}
function pilaster(f,x,y,z,h,w){
  f.box(x,y+h*.457,z,w,h*.914,.262,wall)
  f.box(x,y+h*.522,z+.147,w*.58,h*.682,.061,honey)
  f.box(x,y+h*.522,z+.171,w*.438,h*.67,.054,stone)
  for(const [p,v,d] of [[.055,1.24,.11],[.127,1.13,.024],[.145,1.21,.014],
    [.902,1.083,.023],[.943,1.2,.062],[.986,1.365,.029]])
    f.box(x,y+h*p,z,w*v,h*d,.323*v,stone)
  for(const k of sides)f.cyl(x+k*w*.41,y+h*.946,z+.24,.115*w,.115*w,.19,trim,10,0,pi/2)
}
function balusters(f,w,y,z=0){
  f.box(0,y+.119,z,w,.238,.45,stone)
  f.box(0,y+1.18,z,w,.158,.43,trim)
  const n=Math.round(w/.347)
  for(let i=0;i<n;i++){
    const x=w*((i+.5)/n-.5)
    f.cyl(x,y+.43,z,.135,.073,.427,stone,8)
    f.cyl(x,y+.855,z,.059,.127,.498,stone,8)
    f.cyl(x,y+.994,z,.112,.119,.142,trim,8)
  }
}
function barred(f,x,y,w,h,door=false){
  f.box(x,y,0,w,h,.106,door?oak:'#3d3c35')
  for(const k of sides){
    f.box(x+k*(w/2+.11),y,.068,.222,h+.321,.245,stone)
    f.box(x+k*(w/2+.232),y,.138,.05,h+.414,.12,trim)
    f.box(x,y+k*(h/2+.121),.091,w+.612,.249,.331,stone)
    f.box(x,y+k*(h/2+.269),.106,w+.717,.079,.417,trim)
  }
  if(door){
    for(let i=-1;i<=1;i+=2)for(let j=0;j<4;j++){
      f.box(x+i*w*.25,y+(j-1.5)*h*.238,.078,w*.43,h*.209,.069,'#422918')
      f.box(x+i*w*.25,y+(j-1.5)*h*.238,.105,w*.36,h*.178,.055,oak)
    }
    f.box(x,y,.11,.08,h,.093,iron)
  }else{
    for(let i=-4;i<=4;i++)f.box(x+i*w*.106,y,.114,.043,h,.046,iron)
    for(let i=-2;i<=2;i++)f.box(x,y+i*h*.203,.134,w,.038,.047,iron)
  }
}

function dome(s,x,z,y,r,h,coffers){
  // A closed shell gives separate inner and outer skins to the dome.
  // The meridional seams continue to the lantern curb.
  const curve=Array.from({length:17},(_,i)=>i*1.374/16)
  const section=[...curve.map(t=>[Math.cos(t),Math.sin(t)]),
    ...curve.slice().reverse().map(t=>[.962*Math.cos(t),.962*Math.sin(t)])]
  const rings=Array.from({length:48},(_,i)=>{
    const a=i*pi/24
    return section.map(([u,v])=>[u*Math.sin(a),v,u*Math.cos(a)])
  })
  const masonry=stockLoft('sevilla/cupola',rings,true)
  s.box(x,y,z,r,h,r,masonry(stone))
  for(let i=0;i<20;i++){
    const a=pi*i/10
    const u=(b,t,offset)=>[x+r*offset*Math.cos(t)*Math.sin(b),y+h*offset*Math.sin(t),z+r*offset*Math.cos(t)*Math.cos(b)]
    for(let j=0;j<8;j++){
      const t=j*1.374/8,v=(j+1)*1.374/8
      s.beam(...u(a,t,1),...u(a,v,1),r*.017,trim)
      if(coffers){
        const d=.948,b=a+pi/10
        s.beam(...u(a,t,d),...u(a,v,d),.148,trim)
        s.beam(...u(a,t,d),...u(b,t,d),.137,trim)
        s.ball(...u(a+pi/20,(t+v)/2,.955),.27,.28,.27,brass)
      }
    }
  }
  const Y=y+h*.98,t=r*.204
  s.cyl(x,Y,z,t*1.28,t*1.33,.412,trim,16)
  s.cyl(x,Y+t*.778,z,t*.904,t*.91,1.544*t,dark,8)
  for(let j=0;j<8;j++){
    const a=j*pi/4
    s.cyl(x+t*.986*Math.sin(a),Y+t*.79,z+t*.986*Math.cos(a),.11*t,.116*t,1.558*t,trim,8)
  }
  s.cyl(x,Y+t*1.563,z,t*1.27,t*1.19,.228*t,trim,16)
  s.cyl(x,Y+t*2.011,z,t*.582,t*1.109,.77*t,stone,16)
  s.ball(x,Y+t*2.344,z,t*.587,t*.336,t*.587,trim)
  s.cyl(x,Y+t*3.02,z,.054,.063,1.205*t,iron,8)
  s.box(x,Y+t*3.34,z,t*.58,.091,.089,iron)
}

// A rim of chain links stands proud of the royal shield. The sprays and
// acanthus leaves turn out from the escutcheon and curl at the tips.
function arms(f){
  carve(f,'arms',0,14.411,.104,2.415)
  f.box(0,16.662,.177,2.796,.156,.48,trim)
  f.box(0,16.448,.153,2.481,.222,.372,stone)
  for(let j=-7;j<=7;j++){
    const a=j*.199,x=1.362*Math.sin(a),y=14.377-1.626*Math.cos(a)
    f.cyl(x,y,.223,.093,.088,.119,trim,10,0,pi/2)
    if(!(j%2))carve(f,'flower',x,y,.263,.172)
  }
  for(const k of sides){
    for(let j=0;j<5;j++)carve(f,'volute',k*(1.372+.169*Math.sin(j*.78)),13.775+j*.437,.237,.478,0,k*.77)
    carve(f,'spray',k*1.171,13.308,.254,.869,0,k*.67)
    carve(f,'volute',k*.633,16.784,.208,.568,0,k*1.571)
  }
  carve(f,'flower',0,16.851,.263,.532)
}

// The bastion-like Sacristías receive the lower order of the curved apse.
// Above it the taller rectangular drum hides most of the dome from the
// Plaza Virgen de los Reyes. Architectural sculpture simplified in relief.
function chapelStage(f,w,shield){
  f.box(0,1.274,.044,w,2.551,.123,flank)
  for(const y of [2.663,10.789,11.753,18.882])cornice(f,w+.186,y,.147)
  f.box(0,11.197,.091,w+.036,.819,.24,stone)
  for(let i=0;i<Math.round(w*1.62);i++){
    const x=(i+.48)*w/Math.round(w*1.62)-w/2
    f.box(x,11.051,.225,.424,.416,.158,honey)
    f.box(x,11.051,.274,.363,.352,.091,stone)
    carve(f,'spray',x,10.873,.324,.364)
  }
  frieze(f,w,18.201,.074,.688)
  balusters(f,w+.035,18.882,.144)
  if(shield){
    arms(f)
    if(w>4){
      f.box(0,6.81,.026,.224,.551,.126,dark)
      f.box(0,6.854,.093,.104,.437,.018,'#473a2c')
      f.box(0,7.132,.113,.361,.103,.285,trim)
    }
  }
}

function orderJoint(f){
  corinthian(f,0,2.663,.094,.536,7.754)
  corinthian(f,0,11.753,.061,.522,6.32)
  f.box(0,19.52,.143,.612,1.32,.681,wall)
  urn(f,0,20.147,.142,1.197)
  carve(f,'beast',0,11.871,.267,.565)
}

// The two rounded cheeks bridge between the tangent flank wall and
// the larger apse. The order follows the curve back to the side doors.
// A single swept section for each stone bed. Subdividing the wall into
// tangent panels must not leave polygonal steps or daylight at the joints.
const apseRadius=11.578,cheekRadius=6.4,cheekAxis=9.356
// End both sweeps on the same point in plan. A shared pier covers the
// joint, including the handrail and projecting drips below it.
const seamZ=(apseRadius**2+cheekAxis**2-cheekRadius**2)/(2*cheekAxis)
const apseAngle=Math.acos(seamZ/apseRadius)
const cheekAngle=Math.acos((seamZ-cheekAxis)/cheekRadius)
function curvedOrder(s,x,z,r,start,angle,bays){
  const arcLength=angle*r
  const faceAt=t=>{
    const a=start+angle*t
    return face(s,x+r*Math.sin(a),z+r*Math.cos(a),a)
  }
  function course(y,profile,finish=stone){
    revolve(s,reliefColour(finish,'weatheredAshlar'),profile.map(([h,d])=>[y+h,r+d]),{
      x,z,angle,start,steps:Math.ceil(arcLength*3),creases:profile.slice(1,-1).map((_,j)=>j+1)})
  }
  const belt=[[-.643,-.09],[-.632,.067],[-.481,.093],[-.446,.16],[-.377,.145],
    [-.314,.278],[-.218,.311],[-.207,.37],[-.114,.408],[-.096,.511],[-.012,.51],[.04,-.076]]
  course(0,[[.04,-.01],[.078,.142],[.403,.14],[.442,.174],[.518,.171],[.561,.105],[2.25,.105],[2.261,-.03]],honey)
  for(const y of [2.663,10.789,11.753,18.882])course(y,belt)
  course(19.109,[[-.228,.279],[.035,.27],[.068,-.003]])
  course(19.965,[[-.085,.003],[-.085,.236],[-.021,.304],[.121,.305],[.165,-.142],[0,-.142]])
  const n=Math.round(arcLength/.353),m=Math.round(arcLength/.692)
  for(let i=0;i<n;i++){
    const f=faceAt((i+.5)/n)
    f.cyl(0,19.364,.088,.123,.068,.428,stone,10)
    f.cyl(0,19.633,.088,.069,.126,.146,stone,10)
    f.cyl(0,19.787,.088,.115,.069,.179,stone,10)
  }
  for(let i=0;i<m;i++){
    const f=faceAt((i+.5)/m)
    f.box(0,11.041,.097,.508,.447,.198,stone)
    carve(f,'flower',0,11.057,.207,.376)
    carve(f,'volute',0,17.913,.103,.532,0,pi/2)
    f.box(0,18.119,.045,.199,.132,.229,trim)
  }
  for(let i=0;i<=bays;i++){
    if(r===cheekRadius&&(z>0?i===bays:i===0))continue
    orderJoint(faceAt(i/bays))
  }
  for(let i=0;i<bays;i++)arms(faceAt((i+.5)/bays))
}

function eastCheek(s,k){
  const x=65.5,z=cheekAxis,r=cheekRadius,n=24,w=2*r*Math.tan(pi/(4*n))
  const side=face(s,61.75,k*(z+r),k===1?0:pi)
  s.box(61.75,9.441,k*13.143,7.5,18.882,5.226,wall)
  s.obstacle(61.75,k*13.143,7.5,5.226)
  chapelStage(side,7.5,true)
  for(const j of sides)orderJoint(face(side,j*3.326,0))
  // Trim the inner edge to the chapel wall, leaving its ambulatory clear.
  const shell=stockLoft('sevilla/rounded-cheek-'+k,[-.5,.5].map(y=>{
    const run=Array.from({length:n+1},(_,i)=>{
      const a=i*pi/(2*n)
      return [r*Math.sin(a),y,k*r*Math.cos(a)]
    })
    for(let i=n;i>=0;i--){
      const u=i*r/n
      run.push([u,y,k*(Math.sqrt(11*11-u*u)-z)])
    }
    return k===1?run:run.reverse()
  }))
  s.box(x,9.441,k*z,1,18.882,1,shell(wall))
  curvedOrder(s,x,k*z,r,k===1?0:pi-cheekAngle,cheekAngle,2)
  for(let i=0;i<n;i++){
    const a=(i+.5)*pi/(2*n),g=face(s,x+r*Math.sin(a),k*(z+r*Math.cos(a)),k===1?a:pi-a)
    g.obstacle(0,-.161,w+.043,.34)
    g.box(0,9.441,-.032,w+.011,18.882,.079,wall)
    if(i===12){
      g.box(0,6.433,.008,.152,.44,.079,'#483c34')
      g.box(0,6.679,.021,.212,.083,.133,trim)
    }
  }
}

function chapelTurret(s,x,z){
  s.box(x,25.291,z,2.482,13.758,2.486,wall)
  for(let i=0;i<4;i++){
    const f=face(s,x,z,pi*i/2)
    for(const y of [28.526,29.314,31.888,34.685])cornice(f,2.713,y,1.112)
    f.box(0,32.06,1.038,2.307,.209,.373,trim)
    corinthian(f,.934,31.683,.942,.314,2.375)
    f.box(.963,32.79,.942,.433,2.251,.437,stone)
    f.box(0,33.908,1,2.284,.287,.258,stone)
    arch(f,0,33.633,.974,1.703,.396,.338,trim,true)
    f.box(0,34.61,.92,2.42,.421,.616,wall)
  }
  // These Renaissance corner lanterns carry a closed pyramid. Follow
  // its four hips with curled stone crockets and a wrought-iron cross.
  const crown=face(s,x,z)
  spire(crown,{radius:1.749,height:3.435,y:34.61,sides:4,crockets:6})
  for(let i=0;i<4;i++){
    const f=face(crown,0,0,i*pi/2)
    for(let j=1;j<=4;j++){
      const y=34.61+j*.599,w=2.47*(1-(y-34.61)/3.435)
      f.box(0,y,w/2,w+.053,.039,.064,trim)
    }
    f.box(0,34.731,1.228,2.537,.178,.178,trim)
    f.box(0,34.842,1.195,2.49,.078,.182,stone)
    carve(f,'flower',0,34.227,1.127,.53)
  }
  s.cyl(x,39.2,z,.027,.045,1.142,iron,8)
  s.box(x,39.42,z,.541,.054,.061,iron)
}

export function royalChapel(s){
  const r=11,x=65.5,n=60,w=2*r*Math.tan(pi/(2*n))
  s.box(61.75,.052,0,7.5,.136,22,marble)
  const semi=stockLoft('sevilla/apse-floor',[-.5,.5].map(y=>
    Array.from({length:65},(_,i)=>[Math.sin(pi*i/64),y,Math.cos(pi*i/64)])))
  s.box(x,.052,0,11,.136,11,semi(marble))
  function segment(f,len,h){
    f.box(0,h/2,0,len+.038,h,1.145,wall)
    f.obstacle(0,0,len+.038,1.145)
    for(const y of [3,11,18.735])f.box(0,y,-.647,len+.05,.227,.462,trim)
  }
  for(let i=0;i<n;i++){
    const a=(i+.5)*pi/n
    const f=face(s,x+r*Math.sin(a),r*Math.cos(a),a)
    segment(f,w,18.882)
    if(i%12===5)for(const k of sides)f.cyl(k*.72,9.3,-.631,.289,.324,18.56,stone,12)
  }
  curvedOrder(s,x,0,apseRadius,apseAngle,pi-2*apseAngle,3)

  // The upper square is recessed behind the curving lookout. The cap
  // runs into its east face. The turrets stand on the side sacristies.
  const front=71.38,mid=(58+front)/2,span=front-58
  for(const k of sides){
    segment(face(s,61.75,k*r,k===1?0:pi),7.5,18.882)
    eastCheek(s,k)
    s.box(mid,25.152,k*9.906,span,12.731,1.534,wall)
    const high=face(s,mid,k*10.673,k===1?0:pi)
    for(const y of [26.785,27.254,31.593])cornice(high,span,y)
    balusters(high,span,31.593)
    frieze(high,span,30.786,.036)
    chapelTurret(s,front-1.498,k*9.446)
    const cheek=face(s,front,k*8.513,pi/2)
    cheek.box(0,23.006,-1.219,2.375,8.332,3.669,wall)
    for(const y of [26.77,27.275])cornice(cheek,2.418,y,.529)
    corinthian(cheek,0,19.122,.677,.738,6.929)
    const junction=x+Math.sin(apseAngle)*apseRadius
    s.box(junction-.251,9.432,k*seamZ,.547,18.872,.612,wall)
    s.box(junction-.546,19.118,k*seamZ,1.104,.538,.615,stone)
  }
  s.box(front-.279,26.436,0,.558,10.196,19.614,wall)
  for(const k of sides)s.box(front-.279,19.252,k*8.731,.558,4.204,2.152,wall)
  const upper=face(s,front,0,pi/2)
  for(const y of [26.785,27.254,31.593])cornice(upper,19.771,y)
  balusters(upper,19.771,31.593)
  frieze(upper,19.771,30.786,.036)
  for(let i=-4;i<=4;i++)urn(upper,i*1.911,32.808,0,i%2?.814:1.12)

  // Low ribbed half-dome behind the stone balustrade. Each ray runs
  // continuously over the curved roof and dies into the same ledge.
  const a=.5*pi
  const profile=Array.from({length:17},(_,i)=>{
    const t=i*a/16
    return [18.843+5.718*Math.sin(t),10.797*Math.cos(t)+.004]
  })
  // The projecting cap clears the circular drum. A soffit over the
  // whole semicircle would bisect the open cupola below the lantern.
  // Trim the curved cap to the east wall. Extending a full revolution
  // to the dome axis would slice the inner lantern in two.
  const lip=front-.62-x
  const cap=samples(23,t=>{
    const b=t*Math.acos(lip/10.797),r=10.797*Math.cos(b),a=Math.asin(Math.min(1,lip/r))
    return samples(49,q=>[x+r*Math.sin(a+(pi-2*a)*q),18.843+5.718*Math.sin(b),r*Math.cos(a+(pi-2*a)*q)])
  })
  loft(s,material('weatheredAshlar','#cbb291'),cap,{closed:false})
  for(let j=0;j<=28;j++){
    const g=face(s,x,0,j*pi/28)
    for(let k=1;k<profile.length;k++){
      const [y,r]=profile[k-1],[Y,R]=profile[k]
      if(x+Math.sin(j*pi/28)*r<front-.5)break
      g.beam(0,y,r,0,Y,R,.113,stone)
    }
  }
  for(const k of sides)s.box(mid,18.789,k*9.981,span,.23,1.972,stone)
  const rings=Array.from({length:96},(_,j)=>{
    const a=j*pi/48,c=Math.cos(a),b=Math.sin(a)
    const outer=Math.min(10.133/Math.abs(c),span*.5/Math.abs(b))
    return [[6.136,-.5],[outer,-.5],[outer,.5],[6.136,.5]].map(([d,y])=>[b*d/22,y,c*d/22])
  })
  s.box(mid,24.56,0,22,1,22,stockLoft('sevilla/pendentives',rings,true)(stone))
  dome(s,mid,0,25.035,6.529,9.172,true)
}

// A single engaged order carries the upper frieze. The grooves in each
// pilaster continue up to the undercut leaf, below the little rosettes.
function corinthian(f,x,y,z,w,h){
  const u=w*.5
  f.box(x,y+h/2,z,w,h,.34,stone)
  for(const k of sides)f.box(x+k*u*.955,y+h/2,z+.175,w*.065,h,.061,trim)
  for(const [v,r,d] of [[0,1.27,.22],[.224,1.21,.09],[.314,1.1,.12],
    [h-1.12,1.075,.117],[h-.947,1.12,.069],[h-.24,1.18,.076],[h-.139,1.36,.139]])
    f.box(x,y+v+d/2,z,w*r,d,r*.434,trim)
  for(const k of sides){
    f.cyl(x+k*.566*w,y+h-.236,z+.244,w*.136,w*.123,.171,stone,10,0,pi/2)
    f.cyl(x+k*.566*w,y+h-.236,z+.338,w*.074,w*.088,.065,trim,10,0,pi/2)
    f.beam(x+k*.38*w,y+h-.629,z+.205,x+k*.6*w,y+h-.23,z+.287,.098,trim)
  }
  for(const k of sides){
    carve(f,'volute',x+k*w*.547,y+h-.232,z+.382,w*.287,0,k*.68)
    carve(f,'spray',x+k*w*.326,y+h-.804,z+.204,w*.51,0,-k*.166)
    f.cyl(x+k*w*.189,y+h*.464,z+.145,.048,.045,h*.779,trim,8)
  }
  carve(f,'spray',x,y+h-.863,z+.208,w*.867)
  carve(f,'flower',x,y+h-.16,z+.32,w*.267)
}

function urn(f,x,y,z,h){
  for(const [a,b,r,t] of [[0,.092,.149,.149],[.092,.162,.125,.094],[.162,.31,.11,.145],
    [.31,.435,.145,.131],[.435,.584,.131,.071],[.584,.749,.071,.054],
    [.749,.794,.11,.11],[.794,1,.093,.012]])
    f.cyl(x,y+(a+b)*h*.5,z,h*t,h*r,(b-a)*h,stone,12)
  for(const v of [.165,.36,.721])f.cyl(x,y+h*v,z,h*(v===.721?.077:.151),h*(v===.721?.079:.159),.039*h,trim,12)
}

function festoon(f,x,y,z,r){
  const pt=t=>[x+r*Math.sin(t),y-.71*r*Math.cos(t),z+.126*Math.cos(t)]
  for(let i=0;i<12;i++){
    const a=(i/12-.5)*pi,b=a+pi/12
    f.beam(...pt(a),...pt(b),.126,stone)
    f.ball(...pt((a+b)/2),.104,.134,.132,trim)
  }
  for(const k of sides)f.ball(x+k*r,y,z,.108,.181,.136,stone)
}
function portrait(f,x,y,z,r){
  f.cyl(x,y,z,r,r,.146,trim,24,0,pi/2)
  f.cyl(x,y,z+.061,r*.922,r*.945,.117,honey,24,0,pi/2)
  carve(f,'bust',x,y,z+.145,r)
  for(let i=0;i<16;i++){
    const a=i*pi/8
    f.ball(x+r*.941*Math.sin(a),y+r*.941*Math.cos(a),z+.096,.038,.041,.054,trim)
  }
}

function frieze(f,w,y,z,step=.481){
  const n=Math.round(w/step)
  for(let i=0;i<n;i++){
    const x=((i+.5)/n-.5)*w
    f.box(x,y,z,w*.693/n,.262,.259,stone,0,pi/4)
    carve(f,step>.61?'volute':'flower',x,y,z+.124,step*.58)
    f.box(x,y+.349,z+.062,.163,.125,.215,trim)
  }
}

function pediment(f,x,y,w,z){
  arc(f,x,y,z,w,w*.173,.207,stone,true)
  arc(f,x,y,z+.097,w*.835,w*.096,.104,honey,true)
  arch(f,x,y,z+.194,w,w*.185,.254,trim,true)
  f.box(x,y-.035,z,w+.13,.136,.34,trim)
}

// South face, from the east end back towards the sacristy. Set out
// projecting iron boxes independently of the recessed casement frame.
function cagedWindow(f,w){
  const y=9.796,h=2.722
  barred(f,0,y,w,h)
  pediment(f,0,11.644,w+.56,.135)
  const W=w+.582
  for(const [high,d] of [[-1.47,.044],[-1.369,.029],[.914,.014],[1.021,.022],[1.46,.051]]){
    f.box(0,y+high,.553,W,d,.042,iron)
    for(const k of sides)f.box(k*W/2,y+high,.297,.036,d,.513,iron)
  }
  for(let i=0;i<=14;i++){
    const x=(i/14-.5)*W
    f.cyl(x,y,.553,.018,.018,2.94,iron,6)
    for(const d of [-1.286,.799,1.33])f.ball(x,y+d,.553,.031,.057,.031,iron)
    if(i%3===0){
      f.beam(x,y-1.45,.54,x,y-1.974,.078,.052,iron)
      f.ball(x,y-1.972,.116,.074,.095,.066,iron)
    }
  }
  for(const k of sides)for(const z of [.291,.418])f.box(k*W/2,y,z,.04,2.928,.04,iron)
}

function chapterFace(f,w,n,side){
  const widths=side==='south'?[1,1,1,1,1.48,1,1,1,1,1]:Array(n).fill(1)
  const unit=w/widths.reduce((a,b)=>a+b,0)
  f.box(0,1.949,.015,w,3.898,.116,flank)
  for(const y of [1.19,4.116,13.642,14.94])cornice(f,w+.035,y)
  frieze(f,w,14.023,.042)
  if(side==='west')balusters(face(f,1.5,0),w-3,14.94)
  else balusters(f,w,14.94)
  let x=-w/2
  for(let i=0;i<=n;i++){
    const a=face(f,x,0)
    a.box(0,2.097,.092,1.058,3.61,.435,wall)
    a.box(0,.423,.09,1.259,.846,.576,stone)
    cornice(a,1.231,4.116,.21)
    corinthian(a,0,4.116,.071,.816,9.228)
    a.box(0,13.896,.135,1.243,.933,.382,stone)
    cornice(a,1.541,14.94,.234)
    a.box(0,15.577,.08,.827,1.37,.641,wall)
    a.box(0,16.23,.08,.933,.131,.756,trim)
    urn(a,0,16.295,.08,2.375)
    if(i===n)break
    const bay=widths[i]*unit,g=face(f,x+bay*.5,0)
    for(let j=0;j<7;j++){
      const u=(j-3)*bay*.111
      if(side==='west'&&!i&&u<.694)continue
      g.cyl(u,16.412,0,.07,.111,.293,trim,8)
      g.ball(u,16.57,0,.095,.134,.095,stone)
    }
    if(side==='south'){
      if(i>=6)cagedWindow(g,bay*.414)
      if(i===3)barred(g,0,11.342,1.041,1.813)
      if(i===2)g.box(0,9.655,.019,.125,.578,.076,dark)
      if(i===4){
        portrait(g,0,11.28,.098,.753)
        for(const k of sides)festoon(g,k*1.473,11.744,.139,.807)
      }
      if(i===0||i===2||i===5)portrait(g,0,11.617,.127,.434)
    }else if(side==='east'){
      if(i===1||i===2){
        for(const [r,z,c] of [[1.336,.065,trim],[1.217,.097,stone],[1.121,.127,dark],[.996,.147,'#554b40']])
          g.cyl(0,10.777,z,r,r,.133,c,32,0,pi/2)
        for(const k of [-1,0,1]){
          g.box(k*.545,10.777,.254,.042,k?1.67:2,.053,iron)
          g.box(0,10.777+k*.545,.254,k?1.67:2,.042,.053,iron)
        }
      }else if(i>=4){
        for(const y of [5.951,10.063]){
          barred(g,0,y,1.451,1.925)
          pediment(g,0,y+1.315,2.177,.123)
        }
      }else {
        g.box(.756,6.911,.066,.223,.804,.166,dark)
        if(i===3)barred(g,1.007,11.105,.61,.923)
      }
    }else if(side==='return'){
      if(i===0)barred(g,0,10.87,.887,1.103)
    }else if(side==='corner'){
      portrait(g,0,11.49,.083,.487)
      g.beam(0,10.11,0,0,10.61,1.146,.114,honey)
    }else if(i===0){
      barred(g,0,10.175,1.723,3.514)
      arc(g,0,11.924,.064,1.738,.872,.132,dark,true)
      arch(g,0,11.924,.125,1.932,.988,.199,trim,true)
    }else if(i===2||i===4)portrait(g,0,11.493,.09,.483)
    x+=bay
  }
}

// Low stepped lantern drums screen the foot of each dome.
function drum(s,x,z,w,d,top,r){
  deck(s,x,z,w/2,d/2,r,top+.167,.41)
  for(const k of sides)for(const [yaw,span,edge] of [[0,w,d],[pi/2,d,w]]){
    const f=face(s,x+k*edge*.5*Math.sin(yaw),z+k*edge*.5*Math.cos(yaw),yaw+(k===1?0:pi))
    f.box(0,(top+14.87)/2,-.172,span,top-14.87,.344,wall)
    cornice(f,span,top)
    frieze(f,span,top-.907,.067,.713)
    for(let i=-2;i<=2;i++){
      const a=face(f,i*span*.25,.133)
      a.box(0,(top+14.9)/2,0,1.286,top-14.9,.737,flank)
      cornice(a,1.618,top,.196)
      urn(a,0,top,.043,2.42)
    }
  }
}

export function dependencies(s){
  annex(s)
  mariscal(s)
  const corner=stockLoft('sevilla/chamfer',[-.5,.5].map(y=>[[-.5,y,-.5],[.5,y,-.5],[-.5,y,.5]]))
  s.box(65.25,7.4675,65.25,3.5,14.935,3.5,corner(wall))
  s.obstacle(65.25,65.25,4.956,.11,pi/4)
  chapterFace(face(s,41.75,67),43.5,10,'south')
  chapterFace(face(s,67,46.75,pi/2),33.5,7,'east')
  chapterFace(face(s,62.5,30,pi),9,2,'return')
  chapterFace(face(s,65.25,65.25,pi/4),Math.SQRT2*3.5,1,'corner')
  chapterFace(face(s,20,52.5,-pi/2),29,6,'west')
  for(const [x,z,r,h,top] of [[33,54.5,9.58,5.697,19.625],[55.5,58,6.86,3.166,18.893]]){
    drum(s,x,z,r*2.14,r*2.14,top,r)
    dome(s,x,z,top+.156,r,h,false)
  }
  // Work on the southwest offices stalled before Luque's 1928
  // completion. Infer a low, unfinished range on the early footprint.
  works(s)
  function office(f,w,n,open=false){
    const bay=w/n
    if(open){
      cornice(f,w,6.87)
      for(const [x,len] of [[-6.25,14.5],[9.25,8.5]])cornice(face(f,x,0),len,1.38)
    }else for(const y of [1.38,6.87])cornice(f,w,y)
    for(let i=0;i<n;i++){
      const x=(i+.5)*bay-w/2
      pilaster(f,x-bay/2,1.37,.128,4.816,.54)
      const door=i===Math.floor(n/2)
      if(!open||!door)barred(f,x,door?2.046:3.573,bay*.461,door?4:2.682,door)
      f.box(x,7.82,-.28,bay-.044,.192,.61,tile)
    }
  }
  office(face(s,-22.5,65),43,9)
  office(face(s,-49,49.5,-pi/2),23,5)
  office(face(s,-1,51.5,pi/2),27,6,true)
  office(face(s,-46.5,61),5,1)
  office(face(s,-44,63,-pi/2),4,1)
}

// The pilasters and iron screens close the two side yards while the
// processional route is left open. Brass collars interrupt wrought rails.
function reja(f,posts,gap,y){
  for(const [i,x] of posts.entries()){
    const w=gap.includes(x)?.687:.564
    f.obstacle(x,0,w+.146,w+.145)
    f.box(x,y*.493,0,w,y,w,wall)
    f.box(x,y*.211,0,w+.147,y*.426,w+.147,flank)
    for(const k of sides)f.box(x,y*.712,k*w*.5,w*.63,y*.389,.042,honey)
    for(const t of [.087,.394,.438,.948,1]){
      f.box(x,y*t,0,w+.202,.121,w+.205,stone)
      f.box(x,y*t+.066,0,w+.263,.052,w+.262,trim)
    }
    for(const [v,w,h] of [[.151,.333,.092],[.219,.229,.066],[.285,.174,.075],[.354,.244,.062]])
      f.cyl(x,y+v,0,w,w,h,stone,16)
    f.ball(x,y+.539,0,.212,.238,.212,flank)
    f.cyl(x,y+.769,0,.107,.196,.116,stone,16)
    f.ball(x,y+.873,0,.126,.136,.126,trim)
    for(const k of sides){
      carve(f,'flower',x,y*.828,k*(w*.5+.016),.232,k<0?pi:0)
      f.box(x,y*.604,k*(w*.5+.019),w*.557,.056,.108,trim)
    }
    if(!i||x===gap[1])continue
    const l=posts[i-1],width=x-l-.5
    f.obstacle((l+x)/2,0,width,.105)
    f.box((l+x)/2,.139,0,width,.317,.493,wall)
    for(const v of [.35,1.464,y-.133])f.box((x+l)/2,v,0,width,.067,.093,iron)
    const count=Math.floor(width/.156)
    for(let j=1;j<count;j++){
      const u=l+.25+j*width/count
      f.cyl(u,y*.5+.149,0,.017,.018,y-.298,iron,8)
      for(const v of [.414,1.417,1.511,y-.293])f.cyl(u,v,0,.039,.039,.066,iron,8)
      if(j%2===1)carve(f,'spear',u,y-.169,0,.504)
      else f.cyl(u,y+.014,0,.001,.044,.111,iron,6)
    }
  }
}
export function screens(s){
  reja(face(s,0,61.8),[-1,3.251,7.652,13.348,16.775,20],[7.652,13.348],3.719)
  reja(face(s,68.898,0,pi/2),[15.678,18.235,20.86,25.741,29.541,33.11,37.19],[20.86,25.741],2.986)
  reja(face(s,68.898,0,-pi/2),[15.678,18.235,20.86,25.741,30.283],[20.86,25.741],2.986)
}

// The cabildo patio in Almagro's AA-802_46 section. Recessed paired
// shutters, medallions and a tiled floor surround the red marble cup.
function patioBay(g,w,portal,bust){
  const reveal=material('weatheredAshlar','#9f845f')
  for(const [y,h,d,c] of [[1.277,2.381,.12,wall],[3.774,2.335,.1,flank],[6.109,1.377,.152,wall]]){
    if(portal&&y<4)continue
    g.box(0,y,.037,w-.62,h,d,c)
    for(const k of sides){
      g.box(k*(w/2-.409),y,.132,.142,h,.118,stone)
      g.box(0,y+k*(h*.5-.074),.124,w-.699,.157,.125,stone)
    }
  }
  if(portal){
    pediment(g,0,4.702,w-.43,.224)
    for(const k of sides)corinthian(g,k*1.595,.164,.234,.365,4.489)
  }else{
    const w1=Math.min(1.196,w*.315)
    for(const y of [1.274,3.756]){
      g.box(0,y,.076,w1*1.64,1.682,.151,reveal)
      for(const k of sides){
        g.box(k*w1*.764,y,.154,.091,1.613,.063,trim)
        g.box(0,y+k*.753,.165,w1*1.604,.109,.143,honey)
        g.box(0,y+k*.664,.155,w1*1.386,.08,.082,stone)
      }
      if(y>3&&bust){
        portrait(g,0,y,.183,.567)
        for(const k of sides)carve(g,'spray',k*.647,y-.516,.187,.469,0,k*.755)
      }else{
        g.box(0,y,.17,w1*1.334,1.238,.091,wall)
        for(const k of sides){
          g.box(0,y+k*.464,.224,w1*1.142,.037,.058,trim)
          g.box(k*w1*.563,y,.224,.037,.942,.058,trim)
        }
        if(y>3)carve(g,'arms',0,y-.11,.26,.587)
        else{
          for(const k of sides)carve(g,'volute',k*.312,y,.236,.42,0,k*pi/2)
          carve(g,'flower',0,y,.235,.424)
        }
      }
    }
    pediment(g,0,4.691,w*.635,.094)
  }
  // Closed timber shutters above the paired stone tablets.
  g.box(0,6.378,.123,1.488,1.94,.283,stone)
  g.box(0,6.378,.267,1.299,1.744,.087,oak)
  for(const k of sides){
    for(const i of [-1,0,1]){
      g.box(k*.313,6.378+i*.539,.32,.538,.511,.081,'#8a5834')
      g.box(k*.313,6.378+i*.539,.364,.409,.394,.021,oak)
    }
    g.box(0,6.378+k*.914,.182,1.648,.122,.46,trim)
    for(const j of sides)g.box(k*.471,6.378+j*.693,.387,.332,.041,.052,iron)
  }
  for(const h of [4.992,7.676])g.box(0,h,.103,w,.135,.423,trim)
}

function mariscal(s){
  const center=face(s,61.5,40.5)
  center.box(0,.063,0,7,.114,19,flank)
  const clay=material('tile','#b87553'),slate=material('ashlar','#88837b')
  for(let i=-6;i<=6;i++)for(let j=-17;j<=17;j++){
    center.box(i*7/13,.119,j*19/35,.53,.031,.534,(i+j)%2?slate:clay)
  }
  function elevation(f,ends,door=-1){
    const w=ends.at(-1)
    for(let i=0;i<ends.length;i++){
      const x=ends[i]
      const p=face(f,x,0)
      corinthian(p,0,.151,.144,.475,4.886)
      p.box(0,6.456,.056,.481,2.715,.535,flank)
      for(const y of [.347,2.518,5.086,7.711])p.box(0,y,.146,.711,.213,.64,trim)
      if(i===ends.length-1)break
      const span=ends[i+1]-x,u=x+span/2
      const g=face(f,u,0)
      patioBay(g,span,i===door,i%2)
      const upper=face(g,0,.04)
      upper.box(0,11.423,.038,span,6.942,.112,wall)
      barred(upper,0,10.758,1.285,2.642)
      pediment(upper,0,12.376,1.969,.12)
      frieze(upper,span,8.186,.089,.425)
      corinthian(upper,-span*.5,8.634,.148,.458,5.919)
    }
    for(const y of [7.96,8.668,14.888])cornice(face(f,w/2,0),w,y,.12)
  }
  elevation(face(s,58,31),[0,3.5,7])
  elevation(face(s,65,50,pi),[0,3.5,7])
  elevation(face(s,65,31,-pi/2),[0,3.8,7.6,11.4,15.2,19])
  elevation(face(s,58,50,pi/2),[0,4.25,9.75,14.375,19],1)
  const red=reliefColour('#a35f4d','marble'),pale=reliefColour('#dbbfa3','marble')
  revolve(center,pale,[[.128,1.705],[.187,1.705],[.226,1.668],[.226,1.485],[.268,1.451],
    [.268,.532],[.334,.47]],{steps:72,caps:true,creases:[1,2,3,4,5]})
  revolve(center,red,[[.258,.531],[.325,.537],[.371,.483],[.379,.413],[.437,.421],
    [.471,.313],[.596,.246],[.652,.28],[.686,.381],[.759,.437],[.81,.627],[.911,.829],
    [.981,.879],[1.017,.928],[1.081,.941],[1.126,.891],[1.121,.798],[1.073,.761],[.932,.632],
    [.87,.112]],{steps:96,creases:[1,3,5,7,9,12,13,14,16,17],radius:(r,a,y)=>r+(y>.712?.027:.008)*Math.cos(16*a)})
  revolve(center,pale,[[.86,.19],[1.11,.176],[1.146,.216],[1.199,.171],[1.231,.122],
    [1.465,.073],[1.531,.156],[1.56,.131],[1.655,.054]],{steps:32,caps:true})
  center.ball(0,1.687,0,.081,.096,.081,brass)
  for(let j=0;j<4;j++){
    const spout=face(center,0,0,j*pi/2)
    spout.cyl(0,1.584,.136,.029,.037,.161,brass,12,0,pi/2)
  }
  center.obstacle(0,0,1.743,1.743)
  fountainWater(center,false)
}
