// The projection is on the sunward faces of the three different roof
// levels, in the same metres as longSides and front in fabric.js.
fn inChurch(q:vec3f)->bool{
  let transept=abs(q.x-10.5)<8.5;
  let nave=abs(q.z)<8.5;
  let height=select(select(14.17,25.75,abs(q.z)<30.),select(36.,40.34,transept&&nave),transept||nave);
  return q.y>=.02 && ((abs(q.x)<57.98 && abs(q.z)<37.95 && q.y<height) ||
    (q.x>=57.98 && q.x<75.6 && abs(q.z)<10.4 && q.y<26.));
}
// Three pairs of lights on each face of the raised crossing. Scatter
// their skylight over the ribs and bosses, fading down the four piers.
fn crossingLight(p:vec3f,n:vec3f)->vec3f{
  let a=abs(p.xz-vec2f(10.5,0.));
  if(p.y<24.||max(a.x,a.y)>8.5){return vec3f(0.);}
  let q=p-vec3f(10.5,37.6,0.);
  var sky=0.;
  for(var i=-1;i<=1;i++){
    let station=f32(i)*2.22;
    for(var j=-1;j<=1;j+=2){
      let face=f32(j)*8.15;
      let u=vec3f(station,0.,face)-q;
      let v=vec3f(face,0.,station)-q;
      sky+=(.32+.68*saturate(dot(normalize(u),n)))/(8.+dot(u,u));
      sky+=(.32+.68*saturate(dot(normalize(v),n)))/(8.+dot(v,v));
    }
  }
  return view.skyLight.rgb*vec3f(.74,.66,.58)*sky*smoothstep(24.,33.,p.y);
}
fn highWindow(q:vec3f,s:vec3f)->vec3f{
  let nave=abs(q.z)<8.5;
  let limit=select(30.,8.5,nave);
  let south=(limit-q.z)/max(.001,s.z);
  let east=(58.-q.x)/max(.001,s.x);
  let west=(-58.-q.x)/min(-.001,s.x);
  let end=min(east,west);
  let a=q+s*min(end,south);
  var uv=vec2f(0.);
  var radius=0.;
  if(end<south){
    if(end<0.){return vec3f(0.);}
    if(s.x>0.){
      uv=vec2f(abs(a.z)-select(13.75,24.5,abs(a.z)>19.),a.y-19.75);
    }else if(nave){
      uv=a.zy-vec2f(0.,28.84);
      radius=4.58;
    }else{
      uv=vec2f(abs(a.z)-24.5,a.y-21.38);
      radius=2.446;
    }
  }else{
    if(south<0.){return vec3f(0.);}
    if(a.x>2.&&a.x<19.){
      uv=q.xy+s.xy*((38.-q.z)/max(.001,s.z))-vec2f(10.5,28.84);
      radius=4.06;
    }else{
      let x=select(select(25.,37.,a.x>31.),50.5,a.x>43.);
      let bay=select(x,-52.+12.*floor((a.x+58.)/12.),a.x<2.);
      uv=vec2f(a.x-bay,a.y-select(20.,30.8,nave));
      if(nave){uv.x*=1.28;}
    }
  }
  return vec3f(uv,radius);
}
fn panelMask(window:vec3f,blur:f32)->f32{
  if(window.z>0.){
    return 1.-smoothstep(window.z-blur,window.z+blur,length(window.xy));
  }
  let x=abs(window.x);
  let edge=max(x-2.39,max(-3.42-window.y,length(vec2f(x+1.43,max(0.,window.y-.28)))-3.87));
  return 1.-smoothstep(-blur,blur,edge);
}
fn panelTint(w:vec3f)->vec3f{
  var t=w.xy;
  var ribs=1.;
  if(w.z>0.){
    let r=length(t);
    let angle=atan2(t.y,t.x+.00001);
    t=vec2f(angle*1.91,r);
    ribs=smoothstep(.02,.17,r*abs(sin(angle*6.)));
  }else{
    ribs=smoothstep(.024,.149,abs(abs(t.x)-.81));
  }
  let mosaic=sin(2.73*t.x+1.3*cos(t.y*2.46))*sin(t.y*1.97);
  let hue=mix(vec3f(.27,.52,1.21),vec3f(1.25,.19,.103),smoothstep(-.49,.34,mosaic));
  let lead=sin(8.31*t.x)*cos(6.16*t.y);
  let paint=mix(hue,vec3f(1.23,.871,.271),smoothstep(.12,.88,lead));
  return mix(vec3f(.866,.827,.738),paint,.76)*(.3+.7*ribs);
}
fn votive(q:vec3f,c:vec3f,n:vec3f)->vec3f{
  let ray=c-q;
  let r2=dot(ray,ray);
  let facing=.34+.66*saturate(dot(n,ray)*inverseSqrt(r2+.02));
  let t=view.size.w+c.x;
  return vec3f(1.,.452,.119)*facing*(1.+.04*sin(5.1*t)+.025*sin(8.7*t))/(1.+.52*r2);
}
fn filteredSun(q:vec3f,n:vec3f,s:vec3f)->vec3f{
  let w=highWindow(q,s);
  let beam=panelMask(w,.25)*saturate(dot(n,s));
  var light=vec3f(0.);
  if(beam>0.&&q.y<26.&&abs(q.z)<30.&&q.x<57.){
    light=panelTint(w)*beam*view.direct.rgb*.46*(1.-view.zenith.w);
  }
  let side=abs(q.z);
  let p=vec3f(q.xy,side);
  let normal=vec3f(n.xy,n.z*sign(q.z));
  if(side<12.){
    if(q.x>14.&&q.x<42.){
      light+=votive(p,vec3f(31.35,3.71,2.94),normal)*.58;
      light+=votive(p,vec3f(35.96,5.65,4.78),normal)*.85;
      light+=votive(p,vec3f(35.31,10.4,2.54),normal)*1.66;
      light+=votive(p,vec3f(27.75,3.92,4.36),normal)*.146;
    }
    if(q.x>57.){light+=votive(p,vec3f(69.,6.6,2.1),normal)*1.28;}
    if(q.x< -16.){light+=votive(p,vec3f(-34.,3.8,1.62),normal)*.404;}
  }
  if(side>25.&&q.x<57.){
    let x=select(select(25.,37.,q.x>31.),50.5,q.x>43.);
    let bay=select(x,-52.+12.*floor((q.x+58.)/12.),q.x<2.);
    if(abs(q.x-bay)<6.3){light+=votive(p,vec3f(bay,3.72,33.49),normal)*.89;}
  }
  return light;
}
// Integrate the two narrow wisps separately so the smoke doesn't
// disappear between samples taken across a long view of the crossing.
fn censerSmoke(o:vec3f,dir:vec3f,limit:f32,z:f32)->f32{
  let c=vec3f(27.75,3.89,z);
  let depth=clamp(dot(c.xz-o.xz,dir.xz)/max(dot(dir.xz,dir.xz),.001),0.,limit);
  let delta=o+dir*depth-c;
  if(length(delta.xz)>1.85||delta.y<-.96||delta.y>6.7){return 0.;}
  let time=view.size.w;
  var sum=0.;
  for(var j=-6;j<=6;j++){
    let along=depth+.127*f32(j);
    let rel=o+dir*along-c;
    let h=rel.y;
    if(h>.0&&along>0.&&along<limit){
      let phase=h*4.2-time*1.16+z;
      let curl=vec2f(sin(phase+.6*sin(2.1*h)),cos(1.47*phase))*(.019+.049*h);
      let centre=vec2f(-.075*h*h,.032*h*sin(time*.49+h))+curl;
      let r=length(rel.xz-centre);
      let width=.038+.099*h+.021*sin(phase);
      sum+=exp(-r*r/(width*width))*(1.-smoothstep(.05,5.12,h))*(.83+.17*sin(phase*1.46));
    }
  }
  return sum*.093;
}
fn chapelAir(p:vec3f,lit:vec3f)->vec3f{
  let o=view.eye.xyz;
  let ray=p-o;
  let d=max(.001,length(ray));
  let dir=ray/d;
  let s=view.sun.xyz;
  // Confine the haze to the cathedral, with a soft entrance at each gate.
  let portal=smoothstep(-.2,2.1,min(38.-abs(o.z),58.-abs(o.x)));
  let royal=smoothstep(-.2,2.,min(10.4-abs(o.z),o.x-55.));
  let inside=max(portal,royal);
  var sum=0.;
  var sun=0.;
  let span=min(d,112.);
  let steps=clamp(i32(span*.68),5,32);
  let stride=span/f32(steps);
  for(var i=0;i<steps;i++){
    let q=o+dir*((f32(i)+.5)*stride);
    if(!inChurch(q)){continue;}
    let height=smoothstep(.12,6.,q.y);
    let a=(q-vec3f(28.,6.,0.))*vec3f(.068,.127,.11);
    let altar=1./(1.+dot(a,a));
    let dust=(.28+.72*height+1.8*altar)*stride;
    sum+=dust;
    if(q.y<32.&&abs(q.z)<30.&&q.x<57.){
      let w=highWindow(q,s);
      let lit=panelMask(w,.94);
      sun+=dust*lit*(.58+.42*height);
    }
  }
  let residual=exp(-.0039*sum);
  let beam=sun*.0118*(1.-view.zenith.w)*(.68+1.24*pow(saturate(dot(dir,s)),4.));
  let haze=vec3f(.216,.205,.212)*(1.-.84*view.skyLight.w);
  var result=mix(haze,lit,residual)+view.direct.rgb*min(.31,beam);
  if(30.-o.x<d+4.&&o.x-26.<d+4.){
    let smoke=censerSmoke(o,dir,d,4.36)+censerSmoke(o,dir,d,-4.36);
    result=mix(result,vec3f(.53,.483,.397)*(1.-.61*view.skyLight.w),min(.39,smoke));
  }
  return mix(lit,result,inside);
}
