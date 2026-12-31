// Cut each two-sided sheet exactly to the stone spring and cusps. The
// painted faces read from the nave. The two faces share physical bars.
import * as T from 'three'
import {leadedGlass} from '../architecture/craft/leaded.js'
import {archPath} from '../architecture/profiles.js'
import {material} from '../architecture/materials.js'
import {lancetPlate,wheelPlate,headPlate} from './vidrieras.js'

const tau=2*Math.PI
const bar=material('iron','#372f2b')
const sheets=new Map()

// Make the shared leaded plates in the local workshop. A whole run of
// windows samples the same graduated mips, including at grazing angles.
function plate(draw,number,columns,count,size){
  if(!sheets.has(draw)){
    const paper=document.createElement('canvas')
    paper.width=paper.height=size
    const g=paper.getContext('2d',{willReadFrequently:true})
    const w=size/columns,h=size*columns/count
    for(let i=0;i<count;i++){
      g.save()
      g.translate(i%columns*w,Math.floor(i/columns)*h)
      g.beginPath();g.rect(0,0,w,h);g.clip()
      g.lineJoin=g.lineCap='round'
      draw(g,i,w,h)
      g.restore()
    }
    const map=new T.DataTexture(new Uint8Array(g.getImageData(0,0,size,size).data.buffer),size,size)
    map.colorSpace=T.SRGBColorSpace
    map.wrapS=map.wrapT=T.RepeatWrapping
    map.generateMipmaps=true
    map.needsUpdate=true
    sheets.set(draw,leadedGlass(map))
  }
  const i=number%count
  return {paint:sheets.get(draw),u:i%columns,v:Math.floor(i/columns),w:1/columns,h:columns/count}
}

function sheet(f,outline,z,plate,x,top,w,h){
  const vertices=[],uv=[],p=outline.map(([a,b])=>new T.Vector2(a,b))
  const pieces=T.ShapeUtils.triangulateShape(p,[])
  for(const point of p){
    vertices.push(point.x,point.y,z)
    uv.push((plate.u+.5+(x-point.x)/w)*plate.w,(plate.v+(top-point.y)/h)*plate.h)
  }
  const geometry=new T.BufferGeometry()
  geometry.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
  geometry.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  geometry.setIndex(pieces.flat())
  geometry.computeVertexNormals()
  const mesh=new T.Mesh(geometry,plate.paint)
  mesh.userData.level=true
  mesh.receiveShadow=true
  f.add(mesh)
}

export function lightGlass(f,x,sill,z,width,spring,rise,index){
  const h=spring+rise-sill
  const path=[[x-width/2,sill],...archPath(x,spring,width/2,rise,true,16),[x+width/2,sill]]
  sheet(f,path,z,plate(lancetPlate,index,8,16,2048),x,sill+h,width,h)
  const rows=Math.round((spring-sill)/.528)
  for(let j=1;j<rows;j++)f.box(x,sill+(spring-sill)*j/rows,z,width,.021,.049,bar)
}

export function headGlass(f,x,y,z,w,rise,index,n,h){
  // Saw the lower margin around each arch in reverse order. No doubled
  // panes or masked overlap where the lights meet at their cusps.
  const top=archPath(x,y,w/2,rise,true,22),d=w/n
  for(let i=n-1;i>=0;i--)top.push(...archPath(x+(i+.5-n/2)*d,y,d/2,h,true,16).reverse().slice(1))
  top.pop()
  sheet(f,top,z,plate(headPlate,index,2,4,1024),x,y+rise,w,rise)
}

const sidePlate=(g,i,w,h)=>wheelPlate(g,i+3,w,h)
export function roseGlass(f,x,y,z,r,n,index=0){
  const paper=n?plate(wheelPlate,index,2,4,2048):plate(sidePlate,index-3,2,4,1024)
  const ring=Array.from({length:128},(_,i)=>[x+r*Math.cos(i*tau/128),y+r*Math.sin(i*tau/128)])
  sheet(f,ring,z,paper,x,y+r,2*r,2*r)
  const m=Math.round(r/.51)
  for(let i=1-m;i<m;i++){
    const u=r*i/m,len=2*Math.sqrt(r*r-u*u)
    f.box(x,y+u,z,len,.025,.055,bar)
    f.box(x+u,y,z,.021,len,.045,bar)
  }
}
