// Evaluated after the page script in geometry.cjs, with the same shared scope.
const closeTo=(a,b,tol=.0001)=>assert.ok(Math.abs(a-b)<tol,a+' ≠ '+b);
const built=[];
scene.traverse(o=>{
 if(o.isMesh&&!o.material.transparent&&!o.material.userData?.plant)built.push(o)
});
const ray=new T.Raycaster();
function trace(a,b){
 const from=new T.Vector3(...a),delta=new T.Vector3(...b).sub(from);
 ray.near=.002;ray.far=delta.length();
 ray.set(from,delta.normalize());
 return ray.intersectObjects(built,false)[0]
}
function clear(a,b){
 const hit=trace(a,b);
 assert.ok(!hit,'通过 '+a+' 到 '+b+' 时撞到 '+hit?.point.toArray())
}
function footing(x,z,y){
 const hit=trace([x,y+1.76,z],[x,y-.20,z]);
 assert.ok(hit,'没有地板 '+[x,z,y]);
 closeTo(hit.point.y,y,.028)
}
function travel(f,points,last=f){
 mode=f===0?'walk':f===1?'hall':'upper';passageFloor=f;stairRun=null;
 const [X,Z]=points[0];
 const ground=passageY(X,Z,f)??(f?frontSurface(f):entryHeight(X,Z)??0);
 pos.set(X,1.68+ground,Z);
 for(const [x,z] of points.slice(1)){
  const dx=x-pos.x,dz=z-pos.z,n=Math.ceil(Math.hypot(dx,dz)/.071);
  for(let k=0;k<n;k++){
   const y=pos.y;
   move(dx/n,dz/n);
   assert.ok(Math.abs(pos.y-y)<.21,'高度跳变 '+[y,...pos.toArray()])
  }
  closeTo(pos.x,x);closeTo(pos.z,z)
 }
 assert.equal(seamFloor(),last);
}
assert.equal(classDoor.length,2);
assert.ok(classroom.front-classroom.rear>8);
for(let f=0;f<=4;f++){
 const eye=frontSurface(f)+1.68;
 for(const x of [...classDoor,washBay.door,...(f?[smallOfficeDoor]:[])]){
  for(let j=0;j<13;j++)assert.ok(nearRooms(x,1.5-j/10,f),'门口被挡 '+[f,x,j]);
  clear([x,eye,2.41],[x,eye,.29])
 }
 for(let j=0;j<=90;j++)assert.ok(nearRooms(-22.7+j/10,.38,f),'教室被隔断');
 assert.equal(nearRooms(-10,1.16,f),f===0);
 const pose=frontCheck(f);
 assert.equal(pose[0],frontCheck(0)[0]);assert.equal(pose[2],frontCheck(0)[2]);
 closeTo(pose[1],f?1.83+3.68*f:2.66);
 // Cross the old notch along both axes, including at desk and head heights.
 for(let x of [-23.33,-18.42,-13.67]){
  footing(x,-6.94,frontSurface(f));
  assert.equal(nearRooms(x,-7.65,f),false)
 }
 for(const h of [.45,1.68,2.05]){
  const y=frontSurface(f)+h;
  clear([-23.33,y,2.4],[-23.33,y,-6.94]);
  clear([-23.33,y,-6.94],[-13.68,y,-6.94]);
  clear([-13.68,y,-6.94],[-13.68,y,.41]);
  clear([-23.33,y,.41],[-13.31,y,.41])
 }
 for(let x of [-22.52,-18.42,-14.70])clear([x,eye,-6.95],[x,eye,-35]);
 // Locate both real boards and the east lectern.
 const hit=dx=>trace([-13.71,eye,-3.24],[dx,eye,-3.24]);
 assert.ok(hit(-11).point.x> -12.5);
 assert.ok(trace([-23.50,eye,-3.24],[-25,eye,-3.24]).point.x< -24.3);
 assert.ok(!nearRooms(-12.88,-3.24,f));
 const route=[[-13.31,2.31],[-13.31,.41],[-23.33,.41],[-23.33,-6.94],[-13.68,-6.94],[-13.68,.41],[-23.33,.41],[-23.33,2.31]];
 travel(f,route);travel(f,route.reverse());
 const westExit=[[-13.31,2.31],[-26.55,2.31],[-26.55,-1.55],[-28.60,-1.55]];
 travel(f,westExit);travel(f,westExit.reverse());
 const up=[[-26.55,-1.55],[-26.55,-10.34],[-31.75,-10.34],[-31.75,-12.41],
  [-26.31,-12.41],[-26.31,-14.13],[-31.75,-14.13],[-31.75,-10.30],[-26.55,-10.30],[-26.55,-1.55]];
 travel(f,up,f+1);travel(f+1,up.reverse(),f)
}
// Check the actual opening between the stairwell and the angled wing even at roof level.
for(let f=0;f<=5;f++){
 for(const h of [.4,1.68,2.04]){
  const y=frontSurface(f)+h;
  clear([-26.55,y,-10.34],[-26.55,y,-1.55]);
  clear([-26.55,y,-1.55],[-28.60,y,-1.55])
 }
}
console.log('通过 · 五层矩形教室、东西双门、北窗视线、办公室与卫生间入口、逐层视点、西梯双向折返');
for(let j=0;j<60;j++)assert.ok(nearRooms(-10,1.5-j/10,0));
assert.ok(entryHeight(-10,4.8)<entryHeight(-10,3));
assert.ok(entryHeight(-10,-5.2)<entryHeight(-10,0));
for(const [x,stair,n,top] of [[-10,forecourt,7,.98],[0,portal,3,.45]]){
 assert.equal(stair.count,n);
 for(let i=0;i<n;i++){
  const z=stair.edge+(i+.5)*stair.run,y=top*(n-i)/n;
  closeTo(entryHeight(x,z),y);footing(x,z,y)
 }
}
for(let i=0;i<6;i++){
 const z=forecourt.inner-(i+.5)*forecourt.run;
 footing(-10,z,entryHeight(-10,z))
}
const crossGallery=[[0,14],[0,2.31],[-13.31,2.31],[-13.31,.41],[-23.33,.41],[-23.33,2.31]];
travel(0,crossGallery);travel(0,crossGallery.reverse());
const court=[[-10,8],[-10,-9]];
travel(0,court);travel(0,court.reverse());
console.log('通过 · 前院长阶、门厅短阶、一楼内院通道，踏面与脚下高度一致');
const linkRoute=[[0,14],[0,2.18],[-3.27,2.18],[-3.27,6.86],[-4.52,6.86],
 [-4.52,2.86],[6.22,2.86],[6.22,3.66],[28.55,3.66]];
travel(0,linkRoute,1);closeTo(pos.y,5.51);
assert.ok(!free(29.2,3.56));assert.ok(!free(14,4.87));assert.ok(!free(14,2.22));
travel(1,linkRoute.reverse(),0);
for(const h of [.26,1.68,2.04]){
 const y=frontSurface(1)+h;
 clear([-2,y,2.9],[28.61,y,2.9]);clear([6,y,3.56],[28.61,y,3.56])
}
for(let x of [1,4,5.2,8,11.95,15,21,28.54])footing(x,x<6?2.89:3.56,frontSurface(1));
for(let f of [2,3,4]){
 mode='upper';passageFloor=f;assert.ok(!free(12,3.56));assert.ok(!free(5.05,2.86))
}
console.log('通过 · 门厅经主梯到二楼玻璃连廊、圆楼门前折返，侧墙及其他楼层封闭');
assert.equal(window.campusMedia[36].length,60842*8);
unwrapDaylight();
let mappedFaces=0;
scene.traverse(o=>{
 if(o.userData.uvBounce?.some(x=>x>0)){
  mappedFaces++;
  assert.ok(o.userData.uvBounce.every(x=>x>=0&&x<=1))
 }
});
assert.ok(mappedFaces>5000,'缺少 V24 光照坐标');
console.log('通过 · V24 原有表面光照坐标匹配，已检查建筑网格',mappedFaces);
