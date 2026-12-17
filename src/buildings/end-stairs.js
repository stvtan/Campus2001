function buildEndStairs(p){
 const {start:mouth,mid}=galleryStair;
 const g=group(p,mouth+.37,0,mid,-pi/2),saved=seed0;g.scale.x=.94;
 seed0=20011206;
 const levels=[0,1,2,3,4,5].map(frontSurface),start=.37,finish=-3.04;
 const plaster=0xe6e0ce,dado=0x95b4a6,base=0x526c63,trim=0x738c80,
       metal=0x3a534f,wood=0x845138,frame=0x7c8b89,railR=.041,
       b=(...args)=>box(g,...args),r=(...args)=>rod(g,...args),
       lamp=new T.MeshBasicMaterial({color:0xfffae9});
 // Cast terrazzo with irregular dark and light aggregate, continuous over the treads.
 const pebbles=paint(384,384,(c,w,h)=>{
   c.fillStyle='#bcb7ab';c.fillRect(0,0,w,h);
   const palette=['#eee7db','#97928b','#817d77','#dad7cc','#a69f91','#d4d0c1'];
   for(let i=0;i<9400;i++){
     const x=rand()*w,y=rand()*h,t=rand()*tw,s=.44+rand()*1.91;
     c.fillStyle=palette[i%6];c.beginPath();
     for(let j=0;j<5;j++){
       const a=t+j*tw/5,u=s*(.73+rand()*.54);
       c.lineTo(x+u*Math.cos(a),y+u*Math.sin(a))
     }
     c.closePath();c.fill();
   }
   noise(c,w,h,14)
 });
 pebbles.wrapS=pebbles.wrapT=T.RepeatWrapping;
 const stone=mapped(pebbles,{roughness:.56,bumpMap:pebbles,bumpScale:.001});
 stone.userData.len=1.39;
 // A single type sheet for the floor plates and reminders at the two blind ends.
 const signs=mapped(paint(768,512,(c,w,h)=>{
   c.textAlign='center';c.textBaseline='middle';
   for(let j=0;j<8;j++){
     let notice=j>=6,x=notice?0:256*(j%3),y=notice?256+128*(j-6):128*Math.floor(j/3),W=notice?768:256;
     c.fillStyle=notice?'#ebdfbc':'#235755';c.fillRect(x,y,W,128);
     c.fillStyle=c.strokeStyle=notice?'#8b3625':'#f7efd2';c.lineWidth=2;
     c.strokeRect(x+6,y+6,W-12,116);
     let text=j===6?'上下楼梯　靠右行走':j===7?'轻声慢步　保持安静':'一二三四五六'[j]+' 楼';
     c.font='bold '+(notice?69:72)+'px "STKaiti","KaiTi","Noto Serif CJK SC",serif';
     c.fillText(text,x+W/2,y+68)
   }
 }));
 function plate(j,x,y,z,angle=0){
   let wide=j>=6,w=wide?1.39:.55,h=wide?.245:.271;
   const a=group(g,x,y,z,angle);
   box(a,0,0,0,w+.04,h+.04,.038,wide?0x71543c:0x2d4040);
   const o=card(a,0,0,.021,w,h,signs),uv=o.geometry.attributes.uv;
   for(let k=0;k<uv.count;k++){
    let u=uv.getX(k),v=uv.getY(k);
    uv.setXY(k,wide?u:(u+j%3)/3,(v+(wide?7-j:3-Math.floor(j/3)))/4)
   }
 }
 function tube(y,z){
   b(0,y-.032,z,1.27,.064,.156,0x9b9a8d);
   b(0,y-.087,z,1.186,.051,.089,lamp).castShadow=false
 }
 // Enclosing walls. Vertical edges of each paint stripe follow the risers' slope.
 for(let s of [-1,1])b(1.89*s,11.09,-2.545,.21,21.89,5.83,plaster);
 b(-1.888,11.09,1.56,.22,21.89,2.38,plaster);
 b(0,22.13,-1.37,4.12,.26,8.28,ivory);
 // The approach runs north beside the classroom, then west to the stair mouth.
 // The west wall of the bridge ends at z = -9.11. Keep its classroom door clear.
 const west=mouth-2.38,turn=mid+1.89*.94;
 const span=(l,r,n,s,a,h,m)=>box(p,(l+r)/2,a+h/2,(n+s)/2,r-l,h,s-n,m);
 span(-24.71,-24.55,turn-.14,-7.61,0,22,ivory);
 span(-28.10,-27.93,-9.36,-9.05,0,22,ivory);
 span(west,-28,-9.36,-9.19,0,22,ivory);
 span(west-.08,west+.08,mid-1.78,-9.2,0,22,ivory);
 span(-24.71,-24.55,-7.8,-.12,levels[5],22-levels[5],ivory);
 span(-28,-24.61,-.21,-.05,levels[5],22-levels[5],ivory);
 span(-28,-24.61,-7.8,-.05,22,.26,ivory);
 span(-28,-24.61,-7.8,-.05,levels[5]-.085,.085,stone);
 for(const y of [...levels,22.26]){
  const h=y===levels[0]?y:.23;
  span(-28,-24.63,-9.29,-7.8,y-h,h,stone);
  span(west,-24.63,turn,-9.29,y-h,h,stone);
  if(y<22){
   box(p,-26.52,y+2.34,-9.31,.98,.054,.139,lamp);
   box(p,-30.66,y+2.34,-10.35,.98,.054,.139,lamp);
   label(p,-28.57,y+1.72,-9.386,1.02,.32,'西 梯  →','#275548','#fff8d2',pi)
  }
 }

 b(0,-.02,1.56,3.95,.34,2.38,ivory);
 // Enclose the floor-level dead space under the lower flight.
 b(0,.37,-1.336,.144,.445,3.412,plaster);
 b(0,levels[0]+1.28,.305,.144,2.56,.132,plaster);
 b(0,levels[0]+.539,.377,.145,1.078,.019,dado);
 b(0,levels[0]+.054,.386,.145,.108,.017,base);
 b(0,levels[0]+1.077,.380,.145,.024,.021,trim);
 function skirting(s,z0,z1,y0,y1){
   const slope=(y1-y0)/(z1-z0);
   for(let [bottom,top,m,d] of [[-.018,1.067,dado,.015],[1.067,1.091,trim,.019],[-.013,.118,base,.027]]){
    const q=new T.BoxGeometry(d,top-bottom,Math.abs(z1-z0)),a=q.attributes.position;
    for(let j=0;j<a.count;j++)a.setY(j,a.getY(j)+slope*a.getZ(j));
    q.computeVertexNormals();
    mesh(g,q,m,s*(1.811-d/2),(y0+y1+bottom+top)/2,(z0+z1)/2)
   }
 }
 b(0,11.09,-5.38,3.82,21.89,.16,plaster);
 for(let j=0;j<6;j++){
   const y=levels[j],ceiling=j===5?22.01:levels[j+1]-.23;
   // Short gallery extensions over each flight; the lintel follows the reduced ground-floor clearance.
   const h=j?.23:y;
   b(0,y-h*.5,1.56,4.02,h,2.38,stone);
   const head=j?2.65:2.26;
   b(0,(y+head+ceiling)*.5,.49,3.74,ceiling-y-head,.246,plaster);
   plate(j,0,y+head+.169,.633);plate(j,0,y+head+.169,.352,pi);
   tube(ceiling,1.62);
   skirting(-1,start,2.74,y,y);
   if(j<5){
    b(1.89,y+head+.16,1.56,.22,.32,2.37,plaster);
    plate(j,2.021,y+head+.16,1.56,pi/2);
   }
   if(!j||j===5){
    const x=j===0?-.941:.941;
    b(x,(ceiling+y)/2,.312,1.759,ceiling-y,.116,plaster);
    b(x,y+.539,.378,1.75,1.078,.020,dado);
    b(x,y+.055,.387,1.75,.11,.018,base);
    b(x,y+1.077,.381,1.75,.026,.022,trim);
    plate(!j?6:7,x,y+1.71,.402)
   }
   if(j===5)break;
   const upper=levels[j+1],half=(y+upper)*.5,run=start-finish,rise=half-y;
   b(0,half-.117,-4.17,3.635,.234,2.26,stone);
   const above=j===4?22.01:(levels[j+1]+levels[j+2])*.5-.234;
   tube(above,-4.13);
   plate(6,0,half+1.71,-5.258);
   b(0,half+.396,-5.289,3.618,.792,.021,dado);
   b(0,half+.051,-5.284,3.63,.102,.028,base);
   for(let s of [1,-1]){
    const x=s*.939,south=s>0?y:upper;
    skirting(s,finish,-5.30,half,half);
    skirting(s,start,finish,south,half);
    // Continuous soffit below the stone nosings. Paired metal non-slip inserts.
    b(x,(south+half)/2-.119,(start+finish)/2,1.733,.18,Math.hypot(run,rise),plaster).rotation.x=s*Math.atan2(rise,run);
    const step=run/11;
    for(let i=0;i<11;i++){
      let z=start-(i+.5)*step,t=s>0?i+1:i,top=south+s*rise*t/11;
      b(x,top-.098,z,1.733,.196,step+.001,stone);
      b(x,top-.009,z+s*(step*.5-.007),1.73,.018,.029,0xd2cdbc);
      b(x,top+.001,z+s*(step*.5-.048),1.709,.003,.023,0x73746d)
    }
    // Painted iron pickets and rubbed timber cap rails on the open edge.
    const edge=.128*s;
    const woodHeight=u=>south+s*rise*u+.975;
    for(let i=0;i<=22;i++){
      const a=i/22,z=start-run*a,h=woodHeight(a);
      const thick=i%11===0;
      r(edge,h-.995,z,edge,h,z,thick?.026:.012,metal,6);
      if(thick)cyl(g,edge,h-.037,z,.039,.039,.03,0xa28655,8);
      if(i%6===0||i===22){r(s*1.80,h-.092,z,s*1.687,h-.092,z,.018,metal);r(s*1.687,h-.092,z,s*1.687,h,z,.018,metal)}
    }
    r(edge,woodHeight(0)-.765,start,edge,woodHeight(1)-.765,finish,.019,metal);
    for(let X of [edge,s*1.687]){
      r(X,woodHeight(0),start,X,woodHeight(1),finish,railR,wood,10);
      r(X,woodHeight(0),start,X,woodHeight(0),start+.118,railR,wood,10);
      r(X,woodHeight(1),finish,X,woodHeight(1),finish-.072,railR,wood,10)
    }
   }
   r(-.128,half+.975,finish-.072,.128,half+.975,finish-.072,railR,wood,10);
   if(j>0)r(-.128,y+.975,start+.118,.128,y+.975,start+.118,railR,wood,10)
 }

 seed0=saved
}

