// Tư thế của 184 bài trong exercises.json, khoá theo slug. Cách viết tư thế: xem đầu rig.js.
// Mỗi bài: k các mốc (chạy đi rồi về), v góc nhìn, d giây mỗi chặng, x dụng cụ, sl chân tay trượt trên sàn.
//  c:1 chạy vòng, mốc cuối trùng mốc đầu | m đi thẳng qua các mốc giữa, không dừng (bài 3 mốc tự có, m:0 để dừng) | tr:1 người đi tới, khung nhìn đi theo
import {swap} from './rig.js';
const S=x=>Math.sin(x*Math.PI/180),C=x=>Math.cos(x*Math.PI/180),A=(o,x)=>({...o,...x});
// ---------- tay
const side={U:[0,0,5],F:8},hips={H:[.21,1.0,.02],e:[1,.1,-.5],n:[-.6,0,-.6],w:-20},chest={H:[.05,1.2,.19],e:[.8,-.7,-.1],n:[-1,0,-.1]},front={H:[.1,1.35,.5],n:[0,-1,0]};
const cross={H:[-.03,1.27,.17],e:[.8,-.8,.1],n:[0,0,-1]},behind={H:[.13,1.6,-.06],e:[1,.25,.15],n:[-1,0,.6]},up={H:[.19,1.92,-.01],n:[-1,0,.2]};
const hang=(o={})=>({V:[0,0,3],F:4,n:[-1,0,0],g:1,...o}),run=(f,F)=>({U:[f,0,4],F,g:.7});
const floor=(x,z,o={})=>({h:[x,.03,z],hf:[0,0,1],n:[0,-1,0],e:[.7,.2,-.7],...o});
const bar=(x,y,o={})=>({h:[x,y,0],n:[0,0,1],e:[1,-1,.15],g:1,...o});
// ---------- chân
const ft=(x=.1,z=0,{h=0,...o}={})=>({f:[x,h,z],...o}),straight={G:[0,0,0],S:2,O:35};
const st={p:[0,.853,0],l:ft(.1,0,{y:8}),a:side},sq=(d=.42,o={})=>({p:[0,d,-.27+(d-.42)*.6],r:[78-d*90],s:[-4],n:[-18],l:ft(.18,0,{y:22}),a:front,...o});
const lunge=(o={})=>({p:[0,.46,.03],r:[6],l:ft(.1,.42),lr:ft(.1,-.4,{P:52}),a:side,...o});
// chống đẩy: thân thẳng từ cổ chân tới vai, vai cao sh; tay đặt ở z = .4
const pk=(sh,o={})=>{const fy=o.fy||0,ph=o.ph||68,ay=fy+.0202+.0538*C(ph)+.101*S(ph),a=Math.asin((sh-ay)/1.309)*180/Math.PI,z=o.z??-.86,fz=z-.101+.101*C(ph)-.0538*S(ph);
  return {p:[o.x||0,ay+.786*S(a),z+.786*C(a)],r:[90-a],n:[-22],l:ft(o.w||.08,fz,{h:fy,P:ph}),a:floor(.22,.4,o.a),...o.k}};
const kneel=(sh,o={})=>{const a=Math.asin((sh-.06)/.935)*180/Math.PI,z=-.47;return {p:[0,.06+.413*S(a),z+.413*C(a)],r:[90-a],n:[-20],l:{k:[.09,.06,z],f:[.07,.3,z-.3],O:30},a:floor(.22,.4),...o}};
const quad={p:[0,.474,-.2],r:[81],n:[-20],a:floor(.17,.31),l:{G:[-81,0,0],S:92,O:72}};
const crouch=o=>({p:[0,.36,-.02],r:[75],s:[25],n:[-25],l:ft(.14,.05,{P:30}),a:floor(.2,.42),...o});
// nằm ngửa, vai ở z = -.5; cầu mông nâng b độ
const lie={sh:[.105,-.5],r:[-90],l:ft(.12,.42),a:{h:[.27,.045,0],hf:[0,0,1],n:[0,-1,0],e:[1,.1,0]}},br=(b,o={})=>({sh:[.105,-.5],r:[-90-b*1.12],s:[b*.3],n:[b*.8],l:ft(.12,.4),a:lie.a,...o});
const thrust=(b,o={})=>({sh:[.5,-.5],r:[b],n:[20],l:ft(.13,.4,{y:8}),a:{H:[.13,.94,.115],e:[1,0,-.6],n:[0,0,-1]},...o});
// nằm nghiêng phải, chân trái ở trên
const lieS={p:[0,.205,0],r:[0,0,90],l:{G:[0,0,0],S:3},lr:{G:[0,0,0],S:3},a:{H:[.2,1.02,.08],e:[1,.2,-.4],n:[-1,0,0]},ar:{H:[.13,1.9,.08],n:[0,0,1],e:[-1,0,.4]}};
const splank=(hy,o={})=>({p:[0,hy,0],r:[0,0,75+(o.t||0)],s:[0,0,o.s||0],l:{G:[0,0,0],S:2},lr:{G:[0,0,0],S:2},a:hips,ar:{V:[0,0,o.v??0],F:90,n:[0,-1,0],g:.3},...o.k});
// treo xà cao 2,24
const pull=(sh,o={},l={G:[6,0,-3],S:12,O:40})=>({sh:[sh,o.z??(sh>1.8?-.2:-.06)],r:[o.r||0],n:[o.n||0],l,a:bar(.27,2.155,o.a)});
const dips=(sh,x,o={})=>({sh:[sh,.0],r:[x],l:{G:[-x+4,0,-2],S:80,O:30},a:{h:[.28,1.1,.03],hf:[0,-.45,1],n:[0,-1,0],e:[.35,.1,-1],g:.7},...o});
const bench=(r,a,y=.55)=>({p:[0,y,0],r:[r],n:[4],l:ft(.24,.42,{y:12}),a});
const pressT={H:[.17,1.37,.53],n:[0,-1,0],g:1},pressB={H:[.33,1.3,.17],n:[0,-1,0],e:[1,-.5,-.6],g:1};
const seat=(o={})=>({p:[0,.5,-.2],r:[0],l:ft(.13,.22,{y:8}),a:side,...o});
const bent=(a,r=66)=>({p:[0,.79,-.2],r:[r],n:[-22],l:ft(.13,0,{y:6}),a});
const rowUp={U:[35,0,16],F:95,n:[-1,0,0],g:1};
const pist=(y,o={})=>({p:[.06,y,-.02-(.853-y)*.36],r:[(.853-y)*85],n:[-8],l:ft(.09,0),lr:ft(.08,.36+(.853-y)*.5,{h:.13+(.853-y)*.12,P:-20}),a:front,...o});
const hyper=(o)=>({p:[0,.85,0],l:ft(.1,-.62,{h:.17,P:48}),a:cross,...o});
const side2=(y,o={})=>({p:[.27,y,-.2],r:[36],n:[-14],l:ft(.45,0,{y:22}),lr:ft(.45,0,{y:14}),a:chest,...o});
const vsit=(t,z)=>({p:[0,.1,0],r:[-42],s:[22,t],n:[8,t*.3],l:ft(.09,.62,{h:.06,P:-15}),a:{H:[.05,1.03,.37],e:[1,-.5,-.2],n:[-1,0,0],g:z?1:.3}});
const row=(a,l=-20)=>({p:[0,.8,-.1],r:[l],n:[10],l:ft(.12,.16),a});
const inv=(sh)=>{const a=Math.asin((sh-.09)/1.308)*180/Math.PI;return {sh:[sh,-.45],r:[-90+a],n:[14],l:{G:[0,0,0],S:2,O:5},a:{h:[.3,1.13,-.42],n:[0,0,1],e:[1,-.6,.5],g:1}}};
const jackA=[{...st,p:[0,.85,0],l:ft(.05,0),a:{U:[0,0,4],F:8}},{...st,p:[0,.82,0],l:ft(.36,0,{y:18}),a:{U:[0,0,150],F:14}}];
const plankTop=pk(.55),tap=A(plankTop,{a:{h:[-.15,.5,.46],hf:[-1,.3,0],n:[0,.4,-1],e:[.5,-1,.1]},ar:floor(.2,.4),p:[-.03,plankTop.p[1],plankTop.p[2]]});
const crP=o=>({p:[0,.105,0],r:[-90],l:ft(.12,.42),a:behind,...o});
const legs2=(g,s,o={})=>({p:[0,.105,0],r:[-90],a:lie.a,l:{G:[g,0,0],S:s,O:30},...o});
// chổng mông, chân và tay cùng thẳng: chậu là giao của hai cung tròn quanh cổ chân và quanh tay
const dog=(fz,ph,hz,ta=1.13)=>{const y=.0202+.0538*C(ph)+.101*S(ph),z=fz+.101-.101*C(ph)+.0538*S(ph),dy=.03-y,dz=hz-z,d=Math.hypot(dy,dz),g=Math.atan2(dz,dy)-Math.acos((.61+d*d-ta*ta)/(2*.781*d)),p=[0,y+.781*Math.cos(g),z+.781*Math.sin(g)];return {p,r:[Math.atan2(hz-p[2],.03-p[1])*180/Math.PI],n:[4],l:ft(.1,fz,{P:ph}),a:floor(.2,hz)}};
const hang2={h:[.24,.86,.06],hf:[0,-1,.15],n:[-1,0,0],e:[.2,0,-1]},stB=A(st,{p:[0,.853,.05],l:ft(.12,.05,{y:6}),a:hang2});
const pike=(sh,o={})=>({p:[0,.86,-.42],r:[Math.min(158,123+(.52-sh)*70)],n:[5],l:ft(.1,-.7,{P:26}),a:floor(.2,.05),...o});
const hs=(sh)=>({sh:[sh,0],r:[180],n:[-14],l:{G:[0,0,0],S:2,O:50},a:{h:[.24,.03,-.02],hf:[.15,0,-1],n:[0,-1,0],e:[.8,0,.7]}});
// dời cả tư thế trên sàn; gait: hai bước đi, mỗi bước dài s
const mv=(q,x,z)=>{q={...q,ar:q.ar||q.a,lr:q.lr||q.l};const f=(o,m)=>o&&Object.fromEntries(Object.entries(o).map(([k,a])=>[k,k==='h'||k==='f'||k==='k'?[a[0]+x*m,a[1],a[2]+z]:a]));return {...q,p:[q.p[0]+x,q.p[1],q.p[2]+z],a:f(q.a,1),ar:f(q.ar,-1),l:f(q.l,1),lr:f(q.lr,-1)}};
const gait=(a,s,o)=>({k:[a,mv(swap(a),0,s),mv(a,0,2*s)],c:1,tr:1,m:1,x:[['san',s]],...o});
// bước ngang: chỗ đặt chân trái, chân phải theo trục x của phòng
const sideways=(ps,o)=>ps.map(([l,r])=>({p:[(l+r)/2,.62,-.17],r:[26],n:[-12],l:ft(l,0,{y:10}),lr:ft(-r,0,{y:10}),a:chest,...o}));
// ---------- dụng cụ: [loại, ...]
const DB=['db'],KB=['kb'],BAR=['bar',2.24,0],box=(x,y,z,w,h,d,r)=>['box',x,y,z,w,h,d,r||0],BENCH=box(0,.41,-.38,.3,.07,1.0),LEGS=box(0,.19,-.38,.16,.38,.7),SEAT=box(0,.38,-.24,.42,.05,.4),POST=(x,z)=>box(x,.9,z,.04,1.8,.04);
const band=(...p)=>['band',...p],knees=band('Kl','Kr'),ankles=band('Al','Ar');
const slant=(r,y=.55)=>['slant',r,y];

export const POSES={
// ===== toàn thân
'battle-ropes':(()=>{const h=y=>({h:[.17,y,.37],n:[-1,0,0],e:[.6,-.6,-1],g:1}),a=A(sq(.66),{a:h(1.0),ar:h(.76)});return {k:[a,swap(a)],d:.24,x:[band('hl',[.2,.03,1.7]),band('hr',[-.2,.03,1.7])],v:50}})(),
'bear-crawl':gait({p:[0,.55,-.27],r:[91],n:[-26],l:ft(.13,-.42,{P:62}),lr:ft(.13,-.68,{P:62}),a:floor(.2,.16),ar:floor(.2,.42)},.26,{d:.6,v:70}),
'burpee':{k:[stB,crouch(),pk(.56),pk(.22),pk(.56),crouch(),A(stB,{p:[0,1.0,.05],l:ft(.12,.05,{h:.12,P:42}),a:{h:[.2,2.08,.1],hf:[0,1,.2],n:[-.2,0,1],e:[1,0,.4]}}),stB],c:1,d:.5,v:70},
'crab-walk':gait({p:[0,.34,0],r:[-65],n:[25],l:ft(.16,.5),lr:ft(.16,.34),a:floor(.23,-.58,{hf:[.7,0,.7],e:[.2,0,-1]}),ar:floor(.23,-.42,{hf:[.7,0,.7],e:[.2,0,-1]})},.16,{d:.5,v:70}),
'dumbbell-sumo-deadlift':{k:[A(sq(.52),{r:[48],l:ft(.38,0,{y:42}),a:{h:[.1,.42,.12],n:[0,0,-1],g:1}}),A(st,{p:[0,.77,0],l:ft(.38,0,{y:42}),a:{h:[.1,.8,.14],n:[0,0,-1],g:1}})],x:[DB],v:30},
'fast-feet':(()=>{const a=A(sq(.74),{r:[20],l:ft(.13,.02,{h:.17,P:15}),lr:ft(.13,0,{P:12}),a:run(35,80),ar:run(-30,95)});return {k:[a,swap(a)],d:.16,v:40}})(),
'half-burpee':{k:[pk(.56),crouch()],d:.6,v:75},
'high-knees':(()=>{const a=A(st,{p:[0,.86,0],l:ft(.1,.2,{h:.5,P:15}),lr:ft(.1,0,{P:12}),a:run(38,85),ar:run(-45,105)});return {k:[a,A(st,{p:[0,.88,0],l:ft(.1,0,{P:22}),a:run(0,90)}),swap(a)],d:.22,v:60}})(),
'inchworm':(()=>{const F=-.97,q=(P,l,r2)=>A(dog(F,P,Math.max(l,r2)),{a:floor(.18,l),ar:floor(.18,r2)});return {k:[A(st,{p:[0,.853,F],l:ft(.1,F),a:{...hang2,h:[.24,.86,F+.02]}}),{p:[0,.85,F-.06],r:[58],s:[24],n:[4],l:ft(.1,F),a:{...hang2,h:[.2,.62,F+.33]}},{p:[0,.85,F-.09],r:[108],s:[42],n:[10],l:ft(.1,F),a:floor(.18,-.62)},q(0,-.3,-.6),q(0,-.3,.02),q(30,.4,.02),pk(.56,{a:{h:[.18,.03,.4]}})],d:.6,v:80}})(),
'jump-rope':{k:[A(st,{p:[0,.86,0],l:ft(.06,0,{P:12}),a:{H:[.36,1.05,.12],e:[.2,-.4,-1],n:[0,0,1],g:1}}),A(st,{p:[0,.96,0],l:ft(.06,0,{h:.09,P:35}),a:{H:[.36,1.07,.12],e:[.2,-.4,-1],n:[0,0,1],g:1}})],d:.25,x:[['rope']],v:25},
'jumping-jack':{k:jackA,d:.45,sl:1,v:12},
'kettlebell-swing':{k:[{p:[0,.74,-.24],r:[66],n:[-28],l:ft(.2,0,{y:16}),a:{V:[34,0,-18],F:4,n:[0,0,-1],g:1}},A(st,{l:ft(.2,0,{y:16}),p:[0,.845,.02],r:[-3],a:{V:[-84,0,-18],F:4,n:[0,-1,0],g:1}})],d:.75,x:[KB],v:65},
'lateral-shuffle':{k:sideways([[-.22,-.78],[-.22,-.46],[.1,-.46],[.1,-.14],[.42,-.14],[.42,.18],[.74,.18]]),m:1,d:.2,v:15},
'mountain-climber':(()=>{const a=pk(.56,{k:{l:ft(.1,-.16,{h:.05,P:62}),lr:ft(.08,-.85,{P:68})}});return {k:[a,swap(a)],d:.35,v:75}})(),
'plank-jack':{k:[pk(.56,{w:.06}),pk(.56,{w:.24})],d:.4,v:120},
'seal-jack':{k:[A(jackA[0],{a:{U:[-88,0,-4],F:5,n:[-1,0,0]}}),A(jackA[1],{a:{U:[-88,0,84],F:5,n:[0,0,1]}})],d:.45,sl:1,v:25},
'skater-hop':(()=>{const a={p:[.46,.66,-.12],r:[36],s:[0,-14],n:[-15],l:ft(.5,0,{y:8}),lr:ft(-.2,-.34,{h:.12,P:45}),a:run(40,60),ar:run(-40,60)};return {k:[a,A(st,{p:[0,.93,-.05],r:[14],l:ft(.18,0,{h:.13,P:30}),a:run(0,70)}),swap(a)],d:.42,v:20}})(),
'sprawl':{k:[stB,crouch(),pk(.3),crouch(),stB],c:1,d:.55,v:75},
'squat-thrust':{k:[crouch(),pk(.56)],d:.6,v:75},
// ===== chân
'assisted-pistol-squat':{k:[pist(.84,{a:{h:[.12,1.05,.42],n:[0,-1,0],g:1}}),pist(.4,{a:{h:[.12,1.05,.42],n:[0,-1,0],g:1}})],x:[box(0,1.0,.53,.5,.04,.04),POST(.23,.53),POST(-.23,.53)],v:65},
'clamshell':{k:[[-48,0,-6],[-55.1,36.2,30.8]].map(G=>A(lieS,{l:{G,S:85,O:15},lr:{G:[-48,0,0],S:85,O:15}})),v:15},
'donkey-kick':{k:[quad,A(quad,{lr:quad.l,l:{G:[6,0,0],S:88,O:0}})],v:90},
'fire-hydrant':{k:[quad,A(quad,{lr:quad.l,l:{G:[-81,0,68],S:85,O:20}})],v:165},
'frog-pump':{k:[2,36].map(b=>br(b,{l:ft(.05,.3,{y:62,kp:[1,.35,.1]})})),v:55},
'glute-bridge':{k:[br(2),br(30)],v:75},
'glute-bridge-march':(()=>{const a=br(30,{lr:ft(.12,.4),l:ft(.1,.34,{h:.66})});return {m:0,k:[a,br(30),swap(a)],d:.8,v:70}})(),
'dumbbell-glute-bridge':{k:[2,30].map(b=>br(b,{a:{H:[.13,.94,.125],e:[1,-.2,-.5],n:[0,0,-1],g:1}})),x:[['hipdb']],v:75},
'hip-thrust':{k:[thrust(-58),thrust(-92)],x:[box(0,.21,-.62,.9,.42,.32)],v:75},
'kickback':{k:[-26,14].map(g=>({p:[.03,.84,-.08],r:[32],n:[-14],l:{G:[g,0,0],S:26,O:0},lr:ft(.09,0),a:{h:[.1,1.0,.5],n:[0,-1,0],g:1}})),x:[box(0,.95,.61,.5,.04,.04),POST(.23,.61),POST(-.23,.61),ankles],v:80},
'lateral-walk':{k:sideways([[-.15,-.45],[.15,-.45],[.15,-.15],[.45,-.15],[.45,.15]],{}).map((q,i)=>i%2?q:A(q,{p:[q.p[0],.68,-.14]})),x:[ankles],d:.55,v:165},
'monster-walk':gait(A(sq(.68),{p:[0,.68,-.02],r:[22],l:ft(.24,.24,{y:6}),lr:ft(.24,-.18,{y:6}),a:chest}),.42,{x:[ankles,['san',.42]],d:.7,v:35}),
'seated-hip-abduction':{k:[seat({p:[0,.5,-.2],r:[-4],a:hips,l:ft(.1,.2,{kp:[0,.2,1]})}),seat({r:[-4],a:hips,l:ft(.2,.18,{y:26,kp:[1.1,.2,1]})})],x:[SEAT,knees],sl:1,v:25},
'squat':{k:[A(st,{l:ft(.18,0,{y:22}),a:front}),sq()],v:55},
'standing-hip-abduction':{k:[4,36].map(z=>A(st,{p:[-.05,.853,0],r:[0,0,z>9?-4:0],l:{G:[0,0,z],S:2,O:0},lr:ft(.09,0),a:hips})),x:[ankles],v:172},
'bulgarian-split-squat':{k:[.74,.46].map(y=>({p:[0,y,-.02],r:[14],n:[-8],l:ft(.1,.34),lr:{f:[.1,.5,-.55],an:1,P:105},a:hang()})),x:[DB,box(0,.21,-.66,.5,.42,.3)],v:65},
'calf-raise':{k:[A(st,{l:ft(.1,0),a:hips}),A(st,{p:[0,.913,.035],l:ft(.1,0,{P:42}),a:hips})],v:140},
'cossack-squat':(()=>{const a=side2(.38,{l:ft(.47,0,{y:26}),lr:ft(.5,0,{y:20,P:-25})});return {k:[a,A(st,{p:[0,.72,-.05],r:[12],l:ft(.47,0,{y:20}),a:chest}),swap(a)],v:12}})(),
'curtsy-lunge':{k:[A(st,{a:chest,lr:ft(.1,0),l:ft(.1,0,{y:8})}),{p:[.09,.5,-.03],r:[16],n:[-8],l:ft(.1,.12,{y:8}),lr:ft(-.27,-.38,{P:52,y:-10}),a:chest}],v:22},
'deficit-reverse-lunge':{k:[A(st,{p:[0,1.0,.05],l:ft(.1,.05,{h:.15}),a:hang()}),lunge({p:[0,.56,-.13],l:ft(.1,.05,{h:.15}),lr:ft(.1,-.62,{P:52}),a:hang()})],x:[DB,box(0,.075,.07,.5,.15,.42)],v:62},
'lateral-lunge':(()=>{const a=side2(.48);return {k:[a,A(st,{p:[0,.72,-.05],r:[14],l:ft(.45,0,{y:18}),a:chest}),swap(a)],v:12}})(),
'dumbbell-lateral-lunge':{k:[A(st,{a:hang(),lr:ft(.1,0)}),{p:[.42,.48,-.2],r:[44],n:[-16],l:ft(.62,0,{y:20}),lr:ft(.24,0),a:hang(),ar:hang()}],x:[DB],v:18},
'dumbbell-romanian-deadlift':{k:[A(st,{a:hang({n:[0,0,-1],V:[-12,0,0]})}),{p:[0,.81,-.2],r:[78],n:[-14],l:ft(.1,0),a:hang({n:[0,0,-1],V:[0,0,0]})}],x:[DB],v:75},
'dumbbell-sumo-squat':{k:[A(st,{p:[0,.76,0],l:ft(.38,0,{y:42}),a:{V:[-14,0,-19],F:6,n:[-1,0,0],g:1}}),A(sq(.48),{p:[0,.48,-.12],r:[20],l:ft(.38,0,{y:42}),a:{V:[-14,0,-19],F:6,n:[-1,0,0],g:1}})],x:[['one']],v:18},
'forward-lunge':{k:[A(st,{lr:ft(.1,0),a:hips}),lunge({l:ft(.1,.62),lr:ft(.1,-.06,{P:52}),p:[0,.46,.3],a:hips})],v:65},
'front-foot-elevated-split-squat':{k:[.86,.56].map(y=>lunge({p:[0,y,-.02],r:[8],l:ft(.1,.34,{h:.2}),lr:ft(.1,-.42,{P:50}),a:hang()})),x:[DB,box(0,.1,.38,.45,.2,.36)],v:65},
'glute-focused-back-extension':{k:[hyper({r:[108],s:[22],n:[10]}),hyper({r:[42],s:[8]})],x:[['pad']],v:80},
'goblet-squat':{k:[A(st,{l:ft(.18,0,{y:22}),a:A(chest,{g:1})}),A(sq(),{r:[30],a:A(chest,{g:1})})],x:[['one',1]],v:40},
'heel-elevated-goblet-squat':{k:[A(st,{p:[0,.89,.01],l:ft(.11,0,{y:8,P:18}),a:A(chest,{g:1})}),A(sq(.42),{p:[0,.42,-.2],r:[22],l:ft(.11,0,{y:8,P:18}),a:A(chest,{g:1})})],x:[['one',1],box(0,.02,-.06,.4,.04,.1)],v:55},
'hip-airplane':{k:[26,-26].map(z=>({p:[.05,.82,-.12],r:[74,0,0],s:[0,z*.25],n:[-20],...{r:[74,z,0]},l:ft(.07,0,{y:4}),lr:{G:[-4,0,0],S:6,O:10},a:{H:[.7,1.38,0],n:[0,0,1]}})),v:40,d:1.6},
'jump-squat':{k:[sq(.46,{a:chest}),A(st,{l:ft(.18,0,{y:16}),a:chest}),A(st,{p:[0,1.07,0],l:ft(.16,0,{h:.18,P:48,y:12}),a:{H:[.25,.88,-.06],n:[-1,0,0]}})],d:.45,v:45},
'kettlebell-romanian-deadlift':{k:[A(st,{a:{V:[-16,0,-19],F:4,n:[0,0,-1],g:1}}),{p:[0,.81,-.2],r:[78],n:[-14],l:ft(.1,0),a:{V:[0,0,-19],F:4,n:[0,0,-1],g:1}}],x:[KB],v:75},
'lying-hamstring-walkout':{k:[br(30),br(13,{l:ft(.12,.72)})],d:1.4,v:75},
'nordic-hamstring-curl':{k:[6,54].map(a=>({p:[0,.06+.413*C(a),.413*S(a)],r:[a],l:{k:[.09,.06,0],f:[.09,.09,-.37],O:20},a:cross})),x:[box(0,.2,-.42,.4,.09,.09)],d:1.8,v:80},
'pistol-squat':{k:[pist(.84),pist(.36)],v:65},
'reverse-lunge':{k:[A(st,{l:ft(.1,0),a:hang()}),lunge({l:ft(.1,0),lr:ft(.1,-.8,{P:52}),p:[0,.46,-.36],a:hang()})],x:[DB],v:65},
'shrimp-squat':{k:[A(st,{p:[.04,.85,0],lr:{G:[2,0,0],S:105},l:ft(.08,0),a:front}),{p:[.04,.42,-.2],r:[42],n:[-10],lr:{G:[-24,0,0],S:125},l:ft(.08,0),a:front}],v:70},
'side-lying-leg-raise':{k:[2,42].map(z=>A(lieS,{l:{G:[0,0,z],S:2}})),v:172},
'single-leg-box-squat':{k:[pist(.84),pist(.52,{p:[.06,.52,-.3],r:[26],lr:ft(.08,.4,{h:.18,P:-20})})],x:[box(0,.21,-.42,.45,.42,.36)],v:65},
'single-leg-calf-raise':{k:[0,1].map(i=>A(st,{p:[-.05,.853+i*.06,i*.035],lr:ft(.07,0,{P:i*42}),l:{G:[-8,0,0],S:75,O:20},a:hips})),v:140},
'single-leg-glute-bridge':{k:[2,30].map(b=>br(b,{l:{G:[b>9?-6:-32,0,0],S:4},lr:ft(.1,.4)})),v:75},
'single-leg-romanian-deadlift':{k:[A(st,{p:[.04,.853,0],lr:{G:[-8,0,0],S:46,O:8},l:ft(.08,0),a:hang({n:[0,0,-1]})}),{p:[.04,.83,-.12],r:[80],n:[-14],lr:{G:[2,0,0],S:8},l:ft(.08,0),a:hang({n:[0,0,-1]})}],x:[DB],v:70},
'sissy-squat':{k:[A(st,{p:[0,.88,.03],l:ft(.1,0,{P:25}),a:cross}),{p:[0,.62,.02],r:[-38],n:[18],l:ft(.1,0,{P:52}),a:cross}],v:75},
'skater-squat':{k:[A(st,{p:[.04,.85,0],l:ft(.08,0),lr:{G:[-4,0,0],S:45},a:front}),{p:[.04,.42,-.18],r:[46],n:[-14],l:ft(.08,0),lr:{G:[-32,0,0],S:92},a:front}],v:65},
'split-squat':{k:[.76,.46].map(y=>lunge({p:[0,y,.02],a:hang()})),x:[DB],v:65},
'stability-ball-hamstring-curl':{k:[br(20,{l:{f:[.09,.6,.71],an:1,P:-65}}),br(38,{l:{f:[.09,.6,.36],an:1,P:-15}})],x:[['ball']],v:78},
'step-down':{k:[A(st,{p:[.04,1.2,0],lr:ft(.1,0,{h:.35}),l:ft(.08,0,{h:.35}),a:hips}),A(st,{p:[.06,.86,-.03],r:[24],n:[-10],l:ft(.08,0,{h:.35}),lr:ft(.09,.27,{h:.03,P:-8}),a:hips})],x:[box(0,.175,-.02,.5,.35,.4)],v:65},
'step-up':{k:[{p:[0,.83,-.26],r:[16],n:[-6],l:ft(.1,.12,{h:.35}),lr:ft(.1,-.3,{P:14}),a:hang()},A(st,{p:[0,1.2,.12],l:ft(.1,.12,{h:.35}),lr:ft(.1,.12,{h:.36}),a:hang()})],x:[DB,box(0,.175,.14,.5,.35,.42)],v:65},
'towel-hamstring-curl':{k:[br(10,{l:ft(.1,.76)}),br(30,{l:ft(.1,.38)})],sl:1,x:[['towel']],v:75},
'walking-lunge':(()=>{const a=lunge({a:hang(),ar:hang()}),m=A(st,{p:[0,.84,.42],l:ft(.1,.42),lr:ft(.1,.46,{h:.22,P:20}),a:hang(),ar:hang()});return {k:[a,m,mv(swap(a),0,.82),mv(swap(m),0,.82),mv(a,0,1.64)],c:1,tr:1,x:[DB,['san',.41]],d:.75,v:60}})(),
'wall-sit':{k:[{p:[0,.45,-.3],r:[0],l:ft(.12,.11),a:{U:[-12,0,4],F:20,n:[0,0,-1]}}],x:[box(0,.8,-.45,1,1.6,.03)],v:65},
// ===== thân trên
'active-hang':{k:[pull(1.53,{a:{c:[0,8]}}),pull(1.585,{r:-6,a:{c:[0,-14]}})],x:[BAR],v:180},
'dead-hang':{k:[pull(1.53)],x:[BAR],v:15},
'scapular-pull-up':{k:[pull(1.53,{a:{c:[0,8]}}),pull(1.585,{r:-8,a:{c:[0,-18]}})],x:[BAR],v:180},
'pull-up':{k:[pull(1.53),pull(2.1,{r:-16,n:-6})],x:[BAR],v:180},
'chin-up':{k:[1.53,2.1].map((s,i)=>pull(s,{r:-i*16,a:{h:[.19,2.155,0],n:[0,0,-1],e:[.35,-1,.7]}})),x:[BAR],v:30},
'neutral-grip-pull-up':{k:[1.53,2.1].map((s,i)=>pull(s,{r:-i*16,a:{h:[.21,2.155,0],n:[-1,0,0],e:[.6,-1,.5]}})),x:[['bars',2.24,.21]],v:150},
'commando-pull-up':(()=>{const a={h:[.05,2.155,.05],n:[-1,0,0],e:[1,-1,.3],g:1},q=(s,x)=>A(pull(s,{z:-.02}),{a,ar:{...a,h:[.05,2.155,-.06]},p:[x,0,0]});return {k:[q(2.08,.16),q(1.53,0),q(2.08,-.16)],m:0,x:[['bars',2.24,0]],v:140}})(),
'l-sit-pull-up':{k:[1.53,2.08].map((s,i)=>pull(s,{r:-i*14},{G:[-86,0,-3],S:4,O:30})),x:[BAR],v:140},
'negative-pull-up':{k:[pull(2.1,{r:-16,n:-6}),pull(1.53)],x:[BAR],d:2.6,v:180},
'towel-pull-up':{k:[1.44,1.88].map((s,i)=>pull(s,{r:-i*8,a:{h:[.16,2.07,0],n:[-1,0,0],e:[.6,-1,.5]}})),x:[BAR,band('hl',[.16,2.24,0]),band('hr',[-.16,2.24,0])],v:20},
'archer-push-up':(()=>{const a=A(pk(.24,{x:.17}),{a:floor(.48,.4,{hf:[.5,0,1],e:[1,.4,-.3]})});return {k:[a,A(pk(.42),{a:floor(.48,.4,{hf:[.5,0,1],e:[1,.4,-.3]})}),swap(a)],v:25}})(),
'typewriter-push-up':(()=>{const a=A(pk(.22,{x:.17}),{a:floor(.48,.4,{hf:[.5,0,1],e:[1,.4,-.3]})});return {k:[a,A(pk(.22),{a:floor(.48,.4,{hf:[.5,0,1],e:[1,.4,-.3]})}),swap(a)],v:25}})(),
'arnold-press':{k:[A(st,{a:{H:[.1,1.38,.2],n:[0,0,-1],e:[.3,-1,.3],g:1}}),A(st,{a:{H:[.33,1.52,.08],n:[-1,0,.1],e:[.6,-1,0],g:1}}),A(st,{a:{H:[.19,1.97,0],n:[-.2,0,1],e:[1,-.3,0],g:1}})],x:[DB],v:25},
'band-pull-apart':{k:[-6,84].map(z=>A(st,{a:{U:[-88,0,z],F:4,n:[0,-1,0],g:1}})),x:[band('hl','hr')],v:160},
'face-pull':{k:[{H:[.08,1.46,.52],n:[0,-1,0],e:[1,-.2,0],g:1},{H:[.25,1.56,.14],n:[-.5,-.6,0],e:[1,-.05,-.5],g:1}].map(a=>A(st,{r:[-5],a})),x:[band('hl',[0,1.5,1.0]),band('hr',[0,1.5,1.0]),POST(0,1.0)],v:130},
'lat-pulldown':{k:[{H:[.27,1.94,.05],n:[0,0,1],e:[1,-.6,.2],g:1},{H:[.3,1.5,.08],n:[0,0,1],e:[.7,-1,-.1],g:1}].map(a=>seat({r:[-6],a})),x:[SEAT,band('hl',[0,1.95,-.05]),band('hr',[0,1.95,-.05])],v:155},
'banded-row':{k:[row({H:[.13,1.3,.51],n:[-1,0,0],g:1},-8),row({H:[.2,1.12,.06],n:[-1,0,0],e:[.3,-.3,-1],g:1},-8)],x:[band('hl',[0,1.0,1.1]),band('hr',[0,1.0,1.1])],v:120},
'towel-row':{k:[row({H:[.08,1.25,.52],n:[-1,0,0],g:1},-24),row({H:[.16,1.12,.12],n:[-1,0,0],e:[.4,-.3,-1],g:1},-14)],x:[band('hl',[0,1.08,.62]),band('hr',[0,1.08,.62]),POST(0,.64)],v:115},
'doorway-row':{k:[{p:[0,.79,-.03],r:[-26],n:[12],l:ft(.1,.22),a:{h:[.3,1.12,.24],n:[-1,0,0],e:[.3,-.2,-1],g:1}},{p:[0,.83,0],r:[-6],l:ft(.1,.22),a:{h:[.3,1.12,.24],n:[-1,0,0],e:[.3,-.2,-1],g:1}}],x:[POST(.4,.3),POST(-.4,.3),box(0,1.82,.3,.84,.05,.05)],v:120},
'inverted-row':{k:[inv(.6),inv(.98)],x:[['bar',1.2,-.42]],v:115},
'bench-dip':{k:[.46,.25].map(y=>({p:[0,y,.1],r:[0],l:ft(.08,.8,{P:-25}),a:{h:[.2,.45,-.06],hf:[0,-.2,1],n:[0,-1,0],e:[.1,.2,-1]}})),x:[box(0,.21,-.16,.9,.42,.28)],v:65},
'chair-dip':{k:[.46,.25].map(y=>({p:[0,y,.1],r:[0],l:ft(.08,.72,{P:-20}),a:{h:[.2,.45,-.06],hf:[0,-.2,1],n:[0,-1,0],e:[.1,.2,-1]}})),x:[box(0,.4,-.2,.46,.05,.36),box(0,.7,-.37,.46,.55,.03),...[[.2,-.05],[-.2,-.05],[.2,-.36],[-.2,-.36]].map(([x,z])=>box(x,.2,z,.03,.4,.03))],v:55},
'dip':{k:[dips(1.63,5),dips(1.37,16)],x:[['bars',1.06,.28]],v:35},
'chest-dip':{k:[dips(1.62,14),dips(1.4,38,{n:[-10]})],x:[['bars',1.06,.28]],v:40},
'bent-over-rear-delt-raise':{k:[bent(hang({V:[0,0,4],F:12}),72),bent(hang({V:[0,0,84],F:12,n:[0,-1,0]}),72)],x:[DB],v:150},
'bicep-curl':{k:[5,132].map((F,i)=>A(st,{a:{U:[i*-6,0,2],F,t:10,g:1}})),x:[DB],v:35},
'hammer-curl':{k:[5,128].map((F,i)=>A(st,{a:{U:[i*-6,0,2],F,t:85,g:1}})),x:[DB],v:45},
'concentration-curl':{k:[8,118].map(F=>seat({r:[34],s:[22],n:[-4],l:ft(.27,.18,{y:28}),a:{V:[2,0,-6],F,t:10,g:1},ar:{h:[.27,.56,.13],n:[0,-1,0],e:[1,.3,0]}})),x:[['dbl'],SEAT],v:15},
'incline-dumbbell-curl':{k:[5,125].map(F=>bench(-38,{V:[8,0,3],F,t:10,g:1})),x:[DB,slant(-38)],v:62},
'spider-curl':{k:[8,125].map(F=>({p:[0,.72,-.12],r:[52],n:[-20],l:ft(.14,-.52,{P:32}),a:{V:[-8,0,2],F,t:10,g:1}})),x:[DB,['pad',52]],v:70},
'dumbbell-bench-press':{k:[bench(-90,pressB),bench(-90,pressT)],x:[DB,BENCH,LEGS],v:60},
'incline-dumbbell-press':{k:[bench(-48,{H:[.32,1.42,.17],n:[0,-1,.3],e:[1,-.6,-.5],g:1}),bench(-48,{H:[.17,1.72,.4],n:[0,-.7,.7],g:1})],x:[DB,slant(-48)],v:58},
'decline-dumbbell-press':{k:[pressB,pressT].map(a=>({p:[0,.78,0],r:[-108],n:[6],l:{f:[.13,.62,.62],an:1,P:20},a})),x:[DB,slant(-108,.78),box(0,.52,.56,.4,.09,.09)],v:60},
'dumbbell-fly':{k:[bench(-90,{U:[-90,0,82],F:14,n:[0,0,1],g:1}),bench(-90,{U:[-90,0,2],F:10,n:[-1,0,0],g:1})],x:[DB,BENCH,LEGS],v:50},
'decline-push-up':{k:[.55,.22].map(s=>pk(s,{fy:.42})),x:[box(0,.21,-.95,.6,.42,.3)],v:65},
'diamond-push-up':{k:[.55,.24].map(s=>pk(s,{a:{h:[.05,.03,.4],hf:[-.6,0,.8],e:[1,.2,-.6]}})),v:50},
'push-up':{k:[.55,.21].map(s=>pk(s)),v:62},
'wide-push-up':{k:[.5,.2].map(s=>pk(s,{a:{h:[.42,.03,.4],hf:[.35,0,1],e:[1,.3,-.4]}})),v:45},
'weighted-push-up':{k:[.55,.21].map(s=>pk(s)),x:[['plate']],v:62},
'explosive-push-up':{k:[pk(.21),pk(.55),pk(.74,{a:{h:[.2,.27,.4]}})],d:.4,v:62},
'incline-push-up':{k:[1.0,.68].map(s=>pk(s,{a:{h:[.22,.48,.12]},ph:52})),x:[box(0,.225,.2,.8,.45,.36)],v:70},
'wall-push-up':{k:[1.36,1.24].map((s,i)=>A(pk(s,{ph:12,z:-.72}),{l:ft(.1,-.72,{P:i?16:8}),a:{h:[.24,1.3,.13],hf:[.1,1,0],n:[0,0,1],e:[.7,-.8,-.3]}})),x:[box(0,.9,.18,1.1,1.8,.03)],v:75},
'knee-push-up':{k:[kneel(.55),kneel(.22)],v:65},
'hindu-push-up':{k:[A(dog(-.86,30,.2),{arc:1}),A(pk(.19,{z:-.86}),{arc:1,a:floor(.2,.2)}),{arc:1,p:[0,.17,.05],r:[76],s:[-56],n:[-18],l:ft(.1,-.86,{P:72}),a:floor(.2,.2)}],d:1.1,v:78},
'pike-push-up':{k:[pike(.52),pike(.27)],v:75},
'feet-elevated-pike-push-up':{k:[0,1].map(i=>({p:[0,1.04-i*.12,-.14+i*.07],r:[150+i*8],n:[5],l:ft(.1,-.83,{h:.45,P:52}),a:floor(.2,.16)})),x:[box(0,.225,-.88,.6,.45,.36)],v:75},
'handstand-push-up':{k:[hs(.65),hs(.3)],v:20},
'wall-handstand-push-up':{k:[hs(.65),hs(.3)],x:[box(0,1.05,.17,1.1,2.1,.03)],v:-145},
'wall-walk':(()=>{const z=-.95,at=t=>{const fy=.42+.76*t,a=-Math.asin((fy+.02-.57)/1.308)*180/Math.PI;return {fy,a,h:z+1.306*C(a),P:60-25*t}},q=j=>{const t=j/12,b=at(t),L=at(Math.ceil(j/2)/6),N=at(Math.floor(j/2)/6),leg=o=>({f:[.09,o.fy+.02,z],an:1,P:o.P});return {p:[0,.55-.522*S(b.a),z+.784*C(b.a)-.024*t],r:[90-b.a],n:[-12],l:leg(L),lr:leg(N),a:floor(.2,N.h),ar:floor(.2,L.h)}};return {k:[0,1,2,3,4,5,6,7,8,9,10,11,12].map(q),x:[box(0,.9,-1.08,1.1,1.8,.03)],m:1,d:.32,v:75}})(),
'scapular-push-up':{k:[pk(.5,{a:{c:[-18,0]}}),pk(.62,{a:{c:[26,0]}})],v:62},
'dumbbell-bent-over-row':{k:[bent(hang()),bent({V:[86,0,14],F:90,n:[-1,0,0],g:1})],x:[DB],v:130},
'one-arm-dumbbell-row':{k:[0,1].map(i=>({p:[0,.835,-.2],r:[78],n:[-18],l:ft(.15,-.14),lr:{k:[.1,.42,-.2],f:[.1,.42,-.6],O:55},a:i?{V:[88,0,10],F:92,n:[-1,0,0],g:1}:hang(),ar:{h:[.17,.4,.38],hf:[0,0,1],n:[0,-1,0],e:[.5,0,-1]}})),x:[['dbl'],box(-.17,.33,.05,.3,.07,1.15),box(-.17,.15,.05,.16,.3,.9)],v:118},
'overhead-tricep':{k:[{H:[.05,1.58,-.2],n:[-1,0,0],e:[.35,1,.35],g:1},{H:[.05,1.9,-.05],n:[-1,0,0],e:[.35,1,.35],g:1}].map(a=>seat({a})),x:[['one'],SEAT],v:115},
'single-arm-dumbbell-tricep-extension':{k:[118,10].map(F=>A(st,{a:{U:[-172,0,8],F,t:85,g:1},ar:hips})),x:[['dbl']],v:125},
'skull-crusher':{k:[100,6].map(F=>bench(-90,{U:[-94,0,-8],F,t:80,g:1})),x:[DB,BENCH,LEGS],v:72},
'single-dumbbell-skullcrusher':{k:[{H:[.05,1.66,.24],n:[-1,0,0],e:[.3,-.1,1],g:1},{H:[.05,1.42,.52],n:[-1,0,0],e:[.3,-.1,1],g:1}].map(a=>bench(-90,a)),x:[['one'],BENCH,LEGS],v:72},
'tricep-kickback':{k:[92,6].map(F=>bent({V:[78,0,4],F,t:85,g:1},68)),x:[DB],v:78},
'seated-dumbbell-press':{k:[{H:[.3,1.52,.05],n:[0,0,1],e:[.6,-1,0],g:1},{H:[.19,1.97,0],n:[0,0,1],e:[1,-.3,0],g:1}].map(a=>seat({a})),x:[DB,SEAT],v:25},
'standing-dumbbell-press':{k:[{H:[.3,1.52,.05],n:[0,0,1],e:[.6,-1,0],g:1},{H:[.19,1.97,0],n:[0,0,1],e:[1,-.3,0],g:1}].map(a=>A(st,{a})),x:[DB],v:25},
'dumbbell-shrug':{k:[-6,38].map(z=>A(st,{a:hang({c:[0,z]})})),x:[DB],v:165},
'front-raise':{k:[A(st,{a:{U:[-6,0,2],F:6,n:[0,0,-1],g:1}}),A(st,{a:{U:[-92,0,2],F:6,n:[0,-1,0],g:1}})],x:[DB],v:55},
'lateral-raise':{k:[A(st,{a:hang({V:[0,0,4],F:10})}),A(st,{a:hang({V:[-6,0,82],F:12,n:[0,-1,0]})})],x:[DB],v:18},
'prone-t-raise':{k:[0,30].map(y=>({p:[0,.12,0],r:[90],n:[-14],l:{G:[0,0,2],S:0,O:55},a:{U:[0,y,84],F:3,n:[0,.3,1]}})),v:155},
'prone-y-raise':{k:[-176,-204].map(x=>({p:[0,.12,0],r:[90],n:[-14],l:{G:[0,0,2],S:0,O:55},a:{U:[x,0,30],F:3,n:[-1,0,0]}})),v:140},
'reverse-snow-angel':{k:[4,84,148].map(z=>({p:[0,.12,0],r:[90],s:[-8],n:[-12],l:{G:[2,0,2],S:0,O:55},a:{U:[z<9?14:z>99?-14:0,z>9&&z<99?14:0,z],F:3,n:[0,0,1]}})),v:150},
'wrist-extension':{k:[-32,38].map(w=>seat({r:[22],s:[10],n:[6],a:{h:[.17,.6,.26],n:[0,-1,0],e:[.3,-.2,-1],w,g:1}})),x:[DB,SEAT],v:50},
// ===== bụng, lưng dưới
'ab-wheel':{k:[{p:[0,.44,-.36],r:[66],s:[26],n:[-6],l:{k:[.09,.06,-.42],f:[.07,.08,-.8],O:50},a:{h:[.13,.13,.2],n:[0,-1,0],e:[1,.2,-.4],g:1}},{p:[0,.24,-.05],r:[86],s:[4],n:[-8],l:{k:[.09,.06,-.42],f:[.07,.08,-.8],O:50},a:{h:[.13,.13,.93],n:[0,-1,0],e:[1,.2,0],g:1}}],x:[['wheel']],v:78},
'back-extension':{k:[hyper({r:[104],s:[40],n:[12]}),hyper({r:[46],s:[-6]})],x:[['pad']],v:130},
'dead-bug':(()=>{const a={p:[0,.11,0],r:[-90],a:{U:[-172,0,4],F:4},ar:{U:[-90,0,0],F:4},l:{G:[-90,0,0],S:90},lr:{G:[-14,0,0],S:6}};return {k:[a,A(a,{a:a.ar,lr:a.l}),swap(a)],d:1.1,v:75}})(),
'pallof-press':{k:[chest,{H:[.05,1.25,.5],n:[-1,0,0],e:[1,-.5,0]}].map(a=>A(st,{p:[0,.8,-.03],r:[8],l:ft(.18,0,{y:10}),a:A(a,{g:1})})),x:[band('hl',[-1.1,1.2,.15]),POST(-1.1,.15)],v:25},
'woodchop':{k:[A(st,{p:[.04,.82,0],s:[0,38],n:[0,8],l:ft(.24,0,{y:14}),a:{H:[.12,1.62,.38],n:[-1,0,0],g:1},ar:{H:[-.02,1.62,.38],n:[-1,0,0],g:1}}),A(sq(.66),{p:[-.06,.66,-.1],r:[24],s:[8,-38],n:[-8,-8],l:ft(.24,0,{y:14}),a:{H:[.0,1.04,.36],n:[-1,0,0],g:1},ar:{H:[.1,1.04,.36],n:[-1,0,0],g:1}})],x:[band('hl',[1.0,1.9,.1]),POST(1.0,.1)],v:15},
'bear-plank':{k:[{p:[0,.47,-.2],r:[82],n:[-20],l:ft(.12,-.56,{P:66}),a:floor(.18,.31)}],v:70},
'bicycle-crunch':(()=>{const a=crP({s:[36,-26],n:[20,-8],l:{G:[-22,0,0],S:14},lr:{G:[-108,0,0],S:108}});return {k:[a,swap(a)],d:.8,v:62}})(),
'bird-dog':(()=>{const a=A(quad,{a:{h:[.18,.62,.84],hf:[0,.05,1],n:[-1,0,0],e:[1,0,0]},ar:floor(.17,.31),lr:{G:[-4,0,0],S:4,O:30},l:quad.l});return {m:0,k:[a,A(quad,{ar:quad.a,lr:quad.l}),swap(a)],d:1,v:72}})(),
'copenhagen-plank':{k:[splank(.46,{t:12,k:{l:{G:[0,0,8],S:2,O:5},lr:{G:[-12,0,-6],S:12}}})],x:[box(.74,.24,0,.32,.48,.4)],v:8},
'crunch':{k:[crP({s:[4]}),crP({s:[32],n:[14]})],v:75},
'decline-sit-up':{k:[-112,-52].map((r,i)=>({p:[0,.62,0],r:[r],s:[i?24:6],n:[i?14:6],l:{f:[.12,.52,.62],an:1,P:20},a:behind})),x:[slant(-112,.62),box(0,.42,.56,.4,.09,.09)],v:72},
'dragon-flag':{k:[-158,-100].map((r,i)=>({sh:[.57,-.4],r:[r],n:[i?0:44],l:{G:[0,0,0],S:2,O:45},a:{U:[-172,0,6],F:88,t:80,g:1}})),x:[box(0,.42,-.42,.32,.07,1.0),box(0,.19,-.42,.16,.38,.7)],d:1.7,v:75},
'dumbbell-side-bend':{k:[A(st,{s:[0,0,26],a:hang({F:3}),ar:behind}),A(st,{s:[0,0,-22],a:hang({F:3}),ar:behind})].map(q=>A(q,{l:ft(.15,0,{y:10}),s:q.s.map(x=>-x)})),x:[['dbl']],v:8},
'flutter-kick':(()=>{const a=legs2(-36,3,{s:[18],n:[14],a:{U:[-6,0,12],F:4,n:[0,0,-1]},lr:{G:[-14,0,0],S:3,O:35}});return {k:[a,swap(a)],d:.3,v:75}})(),
'hanging-knee-raise':{k:[pull(1.53),pull(1.55,{r:-22},{G:[-108,0,-3],S:105,O:20})],x:[BAR],v:50},
'hanging-leg-raise':{k:[pull(1.53),pull(1.55,{r:-20},{G:[-92,0,-3],S:5,O:35})],x:[BAR],v:55},
'heel-tap':(()=>{const a=crP({s:[34,0,-24],n:[16],l:ft(.13,.32),a:{U:[-6,0,6],F:4,n:[-1,0,0]}});return {k:[a,swap(a)],d:.7,v:35}})(),
'hollow-body-hold':{k:[legs2(-24,3,{s:[28],n:[14],a:{U:[-168,0,6],F:3}})],v:75},
'hollow-rock':{k:[-1,1].map(i=>legs2(-24,3,{p:[0,.14,-i*.05],r:[-90+i*13],s:[28],n:[14],a:{U:[-168,0,6],F:3}})),d:.8,v:75},
'l-sit-hold':{k:[{sh:[.86,0],r:[0],l:{G:[-88,0,-3],S:3,O:35},a:{h:[.24,.33,.03],n:[-1,0,0],e:[.2,0,-1],g:1}}],x:[['bars',.25,.24,.4]],v:55},
'lying-leg-raise':{k:[legs2(-5,3),legs2(-88,4)],v:75},
'plank':{k:[pk(.34,{a:null,k:{a:{V:[0,0,0],F:91,n:[-1,0,0],g:.8}}})],v:68},
'plank-shoulder-tap':{m:0,k:[tap,A(plankTop,{ar:plankTop.a}),swap(tap)],d:.6,v:40},
'push-up-shoulder-tap':{m:0,k:[tap,A(plankTop,{ar:plankTop.a}),pk(.21),A(plankTop,{ar:plankTop.a}),swap(tap)],d:.6,v:40},
'reverse-crunch':{k:[{sh:[.105,-.5],r:[-90],l:{G:[-90,0,0],S:95},a:lie.a},{sh:[.105,-.5],r:[-128],s:[34],n:[6],l:{G:[-108,0,0],S:80},a:lie.a}],v:75},
'russian-twist':{k:[vsit(52),vsit(-52)],d:.7,v:30},
'weighted-russian-twist':{k:[vsit(52,1),vsit(-52,1)],x:[['one']],d:.8,v:30},
'seated-knee-tuck':{k:[{G:[-52,0,0],S:14},{G:[-112,0,0],S:112}].map((l,i)=>({p:[0,.55,-.1],r:[i?-18:-40],s:[i?12:4],n:[10],l,a:{h:[.2,.5,-.2],hf:[.3,-.2,1],n:[0,-1,0],e:[.1,0,-1]}})),x:[box(0,.21,-.2,.9,.42,.42)],v:65},
'side-plank':{k:[splank(.38)],v:8},
'side-plank-hip-dip':{k:[splank(.38),splank(.27,{t:9,s:-22,v:0})],v:8},
'superman':{k:[{p:[0,.12,0],r:[90],n:[-4],l:{G:[0,0,2],S:0,O:55},a:{U:[-172,0,8],F:3}},{p:[0,.12,0],r:[86],s:[-22],n:[-12],l:{G:[17,0,4],S:3,O:50},a:{U:[-166,0,10],F:3}}],v:130},
'superman-hold':{k:[{p:[0,.12,0],r:[86],s:[-22],n:[-12],l:{G:[17,0,4],S:3,O:50},a:{U:[-166,0,10],F:3}}],v:130},
'toe-touch':{k:[A(st,{l:ft(.07,0),a:{U:[-172,0,4],F:4}}),{p:[0,.84,-.12],r:[84],s:[38],n:[20],l:ft(.07,0),a:{U:[-120,0,0],F:4}}],v:78},
'v-up':{k:[legs2(-3,2,{a:{U:[-174,0,4],F:3}}),{p:[0,.12,0],r:[-52],s:[30],n:[8],l:{G:[-108,0,0],S:4,O:35},a:{U:[-108,0,0],F:4}}],d:1,v:75},
};
// bài dùng chung động tác với bài khác, chỉ khác dụng cụ
const P=POSES,like=(to,from,x)=>P[to]={...P[from],x:[...(P[from].x||[]),...x]};
like('banded-clamshell','clamshell',[knees]);like('banded-donkey-kick','donkey-kick',[knees]);like('banded-fire-hydrant','fire-hydrant',[knees]);like('banded-frog-pump','frog-pump',[knees]);
like('banded-glute-bridge','glute-bridge',[knees]);like('banded-hip-thrust','hip-thrust',[knees]);like('dumbbell-hip-thrust','hip-thrust',[['hipdb']]);like('banded-kickback','kickback',[]);
like('banded-lateral-walk','lateral-walk',[]);like('banded-monster-walk','monster-walk',[]);like('banded-seated-hip-abduction','seated-hip-abduction',[]);like('banded-standing-hip-abduction','standing-hip-abduction',[]);
like('bodyweight-squat','squat',[]);like('dumbbell-curtsy-lunge','curtsy-lunge',[DB]);P['dumbbell-curtsy-lunge'].k=P['curtsy-lunge'].k.map(q=>A(q,{a:hang()}));
P['banded-squat']={k:[A(st,{l:ft(.18,0,{y:22})}),A(sq(),{r:[34]})].map(q=>A(q,{a:{H:[.2,1.42,.13],n:[-.3,0,1],e:[.4,-1,.3],g:1}})),x:[band('hl','Al'),band('hr','Ar')],v:40};
like('side-lying-hip-abduction','side-lying-leg-raise',[]);like('banded-face-pull','face-pull',[]);like('banded-lat-pulldown','lat-pulldown',[]);like('dumbbell-overhead-tricep-extension','overhead-tricep',[]);like('dumbbell-skull-crusher','skull-crusher',[]);
like('rear-delt-fly','bent-over-rear-delt-raise',[]);like('weighted-chin-up','chin-up',[['belt']]);like('weighted-pull-up','pull-up',[['belt']]);like('weighted-dip','dip',[['belt']]);
like('banded-pallof-press','pallof-press',[]);like('banded-woodchop','woodchop',[]);like('banded-dead-bug','dead-bug',[band('hl','Ar'),band('hr','Al')]);

// hai bài cổ không có trong app, giữ lại từ bản trước
const turn=n=>{const a=A(st,{n});return {k:[a,st,swap(a)],v:20,near:1}};
Object.assign(P,{'nghieng-co':turn([0,0,38]),'xoay-co':turn([0,62,0])});
export const EXTRA=[{slug:'nghieng-co',name:'Nghiêng cổ',group:'neck',m:['Cơ bậc thang','Cơ ức đòn chũm'],p:['Cơ thang trên','Cơ nâng vai','Cơ gối']},{slug:'xoay-co',name:'Xoay cổ',group:'neck',m:['Cơ ức đòn chũm','Cơ gối'],p:['Cơ dưới chẩm','Cơ duỗi cổ sâu']}];

// ---------- nhóm cơ của app -> cơ trên mô hình
const QUAD=['Cơ thẳng đùi','Cơ rộng ngoài','Cơ rộng trong','Cơ rộng giữa'],HAM=['Cơ nhị đầu đùi','Cơ bán gân','Cơ bán màng'],GLU=['Cơ mông lớn','Cơ mông nhỡ','Cơ mông bé'],ERE=['Cơ chậu sườn','Cơ dài ngực','Cơ gai ngực','Cơ nhiều chân','Cơ vuông thắt lưng'],
 LAT=['Cơ lưng rộng','Cơ tròn lớn'],UPB=['Cơ thang giữa','Cơ thang dưới','Cơ trám lớn','Cơ trám bé'],HIPF=['Cơ thẳng đùi','Cơ thắt lưng lớn','Cơ chậu'],OBL=['Cơ chéo bụng ngoài','Cơ chéo bụng trong'],ABD=['Cơ mông nhỡ','Cơ mông bé','Cơ căng mạc đùi'];
export const MAP={Quads:QUAD,Hamstrings:HAM,Glutes:GLU,Calves:['Cơ bụng chân','Cơ dép'],Adductors:['Cơ khép lớn','Cơ khép dài','Cơ khép ngắn','Cơ lược','Cơ thon'],Legs:[...QUAD,'Cơ mông lớn',...HAM],'Posterior Chain':['Cơ mông lớn',...HAM,...ERE],
 Core:['Cơ thẳng bụng',...OBL,'Cơ ngang bụng'],'Lower Back':ERE,Chest:['Cơ ngực lớn'],Lats:LAT,'Upper Back':UPB,Back:[...LAT,...UPB],'Rear Delts':['Cơ delta sau'],Shoulders:['Cơ delta trước','Cơ delta giữa','Cơ delta sau'],Biceps:['Cơ nhị đầu cánh tay','Cơ cánh tay'],Triceps:['Cơ tam đầu cánh tay'],
 Forearms:['Cơ cánh tay quay','Cơ gập cổ tay quay','Cơ gập cổ tay trụ','Cơ gập các ngón nông','Cơ gập các ngón sâu'],Grip:['Cơ gập các ngón nông','Cơ gập các ngón sâu','Cơ gập cổ tay quay','Cơ gập cổ tay trụ'],Cardio:[]};
// cùng tên nhóm nhưng động tác ăn vào phần khác: [danh sách bài, nhóm của app, cơ thật sự làm]
const FD=['Cơ delta trước'],FM=['Cơ delta trước','Cơ delta giữa'];
const FIX=[
 [/push-up|dip|pec-deck|press$|fly|plank|crawl|climber|burpee|sprawl|thrust|inchworm|front-raise|crab|walk$|ab-wheel|bug|bird|l-sit-hold/,'Shoulders',FD],[/(arnold|seated-dumbbell|standing-dumbbell|overhead|push|machine-shoulder)-press|upright-row|handstand|pike|wall-walk|battle/,'Shoulders',FM],[/lateral-raise/,'Shoulders',['Cơ delta giữa','Cơ trên gai']],[/pull-apart|face-pull|prone|snow/,'Shoulders',['Cơ delta sau','Cơ dưới gai','Cơ tròn bé']],
 [/abduction|clamshell|hydrant|lateral-walk|monster|side-lying/,'Glutes',[...ABD,'Cơ mông lớn']],[/twist|woodchop|side-|heel-tap|copenhagen|pallof|bicycle/,'Core',[...OBL,'Cơ thẳng bụng']],
 [/raise|sit|flag|kick|hollow|tuck|v-up/,'Quads',HIPF],[/crunch|bug/,'Legs',HIPF],[/shrug/,'Upper Back',['Cơ thang trên','Cơ nâng vai']],[/^scapular-push-up/,'Upper Back',['Cơ răng trước']],[/^wrist-extension/,'Forearms',['Cơ duỗi cổ tay quay dài','Cơ duỗi cổ tay quay ngắn','Cơ duỗi cổ tay trụ','Cơ duỗi các ngón']],[/copenhagen/,'Quads',MAP.Adductors]];
export function muscles(e){if(e.m)return e;const of=g=>FIX.reduce((r,[re,k,m])=>k===g&&re.test(e.slug)?m:r,MAP[g]||[]);const m=new Set(of(e.muscle)),p=new Set(e.secondary.flatMap(of).filter(n=>!m.has(n)));return {m:[...m],p:[...p]}}
