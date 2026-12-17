// Local regression checks for a trusted checkout. This test never creates a WebGL context.
const fs = require('node:fs'), path = require('node:path'), vm = require('node:vm');
const assert = require('node:assert/strict');
const root = path.resolve(__dirname,'..');
const text = name => fs.readFileSync(path.join(root,name),'utf8');
const html = text('dist/Campus2001.html');
const bank = html.split('type="application/x-campus">')[1].split('</script>')[0];
const loader = html.split('</script>\n<script>').at(-1).split('</script>')[0];
const blobs=[];
let body;
const dom = {
  getElementById(id) { assert.equal(id,'campusPack'); return {textContent:bank,remove(){}} },
  querySelectorAll(){return []},
  createElement(name){assert.equal(name,'script');return {remove(){}}},
  body:{appendChild(t){body=t.textContent}}
};
const env={document:dom,window:{},TextDecoder,Blob,console,
           URL:{createObjectURL(b){blobs.push(b);return 'asset-'+blobs.length}}};
vm.runInNewContext(loader,env,{timeout:15000});
const expected = text('src/order.txt').split(/\r?\n/).filter(x=>x&&!x.startsWith('#')).map(f=>text('src/'+f.trim())).join('');
assert.ok(body===expected,'页面自带解包器未能还原 JS');
new vm.Script(body);
assert.equal(env.window.campusMedia.length,fs.readdirSync(path.join(root,'assets')).filter(f=>/\.(jpg|webp|png|bin)$/.test(f)).length);
console.log('通过 · HTML 内置解包器、脚本语法、资源数量');

// Exercise the same room predicates and camera heights used by the viewer.
function section(a,b) {
  const i=body.indexOf(a), j=body.indexOf(b,i+1);
  assert.ok(i>=0 && j>i,'需更新测试定位 '+a);
  return body.slice(i,j);
}
const code=[
  section('const H=3.68','function curved('),
  section('const officeZ=','function officeRoom('),
  section('function frontSurface(','function buildTowerStairs('),
  section('function frontCheck(','sideViews[1].push'),
  section('function entryHeight(','function routeRoom('),
  'const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));',
  '({nearRooms,frontCheck,entryHeight,classDoor,washBay,smallOfficeDoor})'
].join('\n');
const m=vm.runInNewContext(code,{timeout:2000});
assert.equal(m.classDoor.length,2);
assert.ok(m.classDoor[1]-m.classDoor[0]>8);
for(let f=0;f<=4;f++){
  for(const x of [...m.classDoor,m.washBay.door,...(f?[m.smallOfficeDoor]:[])]){
    for(let j=0;j<13;j++) assert.ok(m.nearRooms(x,1.5-j/10,f),'门口被挡 '+[f,x,j]);
  }
  for(let j=0;j<=90;j++) assert.ok(m.nearRooms(-22.7+j/10,0.38,f),'教室被隔断');
  assert.equal(m.nearRooms(-10,1.16,f),f===0);
  const pose=m.frontCheck(f);
  assert.equal(pose[0],m.frontCheck(0)[0]);
  assert.equal(pose[2],m.frontCheck(0)[2]);
  assert.ok(Math.abs(pose[1]-(f?1.83+3.68*f:2.28))<1e-6);
}
for(let j=0;j<60;j++)assert.ok(m.nearRooms(-10,1.5-j/10,0));
assert.ok(m.entryHeight(-10,4.8)<m.entryHeight(-10,3));
assert.ok(m.entryHeight(-10,-5.2)<m.entryHeight(-10,0));
console.log('通过 · 教室双门及连通性、首层通道及台阶高差、楼上办公室门、五层卫生间入口和逐层视点');
