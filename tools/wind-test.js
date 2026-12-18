// Exercise the authored mesh, weather transitions and idle scheduler separately
// from the real GPU checks. The sport meshes here are still pre-batch.
{
 const flags=sportMeshes.filter(o=>o.material.userData?.flag);
 assert.equal(flags.length,1);
 const flag=flags[0],g=flag.geometry,p=g.attributes.position;
 assert.equal(flag.castShadow,false);
 assert.equal(g.index.count,48*24*6);
 const worldPoint=i=>new T.Vector3().fromBufferAttribute(p,i).applyMatrix4(flag.matrixWorld);
 const top=worldPoint(0);
 for(let i=0;i<=24;i++){
  const a=worldPoint(49*i),b=worldPoint(49*i+48);
  closeTo(a.x,top.x);closeTo(a.z,top.z);
  closeTo(a.y,top.y-1.78*i/24);
  closeTo(a.distanceTo(b),2.67);
  closeTo(g.attributes.uv.getX(49*i),0)
 }
 const [x,y,z]=sideViews[4][5][1];
 assert.ok(free(x,z));closeTo(y,fieldY(x,z)+routeEye);
 const saved=renderer,priorMode=mode,priorDirty=dirty;
 const gl={createQuery:()=>({}),beginQuery:()=>{},endQuery:()=>{},deleteQuery:()=>{},
  QUERY_RESULT_AVAILABLE:1,QUERY_RESULT:2,getQueryParameter:(_,what)=>what===1||show};
 renderer={getContext:()=>gl};
 mode='walk';dirty=false;
 const w=campusWind;
 const profile=(preset,hz)=>{
  Object.assign(w,{strength:.58,heading:.38,time:0,phase:0});
  w.fly.value=.58;
  let lo=1,hi=0,sum=0,delay=0,phase=0;
  for(let i=0;i<30*hz;i++){
   advanceWind(1/hz,campusWeather[preset]);
   assert.ok(w.phase>phase&&w.strength>0&&w.strength<=1);
   phase=w.phase;
   lo=Math.min(lo,w.strength);hi=Math.max(hi,w.strength);
   delay=Math.max(delay,Math.abs(w.strength-w.fly.value));sum+=w.strength
  }
  return {mean:sum/(hz*30),lo,hi,delay,phase}
 };
 const clear=profile(0,60),evening=profile(1,60),cloud=profile(2,60);
 assert.ok(clear.lo<.22&&clear.hi>.8&&clear.delay>.09);
 assert.ok(evening.mean<clear.mean&&clear.mean<cloud.mean);
 for(const hz of [30,120,144]){
  const r=profile(0,hz);
  closeTo(clear.mean,r.mean,.002);closeTo(clear.phase,r.phase,.2)
 }
 const before=w.strength;
 advanceWind(1/60,campusWeather[2]);assert.ok(Math.abs(w.strength-before)<.05);
 watchFlag(flag);
 const render=()=>{flag.onBeforeRender(renderer,scene,camera);flag.onAfterRender(renderer,scene,camera)};
 let show=false;
 for(show of [false,true]){
  resetFlagView();assert.ok(!windStep(.016,10));render();
  assert.ok(windStep(.016,30));render();
  assert.equal(windStep(.016,100),show);
  render();assert.equal(windStep(.016,200),show);
  assert.equal(flagView.visible,show);
 }
 const paused=w.time;
 reduceBreeze.matches=true;assert.ok(!windStep(.05,300));reduceBreeze.matches=false;
 document.hidden=true;assert.ok(!windStep(.05,400));document.hidden=false;
 mode='air';assert.ok(!windStep(.05,500));closeTo(paused,w.time);
 resetFlagView();renderer=saved;mode=priorMode;dirty=priorDirty;
 console.log('通过 · 国旗网格、旗杆固定边、三种天气和阵风延迟，停步可见性、遮挡及减少动态效果')
}
