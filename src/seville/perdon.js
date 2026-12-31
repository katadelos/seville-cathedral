import {drapedStatue} from '../architecture/ornament/figureRelief.js'
import {placed} from '../core/placement.js'
import {samples,revolve} from '../architecture/geometry/surfaces.js'
import {stockLoft} from '../architecture/geometry/stock.js'
import {material} from '../architecture/materials.js'
import {arc,arch,spandrel,cut,pi,sides,annulus} from './cutwork.js'
import {alba,cornice,iron,pale} from './frontages.js'

const chalk='#e9d9bc',clay='#aa6950',shadow='#876552',bronze=material('brass','#4f5543')
const brick=material('brick','#cba478')
const angle=pi*.61
const horseshoe=samples(40,t=>{
  const a=(t*2-1)*angle
  return [Math.sin(a)*.5,Math.cos(a)*.5]
})
const bed=horseshoe[0][1],half=-horseshoe[0][0]
const band=stockLoft('herradura',horseshoe.map(([x,y])=>[[x,y,-.5],[x,y,.5],[x*1.079,y*1.079,.5],[x*1.079,y*1.079,-.5]]))

// Cut the entire return, including the inward turn below the centre of
// the horseshoe. One section serves the doors and the courtyard arcades.
export function herradura(f,x,centre,z,w,d,c,trim){
  for(const k of sides){
    cut(f,'herradura/'+k,()=>[
      ...horseshoe.slice(20).map(([x,y])=>[k*x,y]),[k*.51,bed],[k*.51,.5]
    ],x,centre,z,w,w,d,c)
  }
  for(const k of sides)f.box(x,centre,z+k*d/2,w,w,.15,band(trim))
}

function relief(f,x,y,z,h,k,c=clay){
  drapedStatue(f,{x,y,z,height:h,lady:k<0,colour:c,step:.12,twist:k*.27,bend:.071,
    hands:[[k<0?-.28:-.41,1.13,.28],[.29,k>0?1.35:.99,.23]]})
}
function espadaña(f){
  for(const k of sides)for(const x of [1.08,3.1]){
    const y=x<2?16.45:16
    f.box(k*x,y,-.33,.846,3.41,.74,pale)
    for(const j of [14.65,y+.94,y+1.06,y+1.73])f.box(k*x,j,-.31,1.01,.15,.94,chalk)
    f.box(k*x,y-.17,.041,.55,2.27,.105,alba)
    f.ball(k*x,y+1.96,-.34,.145,.17,.145,pale)
  }
  for(const k of [-1,0,1]){
    const x=k*2.09,h=k?16.62:17.1,w=k?1.22:1.42
    arch(f,x,h,-.33,w+.11,.727,.69,chalk,true)
    spandrel(f,x,h,-.33,w,.72,.69,pale,true)
    cornice(f,h+.81,w+.76,chalk,-.09)
    if(k){
      f.box(x,h-.172,-.31,1.32,.13,.18,iron)
      f.box(x,h-.076,-.31,.573,.382,.216,bronze)
      revolve(f,bronze,[[0,.49],[.08,.49],[.16,.406],[.43,.302],[.614,.251],[.679,.136]].map(([y,r])=>[h-1.012+y,r]),{x,z:-.31,steps:18,caps:true})
      f.ball(x,h-1.077,-.32,.074,.132,.074,iron)
    }
    for(let i=-4;i<=4;i++)f.box(x+i*.145,15.12,.08,.026,.91,.026,iron)
    f.box(x,15.53,.08,1.45,.053,.062,iron)
  }
  arc(f,0,18,-.34,2.53,.48,.7,alba,true)
  arch(f,0,18,.019,2.59,.51,.259,pale,true)
}

// Street face from the Alemanes survey. The plaster was altered many
// times. Its colour and the arrangement of the smaller reliefs are inferred.
export function perdon(s){
  const f=placed(s,-3,-92.37,pi,0),w=4.94,r=half*w,y=6.06,H=y+w*bed
  for(const k of sides){
    const b=(4.92+r)*k*.5
    f.box(b,6.34,-1.92,4.92-r,12.68,3.84,alba)
    f.obstacle(b,-1.92,4.92-r,4)
    f.box(k*3.778,6.23,.128,1.99,12.68,.316,alba)
    f.box(k*3.778,10.97,.329,.826,2.34,.126,pale)
    for(const a of [9.77,12.14,12.37])f.box(k*3.778,a,.389,1.289,.22,.355,chalk)
    for(const a of [4.26,7.061]){
      const h=a<6?2.16:1.695
      f.cyl(k*3.778,a-.271,.528,.518,.17,.394,pale,8)
      f.box(k*3.778,a-.05,.537,.934,.128,.823,chalk)
      relief(f,k*3.778,a,.574,h,k,a<6?clay:shadow)
      f.cyl(k*3.778,a+h+.173,.541,.391,.271,.242,pale,8)
      for(let i=-2;i<=2;i++)f.ball(k*3.778+i*.135,a+h+.246,.84,.084,.117,.116,chalk)
    }
    for(const j of [0,1])f.box(k*(r+.094+j*.206),H/2,.12,.203,H,.383,j?chalk:pale)
    for(const a of [H-.14,H+.048])f.box(k*(r+.16),a,.175,.791,.152,.62,chalk)
    // Thick bronze-clad timber leaves folded open against the jambs.
    f.box(k*(r-.108),2.659,-2.176,.198,5.161,2.388,bronze)
    for(let i=0;i<5;i++)for(let j=0;j<11;j++){
      const a=.364+j*.45,z=-3.061+i*.444
      f.box(k*(r-.232),a,z,.063,.354,.354,'#364339',0,0,pi/4)
      f.box(k*(r-.26),a,z,.04,.185,.185,'#81754c')
      f.ball(k*(r-.292),a,z,.048,.059,.059,'#b49459')
    }
    f.cyl(k*(r-.322),1.456,-2.84,.216,.216,.07,bronze,16,pi/2)
  }
  f.box(0,(12.68+y+w/2)*.5,-1.92,2*r,12.68-y-w/2,3.84,alba)
  herradura(f,0,y,-1.92,w,3.84,alba,pale)
  for(const d of [.48,.729,3.44])f.box(0,y,-d,w*.965,w*.965,.167,band(brick))
  for(let j=0;j<49;j++){
    const a=angle*(j/24-1),x=Math.sin(a),v=Math.cos(a)
    f.box(2.529*x,y+v*2.529,.137,.081,.379,.151,chalk,0,-a)
    f.ball(2.352*x,y+v*2.352,.119,.073,.074,.09,pale)
  }
  f.box(0,8.899,.047,5.915,.19,.25,pale)
  for(const k of sides){
    for(let i=0;i<7;i++)for(let j=0;j<7;j++){
      const u=k*(1.119+j*.264),v=8.688-i*.254
      if(Math.hypot(u,v-y)>2.76)f.box(u,v,.083,.192,.181,.127,pale,0,pi/4)
    }
    annulus(f,k*2.288,8.234,.164,.35,.227,chalk)
    f.box(k*1.763,10.698,.158,.182,3.269,.371,pale)
    f.box(0,10.698+k*1.587,.173,3.77,.181,.398,pale)
  }
  f.box(0,10.68,.073,3.45,3.061,.213,material('render','#a8684c'))
  for(let i=-1;i<=1;i++)arch(f,i*1.068,11.16,.201,1.002,.638,.14,shadow,true)
  for(let i=-3;i<=3;i++)relief(f,i*.431,9.281,.255,i===0?1.588:1.056+.11*(i%3),i<=0?1:-1,'#cb9374')
  f.box(0,13.59,-1.381,7.32,1.97,2.78,alba)
  for(const h of [12.771,14.572])cornice(f,h,7.56)
  for(const k of [-1,0,1]){
    f.cyl(k*1.584,13.57,.044,.387,.387,.203,pale,8,0,pi/2)
    annulus(f,k*1.584,13.57,.19,.312,.13,chalk)
  }
  espadaña(f)
  const g=placed(s,-3,-88.55,0,0)
  for(const k of sides){
    g.box(3.215*k,5.392,.041,.276,10.783,.321,brick)
    g.box(3.215*k,4.87,.071,.625,.354,.623,pale)
  }
  g.box(0,10.697,.112,6.903,.319,.481,brick)
}
