import * as T from 'three'
import {AffineInstances} from '../core/instanceGeometry.js'
import {lettering} from '../core/signs.js'
import {textureReader} from '../core/lazyTextures.js'
import {registerBatch} from '../world/placements.js'
import {springs} from '../seville/fountains.js'
import {plant} from '../landscape/v2/groundRegion.js'
import {seatVisitors} from '../seville/pews.js'

const attach=textureReader([lettering])
function shape(row){
  const g=new T.BufferGeometry()
  g.type=row.type
  if(row.parameters)g.parameters=row.parameters
  if(row.blade)g.userData.blade=true
  for(const name of ['position','normal','color','uv','twigOffset']){
    const a=row[name]
    if(a)g.setAttribute(name,new T.BufferAttribute(a,name==='uv'?2:3,a.BYTES_PER_ELEMENT===1))
  }
  if(row.index)g.setIndex(new T.BufferAttribute(row.index,1))
  if(row.far)g.userData.far=shape(row.far)
  g.boundingSphere=new T.Sphere()
  const size=new T.Vector3().fromArray(row.step).multiplyScalar(65535)
  g.boundingSphere.center.fromArray(row.low).addScaledVector(size,.5)
  g.boundingSphere.radius=size.length()*.5
  return g
}
function unpack(plan){
  const images=plan.textures.map(({data,width,height,repeat,...params})=>{
    const map=new T.DataTexture(data,width,height)
    Object.assign(map,params)
    map.minFilter=T.LinearMipmapLinearFilter
    map.magFilter=T.LinearFilter
    map.generateMipmaps=map.needsUpdate=true
    map.repeat.fromArray(repeat)
    return map
  })
  const paints=plan.paints.map(({basic,map,color,...properties})=>{
    const m=basic?new T.MeshBasicMaterial():new T.MeshLambertMaterial()
    Object.assign(m,properties)
    m.color.fromArray(color)
    if(map!==undefined)m.map=images[map]
    return m
  })
  const shapes=plan.shapes.map(shape),group=new T.Group()
  for(const {g,p,i,matrix,...settings} of plan.draws){
    const geometry=shapes[g],material=paints[p]
    let m
    if(i===undefined)m=new T.Mesh(geometry,material)
    else{
      const {count,poses,colors}=plan.instances[i]
      m=new AffineInstances(geometry,material,0)
      m.count=count
      m.instanceMatrix=new T.InstancedBufferAttribute(poses,12)
      if(colors){
        m.instanceColor=new T.InstancedBufferAttribute(colors,3,true)
        registerBatch(m,{positions:poses,colours:colors,stride:12,count},geometry.type)
      }
    }
    Object.assign(m,settings)
    const bounds=m.userData.bounds
    m.boundingSphere=new T.Sphere(new T.Vector3().fromArray(bounds),bounds[3])
    if(m.userData.lazyTexture)attach(m)
    m.matrix.fromArray(matrix)
    m.matrixAutoUpdate=false
    group.add(m)
  }
  return {group,shapes}
}

export function loadPrecinct({plans,reader,delayed,read},compact){
  const parts=new Map()
  return async (scene,source,frame)=>{
    function install(name,plan){
      if(!plan)return
      const {group,shapes}=unpack(plan)
      if(name==='interior')group.userData.interior=true
      else{
        source.blocks.push(...plan.blocks)
        springs.push(...plan.springs)
        for(const tree of plan.trees)plant(tree.a,tree.b,tree.radius,tree.high)
        seatVisitors(frame,plan.seats)
      }
      if(name==='shell')group.userData.exterior=true
      if(name==='gardens')group.userData.gardens=true
      if(!compact)parts.set(name,shapes)
      scene.add(group)
      return group
    }
    const [shell,gardens,nave]=await plans
    install('shell',shell)
    install('gardens',gardens)
    install('interior',nave)
    if(compact&&!delayed){reader.terminate();return}
    // WebGL on phones can start in the courtyard before the nave download.
    // On desktop refine the existing surfaces without replacing the scene.
    return async (model,backend)=>{
      try{
        if(delayed){
          const group=install('interior',await read('interior'))
          model.register(group)
          backend.register(group)
          performance.mark('nave-ready')
        }else for(const [name,shapes] of parts){
          const {originals}=await read(name+'-detail')
          for(const {id,shape:row} of originals)shapes[id].userData.close=shape(row)
          model.refresh()
        }
      }finally{reader.terminate()}
    }
  }
}
