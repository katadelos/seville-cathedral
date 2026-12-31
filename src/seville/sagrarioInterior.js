import {benches} from './pews.js'
import {parishPaving} from './inlay.js'
import {carvers} from './chapelCarving.js'
import {panel} from './chapelPanels.js'
import {pi,sides,bronze,gold,gilt,leaf,burnished,dark,oak,walnut,wine,azure,frame,cross,
  crest,candle,altarTable,grille} from './metalwork.js'
import {arch,spandrel,annulus,arc} from './cutwork.js'
import {material} from '../architecture/materials.js'
import {samples} from '../architecture/geometry/surfaces.js'
import {patch} from '../architecture/nearby.js'
import {carving,rosette} from '../architecture/ornament/relief.js'

const plaster=material('ashlar','#e7d9ba'),marble=material('marble','#feeccf')
const porphyry=material('marble','#92564a'),verde=material('marble','#314f48')
const pale=material('stainedGlass','#f1e7cd')
const crossing=-74.82,radius=6.42,spring=15.25
export function parish(s){
  const f=frame(s,-45,0)
  const {stamp,finish}=carvers(s)
  floor(f)
  benches(s,true)
  const divisions=[-38.6,-44.4,-50.4,-56.4,-62.4,-68.4]
  for(const [a,b,sail] of [[-38.6,-44.4,false],[-44.4,-56.4,true],[-56.4,-68.4,true],[-81.24,-90.79,false]])
    vault(frame(f,0,(a+b)/2),a-b,sail)
  dome(frame(f,0,crossing),stamp)
  for(const k of sides){
    const aisle=z=>frame(f,k*radius,z,-k*pi/2)
    const names=k<0?['joseph',null,'pieta','mother','queen']:['priest','angel','mary','scribe','magdalene']
    for(let i=0;i<5;i++){
      const z=divisions[i+1],width=divisions[i]-z
      pier(aisle(z),stamp,i%2===0)
      chapel(aisle(z+width*.5),stamp,width,names[i],i)
    }
    pier(aisle(-81.24),stamp,true)
    crossingArm(aisle(crossing),stamp,k)
    const apse=aisle(-86.04)
    apse.box(0,19.059,-2.764,9.591,7.953,5.584,plaster)
    apse.box(k*2.21,7.613,-2.658,4.26,15.216,5.374,plaster)
    apse.obstacle(k*2.21,-2.659,4.261,5.348)
    const g=aisle(-88.28)
    gallery(g,stamp,5.051)
    if(k>0){
      g.box(0,7.515,-2.571,5.042,2.733,5.344,plaster)
      for(const s of sides)g.box(s*1.933,3.117,0,.342,6.134,.314,marble)
    }else sideAltar(frame(g,0,-5.14),stamp,'saint',2)
    for(const h of [1.425,9.241,14.457])courses(frame(apse,k*2.189,0),4.282,h)
    panel(apse,k>0?'vision':'baptism',k*2.326,5.688,.098,2.419,4.191)
    for(const z of [-68.4,-81.24]){
      const p=aisle(z)
      p.box(0,18.91,-2.674,1.14,7.55,5.409,plaster)
    }
    for(const z of [-50.4,-62.4]){
      const p=aisle(z)
      p.box(0,17.992,-2.533,.85,6.736,5.355,plaster)
    }
  }
  for(const [a,b] of [[-38.6,-68.4],[-81.24,-90.79]])for(const k of sides){
    const p=frame(f,k*radius,(a+b)/2,-k*pi/2)
    p.box(0,18.915,-2.765,a-b,7.395,5.408,plaster)
    if(a===-38.6)for(const x of [-11.9,-5.9,.1,6.1]){
      const t=k*x
      p.box(t,17.813,-.029,1.981,3.263,.104,pale)
      for(const s of sides){
        p.box(t+s*1.071,17.813,.038,.149,3.554,.231,marble)
        p.box(t,17.813+s*1.701,.039,2.293,.151,.231,marble)
      }
      for(let j=-2;j<=2;j++){
        p.box(t+j*.382,17.813,.054,.031,3.269,.059,bronze)
        p.box(t,17.813+j*.629,.06,1.966,.031,.059,bronze)
      }
    }
  }
  reredos(frame(f,0,-90.779),stamp)
  const end=frame(f,0,-38.649,pi)
  end.box(0,18.874,0,23.693,8.061,.223,plaster)
  for(const y of [9.221,14.487])courses(end,23.671,y)
  for(const k of sides){
    end.box(7+k*1.946,2.522,.1,.319,5.033,.384,marble)
    end.box(7+k*1.946,.589,.159,.473,1.167,.419,porphyry)
  }
  arch(end,7,5,.137,3.677,1.861,.379,marble,true)
  stamp(end,'cherub',7,6.986,.319,.972)
  organ(end,stamp)
  finish()
  for(const [x,z,w,d] of [[0,-53.2,26,30.4],[0,-86.62,26,10.76],[-9.71,crossing,6.58,12.84],[9.71,crossing,6.58,12.84]])
    f.box(x,22.982,z,w,.599,d,plaster)
}

// Two broad sail vaults between transverse pairs of arches. The short
// spans over the entrance and the sanctuary are barrel vaulted instead.
function vault(f,length,sail){
  const g=carving(f,{colour:marble}),shadow=carving(f,{colour:porphyry})
  function surface(u,v,offset=0){
    const a=Math.sqrt(Math.max(0,1-u*u)),b=sail?Math.sqrt(Math.max(0,1-v*v)):0
    return [u*radius,spring+a*radius+b*(length/2-5.41*a)-offset,v*length/2]
  }
  patch(f)(plaster,samples(26,t=>samples(26,j=>surface(Math.sin(pi*(j-.5)),Math.sin(pi*(t-.5))))))
  for(const k of sides){
    for(const h of [.231,.517])arch(f,0,spring,k*(length/2-h),12.757,6.389,.183,marble,true)
    if(sail)for(const j of sides)for(const v of [-.019,.019])
      g.tube(samples(20,t=>surface(k*(.293+t*.685),j*(.284+t*.696+v),.048)),.064)
  }
  if(!sail){
    const n=Math.floor(length/1.47)
    for(let i=0;i<13;i++)for(let j=0;j<n;j++){
      const p=(t,u)=>surface(Math.sin(pi*((i+t)/13-.5)),2*(j+u)/n-1,.059)
      g.tube([p(.1,.1),p(.9,.1),p(.9,.9),p(.1,.9)],.085,{loop:true})
      g.oval(...p(.5,.5),.203,.127,.212)
    }
    return
  }
  for(const r of [.092,.169,.311,.343,.591,.948]){
    const ring=samples(72,t=>{
      const a=t*2*pi,d=r===.591?r+.088*Math.sin(a*8):r
      return surface(d*Math.cos(a),d*Math.sin(a),.081)
    },true)
    g.tube(ring,r===.948?.154:.09,{loop:true})
  }
  for(let j=0;j<8;j++){
    const a=pi*j/4
    for(const k of sides){
      g.tube(samples(34,t=>{
        const d=.78-.096*Math.cos(2.96*pi*t)*(1-.68*t)
        const b=a+k*(.168+.129*Math.sin(2.96*pi*t)*(1-.63*t))
        return surface(d*Math.cos(b),d*Math.sin(b),.132)
      }),.091)
      const path=samples(18,t=>{
        const d=.309+.366*t,b=a+k*.118*Math.sin(pi*t)
        return surface(d*Math.cos(b),d*Math.sin(b),.054)
      })
      shadow.tube(path,.043)
    }
  }
  f.ball(0,22.083,0,.593,.37,.593,marble)
  rosette(f,{x:0,y:21.914,z:0,colour:marble,size:2.027,ceiling:true})
}

function dome(f,stamp){
  const h=spring+radius,g=carving(f,{colour:marble}),shadow=carving(f,{colour:porphyry})
  function point(a,b,d=0){
    const r=(radius-d)*Math.cos(b)
    return [r*Math.sin(a),h+(5.899-d)*Math.sin(b),r*Math.cos(a)]
  }
  patch(f)(plaster,samples(24,t=>samples(64,j=>point(-j*2*pi,t*1.339),true)),{wrap:true})
  for(const b of [.03,.091,.39,.663,.913,1.137,1.34])
    g.tube(samples(64,j=>point(j*2*pi,b,.049),true),.111,{loop:true})
  const bands=[.11,.39,.663,.913,1.137,1.34]
  for(let i=0;i<16;i++){
    const a=i*pi/8
    g.tube(samples(19,t=>point(a,t*1.34,.071)),.127)
    for(let m=0;m<5;m++){
      const p=(t,u)=>point(a+t*pi/8,bands[m]*(1-u)+bands[m+1]*u,.067)
      if(m<4)shadow.tube([p(.14,.15),p(.86,.15),p(.86,.85),p(.14,.85)],.039,{loop:true})
      const r=.229-.034*m
      g.oval(...p(.5,.5),r,r,r)
    }
  }
  f.cyl(0,27.437,0,1.532,1.542,.083,pale,32)
  for(let i=0;i<12;i++){
    const t=i*pi/6
    f.beam(0,27.328,0,1.533*Math.cos(t),27.328,1.533*Math.sin(t),.05,gold)
  }
  f.ball(0,27.328,0,.363,.206,.363,gilt)
  for(let i=0;i<4;i++){
    const a=i*pi/2,p=frame(f,0,0,a)
    const P=(u,v)=>{
      const b=u*pi/2,R=1/Math.max(Math.sin(b),Math.cos(b)),t=1+(R-1)*v
      return [t*radius*Math.sin(b),h-v*(radius*Math.sqrt(R*R-1)),t*radius*Math.cos(b)]
    }
    patch(p)(plaster,samples(11,v=>samples(32,u=>P(u,v))))
    const face=frame(f,0,0,a+pi/4)
    face.cyl(0,19.352,7.18,1.029,1.029,.208,porphyry,24,0,pi/2)
    annulus(face,0,19.352,7.061,1.059,.184,marble)
    stamp(face,'father',0,19.355,6.973,3.101,pi)
    for(const x of [-1.049,1.049])stamp(face,'cherub',x,19.081,7.102,.947,pi)
    for(const t of [0,.27])arch(p,0,spring,radius-t,12.805,6.403,.21,marble,true)
  }
}

function courses(f,w,y,c=marble){
  for(const [v,d,h] of [[-.399,.18,.073],[-.192,.195,.307],[-.076,.34,.092],[.035,.539,.098],[.146,.662,.13]])
    f.box(0,y+v,.113,w,h,d,c)
}

function pier(f,stamp,statue){
  f.box(0,7.614,-2.711,1.153,15.228,5.519,plaster)
  f.obstacle(0,-2.555,1.19,5.811)
  for(const k of sides){
    const p=frame(f,k*.329,.039)
    p.box(0,7.504,.121,.556,13.74,.36,plaster)
    for(const x of [-.196,.196])p.box(x,7.465,.289,.043,12.211,.102,marble)
    p.box(0,.649,.208,.645,1.271,.57,marble)
    for(const y of [.209,1.133,1.317,13.169,13.346,13.966])
      p.box(0,y,.222,.714,.118,.609,marble)
    stamp(p,'corbel',0,13.331,.159,1.346)
  }
  courses(f,1.653,14.424)
  if(statue){
    f.box(0,14.796,.173,1.452,.448,1.151,plaster)
    f.box(0,15.064,.157,1.527,.133,1.218,marble)
    stamp(f,'apostle',0,15.112,.493,1.962)
    stamp(f,'cherub',0,14.776,.764,.926)
  }
}

function sideAltar(f,stamp,name,i){
  const c=[walnut,wine,verde,porphyry][i%4],trim=i===3?marble:leaf
  f.box(0,2.972,0,4.111,5.714,.438,c)
  f.box(0,3.283,.229,2.508,3.709,.184,dark)
  f.box(0,3.206,.301,2.282,3.53,.082,i%2?wine:azure)
  arch(f,0,4.119,.412,2.283,1.19,.234,trim,true)
  for(const y of [1.377,5.535])courses(f,4.286,y,trim)
  for(const k of sides){
    const x=1.44*k
    stamp(f,'solomonic',x,1.541,.517,.953)
    stamp(f,'plume',x,5.737,.38,.98)
    stamp(f,'angel',1.858*k,2.959,.693,.423,-.51*k)
    for(let j=0;j<7;j++)stamp(f,'flower',k*1.078,1.914+.348*j,.454,.243)
  }
  if(name==='pieta')panel(f,name,0,3.349,.427,1.97,2.751)
  else{
    // Stand the figure clear of the ray tips, with the cross and
    // candle row on the forward edge of the mensa.
    f.box(0,.858,.773,1.378,1.438,1.323,c)
    f.cyl(0,1.886,.824,.544,.638,.671,trim,10)
    f.cyl(0,2.252,.825,.668,.657,.094,marble,12)
    stamp(f,name,0,2.298,.973,1.31)
    stamp(f,'solar',0,4.351,.421,1.46)
  }
  stamp(f,'cherub',0,5.563,.524,.991)
  crest(f,0,5.848,.297,.937,burnished)
  cross(f,0,6.286,.271,.868,trim)
  altarTable(f,.127,1.942,3.394)
  f.obstacle(0,1.293,3.588,2.571)
}

function gallery(f,stamp,width){
  const n=Math.round(width/.273),span=width-1.207
  f.box(0,9.111,-2.427,width,.696,5.117,plaster)
  courses(f,width,9.194)
  courses(f,width,14.408)
  f.box(0,14.923,-2.537,width,.83,5.392,plaster)
  for(const y of [9.637,10.517])f.box(0,y,.126,width,.184,.356,marble)
  for(let j=0;j<n;j++){
    const x=width*((j+.5)/n-.5)
    f.cyl(x,10.027,.131,.066,.056,.877,marble,7)
    f.ball(x,10.134,.131,.116,.164,.116,plaster)
  }
  for(const k of sides){
    f.box(k*(span/2+.29),12.267,-.45,.588,4.123,1.097,plaster)
    stamp(f,'plume',k*1.207,9.606,.197,1.01)
    stamp(f,'cherub',k*1.791,13.296,.24,.891)
  }
  f.box(0,13.69,-.43,span,.828,.968,plaster)
  spandrel(f,0,11.733,-.438,span,1.586,1.039,plaster,true)
  arch(f,0,11.733,.086,span,1.586,.192,marble,true)
  stamp(f,'father',0,13.625,.225,1.49)
  f.box(0,11.574,-5.192,width,4.639,.138,plaster)
  f.box(0,11.422,-5.088,1.91,2.994,.103,pale)
  for(let i=-2;i<=2;i++){
    f.box(.36*i,11.423,-5,.037,3.078,.08,bronze)
    f.box(0,11.423+i*.541,-5,1.956,.043,.089,bronze)
  }
}

function chapel(f,stamp,width,name,i){
  const entrance=i===0&&name==='joseph'
  const w=width-1.153
  gallery(f,stamp,width)
  const spring=5.691,h=w/2
  spandrel(f,0,spring,-2.569,w,h,5.384,plaster,true)
  f.box(0,8.787,-2.57,width,.684,5.391,plaster)
  f.box(0,(8.736+spring+h)/2,-2.571,w,8.736-spring-h,5.394,plaster)
  for(const z of [.181,-1.113,-3.921])arch(f,0,spring,z,w,h,.301,marble,true)
  for(const k of sides){
    // The doorway from the cathedral cuts across the end of this bay.
    if(entrance&&k<0)continue
    f.box(k*(w/2-.06),2.882,.018,.169,5.696,.299,marble)
    for(const y of [.32,1.348,5.566])f.box(k*(w/2+.155),y,.113,.781,.185,.472,marble)
    for(const y of [1.14,5.62])f.box(k*(w/2-.064),y,-2.589,.184,.167,5.129,plaster)
    stamp(f,'cherub',k*1.825,7.759,.194,.811)
  }
  if(name){
    if(!entrance){
      grille(f,w,4.818,true)
      for(const x of [-1.32,1.32])f.obstacle(x,-.731,.081,1.444)
      for(let i=-3;i<=3;i++)stamp(f,'reja',i*.604,4.875,.023,.623)
      stamp(f,'solar',0,5.871,.047,1.454)
    }
    sideAltar(frame(f,0,-5.128),stamp,name,i)
  }else{
    for(const k of sides){
      f.box(k*1.746,2.98,-5.054,.21,5.862,.42,marble)
      stamp(f,'flower',k*1.737,5.371,-4.796,.186)
    }
    courses(frame(f,0,-5.161),3.846,6.194)
    stamp(f,'cherub',0,6.713,-4.991,.952)
  }
}

// The high altar from the Vizcaínos chapel, with a sculpted group
// lowering Christ below a bare cross and St Clement above the attic.
function reredos(f,stamp){
  f.box(0,6.037,.162,11.17,11.914,.577,walnut)
  f.box(0,5.277,.44,10.891,8.5,.166,leaf)
  f.box(0,6.127,.553,5.733,6.725,.159,dark)
  f.box(0,6.133,.622,5.361,6.397,.143,verde)
  for(const y of [.46,1.821,2.631,9.76,10.493,11.88])courses(frame(f,0,.634),11.468,y,leaf)
  for(const k of sides){
    for(const x of [3.118,5.182]){
      stamp(f,'solomonic',x*k,2.712,1.098,1.781)
      for(const y of [2.392,9.892,11.517])stamp(f,'cherub',x*k,y,1.172,1.081)
      stamp(f,'plume',x*k,12.157,.614,1.259)
      stamp(f,'angel',x*k,12.476,.789,1.102,-.819*k)
    }
    for(let i=0;i<3;i++){
      const y=3.157+i*2.123
      f.box(k*4.156,y+.831,.571,1.476,1.935,.161,wine)
      stamp(f,[['priest','joseph','scribe'],['soldier','queen','elder']][k>0?1:0][i],k*4.156,y,.921,1.057,-k*.302)
      stamp(f,'plume',k*4.159,y-.161,.952,1.297)
    }
    stamp(f,'solomonic',k*1.931,12.037,.915,1.061)
    f.beam(k*4.573,12.133,.841,k*1.788,15.438,.841,.297,leaf)
    for(let i=0;i<7;i++){
      stamp(f,'flower',k*2.656,3.248+i*.938,.81,.417)
      stamp(f,'plume',k*(.576+i*.726),10.711,.909,.778)
    }
  }
  arc(f,0,12.017,.314,8.832,4.438,.69,walnut,true)
  arch(f,0,12.129,.674,8.857,4.381,.271,leaf,true)
  arch(f,0,15.214,.791,3.977,1.475,.28,leaf,true)
  stamp(f,'solar',0,14.643,.669,3.279)
  stamp(f,'priest',0,12.265,1.003,1.777)
  stamp(f,'cherub',0,16.693,.812,1.368)
  cross(f,0,16.981,.754,1.411,leaf)
  cross(f,0,3.353,.791,5.803,walnut)
  for(const k of sides){
    f.beam(k*.372,8.421,.836,k*2.118,3.319,.836,.091,oak)
    f.beam(k*.841,8.421,.836,k*2.587,3.319,.836,.091,oak)
    for(let j=0;j<11;j++)f.beam(k*(.372+.163*j),8.421-.475*j,.836,k*(.841+.163*j),8.421-.475*j,.836,.069,oak)
    stamp(f,k<0?'soldier':'joseph',k*1.029,5.781,1.049,1.487,-k*.586)
    stamp(f,k<0?'mary':'magdalene',k*1.682,3.141,1.221,1.552,-k*.777)
  }
  stamp(f,'mother',-.757,3.237,1.04,1.413)
  stamp(f,'christ',.976,4.762,1.633,1.47,.214,1.18)
  for(const k of sides)for(let i=0;i<3;i++){
    const x=k*(2.501+i*.938)
    stamp(f,'flower',x,1.088,1.041,.634)
    candle(f,x,2.821,1.386,1.527)
  }
  altarTable(f,.293,1.746,4.671)
  f.obstacle(0,1.173,11.263,2.341)
}

function crossingArm(p,stamp,k){
  const f=frame(p,0,-5.245)
  f.box(0,11.43,-.092,12.8,22.741,.156,plaster)
  for(const y of [1.313,9.256,14.417])courses(f,12.76,y)
  for(const s of sides){
    for(const x of [2.836,5.143]){
      f.box(s*x,7.762,.181,.475,12.456,.317,marble)
      stamp(f,'corbel',s*x,13.469,.312,1.276)
    }
    panel(f,k===s?'vision':'pentecost',s*3.965,5.133,.116,1.696,3.637)
    stamp(f,'angel',s*4.067,9.482,.519,1.78,-s*.569)
  }
  sideAltar(f,stamp,k<0?'christ':'queen',2)
  panel(f,k<0?'baptism':'pieta',0,11.696,.162,3.113,3.623)
  f.cyl(0,17.532,.136,1.748,1.748,.218,pale,28,0,pi/2)
  annulus(f,0,17.532,.282,1.816,.217,marble)
  for(let i=0;i<12;i++){
    const a=i*pi/6
    f.beam(0,17.532,.277,1.764*Math.cos(a),17.532+1.764*Math.sin(a),.277,.044,bronze)
  }
  for(const z of [-.324,-3.914,-4.808])arch(p,0,spring,z,12.818,6.403,.207,marble,true)
  patch(p)(plaster,samples(7,v=>samples(24,u=>[radius*Math.cos(pi*u),spring+radius*Math.sin(pi*u),-5.26*v])))
}

function floor(f){
  f.box(0,.058,-64.907,25.3,.104,53.792,material('paint','#827b6b'))
  parishPaving(f,crossing)
}

function organ(f,stamp){
  f.box(0,3.271,.214,7.614,6.417,.447,walnut)
  f.obstacle(0,.291,7.773,.692)
  panel(f,'pentecost',0,3.64,.536,3.659,4.756)
  courses(frame(f,0,1.051),9.319,6.758,walnut)
  f.box(0,6.559,.862,9.265,.682,1.908,oak)
  for(const k of sides){
    stamp(f,'solomonic',2.596*k,.376,.498,1.481)
    stamp(f,'angel',3.931*k,6.961,.836,1.164)
  }
  const tin=material('lead','#c0bcb7')
  for(let j=-2;j<=2;j++){
    const x=j*1.337,h=6.69-Math.abs(j)*1.196
    f.box(x,7.223+h/2,.598,1.338,h,1.098,walnut)
    for(let i=-3;i<=3;i++){
      const a=h-.332-.281*Math.abs(i)
      f.cyl(x+i*.164,7.229+a/2,1.166,.073,.076,a,tin,10)
      f.cyl(x+i*.164,7.218,1.166,.075,.013,.321,tin,10)
    }
    courses(frame(f,x,1.062),1.389,7.323+h,leaf)
    stamp(f,'plume',x,7.546+h,1.181,1.182)
    for(const k of sides)f.box(x+k*.623,7.209+h/2,1.167,.098,h,.221,leaf)
  }
}
