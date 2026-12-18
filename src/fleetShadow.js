// Dynamic cars cannot cast into the city's deliberately stationary shadow
// cache. One world-space road receiver projects the sill, cabin and tyres in
// the same direction as the sun. No camera-facing / screen-space blob.
import {T,sim} from './gfx.js';
import {carRoadY,receiverY} from './fleetContact.js';
const shadows=new Map();
export function roadShadow(a,id){
 if(!shadows.has(id)){
  const lights=sim.sky.material.uniforms;
  const geometry=new T.PlaneGeometry(10.95,12.01);
  geometry.rotateX(-Math.PI/2);geometry.userData.sharedInTown=true;
  const material=new T.ShaderMaterial({
   name:'rolling shadow · '+id,transparent:true,depthWrite:false,
   uniforms:{
    lateDay:lights.gold,darkCity:lights.night,season:lights.season,
    deck:{value:new T.Vector4(.856,a.size[2]*.5-.126,a.size[1],[1.104,1.216,1.368][id])},
    axles:{value:new T.Vector3(a.axles[2][0],a.axles[0][2],a.axles[1][2])}
   },
   vertexShader:`
    #include <common>
    #include <logdepthbuf_pars_vertex>
    uniform float lateDay,darkCity;
    varying vec2 xy,ray;
    void main(){
     vec3 d=mix(vec3(-1.328,0.,-.8134),vec3(2.091,0.,-.653),lateDay);
     d=mix(d,vec3(.718,0.,1.044),darkCity);
     xy=position.xz;
     ray=vec2(dot(modelMatrix[0].xyz,d),dot(modelMatrix[2].xyz,d));
     gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
     #include <logdepthbuf_vertex>
     #ifdef USE_LOGDEPTHBUF
      // Road markings are separate meshes, up to 31 mm above the asphalt.
      // Keep the receiver on the actual tyre plane and bias depth only,
      // never the projected x/z footprint. Limit bias for ground-level
      // inspection so it cannot black out a foreground tyre or a kerb.
      float paintBias=.0318/max(.85,cameraPosition.y-modelMatrix[3].y);
      vFragDepth=1.+gl_Position.w*(1.-paintBias);
     #endif
    }`,
   fragmentShader:`
    #include <common>
    #include <logdepthbuf_pars_fragment>
    varying vec2 xy,ray;
    uniform float lateDay,darkCity,season;
    uniform vec4 deck;
    uniform vec3 axles;
    float boxD(vec2 p,vec2 halfExtent,float r){
     vec2 a=abs(p)-halfExtent+r;
     return length(max(a,0.))+min(max(a.x,a.y),0.)-r;
    }
    // Convex swept box distance. Compute the support planes of the moving
    // extrusion rather than sampling a string of offset ovals.
    float sweepD(vec2 p,vec2 size,vec2 delta,float roundness){
     vec2 q=p-delta*.5;
     vec2 v=abs(q)-size-abs(delta)*.5;
     vec2 n=normalize(vec2(delta.y,-delta.x));
     float tangent=abs(dot(q,n))-dot(abs(n),size);
     float d=max(max(v.x,v.y),tangent);
     float ends=min(boxD(p,size,roundness),boxD(p-delta,size,roundness));
     return min(ends,d+roundness*.226);
    }
    void main(){
     #include <logdepthbuf_fragment>
     float sx=deck.x,sz=deck.y;
     float base=boxD(xy,vec2(sx,sz),.31);
     float ao=.51*(1.-smoothstep(-.457,.464,base));
     float edge1=sweepD(xy-.133*ray,vec2(sx+.042,sz+.058),ray*.796,.262);
     float edge2=sweepD(xy-ray*.694-vec2(0.,.204),vec2(.712,deck.w),ray*(deck.z-.728),.244);
     float edge=min(edge1,edge2);
     float fade=.089+.045*lateDay+.118*step(2.5,season);
     float ink=(.405-.121*step(2.5,season))*(1.-.66*darkCity);
     float castLight=ink*(1.-smoothstep(-fade,fade,edge));
     float dz=min(abs(xy.y-axles.y),abs(xy.y-axles.z));
     float rubberGap=length(vec2((abs(xy.x)-axles.x)*1.51,dz));
     float rubber=.91*(1.-smoothstep(.082,.353,rubberGap));
     float alpha=1.-(1.-rubber)*(1.-castLight)*(1.-ao);
     if(alpha<.002)discard;
     gl_FragColor=vec4(.009,.014,.024,alpha);
     #include <colorspace_fragment>
    }`
  });
  shadows.set(id,[geometry,material])
 }
 const o=new T.Mesh(...shadows.get(id));o.renderOrder=2;o.position.y=receiverY-carRoadY;o.name='car · projected shadow';
 return o
}
