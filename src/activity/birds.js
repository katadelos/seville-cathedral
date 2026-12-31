// Oxford's unit-span bird stock and shared native WebGPU wing rig.
// The vertex stream carries the wrist and shoulder binding, with one
// instanced stroke per bird. Body sections run from tail to beak (+Z).
import * as T from 'three'
const tau=2*Math.PI,{sin,cos}=Math

export function birdGeometry(kind){
  const xyz=[],rgb=[],wing=[],indices=[],colour=new T.Color()
  function vertex(x,y,z,tint,moving=0,shade=1){
    xyz.push(x,y,z)
    colour.setHex(tint)
    rgb.push(colour.r*shade,colour.g*shade,colour.b*shade)
    wing.push(moving)
  }
  function loft(rows,x=0){
    const start=wing.length,n=10
    for(const [z,y,w,h,tint] of rows){
      const first=wing.length
      for(let j=0;j<n;j++){
        vertex(x+w*cos(j*tau/n),y+h*sin(j*tau/n),z,tint)
        if(first===start)continue
        const a=first+j,b=first+(j+1)%n
        indices.push(a-n,b-n,a,b-n,b,a)
      }
    }
  }
  function feather(x,z,u,v,height,radius,root,end,move,drop){
    const length=Math.hypot(u-x,v-z),a=(z-v)/length,b=(u-x)/length
    const start=wing.length
    for(const [t,width] of [[0,.73],[.53,1],[.82,.85],[.965,.45]]){
      const i=wing.length,y=height+.003*sin(Math.PI*t)-drop*t*t
      for(const j of [-1,0,1]){
        const r=j*width*radius
        vertex(x+(u-x)*t+r*a,y-j*j*.002,z+(v-z)*t+r*b,t<.82?root:end,move,j===0?1.06:j<0?.82:.94)
      }
      if(i!==start)for(const k of [i,i+1])indices.push(k-3,k,k+1,k-3,k+1,k-2)
    }
    const i=wing.length
    vertex(u,height-drop-.002,v,end,move,.88)
    indices.push(i-3,i,i-2,i-2,i,i-1)
  }
  kind.sculpt({loft,feather,vertex,indices,wing})
  const geometry=new T.BufferGeometry()
  geometry.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
  geometry.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
  geometry.setAttribute('wing',new T.Int8BufferAttribute(wing,1))
  geometry.setIndex(indices)
  geometry.computeVertexNormals()
  return geometry
}

export function birdRig(scene,flocks){
  // A fixed pool shared across the whole view. Upload just the visible
  // prefix of each species. Each pose adds three joint controls.
  const material=new T.MeshPhongMaterial({vertexColors:true,side:T.DoubleSide,flatShading:true,specular:0x080808}),batches=new Map(),group=new T.Group()
  scene.add(group)
  for(const [kind,capacity] of flocks){
    const geometry=birdGeometry(kind)
    const stroke=new T.InstancedBufferAttribute(new Float32Array(3*capacity),3)
    geometry.setAttribute('stroke',stroke.setUsage(T.DynamicDrawUsage))
    const mesh=new T.InstancedMesh(geometry,material,capacity)
    mesh.name=kind.name
    mesh.userData.animal=true
    mesh.userData.level=true
    mesh.receiveShadow=true
    mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
    mesh.frustumCulled=false
    mesh.count=0
    mesh.visible=false
    group.add(mesh)
    batches.set(kind,{mesh,stroke,capacity})
  }

  const view=new T.Frustum(),projection=new T.Matrix4(),pose=new T.Matrix4()
  const position=new T.Vector3(),body=new T.Sphere(position,1)
  const turn=new T.Euler(0,0,0,'YXZ'),scale=new T.Vector3()
  const viewer=new T.Vector3()
  let time=0,metresPerPixel
  function begin(seconds,camera,pixels){
    time=seconds
    view.setFromProjectionMatrix(projection.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse))
    for(const {mesh} of batches.values())mesh.count=0
    viewer.copy(camera.position)
    metresPerPixel=2/(pixels*camera.projectionMatrix.elements[5])
  }
  function draw(kind,phase,yaw,pitch,roll,strength,fold=0){
    if(!view.intersectsSphere(body))return
    const {mesh,stroke,capacity}=batches.get(kind)
    if(mesh.count===capacity)return
    // Keep a legible silhouette as adaptive resolution falls. Cap the
    // adjustment so distant birds still recede and near birds stay life-size.
    const span=kind.span*(1+.047*cos(phase))
    const pixel=metresPerPixel*position.distanceTo(viewer)
    const size=T.MathUtils.clamp(pixel*6,span,span*1.55)
    pose.makeRotationFromEuler(turn.set(pitch,yaw,roll)).scale(scale.setScalar(size)).setPosition(position)
    const beat=tau*kind.beat*time*(1+.044*sin(phase))+phase
    stroke.setXYZ(mesh.count,.12+.82*strength*sin(beat),-.1-.48*strength*cos(beat),fold)
    mesh.setMatrixAt(mesh.count++,pose)
  }
  function update(attribute,count){
    attribute.clearUpdateRanges()
    attribute.addUpdateRange(0,count*attribute.itemSize)
    attribute.needsUpdate=true
  }
  function finish(){
    for(const {mesh,stroke} of batches.values()){
      mesh.visible=mesh.count>0
      if(!mesh.visible)continue
      update(mesh.instanceMatrix,mesh.count)
      update(stroke,mesh.count)
    }
  }
  return {position,view,begin,draw,finish}
}
