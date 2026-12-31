// Arcos formeros and perpiaños. Set the inner roll out from the central
// listel on each of the pier capitals. The formerets have two additional
// shafts under the outer rolls. The smaller chapel orders die into the
// long shafts of the aisles below the first impost.
import {reliefColour} from '../architecture/materials.js'
import {patch} from '../architecture/nearby.js'
import {samples,sweepSections} from '../architecture/geometry/surfaces.js'
import {carving} from '../architecture/ornament/relief.js'

const {sin,cos,PI:pi}=Math,sides=[-1,1]
const stone=c=>reliefColour(c,'ashlar')
const bed=stone('#a18a6d'),light=stone('#f1e1c0'),bead=stone('#e1c99f')
const shades=['#e1caa6','#e9d5b2','#dfc5a1','#ead2ad','#e6d1ae','#eddbba','#e1cbaa']
  .map((c,i)=>{
    const base=reliefColour(c,i===2?'weatheredAshlar':'ashlar')
    return [.72,.875,1,1.104,1.176].map(k=>base.clone().multiplyScalar(k))
  })

// [recession from the intrados, distance across the soffit]. Dimensions
// at a 1.84 m pier. Split the normals at each fillet and let them flow
// through the ogees. Diminish the outer order at a transverse arch.
const hood=.926
function trace(broad,k,face){
  const points=[[0,0]],bands=[]
  function cut(tone,...list){
    const first=points.length-1
    points.push(...list)
    bands.push([first,points.length,tone])
  }
  // Almond-shaped shaft with a narrow flat keel, then a deep quirk.
  cut(4,[0,.035])
  cut(1,[.027,.035])
  cut(3,[.048,.087],[.087,.138],[.151,.18],[.225,.195],[.253,.192])
  cut(0,[.266,.171],[.297,.197],[.309,.244],[.299,.276])
  cut(3,[.276,.297])
  cut(4,[.276,.318])
  // Satellite roll above the paired colonnettes of the capital.
  cut(2,[.256,.351],[.259,.388],[.282,.421],[.311,.441],[.344,.444])
  cut(1,[.379,.425],[.396,.396])
  cut(0,[.441,.397],[.478,.413],[.493,.448],[.49,.479])
  if(broad){
    cut(2,[.462,.489],[.438,.511],[.433,.55],[.446,.588],[.481,.607],[.518,.607])
    cut(4,[.518,.635])
    cut(1,[.56,.633],[.591,.605])
  }else{
    cut(4,[.474,.518],[.48,.558])
    cut(2,[.527,.565],[.584,.57])
  }
  // Scotia and raised hood mould, weathered back to the spandrel.
  cut(0,[.643,.603],[.666,.649],[.663,.702])
  cut(3,[.632,.754],[.638,.79],[.661,.821],[.704,.833],[.748,.816],[.769,.779])
  cut(4,[.804,.779],[.83,.752])
  cut(1,[.83,.706],[.857,.663])
  cut(3,[.893,.663])
  cut(2,[hood,face/k])
  return {section:points.map(([d,z])=>[-d*k,z*k]),bands}
}

const mix=(a,b,t)=>a.map((v,i)=>v+t*(b[i]-v))

// A horizontal course is split wherever the extrados changes slope.
// Clip the last block of each course to that outline. The arch stones
// and their infilling meet on exactly the same edge.
function haunch(draw,edge,span,y,crown,z){
  const half=span/2,steps=Math.round((crown-y)/.395),rise=(crown-y)/steps
  let i=1
  function bound(h){
    while(i<edge.length&&edge[i][1]<h)i++
    if(i===edge.length)return 0
    const [a,b]=edge[i-1],[u,v]=edge[i]
    return Math.max(0,-a+(a-u)*(h-b)/(v-b))
  }
  for(let j=0;j<steps;j++){
    const base=y+j*rise,top=base+rise
    const breaks=[base,base+.013,...edge.map(p=>p[1]).filter(h=>h>base&&h<top),top].sort((a,b)=>a-b)
    const left=breaks.map(bound)
    const widths=[0],pitch=.792
    for(let x=j%2?pitch*.5:pitch;x<half-.011;x+=pitch)widths.push(x,x+.011)
    widths.push(half)
    for(let m=1;m<breaks.length;m++){
      const b=breaks[m-1],t=breaks[m]
      for(let q=1;q<widths.length;q++){
        const r=widths[q]
        if(r<=left[m])continue
        const l=widths[q-1],joint=b<base+.012||q%2===0
        const c=joint?bed:shades[(j*41+q*17)%7][1]
        const a=Math.min(r,Math.max(left[m-1],l)),u=Math.max(left[m],l)
        const h=r<left[m-1]?b+(t-b)*(left[m-1]-r)/(left[m-1]-left[m]):b
        for(const s of sides){
          const p=(x,y)=>[s*x,y,z]
          // A trapezium can have a kink where it meets a vertical joint.
          if(l<left[m-1]&&l>left[m]){
            const cut=b+(t-b)*(left[m-1]-l)/(left[m-1]-left[m])
            draw(c,[[p(a,h),p(r,h)],[p(l,cut),p(r,cut)],[p(l,t),p(r,t)]])
          }else draw(c,[[p(a,h),p(r,h)],[p(u,t),p(r,t)]])
        }
      }
    }
  }
}

// The four toral arches carry two rows of little cusped leaves down
// the soffit. Each cell is pierced beside its bud. Work in the moving
// plane of the intrados so that the near-vertical cells also stand out.
function toral(f,from,to,k){
  const [x,y]=from,[u,v]=to,l=Math.hypot(u-x,v-y)
  for(const s of sides){
    const g=carving(f,{colour:light,range:83,transform:([t,w,d])=>{
      return [x+(u-x)*t+(v-y)*d/l,y+(v-y)*t-(u-x)*d/l,s*w*k]
    }})
    for(const side of sides){
      const path=samples(8,t=>{
        const w=.263+side*(.134*sin(pi*t)**.68+.034*sin(3*pi*t)**2)
        return [t,w,.074*sin(pi*t)-.087]
      })
      g.tube(path,.031,{steps:5})
    }
    const b=g.tint(bead)
    b.tube([[0,.26,-.39],[0,.263,-.072]],.045,{steps:6})
    b.oval(.5,.263,-.015,.116,.077,.067,7)
    for(const a of sides){
      g.tube([[.5,.262,.012],[.5+.131*a,.299,.042],[.5+.28*a,.252,-.044]],.027,{steps:5})
      g.oval(.5,.267+.095*a,-.011,.057,.092,.038,6)
    }
    g.oval(.5,.264,.055,.047,.043,.041,7)
  }
}

function geometry(span,y,crown,lo,hi){
  const broad=lo===1&&hi===2
  const bearing=hi===3?2.02:lo===2||broad?1.84:1.57
  const k=lo===0?.734:bearing/1.84
  const a=span/2-bearing,h=crown-y-1.49*k,r=(h*h+a*a)/(2*a)
  return {a,h,r,k,broad}
}

// The blind lights in the cimborrio sit on this outer moulding.
const toralArch=geometry(17,27.25,36,2,3)
export function crossingExtrados(x){
  const {r,k,a}=toralArch
  return 27.25+Math.sqrt((r+k*hood)**2-(Math.abs(x)+r-a)**2)
}

export function archivolt(f,span,{y,crown},lo,hi){
  // The returns of the transept are solid chapel party walls.
  if(lo===0&&hi===2)return
  const {a,h,r,k,broad}=geometry(span,y,crown,lo,hi)
  const theta=2*Math.atan2(a,h),flat=h<a
  // Depressed openings take a half ellipse. Continuing the two-centred
  // construction past the quadrant would turn the crown downwards.
  const length=flat?pi/2*Math.sqrt((a*a+h*h)*.5):theta*r
  const n=Math.ceil(length/.531)
  const arc=samples(n,t=>flat?[-a*cos(t*pi/2),y+h*sin(t*pi/2),0]:
    [-a+r*(1-cos(t*theta)),y+r*sin(t*theta),0])
  arc[n]=[0,y+h,0]
  const path=[...arc,...arc.slice(0,-1).reverse().map(([x,h])=>[-x,h,0])]
  const face=Math.min(.585,.631*k)
  const {section,bands}=trace(broad,k,face)
  const profile=[...section.slice(1).reverse().map(([d,z])=>[d,-z]),...section]
  const {rows}=sweepSections(path,profile,{up:[0,0,1]})
  // The first and last chord are slightly inclined to the vertical.
  // Strike true horizontal bearing beds where they meet the capitals.
  for(const i of [0,2*n])rows[i]=profile.map(([d,z])=>[(i?1:-1)*(a-d),y,z])
  const draw=patch(f),mid=section.length-1
  // The radial joint is part of the sweep, with no overlay on the
  // stone. Preserve the sharp angle through the central key.
  let start=rows[0]
  for(let j=0;j<2*n;j++){
    const first=rows[j],last=rows[j+1],base=path[j],end=path[j+1]
    const ratio=.008/Math.hypot(end[0]-base[0],end[1]-base[1])
    const interpolate=t=>first.map((p,i)=>mix(p,last[i],t))
    const a=interpolate(ratio),b=interpolate(1-ratio)
    draw(bed,j===n?[start,first,a]:[start,a])
    for(const [i,last,tone] of bands){
      const c=shades[(j*31+Math.floor(j/4))%7][tone]
      draw(c,[a.slice(mid+i,mid+last),b.slice(mid+i,mid+last)])
      draw(c,[a.slice(mid-last+1,mid-i+1),b.slice(mid-last+1,mid-i+1)])
    }
    if(hi===3)toral(f,base,end,k)
    start=b
  }
  draw(bed,[start,rows.at(-1)])
  const edge=rows.slice(0,n+1).map(row=>row[0])
  for(const z of sides)haunch(draw,edge,span,y,crown,z*face)
}
