// The walk camera uses a positive yaw toward +X, and positive pitch looks up.
// Mouse and touch deltas are applied exactly once, independently of the render rate.
const stick=$('stick'),thumb=stick.querySelector('i'),pointers=new Map();
let stickId=null,stickOrigin=null,stickRun=false,mouseDrag=null;
let clickToWalk=false,lockedSince=0;
let requesting=false,discardRequest=false,waitForMouse=0,lastError=0;
const hasLock=()=>document.pointerLockElement===world;
const modalUp=()=>!!document.querySelector('dialog[open]');
const liveWalk=()=>started&&!off&&mode!=='air'&&!modalUp();
let gain=1;
try{let v=Number(localStorage.getItem('campus2001.look'));if(v>=.25&&v<=2.5)gain=v}catch{}
function updateGain(v){
 gain=clamp(v,.25,2.50);$('sensitivity').value=Math.round(gain*100);
 $('gain').textContent=Math.round(gain*100)+'%';
}
updateGain(gain);
$('sensitivity').oninput=e=>{updateGain(e.target.valueAsNumber/100);try{localStorage.setItem('campus2001.look',gain)}catch{}};
$('resetLook').onclick=()=>{updateGain(1);try{localStorage.removeItem('campus2001.look')}catch{}};
const steadyToggle=$('steadyView');
try{
 const saved=localStorage.getItem('campus2001.steady');
 if(saved!==null)steadyView=saved==='1'
}catch{}
steadyToggle.checked=steadyView;
steadyToggle.onchange=()=>{
 steadyView=steadyToggle.checked;resetStride();
 try{localStorage.setItem('campus2001.steady',steadyView?'1':'0')}catch{}
};
function look(dx,dy,finger=false){
 if(!dx&&!dy)return;
 const sens=gain*clamp(fov/54,.5,1.25);
 const k=(finger?3.48/clamp(innerWidth,350,650):.00216)*sens;
 movementInput.look.dx+=dx*k;
 movementInput.look.dy+=dy*k*(finger?.8:1);
 dirty=true
}
function orbitDrag(dx,dy){
 yaw-=dx/innerHeight*3.1;pitch=clamp(pitch+dy/innerHeight*1.6,.22,1.54);dirty=true
}
function hideTip(){clearTimeout(hintTimer);$('helpText').style.opacity=0}
function endStick(){
 stickId=null;stickOrigin=null;speedX=speedY=0;stickRun=false;
 stick.classList.remove('pressed','running','floating');
 stick.style.removeProperty('left');stick.style.removeProperty('top');thumb.style.transform='none'
}
function clearMove(){
 practice.release();
 resetStride();
 keys={};clickToWalk=false;mouseDrag=null;pointers.clear();endStick();body.classList.remove('swiping')
}
function pauseInput(){
 clearMove();
 if(requesting)discardRequest=true;
 if(hasLock())try{document.exitPointerLock()}catch{}
}
function lockDenied(){
 if(hasLock())return;
 requesting=false;clearTimeout(waitForMouse);
 if(!discardRequest&&liveWalk()&&Date.now()-lastError>600){
  lastError=Date.now();
  msg(practice.active?'可按住右键拖动瞄准，按 Enter 开火':'未能锁定鼠标，可按住左键拖动转向，或稍后再点击画面')
 }
}
function enterWalk(){
 if(!liveWalk()||requesting||hasLock())return;
 discardRequest=false;
 if(!world.requestPointerLock){lockDenied();return}
 requesting=true;
 try{
  const got=world.requestPointerLock();
  if(got&&typeof got.catch==='function')got.catch(lockDenied);
  clearTimeout(waitForMouse);
  waitForMouse=setTimeout(()=>{if(requesting&&!hasLock())lockDenied()},2500)
 }catch{lockDenied()}
}
document.addEventListener('pointerlockerror',lockDenied);
document.addEventListener('pointerlockchange',()=>{
 clearTimeout(waitForMouse);requesting=false;
 const on=hasLock();
 if(on&&(!liveWalk()||discardRequest)){pauseInput();return}
 body.classList.toggle('locked',on);mouseDrag=null;
 if(on){
  lockedSince=performance.now();
  if(document.activeElement instanceof HTMLElement)document.activeElement.blur();
  if(!practice.active)msg('WASD 移动　·　空格跳跃　·　Shift 冲刺　·　C 蹲下　·　Esc 返回菜单')
 }else{
  clearMove();body.classList.remove('hidden');
  if(liveWalk()&&!document.hidden)msg('已释放鼠标　·　点击画面继续漫游')
 }
});
document.addEventListener('mousemove',e=>{
 if(!hasLock()||requesting||!liveWalk())return;
 const dx=e.movementX||0,dy=e.movementY||0;
 // Ignore the initial cursor warp emitted by some desktop window systems.
 if(performance.now()-lockedSince<120&&Math.hypot(dx,dy)>80)return;
 look(dx,dy)
});
function holdStick(e){
 stickId=e.pointerId;
 let b=stick.getBoundingClientRect(),w=b.width||96,h=b.height||96;
 let x=b.left+w/2,y=b.top+h/2;
 if(Math.hypot(e.clientX-x,e.clientY-y)>w*.55){
  x=e.clientX;y=e.clientY;
  stick.classList.add('floating');stick.style.left=(x-w/2)+'px';stick.style.top=(y-h/2)+'px'
 }
 stickOrigin={x,y,r:w*.312};stick.classList.add('pressed');dragStick(e)
}
function dragStick(e){
 const {x,y,r}=stickOrigin,dx=e.clientX-x,dy=e.clientY-y;
 const distance=Math.hypot(dx,dy),norm=Math.max(distance,1),scale=Math.min(1,r/norm);
 const amount=clamp((distance/r-.105)/.895,0,1);
 speedX=amount*dx/norm;speedY=-amount*dy/norm;
 stickRun=speedY>.55&&Math.abs(speedX)<.6&&amount>=(stickRun?.91:.99);
 stick.classList.toggle('running',stickRun);
 thumb.style.transform='translate('+dx*scale+'px,'+dy*scale+'px)'
}
function pinch(){
 const a=[...pointers.values()];return Math.max(6,Math.hypot(a[0].x-a[1].x,a[0].y-a[1].y))
}
function grab(e){try{e.currentTarget.setPointerCapture(e.pointerId)}catch{}}
function press(e){
 if(!started||off||modalUp()||hasLock())return;
 hideTip();clickToWalk=false;
 if(e.pointerType==='mouse'){
  if(e.button!==0&&!(practice.active&&e.button===2))return;
  mouseDrag={id:e.pointerId,x:e.clientX,y:e.clientY,firstX:e.clientX,firstY:e.clientY};
  clickToWalk=mode!=='air'&&!practice.active;if(!practice.active)grab(e);
  return
 }
 e.preventDefault();
 body.classList.add('touchUI');
 if(mode!=='air'&&(e.currentTarget===stick||e.clientX<innerWidth*.5)){
  if(stickId!==null)return;
  grab(e);holdStick(e);return
 }
 if(pointers.size>=2)return;
 grab(e);
 pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});body.classList.add('swiping')
}
world.addEventListener('click',e=>{
 if(!clickToWalk||e.button!==0||e.pointerType==='touch')return;
 clickToWalk=false;enterWalk()
});
function dragTouch(e){
 if(e.pointerType==='mouse'||off||modalUp())return;
 if(e.pointerId===stickId){dragStick(e);return}
 let p=pointers.get(e.pointerId);if(!p)return;
 const dist=pointers.size===2?pinch():0,dx=e.clientX-p.x,dy=e.clientY-p.y;
 p.x=e.clientX;p.y=e.clientY;
 if(dist)zoom(dist/pinch());else if(mode==='air')orbitDrag(dx,dy);else look(dx,dy,true)
}
function release(e){
 if(e.pointerId===stickId)endStick();
 if(mouseDrag?.id===e.pointerId)mouseDrag=null;
 pointers.delete(e.pointerId);
 if(!pointers.size)body.classList.remove('swiping')
}
for(const elem of [world,stick]){
 elem.onpointerdown=press;elem.onpointermove=dragTouch;elem.onlostpointercapture=release;
 elem.oncontextmenu=e=>e.preventDefault()
}
addEventListener('pointerup',release);addEventListener('pointercancel',release);
addEventListener('pointermove',e=>{
 if(!mouseDrag||e.pointerId!==mouseDrag.id||hasLock()||modalUp())return;
 if(!(e.buttons&(practice.active?3:1))){mouseDrag=null;return}
 if(clickToWalk&&Math.hypot(e.clientX-mouseDrag.firstX,e.clientY-mouseDrag.firstY)<4)return;
 clickToWalk=false;
 let dx=e.clientX-mouseDrag.x,dy=e.clientY-mouseDrag.y;
 mouseDrag.x=e.clientX;mouseDrag.y=e.clientY;
 if(mode==='air')orbitDrag(dx,dy);
 else if(!requesting)look(dx,dy)
});
world.addEventListener('wheel',e=>{
 if(off||!started||modalUp())return;e.preventDefault();
 zoom(Math.exp(clamp(e.deltaY*.0013,-.27,.27)))
},{passive:false});
const motionCodes=new Set(['KeyW','KeyS','KeyA','KeyD','ArrowUp','ArrowDown','ArrowLeft','ArrowRight','ShiftLeft','ShiftRight','KeyC','ControlLeft','ControlRight']);
addEventListener('keydown',e=>{
 if(modalUp()||!started||e.metaKey||e.altKey)return;
 // Preserve browser shortcuts outside pointer lock. Allow crouch + movement inside.
 if(e.ctrlKey&&!e.code.startsWith('Control')&&!(hasLock()&&(motionCodes.has(e.code)||e.code==='Space')))return;
 if(e.code==='Space'&&!off&&mode!=='air'){
  e.preventDefault();if(!e.repeat)takeOff();return
 }
 if(e.code==='Escape'){pauseInput();body.classList.remove('hidden');return}
 if(e.code==='KeyF'&&!e.repeat){if(hasLock())pauseInput();else enterWalk();return}
 if(e.code==='KeyV'&&!e.repeat&&!off){toggleArtStyle();return}
 if(e.code==='KeyH'&&!e.repeat){hideUI();return}
 if(e.key>='1'&&e.key<='9'&&e.key.length===1&&!e.repeat){jump(Number(e.key)-1);return}
 if(!motionCodes.has(e.code)||off)return;
 if(!e.code.startsWith('Shift'))e.preventDefault();
 if(e.repeat&&!keys[e.code])return;
 keys[e.code]=true
});
addEventListener('keyup',e=>delete keys[e.code]);
addEventListener('blur',pauseInput);
addEventListener('pagehide',pauseInput);
document.addEventListener('visibilitychange',()=>{if(document.hidden)pauseInput();prevTime=0});
addEventListener('resize',()=>{clearMove();if(started&&!off){resizeModel();dirty=true}});
const guardMenus=new MutationObserver(()=>{if(modalUp())pauseInput()});
for(let panel of document.querySelectorAll('dialog'))guardMenus.observe(panel,{attributes:true,attributeFilter:['open']});
function hideUI(){body.classList.toggle('hidden')}
$('hide').onclick=hideUI;$('restore').onclick=hideUI;
$('how').onclick=()=>{clearMove();$('help').showModal()};$('close').onclick=()=>$('help').close();
$('help').onclick=e=>{if(e.target===$('help')){let r=$('help').getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)$('help').close()}};
if(!document.fullscreenEnabled)$('full').style.display='none';
$('full').onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}catch{msg('请使用浏览器的全屏功能')}};
function toggleArtStyle(){
 if(!started||off)return;
 illustrated.value=1-illustrated.value;
 const on=!!illustrated.value,btn=$('artStyle');
 btn.setAttribute('aria-pressed',String(on));
 btn.querySelector('span').textContent=on?'动画':'原景';
 btn.title=on?'切换到原景（V）':'切换到动画（V）';
 mood()
}
$('artStyle').onclick=toggleArtStyle;
function lightCaption(){
let labels=['晴日','夕照','阴天'],icons=['M16 12a4 4 0 1 1-8 0 4 4 0 1 1 8 0M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5','M6 16a6 6 0 1 1 12 0M2 17h20M5 21h14M12 3v3M3 7l2 2m16-2-2 2','M6.5 18a4.5 4.5 0 0 1-.8-8.94A6.3 6.3 0 0 1 17.9 11a3.5 3.5 0 1 1 .6 7z'];
$('light').innerHTML=svg(icons[lit])+'<span>'+labels[lit]+'</span>';$('light').title='切换为'+labels[(lit+1)%3];$('light').setAttribute('aria-label',$('light').title)}
lightCaption();
$('light').onclick=()=>{
if(!started||off)return;lit=(lit+1)%3;lightCaption();
mood();};
let daymap;
function reveal(){document.documentElement.dataset.ready=off?'still':'3d';$('loading').style.opacity=0;setTimeout(()=>$('loading').style.display='none',495)}
function useStills(){off=started=true;body.classList.add('off');select(place);reveal()}
world.addEventListener('webglcontextlost',e=>{e.preventDefault();useStills()});
world.addEventListener('webglcontextrestored',()=>location.reload());
async function startCampus(){
try{await renderModel();if(offlineBake){reveal();return}resizeModel();daymap=sky.material.map;started=true;
// Explicit study links can start away from the gate.
const preview=location.hash==='#canopy'?7:location.hash==='#sunpatch'?8:0;
if(location.hash==='#flag')select(4,5);
else if(location.hash==='#yardsteps')select(4,6);
else if(location.hash==='#southbend')select(4,7);
else if(location.hash==='#courtsteps')select(5,4);
else if(location.hash==='#courtup')select(5,8);
else if(location.hash==='#records')select(0,9);
else if(location.hash==='#pingpong')select(1,20);
else if(location.hash==='#backgate')select(5,9);
else select(place,preview);
draw();requestAnimationFrame(()=>{reveal();requestAnimationFrame(tick)})}
catch(e){console.error(e);useStills()}
}


function toggleActors(){
 if(!started||off||practice.active)return;
 showActors(!haveActors);
 msg(haveActors?'已显示人物':'已隐藏人物');
}
function showActors(visible){
 if(haveActors===visible)return;
 haveActors=visible;
 scene.traverse(o=>{if(o.userData.kid)o.visible=haveActors});
 $('actors').setAttribute('aria-pressed',String(haveActors));
 $('actors').title=haveActors?'隐藏人物':'显示人物';
 $('actors').setAttribute('aria-label',$('actors').title);
 renderer.shadowMap.needsUpdate=true;dirty=true;
}
$('actors').onclick=toggleActors;
addEventListener('keydown',e=>{if(e.code==='KeyP'&&!e.ctrlKey&&!e.metaKey&&!e.repeat&&!document.querySelector('dialog[open]'))toggleActors()});
$('expose').onclick=async()=>{
 let b=$('expose'); if(!started||off||b.disabled)return;
 let buf=b.innerHTML;b.disabled=true;b.textContent='正在渲染…';
 await new Promise(r=>setTimeout(r,85));
 try{
  const W=innerWidth,H=innerHeight,px=Math.min((touch?1920:2560)/Math.max(W,H),Math.sqrt((touch?2600000:5200000)/(W*H)));
  renderer.setPixelRatio(1);renderer.setSize(Math.round(W*px),Math.round(H*px),false);draw(true);
  const blob=await new Promise(fn=>world.toBlob(fn,'image/jpeg',.965));
  if(!blob)throw Error('image');
  let a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='贵阳实验二中_2001_'+poi[place][0]+'_'+['晴日','夕照','阴天'][lit]+'.jpg';body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),30000)
 }catch(e){b.textContent='当前浏览器无法保存图片';await new Promise(r=>setTimeout(r,1500))}
 finally{resizeModel();draw();b.innerHTML=buf;b.disabled=false}
};
