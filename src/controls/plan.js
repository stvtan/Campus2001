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
 function text(x,z,name,w=1.92,r=0,color=ink){
  notes+='<span style="left:'+((x+30)*100/77)+'%;top:'+((z+43)*100/53)+'%;color:'+color+';font-size:'+(w*100/77)+'cqw;transform:translate(-50%,-50%) rotate('+r+'deg)">'+name+'</span>' 
 }
 function gap(x,z,angle){
  s+='<path transform="translate('+x+' '+z+') rotate('+angle+')" d="M-.77 0h1.54" stroke="#fff9ed" stroke-width=".45"/>'
 }
 rect(-28,0,-7.8,3.7,floor,0);
 rect(-5.43,2.33,3.7,7.55,rails,1);text(-1.55,5.61,'主梯',1.86);
 rect(-28,-19.82,-7.8,-3.87,rails,4);text(-23.89,-5.9,'西梯');
 patch([[-24.63,-3.87],[-19.82,-3.87],[-19.82,-7.8],[-12,-7.8],[-12,1.16],[-24.63,1.16]],cl,11);text(-18.18,-1.37,'教室',1.91);for(let d of classDoor)gap(d,1.16,0);
 rect(-12,-8,-7.8,1.16,work,12);text(-10,-3.32,'办公室',1.80,-90);gap(smallOfficeDoor,1.16,0);
 rect(-8,-3,washBay.back,1.16,wc,7);text(-5.50,-2.09,'卫生间',1.60,-90);gap(frontCells[0],1.16,0);
 rect(-3,0,-28,1.14,floor,6);
 rect(0,12,-7.8,3.7,rails);
 for(let j=0;j<3;j++){
  const a=[3.46,-7.75,-16.16][j],b=[-7.75,-16.16,-25.61][j],w=j===1?2.99:5.03;
  rect(0,w,b,a,work,13+j);text(w*.5,(a+b)*.5,'办公室',1.82,-90);gap(0,officeZ[j],90)
 }
 rect(-8.41,-3,-25.5,-18.67,rails);
 for(let k=0;k<2;k++){
  let z=rearCells[k];rect(-8.41,-3,z-1.17,z+1.17,wc,8);text(-5.72,z,k?'女卫':'男卫',1.78);gap(-3,z,90)
 }
 const path=[[-26.68,2.4],[-1.48,2.4],[-1.48,-26.71]];
 for(let i=0;i<3;i++){
  const p=pitchParts[i],q=(x,y)=>pitchWorld(i,x,y),a=v=>i?p.left*v:10.81,b=v=>p.len-p.right*v;
  patch([q(i?a(-5.94):0,-5.94),q(b(-5.94),-5.94),q(b(-3.51),-3.51),q(i?a(-3.51):0,-3.51)],floor,3);
  const B=t=>i===2?p.len-4.21:b(t);
  patch([q(a(-3.51),-3.51),q(B(-3.51),-3.51),q(B(5.94),5.94),q(a(5.94),5.94)],cl,16+i);
  text(...q((a(1)+B(1))/2,1),'教室',2.07,p.a*180/pi);
  gap(...q(eastDoors[i],-3.51),p.a*180/pi);
  path.push(q(i===2?farRise.mid:b(-4.61),-4.61));
  if(i===2){
   patch([q(B(-3.51),-3.51),q(p.len,-3.51),q(p.len,5.94),q(B(5.94),5.94)],rails,9);
   text(...q(farRise.mid,1),'东梯',1.85,90+p.a*180/pi)
  }
 }
 s+='<polyline fill="none" stroke="'+line+'" stroke-width=".36" stroke-linecap="round" stroke-dasharray=".73 .59" points="'+path.map(p=>p.join(',')).join(' ')+'"/>';
 text(10.73,-31.43,'操 场 外 廊',2.26,0,line);text(-16.03,6.69,'前 院 外 廊',2.16,0,line);
 text(-15.65,-14.31,'内 院',2.09,0,'#738780');text(9,-12.35,'内 院',1.94,0,'#738780');
 text(-20.2,-38.41,'↑  北　·　操场',2.06);text(26.81,-3.78,'前 院',2.33,0,'#738780');
 text(-10.18,-11.61,'中廊',1.79,0,line);s+='<path d="M-7.6 -11.6h5.9" stroke="'+line+'" stroke-width=".12"/>';
 if(pos.x>=-28&&pos.x<=44&&pos.z<7.58&&pos.z>-41&&seamFloor()===floorChoice){
  s+='<g id="wingMarker" transform="translate('+pos.x+' '+pos.z+') rotate('+yaw*180/pi+')"><path d="M0 -2.38L1.02 .91 0 .44 -1.02 .91Z" stroke="white" stroke-width=".21" fill="#b43823"/></g>'
 }
 $('wingSvg').innerHTML=s;$('wingNotes').innerHTML=notes;
 const tabs=$('wingFloors');
 tabs.replaceChildren();
 for(let j=1;j<=4;j++){
  let a=document.createElement('button');a.textContent=(j+1)+' 楼';a.setAttribute('aria-pressed',j===floorChoice);
  a.onclick=()=>{floorChoice=j;if($("wingMarker"))$("wingMarker").style.display=j===seamFloor()?"":"none";tabs.querySelectorAll('button').forEach((b,t)=>b.setAttribute('aria-pressed',String(t===j-1)));$('wingGo').textContent='前往 '+(j+1)+' 楼中廊'};tabs.append(a)
 }
 $('wingGo').textContent='前往 '+(floorChoice+1)+' 楼中廊';
 $('wingPlan').showModal()
}
function goWing(k){
 $('wingPlan').close();jump(2,k,floorChoice)
}
$('wingClose').onclick=()=>$('wingPlan').close();
$('wingGo').onclick=()=>goWing(6);
$('wingSvg').onclick=e=>{if(e.target.hasAttribute('data-k'))goWing(+e.target.dataset.k)};

