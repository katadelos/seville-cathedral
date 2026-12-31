import {material,reliefColour} from '../architecture/materials.js'
import {repeatRelief} from '../architecture/nearby.js'
import {carving,blade,flower} from '../architecture/ornament/relief.js'
import {carvedFace,inscription} from '../architecture/ornament/sculpture.js'
import {drapedStatue,portraitBust,posedStatue} from '../architecture/ornament/figureRelief.js'
import {revolve,samples} from '../architecture/geometry/surfaces.js'
import {pi,sides,frame} from './metalwork.js'

// The Antigua and San Francisco cases survived the 1888 collapse.
// Amezua connected the two at the beginning of the twentieth century.
// Catedral de Sevilla, El Órgano. AOH, Homenaje a J.E. Ayarra, p. 4.
const wood=tint=>material('wood',tint),root=wood('#392119'),walnut=wood('#633324')
const chest=wood('#8e5036'),burnish=wood('#b27043'),reed=material('lead','#b2c6cf')
const leaf=material('goldLeaf','#ca913c'),voids=material('paint','#160f0d')
const tin=['#cecfd1','#dad9cf','#bcbec3'].map(c=>material('lead',c))

// Opposed acanthus scrolls. Open spaces between the blades show the
// pipework or, on the parapet and at the crest, the church beyond.
function sprays(f){
  const g=carving(f,{colour:chest,range:63})
  for(const k of sides){
    const curve=samples(24,t=>{
      const a=(2.47*t-.887)*pi,r=.243-.211*t
      return [k*(.239+r*Math.cos(a)),.347+r*Math.sin(a),.088+.044*Math.cos(a)]
    })
    g.tube([[0,0,0],...curve],.041,{scale:t=>1.26-.66*t,steps:5})
    g.tint(burnish).oval(...curve.at(-1),.062,.052,.068,7)
    for(const i of [1,3,5,7,9,11]){
      blade(g.child(...curve[i],.328-.009*i,-k*(2.42-.281*i),.811+.062*(i%4)),
        {lobes:2,curl:.371,width:.57,veins:false})
    }
  }
  blade(g.tint(burnish).child(0,.053,.078,.691),{width:.41,lobes:4,curl:.278})
  flower(g.child(0,.117,.141,.216),6)
}

// The knees over the choir panelling roll out to the projecting tribune.
function knee(f){
  const g=carving(f,{range:59,colour:walnut})
  const path=[[0,.034,.029],[0,-.097,.371],[0,.117,.477],[0,.246,.411],
    [0,.25,.286],[0,.106,.279],[0,.176,.594],[0,.463,.667],[0,.842,.611],
    [0,1.074,.729],[0,1.361,1.228],[0,1.653,1.32],[0,1.799,1.143],[0,1.702,1.044]]
  g.tube(path,.143,{section:[[-1,-1],[1,-1],[1,.84],[.76,1],[-.76,1],[-1,.84]],caps:true})
  for(const k of sides){
    g.tint(burnish).tube(path.map(([,y,z])=>[k*.146,y,z]),.038)
    blade(g.child(k*.091,.208,.644,.753,-k*.282),{curl:.29,veins:false})
  }
  flower(g.child(0,1.489,1.432,.351),8)
}

function musician(f,trumpet){
  const tone=trumpet?burnish:chest
  const g=carving(f,{colour:tone,range:93})
  drapedStatue(f,{x:0,y:0,z:0,height:1.73,colour:burnish,range:93,detail:0,
    twist:trumpet?.143:-.168,shift:.053,step:.068,folds:7,bow:trumpet?-.086:.117,
    hands:trumpet?[[-.035,1.515,.312],[.14,1.596,.534]]:[[-.399,1.104,.264],[.266,1.319,.33]]})
  // Layer the flight and covert feathers around each shoulder joint.
  for(const k of sides){
    const p=g.child(.117*k,1.258,-.103,1,k*.215)
    p.slab([[0,0],[.064*k,.385],[.374*k,.582],[.898*k,.629],[.413*k,.006],
      [.269*k,-.098]],-.092,.104,.026)
    for(let j=0;j<9;j++){
      const w=1-j/9
      blade(p.child(.135*k,.326-.23*j/9,0,.52+.412*w,-k*(.911+.155*j),.8+.19*w),
        {width:.188,curl:-.123,lobes:1,veins:false})
      blade(p.child(.063*k,.274-.237*j/9,.054,.29+.208*w,-k*(.841+.147*j),1.07),
        {width:.253,lobes:1,veins:false})
    }
    p.tint(burnish).tube([[0,.087,.029],[k*.093,.347,.044],[k*.379,.532,.029],
      [k*.875,.55,-.043]],.042,{scale:t=>1.17-.916*t})
  }
  if(trumpet){
    const trumpet=g.tint(burnish)
    const P=(t,r)=>samples(14,u=>[r*Math.sin(2*pi*u),1.515+.175*t+r*Math.cos(2*pi*u),
      .133+t-.175*r*Math.cos(2*pi*u)],true)
    trumpet.skin([[0,.027],[.25,.028],[.776,.034],[.856,.044],[.981,.082],
      [1.092,.173],[1.108,.174],[1.111,.157],[.968,.069]].map(a=>P(...a)),true)
    g.tint(root).skin([P(.969,.069),P(.945,0)],true)
  }else{
    // Small portative harp cradled to the body.
    g.tint(burnish).tube([[-.399,1.106,.271],[-.193,.792,.365],[.3,.803,.397],
      [.281,1.451,.313],[.073,1.31,.374],[-.399,1.106,.271]],.036)
    for(let i=0;i<8;i++)g.tint(leaf).tube([[-.165+i*.059,.799,.365],
      [-.165+i*.059,1.211+i*.031,.338]],.007,{steps:4})
  }
}

function spindle(f){
  revolve(f,reliefColour(chest),[[0,.067],[.084,.067],[.114,.039],[.295,.024],[.37,.056],
    [.429,.058],[.45,.038],[.489,.057],[.542,.023],[.757,.036],[.824,.058],[.874,.054]],
    {steps:8,range:65})
}

function cherub(f){
  const g=carving(f,{colour:chest,range:60})
  portraitBust(f,{x:0,y:0,z:.152,scale:.818,colour:burnish,detail:0,range:60,bow:.352})
  for(const k of sides){
    for(let j=0;j<7;j++)
      blade(g.child(k*.064,-.182,.106,.456-.019*j,-k*(.878+.232*j)),{lobes:1,width:.294,veins:false})
    for(let j=0;j<5;j++)
      blade(g.child(k*.029,-.415,.232,.297,-k*(.108+.217*j),1+.142*j),{width:.461,veins:false})
  }
  flower(g.child(0,-.333,.243,.168),6)
}

function patterns(f){
  const at=new Map()
  return {
    face(k){return (pattern,x,y,z,scale=1,roll=0,yaw=0)=>{
      if(!at.has(pattern))at.set(pattern,[])
      at.get(pattern).push({x:x*k,y,z:z*k,yaw:(k===1?0:pi)+yaw,roll,scale})
    }},
    finish(){
      for(const [pattern,list] of at)repeatRelief(f,list,pattern)
    }
  }
}
const trumpeter=f=>musician(f,true),harpist=f=>musician(f,false)

function chestBand(f,x,y,z,w,d){
  for(const [a,b,q,c] of [[-.164,.067,.035,chest],[-.069,.125,0,walnut],
    [.017,.062,.08,burnish],[.071,.043,.131,root],[.134,.094,.161,chest]])
    f.box(x,y+a,z,w+q,b,d+q,c)
}

// The flue foot ends at the lower lip. A second, flattened lip above
// the cut-up leaves a black slit rather than a painted band round the pipe.
function pipes(f,x,z,lo,hi,width,n,bow){
  const step=width/n
  for(let i=0;i<n;i++){
    const t=(i-(n-1)/2)*2/n,q=Math.abs(t)
    const u=x+t*width/2,d=z+bow*(1-t*t),r=.471*step*(1-.127*q)
    const y=lo+.15+(hi-lo)*(.116+.043*q),top=hi-.093*q
    const c=tin[(i+n)%3]
    f.cyl(u,(y+lo)/2,d,r,.164*r,y-lo,c,12)
    f.cyl(u,(y+top)/2,d,r,r,top-y,c,12)
    f.cyl(u,y,d,1.026*r,1.026*r,.197*r,tin[2],12)
    f.box(u,y+.268*r,d+.978*r,1.14*r,.479*r,.069*r,voids)
    f.box(u,y+.901*r,d+.968*r,1.14*r,.816*r,.12*r,tin[1])
    f.cyl(u,y+1.309*r,d+.968*r,.521*r,.521*r,.112*r,tin[1],10,0,pi/2)
  }
}

// Convex five-pipe towers alternate with narrow, recessed flats. The
// little intermediate towers each carry a second, shorter speaking front.
function facade(f,north,choir,add){
  const sill=north?10.861:11.032
  for(let j=-4;j<=4;j++){
    const a=Math.abs(j),flat=a%2===1
    const x=Math.sign(j)*[0,1.063,1.953,2.835,3.821][a]
    const w=[1.56,.554,1.223,.54,1.422][a],z=flat?.894:a===0?1.406:1.106
    const top=[16.147,17.617,18.647,18.115,18.413][a]+(north?.354:0)
    const split=a===2?14.815:a===1?15.219:0
    const front=flat?.126:.415
    f.box(x,(top+7.39)/2,.526,w+.012,top-7.39,1.041,walnut)
    f.box(x,(sill+top)/2,1.039,w-.066,top-sill,.041,voids)
    for(const k of sides){
      f.box(x+k*w*.492,(top+7.39)/2,z,w*.084,top-7.39,.311,chest)
      f.cyl(x+k*w*.493,(top+sill)/2,z+.151,.047,.066,top-sill,burnish,8)
    }
    for(const [lo,hi] of split?[[sill,split],[split,top]]:[[sill,top]]){
      const n=flat?(north?5:7):5
      pipes(f,x,z+.241,lo,hi,w*.884,n,front)
    }
    if(!flat)for(const y of split?[sill,split,top]:[sill,top]){
      chestBand(f,x,y,z,w,.63)
      f.cyl(x,y,z+.212,w*.537,w*.483,.279,chest,10)
      f.cyl(x,y+.113,z+.212,w*.557,w*.556,.047,burnish,10)
      // Cascading pipe shades turn round both cheeks of each turret.
      for(let l=-2;l<=2;l++){
        const angle=.465*l,s=w*(l===0?.641:.478)
        add(sprays,x+.522*w*Math.sin(angle),y-.069,z+.212+.522*w*Math.cos(angle),s,pi,angle)
      }
      if(y===top||a===0)add(cherub,x,y-.166,z+.268+.529*w,.872*w)
      else add(sprays,x,y-.185,z+.228+.534*w,.987*w,pi)
      if(y!==sill)for(const k of sides)
        add(sprays,x+k*.32*w,y-.518,z+.15+.521*w,.61*w,pi+k*.627,k*.388)
    }
    if(flat){
      for(const y of split?[sill,split,top]:[sill,top]){
        f.box(x,y,z+.224,w,.116,.344,burnish)
        add(sprays,x,y,z+.386,.506,pi)
      }
    }else{
      for(const k of sides){
        const a=x+k*w*.492
        for(let i=0;i<12;i++)add(sprays,a,sill+i*(top-sill)/12,z+.238,.461,i%2?.303:-.303)
        f.box(a,9.082,z,.224,3.067,.521,root)
        for(let i=0;i<4;i++)add(sprays,a,7.464+i*.731,z+.271,.751)
      }
      f.box(x,9.03,z,w,3.177,.28,walnut)
      f.box(x,9.076,z+.147,w*.761,2.485,.167,root)
      for(let i=0;i<3;i++)add(sprays,x,7.972+i*.641,z+.229,.96)
    }
  }
  balcony(f,choir,north,add)
  crest(f,north,add)
}

export function organ(f,side){
  chestBand(f,0,7.294,0,8.897,4.341)
  const stamps=patterns(f)
  for(const k of sides){
    const g=frame(f,0,0,k>0?0:pi)
    facade(g,side<0,k!==side,stamps.face(k))
    if(k===side){
      consoles(g,stamps.face(k))
      for(const j of [-1,0,1])inscription(g,{x:2.622*j,y:3.843,z:.819,text:'SANCTVS',
        height:.067,colour:material('marble','#ebc296'),range:22})
    }
  }
  stamps.finish()
}

// Aisle face of the Antigua organ, after the arcade and supporting terms
// at 37.385685, -5.993375. The paired figures tilt under the cadereta.
// The other side repeats this arrangement with the gestures reversed.
function term(f,k){
  const g=carving(f,{colour:chest,range:49})
  const h=1.584
  posedStatue(f,{x:0,y:.067,z:.467,height:h,colour:burnish,look:-k*.248,detail:0,
    range:49,bow:.236,stance:{shift:k*.042,twist:k*.144},
    hands:[[k*.224,1.882,.132],[-k*.179,.948,.299]],
    dress({joint,loft}){
      joint(0,1)
      loft([[.71,.181,.103],[.85,.177,.117],[.978,.156,.115],[1.201,.21,.154],
        [1.344,.223,.161],[1.405,.153,.107],[1.446,.059,.061]],'white',20)
      loft([[.334,.054,.082],[.477,.114,.116],[.687,.178,.154],
        [.846,.198,.157],[.924,.177,.139],[.997,.143,.131]],'white',36,
        (p,a,j)=>{p[1]+=.102*Math.sin(2*a+.741*j);p[2]+=.027*Math.cos(8*a-.64*j)})
    }})
  // The bearing section is solid. Incised mouldings follow the same
  // long S profile on each cheek from the plinth to the carved caul.
  const profile=[[0,.151,.392],[.101,.209,.433],[.153,.172,.446],[.24,.116,.273],
    [.332,.092,.25],[.543,.104,.317],[.71,.138,.369],[.877,.181,.469],
    [1.01,.207,.378],[1.198,.136,.253],[1.372,.169,.383],[1.48,.163,.354],
    [1.609,.134,.492],[1.691,.18,.616],[1.739,.225,.792],[1.885,.23,.838]]
  g.skin(profile.map(([y,r,z])=>[[-r,y,-.201],[r,y,-.201],[r,y,z-.044],
    [r-.042,y,z],[-r+.042,y,z],[-r,y,z-.044]]),true,false,true)
  for(const side of sides){
    g.tint(burnish).tube(profile.map(([y,r,z])=>[side*(r-.031),y,z+.013]),.019,{steps:5})
    for(const [y,z,r] of [[.298,.352,.135],[.826,.398,.177],[1.489,.422,.162]]){
      g.tint(chest).tube(samples(22,t=>{
        const a=2.71*pi*t,R=r*(1-.926*t)
        return [side*.173,y+R*Math.sin(a),z+R*Math.cos(a)]
      }),.043)
    }
    for(let i=0;i<8;i++){
      const t=i/8
      blade(g.child(side*.061,.277+.584*t,.56+.098*t,.252+.177*t,-side*(.261+.663*t),.89+.234*(i%3)),
        {curl:.288,lobes:2,veins:false})
    }
  }
  blade(g.child(0,.126,.48,.562),{width:.314,curl:.257,lobes:4})
  flower(g.child(0,.743,.761,.244),9)
  flower(g.child(0,1.79,.821,.212),7)
}
const leftTerm=f=>term(f,-1),rightTerm=f=>term(f,1)

function putto(f){
  const g=carving(f,{colour:burnish,range:52})
  g.oval(0,.552,.024,.131,.224,.104)
  g.oval(0,.736,.058,.128,.157,.119)
  carvedFace(g.child(0,.741,.145,.329),{gaze:-.021})
  for(let i=-5;i<=5;i++){
    const a=i*.383
    g.tint(chest).oval(.107*Math.sin(a),.761+.107*Math.cos(a),.111,.043,.047,.051,7)
  }
  for(const k of sides){
    for(let j=0;j<7;j++)
      blade(g.child(.098*k,.646,-.045,.383-.018*j,k*(.79+.251*j)),{width:.213,veins:false})
    const t=k===1?.13:.071
    g.tube([[k*.089,.636,.027],[k*.193,.716,.064],[k*.212,.746,.08],[k*t,.938,.084]],
      .043,{scale:t=>1.176-.488*t,steps:8})
    g.oval(k*t,.941,.089,.043,.051,.042)
    g.tube([[k*.065,.403,.021],[k*.108,.285,t],[k*.116,.229,t],[k*.069,.059,.011]],
      .066,{scale:t=>1.157-.645*t,steps:9})
    g.oval(k*.061,.041,.038,.046,.033,.066)
  }
  g.tint(chest).skin(samples(6,t=>samples(24,u=>{
    const a=2*pi*u,r=.123+.019*Math.sin(7*a-3*t)+.043*(1-t)
    return [r*Math.sin(a),.321+.136*t+.041*Math.sin(a),r*.773*Math.cos(a)+.038]
  },true)),true)
}

function piercedPanel(f){
  const g=carving(f,{colour:chest,range:53})
  const edge=[[0,.126],[.171,.282],[.186,.58],[.289,.868],[.167,1.012],
    [.149,1.147],[.242,1.281],[.309,1.274],[0,1.85]]
  const path=[...edge,...edge.slice(1,-1).reverse().map(([x,y])=>[-x,y])]
  const hole=t=>[[0,.863-t*1.53],[-t,.863],[0,.863+t*1.53],[t,.863]]
  g.contour([{path,holes:[hole(.126)],z:0},{path,holes:[hole(.126)],z:.091}])
  for(const [w,r] of [[.133,.024],[.182,.017]])
    g.tint(burnish).tube(hole(w).map(([a,b])=>[a,b,.113]),r,{loop:true,steps:5})
  for(const k of sides){
    g.tint(burnish).tube(edge.map(([x,y])=>[k*x,y,.089]),.036)
    for(const y of [.173,1.034,1.296]){
      const arc=samples(19,t=>{
        const a=2.517*pi*t,r=.152-.139*t
        return [k*(.199+r*Math.cos(a)),y+.174+r*Math.sin(a),.132+.027*Math.cos(a)]
      })
      g.tube(arc,.031)
      flower(g.child(...arc.at(-1),.123),6)
    }
    for(const y of [.257,1.142])
      blade(g.child(k*.1,y,.102,.339,k*.47),{width:.442,lobes:3,curl:.26})
  }
  flower(g.tint(burnish).child(0,1.494,.087,.332),9)
}

function consoles(f,add){
  // Cast shadows through the lozenges onto a recessed dark ground.
  f.box(0,6.136,.901,8.467,1.938,.58,root)
  for(const [y,w,d,h,c] of [[5.215,8.561,1.021,.106,chest],[5.289,8.491,.781,.063,burnish],
    [6.914,8.65,.706,.124,walnut],[7.034,8.798,.902,.108,chest]])
    f.box(0,y,.989,w,h,d,c)
  for(const k of sides){
    for(let j=0;j<4;j++){
      const x=k*(1.312+.861*j)
      add(k<0?leftTerm:rightTerm,x,5.235,1.272,1,0,-k*(.083+.067*(j%2)))
      for(const [y,h,w,z,c] of [[5.327,.166,.464,1.583,walnut],
        [5.461,.099,.421,1.604,burnish],[6.967,.134,.472,1.822,chest],
        [7.067,.088,.568,1.826,burnish]])f.box(x,y,z-.171,w,h,.664,c)
      add(sprays,x,5.229,1.921,.466)
      add(sprays,x,6.849,2.134,.425,pi)
      if(j<3)add(piercedPanel,x+k*.43,5.177,1.291,1.024)
    }
    add(piercedPanel,k*.818,5.198,1.403)
    add(putto,k*.792,5.572,1.937,.747,k*.161,-k*.772)
    add(sprays,k*.786,5.267,2.019,.598)
    add(sprays,k*.79,6.753,1.969,.814,pi)
    // Outstretched pair on the swept shoulders of the middle console.
    add(putto,k*.347,6.217,2.584,.984,-k*.522,-k*.301)
    f.beam(k*.16,6.002,1.893,k*.869,7.082,2.415,.178,chest)
    for(const x of [.175,.329,.501]){
      f.beam(k*x,6.36,1.858,k*(x+.16),7.049,2.461,.061,burnish)
      add(sprays,k*x,6.09,2.051,.353)
    }
  }
  add(knee,0,5.269,1.19,1.027)
  for(const [y,z,w,d] of [[5.36,1.371,.89,.653],[5.528,1.506,.664,.731],
    [6.061,1.634,.521,.962],[6.658,1.87,.757,.988],[6.937,1.792,1.961,1.263]]){
    f.box(0,y,z,w,.225,d,walnut)
    f.box(0,y+.116,z,w+.079,.062,d+.081,burnish)
  }
  add(sprays,0,5.389,1.992,.727)
  add(cherub,0,6.846,2.581,.966)
  for(let j=-4;j<=4;j++)add(sprays,j*.196,6.99,2.471,.244,pi)
}

function balcony(f,choir,north,add){
  for(const k of sides){
    for(const y of [7.493,8.432])f.box(k*2.806,y,2.158,3.338,.134,.166,chest)
    for(let j=0;j<=18;j++)add(spindle,k*(1.231+3.11*j/18),7.55,2.158)
    for(const x of [1.198,2.797,4.419]){
      f.box(k*x,7.994,2.152,.156,.943,.163,walnut)
      f.ball(k*x,8.529,2.152,.122,.179,.122,burnish)
    }
    for(let j=0;j<4;j++){
      add(sprays,k*(j*.798+1.624),7.693,2.212,.747)
      add(sprays,k*(j*.798+1.624),7.251,2.267,.627,pi)
    }
  }
  if(choir){
    for(let j=-4;j<=4;j++){
      add(knee,j*1.023,5.282,.912)
      f.box(j*1.023,6.811,1.527,.311,.62,1.291,root)
      add(sprays,j*1.023,6.771,2.193,.793,pi)
      add(sprays,j*1.023,6.184,1.712,.788,pi)
    }
    reeds(f,north)
  }
  // Rückpositiv in its own balcony, stepped in plan before the windchest.
  const z=2.338,top=north?9.903:9.777
  f.box(0,8.514,z-.257,2.296,2.534,.658,root)
  chestBand(f,0,7.262,z,2.39,1.064)
  chestBand(f,0,7.824,z,2.246,.801)
  for(let j=-1;j<=1;j++){
    const x=j*.736,b=z+(j?.268:.542),h=top+(j?0:.381)
    pipes(f,x,b,7.967,h,.571,j?7:5,j?.047:.131)
    for(const k of sides){
      const a=x+k*.328
      f.cyl(a,8.886,b+.076,.049,.072,2.143,burnish,10)
      f.cyl(a,h-.664,b+.076,.052,.054,.178,chest,8)
    }
    for(const y of [7.914,h]){
      f.box(x,y,b-.128,.79,.162,.612,walnut)
      f.box(x,y+.092,b-.124,.814,.057,.632,burnish)
      add(sprays,x,y,b+.211,.758,pi)
    }
    add(sprays,x,h+.09,b+.014,.93)
    add(sprays,x,7.144,2.518,.839,pi)
  }
  add(cherub,0,top+.619,2.907,.782)
  for(const k of sides){
    add(harpist,k*1.147,7.525,2.363,.947,-k*.18,-k*.674)
    for(const y of [7.671,8.113,8.574,9.024,9.491])
      add(sprays,k*1.063,y,2.661,.612,k*.25)
  }
}

// Flared en chamade trumpets point into the choir, arranged on two
// sloping racks. The dark, recessed end and rolled rim remain separate.
function reeds(f,north){
  const slope=north?.151:.231
  for(const k of sides){
    for(let j=0;j<(north?19:22);j++){
      const t=j/(north?18:21),x=k*(.315+2.534*t)
      const y=10.448-.636*t,l=2.223-1.286*t,r=.078-.025*t
      const g=frame(f,x,1.418,k*(.065+.242*t)),c=Math.cos(slope),s=Math.sin(slope)
      for(const [a,b,R,T,col] of [[0,.861,.27,.708,reed],[.861,.99,.708,1,tin[0]],
        [.99,1,1.033,1.033,tin[1]],[1,1.003,.864,.864,voids]]){
        const q=(a+b)*l/2
        g.cyl(0,y+q*s,q*c,r*T,r*R,(b-a)*l,col,10,0,pi/2-slope)
      }
      g.cyl(0,y+s*.438,c*.438,.043,.043,.067,leaf,9,0,pi/2-slope)
    }
    for(const d of [2.133,2.398])
      f.beam(.336*k,10.435+slope*(d-1.4),d,k*3.221,9.714+slope*(d-1.4),d,.037,root)
  }
}

function crestScroll(f){
  const g=carving(f,{colour:chest,range:93})
  for(const k of sides){
    const rail=samples(36,t=>{
      const r=.956-.881*t,a=t*2.79*pi-.746
      return [k*(.873+r*Math.cos(a)),1.046+r*Math.sin(a),.105*Math.sin(a)]
    })
    g.tube(rail,.125,{steps:8,scale:t=>1-.682*t})
    g.tint(burnish).tube(rail.map(([x,y,z])=>[x,y-.034,z+.113]),.043)
    for(let j=0;j<9;j++){
      const x=rail[1+j*2]
      blade(g.child(...x,.628-.029*j,-k*(2.04-.472*j)),{width:.649,curl:.43,lobes:2})
    }
    flower(g.child(k*.87,1.065,.127,.304),6)
  }
}

function crest(f,north,add){
  const y=north?16.501:16.147
  // Stack the central arms on a succession of cusped pediments. Their
  // open shoulders frame the ranks beside the carrying tower.
  f.box(0,y+.89,.728,1.384,1.882,1.449,root)
  chestBand(f,0,y+.588,1.491,1.643,.981)
  add(harpist,0,y+.763,1.859,1.281,0,north?-.252:.254)
  add(crestScroll,0,y+1.288,1.089,1.211)
  for(const [i,d] of [2.191,3.281,4.328].entries()){
    const s=1.441-.293*i
    add(crestScroll,0,y+d,.798,s)
    add(sprays,0,y+d,1.412,s*1.224)
    if(i>0)add(cherub,0,y+d+.778,1.687,s*.751)
  }
  for(const [h,w] of [[3.983,2.177],[5.451,1.344]])chestBand(f,0,y+h,.506,w,1.134)
  add(trumpeter,0,y+5.624,.616,1.266,0,north?-.485:.558)
  for(const k of sides){
    add(sprays,k*.521,y+.871,1.561,.843,-k*.13)
    f.beam(k*3.63,y+2.112,.378,k*.351,y+5.418,.492,.277,walnut)
    f.beam(k*3.63,y+2.187,.493,k*.351,y+5.496,.597,.086,burnish)
    for(let j=0;j<5;j++){
      const u=k*(3.548-.616*j),v=y+2.223+.585*j
      add(sprays,u,v,.599,1.379,k*.642)
      add(sprays,u,v,.814,1.049,pi+k*.785)
    }
    add(crestScroll,k*3.111,y+1.834,1.279,.709,k*.125)
    add(harpist,k*3.547,north?18.931:18.599,1.271,1.052,-k*.079,-k*.473)
    add(trumpeter,k*1.944,north?19.178:18.826,1.417,1.223,k*.086,k*.641)
  }
}
