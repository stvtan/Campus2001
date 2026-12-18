function noticeWalk(){
 const old=seed0;
 seed0=199201;
 const ink=['#ffe398','#ffb4aa','#addefa','#b8efc2','#eae2ff','#f7d987'];
 const topics=[
 ['新学期　新起点','开学寄语','清晨的铃声又一次响起','让我们从一本新书开始','把每一点进步写进日记','小小心愿','每天多读一页书','每周多写一篇文','每月多学一首诗'],
 ['运动会剪影','跑道上的风','发令声响，红色的跑道上','少年们的脚步越来越快','接力棒传过一道道弯','赛场内外','友谊第一 比赛第二','团结就是力量','为班级争光'],
 ['走进科学','天文角','月亮本身并不会发光','我们看到的清辉','来自它反射的阳光','小小气象站','今天的风从哪里来','用一张纸做风车','去操场上试一试'],
 ['书香满园','好书推荐','《朝花夕拾》　鲁迅','《繁星·春水》　冰心','《西游记》　吴承恩','古诗一角','明月松间照','清泉石上流','　　王维'],
 ['爱我中华','山河如画','从青藏高原到东海之滨','从白山黑水到南国海岛','江山如此多娇','诗词摘抄','欲穷千里目','更上一层楼','　　王之涣'],
 ['绿色家园','校园小事','请给花草多一些关爱','让每一扇窗都映出绿色','让每一条小路更加干净','从我做起','关好身边的水龙头','用好每一张白纸','捡起脚下的纸屑']];
 const panels=topics.map(([title,head,...lines],i)=>{
  const tex=paint(960,390,(c,w,h)=>{
    c.fillStyle=['#203b34','#273d3c','#243837'][i%3];c.fillRect(0,0,w,h);
    c.lineWidth=2;c.strokeStyle=ink[i];c.strokeRect(14,13,w-28,h-26);
    function text(str,x,y,n,col,step=n+1){
     c.font='bold '+n+'px '+schoolType.kai;c.fillStyle=col;
     for(let ch of str){c.save();c.translate(x,y+rand()*3);c.rotate((rand()-.5)*.105);c.fillText(ch,0,0);c.restore();x+=step}
    }
    text(title,480-title.length*34,90,62,ink[i],69);
    for(let j of [0,1]){
     let x=50+526*j;
     text(j?lines[3]:head,x,169,32,ink[(i+j+3)%6]);
     for(let k=0;k<3;k++)text(lines[4*j+k],x,222+49*k,24,'#edefdf')
    }
    c.strokeStyle='#feeead';c.lineWidth=3;
    for(let s=0;s<5;s++){
     let x=88+s*36,y=75-26*Math.sin(s*.77);
     c.beginPath();for(let j=0;j<10;j++){let r=(j%2?5:13);c.lineTo(x+Math.sin(j*pi/5)*r,y-Math.cos(j*pi/5)*r)}c.closePath();c.stroke()
    }
    c.save();c.translate(833,68);c.rotate(-.22);
    for(let j=0;j<5;j++){
     c.strokeStyle=['#a9d7ff','#232e33','#f5857a','#ffe080','#9bdf93'][j];
     c.beginPath();c.arc((j%3)*44-44,j<3?-11:11,19,0,2*pi);c.stroke()
    }c.restore();
    c.strokeStyle='#acdbb2';c.lineWidth=4;c.beginPath();c.moveTo(449,329);c.quadraticCurveTo(460,243,501,180);c.stroke();
    for(let j=0;j<7;j++){
     c.fillStyle=ink[(i+j)%6];c.beginPath();c.ellipse(449+j*6+(j%2?16:-9),315-j*22,19,6,j%2?-.73:.78,0,pi*2);c.fill()
    }
    westFin.chalkDust(c,w,h);noise(c,w,h,29)
  });
  return mapped(tex,{emissiveMap:tex,emissive:0x494943})
 });
 let seq=0;
 const wood=westFin.walnut,iron=0x495754,cop=0x995c3d;
 for(let [a,b,n] of [[...avenueBeds[1],7],[-113,avenueBeds[0][1],5],[...avenueBeds[2],2]]){
  const l=b-a,w=l/n,q=group(scene,8.27,fieldRise,b,pi/2),put=(...t)=>box(q,...t);
  for(let j=0;j<=n;j++){
   const x=w*j;
   put(x,1.241,0,.145,2.52,.153,iron);
   put(x,.31,0,.253,.62,.254,0x918779);
   put(x,.625,0,.278,.063,.279,0xd6c8ad);
   put(x,2.297,0,.126,.143,1.14,wood);
   for(let s of [-1,1])rod(q,x,1.86,0,x,2.29,s*.47,.042,wood)
  }
  put(l/2,2.35,0,l+.44,.142,.16,wood);
  for(let s of [-1,1]){
   put(l/2,2.43,.326*s,l+.52,.067,.68,0x665044).rotation.x=s*.21;
   put(l/2,2.344,.657*s,l+.54,.122,.065,wood);
   for(let i=0;i<=n*8;i++)put(i*w/8,2.465,.326*s,.028,.044,.666,0x806153).rotation.x=s*.21
  }
  for(let j=0;j<n;j++){
   const x=w*(j+.5),r=w-.28;
   // Keep the backing between its two printed faces, even from across the field.
   put(x,1.402,0,r,1.578,.072,wood);
   for(let yy of [.665,2.14])put(x,yy,.066,r,.065,.07,cop);
   put(x,.638,.116,r+.032,.046,.147,0xafa294);
   card(q,x,1.402,.052,r-.12,1.408,panels[seq%6]);
   card(q,x,1.402,-.052,r-.12,1.408,panels[(seq+3)%6],pi);
   for(let k of [-1,1])put(x+k*(r/2-.032),1.403,.069,.064,1.404,.069,cop);
   seq++
  }
 }
 seed0=old
}

// The central bay replaces seating. Coordinates here are relative to the grandstand.
function rostrum(p,terrace){
 const blue=0x65a2ba,tile=ivory,cream=0xd9d9cf,old=seed0;
 const b=(...args)=>box(p,...args);
 terrace((stand.back+.005)/2,.995,0,.005-stand.back,1.99,14);
 b(-4.74,2.015,0,9.56,.05,14.01,hallStone());
 b(-.022,1.012,0,.168,2.02,14.01,tile);
 b(.064,.123,0,.034,.246,14.11,0x8a8982);
 b(.058,1.999,0,.253,.104,14.19,cream);
 for(let z of [-5.7,-3.2,3.2,5.7]){
  b(.077,.86,z,.04,.658,.922,0x3f5253);
  for(let i=-2;i<=2;i++)b(.106,.86,z+i*.16,.043,.673,.024,0xc8cbc7);
  b(.108,.5,z,.072,.054,1.07,cream)
 }
 for(let s of [-1,1]){
  const z=8*s;
  const {steps,run,rise,back}=stand,end=-steps*run/2;
  for(let j=0;j<steps/2;j++){
   const x=-j*run,h=(j+1)*rise;
   terrace((x+end)/2,h-rise/2,z,x-end,rise,2);
   b(x-.065,h+.004,z,.052,.009,1.96,0x667877)
  }
  terrace((back+end)/2,1.02,z,end-back,2.04,2);
  const panel=new T.BoxGeometry(8.4,1,.10),verts=panel.attributes.position;
  for(let k=0;k<verts.count;k++){let t=(4.2-verts.getX(k))/8.4;verts.setY(k,verts.getY(k)>0?.40+3.91*t:0)}
  // One sloping cheek occupies the strip between seating and the stair.
  panel.computeVertexNormals();mesh(p,panel,0xabc0c2,-4.2,0,9.05*s);
  // Open stair exits from the landing onto the platform.
  for(let l of [6.99,9.03]){
   for(let j=0;j<5;j++){
    let x=-.11-1.01*j,y=.17+j*.49;
    rod(p,x,y-.1,s*l,x,y+.9,s*l,.046,blue)
   }
   for(let hh of [.52,1.07])rod(p,-.11,hh,s*l,-4.16,hh+1.966,s*l,.043,blue)
  }
  for(let j=0;j<=7;j++){
   let x=-.19-j*1.15;
   rod(p,x,.16+j*.56,s*9.16,x,1.21+j*.56,s*9.16,.041,blue)
  }
  for(let h of [.68,1.21])rod(p,-.19,h,s*9.16,-8.24,h+3.92,s*9.16,.042,blue);
  b(-2.1,1.02,s*6.96,4.2,2.036,.092,tile);
  for(let h of [2.52,3.04])rod(p,-.16,h,s*6.96,-4.14,h,s*6.96,.042,blue);
  for(let x of [-.16,-2.18,-4.14])rod(p,x,2.02,s*6.96,x,3.04,s*6.96,.041,blue)
 }
 for(let z=-6.96;z<7;z+=1.74)rod(p,-.16,2.0,z,-.16,3.04,z,.045,blue);
 for(let y of [2.48,3.04])rod(p,-.16,y,-7,-.16,y,7,.046,blue);
 // Solid backboard and flat deck, no spectator tiers inside the bay.
 b(-7.49,3.85,0,.34,3.62,18.19,tile);
 b(-7.49,5.697,0,.467,.095,18.27,cream);
 b(-7.30,3.916,0,.094,2.31,12.94,0xc0b9a8);
 label(p,-7.235,3.91,0,12.78,2.19,'创新　求实　勤奋　团结','#f1eee3','#a63328',pi/2);
 const {walnut,plywood}=westFin;
 for(let j=-2;j<=2;j++){
  const g=group(p,-2.08,2.04,j*1.65,pi/2),desk=(...a)=>box(g,...a);
  desk(0,.757,0,1.65,.064,.75,walnut);
  for(let d of [-.699,.699])desk(d,.37,0,.072,.74,.595,walnut);
  desk(0,.423,.345,1.636,.65,.055,0x244f4a);
  for(let d of [-.411,.411]){
   desk(d,.455,-.777,.46,.054,.417,plywood);
   for(let f of [-.182,.182]){
    desk(d+f,.223,-.614,.034,.445,.035,walnut);
    desk(d+f,.472,-.947,.038,.946,.04,walnut)
   }
   desk(d,.803,-.952,.46,.212,.04,plywood);
   if((j>0)===(d<0)){
    cyl(g,d,.878,.1,.055,.055,.174,0xf4efd9,10);
    cyl(g,d,.972,.1,.062,.061,.018,cream,10)
   }
  }
  if(j%2===0){
   cyl(g,0,.81,0,.098,.107,.04,0x363838);
   rod(g,0,.823,0,0,1.136,-.162,.014,0x353935);
   rod(g,0,1.131,-.154,0,1.179,-.27,.031,0x2c2e2c)
  }
 }
 seed0=old
}
function rostrumFree(x,z){
 if(x< -53||x> -42.53||Math.abs(z+88)>9.43)return null;
 let d=Math.abs(z+88),s=-44-x;
 if(s<-.26)return Math.abs(z+93)>.98||x> -42.59;
 if(s>6.97||d>8.76)return false;
 if(s<4.46&&Math.abs(d-6.97)<.32)return false;
 if(d<6.69&&s<.51)return false;
 if(d<4.48&&s>1.35&&s<3.47)return false;
 return true
}
function rostrumY(x,z){
 const {x:edge,z:mid,steps,run,rise}=stand;
 if(x>edge||Math.abs(z-mid)>9.1)return null;
 const i=Math.abs(z-mid)<7?steps/2:Math.min(steps/2,1+Math.floor((edge-x)/run));
 return i*rise
}

