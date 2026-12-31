import * as T from 'three'
import {paints,complexions,headTypes} from './rig.js'

const hair=['#523326','#251d1b','#66432f','#36241e','#533120','#725133','#211d19','#3d271d']
const greys=['#80766d','#a89e92','#74665b','#c2bbab']
const eyes=['#445562','#5e5039','#654430','#3f3129','#536354','#353939']
const skin=['#c69272','#c38a6a','#d3a485','#b78260','#deb095','#cd977e','#ad7858','#d5a992']
const white='#ffffff'

function relative(colour,base){
  const c=new T.Color(colour),b=new T.Color(base)
  return c.setRGB(c.r/b.r,c.g/b.g,c.b/b.b)
}

// Every sitter has one palette row. A zero alpha masks an optional
// clothing layer. Positive values also select the woven cloth pattern.
export function palette(actors,outfit){
  const data=new Float32Array(actors.length*paints.length*4)
  let offset=0
  for(const p of actors){
    const {seed,kind,lady}=p
    const child=kind==='child',old=!child&&((seed>>>22)&7)===1
    const beard=!lady&&!child&&kind!=='priest'&&((seed>>>12)&7)===1
    const locks=old?greys[seed>>9&3]:hair[seed>>10&7]
    const style=child?3:old?2:[0,4,1,0,1,4,0,1][seed>>21&7]
    p.portrait=+lady*headTypes+style
    const {colours,cloth}=outfit(kind,seed)
    // Men passing the cathedral threshold have taken off their hats.
    if(p.track.bare)for(const hat of ['country','cap','bowler','straw','strawBand'])delete colours[hat]
    Object.assign(colours,{
      fixed:white,eye:white,skin:relative(skin[seed>>17&7],complexions[+lady]),hair:locks,
      beard:beard&&locks,whiskers:!lady&&!child&&kind!=='priest'&&(beard||seed>>10&1)&&locks,
      spectacles:!child&&old&&(seed>>3&1)&&white
    })
    for(const dye of paints){
      if(dye==='features'){
        for(let k=0;k<4;k++)data[offset+k]=((seed>>>(8*k))&255)/127.5-1
      }else if(dye==='portrait'){
        relative(eyes[(seed>>>12)%eyes.length],'#5a4437').toArray(data,offset)
        data[offset+3]=child?-1:old?.76:.13
      }else if(dye==='build'){
        data.set([p.stout,p.chest,+old,+child],offset)
      }else if(colours[dye]){
        new T.Color(colours[dye]).toArray(data,offset)
        data[offset+3]=cloth[dye]??1
      }
      offset+=4
    }
  }
  return new T.DataTexture(data,paints.length,actors.length,T.RGBAFormat,T.FloatType)
}
