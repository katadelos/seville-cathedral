import {spiralGuide} from './seville/caracoles.js'
import {ladderHeight,azucenas,clockFloor,stars} from './seville/upperTower.js'
import {gradasFloor} from './seville/gradas.js'
import {royalFloor} from './seville/royalSteps.js'
import {heightAt} from './landscape/terrain.js'
import {towerX,towerZ,deck} from './seville/ascent.js'

// Each stop is a standing eye, in survey metres, with a compass bearing
// and an elevation in degrees. Only the workshop can set a custom eye.
export const stops=[
  ['La Giralda',114,-30,279,28],
  ['Plaza del Triunfo',80,94,330,17],
  ['Puerta del Perdón',-4,-108,180,16],
  ['Patio de los Naranjos',-5.65,-74,134,23.5,1.68,.12,70],
  ['Puerta de la Asunción',-80,-7,104,23],
  ['Nave central',-51,0,90,17],
  ['Crucero',10.5,11,0,35],
  ['Capilla Mayor',7,0,90,27],
  ['Puerta de San Cristóbal',10.5,60,0,21],
  ['Subida a la Giralda',46.65,-24.4,0,14],
  ['Campanario',52.5,-42.4,290,25,1.68,deck],
  ['Mirador de la Giralda',towerX-5.365,towerZ,254,-14,1.68,deck+.25],
  ['Terraza de las Azucenas',59,-39.308,294,29,1.68,azucenas],
  ['Campana del Reloj',57.813,-47.58,212,9,1.68,clockFloor],
  ['Escala del Reloj',54.43,-47.06,0,28,1.68,clockFloor],
  ['Linterna de la Giralda',53.94,-45.96,113,10,1.68,stars],
  ['Eje del Giraldillo',56.34,-44.8,90,36,1.68,stars],
  ['Trascoro',-30,0,90,16],
  ['Coro',-1,0,270,19],
  ['Órgano de la Antigua',-4,16,0,43],
  ['Caracol de San Cristóbal',17.32,34.9,180,4],
  ['Husillo de San Cristóbal',17.99,40.23,28,-31,1.68,.12],
  ['Tribuna del Reloj',15.66,37.03,348,-10,1.68,10.667],
  ['Triforio',17.97,33.56,294,-18,1.68,25.897],
  ['Cubiertas de las capillas',25,34,328,19,1.68,15.25],
  ['Cubiertas laterales',24.3,24,315,9,1.68,27.04],
  ['Cubierta del crucero',10.5,34.31,0,6,1.68,37.44],
  ['Escalera de la cabecera',54.4,14.7,0,19,1.68,26.925],
  ['Cubierta de la nave',54.4,3.15,269,3,1.68,37.1],
  ['Caracol de Durango',17.32,-34.9,0,5],
  ['Calle Alemanes',35,-102,306,6],
  ['Fuente del Patio',-3.47,-59.57,8,-15],
  ['Retablo Mayor',28,0,90,32],
  ['Capilla Real',98,-32,231,24],
  ['Virgen de la Antigua',-4,31.23,180,29],
  ['Bautismo',-42.24,-33,90,19],
  ['Rosetón de la Asunción',-36,0,270,49],
  ['Reloj del crucero',10.5,18.12,180,29],
  ['Sepulcro de Colón',7.45,23.98,153,13],
  ['Luz de las vidrieras',-8,15,250,8],
  ['Virgen de los Reyes',60.04,3.51,106,24],
  ['Sacristía Mayor',33,49,180,16],
  ['Sala Capitular',50.75,55.5,115,13],
  ['Antecabildo',51.6,45.35,158,18],
  ['Parroquia del Sagrario',-45,-46,0,16],
  ['Patio del Mariscal',60.36,44.42,17,-8],
  ['Patio de obras',-16.897,49.61,300,5]
]
const rad=Math.PI/180
const keyMap={KeyW:'up',KeyS:'down',KeyA:'left',KeyD:'right',ShiftLeft:'fast',ShiftRight:'fast',
  ArrowLeft:'yawL',ArrowRight:'yawR',ArrowUp:'pitchU',ArrowDown:'pitchD',KeyE:'rise',KeyQ:'sink'}

export function walk(canvas,camera,clear,reset,storeys){
  const keys=new Set(),get=id=>document.getElementById(id),place=get('place')
  let heading=0,pitch=0,stick=null,drag=null,ax=0,az=0,eye=1.68
  const pos=camera.position
  let feet=0,distance=0,pause=0
  function ground(x,z){
    if(x>=58&&Math.hypot(Math.max(0,x-65.5),z)<10.54)return royalFloor(x)
    if((z>=38&&z<=66&&((x>20&&x<66)||(x>-49&&x<-1)))||(x>58&&x<66&&z>=30&&z<38))return .12
    const gradas=gradasFloor(x,z)
    if(gradas!==undefined)return gradas
    const church=Math.abs(x)<58&&Math.abs(z)<38
    const court=x>-58&&x<50&&z< -38&&z> -92
    const altar=Math.abs(z)<6.9&&x<40.5?Math.max(0,Math.min(1,(x-19.55)/2.4)):0
    return heightAt(x,z)+(church||court ? .12 : .04)+1.07*altar
  }
  function floor(x,z,y=ground(x,z)){
    for(const storey of storeys){
      const h=storey(x,z,y)
      if(h!==undefined)return h
    }
    const h=ground(x,z)
    return Math.abs(y-h)<.25&&clear(x,z)?h:null
  }
  const free=(x,z,y)=>floor(x,z,y)!==null
  function setEye(x,z,bearing,tilt,height=1.68,level=ground(x,z),fov=66){
    camera.fov=fov
    camera.updateProjectionMatrix()
    heading=bearing*rad
    pitch=tilt*rad
    eye=height
    distance=0
    pause=0
    feet=level??ground(x,z)
    pos.set(x,feet+eye,z)
    reset()
  }
  const fly=get('fly'),altitude=get('altitude')
  let origin=null
  function flight(start){
    // Keep the exact storey as well as the plan position on the Giralda ramps.
    if(start)origin=[pos.x,pos.z,heading/rad,pitch/rad,eye,feet,camera.fov]
    else origin=null
    distance=0
    keys.clear()
    altitude.hidden=!start
    fly.setAttribute('aria-pressed',String(start))
    fly.textContent=start?'Walk':'Fly'
  }
  function toggleFlight(){
    if(origin)setEye(...origin)
    flight(!origin)
    get('guide').hidden=true
    fly.blur()
  }
  fly.onclick=toggleFlight
  for(const id of ['rise','sink']){
    const button=get(id)
    button.onpointerdown=e=>{
      button.setPointerCapture(e.pointerId)
      keys.add(id)
    }
    button.onlostpointercapture=()=>keys.delete(id)
  }
  const patio=stops.findIndex(([name])=>name==='Patio de los Naranjos')
  function choose(i){
    if(origin)flight(false)
    place.selectedIndex=i
    setEye(...stops[i].slice(1))
    // Keep the tower clear of the left edge and title on portrait displays.
    if(i===patio&&camera.aspect<1){
      const portrait=Math.min(1,(1-camera.aspect)*2)
      heading-=portrait*15*rad
      pitch+=portrait*3*rad
    }
  }
  for(const [name] of stops)place.add(new Option(name))
  choose(patio)
  place.onchange=()=>{choose(place.selectedIndex);place.blur()}
  function cycle(delta){choose((place.selectedIndex+delta+stops.length)%stops.length)}
  get('prev').onclick=()=>cycle(-1)
  get('next').onclick=()=>cycle(1)
  const help=get('guide')
  function toggle(){help.hidden=!help.hidden}
  get('help').onclick=toggle
  get('close').onclick=toggle
  addEventListener('keydown',e=>{
    if(e.metaKey||e.ctrlKey||e.altKey)return
    if(e.code==='Escape')help.hidden=true
    if(!e.repeat&&e.code==='KeyF')toggleFlight()
    if(e.target.matches('select,input')&&e.code.startsWith('Arrow'))return
    if(!e.repeat&&e.key==='?')toggle()
    if(e.key>='1'&&e.key<='9'&&e.key.length===1)choose(+e.key-1)
    if(e.key==='0')choose(9)
    if(!e.repeat&&e.code==='KeyH')document.body.classList.toggle('quiet')
    if(!keyMap[e.code])return
    e.preventDefault()
    keys.add(keyMap[e.code])
  })
  addEventListener('keyup',e=>keys.delete(keyMap[e.code]))
  addEventListener('blur',()=>{keys.clear();stick=drag=null;ax=az=0})
  canvas.onpointerdown=e=>{
    if(e.button!==0)return
    canvas.setPointerCapture(e.pointerId)
    const pointer={id:e.pointerId,x:e.clientX,y:e.clientY}
    if(e.pointerType!=='mouse'&&e.clientX<innerWidth*.42)stick=pointer
    else drag=pointer
  }
  canvas.onpointermove=e=>{
    if(e.pointerId===drag?.id){
      const speed=1.8/canvas.clientHeight
      heading-=(e.clientX-drag.x)*speed
      pitch+=(e.clientY-drag.y)*speed
      drag.x=e.clientX;drag.y=e.clientY
    }else if(e.pointerId===stick?.id){
      const x=e.clientX-stick.x,z=stick.y-e.clientY,k=Math.max(57,Math.hypot(x,z))
      ax=x/k;az=z/k
    }
  }
  canvas.onlostpointercapture=e=>{
    if(e.pointerId===drag?.id)drag=null
    if(e.pointerId===stick?.id){stick=null;ax=az=0}
  }
  function move(right,forward,vertical=0){
    const startX=pos.x,startZ=pos.z
    if(origin){
      const along=forward*Math.cos(pitch)
      const bound=(value,min,max)=>Math.min(max,Math.max(min,value))
      pos.x=bound(pos.x+Math.cos(heading)*right+Math.sin(heading)*along,-104,155)
      pos.z=bound(pos.z+Math.sin(heading)*right-Math.cos(heading)*along,-134,172)
      pos.y=bound(pos.y+vertical+forward*Math.sin(pitch),heightAt(pos.x,pos.z)+.18,155)
      return
    }
    const rung=ladderHeight(pos.x,pos.z,feet,vertical)
    if(rung!==undefined){
      feet=rung
      return
    }
    const dx=Math.cos(heading)*right+Math.sin(heading)*forward
    const dz=Math.sin(heading)*right-Math.cos(heading)*forward
    const n=Math.ceil(Math.hypot(dx,dz)/.09)
    for(let i=0;i<n;i++){
      const x=pos.x+dx/n,z=pos.z+dz/n
      const h=floor(x,pos.z,feet)
      if(h!==null){pos.x=x;feet=h}
      const b=floor(pos.x,z,feet)
      if(b!==null){pos.z=z;feet=b}
    }
    distance+=Math.hypot(pos.x-startX,pos.z-startZ)
  }
  canvas.onwheel=e=>{
    e.preventDefault()
    move(0,-Math.max(-1,Math.min(1,e.deltaY*.009)))
  }
  const axis=(a,b)=>Number(keys.has(a))-Number(keys.has(b))
  function climb(guide,dir,dt){
    if(pause===dir)return
    const {k,X,Z,radial,angle,heights,landing,exit}=guide
    const limit=heights[dir>0?heights.length-1:0]
    const delta=Math.atan2(Math.sin(exit-angle),Math.cos(exit-angle))
    const arriving=landing>=0&&dir*delta>1e-5
    if(feet===limit&&!arriving)return
    const length=dt*(keys.has('fast')?2.34:1.26)
    const r=radial+Math.max(-length,Math.min(length,.683-radial))
    const dock=arriving&&Math.abs(delta)<=length/r&&radial<=.782
    const rotation=radial>.782?0:dock?delta:dir*length/r
    const x=X+r*Math.cos(angle+rotation),z=k*(Z+r*Math.sin(angle+rotation))
    const y=floor(x,z,feet)
    if(y===null)return
    if(dock)pause=dir
    distance+=Math.hypot(x-pos.x,z-pos.z)
    feet=y
    pos.x=x
    pos.z=z
    heading+=k*rotation
  }
  function update(dt){
    heading+=dt*1.55*axis('yawR','yawL')
    pitch=Math.min(1.54,Math.max(-1.54,pitch+dt*1.17*axis('pitchU','pitchD')))
    const x=ax+axis('right','left'),z=az+axis('up','down')
    const speed=origin?(keys.has('fast')?26:6.5):(keys.has('fast')?7.2:2.65)
    const lift=axis('rise','sink')
    const stair=!origin&&spiralGuide(pos.x,pos.z,feet)
    altitude.hidden=!origin&&!stair&&feet<clockFloor
    if(!lift||!stair)pause=0
    const stride=speed*dt/Math.max(1,Math.hypot(x,z,lift))
    if(lift&&stair)climb(stair,lift,dt)
    else move(stride*x,stride*z,origin?stride*lift:Math.min(.096,dt*1.73)*lift)
    if(!origin)pos.y+=(eye+feet-pos.y)*(1-Math.exp(-dt*16))
    camera.rotation.set(pitch,-heading,0,'YXZ')
    camera.updateMatrixWorld()
    const travel=distance
    distance=0
    get('needle').style.transform='rotate('+(-heading)+'rad)'
    return travel
  }
  return {update,setEye,move,stops,free,floor,position:pos}
}
