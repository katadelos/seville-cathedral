import {silleria} from './silleria.js'
import {organ} from './organ.js'
import {reliefColour} from '../architecture/materials.js'
import {remedios} from './remedios.js'
import {portraitBust} from '../architecture/ornament/figureRelief.js'
import {revolve} from '../architecture/geometry/surfaces.js'
import {alabasters} from './chapels.js'
import {arch} from './cutwork.js'
import {pi,sides,iron,bronze,gold,leaf,burnished,dark,walnut,stone,cream,
  frame,cross,cartouche,crest,processionalScreen} from './metalwork.js'

function retrochoir(f){
  remedios(f)
  f.box(0,.219,1.481,6.51,.191,3.146,cream)
  f.obstacle(0,.748,14,.995)
  f.obstacle(0,1.67,4.53,1.228)
  // The low iron rail returns to the two piers, leaving the central
  // wicket clear. The dark reading desk hangs off the northern end.
  for(const k of sides){
    const g=frame(f,k*4.303,3.368)
    for(const y of [.198,.452,1.249])g.box(0,y,0,6.797,.086,.094,iron)
    for(let i=-21;i<=21;i++){
      const u=i*.16
      g.cyl(u,.726,0,.019,.024,1.117,iron,7)
      if(i%5===0){
        g.cyl(u,.74,0,.033,.04,1.261,iron,7)
        g.ball(u,1.41,0,.056,.081,.054,gold)
      }
    }
    g.obstacle(0,0,6.794,.093)
  }
  const stand=frame(f,-6.383,2.31)
  stand.cyl(0,1.176,0,.151,.123,2.121,iron,8)
  stand.cyl(0,1.832,0,.733,.099,.711,iron,8)
  stand.cyl(0,2.821,0,.711,.712,1.307,iron,8)
  for(const y of [2.129,3.464])stand.cyl(0,y,0,.774,.781,.128,bronze,8)
  for(let i=0;i<8;i++)cartouche(frame(stand,0,0,pi*(i+.5)/4),0,2.786,.68,.209,.442,bronze)
  stand.obstacle(0,0,1.221,1.221)
  for(let i=0;i<9;i++)stand.box(.953+i*.254,.254+(8-i)*.211,0,.264,.194,.731,walnut)
  for(const k of sides){
    stand.beam(.723,2.941,k*.326,3.21,.959,k*.326,.063,iron)
    stand.beam(.723,2.012,k*.326,3.21,.182,k*.326,.131,walnut)
    for(let i=0;i<5;i++)stand.box(.947+i*.501,2.368-.386*i,k*.326,.033,.957,.032,iron)
  }
  stand.obstacle(2.062,0,2.719,.721)
}

// On the aisle face, three jasper arches carry an apron of carved consoles and a projecting
// gallery. The western bay has an iron screen under the same apron.
function organGallery(f){
  // The triple red jasper arcade has a second, shallow order on the
  // back wall, behind the four free columns. The woodcarving is in organ.js.
  const red={role:'marble',tint:'#b96b4a'},peach={role:'marble',tint:'#e9b292'}
  const grey={role:'marble',tint:'#423f43'},honey={role:'marble',tint:'#c28050'}
  const w=8.679
  f.box(0,.206,.852,w,.168,1.772,red)
  f.box(0,.368,.768,w,.16,1.592,honey)
  f.box(0,.447,.756,w,.054,1.581,peach)
  for(let j=-6;j<=6;j++){
    const x=j*.622
    f.box(x,.479,.708,.603,.011,.591,grey)
    f.box(x,.486,.708,.366,.014,.366,peach,pi/4)
    f.box(x,.497,.708,.201,.014,.201,red,pi/4)
  }
  f.obstacle(0,.822,w,1.675)
  f.box(0,2.648,.038,w,4.361,.18,red)
  for(const k of sides){
    f.box(k*4.208,2.731,.672,.312,4.546,1.341,red)
    f.box(k*4.201,2.582,1.362,.277,4.168,.094,grey)
    for(const j of sides)f.box(k*4.201+.138*j,2.619,1.421,.031,4.166,.045,peach)
    for(const y of [1.241,2.446,3.623,4.498])f.ball(k*4.201,y,1.456,.071,.121,.024,honey)
  }
  for(const x of [-3.933,-1.311,1.311,3.933]){
    const profile=[[.514,.241],[.569,.252],[.62,.226],[.664,.217],[.714,.232],[.771,.201],
      [.865,.194],[2.037,.191],[3.346,.16],[3.429,.175],[3.48,.164],[3.528,.216],[3.563,.23]]
    revolve(f,reliefColour(honey),profile,{x,z:1.178,steps:96,range:65,caps:true,
      creases:[1,3,5,6,8,9,10],radius:(r,a,y)=>y>=.865&&y<=3.346?r+.009*Math.cos(24*a):r})
    f.box(x,.511,1.178,.546,.095,.541,grey)
    f.box(x,2.048,.189,.354,3.186,.22,honey)
    f.box(x,3.996,1.063,.405,1.198,.403,red)
    for(const [y,h,b,c] of [[3.582,.078,.422,bronze],[3.637,.044,.471,grey],
      [3.69,.068,.497,peach],[3.749,.053,.534,red],[3.814,.075,.571,peach]])
      f.box(x,y,1.172,b,h,b,c)
    for(let i=0;i<20;i++){
      const a=i*pi/10
      f.ball(x+.198*Math.sin(a),3.541,1.178+.198*Math.cos(a),.029,.053,.028,leaf)
    }
  }
  for(const [y,h,b,c] of [[3.374,.183,.283,honey],[3.486,.074,.346,peach],
    [4.619,.136,1.331,red],[4.737,.092,1.364,peach],[4.854,.149,1.302,honey],
    [4.969,.128,1.368,red],[5.059,.071,1.329,grey],[5.137,.088,1.409,peach]])
    f.box(0,y,b/2,w,h,b,c)
  for(let j=-1;j<=1;j++){
    const x=2.622*j
    for(const [width,z,d,c] of [[2.589,1.042,.493,honey],[2.503,1.321,.114,peach],
      [2.382,1.367,.073,grey],[2.264,1.308,.133,peach],[2.124,1.168,.277,red],[2.026,1.128,.264,grey]])
      arch(f,x,3.794,z,width,width*.329,d,c,true)
    for(const k of sides)for(let j=1;j<6;j++){
      const t=.254*j
      f.box(x+1.153*k*Math.sin(t),3.794+.755*Math.cos(t),1.406,.014,.166,.013,honey,0,-k*t)
    }
    for(const [w,z,c] of [[2.449,.201,grey],[2.298,.22,peach],[2.161,.198,grey]])
      arch(f,x,3.483,z,w,w*.352,.146,c,true)
    cartouche(f,x,3.879,.259,.334,.202,peach)
    f.ball(x,3.873,.199,.329,.202,.057,grey)
    for(let i=-2;i<=2;i++)for(let t=0;t<2;t++){
      const u=x+i*.491,v=.402+.496*t
      f.box(u,4.562,v,.479,.105,.471,honey)
      f.box(u,4.489,v,.403,.045,.389,grey)
      f.box(u,4.458,v,.299,.039,.299,red)
      f.ball(u,4.409,v,.074,.086,.074,leaf)
    }
  }
  for(let j=-3;j<=3;j++){
    const x=1.311*j,y=j%2?4.442:4.533
    if(j%2){
      cartouche(f,x,4.327,1.295,.263,.221,peach)
      f.ball(x,4.327,1.282,.215,.188,.094,grey)
    }
    f.box(x,y,1.381,.236,.235,.128,peach)
    for(const k of [-1,0,1])f.box(x+k*.069,y,1.449,.035,.196,.027,grey)
    for(const [h,b,q,c] of [[4.694,.442,.291,red],[4.788,.496,.356,peach],
      [4.904,.537,.373,honey],[5.049,.716,.477,red],[5.143,.777,.547,peach]])
      f.box(x,h,1.229,b,.12,q,c)
    f.box(x,5.054,1.466,.703,.095,.039,grey)
    for(let i=-2;i<=2;i++)f.ball(x+i*.137,5.051,1.492,.034,.036,.017,peach)
  }
  for(const k of sides){
    const x=k*1.031
    f.box(x,1.578,.279,.959,2.227,.102,dark)
    for(const t of sides){
      f.box(x+t*.549,1.593,.231,.156,2.334,.211,peach)
      for(let j=0;j<5;j++){
        const u=x+t*.232,y=.71+j*.434
        f.box(u,y,.335,.407,.391,.039,grey)
        for(const [w,z,c] of [[.267,.372,leaf],[.212,.391,walnut],[.158,.415,bronze]])
          f.box(u,y,z,w,w,.033,c,0,pi/4)
        f.ball(u,y,.444,.044,.044,.028,leaf)
      }
      f.cyl(x+t*.41,2.837,.243,.076,.121,.211,peach)
    }
    for(const v of [2.644,2.719])f.box(x,v,.31,1.241,.062,.164,honey)
    arch(f,x,2.773,.247,.751,.343,.231,peach,true)
    cartouche(f,x,2.885,.321,.229,.243,honey)
    f.ball(x,2.874,.258,.207,.221,.088,grey)
    for(const t of sides){
      const u=k*2.855+t*.651
      for(const [w,z,c] of [[.153,.166,grey],[.093,.237,honey]])f.box(u,1.929,z,w,2.817,.089,c)
      for(const y of [.622,3.255])f.box(u,y,.212,.237,.183,.235,peach)
      f.box(u,1.942,.266,.148,.224,.048,peach,0,pi/4)
      f.box(u,1.942,.301,.091,.119,.061,grey,0,pi/4)
    }
    cartouche(f,2.855*k,2.104,.221,.444,.728,peach)
    f.box(2.855*k,2.092,.183,.554,1.27,.104,grey)
    crest(f,2.855*k,2.949,.252,.479,honey)
    f.ball(k*2.855,2.1,.211,.322,.556,.079,grey)
    portraitBust(f,{x:k*2.855,y:2.215,z:.321,scale:.864,bow:.119,colour:peach,detail:0})
    crest(f,k*2.855,1.858,.449,.287,honey)
    for(const j of [-1,0,1]){
      f.box(k*2.855,1.676+.058*j,.307,.51+j*.044,.063,.162,peach)
      f.box(k*2.855,1.138+.097*j,.196,.144,.127,.081,grey,0,pi/4)
    }
    for(const t of sides)for(const y of [1.535,2.738]){
      cartouche(f,2.855*k+t*.191,y,.236,.128,.143,honey)
      f.ball(2.855*k+t*.191,y,.297,.041,.046,.037,leaf)
    }
  }
  cartouche(f,0,2.013,.258,.338,.639,grey)
  f.box(0,2.031,.205,.424,1.006,.229,peach)
  f.cyl(0,1.673,.369,.232,.131,.182,grey,10)
  f.cyl(0,1.768,.369,.244,.244,.051,bronze,10)
  cross(f,0,1.814,.375,.521,burnished)
}

export function choir(s){
  const back=-18.58
  s.box(back,3.81,0,.781,7.38,14.83,stone)
  s.obstacle(back,0,.78,14.83)
  retrochoir(frame(s,back-.38,0,-pi/2))
  processionalScreen(frame(s,2,0,pi/2),false)
  for(const k of sides){
    s.box(-8.16,3.77,7.472*k,20.91,7.31,1.354,stone)
    s.obstacle(-8.16,7.472*k,20.91,1.354)
    const exterior=frame(s,-14.931,8.165*k,k===1?0:pi)
    alabasters(exterior,k)
    organGallery(frame(s,-4.03,8.13*k,k===1?0:pi))
    organ(frame(s,-4.03,7.592*k),k)
  }
  silleria(s)
}
