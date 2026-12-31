import {parish} from './sagrarioInterior.js'
import {placed} from '../core/placement.js'
import {material} from '../architecture/materials.js'
import {stockLoft} from '../architecture/geometry/stock.js'
import {column} from '../architecture/classical/orders.js'
import {pi,sides,arch,annulus,iron} from './cutwork.js'

// The avenue face has three orders with blind lights at both lower
// levels. Use the paired pilasters, central tablets and stepped cornice
// from the west street survey on the less visible patio side too.
const block=material('ashlar','#dbc8a5'),plinth=material('weatheredAshlar','#c2aa89')
const white='#e8d8b9',buff='#cfb994',shade='#b09a79'
const frame=(s,x,z,a=0)=>placed(s,x,z,a,0)
const levels=[1.415,10.126,16.652,23.384]
const silhouette=[[0,.414],[.047,.423],[.082,.292],[.156,.217],[.206,.311],
  [.25,.372],[.322,.395],[.406,.36],[.476,.251],[.54,.205],[.626,.155],
  [.68,.161],[.696,.235],[.736,.232],[.748,.153],[.79,.124],[.901,.154],[1,.011]]
const vase=stockLoft('sagrario/florero',silhouette.map(([t,r])=>
  Array.from({length:12},(_,i)=>[r*Math.sin(i*pi/6),t-.5,r*Math.cos(i*pi/6)])))
function torch(f,x,y,z,h){
  f.box(x,y+h/2,z,h*.487,h,h*.487,vase(white))
  if(h<1)return
  for(let i=0;i<7;i++){
    const a=i*2*pi/7
    f.cyl(x+h*Math.sin(a)*.071,y+h*.873,z+h*Math.cos(a)*.071,.017,.063,h*.226,white,5)
  }
}

function entablature(f,y,w,level){
  const d=level===0?.613:.552
  f.box(0,y-.548,0,w,.821,.299,block)
  for(const [offset,h,b,c] of [[.976,.078,.52,buff],[.879,.122,.628,white],
    [.816,.038,.711,buff],[.341,.13,.65,white],[.241,.085,.741,shade],
    [.139,.113,.97,buff],[.053,.079,1.06,white],[-.011,.058,.975,white]])
    f.box(0,y-offset,0,w+b*d,h,b*d*1.735,c)
  const n=Math.round(w/(level?.268:.226))
  for(let i=0;i<n;i++)f.box(w*((i+.5)/n-.5),y-.224,.423,.129,.109,.18,white)
  if(level===0){
    const count=Math.round(w/.91)
    for(let i=0;i<count;i++){
      const x=w*((i+.5)/count-.5)
      f.box(x,y-.61,.166,.421,.336,.083,buff)
      f.box(x,y-.61,.216,.352,.26,.058,white)
      for(let j=0;j<3;j++)f.box(x+.337+j*.086,y-.61,.21,.051,.382,.092,white)
    }
  }
}
function lesene(f,x,level){
  const y=levels[level],H=levels[level+1]-y-1
  f.box(x,y+H*.5,.096,.656,H,.269,block)
  for(const [v,w,h] of [[.122,.836,.244],[.289,.749,.092],[H-.278,.796,.173],
    [H-.117,.877,.142],[H-.036,1.003,.063]])
    f.box(x,v+y,.134,w,h,.327,white)
  if(level>0)for(const k of sides){
    f.cyl(x+k*.315,y+H-.229,.319,.105,.104,.116,white,10,0,pi/2)
    f.cyl(x+k*.315,y+H-.229,.386,.053,.068,.049,buff,10,0,pi/2)
  }
  if(level===2)for(let j=-2;j<=2;j++){
    f.cyl(x+j*.13,y+H-.453,.273,.071,.038,.354,buff,6)
    f.ball(x+j*.13,y+H-.351,.355,.056,.118,.083,white)
  }
}

function aperture(f,level){
  const clear=level===2,w=clear?1.951:1.06,h=clear?3.166:1.572
  const y=levels[level+1]-(clear?3.72:2.321)
  f.box(0,y,.031,w,h,.067,clear?'#667378':shade)
  for(const k of sides){
    for(const [offset,b,z,d,c] of [[.031,.119,.097,.202,buff],[.127,.077,.141,.228,white],
      [.194,.041,.194,.153,white]]){
      f.box(k*(w*.5+offset),y,z,b,h+offset*2,d,c)
      f.box(0,y+k*(h*.5+offset),z,w+offset*2+b,b,d,c)
    }
    for(const j of sides){
      f.box(k*(w*.5+.149),y+j*(h*.5+.119),.178,.247,.194,.211,white)
      f.box(k*(w*.5+.168),y+j*(h*.5+.145),.301,.122,.112,.043,buff)
    }
  }
  f.box(0,y-h*.5-.227,.151,w+.54,.136,.338,white)
  if(clear){
    for(let j=-1;j<=1;j++)f.box(j*w*.232,y,.102,.033,h,.04,iron)
    for(let j=-2;j<=2;j++)f.box(0,y+j*h*.173,.127,w,.034,.041,iron)
    for(let j=-1;j<=1;j++)f.box(j*.767,y+h*.5+.65,.085,.572,.468,.133,white)
    for(let j=-6;j<=6;j++)f.box(j*.148,y-h*.5+.34,.275,.026,.93,.024,iron)
    f.box(0,y-h*.5+.821,.278,w+.064,.048,.048,iron)
  }else if(level===0){
    f.box(0,.926,.047,.384,.966,.137,'#483e33')
    for(let j=-1;j<=1;j++)f.box(j*.089,.923,.129,.032,.923,.031,iron)
  }
}

function porch(f){
  const bronze=material('iron','#43564b')

  for(const k of sides){
    f.box(k*1.642,2.963,.273,.219,5.866,.308,white)
    f.box(k*1.784,2.963,.188,.131,5.922,.297,buff)
    for(const x of [2.139,2.926]){
      f.box(k*x,.711,.337,.79,1.422,.736,plinth)
      f.box(k*x,.711,.719,.641,.945,.068,white)
      f.box(k*x,.711,.763,.504,.838,.054,buff)
      f.box(k*x,1.346,.45,.826,.169,.879,white)
      column(f,{x:k*x,y:1.408,z:.589,height:4.846,radius:.278,order:'doric',
        colour:'#d8c8a9',trim:white,flutes:20,fluteDepth:.062,drums:4})
      torch(f,k*x,6.886,.375,1.199)
    }
    f.beam(k*2.683,6.981,.481,0,8.542,.481,.247,white)
    f.beam(k*2.611,6.891,.59,0,8.383,.59,.098,shade)
    arch(f,k*.846,6.987,.583,1.318,.524,.126,white,true)
    const leaf=frame(f,k*1.451,-.782,k*pi/2)
    leaf.box(0,2.944,0,1.557,5.862,.124,bronze)
    for(let j=0;j<13;j++){
      for(let i=-2;i<=2;i++)leaf.cyl(i*.31,.262+j*.442,.074,.032,.046,.066,'#aa8957',8,0,pi/2)
      leaf.box(0,.055+j*.443,.067,1.549,.023,.048,'#414d3e')
    }
    leaf.box(-k*.73,2.982,.069,.073,5.889,.086,'#435340')
    annulus(leaf,-k*.574,2.04,.116,.082,.063,iron)
    leaf.obstacle(0,0,1.56,.136)
    f.obstacle(k*2.419,.523,1.81,1.079)
  }
  for(const [y,w,d] of [[5.942,3.676,.766],[6.131,3.932,.838],[6.402,6.744,1.521],[6.827,6.908,1.598]])
    f.box(0,y,.162,w,.225,d,white)
  f.box(0,6.608,.295,6.544,.295,1.038,buff)
  f.gable(0,6.866,.369,.414,1.613,5.433,block,pi/2)
  f.cyl(0,7.471,.661,.422,.45,.184,white,12,0,pi/2)
  annulus(f,0,7.471,.821,.351,.126,buff)
  for(let i=-1;i<=1;i++)f.box(i*.17,7.471,.821,.066,.529,.065,white,0,-i*.279)
  torch(f,0,8.473,.37,1.187)
}

function range(f,w,n,door=-1){
  const span=w/n,shift=door===7?-.725:0,centre=span*(door+.5-n/2)+shift
  const wall=(l,r)=>{
    const x=(l+r)/2,d=r-l
    f.box(x,11.623,-.601,d,23.246,1.202,block)
    f.obstacle(x,-.6,d,1.2)
    f.box(x,.609,.05,d,1.316,.184,plinth)
    for(const y of [.171,.321,1.29,1.397])f.box(x,y,.166,d,.084,.174,buff)
  }
  if(door<0)wall(-w/2,w/2)
  else{
    wall(-w/2,centre-1.57)
    wall(centre+1.57,w/2)
    f.box(centre,14.548,-.601,3.14,17.396,1.202,block)
  }
  for(let j=0;j<3;j++){
    const y=levels[j],h=levels[j+1]-y-1
    entablature(f,levels[j+1],w,j)
    for(let i=0;i<n;i++){
      const g=frame(f,span*(i+.5-n/2),0)
      for(const k of sides)lesene(g,k*(span/2-.793),j)
      if(!i||i===n-1)lesene(g,(i===0?-1:1)*(span/2-.12),j)
      if(i<n-1){
        const X=span/2
        g.box(X,y+h*.5,.088,.732,h*.633,.159,block)
        for(const d of [.085,.924])g.box(X,y+h*d,.084,.713,h*.104,.143,block)
      }
      if(j||i!==door)g.box(0,y+.251,.087,span-2.095,.158,.198,white)
      if(!j&&i===door)porch(frame(g,shift,0))
      else if(door!==-1)aperture(g,j)
      else if(!j&&i!==1)g.box(0,2.843,.042,.448,.493,.159,iron)
    }
  }
  const top=levels.at(-1)
  f.box(0,top+.147,0,w,.251,.342,buff)
  f.box(0,top+.828,0,w,.202,.445,white)
  for(let i=0;i<n;i++){
    const x=span*(i+.5-n/2)
    for(let j=-4;j<=4;j++){
      const u=x+span*j*.099
      annulus(f,u,top+.507,0,.241,.204,white)
      if(j%2===0)torch(f,u,top+.915,0,.559)
    }
    for(const k of sides){
      const u=x+k*(span/2-.485)
      f.box(u,top+.586,0,.736,1.173,.691,block)
      f.box(u,top+1.183,0,.803,.142,.783,white)
      torch(f,u,top+1.253,0,1.941)
    }
  }
}

export function sagrario(s){
  parish(s)
  s.box(-45,18.874,-38.31,23.6,8.202,.62,block)
  range(frame(s,-58,-65,-pi/2),54,8,6)
  range(frame(s,-32,-65,pi/2),54,8,7)
  range(frame(s,-45,-92,pi),26,4)
  // Over the short transept a low drum and the lantern crown the roof.
  const f=frame(s,-45,-74.82)
  for(let i=0;i<32;i++){
    const drum=frame(f,0,0,i*pi/16)
    drum.box(0,24.098,7.834,1.682,2.02,1.36,block)
    drum.box(0,25.069,7.86,1.732,.25,1.526,white)
    drum.box(0,26.669,5.489,1.704,.396,6.764,block,0,0,.523)
  }
  for(let i=0;i<16;i++){
    const g=frame(f,0,0,i*pi/8)
    g.beam(0,25.156,8.35,0,28.453,2.665,.144,white)
    if(i%2)continue
    g.cyl(0,29.578,2.191,.145,.167,2.665,buff,8)
    g.box(0,29.592,1.94,.723,1.397,.11,'#544939')
  }
  for(const y of [28.327,28.594,30.971])f.cyl(0,y,0,2.551,2.544,.234,white,12)
  f.cyl(0,29.59,0,2.05,2.084,2.579,block,8)
  f.cyl(0,31.845,0,.653,2.468,1.826,block,12)
  f.ball(0,32.838,0,.482,.477,.488,white)
  f.box(0,33.626,0,.063,1.394,.07,iron)
  f.box(0,33.943,0,.788,.075,.069,iron)
}
