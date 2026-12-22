// Shared, single-pass distance field for the glass. A reflected sightline
// hits an illustrative secondary elevation (not an extra object in the map).
// No live cube-map, readback, screenshot or network texture is required.
import {T,canvas,texture,skyTexture} from './gfx.js';
import {seeded,TAU} from './layout.js';

let environment;
function reflectionAtlas(){
 if(environment)return environment;
 const r=seeded(712357);
 const layer=canvas(2048,384,(g,w,h)=>{
  const rect=(x,y,W,H,c)=>{g.fillStyle=c;g.fillRect(x,y,W,H)};
  const oval=(x,y,W,H,c)=>{
   g.fillStyle=c;g.beginPath();g.ellipse(x,y,W,H,0,0,TAU);g.fill()
  };
  // Height 0 on the glass projects to scanline 340. The last rows are
  // shaded pavement; transparent texels show the game's actual skydome.
  for(let pass=0;pass<2;pass++){
   let x=-120;
   while(x<w){
    const D=62+~~(r()*118),N=2+~~(r()*(pass?4:7)),level=17+~~(r()*8),y=340-level*N;
    const c=(pass?['#767972','#646869','#a6a29a','#a3a096']:['#818e99','#939ca5','#959da1'])[~~(r()*(pass?4:3))];
    const end=~~(D*(.09+r()*.135));
    rect(x,y,D,N*level,c);rect(x,y,end,N*level,'#303c474c');
    rect(x-2,y-3,D+4,3,'#5d6165');rect(x+end,y-2,D-end,2,'#e2e1db9c');
    if(r()<.36)rect(x+D*.32,y-11,D*.24,10,'#7c8588');
    for(let f=0;f<N;f++){
     const fy=y+f*level;
     rect(x+end,fy,D-end,1.14,'#e2ded5a1');
     for(let k=x+end+5;k<x+D-9;k+=14){
      rect(k,fy+4,9,level*.48,'#354752');
      rect(k+5,fy+4,4,level*.43,r()<.67?'#586978':'#969e9c')
     }
    }
    x+=D+24+~~(r()*(pass?220:98))
   }
  }
  for(let v=0;v<2;v++)for(let x=-22;x<w+20;x+=36+r()*87){
   const H=55+r()*78,N=x+17*r();
   rect(N,340-H,2.4,H,'#424945');
   for(let a of [-1,1]){
    g.strokeStyle='#414844';g.lineWidth=1.8;g.beginPath();g.moveTo(N+1,340-.45*H);
    g.lineTo(N+19*a,340-.83*H);g.stroke()
   }
   for(let j=0;j<23;j++){
    const t=r()*TAU,dist=Math.sqrt(r())*H*.305;
    const X=N+dist*Math.cos(t),Y=338-H+dist*Math.sin(t);
    const palette=v?['#273935','#314843','#374c40','#374740','#4a5846']:['#415552','#4f6155','#62705c'];
    const c=palette[~~(r()*palette.length)];
    oval(X,Y,5+r()*11,7+r()*11,c);
    for(let b=0;b<13;b++)oval(X-13+r()*26,Y-17+r()*31,1+r()*3,1+r()*3,c)
   }
  }
  for(let i=0;i<6;i++){
   const x=i*w/6;
   rect(x,232,1.54,108,'#4d5b60');rect(x,231,19,1.54,'#4d5b60');
   rect(x+13,231,11,3,'#3d5156')
  }
  rect(0,337,w,5,'#585e5c');rect(0,342,w,42,'#697273');
  rect(0,351,w,9,'#525f63')
 });
 environment=texture(layer,true);environment.wrapT=T.ClampToEdgeWrapping;environment.anisotropy=2;
 return environment
}
// vMapUv is the unmirrored atlas UV. Keep diffuse transoms diffusely lit:
// only the dark panes, not their enamelled frames, should mirror the sky.
export function glassPass(s,point,tod,kind='bay'){
 s.uniforms.dfBehind={value:reflectionAtlas()};s.uniforms.dfBank={value:skyTexture};
 s.fragmentShader='uniform sampler2D dfBehind,dfBank;\n'+s.fragmentShader;
 const store=kind==='shop',city=kind==='city',lobby=kind==='lobby';
 const mask=store?
  'vec2 tap=fract(vMapUv*vec2(4.,14.)); float glint=step(.078,tap.y)*(1.-step(.666,tap.y))*step(.026,tap.x)*(1.-step(.974,tap.x))*(1.-smoothstep(.36,.78,max(acyl.r,acyl.g)));':
  city?
   'float glint=smoothstep(.003,.028,acyl.b-acyl.r*.88)*(1.-smoothstep(.26,.48,acyl.r))*smoothstep(.006,.024,acyl.g);':
   'float glint=(1.-smoothstep(.205,.5,acyl.r))*smoothstep(.006,.026,acyl.g);';
 return `
    {
     vec3 acyl=sampledDiffuseColor.rgb;
     ${mask}
     vec3 panePos=${point};
     vec3 fromEye=panePos-cameraPosition;
     float dsq=dot(fromEye,fromEye);
     glint*=1.-smoothstep(44100.,129600.,dsq);
     if(glint>.015&&${tod}<.90){
      vec3 worldN=inverseTransformDirection(normal,viewMatrix);
      vec3 incident=normalize(fromEye);
      vec3 ray=reflect(incident,worldN);
      float faceOn=clamp(abs(dot(incident,worldN)),.005,1.);
      float slope=1.-faceOn;
      vec2 tangent=vec2(-worldN.z,worldN.x);
      float offset=dot(panePos.xz,worldN.xz);
      float D=(19.+4.*sin(.22*offset))/max(.17,faceOn);
      vec3 hit=panePos+ray*D;
      vec2 sideUv=vec2(dot(hit.xz,tangent)/187.+.0067*offset,(44.+hit.y*10.)/384.);
      vec4 buildings=texture2D(dfBehind,sideUv);
      vec2 skyUv=vec2(atan(ray.x,-ray.z)/6.2831853+.226,.597+.806*asin(clamp(ray.y,0.,.9999))/3.141593);
      vec3 sceneSky=texture2D(dfBank,skyUv).rgb;
      float horizonGlow=exp(-max(0.,ray.y)*5.2);
      vec3 horizonCol=mix(vec3(.75,.84,.93),vec3(1.06,.63,.35),min(1.,${tod}*2.2));
      sceneSky=mix(horizonCol,sceneSky,.86*smoothstep(.01,.34,ray.y));
      sceneSky=mix(sceneSky,sceneSky*vec3(1.24,.72,.44)+vec3(.14,.06,.02)*horizonGlow,min(1.,${tod}*2.3));
      vec3 reflected=mix(sceneSky,mix(buildings.rgb,vec3(.145,.195,.225),.16),buildings.a);
      float stepF=${lobby?'.22':store?'.21':city?'.24':'.23'}+.46*slope*slope;
      vec3 filtered=outgoingLight*vec3(.64,.70,.76)+reflected*vec3(.88,.96,1.03)*stepF;
      outgoingLight=mix(outgoingLight,filtered,glint);
     }
    }`
}

