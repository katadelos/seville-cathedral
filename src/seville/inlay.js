// Assemble the cut faces on one datum. Cut partial stones against the
// fillets and ledger slabs instead of drawing the inlay over a floor.
import {reliefColour} from '../architecture/materials.js'
import {mouldings} from '../architecture/nearby.js'

const jasper=colour=>reliefColour(colour,'marble')
// The renderer takes the orientation of the vein from the stone tint.
// Sort into small lots, then choose a different cut for adjacent slabs.
function lots(...colors){
  return [-.019,.012,-.009,.023,0].flatMap(scale=>
    colors.map(c=>jasper(c).multiplyScalar(1+scale)))
}
function select(stones,i,j){
  const lot=(i+2*j+1020)%5
  const shade=Math.floor(3011*Math.abs(Math.sin(87.129*i+31.997*j+5.71)))%7
  return stones[lot*7+shade]
}
const cream=lots('#f4eddc','#ede5db','#eeeddf','#e2e5dd','#f7efdf','#e4dbce','#edebdd')
const grey=lots('#6e6e6c','#66696a','#747476','#798080','#575957','#868584','#636970')
const ochre=lots('#d2904f','#d49a51','#c68946','#c58842','#ce934a','#bd8c4f','#cb9651')
const slate=jasper('#414957'),ivory=jasper('#efe4d0'),stone=jasper('#797d80'),black=jasper('#292f36')
const brass=reliefColour('#c0924e','brass')
const rect=(x,z,w,d)=>[[x,z],[x,z+d],[x+w,z+d],[x+w,z]]

function cut(points,k,v,sign){
  let a=points.at(-1),out=[]
  for(const b of points){
    if((a[k]-v)*(b[k]-v)<0){
      const t=(v-a[k])/(b[k]-a[k])
      out.push([a[0]+t*(b[0]-a[0]),a[1]+t*(b[1]-a[1])])
    }
    if(sign*(b[k]-v)>=0)out.push(b)
    a=b
  }
  return out
}

function fitted(f,y){
  const pen=mouldings(f,115)
  return function lay(c,pts){
    const at=([x,z])=>[x,y,z]
    const a=at(pts[0]),b=at(pts[1]),d=at(pts[2])
    if(pts.length===4)pen(c,a,b,d,at(pts[3]))
    else{
      pen(c,a,b,d)
      for(let j=3;j<pts.length;j++)pen(c,a,at(pts[j-1]),at(pts[j]))
    }
  }
}

function field(lay,x1,z1,x2,z2,ledgers=[]){
  return (tint,pts)=>{
    let l=Infinity,r=-Infinity,a=Infinity,b=-Infinity
    for(const [x,z] of pts){
      l=Math.min(x,l);r=Math.max(x,r);a=Math.min(z,a);b=Math.max(z,b)
    }
    if(l>=x2||r<=x1||a>=z2||b<=z1)return
    if(l<x1)pts=cut(pts,0,x1,1)
    if(r>x2)pts=cut(pts,0,x2,-1)
    if(a<z1)pts=cut(pts,1,z1,1)
    if(b>z2)pts=cut(pts,1,z2,-1)
    if(pts.length<3)return
    for(const [x,z,w,d] of ledgers){
      if(l>=x+w||r<=x||a>=z+d||b<=z)continue
      // Each inner corner belongs to one course only.
      for(const [k,v,s] of [[0,x,-1],[0,x+w,1],[1,z,-1],[1,z+d,1]]){
        const outside=cut(pts,k,v,s)
        if(outside.length>=3)lay(tint,outside)
        pts=cut(pts,k,v,-s)
        if(pts.length<3)break
      }
      return
    }
    lay(tint,pts)
  }
}

// A mitred border cut from successive bands. The diagonal joints run
// to the corners. Long fillets use short lengths of the same stone.
function border(lay,x,z,w,d,bands){
  for(const [width,finish] of bands){
    const outer=rect(x,z,w,d)
    x+=width;z+=width;w-=2*width;d-=2*width
    const inner=rect(x,z,w,d)
    for(let i=0;i<4;i++){
      const next=(i+1)%4,n=Math.max(1,Math.round((i%2?w:d)/.823))
      const p=(ring,t)=>ring[i].map((v,j)=>v+t*(ring[next][j]-v))
      for(let j=0;j<n;j++){
        const u=(j+.0015)/n,v=(j+.9985)/n
        const c=Array.isArray(finish)?select(finish,j,i):finish
        lay(c,[p(outer,u),p(outer,v),p(inner,v),p(inner,u)])
      }
    }
  }
  return [x,z,w,d]
}

function ledger(lay,box){
  const [x,z,w,d]=border(lay,...box,[[.022,black],[.194,grey],[.021,slate],[.016,brass],[.01,black]])
  // Brass corner pins let into the slab. Each diamond occupies its
  // own square at the ends of two long, unbroken lengths.
  const u=.105
  lay(cream[0],rect(x+u,z,w-2*u,d))
  for(const a of [x,x+w-u]){
    lay(cream[0],rect(a,z+u,u,d-2*u))
    for(const b of [z,z+d-u]){
      const corners=rect(a,b,u,u)
      const pin=[[a+u*.5,b+.018],[a+.018,b+u*.5],[a+u*.5,b+u-.018],[a+u-.018,b+u*.5]]
      for(let i=0;i<4;i++){
        const j=(i+1)%4
        lay(cream[0],[corners[i],corners[j],pin[j],pin[i]])
      }
      lay(brass,pin)
    }
  }
}

// Sagrario. Street View, May 2014, -HSYPFOSv8ieGqI3AKqskA. Adjacent
// courses of dark and light lozenges turn through sixty degrees. The
// corners meet at the zig-zag, with the colours switched in every row.
export function parishPaving(f,crossing){
  const lay=fitted(f,.12)
  const graves=[[-.809,crossing-1.193,1.618,2.386],[-.683,-59.247,1.366,2.314],
    [-.666,-47.412,1.332,2.194]]
  for(const box of graves)ledger(lay,box)
  const [x,z,w,d]=border(lay,-12.65,-91.803,25.3,53.792,[
    [.482,cream],[.044,slate],[.108,grey],[.036,ivory],[.022,black]])
  const put=field(lay,x,z,x+w,z+d,graves)
  const n=154,h=d/n,pitch=h*2/Math.sqrt(3),j=.00148
  const half=Math.ceil(w/(2*pitch))+1
  for(let m=0;m<n;m++){
    const a=z+m*h,b=a+h,k=m%2?1:-1,shift=k*(pitch*.25-j*.57)
    for(let i=-half;i<=half;i++){
      const u=i*pitch+j,v=u+pitch-j
      const list=(m+i)%2?cream:grey
      put(select(list,i,m),[[u+shift,a+j],[u-shift,b-j],[v-shift,b-j],[v+shift,a+j]])
    }
  }
}

// Sacristía Mayor. Street View, May 2014, rrXY5S1nDxgbYEnZvGtuWg.
// Squares on the diagonal joined by narrow slips of grey and honey.
// The shoulders share one cut. The last slips are sawn to the band.
export function treasuryPaving(f,x,z,w,d,top=.12,u=.356,v=.264){
  const lay=fitted(f,top)
  const bands=top>.2?[[.057,grey],[.08,cream],[.018,black]]:
    [[.278,cream],[.021,black],[.088,grey],[.027,ivory],[.037,ochre],[.019,slate]]
  const [left,north,width,depth]=border(lay,x-w/2,z-d/2,w,d,bands)
  const put=field(lay,left,north,left+width,north+depth)
  const nx=Math.ceil(w/(4*u))+1,nz=Math.ceil(d/(2*(u+v)))+1
  const j=.00146,t=j*Math.SQRT2
  for(let k=-nz;k<=nz;k++)for(let i=-nx;i<=nx;i++){
    const a=x+u*(i*2+Math.abs(k%2)),b=z+(u+v)*k
    put(select(cream,i,k),[[a,b-u+t],[a-u+t,b],[a,b+u-t],[a+u-t,b]])
    for(const l of [-1,1]){
      const c=a+l*j,e=a+l*(u-j)
      const q=[[e,b+t+j],[e,b+v-t+j],[c,b+u+v-t-j],[c,b+u+t-j]]
      put(l===-1?select(grey,k,i):select(ochre,i+1,k),l===1?q.reverse():q)
    }
  }
}
