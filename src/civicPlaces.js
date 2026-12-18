// An explicit assignment per frontage. A street image is not a commercial
// texture; the repainted boards contain place names only, never contact details.
// Offsets in the survey are WORLD east (+x) / south (+z). No closest-roof fallback.
import data from './civicData.json';
import {jyFrontage} from './jinyuFrontPlan.js';
import jySouthRoofs from './jinyuSouthRoofs.json';
import jyWings from './jinyuWings.json';
import {PI} from './layout.js';
import {mats} from './gfx.js';
import {planar} from './streetLife.js';
import {atlas,nightPaint,F} from './urbanPaint.js';
import {closestRoad} from './town.js';
const dir={N:PI,S:0,E:PI/2,W:-PI/2},byKey=new Map(),capacity=60;
const local=data.filter(q=>q.local);
export const customFronts=key=>data.filter(q=>q.custom===key);
const bankNames={'中国银行':'BANK OF CHINA','中国农业银行':'AGRICULTURAL BANK OF CHINA','中国建设银行':'China Construction Bank','中国工商银行':'ICBC','兴业银行':'INDUSTRIAL BANK','平安银行':'PING AN BANK','中国邮政储蓄银行':'POSTAL SAVINGS BANK OF CHINA'};
const short={'中国银行':'中行','中国工商银行':'工行','中国农业银行':'农行','中国建设银行':'建行','中国邮政储蓄银行':'邮储银行邮政储蓄','江苏大丰农村商业银行':'农商行','大丰区交通运输局':'交通局','GIANT':'捷安特','中国联通':'联通营业厅','中国电信':'电信大楼'};
for(let [i,q]of data.entries()){
 q.tint='address'+Math.floor(i/capacity);q.number=i%capacity;
 if(q.local||q.custom)continue;
 const key=q.x+','+q.z;
 if(!byKey.has(key))byKey.set(key,[]);
 byKey.get(key).push(q)
}
export function civicPaint(){
 if(mats.address0)return;
 for(let p=0;p<data.length;p+=capacity){
  const rows=data.slice(p,p+capacity);
  nightPaint(atlas(rows[0].tint,[3,Math.ceil(rows.length/3),672,135],rows.map(q=>q.board||q.name),(g,w,h,name,i)=>{
   const q=rows[i],sub=q.proof&&bankNames[name];
   // Draw a tall projecting sign down the LONG side of the existing
   // texture. Otherwise six characters share only 135 pixels vertically
   // and the horizontal minification filter blurs the entire line.
   if(q.vertical){g.translate(w,0);g.rotate(PI/2);[w,h]=[h,w]}
   g.fillStyle=q.bg;g.fillRect(0,0,w,h);
   const glaze=g.createLinearGradient(0,0,0,h);
   glaze.addColorStop(0,'#fff2');glaze.addColorStop(.286,'#fff0');glaze.addColorStop(.95,'#17120a13');glaze.addColorStop(1,'#100e093b');
   g.fillStyle=glaze;g.fillRect(0,0,w,h);
   if(!q.proof){g.fillStyle='#e1e3ce';g.fillRect(19,11,5,h-22)}
   // The atlas cells share a resolution, not a physical aspect ratio. Typeset
   // in units of board height so 20 m fasciae do not squash or stretch the glyphs.
   const W=q.proof?q.w:Math.min(q.w,1.12*q.name.length+.62),H=q.proof?q.height:Math.min(q.height,.798);
   const logical=Math.max(.28,(W-.022)/H)*h;
   g.save();g.scale(w/logical,1);
   if(q.vertical){
    g.fillStyle=q.fg;g.font='bold '+Math.floor(Math.min(logical*.78,h*.888/name.length))+'px KaiTi,STKaiti,'+F;
    for(let j=0;j<name.length;j++)g.fillText(name[j],logical/2,(j+.55)*h/name.length);
    g.restore();return
   }
   const line=name==='中国银行'||name==='中国农业银行'&&q.road==='大华路';
   if(sub){
    g.fillStyle=name.includes('邮政')?'#a3be39':name.includes('建设')?'#b2d6e6':name.includes('农业')?'#197563':name.includes('平安')?'#df713b':'#8b2f42';
    g.fillRect(0,h-12,logical,8.5)
   }
   g.shadowColor='#161b1d52';g.shadowOffsetY=1.7;g.shadowBlur=1.2;g.fillStyle=q.fg;
   const spacing=sub?.086:.102;
   function lettering(txt,sz,y,weight='700',family=F){
    const chars=Array.from(txt);
    g.font=weight+' '+sz+'px '+family;
    const widths=chars.map(ch=>g.measureText(ch).width);
    const gap=sz*spacing,span=widths.reduce((a,b)=>a+b,0)+gap*(chars.length-1);
    let x=(logical-span)/2;
    for(let j=0;j<chars.length;j++){g.fillText(chars[j],x+widths[j]/2,y);x+=widths[j]+gap}
   }
   if(q.id==='shop-1912-1176-E-14.83'){
    // Deep blue lettering, oval emblem and short English baseline on
    // one plain white band. No red baseline from the generic bank kit.
    g.fillStyle=q.bg;g.fillRect(0,0,logical,h);
    const cx=logical/2-2.07*h,cy=.51*h;
    g.beginPath();g.ellipse(cx,cy,.497*h,.329*h,-.193,0,2*PI);g.strokeStyle=q.fg;g.lineWidth=h*.083;g.stroke();
    g.beginPath();g.ellipse(cx,cy,.241*h,.124*h,-.25,0,2*PI);g.lineWidth=h*.067;g.stroke();
    g.translate(.287*h,0);g.fillStyle=q.fg;
    lettering(name,.616*h,h*.393,'800','KaiTi,STKaiti,'+F);
    g.font='bold 21px Georgia,serif';g.fillText('INDUSTRIAL BANK CO.,LTD.',logical*.5,h*.82,2.709*h)
   }else if(line){
    const bof=name==='中国银行',cn=Math.min(78,logical/(bof?14.4:10.9)),en=cn*(bof?.722:.88),e=bof?sub:'ABC';
    const f1='700 '+cn+'px '+(bof?'KaiTi,STKaiti,':'')+F,f2='bold '+en+'px Georgia,serif';
    g.font=f1;const a=g.measureText(name).width;g.font=f2;const b=g.measureText(e).width;
    let l=(logical-a-b-cn*.78)/2;
    g.textAlign='left';g.font=f1;g.fillText(name,bof?l:l+b+cn*.78,h*.505);
    g.font=f2;g.fillText(e,bof?l+a+cn*.78:l,h*.496);
   }else{
    const sz=Math.max(9,Math.min(sub?62:q.proof?83:74,logical*.846/(name.length*(1+spacing))));
    lettering(name,sz,sub?h*.385:h*.53,q.proof?'700':'500');
    if(sub){
     g.shadowBlur=0;g.shadowOffsetY=0;
     g.font='600 '+Math.min(24,sz*.38)+'px Arial';g.fillText(sub,logical*.5,h*.744,logical*.874)
    }
   }
   g.restore()
  }),.814);
  const tall=rows.flatMap((q,i)=>q.vertical?[i]:[]);
  if(tall.length)mats[rows[0].tint].userData.portrait=new Set(tall)
 }
}
function put(P,q){
 let {w,y,height:H,depth:d}=q;
 if(!q.proof){w=Math.min(w,1.12*q.name.length+.62);H=Math.min(H,.798)}
 P.B(0,y,d-.157,w,H+.06,.301,'#524f47','fine',true);
 P.A(q.tint,q.number,0,y,d,w-.022,H);
 P.B(0,y+H/2+.027,d-.034,w+.016,.038,.114,'#bdbaac');
 if(q.kind==='bank'&&q.proof&&y<5&&q.id!=='shop-1912-1176-E-14.83'){
  const low=y-H*.5;
  P.B(0,y-H/2-.042,d-.019,w-.065,.06,.157,'#dad5c7','fine',true);
  P.B(0,y-H/2-.078,d-.017,w-.211,.021,.085,'#ffe4b7','litDecor',true);
  const count=Math.max(3,Math.round(w/2.82)),unit=w/count;
  for(let j=0;j<count;j++){
   const u=unit*(j+.5)-w/2;
   P.B(u,low*.5,.132,unit-.056,low,.081,'#635f53');
   P.F(u,low*.5+.08,.18,unit-.213,low-.262,'#91a5af','screenGlass');
   P.B(u-unit*.5,1.55,.196,.211,2.884,.247,'#beb2a0');
   P.B(u+.013,1.516,.224,.048,2.746,.092,'#5a5b53');
   P.B(u,1.141,.244,unit-.15,.085,.046,q.bg);
   if(j===Math.floor(count/2))for(let s of [-1,1])P.B(u+s*.106,1.224,.313,.03,.713,.059,'#c0b59e')
  }
 }
}
// Keep the loader's supports, balcony slabs and speculative awnings out
// of real lettering. A public-service plaque does not imply a shopfront.
export function surveyBand(b){
 const rows=byKey.get(b.x+','+b.z);if(!rows)return null;
 const low=rows.filter(q=>q.y<4.84&&!q.vertical);
 if(!low.length)return null;
 const service=low.every(q=>q.kind==='school'||q.kind==='civic');
 return {service,level:Math.max(4.26,...low.map(q=>q.y+q.height*.5+.284)),
  soffit:Math.min(2.846,...low.map(q=>q.y-(q.proof?q.height:Math.min(.798,q.height))*.5-.176))}
}
// Street signs can also occupy an upper storey. Reserve their actual wall
// only; the other three elevations may retain balconies and service stacks.
export function highFascia(b,side){
 const rows=byKey.get(b.x+','+b.z);if(!rows)return 0;
 let top=0;
 for(const q of rows)if((q.y>=4.84||q.vertical)&&q.side==='SENW'[side])
  top=Math.max(top,q.y+(q.proof?q.height:Math.min(.798,q.height))*.5+.36);
 return top
}
export function paintFronts(b){
 const list=byKey.get(b.x+','+b.z);if(!list)return;
 for(const q of list)put(planar(q.fx,q.fz,dir[q.side]),q)
}
export function compoundFronts(kit){
 for(let q of local)if(q.localSite===kit.s.id&&!jyFrontage(q)){const p=kit.s.local(q.fx,q.fz);put(planar(p.x,p.z,dir[q.side]-kit.s.rot),q)}
}
// Stand in front of (rather than behind) the existing tree row. These
// are player locations only; no changes to the shop or the street geometry.
// [perpendicular pavement distance, optional signed distance along front].
// The printed surface projects in front of its shell. Aim at the former,
// not at the masonry behind it. Only the arrival changes; see crownSightlines.
const clearReach={
 // North service road: the shop behind the shallow garage has to be seen
 // from its own forecourt. Keep the public walk out of parked traffic.
 'shop-2236.6-2275.4735-S--0.16':[4.92],
 'shop-2208.5214-2254.8852-E--8.62':[4.256],
 'shop-2188.34-2288.5268-S-18.047':[5.926,.84],
 'shop-2210.5276-2171.5375-E-8.865':[3.62,.79],
 'shop-2232.3137-2294.9649-W-1.429':[5.7,-3.39],
 'shop-2490.27-2303.2035-S--3.94':[4.92],
 'shop-2263.31-2273.7887-S--0.29':[10.86],
 'shop-2096.22-2293.1078-S-0':[4.92],
 'shop-2188.34-2288.5268-S-21.386':[6.16],
 'shop-2188.34-2288.5268-S-24.64':[6.16],
 'shop-2352.06-2296.5212-S-0':[7.56],
 'shop-2449.6-2301.0414-S-2.532':[4.49],
 'shop-2552.52-2306.4528-S-0':[4.92],
 'shop-2724.535-939.32-N-3.917':[9.705],'shop-2724.535-939.32-N-11.878':[6.761],
 'shop-2771.2-939.31-N--12.235':[11.985],
 'shop-2771.2-939.31-N--12.115':[9.42],
 'shop-2771.2-939.31-N-14.374':[14.1,-1.72],
 'shop-2256.091-950.974-W-3.672':[4.48],
 'shop-2254.689-1017.082-W-3.508':[4.48],
 'shop-2061.24-929.35-N--1.09':[13.12,12.512],
 'shop-2907-638-W--31.755':[4.423],
 'shop-2625-129-E-5.75':[7.62],'shop-2608-191-E-0':[6.81],
 'shop-3850-462-S--9.18':[4.67],
 'shop-1380-766-N--1.7':[4.08,3.25],'shop-1949-538-E-6.81':[9.19],
 'shop-1748-915-N--6.01':[4.08],'shop-1748-915-N--15.68':[4.08],
 'shop-1911-1256-N-1.21':[3.42,.56],'shop-1911-1256-N-12.48':[4.49],
 'shop-1911-1256-N-19.58':[4.92],
 'shop-2154-485-N--9.9':[4.08],'shop-2154-485-N--2.8':[2.75,2.52],
 'shop-2282-486-N--4.42':[7.56,-1.81],'shop-2282-486-N--8.1':[6.16],
 'shop-2232-775-N-1.2':[5.49],'shop-2232-775-N--4.4':[3.18],
 'shop-2563-771-N--23.7':[2.75],
 'shop-2718--940-W-10.55':[8.34],'shop-2718--940-S--8.54':[4.92],
 'shop-2786--928-S-10.57':[4.08],'shop-2619--344-E-2.22':[5.49,6.36],
 'shop-2744--241-W--11.6':[3.09,-2.52],'shop-2744--241-W-7.14':[2.39,3.25],
 'shop-2745--200-W--5.8':[4.49],'shop-2700--200-S--8.6':[3.62,3.25],
 'shop-2743-502-N-9.94':[4.92],'shop-2743-502-N-15.67':[4.92],
 'shop-2868.98-948.074-N--20.13':[12.14],'shop-3025-794-W--5.31':[3.62,.64],
 'shop-3044-2408-N--16.34':[10.16],'shop-3346-181-E-1.1':[2.59,1.96],
 'shop-3448-526-N--31.1':[3.75,-1.68],'shop-3789-428-S--9.36':[6.8],
 'shop-3848-508-N-0.32':[5.59,8.12],'shop-3788-528-N-8.5':[6.16]
};
export const frontageViews=data.map(q=>{
 const {name,road,fx:x,fz:z}=q,a=q.angle??dir[q.side],dx=Math.sin(a),dz=Math.cos(a),stop=closestRoad(x,z,true,road)||closestRoad(x,z);
 const caption=road+' · '+(q.proof?(q.date?q.date+' 街景':'街景参考'):'地图标注');
 // The older Yuhong W. panorama between a verge tree and the restaurant
 // calls for the nearer of the two sidewalk views. Keep the tree and sign.
 // The west pharmacy's previous sightline landed against the 2016 side rail.
 const south=q.side==='N'&&(jySouthRoofs.some(([a,b])=>a===q.x&&b===q.z)||jyWings.south.some(([a,b])=>a===q.x&&b===q.z));
 // The eastern row has a shallow sidewalk. Do not use the generic search
 // offset, which would leave the player standing inside the parking stripe.
 const eastRow=q.localSite==='jy'&&(q.x===1839||q.x>=1807||q.x<1740);
 const seat=clearReach[q.id]??(jyFrontage(q)?[q.depth+Math.min(5.06,Math.max(3.92,.829*q.w))]:south||eastRow?[Math.min(eastRow?4.1:3.76,stop.d-stop.e.w*.5-.71)]:q.x===2277.924&&q.z===928.591&&q.side==='N'?[q.w>=6?3.4:3.18]:null);
 const reach=seat?.[0]??(q.x===1911&&q.z===1256?4.74:Math.max(4.48,Math.min(stop.d-1.25,q.w*.856+2.604)));
 const step=seat?.[1]??0,front=seat?reach-q.depth:reach;
 const jump={x:x+dx*reach+dz*step,z:z+dz*reach-dx*step,yaw:Math.atan2(-dx*front-dz*step,dz*front-dx*step),pitch:Math.min(.89,Math.atan2(seat?q.y-1.76:Math.max(1.32,q.y-1.64),Math.hypot(front,step)))};
 return {name,x,z,stop,road,jump,caption,civic:q.id,terms:(q.localSite==='jy'&&name==='钱龙汽修'?'钱龙汽车服务':short[name]||'')+road+name+name+road,kind:q.kind,sourceLevel:q.proof?'street':'map',date:q.date}
});

