// A one-time index of the original, immutable V24 lightmap. No scene data
// from the working tree is used to decide where a V24 surface was packed.
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const geometry=require('./geometry.cjs');
const root=path.resolve(__dirname,'..');
const read=file=>fs.readFileSync(path.join(root,file),'utf8');
const html=read('original/Campus2001-v24-Lite.html');
const loader=html.split('</script>\n<script>').at(-1).split('</script>')[0];
const bank=html.split('type="application/x-campus">')[1].split('</script>')[0];
const data=vm.runInNewContext(loader.slice(loader.indexOf('function unpack'),loader.indexOf('function inflate'))+
 'unpack(bank,'+loader.match(/bank.textContent,(\d+)/)[1]+')',{bank});
const offset=JSON.parse(loader.match(/of (\[\[.*?\]\])/)[1]).reduce((sum,[,n])=>sum+n,0);
const source=require('node:zlib').inflateRawSync(data.subarray(offset)).toString('utf8');
const faces=geometry(source,`
 buildGate(new T.Texture());buildGrounds();buildGym();buildNeighborhood();flora();raiseField();
 unwrapDaylight();window.bounceList
`,{window:{campusMedia:[],collectDaylight(){}}});
const light=read('src/engine/lightmap.js');
const key=vm.runInNewContext(light.slice(light.indexOf('function surfaceKey'),light.indexOf('function originalSlots'))+'surfaceKey');
const bytes=Buffer.alloc(faces.length/19*8);
let x=2,y=2,inc=0;
for(let i=0,j=0;i<faces.length;i+=19,j+=8){
 const w=faces[i+2],h=faces[i+3];
 if(x+w+1>4096){x=2;y+=inc;inc=0}
 if(x!==faces[i]||y!==faces[i+1]||w>=2048||h>=2048)throw Error('unexpected atlas layout');
 const id=key(faces.subarray(i+4,i+19));
 bytes.writeUInt32LE(id>>>0,j);
 bytes.writeUInt32LE((Math.floor(id/4294967296)<<22|w<<11|h)>>>0,j+4);
 x+=w+2;inc=Math.max(inc,h+2)
}
const file=path.join(root,'assets/36.bin');
if(fs.existsSync(file))require('node:assert/strict').deepEqual(fs.readFileSync(file),bytes);
else fs.writeFileSync(file,bytes,{flag:'wx'});
console.log('V24 光照索引',faces.length/19,'个表面');
