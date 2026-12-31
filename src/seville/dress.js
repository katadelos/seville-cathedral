// Oxford's wardrobe supplies the fitted limbs, rolled lapels, boots,
// separate finger groups and projected apron. The detachable dress here
// uses the same joint numbers and dye rows as those surfaces.
import {figure,tint} from '../activity/people/figure.js'
import {hats,workwear,wraps,cuts} from './streetTailoring.js'

const {sin,cos,PI,abs,max,min}=Math
const sides=[-1,1],tau=2*PI,mix=(x,y,t)=>x+(y-x)*t
const white='#ffffff',jet='#242125',navy='#293346'
const wool=['#474246','#413836','#64574c','#615c50','#353b45','#443936','#39383c','#534b46']
const felt=['#292427','#4e4137','#52443a','#736558','#333134','#363034','#454343','#686361']
const poplin=['#dbd0b8','#c6c1b5','#c5b8a6','#b2b2ac','#d9cfba','#b7b6aa','#b1b9be','#dfd2c1']
const silk=['#523646','#6e3232','#865c36','#6b3b32','#424058','#3c5156','#553139','#383443']
const black=['#2d2a2f','#332e34','#212125','#292937','#363238','#322e30','#353437','#29292c']
const blouse=['#7894a6','#b6ae9d','#d0bdad','#59768b','#d1bfa2','#cdc5b9','#a59f91','#d5cbbd']

// W.D. Howells, Familiar Spanish Travels (1913), Seville and Córdoba.
// The account describes black veils on foot, touches of blue and brown,
// black and grey hats with stiff flat brims. Dyes, materials and the
// occasional visiting lady in a feathered hat are artistic estimates.
export function outfit(kind,seed){
  const colours={fixed:white,linen:white,leather:white,metal:white}
  const cloth={}
  const pick=(a,bit=0)=>a[(seed>>>bit)%a.length]
  const tie=pick(silk,14),suit=pick(wool,11)
  const set=layers=>Object.assign(colours,layers)
  if(kind==='gentleman'){
    const brim=pick(['country','country','bowler','straw','country','bowler','country','straw'],18)
    const bow=(seed&3)===1,linen=(seed>>>4&7)===1
    const coat=linen?'#bdaa8d':suit
    set({top:coat,sleeve:coat,facing:coat,trousers:(seed&4)?coat:pick(wool,24),
      waistcoat:pick(wool,22),finery:seed&128?white:false,
      band:!bow&&tie,bow:bow&&tie,strawBand:brim==='straw'&&tie,
      straw:brim==='straw'&&'#cdb486',bowler:brim==='bowler'&&jet,
      country:brim==='country'&&pick(felt,5)})
    // The facing extends around the quarters. Use a quiet plain weave
    // here and reserve the checks for the waistcoat below the lapels.
    cloth.waistcoat=3
  }else if(kind==='worker'){
    const cap=(seed&3)===2,shirt=pick(poplin,17),vest=(seed&4)?suit:shirt
    set({top:vest,sleeve:shirt,trousers:pick(wool,6),breeches:pick(wool,6),
      braces:vest===shirt&&pick(felt,2),neckerchief:seed&16?tie:false,
      country:!cap&&pick(felt,9),cap:cap&&suit})
    cloth.cap=3
    cloth.sleeve=seed&8?5:1
  }else if(kind==='child'){
    const shirt=seed&4?'#e9ddc6':'#bbb7a9'
    set({top:shirt,sleeve:shirt,trousers:navy,breeches:navy,knickers:navy,sailor:navy,
      cap:seed&2?navy:false,straw:seed&2?false:'#d8bc87',strawBand:seed&2?false:navy})
  }else if(kind==='lady'){
    const visitor=(seed>>>12&7)===1
    const dark=pick(black,15),colour=visitor?pick(silk,4):seed&3?dark:'#3e5c71'
    const jacket=(seed&7)!==0,top=jacket?colour:pick(blouse,8)
    set({top,sleeve:top,suit:colour,facing:jacket&&top,
      finery:white,edging:!visitor&&dark,bonnet:!visitor&&jet,
      hat:visitor&&pick(['#a48765','#b69e77','#433c3f','#746056'],20),
      hatband:visitor&&tie,flowers:visitor&&white,fichu:(visitor||!jacket)&&'#ded6c7',
      linen:jacket&&!visitor?'#77706b':white})
    cloth.top=cloth.sleeve=jacket?1:6
  }else if(kind==='vendor'){
    const shirt=pick(blouse,8)
    set({top:shirt,sleeve:shirt,suit:suit,apron:pick(poplin,12),
      shawl:seed&1?tie:false,bonnet:seed&1?false:pick(silk,20),garter:suit})
    cloth.apron=seed&4?1:5
    cloth.sleeve=cloth.top=6
  }else if(kind==='priest'||kind==='nun'){
    const sister=kind==='nun',colour=sister?pick(['#352c2a','#333438','#29252b']):jet
    set({top:colour,sleeve:colour,suit:colour,bonnet:sister&&colour,
      country:!sister&&seed&1?jet:false,tunic:colour,linen:sister?white:'#3d373c'})
  }
  return {colours,cloth}
}

// A flat Cordobés is turned over a shallow, slightly conical block.
// The priest has a broad rolled brim turned up at the sides.
function cordobes({joint,loft,line,surface},level,clerical){
  joint(3,'country')
  const n=[48,22,14,8][level],fine=level===0
  const edge=clerical?.208:.182
  const bend=(p,a)=>{
    const k=max(0,(Math.hypot(p[0],p[2])-.114)/.087)
    p[1]+=(clerical?.052*sin(a)**2*k:0)-.011*cos(a)-.005*sin(a)
    p[3].multiplyScalar(.94+.05*cos(3*a))
  }
  const rows=[[1.651,.083,.087,0,0,.45],[1.646,edge,edge+.013,0,0,.75],
    [1.65,edge+.002,edge+.015],[1.655,edge,edge+.013],[1.657,.105,.124,0,0,.71],
    [1.662,.103,.122],[1.737,.097,.114],[1.748,.095,.112],[1.753,.087,.104],[1.751,0,0]]
  loft(level>1?[rows[1],rows[3],rows[4],rows[7],rows[9]]:rows,white,n,bend,true)
  if(level>1)return
  loft([[1.659,.105,.125],[1.665,.106,.126],[1.685,.104,.123],[1.691,.103,.121]],
    tint(white,.51),n,bend,true)
  if(!fine)return
  line(tint(white,1.24),.0027,Array.from({length:n+1},(_,i)=>{
    const a=tau*i/n,p=[edge*sin(a),1.655,(edge+.014)*cos(a),tint(white,1)]
    bend(p,a)
    return p.slice(0,3)
  }),0,4,108)
  for(const d of sides)surface(8,4,(u,v)=>{
    const a=-1.43+d*.392*u
    return [(.108+.009*sin(PI*u))*sin(a),1.684+(v-.5)*(.016+.013*u),
      .129*cos(a),tint(white,.49+.24*cos(5*v))]
  },false,d<0)
}

// Split the veil at the nape. The upper part follows the sitter's
// head while the triangular fall remains supported on the shoulders.
function veil({joint,loft,surface,line,oval},level,kind){
  const sister=kind==='nun',market=kind==='vendor',fine=level===0
  const n=[42,20,14,8][level],top=sister?1.754:market?1.743:1.762
  joint(3,'bonnet')
  const profile=[
    [1.402,.138,.151,-.032,1.065],[1.477,.115,.146,-.021,1.097],
    [1.555,.105,.142,-.014,1.102],[1.618,.106,.137,-.005,1.028],
    [1.668,.104,.129,0,.673],[1.697,.095,.116,-.009,0],
    [1.721,.081,.092,-.018,0],[top-.014,.07,.061,-.041,0],[top-.002,.037,.034,-.049,0],[top,0,0,-.054,0]]
  function crown(u,j,inner=0){
    const [height,w,r,z,gap]=profile[j]
    const a=gap+u*(tau-2*gap)
    const pleat=cos(14*a+.23*j),fold=(.003+.006*(1-j/9))*pleat*(j===9?0:1)-inner
    const knot=market?-.009*sin(a):0
    return [(w+fold)*sin(a),height+knot-.004*pleat,(r+fold)*cos(a)+z,
      tint(white,(inner?.58:.94)+.217*pleat)]
  }
  const m=level<2?[0,1,2,3,4,5,6,7,8,9]:[0,2,4,5,7,9]
  if(market)m.shift()
  for(const inside of level<2?[false,true]:[false])
    surface(n,m.length-1,(u,v,i,j)=>crown(u,m[j],inside?.003:0),false,inside)
  if(level<2){
    for(const end of [0,1]){
      const edge=m.filter(i=>i<=5).map(i=>crown(end,i).slice(0,3))
      line(tint(white,1.6),.005,edge,0,4,32)
      if(fine&&!sister&&!market)for(let i=0;i<5;i++){
        const [x,y,z]=edge[i],[X,Y,Z]=edge[i+1]
        line(tint(white,1.52),.0023,[[x,y,z],[mix(x,X,.5)+(end?.012:-.012),mix(y,Y,.5),mix(z,Z,.5)+.012],[X,Y,Z]],0,4,16)
      }
    }
    if(market){
      oval(white,0,1.512,-.15,.029,.032,.033)
      for(const d of sides)line(white,.021,[[0,1.512,-.15],[.016*d,1.46,-.139],[.047*d,1.428,-.124]],.52)
    }
  }
  if(market)return
  if(sister){
    joint(3)
    // The coif is visible only at the brow and beside the cheeks.
    // Carry both ends beneath the darker outer veil.
    surface(n,4,(u,v)=>{
      const a=(2*u-1)*1.422
      return [.118*sin(a),1.622+.055*v+.021*cos(a),.14*cos(a)-.015*v,'#e4dece']
    })
    for(const d of sides)surface(6,8,(u,v)=>{
      const x=.058+.023*sin(PI*v)+.04*u
      return [d*x,1.436+.229*v,.096-.049*u+.003*cos(4*PI*v),'#e4dece']
    },false,d<0)
    joint(0)
    loft([[1.235,.148,.148,.014],[1.286,.209,.159,.009],[1.334,.243,.137],
      [1.39,.179,.113],[1.435,.114,.109],[1.471,.081,.091,.018]],
    '#ede6d5',n,(p,t,j)=>{
      p[1]-=.035*cos(t)*(1-j/5)
      p[3].multiplyScalar(.89+.11*cos(8*t))
    },true)
  }
  joint(0,'bonnet')
  const rows=[[sister?.895:1.006,.206,.18,-.033],
    [1.173,.249,.172,-.03],[1.28,.296,.178,-.008],[1.338,.305,.167,-.012],
    [1.391,.248,.141,-.011],[1.443,.136,.148,-.007],[1.503,.116,.122,-.014]]
  const hem=(u,j,off=0)=>{
    const [y,w,r,z]=rows[j]
    const start=(sister?1.293:.223)+(sister?.654:.97)*(j/6)**3
    const a=start+u*(tau-2*start),s=sin(a),c=cos(a)
    const ripple=cos(13*a+.593*j)+.46*cos(21*a-.25*j)
    const fold=.012*ripple*(1-j*.104)+off
    return [(w+fold)*s,y+(1-j/6)**4*(.177*s*s+.024*c+.014*ripple),
      z+(r+fold)*c+.011*max(c,0),tint(white,.89+.221*ripple)]
  }
  surface(n,6,(u,v,i,j)=>hem(u,j))
  if(level<2)surface(n,6,(u,v,i,j)=>hem(u,j,-.002),false,true)
  if(level<2){
    const binding=tint(white,1.51)
    line(binding,.006,Array.from({length:n+1},(_,i)=>hem(i/n,0,.002).slice(0,3)),0,4,n*3)
    for(const k of [0,1])line(binding,.006,rows.map((_,j)=>hem(k,j,.002).slice(0,3)),0,4,42)
  }
  if(fine&&!sister){
    // Scalloped looped edge and the line of raised floral medallions.
    for(let j=0;j<26;j++){
      const point=t=>hem((j+t)/26,0,.006).slice(0,3)
      const p=point(.5)
      line(tint(white,1.45),.0025,[point(0),[p[0],p[1]-.039,p[2]],point(1)],0,4,16)
      const [x,y,z]=hem((j+.5)/26,0,.012)
      for(let k=0;k<4;k++)oval(tint(white,1.87),x+.011*cos(k*PI/2),y+.016*sin(k*PI/2)+.032,z,
        .007,.01,.006,8,5)
    }
    // Open lace at the front return. A loose double row of loops
    // follows the edge of the same panel as it lies over the bodice.
    for(const d of sides){
      const edge=(v,delta)=>{
        const i=min(5,Math.floor(v)),a=d<0?1:0
        const p=hem(a,i,.003),q=hem(a,i+1,.003)
        return [mix(p[0],q[0],v-i)-d*delta,mix(p[1],q[1],v-i),mix(p[2],q[2],v-i)+delta*.36]
      }
      for(let i=0;i<13;i++){
        const v=i*.34
        line(tint(white,1.68),.0023,[edge(v,0),edge(v+.17,.017),edge(v+.34,0)],0,4,14)
        line(tint(white,1.22),.0023,[edge(v,.001),edge(v+.17,-.022),edge(v+.34,.001)],0,4,14)
      }
    }
  }
}

// A soutane's long skirts are on the walking hem, its upper placket
// on the coat. Their overlap at the sash hides the turn of the pelvis.
function cassock({joint,loft,line,oval,surface},level,front){
  const n=[50,28,18,9][level],fine=level===0
  joint(4,'suit')
  const rows=[[.19,.239,.232,-.039,0,.35],[.108,.258,.264,-.042,0,.61],
    [.115,.267,.281,-.043],[.13,.269,.28,-.043],[.149,.265,.275,-.041],
    [.36,.248,.256,-.037],[.54,.233,.237,-.021],[.674,.223,.208,-.014],
    [.829,.219,.181,-.003],[.932,.204,.154],[1.024,.174,.133]]
  loft(level>1?[rows[2],rows[5],rows[8],rows[10]]:rows,white,n,(p,a)=>{
    const t=1-p[1],fold=(.026*t+.007)*(.62*cos(13*a+.54*t)+.49*cos(9*a-.8*t))
    const back=(1-cos(a))*.33+.52
    p[0]+=back*fold*sin(a)
    p[2]+=back*fold*cos(a)-.016*t
    p[1]+=t*.012*cos(3*a)
    p[3].multiplyScalar(.94+10*fold)
  },true)
  if(level>1)return
  const opening=[[0,.118,.24],[0,.362,.218],[0,.537,.208],[0,.685,.188],[0,.839,.18],[0,.957,.161]]
  line(tint(white,1.27),.0048,opening)
  if(fine)for(let i=0;i<15;i++){
    const y=.311+i*.043
    oval('#bcb6b1',0,y,.276-.116*y,.008,.008,.006,11,7)
  }
  joint(0,'tunic')
  loft([[.921,.2,.152],[.93,.218,.178],[.997,.204,.163],[1.009,.195,.153]],
    white,n,(p,t,j)=>p[3].multiplyScalar(.78+.11*sin(t*7+3*j)),true)
  surface(14,9,(u,v)=>{
    const y=.982+.438*v,w=.131-.062*v**7,x=(2*u-1)*w
    return [x,y,front(x,y)+.031-.038*(2*u-1)**10,tint(white,.86+.11*cos(5*u))]
  })
  for(let i=0;i<10;i++){
    const y=1.013+.043*i
    oval('#bbbbbb',0,y,front(0,y)+.034,.008,.008,.006,11,8)
  }
  loft([[1.367,.101,.117],[1.385,.098,.11,.011],[1.429,.079,.091,.012],
    [1.447,.074,.085,.014]],white,n,null,true)
  joint(0)
  loft([[1.442,.074,.086,.014],[1.455,.071,.082,.013],[1.456,.059,.071,.014]],'#ede4d1',n,null,true)
}
function crucifix({joint,line,oval},level){
  if(level>1)return
  joint(0)
  const brass='#917344',dark='#442f22'
  for(const d of sides){
    const path=[[d*.106,1.415,.081],[d*.094,1.324,.138],[d*.072,1.24,.166],
      [d*.039,1.197,.173],[0,1.155,.171]]
    line(dark,.0042,path,0,4,31)
    if(!level)for(let j=0;j<4;j++){
      const a=path[j],b=path[j+1]
      for(let i=1;i<=3;i++)oval(brass,...a.map((v,k)=>mix(v,b[k],i/3)),.006,.006,.006)
    }
  }
  line(dark,.009,[[0,1.169,.171],[0,1.119,.169],[0,1.057,.157]])
  line(dark,.009,[[-.035,1.13,.169],[.035,1.13,.169]])
  line(brass,.0037,[[0,1.146,.18],[0,1.079,.171]])
  line(brass,.0037,[[-.023,1.13,.18],[.023,1.13,.18]])
}
function childSocks(parts){
  // The Oxford child's breeches use the same leg outline as a trouser.
  // Narrow below the bloused knee and bring the dark hose into the boot.
  for(const {joint,dye,geometry:g} of parts){
    if(abs(joint)!==2||dye!=='trousers')continue
    const {position:p,color:c}=g.attributes,x=Math.sign(joint)*.092
    for(let i=0;i<p.count;i++){
      const t=min(1,max(0,(.393-p.getY(i))/.074))
      const scale=1-.306*t,k=1-.44*t
      p.setXYZ(i,x+(p.getX(i)-x)*scale,p.getY(i),p.getZ(i)*scale)
      c.setXYZ(i,k*c.getX(i),k*c.getY(i),k*c.getZ(i))
    }
    g.computeVertexNormals()
  }
}

function walkingSkirt(parts,fitted){
  // Keep clearance over the moving boot. A tailored walking skirt has
  // a narrower foot and less train than the Oxford turn-of-century cut.
  for(const {joint,geometry:g} of parts){
    if(joint!==4)continue
    const {position:p}=g.attributes
    for(let i=0;i<p.count;i++){
      const y=p.getY(i),drop=max(0,1-y/.817)**1.31
      const x=p.getX(i),z=p.getZ(i),t=drop*(fitted?.93:.49)
      p.setXYZ(i,x*(1-.29*t),y+.026*t,z*(1-(z<0?.36:.165)*t)+.009*t)
    }
    g.computeVertexNormals()
  }
}

function distantHair({joint,loft},lady,level){
  // Keep the crown closed when the portrait gives way to its cheaper
  // outline. The temple line recedes so the ears remain visible.
  joint(3,'hair')
  loft([[1.642,.091,.109,0],[1.678,.087,.112,-.009],[1.711,.058,.071,-.006],
    [1.728,.002,.002,-.006]],white,level===2?12:7,(p,a,i)=>{
      p[1]-=.115*(1-i/3)**2*(1-cos(a))/2
    },true)
  if(lady)loft([[1.528,.03,.042,-.088],[1.574,.067,.059,-.092],
    [1.657,.034,.032,-.068]],white,7)
}

export function dress(kind,level){
  const lady=kind==='lady',vendor=kind==='vendor',sister=kind==='nun'
  const worker=kind==='worker',child=kind==='child',priest=kind==='priest'
  const female=lady||vendor||sister
  const parts=figure(female,level,false,(b,_,lod,aviator,front)=>{
    if(female)veil(b,lod,kind)
    if(worker||kind==='gentleman'||priest)cordobes(b,lod,priest)
    if(priest)cassock(b,lod,front)
    if(sister)crucifix(b,lod)
    if(lod>1){
      distantHair(b,female,lod)
      if(vendor){
        b.joint(0,'shawl')
        b.loft([[1.116,.236,.166],[1.336,.269,.15],[1.428,.11,.121]],white,9)
      }
      return
    }
    const fine=lod===0
    if(worker||vendor||child)workwear(b,vendor,front,fine)
    if(lady||worker||child)cuts(b,kind,front,fine)
    if(worker||vendor||kind==='gentleman')wraps(b,kind,front,fine)
    if(lady||kind==='gentleman'||child)hats(b,lady?1:2,fine)
  })
  if(child)childSocks(parts)
  if(lady||vendor)walkingSkirt(parts,lady)
  // Slots shared by all variants of a role, including its optional
  // layers. Discard unrelated Oxford garments before the GPU upload.
  const {colours}=outfit(kind,0)
  return parts.filter(({dye})=>dye in colours||dye==='skin'||dye==='hair'||dye==='beard')
}
