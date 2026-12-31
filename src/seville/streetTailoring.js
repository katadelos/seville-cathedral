// Fittings adapted from Oxford's wardrobe and streetDress patterns. Keep
// their back and waist seam stations aligned to Oxford's clothed body.
import {tint} from '../activity/people/figure.js'
const {cos,sin,abs,PI,max,min}=Math
const tau=PI*2,mix=(a,b,t)=>a+(b-a)*t,saturate=x=>min(1,max(0,x))
const sides=[-1,1]
const gauss=(x,w)=>Math.exp(-x*x/(w*w))

export function hats({joint,loft,oval,line,surface},type,fine){
 const lady=type===1,boater=type===2
 joint(3,boater?'straw':'hat')
 const felt='#ffffff'
 const width=lady?.204:.16
 const bend=(p,t,j)=>{
   p[1]+=((lady?-.022:.003)*sin(t)+ .003*cos(2*t))*saturate(Math.hypot(p[0],p[2])/.125)
   if(boater)p[3].multiplyScalar(1+.08*cos(17*t)+.05*cos(31*t))
 }
 loft([[1.659,.067,.068,0,0,.63],[1.661,width,width*1.024,0,0,.6],[1.664,width+.001,width*1.024+.001],[1.669,width,width*1.024],[1.667,.078,.082]],felt,fine?28:16,bend,true)
 const w=lady?.121:.097,h=1.753,r=w
 loft([[1.662,w,.012+w],[1.689,r,r+.014],[(1.69+h)/2,r,r+.012],[h-.008,w,w+.013],[h,w-.003,w+.011],[h,.0001,.0001]],felt,fine?24:14,bend,true)
 joint(3,boater?'strawBand':'hatband')
 loft([[1.668,w+.002,.015+w],[1.672,w+.002,.015+w],[1.697,r+.003,r+.018],[1.7,r+.002,r+.017]],'#ffffff',fine?24:14,bend,true)
 if(fine){
   // A turned edge round the brim, with the ribbon folded back at the
   // wearer's left temple and caught under a narrow keeper.
   const points=Array.from({length:53},(_,i)=>{
     const a=i*tau/52,p=[width*sin(a),1.666,width*1.024*cos(a),tint(felt,1)]
     bend(p,a)
     return p.slice(0,3)
   })
   if(!boater)line('#dfdfdf',.0028,points,0,4,96)
   for(const d of sides)surface(8,3,(u,v)=>{
     const a=-1.52+.44*u*d,fold=sin(PI*u),height=.024*(.68+.49*u)
     const p=[(r+.006+.008*fold)*sin(a),1.684+height*(v-.5),
       (r+.018+.006*fold)*cos(a),tint(felt,.65+.36*fold+.18*v)]
     bend(p,a)
     return p
   },false,d<0)
   oval(tint(felt,1.14),-r-.009,1.684+(lady?.025:0),.006,.005,.014,.008,12,8)
 }
 if(lady){
  joint(3,'flowers')
  for(const [x,y,z,col] of [[.088,1.691,.109,'#7e3034'],[.127,1.698,.081,'#e9d7b7'],[.127,1.68,.036,'#a84f47']]){
   // Rolled fabric flowers. Each petal overlaps the previous one,
   // curling outwards from a darker gathered centre.
   for(let j=0;j<(fine?9:5);j++){
     const a=j*2.39996,outer=j%2
     surface(fine?8:5,fine?5:3,(u,v)=>{
       const b=tau*u,w=.012*sin(PI*v)**.6
       const radius=v*(outer?.033:.023)+.002*sin(b)*sin(PI*v)
       const depth=.003*cos(b)*sin(PI*v)+.007*v+.009*sin(PI*v)-.004*outer
       const lateral=radius*sin(a)+sin(b)*w*cos(a)
       const high=radius*cos(a)-sin(b)*w*sin(a)
       return [x+.72*lateral+.7*depth,y+high,z-.7*lateral+.72*depth,
         tint(col,.6+.54*v+.12*cos(b)-.13*outer)]
     },true)
   }
   oval('#ac813b',x+.013,y,z+.014,.008,.008,.008,20,12)
  }
  for(let j=0;j<3;j+=fine?1:2){
    // Feather barbs spring from the quill and curl back over the ribbon.
    const feather=(s,t)=>{
      const curl=1+.13*sin(t*81+3*j)+.09*cos(t*59-2*j)
      const blade=s*.016*sin(PI*t)**.68*curl,turn=.45*(j-1)+.59*t
      const x=.109+(.108-.021*j)*sin(t*1.86)+blade*cos(turn)
      const y=1.686+(.105+.022*j)*sin(1.8*t)-.46*blade-.023*t**5
      const z=.083-(.185-.029*j)*t+sin(turn)*blade
      return [x,y,z]
    }
    for(const under of [false,true])for(const d of sides)surface(fine?4:2,fine?30:8,(u,v)=>{
      const barb=.75+.17*cos(91*v+8*u)+.11*sin(63*v+3*u)
      const [x,y,z]=feather(d*u,v)
      const arch=(under?-.008:.0006)*(1-u*u)*sin(PI*v)
      return [x,y+arch*.82,z+arch*.57,tint('#23564d',(.58+j*.21+.14*d+.23*u)*barb*(under?.83:1))]
    },false,under?d<0:d>0)
    line('#967f58',.0016,Array.from({length:12},(_,i)=>feather(0,i/11)),.72)
  }
 }
 if(boater){
   joint(3,'bowler')
   loft([[1.638,.065,.072],[1.64,.124,.147],[1.647,.134,.151],[1.65,.136,.152],
    [1.654,.134,.151],[1.65,.096,.109],[1.653,.095,.11,0,0,1.65],
    [1.677,.095,.11,0,0,1.65],[1.678,.093,.108],[1.703,.091,.106],[1.727,.08,.093],
    [1.747,.055,.064],[1.755,.032,.038],[1.758,0,0]],felt,fine?28:14,
    (p,t)=>{p[1]+=.018*sin(t)**2*saturate((abs(p[0])-.09)/.05)-.006*p[2]/.152},true)
 }
}

export function workwear({joint,loft,oval,surface,line},lady,front,fine){
 const white='#ffffff'
 if(!lady){
   joint(3,'cap')
   // Segmented cloth drawn down onto a curved peak.
   loft([[1.647,.079,.09],[1.65,.095,.11],[1.662,.097,.113,0,0,.64],
     [1.669,.114,.131,.011],[1.694,.118,.138,.017],[1.719,.102,.114,.015],
     [1.738,.068,.074,.005],[1.747,.009,.009],[1.748,0,0]],white,fine?40:16,
     (p,t,j)=>{
       const gather=(j>2&&j<7)?cos(8*t):0
       p[1]-=.017*cos(t)*sin(j*PI/8)+.002*gather
       p[3].multiplyScalar(.93-.13*gather)
     },true)
   surface(fine?18:8,4,(u,v,i,j)=>{
     const a=2*u-1,h=1-a*a,r=[.077,.153,.158,.155,.077][j]
     return [a*.096,1.65+.013*h-.02*h*v+.005*(j<2?0:1),
       .046+h*r*.81,tint(white,j<2?.52:j===2?.79:1)]
   })
   if(fine)oval(white,0,1.747,0,.009,.005,.009)
   return
 }
 // Bib and crossed shoulder straps after Early's blanket works,
 // POX0117049 (1893–1903), and Cooper's, POX0106024 (1905–15).
 // Apply the same cut to the stallholders. The tie and drop are estimates.
 joint(0,'apron')
 const waist=lady?1.03:.938,w=lady?.159:.216,r=lady?.134:.166
 const bib=fine?[waist,1.062,1.115,1.165,1.218,1.263,1.303]:[waist,1.115,1.218,1.303]
 surface(fine?12:4,bib.length-1,(u,v,i,j)=>{
   const x=(2*u-1)*mix(w*.77,.102,v)
   const y=bib[j]-(lady?.077:.022)*(1-abs(2*u-1)**2)*v**5
   const gather=.005*sin(7*u*PI)*(1-v)
   return [x,y,front(x,y)+.019+gather,tint(white,.94+17*gather-.13*v**12)]
 })
 for(const d of sides){
   // Fold the edges back into the shirt and raise one strap over
   // the other at the crossing. Follow the hollow of the waist.
   const path=[[.081,1.265,1],[.095,1.334,1],[.099,1.385,1],[.102,1.407,1],
     [.101,1.418,1],[.099,1.431,0],[.096,1.417,-1],[.093,1.396,-1],
     [.077,1.36,-1],[.051,1.309,-1],[.02,1.246,-1],[0,1.21,-1],
     [-.019,1.174,-1],[-.042,1.134,-1],[-.064,1.103,-1],
     [-w*.49,mix(1.103,waist,.46),-1],[-w*.59,waist+.023,-1],[-w*.61,waist,-1]]
   const n=fine?3:1
   surface(n+2,path.length-1,(u,v,i,j)=>{
     const edge=!i||i===n+2,s=saturate((i-1)/n)
     const [a,h,k]=path[j],x=d*(a+.036*(s-.5))
     const y=h-.33*(abs(x)-.099)*saturate((h-1.39)/.027)-(!k&&edge?.009:0)
     const cross=d>0?.005*gauss(h-1.21,.078):0
     const hollow=.008*gauss(abs(x)-.08,.044)*gauss(h-1.08,.09)
     const off=edge?-.005:k>0||h>1.39?.012:.007+.004*gauss(h-1.16,.088)+cross-hollow
     const z=k?front(x,y,k)+k*(off+.002*sin(PI*s)):0
     const belt=-r*Math.sqrt(1-(x/w)**2)
     return [x,y,mix(belt,z,saturate((y-waist)/.025)),tint(white,edge?.57:.82+.18*sin(PI*s))]
   },false,d<0)
 }
 loft([[waist-.018,w,r],[waist-.012,w+.003,r+.003],[waist+(lady?.027:.017),w,r]],white,fine?22:14,null,true)
 if(lady)joint(4,'apron')
 const drop=lady?
   [[.202,.275,.34,-.055],[.216,.277,.343,-.055],[.334,.258,.311,-.049],
    [.453,.236,.283,-.04],[.619,.219,.238,-.033],[.716,.207,.211,-.025],
    [.811,.19,.167,-.009],[.911,.16,.139,-.003],[waist,.144,r,0]]:
   [[.46,.235,.071,.146],[.478,.236,.074,.145],[.619,.228,.095,.109],
    [.753,.216,.124,.06],[.851,.214,.147,.022],[waist,w,r,0]]
 const hem=fine?drop:drop.filter((_,j)=>j%2===0||j===drop.length-1)
 surface(fine?16:6,hem.length-1,(u,v,i,j)=>{
   const [y,width,radius,z]=hem[j],a=(2*u-1)*1.1
   const fold=cos(14*a+.38*sin(a)+.43*v)*(.85-.48*v)
   return [width*sin(a),y-.007*fold,z+radius*cos(a)+.013*fold,tint(white,(j?.98:.69)+.21*fold)]
 })
 // A double topstitched edge, tie ends behind the waist and garters
 // that keep a loose shirt sleeve above the work.
 joint(0,'apron')
 loft([[waist-.018,.014,.008,-r-.003,0,.48],[waist-.012,.018,.013,-r-.006],
   [waist+.009,.019,.014,-r-.005],[waist+.017,.014,.006,-r,0,.71],[waist+.017,0,0,-r]],
   white,fine?10:6,(p,t)=>{p[1]+=.004*sin(t)},true)
 for(const d of sides){
   surface(fine?5:2,6,(u,v)=>{
     const drop=1-v,tuck=cos(tau*u+.49*v),edge=(u-.5)*(.017+.012*drop)
     const x=edge+d*(.006+.031*drop+.006*sin(drop*PI))
     const y=waist-drop*(.112+.017*d)+.23*d*edge
     return [x,y,-r-.008+(lady?-.005:.017)*drop+.004*tuck,tint(white,.84+.12*tuck)]
   },false,true)
   if(fine)line(tint(white,.68),.0014,[[d*.094,1.299,front(d*.094,1.299)+.018],
     [d*.099,1.334,front(d*.099,1.334)+.015],[d*.107,1.378,front(d*.107,1.378)+.012]])
 }
 for(const d of sides){
   joint(-d,'garter')
   const x=d*(lady?.234:.239)
   loft([[1.094,.069,.077,-.011,x,.42],[1.097,.072,.078,-.011,x,.8],
     [1.106,.071,.078,-.011,x,1.16],[1.115,.072,.079,-.012,x],[1.118,.068,.076,-.012,x,.62]],
     white,fine?18:8,(p,t)=>{p[1]+=.006*cos(t)},true)
 }
}

export function cuts({joint,loft,surface,line,oval},kind,front,fine){
  const white='#ffffff',linen='#e0d6c2'
  // Fold both long edges and the lower end into the underlying panel.
  function turned(d,n,m,pattern){
    surface(n+2,m+1,(u,v,i,j)=>{
      const [x,y,z,col]=pattern(saturate((i-1)/n),max(0,(j-1)/m),max(0,j-1))
      const inside=!j||!i||i===n+2
      return [x,y,inside?front(x,y)-.006:z,inside?tint(col,.42):col]
    },false,d<0)
  }
  if(kind==='worker'){
    joint(0,'neckerchief')
    loft([[1.381,.085,.083,.011,0,.57],[1.391,.096,.091,.013],
      [1.412,.098,.093,.011],[1.427,.086,.088,.011],[1.443,.079,.081,.008,0,.86],
      [1.444,.066,.074,.009,0,.52]],white,fine?32:14,(p,t,j)=>{
        const fold=.004*cos(3*t+j*1.3)
        p[1]-=.017*cos(t)+.009*sin(2*t)
        p[2]+=fold*cos(t)
        p[3].multiplyScalar(1+34*fold)
      },true)
    oval(white,.021,1.37,.111,.026,.022,.021,16,12)
    for(const d of sides)turned(d,fine?8:3,6,(u,v)=>{
      const x=.019+d*(u*.043-.016+(.033+.006*d)*(1-v))
      const fold=sin(PI*u)
      const y=1.38-(.111+.024*d)*(1-v)+.018*(1-v)*u
      return [x,y,front(x,y)+.018+.009*fold,tint(white,.8+.31*fold+.13*d)]
    })
  }else if(kind==='child'){
    for(const d of sides){
      joint(2*d,'knickers')
      const x=d*.092
      loft([[.309,.04,.053,-.004,x,.54],[.318,.057,.069,-.004,x],[.349,.062,.071,-.004,x],
        [.354,.078,.092,0,x,.68],[.373,.085,.099,0,x],[.42,.075,.088,0,x],
        [.473,.071,.079,.003,x]],white,fine?22:10,(p,t,j)=>{
          const tuck=sin(9*t+j*.7)*(j>1&&j<6?.005:.001)
          p[2]+=tuck*cos(t)
          p[0]+=tuck*sin(t)
          p[3].multiplyScalar(1+29*tuck)
        },true)
    }
  }else{
    joint(0,'fichu')
    for(const d of sides)turned(d,fine?12:5,fine?22:16,(u,v)=>{
      const tuck=saturate((v-.74)/.24),ruffle=sin(15*PI*v+u*1.3)*(1-tuck)
      const x=d*(.009+.077*v-.016*tuck+u*(.058-.026*tuck+.044*sin(PI*v)+.009*ruffle))
      const y=1.125+.27*v+.034*u*(1-.8*tuck)-.007*ruffle
      // Carry the inner folds over the roll of the revers before
      // turning under the collar. Keep the outer frill close to the bodice.
      const roll=saturate((y-1.121)/.047)*saturate((1-u)/.61)
      const lift=.013+.015*roll+.007*u*ruffle
      return [x,y,front(x,y)+mix(lift,-.009,tuck**4),tint(white,.83+.15*ruffle+.17*u)]
    })
  }
  if(kind!=='child')return
  joint(0,'sailor')
  for(const d of sides){
    const edge=(u,v)=>{
      const x=d*(.006+.055*v+u*(.062+.042*sin(PI*v)))
      const y=1.148+.249*v+.024*u
      return [x,y,front(x,y)+.012+.006*sin(PI*u)]
    }
    turned(d,fine?8:4,7,(u,v)=>[...edge(u,v),tint(white,.84+.22*sin(PI*u))])
    if(fine)for(const u of [.74,.88]){
      line(linen,.0024,Array.from({length:10},(_,i)=>edge(u,i/9)),0,4,22)
    }
  }
}


export function wraps({joint,surface,line,oval},kind,front,fine){
  const white='#ffffff'
  if(kind==='vendor'){
    joint(0,'shawl')
    // A triangle on the back, drawn high beneath the arms. The stripe
    // and knotted fringe follow the falling edge across the folds.
    function drape(t,v){
      const c=cos(t),radius=1-v**5,fold=radius*cos(14*t+.51*v)
      const edge=1.172+.075*c-.212*c**4
      const y=edge*(1-v)+(1.427-.009*c)*v
      const width=.095+.189*radius-.063*(1-v)**3
      const deep=.112+.075*radius+.009*fold+.037*max(0,-c)**3*(1-v)
      return [width*sin(t),y,c*deep,tint(white,.93+.19*fold)]
    }
    for(const under of [false,true])surface(fine?48:20,9,(u,v,i,j)=>{
      const p=drape((u-.5)*tau,v)
      if(under){
        p[0]*=.993
        p[2]*=.993
        p[3].multiplyScalar(.74)
      }
      if(j===1)p[3].multiplyScalar(.53)
      return p
    },true,under)
    if(fine)for(const v of [.048,.128]){
      const braid=Array.from({length:61},(_,i)=>drape(i*tau/60,v).slice(0,3))
      line(tint(white,1.89),.0045,braid,0,4,154)
    }
    if(fine)for(let i=0;i<44;i++){
      const t=i*tau/44,[x,y,z]=drape(t,0)
      line(white,.003,[[x,y,z],[x+.004*sin(t),y-.04,z+.008*cos(t)]],.6)
    }
  }else if(kind==='worker'){
    joint(0,'braces')
    for(const d of sides){
      const path=[[.132,.923,1],[.112,1.082,1],[.103,1.238,1],[.117,1.356,1],
        [.108,1.409,1],[.105,1.43,0],[.106,1.405,-1],[.092,1.362,-1],
        [.057,1.286,-1],[.012,1.18,-1],[-.029,1.087,-1],[-.083,.922,-1]]
      surface(fine?5:2,path.length-1,(u,v,i,j)=>{
        const [a,y,s]=path[j],x=d*(a+.037*(u-.5))
        return [x,y,s?front(x,y,s)+s*(.013+.003*d):0,tint(white,.87+.22*sin(PI*u))]
      },false,d<0)
      oval('#675142',d*.132,.943,front(.132,.943)+.014,.021,.023,.006,14,8)
    }
  }
  if(kind!=='gentleman')return
  joint(0,'bow')
  for(const d of sides)surface(fine?10:5,fine?8:4,(u,v)=>{
    const x=d*(.008+.049*v),y=1.38+(.009+.018*v)*sin(tau*u)+d*.004*v
    return [x,y,front(x,y)+.033+.011*cos(tau*u),tint(white,.89+.19*cos(3*tau*u))]
  },true,d>0)
  oval(white,0,1.38,front(0,1.38)+.035,.016,.015,.013,16,10)

}
