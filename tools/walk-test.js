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
 const ground=lectureHeight(X,Z,f)??passageY(X,Z,f)??(f?frontSurface(f):entryHeight(X,Z)??(rostrumY(X,Z)??standY(X,Z))+fieldY(X,Z));
 pos.set(X,1.68+ground,Z);
 for(const [x,z] of points.slice(1)){
  const dx=x-pos.x,dz=z-pos.z,n=Math.ceil(Math.hypot(dx,dz)/.071);
  for(let k=0;k<n;k++){
   const y=pos.y;
   move(dx/n,dz/n);
   assert.ok(Math.abs(pos.y-y)<.21,'高度跳变 '+[y,...pos.toArray()])
  }
  assert.ok(Math.hypot(pos.x-x,pos.z-z)<.0001,'未到达 '+[x,z]+'，停于 '+[mode,seamFloor(),...pos.toArray()])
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
  for(const h of [pupilSize.eye,pupilSize.height,1.68]){
   const y=frontSurface(f)+h;clear([x,y,2.41],[x,y,.29])
  }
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
 for(const h of [.45,pupilSize.eye,pupilSize.height,1.68,2.05]){
  const y=frontSurface(f)+h;
  clear([-20.55,y,2.4],[-20.55,y,-6.94]);
  clear([-20.55,y,-6.94],[-13.68,y,-6.94]);
  clear([-13.68,y,-6.94],[-13.68,y,.41]);
  clear([-20.55,y,.41],[-13.31,y,.41])
 }
 for(let x of [-19.92,-16.80,-13.68])for(const y of [eye,frontSurface(f)+pupilSize.eye])clear([x,y,-6.95],[x,y,-35]);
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
 for(const h of [.27,pupilSize.eye,pupilSize.height,1.68,2.08]){
  const low=frontSurface(f)+h,high=frontSurface(f+1)+h,mid=(low+high)/2;
  clear([-26.25,low,-5.04],[-23.28,mid,-5.04]);
  clear([-22.56,mid,-5.04],[-22.56,mid,-6.76]);
  clear([-23.28,mid,-6.76],[-26.25,high,-6.76])
 }
 travel(f,up,f+1);travel(f+1,up.reverse(),f)
}
// Check the actual opening between the stairwell and the angled wing even at roof level.
for(let f=0;f<=5;f++){
 for(const h of [.4,pupilSize.eye,pupilSize.height,1.68,2.04]){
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
for(const h of [.26,pupilSize.eye,pupilSize.height,1.68,2.04]){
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
console.log('通过 · 主梯到二楼玻璃连廊，右转后左转到会议室门前，双向通行、两侧和旧直线路径封闭');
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
const hallPath=[fieldEnd,cross,depart,corner,northDoor,turnIn,[mx,-1.09],[mx-.38,.26],[mx-2.74,.36],[mx-2.74,8.6],[link2.door,8.6],[27,8.6]];
const steps=[pitchWorld(1,northBay.u,6.45),corner,northDoor,turnIn,[mx,-1.09],[mx,1.08],[mx,7.67],[mx-3.56,7.67],musicCoord(0,4.55),musicCoord(0,6)];
// Limit ray casts to the swept volume of this segment, including the floor and ceiling.
const bounds=new Map(originalMeshes.map(o=>[o,new T.Box3().setFromObject(o)]));
const checkPath=(path,f)=>{
 const all=built;
 for(let i=1;i<path.length;i++){
  const [a,b]=path[i-1],[c,d]=path[i],n=Math.ceil(Math.hypot(c-a,d-b)/.65);
  const low=f?eastFloor(f)-.3:-.3,high=f?eastFloor(f)+2.4:4;
  const volume=new T.Box3(new T.Vector3(Math.min(a,c)-.1,low,Math.min(b,d)-.1),
                          new T.Vector3(Math.max(a,c)+.1,high,Math.max(b,d)+.1));
  built=all.filter(o=>bounds.get(o).intersectsBox(volume));
  let last;
  for(let k=0;k<=n;k++){
   const x=a+(c-a)*k/n,z=b+(d-b)*k/n;
   const y=lectureHeight(x,z,f)??(f?eastFloor(f):entryHeight(x,z)??.15);
   footing(x,z,y);
   if(last)for(const h of [.29,pupilSize.eye,pupilSize.height,1.67,2.02])clear([last[0],last[1]+h,last[2]],[x,y+h,z]);
   last=[x,y,z]
  }
 }
 built=all
};

const outerRoute=[[-1.48,2.4],[-1.48,galleryZ],pitchWorld(0,pitchParts[0].hi(-4.61),-4.61),
 pitchWorld(1,2.2,-4.64),fieldEnd];
travel(1,outerRoute);travel(1,[...outerRoute].reverse());
travel(1,hallPath);travel(1,[...hallPath].reverse());
checkPath(hallPath,1);
travel(0,steps);travel(0,[...steps].reverse());
checkPath(steps,0);
footing(...sidePoint(8,.76),lecture.floor);
assert.equal(northWalk(mx,meeting.z,1),false);
assert.ok(northWalk(mx,meeting.z,0));
for(let k=0;k<sideViews[8].length;k++){
 const [x,y,z]=sideViews[8][k][1];
 mode=[4,5,6,11,14].includes(k)?'hall':'walk';
 assert.ok(free(x,z),'视点无法移动 '+sideViews[8][k][0]);
 if(k===0||k>=4&&k!==12&&k!==13)closeTo(y,(lectureHeight(x,z,seamFloor())??frontSurface(1))+1.68)
}
for(let j=0;j<lecture.rows;j++){
 const z=lecture.front-(j+.5)*lecture.pitch;
 closeTo(lectureHeight(mx,z,0),lecture.base+(j+1)*lecture.rise);
 closeTo(lectureHeight(mx,z,1),lecture.floor);
 assert.equal(northWalk(mx+1.36,z,0),false)
}
for(let j=0;j<2;j++){
 const [x,z]=northSide(lecture.half)[j], [X,Z]=northSide(lecture.half)[j+1];
 assert.equal(northWalk((x+X)/2,(z+Z)/2,1),false)
}
mode='walk';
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
// Follow a whole stair without resetting the camera on any intermediate floor.
const east=(u,v)=>pitchWorld(2,farRise.mid+u,v);
const stack=(top,points)=>Array.from({length:top},(_,index)=>points(index)).flat();
const rising=stack(5,()=>[east(.96,-4.74),east(.96,3.68),east(-.96,3.68),east(-.96,-4.74)]);
const towerRoute=stack(6,()=>[[-3.27,2.18],[-3.27,6.86],[-4.52,6.86],[-4.52,2.18]]);
const endRoute=stack(5,()=>[[-27.1,-5.04],[-22.56,-5.04],[-22.56,-6.76],[-27.1,-6.76]]);
for(const [route,top] of [[rising,5],[towerRoute,6],[endRoute,5]]){
 travel(0,route,top);travel(top,[...route].reverse(),0)
}
const elbow=(i,v)=>pitchWorld(i,pitchParts[i].len-pitchParts[i].right*v,v);
const eastWalk=[fieldEnd,elbow(1,-4.72),east(-1.24,-4.72),east(.96,-4.72)];
for(let f=0;f<=5;f++){
 const path=f&&f<5?[...outerRoute,...eastWalk.slice(1)]:f===5?outerRoute.slice(1).concat(eastWalk.slice(1)):eastWalk;
 travel(f,path);travel(f,[...path].reverse());
 const h=eastFloor(f);
 for(const [x,z] of eastWalk)footing(x,z,h);
 if(f)assert.equal(free(-4.12,galleryZ),false,'可穿过北排弧形端墙');
 for(const side of [-1,1]){
  const u=farRise.mid+side*.96;
  const A=pitchWorld(2,u,-4.72),B=pitchWorld(2,u,-1.73);
  for(const dy of [.3,pupilSize.eye,pupilSize.height,1.68,2.01])clear([A[0],h+dy,A[1]],[B[0],h+dy,B[1]])
 }
 if(f>0)for(let i=0;i<3;i++){
  const door=[pitchWorld(i,eastDoors[i],-4.64),pitchWorld(i,eastDoors[i],-2.84)];
  travel(f,door);travel(f,[...door].reverse());
  for(const y of [.41,pupilSize.eye,pupilSize.height,1.68,2.02])clear([door[0][0],h+y,door[0][1]],[door[1][0],h+y,door[1][1]])
 }
 if(f===5)break;
 const n=eastSteps(f);
 for(const sign of [1,-1]){
  let prev;
  for(let i=-1;i<=n;i++){
   const v=(i+.5)*farRise.length/n,[x,z]=east(sign*.96,farRise.start+v);
   const y=eastTread(f,sign<0,v);
   footing(x,z,y);
   if(prev)for(const dy of [.32,pupilSize.eye,pupilSize.height,1.68,2.01])clear([prev[0],prev[1]+dy,prev[2]],[x,y+dy,z]);
   prev=[x,y,z]
  }
 }
}
for(const [x,z] of [[8.63,-3.24],[10,-2.9]]){
 footing(x,z,frontSurface(1));
 mode='walk';assert.equal(free(x,z),false);
 mode='hall';assert.equal(free(x,z),false)
}
const officeToCourt=[[-.5,2.15],[-.5,-15.45],[-.5,galleryZ],[10,galleryZ],elbow(0,-4.61),pitchWorld(1,2.2,-4.64),...eastWalk];
travel(0,officeToCourt);travel(0,[...officeToCourt].reverse());
checkPath(officeToCourt,0);
for(let f=1;f<=5;f++)checkPath([...(f===5?outerRoute.slice(1):outerRoute),...eastWalk.slice(1)],f);
for(let i=0;i<6;i++)for(const dy of [.32,pupilSize.eye,pupilSize.height,1.68,2.01]){
 const y=frontSurface(i)+dy,Y=frontSurface(i+1)+dy,half=(y+Y)/2;
 clear([-3.27,y,3.7],[-3.27,half,6.4]);clear([-3.27,half,6.86],[-4.52,half,6.86]);
 clear([-4.52,half,6.4],[-4.52,Y,3.7])
}
console.log('通过 · 东梯一至六楼、主梯一至七楼、西梯一至六楼连续折返及反向下楼，北排各层外廊、墙洞与旧梯间');
console.log('通过 · 两条二楼连廊接平层会议室、一楼南讲台北后排、音乐教室两门与廊下往返，穿楼对照开关');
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
buildGrounds();buildGym();flora();raiseField();
const crowd=people();
scene.updateMatrixWorld(true);
built=originalMeshes.filter(o=>o.visible);
for(const g of scene.children.slice(added))if(g!==crowd)g.traverse(o=>{
 if(o.isMesh&&!o.material.transparent&&!o.material.userData?.plant)built.push(o)
});
// Cast only against the site, never the student, their shadow or the football.
const pupils=lifeBounds.slice(actorStart);
assert.equal(pupils.length,33);
for(const [x,z,,low] of pupils){
 const root=crowd.children.find(o=>o.isGroup&&o.position.x===x&&o.position.z===z);
 assert.ok(root,'学生模型与碰撞位置不符 '+[x,z]);
 closeTo(root.position.y,low-.23);
 const feet=new T.Box3().setFromObject(root,true).min.y;
 const support=trace([x,feet+.08,z],[x,feet-.08,z]);
 assert.ok(support&&Math.abs(support.point.y-feet)<.02,'学生脚下缺少支撑 '+[x,feet,z]);
}
for(const f of [3,4]){
 const y=eastFloor(f);
 assert.ok(pupils.some(([x,z,,low])=>rearFloor(x,z,f)&&Math.abs(z-galleryZ)<.6&&Math.abs(low-.23-y)<.01));
 travel(f,[[6,galleryZ],[11,galleryZ],[6,galleryZ]]);
}
console.log('通过 · 全部学生脚下支撑、碰撞位置及北排四五楼外廊往返');
crowd.traverse(o=>{if(o.isMesh&&!o.material.transparent)built.push(o)});
const sportMeshes=built;
built=built.filter(o=>{
 const b=new T.Box3().setFromObject(o);
 return b.max.y>=-.02&&b.min.y<4.2&&b.max.z>=-152&&b.min.z<-15
});
for(const z of [-54,-90]){
 const route=[[-3.3,z],[11,z],[z===-54?19:15,z]];
 travel(0,route);travel(0,[...route].reverse());
 for(const x of [-3.3,5,6.64,6.66,8.27,9.62,11.44,15]){
  closeTo(fieldY(x,z),fieldRise);footing(x,z,fieldRise);
 }
 for(const h of [.28,pupilSize.eye,pupilSize.height,1.68,2.01])clear([-3.3,fieldRise+h,z],[15,fieldRise+h,z])
}
// Sweep the full divider including the old gym gap and both ends of the booth.
for(let i=0;i<1074;i++){
 const z=-43.05-i/10;
 const opening=Math.abs(z+54)<1.7||Math.abs(z+90)<1.7;
 assert.equal(free(7.65,z),opening,'操场东界通行不符 '+z)
}
for(const z of [-46,-60,-107,-115,-138,-146.45,-149]){
 assert.equal(free(8.27,z),false);
 assert.ok(trace([10,fieldRise+.19,z],[4,fieldRise+.19,z]),'缺少可见分隔 '+z)
}
const toRearGate=[[11.44,-44],[11.44,-90],[11.44,-149.9]];
travel(0,toRearGate);
move(0,-1);
closeTo(pos.z,rearGate.z+.34,.11);
assert.equal(free(11.44,rearGate.z+.1),false);
for(const x of [3.3,17]){
 assert.ok(free(x,northFenceZ+.8));
 assert.equal(free(x,northFenceZ+.4),false)
}
for(const x of [rearGate.left,rearGate.right])assert.equal(free(x,rearGate.z+.5),false);
assert.ok(trace([11.44,fieldRise+.39,-149.9],[11.44,fieldRise+.39,-151]));
for(const z of [-44,-90,-115,-141,-149.9])footing(11.44,z,fieldRise);
for(const x of [10.25,11.44,13.8]){
 for(const y of [.28,pupilSize.eye,2.01])clear([x,fieldRise+y,-44],[x,fieldRise+y,-149.9])
}
travel(0,[...toRearGate].reverse());
const axis=v=>pitchWorld(1,northBay.u,v);
const approach=[[11.44,-44],[11.44,-39.9],[19.5,-39.9],axis(-14.23),axis(-10),axis(-5.08),cross,depart,under,corner,northDoor];
const all=[[-3.3,-54],[15,-54],...approach];
travel(0,all);travel(0,[...all].reverse());
// No shortcut over the balustrade beside the old, south-facing flight.
for(let x=14.6;x<48.3;x+=.25)assert.ok(!free(x,-43));
for(let x=6.8;x<14.3;x+=.25)assert.ok(!free(x,-36.8));
for(let z=-43;z< -30;z+=.1)assert.ok(!free(6.65,z));
for(let n=0;n<basketSteps.count;n++){
 const x=basketSteps.x+basketSteps.run*(n+.5),y=fieldRise*(1-n/basketSteps.count);
 for(const delta of [-.14,0,.14]){
  closeTo(fieldY(x+delta,-39.9),y);footing(x+delta,-39.9,y)
 }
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
const sideTrip=[axis(-5.08),pitchWorld(1,2,-5.08),elbow(0,-5.08),pitchWorld(0,10.8,-5.08)];
travel(0,sideTrip);travel(0,[...sideTrip].reverse());
const westFlight=[[-40.8,-26],[-40.8,-24],[-40.8,-20]];
travel(0,westFlight);travel(0,[...westFlight].reverse());
for(let j=0;j<9;j++){
 const z=-23.8+.33*(j+.5);
 footing(-40.8,z,fieldY(-40.8,z))
}
// V49. There are two descents to the yard, both west of the rounded bay.
// Follow the low passage rather than taking a shortcut through the school.
{
 const b=bendSteps;
 assert.equal(fieldAccess.length,3);
 closeTo(b.north,returnZ);closeTo(b.south,yardEdge);
 closeTo(basketSteps.north,southApron.top);closeTo(basketSteps.south,southApron.edge);
 closeTo(fieldBay.z-fieldBay.r-returnZ,4.341);
 const gap=Math.hypot(fieldBay.x+16.55,fieldBay.z+88.9-trackBends.south)-fieldBay.r-trackBends.radius-4*trackBends.lane-.25;
 closeTo(gap,7.628716,1e-5);
 for(const v of [-5.94,-3.51,pitchParts[0].back]){
  const w=v===pitchParts[0].back?pitchParts[1].back:v;
  const [x,z]=pitchWorld(0,pitchParts[0].hi(v),v),[X,Z]=pitchWorld(1,pitchParts[1].lo(w),w);
  closeTo(x,X);closeTo(z,Z)
 }
 closeTo(axis(-14.23)[0],22.905094);closeTo(axis(-14.23)[1],-38.591218);
 assert.ok(b.x<b.foot&&b.foot<fieldBay.x-fieldBay.r);
 const viaCorner=[[-.5,6],[-.5,b.z],[-17.25,b.z],[-17.25,-35]];
 const viaTables=[[-.5,6],[-.5,-9],[-10,-9],[-10,-19],[-11,-19],[-11,b.z],[-17.25,b.z],[-17.25,-34]];
 const viaWest=[[-17.25,-32],[-17.25,b.z],[-11,b.z],[-11,-18.95],[-40.8,-18.95],[-40.8,-29]];
 const lowWalk=[[-11,b.z],[7.65,b.z],[7.65,-32.4],[19.5,-32.4],[19.5,basketSteps.z]];
 const viaBasket=[...lowWalk,[11.44,basketSteps.z],[11.44,-54],[-3.3,-54]];
 for(const path of [viaCorner,viaTables,viaWest,viaBasket]){
  travel(0,path);travel(0,path.slice().reverse())
 }
 // Independent east-west transects, from the low windows to the upper deck.
 for(const stair of [b,basketSteps])for(const dz of [-2.34,0,1.78]){
  const path=[[stair.foot+1.2,stair.z+dz],[stair.x-1.12,stair.z+dz]];
  travel(0,path);travel(0,path.reverse());
  for(let j=0;j<9;j++){
   const t=stair.x+stair.run*(j+.5),y=fieldRise*(9-j)/9;
   closeTo(fieldY(t,stair.z+dz),y);footing(t,stair.z+dz,y);
   assert.ok(!free(t,stair.north)&&!free(t,stair.south))
  }
 }
 // The entire low path past the toilets and hall must work without
 // entering the arcade or climbing onto the sports deck.
 for(const [i,[u,v]] of lowWalk.entries()){
  footing(u,v,0);
  if(!i)continue;
  const [X,Z]=lowWalk[i-1];
  for(const y of [.25,pupilSize.eye,pupilSize.height,2])clear([X,y,Z],[u,y,v]);
  for(let k=0;k<=50;k++){
   const x=X+(u-X)*k/50,z=Z+(v-Z)*k/50;
   closeTo(lectureHeight(x,z,0)??passageY(x,z,0)??entryHeight(x,z)??fieldY(x,z),0)
  }
 }
 // The closed landing must have a solid deck, facing, railing and collision.
 for(const u of [-2.14,-1,0,1,2.14]){
  closeTo(fieldY(u,-32),fieldRise);footing(u,-32,fieldRise);
  assert.ok(!free(u,-30)&&!free(u,-31.25)&&free(u,-29.34));
  for(const y of [.8,fieldRise+.81])assert.ok(trace([u,y,-29.4],[u,y,-30.5]))
 }
 // A walk from the south reaches the landing on the level. It cannot
 // cross the wall or the side of either stair. Check both return corners.
 for(let i=0;i<=438;i++){
  const u=-53.975+i*.1;
  const clearGap=Math.abs(u+40.8)<1.16||u>b.foot+.31;
  assert.equal(free(u,-23.8),clearGap,'南侧挡墙通行不符 '+u)
 }
 for(let x=b.x+.1;x<southApron.x;x+=.1)assert.ok(!free(x,b.north));
 for(const x of [-12.5,-11,-10.2]){
  travel(0,[[x,-19],[x,-29.47]]);closeTo(pos.y,routeEye);
  move(0,-2);assert.ok(pos.z>b.north);closeTo(pos.y,routeEye);
 }
 for(const [name,[u,y,v]] of sideViews[4].slice(6)){
  assert.ok(free(u,v),'操场视点被挡 '+name);closeTo(y,routeEye+fieldY(u,v))
 }
 console.log('通过 · 圆弧窗至跑道距离、两座东西向台阶三线双向、门厅绕弧窗、低路通篮球场、两排球台间往返西阶、南侧仅两口、中廊旧口收齐')
}
for(const [name,[x,y,z]] of sideViews[5]){
 assert.ok(free(x,z),'球场视点 '+name+' 被挡');
 closeTo(y,1.68+(lectureHeight(x,z,0)??fieldY(x,z)))
}
console.log('通过 · 两场两个平层通口、体育馆段封闭、后门与传达室、篮球场下阶、楼前折阶、穿楼至北门、西侧下阶，双向通行与实际踏面');
