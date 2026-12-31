// Oxford's joint atlas is generated locally from the precinct's actors.
import * as T from 'three'
import * as rig from '../../activity/people/rig.js'

const declarations=`
  uniform highp sampler2D movements;
  uniform highp sampler2D wardrobe;
  uniform float elapsed,actorClock;
  attribute vec4 binding;
  attribute vec4 cycle, velocity, action;
  attribute vec3 leftFoot, rightFoot;
  attribute vec2 incline;
  attribute vec4 soleGrade;

  // One filtered lookup per matrix row interpolates neighbouring keys.
  mat3x4 boneAt(float bone, float row){
    vec2 uv=(vec2(bone*3.,row)+.5)/vec2(textureSize(movements,0));
    vec2 stepUV=vec2(1./${rig.joints*3}.,0.);
    return mat3x4(textureLod(movements,uv,0.),textureLod(movements,uv+stepUV,0.),
      textureLod(movements,uv+2.*stepUV,0.));
  }
  mat3x4 bonePose(float bone, float row){
    float w=cycle.z;
    if(w==0.)return boneAt(bone,action.y);
    mat3x4 m=boneAt(bone,row);
    if(w==1.)return m;
    return m*w+boneAt(bone,action.y)*(1.-w);
  }
`

const skin=`
  #include <beginnormal_vertex>
  vec4 cloth=texelFetch(wardrobe,ivec2(binding.w,cycle.w),0);
  vColor.rgb*=cloth.rgb*(255./128.);
  vec3 point=position;
  if(binding.x==${rig.head}.){
    vec4 face=texelFetch(wardrobe,ivec2(${rig.paints.indexOf('portrait')},int(cycle.w)),0);
    if(binding.w<9.||binding.w==34.){
      vec4 shape=texelFetch(wardrobe,ivec2(${rig.paints.indexOf('features')},int(cycle.w)),0);
      float child=max(0.,-face.w),age=max(0.,face.w);
      float jaw=1.-smoothstep(1.51,1.56,point.y);
      float width=1.+.061*shape.x*(1.-smoothstep(1.59,1.65,point.y))+.074*jaw*shape.y+.042*child;
      float t=actorClock+5.*shape.x;
      float blink=1.-smoothstep(.012,.106,abs(fract((t+.14*sin(t))*(.243+.065*shape.z))-.5)*4.);
      bool speaking=(action.y>=264.&&action.y<297.)||(action.y>=858.&&action.y<957.);
      float beat=mod(action.y,33.)*.19635;
      float emphasis=speaking?1.-cycle.z*(1.-action.z):0.;
      float speech=(.49+.32*sin(13.*beat)+.19*sin(7.*beat))*emphasis;
      if(binding.w==1.){
        // Project the recorded blink and jaw targets from the rest frame.
        point.yz+=uv*vec2(.0001305,.000129625)*(point.y>1.545?blink:speech);
      }else if(binding.w==34.){
        float centre=1.-smoothstep(.005,.014,abs(abs(point.x)-.032));
        point.x+=centre*(.003*velocity.w+.00067*sin(t*2.8));
        point.z-=.0031*blink;
        vColor.rgb*=mix(vec3(1.),face.rgb,1.-smoothstep(.08,.15,vColor.r));
      }else if(binding.w==2.){
        float brow=(1.-smoothstep(.004,.012,abs(point.y-1.593)))*smoothstep(.09,.113,point.z);
        point.y+=brow*(.00175*sin(1.7*t)+.0037*emphasis*sin(beat+.74));
      }
      float mouth=(1.-smoothstep(.002,.014,abs(point.y-1.509)))*smoothstep(.098,.12,point.z);
      point.y+=.0032*shape.w*mouth*smoothstep(.004,.026,abs(point.x));
      point.z+=.004*shape.y*smoothstep(.09,.112,point.z)*(1.-smoothstep(1.48,1.503,point.y));
      point.z+=(.006*shape.z+.002*age)*smoothstep(.13,.15,point.z)*(1.-smoothstep(.009,.027,abs(point.y-1.544)));
      point.x*=width;
      objectNormal.x/=width;
    }
    if(face.w<0.){
      point.xz*=1.068;
      point.y+=.01*smoothstep(1.585,1.665,point.y);
    }
    // Rotate about the base of the skull, with roll about the gaze axis.
    vec3 c=cos(vec3(incline,velocity.w)),s=sin(vec3(incline,velocity.w));
    mat2 pitch=mat2(c.x,s.x,-s.x,c.x);
    mat2 roll=mat2(c.y,s.y,-s.y,c.y);
    mat2 yaw=mat2(c.z,-s.z,s.z,c.z);
    vec3 neck=vec3(0.,1.493,.023);
    point-=neck;
    point.xy=roll*point.xy;
    point.yz=pitch*point.yz;
    point.xz=yaw*point.xz;
    point+=neck;
    objectNormal.xy=roll*objectNormal.xy;
    objectNormal.yz=pitch*objectNormal.yz;
    objectNormal.xz=yaw*objectNormal.xz;
    point=mix(point,position,binding.z/255.);
    objectNormal=mix(objectNormal,normal,binding.z/255.);
  }else if(point.y>.7&&binding.x!=18.){
    // Alter the depth between back seam and button stand separately
    // from shoulder width. The cuffs, seat and prop grips stay fixed.
    vec4 build=texelFetch(wardrobe,ivec2(${rig.paints.indexOf('build')},int(cycle.w)),0);
    float waist=smoothstep(.71,.96,point.y)*(1.-smoothstep(1.01,1.28,point.y));
    float chest=smoothstep(1.03,1.27,point.y)*(1.-smoothstep(1.33,1.43,point.y));
    point.x*=1.+.108*build.x*waist+.082*build.y*chest-.09*build.w*chest;
    point.z*=1.+.23*build.x*waist+.126*build.y*chest;
  }else if(binding.w==5.&&point.y<.43){
    float young=texelFetch(wardrobe,ivec2(${rig.paints.indexOf('build')},int(cycle.w)),0).w;
    float sock=young*(1.-smoothstep(.316,.36,point.y));
    point.x=mix(point.x,sign(point.x)*.092,sock*.43);
    point.z*=1.-.45*sock;
    vColor.rgb*=1.-.57*sock;
  }
  float row=cycle.x+fract(cycle.y+elapsed*velocity.z)*${rig.samples}.;
  mat3x4 pose=bonePose(binding.x,row);
  if(binding.z>0.){
    float w=binding.z/255.;
    pose=pose*(1.-w)+bonePose(binding.y,row)*w;
  }
  objectNormal=vec4(objectNormal,0.)*pose;
  vec3 posed=vec4(point,1.)*pose;
  if(binding.x==${rig.skirt}. && action.w>0.){
    // Broad lap over both thighs. Wrap the cloth over the knee, compress
    // the underside to the cushion and let the hem fall back to the boots.
    float fall=1.-smoothstep(.38,.588,point.y);
    float waist=smoothstep(.54,.945,point.y);
    float seat=smoothstep(-.17,.145,point.z);
    float skirtZ=.424+.6*point.z;
    float lapZ=.337+.76*point.z-.35*waist;
    float lapY=.46+.084*seat+.094*waist*waist;
    vec3 lap=vec3(point.x*mix(.91,1.,waist),mix(lapY,point.y+.018,fall),mix(lapZ,skirtZ,fall));
    posed=mix(posed,lap,action.w);
    float bend=1.35*(1.-fall)*(1.-waist);
    mat2 turn=mat2(cos(bend),-sin(bend),sin(bend),cos(bend));
    objectNormal=mix(objectNormal,vec3(normal.x,turn*normal.yz),action.w);
  }
`
const vertex=`
  vec3 transformed=posed;
  if(action.w<0.)transformed.y+=(leftFoot.x+leftFoot.y*posed.z)*(1.-uv.x/127.);
  if(binding.x>=${rig.thigh}. && binding.x<=${rig.boot+1}.){
    bool left=mod(binding.x-${rig.thigh}.,2.)==0.;
    vec3 plant=left?leftFoot:rightFoot;
    vec2 grade=left?soleGrade.xy:soleGrade.zw;
    plant.y+=dot(grade,position.xz-vec2(left?-.092:.092,0.))*(1.-smoothstep(.11,.23,position.y));
    transformed+=plant*(1.-smoothstep(.16,.86,position.y));
  }
  transformed.xz+=velocity.xy*elapsed;
  if(cloth.a==0.)transformed=vec3(0.);
`

export function skinning({poses,colours:palette,elapsed},actorClock){
  poses.minFilter=poses.magFilter=T.LinearFilter
  poses.needsUpdate=palette.needsUpdate=true
  return shader=>{
    Object.assign(shader.uniforms,{movements:{value:poses},wardrobe:{value:palette},elapsed,actorClock})
    shader.vertexShader=declarations+shader.vertexShader
      .replace('#include <beginnormal_vertex>',skin)
      .replace('#include <begin_vertex>',vertex)
  }
}

export function flight(shader){
    shader.vertexShader=`
      attribute float wing;
      attribute vec3 stroke;
      mat2 hinge(float a){
        return mat2(cos(a),sin(a),-sin(a),cos(a));
      }
    `+shader.vertexShader.replace('#include <begin_vertex>',`
      vec3 transformed=position;
      if(wing>0.){
        vec2 p=vec2(abs(position.x),position.y);
        vec2 wrist=vec2(.32,.013),shoulder=vec2(.025,.013);
        if(p.x>wrist.x)p=wrist+hinge(stroke.y)*(p-wrist);
        p=shoulder+hinge(stroke.x)*(p-shoulder);
        transformed.xy=vec2(sign(position.x)*p.x,p.y);
        // Fold the primaries back along the flank as the feet drop.
        float reach=abs(position.x);
        float taper=smoothstep(.27,.49,reach);
        vec3 folded=vec3(sign(position.x)*(.057+.018*sin(6.*reach)-.045*taper+.53*(position.y-.013)),
          (.46-.39*taper)*position.z,.067-.54*reach+.024*taper);
        transformed=mix(transformed,folded,stroke.z);
      }
    `)
}
