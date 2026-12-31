import {repeatRelief} from '../architecture/nearby.js'
import {samples} from '../architecture/geometry/surfaces.js'
import {carving,blade,flower} from '../architecture/ornament/relief.js'
import {figureRelief} from '../architecture/ornament/figureRelief.js'
import {coronet} from '../architecture/ornament/sculpture.js'
import {placed} from '../core/placement.js'
import {pi,sides,leaf,burnished,bronze,cream,oak,walnut,wine,cross} from './metalwork.js'

const lake='#c9593a',blue='#557bb1',green='#709580',ivory='#fff0ce',purple='#a56165'
const circle=(x,y,z,r,n=20)=>samples(n,t=>[x+r*Math.cos(2*pi*t),y+r*Math.sin(2*pi*t),z],true)
const folded=[[-.066,1.314,.276],[.039,1.276,.267]]
const open=[[-.456,1.352,.223],[.459,1.358,.228]]
const clasp=[[-.124,1.078,.311],[.128,1.067,.288]]
const staff=[[-.278,1.298,.29],[.13,.961,.236]]
const speech=[[-.126,1.041,.27],[.311,1.438,.278]]
const roles={
  mary:[blue,lake,folded,.27],queen:[blue,ivory,open,-.18],christ:[ivory,lake,speech,-.067],
  risen:[ivory,lake,open,-.24],joseph:[green,leaf,staff,.28],angel:[ivory,leaf,speech,.09],
  mother:[purple,ivory,clasp,.36],magdalene:[lake,leaf,folded,.42],scribe:[green,ivory,clasp,.18],
  soldier:['#82959c',lake,staff,.11],king:[lake,green,clasp,.32],priest:[ivory,green,open,.13],
  elder:[leaf,green,speech,.12],apostle:[lake,purple,folded,-.33],saint:[leaf,burnished,clasp,.24]
}

// The Examination Schools relief method. Shape a cope with a deep
// turned-back hem and fit each contact to the posed hand or head *after*
// the shoulder and head pivots. The pigment follows the cut of the cloth.
export function person(f,name){
  const [coat,tunic,hands,bow]=roles[name]
  const veil=['mary','queen','mother','magdalene'].includes(name)
  const halo=['mary','queen','christ','risen','joseph','angel','saint'].includes(name)
  const skin=name==='saint'?burnished:'#ffca98',hair=name==='saint'?leaf:'#8e512a'
  const g=carving(f,{colour:burnished,range:58})
  const pose=figureRelief(f,{x:0,y:1.58,z:0,scale:1,compression:.88,lady:veil||name==='angel',
    detail:0,colour:leaf,palette:{skin,hair,top:coat,linen:ivory,cope:coat,robe:tunic,trim:burnished},
    hands,bow,look:name==='saint'?-.365:.096,range:58,
    stance:{bend:Math.max(0,bow*.435),twist:bow*.352,shift:-.035},
    dress({joint,loft,line,surface,oval}){
      joint(0,'robe')
      const flare=(p,t,j)=>{
        const d=.031*Math.cos(t*7-.19*j)*(1-j/13)
        p[0]+=d*Math.sin(t)
        p[2]+=d*Math.cos(t)
        p[1]+=.016*Math.sin(t*5)
      }
      loft([[.021,.281,.219],[.078,.263,.222],[.311,.253,.194,.046],[.493,.194,.175,.087],
        [.726,.177,.154,.037],[.899,.167,.136],[1.063,.135,.131],[1.281,.214,.146],
        [1.359,.193,.121],[1.411,.148,.088],[1.456,.08,.074]],'white',78,flare)
      joint(0,'cope')
      const cape=(u,v)=>{
        const a=pi+(u-.5)*(5.342-.91*v)
        const r=.134+.103*Math.sin(Math.min(1,v*6)*pi*.52)+.071*v+.024*Math.sin(9*a+3.12*v)
        return [r*Math.sin(a),1.424-1.338*v-.069*Math.cos(2*a+v),.91*r*Math.cos(a)-.049*v,'white']
      }
      surface(29,8,cape)
      joint(0,'trim')
      for(const u of [0,1])line('white',.017,samples(9,t=>cape(u,t).slice(0,3)))
      for(let j=0;j<6;j++){
        const y=.143+j*.133
        for(const k of sides){
          const x=.098*k
          line('white',.008,[[x-.032,y,.207],[x,y+.042,.219],
            [x+.032,y,.201],[x,y-.029,.215],[x-.032,y,.207]])
          oval('white',x,y,.217,.012,.021,.009,6,5)
        }
      }
      for(const v of [0,.93,1])line('white',.014,samples(27,t=>cape(t,v).slice(0,3)))
      line('white',.016,[[-.214,1.106,.085],[-.083,.929,.158],[.118,.962,.149],[.18,1.024,.111]])
      oval('white',0,1.335,.152,.036,.049,.018)
      if(veil){
        joint(3,'cope')
        loft([[1.27,.19,.089,-.081],[1.466,.154,.099,-.067],[1.646,.126,.116,-.012],
          [1.737,.106,.133],[1.788,.04,.075]],'white',37)
        joint(3,'trim')
        line('white',.013,[[-.155,1.372,.041],[-.108,1.616,.089],[-.08,1.708,.137],
          [0,1.742,.142],[.083,1.705,.133],[.111,1.611,.089],[.158,1.359,.046]])
      }else if(!['angel','soldier'].includes(name)){
        joint(3,'hair')
        loft([[1.343,.026,.033,.126],[1.426,.059,.046,.122],[1.491,.076,.056,.097],
          [1.531,.079,.045,.075]],'white',25)
      }
    }})
  const [a,b,c]=pose.onHead([0,1.602,-.157])
  if(halo){
    g.tint(leaf).slab(circle(a,b,0,.222).map(([x,y])=>[x,y]),c,.031,.007)
    for(const r of [.177,.223])g.tube(circle(a,b,c+.033,r),.012,{steps:4,loop:true})
  }
  if(name==='angel')for(const k of sides)for(let j=0;j<6;j++)
    blade(g.child(.056*k,1.026+.058*j,-.126,.843-j*.069,-k*(.605+j*.15)),{width:.207,lobes:1,veins:false})
  if(name==='king'||name==='queen')coronet(g.child(...pose.onHead([0,1.681,.119]),.317))
  if(name==='soldier'){
    g.tint('#89847c').oval(...pose.onHead([0,1.697,.018]),.135,.132,.154)
    g.tint(lake).tube([[-.04,1.759,.026],[-.059,1.938,.039],[-.186,1.899,.044]],.05)
  }
  const [u,v,d]=pose.hands[0], [w,h,e]=pose.hands[1]
  if(hands===staff){
    g.tint(name==='soldier'?leaf:oak).tube([[u-.062,.024,d],[u,v,d],[u+.033,2.03,d]],.021)
    if(name==='soldier')g.slab([[u+.026,1.941],[u+.093,2.047],[u+.033,2.277],[u-.023,2.046]],d-.014,.026)
  }
  if(name==='scribe'||name==='saint'){
    const book=g.child((u+w)/2,(v+h)/2,(d+e)/2,.96,-.16)
    book.tint(wine).block(0,.033,0,.297,.35,.063,.015)
    book.block(0,.033,.061,.043,.24,.014)
    book.block(0,.074,.062,.163,.043,.014)
  }
  if(name==='king'){
    g.oval((u+w)/2,v+.064,d,.125,.116,.103)
    g.oval((u+w)/2,v+.194,d,.051,.055,.052)
  }
}

function canopy(f){
  const g=carving(f,{colour:burnished,range:52})
  // Three canted faces. Each outer ogee has an inner pair of cusps
  // meeting at a hanging drop, with pierced trefoils in the spandrels.
  for(let j=-1;j<=1;j++){
    const x=j*.519,z=1.055-Math.abs(j)*.131,b=2.464-Math.abs(j)*.138
    const face=carving(f,{colour:leaf,range:52,transform:([u,v,d])=>[x+u,b+v,z+d-u*j*.52]})
    const start=[[-.269,0],[-.269,.842],[.269,.842],[.269,0]]
    const arch=samples(18,t=>{
      const a=(t*2-1)*pi/2
      return [.258*Math.sin(a),.061+.27*Math.cos(a)+.148*(1-Math.abs(2*t-1))**4,.044]
    })
    face.tint(bronze).slab([...start,...arch.slice().reverse().map(([u,v])=>[u,v])],-.274,.277)
    face.tint(burnished).tube(arch,.032)
    for(const k of sides){
      face.tube([[k*.258,.05,.027],[k*.251,.212,.039],[k*.117,.303,.042],
        [k*.054,.195,.052],[0,.196,.055]],.018,{steps:5})
      face.tube([[k*.253,-.147,.044],[k*.254,.326,.035],[k*.266,.812,.039]],.04)
      face.tint(burnished).oval(k*.256,-.088,.043,.058,.093,.052,6)
      for(let m=0;m<4;m++)blade(face.tint(burnished).child(k*(.251-.058*m),.232+.085*m,.067,.136,k*.791),
        {width:.58,lobes:2,veins:false})
    }
    for(let k=0;k<3;k++)face.tint(burnished).tube(circle(.06*Math.sin(k*2*pi/3),
      .617+.06*Math.cos(k*2*pi/3),.024,.069,12),.017,{loop:true,steps:4})
    for(const k of [-1,0,1]){
      const u=k*.225,v=.735-Math.abs(k)*.131
      face.block(u,v,.027,.072,.291,.075,.014)
      face.tint(burnished).slab([[u-.059,v+.07],[u,v+.472],[u+.059,v+.07]],.027,.073,.016)
      for(let m=0;m<3;m++)face.oval(u,v+.125+.095*m,.061,.057-.012*m,.027,.053-.012*m,6)
    }
    face.tint(burnished).oval(0,.151,.076,.038,.083,.041,6)
    face.block(0,.773,-.284,.552,.077,.376,.014)
  }
  g.tint(leaf).block(0,3.188,.139,1.493,.113,.765,.031)
  for(const k of sides)g.tube([[.771*k,.015,.607],[.775*k,2.42,.603]],.039)
}

function framing(f){
  const g=carving(f,{colour:leaf,range:51})
  g.block(0,.784,.127,.321,1.129,.299,.019)
  g.tint(bronze).block(0,.834,.422,.296,1.063,.044,.016)
  for(const k of sides){
    g.tint(burnished).tube([[k*.159,.261,.474],[k*.157,1.517,.473]],.024)
    g.tube([[k*.16,1.523,.474],[0,1.714,.564]],.036)
    for(let j=0;j<3;j++)blade(g.child(k*(.174-.05*j),1.547+j*.074,.516,.111,-k*.641),
      {lobes:1,veins:false})
  }
  g.tint(burnished).block(0,1.351,.268,.39,.097,.42,.019)
  g.slab([[-.196,1.382],[0,1.706],[.196,1.382]],.281,.387,.025)
  flower(g.tint(burnished).child(0,1.461,.672,.129),5)
  g.tube([[0,1.599,.53],[0,1.803,.529]],.034)
  g.oval(0,1.76,.536,.061,.061,.06,6)
  g.block(0,.251,.199,.367,.084,.469,.013)
  g.tint(burnished).oval(0,.163,.419,.166,.146,.241,6)
}

function frieze(f){
  const g=carving(f,{colour:burnished,range:51})
  g.tint(bronze).block(0,0,.464,1.865,.251,.058,.014)
  for(let j=-3;j<=3;j++){
    const x=.222*j
    g.tube(circle(x,0,.538,.106,12),.014,{loop:true,steps:4})
    for(let k=0;k<4;k++)blade(g.child(x,0,.551,.091,k*pi/2+pi/4),
      {width:.769,lobes:1,veins:false})
    g.oval(x,0,.564,.026,.026,.021,6)
  }
}

function predella(f){
  const g=carving(f,{colour:leaf,range:58})
  const plan=[[-.798,.183],[-.789,.821],[-.553,1.058],[.553,1.058],[.789,.821],[.798,.183]]
  const edge=(v,d=1)=>plan.map(([x,z])=>[x*d,v,z*d])
  g.skin([edge(-.172,.779),edge(-.098,.968),edge(.022,.968),edge(.066),edge(.126)],true,false,true)
  g.tint(burnished).tube(edge(.054),.029,{steps:5})
  g.tint(burnished).tube(edge(-.096,.962),.021,{steps:5})
  for(let i=-4;i<=4;i++){
    const x=i*.124
    g.tint(burnished).slab([[x-.059,.032],[x,-.071],[x+.059,.032]],1.006,.045,.008)
    g.tint(bronze).oval(x,-.011,1.054,.013,.022,.012,5)
  }
}

// Deeply coffered canopy soffits. A tracery light, diapered leaf
// ground and rib fan recede behind the figures in each street.
function vaultlet(f){
  const g=carving(f,{colour:burnished,range:44})
  for(const k of sides){
    for(const l of sides){
      const x=.377*k+.153*l
      g.tube([[x,.226,.237],[x,1.849,.237],[x-.027*l,1.948,.242],[x-.153*l,2.095,.253]],.019)
      for(const j of sides)g.tube([[x,1.839,.238],[x-j*.047*l,1.908,.239],
        [x-j*.083*l,1.864,.239]],.013,{steps:4})
    }
    g.tube(circle(.377*k,2.235,.249,.129,13),.027,{loop:true})
    for(let i=0;i<3;i++){
      const a=2*pi*i/3
      g.tube(circle(.377*k+.049*Math.sin(a),2.235+.049*Math.cos(a),.269,.057,9),
        .012,{loop:true,steps:4})
    }
    for(let j=0;j<4;j++){
      const d=.203+j*.238
      g.tube([[.745*k,2.012,d],[.713*k,2.341,d],[.544*k,2.703,d],[0,3.107,.578]],.025)
    }
    for(let i=0;i<6;i++){
      const u=.128+.231*i
      for(const a of [1,-1])g.tint(leaf).tube([[k*.685,u,.216],[0,u+.349*a,.221]],.013,{steps:4})
    }
  }
  g.tube([[0,.117,.249],[0,2.037,.249],[0,2.729,.277],[0,3.053,.576]],.025)
  for(let i=-3;i<=3;i++){
    const x=i*.164,y=2.953-Math.abs(i)*.073
    blade(g.child(x,y-.305,.613,.384,-.143*i),{width:.472,curl:.154,lobes:3,veins:false})
  }
}

// Cabildo, La Catedral Gótica, Retablo Mayor. The central streets read
// from the viewer's right. Individual actions share painted figures,
// with differently staged architecture, landscape, symbols and gestures.
const rows=[
  ['embrace','birth','announcement','manger','innocents','circumcision','kings'],
  ['temple','baptism','lazarus','assumption','jerusalem','supper','garden'],
  ['arrest','scourge','thorns','resurrection','ecce','calvary','stripping'],
  ['burial','women','magdalene','ascension','limbo','emmaus','pentecost']
]
const returns=[['eve','egypt','doctors','transfiguration','anointing'],
  ['sin','judgement','loaves','merchants','conversion']]

export function narrative(f){
  const places=new Map()
  function at(u,h,z,yaw){
    const a=Math.cos(yaw),b=Math.sin(yaw)
    return (name,x=0,y=0,d=0,scale=1,turn=0,roll=0)=>{
      if(!places.has(name))places.set(name,[])
      places.get(name).push({x:u+a*x+b*d,y:h+y,z:z+a*d-b*x,scale,yaw:yaw+turn,roll})
    }
  }
  function scene(x,y,z,yaw,row,j,n,side){
    const add=at(x,y,z,yaw)
    const id=n===1?returns[side<0?0:1][row]:rows[row][6-j]
    const stage=placed(f,x,z,yaw,y),g=carving(stage,{colour:burnished,range:64})
    add('canopy')
    add('predella')
    add('vaultlet')
    add('frieze',0,-.189)
    function crowd(count,height=.665){
      for(let i=0;i<count;i++){
        const t=i/(count-1)-.5
        add(['apostle','elder','scribe','joseph'][i%4],1.234*t,height-.258*Math.abs(t),.417,
          .556+.074*(i%2),-t*1.38)
      }
    }
    function flank(a,b,scale=.86){
      add(a,-.484,.194,.623,scale,.778)
      add(b,.473,.173,.574,scale*1.04,-.839)
    }
    function infant(x,y,z){
      g.tint(ivory).oval(x,y,z,.191,.083,.098)
      g.tint('#ffcb9a').oval(x+.182,y+.048,z,.067,.076,.068)
      for(let i=-1;i<2;i++)g.tube([[x+.067*i-.015,y+.075,z+.051],[x+.067*i+.016,y-.056,z+.091]],.012)
    }
    function radiance(h){
      for(let i=-8;i<=8;i++){
        const a=i*.227
        g.tube([[0,h,.336],[.72*Math.sin(a),h+.828*Math.cos(a),.339]],i%2?.018:.032,{steps:4,scale:t=>1-.91*t})
      }
    }
    function chest(v,c=ivory){
      g.tint(c).block(0,v,.526,1.272,.411,.417,.044)
      g.block(0,v+.229,.494,1.364,.067,.517,.013)
      for(const k of [-1,0,1]){
        g.tube(circle(k*.376,v,.951,.136,12),.025,{loop:true,steps:4})
        for(let i=0;i<4;i++)blade(g.child(k*.376,v,.962,.116,i*pi/2),{lobes:1,veins:false,width:.586})
      }
    }
    function palm(x){
      g.tint(oak).tube([[x+.162,.128,.327],[x,1.061,.313],[x,1.87,.364]],.063)
      for(let j=-3;j<=3;j++)blade(g.tint(green).child(x,1.847,.387,.533,j*.44),{lobes:3,veins:false})
    }
    function star(x,y){
      for(let i=0;i<8;i++)g.child(x,y,.57,1,i*pi/4).slab([[-.047,0],[0,i%2?.139:.221],[.047,0]],0,.022)
    }
    switch(id){
      case 'embrace':
        add('joseph',-.251,.167,.827,1,.96)
        add('mother',.242,.14,.827,.973,-1.136)
        for(const k of sides)g.block(k*.632,.891,.231,.103,1.72,.196,.019)
        break
      case 'announcement':
        add('angel',-.41,.379,.721,.886,.829)
        add('mary',.38,.106,.76,.912,-.653)
        g.tint(oak).block(.154,.549,.686,.262,.836,.184,.021)
        g.tint(ivory).block(.154,.984,.664,.384,.059,.26)
        star(.092,2.165)
        break
      case 'birth':case 'manger':case 'circumcision':case 'temple':case 'kings':
        if(id==='kings'){
          add('king',-.544,.246,.49,.863,.71)
          add('king',-.146,.363,.439,.756,.528)
          add('king',-.312,.113,.957,.62,1.237,-.15)
          add('mary',.437,.181,.745,1.011,-.846)
          infant(.224,1.171,.957)
          star(-.139,2.084)
        }else{
          flank(id==='birth'?'elder':id==='manger'?'joseph':'priest',id==='birth'?'mother':'mary',.94)
          if(id==='manger'){
            radiance(1.532)
            star(0,2.132)
            for(const k of sides)add('angel',k*.224,1.054,.447,.49,-k*.56)
          }else add(id==='birth'?'mother':'scribe',0,.367,.47,.861,.246)
          const v=id==='manger'?.432:.642
          if(id==='manger'){
            for(const k of sides){
              g.tint(walnut).tube([[k*.312,.121,.912],[-k*.372,.664,.912]],.053)
              g.tint(oak).tube([[k*.312,.121,.626],[-k*.372,.664,.626]],.053)
            }
            g.tint(oak).block(0,v+.164,.574,.774,.159,.413,.027)
            for(let i=-6;i<=6;i++)blade(g.child(i*.056,v+.143,.984,.164,.125*i),
              {width:.377,lobes:1,veins:false})
          }else chest(v,lake)
          infant(0,v+.347,.912)
        }
        break
      case 'innocents':case 'arrest':case 'scourge':case 'stripping':case 'ecce':case 'thorns':
        flank('soldier',id==='ecce'?'priest':'soldier',.893)
        add(id==='innocents'?'mother':'christ',.031,.09,.822,.974,-.257,id==='arrest'?.131:0)
        if(id==='innocents')infant(.124,1.241,1.026)
        if(id==='scourge')stage.cyl(.259,.862,.897,.089,.132,1.191,cream,10)
        if(id==='ecce'||id==='thorns'){
          g.tint(lake).slab([[-.25,.404],[-.253,1.382],[.174,1.221],[.121,.73]],1.016,.063,.019)
          for(let i=-3;i<=3;i++)g.tint(oak).tube([[i*.043,1.658,.972],[i*.034,1.772,.918]],.017)
        }
        break
      case 'lazarus':case 'burial':case 'women':case 'resurrection':
        if(id==='resurrection'){
          radiance(1.624)
          add('risen',0,.553,.689,.963)
          for(const k of sides)add('soldier',.55*k,.188,.532,.545,-.378*k)
          stage.cyl(.326,1.424,.918,.019,.019,2.155,burnished)
          stage.box(.493,2.197,.924,.343,.424,.042,cream)
          cross(stage,.493,2.051,.96,.292,wine)
        }else if(id==='lazarus'){
          flank('christ','magdalene')
          add('risen',.092,.192,.723,.715,-.551)
        }else{
          flank('mary','magdalene')
          add(id==='women'?'angel':'joseph',0,.321,.439,.886)
          if(id==='burial')add('christ',-.539,.638,.723,.69,.133,-1.493)
        }
        chest(.328)
        break
      case 'supper':case 'emmaus':case 'doctors':case 'loaves':case 'merchants':
        crowd(id==='supper'?6:4,.864)
        add('christ',0,.39,.578,.851)
        if(id==='supper'||id==='emmaus'){
          for(const k of sides)add('elder',k*.517,.133,.819,.636,-k*1.036)
          chest(.514)
          for(let i=-2;i<=2;i++)g.oval(i*.214,.807,.933,.071,.057,.092,7)
          stage.cyl(0,.918,.968,.067,.021,.133,leaf,8)
        }else if(id==='loaves'){
          g.tint(oak).oval(-.142,.417,.936,.383,.183,.177)
          for(let i=-2;i<=2;i++)g.oval(i*.095-.146,.573,.972,.071,.048,.073)
        }else flank('scribe','elder',.617)
        break
      case 'assumption':case 'ascension':case 'pentecost':case 'transfiguration':case 'judgement':
        radiance(1.477)
        add(id==='assumption'?'queen':id==='pentecost'?'mary':'risen',0,.796,.574,.829)
        for(const k of sides)add('angel',k*.504,.948,.391,.477,-k*.49,k*.173)
        for(let i=-2;i<=2;i++){
          add(i%2?'apostle':'elder',i*.26,.141,.746+i%2*.131,.454+.034*(i%2),-i*.475)
          if(id==='pentecost')g.tint(lake).oval(i*.26,1.037,.878,.041,.088,.046)
        }
        break
      case 'calvary':
        flank('soldier','joseph')
        add('christ',.165,.108,.834,.927,.219,.181)
        g.tint(walnut).child(.06,1.278,.973,1,-.463).block(0,0,.021,.129,2.02,.112,.019)
        g.tint(walnut).child(.06,1.278,.973,1,-.463).block(0,.438,.021,1.216,.129,.118,.019)
        break
      case 'sin':case 'eve':
        palm(.02)
        flank('elder','mother',.947)
        if(id==='sin')for(const k of sides)g.tint(lake).oval(k*.117,1.729,.473,.064,.058,.059)
        break
      case 'egypt':case 'jerusalem':
        palm(-.526)
        flank(id==='egypt'?'joseph':'elder',id==='egypt'?'angel':'apostle')
        add(id==='egypt'?'mary':'christ',.113,.291,.715,.89,-.812)
        if(id==='egypt')infant(-.068,1.32,.899)
        g.tint('#aa9682').oval(.07,.554,.891,.453,.23,.203)
        g.tint('#aa9682').oval(-.414,.802,.892,.176,.145,.121)
        for(const k of sides){
          g.tint(oak).tube([[k*.252,.553,.934],[k*.298,.138,.921]],.046)
          g.tint(oak).oval(-.411+k*.054,.951,.873,.031,.117,.03)
        }
        break
      case 'baptism':case 'garden':case 'magdalene':case 'anointing':case 'limbo':case 'conversion':
        palm(.477)
        add(id==='garden'?'angel':id==='baptism'?'priest':'christ',-.323,id==='garden'?.742:.183,.618,.884,.783)
        add(id==='conversion'?'soldier':id==='garden'||id==='baptism'?'christ':'magdalene',.36,.131,.821,.746,-.929,.219)
        if(id==='baptism')for(let j=0;j<3;j++)g.tint(blue).tube(samples(13,t=>[t*1.459-.729,.128+j*.069+.034*Math.sin(21*t),.979]),.033)
        if(id==='garden'||id==='anointing')stage.cyl(-.025,1.076,.838,.118,.033,.23,burnished,8)
        break
    }
  }
  function finish(){
    const motifs={canopy,framing,frieze,vaultlet,predella}
    for(const [name,list] of places)repeatRelief(f,list,motifs[name]??(g=>person(g,name)))
  }
  return {at,scene,finish}
}
