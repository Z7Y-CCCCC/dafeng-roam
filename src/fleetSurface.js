// The CC0 fleet has baked albedo/normal atlases. Repaint body panels rather
// than tinting the glass, tyres and light housings. The city sky and time of
// day are shared with gfx; this does not require rendering more cameras.
import {T,canvas,texture,sim,skyTexture} from './gfx.js';
import {F} from './urbanPaint.js';
import {sideTrim} from './fleetTrim.js';
const allTrim=new Map(),materials=new Map(),tech=new Map();
const rearHeight=[.872,.912,1.111],brakeHalf=[.64,.659,.649],rearWidth=[.38,.397,.407];
function plate(g,id,y){
 g.save();g.translate(0,y);g.scale(1,-1);
 g.lineWidth=.006;
 const block=(x,y,w,h,r,c)=>{g.fillStyle=c;g.beginPath();g.roundRect(x,y,w,h,r);g.fill()};
 block(-.241,-.078,.482,.161,.012,'#202831');block(-.228,-.069,.456,.141,.011,id===1?'#86dcaf':'#21538e');
 g.strokeStyle=id===1?'#314542':'#e7eff7';g.lineWidth=.004;g.beginPath();g.roundRect(-.222,-.063,.444,.128,.008);g.stroke();
 g.scale(.001,.001);g.fillStyle=id===1?'#223f39':'#f3f9f7';g.font='700 85px '+F;
 g.textAlign='center';g.textBaseline='middle';
 // Deliberately not a real licence: text is the name of the tour.
 g.fillText(['苏J·大丰','苏J·花海','苏J·漫游'][id],0,1,389);
 for(let s of [-1,1])for(let t of [-1,1]){
  g.fillStyle='#b1c3c8';g.beginPath();g.arc(s*203,t*47,5,0,Math.PI*2);g.fill()
 }
 g.restore()
}
function lens(g,id,s,mode){
 g.save();g.scale(s,1);
 const x=brakeHalf[id],y=rearHeight[id],w=rearWidth[id];
 g.translate(x,y);
 const poly=(points,color,edge=null,weight=.006)=>{
  g.fillStyle=color;g.beginPath();points.forEach(([x,y],j)=>j?g.lineTo(x,y):g.moveTo(x,y));g.closePath();g.fill();
  if(edge){g.lineWidth=weight;g.strokeStyle=edge;g.stroke()}
 };
 const line=(path,color,r)=>{
  g.strokeStyle=color;g.lineWidth=r;g.beginPath();path.forEach(([x,y],j)=>j?g.lineTo(x,y):g.moveTo(x,y));g.stroke()
 };
 const u=w*.5;
 if(!mode){
  const lens=g.createLinearGradient(0,-.069,0,.065);
  lens.addColorStop(0,'#481921');lens.addColorStop(.44,'#9d1720');lens.addColorStop(1,'#64111e');
  poly([[-u,-.006],[-u+.018,.047],[u-.016,.068],[u,.039],[u-.019,-.053],[-u+.068,-.046]],lens,'#341922');
  for(let j=0;j<17;j++){
   let t=j*.016;line([[-u+.088+t,-.039],[-u+.092+t,.021]],'#c43637',.003)
  }
  line([[-u+.013,.03],[u-.024,.052],[u-.049,-.027],[-u+.21,-.024]],'#ff5950',.0125);
  line([[-u+.037,.019],[u-.046,.039]],'#f88d76',.0044);
  line([[-u+.031,.002],[-u+.16,.009]],'#c5b6aa',.021);
  line([[-u+.029,.008],[-u+.16,.015]],'#f3dbb4',.0065);
  line([[-u+.07,-.035],[u-.024,-.044]],'#724042',.004)
 }else if(mode===1){
  g.shadowColor='#ff0f03';g.shadowBlur=9;
  line([[-u+.016,.029],[u-.022,.051],[u-.045,-.029],[-u+.21,-.026]],'#ff1d0d',.031);
  line([[-u+.014,.034],[u-.026,.055],[u-.048,-.024]],'#ffbea1',.009);
  for(let j=0;j<12;j++){
   g.fillStyle='#ff4527';g.fillRect(-u+.169+j*.015,-.017,.011,.037)
  }
 }else if(mode>2){
  if(s===(mode===3?-1:1)){
   g.shadowColor='#ffa218';g.shadowBlur=11;
   line([[u-.193,.008],[u-.037,.018],[u-.04,-.006]],'#ff9f08',.041);
   line([[u-.188,.014],[u-.042,.022]],'#ffefad',.014)
  }
 }else{
  g.shadowColor='#fffdf1';g.shadowBlur=8;
  line([[-u+.032,.002],[-u+.162,.01]],'#fffde7',.024);
  for(let j=0;j<8;j++){g.fillStyle='#fff';g.fillRect(-u+.035+j*.016,-.01,.008,.026)}
 }
 g.restore()
}
export function fleetTrim(id,mode=0){
 const key=id+':'+mode;
 if(allTrim.has(key))return allTrim.get(key);
 const c=canvas(1024,1024,g=>{
  g.translate(512,1024);g.scale(512,-512);g.lineCap='round';g.lineJoin='round';
  for(let s of [-1,1])lens(g,id,s,mode);
  if(mode){
   if(mode===1){g.fillStyle='#ff4630';g.fillRect(-.188,[1.187,1.373,1.513][id],.376,.016)}
   return
  }
  const y=rearHeight[id],badgeY=y+.004;
  g.strokeStyle='#3d3e3f';g.lineWidth=.009;g.beginPath();g.moveTo(-.405,y+.017);g.lineTo(0,y+.023);g.lineTo(.405,y+.017);g.stroke();
  g.strokeStyle='#acaeac';g.lineWidth=.004;g.stroke();
  g.fillStyle='#1a2733';g.beginPath();g.ellipse(0,badgeY,.05,.035,0,0,Math.PI*2);g.fill();
  g.strokeStyle='#ccd1d1';g.lineWidth=.005;g.stroke();
  g.beginPath();g.moveTo(-.033,badgeY-.001);g.lineTo(-.014,badgeY+.019);g.lineTo(.002,badgeY-.01);g.lineTo(.023,badgeY+.015);g.lineTo(.037,badgeY);g.stroke();
  // Keep each 16 cm plate inside a single panel. A common Y placed its
  // lower half on the bumper return, folding the digits under the hatch.
  const back=[.548,.56,.865][id];
  plate(g,id,back);plate(g,id,1.831);
  for(const s of [-1,1]){
   g.save();g.scale(s,1);g.fillStyle='#411f2e';g.fillRect(.596,.409,.182,.035);
   g.fillStyle='#bd302e';g.fillRect(.604,.417,.166,.021);g.restore()
  }
  if(id){
   const Y=id===2?1.226:1.139;
   g.strokeStyle='#22282d';g.lineWidth=.012;g.beginPath();g.moveTo(-.148,Y);g.lineTo(.162,Y+.061);g.lineTo(.413,Y+.077);g.stroke();
   g.lineWidth=.019;g.beginPath();g.moveTo(.015,Y+.053);g.lineTo(.498,Y+.078);g.stroke();
   g.fillStyle='#191f25';g.beginPath();g.arc(-.148,Y,.024,0,Math.PI*2);g.fill();
  }
 });
 const map=texture(c,false);map.name='Dafeng · coachwork '+key;allTrim.set(key,map);return map
}
function loadMap(asset,key){
 const id=asset.name+'.'+key;
 if(!tech.has(id)){
  const m=new T.TextureLoader().load('data:image/jpeg;base64,'+asset[key]);m.flipY=false;m.name=id;m.anisotropy=4;
  if(key==='albedo')m.colorSpace=T.SRGBColorSpace;
  tech.set(id,m)
 }
 return tech.get(id)
}
const input=`
 varying vec3 vAuto;
 varying vec3 vLacquer;
 varying float carSide;
 #ifdef HORIZON_CARS
 varying vec3 vBaked;
 #endif
`;
const shade=`
 vec3 baseCar=diffuseColor.rgb;
 #ifdef HORIZON_CARS
 baseCar=pow(max(vBaked,vec3(.001)),vec3(2.2));
 #endif
 vec3 sampleCar=sqrt(max(baseCar,vec3(.000001)));
 float paintLight=dot(sampleCar,vec3(.22,.68,.10));
 float blue=sampleCar.b-max(sampleCar.r,sampleCar.g);
 float green=sampleCar.g-max(sampleCar.r,sampleCar.b);
 float neutral=max(sampleCar.r,max(sampleCar.g,sampleCar.b))-min(sampleCar.r,min(sampleCar.g,sampleCar.b));
 vec3 loc=vec3(abs(vAuto.x),vAuto.y,vAuto.z);
 vec2 nearHub=vec2(loc.y-carFit.x,loc.z+(loc.z<0.?carFit.y:-carFit.z));
 float tyre=step(.602,loc.x)*(1.-smoothstep(carFit.x+.008,carFit.x+.03,length(nearHub)));
 float colour,ref;
 if(fleetId<.5){
   colour=smoothstep(.391,.575,paintLight)*(1.-smoothstep(.115,.22,neutral));ref=.718;
 }else if(fleetId<1.5){
   colour=smoothstep(.019,.079,green)*smoothstep(.081,.204,sampleCar.g);ref=.296;
 }else{
   colour=smoothstep(.017,.063,blue)*smoothstep(.076,.16,sampleCar.b);ref=.127;
 }
 colour*=1.-tyre;
 float panel=smoothstep(.7,1.2,loc.y)*(1.-smoothstep(carFit.w-.22,carFit.w-.09,loc.y));
 float pane=panel*(1.-smoothstep(.045,.117,neutral))*(1.-smoothstep(.53,.691,paintLight))*(1.-colour);
 vec3 fresh=vLacquer*clamp(pow(max(.04,paintLight/ref),1.47),.163,1.58);
 vec3 paint=mix(baseCar,fresh,colour);
 float lightLens=0.,headLens=0.;
 #ifndef HORIZON_CARS
 float sideGain=smoothstep(.38,.715,carSide)*smoothstep(.537,.722,loc.x)*(1.-tyre);
 if(sideGain>.005&&loc.y<1.61&&abs(loc.z)<1.94){
   vec4 seam=texture2D(uSide,vec2(.5+vAuto.z/5.12,loc.y/2.56));
   paint=mix(paint,seam.rgb,seam.a*sideGain);
   pane*=1.-sideGain*smoothstep(.805,.996,seam.a);
   pane=max(pane,(1.-smoothstep(.65,.979,seam.a))*step(.291,seam.a)*smoothstep(.979,1.114,loc.y)*sideGain);
   colour*=1.-seam.a*sideGain*.637;
 }
 if(abs(loc.z)>shellLength*.5-.49){
   // Project small details onto the actual curved metal rather than floating
   // rectangles above the rear hatch. No extra draw call per parked car.
   float endMask=smoothstep(shellLength*.5-.49,shellLength*.5-.286,abs(loc.z));
   bool back=loc.z>0.;
   float vy=back?loc.y:loc.y-frontTag+1.831;
   if((back&&vy<1.633)||(!back&&vy>1.691&&vy<1.957)){
     vec4 decal=texture2D(uFinish,vec2(.5+(back?.5:-.5)*vAuto.x,vy*.5));
     paint=mix(paint,decal.rgb,decal.a*endMask);
     if(back) lightLens=endMask*decal.a*smoothstep(.034,.134,decal.r-decal.g)*smoothstep(.56,.7,loc.y);
   }
   if(!back&&loc.y>.419&&loc.y<1.118){
    vec4 face=texture2D(uSide,vec2(.5+vAuto.x/5.12,(1.374+loc.y)/2.56));
    float k=face.a*smoothstep(shellLength*.5-.48,shellLength*.5-.029,-loc.z);
    paint=mix(paint,face.rgb,k);
    float head=posHead.y;
    headLens=(1.-smoothstep(.066,.102,abs(loc.y-head)))*smoothstep(.33,.461,loc.x)*
     (1.-smoothstep(.771,.878,loc.x))*smoothstep(.31,.835,max(face.g*k,paintLight*(1.-k)))*endMask;
    headLens+=step(1.5,fleetId)*step(.685,loc.x)*step(loc.y,.621)*smoothstep(.415,.797,face.g)*k;
   }
 }
 #endif
 paint=mix(paint,vec3(.014,.026,.038)+baseCar*.405,pane);
 diffuseColor.rgb=paint;
`;
const varnish=`
 vec3 toEye=normalize(vViewPosition);
 vec3 Rcar=inverseTransformDirection(reflect(-toEye,normal),viewMatrix);
 float fcar=pow(clamp(1.-abs(dot(normal,toEye)),0.,1.),3.6);
 float baseH=.074+.058*sin(Rcar.x*12.7+Rcar.z*21.3)+.072*sin(Rcar.z*11.);
 float skyline=baseH+.047*sign(sin(Rcar.x*71.+Rcar.z*34.));
 float openSky=smoothstep(skyline-.018,skyline+.025,Rcar.y);
 vec3 envColor=vec3(.62,.754,.887);
 #ifndef HORIZON_CARS
 vec2 skyAt=vec2(atan(Rcar.x,-Rcar.z)/6.2831853+.226,.597+.806*max(asin(clamp(Rcar.y,-1.,1.))/3.1415926,0.));
 envColor=mix(envColor,texture2D(citySky,skyAt,1.2).rgb,.69);
 #endif
 envColor=mix(envColor,mix(vec3(1.,.558,.306),vec3(.483,.441,.626),smoothstep(.01,.63,Rcar.y)),.83*lateDay);
 envColor=mix(envColor,vec3(.116,.161,.262),darkCity);
 vec3 under=mix(vec3(.089,.113,.119),vec3(.056,.078,.064),smoothstep(-.13,.051,Rcar.y));
 under*=1.-darkCity*.635;
 float ribbon=.061*(1.-smoothstep(.011,.049,abs(skyline-Rcar.y-.028)));
 vec3 reflectCar=mix(under,envColor,openSky)+vec3(ribbon,ribbon*.938,ribbon*.841)*(1.-darkCity);
 float coat=(.046+.236*fcar)*(.154+.877*colour)+pane*(.144+.399*fcar);
 coat=max(0.,coat)*(1.-.931*tyre);
 vec3 sunCar=normalize(mix(vec3(.735,.52,.46),vec3(-.91,.39,.27),lateDay));
 float glint=pow(max(0.,dot(Rcar,sunCar)),122.)*(1.-darkCity)*(.32*colour+.71*pane);
 outgoingLight=outgoingLight*(1.-coat*.56)+reflectCar*coat+vec3(1.,.897,.71)*glint;
 outgoingLight+=lightLens*vec3(.365,.011,.002)*(1.+.82*running*(darkCity+lateDay));
 outgoingLight+=vec3(.906,.938,1.)*headLens*running*(1.77*darkCity+.72*lateDay+.056);
 #include <opaque_fragment>
`;
export function coachwork(a,id,color,far=false){
 const key=id+' '+color+' '+far;
 if(materials.has(key))return materials.get(key);
 const opts=far?{}:{map:loadMap(a,'albedo'),normalMap:loadMap(a,'normal'),normalScale:new T.Vector2(.491,.491),metalness:.102,roughness:.371};
 const m=far?new T.MeshLambertMaterial(opts):new T.MeshStandardMaterial(opts);
 m.name=(far?'distant ':'')+a.name+' · paint '+(color||'parked');
 if(far)m.defines={...m.defines,HORIZON_CARS:1};
 m.customProgramCacheKey=()=>far?'car-paint-horizon-2':'car-paint-body-2';
 m.onBeforeCompile=s=>{
  const uniforms=sim.sky.material.uniforms;
  Object.assign(s.uniforms,{
   fleetId:{value:id},running:{value:color?1:0},baseFinish:{value:new T.Color(color||'#ffffff')},
   shellLength:{value:a.size[2]},frontTag:{value:[.481,.511,.621][id]},
   carFit:{value:new T.Vector4(a.radius,-a.axles[0][2],a.axles[1][2],a.size[1])},
   posHead:{value:new T.Vector2(.63,[.697,.751,.892][id])},
   uFinish:{value:far?null:fleetTrim(id)},uSide:{value:far?null:sideTrim(id)},citySky:{value:skyTexture},lateDay:uniforms.gold,darkCity:uniforms.night
  });
  s.vertexShader=input+`
   uniform vec3 baseFinish;
   #ifdef HORIZON_CARS
   attribute vec3 baked;
   #endif
  `+s.vertexShader.replace('#include <color_vertex>',`
   #include <color_vertex>
   vAuto=position;
   carSide=abs(normal.x);
   vLacquer=baseFinish;
   #ifdef USE_INSTANCING_COLOR
    vLacquer=instanceColor.rgb;
   #endif
   #ifdef HORIZON_CARS
    vBaked=baked;
   #endif
  `);
  s.fragmentShader=input+`
   uniform float fleetId, running, shellLength, frontTag, lateDay, darkCity;
   uniform vec4 carFit;
   uniform vec2 posHead;
   uniform sampler2D uFinish;
   uniform sampler2D uSide;
   uniform sampler2D citySky;
  `+s.fragmentShader.replace('#include <color_fragment>',shade)
   .replace('#include <opaque_fragment>',varnish)
   .replace('#include <roughnessmap_fragment>',`
    #include <roughnessmap_fragment>
    roughnessFactor=mix(mix(.646,.306,colour),.182,pane);
    roughnessFactor=mix(roughnessFactor,.716,tyre);
   `)
 };
 materials.set(key,m);return m
}
export function wheelFinish(a){
 const key=a.name+' tyre';
 if(!materials.has(key)){
  const m=new T.MeshStandardMaterial({map:loadMap(a,'albedo'),normalMap:loadMap(a,'normal'),normalScale:new T.Vector2(.721,.721),metalness:.226,roughness:.497});
  m.name=key;materials.set(key,m)
 }
 return materials.get(key)
}
