import {springs} from '../seville/fountains.js'
import {MathUtils} from 'three'
import {footsteps} from '../data/footsteps.js'
import {impacts} from './samples.js'
import {clockFloor,stars} from '../seville/upperTower.js'
import {towerX,towerZ,deck} from '../seville/ascent.js'

const {smoothstep,clamp}=MathUtils
const random=(lo,hi)=>lo+(hi-lo)*Math.random()

// Short, filtered early reflections in the brick ascent. The nave
// returns a longer diffuse tail from the stone above the walk.
function reflections(ctx,output,space){
  // Keep the first interaction free to resume audio. Prepare the room
  // containing the listener first, in short slices between frames.
  const rooms={},queue=Object.entries({nave:[5.45,.064,.19],chapel:[1.86,.028,.24],tower:[.88,.014,.27]})
  const first=queue.findIndex(([name])=>name===space)
  if(first>0)queue.unshift(queue.splice(first,1)[0])
  function prepare(){
    const [name,[duration,delay,brightness]]=queue.shift()
    const n=Math.ceil(duration*ctx.sampleRate),decay=Math.exp(-6.9/n)
    const response=ctx.createBuffer(2,n,ctx.sampleRate)
    let channel=0,i=Math.floor(delay*ctx.sampleRate),low=0,gain=Math.exp(-6.9*i/n)
    function fill(){
      const data=response.getChannelData(channel),end=Math.min(i+49152,n)
      for(;i<end;i++){
        low+=brightness*(Math.random()*2-1-low)
        data[i]=low*gain
        gain*=decay
      }
      if(i===n&&channel===0){
        channel=1
        i=Math.floor((delay+.002)*ctx.sampleRate)
        low=0
        gain=Math.exp(-6.9*i/n)
      }
      if(i<n){requestAnimationFrame(fill);return}
      const echo=ctx.createConvolver(),send=ctx.createGain()
      echo.buffer=response
      send.gain.value=duration>2?.62:.43
      send.connect(echo).connect(output)
      rooms[name]=send
      if(queue.length)requestAnimationFrame(prepare)
    }
    fill()
  }
  requestAnimationFrame(prepare)
  return rooms
}

function room({x,y=1.68,z}){
  const radius=Math.max(Math.abs(x-towerX),Math.abs(z-towerZ))
  if((Math.abs(x-18.48)<1.57&&Math.abs(Math.abs(z)-40.15)<1.95&&y<39.45)||
     (Math.abs(x-54.4)<1.3&&Math.abs(Math.abs(z)-10.6)<1.39&&y>26&&y<39.5))return 'tower'
  if(radius<6.85&&y<deck+1.2||radius<3.1&&y>deck&&y<clockFloor||
     radius<3&&y>clockFloor+1&&y<stars+1)return 'tower'
  if(x>43.7&&x<50&&z> -44.23&&z< -38&&y<8)return 'chapel'
  const az=Math.abs(z),transept=Math.abs(x-10.5)<8.5
  const vault=transept&&az<8.5?40.34:transept||az<8.5?36:az<30?25.75:14.17
  if((Math.abs(x)<58&&az<38&&y<vault)||(x>=58&&Math.hypot(Math.max(0,x-65.5),z)<10.54&&y<26)||
     (x> -58&&x< -32&&z> -92&&z<= -38&&y<23))return 'nave'
  if(((x>20&&x<65&&z>42&&z<66&&(z>50||x<57.5))||
     (x>32&&x<57.5&&z>=38&&z<=42))&&y<(x<44?24.5:15))return 'chapel'
  return 'outside'
}

// Fold the tail over the head with constant power. Start at the end of
// the overlap so the wrap itself joins two consecutive PCM samples.
function seamlessLoop(take){
  const blend=Math.round(take.sampleRate*1.74),length=take.length-blend
  const a=Math.PI/(blend*2),cos=Math.cos(a),sin=Math.sin(a)
  for(let c=0;c<take.numberOfChannels;c++){
    const input=take.getChannelData(c)
    let u=1,v=0
    for(let i=0;i<blend;i++){
      input[length+i]=input[length+i]*u+input[i]*v
      const next=u*cos-v*sin
      v=v*cos+u*sin
      u=next
    }
  }
  // Keep the original PCM allocation. All taps wrap to the first
  // sample after the overlap, rather than copying the entire recording.
  return blend/take.sampleRate
}

async function recording(ctx,name){
  const response=await fetch('assets/sounds/'+name+'.mp3')
  if(!response.ok)throw Error('Unable to open '+name)
  return ctx.decodeAudioData(await response.arrayBuffer())
}

async function fountainSources(ctx,master){
  const loop=await recording(ctx,'Fuente'),start=seamlessLoop(loop)
  return springs.map((pool,i)=>{
    const tap=ctx.createBufferSource(),pan=ctx.createStereoPanner()
    const gain=ctx.createGain(),tone=ctx.createBiquadFilter()
    gain.gain.value=0
    tone.type='lowpass'
    tap.buffer=loop
    tap.loopStart=start
    tap.loop=true
    tap.playbackRate.value=pool.large?.987:1.09+.026*i
    tap.connect(tone).connect(pan).connect(gain).connect(master)
    tap.start(0,start+(loop.duration-start)*((i*.382)%1))
    return {...pool,gain:gain.gain,tone:tone.frequency,pan:pan.pan}
  })
}

function waterLevel(sources,camera,time,space){
  const m=camera.matrixWorld.elements,eye=camera.position
  for(const f of sources){
    const dx=f.x-eye.x,dz=f.z-eye.z,d=Math.hypot(dx,dz,f.y-eye.y)
    const range=f.large?30:14,near=f.large?4.3:3.51
    // The open north porch carries some sound to the street. Thick
    // masonry isolates the other side of each court.
    const outside=f.large?eye.z< -38&&eye.x> -32&&eye.x<50:
      eye.x>57.4&&eye.x<66&&eye.z>30&&eye.z<50
    const door=f.large?eye.z> -42&&Math.abs(eye.x-10.5)<4:Math.abs(eye.z-43)<1.55&&eye.x>53
    const open=space==='outside'&&outside
    const transmission=open?1:door?.27:0
    const level=transmission*(f.large?1.46:1.27)*(1-smoothstep(d,near,range))/(1+(d/near)**2)
    if(!level&&!f.audible)continue
    f.audible=level>0
    f.gain.setTargetAtTime(level,time,.098)
    f.pan.setTargetAtTime(clamp((dx*m[0]+dz*m[2])/Math.max(d,near),-.89,.89),time,.048)
    f.tone.setTargetAtTime(open?15400/(1+.082*d):1280,time,.14)
  }
}

// The nave field and the tower source have independent paths. Keep the
// latter live through a doorway, changing the colour of the same strike.
function cathedral(ctx,master,bells,ambience){
  const hush=ctx.createGain(),filter=ctx.createBiquadFilter()
  const level=ctx.createGain(),pan=ctx.createStereoPanner()
  hush.gain.value=level.gain.value=0
  hush.connect(master)
  filter.type='lowpass'
  filter.Q.value=-3
  filter.connect(pan).connect(level).connect(master)
  recording(ctx,'Bovedas').then(take=>{
    const air=ctx.createBufferSource()
    air.loopStart=seamlessLoop(take)
    air.buffer=take
    air.loop=true
    air.connect(hush)
    air.start(0,random(air.loopStart,air.buffer.duration))
  }).catch(console.error)
  let peal,next=0,start=0,end=0,previous,source,fade
  recording(ctx,'Giralda').then(take=>{peal=take}).catch(console.error)
  function restart(){
    const now=ctx.currentTime
    if(source&&now<end){
      fade.gain.setTargetAtTime(0,now,.012)
      source.stop(now+.075)
      source=null
    }
    next=now
  }
  function update(camera,space,now,changed){
    const indoor=space==='nave'||space==='chapel',tower=space==='tower'
    if(changed){
      const bed=ambience.valueAsNumber*.01*(indoor?(space==='nave'?.65:.43):tower?.105:0)
      if(previous!==bed){
        hush.gain.setTargetAtTime(bed,now,.44)
        previous=bed
      }
    }
    if(!peal)return -1
    const strike=now>=next
    if(strike){
      source=ctx.createBufferSource()
      fade=ctx.createGain()
      source.buffer=peal
      source.connect(fade).connect(filter)
      source.start()
      start=now
      end=now+peal.duration
      next=end+random(93,198)
    }
    if(now>=end)return -1
    if(!changed&&!strike)return now-start
    const {x,y,z}=camera.position,m=camera.matrixWorld.elements
    const dx=towerX-x,dz=towerZ-z,dy=deck+4.1-y
    const distance=Math.hypot(dx,dz,dy)
    const through=indoor?.43:tower?.59+.41*smoothstep(y,deck-18,deck):1
    const gain=bells.valueAsNumber*.01*through*1.43/(1+(distance/74)**1.48)
    const cutoff=indoor?1470:tower?2090+11800*smoothstep(y,deck-13,deck):17200/(1+distance*.009)
    filter.frequency.setTargetAtTime(cutoff,now,strike?.003:.13)
    pan.pan.setTargetAtTime(through*.95*(dx*m[0]+dz*m[2])/Math.max(distance,10),now,strike?.003:.07)
    level.gain.setTargetAtTime(gain,now,strike?.003:.078)
    return now-start
  }
  return {update,restart}
}

// Oxford's recorded shoes and boots, distance cadence and stereo voices.
// Opening the system output on the first footfall stalls that frame.
// Leave it suspended during desktop preparation. The gesture still owns
// resume, building the audio graph and all audio downloads.
export function sound(air,prepare=false){
  const output=prepare&&new AudioContext()
  if(output&&output.state==='running')output.suspend()
  const get=id=>document.getElementById(id)
  const music=get('music'),steps=get('steps'),passers=get('passers'),button=get('sound')
  const score=get('score'),player={}
  const water=get('water'),bells=get('bells'),ambience=get('ambience')
  let soundscape,pealTime=-1
  let ctx,master,bus,guitar,banks,rooms,fountains,sources=[]
  let muted=false,phase=.72,side=1,lastMove=-1,space
  let refresh=true,lastSpatial=-1,x,y,z,rightX,rightZ
  function volumes(){
    button.setAttribute('aria-pressed',String(muted))
    if(!ctx)return
    refresh=true
    const now=ctx.currentTime
    master.gain.setTargetAtTime(muted?0:1,now,.02)
    fountains.gain.setTargetAtTime(water.valueAsNumber/100,now,.04)
    bus.gain.setTargetAtTime(steps.valueAsNumber/100,now,.03)
    // Let the first toll establish the direction of the tower before
    // bringing in the guitar. Never restart the score on a room change.
    const start=Math.max(now,1.6)
    guitar.gain.cancelScheduledValues(start)
    guitar.gain.setTargetAtTime(music.valueAsNumber/100*(space==='outside'?1:.48),start,.46)
  }
  function play(){
    if(!ctx||document.hidden||muted)return
    if(ctx.state!=='running')ctx.resume()
    if(score.paused&&music.valueAsNumber)score.play().catch(e=>{
      if(e.name!=='AbortError'&&e.name!=='NotAllowedError')console.warn(e)
    })
  }
  function unlock(){
    if(!ctx){
      ctx=output||new AudioContext()
      master=ctx.createGain()
      master.connect(ctx.destination)
      soundscape=cathedral(ctx,master,bells,ambience)
      fountains=ctx.createGain()
      fountains.connect(master)
      if(springs.length)fountainSources(ctx,fountains).then(result=>{
        sources=result
        refresh=true
      }).catch(console.error)
      bus=ctx.createGain()
      bus.connect(master)
      guitar=ctx.createGain()
      guitar.gain.value=0
      ctx.createMediaElementSource(score).connect(guitar).connect(master)
      rooms=reflections(ctx,bus,space)
      banks={}
      for(const key of ['boots','shoes','wet','snow'])banks[key]=impacts(ctx,footsteps[key])
      volumes()
    }
    play()
  }
  function toggle(){
    muted=!muted
    volumes()
    if(!muted)unlock()
  }
  button.onclick=toggle
  function ring(){
    unlock()
    // When muted the audio clock still drives the yokes and clappers.
    if(ctx.state==='suspended')ctx.resume()
    soundscape.restart()
    get('guide').hidden=true
    get('ring').blur()
  }
  get('ring').onclick=ring
  const interact=e=>{if(!button.contains(e.target))unlock()}
  addEventListener('pointerdown',interact)
  addEventListener('pointerup',e=>{if(e.pointerType==='touch')interact(e)})
  addEventListener('keydown',e=>{
    if(e.repeat||e.metaKey||e.ctrlKey||e.altKey)return
    if(e.code==='KeyM')toggle()
    else if(e.code==='KeyB')ring()
    else if(e.target!==button)unlock()
  })
  music.oninput=()=>{volumes();play()}
  water.oninput=steps.oninput=volumes
  bells.oninput=ambience.oninput=()=>{refresh=true}
  document.addEventListener('visibilitychange',()=>{
    if(document.hidden){score.pause();ctx?.suspend()}
    else play()
  })

  function voice(buffer,level,pan,pitch,when){
    const source=ctx.createBufferSource(),gain=ctx.createGain(),stereo=ctx.createStereoPanner()
    source.buffer=buffer
    source.playbackRate.value=pitch
    gain.gain.value=level
    stereo.pan.value=pan
    source.connect(gain).connect(stereo).connect(bus)
    if(rooms[space])stereo.connect(rooms[space])
    source.start(when)
  }
  function foot(person,d,pan,level,pitch,when){
    const outside=space==='outside'
    const damp=outside&&air.wetness.value>.35
    const soft=person===player?!outside:person.lady
    const bank=outside&&air.snow.value>.45?banks.snow:soft?banks.shoes:banks.boots
    let i=Math.floor(Math.random()*bank.length)
    if(bank[i]===person.lastFoot)i=(i+1+Math.floor(Math.random()*(bank.length-1)))%bank.length
    person.lastFoot=bank[i]
    voice(bank[i][d>5||damp?1:0],level,pan,pitch,when)
    if(damp&&d<5)voice(banks.wet[Math.floor(Math.random()*banks.wet.length)][0],level*.34,pan,pitch,when+.009)
  }
  function pass(person,camera,d){
    if(!ctx||muted||!steps.valueAsNumber||!passers.valueAsNumber||room(person.track)!==space)return
    const {x,z}=person.track,m=camera.matrixWorld.elements,eye=camera.position
    const pan=clamp(((x-eye.x)*m[0]+(z-eye.z)*m[2])/Math.max(1.7,d),-.88,.88)
    // Softer than the listener even at arm’s length. Keep a short
    // diffuse tail as shoes recede under the nave and aisle vaults.
    const range=space==='nave'?15:11
    if(d>=range)return
    const falloff=(1-smoothstep(d,range*.59,range))/(1+.049*d*d)
    const level=.00185*passers.valueAsNumber*falloff
    const pitch=(person.lady?1.09:.967)/person.scale
    foot(person,d,pan,level*random(.87,1),pitch*random(.97,1.04),ctx.currentTime)
  }
  function walk(distance,dt,camera){
    const next=room(camera.position)
    if(next!==space){space=next;volumes()}
    if(!ctx)return
    // The audio clock drives the ironwork every frame. Spatial gains
    // glide to new targets only when the listener moves or turns.
    const now=ctx.currentTime,m=camera.matrixWorld.elements,p=camera.position
    const changed=refresh||now-lastSpatial>=.03&&
      (x!==p.x||y!==p.y||z!==p.z||rightX!==m[0]||rightZ!==m[2])
    if(changed){
      x=p.x;y=p.y;z=p.z;rightX=m[0];rightZ=m[2]
      refresh=false
      lastSpatial=now
    }
    pealTime=soundscape.update(camera,space,now,changed)
    if(muted)return
    if(changed&&sources.length)waterLevel(sources,camera,now,space)
    if(!steps.valueAsNumber||!distance||!dt)return
    const speed=distance/dt
    if(now-lastMove>.24)phase=.72
    lastMove=now
    const run=smoothstep(speed,2.6,6.5)
    const cadence=Math.min(speed/.65,1.44+.25*speed+.24*run,3.45)
    phase+=dt*cadence
    if(phase<1)return
    phase-=1
    side=-side
    const when=now+Math.max(0,.022-phase/cadence)
    foot(player,0,side*.095,(.25+.06*run)*random(.88,1.04),
      (1+.106*run+side*.013)*random(.98,1.02),when)
  }
  return {walk,pass,get pealTime(){return pealTime}}
}
