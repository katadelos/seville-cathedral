import {reliefColour} from '../architecture/materials.js'
import {mouldings} from '../architecture/nearby.js'
import {random} from '../landscape/v2/random.js'

// A stepped roof silhouette behind the junction screens. Only the visible
// folds of tile and limewash are drawn, in a single relief sheet. There is
// no second street plan beyond the walkable precinct.
export function horizon(frame){
  const draw=mouldings(frame,640),rand=random(1914)
  const washes=['#d7c4a6','#c39670','#cdb390','#e3d1b2','#c7ac88'].map(c=>reliefColour(c,'render'))
  const roofs=['#a5654b','#ac7254','#af6c49','#b78368','#c2ab89','#b58e6e'].map(c=>reliefColour(c,'tile'))
  const palette=list=>list[Math.floor(list.length*rand())]
  const skyline=[
    [-99,-121],[-80,-134],[75,-134],[84,-100],[141,-79],[157,-48],[152,-9],[119,9],[139,62],
    [141,101],[105,124],[94,171],[38,179],[-45,179],[-67,110],[-104,94],[-107,-87]
  ]
  const point=([x,z],scale)=>[scale*x,scale*z]
  const lerp=([x,z],[X,Z],t)=>[x+(X-x)*t,z+(Z-z)*t]
  const v=([x,z],h)=>[x,h,z]
  function strip(a,b,A,B,h,H){
    const plaster=palette(washes),tile=palette(roofs)
    const e=v(a,h),f=v(b,h),g=v(A,h),k=v(B,h)
    draw(plaster,v(a,-.15),e,f,v(b,-.15))
    draw(plaster,v(A,-.15),g,e,v(a,-.15))
    draw(plaster,v(b,-.15),f,k,v(B,-.15))
    const l=v(lerp(a,A,.48),H),r=v(lerp(b,B,.48),H)
    draw(tile,e,l,r,f)
    draw(tile,l,g,k,r)
    draw(plaster,e,g,l)
    draw(plaster,k,f,r)
  }
  for(let ring=0;ring<13;ring++){
    const scale=1+ring*.113
    for(let j=0;j<skyline.length;j++){
      const a=skyline[j],b=skyline[(j+1)%skyline.length]
      const n=Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])*scale/(10+6*rand()))
      for(let i=0;i<n;i++){
        const l=lerp(a,b,i/n),r=lerp(a,b,(i+1)/n)
        const h=7.5+rand()*(ring?7.9:3.6)
        const depth=scale+.115
        strip(point(l,scale),point(r,scale),point(l,depth),point(r,depth),h,h+(rand()<.58?1.2+1.5*rand():.127))
        if(rand()<.23){
          const L=lerp(l,r,.2),R=lerp(l,r,.49),H=h+3+3*rand()
          strip(point(L,scale+.042),point(R,scale+.042),point(L,scale+.068),point(R,scale+.068),H,H+.72)
        }
      }
    }
  }
}
