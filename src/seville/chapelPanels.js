import * as T from 'three'
import {sitter} from './portraitStudy.js'
import {pi,sides,leaf,burnished,walnut} from './metalwork.js'

const gallery=new Map()
export function panel(f,id,x,y,z,w,h){
  f.box(x,y,z-.248,w-.159,h-.127,.312,walnut)
  f.box(x,y,z-.053,w+.163,h+.163,.1,walnut)
  for(const k of sides){
    f.box(x+k*(w/2+.036),y,z,.086,h+.152,.087,leaf)
    f.box(x,y+k*(h/2+.036),z,w+.152,.086,.087,leaf)
    f.box(x+k*w/2,y,z+.047,.025,h,.039,burnished)
    f.box(x,y+k*h/2,z+.047,w,.025,.039,burnished)
  }
  if(!gallery.has(id)){
    const map=new T.CanvasTexture(paint(id))
    map.colorSpace=T.SRGBColorSpace
    gallery.set(id,new T.MeshLambertMaterial({map,color:new T.Color(1.35,1.31,1.28)}))
  }
  const canvas=new T.Mesh(new T.PlaneGeometry(w,h),gallery.get(id))
  canvas.position.set(x,y,z+.009)
  canvas.receiveShadow=true
  f.add(canvas)
}

// Layer a warm ground, transparent washes of sky and cloud, jewellery
// and the posed studies before laying down the linen and final varnish.
function paint(id){
  const cv=document.createElement('canvas')
  const wide=id==='concepcion'
  cv.width=wide?1024:512;cv.height=768
  const c=cv.getContext('2d',{willReadFrequently:true})
  let seed=11547+String(id).charCodeAt(0)*913
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
  const {cos,sin}=Math
  function oval(d,x,y,w,h=w,a=0){
    c.fillStyle=d
    c.beginPath();c.ellipse(x,y,w,h,a,0,pi*2);c.fill()
  }
  function brush(d,w,...pts){
    c.beginPath();c.moveTo(...pts[0])
    for(const p of pts.slice(1))c.lineTo(...p)
    if(w){c.lineWidth=w;c.strokeStyle=d;c.stroke()}
    else{c.fillStyle=d;c.fill()}
  }
  function glow(x,y,r,...tones){
    const g=c.createRadialGradient(x,y,0,x,y,r)
    tones.forEach((t,i)=>g.addColorStop(i/(tones.length-1),t))
    return g
  }
  const honey='#ffde8c',ochre='#d28938'
  function halo(x,y,r){
    oval(glow(x,y,2*r,'#fffdbb','#ffde6b75','#ffbe4200'),x,y,r*2)
    for(let i=0;i<66;i++){
      const a=pi*i/33,t=r*(1.1+.615*rand())
      brush('#ffeb8e80',r*.023,[x,y],[x+cos(a)*t,y+sin(a)*t])
    }
    for(const t of [1,1.064,1.095]){
      c.strokeStyle=honey;c.lineWidth=t===1?2:1
      c.beginPath();c.arc(x,y,r*t,0,pi*2);c.stroke()
    }
  }
  function bank(x,y,w,h,n,light){
    for(let i=0;i<n;i++){
      const a=x+(rand()-.5)*w,b=y+(rand()-.5)*h,r=(rand()+.32)*h*.615
      const col=light?['#fff7ccad','#ecb77555','#fff6db00']:['#95acc059','#44597150','#42557200']
      oval(glow(a,b,r,...col),a,b,r,r*.872)
    }
  }
  function angel(x,y,h,a,flip){
    c.save();c.translate(x,y);c.rotate(a);c.scale(flip?-h/200:h/200,h/200)
    for(const k of sides)for(let j=0;j<23;j++){
      const r=109-j*1.93
      const t=.325+j*.029
      const x=k*(22+cos(t)*r*.5),y=-148-sin(t)*r*.5
      oval(glow(x,y,r*.5,'#aa5d2e','#df9954','#ffe7bb'),x,y,r*.665,7,-k*t)
    }
    sitter(c,'herald',0,0,200)
    c.restore()
  }
  const old=id==='antigua'
  c.fillStyle=old?glow(221,239,614,'#fff69c','#d5913d','#804313'):
    glow(199,171,573,'#fff7be','#deb166','#637481','#61362a','#311d19')
  c.fillRect(0,0,512,768)
  if(!old){
    for(let j=0;j<18;j++)bank(rand()*512,rand()*437,275,80,19,j%3)
    for(let j=0;j<4;j++){
      const points=[]
      for(let x=-10;x<=523;x+=7)points.push([x,451+52*j+sin(x/77-j)*34+cos(x/36)*16+rand()*14])
      brush(['#584939ae','#31293699','#392522','#2e1b16'][j],0,[0,770],...points,[520,770])
    }
    for(let i=0;i<127;i++)oval(i%3?'#eca05a4f':'#16131c58',rand()*512,577+rand()*188,rand()*41,rand()*3)
  }
  if(wide){
    // The large canvas facing the clock occupies a landscape stretcher.
    // Keep the studies at their natural proportions in the longer field.
    c.fillStyle=glow(514,314,672,'#fff4d3','#98a5b9','#423849','#2c1814')
    c.fillRect(0,0,1024,768)
    for(let j=0;j<23;j++)bank(rand()*1024,rand()*505,381,103,15,j%2===1)
    oval(glow(511,207,153,'#fff0bd','#ffedce6b','#fee05800'),511,207,153)
    for(const k of sides){
      const at=x=>512+k*x
      for(let j=0;j<26;j++){
        const r=4+13*Math.abs(Math.sin(j*.441))
        brush(j%2?'#48212a95':'#93312763',r,[at(146+j*14),-6],[at(342+j*4),217],[at(408+j*4),602])
      }
      angel(at(144),299,146,k*.528,k>0)
      for(let j=0;j<3;j++){
        const x=at(421-j*111),y=641+56*j,h=368+36*j
        sitter(c,(k<0?['luke','elder','john']:['disciple','james','francisco'])[j],
          x,y,h,-k*.074,k<0)
      }
    }
    bank(504,365,261,64,70,true)
    halo(510,117,69)
    sitter(c,'mother',512,423,334)
    bank(525,416,266,67,77,false)
    brush('#392323',0,[348,767],[390,556],[619,556],[686,767])
    for(let j=0;j<5;j++){
      brush('#55372a',23,[388-11*j,583+40*j],[633+12*j,583+40*j])
      brush('#ab8566',7,[388-11*j,574+40*j],[633+12*j,574+40*j])
    }
    sitter(c,'antonio',392,796,327,.147,true)
    sitter(c,'andrew',649,812,367,-.093)
  }else if(id==='belen'){
    halo(255,153,86)
    sitter(c,'mother',246,749,644)
    halo(295,259,47)
    sitter(c,'young',286,478,246,.077,true,1.12)
  }else if(id==='durango'||id==='gamba'){
    for(const k of sides){
      angel(256+k*129,215,162,k*.642,k>0)
      sitter(c,k>0?'disciple':'elder',256+142*k,704,327,-k*.102,k<0)
      sitter(c,k>0?'john':'andrew',256+73*k,756,258,k*.17,k>0)
    }
    if(id==='gamba')sitter(c,'christ',434,707,339,-1.244)
    bank(250,398,274,61,51,true)
    halo(253,108,63)
    sitter(c,'mother',250,448,370)
  }else if(old){
    for(let i=0;i<19;i++)for(let j=0;j<12;j++){
      const x=49*j+(i%2)*24,y=43*i
      for(const k of sides){
        oval('#71340e6f',x+k*7,y,4,13,.52*k)
        oval('#fff08a8e',x+k*7,y-2,2,8,.52*k)
      }
      oval('#fce245',x,y-13,3,7)
    }
    angel(131,179,163,-.606,true)
    angel(389,179,163,.606,false)
    halo(245,221,102)
    sitter(c,'antigua',242,736,548)
    halo(323,238,51)
    sitter(c,'young',328,444,220,-.049,false,1.11)
    brush('#967248',4,[160,407],[140,340])
    for(let j=12;j>0;j--)oval(j%2?'#be3617':'#ffb968',140+6*cos(j),334+5*sin(j),j*1.32,j)
  }else if(id==='vision'||id==='francisco'){
    if(id==='vision'){
      for(let j=0;j<5;j++)brush(['#180d0e','#654134','#47312c','#976044','#2e1514'][j],24,
        [422+j*21,0],[416+j*21,571])
      brush('#5f291a',0,[0,501],[141,496],[192,731],[0,753])
      brush('#e1c18f',0,[0,477],[44,460],[75,479],[133,483],[144,494],[63,492],[0,498])
      for(let j=0;j<6;j++){
        const x=78+rand()*71,y=352+rand()*41
        brush('#7e8041',3,[85,473],[x,y])
        for(let t=-1;t<2;t++)oval('#ffeab2',x+t*6,y,5,15,t*.54)
      }
      halo(332,408,43)
      sitter(c,'antonio',365,777,416,-.104,false,1.21)
      bank(194,291,317,82,66,true)
      angel(92,317,146,.327,true)
      angel(361,260,147,.327,false)
      angel(278,116,98,.829,false)
      halo(186,152,48)
      sitter(c,'young',205,359,230,-.107,false,1.196)
    }else{
      angel(110,663,214,-.48,true)
      angel(417,671,188,.45,false)
      halo(214,189,67)
      sitter(c,'francisco',294,708,555,-.163)
    }
    bank(278,661,472,82,44,false)
  }else if(id==='descent'){
    brush('#573021',33,[251,47],[251,738])
    brush('#46271d',28,[31,153],[479,153])
    for(const k of sides){
      for(const dx of [-39,39])brush('#8c5527',9,[255+k*93+dx,71],[255+k*196+dx,729])
      for(let j=0;j<11;j++){
        const x=255+k*(93+9.55*j),y=87+j*61
        brush('#9d7139',6,[x-42,y],[x+42,y])
      }
    }
    sitter(c,'disciple',122,464,334,.117,true)
    sitter(c,'elder',389,436,318,-.229)
    brush('#ddbe8f',0,[143,148],[255,312],[366,124],[310,338],[245,443],[183,307])
    halo(273,281,43)
    sitter(c,'calvary',187,595,371,.244)
    sitter(c,'john',411,741,314,-.151)
    sitter(c,'dolorosa',84,743,291,.188,true)
    sitter(c,'mother',218,814,251,-.192,true)
  }else if(id==='isidoro'||id==='leandro'){
    const rev=id==='isidoro'
    c.fillStyle='#1d1314c2';c.fillRect(0,0,512,768)
    brush('#ebc87b',0,[196,207],[187,102],[253,21],[326,113],[312,209])
    brush('#fff2d7',0,[212,196],[201,105],[253,42],[306,122],[297,202])
    sitter(c,rev?'elder':'luke',255,1029,889,0,rev)
    brush('#b49954',0,[142,358],[245,396],[375,342],[369,471],[242,531],[134,486])
    brush('#ffefdd',0,[142,355],[245,394],[375,342],[357,471],[242,514],[142,465])
    for(let j=0;j<11;j++)for(const k of sides)brush('#624938',1,[252+k*11,403+j*9],[249+k*89,374+j*9])
  }else if(id==='andres'||id==='maracaibo'){
    for(const k of sides){
      const a=id==='andres'?[[256+k*193,127],[256-k*193,685]]:k===1?[[256,42],[256,744]]:[[35,207],[477,207]]
      brush('#381a16',38,...a)
      brush('#66432b',26,...a)
      brush('#9b592f',5,...a)
    }
    halo(253,168,57)
    sitter(c,id==='andres'?'andrew':'calvary',256,579,443)
    sitter(c,'dolorosa',81,738,307,.167,true)
    sitter(c,'john',439,746,297,-.138)
  }else if(['pentecost','pieta','purification'].includes(id)){
    for(let j=0;j<6;j++){
      const k=j%2?1:-1,x=256+k*(186-j*13)
      sitter(c,['luke','john','disciple','andrew','elder','james'][j],x,529+j*33,387,-k*.08,k<0)
      if(id==='pentecost')oval(honey,x-k*31,105+j*33,6,22,k*.19)
    }
    halo(255,300,58)
    sitter(c,id==='pieta'?'dolorosa':'mother',263,701,449)
    if(id==='purification')sitter(c,'young',339,562,174,-.157)
    if(id==='pieta')sitter(c,'christ',433,665,357,-1.302)
    angel(220,178,149,.267,false)
  }else if(id==='baptism'){
    bank(216,690,526,96,106,false)
    halo(155,337,57)
    sitter(c,'christ',134,732,442,.047)
    sitter(c,'john',369,659,489,-.106)
    brush('#dab472',6,[429,701],[389,104])
    brush(honey,5,[361,138],[419,134])
    angel(146,209,187,.48,true)
  }else{
    const model=id==='santiago'?'james':['christ','elder','disciple','luke','mother','john'][id]
    halo(246,174,81)
    sitter(c,model,251,739,629,-.014)
    if(id===1||id==='santiago')brush(ochre,11,[147,725],[124,62])
    if(id===4)sitter(c,'young',315,474,217,.107,false,1.145)
    if(id===3)angel(388,231,149,.143,false)
  }
  c.fillStyle=glow(cv.width/2,336,wide?687:526,'#30111700','#3410140c','#210f0c74','#15070ae0')
  c.fillRect(0,0,cv.width,768)
  const img=c.getImageData(0,0,cv.width,768),d=img.data,step=4*(cv.width+1)
  for(let y=0,i=0;y<768;y++)for(let x=0;x<cv.width;x++,i+=4){
    const n=(rand()-.5)*24+(x%3-y%3)*2.34
    const m=i>2*step&&rand()<.572?i-step:i
    for(let j=0;j<3;j++)d[i+j]=.664*d[i+j]+.336*d[m+j]+n
  }
  c.putImageData(img,0,0)
  return cv
}
