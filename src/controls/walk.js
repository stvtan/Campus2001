const obstacle=[[3.45,13.84,20.92,25.42],[-6.8,-5.02,23.74,24.82],
[24,46,-146,-92.8],[21.6,24,-121.6,-108.4],[-43.8,-42.6,-94.2,-91.8]];
function free(x,z){
if(mode==='walk'&&atCourtTable(x,z))return false;
let special=routeRoom(x,z);if(special!==null)return special;
if(lifeBlocked(x,z,mode==='hall'?5.47:pos.y)||fieldStop(x,z))return false;
if(mode==="walk"){const stand=rostrumFree(x,z);if(stand!==null)return stand}
let west=westZone(x,z);if(west!==null)return west;
if(mode==='walk'){
 if(x>-11.50&&x<-8.50&&z>-8.25&&z<1.25)return true;
 if(linkPosts.some(([X,Z])=>Math.abs(x-X)<.42&&Math.abs(z-Z)<.42))return false;
 if((x-12.18)**2+(z-6.11)**2<.42)return false;
}
if(mode==='hall'){
let d=z-arc(x),door=x>-6.47&&x<-5.53;
z+=4.5;
if(z<-.89){
if(x< -27.47||x>11.45||d<.43||d>2.011&&!door)return false;
if(d<1.04&&Math.abs(x-Math.round(x/4)*4)<.42)return false;
return true
}
if(z<-.535)return door;
if(x< -7.52||x>-.39||z>5.127)return false;
if(x> -7.46&&x< -6.49&&z>1.53&&z<3.06)return false;
if(x> -5.47&&x<-.82&&[.42,2.30,4.18].some(t=>Math.abs(z-t)<.737))return false;return true}
if(x< -54.46||x>48.81||z< -150.45||z>42&&!storefrontFree(x,z))return false;
const ax=Math.abs(x);
if(x<-4.95||x>3.11){
let fence=x<-16.4?26.5+.35*(-x-4):x>24?26.5:x>0?24.47+(x-13.47)*.186:24;
if(Math.abs(z-fence)<.5||x>=-16.82&&x<-13.12&&Math.abs(z-(23.82-2.4*(x+13.48)))<.98)return false}
if((x+10.1)**2+(z-22)**2<16.77||wingsBlocked(x,z))return false;
if(x>-28.2&&x<12.35&&ax>2.47&&z>arc(x)-.36&&z<arc(x)+11.83){
if(x>11.45||x<-27.45||z>arc(x)+2.01)return false;
if(Math.abs(x-4*Math.round(x/4))<.47&&z-arc(x)>.07&&z-arc(x)<1.07)return false
}
if(ax>2.33&&ax<5.65&&z>-.6&&z<8.36)return false;
if(ax>2.16&&ax<3.42&&z>8.64&&z<9.82||Math.abs(ax-2.86)<.53&&Math.abs(z+11.97)<.5)return false;
if(obstacle.some(b=>x>b[0]-.19&&x<b[1]+.19&&z>b[2]-.19&&z<b[3]+.19))return false;
if((Math.abs(x+16.55)-2.5)**2+Math.min((z+56.35)**2,(z+121.45)**2)<.14)return false;
if(Math.min(Math.abs(x-23.2),Math.abs(x-40))<.48&&Math.min(Math.abs(z+80.25),Math.abs(z+50.55))<.62)return false;
if(z>-139&&z<-36.5&&x< -52.5)return false;
if(x>8.02&&x<15.18&&Math.abs((x-8.5)/3.1-Math.round((x-8.5)/3.1))<.155&&Math.min(Math.abs(z-7.25),Math.abs(z-9.95))<.47)return false;
return true}
function move(dx,dz){
let n=Math.ceil(Math.hypot(dx,dz)/.09);
for(let i=0;i<n;i++){let x=pos.x+dx/n,z=pos.z+dz/n;
if(free(x,z)){pos.x=x;pos.z=z;stepUpdate();continue}
if(free(x,pos.z))pos.x=x;else if(mode==='hall'&&pos.z<-.9){let v=pos.z+arc(x)-arc(pos.x);if(free(x,v)){pos.x=x;pos.z=v}}
if(free(pos.x,z))pos.z=z;stepUpdate()
}
if(mode==='walk'){
let x=pos.x,z=pos.z,h=standY(x,z);
if(Math.abs(x)<3.1&&z> -7.84&&z<11.68||x>-28&&x<12&&z>arc(x)&&z<arc(x)+2.35)h=.16;
if(x>-11.76&&x<-8.24&&z>=-8.0&&z<=3.7)h=.16;
let h2=lectureHeight(x,z,0)??entryHeight(x,z);if(h2!==null)h=h2;
h=rostrumY(x,z)??h;h+=fieldY(x,z);
if(passageY(x,z,0)!==null){pos.y=passageY(x,z,0)+1.68;dirty=true;return}
if(westHeight(x,z)!==null){pos.y=1.68+westHeight(x,z);dirty=true;return}
// Track short flights even if the player releases the key on a tread.
pos.y=1.68+h;
}
dirty=true
}
// Campus route positions retain the historical 1.68 m eye datum. Never feed
// the lower first-person camera back into a floor or wall calculation.
const routeEye=1.68;
const pupilSize={height:1.60,eye:1.48,crouchEye:.93,crouchHeight:1.03};
Object.assign(jimao.settings,{height:pupilSize.height,eye:pupilSize.eye,crouchEye:pupilSize.crouchEye});
Object.assign(jimao.tuning,{standHeight:pupilSize.height,crouchHeight:pupilSize.crouchHeight});
const naturalMotion={};
for(const k of ['bobX','bobY','rollStrafe','landDip'])naturalMotion[k]=jimao.tuning[k];
let steadyView=false;
const hopButton=$('jump'),duckButton=$('duck');
const strideState={offset:0,lift:0,jump:false,ready:false,settle:0};
const movementInput={look:{dx:0,dy:0},move:{x:0,y:0},sprint:false,crouch:false,
 fire:false,ads:false,pressed:name=>name==='jump'&&strideState.jump};
const playerEvents=new Map();
const game={
 input:movementInput,params:{},camera:new T.PerspectiveCamera(jimao.settings.fov,1,.08,600),
 physics:{moveCapsule:campusStep},
 events:{
  on(name,fn){if(!playerEvents.has(name))playerEvents.set(name,[]);playerEvents.get(name).push(fn)},
  emit(name,data){for(const fn of playerEvents.get(name)||[])fn(data)}
 }
};
const walker=game.player=jimao.player(game);
function setComfort(){
 for(const k in naturalMotion)jimao.tuning[k]=steadyView?0:naturalMotion[k]
}
function resetStride(){
 const s=strideState;
 s.jump=s.ready=false;s.lift=s.offset=s.settle=0;
 movementInput.look.dx=movementInput.look.dy=0;
 movementInput.move.x=movementInput.move.y=0;
 movementInput.crouch=movementInput.sprint=false;
 walker.vel.set(0,0,0);walker.speed=0;
 hopButton.classList.remove('airborne');duckButton.setAttribute('aria-pressed','false');
 dirty=true
}
function startWalker(){
 setComfort();
 walker.reset({pos:new T.Vector3(pos.x,pos.y-routeEye,pos.z),yaw:-yaw});
 walker.pitch=pitch;walker.invulnerable=true;
 game.camera.rotation.set(pitch,-yaw,0,'YXZ');
 strideState.ready=true
}
function campusStep(foot,vel,dt){
 // The original player applies a half gravity step before and after this call.
 // move() resolves the campus walls and stair transitions in horizontal slices.
 const x=pos.x,z=pos.z,ground=pos.y-routeEye,s=strideState;
 const priorDirty=dirty;
 if(vel.x||vel.z){
  move(vel.x*dt,vel.z*dt);
  if(Math.abs(x-pos.x)<1e-9)vel.x=0;
  if(Math.abs(z-pos.z)<1e-9)vel.z=0
 }
 const floorNow=pos.y-routeEye;
 if(x===pos.x&&z===pos.z&&ground===floorNow)dirty=priorDirty;
 const oldY=foot.y;
 const grounded=(walker.onGround&&vel.y<=0)||oldY+vel.y*dt<=floorNow;
 foot.set(pos.x,grounded?floorNow:oldY+vel.y*dt,pos.z);
 if(grounded){
  vel.y=0;s.offset+=oldY-floorNow
 }
 // Smooth only the discrete height of a tread. Landing, crouch, head bob,
 // camera roll and recoil belong to the imported player controller.
 const w=23,term=s.lift+w*s.offset,decay=Math.exp(-w*dt);
 s.offset=(s.offset+term*dt)*decay;s.lift=(s.lift-w*term*dt)*decay;
 if(Math.abs(s.offset)<.00005&&Math.abs(s.lift)<.001)s.offset=s.lift=0;
 return {onGround:grounded,surface:'concrete'}
}
function takeOff(){
 if(!liveWalk()||$('veil').style.opacity==='0.88')return;
 hideTip();strideState.jump=true
}
function advanceWalk(dt){
 const s=strideState,input=movementInput;
 const forward=speedY+(keys.KeyW||keys.ArrowUp?1:0)-(keys.KeyS||keys.ArrowDown?1:0);
 const side=speedX+(keys.KeyD||keys.ArrowRight?1:0)-(keys.KeyA||keys.ArrowLeft?1:0);
 if(mode==='air'){
  if(side||forward){yaw+=side*dt;zoom(Math.exp(-.72*forward*dt))}
  return
 }
 if(!s.ready)startWalker();
 const den=Math.max(1,Math.hypot(side,forward));
 input.move.x=side/den;input.move.y=forward/den;
 input.sprint=!!(keys.ShiftLeft||keys.ShiftRight||stickRun);
 input.crouch=!!(keys.KeyC||keys.ControlLeft||keys.ControlRight||keys.duck);
 const turning=input.look.dx||input.look.dy;
 if(!practice.active&&!side&&!forward&&!walker.speed&&!s.jump&&walker.onGround&&
    !turning&&!s.settle&&!s.offset&&!s.lift&&input.crouch===walker.crouching)return;
 const n=Math.max(1,Math.ceil(dt*120-1e-8));
 const dx=input.look.dx,dy=input.look.dy;
 const crouched=walker.crouching,air=!walker.onGround,moving=walker.speed;
 for(let j=0;j<n;j++){
  walker.update(dt/n);s.jump=false;
  input.look.dx=input.look.dy=0
 }
 yaw=-walker.yaw;pitch=walker.pitch;
 if(air===walker.onGround)hopButton.classList.toggle('airborne',!walker.onGround);
 if(crouched!==walker.crouching)duckButton.setAttribute('aria-pressed',String(walker.crouching));
 if(moving||walker.speed||air||!walker.onGround||turning||crouched!==walker.crouching||s.offset)s.settle=1.4;
 if(s.settle>0){s.settle=Math.max(0,s.settle-dt);dirty=true}
 if(practice.active){
  input.look.dx=dx;input.look.dy=dy;
  practice.step(dt);
  input.look.dx=input.look.dy=0;
  yaw=-walker.yaw;pitch=walker.pitch
 }
}
function placeWalkingCamera(){
 if(!strideState.ready)startWalker();
 camera.position.copy(walker.eye);camera.position.y+=strideState.offset;
 camera.quaternion.copy(game.camera.quaternion)
}
function tick(ms){
 const dt=prevTime?clamp((ms-prevTime)*.001,0,.09):0;prevTime=ms;
 if(!off&&started&&!modalUp()){
  advanceWalk(dt);adaptDrawing(ms);
  const airMoving=windStep(dt,ms),leavesMoving=summerStep(dt,ms);
  // Use one idle cadence even when both flag and trees are moving.
  if(dirty||airMoving||(leavesMoving&&!flagView.visible))draw()
 }
 if(!off)requestAnimationFrame(tick)
}
duckButton.onclick=()=>{
 if(!liveWalk())return;
 keys.duck=!keys.duck;
 duckButton.setAttribute('aria-pressed',String(keys.duck))
};
hopButton.addEventListener('pointerdown',e=>{
 if(e.button!==0)return;
 e.preventDefault();e.stopPropagation();
 try{hopButton.setPointerCapture(e.pointerId)}catch{}
 takeOff()
});
hopButton.addEventListener('click',e=>{
 e.preventDefault();if(e.detail===0&&!e.pointerType&&!e.sourceCapabilities?.firesTouchEvents)takeOff()
});
hopButton.oncontextmenu=e=>e.preventDefault();
