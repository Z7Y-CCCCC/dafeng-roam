// Original material studies: small brick courses at the entry, zinc seams on
// the blue roof, vibrant curated bookshelves, cultural exhibition panels,
// coastal book cafe signage, and self-service kiosk UI. No photos are embedded.
import {T,mats,material,canvas,grain,seeded,atlas,nightPaint,F} from './siteKit.js';

function rrect(g,x,y,w,h,r){
 const k=Math.min(r,w*.5,h*.5);
 g.beginPath();
 g.moveTo(x+k,y);
 g.arcTo(x+w,y,x+w,y+h,k);
 g.arcTo(x+w,y+h,x,y+h,k);
 g.arcTo(x,y+h,x,y,k);
 g.arcTo(x,y,x+w,y,k);
 g.closePath();
}

export function eastPaint(){
 if(mats.eastAshlar)return;
 const r=seeded(378009);
 const swatch=(g,x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};
 material('eastFlamed',canvas(512,512,(g,w,h)=>{
  swatch(g,0,0,w,h,'#d1d1ca');
  for(let i=0;i<24600;i++){
   const u=r(),s=.4+r()*1.87;
   swatch(g,r()*w,r()*h,s*1.1,s,u<.34?'#544f485c':u<.63?'#9a908240':'#ffffff83')
  }
  grain(g,w,h,20,r)
 }));
 // Reflect the same generated city and actual sky as the street glazing.
 // The doorway remains transparent and is never part of this mesh.
 nightPaint(material('eastPane',mats.glass.map,{transparent:true,opacity:.476,depthWrite:false,side:T.DoubleSide,shadow:false}),.21,true);
 material('eastAshlar',canvas(768,512,(g,w,h)=>{
  swatch(g,0,0,w,h,'#676a69');
  for(let j=0;j<48;j++)for(let i=-1;i<16;i++){
   const x=(i+(j%2)*.5)*48,y=j*h/48;
   const b=155+(r()-.5)*22;
   swatch(g,x+.51,y+.5,46.82,h/48-1.08,'rgb('+b+','+(b+2)+','+(b+3)+')');
   swatch(g,x+.6,y+.54,46,.72,'#e5e5d846');swatch(g,x+1,y+h/48-1.53,46,.74,'#15233145');
  }
  grain(g,w,h,16,r)
 }),{side:T.DoubleSide});
 material('eastMetal',canvas(512,512,(g,w,h)=>{
  for(let i=0;i<8;i++){
   const x=i*64;let v=g.createLinearGradient(x,0,x+64,0);
   v.addColorStop(0,'#1c2836');v.addColorStop(.054,'#6d7f91');v.addColorStop(.099,'#526373');v.addColorStop(1,'#394958');
   swatch(g,x,0,64,h,v);for(let j=0;j<4;j++)swatch(g,x+2,126*j,2,3,'#9daab4');
  }grain(g,w,h,10,r)
 }),{side:T.DoubleSide});

 // Rich multi-row full bookshelf textures: literary cream, navy classics,
 // crimson history volumes, teal encyclopedias, ochre monographs & warm oak shelves.
 const cols=[
  '#f4ecdc','#e9dec7','#dfd3ba', // literary cream & linen
  '#233f63','#2d567c','#3d6e8f', // navy & coastal blue classics
  '#a13332','#b8483c','#7d2f3c', // crimson & burgundy history volumes
  '#236b69','#36837c','#4d7a64', // teal & sage encyclopedias
  '#c98b32','#ca6a44','#d8a955', // ochre, terracotta & mustard art books
  '#4e596e','#6e5166','#5c6d56'  // slate, plum & botanical volumes
 ];
 const lightSet=new Set(['#f4ecdc','#e9dec7','#dfd3ba','#d8a955']);
 const labels=[
  '大丰志','水浒传','海盐','湿地','范公堤','诗选','宋词','通史','地理',
  '辞典','散文','风物','建筑','图鉴','江苏','江海','自然','绘本','哲学','美学'
 ];
 const m=atlas('eastStacks',[2,3,768,358],[0,1,2,3,4,5],(g,w,h,i)=>{
  const b=(...p)=>swatch(g,...p);
  // Warm walnut-oak inner recess instead of dull muddy brown
  b(0,0,w,h,'#5a4230');
  for(let j=0;j<3;j++){
   const y=119*j;
   // Subtle warm oak back-panel wood strips
   const bgGrad=g.createLinearGradient(0,y,0,y+112);
   bgGrad.addColorStop(0,'#463325');
   bgGrad.addColorStop(.45,'#6a4f3b');
   bgGrad.addColorStop(1,'#533d2d');
   b(0,y,w,113,bgGrad);

   let x=6;
   while(x<w-14){
    // Occasional horizontal stack of art monographs for visual rhythm
    if(r()<.048&&x<w-92){
     const sw=52+~~(r()*24);
     let sy=y+112;
     for(let st=0;st<3;st++){
      const sh=12+~~(r()*5);
      sy-=sh;
      const sc=cols[(~~(r()*cols.length)+i+st)%cols.length];
      b(x,sy,sw,sh-1,sc);
      b(x+2,sy+2,sw-4,2,'#ffffff38');
      b(x+6,sy+sh*.45,sw-12,1.6,lightSet.has(sc)?'#444a52':'#f6e5c3');
     }
     x+=sw+5;
     continue;
    }
    const f=r(),n=9+~~(r()*16),H=74+~~(r()*34),t=y+112-H;
    const c=cols[(~~(r()*cols.length)+i*3+j)%cols.length];
    const isLight=lightSet.has(c);
    // Book spine body with rounded shading
    b(x,t,n,H,c);
    b(x,t,2.2,H,'#1a14124a');
    b(x+2.2,t+1,1.6,H-2,'#fff9e860');
    b(x+n-1.5,t,1.5,H,'#1410103a');
    // Embossed gold / ink spine bands
    const bandCol=isLight?'#9c7a48':'#f3d59c';
    b(x+2,t+5,n-4,1.8,bandCol);
    if(f>.42)b(x+2,t+9,n-4,1.2,bandCol);
    // Crisp white library call-number label near bottom
    if(f>.12){
     b(x+2,y+93,n-4,13,'#f8f4e8');
     b(x+3,y+97,n-6,1.6,'#2d3a4b');
     b(x+3,y+101,n-7,1.4,'#5a6875');
    }
    // Vertical spine lettering
    const word=labels[~~(r()*labels.length)];
    g.fillStyle=isLight?'#2b3340':'#fff6e3';
    g.font='600 '+Math.min(13,Math.max(8,n-4))+'px '+F;
    const maxChars=Math.min(word.length,Math.floor((H-34)/14));
    for(let k=0;k<maxChars;k++)g.fillText(word[k],x+n*.52,t+20+14*k,n-3);

    // Tightly packed shelves with rare small breathing gap
    x+=n+(r()<.038?8+r()*14:.8);
   }
   // Soft top-of-bay cast shadow & warm honey-oak shelf edge
   const shd=g.createLinearGradient(0,y,0,y+112);
   shd.addColorStop(0,'#1b120b70');
   shd.addColorStop(.22,'#1b120b00');
   shd.addColorStop(.90,'#00000000');
   shd.addColorStop(1,'#00000022');
   b(0,y,w,113,shd);
   b(0,y+112,w,8,'#cfa374');
   b(0,y+112,w,2.1,'#f1d4a7');
   b(0,y+118,w,1.8,'#8e6540');
  }
  grain(g,w,h,8,r)
 });
 nightPaint(m,.22);

 const topics=['报刊阅览','亲子少儿','书画展厅','视障阅览','自然科学','社会科学','综合阅览','自习室','电子阅览','地方文献','音乐欣赏','多功能报告厅'];
 nightPaint(atlas('eastTopics',[3,4,400,104],topics,(g,w,h,t,i)=>{
  swatch(g,0,0,w,h,['#2c5d5a','#2b5472','#6d5242'][Math.floor(i/4)]);
  swatch(g,9,12,3.5,h-24,'#f0cb83');
  g.fillStyle='#fffaf0';g.font='600 46px '+F;g.fillText(t,226,54,307);
  g.font='bold 31px Arial';g.fillStyle='#f8d694';g.fillText((Math.floor(i/4)+1)+'F',43,55,55)
 }),.76);

 // Upgraded crisp illustrated open-book & notebook spreads
 nightPaint(atlas('eastPages',[2,2,260,184],[0,1,2,3],(g,w,h,_,i)=>{
  swatch(g,0,0,w,h,'#dfd6c3');
  for(let x of [2,132]){
   swatch(g,x,3,126,178,'#fbf6e8');
   swatch(g,x+9,15,64,4,'#2f5066');
   swatch(g,x+9,23,40,1.5,'#b98a52');
   for(let y=33;y<=164;y+=6.5)swatch(g,x+9,y,74+r()*36,1.6,'#8d877a')
  }
  if(i%2===0){
   // Coastal landscape / architectural plate
   swatch(g,139,30,106,74,'#c4dae1');
   swatch(g,139,74,106,30,'#6d8b6b');
   swatch(g,152,58,34,16,'#e9e2d2');
   swatch(g,142,110,82,2,'#5d6973');
  }else{
   // Red silk bookmark ribbon & marginal notes
   swatch(g,129,3,3.5,148,'#b33b33');
   swatch(g,142,32,96,42,'#eef3f4');
   swatch(g,148,40,84,2,'#3c6e78');
   swatch(g,148,48,68,2,'#6e8c91');
  }
  swatch(g,128,2,3,180,'#baa891');
  grain(g,w,h,9,r)
 }),.22);

 material('eastBrick',canvas(512,512,(g,w,h)=>{
  swatch(g,0,0,w,h,'#958374');
  for(let j=0;j<36;j++)for(let i=0;i<18;i++){
   let n=219+(r()-.47)*14;
   swatch(g,i*w/18+.6,j*h/36+.68,w/18-1.1,h/36-1.2,'rgb('+n+','+(n-7)+','+(n-12)+')')
  }grain(g,w,h,14,r)
 }));
}

// Curated architectural interior & exhibition textures for 大丰图书馆
export function eastLibraryPaint(){
 if(mats.eastExhibitBoards)return;
 const r=seeded(812947);
 const swatch=(g,x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};

 // 1. Sunlit honey-oak timber grain for Book Mountain, acoustic ceiling louvers & cafe bar
 const oak=material('eastOak',canvas(512,512,(g,w,h)=>{
  const tones=['#d9b384','#cfa474','#d4ac7c','#c99d6c','#deb98b'];
  for(let j=0;j<10;j++){
   const y=j*(h/10),ph=h/10;
   swatch(g,0,y,w,ph,tones[j%tones.length]);
   swatch(g,0,y,w,1.6,'#9b724a88');
   swatch(g,0,y+1.6,w,1.2,'#f6dfba70');
   for(let k=0;k<42;k++){
    const fy=y+3+r()*(ph-6),fx=r()*w;
    g.strokeStyle=r()>.45?'#f7e2be45':'#8b613c32';
    g.lineWidth=.8+r()*1.2;
    g.beginPath();g.moveTo(fx,fy);
    g.quadraticCurveTo(fx+70,fy+(r()-.5)*4,fx+180+r()*140,fy+(r()-.5)*3);
    g.stroke();
   }
  }
  grain(g,w,h,9,r);
 }),{side:T.DoubleSide});
 nightPaint(oak,.14);

 // 2. Cultural Exhibition Panels + 「海风书咖」 Menu Board (2x2 high-res atlas)
 const exhibit=atlas('eastExhibitBoards',[2,2,768,512],[0,1,2,3],(g,w,h,idx)=>{
  g.textAlign='left';g.textBaseline='alphabetic';
  if(idx===0){
   // 《大丰县志 · 范公堤与围海造田》
   swatch(g,0,0,w,h,'#fbf9f4');
   swatch(g,0,0,w,116,'#1f3a4d');
   swatch(g,0,116,w,4,'#c99c58');
   g.fillStyle='#e8c98a';g.font='600 20px Arial';
   g.fillText('DAFENG CHRONICLE · SPECIAL EXHIBITION 01',44,44);
   g.fillStyle='#ffffff';g.font='700 36px '+F;
   g.fillText('《大丰县志 · 范公堤与围海造田》',40,92);

   // Left editorial column
   g.fillStyle='#1d1d1f';g.font='600 23px '+F;
   g.fillText('千里捍海堰 · 百年沧桑史',44,168);
   g.fillStyle='#52565c';g.font='400 18px '+F;
   const lines=[
    '北宋天圣二年（1024），范仲淹督筑捍海堰，',
    '绵延苏北沿海，挡狂澜、护盐灶，肇始大丰文脉。',
    '1919 年张謇创办大丰盐垦公司，兴修水利，',
    '化昔日荒滩为良田沃野，成就今日江海名城。'
   ];
   lines.forEach((ln,i)=>g.fillText(ln,44,208+i*32));

   // Milestone pills
   const ms=[['1024','宋筑范公堤'],['1919','实业盐垦'],['1951','大丰设县']];
   ms.forEach(([yr,txt],i)=>{
    const bx=44+i*148,by=358;
    rrect(g,bx,by,134,86,10);g.fillStyle='#f3efe6';g.fill();
    g.strokeStyle='#ded6c5';g.lineWidth=1.5;g.stroke();
    g.fillStyle='#1f3a4d';g.font='700 26px Arial';g.fillText(yr,bx+16,by+38);
    g.fillStyle='#5b5f66';g.font='500 16px '+F;g.fillText(txt,bx+16,by+66);
   });

   // Right stylized coastal dike map plate
   rrect(g,504,148,224,296,12);g.fillStyle='#eaf2f5';g.fill();
   g.strokeStyle='#cbd9df';g.lineWidth=1.5;g.stroke();
   // Sea gradient & dike curve
   g.fillStyle='#b8d6e2';g.fillRect(622,162,92,268);
   g.strokeStyle='#c99c58';g.lineWidth=5;
   g.beginPath();g.moveTo(602,168);g.bezierCurveTo(618,240,590,320,612,422);g.stroke();
   g.strokeStyle='#396b85';g.lineWidth=2;
   for(let wy=192;wy<410;wy+=34){
    g.beginPath();g.moveTo(638,wy);g.quadraticCurveTo(662,wy-7,688,wy);g.stroke();
   }
   g.fillStyle='#1f3a4d';g.font='600 17px '+F;g.fillText('范公堤古岸线',518,426);
   g.fillStyle='#86868b';g.font='500 14px '+F;g.fillText('1F 特藏展区 · 走近展柜可翻阅全卷',44,480);
  }else if(idx===1){
   // 《施耐庵与水浒文化特藏》
   swatch(g,0,0,w,h,'#fcfaf5');
   swatch(g,0,0,w,116,'#6e2427');
   swatch(g,0,116,w,4,'#d8b16a');
   g.fillStyle='#f1d39d';g.font='600 20px Arial';
   g.fillText('WATER MARGIN ARCHIVE · SPECIAL EXHIBITION 02',44,44);
   g.fillStyle='#ffffff';g.font='700 36px '+F;
   g.fillText('《施耐庵与水浒文化特藏》',40,92);

   g.fillStyle='#1d1d1f';g.font='600 23px '+F;
   g.fillText('白驹笔底风云 · 江海苇荡诗情',44,168);
   g.fillStyle='#52565c';g.font='400 18px '+F;
   [
    '元末明初文学巨匠施耐庵曾隐居大丰白驹镇，',
    '采撷里下河水网泽国与沿海盐民风物入书。',
    '今大丰白驹仍存施耐庵纪念馆与施氏宗祠，',
    '一卷水浒，映照出大丰深厚的人文底色。'
   ].forEach((ln,i)=>g.fillText(ln,44,208+i*32));

   // Vermilion collector seal + book motif
   rrect(g,506,148,222,296,12);g.fillStyle='#f5efe2';g.fill();
   g.strokeStyle='#dfd3bd';g.lineWidth=1.5;g.stroke();
   // Thread-bound book plate
   rrect(g,544,178,146,204,4);g.fillStyle='#2a3c55';g.fill();
   swatch(g,556,192,38,118,'#faf4e4');
   g.fillStyle='#1d1d1f';g.font='700 20px KaiTi, STKaiti, serif';
   ['水','浒','传','考'].forEach((ch,ci)=>g.fillText(ch,565,218+ci*24));
   // Stitching holes on right edge
   for(let si=0;si<4;si++){
    swatch(g,674,204+si*46,16,2,'#ece3d0');
   }
   // Red seal stamp
   rrect(g,632,324,42,42,5);g.fillStyle='#a82e2e';g.fill();
   g.fillStyle='#fff7ec';g.font='700 15px KaiTi, serif';
   g.fillText('白驹',637,342);g.fillText('特藏',637,360);
   g.fillStyle='#6e2427';g.font='600 16px '+F;g.fillText('明刻本线装文献展陈',538,424);

   // Bottom highlight strip
   rrect(g,44,358,430,86,10);g.fillStyle='#f6f3ec';g.fill();
   g.strokeStyle='#e3dacb';g.lineWidth=1.5;g.stroke();
   g.fillStyle='#6e2427';g.font='600 18px '+F;g.fillText('馆藏亮点 · 白驹水浒文化考据',62,390);
   g.fillStyle='#5c6066';g.font='400 16px '+F;g.fillText('含白驹施家桥考略、水泊地理与大丰方言词源',62,422);
   g.fillStyle='#86868b';g.font='500 14px '+F;g.fillText('1F 特藏展区 · 走近展柜可互动品读',44,480);
  }else if(idx===2){
   // 《黄海湿地与麋鹿生态志》
   swatch(g,0,0,w,h,'#f8fbfa');
   swatch(g,0,0,w,116,'#1f5954');
   swatch(g,0,116,w,4,'#8ab89d');
   g.fillStyle='#b8dfd2';g.font='600 20px Arial';
   g.fillText('YELLOW SEA WETLAND · ECOLOGICAL GALLERY 03',44,44);
   g.fillStyle='#ffffff';g.font='700 36px '+F;
   g.fillText('《黄海湿地与麋鹿生态志》',40,92);

   g.fillStyle='#1d1d1f';g.font='600 23px '+F;
   g.fillText('世界自然遗产 · 鹿鸣苇海之间',44,168);
   g.fillStyle='#4b5c58';g.font='400 18px '+F;
   [
    '江苏大丰麋鹿国家级自然保护区坐拥广袤滩涂，',
    '1986 年 39 头麋鹿重返故里，如今种群已逾数千头。',
    '这里是东亚—澳大利西亚候鸟迁飞的关键驿站，',
    '潮起潮落间，记录着黄海海岸的生机与诗意。'
   ].forEach((ln,i)=>g.fillText(ln,44,208+i*32));

   // Ecological graphic plate
   rrect(g,506,148,222,296,12);g.fillStyle='#e7f3ef';g.fill();
   g.strokeStyle='#c2dcd4';g.lineWidth=1.5;g.stroke();
   // Sun & tidal marsh layers
   g.fillStyle='#f3cfa0';g.beginPath();g.arc(658,214,26,0,Math.PI*2);g.fill();
   g.fillStyle='#8db9a8';g.fillRect(520,316,194,38);
   g.fillStyle='#3d7768';g.fillRect(520,354,194,48);
   // Minimalist stylized reeds & antlers
   g.strokeStyle='#1f5954';g.lineWidth=3.5;g.lineCap='round';
   g.beginPath();
   g.moveTo(578,340);g.lineTo(578,274);
   g.moveTo(578,296);g.lineTo(558,266);g.moveTo(578,296);g.lineTo(598,266);
   g.moveTo(564,276);g.lineTo(552,252);g.moveTo(592,276);g.lineTo(606,252);
   g.stroke();
   g.fillStyle='#1f5954';g.font='600 16px '+F;g.fillText('黄海湿地 · 麋鹿故乡',538,426);

   rrect(g,44,358,430,86,10);g.fillStyle='#eef6f3';g.fill();
   g.strokeStyle='#cfe3dc';g.lineWidth=1.5;g.stroke();
   g.fillStyle='#1f5954';g.font='600 18px '+F;g.fillText('UNESCO 世界自然遗产名录（2019）',62,390);
   g.fillStyle='#4e635d';g.font='400 16px '+F;g.fillText('滩涂湿地 · 野生麋鹿群 · 丹顶鹤与勺嘴鹬栖息地',62,422);
   g.fillStyle='#7b8d88';g.font='500 14px '+F;g.fillText('1F 特藏展区 · 生态标本与影像文献陈列',44,480);
  }else{
   // 「海风书咖 · Coastal Book Cafe」 Menu Board
   swatch(g,0,0,w,h,'#faf7f2');
   swatch(g,0,0,w,108,'#2c3b3a');
   swatch(g,0,108,w,4,'#d2a266');
   g.fillStyle='#e6c38d';g.font='600 18px Arial';
   g.fillText('COASTAL BOOK CAFE · 1F ATRIUM WINDOW',44,40);
   g.fillStyle='#ffffff';g.font='700 36px '+F;
   g.fillText('海风书咖 · 今日特调菜单',42,86);

   const items=[
    ['海盐拿铁','Sea Salt Latte · 黄海微咸海盐奶盖配意式浓缩','¥26'],
    ['桂花乌龙','Osmanthus Oolong · 冷萃高山乌龙佐金桂清香','¥22'],
    ['冰美式','Iced Americano · 耶加雪菲柑橘风味现萃','¥20'],
    ['黄海海苔吐司','Coastal Seaweed Toast · 现烤酥脆海风轻食','¥18']
   ];
   items.forEach(([nm,sub,pr],i)=>{
    const iy=148+i*78;
    rrect(g,42,iy,684,64,10);g.fillStyle='#ffffff';g.fill();
    g.strokeStyle='#e5dfd4';g.lineWidth=1.5;g.stroke();
    g.fillStyle='#1d1d1f';g.font='600 22px '+F;g.fillText(nm,64,iy+30);
    g.fillStyle='#6e6e73';g.font='400 15px '+F;g.fillText(sub,64,iy+52);
    g.fillStyle='#0066cc';g.font='700 24px Arial';g.fillText(pr,654,iy+40);
   });
   g.fillStyle='#7c6f60';g.font='500 15px '+F;
   g.fillText('阅读伴手冲 · 靠窗静音卡座免费提供电源与茶水   OPEN 08:30 – 21:00',44,484);
  }
  grain(g,w,h,5,r);
 });
 nightPaint(exhibit,.58);

 // 3. Self-Service Book Kiosk Crisp Screen UI (Pure White & Coastal Teal)
 const kioskMat=material('eastKioskUI',canvas(512,640,(g,w,h)=>{
  swatch(g,0,0,w,h,'#f5f7f8');
  swatch(g,0,0,w,116,'#1f6f70');
  g.textAlign='left';g.textBaseline='alphabetic';
  g.fillStyle='#b8ece8';g.font='600 18px Arial';g.fillText('DAFENG LIBRARY · SELF SERVICE',32,42);
  g.fillStyle='#ffffff';g.font='700 36px '+F;g.fillText('自助借还书机',32,88);

  // Status pill
  rrect(g,32,140,w-64,54,27);g.fillStyle='#ffffff';g.fill();
  g.strokeStyle='#dce5e6';g.lineWidth=2;g.stroke();
  g.fillStyle='#24a168';g.beginPath();g.arc(64,167,8,0,Math.PI*2);g.fill();
  g.fillStyle='#1d1d1f';g.font='600 21px '+F;g.fillText('设备在线 · 请将图书平放于感应区',84,174);

  // 2x2 Apple-style white service tiles
  const tiles=[
   ['自助借书','支持读者证 / 扫码','#0066cc'],
   ['一键还书','感应区自动消磁','#1f6f70'],
   ['今日荐书盲盒','大丰馆员精选书单','#b56727'],
   ['借阅查询','续借与电子凭条','#4a5a6a']
  ];
  tiles.forEach(([t,sub,acc],i)=>{
   const cx=32+(i%2)*230,cy=218+Math.floor(i/2)*162;
   rrect(g,cx,cy,216,144,16);g.fillStyle='#ffffff';g.fill();
   g.strokeStyle='#e0e4e6';g.lineWidth=2;g.stroke();
   swatch(g,cx+18,cy+22,42,6,acc);
   g.fillStyle='#1d1d1f';g.font='700 25px '+F;g.fillText(t,cx+18,cy+72);
   g.fillStyle='#6e6e73';g.font='400 16px '+F;g.fillText(sub,cx+18,cy+106);
  });

  // Footer CTA bar
  rrect(g,32,554,w-64,56,28);g.fillStyle='#0066cc';g.fill();
  g.textAlign='center';g.fillStyle='#ffffff';g.font='600 22px '+F;
  g.fillText('靠近终端按 E 体验今日荐书盲盒',w/2,590);
 }),{shadow:false});
 nightPaint(kioskMat,.88);

 // 4. Illuminated Outdoor Library Floor-Guide Directory Stand
 const dirMat=material('eastLibDir',canvas(512,768,(g,w,h)=>{
  swatch(g,0,0,w,h,'#ffffff');
  swatch(g,0,0,w,144,'#1d2c3a');
  swatch(g,0,144,w,5,'#c99c58');
  g.textAlign='left';g.textBaseline='alphabetic';
  g.fillStyle='#d8bc82';g.font='600 18px Arial';g.fillText('DAFENG PUBLIC LIBRARY · DIRECTORY',34,48);
  g.fillStyle='#ffffff';g.font='700 42px '+F;g.fillText('大丰图书馆导览',34,104);

  const floors=[
   ['3F','天窗观湖阅览廊 · 电子文献 · 讲堂','全景窗景吧台 / 休闲沙发 / 数字档案','#2d5d7b'],
   ['2F','全景阅览画廊 · 典藏书林 · 自习区','双面彩脊书架 / 经典银行灯静音自习桌','#266b67'],
   ['1F','大丰书山中庭 · 特藏展 · 海风书咖','地方志与水浒展柜 / 自助借还书机 / 咖啡角','#8d5c34']
  ];
  floors.forEach(([fl,t,sub,col],i)=>{
   const fy=182+i*166;
   rrect(g,30,fy,w-60,144,14);g.fillStyle='#f5f5f7';g.fill();
   g.strokeStyle='#e0e0e0';g.lineWidth=1.5;g.stroke();
   rrect(g,48,fy+24,72,44,10);g.fillStyle=col;g.fill();
   g.fillStyle='#ffffff';g.font='700 26px Arial';g.fillText(fl,66,fy+55);
   g.fillStyle='#1d1d1f';g.font='700 22px '+F;g.fillText(t,48,fy+98);
   g.fillStyle='#6e6e73';g.font='400 17px '+F;g.fillText(sub,48,fy+126);
  });

  swatch(g,30,688,w-60,1.5,'#e0e0e0');
  g.fillStyle='#1d1d1f';g.font='600 18px '+F;g.fillText('开放时间：08:30 – 21:00（免费入馆）',34,722);
  g.fillStyle='#6e6e73';g.font='400 15px '+F;g.fillText('环湖南路 6 号 · 毗邻大丰博物馆与卯酉书局',34,748);
 }),{shadow:false});
 nightPaint(dirMat,.76);

 // 5. Archival Scroll & Rare Book Art inside Museum Glass Vitrines (3x1 atlas)
 const scrollMat=atlas('eastScrollArt',[3,1,512,320],[0,1,2],(g,w,h,idx)=>{
  g.textAlign='left';g.textBaseline='alphabetic';
  if(idx===0){
   // 范公堤海防舆图古卷
   swatch(g,0,0,w,h,'#efe4cb');
   swatch(g,0,0,26,h,'#8d6c45');swatch(g,w-26,0,26,h,'#8d6c45');
   swatch(g,36,20,w-72,h-40,'#f7efd9');
   g.strokeStyle='#9c7d56';g.lineWidth=2;g.strokeRect(42,26,w-84,h-52);
   // Coastal blue wash & dike ink curve
   g.fillStyle='#bfd5d9';g.fillRect(290,34,174,252);
   g.strokeStyle='#5a4530';g.lineWidth=4;
   g.beginPath();g.moveTo(286,38);g.bezierCurveTo(306,120,268,200,294,282);g.stroke();
   g.fillStyle='#342a21';g.font='700 28px KaiTi, STKaiti, serif';
   g.fillText('范公堤海防舆图',64,86);
   g.font='400 18px KaiTi, STKaiti, serif';g.fillStyle='#5c4d3c';
   g.fillText('天圣二年范仲淹筑堤捍海',64,132);
   g.fillText('东临黄海 · 西护灶田',64,166);
   g.fillText('大丰县志特藏影印卷',64,200);
   rrect(g,64,224,42,42,4);g.fillStyle='#a8302c';g.fill();
   g.fillStyle='#fff6ea';g.font='700 15px KaiTi, serif';g.fillText('大丰',69,242);g.fillText('珍藏',69,260);
  }else if(idx===1){
   // 水浒传明清刻本对开页
   swatch(g,0,0,w,h,'#ede2c8');
   swatch(g,18,16,226,288,'#f8f0dc');swatch(g,268,16,226,288,'#f8f0dc');
   swatch(g,244,16,24,288,'#cbb997');
   g.strokeStyle='#8e322e';g.lineWidth=2;
   g.strokeRect(28,26,206,268);g.strokeRect(278,26,206,268);
   // Vertical column grid lines
   g.strokeStyle='#c9b396';g.lineWidth=1;
   for(let x=56;x<224;x+=28){g.beginPath();g.moveTo(x,26);g.lineTo(x,294);g.stroke()}
   for(let x=306;x<474;x+=28){g.beginPath();g.moveTo(x,26);g.lineTo(x,294);g.stroke()}
   g.fillStyle='#2b241f';g.font='700 22px KaiTi, STKaiti, serif';
   ['水','浒','传','白','驹','手','稿','考'].forEach((ch,i)=>g.fillText(ch,204-Math.floor(i/4)*32,64+(i%4)*54));
   ['施','耐','庵','江','海','遗','韵','志'].forEach((ch,i)=>g.fillText(ch,454-Math.floor(i/4)*32,64+(i%4)*54));
   rrect(g,44,234,36,36,4);g.fillStyle='#a8302c';g.fill();
  }else{
   // 黄海湿地麋鹿生态图谱
   swatch(g,0,0,w,h,'#f5f7f3');
   g.strokeStyle='#577e71';g.lineWidth=2.5;g.strokeRect(22,20,w-44,h-40);
   swatch(g,42,40,220,240,'#e1efea');
   g.fillStyle='#72a392';g.fillRect(42,188,220,92);
   g.fillStyle='#f1ca95';g.beginPath();g.arc(216,96,24,0,Math.PI*2);g.fill();
   g.strokeStyle='#1f5248';g.lineWidth=3.5;
   g.beginPath();g.moveTo(126,214);g.lineTo(126,142);g.moveTo(126,166);g.lineTo(104,132);g.moveTo(126,166);g.lineTo(148,132);g.stroke();
   g.fillStyle='#1f5248';g.font='700 26px '+F;g.fillText('黄海湿地生态志',286,96);
   g.fillStyle='#4e6660';g.font='400 17px '+F;
   g.fillText('大丰麋鹿自然保护区',286,140);
   g.fillText('潮间带湿地与候鸟图谱',286,174);
   g.fillText('世界自然遗产档案卷',286,208);
  }
  grain(g,w,h,6,r);
 });
 nightPaint(scrollMat,.48);
}

// Kept separate so a first visit to the residential gate does not create
// any of the public reading-house textures.
export function eastCivicPaint(){
 eastLibraryPaint();
 if(mats.eastFlute)return;
 const r=seeded(60211);
 // Grey stone on the bookstore and pale ceramic rainscreen on the museum.
 material('eastFlute',canvas(512,512,(g,w,h)=>{
  g.fillStyle='#817d78';g.fillRect(0,0,w,h);
  for(let j=0;j<5;j++)for(let i=0;i<4;i++){
   let b=217+(r()-.48)*12,x=i*128,y=j*h/5;
   g.fillStyle='rgb('+b+','+(b-2)+','+(b-5)+')';g.fillRect(x+1,y+1,126.9,h/5-1.3);
   g.fillStyle='#fff6';g.fillRect(x+1,y+1,126.9,1.1);
   g.fillStyle='#20272b21';g.fillRect(x+.7,y+.8,1.05,h/5-.7)
  }
  grain(g,w,h,16,r)
 }),{side:T.DoubleSide});
 // Woven, tied-back curtains behind the photographed glass wall.
 material('eastVoile',canvas(320,512,(g,w,h)=>{
  for(let x=0;x<w;x++){
   const b=200+Math.sin(x*.305)*21+Math.cos(x*.079)*9+Math.sin(x*.887)*6;
   g.fillStyle='rgb('+b+','+(b+4)+','+(b+2)+')';g.fillRect(x,0,1,h)
  }
  const a=g.createLinearGradient(0,0,0,h);a.addColorStop(0,'#17282e77');a.addColorStop(.105,'#525b621f');
  a.addColorStop(.77,'#44434011');a.addColorStop(1,'#22354361');g.fillStyle=a;g.fillRect(0,0,w,h);
  grain(g,w,h,10,r)
 }),{side:T.DoubleSide,transparent:true,opacity:.7,depthWrite:false,shadow:false});
 // Translucent-looking roof glazing, each UV repeat corresponds to one
 // modular roof light. It is not a window into an invented exhibition.
 nightPaint(material('eastLantern',canvas(256,256,(g,w,h)=>{
  const a=g.createLinearGradient(0,0,0,h);
  for(let [t,c]of [[0,'#678791'],[.13,'#a4c1c5'],[.53,'#c3d5d5'],[1,'#7f9ca9']])a.addColorStop(t,c);
  g.fillStyle=a;g.fillRect(0,0,w,h);
  for(let x of [0,127,253]){g.fillStyle='#354552';g.fillRect(x,0,3,h);g.fillStyle='#e3edeb';g.fillRect(x+3,0,1,h)}
  for(let y of [0,128,254]){g.fillStyle='#4f646e';g.fillRect(0,y,w,3)}
  grain(g,w,h,8,r)
 }),{side:T.DoubleSide}),.28);
 nightPaint(material('eastExhibit',canvas(384,512,(g,w,h)=>{
  const a=g.createLinearGradient(0,0,0,h);
  for(let [t,c]of [[0,'#6f889e'],[.2,'#8a9fb4'],[.44,'#7393a8'],[.69,'#688998'],[.84,'#5e747e'],[1,'#394d51']])a.addColorStop(t,c);
  g.fillStyle=a;g.fillRect(0,0,w,h);
  for(let j=0;j<6;j++){
   g.fillStyle=j%2?'#d3ebe712':'#2d3d4519';g.fillRect(j*w/6,0,w/6,h);
   g.fillStyle='#14263542';g.fillRect(j*w/6,0,2.5,h)
  }
  for(let y of [6,107,114,252,369,487]){g.fillStyle='#1e35444a';g.fillRect(0,y,w,3.4)}
  grain(g,w,h,6,r)
 }),{side:T.DoubleSide,shadow:false}),.285,true)
}
