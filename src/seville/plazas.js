import {gradas} from './gradas.js'
import {heightAt} from '../landscape/terrain.js'
import {horizon} from './horizon.js'
import {material} from '../architecture/materials.js'
import {face,front,sill,house,base,cornice,opening,roof,alba,ocre,dark,pale,iron,pair} from './frontages.js'
import {archbishop,convent,alcazar,lonja} from './plazaBuildings.js'
import {standard,shafts,triunfo} from './triunfo.js'
import {tram} from './tranvia.js'
import {arch,arc} from './cutwork.js'
import {placed} from '../core/placement.js'
import {archBand} from '../architecture/geometry/stock.js'

// The long lines of the cathedral, Lonja and Alcázar anchor the plan.
// Rounded surveys of surviving streets © OpenStreetMap contributors,
// https://www.openstreetmap.org/copyright . Street mouths follow the
// earlier narrow alignments at Génova and Mateos Gago. See Guía de
// Arquitectura de Sevilla (Junta de Andalucía), pp. 134–135, and
// A. Martín's Plano de Sevilla. The plaza lacks the later Lafita fountain.
const flags=material('paving','#c0b29e'),road=material('sett','#998c7c')

function kerb(s,a,b,depth){
  const f=face(s,a,b),w=f.width
  f.box(0,.005,-depth/2,w,.079,depth,flags)
  const n=Math.ceil(w/1.21)
  for(let j=0;j<n;j++)f.box(w*((j+.5)/n-.5),.035,0,w/n-.012,.109,.286,j%4===1?'#b7a58d':'#c9b9a1')
  f.box(0,.006,.24,w,.019,.239,dark)
  for(let j=0;j<n;j+=8){
    const u=w*((j+.5)/n-.5)
    f.box(u,.018,.286,.516,.023,.294,'#574b3f')
    for(const k of pair)f.box(u,.029,.286+k*.138,.548,.026,.038,iron)
    for(let t=-5;t<=5;t++)f.box(u+.046*t,.031,.286,.019,.022,.27,iron)
  }
}

// Staggered stone joints and dressed marginal strips pick out the walks
// along the Gradas. The steps stay below the open cathedral thresholds.
function grades(f,length,depth){
  const n=Math.ceil(length/1.197),m=Math.round(depth/.797),w=length/n,d=depth/m
  const colours=['#c4b7a0','#c8b79f','#c5b49c','#cabda8','#ccbca5','#c7b9a3']
  for(let j=0;j<m;j++){
    const shift=j%2===0?0:.5
    for(let i=0;i<n+shift;i++){
      const x=Math.max(i-shift,0),X=Math.min(i-shift+1,n)
      f.box((x+X-n)*w/2,.053,-(j+.5)*d,w*(X-x)-.008,.037,d-.009,
        colours[(i*3+j*5+i*j+Math.floor(i/2))%colours.length])
    }
  }
  for(const v of [.18,depth-.18]){
    for(let i=0;i<n;i++)f.box(w*(i+.5-n/2),.068,-v,w-.012,.037,.226,'#ad9c86')
  }
}

function paving(s,fixed){
  s.box(15,-.024,11,350,.047,374,road)
  const terraces=[
    [53.5,-76.89,7,50.22],[61.361,-37.778,18.722,25.824],
    [62.083,22.726,15.992,14.332],[66.41,45,10.21,30],
    [6.5,67.34,113,5.57],[10.41,54,21.87,31],[-50.5,55.56,5,15.962],
    [68.023,-20.864,13.148,20.34],[66.03,-6,21,13.631],[66.33,7,21.61,13.538]
  ]
  terraces.forEach(([x,z,w,d],i)=>s.box(x,.011+i*.0014,z,w,.078,d,flags))
  for(const [a,b,depth] of [
    [[-69.497,-102.52],[-69.497,40],1.596],
    [[57,-102.87],[-69.497,-102.87],1.607],
    [[57,-51.56],[57,-101.89],2.324],
    [[-64,-110.98],[56,-110.98],3.72],
    [[-82.621,-60],[-82.621,-98],2.5],
    [[-82.621,55],[-82.621,-53.87],2.5],
    [[69.071,-59.27],[128,-47.418],2.71],
    [[71.077,-94],[69.071,-59.27],2.088],
    [[-48,69.8],[64,69.8],2.017],
    [[92.64,40.128],[114.34,81.83],4.1],
    [[83.079,18.07],[92.64,40.128],3.794],
    [[89.55,-3.4],[83.079,18.07],3.467],
    [[110.998,-15.589],[89.55,-3.4],4.128]
  ])kerb(s,a,b,depth)
  gradas(fixed)
  grades(face(fixed,[-66.1,-100.09],[-66.1,40.087]),140.177,8.06)
  grades(face(fixed,[55.888,-100.09],[-58.04,-100.09]),113.928,8.06)
  grades(face(s,[55.981,-52.482],[55.981,-92.03]),39.548,5.986)
  grades(face(s,[-45.06,69.646],[63.78,69.646]),108.84,4.589)
  for(const [a,b] of [[-98,-52.668],[-44.663,-28],[-18,-8],[8,18],[28,38]]){
    shafts(fixed,[-67.934,a],[-67.934,b],{terrace:true})
  }
  for(const [a,b] of [[-64,-9],[2,54]])shafts(fixed,[a,-100.329],[b,-100.329],{terrace:true})
  shafts(fixed,[55.627,-98],[55.627,-55])
  shafts(fixed,[70.473,-46],[70.473,-27])
  shafts(fixed,[71.782,30],[71.782,62])
  for(const [a,b] of [[-45,4],[17,63]])shafts(fixed,[a,69.147],[b,69.147])
  for(const [a,b] of [
    [[-42,100],[-18,90]], [[-8,86],[13,77]], [[21,81],[29,100]],
    [[33,112],[43,136]]
  ])shafts(fixed,a,b,{spacing:3.662})
}

// The local track alignment is an interpretation of the electric tram
// visible at Placentines and Alemanes in the 1908 photograph. The rails
// run through the setts. Round the corners with tangent quadratic spans.
function tranvia(s){
  const corners=[[-126,-97],[-79,-106.501],[64.146,-106.501],[64.146,-53.14],
    [80.217,-38],[81.663,35],[81.107,60],[32,82],[51,132],[61,158]]
  const mix=([x,z],[X,Z],t)=>[x+t*(X-x),z+t*(Z-z)]
  const near=(p,q)=>mix(p,q,Math.min(.407,13/Math.hypot(q[0]-p[0],q[1]-p[1])))
  const track=[corners[0]]
  for(let j=1;j<corners.length-1;j++){
    const p=corners[j],a=near(p,corners[j-1]),b=near(p,corners[j+1])
    for(let i=0;i<=12;i++)track.push(mix(mix(a,p,i/12),mix(p,b,i/12),i/12))
  }
  track.push(corners.at(-1))
  for(let j=1;j<track.length;j++){
    const f=face(s,track[j-1],track[j])
    for(const k of pair){
      f.box(0,.002,k*.496,f.width+.056,.014,.153,'#574d42')
      f.box(0,.009,k*.516,f.width+.051,.013,.067,'#918e80')
    }
    f.box(0,5.834,0,f.width+.022,.021,.021,iron)
  }
  for(const x of [-60,-42,-24,-12,6,15,30,48]){
    s.beam(x,6.224,-114,x,5.835,-106.501,.017,iron)
    s.beam(x,5.835,-106.501,x,6.224,-92,.017,iron)
  }
  // Span wires are tied to masonry in the narrow sections. Over the
  // open square the wire hangs from iron cantilevers on the kerb.
  function hanger(x,z,mast){
    let nearest=Infinity,pt
    for(let i=1;i<track.length;i++){
      const a=track[i-1],b=track[i],dx=b[0]-a[0],dz=b[1]-a[1]
      const t=((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz)
      const q=mix(a,b,Math.max(0,Math.min(1,t))),d=Math.hypot(x-q[0],z-q[1])
      if(d<nearest){pt=q;nearest=d}
    }
    const f=face(s,[x,z],pt),u=f.width*.5
    if(mast){
      f.cyl(-u,3.431,0,.071,.119,6.816,iron,12)
      f.obstacle(-u,0,.34,.34)
      f.cyl(-u,.711,0,.144,.189,1.363,iron)
      for(const y of [.21,1.384,6.08,6.744])f.cyl(-u,y,0,.186,.186,.113,iron)
      f.ball(-u,6.936,0,.094,.164,.094,iron)
      f.beam(-u,6.813,0,u,5.844,0,.019,iron)
      f.beam(-u,5.132,0,u*.3,6.111,0,.062,iron)
      f.box(0,6.125,0,f.width+.269,.051,.057,iron)
      f.cyl(u,5.976,0,.026,.026,.317,iron)
    }else{
      f.beam(-u,6.212,0,u,5.838,0,.021,iron)
    }
    f.cyl(u,5.862,0,.076,.081,.049,'#6f6351',8)
  }
  for(const [x,z] of [[74,-103],[73,-85],[73,-63],[83,-59],[93,-1],[86,18],[95,36]]){
    hanger(x,z,false)
  }
  for(const [x,z] of [[78.882,-33.233],[77.851,-15.08],[76.138,49.224],
    [72.414,59.62],[56.247,68.937],[37.636,72.361],[30.269,88.147],
    [37.621,105.673],[44.786,124.043],[59.54,136.524]]){
    hanger(x,z,true)
  }
}

function eslava(s){
  const oak=material('wood','#4d3022')
  const stone=material('weatheredAshlar','#d5be9b')
  s.box(0,1.544,.104,3.629,3.046,.219,oak)
  arc(s,0,3.038,.104,3.636,2.242,.225,oak)
  for(let i=0;i<5;i++){
    const r=1.833+i*.131,z=.176+i*.104
    arch(s,0,3.047,z,2*r,2.275+i*.142,.173,i%2?stone:pale)
    for(const k of pair){
      s.cyl(k*r,1.634,z,.076,.081,2.746,i%2?stone:pale,12)
      s.box(k*r,.252,z,.157,.464,.194,stone)
      s.box(k*r,3.031,z,.173,.15,.245,pale)
    }
  }
  for(const k of pair){
    s.box(k*2.492,2.976,.122,.283,5.875,.408,stone)
    s.box(k*2.283,3.004,.438,.992,.158,.689,pale)
    s.box(k*1.796,.434,.473,.247,.807,.541,dark)
    s.box(k*.078,1.598,.248,.086,3.134,.137,oak)
    for(const y of [1.438,2.3]){
      s.box(k*.293,y,.269,.183,.273,.07,iron,0,Math.PI/4)
      for(const dir of pair)archBand(s,k*.293,y,.337,.097,.119*dir,.031,'#b39561')
    }
  }
  for(let j=-8;j<=8;j++){
    const x=j*.199,h=3.049+2.115*(1-Math.abs(j/9)**1.56)
    s.box(x,h*.494,.226,.014,h*.968,.014,'#382319')
    for(let y=.22;y<h-.154;y+=.297)s.ball(x,y,.242,.037,.037,.047,'#867051')
  }
}

function shops(s){
  // Old Colegio de San Miguel. Its porter's gate interrupts the relatively
  // plain two-storey wall opposite the west end of the cathedral.
  const school=front(s,[-84.403,54],[-84.403,6])
  base(school,9.873,alba,13)
  roof(school,9.873,48,13)
  cornice(school,9.874,48,ocre)
  eslava(placed(sill(school,5.626,5.35),5.626,0,0,0))
  for(let n=-5;n<=5;n++){
    const x=n*4.207
    if(Math.abs(x-5.626)>3.75)opening(school,x,1.44,1.316,2.059,{bars:true,trim:ocre})
    opening(school,x,6.281,1.378,2.367,{bars:true,trim:ocre,worked:true})
  }
  for(let n=0;n<3;n++)school.box(5.626,5.713+n*.181,.17,5.816-.391*n,.143,.427,pale)
  const plots=[
    [[-84.403,6],[-84.403,-12],3,5], [[-84.403,-12],[-84.403,-23],4,3],
    [[-84.403,-23],[-84.403,-35],3,3], [[-84.403,-35],[-84.403,-53],3,5],
    [[-84.403,-61],[-84.403,-74.5],3,4], [[-84.403,-74.5],[-84.403,-86.5],4,3],
    [[-84.403,-86.5],[-84.403,-98],3,3], [[-84.403,65],[-84.403,54],3,3],
    [[-70,-114],[-54,-114],3,4], [[-54,-114],[-40,-114],4,4],
    [[-40,-114],[-26,-114],3,4], [[-26,-114],[-10,-114],4,4],
    [[-2,-114],[7,-114],3,3], [[7,-114],[17,-114],3,3],
    [[25,-114],[37,-114],4,4], [[37,-114],[48,-114],3,3],
    [[48,-114],[59,-114],4,3], [[59,-114],[64,-108],3,2],
    // First two houses demolished for the Mateos Gago widening. The
    // narrow dogleg precedes the post-1923 chamfered corner.
    [[137,-48],[119,-29.3],3,6],[[119,-29.3],[119,-23.3],3,2],
    [[122,-23.3],[133,-23.3],3,3],[[133,-18.75],[125,-18.75],3,2],
    [[121,-18.75],[121,-14.6],3,1]
  ]
  plots.forEach(([a,b,h,n],i)=>house(front(s,a,b),i,h,n,{
    portico:i>=9&&i<=15,stores:i<18,depth:i>=19?4.813:11
  }))
  house(front(s,[52,147],[44,150]),3,3,2,{stores:false})
  house(front(s,[44,150],[11,164]),2,3,8,{stores:false})
  house(front(s,[64,178],[52,147]),1,3,8,{stores:false})
}

// Each segment spans only the opening between the last two solid houses.
// The simple masses behind the turn catch the sightline along the street.
export const junctions=[
  [[-86,-98],[-86,-114]],       // García de Vinuesa
  [[-86,-114],[-69,-114]],      // Génova
  [[-86,-53],[-86,-62]],        // Bayona
  [[-11,-116.27],[-1,-116.27]], // Hernando Colón
  [[16,-116.27],[26,-116.27]],  // Álvarez Quintero
  [[63,-109],[74,-109]],        // Placentines
  [[130,-50],[138,-48]],        // Don Remondo
  [[122,-25],[122,-17]],        // Mateos Gago
  [[122,-16],[120,-11]],        // Santa Marta
  [[66,155],[53,152]],          // Miguel de Mañara
  [[50,148],[34,131]],          // Santo Tomás
  [[-86,64],[-86,82]],          // Almirantazgo
  [[-86,82],[-48,82]],          // Gran Capitán
  [[-48,82],[-35,104]]
]
function limits(s){
  for(const [a,b] of junctions){
    const f=face(s,a,b)
    f.obstacle(0,0,f.width+.61,.484)
  }
  const masses=[
    [-80,-151,62,14,14],[-115,-122,43,13,32],[-132,-94,22,12,24],
    [-109,-35,26,11,32],[-120,-64,24,12,28],[-87,-134,8,13,34],
    [-70,-135,12,14,21],[-9,-145,54,12,14],[59,-143,46,12,13],
    [23,-153,35,12,12],[-42,-150,19,12,12],[71,-157,31,13,16],
    [80,-130,18,11,22],[130,-87,19,14,34],[158,-57,27,14,53],
    [156,-1,26,11,31],[175,-27,13,14,32],[128,12,27,12,21],
    [173,65,15,14,24],[121,128,40,8,19],[97,177,24,9,31],
    [53,181,43,12,18],[-52,126,27,13,81],[-108,99,54,11,42],[-91,120,32,13,9],
    [-136,65,16,9,53],[-77,143,52,13,17]
  ]
  for(const [x,z,w,h,d] of masses){
    const g=placed(s,0,0,0,heightAt(x,z))
    g.box(x,h/2-.65,z,w,h+1.3,d,alba)
    s.obstacle(x,z,w,d)
    g.box(x,h,z,w+.5,.43,d+.4,'#a65d43')
    for(const k of pair){
      for(let i=2;i<w;i+=4)for(let y=2.3;y<h-1;y+=3.66){
        g.box(x-w/2+i,y,z+k*d/2,1.23,1.988,.09,'#695747')
      }
      for(let i=2;i<d;i+=4)for(let y=2.3;y<h-1;y+=3.66){
        g.box(x+k*w/2,y,z-d/2+i,.09,1.988,1.23,'#695747')
      }
    }
  }
}

export function plazas(s,street){
  paving(street,s)
  tranvia(street)
  tram(s)
  shops(s)
  lonja(s,street)
  archbishop(s)
  convent(s)
  alcazar(s)
  triunfo(s,street)
  for(const [x,z,n] of [[-70,-94],[-70,-55],[-70,-31],[-70,11],[-66,39],[-46,71],
    [-7,72],[20.3,72],[66.6,68],[73,41],[74,-28],[72,-49],[93.61,-52.34,2],
    [106.194,-49.821,2],[116,-16.089],[61,-92],[49,-103],[-21,-103],[-54,-103]]){
    standard(s,x,z,n)
  }
  limits(s)
  horizon(s)
}
