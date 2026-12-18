// Synthesize short sole contacts locally. Audio only starts after a user gesture.
function trailAudio(){
 let ctx, sample;
 function unlock(){
  if(!window.AudioContext)return;
  try{
   ctx??=new AudioContext();
   if(ctx.state==='suspended')ctx.resume().catch(()=>{})
  }catch{}
 }
 addEventListener('pointerdown',unlock);
 addEventListener('keydown',e=>{if(!e.repeat&&liveWalk())unlock()});
 return (volume,rate)=>{
  if(!ctx||ctx.state!=='running')return;
  if(!sample){
   sample=ctx.createBuffer(1,Math.ceil(.165*ctx.sampleRate),ctx.sampleRate);
   const pcm=sample.getChannelData(0);
   let low=0,seed=2026;
   for(let i=0;i<pcm.length;i++){
    const t=i/ctx.sampleRate;
    seed=(Math.imul(seed,1664525)+1013904223)>>>0;
    low+=.14*(seed/2147483648-1-low);
    pcm[i]=Math.min(1,t*400)*(Math.sin(590*t)*.41+low)*Math.exp(-31*t)
   }
  }
  const source=ctx.createBufferSource(),amp=ctx.createGain();
  source.buffer=sample;source.playbackRate.value=rate;amp.gain.value=volume;
  source.connect(amp).connect(ctx.destination);source.start()
 }
}
const footfall=trailAudio();
// Standalone public walk controller. Dimensions, speeds and step cadence
// match the offline calibration. The world owns all wall and floor contacts.
const walking={
 settings:{fov:74}, tuning:{walk:3.8,sprint:6.4,crouch:1.9,jumpApex:1,bobX:.013,bobY:.024,landDip:.36,rollStrafe:.02},
 player({input,physics,camera}){
  const tune=this.tuning, gravity=21;
  const motion=new T.Vector3(), eye=new T.Vector3(), foot=new T.Vector3();
  let phase,level,lean,bob,coyote,queued,air,dip,spring,field;
  const player={pos:foot,eye,vel:motion,
   reset(start){
    Object.assign(player,{speed:0,onGround:true,yaw:start.yaw,pitch:0,crouching:false,sprinting:false});
    motion.set(0,0,0);foot.copy(start.pos);
    phase=lean=bob=coyote=queued=air=dip=spring=0;level=tune.eye;
    eye.copy(foot);eye.y+=level;field=camera.fov=walking.settings.fov
   },
   update(dt){
    const ease=(a,b,k)=>a+(b-a)*(1-Math.exp(-k*dt));
    this.yaw-=input.look.dx;
    this.pitch=clamp(this.pitch-input.look.dy,-1.5,1.5);
    const {x,y}=input.move, right=Math.cos(this.yaw), across=Math.sin(this.yaw);
    this.crouching=input.crouch;
    const run=input.sprint&&y>.55&&Math.abs(x)<.6&&!this.crouching;
    this.sprinting=run&&(this.onGround?this.speed>tune.walk*.6:this.sprinting);
    const rate=(this.crouching?tune.crouch:run?tune.sprint:tune.walk)*(1+.18*Math.min(0,y));
    const dx=rate*(right*x-across*y)-motion.x,dz=-rate*(across*x+right*y)-motion.z;
    const active=x*x+y*y>.01;
    const maxDelta=(this.onGround?(active?34:26):(active?9:.6))*dt;
    const fraction=Math.min(1,maxDelta/(Math.hypot(dx,dz)||1));
    motion.x+=dx*fraction;motion.z+=dz*fraction;
    coyote=this.onGround?.12:Math.max(0,coyote-dt);
    queued=input.pressed('jump')?.13:Math.max(0,queued-dt);
    if(coyote&&queued){
     footfall(.065,1.3);motion.y=Math.sqrt(2*gravity*tune.jumpApex);
     this.crouching=this.onGround=false;queued=coyote=0
    }
    motion.y=Math.max(-40,motion.y-gravity*dt/2);
    const descent=motion.y;
    this.onGround=physics.moveCapsule(foot,motion,dt).onGround;
    if(this.onGround){
     if(air>.12){footfall(.14,.83);spring+=Math.max(-3.2,descent*tune.landDip);phase=.35}
     air=0
    }else{air+=dt;motion.y-=gravity*dt/2}
    this.speed=Math.hypot(motion.x,motion.z);
    const stride=this.crouching?1.05:this.sprinting?2.1:1.55;
    const old=phase;
    if(this.onGround)phase=this.speed>.5?phase+dt*this.speed/stride:ease(phase,Math.round(phase),8);
    if(this.speed>.5&&Math.floor(phase)>Math.floor(old))footfall(this.sprinting?.13:.09,Math.floor(phase)%2?1.08:.96);
    const gain=this.crouching?.7:this.sprinting?1.9:1;
    bob=ease(bob,this.onGround?Math.min(1,this.speed/tune.walk)*gain:0,9);
    lean=ease(lean,-(motion.x*right-motion.z*across)*tune.rollStrafe/tune.sprint,8);
    level=ease(level,this.crouching?tune.crouchEye:tune.eye,11);
    spring-=(150*dip+17*spring)*dt;dip=clamp(dip+spring*dt,-.2,.05);
    const lateral=Math.sin(pi*phase)*tune.bobX*bob;
    eye.set(foot.x+right*lateral,foot.y+level+dip-Math.cos(tw*phase)*tune.bobY*bob,foot.z-across*lateral);
    camera.rotation.set(this.pitch+.12*dip,this.yaw,lean+.35*lateral,'YXZ');
    field=ease(field,walking.settings.fov+(this.sprinting?6:0),7);
    if(Math.abs(camera.fov-field)>.01)camera.fov=field
   }
  };
  return player
 }
};
