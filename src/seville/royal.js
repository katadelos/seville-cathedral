import {royalGate} from './royalGate.js'
import {placed} from '../core/placement.js'
import {material,reliefColour} from '../architecture/materials.js'
import {repeatRelief,mouldings} from '../architecture/nearby.js'
import {column} from '../architecture/classical/orders.js'
import {stairs,balustrade} from '../architecture/circulation/stairs.js'
import {drapedStatue,seatedStatue,portraitBust} from '../architecture/ornament/figureRelief.js'
import {carving,flower,swag,rosette} from '../architecture/ornament/relief.js'
import {arms,coronet,inscription} from '../architecture/ornament/sculpture.js'
import {revolve,samples} from '../architecture/geometry/surfaces.js'
import {arch,arc} from './cutwork.js'
import {pi,sides,iron,bronze,gold,gilt,leaf,burnished,tin,dark,walnut,stone,cream,jasper,wine,black,frame,cross,cartouche,crest,candle,altarTable} from './metalwork.js'
import {start,end,tread,riser,count,landing} from './royalSteps.js'

const ivory='#ebd6ae',chalk='#fff1d6',silk='#882830',damask='#af4941'
const buff=material('weatheredAshlar','#d5b68b'),shade=material('ashlar','#967553')
const blue=material('paint','#213857'),silver=material('lead','#e3ddd1')
const tau=pi*2,west=-pi/2
const petals=(f,points,colour)=>repeatRelief(f,points,g=>rosette(g,{colour,petals:7,range:46}))

// Garzón, ca. 1910, figs. 8–9 in Gómez de Terreros, pp. 123–124.
// Paired flights, dark panelled risers, hanging lamps and cloth-covered
// coffers. The kneeling marble effigies belong to a later refitting.
function tribune(s){
  const tiles=[]
  for(const k of sides){
    const f=frame(s,(start+end)*.5,k*3.51,west)
    stairs(f,{width:3.84,run:tread*count,y:.12,count,rise:count*riser,foundation:.119,
      colour:reliefColour('#d4c5ad','marble'),railStyle:'iron',railColour:'#816440',railHeight:.88})
    for(let j=0;j<count;j++){
      const y=.12+(j+.5)*riser,z=tread*(count*.5-j)
      f.box(0,y,z+.005,3.74,.124,.01,walnut)
      for(let i=-7;i<=7;i++){
        f.box(i*.244,y,z+.012,.207,.088,.012,i%2?bronze:jasper)
        f.box(i*.244,y,z+.021,.135,.058,.01,i%2?cream:dark)
      }
    }
    for(const u of [-1.848,1.848])f.obstacle(u,0,.117,end-start)
    // Solid cheeks beneath the two outer walls and platform.
    s.box(65.67,.983,k*7.92,5.1,1.88,4.996,shade)
    s.obstacle(65.67,k*7.92,5.1,4.996)
    const bal=frame(s,start,k*7.8,west)
    balustrade(bal,{path:[[-2.316,landing,0],[2.31,landing,0]],spacing:.28,colour:cream})
    for(let i=-3;i<=3;i++){
      bal.box(i*.624,1,.092,.548,1.294,.042,jasper)
      bal.box(i*.624,1,.126,.439,1.133,.041,buff)
      tiles.push({x:start-.159,z:k*7.8+i*.624,y:1,yaw:west,scale:.387})
    }
  }
  petals(s,tiles,gold)
  const gate=frame(s,start,0,west)
  gate.box(0,1.014,-1.997,3.24,1.818,4,shade)
  gate.obstacle(0,-1.997,3.24,4)
  gate.box(0,.811,.019,2.277,1.339,.057,black)
  arc(gate,0,1.464,.016,2.277,.36,.061,dark,true)
  arch(gate,0,1.463,.125,2.379,.418,.22,cream,true)
  for(let i=-8;i<=8;i++){
    const y=1.47+.33*Math.sqrt(1-(i/9)**2)
    gate.cyl(i*.126,(y+.12)/2,.089,.023,.023,y-.12,iron,7)
    gate.ball(i*.126,1.16,.097,.038,.064,.038,gold)
  }
  for(const y of [.289,1.151,1.367])gate.box(0,y,.107,2.341,.048,.067,bronze)
  gate.box(0,1.927,.036,3.446,.143,.435,cream)
  balustrade(gate,{path:[[-1.52,1.982,0],[1.52,1.982,0]],colour:cream,spacing:.291})
  for(const k of sides)gate.box(k*1.361,.984,.151,.363,1.77,.382,cream)
  for(const k of sides)s.obstacle(69.56,k*7.385,4.772,4.062)
  royalPavement(s)
}

// The small lozenges, coloured borders and cut corners share one bed.
// By sharing edges, the bronze fillets stay flush at grazing angles.
function royalPavement(s){
  const draw=mouldings(s,90)
  const cut=colour=>reliefColour(colour,'marble')
  const reds=['#844533','#854e3b','#955a49','#784235'].map(cut)
  const white=['#e0d1b7','#eadcc5','#e8d8bb','#e0cfb1'].map(cut)
  const ochre=cut('#c69b57'),dark=cut('#372e29'),green=cut('#435345')
  const radial=(x,z,r,d,y,angle=0)=>{
    const profile=[[-r+d,-r],[-r,-r+d],[-r,r-d],[-r+d,r],[r-d,r],[r,r-d],[r,-r+d],[r-d,-r]]
    return profile.map(([u,v])=>[x+u*Math.cos(angle)-v*Math.sin(angle),y,z+v*Math.cos(angle)+u*Math.sin(angle)])
  }
  function course(a,b,c){
    for(let i=0;i<8;i++){
      const j=(i+1)%8
      draw(c,a[i],a[j],b[j],b[i])
    }
  }
  function close(ring,c){
    for(let i=1;i<7;i++)draw(c,ring[0],ring[i],ring[i+1])
  }
  s.box(60.722,.12,0,4.954,.018,17.548,material('marble','#5e5040'))
  for(let i=-2;i<=2;i++)for(let j=-9;j<=9;j++){
    const x=60.72+i*.952,z=.917*j,light=(i+j)%2!==0,key=(2*i+3*j+48)%4
    const shape=(r,notch,y=.136,a=0)=>radial(x,z,r,notch,y,a)
    const square=shape(.453,.083,.132)
    const bevel=shape(.448,.081),lip=shape(.417,.067),band=shape(.398,.061)
    const centre=shape(.188,.043,.136,pi/4)
    course(square,bevel,dark)
    course(bevel,lip,light?white[key]:reds[key])
    course(lip,band,light?green:ochre)
    course(band,centre,light?white[key]:reds[key])
    const dot=shape(.153,.03,.136,pi/4)
    course(centre,dot,light?ochre:dark)
    close(dot,light?green:white[(key+2)%4])
    if(i<2&&j<9){
      close(radial(x+.476,z+.4585,.063,.016,.136,pi/4),ochre)
    }
  }
  // Split each strip of the raised floor across the width of the apse,
  // cutting the last slabs against the curve behind the shrine.
  const depth=.565
  for(let i=0;i<15;i++){
    const a=end+i*depth,b=a+depth
    const w=x=>Math.sqrt(10.45**2-(x-65.5)**2)
    s.box((a+b)/2,(landing-.009)/2,0,depth,landing-.009,2*w((a+b)/2),buff)
    const n=Math.ceil(Math.max(w(a),w(b))/.736)
    for(let j=-n;j<n;j++){
      const z1=.736*j+.003,z2=.736*(j+1)-.003
      const edge=(x,z)=>[x,landing,Math.max(-w(x),Math.min(z,w(x)))]
      if(z1>=w(a)||z2<=-w(a))continue
      const c=Math.abs(j+.5)===5.5?reds[(i+2)%4]:white[(i*3+j+20)%4]
      draw(c,edge(a+.003,z1),edge(a+.003,z2),edge(b-.003,z2),edge(b-.003,z1))
    }
  }
}

function lamp(f,x,y,z,anchor){
  const metal=reliefColour(tin)
  revolve(f,metal,[[y,.039],[y+.145,.095],[y+.234,.121],[y+.44,.431],[y+.548,.47],
    [y+.569,.539],[y+.643,.542],[y+.731,.319],[y+.765,.325]],{x,z,steps:16,caps:true})
  f.cyl(x,y+.849,z,.112,.084,.221,wine)
  for(let i=0;i<3;i++){
    const a=i*2*pi/3,u=x+.54*Math.cos(a),v=z+.54*Math.sin(a)
    f.beam(u,y+.575,v,x,y+2.498,z,.026,tin)
    f.ball(u,y+.59,v,.07,.07,.07,gold)
  }
  f.cyl(x,y+2.41,z,.065,.285,.164,tin)
  f.beam(x,y+2.41,z,x,anchor,z,.019,bronze)
}

// The paired niches held the coffers of Alfonso X and Beatriz de Suabia.
// Curtains part at the royal cushion, with a scalloped valance above it.
function tomb(f,queen){
  f.box(0,4.578,-.15,4.852,8.932,.341,buff)
  f.box(0,3.331,.051,3.61,6.397,.17,walnut)
  arc(f,0,6.481,.062,3.65,1.852,.162,shade,true)
  for(const [w,d,z,c] of [[4.31,.397,.195,stone],[4.063,.559,.277,cream],[3.79,.337,.243,gold]]){
    arch(f,0,6.481,z,w,w/2,d,c,true)
    for(const k of sides)f.box(k*w/2,3.29,z,.132,6.43,d,c)
  }
  const g=carving(f,{colour:silk,range:42})
  g.skin(samples(12,t=>samples(62,u=>[(u-.5)*3.579,1.33+t*5.398,.211+.066*Math.cos(u*tau*12)])))
  for(const k of sides){
    const cloth=(t,u)=>[k*(1.396-.647*t*t+.164*Math.sin(pi*t)+(u-.5)*(.457+1.561*t*t)),
      1.281+t*5.169,.658+.148*Math.cos(7*pi*u)+.157*t]
    g.tint(damask).skin(samples(24,t=>samples(38,u=>cloth(t,u))))
    g.tint(gold).tube(samples(27,t=>cloth(t,0)),.037)
    const x=k*1.415
    f.cyl(x,2.592,.641,.243,.251,.167,gold,16)
    f.cyl(x,2.233,.931,.036,.12,.398,gilt,9,pi)
    f.box(k*2.379,5.934,.213,.514,11.621,.531,stone)
    f.box(k*2.379,5.934,.47,.321,10.396,.117,cream)
    for(const y of [.724,3.188,6.439,8.633,11.477])f.box(k*2.379,y,.293,.725,.24,.698,cream)
    for(let j=0;j<8;j++)rosette(f,{x:k*2.379,y:1.447+1.235*j,z:.545,size:.279,colour:ivory,range:26})
  }
  swag(f,{x:0,y:6.795,z:1.013,width:3.48,drop:.592,length:.579,colour:silk,range:56})
  f.box(0,6.889,.572,3.68,.209,1.148,gold)
  arms(f,{x:0,y:7.499,z:.397,size:1.016,colour:ivory,range:40})
  f.box(0,.581,.963,3.987,.943,1.969,stone)
  f.box(0,1.079,.989,4.061,.162,2.116,cream)
  f.box(0,1.672,1.112,3.052,1.043,1.34,wine)
  f.box(0,2.226,1.112,3.187,.125,1.396,silk)
  f.obstacle(0,.997,4.075,2.08)
  for(const y of [1.278,2.104,2.237])f.box(0,y,1.829,3.167,.044,.09,gold)
  for(let i=-4;i<=4;i++){
    cartouche(f,i*.333,1.704,1.803,.135,.299,gold)
    flower(g.tint(gilt).child(i*.333,1.714,1.837,.206),5)
  }
  inscription(f,{text:queen?'BEATRIZ DE SUABIA':'ALFONSO X',height:.176,x:0,y:.47,z:1.97,colour:bronze})
  f.ball(.83,2.345,1.148,.514,.154,.51,damask)
  f.cyl(.83,2.548,1.148,.302,.254,.194,gold,20)
  for(let j=0;j<8;j++){
    const a=j*pi/4
    f.ball(.83+.293*Math.cos(a),2.709,1.148+.293*Math.sin(a),.056,.11,.058,gilt)
  }
  portraitBust(f,{x:0,y:9.926,z:.574,scale:1.514,colour:ivory,range:36})
}

function reliquary(f){
  for(let j=0;j<4;j++)f.box(0,landing+.079+j*.146,2.2,9.51-j*.587,.159,4.644-j*.549,cream)
  const base=landing+.588
  altarTable(f,base,2.981,6.117)
  f.box(0,base+.818,1.344,6.82,1.608,1.962,jasper)
  for(const y of [base+.19,base+1.333,base+1.602])f.box(0,y,1.433,7.136,.091,2.143,gold)
  const g=placed(f,0,2.244,0,base+1.52)
  g.box(0,.651,0,4.041,1.213,1.432,tin)
  for(const y of [.074,.217,1.153,1.271]){
    g.box(0,y,0,4.248,.093,1.56,y<.2||y>1.25?silver:gold)
    for(let i=-18;i<=18;i++)g.ball(i*.112,y,.792,.043,.044,.042,gilt)
  }
  for(let i=-3;i<=3;i++){
    const x=i*.569
    g.box(x,.692,.741,.486,.811,.085,bronze)
    g.box(x,.692,.795,.411,.742,.032,tin)
    cartouche(g,x,.691,.826,.193,.274,silver)
    rosette(g,{x,y:.692,z:.823,size:.262,colour:gold,range:28})
    crest(g,x,1.284,.51,.257,gold)
  }
  for(let i=0;i<8;i++){
    const x=(i-3.5)*.569
    g.cyl(x,.682,.799,.042,.069,.886,gilt,10)
    g.ball(x,1.389,.621,.091,.143,.093,silver)
    g.cyl(x,1.567,.623,.01,.067,.219,gilt,9)
  }
  for(const k of sides){
    const j=frame(g,k*2.113,0,k*pi/2)
    j.box(0,.639,0,1.442,1.094,.109,tin)
    arms(j,{x:0,y:.673,z:.089,size:.73,colour:gilt,range:32})
    for(let i=0;i<5;i++)candle(f,k*(2.335+.301*i),base+1.687,1.991,1.79+.316*i)
    for(let i=0;i<3;i++)lamp(f,k*(2.972+1.148*i),6.516+.32*i,5.231-.532*i,19.09)
  }
  f.obstacle(0,2.194,9.411,4.779)
}

function virgin(f){
  const g=carving(f,{colour:gilt,range:48})
  for(let i=0;i<46;i++){
    const a=i*tau/46,r=i%2?1.514:1.674
    const point=t=>[Math.sin(a)*t,7.718+Math.cos(a)*t,.761]
    g.tube([point(1),point(r)],.053,{scale:t=>1-t*.94,steps:5})
    if(i%2)flower(g.child(...point(r),.104),5)
  }
  cartouche(f,0,7.718,.78,1.187,1.187,gilt)
  f.box(0,6.183,1.01,2.618,.452,1.123,silver)
  const face={skin:'#e3a270',hair:'#64371d',white:chalk}
  seatedStatue(f,{x:0,y:6.698,z:1.05,height:2.119,lady:true,colour:cream,palette:face,
    hands:[[-.29,.88,.56],[.264,1.173,.607]],look:-.09,bow:.142,detail:0})
  // Brocade mantle descends in a fan from the shoulders. Follow the
  // folds with two gold borders and small floral sprigs.
  const cloth=(t,u)=>[(u-.5)*(2.668-t*1.847),5.764+1.683*t+.286*(u-.5)**2,
    2.043-.791*t-.119*Math.cos(u*8*pi)*(1-.75*t)-.392*(u-.5)**2]
  g.tint('#f4e8cd').skin(samples(21,t=>samples(72,u=>cloth(t,u))))
  for(let j=0;j<2;j++){
    for(const u of [.014+.028*j,.986-.028*j])g.tube(samples(24,t=>cloth(t,u)),.019)
    g.tube(samples(80,u=>cloth(.032+.033*j,u)),.021)
  }
  for(let j=1;j<6;j++)for(let i=1;i<7;i++)
    flower(g.child(...cloth(j*.152,i/7+.031*(j%2)),.081),5)
  drapedStatue(f,{x:.126,y:6.748,z:1.821,colour:chalk,height:.774,bow:.118,palette:face,
    hands:[[-.36,1.35,.11],[.377,1.17,.184]],detail:0})
  coronet(g.child(0,7.748,1.197,.816))
  coronet(g.child(.119,7.48,1.937,.419))
  for(const k of sides){
    f.cyl(k*1.524,7.21,1.281,.086,.103,4.238,silver,12)
    for(let j=0;j<11;j++)f.cyl(k*1.524,5.34+j*.374,1.281,.138,.103,.118,gold,10)
  }
  for(const [y,w,c] of [[9.253,3.674,gold],[9.461,3.886,silver],[9.604,4.021,gilt]])f.box(0,y,.913,w,.166,1.621,c)
  for(let j=-3;j<=3;j++)swag(f,{x:j*.503,y:9.248,z:1.698,width:.495,drop:.133,length:.109,colour:gold,range:38})
  arms(f,{x:0,y:10.132,z:1.156,size:1.128,colour:gilt,range:54})
}

function shrine(s){
  const f=frame(s,74.33,0,west),court=[]
  f.box(0,7.087,-.154,8.645,11.511,.613,stone)
  f.box(0,7.292,.142,3.84,4.904,.31,blue)
  for(const y of [3.473,4.782,9.464,13.255]){
    for(const [d,h,v,c] of [[.818,.19,-.17,bronze],[.967,.144,0,leaf],[1.131,.105,.119,cream]])
      f.box(0,y+v,.283,8.926,h,d,c)
    for(let j=-14;j<=14;j++)f.box(j*.291,y-.107,.807,.143,.122,.133,burnished)
  }
  for(const k of sides){
    for(const x of [1.975,4.053])for(const [lo,h] of [[4.91,4.295],[9.596,3.461]]){
      column(f,{x:x*k,y:lo,z:.642,radius:.199,height:h,order:'corinthian',colour:jasper,trim:leaf})
    }
    for(const y of [5.367,9.894]){
      const x=k*3.021,h=y>9?2.37:2.955
      f.box(x,y+1.071,.329,1.562,2.331,.172,shade)
      arc(f,x,y+h-.541,.329,1.562,.766,.155,shade,true)
      arch(f,x,y+h-.541,.474,1.628,.793,.265,leaf,true)
      court.push({x,y,z:.754,yaw:-k*.21,scale:h/1.73})
      f.cyl(x,y-.125,.724,.682,.446,.26,burnished,10)
    }
  }
  repeatRelief(f,court,g=>drapedStatue(g,{x:0,y:0,z:0,height:1.73,bow:.104,colour:ivory,detail:0}))
  for(const k of sides)f.beam(0,14.903,.477,k*4.519,13.391,.477,.263,cream)
  for(let i=-2;i<=2;i++)portraitBust(f,{x:i*.601,y:11.733-Math.abs(i)*.27,z:.561,scale:1.522,colour:ivory,yaw:-i*.285})
  inscription(f,{x:0,y:12.388,z:.422,text:'PER ME REGES REGNANT',height:.198,colour:bronze,range:55})
  cartouche(f,0,14.03,.262,.61,.61,leaf)
  rosette(f,{x:0,y:14.031,z:.271,size:.916,colour:ivory,range:55})
  cross(f,0,14.924,.495,1.946,leaf)
  virgin(f)
  reliquary(f)
}

function conch(s){
  // Only the eastern segment is visible from the altar. End the coffers
  // at the arch of the high crossing, leaving the lantern unobstructed.
  const bosses=[],figures=[]
  const point=(t,v)=>[65.5+10.33*Math.sin(t)*Math.cos(v),
    18.69+5.454*Math.sin(v),10.33*Math.cos(t)*Math.cos(v)]
  for(let i=0;i<18;i++){
    const a=(i+3)*pi/24,b=a+pi/24
    const limit=t=>Math.acos(Math.min(1,5.23/(10.33*Math.sin(t))))
    const p=(u,v)=>point(a+u*(b-a),v*limit(a+u*(b-a)))
    for(let j=0;j<6;j++){
      const u=j/6,v=(j+1)/6
      if(p(.5,u)[0]<70.716)continue
      s.beam(...p(0,u),...p(1,u),.116,cream)
      s.beam(...p(0,u),...p(0,v),.107,stone)
      if(limit(a)>.62)bosses.push({x:p(.5,v-.083)[0],y:p(.5,v-.083)[1],z:p(.5,v-.083)[2],
        yaw:a-pi,roll:-1,scale:.34})
    }
  }
  petals(s,bosses,gilt)
  for(const k of sides){
    const side=frame(s,64.3,8.96*k,k===1?pi:0)
    for(const y of [11.957,12.235,18.449,23.782]){
      side.box(0,y,-.178,12.47,.268,.645,cream)
      side.box(0,y-.18,-.036,12.47,.091,.424,bronze)
    }
    arch(side,0,12.18,-.117,11.415,6.014,.531,stone,true)
    arch(side,0,12.18,.069,10.887,5.756,.357,cream,true)
    for(const t of [.245,.774,1.219]){
      const a=k>0?t:pi-t
      const x=65.5+Math.sin(a)*10.052,z=Math.cos(a)*10.052
      const g=frame(s,x,z,a+pi)
      g.box(0,8.241,0,3.32,11.608,.418,buff)
      g.box(0,8.511,.253,2.509,6.81,.244,shade)
      arc(g,0,11.91,.254,2.51,1.25,.235,shade,true)
      arch(g,0,11.91,.467,2.612,1.377,.339,cream,true)
      for(const j of sides)column(g,{x:j*1.52,y:2.061,z:.34,radius:.217,height:9.891,
        order:'corinthian',colour:stone,trim:ivory})
      for(const y of [2.34,5.013,9.868,13.687,17.98])g.box(0,y,.258,3.52,.227,.939,cream)
      for(const y of [5.135,10])figures.push({x:x-Math.sin(a)*.753,y,z:z-Math.cos(a)*.753,
        yaw:a+pi,scale:y===10?1.526:1.909})
      swag(g,{x:0,y:15.891,z:.181,width:2.99,colour:ivory,range:65})
      portraitBust(g,{x:0,y:16.303,z:.26,scale:2.305,colour:ivory})
    }
  }
  repeatRelief(s,figures,g=>drapedStatue(g,{x:0,y:0,z:0,height:1.729,colour:cream,bow:.09,detail:0}))
  const drum=frame(s,64.69,0)
  for(let i=0;i<32;i++){
    const f=frame(drum,0,0,i*pi/16)
    for(const y of [23.859,24.16,24.89])f.box(0,y,6.109,1.235,.176,.311,cream)
    f.box(0,24.584,6.18,1.234,.617,.214,buff)
    f.ball(0,24.552,6.031,.121,.142,.126,gold)
  }
}
export function royalChapel(s){
  royalGate(frame(s,58,0,west))
  tribune(s)
  shrine(s)
  conch(s)
  for(const k of sides)tomb(frame(s,61.43,10.147*k,k>0?pi:0),k===1)
}
