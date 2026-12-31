import * as T from 'three'
import {createRenderer} from './renderers/index.js'
import {workshop} from './core/scene.js'
import {placed} from './core/placement.js'
import {profile,qualityModes} from './engine/profile.js'
import {environment} from './lighting/environment.js'
import {daylight} from './lighting/daylight.js'
import {graphics} from './lighting/quality.js'
import {loadPrecinct} from './engine/precinct.js'
import {visit,nearNave} from './engine/visit.js'
import {nursery,growTrees} from './seville/planting.js'
import {sound} from './activity/sound.js'
import {swifts} from './seville/swifts.js'
import {people} from './seville/people.js'
import {walk} from './walk.js'
import {seatVisitors,worshippers} from './seville/pews.js'
import builders,{nave,tower} from 'seville:builders'

const get=id=>document.getElementById(id)
const canvas=get('view'),loading=get('loading')
if(import.meta.workshop)loading.failed=error=>{
  console.error(error)
  loading.textContent=error.message||String(error)
  loading.hidden=false
}

export async function start(pages){
  const scene=new T.Scene(),camera=new T.PerspectiveCamera(66,1,.055,1200)
  const precinct=import.meta.workshop?null:loadPrecinct(pages,import.meta.packed)
  const bark=import.meta.packed?null:nursery()
  const backend=await createRenderer(canvas,scene)
  const {renderer,city}=backend
  const air=environment(scene,renderer,city,'Clear')
  const ready=backend.prepare()
  await bark
  for(const name in qualityModes)get('quality').add(new Option(name))
  get('quality').value=profile.quality

  const source=workshop(scene,true,{architecture:true})
  const frame=placed(source,0,0,0,0)
  const street=workshop(scene,false,{architecture:true,blocks:source.blocks,footprints:source.footprints})
  const grade=placed(street,0,0,0,0)
  frame.box(0,-5.25,0,900,.42,900,'#b89c75')
  const animations=[]
  const storeys=[]
  for(const build of builders){
    if(build===nave||build===tower){
      const group=new T.Group()
      if(build===nave)group.userData.interior=true
      else group.userData.tower=true
      scene.add(group)
      const rooms=workshop(group,true,{architecture:true,blocks:source.blocks,footprints:source.footprints})
      const aisle=placed(rooms,0,0,0,0)
      const storey=build(aisle,grade,animations)
      if(storey)storeys.push(storey)
      rooms.finish()
      seatVisitors(frame,worshippers(aisle))
    }else{
      const storey=build(frame,grade,animations)
      if(storey)storeys.push(storey)
    }
  }
  street.finish()
  if(!import.meta.packed)growTrees(frame)
  source.finish()
  const refine=precinct&&await precinct(scene,source,frame)
  performance.mark('precinct-loaded')
  get('stage').textContent='Preparing the light…'
  const audio=sound(air.uniforms,!profile.compact&&!import.meta.workshop)
  const birds=swifts(scene,air.uniforms)
  const crowd=people(frame,scene,source.free,audio.pass)
  const light=daylight(scene,air.uniforms,renderer)
  const model=visit(scene)
  await ready
  const display=graphics(backend,air,resize)
  function resize(){
    const {clientWidth:w,clientHeight:h}=canvas
    display.setSize(w,h)
    camera.aspect=w/h
    camera.updateProjectionMatrix()
  }
  resize()
  addEventListener('resize',resize)
  performance.mark('renderer-ready')
  const nav=walk(canvas,camera,source.free,display.reset,storeys)
  if(import.meta.workshop)window.workshop={...nav,blocks:source.blocks,frames:0}
  let previous=0,starting=true
  let waiting=import.meta.packed&&!import.meta.webgpu
  backend.animate(t=>{
    if(backend.lost||!backend.beginFrame())return
    try{
      const dt=Math.min(.08,(t-previous)*.001)
      if(previous&&!import.meta.workshop)display.adaptResolution(t-previous)
      previous=t
      const activity=nav.update(dt)
      if(waiting&&!starting){
        loading.hidden=!nearNave(camera.position)
        if(!loading.hidden)return
      }
      audio.walk(activity,dt,camera)
      for(const animate of animations)animate(audio.pealTime)
      crowd(dt,camera)
      const {x,z}=camera.position
      air.update(dt,x,0,z,1,camera,null)
      birds(dt,camera,canvas.height)
      if(renderer.shadowMap.needsUpdate){
        model.detail(camera,display.range,true)
        backend.shadow(scene,camera,air)
      }
      model.detail(camera,display.range,false)
      light(camera,model.nearby)
      display.render(scene,camera)
      if(starting){
        starting=false
        if(waiting)get('stage').textContent='Opening the cathedral…'
        loading.hidden=true
        performance.mark('sevilla-ready')
        if(refine)refine(model,backend).then(()=>{
          waiting=false
          loading.hidden=true
        }).catch(error=>{
          // A lost ornamental refinement mustn't evict a playable base.
          if(!waiting){console.warn(error);return}
          backend.dispose()
          loading.failed(error)
        })
      }
      if(import.meta.workshop)window.workshop.frames++
    }catch(error){
      backend.dispose()
      loading.failed(error)
    }finally{backend.endFrame()}
  })
}
if(import.meta.workshop)start().catch(loading.failed)
