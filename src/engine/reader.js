import {MeshoptDecoder as decoder} from 'meshoptimizer/decoder'

// As in Oxford's mesh pages, expand into a single transferable allocation.
// No WebGL or WebGPU objects live in this worker.
async function packet(name){
  const response=await fetch(name+'.bin')
  if(!response.ok)throw Error('Cannot load '+response.url)
  const data=await new Response(response.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()
  const start=4+new DataView(data).getUint32(0,true)
  const plan=JSON.parse(new TextDecoder().decode(new Uint8Array(data,4,start-4)))
  return {plan,slice:([offset,size])=>new Uint8Array(data,start+offset,size)}
}
async function unpack(name,compact){
  const texturePage=!name.endsWith('-detail')
  const [{plan,slice},atlas]=await Promise.all([
    packet(name),texturePage&&packet(name+(compact?'-compact':'-full'))
  ])
  const shapes=plan.originals?.map(row=>row.shape)??plan.shapes
  let length=0
  function reserve(shape){
    const {count,tones,uv,twig,flow,index}=shape
    length+=count*(15+(tones?3:0)+(uv?8:0)+(twig?12:0)+(flow?12:0))+24
    if(index)length+=shape.length*(count<65535?2:4)
    if(shape.far)reserve(shape.far)
  }
  for(const shape of shapes)reserve(shape)
  for(const {count,colors} of plan.instances??[])length+=count*(colors?51:48)+4
  const page=new ArrayBuffer(length),transfer=[page]
  let offset=0
  function allocate(Type,n){
    offset=(offset+3)&~3
    const array=new Type(page,offset,n)
    offset+=array.byteLength
    return array
  }
  function column(range,n,stride,Type){
    const dst=allocate(Type,n*stride/Type.BYTES_PER_ELEMENT)
    decoder.decodeVertexBuffer(new Uint8Array(page,dst.byteOffset,dst.byteLength),n,stride,slice(range))
    return dst
  }
  async function texture(map,range){
    const image=await createImageBitmap(new Blob([atlas.slice(range)],{type:'image/webp'}))
    const {width,height}=image
    const canvas=new OffscreenCanvas(width,height),ctx=canvas.getContext('2d',{willReadFrequently:true})
    ctx.drawImage(image,0,0)
    image.close()
    const pixels=ctx.getImageData(0,0,width,height)
    canvas.width=1
    map.data=new Uint8Array(pixels.data.buffer)
    map.width=width
    map.height=height
    transfer.push(map.data.buffer)
  }
  async function images(){
    if(!atlas)return
    let offset=0,i=0
    for(const size of atlas.plan.pictures){
      await texture(plan.textures[i++],[offset,size])
      offset+=size
    }
  }
  const maps=images()
  await decoder.ready
  let scratch=new Uint8Array(0)
  function four(range,n,stride=4){
    if(scratch.length<n*stride)scratch=new Uint8Array(n*stride)
    decoder.decodeVertexBuffer(scratch,n,stride,slice(range))
    return scratch
  }
  function triples(range,n,Type){
    const source=four(range,n),out=allocate(Type,n*3)
    for(let i=0,j=0;i<n*4;i+=4){
      out[j++]=source[i];out[j++]=source[i+1];out[j++]=source[i+2]
    }
    return out
  }
  function expand(g){
    const {count:n,low,step,coords,axes,tones,index,length,uv,twig,flow}=g
    const p=new Uint16Array(four(coords,n,8).buffer),position=allocate(Float32Array,n*3)
    for(let i=0,j=0;i<n*4;i+=4){
      position[j++]=low[0]+p[i]*step[0]
      position[j++]=low[1]+p[i+1]*step[1]
      position[j++]=low[2]+p[i+2]*step[2]
    }
    g.position=position
    g.normal=triples(axes,n,Int8Array)
    if(tones)g.color=triples(tones,n,Uint8Array)
    if(flow)g.color=column(flow,n,12,Float32Array)
    if(uv)g.uv=column(uv,n,8,Float32Array)
    if(twig)g.twigOffset=column(twig,n,12,Float32Array)
    if(index){
      g.index=allocate(n<65535?Uint16Array:Uint32Array,length)
      decoder.decodeIndexBuffer(new Uint8Array(page,g.index.byteOffset,g.index.byteLength),
        length,g.index.BYTES_PER_ELEMENT,slice(index))
    }
    if(g.far)expand(g.far)
  }
  for(const g of shapes)expand(g)
  for(const item of plan.instances??[]){
    const {count,poses,colors}=item
    item.poses=column(poses,count,48,Float32Array)
    if(colors)item.colors=triples(colors,count,Uint8Array)
  }
  await maps
  postMessage({name,plan},transfer)
}
onmessage=({data:{name,compact}})=>unpack(name,compact).catch(error=>postMessage({name,error:error.message}))
