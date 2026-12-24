// 大丰社交出片工坊 (Viral Social-Media Poster & Share Studio) + 内置漫游相册 (IndexedDB/localStorage).
// Instant 2x HiDPI Canvas 2D poster compositing for Xiaohongshu (3:4), Polaroid (1:1/4:5),
// Cinema Widescreen (16:9), Douyin/Lockscreen Wallpaper (9:16), Dafeng Cultural Scrapbook, and Raw Photo.
// 100% offline, CSP-safe, zero external network dependencies.
import {paintMark,markKey} from './landmarkMarks.js';
import {drawQR} from './qrCode.js';
import {createCapsuleUrl} from './viralEngines.js';

const DB_NAME='dafeng_roam_gallery';
const DB_STORE='photos';
const DB_VER=1;
const LS_KEY='dafeng_roam_gallery_v1';
const MAX_IDB_ITEMS=60;
const MAX_LS_ITEMS=12;

const TEMPLATES=[
 {id:'xhs',name:'小红书打卡卡',sub:'3:4 竖版',ratio:'3:4',icon:'xhs'},
 {id:'polaroid',name:'拍立得明信片',sub:'暖白手写',ratio:'1:1',icon:'polaroid'},
 {id:'cinema',name:'电影宽银幕',sub:'16:9 字幕',ratio:'16:9',icon:'cinema'},
 {id:'wallpaper',name:'抖音/锁屏壁纸',sub:'9:16 满屏',ratio:'9:16',icon:'wallpaper'},
 {id:'scrapbook',name:'文旅盖章手账',sub:'3:4 邮戳',ratio:'3:4',icon:'scrapbook'},
 {id:'raw',name:'纯净无框原图',sub:'原片高清',ratio:'orig',icon:'raw'}
];

const STICKERS=[
 {id:'none',name:'无贴纸'},
 {id:'miss',name:'我在大丰很想你'},
 {id:'fz',name:'丰中校友打卡'},
 {id:'fish',name:'二卯酉河钓王'},
 {id:'sky33',name:'大丰33°N晴空'},
 {id:'diary',name:'电子旅行日记'},
 {id:'jetpack',name:'起飞！火箭背包'},
 {id:'treasure',name:'盐城宝藏小城'}
];

const COPY_STYLES=[
 {id:'xhs',name:'小红书'},
 {id:'moments',name:'朋友圈'},
 {id:'douyin',name:'抖音'}
];

// 26+ poetic & witty location-aware Dafeng quotes paired with English cinema subtitles
const QUOTES=[
 {tags:['fz'],zh:'走过丰中南门与林荫长廊，青春的风好像从未停过。',en:'Walking past the south gate, the breeze of youth never fades.'},
 {tags:['fz'],zh:'把高三那年的晚风和晴空，重新折进今天的相册里。',en:'Folding those high-school summer skies back into today.'},
 {tags:['hh'],zh:'荷兰花海的风车一转，大丰的春天就漫过了整条地平线。',en:'Where windmills turn, spring spills across the Dafeng horizon.'},
 {tags:['hh'],zh:'不用飞去阿姆斯特丹，盐城大丰就有漫山遍野的郁金香。',en:'Fields of tulips blooming beneath the northern Jiangsu sky.'},
 {tags:['milu','milu-town','wild'],zh:'黄海湿地的芦苇与海风之间，藏着最舒展的一片天。',en:'Between Yellow Sea reeds and coastal breeze, the sky opens wide.'},
 {tags:['milu','milu-town','wild'],zh:'鹿影掠过水草与滩涂，大丰把温柔写进了北纬33度。',en:'Gentle antlers by the tidelands at thirty-three degrees north.'},
 {tags:['port','port-ocean','port-zoo'],zh:'吹着大丰港的咸湿海风，连云影都在慢吞吞地发呆。',en:'Salt wind from Dafeng Port, drifting clouds over blue water.'},
 {tags:['yx','sd','sa','daymoon'],zh:'二卯酉河的水波轻轻晃，把小城的慢时光拉得很长。',en:'Soft ripples along the river, stretching out a slow coastal afternoon.'},
 {tags:['yx','sd','sa'],zh:'今天不做打工特种兵，只做二卯酉河畔的快乐钓鱼佬。',en:'No rush today — just quiet water and golden reflections.'},
 {tags:['lib'],zh:'窗外天光刚好，书页和城市都在这一刻安静下来。',en:'Soft daylight by the window, where pages and city pause together.'},
 {tags:['hd','wy','ml'],zh:'逛完熟悉的街巷与灯火，还是大丰的烟火气最治愈。',en:'Familiar streets and warm lights — home always heals the soul.'},
 {tags:['zhiqing','water-margin'],zh:'青砖旧影与飞檐水色，每一步都踩在时光的温柔褶皱里。',en:'Brick walls and curving eaves holding quiet memories of time.'},
 {tags:['all'],zh:'北纬 33.20°，把今天大丰的晴空打包寄给远方的你。',en:'From 33.20°N, mailing a piece of Dafeng sunshine to you.'},
 {tags:['all'],zh:'在 3D 电子故乡里自由漫游，原来想家真的可以一键抵达。',en:'Roaming freely in a digital hometown, one click away from memory.'},
 {tags:['all'],zh:'被严重低估的盐城宝藏小城，随便一帧都是电影截图。',en:'An underrated coastal gem where every frame feels like cinema.'},
 {tags:['all'],zh:'海风、慢城、晴空与微光，大丰总能接住所有的好心情。',en:'Sea breeze, slow streets, clear light — Dafeng holds every smile.'},
 {tags:['all'],zh:'今日电子旅行打卡成功，连空气都带着海边小城的松弛感。',en:'Digital travel log stamped with effortless coastal calm.'},
 {tags:['all'],zh:'穿过大丰的街口与河桥，把这一秒的光影永远存盘。',en:'Crossing bridges and corners of Dafeng, saving this light forever.'},
 {tags:['all'],zh:'谁说特种兵旅行才算浪漫？在大丰发呆一整天也很酷。',en:'Slow wandering beats rushing — daydreaming in Dafeng feels right.'},
 {tags:['all'],zh:'风从黄海吹到城区，顺便把我的烦恼一并吹散了。',en:'The breeze from the Yellow Sea carries every worry away.'},
 {tags:['all'],zh:'背上火箭背包飞过熟悉屋顶，原来大丰从高空看这么美。',en:'Soaring above familiar rooftops — Dafeng shines from the sky.'},
 {tags:['all'],zh:'这一刻的晴空不用滤镜，盐城大丰自带温柔色调。',en:'No filter needed when Dafeng daylight glows this softly.'},
 {tags:['all'],zh:'城市很大，但总有一条熟悉的街道让人一眼安心。',en:'The world is vast, yet one familiar street always brings peace.'},
 {tags:['all'],zh:'把大丰的云、树影和此刻的自己，一起装进明信片里。',en:'Framing Dafeng clouds, leaf shadows, and this exact moment.'},
 {tags:['all'],zh:'下次见面，一起去大丰吹吹晚风、走走老街吧。',en:'Next time we meet, let us chase the evening breeze in Dafeng.'},
 {tags:['all'],zh:'打卡盐城大丰 3D 实景漫游，连路边的树影都让人心动。',en:'Checking into Dafeng 3D — even the roadside shadows feel alive.'}
];

const RATIO_TO_TEMPLATE={
 '3:4':'xhs',
 '9:16':'wallpaper',
 '16:9':'cinema',
 '1:1':'polaroid'
};

const QR_DEFAULT_ON=new Set(['xhs','polaroid','scrapbook']);

let opts={};
let panel=null,previewCanvas=null,captionEl=null,copyPreviewEl=null,specEl=null,saveBtn=null,nativeShareBtn=null,qrToggleEl=null,qrHintEl=null;
let sourceImg=null;
let activeObjUrls=[];
let studioOpen=false,wasOpenCallbackSent=false,rendering=false,savedCurrentId=null;
let activeView='editor'; // 'editor' | 'gallery'
let quoteCursor=0;
let cachedNativeShare=null;

const state={
 template:'xhs',
 sticker:'none',
 copyStyle:'xhs',
 caption:'',
 captionEn:'',
 ratio:'3:4',
 qrStamp:true,
 qrUserTouched:false,
 meta:{}
};

const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

// Cached tactile linen grain tile
let paperGrainCanvas=null;
function getPaperGrain(){
 if(paperGrainCanvas)return paperGrainCanvas;
 const c=document.createElement('canvas');
 c.width=180;c.height=180;
 const g=c.getContext('2d');
 const im=g.createImageData(180,180),d=im.data;
 let seed=20261222;
 for(let i=0;i<d.length;i+=4){
  seed=(Math.imul(seed,1664525)+1013904223)|0;
  const n=((seed>>>24)-128);
  d[i]=144+n*0.32;d[i+1]=135+n*0.32;d[i+2]=120+n*0.3;d[i+3]=Math.abs(n)>44?14:6;
 }
 g.putImageData(im,0,0);
 g.strokeStyle='rgba(128,108,82,0.055)';
 g.lineWidth=1;
 for(let k=0;k<36;k++){
  seed=(Math.imul(seed,1664525)+1013904223)|0;
  const x=(seed>>>0)%180;
  seed=(Math.imul(seed,1664525)+1013904223)|0;
  const y=(seed>>>0)%180;
  g.beginPath();g.moveTo(x,y);g.lineTo(x+14,y+(k%3-1)*3);g.stroke();
 }
 paperGrainCanvas=c;
 return c;
}

function getLocationQuotePool(meta){
 const id=meta.siteId||'';
 const p=meta.place||'';
 const matched=QUOTES.filter(q=>{
  if(q.tags.includes(id))return true;
  if(/丰中|高级中学/.test(p)&&q.tags.includes('fz'))return true;
  if(/花海/.test(p)&&q.tags.includes('hh'))return true;
  if(/麋鹿|湿地|野鹿/.test(p)&&q.tags.includes('milu'))return true;
  if(/港|海洋/.test(p)&&q.tags.includes('port'))return true;
  if(/河|湖|水岸|湿地公园/.test(p)&&q.tags.includes('yx'))return true;
  if(/图书/.test(p)&&q.tags.includes('lib'))return true;
  return false;
 });
 const universal=QUOTES.filter(q=>q.tags.includes('all'));
 return matched.length?[...matched,...universal]:QUOTES;
}

function pickQuote(meta,advance=false){
 const pool=getLocationQuotePool(meta);
 if(advance){
  quoteCursor=(quoteCursor+1)%pool.length;
 }else{
  quoteCursor=0;
 }
 const item=pool[quoteCursor%pool.length]||QUOTES[0];
 return {zh:item.zh,en:item.en};
}

function resolveEnglishSubtitle(zhText,meta){
 const hit=QUOTES.find(q=>q.zh===zhText.trim());
 if(hit)return hit.en;
 if(state.captionEn)return state.captionEn;
 const place=meta.place||'Dafeng';
 return `DAFENG ROAM · 33.20°N 120.43°E · ${place}`;
}

function formatDateDots(ts=Date.now()){
 const d=new Date(ts);
 return `${d.getFullYear()}.${String(d.getMonth()+1).padStart(2,'0')}.${String(d.getDate()).padStart(2,'0')}`;
}

function formatMonthDay(ts=Date.now()){
 const d=new Date(ts);
 const weeks=['周日','周一','周二','周三','周四','周五','周六'];
 return `${d.getMonth()+1}月${d.getDate()}日 ${weeks[d.getDay()]}`;
}

function formatLcdDate(ts=Date.now()){
 const d=new Date(ts);
 return `'${String(d.getFullYear()).slice(-2)} ${String(d.getMonth()+1).padStart(2,'0')} ${String(d.getDate()).padStart(2,'0')}`;
}

function safeFilePart(s){
 return String(s||'dafeng').replace(/[\\/:*?"<>|\s]+/g,'').slice(0,20)||'dafeng';
}

function resolveEmblemKey(meta){
 return markKey({id:meta.siteId||'',name:meta.place||'',caption:meta.subPlace||''});
}

function buildExifLine(meta){
 const parts=[];
 if(meta.focalMm)parts.push(`${meta.focalMm}mm`);
 if(meta.aperture)parts.push(meta.aperture);
 if(meta.filterName&&meta.filterName!=='原片清透')parts.push(meta.filterName);
 return parts.join(' · ')||'35mm · f/2.2';
}

function buildViralCopy(){
 const meta=state.meta||{};
 const place=meta.place||'大丰城区';
 const season=meta.seasonName||'夏';
 const weather=meta.weatherName||'晴朗';
 const timeText=meta.timeText||'午后';
 const caption=state.caption.trim()||`在盐城大丰 · ${place}漫游，随手一拍都是好风景。`;

 const placeTag=place&&place!=='大丰城区'?`#${place.replace(/[^\u4e00-\u9fa5A-Za-z0-9]/g,'')}`:'';
 const baseTags=['#大丰漫游','#盐城大丰','#3D电子旅行','#宝藏小城打卡','#数字故乡',placeTag].filter(Boolean).join(' ');

 if(state.copyStyle==='moments'){
  return `${caption}\n\n坐标：江苏盐城 · 大丰 ${place}（33.20°N · 120.43°E）\n${season}日${weather} · ${timeText}\n${baseTags}`;
 }
 if(state.copyStyle==='douyin'){
  return `谁懂啊！不用买机票，直接一键空降盐城大丰 ${place} 3D 实景漫游！\n${caption}\n今天大丰是${season}天${weather}，你们最想让我去打卡大丰哪个地标？评论区点单！\n${baseTags}`;
 }
 // Default: Xiaohongshu style (xhs)
 return `「盐城大丰 · ${place}」把这座海边小城装进 3D 电子旅行日记。\n\n地标：大丰 · ${place}\n天色：${season} · ${weather} · ${timeText}\n参数：${buildExifLine(meta)}\n心情：${caption}\n\n在大丰漫游里随便走走都能拍出胶片感画面，丰中校友与宝藏小城爱好者都值得一逛。\n${baseTags}`;
}

function supportsNativeFileShare(){
 if(cachedNativeShare!==null)return cachedNativeShare;
 try{
  if(typeof navigator==='undefined'||typeof navigator.share!=='function'||typeof navigator.canShare!=='function'||typeof File==='undefined'){
   cachedNativeShare=false;
   return false;
  }
  const probe=new File([new Uint8Array([0])],'probe.png',{type:'image/png'});
  cachedNativeShare=!!navigator.canShare({files:[probe]});
 }catch{
  cachedNativeShare=false;
 }
 return cachedNativeShare;
}

function revokeUrls(){
 for(const u of activeObjUrls)try{URL.revokeObjectURL(u)}catch{}
 activeObjUrls.length=0;
}

function roundRectPath(ctx,x,y,w,h,r){
 const rr=Math.min(r,w*0.5,h*0.5);
 ctx.beginPath();
 if(typeof ctx.roundRect==='function'){
  ctx.roundRect(x,y,w,h,rr);
 }else{
  ctx.moveTo(x+rr,y);ctx.lineTo(x+w-rr,y);ctx.quadraticCurveTo(x+w,y,x+w,y+rr);
  ctx.lineTo(x+w,y+h-rr);ctx.quadraticCurveTo(x+w,y+h,x+w-rr,y+h);
  ctx.lineTo(x+rr,y+h);ctx.quadraticCurveTo(x,y+h,x,y+h-rr);
  ctx.lineTo(x,y+rr);ctx.quadraticCurveTo(x,y,x+rr,y);ctx.closePath();
 }
}

function drawCoverImage(ctx,img,dx,dy,dw,dh,radius=0){
 const sw=img.naturalWidth||img.width||1;
 const sh=img.naturalHeight||img.height||1;
 const srcRatio=sw/sh,dstRatio=dw/dh;
 let sx=0,sy=0,cw=sw,ch=sh;
 if(srcRatio>dstRatio){
  cw=sh*dstRatio;
  sx=(sw-cw)*0.5;
 }else{
  ch=sw/dstRatio;
  sy=(sh-ch)*0.5;
 }
 ctx.save();
 if(radius>0)roundRectPath(ctx,dx,dy,dw,dh,radius);
 else{ctx.beginPath();ctx.rect(dx,dy,dw,dh)}
 ctx.clip();
 ctx.drawImage(img,sx,sy,cw,ch,dx,dy,dw,dh);
 ctx.restore();
}

function wrapLines(ctx,text,maxWidth,maxLines=2){
 const clean=String(text||'').replace(/\s+/g,' ').trim();
 if(!clean)return [];
 const chars=Array.from(clean);
 const lines=[];
 let line='';
 let used=0;
 for(let i=0;i<chars.length;i++){
  const ch=chars[i];
  const test=line+ch;
  if(ctx.measureText(test).width>maxWidth&&line){
   lines.push(line);
   if(lines.length>=maxLines){
    let last=lines[lines.length-1];
    while(last.length>1&&ctx.measureText(last+'…').width>maxWidth)last=last.slice(0,-1);
    lines[lines.length-1]=last+'…';
    return lines;
   }
   line=ch;
  }else{
   line=test;
  }
  used=i+1;
 }
 if(line){
  if(used<chars.length){
   while(line.length>1&&ctx.measureText(line+'…').width>maxWidth)line=line.slice(0,-1);
   line+='…';
  }
  lines.push(line);
 }
 return lines.slice(0,maxLines);
}

// Crisp crimson Chinese seal stamp ("大丰印记")
function drawCrimsonSeal(ctx,cx,cy,size,text='大丰印记'){
 ctx.save();
 ctx.translate(cx,cy);
 ctx.rotate(-0.08);
 const half=size*0.5;
 ctx.strokeStyle='#b83228';
 ctx.fillStyle='rgba(184,50,40,0.08)';
 ctx.lineWidth=Math.max(2,size*0.065);
 roundRectPath(ctx,-half,-half,size,size,size*0.1);
 ctx.fill();
 ctx.stroke();

 ctx.fillStyle='#b83228';
 ctx.textAlign='center';
 ctx.textBaseline='middle';
 ctx.font=`700 ${Math.round(size*0.36)}px "KaiTi","STKaiti","Songti SC","SimSun",serif`;
 const chars=Array.from(text);
 if(chars.length>=4){
  const q=size*0.22;
  ctx.fillText(chars[0],q,-q);
  ctx.fillText(chars[1],q,q);
  ctx.fillText(chars[2],-q,-q);
  ctx.fillText(chars[3],-q,q);
 }else{
  ctx.fillText(text,0,0);
 }
 ctx.restore();
}

// Perforated vintage postage stamp + circular postmark (for scrapbook template)
function drawScrapbookStamp(ctx,x,y,w,h,emblemKey,meta){
 ctx.save();
 const toothR=Math.max(4,w*0.042);
 ctx.save();
 ctx.shadowColor='rgba(48,36,20,0.18)';
 ctx.shadowBlur=w*0.09;
 ctx.shadowOffsetY=w*0.03;
 ctx.fillStyle='#fdf9ee';
 ctx.fillRect(x,y,w,h);
 ctx.restore();

 // Scalloped postage edge
 ctx.fillStyle='#f2ead9';
 const stepX=w/Math.max(6,Math.round(w/(toothR*2.5)));
 for(let px=x+stepX*0.5;px<x+w;px+=stepX){
  ctx.beginPath();ctx.arc(px,y,toothR*0.62,0,Math.PI*2);ctx.fill();
  ctx.beginPath();ctx.arc(px,y+h,toothR*0.62,0,Math.PI*2);ctx.fill();
 }
 const stepY=h/Math.max(6,Math.round(h/(toothR*2.5)));
 for(let py=y+stepY*0.5;py<y+h;py+=stepY){
  ctx.beginPath();ctx.arc(x,py,toothR*0.62,0,Math.PI*2);ctx.fill();
  ctx.beginPath();ctx.arc(x+w,py,toothR*0.62,0,Math.PI*2);ctx.fill();
 }

 const pad=w*0.1;
 ctx.strokeStyle='#235a50';
 ctx.lineWidth=Math.max(1.4,w*0.016);
 ctx.strokeRect(x+pad,y+pad,w-pad*2,h-pad*2);

 const wg=ctx.createLinearGradient(x,y+pad,x,y+h-pad);
 wg.addColorStop(0,'#e7f2ee');
 wg.addColorStop(1,'#f6ecda');
 ctx.fillStyle=wg;
 ctx.fillRect(x+pad+2,y+pad+2,w-pad*2-4,h-pad*2-4);

 const markSize=Math.min(w,h)*0.48;
 paintMark(ctx,emblemKey,x+w*0.5,y+h*0.44,markSize);

 ctx.fillStyle='#1f4b44';
 ctx.textAlign='center';
 ctx.textBaseline='middle';
 ctx.font=`600 ${Math.round(w*0.088)}px "Songti SC","SimSun",serif`;
 ctx.fillText('中国文旅 · 大丰',x+w*0.5,y+h-pad-w*0.092);

 // Overlapping circular crimson postmark
 const r=w*0.42;
 const cx=x-w*0.18,cy=y+h*0.54;
 ctx.save();
 ctx.translate(cx,cy);
 ctx.rotate(-0.18);
 ctx.globalAlpha=0.78;
 const ink='#b23d30';
 ctx.strokeStyle=ink;
 ctx.fillStyle=ink;
 ctx.lineWidth=Math.max(1.8,r*0.048);
 ctx.beginPath();ctx.arc(0,0,r,0,Math.PI*2);ctx.stroke();
 ctx.lineWidth=Math.max(1,r*0.024);
 ctx.beginPath();ctx.arc(0,0,r*0.76,0,Math.PI*2);ctx.stroke();
 ctx.beginPath();
 ctx.moveTo(-r*0.72,-r*0.22);ctx.lineTo(r*0.72,-r*0.22);
 ctx.moveTo(-r*0.72,r*0.22);ctx.lineTo(r*0.72,r*0.22);
 ctx.stroke();

 ctx.textAlign='center';
 ctx.textBaseline='middle';
 ctx.font=`700 ${Math.round(r*0.24)}px "Songti SC","SimSun","Microsoft YaHei",serif`;
 ctx.fillText('江苏盐城 · 大丰',0,-r*0.46);
 ctx.font=`700 ${Math.round(r*0.23)}px "Consolas","Courier New",monospace`;
 ctx.fillText(formatDateDots(meta.timestamp),0,0);
 ctx.font=`600 ${Math.round(r*0.21)}px "Microsoft YaHei",sans-serif`;
 ctx.fillText(`${meta.seasonName||'夏'} · ${meta.weatherName||'晴'}`,0,r*0.47);
 ctx.restore();
 ctx.restore();
}

// Render playful viral aesthetic sticker cleanly onto poster corner
function drawSticker(ctx,stickerId,anchorX,anchorY,scaleRef){
 if(!stickerId||stickerId==='none')return;
 ctx.save();
 ctx.translate(anchorX,anchorY);
 const u=scaleRef; // ~1600px reference

 if(stickerId==='miss'){
  // Viral blue-white Chinese street road sign ("我在大丰很想你")
  ctx.rotate(0.055);
  const w=u*0.255,h=u*0.088;
  ctx.shadowColor='rgba(6,22,42,0.34)';
  ctx.shadowBlur=u*0.018;
  ctx.shadowOffsetY=u*0.006;
  ctx.fillStyle='#ffffff';
  roundRectPath(ctx,-w,0,w,h,u*0.012);
  ctx.fill();
  ctx.shadowBlur=0;
  ctx.fillStyle='#1d56a8';
  roundRectPath(ctx,-w+u*0.006,u*0.006,w-u*0.012,h*0.56,u*0.007);
  ctx.fill();
  ctx.fillStyle='#ffffff';
  ctx.textAlign='center';
  ctx.textBaseline='middle';
  ctx.font=`800 ${Math.round(u*0.025)}px "PingFang SC","Microsoft YaHei",sans-serif`;
  ctx.fillText('我在大丰很想你',-w*0.5,u*0.006+h*0.28);
  ctx.fillStyle='#1d56a8';
  ctx.font=`700 ${Math.round(u*0.013)}px "Segoe UI","Consolas",sans-serif`;
  ctx.fillText('MISS YOU IN DAFENG · 33.20°N',-w*0.5,h*0.80);
 }else if(stickerId==='fz'){
  // Heritage teal + gold alumni ribbon badge ("丰中校友打卡")
  ctx.rotate(-0.045);
  const w=u*0.245,h=u*0.072;
  ctx.shadowColor='rgba(10,36,30,0.34)';
  ctx.shadowBlur=u*0.016;
  ctx.shadowOffsetY=u*0.005;
  const g=ctx.createLinearGradient(-w,0,0,h);
  g.addColorStop(0,'#175c4f');
  g.addColorStop(1,'#0e3e37');
  ctx.fillStyle=g;
  roundRectPath(ctx,-w,0,w,h,h*0.5);
  ctx.fill();
  ctx.shadowBlur=0;
  ctx.strokeStyle='#f2cf88';
  ctx.lineWidth=Math.max(2,u*0.0024);
  roundRectPath(ctx,-w+u*0.005,u*0.005,w-u*0.01,h-u*0.01,(h-u*0.01)*0.5);
  ctx.stroke();
  ctx.fillStyle='#ffe4a8';
  ctx.textAlign='center';
  ctx.textBaseline='middle';
  ctx.font=`700 ${Math.round(u*0.024)}px "Songti SC","Microsoft YaHei",serif`;
  ctx.fillText('丰中校友打卡',-w*0.5,h*0.52);
 }else if(stickerId==='fish'){
  // Playful coastal angling stamp ("二卯酉河钓王")
  ctx.rotate(0.06);
  const w=u*0.245,h=u*0.074;
  ctx.shadowColor='rgba(12,34,48,0.34)';
  ctx.shadowBlur=u*0.016;
  ctx.shadowOffsetY=u*0.005;
  const g=ctx.createLinearGradient(-w,0,0,h);
  g.addColorStop(0,'#1e7694');
  g.addColorStop(1,'#144d69');
  ctx.fillStyle=g;
  roundRectPath(ctx,-w,0,w,h,u*0.015);
  ctx.fill();
  ctx.shadowBlur=0;
  ctx.strokeStyle='#ffd479';
  ctx.lineWidth=Math.max(2,u*0.0024);
  ctx.setLineDash([u*0.008,u*0.005]);
  roundRectPath(ctx,-w+u*0.006,u*0.006,w-u*0.012,h-u*0.012,u*0.01);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.fillStyle='#fff6db';
  ctx.textAlign='center';
  ctx.textBaseline='middle';
  ctx.font=`800 ${Math.round(u*0.0245)}px "PingFang SC","Microsoft YaHei",sans-serif`;
  ctx.fillText('二卯酉河钓王',-w*0.5,h*0.42);
  ctx.fillStyle='#ffd885';
  ctx.font=`600 ${Math.round(u*0.012)}px "Consolas",sans-serif`;
  ctx.fillText('MASTER ANGLER · DAFENG',-w*0.5,h*0.77);
 }else if(stickerId==='sky33'){
  // Minimalist frosted aviation coordinate badge ("大丰33°N晴空")
  ctx.rotate(-0.03);
  const w=u*0.238,h=u*0.068;
  ctx.shadowColor='rgba(8,22,32,0.28)';
  ctx.shadowBlur=u*0.014;
  ctx.fillStyle='rgba(15,32,42,0.78)';
  roundRectPath(ctx,-w,0,w,h,h*0.5);
  ctx.fill();
  ctx.shadowBlur=0;
  ctx.strokeStyle='rgba(255,255,255,0.45)';
  ctx.lineWidth=Math.max(1.5,u*0.002);
  roundRectPath(ctx,-w,0,w,h,h*0.5);
  ctx.stroke();
  ctx.fillStyle='#72e5ff';
  ctx.beginPath();ctx.arc(-w+u*0.028,h*0.5,u*0.007,0,Math.PI*2);ctx.fill();
  ctx.fillStyle='#ffffff';
  ctx.textAlign='left';
  ctx.textBaseline='middle';
  ctx.font=`700 ${Math.round(u*0.023)}px "PingFang SC","Microsoft YaHei",sans-serif`;
  ctx.fillText('大丰 33°N 晴空',-w+u*0.046,h*0.52);
 }else if(stickerId==='diary'){
  // Warm cream masking tape sticker ("电子旅行日记")
  ctx.rotate(-0.055);
  const w=u*0.24,h=u*0.066;
  ctx.shadowColor='rgba(36,28,16,0.24)';
  ctx.shadowBlur=u*0.012;
  ctx.shadowOffsetY=u*0.004;
  ctx.fillStyle='rgba(250,240,214,0.95)';
  ctx.fillRect(-w,0,w,h);
  ctx.shadowBlur=0;
  ctx.strokeStyle='rgba(166,132,84,0.42)';
  ctx.lineWidth=Math.max(1.5,u*0.0018);
  ctx.strokeRect(-w+u*0.006,u*0.006,w-u*0.012,h-u*0.012);
  ctx.fillStyle='#4a3620';
  ctx.textAlign='center';
  ctx.textBaseline='middle';
  ctx.font=`700 ${Math.round(u*0.024)}px "KaiTi","STKaiti","Microsoft YaHei",serif`;
  ctx.fillText('· 电子旅行日记 ·',-w*0.5,h*0.53);
 }else if(stickerId==='jetpack'){
  // Sunset-orange energetic badge ("起飞！火箭背包")
  ctx.rotate(0.075);
  const w=u*0.262,h=u*0.074;
  ctx.shadowColor='rgba(120,34,12,0.36)';
  ctx.shadowBlur=u*0.018;
  ctx.shadowOffsetY=u*0.005;
  const g=ctx.createLinearGradient(-w,0,0,h);
  g.addColorStop(0,'#ff6e3a');
  g.addColorStop(1,'#e23d28');
  ctx.fillStyle=g;
  roundRectPath(ctx,-w,0,w,h,u*0.014);
  ctx.fill();
  ctx.shadowBlur=0;
  ctx.strokeStyle='#fff4d2';
  ctx.lineWidth=Math.max(2,u*0.0026);
  roundRectPath(ctx,-w+u*0.005,u*0.005,w-u*0.01,h-u*0.01,u*0.01);
  ctx.stroke();
  ctx.fillStyle='#fffdf4';
  ctx.textAlign='center';
  ctx.textBaseline='middle';
  ctx.font=`800 ${Math.round(u*0.025)}px "PingFang SC","Microsoft YaHei",sans-serif`;
  ctx.fillText('起飞！火箭背包',-w*0.5,h*0.53);
 }else if(stickerId==='treasure'){
  // Xiaohongshu crimson-gold recommendation badge ("盐城宝藏小城")
  ctx.rotate(-0.04);
  const w=u*0.245,h=u*0.072;
  ctx.shadowColor='rgba(92,16,22,0.34)';
  ctx.shadowBlur=u*0.016;
  ctx.shadowOffsetY=u*0.005;
  const g=ctx.createLinearGradient(-w,0,0,h);
  g.addColorStop(0,'#e03442');
  g.addColorStop(1,'#b51f30');
  ctx.fillStyle=g;
  roundRectPath(ctx,-w,0,w,h,h*0.5);
  ctx.fill();
  ctx.shadowBlur=0;
  ctx.strokeStyle='#ffe2a8';
  ctx.lineWidth=Math.max(1.8,u*0.0022);
  roundRectPath(ctx,-w+u*0.005,u*0.005,w-u*0.01,h-u*0.01,(h-u*0.01)*0.5);
  ctx.stroke();
  ctx.fillStyle='#fffaf0';
  ctx.textAlign='center';
  ctx.textBaseline='middle';
  ctx.font=`800 ${Math.round(u*0.024)}px "PingFang SC","Microsoft YaHei",sans-serif`;
  ctx.fillText('盐城宝藏小城',-w*0.5,h*0.52);
 }

 ctx.restore();
}

function getPosterQrUrl(){
 try{
  if(typeof opts.getShareUrl==='function'){
   const custom=opts.getShareUrl(state.meta);
   if(typeof custom==='string'&&custom.trim())return custom.trim();
  }
 }catch{}
 try{
  const m=state.meta||{};
  const place=m.place||'大丰城区';
  const note=(state.caption||'').trim().slice(0,32)||`大丰漫游 · ${place}`;
  return createCapsuleUrl({place,note,copy:false});
 }catch{
  try{
   if(typeof location!=='undefined'&&location.href)return location.href.split('#')[0];
  }catch{}
  return 'https://z7y-ccccc.github.io/dafeng-roam/';
 }
}

function measurePosterQrBadge(qrPx,compact=false){
 const pad=Math.max(4,Math.round(qrPx*0.072));
 const capH=compact?0:Math.max(12,Math.round(qrPx*0.23));
 return {
  pad,
  capH,
  w:Math.round(qrPx+pad*2),
  h:Math.round(qrPx+pad*2+capH)
 };
}

function drawPosterQrBadge(ctx,url,rightX,bottomY,qrPx,badgeOpts={}){
 const compact=!!badgeOpts.compact;
 const dim=measurePosterQrBadge(qrPx,compact);
 const bx=Math.round(rightX-dim.w);
 const by=Math.round(bottomY-dim.h);
 const rad=Math.max(4,Math.round(qrPx*0.085));

 ctx.save();
 ctx.shadowColor=badgeOpts.shadow||'rgba(29,29,31,0.12)';
 ctx.shadowBlur=Math.max(4,Math.round(qrPx*0.14));
 ctx.shadowOffsetY=Math.max(1,Math.round(qrPx*0.04));
 ctx.fillStyle='#ffffff';
 roundRectPath(ctx,bx,by,dim.w,dim.h,rad);
 ctx.fill();
 ctx.restore();

 ctx.save();
 ctx.strokeStyle=badgeOpts.border||'rgba(29,29,31,0.14)';
 ctx.lineWidth=Math.max(1,qrPx*0.012);
 roundRectPath(ctx,bx,by,dim.w,dim.h,rad);
 ctx.stroke();

 drawQR(ctx,url,bx+dim.pad,by+dim.pad,qrPx,{fg:'#1d1d1f',bg:'#ffffff',quiet:2,ecc:'L'});

 if(!compact){
  ctx.fillStyle='#525257';
  ctx.textAlign='center';
  ctx.textBaseline='middle';
  ctx.font=`600 ${Math.max(8,Math.round(qrPx*0.132))}px -apple-system,BlinkMacSystemFont,"PingFang SC","Microsoft YaHei",sans-serif`;
  ctx.fillText('扫码同款机位',bx+dim.w*0.5,by+dim.pad+qrPx+dim.capH*0.52);
 }
 ctx.restore();
 return dim;
}

// =========================================================================
// 2x HiDPI Poster Renderer (6 High-Aesthetic Viral Templates)
// =========================================================================
function renderCardToCanvas(targetCanvas,hiDpiScale=2){
 if(!sourceImg||!targetCanvas)return {w:0,h:0};
 const tpl=state.template;
 const meta=state.meta||{};
 const place=meta.place||'大丰城区';
 const caption=state.caption.trim();
 const emblemKey=resolveEmblemKey(meta);
 const showQr=!!(state.qrStamp&&tpl!=='raw');
 const qrUrl=showQr?getPosterQrUrl():'';

 const sw=sourceImg.naturalWidth||sourceImg.width||1600;
 const sh=sourceImg.naturalHeight||sourceImg.height||900;
 const srcAspect=Math.max(0.45,Math.min(2.4,sw/sh));

 // Base logical dimensions (multiplied by hiDpiScale: 1 for fast live preview, 2 for crisp export)
 let W,H;
 if(tpl==='xhs'){W=800;H=1066}          // 3:4 -> 1600x2132 export
 else if(tpl==='polaroid'){W=820;H=1000}// Polaroid -> 1640x2000 export
 else if(tpl==='cinema'){W=1024;H=576}  // 16:9 -> 2048x1152 export
 else if(tpl==='wallpaper'){W=675;H=1200}// 9:16 -> 1350x2400 export
 else if(tpl==='scrapbook'){W=800;H=1066}// 3:4 -> 1600x2132 export
 else{
  // raw: respect viewfinder ratio if present, else source aspect
  const rMap={'3:4':3/4,'9:16':9/16,'16:9':16/9,'1:1':1};
  const targetA=rMap[state.ratio]||srcAspect;
  if(targetA>=1){W=960;H=Math.round(960/targetA)}
  else{W=780;H=Math.round(780/targetA)}
 }

 W=Math.round(W*hiDpiScale);
 H=Math.round(H*hiDpiScale);
 targetCanvas.width=W;
 targetCanvas.height=H;

 const ctx=targetCanvas.getContext('2d');
 ctx.imageSmoothingEnabled=true;
 ctx.imageSmoothingQuality='high';

 // =========================================================================
 // 1. XHS — 小红书打卡卡 (3:4 竖版, DEFAULT!)
 // =========================================================================
 if(tpl==='xhs'){
  ctx.fillStyle='#fbfaf7';
  ctx.fillRect(0,0,W,H);

  const pad=Math.round(W*0.052);
  const pw=W-pad*2;
  const ph=Math.round(H*0.755);

  // Subtle gallery frame drop shadow
  ctx.save();
  ctx.shadowColor='rgba(16,28,32,0.12)';
  ctx.shadowBlur=W*0.024;
  ctx.shadowOffsetY=W*0.008;
  ctx.fillStyle='#ffffff';
  roundRectPath(ctx,pad,pad,pw,ph,W*0.016);
  ctx.fill();
  ctx.restore();

  drawCoverImage(ctx,sourceImg,pad,pad,pw,ph,W*0.016);

  // Top-left frosted coastal location badge over photo
  ctx.save();
  const bx=pad+W*0.026,by=pad+W*0.026;
  const badgeText=`盐城大丰 · ${place}`;
  ctx.font=`600 ${Math.round(W*0.0235)}px "PingFang SC","Microsoft YaHei",sans-serif`;
  const tw=ctx.measureText(badgeText).width;
  const bh=Math.round(W*0.056),bw=Math.min(pw*0.66,tw+W*0.072);
  ctx.fillStyle='rgba(12,22,28,0.58)';
  roundRectPath(ctx,bx,by,bw,bh,bh*0.5);
  ctx.fill();
  ctx.strokeStyle='rgba(255,255,255,0.28)';
  ctx.lineWidth=Math.max(1.2,W*0.0014);
  roundRectPath(ctx,bx,by,bw,bh,bh*0.5);
  ctx.stroke();

  // Coastal jade dot inside location pill
  ctx.fillStyle='#3be8be';
  ctx.beginPath();ctx.arc(bx+W*0.028,by+bh*0.5,W*0.0075,0,Math.PI*2);ctx.fill();

  ctx.fillStyle='#fffdf6';
  ctx.textAlign='left';
  ctx.textBaseline='middle';
  ctx.fillText(wrapLines(ctx,badgeText,bw-W*0.058,1)[0]||badgeText,bx+W*0.048,by+bh*0.52);
  ctx.restore();

  // Bottom crisp Leica / magazine typography footer
  const footTop=pad+ph+Math.round(H*0.026);
  const footBot=H-Math.round(W*0.042);
  const qrPx=Math.round(W*0.066);
  const qrDim=showQr?measurePosterQrBadge(qrPx):null;
  const qrShift=showQr?(qrDim.w+Math.round(W*0.022)):0;

  // Left: Headline
  ctx.textAlign='left';
  ctx.textBaseline='top';
  ctx.fillStyle='#162426';
  ctx.font=`700 ${Math.round(W*0.039)}px "Songti SC","STSong","PingFang SC","Microsoft YaHei",serif`;
  const titleStr=`大丰漫游 · ${place}`;
  const titleMaxW=showQr?Math.max(pw*0.42,pw-qrShift-W*0.18):pw*0.68;
  ctx.fillText(wrapLines(ctx,titleStr,titleMaxW,1)[0]||titleStr,pad,footTop);

  // Caption line
  if(caption){
   ctx.fillStyle='#526463';
   ctx.font=`400 ${Math.round(W*0.0225)}px "PingFang SC","Microsoft YaHei",sans-serif`;
   const capMaxW=showQr?Math.max(pw*0.44,pw-qrShift-W*0.16):pw*0.72;
   const capLine=wrapLines(ctx,caption,capMaxW,1)[0]||'';
   ctx.fillText(capLine,pad,footTop+Math.round(W*0.054));
  }

  // Bottom-left GPS + weather/season pill
  ctx.textBaseline='bottom';
  ctx.fillStyle='#788a87';
  ctx.font=`600 ${Math.round(W*0.0185)}px "Consolas","Segoe UI","Microsoft YaHei",sans-serif`;
  const gpsStr=`33.20°N · 120.43°E   |   ${formatDateDots(meta.timestamp)} · ${meta.seasonName||'夏'} · ${meta.weatherName||'晴朗'}`;
  const gpsMaxW=showQr?Math.max(pw*0.42,pw-qrShift-W*0.24):pw*0.72;
  ctx.fillText(wrapLines(ctx,gpsStr,gpsMaxW,1)[0]||gpsStr,pad,footBot);

  // Right: Landmark emblem + Leica red dot + EXIF (shifted cleanly left when QR badge is enabled)
  const rx=W-pad-qrShift;
  const markSz=Math.round(W*0.072);
  paintMark(ctx,emblemKey,rx-markSz*0.5,footTop+markSz*0.44,markSz);

  ctx.textAlign='right';
  ctx.textBaseline='bottom';
  ctx.fillStyle='#1f2e30';
  ctx.font=`700 ${Math.round(W*0.0215)}px "Segoe UI","Consolas",sans-serif`;
  const exifText=`${meta.focalMm||35}mm · ${meta.aperture||'f/2.0'}`;
  ctx.fillText(exifText,rx,footBot-Math.round(W*0.028));
  const ew=ctx.measureText(exifText).width;
  ctx.fillStyle='#d1362c';
  ctx.beginPath();ctx.arc(rx-ew-W*0.018,footBot-Math.round(W*0.038),W*0.0085,0,Math.PI*2);ctx.fill();

  ctx.fillStyle='#8c9a97';
  ctx.font=`600 ${Math.round(W*0.0165)}px "Segoe UI","Microsoft YaHei",sans-serif`;
  ctx.fillText(meta.filterName||'原片清透',rx,footBot);

  if(showQr){
   drawPosterQrBadge(ctx,qrUrl,W-pad,footBot,qrPx);
  }

  drawSticker(ctx,state.sticker,pad+pw-W*0.02,pad+W*0.024,W*1.12);
 }

 // =========================================================================
 // 2. POLAROID — 拍立得明信片 (Warm Cream Linen + Handwritten + Crimson Seal)
 // =========================================================================
 else if(tpl==='polaroid'){
  const bg=ctx.createLinearGradient(0,0,W,H);
  bg.addColorStop(0,'#fcf9f1');
  bg.addColorStop(0.6,'#f6efe0');
  bg.addColorStop(1,'#eee4d0');
  ctx.fillStyle=bg;
  ctx.fillRect(0,0,W,H);

  const pat=ctx.createPattern(getPaperGrain(),'repeat');
  if(pat){ctx.save();ctx.globalAlpha=0.65;ctx.fillStyle=pat;ctx.fillRect(0,0,W,H);ctx.restore()}

  const side=Math.round(W*0.064),top=Math.round(W*0.068);
  const pw=W-side*2,ph=pw; // Classic crisp 1:1 Polaroid window

  // Recessed inner bevel
  ctx.fillStyle='#ddd3be';
  ctx.fillRect(side-3,top-3,pw+6,ph+6);
  drawCoverImage(ctx,sourceImg,side,top,pw,ph,0);
  ctx.strokeStyle='rgba(44,34,22,0.22)';
  ctx.lineWidth=Math.max(1.5,W*0.002);
  ctx.strokeRect(side,top,pw,ph);

  // Wide Polaroid bottom chin
  const chinTop=top+ph+Math.round(H*0.036);
  const chinBot=H-Math.round(W*0.042);
  const qrPx=Math.round(W*0.064);
  const qrDim=showQr?measurePosterQrBadge(qrPx):null;
  const qrGap=showQr?(qrDim.w+Math.round(W*0.022)):0;

  ctx.textAlign='left';
  ctx.textBaseline='top';
  ctx.fillStyle='#24312f';
  ctx.font=`700 ${Math.round(W*0.044)}px "KaiTi","STKaiti","FangSong","Songti SC",serif`;
  const titleMaxW=showQr?Math.max(pw*0.42,pw-qrGap-W*0.14):pw-W*0.14;
  ctx.fillText(wrapLines(ctx,`大丰 · ${place}`,titleMaxW,1)[0]||`大丰 · ${place}`,side,chinTop);

  const capMaxW=showQr?Math.max(pw*0.44,pw-qrGap-W*0.15):pw-W*0.16;
  const capLines=wrapLines(ctx,caption,capMaxW,2);
  ctx.fillStyle='#4a5753';
  ctx.font=`400 ${Math.round(W*0.0285)}px "KaiTi","STKaiti","FangSong","Microsoft YaHei",serif`;
  capLines.forEach((ln,i)=>ctx.fillText(ln,side,chinTop+Math.round(W*0.06)+i*Math.round(W*0.042)));

  // Bottom handwritten metadata
  ctx.textBaseline='bottom';
  ctx.fillStyle='#8c8272';
  ctx.font=`500 ${Math.round(W*0.019)}px "Consolas","Segoe UI",monospace`;
  const metaText=`${formatDateDots(meta.timestamp)} · ${meta.seasonName||'夏'} · ${meta.weatherName||'晴朗'} · ${meta.focalMm||35}mm`;
  const metaMaxW=showQr?Math.max(pw*0.52,pw-qrGap-W*0.02):pw;
  ctx.fillText(wrapLines(ctx,metaText,metaMaxW,1)[0]||metaText,side,H-Math.round(W*0.045));

  // Authentic crimson seal stamp ("大丰印记"), cleanly left of QR when enabled
  const sealSize=showQr?W*0.092:W*0.105;
  const sealX=showQr?(W-side-qrGap-sealSize*0.55):(W-side-W*0.056);
  drawCrimsonSeal(ctx,sealX,chinTop+W*0.062,sealSize,'大丰印记');

  if(showQr){
   drawPosterQrBadge(ctx,qrUrl,W-side,chinBot,qrPx,{border:'rgba(92,72,48,0.22)'});
  }

  drawSticker(ctx,state.sticker,side+pw-W*0.02,top+W*0.024,W*1.12);
 }

 // =========================================================================
 // 3. CINEMA — 电影宽银幕海报 (16:9 Letterbox + Bilingual Subtitle + Film Date)
 // =========================================================================
 else if(tpl==='cinema'){
  ctx.fillStyle='#0a0b0d';
  ctx.fillRect(0,0,W,H);

  const barH=Math.round(H*0.118);
  const pw=W,ph=H-barH*2;
  drawCoverImage(ctx,sourceImg,0,barH,pw,ph,0);

  // Subtle filmic vignette inside scope frame
  const vg=ctx.createLinearGradient(0,barH+ph*0.62,0,barH+ph);
  vg.addColorStop(0,'rgba(0,0,0,0)');
  vg.addColorStop(1,'rgba(0,0,0,0.48)');
  ctx.fillStyle=vg;
  ctx.fillRect(0,barH+ph*0.62,pw,ph*0.38);

  // Top letterbox subtle film-stock telemetry
  ctx.fillStyle='rgba(244,228,196,0.68)';
  ctx.font=`600 ${Math.round(W*0.0135)}px "Consolas","Courier New","Microsoft YaHei",monospace`;
  ctx.textBaseline='middle';
  ctx.textAlign='left';
  ctx.fillText(`DAFENG 35MM  ·  ${place}`,W*0.032,barH*0.52);
  ctx.textAlign='right';
  ctx.fillText(`${meta.focalMm||35}MM  ${(meta.aperture||'f/2.0').toUpperCase()}  ·  33.20°N 120.43°E`,W*0.968,barH*0.52);

  // Centered poetic bilingual subtitle
  const subY=barH+ph-Math.round(H*0.052);
  ctx.save();
  ctx.textAlign='center';
  ctx.textBaseline='middle';
  ctx.shadowColor='rgba(0,0,0,0.85)';
  ctx.shadowBlur=W*0.012;
  ctx.fillStyle='#fff8e8';
  ctx.font=`600 ${Math.round(W*0.0245)}px "Songti SC","STSong","PingFang SC","Microsoft YaHei",serif`;
  const zhLine=wrapLines(ctx,caption||`在盐城大丰 · ${place}，邂逅海风与慢时光。`,W*0.76,1)[0]||'';
  ctx.fillText(zhLine,W*0.5,subY);
  ctx.restore();

  // English poetic subtitle cleanly centered in bottom letterbox bar
  ctx.textAlign='center';
  ctx.textBaseline='middle';
  ctx.fillStyle='rgba(235,226,204,0.86)';
  ctx.font=`italic 500 ${Math.round(W*0.0155)}px "Georgia","Times New Roman",serif`;
  const enLine=wrapLines(ctx,resolveEnglishSubtitle(caption,meta),showQr?W*0.68:W*0.74,1)[0]||'';
  ctx.fillText(enLine,W*0.5,H-barH*0.52);

  // Warm glowing retro amber film-date code in bottom-right of image frame
  ctx.save();
  ctx.font=`700 ${Math.round(W*0.0205)}px "Consolas","Courier New",monospace`;
  ctx.textAlign='right';
  ctx.textBaseline='bottom';
  ctx.shadowColor='rgba(255,96,24,0.92)';
  ctx.shadowBlur=W*0.012;
  ctx.fillStyle='#ff9f46';
  ctx.fillText(formatLcdDate(meta.timestamp),W*0.968,barH+ph-H*0.028);
  ctx.restore();

  if(showQr){
   const qrPx=Math.round(barH*0.62);
   const qrDim=measurePosterQrBadge(qrPx,false);
   drawPosterQrBadge(ctx,qrUrl,W*0.976,H-Math.max(4,Math.round((barH-qrDim.h)*0.5)),qrPx,{shadow:'rgba(0,0,0,0.45)',border:'rgba(255,255,255,0.28)'});
  }

  drawSticker(ctx,state.sticker,W*0.972,barH+H*0.032,W*0.85);
 }

 // =========================================================================
 // 4. WALLPAPER — 抖音/锁屏壁纸 (9:16 Full-Bleed Vertical Glass Aesthetic)
 // =========================================================================
 else if(tpl==='wallpaper'){
  drawCoverImage(ctx,sourceImg,0,0,W,H,0);

  // Subtle top & bottom sky legibility veil
  const topVeil=ctx.createLinearGradient(0,0,0,H*0.30);
  topVeil.addColorStop(0,'rgba(8,18,26,0.44)');
  topVeil.addColorStop(1,'rgba(8,18,26,0)');
  ctx.fillStyle=topVeil;
  ctx.fillRect(0,0,W,H*0.30);

  const botVeil=ctx.createLinearGradient(0,H*0.76,0,H);
  botVeil.addColorStop(0,'rgba(8,18,26,0)');
  botVeil.addColorStop(1,'rgba(8,18,26,0.58)');
  ctx.fillStyle=botVeil;
  ctx.fillRect(0,H*0.76,W,H*0.24);

  // Minimalist lock-screen translucent date & clock header
  const dateText=`${formatMonthDay(meta.timestamp)}  ·  大丰 ${meta.weatherName||'晴朗'}`;
  ctx.save();
  ctx.textAlign='center';
  ctx.textBaseline='middle';
  ctx.font=`600 ${Math.round(W*0.032)}px "PingFang SC","Microsoft YaHei",sans-serif`;
  const dtw=ctx.measureText(dateText).width;
  const pillW=dtw+W*0.09,pillH=W*0.072;
  ctx.fillStyle='rgba(255,255,255,0.18)';
  roundRectPath(ctx,(W-pillW)*0.5,H*0.075,pillW,pillH,pillH*0.5);
  ctx.fill();
  ctx.strokeStyle='rgba(255,255,255,0.34)';
  ctx.lineWidth=Math.max(1.2,W*0.002);
  roundRectPath(ctx,(W-pillW)*0.5,H*0.075,pillW,pillH,pillH*0.5);
  ctx.stroke();
  ctx.fillStyle='#ffffff';
  ctx.fillText(dateText,W*0.5,H*0.075+pillH*0.52);

  // Crisp editorial clock
  const clockStr=/^\d{1,2}:\d{2}$/.test(meta.timeText||'')?meta.timeText:'09:41';
  ctx.shadowColor='rgba(6,16,24,0.34)';
  ctx.shadowBlur=W*0.035;
  ctx.fillStyle='rgba(255,255,255,0.95)';
  ctx.font=`700 ${Math.round(W*0.215)}px "SF Pro Display","Segoe UI","PingFang SC",system-ui,sans-serif`;
  ctx.fillText(clockStr,W*0.5,H*0.185);
  ctx.restore();

  // Bottom frosted location card
  const cardW=W*0.84,cardH=H*0.092,cx=(W-cardW)*0.5,cy=H-cardH-H*0.052;
  ctx.save();
  ctx.fillStyle='rgba(12,22,28,0.46)';
  roundRectPath(ctx,cx,cy,cardW,cardH,W*0.036);
  ctx.fill();
  ctx.strokeStyle='rgba(255,255,255,0.24)';
  ctx.lineWidth=Math.max(1.2,W*0.002);
  roundRectPath(ctx,cx,cy,cardW,cardH,W*0.036);
  ctx.stroke();

  const mSz=cardH*0.54;
  paintMark(ctx,emblemKey,cx+W*0.048+mSz*0.5,cy+cardH*0.5,mSz);

  const qrPx=Math.round(cardH*0.48);
  const qrDim=showQr?measurePosterQrBadge(qrPx):null;
  const qrReserve=showQr?(qrDim.w+W*0.045):0;

  const tx=cx+W*0.078+mSz;
  const textMaxW=Math.max(cardW*0.38,cardW-mSz-W*0.12-qrReserve);
  ctx.textAlign='left';
  ctx.textBaseline='middle';
  ctx.fillStyle='#ffffff';
  ctx.font=`700 ${Math.round(W*0.038)}px "PingFang SC","Microsoft YaHei",sans-serif`;
  ctx.fillText(wrapLines(ctx,`大丰漫游 · ${place}`,textMaxW,1)[0]||place,tx,cy+cardH*0.36);

  ctx.fillStyle='rgba(232,244,240,0.85)';
  ctx.font=`400 ${Math.round(W*0.025)}px "PingFang SC","Microsoft YaHei",sans-serif`;
  const subCap=wrapLines(ctx,caption||'33.20°N · 120.43°E · 盐城宝藏小城',textMaxW,1)[0]||'';
  ctx.fillText(subCap,tx,cy+cardH*0.70);
  ctx.restore();

  if(showQr){
   drawPosterQrBadge(ctx,qrUrl,cx+cardW-W*0.028,cy+(cardH+qrDim.h)*0.5,qrPx,{shadow:'rgba(0,0,0,0.28)'});
  }

  drawSticker(ctx,state.sticker,W-W*0.05,H*0.275,W*1.22);
 }

 // =========================================================================
 // 5. SCRAPBOOK — 大丰文旅盖章手账 (Sand-Linen Ticket + Emblem Stamp + Invite)
 // =========================================================================
 else if(tpl==='scrapbook'){
  const bg=ctx.createLinearGradient(0,0,W,H);
  bg.addColorStop(0,'#f5eedf');
  bg.addColorStop(0.55,'#f1e7d3');
  bg.addColorStop(1,'#e9dcc3');
  ctx.fillStyle=bg;
  ctx.fillRect(0,0,W,H);

  const pat=ctx.createPattern(getPaperGrain(),'repeat');
  if(pat){ctx.fillStyle=pat;ctx.fillRect(0,0,W,H)}

  const pad=Math.round(W*0.056);

  // Outer vintage double border
  ctx.strokeStyle='rgba(35,90,80,0.28)';
  ctx.lineWidth=Math.max(1.4,W*0.0018);
  ctx.strokeRect(pad*0.48,pad*0.48,W-pad*0.96,H-pad*0.96);

  // Top coastal pass header strip
  ctx.textBaseline='middle';
  ctx.fillStyle='#235a50';
  ctx.textAlign='left';
  ctx.font=`700 ${Math.round(W*0.023)}px "Songti SC","SimSun","Microsoft YaHei",serif`;
  ctx.fillText('大丰文旅手账 · COASTAL PASS',pad,pad*0.98);
  ctx.textAlign='right';
  ctx.fillStyle='#8c6d48';
  ctx.font=`600 ${Math.round(W*0.0185)}px "Consolas","Segoe UI",monospace`;
  ctx.fillText(`NO.${String(meta.timestamp||Date.now()).slice(-6)} · 33.20°N`,W-pad,pad*0.98);

  // Photo inset with white tape-like mount
  const py=Math.round(pad*1.46);
  const pw=W-pad*2;
  const ph=Math.round(H*0.585);
  ctx.save();
  ctx.shadowColor='rgba(44,32,16,0.16)';
  ctx.shadowBlur=W*0.018;
  ctx.shadowOffsetY=W*0.006;
  ctx.fillStyle='#ffffff';
  ctx.fillRect(pad-W*0.01,py-W*0.01,pw+W*0.02,ph+W*0.02);
  ctx.restore();
  drawCoverImage(ctx,sourceImg,pad,py,pw,ph,0);

  // Translucent kraft masking tape accents on top corners
  ctx.save();
  ctx.fillStyle='rgba(228,200,148,0.68)';
  ctx.translate(pad+W*0.02,py-W*0.005);ctx.rotate(-0.42);
  ctx.fillRect(-W*0.045,-W*0.014,W*0.09,W*0.028);
  ctx.restore();
  ctx.save();
  ctx.fillStyle='rgba(228,200,148,0.68)';
  ctx.translate(pad+pw-W*0.02,py-W*0.005);ctx.rotate(0.42);
  ctx.fillRect(-W*0.045,-W*0.014,W*0.09,W*0.028);
  ctx.restore();

  // Ticket perforation divider + side semicircle cutouts
  const perfY=py+ph+Math.round(H*0.036);
  ctx.save();
  ctx.strokeStyle='rgba(128,104,72,0.38)';
  ctx.lineWidth=Math.max(1.5,W*0.002);
  ctx.setLineDash([W*0.012,W*0.01]);
  ctx.beginPath();ctx.moveTo(pad*0.7,perfY);ctx.lineTo(W-pad*0.7,perfY);ctx.stroke();
  ctx.setLineDash([]);
  ctx.globalCompositeOperation='destination-out';
  ctx.fillStyle='#000000';
  ctx.beginPath();ctx.arc(0,perfY,W*0.024,0,Math.PI*2);ctx.fill();
  ctx.beginPath();ctx.arc(W,perfY,W*0.024,0,Math.PI*2);ctx.fill();
  ctx.restore();

  // Lower ticket body: text on left + authentic postage stamp & postmark + optional QR on right
  const infoY=perfY+Math.round(H*0.028);
  const invY=H-Math.round(pad*0.86);
  const qrPx=Math.round(W*0.064);
  const qrDim=showQr?measurePosterQrBadge(qrPx):null;
  const qrReserve=showQr?(qrDim.w+Math.round(W*0.02)):0;

  const stampW=Math.round(W*(showQr?0.162:0.185)),stampH=Math.round(stampW*1.16);
  const textMaxW=Math.max(pw*0.38,pw-stampW-qrReserve-W*0.115);

  ctx.textAlign='left';
  ctx.textBaseline='top';
  ctx.fillStyle='#193b36';
  ctx.font=`700 ${Math.round(W*0.041)}px "KaiTi","STKaiti","Songti SC",serif`;
  ctx.fillText(wrapLines(ctx,place,textMaxW,1)[0]||place,pad,infoY);

  ctx.fillStyle='#455852';
  ctx.font=`400 ${Math.round(W*0.0235)}px "KaiTi","STKaiti","Microsoft YaHei",serif`;
  const lines=wrapLines(ctx,caption,textMaxW,2);
  lines.forEach((ln,i)=>ctx.fillText(ln,pad,infoY+Math.round(W*0.058)+i*Math.round(W*0.036)));

  // Metadata strip
  const metaY=infoY+Math.round(W*0.145);
  ctx.fillStyle='#786d5c';
  ctx.font=`600 ${Math.round(W*0.018)}px "Consolas","Microsoft YaHei",sans-serif`;
  const scrapMeta=`${formatDateDots(meta.timestamp)} · ${meta.seasonName||'夏'} · ${meta.weatherName||'晴朗'} · ${meta.focalMm||35}mm`;
  ctx.fillText(wrapLines(ctx,scrapMeta,textMaxW+W*0.04,1)[0]||scrapMeta,pad,metaY);

  // Authentic landmark vector emblem stamp + circular postmark (never overlaps QR badge!)
  drawScrapbookStamp(ctx,pad+pw-stampW-qrReserve-W*0.006,infoY-W*0.008,stampW,stampH,emblemKey,meta);

  // Viral invite footer
  ctx.strokeStyle='rgba(35,90,80,0.18)';
  ctx.lineWidth=Math.max(1,W*0.0012);
  ctx.beginPath();ctx.moveTo(pad,invY-W*0.034);ctx.lineTo(W-pad-qrReserve,invY-W*0.034);ctx.stroke();

  ctx.textBaseline='bottom';
  ctx.textAlign='left';
  ctx.fillStyle='#235a50';
  ctx.font=`700 ${Math.round(W*0.021)}px "PingFang SC","Microsoft YaHei",sans-serif`;
  ctx.fillText('大丰漫游 3D · 一起来逛大丰',pad,invY);
  ctx.textAlign='right';
  ctx.fillStyle='#8c7e6a';
  ctx.font=`600 ${Math.round(W*0.0175)}px "Consolas",sans-serif`;
  ctx.fillText('33.20°N · 120.43°E · YANCHENG',W-pad-qrReserve,invY);

  if(showQr){
   drawPosterQrBadge(ctx,qrUrl,W-pad,invY,qrPx,{border:'rgba(35,90,80,0.22)'});
  }

  drawSticker(ctx,state.sticker,pad+pw-W*0.02,py+W*0.026,W*1.12);
 }

 // =========================================================================
 // 6. RAW — 纯净无框原图 (Zero borders or overlays; only optional sticker)
 // =========================================================================
 else{
  drawCoverImage(ctx,sourceImg,0,0,W,H,0);
  if(state.sticker&&state.sticker!=='none'){
   drawSticker(ctx,state.sticker,W-W*0.03,H*0.035,Math.min(W,H)*1.1);
  }
 }

 return {w:W,h:H};
}

function injectStyles(){
 if(document.getElementById('shareStudioStyles'))return;
 const s=document.createElement('style');
 s.id='shareStudioStyles';
 s.textContent=`
#sharePanel.sharePanel{
 width:min(1120px,96vw);max-width:none;height:min(780px,92dvh);max-height:92dvh;
 padding:0;border:1px solid #e0e0e0;border-radius:20px;overflow:hidden;
 background:#ffffff;color:#1d1d1f;
 box-shadow:0 24px 72px rgba(0,0,0,.16);
 font-family:-apple-system,BlinkMacSystemFont,"SF Pro Display","SF Pro Text","PingFang SC","Hiragino Sans GB","Microsoft YaHei",system-ui,sans-serif;
 -webkit-font-smoothing:antialiased;
}
#sharePanel.sharePanel,#sharePanel.sharePanel *{box-sizing:border-box}
#sharePanel.sharePanel button:focus-visible,#sharePanel.sharePanel input:focus-visible,#sharePanel.sharePanel textarea:focus-visible{outline:2px solid #0071e3;outline-offset:2px}
#sharePanel.sharePanel:not([open]){display:none}
#sharePanel.sharePanel[open]{display:flex;flex-direction:column}
#sharePanel.sharePanel::backdrop{background:rgba(245,245,247,.56);backdrop-filter:saturate(180%) blur(20px);-webkit-backdrop-filter:saturate(180%) blur(20px)}

/* Apple 52px Sub-Navigation Bar */
.shHead{height:52px;display:flex;align-items:center;justify-content:space-between;gap:14px;padding:0 16px 0 22px;border-bottom:1px solid #e0e0e0;background:#ffffff;flex:none}
.shHeadLeft{display:flex;align-items:center;gap:10px;min-width:0}
.shHeadLeft h2{margin:0;font-size:17px;font-weight:600;letter-spacing:-.015em;color:#1d1d1f;white-space:nowrap}
.shPlacePill{height:24px;padding:0 10px;border-radius:9999px;background:#f5f5f7;border:1px solid #e0e0e0;color:#6e6e73;font-size:12px;font-weight:400;max-width:220px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;display:inline-flex;align-items:center}
.shViewTabs{display:inline-flex;align-items:center;gap:2px;padding:3px;border-radius:9999px;background:#f5f5f7;border:1px solid rgba(0,0,0,.06)}
.shViewTab{height:28px;padding:0 14px;border-radius:9999px;font-size:13px;font-weight:400;color:#6e6e73;background:transparent;border:1px solid transparent;cursor:pointer;display:inline-flex;align-items:center;gap:6px;transition:background .15s,color .15s,border-color .15s}
.shViewTab:hover{color:#1d1d1f}
.shViewTab[aria-selected=true]{background:#ffffff;color:#1d1d1f;font-weight:600;border-color:rgba(0,0,0,.08)}
.shCountBadge{min-width:18px;height:18px;padding:0 5px;border-radius:9999px;background:#e8e8ed;color:#1d1d1f;font-size:11px;font-weight:600;display:inline-flex;align-items:center;justify-content:center}
.shViewTab[aria-selected=true] .shCountBadge{background:#0066cc;color:#ffffff}
.shHeadRight{display:flex;align-items:center;gap:8px;flex:none}
.shHeadAction{height:30px;padding:0 13px;border-radius:9999px;font-size:13px;font-weight:400;color:#0066cc;background:#fafafc;border:1px solid #d2d2d7;cursor:pointer;display:inline-flex;align-items:center;gap:5px;transition:background .15s,border-color .15s,color .15s}
.shHeadAction:hover{background:#f5f5f7;border-color:#0066cc;color:#0055b3}
#sharePanel .close{width:30px;height:30px;border-radius:9999px;background:#f5f5f7;border:1px solid transparent;color:#6e6e73;display:inline-flex;align-items:center;justify-content:center;cursor:pointer;transition:background .15s,color .15s}
#sharePanel .close:hover{background:#e8e8ed;color:#1d1d1f}
#sharePanel .close svg{width:14px;height:14px}

/* Editor Two-Column Museum Gallery Body */
.shBody{display:grid;grid-template-columns:minmax(0,1.18fr) minmax(368px,1fr);flex:1;min-height:0;overflow:hidden;background:#ffffff}
.shBody[hidden],.shGalleryView[hidden]{display:none!important}
.shPreviewPane{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px;padding:24px 28px 18px;background:#f5f5f7;min-height:0;min-width:0;position:relative}
.shStage{flex:1;width:100%;min-height:0;display:flex;align-items:center;justify-content:center;overflow:hidden}
#sharePreviewCanvas{max-width:100%;max-height:100%;width:auto;height:auto;border-radius:6px;box-shadow:3px 5px 30px rgba(0,0,0,.16);display:block}
.shSpecBar{font-size:12px;color:#6e6e73;letter-spacing:-.005em;display:flex;align-items:center;gap:8px;flex-wrap:wrap;justify-content:center;flex:none}
.shSpecBar b{color:#1d1d1f;font-weight:600}
.shSpecPill{padding:2px 9px;border-radius:9999px;background:#ffffff;border:1px solid #e0e0e0;font-size:11px;color:#6e6e73;font-variant-numeric:tabular-nums}

/* Right Control Pane (Pure White Apple Configurator) */
.shControls{display:flex;flex-direction:column;border-left:1px solid #e0e0e0;background:#ffffff;min-height:0;overflow:hidden}
.shScroll{flex:1;min-height:0;overflow-y:auto;padding:18px 20px;display:grid;gap:16px;align-content:start}
.shScroll::-webkit-scrollbar{width:6px}
.shScroll::-webkit-scrollbar-thumb{background:#d2d2d7;border-radius:9999px}
.shScroll::-webkit-scrollbar-track{background:transparent}
.shSec{display:grid;gap:9px}
.shSec+.shSec{padding-top:15px;border-top:1px solid #f0f0f0}
.shSecHead{display:flex;align-items:center;justify-content:space-between;gap:8px;font-size:13px;font-weight:600;color:#1d1d1f;letter-spacing:-.01em}
.shSecHead small{font-size:12px;font-weight:400;color:#6e6e73}

/* 6 Minimalist Aspect Template Cards */
.shTplGrid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px}
.shTpl{display:grid;gap:5px;padding:9px 7px 8px;border-radius:11px;background:#ffffff;border:1px solid #d2d2d7;color:#1d1d1f;text-align:center;justify-items:center;cursor:pointer;transition:border-color .15s,background .15s,color .15s}
.shTpl:hover{background:#fafafc;border-color:#86868b}
.shTpl:active{transform:scale(.98)}
.shTpl[aria-pressed=true]{background:#ffffff;border-color:#0066cc;box-shadow:inset 0 0 0 1px #0066cc;color:#1d1d1f}
.shTplThumb{width:100%;height:34px;border-radius:4px;position:relative;overflow:hidden;display:block}
.shTplThumb.t-xhs{background:#ffffff;width:27px;border:1px solid #d2d2d7}
.shTplThumb.t-xhs::before{content:"";position:absolute;left:3px;right:3px;top:3px;bottom:9px;background:#d8e3ec;border-radius:2px}
.shTplThumb.t-xhs::after{content:"";position:absolute;right:4px;bottom:3px;width:4px;height:4px;border-radius:50%;background:#d1362c}
.shTplThumb.t-polaroid{background:#faf7f0;width:29px;border:1px solid #dcd5c7}
.shTplThumb.t-polaroid::before{content:"";position:absolute;left:3px;right:3px;top:3px;bottom:10px;background:#d6dfe4}
.shTplThumb.t-polaroid::after{content:"";position:absolute;right:4px;bottom:3px;width:5px;height:5px;border:1px solid #b83228}
.shTplThumb.t-cinema{background:#1d1d1f;border:1px solid #1d1d1f}
.shTplThumb.t-cinema::before{content:"";position:absolute;left:2px;right:2px;top:6px;bottom:6px;background:#7e8b95}
.shTplThumb.t-cinema::after{content:"";position:absolute;left:20%;right:20%;bottom:8px;height:2px;background:#ffffff;border-radius:1px}
.shTplThumb.t-wallpaper{background:#526575;width:21px;border:1px solid #d2d2d7}
.shTplThumb.t-wallpaper::before{content:"09";position:absolute;top:4px;left:0;right:0;font:600 8px -apple-system,sans-serif;color:#ffffff;text-align:center}
.shTplThumb.t-wallpaper::after{content:"";position:absolute;left:3px;right:3px;bottom:3px;height:5px;border-radius:2px;background:rgba(255,255,255,.45)}
.shTplThumb.t-scrapbook{background:#f5efe2;width:27px;border:1px solid #d6cbb8}
.shTplThumb.t-scrapbook::before{content:"";position:absolute;left:3px;right:3px;top:4px;bottom:12px;background:#c9d8d3}
.shTplThumb.t-scrapbook::after{content:"";position:absolute;right:3px;bottom:3px;width:7px;height:7px;border:1px dashed #b23d30;background:#ffffff}
.shTplThumb.t-raw{background:#d8e3ec;border:1px solid #d2d2d7}
.shTpl b{font-size:12px;font-weight:600;line-height:1.25;color:#1d1d1f}
.shTpl small{font-size:11px;font-weight:400;color:#6e6e73;line-height:1.15}
.shTpl[aria-pressed=true] b{color:#0066cc}
.shTpl[aria-pressed=true] small{color:#6e6e73}

/* Stickers & Copy Style Option Chips */
.shPills{display:flex;flex-wrap:wrap;gap:6px}
.shPill{height:30px;padding:0 12px;border-radius:9999px;font-size:12.5px;font-weight:400;color:#1d1d1f;background:#ffffff;border:1px solid #d2d2d7;cursor:pointer;transition:background .15s,border-color .15s,color .15s}
.shPill:hover{background:#fafafc;border-color:#86868b}
.shPill[aria-pressed=true]{background:#ffffff;border-color:#0066cc;box-shadow:inset 0 0 0 1px #0066cc;color:#0066cc;font-weight:600}

/* Caption & Social Copy Inputs */
.shInputRow{display:flex;gap:8px;align-items:center}
.shInput{flex:1;min-width:0;height:38px;padding:0 12px;border-radius:11px;border:1px solid #d2d2d7;background:#ffffff;color:#1d1d1f;font:400 13.5px inherit;outline:none;user-select:text;-webkit-user-select:text;transition:border-color .15s,box-shadow .15s}
.shInput::placeholder{color:#86868b}
.shInput:focus{border-color:#0071e3;box-shadow:0 0 0 3px rgba(0,113,227,.14)}
.shMiniBtn{height:26px;padding:0 10px;border-radius:9999px;font-size:12px;font-weight:400;color:#0066cc;background:#f5f5f7;border:1px solid transparent;cursor:pointer;white-space:nowrap;transition:background .15s,color .15s}
.shMiniBtn:hover{background:#e8e8ed;color:#0055b3}
.shCopyBox{width:100%;min-height:82px;max-height:108px;resize:none;padding:10px 12px;border-radius:11px;border:1px solid #e0e0e0;background:#f5f5f7;color:#1d1d1f;font:400 12.5px/1.55 inherit;outline:none;user-select:text;-webkit-user-select:text;transition:border-color .15s,background .15s,box-shadow .15s}
.shCopyBox:focus{background:#ffffff;border-color:#0071e3;box-shadow:0 0 0 3px rgba(0,113,227,.14)}
.shCopyBar{display:flex;align-items:center;justify-content:space-between;gap:6px;flex-wrap:wrap}

/* Apple Light Toggle Row (Pure White/Parchment + #0066cc Action Blue Switch) */
.shToggleRow{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:10px 12px;border-radius:12px;background:#f5f5f7;border:1px solid #e0e0e0;cursor:pointer;transition:border-color .15s,background .15s}
.shToggleRow:hover{background:#fafafc;border-color:#d2d2d7}
.shToggleRow[data-disabled=true]{opacity:.58;cursor:default}
.shToggleMeta{display:grid;gap:2px;min-width:0}
.shToggleMeta strong{font-size:13px;font-weight:600;color:#1d1d1f;letter-spacing:-.01em}
.shToggleMeta small{font-size:11.5px;font-weight:400;color:#6e6e73}
.shSwitch{position:relative;width:40px;height:24px;border-radius:9999px;border:0;padding:0;background:#d2d2d7;cursor:pointer;flex:none;transition:background .16s ease}
.shSwitch::after{content:"";position:absolute;top:3px;left:3px;width:18px;height:18px;border-radius:50%;background:#ffffff;box-shadow:0 1px 3px rgba(0,0,0,.18);transition:transform .16s ease}
.shSwitch[aria-checked=true]{background:#0066cc}
.shSwitch[aria-checked=true]::after{transform:translateX(16px)}
.shSwitch:disabled{cursor:default}

/* Pinned Action Dock (Apple Pill CTAs, Zero Gradients, Zero Glow) */
.shFoot{flex:none;padding:14px 20px 16px;border-top:1px solid #e0e0e0;background:#ffffff;display:grid;gap:9px}
.shActionMain{display:grid;grid-template-columns:1.1fr 1fr;gap:8px}
.shActionSub{display:flex;gap:8px}
.shActionSub .shBtn{flex:1}
.shBtn{height:40px;border-radius:9999px;font-size:14px;font-weight:400;padding:0 16px;border:1px solid #d2d2d7;background:#fafafc;color:#1d1d1f;cursor:pointer;display:inline-flex;align-items:center;justify-content:center;gap:6px;white-space:nowrap;transition:background .15s,border-color .15s,color .15s,transform .1s}
.shBtn svg{width:15px;height:15px;flex:none}
.shBtn:hover{background:#f5f5f7;border-color:#86868b}
.shBtn:active{transform:scale(.98)}
.shBtn.primary{background:#0066cc;border-color:#0066cc;color:#ffffff;font-weight:500}
.shBtn.primary:hover{background:#0055b3;border-color:#0055b3}
.shBtn.secondary{background:#ffffff;border-color:#d2d2d7;color:#0066cc;font-weight:500}
.shBtn.secondary:hover{background:#fafafc;border-color:#0066cc;color:#0055b3}
.shBtn.saved{background:#ffffff;border-color:#0066cc;color:#0066cc;font-weight:600}
.shBtn.sub{height:34px;font-size:13px;font-weight:400;background:#fafafc;border-color:#e0e0e0;color:#1d1d1f}
.shBtn.sub:hover{background:#f5f5f7;border-color:#d2d2d7}
.shBtn.sub.saved{background:#ffffff;border-color:#0066cc;color:#0066cc;font-weight:600}
.shBtn[hidden]{display:none!important}

/* Built-in Apple Photos Light Gallery View */
.shGalleryView{flex:1;min-height:0;overflow-y:auto;padding:22px 24px;background:#f5f5f7}
.shGalleryGrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(204px,1fr));gap:16px}
.shGalCard{border-radius:18px;overflow:hidden;background:#ffffff;border:1px solid #e0e0e0;display:flex;flex-direction:column;transition:border-color .15s}
.shGalCard:hover{border-color:#b8b8be}
.shGalThumbWrap{position:relative;aspect-ratio:4/3;background:#f5f5f7;overflow:hidden;cursor:pointer}
.shGalThumbWrap img{width:100%;height:100%;object-fit:cover;display:block}
.shGalBadge{position:absolute;top:10px;left:10px;padding:3px 9px;border-radius:9999px;background:rgba(255,255,255,.86);backdrop-filter:saturate(180%) blur(14px);-webkit-backdrop-filter:saturate(180%) blur(14px);border:1px solid rgba(0,0,0,.08);font-size:11px;color:#1d1d1f;font-weight:500}
.shGalMeta{padding:12px 14px 8px;display:grid;gap:2px}
.shGalMeta strong{font-size:14px;font-weight:600;color:#1d1d1f;letter-spacing:-.01em;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.shGalMeta small{font-size:12px;color:#6e6e73}
.shGalBtns{display:grid;grid-template-columns:1fr 1fr 1fr auto;gap:6px;padding:0 12px 12px}
.shGalBtn{height:28px;padding:0 8px;border-radius:9999px;font-size:12px;font-weight:400;color:#1d1d1f;background:#fafafc;border:1px solid #d2d2d7;cursor:pointer;transition:background .15s,border-color .15s,color .15s}
.shGalBtn:hover{background:#f5f5f7;border-color:#86868b}
.shGalBtn.del{color:#c92a2a;background:#ffffff;border-color:#e8d0d0;padding:0 10px}
.shGalBtn.del:hover{background:#fff5f5;border-color:#c92a2a}
.shGalEmpty{height:100%;min-height:300px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px;color:#6e6e73;text-align:center}
.shGalEmpty svg{width:36px;height:36px;color:#86868b}
.shGalEmpty p{margin:0;font-size:15px;font-weight:400;color:#6e6e73}

@media(max-width:860px){
 #sharePanel.sharePanel{width:98vw;height:94dvh;max-height:94dvh;border-radius:16px}
 .shHead{height:auto;min-height:50px;padding:8px 12px;flex-wrap:wrap;gap:8px}
 .shPlacePill{display:none}
 .shBody{grid-template-columns:1fr;grid-template-rows:minmax(220px,.9fr) minmax(0,1.25fr)}
 .shPreviewPane{padding:14px 16px 10px;gap:8px}
 .shControls{border-left:0;border-top:1px solid #e0e0e0}
 .shScroll{padding:12px 14px;gap:12px}
 .shFoot{padding:10px 14px 12px}
 .shGalleryView{padding:14px}
 .shGalleryGrid{grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}
}
 `;
 document.head.appendChild(s);
}

function updatePreview(){
 if(!previewCanvas||!sourceImg||rendering)return;
 rendering=true;
 try{
  const {w,h}=renderCardToCanvas(previewCanvas,1);
  if(specEl){
   const tObj=TEMPLATES.find(t=>t.id===state.template)||TEMPLATES[0];
   const pName=state.meta?.place||'大丰城区';
   specEl.innerHTML=`<b>${esc(tObj.name)}</b><span>·</span><span>${esc(pName)}</span><span class="shSpecPill">${w*2}×${h*2} · 2× 高清 PNG</span>`;
  }
 }finally{
  rendering=false;
 }
}

function updateCopyPreview(){
 if(!copyPreviewEl)return;
 copyPreviewEl.value=buildViralCopy();
}

function renderExportBlob(type='image/png',quality=0.96,hiDpiScale=2){
 return new Promise(resolve=>{
  const c=document.createElement('canvas');
  renderCardToCanvas(c,hiDpiScale);
  c.toBlob(b=>resolve({blob:b,canvas:c}),type,quality);
 });
}

function makeExportFilename(){
 const place=safeFilePart(state.meta?.place||'dafeng');
 return `dafeng-roam-${place}-${state.template}.png`;
}

// =========================================================================
// Offline Local Gallery Storage (IndexedDB primary + localStorage fallback)
// =========================================================================
function openDB(){
 return new Promise((resolve,reject)=>{
  if(typeof indexedDB==='undefined'){reject(new Error('no-idb'));return}
  try{
   const req=indexedDB.open(DB_NAME,DB_VER);
   req.onupgradeneeded=()=>{
    const db=req.result;
    if(!db.objectStoreNames.contains(DB_STORE)){
     db.createObjectStore(DB_STORE,{keyPath:'id'});
    }
   };
   req.onsuccess=()=>resolve(req.result);
   req.onerror=()=>reject(req.error||new Error('idb-open-failed'));
  }catch(e){reject(e)}
 });
}

function readLocalFallback(){
 try{
  const raw=localStorage.getItem(LS_KEY);
  const arr=raw?JSON.parse(raw):[];
  return Array.isArray(arr)?arr:[];
 }catch{return []}
}

function writeLocalFallback(list){
 const copy=list.slice(0,MAX_LS_ITEMS);
 while(copy.length>0){
  try{
   localStorage.setItem(LS_KEY,JSON.stringify(copy));
   return true;
  }catch{
   copy.pop();
  }
 }
 return false;
}

async function saveRecordToGallery(record){
 try{
  const db=await openDB();
  await new Promise((res,rej)=>{
   const tx=db.transaction(DB_STORE,'readwrite');
   tx.objectStore(DB_STORE).put(record);
   tx.oncomplete=()=>res();
   tx.onerror=()=>rej(tx.error);
  });
  const all=await listGallery();
  if(all.length>MAX_IDB_ITEMS){
   const tx=db.transaction(DB_STORE,'readwrite');
   const store=tx.objectStore(DB_STORE);
   for(const old of all.slice(MAX_IDB_ITEMS))store.delete(old.id);
  }
  db.close();
  return true;
 }catch{
  // Strip heavy rawDataUrl on localStorage fallback to fit quota cleanly
  const slim={...record};
  delete slim.rawDataUrl;
  const list=readLocalFallback().filter(x=>x.id!==record.id);
  list.unshift(slim);
  return writeLocalFallback(list);
 }
}

export async function listGallery(){
 try{
  const db=await openDB();
  const rows=await new Promise((res,rej)=>{
   const tx=db.transaction(DB_STORE,'readonly');
   const req=tx.objectStore(DB_STORE).getAll();
   req.onsuccess=()=>res(req.result||[]);
   req.onerror=()=>rej(req.error);
  });
  db.close();
  return rows.sort((a,b)=>(b.createdAt||0)-(a.createdAt||0));
 }catch{
  return readLocalFallback().sort((a,b)=>(b.createdAt||0)-(a.createdAt||0));
 }
}

export async function deleteGalleryPhoto(id){
 if(!id)return false;
 try{
  const db=await openDB();
  await new Promise((res,rej)=>{
   const tx=db.transaction(DB_STORE,'readwrite');
   tx.objectStore(DB_STORE).delete(id);
   tx.oncomplete=()=>res();
   tx.onerror=()=>rej(tx.error);
  });
  db.close();
  return true;
 }catch{
  const list=readLocalFallback();
  const next=list.filter(x=>x.id!==id);
  if(next.length===list.length)return false;
  writeLocalFallback(next);
  return true;
 }
}

export async function openGalleryPhoto(id){
 const items=await listGallery();
 const rec=items.find(x=>x.id===id);
 if(!rec){opts.toast?.('未找到该相册照片',1300);return false}
 const src=rec.rawDataUrl||rec.imageDataUrl||rec.thumbDataUrl||rec.thumbUrl;
 if(!src){opts.toast?.('照片数据已损坏',1300);return false}

 const img=new Image();
 await new Promise((res,rej)=>{img.onload=res;img.onerror=rej;img.src=src});
 const c=document.createElement('canvas');
 c.width=img.naturalWidth||img.width;
 c.height=img.naturalHeight||img.height;
 c.getContext('2d').drawImage(img,0,0);

 const hasRaw=!!rec.rawDataUrl;
 const validTpl=TEMPLATES.some(t=>t.id===rec.template)?rec.template:'xhs';
 state.template=hasRaw?validTpl:'raw';
 state.sticker=hasRaw&&(STICKERS.some(s=>s.id===rec.sticker)?rec.sticker:'none')||'none';
 state.caption=rec.caption||'';
 state.ratio=rec.meta?.ratio||'3:4';
 state.qrStamp=hasRaw?(typeof rec.qrStamp==='boolean'?rec.qrStamp:QR_DEFAULT_ON.has(state.template)):false;
 state.qrUserTouched=hasRaw&&typeof rec.qrStamp==='boolean';
 savedCurrentId=rec.id;
 activeView='editor';
 return openShare({canvas:c,meta:rec.meta||{},fromGallery:true});
}

// =========================================================================
// Studio & Gallery Actions
// =========================================================================
async function actionDownload(){
 if(!sourceImg)return;
 const {blob}=await renderExportBlob('image/png',0.96,2);
 if(!blob){opts.toast?.('图片导出失败，请重试',1400);return}
 const url=URL.createObjectURL(blob);
 activeObjUrls.push(url);
 const a=document.createElement('a');
 a.href=url;
 a.download=makeExportFilename();
 a.click();
 opts.toast?.('已保存 2× 高清图片',1700);
}

async function actionCopyImage(){
 if(!sourceImg)return;
 const {blob}=await renderExportBlob('image/png',0.96,2);
 if(!blob){opts.toast?.('图片生成失败',1200);return}
 try{
  if(navigator.clipboard?.write&&typeof ClipboardItem!=='undefined'){
   await navigator.clipboard.write([new ClipboardItem({'image/png':blob})]);
   opts.toast?.('高清图片已复制，可直接粘贴到微信、小红书或微博',2100);
   return;
  }
 }catch{}
 // Graceful fallback when Clipboard image API is restricted
 const url=URL.createObjectURL(blob);
 activeObjUrls.push(url);
 const a=document.createElement('a');
 a.href=url;
 a.download=makeExportFilename();
 a.click();
 opts.toast?.('当前浏览器限制剪贴板写图，已自动保存高清 PNG',2200);
}

async function actionNativeShare(){
 if(!sourceImg||!supportsNativeFileShare())return;
 const {blob}=await renderExportBlob('image/png',0.96,2);
 if(!blob){opts.toast?.('生成分享图片失败',1300);return}
 const file=new File([blob],makeExportFilename(),{type:'image/png'});
 const text=copyPreviewEl?.value||buildViralCopy();
 try{
  await navigator.share({
   title:`大丰漫游 · ${state.meta?.place||'大丰城区'}`,
   text,
   files:[file]
  });
  opts.toast?.('已唤起系统分享',1400);
 }catch(err){
  if(err?.name!=='AbortError'){
   opts.toast?.('系统分享未完成，可使用「复制高清图片」或「保存高清图」',1800);
  }
 }
}

async function actionCopyViralText(){
 const text=copyPreviewEl?.value||buildViralCopy();
 try{
  if(navigator.clipboard?.writeText){
   await navigator.clipboard.writeText(text);
   opts.toast?.('分享配文与话题已复制',1800);
   return;
  }
 }catch{}
 try{
  copyPreviewEl?.focus?.();
  copyPreviewEl?.select?.();
  document.execCommand?.('copy');
  opts.toast?.('分享配文已复制',1500);
 }catch{
  opts.toast?.('请手动全选复制文案框内容',1600);
 }
}

async function actionSaveGallery(){
 if(!sourceImg)return;
 const full=document.createElement('canvas');
 renderCardToCanvas(full,1.6);
 const thumb=document.createElement('canvas');
 renderCardToCanvas(thumb,0.45);

 // Keep clean source image (resized to <=1280px) so reopening from gallery lets user switch templates cleanly
 const rawCanvas=document.createElement('canvas');
 const sw=sourceImg.naturalWidth||sourceImg.width||1280;
 const sh=sourceImg.naturalHeight||sourceImg.height||720;
 const scale=Math.min(1,1280/Math.max(sw,sh));
 rawCanvas.width=Math.max(1,Math.round(sw*scale));
 rawCanvas.height=Math.max(1,Math.round(sh*scale));
 rawCanvas.getContext('2d').drawImage(sourceImg,0,0,rawCanvas.width,rawCanvas.height);

 const thumbUrl=thumb.toDataURL('image/jpeg',0.8);
 const id=savedCurrentId||('df_'+Date.now()+'_'+Math.random().toString(36).slice(2,6));
 const record={
  id,
  createdAt:Date.now(),
  place:state.meta?.place||'大丰城区',
  imageDataUrl:full.toDataURL('image/jpeg',0.88),
  thumbDataUrl:thumbUrl,
  thumbUrl,
  rawDataUrl:rawCanvas.toDataURL('image/jpeg',0.86),
  meta:{...state.meta},
  caption:state.caption,
  template:state.template,
  sticker:state.sticker,
  qrStamp:!!(state.qrStamp&&state.template!=='raw')
 };
 const ok=await saveRecordToGallery(record);
 if(ok){
  savedCurrentId=id;
  syncControlStates();
  refreshGalleryCount();
  opts.toast?.('已存入「我的相册」，随时可再编辑与分享',1800);
 }else{
  opts.toast?.('本地存储空间不足，请先清理部分旧照片',1800);
 }
}

function actionContinueShoot(){
 closeShare();
 opts.openPhotoMode?.('resume');
}

async function refreshGalleryCount(){
 if(!panel)return;
 const badge=panel.querySelector('[data-sh-gal-count]');
 if(!badge)return;
 const list=await listGallery();
 badge.textContent=String(list.length);
}

async function dataUrlToBlob(dataUrl){
 const res=await fetch(dataUrl);
 return res.blob();
}

async function renderGalleryTab(){
 const host=panel?.querySelector('[data-sh-gallery-view]');
 if(!host)return;
 const items=await listGallery();
 const badge=panel.querySelector('[data-sh-gal-count]');
 if(badge)badge.textContent=String(items.length);

 if(!items.length){
  host.innerHTML=`
   <div class="shGalEmpty">
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2.5"/><circle cx="9" cy="10.5" r="1.5"/><path d="M21 15.5l-4.5-4.5-6.5 6.5"/></svg>
    <p>相册里还没有保存的照片</p>
    <button type="button" class="shBtn primary" data-gal-shoot>去拍第一张</button>
   </div>`;
  host.querySelector('[data-gal-shoot]')?.addEventListener('click',()=>{
   closeShare();
   opts.openPhotoMode?.('group');
  });
  return;
 }

 const grid=document.createElement('div');
 grid.className='shGalleryGrid';
 for(const item of items){
  const thumb=item.thumbUrl||item.thumbDataUrl||item.imageDataUrl||'';
  const place=item.place||item.meta?.place||'大丰漫游';
  const tplObj=TEMPLATES.find(t=>t.id===item.template);
  const tplLabel=tplObj?tplObj.name:'纪念照片';
  const dateStr=formatDateDots(item.createdAt||item.meta?.timestamp||Date.now());

  const card=document.createElement('article');
  card.className='shGalCard';
  card.innerHTML=`
   <div class="shGalThumbWrap" data-gal-open title="点击在出片工坊重新编辑">
    ${thumb?`<img src="${esc(thumb)}" alt="${esc(place)}" loading="lazy">`:''}
    <span class="shGalBadge">${esc(tplLabel)}</span>
   </div>
   <div class="shGalMeta">
    <strong>${esc(place)}</strong>
    <small>${esc(dateStr)}</small>
   </div>
   <div class="shGalBtns">
    <button type="button" class="shGalBtn" data-gal-open>编辑</button>
    <button type="button" class="shGalBtn" data-gal-copy>复制</button>
    <button type="button" class="shGalBtn" data-gal-save>保存</button>
    <button type="button" class="shGalBtn del" data-gal-del title="删除照片">删</button>
   </div>`;

  card.querySelectorAll('[data-gal-open]').forEach(el=>el.addEventListener('click',()=>{
   openGalleryPhoto(item.id);
  }));
  card.querySelector('[data-gal-copy]')?.addEventListener('click',async()=>{
   const src=item.imageDataUrl||item.thumbDataUrl||item.thumbUrl;
   if(!src)return;
   try{
    const img=new Image();
    await new Promise((res,rej)=>{img.onload=res;img.onerror=rej;img.src=src});
    const c=document.createElement('canvas');
    c.width=img.naturalWidth||img.width;c.height=img.naturalHeight||img.height;
    c.getContext('2d').drawImage(img,0,0);
    const blob=await new Promise(r=>c.toBlob(r,'image/png'));
    if(blob&&navigator.clipboard?.write&&typeof ClipboardItem!=='undefined'){
     await navigator.clipboard.write([new ClipboardItem({'image/png':blob})]);
     opts.toast?.('相册照片已复制到剪贴板',1600);
     return;
    }
   }catch{}
   opts.toast?.('当前浏览器不支持直接复制，请点击「保存」下载',1800);
  });
  card.querySelector('[data-gal-save]')?.addEventListener('click',async()=>{
   const src=item.imageDataUrl||item.thumbDataUrl||item.thumbUrl;
   if(!src)return;
   try{
    const blob=await dataUrlToBlob(src);
    const url=URL.createObjectURL(blob);
    activeObjUrls.push(url);
    const a=document.createElement('a');
    a.href=url;
    a.download=`dafeng-roam-${safeFilePart(place)}-${item.template||'card'}.png`;
    a.click();
    opts.toast?.('已保存相册照片',1400);
   }catch{
    opts.toast?.('保存失败，请重试',1300);
   }
  });
  card.querySelector('[data-gal-del]')?.addEventListener('click',async()=>{
   await deleteGalleryPhoto(item.id);
   if(savedCurrentId===item.id)savedCurrentId=null;
   opts.toast?.('已从相册删除',1200);
   renderGalleryTab();
  });
  grid.appendChild(card);
 }
 host.replaceChildren(grid);
}

function setActiveView(view){
 activeView=view==='gallery'?'gallery':'editor';
 if(!panel)return;
 panel.querySelectorAll('[data-sh-view]').forEach(b=>b.setAttribute('aria-selected',String(b.dataset.shView===activeView)));
 const bodyEl=panel.querySelector('[data-sh-editor-view]');
 const galEl=panel.querySelector('[data-sh-gallery-view]');
 if(bodyEl)bodyEl.hidden=activeView!=='editor';
 if(galEl)galEl.hidden=activeView!=='gallery';
 if(activeView==='gallery')renderGalleryTab();
}

function syncControlStates(){
 if(!panel)return;
 const placePill=panel.querySelector('[data-sh-place-pill]');
 if(placePill){
  const m=state.meta||{};
  placePill.textContent=`${m.place||'大丰城区'} · ${m.seasonName||'夏'}${m.weatherName||'晴朗'}`;
 }
 panel.querySelectorAll('[data-sh-tpl]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.shTpl===state.template)));
 panel.querySelectorAll('[data-sh-sticker]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.shSticker===state.sticker)));
 panel.querySelectorAll('[data-sh-copy-style]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.shCopyStyle===state.copyStyle)));
 if(qrToggleEl){
  const isRaw=state.template==='raw';
  const active=!isRaw&&!!state.qrStamp;
  qrToggleEl.setAttribute('aria-checked',String(active));
  qrToggleEl.disabled=isRaw;
  qrToggleEl.closest('.shToggleRow')?.setAttribute('data-disabled',String(isRaw));
  if(qrHintEl){
   qrHintEl.textContent=isRaw?'纯净原图模式不叠加二维码':'扫码直达同款机位与此刻光影';
  }
 }
 if(captionEl&&captionEl.value!==state.caption)captionEl.value=state.caption;
 if(saveBtn){
  saveBtn.innerHTML=savedCurrentId
   ?'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 13l4 4L19 7"/></svg><span>已存入相册</span>'
   :'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2.5"/><circle cx="8.5" cy="10.5" r="1.5"/><path d="M21 15l-4.5-4.5L10 17"/></svg><span>存入相册</span>';
  saveBtn.classList.toggle('saved',!!savedCurrentId);
 }
 if(nativeShareBtn){
  nativeShareBtn.hidden=!supportsNativeFileShare();
 }
 updateCopyPreview();
}

function buildStudioUI(){
 if(!panel)return;
 injectStyles();
 panel.innerHTML=`
  <div class="shHead">
   <div class="shHeadLeft">
    <h2 id="shareTitle">大丰出片工坊</h2>
    <span class="shPlacePill" data-sh-place-pill>大丰城区</span>
   </div>
   <div class="shViewTabs" role="tablist" aria-label="工坊视图切换">
    <button type="button" class="shViewTab" role="tab" data-sh-view="editor" aria-selected="true">出片工坊</button>
    <button type="button" class="shViewTab" role="tab" data-sh-view="gallery" aria-selected="false">我的相册 <span class="shCountBadge" data-sh-gal-count>0</span></button>
   </div>
   <div class="shHeadRight">
    <button type="button" class="shHeadAction" data-sh-continue>继续拍摄</button>
    <button type="button" class="close shareClose" aria-label="关闭出片工坊"><svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" aria-hidden="true"><path d="M4 4l8 8M12 4l-8 8"/></svg></button>
   </div>
  </div>

  <div class="shBody" data-sh-editor-view>
   <section class="shPreviewPane">
    <div class="shStage"><canvas id="sharePreviewCanvas" aria-label="社交海报实时高清预览"></canvas></div>
    <div class="shSpecBar" data-sh-spec></div>
   </section>

   <aside class="shControls">
    <div class="shScroll">
     <div class="shSec">
      <div class="shSecHead"><span>画框模板</span><small>2× 高清合成</small></div>
      <div class="shTplGrid">
       ${TEMPLATES.map(t=>`<button type="button" class="shTpl" data-sh-tpl="${t.id}" aria-pressed="${state.template===t.id}"><span class="shTplThumb t-${t.icon}"></span><b>${t.name}</b><small>${t.sub}</small></button>`).join('')}
      </div>
     </div>

     <div class="shSec">
      <div class="shSecHead"><span>角落贴纸</span><small>可选印记</small></div>
      <div class="shPills">
       ${STICKERS.map(st=>`<button type="button" class="shPill" data-sh-sticker="${st.id}" aria-pressed="${state.sticker===st.id}">${st.name}</button>`).join('')}
      </div>
     </div>

     <div class="shSec">
      <div class="shToggleRow" data-sh-qr-row data-disabled="${state.template==='raw'}">
       <div class="shToggleMeta">
        <strong>印上同款机位二维码</strong>
        <small data-sh-qr-hint>扫码直达同款机位与此刻光影</small>
       </div>
       <button type="button" class="shSwitch" role="switch" data-sh-qr-toggle aria-label="印上同款机位二维码" aria-checked="${state.template!=='raw'&&state.qrStamp}"></button>
      </div>
     </div>

     <div class="shSec">
      <div class="shSecHead"><span>画面配文</span><button type="button" class="shMiniBtn" data-sh-random-quote>换一句</button></div>
      <div class="shInputRow">
       <input type="text" class="shInput" maxlength="46" aria-label="海报配文" placeholder="写一句关于大丰此刻的话…">
      </div>
     </div>

     <div class="shSec">
      <div class="shSecHead"><span>分享文案</span><button type="button" class="shMiniBtn" data-sh-copy-text>复制文案</button></div>
      <div class="shCopyBar">
       <div class="shPills">
        ${COPY_STYLES.map(cs=>`<button type="button" class="shPill" data-sh-copy-style="${cs.id}" aria-pressed="${state.copyStyle===cs.id}">${cs.name}</button>`).join('')}
       </div>
      </div>
      <textarea class="shCopyBox" rows="4" aria-label="社交分享文案与话题预览"></textarea>
     </div>
    </div>

    <div class="shFoot">
     <div class="shActionMain">
      <button type="button" class="shBtn primary" data-sh-copy-img><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg><span>复制高清图片</span></button>
      <button type="button" class="shBtn secondary" data-sh-download><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3v12m0 0l-4-4m4 4l4-4"/><path d="M4 17v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2"/></svg><span>保存高清图</span></button>
     </div>
     <div class="shActionSub">
      <button type="button" class="shBtn sub" data-sh-native-share hidden><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3v12m0-12l-4 4m4-4l4 4"/><path d="M5 13v6a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-6"/></svg><span>系统分享</span></button>
      <button type="button" class="shBtn sub" data-sh-gallery><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2.5"/><circle cx="8.5" cy="10.5" r="1.5"/><path d="M21 15l-4.5-4.5L10 17"/></svg><span>存入相册</span></button>
      <button type="button" class="shBtn sub" data-sh-copy-text-foot><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 6h16M4 12h16M4 18h10"/></svg><span>复制配文</span></button>
     </div>
    </div>
   </aside>
  </div>

  <section class="shGalleryView" data-sh-gallery-view hidden></section>`;

 previewCanvas=panel.querySelector('#sharePreviewCanvas');
 captionEl=panel.querySelector('.shInput');
 copyPreviewEl=panel.querySelector('.shCopyBox');
 specEl=panel.querySelector('[data-sh-spec]');
 saveBtn=panel.querySelector('[data-sh-gallery]');
 nativeShareBtn=panel.querySelector('[data-sh-native-share]');
 qrToggleEl=panel.querySelector('[data-sh-qr-toggle]');
 qrHintEl=panel.querySelector('[data-sh-qr-hint]');

 panel.querySelector('.shareClose')?.addEventListener('click',()=>closeShare());
 panel.querySelector('[data-sh-continue]')?.addEventListener('click',actionContinueShoot);

 panel.querySelectorAll('[data-sh-view]').forEach(b=>b.addEventListener('click',()=>setActiveView(b.dataset.shView)));

 panel.querySelectorAll('[data-sh-tpl]').forEach(b=>b.addEventListener('click',()=>{
  state.template=b.dataset.shTpl;
  if(!state.qrUserTouched){
   state.qrStamp=QR_DEFAULT_ON.has(state.template);
  }else if(state.template==='raw'){
   state.qrStamp=false;
  }
  savedCurrentId=null;
  syncControlStates();
  updatePreview();
 }));

 const toggleQrStamp=()=>{
  if(state.template==='raw')return;
  state.qrStamp=!state.qrStamp;
  state.qrUserTouched=true;
  savedCurrentId=null;
  syncControlStates();
  updatePreview();
 };
 panel.querySelector('[data-sh-qr-row]')?.addEventListener('click',e=>{
  if(e.target===qrToggleEl)return;
  toggleQrStamp();
 });
 qrToggleEl?.addEventListener('click',toggleQrStamp);

 panel.querySelectorAll('[data-sh-sticker]').forEach(b=>b.addEventListener('click',()=>{
  state.sticker=b.dataset.shSticker;
  savedCurrentId=null;
  syncControlStates();
  updatePreview();
 }));

 panel.querySelectorAll('[data-sh-copy-style]').forEach(b=>b.addEventListener('click',()=>{
  state.copyStyle=b.dataset.shCopyStyle;
  syncControlStates();
 }));

 panel.querySelector('[data-sh-random-quote]')?.addEventListener('click',()=>{
  const q=pickQuote(state.meta,true);
  state.caption=q.zh;
  state.captionEn=q.en;
  savedCurrentId=null;
  syncControlStates();
  updatePreview();
 });

 captionEl?.addEventListener('input',()=>{
  state.caption=captionEl.value;
  state.captionEn='';
  savedCurrentId=null;
  if(saveBtn){
   saveBtn.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2.5"/><circle cx="8.5" cy="10.5" r="1.5"/><path d="M21 15l-4.5-4.5L10 17"/></svg><span>存入相册</span>';
   saveBtn.classList.remove('saved');
  }
  updatePreview();
  updateCopyPreview();
 });
 captionEl?.addEventListener('keydown',e=>e.stopPropagation());
 copyPreviewEl?.addEventListener('keydown',e=>e.stopPropagation());

 panel.querySelector('[data-sh-download]')?.addEventListener('click',actionDownload);
 panel.querySelector('[data-sh-copy-img]')?.addEventListener('click',actionCopyImage);
 panel.querySelector('[data-sh-native-share]')?.addEventListener('click',actionNativeShare);
 panel.querySelector('[data-sh-gallery]')?.addEventListener('click',actionSaveGallery);
 panel.querySelector('[data-sh-copy-text]')?.addEventListener('click',actionCopyViralText);
 panel.querySelector('[data-sh-copy-text-foot]')?.addEventListener('click',actionCopyViralText);
}

function handleClosed(){
 studioOpen=false;
 revokeUrls();
 if(wasOpenCallbackSent){
  wasOpenCallbackSent=false;
  opts.onClose?.();
 }
}

async function blobToImage(blob){
 const url=URL.createObjectURL(blob);
 activeObjUrls.push(url);
 const img=new Image();
 await new Promise((res,rej)=>{img.onload=res;img.onerror=rej;img.src=url});
 return img;
}

export function initShare(options={}){
 opts={...opts,...options};
 panel=document.getElementById('sharePanel');
 if(!panel)return;
 buildStudioUI();
 if(!panel.dataset.studioBound){
  panel.dataset.studioBound='1';
  panel.addEventListener('close',handleClosed);
 }
 refreshGalleryCount();
}

export async function openShare(photoData){
 if(!panel)panel=document.getElementById('sharePanel');
 if(!panel)return false;
 if(!previewCanvas)buildStudioUI();

 revokeUrls();
 let img=null;
 let meta={};

 if(photoData&&photoData.canvas){
  img=photoData.canvas;
  meta=photoData.meta||{};
 }else if(photoData&&photoData.blob){
  img=await blobToImage(photoData.blob);
  meta=photoData.meta||{};
 }else if(typeof opts.capture==='function'){
  opts.toast?.('正在生成社交大片…',900);
  const blob=await opts.capture();
  if(!blob){opts.toast?.('拍摄失败，请重试',1200);return false}
  img=await blobToImage(blob);
  meta=opts.getMeta?.()||{};
 }else{
  return false;
 }

 const incomingRatio=photoData?.ratio||meta.ratio||'3:4';
 const fallbackPlace=document.getElementById('location')?.textContent||'大丰城区';
 state.meta={
  place:meta.place||fallbackPlace,
  subPlace:meta.subPlace||meta.sub||'',
  siteId:meta.siteId||'',
  timeText:meta.timeText||'14:30',
  seasonName:meta.seasonName||'夏',
  weatherName:meta.weatherName||'晴朗',
  focalMm:meta.focalMm||35,
  aperture:meta.aperture||'f/2.0',
  filterName:meta.filterName||'原片清透',
  mode:meta.mode||'group',
  ratio:incomingRatio,
  jetpack:!!meta.jetpack,
  timestamp:meta.timestamp||Date.now()
 };

 if(!photoData?.fromGallery){
  state.ratio=incomingRatio;
  state.template=RATIO_TO_TEMPLATE[incomingRatio]||'xhs';
  state.sticker='none';
  state.qrStamp=QR_DEFAULT_ON.has(state.template);
  state.qrUserTouched=false;
  const q=pickQuote(state.meta,false);
  state.caption=q.zh;
  state.captionEn=q.en;
  savedCurrentId=null;
 }

 sourceImg=img;
 setActiveView('editor');
 syncControlStates();
 updatePreview();
 refreshGalleryCount();

 studioOpen=true;
 if(!panel.open){
  panel.showModal();
  wasOpenCallbackSent=true;
  opts.onOpen?.();
 }
 return true;
}

export function closeShare(){
 if(!panel)return false;
 if(panel.open)panel.close();
 else handleClosed();
 return true;
}

export const shareOpen=()=>!!(studioOpen&&panel?.open);
