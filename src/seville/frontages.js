// The street face is the z=0 plane. Return depths are measured back from
// the face, so the same joinery follows the turns of the narrow streets.
import {heightAt} from '../landscape/terrain.js'
import {placed} from '../core/placement.js'
import {material} from '../architecture/materials.js'
import {archBand} from '../architecture/geometry/stock.js'

export const lime=c=>material('render',c),stone=c=>material('ashlar',c)
export const alba=lime('#f0e4c9'),ocre=lime('#ce9148'),almagra=lime('#ae523e'),
  dark=stone('#958674'),pale=stone('#e2caa4'),tile=material('tile','#a45537'),
  iron=material('iron','#34312c'),cedar=material('wood','#68422f'),glass=material('glass','#364041')
export const pair=[-1,1]

export function face(s,[x,z],[X,Z]){
  const f=placed(s,(x+X)/2,(z+Z)/2,Math.atan2(z-Z,X-x),0)
  f.width=Math.hypot(X-x,Z-z)
  return f
}

// Keep a long cornice level while the pavement falls along the front.
// The plinth extends below the lowest point of the frontage.
export function front(s,a,b){
  const f=face(s,a,b)
  const g=placed(f,0,0,0,heightAt(...f.survey(0,0)))
  g.width=f.width
  return g
}

// Each entrance has a horizontal sill stepping along the sloping street.
// A deep bed under the threshold hides the fall across its width.
export function sill(f,x,w){
  const lift=heightAt(...f.survey(x,.35))-f.datum+.055
  const g=placed(f,0,0,0,lift)
  g.box(x,-.118,.204,w,.241,.455,pale)
  return g
}

export function base(f,h,wall,d=11){
  const w=f.width
  f.box(0,h/2-1.22,-d/2,w,h+2.44,d,wall)
  f.obstacle(0,-d/2,w,d)
  f.box(0,-.421,.028,w,2.672,.10,dark)
  f.box(0,.93,.062,w,.08,.16,pale)
}

export function cornice(f,y,w,trim=pale,z=0){
  f.box(0,y-.22,z+.065,w,.22,.18,trim)
  f.box(0,y-.105,z+.17,w+.13,.063,.25,trim)
  f.box(0,y+.03,z+.16,w+.21,.15,.36,trim)
  f.box(0,y+.144,z+.19,w+.26,.073,.49,trim)
}

export function roof(f,h,w,d=10){
  const a=.36,span=d/2+.35,l=span/Math.cos(a),rise=span*Math.tan(a)
  f.gable(0,h,-d/2,w,rise,d+.7,tile)
  for(const k of pair){
    f.box(0,h+rise/2+.07,-d/2+k*span/2,w+.14,.13,l,tile,0,0,k*a)
  }
  // Round over the interlocking canales. The lower overlaps remain
  // distinct in the narrow bands of sky above Calle Alemanes.
  for(let j=0,n=Math.ceil(w/.21);j<n;j++){
    const x=w*((j+.5)/n-.5)
    const c=['#b96944','#a95838','#ad5d3f','#bd744e','#b66440'][j%5]
    f.cyl(x,h+.161+rise*.5,-d*.5+span*.5,.071,.084,l+.036,c,8,0,Math.PI/2+a)
    f.cyl(x,h+.114,.284,.076,.087,.47,c,8,0,Math.PI/2+a)
    f.cyl(x,h+.015,.494,.053,.062,.013,'#754330',8,0,Math.PI/2+a)
  }
  f.box(0,h+rise+.17,-d/2,w+.22,.23,.27,'#bc6748')
}

export function balcony(f,x,y,z,w,d=.7,h=.95,worked=false){
  f.box(x,y-.054,z+d/2,w+.17,.135,d+.09,pale)
  f.box(x,y-.129,z+d/2,w+.04,.062,d+.04,dark)
  for(const k of pair){
    const u=x+k*w/2
    f.box(u,y+h/2,z+d,.061,h,.061,iron)
    f.ball(u,y+h+.071,z+d,.055,.081,.055,iron)
    for(const Y of [.11,h-.125,h])f.box(u,y+Y,z+d/2,.042,.04,d,iron)
    for(let i=1;i<d/.13;i++)f.box(u,y+h/2,z+i*.13,.022,h,.022,iron)
    f.beam(u-k*.12,y-.59,z,u-k*.12,y-.133,z+d-.09,.056,iron)
  }
  for(const Y of [.11,h-.125,h])f.box(x,y+Y,z+d,w,.043,.043,iron)
  for(let i=1,n=Math.round(w/.145);i<n;i++){
    const u=x+w*(i/n-.5)
    f.box(u,y+h/2,z+d,.022,h,.022,iron)
    f.box(u,y+.42*h,z+d,.058,.058,.058,iron,0,Math.PI/4)
    if(worked&&i%2===0){
      for(const k of pair){
        f.beam(u,y+.26,z+d,u+k*.141,y+h*.52,z+d,.015,iron)
        f.beam(u,y+h-.22,z+d,u+k*.141,y+h*.52,z+d,.015,iron)
      }
      f.ball(u,y+h-.136,z+d,.041,.066,.041,iron)
    }
  }
}

// Hinged leaves, projecting grilles and the tall doors onto the balcones.
export function opening(f,x,b,w,h,{trim=alba,rail=0,bars=false,shutter,top=false,worked=false}={}){
  const y=b+h/2
  f.box(x,y,.033,w,h,.097,glass)
  for(const k of pair){
    f.box(x+k*(w/2+.075),y,.091,.177,h+.25,.224,trim)
    f.box(x+k*(w/2+.132),y,.211,.051,h+.24,.044,trim)
    f.box(x+k*(w/2-.012),y,.177,.041,h+.035,.086,trim)
    f.box(x+k*(w/2-.039),y,.121,.079,h,.122,cedar)
    if(shutter){
      const W=w*.42
      const u=x+k*(w/2+W*.5+.018)
      f.box(u,y,.23,W,h,.066,shutter)
      const count=Math.ceil(h/.116)
      for(let j=1;j<count;j++){
        f.box(u,b+j*h/count,.27,W-.116,.083,.031,shutter,0,0,-.335)
      }
      for(const l of pair)f.box(u+l*(W-.07)/2,y,.267,.066,h,.043,shutter)
      for(let j=0;j<=2;j++)f.box(u,y+(h-.15)*(j-1)/2,.269,W,.126,.043,shutter)
    }
  }
  f.box(x,y,.127,.078,h,.086,cedar)
  for(let i=1,n=Math.ceil(h/.6);i<n;i++)f.box(x,b+i*h/n,.127,w,.045,.052,cedar)
  f.box(x,b-.04,.124,w+.43,.131,.318,trim)
  f.box(x,b+h+.085,.102,w+.38,.195,.233,trim)
  f.box(x,b+h+.146,.21,w+.39,.056,.067,trim)
  f.box(x,b-.123,.147,w+.356,.042,.241,trim)
  if(top){
    f.box(x,b+h+.236,.176,w+.564,.112,.45,trim)
    f.box(x,b+h+.099,.201,.3,.32,.262,trim)
  }
  if(rail)balcony(f,x,b,.053,rail,.7,.95,worked)
  if(bars){
    const W=w+.18
    for(const Y of [b+.053,y,b+h-.054])f.box(x,Y,.311,W,.052,.05,iron)
    for(let j=0,n=Math.ceil(W/.158);j<=n;j++)f.box(x+W*(j/n-.5),y,.311,.027,h,.028,iron)
    for(const k of pair)f.box(x+k*W/2,y,.224,.047,h,.21,iron)
    if(worked)for(const k of pair){
      const Y=y+k*h*.25
      f.box(x,Y,.311,W,.043,.043,iron)
      for(let j=0,n=Math.ceil(W/.158);j<=n;j++){
        f.box(x+W*(j/n-.5),Y,.311,.062,.062,.065,iron,0,.7854)
      }
    }
  }
}

export function portal(f,x,w,spring,trim=pale,wood=cedar){
  f=sill(f,x,w+.914)
  const r=w/2
  f.cyl(x,spring,.071,r,r,.166,wood,36,0,Math.PI/2)
  f.box(x,spring/2,.087,w,spring,.148,wood)
  for(let i=-5;i<=5;i++){
    const u=r*i/6,h=spring+Math.sqrt(r*r-u*u)
    f.box(x+u,h/2,.166,.021,h,.022,'#37271f')
    for(let j=.45;j<h-.17;j+=.61)f.ball(x+u,j,.186,.036,.043,.026,iron)
  }
  for(const [dr,d,z] of [[.14,.28,.185],[.30,.09,.328]]){
    archBand(f,x,spring,z,r+dr,r+dr,d,trim)
    for(const k of pair)f.box(x+k*(r+dr),spring/2,z,d,spring,d,trim)
  }
  for(const k of pair){
    f.box(x+k*(r+.182),spring,.226,.545,.157,.473,trim)
    f.box(x+k*(r+.187),.245,.226,.495,.49,.455,trim)
    for(const y of [.46,spring-.415])f.box(x+k*r*.64,y,.192,r*.68,.123,.039,iron)
  }
  f.box(x,spring+r+.165,.303,.38,.467,.238,trim)
  f.box(x,spring,.185,w,.076,.047,iron)
  f.box(x,spring/2,.2,.057,spring,.053,iron)
  for(const k of pair){
    f.box(x+k*.176,1.265,.226,.167,.312,.051,iron)
    f.ball(x+k*.176,1.344,.273,.048,.056,.061,'#bc9b61')
    for(const dir of pair)archBand(f,x+k*.176,1.254,.31,.079,dir*.096,.021,'#bc9b61')
    const leafW=w/2-.26
    for(const yy of [.184,spring-.161])f.box(x+k*w/4,yy,.196,leafW,.141,.084,wood)
    f.box(x+k*(w/2-.134),spring/2,.189,.089,spring,.053,wood)
  }
}

const walls=[alba,lime('#deb77e'),lime('#e7c0a5'),lime('#e8deca'),lime('#e3bf89'),lime('#cebba2')]
const shutters=[material('wood','#495c4e'),material('wood','#704136'),material('wood','#556257')]
function shop(f,x,w,i){
  f=sill(f,x,w+.122)
  const paint=shutters[i%3]
  f.box(x,1.74,.072,w,3.36,.176,paint)
  for(const k of pair){
    f.box(x+k*w*.241,1.81,.179,w*.428,2.26,.086,glass)
    if(i%3!==0&&k<0){
      // Jars and bundles on the low sill, visible between the meeting
      // stiles. Keep the right leaf free to read as the entrance.
      const pane=x+k*w*.241
      for(let j=0;j<2;j++){
        const y=.765+.468*j
        f.box(pane,y,.229,w*.413,.045,.031,cedar)
        for(let m=-2;m<=2;m++){
          const u=pane+m*w*.077
          const body=['#90513d','#917c55','#9f9b7a','#a57a48','#605039'][m+2]
          const H=.189+.052*((m+j+3)%3)
          if(i%3===1){
            f.box(u,y+H*.53,.234,w*.063,H,.021,body)
            f.box(u,y+H*.53,.245,.017,H,.011,'#d6c093')
          }else{
            f.cyl(u,y+H*.51,.17,.077,.082,H,body,8)
            f.cyl(u,y+H+.028,.183,.043,.076,.069,body,8)
          }
        }
      }
    }
    f.box(x+k*w*.241,1.81,.234,.054,2.27,.047,paint)
    f.box(x+k*w*.241,2.48,.234,w*.45,.06,.05,paint)
    f.box(x+k*w*.471,1.83,.177,.102,3.375,.29,paint)
    for(const b of [.32,3.19])f.box(x+k*w*.473,b,.215,.19,.43,.287,paint)
  }
  f.box(x,3.153,.213,w,.37,.143,paint)
  f.box(x,3.406,.267,w+.123,.114,.477,paint)
  for(const k of pair)f.box(x,3.153+k*.121,.293,w-.231,.013,.016,'#c9a260')
  f.box(x+w*.449,1.384,.311,.065,.188,.048,'#c9a260')
  f.box(x+w*.239,.523,.202,w*.364,.216,.078,paint)
  f.box(x,3.492,.252,w+.191,.058,.548,iron)
  if(i%4===1||i%4===2){
    const cloth=i%2?'#c98455':'#748074'
    for(let n=0;n<11;n++){
      const u=x+w*((n+.5)/11-.5),c=n%2?cloth:'#e1d3b0'
      f.box(u,3.007,.969,w/11,.024,1.66,c,0,0,.431)
      f.box(u,2.543,1.718,w/11,.242,.024,c)
    }
    for(const k of pair)f.beam(x+k*w*.478,2.179,.213,x+k*w*.478,2.654,1.72,.034,iron)
  }
}

// Street widths and routes follow the surviving line. The lesser premises
// are representative elevations, without attributing individual tenants.
export function house(f,i,floors,bays,{portico=false,stores=true,depth=11}={}){
  const w=f.width,h=4.34+(floors-1)*3.48,wall=walls[i%walls.length],step=w/bays
  const g=placed(f,0,portico?-2.27:0,0,0)
  g.width=w
  base(g,h,wall,depth)
  if(portico){
    f.box(0,(h+3.94)/2,-1.15,w,h-3.94,2.3,wall)
    f.box(0,3.98,-1.09,w,.32,2.48,cedar)
    for(let j=0;j<=bays;j++){
      const x=(w-.42)*(j/bays-.5)
      f.cyl(x,2.11,-.217,.134,.185,3.16,pale,14)
      f.box(x,.055,-.217,.443,1.11,.443,dark)
      f.box(x,3.666,-.217,.416,.273,.416,pale)
      f.box(x,3.766,-.217,.581,.133,.581,pale)
      f.obstacle(x,-.217,.43,.43)
    }
  }
  for(let j=0;j<bays;j++){
    const x=step*(j-(bays-1)/2)
    if(stores)shop(g,x,step*.886,i+j)
    else if(j===Math.floor(bays/2))portal(g,x,Math.min(2.36,step*.62),2.416)
    else opening(g,x,1,1.26,2.11,{bars:true})
    for(let t=1;t<floors;t++){
      const narrow=t===floors-1&&floors>=4
      const shutter=!narrow&&(i+j+t)%4===1?shutters[i%3]:null
      opening(f,x,4.36+(t-1)*3.48+(narrow?.56:0),Math.min(1.42,step*.482),narrow?1.72:2.397,
        {trim:i%3?alba:ocre,rail:narrow?0:Math.min(step-.43,2.051),bars:narrow,shutter,top:i%2===0})
    }
  }
  for(let j=1;j<floors;j++)f.box(0,4.135+3.48*(j-1),.041,w,.166,.18,alba)
  cornice(f,h,w,alba)
  if(i%4===1){
    f.box(0,h+.515,-.072,w,.864,.24,wall)
    f.box(0,h+.977,-.09,w,.108,.34,tile)
    for(let j=0;j<=bays;j++){
      const x=(w-.36)*(j/bays-.5)
      f.box(x,h+.656,-.074,.348,1.047,.364,alba)
      f.box(x,h+1.204,-.074,.448,.131,.454,tile)
    }
  }else roof(f,h+.05,w,depth)
}
