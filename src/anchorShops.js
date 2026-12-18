// Wider, connected storefronts break the small-shop grid. Merchant floors
// and unit ranges are public; footprints and furnishings are illustrative.
import {box,plane,face,post,beam,quad,oval,ring,PI,TAU,seeded,sign,labelFace,placard,shade,atlas,nightPaint,mats,F} from './siteKit.js';
import {pot,diskTop} from './retail.js';
const paper='#fff3dd',beech='#ce9164',oak='#74472f',brass='#bd945c',dark='#253637',bronze='#794d31',red='#b34533',mustard='#e3ab42',plum='#a46d69',warm='#fff0bd',pine='#315b49';
const colour=['#e9934a','#70b6ba','#e4ae52','#879a69','#c67162','#67a2bb','#d2b9a0'];
export function store(k,{x,z,y,w,d,a,name,id,floor,tone,subtitle}){
 const c=Math.round(Math.cos(a)),s=Math.round(Math.sin(a)),size=(u,v)=>[Math.abs(c*u+s*v),Math.abs(c*v-s*u)];
 const P=(u,v)=>[x+u*c+v*s,z-u*s+v*c],Q=(u,h,v)=>{let [X,Z]=P(u,v);return [X,y+h,Z]};
 function B(u,h,v,W,H,D,col,mat='litWall',solid=false){
  let [W0,D0]=size(W,D),[X,Z]=P(u,v);box(X,y+h,Z,W0,H,D0,col,mat,mat==='deckTimber'?2.3:0);
  if(solid)k.wall(X,Z,W0,D0,y+h+H/2,y+h-H/2)
 }
 const S=(...args)=>B(...args,true);
 const label=(t,u,h,v,W,H,bg,fg=paper)=>{const [X,Z]=P(u,v);sign(t,X,y+h,Z,W,H,a,{fg,bg,shadow:false})};
 const line=(u,h,v,j,n,d,q,col,m='litWall')=>beam(Q(u,h,v),Q(j,n,d),q,q,col,m,7);
 const f=d*.5,L=w*.5;
 S(0,2.047,-f+.103,w,4.103,.207,paper,'litWall');
 B(0,4.099,0,w,.128,d,'#e5ddd0');
 B(0,3.626,f,w,1.14,.672,tone);
 B(0,3.064,f+.014,w,.059,.761,warm,'litDecor');
 B(0,4.194,f+.013,w,.078,.761,brass,'litDecor');
 for(let side of [-1,1]){
  S(side*(L-.107),2.03,0,.214,4.093,d,'#e7dcd1','litWall');
  S(side*(L+2.311)*.5,1.513,f,L-2.311,3.023,.121,'#a6cecd','clearPane');
  B(side*(L+2.311)*.5,.176,f+.013,L-2.311,.353,.259,tone);
  B(side*(L+2.311)*.5,1.132,f+.077,L-2.311,.043,.065,brass);
  for(let n of [2.314,L-.11,(L+2.31)*.5]){
   B(side*n,1.522,f,.133,3.081,.225,tone);
   B(side*n,1.519,f+.133,.026,3.067,.046,warm,'litDecor')
  }
  for(let i=-1;i<=1;i++)B(side*L*.451,3.982,i*d*.323,L*.841,.044,.083,'#ffedbe','litDecor');
  if(w>17){const [X,Z]=P(side*(L-1.104),f-.801);pot(X,y,Z,1.782,'#cb8654');k.circle(X,Z,.34,y+1.132,y)}
 }
 label(name,0,3.65,f+.354,Math.min(w*.48,8.5,name.length*1.342),.874,null,warm);
 label(subtitle,-w*.372,3.676,f+.353,w*.201,.453,null,'#ffebbb');
 const [W,D]=size(w,d);k.name(name,x,z,W,D,y);
 const point=v=>k.s.world(...P(0,v)),storey=floor;
 const item={site:k.s.id,name,level:y,yaw:-a-k.s.rot,pitch:-.044,...point(f-1.035),street:floor===0,door:point(f),outside:point(f+1.143),storey,cx:x,cz:z,id,anchor:true};
 if(!floor)(k.s.streetRoofs??=[]).push({x,z,w:W,d:D});
 (k.s.stores??=[]).push(item);
 const m=k.mark(name,...P(0,f+6.47),-a,.097,y);m.department=true;m.storey=floor;
 (k.s.specialBays??=[]).push([x,z,W,D,floor,tone]);
 function chair(u,v,tx,tz,ax,az,eye=1.335){
  const p=k.s.world(...P(u,v)),target=k.s.world(...P(tx,tz)),approach=k.s.world(...P(ax,az));
  (k.s.dining??=[]).push({...p,approach,site:k.s.id,name,h:y,eye:y+eye,yaw:Math.atan2(target.x-p.x,p.z-target.z),pitch:-.276})
 }
 return {B,S,P,Q,label,line,y,w,d,f,L,chair,mark:(name,u,v,angle=0,pitch=0)=>k.mark(name,...P(u,v),angle-a,pitch,y)}
}
export function childWorld(k,y){
 const h=store(k,{name:'孩子王',id:106,subtitle:'3F    Z11',x:53.874,z:-66.302,y,w:30.96,d:9.85,a:-PI/2,tone:'#417d9a',floor:3});
 const {B,S,P,Q,line,label,f,L}=h;
 label('亲子时光',10,3.673,f+.354,4.867,.476,null,'#ffdf9b');
 for(let j=-3;j<=3;j++){
  const n=j*3.924,X=n;
  S(n,1.147,-3.783,3.793,2.285,1.024,'#d6b586','litWall');
  B(n,2.963,-4.544,3.791,1.054,.258,'#649ab5');
  label(['童装','推车','绘本','玩具','积木','喂养','童鞋'][j+3],n,2.934,-4.394,2.337,.693,null);
  for(let i=0;i<5;i++){
   B(n,.291+i*.412,-3.24,3.834,.071,.362,'#f4e5bf');
   for(let a=0;a<12;a++){
    const c=colour[(a+i+j+9)%colour.length],X=n+(a-5.5)*.304;
    B(X,.513+i*.411,-3.184,.257,.327,.248,c);
    B(X,.537+i*.411,-3.056,.19,.129,.017,a%3?'#fce9a0':paper);
    B(X,.298+i*.411,-3.037,.122,.056,.021,'#fff9e7','litDecor')
   }
  }
 }
 for(let j of [-1,1])for(let n=0;n<3;n++){
  let u=(3.673+4.109*n)*j,v=-.218;
  const c=colour[(n+(j===1?2:0))%7];
  S(u,.399,v,2.924,.786,2.152,c,'litWall');
  B(u,.833,v,3.046,.095,2.28,paper);
  if(j===-1&&n<2){
   for(let q of [-1,1]){
    let U=u+q*.69;
    for(let d of [-1,1])for(let e of [-1,1]){
     const V=v+e*.519,x=U+d*.292;
     line(x-.041,1.028,V,x+.041,1.028,V,.128,dark);
     line(x,1.031,V,x,1.519,v-e*.123,.031,'#d3d4cb')
    }
    B(U,1.304,v,.647,.172,.751,c);B(U,1.583,v-.302,.64,.571,.144,c);
    for(let i=0;i<9;i++){
     const t=PI*i/9,d=t+PI/9;
     const point=(s,a)=>Q(U+s*.399,1.839+.346*Math.sin(a),v-.226+.447*Math.cos(a));
     quad([point(-1,t),point(1,t),point(1,d),point(-1,d)],i%2?c:shade(c,1.171),'two')
    }
    for(let d of [-1,1])line(U+d*.312,1.274,v,U+d*.312,1.871,v-.785,.027,dark);
    line(U-.312,1.871,v-.785,U+.312,1.871,v-.785,.041,dark)
   }
  }else{
   for(let i=0;i<5;i++)for(let a=0;a<5;a++){
    let X=u+(i-2)*.473,V=v+(a-2)*.36,h=.19*(1+(a*5+i+3)%3);
    const co=colour[(i+2*a+n)%7];
    B(X,.875+h*.5,V,.426,h,.324,co);
    for(let e of [-1,1])for(let b of [-1,1]){
     const [x,z]=P(X+e*.101,V+b*.08);post(x,z,y+.874+h,.068,.044,co,'litWall',8);oval(x,y+.944+h,z,.044,.044,shade(co,1.135),'litWall',8)
    }
   }
  }
 }
 for(let i=-5;i<=5;i++){
  const X=i*2.748,[u,v]=P(X,1.281+Math.sin(i*.97)*1.263);
  if(i===0)continue;
  post(u,v,y+3.101,.921,.014,brass,'fine',5);
  for(let e=0;e<10;e++){
   const point=t=>[u+Math.sin(t*PI/5)*(t%2?.177:.388),y+3.071+Math.cos(t*PI/5)*(t%2?.177:.388),v+.053*Math.sin(t*PI/5)];
   quad([[u,y+3.071,v],point(e),point(e+1)],i%2?'#ffd57a':'#a4e4ea','two')
  }
 }
 h.mark('孩子王 · 童车与积木',.196,2.72,-.633,-.033)
}
function meal(k,h,u,v,hot,j){
 const {S,B,P,Q,line,y}=h;
 const dishes=['#b44229','#916136','#bf8536','#67823e','#e3a453','#c5ac73'];
 S(u,.423,v,2.839,.846,1.516,hot?'#b9936d':'#936643','deckTimber');
 B(u,.856,v,2.953,.088,1.621,hot?'#faf1df':'#dfc09a');
 for(let side of [-1,1]){
  const X=u+side*1.816;
  S(X,.322,v,.561,.651,1.664,hot?'#924b33':'#486351','litWall');
  B(X+side*.212,.864,v,.188,.747,1.665,hot?'#ba6753':'#466654');
  h.chair(X,v,u,v,X,v-Math.sign(v)*1.427,1.394);
  for(let i of [-1,1]){
   const a=u+side*1.073,b=v+i*.398,[m,n]=P(a,b);
   diskTop(m,y+.917,n,.182,.044,paper,'litWall',14);oval(m,y+.966,n,.121,.121,'#e4d7c0','litWall',12);
   line(a-.139,.968,b+.141,a+.149,.968,b+.141,.01,oak);
   line(a-.139,.968,b+.171,a+.149,.968,b+.171,.01,oak)
  }
 }
 const [x,z]=P(u,v);
 if(hot){
  diskTop(x,y+.907,z,.564,.144,'#a99e86','litWall',22);
  oval(x,y+1.061,z,.502,.502,'#ac351c','litWall',26);
  for(let t of [0,PI/2])line(u-.516*Math.cos(t),1.082,v-.516*Math.sin(t),u+.516*Math.cos(t),1.082,v+.516*Math.sin(t),.027,'#d5c7b4');
  for(let i=0;i<21;i++){
   const a=i*2.4,R=(i%3+1)*.139;
   diskTop(x+R*Math.sin(a),y+1.062,z+R*Math.cos(a),.023+i%4*.017,.022,i%4===1?'#f4d9a4':dishes[i%6],'litWall',6)
  }
 }else{
  for(let i=0;i<3;i++){
   const X=x+.479*Math.cos(i*TAU/3),Z=z+.388*Math.sin(i*TAU/3);
   diskTop(X,y+.91,Z,.273,.051,paper,'litWall',16);
   for(let b=0;b<11;b++){
    const a=b*2.42,R=(b%5)*.039;
    diskTop(X+R*Math.sin(a),y+.966,Z+R*Math.cos(a),.071,.052+b%3*.025,dishes[(j+i+3)%6],'litWall',6)
   }
  }
 }
 post(x,z,y+2.777,1.279,.019,bronze,'fine',5);
 beam([x,y+2.534,z],[x,y+2.849,z],.422,.113,hot?red:pine,'litWall',18);
 oval(x,y+2.528,z,.424,.424,warm,'litDecor',18)
}
export function restaurant(k,y,hot=false){
 const h=store(k,hot?{x:-53.96,z:-66.302,y,w:30.92,d:9.83,a:PI/2,name:'海底捞火锅',subtitle:'4F   ·   餐饮',id:107,floor:4,tone:'#ad352b'}:
 {x:39.376,z:-114.214,y,w:32.194,d:9.746,a:0,name:'小菜园',subtitle:'13 号楼   B-308 — B-312',id:108,floor:3,tone:'#30584b'});
 const {B,S,label,line,P,Q,f,L}=h;
 const C=hot?'#9c493b':pine;
 label(hot?'火锅 · 小料台':'新徽菜',L*.68,3.657,f+.351,4.351,.487,null,'#ffdd99');
 for(let side of [-1,1]){
  for(let j=0;j<2;j++){
   const u=side*(4.678+j*6.178);
   for(let i of [-1,1])meal(k,h,u,i*2.228,hot,j+1+(side===1?2:0))
  }
  for(let j=0;j<2;j++){
   const u=side*(7.71+j*6.122),v=2.524;
   B(u,.927,v,.133,1.886,2.742,oak);
   for(let i=-3;i<=3;i++)B(u,2.547,v+i*.394,.069,1.534,.069,'#a47b50');
   B(u,3.33,v,.143,.092,2.887,bronze)
  }
 }
 S(0,.594,-3.574,5.064,1.193,1.464,'#a15c35','deckTimber');
 B(0,1.217,-3.567,5.265,.098,1.567,'#ddd5bc');
 B(0,2.655,-4.466,5.46,1.22,.154,C);
 label(hot?'自助小料台':'明档小厨',0,2.671,-4.372,4.669,.779,null);
 for(let i=-4;i<=4;i++)for(let e of [-1,1]){
  const [x,z]=P(i*.528,-3.549+e*.326);
  diskTop(x,y+1.274,z,.216,.082,'#e2dbca','litWall',13);
  oval(x,y+1.362,z,.19,.19,colour[(i+6+e)%7],'litWall',12)
 }
 for(let i=-5;i<=5;i++){
  if(!i)continue;
  const u=i*2.57;
  B(u,2.459,-4.682,2.31,1.676,.11,oak);
  const [X,Z]=P(u,-4.617);
  labelFace('mallCards',hot?9:7,X,y+2.436,Z,1.168,1.578,hot?PI/2:0)
 }
 h.mark(hot?'火锅与小料台':'小菜园 · 堂食',-.425,.675,.986,-.124)
}
export function ceilingFlowers(k,y){
 // Petal clusters, alternating colours and a polished brass rim.
 for(let side of [-1,1])for(let j=0;j<6;j++){
  let X=side*(29.484+j%2*11.682),Z=-45.297-j*10.628,R=1.08+j%3*.16;
  post(X,Z,y+3.877,1.123,.014,brass,'fine',5);
  for(let i=0;i<6;i++){
   let a=TAU*i/6,c=colour[(j+3)%7],b=i%2?shade(c,1.36):c;
   let A=(u,v,h)=>[X+R*(u*Math.sin(a)+v*Math.cos(a)),y+3.813+h,Z+R*(u*Math.cos(a)-v*Math.sin(a))];
   for(let n=0;n<10;n++){
    let f=t=>A(.65+.548*Math.cos(t),.35*Math.sin(t),.151+.132*Math.cos(t));
    const d=n*TAU/10,e=(n+1)*TAU/10;
    quad([A(.641,0,.066),f(d),f(e)],b,'two');
    beam(f(d),f(e),.021,.021,'#ffe7c5','litDecor',4)
   }
  }
  diskTop(X,y+3.739,Z,.266,.142,'#ffdf93','litDecor',16)
 }
 k.name('繁花似锦 · 花灯回廊',31,-68,18,59,y);
 k.mark('花灯回廊',28.118,-41.751,.061,.238,y)
}
