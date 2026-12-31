import * as T from 'three'

// One pair of programs for the whole static precinct. WebKit can reuse
// the same links for instanced and ordinary stonework, both sides of a
// cut, painted panels, cut-out plants and every bond of the masonry.
const precision=`
  precision highp float;
  precision highp int;
  precision highp sampler2D;
  uniform vec3 cameraPosition;
  uniform mat4 viewMatrix;
`
const vertex=`
  in vec3 position,normal,instanceColor;
  in mat4 instanceMatrix;
  in vec4 color;
  in vec2 uv;
  uniform mat4 modelMatrix,projectionMatrix;
  uniform mat3 normalMatrix;
  uniform int flags;
  uniform vec2 repeatUV;
  uniform vec4 paint;
  uniform float windTime;
  out vec2 tex;
  #ifndef CAST
    out vec3 site,viewNormal;
    out vec4 pigment;
  #endif
  void main(){
    vec3 v=position,n=normal;
    tex=uv*repeatUV;
    #ifndef CAST
      pigment=paint;
      if((flags&4)!=0)pigment*=color;
      if((flags&8)!=0)pigment.rgb*=instanceColor;
      if((flags&32)!=0&&color.z>3.5){
        float age=fract(windTime/color.y+color.x)*color.y;
        v.xz+=uv*age;
        v.y+=4.905*age*(color.y-age);
      }
    #endif
    if((flags&1)!=0){
      mat3 basis=mat3(instanceMatrix);
      #ifndef CAST
        if((flags&16)!=0){
          vec3 face=cross(basis*n.zxy,basis*n.yzx);
          vec3 ray=(modelMatrix*instanceMatrix[3]).xyz-cameraPosition;
          if(dot(ray,mat3(modelMatrix)*face)>0.){
            v*=n.y>.5?vec3(1.,-1.,-1.):vec3(-1.,1.,-1.);
            n=-n;
          }
        }
        n=basis*(n/max(vec3(dot(basis[0],basis[0]),dot(basis[1],basis[1]),dot(basis[2],basis[2])),vec3(1.e-12)));
      #endif
      v=basis*v+instanceMatrix[3].xyz;
    }
    vec4 world=modelMatrix*vec4(v,1.);
    if((flags&2)!=0)world.y+=grade(world.xz);
    #ifndef CAST
      site=world.xyz;
      viewNormal=normalize(normalMatrix*n);
    #endif
    gl_Position=projectionMatrix*viewMatrix*world;
  }
`
const common=`
  in vec2 tex;
  uniform int flags;
  uniform sampler2D picture;
  uniform float cutoff;
  out vec4 pixel;
  #include <packing>
`
const depth=common+`
  void main(){
    if(cutoff>0.&&texture(picture,tex).a<cutoff)discard;
    pixel=packDepthToRGBA(gl_FragCoord.z);
  }
`
const radiance=common+`
  in vec3 viewNormal;
  in vec4 pigment;
  uniform mat4 solar;
  uniform sampler2D roofs;
  uniform vec3 sunDir,sunColor,overhead,bounce,horizon;
  uniform float windTime,airDensity,sunlight;
  vec3 inverseTransformDirection(vec3 n,mat4 frame){
    return normalize(vec3(vec4(n,0.)*frame));
  }
  // Four depth comparisons on the orthographic street map. Weight by
  // the footprint between adjacent texel centres to avoid a moving grid.
  float shade(vec3 p){
    vec3 box=abs(p*2.-1.);
    float margin=max(box.x,max(box.y,box.z));
    if(margin>=.995)return 1.;
    vec2 q=p.xy*vec2(textureSize(roofs,0))-.5;
    ivec2 b=ivec2(floor(q));
    vec4 d=vec4(unpackRGBAToDepth(texelFetch(roofs,b,0)),
      unpackRGBAToDepth(texelFetch(roofs,b+ivec2(1,0),0)),
      unpackRGBAToDepth(texelFetch(roofs,b+ivec2(0,1),0)),
      unpackRGBAToDepth(texelFetch(roofs,b+ivec2(1),0)));
    vec4 a=step(vec4(p.z-.000133),d);
    return mix(mix(mix(a.x,a.y,fract(q.x)),mix(a.z,a.w,fract(q.x)),fract(q.y)),1.,smoothstep(.76,.995,margin));
  }
  struct Reflection {vec3 indirectDiffuse;};
`
function surface({headers,finish,light}){
  return radiance+headers.replace('varying vec3 site;', 'in vec3 site;')+`
  void main(){
    vec4 diffuseColor=pigment;
    vec3 normal=normalize(viewNormal)*(gl_FrontFacing?1.:-1.);
    if((flags&64)!=0)diffuseColor*=texture(picture,tex);
    if(diffuseColor.a<cutoff)discard;
    if((flags&128)!=0){pixel=diffuseColor;return;}
    if((flags&32)!=0){
      // The impact positions and time-of-flight of the droplets come
      // from the shared fountain model. Each spout starts a train of
      // rings, and small glints travel along the falling sheet.
      vec3 axis=inverseTransformDirection(normal,viewMatrix);
      vec3 view=normalize(cameraPosition-site);
      float wave=22.*windTime;
      bool jet=pigment.b>2.5;
      float foam=.41+.25*sin(66.*tex.x-wave+pigment.r);
      if(!jet){
        float count=pigment.r>.8?8.:4.;
        float pitch=6.283185/count;
        float a=pitch*round(atan(tex.x,tex.y+1.e-6)/pitch);
        vec2 delta=tex-pigment.g*vec2(sin(a),cos(a));
        float d=length(delta);
        float ripple=sin(44.*d-.53*wave)*exp(-2.3*d);
        axis.xz+=delta*(.21*ripple/max(d,.012))+.028*sin(19.*tex.yx-.18*wave);
        axis=normalize(axis);
        foam=.56*exp(-189.*d*d)+.063*ripple;
      }
      float fresnel=pow(1.-abs(dot(axis,view)),4.);
      float beam=shade((solar*vec4(site+.024*axis,1.)).xyz);
      float glint=pow(max(0.,dot(reflect(-view,axis),sunDir)),96.);
      vec3 pool=mix(vec3(.037,.121,.113)*(.94-.83*night),horizon,.16+.43*fresnel+foam);
      pixel=vec4(film(pool+(.043+glint)*sunColor*(beam*sunlight)),1.);
      return;
    }
    ${finish}
    vec3 totalEmissiveRadiance=vec3(0.);
    Reflection reflectedLight=Reflection(diffuseColor.rgb*mix(bounce,overhead,axis.y*.5+.5));
    ${light}
    float direct=max(dot(axis,sunDir),0.);
    if(direct>0.)direct*=shade((solar*vec4(site+.047*axis,1.)).xyz);
    vec3 result=totalEmissiveRadiance+reflectedLight.indirectDiffuse+diffuseColor.rgb*sunColor*(sunlight*direct);
    float fog=airDensity*length(site-cameraPosition);
    pixel=vec4(mix(film(result),horizon,1.-exp(-fog*fog)),diffuseColor.a);
  }`
}

export function compactPrograms(ground,parts){
  const view=precision+ground+vertex,paint=precision+surface(parts).replaceAll('texture2D(','texture(')
  const shared={}
  function make(cast,uniforms){
    return new T.RawShaderMaterial({
      glslVersion:T.GLSL3,uniforms,
      vertexShader:(cast?'#define CAST\n':'')+view,
      fragmentShader:cast?precision+depth:paint
    })
  }
  return {
    // Submit these links before decoding the first mesh packet. Only
    // the two empty samples are needed, as in Oxford's forward warmup.
    warm(renderer,scene){
      const group=new T.Scene(),camera=new T.PerspectiveCamera()
      const shape=new T.BufferGeometry()
      group.children=[new T.Mesh(shape,make(false,{})),new T.Mesh(shape,make(true,{}))]
      const sky=scene.getObjectByName('Sky')
      if(sky)group.children.push(sky)
      renderer.compile(group,camera)
      return ()=>{for(const mesh of group.children.slice(0,2))mesh.material.dispose()}
    },
    setup(scene,air,grit,elevation,lanterns){
      const sky=scene.children.find(o=>o.isHemisphereLight)
      const {sun,uniforms:u}=air
      Object.assign(shared,{sunDir:u.sunDir,sunColor:u.sunColor,sunlight:u.sunlight,night:u.night,
        dusk:u.dusk,wetness:u.wetness,snow:u.snow,horizon:u.horizon,airDensity:u.airDensity,windTime:u.windTime,
        grit:{value:grit},elevation:{value:elevation},lanterns:{value:lanterns},
        solar:{value:sun.shadow.matrix},roofs:{value:null},overhead:{value:new T.Color()},bounce:{value:new T.Color()}})
      return ()=>{
        shared.roofs.value=sun.shadow.map?.texture
        shared.overhead.value.copy(sky.color).multiplyScalar(sky.intensity/Math.PI)
        shared.bounce.value.copy(sky.groundColor).multiplyScalar(sky.intensity/Math.PI)
      }
    },
    apply(original,bits,bond,id,luminous){
      const {color,opacity,map,side,alphaTest,transparent,depthWrite}=original
      const uniforms={...shared,flags:{value:bits},surface:{value:id},course:{value:bond},
        paint:{value:new T.Vector4(color.r,color.g,color.b,opacity)},cutoff:{value:alphaTest},
        picture:{value:map},repeatUV:{value:map?.repeat??new T.Vector2(1,1)},luminous:{value:+luminous}}
      const m=make(false,uniforms),caster=make(true,uniforms)
      Object.assign(m,{side,map,alphaTest,transparent,depthWrite})
      return {material:m,depth:caster}
    }
  }
}
