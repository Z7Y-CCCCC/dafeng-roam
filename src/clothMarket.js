// Ground-floor shop bays. Unit width and depth come from the individual block;
// fabrics, folded quilts, shoes, steamers and household goods are invented.
import {PI,TAU,box,face,post,plane,quad,beam,oval,ao,labelFace,seeded,shade,chunkGroup} from './siteKit.js';
import {planar} from './streetLife.js';
import {redPaper} from './streetFlavours.js';
import {shopSigns,clothColors as swatch} from './quarterPaint.js';
const oak='#ac784c',walnut='#755338',light='#fff3d7',iron='#474e50',linen='#eddfc9',lamp='#ffecba',milk='#ede9de';
const hues=['#cb5943','#398192','#f8d470','#8d977c','#afb6b7','#e0e3d7','#59748e','#cf9357'];
// Near-field window displays share geometry across stores. They sit against
// the glazing on either side of a clear doorway, never across a public lane.
function windowStock(cat,kind){
 return chunkGroup(()=>{
  const r=seeded(cat*1831+kind*439+41);
  const B=(x,y,z,w,h,d,c)=>box(x,y,z,w,h,d,c,'litWall');
  const pick=()=>hues[~~(r()*hues.length)];
  B(0,.162,0,1.253,.27,.751,walnut);
  B(0,.312,0,1.335,.065,.798,'#d1b68d');
  if(cat===0){
   B(.291,.68,0,.441,.716,.446,'#966839');
   for(let j=0;j<3;j++){
    post(-.283,0,.349+.129*j,.132,.264,'#cfa661','litWall',12);
    post(-.283,0,.354+.129*j,.018,.272,'#936335','litWall',12)
   }
   post(-.283,0,.743,.061,.279,'#d3ad76','litWall',12);
   for(let t of [-.287,0,.287]){post(.25,t*.47,1.039,.18,.064,kind?milk:rust,'litWall',7)}
   B(.279,1.235,0,.559,.037,.396,oak)
  }else if(cat===1){
   let c=pick();
   for(let s of [-1,1]){
    B(s*.113,.66,0,.175,.609,.257,kind?'#365575':'#63534b');
    B(s*.116,.39,.068,.186,.109,.36,'#c8bfaa');
    beam([.286*s,1.403,0],[s*.349,1.021,.068],.119,.083,c,'litWall',6)
   }
   B(0,1.173,0,.531,.571,.296,c);B(0,1.41,.009,.624,.172,.318,c);
   B(0,1.524,0,.203,.125,.171,milk);
   B(0,1.321,.158,.161,.082,.017,milk);
   for(let i=0;i<3;i++)B(0,.993+.075*i,.153,.514,.023,.011,milk)
  }else if(cat===2){
   for(let j=-2;j<=2;j++){
    const v=j*.219,y=.824+r()*.591,q=~~(r()*8),z=j%2*.112;
    post(v,z,.335,y,.121,swatch[q],'litWall',9);post(v,z,.337+y,.032,.059,milk,'litWall',9);
    labelFace('laneCloth',q,v,.339+y*.5,z+.119,.177,y*.96)
   }
  }else if(cat===7){
   for(let i=-1;i<=1;i++){
    const x=i*.376;
    beam([x,.324,0],[x,.666,0],.119,.163,rust,'litWall',8);
    for(let j=0;j<7;j++){
     const a=j*TAU/7,X=x+.17*Math.cos(a),Z=.151*Math.sin(a),h=.786+.384*r();
     beam([x,.612,0],[X,h,Z],.021,.033,'#629957','litWall',5);
     beam([X,h-.034,Z],[X,h+.109,Z],.079,.046,['#ca5f51','#edac4a','#f3e2cb','#e9938d'][(j+i+5)%4],'litWall',7)
    }
   }
  }else{
   for(let s of [-1,1])B(.607*s,.883,0,.049,1.103,.656,oak);
   for(let j=0;j<3;j++){
    const y=.36+j*.396;B(0,y,0,1.26,.041,.694,oak);
    for(let s of [-1,1]){
     let x=s*.289,c=pick();
     if(cat===3){
      for(let n=0;n<3;n++)B(x,y+.081+n*.101,0,.541,.093,.564,n===1?milk:c);
      labelFace('laneCloth',(j+s+kind+9)%8,x,y+.173,.289,.523,.279)
     }else if(cat===5){
      for(const i of [-1,1]){
       const X=x+i*.117;
       B(X,y+.061,.043,.186,.081,.497,milk);B(X,y+.144,-.039,.177,.151,.319,c);
       B(X,y+.13,.187,.176,.081,.18,c);B(X,y+.187,.138,.119,.043,.063,milk)
      }
     }else{
      B(x,y+.152,0,.465,.236,.474,c);B(x,y+.142,.241,.273,.141,.012,linen);
      B(x,y+.146,.252,.183,.032,.016,iron)
     }
    }
   }
  }
 },false)
}
const rust='#ae513b';
function stock(category,seed){
 const r=seeded(category*1954+seed*7843+2684);
 return chunkGroup(()=>{
  const b=(x,y,z,w,h,d,c,m='litWall')=>box(x,y,z,w,h,d,c,m);
  const cabin=(x,y,z,r,h,c)=>post(x,z,y,h,r,c,'litWall',10);
  const rear=(i,t,x,y,z,w,h)=>labelFace(i,t,x,y,z,w,h);
  if(category===0){
   for(let i=-2;i<=2;i++){
    const X=i*.898,H=1+i%2*.026;
    if(i<1){
     for(let j=0;j<i+4;j++){
      const y=H+j*.16;
      cabin(X,y,-.03,.342,.174,'#cf9c56');
      for(let s of [.009,.142])cabin(X,y+s,-.03,.348,.017,walnut)
     }
     const Y=H+(i+4)*.16;
     cabin(X,Y,-.03,.313,.014,'#805738');
     for(let q=0;q<6;q++){
      let u=X+.19*Math.cos(q*TAU/6),v=-.03+.19*Math.sin(q*TAU/6);
      beam([u,Y+.01,v],[u,Y+.095,v],.089,.053,'#fff1d5','litWall',7)
     }
    }else{
     cabin(X,H-.026,0,.343,.462,'#a9a8a3');cabin(X,H+.451,0,.361,.034,'#cac5bc');
     cabin(X,H+.489,0,.063,.078,iron)
    }
   }
   for(let j=-1;j<=1;j++){
    b(1.742*j,2.54,-.782,1.486,.86,.071,'#9c462d');rear('laneShop',Math.abs(seed+j)%4,j*1.742,2.541,-.731,1.399,.501)
   }
  }else if(category===1){
   for(let s of [-1,1])b(s*2.557,1.247,-.044,.061,2.44,.139,iron);
   b(0,2.406,0,5.2,.062,.058,iron);
   for(let j=-4;j<=4;j++){
    let X=j*.544,c=hues[~~(r()*8)],y=2.202+(r()-.5)*.087;
    beam([X-.237,y,-.013],[X,2.366,-.013],.019,.019,oak,'fine',4);
    beam([X+.237,y,-.013],[X,2.366,-.013],.019,.019,oak,'fine',4);
    b(X,2.37,0,.027,.135,.03,iron);
    let L=.898+.232*r();b(X,y-L*.5,-.034,.433,L,.121,c);
    b(X,y-.144,-.019,.591,.216,.172,c);b(X,y-.051,.049,.139,.082,.023,linen);
    if(j%3===0)for(let a of [.31,.396,.482])b(X,y-a,.045,.426,.029,.022,light)
   }
  }else if(category===2){
   b(0,2.921,-.052,5.631,.094,.194,walnut);
   for(let i=-3;i<=3;i++){
    const X=i*.782,Q=(i+seed+10)%8;
    for(let j=0;j<8;j++){
     const x=X-.391+j*.098,z=.126+Math.cos(j*PI*.5)*.091;
     b(x+.052,1.708,z-.083,.109,2.317,.107,swatch[Q]);
    }
    rear('laneCloth',Q,X,1.706,.244,.766,2.353);
    for(let j of [-1,1])cabin(X+j*.231,2.842,0,.049,.146,'#ac8e51');
    b(X,2.496,.279,.566,.045,.061,'#e9ce8c')
   }
  }else{
   for(let j=0;j<5;j++)b(0,.318+j*.506,-.014,5.539,.076,.834,oak);
   for(let j=-2;j<=2;j++)b(j*1.373,1.39,-.073,.064,2.18,.808,walnut);
   for(let j=0;j<4;j++)for(let i=-3;i<=3;i++){
    const X=i*.731,y=.357+j*.506,c=hues[~~(r()*8)];
    if(category===3){
     for(let t=0;t<3;t++)b(X,y+.058+.129*t,.023,.692-.069*r(),.11,.654,t===1?linen:c);
     b(X-.182,y+.201,.371,.116,.374,.021,'#f8e3c0')
    }else if(category===4){
     b(X,y+.184,.025,.554,.361,.513,c);b(X,y+.207,.292,.402,.188,.028,iron);
     for(let t=-1;t<=1;t++)b(X+t*.092,y+.073,.293,.045,.046,.041,light)
    }else if(category===5){
     for(let s of [-1,1]){
      b(X+s*.144,y+.059,.056,.209,.096,.531,milk);
      b(X+s*.144,y+.159,-.051,.206,.162,.33,c);b(X+s*.144,y+.123,.17,.199,.093,.193,c);
      b(X+s*.144,y+.217,.053,.167,.029,.075,light)
     }
    }else if(category===7){
     beam([X,y,-.01],[X,y+.221,-.01],.111,.145,'#b47745','litWall',7);
     for(let t=-1;t<=1;t++)beam([X,y+.164,-.01],[X+t*.145,y+.37+.079*r(),-.01],.093,.034,t%2?'#639357':'#a6c36a','litWall',5)
    }else{
     for(let t=-1;t<=1;t++){
      b(X+t*.203,y+.163,.036,.176,.246+r()*.14,.367,c);
      b(X+t*.203,y+.142,.231,.154,.126,.028,linen);b(X+t*.203,y+.17,.25,.088,.029,.012,walnut)
     }
    }
   }
  }
  if(category!==0)for(let side of [-1,1]){
   const X=side*2.106;
   if(category===2){
    for(let j=-2;j<=2;j++){
     const u=X+j*.193,H=.908+r()*.47,C=swatch[~~(r()*8)];
     cabin(u,.729,2.526+Math.cos(j)*.181,.098,H,C);cabin(u,.73+H,2.526+Math.cos(j)*.181,.059,.027,linen)
    }
   }else{
    for(let j=0;j<3;j++)b(X,.821+j*.145,2.514,.884,.142,1.137,j===1?linen:hues[(seed+category+side+8)%8]);
    if(category===3)rear('laneCloth',(seed+side+11)%8,X,1.007,3.091,.862,.482)
   }
  }
 },false)
}
export function stockLibrary(){
 return Array.from({length:8},(_,i)=>[stock(i,0),stock(i,1),windowStock(i,0),windowStock(i,1)])
}
function awning(kit,ctx,S,id,v,span){
 const {P,B,L}=ctx;
 const c='#'+shopSigns[id][3],depth=.632+span,h=2.83;
 const n=id%3===0?7:5;
 for(let i=0;i<n;i++){
  const u=-S*.486+i*S*.972/n,U=u+S*.972/n,C=i%2&&id%4!==0?'#f6e6ca':c;
  quad([P(u,h+.143,v+.118),P(U,h+.143,v+.118),P(U,h-.204,v+depth),P(u,h-.204,v+depth)],C,'two');
  B((u+U)/2,h-.281,v+depth,U-u+.002,.184,.029,C,'two');
  B((u+U)/2,h-.375,v+depth,U-u+.002,.026,.038,'#f0dfc6','fine')
 }
 for(let i of [-1,1])L(S*.455*i,h-.516,v+.091,S*.455*i,h-.217,v+depth,.0245,iron);
 B(0,h-.204,v+depth-.031,S*.981,.047,.059,iron)
}
export function shop(k,b,x,z,w,d,a,id,pos,library,awningDepth=.96){
 const s=Math.round(Math.sin(a)),c=Math.round(Math.cos(a)),ctx=planar(x,z,a);
 const {P,B,L,F,A}=ctx,v=d*.5,W=Math.abs(c)*w+Math.abs(s)*d,D=Math.abs(c)*d+Math.abs(s)*w;
 function solid(u,y,t,w,h,d,C,M='litWall'){
  const [X,Y,Z]=P(u,y,t);box(X,Y,Z,Math.abs(c)*w+Math.abs(s)*d,h,Math.abs(c)*d+Math.abs(s)*w,C,M);
  k.wall(X,Z,Math.abs(c)*w+Math.abs(s)*d,Math.abs(c)*d+Math.abs(s)*w,y+h*.5,y-h*.5)
 }
 const cat=id>>2,c0='#'+shopSigns[id][3];
 const h=3.83;
 // All bays have a clear front opening and a closed rear wall; the residential
 // levels above the lintel are scenery. Each door is registered for the walk test.
 solid(0,1.96,-v+.113,w,3.934,.208,pos%2?'#e1ddd1':'#c1bcac');
 for(let side of [-1,1]){
  solid((w/2-.056)*side,1.96,0,.112,3.923,d,ivory(pos));
  const sideW=w*.5-1.437,off=(1.437+w*.5)*.5;
  solid(side*off,1.48,v-.057,sideW,2.926,.084,'#b1c3cd','clearPane');
  for(let q of [1.436,w*.5-.117])B(side*q,1.47,v,.104,2.924,.168,iron,'litWall');
  B(side*off,.266,v-.051,sideW,.442,.176,'#b3a391');
  B(side*off,1.139,v+.029,sideW,.051,.089,c0);
  B(side*1.53,1.178,v+.113,.045,.518,.042,'#a4a6a4');
  B(side*(w*.5-.135),1.546,v+.128,.251,3.038,.397,'#d1cec4','solid')
 }
 plane(x,.069,z,W,D,pos%3?'#f3efe1':'#ece1ce','laneRoad',3.265);
 B(0,h+.117,0,w,.202,d,'#eceadd','litWall',true);
 B(0,3.446,v,w-.047,1.241,.39,c0,'litWall');A('laneShop',id,0,3.466,v+.206,w-.21,1.181);
 B(0,4.085,v+.067,w+.025,.109,.516,'#dbd5c7','solid');
 B(0,2.872,v+.269,w-.198,.049,.07,lamp,'litDecor');
 for(let q of [-1,1])B(0,3.798,q*d*.263,w*.685,.061,.135,lamp,'litDecor');
 const [U,,V]=P(0,0,-v+1.271);
 const [X,,Z]=P(0,0,v),[I,,J]=P(0,0,0);
 solid(0,cat===0?.546:1.281,-v+.67,Math.min(w-.736,5.813),cat===0?1.019:2.477,.887,cat===0?oak:cat===2?walnut:iron);
 if(cat===0)B(0,1.066,-v+.67,Math.min(w-.611,5.945),.104,.994,'#f2e7cc','litWall');
 else{
  for(let u of [-1,1])solid(u*2.106,.412,-v+3.785,1.086,.748,1.507,cat===3?walnut:oak);
 }
 k.instance(library[cat][pos%2],U,V,.072,25.5,10.36,a);
 for(let m of [-1,1]){
  let u=m*(1.47+w*.5)*.5;
  if(w>6.21&&(m<0||pos%3!==0)){
   let [xx,,zz]=P(u,0,v-.716);
   k.wall(xx,zz,Math.abs(c)*1.297+Math.abs(s)*.796,Math.abs(s)*1.297+Math.abs(c)*.796,1.34);
   k.instance(library[cat][2+((pos+(m<0?1:0))%2)],xx,zz,.074,21.75,8.5,a);
  }
  B(u,2.657,v-.401,w*.485-1.45,.098,.184,oak);
  B(u,2.581,v-.398,w*.42-1.38,.062,.071,lamp,'litDecor');
  const h=2.43,r=m*(w*.5-.142);
  // Posters and dark skirting make the shop interior legible at an angle.
  B(r,.201,0,.101,.273,d-.24,'#8f8072');
  const [xx,yy,zz]=P(r-m*.032,1.943,-.222);
  labelFace('alleyAd',[6,3,0,1,11,4,7,5][cat],xx,yy,zz,1.185,1.637,a-m*PI*.5);
 }
 B(0,.085,v-.707,2.316,.019,1.101,pos%4===0?'#674835':'#753e35','litWall');
 for(let j of [-1,1])B(0,.098,v-.707+j*.412,2.124,.011,.029,'#bb9d70');
 B(0,2.946,-v+.582,4.883,.735,.214,c0);
 A('laneShop',id,0,2.957,-v+.718,4.697,.683);
 plane(X,.079,Z,4.662,2.857,'#fff','lowAO',0,-a);
 plane(X,.082,Z,6.931,6.658,'#fff','lightCone',0,-a);
 const [t,,l]=P(0,0,v+.116);
 const festival=b.way===616937304&&id===24;
 let title=festival?'好乐多日杂百货':shopSigns[id][0];
 if(festival)redPaper(k,ctx,w,v);
 k.s.laneStores.push({name:title,way:b.way,id,pos,x:t,z:l,dx:s,dz:c,depth:d,width:w,cx:I,cz:J,yaw:Math.atan2(-s,c)});
 k.name(festival?title+' · 报道场景，铺位示意':'恒生商城 · '+title+'（示意摊位）',I,J,W-.147,D-.147);
 if(pos%4!==1)awning(k,ctx,w,id,v,awningDepth);
 else B(0,2.863,v+.576,w-.186,.116,1.26,'#566c75','fine',true);
 if(w>6.4&&!festival){
  B(w*.39,1.736,v+.093,.689,.924,.063,'#eec868');
  A('laneShop',id,w*.39,1.736,v+.127,.657,.338)
 }
}
function ivory(j){return ['#e3ded3','#ded3be','#e9e4df','#e0d8c9'][j%4]}

