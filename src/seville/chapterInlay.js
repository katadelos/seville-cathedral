// Stone cutting for the Sala Capitular and Antecabildo. Geometry follows
// the municipal survey's Unesco_Catedral_1704 and 1701. The chapter's
// sixteen paired polylines are noted by Turismo Matemático, 12-X-2009.
import {material,reliefColour} from '../architecture/materials.js'
import {mouldings} from '../architecture/nearby.js'
import {stoneTrace,insetContour} from '../architecture/stoneTrace.js'

const {PI:pi,cos,sin}=Math,tau=2*pi
const each=(n,fn)=>{for(let i=0;i<n;i++)fn(i)}
const list=(n,fn)=>Array.from({length:n},(_,i)=>fn(i))
const mix=([x,y],[u,v],t)=>[x+(u-x)*t,y+(v-y)*t]
const rect=(x,z,w,h)=>[[x-w,z-h],[x+w,z-h],[x+w,z+h],[x-w,z+h]]
const polar=(r,t)=>[r*cos(t),r*sin(t)]
const stone=hex=>material('marble',hex)
const ivory=stone('#f3eada'),nero=stone('#292932'),red=stone('#ae654b')
const cloud=stone('#d4d0c2'),green=stone('#324946'),wax=stone('#dcc5a0')

// Individual pieces share their lower outline. The cut returns inwards
// 2.1 mm at the arris, including the margins of the inset lozenges.
// Leave out the buried faces. The thin bedding course fills every joint.
function cutter(f,w,d){
  f.box(0,.121,0,w,.015,d,material('paint','#615448'))
  const draw=mouldings(f,62)
  const trace=stoneTrace((paint,...points)=>draw(paint,...points.map(([x,z,y])=>[x,y,-z])))
  let slab=0
  function cut(col,border,...openings){
    const tone=reliefColour(col).multiplyScalar(.957+.046*sin(++slab*147.717))
    function edge(points,hole){
      let winding=0
      each(points.length,i=>{
        const [x,y]=points[i],[u,v]=points[(i+1)%points.length]
        winding+=x*v-u*y
      })
      const path=(winding<0)===hole?points:points.slice().reverse()
      const upper=insetContour(path,hole?-.0021:.0021)
      trace.bevel(tone,path,.128,upper,.133)
      return upper
    }
    trace.plane(tone,.133,edge(border,false),openings.map(p=>edge(p,true)))
  }
  return cut
}

function ring(cut,c,outer,inner,n){
  const slice=(path,i)=>{
    const k=path.length/n
    return list(k+1,j=>path[(i*k+j)%path.length])
  }
  each(n,i=>cut(c,[...slice(outer,i),...slice(inner,i).reverse()]))
}
function wheel(cut,r,flower){
  const circle=t=>list(128,i=>polar(t*r,i*tau/128))
  for(const [u,v,c] of [[1,.947,nero],[.947,.909,ivory],[.909,.848,flower?green:red],[.848,.803,ivory],[.803,.786,nero]]){
    ring(cut,c,circle(u),circle(v),16)
  }
  const scale=([x,y])=>[r*x,r*y]
  each(16,i=>{
    const a=tau*i/16,b=a+tau/16
    const arc=d=>list(9,j=>polar(r*d,a+(b-a)*j/8))
    const sector=[...arc(.786),...arc(.164).reverse()]
    if(flower){
      const petal=list(20,j=>{
        const t=j*tau/20,along=.48+.269*cos(t),cross=.085*sin(t)*(1+.44*cos(t)),v=(a+b)/2
        return scale([along*cos(v)-cross*sin(v),along*sin(v)+cross*cos(v)])
      })
      cut(ivory,sector,petal)
      cut(nero,petal)
    }else{
      const start=arc(.786),end=arc(.164)
      const tip=polar(r*.705,(a+b)/2)
      cut(nero,[start[0],tip,end[0]])
      cut(ivory,[...start,tip])
      cut(nero,[start[8],end[8],tip])
      cut(i%2?ivory:wax,[tip,...end.reverse()])
    }
  })
  ring(cut,ivory,circle(.164),circle(.139),8)
  cut(nero,circle(.139),circle(.088))
  cut(red,circle(.088))
}

export function chapterInlay(f,rx,rz){
  const cut=cutter(f,rx*2,rz*2)
  // Successive intersections of the left- and right-running joints.
  // Stagger by half one bay at each step out from the central oval.
  const levels=[.161,.205,.257,.319,.39,.475,.572,.684,.811]
  const last=levels.length-1
  const p=(i,j)=>[rx*levels[i]*cos(j*pi/16),rz*levels[i]*sin(j*pi/16)]
  const crop=(a,b)=>mix(a,b,.205)
  each(levels.length,i=>each(16,bay=>{
    const j=2*bay+(i%2),v=p(i,j+1)
    const neighbors=[]
    if(i)neighbors.push(p(i-1,j+2),p(i-1,j))
    if(i<last)neighbors.push(p(i+1,j),p(i+1,j+2))
    const link=neighbors.map(u=>crop(v,u))
    if(!i||i===last)link.push(v)
    cut(i%2?red:nero,link)
    if(!i||i===last){
      const a=p(i,j-1),b=p(i,j+1),k=p(i?last-1:1,j)
      cut(i?ivory:cloud,[a,b,crop(b,k),crop(k,b),crop(k,a),crop(a,k)])
      return
    }
    const diamond=[p(i-1,j),p(i,j+1),p(i+1,j),p(i,j-1)]
    const octagon=diamond.flatMap((a,k)=>[crop(a,diamond[(k+3)%4]),crop(a,diamond[(k+1)%4])])
    const middle=mix(diamond[0],diamond[2],.496)
    const shrink=(path,t)=>path.map(q=>mix(middle,q,t))
    const frame=shrink(octagon,.784),centre=shrink(diamond,.372)
    cut(nero,octagon,frame)
    cut(ivory,frame,centre)
    cut(i%2?red:nero,centre)
  }))
  // The outside fillets follow the curve of the leather-covered bench.
  // The polygons at either end of the field are tangent to its borders.
  const end=i=>list(16,j=>p(i,2*j+1))
  const ellipse=(r,m=192)=>list(m,j=>[rx*r*cos(j*tau/m+pi/16),rz*r*sin(j*tau/m+pi/16)])
  let prev=end(last)
  for(const [r,c,n] of [[.819,ivory,16],[.837,nero,32],[.856,ivory,32],[.873,red,32],[.884,nero,48],[.907,cloud,48],[.985,ivory,48]]){
    const q=ellipse(r)
    ring(cut,c,q,prev,n)
    prev=q
  }
  // Each spandrel outside the oval is cut right to the rectangular
  // threshold, so the chapter passage has marble underfoot throughout.
  const outer=list(192,i=>{
    const a=i*tau/192+pi/16,d=Math.max(Math.abs(cos(a)),Math.abs(sin(a)))
    return [rx*cos(a)/d,rz*sin(a)/d]
  })
  ring(cut,cloud,outer,prev,48)
  // The wall has a metre of depth, and the northernmost tangent of
  // the oval stops just short of its reveal.
  const threshold=(8+rz)/2,depth=(8-rz)/2
  f.box(-5.5,.121,-threshold,2.3,.015,2*depth,material('paint','#615448'))
  const jamb=rect(-5.5,threshold,1.15,depth)
  const border=rect(-5.5,threshold,1,depth-.1)
  const field=rect(-5.5,threshold,.953,depth-.147)
  ring(cut,cloud,jamb,border,4)
  ring(cut,nero,border,field,4)
  for(const k of [-1,1]){
    const x=-5.5+k*.4765
    const panel=rect(x,threshold,.4765,depth-.147)
    const lozenge=list(4,i=>[x+.351*cos(i*pi/2),threshold+.351*sin(i*pi/2)])
    cut(ivory,panel,lozenge)
    cut(red,lozenge)
  }
  const oval=t=>list(128,i=>[rx*t*cos(i*tau/128+pi/16),rz*t*sin(i*tau/128+pi/16)])
  ring(cut,nero,end(0),oval(.149),16)
  ring(cut,ivory,oval(.149),oval(.128),16)
  ring(cut,red,oval(.128),oval(.118),16)
  const core=oval(.118)
  each(16,i=>{
    const x=core[8*i],y=core[(8*i+8)%128],u=core[8*i+4]
    const arc=list(9,j=>core[(8*i+j)%128])
    const q=mix([0,0],u,.841),a=mix([0,0],x,.311),b=mix([0,0],y,.311)
    cut(ivory,[a,x,q]);cut(ivory,[b,q,y])
    cut(nero,[q,...arc])
    cut(i%2?red:nero,[a,q,b])
  })
  const hub=list(16,i=>mix([0,0],core[8*i],.311))
  const cameo=oval(.022)
  ring(cut,ivory,hub,cameo,16);cut(red,cameo)
}

export function anteInlay(f){
  const cut=cutter(f,11,11)
  // Mitred double filet, returned into all six doorways.
  let outer=5.5
  for(const [inner,c] of [[5.24,cloud],[5.044,nero],[4.969,ivory],[4.803,red],[4.71,ivory],[4.591,nero],[4.478,ivory]]){
    each(4,i=>{
      const side=(r,t)=>[[-r+2*r*t,-r],[r,-r+2*r*t],[r-2*r*t,r],[-r,r-2*r*t]][i]
      each(10,j=>cut(c,[side(outer,j/10),side(outer,(j+1)/10),side(inner,(j+1)/10),side(inner,j/10)]))
    })
    outer=inner
  }
  const center=2.353,r=outer-center
  for(const k of [-1,1]){
    const set=(c,...loops)=>cut(c,...loops.map(loop=>loop.map(([x,y])=>[x,y+k*center])))
    const oct=t=>list(8,i=>polar(r*t/cos(pi/8),(2*i+1)*pi/8))
    const path=t=>list(128,i=>polar(t*r,i*tau/128+pi/8))
    // Four clipped corners and the narrow red fillet enclosing the wheel.
    for(const d of [-1,1])for(const v of [-1,1]){
      const a=d*r,b=v*r
      set(nero,[[a,b],[a,b*.41421356237],[a*.41421356237,b]])
    }
    let prev=oct(1)
    for(const [t,c] of [[.938,ivory],[.806,nero],[.777,red],[.723,ivory]]){
      const q=oct(t)
      ring(set,c,prev,q,8)
      prev=q
    }
    ring(set,ivory,prev,path(.613),8)
    wheel(set,.613*r,k<0)
    // Side aprons are kept separate from the circular compass. This
    // lets the octagon retain its proportions in the wider model bay.
    for(const d of [-1,1]){
      const x=d*(outer+r)*.5,hw=(outer-r)*.5
      const edge=rect(x,0,hw,r),frame=rect(x,0,hw-.117,r-.117)
      ring(set,nero,edge,frame,4)
      let a=frame
      for(const [delta,c] of [[.29,ivory],[.352,red],[.427,nero]]){
        const b=rect(x,0,hw-delta,r-delta)
        ring(set,c,a,b,4)
        a=b
      }
      for(const t of [-1,1]){
        const z=t*(r-.427)*.5,y=(r-.427)*.5,w=hw-.427
        const rhombus=[[x-w,z],[x,z-y],[x+w,z],[x,z+y]]
        const corners=rect(x,z,w,y)
        each(4,i=>set(i%2?cloud:ivory,[corners[i],rhombus[i],rhombus[(i+1)%4]]))
        const inner=rhombus.map(p=>mix([x,z],p,.69))
        ring(set,nero,rhombus,inner,4)
        set(t===d?red:green,inner)
      }
    }
  }
  const strip=center-r
  const sides=rect(0,0,outer,strip),a=rect(0,0,outer-.232,strip-.052)
  ring(cut,nero,sides,a,4)
  ring(cut,ivory,a,rect(0,0,outer-.362,strip-.099),4)
  each(12,i=>{
    const w=(outer-.362)/12
    cut(i%2?red:cloud,rect((i-5.5)*w*2,0,w,strip-.099))
  })
}
