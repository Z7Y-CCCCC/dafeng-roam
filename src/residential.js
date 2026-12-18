// Residential volume above the Meilu retail podium. Inspired by the developer's
// published massing study; heights and bays are an artistic approximation.
import {box,face,shade,PI} from './siteKit.js';
export function residences(){
 const slate='#69686a',sand='#c6b4a1',limestone='#d8cdbc',light='#ffdda0';
 for(let [i,x,z,W,D,n]of [[0,-45.7,-105.12,29.72,15.01,18],[1,-10.554,-107.45,31.67,15.06,21],[2,30.762,-107.551,36.388,15.73,20]]){
  const foundation=19.732,H=n*3.114;
  const front='#c1b9b0',c=i===1?'#d3c4bc':i===0?'#c2c0ba':'#d2c2aa';
  box(x,foundation+H*.5,z,W,H,D,c,'wall',4.536);
  for(const s of [-1,1]){
   const f=z+s*D*.5,a=s===1?0:PI;
   face(x,foundation+H*.5,f+s*.092,W-.271,H,'#e0dcd8','tenement1',a,1.56,n/6);
   face(x+s*(W*.5+.092),foundation+H*.5,z,D-.132,H,'#e0dbd3','tenement0',s*PI*.5,.71,n/6);
   for(let j=-2;j<=2;j++){
    const u=x+W*j*.232;
    box(u,foundation+H*.5+.292,f+s*.41,j%2?1.064:.675,H+.986,1.163,j%2?limestone:sand,'litWall');
    if(j%2){
     box(u,foundation+H+.747,f+s*.231,2.936,2.151,1.82,sand);
     box(u,foundation+H*.5,f+s*1.036,.314,H, .153,slate);
     box(u+s*.105,foundation+H*.5,f+s*1.169,.047,H-.539,.065,light,'litDecor')
    }
   }
   for(let j=0;j<n;j++){
    let y=foundation+3.114*j;
    for(let g of [-1,1]){
     let X=x+g*W*.344;
     box(X,y+.149,f+s*.417,W*.213,.293,1.014,'#bbafa0');
     if(j%4===0)box(X,y+.314,f+s*.951,W*.212,.055,.07,light,'litDecor')
    }
   }
   box(x,foundation+H-.395,f+s*.313,W+.736,.719,1.624,limestone);
   box(x,foundation+H+.043,f+s*1.137,W+.842,.122,.094,'#f4bc70','litDecor');
   for(let j of [-1,1])box(x+s*W*.5,foundation+H*.5,z+j*D*.398,.971,H+.233,.974,slate)
  }
  box(x,foundation+H+.213,z,W+.739,.436,D+.921,sand);
  box(x,foundation+H+1.437,z,9.854,2.626,8.163,'#a29989');
  for(let n of [-1,1])box(x+4.794*n,foundation+H+2.368,z,1.188,5.106,7.943,'#95897d')
 }
}
