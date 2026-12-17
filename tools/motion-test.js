// Exercise the imported controller against the actual campus routes and heights.
{
 started=true;off=false;
 const start=(x=-3.3,z=-54,h=fieldRise,angle=pi/2)=>{
  clearMove();mode='walk';passageFloor=0;stairRun=null;
  pos.set(x,h+routeEye,z);yaw=angle;pitch=0;steadyView=false
 };
 const frames=(n,hz=60)=>{for(let j=0;j<n;j++)advanceWalk(1/hz)};
 const eye=()=>{placeWalkingCamera();return camera.position.y};
 const atEast=()=>start(...east(.96,-4.81),eastFloor(0),pi+pitchParts[2].a);
 // Spawn just outside the gate. The entrance should be clear even with pupils present.
 people();select(place);
 assert.equal(poi[place][0],'校门');assert.equal(mode,'walk');
 assert.ok(pos.z>24.56&&pos.z<31&&free(pos.x,pos.z));
 const gate=pos.clone();closeTo(eye(),pupilSize.eye);
 keys.KeyW=true;frames(240);
 assert.ok(pos.z<15&&Math.abs(pos.x)<1,'进校路线受阻 '+pos.toArray());
 select(0);closeTo(pos.distanceTo(gate),0);
 console.log('通过 · 校门口起步、直行进入前院和返回校门');
 for(const hz of [30,60,90,120,144]){
  start();keys.KeyW=true;frames(1,hz);closeTo(walker.speed,34/hz);
  frames(hz-1,hz);closeTo(walker.speed,3.8);
  const end=pos.x;
  delete keys.KeyW;frames(hz,hz);
  closeTo(walker.speed,0);closeTo(pos.x-end,.27,.01);
  start();keys.KeyW=keys.KeyD=true;frames(hz,hz);closeTo(walker.speed,3.8);
  closeTo(Math.hypot(pos.x+3.3,pos.z+54),end+3.3,.001);
  for(const sprint of [false,true]){
   const target=sprint?6.4:3.8;
   start(-10,8,0,0);keys.KeyW=true;keys.ShiftLeft=sprint;frames(Math.ceil(hz*.3),hz);
   while(pos.z> -7){
    const z=pos.z;frames(1,hz);closeTo((z-pos.z)*hz,target)
   }
   atEast();keys.KeyW=true;keys.ShiftRight=sprint;
   let prev=eye(),peak=0,steps=0;
   for(let j=0;j<Math.round(8.2*hz/target);j++){
    const y=pos.y;frames(1,hz);const current=eye();
    if(pos.y>y+.1)steps++;
    if(j>hz*.23)closeTo(walker.speed,target);
    peak=Math.max(peak,Math.abs(current-prev));prev=current
   }
   assert.equal(steps,9);
   assert.ok(peak<(sprint?4.15:2.9)/hz,'东梯镜头高度突变 '+[hz,peak]);
   delete keys.KeyW;frames(2*hz,hz);
   closeTo(eye(),(eastFloor(0)+eastFloor(1))/2+1.48);
   closeTo(pos.y,routeEye+(eastFloor(0)+eastFloor(1))/2)
  }
 }
 for(const [key,target] of [['KeyA',3.8],['KeyS',3.8*.82],['KeyD',3.8]]){
  start();keys[key]=keys.ShiftLeft=true;frames(18);closeTo(walker.speed,target)
 }
 start();keys.KeyA=true;frames(15);const turnZ=pos.z;
 keys.KeyA=false;keys.KeyD=true;frames(8);assert.ok(walker.vel.z>0&&turnZ-pos.z<.23);
 start();speedY=.4;frames(30);closeTo(walker.speed,1.52);
 speedY=1;stickRun=true;frames(30);closeTo(walker.speed,6.4);
 start();closeTo(eye()-fieldRise,1.48);
 keys.KeyC=true;frames(48);closeTo(eye()-fieldRise,.93);
 keys.KeyW=true;frames(20);closeTo(walker.speed,1.9);
 delete keys.KeyC;delete keys.KeyW;frames(100);closeTo(eye()-fieldRise,1.48);
 start();takeOff();frames(19);assert.ok(!walker.onGround);closeTo(walker.pos.y-fieldRise,jimao.tuning.jumpApex,.001);
 frames(15);takeOff();frames(6);assert.ok(!walker.onGround&&walker.vel.y>0);
 frames(40);assert.ok(walker.onGround);frames(110);closeTo(eye()-fieldRise,1.48);
 start();steadyView=true;keys.KeyW=keys.ShiftLeft=true;frames(30);
 closeTo(eye()-fieldRise,1.48);closeTo(camera.position.x,pos.x);closeTo(camera.position.z,pos.z);
 pauseInput();closeTo(walker.speed,0);
 start(-.5,-3,.6,-pi/2);keys.KeyW=true;frames(120);dirty=false;frames(1);
 assert.ok(!dirty&&walker.speed===0);
 start();mode='air';keys.KeyD=true;advanceWalk(.05);closeTo(yaw,pi/2+.05);
 console.log('通过 · 几猫原控制器 30/60/90/120/144 Hz，室内外等速、冲刺、后退、斜行、跳跃、摇杆、急停、东梯九级和 1.48 / 0.93 米眼高');
}
