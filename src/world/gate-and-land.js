function buildGate(art){
const p=group(scene),g=group(p,-10.1,0,22),n=24,da=tw/n,R=3.58,
  span=2*R*Math.sin(da/2),flat=R*Math.cos(da/2),frame=0xe0e1d4,edge=0xbbb8a7;
const before=seed0,tessera=brick('#973f34','#70332c',32,24,2.08,18);
seed0=before;
const pane=[boothGlaze,reflective(new T.MeshStandardMaterial({color:0x326453})),
  reflective(new T.MeshStandardMaterial({color:0x25584e}))];
// The outer stair-stepped ribbon turns up from the entrance to the rear windows.
cyl(g,0,.105,0,3.69,3.69,.21,tessera,48);
cyl(g,0,3.06,0,3.625,3.625,.145,frame,48);
let balcony=group(g,0,0,0,4*da),opening=R*Math.cos(3*da),bay=2*R*Math.sin(3*da)/5;
for(let i=0;i<n;i++){
  let q=group(g,0,0,0,(i+.5)*da),door=i===3;
  let band=i===4||i===5?[0,1.87]:i===6||i===7?[0,1.39]:
    i===8||i===9?[1.52,3.35]:i===10||i===11?[2.24,4.19]:
    i>=12&&i<=17?[3.04,4.19]:i===18||i===19?[2.2,3.65]:
    i===20||i===21?[1.45,2.78]:i===22||i===23?[0,1.48]:i<2?[0,1.69]:null;
  box(q,0,1.6,flat,span+.01,2.82,.07,door?0x183833:pane[(i*5+1)%3]);
  box(q,-span/2,1.6,flat+.031,.055,2.9,.087,frame);
  for(let h of (door?[.225,2.46]:[1.07,2.04,2.47]))
    box(q,0,h,flat+.06,span,.048,.065,frame);
  if(i<1||i>6){
    box(q,0,4.48,flat,span+.01,2.79,.073,pane[(i+2)%3]);
    box(q,-span/2,4.49,flat+.037,.055,2.8,.083,frame);
    for(let h of [3.2,4.18,5.12])box(q,0,h,flat+.06,span,.05,.065,frame);
  }else{
    // Rail around an open upper landing, with the upper curtain wall set back.
    box(q,0,4.075,flat+.029,span+.03,.066,.065,frame);
    box(q,-span/2,3.575,flat+.024,.05,1,.062,frame);
    if(i===2||i===5)box(q,0,4.46,flat-.06,.099,2.79,.1,frame);
  }
  if(band){
    let [low,high]=band;
    box(q,0,(low+high)/2,flat+.139,span+.064,high-low,.157,tessera);
    box(q,0,high+.022,flat+.147,span+.068,.044,.166,edge);
  }
  if(door){
    box(q,0,1.33,flat+.083,span-.055,2.27,.06,frame);
    box(q,0,1.37,flat+.122,span-.161,2.09,.039,pane[0]);
    for(let h of [.46,1.1])box(q,0,h,flat+.15,.81,.062,.035,frame);
    rod(q,-.29,.99,flat+.208,-.29,1.365,flat+.208,.023,frame);
    for(let h of [.99,1.365])box(q,-.29,h,flat+.177,.034,.036,.072,frame);
    box(q,0,.095,flat+.24,1.09,.19,.34,0x99958b);
  }
}
for(let i=-2;i<=2;i++){
  box(balcony,i*bay,4.49,opening,bay,2.79,.09,pane[(i+3)%3]);
  box(balcony,(i-.5)*bay,4.49,opening+.073,.057,2.79,.075,frame);
}
for(let y of [4.08,5.21])box(balcony,0,y,opening+.078,bay*5,.052,.067,frame);
for(let s of [-1,1])box(balcony,s*bay*2.5,4.49,opening+.041,.195,2.82,.24,frame);
// Actual circular opening through the projecting canopy.
let outline=new T.Shape(),hole=new T.Path();
outline.absarc(0,0,4.04,0,tw,false);hole.absarc(0,-3.265,.643,0,tw,true);outline.holes.push(hole);
let slab=mesh(balcony,new T.ExtrudeGeometry(outline,{bevelEnabled:false,depth:.6,curveSegments:28}),0xe3d9c7,0,5.86,0);
slab.rotation.x=-pi/2;
mesh(balcony,new T.CylinderGeometry(4.052,4.052,.61,56,1,true),tessera,0,6.17,0);
let liner=mesh(balcony,new T.CylinderGeometry(.632,.632,.566,56,1,true),tessera,0,6.195,3.265);
let order=liner.geometry.index.array;
for(let i=0;i<order.length;i+=3){let next=order[i];order[i]=order[i+1];order[i+1]=next}
liner.geometry.computeVertexNormals();
mesh(balcony,new T.CylinderGeometry(.645,.645,.106,56,1,true),tessera,0,6.5,3.265);
for(let [r,z] of [[3.997,0],[.642,3.265]]){
  let rim=mesh(balcony,new T.TorusGeometry(r,.052,5,56),edge,0,6.51,z);rim.rotation.x=pi/2;
}
shade(g,0,.019,0,8,8);
// Concertina gate retracted against the lodge. Keep the centre of the drive open.
const wrought=0x3b4041;
for(let i=0;i<8;i++){
  let x=-6.56+i*.187;
  for(let z of [24.035,24.56]){
    box(p,x,.812,z,.061,1.31,.067,wrought);
    if(i<7)for(let h of [.185,.77]){
      rod(p,x,h,z-.014,x+.187,h+.584,z-.014,.021,wrought,4);
      rod(p,x,h+.584,z+.014,x+.187,h,z+.014,.021,wrought,4);
    }
    if(i%2===1){
      cyl(p,x,.1,z,.09,.09,.069,0x222625,10).rotation.x=pi/2;
      cyl(p,x,.1,z,.04,.04,.084,0xb9b4a7,8).rotation.x=pi/2;
    }
  }
  let arch=mesh(p,new T.TorusGeometry(.2625,.034,5,9,pi),wrought,x,1.466,24.2975);
  arch.rotation.y=pi/2;
}
for(let x of [-5.19,3.668]){
  box(p,x,.933,24.275,.32,1.866,.697,x<0?wrought:0xafa896);
  box(p,x,1.89,24.275,.34,.055,.715,edge);
  if(x<0)box(p,x,1.43,24.634,.22,.116,.031,0x973f30);
}
for(let z of [24.035,24.56])box(p,-.82,.009,z,8.62,.014,.042,0x817e76);
// Rounded flowerbed with polished stone coping and the inset inclined tablet.
let bed=new T.Shape();bed.moveTo(3.52,-21);bed.lineTo(13.74,-21);bed.lineTo(13.74,-25.15);
bed.lineTo(5.54,-25.32);bed.quadraticCurveTo(3.52,-25.32,3.52,-23.75);bed.closePath();
let plinth=mesh(p,new T.ExtrudeGeometry(bed,{bevelEnabled:false,depth:.42,curveSegments:9}),0x514440);
plinth.rotation.x=-pi/2;
let soil=mesh(p,new T.ShapeGeometry(bed,9),0x564537,.27,.423,.564);
soil.rotation.x=-pi/2;soil.scale.set(.969,.976,1);
let slope=group(p,7.6,.989,23.62,-.033);slope.rotation.order='YXZ';slope.rotation.x=-.875;
const granite=0x554f50;
box(slope,0,0,0,6.35,1.755,.167,granite);
let support=group(p,7.6,0,23.62,-.033),wedge=new T.Shape();
wedge.moveTo(-.564,.415);wedge.lineTo(.701,.415);wedge.lineTo(.701,1.49);wedge.closePath();
mesh(support,new T.ExtrudeGeometry(wedge,{depth:6.275,bevelEnabled:false}),granite,-3.1375).rotation.y=pi/2;
const reseed=seed0;
let inscription=paint(1280,352,(c,w,h)=>{
  let a=c.createLinearGradient(0,0,w,h);a.addColorStop(0,'#554f53');a.addColorStop(.57,'#706365');a.addColorStop(1,'#4f4a4d');
  c.fillStyle=a;c.fillRect(0,0,w,h);noise(c,w,h,34);
  c.textBaseline='middle';c.textAlign='center';c.font='bold 99px "STKaiti","KaiTi","Noto Serif CJK SC",serif';
  c.lineJoin='round';c.lineWidth=9;
  for(let [dy,ink] of [[6,'#392b1f'],[0,'#f1d093']]){
    c.fillStyle=c.strokeStyle=ink;
    c.fillText('贵阳市第二实验中学',739,168+dy,955);
    c.strokeRect(61,99+dy,148,148);
    c.beginPath();c.moveTo(74,137+dy);c.lineTo(122,118+dy);c.lineTo(122,206+dy);c.lineTo(76,219+dy);
    c.moveTo(138,228+dy);c.lineTo(138,119+dy);c.lineTo(189,135+dy);c.lineTo(189,218+dy);c.lineTo(138,205+dy);c.stroke();
  }
});
seed0=reseed;card(slope,0,0,.086,6.318,1.728,mapped(inscription,{roughness:.42}));
// Curved ceramic mural rectified from the original street photograph.
let m=mapped(art,{side:T.DoubleSide}),v=[],idx=[],uv=[];
let curve=t=>[4.52+8.64*t,21.715+2.99*t*t,5.63+.77*t];
for(let j=0;j<=32;j++){
  let t=j/32,[x,z,h]=curve(t);
  if(j>0){
    let [X,Z,H]=curve(t-1/32),a=-Math.atan2(z-Z,x-X),dx=(x+X)/2,dz=(z+Z)/2;
    let seg=group(p,dx,0,dz,a),w=Math.hypot(x-X,z-Z);
    box(seg,0,(h+H)/4+.216,-.245,w+.016,(h+H)/2-.432,.454,0xc7ae9a);
    box(seg,0,(h+H)/2+.012,-.225,w+.021,.067,.508,0xd5c4ad);
  }
  let s=t*1.055-.055*t*t,px=689+381*s,py=303-64*s-113*s*s,by=499+7*s+11*s*s;
  v.push(x,.43,z+.013,x,h,z+.013);uv.push(px/1080,1-by/675,px/1080,1-py/675);
  let k=j*2;if(j>0)idx.push(k-2,k,k+1,k-2,k+1,k-1);
}
let geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(v,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setIndex(idx);geo.computeVertexNormals();mesh(p,geo,m);
for(let t of [0,1]){
  let [x,z,h]=curve(t);box(p,x,h*.5+.225,z-.18,.195,h-.347,.588,0xc6b9a6,-Math.atan(.692*t));
}
const bloom=new T.IcosahedronGeometry(1,0);
for(let i=0;i<22;i++){
  let x=4.29+i*.416,z=24.91+rand()*.176-(i<3?.075*(i-3)**2:0),size=.184+rand()*.118;
  bush(p,x,.557,z,size);
  for(let j=0;j<3;j++){
    let o=mesh(p,bloom,j===2?0xc0453c:0x98332d,x+.105*(j-1),.567+size*(.62+.21*(j%2)),z+.091*Math.sin(5*i+j));
    o.scale.set(.073,.059,.08);
  }
}
for(let x=3.76;x<13.53;x+=1.92)box(p,x,1.32,21.14,.068,1.87,.068,wrought);
for(let x=3.87;x<13.56;x+=.18)box(p,x,1.28,21.14,.028,1.63,.028,wrought);
for(let y of [.69,2.04])box(p,8.61,y,21.14,9.75,.06,.062,wrought);
}
function fence(p,x,z,w,a){let q=group(p,x,0,z,a);box(q,0,.47,0,w,.94,.31,redtile);box(q,0,.99,0,w,.12,.38,0xafa89a);
let count=Math.ceil(w/4);
for(let i=0;i<=count;i++){let t=i*w/count-w/2;box(q,t,1.245,0,.43,2.49,.42,redtile);box(q,t,2.52,0,.52,.11,.5,0xc4bda5)}
for(let y of [1.23,2.07,2.22])box(q,0,y,0,w,.037,.05,0x344547);
for(let x=.1;x<w;x+=.176)box(q,x-w/2,1.677,0,.03,1.31,.03,0x364444)}
// Centre and footprint also drive the ground cover and the walking boundary.
const frontGardenBeds=[[-19,12.3,10,5],[5.8,14,3,3.5]];
function land(){
  const p=group(scene), bend=x=>Math.max(0,-x-4)*.35, road=x=>35+bend(x);
  // Keep the paving parallel to each street. The public road turns at the gate.
  function quad(x,X,z,Z,d,h,m,endD=d){
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute([x,h,z,X,h,Z,X,h,Z+endD,x,h,z+d],3));
    g.setAttribute('uv',new T.Float32BufferAttribute([0,0,1,0,1,1,0,1],2));
    g.setIndex([0,2,1,0,3,2]);g.computeVertexNormals();let o=mesh(p,g,m);o.castShadow=false;return o
  }
  function strip(x,z,X,Z,y,h,w,m){
    box(p,(x+X)/2,y,(z+Z)/2,Math.hypot(X-x,Z-z),h,w,m,-Math.atan2(Z-z,X-x))
  }
  function span(x,z,X,Z){fence(p,(x+X)/2,(z+Z)/2,Math.hypot(X-x,Z-z),-Math.atan2(Z-z,X-x))}
  floor(p,-2.8,-.035,-62.25,104.4,177.5,ash);
  quad(-55,-4,26.5,26.5,17.85,-.04,ash,0);
  // The long side of the approach follows the angled property boundary.
  for(let [a,b] of [[-160,-55],[-55,-4],[-4,49.5],[49.5,56.5],[56.5,157]]){
    let z=road(a),Z=road(b);
    quad(a,b,z-5,Z-5,10,-.06,street);
    // Extend the same pavement to the shops. Two rotated rectangles
    // previously left an open wedge in the bend just opposite the gate.
    quad(a,b,z+5,Z+5,13,-.017,slate);
    strip(a,z+5,b,Z+5,.008,.118,.21,0xb9b4a6);
    if(a!==49.5){
      quad(a,b,z-8.5,Z-8.5,3.5,.001,pathTile);
      strip(a,z-5,b,Z-5,.008,.12,.207,0xb9b4a6)
    }
  }
  for(let x=-159;x<156;x+=6)if(x<46||x>57)strip(x,road(x),x+3,road(x+3),-.051,.007,.09,0xe1d9bb);
  floor(p,53,-.059,-106,7,272,street);
  for(let s of [-1,1]){
    const x=53+s*3.5;
    box(p,x,.006,-106,.179,.121,272,0xb9b4a6);
    floor(p,x+s*.59,-.012,-107.75,1.18,268.5,slate)
  }
  for(let z=-237;z<26;z+=7)box(p,53,-.05,z,.078,.007,3.06,0xd9cfad);
  for(let xx of [48.39,57.66]){
    box(p,xx,.24,29.01,.135,.48,.135,0x868378)
  }
  // School perimeter, with a clear entrance between the circular office and the sculpted wall.
  span(-55,-151,49.4,-151);span(-55,-151,-55,44.35);span(49.38,-151,49.38,26.5);
  span(-55,44.35,-16.4,30.84);span(-16.4,30.84,-13.48,23.82);
  span(13.47,24.48,24.3,26.5);span(24.3,26.5,49.38,26.5);
  // Main courtyard, stone path to the building, and north/south path beside the track.
  floor(p,3.2,-.012,14.28,87.4,24.44,pathTile);
  quad(-51,-4,26.5,26.5,16.45,-.011,pathTile,0);
  floor(p,-29.22,-.019,13.13,45.18,26.72,slate);
  courtyardPavers(p);
  floor(p,-8.8,-.015,-8.9,76,19.36,slate);
  floor(p,-17.3,-.008,-8.82,7.2,39.8,pathTile);
  floor(p,-21.93,-.018,-22.54,60.5,12.42,ash);
  buildCourtTables(p);
  const sports=group(p,0,fieldRise,0);
  const length=southApron.top+147.53,mid=southApron.top-length/2;
  floor(sports,11.44,.006,mid,5.64,length,pathTile);
  for(let x of [8.71,14.16])box(sports,x,.008,mid,.101,.018,length,0xb7aa93);
  floor(sports,33.445,.006,-89.19,27.17,7.87,slate);
  floor(sports,18.85,.006,-119,8.02,56.5,slate);
  floor(p,28.815,-.012,-35.53,38.75,14.86,pathTile);
  // White capped, low garden beds. Clear gaps retain access to the running lanes.
  function bed(x,z,w,d){
    const p=group(scene,0,fieldY(x,z),0);
    box(p,x,.118,z,w,.287,d,redtile);
    box(p,x,.266,z,w+.06,.089,d+.061,0xd9d2bc);
    box(p,x,.323,z,w-.21,.034,d-.21,0x71804e)
  }
  for(const dims of frontGardenBeds)bed(...dims);
  bed(32,-46,18,3);
  for(let [a,b] of avenueBeds)bed(7.65,(a+b)/2,1.4,b-a);
  // Low vine trellis running along the east courtyard.
  for(let i=0;i<3;i++){
    let x=8.5+i*3.1;
    for(let z of [7.25,9.95]){
      box(p,x,1.41,z,.31,2.86,.31,redtile);box(p,x,2.86,z,.437,.163,.435,0xd1c7ad);
      box(p,x,.215,z,.416,.45,.417,0x867463)
    }
    box(p,x,3.02,8.6,.201,.166,3.51,0x5d4030)
  }
  for(let z=7.02;z<10.3;z+=.432)box(p,11.6,3.163,z,7.11,.136,.115,0x583f32);
  for(let i=0;i<11;i++){
    bush(p,8.25+i*.615,3.29,7.37+rand()*2.44,.64+rand()*.34);
    if(i%2===0)bush(p,8.25+i*.615,3.22,9.8,.47+rand()*.27)
  }
  // Concrete distribution poles, pendant luminaires and paired sagging utility lines.
  const poles=[-111,-78,-46,-16.2,23.6,67.2,111.5];
  for(let x of poles){
    let z=road(x)-5.91;
    cyl(p,x,4.48,z,.099,.162,9.13,0x928f82);
    box(p,x,8.36,z,.136,.114,1.69,0x4d514d);
    rod(p,x,6.03,z,x,7.15,z+1.92,.047,steel);
    box(p,x,7.15,z+2.14,.388,.164,.87,0x939791);
    box(p,x,7.052,z+2.14,.31,.072,.71,0xe5dcc3);
    for(let i=-1;i<=1;i++)cyl(p,x,8.52,z+i*.59,.057,.073,.198,0xd0cdc0,6)
  }
  for(let k=1;k<poles.length;k++)for(let i=-1;i<=1;i++){
    const x=poles[k-1],X=poles[k],z=road(x)-5.91+i*.59,Z=road(X)-5.91+i*.59;
    const point=t=>[x+(X-x)*t,8.614-(4.14+i*.39)*t*(1-t),z+(Z-z)*t];
    for(let j=0;j<13;j++)rod(p,...point(j/13),...point((j+1)/13),.014,0x312f28,4)
  }
}

