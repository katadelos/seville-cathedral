// The compact viewer consumes the same builders as the workshop. Only
// moving mechanisms and the two interactive stair systems stay live.
import * as T from 'three'
import {loadImage,Canvas,createCanvas,Path2D} from '@napi-rs/canvas'
import {workshop} from '../src/core/scene.js'
import {placed} from '../src/core/placement.js'
import {shell} from '../src/seville/fabric.js'
import {interior} from '../src/seville/interior.js'
import {plazas} from '../src/seville/plazas.js'
import {patio} from '../src/seville/patio.js'
import {growTrees} from '../src/seville/planting.js'
import {setBarkSheet} from '../src/landscape/v2/treeMaterials.js'
import {springs} from '../src/seville/fountains.js'
import {nearbyTrees} from '../src/landscape/v2/groundRegion.js'
import {worshippers} from '../src/seville/pews.js'
import {writePacket} from './packet.js'

globalThis.Path2D=Path2D
globalThis.OffscreenCanvas=Canvas
globalThis.document={createElement:()=>createCanvas(1,1)}

export async function precinct(dir){
  setBarkSheet(await loadImage('assets/plants/bark.jpg'))
  const layout={blocks:[],seats:[],springs:[]}
  for(const [name,build] of Object.entries({interior,shell,gardens:(f,g)=>{patio(f);plazas(f,g);growTrees(f)}})){
    const scene=new T.Scene(),source=workshop(scene,true,{architecture:true})
    const street=workshop(scene,false,{architecture:true,blocks:source.blocks,footprints:source.footprints})
    const frame=placed(source,0,0,0,0)
    build(frame,placed(street,0,0,0,0))
    street.finish()
    source.finish()
    scene.updateMatrixWorld(true)
    // Supply navigation and seating with the shell. A walker can start in
    // the patio while the browser is still fetching the nave's stonework.
    const info=name==='gardens'?{blocks:[],seats:[],springs:[]}:layout
    info.blocks.push(...source.blocks)
    info.springs.push(...springs.splice(0))
    info.seats.push(...worshippers(frame))
    await writePacket(dir,name,scene,name==='interior'?{}:{...info,trees:name==='gardens'?nearbyTrees(0,0,500):[]})
  }
}
