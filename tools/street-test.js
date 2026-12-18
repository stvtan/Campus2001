// Verify the remembered positions against the actual ground-floor controller.
{
 const {xs,z,width,length,height}=courtTables,tables=[];
 scene.traverse(o=>{if(o.userData.table)tables.push(o)});
 assert.equal(tables.length,4);
 mode='walk';passageFloor=0;stairRun=null;
 for(const t of tables){
  const slab=t.children[0],cx=xs[t.userData.table-1];
  closeTo(t.position.x,cx);closeTo(t.position.z,z);
  closeTo(slab.geometry.parameters.width,1.525);closeTo(slab.geometry.parameters.depth,2.74);
  closeTo(slab.position.y+slab.geometry.parameters.height/2,.76);
  assert.ok(!free(cx,z)&&!free(cx+width/2,z)&&!free(cx,z+length/2));
  assert.ok(free(cx+width/2+.48,z)&&free(cx,z+length/2+.46));
  const y=t.position.y+height;
  const probe=new T.Raycaster(new T.Vector3(cx,y+.15,z+.43),new T.Vector3(0,-1,0),0,.17);
  closeTo(probe.intersectObject(slab,false)[0].point.y,y)
 }
 for(const [i,j] of [[0,9],[1,20]]){
  const [x,,v]=sideViews[i][j][1];assert.ok(free(x,v),'观察点不可通行 '+[x,v])
 }
 const path=[[-.5,6],[-.5,-9],[-9.97,-9],[-10,-13.8],[-22,-13.8],[-22,-9],[-10,-9],[-10,7]];
 travel(0,path);travel(0,path.reverse());
 const row=gateShops[1],u=(row.bays.indexOf(8)+.5-row.bays.length/2)*row.width/row.bays.length;
 assert.equal(gateShops.flatMap(r=>r.bays).filter(v=>v===8).length,1);
 const x=row.x+u*Math.cos(row.angle),v=row.z-u*Math.sin(row.angle);
 assert.ok(x>0&&free(x,v-1)&&!free(x,v));
 const street=[[-.6,27],[-.6,41],[x,41],[x,v-1]];
 travel(0,street);travel(0,street.reverse());
 console.log('通过 · 内院四张球台、绕行、侧阶和穿楼折返，出门左手音像店与门槛碰撞')
}
