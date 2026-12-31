// From the Oxford world compiler. Keep the weld, rigid registration and
// silhouette constraints common to both sets of architectural drawings.
import * as T from 'three'
import {MeshoptSimplifier as simplify} from 'meshoptimizer'

// Relief is authored face by face. Weld only after computing normals,
// comparing all nine Float32 components bit for bit. Keep triangle order,
// sharp arrises and colour seams, even where the positions coincide.
function weldRelief(g){
  const {position,color,normal}=g.attributes
  if(!g.index||!position||!color||!normal||Object.keys(g.attributes).length!==3)return
  const n=position.count,attributes=[position,color,normal]
  if(n<32||attributes.some(a=>a.count!==n||a.itemSize!==3||!(a.array instanceof Float32Array)))return
  const columns=attributes.map(({array:a})=>new Uint32Array(a.buffer,a.byteOffset,a.length))
  const [p,c,v]=columns
  const table=new Uint32Array(2**Math.ceil(Math.log2(2*n))),mask=table.length-1
  const ids=new Uint32Array(n)
  let count=0
  for(let i=0;i<n;i++){
    const a=i*3
    let hash=Math.imul(p[a],31)+p[a+1]
    hash=Math.imul(hash,31)+p[a+2]
    let slot=Math.imul(hash^(hash>>>16),0x9e3779b1)&mask
    while(table[slot]){
      const b=(table[slot]-1)*3
      if(p[a]===p[b]&&p[a+1]===p[b+1]&&p[a+2]===p[b+2]&&
         v[a]===v[b]&&v[a+1]===v[b+1]&&v[a+2]===v[b+2]&&
         c[a]===c[b]&&c[a+1]===c[b+1]&&c[a+2]===c[b+2])break
      slot=(slot+1)&mask
    }
    if(!table[slot]){
      table[slot]=++count
      if(count<=i)for(const data of columns)data.copyWithin((count-1)*3,a,a+3)
    }
    ids[i]=table[slot]-1
  }
  if(count===n)return
  for(const [name,a] of Object.entries(g.attributes))
    g.setAttribute(name,new T.BufferAttribute(a.array.subarray(0,count*3),3,a.normalized))
  const index=g.index.array,Index=count<65536?Uint16Array:Uint32Array
  const remapped=new Index(index.length)
  for(let i=0;i<index.length;i++)remapped[i]=ids[index[i]]
  // Remove only identical, equally wound triangles in one ownership
  // interval. Opposite normals can be intentional on a double-sided leaf.
  const parts=g.userData.buildings??[[count,remapped.length]]
  let read=0,write=0
  for(const part of parts){
    const end=read+part[1],start=write
    const table=new Uint32Array(2**Math.ceil(Math.log2(part[1]))),mask=table.length-1
    for(;read<end;read+=3){
      const a=remapped[read],b=remapped[read+1],c=remapped[read+2]
      if(a===b||a===c||b===c)continue
      let slot=(Math.imul(a,73856093)^Math.imul(b,19349663)^Math.imul(c,83492791))&mask
      while(table[slot]){
        const k=table[slot]-1
        if(remapped[k]===a&&remapped[k+1]===b&&remapped[k+2]===c)break
        slot=(slot+1)&mask
      }
      if(table[slot])continue
      table[slot]=write+1
      remapped[write++]=a
      remapped[write++]=b
      remapped[write++]=c
    }
    part[1]=write-start
  }
  if(g.userData.buildings)g.userData.buildings=parts.filter(([,size])=>size)
  g.setIndex(new T.BufferAttribute(remapped.subarray(0,write),1))
}

// Recognise independently built courses and repeated elevations before
// dictionary ownership is assigned. The key only narrows the search.
// Verify every attribute, triangle and building boundary before sharing.
export function shareRelief(roots){
  const groups=new Map(),seen=new WeakMap()
  let reused=0,vertices=0
  for(const root of roots)root.traverse(o=>{
    if(!o.isMesh||!o.userData.relief||o.children.length||o.userData.horizonShape||
      o.material.transparent||o.material.map)return
    const g=o.geometry,{position:p,normal:n,color:c}=g.attributes
    if(!g.index||!p||!n||!c||Object.keys(g.attributes).length!==3||g.groups.length||
      g.index.count<24||g.drawRange.count!==Infinity)return
    const rigid=!o.isInstancedMesh
    let match=seen.get(g)
    if(!match){
      const a=p.array
      const key=[p.count,g.index.count,JSON.stringify(g.userData.buildings)]
      for(let i=0;i<7;i++){
        const j=3*Math.floor((p.count-1)*i/6)
        key.push(Math.round(Math.hypot(a[j]-a[0],a[j+2]-a[2])*1000),
          Math.round((a[j+1]-a[1])*1000),c.array[j],n.array[j+1].toFixed(3))
      }
      const id=key.join('/')
      if(!groups.has(id))groups.set(id,[])
      const group=groups.get(id)
      for(const candidate of group){
        const pose=registration(candidate,g,rigid)
        if(pose!==undefined){
          match={geometry:candidate,pose}
          reused++
          vertices+=p.count
          break
        }
      }
      if(!match){
        group.push(g)
        match={geometry:g}
      }
      seen.set(g,match)
    }
    if(match.pose){
      if(!rigid)return
      if(o.matrixAutoUpdate)o.updateMatrix()
      o.matrixAutoUpdate=false
      o.matrix.multiply(match.pose)
      o.matrixWorld.multiply(match.pose)
    }
    o.geometry=match.geometry
  })
  return {reused,vertices}
}

function registration(source,target,rigid){
  const p=source.attributes.position.array,q=target.attributes.position.array
  const u=source.attributes.normal.array,v=target.attributes.normal.array
  const a=source.attributes.color.array,b=target.attributes.color.array
  const m=source.index.array,n=target.index.array
  for(let i=0;i<m.length;i++)if(m[i]!==n[i])return
  // Solve a horizontal rigid transform from the longest available arm.
  let x=1,z=0,r=0
  if(rigid)for(let i=3;i<p.length;i+=3){
    const dx=p[i]-p[0],dz=p[i+2]-p[2],d=dx*dx+dz*dz
    if(d<=r)continue
    r=d
    const ex=q[i]-q[0],ez=q[i+2]-q[2]
    x=dx*ex+dz*ez
    z=dz*ex-dx*ez
  }
  const length=Math.hypot(x,z)
  if(!length)return
  x/=length
  z/=length
  const tx=q[0]-x*p[0]-z*p[2],ty=q[1]-p[1],tz=q[2]+z*p[0]-x*p[2]
  const moved=tx||ty||tz||z||x!==1
  if(moved&&!rigid)return
  const e=moved?5e-6:0
  for(let i=0;i<p.length;i+=3){
    if(a[i]!==b[i]||a[i+1]!==b[i+1]||a[i+2]!==b[i+2]||
      Math.abs(x*p[i]+z*p[i+2]+tx-q[i])>e||Math.abs(p[i+1]+ty-q[i+1])>e||
      Math.abs(x*p[i+2]-z*p[i]+tz-q[i+2])>e||
      Math.abs(x*u[i]+z*u[i+2]-v[i])>e||Math.abs(u[i+1]-v[i+1])>e||
      Math.abs(x*u[i+2]-z*u[i]-v[i+2])>e)return
  }
  return moved?new T.Matrix4().makeRotationY(Math.atan2(z,x)).setPosition(tx,ty,tz):null
}

// Keep support points along the principal axes and plan diagonals. Lock
// the same extrema at every cut, even on closed finials without borders.
function silhouette(position){
  const lock=new Uint8Array(position.count),a=position.array
  for(const [x,y,z] of [[1,0,0],[0,1,0],[0,0,1],[1,0,1],[1,0,-1]]){
    let lo=Infinity,hi=-Infinity,left=0,right=0
    for(let i=0;i<a.length;i+=3){
      const d=x*a[i]+y*a[i+1]+z*a[i+2]
      if(d<lo){lo=d;left=i/3}
      if(d>hi){hi=d;right=i/3}
    }
    lock[left]=lock[right]=1
  }
  return lock
}

// A near cut and a distant cut both use the original authored vertex
// columns. Protect the extremities of the silhouette at each distance.
export function compileRelief(g){
  weldRelief(g)
  const {position:p,normal:n,color:c}=g.attributes
  const source=new Uint32Array(g.index.array)
  if(!c||c.itemSize!==3||!n||g.attributes.uv||source.length<480)return {near:source}
  const values=new Float32Array(p.count*6),locks=silhouette(p)
  for(let i=0;i<p.count;i++)for(let j=0;j<3;j++){
    values[6*i+j]=n.array[3*i+j]
    values[6*i+j+3]=c.array[3*i+j]
  }
  function cut(error,ratio,weights){
    const target=3*Math.floor(source.length/(3*ratio))
    const [indices]=simplify.simplifyWithAttributes(source,p.array,3,values,6,
      weights,locks,target,error,['ErrorAbsolute','Permissive','Prune'])
    return indices.length?indices:source
  }
  const near=cut(.015,7,[.018,.018,.018,.11,.11,.11])
  const far=cut(.085,64,[.006,.006,.006,.055,.055,.055])
  return {near,far:far.length<near.length*.78?far:undefined,
    original:near.length<source.length*.93?source:undefined}
}
