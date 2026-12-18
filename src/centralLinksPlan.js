// 大新南路 · E840 + E839. Public panoramas ordered north to south, not
// search-pin coordinates. See research/civic/centralLinks/roadEvidence.json.
// The photographs were taken on 2022 routes; handheld-like variations in
// height and widths are not a cadastral survey. E838 is covered only at the Jiankang threshold.
const PI=Math.PI,A=Math.atan(13.5/427.7),c=Math.cos(A),s=Math.sin(A);
export const centralLinksBlocks=[],centralLinksApproaches=[];
export const linkAxis=z=>2724.4-(z-47.3)*13.5/427.7;
export function linkPoint(z,v=0,side=1,turn=0){
 return {x:linkAxis(z)+v*c,z:z+v*s,a:side*PI/2+A+turn}
}
export function linkMove(o,u,v,turn=0){
 const a=o.a,l=Math.cos(a),m=Math.sin(a);
 return {x:o.x+u*l-v*m,z:o.z+u*m+v*l,a:a+turn}
}
export function linkBox(o,W,D,h){
 const co=Math.abs(Math.cos(o.a)),sn=Math.abs(Math.sin(o.a));
 const outline=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([i,j])=>{const q=linkMove(o,i*W/2,j*D/2);return [q.x,q.z]});
 return {...o,W,D,h,w:co*W+sn*D,d:sn*W+co*D,outline}
}
export const linkFaces=[];
const fit=(type,side,start,end,near,D,h,f,style,opts={})=>{
 const o=linkPoint((start+end)/2,side*(near+D/2),side);o.x=+o.x.toFixed(3);o.z=+o.z.toFixed(3);
 const b={...linkBox(o,(end-start)/c,D,style==='arc'?19.56:h),side,start,end,near,type,f,style,...opts};
 linkFaces.push(b);
 if(!opts.open)centralLinksBlocks.push(Object.assign(b,{k:0,i:51700+centralLinksBlocks.length,centralLinks:true}));
 return b
};
// The five perpendicular red-roof wings on the east side are independent
// of the narrow strip of shops facing the lane. Retain all open cross passages.
fit('letters',1,81.27,135.73,8.39,10.54,14.4,4,'bronze',{n:12});
fit('rose',1,135.84,162.54,8.06,10.66,14.28,4,'rose',{n:7});
fit('roseTail',1,166.37,184.94,8.07,10.57,14.28,4,'rose',{n:5});
fit('gable',1,185.04,229.81,8.21,10.55,7.04,2,'gables',{n:11});
fit('cake',1,229.93,237.66,8.17,9.78,5.09,1,'cake',{n:2});
fit('goose',1,248.18,291.37,8.18,12.51,10.65,3,'blue',{n:11});
fit('hotel',1,291.46,298.77,8.34,.38,7.96,0,'arch',{open:true,n:1});
fit('cotton',1,298.86,324.89,8.17,13.97,11.44,3,'cotton',{n:6});
fit('mirror',1,325.01,339.12,8.19,14.86,12.48,3,'mirror',{n:3});
fit('mobile',1,342.37,354.08,8.24,14.45,12.26,3,'mirror',{n:3});
fit('mall',1,354.19,379.81,8.26,15.11,14.11,4,'mall',{n:6});
// This is only the exposed back of the KFC / Wankelai corner on Jiankang
// East. Its south-facing, already named footprint is NOT replaced.
fit('mallTail',1,379.91,416.83,8.26,4.73,14.11,4,'mall',{n:9});
fit('mallEnd',1,417.01,451.16,8.26,5.44,17.46,4,'screen',{n:8});
// West is the back of old, named Renmin shops; add only the missing bays,
// never replace those street-facing roofs. The gaps lead out to Renmin.
fit('bank',-1,73.61,103.41,9.11,2.16,16.46,4,'bank',{n:6});
fit('northHall',-1,118.14,170.71,9.38,2.61,15.74,4,'ashlar',{n:12});
fit('switch',-1,171.68,185.87,9.14,2.7,16.9,5,'white',{n:3});
fit('a1',-1,194.72,231.82,8.83,1.36,5.15,1,'arc',{n:9,upper:[2,32.1]});
fit('a2',-1,235.13,260.21,8.83,1.89,5.15,1,'arc',{n:6,upper:[5,22.41]});
fit('a3',-1,263.66,280.17,8.83,1.43,5.15,1,'arc',{n:4,upper:[1,14.58]});
fit('shade',-1,292.14,315.99,9.26,3.17,15.74,4,'louvre',{n:5});
fit('pharmacy',-1,316.11,344.31,9.38,3.27,18.96,5,'stone',{n:6});
fit('phone',-1,348.27,367.81,9.04,2.09,19.16,5,'phone',{n:4});
// Independent plan geometry behind the shop rows. Colours and spans come
// from roofNorth/roofMiddle, not the overprinted, shifted Google labels.
for(const [z,x,w,d,f,k] of [
 [85.14,2755.79,26.72,15.42,4,1],[119.04,2756.05,26.35,20.7,4,0],
 [160.47,2766.48,47.88,21.78,4,0],[196.46,2756.26,29.78,18.08,4,0],
 [224.38,2755.77,28.88,15.31,4,0],[352.14,2764.12,24.31,34.87,4,2]
]){
 const b={...linkBox({x,z,a:.017},w,d,3.02*f+1.38),f,k:2,i:51700+centralLinksBlocks.length,type:'wing',style:'wing',paint:k,centralLinks:true};
 centralLinksBlocks.push(b)
}
const old=new Set([27520085,27510119,27640162,27510196,27520224,27350266,27340311,27520356]);
export const centralLinksReplaced=(x,z)=>x>2721&&x<2777&&z>70&&z<379&&old.has(x*10000+z);
export function centralLinksZone(x,z){
 // Both footways here are parallel through strips. Do not generate a
 // perpendicular tree, lamp or parking bay in a cycle channel/stone row.
 if(x>2678.5&&x<2743.25&&z>461.4&&z<488.49)return true;
 if(x<2653||x>2749||z<63||z>463)return false;
 const v=x-linkAxis(z);
 return v> -13.32&&v<16.58||z>=383&&z<456&&v> -50.4&&v<0
}
// Pavement breaks tied to the doors and service lanes. A portico isn't a
// through route: these cuts are for the foot/bicycle approach only.
for(const [z,r] of [[78.07,2.34],[110.6,5.04],[164.4,1.66],[190.49,3.64],[233.5,1.71],[261.92,1.59],[285.07,3.87],[295.2,3.73],[340.7,1.58],[346.18,1.44],[373.44,3.56]]){
 const p=linkPoint(z,0);centralLinksApproaches.push({x:p.x,z:p.z,r})
}

// Jiankang East is NOT an uninterrupted motor crossing of Daxin South.
// The six brown spheres, close-set light stones opposite and both parallel
// planters are visible in healthW/southView, corroborated by adjacent views.
// Counts on the far return, lengths, gaps and centre offsets are estimates.
// Units are metres in the same grid as streets[557/558/838/839].
// No objects are auto-registered here. One plan serves geometry, the city's
// collision index, vehicle routing and the non-motorised approach tests.
const joint={x:2710.9,z:475};
const northMouth={x:linkAxis(463.26),z:463.26,a:A};
const southMouth={x:joint.x-11.84*4.3/342.5,z:486.84,a:Math.atan(4.3/342.5)};
const healthPt=(u,v)=>{
 const a=u<0?Math.atan(2/66.9):Math.atan(1.7/175.1);
 // The two roads change bearing by 1.15 degrees here; use their common
 // point for both sides of the seam so no gap appears between planters.
 return {x:joint.x+u,z:joint.z+u*Math.tan(a)+v/Math.cos(a),a}
};
const healthBall=(o,u,r,north)=>({...linkMove(o,u,0),r,h:2*r+.059,north,object:'healthStone'});
const north=[-4.35,-2.61,-.87,.87,2.61,4.35].map(u=>healthBall(northMouth,u,.209,true));
const south=[-7.32,-6.64,-5.96,-5.28,-4.60,-3.92,-3.24,-2.56,-1.88,-.92,
 .92,1.88,2.56,3.24,3.92,4.60,5.28,5.96,6.64,7.32].map(u=>healthBall(southMouth,u,.221,false));
const planters=[];
for(const v of [-7.186,7.186])for(const u of [-30.04,30.04]){
 const q=healthPt(u*.5,v);
 planters.push({...linkBox(q,Math.abs(u)/Math.cos(q.a)+.012,.568,.835),object:'healthPlanter',
              side:v<0?'north':'south',edge:u<0?557:558})
}
// These are open-space traces, not a real-life crossing or a road sign.
// Arrive from either Daxin mouth through its central gap; turn east or
// west into the outer corridor. Only the east trace rounds the *modelled*
// end of the planting. The west median/other streets are not free space.
const openings=[
 {name:'north',pts:[linkMove(northMouth,0,-6),northMouth,healthPt(northMouth.x-joint.x,-9.98)]},
 {name:'south',pts:[linkMove(southMouth,0,6),southMouth,healthPt(southMouth.x-joint.x,9.98)]},
 {name:'northBike',pts:[-31.92,-12,0,12,31.92].map(u=>healthPt(u,-9.98))},
 {name:'southBike',pts:[-31.92,-12,0,12,31.92].map(u=>healthPt(u,9.98))},
 {name:'eastReturn',pts:[healthPt(31.92,-9.98),healthPt(31.92,9.98)]}
];
export const centralHealthJunction={center:joint,edges:{north:839,south:838,west:557,east:558},
 northMouth,southMouth,north,south,planters,openings,carriagewayHalf:6.73,pt:healthPt};
