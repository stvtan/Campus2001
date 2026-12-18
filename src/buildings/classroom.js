let bulletinMaterial;
function bulletinBoard(){return bulletinMaterial??=chalkBoard(false)}
function chalkBoard(front){
 const saved=seed0,finish=joinery();seed0=front?1773:815;
 const t=paint(1536,520,(c,W,H)=>{
 c.fillStyle='#234039';c.fillRect(0,0,W,H);
 for(let i=0;i<680;i++){c.fillStyle='rgba(230,250,244,.013)';c.beginPath();c.ellipse(rand()*W,rand()*H,30+rand()*137,2+rand()*21,rand()-.5,0,tw);c.fill()}
 function chalk(s,x,y,sz=37,h='#f7fae9'){
 c.font=sz+'px "STKaiti","KaiTi","Noto Serif CJK SC",serif';c.fillStyle=h;
 for(let l of s){c.save();c.translate(x,y+rand()*4-2);c.rotate(.067*rand()-.033);c.fillText(l,0,0);c.restore();x+=c.measureText(l).width+sz*.045}}
 function line(x,y,X,Y,col='#ebeede'){c.strokeStyle=col;c.lineWidth=3;c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.stroke()}
 if(front){
 chalk('§  勾股定理',100,90,56,'#ffe397');line(76,109,437,106,'#efd084');
 chalk('在直角三角形中，',77,181,36);
 chalk('两条直角边的平方和',77,246,36);
 chalk('等于斜边的平方。',77,311,36);
 chalk('a² + b² = c²',138,427,62,'#fddf90');
 line(591,406,591,140);line(591,406,946,406);line(591,140,946,406);
 line(591,379,615,379);line(615,379,615,406);
 chalk('B',574,121);chalk('A',946,447);chalk('C',548,447);
 chalk('a',551,280,41,'#ffe397');chalk('b',757,453,41,'#ffe397');chalk('c',784,257,41,'#ffe397');
 line(1022,43,1022,467,'#b9cbc1');chalk('例 1',1096,107,44,'#ffcca5');
 chalk('已知  a = 3， b = 4',1096,189,35);
 chalk('求  c  的值。',1096,251,35);
 chalk('c² = 3² + 4²',1104,355,40);
 chalk('= 25',1158,428,41,'#ffe397');chalk('∴  c = 5',1311,470,36,'#ffe397');
 }else{
 chalk('新 学 期    新 起 点',426,99,63,'#fcd997');
 line(47,127,1495,127,'#f1e6ac');
 chalk('少壮不努力，老大徒伤悲。',48,209,35,'#c6efdf');
 chalk('一寸光阴一寸金，',58,290,36);chalk('寸金难买寸光阴。',116,355,36);
 chalk('初二（八）班',1132,461,35,'#c6efdf');
 chalk('团 结    勤 奋    求 实    创 新',801,273,39,'#ffcca5');
 for(let i=0;i<13;i++){let X=64+i*77,Y=444+rand()*22;for(let a=0;a<6;a++){c.fillStyle=i%2?'#e9c4bb':'#efdb97';c.beginPath();c.arc(X+14*Math.cos(a*1.047),Y+14*Math.sin(a*1.047),7,0,tw);c.fill()}}
 }
 finish.chalkDust(c,W,H);noise(c,W,H,30)
 });
 seed0=saved;
 return mapped(t,{emissiveMap:t,emissive:0x62625a})
}
function buildRoom(){
const finish=joinery(),{mint:moss,lime:wall,iron,beveled,curtain}=finish;
const p=group(scene,-19.81,frontSurface(1)+.017,-.91,pi),base=0x586859,wood=finish.plywood[1],trim=finish.glaze;
p.scale.x=.988;const k0=seed0;seed0=1773;
const b=(...a)=>box(p,...a);
const terrazzo=paint(768,768,(c,w,h)=>{
 c.fillStyle='#b4ada1';c.fillRect(0,0,w,h);
 for(let i=0;i<39000;i++){
  let x=rand()*w,y=rand()*h,s=.5+rand()*2.2,a=rand()*tw;
  c.fillStyle=['#ece4d4','#90897c','#9b968c','#bdb4a1','#d8d6d2','#79736d'][i%6];
  c.beginPath();
  for(let j=0;j<5;j++){
   let theta=a+1.2566*j,r=s*(.55+rand()*.75);
   c.lineTo(x+r*Math.cos(theta),y+r*Math.sin(theta))
  }
  c.closePath();c.fill()
 }
 for(let k=0;k<4;k++)for(let j=0;j<4;j++){
  c.fillStyle='rgba(90,70,47,'+rand()*.07+')';c.fillRect(k*192,j*192,192,192);
  c.strokeStyle='#786e62';c.lineWidth=1.2;c.strokeRect(k*192,j*192,192,192);
  c.strokeStyle='#d3cbbd';c.lineWidth=1;c.strokeRect(k*192+1,j*192+1,189,189)
 }
 noise(c,w,h,16)
});
terrazzo.wrapS=terrazzo.wrapT=T.RepeatWrapping;
const floorMat=mapped(terrazzo,{bumpMap:terrazzo,bumpScale:.00065,roughness:.564});floorMat.userData.len=1.73;
const roomX=x=>(p.position.x-x)/p.scale.x;
b(roomX((classroom.west+classroom.east)/2),-.031,2.31,
 (classroom.east-classroom.west-.16)/p.scale.x,.076,8.58,floorMat);
// Teacher's platform and wooden lectern
b(-7.118,.05975,2.37,1.28,.1055,4.6,trim);
b(-7.118,.122,2.37,1.28,.019,4.6,finish.boards);
b(-6.96,.595,2.30,.467,.948,1.05,trim);
beveled(p,-6.96,1.074,2.30,.607,.062,1.17,.011,wood,true);
for(let h of [.18,.86,1.1])b(-6.687,h,2.30,.096,.085,1.116,trim);
b(-6.706,.525,2.3,.057,.557,.892,wood);
 for(let i of [-1,1]){
  b(-6.667,.512,2.3+i*.43,.035,.578,.034,trim);
  b(-6.667,.512+.26*i,2.3,.035,.033,.839,trim)
 }
b(-6.95,1.126,2.15,.23,.042,.32,0x954031);
b(-6.96,1.142,2.155,.218,.035,.306,0xfff7d3);
b(-6.96,1.16,2.155,.226,.008,.319,0xa23d2d);
b(-6.98,1.186,2.69,.061,.161,.059,0xaa8063);
cyl(p,-6.98,1.22,2.69,.041,.037,.2,0xfcf4dd,10);
cyl(p,-6.98,1.309,2.69,.046,.046,.034,0x565047,10);
function slateBoard(front){
 let g=group(p,front?-7.706:roomX(classroom.west+.19),1.744,2.33,front?pi/2:-pi/2);
 box(g,0,0,0,4.18,1.50,.078,trim);
 box(g,0,0,.021,4.09,1.41,.054,0x233e39);
 const boardMaterial=front?chalkBoard(true):bulletinBoard();
 card(g,0,0,.052,4.05,1.371,boardMaterial);
 box(g,0,-.754,.06,4.18,.04,.159,wood);
 box(g,.91,-.705,.097,.16,.065,.083,0xa47642);
 for(let k=0;k<3;k++)box(g,.57+k*.09,-.719,.092,.059,.021,.016,k===1?0xf9d898:0xfffbee,.19*k);
 if(front){
 let clock=group(g,0,1.13,.026);clock.rotation.x=pi/2;
 cyl(clock,0,0,0,.223,.223,.081,0x513c30,40);cyl(clock,0,.044,0,.203,.203,.013,0xfff7e1,40);
 for(let j=0;j<12;j++)box(clock,.174*Math.sin(j*pi/6),.054,.174*Math.cos(j*pi/6),.011,.012,.034,0x242b2a,j*pi/6);
 rod(clock,0,.062,0,-.10,.062,-.059,.011,0x282019);
 rod(clock,0,.063,0,.147,.063,0,.008,0x282019);
 for(let a of [-1,1])label(g,a*1.12,1.123,.012,1.33,.285,a<0?'团 结  勤 奋':'求 实  创 新','#fff7e7','#af3423');
 }else label(g,0,1.116,.012,3.08,.284,'勤学善思    自强不息','#fff7e7','#af3423');
}
slateBoard(true);slateBoard(false);
let tv=group(p,-7.376,2.575,4.99,1.89);
box(tv,0,-.297,0,.81,.047,.642,iron);box(tv,0,0,0,.741,.569,.512,0x3d4140);
box(tv,-.039,0,.266,.557,.426,.037,0x151e23);
let tubeFace=paint(256,192,(c,w,h)=>{
 c.fillStyle='#111818';c.fillRect(0,0,w,h);
 let g=c.createRadialGradient(115,81,2,110,90,140);g.addColorStop(0,'#4b6169');g.addColorStop(1,'#162327');
 c.fillStyle=g;c.beginPath();c.moveTo(26,10);c.quadraticCurveTo(123,1,231,10);c.quadraticCurveTo(259,30,242,157);c.quadraticCurveTo(244,195,30,182);c.quadraticCurveTo(4,182,8,63);c.quadraticCurveTo(10,12,26,10);c.fill();
 c.fillStyle='#badbe922';c.fillRect(28,22,26,54);c.fillRect(58,20,23,54);noise(c,w,h,13)
});
card(tv,-.039,0,.287,.555,.422,mapped(tubeFace));
for(let i=0;i<12;i++)box(tv,.296,.136-i*.017,.26,.093,.007,.018,0x191f20);
for(let i=0;i<3;i++)box(tv,.264+i*.029,-.176,.268,.021,.025,.023,0x8e948a);
for(let k of [-.26,.26])rod(tv,k,-.3,-.229,k,.884,-.229,.021,iron);
let duty=paint(360,450,(c,w,h)=>{c.fillStyle='#fff8d8';c.fillRect(0,0,w,h);c.textAlign='center';for(let [t,Y,S,C] of [['2001 年  9 月',72,42,'#ab2f21'],['星期三',144,46,'#1d5346'],['今日值日',261,42,'#ab2f21'],['第 三 组',356,49,'#204d3e']]){c.fillStyle=C;c.font='bold '+S+'px serif';c.fillText(t,180,Y)}c.fillRect(20,190,320,3)});
card(p,-7.743,1.581,5.78,.526,.656,mapped(duty),pi/2);
const tube=new T.MeshBasicMaterial({color:0xfffbe8});
for(let x of [-5.80,-2.77,.29])for(let z of [-.23,2.33,4.89]){
 for(let s of [-.45,.45])b(x,3.258,z+s,.011,.516,.012,iron);
 b(x,3.008,z,.174,.08,1.307,0xc7c8bc);
 for(let s of [-.053,.053])rod(p,x+s,2.937,z-.625,x+s,2.937,z+.625,.025,tube,8);
}
const tops=finish.plywood,covers=[0xc49f66,0x7dabc5,0x8da46c,0xe2d7ba,0xb97452,0x729794];
// Shared atlas of printed exercise books. Faces are turned to the readers.
const text=paint(768,512,(c,w,h)=>{
 for(let i=0;i<6;i++){
  c.save();c.translate(i%3*256+128,~~(i/3)*256+128);c.rotate(-pi/2);
  c.fillStyle='#'+covers[i].toString(16);c.fillRect(-128,-128,256,256);
  c.fillStyle='#2537426b';c.fillRect(-122,-128,3,256);
  c.fillStyle='#eff0d0';c.fillRect(-75,-86,156,64);
  c.textAlign='center';c.fillStyle='#283238';c.font='bold 34px "KaiTi","STKaiti",serif';
  c.fillText(['作业本','数 学','语 文','练习簿','历 史','英 语'][i],4,-42);
  c.strokeStyle='#f6eaca';c.lineWidth=2;
  for(let j of [41,63,85]){c.beginPath();c.moveTo(-44,j);c.lineTo(54,j);c.stroke()}
  c.restore()
 }
 noise(c,w,h,13)
});
const coversMat=mapped(text),pages=paint(384,128,(c,w,h)=>{
 c.fillStyle='#efe4cb';c.fillRect(0,0,w,h);for(let k=0;k<h;k++){
  c.fillStyle='rgba(91,70,43,'+rand()*.16+')';c.fillRect(0,k,w,.8)}
});
const pageMat=mapped(pages);
const bookTop=covers.map((color,i)=>{
 const sheet=new T.PlaneGeometry(.212,.163),uv=sheet.attributes.uv;
 for(let j=0;j<uv.count;j++)uv.setXY(j,(i%3+.005+uv.getX(j)*.99)/3,(1-~~(i/3)+.005+uv.getY(j)*.99)/2);
 return sheet
});
for(let i=0;i<classroom.count;i++)for(let row of classroom.rows){
 const z=p.position.z-row;
 let X=(p.position.x-classroom.first+classroom.pitch*i)/p.scale.x,g=group(p,X,0,z,(rand()-.5)*.03),t=tops[~~(rand()*4)];
 shade(g,.175,.006,0,1.45,1.719);
 beveled(g,0,.752,0,.448,.046,1.224,.009,t,true);
 for(let side of [-1,1]){box(g,side*.221,.749,0,.009,.004,1.198,trim);
 for(let pos of [-.562,.562])cyl(g,side*.189,.775,pos,.004,.004,.002,0x655243,7)}box(g,-.189,.652,0,.036,.155,1.17,wood);
 box(g,0,.571,0,.4,.025,1.164,trim);
 for(let j of [-.567,0,.567]){
 box(g,0,.656,j,.406,.153,.026,wood);
 if(j!==0){for(let X of [-.164,.164])box(g,X,.304,j,.036,.60,.036,iron);box(g,0,.204,j,.345,.03,.03,iron);}
 }
 for(let s of [-1,1]){
 let zz=s*.30,q=group(g,.423+rand()*.046,0,zz,(rand()-.5)*.21);
 beveled(q,0,.427,0,.326,.033,.365,.009,t,true);
 for(let u of [-.13,.13])for(let v of [-.135,.135])
 box(q,u,u>0?.389:.21,v,.028,u>0?.761:.42,.028,iron);
 beveled(q,.145,.727,0,.038,.141,.357,.009,t);
 for(let side of [-1,1])rod(q,.159,.72,side*.136,.166,.72,side*.136,.007,finish.brass,6);
 box(q,.134,.184,0,.03,.029,.297,iron);
 if(rand()<.84){
 let book=group(g,rand()*.088-.035,.778,zz+(rand()-.5)*.183,(rand()-.5)*.39);
 shade(book,0,-.001,0,.396,.304);for(let k=0,n=1+~~(rand()*3);k<n;k++){let idx=~~(rand()*6),c=covers[idx],h=k*.028;
 let layer=group(book,0,h,0,.064*Math.sin(i+zz*5+k*4));
 box(layer,0,.011,0,.205,.024,.157,pageMat);box(layer,0,.024,0,.212,.004,.163,c);
 box(layer,0,.012,-.079,.211,.025,.006,c);
 mesh(layer,bookTop[idx],coversMat,0,.0267,0).rotation.x=-pi/2}
 if(rand()<.57){
  const pen=group(book,0,.005,.133,.15);
  rod(pen,-.079,0,0,.07,0,0,.006,0x23364a,7);
  rod(pen,-.079,0,0,-.065,0,0,.0066,finish.brass,7);
  rod(pen,.026,.007,0,.061,.007,0,.0019,finish.brass,6);
 }
 }
 if(rand()<.31)box(g,.046,.615,zz,.231,.054,.16,pageMat);
 }
}
seed0=k0;
}

