// Oxford's relief compiler measures error in metres. Bake a compact cut
// here, preserving material boundaries, normals and the original box order.
import {MeshoptEncoder as encoder,MeshoptSimplifier as simplify} from 'meshoptimizer'
import {compileRelief,shareRelief} from './relief.js'
import {Canvas,ImageData} from '@napi-rs/canvas'
import {gzipSync} from 'node:zlib'
import {writeFileSync} from 'node:fs'

const clamp=(v,min,max)=>Math.max(min,Math.min(max,v))
const bytes=a=>new Uint8Array(a.buffer,a.byteOffset,a.byteLength)
export async function writePacket(dir,name,scene,info){
  await Promise.all([simplify.ready,encoder.ready])
  shareRelief([scene])
  const main=[],detail=[],pictures=[],textures=[],paints=[],shapes=[],draws=[],originals=[]
  let pieces=main
  let size=0
  function write(data){
    const at=size
    size+=data.byteLength
    pieces.push(data)
    return [at,data.byteLength]
  }
  function library(list,make){
    const ids=new Map()
    return (object,...args)=>{
      if(!ids.has(object)){
        ids.set(object,list.length)
        list.push(make(object,...args))
      }
      return ids.get(object)
    }
  }
  const texture=library(textures,map=>{
    const {image}=map
    let source=image
    if(ArrayBuffer.isView(image.data)){
      source=new Canvas(image.width,image.height)
      source.getContext('2d').putImageData(new ImageData(new Uint8ClampedArray(bytes(image.data)),image.width,image.height),0,0)
    }
    const ratio=Math.min(1,1024/Math.max(image.width,image.height))
    const canvas=new Canvas(Math.round(image.width*ratio),Math.round(image.height*ratio))
    canvas.getContext('2d').drawImage(source,0,0,canvas.width,canvas.height)
    const {colorSpace,wrapS,wrapT,repeat,flipY,userData}=map
    const full=canvas.toBuffer('image/webp',88)
    let compact=full
    if(name!=='gardens'&&Math.max(canvas.width,canvas.height)>512){
      const small=new Canvas(Math.round(canvas.width/2),Math.round(canvas.height/2))
      small.getContext('2d').drawImage(canvas,0,0,small.width,small.height)
      compact=small.toBuffer('image/webp',87)
    }
    pictures.push({full,compact})
    return {colorSpace,wrapS,wrapT,repeat:repeat.toArray(),flipY,userData}
  })
  const paint=library(paints,m=>{
    const {defines,side,vertexColors,alphaTest,userData,transparent,opacity,depthWrite}=m
    return {defines,side,vertexColors,alphaTest,userData,transparent,opacity,depthWrite,
      color:m.color.toArray(),basic:m.isMeshBasicMaterial,map:m.map?.image?texture(m.map):undefined}
  })
  function column(data,count,stride){
    return write(encoder.encodeVertexBuffer(bytes(data),count,stride))
  }
  const shape=library(shapes,(g,relief,water,horizon)=>{
    if(!relief||!g.index)return encode(g,g.index&&new Uint32Array(g.index.array),false,water)
    const {near,far,original}=compileRelief(g)
    const entry=encode(g,near,true)
    if(horizon)entry.far=encode(horizon,compileRelief(horizon).near,true)
    else if(far)entry.far=encode(g,far,true)
    if(original&&name!=='gardens'){
      const offset=size
      size=detail.bytes??0
      pieces=detail
      originals.push({id:shapes.length,shape:encode(g,original,true)})
      detail.bytes=size
      pieces=main
      size=offset
    }
    return entry
  })
  function encode(g,indices,relief,water=false){
    const {position,normal,color,uv,twigOffset}=g.attributes
    const [remap,count]=indices&&relief?encoder.reorderMesh(indices,true,true):[null,position.count]
    const record={type:g.type,count,blade:g.userData.blade}
    if(g.type==='CylinderGeometry')record.parameters=g.parameters
    if(water)record.flow=column(color.array,count,12)
    if(indices){
      record.index=write(encoder.encodeIndexBuffer(bytes(indices),indices.length,4))
      record.length=indices.length
    }
    // Local bounds give millimetre precision even on the largest nave cuts.
    // Normals and linear colours retain independent seams at every arris.
    g.computeBoundingBox()
    const low=g.boundingBox.min.toArray(),high=g.boundingBox.max.toArray()
    const step=high.map((v,k)=>(v-low[k])/65535)
    const coords=new Uint16Array(count*4),tones=new Uint8Array(count*4),axes=new Int8Array(count*4)
    const tex=uv&&new Float32Array(count*2),offset=twigOffset&&new Float32Array(count*3)
    for(let i=0;i<position.count;i++){
      const j=remap?remap[i]:i
      if(j>=count)continue
      for(let k=0;k<3;k++){
        coords[4*j+k]=step[k]?Math.round((position.array[3*i+k]-low[k])/step[k]):0
        axes[4*j+k]=Math.round(127*normal.array[3*i+k])
        if(color)tones[4*j+k]=clamp(Math.round(255*color.array[3*i+k]),0,255)
        if(offset)offset[3*j+k]=twigOffset.array[3*i+k]
      }
      if(tex){tex[2*j]=uv.array[2*i];tex[2*j+1]=uv.array[2*i+1]}
    }
    return {...record,low,step,coords:column(coords,count,8),axes:column(axes,count,4),
      tones:color&&!water&&column(tones,count,4),uv:tex&&column(tex,count,8),twig:offset&&column(offset,count,12)}
  }
  const pose=library(info.instances=[],m=>{
    const n=m.count,poses=new Float32Array(n*12),colors=m.instanceColor&&new Uint8Array(n*4)
    const a=m.instanceMatrix.array,stride=m.instanceMatrix.itemSize
    for(let i=0;i<n;i++){
      for(let j=0;j<12;j++)poses[12*i+j]=a[i*stride+Math.floor(j/3)*(stride/4)+j%3]
      if(colors)for(let j=0;j<3;j++)colors[4*i+j]=clamp(Math.round(255*m.instanceColor.getComponent(i,j)),0,255)
    }
    return {count:n,poses:column(poses,n,48),colors:colors&&column(colors,n,4)}
  })
  scene.traverse(m=>{
    if(!m.isMesh)return
    const {userData,castShadow,receiveShadow}=m
    const {horizonShape,...props}=userData
    // Carry both Oxford sprig densities for the patio oranges. The more
    // distant plaza stands need only their light crown. Keep palm fronds.
    for(let p=m;p.parent;p=p.parent)if(p.parent.isLOD){
      const level=p.parent.children.indexOf(p)
      if(!level)return
      if(p.parent.userData.species==='orange')props.farCrown=level===2
      else if(level!==2)return
    }
    if(m.isInstancedMesh&&!m.boundingSphere)m.computeBoundingSphere()
    const bounds=m.isInstancedMesh?m:m.geometry
    if(!bounds.boundingSphere)bounds.computeBoundingSphere()
    const {center,radius}=bounds.boundingSphere
    props.bounds=[center.x,center.y,center.z,radius]
    if(props.levels)props.levels=props.levels.map(({range,count})=>({range:Math.min(range,1e5),count}))
    draws.push({g:shape(m.geometry,userData.relief,m.material.userData.fountain,horizonShape),p:paint(m.material),i:m.isInstancedMesh?pose(m):undefined,
      matrix:m.matrixWorld.toArray(),userData:props,castShadow,receiveShadow})
  })
  function emit(file,metadata,data){
    const header=Buffer.from(JSON.stringify(metadata)),prefix=Buffer.alloc(4)
    prefix.writeUInt32LE(header.length)
    const packet=gzipSync(Buffer.concat([prefix,header,...data]),{level:4})
    console.log(file,Math.round(packet.byteLength/1024),'KiB')
    writeFileSync(dir+'/'+file+'.bin',packet)
  }
  // Keep the geometric dictionary identical across display sizes.
  // Glass and painted panels have their own resolution-specific page.
  emit(name,{...info,textures,paints,shapes,draws},main)
  for(const size of name==='gardens'?['compact']:['full','compact'])
    emit(name+'-'+size,{pictures:pictures.map(p=>p[size].length)},pictures.map(p=>p[size]))
  if(originals.length)emit(name+'-detail',{originals},detail)
}
