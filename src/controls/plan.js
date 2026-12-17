let floorChoice=1;
function chosenLevel(){
 let f=seamFloor();return f>0&&f<5?f:1
}
function showWing(){
 clearMove();floorChoice=chosenLevel();
 let s='',notes='',ink='#244740',cl='#d6e4d9',rails='#e2e2da',wc='#b3d6db',work='#ecccab',floor='#fff6df',line='#b54d29';
 function patch(pts,fill,k){
  s+='<polygon stroke="#45685e" stroke-width=".14" fill="'+fill+'" points="'+pts.map(([x,y])=>x+','+y).join(' ')+'" '+(k===undefined?'':'data-k="'+k+'"')+'/>'
 }
 function rect(x,a,z,b,c,k){patch([[x,z],[a,z],[a,b],[x,b]],c,k)}
 function text(x,z,name,w=1.92,r=0,color=ink,id=''){
  notes+='<span '+(id?'id="'+id+'" ':'')+'style="left:'+((x+34)*100/81)+'%;top:'+((z+43)*100/57)+'%;color:'+color+';font-size:'+(w*100/81)+'cqw;transform:translate(-50%,-50%) rotate('+r+'deg)">'+name+'</span>'
 }
 function gap(x,z,angle){
  s+='<path transform="translate('+x+' '+z+') rotate('+angle+')" d="M-.77 0h1.54" stroke="#fff9ed" stroke-width=".45"/>'
 }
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
 rect(-3,0,-28,1.14,floor,6);
 rect(0,12,-7.8,3.7,rails);
 for(let j=0;j<3;j++){
  const a=[1.16,-7.75,-16.16][j],b=[-7.75,-16.16,-25.61][j],w=j===1?2.99:5.03;
  rect(0,w,b,a,work,13+j);text(w*.5,(a+b)*.5,'办公室',1.82,-90);gap(0,officeZ[j],90)
 }
 s+='<g id="officeEnd">';
 rect(0,5.03,1.16,3.46,work,13);
 s+='</g><g id="linkPlan">';
 rect(0,5.05,1.16,3.46,floor,20);
 const {z:first,bend,south,door,half}=link2;
 patch([...linkSide(-half),...linkSide(half).reverse()],'#c1e0e9',20);
 patch(musicFootprint(),'#cbd9ca',22);
 for(let j=0;j<lecture.rows;j++){
  const w=rowWidth(j),z=lecture.front-(j+.6)*lecture.pitch;
  s+='<path d="M'+(mx-w)+' '+z+'H'+(mx-.81)+'M'+(mx+.81)+' '+z+'H'+(mx+w)+'" stroke="#74998c" stroke-width=".36"/>'
 }
 s+='<path d="M'+(mx-2.8)+' 9.87h5.6" stroke="'+ink+'" stroke-width=".54"/>';
 const line2=[[-1.48,2.4],[3,2.4],[6,first],[bend,first],[bend,south],[door,south],[mx,south]];
 s+='<polyline points="'+line2.map(p=>p.join(',')).join(' ')+'" fill="none" stroke="'+line+'" stroke-width=".28" stroke-dasharray=".6 .5"/></g>';
 text(10.6,7.31,'玻璃连廊',1.71,0,line,'linkCaption');
 text(mx,6.46,'阶梯教室',1.57,0,ink,'musicCaption');
 rect(-8.41,-3,-25.5,-18.67,rails);
 for(let k=0;k<2;k++){
  let z=rearCells[k];rect(-8.41,-3,z-1.17,z+1.17,wc,8);text(-5.72,z,k?'女卫':'男卫',1.78);gap(-3,z,90)
 }
 const path=[[-27.1,-5.13],[-27.1,2.4],[-1.48,2.4],[-1.48,-26.71]];
 for(let i=0;i<3;i++){
  const p=pitchParts[i],q=(x,y)=>pitchWorld(i,x,y),a=v=>i?p.left*v:10.81,b=v=>p.len-p.right*v;
  patch([q(i?a(-5.94):0,-5.94),q(b(-5.94),-5.94),q(b(-3.51),-3.51),q(i?a(-3.51):0,-3.51)],floor,3);
  const B=t=>i===2?p.len-4.21:b(t);
  patch([q(a(-3.51),-3.51),q(B(-3.51),-3.51),q(B(5.94),5.94),q(a(5.94),5.94)],cl,16+i);
  text(...q(i===1?3.81:(a(1)+B(1))/2,1),'教室',2.07,p.a*180/pi);
  gap(...q(eastDoors[i],-3.51),p.a*180/pi);
  path.push(q(i===2?farRise.mid:b(-4.61),-4.61));
  if(i===2){
   patch([q(B(-3.51),-3.51),q(p.len,-3.51),q(p.len,5.94),q(B(5.94),5.94)],rails,9);
   text(...q(farRise.mid,1),'东梯',1.85,90+p.a*180/pi)
  }
 }
 s+='<polyline fill="none" stroke="'+line+'" stroke-width=".36" stroke-linecap="round" stroke-dasharray=".73 .59" points="'+path.map(p=>p.join(',')).join(' ')+'"/>';
 s+='<g id="northPlan">';
 const approach=pitchWorld(1,northBay.u,-4.61);
 patch([pitchWorld(1,northBay.left,-3.55),...northSide(lecture.half),...northSide(-lecture.half).reverse(),pitchWorld(1,northBay.right,-3.55)],'#c1e0e9',21);
 s+='<polyline points="'+[approach,...northPath,sidePoint(lecture.doorT,2.8),[mx,8.6]].map(p=>p.join(',')).join(' ')+'" fill="none" stroke="'+line+'" stroke-width=".28" stroke-dasharray=".6 .5"/></g>';
 text(36.63,-14.27,'北折廊',1.55,61,line,'northCaption');
 text(10.73,-31.43,'操 场 外 廊',2.26,0,line);text(-16.03,6.69,'前 院 外 廊',2.16,0,line);
 text(-15.65,-14.31,'内 院',2.09,0,'#738780');text(9,-12.35,'内 院',1.94,0,'#738780');
 text(-20.2,-38.41,'↑  北　·　操场',2.06);text(26.81,-3.78,'前 院',2.33,0,'#738780');
 text(-10.18,-11.61,'中廊',1.79,0,line);s+='<path d="M-7.6 -11.6h5.9" stroke="'+line+'" stroke-width=".12"/>';
 if(pos.x>=-33&&pos.x<=44&&pos.z<12.4&&pos.z>-41&&seamFloor()===floorChoice){
  s+='<g id="wingMarker" transform="translate('+pos.x+' '+pos.z+') rotate('+yaw*180/pi+')"><path d="M0 -2.38L1.02 .91 0 .44 -1.02 .91Z" stroke="white" stroke-width=".21" fill="#b43823"/></g>'
 }
 $('wingSvg').innerHTML=s;$('wingNotes').innerHTML=notes;
 function floorDetails(){
  $('northPlan').style.display=$('northCaption').style.display=$('linkPlan').style.display=floorChoice===1?'':'none';
  $('linkCaption').style.display=$('musicCaption').style.display=floorChoice===1?'':'none';
  $('officeEnd').style.display=floorChoice===1?'none':'';
 }
 floorDetails();
 const tabs=$('wingFloors');
 tabs.replaceChildren();
 for(let j=1;j<=4;j++){
  let a=document.createElement('button');a.textContent=(j+1)+' 楼';a.setAttribute('aria-pressed',j===floorChoice);
  a.onclick=()=>{floorChoice=j;floorDetails();if($("wingMarker"))$("wingMarker").style.display=j===seamFloor()?"":"none";tabs.querySelectorAll('button').forEach((b,t)=>b.setAttribute('aria-pressed',String(t===j-1)));$('wingGo').textContent='前往 '+(j+1)+' 楼中廊'};tabs.append(a)
 }
 $('wingGo').textContent='前往 '+(floorChoice+1)+' 楼中廊';
 $('wingPlan').showModal()
}
function goWing(k){
 $('wingPlan').close();if(k===21||k===22)jump(8,k===21?5:0);else jump(2,k,floorChoice)
}
$('wingClose').onclick=()=>$('wingPlan').close();
$('wingGo').onclick=()=>goWing(6);
$('wingSvg').onclick=e=>{if(e.target.hasAttribute('data-k'))goWing(+e.target.dataset.k)};


// This diagram shares the model's X/Z coordinates (north up). The first-floor
// court route is independent of the upper gallery and its floor selector.
function showSiteRoute(){
 clearMove();
 const a=southApron,c=courtFlight,at=v=>pitchWorld(1,northBay.u,v);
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
 rect(-47,-75,5,-32,'#b3d2bd');rect(-39,-75,-4,-46,'#90c0a2');
 for(const x of [15.3,32.1]){
  rect(x,-75,x+15.8,-50,'#abd1be');rect(x+4.8,-57,x+11,-50,'#e7b19c')
 }
 for(const [l,r] of avenueBeds)if(r>=-76)rect(7,Math.max(-75,l),8.5,r,'#7d8d73');
 text(-45,-70,'↑ 北');text(-21,-62,'足球场',3.6);text(31,-62,'篮球场',3.6);
 stroke([[-30,-54],[19,-54]],teal,.85);
 for(let x of [0,14])stroke([[x-1,-55],[x,-54],[x-1,-53]],teal);
 text(-18,-49,'两场同高',2.7,teal);
 patch([[a.x,a.top],[a.right,a.top],[a.end,a.bottom],[a.x,a.bottom]],'#e9dac1');
 for(let i=0;i<3;i++){
  const p=pitchParts[i],q=(u,v)=>pitchWorld(i,u,v);
  patch([-5.94,5.94].map(v=>q(p.left*v,v)).concat([5.94,-5.94].map(v=>q(p.len-p.right*v,v))),'#d7ded9')
 }
 rect(-28,-7.8,12,3.7,'#d7ded9');rect(-3,-16.16,3,-7.8,'#cbd3c9');
 rect(-12,-5.46,-8,3.7,'#fff7e2');
 stroke([[-10,8],[-10,-11.8]],oak,.7);
 text(-18.9,9,'前院台阶',2.2,oak);text(-20,-1.1,'教室');text(-12,-13,'内院');text(-20,-22,'西侧下阶',2.35,oak);
 stroke([[-40.8,-32],[-40.8,-21]],oak,.8);
 stroke([[-40.8,-21],[-33,-21]],oak,.46);
 text(3,-21.4,'教学楼',2.65);
 patch(musicFootprint(),'#cbd9ca');text(mx,6.8,'阶梯教室',2.15);
 patch([...northSide(lecture.half),...northSide(-lecture.half).reverse()],'#a9cfcf');
 patch([pitchWorld(1,northBay.left,-3.77),pitchWorld(1,northBay.right,-3.77),pitchWorld(1,northBay.right,5.94),pitchWorld(1,northBay.left,5.94)],'#fff7e2');
 for(let j=0;j<c.count;j++){
  const v=c.edge-j*c.run,b=pitchParts[1];
  stroke([pitchWorld(1,c.left,v),pitchWorld(1,b.len-b.right*v,v),pitchWorld(2,c.right,v)],oak,.18)
 }
 stroke([[19,-54],at(-22),at(-14.23),at(-3.77)],oak,.76);
 stroke([at(-3.77),northPath[0]],oak,.67,'1.05 .86');
 stroke(northPath,teal,.61);
 text(14.1,-38.6,'下坡',2.2,oak);text(19.8,-30.8,'长阶',2.2,oak);
 text(40.21,-25.1,'推定出口',2.23,oak);text(30,-12.8,'北廊下',2.15,teal);
 for(const [x,z] of [[19,-54],at(-14.23),at(-3.77),...northPath]){
  svg+='<circle cx="'+x+'" cy="'+z+'" r=".76" fill="#fff" stroke="'+oak+'" stroke-width=".4"/>'
 }
 $('siteSvg').innerHTML=svg;
 const stops=$('siteStops');stops.replaceChildren();
 for(const [name,i,k] of [['两场之间',5,3],['下坡',5,4],['长阶',5,5],['台阶顶',5,6],['廊下',8,7],['北门',8,8],['前院',1,12]]){
  const b=document.createElement('button');b.textContent=name;
  b.onclick=()=>{$('sitePlan').close();jump(i,k)};stops.append(b)
 }
 $('sitePlan').showModal()
}
$('siteClose').onclick=()=>$('sitePlan').close();
