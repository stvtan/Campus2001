const obstacle=[[3.45,13.84,20.92,25.42],[-6.8,-5.02,23.74,24.82],
[24,46,-146,-92.8],[21.6,24,-121.6,-108.4],[-43.8,-42.6,-94.2,-91.8]];
function free(x,z){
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
if(x< -54.46||x>48.81||z< -150.45||z>45.94+Math.max(0,-x-4)*.35)return false;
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
let x=pos.x,z=pos.z,h=x<-44&&x>=-53.7&&z>=-139&&z<=-36.5?Math.min(4.08,(-44-x)*.49+.1):0;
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
// Exact foot contacts are owned by move(). The camera can settle independently
// without changing collision queries, the current storey or a preset viewpoint.
const strideState={vx:0,vz:0,phase:0,weight:0,run:0,lean:0,offset:0,lift:0,buffer:0};
let steadyView=matchMedia('(prefers-reduced-motion: reduce)').matches;
function resetStride(){
 const s=strideState;
 s.vx=s.vz=s.phase=s.weight=s.run=s.lean=s.offset=s.lift=s.buffer=0;
 dirty=true
}
function indoorPace(){
 if(mode!=='walk')return true;
 const {x,z}=pos;
 return (x>-28.2&&x<12.3&&z>=-28.1&&z<10.4)||
        (x< -34&&z> -8&&z<29.42)||passageY(x,z,0)!==null||
        westHeight(x,z)!==null||lectureHeight(x,z,0)!==null
}
// A bounded change of velocity makes a quick tap useful at a narrow door.
// Resolve the actual displacement before advancing the stride (no walking in place).
function strideStep(dt,side,forward,fast){
 const s=strideState,airborne=jumpState.active;
 const wasDirty=dirty,settling=s.offset||s.lift||s.run||s.weight||s.lean;
 const x=pos.x,z=pos.z,eye=pos.y+jumpState.h,co=Math.cos(yaw),si=Math.sin(yaw);
 const input=side!==0||forward!==0;
 const indoors=indoorPace(),walk=indoors?1.95:3.6;
 const target=walk*(fast?1.65:1)*(1+.16*Math.min(forward,0));
 const dx=(co*side+si*forward)*target-s.vx,dz=(si*side-co*forward)*target-s.vz;
 const change=Math.hypot(dx,dz);
 const rate=airborne?9:!input?(indoors?36:46):indoors?21:31;
 const scale=change>rate*dt?rate*dt/change:1;
 const vx=s.vx+dx*scale,vz=s.vz+dz*scale;
 if(vx||vz||s.vx||s.vz)move((s.vx+vx)*dt*.5,(s.vz+vz)*dt*.5);
 const ax=pos.x-x,az=pos.z-z;
 s.vx=Math.abs(ax)<1e-9?0:vx;s.vz=Math.abs(az)<1e-9?0:vz;
 if(!airborne&&!settling&&ax===0&&az===0&&pos.y===eye){
  dirty=wasDirty;return
 }
 const distance=Math.hypot(ax,az),speed=distance/dt;
 const impact=jumpState.v;
 flyStep(dt);
 const landed=airborne&&!jumpState.active;
 // Critically damped vertical response, integrated exactly between footfalls.
 // Only ground contact changes the target. Jumps keep their ballistic path.
 if(!jumpState.active){
  s.offset+=eye-pos.y;
  if(landed&&!steadyView)s.lift-=Math.min(1.48,Math.max(0,-impact)*.4)
 }
 const w=23,term=s.lift+w*s.offset,decay=Math.exp(-w*dt);
 s.offset=(s.offset+term*dt)*decay;
 s.lift=(s.lift-w*term*dt)*decay;
 if(Math.abs(s.offset)<.00005&&Math.abs(s.lift)<.001)s.offset=s.lift=0;
 const walking=!steadyView&&!airborne&&speed>.06;
 const follow=1-Math.exp(-13*dt),run=walking&&fast?clamp((speed/walk-1)/.65,0,1):0;
 s.run+=(run-s.run)*(1-Math.exp(-8*dt));
 s.weight+=((walking?Math.min(1,speed/walk):0)-s.weight)*follow;
 s.lean+=((walking?clamp((ax*co+az*si)/(dt*walk),-1,1):0)-s.lean)*follow;
 if(walking)s.phase=(s.phase+pi*distance/(.56+.19*speed+.22*s.run))%tw;
 if(s.weight<.001&&!walking)s.weight=s.phase=0;
 if(s.run<.001&&!run)s.run=0;
 if(Math.abs(s.lean)<.001&&!walking)s.lean=0;
 if(s.buffer>0){
  s.buffer=Math.max(0,s.buffer-dt);
  if(landed&&s.buffer>0){s.buffer=0;takeOff()}
 }
 dirty=true
}
function advanceWalk(dt){
 if(dt<=0)return;
 const s=strideState;
 const forward=speedY+(keys.KeyW||keys.ArrowUp?1:0)-(keys.KeyS||keys.ArrowDown?1:0);
 const side=speedX+(keys.KeyD||keys.ArrowRight?1:0)-(keys.KeyA||keys.ArrowLeft?1:0);
 if(mode==='air'){
  if(side||forward){yaw+=side*dt;zoom(Math.exp(-.72*forward*dt))}
  return
 }
 if(!forward&&!side&&!s.vx&&!s.vz&&!s.offset&&!s.lift&&!s.weight&&!s.run&&!s.lean&&!jumpState.active)return;
 const den=Math.max(1,Math.hypot(side,forward)),fast=keys.ShiftLeft||keys.ShiftRight||stickRun;
 // Limit the physics interval even on a slow frame. Draw just once afterwards.
 const n=Math.max(1,Math.ceil(dt*120-1e-8));
 for(let j=0;j<n;j++)strideStep(dt/n,side/den,forward/den,fast)
}
function placeWalkingCamera(){
 const s=strideState;
 const weight=s.weight*(1+.48*s.run);
 const sway=.006*weight*Math.sin(s.phase);
 camera.position.copy(pos);
 camera.position.x+=Math.cos(yaw)*sway;
 camera.position.z+=Math.sin(yaw)*sway;
 camera.position.y+=jumpState.h+s.offset-.011*weight*Math.cos(2*s.phase);
 camera.rotation.set(pitch,-yaw,-.003*s.lean,'YXZ')
}
function tick(ms){
 const dt=prevTime?clamp((ms-prevTime)*.001,0,.09):0;prevTime=ms;
 if(!off&&started&&!modalUp()){
  advanceWalk(dt);
  adaptDrawing(ms);
  if(dirty)draw()
 }
 if(!off)requestAnimationFrame(tick)
}
// pos.y follows the ground and walkable stair treads. The airborne eye follows its
// own trajectory, so climbing a step meets the ground sooner, descending takes longer.
const hopButton=$('jump'),jumpState={active:false,h:0,eye:0,v:0};
function landJump(){
 if(!jumpState.active)return;
 jumpState.active=false;jumpState.h=jumpState.v=0;
 hopButton.classList.remove('airborne');dirty=true
}
function takeOff(){
 if(!liveWalk()||$('veil').style.opacity==='0.88')return;
 if(jumpState.active){if(jumpState.v<0)strideState.buffer=.11;return}
 hideTip();
 jumpState.active=true;jumpState.eye=pos.y;jumpState.v=3.16;jumpState.h=0;
 hopButton.classList.add('airborne');dirty=true
}
function flyStep(dt){
 if(!jumpState.active)return;
 if(mode==='air'||off){landJump();return}
 if(dt<=0)return;
 const g=10.25;
 jumpState.eye+=(jumpState.v-.5*g*dt)*dt;
 jumpState.v-=g*dt;
 jumpState.h=Math.max(0,jumpState.eye-pos.y);
 if(jumpState.h<=.00001)landJump();
 dirty=true
}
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

