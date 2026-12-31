// Reflected ceiling, RABASF AA-802_04, and transverse section AA-802_14.
// u points south on the drawing and v west. Coordinates are fractions
// of half a bay; the chapel, crossing and transept each have their own
// setting-out. All bed heights come from the Oxford quadripartite web.
import {material,reliefColour} from '../architecture/materials.js'
import {repeatRelief,patch} from '../architecture/nearby.js'
import {samples,sweepSections,revolve} from '../architecture/geometry/surfaces.js'
import {vault} from '../architecture/gothic/vaults.js'
import {blade,carving,flower} from '../architecture/ornament/relief.js'
import {boss} from '../architecture/ornament/sculpture.js'

const {cos,sin,hypot,abs,PI:pi}=Math,tau=pi*2
const sides=[-1,1],origin=[0,0]
const stone=reliefColour('#e6cfa9','ashlar'),fillet=reliefColour('#ffefcd','ashlar').multiplyScalar(1.12)
const hollow=reliefColour('#957959','ashlar'),ochre=reliefColour('#c09565','ashlar')
const gold=reliefColour(material('goldLeaf','#efa339')).multiplyScalar(1.23)
const leaf=reliefColour(material('goldLeaf','#ffdc7f')).multiplyScalar(1.53)
const shade=material('goldLeaf','#885528'),lapis=material('paint','#324955')
const ring=(r,h,n=32)=>samples(n,t=>[cos(t*tau)*r,sin(t*tau)*r,h],true)

// The centre pins have a deep neck. On the cimborrio and the four
// adjacent webs the flower carries a second, turned rim of leaf gold.
function key(f,principal,rich){
  const col=rich?gold:ochre
  revolve(f,reliefColour(col),[[-.14,.34],[-.08,.88],[.03,1.01],[.14,.975],[.17,.893],
    [.22,.821],[.27,.946],[.32,.949],[.38,.721],[.53,.601],[1.15,.485]],
    {steps:32,range:105,caps:true,creases:[2,4,6,8],radius:(r,a)=>r*(.925+.068*cos(8*a))})
  const g=carving(f,{colour:rich?leaf:fillet,range:91,ceiling:true})
  g.tint(rich?shade:hollow).slab(ring(.795,0).map(([x,y])=>[x,y]),.04,.038)
  for(const [r,h,d] of [[.891,.054,.035],[.714,.096,.048],[.58,.122,.034]]){
    g.tube(ring(r,h),d,{steps:5,loop:true})
  }
  if(!principal){
    boss(f,{colour:rich?leaf:fillet,size:1.175,ceiling:true,y:-.179,range:91})
    return
  }
  const n=rich?16:12
  for(let i=0;i<n;i++){
    const arm=g.child(0,0,.112,1,tau*i/n)
    const bud=arm.tint(rich?gold:stone)
    blade(bud.child(0,.373,.007,.434),{veins:true,lobes:2,width:.51,curl:.24})
    for(const k of sides)arm.oval(.119*k,.671,.085,.049,.069,.046,7)
    arm.oval(0,.858,.071,.044,.048,.062,7)
    if(rich){
      bud.slab([[-.069,.813],[0,1.267],[.069,.813]],-.211,.132,.024)
      arm.oval(0,1.134,-.077,.053,.079,.067,7)
    }
  }
  g.tint(rich?lapis:hollow).oval(0,0,.163,.52,.52,.114,24)
  g.tube(ring(.473,.209),.041,{steps:6,loop:true})
  flower(g.child(0,0,.266,.917),8)
  g.tint(gold).oval(0,0,.39,.112,.112,.134)
}
function bud(f){
  const g=carving(f,{colour:fillet,range:61,ceiling:true})
  g.oval(0,0,0,.427,.428,.319,6)
  for(let j=0;j<4;j++){
    const a=j*pi/2
    g.oval(.606*sin(a),.606*cos(a),-.048,.279,.276,.216,5)
  }
}

// The long shafts and the short liernes have different sections. Keep
// sharp quirks at the change from an undercut hollow to a narrow roll.
const large=[[-.57,.089],[-.57,-.15],[-.5,-.171],[-.496,-.232],[-.42,-.287],
  [-.321,-.302],[-.26,-.373],[-.26,-.47],[-.335,-.529],[-.328,-.591],
  [-.253,-.642],[-.196,-.617],[-.155,-.584],[-.113,-.685],[-.08,-.774],[0,-.807]]
const small=[[-.55,.052],[-.55,-.165],[-.43,-.235],[-.282,-.277],[-.196,-.399],
  [-.257,-.512],[-.211,-.622],[-.073,-.729],[0,-.757]]
function mix(a,b,t){return a.map((v,i)=>v+t*(b[i]-v))}

function execute(f,{width,depth,y,crown,ribWidth},type,stamp){
  const a=width/2,b=depth/2,drop=type==='crossing'?1.573:.65
  const ornate=['crossing','north','south','choir','altar','antigua'].includes(type)
  const scale=ribWidth*(ornate?1.057:1.105)
  vault(f,{width,depth,y,rise:crown-y,style:'quadripartite',ribWidth:scale*.56,
    colour:ornate?'#dfcaab':'#d7bf9f',trim:'#b5946c',drop})
  function point([u,v]){
    const x=abs(u),z=abs(v),k=Math.min(x,z),l=Math.max(x,z)
    return [-v*a,y+(crown-y)*Math.sqrt(Math.max(0,1-k*k))-drop*(l*l-k*k),u*b]
  }
  const pins=new Set(),seams=new Set(),draw=patch(f,112)
  function mark(p,r=.32){
    const key=p.map(v=>Math.round(v*1000)).join('/')
    if(pins.has(key))return
    pins.add(key)
    const [x,h,z]=point(p),principal=hypot(...p)<.001
    const d=principal?Math.max(.784*scale,.67*r):Math.max(.577*scale,.76*r)
    stamp(principal?(ornate?'sun':'centre'):(ornate?'gem':'key'),x,h-d,z,r)
  }
  mark(origin,type==='crossing'?.851:ornate?.565:scale*1.18)

  // Read the closed contour of the rail from its own transported
  // section. At the springing a drop along Y would bury the carving.
  function mould(rail,w,principal,lace){
    const half=principal?large:small
    const section=[...half,...half.slice(0,-1).reverse().map(([u,v])=>[-u,v])]
    const {rows}=sweepSections(rail,section.map(([x,y])=>[w*x,w*y]),{mitre:false})
    const edges=section.length-1
    for(let i=0;i<edges;i++){
      const j=Math.min(i,edges-i-1)
      const c=principal?
        [1,4,8,9,14].includes(j)?fillet:[3,6,11].includes(j)?hollow:stone:
        [1,5].includes(j)?fillet:j===3?hollow:stone
      draw(c,rows.map(row=>[row[i],row[i+1]]))
    }
    const lengths=[0]
    for(let i=1;i<rail.length;i++)lengths.push(lengths[i-1]+hypot(...rail[i].map((x,k)=>x-rail[i-1][k])))
    // Mark the radial joints of the principal voussoirs. The beds are
    // measured along the arc instead of being projected down from plan.
    function station(s){
      let i=1
      while(i<lengths.length-1&&lengths[i]<s)i++
      return [i,(s-lengths[i-1])/(lengths[i]-lengths[i-1])]
    }
    const blocks=Math.round(lengths.at(-1)/.844)
    if(principal)for(let j=1;j<blocks;j++){
      const joint=sides.map(k=>{
        const [i,t]=station(lengths.at(-1)*j/blocks+k*.009)
        const bed=mix(rail[i-1],rail[i],t)
        return rows[i].map((q,m)=>mix(bed,mix(rows[i-1][m],q,t),1.013))
      })
      draw(hollow,joint)
    }
    if(!lace)return
    // Short open cusps on either side of each rib, with a boss at the
    // junction. Work in the section plane to follow even a steep haunch.
    const n=Math.round(lengths.at(-1)/(principal?.554:.453))
    for(let j=0;j<n;j++){
      for(const k of sides){
        const row=samples(8,q=>{
          const [i,t]=station((q+j)/n*lengths.at(-1))
          const bed=mix(rail[i-1],rail[i],t),m=edges/2
          const base=mix(rows[i-1][m],rows[i][m],t)
          const l=mix(rows[i-1][1],rows[i][1],t),r=mix(rows[i-1][edges-1],rows[i][edges-1],t)
          const flare=.227*sin(pi*q)**.64+.097*sin(3*pi*q)**2+.038
          const p=(u,v)=>bed.map((b,d)=>b+(r[d]-l[d])*k*(.397+(u+flare)/w)+(base[d]-b)*v)
          return [p(-.04,.22),p(.011,.396),p(-.018,.604),p(-.068,.472)]
        })
        draw(fillet,row,{wrap:true})
        if(principal||j%3===1)stamp('bud',...row[4][2],principal?.124:.092)
      }
    }
  }
  function rib(start,end,weight=.638,control){
    const id=[start,end,...(control?[control]:[])].map(q=>q.map(v=>Math.round(1e3*v)).join(':')).sort().join('/')
    if(seams.has(id))return
    seams.add(id)
    const corner=p=>abs(p[0])>.995&&abs(p[1])>.995
    if(corner(start))[start,end]=[end,start]
    const n=corner(end)?24:control?13:8
    const curve=samples(n,s=>{
      const t=corner(end)?sin(pi*s*.5):s
      return point(control?mix(mix(start,control,t),mix(control,end,t),t):mix(start,end,t))
    })
    mould(curve,weight*scale,weight>.754,ornate&&weight>.536)
  }

  // Quadripartite aisles. The axial ridge continues in the high nave,
  // in both arms of the transept and across the perimeter chapels.
  for(const x of sides)for(const z of sides)rib(origin,[x,z],1)
  if(type==='aisle')return
  if(type==='nave'){
    for(const k of sides)rib(origin,[0,k],.789)
    return
  }
  if(type==='arm'||type==='chapel'){
    for(const k of sides)rib(origin,[k,0],.782)
    return
  }
  for(const x of sides)for(const z of sides){
    const pt=(u,v)=>[u*x,v*z]
    const link=(p,q,w,c)=>rib(pt(...p),pt(...q),w,c&&pt(...c))
    const disc=(u,v,r)=>mark(pt(u,v),r)
    const foot=[1,1]
    if(type==='presbytery'){
      // Four tierceron keys over the chancel east of the retablo.
      link(origin,[0,1],.792);link(origin,[.484,0],.767)
      link(foot,[.484,0],.803);link(foot,[0,.503],.803)
      disc(.484,0);disc(0,.503)
    }else if(type==='crossing'){
      // Eight tips alternate with short re-entrant angles. The sixteen
      // outer combados meet in pairs on the edge of each toral arch.
      for(const swap of [false,true]){
        const p=([u,v])=>swap?[v,u]:[u,v]
        const line=(u,v,k=.631,c)=>link(p(u),p(v),k,c&&p(c))
        const pin=(u,r)=>disc(...p(u),r)
        const near=[.267,0],tooth=[.423,.164],diag=[.231,.231]
        const ridge=[.577,0],fork=[.674,.227],bend=[.553,.553]
        line(origin,ridge,.778)
        line(near,tooth);line(tooth,diag);line(tooth,fork)
        line(ridge,fork);line(fork,foot,.814)
        line(diag,fork,.568,[.5,.407])
        line(fork,bend,.582,[.568,.296])
        line(fork,[.924,.41],.556,[.778,.409])
        line(fork,[.924,0],.584,[.744,.046])
        line([.924,.41],[1,.375],.51)
        line([.924,0],[1,0],.51)
        pin(near,.291);pin(diag,.318);pin(tooth,.244);pin(ridge,.349);pin(fork,.365);pin(bend,.318)
      }
    }else if(type==='choir'){
      // Western bay. Its two flanking trefoils enclose the axial diamond.
      const eye=[.49,0],inner=[.243,.243],head=[0,.481],wing=[.684,.347]
      const outer=[.48,.494],tip=[.737,.51],shoulder=[.248,.635]
      link(origin,[0,1],.742);link(origin,eye,.69)
      link(inner,eye);link(inner,head)
      link(eye,foot,.801);link(head,foot,.831)
      link(eye,wing,.573,[.591,.128]);link(wing,[1,.41],.561,[.88,.382])
      link(outer,wing,.592,[.582,.55])
      link(inner,outer,.632,[.243,.453])
      link(eye,[.927,0],.601);link(wing,[.927,0],.576,[.912,.32])
      link(outer,tip);link(tip,wing);link(wing,shoulder)
      link(shoulder,head,.593,[.093,.557]);link(tip,[.796,1])
      link(outer,shoulder,.58,[.281,.452]);link([0,1],shoulder,.611,[.004,.678])
      for(const [u,v,r] of [[.49,0,.327],[.243,.243,.328],[0,.481,.299],[.684,.347,.251],[.48,.494,.293],[.737,.51,.257],[.248,.635,.254],[.927,0,.257]])disc(u,v,r)
    }else if(type==='altar'){
      const inner=[.24,.24],axial=[.483,0],minor=[0,.236]
      const elbow=[.526,.338],tip=[.719,.499],furthest=[.739,.253],side=[.491,.491]
      const ridge=[0,.581],mid=[.173,.532],returnKey=[.129,.381]
      link(origin,[0,.91],.784);link(origin,axial,.764)
      link(minor,inner)
      link(inner,axial,.61,[.291,.081]);link(axial,foot,.794)
      link(elbow,foot,.73);link(elbow,furthest);link(elbow,tip)
      link(elbow,inner,.58,[.356,.257]);link(foot,ridge,.811)
      link(returnKey,tip);link(ridge,mid);link(furthest,[.91,0]);link(furthest,foot)
      link(returnKey,mid);link(returnKey,[0,.421],.56,[.063,.356])
      link(side,elbow,.58,[.441,.402])
      link(axial,[.904,0],.561,[.75,.11]);link(elbow,[.923,.631],.566,[.876,.39])
      link([.91,0],ridge,.562,[.933,.769])
      for(const v of [inner,axial,minor,elbow,tip,furthest,side,ridge,mid,returnKey])disc(...v,.259)
    }else if(type==='north'){
      const shoulder=[.415,0],end=[0,.577],tip=[.577,.24],inner=[.209,.37]
      const far=[.756,.23],bow=[.478,.486],key=[.608,.555],eye=[.586,.728]
      link(origin,[1,0],.811);link(origin,end,.658)
      link(shoulder,foot,.809);link(end,foot,.802)
      link(end,far);link(far,[.929,0]);link(tip,bow)
      link(tip,shoulder,.569,[.421,.167]);link(tip,inner,.58,[.32,.441])
      link(inner,[0,.41],.55,[.013,.31]);link(bow,key);link(tip,eye)
      link(eye,foot,.677);link(eye,end);link(key,end)
      link(shoulder,[.41,.385],.567,[.323,.22])
      link([0,.935],key,.568,[.561,.917]);link([.929,0],bow,.56,[.917,.384])
      for(const v of [shoulder,end,tip,inner,far,bow,key,eye])disc(...v,.268)
    }else if(type==='south'){
      const a=[.324,0],b=[.496,0],c=[.238,.254],d=[.469,.274]
      const e=[.683,.326],h=[.471,.493],i=[.688,.537],j=[.64,.718]
      const r=[0,.36],q=[0,.718],t=[.318,.68]
      link(origin,[0,.929],.809);link(origin,b,.732)
      link(a,c);link(c,r);link(d,b);link(d,r)
      link(b,foot,.84);link(r,foot,.813);link(t,foot,.665)
      link(q,t);link(t,j);link(e,i);link(i,j);link(i,h);link(d,e)
      link(h,q,.57,[.428,.691]);link(c,b,.556,[.346,.134])
      link(a,h,.558,[.304,.379]);link(d,h,.557,[.327,.404])
      link(h,t,.576,[.35,.56]);link(t,[0,.929],.581,[.319,.848])
      link(e,[.927,0],.56,[.868,.21]);link(b,[.924,.44],.56,[.673,.407])
      link(e,h);link(j,foot)
      for(const p of [a,b,c,d,e,h,i,j,r,q,t])disc(...p,.248)
    }else if(type==='antigua'){
      // The small star in the chapel of La Antigua has straight bars.
      const a=[.426,.252],b=[.413,.717],h=[.259,.423],t=[.725,.411]
      link(origin,[.405,0],.699);link(origin,[0,.695],.642)
      link([.405,0],a);link(a,t);link(t,foot,.713);link(t,b)
      link(b,h);link(h,a);link(a,foot,.688);link(t,[1,.25]);link(b,[0,.695])
      link([.405,0],h);link([0,.695],h);link(h,foot,.714);link(b,[0,1])
      for(const p of [a,b,h,t,[.405,0],[0,.695]])disc(...p,.209)
    }
  }
}

export function pattern(i,j){
  if(i===5)return ['arm','arm','north','crossing','south','arm','arm'][j]
  if(j===3)return ({4:'choir',6:'altar',7:'presbytery'})[i]??'nave'
  if(i===4&&j===6)return 'antigua'
  return j===0||j===6?'chapel':'aisle'
}

export function vaultShop(s){
  const stamps={sun:[],centre:[],gem:[],key:[],bud:[]}
  function bay(places,width,depth,section,type){
    const put=(name,x,y,z,scale)=>{
      for(const p of places)stamps[name].push({x:p.x+x,y,z:p.z+z,scale})
    }
    repeatRelief(s,places,f=>execute(f,{width,depth,...section},type,put))
  }
  function finish(){
    for(const [name,places] of Object.entries(stamps)){
      repeatRelief(s,places,name==='bud'?bud:g=>key(g,name==='centre'||name==='sun',name==='sun'||name==='gem'))
    }
  }
  return {bay,finish}
}
