/* A Terra e os 8 mundos: tocar na Terra durante a viagem à Lua abre esta parte.
   O jogo principal só usa Mundos.prepara (uma vez), Mundos.comeca (entrada) e recebe volta() (saída, rumo à Lua). */
const Mundos=(()=>{
'use strict';
const R=Math.random,TAU=Math.PI*2,mix=(a,b,k)=>a+(b-a)*k,lim=(v,a,b)=>v<a?a:v>b?b:v,seg=(t,a,b)=>lim((t-a)/(b-a),0,1),ease=k=>k*k*(3-2*k),mola=t=>t>1.2?1:1-Math.exp(-t*7)*Math.cos(t*15);
let D=null,raiz,sv,palco,cam,W=400,E=null,raf=0,ult=0,sons=[],an,dados,fonte=null,P=null,api=null,pronto=null,el={};
const INK='#4a2418',fin=n=>`style="stroke-width:${n}"`;

/* ---------- os planetas, no traço do jogo (raio 40; o que fica em cima passa do topo) ---------- */
const bola=(c,m)=>`<circle r="40" fill="${c}" class="o" ${fin(5)}/>${m}<path d="M-26-14Q-20-28-6-31" stroke="#fff" stroke-width="6" fill="none" stroke-linecap="round" opacity=".7"/>`;
const olhos=(x,y,d,r=4)=>`<circle cx="${x-d}" cy="${y}" r="${r}" fill="${INK}"/><circle cx="${x+d}" cy="${y}" r="${r}" fill="${INK}"/>`;
const PLAN=[
 {n:'Era uma vez',c:'#ffe34d',s:bola('#a8dc4a','<path d="M-37 12Q-14-2 6 14T38 10Q30 38 0 39-28 38-37 12z" fill="#6cc24a"/>')+`<g class="o" ${fin(4)}><path d="M-24-30V-62H24V-30Q0-42-24-30z" fill="#ffe3a3"/><path d="M-38-34V-70H-20V-32zM38-34V-70H20V-32z" fill="#ffd27a"/><path d="M-43-69L-29-96-15-69zM43-69L29-96 15-69z" fill="#ff5f6d"/><path d="M-13-61L0-90 13-61z" fill="#ff5f6d"/><path d="M-8-36V-46a8 8 0 0 1 16 0V-37Q0-40-8-36z" fill="#a5602c"/><path d="M0-90V-106L16-100 0-95" fill="#4db5ff"/></g>`},
 {n:'Os Bichos',c:'#8fdcff',s:bola('#5cc4ff','<path d="M-34-6Q-20-24-4-12T6 12-10 34Q-34 24-34-6zM12-30Q32-26 36-6 24 4 14-10z" fill="#8be05f"/>')+`<g class="o" ${fin(4)}><path d="M-14-72C-44-88-54-52-34-42-22-36-14-46-14-52zM14-72C44-88 54-52 34-42 22-36 14-46 14-52z" fill="#8fb4e8"/><path d="M0-90C26-90 30-60 20-46 14-38 9-38 8-34V-20Q8-10 18-12" fill="none" stroke-width="18"/><path d="M0-90C26-90 30-62 20-46 10-34-10-34-20-46-30-62-26-90 0-90z" fill="#a9c8f5"/></g><path d="M3-52V-24Q3-12 16-13" stroke="${INK}" stroke-width="19" fill="none" stroke-linecap="round"/><path d="M3-52V-24Q3-12 16-13" stroke="#a9c8f5" stroke-width="11" fill="none" stroke-linecap="round"/>${olhos(0,-66,10)}<circle cx="-17" cy="-56" r="4" fill="#ff9ec0"/><circle cx="18" cy="-56" r="4" fill="#ff9ec0"/>`},
 {n:'Mundo da Música',c:'#ffb84a',s:bola('#ff9a3d','<path d="M-38 6Q0 26 38 6M-36 18Q0 38 36 18" stroke="#fff1d8" stroke-width="4" fill="none"/>')+`<g class="o" ${fin(4)}><path d="M-34-52L6-62Q22-66 40-88L50-40Q30-50 10-46L-32-42z" fill="#ffd12e"/><path d="M40-88Q52-90 56-66T50-40Q42-46 40-64T40-88z" fill="#ffe88a"/><path d="M-20-52V-68M-8-55V-71M4-58V-74" /></g><g fill="#c79bff" class="o" ${fin(4)}><circle cx="-34" cy="-78" r="8"/><path d="M-27-78V-104L-12-100" fill="none"/></g>`},
 {n:'Planeta Incrível',c:'#7be0d0',s:bola('#3fc4b0','<path d="M-39 6Q-18-12 2 4T39 0Q36 36 0 39-34 38-39 6z" fill="#ffe08a"/>')+`<g class="o" ${fin(4)}><path d="M-46-30L-16-76 12-32Q-16-46-46-30z" fill="#ffc95c"/><path d="M-16-76L12-32Q2-38-6-39z" fill="#e59a3a"/><path d="M8-32L22-100 28-100 44-28Q36-40 28-41T16-36z" fill="#ff8f6b"/><path d="M16-66H35M13-50H39" /></g><circle cx="25" cy="-106" r="5" fill="#ffe34d" class="o" ${fin(3)}/>`},
 {n:'Planeta Vida',c:'#ff9ec0',s:`<circle r="40" fill="#fff" class="o" ${fin(5)}/><path d="M0-37Q34-14 27 24A37 37 0 0 0 0-37zM0-37Q-34-14-27 24A37 37 0 0 1 0-37z" fill="#ff5f6d"/><path d="M0-37Q12 4 0 37A37 37 0 0 0 27 24Q34-14 0-37z" fill="#ffd84a"/><path d="M0-37Q-12 4 0 37A37 37 0 0 1-27 24Q-34-14 0-37z" fill="#4db5ff"/><circle r="40" fill="none" class="o" ${fin(5)}/><g class="o" ${fin(4)}><path d="M-15-34V-52H15V-34Q0-42-15-34z" fill="#4db5ff"/><circle cx="-24" cy="-74" r="7" fill="#ffd9b8"/><circle cx="24" cy="-74" r="7" fill="#ffd9b8"/><circle cy="-74" r="24" fill="#ffd9b8"/><path d="M-25-78Q-26-104 0-102T25-78Q14-90 0-86-14-90-25-78z" fill="#a5602c"/></g>${olhos(0,-72,9)}<path class="l" d="M-8-62Q0-54 8-62" ${fin(4)}/>`},
 {n:'Planeta Aventura',c:'#ffd84a',s:bola('#4db5ff','<path d="M-39 2q10-10 20 0t20 0 20 0 18-2Q38 34 0 39-36 36-39 2z" fill="#2f8fe8"/>')+`<g class="o" ${fin(4)}><path d="M0-40V-104" /><path d="M4-102Q40-88 34-54H4z" fill="#fff6e0"/><path d="M-4-96Q-34-80-30-56H-4z" fill="#ff5f6d"/><path d="M-44-50H44Q38-26 24-22H-24Q-38-26-44-50z" fill="#c97b3b"/><path d="M0-104L-18-110 0-116z" fill="#ffd12e"/></g><g fill="#ffe34d" class="o" ${fin(3)}><circle cx="-16" cy="-37" r="5"/><circle cy="-37" r="5"/><circle cx="16" cy="-37" r="5"/></g>`},
 {n:'Arte por Toda Parte',c:'#ff8fc4',s:bola('#ff8fc4','<circle cx="-16" cy="10" r="9" fill="#ffe34d"/><circle cx="12" cy="20" r="11" fill="#7be05f"/><circle cx="20" cy="-6" r="7" fill="#4db5ff"/><circle cx="-8" cy="-14" r="6" fill="#c79bff"/>')+`<g class="o" ${fin(4)}><path d="M20-44L46-98" stroke-width="13"/><path d="M20-44L46-98" stroke="#ffb84a" stroke-width="6"/><path d="M40-88Q42-112 58-118 62-100 51-83z" fill="#5fa8ff"/><path d="M-10-88C-46-92-54-58-36-44-22-34-18-46-8-44 6-42 22-46 24-62 26-80 8-87-10-88z" fill="#f0c48a"/><circle cx="-28" cy="-70" r="6" fill="#ff5f6d"/><circle cx="-10" cy="-76" r="6" fill="#ffe34d"/><circle cx="8" cy="-70" r="6" fill="#7be05f"/><circle cx="-28" cy="-54" r="6" fill="#4db5ff"/></g>`},
 {n:'Matemágica',c:'#c79bff',s:bola('#a57bf0','<path d="M-38 0Q0 18 38 0M-32 18Q0 34 32 18" stroke="#d9c4ff" stroke-width="5" fill="none"/>')+`<g font-size="46" text-anchor="middle" stroke="${INK}" stroke-width="9" stroke-linejoin="round" paint-order="stroke fill" style="font-family:'Baloo 2'"><text x="-32" y="-46" fill="#ff5f6d" transform="rotate(-14 -32 -46)">1</text><text y="-54" fill="#ffe34d">2</text><text x="32" y="-46" fill="#7be05f" transform="rotate(14 32 -46)">3</text></g>`}];
const anel=(c,f)=>`<path d="${f?'M-64 6Q-50 32 0 32T64 6':'M-64 6Q-58-12-38-14M64 6Q58-12 38-14'}" stroke="${INK}" stroke-width="13" fill="none" stroke-linecap="round"/><path d="${f?'M-64 6Q-50 32 0 32T64 6':'M-64 6Q-58-12-38-14M64 6Q58-12 38-14'}" stroke="${c}" stroke-width="6" fill="none" stroke-linecap="round"/>`;
const TERRA=`<circle r="100" fill="#3f9df0" class="o"/><g fill="#6cc24a" stroke="#4a9c30" stroke-width="3"><path d="M-84-48Q-52-94 6-93 24-78 2-62-20-50-34-60-60-64-62-40-72-30-84-48z"/><path d="M44-84Q84-62 94-20 78-22 66-34 50-44 54-60z"/><path d="M-96 10Q-80 6-74 26-60 44-66 66-90 48-96 10z"/><path d="M30 92Q36 66 60 62 76 54 84 44 72 80 30 92z"/></g><path d="M-74-40Q-58-70-34-80" stroke="#fff" stroke-width="10" fill="none" stroke-linecap="round" opacity=".55"/>
<g id="tO"><ellipse cx="-30" cy="-22" rx="21" ry="27" fill="#fff" class="o" ${fin(6)}/><ellipse cx="30" cy="-22" rx="21" ry="27" fill="#fff" class="o" ${fin(6)}/><g id="tP"><circle cx="-28" cy="-17" r="12" fill="${INK}"/><circle cx="28" cy="-17" r="12" fill="${INK}"/><circle cx="-33" cy="-23" r="5" fill="#fff"/><circle cx="23" cy="-23" r="5" fill="#fff"/></g></g><g id="tF" style="display:none"><path class="l" d="M-50-18Q-30-2-10-18M10-18Q30-2 50-18"/></g>
<path class="l" d="M-50-58Q-32-70-16-60M16-60Q32-70 50-58"/><path d="M-13 14Q0-2 13 14 14 26 0 26T-13 14z" fill="#5bb4ff" class="o" ${fin(5)}/><circle cx="-58" cy="18" r="13" fill="#ff9ec0" opacity=".9"/><circle cx="58" cy="18" r="13" fill="#ff9ec0" opacity=".9"/>
<clipPath id="tC"><path id="tCp" d="M-36 40Q0 52 36 40Q30 74 0 74T-36 40z"/></clipPath><path id="tM" fill="#8c1f2d" d="M-36 40Q0 52 36 40Q30 74 0 74T-36 40z"/><g clip-path="url(#tC)"><circle id="tL" cy="82" r="24" fill="#ff7a8c"/></g><path id="tB" class="l" d="M-36 40Q0 52 36 40Q30 74 0 74T-36 40z"/>`;
const LUA=`<circle r="100" fill="#d9d9e6" class="o"/><g fill="#b4b4c8"><circle cx="-52" cy="-44" r="17"/><circle cx="58" cy="-34" r="14"/><circle cx="-62" cy="30" r="12"/><circle cx="50" cy="52" r="16"/></g><path class="l" d="M-34-12q10 12 20 0M14-12q10 12 20 0M-18 22q18 18 36 0"/><circle cx="-44" cy="14" r="10" fill="#ffb3c8"/><circle cx="44" cy="14" r="10" fill="#ffb3c8"/>`;
const est=(n,s)=>[...Array(n)].map((_,i)=>`<circle cx="${(i*197.3+s*61)%1800|0}" cy="${(i*131.7+s*97)%800|0}" r="${1.6+(i*7+s)%5*.6}"/>`).join('');

/* ---------- montagem ---------- */
function monta(){
 raiz=document.createElement('div');raiz.id='mundos';raiz.innerHTML=`<style>#mundos{position:fixed;inset:0;z-index:9;display:none;overflow:hidden;background:#151040;cursor:pointer;touch-action:none}#mPalco{position:absolute;inset:0;overflow:hidden;background:#151040}#mCam{position:absolute;left:0;top:0;transform-origin:0 0}#mCam>*{display:block;transform-origin:0 0;pointer-events:none}#mundos .mT{position:absolute;width:64px;height:64px;margin:-32px;border-radius:50%;border:6px solid #fff;pointer-events:none;animation:mT .42s ease-out forwards}#mundos .mT.n{border-width:3px;opacity:.6}@keyframes mT{0%{transform:scale(.25)}100%{transform:scale(1.25);opacity:0}}#mVi{position:absolute;inset:0;background:#151040;overflow:hidden;visibility:hidden;pointer-events:none}#mVi .e{position:absolute;left:0;right:0;top:-100%;height:200%;background-image:radial-gradient(circle,#fff 2px,transparent 3px),radial-gradient(circle,#c9b8ff 1.5px,transparent 2.5px),radial-gradient(circle,#ffe34d 2px,transparent 3px);background-size:130px 190px,90px 150px,210px 260px;background-position:20px 40px,60px 90px,130px 10px;animation:mVe 1.1s linear infinite;will-change:transform}#mVi svg{position:absolute;left:50%;top:50%;width:46vmin;height:60vmin;margin:-30vmin 0 0 -23vmin;overflow:visible;animation:mVf .9s ease-in-out infinite alternate;will-change:transform}@keyframes mVe{to{transform:translateY(780px)}}@keyframes mVf{from{transform:translate(-5vmin,2vmin) rotate(-7deg)}to{transform:translate(5vmin,-3vmin) rotate(7deg)}}#mSv{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}#mSv text{font-family:"Baloo 2","Trebuchet MS",sans-serif;font-weight:800}</style>
 <div id="mPalco"><div id="mCam"></div></div><div id="mVi"><div class="e"></div><svg viewBox="-120 -350 240 460"></svg></div><svg id="mSv"><g id="mGal"><path d="M-10-10H4000V820H-10z" fill="#151040"/><path d="M-10 500Q700 300 4000 560V820H-10z" fill="#231a5c"/><path d="M-10 640Q500 520 1100 660T4000 600V820H-10z" fill="#2f2374"/><g fill="#fff"><g id="mE1">${est(70,1)}</g><g id="mE2">${est(70,4)}</g></g><ellipse id="mOrb" fill="none" stroke="#a981ea" stroke-width="5" stroke-dasharray="2 16" stroke-linecap="round" opacity=".7"/>
 <g id="mLua"><circle r="124" fill="#fff6c9" opacity=".18"/>${LUA}</g>${PLAN.map((p,i)=>`<g id="mP${i}">${anel(p.c,0)}${p.s}${anel(p.c,1)}</g>`).join('')}<g id="mTer">${TERRA}</g></g>
 <g id="mMao" style="display:none"><circle id="mMaoC" r="30" fill="none" stroke="#fff" stroke-width="7"/><path d="M-8 34V-6a10 10 0 0 1 20 0v24l22 6q10 3 8 14l-6 26q-3 12-16 12H4q-9 0-14-8L-26 46q-4-9 4-12 6-2 14 6z" fill="#ffd9b8" class="o"/></g>
 <g id="mLuC"><circle r="124" fill="#fff6c9" opacity=".3"/>${LUA}</g><g id="mFog"><g id="mFF"><path d="M-34-26Q-46 40 0 96 46 40 34-26z" fill="#ff7a2e" class="o"/><path d="M-17-26Q-22 22 0 54 22 22 17-26z" fill="#ffe34d"/></g>${D.foguete}<clipPath id="mW"><circle cy="-162" r="43"/></clipPath><g clip-path="url(#mW)"><g transform="translate(0 -152) scale(.3) translate(-200 -165)">${D.cabeca('feliz')}</g></g><path d="M-26-184q8-14 24-16" stroke="#fff" stroke-width="7" fill="none" stroke-linecap="round"/></g><g id="mPlaca" style="display:none"><path id="mPlF" fill="#fff1d8" class="o"/><text id="mPlT" text-anchor="middle" y="11" font-size="30" fill="${INK}"></text></g><path id="mIris" fill="#0d0a2a" fill-rule="evenodd"/></svg>`;
 document.body.append(raiz);raiz.querySelector('#mVi svg').innerHTML='<path d="M-34-26Q-46 60 0 120 46 60 34-26z" fill="#ff7a2e" class="o"/><path d="M-17-26Q-22 30 0 70 22 30 17-26z" fill="#ffe34d"/>'+raiz.querySelector('#mFog').innerHTML.replace(/<g id="mFF">.*?<\/g>/s,'').replace(/mW/g,'mW2');for(const e of raiz.querySelectorAll('[id]'))el[e.id]=e;sv=el.mSv;palco=el.mPalco;cam=el.mCam;liga();
}
const tf=(id,v)=>el[id].setAttribute('transform',v),show=(id,on)=>{const v=on?'':'none';if(el[id].style.display!==v)el[id].style.display=v};
function prepara(d){D=d;if(!raiz)monta();return pronto||(pronto=Promise.all([...Array(11)].map((_,i)=>D.abre('m_'+(i+1)).then(b=>sons[i]=b).catch(()=>{}))))}

/* ---------- voz ---------- */
function cala(){if(fonte){try{fonte.stop()}catch{}fonte=null}}
function fala(i){const c=D.ctx();if(!c||!sons[i])return;cala();if(!an){an=c.createAnalyser();an.fftSize=512;dados=new Uint8Array(512);an.connect(c.destination)}fonte=c.createBufferSource();fonte.buffer=sons[i];const f=fonte;f.onended=()=>{if(fonte===f)fonte=null};f.connect(an);f.start()}
function volume(){if(!fonte)return 0;an.getByteTimeDomainData(dados);let s=0;for(const v of dados)s+=(v-128)**2;return lim(Math.sqrt(s/dados.length)/128*3.4,0,1)}

// ronco do foguete durante a viagem: toca sem parar até o cenário aparecer
let ronco=null;
function liga_ronco(){const c=D.ctx();if(!c||ronco)return;const n=c.sampleRate*2|0,b=c.createBuffer(1,n,c.sampleRate),x=b.getChannelData(0);let u=0;for(let i=0;i<n;i++){u=(u+.03*(R()*2-1))/1.018;x[i]=u*4.2+(R()*2-1)*.12}for(let i=0;i<2000;i++)x[i]=mix(x[n-2000+i],x[i],i/2000);
 const f=c.createBufferSource(),l=c.createBiquadFilter(),g=c.createGain(),o=c.createOscillator(),og=c.createGain(),v=c.createOscillator(),vg=c.createGain(),t=c.currentTime;f.buffer=b;f.loop=true;f.loopEnd=(n-2000)/c.sampleRate;l.type='lowpass';l.frequency.setValueAtTime(260,t);l.frequency.exponentialRampToValueAtTime(1500,t+1.1);l.Q.value=.8;
 o.type='sawtooth';o.frequency.setValueAtTime(48,t);o.frequency.exponentialRampToValueAtTime(118,t+1.2);og.gain.value=.12;v.frequency.value=11;vg.gain.value=.1;g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.62,t+.3);
 f.connect(l);o.connect(og).connect(l);l.connect(g).connect(c.destination);v.connect(vg).connect(g.gain);for(const q of[f,o,v])q.start();ronco={g,l,vg,n:[f,o,v]}}
function para_ronco(d=.9){if(!ronco)return;const r=ronco,t=D.ctx().currentTime;ronco=null;r.vg.gain.setTargetAtTime(0,t,d/8);r.g.gain.cancelScheduledValues(t);r.g.gain.setTargetAtTime(0,t,d/4);r.l.frequency.cancelScheduledValues(t);r.l.frequency.setTargetAtTime(180,t,d/3);for(const q of r.n)q.stop(t+d*1.6)}

/* ---------- cenários (tocados pelo Ruffle, só quando precisa) ---------- */
let carrega=null;
// no aplicativo não dá para abrir .swf e .wasm direto: publicar.py os embrulha em arquivos .js, que são abertos aqui só na hora de usar
const PACOTES={"mundos/1.swf":{"a":["pacoteaa"],"z":0},"mundos/2.swf":{"a":["pacoteab"],"z":0},"mundos/3.swf":{"a":["pacoteac"],"z":0},"mundos/4.swf":{"a":["pacotead"],"z":0},"mundos/5.swf":{"a":["pacoteae"],"z":0},"mundos/6.swf":{"a":["pacoteaf"],"z":0},"mundos/7.swf":{"a":["pacoteag"],"z":0},"mundos/8.swf":{"a":["pacoteah"],"z":0},"mundos/cena.swf":{"a":["pacoteai"],"z":0},"ruffle/ruffle_web-wasm_mvp_bg.UMWKJ7EM.wasm":{"a":["pacoteaj","pacoteak"],"z":1},"ruffle/ruffle_web_bg.QDRSAAAZ.wasm":{"a":["pacoteal","pacoteam"],"z":1}}; // preenchido ao publicar
const LOCAL=PACOTES?'https://mundos.gato/':'';
const poeJs=a=>new Promise((ok,no)=>{const s=document.createElement('script');s.src=a;s.onload=()=>{s.remove();ok()};s.onerror=()=>{s.remove();no(Error(a))};document.head.append(s)});
const busca=window.fetch.bind(window);
async function desembrulha(n){const q=PACOTES[n];if(!q)throw Error(n);const p=[];for(const a of q.a){await poeJs(a+'.js');const d=window.PACOTE;window.PACOTE='';let b;try{b=await(await busca('data:application/octet-stream;base64,'+d)).arrayBuffer()}catch{const t=atob(d);b=new Uint8Array(t.length);for(let i=0;i<b.length;i++)b[i]=t.charCodeAt(i)}p.push(b)}
 const b=new Blob(p);return q.z?new Response(b.stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer():b.arrayBuffer()}
let fila=Promise.resolve(); // um pacote por vez: todos usam a mesma variável
if(PACOTES){const o=window.fetch;window.fetch=function(q,...r){const u=typeof q==='string'?q:q.url||String(q);if(!u.startsWith(LOCAL))return o.call(this,q,...r);
  const n=decodeURIComponent(u.slice(LOCAL.length).split(/[?#]/)[0]),w=fila.then(()=>desembrulha(n));fila=w.catch(()=>{});
  return w.then(b=>{const e=new Response(b,{status:200,headers:{'content-type':/wasm$/.test(n)?'application/wasm':'application/x-shockwave-flash','content-length':String(b.byteLength)}});Object.defineProperty(e,'url',{value:u});return e})}}
const ruffle=()=>carrega||(carrega=new Promise((ok,no)=>{reforca();window.RufflePlayer={config:{publicPath:LOCAL+'ruffle/',autoplay:'on',unmuteOverlay:'hidden',splashScreen:false,allowScriptAccess:true,contextMenu:'off',letterbox:'off',quality:'high',warnOnUnsupportedContent:false,openUrlMode:'deny',logLevel:'error',maxExecutionDuration:30}};const s=document.createElement('script');s.src=PACOTES?'ruffle.js':'ruffle/ruffle.js';s.onload=()=>ok(window.RufflePlayer.newest());s.onerror=no;document.head.append(s)}));
// parte pintada de cada cenário, dentro da folha de 800 x 600
const AREA=[[14,4,772,516],[20,26,758,492],[14,16,772,512],[14,18,768,506],[50,38,700,474],[14,16,770,506],[46,58,708,440],[14,14,772,514]];
// o som dos cenários passa por um reforço com limitador: fica alto sem estourar
const GANHO=2.6;
function reforca(){const o=AudioNode.prototype.connect,M=new Map();AudioNode.prototype.connect=function(d,...r){if(d instanceof AudioDestinationNode&&d.context!==D.ctx()){let e=M.get(d.context);if(!e){const c=d.context;e=c.createGain();e.gain.value=GANHO;const l=c.createDynamicsCompressor();l.threshold.value=-9;l.knee.value=6;l.ratio.value=16;l.attack.value=.002;l.release.value=.18;o.call(e,l);o.call(l,d);M.set(d.context,e)}return o.call(this,e,...r)}return o.call(this,d,...r)}}
// o motor só liga na tela de viagem (mVi), que segue animada enquanto ele carrega: ligar antes trava a tela por um instante
// ele é ligado uma vez só; os cenários entram e saem por chamada direta (não depende de foco nem de teclado)
let motor=null,cap=-1,pronta=-1,relogio=0,vigia=0,tentou=0;
function aquece(capa){return motor||(motor=(async()=>{const Q=await ruffle();P=Q.createPlayer();P.style.cssText='width:800px;height:600px;outline:0';cam.append(P);api=P.ruffle();const eu=P;
 const ok=new Promise(r=>api.addFSCommandHandler((c,a)=>{if(eu!==P||c!=='dir')return;if(/^motor\|/.test(a))r();if(/^start\|/.test(a)){const i=cap;setTimeout(()=>{if(i===cap&&i>=0){pronta=i;clearTimeout(vigia);if(E&&E.fase==='cena')chama('som_capa',100)}},150)}}));
 const v={variaveis_prontas:'1',memoria_mundo:'',cursor_tipo:'director'};if(capa)v.capa=capa;await api.load({url:LOCAL+'mundos/cena.swf',base:LOCAL+'mundos/',parameters:v});await ok;return P})().catch(e=>{desliga();throw e}))}
function chama(f,...a){if(!P)return false;try{api.callExternalInterface(f,...a);return true}catch{return false}}
function carregaCena(i){if(cap===i)return;tentou=0;cap=i;pronta=-1;clearTimeout(vigia);const vai=()=>{if(cap!==i)return;medeCena(i);chama('abre_capa',i+1);vigia=setTimeout(()=>refaz(i),7000)};aquece().then(vai).catch(()=>refaz(i))}
// plano B: se o cenário não respondeu, liga um motor novo já com ele dentro
function refaz(i){if(cap!==i||pronta===i)return;if(tentou++>1){if(E)E.falhou=true;return}desliga();cap=i;aquece(i+1).then(()=>{if(cap===i)medeCena(i)}).catch(()=>{});vigia=setTimeout(()=>refaz(i),10000)}
function fecha(){clearTimeout(relogio);clearTimeout(vigia);if(P&&cap>=0){cap=pronta=-1;chama('som_capa',0);chama('fecha_capa')}}
function desliga(){clearTimeout(relogio);clearTimeout(vigia);if(P){try{P.remove()}catch{}}P=api=motor=null;cap=pronta=-1;cam.textContent=''}
let C={k:1,x:0,y:0,mx:0,my:0,q:1};
function medeCena(i){const a=AREA[i],w=innerWidth,h=innerHeight,k=Math.max(w/a[2],h/a[3])*1.2,dp=devicePixelRatio||1,q=Math.min(1,1200/(600*k*dp));
 C={i,a,b:k,k,z:1,q,x:0,y:0};lim2();C.x=C.mx/2;C.y=C.my/2;cam.style.width=800*k+'px';cam.style.height=600*k+'px';if(P){P.style.width=800*k*q+'px';P.style.height=600*k*q+'px';P.style.transform=`scale(${1/q})`}poeCam()}
const lim2=()=>{C.mx=Math.max(0,C.a[2]*C.k-innerWidth);C.my=Math.max(0,C.a[3]*C.k-innerHeight);C.x=lim(C.x,0,C.mx);C.y=lim(C.y,0,C.my)};
const poeCam=()=>{cam.style.transform=`translate(${-C.a[0]*C.k-C.x}px,${-C.a[1]*C.k-C.y}px)`};
// só uma folga pequena em volta do dedo (antes ela alcançava o vizinho)
const VOLTA=[[0,0]];for(const r of[8,15])for(let i=0;i<8;i++)VOLTA.push([Math.cos(i*TAU/8)*r,Math.sin(i*TAU/8)*r]);
function clicaCena(x,y){const c=P?.shadowRoot?.querySelector('canvas');if(!c)return;
 // a posição dentro do cenário é calculada aqui, pelo lugar em que ele está na tela, e entregue pronta ao motor:
 // a conta do próprio navegador (offsetX/offsetY) muda de um celular para outro quando o cenário está ampliado
 const f=(t,b,X=x,Y=y)=>{const r=c.getBoundingClientRect(),e=new PointerEvent(t,{pointerId:1,pointerType:'mouse',isPrimary:true,bubbles:t!=='pointerenter',composed:true,cancelable:true,clientX:X,clientY:Y,button:t==='pointermove'||t==='pointerenter'?-1:0,buttons:b}),ox=(X-r.left)/r.width*c.clientWidth,oy=(Y-r.top)/r.height*c.clientHeight;
  for(const[k,v]of[['offsetX',ox],['offsetY',oy]])Object.defineProperty(e,k,{value:v,configurable:true});c.dispatchEvent(e)};
 const mao=()=>c.style.cursor==='pointer',u=innerHeight/800;let achou=false;f('pointerenter',0);f('pointermove',0,-9,-9);
 for(const[a,b]of VOLTA){f('pointermove',0,x+a*u,y+b*u);if(mao()){x+=a*u;y+=b*u;achou=true;break}}
 if(achou){f('pointerdown',1);f('pointerup',0)}f('pointermove',0,-9,-9);
 // resposta na hora, onde o dedo tocou
 const e=document.createElement('i');e.className=achou?'mT':'mT n';e.style.left=x+'px';e.style.top=y+'px';raiz.append(e);setTimeout(()=>e.remove(),450);if(achou)D.note(700+R()*200,0,.08,.07,'sine',1100);return achou}

/* ---------- a galáxia ---------- */
const largo=()=>W>=700;
const ORB=()=>largo()?{x:W/2,y:425,rx:Math.min(W/2-120,470),ry:248,r:122,s:1.02}:{x:W/2,y:408,rx:W/2-60,ry:252,r:Math.min(92,W*.225),s:Math.min(.92,W/430)};
const lugar=i=>{const o=ORB(),a=-Math.PI/2+(i+.5)*TAU/8;const c=Math.cos(a),e=largo()?1:.55;return[o.x+Math.sign(c)*Math.abs(c)**e*o.rx,o.y+Math.sin(a)*o.ry+16]};
const luaP=()=>largo()?[W-105,108,.68]:[W-50,58,.36];
const vagaFog=()=>largo()?[Math.max(70,W/2-ORB().rx-150),735,.62]:[42,772,.4];
const FC=()=>largo()?[W-105,775,.72]:[W-60,782,.47]; // foguete dentro do cenário
const LC=()=>largo()?[86,84,.5]:[56,62,.36];
function vai(fase){E.fase=fase;E.t=0;E.c=0}
function voa(p,s,seg_=.9){E.de={...E.f};E.pa={x:p[0],y:p[1],s};E.vt=0;E.vd=seg_}
function comeca({terra,foguete,volta}){prepara(D);medeTela();E={fase:'entra',t:0,c:0,sel:-1,selT:-9,now:0,volta,terra,f:{x:foguete.x,y:foguete.y,s:foguete.s,a:foguete.a||0},vt:1,vd:0,brilho:[...Array(8)].map(()=>0),parado:0,pisca:2,oi:false,px:0,pt:0};
 raiz.style.display='block';ult=performance.now();cancelAnimationFrame(raf);raf=requestAnimationFrame(passo);D.X.freia?.();D.uivo(0,1.1,320,1100,.12,6,18)}
function sai(){para_ronco(.3);ded=null;cancelAnimationFrame(raf);cala();desliga();el.mVi.style.visibility='hidden';raiz.style.display='none';const v=E.volta;E=null;v()}
function medeTela(){W=innerWidth/(innerHeight/800);sv.setAttribute('viewBox',`0 0 ${W} 800`)}
function escolhe(i,now){const [x,y]=lugar(i),o=ORB();E.parado=0;
 if(E.sel===i&&now-E.selT>.35){D.X.ideia();cala();vai('vai');E.alvo=i;voa([x,y],.05,1.05);liga_ronco();clearTimeout(relogio);if(api)carregaCena(i);return}
 if(E.sel===i)return;E.sel=i;E.selT=now;E.brilho[i]=now;fala(i);clearTimeout(relogio);relogio=setTimeout(()=>{if(E&&E.fase==='gal'&&E.sel===i){if(api)carregaCena(i)}},380);D.note(520+i*50,0,.14,.14,'sine',900+i*60);
 const d=x>o.x?-1:1;voa([lim(x+d*62*o.s,34,W-34),y+66*o.s],largo()?.42:.3,.7)}
function pintaFog(t,dt){E.vt=Math.min(E.vd,E.vt+dt);const F=E.f;if(E.pa){const k=ease(E.vd?E.vt/E.vd:1),a=E.de,b=E.pa,arco=Math.sin(k*Math.PI);const nx=mix(a.x,b.x,k),ny=mix(a.y,b.y,k)-arco*46;const dx=nx-F.x,dy=ny-F.y;F.x=nx;F.y=ny;F.s=mix(a.s,b.s,k);const alvo=k<.98&&Math.hypot(dx,dy)>.6?lim(Math.atan2(dx,-dy)*57.3,-75,75):0;F.a+=(alvo-F.a)*Math.min(1,dt*9)}
 const mov=E.vt<E.vd;tf('mFog',`translate(${F.x} ${F.y+Math.sin(t*2.6)*(mov?0:6)}) rotate(${F.a+(mov?0:Math.sin(t*1.9)*4)}) scale(${F.s})`);tf('mFF',`scale(${.8+R()*.35} ${(mov?1.15:.42)*(.75+R()*.5)})`)}
function rosto(now){const v=volume(),b=E.boca=mix(E.boca||0,v,.45),h=8+b*46,d=`M-36 40Q0 ${50-b*4} 36 40Q${32-b*3} ${44+h} 0 ${46+h}T-36 40z`;for(const i of['tM','tCp','tB'])el[i].setAttribute('d',d);el.tL.setAttribute('cy',56+h);
 if(now>E.pisca)E.pisca=now+(E.piscou?2+R()*3:.13),E.piscou=!E.piscou;show('tO',!E.piscou);show('tF',!!E.piscou);const f=E.f,o=ORB(),x=lim((f.x-o.x)/180,-1,1)*8,y=lim((f.y-o.y)/220,-1,1)*9;tf('tP',`translate(${x} ${y})`);return b}
function iris(q,x,y){const m=Math.hypot(W,800),r=Math.max(0,m*q*q);show('mIris',q<1);if(q<1)el.mIris.setAttribute('d',`M-10-10H${W+10}V810H-10Z`+(r>1?`M${x-r} ${y}a${r} ${r} 0 1 0 ${r*2} 0a${r} ${r} 0 1 0 ${-r*2} 0Z`:''))}
function placa(i,k){const [x,y]=lugar(i),o=ORB(),w=PLAN[i].n.length*15.5+44,e=(largo()?1.1:.88)*k,X=lim(x,w*e/2+8,W-w*e/2-8);show('mPlaca',k>.02);if(k<=.02)return;el.mPlT.textContent=PLAN[i].n;el.mPlF.setAttribute('d',`M${-w/2+12}-25H${w/2-12}q12 0 12 12V13q0 12-12 12H${-w/2+12}q-12 0-12-12V-13q0-12 12-12z`);tf('mPlaca',`translate(${X} ${Math.min(772,y+62*o.s)}) scale(${e})`)}
function galaxia(now,ent=1){const o=ORB();show('mGal',true);show('mLuC',false);el.mE1.setAttribute('opacity',.6+.4*Math.sin(now*2.4));el.mE2.setAttribute('opacity',.6-.4*Math.sin(now*2.4));
 const b=rosto(now),e=E.terra,k=ease(seg(ent,0,.62)),x=mix(e.x,o.x,k),y=mix(e.y,o.y,k),r=mix(e.r,o.r,k)*(1+(ent<1?.35*Math.sin(k*Math.PI):0))*(1+b*.04);tf('mTer',`translate(${x} ${y+Math.sin(now*1.6)*5}) rotate(${Math.sin(now*1.2)*4}) scale(${r/100})`);
 for(const q of['cx','cy','rx','ry'])el.mOrb.setAttribute(q,{cx:o.x,cy:o.y+16,rx:o.rx,ry:o.ry}[q]);el.mOrb.setAttribute('opacity',.7*seg(ent,.6,1));
 for(let i=0;i<8;i++){const [px,py]=lugar(i),z=ent<1?mola(Math.max(0,(ent-.45-i*.05)*4))*(ent>.45+i*.05):1,s=E.sel===i,d=now-E.brilho[i],p=d<1?.2*Math.exp(-d*5)*Math.cos(d*20):0;tf('mP'+i,`translate(${mix(x,px,Math.min(1,z))} ${mix(y,py,Math.min(1,z))+Math.sin(now*1.7+i)*5}) rotate(${Math.sin(now*(s?5:1.3)+i)*(s?8:4)}) scale(${o.s*z*(s?1.2:1)*(1+p)} ${o.s*z*(s?1.2:1)*(1-p)})`)}
 const l=luaP(),lz=mola(Math.max(0,(ent-.7)*4))*(ent>.7);tf('mLua',`translate(${l[0]} ${l[1]+Math.sin(now*1.4)*4}) rotate(${Math.sin(now)*6}) scale(${l[2]*lz*(1+.05*Math.sin(now*3))})`)}
function passo(ms){if(!E)return;const now=ms/1000,dt=Math.min(.05,(ms-ult)/1000);ult=ms;E.now=now;E.t+=dt;E.parado+=dt;const t=E.t,F=E.fase;show('mMao',false);
 if(F==='entra'){galaxia(now,seg(t,0,2.1));placa(0,0);if(!E.c&&t>.05){E.c=1;const v=vagaFog();voa(v,v[2],1.5)}if(E.c===1&&t>1.05){E.c=2;D.X.tada()}if(E.c===2&&t>1.7){E.c=3;fala(E.oi?8:9);E.oi=true}if(t>=2.1){vai('gal')}iris(1,0,0)}
 else if(F==='gal'){galaxia(now);if(E.sel>=0)placa(E.sel,mola(now-E.selT));else placa(0,0);iris(1,0,0);
  // sem tocar por um tempo: a mãozinha mostra o que fazer
  // criança parada: a Terra chama "Oi, você está aí?" aos 8 s e depois a cada 16 s
  if(E.parado<8)E.chama=8;else if(E.parado>=E.chama&&!fonte){E.chama=E.parado+16;fala(10)}
  if(E.parado>5){const i=E.sel>=0?E.sel:Math.floor(now/2.4)%8,[x,y]=lugar(i),q=now*1.4%1;show('mMao',true);tf('mMao',`translate(${x+8} ${y+20}) scale(${.8-Math.sin(q*TAU)*.08})`);el.mMaoC.setAttribute('r',18+q*34);el.mMaoC.setAttribute('opacity',1-q)}}
 else if(F==='vai'){const [x,y]=lugar(E.alvo);galaxia(now);placa(E.alvo,1-seg(t,0,.3));iris(1-seg(t,.7,1.25),x,y);
  if(E.falhou){para_ronco();E.falhou=false;E.vi=false;el.mVi.style.visibility='hidden';el.mSv.style.visibility='';fecha();const v=vagaFog();E.sel=-1;vai('volta');E.f={x:v[0],y:v[1],s:v[2],a:0};E.pa=null}
  else if(t>1.3&&pronta!==E.alvo&&!E.falhou){if(!E.vi){E.vi=true;el.mVi.style.visibility='visible';el.mSv.style.visibility='hidden';const i=E.alvo;setTimeout(()=>{if(E&&E.fase==='vai'&&E.alvo===i)carregaCena(i)},150)}}
  else if(t>1.3){E.vi=false;el.mVi.style.visibility='hidden';para_ronco(1.3);el.mSv.style.visibility='';chama('som_capa',100);medeCena(E.alvo);const c=FC();E.f={x:-80,y:500,s:c[2]*.7,a:60};voa(c,c[2],1.5);show('mGal',false);show('mLuC',true);C.x=0;C.pan=C.mx>40?1:0;E.parado=0;vai('cena');D.X.desce?.()}}
 else if(F==='cena'){const l=LC(),c=FC();placa(0,0);iris(seg(t,0,.7),W/2,400);tf('mLuC',`translate(${l[0]} ${l[1]+Math.sin(now*1.4)*4}) rotate(${Math.sin(now)*6}) scale(${l[2]*mola(Math.max(0,t-.6))*(1+.05*Math.sin(now*3))+.001})`);
  if(C.pan){const k=ease(seg(t,.8,4.8));C.x=C.mx*(k<.5?k*2:mix(1,.5,(k-.5)*2));poeCam();if(t>4.8)C.pan=0}
  if(E.parado>9&&E.parado%6<2.6){const q=now*1.4%1;show('mMao',true);tf('mMao',`translate(${c[0]+4} ${c[1]-90*c[2]}) scale(.8)`);el.mMaoC.setAttribute('r',18+q*34);el.mMaoC.setAttribute('opacity',1-q)}}
 else if(F==='sobe'){iris(1-seg(t,.45,1),W/2,400);if(t>1.05){fecha();const o=ORB();if(E.rumo==='lua'){return sai()}const [x,y]=lugar(E.alvo);E.f={x,y,s:.05,a:0};const v=vagaFog();voa(v,v[2],1.2);E.sel=-1;vai('volta');fala(8)}}
 else if(F==='volta'){galaxia(now);placa(0,0);const [x,y]=E.alvo>=0?lugar(E.alvo):[W/2,400];iris(seg(t,0,.7),x,y);if(t>.8){E.parado=0;vai('gal')}}
 else if(F==='lua'){const l=luaP();galaxia(now);placa(0,0);iris(1-seg(t,.75,1.25),l[0],l[1]);if(t>1.3)return sai()}
 pintaFog(now,dt);raf=requestAnimationFrame(passo)}

/* ---------- dedos ---------- */
let ded=null;
function liga(){
 raiz.addEventListener('pointerdown',e=>{if(!e.isTrusted)return;e.preventDefault();D.acorda();if(!E||ded)return;C.pan=0;ded={id:e.pointerId,x:e.clientX,y:e.clientY,cx:C.x,cy:C.y,m:false};E.parado=0});
 raiz.addEventListener('pointermove',e=>{if(!e.isTrusted)return;if(!ded||e.pointerId!==ded.id||!E||E.fase!=='cena')return;const dx=e.clientX-ded.x,dy=e.clientY-ded.y;if(!ded.m&&Math.hypot(dx,dy)>16)ded.m=true;if(ded.m){C.pan=0;C.x=lim(ded.cx-dx,0,C.mx);C.y=lim(ded.cy-dy,0,C.my);poeCam()}});
 raiz.addEventListener('pointerup',e=>{if(!e.isTrusted||!ded||e.pointerId!==ded.id)return;const d=ded;ded=null;if(!E||(d.m&&E.fase==='cena'))return;toca(d.x,d.y)});
 raiz.addEventListener('pointercancel',e=>{if(ded&&e.pointerId===ded.id)ded=null});
 addEventListener('resize',()=>{if(!E)return;medeTela();if(E.fase==='cena'){medeCena(C.i);const c=FC();E.f={x:c[0],y:c[1],s:c[2],a:0};E.pa=null}else if(E.fase==='gal'){const v=vagaFog();E.f={x:v[0],y:v[1],s:v[2],a:0};E.pa=null}});
 document.addEventListener('visibilitychange',()=>{if(api)try{document.hidden?api.suspend():api.resume()}catch{}})}
function toca(X,Y){const k=innerHeight/800,x=X/k,y=Y/k,now=performance.now()/1000,perto=(p,r)=>Math.hypot(x-p[0],y-p[1])<r;
 if(E.fase==='gal'){const o=ORB();let m=-1,b=1e9;for(let i=0;i<8;i++){const p=lugar(i),d=Math.hypot(x-p[0],y-(p[1]-22*o.s));if(d<b){b=d;m=i}}
  const l=luaP();if(perto(l,Math.max(56,100*l[2]+14))&&Math.hypot(x-l[0],y-l[1])<b){D.X.vai();D.X.motor(1.4);cala();voa(l,.05,1.1);vai('lua');return}
  if(b<78*o.s)return escolhe(m,now);if(perto([o.x,o.y],o.r)){fala(8);E.sel=-1}}
 else if(E.fase==='cena'&&E.t>.7){const c=FC(),l=LC();
  if(Math.abs(x-c[0])<105*c[2]+10&&y>c[1]-350*c[2]-8){D.X.vai();D.X.motor(1.2);D.X.sobe();E.rumo='mundos';voa([c[0],-260],c[2],1);vai('sobe')}
  else if(perto(l,Math.max(54,100*l[2]+10))){D.X.vai();D.X.motor(1.2);E.rumo='lua';voa(l,.05,.95);vai('sobe')}
  else clicaCena(X,Y)}}
return{prepara,comeca,esquece:()=>{if(!E)desliga()},get ativa(){return!!E},get _(){return{E,C,lugar,luaP,FC,LC,ORB,get P(){return P},get pronta(){return pronta},clicaCena}}}
})();
