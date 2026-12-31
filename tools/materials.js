import {mkdirSync,readFileSync,statSync,writeFileSync} from 'node:fs'
import {join} from 'node:path'

// Keep the Oxford scan directory, credits and sheet order. Each sheet
// packs eight grey maps. At exactly half size a bilinear sample averages
// one 2 × 2 block without borrowing from the neighbouring channel.
export async function compactMaterials(outdir){
  const source='assets/materials/scans.bin'
  const folder=join(outdir,'assets/materials'),target=join(folder,'scans-compact.bin')
  const modified=Math.max(...[source,new URL(import.meta.url),'package-lock.json'].map(path=>statSync(path).mtimeMs))
  if(statSync(target,{throwIfNoEntry:false})?.mtimeMs>modified)return
  const {Canvas,loadImage}=await import('@napi-rs/canvas')
  const input=readFileSync(source)
  let at=4+input.readUInt32LE(0)
  const directory=JSON.parse(input.subarray(4,at))
  const canvas=new Canvas(1024,1280),ctx=canvas.getContext('2d')
  ctx.imageSmoothingQuality='low'
  const sheets=[]
  for(const entry of Object.values(directory.scans)){
    const end=at+entry.bytes
    const image=await loadImage(input.subarray(at,end))
    at=end
    ctx.drawImage(image,0,0,canvas.width,canvas.height)
    const sheet=await canvas.encode('webp',90)
    entry.bytes=sheet.length
    sheets.push(sheet)
  }
  const header=Buffer.from(JSON.stringify(directory)),size=Buffer.alloc(4)
  size.writeUInt32LE(header.length)
  mkdirSync(folder,{recursive:true})
  writeFileSync(target,Buffer.concat([size,header,...sheets]))
}
