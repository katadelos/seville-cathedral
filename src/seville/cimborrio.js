// Cathedral section AA-802_14 (Academia de San Fernando). Three
// graduated lights, each bifurcated. The same cutting goes right through
// the drum. Below the level of the neighbouring azoteas the reveals
// continue down the inside face as blind panels over the toral arch.
import {placed} from '../core/placement.js'
import {material,reliefColour} from '../architecture/materials.js'
import {patch,repeatRelief} from '../architecture/nearby.js'
import {archPath} from '../architecture/profiles.js'
import {samples,revolve} from '../architecture/geometry/surfaces.js'
import {diamondQuarries} from '../architecture/craft/leaded.js'
import {carving,flower} from '../architecture/ornament/relief.js'
import {drapedStatue} from '../architecture/ornament/figureRelief.js'
import {pi,sides,wall,stone,trim,honey,arc,arch,annulus,spandrel} from './cutwork.js'
import {canopy,marySpike} from './pinnacles.js'
import {carve,panel,string} from './talla.js'
import {crossingExtrados as extrados} from './archivolts.js'

const sill=36.875,top=40.58
const windows=[[-2.22,1.31,37.485,.622],[0,1.72,37.76,.81],[2.22,1.31,37.485,.622]]
const pitch=.204
const clear=material('stainedGlass','#c1d3d7'),lemon=material('stainedGlass','#f1cf84')
const pale=reliefColour('#efe0c0','ashlar'),ochre=reliefColour('#caad86','ashlar')

function foil(g,x,y,z,r,n=4,a=0,depth=.043){
  const path=samples(n*10,t=>{
    const b=t*2*pi,k=r*(.55+.45*Math.sqrt(.5+.5*Math.cos(n*b)))
    return [x+k*Math.cos(b+a),y+k*Math.sin(b+a),z]
  },true)
  g.tube(path,depth,{loop:true})
}

// A single sheet of pale, diamond-leaded glass let in near the inner
// arris so its sill is visible even from the floor of the crossing.
function light(f,x,w,s,h){
  const g=placed(f,x,0,0,0),r=w*.5
  const border=[[-r,sill],...archPath(0,s,r,h,true,14),[r,sill]]
  g.box(0,(s+sill)/2,-.52,w,s-sill,.024,clear)
  arc(g,0,s,-.52,w,h,.024,clear)
  for(const k of sides)diamondQuarries(g,border,{z:-.52+k*.014,pitch,gauge:.013})
  for(const k of sides)for(let j=1;j<=2;j++){
    const u=k*pitch*j
    for(let v=(Math.floor(s/pitch)-1.5)*pitch;v<s+.25;v+=pitch*2)
      g.box(u,v,-.52,.126,.126,.03,lemon,0,pi/4)
  }

  // Split the two heads below the eye. The mullion runs continuously
  // back through the jamb, with a bead on both arrises.
  const m=.244*w
  g.box(0,(sill+s)/2,-.098,.083,s-sill,.806,stone)
  for(const k of sides)arch(g,k*m,s,-.098,m*2,m*.824,.806,stone)
  const p=carving(g,{colour:pale,range:185})
  for(const k of sides){
    const z=-.098+k*.414
    p.tube([[0,sill,z],[0,s,z]],.052,{steps:8})
    for(const j of sides){
      const u=m*j
      p.tube(archPath(u,s,m,m*.824,true,9).map(([a,b])=>[a,b,z]),.046)
      // Trefoiled sub-arches and two curving mouchettes.
      const cusp=[[-1,0],[-.896,.208],[-.716,.32],[-.464,.219],[-.535,.442],
        [-.437,.601],[-.25,.702],[0,.748],[.25,.702],[.437,.601],[.535,.442],
        [.464,.219],[.716,.32],[.896,.208],[1,0]]
      p.tube(cusp.map(([a,b])=>[u+m*a,s+m*b,z]),.026)
      p.tube(samples(11,t=>[j*m*(1.5-1.5*Math.sin(t*pi/2)),s+m*(.677+1.27*t*t),z]),.042)
      p.tube(samples(9,t=>[j*m*(1.12-.968*t),s+m*(.782+.29*t-.253*Math.sin(t*pi)),z]),.024)
    }
    foil(p,0,s+.74*m,z,.536*m,4,0,.032)
  }
}

function surround(f,x,w,s,h,inside){
  const bed=u=>inside?extrados(u):sill
  const p=carving(f,{colour:pale,range:145})
  for(const [d,z,t,c] of [[.012,.57,.066,stone],[.09,.613,.036,honey],[.156,.65,.069,trim]]){
    const r=w*.5+d
    const path=[[x-r,bed(x-r)],...archPath(x,s,r,h+d,true,14),[x+r,bed(x+r)]]
    p.tint(c).tube(path.map(([a,b])=>[a,b,z]),t,{steps:8})
  }
  for(const k of sides){
    const a=x+k*(w*.5+.154)
    for(const v of [s-.052,s+.021,bed(a)+.049])f.cyl(a,v,.654,.094,.102,.069,trim,8)
    for(let i=0;i<8;i++){
      const [u,v]=archPath(0,0,w*.5+.067,h+.067,true,8)[i]
      p.oval(x+k*u,s+v,.682,.036,.036,.046,6)
    }
  }
  if(inside){
    // Continue the quarry grid over the blind return in subdued glass.
    // The sill follows the arch rather than biting through its mouldings.
    const row=samples(12,t=>[w*(t-.5),bed(x+w*(t-.5))])
    const y=bed(x)
    patch(f)(reliefColour('#716e5c'),row.map(([u,v])=>[[x+u,v,.601],[x+u,sill,.601]]))
    diamondQuarries(placed(f,x,0,0,0),[...row,[w/2,sill],[-w/2,sill]],{z:.603,pitch,gauge:.013})
    p.tube(row.map(([u,v])=>[x+u,v,.664]),.062)
    f.box(x,sill-.036,.597,w,.072,.125,stone)
    f.box(x,(y+sill)/2,.647,.108,sill-y,.122,trim)
    for(const v of [y+.038,sill-.162,sill-.046])f.cyl(x,v,.654,.093,.114,.124,stone,8)
  }else f.box(x,sill-.078,.608,w+.41,.158,.214,trim)
}

// The pierced parapet is a chain of paired ogees and quatrefoils,
// interrupted at the centre of each face by a single taller pinnacle.
function parapet(f){
  string(f,17,40.86,.51,.69)
  for(const [y,h,d,c] of [[41.068,.16,.624,trim],[42.105,.096,.513,stone],[42.21,.117,.641,trim]])
    f.box(0,y,0,17,h,d,c)
  const chain=[],buds=[]
  for(let i=-4;i<4;i++)chain.push({x:(i+.5)*1.894,y:41.604})
  repeatRelief(f,chain,g=>{
    const p=carving(g,{colour:pale,range:460})
    foil(p,0,0,0,.403,4,0,.053)
    for(const k of sides)for(const j of sides){
      const path=samples(12,t=>[k*(.947*t),j*.484*(1-Math.pow(Math.sin(t*pi),1.37)),0])
      p.tint(ochre).tube(path,.082,{steps:8})
      p.tube(path.map(([x,y])=>[x,y,.069]),.032)
      p.tube(samples(10,t=>[k*.418*Math.sin(t*pi),j*t*.481,0]),.04)
      p.tube(samples(8,t=>[k*(.55+.397*t),j*(.471-.139*Math.sin(t*pi)),0]),.044)
    }
  })
  for(let i=-11;i<=11;i++)if(i){
    const x=i*.684
    for(const k of sides)f.beam(x+k*.337,42.26,0,x,42.681,0,.062,trim)
    buds.push({x,y:42.261,scale:.203})
  }
  repeatRelief(f,buds,g=>marySpike(g,3.014))
}

export function crossingWall(f){
  f.box(0,(sill+36)/2,0,17,sill-36,1.12,wall)
  function fill(a,b,y){
    f.box((a+b)/2,(top+y)/2,0,b-a,top-y,1.12,wall)
  }
  let edge=-8.5
  for(const [x,w,s,h] of windows){
    fill(edge,x-w*.5,sill)
    fill(x-w*.5,x+w*.5,s+h)
    edge=x+w*.5
    spandrel(f,x,s,0,w,h,1.12,wall)
    light(f,x,w,s,h)
    surround(f,x,w,s,h,false)
  }
  fill(edge,8.5,sill)
  for(const k of sides){
    panel(f,k*4.562,37.302,.562,1.804,2.648)
    panel(f,k*6.59,37.302,.562,1.343,2.648)
    for(const x of [3.395,5.773,7.45]){
      f.box(k*x,38.826,.613,.201,3.515,.315,stone)
      carve(f,'mary',k*x,39.656,.749,.366)
    }
  }
  parapet(f)
}

// Below the high web the saints are stepped down in pairs, following
// the extrados of the arch. Their individual gestures are conjectural.
export function crossingTabernacles(f){
  for(const window of windows)surround(f,...window,true)
  const p=carving(f,{colour:pale,range:120})
  const crowns=[],spikes=[],flowers=[],saints=[[],[]]
  for(const k of sides){
    for(let j=0;j<2;j++){
      const x=k*(j?4.537:3.746),y=j?33.792:34.386
      const height=j?1.415:1.512,z=.886
      const capital=[[y-.62,.046],[y-.4,.066],[y-.389,.125],[y-.292,.157],[y-.211,.252],
        [y-.153,.267],[y-.128,.304],[y-.084,.304],[y-.062,.321],[y,.321]]
      revolve(f,ochre,capital,{x,z,steps:8,caps:true,faceted:true})
      for(let i=-2;i<=2;i++){
        const a=i*.65
        p.oval(x+.168*Math.sin(a),y-.239,z+.168*Math.cos(a),.059,.12,.074,6)
      }
      for(const m of sides){
        const u=x+m*.347
        f.cyl(u,y+height/2,.807,.044,.063,height+.27,stone,8)
        for(const a of [y-.147,y+.032,y+height+.093])f.cyl(u,a,.81,.077,.09,.103,trim,8)
        f.cyl(u,y-.062,.78,.08,.04,.273,stone,8)
        spikes.push({x:x+m*.271,y:y+height+.898,z:1.096,scale:.123})
      }
      const a=y+height+.067
      f.box(x,a,.834,.761,.096,.669,stone)
      crowns.push({x,y:a-.071,z:.828,scale:.465})
      flowers.push({x,y:a+.021,z:1.186,scale:.246})
      saints[j].push({x,y,z,yaw:-k*.243,scale:height/1.73})
    }
    // Tapered fields of blind tracery between the statues and the web.
    for(const [u,v,r] of [[5.212,34.628,.302],[5.49,33.642,.609],[6.313,32.521,.51],[6.846,31.562,.38]]){
      annulus(f,k*u,v,.617,r,.156,stone)
      if(r<.4)foil(p,k*u,v,.697,r*.916,3,pi/2,.032)
      else for(let i=0;i<4;i++){
        const a=(i+.393)*pi/2
        foil(p,k*(u+.529*r*Math.cos(a)),v+.529*r*Math.sin(a),.69,r*.384,4,a,.031)
      }
    }
    for(const [x,y,r] of [[1.27,37.997,.143],[1.493,38.206,.227],[1.882,38.299,.113]]){
      foil(p,x*k,y,.678,r,5,pi/2,.031)
      flowers.push({x:x*k,y,z:.693,scale:1.428*r})
    }
  }
  for(const j of [0,1])repeatRelief(f,saints[j],g=>{
    const hands=j?[[-.079,1.173,.246],[.236,.887,.183]]:[[-.274,.941,.19],[.144,1.384,.163]]
    drapedStatue(g,{x:0,y:0,z:0,height:1.73,hands,detail:0,step:j?.112:-.088,
      twist:j?.11:-.09,bow:j?.214:.112,cope:j?1.08:.876,colour:'#efddba',range:100})
  })
  repeatRelief(f,flowers,g=>flower(carving(g,{colour:'#dec18b',range:110}),6))
  repeatRelief(f,crowns,canopy)
  repeatRelief(f,spikes,g=>marySpike(g,2.97))
}
