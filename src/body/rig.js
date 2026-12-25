// Khung xương: nhận một tư thế viết gọn trong moves.js, trả về vị trí và góc của từng đoạn xương.
// Tư thế: p vị trí chậu (m), r góc chậu, s góc cột sống, n góc cổ (độ, quanh x y z); sh [y,z] ghim vai vào một chỗ thay cho p
//  a tay trái, ar tay phải (bỏ trống = giống bên trái); l chân trái, lr chân phải. Toạ độ x luôn tính từ giữa người ra ngoài.
//  Tay: h cổ tay ở toạ độ phòng | H cổ tay so với thân lúc đứng thẳng | U góc cánh tay so với thân, V góc cánh tay so với phòng, F gập khuỷu
//       e hướng khuỷu, n hướng lòng bàn tay, hf hướng ngón (tay chống), t góc sấp cẳng tay, w bẻ cổ tay, g nắm 0..1, c [đưa vai ra trước, nhún vai]
//  Chân: f chỗ đặt bàn chân, y xoay bàn chân ra ngoài, P nhón gót (âm: nhấc mũi), an:1 f là cổ chân | k gối chạm sàn + f hướng cổ chân | G góc đùi, S gập gối, O duỗi cổ chân
//       kp hướng gối | arc:1 cả tư thế: chậu đi theo cung tròn quanh bàn chân
import {Vector3 as V3,Quaternion as Q,Euler,Matrix4} from 'three';
const D=Math.PI/180,X=new V3(1,0,0),v=a=>new V3(...a),mir=(a,m)=>new V3(a[0]*m,a[1],a[2]);
const eu=(a=[0,0,0],m=1)=>new Q().setFromEuler(new Euler((a[0]||0)*D,(a[1]||0)*D*m,(a[2]||0)*D*m));
const ax=(u,deg)=>new Q().setFromAxisAngle(u,deg*D),off=(a,b)=>a.clone().addScaledVector(b,-a.dot(b)).normalize();
// hệ trục của một đoạn: d dọc xương, h trục bản lề
const basis=(h,d)=>{const x=off(h,d),y=d.clone().negate();return new Q().setFromRotationMatrix(new Matrix4().makeBasis(x,y,new V3().crossVectors(x,y)))};
export const PAR={L:'P',T:'L',N:'T',H:'N',C:'T',U:'C',F:'U',W:'F',K:'W',J:'K',G:'P',S:'G',O:'S',E:'O'};

export function makeRig(M){
  const p={};for(const k of M.seg){p[k]=v(M.piv[k]);if(!'PLTNH'.includes(k))p[k+'r']=mir(M.piv[k],-1)}
  const base=v([0,1.383,-.027]);
  function solve(P){
    const W={},err=[],set=(k,q,o)=>W[k]={q,o,p:p[k]};
    const pt=(k,x)=>x.clone().sub(p[k]).applyQuaternion(W[k].q).add(W[k].o);
    const kid=(k,par,q)=>set(k,q,pt(par,p[k])),part=(a=[0,0,0],f)=>eu(a.map(x=>x*f));
    const torso=o=>{set('P',eu(P.r),o);kid('L','P',W.P.q.clone().multiply(part(P.s,.45)));kid('T','L',W.L.q.clone().multiply(part(P.s,.55)));
      kid('N','T',W.T.q.clone().multiply(part(P.n,.5)));kid('H','N',W.N.q.clone().multiply(part(P.n,.5)))};
    torso(v(P.p||[0,0,0]));
    if(P.sh){const c=pt('T',base);torso(new V3((P.p||[0])[0],W.P.o.y+P.sh[0]-c.y,W.P.o.z+P.sh[1]-c.z))}
    const two=(A,B,S,tgt,pole,sgn,name)=>{ // hai đoạn xương với tới một điểm
      const l1=p[A].distanceTo(p[B]),l2=p[B].distanceTo(p[name]),L=tgt.clone().sub(S),raw=L.length(),d=Math.min(l1+l2-.0003,Math.max(Math.abs(l1-l2)+.02,raw));
      if(raw>l1+l2+.012)err.push(name+' với hụt '+Math.round((raw-l1-l2)*100)+' cm');
      L.normalize();const b=off(pole,L),c=(l1*l1+d*d-l2*l2)/(2*l1*d),r=l1*Math.sqrt(Math.max(0,1-c*c)),at=()=>S.clone().addScaledVector(L,l1*c).addScaledVector(b,r);let mid=at();
      if(sgn<0&&r>.03){const s=new V3().crossVectors(L,b).y>0?1:-1;for(let i=0;i<14&&mid.y<.055;i++){b.applyAxisAngle(L,s*6*D);mid=at()}} // gối sắp chạm sàn thì mở sang bên
      const h=sgn>0?new V3().crossVectors(L,b):new V3().crossVectors(b,L),end=S.clone().addScaledVector(L,d);
      return [mid.clone().sub(S).normalize(),end.sub(mid).normalize(),h]};
    const bone=(A,B,h,d)=>basis(h,d).multiply(basis(X,p[B].clone().sub(p[A]).normalize()).invert());
    for(const m of [1,-1]){const R=m>0?'':'r',a=m>0?P.a:P.ar||P.a,l=m>0?P.l:P.lr||P.l;
      // ---- tay
      const room=!!(a.h||a.V),fr=x=>room?mir(x,m):mir(x,m).applyQuaternion(W.T.q);
      const tgt=a.h?mir(a.h,m):a.H?pt('T',mir(a.H,m)):null,S0=pt('T',p['U'+R]);
      const uq=tgt?null:a.V?eu(a.V,m):W.T.q.clone().multiply(eu(a.U,m));
      const ud=tgt?tgt.clone().sub(S0).normalize():p['F'+R].clone().sub(p['U'+R]).normalize().applyQuaternion(uq);
      const el=ud.dot(new V3(0,1,0).applyQuaternion(W.T.q)),lift=Math.max(0,(el+.2)/1.2)*30,c=a.c||[0,0];
      kid('C'+R,'T',W.T.q.clone().multiply(eu([0,-c[0],lift+c[1]],m)));
      let qu,qf;const S=pt('C'+R,p['U'+R]);
      if(tgt){const [d1,d2,h]=two('U'+R,'F'+R,S,tgt,fr(a.e||[.45,-.7,-.55]),1,'W'+R);qu=bone('U'+R,'F'+R,h,d1);qf=bone('F'+R,'W'+R,h,d2)}
      else{qu=uq;qf=qu.clone().multiply(ax(X,-(a.F||0)))}
      kid('U'+R,'C'+R,qu);
      const hd=mir(M.hand.d,m),n0=new V3().crossVectors(v(M.hand.d),v(M.hand.x));n0.x*=m;
      const fd=p['W'+R].clone().sub(p['F'+R]).normalize().applyQuaternion(qf),cur=off(n0.clone().applyQuaternion(qf),fd);
      let hq=null,want;
      if(a.t==null){const n=fr(a.n||[-1,0,.3]).normalize();
        if(a.hf){const f=fr(a.hf).normalize(),nn=off(n,f),B=(d,e)=>new Q().setFromRotationMatrix(new Matrix4().makeBasis(new V3().crossVectors(e,d),e,d));hq=B(f,nn).multiply(B(hd,off(n0,hd)).invert());want=nn.applyQuaternion(new Q().setFromUnitVectors(f,fd))}else want=n;
        want=off(want,fd)}
      let th=a.t!=null?a.t:Math.atan2(new V3().crossVectors(cur,want).dot(fd),cur.dot(want))/D*m;if(th<-100)th+=360;
      kid('F'+R,'U'+R,ax(fd,th*m*.5).multiply(qf));
      const side=new V3().crossVectors(hd,n0).normalize();
      kid('W'+R,'F'+R,hq||ax(fd,th*m).multiply(qf).multiply(ax(side,-(a.w||0))));
      const g=a.g??(a.hf?0:.28);kid('K'+R,'W'+R,W['W'+R].q.clone().multiply(ax(side,80*g)));kid('J'+R,'K'+R,W['K'+R].q.clone().multiply(ax(side,100*g)));
      // ---- chân
      const H=pt('P',p['G'+R]),g_=(q,s,o,e)=>{kid('G'+R,'P',q);kid('S'+R,'G'+R,s);kid('O'+R,'S'+R,o);kid('E'+R,'O'+R,o.clone().multiply(ax(X,e||0)))};
      if(l.G){const q=W.P.q.clone().multiply(eu(l.G,m)),s=q.clone().multiply(ax(X,l.S||0));g_(q,s,s.clone().multiply(ax(X,l.O??18)))}
      else if(l.k){const k=mir(l.k,m),d1=k.clone().sub(H).normalize(),d2=mir(l.f,m).sub(k).normalize(),h=new V3().crossVectors(d1,d2);if(h.length()<.15)h.copy(X).applyQuaternion(W.P.q);
        const q=bone('G'+R,'S'+R,h,d1),s=bone('S'+R,'O'+R,h,d2),gap=k.distanceTo(H)-p.G.distanceTo(p.S);if(Math.abs(gap)>.03)err.push('gối'+R+' lệch '+Math.round(gap*100)+' cm');g_(q,s,s.clone().multiply(ax(X,l.O??45)))}
      else{const f=mir(l.f,m),yq=eu([0,l.y||0,0],m),ph=l.P||0,fq=yq.clone().multiply(ax(X,ph));let an=f.clone();
        if(!l.an){const b=ph>0?p['E'+R].clone().sub(p['O'+R]):v([0,-.067,-.045]);an.y+=.074;an.add(b.clone().applyQuaternion(yq)).sub(b.applyQuaternion(fq))}
        const front=v([0,0,1]).applyQuaternion(W.P.q),pole=l.kp?mir(l.kp,m):v([0,0,1]).applyQuaternion(yq).add(front);
        const [d1,d2,h]=two('G'+R,'S'+R,H,an,pole,-1,'O'+R);g_(bone('G'+R,'S'+R,h,d1),bone('S'+R,'O'+R,h,d2),fq,!l.an&&ph>0&&ph<100?-Math.min(ph,75):0)}}
    W.err=err;W.pt=pt;W.grip=R=>pt('W'+R,p['W'+R].clone().addScaledVector(mir(M.hand.d,R?-1:1),.085).add(new V3().crossVectors(v(M.hand.d),v(M.hand.x)).multiplyScalar(.032).multiply(v([R?-1:1,1,1]))));
    W.axis=R=>mir(M.hand.x,R?-1:1).applyQuaternion(W['W'+R].q);W.dir=R=>mir(M.hand.d,R?-1:1).applyQuaternion(W['W'+R].q);
    return W}
  return {solve,p}}

// ---- nội suy giữa hai tư thế
const mix=(a,b,t)=>a===undefined&&b===undefined?undefined:Array.isArray(a)||Array.isArray(b)?(a||b).map((_,i)=>mix(a?.[i],b?.[i],t)):typeof(a??b)==='object'?Object.fromEntries([...new Set([...Object.keys(a||{}),...Object.keys(b||{})])].map(k=>[k,mix(a?.[k],b?.[k],t)])):(a||0)+((b||0)-(a||0))*t;
const arm=a=>({...(a.h||a.H?{e:[.45,-.7,-.55]}:{}),...(a.t==null?{n:[-1,0,.3]}:{}),...a}); // có sẵn mặc định thì nội suy mới đúng
const full=P=>({...P,a:arm(P.a),ar:arm(P.ar||P.a),lr:P.lr||P.l});
export function between(A,B,t,slide){A=full(A);B=full(B);const o=mix(A,B,t);
  // tay chân đang chạm sàn mà đổi chỗ thì nhấc lên khi di chuyển
  if(!slide)for(const [k,c] of [['l','f'],['lr','f'],['a','h'],['ar','h']]){const x=A[k][c],y=B[k][c];if(!x||!y||Math.abs(x[1]-y[1])>.02||(c==='h'&&x[1]>.1))continue;const d=Math.hypot(x[0]-y[0],x[2]-y[2]);o[k][c][1]+=Math.min(.07,d*.25)*Math.sin(Math.PI*t)}
  // đang quỳ: giữ chậu cách gối đúng một chiều dài đùi
  if(o.l.k&&o.p){const k=o.l.k,y=o.p[1]-k[1],z=o.p[2]-k[2],s=.413/Math.hypot(y,z);o.p=[o.p[0],k[1]+y*s,k[2]+z*s]}
  // arc: chậu quay quanh bàn chân, chân thẳng không bị khuỵu giữa chừng
  if(A.arc&&B.arc){const R=q=>Math.hypot(q.p[1]-q.l.f[1],q.p[2]-q.l.f[2]),k=(R(A)+(R(B)-R(A))*t)/R(o);o.p=[o.p[0],o.l.f[1]+(o.p[1]-o.l.f[1])*k,o.l.f[2]+(o.p[2]-o.l.f[2])*k]}
  return o}
export const swap=P=>{const q=full(P),f=a=>a&&[a[0],-(a[1]||0),-(a[2]||0)];return {...P,p:P.p&&[-P.p[0],P.p[1],P.p[2]],r:f(P.r),s:f(P.s),n:f(P.n),a:q.ar,ar:q.a,l:q.lr,lr:q.l}};
