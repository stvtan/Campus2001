// Raised athletic terrace. West stairs are anchored to the sprint lanes in the north-facing school photograph.
// The heights and the connections at the other sides are estimates.
const fieldRise=1.42;
const fieldAccess=[
 // Upper landing x,z. Last flag means descending east instead of south.
 [-40.8,-23.8,1.53,0],[0,-32.97,2.18,0],
 [6.65,-54,1.68,1],[6.65,-90,1.68,1],[6.65,-115,1.68,1]
];
function insideField(x,z){
 return x>=-54.8&&x<=6.65&&z>=-150.9&&z<=(x < -10?-23.8:Math.abs(x)<2.18?-32.97:-30)
}
function fieldY(x,z){
 if(insideField(x,z))return fieldRise;
 for(let [X,Z,w,e] of fieldAccess){
  let t=e?x-X:z-Z,u=e?Z-z:x-X;
  if(Math.abs(u)<=w&&t>=0&&t<=2.97)return fieldRise*(1-t/2.97);
 }
 return 0
}
function fieldStop(x,z){
 if(x>10.1||z> -20.35)return false;
 if(Math.abs(z+25.45)<.51&&[-35.5,-28.5,-21.5,-14.5].some(c=>Math.abs(x-c)<3.08))return true;
 for(let [X,Z,w,e] of fieldAccess){
  let t=e?x-X:z-Z,b=Math.abs(e?z-Z:x-X);
  if(t>=-.4&&t<=3.28&&Math.abs(b-w)<.37)return true
 }
 // Retaining wall and fence line, minus the five landings.
 if(x<= -9.72&&Math.abs(z+23.8)<.43&&Math.abs(x+40.8)>1.16)return true;
 if(Math.abs(x+10)<.39&&z>=-30.35&&z<=-23.52)return true;
 if(x>=-10.32&&x<=7&&Math.abs(z+30)<.37&&Math.abs(x)>1.81)return true;
 if(Math.abs(x-6.65)<.37&&z<=-29.72&&Math.min(Math.abs(z+115),Math.abs(z+90),Math.abs(z+54))>1.31)return true;
 return false
}
function raiseField(){
 const g=group(scene),h=fieldRise,oldSeed=seed0;
 seed0=569634;
 const tile=brick('#d9c79e','#b7a988',23,28,3.6,13),rim=0xede4ce,blue=0x6d9eac,bar=0x79abbd;
 const grass=brick('#838f7b','#838f7b',1,1,2.5,28);
 // Trim the unpainted edges of the original track plane at the top of each flight.
 scene.traverse(o=>{
  let a=o.geometry?.parameters;
  if(a?.width!==50||a?.height!==120||o.geometry.type!=='PlaneGeometry')return;
  const coords=[],tex=[],ids=[];
  function rectangle(x0,z0,x1,z1){
   let k=coords.length/3;
   for(let [x,z] of [[x0,z0],[x1,z0],[x1,z1],[x0,z1]]){
    coords.push(x+18,0,z+88.9);
    tex.push((x+43)/50,(-28.9-z)/120)
   }
   ids.push(k,k+2,k+1,k,k+3,k+2)
  }
  rectangle(-43,-148.9,6.65,-32.97);
  rectangle(-43,-32.97,-2.18,-30);
  rectangle(2.18,-32.97,6.65,-30);
  rectangle(-43,-30,-10,-28.9);
  let geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(coords,3));
  geo.setAttribute('uv',new T.Float32BufferAttribute(tex,2));geo.setIndex(ids);geo.computeVertexNormals();
  o.geometry.dispose();o.geometry=geo;
 });
 function deck(x,z,X,Z){
  box(g,(x+X)/2,(h-.09)/2,(z+Z)/2,X-x,h+.09,Z-z,tile);
  floor(g,(x+X)/2,h+.004,(z+Z)/2,X-x,Z-z,grass);
 }
 deck(-54.8,-150.9,6.65,-32.97);
 deck(-54.8,-32.97,-2.18,-30);
 deck(2.18,-32.97,6.65,-30);
 deck(-54.8,-30,-10,-23.8);
 function edge(x,z,X,Z,west=false){
  let L=Math.hypot(X-x,Z-z),q=group(g,x,h,z,-Math.atan2(Z-z,X-x));
  let postN=Math.ceil(L/2.25);
  if(west){
   box(q,L/2,-.75,.05,L,1.56,.25,tile);
   box(q,L/2,.048,.05,L,.076,.33,rim);
   for(let j=0;j<=postN;j+=2){
    let t=j*L/postN;
    box(q,t,-.74,.19,.46,1.49,.18,0xdeca9d);
    box(q,t,-.13,.25,.55,.25,.14,rim)
   }
   box(q,L/2,.13,-.48,L,.26,.67,0xbfae89);
   for(let j=.28;j<L;j+=.65)bush(q,j,.41,-.5,.47+rand()*.215)
  }
  for(let j=0;j<=postN;j++){
   let t=L*j/postN;
   box(q,t,.535,0,.065,1.095,.065,blue);
   box(q,t,.055,0,.127,.118,.13,0xa8aca5)
  }
  for(let y of [.18,.81,1.065])box(q,L/2,y,0,L,.046,.048,bar);
  let n=Math.round(L/.175);
  for(let j=1;j<n;j++)box(q,L*j/n,.61,0,.018,.877,.021,blue)
 }
 edge(-54.78,-23.8,-42.33,-23.8,true);
 edge(-39.27,-23.8,-10,-23.8,true);
 edge(-10,-23.8,-10,-30);
 edge(-10,-30,-2.18,-30);
 edge(2.18,-30,6.65,-30);
 for(let [a,b] of [[-30,-52.32],[-55.68,-88.32],[-91.68,-113.32],[-116.68,-150.89]])edge(6.65,a,6.65,b);
 // Reproduce the narrow transverse strip at the end of the west straight.
 floor(g,-34,h+.021,-29.34,40,.91,0xa26452);
 for(let z of [-29.79,-28.89])floor(g,-34,h+.025,z,40,.044,0xeadfcb);
 for(let [x,z,w,e] of fieldAccess){
  let q=group(g,x,0,z,e?pi/2:0);
  for(let i=0;i<9;i++){
   let t=i*.33+.165,y=h*(9-i)/9;
   box(q,0,(y-.07)/2,t,2*w,y+.07,.33,0xbcb8ab);
   box(q,0,y-.02,t+.016,2*w,.04,.34,rim);
   box(q,0,y+.003,t+.1,2*w-.02,.008,.044,0x6b726e);
   if(!e)for(let s of [-1,1]){
    box(q,s*(w-.26),y+.004,t,.34,.01,.31,0x64635e);
    box(q,s*(w-.26),y-.083,t+.166,.34,.117,.013,0x545853);
   }
  }
  for(let s of [-1,1]){
   for(let j=0;j<=3;j++){
    let t=j*.99,y=h*(1-j/3);
    box(q,w*s,y+.46,t,.067,1.09,.066,blue);
   }
   for(let y of [.48,1])rod(q,w*s,y+h,0,w*s,y,2.97,.034,bar,8);
   if(e)for(let j=0;j<9;j++){
    let y=h*(9-j)/9;
    box(q,w*s,(y-.07)/2,j*.33+.165,.13,y+.07,.33,tile)
   }
  }
 }
 seed0=oldSeed
}

