import {Matrix4} from 'three'

// Oxford's angular horizon, with one permanent precinct. Each interval
// must be covered across its entire width, from eye level up and down.
// Reuse a horizon on small steps. Include the additional 10 cm between
// visit updates in both the possible camera positions and the target.
const bins=512,mask=bins-1,scale=bins/(2*Math.PI)
const step=.18,rise=.06,margin=step+.11,lift=rise+.11
const cos=new Float64Array(bins),sin=new Float64Array(bins)
for(let i=0;i<bins;i++){
  cos[i]=Math.cos(i/scale)
  sin[i]=Math.sin(i/scale)
}
const samples=4096
const angles=new Float32Array(samples+1),spans=new Float32Array(samples+1)
for(let i=0;i<=samples;i++){
  angles[i]=Math.atan(i/samples)*scale
  spans[i]=Math.asin(i/samples)*scale
}
let generation=0

// The distance bands are prefixes of the original, immutable instance
// array. Read their counts even if the last frame drew a shorter prefix.
// A cut opening is several separate boxes. Never fill in its bounding box.
function collect(mesh,faces,matrix){
  const {geometry,material,userData:data}=mesh
  if(!data.level||!data.levels||!mesh.isInstancedMesh||geometry.type!=='BoxGeometry'||
    geometry.index?.count!==36||data.maxRange||data.source||data.shimmer||data.plant)return
  const d=material.defines
  if(!(d?.BOX||d?.MASONRY||d?.FACE_CHOICE&&mesh.castShadow)||d.BOND===7||d.BOND<0||
    material.userData.transmit||material.transparent||material.alphaTest||!material.depthWrite)return
  const solid=data.levels.findLast(level=>level.range>800)
  if(!solid)return
  let interior
  for(let p=mesh.parent;p;p=p.parent){
    if(p.isLOD)return
    if(p.userData.interior)interior=p
  }
  for(let i=0;i<solid.count;i++){
    mesh.getMatrixAt(i,matrix)
    matrix.premultiply(mesh.matrixWorld)
    const m=matrix.elements
    if(m[5]<2||m[1]||m[9]||m[4]||m[6]||m[0]*m[10]<=m[2]*m[8])continue
    const low=m[13]-.5*m[5],high=m[13]+.5*m[5]
    // Keep both pairs of opposite faces. The signed offset from the
    // centre selects the nearer one, including on a sheared box.
    for(let k=0;k<=8;k+=8){
      const u=.5*m[k],v=.5*m[k+2],length2=u*u+v*v
      if(length2<1)continue
      const a=.5*m[8-k],b=.5*m[10-k],offset=a*v-b*u
      const length=Math.sqrt(length2)
      if(Math.abs(offset)<.02*length)continue
      faces.push({x:m[12],z:m[14],u,v,a,b,length,length2,offset,low,high,interior})
    }
  }
}

export function occluders(batches,faces=[]){
  const matrix=new Matrix4()
  for(const {mesh} of batches)collect(mesh,faces,matrix)
  let ceiling=-Infinity,interior,shown
  for(const face of faces){
    ceiling=Math.max(ceiling,face.high)
    interior??=face.interior
  }
  const above=new Float32Array(bins),below=new Float32Array(bins)
  const topDepth=new Float32Array(bins),baseDepth=new Float32Array(bins)
  const left=new Float64Array(bins*4),right=new Float64Array(bins*4)
  const tops=new Float32Array(bins/8),bases=new Float32Array(bins/8),depths=new Float32Array(bins/8)
  let x=Infinity,y=0,z=0,revision=0,active=false

  function cover(i,depth,top,base){
    if(top>above[i]){above[i]=top;topDepth[i]=depth}
    if(base>below[i]){below[i]=base;baseDepth[i]=depth}
  }
  // At a corner two partial spans can close a bin. Count the weaker
  // silhouette and the farther depth only where the spans overlap.
  function edge(i,width,side,other,far,up,down){
    const j=i*4
    if(width<=side[j])return
    side[j]=width
    side[j+1]=far
    side[j+2]=up/far
    side[j+3]=down/far
    if(width+other[j]<1)return
    cover(i,Math.max(far,other[j+1]),Math.min(side[j+2],other[j+2]),Math.min(side[j+3],other[j+3]))
  }
  function update(eye){
    const dx=eye.x-x,dz=eye.z-z
    if(dx*dx+dz*dz<=step*step&&Math.abs(eye.y-y)<=rise&&shown===interior?.visible)return active
    shown=interior?.visible
    x=eye.x;y=eye.y;z=eye.z
    revision=++generation
    active=false
    if(y+lift>=ceiling)return false
    above.fill(0)
    below.fill(0)
    left.fill(0)
    right.fill(0)
    for(let j=0;j<faces.length;j++){
      const f=faces[j]
      const up=f.high-y-lift,down=y-f.low-lift
      if(up<=0||down<=0||f.interior&&!shown)continue
      const {u,v,offset}=f,dx=f.x-x,dz=f.z-z
      const centre=dx*v-dz*u
      // Don't rely on walls that could be cut by the near plane.
      if(Math.abs(centre)-Math.abs(offset)<=(margin+.32)*f.length)continue
      const side=Math.sign(centre*offset),a=dx-side*f.a,b=dz-side*f.b
      const dot=Math.abs(a*u+b*v)
      const far2=a*a+b*b+f.length2+2*dot
      if(far2>112*112)continue
      let p=Math.atan2(b-v,a-u)*scale,q=Math.atan2(b+v,a+u)*scale
      if(p-q>bins/2)q+=bins
      if(q-p>bins/2)p+=bins
      // Trim each end by the full change in bearing for the cached
      // camera path. Never round the solid angular interval outwards.
      const trim=scale*Math.asin(margin/Math.sqrt(far2-4*dot))
      const from=Math.min(p,q)+trim,to=Math.max(p,q)-trim
      const start=Math.ceil(from),end=Math.floor(to)
      if(start>end)continue
      const limit=Math.sqrt(far2)+margin
      edge((start-1)&mask,start-from,right,left,limit,up,down)
      edge(end&mask,to-end,left,right,limit,up,down)
      // Use the farther of the two intersections at each bin boundary.
      const distance=Math.abs(a*v-b*u)+margin*f.length
      let k=start&mask,previous=Math.abs(cos[k]*v-sin[k]*u)
      for(let n=start;n<end;n++){
        const i=k
        k=(n+1)&mask
        const next=Math.abs(cos[k]*v-sin[k]*u)
        const far=distance/Math.min(previous,next)
        previous=next
        cover(i,far,up/far,down/far)
        active=true
      }
    }
    // Eight-bin minima let broad batches reject a full sector at once.
    if(active)for(let i=0;i<tops.length;i++){
      let top=Infinity,base=Infinity,depth=0
      for(let k=8*i;k<8*i+8;k++){
        top=Math.min(top,above[k])
        base=Math.min(base,below[k])
        depth=Math.max(depth,topDepth[k],baseDepth[k])
      }
      tops[i]=top
      bases[i]=base
      depths[i]=depth
    }
    return active
  }
  function test({sphere,low,high}){
    const dx=sphere.center.x-x,dz=sphere.center.z-z
    const r=(sphere.planRadius??sphere.radius)+margin,d=Math.sqrt(dx*dx+dz*dz),near=d-r
    if(!(near>0&&high>=low))return false
    // Fold into the first octant. The half-sample tangent error is
    // below .01 bins. Widen the span to cover table rounding as well.
    const a=Math.abs(dx),b=Math.abs(dz)
    let centre=a>=b?angles[Math.round(samples*b/a)]:bins/4-angles[Math.round(samples*a/b)]
    if(dx<0)centre=bins/2-centre
    if(dz<0)centre=-centre
    const span=spans[Math.ceil(samples*r/d)]+.02
    const up=(high-y+lift)/near,down=(y-low+lift)/near
    const end=Math.floor(centre+span)
    for(let j=Math.floor(centre-span);j<=end;){
      const i=j&mask
      if(!(i&7)&&j+7<=end){
        const k=i>>3
        if(tops[k]<=up||bases[k]<=down||depths[k]>=near)return false
        j+=8
      }else{
        if(above[i]<=up||below[i]<=down||topDepth[i]>=near||baseDepth[i]>=near)return false
        j++
      }
    }
    return true
  }
  function hidden(batch){
    if(!active||!batch.mesh.userData.level)return false
    if(Math.abs(batch.horizon)!==revision)batch.horizon=test(batch)?revision:-revision
    return batch.horizon===revision
  }
  return {faces,update,hidden}
}
