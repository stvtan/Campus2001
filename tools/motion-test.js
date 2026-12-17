// Run after walk-test.js, against the same world and collision code.
{
 started=true;off=false;place=2;subIndex=0;
 const start=(x=-3.3,z=-54,h=fieldRise,angle=pi/2)=>{
  landJump();clearMove();mode='walk';passageFloor=0;stairRun=null;
  pos.set(x,h+1.68,z);yaw=angle;pitch=0;steadyView=false
 };
 const frames=(n,hz=60)=>{for(let j=0;j<n;j++)advanceWalk(1/hz)};
 const atEast=()=>start(...east(.96,-4.81),eastFloor(0),pi+pitchParts[2].a);
 const speed=()=>Math.hypot(strideState.vx,strideState.vz);
 let baseline;
 for(const hz of [30,60,90,120,144]){
  start();keys.KeyW=true;frames(1,hz);
  assert.ok(speed()>0&&speed()<1.2);
  frames(hz-1,hz);closeTo(speed(),3.6);
  const end=pos.x;
  delete keys.KeyW;frames(hz,hz);
  closeTo(speed(),0);closeTo(pos.x-end,.141,.003);
  if(!baseline)baseline=pos.x;
  closeTo(pos.x,baseline,.001);
  closeTo(strideState.weight,0);closeTo(strideState.lean,0);
  start();keys.KeyW=keys.KeyD=true;frames(hz,hz);closeTo(speed(),3.6);
  closeTo(Math.hypot(pos.x+3.3,pos.z+54),end+3.3,.001);
  atEast();keys.KeyW=true;
  let prev=pos.y,peak=0,steps=0;
  for(let j=0;j<4*hz;j++){
   const y=pos.y;advanceWalk(1/hz);placeWalkingCamera();
   if(pos.y>y+.1)steps++;
   peak=Math.max(peak,Math.abs(camera.position.y-prev));prev=camera.position.y
  }
  assert.equal(steps,9);
  assert.ok(peak<1.85/hz,'东梯镜头高度突变 '+[hz,peak]);
  delete keys.KeyW;const foot=pos.clone();frames(hz,hz);placeWalkingCamera();
  assert.ok(pos.distanceTo(foot)<.06);closeTo(camera.position.distanceTo(pos),0);
  closeTo(pos.y,1.68+(eastFloor(0)+eastFloor(1))/2)
 }
 start();speedY=.4;frames(30);closeTo(speed(),1.44);
 speedY=1;stickRun=true;frames(30);closeTo(speed(),5.94);
 assert.ok(strideState.run>.9);
 clearMove();const here=pos.clone();frames(60);
 closeTo(pos.distanceTo(here),0);closeTo(strideState.run,0);
 start();steadyView=true;keys.KeyW=keys.ShiftLeft=true;frames(30);placeWalkingCamera();
 closeTo(speed(),5.94);closeTo(strideState.run,0);closeTo(camera.position.distanceTo(pos),0);
 start();takeOff();frames(18);assert.ok(jumpState.h>.47&&jumpState.h<.5);
 frames(16);takeOff();frames(6);assert.ok(jumpState.active&&jumpState.v>0);
 frames(39);assert.ok(!jumpState.active&&strideState.offset<0);
 frames(60);closeTo(strideState.offset,0);closeTo(strideState.lift,0);
 start();keys.KeyW=true;advanceWalk(.09);pauseInput();
 assert.equal(speed(),0);assert.equal(jumpState.active,false);
 // A finished step should stop rendering, including while pressing against a wall.
 start(-.5,-3,.6,-pi/2);keys.KeyW=true;frames(120);dirty=false;frames(1);
 assert.ok(!dirty&&speed()===0&&strideState.weight===0);
 start();mode='air';keys.KeyD=true;advanceWalk(.05);closeTo(yaw,pi/2+.05);
 console.log('通过 · 30/60/90/120/144 Hz 起停、斜行、东梯九级缓冲、摇杆、稳定镜头、跳跃、贴墙和暂停');
}
