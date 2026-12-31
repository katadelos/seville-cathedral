// Nufro Sánchez, Dancart and successors. The Cathedral's Artes decorativas
// inventory separates interlace on the high backs from narrative relief on
// the low ones. The figures in the divisions and misericords are studies,
// not an attribution of a particular carving to an individual seat.
import * as T from 'three'
import {material,reliefColour} from '../architecture/materials.js'
import {repeatRelief} from '../architecture/nearby.js'
import {samples,revolve,sweep} from '../architecture/geometry/surfaces.js'
import {carving,blade,flower} from '../architecture/ornament/relief.js'
import {figureRelief,drapedStatue,portraitBust,posedStatue} from '../architecture/ornament/figureRelief.js'
import {carvedFace,shield,inscription} from '../architecture/ornament/sculpture.js'
import {panel} from './chapelPanels.js'
import {frame,pi,sides,cross,burnished,bronze,dark,walnut,wine} from './metalwork.js'

const {sin,cos,abs}=Math
const wood=h=>material('wood',h)
const ebony=wood('#321f1b'),cedar=wood('#78432b'),pear=wood('#a26139'),boxwood=wood('#cf9561')
const lime=wood('#efc996'),oak=wood('#885133')
const cast=material('goldLeaf','#b58453'),patina=material('goldLeaf','#805134')
const red=material('paint','#932923')
const line=(g,points,r=.011)=>g.tube(points,r,{steps:5})
const oval=(x,y,z,w,h,n=24)=>samples(n,t=>[x+w*cos(t*pi*2),y+h*sin(t*pi*2),z],true)

function mould(f,y,z,w,h,d,c){
  const rail=[[-w*.5,y,z],[w*.5,y,z]]
  const trace=[[-.5,0],[-.44,.8],[-.3,1],[-.211,.729],[.08,.686],[.241,.489],[.29,.924],[.415,1],[.5,.791],[.5,0]]
  sweep(f,reliefColour(c),rail,trace.map(([a,b])=>[-a*h,b*d]),{up:[0,0,1],caps:true,closed:true})
}
function bead(g,x,y,z,w,h,r,c){
  g.tint(c).tube([[-1,-1],[1,-1],[1,1],[-1,1]].map(([i,j])=>[x+i*w/2,y+j*h/2,z]),r,
    {section:[[-1,-1],[1,-1],[1,.53],[0,1],[-1,.53]],loop:true})
}
function spire(f,x,y,z,h,c){
  revolve(f,reliefColour(c),[[0,.071],[.1,.097],[.16,.095],[.2,.071],[.26,.084],[.39,.082],
    [.4,.109],[.448,.09],[.47,.075],[.72,.027],[.764,.063],[.844,.024],[.9,.046],[1,.004]]
    .map(([a,r])=>[y+h*a,r*h]),{steps:7,faceted:true,x,z,range:55,caps:true})
}

// Sixteen facets of an eight-pointed knot, with two interleaved
// squares of boxwood and fine strips of pear around the little stars.
function knot(g,x,y,r,phase){
  const p=(a,w,z)=>[x+w*r*cos(a+phase),y+w*r*sin(a+phase),z]
  for(let j=0;j<8;j++){
    const a=j*pi/4
    const tile=[p(a,.99,0),p(a+pi/8,.599,0),p(a,.268,0),p(a-pi/8,.599,0)]
    g.tint(j%2?pear:cedar).skin([[tile[0],tile[1]],[tile[3],tile[2]]])
  }
  for(const j of [0,1]){
    const loop=[]
    for(let i=0;i<4;i++){
      const a=i*pi/2+j*pi/4
      loop.push(p(a,.987,.008),p(a+.3927,.755,.016),p(a+1.1781,.755,.004))
    }
    g.tint(j?boxwood:lime).tube(loop,.008,{loop:true,steps:4})
  }
  for(const d of [.33,.571]){
    const star=samples(16,(t,j)=>p(2*pi*t,j%2?d*.713:d,.009),true)
    g.tint(boxwood).tube(star,.006,{steps:4,loop:true})
  }
}
function lattice(f,diagonal){
  const g=carving(f,{z:.099,colour:boxwood,range:38})
  bead(g,0,1.738,0,.41,1.611,.012,pear)
  bead(g,0,1.738,.004,.388,1.577,.006,lime)
  for(let j=0;j<4;j++){
    const y=1.172+j*.377
    knot(g,0,y,.185,diagonal?pi/8:0)
    if(!j)continue
    for(const k of sides)line(g,[[k*.179,y-.026,.01],[k*.044,y-.189,.01],[k*.179,y-.352,.01]],.007)
    knot(g,0,y-.189,.062,pi/8)
  }
}

// The arm has a hollow below it rather than a solid partition. A small
// projecting colonette and beast support the upper and lower rests.
function partition(f){
  const g=carving(f,{colour:cedar,range:53,transform:([u,v,d])=>[d,v,u]})
  g.slab([[.047,.004],[.533,.004],[.535,.07],[.413,.193],[.391,.401],[.449,.494],
    [.49,.52],[.471,.572],[.258,.592],[.184,.662],[.193,.781],[.327,.843],
    [.594,.877],[.593,.972],[.406,.946],[.177,.993],[.077,1.105]],-.037,.074,.008)
  for(const k of sides){
    const side=[[.501,.057],[.389,.181],[.371,.408],[.453,.54],[.234,.572],
      [.146,.652],[.167,.788],[.284,.863],[.529,.902]]
    line(g.tint(pear),side.map(([u,v])=>[u,v,k*.039]),.013)
  }
  const rail=g.tint(oak)
  rail.block(.362,.949,-.051,.503,.069,.102,.017)
  rail.block(.36,.569,-.053,.428,.069,.106,.014)
  const front=carving(f,{colour:pear,range:28,z:.519})
  revolve(f,reliefColour(cedar),[[.018,.058],[.082,.063],[.136,.031],[.338,.032],[.394,.048],
    [.468,.034],[.505,.067],[.602,.048],[.645,.045],[.692,.034],[.733,.064]],{z:.5,steps:7})
  front.oval(0,.8,.012,.06,.105,.078,7)
  for(const k of sides){
    front.oval(.039*k,.868,.019,.024,.061,.029,6)
    front.tint(dark).oval(.029*k,.82,.081,.01,.01,.012,5)
    line(front,[[.033*k,.76,.03],[.063*k,.704,.02],[.04*k,.649,.044]],.017)
  }
  front.oval(0,.784,.079,.038,.029,.036,6)
  front.tint(walnut).oval(0,.965,.069,.062,.066,.059,8)
}

function seat(f,up){
  const g=carving(f,{colour:oak,range:55,transform:([x,u,d])=>up?[x,.474+d,.215-u]:[x,.474+u,.205+d]})
  g.block(0,0,-.072,.504,.072,.41,.012)
  g.block(0,-.017,.331,.508,.093,.045,.011)
  // A carved head, pendant foliage and the half-round misericord shelf
  // become visible as the board turns on the two rear pins.
  const h=g.child(0,-.091,.174,.153,pi)
  const mask=carving(f,{range:24,colour:pear,transform:([x,u,d])=>
    up?[x,.648-u,.329+d]:[x,.36-d,.379-u]})
  mask.oval(0,0,.013,.093,.103,.052,8)
  carvedFace(mask.child(0,0,.074,.179),{smile:.028,brow:.021})
  for(const k of sides){
    line(mask,[[0,.021,.082],[k*.101,.069,.102],[k*.162,.041,.054],[k*.129,-.008,.021]],.017)
    blade(mask.child(k*.064,0,.067,.129,k*2.358),{veins:false,lobes:2})
  }
  h.tint(walnut).block(0,.561,-.629,2.146,.28,1.259,.05)
}

// Three canted faces under a projecting sounding board. Return the
// mouldings at each division and let the heads project clear of the wood.
function canopy(f,w){
  const g=carving(f,{colour:oak,range:55})
  for(const k of sides){
    const x=k*(w/2-.045)
    g.tint(cedar).block(x,2.079,.047,.061,2.299,.151,.017)
    line(g,[[x,1.105,.209],[x,3.117,.209],[x,3.34,.566]],.035)
    line(g.tint(pear),[[x,1.331,.236],[x,3.004,.236]],.009)
    for(const y of [1.394,2.257,2.945])g.block(x,y,.103,.094,.067,.163,.018)
    const brace=carving(f,{colour:cedar,range:52,transform:([u,v,d])=>[x+d,v,u]})
    brace.slab([[.161,2.655],[.278,2.838],[.493,3.006],[.716,3.065],[.731,3.43],[.139,3.431]],-.03,.06,.012)
    line(brace.tint(pear),[[.196,2.657,0],[.27,2.837,0],[.437,2.985,0],[.711,3.049,0]],.026)
    spire(f,x,2.997,.717,.778,pear)
  }
  const r=w/2-.049
  const arch=samples(14,t=>[-r*cos(t*pi),2.982+.261*sin(pi*t)+.087*(1-abs(2*t-1))**3,.718])
  const outline=[[-r,3.431],[r,3.431],...arch.slice().reverse().map(([x,y])=>[x,y])]
  g.tint(cedar).slab(outline,.638,.068)
  line(g,arch,.024)
  for(const k of sides){
    line(g.tint(pear),[[k*r,2.991,.727],[k*r*.883,3.064,.727],[k*r*.652,3.117,.727],[k*r*.513,3.071,.727],
      [k*r*.576,3.169,.727],[k*r*.424,3.229,.727],[0,3.234,.727]],.013)
    for(let i=0;i<4;i++)g.oval(k*r*(1-i*.219),3.134+.061*i,.731,.022,.043,.028,6)
    for(let i=1;i<=3;i++)line(g,[[0,3.41,.367],[k*i*.091,3.372,.629]],.011)
  }
  g.block(0,3.452,.049,w,.105,.729,.012)
  g.block(0,3.509,.493,w,.072,.301,.012)
  g.tint(pear).block(0,3.544,.39,w,.036,.442,.006)
  for(const k of sides)line(g,[[0,3.587,.704],[k*r*.644,3.708,.694],[k*r,3.568,.705]],.018)
  spire(f,0,3.312,.728,.501,oak)
}

const poses=[
  [[-.258,1.239,.236],[.161,1.019,.25]],
  [[-.123,1.172,.254],[.269,1.447,.237]],
  [[-.091,1.202,.269],[.042,1.226,.289]],
  [[-.339,1.314,.238],[.377,1.262,.215]]
]
function saint(f,i){
  const p=drapedStatue(f,{x:0,y:0,z:0,height:.558,colour:pear,detail:0,range:36,twist:i%2?.249:-.14,
    folds:5,step:.155,bow:i===2?.307:.087,look:i%2?.372:-.192,hands:poses[i],lady:i===2})
  const g=carving(f,{colour:boxwood,range:34})
  const [x,y,z]=p.hands[0]
  if(!i)line(g,[[x-.009,.018,z],[x,y,z],[x,.636,z]],.008)
  else if(i!==3)g.tint(oak).block(x+.017,y-.03,z,.091,.119,.026,.007)
  g.tint(cedar).block(0,-.008,-.134,.186,.033,.224,.007)
  g.tint(cedar).block(0,.601,-.136,.191,.042,.229,.011)
  spire(f,0,.613,0,.322,oak)
}

// Low panels: paired figures before a tree, an altar, a star, or a
// rose window. Compress the sculpture after posing it as in the Oxford
// Examination Schools workshop. Cut away the back at the panel face.
function history(f,i){
  const g=carving(f,{colour:oak,range:33})
  bead(g,0,0,0,.469,.592,.024,cedar)
  bead(g,0,0,.01,.413,.548,.01,pear)
  for(const k of sides){
    line(g,[[k*.187,.078,.013],[k*.157,.133,.013],[k*.078,.157,.013],[0,.244,.013]],.012)
    const n=(i+(k===1?1:0))%4
    const h=n===2?.302:i===0?.304:i===2?.321:.366
    figureRelief(f,{x:k*.091,y:-.236+h*.914,z:.019,scale:h/1.73,
      compression:.324,bed:0,detail:0,hands:poses[n],lady:n===2,range:29,
      look:k*-.169,yaw:-k*.537,colour:i%2?pear:boxwood,bow:n===2?.427:.155,
      dress({joint,loft}){
        joint(0,1)
        loft([[0,.315,.223],[.139,.247,.223],[.583,.218,.204,.086],[1.082,.146,.134],
          [1.342,.224,.124],[1.467,.08,.09]],'white',24,
          (p,a,j)=>{p[2]+=.039*cos(7*a+j*.143)})
      }})
  }
  if(i===0){
    line(g,[[0,-.24,.045],[-.023,-.133,.054],[.016,.028,.043],[0,.147,.046]],.012)
    for(let j=-2;j<=2;j++)g.oval(j*.041,.135-.009*j*j,.018,.04,.049,.027,7)
  }else if(i===1){
    g.block(0,-.159,.027,.093,.172,.058,.007)
    g.block(0,-.066,.025,.153,.029,.083,.005)
  }else if(i===2){
    for(let j=0;j<4;j++)g.child(0,.138,.031,1,j*pi/4).block(0,0,0,.014,.116,.011)
  }else g.tint(pear).tube(oval(0,.14,.027,.045,.045),.011,{steps:4,loop:true})
}

function desks(s,put){
  // 24+8 ordinary stalls and one attendant on each side of the
  // archbishop's chair. Each lower bank has 19 lateral and six rear seats.
  function bank(f,n,w,high,back=false){
    const base=high?.57:.27,p=w/n
    f.box(0,(base+.12)/2,.337,w,base-.12,.981,dark)
    const h=high?3.478:1.334
    f.box(0,base+h*.5,0,w,h,.162,walnut)
    f.obstacle(0,.337,w,.973)
    for(const [y,z,d,c] of [[.024,.816,.055,oak],[.316,.071,.043,oak],[.717,.065,.046,oak],
      [high?2.666:1.341,.079,high?.063:.235,walnut]])mould(f,base+y,z,w,.072,d,c)
    if(high){
      mould(f,base+3.509,.693,w,.081,.102,oak)
      f.box(0,base+1.697,-.246,w,3.425,.382,ebony)
      f.box(0,base+3.478,-.057,w,.118,.806,walnut)
    }
    for(let j=0;j<=n;j++){
      const a=-w/2+j*p
      put(f,'arm',a,base,0)
      if(high)put(f,'apostle'+(j%4),a,base+2.282,.298)
      if(j===n)continue
      const x=a+p*.5,bishop=back&&abs(x)<.828&&high
      const shade=(j%3)?cedar:walnut
      f.box(x,base+.451,.159,p-.072,.053,.096,dark)
      if(j%3!==1)f.box(x,base+.458,.338,p-.156,.041,.411,shade)
      put(f,j%3!==1?'seat':'raised',x,base,0)
      for(const k of sides){
        f.box(x+k*(p/2-.065),base+.468,.333,.084,.075,.476,shade)
        f.box(x+k*(p/2-.061),base+.954,.097,.068,.739,.073,cedar)
      }
      if(high){
        put(f,back?'rear':'upper',x,base,0,back?p/.612:p/.742)
        f.box(x,base+1.796,.085,p-.159,2.124,.021,bishop?wine:ebony)
        if(!bishop)put(f,j%2?'knot0':'knot1',x,base,0)
      }else{
        f.box(x,base+.989,.085,p-.141,.657,.024,ebony)
        put(f,'scene'+j%4,x,base+.992,.106)
        f.box(x,base+1.353,.067,p-.006,.091,.434,shade,0,0,.122)
      }
    }
  }
  for(const k of sides){
    const yaw=k<0?0:pi
    bank(frame(s,-8.386,k*6.191,yaw),24,17.808,true)
    bank(frame(s,-7.803,k*4.821,yaw),19,15.662,false)
    bank(frame(s,-16.412,k*2.86,pi/2),6,3.978,false,true)
  }
  bank(frame(s,-17.779,0,pi/2),19,11.628,true,true)
}

// Upper panelling, gallery aprons and the three seats of the prelate.
function panelWork(f){
  const g=carving(f,{colour:oak,range:61})
  for(const [w,h,r,c] of [[1.125,1.914,.044,cedar],[1.063,1.82,.021,boxwood],[.946,1.734,.032,pear]])
    bead(g,0,0,.12,w,h,r,c)
  for(const [a,b,r,z,c] of [[.288,.485,.043,.127,walnut],[.256,.46,.019,.153,pear],[.231,.417,.011,.169,boxwood]]){
    g.tint(c).tube(oval(0,0,z,a,b),r,{steps:6,loop:true})
  }
  for(const k of sides){
    const curl=g.child(0,0,.139,1,k===1?0:pi)
    for(const m of sides){
      const path=samples(14,t=>{
        const r=.168-.143*t,a=pi*(.689-2.652*t)
        return [m*(.294+r*cos(a)),.647+r*sin(a),.034*t]
      })
      line(curl,path,.023)
      line(curl.tint(pear),[[m*.208,.784,0],[m*.113,.735,.023],[0,.566,.04],[m*.091,.48,.022]],.014)
      blade(curl.child(.271*m,.543,.016,.284,-m*2.879),{width:.532,veins:false})
      for(let i=0;i<3;i++)blade(curl.child(.413*m,.021,.023,.234-i*.019,m*(.417+.351*i)),
        {width:.353,veins:false,lobes:2})
    }
    flower(curl.child(0,.646,.072,.181),6)
  }
}
function upper(s,put){
  for(const [x,z,yaw,w] of [[-18.175,0,pi/2,13.61],[-8.16,-6.805,0,20.72],[-8.16,6.805,pi,20.72]]){
    const f=frame(s,x,z,yaw),n=Math.floor(w/1.21),pitch=w/n
    f.box(0,5.736,.04,w,3.119,.114,walnut)
    for(const [y,h,d,c] of [[4.326,.203,.238,cedar],[4.547,.096,.346,oak],[4.617,.023,.329,boxwood],
      [6.818,.175,.184,cedar],[6.941,.081,.203,pear],[7.256,.179,.209,walnut],
      [7.381,.088,.28,oak]])mould(f,y,.081,w,h,d,c)
    for(let j=0;j<n;j++){
      const u=(j+.5-n*.5)*pitch
      f.box(u,5.721,.11,pitch-.095,1.987,.075,dark)
      f.box(u-pitch/2,5.711,.142,.068,2.136,.109,oak)
      if(!z&&abs(u)<2.896||z&&f.point(u,0)[0]>-8.251&&f.point(u,0)[0]<.31)continue
      f.box(u,5.681,.152,pitch-.232,1.736,.027,walnut)
      put(f,'high',u,5.713,.071)
      put(f,'bust'+j%2,u,5.841,.183)
    }
  }
  const f=frame(s,-17.779,0,pi/2)
  // Cap the back of the black marble retrochoir and its stepped centre.
  const crown=frame(s,-18.108,0,pi/2)
  crown.box(0,7.852,0,5.514,.846,.116,walnut)
  for(const [y,w] of [[7.559,5.912],[8.148,5.69],[8.256,5.913]])mould(crown,y,.041,w,.093,.146,oak)
  for(let i=-6;i<=6;i++){
    const u=i*.41
    crown.box(u,7.848,.064,.354,.389,.064,dark)
    knot(carving(crown,{z:.102,colour:boxwood,range:46}),u,7.853,.157,i%2?0:pi/8)
    if(i%2)spire(crown,u,8.286,.089,.516,pear)
  }
  crown.box(0,7.092,.046,1.079,.498,.069,walnut)
  for(const k of sides){
    f.box(.941*k,2.937,.256,.126,3.086,.197,oak)
    spire(f,.917*k,4.083,.397,1.209,pear)
    f.beam(k*1.25,4.418,.4,0,5.922,.4,.099,walnut)
    f.box(k*1.892,5.716,.036,1.618,2.127,.581,walnut)
    panel(f,k===1?4:0,k*1.892,5.674,.433,1.167,1.703)
    for(const [x,y,h] of [[.337,3.833,1.431],[.611,3.956,1.003]])spire(f,k*x,y,.811,h,oak)
    f.box(k*.611,2.404,.117,.409,1.436,.061,cedar)
    put(f,'apostle'+(k===1?0:2),k*.611,2.006,.222,1.366)
    for(let i=0;i<4;i++)f.ball(k*(.144+.208*i),5.821-.266*i,.468,.074,.105,.061,pear)
    f.beam(0,5.814,.538,.943*k,4.511,.538,.062,oak)
  }
  shield(f,{x:0,y:2.51,z:.118,size:.365,colour:boxwood,charge:g=>{
    g.tint(walnut).block(0,-.002,0,.085,.752,.062)
    for(const v of [.186,.036])g.tint(walnut).block(0,v,0,.452,.069,.068)
    for(const k of sides)for(const v of [-.081,-.198])g.oval(k*.187,v,.019,.062,.062,.045,6)
  }})
  f.box(0,4.489,.435,1.848,.189,.904,walnut)
  mould(f,4.448,.792,1.944,.154,.142,pear)
  f.box(0,5.113,.016,.729,1.266,.62,ebony)
  cross(f,0,4.673,.571,1.216,burnished)
  drapedStatue(f,{x:0,y:4.727,z:.56,height:.853,colour:pear,detail:0,range:41,
    hands:[[-.632,1.426,.084],[.621,1.425,.087]],bow:.31,cope:.328})
  f.box(0,1.064,.346,.5,.075,.458,wine)
  f.box(0,1.87,.116,.441,.159,.053,cedar)
  inscription(f,{text:'1478',x:0,y:1.836,z:.15,height:.077,colour:boxwood,range:22})
}

// The engraved drum below the rotating desk represents music making.
// Faceted panels lie tangent to the cylinder between the bronze pilasters.
function singers(f,harp){
  const g=carving(f,{colour:cast,range:30})
  bead(g,0,0,0,.299,.494,.015,cast)
  line(g,[[-.138,.134,.012],[-.097,.19,.02],[0,.227,.021],[.097,.19,.02],[.138,.134,.012]],.011)
  for(const k of sides){
    const z=.036,y=-.175
    posedStatue(f,{x:k*.071,y,z,height:k===1?.328:.351,compression:.375,bed:.003,colour:cast,
      look:-k*.176,range:35,detail:0,yaw:-k*.662,hands:poses[harp?1:2]})
  }
  if(harp){
    line(g,[[0,-.12,.079],[-.076,.119,.079],[.054,.037,.079],[0,-.12,.079]],.011)
    for(let i=-2;i<=2;i++)line(g,[[i*.006,-.097,.076],[i*.016,.063-i*.01,.076]],.002)
  }else{
    line(g,[[0,-.205,.08],[0,-.038,.094]],.008)
    for(const k of sides)line(g,[[0,-.049,.088],[k*.067,-.032,.091]],.013)
  }
}
function foot(f){
  revolve(f,reliefColour(walnut),[[.123,.597],[.172,.619],[.194,.612],[.237,.581],[.269,.6],
    [.311,.545],[.341,.511],[.369,.489],[.903,.489],[.956,.524],[.973,.592],[1.023,.578],
    [1.063,.612],[1.091,.49],[1.177,.358],[1.21,.404],[1.249,.568],[1.309,.611]],
    {steps:48,creases:[1,3,4,7,8,10,13,15],caps:true})
  for(const [y,r,h] of [[.191,.616,.021],[.271,.602,.016],[.343,.529,.034],[.918,.52,.028],
    [1.029,.592,.032],[1.195,.395,.024]]){
    f.cyl(0,y,0,r,r,h,cast,48)
  }
  const music=[[],[]]
  for(let j=0;j<8;j++){
    const a=j*pi/4,m=frame(f,0,0,a),u=frame(f,0,0,a+pi/8)
    m.box(0,.629,.483,.372,.542,.052,patina)
    music[j%2].push({x:.51*sin(a),y:.63,z:.51*cos(a),yaw:a})
    u.box(0,.628,.504,.114,.535,.073,cedar)
    u.cyl(0,.623,.556,.037,.045,.438,cast,8)
    for(const k of sides){
      u.box(0,.629+k*.245,.549,.155,.048,.134,bronze)
      u.cyl(0,.629+k*.208,.557,.063,.063,.038,cast,10)
      u.ball(k*.045,.969,.552,.031,.023,.028,cast)
    }
    for(let i=0;i<4;i++)m.ball(sin((i-1.5)*pi/16)*.582,1.005,cos((i-1.5)*pi/16)*.582,.021,.02,.018,cast)
  }
  for(const [i,poses] of music.entries())repeatRelief(f,poses,g=>singers(g,i))
}

// Open choir book, two convex vellum leaves with illuminated initials,
// rubrics and blackletter. The ruling bends around the stitched gutter.
function folio(f){
  const canvas=document.createElement('canvas')
  canvas.width=1024;canvas.height=768
  const c=canvas.getContext('2d')
  const words=['Domine labia mea','aperies. Et os','meum annuntiabit','laudem tuam.','Deus in adiutorium','meum intende.','Domine ad adiuvandum','me festina.']
  for(let j=0;j<2;j++){
    const x=j*512,grad=c.createLinearGradient(x,0,x+512,0)
    for(const [t,col] of [[0,'#947043'],[.073,'#efd5a1'],[.34,'#ffebb6'],[.77,'#fcdfa8'],[.96,'#e3bd8b'],[1,'#9c6e43']])
      grad.addColorStop(t,col)
    c.fillStyle=grad;c.fillRect(x,0,512,768)
    for(const [r,d,v] of [[28,3,'#8d381d'],[37,4,'#c58b21'],[43,2,'#134a67']]){
      c.strokeStyle=v;c.lineWidth=d;c.strokeRect(x+r,r,512-r*2,768-r*2)
    }
    for(let i=0;i<4;i++){
      const y=118+i*168
      c.fillStyle='#8b2819';c.font='bold italic 26px serif'
      c.fillText(['Ad matutinum','Versus','Responsorium','Oratio'][i],x+59,y-38)
      c.font='bold 42px serif';c.fillStyle='#331c13'
      const t=words[4*j+i]
      c.fillText(i?t:t.slice(1),x+(i?59:128),y+12,i?391:333)
      if(!i){
        c.fillStyle='#9c3026';c.fillRect(x+57,y-30,65,64)
        c.fillStyle='#29475e';c.fillRect(x+62,y-24,55,53)
        c.fillStyle='#ffdd7d';c.font='bold 62px serif';c.fillText(t[0],x+65,y+24)
      }
      c.fillStyle='#b8674c'
      for(let k=0;k<4;k++)c.fillRect(x+60,y+44+k*13,389,2)
    }
  }
  // The two leaves share a manuscript border of stems, leaves and
  // alternating lapis and vermilion lozenges between the fine rulings.
  for(const x of [0,512]){
    for(let i=0;i<4;i++)for(let a=0;a<20;a++){
      const u=x+72+a*19,y=183+i*168
      c.fillStyle=a%2?'#994434':'#244659'
      c.save();c.translate(u,y);c.rotate(a%2?.733:-.733)
      c.beginPath();c.ellipse(0,0,4,9,0,0,2*pi);c.fill();c.restore()
      c.fillStyle='#ce9136';c.fillRect(u-2,y-2,4,4)
    }
    for(const u of [x+18,x+494])for(let j=0;j<44;j++){
      c.fillStyle=j%2?'#27616a':'#872722'
      c.save();c.translate(u,37+j*16);c.rotate(j%2?.6:-.6)
      c.beginPath();c.ellipse(0,0,4,8,0,0,2*pi);c.fill();c.restore()
    }
  }
  const img=new T.CanvasTexture(canvas)
  img.colorSpace=T.SRGBColorSpace;img.anisotropy=4
  const mat=new T.MeshLambertMaterial({map:img,side:T.DoubleSide})
  const book=new T.PlaneGeometry(1,1,48,1)
  const p=book.getAttribute('position')
  for(let j=0;j<p.count;j++){
    const x=p.getX(j),t=p.getY(j)+.5
    const d=.053+.042*sin(pi*2*abs(x))-.024*Math.exp(-abs(x)*58)
    p.setXYZ(j,x*.877,1.453+t*.69+d*.533,.751-t*.437+d*.846)
  }
  book.computeVertexNormals()
  const page=new T.Mesh(book,mat)
  page.receiveShadow=true
  f.add(page)
  const g=carving(f,{colour:dark,range:43,transform:([x,t,d])=>[x,1.453+t*.69+d*.533,.751-t*.437+d*.846]})
  g.block(0,.505,-.047,.928,1.037,.051,.01)
  for(const k of sides){
    const vellum=g.tint(material('paint','#d4b184'))
    const curves=samples(12,t=>[.439*k*t,.053+.042*sin(pi*t)-.024*Math.exp(-t*29)])
    for(const u of [0,1])vellum.skin(curves.map(([x,d])=>[[x,u,0],[x,u,d]]))
    vellum.block(.437*k,.5,0,.008,1,.053)
    for(const t of [.025,.975])g.tint(cast).block(k*.451,t,-.024,.032,.091,.051,.004)
  }
}

// Hernán Ruiz's four-faced facistol. Overall size 370 × 170 × 170 cm,
// Cuadernos de Fábrica, 2024, p. 118. The lower reliefs, taracea and
// upper allegories follow the pre-restoration Guía artística de Sevilla.
function facistol(f){
  f.obstacle(0,0,1.703,1.703)
  foot(f)
  for(const [y,w,h,c] of [[1.274,1.476,.056,cedar],[1.332,1.626,.083,walnut],[1.388,1.699,.046,oak],
    [2.178,.604,.084,walnut],[2.228,.691,.033,cast],[2.269,.719,.046,cedar]])
    f.box(0,y,0,w,h,w,c)
  for(let j=0;j<4;j++){
    const g=frame(f,0,0,j*pi/2)
    const p=carving(g,{colour:cedar,transform:([x,t,d])=>[x,1.402+.768*t+.533*d,.78-.487*t+.846*d]})
    p.slab([[-.78,0],[.78,0],[.293,1],[-.293,1]],-.063,.067,.009)
    g.box(0,1.422,.822,1.675,.046,.054,bronze)
    for(const k of sides){
      for(const [x,d,r,c] of [[0,0,.032,walnut],[.044,.009,.01,boxwood],[.078,.011,.007,boxwood]]){
        line(p.tint(c),[[k*(.78-x),0,d],[k*(.293-x),1,d]],r)
      }
      for(let i=0;i<4;i++)knot(p,k*(.632-.116*i),.099+i*.238,.056,pi/8)
      spire(g,.782*k,1.388,.78,.264,cast)
    }
    if(j===1){
      folio(g)
    }else{
      p.tint(patina).oval(0,.489,0,.257,.421,.021,16)
      p.tint(cast).tube(oval(0,.489,.023,.248,.396),.017,{loop:true})
      for(let i=0;i<12;i++){
        const a=i*pi/6
        p.tint(pear).oval(.304*cos(a),.498+.437*sin(a),.021,.027,.025,.015,6)
      }
      // Lean the low relief onto the actual inclined board.
      const support=new T.Group()
      const local={yaw:0,datum:0,survey:(x,z)=>[x,z],beforeBatch:fn=>g.beforeBatch(fn),add:o=>support.add(o)}
      drapedStatue(local,{x:0,y:-.301,z:.026,height:.583,colour:cast,lady:true,detail:0,
        look:.22,compression:.42,bow:.151,twist:j*.132,hands:poses[j],range:38})
      support.rotation.x=-.565
      support.position.set(0,1.776,.545)
      g.add(support)
    }
    const x=.238,z=.238
    revolve(g,reliefColour(cedar),[[2.286,.067],[2.329,.071],[2.357,.049],[2.391,.061],
      [2.419,.047],[2.807,.038],[2.839,.052],[2.861,.041],[2.888,.069],[2.916,.068]],
      {x,z,steps:10,caps:true})
    for(const y of [2.361,2.404,2.831,2.906])g.cyl(x,y,z,.062,.061,.019,cast,10)
    g.box(0,2.951,.242,.623,.073,.116,walnut)
    g.box(0,2.996,.263,.683,.022,.152,cast)
    mould(g,2.946,.291,.654,.059,.036,pear)
    for(let i=0;i<5;i++)g.ball(.105*(i-2),2.943,.326,.023,.023,.019,cast)
    g.cyl(x,3.033,z,.062,.068,.064,cedar,8)
    drapedStatue(g,{x,y:3.061,z,height:.254,detail:0,colour:cast,yaw:pi/4,range:35,hands:poses[j],folds:4})
  }
  const e=frame(f,0,0,pi/2)
  drapedStatue(e,{x:0,y:2.291,z:0,colour:cast,lady:true,height:.559,look:.188,bow:.17,detail:0,
    hands:[[-.12,1.157,.261],[.217,1.116,.253]]})
  posedStatue(e,{x:.045,y:2.606,z:.086,height:.178,colour:burnished,detail:0,hands:poses[3]})
  revolve(f,reliefColour(cedar),[[2.997,.309],[3.046,.316],[3.069,.282],[3.186,.224],[3.271,.085],
    [3.294,.078],[3.309,.102],[3.338,.073]],{steps:24,caps:true})
  for(let i=0;i<12;i++){
    const g=frame(f,0,0,pi*i/6)
    line(carving(g,{colour:cast}),[[0,3.048,.298],[0,3.181,.233],[0,3.281,.077]],.01)
  }
  cross(e,0,3.29,0,.525,bronze)
  posedStatue(e,{x:0,y:3.354,z:.016,height:.365,colour:cast,detail:0,bow:.451,
    hands:[[-.671,1.437,.033],[.673,1.436,.033]],
    dress({joint,loft}){
      joint(0,1)
      loft([[.488,.161,.157],[.664,.193,.184],[.897,.174,.154],[1.142,.167,.126],[1.334,.206,.134],[1.44,.082,.071]],'white',26)
      for(const k of sides)loft([[.011,.037,.037,.044,.036*k],[.313,.061,.065,0,.069*k],[.56,.071,.069,.036,.066*k]],'white',19)
    }})
}

// Register carvings in the same frame, including the two short returns.
export function silleria(s){
  const batches=new Map()
  function put(f,name,x,y,z,scale=1){
    const [a,b]=f.point(x,z)
    if(!batches.has(name))batches.set(name,[])
    batches.get(name).push({x:a,y,z:b,yaw:f.yaw-s.yaw,scale})
  }
  desks(s,put)
  upper(s,put)
  for(const [name,spots] of batches){
    const i=Number(name.at(-1))
    repeatRelief(s,spots,f=>{
      if(name==='arm')partition(f)
      else if(name==='upper'||name==='rear')canopy(f,name==='rear'?.612:.742)
      else if(name==='high')panelWork(f)
      else if(name.startsWith('knot'))lattice(f,i)
      else if(name.startsWith('apostle'))saint(f,i)
      else if(name.startsWith('scene'))history(f,i)
      else if(name.startsWith('bust'))portraitBust(f,{x:0,y:0,z:.054,scale:.757,
        compression:.5,look:i?.376:-.287,colour:pear,detail:0,range:39,lady:!!i})
      else seat(f,name==='raised')
    })
  }
  const carpet=frame(s,-7.652,0)
  carpet.box(0,.126,0,15.445,.009,2.819,wine)
  for(const k of sides){
    carpet.box(0,.132,k*1.315,15.394,.004,.106,red)
    for(const z of [1.247,1.381])carpet.box(0,.133,k*z,15.411,.005,.013,boxwood)
  }
  facistol(frame(s,-7.679,0))
}
