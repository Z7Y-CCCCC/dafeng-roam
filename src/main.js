import {markSVG} from './landmarkMarks.js';
import {PI,TAU,clamp,between,points,area,pools,footprints,collisions,trees,inPoly,inBox,groundHeight,roads} from './layout.js';
import {T,cam,renderer,software,sim,scene,mats,commit,initGraphics,render,readyPrograms,setTime,setClockMinutes,getClockMinutes,seasonLightPresets,onLightChange,setPhotoFX} from './gfx.js';
import {rideCamera} from './cycling.js';
import {setSignal} from './carDynamics.js';
import {updateEye,queueLook,applyLook,cancelLook} from './motion.js';
import {climbList,ledgeAt,beginClimb,updateClimb,directClimb,resetClimb,climbState,climbHUD,roofSupportAt,autoGrabAirLedge} from './climb.js';
import {climbSound} from './audio.js';
import {entrance,academics,updateFlags} from './architecture.js';
import {ground,waters,lakeFrame,skyline} from './grounds.js';
import {roomTick} from './roomLight.js';
import {rooms,wings,schoolFrame,roomAt} from './teaching.js';
import {initDirectory,openDirectory,deskFrame,stand,seatedEye,toggleSeat,takeBook,deskState,benchAt,diningAt} from './directory.js';
import {flip,paperState} from './keepsakes.js';
import {makeBirds,fly} from './accents.js';
import {plantsInit,landscaping,breeze} from './nature.js';
import {seedMeadow,meadowFrame} from './meadow.js';
import {sports} from './sports.js';
import {sportGrass} from './schoolPlan.js';
import {venueVisibility} from './venue.js';
import {installEvening,syncEvening} from './evening.js';
import {reliefInit,surfaceMaterials,surfacePhase} from './surface.js';
import {detailsInit,setting,ambientOcclusion} from './details.js';
import {createMap,mapPosition} from './map.js';
import {initGuide,walkingMode,wayMode,showTrail,beginGuide,endGuide,updateGuide,guideState,plan,liftRequest,liftReached} from './guide.js';
import {isVenue} from './venueWay.js';
import {setupStops} from './mapSites.js';
import {toggleSound,setVolume,getVolume,soundEnabled,silence,soundStep,ambientZone,ambienceStatus,setMusicTrack,musicTrackState,nextMusicTrack,prevMusicTrack,setMusicVolume,getMusicVolume,setMusicAutoCycle,addLocalMusicFiles,fishingSound,playShutterSound,chime} from './audio.js';
import {nearbySolids} from './siteKit.js';
import {theatreAt} from './screenings.js';
import {liftUI,openLift,liftMotion,liftCancel,liftInput,liftHUD,liftState} from './wyLift.js';
import {wet,terrainWet} from './town.js';
import {terrainY,terrainPitch,terrainRoll} from './terrain.js';
import {chWalk,chEdgeSlide} from './channelPlan.js';
import {initTown,urbanFrame,townStats,streamStats} from './streets.js';
import {busFleetFrame,nearestBusStopStatus,busStopList,boardNearbyBus,busServiceLines,busLineTrace} from './busFleet.js';
import {initCityMap,showCity,cityStatus,setCityLayer,setCityTab,toggleBusOverlay} from './cityMap.js';
import {savePoint,postcardState,viewpoints,roadStops,searchPlaces,bookmarks} from './postcards.js';
import {civicStops} from './civicStops.js';
import {hongjiPlaza} from './hongjiPlan.js';
import {westGardenPlan} from './westGarden.js';
import {albumStart,mapStart} from './viewStarts.js';
import {drive,transitSetup,transitFrame,transitState,halt,changeRide,resetRide,lookAtRoad,rideEye,rideFov,driveStep,restoreView,startRoute,startBusLine,startStroll,strollStep,stopRoute,cruise,horn,toggleBusSeat,cycleBusSeat,boardFleetBusAction,fastForwardBusAction,toggleBusDeck,interactBusCabin,hijackPrompt} from './transit.js';
import {driverPath,driveOffset} from './drivePath.js';
import {byFrontage} from './frontageTraffic.js';
import {pedestrianReserve,railAt,departureAt as departureForDrive} from './town.js';
import {gateFor,routeSignals} from './trafficSignals.js';
import {trafficAudit,flowStats} from './flow.js';
import {visitorStats,visitorAudit} from './visitors.js';
import {vehicleFrame,hideRigs,toggleHands,handsVisible} from './vehicles.js';
import {initSeasons,changeSeason,selectSeason,atmosphereState,seasonFrame,mallCover} from './seasons.js';
import {initViewRig,toggleView,cameraRig,cameraState,chaseActive,wantsChase,travellerFrame,hideTraveller,setPhotoCamera,photoCameraActive} from './viewRig.js';
import {setActorPhotoPose,poseActorForPhoto} from './character.js';
import {parkedView,boardRide,boardScenic,scenicHere,fireNitroAction,fireMiniAction,callKey,callMenu,ignorePickup} from './transit.js';
import {triggerNitro,triggerMiniBoost,toggleWheelie,sportStep} from './rideSport.js';
import {initWeather,selectWeather,cycleWeather,weatherState,weatherFrame} from './weather.js';
import {createScenicRide,scenicBoard,scenicStep,scenicPause,scenicDisembark,scenicState,scenicCommentary} from './scenicTransit.js';
import {parkedSolid} from './parking.js';
import {ensureSites,sitesFrame,siteStats,prepareCity,siteBlocked,zoneName,platforms,namedRooms,siteJumps} from './landmarks.js';
import {D as district,onRoad,bin,d2,landAt,places,sites,siteAt,withinSchool,collisionCity,closestRoad,driveRoute,streets as cityRoads,turnLanes,routeSample,vertices} from './town.js';
import {onDeck} from './defengGrade.js';
import {eastOnBridge} from './eastFootPlan.js';
import {initAvatar,avatarState,openAvatar,closeAvatar,avatarOpen} from './avatar.js';
import {initShare,openShare,closeShare,shareOpen,listGallery,openGalleryPhoto,deleteGalleryPhoto} from './share.js';
import {initPhone,openPhone,closePhone,phoneOpen,setPhoneEnvironment} from './phone.js';
import {initPhotoMode,openPhotoMode,closePhotoMode,photoModeOpen,photoModeFrame} from './photoMode.js';
import {initLoadingGame,setLoadingProgress,notifyLoadingReady,openLoadingMiniGame,disposeLoadingGame,waitForLoadingFrame} from './loadingGame.js';
import {initFishing,fishingFrame,fishingPrompt,startFishing,stopFishing,fishingActive,openFishingHub,fishingState,handleFishingKey,handleFishingPointer,grantFishingReward,spendFishingCoins} from './fishing.js';
import {initNpcs,npcsFrame,nearestNpc,talkToNpc,closeNpcDialog,npcDialogOpen,openNpcDirectory,npcState,handleNpcKey} from './npcs.js';
import {initNpcAmbient,ambientNpcFrame,waveAtPassersby} from './npcAmbient.js';
import {initViralEngines,viralFrame,openPassportReport,openCapsuleCreator,openChalkboard,toggleRoamRecorder,isRecording,viralOverlayOpen,viralState,showEntryMoodCard,createCapsuleUrl,parseCapsuleHash} from './viralEngines.js';
import {librarySpotAt,interactLibrarySpot,libraryModalOpen,closeLibraryModal,libraryState} from './eastLibrary.js';
import {initCityFun,cityFunFrame,openFunHub,closeFunHub,funModalOpen,cityFunState,triggerCityEvent,notifyPhotoTaken} from './cityFun.js';
import {initCityRaces,cityRacesFrame,openRaceHub,closeRaceHub,startRace,abortRace,raceModalOpen,raceActive,cityRacesState} from './cityRaces.js';
import {initDafengLife,dafengLifeFrame,openLifeHub,closeLifeHub,lifeModalOpen,launchSkyLantern,launchRiverLantern,triggerFireworksShow,dafengLifeState} from './dafengLife.js';
import {initCompanion,companionFrame,setCompanion,openPetPicker,closePetPicker,petModalOpen,companionState} from './companionPets.js';
import {initUxGuide,uxGuideFrame,openQualityModal,closeQualityModal,qualityModalOpen,uxGuideState,setQualityTier} from './uxGuide.js';
import {openSaveCodeModal,closeSaveCodeModal,saveCodeModalOpen,exportSaveCode,importSaveCode} from './saveCode.js';
import {initWorldToys,worldToysFrame,openWorldToys,closeWorldToys,worldToysModalOpen,worldToysGravityScale,worldToysPlayerScale,worldToysState,spawnJumpPad,spawnSceneProp,burstBubbles,setLowGravity,setPlayerScale,setAmbientMagic} from './worldToys.js';
import {initWaterCraft,waterCraftFrame,launchWaterCraft,dismountWaterCraft,waterCraftActive,waterCraftModalOpen,openWaterCraftHub,closeWaterCraftHub,handleWaterCraftKey,waterCraftState} from './waterCraft.js';
import {initSkyGlider,skyGliderFrame,startSkydive,tryDeployGlider,stopSkyGlider,skyGliderActive,skyGliderModalOpen,openSkyGliderHub,closeSkyGliderHub,handleSkyGliderKey,skyGliderState} from './skyGlider.js';
import {initCrazyGigs,crazyGigsFrame,openCrazyGigsHub,closeCrazyGigsHub,crazyGigsModalOpen,crazyGigsActive,startCrazyDelivery,stopCrazyDelivery,boardHotAirBalloon,dismountBalloon,openRhythmParty,handleCrazyGigsKey,crazyGigsState} from './crazyGigs.js';
import {initNightlife,nightlifeFrame,openNightlifeHub,closeNightlifeHub,nightlifeModalOpen,nightlifeState} from './nightlife.js';
import {initDafengTycoon,dafengTycoonFrame,openTycoonHub,closeTycoonHub,tycoonModalOpen,collectAllRevenue,dafengTycoonState} from './dafengTycoon.js';
import {initGuandan,openGuandan,closeGuandan,guandanModalOpen,guandanState} from './guandan.js';
import {initMidnightClub,midnightClubFrame,openMidnightClubHub,closeMidnightClubHub,midnightModalOpen,startMidnightPursuit,stopMidnightPursuit,midnightClubState} from './midnightClub.js';
import {initCityRomance,cityRomanceFrame,openRomanceHub,closeRomanceHub,romanceModalOpen,startScenicDate,cityRomanceState} from './cityRomance.js';
import {initCityChaos,cityChaosFrame,openCityChaosHub,closeCityChaosHub,chaosModalOpen,chaosTimeScale,chaosSpeedScale,setBulletTime,setFlashSpeed,spawnGiantBall,setSkyWonder,cityChaosState} from './cityChaos.js';
import {initDafengArcade,openArcadeHub,closeArcadeHub,arcadeModalOpen,dafengArcadeState} from './dafengArcade.js';
import {initDroneStudio,droneFrame,launchDrone,stopDrone,droneActive,setDroneAutoMode,handleDroneKey,droneStudioState} from './droneStudio.js';
function locality(x,z){
 if(onDeck(x,z))return '德丰大桥 · 疏港运河';
 if(eastOnBridge(x,z))return '五一路西岸 · 人行桥';
 if(withinSchool(x,z)||sites.fz.gap(x,z)<.1)return area(x,z);
 if(x>5655&&x<5743&&z>392&&z<431&&p.h<.5&&!onRoad(x,z))return '大丰博物馆 · 外景';
 const here=siteAt(x,z);if(here)return zoneName(x,z,p.h)||here.name;
 if(Math.abs(x-2706.65)<3.36&&z>=823.4&&z<878.38)return '大华路 · 人行桥';
 if(x>2625&&x<2656&&z>824.8&&z<873.9)return '人民桥 · 二卯酉河';
 if(z>810.1&&z<823.55&&x>2654&&x<2881.5)return '大华路商业街';
 if(x>2874&&x<2890&&z>483&&z<816)return '军政巷';
 if(x>2756&&x<2829&&z>660&&z<730&&inPoly(x,z,hongjiPlaza))return '鸿基汇金广场';
 if(x>2714&&x<2876&&z>637&&z<=810.1)return '鸿基汇金购物公园';
 if(x>160&&x<402&&z>24&&z<222&&inPoly(x,z,westGardenPlan.outline))return westGardenPlan.name;
 const a=closestRoad(x,z,false);
 return a&&a.d<40?a.e.name:z<-2600?'北行 · 田野':'大丰城区'
}
const $=id=>document.getElementById(id);
const world=$('world'),map=$('mapPanel'),help=$('helpPanel'),hint=$('hints');
const mobile=matchMedia('(pointer:coarse)').matches,reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
const held=new Set(),keys={x:0,z:0},p={x:0,z:0,h:0,yaw:0,pitch:0,vx:0,vz:0,vy:0,air:false,walking:false,run:false,walk:0,gait:0,rise:0,eye:1.72};
const index=new Map(),bankIndex=new Map(),cell=8,poolBoxes=[];
let lock=false,visibleHUD=true,control=null,padId=null,toastID,animID,lastRAF=0,played=false,fast=false,sound=false,dir0=1e7,currentPlace='',drawAt=0,dirty=true,graphicsReady=false,fishingPointerDown=false,fishPromptEl=null,fishPromptText='',npcPromptEl=null,npcPromptText='',npcPromptTarget=null,libPromptEl=null,libPromptText='',libPromptTarget=null;
const directory=$('roomPanel'),paper=$('paperPanel'),city=$('cityPanel'),lift=$('liftPanel'),avatar=$('avatarPanel'),share=$('sharePanel'),phone=$('phonePanel'),panels=[map,help,directory,paper,city,lift,avatar,share,phone];
const active=()=>map.open||help.open||directory.open||paper.open||city.open||lift.open||avatar.open||share.open||phone.open||photoModeOpen()||fishingActive()||npcDialogOpen()||viralOverlayOpen()||libraryModalOpen()||funModalOpen()||raceModalOpen()||lifeModalOpen()||petModalOpen()||qualityModalOpen()||saveCodeModalOpen()||worldToysModalOpen()||waterCraftModalOpen()||skyGliderModalOpen()||crazyGigsModalOpen()||nightlifeModalOpen()||tycoonModalOpen()||guandanModalOpen()||midnightModalOpen()||romanceModalOpen()||chaosModalOpen()||arcadeModalOpen();
function setIcon(id,s,label,key){
 const e=$(id);e.querySelector('use').setAttribute('href','#i-'+s);e.title=label+(key?' ('+key+')':'');e.setAttribute('aria-label',label)
}
function toast(text,ms=1850){
 $('toast').textContent=text;$('toast').classList.add('show');clearTimeout(toastID);
 toastID=setTimeout(()=>$('toast').classList.remove('show'),ms)
}
function progressed(){
 if(played)return;played=true;hint.classList.add('gone');$('touchHint').classList.add('gone')
}
function unlock(){if(document.pointerLockElement)document.exitPointerLock()}
function resetControls(){
 halt();cancelLook();
 if(fishingPointerDown){fishingPointerDown=false;handleFishingPointer(false)}
 held.clear();keys.x=keys.z=0;control=null;padId=null;
 p.vx=p.vz=0;p.walking=p.run=false;
 $('thumb').style.transform='none'
}
function screen(mode){
 if(!$('callRide').hidden)callMenu(false);
 if(p.climbing&&mode&&mode!=='help'){toast('先翻过墙，或退回地面',1200);return}
 const walk=directory.open||map.open?walkingMode():!!guideState();
 if(photoModeOpen()&&mode!=='photo')closePhotoMode({silent:true});
 if(npcDialogOpen())closeNpcDialog();
 if(libraryModalOpen())closeLibraryModal();
 if(funModalOpen())closeFunHub();
 if(raceModalOpen())closeRaceHub(true);
 if(lifeModalOpen())closeLifeHub();
 if(petModalOpen())closePetPicker();
 if(qualityModalOpen())closeQualityModal();
 if(saveCodeModalOpen())closeSaveCodeModal();
 if(worldToysModalOpen())closeWorldToys();
 if(waterCraftModalOpen())closeWaterCraftHub();
 if(skyGliderModalOpen())closeSkyGliderHub(true);
 if(crazyGigsModalOpen())closeCrazyGigsHub(true);
 if(nightlifeModalOpen())closeNightlifeHub();
 if(tycoonModalOpen())closeTycoonHub();
 if(guandanModalOpen())closeGuandan();
 if(midnightModalOpen())closeMidnightClubHub();
 if(romanceModalOpen())closeRomanceHub();
 if(chaosModalOpen())closeCityChaosHub();
 if(arcadeModalOpen())closeArcadeHub();
 resetControls();unlock();for(let panel of panels)if(panel.open)panel.close();
 if(mode==='city'||mode==='visit')showCity(mode==='visit');
 else if(mode==='map'){wayMode(walk);mapPosition(p);map.showModal();$(walkingMode()?'walkMode':'quickMode').focus({preventScroll:true})}
 else if(mode==='rooms'){openDirectory(walk);directory.showModal();$(walk?'walkRoom':'instantRoom').focus({preventScroll:true})}
 else if(mode==='paper'){paper.showModal();$('flipPaper')?.focus({preventScroll:true})}
 else if(mode==='help')help.showModal();
 else if(mode==='lift')lift.showModal();
 else if(mode!=='photo')world.focus({preventScroll:true});dirty=true
}
function otherLocation(){const a=siteAt(p.x,p.z);return a&&a.id!=='fz'?a:null}
function roomOrSite(){
 if(city.open&&cityStatus().inside){screen('');return}
 if(otherLocation())screen('visit');else togglePanel('rooms')
}
function togglePanel(which){
 const already=which==='map'?map.open:which==='city'?city.open:which==='rooms'?directory.open:help.open;
 screen(already?'':which)
}
function populate(){
 for(let p of pools){
  const xs=p.map(k=>k[0]),zs=p.map(k=>k[1]);poolBoxes.push([Math.min(...xs),Math.max(...xs),Math.min(...zs),Math.max(...zs),p]);
  for(let i=0;i<p.length;i++){
   const [x,z]=p[i],[u,v]=p[(i+1)%p.length],dx=u-x,dz=v-z;
   const edge={x,z,dx,dz,inv:1/Math.max(.00001,dx*dx+dz*dz)};
   for(let a=Math.floor((Math.min(x,u)-1)/cell);a<=Math.floor((Math.max(x,u)+1)/cell);a++)
    for(let b=Math.floor((Math.min(z,v)-1)/cell);b<=Math.floor((Math.max(z,v)+1)/cell);b++){
     const key=a*1000+b;if(!bankIndex.has(key))bankIndex.set(key,[]);bankIndex.get(key).push(edge)
    }
  }
 }
 for(let a of collisions){
  let r=a.r||a.a,s=a.r||a.b;
  for(let j=Math.floor((a.x-r-1)/cell);j<=Math.floor((a.x+r+1)/cell);j++)for(let k=Math.floor((a.z-s-1)/cell);k<=Math.floor((a.z+s+1)/cell);k++){
   const key=j*1000+k;if(!index.has(key))index.set(key,[]);index.get(key).push(a)
  }
 }
}
// Clearance for a complete orbit, not a single ray. A classroom pillar
// changing sides as the player turns must not cut several metres of boom.
function schoolOrbit(p){
 if(!withinSchool(p.x,p.z))return Infinity;
 let free=4.74;
 const floor=p.h;
 for(let i=Math.floor((p.x-4.8)/cell);i<=Math.floor((p.x+4.8)/cell);i++)
 for(let j=Math.floor((p.z-4.8)/cell);j<=Math.floor((p.z+4.8)/cell);j++){
  const list=index.get(i*1000+j);if(!list)continue;
  for(const b of list){
   if(b.top<floor+.14||b.base>floor+2.7||b.climbTop)continue;
   const x=Math.abs(p.x-b.x),z=Math.abs(p.z-b.z);
   const r=b.r?Math.hypot(x,z)-b.r:Math.hypot(Math.max(0,x-b.a),Math.max(0,z-b.b));
   free=Math.min(free,r)
  }
 }
 return free
}
function collides(x,z,h,r=.325,ignoreParked=0){
 if((drive.parked[1]||drive.parked[2])&&parkedSolid(x,z,h,r,ignoreParked))return true;
 if(!withinSchool(x,z)&&(collisionCity(x,z,r,h)||siteBlocked(x,z,h,r)))return true;
 const id=Math.floor(x/cell)*1000+Math.floor(z/cell),near=index.get(id)||[];
 for(let a of near){
  if(h>a.top-.015||h+1.70<a.base)continue;
  const dx=Math.abs(x-a.x),dz=Math.abs(z-a.z);
  if(a.r){if(dx*dx+dz*dz<(a.r+r)**2)return true}
  else if(dx<a.a+r&&dz<a.b+r)return true
 }
 // A radius, not just a point-in-polygon test: leave room for feet on
 // curved shores, including when route simplification skims a tangent.
 const bank=bankIndex.get(id);
 if(bank&&groundHeight(x,z)<.13){
  const pad=Math.max(.05,.214+(r-.325)*2);
  for(const a of bank){
   const dx=x-a.x,dz=z-a.z,t=clamp((dx*a.dx+dz*a.dz)*a.inv,0,1);
   if((dx-a.dx*t)**2+(dz-a.dz*t)**2<pad*pad)return true
  }
 }
 for(let [l,e,n,s,pool] of poolBoxes)if(x>=l&&x<=e&&z>=n&&z<=s&&inPoly(x,z,pool)&&groundHeight(x,z)<.13)return true;
 return false
}
function support(x,z,h){
 let value=groundHeight(x,z,h);
 if(p.vy<=0){
  const roof=roofSupportAt(x,z,h);
  if(roof>value)value=roof;
 }
 if(h<.32||p.vy>0)return value;
 const near=index.get(Math.floor(x/cell)*1000+Math.floor(z/cell))||[];
 for(const a of near){
  if(a.top-Math.max(0,a.base)>1.26||h<a.top-.03)continue;
  let dx=Math.abs(x-a.x),dz=Math.abs(z-a.z);
  if(a.r?dx*dx+dz*dz<(a.r+.322)**2:dx<a.a+.322&&dz<a.b+.322)value=Math.max(value,a.top)
 }
 return value;
}
function travel(q){
 stand();
 if((map.open||directory.open)&&walkingMode()){
  screen('');progressed();if(sites.fz.gap(p.x,p.z)>0)snap(points[0],true);else resetRide();
  beginGuide(p,q);dirty=true
 }else requestJump(q)
}
function localWalk(q){
 if(drive.mode||p.air){screen('');toast('请在地面停稳后再开始步行引导');return}
 stand();screen('');progressed();resetRide();
 beginGuide(p,{...q,name:q.caption||q.name,way:isVenue(sites[q.site])?'venue':'park'});dirty=true
}
function unstuckPlayer(){
 if(waterCraftActive())dismountWaterCraft();
 if(skyGliderActive())stopSkyGlider({silent:true});
 if(crazyGigsState().balloon?.riding)dismountBalloon(true);
 if(droneActive())stopDrone({silent:true});
 if(fishingActive())stopFishing();
 if(p.climbing)resetClimb(p);
 if(drive.mode)resetRide();
 liftCancel();stand(false);endGuide();screen('');resetControls();
 const near=closestRoad(p.x,p.z,false)||closestRoad(p.x,p.z,true);
 const base=near?{x:near.x,z:near.z}:points[0];
 let tx=base.x,tz=base.z,th=groundHeight(tx,tz,0),found=!wet(tx,tz,.38)&&!collides(tx,tz,th);
 if(!found){
  search:for(let r=.6;r<=16;r+=.8)for(let n=0;n<16;n++){
   const x=base.x+r*Math.sin(n*PI/8),z=base.z+r*Math.cos(n*PI/8),h=groundHeight(x,z,0);
   if(!wet(x,z,.38)&&!collides(x,z,h)){tx=x;tz=z;th=h;found=true;break search}
  }
 }
 if(!found){tx=points[0].x;tz=points[0].z;th=groundHeight(tx,tz,0)}
 Object.assign(p,{x:tx,z:tz,h:th,vx:0,vz:0,vy:0,air:false,walking:false,run:false});
 dirty=true;sync(0);
 toast('已脱离卡点，回到最近安全路面',2200)
}
function isPlayerIndoors(){
 const {x,z,h}=p,place=siteAt(x,z),id=place?.id;
 if(roomAt(x,z,h))return true;
 if(!place)return false;
 const q=place.local(x,z),X=Math.abs(q.x),Z=q.z;
 if(id==='fz'&&x>-233.4&&x<-182.6&&z>-133.18&&z<-76.5)return true;
 if(id==='lib'&&h>.27&&Z<=1.4)return true;
 if((id==='ml'||id==='wy')&&(theatreAt(p)||mallCover(place,q.x,Z,h)||(id==='wy'&&h<-1.35)))return true;
 if(id==='rt'&&(place.westStores?.some(a=>Math.abs(a.x-q.x)<a.w*.5&&Math.abs(a.z-Z)<a.d*.5)||(X<61.7&&Z<-22&&Z>-117)))return true;
 if(id==='hs'&&place.district.footprints.some(b=>Math.abs(x-b.x)<b.w*.5&&Math.abs(z-b.z)<b.d*.5))return true;
 if(id==='xf'||id==='jf'){const here=zoneName(x,z,h);if(here!==place.name&&!['运动场','篮球场'].includes(here))return true}
 return false
}
function triggerInteract(){
 if(active()||transfer||!sim.ready)return false;
 if(drive.mode===3){horn();return true}
 if(!horn()&&!boardFleetBusAction()&&!boardRide()&&!boardScenic()){
  const near=!drive.mode&&!p.air&&!p.climbing?nearestNpc(p,3.8):null;
  const libSpot=!near&&!drive.mode&&!p.air&&!p.climbing?librarySpotAt(p):null;
  if(near){resetControls();unlock();talkToNpc(near.npc);return true}
  if(libSpot){resetControls();unlock();interactLibrarySpot(libSpot,{toast});return true}
  if(!drive.mode&&fishingPrompt(p)){startFishing(p);return true}
  takeBook();return true
 }
 return true
}
function cancelGuide(){if(drive.nav||drive.beacon||drive.busWait)stopRoute();else if(!$('findRide').hidden)ignorePickup();if(guideState()){endGuide();toast('已结束步行引导',1150);dirty=true}}
function keepView(){
 const r=roomAt(p.x,p.z,p.h);
 return savePoint(p,sim.phase,r?r.name+' · '+r.floor+'楼':locality(p.x,p.z),!!seatedEye(),drive,sim.season,wantsChase(),!!seatedEye()?.dining)
}
// Keep a synchronous path for a continuous walk or the internal stepper.
 // A cold map jump first gives the browser a chance to paint the veil.
function requestJump(q){
 if(!q)return;
 const far=Math.hypot(p.x-q.x,p.z-q.z)>365;
 if(!far)return snap(q);
 const dest=siteAt(q.x,q.z,1.8);
 // The player can inspect a specific floor before leaving the map. Its
 // collisions are then already available; adjacent districts can wait.
 if(!dest||dest.root||dest.id==='fz')return snap(q,false,true);
 screen('');resetControls();progressed();endGuide();stand(false);
 showTransfer(q);pendingJump={...q}
}
function snap(q,instant=false,localOnly=false){
 if(waterCraftActive())dismountWaterCraft();
 if(skyGliderActive())stopSkyGlider({silent:true});
 if(crazyGigsState().balloon?.riding)dismountBalloon(true);
 if(droneActive())stopDrone();
 resetClimb(p);
 liftCancel();
 const far=Math.hypot(p.x-q.x,p.z-q.z)>365;
 clearTimeout(toastID);$('toast').classList.remove('show');
 stand(false);endGuide();resetRide();screen('');resetControls();
 if(!localOnly)ensureSites(q.x,q.z);
 if([0,1,2,3].includes(q.season)&&q.season!==sim.season)selectSeason(q.season,true);
 if([0,1,2].includes(q.savedPhase)&&q.savedPhase!==sim.phase)changeLight(q.savedPhase);
 Object.assign(p,{x:q.x,z:q.z,h:0,vx:0,vy:0,vz:0,walk:0,gait:0,rise:0,yaw:q.yaw,pitch:q.pitch,air:false});
 p.h=groundHeight(q.x,q.z,q.level||0);
 if(collides(p.x,p.z,p.h)){
  search:for(let r=.45;r<=10;r+=.5)for(let n=0;n<16;n++){let x=q.x+r*Math.sin(n*PI/8),z=q.z+r*Math.cos(n*PI/8),level=groundHeight(x,z,q.level||0);if(!collides(x,z,level)&&Math.abs(level-(q.level||0))<.79){p.x=x;p.z=z;p.h=level;break search}}
 }
 if(typeof q.chase==='boolean')toggleView(q.chase,true);
 if(q.ride)parkedView(q);
 if(!instant){
  progressed();
  if(far)showTransfer();
  else if(!reduced&&!software&&!transfer){
   $('fade').classList.add('on');clearTimeout(animID);animID=setTimeout(()=>$('fade').classList.remove('on'),78)
  }
 }
 dirty=true;sync(0);
 if(q.seat&&!drive.mode&&(roomAt(p.x,p.z,p.h)||theatreAt(p)||benchAt(p)||diningAt(p))){
  toggleSeat();p.yaw=q.yaw;p.pitch=q.pitch;sync(0)
 }
}
// The visible world changes only after collision, all nearby street layers,
 // and the first render at the destination are ready, including a 360° turn.
let transfer=0,pendingJump=null;
function showTransfer(q=p){
 const el=$('fade');
 clearTimeout(animID);el.classList.remove('on');
 const dest=siteAt(q.x,q.z,2);
 $('transferTarget').textContent='正在前往 · '+(dest?.name||locality(q.x,q.z));
 el.classList.add('travelling');transfer=2
}
async function finishTransfer(){
 transfer=3;
 try{
  if(pendingJump){const q=pendingJump;pendingJump=null;snap(q,true)}
  sync(0);prepareFrame(true,true);
  await readyPrograms();
  paint(true);
  await new Promise(resolve=>requestAnimationFrame(resolve))
 }catch(err){
  console.error(err);toast('场景准备未完成，请按 R 回到南门重试')
 }finally{
  transfer=0;$('fade').classList.remove('travelling');lastRAF=performance.now();
  requestAnimationFrame(frame)
 }
}
function setView(){
 showTrail(visibleHUD);dirty=true;
 $('hud').classList.toggle('hidden',!visibleHUD);
 if(!visibleHUD)toast('已隐藏界面 · 按 H 恢复',1400)
}
let clockAnim=null;
function syncSunIcon(){
 const times=['白天','黄昏','夜晚'],cur=sim.phase||0;
 setIcon('sunBtn',['sun','set','moon'][cur],'切换到'+times[(cur+1)%3],'T')
}
function animateClockTo(targetMinutes,label=''){
 const start=getClockMinutes(),end=((targetMinutes%1440)+1440)%1440;
 let delta=end-start;
 if(delta>720)delta-=1440;
 else if(delta<-720)delta+=1440;
 if(reduced||Math.abs(delta)<1.5){
  clockAnim=null;setClockMinutes(end);syncSunIcon();dirty=true;
  if(label)toast(label,1250);return
 }
 clockAnim={start,delta,t:0,dur:.75};
 if(label)toast(label,1250);dirty=true
}
function stepClockAnim(dt){
 if(!clockAnim)return;
 clockAnim.t=Math.min(1,clockAnim.t+dt/clockAnim.dur);
 const u=clockAnim.t,e=u<.5?2*u*u:1-Math.pow(-2*u+2,2)/2;
 setClockMinutes(clockAnim.start+clockAnim.delta*e);
 syncSunIcon();dirty=true;
 if(clockAnim.t>=1)clockAnim=null
}
function sunToggle(){changeLight((sim.phase+1)%3)}
function changeLight(next){
 const presets=seasonLightPresets(sim.season);
 // 3-step cycle (0: day, 1: dusk, 2: night) maps onto season-aware presets
 const target=next===0?(presets.noon??750):next===1?(presets.sunset??1060):(presets.night??1320);
 const label=next===1?'橘海黄昏':next===0?'晴朗白天':'星夜灯火';
 animateClockTo(target,label)
}
function applyTimePreset(idx){
 const presets=seasonLightPresets(sim.season);
 const list=[
  [presets.sunrise??390,'日出晨光'],
  [presets.noon??750,'晴朗正午'],
  [presets.sunset??1060,'橘海黄昏'],
  [presets.night??1320,'星夜灯火']
 ];
 const [m,label]=list[idx]||list[1];
 animateClockTo(m,label)
}
function scrubClockMinutes(min){
 clockAnim=null;setClockMinutes(min);syncSunIcon();dirty=true
}
const soundKey='dafeng.public.volume';
let autoAudio=true;
function soundToggle(quiet=false){
 try{
  sound=toggleSound();autoAudio=false;
  setIcon('audioBtn',sound?'sound':'mute',sound?'关闭游戏声音':'开启游戏声音','V');
  for(let id of ['audioBtn','soundSetting'])$(id).setAttribute('aria-pressed',String(sound));
  if(!quiet){
   try{localStorage.setItem(soundKey+'.mute',sound?'0':'1')}catch{}
   if(!help.open)toast(sound?'游戏声音已开启':'游戏声音已关闭',1100)
  }
  if(sound)soundscape(0,drive.mode)
 }catch{if(!quiet)toast('此浏览器不支持游戏声音')}
}
function audioControls(){
 const dial=$('volume');
 try{
  const value=parseInt(localStorage.getItem(soundKey),10);
  if(Number.isFinite(value)&&value>=1&&value<=100)dial.value=value;
  autoAudio=localStorage.getItem(soundKey+'.mute')!=='1'
 }catch{}
 function apply(){setVolume(+dial.value/100);$('volumeRead').textContent=dial.value+'%'}
 apply();dial.oninput=()=>{
  apply();if(!sound)soundToggle();
  try{localStorage.setItem(soundKey,dial.value)}catch{}
 };
 const activate=e=>{if(e.isTrusted&&autoAudio&&!sound)soundToggle(true)};
 window.addEventListener('keydown',e=>{
  if(!active()&&!e.ctrlKey&&!e.altKey&&!e.metaKey&&/^(Key[WASDQOXYZ]|Space)$/.test(e.code))activate(e)
 },true);
 window.addEventListener('pointerdown',e=>{
  if(e.target?.closest?.('#world,#pad,#rideCycle,#rideBell,#cruiseBtn,#hallWalk,#hallExit,#scenicDrive,#walkMarket,#walkAlleys,#startNav,#goHere,#runBtn,#jumpBtn'))activate(e)
 },true);
 $('soundSetting').onclick=$('audioBtn').onclick=()=>soundToggle()
}
function qualityToggle(){
 if(!sim.maxQuality){toast('当前设备使用流畅模式');return}
 sim.quality=(sim.quality+1)%(sim.maxQuality+1);
 const label=['流畅','精细','极致'][sim.quality];
 $('qualityBtn').textContent=label;resize();dirty=true;if(!active())toast('画面质感 · '+label)
}
function fullToggle(){
 try{
  if(document.fullscreenElement)document.exitFullscreen().catch(()=>{});
  else if(document.documentElement.requestFullscreen)document.documentElement.requestFullscreen().catch(()=>toast('当前窗口不支持全屏'));
  else toast('当前浏览器不支持全屏')
 }catch{toast('当前窗口不支持全屏')}
}
function capturePhoto(){
 return new Promise(resolve=>{
  if(!graphicsReady){resolve(null);return}
  const oldHUD=visibleHUD;screen('');showTrail(false);paint(true);
  world.toBlob(b=>{showTrail(oldHUD);dirty=true;resolve(b)},'image/png')
 })
}
function photo(){capturePhoto().then(b=>{
  if(!b)return toast('保存失败，请重试');
  const a=document.createElement('a'),url=URL.createObjectURL(b);a.href=url;a.download='大丰漫游-'+locality(p.x,p.z)+'-'+Date.now()+'.png';a.click();
  setTimeout(()=>URL.revokeObjectURL(url),15000);toast('已生成照片')
 })}
function rotate(dx,dy,k=.0031){
 if(queueLook(dx,dy,k,drive.mode,lock))dirty=true
}
// Mix the local acoustic environment at control rate rather than per pixel.
function soundscape(distance,ride,landed=false){
 if(!sound)return;
 if(ride){ambientZone(ride===3?'bus':ride===2?'car':'cycle',sim.night);return}
 const {x,z,h}=p,place=siteAt(x,z),id=place?.id;
 let kind='open',inside=0,grass=false;
 if(id==='fz'||withinSchool(x,z)){
  const venue=x>-233.4&&x<-182.6&&z>-133.18&&z<-76.5;
  inside=roomAt(x,z,h)?1:venue?2:0;
  grass=!inside&&h<.14&&distance>0&&(sportGrass(x,z)??(Math.abs(x)>42&&!roads.some(([a,b,w,d])=>inBox(x,z,a,b,w,d))));
  kind=inside===1?'class':inside===2?'sports':'school';
  if(!inside&&(x<-50&&x>-155&&z>-80&&z<-8||z<-303&&x>-114&&x<89))kind='shore'
 }else if(place){
  const q=place.local(x,z),X=Math.abs(q.x),Z=q.z;
  if(id==='hd'){
   kind=Z<-228?'shore':Z> -14?'road':'gardenPath'
  }
  else if(id==='lib'){inside=h>.27&&Z<=1.4?1:0;kind=inside?'library':'plaza'}
  else if(id==='jy')kind=Z>3?'road':'gardenPath';
  else if(id==='xq')kind=onRoad(x,z,1.2)?'road':'gardenPath';
  else if(id==='hs'){
   const b=place.district.footprints.find(b=>Math.abs(x-b.x)<b.w*.5&&Math.abs(z-b.z)<b.d*.5);
   kind=b?['market','annex'].includes(b.kind)?'bazaar':'shop':onRoad(x,z,1.47)?'road':'plaza';if(b)inside=3
  }
  else if(id==='xy'){
   const under=place.xyBays?.some(b=>Math.abs(q.x-b.x)<b.w*.5&&Math.abs(Z-b.z)<b.d*.5);
   kind=under?'landing':Z>4?'road':'plaza';inside=under?4:0
  }
  else if(id==='yx'||id==='sd'||id==='sa'){
   kind=place.parkFloor?.(q.x,Z)||'shore';grass=kind==='meadow';
  }
  else if(id==='hh')kind=Math.abs(Z+104)<32||Z<-188&&Z> -276&&X<166?'garden':'gardenPath';
  else if(id==='xf'||id==='jf'){
   let here=zoneName(x,z,h);
   if(here!==place.name&&!['运动场','篮球场'].includes(here)){inside=1;kind='class'}
   else {kind='school';grass=!!place.schoolGrass?.(x,z)}
  }else if(id==='rt'&&place.westStores?.some(a=>Math.abs(a.x-q.x)<a.w*.5&&Math.abs(a.z-Z)<a.d*.5)){kind='shop';inside=3}
  else if(id==='rt'&&X<61.7&&Z<-22&&Z>-117){kind=Z>-38.15?'checkout':'market';inside=3}
  else if((id==='wy'||id==='ml')&&theatreAt(p)){kind=id==='wy'?'cinemaDay':'cinemaDusk';inside=3}
  else if(id==='wy'&&h< -1.35){kind=Z> -56?'checkout':'market';inside=3}
  else if((id==='ml'||id==='wy')&&mallCover(place,q.x,Z,h)){kind='mall';inside=3}
  else kind='plaza'
 }else{
  const road=onRoad(x,z,6.4);
  const riverside=bin(x,z).rivers.some(e=>d2(e,x,z)<(e.w*.5+9.8)**2);
  kind=riverside?'river':road?'road':'open';
  grass=distance>0&&!road&&!riverside&&landAt(x,z)!==1
 }
 ambientZone(kind,sim.night);soundStep(p.air?0:distance,p.run,grass,inside,p.gait,p.rise,landed)
}
function streetGlide(p,x,z){
 const R=.325,dx=x-p.x,dz=z-p.z;
 if(chWalk(p.x,p.z)&&wet(x,z,R))return chEdgeSlide(x,z,R);
 for(const b of bin(x,z).buildings){
  if(!b.outline||Math.abs(x-b.x)>b.w*.5+R||Math.abs(z-b.z)>b.d*.5+R)continue;
  const L=b.outline;
  for(let j=L.length-1,i=0;i<L.length;j=i++){
   const [X,Z]=L[j],u=L[i][0]-X,v=L[i][1]-Z,ll=u*u+v*v;
   if(ll<1e-8)continue;
   const along=(x-X)*u+(z-Z)*v;if(along<=0||along>=ll)continue;
   const side=(z-Z)*u-(x-X)*v,prev=(p.z-Z)*u-(p.x-X)*v;
   if(side*side>=R*R*ll||Math.abs(side)>=Math.abs(prev))continue;
   // Slide only with the tangential part of the requested motion. Retain
   // the final fraction of the approach so diagonal rails don't feel sticky.
   const gap=Math.max(0,Math.abs(prev)-(R+.0003)*Math.sqrt(ll));
   const a=clamp(gap/(Math.abs(prev-side)||1),0,1);
   const s=(dx*u+dz*v)/ll*(1-a);
   return {x:p.x+a*dx+u*s,z:p.z+a*dz+v*s}
  }
 }
 return null
}
function jumpOrClimb(touch=false){
 if(active()||transfer||!sim.ready||drive.mode)return;
 if(p.climbing){directClimb(p,1);return}
 if(seatedEye()){stand();return}
 if(p.air){
  if(autoGrabAirLedge(p,collides,groundHeight,wet)){
   if(!$('callRide').hidden)callMenu(false);
   dirty=true;progressed();return
  }
  if(!p.climbing&&!drive.mode&&!skyGliderActive()&&tryDeployGlider(p)){
   if(!$('callRide').hidden)callMenu(false);
   dirty=true;progressed();return
  }
  return
 }
 const edge=ledgeAt(p);
 if(edge){
  if(!beginClimb(p,edge,collides,groundHeight,wet)){toast('墙顶或另一侧没有足够的落脚空间',1480);return}
  if(!$('callRide').hidden)callMenu(false);
  if(drive.nav?.stroll||drive.nav?.indoor||drive.nav?.boarding)stopRoute(true);
  if(guideState())endGuide()
 }else{p.vy=5.62;p.air=true}
 dirty=true;progressed()
}
function step(dt,lookDt=dt){
 if(active()||!sim.ready||dt<=0)return;
 sim.time+=dt;
 busFleetFrame(dt,p,drive);
 if(liftMotion(dt)){soundscape(0,0);dirty=true;return}
 let oldX=p.x,oldZ=p.z,oldH=p.h,wasAir=p.air;
 const is=a=>+held.has(a);
 const u=is('ArrowRight')-is('ArrowLeft'),v=is('ArrowUp')-is('ArrowDown');
 // In a vehicle the arrow cluster belongs to steering/throttle, not camera
 // look. Walking keeps the existing arrow-key look controls.
 if(applyLook(p,drive,lookDt,drive.mode?0:u,drive.mode?0:v,lookAtRoad))dirty=true;
 if(updateClimb(p,dt,is('KeyW')-is('KeyS')-keys.z,climbSound)){
  soundscape(0,0,wasAir&&!p.air);dirty=true;return
 }
 if(drive.mode){
  const driveAx=is('ArrowRight')-is('ArrowLeft')+is('KeyD')-is('KeyA')+keys.x;
  const driveAz=is('ArrowUp')-is('ArrowDown')+is('KeyW')-is('KeyS')-keys.z;
  const driftKey=is('ShiftLeft')||is('ShiftRight');
  driveStep(dt,driveAx,driveAz,fast,is('Space'),0,0,driftKey,drive.mode===5?{ascend:is('Space'),descend:is('KeyC')||is('KeyQ'),boost:driftKey||is('ControlLeft')||is('ControlRight')}:null);
  soundscape(0,drive.mode);dirty=true;return
 }
 if(p.air&&!p.climbing&&(held.has('KeyW')||held.has('Space')||keys.z<-.3)){
  if(autoGrabAirLedge(p,collides,groundHeight,wet)){
   soundscape(0,0,false);dirty=true;return
  }
 }
 let ax=is('KeyD')-is('KeyA')+keys.x,az=is('KeyW')-is('KeyS')-keys.z;
 if(strollStep(dt,Math.abs(ax)+Math.abs(az)>.08,is('ShiftLeft')||is('ShiftRight')||fast)){
  walkingSound(oldX,oldZ,oldH,dt);dirty=true;return
 }
 if(seatedEye()&&(ax||az))stand();
 let mag=Math.max(1,Math.hypot(ax,az));ax/=mag;az/=mag;
 const quick=is('ShiftLeft')||is('ShiftRight')||fast;
 let speed=(quick?8.45:4.36)*chaosSpeedScale();
 let vx=(Math.sin(p.yaw)*az+Math.cos(p.yaw)*ax)*speed,vz=(-Math.cos(p.yaw)*az+Math.sin(p.yaw)*ax)*speed;
 const friction=1-Math.exp(-dt*(ax||az?14:24));
 p.vx+=(vx-p.vx)*friction;p.vz+=(vz-p.vz)*friction;
 // A long, nearly north/south lane still needs its small transverse
 // component. Damping that component each substep caused ~2 m of drift.
 if(!ax&&!az&&p.vx*p.vx+p.vz*p.vz<.004*.004)p.vx=p.vz=0;
 function move(axis,v){
  if(v===0)return;
  const x=axis==='x'?p.x+v*dt:p.x,z=axis==='z'?p.z+v*dt:p.z;
  const next=groundHeight(x,z,p.h);
  if(next-p.h>.5||collides(x,z,Math.max(next,p.h)))return;
  p[axis]+=v*dt
 }
 // Walking squarely against a *rotated* railing used to kill just one
 // axis, carrying the player sideways for as long as W was pressed. Use the
 // tangent only when a real polygon face is in the current swept circle.
 const nx=p.x+p.vx*dt,nz=p.z+p.vz*dt;
 const glide=(p.vx||p.vz)&&!withinSchool(nx,nz)&&streetGlide(p,nx,nz);
 if(glide){
  const floor=groundHeight(glide.x,glide.z,p.h);
  if(floor-p.h<=.5&&!collides(glide.x,glide.z,Math.max(floor,p.h))){
   p.x=glide.x;p.z=glide.z
  }
 }else{move('x',p.vx);move('z',p.vz)}
 let ground=support(p.x,p.z,p.h);
 if(ground<p.h-.4)p.air=true;
 if(p.air){
  p.vy-=19.5*worldToysGravityScale()*dt;p.h+=p.vy*dt;
  if(p.h<=ground){p.vy=0;p.air=false;p.h=ground}dirty=true
 }else p.h=ground;
 const dist=Math.hypot(p.x-oldX,p.z-oldZ);
 p.walking=dist>.0001;p.run=speed>6&&p.walking;
 if(dist>.00001){dirty=true;progressed();p.walk+=dist*(p.run?2.53:3.7)}
 walkingSound(oldX,oldZ,oldH,dt,wasAir&&!p.air)
}
function walkingSound(x,z,h,dt,landed=false){
 const d=Math.hypot(p.x-x,p.z-z),dy=p.h-h;
 const delta=Math.hypot(d,dy);
 const stride=p.run?2.185:Math.max(.742,Math.min(1.494,d/dt*.354));
 if(!p.air&&d>1e-6)p.gait+=delta*PI/stride;
 const grade=d>.001&&Math.abs(dy)<.105?clamp(dy/d,-1,1):0;
 p.rise+=(grade-p.rise)*(1-Math.exp(-dt*11));
 soundscape(p.air?0:d,0,landed)
}
function updateNpcPrompt(){
 const show=!active()&&!drive.mode&&!p.air&&!p.climbing&&!seatedEye()&&visibleHUD;
 const near=show?nearestNpc(p,3.8):null;
 npcPromptTarget=near?.npc||null;
 if(!near){
  if(npcPromptEl&&!npcPromptEl.hidden){npcPromptEl.hidden=true;npcPromptEl.style.display='none'}
  return false
 }
 if(!npcPromptEl){
  npcPromptEl=document.createElement('button');
  npcPromptEl.id='npcPrompt';
  npcPromptEl.type='button';
  npcPromptEl.style.cssText='position:fixed;left:50%;bottom:88px;transform:translateX(-50%);z-index:25;display:inline-flex;align-items:center;gap:8px;padding:9px 18px;border:1px solid rgba(0,0,0,.08);border-radius:999px;background:rgba(255,255,255,.88);color:#1d1d1f;font:600 13.5px/1.2 -apple-system,BlinkMacSystemFont,"SF Pro Text","PingFang SC",system-ui,sans-serif;letter-spacing:-.01em;box-shadow:0 8px 24px rgba(0,0,0,.14);backdrop-filter:saturate(180%) blur(20px);-webkit-backdrop-filter:saturate(180%) blur(20px);cursor:pointer;transition:transform .15s ease,background .15s ease';
  npcPromptEl.onclick=e=>{
   e.preventDefault();e.stopPropagation();
   if(!active()&&!drive.mode&&!p.air&&!p.climbing&&!seatedEye()&&npcPromptTarget){
    resetControls();unlock();talkToNpc(npcPromptTarget)
   }
  };
  document.body.appendChild(npcPromptEl);
 }
 const text='[E] '+near.label;
 if(npcPromptText!==text){npcPromptText=text;npcPromptEl.textContent=text}
 if(npcPromptEl.hidden){npcPromptEl.hidden=false;npcPromptEl.style.display='inline-flex'}
 return true
}
function updateFishPrompt(suppressed=false){
 const show=!suppressed&&!active()&&!drive.mode&&!p.air&&!p.climbing&&!seatedEye()&&visibleHUD;
 const fp=show?fishingPrompt(p):null;
 if(!fp){
  if(fishPromptEl&&!fishPromptEl.hidden){fishPromptEl.hidden=true;fishPromptEl.style.display='none'}
  return
 }
 if(!fishPromptEl){
  fishPromptEl=document.createElement('button');
  fishPromptEl.id='fishPrompt';
  fishPromptEl.type='button';
  fishPromptEl.style.cssText='position:fixed;left:50%;bottom:88px;transform:translateX(-50%);z-index:24;display:inline-flex;align-items:center;gap:8px;padding:9px 18px;border:1px solid rgba(0,0,0,.08);border-radius:999px;background:rgba(255,255,255,.88);color:#1d1d1f;font:600 13.5px/1.2 -apple-system,BlinkMacSystemFont,"SF Pro Text","PingFang SC",system-ui,sans-serif;letter-spacing:-.01em;box-shadow:0 8px 24px rgba(0,0,0,.14);backdrop-filter:saturate(180%) blur(20px);-webkit-backdrop-filter:saturate(180%) blur(20px);cursor:pointer;transition:transform .15s ease,background .15s ease';
  fishPromptEl.onclick=e=>{e.preventDefault();e.stopPropagation();if(!active()&&!drive.mode&&!p.air&&!p.climbing&&!seatedEye())startFishing(p)};
  document.body.appendChild(fishPromptEl);
 }
 const text=`[E] 河畔垂钓 · ${fp.spot?.name||fp.label||'水岸'}`;
 if(fishPromptText!==text){fishPromptText=text;fishPromptEl.textContent=text}
 if(fishPromptEl.hidden){fishPromptEl.hidden=false;fishPromptEl.style.display='inline-flex'}
 return true
}
function updateLibPrompt(suppressed=false){
 const show=!suppressed&&!active()&&!drive.mode&&!p.air&&!p.climbing&&!seatedEye()&&visibleHUD;
 const ls=show?librarySpotAt(p):null;
 libPromptTarget=ls||null;
 if(!ls){
  if(libPromptEl&&!libPromptEl.hidden){libPromptEl.hidden=true;libPromptEl.style.display='none'}
  return false
 }
 if(!libPromptEl){
  libPromptEl=document.createElement('button');
  libPromptEl.id='libPrompt';
  libPromptEl.type='button';
  libPromptEl.style.cssText='position:fixed;left:50%;bottom:88px;transform:translateX(-50%);z-index:24;display:inline-flex;align-items:center;gap:8px;padding:9px 18px;border:1px solid rgba(0,0,0,.08);border-radius:999px;background:rgba(255,255,255,.88);color:#1d1d1f;font:600 13.5px/1.2 -apple-system,BlinkMacSystemFont,"SF Pro Text","PingFang SC",system-ui,sans-serif;letter-spacing:-.01em;box-shadow:0 8px 24px rgba(0,0,0,.14);backdrop-filter:saturate(180%) blur(20px);-webkit-backdrop-filter:saturate(180%) blur(20px);cursor:pointer;transition:transform .15s ease,background .15s ease';
  libPromptEl.onclick=e=>{e.preventDefault();e.stopPropagation();if(!active()&&!drive.mode&&!p.air&&!p.climbing&&!seatedEye()&&libPromptTarget){resetControls();unlock();interactLibrarySpot(libPromptTarget,{toast})}};
  document.body.appendChild(libPromptEl);
 }
 const text='[E] '+ls.label;
 if(libPromptText!==text){libPromptText=text;libPromptEl.textContent=text}
 if(libPromptEl.hidden){libPromptEl.hidden=false;libPromptEl.style.display='inline-flex'}
 return true
}
function sync(dt){
 deskFrame(p,drive.mode!==0);liftHUD(p,drive);
 updateEye(p,drive,rideEye(),dt,reduced);
 const seat=seatedEye();
 if(!drive.mode&&!p.climbing&&!seat){const sc=worldToysPlayerScale();if(Math.abs(sc-1)>.002)p.eye=p.h+(p.eye-p.h)*sc}
 climbHUD(p,!!drive.mode||!!seat||!!liftState()||waterCraftActive()||skyGliderActive()||!!crazyGigsState().balloon?.riding||droneActive(),mobile);
 const hasNpc=updateNpcPrompt();
 const hasFish=updateFishPrompt(hasNpc);
 updateLibPrompt(hasNpc||hasFish);
 if(seat)cam.position.set(seat.x,seat.y,seat.z);else cam.position.set(p.x,p.eye,p.z);
 // Bus cabin is a fixed chassis anchor; only the passenger camera receives the local pose.
 if(drive.mode===3&&!drive.scenic?.boarded&&!chaseActive()&&!photoCameraActive()){
  const b=drive.busCabin,co=Math.cos(drive.heading),si=Math.sin(drive.heading);
  const lx=b.x,lz=b.z;
  drive.busAnchor={x:p.x,y:cam.position.y+terrainY(p.x,p.z)-b.y-b.bob,z:p.z};
  cam.position.x=p.x+co*lx-si*lz;cam.position.z=p.z+si*lx+co*lz;cam.position.y+=b.y+b.bob;
  p.eye=p.h+rideEye()+b.y+b.bob;
 }
 cam.rotation.order='YXZ';cam.rotation.set(p.pitch,-p.yaw,0,'YXZ');
 cameraRig(p,drive,seat,dt,reduced,handsVisible());
 if(!photoCameraActive()){
  if(p.climbing&&!chaseActive()&&!reduced)cam.rotation.x=clamp(cam.rotation.x+p.climbing.look,-1.45,1.4);
  rideCamera(cam,p,drive,chaseActive(),reduced);
  cam.position.y+=seat?terrainY(seat.x,seat.z):terrainY(p.x,p.z);
  if(!skyGliderActive()){
   const targetFov=(innerHeight>innerWidth?(drive.mode?86:78):seat?58:chaseActive()?62:rideFov())+(!reduced&&!drive.mode?2.3*p.fastBlend:0)+(!reduced&&(drive.mode===1||drive.mode===4)&&!chaseActive()?drive.cycle?.fov||0:0)+(!reduced&&drive.mode===2?drive.car.fov*(chaseActive()?.59:1):0)+(!reduced&&drive.mode&&drive.mode!==3&&chaseActive()?(drive.sport?.fovBoost||0)*.65:0);
   if(Math.abs(targetFov-cam.fov)>.025){
    cam.fov=dt?cam.fov+(targetFov-cam.fov)*(1-Math.exp(-dt*9)):targetFov;cam.updateProjectionMatrix();dirty=true
   }
  }
 }
 if(!$('hud').classList.contains('inLift'))updateGuide(p);transitFrame(visibleHUD);
 const currentRoom=roomAt(p.x,p.z,p.h),zone=currentRoom?currentRoom.name+' · '+currentRoom.floor+' 楼':locality(p.x,p.z);
 const b=$('roomsBtn'),near=otherLocation(),txt=!near?'教室':near.i<3?'教室':'分区';
 const atSchool=sites.fz.gap(p.x,p.z)<1;
 if($('mapBtn').hidden===atSchool)$('mapBtn').hidden=!atSchool;
 if(b.hidden===!!(atSchool||near))b.hidden=!(atSchool||near);
 if(zone!==currentPlace||b.querySelector('span').textContent!==txt){
  b.querySelector('span').textContent=txt;
  b.title=(near?near.name+' · 地点导览':'丰中教室索引')+' (B)';b.setAttribute('aria-label',near?near.name+'地点导览':'教室索引');
  const emblem=$('hud').querySelector('.crest'),key=atSchool?'fz':near?.id;
  if(emblem.dataset.site!==(key||'')){
   emblem.dataset.site=key||'';
   emblem.innerHTML=key?markSVG(key):'<svg><use href="#i-town"/></svg>'
  }
  currentPlace=zone;$('location').textContent=zone;$('hud').querySelector('.identity strong').textContent=sites.fz.gap(p.x,p.z)<1?'江苏省大丰高级中学':'大丰漫游'}
 const heading=(p.yaw*180/PI%360+360)%360;
 if(Math.abs(heading-dir0)>.025){dir0=heading;$('marks').style.transform='translateX('+(-heading*2.34)+'px)'}
}
function prepareFrame(force=false,skipWater=false){
 if(!graphicsReady)return;
 const t=reduced?0:sim.time;
 const curWeather=weatherState().id;
 sim.weather=curWeather;
 p.rainingOutdoors=curWeather==='rain'&&!isPlayerIndoors();
 surfacePhase(sim.phase,sim.quality);
 setPhoneEnvironment({night:sim.night,sunset:sim.sunset,weather:curWeather,season:sim.season,clockMinutes:sim.clockMinutes,solar:sim.solar});
 breeze.value=t;sitesFrame(t);urbanFrame(t,force);fly(t);roomTick(t);schoolFrame(t);meadowFrame();updateFlags(t);venueVisibility();hideRigs();hideTraveller();
 if(!skipWater)lakeFrame(t,force);
 vehicleFrame(drive,p,t,chaseActive(),scenicHere());
 if(photoModeOpen())photoModeFrame(0,t);
 else if(droneActive())droneFrame(0,p,cam,sim,held);
 else if(!waterCraftActive())travellerFrame(p,drive,t,reduced);
 seasonFrame(p,drive,t);weatherFrame(t)
}
function paint(force=false){
 if(!graphicsReady)return;
 prepareFrame(force);render();dirty=false;drawAt=sim.time
}
function advance(sec,draw=true,lookSec=sec){
 let n=Math.max(1,Math.ceil(sec*80));for(let i=0;i<n;i++)step(sec/n,lookSec/n);
 sync(sec);if(draw)paint()
}
function frame(now){
 const dt=Math.min(.085,Math.max(.0001,(now-lastRAF)/1000));lastRAF=now;
 if(transfer===2){transfer=1;requestAnimationFrame(frame);return}
 if(transfer===1){finishTransfer();return}
 if(transfer)return;
 if(!document.hidden){
  const simDt=dt*chaosTimeScale();
  const balloonRiding=!!crazyGigsState().balloon?.riding;
  if(clockAnim)stepClockAnim(dt);
  if(photoModeOpen()){
   sim.time+=simDt;
   const seat=seatedEye();
   cameraRig(p,drive,seat,simDt,reduced,false);
   photoModeFrame(dt,sim.time);
   paint()
  }else if(droneActive()){
   sim.time+=simDt;
   droneFrame(dt,p,cam,sim,held);
   paint()
  }else if(fishingActive()){
   sim.time+=simDt;
   fishingFrame(simDt,p,sim);
   sync(simDt);
   paint()
  }else if(!active()){
   const lookDt=dt<=.032?dt:.032+.007*(1-Math.exp(-56*(dt-.032)));
   if(waterCraftActive()){
    sim.time+=simDt;
    sync(simDt);
    waterCraftFrame(simDt,p,cam,sim,held);
    soundscape(0,0);
    paint()
   }else if(skyGliderActive()){
    sim.time+=simDt;
    const is=a=>+held.has(a);
    if(applyLook(p,drive,lookDt,is('ArrowRight')-is('ArrowLeft'),is('ArrowUp')-is('ArrowDown'),lookAtRoad))dirty=true;
    skyGliderFrame(simDt,p,cam,drive,sim,held);
    sync(simDt);
    soundscape(0,0);
    paint()
   }else if(balloonRiding){
    sim.time+=simDt;
    if(applyLook(p,drive,lookDt,0,0,lookAtRoad))dirty=true;
    crazyGigsFrame(simDt,p,cam,drive,sim,keys);
    sync(simDt);
    soundscape(0,0);
    paint()
   }else{
    // Physics still consumes the real frame, including on a staircase.
    // Don't convert a compositor stall into an 8-degree keyboard jump.
    // Pointer deltas not yet applied remain in the look integrator.
    advance(simDt,false,lookDt);
    fishingFrame(simDt,p,sim);
    if(dirty||(!chaseActive()&&Math.abs(cam.position.y-(terrainY(p.x,p.z)+p.h+rideEye()))>.002)||sim.time-drawAt>(software?.35:reduced?.5:.047))paint()
   }
  }else if((phoneOpen()&&(dirty||clockAnim))||npcDialogOpen()||((petModalOpen()||lifeModalOpen()||funModalOpen()||raceModalOpen()||qualityModalOpen()||saveCodeModalOpen()||worldToysModalOpen()||waterCraftModalOpen()||skyGliderModalOpen()||crazyGigsModalOpen()||nightlifeModalOpen()||tycoonModalOpen()||guandanModalOpen()||midnightModalOpen()||romanceModalOpen()||chaosModalOpen()||arcadeModalOpen())&&dirty)){
   sim.time+=simDt;
   paint()
  }
  if(active()||!visibleHUD||waterCraftActive()||skyGliderActive()||balloonRiding||droneActive()){
   if(npcPromptEl&&!npcPromptEl.hidden){npcPromptEl.hidden=true;npcPromptEl.style.display='none'}
   if(fishPromptEl&&!fishPromptEl.hidden){fishPromptEl.hidden=true;fishPromptEl.style.display='none'}
   if(libPromptEl&&!libPromptEl.hidden){libPromptEl.hidden=true;libPromptEl.style.display='none'}
   const ck=$('dfContextKeys');if(ck&&!ck.hidden)ck.hidden=true;
  }
  if(graphicsReady){
   const hideOverlay=active()||!visibleHUD||photoModeOpen();
   npcsFrame(simDt,p,sim,hideOverlay);
   ambientNpcFrame(simDt,p,cam,drive,weatherState().id,sim.phase,hideOverlay);
   cityFunFrame(simDt,p,drive,sim,hideOverlay);
   cityRacesFrame(simDt,p,drive,sim);
   if(raceActive())dirty=true;
   dafengLifeFrame(simDt,p,sim);
   companionFrame(simDt,p,drive,sim,photoModeOpen());
   worldToysFrame(simDt,p,drive,sim);
   if(!skyGliderActive())skyGliderFrame(simDt,p,cam,drive,sim,held);
   if(!balloonRiding)crazyGigsFrame(simDt,p,cam,drive,sim,keys);
   nightlifeFrame(simDt,p,sim);
   dafengTycoonFrame(simDt,p,sim);
   midnightClubFrame(simDt,p,drive,sim,hideOverlay);
   cityRomanceFrame(simDt,p,sim);
   cityChaosFrame(simDt,p,drive,sim);
   uxGuideFrame(dt,p,drive,sim,hideOverlay||waterCraftActive()||skyGliderActive()||droneActive()||balloonRiding);
  }
  if(sim.ready)viralFrame(simDt,p,drive,sim);
 }
 requestAnimationFrame(frame)
}
function resize(){
 if(!renderer)return;
 const w=innerWidth,h=innerHeight;
 const cap=software?1520000:mobile?(sim.quality===2?2360000:1500000):[1740000,2280000,4180000][sim.quality];
 let ratio=Math.min(devicePixelRatio||1,Math.sqrt(cap/Math.max(1,w*h)),2);
 renderer.setPixelRatio(ratio);renderer.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix();dirty=true;
 if(graphicsReady&&!transfer){sync(0);paint(true)}
}
function bodyToggle(){
 const value=toggleHands();$('bodySetting').setAttribute('aria-pressed',String(value));dirty=true;
 if(!active())toast(value?'已显示第一人称身体和双手':'已隐藏第一人称身体和双手')
}
function addInputs(){
 liftUI({p,drive,screen,reduced,toast,played:progressed,request:liftRequest,reached:liftReached});
 initViewRig({collides,schoolOrbit,toast,dirty:()=>{dirty=true}});
 initSeasons({reduced,toast,dirty:()=>{dirty=true}});
 initWeather({reduced,toast,dirty:()=>{dirty=true}});
 for(const id of ['weatherClear','weatherOvercast','weatherRain','weatherMist','weatherSnow'])$(id).onclick=()=>selectWeather($(id).dataset.weather);
 $('bodySetting').onclick=bodyToggle;
 $('exportDistrict').onclick=()=>{
  const href=URL.createObjectURL(new Blob([JSON.stringify(district)],{type:'application/json;charset=utf-8'}));
  const a=document.createElement('a');a.download='district.json';a.href=href;a.click();setTimeout(()=>URL.revokeObjectURL(href),5000)
 };
 $('qualityBtn').textContent=['流畅','精细','极致'][sim.quality];$('qualityBtn').onclick=qualityToggle;
 if(!sim.maxQuality)$('qualityBtn').disabled=true;
 $('mapBtn').onclick=()=>screen(sites.fz.gap(p.x,p.z)>0?'city':'map');$('sunBtn').onclick=sunToggle;$('fullBtn').onclick=fullToggle;
 audioControls();$('helpBtn').onclick=()=>screen('help');
 $('roomsBtn').onclick=roomOrSite;
 $('homeBtn').onclick=()=>requestJump(points[0]);$('photoBtn').onclick=photo;
 const getPhotoMeta=()=>{
  const place=locality(p.x,p.z),here=siteAt(p.x,p.z),atSchool=sites.fz.gap(p.x,p.z)<1;
  const siteId=atSchool?'fz':(here?.id||'');
  const mins=((Math.round(getClockMinutes())%1440)+1440)%1440;
  const hh=String(Math.floor(mins/60)).padStart(2,'0'),mm=String(mins%60).padStart(2,'0');
  const sNames=['春','夏','秋','冬'],wNames={clear:'晴朗',overcast:'多云',rain:'细雨',mist:'薄雾',snow:'小雪'};
  const w=weatherState();
  return {
   place,subPlace:atSchool?'江苏省大丰高级中学':(here?.name||'大丰城区'),siteId,
   timeText:`${hh}:${mm}`,season:sim.season,seasonName:sNames[sim.season]||'夏',
   weather:w.id,weatherName:wNames[w.id]||'晴朗',clockMinutes:mins,
   night:sim.night,sunset:sim.sunset
  }
 };
 initAvatar({
  toast,dirty:()=>{dirty=true},
  onOpen:()=>{if(photoModeOpen())closePhotoMode({silent:true});resetControls();unlock();for(let d of panels)if(d!==avatar&&d.open)d.close()},
  onClose:()=>{dirty=true;world.focus({preventScroll:true})}
 });
 initShare({
  toast,capture:capturePhoto,getMeta:getPhotoMeta,markSVG,
  openPhotoMode:m=>openPhotoMode(m||'group'),
  onOpen:()=>{if(photoModeOpen())closePhotoMode({silent:true});resetControls();unlock();for(let d of panels)if(d!==share&&d.open)d.close()},
  onClose:()=>{dirty=true;world.focus({preventScroll:true})}
 });
 initPhotoMode({
  toast,dirty:()=>{dirty=true},screen,
  getPlayer:()=>p,getDrive:()=>drive,
  getPlace:()=>{const m=getPhotoMeta();return {name:m.place,sub:m.subPlace,siteId:m.siteId}},
  getAtmosphere:()=>{const m=getPhotoMeta();return {timeText:m.timeText,seasonName:m.seasonName,weatherName:m.weatherName,night:m.night,sunset:m.sunset,weather:m.weather,season:m.season,clockMinutes:m.clockMinutes}},
  setPhotoCamera,setPhotoFX,poseActorForPhoto,
  renderFrame:()=>paint(true),
  openShare:data=>{notifyPhotoTaken(p);openShare(data)},
  playShutter:playShutterSound,
  onToggle:open=>{
   $('hud').classList.toggle('photoHidden',open);
   showTrail(!open&&visibleHUD);
   if(open){resetControls();unlock()}
   else{setActorPhotoPose(null);world.focus({preventScroll:true})}
   dirty=true
  }
 });
 $('shareBtn').onclick=()=>openPhotoMode('group');
 initPhone({
  toast,dirty:()=>{dirty=true},
  onOpen:()=>{if(photoModeOpen())closePhotoMode({silent:true});resetControls();unlock();for(let d of panels)if(d!==phone&&d.open)d.close()},
  onClose:()=>{dirty=true;world.focus({preventScroll:true})},
  callRide:m=>changeRide(m),
  busLines:()=>busServiceLines(p),
  startBus:(id,stopId)=>startBusLine(id,stopId),
  share:()=>openPhotoMode('group'),
  photoMode:mode=>openPhotoMode(mode||'group'),
  photo,
  listGallery,openGalleryPhoto,deleteGalleryPhoto,
  avatar:openAvatar,
  music:musicTrackState,setMusic:setMusicTrack,
  nextMusic:nextMusicTrack,prevMusic:prevMusicTrack,
  setMusicVolume,getMusicVolume,setMusicAutoCycle,
  addLocalMusic:addLocalMusicFiles,
  openFishing:tab=>{if(phone.open)closePhone();openFishingHub(tab||'dex')},
  openMiniGame:()=>{if(phone.open)closePhone();openLoadingMiniGame()},
  openNpcs:()=>{if(phone.open)closePhone();openNpcDirectory()},
  npcState,
  openPassport:()=>{if(phone.open)closePhone();openPassportReport()},
  openCapsule:()=>{if(phone.open)closePhone();openCapsuleCreator()},
  openChalkboard:()=>{if(phone.open)closePhone();openChalkboard()},
  openFun:tab=>{if(phone.open)closePhone();openFunHub(tab)},
  funState:cityFunState,
  openRaces:()=>{if(phone.open)closePhone();openRaceHub()},
  openLife:tab=>{if(phone.open)closePhone();openLifeHub(tab)},
  openPets:()=>{if(phone.open)closePhone();openPetPicker()},
  openQuality:()=>{if(phone.open)closePhone();openQualityModal()},
  openSaveCode:()=>{if(phone.open)closePhone();openSaveCodeModal({toast,dirty:()=>{dirty=true},onOpen:()=>{resetControls();unlock()},onClose:()=>{dirty=true;world.focus({preventScroll:true})}})},
  unstuckPlayer,
  openToys:tab=>{if(phone.open)closePhone();openWorldToys(tab)},
  openWaterCraft:()=>{if(phone.open)closePhone();openWaterCraftHub()},
  openSkyGlider:()=>{if(phone.open)closePhone();openSkyGliderHub()},
  openCrazyGigs:tab=>{if(phone.open)closePhone();openCrazyGigsHub(tab||'delivery')},
  openNightlife:tab=>{if(phone.open)closePhone();openNightlifeHub(tab||'mix')},
  openTycoon:tab=>{if(phone.open)closePhone();openTycoonHub(tab||'shops')},
  openGuandan:()=>{if(phone.open)closePhone();openGuandan()},
  openMidnight:tab=>{if(phone.open)closePhone();openMidnightClubHub(tab||'pursuit')},
  openRomance:npcId=>{if(phone.open)closePhone();openRomanceHub(npcId)},
  openChaos:()=>{if(phone.open)closePhone();openCityChaosHub()},
  openArcade:tab=>{if(phone.open)closePhone();openArcadeHub(tab||'claw')},
  launchDrone:m=>{if(phone.open)closePhone();launchDrone(m||'free')},
  toggleRecorder:toggleRoamRecorder,
  isRecording,
  getSound:()=>soundEnabled(),toggleSound:()=>soundToggle(),
  getVolume:()=>getVolume(),
  setVolume:v=>{
   const pct=Math.round(clamp(Number(v)||0,0,1)*100);
   $('volume').value=String(Math.max(1,pct));
   setVolume(Math.max(.01,pct/100));
   $('volumeRead').textContent=Math.max(1,pct)+'%';
   if(!sound)soundToggle(true);
   try{localStorage.setItem(soundKey,String(Math.max(1,pct)))}catch{}
  },
  time:changeLight,timePreset:applyTimePreset,
  getClock:()=>getClockMinutes(),setClock:scrubClockMinutes,
  getSolar:()=>sim.solar,
  getPlace:()=>locality(p.x,p.z),
  getSeason:()=>sim.season,
  season:i=>selectSeason(i),
  weather:weatherState,weatherSet:v=>selectWeather(v),
  map:()=>screen('city')
 });
 const railActions=[
  ()=>setCityLayer('landmarks'),
  ()=>toggleBusOverlay(),
  ()=>setCityLayer('civics'),
  ()=>setCityLayer('parks'),
  ()=>setCityTab('saved')
 ];
 document.querySelectorAll('#gtaMapRail button').forEach((b,i)=>b.onclick=()=>{
  if(!city.open)screen('city');
  railActions[i]?.();
  document.querySelectorAll('#gtaMapRail button').forEach((btn,j)=>btn.classList.toggle('active',j===i))
 });
 for(let d of panels){
  const closeBtn=d.querySelector('.close');
  if(closeBtn&&d!==phone&&d!==share)closeBtn.onclick=()=>screen('');
  d.addEventListener('click',e=>{if(e.target===d){const r=d.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)screen('')}});
  d.oncancel=e=>{e.preventDefault();screen('')};
  d.addEventListener('close',()=>{dirty=true})
 }
 window.addEventListener('keydown',e=>{
  // Ctrl is reserved for N2O while driving (QQ 飞车 desktop convention);
  // outside a vehicle it keeps the browser's normal shortcut behaviour.
  if(transfer||e.metaKey||(!drive.mode&&e.ctrlKey)||e.altKey||e.isComposing||e.target?.tagName==='INPUT')return;
  if(handleFishingKey(e,true))return;
  if(handleDroneKey(e,true))return;
  if(handleWaterCraftKey(e,true))return;
  if((skyGliderActive()||skyGliderModalOpen())&&handleSkyGliderKey(e,true))return;
  if(handleCrazyGigsKey(e,true))return;
  if(handleNpcKey(e))return;
  let k=e.code;
  if(!active()&&!e.repeat&&callKey(k)){e.preventDefault();return}
  if(k==='Escape'){
   if(active()){e.preventDefault();screen('')}
   else if(p.climbing&&!p.climbing.low&&p.climbing.t<=p.climbing.midAt){directClimb(p,-1);e.preventDefault()}
   else if(lock)unlock();
   else if(!visibleHUD){visibleHUD=true;setView()}
   return
  }
  if(phone.open||avatar.open||share.open||photoModeOpen()||npcDialogOpen()||viralOverlayOpen()||libraryModalOpen()||funModalOpen()||raceModalOpen()||lifeModalOpen()||petModalOpen()||qualityModalOpen()||saveCodeModalOpen()||worldToysModalOpen()||waterCraftModalOpen()||skyGliderModalOpen()||crazyGigsModalOpen()||nightlifeModalOpen()||tycoonModalOpen()||guandanModalOpen()||midnightModalOpen()||romanceModalOpen()||chaosModalOpen()||arcadeModalOpen()||e.target?.tagName==='TEXTAREA')return;
  if(liftInput(k)){e.preventDefault();return}
  if(e.repeat&&!(k.startsWith('Arrow')||['KeyW','KeyA','KeyS','KeyD'].includes(k)))return;
  if(paper.open){
   if(k==='KeyE'){screen('');e.preventDefault()}
   if(k==='ArrowLeft'||k==='ArrowRight'){e.preventDefault();if(!e.repeat)flip()}
   return
  }
  if(k==='KeyJ'){e.preventDefault();togglePanel('city');return}
  if(k==='KeyM'){e.preventDefault();togglePanel(map.open||e.shiftKey?'map':'city');return}
  if(k==='KeyB'){e.preventDefault();roomOrSite();return}
  if(k==='KeyK'){e.preventDefault();qualityToggle();return}
  if(k==='BracketLeft'||k==='BracketRight'){e.preventDefault();changeSeason(k==='BracketLeft'?-1:1);return}
  if(k==='KeyV'&&help.open){soundToggle();e.preventDefault();return}
  if(k==='Slash'){e.preventDefault();togglePanel('help');return}
  if(/^Digit[0-9]$/.test(k)&&!help.open){travel(points[(Number(k.slice(-1))+9)%10]);return}
  if(!active()&&k==='KeyC'&&drive.mode===3){toggleBusSeat();e.preventDefault();return}
  if(!active()&&drive.mode===3&&!drive.scenic?.boarded&&k==='KeyU'){toggleBusDeck();e.preventDefault();return}
  if(!active()&&drive.mode===3&&!drive.scenic?.boarded&&k==='KeyF'){interactBusCabin();e.preventDefault();return}
  if(!active()&&drive.mode===5&&(k==='KeyC'||k==='KeyQ')){held.add(k);e.preventDefault();return}
  if((k==='KeyC'||k==='KeyG')&&!help.open){travel(points[k==='KeyC'?10:11]);return}
  if(active())return;
  if(p.climbing&&['KeyQ','KeyO','KeyE','KeyY','KeyL'].includes(k)){e.preventDefault();return}
  if(p.climbing&&k==='KeyS')directClimb(p,-1);
  if((k==='Enter'||k==='Space')&&e.target?.closest?.('button'))return;
  if(drive.mode===2&&(k==='Comma'||k==='Period')){setSignal(drive,k==='Comma'?-1:1);e.preventDefault();dirty=true;return}
  if(k==='KeyX')changeRide();
  else if(k==='KeyZ')changeRide(0);else if(k==='KeyY')cruise();
  else if((k==='ControlLeft'||k==='ControlRight')&&drive.mode&&drive.mode!==3){if(drive.mode===5)held.add(k);e.preventDefault();fireNitroAction()}
  else if(k==='KeyN'&&drive.mode&&drive.mode!==3&&((drive.sport?.n2oCards||0)>0||(drive.sport?.nitro||0)>=1)){e.preventDefault();fireNitroAction()}
  else if((k==='ShiftLeft'||k==='ShiftRight')&&!e.repeat&&drive.mode&&drive.mode!==3){
   if((drive.sport?.miniReady||0)>0&&(drive.sport?.miniCharges||0)>0)fireMiniAction();
   held.add(k);e.preventDefault();progressed()
  }
  else if(k==='KeyR'&&drive.mode&&(drive.mode===1||drive.mode===4)){toggleWheelie(drive);toast(drive.sport?.wheelie?'翘头':'回到两轮',700);dirty=true}
  else if(k==='KeyQ'){if(drive.mode===3&&!drive.scenic?.boarded){toggleBusSeat();e.preventDefault()}else if(!openLift())toggleSeat()}else if(k==='KeyE'){if(drive.mode===3)e.preventDefault();triggerInteract()}
  else if(k==='KeyR'&&!drive.mode)requestJump(points[0]);else if(k==='KeyV')soundToggle();else if(k==='KeyT')sunToggle();
  else if(k==='KeyF'){if(!active()&&!drive.mode&&!seatedEye()&&!p.climbing&&ledgeAt(p)){jumpOrClimb(true);e.preventDefault()}else fullToggle()}else if(k==='KeyH'){visibleHUD=!visibleHUD;setView()}
  else if(k==='KeyU')bodyToggle();else if(k==='KeyI')toggleView();
  else if(k==='KeyL')toast(keepView(),2250);else if(k==='KeyN')cancelGuide();else if(k==='KeyP'){if(e.shiftKey)photo();else openPhotoMode('group')}else if(k==='Space'){
   if(drive.mode===3)cruise();else if(drive.mode)held.add(k);else{held.add(k);jumpOrClimb()}e.preventDefault()
  }else if(['KeyW','KeyA','KeyS','KeyD','ArrowRight','ArrowLeft','ArrowUp','ArrowDown','ShiftLeft','ShiftRight'].includes(k)){
   held.add(k);e.preventDefault();progressed()
  }
 });
 window.addEventListener('keyup',e=>{held.delete(e.code);handleFishingKey(e,false);handleDroneKey(e,false);handleWaterCraftKey(e,false);handleSkyGliderKey(e,false);handleCrazyGigsKey(e,false)});
 window.addEventListener('blur',resetControls);
 document.addEventListener('visibilitychange',()=>{resetControls();silence(document.hidden);lastRAF=performance.now()});
 document.addEventListener('fullscreenchange',()=>{const active=!!document.fullscreenElement;setIcon('fullBtn',active?'exit':'full',active?'退出全屏':'进入全屏','F');resize()});
 document.addEventListener('pointerlockchange',()=>{
  lock=document.pointerLockElement===world;
  control=null;cancelLook();if(!lock)held.clear();if(lock){progressed();toast('鼠标控制视角 · Esc 释放鼠标',2000)}
 });
 document.addEventListener('pointerlockerror',()=>toast('按住鼠标拖动即可环顾'));
 world.addEventListener('pointerdown',e=>{
  if(fishingActive()&&e.button===0){
   if(handleFishingPointer(true)){fishingPointerDown=true;e.preventDefault()}
   return
  }
  if(lock||active()||e.button>0||control)return;
  world.focus();world.setPointerCapture(e.pointerId);control={id:e.pointerId,x:e.clientX,y:e.clientY,total:0,touch:e.pointerType!=='mouse'}
 });
 window.addEventListener('pointerup',e=>{
  if(fishingPointerDown&&e.button===0){fishingPointerDown=false;handleFishingPointer(false)}
 });
 window.addEventListener('pointercancel',()=>{
  if(fishingPointerDown){fishingPointerDown=false;handleFishingPointer(false)}
 });
 world.addEventListener('pointermove',e=>{
  if(!control||control.id!==e.pointerId||lock||active())return;
  let d=control,dx=e.clientX-d.x,dy=e.clientY-d.y;
  d.total+=Math.abs(dx)+Math.abs(dy);d.x=e.clientX;d.y=e.clientY;
  if(d.total>3){rotate(dx,dy,d.touch?.0051:.0037);progressed()}
 });
 document.addEventListener('mousemove',e=>{if(lock&&!active())rotate(e.movementX,e.movementY,.00227)});
 world.addEventListener('pointerup',e=>{
  if(!control||control.id!==e.pointerId)return;
  const click=!control.touch&&control.total<5;control=null;
  if(world.hasPointerCapture(e.pointerId))world.releasePointerCapture(e.pointerId);
  if(click&&world.requestPointerLock&&!lock&&!active()){
   try{world.requestPointerLock()?.catch(()=>toast('按住鼠标拖动即可环顾'))}catch{toast('按住鼠标拖动即可环顾')}
  }
 });
 world.addEventListener('pointercancel',()=>{control=null;cancelLook()});
 world.addEventListener('lostpointercapture',e=>{if(control?.id===e.pointerId)control=null});
 world.oncontextmenu=e=>{e.preventDefault();if(drive.mode||drive.nav?.stroll)restoreView()};
 const joy=$('pad');
 function joyUpdate(e){
  if(e.pointerId!==padId)return;const r=joy.getBoundingClientRect(),dx=e.clientX-r.left-r.width*.5,dz=e.clientY-r.top-r.height*.5;
  const l=Math.max(36,Math.hypot(dx,dz));keys.x=dx/l;keys.z=dz/l;$('thumb').style.transform='translate('+keys.x*36+'px,'+keys.z*36+'px)';
 }
 joy.onpointerdown=e=>{padId=e.pointerId;joy.setPointerCapture(padId);joyUpdate(e);progressed()};
 joy.onpointermove=joyUpdate;joy.onpointerup=joy.onpointercancel=joy.onlostpointercapture=e=>{
  if(padId===e.pointerId){keys.x=keys.z=0;padId=null;$('thumb').style.transform='none'}
 };
 $('runBtn').onclick=()=>{fast=!fast;$('runBtn').setAttribute('aria-pressed',fast);toast(fast?'跑步':'步行',950)};
 // A second thumb does not get a compatibility click while the other
 // thumb holds the stick. Handle each real press once, including a
 // non-primary pointer. Preserve keyboard/assistive activation (detail 0).
 function climbButton(id,action){
  const btn=$(id),fire=()=>{action();world.focus({preventScroll:true})};
  btn.onpointerdown=e=>{
   if(e.button!==0||btn.disabled)return;
   e.preventDefault();fire()
  };
  btn.onclick=e=>{
   // Some touch engines send a zero-detail click after pointerdown.
   // Only accept an activation which did not originate in a pointer.
   if(!e.detail&&!e.pointerType&&!e.sourceCapabilities?.firesTouchEvents)fire()
  }
 }
 climbButton('jumpBtn',()=>jumpOrClimb(true));
 climbButton('dropBtn',()=>directClimb(p,-1));
 window.addEventListener('resize',resize);
}
function state(){
 const round=n=>Math.round(n*100)/100,currentRoom=roomAt(p.x,p.z,p.h);
 return JSON.stringify({
  ready:sim.ready,travelling:!!transfer,lift:liftState(),cinema:theatreAt(p)?{title:theatreAt(p).title,seated:!!seatedEye()?.cinema}:null,mode:photoModeOpen()?'photo-mode':droneActive()?'drone-studio':fishingActive()?'fishing':waterCraftActive()?'watercraft':skyGliderActive()?'sky-glider':crazyGigsState().balloon?.riding?'hot-air-balloon':npcDialogOpen()?'npc-dialog':viralOverlayOpen()?'viral-overlay':libraryModalOpen()?'library-card':funModalOpen()?'fun-hub':raceModalOpen()?'race-hub':lifeModalOpen()?'life-hub':petModalOpen()?'pet-picker':qualityModalOpen()?'quality-modal':saveCodeModalOpen()?'save-code':worldToysModalOpen()?'world-toys':waterCraftModalOpen()?'watercraft-hub':skyGliderModalOpen()?'sky-glider-hub':crazyGigsModalOpen()?'crazy-gigs':nightlifeModalOpen()?'nightlife':tycoonModalOpen()?'tycoon':guandanModalOpen()?'guandan':midnightModalOpen()?'midnight-club':romanceModalOpen()?'romance':chaosModalOpen()?'city-chaos':arcadeModalOpen()?'arcade':share.open?'share-studio':avatar.open?'avatar-studio':phone.open?'phone':lift.open?'lift-panel':city.open?'city-map':map.open?'map':help.open?'help':directory.open?'rooms':paper.open?'keepsake':chaseActive()?'third-person':'first-person',view:cameraState(),season:atmosphereState(),weather:weatherState(),fishing:fishingState(),npcs:npcState(),viral:viralState(),library:libraryState(),fun:cityFunState(),races:cityRacesState(),life:dafengLifeState(),companion:companionState(),uxGuide:uxGuideState(),worldToys:worldToysState(),waterCraft:waterCraftState(),skyGlider:skyGliderState(),crazyGigs:crazyGigsState(),nightlife:nightlifeState(),tycoon:dafengTycoonState(),guandan:guandanState(),midnightClub:midnightClubState(),romance:cityRomanceState(),cityChaos:cityChaosState(),arcade:dafengArcadeState(),drone:droneStudioState(),place:currentRoom?'教室':locality(p.x,p.z),
  transit:{...transitState(),hands:handsVisible()},ambience:ambienceStatus(),
  city:{...townStats(),postcards:postcardState(),flow:flowStats,visitors:visitorStats,map:city.open?cityStatus():null,places:places.map(s=>s.name)},
  bench:!drive.mode&&benchAt(p)?{site:benchAt(p).park,seated:!!seatedEye()?.bench}:null,
  dining:!drive.mode&&diningAt(p)?{site:diningAt(p).site,name:diningAt(p).name,seated:!!seatedEye()?.dining}:null,
  room:currentRoom?{id:currentRoom.id,name:currentRoom.name,floor:currentRoom.floor,...deskState()}:null,roomCount:rooms.length,paper:paperState(),quality:['fast','high','ultra'][sim.quality],
  camera:[cam.position.x,cam.position.y,cam.position.z].map(round),
  axes:'m; origin at south gate, +x east, -z north, heading clockwise from north; h and eye relative to terrain, camera and worldY relative to campus',
  player:{x:round(p.x),z:round(p.z),h:round(p.h),groundDatum:+terrainY(p.x,p.z).toFixed(3),worldY:+(p.h+terrainY(p.x,p.z)).toFixed(3),eye:round(p.eye),yaw:round((p.yaw*180/PI%360+360)%360),pitch:round(p.pitch*180/PI),vx:round(p.vx),vz:round(p.vz),walking:p.walking,running:p.run,air:p.air,blocked:collides(p.x,p.z,p.h)},
  climb:climbState(p),guide:guideState(),mapAction:map.open||directory.open?(walkingMode()?'walk':'jump'):null,light:['day','dusk','night'][sim.phase],pointerLocked:lock,hud:visibleHUD,sound,fullscreen:!!document.fullscreenElement,
  controls:'WASD move/steer; drag, arrows or mouse to look; Shift run/boost, Space jump/brake, W+Space climb a nearby wall (W continue, S back down), M/J world map, Shift+M campus map, L save view, B rooms, local map, walking directions in parks/shops/Xueyuan or alley walks (Y pause/resume, N cancel, right click face forward), Q Wuyue lift (0 = B1, 1-4 = floor) or sit/stand in classrooms, cinemas, at restaurant booths and on park benches, E board/read/bell, X summon then 1 bike/2 car/4 motorcycle (walk to the parked vehicle), Shift + 方向键漂移集气，Ctrl 释放 N2O，R wheelie on two-wheelers, bike/motor lean is shown as 压弯, J bus (E window/Y pause), I camera, U first-person body/hands, Z dismount, Y cruise/take over, N end guidance, 0-9/C/G FZ, R gate, H HUD, P photo, T time, [ or ] season, K quality, V sound, F fullscreen, ? help',
  destinations:points.map(q=>[q.key,q.name,q.x,q.z]),terrain:'Outdoor paths, buildings and water edges collide. Main hall: ground passage, twin stairs, upper terrace and recessed lobby. Classroom: east teaching hall. Garden courts: inner stairs to upper gallery. Sports & arts venue: go through the central opening to the basketball court; six low steps lead up to the stage.',
  nearbySolids:(index.get(Math.floor(p.x/cell)*1000+Math.floor(p.z/cell))||[]).slice(0,8).map(q=>[round(q.x),round(q.z),round(q.r||q.a),round(q.r||q.b)])
 })
}
async function main(){
 initLoadingGame();
 const breath=()=>waitForLoadingFrame(36);
 const stage=async (s,progress)=>{$('loadMsg').textContent=s;$('loading').style.setProperty('--load',progress);setLoadingProgress(progress,s);await waitForLoadingFrame(48)};
 await Promise.all([initGraphics(world),reliefInit(breath)]);resize();
 await stage('载入建筑…',.16);plantsInit();await breath();detailsInit();await breath();ground();await breath();entrance();await breath();academics();await breath();setting();await breath();commit();
 await stage('载入地形…',.38);sports();await breath();waters();await breath();commit();
 await stage('载入光照…',.54);landscaping();await breath();commit();await breath();seedMeadow();await breath();ambientOcclusion();await breath();installEvening();onLightChange(syncEvening);makeBirds();
 await stage('载入道路…',.66);await initTown(breath);await breath();surfaceMaterials(mats);
 await breath();populate();await breath();createMap(travel);initGuide(collides,toast,cancelGuide);
 initDirectory({p,screen,travel,release:resetControls,end:()=>{if(drive.nav?.stroll)stopRoute(true);endGuide()},played:progressed,refresh:()=>{sync(0);dirty=true}});
 initCityMap({p,drive,collides,snap:requestJump,screen,go:startRoute,busLine:startBusLine,stroll:startStroll,save:keepView,localWalk});
 transitSetup({p,snap,screen,stand,collides,release:resetControls,dirty:()=>{dirty=true},end:endGuide,played:progressed,seated:seatedEye,map:()=>screen('city'),toast});
 addInputs();
 await breath();
 initFishing({p,scene,cam,toast,onFishSound:fishingSound,teleportTo:q=>requestJump(q),getWeather:()=>weatherState().id,getPhase:()=>sim.phase});
 await breath();
 initNpcs({p,scene,cam,toast,teleportTo:q=>requestJump(q),openPhotoMode:m=>openPhotoMode(m||'group'),setMusicTrack,changeRide,selectSeason:i=>selectSeason(i),applyTimePreset,startBusLine,openFishingHub,grantFishingReward,getWeather:()=>weatherState().id,getPhase:()=>sim.phase,getSeason:()=>sim.season});
 initNpcAmbient();
 const directions=['北','东北','东','东南','南','西南','西','西北'];
 for(let a=-90;a<=450;a+=5){
  const el=document.createElement('b');el.style.left=(a*2.34)+'px';
  if(a%45===0){el.className='primary';el.textContent=directions[(a/45+8)%8]}
  $('marks').append(el)
 }
 // Only accept public place and view IDs, never external resources.
 const walking=location.hash.match(/^#walk-(jf|xq|hs|market|hd)$/)?.[1];
 const counter=new Map([['#breakfast','随缘早餐店'],['#nuts','海俊板栗'],['#paper','好乐多日杂百货']]).get(location.hash);
 const streetView=mapStart(location.hash);
 const origin=albumStart(location.hash)||streetView||(walking==='market'?{name:'幸福东口',jump:viewpoints.find(v=>v.name==='随缘早餐店').jump}:counter?viewpoints.find(v=>v.name===counter):places.find(s=>s.id===(walking||location.hash.slice(1))));
 await stage('进入世界  /  '+(origin?.name||'丰中南门'),.82);
 const startLocal=!origin||origin.id==='fz';
 sim.ready=true;graphicsReady=true;
 snap(origin?.jump||points[0],true,startLocal);
 await breath();
 initViralEngines({p,drive,sim,canvas:world,toast,locality,requestJump,snap,setPhase:changeLight,selectWeather,weatherState,selectSeason,changeRide,getClockMinutes,chime,npcState,fishingState,progressed,dirty:()=>{dirty=true},onOpen:()=>{resetControls();unlock()},onClose:()=>{dirty=true;world.focus({preventScroll:true})}});
 await breath();
 initCityFun({p,scene,sim,toast,teleportTo:q=>requestJump(q),requestJump,snap,grantFishingReward,openPhotoMode:m=>openPhotoMode(m||'group'),soundEnabled,onOpen:()=>{resetControls();unlock()},onClose:()=>{dirty=true;world.focus({preventScroll:true})}});
 await breath();
 initCityRaces({scene,p,drive,sim,snap,requestJump,changeRide,boardRide,resetRide,halt,toast,grantFishingReward,soundEnabled,dirty:()=>{dirty=true},onOpen:()=>{resetControls();unlock()},onClose:()=>{dirty=true;world.focus({preventScroll:true})}});
 await breath();
 initDafengLife({p,scene,toast,teleportTo:q=>requestJump(q),requestJump,applyTimePreset,setPhase:changeLight,fishingState,dirty:()=>{dirty=true},onOpen:()=>{resetControls();unlock()},onClose:()=>{dirty=true;world.focus({preventScroll:true})}});
 await breath();
 initCompanion({scene,cam,toast,dirty:()=>{dirty=true},isPhotoMode:photoModeOpen,isFishing:fishingActive,onOpen:()=>{resetControls();unlock()},onClose:()=>{dirty=true;world.focus({preventScroll:true})}});
 await breath();
 const modalOpenCb=()=>{resetControls();unlock()},modalCloseCb=()=>{dirty=true;world.focus({preventScroll:true})},markDirty=()=>{dirty=true};
 initUxGuide({p,drive,sim,cam,renderer,held,toast,requestJump,snap,changeRide,openPhotoMode:m=>openPhotoMode(m||'group'),openPhone,openAvatar,ledgeAt,nearestNpc,fishingPrompt,fishingActive,librarySpotAt,hijackPrompt,npcState,fishingState,grantFishingReward,dirty:markDirty,pressKey:(code,down)=>{if(down)held.add(code);else held.delete(code)},interact:triggerInteract,triggerInteract,triggerDismount:()=>changeRide(0),onOpen:modalOpenCb,onClose:modalCloseCb});
 initWorldToys({p,scene,sim,drive,toast,soundEnabled,handlesEyeScale:true,getPlayer:()=>p,getDrive:()=>drive,isBlocked:()=>active()||waterCraftActive()||droneActive(),dirty:markDirty,onOpen:modalOpenCb,onClose:modalCloseCb});
 initWaterCraft({p,scene,cam,drive,sim,toast,snap,requestJump,changeRide,openPhotoMode:m=>openPhotoMode(m||'group'),soundEnabled,dirty:markDirty,onOpen:modalOpenCb,onClose:modalCloseCb});
 initSkyGlider({p,scene,cam,drive,sim,toast,collides,resetRide,changeRide,stand,endGuide,resetControls,ensureSites,soundEnabled,dirty:markDirty,onOpen:modalOpenCb,onClose:modalCloseCb});
 await breath();
 initCrazyGigs({p,scene,cam,drive,sim,toast,requestJump,snap,resetRide,changeRide,halt,openPhotoMode:m=>openPhotoMode(m||'group'),photo,grantFishingReward,soundEnabled,dirty:markDirty,onOpen:modalOpenCb,onClose:modalCloseCb});
 initNightlife({p,scene,sim,toast,requestJump,teleportTo:q=>requestJump(q),setClockMinutes,applyTimePreset,setPhase:changeLight,fishingState,grantFishingReward,spendFishingCoins,soundEnabled,dirty:markDirty,onOpen:modalOpenCb,onClose:modalCloseCb});
 initDafengTycoon({p,scene,sim,toast,requestJump,teleportTo:q=>requestJump(q),fishingState,grantFishingReward,spendFishingCoins,soundEnabled,dirty:markDirty,onOpen:modalOpenCb,onClose:modalCloseCb});
 initGuandan({toast,grantFishingReward,spendFishingCoins,onOpen:modalOpenCb,onClose:modalCloseCb});
 await breath();
 initMidnightClub({p,scene,drive,sim,toast,terrainY,fishingState,grantFishingReward,spendFishingCoins,soundEnabled,dirty:markDirty,onOpen:modalOpenCb,onClose:modalCloseCb});
 initCityRomance({p,scene,sim,toast,requestJump,teleportTo:q=>requestJump(q),applyTimePreset,setPhase:changeLight,openPhotoMode:m=>openPhotoMode(m||'group'),fishingState,spendCoins:spendFishingCoins,dirty:markDirty,onOpen:modalOpenCb,onClose:modalCloseCb});
 initCityChaos({p,scene,sim,drive,toast,getPlayer:()=>p,setTime:changeLight,setNight:()=>{selectWeather('clear');applyTimePreset(3)},selectWeather,setWeatherLook:selectWeather,isHudHidden:()=>active()||!visibleHUD||photoModeOpen(),soundEnabled,dirty:markDirty,onOpen:modalOpenCb,onClose:modalCloseCb});
 initDafengArcade({toast,fishingState,grantFishingReward,spendFishingCoins,soundEnabled,onOpen:modalOpenCb,onClose:modalCloseCb});
 initDroneStudio({p,scene,cam,drive,sim,toast,getPlayer:()=>p,getDrive:()=>drive,setPhotoCamera,poseActorForPhoto,renderFrame:()=>paint(true),photo,toggleRecorder:toggleRoamRecorder,isRecording,playShutter:playShutterSound,soundEnabled,getVolume,dirty:markDirty,onToggle:open=>{$('hud').classList.toggle('photoHidden',open);showTrail(!open&&visibleHUD);if(open){resetControls();unlock()}else{setActorPhotoPose(null);world.focus({preventScroll:true})}dirty=true}});
 if(walking)startStroll(walking);
 else if(streetView)toast(streetView.name,2950);
 await prepareCity((place,k)=>stage('预载周边  /  '+place,.84+.06*k));
 await stage('准备光照与街景…',.91);
 prepareFrame(true,true);
 await breath();
 await readyPrograms();
 await stage('进入世界…',.992);
 paint(true);
 window.render_game_to_text=state;
 window.advanceTime=ms=>{const dt=clamp(Number(ms)||0,0,30000)/1000;advance(dt);lastRAF=performance.now()};
 if(location.search.includes('inspect=1'))window.lab={T,district,requestJump,readyPrograms,siteStats,prepareFrame,urbanFrame,sitesFrame,streamStats,setupStops,guideState,nearbySolids,wet,terrainWet,terrainY,terrainPitch,terrainRoll,collisionCity,selectSeason,selectWeather,cycleWeather,weatherState,toggleView,cameraState,albumStart,mapStart,civicStops,viewpoints,roadStops,searchPlaces,bookmarks,visitorAudit,trafficAudit,flowStats,visitorStats,p,cam,renderer,scene,collides,plan,beginGuide,endGuide,points,footprints,collisions,trees,sim,snap,paint,software,step,groundHeight,sync,rooms,wings,roomAt,places,sites,closestRoad,driveRoute,routeSample,driverPath,byFrontage,pedestrianReserve,railAt,gateFor,routeSignals,cityRoads,turnLanes,vertices,locality,drive,transitState,busServiceLines,setClockMinutes,startRoute,startBusLine,startStroll,changeRide,cruise,stopRoute,advance,ensureSites,siteJumps,namedRooms,platforms,createScenicRide,scenicBoard,scenicStep,scenicPause,scenicDisembark,scenicState};
 if(window.lab&&location.search.includes('inspect=1'))Object.assign(window.lab,{busFleetFrame,boardNearbyBus,busStopList,nearestBusStopStatus:(who=p,opt=drive.busWait||{})=>nearestBusStopStatus(who,opt),busLineTrace,horn,driveOffset,onRoad,bin,climbList,ledgeAt,roofSupportAt,autoGrabAirLedge,departureAt:departureForDrive,boardRide,boardScenic,scenicHere,scenicCommentary,fireNitroAction,fireMiniAction,ignorePickup,driveStep,toggleBusSeat,cycleBusSeat,boardFleetBusAction,fastForwardBusAction,triggerNitro,triggerMiniBoost,toggleWheelie,sportStep,openPhone,closePhone,openAvatar,closeAvatar,openPhotoMode,closePhotoMode,openShare,closeShare,photoModeOpen,avatarState,seasonLightPresets,getClockMinutes,openFishingHub,startFishing,stopFishing,fishingState,fishingPrompt,spendFishingCoins,openLoadingMiniGame,nextMusicTrack,prevMusicTrack,setMusicTrack,musicTrackState,openNpcDirectory,talkToNpc,nearestNpc,npcState,waveAtPassersby,openPassportReport,openCapsuleCreator,openChalkboard,toggleRoamRecorder,viralState,showEntryMoodCard,createCapsuleUrl,parseCapsuleHash,librarySpotAt,interactLibrarySpot,libraryModalOpen,closeLibraryModal,libraryState,openFunHub,triggerCityEvent,cityFunState,openRaceHub,startRace,abortRace,cityRacesState,openLifeHub,launchSkyLantern,launchRiverLantern,triggerFireworksShow,dafengLifeState,openPetPicker,setCompanion,companionState,toggleBusDeck,interactBusCabin,hijackPrompt,openQualityModal,closeQualityModal,qualityModalOpen,uxGuideState,setQualityTier,openSaveCodeModal,closeSaveCodeModal,saveCodeModalOpen,exportSaveCode,importSaveCode,unstuckPlayer,openWorldToys,closeWorldToys,worldToysModalOpen,worldToysGravityScale,worldToysPlayerScale,worldToysState,spawnJumpPad,spawnSceneProp,burstBubbles,setLowGravity,setPlayerScale,setAmbientMagic,launchWaterCraft,dismountWaterCraft,waterCraftActive,waterCraftModalOpen,openWaterCraftHub,closeWaterCraftHub,waterCraftState,startSkydive,tryDeployGlider,stopSkyGlider,skyGliderActive,skyGliderModalOpen,openSkyGliderHub,closeSkyGliderHub,skyGliderState,openCrazyGigsHub,closeCrazyGigsHub,crazyGigsModalOpen,crazyGigsActive,startCrazyDelivery,stopCrazyDelivery,boardHotAirBalloon,dismountBalloon,openRhythmParty,crazyGigsState,openNightlifeHub,closeNightlifeHub,nightlifeModalOpen,nightlifeState,openTycoonHub,closeTycoonHub,tycoonModalOpen,collectAllRevenue,dafengTycoonState,openGuandan,closeGuandan,guandanModalOpen,guandanState,openMidnightClubHub,closeMidnightClubHub,midnightModalOpen,startMidnightPursuit,stopMidnightPursuit,midnightClubState,openRomanceHub,closeRomanceHub,romanceModalOpen,startScenicDate,cityRomanceState,openCityChaosHub,closeCityChaosHub,chaosModalOpen,chaosTimeScale,chaosSpeedScale,setBulletTime,setFlashSpeed,spawnGiantBall,setSkyWonder,cityChaosState,openArcadeHub,closeArcadeHub,arcadeModalOpen,dafengArcadeState,launchDrone,stopDrone,droneActive,setDroneAutoMode,droneStudioState});
 notifyLoadingReady(()=>{$('loading')?.classList.add('done');setTimeout(()=>$('loading')?.remove(),620);showEntryMoodCard()});
 lastRAF=performance.now();requestAnimationFrame(frame)
}
main().catch(e=>{
 disposeLoadingGame();
 console.error(e);$('loadMsg').textContent='场景加载失败，请使用开启硬件加速的新版 Chrome 或 Edge。';$('loading').querySelector('span')?.remove()
});






