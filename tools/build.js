import * as esbuild from 'esbuild'
import {mkdirSync,copyFileSync} from 'node:fs'
import {resolve} from 'node:path'
import rooms from '../src/renderers/webgpu/rooms.cjs'

export async function project(outdir,parts,review=false){
  mkdirSync(outdir+'/assets/sounds',{recursive:true})
  mkdirSync(outdir+'/assets/music',{recursive:true})
  mkdirSync(outdir+'/assets/plants',{recursive:true})
  mkdirSync(outdir+'/assets/materials',{recursive:true})
  for(const path of ['index.html','assets/patio-de-los-naranjos.jpg','assets/music/Azahar.mp3','assets/sounds/Fuente.mp3','assets/sounds/Giralda.mp3','assets/sounds/Bovedas.mp3','assets/plants/bark.jpg','assets/plants/LICENSE-trees.txt','assets/plants/credits.md','assets/materials/scans.bin','lib/LICENSE','assets/materials/LICENSE-CC0.txt']){
    copyFileSync(path,outdir+'/'+(path==='lib/LICENSE'?'three-LICENSE.txt':path))
  }
  rooms(outdir)
  return esbuild.context({
    entryPoints:['src/app.js'],outdir,bundle:true,format:'esm',target:'es2022',
    alias:{three:resolve('lib/three.core.min.js')},loader:{'.wgsl':'text','.bin':'binary'},
    define:{'import.meta.webgpu':'true','import.meta.prebuilt':'false','import.meta.workshop':String(review)},
    plugins:[{
      name:'construction',
      setup(build){
        build.onResolve({filter:/^seville:builders$/},()=>({path:'builders',namespace:'plan'}))
        build.onLoad({filter:/.*/,namespace:'plan'},()=>({
          resolveDir:resolve('src/seville'),
          contents:parts.map(name=>'import {'+name+'} from "./'+name+'.js"').join('\n')+
            '\nexport default ['+parts.join(',')+']'
        }))
      }
    }]
  })
}
export const precinct=['fabric','interior','giralda','patio','plazas']
if(import.meta.main){
  const ctx=await project('dist',precinct)
  if(process.argv.includes('--serve')){
    await ctx.watch()
    const {port}=await ctx.serve({servedir:'dist',host:'127.0.0.1',port:1914})
    console.log('http://127.0.0.1:'+port)
  }else{
    try{await ctx.rebuild()}finally{await ctx.dispose()}
  }
}
