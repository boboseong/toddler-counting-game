import{r as b,aq as ha,j as a,H as da,y as xa}from"./feedbackModel-A3L_912K.js";import{w as ua,C as pa,T as ma,B as ga,cI as ja,dk as K,bT as ka,cL as ya,dm as ba,ao as wa,aq as Ma}from"./main-BxaftqLK.js";import{u as va}from"./useRoundReport-DdrnofG4.js";const T=["morning","day","night"],Qa=["light","action","object","sky","picture","next"],$={morning:"아침",day:"낮",night:"밤"},O={morning:"기지개",day:"놀아요",night:"코 자요"};function Wa(t,e,r){const n=Qa[Math.min(6,Math.max(1,t))-1],l=da(["ball","kite"],r?.toy),s=t<=2?["morning","night"]:T;let c=s;if(n==="next"){const p=r?.mode==="next"&&r.book[0]==="night"?1:2;c=[...T.slice(p),...T.slice(0,p+1)]}const f=xa(s);return n==="picture"&&f.every((p,x)=>p===c[x])&&f.push(f.shift()),{id:r?r.id+1:0,plan:e,mode:n,book:c,first:n==="next"?1:0,cards:f,toy:l}}function qa(t,e,r){return t==="light"?e==="morning"?"해님":"달님":t==="object"?{morning:"시계",day:r==="ball"?"공":"연",night:"이불"}[e]:t==="action"||t==="next"?O[e]:$[e]}function U(t,e){const{mode:r,toy:n}=t,l=n==="ball",s={light:{morning:"아침이야. 누가 뜰까?",night:"낮에 놀고 밤이 됐어. 누가 뜰까?",day:""},action:{morning:"해가 떴어! 뭘 할까?",night:"낮에 놀고 달이 떴어. 뭘 할까?",day:""},object:{morning:"아침이야. 뭘로 깨울까?",day:"해가 높이 떴어. 뭘 갖고 놀까?",night:"하암. 뭘 덮고 잘까?"},sky:{morning:"일어나서 쭉! 하늘은 어때?",day:"밖에서 놀아. 하늘은 어때?",night:"하루를 마치고 쿨쿨. 하늘은 어때?"},picture:{morning:"따르릉! 하루의 첫 그림은?",day:"아침 다음 그림은?",night:"낮 다음 그림은?"},next:{morning:"밤에 푹 잤어. 다음엔?",day:"아침에 일어났어. 다음엔?",night:"낮에 실컷 놀았어. 다음엔?"}},c={light:{morning:"해가 뜨면 일어나. 해님을 콕!",night:"별이 반짝! 달님을 콕!",day:""},action:{morning:"아침이야. 기지개를 켜 봐!",night:"밤이야. 코 자자!",day:""},object:{morning:"아침이야. 시계를 울려 줘!",day:l?"낮이야. 공을 톡!":"낮이야. 연을 띄워 줘!",night:"밤이야. 이불을 덮어 줘!"},sky:{morning:"해가 막 뜨는 아침을 콕!",day:"해가 높이 뜬 낮을 콕!",night:"달이 뜬 밤을 콕!"},picture:{morning:"아침에 일어나는 그림을 콕!",day:"낮에 노는 그림을 콕!",night:"밤에 자는 그림을 콕!"},next:{morning:"밤 다음은 아침! 기지개를 켜 봐!",day:"아침 다음은 낮! 놀아 보자!",night:"낮 다음은 밤! 코 자자!"}},f=r==="picture"||r==="next",p=r==="light"||r==="sky"?{morning:"해가 막 떴어. 아침이야!",day:"해가 높이 떴어. 낮이야!",night:"달이 떴어. 밤이야!"}:{morning:r==="next"?"밤이 지나 또 아침이야!":"아침에 쭉, 기지개!",day:(f?"아침 지나 낮! ":"낮에 ")+(l?"공이 통통!":"연이 훨훨!"),night:f?"낮 지나 밤! 쿨쿨.":"밤에는 쿨쿨."};return{ask:s[r][e],hint:c[r][e],result:p[e]}}function Sa({level:t,plan:e,onResult:r,onWin:n,onHome:l,stars:s,voiceOn:c,tapGap:f}){const p=va(r),{after:x,clearAll:v}=ua(),w=b.useRef({level:t,plan:e,onWin:n,voiceOn:c});w.current={level:t,plan:e,onWin:n,voiceOn:c};const[h,B]=b.useState(null),j=b.useRef(null),[d,sa]=b.useState(0),[Z,A]=b.useState("ask"),[L,C]=b.useState(!1),[na,Y]=b.useState(null),Q=b.useRef({answered:!1,missed:!1});function P(){const{level:i,plan:o}=w.current,u=Wa(i,o(),j.current);j.current=u,p.start(u.plan.guided),B(u),D(u,u.first)}function D(i,o){Q.current={answered:!1,missed:!1},C(i.plan.guided),Y(null),sa(o),A("ask")}b.useLayoutEffect(()=>{j.current||P()},[]);function W(i,o=!0){w.current.voiceOn&&ga(i,{interrupt:o,pitch:1.2})}if(b.useEffect(()=>{if(!h||Z!=="ask")return;const i=U(h,h.book[d]),o=h.plan.guided,u=o?i.hint:i.ask,g=h.plan.challenge&&d===h.first?750:180;x(g,()=>W(u,!1)),x(7400,()=>W(u)),x(ha,()=>{o||p.idle(),C(!0),W(i.hint)})},[h,d,Z,p,x]),!h)return null;const{book:z,mode:k,cards:ia,toy:q}=h,M=z[d],H=U(h,M),y=Z==="ask",I=Z==="win",oa=y?L?H.hint:H.ask:H.result,_=k==="light"||k==="action",N=_?T:z,E=_?N.indexOf(M):d,la=E+(y?0:1),R=y&&d>0&&(k==="picture"||k==="next"),G=R?z[d-1]:M,X=y&&(k==="sky"||k==="picture"&&d===0);function fa(){Q.current.answered=!0,v(),l()}function ca(i){if(!h||!y||Q.current.answered)return;if(i!==M){if(h.plan.guided||Q.current.missed)return;Q.current.missed=!0,v(),p.miss(),C(!0),Y(i),i==="night"?ja():i==="day"?K():ka(),W(H.hint),x(1100,()=>Y(null)),x(8500,()=>W(H.hint));return}Q.current.answered=!0,v(),C(!1),Y(null);const o=d===z.length-1;A(o?"win":"show"),M==="morning"?ya():M==="night"?ba():q==="kite"?wa():K(2),W(H.result);const u=performance.now()+2600,g=()=>{w.current.voiceOn&&Ma()&&performance.now()<u?x(90,g):o?(p.win(),w.current.onWin(),x(1850,P)):D(h,d+1)};x(Math.max(f,o?1650:1250),g)}return a.jsxs(pa,{scene:"wake",buddy:!1,challenge:h.plan.challenge,children:[a.jsx("style",{children:za}),a.jsx("div",{className:"haru-air","data-time":G,"data-muted":X||void 0}),a.jsx(ma,{onHome:fa,stars:s,title:"해님 달님 하루",emoji:"☀️",shortTitle:!1}),a.jsxs("div",{className:"haru","data-phase":Z,"data-round":h.id,"data-step":d,"data-mode":k,"data-guided":h.plan.guided||void 0,"data-hint":L||void 0,"data-target":y?M:void 0,children:[a.jsx("div",{className:"haru-call",role:"status",children:oa}),a.jsx(Ya,{time:G,toy:q,mode:k,ready:y&&!R,hiddenSky:X,oops:na}),a.jsx("div",{className:"haru-path","aria-label":"여우의 하루",children:N.map((i,o)=>{const u=o<la,g=o===E&&y,J=g&&L;return a.jsxs("div",{className:"haru-slot","data-done":u||void 0,"data-here":g||void 0,role:"img","aria-label":u?`${$[i]}에 ${O[i]}`:J?`이제 ${$[i]}`:g?"지금 고를 그림":"빈자리",children:[u||J?a.jsx(V,{time:i,kind:"picture",toy:q}):g?"?":null,o<N.length-1&&a.jsx("svg",{className:"haru-arrow","data-next":R&&o===E-1||void 0,viewBox:"0 0 20 26","aria-hidden":!0,children:a.jsx("path",{d:"M5 5l9 8-9 8",fill:"none",stroke:"currentColor",strokeWidth:"6",strokeLinecap:"round",strokeLinejoin:"round"})})]},o)})}),a.jsx("div",{className:"haru-cards","data-won":I||void 0,children:I?N.map((i,o)=>a.jsxs("div",{className:"haru-card haru-page",style:{animationDelay:`${o*270}ms`},children:[a.jsx(V,{time:i,kind:"picture",toy:q}),a.jsx("span",{children:i==="morning"&&N[o-1]==="night"?"또 아침":$[i]})]},o)):ia.map(i=>{const o=i===M,u=L&&o,g=qa(k,i,q);return a.jsxs("button",{className:"haru-card",type:"button",disabled:!y,"data-move":y?o?"right":"wrong":void 0,"data-picked":!y&&o||void 0,"data-lit":u||void 0,"data-dim":L&&!o||void 0,"aria-label":k==="picture"?`${g}에 ${O[i]}`:g,onClick:()=>ca(i),children:[a.jsx(V,{time:i,kind:k,toy:q}),a.jsx("span",{children:g}),u&&a.jsx(La,{})]},i)})})]})]})}function m({x:t,y:e,s:r=1,color:n="#fff5a2"}){return a.jsx("path",{transform:`translate(${t} ${e}) scale(${r})`,d:"M0-10Q1-1 8 0Q1 1 0 10Q-1 1-8 0Q-1-1 0-10",fill:n})}function F({night:t}){const e="M12-32C-3-18 4 9 31 9C24 36-9 43-27 20C-47-6-24-44 12-32Z";return t?a.jsxs("g",{children:[a.jsx("path",{d:e,fill:"#ffcd69",stroke:"#fff3ba",strokeWidth:"2.5"}),a.jsx("path",{d:"M12-32C-3-18 4 9 31 9C17 28-5 34-23 15C-41-7-19-41 12-32Z",fill:"#fff4ab"}),a.jsx("path",{d:"M-23-3q4 7 9 0m7 10q2 5 7 3",fill:"none",stroke:"#794548",strokeWidth:"3"}),a.jsx("ellipse",{cx:"-21",cy:"7",rx:"5",ry:"3.3",fill:"#ff9e81",transform:"rotate(24 -21 7)"}),a.jsx(m,{x:24,y:-16,s:1.4}),a.jsx(m,{x:36,y:-29,s:.66,color:"#fff"})]}):a.jsxs("g",{children:[a.jsx("g",{stroke:"#ffb125",strokeWidth:"7.5",children:Array.from({length:10},(r,n)=>a.jsx("path",{d:"M0-38v-5",transform:`rotate(${n*36})`},n))}),a.jsx("circle",{r:"31.5",fill:"#ffb02a"}),a.jsx("circle",{cy:"-2",r:"29",fill:"#ffdf48"}),a.jsx("path",{d:"M-21-12q7-11 21-11",fill:"none",stroke:"#fff283",strokeWidth:"5.5"}),[-1,1].map(r=>a.jsxs("g",{children:[a.jsx("ellipse",{cx:r*16,cy:"7",rx:"6.5",ry:"4",fill:"#ff8d64"}),a.jsx("ellipse",{cx:r*10,cy:"-2",rx:"2.8",ry:"4.6",fill:"#713846"})]},r)),a.jsx("path",{d:"M-5 6q5 8 10 0",fill:"none",stroke:"#713846",strokeWidth:"3"})]})}function aa(){return a.jsxs("g",{stroke:"#9c4050",strokeWidth:"6",children:[a.jsx("path",{d:"M-13 17l-6 10M13 17l6 10M0-20v-8M-22-21l44 42M22-21l-44 42"}),a.jsx("path",{d:"M-29-17q-4-16 15-15m28 0q19-1 15 15",stroke:"#f6565c",strokeWidth:"9",fill:"none"}),a.jsx("circle",{r:"23",fill:"#fff5d4",stroke:"#fd6052"}),a.jsx("path",{d:"M0-14V0l10 5",stroke:"#654361",strokeWidth:"4",fill:"none"}),a.jsx("circle",{r:"3.3",fill:"#ff9861",stroke:"none"})]})}function S({toy:t}){return t==="kite"?a.jsxs("g",{children:[a.jsx("path",{d:"M-2 22q1 10 12 10t13 8",fill:"none",stroke:"#bc5248",strokeWidth:"2"}),a.jsx("path",{d:"M-6 34L10 23l2 12-17-11Zm20 4 15-7-2 12-12-15Z",fill:"#ff7d50"}),a.jsx("path",{d:"M0-35 31-11 0 26-31-11Z",fill:"#e95265",stroke:"#b33d50",strokeWidth:"2"}),a.jsx("path",{d:"M0-35v61l-31-37Z",fill:"#ffcf43"}),a.jsx("path",{d:"M0-35v24h-31Z",fill:"#ff7b3b"}),a.jsx("path",{d:"M0-11h31L0 26Z",fill:"#14bfa9"}),a.jsx("path",{d:"M0-34v59M-30-11h60",stroke:"#fff0d0",strokeWidth:"2.8"})]}):a.jsxs("g",{children:[a.jsx("circle",{r:"30",fill:"#fff3d8"}),a.jsx("path",{d:"M-9-13Q2-26 20-22Q2-38-19-23ZM-9-13Q-30-5-23 19Q-4 41 20 22Q-5 25-9-13",fill:"#ff6862"}),a.jsx("path",{d:"M-9-13Q18-4 9 29Q29 23 30 3Q19-16-9-13",fill:"#26bad1"}),a.jsx("path",{d:"M-9-13Q-13 12 9 29Q1 33-9 29Q-23 11-9-13",fill:"#ffc438"}),a.jsx("ellipse",{cx:"-9",cy:"-13",rx:"8",ry:"6.5",fill:"#ffdb60"}),a.jsx("path",{d:"M-25-16a30 30 0 0 0 53 27C7 34-19 17-25-16",fill:"#732e5a",opacity:".13"}),a.jsx("circle",{r:"29.7",fill:"none",stroke:"#753044",strokeOpacity:".17",strokeWidth:"2"}),a.jsx("path",{d:"M-22-12q4-8 15-10",fill:"none",stroke:"#fff",strokeWidth:"4",opacity:".8"})]})}function Ha({toy:t}){const e=t==="ball";return a.jsxs("g",{transform:"rotate(-9)",children:[a.jsx("rect",{x:"-37",y:"-22",width:"74",height:"51",rx:"12",fill:e?"#5e58b7":"#148e93"}),a.jsx("rect",{x:"-37",y:"-29",width:"74",height:"50",rx:"12",fill:e?"#8988ed":"#4acbb1"}),a.jsx("path",{d:"M-27-19h53",stroke:e?"#d3ccff":"#b2f7dc",strokeWidth:"14"}),a.jsx("path",{d:"M-26 18h52",fill:"none",stroke:"#fff",strokeDasharray:"2 5",strokeWidth:"2"}),a.jsx(m,{x:-17,y:3}),a.jsx(m,{x:5,y:0,s:.68,color:"#fff"}),a.jsx(m,{x:22,y:8,s:.65})]})}function Za({time:t,toy:e}){return t==="morning"?a.jsx(aa,{}):t==="day"?a.jsx(S,{toy:e}):a.jsx(Ha,{toy:e})}function ta({pose:t,surprised:e=!1}){const r=t==="asleep",n=t==="stretch",l=n||t==="play";return a.jsxs("g",{className:`haru-fox haru-${t}`,children:[a.jsxs("g",{className:"haru-tail",children:[a.jsx("path",{d:"M22 72C48 33 76 69 87 12C121 58 78 106 22 82",fill:"#e65e35",stroke:"#b04b35",strokeWidth:"3"}),a.jsx("path",{d:"M67 43Q82 40 87 13Q103 34 96 55L83 48L84 56Z",fill:"#fff1d0"})]}),a.jsx("ellipse",{cy:"54",rx:"40",ry:"39",fill:"#d95635"}),a.jsx("ellipse",{cy:"57",rx:"35",ry:"35",fill:"#ff8740"}),a.jsx("ellipse",{cy:"60",rx:"24",ry:"26",fill:"#fff2d6"}),[-1,1].map(s=>a.jsxs("g",{transform:`scale(${s} 1)`,children:[a.jsx("ellipse",{cx:"25",cy:"83",rx:"17",ry:"11.5",fill:"#773b42",transform:"rotate(-14 25 83)"}),a.jsx("g",{className:"haru-paw",children:n||t==="play"&&s===1?a.jsxs(a.Fragment,{children:[a.jsx("path",{d:"M26 48Q57 48 67 10",fill:"none",stroke:"#ee6e31",strokeWidth:"23"}),a.jsx("ellipse",{cx:"67",cy:"10",rx:"12",ry:"14",fill:"#814144"}),a.jsx("ellipse",{cx:"67",cy:"11",rx:"6",ry:"5",fill:"#ffae94"})]}):a.jsxs(a.Fragment,{children:[a.jsx("ellipse",{cx:"34",cy:"50",rx:"12",ry:"20",fill:"#eb6c31",transform:"rotate(22 34 50)"}),a.jsx("circle",{cx:"29",cy:"62",r:"11",fill:"#814144"})]})})]},s)),a.jsx("path",{d:"M-32 31Q0 43 32 31L24 44Q0 55-24 44Z",fill:"#1b9a92"}),a.jsx("circle",{cy:"46",r:"6.5",fill:"#ffcf47",stroke:"#cb6939",strokeWidth:"2"}),a.jsxs("g",{className:"haru-head",transform:r?"rotate(-10)":void 0,children:[[-1,1].map(s=>a.jsxs("g",{transform:`scale(${s} 1)`,children:[a.jsx("path",{d:"M16-30Q49-83 57-66Q67-29 49-7Z",fill:"#f97532",stroke:"#b24c32",strokeWidth:"3"}),a.jsx("path",{d:"M30-31Q50-64 51-52Q54-37 45-23Z",fill:"#9f4341"}),a.jsx("path",{d:"M35-30L48-45L45-30Z",fill:"#ffac96"})]},s)),a.jsx("path",{d:"M-56-10C-56-59 56-59 56-10L65 3L56 6L61 13C49 48-49 48-61 13L-56 6L-65 3Z",fill:"#ff8538",stroke:"#b04b35",strokeWidth:"3"}),a.jsx("path",{d:"M-57 11Q-42-11-13 10Q0 0 13 10Q42-11 57 11C45 45-45 45-57 11",fill:"#fff1d4"}),a.jsx("path",{d:"M-12-38Q0-41 13-38L5-27L1-32L-4-25Z",fill:"#ffbc62"}),[-1,1].map(s=>a.jsx("ellipse",{cx:s*39,cy:"13",rx:"10",ry:"6",fill:"#ff9781"},s)),a.jsxs("g",{stroke:"#4b2838",strokeWidth:"4.5",fill:"none",children:[e||t==="wait"?a.jsx("g",{className:"haru-eyes",stroke:"none",children:[-1,1].map(s=>a.jsxs("g",{children:[a.jsx("ellipse",{cx:s*24,cy:"-2",rx:"6",ry:e?10:8,fill:"#462339"}),a.jsx("circle",{cx:s*24-1.6,cy:"-5",r:"2.4",fill:"#fff"})]},s))}):l?a.jsx("path",{d:"M-33 0q8-15 16 0M17 0q8-15 16 0"}):a.jsx("path",{d:"M-34-3q8 11 17 0M17-3q8 11 17 0"}),e||t==="yawn"?a.jsx("ellipse",{cy:"19",rx:"5.5",ry:"7",fill:"#95354a",strokeWidth:"2.5"}):l?a.jsx("path",{d:"M-11 14Q0 19 11 14C10 32-10 32-11 14",fill:"#ec6266",strokeWidth:"2.8"}):a.jsx("path",{d:"M-10 14q5 6 10 0q5 6 10 0",strokeWidth:"3"})]}),a.jsx("path",{d:"M-7 7C-7 2 7 2 7 7Q0 18-7 7",fill:"#4b2838"})]})]})}function ea({toy:t}){const e=t==="ball";return a.jsxs("g",{children:[a.jsx("path",{d:"M-98 9Q0-8 98 9L111 64Q113 80 92 80H-92Q-113 80-111 64Z",fill:e?"#5754b5":"#168387"}),a.jsx("path",{d:"M-99 6Q0-13 99 6L109 61Q104 73 89 73H-89Q-104 73-109 61Z",fill:e?"#8884ee":"#40c6ad"}),a.jsx("path",{d:"M-99 11Q0-5 99 11",stroke:e?"#d7ccff":"#b6f6df",strokeWidth:"24",fill:"none"}),a.jsx("path",{d:"M-98 15Q0 0 98 15M-98 59Q0 70 98 59",stroke:"#fff9e5",strokeWidth:"2.2",strokeDasharray:"4 7",fill:"none"}),[-2,-1,0,1,2].map(r=>a.jsx(m,{x:r*39,y:r%2?48:34,s:r%2?.85:1.3,color:r%2?"#fff":"#ffe16d"},r))]})}const ra={morning:"stretch",day:"play",night:"asleep"};function V({time:t,kind:e,toy:r}){const n=t==="night",l=t==="morning",s=e==="picture",c=s||e==="sky",f=l?60:n?41:32;return a.jsxs("svg",{className:"haru-picture",viewBox:"0 0 112 100",strokeLinecap:"round",strokeLinejoin:"round","aria-hidden":!0,children:[e==="light"&&a.jsxs("g",{transform:"translate(56 50)",children:[a.jsx("rect",{x:"-54",y:"-47",width:"108",height:"94",rx:"26",fill:"#625eaa"}),a.jsx(F,{night:n})]}),c&&a.jsxs(a.Fragment,{children:[a.jsx("rect",{x:"2",y:"3",width:"108",height:"94",rx:"26",fill:n?"#4b4895":l?"#ffbd88":"#80dbfa"}),n?a.jsxs(a.Fragment,{children:[a.jsx(m,{x:17,y:24,s:.6}),a.jsx(m,{x:89,y:54,s:.85}),a.jsx(m,{x:32,y:73,s:.56})]}):a.jsx("path",{d:"M9 50q0-6 7-6q6-13 15-1q8-1 8 7Zm62-22q1-8 10-7q8-16 16 1q6 0 6 6Z",fill:"#fff",opacity:".74"}),a.jsx("g",{transform:s?`translate(29 ${l?60:29}) scale(.49)`:`translate(56 ${f}) scale(${l?.94:n?.93:.65})`,children:a.jsx(F,{night:n})}),a.jsx("path",{d:"M2 71Q24 54 66 68T110 71Q110 97 84 97H28Q2 97 2 71",fill:n?"#7065b9":l?"#eb7b54":"#72ca7a"}),a.jsx("path",{d:"M6 86Q52 68 109 74Q106 97 84 97H28Q13 97 6 86",fill:n?"#302e70":l?"#ac655f":"#279f78"})]}),e==="object"&&a.jsx("g",{transform:"translate(56 53) scale(1.28)",children:a.jsx(Za,{time:t,toy:r})}),(s||e==="action"||e==="next")&&a.jsxs("g",{transform:s?"translate(71 57) scale(.4)":t==="day"?"translate(43 46) scale(.51)":"translate(56 46) scale(.54)",children:[a.jsx(ta,{pose:ra[t]}),n&&a.jsx("g",{transform:"translate(0 29) scale(.89 .8)",children:a.jsx(ea,{toy:r})}),t==="day"&&a.jsx("g",{transform:s?"translate(54 -60) scale(.83)":"translate(91 -29) scale(1.1)",children:a.jsx(S,{toy:r})}),l&&a.jsx("path",{d:"M-84-36l-11-7m19-7-5-11m165 25 11-7m-19-7 5-11",stroke:"#ffaf25",strokeWidth:"7"}),n&&a.jsx("path",{d:"M59-59h19L59-40h19M79-79h15L79-64h15",fill:"none",stroke:s?"#fff":"#6355ac",strokeWidth:"6"})]})]})}function La(){return a.jsxs("svg",{className:"haru-finger",viewBox:"0 0 64 72",fill:"#fff5d5",stroke:"#633953",strokeWidth:"3.5",strokeLinecap:"round",strokeLinejoin:"round","aria-hidden":!0,children:[a.jsx("path",{d:"M15 14 9 9M23 9V3M32 12l6-5",stroke:"#ee8219"}),a.jsx("path",{d:"M19 41V21a6 6 0 0 1 12 0v11q3-7 10-2q6-4 10 3q8-1 8 7Q60 66 40 67Q22 68 9 45Q2 33 13 34Z"}),a.jsx("path",{d:"M31 32v5m10-7v8m10-5v7",fill:"none"})]})}function Na({time:t}){const e=t==="night",r=t==="day",n=e?"#545298":r?"#9dd878":"#ffa677",l=e?"#343775":r?"#53bc89":"#dd8064";return a.jsxs(a.Fragment,{children:[e?a.jsxs("g",{className:"haru-stars",children:[[[15,93],[63,39],[89,115],[140,62],[186,21],[222,118],[325,109],[349,25],[-55,34],[440,112]].map(([s,c],f)=>a.jsx(m,{x:s,y:c,s:f%3?.66:1,color:f%2?"#ffdf8c":"#fffbff"},s)),a.jsx("path",{d:"M28 19h.1M80 75h.1M158 25h.1M315 76h.1M259 14h.1M115 98h.1M216 60h.1M299 124h.1",stroke:"#fff",strokeWidth:"4"})]}):a.jsxs("g",{className:"haru-clouds",fill:"#fffdf4",opacity:".78",children:[a.jsx("path",{d:"M20 55q-8 0-8-7q1-10 12-9q12-28 28-5q14-7 19 7q15-1 15 14Z",transform:r?"translate(13 16)":"translate(157 -9) scale(.7)"}),a.jsx("path",{d:"M263 88q0-14 15-12q13-28 29-9q23-39 43 2q18-1 21 19Z"}),a.jsx("path",{d:"M-144 122q0-12 16-11q4-26 26-18q10-27 31-24q31 1 34 32q20-5 26 21Z"})]}),a.jsx("path",{d:"M-1500 144H-120Q-30 144 50 178Q118 203 199 151Q312 88 475 170H1800V325H-1500Z",fill:n}),a.jsx("path",{d:"M-1500 192H-55Q17 103 133 173T351 170Q413 140 535 179H1800V335H-1500Z",fill:l}),[-50,57,304,392].map((s,c)=>a.jsxs("g",{transform:`translate(${s} ${177+c%2*12}) scale(${r?1:.53})`,children:[a.jsx("path",{d:"M-26-38C-32-63-11-104 7-98C21-93 42-34 21-27Q-6-13-26-38",fill:e?"#343061":r?c%2?"#1f9f81":"#48b26f":"#b65b61"}),a.jsx("path",{d:"M0-69V1M-15-55 0-42 13-54",fill:"none",stroke:e?"#282450":"#955750",strokeWidth:"6"}),r&&a.jsx("path",{d:"M-11-75h1M14-62h1M-15-41h1",stroke:"#b4e77e",strokeWidth:"7"})]},s)),r?a.jsxs(a.Fragment,{children:[a.jsx("path",{d:"M-1500 198H-20Q77 178 189 194Q295 204 406 179H1800V1300H-1500Z",fill:"#a4dd76"}),a.jsx("path",{d:"M-1500 242H-188Q235 290 357 213H1800V1300H-1500Z",fill:"#87cf75"}),[[42,222],[67,275],[284,230],[323,260],[86,204],[19,289],[390,231],[-20,250]].map(([s,c],f)=>a.jsxs("g",{transform:`translate(${s} ${c}) scale(${f%3?.7:1})`,children:[a.jsx("path",{d:"M0 0v11l7-6M0 11l-7-5",stroke:"#469f66",strokeWidth:"4",fill:"none"}),a.jsx("path",{d:"M-5 0H5M0-5V5",stroke:f%2?"#fff9d8":"#ffbea3",strokeWidth:"9"}),a.jsx("circle",{r:"4.3",fill:"#ffab1e"})]},s))]}):a.jsxs(a.Fragment,{children:[a.jsx("path",{d:"M-1500 187H1800V1300H-1500Z",fill:e?"#67538d":"#ffcda2"}),a.jsx("path",{d:"M-1500 195H1800",stroke:e?"#443b78":"#eb9774",strokeWidth:"13"}),a.jsx("path",{d:"M-1500 186H1800",stroke:e?"#b296c5":"#fff0c9",strokeWidth:"12"}),a.jsx("path",{d:"M-1500 256H1800V1300H-1500Z",fill:e?"#514479":"#ffb88f"}),a.jsx("path",{d:"M-104 5H464",stroke:e?"#7c619c":"#c16e53",strokeWidth:"7"}),a.jsx("path",{d:"M-104 5H-103M463 5H464",stroke:"#ffca65",strokeWidth:"15"}),[0,1].map(s=>a.jsxs("g",{transform:s?"translate(360 0) scale(-1 1)":void 0,children:[a.jsx("path",{d:"M-100 3H18Q19 88-4 115L17 205Q8 219-5 209Q-18 223-38 210H-100Z",fill:e?"#826ab2":"#fc8878"}),a.jsx("path",{d:"M-2 9Q-1 64-19 111M-16 125 1 198",fill:"none",stroke:e?"#6c549d":"#ea7067",strokeWidth:"9"}),a.jsx("path",{d:"M-47 115H-1",stroke:"#ffcd69",strokeWidth:"12"})]},s))]})]})}function $a({night:t}){const e=t?"#aa646e":"#e58451";return a.jsxs("g",{children:[a.jsx("rect",{x:"74",y:"255",width:"24",height:"40",rx:"8",fill:"#a55448"}),a.jsx("rect",{x:"262",y:"255",width:"24",height:"40",rx:"8",fill:"#a55448"}),a.jsx("rect",{x:"67",y:"142",width:"226",height:"109",rx:"39",fill:e,stroke:"#9a4e4c",strokeWidth:"4"}),a.jsx("rect",{x:"74",y:"149",width:"212",height:"96",rx:"32",fill:t?"#e49180":"#ffbf7d"}),a.jsx("rect",{x:"64",y:"213",width:"232",height:"64",rx:"25",fill:"#fff5cf",stroke:e,strokeWidth:"4"}),a.jsx("path",{d:"M86 221Q73 196 90 172Q124 166 161 174Q224 165 266 171Q288 185 274 226Z",fill:t?"#d7cffa":"#fff9e8"}),a.jsx("rect",{x:"59",y:"260",width:"242",height:"22",rx:"11",fill:e,stroke:"#984641",strokeWidth:"4"}),[62,298].map(r=>a.jsxs("g",{children:[a.jsx("rect",{x:r-8,y:"195",width:"16",height:"83",rx:"8",fill:e,stroke:"#9a4e4c",strokeWidth:"3"}),a.jsx("circle",{cx:r,cy:"197",r:"13",fill:"#fcba62",stroke:"#ae5a41",strokeWidth:"3"}),a.jsx("circle",{cx:r-3,cy:"193",r:"4",fill:"#ffe692"})]},r))]})}function Ca({toy:t}){return t==="ball"?a.jsxs(a.Fragment,{children:[a.jsx("ellipse",{cx:"277",cy:"275",rx:"29",ry:"6",fill:"#477452",opacity:".3"}),a.jsx("g",{transform:"translate(270 125)",children:a.jsx("g",{className:"haru-bounce",children:a.jsx(S,{toy:t})})})]}):a.jsxs("g",{children:[a.jsx("path",{d:"M213 188Q276 166 290 79",stroke:"#fffdf6",strokeWidth:"2.8",fill:"none"}),a.jsx("g",{transform:"translate(291 67) rotate(24)",children:a.jsx("g",{className:"haru-fly",children:a.jsx(S,{toy:t})})})]})}function Ya({time:t,toy:e,mode:r,ready:n,hiddenSky:l,oops:s}){const c=t==="night",f=t==="day",p=n&&r==="object",x=n&&r==="picture",v=r==="next"&&t==="morning",w=x?"wait":n&&!l?f?"wait":c?"yawn":"asleep":ra[t],h=w==="asleep",B=x?"시계가 울려 눈을 뜬":{asleep:"잠든",stretch:"기지개를 켜는",yawn:"하품하는",wait:"놀고 싶은",play:"신나게 노는"}[w],j=f?148:180,d=f?178:h?186:165;return a.jsx("div",{className:"haru-stage",children:a.jsxs("svg",{className:"haru-world",viewBox:"0 0 360 310",strokeLinecap:"round",strokeLinejoin:"round",role:"img","aria-label":`${l?"":$[t]+", "}${B} 여우`,children:[l?a.jsx("path",{d:"M-1500 220Q180 192 1800 220V1300H-1500Z",fill:"#eab29d"}):a.jsx(Na,{time:t}),v&&a.jsx("g",{transform:"translate(281 62) scale(1.17)",children:a.jsx("g",{className:"haru-moonset",children:a.jsx(F,{night:!0})})}),l||n&&r==="light"?a.jsxs("g",{transform:"translate(77 56)",children:[a.jsx("path",{d:"M-39 28C-70 28-68-13-39-12Q-25-44 2-25Q29-41 39-11C68-10 67 28 39 28Z",fill:"#fffdf4",stroke:"#eddcde",strokeWidth:"3"}),!x&&a.jsx("path",{d:"M-10-9C-10-25 17-21 10-6Q8-3 0 1V5M0 16v.5",fill:"none",stroke:"#805582",strokeWidth:"7"})]}):a.jsx("g",{transform:f?"translate(179 49) scale(.91)":c?"translate(281 62) scale(1.17)":"translate(79 89) scale(1.08)",children:a.jsxs("g",{className:v?"haru-dawn":n?void 0:"haru-rise",children:[a.jsx("circle",{r:"55",fill:c?"#cbcaff":"#fffbdc",opacity:".18"}),a.jsx("circle",{r:"45",fill:"#fff7d5",opacity:".25"}),a.jsx(F,{night:c})]},`${t}-${n}`)}),a.jsx("ellipse",{cx:j,cy:f?273:292,rx:f?85:142,ry:"12",fill:"#4c2844",opacity:".15"}),!f&&a.jsx($a,{night:c&&!l}),a.jsx("g",{transform:`translate(${j} ${d})`,children:a.jsx("g",{className:n?void 0:h?"haru-snuggle":"haru-cheer",children:a.jsx(ta,{pose:w,surprised:!!s})},`${t}-${n}`)}),!p&&(f?a.jsx(Ca,{toy:e}):a.jsx("g",{transform:h?"translate(180 217) scale(1 .8)":"translate(180 246) scale(1 .45)",children:a.jsx("g",{className:c&&!n?"haru-tuck":void 0,children:a.jsx(ea,{toy:e})})})),t==="morning"&&!p&&a.jsxs("g",{transform:"translate(311 236) scale(.95)",children:[a.jsx("rect",{x:"-32",y:"22",width:"72",height:"21",rx:"8",fill:"#dd7750"}),a.jsx("path",{d:"M-29 23H36",stroke:"#ffe399",strokeWidth:"9"}),a.jsxs("g",{className:!n||x?"haru-ring":void 0,children:[a.jsx(aa,{}),(!n||x)&&a.jsx("path",{d:"M-30-31l-8-8M30-31l8-8M32-16l10-3",stroke:"#ffef87",strokeWidth:"5"})]})]}),!s&&h&&a.jsx("g",{className:"haru-snooze",stroke:c&&!l?"#fff3ae":"#864363",strokeWidth:"4.5",fill:"none",children:a.jsx("path",{d:"M240 142h13l-13 12h13M255 116h19l-19 17h19"})}),!n&&!h&&a.jsxs("g",{className:"haru-sparks",children:[a.jsx(m,{x:j-88,y:d-41,s:1.5}),a.jsx(m,{x:j+75,y:d-62,s:1.2,color:"#fff"}),a.jsx(m,{x:j-70,y:d-74,color:"#fff"}),a.jsx(m,{x:j+95,y:d-23,s:.82})]},t),s&&a.jsx("g",{transform:`translate(${j} ${d-68}) scale(.84)`,children:a.jsxs("g",{className:"haru-oops",children:[a.jsx("path",{d:"M-44-5l-9-5M44-5l9-5M-38 7h-11M38 7h11",stroke:"#fff",strokeWidth:"6"}),a.jsx("rect",{x:"-45",y:"-40",width:"90",height:"80",rx:"18",fill:"#fffbf1",stroke:"#eaa972",strokeWidth:"3"}),a.jsx("svg",{x:"-42",y:"-37",width:"84",height:"74",children:a.jsx(V,{time:s,kind:r,toy:e})})]})})]})})}const za=`
.haru-air {
  position: absolute; inset: 0; pointer-events: none;
  background-color: #ffa785;
  background-image: linear-gradient(transparent 5%, #ffeab1 52%, #fff2ca);
  transition: background-color .55s;
}
.haru-air::before, .haru-air::after {
  content: ""; position: absolute; inset: 0; opacity: 0; transition: opacity .55s;
}
.haru-air::before { background: linear-gradient(#5bc4fa, #c1f2ff 47%, #fffbdf); }
.haru-air::after { background: linear-gradient(#28265c, #514d99 40%, #c197bf); }
.haru-air[data-time="day"]::before, .haru-air[data-time="night"]::after { opacity: 1; }
.haru-air[data-muted] { background: linear-gradient(#b7bce5, #f5decd 54%); }
.haru-air[data-muted]::before, .haru-air[data-muted]::after { opacity: 0; transition: none; }

.haru {
  --page: min(18vw, 8.8vh, 92px);
  --space: min(5vw, 2.8vh, 28px);
  --choice: min(40vw, 22vh, 202px);
  --gutter: clamp(10px, 3.3vw, 22px);
  position: relative; isolation: isolate; flex: 1 1 0; min-height: 0;
  display: grid; grid-template-columns: minmax(0, 1fr);
  grid-template-areas: "call" "world" "path" "choices";
  grid-template-rows: auto minmax(0, 1fr) var(--page) var(--choice);
  row-gap: clamp(8px, 1.65vh, 20px);
  width: min(100%, 1250px); margin: 0 auto;
  padding: clamp(8px, 1.7vh, 20px) 0 max(19px, env(safe-area-inset-bottom));
  color: #59334c;
}
.haru-call {
  grid-area: call; z-index: 1; justify-self: center; align-self: center; position: relative;
  max-width: calc(100% - 22px); padding: .4em .88em;
  background: #fffdf4; box-shadow: 0 .16em 0 #6933492b; border-radius: 1em;
  font-size: clamp(17px, min(5.65vw, 3.55vh), 32px); line-height: 1.23;
  word-break: keep-all; text-align: center; text-wrap: balance;
}
.haru-call::after {
  content: ""; position: absolute; top: 98%; left: 46%;
  border: .46em solid transparent; border-top-color: #fffdf4;
}
.haru-stage { grid-area: world; position: relative; z-index: 0; pointer-events: none; }
.haru-world { position: absolute; inset: 0; width: 100%; height: 100%; overflow: visible; }
.haru-path {
  grid-area: path; z-index: 1; display: flex; justify-content: center; gap: var(--space);
  pointer-events: none;
}
.haru-slot {
  position: relative; display: grid; place-items: center;
  width: calc(var(--page) * 1.08); height: 100%; border-radius: 30%;
  background-color: #62396822; border: 2px dashed #fff9dcba; color: #62436b;
  font-size: calc(var(--page) * .67); line-height: 1;
}
.haru-slot[data-here] {
  border: 3px dashed #ac633a; background: #fff8c2; box-shadow: 0 0 0 3px #fffcea;
}
.haru-slot[data-done] {
  background: #fffdf8; border: 2px solid #fff; box-shadow: 0 3px 0 #73475038;
}
.haru-slot[data-done] .haru-picture { animation: haru-stamp .38s ease-out; }
.haru-arrow {
  position: absolute; width: calc(var(--space) * .62); left: calc(100% + var(--space) * .19 + 2px);
  top: 50%; transform: translateY(-50%); color: #fffdf0;
}
.haru-arrow[data-next] {
  color: #ffe960; filter: drop-shadow(0 1px 1px #6c3546);
  animation: haru-follow .9s ease-in-out infinite alternate;
}
.haru-cards {
  grid-area: choices; z-index: 1; display: flex; justify-content: center;
  gap: var(--gutter); padding: 0 var(--gutter); min-height: 0;
}
.haru-card {
  position: relative; display: grid; grid-template-rows: minmax(0, 1fr) auto;
  min-width: 0; flex: 1 1 0; max-width: calc(var(--choice) * 1.13);
  background: linear-gradient(#fff, #fffae7); border: 3px solid white;
  padding: min(1.2vw, .6vh, 7px) 2px min(1vh, 8px);
  border-radius: clamp(17px, min(5.5vw, 3.1vh), 33px);
  box-shadow: 0 6px 0 #e1a774, 0 9px 9px #64304d38;
  transition: transform .12s, opacity .2s; color: inherit;
  font-size: clamp(16px, min(5.4vw, 3.45vh), 30px); line-height: 1.15;
  white-space: nowrap; touch-action: manipulation; text-align: center;
}
.haru-card:not(:disabled):active { transform: translateY(4px) scale(.97); }
.haru-card:focus-visible { outline: 4px solid #5427ad; outline-offset: 3px; }
.haru-card[data-dim] { opacity: .6; }
.haru-card[data-picked] { transform: translateY(-5%); background: #ffec9c; }
.haru-picture { display: block; width: 100%; height: 100%; min-height: 0; pointer-events: none; }
.haru-card[data-lit] {
  border-color: #ffde36; background: #fff8bd;
  box-shadow: 0 0 0 4px #9c481b, 0 0 0 7px #fff, 0 8px 12px #5c233b4d;
}
.haru-card[data-lit] .haru-picture, .haru[data-hint] .haru-slot[data-here] .haru-picture {
  animation: haru-point .78s ease-in-out infinite alternate;
}
.haru-finger {
  position: absolute; bottom: 4%; right: -7%; width: 38%; max-height: 49%;
  transform-origin: 40% 20%; pointer-events: none; animation: haru-tap .95s ease-in-out infinite;
}
.haru-page {
  animation: haru-stamp .48s cubic-bezier(.24,.86,.25,1.27) backwards;
  border-color: #fff9d5; box-shadow: 0 5px 0 #d99769; justify-items: center;
}
.haru-cards[data-won] .haru-page { font-size: clamp(13px, min(4vw, 4vh), 26px); }
@media (min-aspect-ratio: 6/5) {
  .haru {
    --page: min(8.25vw, 15vh, 87px);
    --space: min(2.3vw, 4vh, 25px);
    --choice: min(17.5vw, 34vh, 218px);
    --gutter: clamp(8px, 1.5vw, 19px);
    grid-template-areas: "world ." "world call" "world path" "world choices" "world .";
    grid-template-columns: minmax(0, 52fr) minmax(0, 48fr);
    grid-template-rows: minmax(0, 1fr) auto var(--page) var(--choice) minmax(0, 1fr);
    row-gap: min(2.5vh, 24px); padding: 4px max(6px, env(safe-area-inset-right)) max(14px, env(safe-area-inset-bottom)) max(4px, env(safe-area-inset-left));
  }
  .haru-call { font-size: clamp(15px, min(2.6vw, 5.4vh), 30px); }
  .haru-call::after { top: 37%; left: auto; right: 99%; border-top-color: transparent; border-right-color: #fffdf4; }
  .haru-card { font-size: clamp(15px, min(2.8vw, 5vh), 27px); }
}
@media (max-height: 359px) and (orientation: landscape) {
  .haru { --choice: min(17vw, 32vh); --page: min(8vw, 13vh); row-gap: 1.9vh; }
  .haru-call { padding: .27em .6em; }
}

.haru-clouds { animation: haru-drift 12s ease-in-out infinite alternate; }
.haru-stars { animation: haru-glow 2.7s ease-in-out infinite alternate; }
.haru-world .haru-head, .haru-world .haru-tail, .haru-world .haru-eyes, .haru-world .haru-paw {
  transform-box: fill-box; transform-origin: center;
}
.haru-world .haru-tail { transform-origin: left bottom; animation: haru-wag 1.35s ease-in-out infinite alternate; }
.haru-world .haru-eyes { animation: haru-blink 3.5s infinite; }
.haru-world .haru-asleep .haru-head { animation: haru-breathe 2.8s ease-in-out infinite; }
.haru-world .haru-yawn .haru-head { animation: haru-yawn 2.2s ease-in-out infinite; }
.haru-world .haru-stretch .haru-paw { animation: haru-stretch 1.2s ease-in-out 2; }
.haru-world .haru-play .haru-paw { animation: haru-stretch .84s ease-in-out infinite; }
.haru-rise { animation: haru-rise .8s cubic-bezier(.18,.76,.2,1.16); }
.haru-moonset { opacity: 0; animation: haru-moonset .55s ease-in; }
.haru-dawn { animation: haru-dawn 1.1s ease-out; }
.haru-tuck { animation: haru-tuck .56s ease-out; }
.haru-snooze { animation: haru-snooze 2.4s ease-in-out infinite; }
.haru-cheer { animation: haru-cheer .78s ease-out; }
.haru-snuggle { animation: haru-snuggle .75s ease-in-out; }
.haru-ring { animation: haru-ring .11s linear 7 alternate; }
.haru-bounce { animation: haru-bounce 1.35s ease-in-out infinite; }
.haru-fly { animation: haru-fly 2.6s ease-in-out infinite alternate; }
.haru-sparks { animation: haru-stamp .52s ease-out; transform-origin: center; transform-box: fill-box; }
.haru-oops { animation: haru-oops 1.1s ease-in-out both; }
@keyframes haru-drift { to { transform: translateX(19px); } }
@keyframes haru-glow { to { opacity: .52; } }
@keyframes haru-wag { to { transform: rotate(10deg); } }
@keyframes haru-blink { 0%,90%,96%,100% { transform: scaleY(1); } 93% { transform: scaleY(.06); } }
@keyframes haru-breathe { 0%,100% { transform: rotate(-10deg); } 50% { transform: translateY(-3px) rotate(-8deg); } }
@keyframes haru-yawn { 45% { transform: translateY(5px) rotate(8deg); } }
@keyframes haru-stretch { 50% { transform: translateY(-8px) rotate(14deg); } }
@keyframes haru-rise { from { transform: translateY(34px) rotate(-16deg) scale(.72); opacity: .3; } }
@keyframes haru-moonset { from { opacity: 1; } to { opacity: 0; transform: translateY(58px); } }
@keyframes haru-dawn { 0%,35% { opacity: 0; transform: translateY(55px) scale(.8); } }
@keyframes haru-follow { from { transform: translate(-19%, -50%); } to { transform: translate(19%, -50%); } }
@keyframes haru-tuck { 0% { transform: translateY(34px) scaleY(.5); } 64% { transform: translateY(-7px); } }
@keyframes haru-snooze { 0%,100% { opacity: 0; } 24%,64% { opacity: 1; } 90%,100% { transform: translate(13px,-20px); } }
@keyframes haru-cheer { 0% { transform: translateY(17px) scale(.94); } 45% { transform: translateY(-20px) rotate(-5deg); } 78% { transform: translateY(3px); } }
@keyframes haru-snuggle { from { transform: translateY(-27px) rotate(10deg); } 70% { transform: translateY(4px); } }
@keyframes haru-ring { from { transform: rotate(-10deg); } to { transform: rotate(10deg); } }
@keyframes haru-bounce {
  0%,100% { transform: translate(0,0) rotate(0); animation-timing-function: ease-in; }
  46% { transform: translate(9px,118px) rotate(160deg); }
  50% { transform: translate(9px,124px) scale(1.12,.81) rotate(180deg); animation-timing-function: ease-out; }
  54% { transform: translate(9px,118px) rotate(200deg); animation-timing-function: ease-out; }
  100% { transform: rotate(360deg); }
}
@keyframes haru-fly { from { transform: translate(-8px,9px) rotate(-10deg); } to { transform: translate(12px,-10px) rotate(13deg); } }
@keyframes haru-stamp { from { opacity: 0; transform: translateY(-16%) rotate(-7deg) scale(.7); } }
@keyframes haru-tap { 0%,100% { transform: translate(4px,5px) rotate(-21deg); } 55% { transform: translate(-6px,-9px) rotate(-21deg) scale(.86); } }
@keyframes haru-point { from { transform: scale(.91); } to { transform: scale(1.04); } }
@keyframes haru-oops {
  0% { transform: translateY(-46px) rotate(-18deg) scale(.3); }
  32% { transform: translateY(12px) scale(1.1,.87); }
  56% { transform: translateY(-18px) rotate(17deg); }
  78% { transform: translateY(4px) rotate(-9deg); }
  100% { transform: translate(52px,-16px) rotate(31deg) scale(.2); opacity: 0; }
}
.low-spec .haru :is(.haru-clouds,.haru-stars,.haru-tail,.haru-head,.haru-eyes) { animation: none; }
@media (prefers-reduced-motion: reduce) {
  .haru *, .haru-air, .haru-air::after, .haru-air::before { animation: none !important; transition: none !important; }
}
`;export{Sa as default};
