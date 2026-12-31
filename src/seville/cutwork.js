// Local +Z is the public face. Each profile is a workshop stock shape, so
// dressing both sides of a window doesn't duplicate the stone geometry.
import {headGlass,lightGlass,roseGlass} from './vitrage.js'
import {windowStone,roseStone} from './traceries.js'
import {material} from '../architecture/materials.js'
import {stockLoft} from '../architecture/geometry/stock.js'
import {archPath} from '../architecture/profiles.js'

export const pi=Math.PI, sides=[-1,1]
export const wall=material('weatheredAshlar','#cab48e'), flank=material('ashlar','#bda57f')
export const stone='#cfb892', trim='#e3cda6', dark='#917858', honey='#b69a70'
export const iron=material('iron','#403b33'), oak=material('wood','#614332')
const cuts=new Map()

// Extrude closed contours in their own plane. Normalised cutting patterns
// are shared across the chapel, nave and crossing lights.
export function cut(f,name,pattern,x,y,z,w,h,d,finish,azimuth=0,roll=0){
  let shape=cuts.get(name)
  if(!shape){
    const outline=pattern()
    shape=stockLoft('sevilla/'+name,[-.5,.5].map(t=>outline.map(([u,v])=>[u,v,t])))
    cuts.set(name,shape)
  }
  f.box(x,y,z,w,h,d,shape(finish),azimuth,roll)
}

const crown=pointed=>archPath(0,0,.5,1,pointed,14)
export function arc(f,x,y,z,w,h,d,colour,round=false){
  cut(f,round?'round':'ogive',()=>crown(!round),x,y,z,w,h,d,colour)
}
// Cap a void from spring to summit, preserving a continuous reveal.
export function spandrel(f,x,y,z,w,h,d,colour=wall,round=false){
  const p=round?'round':'point'
  for(const k of sides){
    cut(f,p+'-cheek'+k,()=>[
      ...crown(!round).filter(([u])=>k*u>=0),[k*.5,1]
    ],x,y,z,w,h,d,colour)
  }
}
export function arch(f,x,y,z,w,h,d,colour=trim,round=false){
  const shape=round?'roman':'mitre'
  cut(f,shape,()=>[
    ...crown(!round).map(([u,v])=>[u*1.065,v*1.052]),
    ...crown(!round).reverse().map(([u,v])=>[u*.935,v*.948])
  ],x,y,z,w,h,d,colour)
}
export function annulus(f,x,y,z,r,d,c,thin=false){
  const key=thin?'fillet':'rose'
  if(!cuts.has(key)){
    const lo=thin?.971:.914,hi=2-lo
    const rings=Array.from({length:thin?48:24},(_,i)=>{
      const t=2*pi*i/(thin?48:24)
      return [[lo,-.5],[hi,-.5],[hi,.5],[lo,.5]].map(([v,b])=>[v*Math.cos(t),v*Math.sin(t),b])
    })
    cuts.set(key,stockLoft('sevilla/'+key,rings,true))
  }
  f.box(x,y,z,r,r,d,cuts.get(key)(c))
}
// Six miniature lights over each of the crossing's double arches.
// The large historic rose and the four narrative roundels have their
// own full-scale tracery patterns and painted fields below.
const paints=['#285184','#963e42','#e6c26d','#b48852'].map(c=>material('stainedGlass',c))
export function wheel(f,x,y,r,n){
  f.cyl(x,y,0,r,r,.042,paints[0],24,0,pi/2)
  annulus(f,x,y,0,r,.102,trim)
  const q=pi*2/n
  for(let i=0;i<n;i++){
    const a=i*q,u=x+.638*r*Math.cos(a),v=y+.638*r*Math.sin(a)
    f.cyl(u,v,0,r*.252,r*.252,.057,paints[1+i%2],12,0,pi/2)
    annulus(f,u,v,0,r*.273,.081,stone)
  }
  f.cyl(x,y,0,r*.279,r*.279,.085,paints[3],12,0,pi/2)
  annulus(f,x,y,0,r*.312,.099,trim)
}

// An actual round cut through a square patch of the facade.
export function rose(f,centre,r,index){
  for(const k of sides){
    cut(f,'rose-corner'+k,()=>[...crown(false).filter(([u])=>k*u>=0),[k*.5,1]],
      0,centre,0,2*r,r,1.2,wall,0,pi)
  }
  spandrel(f,0,centre,0,2*r,r,1.2,wall,true)
  roseStone(f,centre,r,index)
  roseGlass(f,0,centre,0,r,index<3?12:0,index)
}

export function lancet(f,span,base,top,sill,w,h,index,n=w>4?4:3,door=0){
  const rise=w*.71, spring=sill+h-rise
  for(const k of sides){
    if(k*door>0){
      const u=Math.abs(door)
      for(const [a,b] of [[w/2,u-.453],[u+.453,span/2]])
        f.box(k*(a+b)/2,(base+top)/2,0,b-a,top-base,1.2,wall)
      f.box(door,(top+28.846)/2,0,.906,top-28.846,1.2,wall)
      for(const side of sides)f.box(door+side*.491,27.614,.633,.074,2.466,.115,trim)
      f.box(door,28.874,.648,1.157,.124,.146,trim)
    }else f.box(k*(span+w)/4,(base+top)/2,0,(span-w)/2,top-base,1.2,wall)
  }
  f.box(0,(base+sill)/2,0,w,sill-base,1.2,wall)
  f.box(0,(top+sill+h)/2,0,w,top-sill-h,1.2,wall)
  spandrel(f,0,spring,0,w,rise,1.2)
  const step=w/n,cap=.68*step
  windowStone(f,sill,spring,w,n,index)
  headGlass(f,0,spring,0,w,rise,index,n,cap)
  for(let i=0;i<n;i++){
    const x=(i+.5-n/2)*step
    lightGlass(f,x,sill,0,step,spring,cap,index+i)
  }
}

// Alternating open lobes under a continuous weathered coping.
export function crest(f,width,y,z=0){
  f.box(0,y,z,width,.25,.63,stone)
  f.box(0,y+.20,z,width,.145,.48,honey)
  f.box(0,y+1.14,z,width,.176,.49,trim)
  const n=Math.round(width/.94),step=width/n
  for(let i=0;i<n;i++){
    const x=(i+.5)*step-width/2
    annulus(f,x,y+.65,z,Math.min(.385,step*.424),.238,stone)
    f.box(x-step/2,y+.65,z,.102,.886,.25,stone)
  }
}
