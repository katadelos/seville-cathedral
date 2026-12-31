import {placed} from '../core/placement.js'
import {material} from '../architecture/materials.js'
import {repeatRelief} from '../architecture/nearby.js'
import {archivolt} from './archivolts.js'
import {pattern,vaultShop} from './nervios.js'
import {crossingTabernacles} from './cimborrio.js'
import {X,Z} from './plan.js'
import {furnish} from './furnishings.js'
import {pierRow,responds} from './piers.js'
import {pavement} from './pavement.js'

const pi=Math.PI, sides=[-1,1]
const stone=material('ashlar','#d6bb94')
// The 1918 Guía de Sevilla (p. 111) distinguishes the four lifts of the vault.
// Regularise the springs. Web, ribs and arcade meet on the same pier axes.
const sections=[
  {y:8.5, crown:14.17, ribWidth:.29},
  {y:17.25,crown:25.75,ribWidth:.36},
  {y:27.25,crown:36,ribWidth:.43},
  {y:27.25,crown:40.34,ribWidth:.49}
]
function lift(i,j){
  if(i===5&&j===3)return 3
  if(i===5||j===3)return 2
  return j===0||j===6?0:1
}

function piers(s){
  const rows=new Map()
  for(let i=1;i<X.length-1;i++)for(let j=1;j<Z.length-1;j++){
    const main=j===3||j===4,transept=i===5||i===6,high=main||transept
    const r=main&&transept?2.02:high?1.84:1.57,x=X[i],z=Z[j]
    if(!rows.has(r))rows.set(r,[])
    rows.get(r).push({x,z})
    // Two intersecting sections follow the octagonal foot closely.
    s.obstacle(x,z,2.17*r,1.48*r)
    s.obstacle(x,z,1.48*r,2.17*r)
    if(j===1||j===Z.length-2){
      s.box(x,7.1,Math.sign(z)*33.84,1.74,14.2,7.5,stone)
      s.obstacle(x,Math.sign(z)*33.84,1.74,7.5)
    }
  }
  for(const [r,places] of rows)pierRow(s,r,places)
  const tall=[],low=[]
  // Responds stop at the internal arris of the portals.
  for(const k of sides)for(let j=1;j<Z.length-1;j++){
    const z=Z[j],x=k*56.9,high=Math.abs(z)===8.5,top=high?27.25:17.25
    for(let t=-2;t<=2;t++){
      const a=x-k*(1-Math.abs(t)*.275)
      const group=high?tall:low
      group.push({x:a,z:z+t*.395})
    }
    s.box(x,top/2,z,1.25,top,2,stone)
    s.obstacle(x-k*.42,z,2.2,2.37)
  }
  for(const k of sides)for(const x of [2,19]){
    s.box(x,13.625,36.86*k,2.1,27.25,1.3,stone)
    for(let t=-1;t<=1;t++)tall.push({x:x+t*.44,z:36.24*k})
    s.obstacle(x,36.86*k,2.1,1.8)
  }
  responds(s,tall,27.25)
  responds(s,low,17.25)
}

function arcade(f,span,lo,hi){
  archivolt(f,span,sections[lo],lo,hi)
}

function drum(f){
  crossingTabernacles(f)
}

function vaulting(s){
  const bays=new Map(),arches=new Map()
  function add(map,key,place){
    if(!map.has(key))map.set(key,[])
    map.get(key).push(place)
  }
  function arch(x,z,span,yaw,a,b){
    const lo=Math.min(a,b),hi=Math.max(a,b)
    if(!lo&&!hi)return
    add(arches,[span,lo,hi].join('/'),{x,z,yaw})
    if(hi===3)drum(placed(s,x,z,yaw+(a>b?pi:0),0))
  }
  for(let i=0;i<X.length-1;i++)for(let j=0;j<Z.length-1;j++){
    const width=X[i+1]-X[i],depth=Z[j+1]-Z[j],x=X[i]+width/2,z=Z[j]+depth/2,k=lift(i,j)
    add(bays,[width,depth,k,pattern(i,j)].join('/'),{x,z})
    if(j)arch(x,Z[j],width,0,lift(i,j-1),k)
    if(i)arch(X[i],z,depth,pi/2,lift(i-1,j),k)
  }
  const shop=vaultShop(s)
  for(const [id,places] of bays){
    const [width,depth,k,type]=id.split('/')
    shop.bay(places,Number(width),Number(depth),sections[k],type)
  }
  shop.finish()
  for(const [id,places] of arches)repeatRelief(s,places,f=>arcade(f,...id.split('/').map(Number)))
}

export function interior(s){
  pavement(s)
  piers(s)
  vaulting(s)
  furnish(s)
}
