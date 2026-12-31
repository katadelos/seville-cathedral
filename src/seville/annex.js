import {workshop} from './obras.js'
import {capitulo} from './capitulo.js'
import {sacristia} from './sacristia.js'
import {placed} from '../core/placement.js'
import {material} from '../architecture/materials.js'
import {stockLoft} from '../architecture/geometry/stock.js'
import {pi,sides,spandrel,arch,arc,flank,stone,trim,wall,iron,oak} from './cutwork.js'

const lime=material('paint','#efdfc1'),clay=material('brick','#ac6c50')
const paving=material('tile','#bb8967'),azure=material('paint','#405663')
const face=(s,x,z,yaw=0)=>placed(s,x,z,yaw,0)
const top=14.935
function partition(f,w,gaps=[],h=top,c=wall){
  function block(a,b){
    if(b<=a)return
    f.box((a+b)/2,h/2,0,b-a,h,1,c)
    f.obstacle((a+b)/2,0,b-a,1)
  }
  let a=0
  for(const [x,d] of gaps){
    block(a,x-d/2)
    a=x+d/2
    spandrel(f,x,3.266,0,d,1.158,1,c,true)
    f.box(x,(h+4.424)/2,0,d,h-4.424,1,c)
    for(const k of sides){
      arch(f,x,3.266,.508*k,d+.14,1.239,.224,trim,true)
      for(const j of sides){
        f.box(x+j*(d/2+.115),1.736,.51*k,.227,3.28,.275,stone)
        f.box(x+j*(d/2+.115),3.242,.51*k,.325,.162,.364,trim)
      }
    }
    f.box(x,.096,0,d,.048,1.28,trim)
  }
  block(a,w)
}

// Carry the flat roof into a round opening, with an actual return under
// the drum. The chapter and sacristy ceilings can be seen from below.
export function deck(s,x,z,hw,hd,r,y,depth){
  const rings=Array.from({length:64},(_,i)=>{
    const a=pi*i/32,u=Math.sin(a),v=Math.cos(a),outer=Math.min(hw/Math.abs(u),hd/Math.abs(v))
    return [[r,-.5],[outer,-.5],[outer,.5],[r,.5]].map(([q,b])=>[u*q/24,b,v*q/24])
  })
  s.box(x,y-depth/2,z,24,depth,24,stockLoft('sevilla/roof-'+[hw,hd,r].join('/'),rings,true)(stone))
  // Fill the small triangles at corners of a non-square opening.
  for(const i of sides)for(const j of sides)s.box(x+i*(hw-.86),y-depth/2,z+j*(hd-.77),1.72,depth,1.54,stone)
}

function gallery(f,n,bay,h){
  for(let i=0;i<=n;i++){
    const x=i*bay
    f.box(x,h*.5,0,.47,h,.54,clay)
    f.obstacle(x,0,.5,.6)
    for(const [y,w,d] of [[.35,.628,.45],[2.917,.56,.107],[3.036,.654,.129],[h,.65,.21]])
      f.box(x,y,0,w,d,w,trim)
    if(i===n)break
    const a=x+bay/2
    spandrel(f,a,3.1,0,bay-.47,1.187,.513,lime,true)
    arch(f,a,3.1,0,bay-.41,1.218,.59,stone,true)
    f.box(a,(4.287+h)/2,0,bay-.47,h-4.287,.513,lime)
  }
  f.box(n*bay/2,h+.22,0,n*bay+.93,.26,.813,stone)
  f.box(n*bay/2,h+.405,0,n*bay+.965,.116,.978,paving)
}

function patioWall(f,w){
  f.box(w/2,7.484,0,w,14.788,.081,lime)
  for(const y of [.413,5.373,10.273,14.886])f.box(w/2,y,0,w,.263,.342,stone)
  for(let i=.124;i<w;i+=.246){
    f.box(i,.827,.069,.235,.617,.064,azure)
    f.box(i,.832,.109,.151,.151,.046,trim,0,pi/4)
  }
  const n=Math.floor(w/3)
  for(let i=0;i<n;i++){
    const x=(i+.5)*w/n
    f.box(x,8.09,.051,1.296,2.17,.045,oak)
    arc(f,x,9.17,.05,1.296,.551,.082,oak,true)
    arch(f,x,9.17,.113,1.402,.607,.177,clay,true)
    for(let j=-3;j<=3;j++)f.box(x+j*.163,8.19,.147,.036,2.334,.037,iron)
    for(const k of sides)f.box(x,8.228+k*.774,.158,1.262,.067,.049,iron)
    f.box(x,6.953,.129,1.533,.134,.328,trim)
  }
}

export function annex(s){
  const east=(x,z,w,holes=[])=>partition(face(s,x,z,-pi/2),w,holes)
  const south=(x,z,w,holes=[])=>partition(face(s,x,z),w,holes)
  east(20.5,38,29)
  east(65.5,30,35)
  east(66.5,30,33.5)
  south(21,66.5,42.5)
  south(46,65.5,19)
  south(58,30.5,7)
  east(57.5,31,19,[[12,2.4]])
  east(45.5,38,27,[[2.542,2.4],[10,2.4]])
  south(21,42.5,24,[[15,2.64]])
  south(46,50.5,19,[[4,2.2]])
  // A short, shaded passage opens into a second, narrow light court.
  s.box(33,.06,40.251,24,.12,4.5,paving)
  for(let i=0;i<24;i++)s.box(21.51+i,.122,40.222,.061,.018,4.25,stone)
  s.box(38.5,14.705,40.25,13,.46,4.5,stone)
  s.box(38.5,5.269,40.25,13,.269,4.5,oak)
  for(let i=0;i<25;i++)s.box(32.14+i*.53,5.072,40.251,.173,.277,4.5,oak)
  gallery(face(s,32,38.849,-pi/2),1,2.957,5.15)
  patioWall(face(s,21,38.604),10.92)
  patioWall(face(s,31.9,42,pi),10.89)
  s.box(51.5,14.686,44.263,11,.498,11.508,stone)
  for(const k of sides){
    s.box(33+10.796*k,top-.243,54.5,2.409,.486,23,stone)
    s.box(33,top-.243,54.5+10.546*k,19.2,.486,1.909,stone)
  }
  deck(s,55.5,58,9.5,7.5,6.86,top,.486)
  sacristia(s)
  capitulo(s)
}

export function works(s){
  // Southwest perimeter. The gate opens into the third vault bay.
  const run=(x,z,a,n,doors)=>partition(face(s,x,z,a),n,doors,7.74,flank)
  run(-48.5,38,-pi/2,23)
  run(-48,60.5,0,5)
  run(-43.5,61,-pi/2,4)
  run(-43,64.5,0,41)
  run(-1.5,38,-pi/2,27,[[11.25,2.27]])
  workshop(s)
}
