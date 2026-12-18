let floorChoice=1;
function chosenLevel(){
 let f=seamFloor();return f>0&&(f<5||f===5&&pos.z< -15.98)?f:1
}
function showWing(){
 clearMove();drawWing(chosenLevel());$('wingPlan').showModal()
}
function drawWing(level){
 floorChoice=level;
 let s='',notes='',ink='#244740',cl='#d6e4d9',rails='#e2e2da',wc='#b3d6db',work='#ecccab',floor='#fff6df',line='#b54d29';
 function patch(pts,fill,k){
  s+='<polygon stroke="#45685e" stroke-width=".14" fill="'+fill+'" points="'+pts.map(([x,y])=>x+','+y).join(' ')+'" '+(k===undefined?'':'data-k="'+k+'"')+'/>'
 }
 function rect(x,a,z,b,c,k){patch([[x,z],[a,z],[a,b],[x,b]],c,k)}
 function text(x,z,name,w=1.92,r=0,color=ink){
  notes+='<span style="left:'+((x+34)*100/81)+'%;top:'+((z+43)*100/57)+'%;color:'+color+';font-size:'+(w*100/81)+'cqw;transform:translate(-50%,-50%) rotate('+r+'deg)">'+name+'</span>'
 }
 function gap(x,z,angle){
  s+='<path transform="translate('+x+' '+z+') rotate('+angle+')" d="M-.77 0h1.54" stroke="#fff9ed" stroke-width=".45"/>'
 }
 if(floorChoice<5){
  rect(-28,0,-7.8,3.7,floor,0);
  rect(-5.43,2.33,3.7,7.55,rails,1);text(-1.55,5.61,'主梯',1.86);
  const stair=galleryStair;
  rect(stair.west,classroom.west,stair.north,stair.south,rails,4);
  text(-24.8,-5.9,'西梯',1.55);
  rect(classroom.west,classroom.east,classroom.north,classroom.south,cl,11);
  text(-16.8,-3.25,'教室',1.78);
  text(-20.36,-3.36,'黑板报',1.28,-90);text(-13.33,-3.36,'讲台',1.34,-90);
  text(-20.02,.04,'后门',1.17);text(-14.02,.04,'前门',1.17);
  for(const d of classDoor)gap(d,1.16,0);
  for(const [l,r] of northBays)s+='<path d="M'+l+' -7.62H'+r+'" stroke="#62a6bc" stroke-width=".44"/>';
  rect(-12,-8,-7.8,1.16,work,12);text(-10,-3.32,'办公室',1.80,-90);gap(smallOfficeDoor,1.16,0);
  rect(-8,-3,washBay.back,1.16,wc,7);text(-5.50,-2.09,'卫生间',1.60,-90);gap(frontCells[0],1.16,0);
  rect(-3,0,rowEdge,1.14,floor,6);
  rect(0,12,-7.8,3.7,rails);
  for(let j=0;j<3;j++){
   const a=[1.16,-7.75,-16.16][j],b=[-7.75,-16.16,rowZ-3.51][j],w=j===1?2.99:5.03;
   rect(0,w,b,a,work,13+j);text(w*.5,(a+b)*.5,'办公室',1.82,-90);gap(0,officeZ[j],90)
  }
  if(floorChoice!==1){
   rect(0,5.03,1.16,3.46,work,13);
  }else{
   rect(0,5.05,1.16,3.46,floor,20);
   const {z:first,bend,south,door,half}=link2;
   patch([...linkSide(-half),...linkSide(half).reverse()],'#c1e0e9',20);
   patch(musicFootprint(),'#cbd9ca',22);
   rect(mx-meeting.half,mx+meeting.half,meeting.z-meeting.length/2,meeting.z+meeting.length/2,work,22);
   const line2=[[-1.48,2.4],[3,2.4],[6,first],[bend,first],[bend,south],[door,south],[mx,south]];
   s+='<polyline points="'+line2.map(p=>p.join(',')).join(' ')+'" fill="none" stroke="'+line+'" stroke-width=".28" stroke-dasharray=".6 .5"/>';
   text(10.6,7.31,'玻璃连廊',1.71,0,line);
   text(mx,5.04,'会议室',1.57);
  }
  rect(fieldBay.x-fieldBay.r,-3,fieldBay.z,-15.81,rails);
  for(let k=0;k<2;k++){
   let z=rearCells[k];rect(fieldBay.x-fieldBay.r,-3,z-1.17,z+1.17,wc,8);text(-5.28,z,k?'女卫':'男卫',1.78);gap(-3,z,90)
  }
 }
 const path=floorChoice===5?[[-1.48,galleryZ]]:[[-27.1,-5.13],[-27.1,2.4],[-1.48,2.4],[-1.48,galleryZ]];
 for(let i=0;i<3;i++){
  const p=pitchParts[i],q=(x,y)=>pitchWorld(i,x,y),a=v=>i?p.lo(v):10.81,b=v=>p.hi(v);
  patch([q(i?a(-5.94):3.29,-5.94),q(b(-5.94),-5.94),q(b(-3.51),-3.51),q(i?a(-3.51):3.29,-3.51)],floor,3);
  const B=t=>i===2?farRise.left:i===1&&floorChoice===1?northBay.left:b(t);
  patch([q(a(-3.51),-3.51),q(B(-3.51),-3.51),q(B(p.back),p.back),q(a(p.back),p.back)],cl,16+i);
  text(...q(i===1?7.52:(a(1)+B(1))/2,i?1:-.11),'教室',2.07,p.a*180/pi);
  gap(...q(eastDoors[i],-3.51),p.a*180/pi);
  path.push(q(i===2?farRise.mid:b(-4.61),-4.61));
  if(i===2){
   patch([q(B(-3.51),-3.51),q(p.len,-3.51),q(p.len,5.94),q(B(5.94),5.94)],rails,9);
   text(...q(farRise.mid,1),'东梯',1.85,90+p.a*180/pi)
  }
 }
 s+='<polyline fill="none" stroke="'+line+'" stroke-width=".36" stroke-linecap="round" stroke-dasharray=".73 .59" points="'+path.map(p=>p.join(',')).join(' ')+'"/>';
 if(floorChoice===1){
  const approach=pitchWorld(1,northBay.u,-4.61);
  patch([pitchWorld(1,northBay.left,-3.55),...northSide(lecture.half),...northSide(-lecture.half).reverse(),pitchWorld(1,northBay.right,-3.55)],'#c1e0e9',21);
  s+='<polyline points="'+[approach,...northPath,sidePoint(lecture.doorT,2.8),[mx,-1.09],[mx-2.74,.4],[mx-2.74,8.6]].map(p=>p.join(',')).join(' ')+'" fill="none" stroke="'+line+'" stroke-width=".28" stroke-dasharray=".6 .5"/>';
  text(36.63,-14.27,'北折廊',1.55,61,line);
 }
 text(10.73,-31.43,'操 场 外 廊',2.26,0,line);
 text(-20.2,-38.41,'↑  北　·　操场',2.06);
 if(floorChoice<5){
  text(-16.03,6.69,'前 院 外 廊',2.16,0,line);
  text(-15.65,-14.31,'内 院',2.09,0,'#738780');text(9,-12.35,'内 院',1.94,0,'#738780');
  text(26.81,-3.78,'前 院',2.33,0,'#738780');
  text(-10.18,-11.61,'中廊',1.79,0,line);s+='<path d="M-7.6 -11.6h5.9" stroke="'+line+'" stroke-width=".12"/>';
 }else text(5,-9,'六楼仅示北排，向南连接待考',2.06,0,'#738780');
 if(pos.x>=-33&&pos.x<=44&&pos.z<12.4&&pos.z>-41&&seamFloor()===floorChoice){
  s+='<g id="wingMarker" transform="translate('+pos.x+' '+pos.z+') rotate('+yaw*180/pi+')"><path d="M0 -2.38L1.02 .91 0 .44 -1.02 .91Z" stroke="white" stroke-width=".21" fill="#b43823"/></g>'
 }
 $('wingSvg').innerHTML=s;$('wingNotes').innerHTML=notes;
 const tabs=$('wingFloors');
 tabs.replaceChildren();
 for(let j=1;j<=farRise.top;j++){
  const a=document.createElement('button');a.textContent=(j+1)+' 楼';a.setAttribute('aria-pressed',j===floorChoice);
  a.onclick=()=>drawWing(j);tabs.append(a)
 }
 $('wingGo').textContent=floorChoice===5?'前往 6 楼东梯':'前往 '+(floorChoice+1)+' 楼中廊'
}
function goWing(k){
 $('wingPlan').close();if(k===21||k===22)jump(8,k===21?5:14);else jump(2,k,floorChoice)
}
$('wingClose').onclick=()=>$('wingPlan').close();
$('wingGo').onclick=()=>goWing(floorChoice===5?9:6);
$('wingSvg').onclick=e=>{if(e.target.hasAttribute('data-k'))goWing(+e.target.dataset.k)};


// This diagram shares the model's X/Z coordinates (north up). The first-floor
// court route is independent of the upper gallery and its floor selector.
function showSiteRoute(north){
 if(typeof north!=='boolean')north=place===5&&[1,2,3,9,10].includes(subIndex);
 clearMove();
 const a=southApron,k=basketSteps,c=courtFlight,at=v=>pitchWorld(1,northBay.u,v);
 const pts=path=>path.map(pair=>pair.join(',')).join(' ');
 const teal='#126b64',oak='#aa512e',ink='#294742';
 let svg='';
 const patch=(path,fill,edge='#7f998b')=>{
  svg+='<polygon points="'+pts(path)+'" stroke-width=".16" stroke="'+edge+'" fill="'+fill+'"/>'
 };
 const stroke=(path,color,width=.53,dash='')=>{
  svg+='<polyline points="'+pts(path)+'" stroke="'+color+'" stroke-width="'+width+'" fill="none" stroke-dasharray="'+dash+'" stroke-linecap="round"/>'
 };
 const text=(x,z,name,size=2.25,color=ink,angle=0)=>{
  svg+='<text transform="translate('+x+' '+z+') rotate('+angle+')" text-anchor="middle" font-weight="600" fill="'+color+'" font-size="'+size+'">'+name+'</text>'
 };
 const rect=(x,z,X,Z,color)=>patch([[x,z],[X,z],[X,Z],[x,Z]],color);
 function steps(stair){
  const line=d=>[-stair.half,stair.half].map(u=>yardPoint(stair,u,d));
  patch([...line(0),...line(stair.length).reverse()],'#e9dac1');
  for(let j=1;j<stair.count;j++)stroke(line(stair.run*j),oak,.09)
 }
 const map=$('siteSvg'),dialog=$('sitePlan'),toggle=$('siteSwitch');
 const title=north?'球场与后门':'教学楼与球场 · 首层';
 $('siteTitle').textContent=title;
 toggle.textContent=north?'看教学楼':'看后门';
 toggle.onclick=()=>showSiteRoute(!north);
 $('siteLegend').textContent=north?
  '两场同高。过北口后，沿体育馆西侧直走到后门。传达室在门西，门的位置和通口宽度为估计。':
  '蓝线从门厅经过办公室，右转沿外廊到东梯。绿线为同高路段，赭色为台阶路线，虚线为推定通道。';
 map.classList.toggle('north',north);
 map.setAttribute('viewBox',north?'-55 -161 108 135':'-52 -76 104 91');
 map.setAttribute('aria-label',title+'。'+$('siteLegend').textContent);
 if(north){
  const g=rearGate,r=guardRoom;
  const {radius,lane,north:n,south:s}=trackBends;
  for(const [r,color] of [[radius+4*lane+.25,'#cf8974'],[radius,'#acd0ad']]){
   svg+='<rect x="'+(-16.55-r)+'" y="'+(-88.9-n-r)+'" width="'+2*r+'" height="'+(n+s+2*r)+'" rx="'+r+'" fill="'+color+'"/>'
  }
  rect(-32.65,-121.45,-.45,-56.35,'#8bbd9a');
  rect(24,-134,46,-96,'#d7ded9');
  for(const x of [23.2,40]){
   rect(x-7.5,-79.4,x+7.5,-51.4,'#abd1be');
   for(const z of [-79.4,-57.4])rect(x-2.6,z,x+2.6,z+6,'#e7b19c')
  }
  rect(8.65,g.z,k.x,a.edge,'#fffbef');
  for(const [l,h] of avenueBeds)rect(6.95,l,8.35,h,'#698565');
  for(const [x,X] of [[-54,g.left],[g.right,49]])stroke([[x,g.z],[X,g.z]],ink,.46);
  rect(r.west,r.back,r.east,r.front,'#be7250');
  stroke([[g.left,g.z],[g.right,g.z]],oak,1.15);
  stroke([[11.44,k.z],[11.44,g.z+1.4]],teal,.94);
  for(const z of [-54,-90]){
   stroke([[-12,z],[19,z]],teal,.91);
   text(-6,z-2,z===-54?'南口':'北口',3.9,teal)
  }
  for(const z of [-110,-143])stroke([[10,z+2],[11.44,z],[12.88,z+2]],teal,.76);
  stroke([[-4,-155],[2,-155],[6.5,-149.5]],oak,.36);
  text(-11,-154,'传达室',3.9,oak);text(12,-154,'后门',3.9,oak);
  text(-47,-143,'↑ 北',3.5);text(-19,-84,'足球场',4.2);
  text(31.6,-65,'篮球场',4.1);text(35,-114,'体育馆',4.1);
  steps(k);
  stroke([[11.44,k.z],[k.foot+2,k.z]],oak,.82);
  text(14.8,-32.7,'向东下阶 →',3.35,oak)
 }else drawApproach();
 function drawApproach(){
 const sx=westAccess.x,b=bendSteps;
 patch([[-47,-75],[a.x,-75],[a.x,returnZ],[b.x,returnZ],[b.x,yardEdge],[-47,yardEdge]],'#b3d2bd');
 rect(-39,-75,-4,-46,'#90c0a2');
 for(const x of [15.3,32.1]){
  rect(x,-75,x+15.8,-50,'#abd1be');rect(x+4.8,-57,x+11,-50,'#e7b19c')
 }
 for(const [l,r] of avenueBeds)if(r>=-76)rect(7,Math.max(-75,l),8.5,r,'#7d8d73');
 text(-45,-70,'↑ 北');text(-21,-62,'足球场',3.6);text(31,-62,'篮球场',3.6);
 stroke([[-30,-54],[19,-54]],teal,.85);
 for(let x of [0,14])stroke([[x-1,-55],[x,-54],[x-1,-53]],teal);
 text(-18,-49,'两场同高',2.7,teal);
 rect(a.x,a.top,k.x,a.edge,'#b3d2bd');
 stroke([[k.x,a.top],[49,a.top]],ink,.21);
 stroke([[a.x,a.top],[a.x,returnZ]],ink,.21);
 const corner=[];
 for(let j=0;j<=12;j++){
  const angle=pi+j*pi/24;
  corner.push([fieldBay.x+fieldBay.r*Math.cos(angle),fieldBay.z+fieldBay.r*Math.sin(angle)])
 }
 patch([...corner,[-2.51,fieldBay.z-fieldBay.r],[-2.51,-15.81],[fieldBay.x-fieldBay.r,-15.81]],'#cbd3c9');
 for(let i=0;i<3;i++){
  const p=pitchParts[i],q=(u,v)=>pitchWorld(i,u,v);
  patch([-5.94,-3.51,p.back].map(v=>q(p.lo(v),v)).concat([p.back,-3.51,-5.94].map(v=>q(p.hi(v),v))),'#d7ded9')
 }
 rect(-28,-7.8,12,3.7,'#d7ded9');rect(-3,-16.16,3,-7.8,'#cbd3c9');
 rect(-12,-5.46,-8,3.7,'#fff7e2');
 stroke([[-10,8],[-10,-11.8]],oak,.7);
 text(-18.9,9,'前院台阶',2.2,oak);text(-20,-1.1,'教室');text(-23,-13.05,'内院乒乓台',1.98,teal);
 const t=courtTables;
 for(const [x,z] of t.centres){
  rect(x-t.length/2,z-t.width/2,x+t.length/2,z+t.width/2,teal);
  const half=t.width/2+t.net;
  stroke([[x,z-half],[x,z+half]],'#fff6df',.22)
 }
 const aisle=(t.centres[0][1]+t.centres[2][1])/2;
 text(sx+6,-25.83,'西侧下阶',2.22,oak);
 text(b.x-7,-25.45,'内院台阶',2.22,oak);
 for(const stair of fieldAccess)steps(stair);
 stroke([[sx,-32],[sx,aisle],[-32,aisle]],oak,.59);
 stroke([[-15,aisle],[-11,aisle],[-11,b.z],[-.5,b.z],[-.5,galleryZ]],teal,.48);
 stroke([[-.5,b.z],[7.65,b.z],[7.65,-32.4],[19.5,-32.4],[19.5,k.z]],teal,.48);
 stroke([[-11,b.z],[b.x-1.25,b.z],[b.x-1.25,-32]],oak,.59);
 stroke([[b.x+.63,b.z-.72],[b.x-.26,b.z],[b.x+.63,b.z+.72]],oak,.43);
 // One continuous route from the foyer to the field gallery and its east stair.
 rect(-2.81,rowZ-3.77,2.8,0,'#fff7e2');
 rect(-5.41,3.7,2.33,7.55,'#f3e4d5');
 rect(-27.99,galleryStair.north,classroom.west,galleryStair.south,'#f3e4d5');
 text(-24.8,-5.18,'西梯',1.97);text(-3.7,6.32,'主梯',1.84);
 for(const [n,s,num] of officeSteps.sections){
  for(let i=1;i<=num;i++){
   const x=officeSteps.edge-i*officeSteps.run;
   stroke([[x,n],[x,s]],oak,.10)
  }
 }
 const o=officeHull;
 patch([[o.left,o.front],[o.right,o.front],[o.right,-5.5],[3,-5.5],[3,o.back],[o.left,o.back]],'#edc6a0');
 stroke([[o.left,o.doorN],[o.left,o.doorS]],'#fff7e2',.43);
 text(2.03,-9.33,'办公室',1.65,ink,90);
 text(4.73,7.05,'门厅',2.12);
 text(12.31,-20.66,'北排教学楼',2.25);
 const bend=(i,v)=>pitchWorld(i,pitchParts[i].len-pitchParts[i].right*v,v);
 for(let j=0;j<c.westCount;j++){
  const u=c.west+j*c.run;
  stroke([pitchWorld(0,u,-5.94),pitchWorld(0,u,-3.77)],oak,.14)
 }
 stroke([[-.5,5.94],[-.5,galleryZ],bend(0,-4.64),bend(1,-4.64),pitchWorld(2,farRise.mid,-4.64),pitchWorld(2,farRise.mid,-3.11)],'#405c91',.56);
 for(const x of [9,14])stroke([[x-.88,galleryZ-.90],[x,galleryZ],[x-.88,galleryZ+.90]],'#405c91',.42);
 const r=farRise,q=(u,v)=>pitchWorld(2,u,v);
 patch([q(r.left,-3.51),q(pitchParts[2].len,-3.51),q(pitchParts[2].len,5.94),q(r.left,5.94)],'#f3e4d5');
 text(...q(r.mid,1),'东梯',2.14,ink,90+pitchParts[2].a*180/pi);
 patch(musicFootprint(),'#cbd9ca');for(let j=0;j<lecture.rows;j++){
  const w=rowWidth(j),z=lecture.front-(j+.6)*lecture.pitch;
  for(const d of [-1,1])stroke([[mx+d*.83,z],[mx+d*w,z]],'#7a998d',.28)
 }
 text(mx,9.5,'阶梯音乐教室',2.04);
 patch([...northSide(lecture.half),...northSide(-lecture.half).reverse()],'#a9cfcf');
 patch([pitchWorld(1,northBay.left,-3.77),pitchWorld(1,northBay.right,-3.77),pitchWorld(1,northBay.right,5.94),pitchWorld(1,northBay.left,5.94)],'#fff7e2');
 for(let j=0;j<c.count;j++){
  const v=c.edge-j*c.run,b=pitchParts[1];
  stroke([pitchWorld(1,c.left,v),pitchWorld(1,b.len-b.right*v,v),pitchWorld(2,c.right,v)],oak,.18)
 }
 stroke([[19,-54],[11.44,-54],[11.44,k.z],[19.5,k.z],at(-14.23),at(-3.77)],oak,.70);
 stroke([[k.x+.64,k.z-.82],[k.x-.31,k.z],[k.x+.64,k.z+.82]],oak,.43);
 stroke([at(-3.77),northPath[0]],oak,.67,'1.05 .86');
 stroke(northPath,teal,.61);
 text(14.1,-33.75,'下阶',2.2,oak);text(22,-30.35,'长阶',2.2,oak);
 text(40.21,-23.2,'推定出口',2.23,oak);text(30,-12.8,'北廊下',2.15,teal);
 for(const [x,z] of [[19,-54],at(-14.23),at(-3.77),...northPath]){
  svg+='<circle cx="'+x+'" cy="'+z+'" r=".76" fill="#fff" stroke="'+oak+'" stroke-width=".4"/>'
 }
 }
 map.innerHTML=svg;
 const stops=$('siteStops');stops.replaceChildren();
 const links=north?[['南口',5,3],['北口',5,10],['长廊',5,2],['后门',5,9],['球场',5,0],['下阶',5,4]]:
  [['南口',5,3],['下阶',5,4],['长阶',5,5],['东梯',2,9],['台阶顶',5,6],['廊下',8,7],['阶梯教室北门',8,8],['过道',1,10],['侧阶',1,9],['乒乓台',1,20],['内院台阶',4,6],['前院',1,12]];
 for(const [name,i,k] of links){
  const b=document.createElement('button');b.textContent=name;
  b.onclick=()=>{$('sitePlan').close();jump(i,k,i===2?0:1)};stops.append(b)
 }
 if(!dialog.open)dialog.showModal()
}
$('siteClose').onclick=()=>$('sitePlan').close();
