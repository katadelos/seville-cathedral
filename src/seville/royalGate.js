import {horseMesh,vertexCount,triangleCount} from '../activity/equineModel.js'
import {mouldings,repeatRelief} from '../architecture/nearby.js'
import {material,reliefColour} from '../architecture/materials.js'
import {seatedStatue,drapedStatue} from '../architecture/ornament/figureRelief.js'
import {carving,rosette} from '../architecture/ornament/relief.js'
import {arms,beastHead} from '../architecture/ornament/sculpture.js'
import {revolve,samples} from '../architecture/geometry/surfaces.js'
import {pi,sides,iron,bronze,gold,gilt,frame,strap,cartouche,crest} from './metalwork.js'

const copper=material('brass','#c18439')
const turned=[[0,.043],[.07,.043],[.08,.063],[.15,.064],[.21,.035],[.25,.035],
  [.28,.056],[.315,.055],[.35,.028],[.53,.041],[.63,.028],[.66,.058],[.72,.062],
  [.75,.035],[.8,.036],[.87,.064],[.93,.063],[.94,.043],[1,.043]]

function balusters(f,x,width,n,y,h){
  repeatRelief(f,Array.from({length:n},(_,i)=>({x:x+width*((i+.5)/n-.5),y,z:0})),p=>{
    revolve(p,iron,turned.map(([t,r])=>[t*h,r]),{steps:8})
    for(const t of [.09,.28,.695,.9])revolve(p,gold,[[-.04,.055],[0,.076],[.04,.055]]
      .map(([a,r])=>[t*h+a,r]),{steps:8})
  })
}

function cornice(f,x,y,w){
  for(const [h,d,t,c] of [[-.163,.39,.08,bronze],[-.104,.44,.038,gilt],[0,.41,.17,iron],
    [.102,.51,.04,gold],[.165,.6,.086,bronze],[.218,.61,.029,gilt]])f.box(x,y+h,0,w,t,d,c)
  repeatRelief(f,samples(Math.round(w/.345),t=>({x:x+w*(t-.5),y,z:.208})),p=>
    rosette(p,{size:.16,colour:gold,petals:6}))
}

// Jerónimo Roldán's gilded copper group. The horse uses the Oxford cart
// horse's rest mesh with a new tail, shoes, saddle furniture and bridle.
function surrender(f,y){
  const buf=Uint8Array.from(atob(horseMesh),c=>c.charCodeAt(0)).buffer
  const mm=new Int16Array(buf,0,vertexCount*3),indices=new Uint16Array(buf,vertexCount*10,triangleCount*3)
  const k=1.34,x=-.57,point=(u,v,z)=>[x+(u-2.91)*k,y+v*k,z*k]
  const points=Array.from({length:vertexCount},(_,i)=>
    point(3+mm[i*3]/4096,1+mm[i*3+1]/4096,mm[i*3+2]/4096))
  const q=mouldings(f,250),colour=reliefColour(copper)
  for(let i=0;i<indices.length;i+=3)q(colour,points[indices[i]],points[indices[i+1]],points[indices[i+2]])
  const g=carving(f,{colour:gilt}),mane=carving(f,{colour:bronze})
  for(const s of sides){
    for(const [u,z] of [[2.19,.21],[3.47,.185]])f.cyl(...point(u,.062,s*z),.091,.139,.173,bronze)
    g.tube([[3.87,2.093],[4.06,2.008],[4.228,1.723],[4.316,1.815]]
      .map(([u,v])=>point(u,v,.114*s)),.026)
    g.oval(...point(4.218,1.727,s*.12),.065,.062,.031)
    g.tube([[2.4,1.56],[2.59,1.14],[3.09,1.06],[3.32,1.5]].map(([u,v])=>point(u,v,.344*s)),.04)
    for(let i=0;i<6;i++)g.oval(...point(2.6+.091*i,1.119-.013*i,.346*s),.038,.089,.049)
  }
  for(let i=-3;i<=3;i++)mane.tube(samples(16,t=>point(1.962-.55*t+.067*Math.sin(8*t+i*.25),
    1.51-1.36*t,.036*i+.059*Math.sin(6*t))),.079,{scale:t=>1-.86*t*t})
  const king=seatedStatue(f,{x,y:y+1.557*k,z:.095,height:2.39,colour:gilt,detail:0,
    yaw:1.17,legs:[{thigh:-.58,shin:-.24},{thigh:-.51,shin:-.13}],
    hands:[[-.29,1.7,.368],[.31,1.188,.461]],look:-.15,bow:.135})
  const [u,v,d]=king.hands[0]
  f.cyl(u,v+.56,d,.011,.05,1.45,gilt)
  f.box(u,v+.14,d,.43,.064,.08,gold)
  const [a,b,c]=king.onHead([0,1.696,0])
  f.cyl(a,b,c,.176,.14,.122,gold)
  for(let i=0;i<8;i++)f.cyl(a+.152*Math.cos(i*pi/4),b+.108,c+.152*Math.sin(i*pi/4),.016,.052,.138,gilt,6)
  for(const s of sides)g.tube([king.hands[1],point(3.62,1.617,s*.24),point(4.218,1.727,s*.12)],.017)
  const axafat=drapedStatue(f,{x:2.17,y,z:.082,height:2.22,hands:[[-.21,1.62,.43],[.21,1.5,.54]],
    yaw:-1.08,bow:-.21,bend:.131,step:.19,colour:gold,detail:0})
  g.oval(...axafat.onHead([0,1.697,0]),.213,.114,.203)
  const [r,h,j]=axafat.hands[1]
  cartouche(f,r,h+.074,j,.087,.099,gilt)
  f.box(r,h+.314,j,.039,.334,.055,gilt)
  f.box(r-.051,h+.44,j,.116,.074,.055,gilt)
  for(const s of sides){
    const guard=drapedStatue(f,{x:s*3.72,y:10.45,z:0,height:2.38,colour:gold,detail:0,
      yaw:-.58*s,hands:[[-.347,1.23,.216],[.291,.963,.166]],twist:.13*s})
    g.oval(...guard.onHead([0,1.679,0]),.187,.168,.192)
    const [a,b,c]=guard.hands[0]
    f.cyl(a,12,c,.025,.025,3.17,gold)
    f.cyl(a,13.607,c,.004,.124,.41,gilt)
    seatedStatue(f,{x:s*6.59,y:10.491,z:0,height:2.17,colour:copper,yaw:-.82*s,bow:.42,
      hands:[[-.093,.96,.368],[.058,.95,.363]],legs:[{shin:.51},{shin:.17}],detail:0})
  }
}

// Castile, León and the Bourbon escutcheon on the pediment.
function royalArms(g){
  const red=g.tint('#942d25'),blue=g.tint('#2d4672')
  for(const k of sides){
    const left=k<0
    if(left)red.block(-.219,.238,.002,.411,.458,.014)
    else red.slab([[.015,-.013],[.422,-.013],[.377,-.133],[.271,-.293],[.015,-.484]],.002,.014)
    const x=k*(left?.216:.183),y=left?.212:-.166
    g.block(x,y-.021,.019,.226,.116,.032,.007)
    for(let j=-1;j<=1;j++){
      const a=x+j*.079,h=j?.109:.151
      g.block(a,y+h*.5,.023,.064,h,.043,.004)
      g.block(a,y+h,.024,.074,.025,.05)
      red.block(a,y+h*.56,.069,.018,.038,.008)
    }
    red.block(x,y-.052,.055,.046,.058,.014)
    beastHead(red.child(-x,y+.003,.027,.329))
  }
  blue.oval(0,.019,.077,.118,.131,.026)
  for(let i=0;i<3;i++){
    const x=(i-1)*.058,y=i===1?-.033:.052
    g.oval(x,y,.101,.011,.039,.009)
    for(const k of sides)g.oval(x+.014*k,y,.103,.012,.017,.01)
  }
}

export function royalGate(f){
  for(const s of sides){
    f.obstacle(s*4.41,0,6.18,.28)
    f.box(s*4.41,.262,0,6.18,.28,.33,bronze)
    const leaf=frame(f,s*1.399,-.66,s*pi/2)
    leaf.obstacle(0,0,1.32,.115)
    for(const [p,x,w,n,y] of [[f,s*4.41,5.41,23,.41],[leaf,0,1.31,6,.2]]){
      balusters(p,x,w,n,y,1.39-y)
      balusters(p,x,w,n,1.38,5.445)
      for(const h of [y,1.23,1.39,6.747]){
        p.box(x,h,0,w,.105,.128,iron)
        p.box(x,h+.056,0,w,.03,.146,gold)
      }
      if(p===leaf)for(const k of sides)p.box(k*.614,3.52,0,.067,6.54,.097,bronze)
    }
    for(const t of [1.54,7.268]){
      const x=s*t
      f.box(x,4.993,0,.368,9.715,.418,iron)
      for(const k of [-1,0,1])f.cyl(x+k*.128,3.771,.201,.042,.054,5.884,bronze)
      for(const h of [.485,.722,6.541,7.316,9.434]){
        f.box(x,h,0,.482,.18,.541,bronze)
        f.box(x,h+.111,0,.505,.052,.587,gilt)
      }
      crest(f,x,6.164,.253,.295,gold)
    }
    for(let j=0;j<6;j++)crest(f,s*(1.995+.91*j),7.28,.104,.454,gold)
    for(const x of [3.72,6.59]){
      f.box(s*x,10.19,0,1.071,.49,.971,bronze)
      f.box(s*x,10.424,0,1.135,.094,1.078,gold)
      rosette(f,{x:s*x,y:10.198,z:.493,size:.344,colour:gilt})
    }
    for(const v of [1,-1])strap(f,samples(28,t=>[s*(.02+3.2*t),10.975-.994*t*t,v*.281]),.083,gold)
    crest(f,1.81*s,9.941,.222,.703,gilt)
  }
  cornice(f,0,7.025,15)
  cornice(f,0,9.754,15)
  balusters(f,0,14.57,64,7.251,2.36)
  f.box(0,10.579,0,5.819,.931,.54,iron)
  cornice(f,0,11.156,6.15)
  arms(f,{x:0,y:10.206,z:.371,size:1.63,colour:gilt,charge:royalArms})
  surrender(f,11.392)
}
