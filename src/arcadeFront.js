// The corresponding aerial and street views are indexed in research/civic/fieldnotes.md.
// The footprint is observational; store divisions, trim, number of floors and colour
// inside the block are interpretive. No sign or tenancy generated from a seed.
import {PI,TAU} from './layout.js';
import {quad,poly,ring,oval,strip,plane,box,beam,post,ao} from './gfx.js';
import {planar} from './streetLife.js';
import {sash,cooler} from './oldJunction.js';
import {starCourt as court,starPoints,arcadeWings} from './hongjiPlan.js';
import {gateKey,gateFacade} from './westGate2016.js';

const pale='#e4dcc8',mortar='#bbb2a2',charcoal='#393e3e',bone='#e7e1d2',bronze='#8a7765';
const belts=['#68564e','#84735d','#5f7071','#929283','#ac714e','#795858','#75716c','#53514d'];
const panes=[2,0,1,0,2,4,0,2,1,2,0,4];
const arcades=new Map([[2749,660],[2747,721],[2850,674],[2858,741]].map(([x,z],i)=>[x*1e4+z,i+1]));
export function arcadeRow(b){return arcades.get(b.x*1e4+b.z)||(b.x>=2656&&b.x<2702&&b.z>640&&b.z<747?gateKey(b):0)}
const section=(a,b)=>{
 const [x,z]=a,[X,Z]=b,angle=Math.atan2(z-Z,X-x);
 return {P:planar((X+x)*.5,(Z+z)*.5,angle),length:Math.hypot(X-x,Z-z),angle}
};
const edges=function*(poly){
 for(let i=0;i<poly.length;i++)yield [poly[i],poly[(i+1)%poly.length],i]
};
function wall(a,b,h,c,m='wall'){
 const [x,z]=a,[X,Z]=b,w=Math.hypot(X-x,Z-z);
 quad([[x,-.077,z],[X,-.077,Z],[X,h,Z],[x,h,z]],c,m,[0,0,w/3.92,0,w/3.92,h/3.92,0,h/3.92])
}
export function outlineShell(b){
 poly(b.outline,b.h,'#9c9385','solid');
 for(let [a,d]of edges(b.outline))wall(a,d,b.h,'#c8bfad','solid')
}
export function arcadePosts(){
 // Only the north arcades have detached supports. All other piers are
 // shallow engaged strips on the shared boundary.
 const A=arcadeWings[0];
 const list=[];
 for(let i=0;i<=A.frontCount;i++){
  const p=A.outline[i],q=A.outline[Math.max(0,i-1)],b=A.outline[Math.min(A.frontCount,i+1)];
  const dx=b[0]-q[0],dz=b[1]-q[1],l=Math.hypot(dx,dz),d=i===0||i===A.frontCount?1.96:1.59;
  list.push([p[0]-d*dz/l,p[1]+d*dx/l,i===0||i===A.frontCount])
 }
 return list
}
const columns=arcadePosts();
function bay(G,u,l,k,detail,shutter,awning){
 const w=l-.311,colour=belts[k%belts.length];
 if(!detail){
  G.B(u,.161,.084,l+.069,.239,.394,'#a7a296');
  G.B(u,3.47,.079,l+.027,.882,.261,colour,'solid',true);
  G.B(u,3.043,.247,l+.059,.085,.16,'#4f4e47');
  G.B(u,3.944,.135,l+.068,.115,.376,'#c5b8a6');
  // Blank fascia, solid roller or neutral glass. None implies a guessed bank,
  // fashion chain, restaurant, or hardware store.
  if(shutter)G.F(u,1.57,.072,w,2.817,k%3?'#a59c8c':'#849698','roofTin',0);
  else if(k%3===0)G.A('rmDisplay',0,u,1.61,.062,w,2.865);
  else G.A('rmGlass',panes[k%12],u,1.61,.063,w,2.861);
  for(let s of [-1,1])G.B(u+s*(l*.5-.094),2.08,.059,.22,4.115,.288,k%4===1?'#ae9c86':mortar,'solid');
  if(awning){
   const p=(s,h,v)=>G.P(u+s*(w*.5+.067),h,v);
   const tint=k%3===1?'#4a645e':k%3===0?'#8b4334':'#696860';
   quad([p(-1,2.813,1.066),p(1,2.813,1.066),p(1,3.216,.134),p(-1,3.216,.134)],tint,'two');
   G.B(u,2.777,1.048,w+.152,.157,.062,tint,'fine',true)
  }
  return
 }
 G.B(u,.248,.171,w,.057,.276,'#dfd6c4');
 if(shutter){
  for(let v=.369;v<2.969;v+=.103)G.F(u,v,.082,w,.014,'#625f56');
  G.B(u,.349,.115,w,.051,.064,'#4b5050');
  G.B(u,.438,.146,.221,.071,.057,'#a8a193')
 }else{
  const cw=Math.min(1.707,w*.44);
  for(let s of [-1,1]){
   G.B(u+s*cw*.5,1.638,.111,.054,2.817,.084,charcoal);
   G.B(u+s*.104,1.361,.189,.024,.486,.028,'#d1c8ab');
   for(let y of [1.16,1.562])G.B(u+s*.104,y,.143,.025,.028,.091,'#c1b999')
  }
  G.B(u,1.64,.097,.035,2.784,.048,'#414445');
  G.B(u,2.535,.099,w,.057,.046,'#4a514e')
 }
 for(let v of [3.109,3.809])G.B(u,v,.222,w,.026,.032,'#baa582');
 if(awning)for(let s of [-1,1]){
  const v=u+s*(w*.5-.152);
  G.L(v,2.075,.104,v,2.813,1.014,.018,'#66665e')
 }
}
function trim(G,l,h){
 G.B(0,h-.013,.033,l+.127,.337,.451,pale,'solid',true);
 G.B(0,h+.222,.073,l+.13,.137,.501,'#f7ead0','solid',true);
 G.B(0,h-.406,.06,l+.108,.071,.184,bronze);
 G.B(0,4.082,.146,l+.124,.177,.494,bone,'solid',true)
}
function pillar(x,z,end){
 const r=end?.389:.222;
 post(x,z,.033,4.093,r,'#bfab89','solid',10);
 post(x,z,.058,.443,r+.084,'#8a8378','solid',10);
 post(x,z,.533,.085,r+.059,'#d4cfb9','solid',10);
 post(x,z,3.643,.322,r+.059,pale,'solid',10);
 post(x,z,3.838,.13,r+.127,'#ccb89e','solid',10);
 ao(x,z,2.38,2.38,.068)
}
export function* arcadeStructure(b,detail){
 const A=b.arcade,{h,outline,frontCount}=A,north=A.key==='north';
 if(!detail){
  poly(outline,h-.014,'#989284','slate',5.7);
  if(north)for(const pt of columns)pillar(...pt)
 }
 for(let [a,d,i]of edges(outline)){
  const front=i<frontCount,last=i===0||i===frontCount-1;
  const {P:G,length:l,angle}=section(a,d),seed=(north?29:A.key==='east'?11:3)+i;
  if(!detail){
   wall(a,d,h,front?'#e3dac7':'#d7cebb');
   trim(G,l,h);
   // The continuous curved soffit and its strip of deeply shaded glass
   // turn with the tangent at each bay, all the way to the end returns.
   if(front){
    const v=north?1.944:.884;
    G.B(0,4.229,v*.46,l+.398,.268,v+.254,pale,'solid',true);
    G.B(0,4.182,v-.02,l+.409,.396,.15,north?'#af9472':'#ab957e','solid',true);
    G.B(0,4.02,v+.059,l+.373,.044,.059,'#f9d298','litDecor');
    G.B(0,4.43,v-.077,l+.447,.097,.241,'#e5dcca','solid',true);
    G.A('rmGlass',panes[seed%12],0,6.28,.039,l-.231,3.315);
    G.B(0,8.074,.24,l+.18,.304,.681,bronze,'solid',true);
    G.B(0,8.263,.22,l+.179,.134,.749,bone,'solid',true);
    if(north){
     for(let s of [-1,1])sash(G,(seed+(s===1?3:0))%8,s*l*.222,9.881,l*.36,1.955);
     G.B(0,11.38,.201,l+.214,.213,.553,'#b19d81','solid',true)
    }
    for(let s of [-1,1]){
     const u=s*(l*.5-.061);
     G.B(u,(h+4.35)/2,.156,.201,h-4.235,.414,last?'#ad8b61':'#decba8','solid');
     if(last)G.B(u,6.156,.349,.074,3.374,.111,'#977755')
    }
    for(let j=-1;j<=1;j++)G.B(j*l*.25,6.286,.107,.052,3.23,.113,'#7a7163')
   }
  }
  if(front)bay(G,0,l,seed,detail,seed%11===0||seed===8,seed%5===2&&!north);
  else{
   const count=Math.max(1,Math.round(l/4.65)),width=l/count;
   for(let j=0;j<count;j++){
    const t=width*(j+.5)-l*.5,k=i+j+seed;
    if(!detail){
     if(l>2.5)sash(G,k,t,6.137,Math.min(2.512,width*.675),1.968);
     if(h>11)sash(G,k+1,t,9.781,Math.min(2.5,width*.63),1.936)
    }else if(k%6===3)cooler(G,t+width*.273,4.948);
    if(l>2.74)bay(G,t,width,k,detail,k%3===0,k%7===1)
   }
  }
  if(detail){
   const [cx,,cz]=G.P(0,0,.246);
   plane(cx,.059,cz,l+.124,1.462,'#fff','lowAO',0,-angle);
   if(front){
    for(let u of [-1,1])G.B(u*l*.36,3.984,north?1.229:.603,.239,.039,.219,'#ffe4bc','litDecor',true);
    G.B(0,5.19,.12,l-.263,.045,.078,'#bba486');
    G.B(0,7.421,.13,l-.26,.051,.078,'#a89780')
   }
  }
  if(i%3===2)yield
 }
}
// Flanking straight ranges face the inner lanes. The aerial image shows
// these as shorter than the old coarse height classifier suggested.
export function* sideTerrace(b,detail){
 const {x,z,w,d,h}=b,k=arcadeRow(b);
 if(k>10){yield* gateFacade(b,k,detail);return}
 const P=[[x-w/2,z+d/2],[x+w/2,z+d/2],[x+w/2,z-d/2],[x-w/2,z-d/2]];
 if(!detail){
  box(x,h/2-.038,z,w,h+.077,d,k%2?'#d9cebb':'#e2dbcc','wall',4.9);
  box(x,h+.061,z,w+.32,.146,d+.32,'#a89d8e')
 }
 for(let [a,e,i]of edges(P)){
  // The east walls facing Junzheng Lane use their surveyed fenestration
  // and shop bays in middleQuay. Keep the shell and all three returns.
  if(i===1&&(k===3||k===4))continue;
  const {P:G,length:l}=section(a,e),n=Math.ceil(l/5.8),m=l/n,nf=Math.max(2,Math.round((h-4.28)/3.37)),step=(h-4.28)/nf;
  if(!detail)trim(G,l,h);
  for(let j=0;j<n;j++){
   const u=(j+.5)*m-l/2,q=k*61+j+i*15;
   bay(G,u,m,q,detail,q%5===3,q%7===4);
   if(!detail){
    for(let f=0;f<nf;f++)sash(G,q+f,u,4.298+step*(f+.51),Math.min(3.73,m*.72),step*.561);
    G.B(u-m*.5+.123,(h+4.12)*.5,.065,.238,h-4.203,.212,k%2?'#ccaa78':'#b4a899');
   }else{
    if(q%4===2)cooler(G,u+m*.32,4.927);
    if(q%3===0)G.L(u-m*.5+.243,.151,.189,u-m*.5+.243,h,.189,.045,'#a19a87')
   }
  }
  yield
 }
}
// One continuous field of stone. The medallion is inlaid, never a raised
// obstacle. Separate the inlays vertically by millimetres to avoid z fights.
export function medallion(){
 const {x,z,outer:R,core:r}=court;
 const at=(angle,rad)=>[x+Math.sin(angle)*rad,z-Math.cos(angle)*rad];
 const band=(a,b,c,y)=>ring(x,y,z,a,a,b,b,c,'slate',0,TAU,96,3.8);
 oval(x,.038,z,R,R,'#aaa49a','plaza',96,4.86);
 band(R,R-.361,'#7c756c',.041);
 band(R-.38,R-1.82,'#b9a694',.041);
 band(R-1.82,R-2.18,'#938578',.042);
 for(let j=0;j<48;j++){
  const a=TAU*j/48;
  strip(...at(a,R-1.82),...at(a,R-.38),.051,'#85796c','slate',.043,1.25)
 }
 poly(starPoints,.0429,'#d3bb9d','plaza',4.46);
 for(let [a,b]of edges(starPoints))strip(...a,...b,.176,'#7f7568','slate',.047,1.91);
 for(let j=0;j<6;j++){
  const a=starPoints[j*2],m=starPoints[(j*2+11)%12],n=starPoints[j*2+1];
  poly([m,a,n],.044,j%2===0?'#e0c8a7':'#d9c4a8','plaza',3.59);
  strip(...m,...n,.139,'#9d896e','slate',.046,2.314)
 }
 oval(x,.047,z,r,r,'#d1b18d','plaza',64,3.2);
 band(r+.02,r-.282,'#887562',.05);
 band(r-.301,r-.474,'#dabf99',.051);
 for(let j=0;j<12;j++){
  const a=j*PI/6-.018;
  strip(...at(a,.945),...at(a,r-.49),j%2?.034:.092,'#a18970','slate',.051,2.237);
  if(!(j%2))poly([at(a-PI/14,1.71),at(a,7.82),at(a+PI/14,1.71)],.052,'#be9e7a','plaza',3.49)
 }
 oval(x,.053,z,1.094,1.094,'#947b5e','slate',30,1.73);
 oval(x,.054,z,.941,.941,'#dec098','plaza',30,3.38)
}
