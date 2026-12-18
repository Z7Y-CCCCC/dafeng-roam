// Stand in public space and look at a building, never inside a residence.
// Camera codes are indices into this edition, not unit numbers or addresses.
// xq & hs use game metres; hd is laid out in its north-gate local frame.
import D from './district.json';
import {houses} from './homePlan.js';
const [gx,gz]=D.hd.origin;
const orient=(x,z,u,v)=>Math.atan2(u-x,z-v);
const pad=n=>String(n).padStart(2,'0');
const xq=[
 // West walk-ups and the short bars by the passage opposite the school.
 [2129.98,158.44,2117.7,167.6,.277],[2084.23,188.57],[2118.94,218.04,2112.94,224.61,.239],[2084.42,244.32],
 [2105.36,278.42,2107.82,284.25,.12],[2087.26,301.08],[2123.04,328.61],
 // Middle strip, including the joint roof shared by 23 and 24.
 [2191.56,117.1],[2134.55,156.36],[2189.36,190.63],[2143.66,219.02],
 [2179.88,307.74],[2159.5,335.44,2162.75,342.62,.351],[2176.1,365.56],
 // East side of the main lane; the last row is seen across the south court.
 [2214.26,100.27],[2251.22,135.44],[2214.2,161.36],[2249.58,195.21],
 [2228.8,229.74,2222.11,239.36,.323],[2245.37,255.56],[2217.17,282.88,2225.7,289.2,.263],[2237.2,308.23],
 [2201.28,337.56],[2242.56,376.6],
 // Jianye Road: public street or the shop counter in the east passage.
 [2326.52,83.2],[2326.62,99.6],[2326.64,140.26],[2326.81,159.48],
 [2326.86,196.11],[2326.97,208.55],[2327.11,246.1],
 [2300.08,283.01,2298.84,275.8,.119],[2291.48,282.83,2288.09,290.8,.123],
 [2324.67,350.2]
];
const hs=[
 [2096.03,548.97,2079.36,557.87,.172],[2051.9,582.22,2067.77,592.05,.158],
 [2098.67,615.7,2087.21,624.63,.108],[2060.89,648.42,2074.43,659.68,.162],
 [2094.88,682.44,2078.32,690.79,.152],[2044.43,718.62,2044.14,725.83,.077],
 [2014.84,579.12,2023.33,568.66,.213],[2014.41,624.76,2023.77,641.12,.19],
 [2011.03,708.43,2020.09,717.83,.183],[2124.47,541.65,2133.5,541.65,.104],
 [2171.05,558.44,2172.35,545.35,.062],[2183.61,521.03,2175.61,515.65,.101],
 [2137.04,520.57,2143.46,512.52,.129]
];
const hd=[
 // Local x increases westward. Aim across the access lane at each facade.
 [3.79,-186.8],[19.92,-188.75,30.86,-198.82,.289],[153.86,-189.42],[3.05,-153.79,-16.45,-169.42,.182],
 [2.73,-153.99],[149.79,-154.18,131.87,-166.41,.222],[1.98,-118.94],[24.8,-118.94,36.2,-131.81,.268],
 [154.7,-118.94],[.98,-84.28],[28.78,-90.31,36.11,-97.22,.235],[128.21,-84.28,113.8,-96.62,.209],
 [.13,-51.72],[.16,-51.72],[140.54,-52.21],[-.33,-24.55],
 [.51,-21.91,21.55,-29.51,.284],[-14.35,6.35,-30.4,-5.39,.264],[32.23,5.83,44.14,-3.29,.234],[141.41,-43.33],
 [149.27,-84.43],[154.74,-118.94],[154.7,-154.71],[154.7,-188.96]
];
const names={home:'幸福小区 · 住宅楼',lane:'建业南路 · 沿街楼',row:'恒生商城 · 商住楼',front:'金丰南大街 · 临街楼',market:'恒生菜场 · 正厅',annex:'恒生菜场 · 果蔬厅',north:'恒生商城 · 北侧商铺'};
const result=[];
for(const [site,frames] of Object.entries({xq,hs,hd})){
 const estate=site==='hd';
 const blocks=estate?[...houses].sort((a,b)=>a.number-b.number):D.quarters[site].footprints;
 if(frames.length!==blocks.length)throw Error('Missing public street views');
 frames.forEach(([a,b,tx,tz,pitch],i)=>{
  const block=blocks[i],lane=block.kind==='lane',id=pad(i+1),key='front-'+site+'-'+id;
  let x=estate?gx-a:a,z=estate?gz-b:b;
  const u=tx??(lane?block.x+block.w*.5:estate?block.x+Math.sign(a-block.x)*block.w*.283:block.x),v=tz??(lane?block.z:block.z-block.d*.5+(estate?block.d:0));
  const yaw=orient(x,z,estate?gx-u:u,estate?gz-v:v);
  const name=estate?'恒达世纪新城 · '+block.number+'号楼':block.label?'幸福小区 · '+block.label+'号楼':names[block.kind];
  result.push({key,site,index:i,block,name,jump:{x,z,yaw,pitch:pitch??(lane?.197:estate?.247:.229),savedPhase:0}})
 })
}
export const frontages=result;
const keyed=new Map(result.map(v=>['#'+v.key,v]));
export function exteriorStart(hash){return keyed.get(hash)}
