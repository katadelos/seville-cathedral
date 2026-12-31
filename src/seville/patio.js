import {fountainWater} from './fountains.js'
import {placed} from '../core/placement.js'
import {material,reliefColour} from '../architecture/materials.js'
import {revolve} from '../architecture/geometry/surfaces.js'
import {arc,arch,cut,pi,sides,trim,stone,oak,spandrel} from './cutwork.js'
import {alba,cedar,iron,pale,opening,roof,cornice,balcony} from './frontages.js'
import {tree} from './planting.js'
import {standard} from './triunfo.js'
import {herradura,perdon} from './perdon.js'
import {towerVestibule} from './towerAccess.js'

const brick=material('brick','#c9ac89'),warm=material('brick','#c89872')
const rose=material('render','#bd704e'),bone='#e5cfac',soil='#725338'
const rill=material('paving','#87624a'),marble='#e6dbc6'

// The arms of the irrigation channels run back from the central basin.
// The portico on the east ends against the Giralda vestibule.
function fountain(s){
  const f=placed(s,-3,-63,0,.12)
  for(let i=0;i<6;i++)f.obstacle(0,0,5.84,1.62,i*pi/6)
  const lathe=(c,profile,o={})=>revolve(f,reliefColour(c,'marble'),profile,{steps:80,...o})
  lathe(pale,[[0,3.21],[.081,3.21],[.113,3.14],[.113,2.59],[.285,2.51],[.325,2.557],
    [.381,2.57],[.431,2.53],[.445,2.212],[.412,2.173],[.228,2.137]],{creases:[1,2,3,4,5,8]})
  f.cyl(0,.149,0,2.21,2.21,.077,pale,80)
  lathe(marble,[[.238,.651],[.427,.65],[.49,.579],[.53,.594],[.575,.557],[.626,.33],
    [.73,.205],[.94,.277],[1.013,.331],[1.08,.327],[1.136,.574],[1.269,.878],[1.387,.967],
    [1.432,.996],[1.503,.98],[1.539,.854],[1.416,.752],[1.35,.17]],{creases:[1,4,9,13,15],radius:(r,a,y)=>r+(y>1.14?.022:.009)*Math.cos(24*a)})
  f.cyl(0,1.597,0,.063,.121,.227,'#837b53')
  f.cyl(0,1.691,0,.084,.078,.053,'#bb994f')
  for(let i=0;i<8;i++){
    const g=placed(f,0,0,i*pi/4,0)
    g.cyl(0,1.432,.989,.035,.038,.106,'#817159',12,0,pi/2)
  }
  fountainWater(f,true)
  for(let j=0;j<64;j++){
    const g=placed(f,0,0,j*pi/32,0)
    g.box(0,.449,2.365,.009,.009,.33,rill)
    g.box(0,.116,2.86,.009,.009,.49,rill)
    g.box(0,.024,3.414,.319,.026,.394,j%2?'#b79977':'#d7c29b')
  }
}

function bed(f,x,z,h,palm=false){
  const w=palm?.87:.606
  f.box(x,.121,z,w*2,.015,w*2,soil)
  for(const k of sides){
    f.box(x+k*w,.138,z,.149,.066,w*2+.141,stone)
    f.box(x,.137,z+k*w,w*2-.142,.064,.151,stone)
  }
  tree(f,x,z,h,palm?'palm':'orange')
}
function orchard(f){
  f.box(9,.038,-65,82,.164,54,material('espiga','#bb7955'))
  // Walks on the axes of Perdón and the north transept remain clear.
  const rows=[-78.3,-72.2,-66.1,-59.9,-53.8,-47.7]
  const cols=[-26.6,-20.5,-14.4,-8.3,2.3,7.5,13.5,19.6,25.7,31.8,37.9]
  const lines=(x,z,w,d)=>{
    f.box(x,.12,z,w,.009,d,rill)
    for(const k of sides){
      const dx=w>d?0:k*.12,dz=w>d?k*.12:0
      f.box(x+dx,.127,z,w>d?w:.069,.025,w>d?.069:d,stone)
    }
  }
  for(const x of cols)lines(x,-63,.207,36.3)
  for(const z of rows)lines(5.6,z,67.68,.207)
  for(const [x,w] of [[-3,3.27],[10.5,2.76]]){
    f.box(x,.125,-62,w,.023,40.2,material('paving','#d1b28d'))
    for(const k of sides)f.box(x+k*w*.5,.142,-62,.153,.015,40.2,marble)
    for(let j=0;j<47;j++)f.box(x,.137,-81.8+j*.866,w,.009,.013,rill)
  }
  for(const [i,x] of cols.entries())for(const [j,z] of rows.entries()){
    const h=4.65+.74*Math.sin(i*3.14+j*7.7+i*j*.67)
    const palm=(i===1&&j===2)||(i===9&&j===4)||(i===7&&j===0)
    bed(f,x,z,palm?11.91+1.49*Math.sin(i):h,palm)
  }
  fountain(f)
  for(const x of [-54,-46,-38,-29,-21,-13,7,15,23,31,39,47]){
    tree(f,x,-98.38,4.42+.56*Math.sin(x))
    f.box(x,.061,-98.38,1.36,.026,1.29,soil)
  }
  for(const z of [-92,-84,-76,-68,-60]){
    tree(f,53.81,z,4.67+.47*Math.cos(z))
    f.box(53.81,.06,z,1.23,.031,1.21,soil)
  }
  standard(f,53.74,-72,3)
}

function battlements(f,width,height){
  const n=Math.round(width/1.092),step=width/n
  for(let i=0;i<n;i++){
    cut(f,'merlon',()=>[[-.5,0],[-.5,.32],[-.38,.32],[-.38,.53],[-.26,.53],[-.26,.76],[-.154,.76],[-.154,1],
      [.154,1],[.154,.76],[.26,.76],[.26,.53],[.38,.53],[.38,.32],[.5,.32],[.5,0]],
      (i+.5-n/2)*step,height,-.315,step*.932,.955,.622,brick)
  }
}

// Closed street face of the Colombina, with buttresses stepping forward
// between the grilled library windows. Local -z is inside.
function library(f,w,n,east=false){
  const h=east?11.38:12.09,c=east?brick:alba
  f.obstacle(0,-.643,w,1.39)
  f.box(0,h/2,-.691,w,h,1.382,c)
  f.box(0,.623,.082,w,1.245,.161,material('ashlar','#bea987'))
  f.box(0,1.31,.096,w,.15,.228,stone)
  f.box(0,6.34,.061,w,.12,.18,bone)
  cornice(f,h-.099,w,brick)
  battlements(f,w,h)
  for(let i=0;i<n;i++){
    const a=(i+.5-n/2)*w/n,b=a-w/(2*n)
    f.box(b,h/2,.281,.936,h,.661,c)
    f.box(b,1.23,.426,1.44,2.451,.941,pale)
    f.box(b,2.499,.412,1.494,.186,1.047,stone)
    f.box(b,h+.017,.289,1.352,.317,.971,pale)
    f.obstacle(b,.347,1.429,.967)
    opening(f,a,6.859,1.89,3.296,{trim:east?pale:rose,bars:true})
    f.box(a,6.663,.141,2.847,.157,.568,pale)
    f.box(a,10.565,.237,2.91,.234,.499,pale)
    if(east){
      f.box(a,2.028,.023,2.518,4.04,.129,alba)
      arc(f,a,4.048,.031,2.518,1.661,.119,alba)
      arch(f,a,4.048,.129,2.603,1.718,.152,warm)
      for(const k of sides)f.box(a+k*1.303,2.042,.126,.095,4.08,.171,warm)
    }else{
      opening(f,a,2.044,1.207,1.883,{bars:true})
    }
    for(let j=-2;j<=2;j++)f.box(a+j*.886,5.26,.042,.124,.118,.105,'#625746')
  }
  f.box(0,10.159,-4.28,w,3.72,6.181,alba)
  f.box(0,8.21,-4.28,w,.312,6.181,cedar)
  for(let j=0;j<w/.44;j++)f.box(j*.44-w/2,8.017,-4.28,.151,.171,6.099,oak)
  roof(placed(f,0,-.956,0,0),11.92,w,6.384)
}

function arcade(f,w,n){
  const step=w/n,r=step-.976
  for(let i=0;i<=n;i++){
    const x=(i-n/2)*step
    f.box(x,4.133,0,1.051,8.266,1.332,brick)
    f.box(x,.651,0,1.214,1.191,1.481,pale)
    f.obstacle(x,0,1.186,1.47)
    for(const h of [1.294,4.242,4.469])f.box(x,h,0,1.251,.135,1.576,trim)
    if(i===n)continue
    const a=x+step*.5,y=4.4+.16937*r
    herradura(f,a,y,0,r,1.312,brick,warm)
    const b=y+r/2
    f.box(a,(8.35+b)*.5,0,r,8.35-b,1.341,brick)
    f.box(a,10.169,.189,step,3.656,.979,brick)
    f.box(a,8.223,.693,step,.229,.208,pale)
    const v=placed(f,a,.668,0,0)
    for(const k of sides)opening(v,k*1.091,9.134,1.302,1.926,{bars:true,trim:warm})
    for(const k of sides){
      v.box(k*(r/2+.047),6.296,.041,.161,3.802,.183,warm)
      v.box(k*(r/2+.056),10.112,.132,.469,3.812,.25,brick)
    }
    v.box(0,8.013,.053,r+.214,.151,.19,warm)
  }
  // Timber eaves, rafter tails, and rounded rows of canal tiles.
  f.box(0,11.935,.819,w+.79,.198,.978,cedar)
  for(let i=0;i<w/.306;i++)f.box(i*.306-w/2,11.771,.864,.14,.184,.971,cedar,0,0,.23)
  roof(placed(f,0,1.205,0,0),12.026,w+.74,3.21)
}

// The suspended wooden crocodile and tusk hang clear of the east walk.
function lagarto(s){
  const f=placed(s,46.297,-53.77,pi/2,0)
  const hide='#574c31'
  for(const u of [-.72,.74])f.beam(u,4.99,0,u,8.048,0,.025,iron)
  f.ball(0,4.964,0,.858,.225,.249,hide)
  f.ball(-.831,4.933,0,.416,.169,.228,hide)
  f.ball(-1.237,4.874,0,.399,.081,.145,hide)
  for(const k of sides){
    f.ball(-1.052,5.04,.136*k,.066,.061,.063,'#b88a4f')
    for(const x of [-.451,.48]){
      f.beam(x,4.941,.169*k,x+.213,4.838,.398*k,.097,hide)
      f.beam(x+.213,4.838,.398*k,x+.135,4.67,.44*k,.084,hide)
      for(let i=-1;i<=1;i++)f.beam(x+.135,4.67,.44*k,x+.185+i*.061,4.62,.523*k,.027,hide)
    }
  }
  for(let i=0;i<12;i++){
    const t=i/12
    f.ball(.598+1.381*t,4.938-.365*t*t,.231*Math.sin(t*5),.186,.178*(1-t),.199*(1-t),hide)
  }
  f.beam(-.4,5.342,1.341,-.4,8,1.341,.022,iron)
  for(let i=0;i<15;i++){
    const t=i/15
    f.ball(-.4+.549*t*t,5.342-1.052*t,1.341,.118*(1-t),.134,.114*(1-t),marble)
  }
}

export function patio(s){
  orchard(s)
  perdon(s)
  for(const [a,b,n] of [[-32,-7.91,4],[1.91,50,8]]){
    library(placed(s,(a+b)/2,-92,pi,0),b-a,n)
    const end=b===50?42.7:b
    arcade(placed(s,(a+end)/2,-84.71,0,0),end-a,n-(b===50?1:0))
  }
  const inside=placed(s,-3,-84.71,0,0)
  inside.box(0,10.098,0,9.824,4.181,1.373,brick)
  inside.box(0,9.83,-2.044,9.824,3.786,3.98,alba)
  inside.box(0,7.991,-2.044,9.824,.317,3.98,oak)
  for(const k of sides){
    inside.box(3.828*k,4.053,0,2.11,8.097,1.373,brick)
    inside.obstacle(3.828*k,0,2.11,1.398)
    opening(placed(inside,0,.683,0,0),2.949*k,8.868,1.271,2.126,{trim:warm,bars:true})
  }
  herradura(inside,0,5.387,0,5.722,1.362,brick,pale)
  opening(placed(inside,0,.681,0,0),0,8.382,2.46,2.917,{trim:warm})
  balcony(inside,0,8.38,.727,4.121,.901,1.02,true)
  roof(placed(inside,0,.924,0,0),12.245,10.182,4.972)
  library(placed(s,50,-73.51,pi/2,0),36.98,6,true)
  arcade(placed(s,42.7,-61.7,-pi/2,0),46.6,8)
  // The Lagarto entrance sits in the narrow space beside the tower.
  const g=placed(s,50,-53.312,pi/2,0)
  g.box(0,8.769,-.716,3.423,5.749,1.471,brick)
  g.box(0,9.873,-4.233,3.423,3.421,6.127,brick)
  spandrel(g,0,3.738,-.703,3.422,2.157,1.458,brick)
  arch(g,0,3.738,.042,3.383,2.199,.362,pale)
  for(const k of sides)g.box(1.624*k,1.943,.068,.224,3.856,.412,pale)
  // The remaining covered bay abuts the tower and the north chapel wall.
  s.box(46.36,10.124,-44.814,7.277,4.225,13.592,brick)
  roof(placed(s,49.584,-46.49,pi/2,0),12.266,16.801,6.532)
  towerVestibule(s)
  lagarto(s)
}
