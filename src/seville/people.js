// The precinct uses the Oxford crowd rig and the native renderer's
// Motion stream. Only the route cursor and local dress palette differ.
import * as T from 'three'
import {contactShadows} from '../activity/figures.js'
import * as rig from '../activity/people/rig.js'
import {palette} from '../activity/people/palette.js'
import {clothing} from '../activity/people/clothing.js'
import {head,releaseHeads} from '../activity/people/heads.js'
import {motionAtlas} from '../activity/people/motion.js'
import {gradasFloor} from './gradas.js'
import {heightAt} from '../landscape/terrain.js'
import {worshippers} from './pews.js'
import {routes} from './routes.js'
import {dress,outfit} from './dress.js'
import {profile} from '../engine/profile.js'

const {smoothstep,clamp}=T.MathUtils
const {sin,cos,abs}=Math
const fraction=t=>t-Math.floor(t)
const rows=rig.samples+1
const tau=Math.PI*2
const levels=profile.compact?[266,96,42]:rig.levels
const floor=a=>gradasFloor(a.x,a.z)??(a.y+heightAt(a.x,a.z))
const gait={
  gentleman:[rig.walk,rig.amble,rig.stroll],worker:[rig.brisk,rig.purposeful,rig.walk],
  priest:[rig.elder,rig.cautious],child:[rig.hurry],lady:[rig.dress,rig.quickDress],
  nun:[rig.slowDress],vendor:[rig.dress]
}

function character(p,id){
  const seed=Math.imul(id+17,0x9e3779b1)>>>0
  const lady=['lady','nun','vendor'].includes(p.kind),child=p.kind==='child'
  const choices=gait[p.kind]
  const scale=p.action==='seated'?.978+.006*(seed>>13&7):(child?.641:lady?.869:.914)+.016*(seed>>13&7)
  const clip=choices[(seed>>>22)%choices.length]
  return {id,seed,lady,kind:p.kind,scale,build:.913+.024*(seed>>5&7),
    chest:(seed>>24&7)*.125-.41,stout:(seed>>11&7)*.147-.32,
    phase:id*2.39,cycle:fraction(id*.659),feet:[{},{}],
    clip,track:p,cycleLength:2*rig.stepLength[clip]*scale,y:floor(p),detail:0}
}

// One palette and movement atlas serve all outfits and heads. Each batch
// carries stable motionActors identities for the velocity and shadow passes.
function batches(scene,actors){
  const clips=new Set([rig.idle,rig.turn,rig.observe,rig.restless,rig.listen,rig.talk,
    rig.offer,rig.enquire,rig.explain,rig.inspect,rig.sorting,rig.seated])
  for(const p of actors)clips.add(p.clip)
  const keys=motionAtlas(clips)
  const poses=new T.DataTexture(keys,rig.joints*3,keys.length/(rig.joints*12),T.RGBAFormat,T.HalfFloatType)
  const atlas={poses,colours:palette(actors,outfit),elapsed:{value:0}}
  const all=[],material=new T.MeshLambertMaterial({vertexColors:true})
  material.defines={CROWD:1}
  const matrix=new T.Matrix4()
  const pose=new Float32Array(rig.stride)
  function batch(parts,capacity){
    const g=clothing(parts)
    const mesh=new T.InstancedMesh(g,material,capacity)
    mesh.count=0
    mesh.frustumCulled=false
    mesh.receiveShadow=true
    mesh.poseAtlas=atlas
    mesh.motionActors=[]
    mesh.userData={level:true,walkers:true,crowd:true}
    mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
    const data=new T.InstancedInterleavedBuffer(new Float32Array(capacity*rig.stride),
      rig.stride).setUsage(T.DynamicDrawUsage)
    let offset=0
    for(const [name,size] of Object.entries(rig.fields)){
      g.setAttribute(name,new T.InterleavedBufferAttribute(data,size,offset))
      offset+=size
    }
    scene.add(mesh)
    all.push({mesh,data})
    return p=>{
      const i=mesh.count++
      mesh.motionActors[i]=p
      mesh.setMatrixAt(i,matrix)
      data.array.set(pose,i*rig.stride)
    }
  }
  const bodies=new Map(),heads=new Map()
  // Each route owns its outfit and portrait for the entire visit.
  // A batch never needs room for actors of a different kind.
  const roles=new Map(),sitters=new Uint16Array(rig.portraits)
  for(const p of actors){
    roles.set(p.kind,(roles.get(p.kind)??0)+1)
    sitters[p.portrait]++
  }
  for(const [kind,n] of roles)bodies.set(kind,[0,1,2,3].map(i=>batch(dress(kind,i),n)))
  for(let id=0;id<sitters.length;id++)if(sitters[id]){
    heads.set(id,[false,true].map(low=>batch(head(id,low),sitters[id])))
  }
  releaseHeads()
  for(const p of actors){
    p.body=bodies.get(p.kind)
    p.head=heads.get(p.portrait)
  }
  return {
    pose,
    begin(){for(const {mesh} of all)mesh.count=0},
    draw(p,level,c,s){
      const {x,z}=p.track,h=p.scale,w=h*p.build
      matrix.set(w*c,0,h*s,x,0,h,0,p.y,-w*s,0,h*c,z,0,0,0,1)
      p.body[level](p)
      if(level<rig.headLevels)p.head[level](p)
    },
    end(){
      for(const {mesh,data} of all){
        mesh.visible=mesh.count>0
        if(!mesh.visible)continue
        mesh.instanceMatrix.needsUpdate=true
        data.needsUpdate=true
      }
    }
  }
}

// Anchor the shoe on first contact. While it bears weight, compensate
// for the arc described by a turn. Release before the heel lifts again.
function plant(p,i,pose,weight,frame,shade,c,s){
  const phase=fraction(p.cycle+.5*i),side=i?1:-1
  const {x,z}=p.track,y=p.y
  const width=p.scale*p.build
  const leg=side*width*(rig.hipOffset+(rig.trackOffset-rig.hipOffset)*weight+.009*(1-weight))
  const along=p.scale*(rig.travel(phase,rig.stepLength[p.clip])*weight+.032*side*(1-weight))
  const X=x+leg*c+along*s,Z=z+along*c-leg*s
  const foot=p.feet[i]
  if(foot.frame!==frame-1||phase<foot.phase||phase>rig.toeOff||weight<.45){
    foot.x=X;foot.z=Z;foot.y=y
  }
  foot.phase=phase;foot.frame=frame
  const lock=(1-smoothstep(phase,.5,rig.toeOff))*weight
  const dx=(foot.x-X)*lock,dz=(foot.z-Z)*lock,at=12+i*3
  pose[at]=clamp((dx*c-dz*s)/width,-.105,.105)
  pose[at+1]=clamp((foot.y-y)*lock/p.scale,-.105,.105)
  pose[at+2]=clamp((dx*s+dz*c)/p.scale,-.105,.105)
  const contact=(1-.82*weight*sin(Math.PI*smoothstep(phase,rig.toeOff,.98)))*p.scale
  const centre=p.scale*(.05+.085*weight*smoothstep(phase,.35,rig.toeOff)*(1-smoothstep(phase,rig.toeOff,.86)))
  shade(X+dx+centre*s,y+pose[at+1]*p.scale,Z+dz+centre*c,.16*contact,.281*contact,c,s)
}

export function people(s,scene,free,step){
  const actors=routes(free).concat(worshippers(s)).map(character)
  const crowd=batches(scene,actors)
  const shadows=contactShadows(actors.length*3),local=new T.Matrix4()
  scene.add(shadows)
  function shade(x,y,z,w,d,c,s){
    local.set(w*c,0,d*s,x,0,1,0,y+.012,-w*s,0,d*c,z,0,0,0,1)
    shadows.setMatrixAt(shadows.count++,local)
  }
  const view=new T.Frustum(),projection=new T.Matrix4(),span=new T.Sphere()
  const pose=crowd.pose
  let frame=0,time=0
  return (dt,camera)=>{
    time+=dt;frame++
    shadows.count=0
    crowd.begin()
    const eye=camera.position
    const focal=.5*camera.projectionMatrix.elements[5]*window.innerHeight
    view.setFromProjectionMatrix(projection.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse))
    for(const p of actors){
      const a=p.track,last=p.cycle
      let yaw=0,turn=0,pivot=false
      if(a.mobile){
        const X=a.x,Z=a.z,A=a.heading
        a.update(dt)
        p.y=floor(a)
        yaw=a.heading-A
        yaw-=tau*Math.round(yaw/tau)
        turn=abs(yaw)/Math.max(dt,.001)
        pivot=a.speed<.08&&turn>.06
        const dx=a.x-X,dz=a.z-Z
        p.cycle=fraction(last+(pivot?abs(yaw)/Math.PI:Math.sqrt(dx*dx+dz*dz)/p.cycleLength))
      }
      const {x,z,heading,speed,action}=a
      const y=p.y
      span.center.set(x,y+.91*p.scale,z)
      span.radius=1.27*p.scale
      const d2=eye.distanceToSquared(span.center)
      if(d2>145*145)continue
      const visible=view.intersectsSphere(span)
      if(!visible&&d2>18*18)continue
      const d=Math.sqrt(d2)
      if(d<15&&!pivot&&speed>.08&&(last<.5)!==(p.cycle<.5))step(p,camera,d)
      if(eye.y<y+2*p.scale&&(x-eye.x)**2+(z-eye.z)**2<.33*.33)continue
      // Continue to cast an articulated solar shadow behind the camera.
      // Its silhouette already includes head, hair and hat.
      let level=3
      if(visible){
        const h=1.79*p.scale*focal/Math.max(1,d)
        level=p.detail
        while(level>0&&h>levels[level-1]*1.08)level--
        while(level<3&&h<levels[level]*.92)level++
        p.detail=level
      }
      const beat=time+p.phase,weight=smoothstep(speed,.012,.415)
      const c=cos(heading),s=sin(heading)
      const rest=action?rig[action]:rig.idle
      pose.fill(0)
      pose[0]=(pivot?rig.turn:p.clip)*rows
      pose[1]=p.cycle
      pose[2]=pivot?smoothstep(turn,.08,1.12):weight
      pose[3]=p.id
      if(visible&&d<17){
        const near=1-smoothstep(d,9,17),scan=time*(.88+.036*(p.id%9))+p.phase
        const gaze=.35*smoothstep(sin(scan),.22,.91)*sin(.53*scan)+.048*sin(1.63*scan)
        const talk=action==='talk'||action==='offer'||action==='explain'
        pose[7]=near*clamp(gaze*(talk?.31:1)+.042*yaw/Math.max(.01,dt),-.69,.69)
        pose[18]=near*(.036+.033*sin(1.27*scan)+.083*smoothstep(cos(.81*scan),.47,.98)
          +(talk?.048*sin(5.6*scan):0))
        pose[19]=near*(.028*sin(.72*scan)-.078*pose[7])
      }
      pose[9]=rest*rows+fraction(beat*(.225+.012*(p.id%7)))*rig.samples
      if(rest===rig.seated){
        pose[11]=1
        pose[7]*=.23
        pose[18]+=.073+.088*sin(.39*beat)
        pose[9]=rest*rows+fraction(beat*.076)*rig.samples
      }
      if(visible&&d<48)shade(x,y,z,.49*p.scale,.65*p.scale,c,s)
      if(visible&&d<15&&!pivot&&rest!==rig.seated)for(let i=0;i<2;i++)plant(p,i,pose,weight,frame,shade,c,s)
      crowd.draw(p,level,c,s)
    }
    shadows.visible=shadows.count>0
    if(shadows.visible)shadows.instanceMatrix.needsUpdate=true
    crowd.end()
  }
}
