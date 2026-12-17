// West wing, lab and bridge share two bends and a final cut against the main building.
{
 const savedPlace=place,savedMeshes=built;
 const point=(u,v)=>[v-44,29-u];
 const follow=path=>{
  for(const [x,z] of path){
   const dx=x-pos.x,dz=z-pos.z,n=Math.ceil(Math.hypot(dx,dz)/.052);
   for(let i=0;i<n;i++){
    const y=pos.y;move(dx/n,dz/n);
    assert.ok(Math.abs(y-pos.y)<.19,'西楼高度跳变 '+[y,...pos.toArray(),mode])
   }
   assert.ok(Math.hypot(pos.x-x,pos.z-z)<1e-4,'西楼未到达 '+[x,z]+'，停于 '+[mode,...pos.toArray()])
  }
 };
 // Include the actual tread meshes, so hidden stairs with a working height rule fail.
 built=originalMeshes.filter(o=>{
  const b=bounds.get(o);
  return b.max.x>=-49&&b.min.x<=-34&&b.min.z<29&&b.max.z>25
 });
 select(7,1);
 for(const u of [1.13,2.84]){
  for(let i=0;i<7;i++){
   const [x,z]=point(u,8.93-i*.32),y=.15*(i+1);
   closeTo(westHeight(x,z),y);footing(x,z,y)
  }
  for(const h of [pupilSize.eye,pupilSize.height,2.01])
   clear([-37.62,wy+h,29-u],[-40.6,wy+h,29-u])
 }
 assert.ok(!free(...point(1.978,5.48)),'西楼门柱可穿过');
 for(const u of [.135,3.806])assert.ok(!free(...point(u,7.8)),'外阶侧墙可穿过');
 const right=[point(2.84,11.49),point(2.84,4.25),point(6.42,4.25)];
 follow(right);follow([...right].reverse());
 select(7,1);
 const stair=[point(1.13,3.4),point(1.13,-2.56),point(2.84,-2.56),point(2.84,3.4),point(1.13,3.4)];
 follow([stair[0]]);
 const bend=point(14.6+4.6*Math.tan((labAngle+pi/2)/2),-4.6);
 const corridor=[stair[0],point(4.71,3.4),point(4.71,-4.6),bend,
  labXZ(2.99,-4.6),labXZ(13.92,-4.6),bWorld(-4.6*bm,-4.6),bWorld(1.2,-4.6),
  bWorld(1.2,-.7),[-30,-1.4],[-28.64,-1.55],[-27.1,-1.55]];
 for(let f=0;f<=5;f++){
  closeTo(pos.y-routeEye,wy+f*H);
  follow(corridor);assert.equal(seamFloor(),f);closeTo(pos.y-routeEye,frontSurface(f));
  follow([...corridor].reverse());assert.equal(seamFloor(),f);
  if(f===5)break;
  for(let i=0;i<11;i++){
   const v=westStart+(i+.5)*(westEnd-westStart)/11;
   footing(...point(1.13,v),wy+f*H+H*(i+1)/22);
   footing(...point(2.84,v),wy+f*H+H*(22-i)/22)
  }
  follow(stair)
 }
 for(let f=5;f>0;f--)follow([...stair].reverse());
 follow([point(1.13,11.49)]);closeTo(pos.y,routeEye);assert.equal(mode,'walk');
 built=savedMeshes;
 console.log('通过 · 西楼七级外阶、双门、一至六楼南窗内梯和各层内廊至桥接楼双向通行');

 // Check both exterior faces all the way through each miter, including
 // three places where V32 allowed the player to walk out to ground level.
 for(const [x,z] of [[-49.62,12.68],[-40.92,.31],[-27.99,-8.94]])
  assert.ok(!free(x,z),'西楼外墙漏判 '+[x,z]);
 for(const p of foot.filter(p=>p.front))for(const v of [-5.62,5.62]){
  const lo=p.first&&v>0?stairDoor:p.left*v,hi=p.len-p.right*v;
  const n=Math.ceil((hi-lo)/.05);
  for(let j=0;j<=n;j++){
   const u=lo+(hi-lo)*j/n,x=p.x+u*p.c-v*p.s,z=p.z+u*p.s+v*p.c;
   assert.ok(!free(x,z),'可穿过西楼窗墙 '+[x,z])
  }
 }
 for(let k=0;k<sideViews[7].length;k++){
  select(7,k);const y=pos.y;
  assert.ok(free(pos.x,pos.z),'西楼视点不可通行 '+k);
  move(0,.00001);closeTo(pos.y,y)
 }
 select(savedPlace);
 console.log('通过 · 西楼内外墙转角与桥接楼端墙封闭，23 个视点起步无坠落')
}
