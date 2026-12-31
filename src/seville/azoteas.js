import {X,Z} from './plan.js'
import {stockLoft} from '../architecture/geometry/stock.js'
import {fabric,material} from '../architecture/materials.js'

// The pavement surveyed in Monteas en las azoteas de la Catedral de
// Sevilla is herringbone brick laid with a slight fall in lime mortar.
// Keep a common set of sections for every vault. The outer leaves drain
// to recessed stone gutters rather than flowing over the pierced parapet.
const clay=['#c09375','#b28265','#b78366','#bc8c69','#bc8669','#b88b6e']
  .map(tint=>({tint,fabric:fabric('espiga',true,false,true)}))
const dust=material('ashlar','#cfb695'),mortar=material('ashlar','#9e8066')
const wet=material('ashlar','#745942'),edge=material('espiga','#a57856')
const stations=12
const camber=(u,v)=>(1-u*u)*(1-v*v)
const riseAt=(w,d,tier)=>Math.min(w,d)*(tier===0?.048:tier===2?.065:.057)

export function roofHeight(x,z){
  const i=X.findIndex(a=>a>=x)-1,j=Z.findIndex(a=>a>=z)-1
  const w=X[i+1]-X[i]-.404,d=Z[j+1]-Z[j]-.404
  const u=(2*x-X[i]-X[i+1])/w,v=(2*z-Z[j]-Z[j+1])/d
  const tier=i===5||j===3?2:j===0||j===6?0:1
  const y=[14.89,26.47,36.72][tier]
  return y+Math.max(.035,Math.abs(u)>=1||Math.abs(v)>=1?.119:riseAt(w,d,tier)*camber(u,v))
}

const cap=stockLoft('sevilla/azotea',Array.from({length:stations+1},(_,i)=>{
  const u=2*i/stations-1,x=u*.5
  return [[x,-.125,-.5],...Array.from({length:stations+1},(_,j)=>{
    const v=2*j/stations-1
    return [x,camber(u,v),v*.5]
  }),[x,-.125,.5]]
}))

// Return the edge course and the two low lips of a valley. Adjacent
// bays share the wash channel at their common edge.
function gutter(s,x,y,z,w,angle){
  s.box(x,y+.021,z,w,.05,.19,wet,angle)
  const n=Math.round(w/1.534)
  for(const k of [-1,1]){
    const offset=k*.153,dx=offset*Math.sin(angle),dz=offset*Math.cos(angle)
    s.box(x+dx,y+.033,z+dz,w,.067,.125,mortar,angle)
    for(let j=0;j<n;j++){
      const a=w*((j+.5)/n-.5)
      s.box(x+dx+a*Math.cos(angle),y+.093,z+dz-a*Math.sin(angle),w/n-.008,.062,.132,dust,angle)
    }
  }
}

export function azotea(s,x,y,z,w,d,i,j,tier,south,east){
  const W=w-.404,D=d-.404,seed=(i*71+j*13+i*j)%6
  const rise=riseAt(W,D,tier)
  s.box(x,y,z,W,rise,D,cap(clay[seed]))
  gutter(s,x,y,z-d/2,w,0)
  gutter(s,x-w/2,y,z,d,Math.PI/2)
  if(south)gutter(s,x,y,z+d/2,w,0)
  if(east)gutter(s,x+w/2,y,z,d,Math.PI/2)
  // The broad diagonal tile bands follow the curved faces exactly.
  // Keep a slight crown on each joint so it catches the morning sun.
  const seam=material('brick',seed%2?'#bd8966':'#ce9974')
  for(const k of [-1,1]){
    const p=t=>[x+t*W/2,y+rise*camber(t,t)-.018,z+k*t*D/2]
    for(let n=0;n<stations;n++)s.beam(...p(2*n/stations-1),...p(2*(n+1)/stations-1),.093,seam)
  }
  for(const k of [-1,1]){
    s.box(x,y+.027,z+k*(D/2-.085),W,.061,.203,edge)
    s.box(x+k*(W/2-.085),y+.028,z,.203,.064,D,edge)
    // Dressed stone saddles are set just clear of the flyer springers.
    for(const m of [-1,1]){
      const X=x+k*(W/2-.432),Z=z+m*(D/2-.437)
      s.box(X,y+.069,Z,.691,.111,.684,dust)
      s.box(X,y+.127,Z,.444,.015,.458,wet)
      for(let n=-1;n<=1;n++)s.box(X+n*.119,y+.14,Z,.033,.031,.445,mortar)
    }
  }
}
