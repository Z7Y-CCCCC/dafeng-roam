// A shop's department selects its 3-D goods, graphic identity and shelf art.
// Rows are art variants for generic departments, not a list of real tenants.
import {chunkGroup,box,beam,oval,ring,post,face,labelFace,PI,TAU,seeded,quad} from './siteKit.js';
export const departments=[
 0,1,0,1,12,8,1,10,2,3,2,3,3,6,4,8,
 4,5,5,5,2,4,5,5,7,11,7,9,7,7,6,9,
 10,10,11,6,4,7,7,5,6,9,7,7,11,11,7,11,
 9,5,4,11,2,8,4,7
];
export const dine=j=>j===6||j===7||j===9||j===11;
const silk='#fff3d5',ink='#343537',oak='#9d704c',gold='#c69853',day='#ffeece';
const hues=['#b54e33','#799b9b','#e4ac61','#466478','#c19558','#688948','#873a25','#f2d9bc','#858483','#e7ab96'];
const disk=(x,y,z,r,h,c,n=10)=>{post(x,z,y,h,r,c,'litWall',n);oval(x,y+h+.002,z,r,r,c,'litWall',n)};
function bread(x,y,z,r,c,len=1){
 beam([x,y,z],[x,y+.044,z],r*.76,r,c,'litWall',10);
 beam([x,y+.044,z],[x,y+.092,z],r,r*.72,'#e49c46','litWall',10);
 oval(x,y+.093,z,r*.72,r*.72,'#efb358','litWall',10);
 for(let j=-1;j<=1;j++){
  const a=x+j*.041;
  beam([a-.026,y+.093,z-.03],[a+.026,y+.093,z+.03],.008,.008,'#fff0b1','fine',4)
 }
}
function bowl(x,y,z,r,color,j){
 beam([x,y,z],[x,y+.133,z],r*.531,r,color,'litWall',12);
 oval(x,y+.134,z,r*.96,r*.96,'#f2c785','litWall',12);
 ring(x,y+.138,z,r*1.02,r*1.02,r*.91,r*.91,silk,'litWall',0,TAU,12);
 for(let a of [0,1,2,3,4,5]){
  let u=x+r*.52*Math.cos(a*2.4),v=z+r*.49*Math.sin(a*2.4);
  oval(u,y+.139+a*.0005,v,r*.254,r*.174,a%3===0?'#994520':a%2?'#fff8cd':'#689536','litWall',6)
 }
 for(let k of [-1,1])beam([x-.1,y+.156,z+.082+k*.009],[x+.145,y+.159,z-.074+k*.009],.005,.005,oak,'fine',4)
}
function bouquet(x,y,z,i){
 const c=['#d3816d','#d7d8bf','#84b4a6','#d3aa6e'][i%4];
 beam([x,y,z],[x,y+.252,z],.113,.149,c,'litWall',8);disk(x,y+.228,z,.156,.047,c,8);
 for(let n=0;n<9;n++){
  let a=n*2.399,r=.069+.114*(n%3)/2,X=x+Math.cos(a)*r,Z=z+Math.sin(a)*r,h=y+.455+.21*(n%4)/3;
  beam([x,y+.239,z],[X,h,Z],.009,.006,'#476842','fine',4);
  beam([X,h-.044,Z],[X,h+.029,Z],.057,.079,['#eb7856','#efb591','#ffc23a','#d7606d','#fff3cc'][(i+Math.floor(n/4))%5],'litWall',6);
  oval(X,h+.031,Z,.064,.063,'#fadb95','litWall',6);
  quad([[X,h-.22,Z],[X+.049,h-.17,Z-.083],[X+.091,h-.075,Z-.128],[X+.017,h-.119,Z-.047]],'#709755','two')
 }
}
function tradeCounter(x,j,r){
 const pick=()=>hues[~~(r()*hues.length)];
 if(j===0||j===1){
  box(x,1.311,.79,1.821,.426,1.537,'#bddbe3','clearPane');
  for(let i=0;i<3;i++)for(let k=0;k<3;k++){
   const X=x+(i-1)*.546,Z=.785+(k-1)*.453;
   box(X,1.132,Z,.416,.085,.351,j?'#28414e':'#66382e','litWall');
   ring(X,1.181,Z,.129,.118,.103,.095,j?'#f7f8e8':'#ffce66','litDecor',0,TAU,16);
   box(X,1.193,Z+.111,.053,.038,.052,'#fff5e0','litDecor')
  }
 }else if(j===2||j===3){
  const c=pick();post(x,.759,1.09,.368,.031,gold,'fine',6);
  box(x,1.795,.773,.526,.753,.251,c,'litWall');box(x,2.14,.777,.69,.112,.262,c,'litWall');
  post(x,.754,2.163,.163,.105,'#e1c795','litWall',8);
  for(let a of [-1,1])beam([x+a*.219,2.137,.76],[x+a*.465,1.756,.78],.104,.082,c,'litWall',7);
  box(x,1.842,.905,.025,.634,.011,silk,'fine');
  for(let n=0;n<4;n++)box(x,2.072-n*.134,.917,.035,.034,.018,gold,'litWall');
  for(let a of [-1,1])for(let n=0;n<3;n++)box(x+.554*a,1.121+n*.069,1.051,.507,.062,.427,pick(),'litWall')
 }else if(j===4){
  for(let i=0;i<10;i++){
   let n=x-.698+i*.154,h=.35+.133*r();
   box(n,1.094+h*.5,.372,.134,h,.355,pick(),'litWall');
   box(n,1.087+h*.5,.554,.058,h*.59,.014,silk,'litWall')
  }
  for(let a=-1;a<=1;a++)for(let i=0;i<4;i++){
   box(x+.528*a,1.122+.071*i,1.176,.44,.058,.556,silk,'litWall');box(x+.528*a,1.151+.071*i,1.176,.446,.021,.563,pick(),'litWall')
  }
 }else if(j===5){
  for(let a=-1;a<=1;a++)for(let t=-1;t<=1;t++){
   let X=x+a*.498,Z=.81+t*.421;
   const c=pick();box(X,1.224,Z,.399,.272,.325,c,'litWall');
   for(let m of [-1,1])for(let n of [-1,1])disk(X+m*.099,1.354,Z+n*.068,.058,.054,c,6)
  }
 }else if(j===8){
  for(let m=-1;m<2;m++)for(let n=0;n<2;n++)bouquet(x+m*.549,1.103,.412+n*.786,~~(r()*8))
 }else if(j===12){
  for(let a=0;a<3;a++){
   let y=1.112+(2-a)*.135,z=.337+a*.454;
   box(x,y-.061,z,1.782,.12,.46,a%2?oak:'#b78a65','litWall');
   for(let i=-2;i<=2;i++){
    const u=x+i*.353,c=['#b8d7cc','#e7ba83','#eca9a7','#ababbf','#bcc3a9'][i+2];
    box(u,y+.126,z,.221,.234,.162,c,'litWall');box(u,y+.119,z+.085,.136,.126,.014,day,'litWall');
    box(u,y+.142,z+.094,.078,.015,.005,oak,'fine');box(u,y+.094,z+.094,.052,.009,.005,oak,'fine');
    post(u,z,y+.236,.053,.031,gold,'litWall',7);box(u,y+.317,z,.108,.064,.091,i%2?ink:gold,'litWall')
   }
  }
 }else if(j===10){
  for(let i=-1;i<2;i++){
   const X=x+.534*i;box(X,1.25,.704,.468,.369,.589,oak,'litWall');
   for(let n=0;n<7;n++){
    let c=pick();box(X,1.477+n*.011,1.076-n*.078,.421,.449,.042,c,'litWall')
   }
   box(X,1.511,1.116,.311,.262,.028,ink,'litWall');
   box(X,1.511,1.134,.152,.123,.019,day,'litWall')
  }
 }else if(j===11){
  for(let a=0;a<2;a++)box(x,1.143+a*.446,.779,1.813,.06,1.36,oak,'litWall');
  for(let u of [-1,1])for(let v of [-1,1])post(x+u*.821,.789+v*.617,1.12,.92,.018,oak,'fine',5);
  box(x,1.626,.795,1.825,.912,1.422,'#d5ecf5','clearPane');
  box(x,2.094,.795,1.857,.064,1.457,'#b28255','litWall');
  for(let a=0;a<2;a++)for(let i=0;i<4;i++)for(let n=0;n<2;n++)bread(x+(i-1.5)*.413,1.179+a*.451,.461+n*.633,.168,i%2?'#ae5f2b':'#e59f4b')
 }else if(j===7){
  for(let v=0;v<2;v++)for(let u=-1;u<=1;u++){
   box(x+.527*u,1.134,.442+.676*v,.485,.039,.568,oak,'litWall');
   bowl(x+.527*u,1.162,.442+.676*v,.198,v?'#b8503b':'#315269',j)
  }
 }else if(j===9&&x>0){
  box(x,1.384,.811,1.169,.513,.755,'#405357','litWall');
  box(x,1.508,.409,1.361,.663,.321,'#d2b179','litWall');
  box(x,1.654,1.213,1.198,.19,.225,'#bdb7ab','litWall');
  box(x,1.359,1.272,1.202,.409,.11,ink,'litWall');
  for(let i=-1;i<=1;i++){
   disk(x+.325*i,1.126,1.346,.091,.176,silk,9);
   post(x+.326*i,1.29,1.419,.145,.036,'#b4b2ac','fine',7);
   disk(x+.322*i,1.755,.762,.138,.291,'#473323',8)
  }
 }else{
  for(let t=0;t<3;t++)for(let m=0;m<4;m++){
   let u=x+(m-1.5)*.381,z=.348+t*.457,c=t===0?pick():silk;
   beam([u,1.108,z],[u,1.438,z],.084,.112,c,'litWall',9);disk(u,1.423,z,.119,.046,t%2?ink:'#5d8470',9);disk(u,1.212,z,.098,.108,oak,9);
   if(j!==9)post(u+.035,z,1.468,.173,.009,pick(),'fine',5)
  }
 }
}
let stock;
export function displays(pot,table){
 if(stock)return stock;
 stock=Array.from({length:13},(_,j)=>chunkGroup(()=>{
  const r=seeded(5512+j);
  for(let s of [-1,1]){
   const x=s*2.978;
   tradeCounter(x,j,r);
   for(let n=0;n<4;n++){
    let z=-2.114+1.427*n;post(x,z,3.299,.663,.014,ink,'fine',5);
    beam([x,3.326,z],[x,3.15,z],.061,.174,j%2?oak:gold,'litWall',9);
    box(x,3.138,z,.257,.047,.254,'#ffeeac','litDecor')
   }
  }
  if([8,4,10,9].includes(j))pot(1.948,0,-1.303,1.91);
  if(dine(j))table(0,0,-.339,j%2)
 },false));
 return stock
}
