import {placed} from '../core/placement.js'
import {mouldings} from '../architecture/nearby.js'
import {stairs,handrail} from '../architecture/circulation/stairs.js'
import {material,reliefColour} from '../architecture/materials.js'
import {arch,arc,spandrel,stone,pi,sides,iron,oak} from './cutwork.js'
import {upperTower} from './upperTower.js'

// Jiménez Martín, Notas sobre la mezquita mayor de Sevilla, pp.144–145.
// Square core and outer shell after the structural survey (C. Romero
// Sánchez et al.). Rises are regularised between the measured registers.
const inner=3.075,outer=4.8,centre=(inner+outer)/2,width=outer-inner
export const towerX=56.8,towerZ=-44.8,deck=50.94
const step=.18,head=deck-17*step
const levels=[.12]
for(let j=0;j<34;j++){
  const rise=j<10?1.3:j<18?1.57:j<32?1.335:(head-levels[32])/2
  levels.push(levels[j]+rise)
}
export const landing=i=>(levels[i]+levels[i+1])/2
const lining=material('brick','#ccab87'),web=material('brick','#b08a68')
const paving=material('espiga','#b3724a'),cream=material('weatheredAshlar','#d7b996')
const tile=['#bf9169','#cca585','#c79b74','#d1ae89','#ac825f','#bf9b7b'].map(c=>reliefColour(c,'brick'))
const joint=reliefColour('#aa8e70','render')
const face=(s,i)=>placed(s,0,0,i*pi/2,0)

// A pitched soffit drawn in radial brick courses. All stations take
// their height from the same run as the tread below. The wide headers at
// the start and end read as transverse arches over the level landings.
function barrel(f,x,z,length,span,a,b,rise,seed){
  const draw=mouldings(f,48),n=Math.round(length/.129),m=21
  function point(t,u,r=0){
    const ang=pi*u
    return [x+(t-.5)*length,a+(b-a)*t+(rise+r)*Math.sin(ang),z-(span/2+r)*Math.cos(ang)]
  }
  for(let j=0;j<m;j++){
    const u=j/m,v=(j+1)/m
    draw(joint,point(0,u,.007),point(1,u,.007),point(1,v,.007),point(0,v,.007))
    for(let i=0;i<n;i++){
      const t=(i+.035)/n,T=(i+.965)/n,P=u+.00142,Q=v-.00142
      const r=(i===0||i===n-1||i%15===0)?-.034:-.002*((i*i+11*j+seed)%5)
      draw(tile[(i*7+j*11+i*j+seed)%6],point(t,P,r),point(T,P,r),point(T,Q,r),point(t,Q,r))
    }
  }
  // Fill the masonry over the spring, leaving no view through to the
  // next turn between the web and the level corner bay.
  for(const k of sides){
    const g=placed(f,x+k*(length/2-.086),z,pi/2,0)
    const y=k===1?b:a
    spandrel(g,0,y,0,span,rise,.188,lining,true)
    arch(g,0,y,0,span,rise,.269,web,true)
  }
}

// At a ninety-degree turn the two half barrels meet on the diagonals.
// Clip the brick faces against the crossing soffit so each of the two
// approaches retains its full arched head.
function turningBay(f,x,z,h,seed,rise=.854,span=width){
  const c=span/2
  for(let n=0;n<4;n++){
    const g=placed(f,x,z,pi*n/2,0)
    const quad=mouldings(g,48)
    const p=(u,v,delta=0)=>[c*u,h+rise*Math.sqrt(Math.max(0,1-u*u))+delta,c*v]
    for(let j=0;j<22;j++){
      const a=Math.sin((j/22-.5)*pi),b=Math.sin(((j+1)/22-.5)*pi)
      const left=Math.abs(a),right=Math.abs(b)
      quad(joint,p(a,left,.008),p(b,right,.008),p(b,1,.008),p(a,1,.008))
      const rows=1+Math.floor((1-Math.min(left,right))*6)
      for(let i=0;i<rows;i++){
        const point=(t,u)=>p(a+(b-a)*t,(left+(right-left)*t)*(1-u)+u)
        const v=(i+.029)/rows,V=(i+.971)/rows
        quad(tile[(j*11+i*7+n+seed)%6],point(.028,v),point(.972,v),point(.972,V),point(.028,V))
      }
    }
  }
}

function chamberDoor(f,h){
  const a=h+1.921,z=inner+.021
  f.box(0,h+1.095,z,1.162,1.819,.09,oak)
  arc(f,0,a,z,1.171,.662,.091,oak,true)
  arch(f,0,a,z+.078,1.35,.801,.164,web,true)
  for(const k of sides){
    f.box(k*.611,h+1.044,z+.037,.157,1.997,.15,lining)
    f.box(k*.584,a,z+.091,.278,.149,.24,cream)
    for(let i=1;i<5;i++){
      const x=k*(i-.5)*.126,H=1.62+Math.sqrt(.391-x*x)
      f.box(x,h+.28+H*.5,z+.052,.118,H,.033,oak)
    }
    for(const v of [.56,1.534]){
      f.box(.292*k,h+v,z+.097,.416,.064,.032,iron)
      for(const u of [.163,.262,.411])f.ball(u*k,h+v,z+.119,.019,.023,.019,iron)
    }
  }
  f.box(0,h+.219,z+.128,1.417,.127,.334,cream)
  f.box(0,h+.309,z+.057,1.199,.089,.201,stone)
  f.box(0,h+1.238,z+.119,1.063,.036,.064,iron)
  f.box(.066,h+1.176,z+.154,.089,.137,.068,iron)
}

function ramp(f,index){
  const a=levels[index],b=levels[index+1],dy=b-a,angle=Math.atan2(dy,inner*2)
  const L=Math.hypot(dy,inner*2),y=(a+b)/2
  f.box(.072*Math.sin(angle),y-.072*Math.cos(angle),centre,L,.144,width,paving,0,angle)
  f.box(centre,b-.075,centre,width,.15,width,paving)
  // The vaulted passage carries its own wearing course and brick margins.
  for(const k of sides){
    for(let j=0;j<22;j++){
      const t=(j+.5)/22
      f.box(inner*(2*t-1),a+t*dy+.005,centre+k*(width/2-.084),L/22-.009,.022,.147,tile[(index+j)%6],0,angle)
    }
  }
  const spring=index<32?2.254:2.021
  barrel(f,0,centre,2*inner,width,a+spring,b+spring,.853,index)
  turningBay(f,centre,centre,b+spring,index,index===33?.646:.854)
  if(index%5===0)chamberDoor(f,y)
  const plaque=placed(f,outer-.031,centre,-pi/2,0)
  plaque.box(0,b+1.372,0,.352,.341,.051,cream)
  plaque.sign(String(index+1),0,b+1.375,.041,.28,.229,'#e3d2ac','#473724')
}

function entrance(s){
  const g=placed(s,-6.8,centre,-pi/2,0),r=width/2
  g.box(0,.052,-1.97,width,.135,4.12,paving)
  g.box(0,3.778,-1.004,width,1.31,2.012,lining)
  spandrel(g,0,2.242,-1,width,.905,2,lining,true)
  arch(g,0,2.242,.058,width+.09,.929,.279,cream,true)
  for(const k of sides){
    g.box(k*(r+.069),1.107,.076,.187,2.285,.267,cream)
    g.box(k*(r+.069),2.202,.107,.323,.167,.36,stone)
    g.box(k*(r-.057),1.147,-.531,.091,2.106,.961,oak)
    for(const h of [.42,1.255,2.043])g.box(k*(r-.103),h,-.531,.053,.067,.918,iron)
  }
  g.box(0,3.468,.041,2.242,.153,.327,cream)
  g.sign('GIRALDA',0,3.796,.057,1.171,.299,'#d7c399','#493523')
  // The first ramp has a closed back. The roof of this return belongs
  // to the west ramp above, which rises towards the entrance.
  s.box(-centre,1.919,inner-.114,width,3.842,.231,lining)
  barrel(s,-centre,centre,width,width,2.374,2.374,.861,5)
}

function stairwell(s){
  const radius=.956,run=5.151
  s.box(0,head/2-.098,0,inner*2,head-.188,inner*2,lining)
  for(const k of sides)s.box(k*(inner+radius)/2,(head+deck)/2,0,inner-radius,deck-head,inner*2,lining)
  s.box(0,head-.096,0,2*radius,.192,2*inner,cream)
  s.box(0,54.16,-inner+.218,2*radius,6.764,.443,lining)
  s.box(0,52.331,-1.576,2*radius,.184,2.984,web)
  s.box(0,53.825,2.517,2*radius,.529,1.116,web)
  s.box(.769,head-.092,-centre,4.613,.183,width,paving)
  turningBay(s,0,-centre,head+2.017,2,.644)
  barrel(s,(inner+width/2)/2,-centre,inner-width/2,width,head+2.017,head+2.017,.644,2)
  barrel(s,-1.228,-centre,.742,width,head+2.017,head+2.017,.644,2)
  s.box(-1.638,head+1.34,-centre,.204,2.699,width,lining)
  const f=placed(s,0,0,pi,head)
  const flight=stairs(f,{width:radius*2,run,count:17,rise:17*step,railStyle:'iron',railColour:'#463a32',
    colour:reliefColour('#c6aa87','weatheredAshlar'),thickness:.193})
  s.box(0,deck-.134,(inner+run/2)*.5,2*radius,.268,inner-run/2,cream)
  for(const k of sides){
    const g=placed(s,0,k*inner,k>0?0:pi,k>0?deck:head)
    arch(g,0,2.018,0,2*radius,.839,.353,cream,true)
    spandrel(g,0,2.018,0,2*radius,.839,.312,web,true)
  }
  barrel(placed(s,0,0,-pi/2,0),-1.58,0,2.99,2*radius,head+2.116,head+3.592,.749,7)
  return (x,z)=>{
    if(Math.abs(x)>radius-.257)return null
    if(z<=-run/2)return head
    if(z>=run/2)return deck
    return head+flight.walk[Math.floor((z/run+.5)*17)].y
  }
}

// A load-bearing inner shaft, a continuous gallery and four bell arcades.
// Leave the central stair opening in the south wall of the gallery.
function gallery(s){
  for(let i=0;i<4;i++){
    const f=face(s,i)
    f.box(0,deck-.179,4.918,6.15,.358,3.686,paving)
    f.box(4.918,deck-.179,4.918,3.686,.358,3.686,paving)
    f.box(0,59.69,4.627,12.368,1.326,3.843,web)
    // Two shallow stone steps bring the eye over the sill.
    for(const [r,h] of [[4.582,.125],[4.922,.25]]){
      f.box(0,deck+h/2,(5.89+r)/2,2*r,h,5.89-r,cream)
      for(const k of sides)f.box(k*(5.89+r)/2,deck+h/2,(5.89+r)/2,5.89-r,h,5.89-r,cream)
    }
    for(const x of [-5.19,-2.836,0,2.836,5.19]){
      const w=x?1.53:2.72
      handrail(f,[[x-w/2,deck+1.274,5.743],[x+w/2,deck+1.274,5.743]],{colour:iron})
      for(let j=0;j<11;j++){
        const u=x+w*(j-5)/11
        f.box(u,deck+.749,5.793,.028,1.078,.034,iron)
        f.ball(u,deck+.849,5.793,.052,.074,.052,iron)
      }
      f.box(x,deck+.202,5.754,w,.088,.094,iron)
      for(const k of sides)f.box(x+k*(w/2-.072),deck+.766,5.743,.084,1.061,.09,iron)
    }
    for(const k of sides){
      const g=placed(f,k*2.892,4.401,pi/2,0)
      spandrel(g,0,55.211,0,2.764,1.871,.428,web,true)
      arch(g,0,55.211,0,2.764,1.871,.574,cream,true)
      g.box(0,58.131,0,2.771,2.17,.456,web)
      f.box(k*2.862,53.056,3.174,.454,4.398,.223,cream)
      f.box(k*2.862,55.181,3.226,.712,.294,.437,stone)
    }
    barrel(f,0,4.4,5.821,2.72,56.346,56.346,1.214,i)
    turningBay(f,4.406,4.406,56.346,i,1.214,2.71)
    for(const y of [51.18,55.22,55.608]){
      if(i===3&&y<52){
        f.box(-1.36,y,3.1,3.416,.177,.221,cream)
        f.box(2.302,y,3.1,1.553,.177,.221,cream)
      }else if(i===0&&y<52)for(const k of sides)f.box(k*2.061,y,3.1,2.117,.177,.221,cream)
      else f.box(0,y,3.1,6.26,.177,.221,cream)
    }
    if(i===0||i===3)continue
    f.box(0,53.503,3.077,1.816,5.075,.083,web)
    if(i===2)chamberDoor(f,deck)
  }
}

// The level query and the actual masonry share widths, risers and landings.
// Resolve a point against the current feet, never the highest overlapping
// storey. This lets the visitor turn, stop or reverse on any slope or tread.
export function ascent(s){
  entrance(s)
  for(let i=0;i<34;i++)ramp(face(s,i%4),i)
  const stair=stairwell(s)
  const upper=upperTower(s)
  gallery(s)
  return (X,Z,feet)=>{
    const x=X-towerX,z=Z-towerZ,r=Math.max(Math.abs(x),Math.abs(z))
    if(r>7.04)return undefined
    const near=y=>y!==null&&Math.abs(y-feet)<.249
    if(x<=-inner-.2&&Math.abs(z-centre)<width/2-.21&&near(.12))return .12
    const galleryFloor=deck+(r>=4.922?.25:r>=4.582?.125:0)
    if(near(galleryFloor)&&r>=inner+.209&&r<=5.512)return galleryFloor
    const above=upper(x,z,feet)
    if(above!==undefined)return above
    if(feet>head-.3){
      if(x>=-1.283&&x<=outer-.204&&z>=-outer+.204&&z<=-inner-.199&&near(head))return head
      if(z>=-inner-.211&&z<=inner+.218){
        const h=stair(x,z)
        if(near(h))return h
      }
    }
    if(r<=outer-.204&&r>=inner+.19){
      const i=r===z?0:r===x?1:r===-z?2:3
      const u=[x,-z,-x,z][i],t=Math.min(1,Math.max(0,(u/inner+1)*.5))
      for(let j=i;j<34;j+=4){
        const y=levels[j]+(levels[j+1]-levels[j])*t
        if(near(y))return y
      }
    }
    return null
  }
}
