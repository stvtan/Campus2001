// Local regression checks for a trusted checkout. This test never creates a WebGL context.
const fs = require('node:fs'), path = require('node:path'), vm = require('node:vm');
const assert = require('node:assert/strict');
const root = path.resolve(__dirname,'..');
const text = name => fs.readFileSync(path.join(root,name),'utf8');
const html = text('dist/Campus2001.html');
const bank = html.split('type="application/x-campus">')[1].split('</script>')[0];
const loader = html.split('</script>\n<script>').at(-1).split('</script>')[0];
const blobs=[];
let body,click;
const start={addEventListener(type,fn,opts){
  assert.equal(type,'click');assert.equal(opts.once,true);click=fn
}};
const entry={startVisit:start,showGuide:{},loading:{classList:{add(name){assert.equal(name,'preparing')}}}};
const dom = {
  getElementById(id) { if(entry[id])return entry[id];assert.equal(id,'campusPack'); return {textContent:bank,remove(){}} },
  querySelectorAll(){return []},
  querySelector(id){throw Error('页面加载出错 '+id)},
  createElement(name){assert.equal(name,'script');return {remove(){}}},
  body:{appendChild(t){body=t.textContent}}
};
let launches=0;
const env={document:dom,window:{},TextDecoder,Blob,console,
           requestAnimationFrame:fn=>fn(),startCampus(){launches++},
           URL:{createObjectURL(b){blobs.push(b);return 'asset-'+blobs.length}}};
vm.runInNewContext(loader,env,{timeout:15000});
assert.ok(!body&&!env.window.campusMedia&&!launches,'点击前不应解包或启动场景');
assert.ok(html.includes('2002届StevenTan')&&html.includes('开始漫游')&&html.includes('操作说明'));
assert.ok(html.includes('data:image/avif;base64,'+fs.readFileSync(path.join(root,'src/gate.avif')).toString('base64')));
click();
assert.equal(launches,1);
console.log('通过 · 开始页、内嵌封面及点击后启动');
const expected = text('src/order.txt').split(/\r?\n/).filter(x=>x&&!x.startsWith('#')).map(f=>text('src/'+f.trim())).join('');
assert.ok(body===expected,'页面自带解包器未能还原 JS');
new vm.Script(body);
assert.equal(env.window.campusMedia.length,fs.readdirSync(path.join(root,'assets')).filter(f=>/\.(jpg|webp|png|bin)$/.test(f)).length);
assert.ok(env.window.campusMedia[37] && fs.readFileSync(path.join(root,'assets/37.webp')).toString('ascii',8,12)==='WEBP','缺少晴天云层贴图');
const occlusion=Buffer.from(env.window.campusMedia[38]);
const side=occlusion.readUInt16LE(),count=occlusion.readUInt16LE(2);
assert.ok(side>0&&count>0&&occlusion.length===4+16*count+side*side,'前院接触阴影图尺寸异常');
for(let i=0;i<count;i++){
 const base=4+16*i;
 const [x,y,w,h]=[8,10,12,14].map(offset=>occlusion.readUInt16LE(base+offset));
 assert.ok(x>0&&y>0&&w>1&&h>1&&x+w<=side&&y+h<=side,'前院接触阴影图块越界');
}
const packed=fs.readFileSync(path.join(root,'assets/38.bin'));
assert.ok(require('node:zlib').inflateRawSync(packed.subarray(4)).equals(occlusion),'接触阴影解包不一致');
console.log('通过 · HTML 内置解包器、脚本语法、资源数量、晴天贴图与前院接触阴影图块',count);


// Run the actual collision and stepping code against the generated building meshes.
// Keep the asynchronous practice test last so the VM returns its promise.
const suite=['walk','surface','west','motion','street','wind','practice'].map(name=>text('tools/'+name+'-test.js')).join('\n');
require('./geometry.cjs')(body,suite,{assert,window:env.window}).catch(error=>{
  console.error(error);process.exitCode=1
});
