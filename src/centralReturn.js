// E838: pedestrian route from the paired stones on Jiankang East to the
// fan of laid brick opposite the footbridge. The satellite sequence shows
// roof groups, NOT current tenants: intermediate doors remain unlettered.
import {PI,TAU,seeded,slope} from './layout.js';
import {canvas,material,mats,grain,box,plane,beam,post,oval,ring,quad,strip} from './gfx.js';
import {atlas,nightPaint,F} from './urbanPaint.js';
import {planar,scooter} from './streetLife.js';
import {returnAxis as axis,dxLamps,dxPasses,dxRacks,dxStations,dxBins} from './centralSouthPlan.js';
const sides=[-1,1],dark='#383533',iron='#373432',pale='#e4dac7',bronze='#8c765d';
const level=.0527,angle=Math.atan(4.3/342.5);
const bands=['#66534a','#877665','#594640','#534e48','#a89986','#714f44','#695c4b','#b7a38c','#514d4b'];
export function paint(){
 if(mats.dxGranite)return;
 const R=seeded(609853);
 // Paving is deliberately less saturated than the lip at Dahua Road. Rain
 // staining, broken corners and small stipple are baked locally per tile.
 for(const [id,n,m,base]of [['dxGranite',8,12,[186,174,159]],['dxBurnt',13,26,[161,114,94]]]){
  material(id,canvas(512,512,(g,w,h)=>{
   const fill=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};
   fill(0,0,w,h,id==='dxGranite'?'#887e74':'#725d54');
   for(let j=0;j<m;j++)for(let i=-1;i<n;i++){
    const W=w/n,H=h/m,t=.916+R()*.164,x=i*W+W*(j%2)*.5,y=j*H;
    const rgb=base.map(a=>Math.floor(a*t));fill(x+.56,y+.46,W-1.07,H-.97,'rgb('+rgb+')');
    fill(x+.72,y+.66,W-1.45,.78,'#fff0ce74');fill(x+.81,y+1,.58,H-1.7,'#fcebc486');
    fill(x+.9,y+H-1.45,W-1.1,.736,'#42352c4a');
    if(R()<.38)fill(x+R()*2,y+.35,2+R()*4,R()*3,'#53433754');
    if(R()<.433){
     const f=g.createLinearGradient(x,y,x+W*.7,y+H);
     f.addColorStop(0,'#24272519');f.addColorStop(.87,'#30201400');fill(x+.67,y+.67,W-1.3,H-1.3,f)
    }
   }
   for(let i=0;i<5607;i++){
    const s=R();fill(w*R(),h*R(),1.65*s+.32,s*1.03+.58,i%3?'#46372933':'#f6e7dd52')
   }
   grain(g,w,h,28,R)
  },true),{shadow:false})
 }
 // No artist's guess at the contents of an unverified retail unit.
 // The transoms, reflections, inner partitions and unlit shutters provide
 // visual depth whilst leaving the actual business and signage unspecified.
 nightPaint(atlas('dxDoor',[4,2,294,264],[0,1,2,3,4,5,6,7],(g,w,h,k)=>{
  const rect=(x,y,W,H,c)=>{g.fillStyle=c;g.fillRect(x,y,W,H)};
  const f=g.createLinearGradient(0,0,0,h);
  for(let [a,c] of [[0,'#29292a'],[.13,k%2?'#5a5047':'#494d4e'],[.57,k%3?'#353333':'#41413c'],[1,'#1d2325']])f.addColorStop(a,c);
  rect(0,0,w,h,f);
  const n=3+k%3;
  for(let i=0;i<n;i++){
   let x=10+i*(w-20)/n,L=(w-20)/n;
   rect(x,49,L-6,147,k%3===0?'#252526':'#443d39');
   rect(x,50,2,147,'#766352');rect(x,50,L-7,3,'#786e5d');
   if((i+k)%5===2){rect(x+3,56,L-12,129,'#8b7969');rect(x+7,61,L-20,122,'#625446')}
   for(let j=0;j<4;j++)rect(x+4,74+j*29,L-16,1.7,'#aca58c76')
  }
  for(let j=0;j<2;j++)for(let i=0;i<5;i++){
   const x=35+i*56+(2-i)*j*5,y=17+j*27;
   rect(x-6,y,13,1.59,'#eed8b7');rect(x-8,y,17,3.9,'#f5dfad54')
  }
  if(k%3===1){
   rect(4,169,w-9,52,'#67594e');rect(4,168,w-9,5,'#aa967c');rect(13,178,w-26,27,'#484541')
  }
  for(let j=0;j<6;j++){
   const x=j*51,y=36+R()*70;
   rect(x,y,51,181-y,'#7899a337');rect(x,y-4,51,5,'#7e919c4b');
   for(let i=0;i<3;i++)for(let p=0;p<3;p++)rect(x+3+i*16,y+7+p*24,11,16,'#1f2c3054')
  }
  for(let j=0;j<3;j++)rect(0,180+j*12,w,2+j,'#c8c6a81f');
  const slope=g.createLinearGradient(0,0,w,14);
  slope.addColorStop(0,'#151b218f');slope.addColorStop(.36,'#d6e8ef0b');slope.addColorStop(.8,'#c1d3de20');slope.addColorStop(1,'#1921256c');rect(0,0,w,h,slope);
  for(let x of [0,w/3-2,w*2/3-2,w-6]){rect(x,0,5,h,'#292a2a');rect(x+1,0,1,h,'#aba599')}
  for(let y of [0,45,241,256])rect(0,y,w,5,'#2b2a28');
  if(k===7)for(let j=0;j<34;j++)rect(0,j*7.5,w,3.4,'#c7c0ab46');
  grain(g,w,h,12,R)
 }),.27);
 // A lamp-post advert is not a shop address. The other side is reduced
 // to the colour fields of the photograph; no unreadable small print.
 nightPaint(atlas('dxBanner',[2,1,134,280],['老凤祥',''],(g,W,H,t,i)=>{
  const f=g.createLinearGradient(0,0,W,H);
  for(let [a,c]of [[0,'#ddb341'],[.26,'#edc351'],[.65,'#efcb65'],[1,'#c99839']])f.addColorStop(a,c);
  g.fillStyle=f;g.fillRect(0,0,W,H);
  g.strokeStyle='#a4702f';g.lineWidth=1.4;g.strokeRect(6,6,W-12,H-12);
  if(!i){
   g.fillStyle='#8e3322';g.font='bold 65px KaiTi,'+F;
   for(let j=0;j<t.length;j++)g.fillText(t[j],W/2,66+j*74)
  }else{
   g.fillStyle='#be8b36';g.strokeStyle='#ad712e';g.lineWidth=3;
   g.beginPath();g.ellipse(W*.51,H*.48,36,37,0,0,TAU);g.stroke();
   for(let j=0;j<8;j++){const a=j*PI/4;g.beginPath();g.ellipse(W*.51+Math.cos(a)*14,H*.48+Math.sin(a)*14,15,6,a,0,TAU);g.fill()}
   for(let y of [56,61,207,212])g.fillRect(29,y,76,2.1)
  }
  grain(g,W,H,11,R)
 }),.21)
}

// Trim and depth of the upper storeys follow the sightline at each end:
// a long band and narrow louvres north, punched paired reveals south. The
// central infill uses less specific openings facing the recorded roof gaps.
function front(q,L,h,b,d,back){
 const {B,A,F,L:line}=q,style=b.style,k=b.i,boxy=style===6||style===7,gold=style===7;
 const n=Math.max(1,Math.round(L/(boxy?4.96:style===5?3.61:4.359))),w=L/n;
 const count=style===7?2:Math.max(1,Math.round((h-4.539)/3.442)),step=(h-4.607)/count;
 const skin=style===3?'#864936':boxy?'#dcc49e':b.shade,cap=style===3?'#c28a65':boxy?'#efe0c8':'#c6c0b7';
 const lintel=style===0?'#353a3c':gold?'#5f483a':style===3?'#58352c':'#504943';
 if(!d){
  B(0,4.202,.167,L+.055,.235,.523,lintel,'fine',true);
  B(0,h-.204,.105,L+.034,.269,.326,cap,'fine',true);
  if(boxy){
   for(let [dy,th,r] of [[-.753,.094,.179],[-.412,.063,.19],[.031,.132,.297],[.129,.043,.336]])B(0,h+dy,.117,L+.042,th,r*2,cap,'fine',true)
  }
  if(style===0)for(let j=0;j<count;j++){
   const y=4.315+(j+.481)*step;
   B(0,y,.039,L-.05,step*.591,.094,'#383f43');
   const m=Math.round(L/2.1);
   for(let i=0;i<m;i++)A('csPane',3,(i+.5-m/2)*L/m,y,.096,L/m-.066,step*.557)
  }
  if(gold)B(0,3.154,.201,L+.067,.149,.528,'#714c39','fine',true)
 }
 for(let i=0;i<n;i++){
  const u=(i+.5-n/2)*w,v=(i+2*k+(back?11:0)),shut=(v%7===1||v%13===3)&&!gold;
  const color=gold?(i===n-1?'#e0ccb9':'#726151'):style===0?'#6d6258':style===3?'#5f453b':bands[(Math.floor(i/2)+k)%bands.length];
  if(!d){
   B(u,.115,.192,w-.035,.121,.484,'#82766b');
   B(u,3.59,.091,w-.024,1.036,.264,color,'fine',true);
   B(u,3.031,.164,w,.112,.426,lintel,'fine',true);
   B(u,1.559,.019,w-.056,2.844,.074,'#373536');
   if(shut)F(u,1.562,.061,w-.347,2.744,v%2?'#a4b0ae':'#cdc3b2','csShutter');
   else A('dxDoor',v%8,u,1.566,.064,w-.245,2.747);
   const a=u-w*.5+.123;
   B(a,1.542,.078,.254,3.031,.335,gold?'#b4825f':v%2?skin:'#827468',boxy?'csStucco':'fine');
   if(style===6&&i%4===1)B(u,(h+4.354)/2,.049,w-.042,h-4.354,.149,'#c09882','csStucco');
   if(style!==0)for(let j=0;j<count;j++){
    const y=4.327+(j+.503)*step,U=boxy?w*.782:w*.639,H=step*(boxy?.576:.552),v0=style===6?.156:.084;
    if(style===5&&i===1){B(u,y,v0,w-.079,H+.577,.087,'#777978','csMetal');continue}
    B(u,y,v0,U+.183,H+.221,.089,j===0&&boxy?'#886f56':'#665f56');
    A('csPane',(v+j*3)%8,u,y,v0+.051,U,H);
    B(u,y-H*.5-.075,v0+.061,U+.263,.117,.167,cap,'fine',true);
    if(boxy||style===1){
     const depth=boxy?.33:.19;
     B(u,y+H*.5+.106,v0+.023,U+.31,.176,depth,cap,'fine',true);
     for(let s of sides)B(u+s*(U*.5+.079),y,v0+.017,.151,H+.143,depth-.037,skin)
    }
    if(boxy)B(u,y,v0+.127,.094,H+.052,.137,bronze);
   }
   if(style===6&&i%3===1){
    B(u,h-.169,.108,w+.118,1.09,.421,'#dfc5a2','csStucco');
    B(u,h+.392,.117,w+.328,.156,.537,pale,'fine',true)
   }
  }else{
   if(!shut){
    for(let s of sides){
     const a=u+s*w/6;B(a,1.566,.101,.044,2.743,.121,dark);
     const p=u+s*.097;B(p,1.292,.207,.023,.624,.033,'#b9ae9d');
     for(let y of [.991,1.59])B(p,y,.141,.023,.022,.138,'#b8aca0')
    }
    B(u,2.953,.284,.611,.031,.107,'#fce2ae','litDecor',true)
   }else B(u,.327,.079,w-.335,.071,.091,'#4e4a41');
   if(v%4===1){
    const a=u+w*.37;
    line(a,.195,.302,a,h-.461,.302,.044,'#9f9285','fine',5);
    for(let j=0;j<count;j++)B(a,4.68+j*step,.307,.129,.047,.084,'#625d58')
   }
   if(v%3===1||gold&&i===2){
    const a=u-w*.322,y=4.784+step*(v%count);
    B(a,y,.356,.853,.583,.43,'#b5ad9f','fine',true);
    F(a,y,.576,.802,.53,'#fff','csFan');
    line(a-.151,y-.324,.397,a+.323,y-.324,.397,.02,bronze)
   }
  }
 }
}
export function returnWall(b,d){
 paint();
 const {x,z,w,h,d:D,side,shade,style,roof}=b,xx=x-side*w*.5;
 if(!d){
  box(x,h*.5-.019,z,w,h+.036,D,shade,style===3?'csBrick':style===2?'csPorcelain':'csStucco',style===3?2.74:4.31);
  box(x,h+.069,z,w+.065,.141,D+.073,roof||'#a1998d','fine');
  if(roof)plane(x,h+.141,z,w,D,roof,'csMetal',3.58);
  if(style===1&&side<0||style===6){
   // Rows of short roof returns are visible from both aerial angles.
   const slot=style===1&&side<0,n=slot?7:Math.round(D/4.43);
   for(let i=0;i<n;i++){
    let t=z+((i+.5)/n-.5)*D;
    if(slot)for(let s of sides){
     const a=xx-3.53+s*1.415;
     box(a,h+.226,t,1.073,.178,1.504,'#d7cab5');box(a,h+.337,t,.849,.063,1.318,'#645f58')
    }else for(let s of sides){
     const a=x+s*(w/2-1.136);
     box(a,h+.235,t,2.345,.233,.273,'#e0d6c7');
     box(a+s*.994,h+.254,t,.212,.24,D/n,'#d9c7b5')
    }
   }
  }
  if(style===2||style===3)for(let i=0;i<w/3.84;i++)box(x-w*.5+i*3.83+.176,h+.164,z,.068,.051,D,roof||'#b17b62');
  for(let s of sides){
   const q=planar(x,z+D*s*.5,s>0?0:PI),m=Math.max(1,Math.floor(w/4)),nf=Math.max(1,Math.round((h-4)/3.416));
   q.B(0,.266,.011,w,.497,.088,'#776f66');
   q.B(0,h-.095,.081,w+.106,.154,.277,'#baa998','fine',true);
   for(let i=0;i<m;i++){
    const u=(i+.5-m*.5)*w/m;
    if(w>7)q.F(u,1.447,.021,Math.min(2.76,w/m*.694),2.641,'#b8b3a7','csShutter');
    for(let j=0;j<nf;j++)q.A('csPane',(i+2*j+b.i)%8,u,3.963+(j+.487)*(h-4.27)/nf,.027,Math.min(w/m*.66,2.057),1.736)
   }
  }
 }
 front(planar(xx,z,-side*PI/2),D,h,b,d,false);
 if(style===6||style===7)front(planar(x+side*w*.5,z,side*PI/2),D,h,b,d,true);
 else if(!d){
  const q=planar(x+side*w*.5,z,side*PI/2),n=Math.max(1,Math.round(D/4.55));
  for(let i=0;i<n;i++)for(let j=0;j<(h-2.801)/3.381;j++){
   q.A('csPane',(i+3*j)%8,(i+.5-n*.5)*D/n,2.242+3.381*j,.027,Math.min(2.356,D/n*.717),1.788)
  }
 }
}

// The red centre is continuous to the seam of the older Dahua apron; the
// outer stone strips open into the four surveyed side lanes. Positioning
// UVs in street coordinates keeps the joins invisible across streamed tiles.
function ribbon(z0,z1,l,r,y,c,m,tile){
 const p=(u,z)=>[axis(z)+u,y,z],uv=[l,z1,r,z1,r,z0,l,z0].map((v,i)=>i%2?(817.5-v)/tile:v/tile);
 quad([p(l,z1),p(r,z1),p(r,z0),p(l,z0)],c,m,uv,[0,1,0])
}
function paving(l,r,d){
 paint();
 if(!d){
  ribbon(l,r,-9.99,10.283,.0451,'#f6efdf','dxGranite',3.88);
  ribbon(l,r,-4.827,4.827,.047,'#e6d9cd','dxBurnt',3.529);
  ribbon(l,r,-1.819,1.819,.0484,'#f1e0d3','dxBurnt',3.529);
  for(let s of sides){
   const line=(v,w,y,c)=>ribbon(l,r,s*v-w*.5,s*v+w*.5,y,c,'dxGranite',3.88);
   line(4.586,.42,.051,'#ae9c90');line(4.817,.08,.053,'#817a70');line(4.327,.111,.052,'#d4c5b3');
   line(2.998,.272,.051,'#d7c6b0');line(3.162,.061,.052,'#726758');
   line(1.836,.126,.051,'#e7d8c6');
   line(6.831,.181,.047,'#b9afa6');
   if(l<685&&r>681)line(7.182,.162,.048,'#ddd6c2')
  }
  // Keep the horizontal links legible even when looking along the street.
  for(const z of dxPasses)if(z>=l&&z<r){
   const main=z>688&&z<700;
   ribbon(z-2.147,z+2.147,-9.978,10.286,.054,'#e6dac8','dxGranite',3.88);
   for(let s of sides)ribbon(z+s*2.001-.117,z+s*2.001+.117,-9.973,10.274,.055,'#928679','dxGranite',3.88);
   if(main){
    const x=axis(z);
    oval(x,.056,z,4.344,4.344,'#c7b098','plaza',56,3.937);
    ring(x,.057,z,4.323,4.323,4.069,4.069,'#866e5e','slate',0,TAU,56,2.67);
    ring(x,.057,z,3.749,3.749,3.558,3.558,'#968574','slate',0,TAU,56,2.67);
    ring(x,.057,z,1.176,1.176,.918,.918,'#99846c','slate',0,TAU,36,1.377);
    for(let i=0;i<12;i++){
     const a=TAU*i/12,dx=Math.sin(a),dz=Math.cos(a);
     strip(x+dx*1.181,z+dz*1.181,x+dx*3.553,z+dz*3.553,.073,'#8b7966','slate',.058,1.17)
    }
   }
  }
  return
 }
 for(let s of sides){
  for(let z=504.72+((s+1)/2)*1.71;z<798;z+=7.91){
   if(z<l||z>=r||dxPasses.some(a=>Math.abs(a-z)<3.43))continue;
   plane(axis(z)+4.581*s,.057,z,.283,.679,'#c7bdb0','ironGrille',0,angle+PI/2)
  }
 }
}
function parking(l,r,s,d){
 if(d)return;
 const x=axis((l+r)/2)+4.265*s,n=Math.round((r-l)/.914);
 for(let k of sides)ribbon(l,r,4.265*s+.977*k-.024,4.265*s+.977*k+.024,.059,'#ddd6c7','linePaint',1);
 for(let i=0;i<=n;i++){
  const z=l+(r-l)*i/n;
  plane(x+axis(z)-axis((l+r)/2),.0599,z,1.991,.046,'#dfd8c9','linePaint',0,angle)
 }
}
function lantern(p,d){
 paint();
 const {x,z}=p,Y=level,part=(h,H,r,t,c,m='fine')=>beam([x,h+Y,z],[x,H+Y,z],r,t,c,m,8);
 if(!d){
  for(let [y,h,r,c] of [[-.018,.123,.181,dark],[.088,.356,.098,iron],[.411,2.789,.051,'#353432'],[3.159,.104,.112,iron]])post(x,z,Y+y,h,r,c,'fine',8);
  part(.443,.619,.095,.053,iron);part(3.258,3.609,.129,.214,'#f6db9b','litDecor');
  part(3.609,3.676,.239,.233,iron);part(3.674,3.844,.228,.068,'#3c3c37');part(3.84,3.978,.065,.012,iron);
  for(let i=0;i<6;i++){
   const a=TAU*i/6,c=Math.sin(a),s=Math.cos(a);
   beam([x+.125*c,3.305,z+.125*s],[x+.219*c,3.687,z+.219*s],.018,.016,iron,'fine',4)
  }
  const q=planar(x,z,-angle,Y);
  for(let s of sides){
   q.B(s*.373,2.736,0,.567,1.169,.037,'#c49f4d','fine',true);
   q.A('dxBanner',s<0?0:1,s*.373,2.736,.021,.561,1.161);
   q.A('dxBanner',s>0?0:1,s*.373,2.736,-.021,.561,1.161,PI)
  }
  for(let y of [2.139,3.333])q.B(0,y,0,1.393,.036,.061,iron,'fine',true)
 }else{
  for(let y of [.154,.455,.551,1.901,2.077,3.108,3.201])post(x,z,Y+y,.039,y<.501?.108:.074,'#685e4c','fine',8);
  for(let s of sides)for(let y of [2.139,3.333])post(x+s*.701,z,Y+y-.017,.065,.032,'#92765b','fine',5)
 }
}
function bin(p,d){
 const {B}=planar(p.x,p.z,-p.s*PI/2-angle,level);
 if(!d){
  B(0,.068,0,1.154,.143,.523,iron);
  for(let i=-1;i<=1;i++){
   const x=i*.368;
   B(x,.445,0,.353,.796,.458,['#354644','#3b4e59','#5b4842'][i+1]);
   B(x,.615,.234,.263,.147,.027,'#252628');
   B(x,.837,.013,.382,.057,.501,'#777971')
  }
 }else for(let i=-1;i<=1;i++){
  B(i*.368,.365,.231,.199,.212,.021,'#c5bd9c');
  for(let j=-1;j<=1;j++)B(i*.368,.367+j*.041,.244,.141,.017,.011,'#696e5e')
 }
}
function southJoin(d){
 if(!d){
  // Extend the fan of warm stone outside the coloured strip. Leave the
  // yellow kerb and all existing white strokes of rainbowReview intact.
  const p=(x,z)=>[x,.0559,z];
  for(const [x,s]of [[2699.801,-1],[2713.541,1]]){
   for(let j=0;j<17;j++){
    const p0=j*PI/34,p1=(j+1)*PI/34;
    const P=(a,r,y)=>[x-s*Math.cos(a)*r,y,800.537+Math.sin(a)*r];
    const points=[P(p0,3.974,.0559),P(p1,3.974,.0559),P(p1,3.698,.0559),P(p0,3.698,.0559)];
    if(s===1)points.reverse();
    quad(points,'#907c69','slate')
   }
  }
  // The west shop in the public panorama has a raised burgundy plinth and
  // three shallow risers returning into the street. Do not close its alley.
  const q=planar(2694.015,795,PI/2),W=10.013;
  for(let j=0;j<3;j++)q.B(0,.09+j*.098,.989-j*.183,W-j*.043,.128,2.051-j*.367,j===2?'#a99b8a':'#74665b');
  q.B(0,1.58,.146,W,2.999,.279,'#3a312e');
  for(let j=0;j<3;j++){
   const u=(j-1)*3.331;
   q.A('dxDoor',j===2?1:3,u,1.621,.292,3.163,2.542);
   q.B(u+1.582,1.603,.241,.194,2.699,.304,'#cfad89')
  }
  q.B(0,3.439,.226,W,.991,.543,'#946733','fine',true);
  q.B(0,3.976,.219,W+.075,.126,.661,'#735039','fine',true);
  q.B(0,2.917,.268,W+.052,.104,.611,'#8a6640','fine',true);
  // Same photographed address as the existing Dahua-facing sign. Not a
  // second tenant and not a new civic entry.
  if(!mats.dxReturn)nightPaint(atlas('dxReturn',[1,1,640,98],['老隆祥银楼'],(g,w,h,t)=>{
   g.fillStyle='#9c723b';g.fillRect(0,0,w,h);g.fillStyle='#e6d1a6';g.font='bold 62px KaiTi,'+F;
   for(let j=0;j<t.length;j++)g.fillText(t[j],w*.5+(j-2)*91,h*.524)
  }),.52);
  q.A('dxReturn',0,-.354,3.44,.505,7.936,.936);
  for(let i=0;i<3;i++)for(let j=0;j<3;j++){
   const u=(i-1)*3.328,y=5.508+j*3.295;
   q.B(u,y,.119,3.211,3.287,.218,'#b68872','csBrick');
   q.B(u,y,.237,1.945,2.271,.109,'#a17b65');
   q.A('csPane',(2*i+j)%8,u,y,.299,1.729,2.115);
   q.B(u-1.524,y,.229,.153,3.301,.147,'#b49377')
  }
 }else{
  for(let x of [2702.535,2710.707])plane(x,.056,811.835,.479,.716,'#8a7865','ironGrille',0,PI/2);
  const q=planar(2694.015,795,PI/2);
  for(let i=0;i<3;i++){
   const u=(i-1)*3.328;
   for(const s of sides){q.B(u+s*.147,1.544,.349,.031,.612,.038,'#c2ad8a');q.B(u+s*.724,5.516,.371,.035,2.154,.042,'#302826')}
   for(let j=0;j<3;j++)q.B(u,5.071+j*.543,.371,1.826,.036,.038,'#443830')
  }
 }
}
export function initReturnWalk(put){
 const sections=[504.76,539.93,577.74,617.49,654.96,684.26,716.87,753.37,782.6,797.48];
 for(let i=1;i<sections.length;i++){
  const l=sections[i-1],r=sections[i],z=(l+r)*.5;
  put({x:axis(z),z},d=>paving(l,r,d))
 }
 for(let [l,r,s]of dxStations){
  const z=(l+r)*.5;
  put({x:axis(z)+s*4.265,z},d=>parking(l,r,s,d))
 }
 for(let p of dxRacks)put(p,d=>{if(!d)scooter(p.x,p.z,-p.a,p.id,.056)});
 for(let p of dxLamps)put(p,d=>lantern(p,d));
 for(let p of dxBins)put(p,d=>bin(p,d));
 put({x:2706.65,z:801.24},southJoin);
 // The camera follows the slope of the steps instead of popping once per
 // riser; the parallel accessible route never touches the threshold.
 slope(2695.077,795,2.153,10.126,(x,z)=>Math.max(0,.339*Math.min(1,(2696.097-x)/.756,(5.064-Math.abs(z-795))/.54)));
 slope(2708.45,649,24.97,326,(x,z)=>Math.max(0,.047*Math.min(1,(z-486)/1.03,(812-z)/1.12,(9.95-Math.abs(x-axis(z)))/.96)));
}
