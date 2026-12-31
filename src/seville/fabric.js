import {gallery,clerestory,barredLight} from './antepecho.js'
import {crossingWall} from './cimborrio.js'
import {caracoles,doorWall} from './caracoles.js'
import {azotea} from './azoteas.js'
import {stones} from './traceries.js'
import {placed} from '../core/placement.js'
import {material} from '../architecture/materials.js'
import {X,Z} from './plan.js'
import {towerPassage,patioPassage} from './towerAccess.js'
import {sagrario} from './sagrario.js'
import {pi,sides,wall,flank,stone,trim,dark,honey,cut,iron,arc,arch,crest,rose,lancet,spandrel} from './cutwork.js'
import {pinnacle,portal,finial,portalCarving} from './portals.js'
import {royalChapel,dependencies,screens} from './cabildo.js'
import {stonework,carve,string,panel,pierDress,flyerRibs} from './talla.js'

// The nave and both arms retain their own clerestories above the
// lower terraces. Roof plates meet the vault crowns on the same axes.
const chapel=14.17,aisle=25.75,nave=36
const terra=material('ashlar','#bfa687')
const face=(s,x,z,a=0)=>placed(s,x,z,a,0)
function cover(s){
  const level=(i,j)=>i===5&&j===3?40.34:i===5||j===3?nave:j===0||j===6?chapel:aisle
  for(let i=0;i<X.length-1;i++)for(let j=0;j<Z.length-1;j++){
    const w=X[i+1]-X[i],d=Z[j+1]-Z[j],x=X[i]+w/2,z=Z[j]+d/2
    const y=level(i,j)
    s.box(x,y+.36,z,w,.72,d,terra)
    azotea(s,x,y+.72,z,w,d,i,j,y===chapel?0:y===aisle?1:2,
      j===Z.length-2||level(i,j+1)!==y,i===X.length-2||level(i+1,j)!==y)
  }
  for(const k of sides)for(const yaw of [0,pi/2]){
    const f=face(s,10.5+8.5*k*Math.sin(yaw),8.5*k*Math.cos(yaw),yaw+(k<0?pi:0))
    crossingWall(f)
    finial(f,0,41.068,0,3.794)
  }
  for(const x of [2,19])for(const z of [-8.5,8.5]){
    s.box(x,39.25,z,2.15,5.74,2.15,flank)
    pinnacle(s,x,41.89,z,8.65,true)
  }
}

// Rampant flyer with concave soffit cut away. Its weathering connects
// the outer pier head and the lower spring of the receiving buttress.
function flyer(f,low,span,lift){
  flyerRibs(f,low,span,lift)
  cut(f,'flyer',()=>{
    const path=[[0,.63]]
    for(let i=1;i<=18;i++){
      const t=pi*i/36
      path.push([Math.sin(t),.63*Math.cos(t)])
    }
    return [...path,[1,.393],[0,1]]
  },0,low,0,span,lift,.913,stone)
  f.beam(0,low+lift,0,span,low+.393*lift,0,.375,trim)
  f.beam(0,low+lift-.31,0,span,low+.393*lift-.31,0,.34,honey)
}

function pier(f,base,top,width,depth,z,h){
  const y=top-base
  for(const [a,b,w] of [[0,.082,1.1],[.082,.5,1],[.5,.87,.87],[.87,1,.806]]){
    f.box(0,base+y*(a+b)/2,z,width*w,y*(b-a),depth*w,flank)
    f.box(0,base+y*b-.077,z,width*w+.145,.154,depth*w+.166,trim)
    f.box(0,base+y*b-.216,z,width*w+.074,.154,depth*w+.091,honey)
  }
  pierDress(f,base,top,width,depth,z)
  if(base<.1)f.obstacle(0,z,width*1.1,depth*1.1)
  pinnacle(f,0,top,z,h,h>=6.24)
}
function flankFlyers(f,end,returnPier){
  // One pair of flying arches over the low pitched aisle roofs and a
  // second pair over the chapels. No flyer crosses the transept.
  for(const [a,b,h] of [[8.5,19,9.53],[30,38,9.67]]){
    const low=a===8.5?26.41:14.83
    const g=face(f,0,a,-pi/2)
    flyer(g,low,b-a,h)
    if(!end){
      const t=face(f,0,a)
      // The outer pair beside each transept catches a transverse
      // flyer at z = ±30. Take its spring on masonry below the spire.
      const receiver=returnPier&&a===30
      const height=receiver?31.47-low:10.52
      const centre=receiver?0:.57
      t.box(0,low+height/2,centre,receiver?1.74:1.43,height,receiver?2.54:1.91,flank)
      for(const y of receiver?[25.75,29.91,31.36]:[low+height-.11]){
        t.box(0,y,centre,receiver?1.98:1.64,.21,receiver?2.76:2.13,trim)
      }
      pinnacle(t,0,low+height,centre,a===8.5?4.61:5.54)
    }
  }
  pier(f,26.41,31.47,1.74,2.54,19,6.42)
  f.box(0,26.823,24.5,.56,.76,11.02,stone)
  f.box(0,27.274,24.5,.77,.161,11.02,trim)
}

function dado(f,w){
  string(f,w,1.013,.608)
  for(const [y,h,d,c] of [[.44,.89,.31,flank],[.94,.136,.464,trim],[1.091,.17,.27,honey],
    [2.979,.124,.173,stone],[3.122,.107,.245,trim]])
    f.box(0,y,.59,w,h,d,c)
}

function passage(f,w,centres,gap,h,r=0,top=chapel+.72){
  let edge=-w/2
  for(const x of [...centres,(w+gap)/2]){
    const end=x-gap/2
    f.box((edge+end)/2,top/2,0,end-edge,top,1.2,wall)
    f.obstacle((edge+end)/2,0,end-edge,1.2)
    if(end<w/2){
      f.box(x,(top+h+r)/2,0,gap,top-h-r,1.2,wall)
      if(r)spandrel(f,x,h,0,gap,r,1.2,wall,true)
    }
    edge=x+gap/2
  }
}

function longSides(s){
  for(const k of sides){
    const f=face(s,0,0,k===1?0:pi)
    for(let i=0;i<X.length-1;i++){
      if(i===5)continue
      const x=(X[i]+X[i+1])/2,w=X[i+1]-X[i]
      const C=face(f,k*x,38),A=face(f,k*x,30),N=face(f,k*x,8.5)
      // Chapel openings disappear behind the chapter ranges.
      const exposed=k===1?x<-49:x>-32&&x<43
      // At the Giralda a half-thickness party wall leaves the bottom
      // ramp clear. Terminate the open coping just shy of the brick.
      const shared=k===-1&&X[i]===43,court=k===-1&&X[i]===31
      const sagrario=k<0&&i===0,mariscal=k>0&&X[i]===43
      if(sagrario)passage(C,w,[0],3.6,5,1.8)
      else if(mariscal)passage(C,w,[48.763-x,52.514-x],2.35,4.3)
      else if(court){
        const {axis,gap,spring}=patioPassage,u=x-axis
        passage(C,w,[u],gap,spring,gap/2,6.78)
        for(const k of sides){
          const edge=k*w/2,stop=u+k*gap/2
          dado(face(C,(edge+stop)/2,0),Math.abs(edge-stop))
        }
        lancet(C,w,6.78,chapel+.72,7.7,3.62,5.08,i)
      }else if(exposed)lancet(C,w,0,chapel+.72,7.7,3.62,5.08,i)
      else if(shared){
        const {axis,gap,spring}=towerPassage
        C.box(-3.5,(chapel+.72)/2,-.301,8,chapel+.72,.598,wall)
        C.obstacle(-3.5,-.301,8,.598)
        passage(face(C,4,0),7,[x-4-axis],gap,spring,gap/2)
      }else C.box(0,(chapel+.72)/2,0,w,chapel+.72,1.2,wall)
      if(!sagrario&&!mariscal&&!shared&&!court)C.obstacle(0,0,w,1.2)
      if(exposed&&!court)dado(C,w)
      if(shared)crest(face(C,4,0),7,chapel+.72)
      else if(i===6){
        crest(face(C,-k*5.247,0),1.506,chapel+.72)
        crest(face(C,k*1.726,0),8.548,chapel+.72)
      }else crest(C,w,chapel+.72)
      lancet(A,w,chapel,aisle+.72,16.3,5.15,8.01,i)
      clerestory(face(A,0,0,pi),w,5.15,16.3,8.01,false)
      crest(A,w,aisle+.72)
      lancet(N,w,aisle,nave+.72,26.994,3.836,7.431,i+2,i===6?3:4)
      clerestory(face(N,0,0,pi),w,3.836,26.994,7.431,true,x>19)
      if(i===8){
        crest(face(N,-k*2.113,0),w-4.226,nave+.72)
        crest(face(N,k*6.012,0),2.976,nave+.72)
      }else crest(N,w,nave+.72)
    }
    for(let i=0;i<X.length;i++){
      const x=X[i],F=face(f,k*x,0),transept=i===5||i===6
      if(transept)continue
      // End walls have their own receiving piers. On the east front
      // the long bridging arch spans both bays above the lateral door.
      if(x===58)continue
      const out=k===1?(x<2&&x>-49||x>20):x<=-32
      if(i>0){
        if(out)pier(F,14.33,20.13,1.64,2.13,38,5.92)
        else pier(F,0,20.13,1.82,2.33,38.46,6.28)
      }
      flankFlyers(F,i===0,i===4||i===7)
    }
  }
}

function stairSide(kind){
  return kind==='principe'?1:kind==='concepcion'?-1:0
}

function portalWall(f,span,kind,baseHeight,r,head){
  const b=baseHeight
  for(const k of sides){
    if(k===stairSide(kind)){doorWall(f,k,r,b);continue}
    const x=k*(span/2+r)/2,w=span/2-r
    f.box(x,b*.5,0,w,b,1.2,wall)
    f.obstacle(x,0,w,1.2)
    dado(face(f,x,0),w)
  }
  f.box(0,(b+head)/2,0,2*r,b-head,1.2,wall)
  portal(f,kind)
}

// Taller western and transept fronts. The rose is recessed in a real
// opening, so the west tracery also reads from the choir.
function front(f,kind){
  const r=kind==='asuncion'?4.62:4.06,y=28.84
  portalWall(f,17,kind,y-r,kind==='asuncion'?2.746:2.851,8.13)
  for(const k of sides){
    if(k===stairSide(kind)){
      for(const [a,b] of [[r,6.27],[7.37,8.5]])f.box(k*(a+b)/2,y,0,b-a,2*r,1.2,wall)
      f.box(k*6.82,(y-r+25.897)/2,0,1.1,25.897-y+r,1.2,wall)
      f.box(k*6.82,(28.217+y+r)/2,0,1.1,y+r-28.217,1.2,wall)
    }else f.box(k*(8.5+r)*.5,y,0,8.5-r,2*r,1.2,wall)
  }
  f.box(0,(y+r+nave+.72)/2,0,17,nave+.72-y-r,1.2,wall)
  rose(f,y,r,kind==='asuncion'?0:kind==='principe'?1:2)
  portalCarving(f,kind,r)
  for(const k of sides){
    if(k===stairSide(kind))continue
    const x=k*8.5
    pier(face(f,x,0),0,37.61,2.66,3.51,.986,9.17)
    for(const j of sides){
      f.cyl(x+j*.865,10.13,2.475,.163,.163,20.26,trim,8)
      finial(f,x+j*.865,20.26,2.475,3.11)
    }
    // The upper stage is pierced visually into three slender shafts.
    for(const j of sides){
      panel(f,x+j*.832,23.064,2.531,.479,8.433)
      finial(f,x+j*.832,31.503,2.536,2.74)
    }
  }
  for(const [h,d] of [[21.63,.514],[21.97,.331],[35.79,.59],[36.17,.45]]){
    f.box(0,h,.675,17,.198,d,trim)
    f.box(0,h-.157,.643,17,.127,.285,honey)
  }
  string(f,17,21.54,.847)
  string(f,17,35.83,.815)
  for(let i=-9;i<=9;i++){
    const x=i*.719
    f.cyl(x,21.319,.817,.224,.094,.526,stone,8)
    carve(f,'spray',x,21.064,.944,.435)
  }
  if(kind==='asuncion'){
    // Paired rows of blind arches on the main crown, with crosses
    // rising from the low points of the scalloped cornice.
    f.box(0,37.143,0,17,1.49,1.198,wall)
    for(const j of [0,1])for(let i=-3;i<=3;i++){
      const x=i*2.089,y=36.732+j*.921
      arc(f,x,y,.609,1.853,.906,.078,honey,true)
      arch(f,x,y,.685,1.895,.947,.314,trim,true)
      arch(f,x,y,.687,1.647,.793,.121,stone,true)
      carve(f,'spray',x,y+.086,.733,.68)
      for(const k of sides){
        f.cyl(x+k*.968,y+.14,.737,.086,.109,.614,trim,8)
        f.box(x+k*.968,y+.658,.746,.633,.097,.133,trim)
        f.box(x+k*.968,y+.753,.746,.096,.831,.137,trim)
      }
      if(j)arc(f,x,y,0,1.932,.949,1.198,wall,true)
    }
  }else{
    crest(face(f,-stairSide(kind)*1.13,0),14.74,nave+.72)
    crest(face(f,stairSide(kind)*7.99,0),1.02,nave+.72)
  }
  for(let i=-3;i<=3;i++)finial(f,i*2.08,37.89,0,i===0?3.7:2.04)
}

function transept(s){
  for(const k of sides){
    const f=face(s,10.5,0,k===1?0:pi)
    front(face(f,0,38),k===1?'principe':'concepcion')
    for(const j of sides){
      for(const [a,b] of [[8.5,19],[19,30],[30,38]]){
        const g=face(f,j*8.5,(a+b)/2,j*pi/2)
        if(b===38){
          const width=3.531,sill=15.08,h=8.97,spring=sill+h-width*.71
          if(j<0&&k>0)lancet(g,b-a,chapel,aisle,sill,width,h,6,4)
          else{
            const gap=(b-a-width)/2
            for(const t of sides)g.box(t*(width+gap)/2,(chapel+aisle)/2,0,gap,aisle-chapel,1.2,wall)
            g.box(0,(sill+chapel)/2,0,width,sill-chapel,1.2,wall)
            g.box(0,(sill+h+aisle)/2,0,width,aisle-sill-h,1.2,wall)
            spandrel(g,0,spring,0,width,width*.71,1.2,wall)
            barredLight(g,width,sill,spring)
          }
          clerestory(face(g,0,0,pi),b-a,width,sill,h,false)
        }
        const width=b===38?3.45:3.836
        lancet(g,b-a,aisle,nave+.72,26.994,width,7.431,b,b===19?4:3,b===30&&j*k===1?-j*3.27:0)
        clerestory(face(g,0,0,pi),b-a,width,26.994,7.431,true,true,j*k>0)
        crest(g,b-a,nave+.72)
      }
      for(const z of [19,30]){
        const h=face(f,j*8.5,z,j*pi/2)
        h.box(0,31.47,.21,1.63,10.3,2.17,flank)
        pinnacle(h,0,36.62,.28,5.65)
        // Span to the neighbouring survey axis on the appropriate
        // side, including when the north transept frame is reversed.
        const east=j*k>0
        const span=east?X[7]-X[6]:X[5]-X[4]
        flyer(face(h,0,0,-pi/2),26.47,span,9.54)
      }
    }
  }
}

function ends(s){
  const W=face(s,-58,0,-pi/2),E=face(s,58,0,pi/2)
  front(W,'asuncion')
  const p=7.5,h=17.5
  for(const k of sides){
    E.box(k*8,12.5,0,1,25,1.2,wall)
    E.obstacle(k*8,0,1,1.2)
    arch(E,0,h,k*.596,2*p,p,.53,trim,true)
    arch(E,0,h,k*.642,2*p+1.22,p+.61,.39,stone,true)
  }
  spandrel(E,0,h,0,2*p,p,1.2,wall,true)
  E.box(0,(nave+.72+25)/2,0,17,nave+.72-25,1.2,wall)
  gallery(face(E,0,0,pi),13.677,25.75,true,true)
  crest(E,17,nave+.72)
  for(const [end,east] of [[W,false],[E,true]])for(const k of sides){
    const north=east?k>0:k<0
    const kind=east?(north?'palos':'campanillas'):(north?'bautismo':'nacimiento')
    const c=23.3
    portalWall(face(end,k*c,0),13.4,kind,14.62,east?2.42:1.941,6.419)
    const g=face(end,k*12.55,0)
    g.box(0,7.31,0,8.1,14.62,1.2,wall)
    g.obstacle(0,0,8.1,1.2)
    dado(g,8.1)
    if(!east){
      // The low outbuildings between the portals step back under the
      // plain wall of the aisle. Both barred lights have flat heads.
      g.box(0,4.481,1.057,6.124,8.962,2.042,wall)
      g.obstacle(0,1.14,6.12,2.143)
      for(const [y,h,d] of [[.285,.549,2.36],[.688,.136,2.516],[6.629,.146,2.263],
        [6.83,.063,2.432],[8.77,.164,2.315],[8.917,.14,2.48]])
        g.box(0,y,1.119,6.347,h,d,y>.4?trim:flank)
      for(const j of sides){
        const x=j*1.496
        g.box(x,7.712,2.092,1.073,1.351,.065,'#454036')
        for(const t of sides){
          g.box(x+t*.573,7.723,2.133,.109,1.484,.132,stone)
          g.box(x,7.71+t*.704,2.147,1.287,.123,.189,trim)
        }
        for(let i=-3;i<=3;i++)g.box(x+i*.141,7.704,2.14,.033,1.355,.059,iron)
        g.box(x,7.698,2.17,1.061,.041,.042,iron)
      }
      if(k<0)for(let j=-1;j<=1;j++){
        g.box(0,4.084+j*.749,2.12,1.053,.628,.115,honey)
        g.box(0,4.084+j*.749,2.179,.927,.534,.077,j===1?stone:dark)
      }
    }
    for(const [a,b] of [[8.5,19],[19,30]]){
      const v=face(end,k*(a+b)/2,0)
      gallery(face(v,0,0,pi),b-a-2.16,14.17,false)
      if(east){
        lancet(v,b-a,14.62,aisle+.72,16.24,4.67,7.92,b)
      }else if(a===19){
        const r=2.446,y=21.383
        v.box(0,(y-r+14.62)/2,0,b-a,y-r-14.62,1.2,wall)
        v.box(0,(y+r+aisle+.72)/2,0,b-a,aisle+.72-y-r,1.2,wall)
        for(const j of sides)v.box(j*(5.5+r)*.5,y,0,5.5-r,2*r,1.2,wall)
        rose(v,y,r,north?3:4)
      }else v.box(0,20.545,0,b-a,11.85,1.2,wall)
      crest(v,b-a,aisle+.72)
      string(v,b-a,aisle+.32,.6)
      if(a===19){
        // The blind arcaded parapet above the side doors ends at
        // the shafts of the lateral buttresses.
        string(v,b-a,14.56,.604)
      }
    }
    const corner=face(end,k*34,0)
    corner.box(0,(chapel+.72)/2,0,8,chapel+.72,1.2,wall)
    corner.obstacle(0,0,8,1.2)
    dado(corner,8)
    crest(corner,8,chapel+.72)
    if(!east){
      pier(face(end,k*16.6,0),0,27.131,1.826,2.276,.831,7.02)
      pier(face(end,k*30,0),0,27.131,2.216,2.645,.81,6.718)
      pier(face(end,k*38,0),0,18.2,2.21,2.331,.41,5.72)
    }else{
      // The high flying arch over each door springs from the return
      // against the Capilla Real and lands on an outlying rib.
      const springZ=10.2,seatZ=Z[5],bed=.67
      flyer(face(end,k*springZ,bed,k===1?0:pi),26.48,seatZ-springZ,6.512)
      const spring=face(end,k*springZ,bed)
      spring.box(0,29.637,0,1.772,6.331,2.054,wall)
      string(spring,1.914,32.763,1.013,2.107)
      pinnacle(spring,0,32.808,0,5.95)
      // A single full-height abutment keeps the seat and pinnacle
      // coaxial. The smaller intervening pier stops below the soffit.
      pier(face(end,k*seatZ,0),0,29.461,1.91,2.52,bed,7.46)
      pier(face(end,k*16.6,0),0,25.24,1.53,2.52,bed,4.62)
      // Both eastern doors meet a full abutment on the last aisle
      // axis. At Campanillas it rises out of the chapter range. The
      // Palos side needs its own masonry all the way to the paving.
      const shoulder=face(end,k*Z[6],0)
      if(north){
        shoulder.box(0,7.622,.835,2.188,15.244,2.34,flank)
        shoulder.obstacle(0,.835,2.188,2.34)
        for(const [y,h,w] of [[.38,.76,2.47],[.954,.391,2.381],[1.377,.116,2.354],
          [10.913,.327,2.278],[13.913,.293,2.38]])
          shoulder.box(0,y,.831,w,h,w+.185,stone)
        for(const j of sides){
          shoulder.cyl(j*.972,6.246,1.982,.141,.161,9.996,trim,10)
          shoulder.cyl(j*.972,12.553,1.962,.116,.144,2.941,stone,10)
        }
        panel(shoulder,0,1.475,2.016,1.372,9.183)
      }
      shoulder.box(0,18.635,.644,2.143,7.684,2.199,flank)
      shoulder.box(0,24.027,.414,1.826,4.188,1.828,wall)
      for(const [y,w,d] of [[14.976,2.424,2.879],[15.286,2.311,2.669],[22.284,2.272,2.881],[26.099,2.122,1.981]]){
        shoulder.box(0,y,.706,w,.232,d,stone)
        shoulder.box(0,y+.148,.706,w+.094,.084,d+.113,trim)
      }
      panel(shoulder,0,22.647,1.363,1.303,3.202)
      for(const j of sides){
        const x=j*.599
        shoulder.box(x,18.923,1.596,.947,6.971,.391,stone)
        panel(shoulder,x,15.394,1.815,.615,6.866)
        // Project the corbel beneath the complete abacus. The former
        // isolated applied panels had no supporting wall or sill.
        for(const y of [15.413,22.39])shoulder.box(x,y,1.824,1.109,.19,1.279,trim)
        pinnacle(shoulder,x,22.464,1.898,4.427)
      }
      pinnacle(shoulder,0,26.288,.404,5.823)
      string(corner,8,14.483,.61)
      if(north){
        const x=35.848
        pier(face(end,x,0),0,19.038,1.692,2.066,.891,5.226)
        // The short length of return between Palos and the tower.
        for(let j=0;j<4;j++)panel(end,31.25+j*.992,13.075,.609,.808,1.328)
      }
    }
  }
}

export function shell(s){
  stonework(s,()=>stones(s,()=>cathedral(s)))
}

export function stairways(s){
  let walk
  stonework(s,()=>stones(s,()=>{walk=caracoles(s)}))
  return walk
}

export function fabric(s){
  let walk
  stonework(s,()=>stones(s,()=>{cathedral(s);walk=caracoles(s)}))
  return walk
}

function cathedral(s){
  cover(s)
  longSides(s)
  transept(s)
  ends(s)
  royalChapel(s)
  dependencies(s)
  screens(s)
  sagrario(s)
}
