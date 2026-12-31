import {material,reliefColour} from '../architecture/materials.js'
import {revolve,samples} from '../architecture/geometry/surfaces.js'
import {inscription} from '../architecture/ornament/sculpture.js'
import {X} from './plan.js'
import {arch,arc,annulus} from './cutwork.js'
import {pi,sides,iron,bronze,gold,gilt,leaf,burnished,tin,dark,walnut,oak,stone,cream,
  jasper,wine,azure,black,frame,cross,crest,candle,grille,niche} from './metalwork.js'
import {panel} from './chapelPanels.js'
import {carvers} from './chapelCarving.js'
import {towerPassage,patioPassage,passageAisle} from './towerAccess.js'

const marble=material('marble','#f1e6ce'),verde=material('marble','#435e52')
const porphyry=material('marble','#753c38'),lapis=material('paint','#233451')
const ebony=material('wood','#332524')

function lamp(f,x,y,z,anchor){
  const metal=reliefColour(tin)
  revolve(f,metal,[[y,.039],[y+.145,.095],[y+.234,.121],[y+.44,.431],[y+.548,.47],
    [y+.569,.539],[y+.643,.542],[y+.731,.319],[y+.765,.325]],{x,z,steps:16,caps:true})
  f.cyl(x,y+.849,z,.112,.084,.221,wine)
  for(let i=0;i<3;i++){
    const a=i*2*pi/3,u=x+.54*Math.cos(a),v=z+.54*Math.sin(a)
    f.beam(u,y+.575,v,x,y+2.498,z,.026,tin)
    f.ball(u,y+.59,v,.07,.07,.07,gold)
  }
  f.cyl(x,y+2.41,z,.065,.285,.164,tin)
  f.beam(x,y+2.41,z,x,anchor,z,.019,bronze)
}

// The historic rejas vary in height, cresting, and the carved attic.
// Fold their central leaves inward to leave the side altars accessible.
function gateway(f,stamp,w,h,name){
  grille(f,w,h,true)
  for(const k of sides){
    f.obstacle(k*1.32,-.665,.091,1.328)
    for(const x of [1.32,1.13*w/4,w/2-.062]){
      f.cyl(k*x,h/2,0,.055,.069,h,iron,8)
      for(const y of [.63,1.23,h*.648,h-.375,h+.061]){
        f.cyl(k*x,y,0,.091,.116,.113,gold,8)
        f.cyl(k*x,y+.122,0,.033,.099,.162,gilt,8)
      }
    }
    for(let i=0;i<5;i++)stamp(f,'reja',k*(1.638+i*(w/2-1.572)/5),1.347,.041,.53)
    stamp(f,'flower',k*1.326,1.887,.131,.224)
  }
  const count=Math.floor(w/.78)
  for(let j=0;j<count;j++){
    const x=w*((j+.5)/count-.5)
    stamp(f,'reja',x,h+.062,.021,.757)
    stamp(f,'flower',x,h-.212,.047,.26)
  }
  if(name==='Bautismo'){
    const d=(w-.118)/19
    f.box(0,h+.869,.023,w,1.071,.261,walnut)
    for(let i=-9;i<=9;i++)panel(f,i?(i+9)%6:'pieta',d*i,h+.869,.169,d-.121,.788)
    for(const k of sides)f.box(0,h+.86+k*.489,.056,w+.063,.083,.322,gold)
  }else{
    const ornate=['Doncellas','Antigua','Mariscal','Pilar'].includes(name)
    for(const k of sides)for(let i=0;i<(w<5?2:3);i++){
      const a=k*(i+.766)*.931,y=h+1.215-i*.283
      stamp(f,'plume',a,y-.512,.061,.978)
      f.beam(a-.498*k,y+.254,0,a+.469*k,y-.05,0,.071,gold)
    }
    if(ornate){
      if(name==='Mariscal')panel(f,'pieta',0,h+1.15,.107,1.174,.871)
      else{
        f.box(0,h+.362,.268,1.791,.109,.724,bronze)
        stamp(f,'mary',0,h+.417,.425,.639)
        for(const k of sides)stamp(f,'angel',k*.553,h+.417,.429,.413,-k*.318)
      }
    }else stamp(f,'solar',0,h+1.092,.189,1.024)
    cross(f,0,h+1.625,.024,.926,gilt)
  }
}

function entablature(f,y,w,c=marble,d=.993){
  for(const [dy,h,shift,m] of [[-.262,.079,.043,leaf],[-.129,.176,0,c],[.019,.094,.121,c],
    [.089,.043,.172,burnished],[.126,.046,.116,c],[.211,.113,.246,c]])
    f.box(0,y+dy,.305,w+shift,h,d+shift,m)
}
function column(f,stamp,x,z,y,h,c,twisted=false){
  if(twisted){
    stamp(f,'solomonic',x,y,z,h/3.827)
    return
  }
  const r=Math.min(.244,h*.044)
  f.cyl(x,y+h*.451,z,r*.849,r,h*.899,c,14)
  for(const [t,a,b] of [[.042,1.38,1.43],[.133,1.143,1.38],[.194,1.214,1.099],[.253,1.057,1.235]]){
    f.cyl(x,y+t,z,r*a,r*b,.083,t>.19?leaf:marble,12)
    f.cyl(x,y+h-t-.242,z,r*.936,r*1.16,.052,burnished,12)
  }
  stamp(f,'corbel',x,y+h-.536*r/.236,z,r/.236)
}
// All distances run out of the wall toward the congregation. The
// cornice can reach z=.925, with the gilded figures and their plinths
// still farther out. Candles stand near the front edge of a separate
// marble slab. Keep their whole sockets ahead of the relief above it.
function mensa(f,w=3.26,front=1.824,back=.744){
  const d=front-back,z=front-d/2
  f.box(0,.631,z,w-.246,.943,d-.112,porphyry)
  f.box(0,.197,z,w-.138,.145,d-.031,marble)
  f.box(0,1.101,z,w,.134,d,marble)
  f.box(0,.996,z,w-.155,.08,d-.061,leaf)
  const face=front-.044
  f.box(0,.625,face,w-.412,.614,.037,leaf)
  f.box(0,.625,face+.032,w-.493,.524,.041,wine)
  for(const k of sides){
    const x=w*.287*k
    crest(f,x,.487,face+.081,.314,burnished)
    for(const j of sides)f.box(k*(w/2-.231),.633+j*.131,face+.024,.099,.244,.097,marble)
    const n=w>2.92?3:2
    for(let j=0;j<n;j++)candle(f,k*(w*.5-.243-j*.343),1.168,
      front-.206,.842-.113*j)
  }
  disk(f,0,.62,face+.072,.207,marble)
  cross(f,0,1.168,front-.086,.735,bronze)
  f.obstacle(0,front*.5,w,front)
}
function pedestal(f,x,y,z,w,d,c=marble,back=.308){
  const face=z+d*.5
  f.box(x,y-.204,(face+back)/2,w*.724,.313,face-back,c)
  for(const [v,h,a,b,m] of [[-.322,.064,.794,.85,leaf],[-.137,.057,.91,.94,c],
    [-.089,.046,1,1,leaf],[-.033,.066,1.036,1.036,c]])
    f.box(x,y+v,z,w*a,h,d*b,m)
}

function disk(f,x,y,z,r,c){
  f.cyl(x,y,z,r,r,.082,c,28,0,pi/2)
  annulus(f,x,y,z+.067,r,.124,leaf)
}
function door(f,stamp,rich=false){
  f.box(0,2.26,.046,2.54,4.431,.162,ebony)
  for(const k of sides){
    f.box(k*1.33,2.266,.06,.156,4.458,.268,marble)
    for(let j=0;j<4;j++)for(const u of [.314,.909]){
      const x=k*u,y=.687+j*1.042
      f.box(x,y,.151,.485,.878,.066,rich?walnut:oak)
      f.box(x,y,.191,.374,.748,.042,ebony)
      stamp(f,'flower',x,y,.215,rich?.306:.154)
    }
    f.ball(k*.112,1.46,.254,.062,.062,.052,gold)
  }
  entablature(f,4.601,2.944,marble,.319)
  if(rich){
    arch(f,0,4.861,.196,2.87,1.068,.218,marble,true)
    stamp(f,'cherub',0,5.434,.237,.695)
  }
}

function openDoors(f,stamp,w,h,round=false){
  if(round){
    arch(f,0,h,.164,w+.223,.5*w+.135,.458,marble,true)
    arch(f,0,h,.242,w+.786,.5*w+.42,.182,gold,true)
    for(let i=-7;i<=7;i++){
      const a=i*.197
      stamp(f,'flower',(w*.5+.246)*Math.sin(a),h+(w*.5+.246)*Math.cos(a),.38,.284)
    }
  }else{
    entablature(f,h+.318,w+.624,marble,.398)
    arch(f,0,h+.601,.132,w+.568,1.271,.294,marble,true)
    stamp(f,'cherub',0,h+1.143,.309,.691)
  }
  for(const k of sides){
    for(const [x,depth,c] of [[.112,.437,marble],[.256,.278,gold],[.339,.22,jasper]])
      f.box(k*(w/2+x),h/2,.081,.189,h,depth,c)
    const leaf=frame(f,k*w/2,.276,-k*pi/2)
    leaf.box(k*w/4,h/2,0,w/2,h,.124,ebony)
    leaf.obstacle(k*w/4,0,w/2,.161)
    for(let j=0;j<4;j++)for(const u of [.125,.375]){
      const x=k*w*u,y=(.56+j)*(h-.128)/4
      leaf.box(x,y,.071,w*.223,h*.212,.086,walnut)
      leaf.box(x,y,.129,w*.175,h*.171,.062,ebony)
      stamp(leaf,'flower',x,y,.168,w*.137)
    }
    leaf.ball(k*(w*.5-.115),1.442,.17,.064,.074,.064,gold)
  }
}

// Alabaster sarcophagi and the later praying figures. A small dado
// stands under the narrative panels, with open canopies above the heads.
function tomb(f,stamp,who,kind='lying'){
  const kneel=kind==='praying',high=kind==='wall'||kneel
  f.box(0,.712,0,3.164,1.176,1.196,marble)
  f.box(0,1.312,0,3.229,.046,1.251,marble)
  f.obstacle(0,0,3.453,1.539)
  for(const y of [.219,.337,1.089,1.238]){
    f.box(0,y,0,3.402,.122,1.426,marble)
    f.box(0,y+.071,0,3.284,.036,1.35,gold)
  }
  for(const k of sides){
    for(let j=-3;j<=3;j++){
      const x=j*.438
      f.box(x,.734,k*.602,.393,.675,.021,kneel?jasper:stone)
      stamp(f,'lancet',x,.832,k*.679,.316,k===1?0:pi)
      stamp(f,'father',x,.75,k*.675,.462,k===1?0:pi)
      f.cyl(x+.209,.72,k*.638,.028,.031,.71,marble,6)
    }
    stamp(f,'silver',k*1.579,.682,0,.517,k*pi/2)
  }
  if(kneel){
    stamp(f,'orant',-.496,1.335,0,1.093,pi/2)
    f.box(.472,1.786,.008,.279,.921,.706,marble)
    f.box(.453,2.254,0,.64,.107,.861,marble,0,.334)
    for(const k of sides)f.box(.431,2.331,k*.181,.469,.06,.352,cream,0,.334)
    for(const k of sides)stamp(f,'silver',1.411*k,1.521,.014,.291)
  }else stamp(f,'effigy',0,0,0)
  if(!high)return
  inscription(f,{x:0,y:1.175,z:.729,text:who,height:.117,advance:.962,colour:bronze,range:32})
  const altar=who==='PINELO'?1.747:1.896
  for(const k of sides){
    column(f,stamp,k*1.903,0,.121,4.091,marble)
    pedestal(f,k*altar,1.673,.543,.544,.582,marble,.094)
    stamp(f,'apostle',k*altar,1.673,.524,.666,-k*.287)
  }
  entablature(f,4.29,4.351,marble,.824)
  for(const d of [3.367,3.803,4.225])arch(f,0,4.535,.088,d,d/2,.553,marble,true)
  f.box(0,5.117,-.211,2.716,1.176,.517,porphyry)
  disk(f,0,5.113,.086,.49,stone)
  stamp(f,'father',0,5.328,.194,1.018)
  for(const k of sides)stamp(f,'plume',k*.993,4.568,.115,.998)
}

// Three or five streets beneath a second tier of independent panels.
function polyptych(f,stamp,scene,n=3){
  const d=4.51/n
  f.box(0,3.389,.091,4.729,6.534,.412,walnut)
  for(let j=0;j<n;j++){
    const x=(j-(n-1)/2)*d,main=j===(n-1)/2
    panel(f,(2+j)%6,x,1.508,.397,d-.213,.574)
    panel(f,main?scene:j%6,x,3.107,.397,d-.213,1.921)
    if(main&&scene==='pieta'){
      const k=n===5?.808:.877
      niche(f,x,5.312,.379,d-.173,1.924,lapis)
      pedestal(f,x,4.496,.867,.631,.616,walnut)
      stamp(f,'mary',x,4.496,.843,k)
    }else panel(f,(j*3+1)%6,x,5.289,.397,d-.213,1.831)
    if(!main)stamp(f,'lancet',x,6.891,.481,Math.min(.69,d-.153))
  }
  for(let j=0;j<=n;j++)f.cyl((j-n*.5)*d,3.761,.488,.046,.056,5.287,leaf,7)
  for(const y of [1.062,1.973,4.224,6.397]){
    f.box(0,y,.371,4.744,.135,.472,leaf)
    for(const k of sides)f.box(0,y+k*.071,.424,4.803,.031,.422,burnished)
  }
  entablature(f,6.632,4.758,leaf,.499)
  panel(f,'maracaibo',0,7.548,.547,1.419,1.039)
  for(const k of sides){
    f.beam(k*1.845,6.884,.341,k*.714,7.926,.341,.136,leaf)
    stamp(f,'plume',k*1.366,6.881,.425,.91)
  }
  mensa(f,3.039,1.512,.514)
}
function painting(f,stamp,scene){
  const wide=scene==='vision',w=wide?3.184:2.785,h=wide?4.534:3.982
  f.box(0,3.867,.139,w+1.032,5.997,.395,walnut)
  for(const k of sides){
    f.box(k*(w*.5+.219),3.639,.416,.415,5.036,.28,bronze)
    f.box(k*(w*.5+.447),3.634,.48,.086,5.174,.306,burnished)
    for(let i=0;i<10;i++)stamp(f,'plume',k*(w*.5+.188),1.399+i*.46,.592,.532,-k*.268,k*.214)
    stamp(f,'cherub',k*(w*.5+.244),2.172+h,.89,.454)
  }
  panel(f,scene,0,1.677+h/2,.437,w,h)
  for(const y of [1.277,2.095+h])entablature(f,y,w+.996,leaf,.708)
  const peak=2.362+h
  arc(f,0,peak,.197,w+.758,2.059,.302,walnut,true)
  for(const b of [0,.244])arch(f,0,peak,.457,w+.868-b,2.13-b,.173,leaf,true)
  panel(f,wide?'baptism':scene==='francisco'?3:'pieta',0,peak+.707,.451,1.816,1.176)
  for(const k of sides)stamp(f,'plume',k*1.294,peak+.284,.486,.888)
  stamp(f,'solar',0,peak+2.046,.587,.772)
  mensa(f,3.137,1.527,.693)
}

function shrine(f,stamp,id){
  const classic=id==='jose'||id==='scala',d=classic?marble:leaf
  f.box(0,3.562,.098,4.648,6.838,.386,classic?jasper:walnut)
  for(const k of sides){
    for(const x of [1.04,2.26])column(f,stamp,k*x,.543,1.497,4.247,classic?porphyry:leaf,!classic)
    const x=k*1.65
    niche(f,x,3.461,.381,1.039,3.318,id==='pilar'?wine:lapis)
    // The halo and turned cope clear both column shafts. Seat the
    // saint in front of the recess on a projecting stone console.
    pedestal(f,x,2.138,1.109,.933,.803,d)
    stamp(f,k===-1?'scribe':'joseph',x,2.138,1.219,1.041,-k*.194)
    stamp(f,'plume',x,4.549,.611,.713)
    stamp(f,'flower',x,1.918,1.523,.251)
  }
  for(const y of [1.329,5.902,6.421])entablature(f,y,4.913,d)
  f.box(0,3.614,.32,1.981,4.215,.209,classic?verde:porphyry)
  if(id==='scala'){
    panel(f,'pentecost',0,3.607,.526,1.674,3.663)
    f.box(0,6.126,.91,3.912,.198,.101,marble)
    inscription(f,{text:'CONSOLAMINI CONSOLAMINI POPULE MEUS',height:.116,y:6.071,z:.969,colour:bronze})
  }else if(id==='doncellas'){
    pedestal(f,0,1.948,.956,1.677,.984,d)
    stamp(f,'angel',-.492,1.948,1.278,.996,.314)
    stamp(f,'mary',.432,1.948,1.057,1.191,-.34)
    stamp(f,'solar',0,4.936,.433,.881)
    for(let j=-8;j<=8;j++)for(let m=0;m<3;m++)stamp(f,'tile',j*.266,.278+m*.266,.299,.262)
  }else if(id==='dolores'){
    pedestal(f,0,1.874,.813,.863,.647,d)
    stamp(f,'mary',0,1.874,.861,.684)
    panel(f,'maracaibo',0,4.397,.526,1.538,2.006)
  }else{
    const saint={laureano:'priest',pilar:'mary',jose:'joseph',hermenegildo:'king',pablo:'mary'}[id]
    const pilar=id==='pilar',scale=pilar?1.102:id==='laureano'?1.282:1.436
    const y=pilar?2.898:1.961,z=1.051
    disk(f,0,y+1.561*scale,.477,.652,leaf)
    pedestal(f,0,1.961,1.016,pilar?.967:1.573,1.077,d)
    if(pilar){
      f.cyl(0,2.427,z,.337,.364,.94,marble,16)
      for(const [v,r,h] of [[2.035,.428,.145],[2.17,.378,.051],[2.748,.389,.084],[2.854,.441,.088]])
        f.cyl(0,v,z,r,r,h,burnished,16)
    }
    stamp(f,saint,0,y,z,scale)
    if(pilar||id==='jose')stamp(f,'child',(pilar?.119:.132)*scale,y+(pilar?1.261:.947)*scale,
      z+(pilar?.304:.242)*scale,(pilar?.617:.554)*scale,-.414)
    if(id==='laureano'){
      f.cyl(.613,3.559,1.269,.026,.034,3.189,leaf)
      annulus(f,.583,5.16,1.269,.187,.042,burnished)
    }
  }
  if(id==='pablo'){
    for(const k of sides){
      column(f,stamp,k*1.2,.55,6.689,2.978,leaf,true)
      pedestal(f,k*1.826,6.939,.817,.762,.693,leaf)
      stamp(f,'apostle',k*1.826,6.939,.847,1.185,-k*.192)
    }
    panel(f,'maracaibo',0,8.137,.428,1.839,2.693)
    entablature(f,9.923,3.391,leaf)
    disk(f,0,10.661,.198,.537,jasper)
    stamp(f,'father',0,10.821,.324,.993)
  }else{
    arc(f,0,6.664,.106,4.61,1.899,.351,classic?marble:walnut,true)
    arch(f,0,6.664,.318,4.63,1.904,.158,d,true)
    disk(f,0,7.411,.337,.62,classic?porphyry:lapis)
    stamp(f,'father',0,7.597,.489,1.112)
    for(const k of sides){
      stamp(f,'plume',k*1.012,6.87,.375,.765)
      stamp(f,'angel',k*1.745,6.694,.636,.616,-k*.329)
    }
    cross(f,0,8.466,.351,.765,burnished)
  }
  mensa(f,3.11,id==='pablo'?1.809:1.908,.912)
}

// Salcedo's coloured marble and jasper retablo. Represent the earlier
// painted coronation alone, without the metal crowns installed in 1929.
function antigua(f,stamp){
  f.box(0,4.312,.078,8.634,8.356,.496,porphyry)
  for(const k of sides){
    for(const x of [1.711,2.319,3.973]){
      const d=x===2.319?.822:.622
      f.box(k*x,.983,d,.671,1.688,.741,marble)
      column(f,stamp,k*x,d,1.817,5.337,x===1.711?verde:jasper)
      f.box(k*x,.97,d+.379,.485,1.178,.052,porphyry)
      stamp(f,'flower',k*x,.97,d+.425,.348)
    }
    niche(f,k*3.135,4.055,.336,1.531,4.866,verde)
    pedestal(f,k*3.135,2.634,1.046,1.063,.983,marble,.345)
    stamp(f,k>0?'virgin':'apostle',k*3.135,2.634,1.051,1.205,-k*.325)
    disk(f,k*3.135,5.687,.531,.59,jasper)
    stamp(f,'father',k*3.135,5.897,.689,1.067)
    stamp(f,'plume',k*3.135,6.395,.643,.774)
  }
  for(const y of [1.739,7.324,7.959])entablature(f,y,8.751,marble,1.661)
  panel(f,'antigua',0,4.461,.623,2.54,4.691)
  for(const k of sides){
    f.box(k*1.429,4.455,.653,.141,5.013,.169,leaf)
    for(let j=0;j<12;j++)stamp(f,'flower',k*1.418,2.218+j*.402,.773,.242)
    for(const j of [0,1])lamp(f,k*(1.571+j*1.667),3.641+j*.694,3.774,13.974)
  }
  // The upper order steps back from the central group of figures.
  f.box(0,9.524,.253,4.272,2.93,.502,jasper)
  arc(f,0,10.828,.271,4.354,1.286,.543,porphyry,true)
  arch(f,0,10.828,.514,4.378,1.249,.582,marble,true)
  niche(f,0,9.579,.521,2.542,2.804,verde)
  stamp(f,'apostle',0,8.227,1.161,1.402)
  for(const k of sides){
    column(f,stamp,k*1.698,.757,8.116,2.79,jasper)
    stamp(f,'apostle',k*2.706,8.227,.737,1.038,-k*.483)
    stamp(f,'virgin',k*3.737,8.227,.714,1.042,-k*.39)
    stamp(f,'cherub',k*1.429,11.668,.554,.694)
  }
  stamp(f,'solar',0,11.431,.617,1.013)
  mensa(f,4.859,2.189,1.278)
  for(const k of sides){
    const u=k*3.177
    f.box(u,1.822,1.308,1.382,.376,.807,porphyry)
    f.box(u,2.014,1.316,1.461,.088,.824,marble)
    f.box(u,2.059,1.658,1.426,.091,.369,leaf)
    for(let j=-1;j<=1;j++)candle(f,u+j*.42,2.104,1.692,1.118-.175*Math.abs(j))
  }
}
function font(f,stamp){
  revolve(f,reliefColour(marble),[[.121,.981],[.222,.981],[.294,.851],[.327,.753],
    [.424,.616],[.478,.411],[.707,.344],[.759,.48],[.829,.579],[.947,.842],
    [1.076,.916],[1.113,.916],[1.169,.875],[1.182,.723],[1.033,.63],[.883,.223]],
    {steps:64,radius:(r,a)=>r*(.957+.043*Math.cos(8*a))})
  f.cyl(0,.974,0,.527,.499,.018,lapis,32)
  for(let j=0;j<8;j++){
    const a=j*pi/4,g=frame(f,0,0,a)
    stamp(g,'cherub',0,.632,.481,.517)
    stamp(g,'silver',0,.957,.816,.231)
    f.cyl(.872*Math.sin(a),1.126,.872*Math.cos(a),.043,.043,.047,gold,7)
  }
  f.obstacle(0,0,1.866,1.866)
}

function tablet(f,stamp,c){
  f.box(0,1.963,.067,2.433,3.682,.183,marble)
  f.box(0,1.96,.182,2.108,3.476,.096,c)
  entablature(f,3.758,2.748,marble,.327)
  for(let j=0;j<11;j++)f.box(0,1.038+.131*j,.246,1.624-.128*(j%3),.039,.023,cream)
  stamp(f,'cherub',0,3.17,.282,.858)
  for(const k of sides)stamp(f,'plume',k*.651,.357,.269,.691)
}
function dado(f,stamp,w,ceramic){
  for(const y of [.225,1.478,1.614])f.box(0,y,0,w,.103,.279,stone)
  f.box(0,.864,.015,w,1.189,.179,ceramic?lapis:jasper)
  const n=Math.floor(w/.401),d=w/n
  for(let j=0;j<n;j++){
    const x=d*(j+.5)-w/2
    if(ceramic)for(let i=0;i<3;i++)stamp(f,'tile',x,.477+.378*i,.109,.386)
    else if(j%3===1){
      f.box(x,.847,.138,1.069,.953,.049,marble)
      f.box(x,.847,.167,.99,.867,.041,verde)
      f.box(x,.847,.198,.541,.541,.038,jasper,0,pi/4)
      stamp(f,'flower',x,.847,.215,.316)
    }
  }
}
function memorialSlab(f,offset){
  f.box(offset,.126,3.206,1.266,.012,2.464,black)
  f.box(offset,.135,3.206,1.19,.01,2.394,marble)
  for(let j=-2;j<=2;j++)
    f.box(offset,.143,3.422+j*.124,.911-Math.abs(j)*.091,.008,.024,bronze)
  f.box(offset,.143,2.541,.071,.009,.708,walnut)
  f.box(offset,.144,2.494,.472,.009,.058,walnut)
}

const north=['Sagrario','Bautismo','Scalas','Santiago','Francisco',null,'Doncellas','Evangelistas','Pilar']
const south=['Laureano','Ana','José','Hermenegildo','Antigua',null,'Dolores','Andrés','Mariscal']

// The bays are counted west to east, with the transept omitted. The
// lateral retablos generally face west. Dedicatory scenes, tombs and
// fittings after J. Díez Arnal, Catedral de Sevilla, capillas laterales.
function chapel(f,stamp,name,w){
  const back=frame(f,0,.026)
  const side=k=>frame(f,k*(w/2-1.076),name==='Pilar'?3.19:2.953,-k*pi/2)
  const right=side(1),left=side(-1)
  const i=Math.max(north.indexOf(name),south.indexOf(name))
  const h=name==='Antigua'?6.108:name==='Bautismo'?5.17:4.513+.471*(i%3)
  gateway(frame(f,0,6.654),stamp,w-2.398,h,name)
  if(!['Mariscal','Sagrario'].includes(name)){
    // The backs of the retablos and the dados meet the actual outer
    // masonry, 469 mm behind the local setting-out plane.
    f.box(0,3.527,-.238,w-1.758,6.811,.496,stone)
    dado(back,stamp,w-1.79,['Doncellas','Pilar','Evangelistas','Bautismo','Scalas','Ana'].includes(name))
  }
  for(const g of [left,right]){
    g.box(0,3.9,-.164,5.669,7.552,.251,stone)
    dado(g,stamp,5.859,false)
  }
  if(!['Antigua','Sagrario'].includes(name))lamp(f,w<7?-.795:-1.971,4.242,.863+3.71,13.994)
  const onBack=(id,z=3.681,w=2.472,h=3.798)=>panel(f,id,0,z,.278,w,h)
  switch(name){
    case 'Sagrario':
      openDoors(f,stamp,3.6,5,true)
      for(const k of sides){
        panel(f,k<0?5:2,k*3.39,3.502,.259,1.716,3.052)
        f.cyl(k*2.376,3.46,.326,.024,.024,6.168,gold)
      }
      f.box(0,8.16,.342,2.646,.077,.115,gold)
      for(const k of sides)for(const l of sides){
        f.box(k*.564,7.131+l*.497,.368,1.094,.994,.035,wine)
        if(k===l)for(let j=-1;j<=1;j++)
          f.box(k*.564+j*.221,7.107+l*.497,.406,.176,j?.51:.719,.042,gold)
        else stamp(f,'solar',k*.564,7.131+l*.497,.409,.668)
      }
      painting(left,stamp,'purification')
      break
    case 'Bautismo':
      painting(right,stamp,'vision')
      door(left,stamp,true)
      font(frame(f,0,3.596),stamp)
      for(const k of sides)panel(f,k<0?'baptism':4,k*1.447,4.351,.272,2.474,4.576)
      candle(f,1.071,.12,2.815,1.994)
      break
    case 'Scalas':
      shrine(right,stamp,'scala')
      // Glazed terracotta della Robbia group, moved here in 1904.
      niche(left,0,3.537,.193,3.617,3.625,azure)
      arc(left,0,5.31,.189,3.621,1.244,.272,azure,true)
      arch(left,0,5.31,.343,3.636,1.246,.234,marble,true)
      for(let j=-2;j<=2;j++){
        pedestal(left,j*.651,2.091,.792,.589,.684,marble,.24)
        stamp(left,j===0?'virgin':'apostle',j*.651,2.091,.817,j?.861:1.287,-j*.117)
        stamp(left,'silver',j*.704,5.227,.581,.358)
      }
      stamp(left,'father',0,5.911,.348,.996)
      onBack(4)
      break
    case 'Santiago':
      painting(right,stamp,'santiago')
      tomb(frame(f,-.122,3.095),stamp,'GONZALO DE MENA')
      tablet(left,stamp,porphyry)
      onBack(2)
      break
    case 'Francisco':
      painting(right,stamp,'francisco')
      onBack('pieta')
      tablet(left,stamp,black)
      for(const k of sides)panel(f,k===1?5:2,k*2.376,3.578,.294,1.506,2.61)
      break
    case 'Doncellas':
      shrine(right,stamp,'doncellas')
      onBack(4)
      panel(left,'baptism',0,3.916,.217,3.272,4.026)
      for(const k of sides){
        pedestal(f,k*2.19,2.712,.482,.628,.649,marble,.011)
        stamp(f,'angel',k*2.19,2.712,.492,.798,-k*.519)
      }
      break
    case 'Evangelistas':
      polyptych(right,stamp,'pieta')
      // A two-by-two hang in the reduced bay beside the patio passage.
      // The eastern altar has a projecting cornice and the door on the
      // opposite return must be approached without hitting a frame.
      for(const k of sides)for(let j=0;j<2;j++)
        panel(f,j+(k===1?2:0),k*.646-.109,2.988+2.153*j,.267,1.001,1.816)
      door(left,stamp,true)
      break
    case 'Pilar':
      shrine(right,stamp,'pilar')
      painting(left,stamp,1)
      tomb(frame(f,0,.486),stamp,'PINELO','wall')
      break
    case 'Laureano':
      shrine(left,stamp,'laureano')
      tomb(frame(f,0,1.026),stamp,'LLUCH','praying')
      tablet(right,stamp,lapis)
      for(const k of sides)memorialSlab(f,k*1.683)
      break
    case 'Ana':
      polyptych(left,stamp,'pieta',5)
      painting(f,stamp,'maracaibo')
      tablet(right,stamp,black)
      break
    case 'José':
      shrine(left,stamp,'jose')
      tomb(frame(right,0,.788),stamp,'TARANCON','wall')
      onBack(4,4.419,3.29,4.543)
      entablature(f,6.943,3.769,marble,.463)
      break
    case 'Hermenegildo':
      shrine(left,stamp,'hermenegildo')
      tomb(frame(f,-.111,3.24),stamp,'CERVANTES')
      tomb(frame(right,0,.773),stamp,'MATE DE LUNA','wall')
      onBack('purification')
      break
    case 'Antigua':
      antigua(f,stamp)
      tomb(frame(left,0,.614),stamp,'MENDOZA','wall')
      tomb(frame(right,0,.614),stamp,'SALCEDO','wall')
      break
    case 'Dolores':
      shrine(right,stamp,'dolores')
      // Joaquín Bilbao's 1912 kneeling cardinal faces his open book.
      tomb(frame(f,.876,.828),stamp,'SPINOLA','praying')
      door(frame(f,-2.885,0),stamp)
      panel(left,'pieta',0,3.42,.228,2.588,3.264)
      break
    case 'Andrés':
      painting(f,stamp,'andres')
      for(const g of [left,right])tomb(frame(g,0,.714),stamp,'GUZMAN AYALA','wall')
      break
    case 'Mariscal':
      polyptych(left,stamp,'purification')
      // The twin doors of the antesacristía, with its carved presses.
      for(const x of [1.737,-2.014]){
        openDoors(frame(f,x,0),stamp,2.46,4.3)
        f.box(x,.078,-1.773,2.431,.086,1.546,marble)
      }
      for(const k of sides){
        const x=1.32*k
        right.box(x,2.374,.296,2.574,4.529,.639,walnut)
        for(let j=0;j<2;j++)for(const u of sides){
          const a=x+.592*u
          niche(right,a,1.355+j*2.064,.659,1.114,1.886,dark)
          pedestal(right,a,.591+j*2.063,1.108,.748,.62,oak,.721)
          stamp(right,j?'virgin':'apostle',a,.591+j*2.063,1.121,.838)
        }
      }
      right.obstacle(0,.71,5.283,1.42)
      entablature(right,4.619,5.348,oak)
      break
  }
}

function ends(s,stamp){
  for(const k of sides)for(const l of sides){
    const f=frame(s,k*57.294,l*13.634,-k*pi/2)
    const east=k===1
    gateway(frame(f,0,3.186),stamp,6.376,4.703,east?'Palos':'Leandro')
    if(east){
      if(l===1)shrine(f,stamp,'pablo')
      else polyptych(f,stamp,1)
      for(const j of sides){
        panel(f,j===1?2:4,j*2.792,4.576,.311,.509,1.661)
        f.box(j*3.289,4.33,1.582,.294,8.468,3.289,stone)
        f.obstacle(j*3.289,1.582,.294,3.289)
      }
    }else{
      // San Leandro and San Isidoro. Two broad multilobed surrounds.
      niche(f,0,3.624,.172,4.321,6.757,l>0?jasper:verde)
      arch(f,0,4.274,.422,3.867,2.189,.382,marble,true)
      for(let j=-3;j<=3;j++){
        const a=j*pi/8
        const x=2.121*Math.sin(a),y=4.443+2.104*Math.cos(a)
        annulus(f,x,y,.653,.501,.268,marble)
        stamp(f,'plume',x,y-.115,.736,.711,0,-a)
      }
      pedestal(f,0,1.621,.819,1.597,1.181,marble)
      stamp(f,'priest',0,1.621,.942,1.846,l*.142)
      for(const j of sides){
        column(f,stamp,j*2.321,.487,.152,5.186,jasper)
        panel(f,j<0?3:5,j*2.996,3.159,.413,.961,2.416)
      }
      mensa(f,2.914,1.599,.727)
    }
  }
}

export function sideChapels(s){
  const {stamp,finish}=carvers(s)
  for(const k of sides)for(const [i,name] of (k===1?south:north).entries()){
    if(!name)continue
    const a=name==='Pilar'?towerPassage.partition:X[i]
    const b=name==='Evangelistas'?patioPassage.partition:X[i+1]
    const f=frame(s,(a+b)/2,k*36.931,k===1?pi:0)
    chapel(f,stamp,name,b-a)
  }
  for(const plan of [patioPassage,towerPassage]){
    passageAisle(s,plan)
    openDoors(frame(s,plan.axis,-37.552),stamp,plan.gap,plan.spring,true)
  }
  ends(s,stamp)
  finish()
}

// Two small alabaster chapel fronts beneath each organ gallery. The
// Annunciation and Inmaculada Chica are on the Epistle side.
export function alabasters(f,side){
  const {stamp,finish}=carvers(f)
  for(const y of [.492,6.216,6.792])f.box(0,y,.176,7.442,.207,.602,marble)
  for(const k of sides){
    const g=frame(f,1.796*k,0)
    const name=side===1?(k===1?'Encarnación':'Inmaculada'):(k===1?'Estrella':'Gregorio')
    niche(g,0,2.236,.121,3.164,3.356,side===1?lapis:porphyry)
    arch(g,0,3.642,.227,3.141,1.659,.173,marble,true)
    stamp(g,'lancet',0,3.593,.547,3.058)
    stamp(g,'cherub',0,5.182,.598,.489)
    stamp(g,'plume',0,6.287,.493,.872)
    for(const j of sides){
      column(g,stamp,j*1.442,.436,.65,3.087,marble)
      for(let i=0;i<4;i++)stamp(g,'flower',j*1.578,4.239+.448*i,.387,.313)
      for(let i=0;i<3;i++)stamp(g,'tile',j*(.242+i*.431),.839,.916,.419)
      candle(g,j*1.053,1.132,.814,.558)
    }
    g.box(0,.871,.47,2.63,.52,.839,jasper)
    g.box(0,1.114,.493,2.814,.113,.956,marble)
    if(name==='Encarnación'){
      stamp(g,'mary',.497,1.171,.652,1.036,-.268)
      stamp(g,'angel',-.493,1.171,.646,.889,.283)
      stamp(g,'solar',0,3.511,.278,.863)
    }else{
      stamp(g,'solar',0,3.396,.271,1.269)
      g.cyl(0,1.271,.622,.393,.339,.202,marble,12)
      stamp(g,name==='Gregorio'?'priest':name==='Inmaculada'?'virgin':'mary',0,1.372,.643,1.088)
      if(name==='Estrella')stamp(g,'child',.099,2.672,.884,.293)
      if(name==='Inmaculada')for(const j of sides)stamp(g,'cherub',j*.568,1.533,.718,.39,-j*.223)
      if(name==='Gregorio')cross(g,-.729,1.18,.635,2.397,gilt)
    }
    grille(frame(g,0,1.334),3.446,3.792)
    g.obstacle(0,.539,2.744,1.066)
  }
  finish()
}
