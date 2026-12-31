// Arturo Mélida’s cortege. Model each herald in the Oxford pedestrian
// rig's metres. Both the portrait and its diadem turn about the neck.
// +Z leads the procession, towards the transept.
import * as T from 'three'
import {head} from '../activity/people/heads.js'
import {posedBody} from '../activity/people/posedBody.js'
import {material,reliefColour} from '../architecture/materials.js'
import {samples,revolve} from '../architecture/geometry/surfaces.js'
import {carving,flower} from '../architecture/ornament/relief.js'
import {inscription} from '../architecture/ornament/sculpture.js'
import {frame} from './metalwork.js'

const {sin,cos,abs,max,min,PI:pi}=Math,tau=2*pi,sides=[-1,1]
const scale=1.71,base=1.396,post=.754,beam=.437,yoke=base+scale*1.421
const aged=c=>material('iron',c),marble=c=>material('marble',c),patina=c=>material('paint',c)
const livery=patina('#80643c'),robe=patina('#566a61'),bronze=patina('#594331'),shadow=patina('#201c16')
const braid=patina('#c59d5f'),gold=patina('#e9c978'),shine=material('brass','#f6d283'),lace=patina('#c5ad80')
const alabaster=marble('#ebd2a9'),bone=marble('#e9d4ad'),ivory=marble('#fff0d1')
const loop={loop:true,steps:6},dentil={steps:5,caps:true}
const ring=(n,r,y)=>samples(n,t=>[sin(t*tau)*r,y,r*cos(t*tau)],true)
const paint=(f,transform,colour=gold,range=34)=>carving(f,{transform,colour,range,scale})
const local=([x,y,z])=>[scale*x,base+scale*y,scale*z]

// Keep the shared vertices of the portrait cage. Flattening the study
// into a relief would lose the continuous planes of the cheek and brow.
const bronzes=new Map()
function sculpture(f,g,id){
  g.computeVertexNormals()
  const mesh=new T.Mesh(g,bronzes.get(id))
  mesh.userData={relief:true,maxRange:72}
  mesh.castShadow=mesh.receiveShadow=true
  f.add(mesh)
}
function alloy(finish){
  const tint=reliefColour(finish),id=tint.finishId
  if(!bronzes.has(id)){
    const m=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})
    m.defines={FINISH:id}
    bronzes.set(id,m)
  }
  return tint
}
function cast(f,geometry,map,finish,tone){
  const tint=alloy(finish)
  const g=new T.BufferGeometry(),p=geometry.attributes.position.clone(),c=p.clone()
  const old=geometry.attributes.color
  for(let i=0;i<p.count;i++){
    const v=[p.getX(i),p.getY(i),p.getZ(i)]
    p.setXYZ(i,...map(v))
    const k=tone?tone(v,old.getX(i),old.getY(i),old.getZ(i)):1
    c.setXYZ(i,tint.r*k,tint.g*k,tint.b*k)
  }
  g.setAttribute('position',p)
  g.setAttribute('color',c)
  g.setIndex(geometry.index)
  sculpture(f,g,tint.finishId)
}

// The surface colour varies across the folds. Raised threads polish to
// warm ochre while the lower areas retain their blue-green patination.
function damask(f,width,height,map,finish,seed,ornate=false){
  const g=new T.PlaneGeometry(1,1,width,height)
  const p=g.attributes.position,c=p.clone(),base=alloy(finish),oxide=new T.Color('#668076')
  const brocade=new T.Color('#d6ad6c'),tint=new T.Color()
  for(let i=0;i<p.count;i++){
    const u=p.getX(i)+.5,v=p.getY(i)+.5
    const [x,y,z]=map(u,v)
    const tarnish=sin(5*x+seed+sin(13*y))+cos(11*y+3*z)+.42*sin(37*y+26*z)
    const grain=.13*cos(598*x+181*z)*cos(217*y)+.093*cos(91*y+62*x+53*z)
    const a=u*tau*6,b=v*tau*10
    const motif=ornate?max(0,1-3*abs(cos(a)+cos(b)))**1.4:0
    tint.copy(base).lerp(oxide,max(0,.084+.107*tarnish)).lerp(brocade,.236*motif)
      .multiplyScalar(.956+grain+.098*tarnish)
    p.setXYZ(i,x,y,z)
    c.setXYZ(i,tint.r,tint.g,tint.b)
  }
  g.setAttribute('color',c)
  sculpture(f,g,base.finishId)
}

function portrait(f,d,id){
  const bowed=id>1,pitch=bowed?.463+(id-2)*.101:-.033+.046*id
  const yaw=-d*(bowed?.216:.111)
  function turn([x,y,z]){
    const u=x*cos(yaw)+(z-.024)*sin(yaw),v=(z-.024)*cos(yaw)-x*sin(yaw)
    return local([u*1.157,1.475+1.12*((y-1.475)*cos(pitch)-v*sin(pitch)),
      .02+1.129*(v*cos(pitch)+(y-1.475)*sin(pitch))])
  }
  for(const {geometry,dye} of head([1,0,2,4][id])){
    if(!['skin','eye','hair'].includes(dye))continue
    const stone=dye==='skin',eyes=dye==='eye'
    const finish=stone?alabaster:eyes?bone:aged('#66513a')
    cast(f,geometry,([x,y,z])=>{
      if(stone&&z>.077){
        // Closed, downturned mouth and a weightier upper orbital rim.
        const crease=Math.exp(-(((abs(x)-.027)/.017)**2+((y-1.512)/.017)**2))
        y-=crease*(bowed?.013:.008)
        z+=.0041*Math.exp(-(((abs(x)-.03)/.021)**2+((y-1.6)/.013)**2))
      }
      return turn([x,y,z])
    },finish,(_,r,g,b)=>stone?.9+.69*r+.17*g:
      eyes?.364+1.82*(r+g)*.5:.66+.23*r)
  }
  // A pleated hood falls behind the crown, with curled side locks
  // between it and the alabaster temples.
  const g=paint(f,turn,bronze)
  g.skin(samples(12,t=>samples(36,u=>{
    const a=(u-.5)*4.3+pi,r=.087+.012*t+.006*sin(21*a+.46*t)
    return [r*sin(a),1.674-.273*t+.064*t*cos(a),.028+1.23*r*cos(a)-.043*t]
  })))
  for(const k of sides)for(let i=0;i<6;i++){
    const a=1.096+i*.196
    const curl=samples(10,t=>{
      const b=a-.139*sin(t*tau+i*.6),r=.083+.012*sin(t*pi)
      return [k*r*sin(b),1.622-(.129+.014*i)*t,.03+.108*cos(b)-.012*t]
    })
    g.tube(curl,.014,{scale:t=>1-.69*t})
    g.tint(braid).tube(curl.map(([x,y,z])=>[x*1.065,y,z+.006]),.0027)
  }
  coronet(f,turn,id)
}

function sleeve(f,geometry){
  // The first 21 rings in Oxford's fitted sleeve run from wrist to
  // shoulder. Expand about each posed section. The openwork cuff,
  // embroidery and gathered elbow follow that particular bent arm.
  const p=geometry.attributes.position
  const g=paint(f,local,patina('#987844'),69)
  const rings=samples(20,(t,j)=>{
    const row=samples(20,(_,i)=>{
      const n=j*21+i
      return [p.getX(n),p.getY(n),p.getZ(n)]
    },true)
    const mean=row.reduce((acc,v)=>v.map((x,i)=>acc[i]+x/20),[0,0,0])
    return row.map((v,i)=>{
      const a=i*tau/20
      const fold=sin(7*a+.83*j)+.81*cos(13*a-1.18*j)
      const radius=1.12+.52*sin(pi*t)+.067*fold+.12*cos(2.86*j+.36*sin(a))
      const result=v.map((x,k)=>mean[k]+(x-mean[k])*radius)
      result[1]-=.053*sin(pi*t)**2
      return result
    })
  })
  g.skin(rings,true)
  for(const n of [1,2,3,13,14,17])g.tint(n===2?gold:braid).tube(rings[n],.005,loop)
  for(let i=0;i<20;i+=2){
    const line=rings.slice(2,16).map(v=>v[i])
    g.tint(braid).tube(line,.0026)
    g.tint(gold).oval(...rings[3][i],.008,.008,.008,5)
  }
}
function body(f,d,id){
  const front=id<2
  const grip=[d*(beam-post)/scale,1.403,front?.364:.298]
  const raised=[d*(id===0?.335:.296),id===0?1.524:1.628,id===0?.471:.416]
  const outside=front?raised:[.095*d,.947,.228]
  const hands=d===1?[grip,outside]:[outside,grip]
  for(const {geometry,dye,joint} of posedBody(false,hands,0,0)){
    if(joint===3||abs(joint)===8)continue
    if(dye==='top')sleeve(f,geometry)
    else cast(f,geometry,local,!joint?alabaster:dye==='linen'?braid:aged('#947955'))
  }
  const g=paint(f,local,livery)
  g.skin([[.61,.229,.166],[.867,.181,.145],[1.04,.165,.132],[1.28,.213,.153],
    [1.349,.216,.124],[1.403,.125,.096],[1.433,.093,.081],[1.49,.083,.078]]
    .map(([y,w,r])=>samples(40,t=>[w*sin(t*tau),y,r*cos(t*tau)],true)),true,true,true)
  for(const y of [1.423,1.449,1.471])g.tint(braid).tube(ring(32,.086,y),.009,loop)
  return local(raised)
}

// Devices in a common embroidery frame. Small versions on the robes
// use the same silhouettes as those on the tabards and coronets.
function tower(g,x,y,w,h,mini=false){
  g.block(x,y,0,w,h,.051)
  g.block(x,y+h*.45,.036,w*1.19,h*.119,.048)
  for(let i=-1;i<=1;i++)g.block(x+w*.454*i,y+h*.572,.049,w*.267,h*.142,.044)
  if(!mini){
    const inset=g.tint(shadow)
    inset.block(x,y+.02,.056,w*.239,h*.29,.018)
    inset.oval(x,y+.02+h*.145,.068,w*.12,h*.097,.013)
    for(const side of sides)g.tint(shine).block(x+side*w*.4,y,.049,.015,h*.87,.029)
  }
}
function bat(g){
  for(const k of sides)g.slab([[0,.1],[k*.273,.306],[k*.524,.352],[k*.451,.224],[k*.344,-.131],
    [k*.222,-.062],[k*.166,-.077],[k*.119,-.216],[0,-.118]],0,.048)
  g.oval(0,-.01,.039,.083,.238,.081,6)
}
function lion(g,mini){
  const body=[[.177,-.26],[.264,-.391],[.143,-.46],[-.037,-.486],[.048,-.412],[.134,-.397],
    [.018,-.284],[-.027,-.202],[-.198,-.279],[-.284,-.202],[-.384,-.202],[-.361,-.133],
    [-.276,-.118],[-.186,-.163],[-.018,-.073],[-.114,.018],[-.272,.04],[-.369,.121],
    [-.451,.126],[-.433,.195],[-.356,.211],[-.265,.144],[-.109,.155],[-.297,.241],
    [-.367,.324],[-.443,.322],[-.451,.394],[-.381,.426],[-.26,.313],[-.132,.28],
    [-.148,.317],[-.247,.342],[-.257,.447],[-.118,.494],[-.031,.54],[.127,.474],
    [.083,.4],[.176,.336],[.12,.304],[.186,.203],[.101,.191],[.19,.125],[.097,.082],[.107,-.046],[.227,-.117]]
  g.slab(body,0,.063)
  g.tube([[.16,-.152,.036],[.346,-.085,.036],[.337,.066,.038],[.273,.181,.04],
    [.303,.33,.035],[.419,.416,.036],[.457,.306,.036],[.377,.269,.036]],.037)
  if(mini)return
  g.oval(.38,.253,.037,.051,.071,.048)
  const shade=g.tint(bronze)
  g.oval(.032,-.115,.057,.127,.079,.044)
  for(let i=0;i<5;i++){
    const x=.06-.025*i,y=.33-.064*i
    g.tint(shine).tube([[x-.083,y+.085,.065],[x-.031,y,.099],[x+.072,y-.037,.063]],.021)
  }
  shade.oval(-.122,.422,.067,.026,.016,.027)
  shade.oval(-.241,.403,.079,.025,.02,.016)
  for(const h of [.17,.364,-.171])for(let j=-1;j<=1;j++)
    g.tube([[-.357,h,.044],[-.41,h+j*.04,.063],[-.463,h+j*.045-.022,.052]],.019)
  tower(g,-.017,.547,.208,.119,true)
}

function device(g,id,mini=false){
  if(id===0){
    for(let i=-1;i<=1;i++)tower(g,i*.232,i?.119:.205,.183,i?.443:.593,mini)
    g.slab([[-.428,-.496],[.428,-.496],[.356,-.051],[-.356,-.051]],0,.058)
    g.block(0,-.052,.022,.812,.074,.061)
    const dark=g.tint(shadow)
    dark.block(0,-.387,.064,.178,.237,.025)
    dark.oval(0,-.268,.069,.09,.112,.022)
    if(!mini)for(const k of sides){
      for(let j=0;j<3;j++)g.tint(braid).block(k*.243,-.169-j*.12,.06,.256,.017,.02)
      for(let j=0;j<2;j++)g.tint(shine).block(k*(.347-j*.046),-.283,.06,.023,.381,.02)
    }
  }else if(id===1)lion(g,mini)
  else if(id===2){
    for(let i=0;i<4;i++)g.block(.214*(i-1.5),0,0,.117,1.105,.031,.009)
    bat(g.child(0,.291,.033,.73))
  }else{
    // Navarre, a saltire and cross of chains about an emerald.
    const corners=samples(8,t=>[.391*min(1,max(-1,1.501*sin(t*tau))),.453*min(1,max(-1,1.501*cos(t*tau)))],true)
    function chain([x,y],[u,v]){
      const n=mini?1:3
      if(mini){g.tube([[x,y,.023],[u,v,.023]],.032);return}
      for(let i=0;i<n;i++){
        const t=(i+.5)/n
        const a=g.child(x+(u-x)*t,y+(v-y)*t,.03,1,-Math.atan2(u-x,v-y))
        a.tube(samples(10,b=>[.031*sin(b*tau),.089*cos(b*tau),.018*sin(b*tau+1.08)],true),.018,{loop:true,steps:5})
      }
    }
    for(const [i,c] of corners.entries()){
      chain(c,corners[(i+1)%8])
      chain(c,[0,0])
      g.oval(...c,.044,.055,.055,.04,6)
    }
    g.tint(aged('#426840')).oval(0,0,.054,.077,.077,.048,8)
  }
}
function coronet(f,turn,id){
  const g=paint(f,turn,braid)
  const shade=g.tint(bronze)
  const profile=[[1.626,.094],[1.641,.099],[1.66,.102],[1.687,.119],[1.706,.118],[1.712,.113],[1.705,.105]]
  const band=(r,h)=>ring(48,r,h).map(([x,y,z])=>[x,y,z*1.171+.028])
  shade.skin(profile.map(([y,r])=>band(r,y)),true)
  for(const [y,r] of [profile[0],profile[1],profile[3],profile[4]])g.tube(band(r,y),.004,loop)
  for(let i=0;i<20;i++){
    const a=i*tau/20
    g.oval(.108*sin(a),1.665,.126*cos(a)+.028,.007,.011,.007,7)
  }
  const n=id===0?7:id===1?8:6
  for(let i=0;i<n;i++){
    const a=i*tau/n
    const p=paint(f,([x,y,z])=>turn([x*cos(a)+(.111+z)*sin(a),1.711+y,
      .028+(.131+z)*cos(a)-x*sin(a)]),gold).child(0,0,0,id===0?.091:.105)
    if(id===0)tower(p,0,.192,.573,.72)
    if(id===1){
      const k=i%2?-1:1
      const facing=paint(f,([x,y,z])=>turn([k*x*cos(a)+(.111+z)*sin(a),1.711+y,
        .028+(.131+z)*cos(a)-k*x*sin(a)]),gold)
      lion(facing.child(.004,.032,.002,.076),true)
      if(k===1){
        facing.tube([[-.037,-.01,.004],[-.042,.032,.007],[-.045,.064,.003]],.004)
        facing.oval(-.045,.071,.004,.012,.013,.014)
      }
    }
    if(id===2)bat(p.child(0,.161,0,1.167))
    if(id===3){
      p.tube(samples(14,t=>[.275*sin(t*tau),.296*cos(t*tau)+.074,.029],true),.053,loop)
      p.oval(0,.427,.051,.079,.25,.081,7)
      for(const k of sides)p.oval(.127*k,.347,.049,.104,.127,.076,6)
    }
  }
}

// The folds have separate paths through the skirt, over the leading
// knee and around the trailing ankle. A second, scalloped layer lies
// over the first. All the embroidered borders follow the same surface.
function cassock(f,d,id){
  const stride=id%2?1:-1,lead=d*stride,phase=.683*id
  const bell=(a,b)=>Math.exp(-a*a/(b*b))
  function cloth(a,y,h=0,lacework=false){
    const v=min(1,max(0,y)),u=1-v
    const t=a+.147*v*sin(a*3+phase)-.069*cos(9*y+phase)
    const grooves=.62*cos(12*t)+.44*sin(21*t+.51*sin(9*y))+.243*sin(32*t+4*y)
    const fold=(.018+.014*u)*grooves
    const step=.077*bell(y-.426,.228)*bell(a-.453*lead,.442)
    const heel=.153*u*u*max(0,-cos(a))**2
    const swell=.082*bell(y,.211)*bell(a-.453*lead,.543)
    const tuck=.129*min(1,max(0,(y-.561)/.128))
    const r=.156+.131*u**1.4+fold+step+swell+heel+h+(lacework?.049:0)-tuck
    const hem=bell(y-.037,.092)*(.018+.038*bell(a-.419*lead,.677)+.011*sin(7*t))
    return [r*sin(a)+lead*.031*u*u,y+hem,(r-.012)*cos(a)-.03*u*u]
  }
  const g=paint(f,local,robe,59)
  damask(f,116,36,(u,v)=>local(cloth((u-.5)*tau,.014+v*.754)),robe,phase)
  function edge(y,band=false,z=.006){
    return samples(84,t=>cloth((t-.5)*tau,y,z,band),true)
  }
  for(const y of [.017,.071,.093,.142])g.tint(y>.1?braid:bronze).tube(edge(y),.007,loop)
  g.tint(bronze).skin(samples(4,v=>edge(.01+.012*v,false,.008)),true)
  g.tint(lace).skin(samples(10,v=>samples(128,t=>{
    const a=(t-.5)*tau,y=.493+.359*v+.021*cos(16*a)*(1-v)
    return cloth(a,y,.003,true)
  },true)),true)
  for(const h of [.49,.534,.571]){
    const points=samples(128,t=>{
      const a=(t-.5)*tau
      return cloth(a,h+.021*cos(16*a),.011,true)
    },true)
    g.tint(h===.534?bronze:gold).tube(points,.007,loop)
  }
  for(let i=-8;i<8;i++){
    const a=(i+.5)*tau/16
    g.tint(shine).tube(samples(10,t=>cloth(a+.076*sin(tau*t),.507+.021*cos(tau*t),.018,true),true),.0038,loop)
  }
  // Crown, scallop, bat and chain repeats on the lower registers.
  for(let j=0;j<3;j++)for(let i=0;i<12;i++){
    const a=(i+(j%2)*.5)*tau/12-pi,y=.193+j*.102
    const p=paint(f,([u,v,z])=>local(cloth(a+u*4.278,y+v,.013+z)),j?braid:gold,22)
    if(id===0)p.slab([[-.026,-.017],[.026,-.017],[.04,.019],[.016,.006],[0,.034],[-.016,.006],[-.04,.019]],0,.007)
    if(id===1){
      for(let k=-2;k<=2;k++)p.tube([[0,-.023,0],[.014*k,.021-.004*k*k,.003]],.005,dentil)
    }
    if(id===2)bat(p.child(0,0,0,.083))
    if(id===3)p.tube(samples(12,t=>[.021*sin(t*tau),.034*cos(t*tau),0],true),.006,loop)
  }
  for(const k of sides){
    const x=.094*k,z=k===lead?.192:-.158
    // Square-toed court shoes at different phases of a step.
    g.tint(bronze).skin([[-.141,.039,.105],[-.097,.061,.111],[.016,.063,.113],
      [.101,.074,.079],[.179,.065,.057],[.212,.043,.049],[.219,.018,.041]]
      .map(([u,r,h])=>samples(12,t=>[x+sin(t*tau)*r+k*.197*u,.004+h*(1+cos(t*tau))*.5,z+u],true)),true,true,true)
    g.tint(braid).tube(samples(12,t=>[x+.022*k-.07*cos(t*pi),.028+.05*sin(t*pi),z+.114]),.008)
  }
}

function tabard(f,d,id,side){
  function face([u,v,w]){
    const r=.218+.038*max(0,1-v)+.011*cos(11*v+id)
    const x=u*side
    const y=v-.017*sin(u*13)*max(0,1.271-v)
    const depth=.214+.254*(1.166-v)**2-.047*Math.pow(u/r,2)+
      .005*sin(u*61+2*v)+.004*sin(u*46-v*3)-.066*max(0,(v-1.305)*10)
    return local([x,y,side*(w+depth)])
  }
  const field=[patina('#956139'),patina('#797054'),patina('#9b7543'),patina('#8c5732')][id]
  const g=paint(f,face,field,59)
  const bottom=.637,top=1.397,width=.224
  damask(f,58,84,(u,v)=>face([(2*u-1)*width,bottom+v*(top-bottom),0]),field,id,true)
  for(const k of sides){
    for(const x of [.192,.21,.223])g.tint(x===.21?braid:gold)
      .tube(samples(20,t=>[x*k,bottom+t*(top-bottom),.007]),x===.21?.007:.004)
    for(let i=0;i<14;i++){
      const h=bottom+.036+i*.052
      g.tint(shine).oval(k*.211,h,.011,.007,.012,.005,5)
    }
  }
  for(const y of [bottom,bottom+.019,bottom+.043,1.302,1.317]){
    g.tint(y===bottom+.019?braid:gold).tube(samples(16,t=>[(2*t-1)*width,y,.006]),.006)
  }
  const a=g.tint(gold)
  for(let i=-6;i<=6;i++){
    const x=i*.034,v=.019*cos(i*2.47+id)
    a.oval(x,bottom-.016,.004,.012,.016,.013,6)
    a.skin([[-.017,.005],[-.027,.011],[-.081+v,.015],[-.087+v,.009]]
      .map(([h,r])=>ring(7,r,bottom+h).map(([u,y,z])=>[x+u,y,z+.004])),true,true,true)
    a.tint(bronze).tube([[x,bottom-.027,.015],[x+.004,bottom-.082+v,.019]],.002)
  }
  device(a.child(0,.989,.013,.372),id)
  // Gilded neckline, two brooches and suspended double order.
  for(const offset of [.007,.037]){
    a.tube(samples(24,t=>[(t-.5)*.384,1.285+.101*(2*t-1)**2-offset,.026]),.008)
  }
  for(let i=0;i<=10;i++){
    const u=i/5-1
    a.oval(u*.189,1.262+.101*u*u,.027,.012,.013,.011,6)
  }
  for(const k of sides)flower(a.child(k*.163,1.347,.021,.079),6)
}

function mantle(f,d,id){
  const g=paint(f,local,livery,50)
  // A mantle clasped on each shoulder. Loose edges turn under as
  // they fall clear of the elbows instead of following the sleeve.
  for(const k of sides){
    function line(t,a){
      const u=t*t*(3-2*t)
      const r=.218+.071*t+.017*sin(7*a+.863*t+id)+.013*cos(11*a)
      return [k*(.062*(1-u)+r*abs(sin(a))-.022*u),1.391-.746*t-.062*sin(a)**2*(1-u),
        (.144+.042*t)*cos(a)-.014*t]
    }
    const surface=samples(19,t=>samples(34,v=>line(t,.26+v*2.637)))
    g.skin(surface)
    for(const a of [.27,.339,2.792,2.891])g.tint(braid).tube(samples(20,t=>line(t,a)),.007)
    for(const t of [.126,.159,.91,.949,1])g.tint(gold).tube(samples(38,v=>line(t,.26+v*2.637)),.005)
    for(let i=0;i<12;i++){
      const [x,y,z]=line(1,.288+i*.227)
      g.tint(braid).oval(x,y-.041,z,.012,.051,.017,6)
    }
  }
}

// The leading pair carry a cross-staff and an inverted lance, the
// point of the latter passing through a crescent and pomegranate.
function insignia(f,hand,d){
  const [x,y,z]=hand,top=d===1?5.659:5.355
  const g=carving(f,{x,z,colour:gold,range:45})
  f.cyl(x,(base+top)/2,z,.024,.03,top-base,bronze,14)
  const ringed=[[base+.135,.033],[base+.166,.059],[base+.202,.059],[base+.245,.033],
    [y-.214,.023],[y-.195,.046],[y-.176,.046],[y-.156,.029],[y+.137,.029],
    [y+.155,.045],[y+.182,.036],[top-.172,.023],[top-.069,.061],[top-.041,.062],[top,.034]]
  revolve(f,reliefColour(braid),ringed,{x,z,steps:14,caps:true})
  for(let i=0;i<4;i++){
    const h=y+(i-1.5)*.032
    g.tint(aged('#948060')).tube(samples(8,t=>[d*.052*cos(t*pi),h+.008*cos(t*pi),.04*sin(t*pi)]),.017,dentil)
  }
  if(d<0){
    const b=g.child(0,top+.246,0)
    b.block(0,.023,-.024,.048,.556,.048,.009)
    b.block(0,.091,-.024,.422,.05,.048,.009)
    for(const [a,v] of [[0,.301],[.211,.091],[-.211,.091],[0,-.255]]){
      b.oval(a,v,.001,.038,.034,.032)
      flower(b.child(a,v,.024,.074),5)
    }
    b.tint(bronze).oval(0,.155,.047,.025,.031,.027)
    b.tint(bronze).tube([[0,.137,.049],[0,.025,.055],[.018,-.031,.058],[0,-.145,.042]],.022)
    for(const k of sides)b.tint(bronze).tube([[0,.108,.056],[.083*k,.075,.054],[.157*k,.098,.044]],.012)
  }else{
    g.oval(0,top+.028,0,.063,.065,.063)
    g.tint(bronze).tube([[0,base+.223,0],[0,base+.53,0]],.041)
    g.tint(aged('#a46232')).oval(0,base+.139,0,.133,.138,.129,14)
    g.slab([[-.062,base+.061],[0,base+.044],[.006,base+.248],[-.023,base+.173]],.111,.025)
    g.tube(samples(24,t=>[.175*cos(pi*(1.084+.832*t)),base+.435+.153*sin(pi*(1.084+.832*t)),0]),
      .03,{scale:t=>.148+sin(pi*t)})
    for(let n=0;n<5;n++){
      const a=n*tau/5
      g.tube([[0,base+.251,0],[.049*sin(a),base+.302,.049*cos(a)]],.021)
    }
  }
}

// A convex pall, falling in folds over the casket. The fringes and
// scrolls are worked directly in the coordinates of the draped surface.
function bier(f){
  for(const d of sides){
    f.cyl(d*beam,yoke,0,.073,.073,4.756,bronze,20,0,pi/2)
    for(const k of sides){
      for(const z of [1.16,1.285,1.43,1.79,2.245,2.297,2.373])
        f.cyl(d*beam,yoke,k*z,.084,.084,.032,braid,18,0,pi/2)
      f.ball(d*beam,yoke,k*2.408,.077,.077,.09,bronze)
      f.ball(d*beam,yoke,k*2.48,.043,.043,.047,gold)
    }
  }
  const y=yoke+.067
  f.box(0,y+.047,0,1.191,.094,2.638,bronze)
  f.box(0,y+.106,0,1.238,.044,2.699,braid)
  f.box(0,y+.303,0,1.106,.351,2.515,shadow)
  const g=carving(f,{colour:livery,range:62})
  g.skin(samples(32,t=>{
    const z=2.605*(t-.5)
    return samples(28,v=>{
      const x=(v-.5)*1.308
      return [x,y+.918-.53*abs(x/.654)**1.65+.016*cos(z*17+sin(7*x)),z]
    })
  }))
  for(const k of sides){
    function flank([z,h,w]){
      const t=(h-.023)/.458
      const swell=.023*cos(14*z+.735*t)+.014*sin(23*z-2*t)+.012*cos(9*z)
      return [k*(.64+swell+w),y+h-.07*sin(pi*(z+1.273)/2.546)*(1-t),z]
    }
    const b=carving(f,{transform:flank,colour:aged('#7d6950'),range:56})
    b.skin(samples(21,t=>samples(64,u=>[2.606*(u-.5),.023+.429*t,0])))
    for(const v of [.023,.056,.352,.395,.43]){
      b.tint(braid).tube(samples(64,t=>[2.606*(t-.5),v,.013]),.012)
    }
    for(let j=-5;j<=5;j++){
      const z=j*.235
      const h=b.child(z,.21,.026,.177)
      flower(h.tint(gold),6)
      for(const a of sides)h.tint(braid).tube(samples(8,t=>[a*.67*t,.687*sin(pi*(t-.51)),0]),.044)
    }
    for(let j=-25;j<=25;j++){
      b.tint(gold).oval(j*.051,-.021,.011,.014,.048,.017,6)
    }
    const end=carving(f,{z:1.311*k,colour:aged('#8c7658'),y,range:56})
    end.skin(samples(28,t=>{
      const x=1.308*(t-.5)
      return [[x,.024,0],[x,.457,.011*k],[x,.916-.53*abs(x/.654)**1.65,-.012*k]]
    }))
    for(const a of [.03,.076])end.tint(gold).tube([[-.65,a,.016*k],[.65,a,.016*k]],.015)
    for(let i=-8;i<=8;i++)end.tint(gold).oval(i*.076,-.012,0,.021,.06,.016,6)
    const sigil=carving(f,{transform:([u,v,z])=>[u*k,y+v,(z+1.335)*k],colour:gold,range:46})
    flower(sigil.child(0,.489,.011,.426),8)
    for(const d of sides){
      sigil.tint(braid).tube(samples(16,t=>[d*.637*t,.907-.519*t**1.64,-.014]),.021)
    }
  }
  for(let i=-1;i<=1;i++)for(const d of sides){
    const z=i*1.18
    g.tint(braid).tube(samples(16,t=>[d*.65*t,y+.936-.53*t**1.65,z]),.019)
  }
  const under=([x,v,w])=>[x,y-.009-w,v]
  const arms=carving(f,{transform:under,colour:gold,range:41})
  arms.block(0,0,0,.988,2.383,.022,.009)
  arms.tint(bronze).block(0,0,.022,.91,2.313,.02)
  const shield=[[-.348,.432],[.348,.432],[.348,-.06],[.301,-.198],[.21,-.298],[0,-.392],[-.21,-.298],[-.301,-.198],[-.348,-.06]]
  arms.slab(shield,.046,.034,.012)
  arms.tint(livery).child(0,0,.054,.918).slab(shield,0,.029)
  device(arms.child(-.143,.208,.082,.241),0,true)
  device(arms.child(.144,.208,.082,.241),1,true)
  for(const k of sides){
    arms.tube([[k*.281,-.134,.091],[k*.142,-.209,.091],[k*.036,-.123,.091]],.014)
    arms.tube([[k*.149,-.186,.092],[k*.147,-.044,.092]],.014)
    flower(arms.child(0,.937*k,.064,.314),7)
  }
  for(const [v,text] of [[.768,'AQUI YACEN'],[.624,'LOS HUESOS DE'],[.49,'CRISTOBAL COLON'],
    [-.514,'PRIMER ALMIRANTE'],[-.653,'Y DESCUBRIDOR'],[-.782,'DEL NUEVO MUNDO']])
    inscription(f,{transform:under,y:v,z:.046,height:.051,text,colour:shine,range:22})
}

function plinth(f){
  f.obstacle(0,0,3.156,5.596)
  const basalt=marble('#302c28')
  for(const [low,high,w,c] of [[.12,.203,3.156,bone],[.203,.281,3.112,ivory],[.281,.318,3.033,bone],
    [.318,.423,2.974,ivory],[.423,.466,2.963,bone],[.466,.983,2.795,bone],
    [.983,1.063,2.912,ivory],[1.063,1.136,2.998,bone],[1.136,1.223,3.051,ivory],
    [1.223,1.262,2.99,bone],[1.262,base,2.926,basalt]]){
    f.box(0,(low+high)/2,0,w,high-low,w+2.44,c)
  }
  // The wording is recorded in Diario de la Marina, 19 March 1913.
  const text=['CUANDO LA','ISLA DE','CUBA','SE EMANCIPO','DE LA','MADRE','ESPAÑA',
    'SEVILLA','OBTUVO','EL DEPOSITO','DE LOS RESTOS','DE COLON','Y SU AYUNTAMIENTO','ERIGIO ESTE PEDESTAL']
  const glyphs={'Ñ':[[[0,0],[0,8],[6,0],[6,8]],[[0,9],[2,10],[4,9],[6,10]]]}
  let index=0
  for(let j=0;j<4;j++){
    const a=j*pi/2,w=j%2?5.235:2.795,n=j%2?4:3,step=(w-.175)/n
    const r=j%2?1.3975:2.6175
    const h=frame(f,r*sin(a),r*cos(a),a)
    const g=carving(h,{colour:ivory,range:41})
    for(let i=0;i<=n;i++){
      const x=(i-n*.5)*step
      h.box(x,.787,.067,.12,.873,.164,bone)
      for(const k of sides)h.cyl(x+.043*k,.722,.14,.017,.024,.652,ivory,10)
      h.box(x,.497,.084,.139,.12,.173,ivory)
      h.box(x,1.103,.118,.172,.182,.126,ivory)
      flower(g.child(x,1.098,.188,.158),6)
      g.tube([[x,.884,.138],[x,1.01,.191],[x,1.175,.178]],.028)
      if(i===n)continue
      const u=x+step*.5
      h.box(u,.723,.011,step-.142,.481,.024,ivory)
      for(const k of sides)for(const v of [.166,.195])
        h.box(u,.723+v*k,.039,step-.141,.016,.027,bone)
      const line=text[index++]
      inscription(h,{text:line,height:min(.116,(step-.212)/(line.length*.875)),
        x:u,y:.676,z:.026,colour:bronze,range:27,glyphs})
    }
  }
}

export function columbus(f){
  plinth(f)
  bier(f)
  for(const d of sides)for(const k of sides){
    const id=(k===1?0:2)+(d===1?1:0)
    const stand=frame(f,d*post,k*1.62)
    const hand=body(stand,d,id)
    portrait(stand,d,id)
    cassock(stand,d,id)
    mantle(stand,d,id)
    for(const side of sides)tabard(stand,d,id,side)
    if(k===1)insignia(stand,hand,d)
  }
}
