// Retail interiors. Use the footprints already registered by each venue;
// do not introduce extra walls, change floor heights or alter pathfinding.
// Shading is a baked contact field and a short, filtered approximation of
// reflections, not a copy of any photograph or a second scene render.
import {T,mats,canvas,material,nearbySolids} from './siteKit.js';
import {texture} from './gfx.js';

const fields=new Map(),radius=80;
const info={wy:{rise:5.31,bottom:.125,levels:4},ml:{rise:4.87,bottom:.127,levels:4},rt:{rise:6.35,bottom:.126,levels:1}};
export function storeDeck(k){
 const id=k.s.id,schema=info[id];if(!schema)return 'mallTile';
 if(fields.has(id))return fields.get(id).name;
 const name='retailDeck-'+id,n=schema.levels===1?1:2,size=768*n;
 const data=canvas(size,size,(g,w,h)=>{g.fillStyle='#fff';g.fillRect(0,0,w,h)});
 const oc=texture(data,false);oc.flipY=false;oc.anisotropy=1;oc.colorSpace=T.NoColorSpace;
 fields.set(id,{name,data,oc,n,...schema});
 const m=material(name,mats.mallTile.map,{shadow:false});
 m.customProgramCacheKey=()=> 'retail-finish-3-'+id;
 m.onBeforeCompile=s=>{
  s.uniforms.roomStamp={value:oc};
  s.vertexShader='varying vec3 rL,rE,rN;\n'+s.vertexShader.replace('#include <project_vertex>',`#include <project_vertex>
   rL=transformed;rN=normal;
   vec3 C=cameraPosition-modelMatrix[3].xyz;
   rE=vec3(dot(C,modelMatrix[0].xyz),C.y,dot(C,modelMatrix[2].xyz));
   vMapUv=rL.xz*.138889;
  `);
  s.fragmentShader=`
   varying vec3 rL,rE,rN;
   uniform sampler2D roomStamp;
   float roomLight(vec2 a,vec2 b){
    vec2 s=max(abs(a)-b,0.);return length(s);
   }
  `+s.fragmentShader.replace('#include <opaque_fragment>',`
   {
    vec2 local=rL.xz;
    if(rN.y<-.8){
     // A slab's soffit is a matte recessed ceiling. It used to display
     // reflections of an infinite glowing lattice on every underside.
     vec2 q=mod(local+vec2(1.053,1.72),vec2(5.34,4.29))-vec2(2.67,2.145);
     float b=length(q);
     float rim=fwidth(b)*.61+.007;
     float panel=1.-smoothstep(.084-rim,.084+rim,b);
     float light=1.-smoothstep(.058-rim,.058+rim,b);
     vec2 gr=abs(mod(local+vec2(.11,.29),vec2(11.38,8.61))-vec2(5.69,4.305));
     float plate=1.-smoothstep(.0,.016,roomLight(gr,vec2(.523,.118)));
     float slat=.42+.3*smoothstep(.28,.7,fract(gr.y*42.));
     float bounced=dot(outgoingLight,vec3(.259,.61,.131));
     vec3 soffit=vec3(.663,.631,.588)*clamp(.676+bounced*.469,.66,1.);
     soffit*=1.-.083*min(1.,dot(q,q)*.113);
     soffit*=1.-plate*slat;
     outgoingLight=mix(soffit,vec3(.119,.099,.079),panel);
     outgoingLight+=vec3(1.6,1.33,.92)*light+vec3(.169,.139,.1)*exp(-b*4.);
    }else if(rN.y>.8){
     float f=clamp(floor((rL.y-${schema.bottom})/${schema.rise}+.501),0.,${schema.levels-1}.);
     vec2 page=vec2(mod(f,${n}.),floor(f/${n}.));
     vec2 uv=(local+vec2(80.,153.))/160.;
     vec2 rel=local-rE.xz;
     float eyeHeight=max(.15,rE.y-rL.y);
     vec2 slope=rel/eyeHeight;
     float farV=smoothstep(19.,65.,length(rel));
     float rim=1.-eyeHeight/max(eyeHeight,length(vec3(rel,eyeHeight)));
     float baseHeight=step(-1.,rL.y);
     float shadow=texture2D(roomStamp,(page+uv)/${n}.).r;
     shadow=mix(1.,shadow,baseHeight);
     vec2 mirrorUv=uv+slope/160.;
     vec3 trace=texture2D(roomStamp,(page+clamp(mirrorUv,vec2(.005),vec2(.995)))/${n}.,.87).rgb;
     float spread=texture2D(roomStamp,(page+clamp(uv+slope*.0094,vec2(.005),vec2(.995)))/${n}.,1.33).r;
     float mirror=(1.-.61*trace.r-.39*spread)*(.12+.215*rim)*(1.-.87*farV)*baseHeight;
     vec2 hit=local+slope*${id==='rt'?'5.427':(schema.rise-.339).toFixed(3)};
     vec2 q=mod(hit+vec2(1.053,1.72),vec2(5.34,4.29))-vec2(2.67,2.145);
     float footprint=clamp(length(fwidth(hit)),.01,1.);
     float spot=exp(-length(q)*(3.93-footprint))*.221;
     ${id==='rt'?`vec2 line=abs(mod(hit-vec2(.485,-30.021)+vec2(3.08,5.674),vec2(6.16,11.348))-vec2(3.08,5.674));
     spot=.191*exp(-roomLight(line,vec2(.146,4.19))*3.64);`:''}
     // Corridor bounce and a narrow reflected line from the installed
     // coves, not a grid pasted uniformly on every horizontal surface.
     float under=1.-smoothstep(0.,1.26,abs(rL.y-.126));
     vec3 ambientTone=${id==='rt'?'vec3(.291,.303,.316)':id==='ml'?'vec3(.323,.268,.229)':'vec3(.358,.321,.282)'};
     vec3 stone=outgoingLight*.586+ambientTone*diffuseColor.rgb;
     vec3 reflected=vec3(1.,.934,.819)*spot*(.37+.39*rim)*(1.-.946*farV);
     float edge=${id==='wy'?'max(abs(local.x)/18.,abs(local.y+72.)/18.)':id==='ml'?'max(abs(local.x)/10.,abs(local.y+67.)/16.5)':'4.'};
     float pool=(1.-smoothstep(.79,1.435,edge))*under;
     stone+=vec3(.073,.087,.095)*pool;
     vec3 contact=mix(vec3(.403,.421,.455),vec3(1.),pow(shadow,1.68));
     outgoingLight=stone*contact*(1.-mirror)+reflected*(.34+.66*shadow);
    }
   }
   #include <opaque_fragment>`)
 };
 return name
}
export function finishDeck(k){
 const s=k.s,field=fields.get(s.id);if(!field)return;
 const {n,data,oc,bottom,rise,levels}=field,unit=data.width/n,sc=unit/(radius*2),g=data.getContext('2d');
 for(let f=0;f<levels;f++){
  const y=bottom+rise*f,found=new Set();
  // Every static solid is indexed into one or more 9-metre cells. Probe a
  // small overlap to gather them once, then bring them back to venue space.
  for(let x=-79;x<=79;x+=7.94)for(let z=-150;z<=5;z+=7.94){
   let v=s.world(x,z);for(const a of nearbySolids(v.x,v.z,y,8))if(a.lo<y+.29&&a.hi>y+.12)found.add(a)
  }
  g.save();g.translate(f%n*unit,Math.floor(f/n)*unit);g.beginPath();g.rect(0,0,unit,unit);g.clip();
  g.scale(sc,sc);g.translate(80,153);
  const items=[];
  for(let a of found){
   const p=s.local(a.x,a.z),W=a.r?2*a.r:Math.abs(a.w*s.c)+Math.abs(a.d*s.s),D=a.r?2*a.r:Math.abs(a.d*s.c)+Math.abs(a.w*s.s);
   if(W>16&&D>16||W+D>195)continue;
   items.push([p.x,p.z,Math.max(.11,W),Math.max(.11,D)])
  }
  for(let [expand,alpha] of [[1.55,.06],[1.01,.077],[.689,.091],[.418,.133],[.245,.188],[.118,.24],[.017,.44]]){
   g.fillStyle='rgba(5,12,20,'+alpha+')';
   for(let [x,z,w,d] of items){
    let ex=expand*Math.min(1,Math.max(.324,(w+d)*.275));
    g.beginPath();g.roundRect(x-w*.5-ex,z-d*.5-ex,w+2*ex,d+2*ex,ex*.96);g.fill()
   }
  }
  g.restore()
 }
 oc.needsUpdate=true
}

