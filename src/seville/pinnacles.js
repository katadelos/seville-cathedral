// St Mary's, Oxford, Radcliffe workshop. Its four-sided ogee buds
// have a turned-under tip and keep their profile against the sky.
import {Color} from 'three'
import {mouldings} from '../architecture/nearby.js'
import {revolve,loft,sweep,samples} from '../architecture/geometry/surfaces.js'
import {archPath} from '../architecture/profiles.js'
import {stoneTrace} from '../architecture/stoneTrace.js'

const pi=Math.PI,stone=new Color('#cbb28c'),cap=new Color('#e5cda3')
const warm=new Color('#a88a65'),ivory=new Color('#e9d6ae')
export function marySpike(g,h){
  const shape=[[0,.426],[.17,.426],[.25,.354],[.43,.354],[.5,.416],[.59,.416],[.66,.326],
    [h-.52,.08],[h-.49,.126],[h-.41,.126],[h-.36,.074],[h-.27,.182],[h-.2,.17],[h-.11,.075],[h,.018]]
  revolve(g,stone,shape,{start:Math.PI/4,steps:4,faceted:true,caps:true,range:1000})
  // Curled stone buds along each hip, tapering towards the fleuron.
  for(let j=0;j<5;j++){
    const t=(j+.32)/5,y=.66+t*(h-1.18),r=.326-.246*t
    for(let i=0;i<4;i++){
      const a=(i+.5)*Math.PI/2,c=Math.cos(a),s=Math.sin(a)
      const rings=[[r-.07,0,.06],[r+.08,.057,.079],[r+.111,.145,.051],[r+.062,.173,.022]]
        .map(([d,v,w])=>[[-w,0],[0,w],[w,0],[0,-w]].map(([u,b])=>[c*(d+b)-s*u,y+v,s*(d+b)+c*u]))
      loft(g,cap,rings,{range:1000})
    }
  }
}
// Pierced paired lights with a recessed return, cusps and a quatrefoil
// above the middle mullion. One cutting serves all four faces of a seat.
export function canopy(f){
  const quad=mouldings(f,800)
  const section=[[-.05,0],[-.05,.022],[-.015,.043],[.023,.043],[.05,.011],[.05,0]]
  for(let k=0;k<4;k++){
    const y=[.138,.209,1.822,1.921][k]
    revolve(f,k%2?cap:stone,[[y,.976],[y+.064,1.039],[y+.1,1.039],[y+.133,.963]],
      {start:pi/4,steps:4,faceted:true,range:800})
  }
  for(let j=0;j<4;j++){
    const a=j*pi/2,c=Math.cos(a),s=Math.sin(a)
    const pt=([x,y,z])=>[c*x+s*z,y,c*z-s*x]
    const draw=stoneTrace((col,...p)=>quad(col,...p.map(pt)))
    const lancets=[-1,1].map(k=>[ [.212*k-.175,.337],...archPath(.212*k,.987,.175,.377,true,6),[.212*k+.175,.337] ])
    const rose=samples(32,u=>{
      const b=2*pi*u,r=.142+.027*Math.cos(4*b)
      return [r*Math.cos(b),1.517+r*Math.sin(b)]
    },true)
    const front=[[-.581,.255],[.581,.255],[.581,1.94],[0,2.432],[-.581,1.94]]
    const cuts=[...lancets,rose]
    draw.plane(stone,.568,front,cuts)
    draw.plane(warm,.464,front,cuts)
    for(const hole of cuts)draw.bevel(cap,hole,.568,hole,.464)
    const mould=(points,z,col=cap)=>sweep(f,col,points.map(([x,y])=>pt([x,y,z])),section,
      {up:[s,0,c],closed:true,range:420})
    mould([[-.462,.29],...archPath(0,1.127,.462,.707,true,7),[.462,.29]],.588)
    mould([[-.665,1.86],[0,2.486],[.665,1.86]],.721,ivory)
    for(const k of [-1,1]){
      mould([[-.385+.212*(k+1),.325],...archPath(.212*k,.98,.179,.406,true,6),[.212*k+.179,.325]],.575)
      for(const d of [-1,1])mould([[k*.212+d*.164,1.036],[k*.212+d*.105,1.084],[k*.212+d*.084,1.155]],.576)
    }
    const [x,,z]=pt([.581,0,.581])
    revolve(f,cap,[[.246,.155],[.343,.155],[.397,.102],[1.545,.095],[1.626,.129],
      [1.743,.171],[1.762,.146],[1.849,.172]],{x,z,steps:8,faceted:true,range:650})
    for(const k of [-1,1]){
      const q=pt([.581+k*.088,0,.67])
      revolve(f,ivory,[[.332,.047],[1.628,.043]],{x:q[0],z:q[2],steps:6,range:300})
    }
  }
}
