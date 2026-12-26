import{r as j,j as e,H as q,y as O,aq as pe}from"./feedbackModel-Df46CTcK.js";import{C as fe,T as de,w as he,cq as xe,aq as me,B as ge,ag as ke,cb as ue,bE as je,J as be}from"./main-l9-JYwwM.js";import{u as ye}from"./useRoundReport-BmAbcuTs.js";const ve=["clap","stomp","up","cheeks"],v={clap:{call:"짝",name:"손뼉 짝",hint:"손뼉을 짝! 손뼉을 눌러 줘.",ink:"#a24325",edge:"#f28a54",tint:"#ffead5"},stomp:{call:"쿵",name:"발 쿵",hint:"발을 쿵! 장화를 눌러 줘.",ink:"#1a578d",edge:"#64acdf",tint:"#def2ff"},up:{call:"만세",name:"두 손 만세",hint:"만세! 두 손 든 친구를 눌러 줘.",ink:"#126653",edge:"#42bfa0",tint:"#d5f8e9"},cheeks:{call:"볼 콕",name:"두 볼 콕",hint:"볼 콕! 볼을 짚은 친구를 눌러 줘.",ink:"#92356a",edge:"#e987b7",tint:"#ffe3ef"}},te=[{friend:"bear",blanks:1,choices:2,sky:"#98dcfa",haze:"#fff6cc",hill:"#9ed991",grass:"#68bf99",flower:"#fff6e3"},{friend:"rabbit",blanks:1,choices:3,sky:"#ffc4cd",haze:"#fff6d9",hill:"#b0db93",grass:"#7dc397",flower:"#ffb8cf"},{friend:"cat",blanks:2,choices:2,sky:"#7cdad7",haze:"#e0ffeb",hill:"#76ccb3",grass:"#43ab99",flower:"#ffda69"},{friend:"panda",blanks:2,choices:3,sky:"#a7d5fc",haze:"#f1faff",hill:"#afcbe6",grass:"#82bbd6",flower:"#fff"},{friend:"tiger",blanks:2,choices:3,sky:"#ffbb87",haze:"#fff1c4",hill:"#f5b46d",grass:"#dc875e",flower:"#ffdf72"},{friend:"fox",blanks:3,choices:3,sky:"#7779c7",haze:"#ffc1de",hill:"#a48fcb",grass:"#766eaf",flower:"#ffed97"}];function se(t,s,l){const r=Math.max(1,Math.min(te.length,Math.trunc(t)||1)),n=te[r-1],c=l?l.id+1:0,d=ve.slice(0,r<=3?3:4);let i;r===1?i=["clap","stomp"]:r===2?i=["up",q(["clap","stomp"])]:r===4?i=["cheeks",q(d.slice(0,3))]:i=O(d).slice(0,2),i=O(i),r!==1&&l?.unit[0]===i[0]&&i.reverse();const[m,b]=i,x=r<5?i:r===5?q([[m,m,b],[m,b,m]]):q([[m,m,b],[m,b,b]]),y=n.choices===2?i:[...i,q(d.filter(f=>!i.includes(f)))];return{id:c,plan:s,place:n,unit:x,choices:O(y)}}function Ye(t){const[s,l]=j.useState(null),r=j.useRef(!1);if(j.useLayoutEffect(()=>{r.current||(r.current=!0,l(se(t.level,t.plan(),null)))},[t.level,t.plan]),!s)return null;const{place:n}=s;return e.jsxs(fe,{scene:"beans",buddy:!1,challenge:s.plan.challenge,children:[e.jsx("style",{children:qe}),e.jsxs("div",{className:"clap-world",style:{background:`linear-gradient(${n.sky}, ${n.haze} 66%)`},children:[e.jsx(Ze,{place:n}),e.jsx(de,{onHome:t.onHome,stars:t.stars,title:"짝짝 쿵쿵",emoji:"👏",shortTitle:!1}),e.jsx(we,{round:s,game:t,again:()=>l(se(t.level,t.plan(),s))},s.id)]})]})}function we({round:t,game:s,again:l}){const{unit:r,place:n,plan:c,choices:d}=t,i=r.length,m=i*2,b=m-n.blanks,x=a=>r[a%i],y=ye(s.onResult),{after:f,clearAll:$}=he(),H=j.useRef({game:s,again:l});H.current={game:s,again:l};const[R,ie]=j.useState({phase:"demo",filled:0}),V=j.useRef(R),A=j.useRef(!1),w=a=>{V.current=a,ie(a)},E=()=>c.guided||y.troubled(),C=a=>{H.current.game.voiceOn&&ge(a,{pitch:1.23,rate:1})},S=(a,o,p=420)=>{const k=performance.now()+a+p,g=()=>{me()&&performance.now()<k?f(80,g):o()};f(a,g)},N=(a,o=!0)=>{o&&C(`${v[a].call}!`),a==="up"?ke():a==="stomp"?f(185,()=>ue(.9)):a==="clap"?f(145,je):f(150,()=>be())},T=(a,o=!0)=>{const p=x(a);w({phase:"play",filled:a,beat:a}),o&&C(v[p].hint),N(p,!1),f(840,()=>w({phase:"play",filled:a}))},F=a=>{if(E())return T(a);w({phase:"play",filled:a}),C(a===b?"똑같이 해 보자! 다음 동작을 눌러 봐.":"그다음은?"),f(pe,()=>{y.idle(),T(a)})},J=a=>{$();const o=a??b,p=Array.from({length:o},(g,L)=>L);a===void 0&&o===i&&p.push(...p);const k=g=>{if(g===p.length){F(o);return}const L=p[g];w({phase:a===void 0?"demo":"replay",filled:a??Math.min(o,g+1),beat:L}),N(x(L)),S(740+(L===i-1?160:0),()=>k(g+1))};k(0)};j.useEffect(()=>(y.start(c.guided),S(c.challenge?1050:380,()=>J(),2800),$),[]);const K=a=>{if(a===i){w({phase:"win",filled:m}),y.win(),H.current.game.onWin(),f(c.challenge?3950:2200,()=>H.current.again());return}w({phase:"together",filled:m,beat:a});const o=a===i-1;o&&C(`${v[x(a)].call}! 똑같이 했어!`),N(x(a),!o),S(700,()=>K(a+1),o?1300:420)},X=a=>{const{phase:o,filled:p}=V.current;if(o==="play"){if(a!==x(p)){if(c.guided||A.current)return;A.current=!0,$(),y.miss(),w({phase:"play",filled:p,mistake:a}),N(a,!1),xe(),C(`${v[a].call}? ${v[x(p)].hint}`),f(840,()=>T(p,!1));return}$(),w({phase:"match",filled:p+1,beat:p}),N(a),S(Math.max(740,s.tapGap),()=>{p+1===m?K(0):F(p+1)})}},{beat:Z,filled:z,phase:M,mistake:U}=R,Q=M==="play",I=M==="replay",P=x(z),W=Q&&E(),G=U??(Z===void 0?null:x(Z)),ne=M==="together"||M==="win",ee=W?P:G,ce=M==="win"?"똑같이 했어!":ee?`${v[ee].name}!`:Q?"다음은 뭘까?":"잘 봐!",ae=a=>e.jsx("span",{className:"clap-set",children:r.map((o,p)=>{const k=a+p,g=Q&&k===z,L=g&&W,oe=Z===k||Z!==void 0&&Z%i===p&&(Z>=i||M==="together");return e.jsx("span",{className:"clap-tile","data-open":g,"data-lit":oe||W&&a===0&&z%i===p,"data-filled":k<z,children:L?e.jsx(_,{move:o}):g?"?":k<z&&(n.blanks===1?e.jsx(_,{move:o}):e.jsx($e,{friend:n.friend,move:o}))},k)})});return e.jsxs("div",{className:"clap-stage","data-phase":M,"data-round":t.id,"data-guided":c.guided,"data-hint":W,"data-size":i,children:[e.jsxs("div",{className:"clap-prompt",children:[e.jsx("span",{role:"status",style:{color:W?v[P].ink:void 0},children:ce}),(Q||I)&&e.jsx("button",{type:"button",className:"clap-again","aria-label":I?"다시 보기 그만":W?"다음 동작 다시 보기":"동작 다시 보기",disabled:Q&&(Z!==void 0||!!U),onClick:()=>{const a=V.current;a.phase==="replay"?($(),F(a.filled)):a.phase==="play"&&a.beat===void 0&&!a.mistake&&(E()?T(a.filled):J(a.filled))},children:e.jsx("svg",{viewBox:"0 0 36 36",fill:"none",stroke:"currentColor",strokeWidth:"3.5",strokeLinecap:"round",strokeLinejoin:"round","aria-hidden":!0,children:I?e.jsx("rect",{x:"9",y:"9",width:"18",height:"18",rx:"3",fill:"currentColor"}):e.jsx("path",{d:"M7 13a12 12 0 1 1 0 11M6 5v10h10"})})})]}),e.jsx(ze,{friend:n.friend,action:G,moment:R,finale:ne}),e.jsxs("div",{className:"clap-strip","aria-hidden":!0,children:[ae(0),e.jsx("svg",{viewBox:"0 0 24 32",fill:"none",stroke:"#fff",strokeWidth:"6",strokeLinecap:"round",strokeLinejoin:"round",children:e.jsx("path",{d:"m6 5 11 11L6 27"})}),ae(i)]}),e.jsx("div",{className:"clap-choices",children:d.map(a=>{const o=a===P,p=W&&o,k=M==="match"&&a===G;return e.jsxs("button",{type:"button",className:"clap-choice","data-move":Q?o?"right":"wrong":void 0,"data-shine":p,"data-matched":k,"data-dim":W&&!o||!Q&&!k,disabled:!Q||(c.guided||A.current)&&!o,"aria-label":v[a].name,style:Me(a),onPointerDown:g=>{g.button===0&&X(a)},onClick:g=>{g.detail===0&&X(a)},children:[e.jsx(_,{move:a}),e.jsxs("span",{children:[v[a].call,"!"]}),p&&e.jsx(Qe,{})]},a)})})]})}const u=[-1,1],h="#573836";function Me(t){const{tint:s,ink:l,edge:r}=v[t];return{"--clap-tint":s,"--clap-ink":l,"--clap-edge":r}}function D(){return e.jsxs("g",{stroke:"#8b4c34",strokeWidth:"3.5",strokeLinejoin:"round",children:[e.jsx("path",{d:"M-17 8Q-25 0-19-10Q-21-25-9-21Q-3-31 5-23Q16-27 18-15Q26-10 21 5Q18 20 1 21Q-11 21-17 8Z",fill:"#ffdf9c"}),e.jsx("path",{d:"M-14-12q1-6 7-6M1-20l2 1",fill:"none",stroke:"white",strokeLinecap:"round"}),e.jsxs("g",{fill:"#ef9663",stroke:"none",children:[e.jsx("circle",{cx:"-11",cy:"-7",r:"3.6"}),e.jsx("circle",{cx:"0",cy:"-12",r:"3.9"}),e.jsx("circle",{cx:"11",cy:"-8",r:"3.6"}),e.jsx("path",{d:"M-11 8Q-11 4-6 2Q0-7 6 2Q14 6 10 11Q7 14 0 12Q-11 15-11 8Z"})]})]})}function Y(){return e.jsxs("g",{stroke:"#274c71",strokeWidth:"4",strokeLinejoin:"round",children:[e.jsx("path",{d:"M-25-13H15V1Q36 2 36 20Q36 28 25 28H-21Q-30 28-28 17Z",fill:"#56b9f3"}),e.jsx("path",{d:"M-27-8h42v9h-34v15h-9Z",stroke:"none",fill:"#278adb"}),e.jsx("rect",{x:"-29",y:"-19",width:"48",height:"14",rx:"6",fill:"#8de1ff"}),e.jsx("path",{d:"M-28 17Q1 21 36 17Q39 29 27 30H-21Q-31 30-28 17Z",fill:"#fff8df"}),e.jsx("path",{d:"M15 6q7-1 10 4M-19-13h12",stroke:"white",fill:"none",strokeWidth:"4",strokeLinecap:"round"})]})}const _=j.memo(function({move:s}){const l=s==="up";return e.jsx("svg",{className:"clap-mark",viewBox:"0 0 104 94","aria-hidden":!0,strokeLinecap:"round",strokeLinejoin:"round",children:s==="clap"?e.jsxs("g",{transform:"translate(52 54)",children:[u.map(r=>e.jsxs("g",{transform:`scale(${r} 1)`,children:[e.jsx("g",{transform:"translate(22 2) rotate(-16)",children:e.jsx(D,{})}),e.jsx("path",{d:"M15-31l6-9M38-23l9-5M6 26l3 6",stroke:"#cf5e2f",strokeWidth:"5"})]},r)),e.jsx("path",{d:"M0-46v12",stroke:"#cf5e2f",strokeWidth:"5"})]}):s==="stomp"?e.jsxs(e.Fragment,{children:[e.jsx("path",{d:"M11 83h82M80 18v17m-9-8 9 9 9-9M10 52l6 5m73-7 6-6",stroke:"#2774b8",strokeWidth:"5",fill:"none"}),e.jsx("g",{transform:"translate(45 40) scale(1.12)",children:e.jsx(Y,{})})]}):e.jsxs("g",{transform:"translate(52 54)",children:[u.map(r=>e.jsxs("g",{transform:`scale(${r} 1)`,children:[e.jsx("circle",{cx:"21",cy:"-20",r:"10",fill:"#bf7644",stroke:h,strokeWidth:"3.4"}),l&&e.jsx("path",{d:"M20 32Q42 24 39-19",stroke:h,strokeWidth:"13",fill:"none"}),l&&e.jsx("path",{d:"M20 32Q42 24 39-19",stroke:"#efac67",strokeWidth:"7",fill:"none"})]},r)),e.jsx("ellipse",{cy:"1",rx:"30",ry:"27",fill:"#ffc877",stroke:h,strokeWidth:"3.6"}),e.jsx("path",{d:"M-7 6Q0 9 7 6Q6 16 0 16Q-6 16-7 6Z",fill:"#c2544e",stroke:h,strokeWidth:"2.8"}),u.map(r=>e.jsxs("g",{transform:`scale(${r} 1)`,children:[e.jsx("path",{d:"M7-3q4-7 8 0",fill:"none",stroke:h,strokeWidth:"4"}),e.jsx("ellipse",{cx:"19",cy:"5",rx:"6",ry:"4",fill:"#f18a70"}),e.jsx("g",{transform:l?"translate(39 -28) scale(.55)":"translate(26 14) rotate(-25) scale(.78)",children:e.jsx(D,{})}),l?e.jsx("path",{d:"M20-39l-6-6",fill:"none",stroke:"#148569",strokeWidth:"4.5"}):e.jsx("path",{d:"M39-11C16-23 36-36 39-26C47-39 59-20 39-11",fill:"#ef6388"})]},r))]})})});function Qe(){return e.jsxs("svg",{className:"clap-finger",viewBox:"0 0 70 70","aria-hidden":!0,children:[e.jsx("path",{d:"M20 46 7 29Q3 21 10 18Q14 16 24 24V11Q24 2 31 2T38 11V21Q40 14 49 18Q54 17 59 23Q70 23 66 41Q65 49 57 56L55 64H29Q29 54 20 46Z",fill:"#fffef3",stroke:h,strokeWidth:"4",strokeLinejoin:"round"}),e.jsx("rect",{x:"26",y:"53",width:"34",height:"14",rx:"6",fill:"#ffbc3e",stroke:h,strokeWidth:"4"})]})}function We({friend:t}){if(t==="cat")return e.jsxs("g",{transform:"translate(15 158)",strokeLinejoin:"round",children:[e.jsx("path",{d:"M48 8v84",stroke:"#9e6956",strokeWidth:"5"}),e.jsx("path",{d:"M40 20 3 74h37Z",fill:"#fffaf0"}),e.jsx("path",{d:"M55 27v47h46Z",fill:"#ffc777"}),e.jsx("path",{d:"M49 0h35L49 17Z",fill:"#ed7863"}),e.jsx("path",{d:"M0 83h107l-19 21H20Z",fill:"#6e93b0"}),e.jsx("path",{d:"M-10 106q17 12 34 0t34 0 34 0 34 0",fill:"none",stroke:"white",strokeWidth:"6"})]});if(t==="panda")return e.jsxs("g",{transform:"translate(26 89)",children:[e.jsx("path",{d:"M0 0-65 102h25l-43 67H80l-40-67h25Z",fill:"#70a7b8"}),e.jsx("path",{d:"M0 0-48 74q20 10 29-2 18 24 37 0 15 12 30 2ZM-55 125Q0 145 55 125l-15-23h-80Z",fill:"#f2fcff"})]});if(t==="fox")return e.jsxs("g",{fill:"#fff4ac",children:[e.jsx("path",{d:"M-5 113h61v66",stroke:"#815875",strokeWidth:"8",fill:"none"}),e.jsx("rect",{x:"25",y:"143",width:"62",height:"80",rx:"29",fill:"#f79475"}),e.jsx("rect",{x:"40",y:"143",width:"32",height:"80",rx:"16"}),e.jsx("path",{d:"M38 144h36m-36 77h36m-18 0v21",stroke:"#a65866",strokeWidth:"10",strokeLinecap:"round"}),e.jsx("circle",{cx:"56",cy:"242",r:"9"})]});const s=t==="tiger"?"#ec8852":t==="rabbit"?"#ffa9ba":"#79c89a";return e.jsxs("g",{transform:"translate(16 164)",children:[e.jsx("path",{d:"M-12 112Q-7 55-13 35h24q-6 44 3 77Z",fill:"#bc805e"}),e.jsx("path",{d:"M-58 61C-95 32-79-22-48-20C-30-89 50-79 52-17C100-12 91 65 50 63Q18 91-11 69Z",fill:s}),e.jsx("path",{d:"M8-21Q29-37 39-10M50 11q9 0 12 9",stroke:"#fff",strokeWidth:"13",opacity:".32",fill:"none",strokeLinecap:"round"}),e.jsx("circle",{cx:"21",cy:"28",r:"12",fill:"#fff5b8"}),e.jsx("circle",{cx:"58",cy:"43",r:"8",fill:"#fffae0"})]})}const Ze=j.memo(function({place:s}){const l=s.friend==="fox",r=s.friend==="panda";return e.jsxs("div",{className:"clap-scenery","aria-hidden":!0,children:[e.jsxs("svg",{className:"clap-hills",viewBox:"0 0 600 480",preserveAspectRatio:"none",children:[e.jsx("path",{d:"M0 228Q53 189 115 239T316 250Q446 158 600 228V480H0Z",fill:s.hill,opacity:".48"}),e.jsx("path",{d:"M0 253Q103 199 258 286Q310 311 394 258Q475 214 600 272V480H0Z",fill:s.hill}),e.jsx("path",{d:"M0 298Q74 263 184 290T373 287Q480 254 600 292V480H0Z",fill:s.grass}),e.jsx("path",{d:"M0 331Q113 294 305 330T600 315V480H0Z",fill:"#fff",opacity:".13"}),e.jsx("path",{d:"M0 396Q128 361 271 386T600 381V480H0Z",fill:"#fff",opacity:".12"})]}),e.jsxs("svg",{className:"clap-sun",viewBox:"0 0 148 94",children:[l?e.jsx("path",{d:"M105 15Q76 47 122 65A34 34 0 1 1 105 15",fill:"#fff8bb"}):e.jsxs(e.Fragment,{children:[e.jsx("circle",{cx:"87",cy:"42",r:"40",fill:"#fff",opacity:".36"}),e.jsx("circle",{cx:"87",cy:"42",r:"31",fill:r?"#fffbe6":"#ffe58b"})]}),e.jsx("path",{d:"M12 82C-5 82-1 61 17 62C15 36 53 33 58 55C73 47 86 54 88 64C108 62 109 82 94 82Z",fill:"#fff",opacity:".9"})]}),e.jsx("svg",{className:"clap-cloud",viewBox:"0 0 148 80",children:e.jsx("path",{d:"M13 69C-5 69-3 46 17 46C14 30 35 18 49 29C57-5 111-5 111 39C143 26 158 69 132 69Z",fill:"#fff",opacity:".82"})}),u.map(n=>e.jsxs("svg",{className:"clap-sprigs",viewBox:"0 0 180 380",style:n<0?{left:0}:{right:0,transform:"scaleX(-1)"},children:[(n<0||s.friend!=="cat")&&e.jsx(We,{friend:s.friend}),e.jsx("path",{d:"M-12 265Q25 187 39 258Q85 219 91 292Q143 261 156 314Q128 275 106 332H-12Z",fill:s.grass}),e.jsx("path",{d:"M0 354Q-2 291 22 273Q24 303 9 324Q38 281 61 291Q55 312 34 322Q61 320 78 350Z",fill:"#295650",opacity:".21"}),[[18,296,1.35],[57,325,1],[106,352,.66],[153,335,.51]].map(([c,d,i])=>e.jsxs("g",{transform:`translate(${c} ${d}) scale(${i})`,children:[e.jsx("path",{d:"M0 33Q-2 18 0 0M-1 27Q-16 26-15 15Q-6 15-1 27M0 32Q6 18 16 21Q12 31 0 32",fill:"#347469",stroke:"#347469",strokeWidth:"3"}),e.jsx("path",{d:"M0-8C6-24 22-7 9-2C27 1 14 17 5 9C8 27-12 20-7 8C-24 18-21-5-10-3C-22-11-4-21 0-8Z",fill:s.flower}),e.jsx("circle",{r:"5",fill:"#fca044"})]},c)),[[50,95],[121,145],[28,190],[85,42]].map(([c,d])=>e.jsx("path",{transform:`translate(${c} ${d+n*20})`,fill:l?"#fff5bf":"#fff",d:r?"M-5 0a5 5 0 1 1 10 0a5 5 0 1 1-10 0":"M0-11Q1-1 9 0Q1 2 0 11Q-1 2-9 0Q-1-1 0-11"},c))]},n))]})}),B={bear:["#efab61","#ce7b42","#139b92"],rabbit:["#fffaf1","#edd2c2","#ed6658"],cat:["#a2b4d8","#6d81ab","#e45859"],panda:["#fff9ee","#484256","#0da49e"],tiger:["#ffae46","#b96536","#4294d0"],fox:["#ff9054","#bf5233","#256f9f"]};function re({friend:t,happy:s,oops:l}){const[r,n]=B[t],c=t==="cat"||t==="fox";return e.jsxs("g",{stroke:h,strokeWidth:"4.5",strokeLinecap:"round",strokeLinejoin:"round",children:[u.map(d=>e.jsx("g",{transform:`scale(${d} 1)`,children:t==="rabbit"?e.jsxs("g",{transform:"rotate(13 36 70)",children:[e.jsx("rect",{x:"14",y:"5",width:"41",height:"92",rx:"21",fill:r}),e.jsx("rect",{x:"25",y:"16",width:"19",height:"62",rx:"10",stroke:"none",fill:"#ffb6bd"})]}):c?e.jsxs(e.Fragment,{children:[e.jsx("path",{d:"M20 57Q47 28 68 25Q80 26 72 96Z",fill:r}),e.jsx("path",{d:"M39 57Q51 43 63 41L62 78Z",fill:"#faad9e",stroke:"none"})]}):e.jsxs(e.Fragment,{children:[e.jsx("circle",{cx:"54",cy:"62",r:"29",fill:t==="panda"?n:r}),e.jsx("circle",{cx:"54",cy:"62",r:"17",fill:t==="panda"?"#73617a":"#eb8d79",stroke:"none"})]})},d)),e.jsx("path",{d:"M-79 111C-79 65-44 44 0 44S79 65 79 111C79 151 44 169 0 169S-79 151-79 111Z",fill:r}),e.jsx("path",{d:"M-71 128Q-54 158 0 158Q51 158 72 128Q58 166 0 166Q-54 166-71 128",fill:n,opacity:".22",stroke:"none"}),t==="fox"&&e.jsx("path",{d:"M-76 111Q-42 96 0 129Q40 96 76 111Q72 164 0 166Q-72 164-76 111",fill:"#fff4db",stroke:"none"}),t==="tiger"||t==="cat"?e.jsx("path",{d:"M-23 49Q-19 81-12 48ZM-7 47Q0 93 7 47ZM12 48Q19 81 23 49Z",fill:t==="tiger"?h:n,stroke:"none"}):e.jsx("path",{d:"M-39 63q9-6 19-7",fill:"none",stroke:"white",strokeWidth:"7",opacity:".53"}),e.jsx("ellipse",{cx:"0",cy:"135",rx:"30",ry:"21",fill:"#fff5dc",stroke:"none"}),u.map(d=>e.jsxs("g",{transform:`scale(${d} 1)`,children:[t==="panda"&&e.jsx("ellipse",{cx:"35",cy:"108",rx:"21",ry:"25",transform:"rotate(-31 35 108)",fill:n,stroke:"none"}),t==="tiger"&&e.jsx("path",{d:"M74 93 54 100 76 106M76 111 59 115 74 120",fill:h,stroke:"none"}),t==="cat"&&e.jsx("path",{d:"M66 120l24-6m-24 13 21 4",strokeWidth:"3"}),e.jsx("ellipse",{cx:"53",cy:"129",rx:"13",ry:"8.4",fill:"#fa9286",stroke:"none"}),e.jsx("path",{d:"m48 130 3-4m5 4 3-4",stroke:"#ffdacf",strokeWidth:"2"}),s&&!l?e.jsx("path",{d:"M21 110q10-16 20 0",stroke:t==="panda"?"white":h,strokeWidth:"6",fill:"none"}):e.jsxs("g",{className:l?void 0:"clap-eye",children:[l&&e.jsx("circle",{cx:"31",cy:"107",r:"16",fill:"white",strokeWidth:"3"}),e.jsx("ellipse",{cx:"31",cy:"107",rx:l?5:9,ry:l?7:12,fill:"#392b37",stroke:t==="panda"?"#fff":"none",strokeWidth:"2"}),e.jsx("circle",{cx:"28",cy:"103",r:"3.3",stroke:"none",fill:"white"})]})]},d)),e.jsx("path",{d:"M-9 122Q-8 116 0 117Q9 116 9 122Q8 127 0 130Q-8 127-9 122",fill:h,strokeWidth:"2.5"}),e.jsx("path",{d:"M-4 121h3",stroke:"#fff",strokeWidth:"2.3"}),l?e.jsx("ellipse",{cy:"142",rx:"6",ry:"8",fill:"#e57971",strokeWidth:"3"}):s?e.jsx("path",{d:"M-13 135Q0 139 13 135Q11 151 0 151Q-11 151-13 135Z",fill:"#fa887c",strokeWidth:"3.5"}):e.jsx("path",{d:"M-15 135q8 9 15-3 7 12 15 3",fill:"none",strokeWidth:"3.5"})]})}const Le={rest:[21,30,28],clap:[-34,5,-14],stomp:[37,-7,62],up:[53,-99,23],cheeks:[1,-59,12]};function le({friend:t,pose:s}){const[l,r,n]=Le[s],[c,d]=B[t];return u.map(i=>e.jsx("g",{transform:`scale(${i} 1) translate(55 188)`,children:e.jsxs("g",{className:`clap-arm clap-arm-${s}`,children:[e.jsx("path",{d:`M0 0L${l} ${r}`,stroke:h,strokeWidth:"37",strokeLinecap:"round"}),e.jsx("path",{d:`M0 0L${l} ${r}`,stroke:t==="panda"?d:c,strokeWidth:"29",strokeLinecap:"round"}),e.jsx("g",{transform:`translate(${l} ${r}) rotate(${n})`,children:e.jsx(D,{})})]})},i))}const $e=j.memo(function({friend:s,move:l}){const r=l==="stomp"?"-89 -70 178 132":l==="up"?"-142 0 284 218":"-112 0 224 244";return e.jsx("svg",{className:"clap-pose",viewBox:r,fill:"none",strokeLinecap:"round","aria-hidden":!0,children:l==="stomp"?e.jsxs(e.Fragment,{children:[e.jsx("path",{d:"M-77 44H78",stroke:h,strokeWidth:"9"}),e.jsx("g",{transform:"translate(-42 -14) scale(-1 1) rotate(-15)",children:e.jsx(Y,{})}),e.jsx("g",{transform:"translate(34 1) scale(1.24)",children:e.jsx(Y,{})}),e.jsx("path",{d:"M33-60v26m-12-10 12 12 12-12M72 14l9-7M75 27h9",stroke:"#296696",strokeWidth:"7"})]}):e.jsxs(e.Fragment,{children:[e.jsx("ellipse",{cy:"191",rx:"62",ry:"47",fill:B[s][0],stroke:h,strokeWidth:"5"}),e.jsx(re,{friend:s,happy:!0,oops:!1}),e.jsx(le,{friend:s,pose:l}),l==="clap"&&e.jsx("path",{d:"M-24 219l-9 14M0 223v15M24 219l9 14",stroke:h,strokeWidth:"8"})]})})});function Ce({move:t}){return e.jsxs("g",{className:"clap-accent",strokeLinecap:"round",strokeLinejoin:"round",fill:"none",strokeWidth:"5",children:[t==="clap"&&e.jsx("path",{d:"M-11 222l-6 10M0 224v13M11 222l6 10",stroke:"#fff9c9"}),t==="stomp"&&e.jsx("path",{d:"M17 278h60m4-10 21-5m-23-5 10-11m-6 30 14 4",stroke:"#fff"}),u.map(s=>e.jsxs("g",{transform:`scale(${s} 1)`,children:[t==="up"&&e.jsx("path",{d:"M105 49l-2-15m20 24 7-13m7 29 14-6",stroke:"#ffffdc",strokeWidth:"7"}),t==="cheeks"&&e.jsx("path",{d:"M104 115C63 96 95 77 104 94C118 75 143 99 104 115Z",fill:"#fa6483",stroke:"#fff",strokeWidth:"3"})]},s))]})}function Ne({action:t,tumble:s,wing:l}){const[r,n]=t==="up"?[34,-22]:t==="clap"?[7,11]:t==="cheeks"?[17,-1]:[25,9];return e.jsxs("g",{className:s?"clap-tumble":t?"clap-chick-dance":"clap-chick",stroke:h,strokeWidth:"3.5",strokeLinecap:"round",strokeLinejoin:"round",children:[e.jsx("path",{d:"M-5-22q-8-17 1-13l4 5q12-12 8 0l-4 8",fill:l}),e.jsx("ellipse",{cy:"1",rx:"27",ry:"26",fill:l}),e.jsx("ellipse",{cy:"13",rx:"17",ry:"11",fill:"#fff5d6",stroke:"none"}),u.map(c=>e.jsxs("g",{transform:`scale(${c} 1)`,children:[e.jsx("ellipse",{className:t==="stomp"&&c===1?"clap-kick":void 0,cx:"11",cy:"24",rx:"8",ry:"5",fill:"#ffa23a"}),s?e.jsx("path",{d:"M7-10l7 7m0-7-7 7"}):t?e.jsx("path",{d:"M7-5q3-6 7 0",fill:"none"}):e.jsx("circle",{cx:"11",cy:"-6",r:"2.3",fill:h}),e.jsx("ellipse",{cx:"17",cy:"0",rx:"5",ry:"3",fill:"#fa937a",stroke:"none"}),e.jsx("path",{d:`M22 9L${r} ${n}`,strokeWidth:"16"}),e.jsx("path",{d:`M22 9L${r} ${n}`,stroke:l,strokeWidth:"10"})]},c)),e.jsx("path",{d:"M-6 0Q0-6 6 0L0 5Z",fill:"#fb8e37",strokeWidth:"2.5"})]})}function ze({friend:t,action:s,moment:l,finale:r}){const[n,,c]=B[t],{phase:d,beat:i,mistake:m}=l,b=r||d==="match"||s==="cheeks",x=s??(d==="win"?"up":"rest"),y=`${d}-${i}-${x}`;return e.jsx("svg",{className:"clap-actors",viewBox:"0 0 366 319","aria-hidden":!0,children:e.jsxs("g",{transform:"translate(183 0)",children:[e.jsx("ellipse",{cy:"286",rx:"177",ry:"32",fill:"#45324b",opacity:".15"}),e.jsx("path",{d:"M-170 262h340v17c0 45-340 45-340 0Z",fill:"#c77340",stroke:"#965730",strokeWidth:"4"}),e.jsx("path",{d:"M-136 284v14m43-6v13m47-9v12m46-10v13m46-15v12m47-16v13m43-21v14",stroke:"#9e502d",strokeWidth:"5",strokeLinecap:"round"}),e.jsx("ellipse",{cy:"262",rx:"170",ry:"34",fill:"#ffda8e",stroke:"#965730",strokeWidth:"4"}),e.jsx("ellipse",{cy:"262",rx:"155",ry:"25",fill:"none",stroke:"#f3b466",strokeWidth:"4"}),e.jsx("ellipse",{cy:"264",rx:"99",ry:"16",fill:"#b86936",opacity:".28"}),u.map(f=>e.jsxs("g",{transform:`translate(${f*128} 231)`,children:[e.jsx("ellipse",{cy:"27",rx:"29",ry:"6",fill:"#ad542c",opacity:".22"}),e.jsx(Ne,{action:r&&x!=="rest"?x:null,tumble:!!m,wing:f===-1?"#ffda53":"#ffac94"},y)]},f)),e.jsxs("g",{children:[e.jsxs("g",{className:x==="stomp"?"clap-squat":x==="rest"?"clap-breathe":"clap-lift",children:[e.jsx("path",{d:"M-46 149Q-79 212-52 245Q-36 260 0 258Q36 260 52 245Q79 212 46 149Z",fill:n,stroke:h,strokeWidth:"4.5"}),e.jsx("ellipse",{cy:"217",rx:"41",ry:"36",fill:"#fff1d6"}),e.jsx("path",{d:"M35 161Q61 158 77 178L57 180 60 195Q33 187 24 165",fill:c,stroke:h,strokeWidth:"4",strokeLinejoin:"round"}),e.jsx("path",{d:"M-54 152Q-48 178 0 181Q48 178 54 152Z",fill:c,stroke:h,strokeWidth:"4"}),e.jsx("g",{className:m?"clap-hiccup":void 0,children:e.jsx(re,{friend:t,happy:b,oops:!!m})}),e.jsx(le,{friend:t,pose:x})]}),u.map(f=>e.jsx("g",{transform:`scale(${f} 1) translate(34 242)`,children:e.jsx("g",{className:x==="stomp"&&f===1?"clap-stomp":void 0,children:e.jsx(Y,{})})},f)),s&&e.jsx(Ce,{move:s})]},y),r&&u.map(f=>e.jsxs("g",{transform:`scale(${f} 1)`,fill:"#ffce43",stroke:"#fff9d5",strokeWidth:"3",children:[e.jsx("path",{className:"clap-star",d:"M123 134Q125 155 143 157Q126 160 123 180Q120 159 102 157Q120 154 123 134Z"}),e.jsx("path",{className:"clap-star",d:"M158 109Q160 124 172 126Q160 128 158 142Q156 128 144 126Q156 124 158 109Z"})]},f))]})})}const qe=`
.clap-world {
  position: relative; display: flex; flex: 1; flex-direction: column; min-height: 0;
  color: #394861; isolation: isolate;
}
.clap-scenery { position: absolute; inset: 0; overflow: hidden; pointer-events: none; }
.clap-scenery svg { position: absolute; }
.clap-hills { inset: 0; width: 100%; height: 100%; }
.clap-sun { width: min(28vw, 24vh, 220px); top: 16%; right: 2%; }
.clap-cloud { width: min(22vw, 19vh, 170px); top: 24%; left: -3%; }
.clap-sprigs { width: min(23vw, 32vh, 240px); top: 52%; transform-origin: center; margin-top: max(-32vh, -23vw, -240px); }
.clap-stage {
  --clap-tile: min(17vw, 10.6vh, 82px);
  position: relative; display: grid; flex: 1; width: 100%; min-height: 0; margin: auto;
  grid-template: "prompt" auto "actors" minmax(0,1fr) "strip" auto "choices" auto / minmax(0,1fr);
  max-height: min(1160px, calc(98vw + 45vh)); padding: 1.5vmin 3.2vw max(20px, 3.6vh);
  gap: clamp(6px, 1.85vh, 24px); place-items: center;
}
.clap-stage[data-size="3"] { --clap-tile: min(11.25vw, 10.6vh, 79px); }
.clap-prompt {
  grid-area: prompt; display: flex; align-items: center; justify-content: center; position: relative;
  font-size: clamp(21px, min(6.8vw, 4.4vh), 36px); gap: .48em; line-height: 1.12;
  min-height: max(46px, 1.88em); white-space: nowrap;
}
.clap-prompt span {
  position: relative; padding: .36em 1em; border-radius: 1.1em; background: #fff;
  box-shadow: 0 4px 0 #51394b1a; min-width: 6.4em; text-align: center;
}
.clap-prompt span::after {
  content: ""; position: absolute; left: 45%; bottom: -.31em; width: .75em; height: .75em;
  background: white; transform: rotate(45deg); border-radius: 25%;
}
.clap-again {
  display: grid; place-items: center; width: max(46px, 1.86em); aspect-ratio: 1;
  background: white; color: #207780; border-radius: 50%; box-shadow: 0 4px 0 #396d7844;
}
.clap-again svg { width: 66%; }
.clap-again:active { transform: translateY(3px); }
.clap-again:disabled svg { opacity: .54; }
.clap-actors { grid-area: actors; display: block; width: 100%; height: 100%; min-height: 0; min-width: 0; pointer-events: none; overflow: visible; }
.clap-strip, .clap-set, .clap-choices { display: flex; align-items: center; justify-content: center; }
.clap-strip { grid-area: strip; gap: clamp(4px, 1.4vmin, 10px); }
.clap-strip > svg { width: clamp(14px, 4.8vmin, 28px); filter: drop-shadow(0 2px 0 #40395750); }
.clap-set {
  background: #fffdf5f2; border-radius: calc(var(--clap-tile) * .43); padding: clamp(3px, 1.25vmin, 8px);
  gap: clamp(2px, .85vmin, 6px); box-shadow: 0 4px 0 #4534462b;
}
.clap-tile {
  display: grid; place-items: center; width: var(--clap-tile); height: var(--clap-tile);
  font-size: calc(var(--clap-tile) * .69); line-height: 1; position: relative;
  background: #e6ecec; border: 2px solid #d2dbde;
  border-radius: 33%; color: #a85415;
}
.clap-tile[data-filled="true"] { background: #fffcf5; border-color: #e7d4b6; }
.clap-tile[data-open="true"] {
  border: 3px dashed #d07318; background: #fff2a3;
  animation: clap-wait 1.25s ease-in-out infinite;
}
.clap-tile[data-open="true"] .clap-mark { opacity: .65; }
.clap-tile[data-lit="true"] { z-index: 1; transform: translateY(-7%) scale(1.08); box-shadow: 0 0 0 4px #ffca38; }
.clap-stage[data-phase="win"] .clap-set { box-shadow: 0 0 0 4px #ffdf57, 0 6px 0 #5d3a5728; }
.clap-mark, .clap-pose { display: block; min-height: 0; width: 100%; height: 100%; pointer-events: none; }
.clap-pose .clap-arm { animation: none; }
.clap-choices {
  grid-area: choices; width: 100%; min-height: 0; height: clamp(90px, 20.5vh, 198px);
  gap: clamp(9px, 3.2vmin, 26px);
}
.clap-choice {
  position: relative; min-width: 0; max-width: min(40vw, 23vh, 203px); height: 100%; flex: 1;
  display: grid; grid-template: minmax(0,1fr) auto / minmax(0,1fr); place-items: center;
  background: linear-gradient(#fffefa 6%, var(--clap-tint) 100%); color: var(--clap-ink);
  border-radius: clamp(20px, 5.5vmin, 40px); border: clamp(3px, .9vmin, 6px) solid #fff;
  box-shadow: 0 6px 0 var(--clap-edge), 0 10px 0 #463a5024, 0 9px 14px #33204712;
  padding: .18em .13em .26em; line-height: 1.04; font-size: clamp(20px, min(6.9vw, 3.8vh), 34px);
  touch-action: manipulation; transition: transform .14s ease, opacity .14s ease;
}
.clap-choice[data-dim="true"] { opacity: .62; }
.clap-choice[data-matched="true"] { transform: translateY(-5px); border-color: var(--clap-edge); }
.clap-stage[data-phase="play"][data-hint="false"] :is(.clap-chick, .clap-choice .clap-mark) {
  animation: clap-invite 4.5s ease-in-out infinite;
}
.clap-choice[data-shine="true"] {
  border-color: #ffdb3b; background: #fff8b7; z-index: 2;
  box-shadow: 0 0 0 3px #fff, 0 0 0 7px #ed9427, 0 10px 0 #ad5b21;
}
.clap-finger { position: absolute; width: clamp(38px, 12vmin, 74px); bottom: -7%; right: 0; pointer-events: none; transform: rotate(-24deg); animation: clap-point 1s ease-in-out infinite; }
.clap-choice:enabled:active { transform: translateY(4px) scale(.97); }
.clap-world :is(.clap-choice,.clap-again):focus-visible { outline-offset: 6px; outline: 4px solid #3d337e; }
@media (min-aspect-ratio: 6/5), (orientation: landscape) and (max-height: 460px) {
  .clap-stage {
    --clap-tile: min(10.3vw, 14vh, 82px); max-height: 605px; max-width: 1360px;
    grid-template: "actors prompt" minmax(44px,1fr) "actors strip" minmax(0,1.15fr) "actors choices" minmax(0,2.2fr) / minmax(0,45fr) minmax(0,55fr);
    gap: clamp(5px,2.5vh,24px) 1.5vw; padding: 5px 2.4vw max(15px,3.6vh) 1vw;
  }
  .clap-stage[data-size="3"] { --clap-tile: min(6.6vw, 14vh, 76px); }
  .clap-prompt { font-size: clamp(17px, min(4.2vw,6.5vh), 34px); }
  .clap-prompt span::after { left: -.3em; top: .62em; }
  .clap-choices { height: 100%; max-height: 206px; gap: clamp(8px,2.6vmin,24px); }
  .clap-choice { font-size: clamp(17px, 5.6vh, 32px); max-width: min(23vw, 37vh, 208px); }
  .clap-sun { top: 27%; right: -1%; }
}
@media (orientation: landscape) and (max-width: 480px) and (max-height: 460px) {
  .clap-stage { grid-template-columns: minmax(0,38fr) minmax(0,62fr); }
  .clap-stage[data-size="3"] { --clap-tile: min(7.3vw, 13vh); }
  .clap-choice { font-size: clamp(15px, 4vw, 18px); }
  .clap-finger { width: min(9vw, 40px); }
}
@media (orientation: portrait) and (max-height: 400px) {
  .clap-stage { padding: 0 3vw 14px; gap: 4px; }
  .clap-choices { height: 21vh; }
  .clap-choice { font-size: 16px; }
}
.clap-world .clap-arm { transform-origin: 0 0; }
.clap-arm-clap { animation: clap-hands .69s ease-in-out both; }
.clap-arm-up { animation: clap-reach .7s ease-out both; }
.clap-arm-cheeks { animation: clap-touch .68s ease-out both; }
.clap-arm-stomp { animation: clap-swing .69s ease-out both; }
.clap-stomp { animation: clap-boot .7s ease-in-out both; }
.clap-squat, .clap-lift, .clap-breathe { transform-origin: 0 246px; }
.clap-squat { animation: clap-bend .7s ease-in-out both; }
.clap-lift { animation: clap-lift .6s ease-out both; }
.clap-breathe { animation: clap-breathe 2.6s ease-in-out infinite; }
.clap-eye { transform-origin: 0 107px; animation: clap-blink 3.3s ease infinite; }
.clap-hiccup { transform-origin: 0 155px; animation: clap-hiccup .8s ease; }
.clap-accent { animation: clap-flash .7s ease both; }
.clap-tumble { transform-origin: 0 0; animation: clap-roll .82s ease-in-out; }
.clap-chick-dance { animation: clap-hop .59s ease-in-out; }
.clap-kick { animation: clap-kick .58s ease-out; }
.clap-star { transform-box: fill-box; transform-origin: center; animation: clap-spark .86s ease-in-out infinite alternate; }
.clap-star + .clap-star { animation-delay: -.45s; }
@keyframes clap-hands {
  0% { transform: rotate(-102deg); }
  21%, 61% { transform: rotate(0deg) scale(1.04); }
  100% { transform: rotate(-47deg); }
}
@keyframes clap-reach {
  0% { transform: rotate(106deg) scale(.42); }
  28% { transform: rotate(-6deg) scale(1.05); }
  50% { transform: rotate(4deg); }
  100% { transform: none; }
}
@keyframes clap-touch {
  0% { transform: rotate(88deg) scale(.7); }
  22% { transform: rotate(-8deg); }
  40%, 100% { transform: none; }
}
@keyframes clap-swing {
  0% { transform: rotate(50deg); }
  18% { transform: rotate(-24deg); }
  68%, 100% { transform: rotate(13deg); }
}
@keyframes clap-boot {
  0% { transform: translateY(-5px); }
  14% { transform: translate(5px,-31px) rotate(12deg); }
  27% { transform: translateY(3px) scale(1.12,.94); }
  50%, 100% { transform: none; }
}
@keyframes clap-bend {
  14% { transform: rotate(-5deg); }
  29% { transform: scale(1.03,.92); }
  54% { transform: scale(.99,1.01); }
}
@keyframes clap-lift { 25% { transform: scale(1.012,1.025); } 58% { transform: scale(1,.99); } }
@keyframes clap-flash { 0%, 20% { opacity: 0; } 28%, 76% { opacity: 1; } 100% { opacity: 0; } }
@keyframes clap-breathe { 50% { transform: scale(.988,1.016); } }
@keyframes clap-blink { 0%, 92%, 99%, 100% { transform: none; } 95% { transform: scaleY(.12); } }
@keyframes clap-hiccup { 20% { transform: rotate(-10deg); } 47% { transform: rotate(9deg); } 70% { transform: rotate(-5deg); } }
@keyframes clap-roll {
  28% { transform: translateY(-41px) rotate(100deg); }
  52% { transform: translateY(-20px) rotate(199deg); }
  80% { transform: translateY(1px) rotate(372deg); }
  100% { transform: rotate(360deg); }
}
@keyframes clap-hop { 42% { transform: translateY(-17px) rotate(-8deg); } 78% { transform: rotate(5deg); } }
@keyframes clap-kick { 24% { transform: translateY(-9px); } }
@keyframes clap-spark { from { transform: scale(.74); } to { transform: scale(1.12); } }
@keyframes clap-point { 50% { transform: translate(-12%,-11%) rotate(-24deg); } }
@keyframes clap-wait { 50% { transform: scale(1.065); } }
@keyframes clap-invite {
  0%, 14%, 100% { transform: none; }
  4%, 10% { transform: translateY(-5px); }
  7% { transform: translateY(-1px); }
}
.low-spec .clap-world :is(.clap-breathe, .clap-eye, .clap-star, .clap-tile) { animation: none; }
@media (prefers-reduced-motion: reduce) {
  .clap-world * { animation: none !important; transition: none !important; }
  .clap-world .clap-tumble { transform: rotate(160deg); }
  .clap-world .clap-stomp { transform: translate(5px,-10px) rotate(10deg); }
}
`;export{Ye as default};
