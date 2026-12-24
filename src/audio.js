// Everything is generated locally. The listener gets one output, with a
// short two-tap reflection path and a separate outdoor wildlife bus.
import {
 bgmSequencer,
 setMusicTrack as seqSetMusicTrack,
 nextMusicTrack as seqNextMusicTrack,
 prevMusicTrack as seqPrevMusicTrack,
 setMusicVolume as seqSetMusicVolume,
 getMusicVolume as seqGetMusicVolume,
 setMusicAutoCycle as seqSetMusicAutoCycle,
 addLocalMusicFiles as seqAddLocalMusicFiles,
 musicTrackState as seqMusicTrackState,
} from './bgmSequencer.js';
let ac,master,wind,breeze,noiseBuf,grain,fauna,nextBird=0,on=false,echoWet;
let season=1,weather='clear',gainValue=.72,stepIndex=0,lastStep=-1,lastLatch=-1,steps=0,birds=0,insects=0,doors=0;
let foot='idle',lastAir='',climate='quiet',lastNight=false;
let musicKey='',musicChanged=-1;
let _indoorMusicDuck=1,_fishingMusicDuck=1,_appliedMusicDuck=1;
function _syncMusicDuck(force=false){
 const target=Math.min(_indoorMusicDuck,_fishingMusicDuck);
 if(!force&&Math.abs(target-_appliedMusicDuck)<.001)return;
 _appliedMusicDuck=target;
 bgmSequencer.setExtraDuck(target);
}
export function setMusicTrack(track){
 musicKey='';musicChanged=-1;
 return seqSetMusicTrack(track);
}
export function nextMusicTrack(){
 musicKey='';musicChanged=-1;
 return seqNextMusicTrack();
}
export function prevMusicTrack(){
 musicKey='';musicChanged=-1;
 return seqPrevMusicTrack();
}
export function setMusicVolume(v){return seqSetMusicVolume(v)}
export function getMusicVolume(){return seqGetMusicVolume()}
export function setMusicAutoCycle(flag){return seqSetMusicAutoCycle(flag)}
export function addLocalMusicFiles(fileList){
 musicKey='';musicChanged=-1;
 return seqAddLocalMusicFiles(fileList);
}
export function musicTrackState(){return seqMusicTrackState()}
function begin(){
 ac=new (window.AudioContext||window.webkitAudioContext)();
 master=ac.createGain();master.gain.value=0;master.connect(ac.destination);
 fauna=ac.createGain();fauna.gain.value=0;fauna.connect(master);
 bgmSequencer.setMasterVolume(gainValue);
 bgmSequencer.attach(ac,master);
 const n=ac.sampleRate*5,buf=ac.createBuffer(1,n,ac.sampleRate),a=buf.getChannelData(0);
 grain=ac.createBuffer(1,n,ac.sampleRate);const white=grain.getChannelData(0);
 for(let i=0,v=0;i<n;i++){
  const w=Math.random()-.5;white[i]=w*2;v=(v+w*.064)*.989;a[i]=v
 }
 // Crossfade the wrap on the low-frequency source to avoid a loop click.
 const edge=Math.ceil(ac.sampleRate*.046),seam=a[n-1]-a[0];
 for(let i=0;i<edge;i++)a[i]+=seam*.5*(1+Math.cos(Math.PI*i/edge));
 noiseBuf=buf;wind=ac.createBufferSource();wind.buffer=buf;wind.loop=true;
 const f=ac.createBiquadFilter();f.type='lowpass';f.frequency.value=990;
 breeze=ac.createGain();breeze.gain.value=.03;wind.connect(f);f.connect(breeze);breeze.connect(master);wind.start();
 echoWet=ac.createGain();echoWet.gain.value=.27;
 for(let [d,m,p]of [[.057,.72,-.29],[.122,.39,.36]]){
  const delay=ac.createDelay(.31),filter=ac.createBiquadFilter(),g=ac.createGain(),pan=ac.createStereoPanner();
  delay.delayTime.value=d;filter.frequency.value=2760;filter.type='lowpass';g.gain.value=m;pan.pan.value=p;
  echoWet.connect(delay);delay.connect(filter);filter.connect(g);g.connect(pan);pan.connect(master)
 }
}
export function setSoundSeason(i){
 season=i;lastChanged=-1;lastAir='';nextBird=0
}
// Weather is a desktop-only atmosphere control. It changes the acoustic mix,
// not navigation or authored geometry, so a saved walk remains deterministic.
export function setSoundWeather(value){
 weather=['clear','overcast','rain','mist','snow'].includes(value)?value:'clear';
 lastChanged=-1;lastAir='';musicChanged=-1
}
export function setVolume(v){
 gainValue=Math.max(0,Math.min(1,v));
 bgmSequencer.setMasterVolume(gainValue);
 if(ac&&on)master.gain.setTargetAtTime(gainValue,ac.currentTime,.032)
}
export function getVolume(){return gainValue}
export function soundEnabled(){return on}
export function playShutterSound(){
 if(!on||document.hidden)return;
 try{
  if(!ac)begin();
  if(ac.state==='suspended')ac.resume().catch(()=>{});
  const t=ac.currentTime;
  // First curtain release & SLR mirror slap
  noiseHit(t,3400,1.35,.22,.022,0,.04,true,.002);
  noiseHit(t+.002,1150,1.1,.18,.028,-.04,.02,false,.002);
  spatialNote(t,245,.028,.055,0,.38,0);
  // Second curtain snap & mirror return
  const t2=t+.054;
  noiseHit(t2,5100,1.7,.17,.026,.04,.05,true,.0018);
  noiseHit(t2+.003,1850,1.25,.12,.032,.02,.03,true,.002);
  spatialNote(t2,1720,.022,.018,.03,.74,0);
  spatialNote(t2+.004,190,.026,.042,0,.48,0);
 }catch{}
}
export function toggleSound(){
 if(!ac)begin();
 if(on){motorSound(0,0);jetpackSound(false,0,0,0);try{window.speechSynthesis?.cancel()}catch{}}
 on=!on;lastChanged=-1;lastCars=-1;lastAir='';
 if(on){ac.resume().catch(()=>{});nextBird=ac.currentTime+.8}
 master.gain.setTargetAtTime(on?gainValue:0,ac.currentTime,on?.11:.046);
 bgmSequencer.setHidden(typeof document!=='undefined'&&document.hidden);
 bgmSequencer.setEnabled(on);
 if(on)_syncMusicDuck(true);
 return on
}
function chirp(t,base,dur,az){
 const osc=ac.createOscillator(),g=ac.createGain(),pan=ac.createStereoPanner();osc.type='sine';
 osc.frequency.setValueAtTime(base,t);osc.frequency.exponentialRampToValueAtTime(base*1.33,t+dur*.32);osc.frequency.exponentialRampToValueAtTime(base*.89,t+dur);
 g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.015,t+.021);g.gain.exponentialRampToValueAtTime(.0001,t+dur);
 pan.pan.value=az;osc.connect(g);g.connect(pan);pan.connect(fauna);osc.start(t);osc.stop(t+dur+.01);
}
function crickets(t){
 let f=3370+Math.random()*530,pan=ac.createStereoPanner();pan.pan.value=(Math.random()-.5)*1.62;
 const note=ac.createOscillator(),amp=ac.createGain();note.frequency.value=f;
 note.connect(amp);amp.connect(pan);pan.connect(fauna);amp.gain.setValueAtTime(0,t);
 for(let i=0;i<5;i++){
  let k=t+i*.053;amp.gain.linearRampToValueAtTime(.0047,k+.011);
  amp.gain.linearRampToValueAtTime(0,k+.041)
 }
 note.start(t);note.stop(t+.278)
}
// A single noise loop with a shaped rapid pulse, not a continuous whistle.
// Two colonies sit at different azimuths and swell on independent periods.
function colony(hz,hz2,az){
 const src=ac.createBufferSource(),band=ac.createBiquadFilter(),g=ac.createGain(),pan=ac.createStereoPanner();
 const len=ac.sampleRate*4,b=ac.createBuffer(1,len,ac.sampleRate),a=b.getChannelData(0);
 for(let i=0;i<len;i++){
  const t=i/ac.sampleRate,v=Math.sin(Math.PI*2*(hz2*t+.37*Math.sin(Math.PI*t)));
  a[i]=(Math.random()*2-1)*(.27+.73*(.5+.5*v)**2)
 }
 src.buffer=b;src.loop=true;band.type='bandpass';band.frequency.value=hz;band.Q.value=10.6;
 g.gain.value=0;pan.pan.value=az;src.connect(band);band.connect(g);g.connect(pan);pan.connect(fauna);src.start();
 return {g:g.gain,f:band.frequency}
}
function outdoor(t,kind,night,closed){
 const traffic=['cycle','car','bus','road'].includes(kind),muffled=closed||kind==='car';
 const snowing=weather==='snow',wintry=season===3||snowing;
 const profile=muffled?'interior':snowing?'snow':season===3?'wind':season===1&&!night?'cicadas':season===0?(night?'night breeze':'birds'):'crickets';
 const key=[profile,season,weather,night,traffic,kind].join('.');
 if(lastAir!==key){
  lastAir=key;climate=profile;
  fauna.gain.setTargetAtTime(muffled||wintry?0:traffic?.38:1,t,muffled||wintry?.062:.32);
  nextBird=t+.66+Math.random()*.62
 }
 const summer=profile==='cicadas';
 const waves=[.2+.8*(.5+.5*Math.sin(.979*t+.25*Math.sin(1.93*t)))**.7,.16+.84*(.5+.5*Math.sin(.597*t+2.13))**1.41];
 layers.near.g.setTargetAtTime(summer?.038*waves[0]:0,t,summer?.117:.064);
 layers.far.g.setTargetAtTime(summer?.026*waves[1]:0,t,summer?.162:.064);
 if(summer){
  layers.near.f.setTargetAtTime(3640+397*waves[0],t,.21);
  layers.far.f.setTargetAtTime(4560+242*waves[1],t,.26)
 }
 const gust=wintry&&!muffled?(snowing?.46+.34*Math.sin(.52*t+Math.sin(t*.27)):.58+.42*Math.sin(.66*t+Math.sin(t*.32))):0;
 layers.gust.g.setTargetAtTime((snowing?.096:.128)*gust,t,.46);
 layers.gust.f.setTargetAtTime((snowing?540:382)+(snowing?520:649)*gust,t,.87);
 layers.gust.pan.setTargetAtTime(.57*Math.sin(t*.3),t,.39);
 const air=muffled?.012:snowing?.096+gust*.048:weather==='mist'?.108:season===3?.101+gust*.058:night?.062:season===2?.105:.084;
 breeze.gain.setTargetAtTime(air,t,muffled?.115:.45);
 if(layers?.rain)layers.rain.g.setTargetAtTime(!muffled&&weather==='rain'?(.095+.035*Math.sin(t*1.7)):0,t,.48);
 if(t<nextBird||muffled||wintry)return;
 if(profile==='crickets'){
  crickets(t);insects++;nextBird=t+(season===2?1.38:2.48)+Math.random()*3.78;
 }else if(!night){
  const base=1670+Math.random()*950,az=Math.random()*1.51-.755;
  for(let i=0;i<(season===0?4:3);i++)chirp(t+i*.207,base*(1+Math.random()*.24),.121+Math.random()*.11,az+i*.023);
  birds++;nextBird=t+(season===0?2.9:6.4)+Math.random()*(traffic?18:season===0?5.2:11);
 }else nextBird=t+4
}
function noiseHit(t,hz,q,gain,duration,pan,wet,white=false,attack=.009){
 const s=ac.createBufferSource(),f=ac.createBiquadFilter(),amp=ac.createGain(),pos=ac.createStereoPanner();
 s.buffer=white?grain:noiseBuf;f.type='bandpass';f.frequency.value=hz;f.Q.value=q;
 s.playbackRate.value=.88+Math.random()*.21;pos.pan.value=pan;
 amp.gain.setValueAtTime(.00001,t);amp.gain.exponentialRampToValueAtTime(gain,t+attack);
 amp.gain.exponentialRampToValueAtTime(.00001,t+duration);
 s.connect(f);f.connect(amp);amp.connect(pos);pos.connect(master);
 if(wet){const g=ac.createGain();g.gain.value=wet;pos.connect(g);g.connect(echoWet)}
 s.start(t,.13+Math.random()*3.8);s.stop(t+duration+.008)
}
export function liftSound(phase,up){
 if(!on||!ac||document.hidden)return;
 const t=ac.currentTime;
 if(phase==='start'){
  noiseHit(t,539,.91,.082,.59,-.051,.844,true,.131);
  spatialNote(t+.306,121,.586,.016,.024,.941,.7)
 }else{
  for(let [i,f]of (up?[783.99,1046.5]:[1046.5,783.99]).entries()){
   spatialNote(t+.169*i,f,.633,.031,.022,1,.712);
   spatialNote(t+.169*i,f*2.006,.286,.009,-.078,1,.3)
  }
  noiseHit(t+.19,672,1.18,.056,.511,.11,.735,true,.084)
 }
}
export function gateSound(open){
 if(!on||!ac||document.hidden||ac.currentTime-lastLatch<.34)return;
 const t=lastLatch=ac.currentTime;doors++;
 noiseHit(t,open?937:478,1.44,.074,.145,-.21,.97,true,.006);
 noiseHit(t+.072,228,1.05,open?.29:.51,.215,.18,.92);
 spatialNote(t+.01,open?588:353,.175,.011,.17,open?1.17:.78,.8);
 if(!open)spatialNote(t+.077,174,.147,.024,-.09,.66,1)
}
let grips=0,pushes=0;
// Palm, shoe and coat use separate, short envelopes; never retrigger while
// waiting on a ledge. The ground contact still goes through soundStep.
export function climbSound(stage,material){
 if(!on||!ac||document.hidden)return;
 const t=ac.currentTime,rail=material==='rail';
 if(stage==='grab'){
  grips++;
  for(const side of [-1,1]){
   const at=t+(side+1)*.026;
   noiseHit(at,rail?742:468,1.13,.53,.127,side*.238,.11);
   noiseHit(at+.018,1890,.85,.059,.154,side*.244,.094,true);
   if(rail)spatialNote(at,516+side*49,.192,.009,side*.229,.935,.16)
  }
 }else if(stage==='step'){
  noiseHit(t,rail?606:314,.96,.46,.116,-.121,.037);
  if(rail)spatialNote(t+.003,296,.152,.011,.112,.89,.13)
 }else{
  if(stage==='push')pushes++;
  noiseHit(t,stage==='drop'?986:768,.61,.092,.314,.128,.067,true,.044);
  noiseHit(t+.062,315,.69,.315,.211,-.11,.032)
 }
}
export function soundStep(dist,fast,grass,inside,phase,rise,landed=false){
 if(!on||!ac||document.hidden)return;
 const t=ac.currentTime,n=Math.floor(phase/Math.PI+.5);
 const tap=n!==stepIndex&&dist>.000001;
 stepIndex=n;
 if(!landed&&!tap||t-lastStep<.095)return;
 lastStep=t;steps++;
 const stair=inside===4&&Math.abs(rise)>.09,hard=inside>0,az=landed?0:n%2?.148:-.148;
 const wet=inside===4?1.28:inside===2?.93:inside===3?.51:inside?.33:0;
 const scale=(fast?1.13:1)*(landed?1.31:1)*(.87+Math.random()*.21);
 const snowy=weather==='snow'&&!hard;
 foot=landed?'land':stair?rise>0?'up':'down':inside===4?'hall':hard?'tile':snowy?'snow':grass?'grass':fast?'run':'pavement';
 if(snowy){
  // Softer muffled heel compression + crisp snow-crunch filter.
  noiseHit(t,148+Math.random()*46,.72,.42*scale,.195,az,0,false,.022);
  noiseHit(t+(fast?.028:.042),1080+Math.random()*280,1.12,.088*scale,.175,az,0,true,.024);
  noiseHit(t+(fast?.062:.082),2180+Math.random()*380,.92,.044*scale,.155,az,0,true,.026);
  if(landed)spatialNote(t+.004,76,.095,.014*scale,az,.58,0)
 }else{
  // Heel and toe follow the same alternating phase as the visible legs.
  noiseHit(t,(hard?233:grass?412:167)+Math.random()*63,.83,(grass?.39:hard?.7:.64)*scale,.167,az,wet);
  noiseHit(t+(fast?.031:.048),grass?1478:stair?918:hard?1256:825,.61,(grass?.091:hard?.069:.066)*scale,grass?.228:.122,az,wet,true,.018);
  if(stair||landed||hard)spatialNote(t+.001,stair?152:108,stair?.123:.085,(stair?.031:.018)*scale,az,.65,wet);
  if(grass||season===3&&!inside)noiseHit(t+.082,grass?3335:2307,.76,.032*scale,.169,az,.01,true,.022)
 }
}
export function silence(hidden){
 bgmSequencer.setHidden(!!hidden);
 if(!ac||!on)return;
 if(hidden)ac.suspend().catch(()=>{});else ac.resume().catch(()=>{})
}

// A short dry swish made from the existing local noise source.
export function turnPage(){
 if(!on||!ac||document.hidden)return;
 const t=ac.currentTime;
 for(let j=0;j<3;j++){
  const at=t+j*.064,n=ac.createBufferSource(),filter=ac.createBiquadFilter(),gain=ac.createGain();
  n.buffer=noiseBuf;n.playbackRate.value=1.3+j*.39;
  filter.type='bandpass';filter.frequency.setValueAtTime(1220+j*315,at);filter.frequency.exponentialRampToValueAtTime(3790,at+.135);filter.Q.value=.72;
  gain.gain.setValueAtTime(.0001,at);gain.gain.exponentialRampToValueAtTime(j===1?.26:.135,at+.022);gain.gain.exponentialRampToValueAtTime(.0001,at+.166);
  n.connect(filter);filter.connect(gain);gain.connect(master);n.start(at,.35+j*.65,.39)
 }
}

let hum,engine,wheel,roadNoise,gear,transmission,cornerNoise,lastBlink=0,nextRing=0,vehicle=0,oldSpeed=0,lastMotor=-1;
let rollers,lastPedal=-1,oldGear=1,lastClack=-1,oldBrake=0,lastBump=[-1,-1],support=[.036,.036];
let pedalTaps=0,tireBumps=0,gearClicks=0,brakePresses=0;
// Synthesize the freehub once. Its rate follows wheel rpm at audio-buffer
// resolution, so ratchet clicks can't stutter if the graphics frame rate dips.
function makeRollers(){
 const hub=ac.createBufferSource(),g=ac.createGain(),pan=ac.createStereoPanner();
 const sr=ac.sampleRate,b=ac.createBuffer(1,sr,sr),a=b.getChannelData(0);
 for(let hit=0;hit<36;hit++){
  const from=Math.round(sr*hit/36);
  for(let j=0;j<sr*.018;j++){
   const x=j/sr,ring=(.66*Math.sin(x*13813)+.31*Math.sin(x*20826))*.64;
   a[from+j]=((Math.random()-.5)*1.28+ring)*Math.exp(-x*379)*Math.min(1,x*4900)*(.748+.214*Math.sin(hit*2.11))
  }
 }
 hub.buffer=b;hub.loop=true;g.gain.value=0;pan.pan.value=.13;
 hub.connect(g);g.connect(pan);pan.connect(master);hub.start();
 return {rate:hub.playbackRate,free:g.gain,air:filtered(547,'lowpass',.67,1.214),rim:filtered(2302,'bandpass',2.23,1.743)}
}
function wheelSounds(t,v,c,cycling,changed){
 if(!rollers&&!cycling)return;
 if(!rollers)rollers=makeRollers();
 const r=rollers,w=Math.abs(v),moving=cycling&&w>.16;
 const hold=cycling?(c?.grip||0):0,load=cycling?(c?.power||0):0;
 const coasting=moving&&v>0?(c?.coast??(w<oldSpeed?1:0)):0;
 const press=moving?hold*Math.min(1,w*.58):0;
 r.rate.setTargetAtTime(Math.min(2.5,Math.max(.219,w/4.436)),t,.046);
 r.free.setTargetAtTime(.047*coasting*Math.min(1,w*.48)*(1-.32*hold),t,.026);
 r.air.g.setTargetAtTime(moving?Math.min(.202,.00149*w*w):0,t,.137);
 r.air.f.setTargetAtTime(291+Math.min(880,w*64),t,.148);
 r.air.pan.setTargetAtTime(cycling?Math.max(-.34,Math.min(.34,-.32*(c?.spin||0))):0,t,.146);
 r.rim.g.setTargetAtTime(.263*press,t,.031);
 r.rim.f.setTargetAtTime(1691+Math.min(1217,w*115),t,.067);
 if(!cycling||!c){lastPedal=-1;oldBrake=0;return}
 const half=Math.floor((c.crank+.39)/Math.PI)%2,now=[c.front,c.rear];
 if(changed){oldGear=c.gear;lastPedal=half;support=now.slice();lastBump=[-1,-1];lastClack=-1}
 if(moving&&v>0&&load>.31&&half!==lastPedal&&t-lastClack>.109){
  // A small clunk at the pedal's change of direction; no pedalling sound
  // during coasting, when the same wheels are still rolling at speed.
  const pan=half?.21:-.21,force=(.46+.54*c.load)*load;
  noiseHit(t,850,1.71,.111*force,.102,pan,0,true,.008);
  noiseHit(t+.03,2463,1.74,.023*force,.083,pan,0,true,.004);
  spatialNote(t,177,.058,.008*force,pan,.76,0);lastClack=t;pedalTaps++
 }
 if(moving&&load>.4&&oldGear!==c.gear){
  noiseHit(t,1660,2.31,.059,.084,.26,0,true,.003);
  noiseHit(t+.049,877,1.44,.077,.096,.23,0,true,.004);gearClicks++
 }
 if(moving&&hold>.33&&oldBrake<=.33){
  noiseHit(t,1370,1.09,.045,.061,-.14,0,true,.002);brakePresses++
 }
 // Front/rear impulses are spaced by the wheelbase. Check displacement
 // as well as speed to avoid retriggering while stationary on the lip.
 for(let j=0;j<2;j++){
  const h=now[j]-support[j];
  if(moving&&Math.abs(h)>.025&&t-lastBump[j]>.088){
   const f=Math.min(1,Math.abs(h)*11)*Math.min(1,.25+w*.17),pan=j?.09:-.069;
   noiseHit(t,242,.91,.45*f,.134,pan,0);noiseHit(t+.009,951,1.4,.064*f,.059,pan,0,true,.004);
   spatialNote(t,h>0?104:81,.108,.024*f,pan,.69,0);lastBump[j]=t;tireBumps++
  }
  support[j]=now[j]
 }
 lastPedal=half;oldGear=c.gear;oldBrake=hold
}
export function motorSound(mode,v,c,sport){
 if(!ac||!on||document.hidden)return;
 if(!engine&&!mode)return;
 if(!engine){
  engine=ac.createOscillator();engine.type='triangle';hum=ac.createGain();hum.gain.value=.00001;
  engine.connect(hum);hum.connect(master);engine.start();
  gear=ac.createOscillator();gear.type='sine';transmission=ac.createGain();transmission.gain.value=.00001;
  gear.connect(transmission);transmission.connect(master);gear.start();
  const loop=ac.createBufferSource();loop.buffer=noiseBuf;loop.loop=true;
  roadNoise=ac.createBiquadFilter();roadNoise.type='bandpass';roadNoise.Q.value=.52;
  wheel=ac.createGain();wheel.gain.value=.0001;loop.connect(roadNoise);roadNoise.connect(wheel);wheel.connect(master);loop.start()
 }
 const t=ac.currentTime,w=Math.min(42,Math.abs(v));
 if(mode===vehicle&&t-lastMotor<.042&&(w!==0||oldSpeed===0))return;
 const cycling=mode===1,car=mode===2,bus=mode===3,moto=mode===4,scenic=bus&&!!sport?.scenic;
 if(mode!==vehicle){
  if(cycling)noiseHit(t+.03,1890,1.67,.066,.185,.23,0,true);
  if(moto)spatialNote(t,195,.22,.028,.08,.62,0);
  if(bus&&vehicle!==3)noiseHit(t,721,.79,.049,.57,-.52,.43,true,.082);
  if(car)spatialNote(t,153,.267,.033,-.19,.42,0);
  oldSpeed=0
 }
 wheelSounds(t,v,c,cycling,mode!==vehicle);
 const acc=Math.max(0,Math.min(1,(w-oldSpeed)/Math.max(.012,t-lastMotor)*.18));
 if(bus&&!scenic&&vehicle===3&&oldSpeed>1&&w<.32)noiseHit(t,780,.7,.079,.52,.42,.12,true,.018);
 // Four-cylinder firing order follows the gearbox, not speed modulo a
 // fixed interval. Motorcycle uses a higher-revving twin-cylinder envelope;
 // scenic park shuttle uses a soft electric hum.
 const nitroOn=(sport?.nitroTime||0)>0;
 const load=car||moto?c?.load||0:acc,rev=car&&v<-.02;
 const hz=car?(c?.rpm||815)/30:moto?Math.max(46,(c?.rpm||1400)/18.5):scenic?96+w*14:bus?66+w*1.59+acc*4:49;
 engine.frequency.setTargetAtTime(hz*(nitroOn?1.14:1),t,car||moto?.068:.157);
 gear.frequency.setTargetAtTime(rev?112+w*26:hz*(car?2.013:moto?1.505:scenic?2.5:3.036)+Math.sin(.98*t)*.55,t,.091);
 transmission.gain.setTargetAtTime(car?.007+load*.012+w*.00022:moto?.011+load*.016+w*.00038+(nitroOn?.011:0):scenic?.0032+w*.0006:bus?.0065+w*.00022:0,t,.119);
 hum.gain.setTargetAtTime(car?.031+load*.022+w*.00046+(nitroOn?.012:0):moto?.026+load*.021+w*.00055+(nitroOn?.015:0):scenic?.008+w*.0012:bus?.022+w*.00071:.00001,t,.108);
 roadNoise.frequency.setTargetAtTime(nitroOn?1680+w*34:cycling?1240+w*28:moto?640+w*18:scenic?520+w*16:bus?357:391+w*12.4,t,.15);
 wheel.gain.setTargetAtTime(mode?w*(cycling?.058:moto?.024:scenic?.011:bus?.014:.0107)+(nitroOn?.12:0):.00001,t,.16);
 const sportScrub=sport?.screech||0;
 if((car||sportScrub>.05)&&!cornerNoise)cornerNoise=filtered(1174,'bandpass',.86,1.38);
 if(cornerNoise){
  const scrub=Math.max(car?c?.rubber||0:0,sportScrub*.92);
  cornerNoise.g.setTargetAtTime(.135*scrub+.041*(car?c?.brake||0:0)*Math.min(1,w*.16),t,.082);
  cornerNoise.f.setTargetAtTime(815+.42*scrub*1240+27*w,t,.118);
  cornerNoise.pan.setTargetAtTime(car?Math.max(-.56,Math.min(.56,-(c?.lat||0)*.082)):Math.max(-.45,Math.min(.45,-(sport?.slipAngle||0)*1.6)),t,.11)
 }
 const tick=car&&c?.signal?(c.blink?1:-1):0;
 if(tick&&lastBlink!==tick){
  noiseHit(t,tick>0?1388:968,1.82,.078,.035,c.signal*.16,0,true,.003);
  spatialNote(t,tick>0?554:407,.027,.012,c.signal*.16,.73,0)
 }
 lastBlink=tick;
 vehicle=mode;oldSpeed=w;lastMotor=t
}
let lastImpact=-1;
export function edgeSound(car,speed){
 if(!on||!ac||document.hidden||ac.currentTime-lastImpact<.366)return;
 const t=lastImpact=ac.currentTime,f=Math.min(1,.14+speed*.114);
 noiseHit(t,car?144:261,1.21,.489*f,.177,-.045,0);
 spatialNote(t+.004,car?84:143,.112,.032*f,.038,.612,0);
 noiseHit(t+.023,car?816:1217,.96,.052*f,.102,.06,0,true,.007)
}
export function nitroCue(kind='n2o'){
 if(!on||!ac||document.hidden)return;
 const t=ac.currentTime;
 if(kind==='card'){
  spatialNote(t,1046.5,.11,.028,0,1.02,.32);
  spatialNote(t+.075,1567.98,.16,.032,.08,1.01,.4);
  spatialNote(t+.14,2093,.22,.024,-.06,1.005,.45);
  return
 }
 if(kind==='mini'||kind==='double'){
  noiseHit(t,kind==='double'?1950:1480,.92,kind==='double'?.26:.20,.26,0,.18,true,.008);
  spatialNote(t,kind==='double'?320:260,.24,.034,0,kind==='double'?1.85:1.58,.24);
  return
 }
 // N2O 大喷 / CWW 叠加喷射轰鸣
 noiseHit(t,920,.65,.34,.58,0,.28,true,.014);
 noiseHit(t+.04,2280,.78,.16,.48,0,.24,true,.022);
 spatialNote(t,148,.46,.042,0,2.05,.32);
 if(kind==='cww')spatialNote(t+.03,587.33,.42,.030,0,1.62,.42);
}
let jetNodes=null,lastJet=-1;
function initJetNodes(){
 const roarSrc=ac.createBufferSource();roarSrc.buffer=noiseBuf;roarSrc.loop=true;
 const roarFilter=ac.createBiquadFilter();roarFilter.type='bandpass';roarFilter.frequency.value=320;roarFilter.Q.value=.68;
 const roarGain=ac.createGain();roarGain.gain.value=.00001;
 roarSrc.connect(roarFilter);roarFilter.connect(roarGain);roarGain.connect(master);roarSrc.start();

 const hissSrc=ac.createBufferSource();hissSrc.buffer=grain;hissSrc.loop=true;
 const hissFilter=ac.createBiquadFilter();hissFilter.type='bandpass';hissFilter.frequency.value=2100;hissFilter.Q.value=1.05;
 const hissGain=ac.createGain();hissGain.gain.value=.00001;
 hissSrc.connect(hissFilter);hissFilter.connect(hissGain);hissGain.connect(master);hissSrc.start();

 const turbOsc=ac.createOscillator();turbOsc.type='triangle';turbOsc.frequency.value=108;
 const whineOsc=ac.createOscillator();whineOsc.type='sine';whineOsc.frequency.value=410;
 const turbFilter=ac.createBiquadFilter();turbFilter.type='lowpass';turbFilter.frequency.value=920;
 const turbGain=ac.createGain();turbGain.gain.value=.00001;
 const whineGain=ac.createGain();whineGain.gain.value=.34;
 turbOsc.connect(turbFilter);whineOsc.connect(whineGain);whineGain.connect(turbFilter);
 turbFilter.connect(turbGain);turbGain.connect(master);
 turbOsc.start();whineOsc.start();

 return {roarFilter,roarGain:roarGain.gain,hissFilter,hissGain:hissGain.gain,turbOsc,whineOsc,turbFilter,turbGain:turbGain.gain};
}
export function jetpackSound(active,throttle=0,boost=0,climb=0){
 if(!ac||!on||document.hidden){
  if(jetNodes&&ac){
   const t=ac.currentTime;
   jetNodes.roarGain.setTargetAtTime(.00001,t,.04);
   jetNodes.hissGain.setTargetAtTime(.00001,t,.04);
   jetNodes.turbGain.setTargetAtTime(.00001,t,.04);
  }
  return
 }
 if(!jetNodes&&!active)return;
 if(!jetNodes)jetNodes=initJetNodes();
 const t=ac.currentTime;
 if(active&&t-lastJet<.032)return;
 lastJet=t;
 if(!active){
  jetNodes.roarGain.setTargetAtTime(.00001,t,.075);
  jetNodes.hissGain.setTargetAtTime(.00001,t,.065);
  jetNodes.turbGain.setTargetAtTime(.00001,t,.085);
  return
 }
 const thr=Math.max(0,Math.min(1,Number(throttle)||0));
 const bst=Math.max(0,Math.min(1,Number(boost)||0));
 const clb=Math.max(0,Math.min(1,Number(climb)||0));
 const load=Math.min(1,thr*.62+bst*.55+clb*.36);
 jetNodes.roarFilter.frequency.setTargetAtTime(240+thr*460+clb*320+bst*720,t,.075);
 jetNodes.roarGain.setTargetAtTime(.045+thr*.115+clb*.055+bst*.105,t,.065);
 jetNodes.hissFilter.frequency.setTargetAtTime(1650+thr*780+clb*540+bst*1450,t,.07);
 jetNodes.hissGain.setTargetAtTime(.006+thr*.022+clb*.018+bst*.058,t,.06);
 jetNodes.turbOsc.frequency.setTargetAtTime(92+load*118+bst*44,t,.09);
 jetNodes.whineOsc.frequency.setTargetAtTime(340+load*390+bst*240,t,.09);
 jetNodes.turbFilter.frequency.setTargetAtTime(680+load*1150+bst*750,t,.09);
 jetNodes.turbGain.setTargetAtTime(.014+thr*.018+bst*.026+clb*.012,t,.08);
}
export function chime(mode){
 if(!on||!ac||document.hidden||ac.currentTime<nextRing||!mode)return;
 const t=ac.currentTime;nextRing=t+.6;
 const tones=mode===5?[[587.33,0,.18,.026],[880,.045,.22,.028],[1174.66,.09,.28,.022]]:mode===3?[[783.99,0,.564,.039],[1046.5,.219,.792,.043]]:mode===1?[[1776,0,.53,.053],[2710,.005,.36,.024],[1852,.125,.46,.045],[3494,.134,.29,.016]]:mode===4?[[440,0,.19,.034],[554.37,0,.18,.03],[880,.01,.14,.009]]:[[392,0,.235,.034],[493.88,0,.205,.037],[782,.006,.18,.009]];
 for(let [n,d,h,v]of tones){
  const osc=ac.createOscillator(),g=ac.createGain();osc.type=mode===2||mode===4?'triangle':'sine';osc.frequency.value=n;
  g.gain.setValueAtTime(.00001,t+d);g.gain.linearRampToValueAtTime(v,t+d+.013);
  if(mode===2)g.gain.linearRampToValueAtTime(v*.86,t+d+.151);
  g.gain.exponentialRampToValueAtTime(.0001,t+d+h);osc.connect(g);g.connect(master);osc.start(t+d);osc.stop(t+d+h+.012)
 }
}


// Quiet, location-specific sound beds. Each layer is a filtered loop generated
// in the client. The passing-car mix uses the current lane positions, never a
// recording of a real person. All gains fade so a doorway is not a hard cut.
let layers,current='open',lastChanged=-1,nextLocal=0,lastCars=-1;
function filtered(hz,type='bandpass',q=.6,rate=1){
 const src=ac.createBufferSource(),tone=ac.createBiquadFilter(),g=ac.createGain(),pan=ac.createStereoPanner();
 src.buffer=noiseBuf;src.loop=true;src.playbackRate.value=rate;
 tone.type=type;tone.frequency.value=hz;tone.Q.value=q;
 g.gain.value=.00001;src.connect(tone);tone.connect(g);g.connect(pan);pan.connect(master);
 src.start(0,Math.random()*2.9);
 return {g:g.gain,f:tone.frequency,pan:pan.pan}
}
function initialiseBeds(){
 layers={
  air:filtered(224,'lowpass',.24,.859),water:filtered(1510,'bandpass',.91,1.37),
  room:filtered(424,'lowpass',.88,.692),fan:filtered(1328,'bandpass',.81,1.197),
  tire:filtered(1128,'bandpass',.45,1.517),passing:filtered(218,'lowpass',1.6,.78),
  rain:filtered(2750,'bandpass',.42,1.08),
  near:colony(3870,59,-.64),far:colony(4490,74,.67),gust:filtered(856,'bandpass',1.39,1.66)
 };
}
function musicBed(t,kind,night){
 if(!ac||!on)return;
 bgmSequencer.attach(ac,master);
 const quietIndoor=kind==='class'||kind==='library'||kind==='reading';
 _indoorMusicDuck=quietIndoor?0.42:1.0;
 const area=kind==='school'||quietIndoor||kind==='sports'?'school':
  ['gardenPath','fountain','garden','shore','river'].includes(kind)?'park':
  ['mall','market','shop','bazaar','checkout'].includes(kind)?'street':
  night?'night':'walk';
 const key=[area,kind,season,weather,night].join('.');
 if(key===musicKey&&t-musicChanged<.25){
  _syncMusicDuck();
  return;
 }
 musicKey=key;musicChanged=t;
 bgmSequencer.updateContext({area,kind,season,weather,night});
 _syncMusicDuck();
}
function spatialNote(t,f,h,volume,az,shift=1.01,wet=.23){
 const n=ac.createOscillator(),g=ac.createGain(),p=ac.createStereoPanner();
 p.pan.value=az;n.type='sine';n.frequency.setValueAtTime(f,t);n.frequency.exponentialRampToValueAtTime(f*shift,t+h);
 g.gain.setValueAtTime(.00001,t);g.gain.linearRampToValueAtTime(volume,t+.008);g.gain.exponentialRampToValueAtTime(.00001,t+h);
 n.connect(g);g.connect(p);p.connect(master);if(wet>.01){let u=ac.createGain();u.gain.value=wet;g.connect(u);u.connect(echoWet)}
 n.start(t);n.stop(t+h+.008)
}
export function ambientZone(kind,night=false){
 if(!on||!ac||document.hidden)return;
 if(!layers)initialiseBeds();
 const t=ac.currentTime,changed=current!==kind||night!==lastNight;lastNight=night;
 if(!changed&&t-lastChanged<.105)return;
 lastChanged=t;current=kind;if(changed)nextLocal=t+1.55+Math.random()*4.1;
 musicBed(t,kind,night);
 const jet=kind==='fountain'&&season!==3,water=jet||kind==='river'||kind==='garden'||kind==='shore'||kind==='fountain',shopping=['market','mall','checkout','shop','bazaar'].includes(kind);
 const screen=kind==='cinemaDay'||kind==='cinemaDusk';
 const closed=screen||shopping||kind==='class'||kind==='library'||kind==='reading'||kind==='sports'||kind==='bus'||kind==='landing';
 outdoor(t,kind,night,closed);
 const traffic=kind==='road'||kind==='cycle'||kind==='car';
 const set=(id,gain,time=.36)=>layers[id].g.setTargetAtTime(gain+.00001,t,time);
 set('air',traffic?kind==='car'?.061:.133:kind==='river'?.059:water?.034:closed?.011:.032);
 set('water',water?(.27+.091*Math.sin(2.57*t)+.032*Math.sin(t*6.72))*(jet?1.44:kind==='garden'?.62:season===3?.53:1):0,.19);
 layers.water.f.setTargetAtTime(jet?2138:1510,t,.269);
 set('room',kind==='landing'?.024:kind==='bazaar'?.121:kind==='shop'?.046:shopping?.074:closed?.046:kind==='car'?.042:0);
 set('fan',screen?.024:kind==='landing'?0:kind==='bazaar'?.14:kind==='shop'?.089:shopping?(kind==='mall'?.135:.205):kind==='bus'?.098:closed?.059:0);
 layers.water.pan.setTargetAtTime(.35*Math.sin(t*.36),t,.27);
 layers.fan.f.setTargetAtTime(kind==='mall'?382:kind==='market'||kind==='checkout'?859:690,t,.58);
 if(t<nextLocal)return;
 let az=(Math.random()-.5)*1.41;
 nextLocal=t+4.6+Math.random()*7.8;
 if(screen){
  const day=kind==='cinemaDay',p=day?[261.626,329.628,392,587.33,493.88]:[220,329.63,293.665,440,391.995];
  const off=(Math.floor(t/8)*3)%5;
  for(let j=0;j<5;j++){
   let hz=p[(j+off)%5],a=(j-2)*.148;
   spatialNote(t+j*.582,hz,2.917,.012,a,.998,1.61);
   spatialNote(t+j*.582+.038,hz*2.002,1.613,.004,-a,.997,1.18)
  }
  nextLocal=t+7.81
 }else if(kind==='bazaar'){
  // A scale chirp and two soft mechanical taps, spatially offset.
  spatialNote(t,1331,.095,.0093,az,.997,.37);
  spatialNote(t+.226,144,.128,.013,-az*.6,.781,.17);
  spatialNote(t+.301,253,.094,.007,-az*.6,.839,.14);
  nextLocal=t+3.47+Math.random()*5.73
 }else if(kind==='shop'){
  // The two resonances of a small door chime.
  spatialNote(t,1760,.74,.0058,az,1,.44);
  spatialNote(t+.104,1396.913,.86,.0056,az,1,.51);
  nextLocal=t+9.47+Math.random()*10.73
 }else if(kind==='checkout'){
  spatialNote(t,1046,.101,.016,az,1.001,.68);
  if(Math.random()>.5)spatialNote(t+.74,1046,.108,.009,az*.75,.999,.43);
  nextLocal=t+3.3+Math.random()*5
 }else if(jet){
  // Original, sparse pentatonic phrases from the water. The jets go
  // quiet in winter, and the fountain is only audible at the water's edge.
  let a=[293.665,329.628,440,493.88,587.33,659.26,880],start=~~(t/4.8)%4;
  for(let [i,n] of [0,2,1,3].entries()){
   const time=t+i*.346,f=a[start+n];spatialNote(time,f,1.183,.0073,az*.65,1,.61);
   spatialNote(time,f*2,.33,.00187,-az*.43,.999,.385)
  }
  nextLocal=t+3.16+Math.random()*3.8
 }else if(kind==='shore'&&season===1&&weather!=='snow'&&(night||Math.random()<.29)){
  const base=171+Math.random()*47;
  for(let j=0;j<2;j++)for(let i=0;i<6;i++){
   let time=t+j*.354+i*.028,d=.005+.002*Math.sin(i*.874);
   spatialNote(time,base+j*16,.072,d,az,.829,.21);spatialNote(time,base*1.968,.071,d*.421,az,.87,.121)
  }
  nextLocal=t+4.13+Math.random()*6.88
 }else if(water){
  for(let i=0;i<5;i++){
   let f=395+Math.random()*470;
   spatialNote(t+i*.098+Math.random()*.078,f,.089+Math.random()*.071,.0049+Math.random()*.0024,az,1.23,.08)
  }
  nextLocal=t+1.18+Math.random()*3.91
 }else if(kind==='mall'){
  spatialNote(t,659.255,.72,.0068,az,1,1.8);spatialNote(t+.35,523.25,.94,.0068,az,1,1.8);
  nextLocal=t+18.5+Math.random()*26
 }else if(kind==='gardenPath'&&!night&&season!==3&&weather!=='snow'){
  for(let [i,f] of [1046.5,1567.9,1975.5].entries())spatialNote(t+.187*i,f,1.23,.0063-i*.0007,az,.999,.56);
  nextLocal=t+12+Math.random()*18
 }
}
export function roadMix(volume,east,speed,throughGlass=0){
 if(!on||!ac||!layers||document.hidden)return;
 const t=ac.currentTime;if(t-lastCars<.054)return;lastCars=t;
 const close=['class','library','reading','sports','mall','market','checkout','shop','bazaar','landing'].includes(current);
 let level=Math.min(1.34,Math.max(0,volume))*(current==='landing'?.018:close?.066:throughGlass?.48:1);
 const tire=layers.tire,body=layers.passing;
 body.g.setTargetAtTime(.153*level,t,.122);tire.g.setTargetAtTime((.082+.012*Math.min(19,speed))*level,t,.104);
 body.f.setTargetAtTime(154+speed*4.8,t,.147);tire.f.setTargetAtTime(throughGlass?727:1048+speed*24,t,.165);
 body.pan.setTargetAtTime(east*.72,t,.125);tire.pan.setTargetAtTime(east*.96,t,.08)
}
export function ambienceStatus(){
 const level=g=>Math.round((g?.value||0)*10000);
 const ms=bgmSequencer.getState();
 return {on,zone:on?current:'muted',running:!!ac&&ac.state==='running',
  volume:Math.round(gainValue*100),season,weather,musicTrack:ms.id,musicTrackName:ms.name,climate:on?climate:'quiet',foot,steps,birds,insects,doors,grips,pushes,
  cicadas:level(layers?.near.g)+level(layers?.far.g),gust:level(layers?.gust.g),
  engine:level(hum?.gain),jetpack:level(jetNodes?.roarGain),wheels:level(wheel?.gain),corner:level(cornerNoise?.g),bike:{pedalTaps,tireBumps,gearClicks,brakePresses,ratchet:level(rollers?.free),wind:level(rollers?.air.g),rim:level(rollers?.rim.g)},wet:Math.round((layers?.water.g.value||0)*1000),passing:Math.round((layers?.passing.g.value||0)*1000)}
}

// ── 现代新能源公交车音效与离线中文报站 ──
let _busNoise = null, _busNoiseAc = null, _busTtsTimer = 0;

function _canBusAudio() {
  return !!ac && !!master && on === true;
}

function _busSpeechVol() {
  if (!_canBusAudio()) return 0;
  const mv = typeof master === 'number' ? master : master?.gain?.value;
  const gv = master?.gain?.value;
  const v = Number.isFinite(mv) && Number.isFinite(gv) ? (gv <= 0.001 && typeof muted === 'undefined' ? 0 : mv)
    : Number.isFinite(mv) ? mv : (Number.isFinite(gv) ? gv : 0.85);
  return Math.max(0, Math.min(1, v));
}

function _getBusNoise() {
  if (_busNoise && _busNoiseAc === ac) return _busNoise;
  const len = Math.floor(ac.sampleRate * 1.6), buf = ac.createBuffer(1, len, ac.sampleRate), d = buf.getChannelData(0);
  let b0 = 0, b1 = 0, b2 = 0;
  for (let i = 0; i < len; i++) {
    const w = Math.random() * 2 - 1;
    b0 = 0.997 * b0 + w * 0.029; b1 = 0.985 * b1 + w * 0.032; b2 = 0.950 * b2 + w * 0.048;
    d[i] = Math.max(-1, Math.min(1, (b0 + b1 + b2 + w * 0.44) * 0.65));
  }
  return (_busNoiseAc = ac, _busNoise = buf);
}

function _busTone(f0, t, dur, peak, type = 'sine', f1 = 0) {
  const o = ac.createOscillator(), g = ac.createGain(), a = Math.min(0.008, dur * 0.15);
  o.type = type; o.frequency.setValueAtTime(f0, t);
  if (f1 > 0) o.frequency.exponentialRampToValueAtTime(f1, t + dur);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.linearRampToValueAtTime(peak, t + a);
  g.gain.exponentialRampToValueAtTime(Math.max(0.0002, peak * 0.22), t + dur * 0.5);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g); g.connect(master); o.start(t); o.stop(t + dur + 0.02);
}

function _busAir(t, dur, peak, f0, f1, q = 1.6, atk = 0.014, type = 'bandpass', hold = 0.62) {
  const s = ac.createBufferSource(), flt = ac.createBiquadFilter(), g = ac.createGain();
  const a = Math.min(atk, dur * 0.3), mid = Math.min(dur * 0.9, Math.max(a + 0.003, dur * hold));
  s.buffer = _getBusNoise(); flt.type = type; flt.Q.setValueAtTime(q, t);
  flt.frequency.setValueAtTime(f0, t);
  if (f1 > 0 && f1 !== f0) flt.frequency.exponentialRampToValueAtTime(f1, t + dur);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.linearRampToValueAtTime(peak, t + a);
  g.gain.exponentialRampToValueAtTime(Math.max(0.0002, peak * 0.28), t + mid);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  s.connect(flt); flt.connect(g); g.connect(master);
  s.start(t, Math.random() * Math.max(0.05, 1.5 - dur), dur + 0.03);
}

function _busChime(freq, t, dur, peak) {
  _busTone(freq, t, dur, peak, 'sine');
  _busTone(freq * 2, t, dur * 0.45, peak * 0.24, 'sine');
  _busTone(freq * 3, t, dur * 0.20, peak * 0.085, 'triangle');
}

function _busBeep(freq, t, hold = 0.08, peak = 0.085) {
  const o = ac.createOscillator(), o2 = ac.createOscillator(), g = ac.createGain(), g2 = ac.createGain();
  o.type = o2.type = 'sine'; o.frequency.setValueAtTime(freq, t); o2.frequency.setValueAtTime(freq * 2, t);
  g2.gain.setValueAtTime(0.15, t);
  g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(peak, t + 0.006);
  g.gain.setValueAtTime(peak, t + 0.006 + hold); g.gain.exponentialRampToValueAtTime(0.0001, t + hold + 0.028);
  o.connect(g); o2.connect(g2); g2.connect(g); g.connect(master);
  o.start(t); o2.start(t); o.stop(t + hold + 0.035); o2.stop(t + hold + 0.035);
}

function _airBrakeAt(t) {
  _busAir(t, 0.42, 0.21, 4600, 1850, 1.35, 0.012, 'bandpass', 0.68);        // 泄压 Psssh...
  _busAir(t, 0.34, 0.095, 5800, 3200, 0.9, 0.01, 'highpass', 0.60);
  _busAir(t + 0.01, 0.36, 0.11, 1450, 700, 1.8, 0.02, 'bandpass', 0.62);
  _busAir(t + 0.37, 0.036, 0.16, 3200, 1400, 3.2, 0.003, 'bandpass', 0.45); // 气阀回弹 -tk!
  _busTone(860, t + 0.37, 0.030, 0.075, 'triangle', 190);
  _busTone(74, t + 0.03, 0.34, 0.17, 'sine', 34);                           // 底盘液压阻尼
  _busTone(54, t + 0.17, 0.24, 0.065, 'sine', 30);
}

function _doorAt(open, t) {
  if (open) {
    _busChime(659.25, t, 0.32, 0.105);                                      // 叮 (E5)
    _busChime(523.25, t + 0.16, 0.44, 0.105);                               // 咚 (C5)
    _busAir(t + 0.05, 0.11, 0.10, 2800, 1600, 2.0, 0.008);
    _busAir(t + 0.13, 0.50, 0.08, 1350, 820, 1.5, 0.04, 'bandpass', 0.72);
    _busAir(t + 0.17, 0.42, 0.038, 3400, 2400, 2.4, 0.05, 'bandpass', 0.68);
    _busTone(115, t + 0.60, 0.08, 0.075, 'sine', 52);
  } else {
    for (let i = 0; i < 3; i++) _busBeep(1568, t + i * 0.19, 0.08, 0.085);  // 滴-滴-滴
    _busAir(t + 0.28, 0.49, 0.09, 1100, 1750, 1.7, 0.04, 'bandpass', 0.72);
    _busTone(98, t + 0.78, 0.15, 0.20, 'sine', 38);                         // 门板合拢闷响
    _busAir(t + 0.78, 0.085, 0.15, 420, 160, 1.1, 0.004, 'lowpass', 0.45);
    _busTone(540, t + 0.79, 0.028, 0.045, 'triangle', 220);
  }
}

function _evDriveAt(t) {
  const dur = 1.95, flt = ac.createBiquadFilter(), env = ac.createGain();
  flt.type = 'lowpass'; flt.Q.setValueAtTime(0.8, t);
  flt.frequency.setValueAtTime(1400, t); flt.frequency.exponentialRampToValueAtTime(3200, t + dur * 0.85);
  env.gain.setValueAtTime(0.0001, t); env.gain.linearRampToValueAtTime(1, t + 0.36);
  env.gain.linearRampToValueAtTime(0.92, t + 1.25); env.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  flt.connect(env); env.connect(master);
  for (const [f0, f1, gain, type] of [[210, 480, 0.036, 'triangle'], [630, 1440, 0.024, 'sine'], [1260, 2680, 0.011, 'sine'], [58, 108, 0.055, 'sine']]) {
    const o = ac.createOscillator(), g = ac.createGain();
    o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + dur * 0.92);
    g.gain.setValueAtTime(gain, t); o.connect(g); g.connect(flt); o.start(t); o.stop(t + dur + 0.03);
  }
}

function _cancelBusSpeech() {
  if (_busTtsTimer) { clearTimeout(_busTtsTimer); _busTtsTimer = 0; }
  try { if (typeof window !== 'undefined' && window.speechSynthesis) window.speechSynthesis.cancel(); } catch {}
}

function _speakBus(text, delayMs = 0) {
  _cancelBusSpeech();
  if (!text || _busSpeechVol() <= 0.005) return;
  if (typeof window === 'undefined' || !window.speechSynthesis || typeof SpeechSynthesisUtterance === 'undefined') return;
  const fire = () => {
    _busTtsTimer = 0;
    const vol = _busSpeechVol();
    if (vol <= 0.005) return;
    try {
      const synth = window.speechSynthesis;
      if (synth.speaking || synth.pending) synth.cancel();
      const u = new SpeechSynthesisUtterance(text);
      u.lang = 'zh-CN'; u.rate = 0.98; u.pitch = 1.05; u.volume = vol;
      const vs = synth.getVoices?.() || [];
      const zh = vs.find(v => /zh[-_]?CN/i.test(v.lang) && v.localService)
        || vs.find(v => /zh[-_]?CN/i.test(v.lang)) || vs.find(v => /^zh/i.test(v.lang));
      if (zh) u.voice = zh;
      synth.speak(u);
    } catch {}
  };
  if (delayMs > 0) _busTtsTimer = setTimeout(fire, delayMs); else fire();
}

export function busAirBrakeCue() {
  if (!_canBusAudio()) { _cancelBusSpeech(); return; }
  _airBrakeAt(ac.currentTime);
}

export function busDoorCue(open = true) {
  if (!_canBusAudio()) { _cancelBusSpeech(); return; }
  _doorAt(Boolean(open), ac.currentTime);
}

export function busArriveCue(stopName, lineShort) {
  _cancelBusSpeech();
  if (!_canBusAudio()) { _cancelBusSpeech(); return; }
  const t = ac.currentTime;
  _busChime(523.25, t, 0.52, 0.15);          // C5
  _busChime(659.25, t + 0.17, 0.58, 0.16);   // E5
  _busChime(783.99, t + 0.34, 0.90, 0.18);   // G5
  _airBrakeAt(t + 0.44);
  _doorAt(true, t + 0.88);
  const stop = String(stopName || '本站').trim() || '本站';
  _speakBus(`${stop}到了，请带好随身物品，从后门下车`, 1100);
}

export function busDepartCue(nextStopName, lineShort) {
  _cancelBusSpeech();
  if (!_canBusAudio()) { _cancelBusSpeech(); return; }
  const t = ac.currentTime;
  _doorAt(false, t);
  _evDriveAt(t + 0.84);
  const next = nextStopName ? String(nextStopName).trim() : '';
  if (next) {
    const raw = lineShort ? String(lineShort).trim() : '公交';
    const line = raw.startsWith('大丰') ? raw : `大丰${raw}`;
    _speakBus(`欢迎乘坐${line}，下一站，${next}，车辆起步，请站稳扶好`, 860);
  }
}

// ── 星露谷风格休闲钓鱼音效 ──
let _lastReelTick = -1, _fishDuckTimer = 0;

function _setFishingDuck(active) {
  if (_fishDuckTimer) { clearTimeout(_fishDuckTimer); _fishDuckTimer = 0; }
  if (active) {
    _fishingMusicDuck = 0.66;
    _syncMusicDuck();
    _fishDuckTimer = setTimeout(() => {
      _fishDuckTimer = 0;
      _fishingMusicDuck = 1;
      _syncMusicDuck();
    }, 10000);
  } else {
    _fishingMusicDuck = 1;
    _syncMusicDuck();
  }
}

function _fishTone(t, f0, f1, dur, peak, type = 'sine', pan = 0, wet = 0.25) {
  const o = ac.createOscillator(), g = ac.createGain(), p = ac.createStereoPanner();
  o.type = type;
  o.frequency.setValueAtTime(f0, t);
  if (f1 && f1 !== f0) o.frequency.exponentialRampToValueAtTime(f1, t + dur);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.linearRampToValueAtTime(peak, t + Math.min(0.01, dur * 0.2));
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  p.pan.value = pan;
  o.connect(g); g.connect(p); p.connect(master);
  if (wet > 0.01 && echoWet) {
    const u = ac.createGain();
    u.gain.value = wet;
    p.connect(u); u.connect(echoWet);
  }
  o.start(t); o.stop(t + dur + 0.02);
}

export function fishingSound(kind, intensity = 1) {
  if (!on || document.hidden) return;
  if (!ac) begin();
  if (!ac) return;
  if (ac.state === 'suspended') ac.resume().catch(() => {});
  const t = ac.currentTime;
  const k = Math.max(0.4, Math.min(1.4, Number(intensity) || 1));

  if (kind === 'cast') {
    // Rod whip swish + nylon line zip
    noiseHit(t, 640, 1.0, 0.14 * k, 0.19, 0.12, 0.18, true, 0.018);
    noiseHit(t + 0.05, 1950, 1.35, 0.09 * k, 0.16, 0.16, 0.14, true, 0.012);
    _fishTone(t + 0.02, 420, 1180, 0.14, 0.032 * k, 'triangle', 0.1, 0.12);
    return;
  }

  if (kind === 'splash') {
    // Bobber water plop + bubbly ripple
    _fishTone(t, 285, 660, 0.11, 0.068 * k, 'sine', 0, 0.34);
    _fishTone(t + 0.045, 510, 880, 0.09, 0.042 * k, 'sine', 0.08, 0.28);
    noiseHit(t + 0.01, 1380, 0.95, 0.17 * k, 0.24, -0.05, 0.32, true, 0.008);
    noiseHit(t + 0.06, 2650, 1.15, 0.075 * k, 0.22, 0.08, 0.26, true, 0.015);
    return;
  }

  if (kind === 'bite') {
    // Exciting Stardew-like double chime + sharp bobber pull
    _setFishingDuck(true);
    _fishTone(t, 880, 920, 0.14, 0.095 * k, 'triangle', -0.06, 0.35);
    _fishTone(t + 0.085, 1318.51, 1360, 0.22, 0.11 * k, 'triangle', 0.06, 0.42);
    _fishTone(t + 0.085, 2637.02, 2637.02, 0.14, 0.032 * k, 'sine', 0.06, 0.35);
    noiseHit(t + 0.015, 1650, 1.1, 0.21 * k, 0.22, 0, 0.3, true, 0.005);
    return;
  }

  if (kind === 'reelTick') {
    if (t - _lastReelTick < 0.045) return;
    _lastReelTick = t;
    _setFishingDuck(true);
    const pitch = 1320 + Math.random() * 240 + (k - 1) * 280;
    _fishTone(t, pitch, pitch * 0.72, 0.028, 0.036, 'triangle', 0.14, 0.05);
    noiseHit(t, 3600, 2.6, 0.042, 0.024, 0.16, 0.04, true, 0.002);
    return;
  }

  if (kind === 'catch') {
    _setFishingDuck(false);
    noiseHit(t, 1520, 0.9, 0.15, 0.24, 0, 0.28, true, 0.008);
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((f, i) => {
      const at = t + i * 0.072;
      _fishTone(at, f, f, 0.28 + i * 0.06, 0.082, 'triangle', (i - 1.5) * 0.09, 0.46);
      _fishTone(at, f * 2, f * 2, 0.18, 0.024, 'sine', -(i - 1.5) * 0.08, 0.38);
    });
    return;
  }

  if (kind === 'perfect') {
    _setFishingDuck(false);
    const notes = [523.25, 659.25, 783.99, 987.77, 1174.66, 1567.98];
    notes.forEach((f, i) => {
      const at = t + i * 0.062;
      _fishTone(at, f, f, 0.36 + i * 0.06, 0.085, 'triangle', (i - 2.5) * 0.11, 0.56);
      _fishTone(at, f * 2, f * 2, 0.24, 0.032, 'sine', -(i - 2.5) * 0.1, 0.48);
    });
    return;
  }

  if (kind === 'treasure') {
    _setFishingDuck(false);
    // Wooden chest click + shimmering harp/bell cascade
    noiseHit(t, 760, 1.4, 0.11, 0.065, 0, 0.2, false, 0.004);
    const notes = [587.33, 739.99, 880, 1174.66, 1479.98, 1760];
    notes.forEach((f, i) => {
      const at = t + 0.045 + i * 0.056;
      _fishTone(at, f, f, 0.42, 0.078, 'sine', (i - 2.5) * 0.12, 0.62);
      _fishTone(at, f * 2.756, f * 2.756, 0.18, 0.022, 'sine', (i - 2.5) * 0.12, 0.48);
    });
    return;
  }

  if (kind === 'escape') {
    _setFishingDuck(false);
    _fishTone(t, 490, 210, 0.28, 0.065, 'triangle', 0, 0.28);
    _fishTone(t + 0.11, 340, 165, 0.26, 0.052, 'sine', -0.06, 0.24);
    noiseHit(t + 0.04, 1150, 0.9, 0.13, 0.24, 0.05, 0.24, true, 0.01);
  }
}


