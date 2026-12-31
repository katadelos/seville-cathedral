import * as esbuild from 'esbuild'
import {mkdirSync,copyFileSync} from 'node:fs'
import {resolve} from 'node:path'
import rooms from '../src/renderers/webgpu/rooms.cjs'
import {compactMaterials} from './materials.js'
import {bake} from './bake.js'

function assets(outdir){
  for(const folder of ['sounds','music','plants','materials'])mkdirSync(outdir+'/assets/'+folder,{recursive:true})
  for(const path of ['index.html','assets/patio-de-los-naranjos.jpg','assets/music/Azahar.mp3','assets/sounds/Fuente.mp3',
    'assets/sounds/Giralda.mp3','assets/sounds/Bovedas.mp3','assets/plants/bark.jpg','assets/plants/LICENSE-trees.txt',
    'assets/plants/credits.md','assets/materials/scans.bin','assets/materials/LICENSE-CC0.txt'])
    copyFileSync(path,outdir+'/'+path)
  copyFileSync('lib/LICENSE',outdir+'/three-LICENSE.txt')
  copyFileSync('node_modules/meshoptimizer/LICENSE.md',outdir+'/meshoptimizer-LICENSE.md')
  rooms(outdir)
}

const common={bundle:true,format:'esm',target:'es2022'}
function viewer(outdir,parts,review,engine,compact){
  const gpu=engine==='webgpu'
  const name=review?'app':engine+(compact?'-compact':'')
  return esbuild.context({
    ...common,entryPoints:['src/app.js'],outfile:outdir+'/'+name+'.js',minify:!review,
    alias:{three:resolve(gpu?'lib/three.core.min.js':'lib/three.module.min.js')},
    loader:{'.wgsl':'text','.bin':'binary'},
    define:{'import.meta.webgpu':String(gpu),'import.meta.prebuilt':'false','import.meta.workshop':String(review),
      'import.meta.packed':String(compact)},
    plugins:[{
      name:'construction',
      setup(build){
        build.onResolve({filter:/^seville:builders$/},()=>({path:'builders',namespace:'plan'}))
        build.onLoad({filter:/.*/,namespace:'plan'},()=>({
          resolveDir:resolve('src/seville'),
          contents:parts.map(name=>'import {'+name+'} from "./'+(name==='stairways'?'fabric':name)+'.js"').join('\n')+
            '\nexport const nave='+(parts.includes('interior')?'interior':'null')+'; export const tower='+(parts.includes('giralda')?'giralda':'null')+'; export default ['+parts.join(',')+']'
        }))
      }
    }]
  })
}
export const precinct=['fabric','interior','giralda','patio','plazas']
export async function project(outdir,parts,review,engine='webgpu'){
  assets(outdir)
  return viewer(outdir,parts,review,engine,false)
}
if(import.meta.main){
  const outdir='dist'
  assets(outdir)
  const builds=await Promise.all(['webgpu','webgl'].flatMap(engine=>[
    viewer(outdir,['stairways','giralda','patio','plazas'],false,engine,false),viewer(outdir,['stairways','giralda'],false,engine,true)]))
  const boot=await esbuild.context({...common,entryPoints:['src/bootstrap.js'],outfile:outdir+'/app.js'})
  builds.push(boot,await esbuild.context({...common,entryPoints:['src/engine/reader.js'],outfile:outdir+'/reader.js',minify:true}))
  try{
    await Promise.all([bake(outdir),compactMaterials(outdir)])
    await Promise.all(builds.map(ctx=>ctx.rebuild()))
    if(process.argv.includes('--serve')){
      await Promise.all(builds.map(ctx=>ctx.watch()))
      const {port}=await boot.serve({servedir:outdir,host:'127.0.0.1',port:1914})
      console.log('http://127.0.0.1:'+port)
      await new Promise(()=>{})
    }
  }finally{await Promise.all(builds.map(ctx=>ctx.dispose()))}
}
