// North is -Z. Players face east or west across the north-south nets.
// The 2 x 2 arrangement is recalled. The offsets within the yard are estimates.
const courtTables={
 centres:[[-19.05,-17.1],[-26.95,-17.1],[-19.05,-20.8],[-26.95,-20.8]],
 width:1.525,length:2.74,height:.76,net:.1525
};
function atCourtTable(x,z){
 const t=courtTables;
 for(const [cx,cz] of t.centres){
  const d=Math.abs(x-cx);
  if(d<=t.length/2+.22&&Math.abs(z-cz)<t.width/2+.22+(d<.22?t.net:0))return true
 }
 return false
}
function buildCourtTables(parent){
 const {centres,width:w,length:l,height:y,net}=courtTables;
 const R=summerRandom(3142),rim=0x24534c,edge=0x8a9992,post=0x254846;
 // White lines sit inside the playing surface texture, with small flecks of
 // missing paint along the edges. No second plane over the tabletop.
 const face=mapped(paint(576,1024,(c,W,H)=>{
  c.scale(W/w,H/l);
  c.fillStyle='#288472';c.fillRect(0,0,w,l);
  for(let i=0;i<410;i++){
   const x=w*R(),v=l*R(),r=.02+R()*.26;
   const bloom=c.createRadialGradient(x,v,0,x,v,r);
   bloom.addColorStop(0,i%3?'#abd69a14':'#12373826');bloom.addColorStop(1,'#48725900');
   c.fillStyle=bloom;c.fillRect(x-r,v-r,2*r,2*r)
  }
  c.strokeStyle='#eee8cb';c.lineWidth=.02;c.strokeRect(.01,.01,w-.02,l-.02);
  c.fillStyle='#e5e6cd';c.fillRect(w/2-.0015,0,.003,l);
  c.fillStyle='#0d373f';c.fillRect(0,l*.5-.002,w,.004);
  for(let i=0;i<2700;i++){
   let x=R()*w,v=R()*l;
   if(i%5===1)x=R()*.02+(i%2?w-.02:0);
   if(i%5===2)v=R()*.018+(i%2?l-.018:0);
   c.fillStyle=i%3?'#22423f48':'#eadbae55';
   c.fillRect(x,v,.001+.009*R(),.002+.006*R())
  }
  c.lineWidth=.0014;
  for(let i=0;i<78;i++){
   const x=w*R(),v=l*R();c.beginPath();c.moveTo(x,v);c.lineTo(x+.034*R(),v+.055*R());
   c.strokeStyle='#ecdca53b';c.stroke()
  }
 }));
 const netMap=paint(1024,96,(c,W,H)=>{
  c.fillStyle='#163641';c.fillRect(0,0,W,H);
  c.strokeStyle='#98a9a1';c.lineWidth=1.6;c.beginPath();
  for(let i=0;i<=W;i+=8){c.moveTo(i,0);c.lineTo(i,H)}
  for(let j=0;j<=H;j+=8){c.moveTo(0,j);c.lineTo(W,j)}
  c.stroke()
 });
 const netting=mapped(netMap,{side:T.DoubleSide,transparent:true,depthWrite:false,opacity:.73});
 netting.forceSinglePass=true;
 // One geometry and one finish for all four stone slabs.
 const slab=new T.BoxGeometry(w,.065,l);
 const slabMats=[mat(rim),mat(rim),face,mat(0x61716c),mat(rim),mat(rim)];
 function bat(p,x,v,angle,colour){
  const b=group(p,x,y+.008,v,angle);
  cyl(b,0,0,0,.078,.078,.013,0xd7af78,22).scale.z=1.1;
  cyl(b,0,.0076,0,.076,.076,.0022,colour,22).scale.z=1.1;
  box(b,0,.002,.122,.032,.019,.112,0xae7342);
  box(b,0,.0125,.122,.009,.002,.11,0xf1cc8b);
  shade(b,0,-.006,.036,.239,.43)
 }
 for(const [i,[x,z]] of centres.entries()){
  // Path, south paving and north apron match land() in gate-and-land.js.
  const paving=x>=-20.9&&x<=-13.7?-.008:z>=-18.58?-.015:-.018;
  const p=group(parent,x,paving,z,i%2?-pi/2:pi/2);
  p.userData.table=i+1;
  mesh(p,slab,slabMats,0,y-.0325,0);
  box(p,0,.629,0,.17,.115,1.47,0x6e847d);
  for(const sign of [-1,1]){
   const v=.835*sign;
   box(p,0,.042,v,1.20,.084,.32,0x88938b);
   box(p,0,.352,v,.934,.536,.18,0xb5b6a3);
   box(p,0,.6575,v,1.25,.075,.24,edge);
   for(const k of [-1,1])box(p,k*.467,.35,v,.067,.524,.195,0x99a59e);
   const a=(w/2+net)*sign;
   box(p,sign*(w/2+.074),y-.038,0,.165,.026,.044,post);
   cyl(p,a,y+.049,0,.012,.012,.213,post,8);
   box(p,sign*(w/2+.006),y-.035,0,.019,.082,.062,edge);
   shade(p,0,.002,v,1.92,.82)
  }
  shade(p,0,.001,0,2.98,4.06);
  card(p,0,y+(net-.014)/2,0,w+2*net,net-.014,netting).castShadow=false;
  box(p,0,y+net-.007,0,w+2*net,.014,.009,0xf8ecd0);
  if(i===0){
   bat(p,.32,.905,-.48,0xaf3a29);bat(p,-.42,-1.08,2.29,0x242829);
   mesh(p,new T.SphereGeometry(.02,12,8),0xffeed2,.13,y+.02,.962);
   shade(p,.13,y+.001,.962,.087,.074)
  }
 }
}
