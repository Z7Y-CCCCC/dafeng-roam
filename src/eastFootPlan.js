// Shared by the minimap, water triangulation, camera/foot contact and traffic.
// In-game estimates from public aerials and ground views, not surveyed lengths.
// Review: research/east/additional/{junction-proposal.json,waterfront.md}.
// There is deliberately NO new vertex in the car graph anywhere on the islands.
const rim=[
 [6527.6,132],[6523.6,144],[6521.5,189.7],[6519.8,254],[6518.1,310],[6518.2,345],
 [6519.3,361],[6524.1,368],[6525,378],[6520.2,387],[6518.5,412.7],[6514.1,451.8],
 [6514.1,525.6],[6511.9,541],[6508.2,575.1],[6510.6,620.1],[6514.2,682.7],
 [6514,733.9],[6514.5,792.5],[6513.9,821],[6526,821],[6539,806],[6542.7,748],
 [6545,688],[6545.4,643],[6551.4,627.1],[6564.8,623.6],[6576,614],[6594.8,602.4],
 [6609.7,599],[6627.7,595.4],[6616.6,586.9],[6617.2,569.8],[6621.2,557.5],
 [6621,549.1],[6611.6,531.5],[6603.3,506],[6609.5,479.4],[6619.5,462.6],
 [6623.2,444.5],[6625.8,397.2],[6634.7,344.7],[6630.7,323.7],[6628.7,307.5],
 [6617.3,303],[6605.4,303.2],[6578.9,306.4],[6564,307.3],[6552.8,291.4],
 [6545.5,260.1],[6547,197.4],[6551,147],[6539.7,132]
];
const main=[
 [6545.9,432.1],[6552.2,424],[6560.8,417.7],[6574.3,413.8],[6581.5,414.2],
 [6588.3,418.4],[6589.2,436.2],[6592,447.4],[6598.2,463.9],[6593.2,485.6],
 [6588.2,498.9],[6587.3,509.3],[6593.4,521.3],[6597.1,536.1],[6603.6,554.4],
 [6606.8,567.6],[6602,579],[6605,589.2],[6589.8,594.6],[6581.9,594.2],
 [6573.8,606.3],[6563.7,617],[6553.7,616.1],[6545.3,599.3],[6541.5,582.4],
 [6543.5,554.9],[6545.2,519.4],[6545.8,466.8]
];
const north=[
 [6550,331.5],[6557.2,322.6],[6564.2,319.1],[6577.7,319.9],[6583.6,329.1],
 [6576.2,341],[6574.3,357.4],[6577.3,394.9],[6567.3,397.7],[6555.4,383.5],[6548.1,371.6]
];
export const eastPonds=[['East-Isles',rim,[main,north]]];
// Check both coordinates. These five false-positive boxes landed in water,
// on the west trail of the larger island and on the two mainland plazas.
const misplaced=new Set([65660580,66140675,66200589,66080274,66140169]);
export const eastReplaced=(x,z)=>misplaced.has(x*10000+z);
// The Xinghe gate and the shop podium across from it are visible together
// in starGate / starSouth. Two missing east roofs are separately visible
// in map-gapEast, sat-gapEast, starTopNE and the reverse view starAcross.
// Floor counts are visual estimates. Keep old object indices and centres.
export const eastFrontRoofs=[[6457,494,53.8,18.5,54.6,1],[6454,432,41.7,16.5,54.1,1]];
const towers=new Map([
 [63700490,[53.6,18.4,54.6,0]],[63660430,[42,17,54.1,0]],
 [64460390,[48.3,17.5,53.8,0]],[64570494,[53.8,18.5,54.6,0]],[64540432,[41.7,16.5,54.1,0]],
 [63520570,[82,26,51.6,1]],[64480572,[85,21,51.6,1]]
]);
export const eastTower=(x,z)=>x>=6300&&x<6480&&z>=380&&z<580?towers.get(x*10000+z):undefined;
function crossing(a,b,width,kind='walk'){
 const L=Math.hypot(b[0]-a[0],b[1]-a[1]),u=(b[0]-a[0])/L,v=(b[1]-a[1])/L;
 const at=(d,l=0)=>[a[0]+d*u-l*v,a[1]+d*v+l*u];
 return {a,b,width,L,u,v,kind,at}
}
export const eastSpans=[
 crossing([6504,542.3],[6555.6,542.3],4.42,'stairs'),
 crossing([6565.8,302.6],[6562.7,325.6],3.69),
 crossing([6570.3,392.6],[6576.9,418.8],3.73),
 crossing([6593.7,459.1],[6612.4,482.9],3.86),
 crossing([6614.9,528.1],[6600.9,559.8],3.86),
 crossing([6559.7,612.8],[6556.4,631],3.81)
];
export const eastFootprint=eastSpans.map(({a,b,width,kind})=>({road:'',near:'五一路西岸',width,ends:[a,b],type:kind}));
// Pads are positive for denying motor traffic, negative for foot clearance.
export function eastOnBridge(x,z,pad=0){
 if(x<6499||x>6620||z<298||z>636)return false;
 for(const s of eastSpans){
  const dx=x-s.a[0],dz=z-s.a[1],t=dx*s.u+dz*s.v;
  if(t>=-pad&&t<=s.L+pad&&Math.abs(dx*s.v-dz*s.u)<s.width*.5+pad)return true
 }
 return false
}
// Curving red through-trail, quieter grey path down the west side of the
// long island, east entrance square, two separate trails back to the shore.
// No extrapolation from the southern tip to a vehicular crossing of the river.
const [arch,northRun,midRun,eastRun,returnRun,southRun]=eastSpans;
export const eastTrails=[
 ['approach',4.18,[[6494.4,537.4],[6498.3,541.9],[6501.5,542.3],arch.a]],
 ['red',3.48,[[6649.1,146.2],[6632.2,146.9],[6624.1,148.9],[6622.3,177.8],[6619,195.1],[6606.2,221.3],[6587.8,253.2],[6572.6,282.8],northRun.a]],
 ['red',3.4,[northRun.b,[6561.6,340.8],[6562.1,352.4],[6563.7,369.6],midRun.a]],
 ['red',3.54,[midRun.b,[6580,429.7],[6584.8,442.8],[6589.6,452.1],eastRun.a]],
 ['red',3.6,[eastRun.b,[6617.4,493.4],[6618.5,501.9],[6618.2,512.6],returnRun.a]],
 ['red',3.51,[returnRun.b,[6597,566.4],[6588.3,573.5],[6577.1,583.1],[6567.1,597.1],[6562.7,605.3],southRun.a]],
 ['stone',3.25,[southRun.b,[6562.1,648.7],[6579.4,673.4],[6592.2,696.2],[6597,729],[6592.2,773.4],[6595.8,790.5],[6606.6,808.3],[6617.1,816.1],[6631.3,821],[6641.4,822.3]]],
 ['stone',2.86,[arch.b,[6559.5,542.3],[6565.4,533.1],[6570.7,519.2],[6576.4,503.1],[6577.4,495.3],[6574.9,476.9],[6571.9,455.8],[6573.6,448.8],[6584.8,442.8]]],
 ['stone',2.89,[[6559.5,542.3],[6555.8,557.2],[6554.7,569.9],[6554.2,580.8],[6557.8,594.5],southRun.a]],
 ['stone',3.09,[[6618.5,501.9],[6627.5,502.6],[6640.4,502.4],[6651.8,502.6]]],
 ['stone',2.54,[[6627.5,502.6],[6628.2,491.3],[6631.5,479.9],[6641.8,465.4],[6651.8,450.1]]],
 ['stone',3.5,[[6574.7,180],[6584.6,180],[6622.3,177.8],[6652.3,177.3]]],
 ['stone',2.42,[[6511.5,302],[6511.6,349.8],[6514.3,374.8],[6508.4,409.9],[6506.5,442.2],[6505.7,478],[6506.1,510.7],[6500.9,524.5],[6501.5,542.3],[6501.5,581.3],[6503.2,613.7],[6502,652.2],[6503.4,678.4],[6507.4,726.8],[6507.6,810.1],[6507.2,838.8]]]
];
