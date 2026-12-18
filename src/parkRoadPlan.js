// E834, south side between the two junctions. See research/civic/parkRoad/README.md.
// Aerial roof edges are displaced from the bases. The road axis, driveway
// cuts, corners and side views determine the footprint, not the POI pin.
const displaced=new Set([
 [6177,-903],[6071,-935],[6191,-941],[6040,-936],
 [6084,-900],[6152,-944],[6069,-950],[6042,-951]
].map(([x,z])=>10000*x+z));
export const parkRoadReplaced=(x,z)=>x>=6040&&x<=6191&&z>=-951&&z<=-900&&displaced.has(10000*x+z);
// Dropped kerbs only. The parking aisles are not new navigation edges.
export const parkRoadApproaches=[
 {x:6057.78,z:-966.36,r:6.15},{x:6121.73,z:-965.94,r:5.69},
 {x:6221.74,z:-965.31,r:4.82},{x:5975.67,z:-853.71,r:3.7}
];
export const parkRoadBlocks=[];
function shell(type,l,n,r,s,h){
 const b={i:45100+parkRoadBlocks.length,type,parkRoad:true,k:0,x:(l+r)/2,z:(n+s)/2,w:r-l,d:s-n,h,l,r,n,s};
 parkRoadBlocks.push(b)
}
// Clinic: a high L enclosing the court, a lower north-west podium, then
// the south bar with a deep screen in the west end; the court stays open.
shell('clinic',6027.62,-946.45,6086.96,-927.52,21.78);
shell('return',6027.62,-927.52,6045.44,-891.25,21.78);
shell('podium',6007.89,-915.18,6027.62,-901.66,7.77);
shell('westLink',6001.49,-911.76,6007.89,-903.91,5.72);
shell('south',6004.88,-880.14,6086.73,-858.58,18.08);
shell('eastLink',6066.46,-912.19,6086.73,-880.14,14.71);
shell('court',6045.44,-913.9,6066.46,-908.8,9.64);
shell('eastJoint',6078.3,-927.52,6086.73,-912.19,10.34);
// Two-storey glazed market. Its dark roof screen, entrance canopy and
// vanes stand proud of the frame. Do not place a solid across the entry.
shell('market',6137.37,-942.15,6216.51,-877.73,14.57);
shell('incline',6130.63,-938.53,6137.37,-881.34,13.52);
