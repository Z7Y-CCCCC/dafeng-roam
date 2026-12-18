// SOUTH side of Xingfu West Street, not the playable high school.
// The lettering on the photographed north entrance reads 大丰区实验初级中学.
// See research/civic/schoolGate for the street views and aerial controls.
// A: the frontage axis. B: the junction with Xikang. The photographs show
// planted islands between the main and side lanes and a generous forecourt;
// the gate is recessed and is NOT opposite the centre of the high-school sign.
export const frontSchoolApproaches=[
 {x:-20.87,z:42.23,r:3.76},{x:34.77,z:42.23,r:4.75},
 {x:48.16,z:42.31,r:8.84},{x:66.94,z:42.13,r:10.21},
 {x:57.79,z:58.87,r:18.26}
];
const old=new Set(['-41,231','89,162','105,200','119,247','80,215','54,260']);
export const frontSchoolReplaced=(x,z)=>z>150&&z<270&&x>-45&&x<123&&old.has(x+','+z);
export const frontSchoolBlocks=[];
function add(type,x,z,w,d,h,stories=0,hip=0){
 const i=48700+frontSchoolBlocks.length;
 frontSchoolBlocks.push({type,x,z,w,d,h,i,k:0,stories,hip,frontSchool:true})
}
// North gate and a separate low side office. The long axis runs to the
// first of the two parallel groups of red-roofed classroom buildings.
add('wall',46.93,74.34,10.47,1.058,2.471);
add('porter',70.983,77.948,10.72,8.02,5.709,1,1.548);
add('service',85.952,78.642,18.647,6.364,4.868,1,1.273);
add('west',52.188,161.432,48.89,20.82,19.041,4,3.424);
add('east',105.18,157.781,51.73,13.749,18.394,4,2.954);
add('next',105.18,204.448,51.73,13.749,18.394,4,2.954);
add('end',105.18,249.948,51.73,13.749,18.394,4,2.954);
// The square block has a flat recessed centre inside its tiled rim.
// Satellite outlines alone do not tell us what these buildings are for.
add('lake',-42.76,224.83,42.54,51.08,15.48,3,2.871);
add('lakeAnnex',-55.51,262.35,15.46,12.77,6.35,1,1.873);
add('rear',37.691,270.771,66.81,20.992,17.302,4,2.515);
// Two pieces of water are actually distinct. At the west end of the gate
// frontage a small stone railing marks the side channel, not the lake.
export const frontSchoolPonds=[
 ['',[
  [-137.94,104.37],[-136.71,98.24],[-133.81,93.44],[-130.88,90.21],
  [-126.42,87.88],[-121.94,86.63],[-109.13,86.02],[-82.63,86.68],
  [-59.27,86.89],[-53.19,87.57],[-47.34,89.03],[-40.28,92.26],
  [-34.27,97.17],[-30.13,103.29],[-28.29,111.07],[-28.45,117.22],
  [-31.01,124.74],[-33.24,133.11],[-33.84,139.47],[-32.88,150.31],
  [-32.62,160.16],[-34.41,168.43],[-37.75,174.48],[-42.32,179.14],
  [-47.03,181.73],[-53.41,184.31],[-61.15,186.02],[-65.91,188.81],
  [-68.21,192.69],[-69.11,198.91],[-69.46,218.81],[-69.19,239.17],
  [-69.81,245.74],[-72.76,251.88],[-77.13,255.11],[-83.53,257.14],
  [-93.03,257.68],[-104.62,256.88],[-111.57,257.67],[-115.36,260.22],
  [-117.18,264.47],[-119.17,273.42],[-122.41,277.34],[-127.17,279.08],
  [-130.19,277.84],[-132.27,274.47],[-133.59,267.58],[-134.96,234.15],
  [-136.55,181.08],[-137.83,142.53]
 ],[]],
 // Western channel: approximation of its visible stretch only. The
 // continuation past the edge of this survey has not been traced.
 ['',[
  [-163.16,55.12],[-151.27,55.12],[-150.73,105.56],[-149.42,162.14],
  [-148.67,237.31],[-147.11,322.83],[-146.54,363.02],[-158.19,363.02],
  [-159.25,295.08],[-160.17,196.41],[-162.27,114.87]
 ],[]]
];
export const frontSchoolCrossings=[-20.86,34.72];
