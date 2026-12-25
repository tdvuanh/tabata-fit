// Mô hình cơ thể 3D trong app, tách từ trang mẫu (mo-hinh-3d/index.html). rig.js và moves.js chép nguyên từ đó.
// Cả app dùng chung một bản: canvas được gắn vào màn đang mở, rời màn thì ngừng vẽ.
import * as T from 'three';
import {OrbitControls} from 'three/examples/jsm/controls/OrbitControls.js';
import {makeRig,between} from './rig.js';
import {POSES,muscles} from './moves.js';
T.ColorManagement.enabled=false;
const D=Math.PI/180,calm=matchMedia('(prefers-reduced-motion:reduce)');

// ---------- shader: trộn quaternion kép để khớp gập sâu không bị xẹp như trộn ma trận thường
const N=25,VS=`precision highp float;precision highp int;
uniform mat4 projectionMatrix,modelViewMatrix;uniform vec4 qr[${N}],qd[${N}];uniform float flat_,grow;uniform sampler2D st;
in vec3 position,normal;in vec4 dir,ji,jw;in vec2 id;
out vec3 vN,vR,vD,vV;out vec4 vC;out float vT,vA;flat out float vI;
vec3 rot(vec4 q,vec3 v){return v+2.*cross(q.xyz,cross(q.xyz,v)+q.w*v);}
void main(){vec3 p=position;ivec4 j=ivec4(ji+.5);vec4 b=qr[j.x],r=b*jw.x,d=qd[j.x]*jw.x;
 for(int k=1;k<4;k++){float w=jw[k]*(dot(qr[j[k]],b)<0.?-1.:1.);r+=qr[j[k]]*w;d+=qd[j[k]]*w;}
 float l=length(r);r/=l;d/=l;
 vec3 x=rot(r,p)+2.*(r.w*d.xyz-d.w*r.xyz+cross(r.xyz,d.xyz));
 x+=rot(r,normal)*grow;
 if(flat_>.5){x.xz+=vec2(-.32,-.38)*x.y;x.y=0.;}
 vI=floor(id.x+.5);vC=texelFetch(st,ivec2(int(vI),0),0);vN=rot(r,normal);vR=p;vD=dir.xyz;vT=dir.w;vA=id.y/255.;
 vV=x;vec4 e=modelViewMatrix*vec4(x,1.);if(grow>0.)e.xyz*=1.+.01/length(e.xyz);gl_Position=projectionMatrix*e;}`;
const FS=`precision highp float;uniform vec3 cam,ct,eye;uniform float mode,noHead;uniform vec3 fl;
in vec3 vN,vR,vD,vV;in vec4 vC;in float vT,vA;flat in float vI;out vec4 o;
float h(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float ns(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h(i),h(i+vec3(1,0,0)),f.x),mix(h(i+vec3(0,1,0)),h(i+vec3(1,1,0)),f.x),f.y),mix(mix(h(i+vec3(0,0,1)),h(i+vec3(1,0,1)),f.x),mix(h(i+vec3(0,1,1)),h(i+vec3(1,1,1)),f.x),f.y),f.z);}
void main(){
 bool ghost=vC.a<.8;if(vC.a<.2||(mode==1.)!=ghost)discard;
 if(noHead>.5&&vI<2.5&&vR.y>1.485&&(vR.y>1.53||vR.z>.02))discard;
 if(mode==3.){o=vec4(fl,1.);return;}
 if(mode==2.){o=vec4((vI+1.)/255.,0.,0.,1.);return;}
 vec3 n=normalize(vN),v=normalize(cam-vV);if(dot(n,v)<0.)n=-n;
 float fr=1.-max(dot(n,v),0.);
 if(ghost){o=vec4(vec3(.93,.9,.86),.04+.4*fr*fr*fr);return;}
 float t=smoothstep(.15,.85,vT);vec3 c=pow(vC.rgb,vec3(2.2));bool mus=vI>3.5;
 if(mus){vec3 q=vR-vD*dot(vR,vD);float a=dot(vR,vD),z=length(cam-vV);
  float f=ns(q*620.+vD*a*22.)*.6+ns(q*1500.+vD*a*30.)*.4;
  f=mix(.5,f,clamp(1.5-z*.42,.12,1.));
  c*=.86+.28*f;c=mix(c,vec3(.74,.66,.54)*(.8+.4*f),t*.92);}
 else if(vI>2.5){float e=length(vec2(abs(vR.x)-eye.x,vR.y-eye.y));c=vR.z<eye.z?vec3(.8):e<.0024?vec3(.01):mix(vec3(.13,.06,.025),vec3(.8),smoothstep(.0056,.0062,e));}
 else c*=.93+.14*ns(vR*260.);
 float ao=mix(.2,1.,pow(clamp(vA*1.25,0.,1.),1.15));
 vec3 cz=normalize(vec3(cam.x-ct.x,0.,cam.z-ct.z)),cx=vec3(cz.z,0.,-cz.x);
 #define LT(a,b,c) normalize(cx*a+vec3(0,b,0)+cz*c)
 vec3 L=LT(.75,.85,.62),B=LT(-.8,.3,-.6),S=LT(-.7,.05,.6);
 float k=max((dot(n,L)+.25)/1.25,0.);
 vec3 li=vec3(1.12,1.04,.95)*k*k*1.15+vec3(.2,.26,.27)*(.55+.45*n.y)+vec3(.13,.17,.18)*max(dot(n,S),0.)+vec3(.3,.55,.54)*max(dot(n,B),0.);
 float sp=pow(max(dot(n,normalize(L+v)),0.),mus?38.:22.)*(mus?.16+.1*t:.07);
 c=c*li*ao+sp*ao+vec3(.1,.26,.25)*pow(fr,3.5)*ao;
 o=vec4(pow(c,vec3(1./2.2)),1.);}`;

// lớp vỏ "khối cơ": tô phẳng như tranh vẽ, nét mảnh ở ranh giới hai nhóm cơ (vT là khoảng cách tới ranh giới)
const FSK=`precision highp float;uniform vec3 cam,ct,eye;uniform float mode;uniform vec3 fl;
in vec3 vN,vR,vD,vV;in vec4 vC;in float vT,vA;flat in float vI;out vec4 o;
void main(){
 if(vC.a<.2)discard;
 if(mode==3.){o=vec4(fl,1.);return;}
 if(mode==2.){o=vec4((vI+1.)/255.,0.,0.,1.);return;}
 vec3 line=vec3(.2,.2,.27);if(mode==4.){o=vec4(line,1.);return;}
 vec3 n=normalize(vN),v=normalize(cam-vV);if(dot(n,v)<0.)n=-n;
 float d=vT*.0127;
 vec3 cz=normalize(vec3(cam.x-ct.x,0.,cam.z-ct.z)),cx=vec3(cz.z,0.,-cz.x),L=normalize(cx*.75+vec3(0,.95,0)+cz*.55);
 // ánh sáng kiểu tượng: một đèn chính lệch bên, nền trời dịu, rãnh sẫm và gờ sáng lấy từ vA
 float k=dot(n,L),fr=1.-max(dot(n,v),0.),cv=vA/.72;
 vec3 a=vC.rgb;bool ball=vI==3.&&vA>.96;if(vI<3.5&&!ball)a*=vec3(1.02,.935,.9);
 if(vI==3.&&vR.z>.03){vec2 e=vec2(abs(vR.x)-eye.x,vR.y-eye.y);
  if(ball){float r=length(e-vec2(-.0003,.0004));vec3 ir=mix(vec3(.2,.115,.07),vec3(.5,.33,.2),smoothstep(.003,-.005,e.y)*.8);
   ir=mix(ir,vec3(.13,.08,.06),smoothstep(.0048,.0062,r));ir=mix(vec3(.05,.035,.035),ir,smoothstep(.0024,.003,r));
   a=mix(ir,vec3(.98,.965,.94),smoothstep(.0059,.0066,r));a*=mix(.45,1.,smoothstep(.0066,.0022,e.y));a=mix(a,vec3(1.),smoothstep(.0013,.0008,length(vec2(vR.x*sign(eye.x)-sign(vR.x)*eye.x-.0021,e.y-.0024))));}
  else{// lông mày và môi tô nhẹ, theo toạ độ lúc đứng yên
   float m=(e.x+.0185)/.043,by=e.y-(.0165+.0052*sin(clamp(m,0.,1.)*2.5)-.0022*m),bw=mix(.0046,.0016,clamp(m,0.,1.));
   a=mix(a,vec3(.3,.22,.19),.85*smoothstep(bw,bw-.0026,abs(by))*smoothstep(-.04,.24,m)*smoothstep(1.03,.85,m));
   float u=abs(vR.x)/.0262,q=max(1.-u*u,0.),y=vR.y-(1.5184+.0022*u*u);
   a=mix(a,vec3(.84,.54,.48),.38*smoothstep(0.,.0016,min(.0105*q-.0012*exp(-u*u*60.)-y,y+.0118*q))*smoothstep(1.,.9,u));}}
 vec3 c=a*(vec3(.74,.725,.76)+vec3(.09,.09,.06)*n.y+vec3(.46,.44,.37)*smoothstep(-.2,1.,k));
 c*=mix(vec3(.45,.42,.54),vec3(1.),clamp(cv,0.,1.));c+=.32*max(cv-1.,0.)*a;
 c+=.13*pow(max(dot(n,normalize(L+v)),0.),26.)*clamp(cv,0.,1.);c*=1.-.35*fr*fr*fr;
 float w=max(fwidth(d),.00005);c=mix(c*.62,c,smoothstep(.0003,.0003+w*1.5,d));if(ball)c=a*(.9+.14*k);
 o=vec4(c,1.);}`;

// ---------- dựng cảnh
const rd=new T.WebGLRenderer({antialias:true,alpha:true,powerPreference:'high-performance'}),el=rd.domElement;
rd.outputColorSpace=T.LinearSRGBColorSpace;rd.setPixelRatio(Math.min(devicePixelRatio,2));rd.autoClear=false;rd.setClearColor(0,0);
el.style.cssText='position:absolute;inset:0;width:100%;height:100%;display:block';
const cam=new T.PerspectiveCamera(26,1,.05,30),oc=new OrbitControls(cam,el);
oc.enableDamping=true;oc.dampingFactor=.12;oc.minDistance=.45;oc.maxDistance=8;oc.enablePan=false;
let need=true,fly=null;oc.addEventListener('change',()=>need=true);el.addEventListener('webglcontextrestored',()=>need=true);
const tex=()=>{const d=new Uint8Array(256*4);return {d,t:new T.DataTexture(d,256,1)}},body=tex(),skin=tex(),V4=w=>({value:[...Array(N)].map(()=>new T.Vector4(0,0,0,w))});
const U={noHead:{value:1},cam:{value:new T.Vector3()},ct:{value:oc.target},eye:{value:new T.Vector3()},fl:{value:new T.Color(0x0b0c0f)}};
// mode: 0 phần đặc, 1 phần trong suốt, 2 mã số để chạm, 3 bóng đổ, 4 viền ngoài (mặt sau phồng ra một chút)
const mat=(L,mode,x)=>new T.RawShaderMaterial({glslVersion:T.GLSL3,vertexShader:VS,fragmentShader:L===skin?FSK:FS,uniforms:{...U,qr:L.qr,qd:L.qd,st:{value:L.t},mode:{value:mode},flat_:{value:mode===3?1:0},grow:{value:mode===4?.0011:0}},side:T.DoubleSide,...x});
for(const L of [body,skin])L.qr=V4(1),L.qd=V4(0),L.m=[mat(L,0),mat(L,1,{transparent:true,depthWrite:false}),mat(L,2),mat(L,3,{depthWrite:false}),mat(L,4,{side:T.BackSide})];
const scene=new T.Scene(),ids={};
let M,rig,bind,cur=null,keys=null,amt=0,play=false,clock=0,last=0,layer=0,sel=null,host=null,raf=0,on={};

const get=async u=>{const r=await fetch('body/'+u);if(!r.ok)throw Error(u+' '+r.status);return r};
async function loadMesh(file,M,L,onProgress){
  // mesh.json, skin.json: lưới nhị phân nén gzip, viết dạng base64
  const txt=new Uint8Array(M.file),rs=(await get(file)).body.getReader();let n=0;
  for(;;){const {done,value}=await rs.read();if(done)break;txt.set(value,n);n+=value.length;onProgress?.(n/M.file)}
  const b64=JSON.parse(new TextDecoder().decode(txt)).gzip_base64,bs=Uint8Array.from(atob(b64),c=>c.charCodeAt(0));
  const buf=new Uint8Array(await new Response(new Blob([bs]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer());
  if(buf.length!==M.size)throw Error('Thiếu dữ liệu');
  // mỗi thành phần là một luồng byte riêng, lưu hiệu số với đỉnh liền trước (xem build.mjs)
  const nv=M.nv,mv=M.midV,ex=nv-mv,tot=nv+ex,nt3=M.nt;let at=0;
  const idx=new Uint32Array(nt3*3);for(let B=0;B<3;B++)for(let c=0;c<3;c++)for(let i=0;i<nt3;i++)idx[i*3+c]|=buf[at++]<<8*B;
  let hi=0;for(let i=0;i<idx.length;i++){const c=idx[i];idx[i]=hi-c;if(!c)hi++}
  const get1=(out,k,s,bytes,mul=1)=>{const o=at;at+=nv*bytes;let v=0;for(let i=0;i<nv;i++){let z=buf[o+i];if(bytes>1)z|=buf[o+nv+i]<<8;v+=z&1?-(z+1)/2:z/2;out[i*s+k]=v*mul}};
  const pos=new Uint16Array(nv*3),dir=new Int8Array(nv*4),ji=new Uint8Array(nv*4),jw=new Uint8Array(nv*4),id=new Uint8Array(nv*2);
  for(let k=0;k<3;k++)get1(pos,k,3,2);for(let k=0;k<4;k++)get1(dir,k,4,1,k<3?L===skin?2:4:8);for(let k=0;k<4;k++)get1(ji,k,4,1);for(let k=0;k<3;k++)get1(jw,k,4,1,4);get1(id,0,2,1);get1(id,1,2,1,8);
  for(let i=0;i<nv;i++)jw[i*4+3]=Math.max(0,252-jw[i*4]-jw[i*4+1]-jw[i*4+2]);
  // nửa phải = soi gương nửa trái: hoành độ đổi dấu, chỉ số đoạn +10, đảo chiều tam giác
  const wide=(a,k,f)=>{const b=new a.constructor(tot*k);b.set(a);b.set(a.subarray(mv*k),nv*k);if(f)for(let i=nv*k;i<tot*k;i+=k)f(b,i);return b};
  const P=new Float32Array(tot*3),lo=M.lo,sc=M.sc;
  for(let i=0;i<tot;i++){const s=i<nv?i:i-ex;P[i*3]=(lo[0]+pos[s*3]*sc)*(i<nv?1:-1);P[i*3+1]=lo[1]+pos[s*3+1]*sc;P[i*3+2]=lo[2]+pos[s*3+2]*sc}
  const nt=idx.length/3,mt=M.midT,I=new Uint32Array((nt+nt-mt)*3);I.set(idx);
  for(let i=mt,o=nt*3;i<nt;i++,o+=3){I[o]=idx[i*3]+ex;I[o+1]=idx[i*3+2]+ex;I[o+2]=idx[i*3+1]+ex}
  const geo=new T.BufferGeometry(),A=(k,a,s,z)=>geo.setAttribute(k,new T.BufferAttribute(a,s,z));
  geo.setIndex(new T.BufferAttribute(I,1));A('position',P,3);
  const dr=wide(dir,4,(b,i)=>b[i]=-b[i]);A('dir',dr,4,true);
  // vỏ ghi sẵn pháp tuyến trong kênh dir, lưới chi tiết thì dir là hướng thớ cơ nên phải tính
  if(L===skin)geo.setAttribute('normal',new T.InterleavedBufferAttribute(new T.InterleavedBuffer(dr,4),3,0,true));else geo.computeVertexNormals();
  A('ji',wide(ji,4,(b,i)=>{for(let k=i;k<i+4;k++)if(b[k]>4)b[k]+=10}),4);
  A('jw',wide(jw,4),4,true);A('id',wide(id,2),2);
  L.mesh=new T.Mesh(geo,L.m[0]);L.mesh.frustumCulled=false;L.mesh.visible=false;scene.add(L.mesh)}
// ---------- tư thế: các mốc của bài, nội suy theo amt rồi đưa vào shader dưới dạng quaternion kép
const REST={p:[0,.8603,-.0049],l:{G:[0,0,0],O:0},a:{U:[0,0,0],F:2,t:75,g:.15}};
const seg=k=>{const i=M.seg.indexOf(k[0]);return k.length>1?i+M.seg.length-5:i};
let now={};
function at(x){if(!keys||keys.length<2)return rig.solve(keys?between(keys[0],keys[0],0):REST);
  const n=keys.length-1,u=Math.min(n-1e-6,x*n),i=Math.floor(u),t=u-i,P=POSES[cur.slug],H=Math.PI/2;
  const e=!(P.m??(n===2&&!P.c))?.5-.5*Math.cos(Math.PI*t):P.c||i&&i<n-1?t:i?Math.sin(H*t):1-Math.cos(H*t),q=between(keys[i],keys[i+1],e,P.sl),W=rig.solve(q);
  if(P.tr){W.tr=q.p[2];for(const k in rig.p)W[k].o.z-=W.tr}return W}
function pose(){
  now=at(amt);
  // lưới chi tiết gốc ở thế đứng thẳng, vỏ gốc ở thế dang tay (M.bind)
  for(const k in rig.p){const {q,o,p}=now[k],i=seg(k),b=bind[k];
    for(const [L,g,c] of [[body,q,p],[skin,q.clone().multiply(b.q.clone().conjugate()),b.o]]){const t=o.clone().sub(c.clone().applyQuaternion(g)),d=new T.Quaternion(t.x/2,t.y/2,t.z/2,0).multiply(g);
      L.qr.value[i].set(g.x,g.y,g.z,g.w);L.qd.value[i].set(d.x,d.y,d.z,d.w)}}
  props.forEach(f=>f(now));need=true}

// ---------- dụng cụ: khối đơn giản, đặt theo tay chân ở mỗi khung hình
const gear=new T.Scene(),props=[],GEO={box:new T.BoxGeometry(1,1,1),cyl:new T.CylinderGeometry(1,1,1,24),ball:new T.SphereGeometry(1,40,24),ring:new T.TorusGeometry(.045,.012,10,24)};
gear.add(new T.HemisphereLight(0xffffff,0x5a7a78,2.2));const sun=new T.DirectionalLight(0xffffff,1.8);sun.position.set(2,4,3);gear.add(sun);
const MAT=Object.fromEntries(Object.entries({iron:0x39424a,pad:0x2b3a42,wood:0xb9c7c5,band:0xf2c230,ball:0x6fb7c9}).map(([k,c])=>[k,new T.MeshLambertMaterial({color:c})])),YY=new T.Vector3(0,1,0),V=(x,y,z)=>new T.Vector3(x,y,z);
const add=(g,m,s)=>{const o=new T.Mesh(GEO[g],MAT[m]);if(s)o.scale.set(...s);gear.add(o);return o};
const rod=(m,r)=>{const o=add('cyl',m);return (a,b)=>{const d=b.clone().sub(a),l=d.length()||1e-4;o.position.copy(a).addScaledVector(d,.5);o.scale.set(r,l,r);o.quaternion.setFromUnitVectors(YY,d.divideScalar(l))}};
const bell=()=>{const h=rod('iron',.014),a=rod('iron',.047),b=rod('iron',.047);return (c,d)=>{const p=t=>c.clone().addScaledVector(d,t);h(p(-.08),p(.08));a(p(.055),p(.12));b(p(-.055),p(-.12))}};
const mid=W=>W.grip('').add(W.grip('r')).multiplyScalar(.5);
const REF={hl:W=>W.grip(''),hr:W=>W.grip('r'),Al:W=>W.O.o,Ar:W=>W.Or.o,Kl:W=>W.G.o.clone().lerp(W.S.o,.82),Kr:W=>W.Gr.o.clone().lerp(W.Sr.o,.82)};
const MAKE={
  db:()=>{const l=bell(),r=bell();return W=>{l(W.grip(''),W.axis(''));r(W.grip('r'),W.axis('r'))}},
  dbl:()=>{const l=bell();return W=>l(W.grip(''),W.axis(''))},
  one:g=>{const b=bell();return W=>b(mid(W),g?YY.clone().applyQuaternion(W.T.q):W.dir('').add(W.dir('r')).normalize())},
  kb:()=>{const s=add('ball','iron',[.085,.085,.085]),h=add('ring','iron');return W=>{const c=mid(W),d=W.dir('').add(W.dir('r')).normalize();h.position.copy(c).addScaledVector(d,.02);h.quaternion.setFromUnitVectors(YY,d);s.position.copy(c).addScaledVector(d,.13)}},
  hipdb:()=>{const b=bell();return W=>b(W.pt('P',V(0,.93,.135)),V(1,0,0).applyQuaternion(W.P.q))},
  bar:(y,z)=>{const r=rod('iron',.017);r(V(-.85,y,z),V(.85,y,z))},
  bars:(y,x,l=.8)=>{for(const s of x?[x,-x]:[0])rod('iron',.019)(V(s,y,-l/2),V(s,y,l/2))},
  box:(x,y,z,w,h,d)=>{add('box',w<.1||h<.06||d<.06&&w<.5?'iron':h>1?'wood':'pad',[w,h,d]).position.set(x,y,z)},
  slant:(r,y)=>{const q=new T.Quaternion().setFromAxisAngle(V(1,0,0),r*D),up=YY.clone().applyQuaternion(q),bk=V(0,0,-1).applyQuaternion(q),c=V(0,y,0).addScaledVector(up,.32).addScaledVector(bk,.15),o=add('box','pad',[.3,.86,.06]);o.position.copy(c);o.quaternion.copy(q);
    add('box','pad',[.3,.06,.36]).position.set(0,y-.14,.06);rod('iron',.03)(c.clone(),V(0,0,c.z));rod('iron',.03)(V(0,y-.14,.12),V(0,0,.12))},
  pad:r=>{const a=(r??45)*D,up=V(0,Math.cos(a),Math.sin(a)),fw=V(0,-Math.sin(a),Math.cos(a)),c=V(0,r?.72:.85,r?-.12:0).addScaledVector(up,r?.36:-.14).addScaledVector(fw,r?.18:.17),o=add('box','pad',[.34,.32,.07]);o.position.copy(c);o.rotation.x=a;rod('iron',.03)(c,V(0,0,c.z))},
  band:(a,b)=>{const r=rod('band',.008),g=k=>Array.isArray(k)?(p=>()=>p)(V(...k)):REF[k],A=g(a),B=g(b);return W=>r(A(W),B(W))},
  rope:()=>{const n=18,r=[...Array(n)].map(()=>rod('band',.006));return W=>{const a=W.grip(''),b=W.grip('r'),w=clock/.5*Math.PI*2,p=i=>{const t=i/n,s=Math.sin(Math.PI*t)**.6;return a.clone().lerp(b,t).add(V(Math.cos(Math.PI*t)*.12*s,-Math.cos(w)*s*1.03+.04,Math.sin(w)*s*1.03))};for(let i=0;i<n;i++)r[i](p(i),p(i+1))}},
  ball:()=>{const o=add('ball','ball',[.27,.27,.27]);return W=>o.position.set(0,.27,W.O.o.z+.03)},
  towel:()=>{const o=add('box','wood',[.36,.012,.3]);return W=>o.position.set(0,.006,W.O.o.z+.05)},
  wheel:()=>{const o=rod('iron',.12),h=rod('iron',.014);return W=>{const c=mid(W),z=c.z;h(V(-.2,c.y,z),V(.2,c.y,z));o(V(-.03,c.y,z),V(.03,c.y,z))}},
  plate:()=>{const o=rod('iron',.17);return W=>{const c=W.pt('T',V(0,1.26,-.12)),d=V(0,0,-1).applyQuaternion(W.T.q);o(c,c.clone().addScaledVector(d,.045))}},
  san:g=>{const n=Math.ceil(1.1/g),o=[...Array(2*n+1)].map(()=>add('box','wood',[.7,.004,.018]));return W=>o.forEach((b,i)=>{const z=(i-n)*g-W.tr%g;b.position.set(0,.002,z);b.scale.x=.7*Math.max(.001,Math.min(1,(1.15-Math.abs(z))*4))})},
  belt:()=>{const o=rod('iron',.13),r=rod('band',.006);return W=>{const c=W.pt('P',V(0,.9,.14)),e=c.clone().add(V(0,-.42,.06));r(c,e);o(e.clone().add(V(0,0,-.02)),e.clone().add(V(0,0,.02)))}}};
function setGear(){for(const o of [...gear.children])if(o.isMesh)gear.remove(o);props.length=0;for(const [k,...a] of POSES[cur?.slug]?.x||[]){const f=MAKE[k](...a);if(f)props.push(f)}}

// ---------- màu và ẩn hiện của từng cơ nằm trong một ảnh 256x1; alpha 255 đặc, 128 trong suốt, 0 ẩn
const hex=c=>[c>>16,c>>8&255,c&255],PAL={bone:0xe6dcc6,cart:0xb9cfd0,conn:0xe2d6bf,eye:0xffffff};
// màu pastel của từng mảng, khoá theo cơ đại diện; M.reg (từ skin.mjs) cho biết cơ nào gộp vào mảng nào
const CREAM=0xf6f3d9,PASTEL={4:0xfcc6a4,7:0xb9ecfb,12:0xb4eeb4,13:0xb4eeb4,14:0xb4eeb4,16:0xfcc6a4,20:0xf98d86,21:0xf98d86,22:0xf98d86,23:0xe6b0e2,30:0xf4d0f7,37:0xf98d86,38:0xb4eeb4,41:0xa9dcfb,42:0x7f9fea,44:0xb9ecfb,46:0xf98d86,50:0xa9dcfb,53:0xfcc6a4,64:0x9a94ee,65:0x9a94ee,70:0xf4d0f7,73:0xf98d86,74:0xa9dcfb,75:0xa9dcfb,76:0xa9dcfb,79:0x7f9fea,83:0xb4eeb4,84:0xfcc6a4,86:0xe6b0e2,87:0xb9ecfb,89:0xb9ecfb,91:0xfcc6a4,95:0xfcc6a4,96:0x7f9fea};
const blend=(a,b,t)=>hex(a).reduce((s,x,k)=>s*256+Math.round(x+(hex(b)[k]-x)*t),0);
const regOf=i=>M.reg.find(r=>r.includes(i));
const ROLE={m:0xf0483f,p:0xffa63d};
let ghosts=false;
function paint(){
  ghosts=false;
  const hot=new Map();
  if(sel)M.parts.forEach((p,i)=>{if(sel.g?p.g===sel.g:i===sel.i)hot.set(i,ROLE.m)});
  else if(cur){const mu=muscles(cur);for(const r of 'pm')for(const n of mu[r])hot.set(ids[n],ROLE[r])}
  // cơ chính nằm dưới lớp khác thì cho lớp che nó trong đi
  const veil=!sel&&cur?cur.muscle==='Lower Back'?['Cơ lưng rộng','Cơ răng sau dưới','Cơ thang dưới','Gân và cân']:cur.group==='neck'?['Cơ bám da cổ']:[]:[];
  // cơ nằm sâu không có mặt trên vỏ thì chuyển sang lưới chi tiết để thấy được
  const face=!!sel&&(sel.g||M.parts[sel.i].g)==='Mặt',lone=!!sel&&(face||!sel.g&&M.parts[sel.i].y>1&&regOf(sel.i)?.[0]!==sel.i),lv=layer||(lone?1:0);
  if(lv&&!body.mesh)detail();
  const full=lv&&body.mesh,rest=c=>hot.size?blend(c,CREAM,.82):c;
  const deep=sel?Math.max(...[...hot.keys()].map(i=>M.parts[i].y)):0;
  M.parts.forEach((p,i)=>{let c=PAL[p.k],a=255;
    if(p.k==='mus'){c=hot.has(i)?hot.get(i):rest(PASTEL[regOf(i)?.[0]]??CREAM);if(p.g==='Mặt'&&!face)a=0;else if(!hot.has(i))a=p.y<lv?0:p.y<deep||veil.includes(p.n)?128:255}
    else if(p.k==='eye')a=0;
    else if(p.k==='conn')a=lv>1?0:deep>1||veil.includes(p.n)?128:255;
    if(a===128&&full)ghosts=true;body.d.set([...hex(c),a],i*4);
    // trên vỏ: 0 là xương và gân, 3 là đầu, còn lại là cơ đại diện của mảng; cơ chính được ưu tiên hơn cơ phụ
    const r=(M.reg.find(r=>r[0]===i)||[]).map(k=>hot.get(k)).filter(x=>x!=null),on=r.includes(ROLE.m)?ROLE.m:r[0];
    skin.d.set([...hex(on??(PASTEL[i]!=null?rest(PASTEL[i]):CREAM)),full?(i===3&&lv<4&&!face?255:0):255],i*4)});
  body.t.needsUpdate=true;U.noHead.value=lv<4&&!face?1:0;if(body.mesh)body.on=!!full;skin.on=!full||lv<4&&!face;
  skin.t.needsUpdate=true;need=true}// lưới chi tiết nặng nên chỉ tải khi cần tới
let busy=null;
function detail(){busy??=(on.busy?.(true),loadMesh('mesh.json',M,body).then(paint).catch(e=>{busy=null;console.error(e);on.error?.()}).finally(()=>on.busy?.(false)))}

// ---------- góc nhìn
function view(deg,y=.84,dist,w=1.02,h=2.25,c){
  const f=2*Math.tan(13*D),d=dist?dist/Math.min(1,cam.aspect*1.3):Math.max(h/f,w/f/cam.aspect)+(c?.3:0),b=new T.Vector3(c?.x||0,y,c?.z||0);
  const c0=new T.Spherical().setFromVector3(cam.position.clone().sub(oc.target)),c1=new T.Spherical(d,(c?80:86)*D,deg*D);
  let dt=c1.theta-c0.theta;dt-=2*Math.PI*Math.round(dt/2/Math.PI);fly={t:skin.mesh&&!calm.matches?0:1,c0,c1,dt,a:oc.target.clone(),b};need=true}
const FOCUS={'Ngực':[0,1.3,1.5],'Vai':[25,1.32,1.7],'Lưng trên':[180,1.25,1.9],'Lưng dưới':[180,1.1,2],'Cánh tay':[35,1.2,1.9],'Cẳng tay':[20,1,1.9],'Bàn tay':[10,.8,1.6],'Bụng':[15,1.1,1.7],'Mông':[160,.9,1.7],'Gập hông':[10,.85,2],'Đùi trước':[12,.68,1.9],'Đùi trong':[0,.7,1.8],'Đùi sau':[180,.68,1.9],'Cẳng chân':[150,.32,1.6],'Bàn chân':[35,.1,1.1],'Cổ':[25,1.5,1.4],'Mặt':[10,1.6,1]};
const focus=(g,deg)=>view(deg??FOCUS[g][0],FOCUS[g][1],FOCUS[g][2]);
// khung nhìn ôm vừa cả bài: gom vị trí khớp ở mọi mốc rồi tính khoảng cách máy quay
function fit(){
  const P=POSES[cur.slug],b=new T.Box3(),r=V(Math.cos(P.v*D),0,-Math.sin(P.v*D));let w=0,pts=[];
  for(let i=0;i<=8;i++){const W=at(i/8);for(const k in rig.p)pts.push(W[k].o.clone());pts.push(W.pt('H',V(0,1.76,0)),W.grip(''),W.grip('r'))}
  pts.forEach(p=>b.expandByPoint(p));const c=b.getCenter(V(0,0,0));pts.forEach(p=>w=Math.max(w,Math.abs(p.clone().sub(c).dot(r))));
  const h=(b.max.y-b.min.y)*1.18+.25;view(P.v,c.y-h*.045,0,w*2+.2,h,P.near?null:c);if(P.near)view(P.v,1.45,1.7)}
// ---------- vẽ: bóng đổ dẹt xuống sàn, phần đặc, rồi phần trong suốt
const pass=k=>{for(const L of [body,skin])if(L.mesh){L.mesh.visible=!!L.on;L.mesh.material=L.m[k]}rd.render(scene,cam)};
function draw(){U.cam.value.copy(cam.position);rd.clear();pass(3);pass(0);if(!body.on)pass(4);if(props.length||gear.children.length>2)rd.render(gear,cam);if(ghosts)pass(1)}
function step(dt){
  if(fly){fly.t=Math.min(1,fly.t+dt/.7);const e=1-(1-fly.t)**3,m=(a,b)=>a+(b-a)*e;
    oc.target.lerpVectors(fly.a,fly.b,e);cam.position.setFromSpherical(new T.Spherical(m(fly.c0.radius,fly.c1.radius),m(fly.c0.phi,fly.c1.phi),fly.c0.theta+fly.dt*e)).add(oc.target);if(fly.t===1)fly=null;need=true}
  oc.update();
  // chạy từ mốc đầu tới mốc cuối, dừng một nhịp rồi quay về
  if(play){const L=(keys.length-1)*(POSES[cur.slug].d||1.3),h=POSES[cur.slug].d<.8?0:.35,c=POSES[cur.slug].c?L:2*(L+h);clock+=dt;const x=clock%c;amt=x<L?x/L:x<L+h?1:x<2*L+h?1-(x-L-h)/L:0;pose()}
  if(need){need=false;draw()}}
function frame(now){step(Math.min(.05,Math.max(0,now-last)/1000));last=now;raf=requestAnimationFrame(frame)}
function size(){const w=host?.clientWidth,h=host?.clientHeight;if(!w||!h)return;rd.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix();need=true}
const ro=new ResizeObserver(size);

// ---------- chạm để chọn: vẽ mã số cơ vào một điểm ảnh rồi đọc lại
const rt=new T.WebGLRenderTarget(1,1),px=new Uint8Array(4);
function pick(x,y){cam.setViewOffset(host.clientWidth,host.clientHeight,x,y,1,1);rd.setRenderTarget(rt);rd.clear();pass(2);rd.readRenderTargetPixels(rt,0,0,1,1,px);rd.setRenderTarget(null);cam.clearViewOffset();need=true;return px[0]-1}
let dn;el.addEventListener('pointerdown',e=>{dn=e.isPrimary?[e.clientX,e.clientY]:null;fly=null});
el.addEventListener('pointerup',e=>{if(!on.pick||!dn||Math.hypot(e.clientX-dn[0],e.clientY-dn[1])>6)return;const b=el.getBoundingClientRect(),i=pick(e.clientX-b.left,e.clientY-b.top);
  on.pick(i>=0&&M.parts[i].k==='mus'?i:null)});

// ---------- phần app gọi vào
export async function load(onProgress){
  M=await (await get('body.json')).json();rig=makeRig(M);bind=rig.solve(M.bind);M.parts.forEach((p,i)=>ids[p.n]=i);U.eye.value.set(...M.eye);
  await loadMesh('skin.json',M.skin,skin,onProgress);cam.position.set(0,1,5);oc.target.set(0,.87,0);pose();paint()}
export const parts=()=>M.parts;
export {muscles};
/** Gắn vào một khung. on: {pick, busy, error}; scroll: vuốt dọc thì cuộn trang chứ không xoay. */
export function attach(h,o={}){
  ro.disconnect();host=h;on=o;el.style.touchAction=o.scroll?'pan-y':'none';h.append(el);ro.observe(h);size();cancelAnimationFrame(raf);last=performance.now();raf=requestAnimationFrame(frame);
  return ()=>{if(host!==h)return;cancelAnimationFrame(raf);ro.disconnect();el.remove();host=null;on={}}}
/** Cho mô hình tập một bài, null thì đứng yên. */
export function move(e){
  cur=e&&POSES[e.slug]?e:null;sel=null;layer=0;keys=cur&&POSES[cur.slug].k;play=keys?.length>1&&!calm.matches;clock=0;amt=0;
  setGear();pose();paint();if(cur)fit();else view(18);if(fly)fly.t=1;return keys?.length>1}
export function setPlaying(p){play=p&&keys?.length>1}
/** i: một cơ, g: cả nhóm cơ, null: bỏ chọn */
export function select(s,fly=true){sel=s;paint();if(s&&fly)focus(s.g||M.parts[s.i].g)}
export function setLayer(l){layer=l;paint()}
export {view};
export const GROUPS=Object.keys(FOCUS);
