// Original material studies. Lighting and perspective stay live: the painted
// layers describe surfaces and interior contents, not photographed buildings.
import {canvas,grain} from './gfx.js';
import {seeded,TAU} from './layout.js';
function kit(g){
 const R=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};
 const ramp=(x,y,a,b,...stops)=>{
  let k=g.createLinearGradient(x,y,a,b);
  for(let i=0;i<stops.length;i++){
   const s=stops[i];k.addColorStop(typeof s==='string'?i/(stops.length-1):s[0],typeof s==='string'?s:s[1])
  }
  return k
 };
 const band=(x,y,w,h,...stops)=>R(x,y,w,h,ramp(x,y,x,y+h,...stops));
 const path=(points,c,w=1)=>{g.strokeStyle=c;g.lineWidth=w;g.beginPath();points.forEach(([x,y],j)=>j?g.lineTo(x,y):g.moveTo(x,y));g.stroke()};
 return {R,ramp,band,path}
}
// A window has a metal reveal, hopper light, sliding panes, and one of
// several ways to see into a shaded room. One atlas is shared by all floors.
function glazing(g,x,y,w,h,n,r,kind){
 const {band,R,ramp,path}=kit(g),open=kind===3||r()<.17,screen=r()<.42,fold=r()<.46;
 const c=['#71858b','#79848c','#56656a','#758386','#8e9b9f','#728487'][~~(r()*6)];
 const color=['#ede2cb','#bfc9b7','#dfd3ca','#d5d6d5','#829e9a','#a1bac1'][~~(r()*6)];
 const trim=kind===2?'#88979c':kind===4?'#68757c':kind===1?'#aeb2ab':'#c6c8c2';
 const k=w/n,H=y+.235*h,dx=kind===5?.83:1;
 g.save();g.translate(x,y);g.beginPath();g.rect(0,0,w,h);g.clip();
 band(0,0,w,h,'#20282f',c,'#3e4d53','#233238');
 const shift=~~(r()*4);
 for(let j=0;j<n;j++){
  let a=j*k,cut=r()>.65,off=j===n-1||j===0;
  R(a,0,k,h,'rgba(8,14,16,'+(.04+.24*r())+')');
  if(cut){
   R(a,k*.03,k,h,'#24303448');
   R(a+3,h*.25,k*.86,h*.63,'#29363c6b')
  }
  const t=.265*h;
  if(r()<.51)R(a+5,.12*h,k*.75,1.3,'#c1cdc8a9');
  if((j+shift)%3===0||cut)R(a+3,h*.72,k-3,h*.28,'#1d282cb2');
  R(a,.68*h,k,h*.026,'#afc3c328');
  for(let q=0;q<5;q++){
   const A=a+(q+.03)*k/5,m=h*(.03+r()*.124);
   R(A,.814*h-m,k*(.09+r()*.091),m,r()>.67?'#92989648':'#15242e6c')
  }
  if(off&&fold||r()<.19){
   const l=(.18+r()*.81)*k,b=j===0?a:a+k-l;
   g.save();g.globalAlpha=.36+r()*.38;R(b,t,l,h-t,color);
   for(let z=0;z<l;z+=Math.max(2.7,w/94)){
    const p=b+z,v=Math.max(2.7,w/94);
    R(p,t,v,h-t,ramp(p,t,p+v,t,'#191f2287','#fbf0e44d','#2f32361a'))
   }
   g.restore()
  }else if(screen&&r()<.72){
   const hh=(.22+.51*r())*h;
   R(a,t,k,hh,'#a7b0aeb0');
   for(let d=0;d<hh;d+=Math.max(2.5,h/39))R(a,t+d,k,.86,'#1821255f');
   R(a,t+hh,k,1.7,'#d1d0c6')
  }
  if(open&&j===shift%n){
   const sx=a+(j%2?.024:.21)*k,sw=k*(.556+r()*.206);
   band(sx,t,sw,h-t,'#131a1e','#20292c','#11181d');
   R(sx+sw*.062,t+h*.19,sw*.83,h*.345,'#46515363');
   R(sx+sw*.062,t+h*.31,sw*.83,h*.024,'#151d25ae');
   R(sx+sw*.08,h*.786,sw*.73,h*.104,'#63584c86');
   R(sx+sw,t,dx*2.8,h-t,'#d4d5cc');R(sx+sw+2,t,1.5,h-t,'#232c2e')
  }
  if(r()>.74)R(a,.027*h,k,.191*h,'#cdd2ce3d');
  if(r()>.79){
   let g0=h*.645;
   R(a+1.3,g0,2.7,h*.093,'#2a3234');R(a+1.9,g0,1.1,h*.077,'#b7bab2')
  }
 }
 const th=Math.max(2,w/(n*29));
 for(let j=0;j<=n;j++){
  let a=j*k-th*.5;
  R(a+.77*th,.05,th*1.54,h,'#0f171b87');R(a,0,th,h,trim);R(a,0,th*.31,h,'#eef1e9')
 }
 for(let y of [0,h*.227,h-th]){
  R(0,y+th*.62,w,th,'#1a242882');R(0,y,w,th,trim);R(0,y,w,th*.33,'#e6ebe5')
 }
 band(0,0,w,h*.255,'#10131b89','#18191f00');
 R(0,h*.945,w,h*.05,'#8a98964c');g.restore()
}
function runoff(g,x,y,w,h,r,force=1){
 const {band}=kit(g);
 for(let j=0;j<10;j++){
  let a=x+w*(r()**2.6*(r()<.5?1:-1)+1)*.5;
  const length=(.17+r()*.83)*h;
  band(a,y,.46+w*.29*r(),length,'rgba(57,48,43,'+(.13*r()*force)+')','#39362e00')
 }
}
export function campusBays(){
 const r=seeded(1281237);
 return canvas(2048,1024,(g,w,h)=>{
  for(let i=0;i<16;i++){
   const x=i%4*512,y=~~(i/4)*256;
   g.save();g.translate(x,y);
   const {R,band}=kit(g);
   R(0,0,512,256,'#878c87');glazing(g,5,5,502,242,4,r,i%5?5:3);
   band(0,0,512,41,'#0a151b64','#181e2100');
   R(0,245,512,8,'#c8c7bc');R(0,248,512,6,'#93988f');
   R(4,225,503,3,'#2d3940ad');R(4,223,503,2,'#adbbb7');
   g.restore()
  }
  grain(g,w,h,7,r)
 })
}
function cladding(g,type,i,j,r){
 const {R,band,path}=kit(g),m=192;
 const facade=['#e8e7e1','#e2e0d8','#587072','#d2d7d4','#e4e2dc','#e8e9e5'][type];
 R(0,0,m,m,facade);
 const tile=type===0||type===4||type===5;
 if(tile){
  const s=type===4?32:16;
  for(let k=0;k<m;k+=s){
   R(k,0,.94,m,'#312f2920');
   for(let y=0;y<m;y+=s*.5)if(r()<.24)R(k,y,s,s*.5,'rgba(67,69,60,'+(.038*r())+')')
  }
  for(let y=0;y<m;y+=s*.5)R(0,y,m,.73,'#413f391c')
 }
 if(type!==2){
  band(0,0,m,11,'#574f4933','#635a5000');
  R(0,0,m,1.6,'#514d4925');
  R(0,2,m,.95,'#f6f6f3b9')
 }
 if(type===2){
  glazing(g,0,0,192,167,2,r,type);R(0,166,m,26,'#41525a');R(0,166,m,3,'#263238');
  R(0,0,3,m,'#c1c7c2');R(0,188,m,4,'#91a1a5');
  return
 }
 if(type===5){
  if(i===0||i===5){R(i===5?176:0,0,16,m,'#746b6315');return}
  if(i!==1&&i!==4)return;
  if(j%3===0)R(0,0,m,5,'#c8c4b9');
 }
 const x=type===3?11:type===1?9:type===5?66:type===4?42:31,
  y=type===3?26:type===1?22:type===4?32:30,w=192-x*2,h=type===3?46:type===1?127:type===5?85:type===4?92:103;
 R(x-5,y-4,w+10,h+9,'#827e76');
 R(x-4,y-2,w+8,h+6,'#bec0ba');
 R(x-2,y-2,w+4,h+4,'#3a3e3e');
 glazing(g,x,y,w,h,type===5?2:type===1||type===3?4:3,r,type);
 band(x-5,y+h+3,w+12,12,'#2d2d2980','#423d3600');
 R(x-5,y+h+2,w+10,3.42,'#e7e7e1');
 R(x-5,y+h+5.4,w+10,1.6,'#b1afab');
 for(let a of [x-5,x+w-8])runoff(g,a,y+h+6,15,42,r,1);
 if(type===1){
  if(i!==2&&i!==3){
   R(0,130,192,47,'#3941425d');
   for(let k=0;k<19;k++){
    R(k*10.66,130,1.7,44,'#384045');R(k*10.66+.6,130,.7,44,'#929ca1')
   }
   R(0,129,192,3,'#2d3536');R(0,128,192,1.4,'#94a098');
   R(0,174,192,13,'#c3beb1');R(0,174,192,3,'#eeeee9');R(0,187,192,5,'#8b8983')
  }else{
   R(0,170,192,22,'#77776e43');R(0,166,192,3,'#6e6d6326')
  }
 }else if(type===3){
  for(let y=85;y<m;y+=10)R(0,y,m,1.8,'#686e7216');
  for(let x=3;x<m;x+=16)R(x,77,2,m-77,'#5058612f')
 }else if(type===4){
  R(1,0,6,192,'#4d484028');R(5,0,2,192,'#f8f7ee');
  R(0,167,192,10,'#baa8904d');R(0,178,192,6,'#70665440')
 }
 if(type!==3&&type!==5&&type!==1&&r()<.48){
  const X=r()<.55?19:120,Y=144;
  R(X+4,Y+3,49,32,'#494d485e');R(X,Y,48,30,'#deded5');
  R(X+2,Y+26,45,3,'#c8c8bd');
  g.beginPath();g.arc(X+16,Y+14,11,0,TAU);g.fillStyle='#606763';g.fill();
  for(let n=0;n<9;n++)R(X+5,Y+6+n*2,22,1,'#aeb6af');
  R(X+33,Y+6,11,3,'#455254');R(X+35,Y+20,7,2,'#908f84')
 }
}
export function cityWall(type){
 const r=seeded(583612+type*2521);
 return canvas(1152,1152,(g,w,h)=>{
  for(let j=0;j<6;j++)for(let i=0;i<6;i++){
   g.save();g.translate(i*192,j*192);g.beginPath();g.rect(0,0,192,192);g.clip();
   cladding(g,type,i,j,r);g.restore()
  }
  grain(g,w,h,type===2?5:10,r)
 })
}

