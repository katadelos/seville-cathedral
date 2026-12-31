import {Sphere} from 'three'

// Retain the workshop's distance bands without district streaming. The
// lighting neighbourhood also needs the buildings behind the camera.
export function visit(scene){
  scene.updateMatrixWorld(true)
  const batches=[],stands=[]
  scene.traverse(mesh=>{
    if(mesh.isLOD)stands.push(mesh)
    if(!mesh.isMesh||mesh.poseAtlas||mesh.name==='Sky'||mesh.name==='Rain')return
    const source=mesh.isInstancedMesh?mesh:mesh.geometry
    if(!source.boundingSphere)source.computeBoundingSphere()
    const sphere=new Sphere().copy(source.boundingSphere).applyMatrix4(mesh.matrixWorld)
    const {y}=sphere.center,r=sphere.radius
    batches.push({mesh,sphere,low:y-r,high:y+r})
  })
  return {
    nearby(x,z,r,draw){
      for(const {mesh,sphere,low,high} of batches){
        const dx=x-sphere.center.x,dz=z-sphere.center.z
        if(dx*dx+dz*dz<(r+sphere.radius)**2)draw(mesh,low,high)
      }
    },
    detail(eye,range,shadow){
      for(const tree of stands){
        const d=tree.position.distanceTo(eye)
        // Follow the stand's own bands. Retain a little overlap so
        // small camera motions cannot keep swapping individual leaves.
        let tier=tree.userData.tier??0
        const levels=tree.levels
        while(tier+1<levels.length&&d>levels[tier+1].distance)tier++
        while(tier>0&&d<levels[tier].distance*(1-levels[tier].hysteresis))tier--
        tree.userData.tier=tier
        for(const [i,level] of levels.entries())level.object.visible=i===tier
      }
      for(const {mesh,sphere} of batches){
        const {levels,maxRange}=mesh.userData
        if(!levels&&!maxRange)continue
        const distance=shadow?0:sphere.distanceToPoint(eye)/range
        mesh.visible=!maxRange||distance<maxRange
        if(mesh.isInstancedMesh&&levels){
          let count=0
          for(const level of levels){
            if(level.range<distance)break
            count=level.count
          }
          mesh.count=count
        }
      }
    }
  }
}
