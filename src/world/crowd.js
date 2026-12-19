function people(){
 actorStart=lifeBounds.length;
 const q=group(scene);
 function add(x,z,a,k,s,offset=0,surface=fieldY(x,z)){
   const y=surface+offset;
   student(q,x,y,z,a,k,s);
   if(k!=='sit')shade(q,x,y+.019,z,.93,.623);
   lifeBounds.push([x,z,k==='walk'?.42:.387,y+.23,y+2.58]);
 }
 // Arrivals from the street, kept clear of the entrance centreline.
 
 add(3.23,26.68,-1.95,'chat',5);add(2.27,26.41,1.36,'chat',3);
 add(-1.58,22.53,2.94,'walk',1);add(-2.42,21.43,2.74,'walk',10);
 add(-1.51,12.87,3.24,'walk',7);
 
 add(-4.34,-10.4,-1.45,'chat',2);add(-5.51,-10.25,2.02,'chat',9);
 // Pitch. Kick contact follows the forward boot of the seed 9 running pose.
 add(-34.22,-76.12,2.27,'ball',5,.017);add(-33.04,-76.38,-1.82,'chat',3,.017);
 add(-37.52,-107.3,.055,'run',11,.017);
 add(-21.1,-77.15,.55,'run',9,.017);add(-19.03,-73.24,-2.38,'run',5,.017);
 add(-17.2,-78.36,-.95,'run',7,.017);add(-25.2,-74.17,1.87,'run',1,.017);
 add(-12.64,-92.87,2.38,'run',13,.017);add(-16.7,-119,.12,'chat',15,.017);
 const ball=group(q,-20.515,.32+fieldRise,-76.487);
 mesh(ball,new T.SphereGeometry(.111,14,10),0xf1e7cc);
 const ico=new T.IcosahedronGeometry(.113,0),dots=new Set(),v=new T.Vector3();
 for(let i=0;i<ico.attributes.position.count;i++){
   v.fromBufferAttribute(ico.attributes.position,i);let key=v.toArray().join('/');
   if(dots.has(key))continue;dots.add(key);
   const patch=mesh(ball,new T.CircleGeometry(.038,5),0x202d39,v.x,v.y,v.z);
   patch.quaternion.setFromUnitVectors(new T.Vector3(0,0,1),v.normalize())
 }
 ico.dispose();shade(q,-20.515,.038+fieldRise,-76.487,.36,.29);
 for(const [r,z,s] of [[2,-75.2,2],[2,-74.27,4],[3,-101.8,3],[5,-57.9,6]])add(-44.15-.7*r,z,pi/2,'sit',s,.34*r+.009);
 // A pickup game on the west court and the adjacent pair heading off.
 add(22.94,-74.1,2.99,'ball',3,.026);add(24.28,-76.09,-.52,'run',5,.026);
 add(19.44,-71.73,1.97,'run',7,.026);add(25.21,-71.16,-2.58,'chat',11,.026);
 add(37.7,-57.61,.96,'ball',5,.026);add(38.64,-57.05,-1.67,'chat',8,.026);
 // Leave the centre of the rear gate walk clear when people are visible.
 add(12.72,-61.38,-.11,'walk',12,.01);
 // Keep the centre of each gallery clear. A floor slab is independent of the terrain below.
 for(const [x,f,s] of [[-13,2,5],[-14,2,4],[-21.47,1,1],[-15.02,4,8]])
   add(x,arc(x)+10.72,pi+.23*Math.sin(s*21),'chat',s,.003,frontSurface(f));
 for(const [x,f,s] of [[8.03,3,6],[9.08,4,3]])
   add(x,galleryZ-.46,pi+.23*Math.sin(s*21),'chat',s,0,eastFloor(f));
 return q;
}

