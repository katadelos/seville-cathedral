import {material} from '../architecture/materials.js'
import {placed} from '../core/placement.js'
import {pi,sides,arch,spandrel,trim,wall,flank,iron,oak} from './cutwork.js'

// RABASF, AA-802/02. The two narrow passages flank the last pier.
// The eastern one turns into the foot of the tower inside a walled bay.
// The western one opens onto the patio. Dimensions fit the regular bay grid.
export const towerPassage={axis:46.65,gap:2.23,spring:3.076,half:1.417,partition:48.937}
export const patioPassage={axis:39.55,gap:2.563,spring:3.638,half:1.567,partition:37.113}
const plaster=material('render','#e8d6b8'),base=material('marble','#847465')
const brick=material('brick','#b88c68'),inset=material('weatheredAshlar','#ad926f')
const marble=material('marble','#e1d3bd')

function surround(f,r,h,stone,edge){
  for(const [offset,z,d,c] of [[.133,.038,.189,edge],[.02,.074,.242,stone],[-.047,.119,.176,edge]]){
    const a=r+offset
    arch(f,0,h,z,2*a,a,d,c,true)
    for(const k of sides)f.box(k*a,h/2,z,.138,h,d,c)
  }
  for(const k of sides){
    for(const [y,size,height,c] of [[.281,.378,.332,base],[.504,.343,.113,stone],
      [.59,.326,.058,edge],[h-.196,.327,.053,stone],[h-.118,.309,.119,edge],
      [h-.022,.357,.084,stone]])f.box(k*(r+.05),y,.097,size,height,.316,c)
    f.cyl(k*(r+.129),(h+.39)/2,.184,.039,.039,h-.817,stone,8)
  }
  for(let i=-8;i<=8;i++){
    const a=i*pi/18
    f.box(r*Math.sin(a),h+r*Math.cos(a),.217,i?.013:.187,i?.173:.308,i?.017:.115,i?inset:stone,0,-a)
  }
}

export function passageAisle(s,plan){
  const {axis,gap,spring,half:r,partition}=plan,tower=plan===towerPassage
  const f=placed(s,axis,-30.277,0,0)
  const run=7.123,h=spring+.293,top=7.336
  const a=tower?43.825:partition-.87,b=tower?partition+.87:42.17
  for(const [start,end] of [[a-axis,-r],[r,b-axis]]){
    const x=(start+end)/2,w=end-start
    f.box(x,top/2,-run/2,w,top,run,wall)
    f.obstacle(x,-run/2,w,run)
  }
  // Barrel vault over the approach and transverse ribs below the web.
  f.box(0,(top+h+r)/2,-run/2,r*2,top-h-r,run,wall)
  spandrel(f,0,h,-.075,r*2,r,.15,wall,true)
  spandrel(f,0,h,-(run+.15)/2,r*2,r,run-.15,plaster,true)
  for(let i=0;i<4;i++){
    const z=-i*run/3
    arch(f,0,h,z,2*r,r,.214,flank,true)
    for(const k of sides)f.box(k*r,h/2,z,.189,h,.211,flank)
  }
  for(const k of sides)for(const [y,height,depth,c] of [[.266,.297,.196,base],
    [.73,.716,.097,inset],[1.114,.085,.137,trim],[h-.128,.167,.16,flank],[h-.022,.077,.261,trim]])
    f.box(k*r,y,-run/2,depth,height,run,c)
  for(const [dy,over,c] of [[-.186,.055,flank],[-.038,.173,trim],[.076,.075,inset]]){
    f.box((a+b)/2-axis,top+dy,-run/2,b-a+over,.134,run+over,c)
  }
  // Butt the chapel screens against the stone jambs on both sides.
  const jamb=(tower?b+.155:a-.155)-axis
  f.box(jamb,top/2,-.166,.389,top,.508,wall)
  f.box(jamb,.345,-.166,.464,.466,.626,flank)
  for(const y of [.593,h-.05,top-.139])f.box(jamb,y,-.166,.476,.154,.66,trim)
  surround(f,r,h,marble,tower?flank:inset)
  // A small stone tablet on the aisle face marks the climb.
  if(tower){
    const y=h+r+.589
    f.box(0,y,.076,1.819,.557,.188,base)
    f.box(0,y,.163,1.753,.488,.115,marble)
    f.sign('GIRALDA',0,y,.229,1.474,.337,'#dfd1bb','#4c3926')
  }
  surround(placed(s,axis,-38.602,pi,0),gap/2,spring,marble,tower?inset:brick)
}

// Close the end bay of the Lagarto arcade. Its court-facing arch becomes
// a deep, blind recess. Light enters above the return through a high grille.
export function towerVestibule(s){
  const left=43.706,right=50,front=-38.6,back=-44.225
  const w=right-left,d=front-back,x=(left+right)/2,z=(front+back)/2
  s.box(left-.36,4.023,z,.72,8.065,d+.51,brick)
  s.obstacle(left-.36,z,.72,d+.51)
  const f=placed(s,x,back,0,0)
  f.obstacle(0,0,w,.637)
  const r=1.216,h=4.201,sill=3.126,crown=h+r
  f.box(0,sill/2,0,w,sill,.637,wall)
  f.box(0,(8.03+crown)/2,0,w,8.03-crown,.637,wall)
  for(const k of sides)f.box(k*(r+w/2)/2,(crown+sill)/2,0,w/2-r,crown-sill,.637,wall)
  spandrel(f,0,h,0,2*r,r,.637,wall,true)
  for(const k of sides){
    arch(f,0,h,k*.319,2*r,r,.23,flank,true)
    arch(f,0,h,k*.341,2*r+.25,r+.128,.131,trim,true)
    f.box(0,3.106,k*.318,2.816,.138,.306,trim)
    for(const l of sides)f.box(l*r,3.66,k*.319,.134,1.112,.197,flank)
  }
  for(let i=-7;i<=7;i++){
    const u=i*.159,y=h+Math.sqrt(r*r-u*u)
    f.box(u,(y+3.12)/2,0,.036,y-3.09,.036,iron,pi/4)
  }
  for(const y of [3.427,3.996,4.561,5.107]){
    const width=y<=h?r:Math.sqrt(r*r-(y-h)**2)
    f.box(0,y,0,width*2,.04,.048,iron)
    for(let i=-7;i<=7;i++)if(Math.abs(i*.159)<width)
      f.box(i*.159,y,0,.063,.064,.066,iron)
  }
  // The low beamed soffit ends at the original brickwork of the minaret.
  s.box(x,6.374,z,w,.154,d,oak)
  for(let j=0;j<9;j++)s.box(x,6.177,front-.396-j*.606,w,.28,.172,oak)
  for(const [y,b,t,c] of [[.275,.315,.196,base],[.744,.66,.098,flank],
    [1.15,.133,.174,trim],[5.952,.219,.327,oak]]){
    f.box(0,y,.318,w,b,t,c)
    if(y<2)f.box(0,y,-.318,w,b,t,c)
    s.box(left,y,z,t,b,d,c)
    if(y<2)s.box(left-.72,y,z,t,b,d,c)
  }
}
