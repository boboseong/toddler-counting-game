import{r as k,j as e,aL as oe,H as T,y as S,aq as D}from"./feedbackModel-Df46CTcK.js";import{C as te,T as ae,dk as se,bE as X,af as ie,J as ne,aV as re,bD as le,w as de,B as ce,cq as fe,aq as _,cX as pe,bI as he}from"./main-l9-JYwwM.js";import{u as xe}from"./useRoundReport-BmAbcuTs.js";const v={red:{name:"빨간색",main:"#f44853",edge:"#aa2540",light:"#ff9990"},blue:{name:"파란색",main:"#2786f6",edge:"#1a53b6",light:"#83cbff"},yellow:{name:"노란색",main:"#ffcc31",edge:"#c67715",light:"#ffed83"},purple:{name:"보라색",main:"#a568ee",edge:"#623696",light:"#dcaeff"}},B={circle:"M0 -46A46 46 0 1 1 0 46A46 46 0 1 1 0 -46Z",square:"M-31 -42H31Q42 -42 42 -31V31Q42 42 31 42H-31Q-42 42 -42 31V-31Q-42 -42 -31 -42Z",heart:"M0 -25C-24 -60 -64 -33 -45 4C-38 19 -13 39 -5 44Q0 47 5 44C13 39 38 19 45 4C64 -33 24 -60 0 -25Z",star:"M-7 -44Q0 -58 7 -44L18 -23L42 -20Q56 -18 46 -7L28 10L32 35Q34 48 21 42L0 31L-21 42Q-34 48 -32 35L-28 10L-46 -7Q-56 -18 -42 -20L-18 -23Z"},M={red:v.red.name,blue:v.blue.name,yellow:v.yellow.name,purple:v.purple.name,circle:"동그라미",square:"네모",heart:"하트",star:"별",dots:"점무늬",stripes:"줄무늬",waves:"물결무늬"},me=["dots","stripes","waves"],A=[{item:"풍선",ask:"색이 다른 풍선을 찾아봐!",sound:se,sky:"#83d6ff",air:"#fff5ce",ground:"#96d786"},{item:"블록",ask:"모양이 다른 블록을 찾아봐!",sound:X,sky:"#b5e6e8",air:"#fff1c6",ground:"#edaf68"},{item:"물고기",ask:"무늬가 다른 물고기를 찾아봐!",sound:ie,sky:"#86f3ef",air:"#61bdef",ground:"#ffda94"},{item:"아이스크림",ask:"색이 다른 아이스크림은 어디 있지?",sound:ne,sky:"#ffceca",air:"#fff2e0",ground:"#efab94"},{item:"등불",ask:"모양이 다른 등불을 찾아봐!",sound:re,sky:"#343776",air:"#9a95df",ground:"#6269aa"},{item:"쿠키",ask:"혼자 다른 쿠키는 어디 있지?",sound:le,sky:"#9adfc7",air:"#ffefb8",ground:"#ec976b"}],ue={color:"색을",shape:"모양을",pattern:"무늬를"},R=[["red","blue"],["yellow","blue"],["yellow","purple"],["red","yellow"]];function ge(o,t,s){const a=Math.max(1,Math.min(6,o)),n=a<3?3:4,c=oe(0,n-1,s?.odd),i=a===6?T(["color","shape"]):a===3?"pattern":a===2||a===5?"shape":"color",h=S(a===1&&!s?R[0]:T(R)),j=S(a===5||a===6&&Math.random()<.5?["heart","star"]:["circle","square"]),y=S([...me]),L=S([0,0,1,1]),x=Array.from({length:n},(f,d)=>{const m=d===c?1:0,$=a>=4?L[d]:0;return{color:h[i==="color"?m:$],shape:j[i==="shape"?m:$],pattern:y[i==="pattern"?m:0]}}),C=x.filter((f,d)=>d!==c),u=C[0][i],Z=x[c][i];let b;if(a===6){const f=i==="color"?"shape":"color";b=C.find(d=>d[f]!==x[c][f])[f]}else if(i==="color"){const f=R.filter(d=>d.includes(h[0]));b=T(f).find(d=>d!==u)}else i==="shape"?b=T(Object.keys(B).filter(f=>f!==u)):b=T(y.slice(1));return{id:(s?.id??-1)+1,level:a,plan:t,rule:i,friends:x,odd:c,common:u,single:Z,stamps:S([u,b])}}function K(o){return o in v}function je(o){return o in B}function z(o,t){return o.color===t||o.shape===t||o.pattern===t}function ke(o,t){return o.friends.every((s,a)=>a===o.odd||z(s,t))}function Q(o,t){const s={을:"를",이야:"야",은:"는"};return M[o]+(K(o)||o==="star"?t:s[t])}function ye(o,t,s){const a=o.rule==="pattern"?M[t.pattern]:o.level>=4?`${M[t.color]} ${M[t.shape]}`:M[t[o.rule]];return`${s+1}번 ${a} ${A[o.level-1].item}`}function H(o){return o.friends.length===3?"둘":"셋"}function W(o,t,s){return t==="win"?`${H(o)}은 ${M[o.common]}! 하나만 ${Q(o.single,"이야")}!`:s?t==="find"?`${Q(o.single,"을")} 찾아봐!`:`${Q(o.common,"을")} 찍어 줘!`:t==="find"?A[o.level-1].ask:o.level===6?"셋 모두에게 맞는 도장은?":`남은 ${H(o)}의 ${ue[o.rule]} 찍어 줘!`}function Ne(o){const t=xe(o.onResult),s=k.useRef(o);s.current=o;const a=k.useRef(null),[n,c]=k.useState(null),i=()=>{const{level:h,plan:j}=s.current,y=ge(h,j(),a.current);a.current=y,t.start(y.plan.guided),c(y)};return k.useLayoutEffect(()=>{a.current||i()},[]),e.jsxs(te,{scene:"tower",buddy:!1,challenge:n?.plan.challenge,children:[e.jsx("style",{children:We}),n&&e.jsx(Ce,{level:n.level}),e.jsx(ae,{onHome:o.onHome,stars:o.stars,title:"누가 다를까?",shortTitle:!1}),n&&e.jsx(be,{round:n,report:t,tapGap:o.tapGap,voiceOn:o.voiceOn,onWin:()=>s.current.onWin(),next:i},n.id)]})}function be({round:o,report:t,onWin:s,next:a,voiceOn:n,tapGap:c}){const{after:i,clearAll:h}=de(),[j,y]=k.useState("find"),L=k.useRef("find"),[x,C]=k.useState(o.plan.guided),[u,Z]=k.useState(null),b=k.useRef(-1/0),f=o.plan.guided,d=j==="find",m=j==="win",$=j==="stamp"&&o.level===6&&u!==null,ee=W(o,j,x),N=(l,r=!0)=>{n&&ce(l,{interrupt:r,pitch:1.22})},I=(l,r=D)=>{i(r,()=>{L.current===l&&(t.idle(),C(!0),N(W(o,l,!0)))})};k.useEffect(()=>(i(o.plan.challenge?1e3:320,()=>N(W(o,"find",f),!1)),f||I("find"),h),[o]);const F=(l,r,p)=>{if(!(L.current!==l||f&&!p)){if(!p){const w=performance.now();if(w-b.current<Math.max(650,c))return;b.current=w,h(),t.miss(),C(!0),Z(r),i(610,()=>Z(null)),fe(d?1:3);const g=d?`${H(o)} 다 ${Q(r,"이야")}!`:o.level===6?`${Q(r,"은")} 둘뿐이야!`:r===o.single?`${Q(r,"은")} 하나야!`:`${H(o)} 다 ${Q(o.common,"이야")}!`;(!x||!_())&&N(`${g} ${W(o,l,!0)}`);return}if(h(),Z(null),l==="find"){L.current="stamp",y("stamp"),b.current=-1/0,C(f),A[o.level-1].sound(),N(`찾았다! ${W(o,"stamp",f)}`),f||I("stamp",x?6e3:D);return}L.current="win",y("win"),X(),o.friends.forEach((w,g)=>{g!==o.odd&&i(P(o,g),()=>pe(g))}),i(540,he),N(W(o,"win",!1)),i(1050,()=>{const w=o.plan.challenge&&!t.troubled();t.win(),s();const g=V=>{n&&V>0&&_()?i(120,()=>g(V-1)):a()};i(w?3600:1800,()=>g(20))})}};return e.jsxs("div",{className:"oo-play","data-phase":j,"data-round":o.id,"data-level":o.level,"data-rule":o.rule,"data-hint":x&&!m||void 0,"data-guided":f||void 0,children:[e.jsx("div",{className:"oo-field",children:e.jsx("div",{className:"oo-group","data-n":o.friends.length,role:"group","aria-label":"친구들",children:o.friends.map((l,r)=>{const p=r===o.odd,w=d&&(!f||p),g=d&&x&&p,V=u&&(d?z(l,u):!p&&(!$||z(l,u))),O=$?V?u:null:m||x?l[o.rule]:null,E=V?"giggle":m||!d&&p?"happy":"look";return e.jsxs("button",{type:"button",className:"oo-friend",disabled:!w,"aria-label":ye(o,l,r),"data-move":w?p?"right":"wrong":void 0,"data-lit":g||void 0,"data-found":!d&&p||void 0,...G(()=>F("find",l[o.rule],p)),children:[(!d&&p||g)&&e.jsx(ve,{}),e.jsx("span",{className:`oo-toy oo-${E}`,style:{animationDelay:E==="look"?`${-r*.6}s`:m?`${P(o,r)}ms`:"0s"},children:e.jsx(Qe,{level:o.level,f:l,pose:E})}),(m||(d?x:!p))&&e.jsx("span",{className:`oo-tag ${p?"oo-gold":""} ${m&&!p?"oo-print":""}`,"data-waiting":j==="stamp"||void 0,style:{animationDelay:!d&&!p?`${P(o,r)}ms`:"0s"},"aria-hidden":!0,children:O?e.jsx(q,{trait:O}):e.jsx(we,{})},m?"ink":j),g&&e.jsx(J,{})]},r)})})}),e.jsxs("div",{className:"oo-desk",children:[e.jsx(Le,{happy:m||!!u}),e.jsxs("div",{className:"oo-bubble",children:[e.jsx("div",{className:"oo-line",role:"status",children:ee}),d?e.jsx("div",{className:"oo-sample","aria-hidden":!0,children:x?e.jsx(q,{trait:o.single}):e.jsx(Me,{round:o})}):m?e.jsxs("div",{className:"oo-proof","aria-hidden":!0,children:[o.friends.slice(1).map((l,r)=>e.jsx(q,{trait:o.common},r)),e.jsx("span",{className:"oo-one",children:e.jsx(q,{trait:o.single})})]}):e.jsx("div",{className:"oo-stamps",role:"group","aria-label":"남은 친구들에게 찍어 줄 도장",children:o.stamps.map(l=>{const r=ke(o,l),p=!f||r;return e.jsxs("button",{type:"button",className:"oo-stamp",disabled:!p,"aria-label":`${M[l]} 도장`,"data-move":p?r?"right":"wrong":void 0,"data-lit":x&&r||void 0,"data-bounce":u===l||void 0,...G(()=>F("stamp",l,r)),children:[e.jsx(q,{trait:l}),x&&r&&e.jsx(J,{})]},l)})})]})]})]})}function P(o,t){return 100+(t>o.odd?t-1:t)*135}function G(o){return{onPointerDown:t=>{t.button!==0||t.currentTarget.disabled||t.pointerType==="touch"&&!t.isPrimary||o()},onClick:t=>{t.detail===0&&o()}}}function U({pattern:o}){return o==="waves"?e.jsx("path",{d:"M-33 -14Q-22 -30 0 -14T33 -14M-33 15Q-22 -1 0 15T33 15",fill:"none",stroke:"currentColor",strokeWidth:"11",strokeLinecap:"round"}):o==="stripes"?e.jsx("path",{d:"M-28 -29V29M0 -36V36M28 -29V29",fill:"none",stroke:"currentColor",strokeWidth:"14",strokeLinecap:"round"}):e.jsxs("g",{fill:"currentColor",children:[e.jsx("circle",{cx:"-24",cy:"-25",r:"12"}),e.jsx("circle",{cx:"24",cy:"-25",r:"12"}),e.jsx("circle",{r:"12"}),e.jsx("circle",{cx:"-24",cy:"25",r:"12"}),e.jsx("circle",{cx:"24",cy:"25",r:"12"})]})}function q({trait:o}){return e.jsx("svg",{viewBox:"-54 -54 108 108","aria-hidden":"true",color:"#49406d",children:K(o)?e.jsxs("g",{children:[e.jsx("path",{fill:v[o].main,stroke:v[o].edge,strokeWidth:"4",d:"M-7 -36C-3 -56 23 -51 23 -32C42 -42 53 -18 38 -7C57 3 45 27 27 22C34 44 6 54 -3 34C-21 55 -43 37 -32 19C-54 19 -56 -9 -34 -13C-49 -35 -23 -52 -7 -36Z"}),e.jsx("ellipse",{cx:"-22",cy:"-23",rx:"11",ry:"7",fill:"white",opacity:".8",transform:"rotate(-35 -22 -23)"}),e.jsx("circle",{cx:"-30",cy:"-7",r:"4",fill:"white",opacity:".7"})]}):je(o)?e.jsx("path",{d:B[o],fill:"currentColor"}):e.jsx(U,{pattern:o})})}function we(){return e.jsxs("svg",{viewBox:"0 0 80 80","aria-hidden":"true",children:[e.jsx("ellipse",{cx:"40",cy:"68",rx:"28",ry:"6",fill:"#d9c9ee"}),e.jsxs("g",{className:"oo-handle",fill:"#ae94d9",stroke:"#68518e",strokeWidth:"4",strokeLinejoin:"round",children:[e.jsx("path",{d:"M30 43Q31 32 26 23A15 15 0 1 1 54 23Q49 32 50 43Z"}),e.jsx("rect",{x:"12",y:"40",width:"56",height:"17",rx:"6",fill:"#ffe2af"}),e.jsx("path",{d:"M17 57H63V62H17Z",fill:"#68518e"})]})]})}function ve(){return e.jsxs("svg",{className:"oo-lens",viewBox:"-80 -80 160 160","aria-hidden":"true",children:[e.jsxs("g",{strokeLinecap:"round",children:[e.jsx("path",{d:"M45 45L70 70",stroke:"#733e53",strokeWidth:"19"}),e.jsx("path",{d:"M45 45L70 70",stroke:"#ff8964",strokeWidth:"12"}),e.jsx("circle",{r:"66",fill:"#fff",fillOpacity:".6",stroke:"#fffdf1",strokeWidth:"13"}),e.jsx("circle",{r:"66",fill:"none",stroke:"#e58824",strokeWidth:"9"}),e.jsx("circle",{cy:"-1",r:"66",fill:"none",stroke:"#ffda46",strokeWidth:"6"}),e.jsx("path",{d:"M-58 -34Q-45 -55 -24 -63",stroke:"white",strokeWidth:"3.4",fill:"none"})]}),e.jsx("path",{d:"M43 -68Q44 -52 58 -52Q44 -50 43 -36Q41 -50 28 -52Q42 -53 43 -68Z",fill:"#fff",stroke:"#ffc83e",strokeWidth:"2"})]})}function J(){return e.jsx("svg",{className:"oo-hand",viewBox:"0 0 64 74","aria-hidden":"true",children:e.jsxs("g",{strokeLinecap:"round",strokeLinejoin:"round",stroke:"#72402d",strokeWidth:"3.2",children:[e.jsx("path",{d:"M18 42V14C18 5 30 5 30 14V30C31 22 42 23 42 31C46 26 53 29 53 36C58 33 62 38 61 45C60 54 56 55 55 61H24C23 57 11 50 7 43C3 36 11 31 18 42Z",fill:"#fff7df"}),e.jsx("rect",{x:"21",y:"58",width:"37",height:"13",rx:"5",fill:"#56cdd4"}),e.jsx("path",{d:"M43 32V37M53 36V40"}),e.jsx("path",{d:"M11 23L4 21M13 13L7 7M34 6L37 2",stroke:"#ffab2f"})]})})}function Me({round:o}){if(o.level===6||o.rule!=="color"){const t=o.level===6?["color","shape"]:[o.rule];return e.jsx("div",{className:"oo-examples",children:t.map(s=>e.jsx("span",{children:Array.from(new Set(o.friends.map(a=>a[s]))).sort().map(a=>e.jsx(q,{trait:a},a))},s))})}return e.jsx("svg",{viewBox:"0 0 154 80","aria-hidden":"true",children:e.jsxs("g",{strokeWidth:"3.4",strokeLinejoin:"round",children:[e.jsx("path",{d:"M81 9C33 -7 1 54 46 71C64 79 93 77 84 60C73 43 111 62 112 39Q112 17 81 9Z",fill:"#ffe2a6",stroke:"#b67146"}),e.jsx("circle",{cx:"48",cy:"48",r:"8",fill:"#f44853"}),e.jsx("circle",{cx:"55",cy:"25",r:"8",fill:"#2786f6"}),e.jsx("circle",{cx:"78",cy:"23",r:"8",fill:"#ffb519"}),e.jsx("circle",{cx:"96",cy:"36",r:"7",fill:"#a568ee"}),e.jsx("path",{d:"M102 51L126 10Q133 2 135 12L112 56Z",fill:"#7f67d8",stroke:"#514078"}),e.jsx("path",{d:"M103 48Q94 47 94 60L88 70Q109 72 112 54Z",fill:"#f56668",stroke:"#b83d57"}),e.jsx("path",{d:"M100 48L105 42L116 48L112 56Z",fill:"white",stroke:"#514078"})]})})}function Y({pose:o}){return e.jsxs("g",{fill:"#38283b",strokeLinecap:"round",strokeLinejoin:"round",children:[[-1,1].map(t=>e.jsxs("g",{transform:`scale(${t} 1)`,children:[e.jsx("ellipse",{cx:"24",cy:"8",rx:"7.8",ry:"4.6",fill:"#ffafac",opacity:".92"}),o==="look"?e.jsxs("g",{children:[e.jsx("ellipse",{cx:"17",cy:"-3",rx:"5",ry:"7.2"}),e.jsx("circle",{cx:"15.5",cy:"-6.5",r:"2.1",fill:"white"})]}):e.jsx("path",{d:o==="happy"?"M11 -2Q17 -13 23 -2":"M21 -10L12 -5L21 0",stroke:"#38283b",strokeWidth:"4.4",fill:"none"})]},t)),o==="look"?e.jsx("path",{d:"M-6 5Q0 13 6 5",stroke:"#38283b",strokeWidth:"3.8",fill:"none"}):e.jsxs(e.Fragment,{children:[e.jsx("path",{d:"M-10 4Q0 7 10 4C9 21 -9 21 -10 4Z",stroke:"#38283b",strokeWidth:"3"}),e.jsx("path",{d:"M-6 13Q0 8 6 13Q0 20 -6 13Z",fill:"#ff7f82"})]})]})}function Qe({level:o,f:t,pose:s}){const{main:a,edge:n,light:c}=v[t.color],i=B[t.shape];return e.jsx("svg",{viewBox:"-80 -80 160 160","aria-hidden":"true",strokeLinecap:"round",strokeLinejoin:"round",children:o===1?e.jsxs("g",{children:[e.jsx("path",{d:"M0 43C-21 60 22 57 -2 75",stroke:"#687b90",strokeWidth:"3",fill:"none"}),e.jsx("path",{d:"M0 37L-8 50Q0 53 8 50Z",fill:a,stroke:n,strokeWidth:"3"}),e.jsx("path",{d:"M0 -67C-76 -67 -62 24 -5 42Q0 44 5 42C62 24 76 -67 0 -67Z",fill:a,stroke:n,strokeWidth:"3.8"}),e.jsx("path",{d:"M-43 1Q-5 39 41 -2Q33 24 0 41Q-29 30 -43 1Z",fill:n,opacity:".32"}),e.jsx("path",{d:"M-40 -27Q-36 -50 -12 -56",stroke:c,strokeWidth:"13",fill:"none"}),e.jsx("path",{d:"M-38 -35Q-33 -49 -18 -54",stroke:"white",strokeWidth:"7",fill:"none",opacity:".85"}),e.jsx("circle",{cx:"-41",cy:"-20",r:"3.5",fill:"white",opacity:".75"}),e.jsx("g",{transform:"translate(0 -7) scale(1.15)",children:e.jsx(Y,{pose:s})})]}):o===3?e.jsxs("g",{children:[e.jsx("path",{d:"M33 -6C57 -32 78 -37 65 -5Q63 0 66 8C78 39 54 29 32 7Z",fill:c,stroke:n,strokeWidth:"4"}),e.jsx("path",{d:"M50 -6L60 -13M50 5L60 13",stroke:n,strokeWidth:"3.3",opacity:".65"}),e.jsx("path",{d:"M-35 -31C-28 -57 6 -65 4 -31M-32 31C-22 56 9 60 5 26",fill:c,stroke:n,strokeWidth:"4"}),e.jsx("path",{d:"M-68 0C-66 -52 9 -59 45 -5Q48 0 45 5C9 59 -66 52 -68 0Z",fill:a,stroke:n,strokeWidth:"4"}),e.jsx("path",{d:"M-58 21Q-11 44 40 9Q-6 64 -58 21Z",fill:n,opacity:".3"}),e.jsx("path",{d:"M-51 -22Q-42 -32 -24 -32",fill:"none",stroke:"white",strokeWidth:"6",opacity:".8"}),e.jsx("g",{transform:"translate(7 -1) scale(.62 .66)",color:t.color==="yellow"?"#49406d":"#fffbea",children:e.jsx(U,{pattern:t.pattern})}),e.jsx("g",{transform:"translate(-40 1) scale(.73 .85)",children:e.jsx(Y,{pose:s})}),e.jsx("path",{d:"M-24 23Q-8 15 -4 29Q-4 40 -24 31Z",fill:c,stroke:n,strokeWidth:"3"})]}):e.jsxs(e.Fragment,{children:[o===2&&e.jsx("g",{children:[-1,1].map(h=>e.jsxs("g",{transform:`scale(${h} 1)`,stroke:"#844953",strokeWidth:"3.5",children:[e.jsx("path",{d:"M43 3L60 11M21 32V54",strokeWidth:"7"}),e.jsx("path",{d:"M12 56Q12 44 24 44Q39 45 39 56Q39 62 31 62H18Q12 62 12 56Z",fill:"#ffae53"}),e.jsx("circle",{cx:"61",cy:"11",r:"9",fill:"#fff6dc"})]},h))}),o===4&&e.jsxs("g",{children:[e.jsx("rect",{x:"-11",y:"21",width:"22",height:"51",rx:"10",fill:"#ffc67d",stroke:"#b5673b",strokeWidth:"3.5"}),e.jsx("path",{d:"M-8 34V51L9 47V34Z",fill:"#dc8649"}),e.jsx("path",{d:"M-4 53V63",stroke:"#ffe9b5",strokeWidth:"4"})]}),o===5&&e.jsxs("g",{children:[e.jsx("circle",{r:"68",fill:"#fff1ac",opacity:".16"}),e.jsx("circle",{r:"61",fill:"#ffedb2",opacity:".23"}),e.jsx("path",{d:"M-10 -46V-57A10 10 0 0 1 10 -57V-46M0 26V53",stroke:"#ffe8aa",strokeWidth:"4",fill:"none"}),e.jsx("path",{d:"M-12 -48H12V-24H-12ZM-6 51H6L11 65Q0 70 -11 65Z",fill:"#ffc741",stroke:"#995123",strokeWidth:"3"}),e.jsx("circle",{cy:"45",r:"7.5",fill:"#fff3ad",stroke:"#b9742e",strokeWidth:"3"})]}),e.jsxs("g",{transform:o===4?"translate(0 -10) scale(1.21)":o===2?"translate(0 -6) scale(1.12)":"scale(1.04)",children:[o===6&&e.jsxs("g",{children:[e.jsx("path",{d:i,transform:"translate(0 4)",fill:"#a8582f",stroke:"#a8582f",strokeWidth:"30"}),e.jsx("path",{d:i,fill:"#ffcd79",stroke:"#ffcd79",strokeWidth:"27"}),e.jsx("path",{d:i,fill:"none",stroke:"#b26a3f",strokeWidth:"2.8",strokeDasharray:".8 9",transform:"scale(1.19)"})]}),o===5&&e.jsx("path",{d:i,stroke:"#fff2ab",strokeWidth:"11"}),e.jsx("path",{d:i,fill:n,stroke:n,strokeWidth:"4",transform:"translate(0 3)"}),e.jsx("path",{d:i,fill:a,stroke:n,strokeWidth:"3.2"}),e.jsx("path",{d:i,stroke:c,strokeWidth:"3.8",fill:"none",transform:"scale(.86)",opacity:".83"}),t.shape==="star"?e.jsx("path",{d:"M-31 -10L-14 -13L-7 -27",stroke:"white",strokeWidth:"4",fill:"none",opacity:".82"}):e.jsx("ellipse",{cx:t.shape==="square"?-26:-25,cy:t.shape==="circle"?-25:-24,rx:"9",ry:"4.2",transform:"rotate(-36 -25 -24)",fill:"white",opacity:".83"}),e.jsx("g",{transform:t.shape==="heart"||t.shape==="star"?"translate(0 2) scale(.78)":"translate(0 2)",children:e.jsx(Y,{pose:s})})]})]})})}function Le({happy:o}){return e.jsxs("svg",{className:"oo-inspector",viewBox:"0 0 174 170","aria-hidden":"true",stroke:"#693e3b",strokeWidth:"4",strokeLinecap:"round",strokeLinejoin:"round",children:[e.jsx("ellipse",{cx:"81",cy:"157",rx:"59",ry:"8",stroke:"none",fill:"#492847",opacity:".17"}),e.jsx("path",{d:"M45 111Q25 155 49 155H110Q130 144 111 111",fill:"#259b9b"}),e.jsx("path",{d:"M60 117L72 147L85 139L98 147L104 115",fill:"#fff1c6"}),e.jsx("path",{d:"M80 132L75 150L84 159L92 150L87 133",fill:"#f57957",strokeWidth:"3"}),e.jsx("path",{d:"M18 83Q7 39 15 24Q19 14 57 37Q77 31 100 37Q133 12 139 25Q147 46 139 79",fill:"#f2a457"}),e.jsx("path",{d:"M23 59L21 31Q34 35 44 45M116 44Q127 34 134 32L132 61",stroke:"none",fill:"#ee887e"}),e.jsx("path",{d:"M78 30C44 30 13 51 13 90C13 145 143 145 143 90C143 55 115 30 78 30Z",fill:"#ffb863"}),e.jsx("path",{d:"M19 90Q35 77 54 93Q75 109 96 91Q122 73 137 90C137 138 19 137 19 90Z",fill:"#fff4d7",stroke:"none"}),e.jsx("path",{d:"M22 91L6 86M22 101L4 105M133 90L151 85M132 100L150 105",strokeWidth:"3.4"}),e.jsx("ellipse",{cx:"38",cy:"96",rx:"10",ry:"5.5",stroke:"none",fill:"#ff998c"}),e.jsx("path",{d:"M70 88Q77 85 84 88L77 94Z",fill:"#452e3a",stroke:"#452e3a"}),e.jsx("path",{d:"M63 98Q70 105 77 95Q83 105 91 98",fill:"none",strokeWidth:"3.3"}),e.jsx("path",{d:"M42 69L51 66",fill:"none"}),o?e.jsx("path",{d:"M40 83Q47 72 55 82",fill:"none"}):e.jsx("ellipse",{cx:"48",cy:"81",rx:"4.8",ry:"7",fill:"#442d38"}),e.jsxs("g",{transform:"rotate(-9 76 44)",children:[e.jsx("path",{d:"M37 38C34 0 116 -3 117 38",fill:"#48bbb0"}),e.jsx("path",{d:"M72 13Q65 23 65 36M83 13Q97 20 96 36",fill:"none",stroke:"#187b83",strokeWidth:"3"}),e.jsx("path",{d:"M31 38Q69 21 121 36Q134 44 122 49Q72 44 33 51Q20 49 31 38Z",fill:"#308b8e"}),e.jsx("ellipse",{cx:"76",cy:"10",rx:"8",ry:"5.5",fill:"#ffdc66"}),e.jsx("rect",{x:"60",y:"34",width:"32",height:"10",rx:"5",fill:"#ffde79",strokeWidth:"2.5"})]}),e.jsx("path",{d:"M39 133Q13 115 14 140Q14 152 35 153Q49 151 39 133Z",fill:"#fff2d2"}),e.jsxs("g",{children:[e.jsx("path",{d:"M129 106L157 141",strokeWidth:"18"}),e.jsx("path",{d:"M129 106L157 141",stroke:"#f77753",strokeWidth:"10"}),e.jsx("circle",{cx:"112",cy:"82",r:"34",fill:"#ffd560"}),e.jsx("circle",{cx:"112",cy:"82",r:"26",fill:"#fff5d8",strokeWidth:"3"}),o?e.jsx("path",{d:"M98 86Q111 63 125 86",strokeWidth:"6",fill:"none"}):e.jsxs("g",{stroke:"none",children:[e.jsx("ellipse",{cx:"110",cy:"82",rx:"11",ry:"16",fill:"#432f42"}),e.jsx("circle",{cx:"106",cy:"76",r:"4.2",fill:"white"})]}),e.jsx("path",{d:"M129 68Q135 76 134 84",fill:"none",stroke:"white",strokeWidth:"6"}),e.jsx("path",{d:"M125 139Q116 126 130 119Q141 110 151 125C157 139 140 159 125 139Z",fill:"#fff2d2"}),e.jsx("path",{d:"M137 121L141 126M128 128L132 132",fill:"none",strokeWidth:"2.5"})]})]})}function Ce({level:o}){const t=A[o-1],s=o===3,a=o===5,n=o===1||a||o===6;return e.jsxs("div",{className:"oo-world","data-place":o,"aria-hidden":"true",style:{background:`linear-gradient(${t.sky},${t.air} 89%)`},children:[o===4&&e.jsx("div",{className:"oo-awning"}),o===2&&e.jsx("div",{className:"oo-wall"}),n&&e.jsxs(e.Fragment,{children:[e.jsx("svg",{className:"oo-cloud",viewBox:"0 0 250 96",fill:"#fff",children:e.jsx("path",{d:"M30 88C-4 90 -8 38 36 40C34 7 86 -1 97 28C124 -21 195 1 192 45C243 19 269 92 215 89Z"})}),e.jsx("svg",{className:"oo-cloud oo-far",viewBox:"0 0 200 86",fill:"#fff",children:e.jsx("path",{d:"M22 83C-10 82 -1 30 41 46C45 -6 124 -10 132 34C175 13 216 77 170 82Z"})})]}),s&&e.jsx("div",{className:"oo-light"}),(s||a)&&[[4,22],[10,27],[43,8],[86,16],[96,45],[7,58],[85,68],[58,47],[90,72],[33,78]].map(([c,i],h)=>e.jsx("svg",{className:s?"oo-air":"oo-star",viewBox:"0 0 32 32",style:{left:`${c}%`,top:`${i}%`,width:`${1.9+h%3*1.5}vmin`,animationDelay:`${-h*.83}s`},children:s?e.jsxs(e.Fragment,{children:[e.jsx("circle",{cx:"16",cy:"16",r:"14",fill:"white",fillOpacity:".14",stroke:"#fff",strokeWidth:"2"}),e.jsx("ellipse",{cx:"11",cy:"9",rx:"4",ry:"2.3",fill:"white",transform:"rotate(-32 11 9)"})]}):e.jsx("path",{d:"M16 0Q17 14 32 16Q18 18 16 32Q14 18 0 16Q14 14 16 0Z",fill:"#fff7c4"})},h)),n||s?e.jsxs("svg",{className:"oo-hills",viewBox:"0 0 500 160",preserveAspectRatio:"none",children:[e.jsx("path",{d:"M0 18Q72 3 148 47T334 39T500 9V160H0Z",fill:s?"#36abbb":a?"#8681c7":"#b6e396"}),e.jsx("path",{d:"M0 51Q71 17 206 55T428 47Q474 22 500 36V160H0Z",fill:t.ground}),e.jsx("path",{d:"M0 72Q135 48 242 76T500 60V160H0Z",fill:s?"#efaa74":a?"#484f89":"#5db78c",opacity:".46"})]}):e.jsx("div",{className:"oo-counter",style:{backgroundColor:t.ground}}),o===6&&e.jsx("div",{className:"oo-cloth"}),(n||s)&&[0,1].map(c=>e.jsxs("svg",{className:"oo-sprig",viewBox:"0 0 130 130",style:c?{right:0,transform:"scaleX(-1)"}:{left:0},children:[e.jsx("path",{d:"M0 130V28Q10 33 23 77Q19 32 36 13C67 -11 44 77 43 84C104 10 90 72 56 96C138 60 91 126 59 130Z",fill:s?"#258ea0":a?"#54518d":"#51b694"}),e.jsx("path",{d:"M0 130V70Q19 82 25 105Q26 63 41 61Q55 63 37 107Q98 67 80 105L55 130Z",fill:s?"#7febcd":a?"#7974ae":"#81d571"}),s?e.jsx("path",{d:"M89 122Q68 102 90 75Q104 58 100 39M79 97Q65 96 62 79M84 88Q110 93 116 71M93 67Q76 62 79 49",fill:"none",stroke:"#ff887b",strokeWidth:"10",strokeLinecap:"round"}):e.jsxs("g",{fill:"#fffcdf",transform:"translate(74 86)",children:[[0,72,144,216,288].map(i=>e.jsx("ellipse",{cy:"-12",rx:"8",ry:"10",transform:`rotate(${i})`},i)),e.jsx("circle",{r:"9",fill:"#ffc546"})]})]},c))]})}const We=`
.oo-world { position:absolute; inset:0; overflow:hidden; pointer-events:none }
.oo-world > * { position:absolute }
.oo-world[data-place="5"] .oo-cloud { opacity:.14 }
.oo-cloud { top:10%; left:-6%; width:min(41vw,47vh); opacity:.72 }
.oo-far { top:47%; right:-8%; left:auto; width:min(34vw,36vh); opacity:.53 }
.oo-hills { left:0; bottom:0; width:100%; height:38% }
.oo-sprig { bottom:0; width:min(28vw,30vh,260px) }
.oo-air { animation:oo-drift 5s ease-in-out infinite; opacity:.73 }
.oo-star { animation:oo-shine 3.6s ease-in-out infinite }
.oo-light {
  inset:0;
  background:linear-gradient(112deg,transparent 18%,#fffff530 18% 27%,transparent 27% 31%,#fffff51f 31% 35%,transparent 35% 57%,#fffff52b 57% 71%,transparent 71%);
}
.oo-awning {
  inset:0 0 auto; height:14%; background:repeating-linear-gradient(90deg,#ff8285 0 6vmin,#fff5cd 6vmin 12vmin);
  mask:radial-gradient(3.02vmin at center calc(100% - 3vmin),#000 98%,transparent 100%) 0 100% / 6vmin 100% repeat-x,
    linear-gradient(#000 0 0) top / 100% calc(100% - 3vmin) no-repeat;
}
.oo-wall { inset:0; background:repeating-linear-gradient(90deg,#fff3 0 6vmin,transparent 6vmin 12vmin) }
.oo-counter {
  inset:73% 0 0; border-top:6px solid #ffebc0; box-shadow:0 -4px 0 #cc926c;
  background-image:repeating-linear-gradient(0deg,transparent 0 5vmin,#a4523533 5vmin calc(5vmin + 3px));
}
.oo-cloth {
  inset:77% 0 0; transform:skewY(-4deg); background-color:#fff4d9;
  background-image:linear-gradient(#fd766951 50%,transparent 50%),linear-gradient(90deg,#fd766951 50%,transparent 50%);
  background-size:10vmin 10vmin; border-top:5px solid white;
}
.oo-play {
  position:relative; flex:1; min-height:0; margin:0 auto; width:min(100%,1360px);
  display:grid; grid-template-rows:minmax(0,1fr) clamp(136px,26vh,268px);
  padding:6px 5px max(9px,env(safe-area-inset-bottom));
}
.oo-play svg { display:block; pointer-events:none }
.oo-play button {
  position:relative; padding:0; touch-action:manipulation; border:0; border-radius:50%;
  -webkit-tap-highlight-color:transparent; cursor:pointer;
}
.oo-play button:disabled { opacity:1; cursor:default }
.oo-play button:focus-visible { outline:4px solid #473299; outline-offset:2px }
.oo-play button > * { pointer-events:none }
.oo-field { container:oo-board / size; display:grid; place-items:center; min-height:0; min-width:0 }
.oo-group {
  --toy:min(48cqw,48cqh,294px);
  width:min(100cqw,128cqh,720px); height:min(100cqh,123cqw,680px);
  display:grid; grid-template-columns:repeat(2,1fr); grid-template-rows:repeat(2,1fr); place-items:center;
}
.oo-friend { width:var(--toy); height:var(--toy); background:none }
.oo-friend::after {
  content:""; position:absolute; inset:auto 25% 4%; height:6%; border-radius:50%;
  background:rgba(65,40,68,.1); z-index:-1;
}
.oo-group[data-n="3"] > :last-child { grid-column:1/-1 }
@container oo-board (min-aspect-ratio: 3/2) {
  .oo-group[data-n="3"] { --toy:min(32cqw,90cqh,290px); width:min(100cqw,980px); grid-template:1fr / repeat(3,1fr) }
  .oo-group[data-n="3"] > :last-child { grid-column:auto }
}
@container oo-board (min-aspect-ratio: 5/2) {
  .oo-group[data-n="4"] { --toy:min(24cqw,90cqh,285px); width:min(100cqw,1220px); grid-template:1fr / repeat(4,1fr) }
}
.oo-toy, .oo-lens { display:block; position:absolute; inset:0; width:100%; height:100% }
.oo-toy svg, .oo-stamp svg, .oo-tag svg, .oo-one svg { width:100%; height:100% }
.oo-toy { transform-origin:50% 85% }
.oo-look { animation:oo-bob 3.4s ease-in-out infinite }
.oo-giggle { animation:oo-giggle .6s ease-out }
.oo-happy { animation:oo-hop .62s ease-out both }
.oo-play[data-level="3"] .oo-happy { animation-name:oo-swim; transform-origin:50% 50% }
.oo-play[data-level="5"] .oo-happy { animation-name:oo-swing; transform-origin:50% 12% }
.oo-friend[data-lit], .oo-friend[data-found] { z-index:1 }
.oo-friend[data-lit] .oo-lens { animation:oo-point 1.08s ease-in-out infinite }
.oo-friend[data-found] .oo-lens { animation:oo-pop .36s ease-out }
.oo-friend:enabled:active .oo-toy svg { transform:scale(.94) }
.oo-tag {
  display:grid; place-items:center; position:absolute; right:8%; bottom:3%;
  width:clamp(28px,29%,74px); aspect-ratio:1; padding:1.7%; border-radius:50%; background:white;
  font-size:calc(var(--toy) * .18); line-height:1; color:#705d9c;
  box-shadow:0 0 0 3px #917fc0,0 4px 0 2px #4025673b;
}
.oo-tag.oo-gold { box-shadow:0 0 0 4px #ffcb26,0 4px 0 3px #90492652 }
.oo-tag[data-waiting] {
  border:2px dashed #8168af; box-shadow:0 0 0 2px white,0 5px 0 2px #4025673b;
  animation:oo-offer .54s ease-out;
}
.oo-tag[data-waiting] svg { opacity:.76 }
.oo-handle { transform-origin:center; animation:oo-ready 2.4s ease-in-out infinite }
.oo-print { animation:oo-stamp .39s ease-out both }
.oo-play .oo-hand {
  position:absolute; z-index:3; width:clamp(32px,33%,80px); bottom:1%; right:2%;
  transform-origin:20% 20%; animation:oo-tap 1.15s ease-in-out infinite;
}
.oo-play .oo-friend .oo-hand { right:auto; left:1%; scale:-1 1; transform-origin:50% 35% }
.oo-desk {
  container-type:size; display:flex; align-items:center; justify-content:center;
  min-height:0; min-width:0; width:min(98%,780px); justify-self:center; gap:3%;
}
.oo-inspector { width:29%; height:94%; flex:none }
.oo-bubble {
  position:relative; display:flex; flex-direction:column; justify-content:center; align-items:center;
  width:67%; height:94%; border:3px solid #fff; border-radius:clamp(22px,7cqw,48px);
  background:#fffdf5; color:#49345c; text-align:center; gap:min(4cqh,10px);
  box-shadow:0 5px 0 #6a365732,0 9px 24px #5c3d5621; padding:2cqh 1.5cqw;
}
.oo-bubble::before {
  content:""; position:absolute; left:-4.5cqw; width:5cqw; height:6cqw; top:48%; background:#fffdf5;
  clip-path:polygon(100% 0,100% 99%,0 72%);
}
.oo-line { font-size:clamp(15px,min(5.8cqw,14cqh),32px); line-height:1.22; letter-spacing:-.025em; word-break:keep-all; text-wrap:balance }
.oo-sample { width:90%; height:min(43cqh,24cqw,92px) }
.oo-sample svg { margin:auto; max-width:100%; height:100% }
.oo-examples, .oo-examples > span { display:flex; justify-content:center; height:100%; min-width:0; gap:5% }
.oo-examples > span { width:100%; gap:0 }
.oo-examples > span + span { border-left:2px solid #d6cce9; padding-left:4% }
.oo-examples svg { width:50%; min-width:0 }
.oo-stamps, .oo-proof { display:flex; justify-content:center; align-items:center }
.oo-stamps { width:100%; gap:9%; padding-bottom:4px }
.oo-play .oo-stamp {
  width:min(26cqw,53cqh,122px); aspect-ratio:1; background:#fff;
  box-shadow:0 0 0 3px #b1a1db,0 5px 0 3px #7662aa,inset 0 0 0 4px #f1eaff;
  padding:min(2.3cqw,5cqh,13px); animation:oo-pop .32s ease-out;
}
.oo-stamp:active:enabled { transform:translateY(3px) }
.oo-play .oo-stamp[data-bounce] { animation:oo-giggle .55s ease-out }
.oo-play .oo-stamp[data-lit] {
  box-shadow:0 0 0 5px #ffce37,0 5px 0 4px #e4851f,inset 0 0 0 4px #fff2b0;
}
.oo-play .oo-stamp[data-lit] .oo-hand { width:52%; right:-17%; bottom:-12% }
.oo-play .oo-stamp:disabled { opacity:.58 }
.oo-proof { gap:1.5cqw; animation:oo-pop .42s ease-out }
.oo-proof > * { width:min(12cqw,26cqh,68px); aspect-ratio:1 }
.oo-one { margin-left:3cqw; border-radius:50%; background:white; outline:4px solid #ffce43; padding:1% }
@media (min-aspect-ratio:6/5), (max-height:520px) and (orientation:landscape) {
  .oo-play { grid-template-rows:1fr; grid-template-columns:minmax(0,1fr) clamp(202px,35vw,416px); padding:6px 12px 8px 6px }
  .oo-desk { flex-direction:column-reverse; gap:min(3vh,20px); width:100% }
  .oo-inspector { width:92%; height:min(38cqh,270px) }
  .oo-bubble { width:100%; height:min(54cqh,282px); gap:min(2.4cqh,12px); padding:2cqh 3cqw }
  .oo-bubble::before { left:47%; top:99%; width:11cqw; height:min(5cqh,24px); clip-path:polygon(0 0,99% 0,15% 100%) }
  .oo-line { font-size:clamp(14px,min(8.25cqw,7.8cqh),30px) }
  .oo-sample { height:min(24cqh,39cqw,92px) }
  .oo-play .oo-stamp { width:min(37cqw,27cqh,116px); padding:min(3.5cqw,2.7cqh,13px) }
  .oo-proof { gap:2cqw }
  .oo-proof > * { width:min(18cqw,19cqh,65px) }
  .oo-one { margin-left:4cqw }
}
@keyframes oo-bob {
  0%,100% { transform:translateY(1%) rotate(-1deg) }
  50% { transform:translateY(-2%) rotate(1deg) }
}
@keyframes oo-hop {
  0%,100% { transform:none }
  18% { transform:scale(1.08,.88) }
  48% { transform:translateY(-9%) rotate(-5deg) scale(.96,1.06) }
  78% { transform:translateY(2%) rotate(2deg) scale(1.06,.94) }
}
@keyframes oo-swim {
  0%,100% { transform:none }
  23% { transform:translate(4%,1%) rotate(6deg) }
  58% { transform:translate(-7%,-4%) rotate(-8deg) }
  83% { transform:translate(-2%,1%) rotate(4deg) }
}
@keyframes oo-swing {
  0%,100% { transform:none }
  23% { transform:rotate(12deg) }
  54% { transform:rotate(-8deg) }
  86% { transform:rotate(4deg) }
}
@keyframes oo-giggle {
  0%,100% { transform:none }
  24%,67% { transform:translateY(-6%) rotate(7deg) }
  44%,84% { transform:scale(1.08,.91) rotate(-6deg) }
}
@keyframes oo-point { 50% { transform:scale(1.055) } }
@keyframes oo-offer {
  0% { transform:scale(.7) translateY(8%) }
  48% { transform:scale(1.14) translateY(-20%) }
  100% { transform:none }
}
@keyframes oo-ready {
  0%,65%,100% { transform:none }
  82% { transform:translateY(-5%) rotate(-8deg) }
  94% { transform:translateY(5%) }
}
@keyframes oo-stamp {
  from { transform:translate(-18%,-48%) scale(1.7) rotate(24deg); opacity:0 }
  55% { transform:scale(.78) rotate(-8deg); opacity:1 }
  78% { transform:scale(1.16) }
  to { transform:none }
}
@keyframes oo-pop {
  from { transform:scale(.66) }
  65% { transform:scale(1.06) }
  to { transform:none }
}
@keyframes oo-tap {
  0%,62%,100% { transform:translate(0,5%) rotate(-29deg) }
  35% { transform:translate(-13%,-18%) rotate(-34deg) scale(.9) }
}
@keyframes oo-drift { 50% { transform:translate(30%,-85%) } }
@keyframes oo-shine { 50% { opacity:.4; transform:scale(.76) } }
.low-spec :is(.oo-look, .oo-air, .oo-star, .oo-handle) { animation:none }
@media (prefers-reduced-motion:reduce) {
  .oo-play *, .oo-world * { animation:none !important }
  .oo-play .oo-hand { transform:rotate(-30deg) }
}
`;export{Ne as default};
