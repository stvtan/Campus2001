// Evaluated after the page script in geometry.cjs, with the same shared scope.
const closeTo=(a,b,tol=.0001)=>assert.ok(Math.abs(a-b)<tol,a+' ≠ '+b);
let built=[];
scene.traverse(o=>{
 if(o.isMesh&&!o.material.transparent&&!o.material.userData?.plant)built.push(o)
});
const ray=new T.Raycaster();
function trace(a,b){
 const from=new T.Vector3(...a),delta=new T.Vector3(...b).sub(from);
 ray.near=.002;ray.far=delta.length();
 ray.set(from,delta.normalize());
 return ray.intersectObjects(built,false).find(hit=>hit.object.visible)
}
function clear(a,b){
 const hit=trace(a,b);
 assert.ok(!hit,'通过 '+a+' 到 '+b+' 时撞到 '+hit?.point.toArray())
}
function footing(x,z,y){
 const hit=trace([x,y+1.76,z],[x,y-.20,z]);
 assert.ok(hit,'没有地板 '+[x,z,y]);
 assert.ok(Math.abs(hit.point.y-y)<.028,"踏面不符 "+[x,z,y]+" 命中 "+hit.point.y)
}
function travel(f,points,last=f){
 mode=f===0?'walk':f===1?'hall':'upper';passageFloor=f;stairRun=null;
 const [X,Z]=points[0];
 const ground=lectureHeight(X,Z,f)??passageY(X,Z,f)??(f?frontSurface(f):entryHeight(X,Z)??fieldY(X,Z));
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
// V26: the classroom and the stair share the 16 m west end, with a single straight rear wall.
closeTo(classroom.east-galleryStair.west,16);
closeTo(classroom.east-classroom.west,9.6);
closeTo(classroom.front-classroom.rear,7.24);
for(let x=-32.7;x< -21;x+=.42){
 for(let z=-15.7;z< -9.4;z+=.48){
  clear([x,24,z],[x,1,z]);
  assert.equal(entryHeight(x,z),null)
 }
}
for(let x=-27.8;x< -21.5;x+=.41)clear([x,24,-8.08],[x,1,-8.08]);
console.log('通过 · 西梯和过道完全在北墙以内，旧外凸区域无墙、平台或屋面');
for(let f=0;f<=4;f++){
 const eye=frontSurface(f)+1.68;
 for(const x of [...classDoor,washBay.door,...(f?[smallOfficeDoor]:[])]){
  for(let j=0;j<13;j++)assert.ok(nearRooms(x,1.5-j/10,f),'门口被挡 '+[f,x,j]);
  clear([x,eye,2.41],[x,eye,.29])
 }
 for(let j=0;j<=70;j++)assert.ok(nearRooms(-20.4+j/10,.38,f),'教室被隔断');
 assert.equal(nearRooms(-10,1.16,f),f===0);
 const pose=frontCheck(f);
 assert.equal(pose[0],frontCheck(0)[0]);assert.equal(pose[2],frontCheck(0)[2]);
 closeTo(pose[1],f?1.83+3.68*f:2.28);
 // Cross the old notch along both axes, including at desk and head heights.
 for(let x of [-20.55,-18.42,-13.67]){
  footing(x,-6.94,frontSurface(f));
  assert.equal(nearRooms(x,-7.65,f),false)
 }
 for(const h of [.45,1.68,2.05]){
  const y=frontSurface(f)+h;
  clear([-20.55,y,2.4],[-20.55,y,-6.94]);
  clear([-20.55,y,-6.94],[-13.68,y,-6.94]);
  clear([-13.68,y,-6.94],[-13.68,y,.41]);
  clear([-20.55,y,.41],[-13.31,y,.41])
 }
 for(let x of [-19.92,-16.80,-13.68])clear([x,eye,-6.95],[x,eye,-35]);
 // Locate both real boards and the east lectern.
 const hit=dx=>trace([-13.71,eye,-3.24],[dx,eye,-3.24]);
 assert.ok(hit(-11).point.x> -12.5);
 assert.ok(trace([-20.55,eye,-3.24],[-22,eye,-3.24]).point.x< -21.3);
 assert.ok(!nearRooms(-12.88,-3.24,f));
 const route=[[-13.31,2.31],[-13.31,.41],[-20.55,.41],[-20.55,-6.94],[-13.68,-6.94],[-13.68,.41],[-20.55,.41],[-20.55,2.31]];
 travel(f,route);travel(f,route.reverse());
 const westExit=[[-13.31,2.31],[-27.1,2.31],[-27.1,-1.55],[-28.60,-1.55]];
 travel(f,westExit);travel(f,westExit.reverse());
 const up=[[-27.1,-1.55],[-27.1,-5.04],[-22.56,-5.04],[-22.56,-6.76],[-27.1,-6.76],[-27.1,-1.55]];
 for(const h of [.27,1.68,2.08]){
  const low=frontSurface(f)+h,high=frontSurface(f+1)+h,mid=(low+high)/2;
  clear([-26.25,low,-5.04],[-23.28,mid,-5.04]);
  clear([-22.56,mid,-5.04],[-22.56,mid,-6.76]);
  clear([-23.28,mid,-6.76],[-26.25,high,-6.76])
 }
 travel(f,up,f+1);travel(f+1,up.reverse(),f)
}
// Check the actual opening between the stairwell and the angled wing even at roof level.
for(let f=0;f<=5;f++){
 for(const h of [.4,1.68,2.04]){
  const y=frontSurface(f)+h;
  clear([-27.1,y,-6.76],[-27.1,y,-1.55]);
  clear([-27.1,y,-1.55],[-28.60,y,-1.55])
 }
}
console.log('通过 · 五层矩形教室、东西双门、北窗视线、办公室与卫生间入口、逐层视点、西梯双向折返');
for(let j=0;j<60;j++)assert.ok(nearRooms(-10,1.5-j/10,0));
assert.ok(entryHeight(-10,4.8)<entryHeight(-10,3));
assert.ok(entryHeight(-10,-5.2)<entryHeight(-10,0));
for(const [x,stair,n,top] of [[-10,forecourt,4,.60],[0,portal,3,.45]]){
 assert.equal(stair.count,n);
 for(let i=0;i<n;i++){
  const z=stair.edge+(i+.5)*stair.run,y=top*(n-i)/n;
  closeTo(entryHeight(x,z),y);footing(x,z,y)
 }
}
for(let i=0;i<forecourt.innerCount;i++){
 const z=forecourt.inner-(i+.5)*forecourt.run;
 footing(-10,z,entryHeight(-10,z))
}
const crossGallery=[[0,14],[0,2.31],[-13.31,2.31],[-13.31,.41],[-20.55,.41],[-20.55,2.31]];
travel(0,crossGallery);travel(0,crossGallery.reverse());
const court=[[-10,8],[-10,-9]];
travel(0,court);travel(0,court.reverse());
console.log('通过 · 前院四级、门厅三级、一楼内院通道，踏面与脚下高度一致');
const elbows=[[6.22,2.86],[6.22,3.56],[17.8,3.56],[17.8,8.6],[28.55,8.6]];
const linkRoute=[[0,14],[0,2.18],[-3.27,2.18],[-3.27,6.86],[-4.52,6.86],[-4.52,2.86],...elbows];
travel(0,linkRoute,1);closeTo(pos.y,5.51);
for(const p of [[29.2,7.64],[14,4.87],[14,2.22],[19.5,3.56],[21,3.56],[16.3,6],[19.3,6],[24,7.2],[24,10]])
 assert.ok(!free(...p),'可穿过连廊外壁 '+p);
travel(1,linkRoute.reverse(),0);
for(const h of [.26,1.68,2.04]){
 const y=frontSurface(1)+h;
 clear([-2,y,2.9],[17.8,y,2.9]);
 clear([6,y,3.56],[17.8,y,3.56]);
 clear([17.8,y,3.56],[17.8,y,8.6]);
 clear([17.8,y,8.6],[28.61,y,8.6])
}
for(const [x,z] of [[1,2.89],[4,2.89],[5.2,2.89],[11.95,3.56],[17.8,6],[22,8.6],...elbows])footing(x,z,frontSurface(1));
for(let f of [2,3,4]){
 mode='upper';passageFloor=f;
 for(const point of [[5.05,2.86],...elbows])assert.ok(!free(...point),'其他楼层可进入连廊 '+point)
}
console.log('通过 · 主梯到二楼玻璃连廊，右转后左转到阶梯教室门前，双向通行、两侧和旧直线路径封闭');
const musicPath=[[10,8.6],[26.5,8.6],[26.5,14],musicCoord(0,10.76),musicCoord(0,3.85)];
travel(0,musicPath);travel(0,musicPath.reverse());
for(const [x,z] of linkPosts)assert.ok(!free(x,z),'下方柱列可穿过 '+[x,z]);
for(const x of [27.5,43]){
 assert.ok(!free(x,5.4),'音乐楼三角端可穿过');
 assert.ok(trace([x,15,5.4],[x,7,5.4]),'缺三角形屋顶')
}
assert.ok(trace([35,15,11],[35,7,11]),'缺弧形屋顶');
clear([26.3,12,2],[26.3,1,2]);clear([42,12,9],[42,1,9]);
console.log('通过 · 音乐楼三角形和弧形屋面、楼下柱间到一楼教室双向通行');
// V27. Sample actual movement and the rendered fabric independently.
const originalMeshes=built;
built=built.filter(o=>{
 const b=new T.Box3().setFromObject(o);
 return b.max.x>16&&b.min.x<47&&b.min.y<8.5&&b.max.z> -37&&b.min.z<13
});
const [depart,corner,northDoor]=northPath;
const fieldEnd=pitchWorld(1,northBay.u,-4.72),outside=pitchWorld(1,northBay.u,-8.38);
const cross=pitchWorld(1,northBay.u,0),under=pitchWorld(1,northBay.u,8.8);
const turnIn=sidePoint(lecture.doorT,2.8);
const hallPath=[fieldEnd,cross,depart,corner,northDoor,turnIn,[mx,-1.09],[mx,1.07],[mx,7.88],[mx-1.93,7.88],[mx-1.93,8.6],[link2.door,8.6],[27,8.6]];
const steps=[pitchWorld(1,northBay.u,6.45),corner,northDoor,sidePoint(lecture.doorT,.76),sidePoint(11.93,.76),[mx+5.28,5.62],[mx+5.28,7.96],[mx,7.96]];
const checkPath=(path,f)=>{
 for(let i=1;i<path.length;i++){
  const [a,b]=path[i-1],[c,d]=path[i],n=Math.ceil(Math.hypot(c-a,d-b)/.65);
  let last;
  for(let k=0;k<=n;k++){
   const x=a+(c-a)*k/n,z=b+(d-b)*k/n;
   const y=lectureHeight(x,z,f)??(f?frontSurface(1):.15);
   footing(x,z,y);
   if(last)for(const h of [.29,1.67,2.02])clear([last[0],last[1]+h,last[2]],[x,y+h,z]);
   last=[x,y,z]
  }
 }
};

const outerRoute=[[-1.48,2.4],[-1.48,-26.71],[19,-26.71],
 pitchWorld(1,2.2,-4.64),fieldEnd];
travel(1,outerRoute);travel(1,[...outerRoute].reverse());
travel(1,hallPath);travel(1,[...hallPath].reverse());
checkPath(hallPath,1);
travel(0,steps,1);travel(1,[...steps].reverse(),0);
checkPath(steps.slice(0,4),0);checkPath(steps.slice(4),1);
for(let k=0;k<sideViews[8].length;k++){
 const [x,y,z]=sideViews[8][k][1];
 mode=[0,4,5,6,10,11].includes(k)?'hall':'walk';
 assert.ok(free(x,z),'视点无法移动 '+sideViews[8][k][0]);
 if(k===0||k>=4&&k!==12&&k!==13)closeTo(y,(lectureHeight(x,z,seamFloor())??frontSurface(1))+1.68)
}
for(let j=0;j<lecture.count;j++){
 const [x,z]=sidePoint(lecture.stairStart+(j+.5)*lecture.step,.76);
 footing(x,z,lectureHeight(x,z,1))
}
for(let j=0;j<lecture.rows;j++){
 const z=lecture.front-(j+.5)*lecture.pitch;
 closeTo(lectureHeight(mx,z,1),frontSurface(1)+(j+1)*lecture.rise);
 assert.equal(northWalk(mx+1.36,z,1),false)
}
for(let j=0;j<2;j++){
 const [x,z]=northSide(lecture.half)[j], [X,Z]=northSide(lecture.half)[j+1];
 assert.equal(northWalk((x+X)/2,(z+Z)/2,1),false)
}
for(const [x,z] of [[18,-.6],[26,-7.6],[30,-11],[32,-5]]){
 clear([x,13,z],[x,.48,z]);assert.ok(free(x,z))
}
mode='walk';assert.ok(crossingOpen&&free(...cross));
const solidBlocks=built.filter(o=>o.userData.infill);
assert.ok(solidBlocks.length>0);
setPassage(true);
assert.ok(solidBlocks.every(o=>!o.visible));
const testPassage=[pitchWorld(1,northBay.u,-14),outside,fieldEnd,cross,depart,under];
travel(0,testPassage);travel(0,[...testPassage].reverse());
checkPath(testPassage.slice(1),0);
const exitPoint=pitchWorld(1,northBay.u,5.63);
setPassage(false);assert.ok(free(...cross)&&!free(...exitPoint));
assert.ok(trace([cross[0],1.72,cross[1]],[under[0],1.72,under[1]]));
setPassage(true);assert.ok(free(...exitPoint));
built=originalMeshes;
console.log('通过 · 两条二楼连廊、南讲台北后排、北门侧梯与廊下往返，穿楼对照开关');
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

// V28. Include the real beds, court equipment, walls and terrace meshes.
const added=scene.children.length;
buildGrounds();buildGym();flora();raiseField();actorStart=lifeBounds.length;
scene.updateMatrixWorld(true);
built=originalMeshes.filter(o=>o.visible);
for(const g of scene.children.slice(added))g.traverse(o=>{
 if(o.isMesh&&!o.material.transparent&&!o.material.userData?.plant)built.push(o)
});
built=built.filter(o=>{
 const b=new T.Box3().setFromObject(o);
 return b.max.y>=-.02&&b.min.y<4.2&&b.max.z>=-119&&b.min.z<-15
});
for(const z of [-54,-90,-115]){
 const route=[[-3.3,z],[11,z],[z===-54?19:15,z]];
 travel(0,route);travel(0,[...route].reverse());
 for(const x of [-3.3,5,6.64,6.66,8.27,9.62,11.44,15]){
  closeTo(fieldY(x,z),fieldRise);footing(x,z,fieldRise);
 }
 for(const h of [.28,1.68,2.01])clear([-3.3,fieldRise+h,z],[15,fieldRise+h,z])
}
for(const z of [-46,-60,-107])assert.equal(free(8.27,z),false);
const axis=v=>pitchWorld(1,northBay.u,v);
const approach=[axis(-25.4),axis(-14.23),axis(-10),axis(-5.08),cross,depart,under,corner,northDoor];
const all=[[-3.3,-54],[15,-54],...approach];
travel(0,all);travel(0,[...all].reverse());
for(let n=0;n<=8;n++){
 const z=southApron.top+(southApron.bottom-southApron.top)*n/8;
 const y=fieldRise*(1-n/8);
 closeTo(fieldY(19,z),y);footing(19,z,y)
}
for(let n=0;n<courtFlight.count;n++){
 const v=courtFlight.edge-(n+.5)*courtFlight.run;
 for(const [x,z] of [axis(v),pitchWorld(2,2.69,v)]){
  const y=treadTop(courtFlight,n);
  closeTo(lectureHeight(x,z,0),y);footing(x,z,y)
 }
}
for(let n=0;n<courtFlight.inside;n++){
 const [x,z]=axis(courtFlight.descent+(n+.5)*courtFlight.run);
 footing(x,z,courtDrop(n+1))
}
// The landing, not the floor at courtyard level, connects the two sides of the bend.
for(const [part,u] of [[1,courtFlight.left],[2,courtFlight.right]]){
 assert.equal(free(...pitchWorld(part,u,courtFlight.edge-1.2)),false);
 assert.equal(free(...pitchWorld(part,u,courtFlight.edge+.9)),true)
}
for(let j=0;j<courtFlight.westCount;j++){
 const u=courtFlight.west+(j+.5)*courtFlight.run,[x,z]=pitchWorld(0,u,-4.85);
 closeTo(lectureHeight(x,z,0),galleryTop(u));footing(x,z,galleryTop(u))
}
const sideTrip=[axis(-5.08),pitchWorld(1,2,-5.08),pitchWorld(0,25,-5.08),pitchWorld(0,10.8,-5.08)];
travel(0,sideTrip);travel(0,[...sideTrip].reverse());
const westFlight=[[-40.8,-26],[-40.8,-24],[-40.8,-20]];
travel(0,westFlight);travel(0,[...westFlight].reverse());
for(let j=0;j<9;j++){
 const z=-23.8+.33*(j+.5);
 footing(-40.8,z,fieldY(-40.8,z))
}
for(const [name,[x,y,z]] of sideViews[5]){
 assert.ok(free(x,z),'球场视点 '+name+' 被挡');
 closeTo(y,1.68+(lectureHeight(x,z,0)??fieldY(x,z)))
}
console.log('通过 · 两场三个平层开口、篮球场下坡、楼前折阶、穿楼至北门、西侧下阶，双向通行与实际踏面');
