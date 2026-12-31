import {contactShade} from '../../lighting/contact.js'
import {adaptation,vision} from '../../lighting/vision.js'
import * as T from 'three'
import {pixelOffsets} from '../sampling.js'

// The precinct has no river history to retain. On Performance the same
// single sRGB attachment feeds both the Oxford eye meter and the display.
export function framePasses(renderer,air){
  let target,eye,finish
  function release(){
    target?.dispose()
    finish?.dispose()
    eye?.dispose()
    target=finish=null
  }
  return {
    quality({samples}){
      release()
      eye=adaptation(air.uniforms,!samples)
      if(samples)finish=temporal(renderer,samples,air.uniforms,eye)
      else target=new T.WebGLRenderTarget(1,1,{colorSpace:T.SRGBColorSpace,
        depthTexture:new T.DepthTexture(1,1),minFilter:T.NearestFilter,magFilter:T.NearestFilter})
    },
    reset(){finish?.reset()},
    draw(scene,camera){
      if(finish)return finish.draw(scene,camera)
      const {width,height}=renderer.domElement
      target.setSize(width,height)
      renderer.setRenderTarget(target)
      renderer.render(scene,camera)
      eye.draw(renderer,target.texture,target.depthTexture)
    },
    dispose:release
  }
}

// Neither the scene nor its depth buffer needs multisample storage.
function temporal(renderer,samples,air,eye){
  const {horizon,haze,dusk,cloud,snow,wetness,darkAdaptation}=air
  // Fresh colour is only ever read at pixel centres. Only reprojected
  // history needs bilinear filtering between adjacent samples.
  const colour=new T.WebGLRenderTarget(1,1,{
    colorSpace:T.SRGBColorSpace,depthTexture:new T.DepthTexture(1,1),
    minFilter:T.NearestFilter,magFilter:T.NearestFilter
  })
  // Rotate just the depth attachment, leaving the raw colour target in place.
  let previousDepth=new T.DepthTexture(1,1)
  let current=new T.WebGLRenderTarget(1,1,{colorSpace:T.SRGBColorSpace,depthBuffer:false})
  let previous=current.clone()
  const lastView=new T.Matrix4()
  let frame=0,lastCloud,lastDusk
  const uniforms={
    horizon,haze,dusk,cloud,snow,wetness,night:darkAdaptation,pupil:eye.pupil,image:{value:colour.texture},depth:{value:colour.depthTexture},
    history:{value:null},resolved:{value:null},reproject:{value:new T.Matrix4()},phase:{value:0},weight:{value:0},
    pixel:{value:new T.Vector2()},lens:{value:new T.Vector4()},
    priorDepth:{value:null},priorOffset:{value:new T.Vector2()}
  }
  const vertexShader=`
    varying vec2 coord;
    void main(){coord=uv;gl_Position=vec4(position.xy,0.,1.);}
  `
  const common=`
    varying vec2 coord;
    uniform sampler2D depth;
    uniform vec2 pixel;
    uniform vec4 lens;
    float distanceAt(vec2 uv){
      return lens.w/(2.*texture2D(depth,uv).r-1.+lens.z);
    }
    vec3 point(vec2 uv){
      return vec3((2.*uv-1.)*lens.xy,-1.)*distanceAt(uv);
    }
  `
  function pass(fragment){
    return new T.ShaderMaterial({uniforms,vertexShader,fragmentShader:common+fragment,depthTest:false,depthWrite:false})
  }
  const accumulate=pass(`
    uniform sampler2D image,history,priorDepth;
    uniform vec2 priorOffset;
    uniform mat4 reproject;
    uniform float phase,weight,snow,wetness;
    float metresPerPixel(vec3 p){return -2.*lens.y*pixel.y*p.z;}
    ${contactShade(samples)}
    void main(){
      vec3 p=point(coord);
      vec4 fresh=contactLight(p,texture2D(image,coord).rgb);
      gl_FragColor=fresh;
      vec4 clip=reproject*vec4(p,1.);
      if(weight==0.||clip.w<=0.||any(greaterThan(abs(clip.xy),clip.ww)))return;
      vec2 uv=.5+.5*clip.xy/clip.w;
      vec4 old=texture2D(history,uv);
      // The resolved colour lives at pixel centres. Previous depth,
      // like the river's reflection, lives on the shifted raster.
      float z=.5+.5*clip.z/clip.w;
      float previous=texture2D(priorDepth,uv+priorOffset*pixel).r;
      float tolerance=max(2.e-7,.012*(1.-z));
      float mismatch=smoothstep(tolerance,tolerance*4.,abs(previous-z));
      // Reject stale detail where moving objects or the camera expose
      // new surfaces. Only colours still present locally can survive.
      vec3 a=textureOffset(image,coord,ivec2(1,0)).rgb;
      vec3 b=textureOffset(image,coord,ivec2(-1,0)).rgb;
      vec3 c=textureOffset(image,coord,ivec2(0,1)).rgb;
      vec3 d=textureOffset(image,coord,ivec2(0,-1)).rgb;
      vec3 lo=min(fresh.rgb,min(min(a,b),min(c,d)));
      vec3 hi=max(fresh.rgb,max(max(a,b),max(c,d)));
      // Clip along the colour vector. Independent RGB clamps leave
      // false colours when glazing moves across a bright stone reveal.
      vec3 centre=.5*(lo+hi),extent=.5*(hi-lo)+.001;
      vec3 delta=old.rgb-centre;
      vec3 outside=abs(delta)/extent;
      float excess=max(outside.r,max(outside.g,outside.b));
      old=vec4(centre+delta/max(1.,excess),clamp(old.a,fresh.a-.25,fresh.a+.25));
      float motion=length((uv-coord)/pixel);
      float keep=weight*(1.-.28*smoothstep(.25,4.,motion)-.22*smoothstep(4.,42.,motion));
      float pivot=length(reproject[3].xyw);
      float edge=smoothstep(.02,.10,length(hi-lo));
      float coverage=edge*(1.-smoothstep(.0001,.008,pivot));
      keep*=1.-mismatch*(1.-.75*coverage);
      // A stale sample on a newly revealed surface can be in range
      // for one channel. Discard its weight before reusing contact shade.
      float reject=smoothstep(1.2,3.,excess);
      keep*=1.-reject*smoothstep(.02,.15,length(delta));
      // Fast bright streaks and flakes change independently of depth.
      float flash=max(0.,fresh.g-max(max(a.g,b.g),max(c.g,d.g)));
      keep*=1.-.85*max(snow,wetness)*smoothstep(.035,.18,flash);
      gl_FragColor=mix(fresh,old,keep);
    }
  `)
  const composite=pass(`
    ${vision}
    uniform sampler2D resolved;
    uniform float cloud;
    void main(){
      ivec2 centre=ivec2(gl_FragCoord.xy);
      vec4 sampleHere=texelFetch(resolved,centre,0);
      vec3 c=sampleHere.rgb;
      float z=distanceAt(coord);
      if(z<420.){
        // Keep the contact edge sharp where a thin shelf meets the wall.
        float sum=2.*sampleHere.a,weight=2.;
        float scale=1./(.008+4.*pixel.y*lens.y*z);
        ivec2 edge=textureSize(resolved,0)-1;
        for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){
          if(i==0&&j==0)continue;
          ivec2 tap=clamp(centre+ivec2(i,j),ivec2(0),edge);
          float d=lens.w/(2.*texelFetch(depth,tap,0).r-1.+lens.z);
          float dz=(d-z)*scale;
          float w=1./(1.+dz*dz);
          sum+=texelFetch(resolved,tap,0).a*w;
          weight+=w;
        }
        c*=1.-sum/weight;
      }
      // Average the jittered cloud samples only within the sky.
      if(z>20000. && cloud>.2 && cloud<.55){
        vec3 sum=c;
        float weight=1.;
        for(int j=-1;j<=1;j+=2)for(int i=-1;i<=1;i+=2){
          vec2 uv=coord+vec2(i,j)*pixel;
          if(distanceAt(uv)>20000.){
            sum+=texture2D(resolved,uv).rgb;
            weight+=1.;
          }
        }
        c=sum/weight;
      }
      gl_FragColor=vec4(eyeResponse(c),1.);
      #include <colorspace_fragment>
    }
  `)
  const quad=new T.Mesh(new T.PlaneGeometry(2,2),accumulate)
  quad.frustumCulled=false
  const screen=new T.OrthographicCamera()
  return {
    reset(){
      frame=0
    },
    draw(scene,camera){
      const {width,height}=renderer.domElement
      const resized=colour.width!==width||colour.height!==height
      if(resized)previousDepth.dispose()
      if(resized||Math.abs(cloud.value-lastCloud)>.08||Math.abs(dusk.value-lastDusk)>.08)this.reset()
      lastCloud=cloud.value
      lastDusk=dusk.value
      colour.setSize(width,height)
      previous.setSize(width,height)
      current.setSize(width,height)
      uniforms.pixel.value.set(1/width,1/height)
      const m=camera.projectionMatrix.elements
      uniforms.lens.value.set(1/m[0],1/m[5],m[10],m[14])
      // Jitter only the colour pass. Reprojection and controls use the
      // original pixel centres, even when changing the field of view.
      const [x,y]=pixelOffsets[frame%pixelOffsets.length],left=m[8],top=m[9]
      const [px,py]=pixelOffsets[(frame+pixelOffsets.length-1)%pixelOffsets.length]
      uniforms.priorOffset.value.set((x-px)/8,(y-py)/8)
      m[8]=x/(4*width)
      m[9]=y/(4*height)
      renderer.setRenderTarget(colour)
      try{
        renderer.render(scene,camera)
      }finally{
        m[8]=left
        m[9]=top
      }
      uniforms.reproject.value.multiplyMatrices(lastView,camera.matrixWorld)
      lastView.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse)
      uniforms.phase.value=frame*.618034%1
      uniforms.weight.value=Math.min(.84,frame/(frame+1))
      uniforms.history.value=previous.texture
      uniforms.priorDepth.value=frame?previousDepth:colour.depthTexture
      quad.material=accumulate
      renderer.setRenderTarget(current)
      renderer.render(quad,screen)
      uniforms.resolved.value=current.texture
      eye.draw(renderer,current.texture,colour.depthTexture)
      quad.material=composite
      renderer.setRenderTarget(null)
      renderer.render(quad,screen)
      ;[previous,current]=[current,previous]
      ;[previousDepth,colour.depthTexture]=[colour.depthTexture,previousDepth]
      uniforms.depth.value=colour.depthTexture
      frame++
    },
    dispose(){
      this.reset()
      colour.dispose()
      previousDepth.dispose()
      previous.dispose()
      current.dispose()
      quad.geometry.dispose()
      accumulate.dispose()
      composite.dispose()
    }
  }
}
