import * as T from 'three'
import {createRenderer} from './renderers/index.js'
import {workshop} from './core/scene.js'
import {placed} from './core/placement.js'
import {profile,qualityModes} from './engine/profile.js'
import {environment} from './lighting/environment.js'
import {daylight} from './lighting/daylight.js'
import {graphics} from './lighting/quality.js'
import {visit} from './engine/visit.js'
import {nursery,growTrees} from './seville/planting.js'
import {sound} from './activity/sound.js'
import {swifts} from './seville/swifts.js'
import {people} from './seville/people.js'
import {walk} from './walk.js'
import builders from 'seville:builders'

const get=id=>document.getElementById(id)
const canvas=get('view'),loading=get('loading')
loading.failed=error=>{
  console.error(error)
  loading.textContent=error.message||String(error)
  loading.hidden=false
}

async function start(){
  const scene=new T.Scene(),camera=new T.PerspectiveCamera(66,1,.055,1200)
  const backend=await createRenderer(canvas,scene)
  const {renderer,viewport,city}=backend
  const air=environment(scene,renderer,city,'Clear')
  const ready=backend.prepare()
  await nursery()
  for(const name in qualityModes)get('quality').add(new Option(name))
  get('quality').value=profile.quality

  const source=workshop(scene,true,{architecture:true})
  const frame=placed(source,0,0,0,0)
  const street=workshop(scene,false,{architecture:true,blocks:source.blocks,footprints:source.footprints})
  const grade=placed(street,0,0,0,0)
  frame.box(0,-5.25,0,900,.42,900,'#b89c75')
  const animations=[]
  const storeys=builders.map(build=>build(frame,grade,animations)).filter(Boolean)
  street.finish()
  growTrees(frame)
  source.finish()
  const audio=sound(air.uniforms)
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
  const nav=walk(canvas,camera,source.free,display.reset,storeys)
  if(import.meta.workshop)window.workshop={...nav,blocks:source.blocks,frames:0}
  let previous=0
  backend.animate(t=>{
    if(backend.lost||!backend.beginFrame())return
    try{
      const dt=Math.min(.08,(t-previous)*.001)
      if(previous&&!import.meta.workshop)display.adaptResolution(t-previous)
      previous=t
      audio.walk(nav.update(dt),dt,camera)
      for(const animate of animations)animate(audio.pealTime)
      crowd(dt,camera)
      const {x,z}=camera.position
      air.update(dt,x,0,z,1,camera,null)
      birds(dt,camera,canvas.height)
      if(renderer.shadowMap.needsUpdate){
        model.detail(camera.position,display.range,true)
        backend.shadow(scene,camera,air)
      }
      model.detail(camera.position,display.range,false)
      light(camera,model.nearby)
      display.render(scene,camera)
      loading.hidden=true
      if(import.meta.workshop)window.workshop.frames++
    }catch(error){
      backend.dispose()
      loading.failed(error)
    }finally{backend.endFrame()}
  })
}
start().catch(loading.failed)
