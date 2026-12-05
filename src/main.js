import * as T from 'three/webgpu';
import './style.css';
import { createTrain } from './train.js';
import { createSea } from './sea.js';
import { createScenery } from './scenery.js';
import { createJourney,clampLook,clamp } from './journey.js';
import { createRailAudio } from './audio.js';
import { disposeGraph } from './build.js';
import { createCinema } from './cinema.js';
import { installPhotoMode } from './photo.js';

const $=id=>document.getElementById(id),session=new URLSearchParams(location.search).get('session')||'standalone';
const send=(type,extra={})=>{if(parent!==window)parent.postMessage({channel:'sea-train',session,type,...extra},location.origin);};
const controller=new AbortController(),on=(target,event,fn)=>target.addEventListener(event,fn,{signal:controller.signal});
let renderer,scene,sea,scenery,train,cinema,photoMode,startup,cleanupPromise,initialized=false,disposed=false,ready=false;
const sound=createRailAudio(),journey=createJourney(),reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
journey.paused=reduced;
const small=innerWidth<700,quality={pixelRatio:Math.min(devicePixelRatio,small?1.25:1.5)};
const camera=new T.PerspectiveCamera(60,innerWidth/innerHeight,.08,2600);
let view='window',yaw=0,pitch=0,zoom=60,director=false,soundOn=false,soundPending=false,drag=null,last=0,frames=0,diagnosticTime=0,timeTarget=null;
const debug=document.createElement('output');debug.id='render-diagnostics';debug.hidden=true;document.body.append(debug);
function progress(value,message){$('load-progress').value=value;$('load-message').textContent=message;send('progress',{value,message});}
function resize(){camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer?.setSize(innerWidth,innerHeight);}
function selectView(next){view=next;yaw=pitch=0;document.querySelectorAll('[data-view]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.view===view)));}
function positionCamera(t){
  if(director){const next=['window','cabin','exterior'][Math.floor(t/24)%3];if(next!==view)selectView(next);}
  const breathing=reduced?0:Math.sin(t*.25)*.008;
  if(view==='exterior'){
    const angle=.75+yaw+(director?Math.sin(t*.08)*.12:0),radius=37+(zoom-60)*.28;
    camera.position.set(Math.cos(angle)*radius,5.5+pitch*9,7+Math.sin(angle)*radius);camera.lookAt(0,1.5,6);
  }else{
    camera.position.set(view==='window'?-.32:0,view==='window'?2.15:2.45,view==='window'?2.85:6.7);
    const base=view==='window'?-1.05:0;
    camera.rotation.set(pitch+breathing,base+yaw,0,'YXZ');
  }
  camera.fov=zoom;camera.updateProjectionMatrix();
}
function dispose(){
  if(cleanupPromise)return cleanupPromise;
  disposed=true;controller.abort();const loopStopped=initialized?renderer.setAnimationLoop(null):Promise.resolve();
  const audioClosed=sound.dispose();
  cleanupPromise=(async()=>{
    // Let init/compilation settle before destroying their resources. The parent
    // still owns a bounded exit timeout if a driver never resolves its promise.
    await startup?.catch(()=>{});
    photoMode?.dispose();cinema?.dispose();sea?.dispose();scenery?.dispose();if(scene)disposeGraph(scene);
    await Promise.allSettled([loopStopped,renderer?.dispose(),audioClosed]);renderer?.domElement.remove();send('disposed');
  })();return cleanupPromise;
}
function close(){if(parent!==window)send('close');else location.reload();}
function fail(error){if(disposed)return;console.error('[sea-train]',error);$('loading').hidden=false;document.body.classList.add('failed');const message='列车暂时无法启动。请使用支持 WebGPU 的新版 Chrome / Edge，开启硬件加速后重试。';$('load-message').textContent=message;$('retry').hidden=false;send('error',{message});dispose();}
on(window,'message',event=>{const data=event.data;if(event.origin===location.origin&&event.source===parent&&data?.channel==='sea-train'&&data.session===session&&data.type==='dispose')dispose();});
on(window,'pagehide',dispose);on(window,'resize',resize);
on(document,'visibilitychange',()=>{last=performance.now();sound.active(!document.hidden&&!journey.paused);});
on(document,'keydown',event=>{if(event.key==='Escape'){event.preventDefault();if(!photoMode?.escape())close();}});
on($('exit'),'click',close);
on($('pause'),'click',()=>{journey.paused=!journey.paused;$('pause').textContent=journey.paused?'继续旅程':'暂停旅程';$('pause').setAttribute('aria-pressed',String(journey.paused));sound.active(!journey.paused&&!document.hidden);});
if(reduced){$('pause').textContent='开始旅程';$('pause').setAttribute('aria-pressed','true');}
on($('director'),'click',()=>{director=!director;$('director').setAttribute('aria-pressed',String(director));});
on($('time'),'click',()=>{timeTarget=journey.day>.5?.12:.92;$('time').textContent=timeTarget>.5?'回到日落之前':'进入暮色';});
on($('sound'),'click',async()=>{
  if(soundPending||disposed)return;soundPending=true;$('sound').disabled=true;
  try{if(soundOn)sound.disable();else await sound.enable();if(disposed)return;soundOn=!soundOn;sound.active(!journey.paused&&!document.hidden);$('sound').textContent=soundOn?'关闭列车声音':'开启列车声音';$('sound').setAttribute('aria-pressed',String(soundOn));}
  catch{$('sound').textContent='声音暂不可用';}
  finally{soundPending=false;$('sound').disabled=false;}
});
function hideUI(hidden){document.body.classList.toggle('quiet',hidden);document.querySelectorAll('.hud').forEach(el=>{el.hidden=hidden;});$('restore').hidden=!hidden;(hidden?$('restore'):$('hide')).focus();}
on($('hide'),'click',()=>hideUI(true));on($('restore'),'click',()=>hideUI(false));
document.querySelectorAll('[data-view]').forEach(button=>on(button,'click',()=>{director=false;$('director').setAttribute('aria-pressed','false');selectView(button.dataset.view);}));

async function start(){
  progress(8,'正在连接 WebGPU');
  if(!navigator.gpu)throw new Error('WebGPU unavailable');
  renderer=new T.WebGPURenderer({antialias:true,powerPreference:'high-performance'});renderer.setPixelRatio(quality.pixelRatio);renderer.setSize(innerWidth,innerHeight);renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=.95;
  renderer.onDeviceLost=info=>fail(new Error(`WebGPU device lost: ${info.message||info.reason}`));
  await renderer.init();initialized=true;if(disposed)return;if(!renderer.backend.isWebGPUBackend)throw new Error('WebGPU fallback rejected');
  $('viewport').append(renderer.domElement);renderer.domElement.setAttribute('aria-label','拖动环顾列车与海面');renderer.domElement.style.touchAction='none';
  const adapterInfo=renderer.backend.device?.adapterInfo;debug.dataset.gpu=[adapterInfo?.vendor,adapterInfo?.architecture].filter(Boolean).join(' ')||'WebGPU';
  progress(22,'铺设海面与远方的云');scene=new T.Scene();scene.fog=new T.FogExp2('#b9c9c7',.00125);
  renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFShadowMap;
  const ambient=new T.HemisphereLight('#bdcfe3','#796551',.7);scene.add(ambient);
  const sunlight=new T.DirectionalLight('#ffe0ad',3.5);sunlight.position.set(35,7,-18);sunlight.castShadow=true;sunlight.shadow.mapSize.set(small?1024:2048,small?1024:2048);Object.assign(sunlight.shadow.camera,{left:-25,right:25,top:25,bottom:-25,near:.5,far:110});sunlight.shadow.bias=-.00015;sunlight.shadow.normalBias=.018;scene.add(sunlight);
  sea=createSea(scene,camera,small,renderer);
  progress(40,'让旧电车亮起灯');train=createTrain();scene.add(train.root);
  progress(60,'连接电线、岛屿与第六站台');scenery=createScenery(scene);scenery.update(0);positionCamera(0);
  on(renderer.domElement,'pointerdown',e=>{drag={x:e.clientX,y:e.clientY,yaw,pitch};renderer.domElement.setPointerCapture(e.pointerId);});
  on(renderer.domElement,'pointermove',e=>{if(!drag)return;const next=clampLook(drag.yaw-(e.clientX-drag.x)*.003,drag.pitch-(e.clientY-drag.y)*.002);yaw=next.yaw;pitch=next.pitch;});
  on(renderer.domElement,'pointerup',()=>{drag=null;});on(renderer.domElement,'pointercancel',()=>{drag=null;});
  on(renderer.domElement,'wheel',e=>{zoom=clamp(zoom+e.deltaY*.025,42,76);});
  progress(78,'编译海面倒影与光线');await renderer.compileAsync(scene,camera);if(disposed)return;
  cinema=createCinema(renderer,scene,camera);cinema.render();if(disposed)return;
  photoMode=installPhotoMode({renderer,cinema,journey,on,send});
  ready=true;$('loading').hidden=true;send('ready');last=performance.now();diagnosticTime=last;
  renderer.setAnimationLoop(()=>{
    if(disposed||document.hidden)return;
    const now=performance.now(),dt=Math.min((now-last)/1000,.05);last=now;journey.step(dt,false);
    if(timeTarget!==null&&!photoMode?.active){journey.day+=Math.sign(timeTarget-journey.day)*Math.min(Math.abs(timeTarget-journey.day),dt*.22);if(Math.abs(timeTarget-journey.day)<.005)timeTarget=null;}
    positionCamera(journey.elapsed);train.update(journey.day,journey.elapsed,reduced);sea.update(journey.elapsed,journey.day);const count=scenery.update(journey.distance);
    sunlight.intensity=3.5-journey.day*2.1;ambient.intensity=.7-journey.day*.22;sunlight.position.copy(sea.sunDirection).multiplyScalar(44);scene.fog.color.set(journey.day>.6?'#999ab1':'#c6c3b9');$('hour').textContent=journey.day>.6?'暮色渐深':'日落之前';
    const atStation=Math.floor(journey.distance/160)%7===3;$('station').textContent=atStation?'沼の底 · 有人在这里下车，也有人继续向前。':'';$('station').classList.toggle('visible',atStation);
    renderer.info.reset();try{cinema.render();}catch(error){fail(error);return;}
    frames++;if(now-diagnosticTime>1500){debug.textContent=JSON.stringify({ready,gpu:debug.dataset.gpu,viewport:`${innerWidth}x${innerHeight}`,pixelRatio:quality.pixelRatio,fps:Math.round(frames*1000/(now-diagnosticTime)),segments:count,drawCalls:renderer.info.render.drawCalls,geometries:renderer.info.memory.geometries,view,paused:journey.paused,distance:Math.round(journey.distance)});frames=0;diagnosticTime=now;}
  });
}
startup=start();startup.catch(fail);
