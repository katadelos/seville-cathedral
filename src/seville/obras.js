// Southwest pavilion. AA-802_04 places an open court against the
// church, with cross-vaulted storerooms on a grid. The restoration
// of 1913–17 addressed decayed plinth stone. Luque's final cornice,
// balustrade and pinnacles belong to the following decade.
import {placed} from '../core/placement.js'
import {material,reliefColour} from '../architecture/materials.js'
import {patch,repeatRelief} from '../architecture/nearby.js'
import {samples,revolve} from '../architecture/geometry/surfaces.js'
import {carving} from '../architecture/ornament/relief.js'
import {carve} from './talla.js'
import {sides,pi,arch,arc,cut,annulus,spandrel} from './cutwork.js'

const loop={loop:true,steps:5}
const tau=2*pi,{cos,sin,abs,sqrt}=Math
const loc=(s,x,z,a=0)=>placed(s,x,z,a,0)
const ash=c=>material('weatheredAshlar',c),wood=c=>material('wood',c)
const lime=material('render','#e4cc9e'),wash=material('render','#e9dbbf'),ochre=material('render','#bb8b50')
const dark=ash('#967552'),stone=ash('#c2a57c'),trim=ash('#e1c89f'),brick=material('brick','#a35536')
const rail=material('iron','#3d3832'),strap=material('iron','#625546'),twine=material('paint','#b28751')
const timber=wood('#754526'),sawn=wood('#ad7845'),oak=wood('#513521'),pitch=wood('#3d3025')
const tiles=material('tile','#bb7e5a'),sheet=material('lead','#70675c'),pitchBlack=material('paint','#201d19')
const lye=material('marble','#e6d6bf')
const X=[-48,-43,-39.5,-35.5,-31,-26.4,-21.5,-15.9,-11.3,-6.66,-2]
const Z=[38.6,42.86,47.1,51.4,55.6,59.8,64]
const spring=3.265,rise=2.086,roof=5.643,skin=.78

function pier(f,i){
  const body=i%4===2?brick:i%3?lime:wash
  f.box(0,2.96,0,skin,5.56,skin,body)
  for(const [v,w,h,c] of [[.213,1.044,.192,stone],[.347,.977,.093,trim],[.622,.927,.469,stone],
    [.887,.958,.089,trim],[.954,.862,.075,dark],[3.006,.836,.116,stone],[3.112,.895,.108,trim],
    [3.188,.966,.053,dark],[3.237,1.031,.08,trim]]){
    f.box(0,v,0,w,h,w,c)
  }
  for(const a of [0,pi/2,pi,-pi/2]){
    const g=loc(f,0,0,a)
    g.box(0,1.995,.405,.535,1.99,.076,body)
    g.box(0,2.984,.441,.602,.072,.123,trim)
    g.box(0,1.018,.447,.61,.102,.093,stone)
  }
  f.obstacle(0,0,1.028,1.028)
}

// Form each quadrant on the actual spring and centre of its two
// barrel vaults. Both halves share stations along the diagonal groin.
function vault(f,w,d,unplastered){
  const draw=patch(f,86),h=rise+.074
  const shade=reliefColour(unplastered?'#b77d5d':'#eddcbe','render')
  const bed=reliefColour(unplastered?'#764735':'#c6a77a','render')
  for(const k of sides)for(const flip of [false,true]){
    const plane=(u,v)=>{
      const x=u*v,z=k*v
      return [(flip?z:x)*w/2,spring+h*sqrt(Math.max(0,1-x*x)),(flip?x:z)*d/2]
    }
    const web=(a,b)=>samples(9,t=>samples(16,j=>plane(sin((j-.5)*pi),a+(b-a)*t)))
    draw(shade,web(.0001,1))
    const corner=samples(17,t=>{
      const [x,y,z]=plane(1,sin(t*pi/2))
      return [[x,y-.031,z],[x+(flip?.043:0),y-.019,z+(flip?0:.043)]]
    })
    draw(bed,corner)
    if(unplastered){
      for(let i=1;i<11;i++)draw(bed,samples(10,t=>[i/11-.003,i/11+.003].map(v=>{
        const [x,y,z]=plane(sin((t-.5)*pi),v)
        return [x,y-.011,z]
      })))
    }
  }
}

function arcade(f,span,outer,seed){
  const w=span-skin
  spandrel(f,0,spring,0,w,rise,skin,outer?wash:lime,true)
  f.box(0,spring+rise+.113,0,w,.234,skin,outer?wash:lime)
  for(const k of sides){
    const g=loc(f,0,0,k===1?0:pi)
    arch(g,0,spring,.379,w+.121,rise+.063,.118,stone,true)
    const n=17
    for(let j=0;j<n;j++){
      const key='yard-voussoir-'+j
      cut(g,key,()=>{
        const pt=(a,r)=>[.5*cos(a*pi/n)*r,sin(a*pi/n)*r]
        return [pt(j+.018,1.06),pt(j+.982,1.06),pt(j+.982,1.166),pt(j+.018,1.166)]
      },0,spring,.426,w,rise,.129,(j+seed)%6===0?stone:trim)
    }
    if(!outer||k<0)continue
    cut(g,'yard-key',()=>[[-.34,-.5],[.34,-.5],[.5,.5],[-.5,.5]],0,5.526,.516,.328,.409,.131,stone)
    for(const t of sides){
      annulus(g,t*w*.414,5.146,.418,.199,.088,dark)
      g.cyl(t*w*.414,5.146,.424,.164,.164,.081,ochre,18,0,pi/2)
      carve(g,'flower',t*w*.414,5.146,.463,.259)
    }
  }
}

// The gallery roof is the pre-existing, lower terrace. A small coping
// protects the brick vaults. The outer enclosure remains higher.
function coping(f,w){
  for(const [v,h,d,c] of [[5.68,.132,.973,stone],[5.776,.071,1.091,trim],
    [5.865,.138,1.158,dark],[5.991,.126,1.233,trim],[6.211,.366,.659,brick]]){
    f.box(0,v,0,w,h,d,c)
  }
  const n=Math.round(w/.584)
  for(let i=0;i<n;i++)f.box(w*((i+.5)/n-.5),6.43,0,w/n-.011,.113,.733,tiles)
  for(let j=0;j<3;j++){
    const x=(j-1)*w*.307
    f.box(x,5.918,.714,.248,.121,.612,stone)
    for(const k of sides)f.box(x+k*.097,5.987,.71,.051,.094,.629,trim)
  }
}

function arcadeGrid(s){
  const piers=new Map(),arches=new Map(),types=new Map()
  for(let i=0;i<X.length-1;i++)for(let j=0;j<Z.length-1;j++){
    if(j<3&&i>=4&&i<7||i===1&&j<2||!i&&j===5)continue
    const w=X[i+1]-X[i],d=Z[j+1]-Z[j],x=X[i]+w/2,z=Z[j]+d/2
    const bare=(i*7+j*3)%5===1
    const id=[w-skin,d-skin,+bare].join(':')
    if(!types.has(id))types.set(id,[])
    types.get(id).push({x,z})
    s.box(x,roof,z,w,.267,d,tiles)
    for(const a of [i,i+1])for(const b of [j,j+1])piers.set(a+'/'+b,[a,b])
    function add(a,b,l,m,face){
      const key=[a,b,l,m].join('/')
      if(arches.has(key))arches.get(key).outer=false
      else arches.set(key,{a,b,l,m,face,outer:true})
    }
    add(i,j,i+1,j,pi)
    add(i,j+1,i+1,j+1,0)
    add(i,j,i,j+1,-pi/2)
    add(i+1,j,i+1,j+1,pi/2)
  }
  for(const [id,places] of types)repeatRelief(s,places,f=>vault(f,...id.split(':').map(Number)))
  for(const [i,j] of piers.values()){
    const [x,z]=[X[i],Z[j]]
    if(i===0||i===X.length-1||j===0||j===Z.length-1||i===1&&j===5){
      // Pilaster enough to receive the vault on its perimeter wall.
      s.box(x,2.897,z,skin,5.599,skin,stone)
      s.box(x,3.204,z,.958,.143,.958,trim)
      s.obstacle(x,z,.799,.799)
    }else pier(loc(s,x,z),i*3+j)
  }
  for(const {a,b,l,m,face,outer} of arches.values()){
    const w=X[l]-X[a]+Z[m]-Z[b]
    const x=(X[l]+X[a])/2,z=(Z[b]+Z[m])/2
    const court=outer&&x>-47&&x<-3&&z>39&&z<59.8
    arcade(loc(s,x,z,face),w,court,a+b)
  }
  for(const [x,z,a,w] of [[-23.45,51.4,pi,15.88],[-31,45,pi/2,12.8],[-15.9,45,-pi/2,12.8],
    [-41.25,47.1,pi,4.25],[-43,42.85,pi/2,8.49],[-39.5,42.85,-pi/2,8.49]])
    coping(loc(s,x,z,a),w)
}

function shutter(f,w,door=false){
  const v=door?.133:1.633,h=door?2.88:1.823,s=v+h,r=w*.32
  f.box(0,v+h/2,.014,w,h,.094,pitchBlack)
  arc(f,0,s,.018,w,r,.09,pitchBlack,true)
  arch(f,0,s,.096,w+.257,r+.126,.216,trim,true)
  for(const k of sides){
    f.box(k*(w*.5+.109),v+h*.5,.087,.222,h,.183,stone)
    f.box(k*(w*.5+.102),s,.118,.313,.096,.254,trim)
    for(const j of [0,1,2])f.box(k*w*.234,v+.246+j*(h-.492)*.5,.115,w*.427,.099,.049,oak)
  }
  const n=door?12:10
  for(let i=0;i<n;i++){
    const x=w*((i+.5)/n-.5)
    f.box(x,v+h/2,.071,w/n-.012,h-.044,.044,(i%3)?timber:oak)
    if(!door)f.cyl(x,v+h/2,.171,.018,.018,h+.136,rail,6)
  }
  for(let j=-3;j<=3;j++){
    const a=pi/2+j*pi/8
    f.beam(0,s,.091,w*.493*cos(a),s+r*sin(a),.091,.03,rail)
  }
  for(const y of [s,v])f.box(0,y,.117,w+.536,.125,.345,trim)
  if(!door){
    for(const y of [v+.27,s-.27])f.box(0,y,.179,w+.041,.04,.053,rail)
    return
  }
  for(const k of sides){
    f.beam(k*w*.447,v+.311,.118,k*.054,s-.319,.124,.077,oak)
    f.box(k*w*.408,v+.685,.145,.047,1.013,.045,rail)
    for(const y of [v+.237,s-.243]){
      f.box(k*w*.342,y,.146,w*.347,.054,.035,rail)
      for(const u of [.277,.42])f.ball(k*w*u,y,.183,.026,.026,.026,strap)
    }
    annulus(f,.104*k,1.537,.196,.068,.042,rail)
    f.ball(k*.104,1.606,.146,.037,.033,.066,strap)
  }
}

function perimeter(s){
  // Recessed doors to stores occupy the surviving blind bays.
  for(let i=1;i<X.length-1;i++){
    const x=(X[i]+X[i+1])/2
    shutter(loc(s,x,63.956,pi),1.717,i===2||i===7)
  }
  for(let j=0;j<5;j++){
    const z=(Z[j]+Z[j+1])/2
    shutter(loc(s,-47.963,z,pi/2),1.764,j===2)
  }
  for(let j=0;j<6;j++){
    const z=(Z[j]+Z[j+1])/2
    if(j!==2)shutter(loc(s,-2.031,z,-pi/2),1.758,j===4)
  }
  // The north face belongs to the medieval chapel range. The
  // unfinished work stops against its old strings and buttress stubs.
  for(const x of [-34,-22,-10]){
    for(const [y,w,h,c] of [[.512,1.667,.806,stone],[1.064,1.584,.298,trim],[3.79,1.446,5.18,stone],
      [6.57,1.584,.301,trim],[10.434,1.258,7.51,stone],[14.203,1.38,.274,trim]]){
      s.box(x,y,38.807,w,h,.568,c)
    }
    s.obstacle(x,38.84,1.682,.646)
  }
  for(const [y,h,c] of [[.472,.694,stone],[.858,.091,trim],[6.931,.206,dark],[7.131,.187,trim],[13.883,.153,dark]])
    s.box(-25,y,38.661,45.814,h,.225,c)
  for(const x of [-28,-16]){
    const g=loc(s,x,38.639),y=10.474
    g.box(0,y-1.31,0,3.714,2.624,.093,brick)
    arc(g,0,y,0,3.714,2.875,.094,brick)
    for(const [w,h,z,c] of [[4.025,3.104,.073,stone],[3.717,2.854,.158,trim]]){
      arch(g,0,y,z,w,h,.24,c)
      for(const k of sides)g.cyl(k*w/2,y-1.373,z,.105,.11,2.746,c,10)
    }
    for(const k of [-1,0,1]){
      g.box(k*1.18,9.364,.116,1.095,2.136,.094,dark)
      arc(g,k*1.18,10.43,.116,1.095,.981,.095,dark)
      arch(g,k*1.18,10.43,.194,1.131,1.044,.111,trim)
      for(const t of sides)g.cyl(k*1.18+t*.565,9.262,.196,.058,.066,2.353,trim)
    }
    for(const [u,v,r] of [[-.519,1.406,.398],[.519,1.406,.398],[0,2.012,.284]]){
      g.cyl(u,y+v,.117,r,r,.126,dark,24,0,pi/2)
      annulus(g,u,y+v,.198,r,.18,trim)
      for(let i=0;i<4;i++){
        const a=i*pi/2
        annulus(g,u+r*.499*sin(a),y+v+r*.499*cos(a),.194,.371*r,.153,stone)
      }
    }
    g.box(0,y-2.563,.144,4.393,.251,.552,trim)
  }
  // Brick partitions below the existing arches on the east walk.
  // Keep the third bay aligned to the exterior door.
  for(let j=0;j<2;j++){
    const z=(Z[j]+Z[j+1])/2
    s.box(-15.9,2.84,z,.298,5.503,Z[j+1]-Z[j],brick)
    s.obstacle(-15.9,z,.312,Z[j+1]-Z[j])
    for(const k of sides){
      const g=loc(s,-15.9+k*.162,z,k*pi/2)
      g.box(0,1.975,0,2.982,3.658,.055,wash)
      shutter(g,1.47,j===1)
    }
  }
}

function courtPaving(s){
  const terracotta=material('espiga','#ad6845')
  const limestone=material('paving','#bfa884'),grey=material('sett','#988975')
  for(const [x,z,w,d] of [[-25,49.5,46,22.98],[-22.5,62.5,41,4.992]])
    s.box(x,.049,z,w,.138,d,terracotta)
  const seed=[stone,dark,trim,ash('#ae9270'),ash('#bea580')]
  const x=-23.45,z=45,w=14.19,d=11.87
  s.box(x,.105,z,w,.031,d,grey)
  // Border courses, scuppers and hand-laid paths cut through the
  // setts. Leave a shallow channel around the flags for storm water.
  for(const k of sides){
    for(let i=0;i<16;i++){
      const u=x+((i+.5)/16-.5)*w
      s.box(u,.095,z+k*5.728,w/16-.008,.067,.42,seed[(i*7)%5])
      s.box(u,.094,z+k*5.457,w/16-.011,.056,.103,dark)
    }
    for(let j=0;j<12;j++)s.box(x+6.86*k,.094,z+(j-5.5)*.873,.364,.065,.866,seed[(j*3)%5])
  }
  for(const [u,v,l,a] of [[-23.45,49.25,14.2,0],[-18.946,45,11.78,pi/2],[-27.842,45,11.78,pi/2]]){
    const f=loc(s,u,v,a)
    for(let i=0;i<Math.ceil(l);i++){
      const step=l/Math.ceil(l)
      const t=(i+.5)*step-l/2
      if(a&&abs(t+4.25)<1.07)continue
      for(const k of sides){
        f.box(t,.105,.328*k,step-.01,.052,.648,limestone)
        f.box(t,.093,.723*k,step-.01,.076,.117,stone)
      }
    }
  }
  for(const u of [-28.71,-23.548,-17.737]){
    s.box(u,.124,50.41,.477,.016,.454,pitchBlack)
    for(let i=-3;i<=3;i++)s.box(u+.066*i,.134,50.41,.029,.016,.45,rail)
  }
}

// Temporary work. The individual fragments, gear and staging are
// inferred from the kinds of stone being repaired here.
function cask(f,x,z,tall=1){
  const h=tall*.893
  const body=[[0,.293],[.09,.311],[.346,.339],[.555,.339],[.796,.311],[.886,.293],[.886,.266],[.84,.266]]
  revolve(f,reliefColour(timber),body.map(([v,r])=>[.137+v*tall,r]),{x,z,steps:17,faceted:true})
  for(const [v,r] of [[.064,.309],[.204,.332],[.698,.332],[.844,.311]])
    f.cyl(x,.139+v*tall,z,r+.007,r+.007,.046,strap,17)
  f.cyl(x,.112+h,z,.276,.276,.025,oak,17)
  for(let i=-2;i<=2;i++)f.box(x+i*.1,.134+h,z,.093,.027,2*sqrt(.071-i*i*.01),sawn)
  f.obstacle(x,z,.68,.68)
}

function blocks(f,x,z,n,deep,h){
  for(let i=0;i<n;i++)for(let j=0;j<deep;j++){
    const q=h-((i+j)%4>1?1:0)
    const t=x+i*1.056,u=z+j*.674
    for(let k=0;k<q;k++){
      const y=.347+k*.442
      f.box(t,y,u,1.026,.408,.641,[stone,trim,ash('#b59e82')][(i+j+k)%3],.014*sin(i*14+k))
      if(k)for(const l of sides)f.box(t+l*.346,y-.219,u,.082,.031,.67,timber)
      if((i+j+k)%2===0){
        f.beam(t-.201,y-.083,u+.33,t-.046,y+.067,u+.33,.014,dark)
        f.beam(t-.202,y+.067,u+.33,t-.048,y-.083,u+.33,.014,dark)
      }
    }
  }
  f.obstacle(x+(n-1)*.528,z+(deep-1)*.337,n*1.056,.674*deep)
}

function hoist(f){
  const r=carving(f,{colour:twine,range:43})
  for(const k of sides){
    f.box(k*1.35,.221,0,.294,.21,2.235,oak)
    for(const j of sides){
      const x=k*1.35,z=j*.817
      f.beam(x,.281,z,k*1.35,3.461,-j*.105,.142,timber)
      f.beam(k*1.35,.373,j*.83,k*1.35,.377,-j*.011,.126,sawn)
      f.box(x,.362,z,.182,.094,.196,strap)
      f.beam(x,2.05,j*.31,k*.543,3.247,0,.106,sawn)
    }
    f.box(k*1.35,1.492,0,.19,.138,1.33,oak)
    for(let j=-3;j<=3;j++)r.tube(samples(10,t=>[k*1.35+.113*cos(t*tau),3.191+j*.032,.176*sin(t*tau)],true),.021,loop)
    f.obstacle(k*1.35,0,.331,2.271)
  }
  f.box(0,3.367,0,3.485,.222,.24,oak)
  for(const u of [-.281,.114,.306])f.box(u,3.365,0,.061,.256,.282,strap)
  f.box(0,3.191,0,.298,.188,.136,timber)
  for(const y of [3.011,1.778]){
    f.cyl(0,y,0,.156,.156,.132,sawn,16,0,pi/2)
    for(const k of sides){
      f.box(0,y,.08*k,.173,.427,.048,oak)
      f.ball(0,y,.117*k,.044,.047,.021,strap)
      annulus(f,0,y,.077*k,.132,.033,rail)
    }
  }
  for(const k of sides){
    r.tube([[k*.156,3.015,0],[k*.156,1.788,0]],.022)
    r.tube([[0,1.534,0],[.554*k,1.138,.241],[.554*k,.551,.244],[.554*k,.539,-.245],
      [.554*k,1.13,-.26],[0,1.534,0]],.021)
  }
  const wheel=loc(f,1.46,0,pi/2)
  wheel.cyl(0,1.632,0,.142,.142,.484,sawn,16,0,pi/2)
  annulus(wheel,0,1.632,.296,.468,.057,oak)
  annulus(wheel,0,1.632,.293,.495,.066,strap,true)
  for(let i=0;i<8;i++){
    const a=i*tau/8
    wheel.beam(0,1.632,.298,.552*cos(a),1.632+.552*sin(a),.298,.045,sawn)
  }
  wheel.cyl(0,1.632,.317,.092,.092,.099,strap,10,0,pi/2)
  wheel.cyl(.468,1.632,.446,.037,.037,.31,oak,10,0,pi/2)
  f.obstacle(1.878,0,.914,1.103)
  r.tube([[.107,3.112,0],[1.194,2.951,.098],[1.507,1.654,.147]],.02)
  r.tint(rail).tube([[0,1.666,0],[0,1.537,0],[-.052,1.483,0],[-.018,1.436,0],[.051,1.457,0],[.064,1.537,0]],.026)
  f.box(0,.826,0,1.375,.536,.457,trim)
  for(const [y,h,w] of [[.612,.079,.488],[.703,.062,.522],[1.064,.089,.527]])f.box(0,y,0,1.407,h,w,stone)
  for(const k of sides)carve(f,'flower',k*.286,.884,.221,.264)
  f.obstacle(0,0,1.45,.61)
}

function bench(f,sculpture){
  for(const k of sides){
    f.box(k*.824,.883,0,.132,.112,1.117,timber)
    for(const j of sides)f.beam(k*.824,.182,j*.484,k*.824,.896,j*.188,.112,oak)
    f.box(k*.824,.474,0,.083,.099,.85,sawn)
  }
  f.box(0,.396,.019,1.851,.133,.119,timber)
  for(let j=-2;j<=2;j++)f.box(0,.987,j*.213,2.514,.095,.207,j%2?timber:sawn)
  f.obstacle(0,0,2.54,1.09)
  if(sculpture){
    f.box(-.48,1.191,.032,1.067,.309,.895,trim)
    carve(f,'boss',-.498,1.361,.036,.393,0,0)
    for(let i=0;i<5;i++){
      const x=.291+i*.156
      f.cyl(x,1.071,-.093,.02,.032,.416,rail,8,0,pi/2)
      f.cyl(x,1.071,.164,.041,.036,.141,oak,8,0,pi/2)
      f.box(x,1.061,-.321,.054,.021,.052,strap)
    }
    f.cyl(.696,1.237,-.388,.182,.113,.403,oak,14)
    f.cyl(.696,1.562,-.388,.031,.051,.268,sawn,10)
  }else{
    f.box(.276,1.052,0,1.535,.027,.896,material('paint','#ecdcac'))
    const chalk=carving(f,{y:1.072,colour:dark,ceiling:true,range:22})
    for(const r of [.19,.359,.403])chalk.tube(samples(40,t=>[.276+r*cos(t*tau),r*sin(t*tau),0],true),.005,loop)
    for(let i=0;i<6;i++){
      const a=i*tau/6
      chalk.tube(samples(16,t=>[.276+.253*cos(a)+.105*cos(t*tau),.253*sin(a)+.105*sin(t*tau),0],true),.004,loop)
    }
    f.beam(-.494,1.079,.314,-.794,1.079,-.224,.031,rail)
    f.beam(-.494,1.079,.314,-.345,1.079,-.32,.031,rail)
    f.cyl(-.494,1.101,.314,.051,.054,.049,strap,9)
    f.cyl(-1.046,1.09,.02,.075,.075,.922,lye,14,0,pi/2)
  }
}

function stage(f){
  // Uprights and diagonal bracing on individual timber sole plates.
  // The staggered platforms leave one open bay for the ladder.
  for(let i=-1;i<=1;i++)for(const j of sides){
    const x=i*2.531,z=j*.606,h=7.884+.24*sin(i*8.62+3*j)
    f.box(x,.171,z,.376,.109,.535,oak)
    f.cyl(x,h/2+.186,z,.053,.082,h,timber,9)
    f.obstacle(x,z,.361,.531)
    for(const y of [.399,2.296,4.543,6.866]){
      f.box(x,y,z,.159,.149,.173,twine)
      if(j===1)f.box(x,y-.05,0,.147,.134,1.687,sawn)
    }
  }
  for(const y of [2.296,4.543,6.866]){
    for(let i=-2;i<=2;i++)f.box(0,y+.102,i*.307,5.721,.107,.291,i%2?timber:sawn)
    for(const j of sides){
      f.box(0,y+.871,j*.616,5.211,.087,.075,timber)
      f.box(0,y-.03,j*.621,5.715,.118,.151,oak)
      if(y>2.4)f.beam(j*2.531,y-2.123,.686,0,y,.689,.068,timber)
    }
  }
  for(const k of sides)f.beam(1.334+k*.263,.146,1.86,1.334+k*.263,4.893,.673,.068,sawn)
  for(let j=0;j<15;j++)f.box(1.334,.393+j*.307,1.797-.077*j,.57,.054,.075,timber)
  f.obstacle(1.334,1.245,.629,1.27)
  const stoneDust=material('paint','#c8b688')
  for(const [x,y] of [[1.88,6.978],[-1.75,2.42]]){
    f.cyl(x,y+.186,0,.211,.154,.337,timber,12)
    f.cyl(x,y+.361,0,.227,.219,.023,strap,12)
    f.cyl(x,y+.379,0,.199,.199,.024,stoneDust,12)
  }
}

function fragments(s){
  const drums=[
    [.12,.56],[.213,.56],[.242,.49],[.29,.49],[.319,.441],[.384,.443],[.432,.379],
    [.496,.362],[.491,.318],[.599,.303],[.64,.279],[1.14,.279],[1.163,.314],[1.23,.312]
  ]
  for(const [x,z,h] of [[-25.3,40.112,1.707],[-28.7,41.815,1.008],[-29.85,41.044,.771],[-37.75,56.75,1.213]]){
    revolve(s,reliefColour(lye),drums.map(([v,r])=>[.12+(v-.12)*h,r]),{x,z,caps:true,steps:18})
    s.obstacle(x,z,1.103,1.103)
  }
  for(const [x,z,type,h] of [[-20.835,40.231,'tabernacle',1.077],[-18.582,40.121,'mary',1.315],
    [-28.306,52.96,'hip',.675],[-43.712,44.265,'mary',1.159],[-25.24,52.608,'tabernacle',.84]]){
    s.box(x,.254,z,1.436,.25,1.394,stone)
    carve(s,type,x,.319,z,h)
    s.obstacle(x,z,1.487,1.429)
  }
  // Salvaged window tracery stored against the north wall.
  const g=loc(s,-27.253,39.144)
  for(let j=0;j<3;j++){
    const x=j*1.312,r=.531
    annulus(g,x,.685,0,r,.292,trim)
    for(const k of sides)for(const t of sides)annulus(g,x+.161*k,.685+.161*t,0,.209,.196,stone)
    g.obstacle(x,0,1.149,.327)
  }
  const chalk=material('paving','#d0b389')
  for(let i=0;i<63;i++){
    const a=tau*i*.619,r=.9+.51*cos(i*3.11)
    const w=.056+.073*sin(i*2.36)**2
    s.box(-26.021+r*cos(a),.137,46.123+r*sin(a),w,w*.45,w*.453,chalk,a,.009,i*.365)
  }
}

export function workshop(s){
  courtPaving(s)
  arcadeGrid(s)
  perimeter(s)
  barrow(loc(s,-25.103,56.792,pi/2))
  canopy(loc(s,-26.589,38.929))
  for(const x of [-44.996,-33.25,-13.6,-4.33])lantern(s,x,49.25)
  for(const x of [-24.101,-13.6,-33.25])lantern(s,x,57.596)
  stage(loc(s,-30.092,45.206,pi/2))
  hoist(loc(s,-23.287,47.366,.108))
  bench(loc(s,-26.342,45.905,.122),true)
  bench(loc(s,-20.686,44.057,-pi/2),false)
  bench(loc(s,-9.45,45.527,0),true)
  fragments(s)
  for(const [x,z] of [[-28.978,46.368],[-19.485,42.255],[-25.788,44.595],
    [-33.19,54.071],[-12.823,52.554],[-4.006,50.833],[-40.514,56.57]])cask(s,x,z)
  for(const [x,z,n,d,h] of [[-36.986,57.029,4,2,3],[-30.138,53.352,2,2,4],[-17.778,54.364,3,1,2],
    [-46.729,44.215,4,2,4],[-46.234,40.953,5,1,3],[-8.096,41.176,5,1,3],[-11.981,61.857,5,2,3],
    [-20.452,56.79,3,1,3],[-25.544,41.855,2,2,2]])blocks(s,x,z,n,d,h)
  for(const [x,z] of [[-8,60.798],[-45.202,56.11],[-22.883,53.366],[-13.523,40.213]]){
    for(let j=0;j<4;j++)for(let k=0;k<4-j;k++){
      const l=3.908+.272*cos(j*3.91+k*2.61)
      s.box(x,.208+j*.184,z+(k+.5*j-1.5)*.245,l,.167,.221,j%2?oak:timber,.026*cos(k+3*j))
    }
    s.obstacle(x,z,4.17,1.022)
  }
}

function barrow(f){
  // A two-wheel yard cart. The shafts rest on the paving and the
  // retaining hoops are shrunk over the two wooden felloes.
  for(const k of sides){
    const g=loc(f,.754*k,0,k*pi/2)
    annulus(g,0,.742,0,.579,.112,timber)
    annulus(g,0,.742,0,.618,.119,rail,true)
    g.cyl(0,.742,0,.128,.128,.274,oak,16,0,pi/2)
    g.cyl(0,.742,.149,.071,.071,.058,strap,10,0,pi/2)
    for(let j=0;j<12;j++){
      const a=j*tau/12,u=cos(a),v=sin(a)
      g.beam(.076*u,.742+.076*v,0,.572*u,.742+.572*v,0,.044,sawn)
      g.ball(.571*u,.742+.571*v,.063,.014,.014,.012,rail)
    }
    f.beam(.458*k,.882,-1.243,.443*k,.164,2.629,.119,oak)
    f.beam(.441*k,.247,2.199,.441*k,.15,2.715,.071,sawn)
    for(const v of [.057,.231,.416])f.beam(.636*k,1.019+v,-1.181,.636*k,.701+v,.944,.111,timber)
    for(const z of [-1.047,.04,.756]){
      const y=1.141-z*.151
      f.box(.657*k,y,z,.101,.751,.081,sawn)
      for(const h of [-.216,.178])f.ball(.717*k,y+h,z,.021,.021,.021,strap)
    }
  }
  f.beam(-.798,.742,0,.798,.742,0,.12,rail)
  for(let j=-3;j<=3;j++)f.beam(.17*j,1.013,-1.176,.17*j,.693,.959,.158,timber)
  for(const z of [-1.115,.91])for(let j=0;j<2;j++)f.box(0,1.051+.144*j-.15*z,z,1.306,.127,.092,sawn)
  for(let j=0;j<5;j++)f.box(.22*cos(2*j),1.253-.053*j,-.802+.337*j,.529,.269,.329,stone,j*.831,.163)
  f.obstacle(0,-.106,1.822,2.431)
  f.obstacle(0,1.829,1.086,1.766)
}

function canopy(f){
  // Striped canvas stretched between a pair of lifting poles and a
  // batten fixed to the wall. Each selvage follows the sag of the cloth.
  const draw=patch(f,47)
  const ivory=reliefColour('#d3b993','render'),russet=reliefColour('#ae7049','render')
  const tie=carving(f,{colour:twine,range:39})
  const span=5.754,d=4.119
  const point=(t,u)=>[(u-.5)*span,3.981-.968*t-.228*sin(pi*t)-.134*sin(u*pi)+
    .033*sin(u*tau*12)-.053*cos(t*pi)*sin(u*tau*3),t*d]
  for(let i=0;i<12;i++){
    const c=i%2?ivory:russet
    draw(c,samples(14,t=>samples(8,u=>point(t,(u+i)/12))))
    draw(c,samples(8,u=>{
      const [x,y,z]=point(1,(u+i)/12)
      return [[x,y,z],[x,y-.142-.06*sin(u*pi),z+.042]]
    }))
  }
  for(const k of sides){
    const x=k*span*.5
    f.cyl(x,1.718,d,.059,.091,3.207,oak,10)
    f.box(x,.226,d,.296,.224,.32,dark)
    for(let j=-2;j<=2;j++)f.cyl(x,3.135+.031*j,d,.078,.078,.027,twine,10)
    tie.tube(samples(21,t=>point(t,k<0?0:1)),.023)
    tie.tube([[x,3.174,d],[x*.842,2.949,d-.023]],.021)
    f.obstacle(x,d,.331,.349)
  }
  f.beam(-span*.5,3.915,0,span*.5,3.915,0,.126,oak)
  f.beam(-span*.5,2.941,d,span*.5,2.941,d,.086,sawn)
}

function lantern(f,x,z){
  const g=carving(f,{x,z,colour:rail,range:37})
  g.tube([[0,5.599,0],[0,3.923,0]],.012)
  for(const h of [3.491,3.856])f.box(x,h,z,.287,.054,.287,rail)
  for(const k of sides)for(const j of sides)f.box(x+.119*k,3.676,z+.119*j,.029,.344,.029,rail)
  f.box(x,3.666,z,.192,.358,.192,{gas:'#ffc993'})
  f.cyl(x,3.946,z,.039,.229,.136,sheet,4,0,0,pi/4)
  f.ball(x,3.429,z,.055,.076,.055,strap)
}
