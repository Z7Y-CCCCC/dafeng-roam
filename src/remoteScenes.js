// Exterior-only geometry for isolated attractions.  The scene represents the
// attraction footprint and its public-facing entry experience; no route to it
// or adjacent town fabric is fabricated.
import {box,beam,plane,face,post,oval,ring,sign,PI,TAU} from './siteKit.js';

const fence=(k,x,z,w,d,c='#d9c68e')=>{
 for(const s of [-1,1])for(let i=0;i<=Math.max(2,Math.round(w/24));i++)post(x-w*.5+w*i/Math.max(2,Math.round(w/24)),z+s*d*.5,.02,1.25,.055,c,'fine',4);
 for(const s of [-1,1])for(let i=0;i<=Math.max(2,Math.round(d/24));i++)post(x+s*w*.5,z-d*.5+d*i/Math.max(2,Math.round(d/24)),.02,1.25,.055,c,'fine',4);
};
const treeLine=(k,w,d,n=12)=>{for(let i=0;i<n;i++){const x=-w*.42+w*(i+.5)/n,z=-d*.4+Math.sin(i*2.17)*d*.18;k.tree(x,z,6.2+(i%3),2.5)}};
function title(k,text,x,z,w){
 k.name(text,x,z,w,7,0);
 sign(text,x,4.4,z,w,.82,PI,{bg:'#24695f',fg:'#fff4d4'});
}
function port(k){
 k.deck(0,0,1320,860,.04,'#b9c9c2','plaza',.22,18);
 k.solid(0,2.2,-270,1040,4,210,'#829b9a');k.solid(0,2.2,110,580,4,160,'#718d8d');
 for(let i=-4;i<=4;i++)beam([i*96,4.3,-365],[i*96,4.3,205],.14,.14,'#d7e0d8','fine',8);
 for(let i=-3;i<=3;i++)k.tree(i*110,260+(i%2)*34,10,3.5);
 box(0,5,-408,360,7,24,'#d7e3df','fine');title(k,'大丰港',0,-425,22);
 k.name('中央大道1号 · 码头外部示意',0,-120,520,190,0);
}
function zoo(k){
 k.deck(0,0,740,450,.05,'#9dbc83','grass',.22,14);fence(k,0,0,728,438,'#b59a69');
 k.solid(0,2.5,-180,112,5,32,'#d86147');k.solid(0,2.5,-208,84,5,16,'#f2d8a6');
 title(k,'大丰港动物园',0,-228,30);
 box(-178,.11,28,188,5,92,'#7bb8bd','water');box(180,.11,42,168,5,70,'#7bb8bd','water');
 for(const [x,z,w,d,c]of [[-248,100,160,105,'#87aa73'],[0,120,188,106,'#c9b27a'],[245,110,164,98,'#8aa96e'],[-210,-65,156,84,'#b9a873'],[220,-70,172,88,'#c3a66c']]){box(x,.08,z,w,.16,d,c,'grass');fence(k,x,z,w,d,'#d3bf8b')}
 treeLine(k,620,390,16);for(let i=0;i<5;i++)k.tree(-300+i*150,190,7+i%2,3.2);
 k.name('乌邦斯麋鹿苑 · 猛兽部落 · 珍禽园 · 大熊猫乐园',0,210,540,90,0);
}
function ocean(k){
 k.deck(0,0,700,333.333,.05,'#b9d0c7','plaza',.22,12);fence(k,0,0,688,321,'#e4d19c');
 k.solid(-60,6,-22,250,12,96,'#80aeb7');k.solid(120,4,90,130,8,70,'#d8e1d9');
 k.solid(-160,2,104,88,4,48,'#e0bd86');k.solid(252,2,105,80,4,52,'#e0bd86');
 title(k,'大丰港海洋世界',-60,-91,34);k.name('海洋科技馆 · 水族馆 · 海洋剧场 · 游客中心',0,137,550,62,0);
 for(let i=-4;i<=4;i++)k.tree(i*68,-140+(i%2)*13,6,2.4);
}
function zhiqing(k){
 k.deck(0,0,430,136.434,.05,'#b4c78f','grass',.22,10);fence(k,0,0,418,124,'#a78e66');
 for(const [x,z,w,d]of [[-130,-5,82,36],[0,-5,92,42],[130,-5,82,36]])k.solid(x,2.4,z,w,4.8,d,'#b88a62');
 for(const x of [-170,-95,95,170])k.tree(x,44,8,2.9);title(k,'上海知青纪念馆',0,-49,30);k.name('场部旧址 · 主题馆外部 · 影视基地外部',0,48,330,38,0);
}
function milu(k){
 const w=5200,d=5130.7692308;k.deck(0,0,w,d,.02,'#89aa73','grass',.2,28);
 // A sparse wetland pattern keeps the huge official footprint readable while
 // staying an attraction-only scene, not a fabricated surrounding county.
 for(const [x,z,rx,rz]of [[-1150,-900,750,230],[-300,760,920,250],[980,-420,660,190],[1250,1040,540,220]]){
  oval(x,.08,z,rx,rz,'#79b8b8','water',72,20);
 }
 for(let i=0;i<34;i++){const x=-w*.43+(i%9)*w*.105,z=-d*.42+Math.floor(i/9)*d*.21;k.tree(x,z,7+(i%4),3.1)}
 fence(k,0,0,w-18,d-18,'#bca77b');k.solid(0,2.4,-d*.43,180,4.8,24,'#d1b27d');title(k,'中华麋鹿园',0,-d*.47,34);
 k.name('湿地 · 林地 · 草滩 · 麋鹿文化园（官方核心景区范围）',0,d*.43,1200,100,0);
}
function hope(k){
 const w=974.7,d=974.7;k.deck(0,0,w,d,.04,'#9fbe84','grass',.2,18);fence(k,0,0,w-18,d-18,'#b79b69');
 // The planning envelope is large; keep the playable detail concentrated in
 // the named plant-garden core rather than inventing surrounding villages.
 for(let i=-5;i<=5;i++){k.solid(i*74,0,-240,7,.12,430,'#7aab72');k.solid(i*74,0,230,7,.12,330,'#7aab72')}
 for(let i=-4;i<=4;i++)k.tree(i*96,80+(i%2)*38,8+(i%3),3.1);
 box(-270,.12,0,170,0.18,104,'#78b9bb','water');box(252,.12,92,210,0.18,80,'#78b9bb','water');
 k.solid(0,3.2,-385,178,6.4,32,'#d5b27e');title(k,'希望的田野',0,-404,30);k.name('草庙红名贵植物园 · 规划边界外部',0,390,520,72,0);
}
function wild(k){
 const w=2828.4,d=707.1;k.deck(0,0,w,d,.02,'#769e72','grass',.16,28);
 for(const [x,z,rx,rz]of [[-810,0,510,190],[0,40,640,205],[820,-25,440,170]])oval(x,.06,z,rx,rz,'#6fa9a6','water',64,18);
 for(let i=0;i<26;i++){const x=-w*.45+(i%13)*w*.075,z=-d*.3+Math.floor(i/13)*d*.55;k.tree(x,z,7+(i%4),3.1)}
 // Low boardwalk and an unlit observation deck reflect the dark-sky reserve.
 beam([-1020,2,-220],[1020,2,-220],.16,.16,'#b88b59','fine',9);beam([1020,2,-220],[1220,2,150],.16,.16,'#b88b59','fine',9);
 ring(560,2,0,120,120,10,10,'#d5b57c','fine',0,TAU,48,9);k.solid(560,3.1,0,58,6.2,58,'#7e9b74');
 title(k,'黄海野鹿荡',0,-d*.5+42,31);k.name('200公顷滨海湿地 · 暗夜星空保护地（仅景点本体）',0,d*.5-42,1000,74,0);
}
function dream(k){
 const w=748.3;k.deck(0,0,w,w,.04,'#84ad73','grass',.2,20);fence(k,0,0,w-18,w-18,'#b89a6b');
 const rows=11;for(let i=0;i<rows;i++){const off=(i%2)*18;beam([-w*.4+off,-w*.28+i*47],[w*.4+off,-w*.28+i*47],.22,.22,'#4f875f','fine',8)}
 for(let i=0;i<10;i++)beam([-w*.39+i*83,w*.28],[w*.39-i*83,w*.28],.22,.22,'#4f875f','fine',8);
 box(-220,.12,120,120,.2,78,'#6fa7aa','water');box(220,.12,128,120,.2,78,'#6fa7aa','water');
 k.solid(0,4,-w*.43,196,8,26,'#d36e4b');k.solid(0,5,-w*.43+26,148,10,18,'#efcf95');title(k,'梦幻迷宫',0,-w*.5+22,30);k.name('植物迷宫 · 乐园 · 花园（规划边界外部）',0,w*.5-34,560,68,0);
}
function waterMargin(k){
 const w=560,d=250;k.deck(0,0,w,d,.04,'#9dbd87','grass',.2,12);fence(k,0,0,w-14,d-14,'#b49a70');
 box(-120,.08,0,126,.16,102,'#75b2b5','water');box(98,.08,15,102,.16,82,'#75b2b5','water');
 beam([-230,1,0],[230,1,0],.2,.2,'#b9834d','fine',8);k.solid(0,3,-94,128,6,22,'#c27d58');k.solid(0,4,-108,84,8,14,'#e3b67b');
 for(let i=-2;i<=2;i++)k.tree(i*86,78+(i%2)*12,7,2.8);title(k,'中华水浒园',0,-125,31);k.name('施耐庵文化核心区 · 景区本体外部',0,109,390,64,0);
}
function daymoon(k){
 const w=1400,d=857.1428571;k.deck(0,0,w,d,.03,'#a9c58d','grass',.2,18);fence(k,0,0,w-18,d-18,'#b9a776');
 // North circular lake + south crescent read as the documented sun/moon form.
 oval(-220,-.02,-150,360,270,'#83bdc5','water',80,20);oval(250,-.02,150,430,250,'#83bdc5','water',80,20);
 k.solid(0,2.6,-d*.43,180,5.2,28,'#d7b47d');title(k,'日月湖',0,-d*.47,30);
 beam([-540,1.3,170],[520,1.3,170],.18,.18,'#af8353','fine',9);
 for(let i=-5;i<=5;i++)k.tree(i*112,-d*.37+(i%2)*28,7+(i%3),3.2);
 k.name('水域1800余亩 · 东岸景观带（仅湖区与景观节点）',0,d*.43,900,70,0);
}
function hengbei(k){
 const w=340,d=219.6078431;k.deck(0,0,w,d,.05,'#a7c888','grass',.2,10);fence(k,0,0,w-12,d-12,'#b49a70');
 box(-48,.1,18,94,.18,55,'#78b6b8','water');beam([-130,1.1,-12],[130,1.1,-12],.18,.18,'#bd8c51','fine',7);
 for(let i=-5;i<=5;i++){k.tree(i*29,-55+(i%2)*12,5.5+(i%3)*.6,2.2);k.tree(i*29,63+(i%2)*11,5.5+(i%3)*.5,2.2)}
 k.solid(0,2.8,-d*.42,118,5.6,24,'#d2b178');title(k,'恒北村梨园风光',0,-d*.47,28);
 k.name('梨园风光主题公园 · 湖心亭 · 文化长廊（112亩本体）',0,d*.43,300,58,0);
}
function miluTown(k){
 const w=2400,d=1595.8333333;k.deck(0,0,w,d,.03,'#8aaa73','grass',.2,26);fence(k,0,0,w-18,d-18,'#bba779');
 // A low-density town shell: only the published planned attraction envelope.
 k.solid(0,2.1,-d*.4,420,4.2,30,'#d2b17d');
 for(const [x,z,ww,dd]of [[-560,-180,260,120],[-200,-210,240,110],[180,-190,300,126],[560,-205,220,104],[-380,180,310,130],[40,175,270,118],[430,170,290,126]])k.solid(x,3.2,z,ww,6.4,dd,'#b9a37e');
 for(let i=-8;i<=8;i++)k.tree(i*130,470+(i%2)*34,8+(i%3),3.2);
 k.tree(-830,230,10,3.6);k.tree(820,240,10,3.6);title(k,'麋鹿风情小镇',0,-d*.45,32);
 k.name('黄海湿地入口 · 规划3.83平方公里（仅小镇规划本体）',0,d*.43,1100,72,0);
}
const makers={port,zoo, ocean, zhiqing, milu, hope, wild, dream, 'water-margin':waterMargin,daymoon,hengbei,'milu-town':miluTown};
export function buildRemote(k){
 const fn=makers[k.s.remote.style];
 if(fn)fn(k);
}

