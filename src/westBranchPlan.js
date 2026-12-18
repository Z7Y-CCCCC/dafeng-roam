// 北大街 stops on either side of 长安公园. Do not join them across the lake.
// The adjacent grey road curves around the north shore; the front doors
// use that curvature instead of the names on displaced satellite labels.
import D from './district.json';
const PI=Math.PI;
export const westBranchBlocks=[],westBranchLaneEdges=[];
const cache=new Map();
export function branchRoad(index){
 if(cache.has(index))return cache.get(index);
 const [i,j]=D.edges[index],A=D.verts[i],B=D.verts[j],a=Math.atan2(B[1]-A[1],B[0]-A[0]);
 const e={x:A[0],z:A[1],a,L:Math.hypot(B[0]-A[0],B[1]-A[1])};
 cache.set(index,e);return e
}
export function local(o,u,v,delta=0){
 const c=Math.cos(o.a),s=Math.sin(o.a);
 return {x:o.x+c*u-s*v,z:o.z+s*u+c*v,a:o.a+delta}
}
export const station=(i,t,d=0,turn=0)=>local(branchRoad(i),t,d,turn);
export function rect(o,W,D,h){
 const P=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([s,t])=>{let {x,z}=local(o,s*W/2,t*D/2);return [x,z]});
 const a=Math.abs(Math.sin(o.a)),b=Math.abs(Math.cos(o.a));
 return {...o,W,D,h,outline:P,w:W*b+D*a,d:W*a+D*b}
}
function custom(type,shape,flags){
 const b={i:46800+westBranchBlocks.length,k:0,westBranch:true,type,...shape,...flags};
 westBranchBlocks.push(b);return b
}
function room(type,o,W,D,H,opts){return custom(type,rect(o,W,D,H),opts)}
function oval(type,x,z,a,W,D,H,n){
 const o={x,z,a},b=rect(o,W,D,H);
 b.outline=Array.from({length:n},(_,i)=>{let t=2*PI*i/n,p=local(o,.5*W*Math.cos(t),.5*D*Math.sin(t));return [p.x,p.z]});
 return custom(type,b)
}
// North-side two independent buildings and a low curved return. Local +z
// points out at Beidajie. Paving and a drive separate the two shop rows.
const west=(t,d,a=0)=>station(1244,t,d,a);
const terraceA=room('firstRow',west(58.96,-32.0),51.2,17.48,13.01,{bays:7.5});
const terraceB=room('secondRow',west(141.76,-30.78),83.04,17.28,13.01,{bays:10});
const returnMid=west(33.36,-51.26);
{
 // One quarter circle from the street to the north return. The built mass
 // is clipped to the curved outer wall; no invisible rectangular corner.
 const r=28,pts=[[0,0],[0,r]];
 for(let j=1;j<=12;j++){let a=j*PI/24;pts.push([-r*Math.sin(a),r*Math.cos(a)])}
 const p=local(returnMid,-14,14),outline=pts.map(([u,v])=>{const {x,z}=local(returnMid,u,v);return [x,z]});
 custom('arc',{...rect(p,r,r,13.35),outline,c:returnMid,r})
}
room('westEnd',west(15.38,-78.45,PI/2),53.92,19.91,13.35,{bays:6});
room('westEnd',west(15.38,-153.32,PI/2),84.36,19.91,13.32,{bays:10});
room('kiosk',west(96.34,-28.32),6.71,9.76,3.486);
room('backRow',{x:-3693.58,z:2803.12,a:-1.419},82.27,17.84,12.86,{bays:10});
const short=room('turnShop',west(197.45,-33.34),18.53,19.39,6.55,{bays:2});
// The roadside concrete skeleton is in front of the existing high-rise
// shells from waterSport. The open recesses show why no retail is named.
for(const [t,w,pediment]of [[44.21,55,false],[111.31,69.41,true],[177.18,50.18,false]]){
 room('unclad',west(t,23.8,PI),w,15.9,9.21,{pediment})
}
const venueOrigin={x:-3636.52,z:2560.62,a:-.1548};
export const hotelBase=venueOrigin;
room('arch',venueOrigin,36.7,23.3,63.1);
for(const side of [-1,1]){
 room('hotel',local(venueOrigin,side*34.82,0),32.86,22.71,56.02,{edge:side});
 const end=local(venueOrigin,side*51.25,11.4,-side*.714);
 room('hotelWing',local(end,side*24.95,-11.07),49.79,21.88,51.54,{edge:side});
}
room('portico',local(venueOrigin,0,23.751),42.82,23.86,21.77);
room('banquet',{x:-3568.8,z:2544.29,a:-.882},49.79,19.12,15.91);
room('westPavilion',{x:-3745.69,z:2597.64,a:-.565},38.96,30.85,18.45);
room('incomplete',{x:-3814.54,z:2571.39,a:-.175},71.46,26.33,54.25);
room('incomplete',{x:-3858.1,z:2578.48,a:1.38},60.18,14.866,54.25);
oval('faceted',-3699.17,2684.05,.228,93.21,88.3,14.89,8);
room('business',{x:-3410.52,z:2516.03,a:.082},41.84,49.86,75.57);
room('businessAnnex',{x:-3366.68,z:2455.75,a:-.161},65.93,19.58,16.93);
room('admin',{x:-3230.53,z:2474.85,a:-.144},88.18,20.91,49.86);
room('lowAdmin',{x:-3280.26,z:2540.13,a:-.122},53.44,25.29,12.74);
room('lowAdmin',{x:-3235.66,z:2534.89,a:-.122},29.26,20.02,12.68);
room('lowAdmin',{x:-3178.36,z:2528.51,a:-.144},59.29,29.16,12.91);
// Public paths pass around, not through, the four waterfront structures.
oval('westRound',-3541.07,2901.09,-.577,52.01,31.51,13.33,32);
oval('eastRound',-3243.86,2809.65,.318,36.86,28.9,11.47,22);
oval('northRound',-3269.14,2722.52,.241,36.11,25.11,10.16,20);
room('hut',{x:-3605.63,z:2779.95,a:-.584},17.44,11.43,4.339);
room('hut',{x:-3221.03,z:2678.4,a:-.657},14.62,10.43,4.263);
export const eastStone=station(1243,-18.12,.24,-PI/2);
export const northStone={x:-3466.16,z:2617.32,a:PI-.184};
export const venueStone={x:-3624.72,z:2658.28,a:-.363};
// Keep the public map's road-oriented naming and the physical board at the
// same place. Only words legible in at least one shot are painted.
export const branchShops=[];
function board(b,j,name,photo,kind,fg='#f8f1e4',size=1,shift=0){
 const bay=b.W/b.bays,u=bay*(j+size/2-b.bays/2+shift),q=local(b,u,b.D/2+.31);
 branchShops.push({name,photo,kind,x:b.x,z:b.z,side:'S',u,w:bay*size-.954,height:1.035,y:4.241,angle:-q.a,worldX:q.x,worldZ:q.z,fg,bg:'#393134',custom:'westBranch',road:'北大街'})
}
// The longer fascia spans two shop bays. Text obscured by tree canopies
// and the smaller brand prefix above 牛肉汤面 cannot be filled in by guess.
board(terraceA,0,'中科大健康管理中心','southshops','service');
board(terraceA,1,'厚聚胜','southshops','food','#fff5de',2);
board(terraceA,3,'老潼关肉夹馍','newSign','food','#f8f4ec',.63);
board(terraceA,4,'东北菜','newSign','food');
board(terraceA,6,'牛肉汤面','portal','food','#dcac69');
board(terraceB,0,'快乐一厨','portal','food');
board(terraceB,1,'3 号餐厅','front','food');
board(terraceB,5,'山西刀削面','closer','food','#df846c');
board(terraceB,6,'兰州拉面','farther','food');
board(terraceB,8,'2 号餐厅','corner','food');
board(short,0,'心连心毛巾资料批发','corner','retail','#ffc34a');
const old=new Set([
 [-3619,2565],[-3685,2695],[-3770,2592],[-3864,2595],[-3381,2475],[-3729,2875],[-3402,2525],[-3165,2542],
 [-3228,2488],[-3274,2556],[-3259,2724],[-3535,2901],[-3691,2838],[-3689,2796],[-3244,2450],[-3241,2815],
 [-3708,2565],[-3530,2561],[-3552,2509],[-3331,2549],[-3825,2649],[-3861,2790],[-3739,2622],[-3569,2526],
 [-3448,2664],[-3340,2522],[-3559,2605],[-3691,2649],[-3229,2682],[-3520,2561],[-3676,2742],[-3762,2564],[-3559,2481]
].map(([x,z])=>x*10000+z));
export const westBranchReplaced=(x,z)=>x>=-3864&&x<=-3165&&z>=2450&&z<=2901&&old.has(x*1e4+z);
export const westBranchApproaches=[
 [1244,91.52,6.04],[1244,185.51,4.23],[1019,27.51,3.95],[1021,14.61,4.08],[1024,7.78,5.62],
 [1025,8.73,10.61],[1029,45.77,5.09],[1034,17.83,4.38],[1036,31.41,5.95],[1018,260.2,5.18]
].map(([i,t,r])=>{const {x,z}=station(i,t);return {x,z,r}});
// Direction is west-to-east around the top half of the pond. Gaps correspond
// to a crossing / a property entrance, never to each 40 m map vertex.
for(const side of [-1,1])for(let i=1019;i<=1036;i++){
 const L=branchRoad(i).L,lo=.68,hi=L-.68;
 let ranges=[[lo,hi]];
 if(i===1019)ranges=[[15.09,hi]];
 if(i===1021)ranges=[[lo,7.74],[21.8,hi]];
 if(i===1023)ranges=[[lo,hi-4.92]];
 if(i===1024)ranges=[[15.97,hi-12.25]];
 if(i===1025)ranges=[[23.98,hi]];
 if(i===1026)ranges=[[lo,hi-13.53]];
 if(i===1027)ranges=[];
 if(i===1028)ranges=[[21.06,hi]];
 if(i===1029)ranges=[[lo,35.16]];
 if(i===1030)ranges=[[6.72,hi]];
 if(i===1034&&side===1)ranges=[[lo,9.95],[23.1,hi]];
 if(i===1035)ranges=[[lo,hi-15.82]];
 if(i===1036)ranges=side===1?[[44.32,106.38],[113.68,166.54],[173.31,231.4]]:[[19.62,77.93],[84.54,142.86],[148.72,231.47]];
 for(const [start,end]of ranges)westBranchLaneEdges.push({index:i,start,end,side,inner:4.34,outer:5.83})
}
export function westBranchZone(x,z){
 if(x< -3959||x> -2831||z<2361||z>3078)return false;
 return x< -3660&&z>2670&&z<2991||x> -3665&&x< -3100&&z>2580||x>=-3152&&z>2488&&z<3002||
    (x+3637)**2+(z-2615)**2<84**2
}
// Main paved course only. Centres were compared with the open lake ring;
// small east paths under the canopy are omitted rather than filled in.
export const branchWalk=[
 [-3645.2,2878.6],[-3627.33,2865],[-3599.31,2831.1],[-3585.21,2815.95],[-3565.33,2800.89],[-3553.67,2787.31],[-3549.98,2767.04],[-3559.72,2733.12],
 [-3547.61,2714.06],[-3523.78,2698.97],[-3503.69,2692.61],[-3473.46,2697.11],[-3449.25,2701.63],[-3425.34,2691.71],[-3406.16,2674.67],
 [-3390.98,2646.24],[-3381.44,2633.99],[-3352,2629.9],[-3311.5,2655.83],[-3280.35,2673.46],[-3249.23,2697.6],[-3234.07,2720.43],
 [-3212.96,2738.23],[-3203.36,2761.6],[-3199.68,2802.04],[-3215.72,2838.34],[-3233.52,2871.49],[-3250.52,2901.19],[-3285.81,2921.35],
 [-3312.61,2954.25],[-3355.12,2976.82],[-3398.5,2991.8],[-3440.73,2986.8],[-3490.19,2972.17],[-3528.57,2950.93],[-3545.19,2933.72],[-3565.81,2927.88],
 [-3576.83,2912.47],[-3590.39,2897.66],[-3622.5,2901.78],[-3645.2,2878.6]
];
export const branchPaths=[
 [5.04,branchWalk],
 [4.882,[[-3652.4,2878.6],[-3645.2,2878.6]]],
 [4.636,[[-3635.37,2930.33],[-3614.29,2931.8],[-3590.39,2897.66]]],
 [4.78,[[-3647.32,2789.54],[-3605.61,2801.32],[-3585.21,2815.95]]],
 [4.21,[[-3594.62,2690.92],[-3574.63,2703.11],[-3559.72,2733.12]]],
 [6.832,[[-3483.3,2608.25],[-3478.26,2628.81],[-3473.23,2655.8],[-3473.46,2697.11]]],
 [6.86,[[-3454.28,2602.72],[-3448.28,2635.24],[-3435.97,2658.83],[-3425.34,2691.71]]],
 [4.42,[[-3381.44,2633.99],[-3374,2616.4],[-3373.46,2595.11]]],
 [4.71,[[-3207.22,2682.64],[-3220.46,2694.83],[-3234.07,2720.43]]],
 // Enter the two aisles between the east stone's lawn and the raised
 // square tree wells. The south side link joins beyond the last planter.
 [4.121,[[-3160.64,2745.35],[-3173.77,2749.18],[-3186.79,2750.59],[-3203.36,2761.6]]],
 [4.152,[[-3165.99,2726.85],[-3182.95,2731.75],[-3212.96,2738.23]]],
 [5.82,[[-3162.72,2765.17],[-3177.9,2757.19],[-3186.79,2750.59]]]
];
