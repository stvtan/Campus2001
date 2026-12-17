// The audio buffers are synthesized by the original V1 generators. Connect only
// movement and weapon events to the local Web Audio output.
function campusSounds(){
 let ctx,variant=0,lastBounce=-1;
 const bank=new Map();
 function start(){
  if(!window.AudioContext)return;
  try{
   ctx??=new window.AudioContext();
   if(ctx.state==='suspended')ctx.resume().catch(()=>{})
  }catch{}
 }
 function play(name,n=0,volume=.14,rate=1){
  if(ctx?.state!=='running')return;
  const key=name+n;
  if(!bank.has(key)){
   const {ch,sr}=jimao.sample(name,n),buffer=ctx.createBuffer(ch.length,ch[0].length,sr);
   ch.forEach((samples,j)=>buffer.copyToChannel(samples,j));bank.set(key,buffer)
  }
  const source=ctx.createBufferSource(),amp=ctx.createGain();
  source.buffer=bank.get(key);source.playbackRate.value=rate; amp.gain.value=volume;
  source.connect(amp).connect(ctx.destination);source.start()
 }
 const events=game.events;
 events.on('weapon:fire',()=>play('rifle_shot',++variant%4,.25,.994+Math.random()*.012));
 events.on('weapon:dry',()=>play('rifle_dry'));
 events.on('weapon:reload',({phase})=>{
  if(phase==='start')play('jump',0,.07,1.3);
  if(['magout','magin','bolt'].includes(phase))play('reload_'+phase)
 });
 events.on('shell:bounce',()=>{
  if(ctx&&ctx.currentTime-lastBounce>.04){lastBounce=ctx.currentTime;play('shell_bounce',variant%3,.065)}
 });
 events.on('player:step',({sprint})=>play('step_concrete',++variant%4,sprint?.12:.08));
 events.on('player:land',()=>play('land',0,.10));
 events.on('player:jump',()=>play('jump',0,.085));
 addEventListener('pointerdown',start);
 addEventListener('keydown',e=>{if(!e.repeat&&liveWalk())start()});
}
campusSounds();

const practice=(()=>{
 const button=$('equip'),sight=$('sight');
 const hint='左键开火　·　右键瞄准　·　R 换弹　·　G 收起';
 let gun=null,view=null,actorsBefore=true,finger=null,pressed=false,loading=false;
 const enabled=()=>gun&&liveWalk()&&$('veil').style.opacity!=='0.88';
 function release(){
  movementInput.fire=movementInput.ads=pressed=false;finger=null;
  if(!gun)return;
  gun.snap();gun.update(0);view.fx.clear();dirty=true;
  $('aim').setAttribute('aria-pressed','false')
 }
 async function equip(on){
  if(!!gun===on||loading||on&&!liveWalk())return;
  if(on){
   if(!view){
    loading=true;
    try{view=await practiceView()}
    catch(err){console.error(err);msg('装备载入失败，仍可继续漫游');return}
    finally{loading=false}
    if(!liveWalk())return
   }
   actorsBefore=haveActors;showActors(false);
   gun=game.weapon=view.gun;gun.reset();gun.snap();gun.update(0);
   msg(touch?'按住开火并拖动转向，点准星收起':hint)
  }else{
   release();gun=game.weapon=null;showActors(actorsBefore);msg('已收起 PAC-9');
   strideState.settle=1.4
  }
  button.setAttribute('aria-pressed',String(on));
  const label=on?'收起':'装备';
  button.querySelector('span').textContent=label;
  button.setAttribute('aria-label',label+' PAC-9');button.title=label+' PAC-9（G）';
  body.classList.toggle('equipped',on);dirty=true
 }
 function setAim(aim){
  movementInput.ads=aim;$('aim').setAttribute('aria-pressed',String(aim));dirty=true
 }
 function trigger(){
  hideTip();movementInput.fire=pressed=true;dirty=true
 }
 function load(){
  gun.reloadNow();dirty=true;
  if(!gun.ammo&&!gun.reserve)msg('弹药用尽，收起后重新装备即可补给')
 }
 button.onclick=()=>{equip(!gun);button.blur()};
 addEventListener('keydown',e=>{
  if(e.ctrlKey||e.metaKey||e.altKey||!liveWalk())return;
  if(e.code==='KeyG'){if(!e.repeat)equip(!gun);return}
  if(!enabled())return;
  if(e.code==='KeyR'&&!e.repeat)load();
  if(e.code==='Enter'||e.code==='NumpadEnter'){
   if(!hasLock()&&document.activeElement?.tagName==='BUTTON')return;
   e.preventDefault();if(!e.repeat)trigger()
  }
 });
 addEventListener('keyup',e=>{if(gun&&(e.code==='Enter'||e.code==='NumpadEnter'))movementInput.fire=false});
 // Mouse events support pressing both buttons at once (pointerdown does not).
 world.addEventListener('mousedown',e=>{
  if(!enabled()||e.sourceCapabilities?.firesTouchEvents||e.button!==0&&e.button!==2)return;
  e.preventDefault();
  if(e.button===2)setAim(true);else trigger();
  if(!hasLock()&&world.requestPointerLock)enterWalk()
 });
 addEventListener('mouseup',e=>{
  if(!gun)return;
  if(e.button===0)movementInput.fire=false;
  if(e.button===2)setAim(false)
 });
 $('aim').onclick=()=>{if(enabled())setAim(!movementInput.ads)};
 $('reload').onclick=()=>{if(enabled())load()};
 const fire=$('fire');
 fire.onpointerdown=e=>{
  if(!enabled()||finger||e.button!==0)return;
  e.preventDefault();grab(e);
  finger={id:e.pointerId,x:e.clientX,y:e.clientY};trigger()
 };
 fire.onpointermove=e=>{
  if(!finger||finger.id!==e.pointerId||!enabled())return;
  look(e.clientX-finger.x,e.clientY-finger.y,true);
  finger.x=e.clientX;finger.y=e.clientY
 };
 fire.onpointerup=fire.onpointercancel=fire.onlostpointercapture=e=>{
  if(finger?.id===e.pointerId){movementInput.fire=false;finger=null}
 };
 fire.oncontextmenu=e=>e.preventDefault();
 function step(dt){
  const held=movementInput.fire;
  // Latch a complete click delivered between two animation frames.
  movementInput.fire=held||pressed;pressed=false;
  const oldY=walker.eye.y;
  walker.eye.y+=strideState.offset;game.camera.position.copy(walker.eye);
  try{gun.update(dt);view.fx.update(dt)}
  finally{walker.eye.y=oldY;movementInput.fire=held}
  dirty=true
 }
 function frame(){
  const loading=gun.state==='reloading';
  const text=(name,str)=>{if($(name).textContent!==str)$(name).textContent=str};
  text('rounds',String(gun.ammo).padStart(2,'0'));text('spare',String(gun.reserve));
  text('weaponState',loading?'正在换弹':!gun.ammo&&!gun.reserve?'收起再装备补给':'PAC-9　/　全自动');
  $('ammo').classList.toggle('low',gun.ammo<=6);
  $('loadTrack').firstElementChild.style.transform='scaleX('+gun.ammo/gun.magSize+')';
  sight.style.setProperty('--gap',clamp(2+gun.spread*innerHeight*.68,4,36)+'px');
  // The real collimated dot is drawn by the weapon's own lens shader.
  sight.style.opacity=loading||walker.sprinting?0:1-gun.ads
 }
 return {equip,release,step,frame,render:()=>view.render(),get active(){return !!gun}}
})();
