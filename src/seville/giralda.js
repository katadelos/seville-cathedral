import {belfry} from './campanas.js'
import {ascent,towerX,towerZ,landing} from './ascent.js'
import {placed,retain} from '../core/placement.js'
import {material,reliefColour} from '../architecture/materials.js'
import {drapedStatue} from '../architecture/ornament/figureRelief.js'
import {inscription} from '../architecture/ornament/sculpture.js'
import {revolve,samples} from '../architecture/geometry/surfaces.js'
import {archBand,stockLoft} from '../architecture/geometry/stock.js'
import {arc,arch,annulus,spandrel,cut,pi,sides} from './cutwork.js'

// RABASF AA-802_56, Almagro Gorbea, east and north elevations.
// The returning faces repeat the scheme with the ramp landings offset.
// Brick colours and the small-scale interlace are interpretations.
const tawny=material('brick','#a67557'),brick=material('brick','#ce9e75')
const warm='#bb906c',shadow='#87654f',ivory='#ede3d2',glow='#c29870',buff='#dbb98e',pale='#e8cda2'
const recess='#927961',dark='#33251f',bronze=material('brass','#584d35')
const green=material('brass','#36594e'),gold=material('brass','#c69a51')
const iron=material('iron','#43382f'),blue=material('tile','#355e72')

// The two outer panels rise from paired blind arches. The pointed
// strands double back under each cusp before passing over the next one.
function sebka(f,x,y,height){
  // Together the tiny interlaced bricks read as a single façade even
  // from the far side of the patio.
  f=retain(f,'Giralda sebka',380)
  const width=3.29,w=width/3,head=2.58
  f.box(x,y+height/2,.017,width,height,.068,material('brick','#77503a'))
  // Deep backing beds, recessed behind two courses of interlace.
  for(const k of sides){
    f.box(x+k*1.744,y+height/2,.066,.105,height+.17,.179,warm)
    f.box(x+k*1.594,y+height/2,.145,.071,height-.02,.212,glow)
    f.box(x,y+(k+1)*height/2+.085*k,.099,width+.31,.053,.246,brick)
  }
  for(const k of sides){
    f.box(x+k*width/2,y+height/2,.093,.128,height,.189,buff)
    f.box(x,y+(k+1)*height/2,.109,width+.213,.16,.204,glow)
    f.box(x+k*.809,y+.855,.078,1.527,1.717,.068,brick)
    arc(f,x+k*.809,y+1.704,.084,1.543,.889,.061,brick)
    lobes(f,x+k*.809,y+1.688,.218,1.597,.991,7,.233,buff)
    arch(f,x+k*.809,y+1.697,.169,1.643,1.013,.162,glow)
  }
  for(let i=-1;i<=1;i++){
    const X=x+i*1.559
    f.cyl(X,y+.84,.214,.074,.091,1.67,i>0?'#a5b4aa':ivory,12)
    f.box(X,y+1.58,.22,.264,.194,.314,pale)
    f.cyl(X,y+.09,.21,.142,.142,.15,pale,12)
  }
  const rows=Math.round((height-head)/.665),h=(height-head)/rows
  for(let j=0;j<rows;j++)for(let i=0;i<3;i++)for(const k of sides){
    const X=x+(i-1)*w,a=X+(j%2?k*w/2:0),b=y+head+h*j
    const dx=k*(j%2?-w/2:w/2),z=k===1?.241:.189
    f.beam(a,b,z,a+dx*.19,b+h*.43,z,.127,pale)
    f.beam(a+dx*.19,b+h*.43,z,a+dx*.51,b+h*.47,z,.116,glow)
    f.beam(a+dx*.51,b+h*.47,z,a+dx*.86,b+h*.72,z,.143,buff)
    f.beam(a+dx*.86,b+h*.72,z,a+dx,b+h,z,.117,pale)
    f.box(a,b,z,.224,.212,.156,buff,0,pi/4)
    f.beam(a+dx*.15,b+h*.33,z-.069,a+dx*.68,b+h*.43,z-.069,.096,warm)
    f.box(a+dx*.748,b+h*.718,z-.021,.104,.143,.161,glow,0,k*.415)
  }
}

const ribs=new Map()
function lobes(f,x,y,z,w,h,n,d,paint){
  // Small pointed lobes are parameters of the same stock brick reveal.
  if(!ribs.has(n)){
    const path=samples(n*8,t=>{
      const a=pi*(1-t),k=1-.112*Math.abs(Math.cos(pi*t*n))
      return [Math.cos(a)*.5*k,Math.sin(a)*k]
    })
    const rows=path.map(([u,v])=>[[u,v,-.5],[u,v,.5],[u*1.085,v*1.085,.5],[u*1.085,v*1.085,-.5]])
    ribs.set(n,stockLoft('lobes/'+n,rows))
  }
  f.box(x,y,z,w,h,d,ribs.get(n)(paint))
}

function spindle(f,x,y,z){
  f.cyl(x,y+.428,z,.063,.082,.774,ivory,10)
  for(const [v,a,b,h] of [[.096,.099,.128,.154],[.271,.134,.076,.258],[.482,.069,.124,.181],[.697,.122,.051,.19]]){
    f.cyl(x,y+v,z,a,b,h,ivory,10)
  }
  for(const v of [.131,.423,.647])f.cyl(x,y+v,z,.116,.116,.042,pale,10)
}

function balcony(f,y,w,deep){
  const d=deep?.962:.497
  for(const k of sides){
    const u=k*(w/2-.088)
    f.box(u,y+.465,d,.235,.94,.26,ivory)
    f.box(u,y+.917,d/2,.24,.131,d,ivory)
    f.ball(u,y+1.108,d,.083,.127,.082,pale)
    if(deep){
      spindle(f,u,y+.042,d/2)
      f.beam(k*w*.36,y-.841,.035,k*w*.36,y-.127,d,.239,buff)
      f.box(k*w*.36,y-.428,.317,.392,.328,.616,pale)
    }
  }
  f.box(0,y-.146,d/2,w+.261,.167,d+.29,buff)
  f.box(0,y-.011,d/2,w+.317,.131,d+.363,ivory)
  const count=deep?10:6
  for(let i=1;i<count;i++)spindle(f,(w-.147)*(i/count-.5),y+.05,d)
  f.box(0,y+.88,d,w+.034,.09,.254,buff)
  f.box(0,y+.979,d,w+.116,.112,.273,ivory)
}

function ajimez(f,y,level){
  const spring=y+1.83
  f.box(0,y+3.087,.042,3.497,1.829,.126,tawny)
  for(const k of sides){
    f.cyl(k*1.525,y+.841,.258,.086,.111,1.661,pale,12)
    f.box(k*1.525,y+1.741,.27,.336,.21,.422,ivory)
    f.box(1.774*k,y+2.121,.157,.13,4.294,.178,glow)
    if(level%2)lobes(f,.641*k,y+1.521,.239,1.196,.716,5,.211,pale)
    else archBand(f,.641*k,y+1.521,.264,.581,.66,.126,glow)
    for(let j=0;j<3;j++){
      lobes(f,k*(1.49-j*.347),y+3.179+j*.284,.175,.451,.399,3,.143,pale)
      f.box(k*(1.491-j*.35),y+3.252+j*.29,.108,.29,.29,.104,shadow,0,pi/4)
    }
  }
  f.cyl(0,y+.751,.233,.083,.098,1.517,ivory,12)
  f.box(0,y+1.478,.244,.305,.172,.323,pale)
  f.box(0,y+2.379,.177,2.641,.12,.147,glow)
  f.cyl(0,y+2.901,.159,.278,.278,.155,dark,24,0,pi/2)
  annulus(f,0,y+2.901,.241,.287,.168,buff)
  lobes(f,0,spring,.271,3.271,2.062,13,.236,pale)
  arch(f,0,spring,.219,3.421,2.156,.227,buff)
  f.box(0,y+4.221,.122,3.639,.154,.259,buff)
  balcony(f,y,2.604,false)
}

function opening(f,x,y,w,h,scalloped=true,blind=false){
  const r=w*.731
  if(blind){
    f.box(x,y+h*.5,.105,w,h,.118,dark)
    arc(f,x,y+h,.104,w,r,.128,dark,true)
  }
  if(scalloped)lobes(f,x,y+h,.19,w*1.148,r*1.118,7,.178,buff)
  else arch(f,x,y+h,.138,w*1.118,r,.161,warm,true)
  for(const k of sides)f.box(x+k*(w+.112)/2,y+h*.5,.175,.128,h,.216,glow)
  for(let j=-3;j<=3;j++)f.box(x+j*w*.125,y+h*.5,.188,.023,h,.031,iron)
  f.box(x,y+h*.529,.197,w,.042,.039,iron)
  f.box(x,y-.046,.218,w*1.28,.109,.235,pale)
}

function oriel(f,y){
  opening(f,0,y,1.12,1.752,false)
  f.box(0,y+2.897,.018,1.784,.595,.068,tawny)
  f.box(0,y+3.196,.056,1.925,.128,.096,buff)
  const half={angle:pi,start:-pi/2,steps:24}
  revolve(f,material('ashlar',ivory),[[y-.527,.212],[y-.41,.591],[y-.18,.829],[y-.097,.931],[y+.033,.91]],{...half,creases:[1,2,3]})
  revolve(f,material('ashlar',ivory),[[y+.78,.792],[y+.861,.906],[y+.958,.878],[y+.958,.683]],{...half,creases:[2]})
  for(let j=-4;j<=4;j++){
    const g=placed(f,0,0,j*pi/8,0)
    spindle(g,0,y,.794)
    g.beam(0,y-.473,.272,0,y-.139,.839,.109,glow)
  }
}

// Aligned slit windows and the broad balcony on the first landing,
// then the higher return and small round balconette. The east face
// carries the extra pair of tall lobed openings above the first rail.
function lower(f,i,windows){
  const east=i===1
  for(const x of [-3.81,0,3.81]){
    if(x)f.box(x,9.28,.027,1.164,2.643,.074,tawny)
    opening(f,x,8.18,.398,1.346,true,x!==0)
    f.box(x,9.676,.108,.612,.625,.08,warm,0,pi/4)
    f.box(x,10.612,.131,1.32,.105,.278,buff)
  }
  windows.push([8.18,0,.398,1.346,.29])
  if(east){
    opening(f,0,5.887,.477,1.161,false,true)
    drapedStatue(f,{x:0,y:5.88,z:.248,height:1.215,lady:true,colour:ivory})
  }else{
    f.box(0,6.344,.047,1.474,1.393,.189,ivory)
    f.box(0,6.343,.127,1.22,1.145,.112,bronze)
    for(let j=0;j<8;j++)f.box(0,6.742-j*.111,.193,.884,.021,.014,buff)
  }
  const y=landing(i===3?7:8+i)+.327
  windows.push([y,0,1.101,1.993,.805])
  opening(f,0,y,1.101,1.993)
  arch(f,0,y+1.665,.173,3.112,2.511,.166,glow)
  lobes(f,0,y+1.681,.234,3.26,2.526,13,.263,pale)
  f.cyl(0,y+3.556,.175,.171,.171,.099,dark,16,0,pi/2)
  for(const k of sides){
    f.cyl(k*1.469,y+.824,.246,.083,.113,1.65,ivory,10)
    f.box(k*1.469,y+1.598,.239,.386,.243,.359,buff)
    f.box(k*1.844,y+2.337,.08,.066,4.945,.147,glow)
  }
  f.box(0,y+4.817,.103,3.774,.153,.174,glow)
  balcony(f,y,3.517,true)
  if(east)windows.push([17.794,1.133,.911,1.792,.666])
  if(east)for(const k of sides){
    const x=k*1.133
    f.box(x,20.994,.043,1.71,1.269,.084,tawny)
    opening(f,x,17.794,.911,1.792)
    for(let j=0;j<2;j++)for(const side of sides){
      const X=x+side*.352,Y=20.47+j*.678
      f.box(X,Y,.112,.45,.45,.111,shadow,0,pi/4)
      f.beam(X-side*.311,Y-.472,.24,X+side*.316,Y+.471,.24,.169,pale)
      f.beam(X+side*.311,Y-.472,.24,X-side*.316,Y+.471,.24,.169,glow)
    }
    lobes(f,x,19.581,.245,1.511,1.249,9,.17,buff)
  }
  const b=east?21.41:landing(i===3?11:12+i)+.494
  windows.push([b,0,1.12,1.752,.819])
  oriel(f,b)
}

// Each ramp looks through the wall itself. Paired lights share one broad
// interior recess, narrowing to separate arches at the balcony. Their
// stone seats and reveals are two metres deep.
function shell(f,i,windows){
  const ashlar=material('weatheredAshlar','#b9a584')
  const stoneBed=(x,w,start,end)=>{
    for(const [a,b,c] of [[start,Math.min(end,2.51),ashlar],[Math.max(2.51,start),end,brick]]){
      if(b>a)f.box(x,(a+b)/2,-1,w,b-a,2,c)
    }
  }
  const r=1.784
  for(const k of sides){
    const left=i===3&&k===1
    stoneBed(k*(r+4.8)/2,4.8-r,left?4.413:0,50.618)
    if(left)stoneBed((r+3.075)/2,3.075-r,0,4.413)
    if(i%2)continue
    f.box(5.8*k,1.243,-1,2,2.534,2,ashlar)
    f.box(5.8*k,26.558,-1,2,48.095,2,brick)
  }
  let base=0
  for(const [y,x,w,h,a] of windows){
    const right=x+w/2,spring=y+h,top=spring+a
    stoneBed(0,2*r,base,y)
    for(const k of sides){
      const b=right+(r-right)/2
      f.box(k*b,(y+top)/2,-1,r-right,top-y,2,brick)
    }
    const depth=x?.371:2
    if(x){
      const gap=x-w/2
      f.box(0,(y+top)/2,-depth/2,2*gap,top-y,depth,brick)
      // Inner arch spans both openings.
      spandrel(f,0,spring,depth/2-1,2*right,a,2-depth,brick,true)
    }
    for(const k of x?sides:[1])spandrel(f,x*k,spring,-depth/2,w,a,depth,brick,true)
    arch(f,0,spring,-2.035,right*2+.061,a+.073,.166,tawny,true)
    f.box(0,y-.06,-1.041,right*2+.042,.114,2.242,ashlar)
    for(const k of sides){
      f.box(k*(right+.063),y+h/2,-2.017,.148,h,.123,tawny)
      f.box(k*(right+.065),spring-.04,-2.03,.289,.138,.217,buff)
    }
    base=top
  }
  stoneBed(0,2*r,base,50.618)
  // External string courses are rings, clear of the ramp and stair.
  for(const [y,w,h,c] of [[2.53,13.69,.14,buff],[44.98,13.79,.221,warm],[45.18,13.89,.17,buff],
    [49,13.94,.32,glow],[49.46,13.79,.62,brick],[50.35,14.04,.331,buff],[50.75,14.25,.24,pale]]){
    if(i!==3||y>3)f.box(0,y,(w-13.6)/2-.226,w,h,.452,c)
  }
}

function shaft(f,i){
  const windows=[]
  lower(f,i,windows)
  for(const k of sides){
    sebka(f,k*4.113,25.861,9.051)
    sebka(f,k*4.113,35.352,8.748)
  }
  for(let j=0;j<4;j++){
    const y=landing(16+(i===3?-1:i)+j*4)+.341
    windows.push([y,.641,1.095,1.52,.642])
    ajimez(f,y,j+i+1)
  }
  shell(f,i,windows)
  // Pinched headers around the tall double lights and shadowed pockets
  // underneath each marble balcony, all on the same landing centres.
  for(const [y,x] of windows)if(x===.641){
    for(const k of sides){
      f.box(k*1.864,y+2.013,.114,.066,4.613,.197,buff)
      f.box(k*1.963,y+2.003,.056,.074,4.851,.115,warm)
      for(let j=0;j<4;j++){
        const u=k*(.35+j*.31)
        f.box(u,y-.338,.126,.154,.368,.241,warm)
        f.box(u,y-.257,.25,.177,.156,.179,buff)
      }
    }
    for(let j=-8;j<=8;j++)f.box(j*.217,y+4.399,.153,.149,.214,.241,j%2?buff:warm)
  }
  for(let j=0;j<3;j++){
    f.box(0,44.378+.176*j,.074+.057*j,12.306+j*.51,.116,.233+.121*j,j===1?warm:buff)
  }
  for(let j=-5;j<=5;j++){
    const x=j*1.054
    f.box(x,46.165,.043,1.055,1.276,.095,j===-2?dark:tawny)
    arc(f,x,46.791,.054,1.057,.708,.104,tawny,true)
    lobes(f,x,46.791,.169,1.052,.924,7,.212,pale)
    arch(f,x,46.791,.132,1.084,.949,.138,warm)
    f.cyl(x-.532,46.145,.178,.071,.087,1.283,ivory,10)
    f.box(x-.532,46.791,.196,.243,.216,.257,pale)
    f.cyl(x,47.944,.112,.169,.169,.142,recess,12,0,pi/2)
    for(const k of sides)f.beam(x,47.48,.18,x+k*.641,48.267,.18,.129,buff)
  }
  for(const k of sides)f.box(k*5.888,46.946,.14,.184,3.016,.294,buff)
  for(const y of [45.39,48.381])f.box(0,y,.084,12.118,.183,.36,buff)
  for(let n=0;n<31;n++){
    const x=(n-15)*.426
    f.box(x,48.72,.103,.19,.39,.26,buff)
    f.box(x,50.02,.13,.28,.24,.22,n%2?blue:buff,0,pi/4)
  }
}

const cordage=material('wood','#795539')
const cobalt=material('tile','#20354b'),enamel=material('tile','#346972')
const cream=material('weatheredAshlar','#ebdab8'),ochre=material('brick','#b3794d')

// Face-mounted azulejos. The white outlines remain visible against the
// dark indigo at the scale of the adjoining plaza.
function estrellas(f,x,y,z,r){
  f.box(x,y,z,r*1.93,r*1.93,.071,cream)
  f.box(x,y,z+.042,r*1.44,r*1.44,.045,cobalt,0,pi/4)
  f.box(x,y,z+.069,r*1.11,r*1.11,.027,ivory,0,pi/4)
  f.box(x,y,z+.092,r*.682,r*.682,.036,enamel,0,pi/4)
  for(const d of sides)for(const k of sides)
    f.box(x+k*r*.681,y+d*r*.681,z+.04,r*.299,r*.299,.038,cobalt,0,pi/4)
}
function courses(f,w,z,bands){
  for(const [y,h,d,c] of bands)f.box(0,y,z+d/2-.065,w+2*d-.13,h,d+.13,c)
}
function bellPier(f,x,w){
  f.box(x,55.692,-.547,w,9.523,1.094,brick)
  f.box(x,53.917,.127,w+.046,4.47,.383,cream)
  for(const k of sides){
    const u=x+k*.183
    f.box(u,53.939,.333,.225,4.043,.071,buff)
    for(const y of [53.028,54.821]){
      f.box(u,y,.374,.177,1.566,.038,cobalt)
      f.box(u,y,.4,.089,1.503,.016,enamel)
      for(let i=-4;i<=4;i++)f.box(u,y+i*.171,.416,.068,.071,.027,blue,0,pi/4)
    }
    f.box(x+k*w*.455,53.882,.321,.081,4.051,.136,ivory)
  }
  for(const y of [52.071,53.916,55.721])estrellas(f,x,y,.368,.143)
  for(const [y,h,W,d,c] of [[51.764,.192,w+.25,.541,cream],[51.896,.075,w+.178,.513,buff],
    [55.941,.146,w+.162,.522,buff],[56.091,.157,w+.296,.641,cream],[56.219,.112,w+.111,.49,recess]])
    f.box(x,y,d*.461,W,h,d,c)
}

function bellFront(f,bell){
  // Four rectangular bell openings flank a single arched opening. The
  // four little circles above the lintels are open through the wall.
  const major=Math.abs(Math.cos(f.yaw))>.5
  const h=58.74,head=56.804,R=1.36
  spandrel(f,0,head,-.546,2*R,R,1.092,brick,true)
  f.box(0,(head+R+h)/2,-.546,R*2,h-head-R,1.092,brick)
  for(const [r,z,d,c] of [[1.313,-.005,.135,ochre],[1.413,.087,.171,buff],
    [1.568,.057,.163,cream],[1.667,.181,.091,pale],[1.364,-1.033,.19,warm]])
    archBand(f,0,head,z,r,r,d,c)
  for(const k of sides){
    for(const [a,b] of [[R,2.071],[3.601,4.425],[5.955,6.8]])
      bellPier(f,k*(a+b)/2,b-a)
    const x=k*1.528
    f.box(x,54.216,.011,.333,5.43,.273,buff)
    f.box(x,head-.129,.166,.591,.285,.576,cream)
    f.box(x,head-.273,.163,.542,.076,.463,recess)
    for(const u of [2.836,5.19]){
      const x=k*u,H=57.368,r=.476,w=1.53
      for(const j of sides){
        f.box(x+j*(w*.5+r)/2,(55.961+h)/2,-.546,(w*.5-r)/2,h-55.961,1.092,brick)
        for(const side of sides)cut(f,'belfry-eye'+side,()=>[[side,1],
          ...samples(12,t=>[side*Math.cos(t*pi/2),Math.sin(t*pi/2)])],
          x,H,-.546,r,r,1.092,ochre,0,j>0?0:pi)
      }
      f.box(x,(55.961+H-r)/2,-.546,2*r,H-r-55.961,1.092,brick)
      f.box(x,(H+r+h)/2,-.546,2*r,h-H-r,1.092,brick)
      f.box(x,56.024,.137,w+.111,.196,.441,cream)
      f.box(x,56.212,.084,w+.221,.148,.36,buff)
      annulus(f,x,H,.038,.513,.173,buff)
      annulus(f,x,H,.081,.613,.223,cream)
      annulus(f,x,H,.154,.659,.156,pale,true)
      for(const j of sides){
        f.box(x+j*.741,53.934,-.088,.062,4.22,.426,warm)
        f.box(x+j*.741,53.935,-.987,.069,4.23,.261,pale)
      }
      f.box(x,51.381,-.52,1.544,.899,1.123,brick)
      f.box(x,51.857,-.493,1.665,.142,1.326,cream)
      const radius=u>4?(k>0?.493:.543):(k>0?.577:.52)
      bell(f,x,53.148+.17*k,-.479,radius,1.641)
    }
    for(const u of [1.768,4.006,6.262]){
      estrellas(f,k*u,57.438,.068,.361)
      for(const j of sides)estrellas(f,k*u,57.438+j*.609,.062,.166)
    }
    for(let j=0;j<3;j++){
      const Z=.471-j*.051
      f.beam(0,59.563-j*.145,Z,k*2.041,58.822-j*.145,Z,j===1?.168:.103,j===1?cream:buff)
    }
  }
  f.box(0,51.382,-.521,2*R,.894,1.126,brick)
  f.box(0,51.849,-.513,2*R,.142,1.345,cream)
  bell(f,0,major?54.101:53.794,-.529,major?1.044:.748,2.854,major)
  // One fixed bell at each internal angle. The clock bell is separate.
  bell(f,4.53,53.496,-2.295,.741,2.551,true)
  for(const k of sides)f.box(4.53+k*1.221,56.223,-2.295,.16,1.98,.218,iron)
  f.box(0,59.545,-.541,13.609,1.611,1.09,brick)
  courses(f,13.598,0,[[51.392,.198,.285,buff],[51.545,.133,.454,cream],[51.661,.052,.264,recess],
    [58.492,.102,.141,buff],[58.659,.202,.221,cream],[58.797,.09,.072,recess],
    [59.363,.123,.247,buff],[59.584,.158,.279,cream],[59.754,.137,.181,shadow],
    [59.972,.236,.397,buff],[60.163,.153,.54,cream],[60.284,.105,.493,warm],
    [60.433,.198,.627,cream],[60.604,.162,.438,pale]])
  for(let i=-16;i<=16;i++){
    const u=i*.414
    f.box(u,59.809,.301,.201,.289,.476,buff)
    if(Math.abs(u)>2.019)estrellas(f,u,59.077,.072,.138)
  }
  for(let j=-14;j<=14;j++){
    const x=j*.428
    f.cyl(x,61.232,.024,.064,.091,1.136,pale,10)
    f.cyl(x,61.071,.024,.162,.112,.252,buff,10)
    f.ball(x,61.304,.024,.143,.213,.145,cream)
    f.cyl(x,61.63,.022,.133,.084,.176,cream,10)
  }
  for(const y of [60.785,61.816])f.box(0,y,0,13.612,.175,.562,cream)
  for(const x of [-3.801,-1.27,1.27,3.801]){
    f.box(x,61.359,0,.492,1.547,.618,brick)
    f.box(x,62.088,0,.592,.156,.653,cream)
    f.cyl(x,62.346,0,.123,.289,.394,pale,12)
    f.ball(x,62.557,0,.224,.219,.224,cream)
  }
}

function lilies(s,x,z){
  // A pierced plinth and a bronze vase at each angle of the gallery.
  for(const k of sides){
    s.box(x+k*.476,61.84,z,.293,2.377,1.222,brick)
    s.box(x,61.84,z+k*.476,.704,2.377,.293,brick)
    s.box(x,62.119,z+k*.63,.471,1.006,.092,dark)
    s.box(x+k*.63,62.119,z,.092,1.006,.471,dark)
  }
  for(const [y,h,w,c] of [[60.843,.262,1.541,pale],[61.279,.172,1.369,buff],
    [62.735,.181,1.39,pale],[62.92,.153,1.53,cream],[63.049,.154,1.269,warm]])
    s.box(x,y,z,w,h,w,c)
  revolve(s,cream,[[63.067,.64],[63.24,.557],[63.562,.492],[63.738,.336],[63.794,.379]],{x,z,steps:16,caps:true})
  revolve(s,green,[[63.771,.382],[63.908,.411],[63.988,.223],[64.06,.228],
    [64.19,.429],[64.422,.513],[64.592,.491],[64.812,.233],[64.881,.354],[65.04,.324],[65.12,.167]],{x,z,steps:22,caps:true})
  for(let i=0;i<8;i++){
    const a=i*pi/4,u=Math.cos(a),v=Math.sin(a),r=i%2?.749:.349,y=i%2?66.291:66.85
    const X=x+u*r,Z=z+v*r
    s.beam(x,64.882,z,X,y,Z,.061,green)
    s.beam(x+u*r*.56,65.612,z+v*r*.56,x+u*(r+.237),y-.127,z+v*(r+.237),.103,green)
    s.ball(X,y,Z,.119,.19,.119,green)
    for(const k of sides)s.beam(X,y-.117,Z,X+k*.16*v,y+.16,Z-k*.16*u,.064,green)
  }
}

function clockTemple(f,i){
  // Counter-recessed masonry keeps the columns and carved frieze
  // silhouetted on the sky when viewed from the foot of the tower.
  for(const k of sides)f.box(k*2.177,63.452,3.952,3.537,1.72,.093,brick)
  if(i!==0)f.box(0,63.452,3.952,.823,1.72,.093,brick)
  else f.box(0,64.094,3.952,.823,.43,.093,brick)
  for(let i=-4;i<=4;i++){
    const x=i*.781
    if(x||Math.abs(f.yaw)>.01){
      f.box(x,63.51,4.036,.442,.914,.104,recess)
      f.box(x,63.497,4.112,.368,.782,.069,dark)
    }
    for(const k of sides)f.box(x+k*.218,63.507,4.11,.075,.988,.103,buff)
    f.box(x,64.003,4.115,.56,.11,.163,cream)
  }
  courses(f,7.842,3.923,[[62.845,.237,.234,pale],[62.987,.092,.113,warm],
    [64.236,.16,.283,buff],[64.397,.195,.37,cream],[64.628,.235,.453,pale]])
  for(const k of sides){
    // One corner is hollow to carry the service irons up to the well.
    if(!(i===2&&k===1||i===3&&k===-1))
      f.box(k*2.55,69.117,2.55,1.7,8.841,1.7,ochre)
    for(const [x,z] of [[k*2.487,3.56],[k*3.164,3.448]]){
      const R=Math.abs(x)<3?.392:.236
      revolve(f,cream,[[65.392,1.327],[65.513,1.349],[65.577,1.188],[65.749,1.137],
        [65.822,1.269],[65.972,1.212],[66.11,.989],[67.75,1.014],[70.698,.861],
        [70.751,.962],[70.834,.961],[70.867,.863],[71.007,.94],[71.221,1.189],
        [71.363,1.264],[71.486,1.226]].map(([y,r])=>[y,R*r]),{x,z,steps:18,caps:true})
      f.box(x,71.572,z,R*2.809,.216,R*2.809,pale)
      f.box(x,65.125,z,R*3.038,.739,R*3.038,brick)
      f.box(x,65.337,z,R*3.166,.183,R*3.166,cream)
    }
    for(const y of [66.11,68.184,70.11])estrellas(f,k*2.97,y,3.448,.226)
    f.box(k*2.941,72.159,3.612,1.63,1.05,.721,tawny)
    f.box(k*2.941,72.614,3.615,1.754,.236,.821,cream)
    f.box(k*1.701,67.487,3.487,.144,5.01,.306,buff)
    f.box(k*1.774,69.926,3.527,.549,.285,.463,pale)
    f.box(k*1.762,70.117,3.56,.721,.147,.548,buff)
    f.box(k*2.889,65.104,2.909,1.736,.716,1.814,brick)
    for(let j=0;j<4;j++){
      const X=k*(1.829+j*.4)
      f.box(X,72.123,4.002,.198,.539,.193,buff)
    }
  }
  spandrel(f,0,70.186,3,3.4,1.7,.8,brick,true)
  f.box(0,72.895,3,3.41,2.021,.81,tawny)
  for(const [r,z,w,c] of [[1.69,3.408,.141,cream],[1.843,3.475,.183,warm],
    [1.958,3.507,.148,cream],[2.026,3.554,.084,buff]])
    archBand(f,0,70.186,z,r,r,w,c)
  for(let i=-8;i<=8;i++){
    const a=i*pi/18,r=1.829
    f.box(r*Math.sin(a),70.186+r*Math.cos(a),3.589,.041,.181,.042,cream,0,-a)
  }
  f.box(0,71.997,3.616,.423,.71,.365,pale)
  // Arabic-blue tiles and paired carved blocks below the clock cornice.
  f.box(0,73.093,3.57,7.171,.775,.453,ochre)
  // The abbreviated inscription runs east, north, west, then south.
  const text=['PROVERB18','TVRRIS','FORTISSIMA','NOMEN DNI'][i]
  f.box(0,73.079,3.809,5.117,.726,.116,pale)
  inscription(f,{text,x:0,y:72.814,z:3.876,height:.537,advance:9.1/text.length,colour:bronze,range:171})
  for(const k of sides)estrellas(f,k*3.053,73.078,3.81,.266)
  for(let i=-9;i<=9;i++)f.box(i*.383,73.691,3.768,.184,.336,.537,pale)
  courses(f,7.029,3.514,[[72.592,.16,.372,warm],[72.716,.087,.397,pale],
    [73.45,.156,.261,pale],[73.581,.096,.312,recess],[73.914,.243,.628,buff],
    [74.092,.149,.544,cream],[74.228,.157,.486,warm]])
  for(const k of sides){
    const x=3.082*k
    f.box(x,74.693,3.083,.934,.846,.934,brick)
    f.box(x,75.106,3.083,1.047,.162,1.047,cream)
    f.cyl(x,75.474,3.083,.212,.471,.576,pale,10)
    f.ball(x,75.839,3.083,.363,.391,.363,cream)
  }
}

function crownOrder(s,base,h,r,width){
  const gap=2*r*Math.sin(pi/8)-width,centre=r*Math.cos(pi/8),head=base+h-1.13
  for(let i=0;i<8;i++){
    const f=placed(s,0,0,i*pi/4,0),g=placed(s,0,0,(i+.5)*pi/4,0)
    f.box(0,base+h*.5,r,width*.843,h,width*.993,ochre)
    if(base<78)f.box(0,base-.183,r+.061,width*1.294,.376,width*1.398,buff)
    f.cyl(0,base+h*.5,r+width*.498,width*.27,width*.334,h-.977,cream,12)
    for(const [v,b,c] of [[base+.319,.628,brick],[base+.688,.141,pale],
      [head,.153,cream],[base+h-.353,.709,brick],[base+h-.033,.197,pale]])
      f.box(0,v,r+.095,width*1.294,b,width*1.382,c)
    f.ball(0,base+h+.773,r+.087,width*.425,width*.441,width*.425,cream)
    f.cyl(0,base+h+.451,r+.087,width*.284,width*.561,.61,buff,10)
    spandrel(g,0,head,centre,gap,gap*.5,width,brick,true)
    archBand(g,0,head,centre+width*.542,gap*.52,gap*.52,.112,pale)
    const y=head+gap*.5
    g.box(0,(y+base+h)/2,centre,gap,base+h-y,width,ochre)
  }
  const R=r+width*.871
  for(const [v,t,d,c] of [[base-.313,1,.19,pale],[base-.079,.97,.289,brick],
    [base+.161,1,.17,cream],[base+h-.453,.949,.153,pale],[base+h-.231,.986,.206,buff],
    [base+h+.031,1.053,.201,cream],[base+h+.172,1.001,.124,brick]]){
    if(base<78&&v<base+1)continue
    const a=v-d/2,b=v+d/2,q=v>84?.693:.864
    revolve(s,reliefColour(c,'ashlar'),[[a,q],[a,R*t],[b,R*t],[b,q],[a,q]],{steps:40,creases:[1,2,3]})
  }
}

function lantern(s,bell){
  for(let i=0;i<4;i++)clockTemple(placed(s,0,0,i*pi/2,0),i)
  bell(s,0,66.778,0,1.343,5.492,true)
  for(const k of sides){
    s.box(k*2.652,70.886,0,.236,4.058,.361,iron)
    s.box(k*2.648,69.129,k<0?.579:0,.373,.431,k<0?4.472:5.63,cordage)
  }
  crownOrder(s,74.893,5.14,2.216,.697)
  crownOrder(s,80.667,4.522,1.326,.43)
  revolve(s,green,[[85.337,1.684],[85.632,1.729],[85.831,1.633],[86.223,1.538],
    [86.691,1.256],[86.971,.851],[87.172,.591],[87.366,.53]],{steps:32,caps:true})
  for(let j=0;j<12;j++){
    const f=placed(s,0,0,j*pi/6,0)
    f.beam(0,85.702,1.68,0,86.681,1.271,.078,bronze)
    f.beam(0,86.681,1.271,0,87.285,.573,.074,bronze)
  }
  s.cyl(0,88.21,0,.24,.48,1.91,bronze)
  s.ball(0,89.54,0,.736,.745,.736,bronze)
  s.cyl(0,90.6,0,.295,.259,.98,green)
  const f=placed(s,0,0,pi*.42,91.02)
  drapedStatue(f,{x:0,y:0,z:0,height:3.54,lady:true,hands:[[-.51,1.12,.19],[.51,1.15,.13]],twist:-.15,step:.2,colour:green})
  f.ball(0,3.41,.01,.29,.237,.297,green)
  f.beam(-1.15,.14,.38,-1.15,3.91,.38,.082,bronze)
  cut(f,'labarum',()=>[[0,0],[-1.41,.28],[-1.75,.51],[-1.41,1.83],[0,2.11]],-1.15,1.32,.37,1,1,.115,green)
  f.beam(.85,1.76,.22,1.69,3.81,.22,.084,bronze)
  for(let j=0;j<7;j++)for(const k of sides)f.beam(1+j*.096,2.2+j*.229,.21,1.12+j*.096+k*.21,2.63+j*.229,.21,.061,green)
}

export function giralda(frame,street,animations){
  const bells=belfry(frame)
  const s=placed(frame,towerX,towerZ,0,0)
  for(let i=0;i<4;i++){
    const f=placed(s,0,0,i*pi/2,0),front=placed(f,0,6.8,0,0)
    shaft(front,i)
    bellFront(front,bells.hang)
    lilies(f,6.31,6.31)
  }
  lantern(s,bells.hang)
  animations.push(bells.finish())
  return ascent(s)
}
