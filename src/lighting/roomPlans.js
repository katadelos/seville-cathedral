import {world} from '../survey/southRoads.js'

// Stations along the surveyed range, left to right from outside. Each
// column is one inferred room, sometimes shared by two or three openings.
// Limits between floors tolerate the local fall of the pavement. The
// choice of use inside each bay is illustrative. See roomArt for sources.
const parlour=0,music=1,kitchen=2,dairy=3,tap=4,dining=5,lounge=6,bed=7,guest=8,loft=9
const study=10,library=11,office=12,bank=13,stock=14,sewing=15,bench=16,stairs=17
const buildings=[]

// An identified room may span multiple separately built openings.
// Profiles 18–28 offer a second arrangement for suites 0–10. Sampling
// at the common station keeps the choice stable across batches, cameras
// and phases of a streamed load.
const layouts={
  sitting:[parlour,parlour+18,music,lounge,lounge+18,sewing],
  cottage:[parlour,parlour+18,kitchen,dairy,sewing],
  kitchen:[kitchen,kitchen+18,dairy,dairy+18],
  works:[stock,bench],classroom:[office,library],
  accounts:[office],store:[stock],
  blankets:[29,30], // West End handloom, near or far side of the bay.
  tap:[tap,tap+18],dining:[dining,dining+18],lounge:[lounge,lounge+18],
  chamber:[bed,bed+18,guest,guest+18],
  landing:[stairs],loft:[loft,loft+18],college:[study,study+18,library,music]
}

// Eight bits locate the aperture on the room front. The remaining five
// select the suite. Leave key zero to unscheduled single openings.
export function chamberKey({station:[a,b],shift=0,turn=0,use},height){
  const college=Math.abs(a-625)<216&&Math.abs(b-222)<263
  const rooms=layouts[use??(college?'college':height>3?'chamber':'sitting')]
  const hash=Math.imul(Math.round(a*8),73856093)^Math.imul(Math.round(b*8),19349663)^Math.imul(1+Math.floor(height/3),83492791)
  // West End's iron jib reaches the upper doors. Assume packing and
  // storage above the handlooms, an unpapered loft under the roof.
  const profile=use==='blankets'&&height>=3?(height<6?stock:loft):rooms[((hash^(hash>>>16))>>>0)%rooms.length]
  const angle=turn===0?0:turn<.86?1:turn<1.25?2:3
  return profile*256+angle*64+Math.max(1,Math.min(63,32+Math.round(16*shift)))
}

// Sample the occupancy and lamp schedule at the same point across a
// whole bay. The original position of each aperture still casts the light.
export function roomStation(x,z,height){
  for(const b of buildings){
    const p=x-b.x,q=z-b.z
    if(Math.max(Math.abs(p),Math.abs(q))>b.radius+1.2)continue
    const u=p*b.dx+q*b.dz
    if(u<(b.left??-b.radius)||u>b.radius||Math.abs(q*b.dx-p*b.dz)>1.2)continue
    let sill=0
    for(const [head,,rooms] of b.floors){
      if(height<head){
        let i=0
        while(i+1<b.bays.length&&u>(b.bays[i]+b.bays[i+1])*.5)i++
        if(i<rooms.length)return [b.x+b.dx*b.bays[i],b.z+b.dz*b.bays[i],(head+sill)*.5]
        return
      }
      sill=head
    }
  }
}

// Both vertex shaders use these same stations and storey bands. Return
// the offset in the room and a small integer key exact even in WebGL's
// half-float pass. The two angled bank returns have negative keys.
export function roomSchedule(gpu){
  const v=gpu?'vec2f':'vec2',w=gpu?'vec3f':'vec3',scalar=gpu?'let':'float'
  const dec=x=>x.toFixed(6)
  const code=[gpu?'fn windowPlan(p:vec3f,o:vec2f,chamber:f32)->vec3f{':'vec3 windowPlan(vec3 p,vec2 o,float chamber){']
  for(const [j,b] of buildings.entries()){
    code.push(`if(all(${gpu?`abs(p.xz-${v}(${dec(b.x)},${dec(b.z)}))<${v}(${dec(b.radius+1.2)})`:
      `lessThan(abs(p.xz-${v}(${dec(b.x)},${dec(b.z)})),${v}(${dec(b.radius+1.2)}))` })){
      ${gpu?'let':v} local=p.xz-${v}(${dec(b.x)},${dec(b.z)});
      ${scalar} u=dot(local,${v}(${dec(b.dx)},${dec(b.dz)}));
      if(u>=${dec(b.left??-b.radius)}&&u<=${dec(b.radius)}&&abs(dot(local,${v}(${dec(-b.dz)},${dec(b.dx)})))<1.2){`)
    for(const [k,[head,height,rooms]] of b.floors.entries()){
      code.push(`if(p.y<${dec(head)}){`)
      for(const [i,suite] of rooms.entries()){
        const end=i+1<b.bays.length?(b.bays[i]+b.bays[i+1])*.5:b.radius
        const key=suite*48+3*((j*5+i*7+k*11)%16)+height+1
        code.push(`if(u<=${dec(end)}){
          ${scalar} dx=u-(${dec(b.bays[i])});`)
        if(b.projection==='all'||b.projection===i){
          code.push(`if(chamber>0.){return ${w}(0.,0.,${865+suite*4}.);}`)
        }
        if(b.oriels&&i!==1&&(k===1||k===2))
          code.push(`if(abs(dx)>1.05){return ${w}(dx+.654*o.x,o.y,-${key}.);}`)
        if(b.fans?.includes(i)&&k===1)
          code.push(`if(abs(dx)<.31){return ${w}(dx+o.x,o.y+.319,${key}.);}`)
        code.push(`return ${w}(dx+o.x,o.y,${key}.);}`)
      }
      code.push(`return ${w}(0.);}`)
    }
    code.push('}}')
  }
  return code.join('\n')+`return ${w}(0.);}\n`
}
