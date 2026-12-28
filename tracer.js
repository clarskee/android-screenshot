"use strict";

// The path tracer: rays from the camera of snap.js, one for every dot of its sensor, through the simulated layer and the damaged glass.
// Layer optics and geometry come from the layer simulator; places, rooms and damage from the phone photos. Lengths are in mm.
// In here the phone lies as in the simulator: its length along x, its width along y, z up. `B` is a place on it, right and down from its middle.
const TRACE = `${HEAD}
uniform float uHigh; uniform vec2 uSheet;
uniform sampler2D uH, uB; // height field, bubbles
uniform highp sampler2DArray stuck; uniform float soaked; uniform float more, worn, fabric, wrapped; uniform vec3 coat; // grime, film and how wet the cloth is, see stuckTogether; the case
uniform sampler2D screen, glow, front, surface, sharper, room, cracks, pieces, scratches;
uniform vec2 uOrg, uNf, size; uniform float uFrameF, uOneF, uDx, uHmax, uSlope, uRough, uIor, uFwd, uGround;
uniform vec3 uTake, uHaze, uTop; uniform vec4 uPhone, uBox;
uniform vec3 eye, camR, camU, camF, H0, H1, H2, uLit, uRoomLight, spill, lampDir, flashAt, flank, hole, px, lie, warmth; uniform vec2 lensNow, shake, roomAt, roll, behind, black, off, slid; uniform vec4 body, layers, frontAt, shown, band, moved, whole;
uniform vec4 apart; uniform float cornerly, farthest, poorly, per, bend, dense, burst, flip, foc, roomTop, surfaceTop, broad, rough, fine, prints, crumbs, scratched, filthy, uBroken, uFilmed, uHeld, uSeed; uniform vec2 mm;
layout(location=0) out vec4 o; layout(location=1) out vec4 oSoft; // light seen straight, in the colour of this dot; scattered light in all three colours, which every ray brings along anyway
#define uN ivec2(uNf)
#define uFrame int(uFrameF+.5)
#define uOne int(uOneF+.5)
#define HUE uHaze
#define N_FL uIor
const float N_GL=1.52, PI=3.14159265, LIP=.9; // mm a case stands above the glass
float gR=1., gDim=1.; bool dull=false,scr=false; vec2 gAt; uint s; bool up=false; vec3 bN=vec3(0,0,1);
uint hash(uint v){ v=v*747796405u+2891336453u; v=((v>>((v>>28u)+4u))^v)*277803737u; return (v>>22u)^v; }
float rnd(){ s=s*747796405u+2891336453u; uint v=((s>>((s>>28u)+4u))^s)*277803737u; v=(v>>22u)^v; return float(v>>8u)/16777216.; }
vec3 lift(vec3 p){ return p+vec3(0,uTop.y,-uTop.x); }
vec3 world(vec3 p){ return up?p-vec3(0,uTop.y,-uTop.x):p; }
vec4 S(vec2 p){ // height, slopes, consistency; filtered by the texture unit
  vec2 g=(p-uOrg)/uDx; if((p.y>uTop.z)!=up||g.x<1.||g.y<1.||g.x>float(uN.x)-2.||g.y>float(uN.y)-2.) return vec4(-1,0,0,1);
  return textureLod(uH,(g+.5)/uSheet,0.); }

vec3 nrm(vec4 q){ return normalize(vec3(-q.yz,1)); }
// How it goes over the edge of the phone.
bool passes=true;
${LAYER_EDGE}
float rbox(vec2 p,vec2 h,float r){ vec2 q=abs(p)-h+r; return length(max(q,0.))+min(max(q.x,q.y),0.)-r; }
bool under(vec2 p){ return uTop.x>0.&&rbox(p-.5*(uBox.xy+uBox.zw),.5*(uBox.zw-uBox.xy),uPhone.x)<0.; }
bool slab(vec3 p,vec3 d,vec3 lo,vec3 hi,out float a,out float b,out vec3 n){
  d=mix(d,vec3(1e-7),lessThan(abs(d),vec3(1e-7))); vec3 u=(lo-p)/d,v=(hi-p)/d,k=min(u,v),m=max(u,v);
  a=max(k.x,max(k.y,k.z)); b=min(m.x,min(m.y,m.z)); n=a==k.x?vec3(-sign(d.x),0,0):a==k.y?vec3(0,-sign(d.y),0):vec3(0,0,-sign(d.z)); return a<b&&b>0.; }
float hitBox(vec3 p,vec3 d,out vec3 n){ float a,b; n=vec3(0,0,1); if(uTop.x<=0.||!slab(p,d,vec3(uBox.xy,-1.),vec3(uBox.zw,uTop.x),a,b,n)) return 1e9;
  // Next to a rounded corner a ray can begin inside the square around it, and still meet the phone: this is what casts its shadow there.
  vec2 c=.5*(uBox.xy+uBox.zw),h=.5*(uBox.zw-uBox.xy)-uPhone.x,e=p.xy+d.xy*max(a,0.)-c,k=vec2(e.x<0.?-h.x:h.x,e.y<0.?-h.y:h.y);
  if(abs(e.x)>h.x&&abs(e.y)>h.y&&length(e-k)>uPhone.x){ vec2 o=p.xy-c-k; float A=dot(d.xy,d.xy),q=dot(o,d.xy),D=q*q-A*(dot(o,o)-uPhone.x*uPhone.x); if(D<=0.||A<1e-12) return 1e9;
    float t=(-q-sqrt(D))/A; if(t<max(a,0.)||t>b) return 1e9; n=vec3((o+d.xy*t)/uPhone.x,0); return t; }
  return a>0.?a:1e9; }
// The lip of a case: a ring with rounded edges around the glass, found by walking its distance.
float lipAt(vec3 p){ float e=rbox(p.xy-.5*(uBox.xy+uBox.zw),.5*(uBox.zw-uBox.xy)-more,uPhone.x-more); vec2 q=abs(vec2(e-.5*(more-.3),p.z-uTop.x-LIP+1.2))-vec2(.5*(more+.3),1.2)+.55; return length(max(q,0.))+min(max(q.x,q.y),0.)-.55; }
float hitRim(vec3 p,vec3 d,out vec3 n){ float a,b; n=vec3(0,0,1); if(more<=0.||!slab(p,d,vec3(uBox.xy,uTop.x-.2),vec3(uBox.zw,uTop.x+LIP),a,b,n)) return 1e9;
  { vec2 c=.5*(uBox.xy+uBox.zw),h=.5*(uBox.zw-uBox.xy)-more; float r=uPhone.x-more; if(rbox(p.xy+d.xy*max(a,0.)-c,h,r)<-.36&&rbox(p.xy+d.xy*b-c,h,r)<-.36) return 1e9; } // it stays within the ring
  float t=max(a,0.); for(int i=0;i<40*uOne;i++){ vec3 x=p+d*t; float l=lipAt(x); if(l<.004){ vec2 e=vec2(.01,0); n=normalize(vec3(lipAt(x+e.xyy),lipAt(x+e.yxy),lipAt(x+e.yyx))-l); if(dot(n,d)>=0.&&t<.02){ t+=.02; continue; } return max(t-.002,0.); } t+=max(l,.004); if(t>b) return 1e9; } return 1e9; }
float fres(float c,float n1,float n2){ float g=n1/n2,s2=g*g*(1.-c*c); if(s2>=1.) return 1.;
  float t=sqrt(1.-s2),a=(n1*c-n2*t)/(n1*c+n2*t),b=(n1*t-n2*c)/(n1*t+n2*c); return .5*(a*a+b*b); }
vec3 frame(vec3 n,vec3 l){ vec3 t=normalize(abs(n.z)<.9?cross(n,vec3(0,0,1)):cross(n,vec3(1,0,0))); return l.x*t+l.y*cross(n,t)+l.z*n; }
vec4 seq(){ return fract(.5+float(uFrame+1)*vec4(.8566748838545029,.733891856627126,.6287067210378087,.5385972572236101)); }
vec3 facet(vec3 n,vec2 r){ float u=r.x,a=uRough*uRough*gR,c=sqrt((1.-u)/(1.+(a*a-1.)*u)),q=sqrt(max(0.,1.-c*c)),p=2.*PI*r.y;
  return frame(n,vec3(q*cos(p),q*sin(p),c)); }
vec3 micro(vec3 n){ return facet(n,vec2(rnd(),rnd())); }
bool inter(inout vec3 d,vec3 n,float n1,float n2){ if(dot(d,n)>0.) n=-n; float c=max(1e-4,-dot(d,n));
  if(rnd()<fres(c,n1,n2)){ d=reflect(d,n); return false; } d=normalize(refract(d,n,n1/n2)); return true; }
vec3 hg(vec3 d,float g){ if(g<.01){ float c=1.-2.*rnd(),r=sqrt(max(0.,1.-c*c)),p=2.*PI*rnd(); return vec3(r*cos(p),r*sin(p),c); }
  float q=(1.-g*g)/(1.-g+2.*g*rnd()),c=(1.+g*g-q*q)/(2.*g),r=sqrt(max(0.,1.-c*c)),p=2.*PI*rnd();
  return frame(d,vec3(r*cos(p),r*sin(p),c)); }
bool stride(vec3 p,vec3 d,float ta,float tb,float nb,float high,out float th){
  float l=length(d.xy),c=l*uSlope-d.z,st=clamp(uDx*.9/max(l,.05),uDx*.5,uDx*4.),t=ta,t0=ta; if(c<=0.&&(level()||up)&&p.z+d.z*ta>S(p.xy+d.xy*ta).x) return false;
  c=1./max(c,1e-4);
  for(int i=0;i<200*uOne;i++){ vec3 x=p+d*t; float h0,far,h=top(x,h0,far);
    if(x.z<=h){ float a=t0,b=t; for(int k=0;k<8*uOne;k++){ float m=.5*(a+b); vec3 y=p+d*m; if(y.z<=top(y)) b=m; else a=m; } th=b; return true; }
    if(t>=tb||(d.z>=0.&&x.z>(t>nb?uHigh:high))) return false;
    t0=t; t=min(t+(far<1.5*st?max(far*.9,.035):min(far,max(st,(x.z-max(h0,0.))*c))),tb); }
  return false; }
bool march(vec3 p,vec3 d,float ta,float tb,out float th){ float nb=1e9; passes=nearEdge(p,d,nb);
  if(!passes){ nb=1e9; if(d.z<0.&&p.z+d.z*ta>uHigh) ta=min(tb,(uHigh-p.z)/d.z); }
  bool hit=stride(p,d,ta,tb,nb,passes?uHmax:uHigh,th); passes=true; return hit; }
float hitWhole(vec3 p,vec3 d,out vec3 n){ vec3 m; float a=hitBox(p,d,n),b=hitRim(p,d,m); if(b<a){ n=m; return b; } return a; }
int hitTop(inout vec3 p,vec3 d,out vec4 q){
  p=world(p); up=false; q=vec4(0); vec3 n,z; float tB=hitWhole(p,d,n),tG=d.z<0.&&uGround>.5?-p.z/d.z:1e9,tT=1e9,a,b,th;
  if(uTop.x>0.&&slab(p,d,vec3(uBox.xy,uTop.x),vec3(uBox.zw,uTop.x+uHigh),a,b,z)){
    up=true; a=max(a,0.); b=min(b,tB); if(a<b&&march(lift(p),d,a,b,th)) tT=th; up=false; }
  if(uGround>.5&&(p.z<=uHmax||d.z<0.)){ a=p.z>uHmax?(uHmax-p.z)/d.z:0.; b=min(tG,min(tB,tT));
    if(a<b&&march(p,d,a,b,th)){ p+=d*th; q=Q(p); p.z=max(q.x,0.); return 1; } }
  if(tT<1e8){ up=true; p=lift(p)+d*tT; q=Q(p); p.z=max(q.x,0.); return 1; }
  if(tB<tG){ p+=d*tB; bN=n; return 3; }
  if(tG<1e8){ p+=d*tG; p.z=0.; return 2; }
  return 0; }
uvec3 pcg(uvec3 v) { v = v * 1664525u + 1013904223u; v.x += v.y * v.z; v.y += v.z * v.x; v.z += v.x * v.y; v ^= v >> 16u; v.x += v.y * v.z; v.y += v.z * v.x; v.z += v.x * v.y; return v; }
// Smooth chance: spots of about one unit.
float lump(vec2 p) { vec2 i = floor(p), f = p - i; f = f * f * (3. - 2. * f); ivec2 k = ivec2(i); float v[4]; for (int n = 0; n < 4; n++) v[n] = float(pcg(uvec3(ivec3(k.x + (n & 1) + 4000, k.y + (n >> 1) + 4000, 5))).x >> 8u) / 16777216.; return mix(mix(v[0], v[1], f.x), mix(v[2], v[3], f.x), f.y); }
float lumps(vec2 p) { return .5 * lump(p) + .28 * lump(p * 2.1 + 7.) + .14 * lump(p * 4.3 + 3.) + .08 * lump(p * 8.7); }
// ---------- light ----------
// One lamp with an edge, where the photo says the light comes from; the flash beside the lens; and the photo of a room all around.
vec3 mC,mU,mV; float mL=1.; const vec2 LAMP=vec2(.28,.22);
void aim(vec3 x){ mC=flashAt-x; mL=dot(flashAt-vec3(.5*(uBox.xy+uBox.zw),uTop.x),flashAt-vec3(.5*(uBox.xy+uBox.zw),uTop.x))/dot(mC,mC); mC=normalize(mC); mU=normalize(cross(mC,abs(mC.x)<.9?vec3(1,0,0):vec3(0,1,0))); mV=cross(mC,mU); }
vec3 lampL(){ return uLit*.75*PI/(4.*LAMP.x*LAMP.y*.74*max(lampDir.z,.2)); } // on a level place its light is 1.2 times uLit
float flashR(){ return 2.5/length(flashAt-vec3(.5*(uBox.xy+uBox.zw),uTop.x)); }
// A tall second window on the other side, a sixth as strong: rooms rarely have one light only.
const vec2 TALL=vec2(.06,.3); vec3 tallDir(){ return normalize(vec3(-lampDir.xy*.9+.35*vec2(-lampDir.y,lampDir.x),.55)); }
vec3 tallL(){ return uLit*.2*PI/(4.*TALL.x*TALL.y*.9*.5); }
float strip(vec3 d){ vec3 c=tallDir(); float k=dot(d,c); if(k<=0.) return 0.; vec3 u=normalize(cross(vec3(0,0,1),c)),v=cross(c,u),q=d/k-c; return (1.-smoothstep(TALL.x*.8,TALL.x,abs(dot(q,u))))*(1.-smoothstep(TALL.y*.9,TALL.y,abs(dot(q,v)))); }
float pane(vec3 d){ float k=dot(d,lampDir); if(k<=0.) return 0.; vec3 u=normalize(cross(vec3(0,0,1),lampDir)),v=cross(lampDir,u),q=d/k-lampDir; float x=abs(dot(q,u)),y=abs(dot(q,v));
  return (1.-smoothstep(LAMP.x*.88,LAMP.x,x))*(1.-smoothstep(LAMP.y*.88,LAMP.y,y))*smoothstep(.04,.08,x/LAMP.x)*smoothstep(.06,.12,abs(dot(q,v)/LAMP.y+.2)); }
float limb(vec2 p, vec2 a, vec2 b, float r) { vec2 d = b - a; return length(p - a - d * clamp(dot(p - a, d) / dot(d, d), 0., 1.)) - r; }
float oval(vec2 p, vec2 r) { return (length(p / r) - 1.) * min(r.x, r.y); }
float cornered(vec2 p, vec2 h, float r) { vec2 q = abs(p) - h + r; return length(max(q, 0.)) + min(max(q.x, q.y), 0.) - r; }
// Whoever takes the photo, where they really are: hands and phone as far off as the lens, head and shoulders 25 cm behind it. Same shape as in the fast way.
uniform vec2 taker; vec3 gX=vec3(0); // how well they are seen, 0: not at all; their clothes. gX: where on the phone the ray was mirrored
vec4 person(vec3 d){
  float k=-dot(d,camF); if(taker.x<=0.||k<=.05) return vec4(0);
  vec3 h=gX+d*(dot(gX-eye,camF)/k)-eye,g=gX+d*((dot(gX-eye,camF)+250.)/k)-eye; vec2 m=vec2(dot(h,camR),-dot(h,camU)),b=vec2(dot(g,camR),-dot(g,camU)); if(flip<=.5){ m.x=-m.x; b.x=-b.x; }
  float phone2=cornered(m-vec2(20,58),vec2(37,75),9.),hand=min(oval(m-vec2(60,98),vec2(21,40)),oval(m-vec2(-20,104),vec2(17,34))); hand=min(hand,min(limb(m,vec2(66,120),vec2(190,380),31.),limb(m,vec2(-26,125),vec2(-170,390),31.)));
  float head=min(oval(b-vec2(6,-96),vec2(74,106)),min(oval(b-vec2(-72,-88),vec2(13,27)),oval(b-vec2(84,-88),vec2(13,27)))),hair=min(oval(b-vec2(4,-142),vec2(80,74)),oval(b-vec2(22,-176),vec2(66,48))),trunk=min(oval(b-vec2(0,270),vec2(232,165)),limb(b,vec2(4,-20),vec2(4,120),48.));
  if(min(min(head,hair-5.6),min(trunk,min(hand,phone2)))>=2.) return vec4(0);
  hair+=11.*(lumps(b/34.+60.)-.5); vec3 skin=vec3(.42,.26,.18),paint=mix(vec3(.05,.055,.065),vec3(.035),step(.5,taker.y));
  float solid=1.-smoothstep(-2.,2.,min(min(head,hair),min(trunk,min(hand,phone2))));
  paint=mix(paint,skin*(.16+.3*smoothstep(-150.,0.,b.y)),1.-smoothstep(-14.,14.,head)); paint=mix(paint,vec3(.03),(1.-smoothstep(-9.,9.,hair))*smoothstep(-72.,-96.,b.y));
  paint=mix(paint,skin*5.*(.55+.45*smoothstep(0.,-14.,hand))*mix(1.,.3,smoothstep(100.,200.,m.y)),1.-smoothstep(-3.,3.,hand));
  paint=mix(paint,vec3(.012+.5*exp(-squared((phone2+1.)/2.2))*smoothstep(30.,-30.,m.y)+.35*exp(-dot(m-vec2(38,2),m-vec2(38,2))/20.)),1.-smoothstep(-2.,2.,phone2));
  return vec4(paint*(.5*uLit+1.4*spill)*taker.x,solid); }
vec3 roomSeen(vec3 d){ // its photo, bent round so that it goes on to the sides
  vec3 k=vec3(dot(d,camR),dot(d,camU),-dot(d,camF)); vec2 q=2.*k.xy/max(1.+k.z,.15); q*=vec2(flip>.5?-1.:1.,1.)*foc/size;
  return pow(textureLod(room,q+.5+roomAt,0.).rgb,vec3(3))*roomTop*uRoomLight; }
vec3 env(vec3 d,bool lights){ // lights: seen straight or mirrored. Otherwise the lamps were counted already, and the room is only a soft glow.
  if(!lights) return uLit*.85*(d.z>0.?1.:.2);
  vec3 e=roomSeen(d); if(d.z>0.) e+=lampL()*pane(d)+tallL()*strip(d); if(taker.x>0.){ vec4 w=person(d); e=mix(e,w.rgb,w.a); } if(burst>0.){ float k=dot(d,mC),r=flashR(); if(k>0.&&length(d/k-mC)<r) e+=mL*burst/(r*r); } return e; }
vec3 pick(out vec3 w){ float pf=burst>0.?.5:0.;
  if(rnd()<pf){ float r=flashR()*sqrt(rnd()),a=2.*PI*rnd(); w=normalize(mC+r*(cos(a)*mU+sin(a)*mV)); return vec3(PI*burst*mL/pf); }
  float rest=1.-pf; vec2 z=vec2(rnd(),rnd())*2.-1.;
  if(rnd()<.22){ vec3 c=tallDir(),u=normalize(cross(vec3(0,0,1),c)),v=cross(c,u); vec2 q=z*TALL; w=normalize(c+q.x*u+q.y*v); return tallL()*strip(w)*4.*TALL.x*TALL.y/pow(1.+dot(q,q),1.5)/(rest*.22); }
  vec3 u=normalize(cross(vec3(0,0,1),lampDir)),v=cross(lampDir,u); vec2 q=z*LAMP; w=normalize(lampDir+q.x*u+q.y*v); return lampL()*pane(w)*4.*LAMP.x*LAMP.y/pow(1.+dot(q,q),1.5)/(rest*.78); }
vec3 halo(vec3 d){ // the grid of pixels scatters a fifth of the mirrored flash a few degrees to the side; width and share read off photographs
  if(burst<=0.) return vec3(0); vec2 e=(d-mC).xy; float w=.045*.045,k=2.*(1.-dot(d,mC))+w; const vec3 l=vec3(.61,.54,.46)/57.;
  vec3 z=(abs(e.y)/l-floor(abs(e.y)/l+.5))*l/.0045,rb=l/(.0045*1.7725)*exp(-z*z); vec2 g=vec2(.045)/(e*e+.002025),n=vec2(.007)/(e*e+.000049); return PI*burst*mL*.02*(.6*w/(k*k)/PI+.03/PI*(g.x*n.y+g.y*n.x*rb)); }
// ---------- what the phone and the place are made of ----------
vec2 bodyAt(vec3 p){ return p.yx-.5*(uBox.yx+uBox.wz); }
vec2 gauss(){ return sqrt(-2.*log(max(rnd(),1e-6)))*cos(2.*PI*vec2(rnd(),rnd())); }
vec2 folded(vec2 p){ return p==clamp(p,0.,1.)?p:1.-abs(mod(p,2.)-1.); }
vec2 goesOn(vec2 p){ return p==clamp(p,whole.xy,whole.zw)?p:whole.xy+(whole.zw-whole.xy)*(1.-abs(mod((p-whole.xy)/(whole.zw-whole.xy),2.)-1.)); }
vec2 gDot=vec2(0),gBlur=vec2(0),gOff=vec2(0); float gWide=0.; // on the glass, mm: what one dot of the sensor covers; how wide lens and shaking spread it (as a box); where this ray went from the middle
vec3 ramp(vec3 t){ t=max(t,vec3(0)); return .5*t*t; }
vec3 upTo(vec3 x,float a,float b){ return (ramp(x+.5*(a+b))-ramp(x+.5*(a-b))-ramp(x-.5*(a-b))+ramp(x-.5*(a+b)))/(a*b); } // how much of a box of width a, spread by one of width b, lies below x
vec3 pixels(vec2 P){ // the display from straight above: red, green and blue bars with black between them, added up exactly over (part of) what the dot sees
  float k=px.y/px.x/mm.x; vec2 a=gDot*k,b=gBlur*k; float s=min(gWide,1.9/max(a.x+b.x,a.y+b.y)); a=max(a*s,2e-2); b=max(b*s,1e-2);
  vec2 uv=P/mm.x+shown.xy*.5; if(uv!=clamp(uv,vec2(0),shown.xy-.01)) return vec3(0);
  vec2 q=uv*px.y/px.x-(1.-sqrt(max(0.,1.-s*s)))*gOff*k,hi=q+.5*(a+b); ivec2 at=ivec2(floor(q-.5*(a+b))),most=textureSize(screen,0)-1; vec3 sum=vec3(0); float f=min(1.,fine);
  for(int y=0;y<3*uOne;y++){ float Y=float(at.y+y); if(Y>=hi.y) break; vec3 e=vec3(Y,Y+.06,0)-q.y,g=vec3(Y+1.,Y+.94,0)-q.y; vec3 V=upTo(g,a.y,b.y)-upTo(e,a.y,b.y); float v=mix(V.x,V.y/.88,f); if(v<=0.) continue;
    for(int x=0;x<3*uOne;x++){ float X=float(at.x+x); if(X>=hi.x) break; vec3 c=X+vec3(1,3,5)/6.-q.x,u=mix(upTo(vec3(X+1.-q.x),a.x,b.x)-upTo(vec3(X-q.x),a.x,b.x),(upTo(c+.13,a.x,b.x)-upTo(c-.13,a.x,b.x))/.26,f);
      sum+=v*u*texelFetch(screen,clamp(ivec2((vec2(X,Y)+.5)*px.z/px.y),ivec2(0),most),0).rgb; } }
  return sum*gDim; }
vec3 lightAt(vec2 P){ return textureLod(glow,P/shown.zw+.5,1.).rgb*gDim*step(rbox(P,shown.zw*.5,body.w),0.); }
// Light given off towards -d by what is at p, seen from a medium of index ni; its colour, the way its surface faces here, and how much it mirrors.
float worth(vec2 q,float corner){ return smoothstep(.70,.76,lumps(q*.55+31.)*.55+lumps(q*2.7+9.)*.3+.34*worn*(.45+.55*corner)); } // where paint has come off
vec3 place(vec3 p,vec3 d,float ni,out vec3 alb,out vec3 n,out vec3 F);
// How far a ray inside a rounded block goes until it leaves it; n faces inwards.
float leave(vec3 p,vec3 d,vec2 h,float r,float z0,float z1,out vec3 n){ vec3 e=mix(d,vec3(1e-6),lessThan(abs(d),vec3(1e-6))),v=max((vec3(-h,z0)-p)/e,(vec3(h,z1)-p)/e); float t=min(v.x,min(v.y,v.z)); n=t==v.x?vec3(-sign(d.x),0,0):t==v.y?vec3(0,-sign(d.y),0):vec3(0,0,-sign(d.z));
  vec2 q=p.xy+d.xy*t,k=vec2(q.x<0.?-1.:1.,q.y<0.?-1.:1.)*(h-r); if(abs(q.x)>h.x-r&&abs(q.y)>h.y-r&&length(q-k)>r){ vec2 o=p.xy-k; float A=dot(d.xy,d.xy),b=dot(o,d.xy),D=b*b-A*(dot(o,o)-r*r); if(D>0.&&A>1e-9){ t=(-b+sqrt(D))/A; n=vec3(-(o+d.xy*t)/r,0); } } return max(t,0.); }
float meet(vec3 p,vec3 d,vec2 h,float r,float z0,float z1){ // and until one outside meets it
  float a,b; vec3 n; if(!slab(p,d,vec3(-h,z0),vec3(h,z1),a,b,n)) return 1e9; vec2 e=p.xy+d.xy*max(a,0.),k=vec2(e.x<0.?-1.:1.,e.y<0.?-1.:1.)*(h-r);
  if(abs(e.x)>h.x-r&&abs(e.y)>h.y-r&&length(e-k)>r){ vec2 o=p.xy-k; float A=dot(d.xy,d.xy),q=dot(o,d.xy),D=q*q-A*(dot(o,o)-r*r); if(D<=0.||A<1e-9) return 1e9; float t=(-q-sqrt(D))/A; return t<max(a,0.)||t>b?1e9:t; } return a>-.01?max(a,0.):1e9; }
// A case: rubber, or clear silicone. Light in the silicone is followed until it meets the phone, the table or the air again.
vec3 sleeve(vec3 p,vec3 bn,vec3 d,float ni,bool crisp,vec2 B,out vec3 alb,out vec3 n,out vec3 F){
  bool clear2=wrapped<1.5; n=bn; if(crisp) n=normalize(n+vec3(gauss(),gauss().x)*(clear2?.02:.16)); dull=dull||!clear2; if(dot(d,n)>-1e-3) n=bn;
  F=vec3(fres(clamp(-dot(d,n),1e-3,1.),ni,1.41)); float dirt=worn>0.?smoothstep(.45,.8,lumps(B*.5+50.))*worn:0.;
  if(!clear2){ alb=coat*(1.+.5*dirt)+.02*dirt; return vec3(0); }
  if(!crisp){ alb=coat*(.45*flank+.3); return coat*.1*spill; }
  vec2 C=.5*(uBox.xy+uBox.zw),h=.5*(uBox.zw-uBox.xy); vec3 t=refract(d,n,ni/1.41),x=vec3(p.xy-C,p.z)-bn*.01,T=vec3(1),a,b,m; float back=.8*more; if(dot(t,t)<.5) t=d; alb=vec3(0);
  for(int i=0;i<5*uOne;i++){ float inner=meet(x,t,h-more,uPhone.x-more,back,uTop.x),outer=leave(x,t,h,uPhone.x,0.,uTop.x+LIP,m),l=min(inner,outer); T*=pow(coat,vec3(l/9.)); x+=t*l;
    if(inner<=outer){ bool under2=x.z<back+.02; alb=T*(under2?flank*.3+.02:flank*1.2+.02); break; }
    if(m.z>.5){ place(vec3(x.xy+C,0.),vec3(0,0,-1),1.,alb,a,b); alb*=T*.75; break; } // it lies on the table there
    vec3 o=refract(t,m,1.41); if(dot(o,o)<.5||rnd()<fres(-dot(t,m),1.41,1.)){ t=reflect(t,m); x+=m*.01; continue; }
    if(o.z<-.02){ place(vec3(x.xy+C-o.xy*x.z/o.z,0.),vec3(0,0,-1),1.,alb,a,b); alb*=T; break; }
    alb+=coat*.012*(1.-.35*dirt); return T*roomSeen(o); }
  alb=alb*(1.-.35*dirt)+coat*.012; return coat*.05*spill; } // a little cloudy, as silicone is
vec3 phone(vec3 p,vec3 bn,vec3 d,float ni,bool crisp,out vec3 alb,out vec3 n,out vec3 F){
  vec2 B=bodyAt(p); float edge=rbox(B,body.xy*.5,body.z); bool wet=ni>1.1; n=bn; F=vec3(0); alb=flank;
  vec2 e=abs(B)-body.xy*.5+body.z,out2=(min(e.x,e.y)>0.?normalize(e):e.x>e.y?vec2(1,0):vec2(0,1))*vec2(B.x<0.?-1.:1.,B.y<0.?-1.:1.);
  if(more>0.&&(bn.z<.5||edge>-.45)) return sleeve(p,bn,d,ni,crisp,B,alb,n,F);
  float bare=0.,corner=smoothstep(-6.,1.,min(e.x,e.y));
  if(worn>0.){ if(bn.z>.5){ if(edge>-1.1) bare=worth(B,corner)*smoothstep(-1.05,-.55,edge); } else { float h=uTop.x-p.z; bare=worth(vec2(B.x+B.y,h+90.),corner)*max(exp(-h/.9),exp(-p.z/.9)); } }
  if(bare>0.&&rnd()<bare*.9){ alb=vec3(.33+.25*lumps(B*2.7+9.)); n=normalize((bn.z>.5?vec3((out2*.6).yx,1):bn)+vec3(gauss(),gauss().x)*.2); if(dot(d,n)>-1e-3) n=bn; F=vec3(.06); dull=true; return vec3(0); } // bare and scuffed
  if(bn.z<.5){ float t=clamp(1.-(uTop.x-p.z)/.7,0.,1.); n=normalize(bn+vec3(0,0,t*t)); F=vec3(fres(clamp(-dot(d,n),1e-3,1.),ni,1.5)); return vec3(0); }
  vec2 P=B-off,G=B/body.xy+.5,sl=vec2(0); float w=clamp(1.+edge/.7,0.,1.),gap=0.,dirt=0.,cover=1.; sl+=out2*w*w;
  if(crisp){
    if(uBroken>.5){
      ivec2 most=textureSize(pieces,0)-1; vec2 g=G*vec2(most+1)-.5,f=fract(g),tip=vec2(0); ivec2 g0=ivec2(floor(g)); float there=0.;
      for(int k=0;k<4;k++){ ivec2 c=ivec2(k&1,k>>1); vec2 raw=texelFetch(pieces,clamp(g0+c,ivec2(0),most),0).rg; float part=(c.x==1?f.x:1.-f.x)*(c.y==1?f.y:1.-f.y); if(raw.x+raw.y>.001){ tip+=part*(raw*255.-128.)/127.; there+=part; } }
      cover=smoothstep(.42,.62,there); sl+=.035*tip/max(there,.01)*cover; // every splinter leans up to two degrees
      vec4 k=textureLod(cracks,G,0.); vec2 facing=(k.ba*255.-128.)/127.;
      if(cover>.5&&rnd()<k.r){ // this ray meets the wall of a crack. What ran into it hides it: 0.18 instead of 0.52 difference in index, squared
        if(rnd()<k.g){ if(!wet||rnd()<.12){ alb=vec3(.62); n=normalize(vec3(gauss()*.5,1)); F=vec3(.04); dull=true; return .25*lightAt(P); } }
        else if(!wet||rnd()<.35){ vec2 far=facing*(.35+.66*rnd()); n=normalize(vec3((facing*(.6+.5*rnd())).yx,1)); F=vec3(fres(clamp(-dot(d,n),1e-3,1.),ni,N_GL)); alb=vec3(.02); return (.02+.3*rnd()*rnd())*pixels(P+far); } } }
    if(cover>.5){
      if(scratched>0.){ vec2 Gs=moved.zw==vec2(0)?G:folded(G-moved.zw); float k=textureLod(scratches,Gs,0.).r,v=k*smoothstep(1.-scratched-.12,1.-scratched+.2,k+.05);
        if(v>0.&&rnd()<v){ float a=texelFetch(scratches,ivec2(Gs*vec2(textureSize(scratches,0))),0).g*PI; sl+=vec2(-sin(a),cos(a))*gauss().x*.35; } } // a groove: its sides lean to the left and right of it
      vec2 Gd=moved.xy==vec2(0)?G:folded(G-moved.xy); vec4 g=textureLod(stuck,vec3(Gd,0),0.); dirt=wet?0.:min(1.,g.r*prints+g.g*.3*prints*prints);
      if(rnd()<g.b*crumbs){ alb=vec3(1.05,.95,.8)*.26; return vec3(0); }
      if(uFilmed>.5){ vec4 f=textureLod(stuck,vec3(G,1),0.); vec2 t=2.2/(body.xy*8.),v=vec2(textureLod(stuck,vec3(G+vec2(t.x,0),1),0.).r-textureLod(stuck,vec3(G-vec2(t.x,0),1),0.).r,textureLod(stuck,vec3(G+vec2(0,t.y),1),0.).r-textureLod(stuck,vec3(G-vec2(0,t.y),1),0.).r);
        gap=f.r; sl+=v*.25; if(rnd()<f.g*filthy){ alb=vec3(1.05,.95,.8)*.26; return vec3(0); } if(rnd()<f.b*.6){ sl+=gauss()*.3; dull=true; } }
      if(dirt>0.&&rnd()<dirt*.6){ sl+=gauss()*.1; dull=true; } } } // grease: little drops that blur what is under them
  scr=true; vec3 dp=d.yxz,np=normalize(vec3(sl,1)); if(dot(dp,np)>-1e-3) np=vec3(0,0,1); n=np.yxz;
  if(cover<=.5){ n=vec3(0,0,1); alb=vec3(.02); F=vec3(.01); return (crisp?pixels(P):lightAt(P))*.7; } // the glass is gone here: the bare display
  float f=fres(clamp(-dot(dp,np),1e-3,1.),ni,N_GL); F=vec3(f);
  if(gap>0.){ float g=.043*smoothstep(0.,.06,gap); F+=(1.-F)*g*2.*(1.-smoothstep(.75,.3,gap)*cos(2.*PI*gap*4.*vec3(1.,1.15,1.35))*.8); } // air under the foil: two more mirrors, with rings where it is thin
  vec3 t=refract(dp,np,ni/N_GL); if(t.z>-.05) t=normalize(vec3(t.xy,-.2)); vec2 P1=P+t.xy/-t.z*layers.y,P2=P+t.xy/-t.z*layers.z;
  float r=max(body.w+.3,.6); bool open=rbox(P1,shown.zw*.5+black,r)<0.&&(hole.z<=0.||length(P1-hole.xy)>hole.z);
  if(!open){ vec4 k=textureLod(front,clamp((P1-frontAt.xy)/frontAt.zw,0.,1.),crisp?0.:3.); alb=pow(k.rgb/max(k.a,.01),vec3(2.2))+.02*dirt; return vec3(0); }
  alb=vec3(.0085,.0085,.012)+.03*dirt; if(rbox(P2,shown.zw*.5,body.w)>0.) return vec3(0);
  F+=.012; return crisp?pixels(P2):lightAt(P2); }
float soakedAt(ivec2 c){ c=clamp(c,ivec2(0),uN-1); ivec3 z=textureSize(stuck,0); int n=c.y*uN.x+c.x,k=n>>2; return texelFetch(stuck,ivec3(k%z.x,k/z.x%z.y,2+k/(z.x*z.y)),0)[n&3]; }
float wetness(vec2 g){ vec2 q=g*vec2(uN)-.5,f=fract(q); ivec2 c=ivec2(floor(q)); return mix(mix(soakedAt(c),soakedAt(c+ivec2(1,0)),f.x),mix(soakedAt(c+ivec2(0,1)),soakedAt(c+1),f.x),f.y); }
vec3 place(vec3 p,vec3 d,float ni,out vec3 alb,out vec3 n,out vec3 F){ // what the phone lies on
  vec2 B=bodyAt(p); mat2 turned=mat2(lie.x,lie.y,-lie.y,lie.x); vec2 all=vec2(broad,broad*1.3),at=(turned*(B-off)+slid)/all+.5; n=vec3(0,0,1); F=vec3(0);
  float l=log2(max(1.,per*mm.x/dense*float(textureSize(surface,0).x)/all.x)); alb=min(vec3(.9),1.1*pow(textureLod(surface,goesOn(at),l).rgb,vec3(2.2)));
  vec2 g=((p.xy-uOrg)/uDx+.5)/vec2(uN); float wet=soaked>.5&&fabric>.5&&p.y<=uTop.z&&g==clamp(g,0.,1.)?wetness(g):0.;
  alb=mix(alb,alb/(1.796*(1.-alb)+alb),wet); // wet cloth is darker: light is kept in by the layer between its threads (Angstrom; index 1.34)
  if(rough>.5){ dull=true; vec2 folds=mod((at-whole.xy)/(whole.zw-whole.xy),2.); vec3 k=textureLod(sharper,goesOn(at),l).rgb; if(fabric>.5) k.b=max(k.b,.75); vec2 v=(k.rg*255.-127.5)/127.5; v*=vec2(folds.x>1.?-1.:1.,folds.y>1.?-1.:1.); v.y=-v.y; v=v*turned;
    n=normalize(vec3(v.yx+gauss()*max(.05,k.b*k.b)*.7,sqrt(max(.05,1.-dot(v,v))))); if(dot(d,n)>-1e-3) n=vec3(0,0,1); else F=vec3(fres(-dot(d,n),ni,1.5)); }
  return vec3(0); }
vec3 solid(bool ph,vec3 p,vec3 bn,vec3 d,float ni,bool crisp,out vec3 alb,out vec3 n,out vec3 F){ if(ph) return phone(p,bn,d,ni,crisp,alb,n,F); return place(p,d,ni,alb,n,F); }
vec4 near(vec2 p){ return texelFetch(uB,clamp(ivec2((p-uOrg)/uDx+.5),ivec2(0),uN-1),0); }
float pace(vec3 p,vec3 d,vec4 q,vec4 u){ // free distance under the surface; bubbles are listed from 0.6 mm away
  return u.w>0.?uDx*1.5:clamp((q.x-p.z)/max(d.z+length(d.xy)*uSlope,1e-3),uDx*1.5,.5); }
int stepIn(vec3 p,vec3 d,float tb,vec4 u,inout float st){ int ev=st>=tb?4:-1; // shortens st to the first thing met: 1 surface, 2 floor, 3 bubble, 4 box
  if(u.w>0.){ vec3 oc=p-u.xyz; float h=dot(oc,d),k=h*h-dot(oc,oc)+u.w*u.w;
    if(h<0.&&k>0.){ float a=-h-sqrt(k); if(a>-1e-3&&a<=st){ st=max(a,0.); return 3; } } }
  vec3 x=p+d*st; if(x.z<=0.){ st=clamp(p.z/max(-d.z,1e-6),0.,st); return 2; }
  if(x.z>=top(x)){ float a=0.,c=st; for(int k=0;k<7*uOne;k++){ float h=.5*(a+c); vec3 y=p+d*h; if(y.z>=top(y)) c=h; else a=h; } st=a; return 1; }
  return ev; }
vec3 cP,cD,cT; float cW; int cK; bool cU;
void offer(vec3 p,vec3 d,vec3 T,int kind,float f){ float l=dot(T,vec3(.3,.5,.2)),w=l*f; if(w<=0.) return; cW+=w; if(rnd()*cW<w){ cP=p; cD=d; cT=T/l; cK=kind; cU=up; } }
vec3 cosine(){ float a=2.*PI*rnd(),r=rnd(); return vec3(sqrt(r)*cos(a),sqrt(r)*sin(a),sqrt(1.-r)); }
// What is in it.
${LAYER_INSIDE}
vec3 through(vec3 p,float sg,vec3 sa,out vec3 t){ // lamp light arriving at p inside the layer (interface treated as locally flat)
  vec3 w,L=pick(w),b; vec4 q=Q(p); vec3 n=nrm(q); t=-refract(-w,n,1./N_FL); float z=max(0.,q.x-p.z)/(n.z<.3?max(dot(t,n),.2):max(t.z,.2));
  q=Q(p+t*z); if(q.x>0.) n=nrm(q); float ca=dot(w,n); if(ca<=0.||(!up&&hitBox(p,w,b)<1e8)||(up&&hitRim(world(p),w,b)<1e8)) return vec3(0);
  { float h=q.x; sa+=.25*tintAt(p,h)+.5*tintAt(p+t*z*.5,h)+.25*tintAt(p+t*z,h); }
  t=-refract(-w,n,1./N_FL); return L*exp(-(sg*HUE+sa)*z)*(1.-fres(ca,1.,N_FL))*ca/(dot(t,n)*N_FL*N_FL); }
const vec3 LEFT=vec3(.5,.45,.25); // of the screen just below, for light still wandering; fitted to paths nine times as long
const float WIDE=.4; // share of light scattered evenly instead of forwards
vec3 lit(vec3 p,vec3 n,vec3 bn){ vec3 w,L=pick(w),y=p+bn*2e-3; float c=dot(w,n); vec4 z; if(c<=0.||dot(w,bn)<=0.) return vec3(0); // lamps on something dry; p in the frame of its sheet
  bool k=up; vec3 m=bN; bool free=hitTop(y,w,z)==0; up=k; bN=m; return free?L*c/PI:vec3(0); }
void path(vec3 p,vec3 d,out vec3 sharp,out vec3 A,out float guide){
  vec4 bb=vec4(0),q; vec3 T=vec3(1),c,n,F,bn; int m=1; float g=uFwd,X=3.571,tb; vec3 sa=uTake;
  sharp=A=vec3(0); guide=0.; cW=0.; int k0=hitTop(p,d,q); aim(world(p));
  if(k0==0){ if(uHeld>.5){ vec2 v=gAt-size*.5,t=vec2(v.x*roll.x-v.y*roll.y,v.x*roll.y+v.y*roll.x); sharp=surfaceTop*pow(textureLod(surface,vec2(flip>.5?-t.x:t.x,t.y)/size*.86+.5+behind,0.).rgb,vec3(3))*warmth*max(max(uLit.r,uLit.g),uLit.b)*.95; } else sharp=env(d,true); return; }
  if(k0>1){ gWide=1.; bool ph=k0==3; bn=ph?bN:vec3(0,0,1); vec3 em=solid(ph,p,bn,d,1.,true,c,n,F); sharp=(1.-F)*em; c*=1.-F; guide=ph?bn.z>.5?2.:3.:1.;
    vec3 R=reflect(d,n),y=p+bn*2e-3; vec4 z; float l=max(F.r,max(F.g,F.b)); if(dot(R,bn)<=0.){ if(dull){ F=vec3(0); l=0.; } R=reflect(d,bn); }
    A+=c*lit(p,n,bn); offer(p+bn*1e-3,frame(bn,cosine()),c,5,1.);
    if(l>0.){ if(hitTop(y,R,z)==0){ gX=y; vec3 e=F*(env(R,true)+(scr?halo(R):vec3(0))); if(dull) A+=min(e,vec3(4)); else sharp+=e; } else { up=false; offer(p+bn*2e-3,R,F,4,1.); } } up=false; }
  else { gWide=1.;
    grain(q,p);
    n=micro(nrm(q)); if(dot(d,n)>-1e-3) n=nrm(q); guide=5.+nrm(q).x+.7*nrm(q).y+(up?0.:2.);
    float f=fres(max(1e-4,-dot(d,n)),1.,N_FL); vec3 R=reflect(d,n); { bool u0=up; vec3 y=p+nrm(q)*2e-3; vec4 z; int k=hitTop(y,R,z); up=u0; gX=y; if(k==0) sharp+=f*env(R,true); else offer(p+nrm(q)*2e-3,R,vec3(f),4,1.); }
    T*=1.-f; d=normalize(refract(d,n,1./N_FL)); p.z-=1e-4;
    bool mir=false; float jit=rnd();
    for(int b=0;b<12*uOne;b++){
      if(m==1){ int ev=-1; float sg=0.; tb=up?hitRim(world(p),d,bn):hitWhole(p,d,bn); q=Q(p); vec4 u=near(p.xy);
        for(int i=0;i<60*uOne;i++){
          float st=min(min(pace(p,d,q,u),.24)*(i==0?.2+.8*jit:1.),tb); ev=stepIn(p,d,tb,u,st); vec3 x=p+d*st; vec4 q1=Q(x);
          sg=.5*(scatterAt(q,p)+scatterAt(q1,x))*X; if(ev==3) bb=u;
          float f=1.-exp(-sg*st); if(f>0.&&!mir){ float a=-log(1.-rnd()*f)/sg; offer(p+d*a,d,T*HUE*exp(-(HUE-1.)*sg*a),0,f); }
          T*=exp(-(sg*HUE+sa+.5*(tintAt(p,q.x)+tintAt(x,q1.x)))*st); p=x; q=q1; tb-=st; if(ev>=0) break; u=near(p.xy); }
        if(ev<0) break;
        if(ev==1&&goesOver(p,d)) continue;
        if(ev==1){ q=Q(p); n=nrm(q); if(mir){ vec3 o=refract(d,-n,N_FL); gX=vec3(p.xy,uTop.x); if(o!=vec3(0)) sharp+=T*(1.-fres(max(dot(d,n),1e-4),N_FL,1.))*(env(o,true)+halo(o)); break; }
          if(inter(d,micro(n),N_FL,1.)){ offer(vec3(p.xy,max(q.x,0.))+n*2e-3,d,T,4,1.); break; } p-=n*1e-3; }
        else if(ev==2||ev==4){ if(mir) break; bool ph=up||ev==4; if(ev==2){ p.z=0.; bn=vec3(0,0,1); } vec3 em=solid(ph,world(p),bn,d,N_FL,true,c,n,F),t; F+=ph&&bn.z>.5?.02:0.; sharp+=T*(1.-F)*em;
          p+=bn*1e-4; vec3 L=through(p,sg,sa,t); A+=T*c*L*max(dot(t,n),0.)/PI; offer(p,frame(bn,cosine()),T*c,6,1.); if(!ph||bn.z<.5) break; mir=true; T*=F; d=reflect(d,n); if(d.z<.02) break; } // the layers of the screen mirror a little: up through the layer and out
        else { n=(p-bb.xyz)/bb.w; if(inter(d,n,N_FL,1.)) m=4; else p+=n*1e-3; } }
      else { p+=d*max(0.,-2.*dot(d,p-bb.xyz)); n=(p-bb.xyz)/bb.w; if(inter(d,n,1.,N_FL)){ m=1; p+=n*1e-3; } } } }
  // One random path from one of the places where light could have left that ray.
  if(cW<=0.) return; { float k=min(1.,cW*3.); if(rnd()>k) return; cW/=k; }
  int ns=0; T=cT*cW; p=cP; d=cD; bool first=cK==0,li=cK<5; up=cU; m=cK==0||cK==6?1:0;
  for(int b=0;b<16*uOne;b++){
    if(m==0){ int k=hitTop(p,d,q); if(k==0){ A+=T*env(d,li); return; }
      if(k==1){ li=true; n=nrm(q); if(inter(d,micro(n),1.,N_FL)){ if(d.z>-1e-3&&q.x<=0.) d.z=-.01; m=1; p.z-=1e-4; } else { if(dot(d,n)<0.) d=reflect(d,n); p+=n*2e-3; } }
      else { bool ph=k==3; bn=ph?bN:vec3(0,0,1); vec3 em=solid(ph,p,bn,d,1.,false,c,n,F); A+=T*(1.-F)*em; T*=c; A+=T*lit(p,n,bn); d=frame(bn,cosine()); p+=bn*1e-3; li=false; } }
    else if(m==1){ q=Q(p); float sg=0.,tau=-log(1.-rnd()),tr=0.; int ev=-1; tb=up?hitRim(world(p),d,bn):hitWhole(p,d,bn);
      if(first){ first=false; ev=0; sg=scatterAt(q,p)*X; }
      else { vec3 y=p; vec4 u=near(y.xy); for(int i=0;i<24*uOne;i++){
        float st=min(pace(y,d,q,u),tb-tr); ev=stepIn(y,d,tb-tr,u,st); vec3 x=y+d*st; vec4 q1=Q(x); sg=.5*(scatterAt(q,y)+scatterAt(q1,x))*X;
        vec3 rd=.5*(tintAt(y,q.x)+tintAt(x,q1.x)); if(tau<=sg*st){ tr+=tau/sg; T*=HUE*exp(-(HUE-1.)*tau-rd*tau/sg); ev=0; break; }
        tr+=st; T*=exp(-((HUE-1.)*sg+rd)*st); if(ev==3) bb=u; if(ev>=0) break; tau-=sg*st; y=x; q=q1; u=near(y.xy); } }
      p+=d*tr; T*=exp(-sa*tr);
      if(ev==2||ev==4){ bool ph=up||ev==4; if(ev==2){ p.z=0.; bn=vec3(0,0,1); } vec3 em=solid(ph,world(p),bn,d,N_FL,false,c,n,F),t; A+=T*em;
        if(ph&&bn.z>.5&&rnd()<.03){ d=reflect(d,bn); p.z=1e-4; } else { T*=c; p+=bn*1e-4; vec3 L=through(p,sg,sa,t); A+=T*L*max(dot(t,bn),0.)/PI; d=frame(bn,cosine()); li=false; } }
      else if(ev==0){ vec3 t,L=through(p,sg,sa,t); float x=1.+g*g-2.*g*dot(d,t); A+=T*L*mix((1.-g*g)/(x*sqrt(x)),1.,WIDE)/(4.*PI);
        d=hg(d,rnd()<WIDE?0.:g); li=false; if(++ns==2){ X*=1.-g*(1.-WIDE); g=0.; } } // after two scatterings, fewer but wider ones carry the light equally far
      else if(ev==1&&goesOver(p,d)) li=true;
      else if(ev==1){ q=Q(p); n=nrm(q); if(inter(d,micro(n),N_FL,1.)){ m=0; p=vec3(p.xy,max(q.x,0.))+n*2e-3; } else { p-=n*1e-3; li=true; } }
      else if(ev==3){ n=(p-bb.xyz)/bb.w; li=true; if(inter(d,n,N_FL,1.)) m=4; else p+=n*1e-3; } }
    else { p+=d*max(0.,-2.*dot(d,p-bb.xyz)); n=(p-bb.xyz)/bb.w; if(inter(d,n,1.,N_FL)){ m=1; p+=n*1e-3; } }
    if(b>3){ float k=max(T.x,max(T.y,T.z)); if(k<.4){ if(rnd()>k/.4) return; T*=.4/k; } } }
  if(m==1) A+=T*(.5*uLit*vec3(1.05,1.,.88)+.4*burst*vec3(.9,1.,1.12)+(up?LEFT*lightAt(bodyAt(world(p))+2.*gauss()):vec3(0))); // light still wandering in the layer has forgotten where it came from
}
float hueLens(int c,float r2){ return c==1?1.:1.-(c==0?apart.x-apart.y*r2*farthest:apart.z-apart.w*r2*farthest); } // red and blue lie a little farther in or out, as in snap.js
void main(){
  ivec2 at2=ivec2(gl_FragCoord.xy); int c=(at2.x&1)+(at2.y&1);
  s=hash(uint(at2.x)+hash(uint(at2.y)+hash(uint(uSeed)))); vec4 r=fract(vec4(rnd(),rnd(),rnd(),rnd())+seq()); float turn=fract(rnd()+float(uFrame)*.6180339887); s=hash(s+uint(uFrame)*7919u);
  vec2 e0=((vec2(at2)+.5)/dense-size*.5)/size.x; float poor2=poorly+cornerly*dot(e0,e0); vec2 z0=fract(vec2(rnd(),rnd())+float(uFrame+1)*vec2(.7548776662466927,.5698402909980532)),at=(vec2(at2)+r.xy)/dense-.5+sqrt(-2.*log(1.-z0.x*.999999))*vec2(cos(2.*PI*z0.y),sin(2.*PI*z0.y))*poor2; gAt=at; vec2 c0=vec2(at.x/size.x-.5,(at.y-size.y*.5)/size.x); float r2=dot(c0,c0),lens=(1.+bend*(r2-.35))*hueLens(c,r2);
  gDim=1.-band.x*smoothstep(-.35,.55,cos(fract(at.x/size.x*band.y+at.y/size.y*band.w*band.y+band.z)*2.*PI));
  vec3 q=vec3((c0.x*lens+.5)*size.x,c0.y*lens*size.x+size.y*.5,1); vec2 P=(vec2(dot(H0,q),dot(H1,q))/dot(H2,q)-shown.xy*.5+shake*(turn*2.-1.))*mm.x+off;
  vec3 to=vec3(P.yx+.5*(uBox.xy+uBox.zw),uTop.x)-eye; if(dot(H2,q)<=0.) to=-to;
  float a=2.*PI*r.z; vec3 l=lensNow.x*sqrt(r.w)*(cos(a)*camR+sin(a)*camU),aimAt=to*lensNow.y/dot(to,camF); // a thin lens, sharp at lensNow.y
  vec3 way=normalize(aimAt-l),o0=eye+l;
  { vec2 am=(vec2(at2)+.5)/dense-.5; vec2 m0=vec2(am.x/size.x-.5,(am.y-size.y*.5)/size.x); float m2=dot(m0,m0),ml=(1.+bend*(m2-.35))*hueLens(c,m2); vec3 m=vec3((m0.x*ml+.5)*size.x,m0.y*ml*size.x+size.y*.5,1),mx=m+vec3(1./dense,0,0),my=m+vec3(0,1./dense,0);
    vec2 M=vec2(dot(H0,m),dot(H1,m))/dot(H2,m),X=(vec2(dot(H0,mx),dot(H1,mx))/dot(H2,mx)-M)*mm.x,Y=(vec2(dot(H0,my),dot(H1,my))/dot(H2,my)-M)*mm.x; gDot=sqrt(X*X+Y*Y);
    if(way.z<-.02){ float t=(uTop.x-o0.z)/way.z; vec3 h=o0+way*t; gOff=(h.xy-.5*(uBox.xy+uBox.zw)).yx-((M-shown.xy*.5)*mm.x+off);
      float away=lensNow.x*(1.-t*dot(way,camF)/lensNow.y); vec2 u=(camR.xy-way.xy*camR.z/way.z).yx*away*.5,v=(camU.xy-way.xy*camU.z/way.z).yx*away*.5; float p=poor2*dense;
      gBlur=sqrt(12.*(p*p*gDot*gDot+u*u+v*v)+4.*shake*shake*mm.x*mm.x); } }
  vec3 sharp,soft; float guide; path(o0,way,sharp,soft,guide);
  float x=min(sharp[c],burst>0.?(guide>=4.5?150.:20.):40.),z; vec3 y=min(soft,vec3(8)); if(isnan(x)||isinf(x)) x=0.; z=y.r+y.g+y.b; if(isnan(z)||isinf(z)) y=vec3(0); z=(y.r+y.g+y.b)/3.; o=vec4(x,z*z,1,x*x); oSoft=vec4(y,guide); }
`;

// Smooths only the light scattered in the layer and off paint, as much as it is still noisy. It works on a strip of the photo that begins at row `shift`.
const SOFTEN = `${HEAD} uniform sampler2D from, all, loose; uniform float stride, shift; out vec4 o; ivec2 down;
vec4 get(ivec2 p) { if (stride > 1.5) return texelFetch(from, p, 0); vec3 k = texelFetch(all, p + down, 0).rgb, a = texelFetch(loose, p + down, 0).rgb / k.b; float l = (a.r + a.g + a.b) / 3.; return vec4(a, max(k.g / k.b - l * l, .02 * l * l) / k.b); }
float sort(ivec2 p) { return texelFetch(loose, p + down, 0).a / texelFetch(all, p + down, 0).b; }
void main() { down = ivec2(0, int(shift + .5)); ivec2 p = ivec2(gl_FragCoord.xy), hi = min(textureSize(from, 0), textureSize(loose, 0) - down) - 1; if (p.y > hi.y) { o = vec4(0); return; } vec4 c = get(p); float g = sort(p), v = 0., vw = 0.; int step1 = int(stride + .5);
  for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) { ivec2 q = p + ivec2(x, y) * 2; if (any(lessThan(q, ivec2(0))) || any(greaterThan(q, hi))) continue; float k = float((2 - abs(x)) * (2 - abs(y))); v += k * get(q).a; vw += k; }
  float sd = 9. * sqrt(v / vw) + 1e-5, W = 0., V = 0.; vec3 sum = vec3(0);
  for (int y = -2; y <= 2; y++) for (int x = -2; x <= 2; x++) { ivec2 q = p + ivec2(x, y) * step1; if (any(lessThan(q, ivec2(0))) || any(greaterThan(q, hi))) continue; vec4 a = get(q); float dg = sort(q) - g, w = (x == 0 ? .375 : abs(x) == 1 ? .25 : .0625) * (y == 0 ? .375 : abs(y) == 1 ? .25 : .0625) * exp(-dot(abs(a.rgb - c.rgb), vec3(.3333)) / sd - dg * dg / .15); sum += w * a.rgb; W += w; V += w * w * a.a; }
  o = vec4(sum / W, V / (W * W)); }`;
// How noisy the scattered light still is in every square of 64 dots: its variance for one ray, against its brightness; in blue the same for light seen straight or mirrored.
const NOISY = `${HEAD} uniform sampler2D all, loose; out vec4 o;
void main() { ivec2 at = ivec2(gl_FragCoord.xy) * 64, most = textureSize(all, 0) - 1; float v = 0., l = 0., n = 0., u = 0., d = 0.; for (int y = 2; y < 64; y += 5) for (int x = 2; x < 64; x += 5) { ivec2 p = min(at + ivec2(x, y), most); vec4 k = texelFetch(all, p, 0); vec3 a = texelFetch(loose, p, 0).rgb / k.b; float s = k.r / k.b; u += min(max(k.a / k.b - s * s, 0.), 4.); d += min(s, 1.); float m = (a.r + a.g + a.b) / 3.; v += max(k.g / k.b - m * m, 0.); l += m; n += 1.; }
  v *= 4. / 3.; l /= n; v /= n; o = vec4(min(1., sqrt(v) / (l + .05) / 8.), min(1., sqrt(v) / 4.), min(1., sqrt(4. / 3. * u / n) / (d / n + l + .05) / 8.), 1); }`;
// What the dots of the sensor make of the light: shading of the lens, exposure, the noise of single photons and of the electronics.
const EXPOSE = `${HEAD} uniform sampler2D all, softened; uniform vec2 size, noisy; uniform vec4 flaws; uniform float dense, gain, shift, upright; uniform vec3 faults, tinted, shading; uniform uint seed; out uint result;
uvec3 mixed(uvec3 v) { v = v * 1664525u + 1013904223u; v.x += v.y * v.z; v.y += v.z * v.x; v.z += v.x * v.y; v ^= v >> 16u; v.x += v.y * v.z; v.y += v.z * v.x; v.z += v.x * v.y; return v; }
vec2 bell(uvec3 v) { vec2 u = (vec2(v.xy >> 8u) + .5) / 16777216.; return sqrt(-2. * log(u.x)) * vec2(cos(6.2831853 * u.y), sin(6.2831853 * u.y)); }
void main() { ivec2 p = ivec2(gl_FragCoord.xy); vec2 at = gl_FragCoord.xy / dense - .5, c0 = vec2(at.x / size.x - .5, (at.y - size.y / 2.) / size.x);
  float r2 = dot(c0, c0); int c = (p.x & 1) + (p.y & 1);
  float light = (texelFetch(all, p, 0).x / texelFetch(all, p, 0).b + texelFetch(softened, p - ivec2(0, int(shift + .5)), 0)[c]) * (1. - faults.y * r2) * (1. + tinted[c] * r2 * faults.x) * gain, lifted = 1. + (shading[c] - 1.) * r2 * faults.x;
  vec2 g = bell(mixed(uvec3(uvec2(p), seed))), own = bell(mixed(uvec3(uvec2(p), 7u))), row = bell(mixed(uvec3(uint(upright > .5 ? p.x : p.y), 3u, seed)));
  light = light * (1. + .008 * own.x) + g.x * sqrt(noisy.x * lifted * lifted + noisy.y * light * lifted) + row.x * flaws.x * lifted; if (own.y > 4.35) light += flaws.y * (own.y - 4.1);
  light = min(max(0., light), flaws.z); result = uint(min(65535., sqrt(floor(light / flaws.w + .5) * flaws.w) * PACK)); }`;

// ---------- the layer on the graphics chip ----------
function layerTexture(id, w, h, inner, format, type, data, linear) {
  const { gl } = chip, own = chip.layer ||= {}, t = own[id] ||= gl.createTexture(), how = linear ? gl.LINEAR : gl.NEAREST;
  gl.activeTexture(gl.TEXTURE15); gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl[inner], w, h, 0, gl[format], gl[type], data);
  for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, how], [gl.TEXTURE_MAG_FILTER, how], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
  return t;
}
// An iPhone lets a shader have sixteen pictures, so what sticks to things shares one with several sheets: 0 the grime, 1 the film,
// from 2 on how wet the cloth is, four of its values in every dot. (placeLayer still makes a picture of that by itself, which stays out of the shader.)
function stuckTogether(name, grime, film, { wet } = {}) {
  const { gl, kept } = chip, old = kept.get("stuck")?.[0], { w, h } = grime;
  if (old?.name === name) return old.t;
  if (old) gl.deleteTexture(old.t);
  const t = gl.createTexture(), sheets = 2 + (wet ? Math.ceil(wet.length / 4 / w / h) : 0), all = new Uint8Array(w * h * 4 * sheets);
  all.set(grime.grime); if (film) all.set(film, w * h * 4); if (wet) all.set(wet, w * h * 8);
  t.sheets = true; gl.activeTexture(gl.TEXTURE15); gl.bindTexture(gl.TEXTURE_2D_ARRAY, t); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
  gl.texImage3D(gl.TEXTURE_2D_ARRAY, 0, gl.RGBA8, w, h, sheets, 0, gl.RGBA, gl.UNSIGNED_BYTE, all);
  for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D_ARRAY, k, v);
  kept.set("stuck", [{ name, t }]);
  return t;
}
// No layer: an empty sheet around the phone.
const emptyLayer = ([bw, bh], thick) => ({ name: `dry ${bw} ${bh} ${thick}`, bubbles: [], surface: { nx: 4, ny: 4, dx: 1, x0: -900, y0: -900, data: new Float32Array(64), solid: [-bh / 2, -bw / 2, bh / 2, bw / 2, thick], shift: 0, split: 1e8, hmax: 0.001, slope: 0.01 } });
function placeLayer({ name, surface: S, bubbles }, own = {}) {
  name += ` ${layerKey(own)}`;
  const { gl } = chip;
  if (chip.layer?.name === name) return chip.layer;
  chip.linear ??= Boolean(gl.getExtension("OES_texture_float_linear"));
  const [rows, sheet] = layerSheet(S); layerTexture("uH", S.nx, rows, chip.linear ? "RGBA32F" : "RGBA16F", "RGBA", "FLOAT", sheet, true);
  layerTexture("uWet", S.wet ? S.nx : 1, S.wet ? S.ny : 1, "R8", "RED", "UNSIGNED_BYTE", S.wet || new Uint8Array(1), true);
  // Every texel near a bubble holds that bubble: its middle and radius.
  const near = new Float32Array(S.nx * S.ny * 4), best = new Float32Array(S.nx * S.ny).fill(1e9);
  for (const [x, y, z, r] of bubbles) {
    const m = r + 0.6 + 2 * S.dx, i0 = Math.max(0, Math.floor((x - m - S.x0) / S.dx)), i1 = Math.min(S.nx - 1, Math.ceil((x + m - S.x0) / S.dx)), j0 = Math.max(0, Math.floor((y - m - S.y0) / S.dx)), j1 = Math.min(S.ny - 1, Math.ceil((y + m - S.y0) / S.dx));
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) { const e = Math.hypot(S.x0 + i * S.dx - x, S.y0 + j * S.dx - y) - r, o = j * S.nx + i; if (e < best[o]) { best[o] = e; near.set([x, y, z, r], 4 * o); } }
  }
  layerTexture("uB", S.nx, S.ny, "RGBA32F", "RGBA", "FLOAT", near, false);
  layerExtras(S, own);
  chip.layer.name = name;
  return chip.layer;
}
// Cloth takes it up. MEASURED or textbook: wicking after Washburn, reach² = pore radius · surface tension · cos(angle) / 2 · time / viscosity.
// ASSUMED: pores of 20 µm, 0.05 N/m with the angle, room for 0.25 mm of it in the cloth, and that it spreads at most 6 mm.
const FABRICS = ["cloth", "bed", "carpet", "redcheck", "bluecheck", "plaid", "linen", "stripes", "redlines", "doily", "pinkdoily", "seat", "greenline", "smallcheck", "blanket"];
function sunkInto(result, { minutes = 0 } = {}) {
  if (result.sunk) return result.sunk;
  const S = result.surface, X = S.nx, Y = S.ny, k = 2, w = Math.ceil(X / k), h = Math.ceil(Y / k), ROOM = 0.25, dx = S.dx * k, data = S.data.slice(), rows = Math.min(Y, Math.ceil((S.split - S.y0) / S.dx));
  const flowed = layerFlow(minutes);
  const reach = Math.min(6, 1000 * Math.sqrt(20e-6 * 0.05 / 2 * flowed)), turns = Math.ceil(2.5 * (reach / dx) ** 2), top = new Float32Array(w * h), full = new Float32Array(w * h), next = new Float32Array(w * h), quick = Math.min(1, reach / 0.4) * ROOM;
  let i0 = w, i1 = 0, j0 = h, j1 = 0;
  for (let y = 0; y < rows; y++) for (let x = 0; x < X; x++) { const v = S.data[4 * (y * X + x)]; if (v > 0) { const i = x / k | 0, j = y / k | 0; top[j * w + i] += v / k / k; i0 = Math.min(i0, i); i1 = Math.max(i1, i); j0 = Math.min(j0, j); j1 = Math.max(j1, j); } }
  const before = top.slice(), edge = Math.ceil(reach / dx) + 2; i0 = Math.max(1, i0 - edge); j0 = Math.max(1, j0 - edge); i1 = Math.min(w - 2, i1 + edge); j1 = Math.min(h - 2, j1 + edge);
  const drink = () => { for (let j = j0; j <= j1; j++) for (let o = j * w + i0; o <= j * w + i1; o++) if (top[o] > 0) { const v = Math.min(top[o], Math.max(0, quick - full[o])); top[o] -= v; full[o] += v; } };
  drink();
  for (let n = 0; n < turns; n++) {
    for (let j = j0; j <= j1; j++) for (let o = j * w + i0; o <= j * w + i1; o++) next[o] = full[o] + 0.2 * (full[o - 1] + full[o + 1] + full[o - w] + full[o + w] - 4 * full[o]);
    for (let j = j0; j <= j1; j++) full.set(next.subarray(j * w + i0, j * w + i1 + 1), j * w + i0);
    drink();
  }
  const wet = new Uint8Array(X * Y), at = (a, x, y) => { const u = Math.min(w - 1.001, Math.max(0, (x + 0.5) / k - 0.5)), v = Math.min(h - 1.001, Math.max(0, (y + 0.5) / k - 0.5)), i = u | 0, j = v | 0, f = u - i, g = v - j, o = j * w + i; return (a[o] * (1 - f) + a[o + 1] * f) * (1 - g) + (a[o + w] * (1 - f) + a[o + w + 1] * f) * g; };
  const gone = before.map((v, o) => v - top[o]);
  for (let y = 0; y < rows; y++) for (let x = 0; x < X; x++) { const o = y * X + x, v = at(full, x, y); if (v > 0) wet[o] = Math.min(255, 255 * Math.min(1, v / ROOM * 1.4)); if (S.data[4 * o] > 0) { const left = S.data[4 * o] - at(gone, x, y); data[4 * o] = left - 0.03; } }
  for (let y = 1; y < rows - 1; y++) for (let x = 1; x < X - 1; x++) { const o = 4 * (y * X + x); if (data[o] > 0) { data[o + 1] -= (at(gone, x + 1, y) - at(gone, x - 1, y)) / 2 / S.dx; data[o + 2] -= (at(gone, x, y + 1) - at(gone, x, y - 1)) / 2 / S.dx; } }
  const sum = a => a.reduce((s, v) => s + v, 0) * dx * dx;
  return result.sunk = { ...result, name: `${result.name} sunk`, surface: { ...S, data, wet, slope: S.slope * 1.4 }, sink: { reach, before: sum(before), top: sum(top), inside: sum(full) } };
}
// A case stands above the glass. The simulator only knows a level top, so what lies on the lip is lifted by it and then levels out
// around it as surface tension makes it; no layer is lost or added.
const LIP = 0.9;
function overLip(result, [bw, bh, round], more, strips = null) {
  if (!more) return result;
  if (result.lipped && result.lippedFor === (strips?.name || "")) return result.lipped;
  const left1 = (x, y) => strips ? rimLeft(strips, [bw, bh, round], y - cy, x - cx) : 1;
  const S = result.surface, X = S.nx, Y = S.ny, B = S.solid, cx = (B[0] + B[2]) / 2, cy = (B[1] + B[3]) / 2, data = S.data.slice(), cells = [], first = Math.max(1, Math.ceil((S.split - S.y0) / S.dx));
  const from = new Float32Array(X * Y), H = new Float32Array(X * Y), next = new Float32Array(X * Y), edgeAt = (x, y) => { const a = Math.abs(x - cx) - bh / 2 + round, b = Math.abs(y - cy) - bw / 2 + round; return Math.hypot(Math.max(a, 0), Math.max(b, 0)) + Math.min(Math.max(a, b), 0) - round; };
  let before = 0, after = 0, hmax = S.hmax, slope = S.slope;
  // H is only how much the lip lifts it, so that the shape it came in stays as it was.
  for (let j = first; j < Y - 1; j++) for (let i = 1; i < X - 1; i++) { const o = j * X + i, h = data[4 * o]; if (!(h > 0)) continue; const e = edgeAt(S.x0 + i * S.dx, S.y0 + j * S.dx - S.shift); if (e < -9 || e > more + 0.5) continue; const t = Math.min(1, Math.max(0, (e + 0.55) / 0.5)); from[o] = LIP * t * t * (3 - 2 * t) * left1(S.x0 + i * S.dx, S.y0 + j * S.dx - S.shift); H[o] = from[o]; cells.push(o); before += h; }
  const wet = o => S.data[4 * o] > 0, spare = o => Math.max(0, S.fixed?.[o] ? 0 : H[o] - from[o] + 0.5 * S.data[4 * o]);
  for (let n = 0; n < 150; n++) {
    for (const o of cells) { let v = 0; for (const q of [o - 1, o + 1, o - X, o + X]) if (wet(q)) { const d = H[q] - H[o]; v += 0.2 * (d > 0 ? Math.min(d, spare(q)) : -Math.min(-d, spare(o))); } next[o] = H[o] + v; }
    for (const o of cells) H[o] = next[o];
  }
  // A thick run bridges the inside corner of the lip instead of stepping down it.
  for (const o of cells) { const i = o % X, j = (o - i) / X, e = edgeAt(S.x0 + i * S.dx, S.y0 + j * S.dx - S.shift); if (e < 0) H[o] = Math.max(H[o], LIP * left1(S.x0 + i * S.dx, S.y0 + j * S.dx - S.shift) * Math.exp(e / (S.fixed?.[o] ? 3 : 1.8)) * Math.min(1, S.data[4 * o] / 0.8)); }
  // Over the rounded outer rim it bends down with it.
  for (const o of cells) { const i = o % X, j = (o - i) / X, d = more - edgeAt(S.x0 + i * S.dx, S.y0 + j * S.dx - S.shift), R = 0.55, v = S.data[4 * o]; if (d < R) H[o] = LIP - R + Math.sqrt(Math.max(0, (v + R) ** 2 - (R - d) ** 2)) - v; }
  for (const o of cells) { const h = S.data[4 * o] + H[o]; data[4 * o] = h; after += h - from[o]; hmax = Math.max(hmax, h); }
  for (const o of cells) { const at = q => wet(q) ? H[q] : H[o], gx = (at(o + 1) - at(o - 1)) / 2 / S.dx, gy = (at(o + X) - at(o - X)) / 2 / S.dx; data[4 * o + 1] += gx; data[4 * o + 2] += gy; slope = Math.max(slope, S.slope + 1.5 * Math.hypot(gx, gy)); }
  result.lippedFor = strips?.name || "";
  return result.lipped = { ...result, name: `${result.name} lip`, bubbles: result.bubbles.filter(([x, y]) => y < S.split || edgeAt(x, y - S.shift) < -1.5), surface: { ...S, data, hmax, slope }, lip: { before: before * S.dx ** 2, after: after * S.dx ** 2 } };
}
// New photos stand in a whole room: all light on them and all they mirror comes from it. A version of its own, because a chip may round the old one differently as soon as its text changes.
// Its display, for new photos. Bars, or the dots of an OLED: a green one in every pixel, a red or a blue one in every other. Sizes from PANEL_LIGHT. And glass and water bend blue more than red; each dot of the sensor sees only one colour, so its ray simply takes the index of that colour.
const DOTS = `uniform float optic; uniform vec3 dotWide, dotTall;
vec3 within(vec3 c,float w,float a,float b){ return (upTo(c+.5*w,a,b)-upTo(c-.5*w,a,b))/w; }
vec3 pixels(vec2 P){ if(optic<.5) return pixels0(P);
  float k=px.y/px.x/mm.x; vec2 a=gDot*k,b=gBlur*k; float s=min(gWide,1.9/max(a.x+b.x,a.y+b.y)); a=max(a*s,2e-2); b=max(b*s,1e-2);
  vec2 uv=P/mm.x+shown.xy*.5; if(uv!=clamp(uv,vec2(0),shown.xy-.01)) return vec3(0);
  vec2 q=uv*px.y/px.x-(1.-sqrt(max(0.,1.-s*s)))*gOff*k,hi=q+.5*(a+b); ivec2 at=ivec2(floor(q-.5*(a+b))),most=textureSize(screen,0)-1; vec3 sum=vec3(0),even=vec3(0);
  for(int y=0;y<3;y++){ float Y=float(at.y+y); if(Y>=hi.y) break; for(int x=0;x<3;x++){ float X=float(at.x+x); if(X>=hi.x) break;
    vec3 t=texelFetch(screen,clamp(ivec2((vec2(X,Y)+.5)*px.z/px.y),ivec2(0),most),0).rgb,w,o=vec3(0);
    float all=(upTo(vec3(X+1.-q.x),a.x,b.x)-upTo(vec3(X-q.x),a.x,b.x)).x*(upTo(vec3(Y+1.-q.y),a.y,b.y)-upTo(vec3(Y-q.y),a.y,b.y)).x; even+=all*t;
    if(optic<1.5) o=within(X+vec3(1,3,5)/6.-q.x,dotWide.x,a.x,b.x)*within(vec3(Y+.5-q.y),dotTall.x,a.y,b.y).x*t;
    else { vec3 t2=texelFetch(screen,clamp(ivec2((vec2(X+1.,Y)+.5)*px.z/px.y),ivec2(0),most),0).rgb; bool red=(int(X)+int(Y)&1)==0; int k5=red?0:2; float one; vec2 g,r,at5=optic<2.5?vec2(.75):vec2(.5,.25),at6=optic<2.5?vec2(.25):vec2(.5,.75); /* a red dot also stands for the pixel beside it, which has none */
      g=vec2(within(vec3(X+at5.x-q.x),dotWide.y,a.x,b.x).x,within(vec3(Y+at5.y-q.y),dotTall.y,a.y,b.y).x); r=vec2(within(vec3(X+at6.x-q.x),dotWide[k5],a.x,b.x).x,within(vec3(Y+at6.y-q.y),dotTall[k5],a.y,b.y).x);
      one=r.x*r.y; o=vec3(red?one*(t.r+t2.r):0.,g.x*g.y*t.g,red?0.:one*(t.b+t2.b)); }
    sum+=o; } }
  return mix(even,sum,min(1.,fine))*gDim; }
`;
const wholeRoom = text => changed1(text, [
  ["vec3 pixels(vec2 P){", "vec3 pixels0(vec2 P){"], ["vec3 lightAt(vec2 P){", `${DOTS}vec3 lightAt(vec2 P){`],
  ["const float N_GL=1.52, PI=", "float N_GL=1.52,gTint=0.; const float PI="], ["#define N_FL uIor\n", "#define N_FL (uIor+gTint)\n"],
  ["  vec2 e0=((vec2(at2)+.5)/dense-size*.5)/size.x;", "  if(optic>.5){ N_GL+=c==0?-.0032:c==2?.0055:0.; gTint=c==0?-.0022:c==2?.0039:0.; } /* at 600, 535 and 460 nm: glass with an Abbe number of 60 (Cauchy), and water */\n  vec2 e0=((vec2(at2)+.5)/dense-size*.5)/size.x;"],
  ["vec2 far=facing*(.35+.66*rnd());", "vec2 far=facing*(.35+.66*rnd())*(N_GL-1.)/.52;"],
  // The screen lights the paint around it through the glass, and the fingers beside it; in a dark room nothing else does. The same guessed shares as in the quick renderer.
  ["alb=pow(k.rgb/max(k.a,.01),vec3(2.2))+.02*dirt; return vec3(0); }", "alb=pow(k.rgb/max(k.a,.01),vec3(2.2))+.02*dirt; return crisp?alb*.25*spill:vec3(0); }"],
  ...(text.includes("vec4 handPhoto(") ? [
    ["return (1.15*pow(k.rgb/max(k.a,.01),vec3(2.2))-alb)*(.8*uLit+.6*burst); }", "vec3 s4=1.15*pow(k.rgb/max(k.a,.01),vec3(2.2)); return (s4-alb)*(.8*uLit+.6*burst)+s4*.3*spill*exp(-max(0.,rbox(bodyAt(p),body.xy*.5,body.z))/7.); }"]] : []), // the plain phone has no hand
  // The fine drawing of the table goes past the smoothing of the light, as if it were lit evenly; the light itself falls on what is left.
  ["at=(turned*(B-off)+slid)/all+.5; n=vec3(0,0,1); F=vec3(0);", "P4=B-off,at=(turned*slack(P4)+slid)/all+.5; n=vec3(0,0,1); F=vec3(0); float lit4=unevenly(P4);"],
  ["n=normalize(vec3(v.yx+gauss()*max(.05,k.b*k.b)*.7,sqrt(max(.05,1.-dot(v,v)))));", "alb*=lit4; gFine*=lit4; v-=creased(P4); n=normalize(vec3(v.yx+gauss()*max(.05,k.b*k.b)*.7,sqrt(max(.05,1.-dot(v,v)))));"],
  ["vec3 place(vec3 p,vec3 d,float ni,out vec3 alb,out vec3 n,out vec3 F);", "vec3 place(vec3 p,vec3 d,float ni,out vec3 alb,out vec3 n,out vec3 F); vec3 gFine=vec3(0);"],
  ["alb=min(vec3(.9),1.1*pow(textureLod(surface,goesOn(at),l).rgb,vec3(2.2)));", "alb=min(vec3(.9),1.1*pow(textureLod(surface,goesOn(at),l).rgb,vec3(2.2))); gFine=alb-min(vec3(.9),1.1*pow(textureLod(surface,goesOn(at),l+3.5).rgb,vec3(2.2)));"],
  ["return place(p,d,ni,alb,n,F); }", "vec3 e=place(p,d,ni,alb,n,F); if(!crisp) return e; vec3 k=alb; alb=max(alb-gFine,vec3(0)); float x4=max(0.,rbox(p.xy-.5*(uBox.xy+uBox.zw),.5*(uBox.zw-uBox.xy),uPhone.x)),h4=max(0.,uTop.x-p.z),open4=.5+.5*x4/sqrt(x4*x4+h4*h4+.01); return e+(k-alb)*(2.*uLit+.6*burst)*open4*open4; }"],
  ["uniform vec2 taker;", `/* What only a mirror image shows. swipes: where the pattern lies, how greasy, how wavy (radians). Patterns and strengths are guesses. */
uniform vec4 swipes;
${OF_TABLE}float rubbed(vec2 B) { vec2 q = B + swipes.xy; return swipes.z * smoothstep(.4, .68, .55 * lumps(q / 26.) + .45 * lumps(vec2(q.x / 5. + q.y / 14., q.y / 32.))); } /* streaks a thumb leaves when it scrolls */
vec2 wavy(vec2 B) { vec2 q = (B + swipes.yx) / 19.; return swipes.w * 2. * vec2(lumps(q) - .5, lumps(q + 41.) - .5); }
float seamDust(vec2 B, float edge) { return smoothstep(.2, 0., abs(edge + .3)) * smoothstep(.5, .72, lumps(B * 2.6 + swipes.xy)) * min(1., swipes.z * 2.); }
/* The other half of a crack: on a lit screen real ones are pairs of lines, a dark one and a bright one beside it, where the broken edge of the glass sends out the screen's light. Seen in photos of two broken phones; its width and strength are guesses.
   G: place on the glass, 0 to 1; body: its size, mm; soft4: how unsharp the photo is there, mm. Gives how much of this spot is such an edge. */
float glint(vec2 G, vec2 body, float soft4) {
  vec2 B4 = G * body; float wide4 = .1 + .16 * lumps(B4 * .5 + swipes.xy), most4 = 0.; vec2 from4 = vec2(cos(swipes.x), sin(swipes.x));
  for (int i = 0; i < 8; i++) { float a = float(i) * .7853982; vec2 w = vec2(cos(a), sin(a)); vec4 q = textureLod(cracks, G + w * wide4 / body, 0.); vec2 n = (q.ba * 255. - 128.) / 127.; float l = length(n); if (q.r < .05 || l < .05) continue; most4 = max(most4, q.r * smoothstep(.3, .9, dot(n / l, w)) * (.45 + .55 * smoothstep(-.5, .7, dot(n / l, from4)))); }
  return most4 * smoothstep(.3, .62, lumps(B4 * 1.1 + swipes.yx)) * (1. - .8 * textureLod(cracks, G, 0.).r) / (1. + soft4 * soft4 * 12.);
}
uniform vec2 taker;`],
  ["  scr=true; vec3 dp=d.yxz,", "  if(crisp&&cover>.5&&!wet){ if(rnd()<seamDust(B,edge)){ alb=vec3(1.05,.95,.8)*.19; return vec3(0); } sl+=wavy(B); if(rnd()<rubbed(B)){ sl+=gauss()*.06; dull=true; } }\n  scr=true; vec3 dp=d.yxz,"],
  ["  float phone2=cornered(m-vec2(20,58),vec2(37,75),9.),hand=min(oval(m-vec2(60,98),vec2(21,40)),oval(m-vec2(-20,104),vec2(17,34))); hand=min(hand,min(limb(m,vec2(66,120),vec2(190,380),31.),limb(m,vec2(-26,125),vec2(-170,390),31.)));", "  float phone2=cornered(m-heldAt.xy,heldAt.zw,9.); vec2 grip=gripping(m-heldAt.xy,heldAt.zw); float hand=grip.x;"],
  ["vec4 k=textureLod(cracks,G,0.); vec2 facing=(k.ba*255.-128.)/127.;", "vec4 k=textureLod(cracks,G,0.); vec2 facing=(k.ba*255.-128.)/127.; if(cover>.5&&!wet){ vec3 l4=lightAt(P); float all4=max(l4.r,max(l4.g,l4.b)); if(all4>0.&&rnd()<.85*glint(G,body.xy,0.)*smoothstep(.03,.25,all4/max(1e-5,gDim))){ alb=vec3(.02); F=vec3(.04); return 1.55*mix(l4,vec3(all4),.75); } }"],
  ["vec4 person(vec3 d){", `/* The hand that holds the phone taking the photo, as the glass mirrors it: q from the middle of that phone, mm. x: outline of palm, knuckles and arm behind it; y: the fingertips on its back. In real photos it is about as dark as the phone: it faces the table. Which hand it is: by chance. Its shape is a guess. */
float stick4(vec2 p, vec2 a, vec2 b, float r) { vec2 d = b - a; return length(p - a - d * clamp(dot(p - a, d) / dot(d, d), 0., 1.)) - r; }
vec2 gripping(vec2 q, vec2 h) {
  q.x *= fract(swipes.x * 7.3) > .5 ? -1. : 1.; float tips = 999., low = min(h.y * .12, h.y - 62.);
  for (int i = 0; i < 4; i++) { float n = float(i), y = low + n * 18.5, far = n == 1. ? 25. : n == 2. ? 23. : n == 0. ? 19. : 13.; tips = min(tips, stick4(q, vec2(h.x + 1.5, y + 3.), vec2(h.x - far, y - 2.), n == 3. ? 6.8 : 8.2)); }
  float back = min(stick4(q, vec2(-h.x + 6., low + 14.), vec2(-h.x + 12., h.y + 4.), 17.), min(stick4(q, vec2(-h.x + 14., h.y + 2.), vec2(-h.x - 70., h.y + 300.), 29.), stick4(q, vec2(h.x - 6., low + 62.), vec2(-h.x + 20., h.y + 14.), 15.)));
  return vec2(min(back, tips), tips);
}
vec4 person(vec3 d){`],
  ["skin*5.*(.55+.45*smoothstep(0.,-14.,hand))*mix(1.,.3,smoothstep(100.,200.,m.y))", "skin*(.15+.2*smoothstep(-9.,0.,hand))"],
  ["  return vec4(paint*(.5*uLit+1.4*spill)*taker.x,solid); }", "  paint=mix(paint,skin*(.13+.15*smoothstep(-7.,0.,grip.y)),1.-smoothstep(-2.,2.,grip.y)); return vec4(paint*(.5*uLit+1.4*spill)*taker.x,solid); }"],
  ["if(flip<=.5){ m.x=-m.x; b.x=-b.x; }", "b.x-=heldAt.x-20.;"],
  ["exp(-dot(m-vec2(38,2),m-vec2(38,2))/20.)", "exp(-dot(m-itsLamp,m-itsLamp)/20.)+.1*exp(-squared((length(m)-5.)/1.3))"],
  ["uniform vec2 taker;", "uniform vec4 around, side, heldAt; uniform vec2 itsLamp; uniform vec2 lean; uniform bool oled; uniform vec2 taker;"],
  ["  alb=vec3(.0085,.0085,.012)+.03*dirt;", "  alb=(oled?vec3(.0045):vec3(.0085,.0085,.012))+.03*dirt;"], // a screen that makes its own light is blacker, and tinted when seen from the side
  ["  F+=.012; return crisp?pixels(P2):lightAt(P2); }", "  F+=oled?.004:.012; if(optic>.5&&ni>1.1) gWide=min(gWide,.5); return (crisp?pixels(P2):lightAt(P2))*(1.+side.rgb*side.w*(.5+.9*dot((gAt-size*.5)/size.x,lean))); }"],
  ["vec3 roomSeen(vec3 d){", `/* A whole room, all the way round. d: to the right, down the phone, away from its glass. around: how far it is turned, how the phone is tilted in it (cosine, sine), its brightest value (0: the old way). */
vec2 roundAt(vec3 d) { d = normalize(d); return vec2(fract(around.x + atan(d.x, -d.y * around.y - d.z * around.z) / 6.2831853), acos(clamp(d.z * around.y - d.y * around.z, -1., 1.)) / 3.14159265); }
uniform vec4 panes[32],glows[32]; uniform float reflects; /* where in the room its light comes from: patches of about equal strength, the first 20 above the horizon */
vec3 roomSeen(vec3 d){ { vec3 e=textureLod(room,roundAt(d.yxz),0.).rgb; return e*e*e*e*around.w*2.*uLit*reflects; }`],
  ["  if(!lights) return uLit*.85*(d.z>0.?1.:.2);", "  if(!lights) return vec3(0); /* every bit of the room was counted as a lamp */"],
  ["if(d.z>0.) e+=lampL()*pane(d)+tallL()*strip(d); if(taker", "if(taker"],
  ["  float rest=1.-pf; vec2 z=vec2(rnd(),rnd())*2.-1.;\n", `  float rest=1.-pf; vec2 z=vec2(rnd(),rnd())*2.-1.;
  { float many=uHeld>.5?32.:20.; int i=int(min(rnd()*many,many-1.)); vec4 r=panes[i]; vec2 s=mix(r.xy,r.zw,z*.5+.5); float a=(s.x-around.x)*2.*PI,h=s.y*PI,u=cos(h),f=sin(h)*cos(a);
    w=vec3(-(u*around.z+f*around.y),sin(h)*sin(a),u*around.y-f*around.z); return glows[i].rgb*many*sin(h)*PI*(r.w-r.y)/max(1e-5,cos(PI*r.y)-cos(PI*r.w))*2.*uLit/rest; }
`],
]);
// Lenses that are known for it: a bright light lands once more, faintly, straight across the middle of the picture. And the burst around the mirrored flash. Both as in Fast.
const withGhost = text => changed1(text, [
  ["uniform uint seed; out", `uniform uint seed; uniform vec3 ghost; uniform vec4 spot, flashForm, rays; uniform float burst, uHeld;
float wave(float t) { return cos(fract(t) * 6.2831853); }
/* What a lens that has been in a pocket scatters of the mirrored flash: the same as in Fast. */
float scattered(vec2 at) {
  vec2 s = at - spot.xy, v = flashForm.xy; float long2 = dot(v, v), d = long2 < .01 ? length(s) : flashForm.w > .5 ? min(length(s - v), length(s + v)) : length(s - v * clamp(dot(s, v) / long2, -1., 1.));
  float far = max(0., d - flashForm.z) / size.x, a = atan(s.y, s.x) / 6.2831853 + rays.x, ray = max(0., wave(a * 4.) * rays.y * .5 + wave(a * 7. + rays.z) * rays.z * .4 + wave(a * 13. + rays.w) * rays.w * .3);
  return spot.w * burst * (.00036 + .0003 * ray) / (far * far + .00002);
}
out`],
  ["lifted = 1. +", "lifted = 1.; { vec2 there = size - at; float r = length(there - spot.xy) / size.x, more = burst > 0. ? burst * spot.w * (exp(-pow(r / .0065, 4.)) + .12 * exp(-r / .012)) : 0.; if (uHeld > .5) { ivec2 q = clamp(ivec2(there * dense), ivec2(1), textureSize(all, 0) - 2); q ^= (q ^ p) & 1; vec3 k = texelFetch(all, q, 0).rgb; more += .008 * max(0., k.x / k.b - 5.); } light += (ghost[c] * more + (burst > 0. ? scattered(at) : 0.)) * gain; } lifted = 1. +"],
]);
// The camera's lens as glass (lens.js): every ray goes from its dot through all the surfaces and out into the scene. The thin lens only says where the middle of it looks.
const glassTracer = text => changed1(text, [
  ["float hueLens(int c,float r2){", `layout(std140) uniform Glass { vec4 surf[${LENS_MOST * 4}]; vec4 spots[${LENS_LINES * 3}]; vec4 blurs[${LENS_LINES * 3}]; }; uniform vec4 glassNow; uniform float glassMost; // how many surfaces; the sensor, the last surface and the pupil, mm; how far to the side the table goes
bool throughGlass(int c,inout vec3 p,inout vec3 d){
  for(int i=int(glassNow.x)-1;i>=0;i--){ vec4 g=surf[i*4],a0=surf[i*4+1],a1=surf[i*4+2],a2=surf[i*4+3]; float turn=a2[c+1],slope=0.;
    if(turn==0.||(g.x==0.&&a0.x==0.)) p+=d*((g.z-p.z)/d.z);
    else { float over=dot(p.xy,p.xy)-g.w*g.w,side=dot(d.xy,d.xy),inward=dot(p.xy,d.xy);
      if(over>0.){ float q=inward*inward-side*over; if(inward>=0.||q<0.) return false; p+=d*((-inward-sqrt(q))/side); }
      bool met=false;
      for(int j=0;j<24;j++){ float r2=dot(p.xy,p.xy),q=1.-(1.+g.y)*g.x*g.x*r2; if(q<=1e-5) return false;
        float root=sqrt(q),deep=g.x*r2/(1.+root),power=r2; slope=g.x/(2.*root);
        for(int m=0;m<9;m++){ float k=m<4?a0[m]:m<8?a1[m-4]:a2.x; slope+=float(m+2)*k*power; power*=r2; deep+=k*power; }
        float miss=g.z+deep-p.z; if(abs(miss)<3e-6||(j==23&&abs(miss)<1e-4)){ met=true; break; }
        float along=d.z-2.*slope*dot(p.xy,d.xy); if(abs(along)<1e-4) return false; p+=d*clamp(miss/along,-.3,.3); }
      if(!met) return false; }
    if(dot(p.xy,p.xy)>g.w*g.w) return false; if(turn==0.) continue;
    vec3 n=normalize(vec3(2.*slope*p.xy,-1.)); float k0=dot(n,d),k=1.-turn*turn*(1.-k0*k0); if(k0<=0.||k<=0.) return false; d=d*turn+n*(sqrt(k)-turn*k0); }
  return true; }
vec4 inTable(int c,float far,out float blur){ float f=clamp(far/glassMost,0.,1.)*${LENS_LINES - 1}.; int i=min(int(f),${LENS_LINES - 2}),n=c*${LENS_LINES}+i; f-=float(i); blur=mix(blurs[n].x,blurs[n+1].x,f); return mix(spots[n],spots[n+1],f); }
float hueLens(int c,float r2){`],
  ["poor2=poorly+cornerly*dot(e0,e0);", "poor2=poorly+cornerly*dot(e0,e0); { float own; inTable(c,length(e0)*size.x/foc,own); poor2=sqrt(max(0.,poor2*poor2-own*own)); }"], // what the glass blurs by itself isn't added twice
  ["  vec3 way=normalize(aimAt-l),o0=eye+l;", `  vec3 way=normalize(aimAt-l),o0=eye+l;
  { vec2 T=c0*lens*size.x/foc; float slant=length(T),far=min(slant,glassMost),own; vec2 u=slant>1e-6?T/slant:vec2(1,0); vec4 g=inTable(c,far,own); // the picture stands on its head: a dot that looks right lies on the left
    for(int j=0;j<16;j++){ vec3 p5=vec3(0,g.x,glassNow.y),d5=normalize(vec3(g.w*(2.*rnd()-1.),g.y+g.z*(2.*rnd()-1.)-g.x,glassNow.z-glassNow.y)); if(!throughGlass(c,p5,d5)) continue;
      p5+=d5*((glassNow.w-p5.z)/d5.z); vec2 b5=d5.xy/-d5.z,o5=vec2(-u.y*p5.x-u.x*p5.y,u.x*p5.x-u.y*p5.y),e5=vec2(-u.y*b5.x-u.x*b5.y,u.x*b5.x-u.y*b5.y)+u*(slant-far)-T;
      o0=eye+o5.x*camR-o5.y*camU; way=normalize(to/dot(to,camF)+e5.x*camR-e5.y*camU); break; } }`],
]);
// Instead of one guessed spot: what the mirrored flash leaves after bouncing inside that glass (strayLight in lens.js).
const withStray = text => changed1(text, [
  ["uniform vec3 ghost;", "uniform vec3 ghost; uniform sampler2D stray; uniform vec2 strayWide;"],
  ["more = burst > 0. ? burst * spot.w * (exp(-pow(r / .0065, 4.)) + .12 * exp(-r / .012)) : 0.;", "more = 0.;"],
  ["light += (ghost[c] * more +", "light += (textureLod(stray, gl_FragCoord.xy / strayWide, 0.)[c] + ghost[c] * more +"],
]);
// Adds up `many` rays for every dot, in strips so that no single piece of work takes long; then smooths and exposes them into `raw`.
const tracerName = ({ glass, ...rest }) => tracerBare(rest) + (glass ? "_GLASS" : ""), tracerBare = ({ edges, around, dry, cased, hand }) => edges ? `TRACE_EDGE${around ? "_ROUND" : ""}${dry ? "_DRY" : ""}${cased ? "" : "_BARE"}${hand ? "" : "_FREE"}` : around ? "TRACE_ROUND" : "TRACE";
// Rays for every dot to begin with; and how many times more than usual the noisiest places may get.
const FIRST = 4, MOST = 4, SHINE = 2, trace = { rays: 0 };
async function traceSensor(raw, tex, { glass, stray, ...values }, many, { quick = false, patient = false, going = () => {} } = {}) { // patient: a photo to be saved, nothing may cut it short
  const { gl } = chip, { w, h } = raw, full = Boolean(chip.wide ??= gl.getExtension("EXT_color_buffer_float") ? 1 : gl.getExtension("EXT_color_buffer_half_float") ? 0.5 : 0);
  if (!full) throw new Error("This graphics chip can't add up light, so it can't trace this photo.");
  const all = target("all", w, h, "RGBA16F"), loose = target("loose", w, h, "RGBA16F"), strip = quick ? h : Math.max(64, Math.ceil(1.5e6 / w)), both = [gl.COLOR_ATTACHMENT0, gl.COLOR_ATTACHMENT1], usual = chip.frame, frame = gl.createFramebuffer();
  gl.bindFramebuffer(gl.FRAMEBUFFER, frame); [all, loose].forEach((to, i) => gl.framebufferTexture2D(gl.FRAMEBUFFER, both[i], gl.TEXTURE_2D, to.t, 0)); gl.drawBuffers(both); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
  const glassAt = glass && gl.createBuffer(); // its numbers
  if (glass) { gl.bindBufferBase(gl.UNIFORM_BUFFER, 0, glassAt); gl.bufferData(gl.UNIFORM_BUFFER, glass, gl.STATIC_DRAW); }
  let stopped = false, done = 0;
  // Two pieces of work wait in line, so that the chip never stands still while the page finds out that it is done.
  const line = [], keepUp = async (most = 2) => {
    if (most) { line.push(gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0)); gl.flush(); }
    while (line.length > most) { while (!gl.isContextLost() && gl.clientWaitSync(line[0], 0, 0) === gl.TIMEOUT_EXPIRED) await new Promise(done => setTimeout(done, 1)); gl.deleteSync(line.shift()); }
    if (gl.isContextLost()) throw new Error("The graphics chip ran out of memory. Try again.");
  };
  try {
    const ray = (i, x, y, wide, high) => {
      gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE); gl.enable(gl.SCISSOR_TEST); gl.scissor(x, y, wide, high); chip.frame = frame;
      try { run(tracerName({ edges: values.knobs, around: values.around?.[3], dry: values.uDry, cased: values.more, hand: values.fist?.[3], glass }), all, tex, { ...values, uFrameF: i }); } finally { chip.frame = usual; gl.disable(gl.BLEND); gl.disable(gl.SCISSOR_TEST); }
    };
    // First a few rays everywhere; then more, only where the light is still noisy: in the layer, mostly.
    const first = quick ? many : Math.min(many, FIRST), last = many * MOST;
    for (let i = 0; i < first && !stopped; i++) {
      if (!quick && !patient && hurry && i) { stopped = true; break; }
      for (let y = 0; y < h; y += strip) { ray(i, 0, y, w, strip); if (!quick) await keepUp(); }
      done = i + 1; going(done / first / 2);
    }
    if (!quick) await keepUp(0);
    if (!quick && !stopped) {
      const nw = Math.ceil(w / 64), nh = Math.ceil(h / 64), map = target("noisy", nw, nh, "RGBA8"), seen = new Uint8Array(nw * nh * 4), wants = new Uint8Array(nw * nh);
      run("NOISY", map, { all: all.t, loose: loose.t }); gl.pixelStorei(gl.PACK_ALIGNMENT, 1); gl.readPixels(0, 0, nw, nh, gl.RGBA, gl.UNSIGNED_BYTE, seen);
      for (let n = 0; n < nw * nh; n++) { let most = 0; for (const o of [n, n - 1, n + 1, n - nw, n + nw]) if (o >= 0 && o < nw * nh) most = Math.max(most, seen[4 * o] / 255 * 8, seen[4 * o + 2] / 255 * 8 * SHINE); wants[n] = Math.min(last, Math.ceil(many * most * most)); }
      let left = 0, sent = 0, all2 = 0; for (const n of wants) all2 += Math.max(0, n - first);
      trace.rays = first + all2 / wants.length;
      for (let i = first; i < last && !stopped; i++) {
        let any = false;
        for (let y = 0; y < nh; y++) for (let x = 0; x < nw; x++) {
          if (wants[y * nw + x] <= i) continue; let end = x; while (end < nw && wants[y * nw + end] > i) end++;
          ray(i, x * 64, y * 64, (end - x) * 64, 64); any = true; left += end - x; sent += end - x; x = end;
          if (left > 350) { left = 0; await keepUp(); going(0.5 + sent / all2 / 2); if (hurry && !patient) { stopped = true; y = nh; break; } }
        }
        if (!any) break;
      }
      await keepUp(0); going(1);
    }
  } finally { chip.frame = usual; gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.deleteFramebuffer(frame); if (glass) gl.deleteBuffer(glassAt); }
  const astray = !quick && !stopped && stray && await stray, strayMap = glass && gl.createTexture();
  if (glass) { // the light is the same for every dot of a block, so four numbers of half precision each are enough
    const { light = new Float32Array(3), w: sw = 1, h: sh = 1 } = astray || {}, four = new Float32Array(sw * sh * 4); for (let i = 0; i < sw * sh; i++) four.set(light.subarray(i * 3, i * 3 + 3), i * 4);
    gl.activeTexture(gl.TEXTURE15); gl.bindTexture(gl.TEXTURE_2D, strayMap); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, sw, sh, 0, gl.RGBA, gl.FLOAT, four);
    for (const [what, how] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, what, how);
    values.strayWide = [sw * 8, sh * 8];
  }
  // Smoothing and exposing go in strips that overlap by as far as the smoothing reaches, so that this needs little memory.
  const reach = 64, part = Math.min(h, 1024), tall = Math.min(h, part + 2 * reach);
  for (let y = 0; y < h; y += part) {
    const shift = Math.max(0, y - reach); let from = target("soft1", w, tall, "RGBA16F");
    for (const [i, stride] of [1, 2, 4, 8, 16].entries()) { const to = target(`soft${i & 1}`, w, tall, "RGBA16F"); run("SOFTEN", to, { from: i ? from.t : target("soft1", w, tall, "RGBA16F").t, all: all.t, loose: loose.t }, { stride, shift }); from = to; }
    gl.enable(gl.SCISSOR_TEST); gl.scissor(0, y, w, part);
    try { run(glass ? "EXPOSE_GLASS" : values.around?.[3] && (values.ghost?.[1] || values.burst > 0) ? "EXPOSE_GHOST" : "EXPOSE", raw, { all: all.t, softened: from.t, ...(glass && { stray: strayMap }) }, { ...values, shift }); } finally { gl.disable(gl.SCISSOR_TEST); }
    if (!quick) await chipDone();
  }
  if (glass) gl.deleteTexture(strayMap);
  return { hurried: stopped };
}
