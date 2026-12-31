import {material,reliefColour} from '../architecture/materials.js'
import {stoneTrace} from '../architecture/stoneTrace.js'
import {mouldings,repeatRelief} from '../architecture/nearby.js'
import {placed} from '../core/placement.js'
import {X,Z} from './plan.js'

// The nave and crossing are separately laid. Across the aisles every
// second stone is set on the diagonal, leaving four green spandrels.
// Oxford Street View, May 2014. The crossing and the west face of the
// choir preserve two different layouts of marble slabs and infill.
const colours=values=>values.map(c=>reliefColour(c,'marble'))
const whites=colours(['#eee4cb','#f6edd5','#f2ebda','#e3dac7','#f8eddb'])
const greens=colours(['#444f47','#54544d','#424c46','#57594d','#414843'])
const ochres=colours(['#c28137','#cb8d45','#d5a354','#b77c38','#dda755'])
const circle=(n,emit)=>Array.from({length:n},(_,i)=>emit(2*Math.PI*i/n,i))

function flags(f,w,d,seed,small,phase){
  const draw=mouldings(f,380),pitch=small?.514:.726
  const nx=Math.round(w/pitch),nz=Math.round(d/pitch)
  const tx=w/nx,tz=d/nz
  for(let i=0;i<nx;i++)for(let j=0;j<nz;j++){
    const x=-w/2+i*tx,z=-d/2+j*tz,X=x+tx-.003,Z=z+tz-.003
    const a=[x,.12,z],b=[x,.12,Z],c=[X,.12,Z],e=[X,.12,z]
    const p=(i*i+j*3+seed+i*j)%5
    if((i+j+phase)%2){
      const x1=(x+X)/2,z1=(z+Z)/2
      const m=[x,.12,z1],n=[x1,.12,Z],o=[X,.12,z1],q=[x1,.12,z]
      draw(whites[p],m,n,o,q)
      draw(greens[p],a,m,q)
      draw(greens[(p+1)%5],b,n,m)
      draw(greens[(p+2)%5],c,o,n)
      draw(greens[(p+3)%5],e,q,o)
    }else draw(whites[p],a,b,c,e)
  }
}

const {cos,sin,PI:pi}=Math
const list=(n,fn)=>Array.from({length:n},(_,i)=>fn(i))
const rectangle=(x,z,a,b)=>[[x-a,z-b],[x+a,z-b],[x+a,z+b],[x-a,z+b]]
const rotate=(path,a,x=0,z=0)=>path.map(([u,v])=>[x+u*cos(a)-v*sin(a),z+u*sin(a)+v*cos(a)])
const radial=(r,n=28,angle=0,x=0,z=0)=>circle(n,a=>[x+r*cos(a+angle),z+r*sin(a+angle)])
const flower=(r,n,dip=.15,angle=0)=>circle(n*10,a=>{
  const k=r*(1-dip+dip*cos(n*(a-angle)))
  return [k*cos(a),k*sin(a)]
})
const shrink=(ring,s)=>ring.map(([u,v])=>[u*s,v*s])
const cream=whites[1],serpentine=greens[2],honey=ochres[4]

// Cut each adjoining species of marble to the same contour. The
// boundary between two colours has no overlapping faces or painted mask.
function cutter(f){
  const draw=mouldings(f,135)
  const trace=stoneTrace((c,...points)=>draw(c,...points.map(([x,z,y])=>[x,y,-z])))
  let piece=0
  return (c,edge,...holes)=>{
    const k=1+.058*sin(++piece*19.37)
    trace.plane(c.clone().multiplyScalar(k),0,edge,holes)
  }
}

// Quarter curl with a rolled tip. Rotate the paired leaves around the
// flower at the centre of each slab and again in the side frieze.
function scroll(x,z,s,k,angle=0){
  const path=list(20,i=>{
    const u=i/19,a=5.61*u-.644,r=s*(1-.863*u)
    const w=s*(.065+.062*sin(pi*u)+.066*u)
    return [a,r,w]
  })
  const side=t=>path.map(([a,r,w])=>[x+(r+t*w)*cos(a),k*(z+(r+t*w)*sin(a))])
  return rotate([...side(1),...side(-1).reverse()],angle)
}

function rosette(cut,r,first,second){
  const edge=flower(r,8,.1,pi/8),hub=radial(.282*r,20)
  const eyes=circle(4,a=>radial(.131*r,10,0,.612*r*cos(a),.612*r*sin(a)))
  cut(first,edge,hub,...eyes)
  for(const point of eyes)cut(second,point)
  cut(second,hub)
  return edge
}

// A square cartouche with a rounded projection on each axis. The
// narrow bridges carry the dark marble continuously to the next bay.
function cartouche(){
  const quarter=[[.921,0],...list(11,i=>[.615+.306*cos((i+1)*pi/22),.306*sin((i+1)*pi/22)]),
    [.596,.306],[.596,.596],[.306,.596],[.306,.615],
    ...list(10,i=>[.306*cos((i+1)*pi/22),.615+.306*sin((i+1)*pi/22)])]
  return list(4,i=>rotate(quarter,i*pi/2)).flat()
}
function floralSquare(f,rich,west){
  const cut=cutter(f)
  const ground=cartouche(),inner=shrink(ground,.84)
  const dark=west?ochres[1]:serpentine
  const edge=rectangle(0,0,.999,.999)
  const outer=list(4,i=>rotate([[.997,.077],[.909,.077],...ground.slice(2,25),
    [.077,.909],[.077,.997]],i*pi/2)).flat()
  cut(west?greens[1]:whites[2],edge,outer)
  cut(dark,outer,inner)
  if(!rich){
    cut(cream,inner,rosette(cut,.252,honey,whites[0]))
    return
  }
  const rim=radial(.217),core=radial(.175)
  cut(serpentine,rim,core)
  cut(cream,core,rosette(cut,.135,ochres[1],whites[3]))
  const leaves=[]
  for(let i=0;i<4;i++){
    const a=i*pi/2
    for(const k of [-1,1]){
      const curl=scroll(.329,.119,.103,k,a)
      cut(ochres[2],curl)
      leaves.push(curl)
    }
    const bud=rotate([[.443,0],[.516,-.035],[.536,-.082],[.593,-.113],[.569,-.058],
      [.624,-.032],[.707,0],[.624,.032],[.569,.058],[.593,.113],[.536,.082],[.516,.035]],a)
    cut(ochres[0],bud)
    leaves.push(bud)
    const corner=rotate(flower(.097,4,.149),a,.315*(cos(a)-sin(a)),.315*(cos(a)+sin(a)))
    cut(ochres[2],corner)
    leaves.push(corner)
  }
  cut(cream,inner,rim,...leaves)
}

// A continuous pale runner of green volutes and opposed amber buds.
function scrollBorder(f){
  const cut=cutter(f),traces=[]
  for(const k of [-1,1]){
    const end=rotate([[.586,0],[.696,-.135],[.721,-.063],[.904,0],[.721,.063],[.696,.135]],k>0?0:pi)
    cut(ochres[1],end)
    traces.push(end)
    for(const j of [-1,1]){
      const curl=scroll(.352,.134,.118,j,k<0?pi:0)
      cut(serpentine,curl)
      traces.push(curl)
      const petal=[[.142,.199],[.217,.218],[.269,.282],[.261,.347],[.189,.414],
        [.128,.436],[.058,.422],[.016,.388],[.004,.358],[.052,.372],[.108,.369],
        [.157,.343],[.18,.306],[.143,.265],[.092,.241]].map(([u,v])=>[u*k,v*j])
      cut(serpentine,petal)
      traces.push(petal)
    }
  }
  cut(whites[2],rectangle(0,0,.999,.514),rosette(cut,.206,honey,cream),...traces)
}

function diaper(f,round){
  const cut=cutter(f)
  const edge=rectangle(0,0,.998,.998),line=rectangle(0,0,.913,.913)
  cut(cream,edge,line)
  if(!round){
    const lozenge=radial(.9,4)
    cut(greens[0],line,lozenge)
    cut(whites[0],lozenge)
    return
  }
  const eye=radial(.342,40),a=Math.asin(.073/.52)
  const bridge=circle(4,t=>rotate([[.912,.073],...list(11,i=>{
    const b=a+(pi/2-2*a)*i/10
    return [.52*cos(b),.52*sin(b)]
  }),[.073,.912]],t)).flat()
  cut(greens[1],line,bridge)
  cut(cream,bridge,eye)
  cut(greens[4],eye)
}

function octagon(f){
  const cut=cutter(f)
  const frame=radial(.976,48),outer=radial(.841,48),oct=radial(.477,8,pi/8),button=radial(.142,8,pi/8)
  cut(whites[2],rectangle(0,0,.999,.999),frame)
  cut(serpentine,frame,outer)
  const panels=circle(8,a=>rotate([[.542,-.176],[.542,.176],
    ...list(6,i=>[.83*cos(.307-i*.1228),.83*sin(.307-i*.1228)])],a))
  cut(greens[1],outer,oct,...panels)
  for(let i=0;i<8;i++)cut(whites[i%5],panels[i])
  cut(cream,oct,button)
  cut(ochres[1],button)
}

// The designs repeat, so cut a template once at unit scale. The
// world-coordinate marble grain runs independently over every repeat.
function processional(s){
  const die={simple:f=>floralSquare(f,false,false),rich:f=>floralSquare(f,true,false),
    trefoil:f=>floralSquare(f,false,true),flower:f=>floralSquare(f,true,true),octagon,
    circle:f=>diaper(f,true),lozenge:f=>diaper(f,false),scroll:scrollBorder}
  const groups=new Map()
  const draw=mouldings(s,135)
  function stone(x,z,w,d,c){
    draw(c,[x,.12,z],[x,.12,z+d],[x+w,.12,z+d],[x+w,.12,z])
  }
  function put(id,x,z,scale,yaw=0){
    if(!groups.has(id))groups.set(id,[])
    groups.get(id).push({x,z,scale,y:.12,yaw})
  }
  function grid(x,z,w,d,n,m){
    const a=w/n,b=d/m
    for(let i=0;i<n;i++)for(let j=0;j<m;j++){
      const u=x+i*a,v=z+j*b,r=.073,p=i+j*3
      stone(u,v,r,b,greens[(p+1)%5])
      stone(u+a-r,v,r,b,greens[(p+2)%5])
      stone(u+r,v,a-2*r,r,greens[(p+3)%5])
      stone(u+r,v+b-r,a-2*r,r,greens[(p+4)%5])
      stone(u+r,v+r,a-2*r,b-2*r,whites[p%5])
    }
  }
  // The crossing. All four margins meet in 1.5 metre corner blocks.
  for(let i=-3;i<=3;i++)for(let j=-3;j<=3;j++)
    put((i+j)%2?'simple':'rich',10.5+i*2,j*2,1)
  for(const k of [-1,1]){
    for(let i=-3;i<=3;i++){
      put('scroll',10.5+2*i,k*7.775,1)
      put('scroll',10.5+k*7.775,2*i,1,pi/2)
      for(const [a,b,c] of [[7,7.086,greens[0]],[7.086,7.261,ochres[2]],
        [8.289,8.429,greens[1]],[8.429,8.5,whites[2]]]){
        const z=k>0?a:-b
        stone(9.5+i*2,z,2,b-a,c)
        stone(10.5+z,2*i-1,b-a,2,c)
      }
    }
    for(const j of [-1,1])put('octagon',10.5+k*7.75,j*7.75,.75)
  }
  // West of the choir. The pale rectangular flags are separated by
  // full bands of serpentine, then the wheel and lozenge register.
  for(const x of [-52,-40,-28]){
    for(let i=0;i<6;i++)for(const k of [-1,1])
      put((i+(k>0))%2?'trefoil':'flower',x+1.5*(i-2.5),k*.75,.75)
    for(const k of [-1,1]){
      grid(x+(k>0?4.5:-6),-1.5,1.5,3,2,3)
      stone(x-6,k>0?1.5:-1.7,12,.2,greens[2])
      grid(x-4.5,k>0?1.7:-4.5,9,2.8,6,2)
      for(let i=-4;i<=4;i++)put(i%2?'lozenge':'circle',x+i,5*k,.5)
      for(let i=-1;i<=1;i++)put('octagon',x+3*i,7*k,1.5)
      for(const j of [-1,1]){
        // A dark fillet separates the flagstones from the end rail.
        stone(x+(j>0?4.5:-4.64),k>0?1.7:-8.5,.14,6.8,greens[2])
        for(let i=0;i<5;i++)put(i%2?'lozenge':'circle',x+j*5.32,k*(2.38+i*1.36),.68)
      }
    }
  }
  for(const [name,places] of groups)repeatRelief(s,places,die[name])
}

export function pavement(s){
  s.box(0,.052,0,116,.131,76,material('marble','#676557'))
  processional(s)
  // Keep the stagger in phase across the bay joints. The outer
  // chapels have a smaller gauge than the aisles and south transept.
  let row=0
  for(let j=0;j<Z.length-1;j++){
    const d=Z[j+1]-Z[j]
    let column=0,chapel=0
    for(let i=0;i<X.length-1;i++){
      const w=X[i+1]-X[i],x=X[i]+w/2,z=Z[j]+d/2
      const small=(j===0||j===6)&&i!==5
      const phase=row+(small?chapel:column)
      if(j!==3||i>=3&&i!==5)flags(placed(s,x,z,0,0),w,d,13*i+j,small,phase)
      column+=Math.round(w/.726)
      chapel+=Math.round(w/.514)
    }
    row+=Math.round(d/.726)
  }
}
