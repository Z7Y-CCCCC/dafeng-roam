// West of the campus, between 幸福西大街 and the 二卯酉河 crossings.
// Ground photography predates the renewed junctions; see westAudit/对照说明.md.
// Widths describe the game carriageway, NOT the full public right of way.
export function westWidth(k,index,source=k){
 if(source===119)return 16.8;
 if(source===120)return 20.8;
 if(index===476)return 7.5;
 if(index===582)return 17.6;
 if(index>=583&&index<=592)return 18.35;
}
export function westProfile(e,p){
 const i=e.index;
 if(e.source===119||e.source===120||i>=582&&i<=592){
  const avenue=e.source===119||i>=583&&i<=592;
  Object.assign(p,{type:'city',lanes:2,mark:avenue?'none':'double',divider:avenue?'hedge':'none',
   edge:true,shoulder:e.source===120?2.66:.52,sidewalk:e.source===119?2.99:3.81,
   lamps:avenue?'median':'paired',plant:avenue?'avenue':'row',cables:0,bays:false,
   context:'',pavers:'',surface:'',edgeColor:''});
 }
 if(i===476)Object.assign(p,{type:'local',lanes:1,mark:'none',divider:'none',edge:false,
  shoulder:0,sidewalk:1.16,lamps:'few',plant:'row',bays:false,cables:0,pavers:'',context:''});
 return p
}
// A sinuous former river channel, wide at the old crossing and reed-filled
// along the bend. Keep both bits of open water separate to the north-west.
// Reuse these same lines for the map, the wet mask and the two road decks.
// The narrow field drain starts under the north frontage. Do not draw a
// through-channel under the new boulevard where its course is not visible.
export const westCanals=[
 ['',38.8,[[-1455.7,652.9],[-1465,607],[-1489.6,487.8],[-1498.1,440],[-1497.2,395],[-1484.1,354.7],[-1461.7,318.5],[-1432.4,290.1],[-1398,271.6],[-1304,235]]],
 ['',35.6,[[-1304,235],[-1183,190],[-1100,169],[-1000,138.4],[-925,126.3]]],
 ['',29.2,[[-925,126.3],[-889,127.5],[-857,133],[-825.5,144.2],[-797.1,160.9]]],
 ['',13.1,[[-797.1,160.9],[-770.6,180],[-748.7,204.6],[-720.6,245.3],[-697.9,295.6],[-681.5,339.2],[-668.5,375.3],[-655.7,396.5]]],
 ['',16.1,[[-655.7,396.5],[-645.7,405.7],[-642.9,419.2],[-643.5,447.6],[-648,465.3]]],
 ['',37.3,[[-655.9,481.1],[-665.8,534.2],[-674,580.1]]],
 ['',36.1,[[-1510,172],[-1443,173],[-1306,154],[-1224,129],[-1169,105],[-1118,79]]],
 ['',8.3,[[-784.3,54.2],[-783.4,80.6],[-784.9,105.7]]]
];
// The 2022-era roof extractor returns houses all over the newer road works:
// here the visible ground is rough grass / allotments, not shops. Exclude
// only the confirmed gaps, not the school buildings or the housing rows.
export function westReplaced(x,z){
 if(x< -1510||x> -430||z<46||z>813)return false;
 if(x< -1200)return z>220&&z<626;
 if(z<617)return x< -457;
 return x< -480||x===-442&&z===736
}
