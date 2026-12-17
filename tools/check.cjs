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
  querySelector(id){throw Error('页面加载出错 '+id)},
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
assert.ok(env.window.campusMedia[37] && fs.readFileSync(path.join(root,'assets/37.webp')).toString('ascii',8,12)==='WEBP','缺少晴天云层贴图');
console.log('通过 · HTML 内置解包器、脚本语法、资源数量与晴天贴图');


// Run the actual collision and stepping code against the generated building meshes.
const suite=['walk','west','motion','practice'].map(name=>text('tools/'+name+'-test.js')).join('\n');
require('./geometry.cjs')(body,suite,{assert,window:env.window}).catch(error=>{
  console.error(error);process.exitCode=1
});
