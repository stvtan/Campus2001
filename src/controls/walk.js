const obstacle=[[3.45,13.84,20.92,25.42],[-6.8,-5.02,23.74,24.82],
[24,46,-146,-92.8],[21.6,24,-121.6,-108.4],[-43.8,-42.6,-94.2,-91.8]];
function free(x,z){
let special=routeRoom(x,z);if(special!==null)return special;
if(lifeBlocked(x,z,mode==='hall'?5.47:pos.y)||fieldStop(x,z))return false;
if(mode==="walk"){const stand=rostrumFree(x,z);if(stand!==null)return stand}
let west=westZone(x,z);if(west!==null)return west;
if(mode==='walk'){
 const inside=musicCan(x,z);if(inside!==null)return inside;
 if(x>-11.50&&x<-8.50&&z>-8.25&&z<1.25)return true;
 if(linkPosts.some(([X,Z])=>Math.abs(x-X)<.42&&Math.abs(z-Z)<.42))return false;
 if((x-12.18)**2+(z-6.11)**2<.42)return false;
}
let st=inStair(x,z);if(st!==null)return st;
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
if((x-mx)**2+(z-mz)**2<34.6||x>-11.76&&x<-8.24&&z>=-8.0&&z<=3.7)h=.16;
let mu=(x-mx)*mc-(z-mz)*ms,mv=(x-mx)*ms+(z-mz)*mc;
if(Math.abs(mu)<1.73&&mv>5.34&&mv<6.924)h=mv<6.619?.16:.08;
let h2=lectureHeight(x,z,0)??entryHeight(x,z);if(h2!==null)h=h2;
h=rostrumY(x,z)??h;h+=fieldY(x,z);
if(passageY(x,z,0)!==null){pos.y=passageY(x,z,0)+1.68;dirty=true;return}
if(westHeight(x,z)!==null){pos.y=1.68+westHeight(x,z);dirty=true;return}
// Track short flights even if the player releases the key on a tread.
if(h2!==null||fieldY(x,z)>0||z<=southApron.bottom)pos.y=1.68+h;
else pos.y+=(1.68+h-pos.y)*.48
}
dirty=true
}
function tick(ms){let dt=clamp((ms-prevTime)*.001,0,.089);prevTime=ms;
if(!off&&started&&!document.querySelector('dialog[open]')){
let f=speedY+(keys.KeyW||keys.ArrowUp?1:0)-(keys.KeyS||keys.ArrowDown?1:0),s=speedX+(keys.KeyD||keys.ArrowRight?1:0)-(keys.KeyA||keys.ArrowLeft?1:0),den=Math.max(1,Math.hypot(s,f));
if(mode==='air'){if(s||f){yaw+=s*dt;zoom(Math.exp(-.72*f*dt))}}
else if(s||f){let v=(mode==='walk'&&courtSurface(pos.x,pos.z)!==null||mode==='climb'||mode==='upper'||(mode==='walk'&&pos.z>=-5.71&&pos.z<12.2&&pos.x> -28&&pos.x<10.9)||mode==='hall'||mode==='stair'||mode==='wstair'||mode==='wdeck'||(pos.x< -34&&pos.z> -8&&pos.z<29.42)||(pos.x-mx)**2+(pos.z-mz)**2<65?1.94:4.35)*((keys.ShiftLeft||keys.ShiftRight||stickRun)?1.8:1)*dt/den;move((Math.sin(yaw)*f+Math.cos(yaw)*s)*v,(-Math.cos(yaw)*f+Math.sin(yaw)*s)*v)}
flyStep(dt);if(dirty)draw()
}
if(!off)requestAnimationFrame(tick)}
// pos.y follows the ground and walkable stair treads. The airborne eye follows its
// own trajectory, so climbing a step meets the ground sooner, descending takes longer.
const hopButton=$('jump'),jumpState={active:false,h:0,eye:0,v:0};
function landJump(){
 if(!jumpState.active)return;
 jumpState.active=false;jumpState.h=jumpState.v=0;
 hopButton.classList.remove('airborne');dirty=true
}
function takeOff(){
 if(!liveWalk()||jumpState.active||$('veil').style.opacity==='0.88')return;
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

