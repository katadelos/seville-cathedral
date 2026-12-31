import {heightAt} from '../landscape/terrain.js'
import {gradasFloor} from './gradas.js'
import {placed} from '../core/placement.js'
import {stockLoft,archBand} from '../architecture/geometry/stock.js'
import {column} from '../architecture/classical/orders.js'
import {drapedStatue} from '../architecture/ornament/figureRelief.js'
import {face,pale,dark,iron,cedar,pair} from './frontages.js'
import {tree} from './planting.js'

const tau=2*Math.PI,marble='#e4d8c0',brass='#c29950'
function lantern(f,x,y,z,c=iron){
  f.cyl(x,y-.106,z,.139,.064,.239,c,8)
  f.cyl(x,y+.229,z,.235,.127,.469,{gas:'#ffe6b6'},6)
  f.cyl(x,y+.482,z,.291,.255,.067,c,6)
  f.cyl(x,y+.594,z,.048,.304,.174,c,6)
  f.ball(x,y+.713,z,.055,.088,.055,c)
  for(let i=0;i<6;i++){
    const a=i*tau/6,u=Math.sin(a),v=Math.cos(a)
    f.beam(x+.131*u,y,z+.131*v,x+.254*u,y+.48,z+.254*v,.026,c)
    f.beam(x+.275*u,y+.485,z+.275*v,x+.226*u,y+.622,z+.226*v,.023,c)
    f.ball(x+.226*u,y+.646,z+.226*v,.023,.045,.023,c)
  }
}

function curl(f,x,y,r,k){
  let u=x+k*r,v=y
  for(let i=1;i<=24;i++){
    const t=i*.343,d=r*(1-i*.036)
    const U=x+k*d*Math.cos(t),V=y+d*Math.sin(t)
    f.beam(u,v,0,U,V,0,.024,iron)
    u=U;v=V
  }
  f.ball(u,v,0,.029,.029,.029,iron)
}

export function standard(s,x,z,arms=0,yaw=0){
  const f=placed(s,x,z,yaw,heightAt(...s.survey(x,z)))
  f.obstacle(0,0,.418,.418)
  f.cyl(0,.164,0,.196,.263,.305,iron,8)
  f.cyl(0,.732,0,.132,.184,.843,iron,8)
  f.cyl(0,2.465,0,.055,.103,2.94,iron,10)
  for(let i=0;i<12;i++){
    const g=placed(f,0,0,tau*i/12,0)
    g.beam(.168,.392,0,.124,1.097,0,.024,iron)
    g.beam(.094,1.376,0,.064,3.318,0,.018,iron)
    g.ball(.098,1.394,0,.039,.092,.028,iron)
  }
  for(const [y,r] of [[.325,.208],[1.124,.168],[1.275,.128],[3.365,.12],[3.597,.103],[3.837,.146]]){
    f.cyl(0,y,0,r,r,.081,iron,10)
    f.cyl(0,y+.056,0,r*.831,r,.041,iron,12)
    f.cyl(0,y-.065,0,r,r*.813,.063,iron,12)
  }
  if(arms){
    for(let i=0;i<arms;i++){
      const g=placed(f,0,0,i*tau/arms,0)
      g.beam(0,3.376,0,.507,3.376,0,.061,iron)
      g.beam(0,3.029,0,.449,3.371,0,.041,iron)
      curl(g,.294,3.369,.253,1)
      curl(g,.202,3.259,.15,-1)
      g.ball(.581,3.384,0,.077,.082,.077,iron)
      g.cyl(.577,3.525,0,.083,.063,.337,iron)
      lantern(g,.577,3.705,0)
    }
    f.cyl(0,4.056,0,.062,.076,.466,iron)
  }
  lantern(f,0,arms?4.335:3.938,0)
}

// Each forged link is bent around the same former and alternately
// rotated into the preceding link. Normalise to one link of chain pitch.
const links=[.18,.18+Math.PI/2].map((a,k)=>{
  const rings=Array.from({length:14},(_,i)=>{
    const t=tau*i/14
    return Array.from({length:6},(_,j)=>{
      const u=tau*j/6
      const radial=.093*Math.cos(u),axial=.093*Math.sin(u)
      const y=(.294+radial)*Math.sin(t)
      return [(.611+radial)*Math.cos(t),y*Math.cos(a)-axial*Math.sin(a),
        y*Math.sin(a)+axial*Math.cos(a)]
    })
  })
  return stockLoft('gradas/link'+k,rings,true)(iron)
})

// The shafts separating the Gradas from the public street have distinct
// bases sunk into the kerb. Terminate the chains at each entrance.
export function shafts(s,a,b,{chained=true,spacing=4.379,terrace=false}={}){
  const f=face(s,a,b),n=Math.max(1,Math.round(f.width/spacing)),span=f.width/n
  let previous=0
  for(let j=0;j<=n;j++){
    const x=span*(j-n/2),col=j%4===1?'#b39f8a':j%4===2?'#c8bda7':'#d6c8ae'
    const [east,south]=f.survey(x,0)
    const ground=heightAt(east,south),bed=terrace?(gradasFloor(east,south)??ground)-.056:ground
    const level=terrace?Math.max(ground,bed*.373):ground
    f.cyl(x,(1.683+level+bed)/2,0,.156,.201,1.683+level-bed,col,12)
    f.cyl(x,bed+.149,0,.203,.247,.421,dark,12)
    f.cyl(x,level+1.674,0,.148,.162,.079,col,12)
    f.cyl(x,level+1.716,0,.134,.148,.026,col,12)
    f.cyl(x,bed+.356,0,.204,.221,.064,col,12)
    f.obstacle(x,0,.36,.36)
    if(!chained)continue
    f.cyl(x,level+1.379,0,.174,.176,.064,iron,12)
    for(const k of pair)f.box(x+k*.182,level+1.379,0,.148,.148,.148,links[1])
    const delta=previous-level
    previous=level
    if(!j)continue
    const run=span-.383
    const steps=Math.ceil(run/.125)
    for(let i=0;i<steps;i++){
      const t=(i+.5)/steps,y=level+delta*t+1.368-2.256*t*(1-t)
      const angle=Math.atan((2.256*(1-2*t)-delta)/run)
      const w=run/(steps*Math.cos(angle))
      f.box(x-.1915-run*t,y,0,w,w,w,links[i%2],0,angle)
    }
    f.obstacle(x-span/2,0,span,.089)
  }
}

function bench(s,x,z,yaw){
  const f=placed(s,x,z,yaw,heightAt(...s.survey(x,z)))
  for(const k of pair){
    const foot=placed(f,k*.853,0,Math.PI/2,0)
    for(const side of pair){
      foot.beam(side*.251,.076,0,side*.129,.463,0,.046,iron)
      foot.box(side*.241,.075,0,.138,.061,.114,iron)
      curl(foot,side*.095,.338,.093,side)
    }
    foot.box(0,.446,0,.507,.051,.069,iron)
    f.beam(k*.853,.272,-.128,k*.853,.988,-.316,.057,iron)
    f.beam(k*.853,.53,.188,k*.853,.737,.188,.048,iron)
    f.beam(k*.853,.737,.188,k*.853,.737,-.23,.048,iron)
    for(let j=0;j<5;j++)f.ball(k*.853,.536,(j-2)*.104,.013,.008,.013,iron)
    for(let j=0;j<3;j++)f.ball(k*.853,.72+.127*j,-.184-.032*j,.012,.012,.009,iron)
  }
  for(let i=0;i<5;i++)f.box(0,.505,(i-2)*.104,2.067,.059,.09,cedar)
  for(let i=0;i<3;i++)f.box(0,.72+.127*i,-.21-.032*i,2.064,.102,.046,cedar,0,0,-.25)
  f.obstacle(0,-.033,2.048,.556)
}

// Four-sided shrine raised after the earthquake of 1755. Its position
// is distinct from that of the later monument in the centre of the oval.
function templete(s){
  const f=placed(s,33.438,100.895,.391,heightAt(33.438,100.895))
  f.obstacle(0,0,4.377,4.377)
  f.box(0,-.235,0,3.936,.542,3.936,marble)
  for(let j=0;j<4;j++){
    f.box(0,.136+j*.217,0,3.936-.434*j,.224,3.936-.434*j,marble)
  }
  f.box(0,1.576,0,1.832,1.39,1.832,marble)
  for(const [y,d] of [[1.017,1.945],[2.281,2.166],[2.491,1.962],[5.878,1.363],[6.109,1.669]]){
    f.box(0,y,0,d,.194,d,marble)
  }
  column(f,{y:2.53,height:3.37,radius:.463,order:'corinthian',colour:marble,trim:'#f3e7d1'})
  for(let j=0;j<4;j++){
    const g=placed(f,0,0,j*tau/4,0)
    g.box(0,1.628,.931,1.29,.828,.061,dark)
    for(let i=0;i<6;i++)g.box(0,1.384+i*.092,.968,.885-.06*(i%3),.022,.017,marble)
    g.cyl(.529,6.856,.529,.081,.119,1.41,marble)
    archBand(g,0,7.219,.53,.548,.485,.135,marble)
    g.box(0,.942,2.081,4.243,.047,.058,iron)
    g.box(0,1.477,2.081,4.243,.042,.053,iron)
    g.box(0,.206,2.081,4.243,.047,.058,iron)
    for(let i=-14;i<=14;i++){
      const x=.147*i
      g.box(x,.817,2.081,.023,1.58,.023,iron)
      g.cyl(x,1.657,2.081,.001,.043,.126,iron,4)
      g.ball(x,1.36,2.081,.036,.062,.036,iron)
      if(i%2===0){
        for(const k of pair)g.beam(x,1.017,2.081,x+k*.121,1.298,2.081,.018,iron)
      }
    }
    g.box(2.081,.927,2.081,.078,1.854,.078,iron)
    g.ball(2.081,1.931,2.081,.083,.14,.083,brass)
  }
  drapedStatue(f,{x:0,y:6.19,z:0,height:1.178,lady:true,look:-.168,
    twist:-.125,step:.071,colour:marble,hands:[[-.08,1.24,.278],[.075,1.26,.284]]})
  for(let j=0;j<9;j++){
    const a=Math.PI*j/8
    f.beam(.149*Math.cos(a),7.294+.164*Math.sin(a),-.034,.237*Math.cos(a),7.294+.251*Math.sin(a),-.034,.025,brass)
  }
  f.cyl(0,7.769,0,.963,.963,.211,marble,8)
  f.cyl(0,8.158,0,.184,.93,.596,marble,8)
  f.ball(0,8.58,0,.143,.192,.143,brass)
  f.box(0,8.964,0,.055,.731,.055,iron)
  f.box(0,9.08,0,.421,.053,.053,iron)
}

function parterre(f,x,z,h,species,spread){
  f.cyl(x,.032,z,.765,.765,.089,'#735d45',18)
  for(let j=0;j<12;j++){
    const a=tau*j/12
    f.box(x+.788*Math.sin(a),.061,z+.788*Math.cos(a),.408,.071,.108,
      j%3?'#a39176':'#9a8e7b',a)
  }
  tree(f,x,z,h,species,spread)
}

// An elliptical paseo predates the 1917 replanning. Spacing of the trees
// and benches here is inferred. Keep the centre open in the 1914 scene.
export function triunfo(s,street){
  templete(s)
  // The oval and its furniture are documented by 1873. Bonells records
  // later acacias and ash. Infer the latter at the old planting stations.
  // https://jardinessinfronteras.com/2020/11/11/la-plaza-del-triunfo-en-sevilla/
  for(const [x,z,h] of [[23.321,81.695,11.966],[26.741,88.53,9.331],[41.304,122.477,11.45]]){
    parterre(street,x,z,h,'palm',1)
  }
  for(const [x,z,h] of [[94.2,-7.128,4.656],[101.332,-11.087,4.023],[89.482,1.36,4.342],
    [84.923,12.031,4.075],[84.651,19.262,4.188],[90.628,31.78,4.638],
    [95.71,43.815,4.443],[100.765,53.845,4.317],[106.64,65.558,4.433],[111.97,75.367,4.364]]){
    parterre(street,x,z,h,'orange',.953)
  }
  const fixed=placed(s,74.761,86.091,.47,0)
  const f=placed(street,74.761,86.091,.47,0),a=27.386,b=12.54
  const point=t=>[a*Math.cos(t),b*Math.sin(t)]
  const rim=stockLoft('triunfo/albero',[0,1].map(y=>Array.from({length:64},(_,i)=>{
    const [x,z]=point(i*tau/64)
    return [x/a,y,z/b]
  })))
  f.box(0,.003,0,a,.044,b,rim('#c7ab79'))
  for(let j=0;j<64;j++){
    const g=face(f,point(j*tau/64),point((j+1)*tau/64))
    g.box(0,.043,0,g.width-.013,.109,.311,pale)
  }
  for(let i=0;i<16;i++){
    const t=(i+.5)*tau/16,x=Math.cos(t),z=Math.sin(t)
    if(i===3||i===11)continue
    parterre(f,(a-1.97)*x,(b-1.741)*z,7.842+1.517*Math.cos(i*4.55),'ash',.907)
    if(i%2===0)bench(fixed,(a-3.648)*x,(b-3.529)*z,Math.atan2(-b*x,-a*z))
  }
  for(let i=0;i<4;i++){
    const t=i*tau/4
    standard(fixed,(a-1.15)*Math.cos(t),(b-.956)*Math.sin(t),3)
  }
}
