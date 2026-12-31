import {Frustum,Sphere,Vector3,SphereGeometry,Matrix4,DynamicDrawUsage} from 'three'
import {occluders} from './occlusion.js'
import {profile} from './profile.js'

// Repeated relief can span the whole church. As with Oxford's tree
// streams, choose a cut per placement and upload only changed lists.
// One column in reach no longer brings every capital into close detail.
function reliefStream(mesh){
  const {geometry,instanceMatrix,count}=mesh
  const width=instanceMatrix.itemSize,poses=instanceMatrix.array.slice()
  const centres=new Float32Array(4*count),matrix=new Matrix4(),sphere=new Sphere()
  if(!geometry.boundingSphere)geometry.computeBoundingSphere()
  for(let j=0;j<count;j++){
    mesh.getMatrixAt(j,matrix)
    sphere.copy(geometry.boundingSphere).applyMatrix4(matrix.premultiply(mesh.matrixWorld))
    sphere.center.toArray(centres,j*4)
    centres[4*j+3]=sphere.radius
  }
  function destination(shape,object=new mesh.constructor(shape,mesh.material,count)){
    if(object!==mesh){
      object.matrix.copy(mesh.matrix)
      object.matrixAutoUpdate=false
      object.castShadow=mesh.castShadow
      object.receiveShadow=mesh.receiveShadow
      object.boundingSphere=mesh.boundingSphere
      object.userData=mesh.userData
      mesh.parent.add(object)
      object.updateMatrixWorld(true)
    }
    object.instanceMatrix.setUsage(DynamicDrawUsage)
    const ids=new Int32Array(count).fill(-1),data=object.instanceMatrix.array
    let size=0,changed=false
    return {
      append(j){
        const at=size++
        if(ids[at]===j)return
        ids[at]=j
        for(let i=0;i<width;i++)data[at*width+i]=poses[j*width+i]
        changed=true
      },
      finish(){
        object.count=size
        object.visible=!!size
        if(changed)object.instanceMatrix.needsUpdate=true
        size=0
        changed=false
      }
    }
  }
  const base=destination(geometry,mesh),far=geometry.userData.far&&destination(geometry.userData.far)
  return (eye,range,shadow,limit,inside,view)=>{
    const close=geometry.userData.close
    mesh.geometry=geometry
    let nearest=Infinity
    if(limit>0)for(let j=0,k=0;j<count;j++,k+=4){
      const x=centres[k],y=centres[k+1],z=centres[k+2],r=centres[k+3]
      const d=Math.sqrt((x-eye.x)**2+(y-eye.y)**2+(z-eye.z)**2)-r
      if(d>limit||d>r*(profile.compact?580:1600)*range)continue
      if(view){
        sphere.center.set(x,y,z)
        sphere.radius=r+.2
        if(!view.intersectsSphere(sphere))continue
      }
      if(inside&&d>12&&(y-r>40||Math.abs(z)-r>38.3||Math.abs(x)-r>58.5))continue
      if(far&&(shadow||d>range*(profile.compact?7:21)))far.append(j)
      else{
        base.append(j)
        nearest=Math.min(nearest,d)
      }
    }
    if(close&&!shadow&&nearest<range*8)mesh.geometry=close
    base.finish()
    far?.finish()
  }
}

export function nearNave({x,y,z}){
  const wall=Math.max(Math.abs(x)-58,Math.abs(z)-38)
  return y<43&&(wall<17||wall<40&&(Math.abs(x-10.5)<8||x< -58&&Math.abs(z)<12))
}

export function visit(scene){
  const batches=[],stands=[],bands=[],plants=[]
  const last=new Vector3(Infinity,0,0)
  let interior,walls,previous,tower,gardens
  // The tower entrance turns a corner behind a solid partition. Only the
  // exterior doors can frame the surrounding streets from the central bays.
  const frame=new Matrix4(),frustum=new Frustum(),projection=new Matrix4()
  const openings=[[-58,0],[-58,-23.3],[-58,23.3],[58,-23.3],[58,23.3],
    [10.5,38],[10.5,-38],[39.55,-38],[46.65,-38],[51,38]]
    .map(([x,z])=>new Sphere(new Vector3(x,4,z),5.6))
  const fruit=profile.compact?new SphereGeometry(1,5,3):null
  function register(root){
    const first=batches.length
    root.updateMatrixWorld(true)
    root.traverse(mesh=>{
      if(mesh.userData.interior)interior=mesh
      if(mesh.userData.tower)tower=mesh
      if(mesh.userData.gardens)gardens=mesh
      if(mesh.isLOD)stands.push(mesh)
      if(!mesh.isMesh||mesh.poseAtlas||mesh.name==='Sky'||mesh.name==='Rain')return
      const source=mesh.isInstancedMesh||mesh.boundingSphere?mesh:mesh.geometry
      if(!source.boundingSphere)source.computeBoundingSphere()
      const sphere=new Sphere().copy(source.boundingSphere).applyMatrix4(mesh.matrixWorld)
      const {y}=sphere.center,r=sphere.radius
      const vertical=mesh.userData.level&&mesh.userData.vertical
      const batch={mesh,sphere,exterior:mesh.parent?.userData.exterior,low:vertical?vertical[0]:y-r,high:vertical?vertical[1]:y+r,geometry:mesh.geometry}
      batches.push(batch)
      if(mesh.userData.levels||mesh.userData.maxRange||mesh.userData.relief)bands.push(batch)
      if(mesh.userData.plant)plants.push(batch)
      if(fruit&&mesh.isInstancedMesh&&mesh.geometry.type==='SphereGeometry'&&mesh.geometry.index.count===270)
        batch.fruit=fruit
    })
    const added=batches.slice(first)
    for(const batch of added){
      const {mesh}=batch
      if(mesh.isInstancedMesh&&mesh.userData.relief&&!mesh.instanceColor&&mesh.count>=4&&
        mesh.instanceMatrix.usage!==DynamicDrawUsage&&
        mesh.geometry.index?.count*mesh.count>15000)batch.stream=reliefStream(mesh)
    }
    walls=occluders(added,walls?.faces)
    previous=0
  }
  register(scene)
  return {
    register,
    refresh(){previous=0},
    nearby(x,z,r,draw){
      for(const {mesh,sphere,low,high} of batches){
        const dx=x-sphere.center.x,dz=z-sphere.center.z
        if(dx*dx+dz*dz<(r+sphere.radius)**2)draw(mesh,low,high)
      }
    },
    detail(camera,range,shadow){
      const eye=camera.position
      const wall=Math.max(Math.abs(eye.x)-58,Math.abs(eye.z)-38)
      const inside=wall< -4&&eye.y>0&&eye.y<14
      const view=profile.compact&&!shadow?frustum:null
      // Portal visibility changes on a turn even while standing still.
      if(view||inside)frustum.setFromProjectionMatrix(frame.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse))
      if(tower)tower.visible=shadow||!inside||frustum.intersectsSphere(openings[6])
      if(gardens)gardens.visible=shadow||!inside||openings.some(door=>frustum.intersectsSphere(door))
      if(!shadow&&previous===range&&(view?projection.equals(frame):last.distanceToSquared(eye)<.01))return
      if(view)projection.copy(frame)
      previous=shadow?0:range
      last.copy(eye)
      // Keep the doors open on approach and keep the adjacent roof walks
      // independent of the nave. Casters inside the solid roof are local.
      if(interior)interior.visible=nearNave(eye)
      for(const tree of stands){
        const d=tree.position.distanceTo(eye)
        const levels=tree.levels
        let tier=tree.userData.tier??0
        const close=range>=2?110:26*range
        if(shadow)tier=1
        else if(!tier&&d>close)tier=1
        else if(tier&&d<close*.91)tier=0
        if(d>levels[2].distance)tier=2
        else if(tier===2&&d<levels[2].distance*.92)tier=1
        if(tree.userData.tier===tier)continue
        tree.userData.tier=tier
        for(let i=0;i<levels.length;i++)levels[i].object.visible=i===tier
      }
      for(const {mesh,sphere} of plants){
        const {farCrown}=mesh.userData
        mesh.visible=(!inside||shadow)&&(farCrown===undefined||farCrown===(shadow||sphere.center.distanceToSquared(eye)>(19*range)**2))
      }
      const cull=!shadow&&walls.update(eye)
      for(const batch of bands){
        const {mesh,sphere,geometry}=batch
        if(mesh.parent===interior&&!interior.visible)continue
        if(batch.stream){
          const rangeMax=mesh.userData.maxRange??Infinity
          const reach=rangeMax<180?Math.min(1,range)*(profile.compact?.4:.9):range
          const limit=shadow?(rangeMax<(profile.compact?120:75)?0:rangeMax/.65):
            cull&&walls.hidden(batch)?0:rangeMax*reach
          batch.stream(eye,range,shadow,limit,inside&&batch.exterior&&!shadow,view)
          continue
        }
        if(cull&&walls.hidden(batch)){mesh.visible=false;continue}
        const {levels,maxRange,relief}=mesh.userData
        const distance=Math.max(0,sphere.distanceToPoint(eye))
        if(inside&&batch.exterior&&maxRange<180&&distance>12&&!shadow){mesh.visible=false;continue}
        if(batch.fruit)mesh.geometry=shadow||distance>2?batch.fruit:geometry
        // A shadow texel is several centimetres wide. A full view of a
        // façade still receives its buttresses and deep carved sections.
        const limit=shadow?Math.max(profile.compact?120:75,distance*.65):distance/range
        if(relief){
          const {close,far}=geometry.userData
          const scale=profile.compact?Math.min(range,1.5):range
          mesh.geometry=far&&(shadow||distance>scale*(profile.compact?7:21))?far:
            close&&!shadow&&distance<scale*8?close:geometry
        }
        mesh.visible=!maxRange||limit<maxRange
        if(!shadow&&relief&&maxRange<180&&distance>maxRange*Math.min(1,range)*(profile.compact?.4:.9))mesh.visible=false
        if(mesh.isInstancedMesh&&levels){
          const bandLimit=shadow?limit:limit/(profile.compact?.34:.67)
          let count=0
          for(const level of levels){
            if(level.range<bandLimit)break
            count=level.count
          }
          mesh.count=count
          if(!count)mesh.visible=false
        }
      }
    }
  }
}
