import {placed} from '../core/placement.js'
import {material,reliefColour} from '../architecture/materials.js'
import {repeatRelief} from '../architecture/nearby.js'
import {portraitBust} from '../architecture/ornament/figureRelief.js'
import {revolve,samples,sweep} from '../architecture/geometry/surfaces.js'
import {stockLoft} from '../architecture/geometry/stock.js'

const pi=Math.PI,sides=[-1,1]
const iron=material('iron','#352d26'),bronze=material('brass','#714528')
const gold=material('brass','#e6a337'),gilt=material('brass','#ffd778')
const leaf=material('goldLeaf','#e2a23c'),burnished=material('goldLeaf','#ffcf69')
const tin=material('lead','#c3bdb1'),dark=material('wood','#40251b')
const walnut=material('wood','#6b3922'),oak=material('wood','#996036')
const stone=material('ashlar','#d6bd97'),cream=material('paint','#ecdec5')
const jasper=material('marble','#8a5546'),wine=material('paint','#8a2021')
const azure=material('paint','#345279'),black=material('paint','#3f3937')
const frame=(s,x,z,yaw=0)=>placed(s,x,z,yaw,0)

function cross(f,x,y,z,h,c){
  f.box(x,y+h*.5,z,h*.062,h,h*.054,c)
  f.box(x,y+h*.69,z,h*.585,h*.067,h*.054,c)
  for(const k of sides)f.ball(x+k*h*.302,y+h*.69,z,h*.041,h*.041,h*.041,c)
  f.ball(x,y+h,z,h*.043,h*.043,h*.043,c)
}

// Carry a flat strap around the rails of the crest and the rims of
// the jasper panels. Matching pairs of leaves turn inwards.
function strap(f,path,w,c,loop=false){
  sweep(f,reliefColour(c),path,[[-w,-w*.6],[w,-w*.6],[w,w*.6],[-w,w*.6]],
    {up:[0,0,1],closed:true,loop})
}
function cartouche(f,x,y,z,w,h,c){
  strap(f,samples(36,t=>[x+w*Math.cos(2*pi*t),y+h*Math.sin(2*pi*t),z],true),.042,c,true)
}
function crest(f,x,y,z,r,c){
  for(const k of sides){
    strap(f,samples(34,t=>{
      const a=pi*(2.76*t-.5),d=(1.05-t)*.44*r
      return [x+k*(.45*r+d*Math.cos(a)),y+.43*r+d*Math.sin(a),z]
    }),.052*r,c)
  }
}

const flame=stockLoft('sevilla/flame',[[0,.09,0],[.18,.43,0],[.35,.5,0],[.73,.195,.063],[1,.011,.23]]
  .map(([y,r,dx])=>samples(9,t=>[dx+r*Math.sin(t*2*pi),y-.5,r*Math.cos(t*2*pi)],true)))({gas:'#fff0aa',burner:3})

function candle(f,x,y,z,h){
  f.cyl(x,y+.06,z,.105,.145,.11,gold)
  f.cyl(x,y+h*.3,z,.033,.064,h*.59,bronze)
  for(const k of [.175,.35,.51])f.ball(x,y+h*k,z,.079,.067,.079,gilt)
  f.cyl(x,y+h*.58,z,.123,.054,.134,gold)
  f.cyl(x,y+h*.81,z,.048,.05,h*.4,cream)
  const top=y+1.01*h
  f.cyl(x,top+.011,z,.004,.005,.03,iron)
  f.cyl(x,y+h*.58+.064,z,.13,.13,.016,gilt,18)
  f.ball(x-.047,top-.031,z,.007,.036,.008,cream)
  f.box(x,top+.063,z,.045,.103,.046,flame,x+z)
}

function altarTable(f,y,z,w){
  f.box(0,y+.48,z,w-.34,.96,1.03,jasper)
  f.box(0,y+.5,z+.524,w-.6,.67,.047,leaf)
  f.box(0,y+.5,z+.549,w-.75,.55,.06,wine)
  f.box(0,y+1,z,w,.13,1.25,cream)
  const n=Math.max(3,Math.round(w*.77)|1)
  for(let i=0;i<n;i++){
    const u=(i-(n-1)/2)*(w-.874)/n
    if(i===(n-1)/2)cartouche(f,u,y+.511,z+.585,.309,.213,burnished)
    else crest(f,u,y+.345,z+.596,.337,leaf)
  }
  for(const k of sides)for(let n=0;n<3;n++)
    candle(f,k*(w/2-.31-n*.31),y+1.066,z-.32,1.43-.19*n)
  cross(f,0,y+1.04,z-.34,1.34,gilt)
}

// Side chapel screens and the two doors of the Capilla Real.
function grille(f,w,h,open=false,rich=false){
  const n=Math.ceil(w/(rich?.216:.184)),pitch=w/n,metal=iron
  const gap=open?1.32:0
  for(const k of sides){
    const half=w/2-gap,x=k*(gap+half/2)
    f.box(x,.24,0,half,.24,.29,black)
    f.obstacle(x,0,half,.28)
    for(const y of [.42,1.18,1.39,h*.64,h-.39,h]){
      if(y<1.4||y>3.6)f.box(x,y,0,half,.084,.118,metal)
      f.box(x,y+.056,0,half,.027,.119,gold)
    }
    if(open){
      const leaf=frame(f,k*gap,-gap/2)
      leaf.box(0,1.98,0,.081,.117,gap,gold)
      for(let i=0;i<8;i++)leaf.box(0,1.94,gap*(i/8-.5),.047,3.6,.048,iron)
      leaf.box(0,.31,0,.11,.18,gap,metal)
      leaf.box(0,3.7,0,.11,.18,gap,metal)
    }
  }
  if(open)for(const y of [3.79,h*.64,h-.39,h])
    f.box(0,y,0,gap*2,.133,.168,metal)
  for(let i=0;i<=n;i++){
    const x=i*pitch-w/2,post=i%9===0||i===n||Math.abs(Math.abs(x)-gap)<pitch*.5
    const base=open&&Math.abs(x)<gap?3.79:.34,t=post?.083:.029
    f.box(x,(h+base)/2,0,t,h-base,t,metal,pi/4)
    if(post){
      if(rich)for(const k of sides)
        f.box(x+k*.057,(h+base)/2,0,.029,h-base,.122,gold)
      for(const y of [base+.18,h*.64,h-.35,h+.08])f.cyl(x,y,0,.122,.136,.144,gold,8)
      f.cyl(x,h+.416,0,.006,.118,.65,gilt,6)
    }else if(rich){
      for(const y of [1.275,h*.64,h-.2])if(y>base)f.ball(x,y,0,.057,.128,.057,gold)
    }
    if(i%4===0&&i+4<=n){
      const a=x+pitch*2
      if(rich)crest(f,a,h-.011,.027,pitch*2.31,gilt)
      for(const k of sides){
        f.beam(a,h+.55,0,a+k*pitch*2,h+.11,0,.045,gold)
        f.beam(a,h+.14,0,a+k*pitch*1.2,h+.34,0,.043,gold)
      }
      f.ball(a,h+.59,0,.068,.118,.068,gilt)
    }
  }
  if(rich){
    for(const k of sides){
      f.beam(k*3.33,h+.14,0,k*.53,h+1.4,0,.11,gold)
      for(let i=0;i<5;i++){
        const y=h+.46+i*.32
        f.beam(0,y,0,k*(1.04-i*.14),y+.42,0,.065,gold)
        f.ball(k*(1.04-i*.14),y+.42,0,.124,.183,.084,gilt)
      }
      crest(f,k*1.73,h+.095,.06,.84,bronze)
    }
    for(let i=0;i<n;i++)if(!open||Math.abs((i+.5)*pitch-w/2)>gap){
      const x=(i+.5)*pitch-w/2
      f.beam(x-pitch/2,1.235,.07,x+pitch/2,1.399,.07,.028,gold)
      f.beam(x-pitch/2,1.399,.07,x+pitch/2,1.235,.07,.028,gilt)
    }
    cross(f,0,h,0,2.75,gilt)
  }
}

// The metalwork facing the crossing has two different sections. Take
// dimensions at the panel divisions rather than at each bar. The high
// altar has an extra band of open scrollwork across the wicket head.
// Google 2014, O_8Tkol_sUkAo_U0mJnH6A, west and east at the crossing.
function processionalScreen(f,altar){
  const half=6.97,gap=altar?1.981:1.586,top=altar?12.72:8.19
  const middle=altar?6.02:4.178,frieze=altar?1.284:.234
  const panel=[-half,-4.564,-gap,gap,4.564,half]
  const stops=[.376,1.72,middle,middle+frieze,top-1.144,top]
  for(const k of sides){
    const a=(half-gap)/2,b=k*(half+gap)/2
    f.obstacle(b,0,2*a,.467)
    for(const [y,h,d,c] of [[.197,.154,.542,cream],[.303,.07,.44,bronze],[.371,.083,.391,gold],
      [1.679,.113,.221,bronze],[1.743,.048,.232,gilt]])f.box(b,y,0,2*a,h,d,c)
    // Open leaf returns along the jamb inside the chapel.
    const leaf=frame(f,k*gap,-gap/2)
    leaf.obstacle(0,0,.123,gap)
    for(const y of [.368,1.731,middle-.124])leaf.box(0,y,0,.136,.119,gap,gold)
    for(let i=0;i<9;i++)leaf.cyl(0,(middle+.23)/2,gap*(i/9-.445),.034,.034,middle-.23,gold,7)
  }
  for(const y of stops.slice(2)){
    f.box(0,y,0,half*2,.145,.266,gold)
    for(const t of sides)f.box(0,y+t*.086,0,half*2,.046,.296,t===1?gilt:bronze)
  }
  const bars=[[],[],[]],head=[],busts=[]
  for(const x of panel){
    f.box(x,(top+.341)/2,0,.239,top-.341,.247,bronze)
    for(const k of sides){
      f.box(x+k*.108,top/2,0,.041,top,.267,gilt)
      f.cyl(x+k*.085,top/2,.133,.017,.017,top,gold,6)
    }
    head.push({x})
    for(const y of stops){
      f.box(x,y,0,.396,.111,.344,gold)
      f.box(x,y+.094,0,.358,.056,.334,gilt)
    }
    for(let i=.75;i<top;i+=.524)f.ball(x,i,.151,.065,.174,.041,gold)
  }
  for(let j=0;j<5;j++){
    const left=panel[j],right=panel[j+1],w=right-left,x=(left+right)/2
    const n=Math.round(w/.196)
    for(let i=1;i<n;i++){
      const x=left+w*i/n
      if(j!==2){
        bars[0].push({x})
        bars[1].push({x})
      }
      bars[2].push({x})
    }
    for(const y of altar?[middle+frieze/2,top-.57]:[top-.57]){
      cartouche(f,x,y,.022,.527,.476,gold)
      cartouche(f,x,y,.046,.443,.401,gilt)
      busts.push({x,y:y+.107,z:.033})
      for(const k of sides){
        const cx=x+k*.724
        crest(f,cx,y-.449,.048,.448,gold)
        crest(f,cx,y+.023,.023,.435,gilt)
        if(j===2)crest(f,x+k*1.285,y-.345,.036,.52,gold)
      }
    }
    const y=top+.747
    cartouche(f,x,y,.036,.579,.585,gold)
    busts.push({x,y:y+.128,z:.038})
    for(const k of sides){
      crest(f,x+k*.771,top+.073,.022,.639,gold)
      crest(f,x+k*.784,top+.666,.04,.473,gilt)
      f.beam(x,y+.575,0,x+k*w/2,top+1.559,0,.079,gold)
      for(let i=0;i<4;i++){
        const u=x+k*(.253+.215*i),a=top+1.38+.054*i
        f.ball(u,a,.011,.061,.109,.056,gilt)
      }
    }
  }
  repeatRelief(f,busts,g=>portraitBust(g,{x:0,y:0,z:0,scale:.779,colour:gold,detail:0}))
  repeatRelief(f,head,g=>revolve(g,reliefColour(gold),[[top,.163],[top+.214,.115],
    [top+.57,.084],[top+.718,.17],[top+.929,.15],[top+1.19,.049],[top+1.518,.058],
    [top+1.612,.111],[top+1.922,.008]],{steps:10}))
  for(const [i,[a,b]] of [[stops[0],stops[1]],[stops[1],middle],[middle+frieze,top-1.144]].entries()){
    repeatRelief(f,bars[i],g=>{
      const h=b-a,r=i?.031:.037
      // Wrought square section. A slow twist changes the reflection as
      // one walks past, while the little turned ferrules stay circular.
      sweep(g,reliefColour(gold),samples(Math.ceil(h/.088),t=>[0,a+t*h,0]),
        [[-r,-r],[r,-r],[r,r],[-r,r]],{up:[0,0,1],closed:true,twist:t=>t*pi*h*1.615})
      for(const t of [.076,.269,.737,.898]){
        const y=a+h*t
        revolve(g,reliefColour(gilt),[[y-.064,.033],[y-.02,.049],[y,.068],[y+.032,.056],
          [y+.075,.038]],{steps:8})
      }
    })
  }
  for(const k of sides)for(let i=0;i<3;i++)
    crest(f,k*(i+.5)*.753,top+1.393-i*.213,.033,.764-i*.102,gold)
  cross(f,0,top+.917,0,2.218,gilt)
}

function niche(f,x,y,z,w,h,c){
  f.box(x,y,z,w,h,.183,leaf)
  f.box(x,y,z+.079,w-.163,h-.162,.134,c)
  for(const k of sides){
    f.box(x+k*(w/2-.017),y,z+.103,.061,h,.102,burnished)
    f.box(x,y+k*(h/2-.031),z+.103,w,.085,.138,bronze)
  }
}

export {pi,sides,iron,bronze,gold,gilt,leaf,burnished,tin,dark,walnut,oak,stone,cream,jasper,wine,azure,
  black,frame,cross,strap,cartouche,crest,candle,altarTable,grille,processionalScreen,niche}
