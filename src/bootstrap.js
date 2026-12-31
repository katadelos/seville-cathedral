import {requestPrecinct} from './engine/pages.js'
import {viewerCapacity} from './engine/capacity.js'

const url=new URL(location.href)
const requested=url.searchParams.get('renderer')
const compact=viewerCapacity()==='compact'
const ios=/iPhone|iPad|iPod/.test(navigator.userAgent)||navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1
// On iOS, Metal compilation of the full city shader can take considerably
// longer than decoding the entire model. Keep WebGPU available by choice.
const gpu=requested==='webgpu'||requested!=='webgl'&&!!navigator.gpu&&!(compact&&ios)
const engine=gpu?'webgpu':'webgl'
const picker=document.getElementById('renderer')
picker.value=engine
function change(value){
  url.searchParams.set('renderer',value)
  location.replace(url)
}
picker.onchange=()=>change(picker.value)
const overlay=document.getElementById('loading')
overlay.failed=error=>{
  console.error(error)
  if(gpu&&!requested){
    change('webgl')
    return
  }
  overlay.textContent=error.message||String(error)
  overlay.hidden=false
  if(gpu){
    const button=document.createElement('button')
    button.textContent='Open in WebGL'
    button.onclick=()=>change('webgl')
    overlay.append(button)
  }
}
const bundle='./'+engine+(compact?'-compact':'')+'.js'
// Decode in parallel with fetching and evaluating the renderer.
const viewer=import(bundle)
const pages=requestPrecinct(compact,gpu)
viewer.then(({start})=>start(pages)).catch(error=>{
  pages.reader.terminate()
  overlay.failed(error)
})
