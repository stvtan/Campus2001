const world=$('world'),body=document.body;
const poi=[
['校门',[-.6,1.68,29.4,0,5.6,6.2,72],'M2 21h20M4 21V9h16v12M2 9l10-6 10 6M9 21v-8h6v8M6.5 13v2m11-2v2'],
['教学楼',[-14,3.10,-69,10,9.2,-22,48],'M2 21h20M4 21V6h16v15M7 6V3h10v3M7 10h2m2 0h2m2 0h2M7 14h2m2 0h2m2 0h2M10 21v-4h4v4'],
['二楼走廊',[-13.06,5.51,2.34,-4.16,5.16,1.39,72],'M3 21V3h18v18M3 3l6 5h6l6-5M9 8v8l-6 5m12-13v8l6 5M9 16h6M3 12l6 1m6 0 6-1M6 6v12m12-12v12'],
['教室',[classroom.rear,5.51,.39,-12.22,5.22,-3.31,72],'M3 4h18v12H3zM2 17h20m-12 0-2 4m6-4 2 4M7 8h6m-6 4h3m4 2h4'],
['操场',[-48.92,5.14,-88,8,7,-31,58],'M8 5h8a7 7 0 0 1 0 14H8A7 7 0 0 1 8 5ZM8 8h8a4 4 0 0 1 0 8H8a4 4 0 0 1 0-8ZM12 8v8'],
['篮球场',[16.6,fieldRise+1.68,-74.8,29,fieldRise+4.8,-93,61],'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0ZM3 12h18M12 3v18M6 5.4c4.2 3.6 4.2 9.6 0 13.2M18 5.4c-4.2 3.6-4.2 9.6 0 13.2'],
['鸟瞰',[53,160,72,-4,0,-53,56],'m2 8 10-5 10 5-10 5zM2 12l10 5 10-5M2 16l10 5 10-5'],
['西楼',[-23.52,1.68,15.98,-34.45,1.96,20.92,40.25],'M2 20h20M4 17h4v-4h4V9h4V5h5M3 13V4h7M3 4l6 6'],
['阶梯教室',[mx,lecture.base+lecture.rows*lecture.rise+1.68,1.01,mx,1.69,9.6,74],'M3 19h5v-4h5v-4h5V7h3M3 5h10v5H3zM3 21h18']
];
poi[1][1]=[-.89,2.13,7.34,4.56,2.13,3.14,58.63];
const eastWingPose=[-14,3.10,-69,10,9.2,-22,48];
const fallback=Array(9).fill(window.campusMedia[35]);
let place=0,yaw=0,pitch=0,mode='walk',pos=new T.Vector3(),radius=138,fov=52,dirty=true,keys={},speedX=0,speedY=0,prevTime=0,lit=0,off=false,started=false,transition=0,hintTimer=0;
const hub=new T.Vector3(-4,0,-53),buttons=[];
const svg=d=>'<svg viewBox="0 0 24 24"><path d="'+d+'"/></svg>';
for(let i=0;i<poi.length;i++){let b=document.createElement('button');b.innerHTML=svg(poi[i][2])+poi[i][0];b.title=(i+1)+'　'+poi[i][0];b.onclick=()=>{
 if(i===6)$('help').close();
 if(i===2&&place===2&&subIndex===9){
  const f=seamFloor()<0?passageFloor:seamFloor();
  if(!f)jump(1,19);else jump(2,3,f)
 }else jump(i)
};
 $(i===6?'overviewSlot':'dock').append(b);buttons.push(b)
}
function msg(str,persistent=false){clearTimeout(hintTimer);$('helpText').textContent=str;$('helpText').style.opacity=1;
if(!persistent)hintTimer=setTimeout(()=>$('helpText').style.opacity=0,4300)}
function tip(i){
 if(i===4&&subIndex===3)return '主席台　·　从两侧台阶上台';
 if(i===4&&subIndex===4)return '从主席台看操场';
 if(i===4&&subIndex===5)return '国旗　·　点天气图标，看看风怎样变';
 if(i===4&&subIndex===6)return '内院台阶　·　从圆弧窗向西上操场';
 if(i===4&&subIndex===7)return '南弯道　·　向东下台阶，右转回内院';
 if(i===5)return [
  '篮球场与足球场同高 · 南边下台阶通教学楼',
  '两场之间的黑板报 · 从两端的开口平走到跑道',
  '沿黑板报往体育馆走',
  '从足球场平走到篮球场 · 穿过黑板报旁的缺口',
  '篮球场南边 · 向东下台阶，右前方是教学楼长阶',
  crossingOpen?'篮球场南侧 · 上长阶，直走到北折廊下方（出口推定）':'篮球场南侧 · 廊下出口暂封，可在「穿楼」处打开',
  '从台阶顶向里看 · 穿楼走向及内侧台阶推定',
  '从篮球场向南看 · 外廊随楼体转折',
  '从楼前向西上高台，右转通篮球场和后门',
  '后门 · 左手是传达室，门扇和小屋外观按影像推定',
  '北口 · 往右去篮球场，往左沿路走到后门'
 ][subIndex];
 if(i===7&&subIndex>=16)return ['前院看接缝　·　左侧桥接楼，右侧连廊','左手是桥接楼教室，直走到平台右转上楼','第一跑沿走廊上行，半层折返','回到二楼平台，左转沿过道到教室门','从教室看楼梯平台','沿内廊向前，左转下短阶进教室','六楼　·　从楼梯口看教室'][subIndex-16];
 if((i===1||i===2)&&subIndex===4)return '接缝平台　·　楼梯与外廊平行';
 if(i===7&&subIndex>=10)return ['实验楼转角　·　入口在楼内走廊两端','一楼内廊　·　走廊两端都能进门','四楼化学实验室','五楼微机室','六楼活动室','从一层室内看前院'][subIndex-10];

 if(i===7)return ['左边门洞上楼，右边门洞通向教室','上七级石阶，进左门沿南窗上楼','从楼梯平台向教室看','金仓路看西楼南墙','西院通往操场','向右进教室，向左找楼梯','沿窗边过道可回到楼梯口','靠左侧南窗上楼，在半层平台向右折返','从南往北看，靠窗扶手向左上方升高','转过平台，沿内侧这一段上二楼'][subIndex];
 if(i===6&&subIndex>0)return ['','上北下南 · 西梯在主楼内，阶梯教室向前院突出','北廊接教学楼，前院廊接主梯，中间留出院地','从操场看主楼西端 · 西梯与教室共用北墙线'][subIndex];
 if(i===6)return touch?'鸟瞰 · 拖动旋转，双指缩放':'鸟瞰 · 拖动旋转，滚轮缩放';
 if((i===1&&subIndex===18)||(i===2&&subIndex===19))return i===1?'一楼 · 通道直达内院，右手边暂定为卫生间':(passageFloor+1)+' 楼 · 通道正上方是办公室，右侧卫生间上下对齐';
 if(i===0&&subIndex===9)return '出校门往左看对街　·　音像店的位置按回忆推定';
 if(i===1&&subIndex===20)return '操场南侧内院　·　东西向两排两列，位置为推定';
 if(i===1&&subIndex===19)return '从办公室过道右转 · 往前上短阶，沿北排外廊到东梯';
 if(i===1&&subIndex>=15)return ['前院 · 教室两扇门，右侧台阶通往内院','教室东前门 · 靠讲台和内院通道','教室西后门 · 靠黑板报和西梯'][subIndex-15];
 if(i===1&&subIndex===12)return '前院四级台阶为估计 · 穿过一楼到内院';
 if(i===1&&subIndex===13)return '一楼教室 · 两扇门通向同一条外廊';
 if(i===1&&subIndex===14)return '一楼卫生间 · 暂定在通道右侧，靠主楼梯';
 if(i===1&&subIndex===9)return '侧阶上去，左转到对面教学楼，右转回门厅';
 if(i===1&&subIndex===10)return '过道通到对面楼，左边下台阶到内院';
 if(i===1&&subIndex===11)return '沿过道往门厅走，办公室在左手边';
 if(i===1)return ['彩绘墙左侧上两级，往前走一段再右转','沿台阶上楼，到平台后向右折返','过道右手边是办公室，直行通往后院','沿连廊一直走，尽头还有一处楼梯','从右侧起步，平台向左折返','从彩绘墙旁的开口往外走','上三级台阶进入门厅','一楼办公室','沿过道直走，办公室在右手边'][subIndex]||'一楼门厅';
 if(i===2&&subIndex===9)return '北排东梯 · '+(passageFloor+1)+' 楼 · '+(passageFloor===5?'直行下楼，到窗前向左折返':'直行上楼，到窗前向右折返');
 if(i===2&&passageFloor===5&&subIndex===3)return '六楼北排 · 沿外廊到尽头是东梯';
 if(i===2&&subIndex===5)return '顺着台阶向上，左手边是前院';
 if(i===0&&subIndex===7)return '前院花坛　·　抬头看树梢，向左沿花坛走到西楼';
 if(i===0&&subIndex===8)return '前院台阶　·　右侧通往主楼门厅';
 if(i===0&&subIndex===6)return touch?'前院仰望　·　点山景图标对比动画和原景':'前院仰望　·　按 V 对比动画和原景';
 if(i===0&&subIndex===5)return '主楼梯侧墙 · 斜窗随台阶升高';
 if(i===2&&subIndex===20)return '玻璃连廊 · 往东走，先右转再左转，到二楼会议室';
 if(i===2&&subIndex>=11)return subIndex===11?'前院外廊 · 教室门口':subIndex===12?'小办公室 · 正下方是一楼通道':subIndex<16?'中廊 · 办公室门口':'操场外廊 · 教室门口';
 if(i===2)return ['从西梯向东依次是教室、小办公室、卫生间','主楼梯通往各层外廊','三间办公室的门都开向中廊','沿操场外廊依次经过三间教室','西端折返楼梯','从斜窗看前院','沿中廊经过三间办公室，到尽头右转','前院外廊的单间卫生间','中廊尽头的男女卫生间','操场外廊尽头的折返楼梯','教室门朝向前院'][subIndex];
 if(i===8)return [
  '一楼阶梯音乐教室 · 沿中间过道向南下到讲台',
  '前院一楼 · 进门是阶梯音乐教室','一楼音乐教室 · 座席由南向北升高','钢琴靠南侧讲台 · 位置为推测',
  '前院玻璃廊 · 前行再左转，进二楼会议室',
  '二楼 · 从操场外廊穿过教学楼，直走到折角再右转',
  '北侧玻璃廊 · 前行到尽头右转，进二楼会议室',
  '一楼 · 沿柱廊直行，尽头右转到北门',
  '一楼北门 · 进门转向南，沿短阶上到后排',
  crossingOpen?'廊下出口为推定 · 直行穿楼到篮球场一侧':'对照中 · 保留台阶入口，暂封廊下出口',
  '南端回望 · 中间台阶向北逐排上升',
  '北廊二楼 · 直行过北门进入会议室',
  '从院内看北侧折廊 · 柱间可通行',
  '一楼阶梯音乐教室 · 二楼会议室',
  '二楼会议室 · 北折廊和前院廊都可进入，桌椅为示意'
 ][subIndex];
 if(i===3)return ['东侧前门和讲台 · 西侧后门和黑板报','西墙黑板报 · 右侧是北窗','北窗外是操场，南边两扇门通往前院外廊'][subIndex];
 if(hasLock())return '鼠标转向　·　Esc 返回菜单';
 return touch||body.classList.contains('touchUI')?'左手移动 · 右手转向 · 点右侧跳跃':'点击画面进入漫游　·　WASD 或方向键移动　·　空格跳跃'
}
function musicView(u,y,v,U,Y,V,f){
 let [x,z]=musicCoord(u,v),[X,Z]=musicCoord(U,V);
 return [x,y+.156,z,X,Y+.156,Z,f]
}
let subIndex=0;
function pitchPose(i,u,v,U,V){let [x,z]=pitchWorld(i,u,v),[X,Z]=pitchWorld(i,U,V);return [x,5.51,z,X,5.41,Z,78]}
function courtPose(v,look,F=69){
 const [x,z]=pitchWorld(1,northBay.u,v),[X,Z]=pitchWorld(1,northBay.u,-1.1);
 return [x,1.68+(lectureHeight(x,z,0)??fieldY(x,z)),z,X,look,Z,F]
}
const sideViews={
 0:[['门前',poi[0][1]],['前院',[8,1.68,18.5,-6.5,2.9,18.5,47]],['花架',[19.5,1.68,14.33,3.1,3.9,9.01,55]],['街口',[0,1.68,44.4,-1,10.9,6.2,56]],['浮雕',[3,1.68,36,8.8,2.3,22,54]],['楼梯外侧',[-13.44,1.68,6.16,-5.1,5.84,7.04,62]],['仰望',[-21,1.68,22,-8,13.8,0,72]],
    ['树梢',[-19,1.68,17.5,-20,4.4,12,62]],['树影',[-13.9,1.68,9.3,-9.5,1.45,6.7,72]]],
 1:[['门厅',[-.89,2.13,7.34,4.56,2.13,3.14,58.63]],['楼梯',[-2.775,frontSurface(0)+1.68,1.85,-3.481,2.86,4.58,73]],['办公室',[-.54,2.28,-1.38,1.21,2.01,-3.35,73]],['连廊',[-2.82,frontSurface(0)+1.68,2.336,-16.28,2.19,2.37,69]],['廊尽头',[-27.1,frontSurface(0)+1.68,2.4,-27.1,2.16,-6.12,82]],['外院',[4.88,2.13,1.89,6.24,1.78,-2.81,70]],['门前石阶',[0,1.68,17.62,.15,2.08,5.734,67]],['室内',[1.85,2.28,-3.35,1.9,1.85,-9.58,72]],['正面',[-.31,2.13,8.225,1.63,1.47,-1.38,51.04]],['侧阶',[-7.1404,1.68,-14.197,-.645,1.29,-9.526,47]],['过道',[-.57,2.28,-2.03,-.415,1.89,-10.41,67]],['回望',[-.98,2.28,-15.33,.21,1.83,-6.14,70]]],
 2:[['前院廊',poi[2][1]],['主楼梯',[-4.863,5.51,1.911,-3.681,5.72,4.98,81]],['办公室',[-2.04,5.51,-7.87,.19,5.38,-11.71,79]],['操场廊',[1.12,5.51,galleryZ,15,5.12,galleryZ,74]],['西端',[-27.1,5.51,-5.04,-22.54,5.91,-5.04,82]],['斜窗',[-4.32,3.895,6.45,-5.90,4.485,4.31,81]],['中廊',[-1.827,5.51,2.877,-1.368,5.23,-12.2,73]],['单卫',[washBay.door,5.51,2.90,washBay.door,5.32,-2.10,80]],['双卫',[-.506,5.51,-20.16,-3.11,5.44,-20.284,78]],['东楼梯',pitchPose(2,farRise.mid+.96,-4.81,farRise.mid+.96,2.1)],['教室门',[-15.6,5.51,2.44,-13.31,5.29,1.09,79]]],
 4:[['看台',poi[4][1]],['东侧外廊',eastWingPose],['球门视角',[-32.1,3.1,-70,9,7.57,-26,45]],['主席台',[-21.23,3.1,-87.23,-46.85,6.28,-88.04,41]],['台上',[-49.68,5.14,-86.51,-16,3.24,-88.1,61]],['国旗',[-34.9,3.10,-89.95,-42.85,10.77,-94.10,30]]],
 5:[['球场',poi[5][1]],['黑板报',[15.1,fieldRise+1.68,-73.02,8.2,fieldRise+1.33,-68.71,56]],
   ['长廊',[10.95,fieldRise+1.68,-55.2,9.07,fieldRise+1.53,-71.91,66]],
   ['南口',[-3.3,fieldRise+1.68,-54,22.5,fieldRise+1.37,-54,71]],
   ['下阶',[basketSteps.x-2.1,fieldRise+1.68,basketSteps.z,basketSteps.foot,.47,basketSteps.z,73]],['长阶',courtPose(-14.23,1.14,65)],
   ['台阶顶',courtPose(-5.08,2.43,78)],['对照',[21.4,fieldY(21.4,-36.48)+1.68,-36.48,27.8,4.96,-30.2,82]],
   ['回看',[basketSteps.foot+3.64,1.68,basketSteps.z,basketSteps.x,1.69,basketSteps.z,74]],
   ['后门',[11.44,fieldRise+1.68,-138,10.25,fieldRise+1.72,rearGate.z,59]],
   ['北口',[-3.3,fieldRise+1.68,-90,18,fieldRise+1.37,-90,71]]],
 7:[['前院',poi[7][1]],['台阶',[-32.51,1.68,27.87,-38.92,2.15,27.87,64]],['二楼',[-41.37,6.41,26.32,-39.86,6.18,23.48,74]],['南墙',[-42,1.68,41.2,-44,9.48,28.77,75]],['操场台阶',[-37.8,1.68,-14.4,-41.5,2.7,-26,58]],['门内',[-39.46,2.73,27.58,-40.01,2.51,23.41,76]],['教室',[-39.91,2.73,22.64,-43.66,2.38,17.13,74]],['楼梯',[-39.85,2.73,27.76,-44.68,3.11,27.76,77]],['南窗',[-44.5,1.68,35.77,-44.00,3.35,29,47]],['半层',[-46.82,4.57,27.04,-42.65,4.55,26.87,83]],['实验楼',labPose(8,26,8.77,5,0,9.4,65,0)],['内廊',labPose(.34,-4.8,6.11,-3.67,0,1.58,81)],['四楼化学',labPose(13.91,4.49,4.84,.431,3,1.256,67)],['五楼微机',labPose(13.91,4.49,4.84,.431,4,1.256,67)],['顶楼',labPose(13.91,4.49,4.84,.431,5,1.256,67)],['一楼',labPose(3.07,-2.28,10.21,4.15,0,1.42,75)],['接缝',[-17.71,1.68,28.27,-31.95,9.1,5.07,56]],['外廊',[-27.1,frontSurface(0)+1.68,2.4,-27.1,2.19,-4.76,86]],['上楼',[-27.46,frontSurface(0)+1.68,-5.04,-22.68,3.68,-5.04,79]],['平台',[-22.56,4.085,-6.76,-27.13,5.32,-6.76,77]],['教室',[-35.38,5.51,3.24,-27.04,5.04,-1.07,77]],['后门',[-36.81,6.41,-1.08,-37.76,6.1,1.14,78]],['六楼',[-27.10,20.315,-6.77,-27.22,20.12,-1.37,79]]],
 8:[['后排',poi[8][1]],['门口',musicView(0,1.52,10.76,0,1.77,3,62)],['音乐室',[mx,2.43,3.88,mx,1.73,9.78,79]],['钢琴',[mx+.46,1.83,7.71,mx+2.05,1.19,8.94,67]],['前院廊',[link2.bend,5.51,link2.z,link2.bend,5.32,link2.south,78]]]
};
function northPose(from,to,f,F=75){
 const y=lectureHeight(...from,f)??(f?frontSurface(1):0);
 return [from[0],y+1.68,from[1],to[0],y+1.51,to[1],F]
}
const crossPose=pitchWorld(1,northBay.u,10.3);
sideViews[8].push(
 ['楼内',northPose(pitchWorld(1,northBay.u,-4.64),northPath[1],1)],
 ['北折廊',northPose(pitchWorld(1,northBay.u,8.25),northPath[1],1)],
 ['廊下',northPose(pitchWorld(1,northBay.u,7.63),northPath[1],0)],
 ['北门',northPose(northPath[1],sidePoint(lecture.doorT,2.68),0)],
 ['穿楼',northPose(crossPose,pitchWorld(1,northBay.u,-8.21),0)],
 ['讲台',[mx-1.69,1.97,9.23,mx,1.51,1.6,80]],
 ['折角',northPose(northPath[1],sidePoint(lecture.doorT,2.68),1)],
 ['内院',[22.65,1.68,-5.47,34,4.57,-12.91,71]],
 ['前院',[20.37,1.71,15.26,mx,3.23,mz,52]],
 ['会议室',[mx-1.58,5.51,9.13,mx+.27,4.72,2.98,75]]
);
const sub=$('sub');
sideViews[1].push(['通道',[-10,1.68,14.6,-10,3.25,0,46]],['教室',[classroom.rear,frontSurface(0)+1.68,.39,-12.22,2.09,-3.31,72]],['卫生间',[washBay.door,frontSurface(0)+1.68,2.90,washBay.door,2.09,-2.10,80]]);
sideViews[2].push(['教室',[classroom.front,5.51,2.81,classroom.front,5.32,-2.51,80]],['小办公室',[smallOfficeDoor,5.51,2.93,smallOfficeDoor,5.37,-2.51,82]]);
for(let z of officeZ)sideViews[2].push(['办公室',[-1.998,5.51,z,1.5,5.38,z,76]]);
for(let [i,a] of eastDoors.entries())sideViews[2].push(['教室',pitchPose(i,a,-4.906,a,1.02)]);
sideViews[1].push(['前院',[-15.90,1.68,9.08,-15.90,3.46,1.12,72]],['前门',[classroom.front,frontSurface(0)+1.68,2.59,classroom.front,2.13,-1.73,74]],['后门',[classroom.rear,frontSurface(0)+1.68,2.59,classroom.rear,2.13,-1.73,74]]);
// Revisit the very same position on each gallery, without a free-camera jump.
function frontCheck(f){
 const y=frontSurface(f)+1.68;
 return [-12.67,y,2.52,-9.35,y-.08,.65,73]
}
sideViews[1].push(['逐层',frontCheck(0)],['北排',[.05,1.83,galleryZ,15,2.42,galleryZ,76]]);
sideViews[2].push(['逐层',frontCheck(1)],['玻璃廊',[-1.52,5.51,2.87,8.1,5.42,2.92,73]]);
sideViews[3]=[['看讲台',poi[3][1]],['黑板报',[-13.67,5.51,-1.51,classroom.west+.19,5.42,-3.27,71]],['北窗',[-16.8,5.51,-6.94,-17.8,2.42,-39,73]]];
sideViews[0].push(['音像店',[2.07,1.68,43.36,6.05,1.58,48.12,44]]);
sideViews[1].push(['乒乓台',[-14.87,1.68,-13.28,-21.14,.94,-18.58,58]]);
const {x:yardX,z:yardZ}=bendSteps;
sideViews[4].push(
 ['内院台阶',[-9.7,1.68,yardZ, yardX,1.78,yardZ,72]],
 ['南弯道',[yardX-1.78,fieldRise+1.68,yardZ, yardX+2.3,.57,yardZ,72]]
);
// Close aerial checks share the same orbit controls as the full-campus view.
function overhead(cx,cz,r,a,elevation){
 const span=r*Math.cos(elevation);
 return [cx+span*Math.sin(a),r*Math.sin(elevation),cz+span*Math.cos(a),cx,0,cz,56]
}
sideViews[6]=[['全校',poi[6][1]],['主楼俯视',overhead(-1,-4,79,0,pi/2)],
 ['两条连廊',overhead(23,-4.6,59,-.71,1.08)],['西梯外墙',overhead(-17,-7,54,pi-.27,.81)]];
function showCheck(level){jump(level===0?1:2,level===0?18:19,level||1)}
function wingChoice(k){return k===20?20:k<=12?k===11?0:k:k<16?2:3}
function eastFloorButtons(f){
 if(place!==2||subIndex!==9)return;
 buttons[2].lastChild.textContent=['一','二','三','四','五','六'][f]+'楼走廊';
 for(let n=0;n<=farRise.top;n++)sub.children[n].setAttribute('aria-current',String(n===f))
}
function select(i,k=0,level=1){
if(i===6||off){practice.equip(false);pauseInput()}
sub.replaceChildren();sub.hidden=!sideViews[i]||off;
if(!sub.hidden){
 const checking=(i===1&&k===18)||(i===2&&k===19);
 if(i===2&&k===9){
   for(let n=0;n<=farRise.top;n++){
    const b=document.createElement('button');b.textContent=(n+1)+'楼';b.setAttribute('aria-current',String(n===level));
    b.onclick=()=>jump(2,9,n);sub.append(b)
   }
   const current=()=>seamFloor()<0?passageFloor:seamFloor();
   for(const [txt,cb] of [['外廊',()=>current()?jump(2,3,current()):jump(1,19)],['平面图',()=>current()?showWing():showSiteRoute()]]){
    const b=document.createElement('button');b.textContent=txt;b.onclick=cb;sub.append(b)
   }
 }else if(checking){
   const now=i===1?0:level;
   for(let n=0;n<5;n++){
    const b=document.createElement('button');b.textContent=(n+1)+'楼';b.setAttribute('aria-current',String(n===now));
    b.onclick=()=>showCheck(n);sub.append(b)
   }
   for(const [txt,callback] of [[now?'办公室':'通道',()=>jump(i,12,level)],['卫生间',()=>jump(i,now?7:14,level)],['前院',()=>jump(1,12)]]){
    const b=document.createElement('button');b.textContent=txt;b.onclick=callback;sub.append(b)
   }
 }else{
 const ids=i===0?[0,9,6,7,8,1,2,3,4,5]:i===4?[0,6,7,1,2,3,4,5]:
   i===5?([4,5,6,7,8].includes(k)?[0,3,10,9,4,8,5,6,7]:[0,3,10,9,1,2,4,5]):
   i===8?([4,5,6,11,14].includes(k)?[0,14,4,5,6,11,7,8,9]:k===9?[0,14,5,7,8,9]:[1,2,12,13].includes(k)?[0,2,1,12,13,14,7,8]:[0,10,3,1,14,5,7,8,9]):i===2&&level===5?[3,9]: i===7?(k>=16?[0,16,17,18,19,20,21,22,10]:k>=10?[0,10,11,15,12,13,14,16]:[0,1,5,6,7,9,2,8,3,4,10,16]):i===1?(k===20?[0,10,20,9,12,19]:k===19?[0,10,19,11,2,20]:k>=12?[15,13,12,18,14,16,17,0]:k>=9||k===2||k===7?[0,2,7,10,20,19,9,11,1,12]:[0,6,8,2,20,9,5,1,3,4,12]):i===2?[0,12,7,6,2,...(level===1?[20]:[]),8,3,9]:sideViews[i].slice(0,6).map((_,j)=>j);
 ids.forEach(j=>{const b=document.createElement('button');b.textContent=sideViews[i][j][0];b.setAttribute('aria-current',String(j===(i===2?wingChoice(k):k)));b.onclick=()=>jump(i,j,i===2&&j!==20?chosenLevel():1);sub.append(b)})
 if(i===1&&k===19){
   const b=document.createElement('button');b.textContent='东梯';b.onclick=()=>jump(2,9,0);sub.append(b)
 }
 if(i===5||i===4||i===1&&(k===19||k===20)){
   const b=document.createElement('button');b.textContent='路线图';b.onclick=showSiteRoute;sub.append(b)
 }
 if(i===8&&k===9){
   const b=document.createElement('button');
   b.textContent=crossingOpen?'封出口对照':'打开出口';
   b.setAttribute('aria-pressed',String(crossingOpen));
   b.onclick=()=>{setPassage(!crossingOpen);select(8,9);draw()};
   sub.append(b)
 }
 if(i===2){const b=document.createElement('button');b.textContent='平面图';b.onclick=showWing;sub.append(b)}
 if(i===2&&k===12||i===2&&k===7){
  const b=document.createElement('button');b.textContent='逐层';b.onclick=()=>showCheck(level);sub.replaceChild(b,sub.children[3])
 }
 }
}
body.classList.toggle('gateView',i===0);body.classList.toggle('eastView',i===2&&k===9);body.classList.toggle('sportsView',i===5||i===4);body.classList.toggle('lectureView',i===8);body.classList.toggle('glassLevel',i===2&&k!==19&&level===1);body.classList.toggle('frontView',i===1||k===19&&i===2);body.classList.toggle('mainGallery',i===2&&k!==19);body.classList.toggle('westView',i===7&&k<10);body.classList.toggle('labView',i===7&&k>=10);body.classList.toggle('jointView',i===7&&k>=16);body.classList.toggle('withsub',!sub.hidden);westStorey=0;westPair=0;passageFloor=i===2||i===3?1:0;stairRun=null;
place=i;subIndex=k;clearMove();for(let j=0;j<poi.length;j++)buttons[j].setAttribute('aria-current',i===j?'true':'false');
if(off){$('still').src=fallback[i];msg('需启用 WebGL 才能漫游，当前仅显示入口预览',true);return}
let [x,y,z,X,Y,Z,F]=sideViews[i]?.[k][1]||poi[i][1];
if(((i===1&&k===18)||(i===2&&k===19))&&innerWidth/innerHeight<1.14){x=-12.67;z=2.52;X=-9.35;Z=.65;F=81}
if(i===1&&k===20&&innerWidth<innerHeight)F=77;
if(i===1&&k===12&&innerWidth/innerHeight<1.14){x=-9.93;z=14.35;X=-9.54;Y=4.28;Z=1.16;F=63}
if(i===1&&k===15&&innerWidth/innerHeight<1.4){
  x=-9.52;z=11.02;X=-14.54;Z=1.18;Y=3.68;F=innerWidth/innerHeight<.68?80:68;
}
const wasOverhead=mode==='air';
mode=i===6?'air':i===2||i===3?'hall':'walk';body.classList.toggle('orbit',mode==='air');
if(wasOverhead!==(mode==='air'))resizeModel();
if(i===5&&k===7&&innerWidth<innerHeight){Y=6.89;F=85}
if(i===5&&k===9&&innerWidth<innerHeight){x=X=10.35;z=-131.6;F=65}
if(i===8&&[4,5,6,11,14].includes(k)){mode='hall';passageFloor=1}
if(i===7&&k===19){mode='climb';stairRun=routes9[1];stairBase=0;passageFloor=0}
if(i===7&&k===20){mode='hall';passageFloor=1}
if(i===7&&k===21){mode='wdeck';westStorey=1}
if(i===7&&k===22){mode='upper';passageFloor=5}
if(i===7&&k===9){mode='wstair';westPair=0}
if(i===7&&k>=12&&k<=14){mode='wdeck';westStorey=k-9}
if(i===7&&k===2){mode='wdeck';westStorey=1}
if(i===2&&k===5){mode='climb';stairRun=routes9[0];stairBase=0;passageFloor=0}
if(i===2&&level>1&&k!==5){mode='upper';passageFloor=level;y+=H*(level-1);Y+=H*(level-1)}
if(i===2&&k===9){
 const u=farRise.mid+(level===farRise.top?-.96:.96);
 [x,z]=pitchWorld(2,u,-4.81);[X,Z]=pitchWorld(2,u,2.1);
 y=eastFloor(level)+1.68;Y=y+(level===farRise.top?-1.15:.06);F=81;
 passageFloor=level;
 if(!level)mode='walk'
}
buttons[2].lastChild.textContent=i===2&&k===9?['一','二','三','四','五','六'][level]+'楼走廊':'二楼走廊';
pos.set(x,y,z);if(mode==='climb')routeStep();yaw=Math.atan2(X-x,z-Z);pitch=Math.atan2(Y-y,Math.hypot(X-x,Z-z));fov=F;
if(mode==='air'){hub.set(X,Y,Z);radius=pos.distanceTo(hub);yaw=Math.atan2(x-hub.x,z-hub.z);pitch=Math.asin(clamp(y/radius,-1,1))}
dirty=true;msg(tip(i))
}
function jump(i,k=0,level=1){
if(!started)return;
if(off){select(i);return}
clearMove();if(i===6)pauseInput();clearTimeout(transition);$('veil').style.opacity=.88;
transition=setTimeout(()=>{select(i,k,level);draw();requestAnimationFrame(()=>$('veil').style.opacity=0)},139)
}
// Spend available walking clearance on far depth precision. Keep even the
// corner of the near plane inside the body on wide and portrait displays.
function walkingNear(vertical,aspect){
 const tangent=Math.tan(vertical*pi/360);
 return clamp(.215/Math.sqrt(1+tangent*tangent*(1+aspect*aspect)),.085,.18)
}
function draw(photo=false){if(off||!started)return;
let a=camera.aspect;
if(mode==='air'){
let r=radius*clamp(.83/a,1,1.60);camera.position.set(hub.x+r*Math.sin(yaw)*Math.cos(pitch),r*Math.sin(pitch),hub.z+r*Math.cos(yaw)*Math.cos(pitch));camera.lookAt(hub);camera.fov=clamp(57+(1-a)*17,55,74);scene.fog.density=lit===2?.0023:.00136;
}else{
placeWalkingCamera();
camera.fov=clamp(2*Math.atan(Math.tan(fov*pi/360)*(place===7&&subIndex===16?Math.pow(1.372/Math.min(1.49,a),.62):place===7&&subIndex===17?Math.pow(Math.max(1,1.51/a),.43):place===4&&subIndex===3?Math.pow(Math.max(1,1.38/a),.73):place===7&&subIndex===10?Math.pow(Math.max(1,.84/a),.49):place===7&&(subIndex===7||subIndex===9)?Math.pow(Math.max(1,1.31/a),.46):place===7&&subIndex===8?Math.pow(Math.max(1,1.05/a),.83):place===7&&subIndex===0?Math.pow(1.52/Math.min(1.89,a),a<1?.85:.63):place===1&&subIndex===9?Math.pow(Math.max(1,1.919/a),.74):place===1&&subIndex===0?Math.pow(Math.max(1,1.765/a),a<1?.65:1):Math.pow(Math.max(1,1.13/a),.61)))*180/pi,23,102);
scene.fog.density=[.0045,.0054,.0079][lit];
}
const equipped=practice.active&&!photo;
if(mode!=='air'){
 const scale=Math.tan(game.camera.fov*pi/360)/Math.tan(jimao.settings.fov*pi/360);
 camera.fov=2*Math.atan(Math.tan(camera.fov*pi/360)*scale)*180/pi
}
if(equipped)practice.frame();
if(dirty&&!photo)resetFlagView();
camera.near=mode==="air"?1.45:walkingNear(camera.fov,a);camera.updateProjectionMatrix();sky.position.copy(camera.position);renderer.render(scene,camera);
if(equipped)practice.render();
dirty=false;
}
function zoom(f){if(mode==='air')radius=clamp(radius*f,36,267);else fov=clamp(fov*f,24,88);dirty=true}

