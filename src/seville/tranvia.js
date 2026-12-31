import {heightAt} from '../landscape/terrain.js'
import {placed} from '../core/placement.js'
import {material} from '../architecture/materials.js'
import {stockSection,archBand} from '../architecture/geometry/stock.js'
import {face,iron,pair} from './frontages.js'

// The 1899 inauguration photograph with Otto Engelhardt and the Puerta
// de Jerez car (ICAS-SAHP, Fototeca Municipal, fondo Caparró, 1901) show
// the open platforms, raised roof and the name below the windows. Paint,
// control gear, stopping point and dimensions beyond the metre gauge are
// interpretations. This is a static car drawn up on Calle Alemanes.
const oak=material('wood','#854426'),mahogany=material('wood','#562d1c'),
  cream=material('paint','#efd6a6'),lacquer=material('paint','#873e29'),
  gilt=material('brass','#c99039'),steel=material('iron','#92918b'),
  tyre=material('iron','#45413d'),sunlight='#ead39a'
const pi=Math.PI
const roof=stockSection('sevilla/tram-top',[
  [-.5,-.39],[-.443,-.07],[-.35,.197],[-.21,.405],[0,.5],
  [.21,.405],[.35,.197],[.443,-.07],[.5,-.39],[.5,-.5],[-.5,-.5]
])

function wheel(f,x){
  for(const [z,r,d,finish] of [[.476,.361,.022,tyre],[.527,.337,.097,steel],
    [.578,.319,.019,tyre],[.591,.27,.028,iron],[.637,.124,.121,steel]]){
    f.cyl(x,.348,z,r,r,d,finish,24,0,pi/2)
  }
  for(let i=0;i<10;i++){
    const t=i*pi/5
    f.beam(x,.348,.619,x+.289*Math.sin(t),.348+.289*Math.cos(t),.619,.044,tyre)
  }
  f.box(x,.359,.728,.264,.266,.259,iron)
  f.cyl(x,.349,.864,.089,.089,.027,steel,12,0,pi/2)
  for(const k of pair){
    f.box(x+k*.177,.392,.773,.053,.347,.081,tyre)
    f.beam(x+k*.202,.242,.77,x+k*.487,.637,.77,.059,tyre)
    f.ball(x+k*.178,.256,.827,.034,.034,.027,steel)
  }
  for(let i=0;i<4;i++)f.box(x,.526+i*.028,.764,.81-.09*i,.023,.133,tyre)
}

function truck(s){
  for(const k of pair){
    const f=placed(s,0,0,k<0?pi:0,0)
    f.cyl(1.139,.348,0,.087,.087,1.504,tyre,12,0,pi/2)
    for(const x of [-1.139,1.139])wheel(f,x)
    f.box(0,.629,.754,3.447,.131,.136,iron)
    f.box(0,.293,.781,1.868,.087,.091,iron)
    f.box(0,.49,.793,.795,.276,.131,tyre)
    f.box(0,.491,.877,.604,.193,.052,iron)
    for(let j=-2;j<=2;j++)f.box(j*.096,.481,.907,.044,.124,.027,steel)
    f.box(0,.714,.947,5.007,.199,.133,iron)
    for(let i=-10;i<=10;i++)f.ball(.234*i,.712,1.019,.019,.019,.016,steel)
    for(const x of [-1.819,1.819]){
      f.box(x,.485,.49,.467,.384,.585,iron)
      f.beam(x,.489,.707,1.19*Math.sign(x),.71,.694,.053,steel)
    }
  }
  s.box(0,.694,0,7.146,.194,1.845,iron)
  for(let j=-7;j<=7;j++)s.box(0,.804,j*.127,7.178,.065,.122,oak)
}

function saloon(f){
  f.box(0,1.219,.966,4.941,.819,.094,lacquer)
  f.box(0,.906,.99,5.012,.113,.122,mahogany)
  f.box(0,1.523,.986,4.999,.055,.153,gilt)
  f.box(0,1.608,.977,5.056,.119,.178,oak)
  f.box(0,1.666,.983,5.043,.027,.216,cream)
  for(const y of [.994,1.451])f.box(0,y,1.017,4.827,.012,.019,gilt)
  f.sign('TRANVÍAS ELÉCTRICOS DE SEVILLA',0,1.218,1.021,4.52,.253,'#783620',sunlight,0,
    {font:'roman',style:'oak'})
  // Sliding sashes lowered for ventilation. Preserve the open view
  // through both sides onto the opposite portico.
  for(let i=-3;i<=3;i++){
    const x=i*.799
    f.box(x,2.206,.948,.099,1.219,.111,oak)
    f.box(x,2.201,1.011,.046,1.122,.029,cream)
    f.box(x,2.746,.946,.141,.167,.156,mahogany)
    if(i===3)continue
    const u=x+.3995
    f.box(u,2.579,.949,.716,.067,.113,oak)
    f.box(u,2.687,.948,.709,.153,.037,material('glass','#71644a'))
    for(let j=-2;j<=2;j++)f.box(u+j*.13,2.692,.98,.029,.183,.048,gilt)
    for(const k of pair){
      f.box(u+k*.334,2.111,.947,.048,.91,.069,mahogany)
      f.box(u+k*.323,1.699,1.006,.081,.083,.018,gilt)
    }
    for(const y of [1.785,1.932])f.box(u,y,.999,.723,.022,.026,gilt)
    f.box(u,2.422,.925,.709,.096,.115,cream)
    f.cyl(u,2.471,.974,.064,.064,.702,cream,10,pi/2)
  }
  f.box(0,2.807,.945,5.035,.13,.147,mahogany)
  // Two long wooden benches with slatted backs and cast feet.
  for(let i=0;i<6;i++){
    f.box(0,1.234,.489+.075*i,4.559,.047,.065,oak)
    f.box(0,1.303+.062*i,.899,4.593,.053,.049,mahogany)
  }
  for(let j=-2;j<=2;j++){
    const x=1.009*j
    f.box(x,1.003,.553,.069,.376,.074,iron)
    f.beam(x,.841,.814,x,1.197,.539,.044,iron)
    f.box(x,1.194,.678,.093,.064,.507,iron)
    f.cyl(x,2.648,.581,.013,.013,.407,iron,8)
    for(const k of pair)archBand(f,x,2.415,.581,.085,.088*k,.014,gilt)
  }
}

function platform(f,number){
  for(const side of pair){
    f.box(.676*side,1.221,2.388,.583,.762,.096,oak)
    f.box(.672*side,1.235,2.452,.443,.598,.042,mahogany)
    f.box(.672*side,1.236,2.481,.402,.557,.024,oak)
    for(const k of pair)f.box(side*.669+k*.273,2.228,2.389,.061,1.243,.102,mahogany)
    for(const y of [1.651,2.677])f.box(.68*side,y,2.394,.627,.12,.119,oak)
    f.cyl(.415*side,1.907,2.482,.018,.018,.456,gilt)
    for(const y of [1.697,2.124])f.box(.416*side,y,2.447,.045,.044,.124,gilt)
    f.box(side*.907,.381,2.959,.426,.068,.919,oak)
    f.box(side*1.112,.384,2.959,.014,.078,.926,steel)
    for(const p of [2.605,3.272])f.beam(side*.994,.39,p,side*.748,.713,p,.051,iron)
    f.cyl(side*.951,1.826,2.516,.024,.024,2.014,gilt,10)
    f.cyl(side*.899,1.822,3.247,.028,.028,2.021,gilt,10)
    for(const y of [.889,1.658,2.632])f.cyl(side*.893,y,3.25,.053,.053,.072,iron)
    f.beam(side*.906,2.443,3.247,side*.556,2.871,3.247,.035,iron)
    f.box(side*.875,.477,3.406,.11,.256,.17,iron)
  }
  f.box(0,2.713,2.391,.836,.261,.091,oak)
  // Fold the dash round the motorman. Each face shares its mitres with
  // the brass bands and the raised lip.
  for(let i=-3;i<=3;i++){
    const P=j=>[.955*Math.sin(j*.332),3.127+.514*Math.cos(j*.332)]
    const g=face(f,P(i-.5),P(i+.5))
    g.box(0,1.176,0,g.width+.007,.884,.066,lacquer)
    for(const y of [.839,1.513])g.box(0,y,.036,g.width+.009,.021,.018,gilt)
    g.box(0,1.637,0,g.width+.024,.062,.117,mahogany)
    g.box(0,.703,0,g.width+.019,.113,.095,iron)
    g.ball(0,.713,.069,.02,.019,.019,steel)
  }
  f.cyl(0,1.198,3.699,.128,.128,.184,iron,18,0,pi/2)
  f.cyl(0,1.198,3.802,.121,.121,.037,gilt,18,0,pi/2)
  f.cyl(0,1.198,3.833,.094,.094,.029,'#f2ead4',18,0,pi/2)
  f.box(0,.536,3.646,.207,.177,.41,iron)
  f.cyl(0,.546,3.864,.159,.159,.069,iron,16,0,pi/2)
  f.box(0,.214,3.762,1.872,.081,.072,iron)
  for(let j=-6;j<=6;j++)f.beam(j*.142,.218,3.76,j*.142,.593,3.352,.029,iron)
  f.cyl(.155,1.311,3.244,.149,.139,.862,iron)
  f.cyl(.155,1.76,3.244,.172,.172,.059,gilt)
  f.box(.043,1.817,3.243,.318,.054,.061,iron)
  f.cyl(-.103,1.869,3.24,.032,.032,.149,mahogany)
  f.box(0,2.689,3.42,.468,.401,.065,mahogany)
  f.sign(number,0,2.689,3.458,.421,.351,'#f0dbaf','#443129')
}

function canopy(f){
  f.box(0,2.952,0,7.566,.259,2.296,roof(cream))
  f.box(0,3.174,0,5.018,.315,1.189,oak)
  for(const k of pair){
    f.box(0,2.851,k*1.129,7.614,.116,.074,mahogany)
    f.box(0,2.885,k*1.171,7.603,.018,.016,gilt)
    for(let i=-6;i<=6;i++){
      f.box(i*.367,3.207,k*.599,.303,.161,.044,'#3c3b32')
      f.box(i*.367,3.206,k*.621,.029,.19,.045,gilt)
    }
  }
  f.box(0,3.385,0,5.263,.157,1.44,roof(cream))
  f.box(0,3.504,0,1.028,.166,.634,mahogany)
  f.cyl(0,3.619,0,.227,.298,.098,iron,12)
  f.beam(0,3.66,0,-3.583,5.745,0,.048,iron)
  f.cyl(-3.583,5.745,0,.079,.079,.072,gilt,12,0,pi/2)
  f.beam(-3.573,5.681,0,-3.691,2.987,0,.009,'#8a6e50')
  for(const k of pair)f.beam(.371,3.62,k*.201,-.642,4.034,0,.038,steel)
}

export function tram(s){
  const f=placed(s,27,-106.501,0,heightAt(27,-106.501))
  f.obstacle(0,0,7.647,2.141)
  truck(f)
  for(const side of pair){
    saloon(placed(f,0,0,side<0?pi:0,0))
    platform(placed(f,0,0,side*pi/2,0),'1')
  }
  canopy(f)
  const stop=placed(s,30.121,-111.37,0,heightAt(30.121,-111.37))
  stop.obstacle(0,0,.286,.286)
  stop.cyl(0,1.571,0,.047,.063,3.039,iron)
  stop.cyl(0,.32,0,.09,.135,.486,iron)
  stop.box(0,2.657,0,.748,.327,.123,iron)
  stop.sign('PARADA',0,2.657,.071,.683,.265,'#ead8a9','#3d3120')
  stop.ball(0,3.161,0,.078,.091,.078,gilt)
}
