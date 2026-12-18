// Bake sidecar. Retain standalone loader compatibility using raw DEFLATE.
const fs=require('node:fs'),zlib=require('node:zlib');
const charts=JSON.parse(fs.readFileSync('charts.json'));
const shade=fs.readFileSync('shade.raw');
const side=Math.sqrt(shade.length), pixels=Buffer.alloc(shade.length), active=[];
if(!Number.isInteger(side)||side<1||side>4096||!charts.length||charts.length>65535)throw Error('Invalid atlas header');
for(const row of charts){
 const [key,x,y,w,h]=row;
 if(x<1||y<1||w<2||h<2||x+w>side||y+h>side)throw Error('Bounds: '+key);
 let peak=0;
 for(let v=0;v<h;v++)for(let u=0;u<w;u++){
  const i=(y+v)*side+x+u;
  const sum=shade[i-(u>0)]+shade[i+(u<w-1)]+shade[i-(v>0?side:0)]+shade[i+(v<h-1?side:0)];
  const value=Math.min(255,3*Math.round((.74*shade[i]+.065*sum)/3));
  peak=Math.max(peak,pixels[i]=value);
 }
 if(peak>=6)active.push(row)
}
const bytes=Buffer.alloc(4+16*active.length);
bytes.writeUInt16LE(side);bytes.writeUInt16LE(active.length,2);
active.forEach(([key,...rect],i)=>{
 bytes.writeDoubleLE(key,4+16*i);
 rect.forEach((v,j)=>bytes.writeUInt16LE(v,12+i*16+j*2))
});
const all=Buffer.concat([bytes,pixels]),size=Buffer.alloc(4);size.writeUInt32LE(all.length);
const data=Buffer.concat([size,zlib.deflateRawSync(all,{level:9})]);
if(!zlib.inflateRawSync(data.subarray(4)).equals(all))throw Error('pack');
fs.writeFileSync('assets/38.bin',data);
console.log(active.length,side,data.length)
