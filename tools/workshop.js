// Use the same construction graph, WebGPU passes, survey eyes and physical
// clearance as a visit. Keep the working files out of the project.
import {chromium} from 'playwright'
import {project,precinct} from './build.js'
import {mkdtempSync,rmSync,readFileSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'

const args=process.argv.slice(2),eyes=[],paths=[]
let parts=precinct,output=join(tmpdir(),'sevilla'),width=960,height=600,time='Morning'
while(args.length){
  const option=args.shift()
  if(option==='--part')parts=args.shift().split(',')
  else if(option==='--eye')eyes.push(args.splice(0,5).map(Number))
  else if(option==='--level')eyes.at(-1).push(Number(args.shift()))
  else if(option==='--match'){
    // Oxford Street View records true compass headings and vertical
    // field of view. Its projected camera.at is specific to Britain.
    const [file,name]=args.shift().split('#')
    const data=JSON.parse(readFileSync(file,'utf8'))
    const row=(data.views??[data]).find(v=>!name||v.name===name)
    if(!row)throw Error('No Street View projection named '+name)
    const {view,camera,latlon:[lat,lon]}=row
    const E=(lon+5.993)*88463,S=(37.3862-lat)*111000
    const a=Math.atan2(.097,.995)
    const x=19+Math.cos(a)*E-Math.sin(a)*S,z=-45+Math.sin(a)*E+Math.cos(a)*S
    eyes.push([x,z,view.heading+a*180/Math.PI,view.pitch,camera.above,null,camera.fov])
    ;[width,height]=camera.size
  }
  else if(option==='--path')paths.push(args.splice(0,4).map(Number))
  else if(option==='--route')paths.push(args.shift().split(',').map(Number))
  else if(option==='--size')[width,height]=args.splice(0,2).map(Number)
  else if(option==='--time')time=args.shift()
  else if(option==='-o')output=args.shift()
  else throw Error('Unknown workshop option '+option)
}
if(!parts.every(p=>precinct.includes(p)))throw Error('Choose from '+precinct.join(', '))
const dir=mkdtempSync(join(tmpdir(),'sevilla-'))
const ctx=await project(dir,parts,true)
let browser
try{
  await ctx.rebuild()
  const {port}=await ctx.serve({servedir:dir,host:'127.0.0.1'})
  browser=await chromium.launch({executablePath:process.env.CHROME,args:['--enable-unsafe-webgpu','--enable-gpu']})
  const page=await browser.newPage({viewport:{width,height}})
  page.on('console',m=>{if(m.type()==='error'||m.type()==='warning')console.error(m.text())})
  page.on('pageerror',e=>console.error(e))
  await page.goto('http://127.0.0.1:'+port)
  await page.waitForFunction(()=>window.workshop?.frames||!document.querySelector('#loading div'),null,{timeout:90000})
  const survey=await page.evaluate(paths=>{
    if(!window.workshop?.frames)throw Error(document.querySelector('#loading').textContent)
    const {stops,free,floor}=window.workshop
    document.body.classList.add('quiet')
    const blockedStops=stops.filter(([,x,z,,,,level])=>!free(x,z,level)).map(([name])=>name)
    const routes=paths.map(points=>{
      let y
      for(let j=0;j<points.length-2;j+=2){
        const [x,z,X,Z]=points.slice(j,j+4)
        const n=Math.max(1,Math.ceil(Math.hypot(X-x,Z-z)*20))
        for(let i=0;i<=n;i++){
          const a=x+(X-x)*i/n,b=z+(Z-z)*i/n
          y=floor(a,b,y)
          if(y===null)return {blocked:[a,b],segment:j/2}
        }
      }
      return points.length===4?'clear':{endHeight:y}
    })
    return {blockedStops,routes}
  },paths)
  console.dir(survey,{depth:null})
  await page.selectOption('#time',{label:time},{force:true})
  if(!eyes.length&&!paths.length)eyes.push(null)
  for(const [i,eye] of eyes.entries()){
    const target=await page.evaluate(eye=>{
      if(eye)window.workshop.setEye(...eye)
      return window.workshop.frames+12
    },eye)
    await page.waitForFunction(n=>window.workshop.frames>=n,target,{timeout:90000})
    const path=output+'-'+(i+1)+'.png'
    await page.screenshot({path})
    console.log(path)
  }
}finally{
  await browser?.close()
  await ctx.dispose()
  rmSync(dir,{recursive:true})
}
