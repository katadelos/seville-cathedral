import {reliefColour} from '../architecture/materials.js'
import {repeatRelief} from '../architecture/nearby.js'
import {narrative} from './retablo.js'
import {inscription} from '../architecture/ornament/sculpture.js'
import {drapedStatue,posedStatue,portraitBust} from '../architecture/ornament/figureRelief.js'
import {blade,carving,flower} from '../architecture/ornament/relief.js'
import {revolve,samples} from '../architecture/geometry/surfaces.js'
import {arch,arc} from './cutwork.js'
import {pi,sides,iron,tin,bronze,gold,gilt,leaf,burnished,dark,walnut,oak,stone,cream,jasper,
  wine,azure,frame,cross,cartouche,crest,candle,altarTable,grille,processionalScreen,niche} from './metalwork.js'

// Dancart's seven streets and four storeys plus the banco, with two
// later returns (Cabildo, La Catedral Gótica, Retablo Mayor).
function retablo(f){
  const shop=narrative(f),pitch=1.948,step=3.97
  function street(g,n,offset,angle){
    const x0=-n*pitch/2
    const station=x=>[offset+x*Math.cos(angle),(n===1?1.04:0)-x*Math.sin(angle)]
    g.box(0,10.64,-.23,n*pitch,21.04,.57,bronze)
    for(let j=0;j<=n;j++){
      const x=x0+j*pitch
      for(const k of sides){
        g.cyl(x+k*.079,11,.27,.077,.097,18.7,k===1?leaf:burnished,8)
        g.cyl(x+k*.079,20.78,.27,.001,.125,1.21,burnished,8)
      }
      g.box(x,11,.191,.365,18.83,.265,leaf)
      for(let i=0;i<10;i++){
        const y=i*1.827+2.01
        const [u,v]=station(x),add=shop.at(u,y,v,angle)
        add('framing')
        add('saint',0,.293,.524,.531,(i%2?.38:-.34))
      }
    }
    for(let i=0;i<=4;i++){
      const y=n===1?.93+3.78*i:4.1+step*i
      g.box(0,y,.17,n*pitch,.39,.625,leaf)
      g.box(0,y+.17,.25,n*pitch,.078,.648,burnished)
      g.box(0,y-.164,.2,n*pitch,.072,.604,bronze)
    }
    for(let j=0;j<n;j++)for(let i=0;i<(n===1?5:4);i++){
      const x=x0+(j+.5)*pitch,y=n===1?1.12+i*3.78:4.28+step*i
      g.box(x,y+1.695,.094,1.704,3.6,.088,(i+j)%3?leaf:oak)
      const v1=y+1.899
      for(const k of sides){
        const u=x+.399*k
        g.box(u,v1-.752,.157,.721,1.582,.102,bronze)
        arc(g,u,v1,.157,.716,.713,.102,bronze)
        arch(g,u,v1,.217,.739,.756,.082,burnished)
        g.box(u+.319*k,v1-.758,.19,.052,1.546,.122,leaf)
        if((i+j)%2===1){
          g.cyl(u,y+1.031,.391,.042,.051,1.725,leaf,7)
          g.cyl(u,v1-.124,.391,.104,.061,.18,burnished,7)
        }
      }
      const [u,v]=station(x)
      shop.scene(u,y,v,angle,i,j,n,offset)
    }
  }
  street(f,7,0,0)
  for(const k of sides)street(frame(f,k*6.795,1.04,-k*pi/2),1,k*6.795,-k*pi/2)
  for(let i=-3;i<=3;i++){
    f.box(i*pitch,3.05,.197,1.55,1.71,.235,leaf)
    f.box(i*pitch,3.05,.34,1.34,1.49,.112,i?wine:azure)
    const add=shop.at(i*pitch,2.244,0,0)
    if(i){
      add('saint',-.316,0,.507,.869,.398)
      add(i%2?'scribe':'elder',.326,0,.576,.888,-.496)
    }else{
      add('queen',0,-.071,.523,.968)
      add('angel',-.499,0,.621,.474,.523)
      add('angel',.499,0,.621,.474,-.523)
    }
    add('frieze',0,-.204)
  }
  for(let i=-5;i<=5;i++)
    shop.at(i*1.242,21.12,1,0)(i%2?'saint':'elder',0,0,0,.942,-i*.149)
  shop.finish()
  const rosettes=[]
  // Projecting soffit of octagonal coffers and Calvary.
  f.box(0,20.64,1.41,14.52,.95,3.96,leaf)
  for(let i=-6;i<=6;i++)for(let j=0;j<3;j++){
    f.cyl(i*1.074,20.086,.64+j*1.07,.503,.449,.18,bronze,8)
    f.cyl(i*1.074,19.947,.64+j*1.07,.322,.38,.122,burnished,8)
    rosettes.push({x:i*1.074,y:19.896,z:.64+j*1.07})
  }
  repeatRelief(f,rosettes,f=>flower(carving(f,{colour:leaf,range:52,ceiling:true,size:.639}),8))
  cross(f,0,21.04,1.72,7.4,dark)
  for(const k of sides)drapedStatue(f,{x:k*1.91,y:21.12,z:1.65,yaw:-k*.45,height:2.72,colour:oak})
  posedStatue(f,{x:0,y:23.42,z:1.99,height:3.77,colour:'#bc8b69',bow:.45,
    hands:[[-.86,1.25,0],[.86,1.25,0]],dress({loft,joint}){
      joint(0,1)
      loft([[.719,.127,.124],[.946,.145,.109],[1.071,.12,.092],[1.245,.178,.12],
        [1.33,.204,.136],[1.407,.157,.098],[1.47,.048,.055]],'white',24)
      for(const k of sides)loft([[0,.047,.075,.131],[.09,.039,.06,.017,.018*k],
        [.27,.063,.076,0,.065*k],[.476,.061,.079,.069,.071*k],
        [.734,.086,.087,0,.092*k]],'white',16)
    }})
  f.box(0,27.48,1.998,1.14,.421,.154,cream)
  inscription(f,{x:0,y:27.359,z:2.084,text:'INRI',height:.269,colour:dark})
  f.cyl(0,25.05,1.97,.39,.486,.59,cream,10)
}

function frontal(f){
  altarTable(f,1.19,0,8.21)
  const lozenges=[],flowers=[]
  for(let i=-3;i<=3;i++){
    const x=i*1.048
    if(i)lozenges.push({x,y:1.693,z:.641})
    for(const k of sides)flowers.push({x:x+k*.454,y:1.67,z:.612})
  }
  repeatRelief(f,lozenges,f=>{
    const g=carving(f,{colour:burnished,range:35})
    for(const k of sides){
      const vein=samples(20,t=>[k*(.179*t+.203*Math.sin(2*pi*t)),.207*Math.cos(2*pi*t),.006])
      g.tube(vein,.014,{steps:4})
      for(let j=0;j<4;j++){
        const [x,y,z]=vein[j*2+2]
        blade(g.child(x,y,z,.107,-k*(j+.5)*.523),{width:.799,lobes:2,veins:false})
      }
    }
    flower(g.child(0,0,.013,.234),7)
  })
  repeatRelief(f,flowers,f=>{
    const g=carving(f,{colour:leaf,range:35})
    g.slab([[0,-.27],[.069,0],[0,.27],[-.069,0]],0,.027,.012)
    for(let j=-1;j<=1;j++)g.tint(burnished).oval(0,j*.092,.022,.034,.036,.033)
  })
  inscription(f,{x:0,y:1.593,z:.651,height:.198,text:'IHS',colour:burnished})
  for(const k of sides)f.box(0,1.68+k*.291,.605,7.41,.031,.055,burnished)
  // Chased silver shrine, with a fleuron at the crown and an engraved door.
  const g=carving(f,{x:0,y:2.263,z:.117,colour:tin})
  g.block(0,.248,-.273,.84,.532,.514,.044)
  g.block(0,.051,-.325,1.017,.101,.617,.025)
  g.tint(bronze).block(0,.248,.232,.442,.389,.039,.017)
  g.tint(gilt).block(0,.248,.266,.371,.343,.019,.009)
  flower(g.child(0,.263,.292,.263),8)
  for(const k of sides){
    g.tube([[k*.523,.487,.247],[0,.699,.245]],.043)
    g.tint(gilt).tube([[k*.317,.036,.274],[k*.317,.459,.274]],.034)
    blade(g.child(k*.431,.088,.245,.308,-k*.083),{width:.388,curl:.11})
  }
  g.tint(gold).slab([[-.472,.474],[0,.672],[.472,.474]],-.226,.477,.023)
}

function pulpit(f){
  revolve(f,reliefColour(bronze),[[.12,.704],[.283,.704],[.416,.49],[.56,.46],[.69,.304],
    [1.382,.242],[1.59,.344],[1.67,.479],[1.775,.496],[2.132,1.029],[2.321,1.061],
    [2.372,.935],[3.193,.935],[3.272,1.026],[3.369,1.052]],{steps:8,faceted:true,caps:true})
  for(const y of [.448,.719,1.664,2.271,3.34]){
    const r=y<1.7?.513:1.089
    f.cyl(0,y,0,r,r,.066,gold,8)
  }
  const faces=[]
  for(let i=0;i<8;i++){
    const yaw=(i+.5)*pi/4,g=frame(f,0,0,yaw)
    faces.push({yaw})
    g.box(0,2.777,.882,.643,.741,.065,iron)
    cartouche(g,0,2.777,.923,.243,.324,gold)
    g.ball(0,2.777,.938,.144,.211,.063,bronze)
    g.cyl(.351,2.761,.883,.027,.033,.898,gilt,8)
    g.beam(.316,2.157,.943,.187,1.74,.46,.049,gold)
  }
  repeatRelief(f,faces,f=>{
    portraitBust(f,{x:0,y:2.935,z:1.005,colour:gilt,scale:.677,look:.331,detail:0,range:36})
    const g=carving(f,{colour:gold,y:2.777,z:.937,range:36})
    for(const k of sides){
      for(const l of sides)blade(g.child(k*.319,.154*l,.019,.205,k*l*.393+(l===1?0:pi)),{width:.622})
      for(let j=-3;j<=3;j++){
        const t=pi*j/9
        g.oval(.259*k*Math.cos(t),.339*Math.sin(t),.019,.028,.028,.029,7)
      }
    }
    for(const y of [-.45,.465])flower(g.child(0,y,.033,.186),6)
    const leaf=carving(f,{colour:gilt,range:36,transform:([u,v,d])=>[u,1.793+v,.513+v*1.325+d]})
    for(const k of [-1,0,1])blade(leaf.child(k*.066,0,0,.33,-.44*k),{width:.58,curl:.152})
  })
  f.obstacle(0,0,1.469,1.469)
}

function pendant(f,incense){
  const c=incense?tin:gold,dy=incense?0:.67
  const turn=(profile,finish=c)=>revolve(f,reliefColour(finish),
    profile.map(([y,r])=>[y+dy,r]),{steps:32,caps:true})
  turn([[3.164,.022],[3.222,.081],[3.247,.041],[3.286,.127],[3.35,.219],
    [3.482,.276],[3.511,.267],[3.53,.29],[3.56,.287],[3.581,.216]])
  turn([[3.507,.27],[3.524,.303],[3.542,.293]],gilt)
  turn([[3.799,.102],[3.819,.123],[3.856,.092],[3.886,.071]])
  turn([[5.042,.018],[5.092,.099],[5.151,.073],[5.2,.018]])
  if(incense){
    f.ball(0,3.58,0,.193,.047,.193,{gas:'#ff7029',burner:3})
    f.cyl(0,20.55,0,.013,.013,30.86,bronze)
  }else{
    f.ball(0,4.331,0,.197,.206,.197,{gas:'#ff4121',burner:3})
    f.box(.54,5.85,0,1.16,.055,.055,bronze)
    f.beam(.04,5.85,0,1.05,6.24,0,.036,gold)
  }
  const links=[]
  for(let i=0;i<12;i++){
    const a=i*pi/6,u=Math.cos(a),v=Math.sin(a)
    const p=(r,y)=>[u*r,y+dy,v*r]
    f.ball(...p(.274,3.49),.018,.021,.018,gilt)
    f.beam(...p(.137,3.289),...p(.269,3.471),.018,gilt)
    f.beam(...p(.249,3.565),...p(.209,3.715),.022,c)
    f.beam(...p(.209,3.715),...p(.099,3.824),.021,gilt)
    if(i%4)continue
    f.beam(...p(.279,3.517),...p(.061,5.118),.009,bronze)
    for(let j=0;j<40;j++){
      const [x,y,z]=p(.279-.218*j/39,3.517+1.601*j/39)
      links.push({x,y,z,yaw:-a+j*pi/2})
    }
  }
  repeatRelief(f,links,g=>{
    const chain=carving(g,{colour:c,range:36})
    chain.tube(samples(10,t=>[.012*Math.cos(t*2*pi),.026*Math.sin(t*2*pi),0],true),.004,{steps:4,loop:true})
  })
}

export function sanctuary(s){
  processionalScreen(frame(s,19,0,-pi/2),true)
  for(const k of sides){
    pendant(frame(s,27.75,k*4.36),true)
    pendant(frame(s,17.95,k*4.564),false)
    pulpit(frame(s,16.644,k*7.021))
    s.box(17.871,2.242,k*6.883,2.431,.226,1.124,bronze)
    s.box(17.871,3.325,k*6.37,2.456,.12,.117,gold)
    for(let i=0;i<9;i++){
      const x=17.124+i*.208
      s.cyl(x,2.806,k*6.37,.037,.051,.975,bronze,7)
      s.ball(x,2.618,k*6.37,.067,.107,.066,gold)
    }
    s.obstacle(29.681,k*7.175,21.83,.48)
    const outer=frame(s,25,8.415*k,k===1?0:pi)
    grille(outer,9.711,7.935)
    const wall=frame(s,36.151,k*7.497,k===1?0:pi)
    wall.box(0,8.18,0,11.006,16.12,1.016,stone)
    wall.obstacle(0,0,11.006,1.016)
    for(const y of [1.23,7.6,9.12,15.34,16.12])
      wall.box(0,y,0,11.28,.23,1.665,cream)
    for(const t of sides){
      const g=frame(wall,0,0,t===1?0:pi),statues=[]
      for(let n=-2;n<=2;n++){
        const x=n*1.992
        for(const y of [4.13,12.412]){
          niche(g,x,y,.599,1.638,4.283,t===1?jasper:walnut)
          g.cyl(x,y+.947,.811,.634,.634,.1,gold,22,0,pi/2)
          g.cyl(x,y-1.586,.966,.713,.467,.277,cream,8)
          statues.push({x,y:y-1.47,z:.969,yaw:-n*.132})
          crest(g,x,y+2.239,.798,.897,t===1?cream:gold)
        }
      }
      repeatRelief(g,statues,g=>posedStatue(g,{x:0,y:0,z:0,height:2.7,colour:t===1?stone:gilt,detail:0}))
    }
  }
  for(const k of sides)for(let i=0;i<4;i++)
    candle(s,30.111+2.024*i,1.19,5.06*k,2.15+i*.286)
  s.box(41.225,10.356,0,1.816,20.5,14.678,stone)
  s.obstacle(41.225,0,1.816,14.678)
  for(let i=0;i<6;i++){
    const l=20.567-i*.4
    s.box(40.117-l/2,.209+i*.178,0,l,.178,13.979,i%2?cream:stone)
    s.box(19.739+i*.4,.298+i*.178,0,.422,.011,3.637,wine)
    s.box(19.541+i*.4,.209+i*.178,0,.027,.178,3.637,wine)
  }
  s.box(26.789,1.193,0,9.785,.009,3.637,wine)
  frontal(frame(s,31.98,0,-pi/2))
  s.obstacle(31.98,0,1.261,8.217)
  s.obstacle(38.599,0,2.698,14.064)
  for(const k of sides)for(let i=0;i<4;i++)s.obstacle(30.111+2.024*i,5.06*k,.298,.298)
  retablo(frame(s,39.429,0,-pi/2))
  const reverse=frame(s,42.131,0,pi/2)
  const tracery=[]
  for(let i=-2;i<=2;i++){
    const x=i*2.664
    niche(reverse,x,5.134,.033,2.446,7.451,jasper)
    niche(reverse,x,5.134,.195,2.067,6.984,stone)
    cartouche(reverse,x,4.778,.45,.948,2.866,cream)
    crest(reverse,x,8.146,.386,.931,gold)
    tracery.push({x,y:2.957,z:.727,yaw:i*.179})
    reverse.cyl(x,2.708,.543,.663,.422,.518,cream,8)
    for(let j=0;j<4;j++)cartouche(reverse,x,10.22+j*1.529,.251,.568,.643,cream)
    for(const k of sides){
      reverse.cyl(x+k*1.125,9.75,.265,.164,.208,17.174,cream)
      reverse.beam(x+k*1.192,14.99,.243,x,17.86,.243,.185,cream)
    }
  }
  repeatRelief(reverse,tracery,g=>posedStatue(g,{x:0,y:0,z:0,height:3.81,colour:stone,bow:.239}))
  altarTable(reverse,.12,.989,5.15)
  reverse.obstacle(0,1.039,5.31,1.258)
}
