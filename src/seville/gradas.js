import {heightAt} from '../landscape/terrain.js'
import {material} from '../architecture/materials.js'

// The long flags are level. Successive lower courses disappear into the
// rising street, leaving fewer risers towards the south and east. Shared
// corner returns keep the walk surface coincident with the cut stones.
const west=-66.44,north=-100.43,south=40.427
const tread=.339,rise=.169,top=.072,count=9
const flags=['#c9baa2','#cabfa8','#c5b698','#d7cab5','#c7b99d','#cfbea3']
  .map(c=>material('ashlar',c))
const seam=material('ashlar','#796754')
export function gradasFloor(x,z){
  if(x>56||x<west-count*tread||z<north-count*tread||z>south+count*tread)return
  if(x>=-58&&z>=-92&&(x>=-49||z<38))return
  const d=Math.max(0,west-x,north-z,z-south)
  return Math.max(heightAt(x,z)+.013,top-rise*Math.ceil(d/tread))
}

function course(s,x1,z1,x2,z2,y,side,row){
  const alongX=z1===z2,length=alongX?x2-x1:z2-z1
  const n=Math.ceil(length/1.048),step=length/n
  const stone=(u,h,v,w,H,d,c)=>s.box(x1+(alongX?u:side*v),y+h,z1+(alongX?side*v:u),
    alongX?w:d,H,alongX?d:w,c)
  stone(length/2,-.116,-tread/2-.014,length,.192,tread-.006,seam)
  for(let j=0;j<n;j++){
    const x=(j+.5)*step,c=flags[(j*7+row+j%3)%flags.length]
    stone(x,-.091,-tread/2,step-.008,.179,tread-.006,c)
    stone(x,-.029,.001,step-.008,.053,.023,c)
  }
}

export function gradas(s){
  for(const [x,z,w,d] of [[(west-58)/2,(north+south)/2,-58-west,south-north],
    [-1,(north-92)/2,114,-92-north],[-53.5,(south+38)/2,9,south-38]]){
    s.box(x,-.572,z,w,1.227,d,flags[0])
  }
  for(let i=0;i<=count;i++){
    const x=west-i*tread,z=north-i*tread,end=south+i*tread,y=top-i*rise
    course(s,x,z,56,z,y,-1,i)
    course(s,x,z+tread,x,end-tread,y,-1,i)
    course(s,x,end,-49,end,y,1,i)
  }
}
