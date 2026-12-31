import {repeatRelief} from '../architecture/nearby.js'
import {carving,blade,flower} from '../architecture/ornament/relief.js'
import {posedStatue,drapedStatue,portraitBust,seatedStatue} from '../architecture/ornament/figureRelief.js'
import {capital} from '../architecture/classical/orders.js'
import {revolve,samples} from '../architecture/geometry/surfaces.js'
import {reliefColour} from '../architecture/materials.js'
import {person} from './retablo.js'
import {cream,gold,gilt,leaf,burnished,iron,tin,azure,pi,sides,bronze} from './metalwork.js'

const marble=reliefColour('#f0e4cc','ashlar')
function plume(f){
  const g=carving(f,{colour:burnished,range:44})
  for(const k of sides){
    const path=samples(25,t=>{
      const a=(2.43*t-.53)*pi,r=.26-.231*t
      return [k*(.21+r*Math.cos(a)),.272+r*Math.sin(a),.056-.043*Math.cos(a)]
    })
    g.tube([[0,0,0],...path],.024,{steps:4})
    g.oval(...path.at(-1),.041,.036,.054,6)
    for(const j of [3,6,8])blade(g.child(...path[j],.207,-k*(.703-.233*j)),
      {lobes:2,veins:false,width:.485})
  }
  blade(g.child(0,.076,0,.517),{lobes:3,curl:.241,veins:false})
}

function solomonic(f){
  // A spiral column in the fashion of the Ribas reredos of San Pablo.
  // Each of the flutes rotates about a winding centre line.
  const g=carving(f,{colour:leaf,range:78})
  g.skin(samples(84,t=>samples(19,u=>{
    const a=2*pi*(u+3*t),turn=2*pi*t*5
    const r=.158-.042*t+.019*Math.cos(6*a-3*turn)
    return [r*Math.sin(a)+.053*Math.sin(turn),.195+t*3.272,r*Math.cos(a)+.053*Math.cos(turn)]
  },true)),true)
  g.tint(burnished).tube(samples(74,t=>{
    const a=t*10*pi
    return [.214*Math.sin(a),.243+3.19*t,.214*Math.cos(a)]
  }),.021,{steps:5})
  revolve(f,reliefColour(leaf),[[0,.246],[.074,.246],[.128,.183],[.169,.205],[.227,.167]],{steps:16})
  capital(f,{order:'corinthian',y:3.404,height:.423,radius:.164,colour:burnished.tint})
}

function lancet(f){
  const g=carving(f,{colour:marble,range:65})
  for(const k of sides){
    g.tube([[.459*k,0,0],[.451*k,.203,0],[.374*k,.389,0],[.129*k,.456,0],[0,.669,0]],.036)
    g.tube([[.447*k,.113,0],[.329*k,.261,0],[.19*k,.19,0],[.151*k,.31,0],[0,.368,0]],.023)
    for(let i=0;i<4;i++)blade(g.child(k*(.457-.128*i),.28+i*.083,0,.161,-k*.783),{lobes:2,veins:false})
  }
  g.tube([[0,.519,0],[0,.775,0]],.042)
  g.oval(0,.714,0,.073,.071,.066,6)
}

function tile(f){
  const g=carving(f,{range:33,colour:cream})
  g.block(0,0,0,.954,.954,.025)
  for(const i of [0,1,2,3]){
    const petal=g.child(0,0,.031,1,i*pi/2)
    petal.tint(azure).slab([[0,.046],[.126,.222],[0,.469],[-.126,.222]],0,.011)
    petal.tint('#5a7d70').slab([[.121,.121],[.441,.287],[.444,.448],[.303,.444]],0,.012)
  }
  g.tint('#c68d3a').slab([[-.146,0],[0,.146],[.146,0],[0,-.146]],.045,.012)
}

function effigy(f){
  // The two turns put the face upwards and the long axis along the tomb.
  posedStatue(f,{x:-1.039,y:1.522-1.58*1.276,z:0,height:1.73*1.276,colour:marble,detail:0,
    lean:pi/2,yaw:pi/2,bow:.13,hands:[[-.074,.984,.265],[.022,.992,.292]],range:62})
  const g=carving(f,{colour:marble,range:62})
  g.block(-1.103,1.304,-.367,.706,.203,.763,.077)
  g.slab([[-1.118,1.352],[-1.532,1.508],[-1.221,1.722],[-1.111,1.709]],-.151,.302,.027)
  g.tint('#bb965d').tube([[-1.198,1.42,.163],[-1.251,1.677,.165]],.021)
}

function solar(f){
  const g=carving(f,{colour:burnished,range:54})
  for(let j=0;j<24;j++){
    const r=g.child(0,0,0,1,j*pi/12)
    r.slab([[-.047,.237],[0,j%2?.489:.608],[.047,.237],[0,.197]],0,.033)
  }
  for(const r of [.228,.289])g.tube(samples(24,t=>[r*Math.cos(2*pi*t),r*Math.sin(2*pi*t),.029],true),.027,{loop:true,steps:4})
  flower(g.child(0,0,.02,.413),8)
}

function reja(f){
  const g=carving(f,{colour:iron,range:48})
  for(const k of sides){
    g.tube(samples(16,t=>{
      const a=t*2.47*pi,r=.281-.253*t
      return [k*(.26+r*Math.sin(a)),.34-r*Math.cos(a),0]
    }),.036,{steps:4})
    g.tint(gold).tube([[0,.131,.019],[.174*k,.411,.012],[0,.608,.019]],.023,{steps:4})
  }
  g.tint(gilt).oval(0,.331,.037,.064,.127,.057,6)
}

function cherub(f){
  const g=carving(f,{colour:marble,range:42})
  portraitBust(f,{x:0,y:.054,z:0,scale:1.64,colour:marble,detail:0,range:42})
  for(const k of sides)for(let i=0;i<5;i++)
    blade(g.child(.046*k,-.302,-.031,.791-.058*i,-k*(.938+.208*i)),
      {width:.276,curl:.209,lobes:1,veins:false})
}

const patterns={
  plume,solomonic,lancet,tile,effigy,solar,reja,cherub,
  corbel:f=>capital(f,{order:'corinthian',height:.536,radius:.236,colour:'#e1d0ae'}),
  flower:f=>flower(carving(f,{colour:burnished,range:52}),7),
  angel:f=>person(f,'angel'),
  joseph:f=>{
    person(f,'joseph')
    // A bronze ferrule seats the end of the carved staff on the console.
    revolve(f,reliefColour(bronze),[[0,.044],[.01,.044],[.055,.031]],
      {x:-.345,z:.313,steps:10,caps:true,range:58})
  },
  child:f=>seatedStatue(f,{x:0,y:0,z:0,height:1.021,detail:0,colour:reliefColour('#eabe92','paint'),
    hands:[[-.273,1.187,.152],[.312,1.47,.194]],legs:[{thigh:.26},{thigh:-.19}],range:45,
    palette:{hair:'#8c5528',skin:'#eabe92'}}),
  apostle:f=>drapedStatue(f,{x:0,y:0,z:0,height:1.73,detail:0,range:72,colour:marble,twist:.259,step:.141}),
  virgin:f=>drapedStatue(f,{x:0,y:0,z:0,height:1.73,detail:0,range:72,colour:marble,lady:true,bow:.223,
    hands:[[-.093,1.241,.24],[.026,1.196,.281]]}),
  father:f=>portraitBust(f,{x:0,y:0,z:0,scale:1,colour:marble,detail:0,look:.237,range:56}),
  orant:f=>posedStatue(f,{x:0,y:0,z:0,height:1.73,detail:0,colour:marble,bow:.293,range:62,
    hands:[[-.038,1.262,.296],[.032,1.251,.297]],stance:{bend:.175},dress({joint,loft}){
      joint(0,1)
      loft([[0,.379,.459,-.192],[.027,.378,.448,-.187],[.096,.332,.328,-.16],[.292,.237,.237],
        [.443,.193,.167],[.637,.172,.15],[.89,.171,.141],[1.196,.214,.151],
        [1.319,.22,.126],[1.408,.147,.087],[1.471,.081,.064]],'white',72,
        (p,t,j)=>{p[2]+=.032*Math.cos(9*t+j*.216)})
    }}),
  silver:f=>flower(carving(f,{colour:tin,range:46}),8)
}

// The cut sheets recur in chapels on three different axes. Register
// them against the nave frame so each pattern has a single workshop draw.
export function carvers(s){
  const batches=new Map(),[ox,oz]=s.survey(0,0),c=Math.cos(s.yaw),t=Math.sin(s.yaw)
  function stamp(f,pattern,x,y,z,scale=1,turn=0,roll=0){
    const [u,v]=f.survey(x,z)
    if(!batches.has(pattern))batches.set(pattern,[])
    batches.get(pattern).push({x:(u-ox)*c-(v-oz)*t,z:(u-ox)*t+(v-oz)*c,
      y:f.datum-s.datum+y,scale,yaw:f.yaw-s.yaw+turn,roll})
  }
  function finish(){
    for(const [name,spots] of batches)repeatRelief(s,spots,patterns[name]??(g=>person(g,name)))
  }
  return {stamp,finish}
}
