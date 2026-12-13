const $=id=>document.getElementById(id),sea=$('sea'),music=$('music'),reel=$('reel'),stage=$('stage')
const names=['落日灯塔','风车群岛','云上之城','星灯水镇'],en=['SUNSET BEACON','WINDMILL ISLES','CITADEL IN THE SKY','LANTERN HARBOR']
const icons={
 sound:'M3 10v4m4-8v12m5-15v18m5-14v10m4-8v6',
 mute:'M11 5 6 9H3v6h3l5 4zM16 10l5 5m-5 0 5-5',
 photo:'M4 7h3l2-3h6l2 3h3q2 0 2 2v9q0 2-2 2H4q-2 0-2-2V9q0-2 2-2M16 13a4 4 0 1 0-8 0 4 4 0 0 0 8 0',
 help:'M3 5q5-2 9 1 4-3 9-1v14q-5-2-9 1-4-3-9-1zm9 1v14',
 screen:'M4 9V4h5m6 0h5v5m0 6v5h-5m-6 0H4v-5',
 eye:'M2 12Q12-3 22 12 12 27 2 12M15 12a3 3 0 1 0-6 0 3 3 0 0 0 6 0',
 hide:'M3 3l18 18M9 5.6q7-2.3 13 6.4l-3.2 3.9M6.5 7Q4 9 2 12q6 9 14 5.6M9 10q-2 5 5 5',
 pause:'M7.5 5v14m9-14v14',
 play:'M6 4.6Q6 3 7.5 4l12 7q1.6 1 0 2l-12 7Q6 21 6 19.4Z',
 close:'M5 5l14 14M19 5 5 19',
 fly:'M21 3 3 10l8 3 3 8zM11 13 21 3',
 cams:'M3 6h12v12H3zM15 10l6-3v10l-6-3',
 up:'m6 15 6-6 6 6',
 mouse:'M5 9a7 7 0 0 1 14 0v6a7 7 0 0 1-14 0zm7-3v4',
 train:'M5 16V6q0-3 7-3t7 3v10q0 2-2 2H7q-2 0-2-2m0-5h14M7 21l3-3m7 3-3-3M9 14h.2m5.6 0h.2',
 check:'m4 13 5 5L20 6'
}
const ico=id=>'<svg aria-hidden="true" viewBox="0 0 24 24" fill="'+(id==='play'?'currentColor':'none')+'" stroke="currentColor" stroke-width="'+(id==='pause'?3.1:1.72)+'" stroke-linecap="round" stroke-linejoin="round"><path d="'+icons[id]+'"/></svg>'
for(let id of ['photo','help','screen','hide','pause','close'])$(id).innerHTML=ico(id)
$('restore').innerHTML=ico('eye')
const cameraNames=['海上追踪','贴水低飞','高空俯瞰','车侧同行','列车前方','桥边候车','车尾远眺','环岛巡游','车窗特写']
let ch=0,t=2.45,playing=true,mode='ride',angle=0,rate=1,sound=false,scene,oriented,free,yaw=0,pitch=0,zoom=1,dir=0,tilt=0,fallback=false,nowCam,dirty=true,mt,precut=false,videoReady=false,sz=1920
let dx=0,dz=0,keys={},pointers=new Map(),pinch=0
function msg(s,n=2300){$('toast').textContent=s;$('toast').style.opacity=1;clearTimeout(mt);mt=setTimeout(()=>$('toast').style.opacity=0,n)}
function setTime(){
 const seconds=ch*12+t
 if(isFinite(music.duration))music.currentTime=seconds
 if((fallback||precut)&&videoReady)reel.currentTime=seconds
}
function audio(){
 const b=$('sound')
 b.innerHTML=ico(sound?'sound':'mute');b.title=sound?'关闭音乐 (M)':'开启音乐 (M)';b.setAttribute('aria-label',b.title)
 music.playbackRate=mode==='film'?rate:1
 if(sound&&playing){if(mode==='film')setTime();music.play().catch(e=>{if(e.name!=='AbortError'){sound=false;audio();msg('请再点一次声音按钮')}})}
 else music.pause()
}
function controls(){
 const prefer=screeningURL&&scene?.portable&&mode==='film'&&innerWidth/innerHeight>1.22
 if(prefer&&!precut&&!fallback){
 precut=true
 if(!reel.src){reel.src=screeningURL;reel.onloadedmetadata=()=>{videoReady=true;setTime()}}
 reel.hidden=false;sea.hidden=true
 if(videoReady)setTime()
 if(playing)reel.play().catch(()=>{})
 }else if(!prefer&&precut&&!fallback){precut=false;reel.pause();reel.hidden=true;sea.hidden=false}
 
 const film=mode==='film',fly=mode==='fly'
 $('chapter').textContent='0'+(ch+1);$('name').textContent=names[ch];$('english').textContent=en[ch]
 Array.from($('route').children).forEach((b,j)=>{b.classList.toggle('active',j===ch);b.setAttribute('aria-pressed',j===ch)})
 $('cams').innerHTML=ico('cams')+(film?'电影运镜':fly?'切换机位':cameraNames[angle])+ico('up')
 $('fly').innerHTML=ico(fly?'train':'fly')+(fly?'返回列车':'自由飞行')
 $('cinema').innerHTML=ico(film?'close':'play')+(film?'退出放映':'放映短片')
 $('hud').hidden=!fly
 $('tips').innerHTML=fly?'WASD 移动 · Q E 升降':ico('mouse')+'拖动环视 · 滚轮缩放'
 $('pause').innerHTML=ico(playing?'pause':'play')
 $('pause').title=playing?'暂停 (空格)':'继续 (空格)'
 $('pause').setAttribute('aria-label',playing?'暂停':'继续')
 $('timeline').hidden=!film
 $('menu').hidden=true
 $('cinema').hidden=fallback
 $('badge').hidden=!fallback
 $('qualityLabel').hidden=!fallback?false:true
 if(fallback){$('cams').hidden=$('fly').hidden=true;$('tips').textContent='视频回放';document.querySelectorAll('.controls>i').forEach(i=>i.hidden=true)}
 if(film)clock()
 dirty=true
}
function clock(){
 let r=ch*12+t
 $('clock').textContent='00:'+String(Math.floor(r)).padStart(2,'0')
 $('timeline').querySelector('input').value=r
}
function reset(){dir=tilt=0;zoom=1;oriented=null;dx=dz=0;keys={};dirty=true}
function jump(s){
 ch=s;t=mode==='film'?0:2.45
 if(mode==='fly')mode='ride'
 reset();controls();if(mode==='film')setTime()
}
for(let j=0;j<4;j++){
 let b=document.createElement('button');b.innerHTML='<em></em>'+names[j];b.onclick=()=>jump(j);$('route').append(b)}
cameraNames.forEach((name,j)=>{
 let b=document.createElement('button');b.innerHTML=ico(j===4?'train':j===7?'fly':j===8?'eye':'cams')+name;b.onclick=()=>ride(j);$('menu').append(b)})
function ride(j=angle){mode='ride';angle=j;reset();controls();audio()}
function pause(){
 playing=!playing
 if(fallback||precut){if(playing)reel.play().catch(()=>{});else reel.pause()}
 controls();audio()
}
let screeningURL='',pendingMovie
function prepareMovie(){
 if(!pendingMovie)pendingMovie=Promise.all(Array.from({length:7},async(_,j)=>{
 const result=await fetch('reel.part0'+j)
 if(!result.ok)throw Error('video segment')
 return result.arrayBuffer()
 })).then(parts=>{
 screeningURL=URL.createObjectURL(new Blob(parts,{type:'video/mp4'}))
 if(mode==='film'&&!fallback)controls()
 }).catch(()=>{pendingMovie=null})
 return pendingMovie
}
function film(){
 if(scene?.portable&&!screeningURL)prepareMovie()
 
 if(fallback)return
 if(mode==='film'){ride();return}
 mode='film';playing=true;sound=true;jump(0);audio()
}
function fly(){
 if(fallback)return
 if(mode==='fly'){ride();return}
 let c=current(),f=c.at.map((v,i)=>v-c.eye[i])
 free=c.eye.slice();yaw=Math.atan2(f[0],-f[2]);pitch=Math.atan2(f[1],Math.hypot(f[0],f[2]));zoom=50/c.fov
 mode='fly';controls();audio();msg(matchMedia('(pointer:coarse)').matches?'左侧摇杆移动，右侧升降':'拖动环视 · WASD 移动 · Shift 加速 · F 返回',3100)
}
function enterOrbit(){
 if(mode!=='film'||fallback)return
 let c=current()
 mode='ride';reset();angle=c.shot
 let ref=camera(ch,t,1,angle)
 oriented={at:c.at.map((v,i)=>v-ref.at[i]),eye:c.eye.map((v,i)=>v-ref.eye[i]),fov:c.fov}
 controls();audio()
}
function current(){
 let asp=innerWidth/innerHeight
 if(mode==='film')return camera(ch,t,asp)
 if(mode==='fly')return {eye:free,at:[free[0]+sin(yaw)*cos(pitch),free[1]+sin(pitch),free[2]-cos(yaw)*cos(pitch)],fov:clamp(50/zoom,18,81),Z:t*8-48}
 let c=camera(ch,t,asp,angle)
 if(ch===2&&angle===0&&!oriented){c.at[1]+=7.5;c.fov=61;c.eye[0]+=6;c.eye[1]+=3}
 if(oriented){for(let j of ['eye','at'])c[j]=c[j].map((v,i)=>v+oriented[j][i]);c.fov=oriented.fov}
 let f=c.eye.map((v,i)=>v-c.at[i]),L=Math.hypot(...f),a=Math.atan2(f[0],f[2])+dir,b=clamp(Math.asin(f[1]/L)+tilt,-1.47,1.47)
 c.eye=[c.at[0]+L*sin(a)*cos(b),max(.56,c.at[1]+L*sin(b)),c.at[2]+L*cos(a)*cos(b)]
 c.fov=clamp(c.fov/zoom,14,78)
 return c
}
function move(dt){
 let v=dt*(keys.shift?46:13),a=(+!!keys.d-!!keys.a+dx)*v,b=(+!!keys.w-!!keys.s-dz)*v
 free[0]=clamp(free[0]+cos(yaw)*a+sin(yaw)*b,-258,258)
 free[1]=clamp(free[1]+v*(+!!keys.e-!!keys.q),.38,155)
 free[2]=clamp(free[2]+sin(yaw)*a-cos(yaw)*b,-306,306)
 if(a||b||keys.e||keys.q)dirty=true
}
function draw(){
 let scale=min(2,sz/max(innerWidth,innerHeight),max(1.25,devicePixelRatio))
 if(scene.portable)scale=min(scale,(!playing&&mode!=='fly'?1640:sz===1200?700:sz===1920?1030:1400)/max(innerWidth,innerHeight))
 nowCam=current()
 scene.render(uniforms(ch,t,innerWidth/innerHeight,nowCam),max(2,innerWidth*scale|0),max(2,innerHeight*scale|0))
 dirty=false
}
let last=0
function tick(time){
 let dt=last?min(.17,(time-last)*.001):0;last=time
 if(mode==='fly')move(dt)
 if(playing&&!document.hidden){
 let old=ch
 if(fallback||mode==='film'){
 let v=(fallback||precut)?reel.currentTime:(ch*12+t+dt*rate)%48
 if(!fallback&&!precut&&sound&&!music.paused&&music.readyState>=3)v=music.currentTime%48
 if((fallback||precut)&&sound&&videoReady&&abs(music.currentTime-v)>.21)music.currentTime=v
 ch=min(3,Math.floor(v/12));t=v%12
 clock()
 }else{
 t+=dt*rate*.51
 if(t>=12){t%=12;if(mode!=='fly'){ch=(ch+1)%4;reset();$('veil').animate([{opacity:.6},{opacity:0}],{duration:710})}}
 }
 if(ch!==old)controls()
 dirty=true
 }
 if(scene&&dirty&&!precut)draw()
 requestAnimationFrame(tick)
}
function hide(force){
 let on=typeof force==='boolean'?force:!$('ui').classList.contains('off')
 $('ui').classList.toggle('off',on);$('restore').hidden=!on
}
function photo(){
 const save=c=>c.toBlob(blob=>{if(!blob)return;let link=document.createElement('a');link.href=URL.createObjectURL(blob);link.download='潮汐铁道-'+names[ch]+'-'+Date.now()+'.png';link.click();setTimeout(()=>URL.revokeObjectURL(link.href),3000);msg('已拍摄 · '+names[ch])})
 if(!fallback&&!precut&&scene){draw();save(sea)}
 else if(videoReady){let c=document.createElement('canvas');c.width=reel.videoWidth;c.height=reel.videoHeight;c.getContext('2d').drawImage(reel,0,0);save(c)}
}
$('pause').onclick=pause;$('photo').onclick=photo;$('cinema').onclick=film;$('fly').onclick=fly;$('hide').onclick=hide;$('restore').onclick=()=>hide(false)
$('cams').onclick=()=>{
 Array.from($('menu').children).forEach((b,i)=>b.classList.toggle('active',mode==='ride'&&angle===i))
 $('menu').hidden=!$('menu').hidden}
document.addEventListener('pointerdown',e=>{if(!e.target.closest('#menu,#cams'))$('menu').hidden=true})
$('sound').onclick=()=>{sound=!sound;audio()}
$('help').onclick=()=>$('guide').showModal()
$('close').onclick=()=>$('guide').close()
$('guide').onclick=e=>{if(e.target===$('guide')&&e.offsetX<0)$('guide').close()}
$('screen').onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}catch{hide(true);msg('当前浏览器不支持全屏，已隐藏界面')}}
$('quality').onchange=e=>{sz=+e.target.value;dirty=true}
$('rate').onchange=e=>{rate=+e.target.value;reel.playbackRate=rate;audio()}
$('timeline').querySelector('input').oninput=e=>{let a=+e.target.value;ch=Math.floor(a/12);t=a%12;setTime();controls()}
stage.onpointerdown=e=>{stage.setPointerCapture(e.pointerId);pointers.set(e.pointerId,[e.clientX,e.clientY]);pinch=0}
stage.onpointerup=stage.onpointercancel=stage.onlostpointercapture=e=>pointers.delete(e.pointerId)
stage.onpointermove=e=>{
 if(!pointers.has(e.pointerId)||fallback)return
 let [x,y]=pointers.get(e.pointerId),a=e.clientX-x,b=e.clientY-y
 if(!a&&!b)return
 pointers.set(e.pointerId,[e.clientX,e.clientY]);enterOrbit()
 if(pointers.size===2){
 let [u,v]=[...pointers.values()],d=Math.hypot(u[0]-v[0],u[1]-v[1]);if(pinch)zoom=clamp(zoom*d/pinch,.67,3);pinch=d
 }else if(mode==='fly'){yaw+=a*.005;pitch=clamp(pitch-b*.005,-1.49,1.49)}
 else {dir-=a*.006;tilt=clamp(tilt+b*.005,-.42,1.35)}
 dirty=true}
stage.addEventListener('wheel',e=>{e.preventDefault();if(!fallback){enterOrbit();zoom=clamp(zoom*Math.exp(-e.deltaY*.001),.67,3);dirty=true}},{passive:false})
stage.ondblclick=()=>{if(!fallback)ride()}
stage.oncontextmenu=e=>e.preventDefault()
const stick=$('stick')
stick.onpointerdown=e=>{stick.setPointerCapture(e.pointerId);stick.onpointermove(e)}
stick.onpointermove=e=>{if(!stick.hasPointerCapture(e.pointerId))return
 let p=stick.getBoundingClientRect();dx=clamp((e.clientX-p.left-52)/32,-1,1);dz=clamp((e.clientY-p.top-52)/32,-1,1);stick.firstChild.style.transform='translate('+dx*30+'px,'+dz*30+'px)'}
stick.onlostpointercapture=()=>{dx=dz=0;stick.firstChild.style.transform=''}
for(let b of $('rise').children){b.onpointerdown=e=>{b.setPointerCapture(e.pointerId);keys[b.dataset.key]=true};b.onlostpointercapture=()=>keys[b.dataset.key]=false}
onkeydown=e=>{
 if($('guide').open||e.ctrlKey||e.metaKey||e.altKey)return
 let k=e.key.toLowerCase()
 if(k===' ')e.preventDefault()
 if(e.repeat)return
 keys[k]=true
 if(k===' ')pause()
 if(k==='f')fly()
 if(k==='p')photo()
 if(k==='m')$('sound').click()
 if(k==='h')hide()
 if(k==='?')$('help').click()
 if(k==='escape'){hide(false);$('menu').hidden=true;if(mode==='fly')ride()}
 if('1234'.includes(k)&&k.length===1)jump(+k-1)
 if(!fallback&&(k==='['||k===']'))ride((angle+(k==='['?8:1))%9)
}
onkeyup=e=>keys[e.key.toLowerCase()]=false
onblur=()=>keys={}
onresize=()=>{dirty=true;controls()}
document.onvisibilitychange=()=>{
 if(document.hidden){music.pause();if(fallback||precut)reel.pause()}
 else{last=0;if(playing&&(fallback||precut))reel.play().catch(()=>{});audio()}}
async function useVideo(){
 if(!screeningURL)await prepareMovie()
 if(!screeningURL){msg('视频载入失败，请重新打开网页');return}
 
 scene=null;fallback=true;mode='film';sea.hidden=true;reel.hidden=false
 reel.src=screeningURL
 $('manual').innerHTML='<p>当前浏览器未能启动 WebGL 2，已切换到电影回放。可选站、拖动进度、拍照或开启配乐。请在支持 WebGL 2 的浏览器中打开并启用硬件加速，以使用自由飞行。</p>'
 reel.onloadedmetadata=()=>{videoReady=true;setTime()}
 reel.play().catch(()=>{playing=false;controls()});controls()
}
async function start(){
 let qs=new URLSearchParams(location.search)
 if(qs.has('station'))ch=clamp(parseInt(qs.get('station'))-1||0,0,3)
 if(qs.has('view'))angle=clamp(parseInt(qs.get('view'))||0,0,8)
 if(qs.has('time'))t=clamp(parseFloat(qs.get('time'))||0,0,11.99)
 
 if(qs.has('film')){
   mode='film';ch=0;t=0
   msg('已进入放映 · 点击右上角扬声器开启配乐',4600)
 }
 controls();audio()
 try{let img=new Image();img.src='sky.png';await img.decode();try{scene=renderer(sea,img)}catch(err){if(err.message!=='WebGL 2')console.warn(err);scene=raster(sea,img)}draw()
 if(scene.portable&&mode==='film')prepareMovie()
 sea.addEventListener('webglcontextlost',e=>{e.preventDefault();useVideo()})
 let j=1;function prepare(){if(scene&&!scene.portable&&j<4){scene.init(j++);setTimeout(prepare,670)}}setTimeout(prepare,850)
 }catch(err){console.error(err);useVideo()}
 requestAnimationFrame(tick)
}
start()
