// Each bowl, falling thread and crown of spray shares Oxford's water
// pass, including the previous-view reflection and the sun shadow maps.
import * as T from 'three'

const tau=2*Math.PI,{sin,cos,sqrt}=Math
const water=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide})
water.userData.fountain=true
export const springs=[]
export function fountainWater(f,large){
  const [x,z]=f.survey(0,0)
  springs.push({x,z,y:f.datum+(large?1.04:1.21),large})
  const positions=[],normals=[],colour=[],uv=[],indices=[]
  function add(p,n,parameters,u,v){
    const index=positions.length/3
    positions.push(...p)
    normals.push(...n)
    colour.push(...parameters)
    uv.push(u,v)
    return index
  }
  // An impact is specified once. The last section of each falling jet,
  // the seed of its splash and the wave source on the pool all coincide.
  function bowl(y,radius,count,impact,startY,startR,vy,thickness){
    const style=[radius,impact,2],up=[0,1,0]
    const centre=add([0,y,0],up,style,0,0)
    for(let j=0;j<96;j++){
      const u=radius*sin(tau*j/96),v=radius*cos(tau*j/96)
      const i=add([u,y,v],up,style,u,v)
      indices.push(centre,i,j===95?centre+1:i+1)
    }
    const duration=(vy+sqrt(vy*vy+19.62*(startY-y)))/9.81
    const speed=(impact-startR)/duration
    const flow=Math.hypot(speed,vy)
    for(let j=0;j<count;j++){
      const angle=tau*j/count,x=sin(angle),z=cos(angle)
      const phase=j*2.39996+startY
      for(let i=0;i<=28;i++){
        const t=duration*i/28,r=startR+speed*t,h=startY+vy*t-4.905*t*t
        const vertical=vy-9.81*t,v=Math.hypot(vertical,speed)
        // Constant flux narrows the lower end as the water accelerates.
        const radius=thickness*sqrt(flow/v)
        for(let k=0;k<8;k++){
          const a=tau*k/8,b=cos(a)*vertical/v
          const n=[z*sin(a)+x*b,-cos(a)*speed/v,-x*sin(a)+z*b]
          const p=add([r*x+radius*n[0],h+radius*n[1],r*z+radius*n[2]],n,[phase,thickness,3],t,k/8)
          if(i){
            const q=k===7?p-7:p+1
            indices.push(p-8,q-8,p,p,q-8,q)
          }
        }
      }
      // Low spray leaves the pool on short ballistic flights. The
      // particle's phase and velocity stay fixed over its whole surface.
      const splash=radius>1
      for(let i=0;i<(splash?27:16);i++){
        const seed=phase+i*5.16346,a=seed*3.7
        const life=(splash?.175:.108)*(1+.6*sin(seed*7.13))
        const dx=.59*cos(a),dz=.59*sin(a),size=(splash?.007:.005)*(1+.45*sin(seed))
        const cx=x*impact+.031*sin(seed),cz=z*impact+.031*cos(seed)
        const base=positions.length/3
        for(const n of [[1,0,0],[0,0,1],[-1,0,0],[0,0,-1],[0,1,0],[0,-1,0]])
          add([cx+size*n[0],y+size*n[1]*1.36,cz+size*n[2]],n,[seed,life,4],dx,dz)
        for(let k=0;k<4;k++){
          const u=base+k,v=base+(k+1)%4
          indices.push(u,v,base+4,v,u,base+5)
        }
      }
    }
  }
  if(large){
    bowl(.31,2.168,8,1.291,1.431,1.029,.109,.019)
    bowl(1.508,.846,8,.529,1.709,.032,1.764,.011)
  }else bowl(1.058,.766,4,.563,1.584,.192,.711,.011)
  const g=new T.BufferGeometry()
  for(const [name,data,size] of [['position',positions,3],['normal',normals,3],['color',colour,3],['uv',uv,2]])
    g.setAttribute(name,new T.Float32BufferAttribute(data,size))
  g.setIndex(indices)
  const mesh=new T.Mesh(g,water)
  mesh.userData.maxRange=92
  mesh.name='Fuente'
  f.add(mesh)
}
