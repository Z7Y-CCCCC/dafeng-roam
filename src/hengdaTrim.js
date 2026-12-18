// The street and canal elevations are different buildings visually. These
// are exterior skins only: no inferred homes, walls, stairs or unit labels.
import {box,quad,labelFace,PI,seeded,sign} from './siteKit.js';
import {planar} from './streetLife.js';

// Both end walls are visible in the same frame (gh16 / foGate21). Distances
// below run from the kerb towards the estate. They are facade proportions,
// not a second alignment for either of the two surveyed building footprints.
export function entranceReturn(k,b,H){
 const {x,z,w,d}=b,side=Math.sign(-x),A=side*PI*.5,X=x+side*w*.5;
 const {B,P,A:tile}=planar(X,z,A),at=s=>side*(s-d*.5);
 const frame='#a9a79e',edge='#595e5c';
 B(0,H*.5,.061,d,H,.164,'#c4c2bb','solid');
 for(let i=0;i<=d;i+=1.21)B(at(i),H*.5,.152,.017,H,.019,'#8a8a83');
 for(let j=1;j<H;j+=1.09)B(0,j,.153,d,.016,.018,'#999993');
 const cooler=(s,y,i)=>{
  B(at(s),y,.362,.878,.526,.407,'#b0b1a9');
  tile('hdBox',i%4,at(s),y,.574,.857,.511);
  B(at(s),y-.303,.391,.957,.082,.507,'#575f60')
 };
 if(b.number===19){
  // The west block is mostly blind on the return, not a long shop window.
  // Two very distinct concrete ledges, small openings and a blue fascia.
  const l=2.86,r=d-1.73,m=at((l+r)*.5);
  B(m,3.113,.39,r-l,1.001,.586,'#284e68','solid',true);
  B(m,3.624,.471,r-l+.2,.123,.68,'#b4b2a5');
  B(m,2.604,.471,r-l+.2,.101,.68,edge);
  B(at(d-4.31),1.337,.157,4.882,2.524,.055,'#434b4b');
  tile('shoprow',3,at(d-4.31),1.345,.192,4.794,2.469);
  for(const a of [l,r])B(at(a),1.327,.223,.383,2.644,.218,'#b5b0a7');
  for(const t of [0,1,2]){
   const y=5.643+t*3.534;
   for(const s of [5.14,9.71,d-3.708]){
    B(at(s),y,.169,1.484,1.456,.054,'#686b67');
    tile('hdPane',t?8:3,at(s),y,.206,1.339,1.346)
   }
   for(const s of (t===2?[3.382,d-2.107]:[2.24,6.97,d-1.091]))cooler(s,y-.438,t);
   if(!t)continue;
   B(m,y-.64,.719,r-l,.162,1.367,edge,'solid',true);
   B(m,y-.159,1.262,r-l,.918,.249,'#989893','solid');
   B(m,y+.326,1.262,r-l+.016,.064,.278,'#c4c4bc');
   for(const s of [l+.1,r-.1])B(at(s),y-.22,.766,.197,.941,1.211,'#898b89','solid')
  }
  for(const h of [.341,2.504])B(at(1.225),h,.19,2.33,.088,.096,'#aaa399');
 }else{
  // portViewW: the yellow hotel fascia visibly wraps around the corner.
  // One shop, one stop and one navigation target. No 2016 rooftop lettering.
  const span=5.904,m=at(span*.5-.548),ochre='#e0ba68';
  B(m,3.275,.363,span,1.178,.637,ochre,'solid',true);
  B(m,3.929,.395,span+.013,.14,.778,'#4b5d67');
  sign('恒达商务宾馆',...P(m,3.275,.693),span-.147,1.122,A,{bg:ochre,fg:'#80251f'});
  B(m,2.564,.375,span,.174,.674,'#372927','solid',true);
  B(m,2.556,.717,span-.21,.054,.025,'#cd5b42','litDecor');
  for(const [s,W,i]of [[2.49,4.9,9],[7.719,4.884,6]]){
   B(at(s),1.326,.167,W,2.467,.104,edge);
   tile('shoprow',i,at(s),1.327,.228,W-.143,2.374);
   B(at(s+W*.5),1.334,.251,.244,2.613,.32,frame)
  }
  B(at(7.919),3.28,.219,4.96,1.027,.243,'#ded9c9','solid',true);
  for(let j=0;j<3;j++){
   const y=5.515+j*3.21;
   for(const s of [3.842,8.733]){
    tile('hdPane',s>5?2:9,at(s),y,.165,s>5?1.51:1.934,1.772);
    B(at(s),y-.951,.223,s>5?1.645:2.078,.115,.226,frame)
   }
   if(j<2)cooler(5.691,y-.496,j+1)
  }
 }
 k.wall(X+side*.113,z,.352,d,H)
}

// Recessed metal windows within a warm grey grid, with an open brise-soleil.
// The exposed gate returns are handled separately by entranceReturn.
export function shopElevation(b,f,H,base,FH){
 const {w,x,levels}=b,low=3.898,left=x-w/2,right=x+w/2;
 const r=seeded(241929+b.number*537),stone='#e7e3d9',stile='#b6b2a7';
 box(x,(low+H)*.5,f+.058,w,H-low,.182,'#ddd9d0','hdStone',4.04);
 box(x,low+.143,f+.264,w,.307,.628,'#938c80');
 const cols=b.number===19?26:14,span=w/cols;
 // Blue vertical glazing just west of the bus stop (second oblique and
 // front view). A different wall to its west does not share the open eave.
 const glazed=b.number===19?12:-5;
 for(let i=0;i<=cols;i++){
  const X=left+span*i;
  const major=i%4===0;
  box(X,(low+H)*.5,f+.242,major?.574:.307,H-low,.526,major?stone:'#d6d6d0','hdStone',3.09);
  box(X,(low+H)*.5,f+.527,major?.444:.178,H-low,.071,major?stile:'#a09c92');
  if(i===cols)break;
  const u=X+span*.5,broad=i%4===2;
  if(i===glazed||i===glazed+1){
   const y0=low+.302,Height=H+.161-y0;
   box(u,y0+Height*.5,f+.478,span-.104,Height,.297,'#66838e');
   for(let j=0;j<5;j++){
    const Y=y0+Height*(j+.5)/5;
    labelFace('hdPane',j%2?9:8,u,Y,f+.636,span-.103,Height/5-.052,0,'#aecbdb');
    box(u,Y+.426,f+.667,span-.079,.072,.089,'#7191a0','fine')
   }
   for(const j of [-1,0,1]){
    const v=u+j*span/3;
    box(v,y0+Height*.5,f+.713,.059,Height,.111,'#90a3a6','fine')
   }
   box(u,H+.193,f+.602,span,.258,.747,'#768f99');
   continue
  }
  const width=span-(broad?.792:.635);
  for(let j=1;j<levels;j++){
   const mid=low+.405+(H-low-.602)*(j-.5)/(levels-1);
   const grille=b.number===19&&r()>.19;
   const tile=grille?[0,1,2,3,4,5,12,13][Math.floor(r()*8)]:6+Math.floor(r()*6);
   const c=['#ebdec8','#f0edde','#d4cebe','#f1e2cb'][Math.floor(r()*4)];
   box(u,mid,f+.159,width+.153,2.485,.112,'#545652','fine');
   labelFace('hdPane',tile,u,mid,f+.229,width,2.357,0,c);
   box(u,mid-1.259,f+.332,width+.241,.154,.453,'#b3b0a4','fine');
   box(u,mid+1.239,f+.329,width+.201,.147,.412,'#827f75','fine');
   box(u,mid+.518,f+.286,width,.059,.071,grille?'#979a90':'#c1c4ba','fine');
   if(grille)box(u,mid-.81,f+.297,width,.048,.08,'#949389','fine');
   if(broad)for(const side of [-1,1])box(u+side*(width*.5+.038),mid,f+.308,.102,2.432,.181,'#d4d1c5','fine')
  }
 }
 if(b.number===18){
  box(x,H-.114,f+.319,w,.612,.669,'#7e7d78');
  box(x,H+.206,f+.483,w+.046,.126,.416,'#b1afa7');
  return
 }
 for(const t of [left+.31,right-.31]){
  box(t,(low+H)*.5+.52,f+.425,.793,H-low+1.059,1.166,'#e3e0d7','hdStone',3.79);
  box(t,H+1.093,f+.451,.817,.081,1.202,stile)
 }
 box(x,H-.198,f+.319,w-.77,.587,.63,'#56534b');
 const length=glazed>0?glazed*span+.38:w,mid=left+length/2;
 box(mid,H+.089,f+1.641,length-.725,.284,.264,'#8b897e');
 box(mid,H+.271,f+1.64,length-.694,.092,.331,'#d2ccc0');
 const count=Math.floor((length-1.59)/.462);
 for(let i=0;i<=count;i++){
  const X=left+.795+i*(length-1.59)/count;
  box(X,H+.002,f+.994,.118,.181,1.437,i%5?'#a39f93':'#898578','fine')
 }
}
// A shallow arch needs a south-facing fascia and soffit. The older generic
// cap had a vertical edge only on the side hidden by the building.
function arch(x,y,f,w){
 const z=f-1.899,depth=1.912,steps=12;
 for(let i=0;i<steps;i++){
  const a=i/steps-.5,b=(i+1)/steps-.5,l=x+w*a,r=x+w*b;
  const h=y-.476*a*a*4,H=y-.476*b*b*4;
  const rim=(bottom,top,p,c)=>quad([[l,h+bottom,p],[l,h+top,p],[r,H+top,p],[r,H+bottom,p]],c,'two');
  quad([[l,h,z],[r,H,z],[r,H,z+depth],[l,h,z+depth]],'#cbc7bb','two');
  quad([[l,h-.252,z],[r,H-.252,z],[r,H-.252,z+depth],[l,h-.252,z+depth]],'#9a9489','two');
  rim(-.247,-.185,z,'#847d73');rim(-.186,-.039,z,'#f1eee6');rim(-.04,.013,z-.005,'#c2bcb2')
 }
 for(const s of [-1,1]){
  box(x+s*(w*.5-.187),y-.684,f-1.504,.192,.631,.611,'#dcd7cd');
  box(x+s*(w*.5-.187),y-.401,f-1.537,.329,.133,.673,'#e5e1d8')
 }
}
export function canalRoom(x,f,Y,w,t,v,c,last,side){
 const u=f-1.311,light='#eae6dc';
 const style=t===0?v%5:v%3===2?6+v%6:[1,3,5,12,13][v%5];
 box(x,Y+1.426,f-.627,w,2.873,1.216,light);
 box(x,Y+.424,u+.077,w+.012,.801,.195,'#eeeae3','hdPlaster',5.66);
 // The brick panel stops early at the white return of each projecting bay.
 box(x+side*w*.103,Y+.443,u-.04,w*.73,.602,.053,c,'hdPlaster',5.76);
 box(x,Y+.037,f-.756,w+.245,.17,1.592,'#d8d4ca');
 box(x,Y+.829,f-.725,w+.226,.124,1.533,'#d3cec4','fine');
 labelFace('hdPane',style,x,Y+1.851,u-.018,w-.14,1.946,PI,v%3?'#f1e3cf':'#dedbcf');
 box(x,Y+2.774,u-.048,w+.04,.104,.177,'#bdb8ac','fine');
 box(x,Y+2.249,u-.055,w-.124,.058,.081,'#bbbcb2','fine');
 for(const s of [-1,1]){
  labelFace('hdPane',(v+3)%15,x+s*(w*.5+.013),Y+1.819,f-.668,1.084,1.937,s*PI*.5,'#dedccf');
  box(x+s*(w*.5-.034),Y+1.823,u-.043,.122,2.096,.14,'#dcd9ce','fine');
  box(x+s*w*.201,Y+1.818,u-.051,.054,1.89,.088,'#babab2','fine')
 }
 if(last)arch(x,Y+3.622,f,w+.579)
}
