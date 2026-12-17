function readBounce(bytes){
 const n=4096*4096,out=new Uint8Array(n),counts=new Uint16Array(729*160);
 counts.fill(1);for(let k=0;k<counts.length;k+=160){counts[k]=90;counts[k+1]=counts[k+2]=26;counts[k+159]=298}
 let lo=0,hi=4294967295,x=0,o=0;

 for(let j=0;j<4;j++)x=x*256+bytes[o++];
 const q=v=>4+Math.sign(v)*(1+(Math.abs(v)>1)+(Math.abs(v)>3)+(Math.abs(v)>9));
 for(let i=0;i<n;i++){
  let a=out[i-1]|0,b=out[i-4096]|0,c=out[i-4097]|0,d=out[i-4095]|0;
  let med=Math.min(Math.max(a,b),Math.max(Math.min(a,b),a+b-c));
  let t=q(a-c)+9*q(b-c)+81*q(d-b);
  const sign=t>364?-1:1;
  if(t>364)t=728-t;
  let p=t*160,total=counts[p+159];

  const w=hi-lo+1;
  let z=0,y=0;
  {
   const v=Math.floor(((x-lo+1)*total-1)/w);
   while(v>=y+counts[p+z])y+=counts[p+z++]
  }
  let f=counts[p+z];
  hi=lo+Math.floor((y+f)*w/total)-1;lo+=Math.floor(y*w/total);
  while(hi-lo<65536 || (lo>>>24)===(hi>>>24)){
  if(hi-lo<65536&&(lo>>>24)!==(hi>>>24)){let cut=(hi>>>24)*16777216;if(cut-lo>hi-cut)hi=cut-1;else lo=cut}
   x=((x<<8)|bytes[o++])>>>0;
   lo=(lo<<8)>>>0;hi=((hi<<8)|255)>>>0
  }
  counts[p+z]+=8;
  if((counts[p+159]+=8)>8192){
   let sum=0;for(let j=0;j<159;j++)sum+=counts[p+j]=(counts[p+j]+1)>>1;
   counts[p+159]=sum
  }
  out[i]=med+sign*(z%2?-(z+1)/2:z/2)
 }
 const intensities=[3, 6, 9, 12, 16, 19, 22, 25, 29, 32, 35, 38, 41, 45, 48, 51, 54, 58, 61, 64, 67, 71, 74, 77, 80, 83, 87, 90, 93, 96, 100, 103, 106, 109, 112, 116, 119, 122, 125, 129, 132, 135, 138, 142, 145, 148, 151, 154, 158, 161, 164, 167, 171, 174, 177, 180, 183, 187, 190, 193, 196, 200, 203, 206, 209, 213, 216, 219, 222, 225, 229, 232, 235, 238, 242, 245, 248, 251, 255];
 for(let i=0;i<n;i++)out[i]=intensities[out[i]];
 return out
}
