import {Vector4} from 'three'
import {reflections} from './reflections.js'
import {wallDeposits} from './masonry.js'
import {lampPools} from './lampPools.js'
import {streetLights} from './night.js'

// The WebGPU pass reads level flags from workshop meshes directly.
// All lighting is local to the live model, including after a camera cut.
export function daylight(scene,air,renderer){
  // The WebGL forward pass shades the precinct in place. It has no
  // irradiance atlas or reflection grid to update as the eye moves.
  if(!import.meta.webgpu)return ()=>{}
  air.surfaceWear={value:1}
  air.localBounce={value:1}
  air.pendants={value:Array.from({length:4},()=>new Vector4())}
  const lamps=lampPools(air,streetLights(scene,air))
  const walls=wallDeposits(air,renderer),glass=reflections(air,renderer)
  return (camera,nearby)=>{
    walls.update(camera.position,nearby)
    glass.update(camera.position,nearby,0)
    lamps.select(camera)
  }
}
