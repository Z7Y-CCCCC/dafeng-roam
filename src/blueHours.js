// Original, time-driven park details. No video, remote font or cropped map.
// Centres are site-local. The plumes are water droplets, not opaque cylinders.
import {T,sim,material,mats,canvas,box,beam,post,oval,ring,face,plane,quad,PI,TAU,seeded,nightPaint,clamp,shade} from './siteKit.js';
import {breeze} from './nature.js';
export function marshSeason(i){
 if(!mats.parkSedge)return;
 const c=[[1.18,1.18,1.06],[1,1,1],[1.49,.894,.598],[1.29,.836,.601]][i];
 for(let id of ['parkCattail','parkSedge','parkBloom'])mats[id].color.setRGB(...c);
 // Faded seed heads replace the swathes of late-spring flowers in winter.
 const bloom=mats.parkBloom;
 bloom.userData.summerMap??=bloom.map;
 bloom.map=i===3?mats.parkSedge.map:bloom.userData.summerMap
}
export function marshPaint(){
 if(mats.parkSedge)return;
 const r=seeded(25538);
 for(let variety=0;variety<3;variety++){
  const mat=material(['parkSedge','parkBloom','parkCattail'][variety],canvas(512,384,(g,w,h)=>{
   const stalk=(x,y,l,b,t,c)=>{
    g.beginPath();g.moveTo(x-t,h);g.quadraticCurveTo(x+l*.33,h-b*.89,x+l,y);
    g.quadraticCurveTo(x+l*.45,h-b*.79,x+t,h);g.closePath();g.fillStyle=c;g.fill()
   };
   for(let j=0;j<356;j++){
    let x=40+r()*432,b=(.155+r()*.537)*(1.23-Math.abs(x-256)*.00168)*h;
    const dx=(r()-.5)*108+(x-256)*.196,y=h-b;
    const c=['#516835','#687c36','#898534','#738d49','#b6ad61','#91aa58','#566b27','#a5b455'][~~(r()*8)];
    stalk(x,y,dx,b,2.8+r()*4.1,c)
   }
   if(variety===1){
    for(let i=0;i<141;i++){
     let x=26+r()*459,y=h*(.196+r()*.673)+Math.abs(x-256)*.184;
     g.strokeStyle='#587530';g.lineWidth=2.1;g.beginPath();g.moveTo(x-9,383);g.lineTo(x,y);g.stroke();
     let a=r()*6.28,f=2+r()*5;
     g.fillStyle=['#f9edd1','#fff7ea','#e97969','#ea992c','#f7ce63'][~~(r()*5)];
     for(let k=0;k<7;k++){let u=a+k*.897;g.beginPath();g.ellipse(x+Math.cos(u)*f,y+Math.sin(u)*f,f*.83,f*.52,u,0,TAU);g.fill()}
     g.fillStyle='#c47716';g.beginPath();g.arc(x,y,f*.636,0,TAU);g.fill()
    }
   }else if(variety===2){
    for(let j=0;j<21;j++){
     const x=32+r()*432,y=24+r()*130,dx=(x-256)*.283+(r()-.5)*32;
     g.beginPath();g.moveTo(x,389);g.quadraticCurveTo(x+dx*.1,177,x+dx,y);g.strokeStyle='#82813d';g.lineWidth=2.4;g.stroke();
     for(let n=0;n<68;n++){
      let u=r(),v=(r()-.5)*21*(1-u*.79);
      g.beginPath();g.ellipse(x+dx+v+u*dx*.18,y-u*39,2.6,4.1,-.7,0,TAU);g.fillStyle=r()>.3?'#e2ce94b7':'#c4a776af';g.fill()
     }
    }
   }
  }),{shadow:false,side:T.DoubleSide,alphaTest:.39,wrap:false});
  mat.onBeforeCompile=s=>{
   s.uniforms.dfBreeze=breeze;s.uniforms.marshBloom={value:variety===1?1:0};
   s.vertexShader='uniform float dfBreeze;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n transformed.x+=uv.y*uv.y*(.113*sin(position.x*.622+dfBreeze*1.47+position.z*.313)+.045*sin(position.z+dfBreeze*.723));');
   s.fragmentShader=s.fragmentShader.replace('#include <normal_fragment_begin>','#include <normal_fragment_begin>\n normal = normalize((viewMatrix*vec4(.12,.93,.25,0.)).xyz);')
  };
  mat.customProgramCacheKey=()=> 'riparian-plants'
 }
 marshSeason(sim.season??1);
 material('pondPetal',null,{side:T.DoubleSide,shadow:false});
 material('pondLeaf',canvas(256,256,(g,w,h)=>{
  // Radial veins on the cupped pads. The mesh's UV centre sits at
  // the stalk, so the vein lines stay put as the breeze moves the rim.
  const R=seeded(43552),bg=g.createRadialGradient(128,128,0,128,128,134);
  bg.addColorStop(0,'#ccd6a1');bg.addColorStop(.28,'#a7b99d');bg.addColorStop(.81,'#e9edc7');bg.addColorStop(.985,'#fffde2');
  g.fillStyle=bg;g.fillRect(0,0,w,h);
  g.translate(128,128);
  for(let i=0;i<21;i++){
   g.rotate(TAU/21);let dx=R()*12-6;
   g.beginPath();g.moveTo(0,0);g.quadraticCurveTo(dx,61,0,126);g.lineWidth=2.02;g.strokeStyle='#fffde0dc';g.stroke();
   for(let n=0;n<6;n++){
    const y=32+n*14;
    g.beginPath();g.moveTo(dx*.49,y);g.lineTo(14*(n%2?-1:1),y+11);g.lineWidth=.92;g.strokeStyle='#677e6563';g.stroke()
   }
  }
 }),{shadow:false,side:T.DoubleSide,wrap:false});
 const leaf=mats.pondLeaf;
 leaf.customProgramCacheKey=()=> 'wetland-pad-1';
 leaf.onBeforeCompile=s=>{
  s.uniforms.padTick=breeze;
  s.vertexShader='uniform float padTick;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n transformed.y+=.013*sin(position.x*2.1+position.z*1.68+padTick*.896);')
 };
 const id=material('petalShadow',canvas(144,144,(g,w,h)=>{
  let grad=g.createRadialGradient(72,72,1,72,72,72);
  grad.addColorStop(0,'#14201eb3');grad.addColorStop(.43,'#0a201a73');grad.addColorStop(1,'#12251700');g.fillStyle=grad;g.fillRect(0,0,w,h)
 }),{wrap:false,transparent:true,depthWrite:false,shadow:false,flat:true});id.userData.receive=false
}
export function sedge(x,z,sz,type=0,y=-.049,spin=0,c='#fff'){
 for(let n=0;n<2;n++)face(x,y+sz*.468,z,sz*1.84,sz,c,['parkSedge','parkBloom','parkCattail'][type],spin+n*1.519)
}
export function lotusBatch(k,x,z,rx,rz,count=113,Y=.018,test=()=>true){
 const r=seeded(8351+x*562+z*238),shadeGreen=['#6e985d','#95ab63','#94b273','#638f54','#82a570','#8fac58'];
 const g=k.detail(x,z,1.02,160+Math.max(rx,rz),18,()=>{
  for(let j=0;j<count;j++){
   let a=r()*TAU,d=Math.sqrt(r()),X=x+Math.cos(a)*d*rx,Z=z+Math.sin(a)*d*rz;
   if(!test(X,Z))continue;
   let R=.187+r()*.319,y=Y+.011+r()*.084+(j%4===0?.086:0);
   const A=r()*TAU,clr=shadeGreen[~~(r()*shadeGreen.length)];
   plane(X,Y+.004,Z,R*2.7,R*2.612,'#fff','petalShadow');
   const P=(ang,f)=>[X+Math.sin(ang)*R*f,y+.051*f+.023*Math.sin(ang*3)*f+.061*Math.cos(ang+A)*f,Z+Math.cos(ang)*R*f*.867];
   for(let u=0;u<10;u++){
    const a=A+u*.614,b=a+.614;
    quad([P(0,0),P(a,1),P(b,1)],shade(clr,1.06+.154*Math.cos(a*2.)),'pondLeaf',[.5,.5,.5+.5*Math.sin(a),.5+.5*Math.cos(a),.5+.5*Math.sin(b),.5+.5*Math.cos(b)],[0,1,0])
   }
   if(j%7!==0)continue;
   let h=.249+r()*.515;
   post(X,Z,Y,h,.008,'#637b31','fine',4);
   for(let j=0;j<12;j++){
    let a=j*2.4,b=j<6?.135:.079,t=j<6?.126:.178;
    const q=(u,v,H)=>[X+Math.sin(a)*u+Math.cos(a)*v,Y+h+H,Z+Math.cos(a)*u-Math.sin(a)*v];
    quad([q(.001,0,0),q(b*.67,-.051,.051),q(b,0,t),q(b*.67,.051,.051)],['#ce4577','#ffc2d7','#fffbeb','#ffacc1'],'pondPetal')
   }
   oval(X,Y+h+.077,Z,.042,.042,'#fbc654','pondPetal',6)
  }
 });
 // Do not leave summer flowers on the lake through a winter view.
 k.tick(()=>{for(let m of g.children)m.visible=sim.season!==3&&sim.season!==2})
}
export function fountain(k,root,x,z,len,H,rotation=0,Y=.064,curtain=false){
 const r=seeded(88419+len),pos=[],data=[],groups=curtain?25:13,
 count=curtain?162:105;
 for(let i=0;i<groups;i++){
  const f=i/(groups-1)-.5,d=len*f,v=curtain?-.18*len*Math.cos(f*PI):len*.143*Math.cos(f*PI*1.76);
  const x0=x+d*Math.cos(rotation)-v*Math.sin(rotation),z0=z+d*Math.sin(rotation)+v*Math.cos(rotation);
  post(x0,z0,Y-.064,.101,.244,'#546363','fine',8);
  oval(x0,Y+.044,z0,.259,.259,'#809393','fine',12);
  ring(x0,Y+.021,z0,.74,.78,.714,.757,'#b7dbcf','base',0,TAU,18);
  for(let n=0;n<count;n++){
   const a=r()*TAU,t=r(),spray=r()*.89+.11,slant=curtain?.12+.4*Math.abs(f):.19;
   const dx=H*(Math.sin(a)*.057*spray+slant*Math.sin(f*PI)*.62),dz=H*(Math.cos(a)*spray*.058-.066);
   pos.push(x0,Y+.031,z0);data.push(t,dx*Math.cos(rotation)-dz*Math.sin(rotation),dz*Math.cos(rotation)+dx*Math.sin(rotation),f)
  }
 }
 const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.setAttribute('spray',new T.Float32BufferAttribute(data,4));
 // A central jet is a continuous parabolic sheet. The second pass of
 // windblown droplets breaks up its silhouette at the crest and waterline.
 const line=[],weights=[],ids=[];
 for(let i=0;i<groups;i++){
  const slot=i*count*3,n=i/(groups-1)-.5;
  for(let band=0;band<2;band++){
   const u=(band?1:-1)*.18,a=(line.length/3);
   for(let j=0;j<=21;j++)for(let e of [-1,1]){
    line.push(pos[slot],pos[slot+1],pos[slot+2]);
    weights.push(j/21,n,e,u);
    if(e===1&&j>0){let b=a+j*2;ids.push(b-2,b-1,b,b,b-1,b+1)}
   }
  }
 }
 const uniforms={clock:{value:0},phase:{value:0},height:{value:H},screen:{value:670},curtain:{value:curtain?1:0}};
 const material=new T.ShaderMaterial({uniforms,depthWrite:false,transparent:true,blending:T.NormalBlending,
  vertexShader:`
    uniform float clock,phase,height,screen,curtain;
    attribute vec4 spray;
    varying float opacity;
    varying vec3 dye;
    void main(){
     float age=fract(spray.x+clock*(.536+.055*cos(spray.w*19.)));
     float t=clock*.967, p=spray.w*8.;
     float act= .405+.24*(sin(t+p)*.5+.5)+.265*(.5+.5*cos(p*2.82-t*2.425));
     act+=.2*exp(-p*p*1.23);
     vec3 q=position+vec3(spray.y,0.,spray.z)*age*(.35+.65*age);
     q.y+=4.*age*(1.-age)*height*act;
     q.x+=sin(spray.x*156.+t)*.124*age+.43*age*age*sin(t*.36);
     vec4 P=modelViewMatrix*vec4(q,1.);
     gl_Position=projectionMatrix*P;
     gl_PointSize=clamp(screen*(.108+.163*age+.108*curtain)/max(1.,-P.z),1.16,12.);
     opacity=(.88-.274*age)*(.8+.2*sin(153.*spray.x))*(1.-smoothstep(153.,213.,-P.z));
     vec3 hue=vec3(.61,.59,.62)+vec3(.38,.39,.36)*cos(t*.47+p*.218+vec3(.2,2.55,4.55));
     dye=mix(mix(vec3(.298,.58,.63),vec3(.837,.971,1.),.26+.69*spray.x),hue,smoothstep(.0,1.98,phase));
    opacity*=.85+.22*age;
    }`,
  fragmentShader:`varying float opacity; varying vec3 dye;
   void main(){float d=distance(gl_PointCoord,vec2(.5));
    if(d>.5)discard;
    gl_FragColor=vec4(dye,(1.-smoothstep(.04,.5,d))*opacity);
    #include <colorspace_fragment>
   }`});
 const sg=new T.BufferGeometry();sg.setAttribute('position',new T.Float32BufferAttribute(line,3));sg.setAttribute('ribbon',new T.Float32BufferAttribute(weights,4));sg.setIndex(ids);
 const broad=new T.Mesh(sg,new T.ShaderMaterial({uniforms:{...uniforms,turn:{value:rotation}},transparent:true,depthWrite:false,side:T.DoubleSide,
 vertexShader:`
  uniform float clock,height,phase,curtain,turn;
  varying vec3 colour;
  varying vec3 noiseUV;
  attribute vec4 ribbon;
  void main(){
   float a=ribbon.x,n=ribbon.y,p=n*8.,t=clock*.967;
   float strength=.405+.24*(sin(t+p)*.5+.5)+.265*(.5+.5*cos(p*2.82-t*2.425))+.2*exp(-p*p*1.23);
   float h=height*strength*4.*a*(1.-a);
   float f=height*a*(.35+.65*a),L=sin(n*3.14159)*mix(.163,.31,curtain);
   float w=(.045+.083*a+.089*curtain)*ribbon.z;
   vec3 q=position+vec3(f*(L*cos(turn)+.066*sin(turn))+w,h,f*(L*sin(turn)-.066*cos(turn))+w*sign(ribbon.w));
   q.x+=.09*sin(t+23.*n)*a*a+.175*sin(n*45.+a*4.+t)*a;
   noiseUV=vec3(a,n,ribbon.z);
   vec3 hue=vec3(.58)+vec3(.419)*cos(t*.73+p*.52+vec3(.2,2.3,4.8));
   colour=mix(vec3(.77,.946,1.),hue,smoothstep(.18,1.93,phase));
   gl_Position=projectionMatrix*modelViewMatrix*vec4(q,1.);
  }`,fragmentShader:`
  uniform float clock;
  varying vec3 colour;
  varying vec3 noiseUV;
  void main(){
   float pulse=sin(noiseUV.x*75.+noiseUV.y*15.-clock*21.);
   gl_FragColor=vec4(colour,(.66+.125*pulse)*(.98-.44*noiseUV.x)*(1.-.76*abs(noiseUV.z)));
   #include <colorspace_fragment>
  }`}));
 broad.frustumCulled=false;root.add(broad);broad.renderOrder=2;
 let points=new T.Points(geo,material);points.name='舞动水柱';points.frustumCulled=false;points.renderOrder=2;root.add(points);
 k.tick((t,p)=>{
  const dist=(p.x-x)**2+(p.z-z)**2;broad.visible=points.visible=dist<220*220&&sim.season!==3;
  if(!points.visible)return;
  uniforms.clock.value=t;uniforms.phase.value=sim.phase;uniforms.screen.value=Math.min(1432,window.innerHeight*(devicePixelRatio||1))
 });
 (k.s.sprays??=[]).push([x,z,Math.max(17,len)])
}
// Egrets glide just above the water. Folded secondary feathers and a darker
// trailing edge make them readable even at dusk. One draw call for the flock.
export function flock(k,root,x,z,rx,rz,n=5,y=3){
 const r=seeded(17+rx),g=new T.BufferGeometry(),vertices=new Float32Array(n*3*3*12),colors=[],speeds=[];
 for(let i=0;i<n;i++){
  speeds.push([.059+r()*.041,r()*TAU,1+r()*.54,r()*4]);
  for(let j=0;j<12;j++)for(let q=0;q<3;q++)colors.push(...(j<8?(j%2?[.88,.92,.89]:[1,1,.94]):j===11?[.76,.47,.14]:j===10?[.22,.29,.26]:[.91,.97,.98]))
 }
 const a=new T.BufferAttribute(vertices,3);a.setUsage(T.DynamicDrawUsage);g.setAttribute('position',a);g.setAttribute('color',new T.Float32BufferAttribute(colors,3));
 const mesh=new T.Mesh(g,new T.MeshLambertMaterial({side:T.DoubleSide,vertexColors:true}));mesh.material.flatShading=true;mesh.name='白鹭';mesh.frustumCulled=false;root.add(mesh);
 k.tick((t,q)=>{
  mesh.visible=!sim.night&&Math.hypot(q.x-x,q.z-z)<216+rx;if(!mesh.visible)return;
  let off=0;
  for(let i=0;i<n;i++){
   const [v,b,h,d]=speeds[i],th=t*v+b,A=x+rx*Math.cos(th)*(.71+d*.069),B=z+rz*Math.sin(th),alt=y+d*.347+.69*Math.cos(t*.471+b)+.19*Math.sin(4*t+b),yaw=Math.atan2(-rx*Math.sin(th),rz*Math.cos(th)),c=Math.cos(yaw),s=Math.sin(yaw);
   const set=(u,Y,w)=>{vertices[off++]=A+h*(u*c+w*s);vertices[off++]=alt+Y*h;vertices[off++]=B+h*(w*c-u*s)};
   const face=(a,b,c)=>{set(...a);set(...b);set(...c)};
   let amp=clamp(.3+.77*Math.sin(t*.81+i),.048,.98),f=amp*Math.cos(t*7.728+b),w=f*.25+.073;
   for(let e of [-1,1]){
    const p=[e*.041,0,.157],u=[.391*e,w,.084],m=[.443*e,w,-.165],v=[.84*e,f*.62-.069,-.145],o=[e*.68,f*.57-.063,-.278],bq=[.018*e,.02,-.236];
    face(p,u,bq);face(u,m,bq);face(m,u,v);face(v,o,m)
   }
   face([-.09,0,0],[.09,0,0],[0,.035,-.386]);face([-.078,0,-.1],[.082,0,-.099],[0,.113,.433]);
   face([-.045,.018,-.08],[.051,.016,-.101],[.009,-.02,-.531]);face([-.026,.101,.363],[.025,.101,.363],[0,.091,.586])
  }
  a.needsUpdate=true
 })
}
