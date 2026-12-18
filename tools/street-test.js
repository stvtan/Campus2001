// Verify the remembered positions against the actual ground-floor controller.
{
 const {centres,width,length,height,net}=courtTables,tables=[];
 const columns=[...new Set(centres.map(c=>c[0]))],rows=[...new Set(centres.map(c=>c[1]))];
 assert.equal(columns.length,2);assert.equal(rows.length,2);
 assert.equal(new Set(centres.map(c=>c.join(','))).size,4);
 scene.traverse(o=>{if(o.userData.table)tables.push(o)});
 assert.equal(tables.length,4);
 mode='walk';passageFloor=0;stairRun=null;
 for(const t of tables){
  const slab=t.children[0],[cx,z]=centres[t.userData.table-1];
  closeTo(t.position.x,cx);closeTo(t.position.z,z);
  // Check world axes after the 90-degree turn, including the net overhang.
  const size=new T.Box3().setFromObject(slab).getSize(new T.Vector3());
  closeTo(size.x,2.74);closeTo(size.z,1.525);closeTo(height,.76);
  assert.ok(!free(cx,z));
  assert.ok(cx< -16&&z< -16&&z> -23.8&&fieldY(cx,z)===0);
  for(const sign of [-1,1]){
   assert.ok(!free(cx+sign*length/2,z)&&!free(cx,z+sign*(width/2+net+.14)));
   assert.ok(free(cx+sign*(length/2+.5),z)&&free(cx,z+sign*(width/2+.5)))
  }
  const y=t.position.y+height;
  const probe=new T.Raycaster(new T.Vector3(cx+.43,y+.15,z),new T.Vector3(0,-1,0),0,.17);
  closeTo(probe.intersectObject(slab,false)[0].point.y,y);
  // Sample the actual paving just clear of the feet on both ends.
  for(const sign of [-1,1]){
   probe.set(new T.Vector3(cx+sign*1.17,.05,z),new T.Vector3(0,-1,0));
   closeTo(probe.intersectObjects(originalMeshes,false)[0].point.y,t.position.y)
  }
 }
 for(const [i,j] of [[0,9],[1,20]]){
  const [x,,v]=sideViews[i][j][1];assert.ok(free(x,v),'观察点不可通行 '+[x,v])
 }
 const path=[[-.5,6],[-.5,-9],[-9.97,-9],[-10,-13.8],[-22,-13.8],[-22,-9],[-10,-9],[-10,7]];
 travel(0,path);travel(0,path.reverse());
 const midX=(columns[0]+columns[1])/2,midZ=(rows[0]+rows[1])/2;
 const crossing=[[-.5,6],[-.5,-9],[-10,-9],[-15,-13],[-15,midZ],[-40.8,midZ],[-40.8,-29]];
 const around=[[-15,midZ],[midX,midZ],[midX,-22.7],[-30,-22.7],[-30,-15.95],[midX,-15.95],[midX,midZ]];
 for(const line of [crossing,around]){
  travel(0,line);travel(0,line.slice().reverse())
 }
 const row=gateShops[1],u=(row.bays.indexOf(8)+.5-row.bays.length/2)*row.width/row.bays.length;
 assert.equal(gateShops.flatMap(r=>r.bays).filter(v=>v===8).length,1);
 const x=row.x+u*Math.cos(row.angle),v=row.z-u*Math.sin(row.angle);
 assert.ok(x>0&&free(x,v-1)&&!free(x,v));
 const street=[[-.6,27],[-.6,41],[x,41],[x,v-1]];
 travel(0,street);travel(0,street.reverse());
 console.log('通过 · 内院东西向 2×2 球台、网柱碰撞、绕行、穿楼与侧阶至操场西阶往返，出门左手音像店与门槛碰撞')
}
