// Cross sections compiled from street-axis matches, not nearest-business matches.
// IDs are stable groups in district.json. Where a corrected street crosses
// more than one original group, retain the finer source/edge distinction.
// Distances are in-game approximations; see research/civic/coverage.
import branch from './branchContext.json';
import {westProfile} from './westBendPlan.js';
const multi=new Set([82,105,106,110,123,125,212,214,247,248]);
const old=new Set([108,109,113,114,116,117,122,128,129,132,139,195,198,199,202,207,217,218,219,222,233,240,246]);
const alley=new Set([133,134,135,137,140,144,176,205,245]);
const local=new Set([115,131,145,148,151,153,259,269,271]);
const ruralOrOpen=new Set([75,96,97,98,99,100,101,102,126,147,155,156,157,158,162,212,258,262,271,273,274]);
const dividerRadius={none:0,white:.102,dark:.102,steel:.881,lake:1.355,broad:1.76,parapet:.47,hedge:1.035};
export function observedSection(e,base){
 const {k,x,z,w}=e,id=e.source??k,idx=e.splitOf??e.index,renmin=idx>=355&&idx<=359;
 let {type,lanes,mark,divider,edge,shoulder,sidewalk,lamps,plant,bays,cables,tint}=base;
 let edgeColor='',pavers='',surface='',balls=false;
 if(k===1&&x>=4930){lanes=idx<=41?4:3;divider='hedge';mark='none';plant='belt';lamps='median'}
 if(k===21||k===22||k===280){
  const green=k!==22||idx<=313;
  lanes=idx>=305&&idx<=309?4:3;divider=green?'hedge':z>2300?'none':'white';mark=green?'none':'double';
  plant=green?'belt':'avenue';lamps=green?'median':'paired';if(idx>=305&&idx<=308)cables=1
 }
 if(k===25){lanes=2;divider='none';mark='double';plant=z< -2310?'spare':'row';lamps='single'}
 if(k===26){
  divider='none';lanes=2;mark='double';plant='row';
  if(renmin){lanes=1;mark='renmin';type='old';shoulder=3.86;edge=false;plant='spare';lamps='none';bays=false}
  else if(z>3600){divider='hedge';mark='none';lamps='median';plant='belt'}
 }
 if(k===27){lanes=1;mark='solid';divider='none';edge=false;plant='avenue';shoulder=1.15}
 if(k===28){lanes=1;mark=z>1670?'dash':'solid';edge=z>1670;plant='row';pavers=z>1670?'red':'';bays=z<1050}
 if(k===29){lanes=2;divider='none';mark='double';plant='belt'}
 if(k===30){lanes=z<990?2:1;divider='none';mark=z<990?'double':z<2500?'worn':'solid';edge=z<990||z>2500;plant='row';cables=z>990?1:0;if(z>990)shoulder=2.05}
 if(k===31||k===32||k===34){lanes=3;divider='hedge';mark='none';lamps='median';plant='belt';balls=k===34||k===32&&z<920;tint=k===31&&z< -1340?1:0}
 if(k===33){lanes=2;mark='double';divider='none';plant='row'}
 if(k===35){lanes=3;divider=z<920?'white':'none';mark='double';plant='avenue';balls=z<805}
 if(k===36){lanes=1;mark='dash';cables=1;pavers='red';shoulder=2.45;plant='row';sidewalk=3.54}
 if(k===37){lanes=2;divider='steel';mark='none';lamps='median';plant='belt';cables=2;shoulder=2.05}
 if(k===38){type='works';plant='works';divider='none';lamps='paired'}
 if(k===40){lanes=2;divider=x< -2100?'dark':'none';mark=x< -2100?'none':'solid';lamps='paired';plant='belt'}
 if(k===41){type='works';plant='belt'}
 if(k===42){lanes=x< -2680?1:2;mark=x< -2680?'dash':'double';plant=x< -2680?'works':'belt'}
 if(k===43){lanes=2;mark='double';plant='belt';balls=x>=2200&&x<3450;cables=x<2090||x>4250?1:0}
 if(k===44){mark='whiteDash';bays=true;pavers='red';plant='row';edge=false;sidewalk=3.54}
 if(k===45){plant='row';divider='none'}
 if(k===46){type='old';mark='none';edge=false;surface='slab';plant='spare';lamps='few'}
 if(k===47){type='old';mark='dash';edge=true;edgeColor='amber';cables=1;bays=true;plant='spare'}
 if(k===48){lanes=2;mark='double';divider=x<2720?'white':'none';plant=x>3350?'belt':'row';sidewalk=3.76}
 if(k===49){lanes=2;mark='double';divider='none';plant=x> -420?'belt':'row';sidewalk=3.81}
 if(k===50){mark='dash';bays=true;edge=false;cables=x>1300?1:0;plant=x>1300?'spare':'row';type='old'}
 if(k===51){type=x<3980?'old':'local';mark=x<3980?'none':x<5430?'dash':'solid';edge=x>3980;plant=x<3980?'spare':'row';lamps='single';bays=x<3980;pavers=x>3980?'red':'';cables=x>4820&&x<5610?1:0}
 if(k>=52&&k<=56){type='lane';mark='none';edge=k===53||k===55;edgeColor='amber';bays=k<=53;lamps='few';plant='spare';sidewalk=k<=53?2.47:1.42;cables=k>=55?1:0;if(k===54||k===56)surface='slab'}
 if(k===57){lanes=2;mark='double';plant='row';sidewalk=3.88}
 if(k===58){lanes=3;plant='belt';lamps='median';type='gateway';divider=idx>=637&&idx<=640?'white':'broad';mark='none';cables=idx===641?2:0}
 // The bridge itself is clipped to chainage, leaving both ends as a trunk
 // road. Don't turn over a kilometre of northern approach into a bridge.
 if(id===56){type='lane';lanes=1;mark='none';edge=false;sidewalk=1.42;cables=1;plant='spare';lamps='few';surface='slab'}
 if(k===283){type='lane';lanes=1;mark='none';edge=false;sidewalk=1.51;cables=0;plant='spare';lamps='few';surface=''}
 if(k===285){type='local';lanes=2;mark='double';divider='none';edge=true;lamps='paired';plant='row';sidewalk=3.65}
 if(k===286){type='residential';lanes=1;mark='none';divider='none';edge=false;lamps='paired';plant='spare';bays=true;sidewalk=3.94}
 if(k===63&&x<1140)edgeColor='amber';
 if(k===70){mark='dash';type='works';balls=true;if(idx>=783&&idx<=786)shoulder=1.7;
  if(idx===786&&Math.min(e.a.x,e.b.x)>=3120){edge=false;shoulder=0;lamps='none';cables=0}
 }
 // Fukang and Chuangye: separately reviewed parallel streets. The old
 // unmarked concrete and dark asphalt are not interchangeable.
 if(k===288||k===289){
  type='works';lanes=1;divider='none';mark=k===288?'none':'dash';surface=k===288?'slab':'';
  edge=false;shoulder=0;sidewalk=k===288?1.47:1.94;plant='works';lamps='none';bays=false;cables=0
 }
 if(id===75||id===274){lanes=2;type='local';mark='none';divider='hedge';edge=true;plant='row';lamps='paired';sidewalk=3.15;bays=false}
 if(id===79){mark=idx===808?'worn':'dash';type='works';balls=true;edge=true;bays=false}
 if(k===71){tint=z<0?1:0;edge=z<0;balls=z<0}
 if(k===76||k===77){mark='dash';edge=false}
 if(k===84){plant='spare';type='old';mark='none';bays=true;edge=false}
 if(k===86)surface='slab';
 if(multi.has(id)){
  lanes=2;mark='double';edge=true;divider='none';plant=id===123?'belt':'row';type='local';sidewalk=3.58;
  if(id===123||id===105)tint=1;
  if(id===110&&z<0){lanes=1;mark='solid';shoulder=1.72}
 }
 if(id===83){lanes=3;divider='hedge';mark='none';plant='belt';type='city';lamps='median'}
 if(old.has(id)&&k!==283){
  type='old';lanes=1;mark=[109,132,240].includes(id)?'dash':'none';
  edge=[109,116,117,128,129,195,198,202,218,219,233,240].includes(id);
  if(edge&&id!==109)edgeColor='amber';
  tint=[108,198,222].includes(id)?1:0;plant=[108,128,198,219,240,246].includes(id)?'row':'spare';lamps='few';
  if([108,113,114,116,117,122,128,129,139,195,198,233].includes(id))cables=1;
  bays=[108,109,116,117,122,217,219,222,246].includes(id);
  if(id===117)pavers='red';if(id===113)surface='slab';if(id===246)surface='';
  sidewalk=id===109?3.14:id===129?1.5:2.29
 }
 if(alley.has(id)){
  type='lane';mark='none';edge=false;surface='slab';plant=id===144?'row':'spare';lamps='none';sidewalk=1.27;
  if([133,134,137,144].includes(id))cables=1
 }
 if(local.has(id)){
  type=id===131?'works':'local';lanes=1;mark=id===259||id===115||id===153?'solid':'dash';plant='row';
  edge=[131,145,153,259,271].includes(id);cables=edge?1:0;if(id===148||id===151)balls=true
 }
 if(id===146||id===171){type='local';mark='none';edge=false;plant='belt';balls=true;if(id===171)pavers='red'}
 if(id===255||id===266||id===268||id===258){type='local';mark=id===255?'solid':'none';edge=false;lamps='none';sidewalk=1.89;bays=false}
 if(id===260||id===261||id===272){type='works';mark=id===260?'worn':'none';surface=id===260?'':'earth';lamps='few';edge=false;cables=1;plant='spare'}
 // Overhead references establish the surrounding land, not a road
 // name, number of lanes, shop, utility line or pavement material.
 let context=branch[id]||'';
 if(context==='split')context=z>0?'estate':'bank';
 if(k===276)context=id===255?'bridge':'old';
 if(k===285)context='office';
 if(k===286)context='estate';
 const channel=k===73&&idx>=793&&idx<=799||idx===991;
 const terrainVerge=channel||ruralOrOpen.has(id)||e.kind==='gravel',softShoulder=channel||id>=96&&id<=102||e.kind==='gravel';
 if((!e.id||terrainVerge)&&context){
  if(context==='open'||context==='nursery'||context==='bank'||context==='village')bays=false;
  if(context==='open'||context==='nursery'){lamps='none';plant='spare'}
 }
 // Garden lanes are unpainted. The asphalt edge runs directly into soil,
 // not a town footway with paving stones, rain grates or tactile strips.
 if(softShoulder){
  type='lane';lanes=1;mark='none';divider='none';edge=false;shoulder=0;sidewalk=.57;
  lamps='none';plant='spare';bays=false;cables=0;surface=''
 }
 if(id===158){type='works';lanes=1;mark='none';edge=false;divider='none';surface='slab';plant='row';lamps='single';balls=true;bays=false;sidewalk=2.12}
 if(id===156||id===157){type='works';lanes=1;mark='none';edge=false;divider='none';plant='works';lamps='few';bays=false;sidewalk=1.91}
 if(id===162){type='local';lanes=2;mark=idx===1083?'none':'double';edge=true;divider=idx===1083?'hedge':'none';plant='row';lamps='paired';bays=false;sidewalk=2.72}
 if(id===271)mark='solid';
 if(e.kind==='gravel'){surface='earth';plant='spare';lamps='none';cables=0;sidewalk=.39}
 if(e.kind==='bend'||e.kind==='works'){type='local';lanes=1;mark='none';edge=false;bays=false;lamps='none';sidewalk=1.48}
 if(e.kind==='limit'){lamps='none';bays=false;cables=0}
 // Further on-axis photos. Do not propagate a short observation across
 // another street bearing the same name or to the offset service road.
 if(id===103){type='works';lanes=1;surface='slab';divider='none';mark='none';edge=false;lamps='none';bays=false;sidewalk=1.22}
 if(idx===883){lamps='single';plant='row';sidewalk=1.53}
 if(idx===726){type='local';lanes=1;mark='solid';edge=true;divider='none';shoulder=.18;plant='row'}
 if(idx>=667&&idx<=674){
  type='gateway';lanes=3;edge=true;shoulder=.39;plant='belt';lamps='none';bays=false;sidewalk=3.21;
  divider=idx<670?'none':'white';mark=idx===667||idx===669?'double':'none';balls=false;tint=idx===668||idx===669?1:0
 }
 if(idx===206){mark='dash';edge=true;shoulder=1.65;plant='row'}
 if(idx===168){cables=1;lamps='single';bays=true}
 if(idx===602){cables=1;bays=true;edge=true;shoulder=.48}
 if(idx===688){type='residential';mark='none';divider='none';lanes=1;edge=false;plant='row';balls=true;lamps='single'}
 if(idx===804){mark='worn';cables=1}
 if(idx===916){type='old';mark='whiteDash';divider='none';edge=false;bays=true;sidewalk=3.61;plant='spare';lamps='few'}
 if(idx===925||idx===1201){type='old';mark='none';edge=true;edgeColor='amber';cables=1;plant='spare';lamps='few'}
 if(idx===1050){type='works';edge=false;mark='none';lamps='single';sidewalk=2.68}
 if(idx===1051){type='local';lanes=2;mark='double';divider='none';edge=true;lamps='single';shoulder=.35;plant='spare';bays=false;sidewalk=2.74}
 if(idx===1061){type='works';lanes=1;mark='solid';edge=true;lamps='single';cables=1;sidewalk=2.08}
 if(idx===1180){type='local';mark='none';divider='none';edge=true;lamps='none';plant='spare';bays=false;sidewalk=2.4}
 if(idx===1211||idx===1206){type='lane';lanes=1;mark='none';divider='none';edge=false;shoulder=0;sidewalk=1.2;lamps='none';plant='spare';bays=false;cables=0;surface=''}
 if(e.kind==='archway'){
  type='lane';lanes=1;mark='none';divider='none';edge=true;edgeColor='amber';shoulder=0;sidewalk=1.06;
  plant='spare';lamps='none';bays=false;cables=0;pavers='';surface=''
 }
 // 2022 cinema lane: worn white margins, yellow interrupted centre and
 // side parking, including a historical service-road crossing at the south.
 if(idx===982){type='old';lanes=1;mark='dash';edge=true;edgeColor='white';divider='none';shoulder=.31;lamps='none';bays=false;cables=0;plant='spare';sidewalk=2.13}
 if(k===45){type='city';lanes=2;divider='none';mark='double';edge=true;edgeColor='white';shoulder=.31;lamps='paired';plant='row';bays=false;sidewalk=2.619;cables=0}
 if(k===74){type='local';lanes=1;divider='none';mark='solid';edge=true;edgeColor='white';shoulder=.35;lamps='single';plant='row';bays=false;sidewalk=2.18;cables=0}
 if(idx===1011){type='local';lanes=2;mark='double';edge=true;divider='none';shoulder=.31;sidewalk=2.37;bays=false;plant='spare';lamps='single'}
 if(k===3&&(idx===59||idx===60&&x<2323)&&!e.oneWay){
  type='city';lanes=2;mark='double';edge=true;divider='dark';shoulder=.21;sidewalk=3.58;bays=false;plant='spare';lamps='none'
 }
 if(e.oneWay){
  type='service';lanes=e.w>6?2:1;mark='none';edge=false;divider='none';shoulder=0;
  sidewalk=e.slip?0:2.17;bays=false;plant='spare';lamps='none';cables=0;balls=false;pavers='';surface=''
 }
 if(idx===1018||idx===1268||idx===1057){type='works';lanes=1;mark='dash';divider='none';edge=false;shoulder=4.86;sidewalk=2.84;plant='spare';lamps='none';bays=false;cables=0;balls=false;pavers='red'}
 if(idx>=1019&&idx<=1036){
  type='works';lanes=1;mark=idx===1025||idx===1026||idx===1036?'dash':idx>=1030?'none':'solid';
  divider='none';edge=false;shoulder=4.86;sidewalk=2.84;plant='spare';lamps='none';bays=false;cables=0;balls=false;pavers=''
 }
 if(idx===1241){mark='worn';pavers='red'}
 // Opposing 2022 views past the Jinyu gate show a single broken yellow
 // line and white parking margins, not the default unmarked 13 m street.
 if(idx===188||idx===189){mark='worn';edge=true;edgeColor='white';shoulder=2.042}
 if(idx===1254||idx===1255){surface='';mark='dash';edge=true;edgeColor='white';plant='row'}
 if(idx===1261){type='local';lanes=2;mark='double';divider='none';shoulder=3.05;edge=true;edgeColor='white';lamps='none';plant='spare';sidewalk=3.72;cables=0;bays=false}
 if(idx===553||idx===559||idx===564){divider='none';edge=true;edgeColor='amber';mark='double';lanes=2;plant='row'}
 if(id===119||id===120||idx===476||idx>=582&&idx<=587){
  const changed=westProfile(e,{type,lanes,mark,divider,edge,shoulder,sidewalk,lamps,plant,bays,cables,tint,context,pavers,surface,edgeColor});
  ({type,lanes,mark,divider,edge,shoulder,sidewalk,lamps,plant,bays,cables,tint,context,pavers,surface,edgeColor}=changed)
 }
 // The contiguous old-street shopfronts have paving right up to the kerb.
 // The broken yellow shoulder is drawn from the site plan, not a centreline.
 if(idx===557||idx===558){divider='none';mark='double';lanes=2;edge=true;edgeColor='amber';shoulder=.205}
 if(idx===839||idx===840){mark='none';edge=false;type='old';lamps='none';plant='spare';pavers='red';cables=0;bays=false;sidewalk=3.25;divider='none';shoulder=1.6}
 if(channel){surface='slab';sidewalk=1.032;context='village'}
 if(e.walkStreet){
  type='pedestrian';lanes=1;mark='none';divider='none';edge=false;shoulder=0;sidewalk=0;
  lamps='none';plant='spare';cables=0;balls=false;bays=false;surface='';pavers='red'
 }
 if(k===279)pavers='red';
 if(idx===503){sidewalk=1.89;pavers='red';mark='none';lamps='none';edge=false}
 const mid=dividerRadius[divider];
 const lane0=idx===668?3.6:mid+(mid>.2?.269:mark==='double'?.246:.135);
 const lane1=w*.5-Math.max(shoulder,edge?.402:.18);
 return {...base,type,lanes,mark,divider,mid,lane0,lane1,edge,shoulder,sidewalk,lamps,plant,bays,cables,tint,renmin,edgeColor,pavers,surface,balls,context,terrainVerge,softShoulder}
}
