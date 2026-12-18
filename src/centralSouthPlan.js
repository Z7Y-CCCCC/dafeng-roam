// Jiankang East E558 and the Daxin pedestrian link E838. The central
// returns are based on roof gaps, not an invented street-level survey.
// This is a model fit to the street graph, not a survey of property boundaries.
import {linkBox,linkMove,centralHealthJunction as J} from './centralLinksPlan.js';
export const centralSouthBlocks=[],csFaces={};
export const csAxis=(x,v=0)=>J.pt(x-J.center.x,v);
export const csMove=linkMove;
export const centralSouthReplaced=(x,z)=>x===2820&&z===428||x===2789&&z===502;
export const centralSouthZone=(x,z)=>x>2696.1&&x<2722.88&&z>=491&&z<810.94||x>2717&&x<2880.9&&z>448&&z<491.3||
 x>2659.6&&x<=2717&&z>486.02&&z<503.2||x>2696&&x<2724&&z>=491&&z<512;
export function centralSouthApron(e){
 if(e.index===558)e.aprons.push([103.99,73.45])
}
function row(type,x0,x1,z0,z1,h,opts={}){
 const x=+((x0+x1)/2).toFixed(3),z=+((z0+z1)/2).toFixed(3);
 const q={...linkBox({x,z,a:0},x1-x0,z1-z0,h),type,k:0,centralSouth:true,...opts};
 csFaces[type]=q;
 if(!q.old&&!q.open){q.i=51900+centralSouthBlocks.length;centralSouthBlocks.push(q)}
}
// Three named buildings retain the original shell ID and every civic address.
row('phone',2723.5,2762.5,490,514,20,{old:true});
row('plaza',2727,2777,381,451,22,{old:true});
row('bank',2810.5,2875.5,490,516,24,{old:true});
row('drugs',2774.5,2803.5,489,514.59,11.74);
// East and west corners are not mirrored. The pale circular corner on the
// west continues south as a long horizontal ribbon. The blue corner is lower.
row('fast',2719.64,2723.48,490,513.97,8.62);
row('king',2662.39,2701.54,489.75,502.93,15.63);
row('kingBack',2698.04,2701.54,503.01,524.71,14.71);
row('inn',2768.57,2774.46,489.09,514.59,10.94);
row('yard',2762.55,2768.53,489.41,489.89,5.18,{open:true});
row('hotel',2785.51,2813.8,416.77,453.95,12.94);
row('hall',2818.21,2862.35,430.25,452.77,10.52);
row('tower',2813.91,2855.92,402.14,430.23,37.03);
row('booth',2814.15,2817.11,447.34,453.74,3.31);
// south/north2/northMid/mid/se: align the route by the footbridge and
// the two cross alleys, not the shifted POI overlay. Keep the original
// named shells; only add volumes in the gaps at their real building line.
// Facing west = side +1, facing east = side -1.
const link=(id,side,style,x0,x1,z0,z1,h,shade,roof=null)=>{
 const x=+((x0+x1)*.5).toFixed(4),z=+((z0+z1)*.5).toFixed(4);
 centralSouthBlocks.push({...linkBox({x,z,a:0},x1-x0,z1-z0,h),type:'link-'+id,style,side,shade,roof,
  k:0,centralSouth:true,returnWall:true,i:51900+centralSouthBlocks.length})
};
// The west king's turn continues to the first tiny passage. Beyond it,
// the white slotted roof, low blue wing and mixed roofs close the frontage.
link('rim',-1,0,2698.09,2701.52,524.78,536.89,14.68,'#d7cbb7');
link('court',-1,1,2681.21,2701.13,543.42,571.83,15.79,'#cec2ac');
link('blue',-1,2,2681.14,2700.68,572.22,582.74,8.36,'#d5d3c3','#6f96aa');
link('low',-1,3,2681.12,2700.62,582.82,598.66,8.23,'#bea895','#955f50');
link('tail',-1,4,2681.12,2700.49,598.72,607.44,8.36,'#c6b7a6','#8e9b96');
link('fold',-1,4,2695.59,2700.52,607.54,629.05,9.83,'#c8b9a3','#9fa9a7');
// The blue corner and its return are already modelled. The taller east
// block, side passage, blue-grey central court and east-west wing follow.
link('lintel',1,5,2719.68,2722.45,514.14,532.48,10.4,'#d0c7b8');
link('upper',1,1,2718.83,2730.43,536.09,563.52,15.76,'#cfbcaa');
link('slot',1,0,2718.72,2723.91,563.58,575.83,16.08,'#cabaac');
link('inner',1,4,2718.33,2737.91,576.12,602.39,15.27,'#d4c6b1');
link('turn',1,1,2718.01,2761.01,605.31,622.42,12.64,'#ccbda7');
link('return',1,0,2717.85,2722.94,622.51,633.32,12.68,'#cbc0a8');
// Two freestanding east bars. Both leave the long arcade on x=2730 and
// the three orthogonal pedestrian lanes clear under the original plan.
link('north-court',1,6,2717.43,2725.22,642.31,679.33,12.41,'#decbab');
link('south-court',1,6,2716.64,2725.39,696.22,747.45,12.42,'#ddc7a4');
link('south-west',-1,3,2695.06,2699.02,760.14,783.45,12.55,'#b9876b');
// Leave the edge of the existing round pavilion (northern limit 780.423)
// and its glass corner unobstructed. No assumed merchandising or names.
link('arcade',1,7,2714.84,2724.65,761.5,780.31,11.52,'#d8bc8d');
export const returnAxis=z=>2706.6+(817.5-z)*.012554855;
export const dxPasses=[540.44,637.85,690.16,756.28];
export const dxLamps=[[501.27,-1],[526.22,-1],[553.46,1],[579.27,1],[608.39,-1],
 [626.48,-1],[651.89,1],[675.74,1],[707.35,-1],[735.62,-1],[767.44,-1],[797.34,1]]
 .map(([z,s])=>({x:returnAxis(z)+s*(z>640&&s<0?4.335:4.716),z,s}));
// Short, discontinuous parking runs in the two photographed approaches.
// Gap dimensions are for playability, not measured parking bay widths.
// No solid furniture in the crosswalks or between the two walk/cycle strips.
export const dxStations=[
 [504.92,518.96,1,[1,2,4,7,8,10,13]],[521.49,535.28,1,[1,4,5,9,11,12]],
 [551.34,562.92,-1,[2,3,6,10]],[660.62,671.97,1,[1,3,4,7,11]],
 [711.49,723.71,1,[2,3,4,8,9,11]],[742.84,749.42,1,[1,5]],
 [763.42,775.35,1,[2,3,5,9,11]],[776.87,787.66,1,[1,2,6,7,9]],
 [786.39,796.82,-1,[1,4,5,9]]
];
export const dxRacks=[];
for(const [start,end,s,picks]of dxStations){
 const n=Math.round((end-start)/.914);
 for(let i of picks){
  const z=start+(i+.5)*(end-start)/n,id=dxRacks.length;
  dxRacks.push({x:returnAxis(z)+s*(4.312+Math.sin(i*.711)*.061),z,
   a:s*Math.PI/2+Math.sin(id*5.59)*.111,id:id+107,s})
 }
}
// gateA–F: the centre of the southern bike grid is NOT another line of
// stone bollards. Those are west of the entrance, beside the tree pits.
for(let [z,s,id] of [[797.18,-1,232],[797.62,1,211],[799.45,-1,223],[800.13,1,221],[801.7,-1,229]]){
 dxRacks.push({x:returnAxis(z)+1.156*s,z,a:(s>0?Math.PI:0)+s*.055,id,s})
}
export const dxBins=[[502.87,-1],[527.58,-1],[653.27,1],[734.29,-1],[798.62,1],[801.53,-1]]
 .map(([z,s])=>({x:returnAxis(z)+s*4.18,z,a:Math.PI/2+.01255,s}));
export const dxBarriers=[
 ...dxLamps.map(p=>({...p,r:.146,object:'pedestrian lantern'})),
 ...dxRacks.map(p=>({...linkBox(p,.633,1.605,1.21),object:'pedestrian parking'})),
 ...dxBins.map(p=>({...linkBox(p,1.129,.492,.936),object:'pedestrian recycling'}))
];
// The apertures are part of the source: besides the yard under the sign,
// there are passages at the snack shop, east of the mall, and by the hall.
// The very first turn at 2742.82 is kept open for the existing cycle return.
export const csRails=[];
for(const [s,l,r]of [
 [-1,2745.01,2777.23],[-1,2785.73,2849.09],[-1,2852.58,2861.92],
 [1,2745.01,2761.11],[1,2770.22,2802.38],[1,2810.68,2868.7]
]){
 const o=csAxis((l+r)/2,s*7.186);
 csRails.push({...linkBox(o,(r-l)/Math.cos(o.a),.568,.845),l,r,s,object:'csPlanter'})
}
export function centralSouthObjects(register){
 for(const b of csRails)register('buildings',b,b.x,b.z,b.w*.5+1.92,b.d*.5+1.92)
 for(const b of dxBarriers){
  if(b.r)register('trees',b,b.x,b.z,1.69,1.69);
  else register('buildings',b,b.x,b.z,b.w*.5+1.92,b.d*.5+1.92)
 }
}
export const csPasses=[
 ['严家大院',2765.52,480,518],['药房东侧',2807.17,480,518],
 ['商场东巷',2781.11,472,408],['两楼间',2870.6,472,411],
 ['白球南',2710.58,487,516],['折返点',2742.83,465.49,485.6]
];
