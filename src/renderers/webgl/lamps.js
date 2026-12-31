import * as T from 'three'
import {heightAt} from '../../landscape/terrain.js'

// One filtered R8 lookup replaces a loop over the entire street's lamps.
// Keep the fall-off of each lantern and candle at its surveyed height.
export function lanternField(){
  const width=160,depth=24,stride=width*width
  const data=new Uint8Array(stride*depth)
  const matrix=new T.Matrix4()
  const map=new T.Data3DTexture(data,width,width,depth)
  map.format=T.RedFormat
  map.minFilter=map.magFilter=T.LinearFilter
  map.needsUpdate=true
  function add(mesh){
    const {source,level,burner}=mesh.userData
    if(source!=='gas'||!mesh.isInstancedMesh)return
    map.needsUpdate=true
    // Registration can follow the first visibility update. Include the
    // entire static fixture list, even if only a prefix is drawn today.
    for(let i=0;i<mesh.instanceMatrix.count;i++){
      mesh.getMatrixAt(i,matrix)
      const m=matrix.premultiply(mesh.matrixWorld).elements
      const x=m[12],z=m[14],y=m[13]+(level?0:heightAt(x,z))
      const candle=burner===3,r=candle?3:10
      const a=(x+159)/2,b=(z+159)/2,c=(y+7)/2
      for(let k=Math.max(0,Math.ceil(c-r));k<=Math.min(depth-1,c+r);k++)
        for(let j=Math.max(0,Math.ceil(b-r));j<=Math.min(width-1,b+r);j++)
          for(let u=Math.max(0,Math.ceil(a-r));u<=Math.min(width-1,a+r);u++){
            const d=(u-a)**2+(j-b)**2+(k-c)**2
            if(d>=r*r)continue
            const q=u+j*width+k*stride
            data[q]=Math.min(255,data[q]+Math.round((candle?44:511)*(1-d/(r*r))/(.87+d)))
          }
    }
  }
  return {map,add}
}
