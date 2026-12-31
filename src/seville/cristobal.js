import * as T from 'three'
import {carving,blade,flower} from '../architecture/ornament/relief.js'
import {material} from '../architecture/materials.js'
import {posedBody} from '../activity/people/posedBody.js'
import {renderStudy} from './portraitStudy.js'
import {visage} from './saintStudy.js'

// Mateo Pérez de Alesio, San Cristóbal, south transept. The painted
// architecture is part of the cartoon. Plaster, riverbank and figures
// share a single weathered surface between the actual projecting rails.
function fresco(){
  const sheet=document.createElement('canvas')
  sheet.width=1024;sheet.height=2048
  const g=sheet.getContext('2d',{willReadFrequently:true})
  g.scale(sheet.width/100,sheet.height/220)
  g.lineCap=g.lineJoin='round'
  let seed=1584
  const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
  const tau=Math.PI*2
  const each=(n,fn)=>{for(let i=0;i<n;i++)fn(i)}
  const ramp=(g,c)=>{c.forEach((v,i)=>g.addColorStop(i/(c.length-1),v));return g}
  const wash=(x,y,u,v,...c)=>ramp(g.createLinearGradient(x,y,u,v),c)
  const sun=(x,y,r,...c)=>ramp(g.createRadialGradient(x,y,0,x,y,r),c)
  function lay(c,path,t=.24,d='#482e2690'){
    const shape=new Path2D(path)
    if(c){g.fillStyle=c;g.fill(shape)}
    if(t){g.strokeStyle=d;g.lineWidth=t;g.stroke(shape)}
  }
  const line=(c,w,path)=>lay(null,path,w,c)
  function oval(c,x,y,w,h,a=0){
    g.fillStyle=c
    g.beginPath();g.ellipse(x,y,w,h,a,0,tau);g.fill()
  }
  function box(c,x,y,w,h){g.fillStyle=c;g.fillRect(x,y,w,h)}
  // A crease narrows to either end, with the highlight displaced
  // slightly on the light side of the fold.
  function fold(x,y,w,h,angle,strength=.5){
    g.save();g.translate(x,y);g.rotate(angle)
    g.globalAlpha=strength
    lay(wash(-w,0,w,0,'#2c181500','#240d11b4','#58331f85','#fff0bdcf','#ffd8ab00'),
      'M0 '+(-h)+'q'+(-2*w)+' '+h+' 0 '+(2*h)+'q'+(2*w)+' '+(-h)+' 0 '+(-2*h),0)
    g.restore()
  }
  const clay='#66341e',gold='#efb964',light='#fbe4b1'
  const red=['#4e2023','#a13626','#e47941','#7e2a2b','#491823']
  const robe=['#605b5d','#9e9393','#fff1ce','#dfd6b9','#705e5a']
  const flesh=['#77402c','#d99463','#ffd6a0','#d69266','#6f3927']
  const blue=['#152f3e','#538395','#25546c','#102e3d']
  // Glazes of cerulean sky, clouds and a distant foothill town.
  box(wash(0,0,0,162,'#234d73','#6596ba','#aabbb6','#f8dfad','#d09869'),0,0,100,220)
  each(95,i=>{
    const x=random()*100,y=random()*83+4+7*Math.sin(x*.12)
    oval(sun(x,y,14,'#e2d7c57a','#d6c9b500'),x,y,7+random()*13,random()*2.7+.45,-.09)
  })
  for(const [y,c] of [[91,'#65838b'],[102,'#6b8079'],[112,'#676847'],[139,'#5b5031']]){
    let d='M0 209'
    each(36,i=>{d+='L'+3*i+' '+(y+9*Math.sin(i*.23+y)+random()*3)})
    lay(wash(0,y-12,0,y+25,c,'#a49674'),d+'L100 208Z',0)
  }
  each(34,()=>{
    const x=random()*24,y=106+random()*18,w=random()*4+1,h=random()*9+1
    box(wash(x,y,x+w,y,'#f1dca3','#967954'),x,y,w,h)
    lay('#935736','M'+x+' '+y+'l'+w/2+' -2l'+w/2+' 2Z',.08)
    box('#3e3334',x+.4,y+.6,.36,.85)
  })
  for(const x of [8,16,93,98]){
    const y=80+random()*45
    box('#503729',x,y,1.3,145-y)
    each(94,()=>{
      const t=random(),u=x+(random()-.5)*12*Math.sin(t*3)
      oval(['#363c21','#52532e','#455338','#868253'][Math.floor(random()*4)],u,y+t*36,random()*2+.2,random()*3+.6)
    })
  }
  box(wash(0,143,0,220,'#9c966e','#596958','#3b544f','#1b4447','#222d26'),0,143,100,80)
  each(820,()=>{
    const y=random()*78+143
    oval(random()<.5?'#f4d9a74a':'#24150152',random()*100,y,.32+random()*6,.06+random()*.2,.04*Math.sin(y))
  })
  // Staff and the farther leg recede behind the windblown mantle.
  lay(wash(3,2,21,187,'#544631','#9b783c','#562f1d'),'M2 1L7 3Q11 84 23 198L18 199Q8 104 2 1Z')
  line(gold,.65,'M4 3Q9 91 20 196M6 22L16 141')
  line(clay,.67,'M6 5Q12 101 22 195')
  lay(wash(58,160,79,151,...flesh),'M42 101C42 119 47 141 56 147C63 160 66 177 77 188C84 195 95 191 92 188Q84 185 81 177C74 156 78 153 73 138L69 101Z')
  line('#602d20aa',.32,'M66 136Q62 148 73 165M75 180Q77 186 85 188')
  lay(wash(21,66,91,77,...red),'M20 41Q29 34 47 34C85 28 96 63 90 89Q91 109 96 115C98 122 81 122 87 138Q67 137 55 131L36 147Q26 126 20 97Q17 82 26 73Z')
  lay(wash(21,78,38,75,'#6c321e','#e99939','#7d371c',gold),'M22 39Q21 84 38 85C31 99 31 101 34 131Q17 112 22 78C25 66 20 61 22 39Z')
  lay(wash(76,98,74,123,...red),'M60 84Q70 88 92 70C90 96 97 101 88 110Q75 100 67 98Q86 112 87 138Q74 113 51 122Z')
  line('#ffc17a88',1.24,'M25 65Q22 77 36 85Q22 101 32 124M55 86C72 96 87 77 89 77M64 94Q75 92 90 103M71 104Q79 120 84 126')
  for(const q of [[27,102,3,17,-.22],[82,86,4,12,.94],[79,98,5,15,-1.21],[79,114,4,12,-.72],[73,121,3,12,-.35]])fold(...q)
  // The weight is carried on the near foot. The toe tips break the surface.
  lay(wash(36,136,53,140,...flesh),'M36 114Q32 123 36 140C38 146 36 150 36 154C38 171 36 181 30 190C28 193 18 198 24 200C30 202 42 198 42 194C42 187 50 165 52 157C54 149 50 146 53 139L61 124Z')
  lay(wash(40,140,37,193,'#ffd9a2aa','#cf875ccc','#ffe9ae99'),'M39 130C40 153 41 150 38 174Q45 168 46 158Q43 177 34 192L39 187Q51 162 48 145L51 136Z',0)
  line('#713d2c88',.36,'M32 188Q36 186 37 181M32 193Q39 188 39 195M38 145Q40 149 42 147M49 141L47 149')
  each(5,i=>oval(wash(25,196,26,201,...flesh),24+2.15*i,198.12+.14*i,1.4,1.77,.71))
  for(const q of [[41,144,3,5,-.44],[43,152,5,9,.4],[44,166,3,16,.21],[34,192,2,6,.88],[74,171,4,17,-.37]])fold(...q,.32)
  each(49,()=>oval(random()<.6?'#f7dba273':'#2b372cc1',13+random()*33,197+random()*7,random()*3,.2))
  // Lifted hem and sash, gathered linen at the waist.
  lay(wash(29,103,64,115,...robe),'M34 72L27 90Q26 94 34 110Q36 125 33 129Q44 124 57 139L71 132Q69 108 60 83Z')
  lay(wash(27,96,48,100,...red),'M30 72Q26 99 35 121Q40 94 54 92L61 85Q43 88 30 72Z')
  lay(wash(32,123,52,114,...robe),'M32 117Q50 90 58 93Q67 102 72 133L59 132Q47 115 32 117Z')
  lay(wash(42,114,36,123,...blue),'M34 114Q45 111 62 129L59 136Q41 121 32 122Z')
  line('#67392988',.7,'M56 94Q62 110 56 122M55 96Q46 104 40 106M35 113Q40 103 40 89M53 109L55 113')
  line(light,.43,'M34 115Q44 112 61 132M41 103Q53 93 56 93M44 101Q47 100 52 100')
  for(const q of [[34,98,2,11,.1],[37,98,1.4,9,.26],[42,96,2,7,.57],[55,109,5,13,-.27],[61,111,3,9,-.39],[47,106,2.5,10,.95],[47,110,2,7,1.23]])fold(...q,.78)
  each(31,i=>oval(gold,34+i*.8,117+.086*i+.0148*i*i,.233,.44,.58))
  lay(wash(24,70,65,61,...robe),'M27 36Q33 32 53 37Q61 37 75 47L61 71L62 88Q52 98 34 84C20 72 23 62 27 36Z')
  lay(wash(31,67,43,66,'#867464','#f8e4c0','#97887a'),'M26 48Q31 65 47 66Q35 66 40 78L44 86Q26 76 26 48Z',0)
  lay(wash(35,82,37,91,...blue),'M29 79C37 80 50 90 61 80L60 91Q40 95 29 83Z')
  each(9,i=>line(i%2===0?'#412a2588':'#fff7d899',.46,'M'+(31+3*i)+' 82q1 4 '+(6-.45*i)+' 8'))
  lay(wash(32,40,47,35,...flesh),'M34 24L32 37L44 49L50 42L49 26Z')
  lay(wash(38,32,34,40,'#46241f','#d98a4c55'),'M33 28Q40 37 48 37L49 43Q38 40 32 32Z',0)
  line('#284555',2.8,'M32 36Q38 48 45 50L50 44M45 51Q50 63 45 82')
  each(4,i=>oval(gold,46.6,54+6*i,.81,.89))
  for(const q of [[35,54,3,12,-.68],[34,61,4,12,-.97],[34,66,3,11,-1.21],[34,76,3,10,-1.32],[39,71,2,9,-.36],[50,71,3,14,.17],[51,66,2,7,.33]])fold(...q,.62)
  each(13,i=>{
    const a=i/12
    oval(gold,31+28*a,81.4+5*Math.sin(Math.PI*a),.52,.36)
    oval('#f1d38d',33+24*a,84.2+5*Math.sin(Math.PI*a),.32,.26)
  })
  const sleeve=(p,x,y,a)=>{
    g.save();g.translate(x,y);g.rotate(a)
    lay(wash(-12,0,10,0,...robe),p)
    lay(wash(-11,0,13,0,...blue),'M-10 6Q1 10 11 6L12 10Q0 13 -10 10Z')
    line('#4736348f',.47,'M-6 -5Q-1 0 -7 5M3 -7Q8 -3 6 5M-4 8Q2 10 7 8')
    fold(-3,2,4,9,.56)
    fold(3,-2,3,7,-.68)
    each(14,i=>oval(gold,-9+i*1.36,7.71+Math.sin(i*.24),.47,.33))
    g.restore()
  }
  lay(wash(8,34,18,24,...flesh),'M23 42L10 24Q8 21 4 23Q6 41 19 53Z')
  sleeve('M-10 -7Q0 -13 11 -6L10 10L-10 9Z',22,44,2.14)
  lay(wash(73,61,91,78,...flesh),'M68 55L75 66Q64 71 57 72L61 81Q72 81 85 75C94 71 85 56 78 50Z')
  line('#7f412caa',.37,'M73 61L76 66Q81 65 83 66M85 71Q84 76 75 74M64 77Q71 74 77 74')
  sleeve('M-9 -12C3 -17 10 -7 11 9L-10 9Z',71,50,-.55)
  // The same elbow solve, palm axes and curled fingers used by the
  // sculpted retablo figures. The near hand gathers the scarlet cloak.
  const hands=posedBody(false,[[-.41,1.62,.247],[.084,1.137,.33]],0,0)
    .filter(p=>p.dye==='skin'&&[1,9].includes(Math.abs(p.joint)))
  g.save()
  const grasp=renderStudy(hands,{},0,0,0,'hands',960,870,960,1785)
  g.filter='brightness(148%) saturate(92%)'
  g.drawImage(grasp,370,0,590,870,37.54,0,61.46,90.625)
  g.translate(4,21);g.rotate(-.36)
  g.drawImage(grasp,0,0,250,449,-7.42,-20,26.04,46.77)
  g.restore()
  // Christ child, globe and halo.
  oval(sun(63,17,18,'#ffedb4','#fadb7bc7','#ffc56000'),63,17,18,18)
  each(42,i=>{
    g.save();g.translate(63,17);g.rotate(tau*i/42)
    lay('#ffecaf6d','M-.3 -6L0 -16L.3 -6Z',0);g.restore()
  })
  lay(wash(46,54,68,54,...flesh),'M55 35Q48 38 51 47L49 57Q51 60 55 56L59 41L61 57L65 57L67 41Z')
  lay(wash(63,19,79,42,'#854928','#d99161','#ffd694','#d8935e','#966441'),'M58 23Q51 20 44 12L40 15Q50 30 60 30L74 38Q85 50 87 43L76 27L68 21Z')
  lay(wash(56,28,76,37,...robe),'M58 19Q63 22 70 19L77 26L71 29L68 44L56 39Q53 38 56 32L59 29Z')
  line('#89694caf',.72,'M60 24Q68 25 69 30M56 33Q59 37 65 37M60 21Q55 29 70 32')
  oval(sun(69,32,9,'#b0dddc','#397996','#153041'),71,35,6,6)
  line(gold,.43,'M66 32Q70 37 77 36M69 30Q74 34 73 40M71 30L71 25M69 27L73 27')
  oval(wash(81,41,87,46,...flesh),84.7,42.4,2.7,2.02,.7)
  for(const [x,y] of [[50,56],[63,56]]){
    oval(wash(x,y-1,x,y+2,...flesh),x,y,3.19,1.97,-.4)
    each(5,i=>oval(wash(x,y,x-1,y+3,...flesh),x-2+i*.64,y+.92,.77,.96,.74))
  }
  each(4,i=>oval(wash(83,41,86,45,...flesh),85.2+i*.74,43.6-i*.72,.54,1.64,-.8))
  // Model-space gaze, posture and beard from the Oxford portrait studies.
  lay(wash(59,10,66,21,'#a76f33','#5f4228','#ce944a'),'M57 17Q56 10 64 10Q71 11 69 19L64 21Z')
  g.save()
  g.filter='brightness(124%) saturate(87%)'
  visage(g,63.4,16.63,5.85,3,-.676,.24,-.24,'#bc7844')
  visage(g,39,27,10.7,2,.81,-.39,-.24,'#49332a')
  g.restore()
  for(const [x,y,r] of [[63.4,16.6,6],[39,27,11]]){
    each(57,i=>{
      const a=Math.PI*(.69+i*.024),b=(.8+random()*.37)*r
      const u=x+Math.cos(a)*b,v=y+Math.sin(a)*b
      if(x>50?(v>y-4&&u<x+4):(v>y-6&&u>x-3))return
      oval(sun(u,v,1.99,x>50?'#fce0a3':'#a56d42',x>50?'#926132':'#443025'),u,v,r*.145,r*.112,a)
      line('#f9c3769f',.143,'M'+u+' '+v+'q-1 -1 .5 -1')
    })
  }
  // Flecks of lime, pitting, larger trowelled strokes and hairline cracks.
  each(10992,()=>{
    const y=random()*220,x=random()*100
    oval(random()<.5?'#331e141a':'#ffefbe24',x,y,.071+random()*2.6,random()*.53,.71*Math.sin(x*.6+y*.21))
  })
  each(79,()=>{
    let d='M'+random()*100+' '+random()*220
    const a=random()-.5
    each(19,()=>{d+='l'+(a+random()-.5)+' '+random()})
    line('#36211554',.058,d)
  })
  const pixels=g.getImageData(0,0,sheet.width,sheet.height),p=pixels.data
  for(let i=0;i<p.length;i+=4){
    const lime=16+38*(random()+random()-1)
    p[i]=p[i]*1.02+lime+3
    p[i+1]=p[i+1]*1.02+lime
    p[i+2]=p[i+2]*1.02+lime
  }
  g.putImageData(pixels,0,0)
  const map=new T.CanvasTexture(sheet)
  map.colorSpace=T.SRGBColorSpace
  return new T.MeshLambertMaterial({map})
}

export function cristobal(f){
  const frame=material('paint','#936842'),edge=material('paint','#b29264')
  const width=4.56,bottom=2.18,height=10.63
  f.box(0,7.27,.03,width+.15,13.86,.154,frame)
  f.box(0,7.37,.123,width,13.23,.053,edge)
  for(const y of [.485,1.971,2.126,12.917,13.924])
    f.box(0,y,.158,width+.25,.11,.123,frame)
  const mesh=new T.Mesh(new T.PlaneGeometry(width,height),fresco())
  mesh.position.set(0,bottom+height/2,.156)
  mesh.userData.level=true
  mesh.receiveShadow=true
  f.add(mesh)
  const trim=carving(f,{colour:material('paint','#c59860'),range:46})
  for(const k of [-1,1]){
    f.box(k*2.287,7.49,.18,.094,height,.104,frame)
    for(const y of [1.19,13.45]){
      f.ball(k*1.17,y,.156,.865,.255,.045,frame)
      f.ball(k*1.17,y,.19,.736,.213,.025,edge)
      for(let i=-2;i<=2;i++){
        const q=trim.child(k*1.17+i*.209,y,.214,.114)
        flower(q,6)
      }
    }
  }
  for(const y of [1.19,13.45]){
    f.ball(0,y,.19,.453,.42,.08,frame)
    f.ball(0,y,.22,.367,.33,.07,edge)
    flower(trim.child(0,y,.293,.237),8)
    for(const k of [-1,1])for(const t of [-1,1]){
      blade(trim.child(k*1.388,y+t*.244,.176,.639,-k*Math.PI/2+t*k*.221),{width:.186,curl:.082,lobes:2})
    }
  }
}
