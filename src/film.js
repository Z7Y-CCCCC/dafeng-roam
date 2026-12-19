// Image-space contact shadows, highlight diffusion and a mild print curve.
// Depth is the logarithmic depth used by the 3D scene; the camera never needs
// a second opaque-geometry pass for normals. Off at the low rendering preset.
import * as T from 'three';
const vertex=`
varying vec2 st;
void main(){st=position.xy*.5+.5;gl_Position=vec4(position.xy,0.,1.);}
`;
const reconstruct=`
uniform sampler2D zTex;
uniform vec2 pixel;
uniform float farLog;
uniform vec2 viewScale;
float depthAt(vec2 p){return exp2(texture2D(zTex,p).x*farLog)-1.;}
vec3 pointAt(vec2 p,float z){return vec3((p*2.-1.)*viewScale*z,-z);}
vec3 surfaceNormal(vec2 uv, vec3 p){
 vec2 X=vec2(pixel.x,0.),Y=vec2(0.,pixel.y);
 vec3 r=pointAt(uv+X,depthAt(uv+X))-p,l=p-pointAt(uv-X,depthAt(uv-X));
 vec3 t=pointAt(uv+Y,depthAt(uv+Y))-p,b=p-pointAt(uv-Y,depthAt(uv-Y));
 vec3 n=cross(abs(r.z)<abs(l.z)?r:l,abs(t.z)<abs(b.z)?t:b);
 return n*inversesqrt(max(dot(n,n),1.e-16));
}
`;
const shadows=`
varying vec2 st;
uniform sampler2D beauty;
uniform float quality;
`+reconstruct+`
void main(){
 // Snap to a physical sample to avoid staircasing at the edge of a book.
 vec2 uv=(floor(st/pixel)+.5)*pixel;
 float z=depthAt(uv),occ=0.;
 if(z>.07&&z<143.){
  vec3 pos=pointAt(uv,z);vec3 n=surfaceNormal(uv,pos);
  float r=.41+.097*sqrt(z)+.023*z;
  float radius=clamp(.48*r/(z*viewScale.y*pixel.y),4.,68.);
  float id=fract(52.982*sin(.431+dot(floor(gl_FragCoord.xy),vec2(.06711056,.00583715))));
  float a=6.283185*id;
  vec2 ray=vec2(cos(a),sin(a));
  mat2 stepper=mat2(-.737369,.67549,-.67549,-.737369);
  float total=0.;
  int count=quality>1.5?20:12;
  for(int i=0;i<20;++i){
   if(i>=count)break;
   float f=(float(i)+.53+.26*id)/float(count);
   vec2 jump=ray*min(radius,radius*(f*.54+f*f*.46)+1.5);
   vec2 su=uv+floor(jump+.5)*pixel;
   vec3 to=pointAt(su,depthAt(su))-pos;
   float d2=dot(to,to);
   float influence=1.-smoothstep(.02,1.,d2/(r*r));
   float response=max(0.,(dot(n,to)-.0017-.00028*z)*inversesqrt(max(1.e-7,d2))-.078);
   float weight=1.-f*.36;
   occ+=influence*response*weight;total+=weight;
   ray=stepper*ray;
  }
  occ=clamp((occ/max(.1,total))*2.21,0.,.71)*(1.-smoothstep(62.,141.,z));
 }
 gl_FragColor=vec4(occ,z,0.,1.);
}`;
const bloom=`
varying vec2 st;
uniform sampler2D beauty;
uniform vec2 pixel;
void main(){
 vec2 d=pixel*1.1;
 vec3 col=(texture2D(beauty,st+d).rgb+texture2D(beauty,st-d).rgb+
 texture2D(beauty,st+vec2(d.x,-d.y)).rgb+texture2D(beauty,st+vec2(-d.x,d.y)).rgb)*.25;
 float hot=max(col.r,max(col.g,col.b));
 gl_FragColor=vec4(min(col,vec3(3.))*smoothstep(.64,1.21,hot),1.);
}`;
const finish=`
varying vec2 st;
uniform sampler2D beauty;
uniform sampler2D shadows;
uniform sampler2D glow;
uniform vec2 occPixel;
uniform float phase;
uniform float quality;
`+reconstruct+`
vec3 shoulder(vec3 x){
 vec3 t=max(x-.603,vec3(0.));return min(x,vec3(.603))+.397*(1.-exp(-t/.397));
}
vec3 halo(vec2 uv){
 vec3 v=textureLod(glow,uv,1.6).rgb*.32+textureLod(glow,uv,2.95).rgb*.44+textureLod(glow,uv,4.4).rgb*.24;
 return v;
}
void main(){
 vec3 col=texture2D(beauty,st).rgb;
 float z=depthAt(st);
 float twilight=smoothstep(.5,1.,phase),night=smoothstep(1.5,2.,phase);
 // Aerial perspective is what keeps a real street from reading like a row
 // of cut-out meshes.  Add a restrained depth veil only after the beauty
 // pass, so near façades keep their texture and far blocks settle into the
 // same humid coastal air as the sky.
 float aerial=1.-exp(-max(z,0.)*.00118);
 vec3 air=night>0.5?vec3(.105,.15,.23):twilight>0.5?vec3(.91,.69,.57):vec3(.69,.79,.86);
 col=mix(col,air,aerial*(night>0.5?.11:.075));
 float value=0.,weight=.0001;
 if(z<143.){
  vec2 coord=st/occPixel-.5,base=floor(coord),offset=coord-base;
  for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){
   vec2 d=vec2(float(x),float(y));
   vec2 tap=texture2D(shadows,(base+d+.5)*occPixel).rg;
   vec2 delta=d-offset;
   float w=exp2(-.96*dot(delta,delta)-abs(z-tap.y)/(.023+z*.0135));
   value+=tap.x*w;weight+=w;
  }
 }
 float contact=clamp(value/weight,0.,.74);
 col*=1.-contact*vec3(1.08,1.023,.9);
 // Small reflected light in deep shadows. Never use black outlines.
 vec3 haze=halo(st);
 col+=haze*mix(.042,.088,twilight)*(1.+.49*night);
 float y=dot(col,vec3(.214,.715,.071));
 float shade=1.-smoothstep(.04,.53,y);
 // Restrained density in the shadows; a warm shoulder with a cool black
 // point. A luminance-dependent toe keeps winter shade and night readable.
 float leaf=max(0.,col.g-max(col.r,col.b));
 // Keep the daylight palette just below game-like saturation; real coastal
 // concrete and foliage carry a little grey atmospheric veil even in summer.
 float sat=mix(.884,.926,twilight)-.109*smoothstep(.018,.132,leaf);
 col=mix(vec3(y),col,sat);
 vec3 toe=mix(vec3(.0028,.0054,.0086),vec3(.001,.002,.004),night);
 float contrast=mix(.148,.066,night);
 col=col*(1.+contrast*(2.*smoothstep(.019,.495,y)-1.))+toe*shade;
 col+=vec3(.009,.004,0.)*(1.-shade);
 col*=mix(vec3(1.015,1.009,.996),vec3(1.,1.004,1.025),night);
 col=max(vec3(.001),col);
 // Neutral toe at night, gentle roll-off on bright summer stone.
 col=shoulder(col);
 // Resolve a very small unsharp pass after the film curve.  It restores
 // window mullions, grout and foliage texture lost to the half-resolution
 // contact-shadow buffers without turning the image into an outlined render.
 vec3 blur=(texture2D(beauty,st+vec2(pixel.x,0.)).rgb+texture2D(beauty,st-vec2(pixel.x,0.)).rgb+
            texture2D(beauty,st+vec2(0.,pixel.y)).rgb+texture2D(beauty,st-vec2(0.,pixel.y)).rgb)*.25;
 col+=clamp(col-blur,vec3(-.045),vec3(.045))*.14;
 vec2 v=st*2.-1.;float roll=dot(v,v);
 col*=1.-.087*roll*roll/(1.+.43*roll);
 // The very fine triangular grain is stationary, including on a paused view.
 float n=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
 col+=(n-.5)*.0031*mix(.19,1.,min(1.,y*3.));
 gl_FragColor=vec4(col,1.);
 #include <colorspace_fragment>
}`;
function fullScreen(frag,u){
 const geom=new T.BufferGeometry();geom.setAttribute('position',new T.Float32BufferAttribute([-1,-1,0,3,-1,0,-1,3,0],3));
 const mat=new T.ShaderMaterial({uniforms:u,vertexShader:vertex,fragmentShader:frag,depthWrite:false,depthTest:false,toneMapped:false});
 const mesh=new T.Mesh(geom,mat);mesh.frustumCulled=false;return mesh
}
export function newFilm(renderer,cam,sim){
 const gl=renderer.getContext();
 if(!renderer.capabilities.isWebGL2||!gl.getExtension('EXT_color_buffer_float')||!gl.getExtension('OES_texture_float_linear'))return null;
 const screenCam=new T.OrthographicCamera(-1,1,1,-1,0,1);
 const uniforms={
  beauty:{value:null},zTex:{value:null},shadows:{value:null},glow:{value:null},viewScale:{value:new T.Vector2()},
  pixel:{value:new T.Vector2()},occPixel:{value:new T.Vector2()},farLog:{value:Math.log2(cam.far+1)},quality:{value:2},phase:{value:0}
 };
 let main,ao,lights;
 const aoNode=fullScreen(shadows,uniforms),glowNode=fullScreen(bloom,uniforms),finishNode=fullScreen(finish,uniforms);
 const size=new T.Vector2();let old='';
 function resize(w,h,quality){
  const key=w+'-'+h+'-'+quality;if(old===key)return;
  old=key;
  if(main){main.dispose();ao.dispose();lights.dispose()}
  const aw=Math.ceil(w/2),ah=Math.ceil(h/2);
  // The beauty pass keeps four hardware coverage samples for thin railings
  // and grass. A resolved floating point target preserves the warm windows.
  const samples=Math.min(4,renderer.capabilities.maxSamples);
  main=new T.WebGLRenderTarget(w,h,{type:T.HalfFloatType,depthBuffer:true,format:T.RGBAFormat,samples,
   depthTexture:new T.DepthTexture(w,h,T.UnsignedIntType),minFilter:T.LinearFilter,magFilter:T.LinearFilter,generateMipmaps:false});
  main.texture.name='film/beauty';main.depthTexture.name='film/logDepth';
  ao=new T.WebGLRenderTarget(aw,ah,{type:T.HalfFloatType,format:T.RGFormat,depthBuffer:false,minFilter:T.NearestFilter,magFilter:T.NearestFilter});
  lights=new T.WebGLRenderTarget(Math.max(1,Math.floor(w/4)),Math.max(1,Math.floor(h/4)),{type:T.HalfFloatType,format:T.RGBAFormat,depthBuffer:false,generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter,magFilter:T.LinearFilter});
  uniforms.pixel.value.set(1/w,1/h);uniforms.occPixel.value.set(1/aw,1/ah);
  uniforms.beauty.value=main.texture;uniforms.zTex.value=main.depthTexture;
  uniforms.shadows.value=ao.texture;uniforms.glow.value=lights.texture
 }
 return (scene,quality)=>{
  renderer.getDrawingBufferSize(size);resize(size.x,size.y,quality);
  uniforms.farLog.value=Math.log2(cam.far+1);
  uniforms.viewScale.value.set(1/cam.projectionMatrix.elements[0],1/cam.projectionMatrix.elements[5]);
  uniforms.phase.value=sim.phase;uniforms.quality.value=quality;
  renderer.setRenderTarget(main);renderer.render(scene,cam);
  sim.lastDraw={...renderer.info.render};
  renderer.setRenderTarget(ao);renderer.render(aoNode,screenCam);
  renderer.setRenderTarget(lights);renderer.render(glowNode,screenCam);
  renderer.setRenderTarget(null);renderer.render(finishNode,screenCam)
 }
}
