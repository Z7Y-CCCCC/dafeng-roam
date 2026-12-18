// Yongwei, three surveyed links between Shenfeng and the broad east extension.
// Positive v is the southeast verge. A chainage follows the actual game axis.
export const ywLine = [[-3394.3,486.4],[-2885.6,310.5],[-2618.9,218.3],[-2465.1,165.1]];
export const ywLength = ywLine.slice(1).map(([x,z],i)=>Math.hypot(x-ywLine[i][0],z-ywLine[i][1]));
const dx=(ywLine[1][0]-ywLine[0][0])/ywLength[0], dz=(ywLine[1][1]-ywLine[0][1])/ywLength[0];
export function ywLocal(x,z){
 const X=x-ywLine[0][0],Z=z-ywLine[0][1];
 return {u:X*dx+Z*dz,v:-X*dz+Z*dx}
}
export function ywMove(o,u,v=0,turn=0){
 const c=Math.cos(o.a),s=Math.sin(o.a);
 return {x:o.x+c*u-s*v,z:o.z+s*u+c*v,a:o.a+turn}
}
export function ywAt(u,v=0,turn=0){
 const i=u>ywLength[0]+ywLength[1]?2:+(u>ywLength[0]),[x,z]=ywLine[i];
 return ywMove({x,z,a:Math.atan2(ywLine[i+1][1]-z,ywLine[i+1][0]-x)},u-(i?(i===2?ywLength[1]:0)+ywLength[0]:0),v,turn)
}
export function ywRect(o,W,D,h){
 const c=Math.abs(Math.cos(o.a)),s=Math.abs(Math.sin(o.a));
 const outline=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([i,j])=>{
  const {x,z}=ywMove(o,i*W*.5,j*D*.5);return [x,z]
 });
 return {...o,W,D,h,w:c*W+s*D,d:c*D+s*W,outline}
}
// One roadward courtyard and *one* west drive into the training compound,
// separate from the south-only public arm E950. Locations fitted to roof
// corners and lane centres, not the offset overlay names in the air photos.
export const ywCourt=368.75,ywGate=757.2,ywStop=699.9,ywGateEast=772.85;
// The apron east of the guard house is a pedestrian cut on both sides,
// not a second vehicle entrance or an automatic double-stop crossing.
export const yongweiApproaches=[{...ywAt(ywCourt,-7.8),r:11.55},{...ywAt(ywGate,-7.8),r:9.51},{...ywAt(ywGateEast,-7.8),r:2.49},
 {...ywAt(824.73,22.816),r:7.72},{...ywAt(970.683,138.89),r:10.62},
 {...ywAt(823.36,138.74),r:8.85},{...ywAt(822.94,198.62),r:4.15},
 // South-east bevel of the west crossing meets the *other* 5 m footway.
 {...ywAt(978.52,7.71),r:1.194}];
const canal=(w,...pts)=>['',w,pts.map(([u,v])=>{const {x,z}=ywAt(u,v);return [x,z]})];
// The turbine sits on the east bank, well east of its own projected hub in
// the oblique photo. Preserve two narrow landings across the pond narrows.
const pond=(...pts)=>['',canal(0,...pts)[2],[]];
export const yongweiPonds=[
 pond([858.6,-183.5],[871.2,-181.4],[878,-176.6],[887.3,-178.1],[891,-183.7],[891,-189.4],
  [898,-191],[905.7,-191.1],[903,-176],[906,-163],[914.3,-158.5],[919.9,-152.7],[918,-146.2],
  [904.6,-136.2],[886.1,-130.1],[865.9,-129.5],[854.2,-132.5],[844,-150.3],[844.5,-166],[849.3,-178.8]),
 pond([887.4,-195],[888,-202],[882,-210],[872,-223],[854.7,-243.1],[867.4,-252.3],
  [886,-249.1],[908,-239],[910,-215],[905,-195]),
 pond([831.9,-358.9],[849.7,-354.6],[865.5,-340.9],[875.8,-324.4],[865.8,-297.1],
  [853.8,-284.7],[855.7,-275.2],[865.6,-256.2],[850,-246.2],[842,-255],[823.9,-273.9],
  [822.1,-283],[831.1,-294.8],[828.6,-309.1],[830.6,-322],[824,-337.7]),
 // Two distinct basins behind the south approach. The gap between them
 // is dry, as is the service loop by the blue and cream roofs.
 pond([835.6,164.6],[840.1,158.9],[877.3,158.3],[893,160.6],[899.7,164.5],[902.6,169.8],
  [902,176.2],[898,180.5],[883.6,186],[881.6,183],[867.1,182.3],[847.8,177],[839,177.2],[834.1,173.3]),
 pond([872.5,203.9],[880.2,197.2],[892,190.9],[904.7,191.5],[911.5,197],[916.3,207.4],
  [916.6,227.7],[914.7,251.2],[908.2,258.9],[887.8,258.1],[874.1,251.7],[867.2,240],[866.7,218.2])
];
export const yongweiCanals=[
 canal(15.82,[106.6,-197.3],[91.3,-82.6],[60.4,162.75],[51.3,244.57]),
 canal(12.83,[26.04,-84.28],[91.3,-82.6],[213,-82.75],[364,-83.84],[457,-85.3],[553.44,-87.4],[660.91,-89.4],[742.34,-91.23]),
 // Water on either side of the private drive is visible; no continuous
 // channel or public bridge is assumed underneath the driveway.
 canal(12.95,[769.38,-93.6],[848,-100.64],[911.3,-105.5],[955.3,-106],[1013.6,-106.42],[1087,-108.18])
];
export const yongweiBlocks=[];
function part(type,u,v,w,d,h,extra={},a=0){
 const b={...ywRect(ywAt(u,v,a),w,d,h),u,v,type,yongwei:true,k:3,i:52000+yongweiBlocks.length,...extra};
 yongweiBlocks.push(b);return b
}
// The main hall on the south side is *one* very long continuous volume.
// Split at expansion joints so that no 260 m wall materialises from behind
// a far tile, and so the four paired photovoltaic beds line up across it.
const joints=[126.24,181.37,222.86,269.4,317.25,360.94,389.6];
for(let i=1;i<joints.length;i++){
 const u=joints[i-1],end=joints[i];
 part('works',(u+end)*.5,90.45,end-u,118.19,15.48,{bay:i,pv:[0,0,21.23,32.53,32.21,21.44,0][i]})
}
part('annex',115.12,98.01,21.67,12.07,5.63,{roof:'#8b4c40'});
part('annex',114.49,110.21,21.37,11.81,5.17);
part('annex',145.7,169.25,30.9,15.7,6.43);
part('annex',434.37,155.1,56.2,17.4,6.39,{roof:'#536d8c'});
// Canal-side outbuildings are not assumed to be outlets or homes.
part('annex',121.9,-108.5,11.23,8.92,3.72,{roof:'#884a3c'});
part('annex',215.9,-97.46,16.1,6.34,3.54,{roof:'#917363'});
// Gabled centre, raised end piers, narrow detached west wing, east bicycle
// canopy and square entrance booth. Cold-weather street views set the face.
part('court',362.42,-63.46,52.48,13.31,9.34,{k:2});
for(const u of [333.21,391.63])part('stair',u,-64.02,5.91,16.78,10.34,{k:2});
part('wing',318,-53.28,10.19,30.76,7.66,{k:2});
part('guard',361.16,-21.42,6.69,4.74,3.54,{k:2});
part('kiosk',383.86,-20.57,4.91,3.69,3.46,{k:2});
part('annex',404.3,-68.86,16.54,4.66,3.11);
// North of E2: two detached blue roofs, demonstration column, long flat
// entrance canopy and a U-plan east wing with a visible inner court.
part('blue',599.24,-60.33,62.48,30.8,12.6,{large:true});
part('blue',708.34,-61.04,31.38,29.7,12.83);
part('glass',852.32,-54.35,75.64,19.37,16.87,{k:2,front:true});
part('glass',824.69,-72.34,20.38,16.37,16.87,{k:2});
part('glass',879.63,-76.95,21.02,25.66,16.87,{k:2,east:true});
// Beyond the cross-canal the near quadrangle and two northern bars form
// the skyline behind the blue roofs. The centre of the quad remains open.
part('campus',652.58,-150.32,63.49,13.28,16.76,{k:2});
for(const u of [627.44,677.72])part('campus',u,-170.21,13.2,26.42,16.76,{k:2});
part('campus',651.83,-191.33,76.06,14.69,16.76,{k:2});
part('campus',687.61,-213.61,51.32,12.29,15.39,{k:2});
// E504 is skew to the road: line the shallow sheds up with that branch.
for(const [v,d] of [[81.1,19.5],[104.2,21.7],[141.46,50.19],[175.96,17.74]]){
 part('annex',558.61-.11747*v,v,7.87,d,4.226,{roof:v<90?'#8099ba':'#c1bfae'},.117)
}
part('blue',579.01,209.37,31.21,124.52,17.56,{production:true});
part('plant',680.5,181.2,133.1,70.19,17.8);
// The square framed screen is a separate volume. Its west edge must not
// coincide with the end wall of the lower U-shaped building.
part('tower',914.8,-60.5,10.21,10.59,29.84,{k:2});
part('lodge',931.5,124.95,6.4,14.24,3.84,{k:2});
for(const [u,v,w,d,a] of [[816.73,-214.67,18.26,13.78,.052],[819.5,-187.94,21.74,12.69,.041],
 [812.21,-165.43,21.9,12.71,.04],[815.13,-140.49,21.47,13.11,.022],
 [776.92,-212.51,17.79,13.11,.04],[777.39,-159.68,19.94,13.29,.043]])
 part('campus',u,v,w,d,11.54,{k:2,pv:v===-159.68},a);
part('annex',839.78,-214.02,10.92,8.62,4.06,{roof:'#6a6963'});
// Roof crop along the northern shore: the eastern leg is longer and the
// water lies to its WEST, not across a stock centred rectangular block.
part('campus',876.94,-384.12,61.89,23.35,15.73,{k:2,pv:true});
part('campus',894.46,-355.63,22.95,33.38,15.73,{k:2,pv:true});
part('blue',839.11,214.04,21.31,21.02,12.69,{production:true});
part('campus',839.24,240.92,20.92,32.43,12.45,{k:2});
part('campus',888.6,282.41,57.86,18.97,15.13,{k:2});
// Remove only the individual old footprints demonstrably sitting on an
// observed volume, apron or plantation; do not carve out a whole suburb.
const replaced=new Set([
 '-3119:510','-2658:434','-2772:478','-2839:238','-2726:444','-2735:194',
 '-2572:141','-2612:162','-3190:605','-3032:416','-3269:504','-2824:466',
 '-3196:615','-2972:492','-3016:401','-2635:394','-2746:431','-2832:155',
 '-2822:114','-2800:59','-2758:540','-2708:475',
 '-2674:34','-2664:79','-2710:44','-2699:79','-2666:-160','-2641:-126','-2454:472'
]);
export function yongweiReplaced(x,z){
 return x>-3300&&x< -2400&&z> -175&&z<655&&replaced.has(x+':'+z)
}
export function yongweiZone(x,z){
 if(x< -3450||x> -2330||z< -290||z>682)return false;
 const {u,v}=ywLocal(x,z);
 return u>16&&u<819&&v>-96&&v<164||u>552&&u<899&&v< -11&&v> -224||
  u>495&&u<791&&v>139&&v<228||u>810&&u<966&&v> -110&&v<301||
  u>765&&u<965&&v<=-110&&v> -397
}
