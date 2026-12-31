import * as T from 'three'
import {heightAt} from '../landscape/terrain.js'
import {specimen} from '../landscape/v2/specimen.js'
import {reduce} from '../landscape/v2/standForm.js'
import {fieldBark,setBarkSheet,canopyMaterial} from '../landscape/v2/treeMaterials.js'
import {treeSeed,random} from '../landscape/v2/random.js'
import {compete,habits} from '../landscape/v2/stand.js'
import {evergreen} from '../landscape/v2/season.js'
import {plant} from '../landscape/v2/groundRegion.js'

const forms=new Map(),row=[]
export async function nursery(){
  const bark=new Image()
  bark.src='assets/plants/bark.jpg'
  await bark.decode()
  setBarkSheet(bark)
}

// Folded blades on the original petioles at arm's length, then the two
// Oxford stand reductions of the very same branch and shoot positions.
function grow(species,seed){
  const key=species+seed
  if(forms.has(key))return forms.get(key)
  const close=specimen(species,seed)
  const form={close}
  if(species==='palm'){
    form.height=12
  }else{
    const {height,map,shapes}=reduce(close,species,seed)
    const stem=new T.MeshLambertMaterial({vertexColors:true,map:fieldBark(species),color:habits[species].bark})
    stem.defines={TREE:1}
    const crown=canopyMaterial(map,!evergreen(species),.3)
    form.height=height
    form.levels=[0,2].map(j=>{
      const group=new T.Group()
      group.add(new T.Mesh(shapes[j],stem),new T.Mesh(shapes[j+1],crown))
      return group
    })
    close.scale.setScalar(1/height)
  }
  forms.set(key,form)
  return form
}

export function growTrees(s){
  for(const {a,b,species,seed,height,radius,aspect,angle} of compete(row)){
    const rand=random(seed)
    const {close,levels,height:h}=grow(species,[1897,2174,2259][(seed>>>0)%3])
    const scale=radius/habits[species].width
    let tree
    if(species==='palm'){
      tree=close.clone()
      tree.scale.set(scale/h,height/h,scale*aspect/h)
    }else{
      tree=new T.LOD()
      tree.userData.species=species
      tree.autoUpdate=false
      tree.addLevel(close.clone(),0)
      tree.addLevel(levels[0].clone(),110,.08)
      tree.addLevel(levels[1].clone(),224,.08)
      tree.scale.set(scale,height,scale*aspect)
    }
    tree.rotation.y=-angle
    tree.position.set(a,.075+heightAt(a,b),b)
    tree.traverse(m=>{
      if(!m.isMesh)return
      m.userData.plant=true
      m.receiveShadow=m.castShadow=true
    })
    s.add(tree)
    plant(a,b,radius,height)
    if(species!=='orange')continue
    // Hang the fruit from a fraction of the actual terminal shoots.
    const tips=close.children.find(m=>m.isInstancedMesh)
    const p=new T.Vector3(),pose=new T.Matrix4()
    for(let j=0;j<tips.count;j++){
      if(rand()>.038)continue
      tips.getMatrixAt(j,pose)
      p.set(0,.126,0).applyMatrix4(pose).multiplyScalar(1/h).multiply(tree.scale)
      p.applyQuaternion(tree.quaternion).add(tree.position)
      const r=.035+.014*rand()
      s.ball(p.x,p.y-r,p.z,r,r*1.04,r,rand()>.38?'#ef861b':'#e69f20')
    }
  }
  row.length=0
}

export function tree(f,x,z,height,species='orange',spread=1){
  const [a,b]=f.survey(x,z)
  const d=habits[species].diameter*height
  f.obstacle(x,z,d,d)
  row.push({a,b,height,species,spread,seed:treeSeed(a,b)})
}
