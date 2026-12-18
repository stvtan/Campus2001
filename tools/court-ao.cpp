// Offline short-range occlusion in the front wing. No runtime ray tracing.
#include <algorithm>
#include <atomic>
#include <cmath>
#include <cstdio>
#include <thread>
#include <vector>
using namespace std;
struct V{
 float x,y,z;
 V operator+(V b)const{return {x+b.x,y+b.y,z+b.z};}
 V operator-(V b)const{return {x-b.x,y-b.y,z-b.z};}
 V operator*(float k)const{return {x*k,y*k,z*k};}
 float dot(V b)const{return x*b.x+y*b.y+z*b.z;}
 V cross(V b)const{return {y*b.z-z*b.y,z*b.x-x*b.z,x*b.y-y*b.x};}
 V unit()const{return *this*(1/sqrt(max(1e-12f,dot(*this))));}
 float axis(int i)const{return i==0?x:i==1?y:z;}
};
struct Tri{V a,b,c;};
struct Patch{float x,y,w,h;V a,b,c,d,n;};
struct Node{V lo,hi;int start,count,left,right,axis;};
V small(V a,V b){return {min(a.x,b.x),min(a.y,b.y),min(a.z,b.z)};}
V large(V a,V b){return {max(a.x,b.x),max(a.y,b.y),max(a.z,b.z)};}
vector<Tri> tris;
vector<Node> nodes;
int build(int from,int to){
 V lo={1000,1000,1000},hi=lo*(-1);
 for(int i=from;i<to;i++){
  const Tri &p=tris[i];
  lo=small(lo,small(p.a,small(p.b,p.c)));hi=large(hi,large(p.a,large(p.b,p.c)));
 }
 const int id=nodes.size();
 nodes.push_back({lo,hi,from,to-from,-1,-1,0});
 if(to-from>6){
  V d=hi-lo;int axis=d.x>d.y&&d.x>d.z?0:d.y>d.z?1:2;
  int m=(from+to)/2;
  auto center=[axis](Tri a){return (a.a+a.b+a.c).axis(axis);};
  nth_element(tris.begin()+from,tris.begin()+m,tris.begin()+to,[&](Tri a,Tri b){return center(a)<center(b);});
  int left=build(from,m),right=build(m,to);
  nodes[id]={lo,hi,0,0,left,right,axis};
 }
 return id;
}
void hit(int id,V o,V r,V inv,float& distance){
 const auto &n=nodes[id];
 V a=n.lo-o,b=n.hi-o;
 a={a.x*inv.x,a.y*inv.y,a.z*inv.z};
 b={b.x*inv.x,b.y*inv.y,b.z*inv.z};
 V lo=small(a,b),hi=large(a,b);
 if(max(max(lo.x,lo.y),max(lo.z,0.f))>min(min(hi.x,hi.y),min(hi.z,distance)))return;
 if(n.count){
  for(int i=n.start;i<n.start+n.count;i++){
   const auto &p=tris[i];
   V e=p.b-p.a,f=p.c-p.a,t=r.cross(f),delta=o-p.a;
   float den=t.dot(e);if(fabs(den)<1e-8f)continue;
   float k=1/den,u=delta.dot(t)*k;if(u<0||u>1)continue;
   V q=delta.cross(e);float v=r.dot(q)*k;
   if(v<0||u+v>1)continue;
   float h=f.dot(q)*k;if(h>.002f&&h<distance)distance=h;
  }
 }else{
  bool forward=r.axis(n.axis)>0;
  hit(forward?n.left:n.right,o,r,inv,distance);
  hit(forward?n.right:n.left,o,r,inv,distance);
 }
}
int main(){
 FILE* file=fopen("surface.f32","rb");
 float info[3];
 if(!file||fread(info,sizeof(float),3,file)!=3)return 1;
 if(!(info[0]>=2&&info[0]<=4096&&info[1]>0&&info[1]<=65535&&info[2]>0&&info[2]<=2000000))return 1;
 const int side=info[0],count=info[1];
 vector<Patch> patches(count);tris.resize(info[2]);
 if(fread(patches.data(),sizeof(Patch),count,file)!=patches.size()||
    fread(tris.data(),sizeof(Tri),tris.size(),file)!=tris.size())return 1;
 fclose(file);
 for(auto &p:patches){
  if(!(p.x>=1&&p.y>=1&&p.w>=2&&p.h>=2&&p.x+p.w<=side&&p.y+p.h<=side))return 1;
 }
 build(0,tris.size());
 vector<unsigned char> pixels(side*side);
 atomic<int> index{0};
 auto run=[&]{
  for(int j;(j=index++)<count;){
   const auto &p=patches[j];
   V n=p.n.unit(),u=(fabs(n.y)>.9f?V{1,0,0}:V{0,1,0}).cross(n).unit(),v=n.cross(u);
   constexpr int samples=40;
   V rays[samples],inv[samples];
   for(int k=0;k<samples;k++){
    float s=(k+.5f)/samples,a=k*2.39996323f+.127f;
    V r=rays[k]=n*sqrt(1-s)+u*(cos(a)*sqrt(s))+v*(sin(a)*sqrt(s));
    inv[k]={1/r.x,1/r.y,1/r.z};
   }
   for(int y=0;y<p.h;y++)for(int x=0;x<p.w;x++){
    float a=clamp(float(x),.17f,p.w-1.17f)/(p.w-1),b=clamp(float(y),.17f,p.h-1.17f)/(p.h-1);
    V pos=(p.a*(1-a)+p.b*a)*(1-b)+(p.c*(1-a)+p.d*a)*b+n*.018f;
    if(pos.z<-.68f||pos.z>14)continue;
    float shade=0;
    for(int k=0;k<samples;k++){
     float d=.82f;hit(0,pos,rays[k],inv[k],d);
     shade+=max(0.f,(1-d/.82f)/(1+2.8f*d));
    }
    pixels[(int(p.y)+y)*side+int(p.x)+x]=round(255*shade/samples);
   }
  }
 };
 vector<thread> workers;for(int i=0;i<7;i++)workers.emplace_back(run);for(auto& w:workers)w.join();
 auto out=fopen("shade.raw","wb");
 if(!out||fwrite(pixels.data(),1,pixels.size(),out)!=pixels.size())return 1;
 return fclose(out)!=0;
}
