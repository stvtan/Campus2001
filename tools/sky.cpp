// Offline art source for the clear-sky panorama, not a build dependency.
// c++ -O3 -ffast-math -std=c++17 -I/opt/homebrew/include tools/sky.cpp -L/opt/homebrew/lib -lwebp -o /tmp/campus-sky
// /tmp/campus-sky assets/37.webp
#include <webp/encode.h>
#include <algorithm>
#include <cstdlib>
#include <atomic>
#include <cmath>
#include <cstdio>
#include <thread>
#include <vector>

namespace {
constexpr double pi=3.141592653589793;
struct V {
  double x,y,z;
  V operator+(V b)const{return {x+b.x,y+b.y,z+b.z};}
  V operator-(V b)const{return {x-b.x,y-b.y,z-b.z};}
  V operator*(double k)const{return {x*k,y*k,z*k};}
  double dot(V b)const{return x*b.x+y*b.y+z*b.z;}
};
double sat(double v){return std::clamp(v,0.,1.);}
double smooth(double a,double b,double t){t=sat((t-a)/(b-a));return t*t*(3.-2.*t);}
template<class T>T mix(T a,T b,double t){return a+(b-a)*t;}

// Periodic lattice, sampled in 3D so that the pole and meridian both close.
float lattice[128][128][128];
double noise(V p){
  int i=floor(p.x),j=floor(p.y),k=floor(p.z);
  const double x=smooth(0,1,p.x-i),y=smooth(0,1,p.y-j),z=smooth(0,1,p.z-k);
  auto row=[&](int b,int c){
    auto l=lattice[(k+c)&127][(j+b)&127];
    return mix(double(l[i&127]),double(l[(i+1)&127]),x);
  };
  return mix(mix(row(0,0),row(1,0),y),mix(row(0,1),row(1,1),y),z);
}
double fbm(V p,int n){
  double sum=0,amp=.54;
  for(int i=0;i<n;i++){
    sum+=amp*noise(p); amp*=.52;
    p=V{.8*p.x+.6*p.y,-.48*p.x+.64*p.y-.6*p.z,-.36*p.x+.48*p.y+.8*p.z}*2.09;
  }
  return sum;
}
// Positions of rising columns beyond the hills, clockwise from the classroom windows.
struct Cloud { V center; double r; };
std::vector<Cloud> heads;
void bank(double az,double distance,double height,double size){
  double a=az*pi/180;
  heads.push_back({{sin(a)*distance,height,-cos(a)*distance},size});
}

double density(V p,int octaves){
  if(p.y<.8||p.y>7.5)return 0;
  double d=-5;
  for(auto h:heads){
    V v=p-h.center;
    double l=v.dot(v);
    if(l<4*h.r*h.r)d=std::max(d,h.r-sqrt(l));
  }
  double bank=1.36-p.y-.68*(1.-smooth(6,35,p.x*p.x+p.z*p.z));
  d=std::max(d,bank+1.03*noise(p*.69));
  if(d<-.77)return 0;
  double edge=fbm(p*2.35,octaves);
  double base=p.y-1.12+.12*noise(p*3);
  return sat((std::min(base,d+edge*1.32)-.08)*5.8);
}
V paint(V ray){
  const V sun=V{82,96,133}*(1/sqrt(82.*82+96.*96+133.*133));
  double eye=ray.y,phase=sat(ray.dot(sun)),h=sqrt(eye);
  V sky=mix(V{215,247,255},V{44,166,234},smooth(.03,.68,h));
  sky=mix(sky,V{17,62,163},smooth(.29,1.,eye));
  sky=sky+V{8,11,23}*(1-phase);
  V wind=ray*(1/(.075+eye));
  V veil={wind.x*1.1,wind.z*4.8,1.42};
  veil.y+=.53*noise(veil*.62);
  double cirrus=fbm(veil*1.9,7);
  sky=mix(sky,V{250,252,255},(.042+smooth(.04,.6,cirrus)*.45)*smooth(.01,.27,eye));
  sky=mix(sky,V{255,251,235},sat(.46*pow(phase,5)+.42*pow(phase,45)+1.8*pow(phase,520)));
  if(eye<.046)return sky;
  double pass=1;
  V result={0,0,0};
  double far=std::min(19.,7.5/eye);
  // Sub-pixel jitter keeps the brushes continuous at shallow angles.
  double j=noise(ray*1211.)*.32+.5;
  for(double t=(.81/eye)+j*.038;t<far&&pass>.008;){
    V p=ray*t;
    const double step=.027+.0023*t, water=density(p,7);
    t+=step;
    if(water<=0)continue;
    double depth=0;
    for(double q:{.045,.12,.24,.44,.75,1.2,1.95})
      depth+=density(p+sun*q,5)*(.55+q);
    double light=.71*exp(-.74*depth)+.29*exp(-.24*depth);
    double tone=sat(light+.125*(water-.65)+.095*(p.y-1.8));
    // Cool reflected sky, lavender half-tones and sunlit edges.
    V col=mix(V{95,134,204},V{174,207,244},smooth(-.08,.43,tone));
    col=mix(col,V{241,249,255},smooth(.32,.75,tone));
    col=mix(col,V{255,255,245},smooth(.75,1.,tone));
    col=col+V{27,18,9}*(pow(phase,7)*(.27+light));
    col=mix(col,V{207,234,255},.83*smooth(6,18,t));
    double a=1-exp(-water*step*21.);
    result=result+col*(a*pass);
    pass*=1.-a;
  }
  return mix(result+sky*pass,sky,1.-smooth(.046,.235,eye));
}
}
int main(int argc,char**argv){
  if(argc<2)return 1;
  unsigned seed=20010531;
  for(auto &plane:lattice)for(auto &row:plane)for(auto &v:row){
    seed=seed*1664525u+1013904223u;
    v=(seed>>8)*(2./16777216.)-1.;
  }
  bank(-48,5.2,2.3,1.74);bank(-42,5.2,3.85,1.28);bank(-37,5.6,4.7,1.26);
  bank(-19,6.2,2.04,1.48);bank(-9,8,2.38,1.06);
  bank(22,6,2.55,1.58);bank(34,6.4,3.3,1.25);bank(41,5.7,4.12,1.39);
  bank(60,5.5,2,1.19);bank(77,4.1,1.6,.99);bank(114,7.6,2.7,1.53);
  bank(145,7.8,2.,.98);bank(175,6.8,2.15,1.83);bank(182,6.5,3.8,1.7);
  bank(195,7,2.8,1.49);bank(228,5,1.8,.88);bank(250,7,3.6,1.65);
  bank(255,7.1,4.58,1.3);bank(268,7.3,2.56,1.88);bank(299,7.2,1.9,1.07);
  const int W=argc>2?atoi(argv[2]):4096,H=W/4;
  std::vector<uint8_t> rgb(W*H*3);
  std::atomic<int> line{0};
  auto render=[&]{
    for(int y;(y=line++)<H;){
      double a=(H-y-.5)*pi/(2*H);
      for(int x=0;x<W;x++){
        double b=(x+.5)*2*pi/W;
        V col=paint({-cos(b)*cos(a),sin(a),sin(b)*cos(a)});
        int i=3*(y*W+x);
        for(auto c:{col.x,col.y,col.z})rgb[i++]=std::clamp(c+.5,0.,255.);
      }
    }
  };
  std::vector<std::thread> workers;
  for(int i=0;i<8;i++)workers.emplace_back(render);
  for(auto &w:workers)w.join();
  uint8_t *data;
  size_t bytes=WebPEncodeRGB(rgb.data(),W,H,3*W,91,&data);
  auto out=fopen(argv[1],"wb");
  if(!out||!bytes||fwrite(data,1,bytes,out)!=bytes)return 2;
  WebPFree(data);
  return fclose(out);
}
