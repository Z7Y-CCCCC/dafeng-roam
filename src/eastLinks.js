// Append only: keep all OSM vertices, routes and road-section indices stable.
// Review: research/east/additional/junction-proposal.json and link-samples.json.
// The western gap across the lake and the eastern footbridge are NOT car links.
// Recreate with research/east/additional/links.py; no reference imagery is bundled.
export const eastVertices=[[6497.2,534.1]];
export const eastRoutes=[['',14],['',13.6]];
export const eastLinks=[
 {a:794,b:960,k:285,source:285,
  cover:'pppgpppcgppcgppcgppcgppbpppbplpbplpgplpbplgbglgbglbgglbbplgcplbcprgcplgcplgcplgcglbccpbcgpccgggc',
  type:'local',provenance:'大丰博物馆南侧 · 鹿鸣南路至丰华南路，卫星与丰华南路口向西全景；路名未核，路宽为近似'},
 {a:753,b:1010,k:286,source:286,
  cover:'pppppppppprhpprhplrhplphphphppphppplppphppphppphpppl',
  type:'residential',provenance:'星河名园南门 · 大中南路至河西岸，卫星及断头路正面全景；白栏拱桥非车道，路名未核，路宽为近似'}
];
