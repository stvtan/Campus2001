const baseStep=2.5,endStep=5.8;
// Leave the narrow garden passage open between the office and the east stair.
const eastLocal=x=>10.9+(x-10.9)/.525;
function stairs(){
let p=group(scene),wall=0xd5d4c2,trim=0x678d82,step=0xb6b4aa;
p.position.x=10.9*(1-.525);p.scale.x=.525;
function panel(a,b,t,y,h,m){curved(p,a,b,y,h,t,t+.085,m)}
panel(5.06,10.93,8.01,3.74,7.29,wall);panel(5.07,10.91,7.97,2.62,1.16,trim);
for(let st=0;st<2;st++){
let y=st*H;
let l=st?5.1:8.06,r=st?7.94:10.91;
panel(l,r,2.34,y+1.85,3.62,wall);panel(l,r,2.3,y+.72,1.2,trim);
panel(5.08,10.92,2.34,y+3.16,.91,wall);
let x=st?6.51:9.47;
let G=group(p,x,y,arc(x)+2.28,pi);
box(G,0,1.84,0,1.47,.74,.096,0x355252);
label(G,0,1.84,.061,1.39,.66,st?'二 楼':'一 楼','#30574f','#fff7d5');
let q=group(p,st?9.46:6.54,y,arc(st?9.46:6.54)+2.225,pi);
label(q,0,3.1,.014,1.62,.42,st?'↓  下 楼':'↑  上 楼','#275856','#fff7d5');
}
curved(p,7.94,8.06,3.56,7.14,2.34,5.75,wall);
curved(p,5.05,10.96,1.87,.24,endStep,8.02,step);
for(let j=0;j<2;j++){
let l=j?8.06:5.1,r=j?10.89:7.94;
for(let i=0;i<11;i++){
let y=.15+(j?21-i:i+1)*H/22,t=baseStep+i*.3;
curved(p,l,r,y-.115,.23,t,t+.306,step);curved(p,l,r,y+.003,.015,t+(j?.26:0),t+(j?.3:.041),0x7b7566)}
for(let x of [l+.14,r-.14]){
for(let i=0;i<=11;i+=1){let y=.15+(j?22-i:i)*H/22;
let z=arc(x)+baseStep+i*.3;
if(i%2===0)rod(p,x,y,z,x,y+.916,z,.022,0x41645e);
if(i<11)rod(p,x,y+.915,z,x,y+.915+(j?-1:1)*H/22,z+.301,.039,0x794733,10)}
}
}
let G=group(p,8,3.8,arc(8)+7.92,pi);
box(G,0,0,0,3.85,1.19,.087,0x7a674a);label(G,0,0,.058,3.75,1.1,'团结　勤奋　求实　创新','#f1e7cd','#9a3423');
box(G,0,2.78,1,1.44,.088,.22,new T.MeshBasicMaterial({color:0xfffae2}))
}
function inEastLocal(x,z){let d=z-arc(x);
return x>5.28&&x<10.72&&d>2.22&&d<7.78&&(d>6.001||x<7.71||x>8.29)}
function inStair(x,z){x=eastLocal(x);
let d=z-arc(x);if(x>4.9&&x<11.1&&d>2.01&&d<8.7){
if(d<=2.22&&mode==='stair')return true;
if(d<=2.22&&mode!=='stair')return (mode==='walk'?x>5.46&&x<7.58:x>8.42&&x<10.54);
if(!inEastLocal(x,z))return false;
return mode==='stair'||(mode==='walk'?x<7.58:x>8.42)&&d<2.8}
if(mode==='stair')return d<=2.03;
return null}
function stepUpdate(){
if(routeStep())return;
westStep();if(mode==="wstair"||mode==="wdeck")return;
let x=eastLocal(pos.x),d=pos.z-arc(x);
if(inEastLocal(x,pos.z))mode='stair';
if(mode==='stair'&&d<=2.22){mode=x<8?'walk':'hall';if(mode==='hall'){msg('二楼 · 经办公室可到中间走廊');place=2;buttons.forEach((b,i)=>b.setAttribute('aria-current',i===2?'true':'false'))}else{msg('一楼 · 操场');place=1;buttons.forEach((b,i)=>b.setAttribute('aria-current',i===1?'true':'false'))}}
if(mode==='stair'){
let q=clamp((d-baseStep)/(endStep-baseStep),0,1);pos.y=1.83+(x<8?q:2-q)*H/2
}else if(mode==='hall')pos.y=frontSurface(1)+1.68+platformHeight(pos.x,pos.z)
}


