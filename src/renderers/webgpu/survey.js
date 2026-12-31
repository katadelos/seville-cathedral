import {extent} from '../../data/heights.js'
import {field} from '../../landscape/terrain.js'

export function survey(device){
  const [x,z,step,width,rows]=extent
  const buffer=device.createBuffer({label:'Sevilla · MDT02',size:field.byteLength,
    usage:GPUBufferUsage.STORAGE|GPUBufferUsage.COPY_DST})
  device.queue.writeBuffer(buffer,0,field)
  const constants=`const origin=vec2f(${x}.,${z}.); const surveyStep=${step}.;
    const lastCell=vec2i(${width-1},${rows-1}); const surveyWidth=${width}u;`
  return {constants,buffer}
}
