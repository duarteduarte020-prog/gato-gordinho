/* Fase da macieira: 30 maçãs para cortar e depois o navio pirata. Isolada, em canvas próprio.
   O jogo principal só usa Macieira.arte (roupa de pirata), Macieira.prepara, Macieira.comeca e recebe volta()/fim(). */
const Macieira=(()=>{
'use strict';
const MACAS=30,GOLPES=50,H=800,N='#1b2148',L='#4a2418';
const R=Math.random,TAU=Math.PI*2,mix=(a,b,k)=>a+(b-a)*k,lim=(v,a,b)=>v<a?a:v>b?b:v,seg=(t,a,b)=>lim((t-a)/(b-a),0,1),ease=k=>k*k*(3-2*k);
const mola=t=>t<=0?0:t>1.2?1:1-Math.exp(-t*7)*Math.cos(t*15);
let D=null,cv,g,W=400,K=1,spr={},pronto=null,E=null,raf=0,ultimo=0,dedos=new Map(),lento=0,qual=1,cen={};

/* ---------- desenhos ---------- */
const CSS='<style>.o{stroke:#4a2418;stroke-width:7;stroke-linejoin:round;stroke-linecap:round}.l{fill:none;stroke:#4a2418;stroke-width:7;stroke-linecap:round;stroke-linejoin:round}.n{stroke:#1b2148;stroke-width:7;stroke-linejoin:round;stroke-linecap:round}</style>';
const estrela=(r,q=.45,n=5)=>[...Array(n*2)].map((_,i)=>{const a=i*Math.PI/n-Math.PI/2,k=i%2?r*q:r;return(i?'L':'M')+(k*Math.cos(a)).toFixed(1)+' '+(k*Math.sin(a)).toFixed(1)}).join('')+'Z';
function sprite(nome,[x,y,w,h],s,corpo){return new Promise(ok=>{const px=Math.min(3,innerHeight/H*Math.min(devicePixelRatio||1,2)*s),cw=Math.max(2,Math.ceil(w*px)),ch=Math.max(2,Math.ceil(h*px)),im=new Image(),c=document.createElement('canvas');c.width=cw;c.height=ch;
 im.onload=()=>{try{c.getContext('2d').drawImage(im,0,0,cw,ch)}catch{}spr[nome]={c,x,y,w,h};ok()};im.onerror=()=>{spr[nome]={c,x,y,w,h};ok()};
 im.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="${cw}" height="${ch}" viewBox="${x} ${y} ${w} ${h}">${CSS}${corpo}</svg>`)})}
// roupa de pirata, nas medidas do gato em pé (o chapéu usa as medidas da cabeça)
const arte={
 camisa:'<path d="M0-166C52-166 66-116 62-84H-62C-66-116-52-166 0-166z" fill="#fff" class="o"/><path d="M-57-128H57M-63-103H63" stroke="#4db5ff" stroke-width="13"/><path d="M-22-164Q-30-120-24-62L-60-66Q-74-120-40-156zM22-164Q30-120 24-62L60-66Q74-120 40-156z" fill="#c22f3b" class="o"/><path d="M-64-84Q0-68 64-84L62-62Q0-46-62-62z" fill="#5a3218" class="o"/><path d="M-15-80H15V-54H-15z" fill="#ffc928" class="o" style="stroke-width:6"/>',
 espada:'<g transform="translate(95 -88) rotate(38)"><path d="M-11-22Q-20-120 40-196 38-96 15-22z" fill="#eef5ff" class="o"/><path d="M3-34Q2-110 28-160" stroke="#a9c4e8" stroke-width="7" fill="none" stroke-linecap="round"/><path d="M-6 4h14v30H-6z" fill="#5a3218" class="o" style="stroke-width:6"/><path d="M-32-20Q0-40 36-22L30-4Q0-18-26-2z" fill="#ffc928" class="o" style="stroke-width:6"/><circle cx="1" cy="40" r="9" fill="#ffc928" class="o" style="stroke-width:5"/></g>',
 chapeu:'<path d="M54 120Q200 58 346 120L340 78Q200 26 60 78z" fill="#e5303c" class="o"/><path d="M12 92Q22 14 112 30 134-62 200-62T288 30Q378 14 388 92 300 50 200 50T12 92z" fill="#2b2f55" class="o"/><path d="M22 74Q104 36 200 36T378 74" stroke="#ffc928" stroke-width="11" fill="none" stroke-linecap="round"/><g fill="#fff"><path d="M-30 14L34 44M30 14L-34 44" transform="translate(200 -24)" stroke="#fff" stroke-width="10" stroke-linecap="round"/><path d="M172-14L170-46 188-34Q200-38 212-34L230-46 228-14Q226 10 200 12T172-14z" stroke="#4a2418" stroke-width="5" stroke-linejoin="round"/></g><circle cx="189" cy="-14" r="6" fill="#4a2418"/><circle cx="211" cy="-14" r="6" fill="#4a2418"/><path d="M286 118Q318 126 346 146M214 118Q140 96 58 122" class="l" style="stroke-width:9"/><path d="M206 112Q250 88 292 116 296 176 250 190 204 178 206 112z" fill="#2b2f55" class="o"/><path d="M222 124Q240 112 258 114" stroke="#6b71a8" stroke-width="7" fill="none" stroke-linecap="round"/>'};
const PERNA=x=>`<path d="M${x}-56V-20" stroke="${L}" stroke-width="50" stroke-linecap="round"/><path d="M${x}-56V-20" stroke="#ff9a3d" stroke-width="37" stroke-linecap="round"/>`,BOTA='<path d="M-62 0Q-64-28-34-28-6-28-6 0z" fill="#fff3dc" class="o"/>';
const CORPO=`<path d="M44-50C94-42 110-84 96-116" stroke="${L}" stroke-width="34" fill="none" stroke-linecap="round"/><path d="M44-50C94-42 110-84 96-116" stroke="#ff9a3d" stroke-width="22" fill="none" stroke-linecap="round"/>${PERNA(-28)}${PERNA(28)}${BOTA}<g transform="scale(-1 1)">${BOTA}</g><path d="M0-168C54-168 70-116 64-76 58-40 30-36 0-36S-58-40-64-76C-70-116-54-168 0-168z" fill="#ff9a3d" class="o"/>`+arte.camisa;
const BRACO=`<path d="M52-136L90-94" stroke="${L}" stroke-width="46" stroke-linecap="round" fill="none"/><path d="M52-136L90-94" stroke="#ff9a3d" stroke-width="33" stroke-linecap="round" fill="none"/>`,PATA='<circle cx="95" cy="-88" r="19" fill="#fff3dc" class="o"/>';
// maçãs: inteira e as duas metades (corte na vertical)
const CORES=[['#ff4452','#c81f35','#ff9a9f'],['#7fd43f','#4c9f2b','#cdf59b'],['#ffc72e','#e08a10','#fff0a0']];
const CASCA='M0-34C-20-52-58-42-56-2-54 36-26 56-8 52-3 50 3 50 8 52 26 56 54 36 56-2 58-42 20-52 0-34z';
const macaS=([c,e,b])=>`<clipPath id="q"><path d="${CASCA}"/></clipPath><path d="${CASCA}" fill="${c}" class="o"/><path clip-path="url(#q)" d="M34-60Q56 20-20 60H70V-60z" fill="${e}"/><path d="M-38-14Q-38-30-24-34" stroke="${b}" stroke-width="11" fill="none" stroke-linecap="round"/><path d="${CASCA}" fill="none" class="o"/><path d="M0-32Q-2-54 8-66" class="l" style="stroke-width:9"/><path d="M8-52Q22-80 52-70 42-42 8-52z" fill="#5fc046" class="o" style="stroke-width:6"/>`;
const metadeS=([c,e],d)=>`<g transform="scale(${d} 1)"><path d="M0-34C20-52 58-42 56-2 54 36 26 56 8 52 5 51 2 50 0 50z" fill="${d>0?e:c}" class="o"/><path d="M0-25C16-38 44-32 43-2 41 26 22 42 8 40 5 39 2 39 0 39z" fill="#fff6d6"/><path d="M4-12Q22-8 20 8 16 22 4 20z" fill="#f2dfa4"/><path d="M8-4q8 2 5 13-9-3-5-13z" fill="#5a3218"/><path d="M0-34V50" class="l" style="stroke-width:6"/></g>`;
// barco: contorno azul-marinho, casco de madeira, molduras douradas
const CASCO='M-176-206Q-158-150-100-146H96Q152-152 178-226L198-206Q196-74 130-6 82 32 0 32T-128-6Q-194-74-194-190z';
const OURO=(d,w=11)=>`<path d="${d}" stroke="${N}" stroke-width="${w+9}" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" stroke="#ffbf2e" stroke-width="${w}" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
const PORTA=x=>`<path d="M${x-31}-113H${x+31}V-51H${x-31}z" fill="#ffbf2e" class="n" style="stroke-width:6"/><path d="M${x-20}-102H${x+20}V-62H${x-20}z" fill="#241228" class="n" style="stroke-width:5"/><path d="M${x-26}-108H${x+18}" stroke="#ffeaa0" stroke-width="4" stroke-linecap="round"/>`;
const CASCOS=`<clipPath id="k"><path d="${CASCO}"/></clipPath><path d="${CASCO}" fill="#7a4526" class="n"/><g clip-path="url(#k)"><path d="M200-240V40H-120Q90 20 130-60T160-240z" fill="#5c3019"/><path d="M-200-22Q0 26 200-22V60H-200z" fill="#4a2513"/><path d="M-200-118H200M-190-84H190M-190-48H190M-160-14Q0 6 160-14" stroke="#3c1d10" stroke-width="5" fill="none"/><path d="M-150-118V-84M-46-84V-48M120-84V-48M44-118V-84M-108-48V-12M52-48V-6M-6-146V-118" stroke="#3c1d10" stroke-width="5"/><path d="M-178-104H-130M-172-66H-128M66-36H110M-66-30H-30" stroke="#a5683c" stroke-width="5" stroke-linecap="round"/></g>${PORTA(-88)}${PORTA(0)}${PORTA(88)}<path d="${CASCO}" fill="none" class="n"/>`
 +OURO('M-184-204Q-162-140-100-136H96Q158-142 188-224')+OURO('M-164-46Q-140-22-96-12M164-46Q140-22 96-12',8)+OURO('M-44-10Q0 0 44-10',8)
 +`<path d="M-184-204q-26-2-24-24 4-18 22-14 14 6 6 18" stroke="${N}" stroke-width="18" fill="none" stroke-linecap="round"/><path d="M-184-204q-26-2-24-24 4-18 22-14 14 6 6 18" stroke="#ffbf2e" stroke-width="9" fill="none" stroke-linecap="round"/><path d="M188-224q28-4 24-28-6-18-24-12-14 8-4 18" stroke="${N}" stroke-width="18" fill="none" stroke-linecap="round"/><path d="M188-224q28-4 24-28-6-18-24-12-14 8-4 18" stroke="#ffbf2e" stroke-width="9" fill="none" stroke-linecap="round"/><path d="M0 28L-20 6 0-16 20 6z" fill="#ff4f5e" class="n" style="stroke-width:6"/><path d="M-8 4L0-5" stroke="#ffc2c4" stroke-width="5" stroke-linecap="round"/>`;
const BARB=(c,e,b)=>`<path d="M24 34Q-8-6-22-62-36-116-104-146-88-108-90-84-116-82-136-60-104-46-98-20-118-10-130 14-60 52 20 62z" fill="${c}" class="n"/><path d="M18 40Q-40 30-98-20-118-10-130 14-60 52 20 62z" fill="${e}"/><path d="M4 22Q-46-22-86-88M4 36Q-50 12-100-24" stroke="${N}" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M-32-70Q-46-104-76-124" stroke="${b}" stroke-width="8" fill="none" stroke-linecap="round"/><path d="M24 34Q-8-6-22-62-36-116-104-146-88-108-90-84-116-82-136-60-104-46-98-20-118-10-130 14-60 52 20 62z" fill="none" class="n"/>`;
const MASTRO=`<path d="M-13-130V-512H13V-130z" fill="#5c3019" class="n"/><path d="M-5-140V-500" stroke="#8a5430" stroke-width="5"/><path d="M-20-168H20V-150H-20z" fill="#ffbf2e" class="n" style="stroke-width:6"/><circle cy="-520" r="15" fill="#ffbf2e" class="n" style="stroke-width:6"/>`;
const VERGA=`<path d="M-140-470H140V-448H-140z" fill="#5c3019" class="n"/><path d="M-130-463H120" stroke="#8a5430" stroke-width="5"/><path d="M-154-474h20v30h-20z" fill="#ffbf2e" class="n" style="stroke-width:6"/><path d="M-74-474h12v30h-12zM62-474h12v30h-12z" fill="#f3e2c4" class="n" style="stroke-width:5"/>`;
const CHIFRE='<path d="M-17-10Q-10-66 44-104 40-40 19-6z" fill="#fff" class="n"/><path d="M6-14Q22-46 38-84 38-36 19-6z" fill="#cfd8f0"/><path d="M-8-34L16-24M2-56L25-46" stroke="#1b2148" stroke-width="4" stroke-linecap="round"/><path d="M-17-10Q-10-66 44-104 40-40 19-6z" fill="none" class="n"/><path d="M-25-14Q0-24 27-10L23 14Q0 6-23 12z" fill="#ffbf2e" class="n" style="stroke-width:6"/>';
function prepara(d){D=d;return pronto||(pronto=(async()=>{try{await document.fonts.load('800 40px "Baloo 2"')}catch{}
 const P=[],add=(...a)=>P.push(sprite(...a));
 add('corpo',[-100,-180,220,190],.72,CORPO);
 add('bD',[-40,-270,340,320],.72,`<g transform="translate(-52 136)">${BRACO}${arte.espada}${PATA}</g>`);
 add('bE',[-40,-40,110,110],.72,`<g transform="translate(-52 136)">${BRACO}${PATA}</g>`);
 for(const f of['pirata','feliz','susto','amor','tonto'])add('cab_'+f,[-130,-390,260,250],.72,`<g transform="translate(0 -232) scale(.62) translate(-200 -165)">${d.cabeca(f)}${arte.chapeu}</g>`);
 CORES.forEach((c,i)=>{add('m'+i,[-66,-90,132,152],1,macaS(c));add('e'+i,[-66,-60,74,122],1,metadeS(c,-1));add('d'+i,[-8,-60,74,122],1,metadeS(c,1))});
 add('gota',[-14,-18,28,36],1,'<path d="M0-14Q12 2 10 8 6 15 0 15T-10 8Q-12 2 0-14z" fill="#fff3b8" stroke="#d9a441" stroke-width="3.500"/>');
 add('mancha',[-80,-70,160,140],.8,'<path d="M-10-46Q14-66 26-38 60-44 56-10 76 10 44 24 44 56 10 44-14 64-30 38-64 40-54 8-76-14-44-26-44-54-10-46z" fill="#fff0ae"/><circle cx="64" cy="-34" r="8" fill="#fff0ae"/><circle cx="-62" cy="46" r="7" fill="#fff0ae"/>');
 add('folha',[-26,-18,52,36],1.2,'<path d="M-20 4Q-6-18 20-8 10 16-20 4z" fill="#6cc24a" class="o" style="stroke-width:4.500"/><path d="M-12 2Q2-2 12-5" class="l" style="stroke-width:3"/>');
 ['#ff5f6d','#ffb01f','#6fe05a','#4db5ff','#d08bff'].forEach((c,i)=>add('p'+(i+1),[-9,-9,18,18],1.6,`<circle r="7" fill="${c}" stroke="${L}" stroke-width="2.500"/>`));
 add('p0',[-12,-12,24,24],2,`<path d="${estrela(10)}" fill="#ffd12e" stroke="${L}" stroke-width="2.500" stroke-linejoin="round"/>`);
 const puff=c=>`<path d="M-20 18a14 14 0 0 1-2-27 17 17 0 0 1 30-13 16 16 0 0 1 20 17 13 13 0 0 1-6 23z" fill="${c}" class="o" style="stroke-width:4"/>`;
 add('puff',[-34,-30,68,60],2.2,puff('#fff'));add('fumo',[-34,-30,68,60],2.2,puff('#6d6480'));
 add('bum',[-64,-64,128,128],2.6,`<path d="${estrela(58,.6,9)}" fill="#ff7a2e" class="o" style="stroke-width:5"/><path d="${estrela(40,.6,9)}" fill="#ffe34d"/><circle r="14" fill="#fff"/>`);
 add('fogo',[-30,-52,60,64],1.2,'<path d="M0-46Q26-20 20 0 12 10 0 10T-20 0Q-24-14-10-22-8-34 0-46z" fill="#ff7a2e" class="o" style="stroke-width:5"/><path d="M1-20Q12-8 8 1 0 8-8 1-10-8 1-20z" fill="#ffe34d"/>');
 add('casco',[-226,-284,452,330],1.05,CASCOS);
 const Z='L-10-150 14-110-16-70 12-30-8 50';
 add('cascoE',[-226,-284,260,346],1.05,`<clipPath id="z"><path d="M-240-300H0${Z}L-240 60z"/></clipPath><g clip-path="url(#z)">${CASCOS}</g><path d="M0-146${Z}" class="n" fill="none"/>`);
 add('cascoD',[-34,-284,260,346],1.05,`<clipPath id="z"><path d="M240-300H0${Z}L240 60z"/></clipPath><g clip-path="url(#z)">${CASCOS}</g><path d="M0-146${Z}" class="n" fill="none"/>`);
 add('barbA',[-146,-156,180,228],1.05,BARB('#2f8df0','#1f62c4','#a6dcff'));add('barbV',[-146,-156,180,228],1.05,BARB('#f0404c','#b9243a','#ffb0ac'));
 add('mastro',[-32,-546,64,430],1,MASTRO);add('verga',[-166,-486,326,56],1,VERGA);add('chifre',[-34,-114,90,136],1.1,CHIFRE);
 add('canhao',[-28,-28,56,56],1.1,`<circle r="21" fill="#77809c" class="n" style="stroke-width:6"/><path d="M-13-8Q-8-16 2-16" stroke="#c9d0e6" stroke-width="5" fill="none" stroke-linecap="round"/><circle r="10.500" fill="#1b1030"/>`);
 add('bala',[-24,-30,48,54],1.3,`<path d="M4-16Q8-26 18-24" class="l" style="stroke:#f3e2c4;stroke-width:5"/><circle r="17" fill="#3a3f63" class="n" style="stroke-width:5"/><circle cx="-6" cy="-6" r="4.500" fill="#fff"/><path d="${estrela(7)}" transform="translate(19 -23)" fill="#ffd12e" stroke="${N}" stroke-width="2"/>`);
 add('tabua',[-40,-14,80,28],1,`<path d="M-34-9H30L36-2 28 9H-30L-36 2z" fill="#7a4526" class="n" style="stroke-width:5"/><path d="M-20 0H14" stroke="#a5683c" stroke-width="4" stroke-linecap="round"/>`);
 add('racha',[-50,-40,100,80],1.1,`<path d="M-38-14L-16-20-8-32 6-14 34-20 22 2 38 20 8 16-6 30-14 10-36 12-24 0z" fill="#241228" class="n" style="stroke-width:5"/><path d="M-20-4L22 8" stroke="#a5683c" stroke-width="9" stroke-linecap="round"/>`);
 add('curativo',[-40,-26,80,52],1.2,`<g transform="rotate(-24)"><rect x="-32" y="-12" width="64" height="24" rx="12" fill="#ffc9a0" class="n" style="stroke-width:5"/><path d="M-9-10h18v20H-9z" fill="#ffe3cc"/><g fill="${N}"><circle cx="-4" cy="-4" r="1.800"/><circle cx="4" cy="4" r="1.800"/></g></g>`);
 add('cuiaT',[-120,-30,240,60],.9,'<ellipse rx="106" ry="19" fill="#fff6d6" class="o"/>');
 add('cuia',[-120,-14,240,130],.9,'<path d="M-106 0Q-108 92 0 98 108 92 106 0 60 21 0 21T-106 0z" fill="#ff4452" class="o"/><path d="M106 0Q108 92 0 98 70 72 74 14z" fill="#c81f35"/><path d="M-80 32Q-74 58-52 70" stroke="#ff9a9f" stroke-width="11" fill="none" stroke-linecap="round"/><path d="M-106 0Q-108 92 0 98 108 92 106 0 60 21 0 21T-106 0z" fill="none" class="o"/>');
 add('dedo',[-44,-20,96,104],1.1,`<path d="M-9 34V2a9 9 0 0 1 18 0v20l20 6q9 3 8 12l-5 24q-2 11-14 11H4q-9 0-14-7L-24 50q-3-8 5-8z" fill="#ffd9b8" class="o" style="stroke-width:6"/>`);
 await Promise.all(P)})())}

/* ---------- cenários prontos ---------- */
// moita de folhas em traço de desenho animado
function moita(z,x,y,r,c,b){const q=[];for(let i=0;i<8;i++){const a=i/8*TAU+x;q.push([x+Math.cos(a)*r*.62,y+Math.sin(a)*r*.5,r*(.44+.1*Math.sin(i*3+y))])}q.push([x,y,r*.66]);
 for(const[k,cor]of[[5,L],[0,c]]){z.fillStyle=cor;z.beginPath();for(const[a,d,e]of q){z.moveTo(a+e+k,d);z.arc(a,d,e+k,0,TAU)}z.fill()}
 z.strokeStyle=b;z.lineWidth=6;z.lineCap='round';for(const[a,d,e]of q.slice(4,8)){z.beginPath();z.arc(a,d,e*.68,Math.PI*1.1,Math.PI*1.55);z.stroke()}}
function tela1(w,f){const c=document.createElement('canvas');c.width=Math.ceil(w*K);c.height=Math.ceil(H*K);const z=c.getContext('2d');z.setTransform(K,0,0,K,0,0);f(z);return c}
function tela(){const iw=innerWidth,ih=innerHeight,q=Math.min(devicePixelRatio||1,1.75)*qual;cv.width=Math.round(iw*q);cv.height=Math.round(ih*q);K=cv.height/H;W=iw/ih*H;const r=(i,s)=>{const v=Math.sin(i*127.1+s*311.7)*43758.5;return v-Math.floor(v)};
 cen.dentro=tela1(W,z=>{z.fillStyle='#1f6b34';z.fillRect(0,0,W,H);const n=Math.ceil(W/84);
  for(let j=0;j<11;j++)for(let i=0;i<=n;i++)moita(z,i*84+(j%2)*42+r(i,j)*20,j*80+r(j,i)*20,66,j%3?'#27793c':'#2c8443','#3a9650');
  // clareira iluminada, para as maçãs aparecerem bem
  z.fillStyle='#8ddc6a';for(const[k,a]of[[1,.22],[.76,.24],[.52,.28]]){z.globalAlpha=a;z.beginPath();z.ellipse(W/2,H*.44,Math.max(W*.56,250)*k,330*k,0,0,TAU);z.fill()}
  z.globalAlpha=.2;z.fillStyle='#fff7b0';for(let i=0;i<5;i++){const x=W*(.05+i*.24);z.beginPath();z.moveTo(x,-10);z.lineTo(x+40,-10);z.lineTo(x-60,H);z.lineTo(x-170,H);z.fill()}z.globalAlpha=1;
  const galho=(p,w)=>{z.lineCap='round';for(const[c,k]of[[L,14],['#8a4f28',0],['#a5683a',-w*.55]]){z.strokeStyle=c;z.lineWidth=w+k;z.beginPath();const o=k<0?-w*.13:0;z.moveTo(p[0],p[1]+o);z.quadraticCurveTo(p[2],p[3]+o,p[4],p[5]+o);z.stroke()}};
  galho([-40,250,W*.12,300,W*.2,230],24);galho([W+40,330,W*.88,370,W*.82,290],22);galho([-60,H-26,W/2,H-62,W+60,H-20],62)});
 cen.frente=tela1(W+80,z=>{const w=W+80,n=Math.ceil(w/78);for(let i=0;i<=n;i++){moita(z,i*78,-14+r(i,1)*16,58,'#3f9f3a','#6cc24a');moita(z,i*78+30,H+34+r(i,2)*12,54,'#4fae3d','#83d45f')}
  for(let j=1;j<9;j++){moita(z,6+r(j,3)*14,j*92,50,j%2?'#4fae3d':'#3f9f3a','#83d45f');moita(z,w-6-r(j,4)*14,j*92+20,50,j%2?'#3f9f3a':'#4fae3d','#83d45f')}});
 cen.ceu=tela1(W,z=>{const l=z.createLinearGradient(0,0,0,520);l.addColorStop(0,'#4fb8f5');l.addColorStop(.6,'#a9e6ff');l.addColorStop(1,'#ffe9b8');z.fillStyle=l;z.fillRect(0,0,W,H);
  z.fillStyle='#ffd84a';z.strokeStyle=L;z.lineWidth=7;z.beginPath();z.arc(W*.84,190,40,0,TAU);z.fill();z.stroke();z.fillStyle=L;for(const d of[-14,14]){z.beginPath();z.arc(W*.84+d,184,5,0,TAU);z.fill()}z.lineWidth=5;z.lineCap='round';z.beginPath();z.arc(W*.84,190,17,.5,2.64);z.stroke();z.lineWidth=7;
  const nuv=(x,y,s)=>{z.fillStyle='#fff';z.beginPath();for(const[a,b,c]of[[0,0,26],[32,-14,34],[72,-4,28],[100,4,18],[50,8,26]]){z.moveTo(x+(a+c)*s,y+b*s);z.arc(x+a*s,y+b*s,c*s,0,TAU)}z.fill()};nuv(-20,170,.9);nuv(W*.6,120,.7);nuv(W*.24,300,.6);nuv(W-60,330,.8);if(W>700){nuv(W*.42,210,1);nuv(W*.1,420,.8)}
  const ilha=(x,s)=>{z.fillStyle='#6cc24a';z.beginPath();z.ellipse(x,508,86*s,46*s,0,Math.PI,TAU);z.fill();z.stroke();z.strokeStyle='#7a4526';z.lineWidth=10*s;z.beginPath();z.moveTo(x,470);z.quadraticCurveTo(x+10*s,430,x+22*s,410);z.stroke();z.strokeStyle=L;z.lineWidth=5;z.fillStyle='#3f9f3a';for(const a of[-2.7,-1.9,-1,-.2,.5]){z.beginPath();z.ellipse(x+22*s+Math.cos(a)*22*s,410+Math.sin(a)*14*s,26*s,8*s,a,0,TAU);z.fill();z.stroke()}};ilha(W*.06,.8);if(W>700)ilha(W*.9,1.1)})}
/* ---------- pintura ---------- */
const base=()=>g.setTransform(K,0,0,K,0,0);
// desenha uma figura no sistema de coordenadas atual
function f(n,x,y,s=1,a=0,sx=1,sy=1){const o=spr[n];if(!o)return;g.save();g.translate(x,y);if(a)g.rotate(a);g.scale(s*sx,s*sy);g.drawImage(o.c,o.x,o.y,o.w,o.h);g.restore()}
function texto(t,x,y,tam,cor='#fff',s=1,a=0){g.save();g.translate(x,y);g.rotate(a);g.scale(s,s);g.font=`800 ${tam}px "Baloo 2","Trebuchet MS",sans-serif`;g.textAlign='center';g.textBaseline='middle';g.lineJoin='round';const l=g.measureText(t).width;if(l>W-40)g.scale((W-40)/l,(W-40)/l);g.lineWidth=tam*.26;g.strokeStyle=L;g.strokeText(t,0,0);g.fillStyle=cor;g.fillText(t,0,0);g.restore()}
const risco=(p,w,c)=>{g.lineWidth=w;g.strokeStyle=c;g.lineCap='round';g.lineJoin='round';g.beginPath();p();g.stroke()};
function gato(x,y,s,{b=-28,e=14,cara='pirata',sq=0,a=0,ca=0}={}){g.save();g.translate(x,y);if(a){g.translate(0,-180*s);g.rotate(a);g.translate(0,180*s)}g.scale(s*(1+sq),s*(1-sq));
 f('corpo',0,0);f('bE',-52,-136,1,e*Math.PI/180,-1);g.save();g.translate(0,-150);g.rotate(ca);g.translate(0,150);f('cab_'+cara,0,0);g.restore();f('bD',52,-136,1,b*Math.PI/180);g.restore()}
// braço da espada: levanta e desce num golpe rápido
const golpe=(rep=-28)=>{const u=E.t-E.sw;return u<.07?mix(rep,-120,u/.07):u<.16?mix(-120,62,(u-.07)/.09):u<.42?mix(62,rep,ease((u-.16)/.26)):rep};
function meiaLua(x,y,r,a,op){g.save();g.translate(x,y);g.rotate(a);g.globalAlpha=op;g.fillStyle='#fff';g.strokeStyle='#4db5ff';g.lineWidth=5;g.beginPath();g.moveTo(0,-r);g.quadraticCurveTo(r*.95,0,0,r);g.quadraticCurveTo(r*.45,0,0,-r);g.fill();g.stroke();g.restore()}

/* ---------- barco: a vela é o rosto ---------- */
const VT=-452,VB=-196;
function velaPath(t){const o=k=>Math.sin(t*2.6+k)*6;g.beginPath();g.moveTo(-118,VT);g.quadraticCurveTo(0,VT+8,118,VT);g.bezierCurveTo(148+o(0),VT+80,158+o(1.2),VB-76,140+o(2),VB+o(2.6));g.bezierCurveTo(70,VB-30+o(1),-60,VB-26-o(1),-140+o(2.4),VB+o(3.2));g.bezierCurveTo(-156+o(1),VB-76,-148+o(.3),VT+80,-118,VT);g.closePath()}
function vela(t,m){ // m: {dor, tonto, medo, olha:[x,y], pisca, dano}
 g.save();velaPath(t);g.fillStyle='#fffdf4';g.fill();g.save();g.clip();g.fillStyle='#dbe2f6';g.beginPath();g.moveTo(104,VT-10);g.bezierCurveTo(128,VT+90,122,VB-60,84,VB+20);g.lineTo(200,VB+20);g.lineTo(200,VT-10);g.fill();g.beginPath();g.ellipse(0,VB+6,150,26,0,0,TAU);g.fill();
  // dobras em volta dos olhos
  const o=Math.sin(t*2.6)*4;for(const[p,w]of[[()=>{g.moveTo(-112,VT+34);g.quadraticCurveTo(-130+o,VT+90,-108,VT+148)},4],[()=>{g.moveTo(112,VT+40);g.quadraticCurveTo(132+o,VT+96,108,VT+152)},4],[()=>{g.moveTo(-92,-264);g.quadraticCurveTo(-54,-244+o,-18,-262)},4],[()=>{g.moveTo(20,-262);g.quadraticCurveTo(58,-242-o,96,-266)},4],[()=>{g.moveTo(-96,VT+10);g.quadraticCurveTo(-58,VT+26,-24,VT+10)},4],[()=>{g.moveTo(30,VT+10);g.quadraticCurveTo(64,VT+26,98,VT+12)},4]])risco(p,w,'#9aa6cf');
  // a dobra de baixo parece um sorrisinho torto; com medo, ela treme
  if(!(m.boca>.05))risco(()=>{if(m.medo||m.dor){g.moveTo(-38,-226);for(let i=1;i<7;i++)g.lineTo(-38+i*13,-226+(i%2?-8:5)+Math.sin(t*30+i)*1.5)}else{g.moveTo(-40,-236);g.quadraticCurveTo(6,-206+o,46,-240)}},7,N);
  g.restore();
  if(m.dano>=20){g.fillStyle='#e8b06a';g.strokeStyle=N;g.lineWidth=5;g.save();g.translate(-104,-222);g.rotate(-.2);g.fillRect(-17,-15,34,30);g.strokeRect(-17,-15,34,30);g.setLineDash([5,5]);g.lineWidth=3;g.strokeRect(-23,-21,46,42);g.restore()}
  if(m.dano>=32){g.fillStyle='#4fb8f5';g.beginPath();g.moveTo(92,-300+44);g.lineTo(112,-250);g.lineTo(104,-236);g.lineTo(118,-222);g.lineTo(94,-226);g.lineTo(84,-240);g.closePath();g.fill();g.strokeStyle=N;g.lineWidth=5;g.lineJoin='round';g.stroke()}
  velaPath(t);g.lineWidth=7;g.strokeStyle=N;g.lineJoin='round';g.stroke();
 for(const l of[-1,1]){const x=l*52+(l>0?2:0),y=-334,r=l<0?1.06:.97,k=m.pisca;
  if(m.dor){risco(()=>{g.moveTo(x-l*30,y-30);g.lineTo(x+l*24,y);g.lineTo(x-l*30,y+30)},11,N);}
  else{g.save();g.translate(x,y);g.scale(r,r*k);g.beginPath();g.ellipse(0,0,43,56,0,0,TAU);g.fillStyle='#fff';g.fill();g.save();g.clip();g.fillStyle='#d5def5';g.beginPath();g.ellipse(-4,-6,46,58,0,0,TAU);g.rect(60,-70,-140,140);g.fill('evenodd');g.restore();g.beginPath();g.ellipse(0,0,43,56,0,0,TAU);g.lineWidth=7;g.strokeStyle=N;g.stroke();
   if(m.tonto)risco(()=>{for(let i=0;i<46;i++){const a=i*.36+t*5*l,q=i*.82;g[i?'lineTo':'moveTo'](Math.cos(a)*q,Math.sin(a)*q*1.2)}},5.5,N);
   else{const pr=m.medo?7:12.500,px=m.olha[0]*20-l*4,py=m.olha[1]*30;g.fillStyle='#101430';g.beginPath();g.ellipse(px,py,pr,pr*1.25,0,0,TAU);g.fill();g.fillStyle='#fff';g.beginPath();g.arc(px-pr*.3,py-pr*.5,pr*.36,0,TAU);g.fill()}
   g.restore()}
  if(l>0&&m.boca>.05){const k=m.boca*(1+.07*Math.sin(t*46));g.save();g.translate(3,-263);g.scale(.75+.25*k,k);const bo=()=>{g.beginPath();g.moveTo(-42,-30);g.quadraticCurveTo(0,-46,42,-30);g.bezierCurveTo(54,22,30,42,0,42);g.bezierCurveTo(-30,42,-54,22,-42,-30);g.closePath()};bo();g.fillStyle='#8c1d33';g.fill();g.save();g.clip();g.fillStyle='#ff7d95';g.beginPath();g.ellipse(0,40,28,22,0,0,TAU);g.fill();g.fillStyle='#fff';g.fillRect(-18,-46,36,20);g.restore();bo();g.lineWidth=7;g.strokeStyle=N;g.lineJoin='round';g.stroke();g.restore()}
  // sobrancelhas
  const alto=m.medo?-14:m.dor?10:l>0?-10-4*Math.sin(t*1.3):2,inc=m.medo?-13:m.dor?14:l>0?-5:4;risco(()=>{g.moveTo(x-l*34,y-70+alto+inc);g.quadraticCurveTo(x+l*4,y-94+alto,x+l*38,y-68+alto-inc)},13,N)}
 g.restore()}
function barco(b,t){const h=E.hp;g.save();g.translate(b.x,b.y);g.rotate(b.a);g.scale(b.s*(1+b.sq),b.s*(1-b.sq));const w=Math.sin(t*2.1);
 f('barbA',-158,-104,1,.1*w+b.a*-1.6+b.sq*.8);f('barbV',158,-104,1,.1*Math.sin(t*2.1+.6)-b.a*1.6-b.sq*.8,-1);
 f('mastro',0,0);
 // bandeirinha
 g.fillStyle='#ff4f5e';g.strokeStyle=N;g.lineWidth=6;g.lineJoin='round';g.beginPath();g.moveTo(8,-512);g.quadraticCurveTo(36,-524+w*6,62,-506+w*9);g.lineTo(46,-496+w*8);g.lineTo(60,-482+w*9);g.quadraticCurveTo(34,-492+w*5,8,-482);g.closePath();g.fill();g.stroke();
 vela(t,{dor:b.dor>0||b.grito>.12,boca:Math.min(1,(.95-b.grito)*14)*Math.min(1,b.grito*7),medo:h>=40||E.fase==='boom',olha:b.olha,pisca:b.pisca,dano:h});
 f('verga',0,0,1,h>=44?.05:0);f('chifre',136,-466,1.05,.16+w*.02);
 f('casco',0,0);[-88,0,88].forEach((x,i)=>f('canhao',x,-82,1+Math.max(0,b.tiro[i])*.5));
 if(h>=8)f('curativo',-140,-128);if(h>=16)f('racha',142,-120,.62);if(h>=26)f('racha',-44,-30,.6,1);if(h>=36)f('racha',-150,-62,.56,2);
 if(h>=40)for(const[x,y,q]of[[-112,-150,0],[60,-146,2],[128,-160,4]])f('fogo',x,y,.8+.16*Math.sin(t*19+q),Math.sin(t*13+q)*.12);
 g.restore()}
const ONDAS=[['#3aa7e8','#7fd0ff',506,34,9,30],['#2b8fdc','#66bdf8',566,46,12,-44],['#1f78c8','#55a9ee',742,60,12,58]];
function onda(i,t){const[c,b,y,p,a,v]=ONDAS[i],o=((t*v)%(p*2)+p*2)%(p*2),yy=y+Math.sin(t*1.5+i)*5;g.beginPath();g.moveTo(-p*2+o-10,H+20);g.lineTo(-p*2+o,yy);for(let x=-p*2+o;x<W+p*2;x+=p*2){g.quadraticCurveTo(x+p*.5,yy+a*1.6,x+p,yy);g.quadraticCurveTo(x+p*1.5,yy-a*.6,x+p*2,yy)}g.lineTo(W+p*3,H+20);g.closePath();g.fillStyle=c;g.fill();g.lineWidth=6;g.strokeStyle=N;g.stroke();
 g.lineWidth=5;g.strokeStyle=b;g.lineCap='round';g.beginPath();for(let x=-p*2+o,k=0;x<W+p;x+=p*2,k++){g.moveTo(x+p*.4,yy+a+22);g.lineTo(x+p,yy+a+22);if(i===2){g.moveTo(x+p*1.3,yy+74);g.lineTo(x+p*2,yy+74)}}g.stroke()}

/* ---------- sons ---------- */
const GRITO=5;let ai=null;const A={fundo:null,corte:null,ai:null},INI=4.58,PASSO=38.45513;let mus=null;
function abreSons(){return Promise.all(['fundo','corte','ai'].map(n=>A[n]?0:D.abre('maca_'+n).then(b=>{A[n]=b}).catch(()=>{})))}
function musica(on,de=0,t=.12){const c=D.ctx();if(!c)return;if(!on){if(mus){mus.q.gain.setTargetAtTime(0,c.currentTime,t);try{mus.s.stop(c.currentTime+t*6)}catch{}mus=null}return}
 if(mus||!A.fundo)return;const s=c.createBufferSource(),q=c.createGain();s.buffer=A.fundo;s.loop=true;s.loopStart=INI;s.loopEnd=INI+PASSO;q.gain.value=.5;s.connect(q).connect(c.destination);s.start(0,de);mus={s,q}}
// a mesma música segue sem parar das maçãs até o navio; no corte ela só abaixa
const volMus=(v,t)=>{const c=D.ctx();if(c&&mus)mus.q.gain.setTargetAtTime(v,c.currentTime,t)};
const V={
 // grito do navio: se vier outro logo em seguida, recomeça
 grita:()=>{const c=D.ctx();if(!c||!A.ai)return;if(ai)try{ai.stop()}catch{}const s=c.createBufferSource(),q=c.createGain();s.buffer=A.ai;q.gain.value=1.15;s.connect(q).connect(c.destination);s.start();ai=s},
 corta:n=>{D.ruido(0,.09,.3,7000,1800,'bandpass',.8,.005);D.ruido(.03,.12,.32,900,260);D.note(520+n*14,.03,.12,.13,'sine',800+n*18)},
 joga:()=>D.note(200+R()*60,0,.2,.07,'sine',430),
 corteFinal:()=>{const c=D.ctx();if(!c||!A.corte)return D.ruido(0,.7,.5,6000,300,'bandpass');const s=c.createBufferSource(),q=c.createGain();s.buffer=A.corte;q.gain.value=.6;s.connect(q).connect(c.destination);s.start()},
 pose:()=>{D.note(98,0,.7,.3,'triangle',92);D.note(1976,.12,.5,.08,'sine')},
 bate:n=>{D.ruido(0,.08,.26,2600,500,'bandpass');D.note(170+R()*50,0,.13,.3,'triangle',80);D.note(500+n*9,.02,.09,.09,'square',700+n*9)},
 canhao:()=>{D.ruido(0,.3,.38,900,90);D.note(120,0,.22,.3,'triangle',45)},
 defende:()=>{D.note(1750,0,.3,.12,'triangle',1500);D.note(2630,.01,.24,.07,'sine');D.ruido(0,.05,.18,6000,4000,'highpass')},
 ploc:()=>{D.ruido(0,.3,.3,1300,300,'bandpass');D.note(300,.03,.16,.18,'sine',120)},
 pum:g=>{D.ruido(0,g?.6:.26,g?.45:.26,1700,90);D.note(g?130:200,0,g?.4:.18,.26,'triangle',46)},
 medo:()=>D.uivo(0,.5,700,420,.09,16,40),
 vitoria:()=>[[523,0],[523,.14],[523,.28],[659,.42],[784,.62],[659,.8],[784,.94],[1047,1.12]].forEach(([q,a],i)=>{D.note(q,a,i>6?1:.17,.17,'triangle');D.note(q/2,a,i>6?1:.17,.09,'square')}),
 cai:()=>D.uivo(0,.7,1500,420,.1,6,16),voa:()=>D.uivo(0,1,340,1700,.13,9,30)};

/* ---------- estado ---------- */
const novo=()=>({fase:'pomar',t:0,ft:0,n:0,hp:0,ms:[],mt:[],part:[],man:[],num:[],luas:[],balas:[],cai:[],msg:null,prox:.9,sw:-9,gx:W/2,gax:W/2,cara:'pirata',carT:0,treme:0,clar:0,parado:0,gsq:0,gv:0,seq:0,b:{x:W/2,y:560,s:1,a:0,sq:0,vq:0,va:0,dor:0,pisca:1,pt:2,olha:[0,.3],tiro:[0,0,0],ct:3.6}});
function po(x,y,vx,vy,n,v,s=1,gr=0,pe=0){if(E.part.length>(qual<1?90:180))return;E.part.push({x,y,vx,vy,n,t:0,v,s,gr,pe,a:R()*TAU,vr:(R()-.5)*9})}
const diz=(t,cor='#fff',d=1.8,tam=46)=>{E.msg={t,cor,d,tam,i:0}};
const cara=(c,d)=>{E.cara=c;E.carT=d};
function explode(x,y,s,n=9){po(x,y,0,0,'bum',.34,s*.7,.9);for(let i=0;i<n*(qual<1?.5:1);i++){const a=R()*TAU,v=(90+R()*230)*Math.sqrt(s);po(x,y,Math.cos(a)*v,Math.sin(a)*v,'p'+(R()*6|0),.5+R()*.5,1.1*Math.sqrt(s),0,240)}for(let i=0;i<3;i++){const a=R()*TAU;po(x,y,Math.cos(a)*60,Math.sin(a)*60,i?'puff':'fumo',.6+R()*.3,.7*s,.8)}}

/* ---------- maçãs ---------- */
const RM=()=>W<700?.92:1.08,GR=520;
function joga(){const x=mix(Math.max(62,W/2-380),Math.min(W-62,W/2+380),R()),ap=170+R()*210,vy=Math.sqrt(2*GR*(H+70-ap)),T=2*vy/GR,alvo=mix(Math.max(70,W/2-300),Math.min(W-70,W/2+300),R());E.ms.push({x,y:H+70,vx:(alvo-x)/T,vy:-vy,a:R()*TAU,vr:(R()-.5)*3.4,c:R()<.62?0:R()<.5?1:2,s:RM()*(.94+R()*.16)});V.joga()}
function corta(m,an){const i=E.ms.indexOf(m);if(i<0||E.fase!=='pomar')return;E.ms.splice(i,1);E.n++;E.parado=0;const px=-Math.sin(an),py=Math.cos(an);
 // as metades se afastam para os dois lados do corte
 for(const l of[-1,1])E.mt.push({n:(l<0?'e':'d')+m.c,x:m.x,y:m.y,vx:m.vx*.4-px*l*170,vy:Math.min(-60,m.vy*.3)-py*l*170-90,a:an-Math.PI/2,vr:l*(2+R()*2.5),s:m.s});
 for(let k=0;k<(qual<1?6:12);k++){const a=R()*TAU,v=90+R()*240;po(m.x,m.y,Math.cos(a)*v,Math.sin(a)*v-60,'gota',.5+R()*.35,.7+R()*.6,0,620)}for(let k=0;k<3;k++)po(m.x,m.y,(R()-.5)*200,-60-R()*80,'folha',1.1,.9,0,240);
 E.man.push({x:m.x,y:m.y,a:R()*TAU,t:0,s:m.s});if(E.man.length>12)E.man.shift();E.luas.push({x:m.x,y:m.y,a:an,t:0,k:0});E.num.push({x:lim(m.x,60,W-60),y:m.y-70,n:E.n,t:0});
 E.sw=E.t;E.gax=lim(m.x,W/2-Math.min(W*.3,210),W/2+Math.min(W*.3,210));cara(E.n%5?'feliz':'amor',.7);E.gv=-300;V.corta(E.n);
 if(E.n>=MACAS){E.fase='golpe';E.ft=0;E.ms.forEach(q=>q.fim=1);volMus(.07,.12);cara('pirata',0)}}
const perto=(px,py,ax,ay,bx,by)=>{const dx=bx-ax,dy=by-ay,l=dx*dx+dy*dy,k=l?lim(((px-ax)*dx+(py-ay)*dy)/l,0,1):0;return Math.hypot(px-ax-dx*k,py-ay-dy*k)};
/* ---------- navio ---------- */
const escala=()=>Math.min(W*.95/590,.88);
function bate(X,Y){const b=E.b,s=b.s;E.hp++;E.parado=0;
 // toque fora do navio vale também: o golpe vai para o ponto mais perto dele
 const x=lim(X,b.x-170*s,b.x+170*s),y=lim(Y,b.y-440*s,b.y-20*s);E.sw=E.t;E.gax=lim(x,W/2-Math.min(W*.24,190),W/2+Math.min(W*.24,190));
 E.luas.push({x,y,a:(R()-.5)*1.4+(E.hp%2?.7:2.3),t:0,k:1,x0:E.gx,y0:610});if(E.num.length>1)E.num.shift();E.num.push({x:lim(x,60,W-60),y:y-54,n:E.hp,t:0});
 b.vq+=2.4;b.va+=(x<b.x?1:-1)*.9;b.dor=.24;if(E.hp%GRITO===0){b.grito=.95;b.vq+=1.6;E.gritos=(E.gritos||0)+1;V.grita()}E.treme=Math.max(E.treme,.12);V.bate(E.hp);for(let i=0;i<5;i++){const a=R()*TAU,v=120+R()*160;po(x,y,Math.cos(a)*v,Math.sin(a)*v,i%2?'p0':'p2',.45,1.1,0,260)}if(R()<.5)po(x,y,(R()-.5)*260,-190-R()*90,'tabua',1.2,.6,0,700);
 if([10,20,30,40].includes(E.hp)){explode(x,y,1,8);V.pum();cara('amor',1)}if(E.hp===40){V.medo();diz('FALTAM 10!','#ffe34d',1.2,46)}
 if(E.hp>=GOLPES){E.fase='boom';E.ft=0;E.bt=0;E.balas.length=0;musica(false,0,.3);V.medo();cara('susto',9);E.msg=null}}

/* ---------- passo ---------- */
function passo(dt){E.t+=dt;E.ft+=dt;E.parado+=dt;const b=E.b,F=E.fase,t=E.ft;
 if(E.carT>0&&(E.carT-=dt)<=0)E.cara='pirata';E.treme=Math.max(0,E.treme-dt);E.clar=Math.max(0,E.clar-dt*1.6);if(E.msg&&(E.msg.i+=dt)>E.msg.d)E.msg=null;
 const lento=F==='golpe'&&t<.92?.22:1,d=dt*lento;
 for(let i=E.part.length;i--;){const p=E.part[i];p.t+=d;if(p.t>=p.v){E.part[i]=E.part[E.part.length-1];E.part.pop();continue}p.x+=p.vx*d;p.y+=p.vy*d;p.vy+=p.pe*d;p.vx*=1-d*1.4;if(!p.pe)p.vy*=1-d*1.4;p.a+=p.vr*d}
 for(const l of[E.ms,E.mt])for(let i=l.length;i--;){const m=l[i];m.x+=m.vx*d;m.y+=m.vy*d;m.vy+=(l===E.ms?GR:760)*d;m.a+=m.vr*d;if(m.y>H+90&&m.vy>0)l.splice(i,1)}
 for(const l of[E.man,E.luas,E.num])for(const q of l)q.t+=d;E.man=E.man.filter(q=>q.t<2.4);E.luas=E.luas.filter(q=>q.t<.3);E.num=E.num.filter(q=>q.t<.8);
 E.gx+=(E.gax-E.gx)*Math.min(1,dt*9);E.gsq+=E.gv*dt*.01;E.gv+=(-E.gsq*26000-E.gv*12)*dt;E.gsq=lim(E.gsq,-.16,.16);
 // barco: balanço, mola, olhar e piscada
 for(let i=0;i<3;i++){const h=dt/3;b.vq+=(-b.sq*300-b.vq*11)*h;b.sq+=b.vq*h;b.va+=(-b.ro*120-b.va*7)*h||0;b.ro=(b.ro||0)+b.va*h}b.sq=lim(b.sq,-.14,.14);
 b.a=Math.sin(E.t*1.5)*.045+lim(b.ro,-.2,.2);b.dor-=dt;b.grito=Math.max(0,(b.grito||0)-dt);b.pt-=dt;b.pisca=b.pt<.13?Math.max(.08,Math.abs(b.pt-.065)/.065):1;if(b.pt<0)b.pt=1.6+R()*2.6;for(let i=0;i<3;i++)b.tiro[i]=Math.max(0,b.tiro[i]-dt*3.4);
 const lx=lim((E.gx-b.x)/160,-1,1),q=Math.sin(E.t*.9)>.55?[Math.sin(E.t*2.3),-.5]:[lx,.75];b.olha[0]+=(q[0]-b.olha[0])*dt*5;b.olha[1]+=(q[1]-b.olha[1])*dt*5;

 if(F==='pomar'){if(E.t<.9)return;if(!E.ini){E.ini=1;diz('CORTE AS MAÇÃS!','#ffe34d',2.2,50);musica(true)}
  E.prox-=dt;const falta=MACAS-E.n,mx=E.n<4?2:E.n<14?4:5;if((E.prox<=0||!E.ms.length&&E.prox<.5)&&E.ms.length<Math.min(mx,falta+1)){joga();if(E.n>6&&R()<.45&&E.ms.length<Math.min(mx,falta+1))joga();E.prox=E.n<4?1.05:.8-.2*E.n/MACAS}
  // segundo dedo arrastado também corta
  for(const p of dedos.values())p.r=p.r.filter(k=>E.t-k.t<.16)}
 else if(F==='golpe'){E.gax=W/2;
  if(!E.c1&&t>.12){E.c1=1;V.pose()}if(!E.c2&&t>.5){E.c2=1;V.corteFinal()}
  if(!E.foto&&t>.94){E.foto=document.createElement('canvas');E.foto.width=cv.width;E.foto.height=cv.height;pomar();E.foto.getContext('2d').drawImage(cv,0,0);E.part.length=E.mt.length=E.ms.length=E.man.length=E.num.length=0;E.clar=.55;E.treme=.4;D.vibra()}
  if(!E.c3&&t>2.12){E.c3=1;V.ploc();E.gv=700;for(let i=0;i<10;i++)po(W/2+(R()-.5)*120,700,(R()-.5)*260,-160-R()*180,'puff',.6,.45,0,500)}
  if(t>1.15&&!E.c4){E.c4=1;V.cai()}
  if(t>2.9){E.fase='mar';E.ft=0;E.foto=null;E.parado=0;diz('CLIQUE NO NAVIO!','#ffe34d',2.2,50);musica(true);volMus(.5,.25)}}
 else if(F==='mar'){b.ct-=dt;if(b.ct<=0){b.ct=2.6+R()*1.2;const i=R()*3|0;b.tiro[i]=1;const s=b.s,x=b.x+(i-1)*88*s,y=b.y-82*s;E.balas.push({x0:x,y0:y,t:0});V.canhao();for(let k=0;k<5;k++)po(x,y,(R()-.5)*120,20+R()*60,'puff',.55,.45,.6)}
  if(E.hp>=24&&R()<dt*(E.hp>39?16:7))po(b.x+(R()-.5)*240*b.s,b.y-160*b.s,(R()-.5)*30,-90,R()<.5?'fumo':'puff',.9,.45,1)}
 else if(F==='boom'){if(t<1.8){b.dor=0;E.treme=.16;b.sq=Math.sin(t*38)*.03*(1+t);if((E.bt-=dt)<=0){E.bt=.15;explode(b.x+(R()-.5)*320*b.s,b.y-R()*420*b.s,.8+R()*.8,6);V.pum()}}
  else if(!E.foi){E.foi=1;E.clar=.8;E.treme=1;D.boom();D.vibra();V.pum(1);const s=b.s,c=(n,x,y,vx,vy,vr,fx=1)=>E.cai.push({n,x:b.x+x*s,y:b.y+y*s,vx,vy,a:0,vr,s,fx,t:0});
   c('cascoE',0,0,-190,-330,-2.2);c('cascoD',0,0,190,-350,2.4);c('barbA',-158,-104,-330,-420,-5);c('barbV',158,-104,330,-440,5,-1);c('mastro',0,0,60,-620,3);c('verga',0,0,-90,-560,-4);c('chifre',136,-466,260,-520,7);[-88,0,88].forEach((x,i)=>c('canhao',x,-82,(i-1)*240,-520-R()*120,8));for(let i=0;i<14;i++)c('tabua',(R()-.5)*300,-R()*200,(R()-.5)*700,-250-R()*500,(R()-.5)*16);
   E.vela={x:b.x,y:b.y-60*s,vy:-430,t:0,s:s*.8};E.anel=0;
   for(let i=0;i<9;i++)po(b.x+(R()-.5)*230*s,b.y-160*s+(R()-.5)*260*s,0,-20,'bum',.55+R()*.4,1.5+R()*1.5,.9);
   for(let i=0;i<22;i++){const a=i/22*TAU,v=120+R()*200;po(b.x,b.y-170*s,Math.cos(a)*v,Math.sin(a)*v-50,i%3?'puff':'fumo',1+R()*.7,1.5+R()*.8,.8)}for(let i=0;i<40;i++){const a=R()*TAU,v=220+R()*420;po(b.x,b.y-170*s,Math.cos(a)*v,Math.sin(a)*v-120,'p'+(i%6),1.1+R()*.8,1.9,0,380)}}
  if(E.foi)E.anel+=dt;if(t>3){E.fase='vence';E.ft=0;V.vitoria();cara('amor',9)}}
 else if(F==='vence'){if((E.bt-=dt)<=0&&t<2.2){E.bt=.07;po(R()*W,-10,(R()-.5)*60,150+R()*80,'p'+(R()*6|0),2,1.6,0,90)}
  // última bala: cai ao lado do gato e joga ele para fora da árvore
  if(t>2&&!E.ub){E.ub={t:0};V.cai()}if(E.ub)E.ub.t+=dt;if(t>2.6&&E.cara!=='susto'){cara('susto',9);E.gv=-600}
  if(t>3.25){E.fase='voa';E.ft=0;E.ub=null;explode(W/2+70,650,2,14);V.pum(1);V.voa();D.vibra();E.clar=.35;E.treme=.5;cara('tonto',9)}}
 else if(F==='voa'){if(R()<dt*30)po(E.vx||W/2,E.vy||600,(R()-.5)*60,60,'puff',.6,.6,.5);if(t>1.05&&!E.mostrou){E.mostrou=1;E.cb.volta()}if(t>1.15)cv.style.opacity=1-seg(t,1.15,1.5);if(t>1.52)return sai()}
 for(let i=E.balas.length;i--;){const p=E.balas[i];p.t+=dt/1.15;const k=p.t;if(!p.r){p.x=mix(p.x0,E.gx+34,k);p.y=mix(p.y0,640,k)-190*Math.sin(k*Math.PI);if(k>=1){p.r=1;p.t=0;p.vx=(R()<.5?-1:1)*(260+R()*200);E.sw=E.t-.07;V.defende();cara('feliz',.6);for(let j=0;j<6;j++){const a=R()*TAU;po(p.x,p.y,Math.cos(a)*170,Math.sin(a)*170,'p0',.4,1.2)}}}else{p.x+=p.vx*dt;p.y-=620*dt;if(p.y<-60)E.balas.splice(i,1)}}
 for(const p of E.cai){p.t+=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=760*dt;p.a+=p.vr*dt;if(p.y>620&&p.vy>0&&!p.m){p.m=1;for(let i=0;i<3;i++)po(p.x,620,(R()-.5)*160,-150-R()*120,'puff',.55,.5,0,460)}}E.cai=E.cai.filter(p=>p.y<H+240);
 if(E.vela){const v=E.vela;v.t+=dt;v.vy=Math.min(v.vy+520*dt,62);if(v.y<650)v.y+=v.vy*dt}}
function sai(){cancelAnimationFrame(raf);raf=0;const cb=E.cb;musica(false,0,.1);A.fundo=A.corte=A.ai=null;ai=null;cv.style.display='none';cv.style.opacity=1;cv.style.transform='';cv.width=cv.height=1;cen={};dedos.clear();E=null;cb.fim()}

/* ---------- quadro ---------- */
function pomar(){const t=E.t;base();g.drawImage(cen.dentro,0,0,W,H);
 for(const m of E.man){g.globalAlpha=.75*(1-seg(m.t,1.2,2.4));f('mancha',m.x,m.y,.8*m.s*Math.min(1,.5+m.t*6),m.a)}g.globalAlpha=1;
 const ent=seg(t,.25,.8),y=H-56,F=E.fase==='golpe',pul=(1-ent)*-420;
 gato(E.gx,y+pul+(F?0:Math.sin(t*5)*-3),W<700?.56:.62,{b:F?mix(-28,-62,ease(seg(E.ft,0,.4))):golpe(),e:F?40:14+Math.sin(t*5)*6,cara:E.cara,sq:E.gsq+(ent<1?-.08:0)+(F?.05*seg(E.ft,0,.4):0),ca:lim((E.gax-E.gx)*.002,-.15,.15)});
 for(const m of E.mt)f(m.n,m.x,m.y,m.s,m.a);
 for(const m of E.ms){f('m'+m.c,m.x,m.y,m.s,m.a)}
 pontos();
 const sw=Math.sin(t*1.1)*10;g.drawImage(cen.frente,-40+sw,0,W+80,H)}
function pontos(){for(const p of E.part){const k=p.t/p.v;g.globalAlpha=k>.6?1-(k-.6)/.4:1;f(p.n,p.x,p.y,p.s*(1+p.gr*k)*(p.gr?1:1-k*.4),p.n==='bum'?p.a*.2:p.a)}g.globalAlpha=1}
function luas(){for(const l of E.luas){const k=l.t/.3;if(l.k&&l.t<.09){const u=l.t/.09;meiaLua(mix(l.x0,l.x,u),mix(l.y0,l.y,u),34+u*26,Math.atan2(l.y-l.y0,l.x-l.x0),.85)}
  const c=Math.min(1,l.t/.07),r=(l.k?95:118)*c,w=(l.k?13:11)*(1-k);g.save();g.translate(l.x,l.y);g.rotate(l.a);g.globalAlpha=1-k*k;for(const[q,cor]of[[1.9,'#ffe34d'],[1,'#fff']]){g.fillStyle=cor;g.beginPath();g.moveTo(-r,0);g.quadraticCurveTo(0,-w*q,r,0);g.quadraticCurveTo(0,w*q,-r,0);g.fill()}g.restore()}g.globalAlpha=1;
 for(const n of E.num)texto(n.n,n.x,n.y-n.t*60,50,'#fff',Math.max(.01,mola(n.t*1.6)*(1-seg(n.t,.55,.8))))}
function mar(){const t=E.t,F=E.fase,b=E.b,u=F==='golpe'?ease(seg(E.ft,.94,2.8)):1,s0=escala();base();g.drawImage(cen.ceu,0,0,W,H);onda(0,t);
 b.x=W/2+Math.sin(t*.7)*Math.min(14,W*.02);b.s=mix(.24,1,u)*s0;b.y=mix(516,574,u)+Math.sin(t*1.9)*7;
 if(!E.foi)barco(b,t);
 if(E.anel>0&&E.anel<.8){const k=E.anel/.8;g.globalAlpha=1-k;risco(()=>g.ellipse(b.x,b.y-150*b.s,60+k*620,40+k*420,0,0,TAU),34*(1-k)+4,'#fff');g.globalAlpha=1}
 if(E.vela){const v=E.vela;g.save();g.translate(v.x+Math.sin(v.t*2)*26*Math.min(1,v.t),v.y);g.rotate(Math.sin(v.t*2)*.16);g.scale(v.s,v.s);g.translate(0,0);vela(t,{tonto:1,medo:0,dor:0,olha:[0,0],pisca:1,dano:32});f('verga',0,0);g.restore()}
 for(const p of E.cai)f(p.n,p.x,p.y,p.s,p.a,p.fx);
 onda(1,t);
 for(const p of E.balas)f('bala',p.x,p.y,(p.r?1:.5+.6*p.t),p.t*7);
 // gato na meia maçã
 const cs=W<700?.5:.56,ch=F==='golpe'?seg(E.ft,1.35,2.12):1,gy=700+Math.sin(t*2.2)*6,mx=E.gx;
 if(F==='voa'){const k=E.ft,x=mix(W/2,W*.3,k),y=690-k*980+k*k*260;E.vx=x;E.vy=y-60;f('cuiaT',mx,gy,cs*1.25);f('cuia',mx,gy,cs*1.25);onda(2,t);gato(x,y,cs*(1+k*.5),{b:-120,e:-60,cara:'tonto',a:k*15})}
 else{f('cuiaT',mx,gy,cs*1.25);const fe=F==='vence'&&E.ft<2.5;if(ch>0)gato(mx,gy+46-(1-ch*ch)*760-(fe?Math.abs(Math.sin(E.ft*7))*38:0),cs,{b:F==='mar'?golpe():fe?-70+Math.sin(E.ft*14)*22:-28,e:F==='boom'&&E.ft>1.8?-70:fe?-80:14,cara:E.cara,sq:E.gsq,ca:F==='vence'&&!fe?.16:0});f('cuia',mx,gy,cs*1.25);
  onda(2,t);if(E.ub){const k=Math.min(1,E.ub.t/.6);f('bala',mix(W*.9,mx+84,k),mix(-40,gy-22,k*k)+(k>=1?Math.sin(t*8)*3:0),1.5*(k>=1?1+.12*Math.sin(t*30):1),k*5)}}
 pontos()}
function contador(k,n,ic,cor){const w=Math.min(W-40,420),x=W/2-w/2,y=30,j=E.num.length?1+.12*Math.max(0,.2-E.num[E.num.length-1].t)*5:1;g.fillStyle=L;g.beginPath();g.roundRect(x,y,w,46,23);g.fill();g.fillStyle='#fff';g.beginPath();g.roundRect(x+6,y+6,w-12,34,17);g.fill();const q=(w-12)*lim(k/n,0,1);if(q>8){g.save();g.beginPath();g.roundRect(x+6,y+6,w-12,34,17);g.clip();g.fillStyle=cor;g.fillRect(x+6,y+6,q,34);g.fillStyle='rgba(255,255,255,.35)';g.fillRect(x+6,y+10,q,8);g.restore()}
 ic(x+18,y+22);texto(`${Math.min(k,n)}/${n}`,W/2+10,y+26,30,'#fff',j)}
function dica(x,y,arr){const u=(E.t*.8)%1,dx=arr?mix(-70,70,ease(u)):0,dy=arr?mix(26,-26,ease(u)):Math.abs(Math.sin(E.t*5))*-16;g.globalAlpha=arr?Math.sin(u*Math.PI):1;f('dedo',x+dx,y+dy,1.05);g.globalAlpha=1}
function pinta(){const F=E.fase,t=E.ft,tr=E.treme>0?Math.min(1,E.treme)*16:0;cv.style.transform=tr?`translate(${(R()-.5)*tr}px,${(R()-.5)*tr}px) scale(1.03)`:'';
 if(F==='pomar'||F==='golpe'&&!E.foto){pomar();
  // rastro da lâmina
  for(const p of dedos.values()){const r=p.r;if(r.length<2)continue;for(const[w,c]of[[20,'#4db5ff'],[12,'#fff']])for(let i=1;i<r.length;i++)risco(()=>{g.moveTo(r[i-1].x,r[i-1].y);g.lineTo(r[i].x,r[i].y)},w*i/r.length+1,c)}
  luas();
  if(F==='pomar'){contador(E.n,MACAS,(x,y)=>f('m0',x,y,.5),'#ff5f6d');const m=E.ms.find(q=>q.y<H*.62);if(m&&(E.n<1||E.parado>4))dica(m.x,m.y+10,1)}
  else{// escurece, o gato se concentra e o corte cruza a tela
   const k=ease(seg(t,0,.4));g.fillStyle=`rgba(14,12,44,${.62*k})`;g.fillRect(-5,-5,W+10,H+10);gato(W/2,H-56,W<700?.56:.62,{b:mix(-28,-62,k)+(t>.62?128*ease(seg(t,.62,.74)):0),e:40,cara:'pirata',sq:.05*k});
   if(t>.3&&t<.6){const q=Math.sin(seg(t,.3,.6)*Math.PI);f('p0',W/2+(W<700?62:70),H-250,4*q+.01,t*6)}
   const c=seg(t,.62,.86);if(c>0){const[a,b]=linha();risco(()=>{g.moveTo(...a);g.lineTo(mix(a[0],b[0],ease(c)),mix(a[1],b[1],ease(c)))},22,'#4db5ff');risco(()=>{g.moveTo(...a);g.lineTo(mix(a[0],b[0],ease(c)),mix(a[1],b[1],ease(c)))},11,'#fff')}}}
 else{mar();
  if(E.foto){// as duas metades da fase se separam pelo corte
   const u=seg(t,1.02,2.05),[a,b]=linha(),l=Math.hypot(b[0]-a[0],b[1]-a[1]),dx=(b[0]-a[0])/l,dy=(b[1]-a[1])/l,q=u*u*u,X=2500;
   for(const s of[-1,1]){const nx=dy*s,ny=-dx*s,d=q*(H*.9)+Math.min(1,(t-.94)/.08)*7;g.save();g.translate(nx*d-dx*s*q*170,ny*d-dy*s*q*170);g.translate(W/2,H/2);g.rotate(s*q*.22);g.translate(-W/2,-H/2);
    g.beginPath();g.moveTo(a[0]-dx*X,a[1]-dy*X);g.lineTo(b[0]+dx*X,b[1]+dy*X);g.lineTo(b[0]+dx*X+nx*X,b[1]+dy*X+ny*X);g.lineTo(a[0]-dx*X+nx*X,a[1]-dy*X+ny*X);g.closePath();g.save();g.clip();g.drawImage(E.foto,0,0,W,H);g.restore();
    risco(()=>{g.moveTo(...a);g.lineTo(...b)},9,'#fff');g.restore()}}
  luas();if(F==='mar'){contador(GOLPES-E.hp,GOLPES,(x,y)=>{g.save();g.translate(x,y+20);g.scale(.1,.1);f('casco',0,0,1.05);vela(0,{olha:[0,0],pisca:1,dano:0});g.restore()},E.hp<25?'#5fd04a':E.hp<40?'#ffb01f':'#ff4f5e');if(E.hp<1&&t>.6||E.parado>4)dica(E.b.x+10,E.b.y-290*E.b.s)}
  if(F==='vence')texto('VITÓRIA!',W/2,190,W<700?70:92,'#ffe34d',Math.max(.01,mola(t)*(1-seg(t,2.7,3))),Math.sin(t*5)*.05)}
 if(E.msg){const m=E.msg;texto(m.t,W/2,150,m.tam,m.cor,Math.max(.01,mola(m.i*1.3)*(1-seg(m.i,m.d-.2,m.d))),Math.sin(m.i*7)*.03)}
 if(E.clar>0){base();g.fillStyle=`rgba(255,255,255,${Math.min(.6,E.clar)})`;g.fillRect(-5,-5,W+10,H+10)}}
const linha=()=>W<700?[[-20,H*.66],[W+20,H*.3]]:[[-20,H*.8],[W+20,H*.16]];
function quadro(ms){if(!E)return;raf=requestAnimationFrame(quadro);const br=(ms-ultimo)/1000;ultimo=ms;const dt=lim(br||.016,.001,.05);
 if(br>.026&&br<.3)lento+=br;else lento=Math.max(0,lento-dt*.5);if(lento>2.2&&qual===1&&!E.foto){qual=.68;lento=0;tela()}
 passo(dt);if(E)pinta()}
const pos=e=>[e.clientX/innerWidth*W,e.clientY/innerHeight*H];
function baixa(id,x,y){if(!E)return;if(E.fase==='pomar'){dedos.set(id,{x,y,r:[{x,y,t:E.t}]});let m=null,d=1e9;for(const q of E.ms){const k=Math.hypot(q.x-x,q.y-y)-56*q.s;if(k<d){d=k;m=q}}if(m&&d<30)corta(m,(R()-.5)*1.6)}else if(E.fase==='mar')bate(x,y)}
function move(id,x,y){const p=dedos.get(id);if(!E||!p||E.fase!=='pomar')return;const l=Math.hypot(x-p.x,y-p.y);if(l<5)return;const an=Math.atan2(y-p.y,x-p.x);p.r.push({x,y,t:E.t});for(const m of[...E.ms])if(perto(m.x,m.y,p.x,p.y,x,y)<56*m.s+8)corta(m,an);p.x=x;p.y=y}
function liga(){const p=document.getElementById('game');p.addEventListener('pointerdown',e=>{if(E&&!(e.button>0))baixa(e.pointerId,...pos(e))});p.addEventListener('pointermove',e=>{if(E)move(e.pointerId,...pos(e))});
 for(const t of['pointerup','pointercancel'])addEventListener(t,e=>dedos.delete(e.pointerId));addEventListener('resize',()=>{if(E){const a=W;tela();E.gx=E.gax=W/2;for(const m of E.ms)m.x*=W/a}});document.addEventListener('visibilitychange',()=>{ultimo=performance.now();dedos.clear()})}
/* volta(): prepara o quintal por baixo; fim(): devolve o controle */
function comeca({volta,fim}){if(!cv){cv=document.getElementById('pomar');g=cv.getContext('2d',{alpha:false});liga()}tela();E=novo();E.cb={volta,fim};cv.style.opacity=1;cv.style.display='block';if(cv.animate)cv.animate([{opacity:0},{opacity:1}],{duration:350});ultimo=performance.now();dedos.clear();lento=0;raf=requestAnimationFrame(quadro)}
return{arte,prepara,abreSons,comeca,get _(){return{get E(){return E},passo,pinta,baixa,move,tela,W:()=>W,A,mus:()=>mus,para:()=>cancelAnimationFrame(raf),qual:()=>qual}}}
})();
