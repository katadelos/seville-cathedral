import * as T from 'three'
import {profile} from '../../engine/profile.js'
import {compact,materials} from './materials.js'
import {framePasses} from './frame.js'

export function createBackend(canvas,scene,onLost){
  // Use the page canvas directly. A WebGL2 device need not support
  // transferControlToOffscreen or half-float render attachments.
  const gl=canvas.getContext('webgl2',{alpha:false,antialias:false,powerPreference:'high-performance'})
  if(!gl)throw Error('This browser could not start WebGL 2. Check that hardware acceleration is enabled.')
  const renderer=new T.WebGLRenderer({canvas,context:gl})
  // Oxford's empty camera array requests only the directional shadow
  // pass. A cached projection survives until the sun or observer moves.
  const shadowView=new T.ArrayCamera(),inFlight=[]
  let disposed=false,passes,paints,restore,warm
  function lost(event){
    event.preventDefault()
    inFlight.length=0
    onLost?.()
  }
  function restored(){
    renderer.shadowMap.enabled=true
    renderer.shadowMap.type=T.PCFShadowMap
    renderer.shadowMap.autoUpdate=false
    renderer.shadowMap.needsUpdate=true
    restore?.()
  }
  canvas.addEventListener('webglcontextlost',lost)
  canvas.addEventListener('webglcontextrestored',restored)
  const limit=2
  return {
    renderer,viewport:canvas,
    get lost(){return disposed||gl.isContextLost()},
    onRestore(fn){restore=fn},
    prepare(){if(profile.compact)warm=compact.warm(renderer,scene)},
    register(root){
      if(!paints)return
      paints.register(root)
      renderer.shadowMap.needsUpdate=true
      passes.reset()
    },
    passes(air){
      paints=materials(scene,air)
      passes=framePasses(renderer,air)
      const draw=passes.draw
      passes.draw=(scene,camera)=>{
        paints.update()
        draw(scene,camera)
      }
      return passes
    },
    get pixelRatio(){return renderer.getPixelRatio()},
    setSize(width,height,ratio){
      renderer.setDrawingBufferSize(width,height,ratio)
    },
    snapshot(){return new Promise(resolve=>canvas.toBlob(resolve))},
    // Poll the oldest fence without blocking input on a queued frame.
    beginFrame(){
      if(inFlight.length===limit){
        if(gl.clientWaitSync(inFlight[0],0,0)===gl.TIMEOUT_EXPIRED)return false
        gl.deleteSync(inFlight.shift())
      }
      return !disposed
    },
    endFrame(){
      if(disposed||gl.isContextLost())return
      const fence=gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE,0)
      if(fence)inFlight.push(fence)
      gl.flush()
    },
    shadow(scene,camera){
      shadowView.copy(camera,false)
      shadowView.layers.set(1)
      renderer.render(scene,shadowView)
    },
    auxiliary(scene,camera){renderer.render(scene,camera)},
    dispose(){
      if(disposed)return
      disposed=true
      canvas.removeEventListener('webglcontextlost',lost)
      canvas.removeEventListener('webglcontextrestored',restored)
      for(const fence of inFlight)gl.deleteSync(fence)
      passes?.dispose()
      warm?.()
      paints?.dispose()
      renderer.dispose()
      renderer.forceContextLoss()
    }
  }
}
