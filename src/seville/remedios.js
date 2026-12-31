// The west screen of the coro. The two orders are kept distinct: jasper and
// black marble below the frieze, a pierced crest above the Evangelists.
import * as T from 'three'
import {material,reliefColour} from '../architecture/materials.js'
import {repeatRelief} from '../architecture/nearby.js'
import {revolve,samples} from '../architecture/geometry/surfaces.js'
import {carving,blade,flower,festoon} from '../architecture/ornament/relief.js'
import {figureRelief,portraitBust,seatedStatue,drapedStatue} from '../architecture/ornament/figureRelief.js'
import {sitter} from './portraitStudy.js'
import {arch,annulus} from './cutwork.js'
import {pi,sides,iron,bronze,leaf,burnished,walnut} from './metalwork.js'

const rose=material('marble','#c98d78'),red=material('marble','#945847')
const vein=material('marble','#deb9a1'),white=material('marble','#efe4cd')
const shade=material('marble','#ae9881'),green=material('marble','#334439')
const nero=material('marble','#292629'),grey=material('marble','#888279')
const {sin,cos}=Math

// Painted throne, embroidered mantle, bishop and donor around the early
// fifteenth-century image. Reuse the living sitters from the chapel panels.
function remedies(f){
  const cv=document.createElement('canvas')
  cv.width=640;cv.height=1152
  const c=cv.getContext('2d',{willReadFrequently:true})
  const ochre='#b97737',light='#f6d178',rim='#633411'
  function line(colour,w,...pairs){
    c.strokeStyle=colour;c.lineWidth=w;c.beginPath()
    for(const p of pairs)c.lineTo(...p)
    c.stroke()
  }
  function dot(x,y,r,colour){
    c.fillStyle=colour;c.beginPath();c.arc(x,y,r,0,2*pi);c.fill()
  }
  function halo(x,y,r){
    dot(x,y,r*1.034,rim);dot(x,y,r,light);dot(x,y,r*.977,ochre)
    for(let j=0;j<72;j++){
      const a=pi*j/36
      line(j%2?light:rim,1.4,[x,y],[x+r*.855*cos(a),y+r*.855*sin(a)])
      dot(x+r*.926*cos(a),y+r*.926*sin(a),r*.019,light)
    }
  }
  const wash=c.createLinearGradient(0,0,0,1152)
  wash.addColorStop(0,'#deb357');wash.addColorStop(.61,'#a36329');wash.addColorStop(1,'#583227')
  c.fillStyle=wash;c.fillRect(0,0,640,1152)
  for(let i=0;i<20;i++)for(let j=0;j<27;j++)dot(32*i+16*(j%2),32*j,2,light)
  for(const k of sides){
    const x=320+202*k
    line(rim,32,[x,901],[x,308],[320,184])
    line(light,11,[x,901],[x,308],[320,184])
    for(let j=0;j<14;j++)dot(x,336+j*39,6,ochre)
  }
  for(let j=0;j<4;j++){
    const w=512+j*38
    line(j%2?rim:'#7e291c',26,[320-w/2,937+j*42],[320+w/2,937+j*42])
    for(let i=-8;i<=8;i++)dot(320+i*w/18,939+j*42,5,light)
  }
  halo(324,271,162)
  sitter(c,'mother',330,1048,865,.003,false,1.63)
  // Brocade of alternating gold lozenges on the mantle.
  for(let j=0;j<6;j++)for(let i=-2;i<=2;i++){
    const x=329+63*i+((j%2)*22),y=592+j*71+6*cos(i*1.86)
    if(Math.abs(x-329)>103+j*9)continue
    line('#cd933f',3,[x,y-28],[x+23,y],[x,y+28],[x-23,y],[x,y-28])
    for(let a=0;a<6;a++)dot(x+8*cos(a*pi/3),y+8*sin(a*pi/3),3.4,light)
  }
  halo(260,443,71)
  sitter(c,'young',438,563,232,-.977,false,1.12)
  sitter(c,'elder',98,891,438,.065,true)
  c.fillStyle=light;c.beginPath();c.moveTo(75,471);c.lineTo(137,392);c.lineTo(146,478);c.fill()
  sitter(c,'disciple',536,1016,242,-.31,true)
  for(let j=0;j<3;j++)c.strokeRect(9+5*j,10+5*j,622-10*j,1132-10*j)
  const p=c.getImageData(0,0,640,1152)
  let seed=1307
  for(let i=0;i<p.data.length;i+=4){
    const n=((seed=Math.imul(1103515245,seed)+12345>>>0)>>>28)-8
    for(let j=0;j<3;j++)p.data[i+j]+=n
  }
  c.putImageData(p,0,0)
  const map=new T.CanvasTexture(cv)
  map.colorSpace=T.SRGBColorSpace
  const panel=new T.Mesh(new T.PlaneGeometry(1.27,2.286),new T.MeshLambertMaterial({map,color:new T.Color(1.42,1.31,1.19)}))
  panel.scale.y=1.098
  panel.position.set(0,4.272,1.133)
  panel.receiveShadow=true
  f.add(panel)

  // A second small oil on the predella. Oppose the distant tower and
  // clustered figures with an opening onto a warm evening sky.
  const oil=document.createElement('canvas')
  oil.width=392;oil.height=262
  const b=oil.getContext('2d'),sun=b.createLinearGradient(0,0,0,262)
  sun.addColorStop(0,'#604a38');sun.addColorStop(.55,'#f6b14f');sun.addColorStop(1,'#592918')
  b.fillStyle=sun;b.fillRect(0,0,392,262)
  b.fillStyle='#593a26'
  for(let i=0;i<22;i++)b.fillRect(i*18,133+15*sin(i*5),19,111)
  b.fillRect(265,57,32,117);b.fillRect(259,54,45,7);b.fillRect(273,27,17,33)
  b.fillStyle='#351e16';b.fillRect(0,194,392,74)
  sitter(b,'elder',81,231,177,0,true)
  sitter(b,'mother',154,227,203)
  sitter(b,'disciple',243,234,149,-.15,true)
  const small=new T.CanvasTexture(oil)
  small.colorSpace=T.SRGBColorSpace
  const scene=new T.Mesh(new T.PlaneGeometry(1.061,.709),new T.MeshLambertMaterial({map:small,
    color:new T.Color(1.67,1.48,1.29)}))
  scene.position.set(0,2.136,1.364)
  f.add(scene)
}

// Four biblical reliefs associated with the Eucharist. A shallower second
// rank of figures is sunk into the field behind the loaves and vessels.
function histories(f){
  const people=[[],[],[],[],[]]
  const poses=[
    [[-.082,1.174,.397],[.214,1.199,.343]],
    [[-.365,1.362,.334],[.103,1.112,.274]],
    [[-.258,.924,.167],[.31,1.753,.334]],
    [[-.331,1.124,.165],[.088,.97,.389]],
    [[-.201,1.549,.219],[.137,1.105,.283]]
  ]
  for(const k of sides)for(const tall of [false,true]){
    const x=k*5.356,w=1.888,h=tall?1.518:.939,y=tall?3.788:2.253
    const g=carving(f,{x,y,z:1.092,range:54,colour:white})
    g.tint(vein).block(0,0,-.156,w+.233,h+.213,.139,.024)
    g.block(0,0,-.063,w+.121,h+.128,.088,.025)
    g.tint(shade).block(0,0,.027,w,h,.019,.01)
    border(f,x,y,1.149,w+.039,h+.039,.051,white)
    const lo=-h/2+.058
    function person(i,u,v,H,r,d){
      people[i].push({x:x+u,y:y+v,z:1.153+d,scale:H/1.73,roll:r})
    }
    function loaves(u,v,n){
      g.tint(shade).oval(u,v,.181,.21,.043,.089)
      for(let j=0;j<n;j++)g.oval(u+.102*(j%3-1),v+.046+.058*Math.floor(j/3),.202,.074,.045,.058,7)
    }
    if(tall){
      for(const b of sides){
        g.tint(vein).block(.793*b,.033,.048,.157,1.341,.022)
        for(const v of [-.546,.533])g.block(.793*b,v,.074,.203,.056,.034)
      }
      for(const r of [.52,.588])g.tube(samples(23,t=>[r*cos(pi*t),.122+.866*r*sin(pi*t),.059]),.027)
      person(4,-.558,lo+.207,.819,.132,.013)
      person(3,.589,lo+.158,.883,-.106,.012)
      person(1,.253,lo,1.279,-.125,.067)
      person(0,-.297,lo,1.02,.089,.079)
      g.tube([[.6,-.668,.169],[.692,.533,.169]],.023)
      if(k<0){
        g.slab([[.265,.501],[.234,.697],[.382,.627],[.507,.707],[.458,.518]],.14,.047)
        loaves(-.148,.019,5)
        g.oval(-.64,-.398,.132,.198,.27,.093)
        for(let j=0;j<6;j++)g.tube([[-.793+j*.052,-.531,.206],[-.774+j*.05,-.309,.218]],.01)
      }else{
        g.block(-.098,-.427,.128,.442,.411,.042,.03)
        g.block(-.098,-.194,.153,.542,.069,.052)
        loaves(-.082,-.14,6)
      }
    }else if(k<0){
      for(let i=-2;i<=2;i++)person((i+3)%5,.327*i,lo,.734-.161*(i%2!==0),-.096*i,.023+.03*(i%2===0))
      for(let i=0;i<25;i++)g.oval(.863*sin(i*2.63),.385-.016*(i%13),.112,.017,.013,.018,5)
      loaves(.209,-.332,3)
    }else{
      for(let i=-3;i<=3;i++)person((i+3)%5,.234*i,lo+.037,.719-.073*Math.abs(i),.041*i,.028)
      for(const u of [-.474,.474])g.block(u,-.281,.124,.067,.289,.068)
      g.block(0,-.135,.117,1.261,.083,.123,.019)
      loaves(0,-.084,4)
      for(const u of [-.468,.409])g.oval(u,-.037,.164,.051,.079,.052)
    }
  }
  people.forEach((spots,i)=>repeatRelief(f,spots,g=>figureRelief(g,{
    x:0,y:1.58,z:0,scale:1,hands:poses[i],yaw:[.638,-.488,-.259,-.426,.619][i],
    bow:[.239,.302,-.211,.416,.01][i],detail:0,compression:.507,colour:white,range:52,
    dress({joint,loft}){
      joint(0,1)
      loft([[0,.309,.204],[.083,.292,.219],[.354,.228,.17],[.684,.196,.161],[.906,.169,.146],
        [1.045,.149,.142],[1.275,.228,.155],[1.369,.193,.129],[1.456,.086,.081]],'white',35,
        (p,a,j)=>{p[2]+=.024*cos(7*a+.369*j)})
    }
  })))
}

function border(f,x,y,z,w,h,b,c,d=.067){
  for(const k of sides){
    f.box(x+k*(w-b)/2,y,z,b,h,d,c)
    f.box(x,y+k*(h-b)/2,z,w-2*b,b,d,c)
  }
}

function portals(f,k,urns){
  const x=k*2.679
  f.box(x,1.988,.761,1.677,3.698,.116,walnut)
  f.box(x,2.054,.843,1.539,3.613,.091,nero)
  for(const j of sides){
    const u=x+.898*j
    f.box(u,2.007,1.05,.229,3.711,.483,rose)
    for(const w of [-.083,.038])f.box(u+w*j,2.014,1.299,.029,3.677,.073,vein)
    for(let m=0;m<4;m++){
      const y=.724+.872*m
      f.box(x+j*.377,y,.906,.693,.826,.047,red)
      border(f,x+j*.377,y,.95,.589,.709,.062,walnut)
      f.box(x+j*.377,y,.965,.447,.514,.048,green)
      for(let i=-1;i<=1;i++)f.box(x+j*.377+i*.143,y,1.012,.023,.463,.039,bronze)
    }
    urns.push({x:x+j*.868,y:4.988,z:1.188})
  }
  for(let i=-5;i<=5;i++){
    const u=x+i*.151
    f.cyl(u,2.058,1.174,i%5?.021:.037,.026,3.693,bronze,8)
    for(const y of [.636,1.872,3.421,3.793])f.ball(u,y,1.175,.041,.058,.041,leaf)
  }
  for(const y of [.325,.559,1.791,2.062,3.639,3.836])f.box(x,y,1.185,1.672,.047,.075,iron)
  for(const [y,h,d,c] of [[3.918,.096,1.322,vein],[4.09,.257,1.303,rose],[4.249,.065,1.34,vein]])
    f.box(x,y,d-.252,2.211,h,.504,c)
  f.ball(x,3.85,1.318,.106,.081,.057,leaf)
  f.box(x,5.012,1.009,1.381,1.424,.259,green)
  border(f,x,5.006,1.168,1.433,1.371,.072,white)
  border(f,x,5.006,1.209,1.239,1.181,.031,vein)
  for(const i of sides)for(const j of sides){
    f.box(x+i*.643,5.006+j*.597,1.229,.139,.134,.062,white)
    f.box(x+i*.643,5.006+j*.597,1.265,.087,.084,.042,rose,0,pi/4)
  }
  // Justa and Rufina, gilded bronze with a martyr's palm and a nimbus.
  annulus(f,x,5.209,1.174,.228,.053,leaf,true)
  portraitBust(f,{x,y:5.213,z:1.326,lady:true,scale:1.279,colour:burnished,
    yaw:-k*.182,look:-k*.286,bow:.107,detail:0,range:73})
  const g=carving(f,{x,y:4.51,z:1.375,colour:leaf,range:62})
  for(const j of sides)for(let a=0;a<4;a++){
    const u=.064+a*.027
    g.tube(samples(12,t=>[j*(u+.17*sin(t*1.85)),.027+.312*t+.061*a,.098*cos(t*2.23)]),
      .039,{scale:t=>1-.72*t})
  }
  blade(g.child(.121*k,.19,.011,.83,-k*.456),{width:.173,lobes:7})
}

function cresting(f){
  const swags=[],writers=[],fleurs=[]
  f.box(0,7.676,-.136,13.971,1.201,1.309,walnut)
  for(const [y,h,z,c] of [[7.257,.13,.77,red],[7.929,.083,.757,red],[8.042,.143,.782,rose],
    [8.199,.17,.762,leaf],[8.306,.068,.805,vein]])f.box(0,y,z/2,14.109,h,z,c)
  for(let i=-4;i<=4;i++){
    const x=i*1.544
    f.box(x,7.631,.581,1.388,.623,.194,green)
    border(f,x,7.628,.705,1.423,.625,.041,vein)
    if(i)swags.push({x,y:7.791,z:.707,scale:.556})
  }
  for(let i=-8;i<=8;i++){
    const x=i*.829
    fleurs.push({x,y:8.311,z:.545})
    if(i===8)break
    for(const k of sides){
      const u=x+.414+k*.415
      f.beam(x+.414,8.322,.542,u,8.747,.542,.055,vein)
      f.beam(x+.414,8.337,.552,u,8.559,.55,.035,burnished)
    }
  }
  for(const k of sides){
    for(const u of [3.817,6.743]){
      f.box(k*u,7.881,.79,.551,.179,.583,red)
      f.box(k*u,7.762,.838,.441,.09,.487,leaf)
      writers.push({x:k*u,y:7.965,z:.848,yaw:-.453*k*(u>5?1:-1)})
    }
    const x=5.356*k
    const g=carving(f,{x,y:6.916,z:1.078,colour:green,range:73})
    g.slab([[-1.349,0],[1.349,0],[0,.714]],-.428,.422,.024)
    for(const j of sides){
      for(const [y,z,b,c] of [[6.958,1.155,.156,grey],[7.02,1.251,.097,vein],[6.891,1.207,.057,white]])
        f.beam(x+1.449*j,y,z,x,y+.677,z,b,c)
    }
    f.box(x,7.246,1.079,.183,.541,.219,red)
    f.cyl(x,7.698,1.114,.068,.104,.177,leaf)
    f.ball(x,7.866,1.114,.124,.147,.128,rose)
    const s=carving(f,{x:.672*k,y:7.423,z:1.049,colour:grey,range:69})
    const scroll=samples(47,t=>{
      const a=4.54*pi*t+1.414,r=.252*(1-.918*t)
      return [k*r*cos(a),r*sin(a),.089]
    })
    s.tube(scroll,.063)
    s.tint(vein).tube(scroll.map(([a,b])=>[a,b,.141]),.016)
    s.tube(samples(18,t=>[k*(.039+1.049*t),.246-.708*t*t,.049]),.084)
    for(let i=0;i<7;i++)blade(s.child(.39*k,.044,.018,.813-.033*i,-k*(1.533+i*.138)),
      {width:.221,lobes:2,curl:.105,veins:false})
  }
  f.box(0,7.283,.784,.739,.896,.573,green)
  f.box(0,7.001,.91,.949,.16,.841,red)
  for(const k of sides)f.cyl(.35*k,7.517,1.203,.052,.072,.94,red)
  arch(f,0,7.891,1.186,.799,.327,.287,vein,true)
  drapedStatue(f,{x:0,y:7.068,z:1.194,height:.872,bow:.184,colour:white,range:67})
  seatedStatue(f,{x:0,y:8.329,z:.784,height:1.236,hands:[[-.142,1.122,.354],[.236,1.412,.177]],
    bow:.181,colour:shade,range:73})
  repeatRelief(f,writers,g=>{
    seatedStatue(g,{x:0,y:0,z:0,height:1.505,legs:[{thigh:.168,shin:.22},{shin:-.356}],
      hands:[[-.122,1.129,.417],[.238,1.394,.191]],colour:shade,detail:0,bow:.398,range:79})
    const pen=carving(g,{colour:vein,range:71})
    for(const k of sides)pen.child(.129*k,.259,.349,1,.141*k).block(0,0,0,.265,.272,.041,.014)
    blade(pen.child(.215,.497,.183,.347,-.338),{width:.18,lobes:4})
  })
  swags.push({x:0,y:6.638,z:1.422,scale:.447})
  repeatRelief(f,swags,g=>festoon(g,{colour:white,width:1.874,drop:.41,range:67}))
  repeatRelief(f,fleurs,g=>{
    const p=carving(g,{colour:vein,range:63})
    p.tube([[0,0,0],[0,.562,0]],.036)
    for(const k of sides)blade(p.child(0,.154,0,.411,k*.756),{width:.32,lobes:2})
    flower(p.child(0,.562,.063,.355),6)
  })
}

export function remedios(f){
  const urns=[],children=[]
  f.box(0,3.732,.372,14.432,7.218,.755,red)
  f.box(0,5.018,.815,14.411,3.529,.189,nero)
  for(let j=-2;j<=2;j+=2){
    const x=2.679*j
    f.box(x,1.523,.844,2.741,2.764,.471,rose)
    for(const [y,h,z,c] of [[.284,.232,1.257,green],[.449,.114,1.294,vein],[1.51,.168,1.227,red],
      [1.657,.111,1.266,vein],[2.782,.131,1.291,nero],[2.873,.053,1.305,leaf]])
      f.box(x,y,z/2+.417,2.812,h,z-.834,c)
    for(const k of sides){
      const u=x+k*1.272
      f.box(u,1.643,1.126,.554,2.218,.418,red)
      f.box(u,2.16,1.352,.344,.867,.064,nero)
      border(f,u,2.16,1.395,.411,.913,.05,vein)
      for(const y of [.529,1.471,2.696])f.box(u,y,1.166,.628,.089,.516,vein)
      f.box(u,1.001,1.347,.211,.798,.051,green)
      if(j&&k===-1)continue
      const pos=j?x:x+.552*k
      annulus(f,pos,.989,1.131,.409,.113,vein)
      f.cyl(pos,.989,1.129,.379,.379,.141,green,32,0,pi/2)
    }
    if(!j)continue
    const u=x*.999
    f.box(u,5.165,.989,2.221,1.232,.35,rose)
    f.box(u,5.085,1.194,.738,1.013,.09,green)
    for(const k of sides){
      f.box(u+k*.337,5.045,1.248,.066,.863,.187,vein)
      urns.push({x:u+k*.668,y:5.059,z:1.224,scale:.724})
    }
    arch(f,u,5.449,1.243,.883,.203,.233,vein,true)
    f.box(u,4.622,1.141,2.049,.086,.442,vein)
    children.push({x:u,y:4.685,z:1.307,yaw:-.354*Math.sign(u)})
  }
  for(const k of sides){
    portals(f,k,urns)
    for(const u of [1.338,4.019,6.695]){
      const x=u*k
      f.box(x,4.496,.942,.426,3.153,.496,red)
      revolve(f,reliefColour(rose),[[2.895,.241],[2.974,.243],[3.022,.171],[3.063,.178],
        [3.114,.157],[4.066,.151],[5.619,.133],[5.661,.165],[5.71,.149],[5.761,.208]],
        {x,z:1.247,steps:28,creases:[1,3,4,6,7,8],caps:true,range:78})
      for(const [y,b,c] of [[2.884,.526,green],[5.785,.426,leaf],[5.861,.493,vein],[5.937,.554,red]])
        f.box(x,y,1.214,b,.082,b,c)
    }
    f.box(.795*k,3.893,1.141,.321,1.91,.326,rose)
    f.box(.796*k,3.914,1.32,.188,1.717,.058,vein)
    border(f,.796*k,3.914,1.361,.224,1.734,.029,leaf)
    f.box(.793*k,4.831,1.164,.422,.152,.49,green)
    f.box(.952*k,3.944,1.146,.051,1.998,.387,leaf)
  }
  f.box(0,4.183,.972,2.034,2.623,.299,green)
  border(f,0,4.174,1.141,1.342,2.366,.053,leaf)
  for(const [w,d,c] of [[2.049,1.185,vein],[1.892,1.27,rose],[1.764,1.326,leaf],
    [1.648,1.31,vein],[1.549,1.284,rose],[1.429,1.265,leaf],[1.324,1.224,green]])
    arch(f,0,4.898,d,w,w*.476,.26,c,true)
  for(let i=-9;i<=9;i++){
    const a=i*pi/20
    f.ball(.874*sin(a),4.898+.838*cos(a),1.465,.039,.038,.028,burnished)
  }
  f.box(0,2.087,1.179,1.573,1.018,.236,green)
  border(f,0,2.136,1.296,1.335,.979,.078,vein)
  border(f,0,2.136,1.333,1.209,.872,.062,leaf)
  f.box(0,2.136,1.343,1.086,.732,.032,walnut)
  f.box(0,1.384,1.573,3.28,.157,1.164,vein)
  f.box(0,1.469,1.569,3.376,.037,1.187,leaf)
  for(const [y,h,z,c] of [[5.943,.077,1.348,leaf],[6.035,.117,1.388,vein],
    [6.269,.362,1.223,green],[6.521,.132,1.334,red],[6.617,.075,1.389,vein],
    [6.747,.179,1.421,rose],[6.865,.064,1.506,vein]])
    f.box(0,y,z/2,14.425,h,z,c)
  for(let i=-10;i<=10;i++){
    const x=i*.669
    if(!i)continue
    if(i%2===0){
      f.box(x,6.264,1.34,.266,.399,.319,nero)
      for(let j=-1;j<=1;j++)f.box(x+j*.079,6.264,1.51,.03,.334,.057,shade)
      f.box(x,6.492,1.354,.306,.076,.363,vein)
    }else{
      f.box(x,6.269,1.245,.207,.204,.132,vein,0,pi/4)
      f.box(x,6.269,1.331,.107,.111,.056,red,0,pi/4)
      f.ball(x,6.269,1.371,.046,.046,.051,leaf)
    }
  }
  f.box(0,6.437,1.304,1.297,.763,.213,nero)
  border(f,0,6.432,1.427,1.297,.762,.073,rose)
  repeatRelief(f,children,g=>drapedStatue(g,{x:0,y:0,z:0,colour:white,height:.718,bow:.174,
    hands:[[-.083,1.273,.213],[.133,1.336,.233]],detail:0,range:63}))
  repeatRelief(f,urns,g=>{
    const p=carving(g,{colour:white,range:53})
    p.oval(0,0,0,.273,.425,.144)
    p.tint(green).oval(0,0,.066,.202,.311,.122)
    p.block(0,-.506,0,.325,.131,.151,.028)
    p.block(0,.491,0,.308,.131,.138,.021)
    for(const k of sides)blade(p.child(0,-.247,.177,.492,-.367*k),{lobes:3})
    flower(p.tint(leaf).child(0,.061,.201,.271),7)
  })
  remedies(f)
  histories(f)
  cresting(f)
}
