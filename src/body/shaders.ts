// Đỉnh: trộn quaternion kép để khớp gập sâu không bị xẹp như trộn ma trận thường
export const BONES = 25;

export const VERTEX = `precision highp float;precision highp int;
uniform mat4 projectionMatrix,modelViewMatrix;uniform vec4 qr[${BONES}],qd[${BONES}];uniform float flat_,grow;uniform sampler2D st;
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
// lưới chi tiết: thớ cơ, gân, xương
export const DETAIL_FRAGMENT = `precision highp float;uniform vec3 cam,ct,eye;uniform float mode,noHead;uniform vec3 fl;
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
export const SKIN_FRAGMENT = `precision highp float;uniform vec3 cam,ct,eye;uniform float mode;uniform vec3 fl;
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
