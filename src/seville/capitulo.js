// Sala Capitular and Antecabildo. Guichot, El cicerone de Sevilla I,
// p.128 describes the leather seats, silk hangings, two orders and
// elliptical lantern. The decorative scheme follows the municipal
// photograph register (Unesco_Catedral_1701–1705).
import * as T from 'three'
import {material} from '../architecture/materials.js'
import {leadedGlass} from '../architecture/craft/leaded.js'
import {carving,flower,blade} from '../architecture/ornament/relief.js'
import {inscription} from '../architecture/ornament/sculpture.js'
import {posedStatue,drapedStatue,portraitBust} from '../architecture/ornament/figureRelief.js'
import {column} from '../architecture/classical/orders.js'
import {repeatRelief} from '../architecture/nearby.js'
import {samples} from '../architecture/geometry/surfaces.js'
import {sitter} from './portraitStudy.js'
import {visage} from './saintStudy.js'
import {chapterInlay,anteInlay} from './chapterInlay.js'
import {frame,pi,sides,bronze,burnished,leaf,dark,walnut} from './metalwork.js'

const {cos,sin,hypot,atan2}=Math,tau=2*pi,rx=9.26,rz=6.78
const marble=material('marble','#f0e5c9'),plaster=material('marble','#cebb99')
const cream=material('marble','#efe5ce')
const grey=material('marble','#8d8274'),umber=material('paint','#6b5342')
const leather=material('paint','#803121'),damask=material('paint','#942327')
const black=material('marble','#302720'),pale=material('marble','#f6edd6')
const each=(n,fn)=>{for(let i=0;i<n;i++)fn(i)}
const library=new Map()
function medium(id,n,draw,light=false){
  if(!library.has(id)){
    const cv=document.createElement('canvas')
    cv.width=cv.height=n
    const g=cv.getContext('2d',{willReadFrequently:true})
    g.lineCap=g.lineJoin='round'
    let seed=1667
    const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
    draw(g,random)
    const image=g.getImageData(0,0,n,n),data=image.data
    for(let i=0;i<data.length;i+=4){
      const d=16*(random()+random()-1)
      data[i]+=d;data[i+1]+=d;data[i+2]+=d
    }
    const map=new T.DataTexture(new Uint8Array(data.buffer),n,n)
    map.flipY=true
    map.generateMipmaps=true
    map.wrapS=map.wrapT=T.RepeatWrapping
    map.colorSpace=T.SRGBColorSpace
    map.needsUpdate=true
    library.set(id,light?leadedGlass(map):new T.MeshLambertMaterial({map,color:new T.Color(1.34,1.28,1.19)}))
  }
  return library.get(id)
}
function surface(f,geo,c,x,y,z,tilt=0){
  const mesh=new T.Mesh(geo,c)
  mesh.position.set(x,y,z)
  mesh.rotation.x=tilt
  mesh.receiveShadow=true
  mesh.userData.level=true
  f.add(mesh)
}
function shape(g,c,points,edge='#423024',w=1){
  g.beginPath();g.moveTo(...points[0])
  for(let j=1;j<points.length;j++)g.lineTo(...points[j])
  g.closePath();g.fillStyle=c;g.fill()
  if(w){g.strokeStyle=edge;g.lineWidth=w;g.stroke()}
}
function ellipse(g,c,x,y,w,h=w,a=0){
  g.beginPath();g.ellipse(x,y,w,h,a,0,tau)
  g.fillStyle=c;g.fill()
}
function mist(g,x,y,r,...colours){
  const q=g.createRadialGradient(x,y,0,x,y,r)
  colours.forEach((c,i)=>q.addColorStop(i/(colours.length-1),c))
  return q
}
function band(g,r,w,c){
  g.beginPath();g.arc(0,0,r,0,tau);g.lineWidth=w;g.strokeStyle=c;g.stroke()
}

function silk(){
  return medium('crimson',256,g=>{
    const weave=g.createLinearGradient(0,0,256,0)
    each(21,i=>weave.addColorStop(i/20,['#851825','#9e2631','#8d1f27','#751523'][i%4]))
    g.fillStyle=weave;g.fillRect(0,0,256,256)
    function spray(x,y){
      g.save();g.translate(x,y)
      g.strokeStyle='#e591704f';g.lineWidth=2
      g.stroke(new Path2D('M0 -121Q17 -82 56 -58Q132 -9 87 49Q74 61 0 117Q-28 95 -73 68C-129 39 -117 -25 -58 -59Q-25 -81 0 -121Z'))
      for(const k of sides){
        g.save();g.scale(k,1)
        for(const d of ['M0 96Q27 23 0 -56Q60 19 0 96Z','M1 94Q82 5 35 -35C91 -18 78 38 54 41Q28 63 1 94Z','M0 -103Q65 -52 43 -40Q34 -35 26 -51Z']){
          g.fillStyle='#e582603e';g.fill(new Path2D(d))
        }
        each(7,i=>ellipse(g,'#ffb58b57',23+i*8,67-i*8,2.6))
        g.restore()
      }
      g.restore()
    }
    spray(128,128)
    for(const x of [0,256])for(const y of [0,256])spray(x,y)
  })
}
function bench(f,w,red){
  for(const [y,h,z,d,c] of [[.289,.31,.286,.601,grey],[.438,.099,.314,.685,cream],[.503,.067,.293,.63,red?leather:marble],[.213,.071,.302,.631,plaster]])
    f.box(0,y,z,w+.016,h,d,c)
  if(red){
    f.box(0,.935,.061,w+.021,.841,.13,damask)
    f.box(0,1.35,.119,w+.037,.049,.073,leaf)
    const n=Math.ceil(w/.129)
    each(n,i=>f.ball(w*((i+.5)/n-.5),.496,.614,.014,.017,.012,bronze))
  }
  f.obstacle(0,.255,w,.73)
}

function portrait(i){
  // Two kings, four bishops and the potters Justa and Rufina, plus
  // Inmaculada and Pacheco's copper of Fernando above the chair.
  return medium('tondo'+i,384,(g,rnd)=>{
    const virgin=i===8,king=i<2||i===9,bishop=i>=2&&i<=5
    const tones=virgin?['#fffdd2','#efb650','#a76232','#663e29']:['#fee7a4','#e5a753','#724629','#2b1f21']
    g.fillStyle=mist(g,183,119,267,...tones);g.fillRect(0,0,384,384)
    each(106,()=>{
      const x=384*rnd(),y=virgin?130+265*rnd():384*rnd(),r=14+61*rnd()
      ellipse(g,mist(g,x,y,r,'#fff0be91','#ffd68400'),x,y,r,r*.56)
    })
    if(virgin){
      g.save();g.translate(192,84)
      each(46,()=>{g.rotate(tau/46);shape(g,'#fff3a59c',[[-3,20],[3,20],[0,96]],null,0)})
      g.restore()
      sitter(g,'dolorosa',204,314,273,.037,true,1.3)
      each(6,j=>{
        const x=52+j*55,y=294+30*sin(j*.69)
        sitter(g,'young',x,y+51,67,sin(j*5)*.5,!!(j%2))
      })
      ellipse(g,'#ffecad',192,327,69,12)
      ellipse(g,'#704323',192,322,62,9)
      return
    }
    const id=['james','disciple','elder','francisco','andrew','john','antigua','mother','dolorosa','james'][i]
    g.save();g.translate(192,145)
    band(g,89,2,'#ffe684')
    each(47,()=>{g.rotate(tau/47);shape(g,'#ffe68b5e',[[-2,43],[2,43],[0,98]],null,0)})
    g.restore()
    // The drapery and hands are drawn from the posed full body. Repaint
    // the sitter's head at a finer scale for the short-distance view.
    g.save();g.beginPath();g.rect(0,179,384,205);g.clip()
    sitter(g,id,192,855,783,0,!!(i%2),1.08)
    g.restore()
    const model=[2,0,4,0,2,4,6,7,6,0][i],side=i%2?-1:1
    visage(g,192,139,51,model,.36*side,-.14,-.05*side,bishop?'#cec0a2':'#673522')
    if(king){
      shape(g,'#952721',[[144,100],[137,64],[165,47],[192,43],[225,49],[240,65],[232,98]])
      for(let j=0;j<7;j++){
        const x=139+j*17,y=67+7*cos(pi*j/3)
        shape(g,'#fbc75b',[[x,105],[x-6,y+11],[x,y-7],[x+7,y+11]])
        ellipse(g,'#fff9b4',x,y-7,5)
      }
      g.fillStyle='#eaaa34';g.fillRect(138,90,107,17)
      each(9,j=>ellipse(g,j%2?'#9b312d':'#fff6c1',144+j*12,98,4))
    }else if(bishop){
      shape(g,'#eee5ca',[[144,102],[126,62],[190,-3],[251,59],[237,97]],'#db9a32',6)
      g.fillStyle='#d7a143';g.fillRect(181,7,15,87);g.fillRect(140,89,102,15)
      ellipse(g,'#9a3824',189,62,8,14)
      g.strokeStyle='#f7ce68';g.lineWidth=7
      g.stroke(new Path2D('M80 378L64 137C62 96 11 107 19 143Q29 167 43 133'))
    }else{
      g.strokeStyle='#697033';g.lineWidth=5
      g.stroke(new Path2D('M307 373Q326 232 332 116'))
      each(17,j=>ellipse(g,'#8a8e42',326-j,137+j*12,26,5,j%2?1:-1))
    }
    if(king||bishop){
      g.save();g.translate(188,227);g.rotate(-.07)
      g.fillStyle='#f7c66d';g.fillRect(-4,0,8,61);g.fillRect(-19,14,38,8)
      ellipse(g,'#aa3023',0,18,5);g.restore()
    }
  })
}
function glass(){
  return medium('chapter-light',256,g=>{
    g.translate(128,128)
    ellipse(g,'#e1d6b4',0,0,185)
    for(let j=-5;j<=5;j++){
      g.strokeStyle='#443b2d';g.lineWidth=1.5
      g.strokeRect(-150,j*26,300,26);g.strokeRect(j*26,-150,26,300)
    }
    for(const [r,w,c] of [[122,12,'#704e2c'],[113,6,'#f8ce6b'],[104,8,'#4071a0'],[67,6,'#cd963f']])band(g,r,w,c)
    each(24,i=>{
      g.rotate(tau/24)
      shape(g,i%2?'#a73528':'#658291',[[0,72],[-6,88],[0,101],[6,88]])
      if(i%2)shape(g,'#ffdf8c',[[0,13],[-12,43],[0,64],[12,43]])
    })
    ellipse(g,'#8a261c',0,0,19)
    ellipse(g,'#fae098',0,0,14)
  },true)
}

function mould(f,w,y,z=0){
  for(const [v,d,h,c] of [[-.265,.18,.16,plaster],[-.137,.26,.074,marble],[-.045,.32,.106,cream],[.055,.415,.103,marble],[.137,.37,.055,leaf]])
    f.box(0,y+v,z+d*.45,w,h,d,c)
}
function framePanel(f,x,y,z,w,h,c=cream){
  f.box(x,y,z,w,h,.08,c)
  for(const k of sides){
    f.box(x+k*w/2,y,z+.047,.092,h+.085,.143,marble)
    f.box(x,y+k*h/2,z+.047,w+.086,.089,.137,marble)
    f.box(x+k*(w/2-.082),y,z+.067,.029,h-.09,.064,leaf)
    f.box(x,y+k*(h/2-.082),z+.064,w-.136,.031,.081,leaf)
  }
}

// Sculpt small ensembles for the marble frieze. A posture is cut only
// once, then stamped into the differing lengths of intercolumniation.
function tableaux(f,panels){
  const cast=[[],[],[],[],[]]
  for(const [i,{x,y,z,yaw,w}] of panels.entries()){
    const n=w>2.56?5:w<1.4?1:3
    const h=frame(f,x,z,yaw)
    h.box(0,y-.085,.152,w+.047,.127,.362,plaster)
    h.box(0,y-.023,.237,w+.041,.063,.331,marble)
    h.box(0,y-.127,.216,w-.062,.043,.262,marble)
    const backdrop=carving(h,{colour:cream,range:41})
    // Receding arcades and the round tiers of Babel are modelled
    // behind the foreground group on the same marble panel.
    if(i===3||i===6){
      for(let j=0;j<4;j++){
        const r=w*.41*(1-j*.194),v=y+1.081+j*.192
        h.box(0,v,.024,r*2,.191,.098,grey)
        h.box(0,v+.083,.077,r*2+.06,.037,.102,marble)
        const count=9-2*j
        each(count,k=>h.cyl(1.89*r*(k/(count-1)-.5),v,.082,.017,.022,.152,marble,6))
      }
    }else if(n>1){
      for(const k of sides){
        const u=(w/2-.103)*k
        h.box(u,y+.753,.056,.115,1.564,.107,cream)
        h.box(u,y+1.496,.114,.176,.119,.128,marble)
      }
      backdrop.tube(samples(21,t=>[(w/2-.111)*cos(pi*t),y+1.538+.288*sin(pi*t),.083]),.038,{steps:5})
    }
    each(n,j=>{
      const k=(j-(n-1)/2),u=w*k/n,v=Math.abs(k)%2?.171:.227
      cast[(i+j)%5].push({x:x+u*cos(yaw)+v*sin(yaw),y,z:z-u*sin(yaw)+v*cos(yaw),
        yaw,scale:Math.min(1,w/n/.48)*(k?.76+.2*((j+i)%3)/2:1)})
    })
  }
  for(const [i,p] of cast.entries()){
    repeatRelief(f,p,g=>{
      const yaw=[.5,-.56,0,-.42,.15][i]
      drapedStatue(g,{x:0,y:0,z:0,height:1.576,colour:marble,range:45,detail:1,yaw,
        lady:i===2||i===3,look:-yaw*.43,bow:i*.15-.27,folds:7,twist:.08,bend:i===4?.17:0,
        hands:[[[-.34,1.56,.31],[.15,1.06,.16]],[[-.17,1.02,.31],[.41,1.33,.15]],
          [[-.023,1.224,.245],[.036,1.214,.25]],[[-.43,1.211,.14],[.243,.97,.21]],
          [[-.29,1.1,.16],[.291,1.73,.211]]][i]})
      const pen=carving(g,{colour:plaster,range:45})
      if(i===1||i===4)pen.tube([[.293,.016,.076],[.327,1.757,.159]],.022)
      if(i===2)pen.tube(samples(20,t=>[.217*cos(t*tau),1.442+.217*sin(t*tau),-.058],true),.021,{loop:true})
    })
  }
}
function medallion(f,c,x,y,z,r,tilt=0){
  const g=carving(f,{colour:marble,range:47})
  const point=(u,v,d)=>[x+u,y+v*cos(tilt)-d*sin(tilt),z+v*sin(tilt)+d*cos(tilt)]
  for(const [q,k,h,finish] of [[1.119,.087,-.065,plaster],[1.048,.061,.017,marble],[.99,.036,.026,leaf],[1.16,.019,.0,burnished]]){
    g.tint(finish).tube(samples(45,t=>point(r*q*cos(t*tau),r*q*sin(t*tau),h),true),r*k,{steps:7,loop:true})
  }
  surface(f,new T.CircleGeometry(r,48),c,x,y,z,tilt)
}
function rosette(g,u,v,d,r){
  const p=g.child(u,v,d,r)
  flower(p,9)
  for(let i=0;i<8;i++){
    const a=i*pi/4
    blade(p.child(-.32*sin(a),.32*cos(a),.02,.491,a),{lobes:2,width:.41,veins:false})
  }
}

function chair(f){
  const g=frame(f,0,1.048)
  g.box(0,.239,0,1.835,.19,1.44,walnut)
  g.obstacle(0,0,1.82,1.4)
  g.box(0,.788,0,1.017,.197,.973,dark)
  g.box(0,.895,0,.97,.141,.914,leather)
  g.box(0,1.608,-.421,1.08,1.763,.18,walnut)
  g.box(0,1.701,-.319,.916,1.45,.083,damask)
  for(const k of sides){
    for(const z of [-.41,.401]){
      const h=z>0?1.06:2.19
      g.cyl(.51*k,.336+h/2,z,.075,.1,h,walnut,10)
      for(const y of [.42,.69,.97,.998,1.153,1.29])g.ball(.51*k,y,z,.089,.066,.089,bronze)
      g.ball(.51*k,h+.356,z,.103,.135,.103,leaf)
    }
    for(let i=0;i<14;i++)g.ball(.415*k,1.098+i*.091,-.268,.019,.019,.017,burnished)
    g.box(.51*k,1.37,.022,.158,.099,.99,walnut)
    g.box(.51*k,1.439,.025,.137,.081,.61,leather)
    g.beam(0,2.802,-.41,k*.58,2.45,-.41,.124,walnut)
  }
  const pen=carving(g,{colour:leaf,range:28})
  rosette(pen,0,2.564,-.25,.276)
  framePanel(f,0,3.724,.24,.958,1.247,walnut)
  surface(f,new T.PlaneGeometry(.809,1.102),portrait(9),0,3.724,.327)
}

const spring=9.714,rxD=8.838,rzD=6.476,rise=7.682
const point=(a,h,inset=0)=>[(rxD*cos(h)-inset)*cos(a),spring+rise*sin(h),(rzD*cos(h)-inset)*sin(a)]
const normal=(a,x=rx,z=rz)=>atan2(-cos(a)/x,-sin(a)/z)
function chapterDome(f){
  // The ellipsoid meets the circular outer drum inside its narrowest
  // span. The inner lantern admits light above the cornice of the vault.
  const pen=carving(f,{range:68,colour:cream})
  const ring=(v,r=0)=>samples(96,t=>point(t*tau,v,r),true)
  pen.skin(samples(23,t=>ring(t*1.337)),true,true)
  const square=[[-1,-.72],[1,-.72],[1,.72],[-1,.72]]
  for(const h of [0,.425,.851,1.317]){
    for(const [k,d,c] of [[-.017,.035,leaf],[0,.091,marble],[.017,.035,burnished]]){
      pen.tint(c).tube(ring(h+k,.054),d,{section:square,loop:true})
    }
  }
  each(16,i=>{
    const a=i*pi/8
    for(const [offset,c,w] of [[0,marble,.079],[-.018,leaf,.022],[.018,leaf,.022]]){
      pen.tint(c).tube(samples(22,t=>point(a+pi/16+offset,1.325*t,.054)),w,{steps:6})
    }
    // Flat canvas and leaded round lights have independent tangent beds.
    for(const [j,h] of [.212,.639,1.084].entries()){
      const [x,y,z]=point(a,h,.149)
      const yaw=normal(a,rxD,rzD),g=frame(f,x,z,yaw)
      const r=1/hypot(cos(a)/rxD,sin(a)/rzD)
      const tilt=Math.atan(Math.tan(h)*r/rise)
      const radius=[.982,.716,.521][j]
      if(j===0&&i===0){
        framePanel(g,0,y,.295,1.903,2.537,bronze)
        surface(g,new T.PlaneGeometry(1.723,2.38),portrait(8),0,y,.358)
        for(const k of sides){
          g.cyl(1.092*k,y,.262,.081,.124,2.66,leaf)
          g.ball(1.076*k,y+1.358,.262,.197,.156,.155,burnished)
        }
        continue
      }
      if(j===0&&i%2||j===1&&i%2===0){
        medallion(g,j?glass():portrait((i-1)/2),0,y-.059,0,radius,tilt)
      }else{
        const p=carving(g,{colour:marble,range:51,transform:([x,v,d])=>[x,y-.08+v*cos(tilt)-d*sin(tilt),v*sin(tilt)+d*cos(tilt)]})
        const n=j===2?6:8
        for(const [size,w,c] of [[.972,.062,marble],[.872,.021,leaf],[.777,.054,plaster]]){
          p.tint(c).tube(samples(n,t=>[radius*size*cos(t*tau),radius*size*sin(t*tau),.053],true),w,{loop:true,steps:5})
        }
        if(j===0){
          medallion(g,glass(),0,y-.042,.023,.659,tilt)
        }else{
          const blossom=p.tint(burnished).child(0,0,.066,radius*.746,pi/8)
          flower(blossom,8)
        }
      }
    }
  })
  // Pilastered lantern, cut to a second ellipse above the final wreath.
  const axes=[rxD*cos(1.337),rzD*cos(1.337)],foot=spring+rise*sin(1.337)
  each(12,i=>{
    const a=i*pi/6,b=a+pi/6
    const x=axes[0]*cos(a),z=axes[1]*sin(a),X=axes[0]*cos(b),Z=axes[1]*sin(b)
    const g=frame(f,(x+X)/2,(z+Z)/2,atan2(z-Z,X-x))
    const w=hypot(x-X,z-Z)
    g.box(0,foot+.683,0,w+.03,1.522,.152,plaster)
    g.box(w/2,foot+.708,.108,.156,1.435,.189,marble)
    surface(g,new T.PlaneGeometry(w-.213,1.05),glass(),0,foot+.691,.092)
    for(const k of sides)g.box(0,foot+.697+k*.595,.147,w+.03,.117,.16,burnished)
  })
  f.cyl(0,foot+1.493,0,2.276,2.276,.138,marble,32)
  const crown=carving(f,{ceiling:true,y:foot+1.408,colour:leaf,range:46})
  rosette(crown,0,0,0,1.29)
}

function chapter(s){
  const f=frame(s,55.5,58)
  chapterInlay(f,rx,rz)
  const a0=tau-Math.acos(-6.649/rx),a1=tau-Math.acos(-4.351/rx)
  const bays=64,span=tau-(a1-a0)
  // End the bench and hangings at the actual reveals of the angled
  // northern entry. Carry the cornice continuously over the opening.
  each(bays+1,i=>{
    const a=i===bays?a0:a1+span*i/bays,b=i===bays?a1:a1+span*(i+1)/bays
    const x=rx*cos(a),X=rx*cos(b),z=rz*sin(a),Z=rz*sin(b)
    const g=frame(f,(x+X)/2,(z+Z)/2,atan2(z-Z,X-x))
    const w=hypot(X-x,Z-z)
    if(i!==bays){
      g.box(0,2.411,-.111,w+.046,4.578,.246,damask)
      const geo=new T.PlaneGeometry(w,3.933)
      const uv=geo.attributes.uv
      for(let j=0;j<uv.count;j++)uv.setXY(j,uv.getX(j)*2,uv.getY(j)*6)
      surface(g,geo,silk(),0,2.563,.024)
      bench(g,w,true)
      g.box(0,4.287,.086,w+.025,.129,.126,damask)
      g.box(0,4.348,.123,w+.024,.037,.105,leaf)
      each(3,j=>{
        const u=(j-1)*w*.33
        g.ball(u,4.205,.102,.033,.072,.046,leaf)
      })
    }else{
      g.box(0,4.444,-.106,w+.063,.197,.257,marble)
      for(const [u,v,k] of [[x,z,-1],[X,Z,1]]){
        f.box(u+k*.11,2.258,(v-7)/2,.218,4.283,v+7.17,cream)
        f.obstacle(u+k*.11,(v-7)/2,.219,v+7.07)
      }
      for(const k of sides)g.box(k*w/2,2.258,.101,.171,4.282,.324,marble)
    }
    g.box(0,7.125,-.213,w+.113,5.4,.479,plaster)
  })
  const pen=carving(f,{colour:marble,range:68})
  for(const height of [4.798,9.523]){
    const path=(d,h)=>samples(96,t=>[(rx-d)*cos(t*tau),height+h,(rz-d)*sin(t*tau)],true)
    for(const [d,h,r,c] of [[.061,-.29,.11,cream],[.173,-.177,.061,leaf],[.174,-.045,.146,marble],[.319,.044,.081,plaster],[.379,.148,.124,marble]]){
      pen.tint(c).tube(path(d,h),r,{loop:true,section:[[-1,-1],[1,-1],[1,1],[-1,1]]})
    }
  }
  const columns=[],panels=[]
  const texts=['FIAT LUX','SAPIENTIA','FORTITVDO','FIDE','IVSTITIA','PRVDENTIA','SPES','CARITAS']
  each(16,i=>{
    const a=i*pi/8,b=a+pi/16,yaw=normal(a)
    const x=rx*cos(a),z=rz*sin(a),w=2*Math.sin(pi/16)*hypot(rx*sin(a),rz*cos(a))-.673
    const g=frame(f,x,z,yaw)
    const cx=(rx-.326)*cos(b),cz=(rz-.326)*sin(b)
    columns.push({x:cx,y:5.018,z:cz,yaw:normal(b)})
    f.box(cx,4.976,cz,.814,.138,.713,marble,normal(b))
    f.box(cx,9.173,cz,.829,.195,.739,marble,normal(b))
    framePanel(g,0,7.673,.19,w,2.293,grey)
    framePanel(g,0,5.981,.19,w,.778,marble)
    g.box(0,8.991,.16,w+.071,.202,.432,marble)
    inscription(g,{text:texts[i%8],height:.145,y:5.923,z:.264,colour:umber,range:33})
    if(i%2===0)panels.push({x:x+.287*sin(yaw),z:z+.287*cos(yaw),y:6.722,yaw,w:w-.213})
    else {
      framePanel(g,0,7.665,.268,w*.574,2.018,cream)
      panels.push({x:x+.327*sin(yaw),z:z+.327*cos(yaw),y:6.782,yaw,w:w*.493})
    }
    const c=carving(g,{colour:burnished,range:37})
    for(const k of sides)flower(c.child(k*w*.41,8.962,.391,.18),8)
  })
  repeatRelief(f,columns,g=>column(g,{height:4.088,order:'ionic',radius:.248,flutes:20,colour:pale,trim:marble}))
  tableaux(f,panels)
  chair(frame(f,rx,0,-pi/2))
  chapterDome(f)
}

function waitingVault(f){
  const coffer=carving(f,{colour:cream,range:52})
  function point(a,z,d=0){return [(5.51-d)*sin(a),8.67+(4.96-d)*cos(a),z]}
  // Twelve shallow cut cassettes span the barrel. Two wells break the
  // crown in the second and penultimate bays.
  const n=14,m=10,step=pi/n,pitch=11/m
  const pane=glass()
  each(n,i=>each(m,j=>{
    const a=-pi/2+step*i,z=-5.5+j*pitch
    const at=([u,v,d])=>point(a+step*u,z+pitch*v,d)
    const g=carving(f,{colour:marble,range:54,transform:at})
    if((i===6||i===7)&&[1,2,7,8].includes(j)){
      if(i===6&&(j===1||j===7)){
        const center=z+pitch
        for(const k of sides){
          f.box(1.098*k,13.91,center,.137,1.573,2.23,plaster)
          f.box(0,13.91,center+1.1*k,2.27,1.573,.143,plaster)
          for(const q of [13.15,13.28,14.17]){
            f.box(1.066*k,q,center,.196,.109,2.286,marble)
            f.box(0,q,center+1.071*k,2.29,.109,.198,marble)
          }
        }
        surface(f,new T.PlaneGeometry(2.16,2.18),pane,0,14.288,center,pi/2)
        for(let l=-3;l<=3;l++){
          f.box(l*.25,14.242,center,.023,.051,2.19,bronze)
          f.box(0,14.24,center+l*.25,2.196,.053,.023,bronze)
        }
      }
      return
    }
    const corners=[[-.006,-.006],[1.006,-.006],[1.006,1.006],[-.006,1.006]]
    const section=[[-1,-1],[-1,1],[1,1],[1,-1]]
    g.skin([-.096,.022].map(d=>corners.map(([u,v])=>[u,v,d])),true,false,true)
    const outline=[[.047,.046],[.4,.046],[.5,.103],[.6,.046],[.953,.046],[.953,.42],[.893,.5],
      [.953,.58],[.953,.954],[.6,.954],[.5,.9],[.4,.954],[.047,.954],[.047,.58],[.107,.5],[.047,.42]]
    for(const [c,s,d,w] of [[grey,1,.067,.015],[marble,.93,.068,.035],[plaster,.741,.043,.016]]){
      g.tint(c).tube(outline.map(([u,v])=>[.5+(u-.5)*s,.5+(v-.5)*s,d]),w,{loop:true,section})
    }
    each(4,q=>g.tint(umber).oval(.5+.242*cos(q*pi/2),.5+.24*sin(q*pi/2),.056,.023,.023,.021,6))
    g.tint(umber).oval(.5,.5,.05,.188,.196,.033,10)
    const rosette=g.tint(marble)
    each(10,q=>{
      const t=q*pi/5
      rosette.oval(.5+.101*sin(t),.5+.105*cos(t),.083,.049,.053,.043,6)
    })
    g.tint(leaf).oval(.5,.5,.092,.061,.067,.061,7)
  }))
  each(n+1,i=>coffer.tube([point(i*step-pi/2,-5.51,.041),point(i*step-pi/2,5.51,.041)],.038,{steps:5}))
  for(const k of sides){
    // Fill both tympana and carry the dark dado to the reveal.
    const g=frame(f,0,k*5.493,k>0?pi:0)
    each(32,i=>{
      const x=(i+.5)*11/32-5.5
      const h=5.01*Math.sqrt(1-(x/5.53)**2)
      g.box(x,8.6+h*.5,-.128,.345,h+.37,.28,cream)
    })
    framePanel(g,0,10.07,.114,3.52,1.665,plaster)
    for(const d of sides){
      framePanel(g,3.518*d,10.101,.104,2.368,1.296,marble)
      surface(g,new T.PlaneGeometry(2.163,1.079),pane,3.518*d,10.101,.229)
    }
    const pen=carving(g,{colour:marble,range:32})
    rosette(pen,0,10.071,.241,.854)
  }
}

function antecabildo(s){
  const f=frame(s,51.5,44.5)
  anteInlay(f)
  const panels=[],virtues=[]
  const motto=['IVSTITIA','PRVDENTIA','FORTITVDO','PROVIDENTIA','PIETAS','TEMPERANTIA','SPES','CARITAS']
  for(const [i,[x,z,yaw,doors]] of [
    [0,-5.5,0,[-2.737,1.014]],[5.5,0,-pi/2,[-1.5]],
    [0,5.5,pi,[1.5]],[-5.5,0,pi/2,[-3.5,3.958]]
  ].entries()){
    const g=frame(f,x,z,yaw)
    for(let span=0;span<=doors.length;span++){
      const a=span===0?-5.5:doors[span-1]+1.221
      const b=span===doors.length?5.5:doors[span]-1.221
      const w=b-a,h=frame(g,(a+b)/2,0)
      h.box(0,2.274,0,w,4.352,.104,cream)
      const geo=new T.PlaneGeometry(w,1.74)
      const uv=geo.attributes.uv
      for(let j=0;j<uv.count;j++)uv.setXY(j,uv.getX(j)*Math.round(w*1.5),uv.getY(j)*3)
      surface(h,geo,silk(),0,1.332,.075)
      bench(h,w,false)
      h.box(0,2.256,.063,w,.107,.163,marble)
      if(w>2.21){
        const n=w>6?2:1
        each(n,j=>{
          const t=w*((j+.5)/n-.5)
          framePanel(h,t,3.031,.13,w/n-.511,1.118,marble)
          const verse=['DISCITE IVSTITIAM','SIQVIDEM SVA TELA PROPHANOS','VERTIT IN AVCTORES','VINDICIS IRA DEI']
          const text=i===1?verse:[motto[i*2+j]]
          for(const [k,row] of text.entries()){
            inscription(h,{x:t,y:2.97+((text.length-1)/2-k)*.204,z:.204,height:text.length===1?.153:.111,text:row,colour:umber,range:24})
          }
          for(const k of [-1,0,1]){
            const m=t+k*.79
            h.box(m,4.094,.096,.669,.696,.139,black)
            h.cyl(m,4.094,.164,.276,.276,.069,marble,22,0,pi/2)
            h.cyl(m,4.094,.204,.234,.234,.032,plaster,22,0,pi/2)
            portraitBust(h,{x:m,y:4.144,z:.223,scale:.641,look:k*.72,colour:marble,detail:1,range:22})
          }
        })
      }
    }
    for(const u of doors){
      for(const k of sides){
        g.box(u+k*1.345,2.349,.113,.221,4.488,.297,marble)
        g.box(u+k*1.228,2.284,.163,.093,4.391,.296,plaster)
        for(const y of [.272,.454,4.143,4.264])g.box(u+k*1.342,y,.17,.333,.108,.406,cream)
      }
      g.box(u,4.479,.163,2.981,.206,.423,marble)
    }
    g.box(0,6.563,0,11,4.363,.166,cream)
    mould(g,10.98,4.738,.084)
    mould(g,10.98,8.461,.086)
    for(const k of sides){
      const center=k*2.694
      framePanel(g,center,6.684,.151,3.226,2.951,plaster)
      framePanel(g,center,5.667,.242,2.971,.624,cream)
      inscription(g,{x:center,y:5.614,z:.327,text:motto[i*2+(k>0?1:0)],height:.136,colour:umber,range:28})
      const [dx,dz]=g.point(center,.235)
      panels.push({x:dx,y:6.139,z:dz,yaw,w:2.734})
    }
    for(const t of [-4.889,0,4.889]){
      if(t!==0&&i%2===0){
        g.box(t,6.561,.116,.747,3.28,.193,marble)
        g.box(t,6.562,.221,.562,2.938,.046,plaster)
        for(const k of sides)g.box(t,6.56+k*1.522,.24,.829,.18,.213,marble)
        continue
      }
      framePanel(g,t,6.537,.196,1.03,2.943,black)
      g.cyl(t,5.495,.32,.4,.271,.215,marble,10)
      g.cyl(t,5.636,.32,.413,.413,.082,plaster,10)
      const [dx,dz]=g.point(t,.29)
      virtues.push({x:dx,y:5.707,z:dz,yaw})
    }
  }
  tableaux(f,panels)
  repeatRelief(f,virtues,g=>posedStatue(g,{x:0,y:0,z:0,height:1.964,lady:true,detail:1,colour:marble,
    look:.214,bow:.172,hands:[[-.159,1.198,.164],[.312,1.365,.21]],range:37}))
  waitingVault(f)
}

export function capitulo(s){
  chapter(s)
  antecabildo(s)
}
