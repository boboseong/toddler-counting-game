import{r as m,j as e,N as B,H as he,cz as xe,aE as re,q as N,h as pe}from"./feedbackModel-4h_PjDce.js";import{bg as me,bh as ue,ba as we,bb as je,c5 as ke,bd as R,c3 as ye,G as be,dM as ve,eW as Me,ei as $e,e4 as We,cu as Qe,eV as Ne,eX as se,em as Le}from"./main-BTOWrnD2.js";import{u as ze}from"./useBox-CODfli5s.js";function ae(t,r){const s=Math.min(6,Math.max(1,t.level)),o=s===3||s===6,c=s>=4,n=s===5?B([1,2]):1,i=s<=3?s:s===4?B([1,2]):B([2,3]),g=s===4?B([0,1]):s===5?B([0,1,2]):0,d=[];for(let l=0;l<i;l++){let h=[];s===1&&(h=[1,2]),s===2&&(h=[1,2,3]),s===4&&(h=[1]),s===5&&(h=[1,B([2,3])]);const u=he(h).map(f=>({kind:"feed",leaves:f}));c&&u.splice(g,0,{kind:"rest"}),d.push(u)}return{id:(r?.id??-1)+1,level:s,plan:t.plan(),start:n,goal:n+i,trail:o,rest:c,bend:xe(0,2,r?.bend),trays:d}}function ne(t,r){return t.kind==="rest"?0:t.kind==="feed"?t.leaves:t.at-r}function Re(t,r){return t.kind==="rest"?"꽃에서 애벌레 재우기":t.kind==="feed"?`잎 ${N(t.leaves,"장")} 주기`:`${N(t.at-r,"칸")} 앞의 잎 먹기`}function Se(t,r,s){const o=t<r?[[32,80,142,86,31],[148,100,41,87,148],[65,136,85,34,99]]:[[36,6,-35,-5,36],[-32,-4,34,7,-31],[12,-31,10,38,-14]],c=s.goal+ +(s.level===6),n=[{x:0,y:0}];for(const a of o[s.bend].slice(0,c)){const v=a*Math.PI/180,w=n[n.length-1];n.push({x:w.x+100*Math.cos(v),y:w.y-100*Math.sin(v)})}const i=n.map(a=>a.x),g=n.map(a=>a.y),d=Math.min(...i)-82,l=Math.max(...i)+82,h=Math.min(...g)-99,u=Math.max(...g)+82,f=Math.min(t/(l-d),r/(u-h));return{points:n.map(({x:a,y:v})=>({x:t/2+(a-(d+l)/2)*f,y:r/2+(v-(h+u)/2)*f})),scale:f}}function De(t){const r=m.useRef(t);r.current=t;const[s,o]=m.useState(null),c=m.useRef(!1);return m.useLayoutEffect(()=>{c.current||(c.current=!0,o(ae(r.current)))},[]),e.jsxs(me,{scene:"beans",buddy:!1,challenge:s?.plan.challenge,children:[e.jsx("style",{children:Fe}),e.jsx(Ee,{bend:s?.bend??0}),e.jsx(ue,{title:"한 칸 더 애벌레",emoji:"🐛",stars:t.stars,onHome:t.onHome,shortTitle:!1}),s&&e.jsx(Be,{round:s,tapGap:t.tapGap,onResult:t.onResult,onWin:()=>r.current.onWin(),next:()=>o(ae(r.current,s))},s.id)]})}function Be({round:t,tapGap:r,onResult:s,onWin:o,next:c}){const{plan:n,start:i,goal:g,trail:d,rest:l}=t,[h,u]=ze(),{points:f,scale:p}=Se(u.w,u.h,t),[a,v]=m.useState(i),[w,Y]=m.useState("ask"),[W,j]=m.useState(n.guided?"guided":"none"),[k,I]=m.useState(null),[q,U]=m.useState(null),G=m.useRef(n.guided?"guided":"open"),H=m.useRef(!1),L=we(s),{after:b,clearAll:F}=je(),V=ke(),y=a===g,J=w==="done",T=V&&w==="ask",A=T&&W!=="none",P=f[a],O=t.trays[Math.min(a,g-1)-i],_=d?"바로 앞 잎을 톡!":"잎 한 장만 줘!",K=l?`지금 ${N(i,"칸")}이야. ${d?"바로 앞 잎부터!":"한 장에 한 칸씩!"} 꽃에 닿으면 재워 줘!`:d?"바로 앞 잎을 먹고 한 칸씩 자라자!":"잎 한 장 먹으면 한 칸 자라!",S=y?"꽃에 닿았어! 잠든 꽃을 눌러 줘!":d?"바로 앞에 반짝이는 잎을 눌러 줘!":"반짝이는 잎 한 장만 줘!";m.useLayoutEffect(()=>{L.start(n.guided,d?void 0:1)},[L,n.guided,d]),m.useEffect(()=>{if(V)return F},[V,F]),m.useEffect(()=>{if(T){if(n.guided||W==="none"&&(a===i||y)){const x=()=>{if(H.current&&ye()){b(100,x);return}H.current=!1,R(n.guided?S:y?"꽃에 닿았네!":K,{interrupt:!1})};b(a===i?280:80,x)}W==="none"?(b(7200,()=>R(y?"꽃에 닿으면 어떻게 할까?":_)),b(re,()=>{L.idle(),j("idle"),R(S)})):b(re,()=>R(S))}},[T,W,a,i,y,n.guided,S,K,_,L,b]);function ee(){Y("done"),l?Le():se(),R(l?"꽃에서 딱 멈췄네. 잘 자!":"한 칸씩 쑥쑥! 꽃에 닿았어!",{interrupt:l&&!H.current}),b(1050,()=>{L.win(),o(),b(n.challenge?3550:2200,c)})}function ce(x,M){if(!T||G.current==="busy")return;const $=ne(x,a);if($!==(y?0:1)){if(G.current==="guided")return;G.current="guided",F(),H.current=!1,!d&&!y&&$>1&&L.wrong($,1),L.miss(),j("miss");const Q=y?"full":x.kind==="rest"?"yawn":d?"skip":"hiccup";I({kind:Q,amount:$}),b(1050,()=>I(null)),{full:We,yawn:$e,skip:Me,hiccup:ve}[Q](),R(y?S:Q==="yawn"?"꽃까지 가자! 반짝이는 잎을 눌러 줘!":Q==="skip"?S:`${N($,"장")}이네! 한 장만 줘!`);return}if(L.step(),G.current="busy",F(),I(null),x.kind==="rest"){ee();return}const z=(M.querySelector("svg")??M).getBoundingClientRect(),E=h.current.getBoundingClientRect();U({x:z.left+z.width/2-E.left,y:z.top+z.height/2-E.top,size:z.width}),Y("bite"),Qe(),b(240,()=>{U(null),Y("grow"),v(a+1),Ne(a),H.current=l&&a+1===g,R(pe[a])}),b(Math.max(730,r),()=>{a+1===g&&!l?ee():(a+1===g&&se(),G.current=n.guided?"guided":"open",j(n.guided?"guided":"none"),Y("ask"))})}function te(x){const M=ne(x,a),$=M===(y?0:1),z=T&&($||W==="none"||W==="idle"),E=$&&A,Q=x.kind==="path"?f[x.at]:null,fe=w==="bite"&&$;return e.jsxs("button",{type:"button",className:`grow-choice grow-${x.kind}${E?" grow-lit":""}${fe?" grow-eaten":""}`,style:Q?{left:Q.x,top:Q.y,width:87*p,height:87*p}:void 0,disabled:!z,"data-move":z?$?"right":"wrong":void 0,"aria-label":Re(x,a),onClick:ge=>ce(x,ge.currentTarget),children:[e.jsx("svg",{"aria-hidden":!0,viewBox:"0 0 100 100",className:k?.amount===M?"grow-hop":void 0,children:x.kind==="rest"?e.jsx(X,{}):x.kind==="feed"?e.jsx(oe,{count:x.leaves}):e.jsx(D,{})}),E&&e.jsx("span",{className:"grow-finger","aria-hidden":!0,children:e.jsx(be,{emoji:"👆"})})]},Q?`spot-${a+M}`:`tray-${M}`)}const de=J?l?"꽃에서 쿨쿨!":"한 장에 한 칸씩!":A?y?"잠든 꽃을 톡!":_:w==="grow"?"한 칸 더!":y?"꽃에 닿았네!":l?`지금 ${N(a,"칸")}!`:_;return e.jsxs("div",{className:`grow-game${O.length?"":" grow-no-tray"}`,"data-round":t.id,"data-level":t.level,"data-phase":w,"data-count":a,"data-goal":g,"data-guided":n.guided,"data-help":W,children:[e.jsxs("div",{className:"grow-prompt","aria-live":"polite","aria-atomic":"true",children:[A||J&&l?e.jsx("svg",{viewBox:"0 0 100 100","aria-hidden":!0,children:y?e.jsx(X,{}):e.jsx(D,{})}):e.jsxs(e.Fragment,{children:[e.jsx(ie,{sleep:!1}),l&&e.jsx(ie,{sleep:!0}),e.jsxs("span",{className:"sr-only",children:["잎 한 장에 몸 한 칸. ",l&&"꽃에 닿으면 재워 줘. "]})]}),de]}),e.jsx("div",{ref:h,className:"grow-stage",children:p>0&&e.jsxs(e.Fragment,{children:[e.jsx(He,{points:f,scale:p,n:a,round:t,shine:A,phase:w,trick:k}),d&&f.map((x,M)=>M>a&&te({kind:"path",at:M})),k?.kind==="skip"&&e.jsx(Ce,{from:f[a+k.amount],to:f[a+1],scale:p}),q&&e.jsx("svg",{"aria-hidden":!0,viewBox:"0 0 100 100",className:"grow-snack",style:{left:P.x,top:P.y+20*p,width:q.size,height:q.size,"--dx":`${q.x-P.x}px`,"--dy":`${q.y-P.y-20*p}px`},children:d?e.jsx(D,{}):e.jsx(oe,{count:1})})]})}),O.length>0&&e.jsx("div",{className:"grow-tray",children:O.map(te)})]})}function C(){return e.jsxs("g",{strokeLinecap:"round",strokeLinejoin:"round",children:[e.jsx("path",{d:"M-24 23C-44-13-4-30 29-32C35 4 14 38-24 23Z",fill:"#acf24d",stroke:"#19684c",strokeWidth:"4.4"}),e.jsx("path",{d:"M-22 21L27-28C27 2 11 34-22 21",fill:"#52c650"}),e.jsx("path",{d:"M-31 31Q-11 7 16-16M-13 11L-12-5M-5 3L11 2",stroke:"#1c7546",strokeWidth:"4",fill:"none"}),e.jsx("path",{d:"M-18-8Q-11-17 3-20",fill:"none",stroke:"#edffab",strokeWidth:"5"})]})}function D(){return e.jsx("g",{transform:"translate(50 50) scale(1.14)",children:e.jsx(C,{})})}function oe({count:t}){const r=t===1?[[50,50]]:t===2?[[27,50],[73,50]]:[[27,29],[73,29],[50,72]];return e.jsx(e.Fragment,{children:r.map(([s,o],c)=>e.jsx("g",{transform:`translate(${s} ${o}) scale(.66)`,children:e.jsx(C,{})},c))})}function Z(){return e.jsxs("g",{children:[Array.from({length:8},(t,r)=>e.jsxs("g",{transform:`rotate(${45*r})`,children:[e.jsx("path",{d:"M-14-26C-48-79 34-94 22-43Q19-30 9-25",fill:"#ff89aa",stroke:"#cc4d70",strokeWidth:"4"}),e.jsx("path",{d:"M-11-47Q-10-62 5-63",stroke:"#ffd1d9",strokeWidth:"7",strokeLinecap:"round",fill:"none"})]},r)),e.jsx("circle",{r:"39",fill:"#ffe470",stroke:"#e57938",strokeWidth:"5"}),e.jsx("ellipse",{cx:"-10",cy:"-19",rx:"16",ry:"9",fill:"#fff4ab"})]})}function X(){return e.jsxs("g",{transform:"translate(49 52) scale(.59)",children:[e.jsx(Z,{}),e.jsx("path",{d:"M-24-4q8 10 15 0M9-4q8 10 15 0M-5 11q5 5 10 0",stroke:"#55332d",strokeWidth:"5",strokeLinecap:"round",fill:"none"}),e.jsx("circle",{cx:"28",cy:"14",r:"9",fill:"#fff9",stroke:"#6cb6c4",strokeWidth:"3"}),e.jsx("path",{d:"M37-79h26L40-54h26",stroke:"#754b84",strokeWidth:"9",strokeLinecap:"round",strokeLinejoin:"round",fill:"none"})]})}function ie({sleep:t}){return e.jsxs("svg",{className:"grow-rule",viewBox:"0 0 250 100","aria-hidden":!0,children:[t?e.jsx("g",{transform:"translate(50 50) scale(.58)",children:e.jsx(Z,{})}):e.jsx(D,{}),e.jsx("path",{d:"M106 50H144L128 34M144 50L128 66",fill:"none",stroke:"#ce7332",strokeWidth:"10",strokeLinecap:"round",strokeLinejoin:"round"}),t?e.jsx("g",{transform:"translate(150 0)",children:e.jsx(X,{})}):e.jsxs("g",{transform:"translate(200 48) scale(.88)",children:[e.jsx(le,{light:!0}),e.jsx("g",{transform:"scale(.78)",children:e.jsx(C,{})})]})]})}function Ce({from:t,to:r,scale:s}){return e.jsxs("svg",{className:"grow-ladybug","aria-hidden":!0,viewBox:"-24 -24 48 48",style:{left:r.x-26*s,top:r.y-32*s,width:48*s,height:48*s,"--dx":`${t.x-r.x}px`,"--dy":`${t.y-r.y}px`},children:[e.jsx("circle",{cx:"-10",cy:"6",r:"12",fill:"#332a46"}),e.jsx("circle",{cx:"-15",cy:"4",r:"3",fill:"white"}),e.jsx("circle",{cx:"5",cy:"-2",r:"16",fill:"#ff6358",stroke:"#802e44",strokeWidth:"3"}),e.jsx("path",{d:"M-7-12L18 7",stroke:"#802e44",strokeWidth:"2"}),e.jsx("circle",{cx:"1",cy:"4",r:"4",fill:"#332a46"}),e.jsx("circle",{cx:"10",cy:"-8",r:"4",fill:"#332a46"})]})}function le({light:t}){return e.jsxs(e.Fragment,{children:[e.jsx("ellipse",{cx:"-12",cy:"46",rx:"15",ry:"10",fill:"#ff944e",stroke:"#984738",strokeWidth:"4"}),e.jsx("circle",{r:"50",fill:"#24ba87",stroke:"#156657",strokeWidth:"4"}),e.jsx("circle",{cy:"-5",r:"44",fill:t?"#a6eb63":"#73e59a"}),e.jsx("path",{d:"M-28-25Q-16-39 2-38",stroke:"#edffbd",strokeWidth:"7",strokeLinecap:"round",fill:"none"})]})}function Ye({number:t,fed:r,fresh:s,happy:o}){return e.jsx("g",{className:s?"grow-new":void 0,children:e.jsxs("g",{className:o?"grow-hop":void 0,style:{animationDelay:`${t*90}ms`},children:[e.jsx(le,{light:t%2===1}),e.jsx("circle",{r:"27",cy:"2",fill:s?"#ffea87":"#fffbe1"}),e.jsx("text",{textAnchor:"middle",y:r?11:18,fontSize:"46",fill:"#174d48",children:t}),r&&e.jsx("g",{transform:"translate(4 32)",children:e.jsxs("g",{className:s?"grow-stamp":void 0,children:[e.jsx("circle",{r:"18",fill:"#fffef0",stroke:"#19684c",strokeWidth:"2.5"}),e.jsx("g",{transform:"scale(.45)",children:e.jsx(C,{})})]})})]})})}function qe({sleepy:t,happy:r,eating:s,trick:o,look:c}){const n=t||r||o?.kind==="yawn";return e.jsxs("g",{strokeLinecap:"round",strokeLinejoin:"round",children:[e.jsxs("g",{className:o?"grow-hop":r?"grow-cheer":t?"grow-doze":"grow-breathe",children:[[-1,1].map(i=>e.jsxs("g",{transform:`scale(${i} 1)`,children:[e.jsx("path",{d:"M17-38Q14-68 33-71",fill:"none",stroke:"#694238",strokeWidth:"6"}),e.jsx("circle",{cx:"35",cy:"-72",r:"10",fill:"#ff746a",stroke:"#91453e",strokeWidth:"4"}),e.jsx("circle",{cx:"33",cy:"-75",r:"3",fill:"#fff4b7"})]},i)),e.jsx("path",{d:"M-36 34Q-67 32-70 55Q-52 51-53 64Q-34 61-28 41",fill:"#fc7767",stroke:"#ab4551",strokeWidth:"4"}),e.jsx("ellipse",{cy:"44",rx:"35",ry:"13",fill:"#f8575b",stroke:"#a53f4e",strokeWidth:"4"}),e.jsx("path",{d:"M-20 48q17 6 38 0",fill:"none",stroke:"#ff9b76",strokeWidth:"4"}),e.jsx("ellipse",{rx:"57",ry:"51",fill:"#ffac45",stroke:"#984937",strokeWidth:"4.5"}),e.jsx("ellipse",{cy:"-5",rx:"53",ry:"44",fill:"#ffdf60"}),e.jsx("path",{d:"M-35-27Q-21-39-4-38",fill:"none",stroke:"#fff6ae",strokeWidth:"8"}),[-1,1].map(i=>e.jsxs("g",{transform:`translate(${21*i} 0)`,children:[e.jsx("ellipse",{cx:i*14,cy:"16",rx:"11",ry:"7",fill:"#ff8a70"}),e.jsx("circle",{cx:i*10,cy:"15",r:"1.8",fill:"#ffe0a4"}),n?e.jsx("path",{d:r?"M-9 3q8-15 18 0":"M-9 1q8 10 18 0",fill:"none",stroke:"#4a2c31",strokeWidth:"5"}):e.jsxs("g",{className:"blink",children:[e.jsx("ellipse",{cy:"-2",rx:"11",ry:"14",fill:"#fffbdf"}),e.jsx("ellipse",{cx:c*3,cy:"-2",rx:"8",ry:"11",fill:"#462836"}),e.jsx("circle",{cx:c*3-2,cy:"-6",r:"3",fill:"#fff"})]})]},i)),t?e.jsx("path",{d:"M-7 17q7 7 14 0",fill:"none",stroke:"#80392a",strokeWidth:"4"}):s||o?e.jsx("ellipse",{className:s?"chew":void 0,cy:"20",rx:"9",ry:"10",fill:"#733237"}):e.jsxs("g",{children:[e.jsx("path",{d:"M-13 14Q0 19 13 14C10 36-10 36-13 14Z",fill:"#753039",stroke:"#753039",strokeWidth:"3.5"}),e.jsx("path",{d:"M-8 23Q0 18 8 23Q0 34-8 23",fill:"#ff8582"})]})]}),(t||o?.kind==="yawn")&&e.jsx("g",{transform:"translate(14 19)",children:e.jsxs("g",{className:t?"grow-bubble":"grow-pop",children:[e.jsx("circle",{cx:"12",cy:"-5",r:"15",fill:"#c4f6ff",fillOpacity:".88",stroke:"#389eb6",strokeWidth:"2.5"}),e.jsx("path",{d:"M5-9q1-5 6-5",fill:"none",stroke:"white",strokeWidth:"4"})]})}),o&&(o.kind==="hiccup"||o.kind==="full")&&Array.from({length:o.amount},(i,g)=>e.jsx("g",{transform:`translate(0 20) rotate(${(g-(o.amount-1)/2)*48})`,children:e.jsx("g",{className:"grow-spit",children:e.jsx(C,{})})},g))]})}function Ge(t){return t.map((r,s)=>{if(!s)return`M${r.x} ${r.y}`;const o=t[s-1],c=t[s-2]??o,n=t[s+1]??r;return`C${o.x+(r.x-c.x)/6} ${o.y+(r.y-c.y)/6} ${r.x-(n.x-o.x)/6} ${r.y-(n.y-o.y)/6} ${r.x} ${r.y}`}).join(" ")}function He({points:t,scale:r,n:s,round:o,shine:c,phase:n,trick:i}){const{goal:g,trail:d,rest:l,start:h}=o,u=j=>`translate(${j.x} ${j.y}) scale(${r})`,f=Ge(t),p=s===g,a=t[s],v=t[s+1],w=n==="done",W=`${s>h?`잎 ${N(s-h,"장")} 먹고 ${N(s-h,"칸")} 자랐어. `:""}몸통 ${N(s,"칸")}. ${p?"꽃에 닿았어!":`꽃까지 ${N(g-s,"칸")}!`}`;return e.jsxs("svg",{role:"img","aria-label":W,className:"grow-picture",width:"100%",height:"100%",children:[e.jsxs("g",{fill:"none",strokeLinecap:"round",strokeLinejoin:"round",children:[e.jsx("path",{d:f,stroke:"#328474",opacity:".23",strokeWidth:r*101,transform:`translate(0 ${r*10})`}),e.jsx("path",{d:f,stroke:"#378d66",strokeWidth:r*96}),e.jsx("path",{d:f,stroke:"#85d471",strokeWidth:r*88}),e.jsx("path",{d:f,stroke:"#cbf58b",strokeWidth:r*79,transform:`translate(0 ${-3*r})`}),e.jsx("path",{d:f,stroke:"#f9ffce",strokeWidth:r*60}),e.jsx("path",{d:f,stroke:"#9eca70",strokeWidth:r*6,strokeDasharray:`${r*7} ${r*13}`})]}),e.jsxs("g",{transform:u(t[g]),children:[e.jsx("g",{className:p?"grow-bloom":"grow-bud",children:e.jsx(Z,{})}),p&&[0,90,180,270].map(j=>e.jsx("g",{transform:`rotate(${j+35})`,children:e.jsx("path",{className:"grow-pollen",d:"M0-10Q1-2 8 0Q1 1 0 10Q-1 1-8 0Q-1-1 0-10",fill:"#fff49e",stroke:"#f69a3c",strokeWidth:"2"})},j))]}),!d&&t.map((j,k)=>k>s&&e.jsxs("g",{transform:u(j),children:[e.jsx("circle",{r:"29",fill:"#fffef1",stroke:"#7ab861",strokeWidth:"4",strokeDasharray:"7 5"}),e.jsx("g",{transform:"scale(.59)",opacity:".55",children:e.jsx(C,{})})]},k)),c&&e.jsx("g",{transform:u(p?a:v),children:e.jsx("circle",{className:"grow-ring",r:p?75:d?46:36,fill:"none",stroke:"#ff9c12",strokeWidth:"6",strokeDasharray:"13 5"})}),t.slice(0,s).map((j,k)=>e.jsx("g",{transform:u(j),children:e.jsx(Ye,{number:k+1,fed:k>=h,fresh:k>=h&&k===s-1,happy:w&&!l})},k)),e.jsx("g",{className:n==="grow"?"grow-stride":void 0,style:{transform:`translate(${a.x}px,${a.y}px) scale(${r})`},children:e.jsx("g",{className:n==="grow"?"grow-hop":void 0,children:e.jsx(qe,{sleepy:w&&l,happy:w&&!l,eating:n==="bite",trick:i,look:v&&!p?Math.sign(v.x-a.x):0})})})]})}function Te(){return e.jsxs("g",{strokeLinecap:"round",children:[e.jsx("path",{d:"M-10 154Q1 49 112 20",fill:"none",stroke:"#429f79",strokeWidth:"7"}),[0,1,2,3].map(t=>e.jsxs("g",{transform:`translate(${t*19+t*t*3} ${117-t*42+t*t*4}) rotate(${t*12})`,children:[e.jsx("path",{d:"M0 0Q-50-13-26-62Q10-40 0 0",fill:"#52b986"}),e.jsx("path",{d:"M0 0Q29-31 65-8Q47 23 0 0",fill:"#75d696"}),e.jsx("path",{d:"M-17-36L0 0L39-6",stroke:"#baf7a3",strokeWidth:"3",fill:"none"})]},t))]})}function Ee({bend:t}){return e.jsxs("div",{className:"grow-garden","aria-hidden":!0,style:{backgroundColor:["#8edfe5","#ffc9ad","#b6cbff"][t]},children:[e.jsxs("svg",{width:"100%",height:"100%",viewBox:"0 0 800 800",preserveAspectRatio:"none",children:[e.jsxs("g",{fill:"white",opacity:".68",children:[e.jsx("path",{d:"M-10 165Q10 107 75 128C94 75 192 91 190 145Q235 135 258 172Q110 182-10 165"}),e.jsx("path",{d:"M558 242Q568 210 617 215C622 164 724 142 734 205Q800 192 832 246Q680 266 558 242"})]}),e.jsx("path",{d:"M-5 517Q194 411 363 558Q663 414 805 479V805H-5",fill:"#c8ed98"}),e.jsx("path",{d:"M-10 583Q215 524 488 649Q655 533 826 541V810H-10",fill:"#a5e19d"}),e.jsx("path",{d:"M-12 629Q60 614 85 698Q160 647 260 736Q385 687 474 745Q562 630 683 684Q734 573 812 618V820H-12",fill:"#69c79d"})]}),[!1,!0].map(r=>e.jsxs("svg",{viewBox:"0 0 185 180",className:"grow-frond",style:r?{right:0,transform:"scaleX(-1)"}:{left:0},children:[e.jsx(Te,{}),e.jsxs("g",{fill:"#ff8479",stroke:"#cc5657",strokeWidth:"2.5",children:[e.jsx("circle",{cx:"33",cy:"112",r:"11"}),e.jsx("circle",{cx:"53",cy:"121",r:"10"}),e.jsx("circle",{cx:"34",cy:"134",r:"10"})]}),e.jsx("path",{d:"M29 109h2M49 119h2M30 131h2",stroke:"#ffe6ae",strokeWidth:"4",strokeLinecap:"round"})]},String(r)))]})}const Fe=`
.grow-garden {
  position: absolute; inset: 0; overflow: hidden; pointer-events: none;
  background-image: radial-gradient(ellipse at 73% 27%, #fffed459, transparent 45%),
    linear-gradient(transparent, #fffbde 69%); transition: background-color .6s;
}
.grow-frond { position: absolute; bottom: -1%; width: min(34vw, 34vh); }
.grow-game {
  position: relative; flex: 1; min-height: 0; display: grid;
  grid-template: "prompt" auto "stage" minmax(0,1fr) "tray" auto / minmax(0,1fr);
  align-items: center; padding: clamp(10px,2vh,28px) 0 max(3.6vh,20px,env(safe-area-inset-bottom));
}
.grow-prompt {
  grid-area: prompt; justify-self: center; display: flex; align-items: center;
  color: #235b50; white-space: nowrap; line-height: 1.1; font-size: clamp(16px,min(6vw,4.4vh),38px);
  padding: .21em .84em .21em .45em; border: 3px solid white; border-radius: 2em;
  box-shadow: 0 .16em 0 #46747220; background: #fffef3; gap: .29em;
}
.grow-prompt svg { width: 1.58em; height: 1.58em; }
.grow-prompt .grow-rule { width: 3.95em; }
.grow-rule + .grow-rule { border-left: .1em solid #edcf90; padding-left: .12em; }
.grow-stage { grid-area: stage; position: relative; align-self: stretch; min-height: 0; min-width: 0; }
.grow-picture { position: absolute; inset: 0; overflow: visible; pointer-events: none; }
.grow-tray {
  grid-area: tray; display: flex; align-items: center; justify-content: center;
  gap: clamp(12px,3.5vw,32px); padding: 5px;
  --diameter: clamp(74px,min(27vw,18vh),170px);
}
.grow-choice {
  position: relative; display: grid; place-items: center; flex: none; padding: 0;
  grid-template: minmax(0,1fr) / minmax(0,1fr);
  width: var(--diameter); height: var(--diameter); cursor: pointer;
  background: linear-gradient(#fffef3,#ffedaf); border: clamp(3px,.65vmin,7px) solid white; border-radius: 37%;
  box-shadow: 0 5px 0 #df983c, 0 9px 0 #355e5e36, inset 0 -5px 0 #ffdf90;
  transition: opacity .18s; -webkit-tap-highlight-color: transparent;
}
.grow-choice > svg { width: 96%; height: 96%; pointer-events: none; }
.grow-path {
  position: absolute; transform: translate(-50%,-50%); border-radius: 50%;
  background: #fffdec; box-shadow: 0 3px 0 #3e906d, inset 0 -3px 0 #d9efbb;
}
.grow-choice:enabled:active svg { transform: scale(.87); }
.grow-choice:focus-visible { outline: 5px solid #793eaf; outline-offset: 4px; }
.grow-choice:disabled { cursor: default; }
.grow-game[data-phase="ask"] .grow-choice:disabled { opacity: .55; }
.grow-game[data-phase="done"] .grow-choice { opacity: .25; }
.grow-choice.grow-eaten > svg { visibility: hidden; }
.grow-choice.grow-lit {
  z-index: 2; border-color: #ffb216; background: #fffbd7;
  box-shadow: 0 0 0 4px white, 0 0 0 9px #ffb21a, 0 0 0 14px #ffed8aaa;
}
.grow-finger {
  position: absolute; pointer-events: none; bottom: -10%; right: -7%; line-height: 1;
  font-size: clamp(32px,8vmin,64px); animation: grow-point .85s ease-in-out infinite;
}
.grow-snack { position: absolute; z-index: 4; pointer-events: none; animation: grow-bite .24s ease-in both; }
.grow-ladybug { position: absolute; z-index: 3; pointer-events: none; animation: grow-land .88s ease-in-out both; }
.grow-stride { transition: transform .42s cubic-bezier(.28,.08,.28,1.16); }
.grow-bud { transform: scale(.88); }
.grow-bloom { animation: grow-open .6s cubic-bezier(.4,0,.25,1) both; }
.grow-pollen { animation: grow-shower .75s .12s ease-out both; }
.grow-ring { animation: grow-pulse .85s ease-in-out infinite; }
.grow-new { animation: grow-unfold .42s .055s ease-out backwards; }
.grow-stamp { animation: grow-stamp .27s .21s ease-out backwards; }
.grow-hop { animation: grow-hop .46s ease-out; }
.grow-breathe { animation: grow-breathe 2.5s ease-in-out infinite; }
.grow-cheer { animation: grow-cheer .72s ease-in-out 3; }
.grow-doze { transform: rotate(12deg) translateY(5px); }
.grow-bubble { animation: grow-zzz 1.8s ease-in-out infinite; }
.grow-pop { animation: grow-pop .98s ease-in-out both; }
.grow-spit { animation: grow-spit .92s ease-out both; }
.low-spec .grow-game .grow-breathe { animation: none; }
@keyframes grow-bite {
  from { transform: translate(calc(var(--dx) - 50%),calc(var(--dy) - 50%)) rotate(0deg) scale(1); }
  to { transform: translate(-50%,-50%) rotate(20deg) scale(.3); }
}
@keyframes grow-land {
  0% { transform: translate(calc(var(--dx) - 50%),calc(var(--dy) - 50%)) scale(.3); }
  45% { transform: translate(calc(var(--dx) / 2 - 50%),calc(var(--dy) / 2 - 144%)) rotate(-30deg); }
  85%,100% { transform: translate(-50%,-50%); }
}
@keyframes grow-unfold {
  0% { transform: scale(.08); } 68% { transform: scale(1.08); } 100% { transform: scale(1); }
}
@keyframes grow-stamp {
  from { transform: translate(-4px,-32px) scale(1.7); }
  to { transform: translate(0,0) scale(1); }
}
@keyframes grow-open {
  0% { transform: scale(.88) rotate(-20deg); } 64% { transform: scale(1.12) rotate(4deg); }
  100% { transform: scale(1); }
}
@keyframes grow-shower {
  0% { transform: translateY(-36px) scale(.3); opacity: 0; }
  40% { transform: translateY(-86px) scale(1.3); opacity: 1; }
  100% { transform: translateY(-116px) scale(.5); opacity: 0; }
}
@keyframes grow-point { 0%,100% { transform: translate(8%,10%) rotate(-22deg); } 50% { transform: translate(-9%,-13%) rotate(-22deg); } }
@keyframes grow-pulse { 50% { transform: scale(1.08); stroke: #fff252; } }
@keyframes grow-hop { 25% { transform: translateY(-14px) rotate(-6deg); } 72% { transform: translateY(3px) rotate(4deg); } }
@keyframes grow-breathe { 50% { transform: translateY(-3px) rotate(3deg); } }
@keyframes grow-cheer { 30% { transform: translateY(-8px) rotate(-8deg); } 70% { transform: rotate(8deg); } }
@keyframes grow-zzz { 50% { transform: scale(1.45) translateY(-3px); } }
@keyframes grow-pop {
  0% { transform: scale(.2); } 65% { transform: scale(1.65); opacity: 1; }
  85%,100% { transform: scale(2.3); opacity: 0; }
}
@keyframes grow-spit {
  0% { transform: translateY(0) scale(.1); }
  50% { transform: translateY(-99px) rotate(120deg) scale(.54); opacity: 1; }
  100% { transform: translateY(-74px) rotate(240deg) scale(.32); opacity: 0; }
}
@media (min-aspect-ratio: 11/10), (orientation: landscape) and (max-height: 520px) {
  .grow-game {
    grid-template: "prompt tray" auto "stage tray" minmax(0,1fr) / minmax(0,1fr) auto;
    padding: clamp(7px,2vh,24px) max(3vw,env(safe-area-inset-right)) max(10px,2vh,env(safe-area-inset-bottom)) 2vw;
  }
  .grow-no-tray { padding-right: 2vw; }
  .grow-prompt { font-size: clamp(17px,4.6vh,33px); padding-block: .1em; }
  .grow-prompt svg { width: 1.42em; height: 1.42em; }
  .grow-tray {
    flex-direction: column; gap: clamp(11px,3vh,29px); padding: 0 5px 6px;
    --diameter: clamp(54px,min(19vw, (100vh - 130px) / 3),164px);
  }
  .grow-tray:has(> :nth-child(2):last-child), .grow-tray:has(> :only-child) {
    --diameter: clamp(62px,min(19vw, (100vh - 124px) / 2),178px);
  }
}
@media (prefers-reduced-motion: reduce) {
  .grow-game * { animation: none !important; transition: none !important; }
  .grow-snack, .grow-pollen, .grow-spit { display: none; }
}
`;export{De as default};
