import{r as W,j as e,h as E,y as P,H as se,aq as ae}from"./feedbackModel-A3L_912K.js";import{C as re,T as ne,w as ie,as as oe,y as le,x as G,J as pe,B as q,cp as ce,af as I,bT as de,aV as fe,dc as he,ah as xe,cq as ke,ab as me,aq as ue}from"./main-BxaftqLK.js";import{u as ge}from"./useRoundReport-DdrnofG4.js";const je=["garden","lagoon","sky"],ye=["heart","star","flower"],K={heart:"하트",star:"별",flower:"꽃"},S={heart:"하트를 톡 눌러 봐!",star:"별을 톡 눌러 봐!",flower:"꽃을 톡 눌러 봐!"},O=me("토끼",G.hideBoo),_="토끼를 잘 봐!",D="다음엔 어디서 까꿍?",be=[{places:2,loop:[0],turns:1,watch:"쏙, 또 쏙!",why:"또 같은 자리에서 나왔어!"},{places:2,loop:[0,1],turns:1,watch:"이쪽, 저쪽!",why:"양쪽에서 번갈아 나왔어!"},{places:3,loop:[0,1],turns:2,watch:"두 곳만 쏙쏙!",why:"두 곳만 번갈아 뛰었어!"},{places:2,loop:[0,0,1,1],turns:3,watch:"두 번씩 쏙쏙!",why:"한 곳에서 두 번씩 나왔어!"},{places:3,loop:[0,1,2],turns:2,watch:"빙글, 한 바퀴!",why:"세 곳을 차례로 돌았어!"},{places:3,loop:[0,1,2,1],turns:3,watch:"갔다가 돌아와!",why:"끝에서 돌아왔어!"}];function we(a,t,n,r){const s=be[Math.max(1,Math.min(6,t))-1],{places:p,loop:c,turns:d}=s,i=2*c.length+E(0,Math.min(2,c.length-1)),f=Array.from({length:p},(w,u)=>u),k=t>=6?f:P(f),m=t>=6?E(0,c.length-1):0,g=Array.from({length:i+d},(w,u)=>k[c[(m+u)%c.length]]);return{id:a,plan:n,rule:s,path:g,demo:i,world:se(je.filter(w=>w!==r?.world)),marks:P([...ye]).slice(0,p)}}function $e({level:a,plan:t,onResult:n,onWin:r,onHome:s,stars:p}){const c=ge(n),[d,i]=W.useState(0),[f,k]=W.useState(null),m=W.useRef(null);return W.useLayoutEffect(()=>{if(m.current?.id===d)return;const g=we(d,a,t(),m.current);m.current=g,c.start(g.plan.guided),k(g)},[d,a,t,c]),e.jsxs(re,{scene:"tower",buddy:!1,challenge:f?.plan.challenge,children:[e.jsx("style",{children:Be}),e.jsx(ne,{onHome:s,stars:p,title:"어디서 까꿍?",emoji:"🐰",shortTitle:!1}),f&&e.jsx(Me,{round:f,report:c,onWin:r,next:()=>i(d+1)},f.id)]})}function Me({round:a,report:t,onWin:n,next:r}){const{after:s,clearAll:p}=ie(),c=oe(),{rule:d,path:i,marks:f,world:k,plan:m}=a,[g,w]=W.useState({phase:"watch",seen:0,beat:-1,up:!1,help:m.guided?"guided":null,guest:-1}),u=W.useRef(g);function h(o){u.current={...u.current,...o},w(u.current)}function M(){const{phase:o,help:l,seen:x}=u.current,j=S[f[i[x]]],L=a.id===0&&o==="watch";h({phase:"ask",up:!1,beat:-1}),q(l?j:L?"어디서 나올까? 톡 눌러 봐!":D),!l&&s(t.troubled()?5e3:ae,()=>{t.idle(),h({help:"idle"}),q(j)})}function Z(o,l){const x=u.current.phase==="replay";h({beat:o,up:!0,seen:x?l:o+1}),pe(1+i[o]*3),o===0&&q(d.loop.length===1?d.watch:_,{interrupt:x}),o===d.loop.length&&o>1&&q(d.watch,{interrupt:!1});const j=x||d.loop.length>2;s(j?500:640,()=>{h({up:!1}),k==="garden"&&ce(),k==="lagoon"&&I(1),s(j?250:280,()=>o+1<l?Z(o+1,l):M())})}W.useEffect(()=>{if(c)return le(O),s(m.challenge?950:360,()=>Z(0,a.demo)),p},[c]);function H(){const{phase:o,seen:l}=u.current;if(!(!c||o!=="ask"&&o!=="replay")){if(p(),o==="replay"){M();return}h({phase:"replay",guest:-1}),Z(0,l)}}function U(){q(d.why,{interrupt:!1});const o=l=>{if(ue()&&l<3900){s(100,()=>o(l+100));return}t.win(),n(),s(m.challenge&&!t.troubled()?3600:1400,r)};s(1900,()=>o(1900))}function $(o){const{phase:l,seen:x,help:j}=u.current;if(!c||l!=="ask")return;const L=i[x];if(o!==L){if(j==="guided"||j==="miss")return;p(),h({help:"miss",guest:o}),t.miss(),k==="garden"?de():k==="lagoon"?I(3):fe(),q(S[f[L]]),s(1500,()=>h({guest:-1}));return}p();const v=x+1===i.length;h({phase:v?"win":"pop",seen:x+1,beat:x,up:!0,guest:-1}),v?he():xe(),q(O,{speed:1.08}),v?U():s(920,()=>{h({up:!1,help:m.guided?"guided":null}),ke(o),s(290,M)})}const{phase:Q,seen:R,beat:y,up:A,guest:C,help:B}=g,z=Q==="ask",Y=Q==="watch"||Q==="replay",V=Q==="win",F=i[R],N=z&&B!==null,ee=d.loop.length>1&&y<d.loop.length?_:d.watch,te=Y?ee:V?d.why:z?N?S[f[F]]:D:G.hideBoo;return e.jsxs("div",{className:"peek-stage","data-world":k,"data-round":a.id,"data-phase":Q,"data-guided":m.guided||void 0,"data-help":B??void 0,"data-turn":Math.max(0,R-a.demo),children:[e.jsx(ze,{world:k}),e.jsxs("div",{className:"peek-layout",children:[e.jsx("div",{className:"peek-caption","aria-live":"polite",children:e.jsxs("span",{className:"peek-say",children:[e.jsx("svg",{viewBox:"0 0 64 64","aria-hidden":!0,children:Y?e.jsx(qe,{}):z?e.jsx(J,{}):e.jsx(T,{mark:f[i[y]]})}),te]})}),e.jsxs("div",{className:"peek-field","data-places":f.length,children:[A&&y>0&&i[y-1]!==i[y]&&e.jsx(Le,{from:i[y-1],to:i[y],places:f.length}),f.map((o,l)=>{const x=l===F,j=c&&z&&(x||B!=="guided"&&B!=="miss"),L=l===0?"왼쪽":l===f.length-1?"오른쪽":"가운데";return e.jsx("button",{type:"button",className:"peek-spot","aria-label":`${L} ${K[o]}${N&&x?", 여기를 눌러 봐":""}`,disabled:!j,"data-move":j?x?"right":"wrong":void 0,"data-lit":N&&x||void 0,"data-dim":N&&!x&&C!==l||void 0,onPointerDown:v=>{v.button===0&&$(l)},onClick:v=>{v.detail===0&&$(l)},children:e.jsx(Qe,{world:k,mark:o,raised:A&&i[y]===l,guest:C===l,ask:z&&!N,point:N&&x,party:V&&i[y]===l})},l)})]}),e.jsx(ve,{round:a,scene:g,replay:H})]})]})}function ve({round:a,scene:t,replay:n}){const{path:r,rule:s,marks:p}=a,{phase:c,beat:d,seen:i,help:f}=t,k=c==="replay",m=c==="ask",g=m&&f?i:d,w=r.length>7?Math.ceil(r.length/2):r.length;return e.jsxs("div",{className:"peek-memory","data-long":r.length>5||void 0,children:[e.jsx("div",{className:"peek-chain",role:"img","data-loop":s.loop.length,style:{gridTemplateColumns:`repeat(${w}, minmax(0, 1fr))`},"aria-label":`지나온 자리 ${r.slice(0,i).map(u=>K[p[u]]).join(", ")}`,children:r.map((u,h)=>{const M=m&&i===h,Z=h<i,H=h<g&&(g-h)%s.loop.length===0;return e.jsx("span",{className:"peek-bead","aria-hidden":!0,"data-filled":Z||void 0,"data-focus":h===g||M||void 0,"data-pair":H||void 0,style:{animationDelay:`${h%s.loop.length*310}ms`},children:Z||M&&f?e.jsx("svg",{viewBox:"0 0 64 64",children:e.jsx(T,{mark:p[u]})}):M?"?":null},h)})}),e.jsx("button",{type:"button",className:"peek-replay",disabled:!m&&!k,"aria-label":k?"다시 보기 멈추고 고르기":"토끼가 나온 자리 다시 보기",onClick:n,children:e.jsx("svg",{viewBox:"0 0 48 48","aria-hidden":!0,children:k?e.jsx("rect",{x:"12",y:"12",width:"24",height:"24",rx:"6",fill:"currentColor"}):e.jsx("path",{d:"M10 21a15 15 0 1 1 4 14M6 11l3 12 11-4",fill:"none",stroke:"currentColor",strokeWidth:"5",strokeLinecap:"round",strokeLinejoin:"round"})})})]})}function T({mark:a}){return a==="heart"?e.jsxs("g",{children:[e.jsx("path",{d:"M32 57C26 54 5 40 5 24 5 7 23 3 32 16 42 3 59 8 59 24 59 38 42 52 32 57Z",fill:"#ff5676",stroke:"#c63058",strokeWidth:"3"}),e.jsx("path",{d:"M13 25q0-8 8-9",fill:"none",stroke:"#ffd2ce",strokeWidth:"5",strokeLinecap:"round"})]}):a==="star"?e.jsxs("g",{strokeLinejoin:"round",children:[e.jsx("path",{d:"M32 5Q35 5 42 21L57 23Q63 24 57 30L46 41 49 55Q50 61 43 57L32 51 18 58Q13 60 14 54L17 40 5 28Q2 23 9 22L23 20Q29 5 32 5Z",fill:"#5795ff",stroke:"#3651b2",strokeWidth:"3"}),e.jsx("path",{d:"M14 28l13-2 5-11",fill:"none",stroke:"#cbf6ff",strokeWidth:"5",strokeLinecap:"round"})]}):e.jsxs("g",{children:[[0,60,120,180,240,300].map(t=>e.jsx("ellipse",{transform:`rotate(${t} 32 32)`,cx:"32",cy:"16",rx:"11",ry:"13",fill:"#ffb422",stroke:"#dc721c",strokeWidth:"2.5"},t)),e.jsx("circle",{cx:"32",cy:"32",r:"12",fill:"#fff6b6",stroke:"#dc721c",strokeWidth:"2.5"})]})}function qe(){return e.jsx("g",{stroke:"#754d50",strokeWidth:"3",children:[18,46].map(a=>e.jsxs("g",{children:[e.jsx("ellipse",{cx:a,cy:"32",rx:"14",ry:"19",fill:"#fff"}),e.jsx("ellipse",{cx:a,cy:"37",rx:"8",ry:"10",fill:"#413353",stroke:"none"}),e.jsx("circle",{cx:a+2,cy:"33",r:"3",fill:"white",stroke:"none"})]},a))})}function J(){return e.jsxs("g",{strokeLinecap:"round",strokeLinejoin:"round",children:[e.jsx("path",{d:"M9 17l5 2M16 6l4 4M30 3v5M42 9l-4 4",fill:"none",stroke:"#ef8230",strokeWidth:"4"}),e.jsx("path",{d:"M22 38V19c0-8 11-8 11 0v9q6-5 11 1 6-3 9 3 7 0 6 9-1 20-19 20H30q-9 0-15-9L6 39c-4-7 4-12 9-7Z",fill:"#ffdb8a",stroke:"#8a4834",strokeWidth:"3.5"}),e.jsx("path",{d:"M27 21v19m11-9v5m10-3v5",fill:"none",stroke:"#fff6cf",strokeWidth:"4"})]})}function We({happy:a}){return e.jsxs("g",{stroke:"#75474a",strokeWidth:"3.6",strokeLinejoin:"round",strokeLinecap:"round",fill:"#fffaf0",children:[e.jsx("ellipse",{cx:"100",cy:"210",rx:"44",ry:"55"}),e.jsx("path",{d:"M59 186q45 19 82-1l-6-18H65Z",fill:"#ff795e"}),e.jsxs("g",{className:"peek-wave",children:[e.jsx("path",{d:"M137 204c27 0 54-40 31-48-18-6-15 21-35 21"}),e.jsx("ellipse",{cx:"164",cy:"170",rx:"7",ry:"9",fill:"#ffb4a8",stroke:"none"})]}),e.jsx("path",{d:"M66 206c-13 7-39-17-29-31s16 3 30 4"}),e.jsxs("g",{className:"peek-head",children:[[-1,1].map(t=>e.jsx("g",{transform:`translate(100 0) scale(${t} 1)`,children:e.jsxs("g",{className:"peek-ear",children:[e.jsx("path",{d:"M12 93C14 45 32 10 52 18c23 8 4 62-9 84Z"}),e.jsx("path",{d:"M24 87C30 51 40 29 49 32c11 4 0 37-11 58Z",stroke:"none",fill:"#ffa9b6"})]})},t)),e.jsx("path",{d:"M100 70c39 0 61 19 65 49 14 18 5 44-18 54-24 11-69 12-94 1-26-11-31-36-17-54 3-31 27-50 64-50Z"}),e.jsx("path",{d:"M52 164q44 22 96 0",fill:"none",stroke:"#ffe5d4",strokeWidth:"7"}),e.jsxs("g",{transform:"translate(137 78) rotate(30)",strokeWidth:"2.6",children:[e.jsx("path",{d:"M-3-6q-16-15-4-17l6 9q6-17 11-8l-6 17Z",fill:"#88cf61"}),e.jsx("path",{d:"M-10-4q1-7 10-6 11 0 10 8L3 17q-4 7-7-1Z",fill:"#ff9240"}),e.jsx("path",{d:"M-9-1h7m5 8h3",stroke:"#b95431"})]}),[0,1].map(t=>e.jsxs("g",{transform:`translate(${t?129:71} 125)`,children:[e.jsx("ellipse",{cx:t?16:-16,cy:"19",rx:"13",ry:"8",fill:"#ffacac",stroke:"none"}),a?e.jsx("path",{d:"M-9 3q9-17 18 0",fill:"none",strokeWidth:"6"}):e.jsxs("g",{stroke:"none",children:[e.jsx("ellipse",{rx:"7.5",ry:"10",fill:"#392a40"}),e.jsx("circle",{cx:"-2",cy:"-4",r:"3.1",fill:"white"})]})]},t)),e.jsx("path",{d:"M89 141Q100 149 111 141C110 163 90 164 89 141Z",fill:"#ff837d",strokeWidth:"3"}),e.jsx("path",{d:"M83 139q9 9 17-3 7 12 17 3",fill:"none"}),e.jsx("path",{d:"M96 133q4-3 8 0l-4 4Z",fill:"#794649"})]})]})}function Ze({world:a}){const t=a==="lagoon",n=a==="sky",r=t?"#94e563":n?"#bd9aff":"#ffd454";return e.jsxs("g",{stroke:"#64445c",strokeWidth:"4",strokeLinejoin:"round",fill:r,children:[n?e.jsx("path",{d:"M50 157l-6-50 35 21h40l36-21-6 50"}):t?null:e.jsx("path",{d:"M99 133Q56 114 72 102q16-9 26 20 11-40 25-24 9 10-24 35Z",fill:"#90d559"}),e.jsx("path",{d:"M43 217c-8-56 11-95 57-95s65 39 57 95"}),[73,127].map(s=>e.jsxs("g",{children:[t&&e.jsx("circle",{cx:s,cy:"132",r:"22"}),(t||n)&&e.jsx("circle",{cx:s,cy:t?133:157,r:"17",fill:"white",stroke:"none"}),n?e.jsx("path",{d:`M${s-9} 157q9 11 18 0`,fill:"none",strokeLinecap:"round"}):e.jsx("circle",{cx:s,cy:t?133:157,r:"6",stroke:"none",fill:"#423155"}),e.jsx("ellipse",{cx:s===73?62:138,cy:"174",rx:"9",ry:"5",fill:"#ff9989",stroke:"none"})]},s)),t?e.jsxs(e.Fragment,{children:[e.jsx("path",{d:"M84 163q16 20 32 0Z",fill:"#ff80a3"}),e.jsxs("g",{className:"peek-bubble",fill:"#b6f5ff",stroke:"white",strokeWidth:"3",children:[e.jsx("circle",{cx:"118",cy:"155",r:"18"}),e.jsx("circle",{cx:"112",cy:"149",r:"4",fill:"white"})]})]}):e.jsx("path",{d:"M86 169q14-15 28 0l-14 11Z",fill:"#ff8a39",strokeWidth:"3"})]})}const X={heart:{hi:"#ffab89",body:"#ff786f",shadow:"#dd4c59",ink:"#9a3f51"},star:{hi:"#93ccff",body:"#639ff3",shadow:"#4a6dd3",ink:"#3e4b96"},flower:{hi:"#8beac5",body:"#39c89b",shadow:"#18a088",ink:"#236f69"}};function Ne({world:a,mark:t}){const{body:n,hi:r,shadow:s,ink:p}=X[t];return e.jsxs("g",{stroke:p,strokeWidth:"4",strokeLinejoin:"round",strokeLinecap:"round",fill:n,children:[a==="garden"?e.jsxs(e.Fragment,{children:[e.jsx("path",{d:"M26 207h148l-14 68q-3 17-60 17t-60-17Z",fill:s}),e.jsx("path",{d:"M28 212h140l-15 57q-5 17-57 16t-56-14Z",stroke:"none"}),e.jsx("path",{d:"M42 229l7 30",stroke:r,strokeWidth:"9"}),e.jsx("path",{d:"M17 197q83 9 166 0v18q0 10-83 10t-83-10Z",fill:r}),e.jsx("path",{d:"M28 207l22 2",stroke:"#fff8df",strokeWidth:"6"})]}):a==="lagoon"?e.jsxs(e.Fragment,{children:[e.jsx("path",{d:"M13 191Q95 220 187 191L161 263Q151 284 100 285T39 263Z",fill:s}),e.jsx("path",{d:"M20 214L104 237 180 214 158 260Q139 287 42 262Z",stroke:"none"}),e.jsx("path",{d:"M7 188l93 21 93-21-18 46-75 15-75-15Z",fill:r}),e.jsx("path",{d:"M22 201l30 7m126-7-30 7",stroke:"white",strokeWidth:"5",opacity:".8"}),e.jsx("path",{d:"M10 274q15 12 30 0t30 0 30 0 30 0 30 0 30 0",stroke:"#edffff",strokeWidth:"10",fill:"none"})]}):e.jsxs(e.Fragment,{children:[e.jsx("path",{d:"M48 280c-49 0-53-62-15-66 7-31 30-34 47-19q20-26 40 0c17-15 42-12 47 19 36 4 35 66-14 66q-22 23-53 5-31 18-52-5Z"}),e.jsx("path",{d:"M24 242q2-15 16-15 10-28 26-23M142 204q11 1 17 19",stroke:r,strokeWidth:"13",fill:"none"}),e.jsx("path",{d:"M27 260q10 14 25 11 16 17 40 7m15 0q24 10 42-7 15 2 23-11",stroke:s,strokeWidth:"10",fill:"none"})]}),e.jsx("circle",{cx:"100",cy:"245",r:"42",fill:s,stroke:"none"}),e.jsx("circle",{cx:"100",cy:"240",r:"40",fill:"#fff9e9"}),e.jsx("circle",{cx:"100",cy:"240",r:"34",stroke:r,fill:"none",strokeWidth:"2.5",strokeDasharray:"3 6"}),e.jsx("g",{transform:"translate(68 208)",stroke:"none",children:e.jsx(T,{mark:t})})]})}function b({x:a,y:t,size:n}){return e.jsx("path",{transform:`translate(${a} ${t}) scale(${n/10})`,d:"M0-12Q1-2 10 0 1 2 0 12-1 2-10 0-1-2 0-12Z",fill:"#ffdc59",stroke:"#fffdeb",strokeWidth:"2.4"})}function Le({from:a,to:t,places:n}){const r=(a+.5)*600/n,s=(t+.5)*600/n,p=`M${r} 210Q${(r+s)/2} -70 ${s} 210`;return e.jsx("svg",{"aria-hidden":!0,className:"peek-arc",viewBox:"0 0 600 322",preserveAspectRatio:"none",children:e.jsx("path",{d:p,fill:"none",stroke:"#fffdf1",strokeWidth:"9",strokeLinecap:"round",strokeDasharray:"3 23"})})}function Qe({world:a,mark:t,raised:n,guest:r,ask:s,point:p,party:c}){const{hi:d,ink:i}=X[t];return e.jsxs("svg",{className:"peek-portrait",viewBox:"0 0 200 322","aria-hidden":!0,"data-act":t,children:[e.jsx("ellipse",{cx:"100",cy:"291",rx:"82",ry:"12",fill:a==="sky"?"#5a479e":"#224e67",opacity:".19"}),a==="garden"&&e.jsxs("g",{fill:"#5ccc68",stroke:"#2f845a",strokeWidth:"3",children:[e.jsx("path",{d:"M59 205Q10 204 8 156q41 2 51 49Z"}),e.jsx("path",{d:"M136 199q4-43 49-54 3 47-49 54Z"}),e.jsx("path",{d:"M140 202q19-33 54-22-16 29-54 22Z",fill:"#a4df54"})]}),e.jsx("ellipse",{cx:"100",cy:"199",rx:"82",ry:"17",fill:i,stroke:d,strokeWidth:"6"}),e.jsxs("svg",{x:"0",y:"0",width:"200",height:"217",viewBox:"0 0 200 217",overflow:"hidden",children:[e.jsx("g",{className:"peek-rise","data-up":n||void 0,children:e.jsx("g",{className:"peek-body",children:e.jsx(We,{happy:c})})}),r&&e.jsx("g",{className:"peek-guest",children:e.jsx(Ze,{world:a})})]}),n&&e.jsxs("g",{className:"peek-sparks",children:[e.jsx(b,{x:30,y:76,size:12}),e.jsx(b,{x:177,y:99,size:10}),c&&e.jsxs(e.Fragment,{children:[e.jsx(b,{x:95,y:35,size:11}),e.jsx(b,{x:19,y:116,size:8}),e.jsx(b,{x:180,y:51,size:7})]})]}),e.jsx(Ne,{world:a,mark:t}),s&&e.jsxs("g",{className:"peek-question",children:[e.jsx("path",{d:"M112 151l-12 18-12-18a36 36 0 1 1 24 0",fill:"#fffefa",stroke:i,strokeWidth:"3.5"}),e.jsx("path",{d:"M89 110c0-18 26-17 23-1-1 9-12 9-12 17",fill:"none",stroke:i,strokeWidth:"8",strokeLinecap:"round"}),e.jsx("circle",{cx:"100",cy:"138",r:"4.8",fill:i})]}),p&&e.jsxs(e.Fragment,{children:[e.jsx("circle",{cx:"100",cy:"240",r:"48",stroke:"white",strokeWidth:"13",fill:"none"}),e.jsx("circle",{className:"peek-ring",cx:"100",cy:"240",r:"48",stroke:"#ffae00",strokeWidth:"8",fill:"none"}),e.jsx("g",{className:"peek-pointer",children:e.jsx("g",{transform:"translate(144 197) rotate(180) scale(1.55)",children:e.jsx(J,{})})}),e.jsx(b,{x:38,y:190,size:14}),e.jsx(b,{x:166,y:204,size:12})]})]})}function ze({world:a}){const t=a==="sky",n=a==="lagoon";return e.jsxs("div",{className:"peek-land","aria-hidden":!0,children:[e.jsx("div",{className:"peek-sky"}),e.jsx("svg",{className:"peek-light",viewBox:"0 0 100 100",children:t?e.jsxs(e.Fragment,{children:[e.jsx("path",{d:"M68 7A44 44 0 1 0 92 73Q32 83 68 7Z",fill:"#fff2af"}),e.jsx(b,{x:76,y:42,size:9})]}):e.jsxs("g",{stroke:"#fff2a3",strokeWidth:"6",strokeLinecap:"round",children:[Array.from({length:10},(r,s)=>e.jsx("path",{transform:`rotate(${s*36} 50 50)`,d:"M50 4v6"},s)),e.jsx("circle",{cx:"50",cy:"50",r:"31",fill:"#ffcf58"})]})}),e.jsxs("svg",{className:"peek-far",viewBox:"0 0 600 600",preserveAspectRatio:"none",children:[e.jsxs("g",{fill:"white",opacity:t?.32:.68,children:[e.jsx("path",{d:"M0 154V82q15-7 32 9c6-30 65-31 70 14q37-5 46 26 24-4 34 23Z"}),e.jsx("path",{d:"M600 242H424q6-21 34-20c-2-26 34-38 50-19q14-52 73-21l19-2Z"})]}),t?e.jsxs(e.Fragment,{children:[e.jsx("path",{d:"M0 312q55-61 118 16 39-41 91-6 75-65 121 11 63-57 120-16 57-104 150-13V600H0Z",fill:"#f1d7ff"}),e.jsx("path",{d:"M0 403q66-71 125 0 89-84 162 5 94-51 133-17 80-64 113-17 19-37 67-33V600H0Z",fill:"#d9ceff"}),e.jsx("path",{d:"M0 518q45-84 111-35 75-50 142 14 69-68 144 9 54-49 102-12 53-55 101-10V600H0Z",fill:"#fff5ff",opacity:".78"})]}):e.jsxs(e.Fragment,{children:[e.jsx("path",{d:"M0 296q97-70 252 20T600 273V600H0Z",fill:n?"#83cdc8":"#a7db99"}),e.jsx("path",{d:"M0 329Q137 365 284 305T600 322V600H0Z",fill:n?"#58bcba":"#7fc790"}),e.jsx("path",{d:"M0 367Q180 312 317 346T600 337V600H0Z",fill:n?"#73e0ef":"#b8e885"}),e.jsx("path",{d:"M0 414Q106 459 300 414T600 408V600H0Z",fill:n?"#49c5df":"#92d477"}),e.jsx("path",{d:"M0 522Q129 476 324 523T600 525V600H0Z",fill:n?"#37b4d2":"#6ab780"})]})]}),t?e.jsx("svg",{className:"peek-far peek-glints",viewBox:"0 0 600 600",preserveAspectRatio:"xMidYMid slice",children:[[94,104],[217,197],[400,80],[440,210],[161,248],[487,123],[337,145]].map(([r,s],p)=>e.jsx(b,{x:r,y:s,size:p%2?4:8},p))}):n?e.jsx("svg",{className:"peek-far",viewBox:"0 0 600 600",preserveAspectRatio:"none",children:e.jsx("g",{className:"peek-waves",stroke:"#e5ffff",fill:"none",strokeWidth:"4",opacity:".75",strokeLinecap:"round",children:e.jsx("path",{d:"M14 384q14 8 28 0t28 0m297-24q10 7 20 0t20 0m105 23q10 7 20 0t20 0M220 480h26m180-17h42M28 465h42M514 534q16 8 32 0t32 0M20 560h25"})})}):[!1,!0].map(r=>e.jsxs("svg",{className:"peek-leaves","data-right":r||void 0,viewBox:"0 0 140 140",children:[e.jsx("path",{d:"M0 16Q44 41 39 89q26-41 51-29l-22 48q45-16 72 32H0Z",fill:"#469e6a"}),e.jsx("path",{d:"M0 67q26-4 33 51 18-40 61-32-36 19-36 54H0Z",fill:"#328869"}),e.jsxs("g",{transform:"translate(30 73)",children:[[0,72,144,216,288].map(s=>e.jsx("ellipse",{transform:`rotate(${s})`,cy:"-11",rx:"8",ry:"12",fill:"#fffdeb"},s)),e.jsx("circle",{r:"9",fill:"#ffba3e"})]}),e.jsx("path",{d:"M71 128q20-26 35-15-19 2-27 25",fill:"#a2d965"})]},String(r)))]})}const Be=`
.peek-stage {
  position: relative; isolation: isolate; z-index: 5; flex: 1; min-height: 0; container-type: size;
  color: #493c63; text-align: center; line-height: 1.2;
}
.peek-land, .peek-layout, .peek-far { position: absolute; inset: 0; width: 100%; height: 100%; }
.peek-land, .peek-stage svg { pointer-events: none; }
.peek-sky { position: absolute; inset: -100px 0 0; background: linear-gradient(#8addff, #fffbda 73%); }
.peek-stage[data-world="lagoon"] .peek-sky { background: linear-gradient(#73c6ff, #fff8d6 68%); }
.peek-stage[data-world="sky"] .peek-sky { background: linear-gradient(#7169ca, #c2acff 46%, #ffcdde 75%); }
.peek-light { position: absolute; top: 12%; right: 2%; width: min(21cqw, 18cqh, 138px); }
.peek-leaves { position: absolute; bottom: 0; left: 0; width: min(22cqw, 15cqh, 170px); }
.peek-leaves[data-right] { left: auto; right: 0; transform: scaleX(-1); }
.peek-waves { animation: peek-drift 4s ease-in-out infinite alternate; }
.peek-glints { animation: peek-glint 2.5s ease-in-out infinite alternate; }

.peek-layout { display: grid; grid-template: 23% 54% 23% / 100%; align-items: center; justify-items: center; }
.peek-caption { max-width: 97%; font-size: clamp(16px, min(6.1cqw, 5.8cqh), 38px); }
.peek-say {
  display: flex; align-items: center; justify-content: center; gap: .36em; padding: .28em .84em .28em .56em;
  background: #fffdf2; border: 4px solid white; border-radius: 2em; word-break: keep-all;
  box-shadow: 0 5px #513c7629, inset 0 -3px #ffedc8;
}
.peek-say svg { width: 1.64em; height: 1.64em; flex: none; }
.peek-field {
  --peek-n: 3; position: relative; display: flex; width: 99%; height: min(100%, calc(160cqw / var(--peek-n)));
  max-width: calc(var(--peek-n) * min(38cqh, 380px)); align-items: stretch;
}
.peek-field[data-places="2"] { --peek-n: 2; }
.peek-arc { position: absolute; inset: 0; width: 100%; height: 100%; }
.peek-arc path { animation: peek-arc .62s ease-out both; }
.peek-spot {
  position: relative; display: block; flex: 1; min-width: 0;
  border: 0; padding: 0; background: transparent; border-radius: 28%; touch-action: manipulation;
}
.peek-stage button:enabled { cursor: pointer; }
.peek-stage button:focus-visible { outline: 5px solid #5134a6; outline-offset: -4px; }
.peek-spot[data-dim] { opacity: .56; }
.peek-portrait { width: 100%; height: 100%; display: block; }
.peek-memory {
  display: flex; gap: min(2.6cqw, 16px); width: 94%; justify-content: center; align-items: center;
  font-size: clamp(24px, min(12cqw, 10cqh), 66px);
}
.peek-memory[data-long] { font-size: clamp(18px, min(9cqw, 7.5cqh), 58px); }
.peek-chain {
  display: grid; place-items: center; gap: .09em; min-width: 0; max-width: 100%; padding: .18em .26em;
  border: 3px solid #fff; border-radius: 1.1em; background: #fff4d7;
  box-shadow: 0 5px #30235929, inset 0 -4px #ffdfa7;
}
.peek-memory[data-long] .peek-chain { border-radius: .65em; }
.peek-bead {
  display: grid; grid-template: 100% / 100%; place-items: center; width: 1.48em; max-width: 100%; aspect-ratio: 1; min-width: 0;
  border-radius: 50%; background: #f2dfb8; color: #745032; border: 2px dashed #cca06a;
  font-size: .68em; line-height: .8;
}
.peek-bead[data-filled] { background: #fff; border: 2px solid #e8cb9b; }
.peek-bead svg { width: 95%; height: 95%; }
.peek-bead[data-focus], .peek-bead[data-pair] {
  background: #fff8ba; border: 2px solid #f39b1a; box-shadow: 0 0 0 2px white;
}
.peek-bead[data-focus] { transform: translateY(-12%) scale(1.1); }
.peek-bead[data-focus] svg { animation: peek-stamp .32s ease-out; }
.peek-stage[data-phase="win"] .peek-bead { animation: peek-proof .46s ease-in-out; }
.peek-replay {
  width: clamp(46px, 1.25em, 76px); height: clamp(46px, 1.25em, 76px); flex: none;
  color: #5c4bb3; background: #f8f6ff; border-radius: 50%; border: 3px solid white;
  padding: 4px; box-shadow: 0 5px #6454a1, inset 0 -3px #dedbff;
}
.peek-replay:disabled { opacity: .55; }
.peek-replay:enabled:active { transform: translateY(4px); box-shadow: 0 1px #6454a1; }
.peek-replay svg { width: 100%; height: 100%; }

@container (min-aspect-ratio: 6 / 5) {
  .peek-layout { grid-template: 47% 53% / 35% 65%; }
  .peek-field { grid-area: 1 / 2 / 3 / 3; height: 96%; max-width: calc(var(--peek-n) * 65cqh); }
  .peek-caption { align-self: end; max-width: 94%; margin-bottom: 3cqh; font-size: clamp(14px, min(3.05cqw, 7cqh), 34px); }
  .peek-say { flex-direction: column; padding: .34em .54em .5em; gap: .12em; border-radius: 1.3em; }
  .peek-memory { align-self: start; gap: min(2.5cqh, 14px); font-size: clamp(16px, min(5.2cqw, 9.6cqh), 57px); flex-direction: column; }
  .peek-memory[data-long] { font-size: clamp(14px, min(3.8cqw, 9cqh), 54px); }
  .peek-light { top: 0; right: 1.6%; width: min(20cqh, 100px); }
  .peek-leaves { width: 18cqh; }
}

.peek-rise { transform: translateY(220px); transition: transform .21s ease-in; }
.peek-stage[data-phase="ask"] .peek-rise { transition: none; }
.peek-rise[data-up] { transform: translateY(0); transition: transform .27s cubic-bezier(.2,.9,.45,1.12); }
.peek-wave { transform-origin: 134px 190px; }
.peek-head { transform-origin: 100px 170px; }
.peek-ear { transform-origin: 32px 86px; }
.peek-body { transform-origin: 100px 208px; }
.peek-rise[data-up] .peek-ear { animation: peek-flop .47s ease-out; }
.peek-portrait[data-act="heart"] .peek-rise[data-up] .peek-wave,
.peek-stage[data-phase="win"] .peek-rise[data-up] .peek-wave { animation: peek-wave .42s ease-in-out infinite alternate; }
.peek-portrait[data-act="star"] .peek-rise[data-up] .peek-head { animation: peek-lean .56s ease-in-out infinite alternate; }
.peek-portrait[data-act="flower"] .peek-rise[data-up] .peek-body { animation: peek-hop .5s ease-in-out infinite; }
.peek-guest { animation: peek-surprise 1.5s ease-in-out both; }
.peek-bubble { transform-origin: 105px 166px; animation: peek-bubble 1.35s ease-out both; }
.peek-sparks { transform-origin: 100px 132px; animation: peek-sparks .44s ease-out both; }
.peek-question { animation: peek-bob 1.7s ease-in-out infinite; }
.peek-pointer { animation: peek-press .95s ease-in-out infinite; }
.peek-ring { animation: peek-glint .75s ease-in-out infinite alternate; }
@keyframes peek-drift { to { transform: translateX(12px); } }
@keyframes peek-arc { from { opacity: 0; stroke-dashoffset: 26; } 45%, 100% { opacity: .9; } }
@keyframes peek-glint { to { opacity:.42; } }
@keyframes peek-stamp { from { transform:scale(.5) rotate(-18deg); } 58% { transform:scale(1.14); } }
@keyframes peek-proof { 45% { transform:translateY(-28%) scale(1.18); background:#ffe395; } }
@keyframes peek-flop { 0%, 60% { transform:rotate(13deg); } 38% { transform:rotate(-9deg); } }
@keyframes peek-wave { 0%,100% { transform:rotate(-13deg); } 50% { transform:rotate(24deg); } }
@keyframes peek-lean { 0% { transform:rotate(-8deg); } 100% { transform:rotate(9deg); } }
@keyframes peek-hop {
  0%,100% { transform:scale(1.05,.93); }
  50% { transform:translateY(-9px) scale(.99,1.01); }
}
@keyframes peek-surprise {
  0%,100% { transform:translateY(150px); }
  20% { transform:translateY(-17px); }
  32%,86% { transform:translateY(0); }
}
@keyframes peek-bubble {
  0%,18% { transform:scale(.12); }
  66% { transform:translate(8px,-19px) scale(1.3); }
  100% { transform:translate(18px,-72px) scale(1.3); opacity:0; }
}
@keyframes peek-sparks { from { opacity:0; transform:scale(.3); } 75% { transform:scale(1.06); } }
@keyframes peek-bob { 50% { transform:translateY(-8px); } }
@keyframes peek-press { 0%,100% { transform:translateY(-17px); } 55%,72% { transform:translateY(5px); } }
.low-spec .peek-stage :is(.peek-waves, .peek-glints, .peek-question) { animation:none; }
@media (prefers-reduced-motion: reduce) {
  .peek-stage *, .peek-stage .peek-bead { animation:none !important; transition:none !important; }
}
`;export{$e as default};
