// Vary the grain by how the board was sawn and by wear in the finish.
let classroomFinishes;
function joinery(){
 if(classroomFinishes)return classroomFinishes;
 const saved=seed0;seed0=19850913;
 function oak(c,w,h,scars){
  c.fillStyle='#e0ae73';c.fillRect(0,0,w,h);
  const knot=.12+rand()*.75,cy=.22+rand()*.6;
  for(let j=-20;j<h*1.22;j++){
   const r=rand(),v=j/h, sw=rand();
   c.beginPath();
   for(let x=0;x<=w+8;x+=8){
    const u=x/w,t=u-knot,m=v-cy;
    let grain= .023*Math.sin(5.5*u+v*8)+.016*Math.sin(2.2*u+v*21)+.012*Math.sin(6.1*u+v*16)+.002*Math.sin(14*u+v*63);
    grain+=.065*Math.tanh(m*28)*Math.exp(-t*t*38-m*m*25);
    let y=h*(v+grain)+rand()*.65;
    if(!x)c.moveTo(x,y);else c.lineTo(x,y)
   }
   c.lineWidth=sw>.965?5:.55+rand()*1.15;
   c.strokeStyle=r<.37?'rgba(80,40,13,'+(.04+rand()*.26)+')':'rgba(255,241,187,'+rand()*.29+')';c.stroke()
  }
  for(let j=0;j<520;j++){
   const u=rand()*w,y=h*rand();
   c.fillStyle='rgba(80,44,15,'+rand()*.46+')';c.fillRect(u,y,.5+rand()*22,rand()*1.2)
  }
  c.beginPath();c.ellipse(knot*w,cy*h,.044*w,.016*h,-.05,0,tw);c.fillStyle='#754a2c77';c.fill();
  if(scars){
   for(let k=0;k<135;k++){
    const x=rand()*w,y=rand()*h;
    c.beginPath();c.moveTo(x,y);c.lineTo(x+rand()*27-6,y+rand()*19-5);
    c.lineWidth=.45+rand();c.strokeStyle=k%3?'#64452955':'#fff0bf9b';c.stroke()
   }
   for(let k=0;k<180;k++){
    const x=rand()*w,y=(k%2?h:0)+(rand()-.5)*10;
    c.fillStyle='#f5ddaa';c.fillRect(x,y,3+rand()*7,.5+rand()*4)
   }
   c.strokeStyle='#60361f66';c.lineWidth=4;c.strokeRect(0,0,w,h);
   c.strokeStyle='#ffe5adcc';c.lineWidth=2;c.strokeRect(3,3,w-6,h-6)
  }
  noise(c,w,h,23)
 }
 const ashwood=paint(512,256,(c,w,h)=>oak(c,w,h,false)),pine=paint(640,320,(c,w,h)=>oak(c,w,h,true));
 function polish(tex,color,roughness,bumpScale=.0005){return mapped(tex,{color,roughness,bumpMap:tex,bumpScale})}
 const walnut=polish(ashwood,0x713d30,.255),shadow=polish(ashwood,0x492b25,.313),glaze=polish(ashwood,0x98533e,.272);
 const iron=new T.MeshStandardMaterial({color:0x48645e,roughness:.54,metalness:.21});
 const brass=new T.MeshStandardMaterial({color:0xf1c57c,roughness:.325,metalness:.36});
 const plywood=[0xeeb472,0xe1a875,0xffdfab,0xffc996].map(col=>polish(pine,col,.49,.0009));
 const plaster=paint(256,256,(c,w,h)=>{
  c.fillStyle='#f7f6ee';c.fillRect(0,0,w,h);
  for(let i=0;i<160;i++){
   c.fillStyle='#4e443302';c.beginPath();c.ellipse(rand()*w,rand()*h,11+rand()*26,8+rand()*35,rand()*pi,0,tw);c.fill()
  }noise(c,w,h,10)
 });
 const lime=polish(plaster,0xfffbef,.91,.0015),mint=polish(plaster,0x96b9a8,.76,.0008);
 const cloth=paint(256,512,(c,w,h)=>{
  c.fillStyle='#becabb';c.fillRect(0,0,w,h);for(let j=0;j<w;j++){c.fillStyle=j%2?'#fffeef1a':'#23352f16';c.fillRect(j,0,1,h)}
  for(let j=0;j<w;j++){
   const f=Math.sin(j/w*tw*4);
   c.fillStyle='rgba(24,40,39,'+(.25*Math.pow(.5+.5*f,1.9))+')';c.fillRect(j,0,1,h)
  }
  c.fillStyle='#5c716851';for(let j of [2,9,492,504])c.fillRect(0,j,w,3);noise(c,w,h,14)
 });
 cloth.wrapS=T.RepeatWrapping;const drape=mapped(cloth,{side:T.DoubleSide});
 // One sheet with pleats, a hem, and a slightly heavier bottom edge.
 function curtain(g,x,y,z,w,h,phase,sign){
  const geo=new T.PlaneGeometry(1,1,Math.ceil(w*46),9),v=geo.attributes.position;
  for(let j=0;j<v.count;j++){
   const a=v.getX(j)+.5,b=.5-v.getY(j),s=a*w*46+phase+.7*b+.46*Math.sin(a*6+b*4);
   geo.attributes.uv.setX(j,s/(4*tw));
   v.setXYZ(j,sign*(w*a-.021*Math.sin(b*pi)*a),-h*b+.012*Math.sin(s)*b,.043*Math.sin(s)+.008*Math.sin(s*2.1)-b*.035)
  }
  geo.computeVertexNormals();mesh(g,geo,drape,x,y,z)
 }
 // Soft eraser streaks, rubbed pigment around the edges, dusty tray.
 function chalkDust(c,w,h){
  const old=seed0;
  c.save();
  for(let k=0;k<26;k++){
   const x=rand()*w,y=rand()*h,s=rand()*110+60;
   for(let j=0;j<14;j++){
    c.strokeStyle=j%3?'#efecd409':'#0b2b2112';
    c.lineWidth=rand()*3;c.beginPath();c.moveTo(x+j,y);
    c.quadraticCurveTo(x-65+j,y-.39*s,x+.5*s+j,y-s);c.stroke()
   }
  }
  for(let i=0;i<20;i++){c.strokeStyle='#0c170e10';c.lineWidth=2;c.strokeRect(i,i,w-i*2,h-i*2)}
  let dust=c.createLinearGradient(0,h-43,0,h);dust.addColorStop(0,'#f2eecd00');dust.addColorStop(1,'#e3dcc637');c.fillStyle=dust;c.fillRect(0,h-43,w,43);
  c.restore();seed0=old
 }
 function parquet(){
  const planks=paint(1024,1024,(c,w,h)=>{
   c.fillStyle='#6b4933';c.fillRect(0,0,w,h);const bw=256,bh=64;
   for(let i=0;i<16;i++)for(let j=-1;j<4;j++){
    let x=bw*(j+(.25*[0,2,1,3][i%4])),y=i*bh;
    const G=c.createLinearGradient(x,y,x,y+bh);
    G.addColorStop(0,'#ffeabc94');G.addColorStop(.07,'#e4af6900');G.addColorStop(.97,'#95582f00');G.addColorStop(1,'#4e311999');
    c.save();c.translate(x+128,y+32);c.scale(rand()<.5?-1:1,rand()<.5?-1:1);c.drawImage(ashwood.image,0,rand()*96,512,136,-127,-31.4,255,62.6);c.restore();
    c.fillStyle='rgba(92,46,18,'+(rand()*.25+.04)+')';c.fillRect(x+1,y+1,bw-2,bh-2);
    c.fillStyle=G;c.fillRect(x+1,y+1,bw-2,bh-2);
    for(const s of [6,bw-5])for(const t of [8,bh-7]){c.fillStyle='#412c1c9c';c.fillRect(x+s,y+t,1.4,1.4)}
   }
   noise(c,w,h,17)
  });
  planks.wrapS=planks.wrapT=T.RepeatWrapping;
  const m=polish(planks,0xf5dfd9,.5,.003);m.userData.len=2.96;return m
 }
 // Small bevels pick up light along exposed edges.
 const cache=new Map();
 function beveled(g,x,y,z,w,h,d,r,m,turn=false){
  const id=[w,h,d,r,turn].join();let geo=cache.get(id);
  if(!geo){
   geo=new T.BoxGeometry(w,h,d,3,3,3);
   const v=geo.attributes.position,n=geo.attributes.normal,u=geo.attributes.uv;
   for(let i=0;i<v.count;i++){
    let p=new T.Vector3(v.getX(i),v.getY(i),v.getZ(i)),ctr=p.clone();
    for(let j=0;j<3;j++){const a=[w,h,d][j]/2;ctr.setComponent(j,Math.sign(p.getComponent(j))*(a-r));if(Math.abs(p.getComponent(j))<a*.8)p.setComponent(j,ctr.getComponent(j))}
    const dir=p.clone().sub(ctr).normalize();p.copy(ctr).addScaledVector(dir,r);
    v.setXYZ(i,p.x,p.y,p.z);
    const side=Math.abs(n.getX(i))>.5,top=Math.abs(n.getY(i))>.5;
    const s=side?p.z/d:p.x/w,t=top?p.z/d:p.y/h;
    u.setXY(i,.5+(turn&&top?t:s),.5+(turn&&top?s:t));
    n.setXYZ(i,dir.x,dir.y,dir.z)
   }
   geo.computeBoundingSphere();cache.set(id,geo)
  }
  return mesh(g,geo,m,x,y,z)
 }
 const boards=parquet();
 seed0=saved;return classroomFinishes={walnut,glaze,shadow,plywood,iron,brass,lime,mint,curtain,boards,beveled,chalkDust}
}
