import * as T from 'three'
import {compactPrograms} from './compact.js'
import {sunShadows} from '../../lighting/sun.js'
import {filmShader} from '../../lighting/vision.js'
import {grainPixels} from '../../lighting/grain.js'
import {lanternField} from './lamps.js'
import {profile} from '../../engine/profile.js'
import {field} from '../../landscape/terrain.js'
import {extent} from '../../data/heights.js'
import {skinning,flight} from './motion.js'

const [west,north,step,columns,rows]=extent
// NE–SW diagonal, shared with heightGrid and the WebGPU mesh.
const ground=`
  uniform highp sampler2D elevation;
  float grade(vec2 p){
    vec2 st=clamp((p-vec2(${west}.,${north}.))/${step}.,vec2(0.),vec2(${columns-1}.,${rows-1}.));
    ivec2 i=min(ivec2(st),ivec2(${columns-2},${rows-2}));
    vec2 uv=st-vec2(i);
    float a=texelFetch(elevation,i,0).r,b=texelFetch(elevation,i+ivec2(1,0),0).r;
    float c=texelFetch(elevation,i+ivec2(0,1),0).r,d=texelFetch(elevation,i+ivec2(1),0).r;
    return uv.x+uv.y<=1.?a+(b-a)*uv.x+(c-a)*uv.y:d+(c-d)*(1.-uv.x)+(b-d)*(1.-uv.y);
  }
`

// The compact buffers omit the constant affine row. Rebuild the world
// position with w=1 in both passes, before applying the surveyed grade.
const project=`
  vec4 location=vec4(transformed,1.);
  #ifdef USE_INSTANCING
    location.xyz=(instanceMatrix*location).xyz;
  #endif
  vec4 worldPosition=modelMatrix*location;
  #ifdef GRADED
    worldPosition.y+=grade(worldPosition.xz);
  #endif
  #ifndef DEPTH_ONLY
    site=worldPosition.xyz;
  #endif
  vec4 mvPosition=viewMatrix*worldPosition;
  gl_Position=projectionMatrix*mvPosition;
`

// Oxford's unit box puts the three positive faces first. On level work
// select the visible member of each opposing pair in the vertex shader.
const normalChoice=`
  #include <beginnormal_vertex>
  mat3 basis=mat3(instanceMatrix);
  vec3 facing=mat3(modelViewMatrix)*cross(basis*normal.zxy,basis*normal.yzx);
  bool opposite=dot(facing,(modelViewMatrix*instanceMatrix[3]).xyz)>0.;
  if(opposite)objectNormal=-objectNormal;
`
const positionChoice=`
  #include <begin_vertex>
  if(opposite)transformed*=normal.y>.5?vec3(1.,-1.,-1.):vec3(-1.,1.,-1.);
`
function boxFaces(){this.geometry.drawRange.count=18}
function allFaces(){this.geometry.drawRange.count=Infinity}

const headers=`
  varying vec3 site;
  uniform float night,dusk,snow,wetness,luminous;
  uniform highp sampler3D lanterns;
  uniform float surface,course;
  uniform sampler2D grit;
  ${filmShader}
  float shelterAt(vec3 p){
    vec2 q=abs(p.xz);
    bool nave=q.y<8.5||abs(p.x-10.5)<8.5;
    float roof=nave?36.:(q.y<30.?25.75:14.17);
    float inside=min(58.-q.x,38.-q.y);
    float parish=min(13.-abs(p.x+45.),27.-abs(p.z+65.));
    float royal=min(10.4-q.y,9.-abs(p.x-66.5));
    return smoothstep(-.18,.88,max(min(inside,roof-p.y),
      max(min(parish,17.-p.y),min(royal,24.-p.y))));
  }
`
const finish=`
  vec3 axis=inverseTransformDirection(normal,viewMatrix);
  float interior=shelterAt(site);
  vec2 p=abs(axis.y)>.72?site.xz:vec2(dot(site.xz,normalize(vec2(axis.z,-axis.x)+vec2(.00001))),site.y);
  vec2 footprint=fwidth(p);
  vec4 wear=texture2D(grit,p*.463)-.5;
  vec3 tint=diffuseColor.rgb;
  bool metal=surface==24.||surface==5.;
  bool glass=course==7.;
  if(surface==23.){
    float seam=sin(4.*p.x-2.317*p.y+5.4*wear.x+1.93*wear.y);
    tint*=1.+.23*wear.x+.13*wear.y-.105*smoothstep(.84,1.,seam);
  }else if(surface==2.||surface==17.||surface==18.){
    tint*=1.+.49*texture2D(grit,p*vec2(2.7,.31)).r-.245;
  }else if(!metal&&!glass){
    tint*=1.+.32*wear.x+.22*wear.y;
    if(surface==9.||surface==14.){
      // Keep the half-metre courses legible on the distant pier sweep.
      // A horizontal bed stays level as the normal turns around a roll.
      float row=site.y*2.;
      float joint=abs(fract(row+.5)-.5);
      float aa=max(.003,fwidth(row));
      float stone=fract(floor(row)*.38197+floor(site.x*.5)*.619);
      tint*=.948+.104*stone-.31*(1.-smoothstep(.008-aa,.021+aa,joint))*min(1.,.04/aa);
    }else if(course>0.&&course<5.&&surface==0.){
      bool brick=course==2.;
      vec2 cell=brick?vec2(.256,.084):(course<1.?vec2(.567,.323):vec2(.876,.384));
      vec2 block=p/cell;
      block.x+=.5*mod(floor(block.y),2.);
      float bed=fract(dot(floor(block),vec2(.137,.391)));
      vec2 width=max(footprint*.5,vec2(.0005));
      vec2 dist=(.5-abs(fract(block)-.5))*cell;
      vec2 seam=(1.-smoothstep(-width,width+.012,dist))*min(vec2(1.),.013/width);
      tint*=.961+.082*bed-.28*max(seam.x,seam.y);
    }
  }
  float exposed=(1.-interior)*max(0.,axis.y);
  tint=mix(tint,vec3(.831,.873,.921),snow*smoothstep(.09,.61,exposed));
  diffuseColor.rgb=tint*(1.-.21*exposed*wetness);
`
const light=`
  reflectedLight.indirectDiffuse*=mix(vec3(1.),vec3(.319,.289,.266),interior);
  vec3 eyeDirection=normalize(cameraPosition-site);
  float facingViewer=max(dot(axis,eyeDirection),0.);
  float edge=pow(1.-facingViewer,4.);
  float warm=interior*(.58+.42*max(0.,axis.y));
  reflectedLight.indirectDiffuse+=tint*vec3(1.,.775,.49)*warm*(.048+.013*dusk);
  if(dusk>0.){
    vec3 q=(site.xzy+vec3(160.,160.,8.))/vec3(320.,320.,48.);
    float pool=texture(lanterns,q).r;
    reflectedLight.indirectDiffuse+=tint*(vec3(.014,.018,.026)*night+pool*vec3(.52,.308,.124)*dusk);
  }
  totalEmissiveRadiance+=tint*vec3(1.,.71,.419)*luminous*(.067+2.33*dusk);
  if(metal){
    float gleam=pow(max(dot(reflect(-eyeDirection,axis),normalize(vec3(.421,.849,-.39))),0.),17.);
    reflectedLight.indirectDiffuse+=tint*(.084+.118*edge+.59*gleam)*(.99-.486*night);
  }
  if(glass){
    float inside=shelterAt(cameraPosition);
    totalEmissiveRadiance+=tint*mix(.23,2.36,inside)*(.96-.87*night);
  }
`
function transform(shader,elevation,graded,depth){
  if(graded)shader.uniforms.elevation={value:elevation}
  shader.vertexShader=(graded?ground:'')+(depth?'':'varying vec3 site;\n')+shader.vertexShader
    .replace('#include <project_vertex>',project)
    .replace('#include <worldpos_vertex>','')
}

export const compact=compactPrograms(ground,{headers,finish,light})
export function materials(scene,environment){
  const air=environment.uniforms
  const elevation=new T.DataTexture(Float32Array.from(field,h=>h/256-32),columns,rows,T.RedFormat,T.FloatType)
  elevation.needsUpdate=true
  const lamps=lanternField(),lanterns=lamps.map
  const grit=new T.DataTexture(grainPixels(),512,512)
  grit.wrapS=grit.wrapT=T.RepeatWrapping
  grit.minFilter=T.LinearMipmapLinearFilter
  grit.magFilter=T.LinearFilter
  grit.needsUpdate=grit.generateMipmaps=true
  const depths=[false,true].map(graded=>{
    const material=new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking})
    material.defines=graded?{GRADED:1,DEPTH_ONLY:1}:{DEPTH_ONLY:1}
    material.onBeforeCompile=shader=>transform(shader,elevation,graded,true)
    return material
  })
  // Share shader source across all finishes and bonds. Keep terrain and
  // fixed work distinct even if the author shared a paint between them.
  const paints=new Map()
  const update=compact.setup(scene,environment,grit,elevation,lanterns)
  const visited=new WeakSet()
  let pose
  function apply(mesh){
    if(visited.has(mesh))return
    visited.add(mesh)
    lamps.add(mesh)
    if(mesh.isDirectionalLight)mesh.layers.enable(1)
    if(!mesh.isMesh||mesh.material.isShaderMaterial)return
    const original=mesh.material,flags=original.defines??{}
    const graded=!mesh.userData.level&&!flags.LEVEL
    const select=!graded&&mesh.userData.levels&&flags.BOX&&!flags.PROFILE&&
      mesh.geometry.type==='BoxGeometry'&&mesh.geometry.index.count===36
    if(select){
      mesh.onBeforeRender=boxFaces
      mesh.onAfterRender=allFaces
    }
    if(original.userData.transmit||flags.LEADED_GLASS||flags.BOND===7)mesh.castShadow=false
    if(mesh.castShadow){
      // Keep small carving, painted details and the narrowest ironwork
      // out of the cached directional projection and its first upload.
      const {levels,maxRange}=mesh.userData
      const limit=profile.compact?380:185
      if(!maxRange||maxRange>=(profile.compact?110:76)){
        let count
        if(levels)for(const level of levels){
          if(level.range<limit)break
          count=level.count
        }
        if(!levels||count){
          mesh.layers.enable(1)
          if(!original.alphaTest)mesh.customDepthMaterial=depths[+graded]
          if(count&&count<mesh.count){
            let saved
            mesh.onBeforeShadow=function(){saved=this.count;this.count=Math.min(count,saved)}
            mesh.onAfterShadow=function(){this.count=saved}
          }
        }
      }
    }
    const luminous=mesh.userData.source==='gas'
    const motile=mesh.poseAtlas,wing=mesh.geometry.hasAttribute('stroke')
    const basic=original.isMeshBasicMaterial
    const fountain=original.userData.fountain
    const bond=flags.LEADED_GLASS?7:flags.BOND??0
    const id=flags.FINISH??0
    const tinted=original.vertexColors&&mesh.geometry.hasAttribute('color')
    const bits=(mesh.isInstancedMesh?1:0)|(graded?2:0)|(tinted?4:0)|(mesh.instanceColor?8:0)|
      (select?16:0)|(fountain?32:0)|(original.map?64:0)|(basic&&!fountain?128:0)
    const key=bits+256*Number(luminous)
    if(!paints.has(key))paints.set(key,new Map())
    const cache=paints.get(key)
    const existing=cache.get(original)
    if(existing){
      mesh.material=existing.material
      if(existing.depth)mesh.customDepthMaterial=existing.depth
      return
    }
    if(flags.LEADED_GLASS&&original.map){
      original.map.minFilter=T.LinearMipmapLinearFilter
      original.map.magFilter=T.LinearFilter
    }
    if(fountain||profile.compact&&!motile&&!wing){
      const pair=compact.apply(original,bits,bond,id,luminous)
      cache.set(original,pair)
      mesh.material=pair.material
      mesh.customDepthMaterial=pair.depth
      return
    }
    const material=original.clone()
    cache.set(original,{material})
    mesh.material=material
    if(motile)pose??=skinning(motile,air.windTime)
    if(flags.LEADED_GLASS)material.vertexColors=tinted
    material.defines={}
    if(select)material.defines.FACE_CHOICE=1
    if(graded)material.defines.GRADED=1
    if(motile)material.defines.CROWD=1
    if(wing)material.defines.FLIGHT=1
    material.onBeforeCompile=shader=>{
      transform(shader,elevation,graded,false)
      if(basic)return
      if(motile)pose(shader)
      if(wing)flight(shader)
      if(select)shader.vertexShader=shader.vertexShader
        .replace('#include <beginnormal_vertex>',normalChoice)
        .replace('#include <begin_vertex>',positionChoice)
      Object.assign(shader.uniforms,{surface:{value:id},course:{value:bond},grit:{value:grit},
        lanterns:{value:lanterns},luminous:{value:+luminous},night:air.night,dusk:air.dusk,snow:air.snow,wetness:air.wetness})
      sunShadows(shader)
      shader.fragmentShader=headers+shader.fragmentShader
        .replace('#include <normal_fragment_begin>','#include <normal_fragment_begin>\n'+finish)
        .replace('#include <lights_fragment_end>','#include <lights_fragment_end>\n'+light)
        .replace('#include <opaque_fragment>','outgoingLight=film(outgoingLight);\n#include <opaque_fragment>')
    }
  }
  function register(root){
    root.updateMatrixWorld(true)
    root.traverse(apply)
  }
  register(scene)
  return {register,update,dispose(){
    for(const mat of depths)mat.dispose()
    lanterns.dispose()
    elevation.dispose()
    grit.dispose()
  }}
}
