import {heightAt} from '../landscape/terrain.js'
import {placed} from '../core/placement.js'
import {material} from '../architecture/materials.js'
import {archBand,stockLoft} from '../architecture/geometry/stock.js'
import {column} from '../architecture/classical/orders.js'
import {drapedStatue} from '../architecture/ornament/figureRelief.js'
import {front,house,base,roof,cornice,balcony,opening,portal,alba,ocre,almagra,
  pale,dark,iron,cedar,tile,lime,stone,pair} from './frontages.js'

const sandstone=stone('#ccaf82'),cream=stone('#efdbb7'),red=lime('#b55a46')
const pi=Math.PI

// Palette and profiles of the surviving palace, convent, Lonja and
// city walls follow Oxford Street View projections from Cardenal Lluch
// (37.386077, -5.992133), the Archivo (37.385090, -5.992376) and the
// Puerta del León (37.384756, -5.992483). Modern infill is excluded.
function escutcheon(g,x,y,z,r){
  const f=placed(g,x,z,0,y)
  f.ball(0,0,0,r,.994*r,.192*r,pale)
  for(let i=0;i<14;i++){
    const a=i*pi/7
    f.ball(r*.88*Math.cos(a),r*.88*Math.sin(a),r*.136,.14*r,.143*r,.097*r,cream)
  }
  f.box(0,.106*r,r*.178,r*1.035,1.067*r,.182*r,cream)
  f.ball(0,-.329*r,.229*r,.516*r,.37*r,.089*r,cream)
  for(const k of pair){
    for(const l of pair)f.ball(k*.257*r,.248*l*r,.29*r,.092*r,.151*r,.034*r,sandstone)
    f.beam(k*.27*r,.972*r,0,k*.512*r,1.43*r,0,.134*r,pale)
  }
  f.box(0,1.067*r,.097*r,r,.134*r,.2*r,cream)
  f.ball(0,1.297*r,.091*r,.166*r,.203*r,.129*r,pale)
}

function dentils(f,w,y,z,spacing,c){
  const count=Math.round(w/spacing)
  for(let i=0;i<count;i++){
    const x=w*((i+.5)/count-.5)
    f.box(x,y,z,.43*spacing,.28*spacing,.366*spacing,c)
    f.box(x,y-.22*spacing,z-.06*spacing,.34*spacing,.166*spacing,.2*spacing,c)
  }
}

function cross(f,x,y,z,k,c){
  f.box(x,y+.58*k,z,.086*k,1.16*k,.088*k,c)
  f.box(x,y+.796*k,z,.712*k,.084*k,.086*k,c)
  for(const side of pair)f.ball(x+side*.357*k,y+.796*k,z,.07*k,.07*k,.07*k,c)
}

function urn(f,x,y,z,k){
  f.box(x,y+.16*k,z,.52*k,.32*k,.52*k,pale)
  f.cyl(x,y+.4*k,z,.165*k,.261*k,.19*k,cream)
  f.ball(x,y+.735*k,z,.288*k,.334*k,.288*k,sandstone)
  f.cyl(x,y+.942*k,z,.302*k,.285*k,.091*k,cream)
  f.cyl(x,y+1.105*k,z,.112*k,.254*k,.25*k,pale)
  f.ball(x,y+1.297*k,z,.109*k,.129*k,.109*k,cream)
}

function spiral(f,x,y,z,r,sign){
  let u=x+sign*r,v=y
  for(let i=1;i<=33;i++){
    const a=i*.302,d=r*(1-.87*i/33)
    const U=x+sign*d*Math.cos(a),V=y+d*Math.sin(a)
    f.beam(u,v,z,U,V,z,.145,cream)
    u=U; v=V
  }
  f.ball(x,y,z,.145,.134,.174,pale)
}

// Juan Antonio Blanco and Lorenzo Fernández de Iglesias' portal. The
// upper order narrows towards the escutcheon. Each pair has its own
// plinth and two projections in the entablature.
function palacePortal(f){
  f.box(0,5.26,.132,9.61,10.53,.356,sandstone)
  f.box(0,11.036,.083,6.067,2.635,.487,sandstone)
  const gate=placed(f,0,.289,0,0)
  portal(gate,0,4.04,3.58,cream,material('wood','#483528'))
  cornice(gate,6.333,9.856,cream,.455)
  gate.box(0,5.99,.334,9.78,.414,.65,pale)
  gate.box(0,6.578,.453,9.696,.198,.991,pale)
  for(const k of pair){
    for(const [u,z] of [[2.84,.664],[4.075,.367]]){
      const x=u*k
      gate.box(x,.68,z,1.104,1.36,1.057,sandstone)
      for(const y of [.165,1.335,5.733,6.229,6.584])gate.box(x,y,z,1.274,.204,1.283,cream)
      column(gate,{x,z,y:1.43,height:4.245,radius:.367,order:'composite',colour:'#ddc39d',trim:'#ecd8b1'})
      gate.box(x,5.941,z,1.133,.482,1.13,pale)
      gate.ball(x,5.94,z+.58,.193,.189,.107,sandstone)
      for(let j=0;j<8;j++){
        const t=j*pi/4
        gate.ball(x+.21*Math.cos(t),5.94+.153*Math.sin(t),z+.586,.074,.055,.073,cream)
      }
    }
    for(const [u,z] of [[1.90,.509],[2.785,.298]]){
      const x=u*k
      gate.box(x,7.218,z,.822,1.289,.829,pale)
      gate.box(x,7.827,z,.909,.19,.92,cream)
      column(gate,{x,z,y:7.931,height:3.56,radius:.247,order:'corinthian',colour:'#dbc39c',trim:'#ecd4aa'})
      gate.box(x,11.673,z,.957,.456,.962,pale)
      gate.box(x,11.949,z,1.079,.148,1.077,cream)
    }
    urn(gate,k*4.098,6.688,.457,1.32)
    urn(gate,k*2.879,12.028,.319,1.264)
    spiral(gate,k*1.431,12.627,.59,.69,k)
    spiral(gate,k*1.732,5.21,.372,.47,k)
    spiral(gate,k*3.839,8.895,.367,.525,k)
    drapedStatue(gate,{x:k*3.371,y:6.712,z:.765,height:1.879,look:-.56*k,
      twist:-.194*k,step:.06,colour:cream})
    escutcheon(gate,k*2.548,7.233,1.205,.526)
    for(let i=0;i<13;i++){
      gate.box(k*(4.61+.089*(i%2)),.434+i*.461,-.022,.581,.437,.316,pale)
      const t=i*.155
      gate.ball(k*(1.638+.286*Math.cos(9*t)),5.509+.263*Math.sin(9*t),.404,
        .082,.118,.095,pale)
    }
    for(let i=0;i<10;i++){
      const t=i/9
      gate.ball(k*(3.216+.942*t),10.917-2.037*t,.344,.21-.079*t,.249,.137,pale)
    }
  }
  opening(placed(gate,0,.024,0,0),0,6.735,2.353,3.994,{trim:cream,top:true})
  balcony(gate,0,6.695,.342,3.67,1.065,1.073,true)
  archBand(gate,0,11.213,.47,1.864,.928,.238,cream)
  archBand(gate,0,11.213,.402,2.073,1.145,.176,pale)
  gate.ball(0,12.489,.468,.97,1.241,.304,sandstone)
  gate.ball(0,12.45,.747,.624,.829,.178,pale)
  escutcheon(gate,0,12.544,.953,.614)
  escutcheon(gate,0,5.998,.982,.663)
  escutcheon(gate,0,11.317,.537,.451)
  dentils(gate,9.62,6.065,.999,.328,cream)
  gate.cyl(0,13.469,.454,.691,.849,.178,pale)
  gate.ball(0,13.693,.454,.49,.195,.331,cream)
  cross(gate,0,13.805,.467,.962,iron)
  gate.obstacle(0,.723,9.35,1.478)
}

export function archbishop(s){
  const f=front(s,[71,-61],[131,-49]),w=f.width
  base(f,11.856,red,17)
  cornice(f,11.872,w,almagra)
  roof(f,11.978,w,13.36)
  dentils(f,w,11.533,.122,.781,almagra)
  f.box(0,5.781,.1,w,.32,.296,alba)
  f.box(0,6.181,.094,w,.291,.453,almagra)
  f.box(0,11.162,.1,w,.523,.296,alba)
  f.box(0,10.876,.097,w,.103,.451,pale)
  for(const k of pair){
    for(let j=0;j<=6;j++){
      const x=k*(4.657+4.19*j)
      for(const [y,h] of [[3.249,4.698],[8.594,4.68]]){
        f.box(x,y,.082,.628,h,.327,pale)
        f.box(x,y,.219,.426,h-.577,.083,alba)
        for(const i of pair){
          f.box(x,y+i*(h/2-.134),.133,.805,.245,.391,pale)
          f.box(x,y+i*(h/2-.299),.151,.764,.093,.444,cream)
        }
      }
      f.box(x,5.803,.219,.976,.49,.272,cream)
      f.box(x,5.746,.36,.275,.416,.082,pale)
    }
    for(let j=0;j<6;j++){
      const x=k*(6.753+4.19*j)
      opening(f,x,1.186,1.911,3.892,{bars:true,worked:true,trim:pale})
      opening(f,x,6.329,2.043,4.014,{rail:2.717,worked:true,trim:pale})
      // Esparto blinds just above each pair of glazed doors.
      const drop=[.58,1.194,.864,.369,.733,1.317][j]
      for(const l of pair){
        f.box(x+l*.511,10.343-drop/2,.194,.917,drop,.067,'#bca27f')
        f.box(x+l*.511,10.328-drop,.218,.977,.074,.073,cedar)
        for(let i=0;i<drop/.104;i++)f.box(x+l*.511,10.361-i*.104,.233,.934,.023,.023,'#94775c')
      }
      escutcheon(f,x,5.642,.374,.422)
      for(const m of pair)f.box(x+m*1.166,3.147,.103,.102,4.417,.273,pale)
    }
    const u=k*10.851
    f.box(u,13.298,-2.279,2.313,1.917,3.443,alba)
    const dormer=placed(f,u,-.561,0,0)
    opening(dormer,0,12.432,1.019,1.52,{trim:almagra,bars:true})
    for(const hand of pair)dormer.box(hand*.935,13.417,.136,.155,1.657,.264,almagra)
    archBand(dormer,0,14.133,.124,1.213,.51,.156,almagra)
    archBand(dormer,0,14.133,.124,1.113,.391,.115,pale)
  }
  palacePortal(f)
  // At the return towards Placentines the windows run along the alley.
  const side=front(s,[73,-94],[71,-61])
  base(side,10.826,red,11)
  cornice(side,10.824,side.width,alba)
  for(let i=-3;i<=3;i++){
    opening(side,i*4.57,1.659,1.496,2.952,{bars:true})
    opening(side,i*4.57,6.296,1.601,2.913,{rail:2.514})
  }
  house(front(s,[73,-116],[73,-94]),5,3,6)
}

// The five blind arches do not have equal spans. The fifth stops short at
// the return. Retain the earlier white wall below them, before Antonio
// Kierman's later ceramic retablo and its 1940s surround.
function blindArc(f,x,w,j){
  const b=6.817,r=w/2-.19,spring=8.365
  const brick=['#b8875f','#c0956f','#c89d74','#c28a60','#ba835b']
  for(const k of pair){
    for(let i=0;i<18;i++){
      const y=b+(spring-b)*(i+.5)/18
      f.box(x+k*r,y,.081,.351,.079,.127,brick[(i+j)%5])
    }
  }
  const n=Math.ceil(pi*r/.099)
  for(let i=0;i<n;i++){
    const a=(i+.5)*pi/n
    f.box(x+r*Math.cos(a),spring+r*Math.sin(a),.083,.349,pi*r/n-.004,.129,brick[(i+j)%5],0,a)
  }
  const width=w*.327
  f.box(x,7.809,.027,width,.994,.103,'#332c28')
  for(let i=-3;i<=3;i++)f.box(x+.137*i,7.809,.118,.025,.989,.05,iron)
  for(const y of [7.338,7.81,8.267])f.box(x,y,.115,width,.028,.058,iron)
}

function bell(f,x,y,r){
  f.box(x,y+r*1.558,0,r*3.417,.145,.228,cedar)
  f.box(x,y+r*1.353,0,.19,.412,.203,iron)
  f.cyl(x,y+r*.866,0,.527*r,.748*r,.899*r,'#79613e',16)
  f.cyl(x,y+.238*r,0,.761*r,r,.436*r,'#614928',16)
  f.cyl(x,y,0,r,r,.133*r,'#a08956',16)
  f.ball(x,y-.185*r,0,.221*r,.29*r,.221*r,iron)
}

function espadaña(g){
  const b=placed(g,-2.71,-3.13,0,11.45)
  b.box(0,.648,0,4.362,1.311,.711,alba)
  for(const x of [-1.702,0,1.702]){
    b.box(x,2.124,0,.622,1.703,.798,alba)
    b.box(x,2.836,0,.736,.109,.96,pale)
  }
  for(const x of [-.854,.854]){
    archBand(b,x,2.88,.023,.824,.972,.618,alba)
    bell(b,x,2.184,.336)
  }
  b.box(0,4.227,0,4.424,.303,.984,alba)
  cornice(b,4.181,4.227,alba,.153)
  b.box(0,4.532,0,4.74,.139,1.198,almagra)
  for(const k of pair){
    b.box(k*.797,5.489,0,.52,1.866,.659,alba)
    b.box(k*.793,6.079,.021,.665,.167,.757,pale)
    urn(b,k*1.839,4.552,0,.59)
  }
  archBand(b,0,6.171,0,.793,.871,.538,alba)
  bell(b,0,5.582,.303)
  b.box(0,7.389,0,2.493,.286,.951,alba)
  b.box(0,7.625,0,2.671,.169,1.04,almagra)
  archBand(b,0,7.642,0,1.234,.682,.276,alba)
  archBand(b,0,7.647,.138,1.337,.772,.136,almagra)
  b.cyl(0,7.73,0,.627,.627,.253,alba,28,0,pi/2)
  cross(b,0,8.406,0,.688,iron)
}

export function convent(s){
  const g=front(s,[109,-11],[92,-2])
  base(g,13.191,alba,10.69)
  cornice(g,10.341,g.width,pale)
  cornice(g,13.119,g.width,alba)
  dentils(g,g.width,10.052,.197,.583,dark)
  dentils(g,g.width,12.872,.19,.239,cream)
  let edge=-g.width/2+.18
  for(const [j,w] of [3.957,4.141,3.786,3.769,3.222].entries()){
    const x=edge+w/2
    blindArc(g,x,w,j)
    g.box(x,11.74,.025,w*.642,1.22,.171,'#2c2522')
    for(let i=0;i<11;i++)g.box(x,11.196+i*.109,.116,w*.642,.047,.085,iron,0,0,.46)
    for(let i=-5;i<=5;i++)g.box(x+i*w*.061,11.741,.151,.023,1.23,.045,iron)
    edge+=w
  }
  for(const x of [-6.735,-3.688,4.954,7.412])opening(g,x,1.387,1.178,2.713,{bars:true,worked:true})
  g.box(.125,1.726,.048,2.056,3.347,.121,cedar)
  for(let i=-6;i<=6;i++){
    g.box(.125+i*.141,1.691,.123,.011,3.203,.025,'#3f271c')
    for(let j=0;j<6;j++)g.ball(.125+i*.141,.31+j*.512,.145,.022,.022,.024,iron)
  }
  for(const k of pair)g.box(.125+k*1.103,1.83,.116,.189,3.601,.295,pale)
  g.box(.125,3.483,.19,2.462,.223,.377,pale)
  g.box(.125,3.634,.229,2.702,.113,.486,cream)
  espadaña(g)
  for(const [a,b,n] of [[[92,-2],[86,18],5],[[86,18],[96,39],6],[[96,39],[101,49],3]]){
    const f=front(s,a,b)
    base(f,10.263,alba,15)
    roof(f,10.333,f.width,10)
    cornice(f,10.288,f.width,alba)
    dentils(f,f.width,10.029,.146,.408,alba)
    f.box(0,.296,.071,f.width,1.76,.178,material('brick','#af7756'))
    for(let i=0;i<n;i++){
      const x=f.width*((i+.5)/n-.5)
      if(i===0||i===n-2)opening(f,x,1.371,1.317,3.446,{bars:true,worked:true})
      else if(i===2)portal(f,x,2.128,2.643)
      opening(f,x,i%2?7.229:7.913,1.217,i%2?1.712:.772,{bars:true})
    }
  }
  const wall=front(s,[121,-12],[109,-11])
  base(wall,4.278,alba,1.011)
  for(let j=-35;j<=35;j++)wall.box(j*.162,4.961,.012,.028,1.721,.061,iron)
  wall.box(0,5.831,.015,11.39,.071,.075,iron)
  wall.box(0,4.319,-.41,wall.width,.191,1.218,tile)
  // Casa Palacio was refitted in 1927–29, then extended over a convent
  // parcel. Its own history dates the south alley to the 1950s and the
  // mansards to the 1960s. Carry the older balcony range up to the wall.
  // https://www.casadelaprovincia.es/nuestra-sede/conocenos/
  const d=front(s,[101,49],[121,88])
  base(d,12.755,lime('#e9ce9e'),16)
  roof(d,12.757,d.width)
  cornice(d,12.678,d.width,alba)
  dentils(d,d.width,12.383,.198,.447,pale)
  for(let i=-4;i<=4;i++){
    const x=4.72*i
    if(i===0)portal(d,0,3.208,3.538)
    else opening(d,x,1.487,1.603,2.889,{bars:true,worked:true})
    opening(d,x,6.101,1.821,3.412,{rail:Math.abs(i)>1?2.64:0,top:true,worked:true})
    d.box(x,10.649,.094,2.746,1.037,.208,alba)
    d.box(x,10.649,.215,2.445,.783,.088,red)
    for(const k of pair){
      d.box(x+k*1.48,6.191,.067,.201,10.467,.213,red)
      d.box(x+k*1.48,6.169,.19,.09,10.317,.069,almagra)
    }
  }
  balcony(d,0,6.076,.132,12.144,1.025,1.133,true)
  for(const y of [5.791,9.98,11.673])d.box(0,y,.051,d.width,.215,.213,alba)
}

function lonjaDoor(f){
  const oak=material('wood','#563729')
  f.box(0,2.623,.067,2.938,5.08,.217,oak)
  for(const k of pair){
    for(let i=0;i<7;i++){
      const x=k*(.138+i*.206)
      f.box(x,2.546,.176,.021,4.988,.017,'#321e16')
      for(let j=0;j<11;j++)f.ball(x,.342+j*.432,.205,.036,.039,.027,iron)
    }
    for(const [u,w,d] of [[1.592,.265,.342],[1.77,.103,.449],[1.931,.202,.377]]){
      f.box(k*u,2.671,.194,w,5.281,d,pale)
    }
    f.box(k*1.828,5.441,.41,.367,.369,.917,sandstone)
    f.box(k*1.812,.322,.253,.826,.637,.795,sandstone)
    f.beam(k*1.901,5.983,.37,k*1.61,7.008,.37,.201,pale)
  }
  f.box(0,5.348,.169,4.181,.383,.531,pale)
  f.box(0,5.737,.352,4.36,.279,.87,sandstone)
  f.box(0,5.914,.451,4.61,.125,1.141,cream)
  f.box(0,6.472,.185,3.335,1.028,.404,pale)
  f.box(0,6.463,.393,2.656,.775,.117,cream)
}

// The 56 m square of the Casa Lonja is set independently of the cathedral.
// Its forecourt retains the old cross on the cathedral side.
export function lonja(s,street){
  const centre=placed(s,.46,117.635,.391,heightAt(.46,117.635))
  const apron=placed(street,.46,117.635,.391,0)
  apron.box(0,.011,0,64.35,.079,64.35,material('paving','#bdad94'))
  centre.box(0,7.762,0,56,15.687,56,material('brick','#bd8365'))
  centre.obstacle(0,0,56.321,56.321)
  for(let j=0;j<4;j++){
    const a=j*pi/2
    const f=placed(centre,28*Math.sin(a),28*Math.cos(a),a,0)
    for(const [y,h,d] of [[.569,1.112,.36],[1.2,.145,.514],[7.126,.341,.368],[7.88,.83,.316],[15.071,.887,.394]]){
      f.box(0,y,.046,56+d*.981,h,d,sandstone)
    }
    for(const y of [7.445,8.489,15.685])cornice(f,y,56.44,pale)
    dentils(f,55.645,15.363,.305,.378,cream)
    dentils(f,55.645,8.154,.305,.378,cream)
    for(let n=0;n<12;n++){
      const x=54.77*(n/11-.5)
      for(const y of [1.16,8.65]){
        f.box(x,y+2.984,.141,.809,5.934,.464,sandstone)
        f.box(x,y+.285,.189,1.076,.533,.503,pale)
        f.box(x,y+5.744,.215,1.124,.408,.554,pale)
        f.box(x,y+5.437,.218,.987,.097,.509,pale)
        for(const k of pair){
          f.box(x+k*.438,y+2.998,.094,.145,5.623,.243,pale)
          f.box(x+k*.386,y+3,.384,.047,4.993,.077,cream)
        }
        for(const Y of [.635,5.33])f.box(x,y+Y,.221,.945,.112,.434,cream)
      }
      f.box(x,16.594,.026,.824,1.509,.84,pale)
      f.box(x,17.301,.016,1.093,.204,1.023,cream)
      f.ball(x,17.744,.016,.352,.365,.352,sandstone)
    }
    for(let n=-5;n<=5;n++){
      const x=n*54.77/11
      const door=n===0&&j!==0
      if(door)lonjaDoor(f)
      else opening(f,x,1.651,1.899,3.414,{bars:true,trim:pale,worked:true})
      opening(f,x,9.17,1.945,3.21,{trim:pale})
      for(const y of door?[13.67]:[6.195,13.67]){
        f.box(x,y,.098,2.215,1.002,.253,pale)
        f.box(x,y,.227,2.069,.868,.102,cream)
        f.box(x,y-.821,.168,2.841,.147,.391,sandstone)
        f.box(x,y-.72,.211,2.986,.081,.526,pale)
        for(const k of pair){
          f.box(x+k*1.264,y-2.681,.071,.22,3.746,.226,pale)
          f.box(x+k*1.246,y-.963,.165,.301,.286,.396,pale)
        }
      }
      for(let k=-4;k<=4;k++){
        const u=x+k*.413
        f.cyl(u,16.47,.061,.101,.144,1.124,pale,8)
        f.ball(u,16.416,.061,.161,.207,.161,pale)
        for(const y of [16.204,16.742])f.cyl(u,y,.061,.162,.157,.094,cream,8)
      }
    }
    f.box(0,16.014,.062,55.51,.327,.603,sandstone)
    f.box(0,17.042,.062,55.51,.282,.595,pale)
    const x=26.428
    f.box(x,16.75,-1.458,1.369,2.059,1.369,pale)
    f.cyl(x,19.725,-1.458,.085,1.048,4.046,pale,4,0,0,pi/4)
    for(let i=0;i<4;i++){
      const r=.91-i*.164
      f.box(x,17.933+i*.736,-1.458,2*r,.103,2*r,cream)
    }
    f.ball(x,21.884,-1.458,.197,.22,.197,iron)
    cross(f,x,22,-1.458,1.12,iron)
  }
  const [cx,cz]=apron.survey(0,-35.39)
  const c=placed(s,cx,cz,.391,heightAt(cx,cz))
  c.box(0,-.312,0,3.096,.676,3.096,sandstone)
  for(let i=0;i<4;i++)c.box(0,.13+.217*i,0,3.096-i*.429,.227,3.096-i*.429,pale)
  c.box(0,1.84,0,1.065,1.892,1.065,sandstone)
  c.box(0,2.833,0,1.473,.207,1.473,cream)
  cross(c,0,2.941,0,2.443,cream)
  c.obstacle(0,0,3,3)
}

function battlements(f,w,h,c){
  const n=Math.round(w/1.211)
  f.box(0,h+.081,-.278,w,.163,.616,c)
  for(let i=0;i<n;i++){
    const x=w*((i+.5)/n-.5)
    f.box(x,h+.622,-.281,.691,1.03,.557,c)
    f.cyl(x,h+1.315,-.281,.113,.488,.397,c,4,0,0,pi/4)
  }
}

// Ashlar at the Alcázar is much larger and more irregular than the
// cathedral courses. Leave the lime bed visible at each weathered edge.
const ashlar=stockLoft('alcazar/block',[[0,1],[.74,.997],[1,.961]].map(([z,k])=>
  [[-.495,-.427],[-.454,-.5],[.461,-.5],[.5,-.423],[.5,.431],[.456,.5],[-.46,.5],[-.5,.444]]
    .map(([x,y])=>[k*x,k*y,z])))
const quarry=['#b49976','#b9a386','#ba9d78','#c5ad88','#af977a','#c0aa8b','#a58a6a','#c9b69d']
  .map(tint=>ashlar(material('weatheredAshlar',tint)))
function courses(f,w,h,corner=false){
  const rows=Math.round(h/.582)
  for(let i=0;i<rows;i++){
    const height=h/rows
    const bays=Math.round(w/(1.113+.154*Math.sin(i*1.381)))
    const start=i%2===1?.49:0
    let x0=0
    for(let j=0;j<=bays;j++){
      const key=Math.sin(i*72.9+j*3.9)
      const x1=j===bays?w:Math.min(w,(j+1-start+.21*key)*w/bays)
      const length=x1-x0
      if(length<.1)continue
      f.box((x0+x1-w)/2,(i+.5)*height,-.014,length-.017,height-.022,
        .086+.037*key,quarry[(i*3+Math.floor(x0*4))%quarry.length])
      x0=x1
    }
  }
  if(!corner)for(let i=1;i<w/3;i++)f.box(3*i-w/2,h-.26,.134,.151,.171,.112,'#6a513f')
}

function tower(s,x,z,yaw){
  const f=placed(s,x,z,yaw,heightAt(x,z))
  f.box(0,6.21,0,5.76,12.54,5.76,'#8f7a62')
  f.obstacle(0,0,5.76,5.76)
  for(let i=0;i<4;i++){
    const a=pi*i/2,w=placed(f,2.88*Math.sin(a),2.88*Math.cos(a),a,0)
    if(i!==2)courses(w,5.792,12.457,true)
    w.box(0,11.418,0,5.913,.269,.361,pale)
    w.box(0,10.294,.127,.209,.821,.046,'#412e22')
    battlements(w,5.76,12.449,sandstone)
  }
}

// Painted ceramic panel at the Puerta del León. The passage terminates
// here, before the courtyards inside the Alcázar.
function lion(f){
  const p=placed(f,0,.385,0,6.038)
  p.box(0,0,0,3.801,1.974,.133,'#34596b')
  p.box(0,0,.073,3.653,1.824,.076,'#edddbc')
  const ochre='#b17c39',mane='#8d532f'
  p.ball(.127,.005,.125,.762,.229,.035,ochre)
  p.ball(-.566,.187,.146,.373,.348,.061,mane)
  p.ball(-.678,.22,.2,.254,.215,.065,ochre)
  p.ball(-.756,.177,.25,.124,.071,.037,cream)
  p.ball(-.744,.278,.258,.028,.032,.018,iron)
  for(let i=-2;i<=2;i++)p.beam(-.627+i*.071,.368,.15,-.627+i*.098,.669-.046*Math.abs(i),.15,.072,ochre)
  for(const k of pair){
    p.beam(.591*k,-.067,.123,.519*k,-.28,.123,.152,ochre)
    p.beam(.519*k,-.28,.123,.846*k,-.39,.123,.111,ochre)
  }
  p.beam(.801,.092,.132,1.249,.468,.132,.085,mane)
  p.beam(1.249,.468,.132,.896,.609,.132,.08,mane)
  p.ball(.86,.611,.136,.114,.068,.04,mane)
  p.beam(-1.3,-.465,.135,-1.3,.649,.135,.058,iron)
  p.beam(-1.521,.449,.135,-1.08,.449,.135,.058,iron)
  p.box(0,-.548,.141,3.064,.054,.023,'#47826e')
  for(let j=0;j<19;j++){
    for(const k of pair)p.box((j-9)*.181,k*.802,.144,.09,.09,.023,'#386478',0,pi/4)
  }
  for(const k of pair)for(let j=-4;j<=4;j++){
    p.box(k*1.71,j*.18,.144,.088,.088,.026,'#386478',0,pi/4)
  }
}

export function alcazar(s){
  const rampart=front(s,[125,85.22],[66,118])
  const flank=front(s,[66,118],[82,146])
  for(const f of [rampart,flank]){
    f.box(0,4.272,-1.693,f.width,11.473,3.386,'#786448')
    f.obstacle(0,-1.693,f.width,3.386)
    courses(f,f.width,9.987)
    battlements(f,f.width,9.975,sandstone)
  }
  const gate=front(s,[82,146],[66,154.554])
  base(gate,8.172,almagra,3.631)
  battlements(gate,gate.width,8.12,sandstone)
  gate.box(0,7.944,.028,gate.width,.201,.364,pale)
  gate.box(0,2.604,.078,4.128,5.094,.174,sandstone)
  portal(placed(gate,0,.147,0,0),0,3.232,3.037,sandstone,material('wood','#292620'))
  lion(gate)
  for(const k of pair){
    for(let i=0;i<9;i++)gate.box(k*(2.023+.217*(i%2)),.27+i*.545,.084,
      .284,.533,.231,pale)
    gate.box(k*2.004,.993,.123,.634,1.993,.682,sandstone)
    gate.box(k*2.004,1.95,.192,.686,.148,.794,pale)
  }
  for(const [x,z] of [[66,118],[96,100.93],[82,146],[66,154.554]])tower(s,x,z,rampart.yaw)
  const banderas=placed(rampart,-16.525,.154,0,0)
  banderas.box(0,2.975,.098,5.91,5.95,.307,sandstone)
  portal(placed(banderas,0,.241,0,0),0,3.644,3.144,pale)
  escutcheon(banderas,0,6.763,.366,.738)
}
