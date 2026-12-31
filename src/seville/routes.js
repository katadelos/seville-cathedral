// Arc-length cursor from Oxford's activity/routes.js. These walks are
// already in cathedral-local metres and do not need Oxford's street atlas.
const stride=6,start=0,east=1,south=2,alongX=3,alongZ=4,yaw=5
function path(points){
  let length=0,count=0
  const data=new Float64Array((points.length-1)*stride)
  let [left,top]=points[0],right=left,bottom=top
  for(let i=1;i<points.length;i++){
    left=Math.min(left,points[i][0]);right=Math.max(right,points[i][0])
    top=Math.min(top,points[i][1]);bottom=Math.max(bottom,points[i][1])
    const [x,z]=points[i-1],dx=points[i][0]-x,dz=points[i][1]-z
    const l=Math.hypot(dx,dz)
    if(l<.01)continue
    const k=count++*stride
    data[k+start]=length
    data[k+east]=x;data[k+south]=z
    data[k+alongX]=dx/l;data[k+alongZ]=dz/l
    data[k+yaw]=Math.atan2(dx,dz)
    length+=l
  }
  const segments=count*stride===data.length?data:data.subarray(0,count*stride)
  let cursor=0
  function at(d,out={}){
    // The heading probe and walking position are a few strides apart.
    // Walk nearby starts, then bisect on a jump or a wrap around the route.
    let steps=0
    if(d<segments[cursor+start]){
      while(cursor&&d<segments[cursor+start]&&steps++<6)cursor-=stride
    }else{
      while(cursor+stride<segments.length&&d>=segments[cursor+stride+start]&&steps++<6)cursor+=stride
    }
    if(d<segments[cursor+start]||cursor+stride<segments.length&&d>=segments[cursor+stride+start]){
      let lo=0,hi=count
      while(hi-lo>1){
        const mid=(lo+hi)>>>1
        if(segments[mid*stride+start]<=d)lo=mid
        else hi=mid
      }
      cursor=lo*stride
    }
    d-=segments[cursor+start]
    out.x=segments[cursor+east]+d*segments[cursor+alongX]
    out.z=segments[cursor+south]+d*segments[cursor+alongZ]
    out.heading=segments[cursor+yaw]
    return out
  }
  return {length,at,left,right,top,bottom,segments}
}

const smooth=t=>t<=0?0:t>=1?1:t*t*(3-2*t)
const pi=Math.PI
const surface=(level,x,z)=>typeof level==='function'?level(x,z):level

// Round the bend before computing the shoulder tracks. The two walkers
// keep their own sides on the return leg, even while turning to look.
function bends(points){
  const line=[points[0]]
  for(let j=1;j<points.length-1;j++){
    const p=points[j],a=points[j-1],b=points[j+1]
    const reach=q=>{
      const x=q[0]-p[0],z=q[1]-p[1],d=Math.min(.41,2.7/Math.hypot(x,z))
      return [x*d,z*d]
    }
    const [x,z]=reach(a),[u,v]=reach(b)
    for(let i=0;i<=12;i++){
      const t=i/12,r=1-t
      line.push([p[0]+x*r*r+u*t*t,p[1]+z*r*r+v*t*t])
    }
  }
  return path([...line,points.at(-1)])
}

function pedestrian(track,kind,level,pace,phase,stay,offset){
  const {length,at}=track,enter=.81,walk=length/pace+enter,leg=walk+stay
  const a={},b={}
  let elapsed=phase*2*leg
  function pose(d,p){
    at(d,p)
    if(track.segments.length>stride){
      at(Math.max(0,d-.47),a)
      at(Math.min(length,d+.47),b)
      p.heading=Math.atan2(b.x-a.x,b.z-a.z)
    }
    if(offset){
      p.x+=offset*Math.cos(p.heading)
      p.z-=offset*Math.sin(p.heading)
    }
    p.y=surface(level,p.x,p.z)
    return p
  }
  const actor={kind,mobile:true,update(dt){
    elapsed=(elapsed+dt)%(2*leg)
    const back=elapsed>=leg,t=elapsed%leg
    // Half a stride to set off or slow down. Integrating that speed
    // keeps the heel contacts in step with the animated gait.
    const tau=Math.min(enter,t,Math.max(0,walk-t))
    actor.speed=pace*tau/enter
    const ramp=tau*actor.speed/2
    const d=t<enter?ramp:t<walk-enter?pace*(t-enter/2):length-ramp
    pose(back?length-d:d,actor)
    const leave=smooth((t-walk-stay+.99)/.99)
    if(offset){
      // A pair face one another during their stop. Complete each pivot
      // in the same direction so they need no sidestep to change places.
      const arrive=smooth((t-walk)/.93),turn=(arrive+leave)/2
      actor.heading-=Math.sign(offset)*(back?1-turn:turn)*pi
      const gesture=kind==='child'?'restless':offset>0?'listen':'talk'
      actor.action=arrive===1&&!leave?gesture:undefined
    }else{
      actor.heading+=(back?1-leave:leave)*pi
      actor.action=t>=walk&&!leave?'observe':undefined
    }
  }}
  actor.update(0)
  return {actor,pose}
}

// Routes occupy separate strips of pavement. Check the whole strip,
// including the outside of a turn, against the workshop's static solids
// once at placement. The clearance query already includes 23 cm.
export function routes(free){
  const actors=[]
  const room=(x,z)=>free(x-.15,z-.15)&&free(x+.15,z-.15)&&free(x-.15,z+.15)&&free(x+.15,z+.15)
  // Church-going men carry no hat on these short circuits, including
  // the approaches through the west door and Puerta de Campanillas.
  const inside=([x,z])=>Math.abs(x)<58&&Math.abs(z)<38
  const bare=kind=>kind==='gentleman'||kind==='priest'
  function pass(kinds,level,pace,phase,stay,...points){
    const track=bends(points),group=kinds.split(' '),pair=group.length===2,list=[]
    const gap=group.includes('child')?.394:.462
    for(const [j,kind] of group.entries()){
      const {actor,pose}=pedestrian(track,kind,level,pace,phase,stay,pair?(j?gap:-gap):0)
      const n=Math.ceil(track.length/.24),probe={}
      for(let i=0;i<=n;i++){
        const {x,z}=pose(track.length*i/n,probe)
        if(!room(x,z))return
      }
      actor.bare=bare(kind)&&points.some(inside)
      list.push(actor)
    }
    actors.push(...list)
  }
  function pause(kind,x,z,y,u,v,action='observe'){
    if(!room(x,z))return
    actors.push({kind,x,z,y,bare:bare(kind)&&inside([x,z]),heading:Math.atan2(u-x,v-z),speed:0,action,update(){}})
  }
  function meet(a,b,y,x,z,u,v){
    const deal=a==='vendor'
    pause(a,x,z,y,u,v,deal?'offer':'talk')
    pause(b,u,v,y,x,z,deal?'enquire':'listen')
  }
  const road=.002,walk=.073,aisle=.121,court=.123

  // Alemanes. The tram is drawn up at x=27. Keep the shop walk,
  // boarding party, opposite Gradas and both breaks in the chain distinct.
  pass('gentleman lady',.046,1.09,.086,4.3,[11,-112.63],[55,-112.63])
  pass('worker',.045,1.37,.709,2.2,[-60,-112.18],[7,-112.18])
  pass('lady',road,1.16,.847,2.8,[-70,-110.073],[-16,-110.073],[-8,-111.27],[4,-111.27],[13,-110.073])
  meet('vendor','lady',.045,16.04,-111.074,17.34,-111.12)
  pause('worker',30.53,-104.48,road,29.31,-106.5,'explain')
  pause('gentleman',29.17,-104.13,road,30.45,-104.47,'enquire')
  pause('lady',27.95,-103.84,road,29.77,-106.4)
  pause('child',26.92,-103.47,road,28.77,-106.4,'restless')
  pass('gentleman',walk,1.19,.224,2.3,[2,-96.84],[47,-96.84])
  pass('lady child',walk,.898,.703,4.5,[-55,-96.1],[-10,-96.1])
  meet('vendor','gentleman',walk,-10.5,-98.66,-9.37,-98.96)
  pause('lady',1.68,-98.47,walk,-3,-92)
  pass('worker',road,1.14,.64,2.6,[59.62,-96],[59.62,-57])
  pass('nun',.072,.879,.19,4.3,[51.82,-88],[51.82,-56])

  // West forecourt. A pair enter through the central west door.
  pass('gentleman lady',x=>walk*smooth((x+68.4)/1.28)+.048*smooth((x+59)/1.8),.956,.074,3.9,
    [-75,0],[-66,0],[-55,0],[-52.6,4.44],[-40,4.13])
  pass('worker',road,1.28,.68,2.5,[-71,-85],[-71,-51],[-73,-14])
  pass('lady',walk,1.012,.228,4.3,[-65.3,-64],[-65.3,-6])
  pass('gentleman',walk,1.17,.115,3.4,[-65.1,7],[-65.1,33])
  pass('worker',road,1.23,.81,2.1,[-78.7,6],[-78.7,51])
  meet('gentleman','worker',road,-73.07,6.48,-71.89,6.24)
  pause('lady',-69.61,-4.54,road,-58,0)

  // Virgen de los Reyes and the approach to the Capilla Real.
  pass('gentleman lady',road,1.035,.272,3.44,[116,-24],[107,-26.4],[90,-27.19])
  pass('worker',road,1.343,.806,2.41,[78,-49],[94,-43.48],[113,-39.3])
  meet('gentleman','priest',road,103.34,-34.14,102.41,-33.24)
  pause('lady',108.5,-18.73,road,58,-45)
  pass('lady child',road,.894,.385,4.76,[86,-15.65],[78.74,-17.8],[71.97,-21.4])
  pass('priest',x=>.056+.065*smooth((59-x)/1.31),.805,.73,4.74,[66.9,23.3],[55.17,23.3],[48.08,22.55])
  pass('worker',road,1.23,.633,2.3,[75.14,24],[74.7,44],[74.2,62])
  pause('gentleman',85.77,6.17,road,76,0)

  // Triunfo. Follow a pair of chords inside the oval's trees and
  // benches. The old votive templete stands outside that enclosure.
  const oval=(u,v)=>[74.761+u*Math.cos(.47)+v*Math.sin(.47),86.091-u*Math.sin(.47)+v*Math.cos(.47)]
  pass('lady gentleman',.047,.927,.771,5.3,oval(-17,-3.2),oval(0,-3.7),oval(18,-2))
  pass('lady child',.047,.861,.378,3.7,oval(-16,2.1),oval(4,2.16),oval(16,3))
  meet('gentleman','gentleman',.047,...oval(3,.1),...oval(4.28,-.18))
  pause('nun',37.94,100.2,road,33,101)
  pass('worker',road,1.24,.072,3.18,[80,65.61],[50,77.15],[40,83.3])
  pass('gentleman',road,1.24,.231,2.23,[41.3,96.3],[54,121.9],[55.41,129])

  // South porch, west side of the Lonja and the paved approach.
  pass('gentleman',road,1.185,.92,3.1,[-58,74],[-15,74],[26,74.8])
  pass('lady nun',.066,.788,.184,6.13,[7.33,56],[7.38,51.3],[8.72,44.12])
  meet('vendor','lady',.061,15.67,48.92,14.47,49.21)
  pause('worker',16.2,60.1,.061,14,63,'inspect')

  // The orchard has two processional axes. The western path bends
  // round the basin. The eastern one continues through Concepción.
  pass('lady',(_,z)=>walk+.048*smooth((z+93)/1.6),1.026,.82,3.9,
    [-3.16,-99],[-3.16,-85],[-5.88,-78.44],[-5.91,-69.3])
  pass('nun nun',.135,.796,.246,5.57,[10.5,-76],[10.5,-46],[10.5,-24])
  pass('gentleman',court,1.06,.314,4.33,[16,-50.76],[38,-50.76])
  pause('lady',-.08,-60.44,court,-3,-63,'inspect')
  pause('child',-1.424,-59.574,court,-3,-63,'restless')
  meet('priest','gentleman',court,4.17,-70.04,5.31,-69.48)
  pass('worker',court,1.033,.189,3.77,[-23.45,-69.3],[-23.45,-46.57])
  pass('priest',court,.776,.363,5.7,[46.03,-79],[46.03,-49.6])

  // Keep both sides of the transept, the choir and the altar sightline
  // free of crowds. Church visitors pause before individual chapels.
  pass('priest',aisle,.728,.249,5.8,[-48,-13.76],[-23,-13.76],[4,-13.76])
  pass('lady',aisle,.86,.654,4.37,[-47,13.7],[-11,13.7])
  pass('gentleman',aisle,.816,.318,5.23,[15.57,22.84],[38.58,22.84])
  pass('nun',aisle,.712,.784,6.03,[16.52,-23.66],[44,-23.66])
  pause('lady',-42.67,-2.34,aisle,-19,0)
  pause('gentleman',-25.8,-3.28,aisle,-20,0)
  pause('priest',5.14,-7.64,aisle,18,0)
  pause('lady',10.79,22.94,aisle,10.5,30.37)
  pause('gentleman',46.13,-4.25,aisle,58,0)
  return actors
}
