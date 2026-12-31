import {build} from 'esbuild'
import {resolve} from 'node:path'
import {statSync} from 'node:fs'
import {pathToFileURL} from 'node:url'

export async function bake(dir){
  const target=resolve('.cache/precinct.mjs')
  const result=await build({entryPoints:['tools/precinct.js'],outfile:target,bundle:true,format:'esm',platform:'node',
    packages:'external',metafile:true,alias:{three:resolve('lib/three.core.min.js')},loader:{'.bin':'binary','.wgsl':'text'},
    define:{'import.meta.webgpu':'true','import.meta.prebuilt':'false','import.meta.workshop':'false','import.meta.profile':'{"capacity":"compact"}'}})
  const inputs=[...Object.keys(result.metafile.inputs).filter(path=>!path.startsWith('<')),'tools/bake.js','assets/plants/bark.jpg','package-lock.json']
  const modified=Math.max(...inputs.map(path=>statSync(path).mtimeMs))
  const packets=['gardens','gardens-compact',...['shell','interior'].flatMap(layer=>
    ['','-detail','-full','-compact'].map(suffix=>layer+suffix))]
  if(packets.every(name=>statSync(dir+'/'+name+'.bin',{throwIfNoEntry:false})?.mtimeMs>modified))return
  const {precinct}=await import(pathToFileURL(target))
  await precinct(dir)
}
