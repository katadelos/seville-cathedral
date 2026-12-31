// Project Oxford's sculpted sitters at the resolution of the receiving
// panel. Keep the eyes, beard and brow geometry inside the same depth pass.
import {head} from '../activity/people/heads.js'
import {renderStudy} from './portraitStudy.js'

const plates=new Map()
export function visage(g,x,y,r,model,turn,bow,tilt,hair){
  const key=[model,turn,bow,hair].join('/')
  if(!plates.has(key)){
    const face=head(model).filter(p=>!['spectacles','frock'].includes(p.dye))
    const pigment={hair,sideburns:hair,beard:hair,whiskers:hair}
    const n=r>8?384:256,k=n/.36
    plates.set(key,renderStudy(face,pigment,0,bow,turn,'face',n,n,k,n/2+k*1.579))
  }
  g.save()
  g.translate(x,y)
  g.rotate(tilt)
  g.drawImage(plates.get(key),-r*1.8,-r*1.8,3.6*r,3.6*r)
  g.restore()
}
