// This compact room is a period interpretation; the unseen interior is inferred.
const officeHull={left:.86,right:5.05,front:-1.5,back:-16.09,doorN:-3.46,doorS:-2.30};
const frontOfficeBounds=[];
function frontOfficeCan(x,z){
 const q=officeHull;
 if(x<q.left-.23||x>q.right+.22||z<q.back-.22||z>q.front+.39)return null;
 if(z< -5.69&&x>3.25)return null;
 if(z< -5.14&&x>2.73)return false;
 if(z>q.front-.24||z<q.back+.24||x>q.right-.24)return false;
 if(x<q.left+.24)return z>q.doorN+.24&&z<q.doorS-.24;
 for(const [x0,z0,c,s,w,h] of frontOfficeBounds){
  let X=x-x0,Z=z-z0;
  if(Math.abs(X*c-Z*s)<w&&Math.abs(X*s+Z*c)<h)return false
 }
 return true
}
function buildFrontOffice(p){
 const initial=seed0;seed0=19920902;frontOfficeBounds.length=0;
 const q=group(p,0,.60,0),furn=joinery(),{plywood,walnut,glaze,brass,beveled,curtain,lime,mint}=furn;
 const b=(...a)=>box(q,...a),worn=0x4f766c,frame=0x42675f,bronze=0x8c7753,
       top=2.99,base=0x526966,cream=0xe6dfc9,casewood=0x8d5335;
 function bound(x,z,w,d,a=0,t=.207){
   frontOfficeBounds.push([x,z,Math.cos(a),Math.sin(a),w*.5+t,d*.5+t])
 }
 const glass=new T.MeshStandardMaterial({color:0xabc7c6,roughness:.25,opacity:.125,transparent:true,depthWrite:false,side:T.DoubleSide});
 glass.forceSinglePass=true;
 const stone=brick('#c5bfb2','#887e70',4,4,2.15,30);
 b(2.955,-.229,-3.45,4.19,.458,3.90,stone);
 b(1.915,-.30,-10.745,2.11,.60,10.69,stone);
 // Each wall is built around the actual openings. Local +z faces the hall or outdoors.
 function partition(x,z,a,lo,hi,openings,exterior=false){
  const w=group(q,x,0,z,a),wide=.137;
  function strip(l,r){
   if(r-l<.002)return;
   box(w,(l+r)/2,(top+1.0735)/2,0,r-l,top-1.0735,wide,lime);
   box(w,(l+r)/2,.58325,0,r-l,.9265,wide+.014,mint);
   box(w,(l+r)/2,1.06,0,r-l,.027,wide+.023,frame);
   box(w,(l+r)/2,-.165,0,r-l,.57,wide+.031,base);
   if(exterior)box(w,(l+r)/2,(top-.45)/2,.083,r-l,top+.45,.024,ivory);
  }
  let prev=lo;
  for(const [l,r,n] of openings){
   strip(prev,l);prev=r;
   const span=r-l,m=(r+l)*.5,sill=n?.936:0;
   box(w,m,2.805,0,span,.37,wide,lime);
   if(exterior)box(w,m,2.804,.083,span,.37,.024,ivory);
   if(n){
    box(w,m,.24,0,span,1.385,wide+.014,mint);
    box(w,m,.06,0,span,.12,wide+.031,base);
    if(exterior)box(w,m,.233,.083,span,1.366,.024,ivory);
    box(w,m,.922,.009,span+.109,.072,.261,0xbeb9a6);
   }
   const paintwork=exterior?0x7d9690:frame;
   for(let i=0;i<=(n||1);i++)box(w,l+span*i/(n||1),(2.62+sill)/2,0,n?.053:.083,2.62-sill,.15,paintwork);
   for(let y of n?[.973,2.23,2.612]:[2.23,2.612])box(w,m,y,0,span+.056,.063,.16,paintwork);
   if(n)for(let i=1;i<n;i+=2){
    box(w,l+span*i/n,1.478,0,.025,.169,.20,base);
    box(w,l+span*i/n,1.474,.103,.069,.021,.01,bronze);
   }
   card(w,m,n?1.786:2.422,0,span-.038,n?1.649:.316,glass).castShadow=false;
  }
  strip(prev,hi);
 }
 // A continuous face towards the entrance. Walk past the corner before turning east.
 // The old rear wall has been removed. Keep the doorway in the original side wall.
 partition(.86,0,-pi/2,-16.09,-1.50,[[-15.43,-12.70,4],[-11.12,-8.05,4],[-7.34,-5.74,2],[-3.46,-2.30,0]]);
 partition(0,-16.09,pi,-2.97,-.86,[[-2.59,-1.17,2]],true);
 partition(2.97,0,pi/2,5.40,16.09,[[5.91,7.54,2],[8.29,11.28,4],[12.56,15.44,4]],true);
 partition(0,-5.40,pi,-5.05,-2.97,[[-4.79,-3.31,2]],true);
 partition(5.05,0,pi/2,1.50,5.40,[]);
 partition(0,-1.50,0,.86,5.05,[]);
 const leaf=group(q,.94,.014,-2.36,0);
 box(leaf,.505,.591,0,1.01,1.18,.054,worn);
 for(const x of [.052,.956])box(leaf,x,1.65,0,.102,1.07,.054,worn);
 for(const y of [1.158,1.66,2.136])box(leaf,.505,y,0,1.011,y===1.66?.045:.097,.066,worn);
 box(leaf,.505,1.643,0,.042,.982,.055,worn);
 card(leaf,.505,1.631,0,.817,.98,glass).castShadow=false;
 box(leaf,.902,.98,0,.062,.162,.072,bronze);
 cyl(leaf,.902,.99,-.068,.043,.043,.109,brass,12).rotation.x=pi/2;
 bound(1.445,-2.36,1.01,.10);

 b(.55,2.34,-2.17,.49,.194,.042,walnut);
 label(q,.55,2.34,-2.145,.463,.17,'办公室','#31554f','#fff1d9');
 // A recessed timber surround leaves the picture area clear. The old
 // backing board was only 1.5 mm behind the mural seen through the gate.
 for(const s of [-1,1]){
  b(2.955+s*2.06,1.35,-1.39,.08,3.1,.085,walnut);
  b(2.955,1.35+s*1.5075,-1.39,4.04,.085,.085,walnut)
 }
 const muralMat=new T.MeshStandardMaterial({roughness:.88});muralMat.userData.mural=true;
 card(q,2.955,1.35,-1.346,4.04,2.93,muralMat);
 // Battens above the two desks.
 const light=new T.MeshBasicMaterial({color:0xfffce7});
 for(const [x,z,a] of [[2.96,-2.47,0],[2.96,-4.43,0],[1.93,-6.44,0],[1.93,-9.57,0],[1.93,-13.91,0]]){
  const h=group(q,x,2.787,z,a);
  box(h,0,.054,0,1.286,.078,.231,0xbcbcaf);
  for(const s of [-1,1]){
   box(h,.499*s,.12,0,.014,.122,.012,frame);
   rod(h,-.605,-.014,.057*s,.605,-.014,.057*s,.023,light,8)
  }
 }
 // Wall calendar follows the classroom's September 2001 setting. September 1 fell on Saturday.
 const september=paint(416,554,(c,W,J)=>{
  c.fillStyle='#f7f1da';c.fillRect(0,0,W,J);
  c.fillStyle='#99271b';c.fillRect(0,0,W,113);c.fillStyle='#ffefbe';c.textAlign='center';c.textBaseline='middle';
  c.font='bold 52px '+schoolType.song;c.fillText('2001 年 9 月',W/2,62);
  c.font='bold 30px '+schoolType.song;
  for(let i=0;i<7;i++){
   c.fillStyle=(i===0||i===6)?'#b72d1d':'#293b3b';
   c.fillText('日一二三四五六'[i],43+i*55,157);
   for(let r=0;r<6;r++){
    let day=r*7+i-5;
    if(day>0&&day<=30)c.fillText(day,43+i*55,219+r*56)
   }
  }
  c.strokeStyle='#97201a';c.beginPath();c.arc(208,329,24,0,tw);c.stroke();noise(c,W,J,9)
 });
 function calendar(x,y,z,a){
  const g=group(q,x,y,z,a);
  box(g,0,0,0,.466,.618,.023,0x866754);
  box(g,0,.317,0,.495,.027,.035,frame);
  card(g,0,0,.014,.451,.601,mapped(september))
 }
 calendar(2.34,1.799,-1.61,pi);
 const board=paint(900,355,(c,W,J)=>{
  c.fillStyle='#274a41';c.fillRect(0,0,W,J);
  c.fillStyle='#f9e6bd';c.font='bold 39px '+schoolType.kai;c.textAlign='center';c.fillText('本 周 安 排',W/2,57);
  c.strokeStyle='#b2b8a2';c.lineWidth=2;
  for(let i=0;i<6;i++)c.strokeRect(30+140*i,80,140,245);
  c.beginPath();c.moveTo(30,138);c.lineTo(870,138);c.stroke();
  c.font='29px '+schoolType.kai;
  ['星期一','星期二','星期三','星期四','星期五','星期六'].forEach((v,i)=>{
   c.fillStyle='#fff7d3';c.fillText(v,100+i*140,120);
   c.fillStyle='#dbe9db';c.fillText(['班 会','备 课','教 研','听 课','周 总 结',''][i],100+i*140,218)
  });
  furn.chalkDust(c,W,J);noise(c,W,J,15)
 });
 const wall=group(q,4.935,0,-3.45,-pi/2);
 box(wall,0,1.786,0,2.761,1.11,.068,casewood);
 card(wall,0,1.786,.04,2.66,1.031,mapped(board,{emissive:0x3f4438,emissiveMap:board}));
 box(wall,0,1.248,.07,2.76,.036,.127,walnut);
 const ruled=paint(320,436,(c,W,J)=>{
  c.fillStyle='#f6ebd5';c.fillRect(0,0,W,J);c.fillStyle='#565451';c.font='bold 32px '+schoolType.kai;c.textAlign='center';c.fillText('教 学 计 划',W/2,52);
  for(let i=0;i<13;i++){
   c.fillStyle='#688684';c.fillRect(29,83+i*26,262,1);
   c.fillStyle=i===5||i===7?'#ba5941':'#63574a';
   for(let j=0;j<7;j++)if(rand()>.26)c.fillRect(34+36*j,74+i*26,8+21*rand(),4)
  }
  noise(c,W,J,11)
 });
 const sheet=mapped(ruled),paper=0xede2cb;
 const covers=[0xbc7b4d,0x50776d,0x916347,0x646f7b,0xcdb886,0x64888f,0x9c4936];
 function stack(g,x,y,z,n){
  for(let i=0;i<n;i++){
   const layer=group(g,x,y+.027*i,z,.15*rand()-.075),c=covers[Math.floor(rand()*covers.length)];
   box(layer,0,.012,0,.215,.023,.288,paper);
   box(layer,0,.024,0,.219,.005,.294,c);
   box(layer,-.109,.012,0,.005,.026,.294,c)
  }
 }
 function officeDesk(x,z,angle,k){
  const g=group(q,x,0,z,angle),wood=plywood[k%3],dark=0x77462d;
  const c=Math.cos(angle),s=Math.sin(angle);
  bound(x,z,1.262,.661,angle);shade(g,0,.003,.02,1.86,1.4);
  beveled(g,0,.757,0,1.267,.054,.672,.012,wood);
  box(g,0,.715,0,1.257,.037,.653,dark);
  box(g,-.398,.39,0,.382,.617,.585,glaze);
  box(g,.171,.455,-.273,.771,.428,.034,glaze);
  box(g,.2,.611,0,.791,.153,.567,casewood);
  for(let v of [-.252,.252])box(g,.545,.353,v,.059,.714,.058,glaze);
  for(let u of [-.543,-.252])for(let v of [-.225,.225])box(g,u,.046,v,.067,.092,.076,walnut);
  for(const [u,y] of [[-.4,.599],[-.4,.404],[-.4,.209],[.179,.61]]){
   box(g,u,y,.296,u<0?.344:.635,u<0?.178:.147,.035,wood);
   box(g,u,y,.322,.113,.024,.028,bronze)
  }
  const h=group(g,.146,0,.596,k%2?.09:-.114);
  bound(x+.146*c+.596*s,z-.146*s+.596*c,.448,.446,angle);
  shade(h,0,.003,0,.752,.75);
  beveled(h,0,.442,0,.438,.042,.413,.009,wood);
  for(let u of [-.173,.173])for(let v of [-.171,.171])
   box(h,u,v<0?.218:.438,v,.032,v<0?.434:.879,.036,dark);
  box(h,0,.77,.181,.399,.155,.031,wood);
  box(h,0,.181,.172,.347,.029,.027,dark);
  // Small working objects on each desk: marked exercise books, lesson notes and fountain pens.
  stack(g,-.416,.785,-.029,3+k%3);
  const note=group(g,.018,.786,.042,.22-k*.077);
  box(note,0,.005,0,.224,.008,.305,paper);
  floor(note,0,.01,0,.21,.288,sheet);
  rod(note,.136,.012,.109,.174,.012,-.033,.007,0xa12c1f,7);
  rod(note,.136,.013,.11,.14,.013,.095,.008,bronze,6);
  const cup=group(g,.447,.787,-.177);
  cyl(cup,0,.06,0,.045,.04,.119,k%2?0x436363:0xb19b70,12);
  cyl(cup,0,.12,0,.039,.039,.003,0x433027,12);
  for(let j=0;j<5;j++)rod(cup,.021*Math.cos(j),.119,.022*Math.sin(j),.053*Math.cos(j),.157+rand()*.059,.047*Math.sin(j),.006,j%2?0xae4938:0x253c40);
  if(k===0){
   const mug=group(g,.387,.784,.082);
   cyl(mug,0,.061,0,.057,.05,.12,0xede8d5);
   cyl(mug,0,.121,0,.06,.06,.012,0x264563);
   cyl(mug,0,.128,0,.052,.052,.002,0x7f4a22);
   mesh(mug,new T.TorusGeometry(.032,.008,5,12),cream,.066,.065,.001)
  }else if(k===1){
   const flask=group(g,.247,.784,-.191);
   cyl(flask,0,.136,0,.071,.071,.276,0xa53221);
   cyl(flask,0,.292,0,.047,.071,.041,0xc84e33);
   cyl(flask,0,.337,0,.046,.046,.064,0xd0b97d);
   for(let h of [.019,.245])cyl(flask,0,h,0,.073,.073,.016,bronze);
   for(let h of [.097,.221])box(flask,.089,h,0,.063,.019,.024,0x70241f);
   box(flask,.116,.159,0,.021,.14,.026,0x70241f)
  }else stack(g,.356,.785,.092,1)
 }
 officeDesk(3.95,-2.08,pi,0);
 officeDesk(3.95,-4.79,0,1);
 function cabinet(x,z,a,count){
  const g=group(q,x,0,z,a),d=.415,w=count*.798;
  bound(x,z,w,d,a);
  box(g,0,1.041,-.19,w,2.08,.048,walnut);
  for(let i=0;i<=count;i++)box(g,-w/2+i*.798,1.04,0,.04,2.08,d,glaze);
  for(let y of [.078,.837,1.235,1.647,2.057])box(g,0,y,.005,w,.042,d,casewood);
  for(let i=0;i<count;i++){
   let u=.798*(i+.5)-w/2;
   for(const t of [-1,1]){
    box(g,u+.191*t,.457,.185,.371,.696,.045,casewood);
    box(g,u+.191*t,.457,.211,.287,.594,.019,glaze);
    box(g,u+.068*t,.546,.227,.035,.091,.038,bronze)
   }
   for(let j=0;j<3;j++){
    const y=.862+.407*j;
    let l=u-.367;
    const n=(i+j)%3===1?5:8;
    for(let k=0;k<n;k++){
     const w=.058+.024*rand(),h=.266+.068*rand(),c=(i+j)%3===0?0xb99668:covers[Math.floor(rand()*7)];
     box(g,l+w/2,y+h/2,.033,w-.004,h,.257,c);
     box(g,l+w/2,y+.165,.166,w-.017,.116,.007,0xe7daba);
     l+=w
    }
    if(n===5)box(g,u+.214,y+.048,.032,.219,.093,.268,paper)
   }
  }
 }
 cabinet(1.19,-4.44,pi/2,2);
 // Desk groupings along the daylight side, with an uninterrupted inner aisle.
 for(const [z,k] of [[-6.85,2],[-9.58,3],[-13.95,4]]){
   officeDesk(2.46,z,-pi/2,k);
 }
 cabinet(2.59,-11.94,-pi/2,1);
 calendar(2.854,1.722,-7.901,-pi/2);
 seed0=initial;
}

// The curved glazing and open cabinet follow the geometry visible in the Zhaiji lobby photographs.
// The furnishings are period approximations.
function buildWindowBay(p){
 const paving=hallStone();
 const saved=seed0,g=group(p,2.33,0,4.69),R=3.09;g.scale.set(1.50,1,1.12);
 const {walnut,glaze,shadow,brass,beveled}=joinery(),cream=0xe1d9c8,stone=0xbab7a6;
 const q=(a,r)=>group(g,r*Math.sin(a),0,r*Math.cos(a),a);
 function arcBand(r1,r2,y1,y2,m,a=0,b=pi/2,n=32){
  const geom=new T.BoxGeometry(1,1,1,n,1,1),v=geom.attributes.position;
  for(let i=0;i<v.count;i++){
   const f=v.getX(i)+.5,t=a+(b-a)*f,r=r1+(v.getZ(i)+.5)*(r2-r1);
   v.setXYZ(i,r*Math.sin(t),y1+(v.getY(i)+.5)*(y2-y1),r*Math.cos(t));
  }
  geom.computeVertexNormals();mesh(g,geom,m)
 }
 // Notch the sector against both rectangular landings. The outer arc
 // extends beyond the south edge of the entrance slab at the column.
 const outline=new T.Shape(),west=(2.37-2.33)/1.50;
 const south=(7.76-4.69)/1.12,corner=(3.62-2.33)/1.50;
 outline.moveTo(west,0);outline.lineTo(R,0);
 const cutAngle=Math.acos(corner/R);
 for(let i=1;i<=32;i++){
  const a=cutAngle*i/32;
  outline.lineTo(R*Math.cos(a),-R*Math.sin(a))
 }
 outline.lineTo(corner,-south);outline.lineTo(west,-south);outline.closePath();
 const deck=new T.ExtrudeGeometry(outline,{depth:portal.level,bevelEnabled:false});
 deck.rotateX(-pi/2);mesh(g,deck,paving);
 arcBand(.003,R+.066,3.525,3.813,0xeeeae0);
 // Open side of the bay joins the outdoor terrace.
 arcBand(2.91,R,.245,1.24,0xe4e1d8);
 arcBand(2.905,R+.02,.01,.245,stone);
 arcBand(2.85,R+.072,1.24,1.324,stone);
 arcBand(2.909,R,3.11,3.55,0xe7e6e0);
 const start=.12,stop=pi/2-.085,w=(stop-start)/7;
 for(let [a,b] of [[0,start],[stop,pi/2]])arcBand(2.897,R,1.321,3.112,0xe7e6e0,a,b,5);
 const lead=0x484e4c,al=0xadafa4;
 for(let i=0;i<=7;i++){
  let f=q(start+w*i,2.999);
  box(f,0,2.217,0,.067,1.808,.106,lead);
  box(f,0,2.217,-.056,.04,1.8,.013,al);
  box(f,0,2.217,.056,.045,1.8,.016,al);
  if(i===7)break;
  const bay=q(start+(i+.5)*w,2.993*Math.cos(.5*w)),span=2*2.997*Math.sin(.5*w);
  const pane=card(bay,0,2.218,0,span,1.772,groundGlaze);pane.castShadow=false;
  for(let y of [1.342,2.689,3.086]){
   box(bay,0,y,0,span,.052,.088,lead);
   for(let s of [-1,1])box(bay,0,y,.049*s,span,.031,.011,al)
  }
  if(i===2||i===5){
   box(bay,.104,2.06,-.058,.017,.19,.074,lead);
   box(bay,.104,2.06,-.107,.022,.254,.026,al)
  }
 }
 // Three shelves between radial dividers. The inner radius is 2.545 m.
 let a=.148,b=1.521,span=(b-a)/7;
 arcBand(2.886,2.91,portal.level,1.446,0x8d816c,a,b);
 arcBand(2.61,2.886,portal.level,.460,0x483829,a,b);
 for(let j=0;j<4;j++){
  const y=.474+j*.321;
  arcBand(j===3?2.516:2.545,2.907,y-.014,y+.016,cream,a,b);
  arcBand(j===3?2.514:2.54,j===3?2.52:2.55,y-.011,y-.002,stone,a,b)
 }
 for(let i=0;i<=7;i++){
  let h=q(a+span*i,2.718);
  box(h,0,.96,0,.027,.97,.36,cream)
 }
 const ink=[0x365766,0x884837,0x926928,0x345146,0x716449,0x3f4b6a,0xb58a65];
 for(let i=0;i<7;i++){
  const k=q(a+(i+.5)*span,2.721);
  for(let j=0;j<3;j++){
   const bottom=.49+.321*j;
   const code=(i+3*j)%7;
   if(code===1||code===3)continue;
   if(!code||code===5){
    for(let u=0;u<4;u++){
     let z=-.023+.01*Math.sin(i+u);
     box(k,-.042,bottom+.018+.036*u,z,.29,.035,.211,ink[(i+j+u)%7]);
     box(k,-.042,bottom+.018+.036*u,z-.108,.289,.027,.009,0xe8d8bb)
    }
   }else{
    for(let u=0;u<code+1;u++){
     const x=.185-.043*u,sz=.186+.061*(.5+.5*Math.sin(15*i+u*11+j)),z=.027+.024*Math.cos(3*u+i);
     box(k,x,bottom+sz/2,z,.04,sz,.182,ink[(i+3*u+j)%7]);
     box(k,x,bottom+.04,z-.093,.035,.019,.004,0xe5d5b2)
    }
   }
  }
 }
 const face=mapped(paint(320,225,(c,w,h)=>{
   c.fillStyle='#f7e6b4';c.fillRect(0,0,w,h);
   c.strokeStyle='#b68b3c';c.lineWidth=4;c.strokeRect(9,9,w-18,h-18);
   c.lineWidth=1;c.strokeRect(15,15,w-30,h-30);
   c.fillStyle='#a12c1d';c.textAlign='center';c.font='bold 41px '+schoolType.kai;c.fillText('奖　状',160,72);
   c.fillStyle='#79614c';for(let j=0;j<4;j++)c.fillRect(45+j%2*20,95+15*j,205-j%2*25,3);
   c.fillRect(160,179,101,3);c.strokeStyle='#c04739';c.lineWidth=2.4;c.beginPath();c.arc(235,174,20,0,tw);c.stroke()
 }),{roughness:.54});
 const leafGeo=new T.SphereGeometry(1,7,4);
 for(let i of [0,1,2,3,4,5,6]){
   let h=q(a+(i+.5)*span,2.706);
   if(i===0||i===3||i===6){
    cyl(h,0,1.544,0,.103,.075,.182,i===3?0xe7e1d5:0xa35542);
    cyl(h,0,1.627,0,.111,.11,.028,i===3?0xd8d1c0:0xbb7253);
    cyl(h,0,1.64,0,.098,.098,.011,0x4b3826);
    for(let j=0;j<19;j++){
     const t=j*2.39996,l=.058+.051*Math.sin(t*.2)**2;
     const k=group(h,0,1.622,0,t);
     const leaf=mesh(k,leafGeo,[0x475725,0x677f3d,0x334f2e][j%3],.01,1.08*l,.023+j*.005);
     leaf.scale.set(.039,.148,.019);
     leaf.rotation.x=.31+j*.061;
     leaf.rotation.y=.44*Math.sin(3*t)
    }
   }else{
    let k=group(h,0,1.602,0,pi);k.rotation.x=-.224;
    box(k,0,0,0,.367,.272,.028,i%2?glaze:brass);
    card(k,0,0,.015,.339,.241,face);
    box(h,0,1.466,.006,.364,.023,.149,shadow)
   }
 }
 // Desk and high-back wooden chair face the middle aisle.
 const desk=group(p,2.70,portal.level,5.34,-pi/2);desk.scale.x=1.20;
 beveled(desk,0,.768,0,1.56,.084,.72,.011,walnut);
 beveled(desk,0,.719,0,1.496,.038,.682,.007,glaze);
 box(desk,0,.424,.122,1.032,.519,.051,walnut);
 box(desk,0,.194,.157,1.091,.059,.04,glaze);
 for(let s of [-1,1]){
  beveled(desk,s*.534,.355,0,.092,.71,.569,.009,glaze);
  beveled(desk,s*.534,.031,0,.126,.062,.597,.014,shadow);
  beveled(desk,s*.53,.641,0,.25,.115,.608,.021,walnut)
 }
 box(desk,-.438,.822,-.032,.322,.021,.232,0x414e38);
 box(desk,-.438,.837,-.032,.307,.009,.222,0xeee5cf);
 rod(desk,-.555,.848,-.023,-.353,.848,-.038,.006,0x3e4b54,7);
 const chair=group(p,3.43,portal.level,5.35,-pi/2);
 for(let s of [-1,1]){
  for(let t of [-1,1])beveled(chair,s*.252,t>0?.329:.562,t*.238,.056,t>0?.658:1.124,.054,.009,walnut);
  beveled(chair,s*.249,.674,.008,.065,.052,.54,.012,glaze);
  box(chair,s*.249,.213,0,.032,.041,.47,walnut)
 }
 beveled(chair,0,.455,0,.578,.061,.568,.011,glaze);
 beveled(chair,0,.795,-.25,.31,.632,.047,.012,walnut);
 beveled(chair,0,.811,-.218,.252,.516,.027,.009,glaze);
 beveled(chair,0,1.098,-.233,.619,.069,.082,.018,walnut);
 for(let s of [-1,1])beveled(chair,s*.312,1.113,-.233,.151,.057,.062,.015,glaze).rotation.z=s*.21;
 shade(p,2.70,.392,5.34,1.36,2.42);
 shade(p,3.43,.393,5.35,1.01,1.08);
 seed0=saved
}

