'use strict';
// Run the standalone page offline in Chromium; exercise the same buttons
// and keys as the player. Screenshots are optional and never committed.
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');
const {pathToFileURL}=require('node:url');
const {chromium}=require('playwright');
const file=path.resolve(process.env.GAME_FILE || path.join(__dirname,'../dist/index.html'));
const out=process.env.SHOTS;
const errors=[],requests=[];
async function run(){
  if(out)fs.mkdirSync(out,{recursive:true});
  const browser=await chromium.launch({args:process.platform==='win32'?
    ['--enable-gpu','--use-angle=d3d11','--use-gl=angle']:['--enable-unsafe-swiftshader']});
  try {
    const page=await browser.newPage({offline:true,viewport:{width:1360,height:768}});
    page.setDefaultTimeout(15000);
    page.on('pageerror',e=>{errors.push(e.message);console.error(e.message)});
    page.on('request',r=>{if(/^https?:/.test(r.url()))requests.push(r.url())});
    page.on('console',m=>{if(m.type()==='error'&&!/X3557/.test(m.text())){errors.push(m.text().slice(0,350));console.error(errors.at(-1))}});
    const key=k=>page.keyboard.press(k), click=s=>page.locator(s).click();
    const state=()=>page.evaluate(()=>JSON.parse(window.render_game_to_text()));
    const shot=async name=>{
      if(!out)return;
      await page.waitForTimeout(360);
      await page.screenshot({path:path.join(out,name+'.jpg'),quality:91});
    };
    await page.goto(pathToFileURL(file).href+'?inspect=1',{timeout:125000});
    await page.waitForFunction(()=>window.lab?.sim.ready&&!document.querySelector('#loading')||
      document.querySelector('#loadMsg')?.textContent.includes('失败'),null,{timeout:240000});
    assert.deepEqual(errors,[]);assert.equal((await state()).mode,'first-person');
    await shot('00-spawn');
    await key('b');
    assert.equal((await state()).mode,'rooms');
    await shot('01-rooms');
    const ids=await page.evaluate(()=>{
      const result=[];
      for(const grade of [1,2,3,0]){
        document.querySelector('#gradeTabs [data-grade="'+grade+'"]').click();
        const list=[...document.querySelectorAll('#roomRows [data-room]')].map(el=>el.dataset.room);
        for(const id of list){
          const el=document.querySelector('#roomRows [data-room="'+id+'"]');
          if(!el)throw Error('Missing '+id);
          el.click();
          const s=JSON.parse(render_game_to_text());
          if(s.room?.id!==id || s.player.blocked)throw Error('Bad room entry '+id);
          result.push(id);
          document.querySelector('#roomsBtn').click();
        }
      }
      return result;
    });
    assert.equal(new Set(ids).size,105);
    const marks=['room-1-5','room-2-7','room-3-7'];
    assert.deepEqual(await page.locator('#oldClasses [data-room]').evaluateAll(a=>a.map(b=>b.dataset.room)),marks);
    console.log('105 rooms: every directory entry leads to a distinct, unobstructed classroom.');
    for(const [i,id] of marks.entries()){
      if(i)await key('b');
      await click('#oldClasses [data-room="'+id+'"]');
      const origin=await state();assert.equal(origin.room.id,id);assert.ok(origin.room.readable);
      await key('q');const seat=await state();assert.ok(seat.room.seated);
      assert.ok(seat.camera[1]<origin.camera[1]-.2);
      await shot('class-'+(i+1));
      await key('e');
      const front=await state();assert.equal(front.mode,'keepsake');
      assert.deepEqual(front.paper,{item:i+1,side:0});
      const paper=page.locator('#paperView');
      const text=await paper.innerText();
      assert.match(text,/强化班/);assert.doesNotMatch(text,/(?:19|20)\d{2}|姓名/);
      assert.ok(text.includes(['高一（5）班','高二（7）班','高三（7）班'][i]));
      if(i===1)assert.deepEqual(await paper.locator('.gradeStamp span').allTextContents(),['A','A','A','A']);
      await shot('paper-'+(i+1)+'a');
      if(i===1)await key('ArrowRight');else await click('#flipPaper');
      assert.equal((await state()).paper.side,1);
      const back=await paper.innerText();assert.doesNotMatch(back,/(?:19|20)\d{2}|姓名/);
      assert.ok(back.includes(['开学第一天','春日留念','欢迎回来'][i]));
      await shot('paper-'+(i+1)+'b');
      await key(i===0?'e':'Escape');assert.ok((await state()).room.seated);
      await key('q');const end=await state();assert.ok(!end.room.seated);
      assert.ok(Math.hypot(end.camera[0]-origin.camera[0],end.camera[2]-origin.camera[2])<.03);
    }
    console.log('3 classroom objects: sit, read, turn, return and stand.');
    await key('r');await key('x');assert.ok((await state()).transit.picker);
    const pose=()=>page.evaluate(()=>[lab.p.x,lab.p.z,lab.p.h,lab.p.yaw,lab.p.pitch]);
    const before=await pose();
    await key('3');assert.deepEqual(await pose(),before);
    await key('2');const result=await state();assert.deepEqual(await pose(),before);
    assert.equal(result.transit.pickup?.mode,2);assert.equal(result.transit.parked.length,1);
    assert.equal(result.transit.parked[0].canBoard,false);
    await key('e');assert.equal((await state()).transit.parked.length,1);
    await key('n');assert.equal((await state()).transit.pickup,null);
    await key('x');await key('1');assert.equal((await state()).transit.pickup?.mode,1);
    assert.equal((await state()).transit.parked.length,2);
    await key('m');assert.equal((await state()).mode,'city-map');await shot('city-map');await key('Escape');
    await key('i');
    await page.waitForFunction(()=>JSON.parse(render_game_to_text()).mode==='third-person');
    await key('i');
    await page.waitForFunction(()=>JSON.parse(render_game_to_text()).mode==='first-person');
    await key('BracketRight');await key('BracketLeft');
    assert.deepEqual(errors,[]);assert.deepEqual(requests,[]);
    console.log('Curb pickup, map and view controls OK. No runtime errors or external requests.');
  } finally { await browser.close(); }
}
run().catch(e=>{console.error(e);process.exitCode=1});
