// Painted cartoons for the leaded glass. Subjects after the Cabildo's
// plano_vidrieras_Catedral_de_Sevilla, 01, 04, 05 and 06. The figures,
// diaper, lead paths and palette are reconstructions, not facsimiles.
import {visage} from './saintStudy.js'

const ink='#181b2c',blue='#183280',azure='#2571bd',sky='#85caeb',red='#b41d30',wine='#661833',
  gilt='#efad2f',gold='#ffdc64',white='#f8edca',pearl='#bbd1dc',grey='#667e93',green='#23957e',
  plum='#672d72',flesh='#f0b785',umber='#5f3430'
const tau=2*Math.PI,sides=[-1,1]
const robes=[
  [red,wine,'#f95a42'],[azure,blue,sky],[green,'#12444d','#94dbc4'],
  [white,grey,pearl],[plum,'#431956','#c47397'],[gilt,'#b94d21',gold]
]
const each=(n,fn)=>{for(let i=0;i<n;i++)fn(i)}
function paint(g){
  function shape(c,path,t=2,k=ink){
    if(c){g.fillStyle=c;g.fill(path)}
    if(t){
      if(c&&t>=2){
        g.strokeStyle='#1d142e42'
        g.lineWidth=t*2.8
        g.stroke(path)
      }
      g.strokeStyle=k;g.lineWidth=t;g.stroke(path)
    }
  }
  const draw=(c,d,t,k)=>shape(c,new Path2D(d),t,k)
  const line=(d,t=1.65,c=ink)=>draw(null,d,t,c)
  function oval(c,x,y,r,h=r,t=2,k=ink){
    const p=new Path2D()
    p.ellipse(x,y,r,h,0,0,tau)
    shape(c,p,t,k)
  }
  function tile(c,x,y,w,h,t=2){
    const p=new Path2D()
    p.rect(x,y,w,h);shape(c,p,t)
  }
  function at(x,y,sx,sy,a,fn){
    g.save()
    g.translate(x,y);g.rotate(a);g.scale(sx,sy)
    fn()
    g.restore()
  }
  function round(r,fn){
    g.save()
    g.beginPath();g.arc(0,0,r,0,tau);g.clip()
    fn()
    g.restore()
  }
  function radial(n,r,fn){
    each(n,i=>at(0,0,1,1,i*tau/n,()=>{g.translate(0,-r);fn(i)}))
  }
  function rays(n,r,m,c,d){
    each(n,i=>at(0,0,1,1,tau*i/n,()=>{
      const q=r*Math.tan(Math.PI/n)
      draw(i%2?c:d,'M0 '+(-m)+'L'+q+' '+(-r)+'L0 '+(-r*1.16)+'L'+(-q)+' '+(-r)+'Z',r*.009)
    }))
  }
  function rosette(x,y,r,c=red,d=gold){
    at(x,y,r/30,r/30,0,()=>{
      oval(c,0,0,30)
      radial(8,0,i=>draw(i%2?d:white,'M0 -4Q-11 -17 0 -27 Q11 -17 0 -4Z',1.7))
      oval(azure,0,0,9)
      oval(gold,0,0,4,4,.9)
    })
  }
  // The fired grisaille is opaque around the eyes, fading at the
  // jaw and temples. Comb lines follow the locks over the forehead.
  function face(x,y,size,variant,bishop=false){
    const virgin=variant===1
    at(x,y,size,size,virgin?.132:-.089,()=>{
      oval(gilt,0,-3,38,38,2.7)
      oval(gold,0,-3,34,34,1.5)
      radial(20,31,i=>oval(i%2?white:red,0,-2,1.57,2.07,.82))
      const model=[2,6,4,3][variant],hair=['#693d2a','#6e482e','#cec3a3','#b96927'][variant]
      draw(virgin?pearl:hair,'M-20 -5 C-24 -39 20 -37 21 -4L23 22Q4 34 -19 22Z')
      g.save()
      g.filter='brightness(103%) saturate(111%) contrast(121%)'
      visage(g,-1,0,19.6,model,[.36,-.24,.26,.38][variant],virgin?.17:-.13,0,hair)
      g.restore()
      if(virgin){
        draw(white,'M-28 30 Q-31 -34 -3 -26 Q13 -26 20 -12 L13 -15 Q-20 -12 -13 5 L-7 19 L-13 33Z',1.72)
        line('M-24 20Q-28 -23 0 -23M-20 22Q-27 6 -13 -10',1.5,grey)
      }else for(let j=-2;j<=2;j++)at(j*6,-20+j*j*.94,1,1,0,()=>{
        oval(variant===2?grey:umber,0,0,4.68,5,1.1)
        line('M-3 1Q-4 -6 3 -2',1.23,gilt)
      })
      if(bishop){
        draw(white,'M-19 -15 L-24 -41 L-2 -62 L21 -45 L15 -18Z')
        draw(gold,'M-20 -15 L-21 -21 L-7 -24L-6 -58 L-1 -62 L0 -24 L16 -25L16 -18Z',1.32)
        oval(red,-3,-36,4,6)
      }
    })
  }

  function hand(x,y,a){
    at(x,y,1,1,a,()=>{
      draw(flesh,'M-6 11Q-8 2 -7 -8L-4 -15Q-2 -17 0 -12Q4 -21 5 -13L5 -2Q14 -8 10 -2L5 9Z',1.65)
      line('M-3 -10L-3 1M1 -9L1 0M5 -2L3 4',1,umber)
    })
  }
  function wing(){
    draw(white,'M-34 -21 Q-92 -65 -124 -137 Q-147 -46 -99 16 L-45 87Z',3)
    for(let i=0;i<8;i++)at(-38,26,1,1,-.801+i*.071,()=>{
      const y=-141+i*5
      draw([sky,pearl,gilt,white][i%4],'M0 0 Q-22 -58 -5 '+y+' Q21 -74 0 0Z',1.5)
      line('M0 -22L-3 '+(y+15),1,grey)
    })
  }
  function book(x,y){
    at(x,y,.84,.84,-.227,()=>{
      tile(red,-20,-30,42,61)
      tile(white,-16,-29,39,54)
      tile(gilt,-19,-29,6,56)
      for(let j=-4;j<3;j++)tile(umber,-10,j*6,24-(j===2?9:0),2,0)
    })
  }
  // Head at the origin, hem at +286. Distinct mantle cut, staff,
  // mitre, scroll, palm and book separate the standing figures.
  function saint(i,mode='standing'){
    const [c,shadow,light]=robes[i%robes.length]
    const mantle=robes[(i+ (i%3===0?1:2))%robes.length]
    const bishop=mode==='bishop',virgin=mode==='virgin',angel=mode==='angel',rise=mode==='rise'
    if(angel)wing()
    if(rise)for(const k of sides)at(0,0,k,1,0,()=>{
      draw(c,'M28 28 Q62 22 88 -14 L115 -45 L135 -24 Q96 19 92 67 Q63 79 42 53Z',3)
      draw(shadow,'M45 43L92 11L127 -26L97 37Z')
      line('M51 44L93 25M77 55L94 34',3,light)
      hand(128,-39,.653)
    })
    draw(umber,'M-48 254 L-23 254L-12 281L-59 281Z M6 273L36 259L64 273L56 283L14 286Z')
    draw(c,'M-8 13Q-47 18 -49 45 L-50 102 Q-52 184 -68 259 L-22 273L8 260L54 270L64 250Q42 154 46 94L56 44Q43 21 12 19Z',3.5)
    draw(shadow,'M-30 80 Q-25 175 -52 261L-32 267L-13 153 L-8 251L6 258Q-2 183 13 121L25 233L46 252Q18 149 35 68Z')
    draw(light,'M-30 137L-36 225L-17 120Z M1 177L7 246L21 149L13 150L6 192Z M34 145L53 229L44 183Z',1)
    for(const k of sides)line('M'+(21*k)+' 137Q'+(29*k)+' 221 '+(42*k)+' 251',2.5,light)
    draw(mantle[0],'M-15 16 Q-44 18 -51 39L-56 83Q-57 181 -82 250L-57 264Q-19 156 -17 101 Q45 151 62 114 L60 57 Q48 28 11 21L38 57 Q28 92 -13 66Z',3)
    draw(mantle[1],'M-37 36 L-45 90L-65 197Q-52 195 -39 154L-18 66Z M-16 73Q17 113 57 86L57 114Q15 133 -16 93Z')
    line('M-11 23L-8 60Q23 81 45 56 M-54 257Q-25 178 -17 101Q20 138 58 118',5,gilt)
    line('M-41 39Q-53 92 -60 161M-26 64Q-51 137 -60 197 M-5 82Q28 104 49 83',3,mantle[2])
    for(let j=0;j<7;j++)oval(white,-27-j*4,145+j*15,2.39,2.39,1.05)
    if(!rise){
      draw(c,'M-36 36 Q-66 31 -58 89 L-36 108L15 70L-1 47L-30 60Z',2.8)
      draw(shadow,'M-55 80 Q-37 82 -10 59L-21 86L-36 102Z')
      line('M-7 51L12 73',6,gilt)
      if(!virgin&&!angel)book(30,51)
      hand(9,57,1.177)
      if(bishop||mode==='staff'){
        tile(gilt,51,-29,6,304)
        if(bishop){
          line('M54 -23Q50 -68 75 -64Q92 -59 82 -41Q70 -35 67 -48Q68 -56 75 -52',7,ink)
          line('M54 -23Q50 -68 75 -64Q92 -59 82 -41Q70 -35 67 -48Q68 -56 75 -52',4,gold)
        }else tile(gold,40,-17,27,6)
      }
      hand(51,81,bishop?.94:-.832)
    }
    for(let j=0;j<9;j++){
      const x=24+j*1.46
      line('M'+x+' '+(130+j)+'q-6 31 12 81',1.14,shadow)
      line('M'+(-51+j*2)+' '+(217+j*3)+'l-4 19',.91,light)
    }
    for(let j=0;j<8;j++)oval(gold,26+j*2,133+j*14,2.2,2.4,1.41)
    rosette(-22,34,8,red)
    face(0,0,1,virgin?1:angel?3:bishop?2:rise?0:[0,3,2,0,2,3][i%6],bishop)
  }
  return {draw,line,oval,tile,at,round,radial,rays,rosette,face,saint,wing}
}

// Grisaille tabernacle, jewelled shafts, hanging damask and the
// chequered ledge beneath the feet of each saint.
export function lancetPlate(g,i,w,h){
  const {draw,line,oval,tile,at,rosette,saint}=paint(g)
  g.scale(w/240,h/800)
  tile(ink,0,0,240,800,0)
  const c=[blue,wine,azure,blue][i%4],j=[red,gilt,green,plum][i%4]
  tile(c,6,5,228,790,0)
  for(let k=-1;k<14;k++)for(let l=0;l<7;l++){
    const x=l*38+(k%2?0:19),y=124+k*43
    at(x,y,1,1,0,()=>{
      draw(k%3===0?j:c,'M0 -22L19 0L0 22L-19 0Z',2.6)
      if(!(k%3))rosette(0,0,8,white,gilt)
      else oval(k%2?pearl:gilt,0,0,3,4,.9)
    })
  }
  for(let row=0;row<4;row++)for(let m=-1;m<9;m++)
    tile((row+m)%2?grey:white,m*29+row*5,666+row*11,29,11,1.7)
  const half=(k,fn)=>at(120,0,k,1,0,fn)
  for(const k of sides)half(k,()=>{
    tile(white,84,143,25,563)
    tile(gilt,89,142,10,559)
    for(let j=0;j<17;j++){
      tile(j%2?red:azure,91,174+31*j,10,27,2)
      oval(white,96,186+j*31,4,4,1)
    }
    draw(pearl,'M7 230L69 160L66 77L89 160L107 171L109 311L80 331L76 255Z',3)
    draw(white,'M1 249L35 198L43 112L61 196L81 242L81 318L68 274L39 262L28 222Z',2)
    line('M73 267L77 299L88 235L83 166L71 130 M43 144L42 209L29 244',4,grey)
    for(const x of [44,72,96]){
      const y=146+x
      tile(gilt,x-4,y-21,8,55)
      rosette(x,y-27,10,azure)
    }
    draw(white,'M0 88L24 181L73 244Q28 242 0 189Z',2)
    draw(gilt,'M0 142L11 188L48 229L14 212L0 185Z',2)
    draw(pearl,'M74 317L106 312L111 342L78 346Z')
    rosette(91,329,12,j)
    for(let j=0;j<6;j++)oval(gold,65-j*9,251-j*9,3.2,4.7)
  })
  rosette(120,181,19,j,white);rosette(120,73,16,red,sky)
  const kind=['staff','virgin','bishop','standing','angel','staff','virgin','bishop'][i%8]
  at(120,366,(i%2?-1:1)*1.02,1.15,0,()=>saint(i,kind))
  for(const [y,h,c] of [[712,9,gilt],[722,14,white],[737,42,blue],[780,9,gilt]])
    tile(c,9,y,222,h,2)
  each(6,j=>rosette(30+j*36,758,15,j%2?red:azure))
}

// A field of square quarries behind the smaller traceries.
function diaper(p,x,y,w,h,d,i){
  const {draw,oval,at}=p
  const colors=[blue,azure,sky,blue,pearl,green,red,azure,plum]
  for(let k=0;k<h/d+1;k++)for(let j=0;j<w/d+1;j++){
    at(x+j*d,y+k*d,d/40,d/40,0,()=>{
      draw(colors[(i+Math.abs(k-5)+j*2)%9],'M0 0L40 0L40 40L0 40Z',2.6)
      draw((j+k)%3?pearl:gilt,'M0 20L20 0L40 20L20 40Z',2)
      oval((j+k)%2?red:blue,20,20,9,9,2)
      oval(white,20,20,3,3,0)
    })
  }
}

export function headPlate(g,i,w,h){
  const p=paint(g),{at,oval,draw,rosette,radial,rays,face}=p
  g.scale(w/720,h/511)
  diaper(p,0,0,720,511,37,i)
  at(360,222,1,1,0,()=>{
    oval(blue,0,0,143)
    radial(12,134,j=>rosette(0,0,24,j%2?gilt:red))
    oval(red,0,0,116,116,5)
    oval(blue,0,0,101,101,3,gold)
    radial(8,71,j=>{
      draw(j%2?red:azure,'M0 -32Q60 -21 0 58Q-60 -21 0 -32Z',3)
      rosette(0,0,24,j%2?green:blue)
    })
    rays(20,49,5,gilt,white)
    if(i%2)face(0,0,.921,i)
    else rosette(0,0,39,red)
  })
  for(const k of sides){
    rosette(360+k*221,350,47,i%2?azure:wine)
    rosette(360+k*145,428,32,gilt,blue)
  }
  rosette(360,65,27,red,pearl)
}

function border(p,r,n,i){
  const {oval,radial,draw}=p
  oval(blue,0,0,r,r,5)
  oval(wine,0,0,r*.978,r*.978,4,gold)
  radial(n,.93*r,j=>{
    const a=r*Math.PI*.87/n
    draw((i+j)%2?azure:green,'M'+(-a)+' 0 Q0 '+(-a*2.37)+' '+a+' 0 Q0 '+(a*2.37)+' '+(-a)+' 0Z',2.6)
    oval((i+j)%3?white:gilt,0,0,a*.62,a*.62,2)
    oval((i+j)%2?red:blue,0,0,a*.33,a*.33,1.91)
  })
  oval(gilt,0,0,r*.889,r*.889,5)
  oval(blue,0,0,r*.871,r*.871,5)
}

function evangelists(p){
  const {oval,draw,at,round,radial,rays,rosette,saint}=p
  border(p,506,96,0)
  radial(12,0,i=>{
    // The teardrop quarries open out towards each seated angel.
    const color=i%2?red:blue
    draw(i%2?green:azure,'M0 -420Q138 -337 0 -136 Q-138 -337 0 -420Z',5)
    at(0,-255,.82,1,0,()=>{
      oval(white,0,0,53,82,4)
      oval(color,0,0,44,72,3)
      draw(gilt,'M0 -64Q-28 -41 -6 -8 Q-51 -32 -36 -4Q-24 21 -15 9 Q-27 5 -24 1 Q-14 -5 -4 16L-19 32L0 59L19 32L4 16Q14 -5 24 1Q27 5 15 9Q24 21 36 -4Q51 -32 6 -8Q28 -41 0 -64Z',2.5)
      rosette(0,0,14,blue)
    })
    at(0,-380,1,1,0,()=>{
      oval(white,0,0,79,79,4)
      oval(color,0,0,70,70,4,gilt)
      round(68,()=>{
        rays(22,68,16,i%2?wine:azure,i%2?red:blue)
        at(0,-22,i%2?.655:-.655,.655,0,()=>saint(i,i%3?'standing':'bishop'))
      })
    })
  })
  at(0,0,1,1,Math.PI/12,()=>radial(12,402,i=>rosette(0,0,59,i%2?green:wine,i%2?white:gilt)))
  oval(gilt,0,0,174,174,5)
  oval(blue,0,0,163,163,4)
  radial(40,156,i=>oval(i%3?white:red,0,0,6,6,1.7))
  each(4,i=>{
    const x=i%2?66:-66,y=i<2?-66:66
    at(x,y,1,1,0,()=>{
      oval(white,0,0,72,72,3)
      oval(red,0,0,66,66,4,gold)
      round(64,()=>{
        rays(22,64,9,blue,azure)
        // Four separate writers, scrolls and books under the cross.
        at(0,-23,x>0?-.716:.716,.716,0,()=>saint([0,2,3,1][i]))
      })
    })
  })
  rosette(0,0,26,red,white)
}

// Cobalt stippled sky, silver-stain aureole and a ring of witnesses.
// The southern plate bears the Resurrection standard. In the north the
// apostles watch the Ascension. West side lights, by the Baptism and
// Nativity portals, have the Visitation and Annunciation respectively.
function story(p,i){
  const {oval,draw,line,tile,at,round,radial,rays,face,saint,rosette,wing}=p
  border(p,509,72,i)
  radial(36,440,j=>rosette(0,0,22,j%2?gilt:red))
  round(423,()=>{
    tile(azure,-440,-440,880,880,0)
    at(0,-230,1,1,0,()=>{
      rays(52,486,54,blue,azure)
      rays(40,295,22,sky,white)
      rays(32,211,26,gilt,gold)
      oval(gilt,0,0,139,139,3)
      radial(42,131,j=>oval(j%2?white:red,0,0,5,5,1.45))
      oval(blue,0,0,122,122,3)
      radial(24,111,j=>{
        draw(j%2?white:sky,'M0 -12Q19 0 0 56 Q-19 0 0 -12Z',2.61)
        oval(gilt,0,3,4.78,6,2)
      })
      oval(gold,0,0,82,82,3)
      rays(22,71,9,white,gilt)
      if(i===3)rosette(0,0,48,red,gold)
    })
    for(const k of sides)at(0,0,k,1,0,()=>{
      draw(blue,'M450 -286L340 -180L327 -193L219 -56L102 -77L0 127L0 428L500 460Z',5)
      draw(green,'M470 -53L336 31L271 5L210 137L115 64L0 244L0 480L450 460Z',5)
      draw('#41694b','M450 66L337 137L293 122L202 219L0 302L0 464L475 472Z',5)
      for(let j=0;j<9;j++){
        const x=190+34*j,y=-118-j*14
        oval(j%2?pearl:white,x,y,51,27,1.3,grey)
      }
      if(i<=2){
        at(232,-227,.83,.83,.2,()=>{
          at(0,0,-1,1,0,wing)
          at(0,0,.64,.64,-.045,wing)
          face(0,0,.95,3)
        })
      }
      // Narrow towers and cypresses below the horizon.
      for(let j=0;j<7;j++){
        const x=154+32*j,y=4+25*Math.cos(j*1.813)
        tile(j%2?pearl:'#e1af7c',x,y,33,57)
        at(x,y,1,1,0,()=>{
          draw(j%2?wine:red,'M-2 0L14 -29L35 0Z')
          tile(ink,7,12,6,14)
          tile(grey,18,12,6,14)
        })
      }
      for(let j=0;j<10;j++){
        const x=140+j*30,y=172+50*Math.sin(j)
        oval('#36645d',x,y,12,58,2)
      }
    })
    if(i===1||i===2){
      const south=i===1
      if(south){
        at(130,-210,1,1,.173,()=>{
          tile(gilt,-5,-163,10,395)
          draw(white,'M4 -142 Q103 -112 155 -139 L150 -50 Q87 -21 4 -55Z',4)
          draw(red,'M63 -130L75 -129L76 -102L153 -106L152 -92L76 -89L76 -39L63 -39L63 -89L5 -96L4 -110L63 -103Z')
        })
        draw(pearl,'M-285 175L-116 57L262 81L308 181L143 281L-286 257Z',6)
        draw(grey,'M-285 175L-98 84L251 101L123 189Z',6)
        line('M-295 205L146 222L293 134 M146 223L146 278',6)
      }
      at(0,-209,1.17,1.17,0,()=>saint(south?3:0,'rise'))
      for(const k of sides)at(0,0,k,1,0,()=>{
        at(-278,59,1.12,1.12,-.209,()=>saint(k>0?2:0))
        at(-152,170,1.05,1.05,.17,()=>saint(k>0?4:1,k<0?'virgin':'standing'))
        if(south){
          at(-74,291,.98,.98,-.38,()=>saint(k>0?1:5))
          draw(grey,'M-112 289Q-113 241 -65 246Q-37 253 -38 290L-48 281Q-62 261 -94 278L-106 309Z',4)
          line('M-99 270Q-84 237 -56 262',6,white)
          line('M-216 308L-120 40',6,gilt)
        }else{
          at(-76,252,.856,.856,-.16,()=>saint(k>0?1:5))
          at(-229,-56,.894,.894,-.155,()=>saint(k>0?2:4))
        }
      })
    }else{
      // Painted pilasters and a pavement with a deep vanishing point.
      for(const k of sides)at(0,0,k,1,0,()=>{
        for(let j=0;j<6;j++)tile([grey,white,pearl,grey,gold,white][j],237+j*19,-332,19,545,2)
        for(const y of [-233,-215,132,161])tile(gilt,217,y,152,16)
        for(let j=0;j<7;j++)line('M0 -48L'+(114*j)+' 428',4,ink)
      })
      if(i===4)at(0,-218,1.28,1.28,.16,()=>{
        for(const k of sides)at(0,0,k,1,0,()=>{
          for(let j=0;j<7;j++)at(0,0,1,1,-j*.145,()=>{
            draw(white,'M0 -4 Q-35 -61 -72 -62 Q-74 -34 -18 8 L0 4Z',2.24)
            line('M-8 -2L-63 -55',1.65,grey)
          })
        })
        draw(white,'M-5 15L-26 42L0 48L27 42L4 15Z')
        oval(white,0,0,14,26)
        oval(white,0,15,11)
        oval(ink,4,12,1.96)
        draw(gilt,'M5 17L14 29L15 14Z')
      })
      for(let j=0;j<3;j++)for(const k of sides)
        at(k*(312-j*12),55*j,1.01,1.01,.15,()=>rosette(0,0,23,azure))
      at(-129,-90,1.41,1.41,-.113,()=>saint(i===4?3:0,i===4?'angel':'virgin'))
      at(114,-68,-1.358,1.435,.127,()=>saint(1,'virgin'))
      if(i===4){
        tile(wine,-57,130,122,245,4)
        for(let j=-1;j<=1;j++){
          tile(gilt,3+j*46,211,11,137)
          rosette(8+j*46,268,15,azure)
        }
        for(const y of [216,324,341])tile(gilt,-67,y,139,14)
        draw(white,'M-95 116Q-17 112 19 138Q43 113 124 107L128 183L18 209L-99 178Z',4)
        line('M19 138L18 209',4)
        each(5,j=>line('M-80 '+(129+9*j)+'l84 20M36 '+(140+8*j)+'l69 -16',2))
      }
    }
    // Fired half-tone edges around the larger individual quarries.
    for(let k=-4;k<=4;k++){
      line('M-455 '+(88*k)+'h910',2.4,'#181b2c94')
      line('M'+(94*k)+' -455v910',2.4,'#181b2c94')
    }
  })
}

export function wheelPlate(g,i,w,h){
  g.translate(w/2,h/2)
  g.scale(w/1024,h/1024)
  const p=paint(g)
  p.tile(ink,-512,-512,1024,1024,0)
  if(!i)evangelists(p)
  else story(p,i)
}
