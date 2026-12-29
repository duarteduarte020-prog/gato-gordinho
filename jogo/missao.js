/* Missão espacial secreta: fase arcade isolada, em canvas.
   O jogo principal só usa Missao.prepara (uma vez), Missao.comeca (entrada) e recebe volta()/fim() (saída). */
const Missao=(()=>{
'use strict';
const DUR=60,CHEGA=47.5,LUTA=51,VIDAS=10;
const R=Math.random,TAU=Math.PI*2,mix=(a,b,k)=>a+(b-a)*k,lim=(v,a,b)=>v<a?a:v>b?b:v,seg=(t,a,b)=>lim((t-a)/(b-a),0,1),ease=k=>k*k*(3-2*k);
const mola=t=>t>1.2?1:1-Math.exp(-t*7)*Math.cos(t*15); // cresce passando um pouco do ponto
let D=null,cv,g,W=400,H=800,K=1,spr={},pronto=null,E=null,raf=0,ultimo=0,dedo=null,lento=0,qual=1,fundo=[];

/* ---------- desenhos: mesmo traço do jogo, transformados em imagens prontas ---------- */
const CSS='<style>.o{stroke:#4a2418;stroke-width:7;stroke-linejoin:round;stroke-linecap:round}.l{fill:none;stroke:#4a2418;stroke-width:7;stroke-linecap:round;stroke-linejoin:round}</style>';
const par=s=>s+`<g transform="scale(-1 1)">${s}</g>`;
function sprite(nome,[x,y,w,h],s,corpo,branco){return new Promise(ok=>{const px=Math.min(3,H/800*Math.min(devicePixelRatio||1,2)*s),cw=Math.max(2,Math.ceil(w*px)),ch=Math.max(2,Math.ceil(h*px)),im=new Image();
 const pinta=()=>{const c=document.createElement('canvas');c.width=cw;c.height=ch;try{c.getContext('2d').drawImage(im,0,0,cw,ch)}catch{}const o={c,x,y,w,h};
  if(branco){const b=document.createElement('canvas');b.width=cw;b.height=ch;const q=b.getContext('2d');q.drawImage(c,0,0);q.globalCompositeOperation='source-in';q.fillStyle='#fff';q.fillRect(0,0,cw,ch);o.b=b}spr[nome]=o;ok()};
 im.onload=pinta;im.onerror=()=>{spr[nome]={c:document.createElement('canvas'),x,y,w,h};spr[nome].c.width=spr[nome].c.height=2;ok()};
 im.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="${cw}" height="${ch}" viewBox="${x} ${y} ${w} ${h}">${CSS}${corpo}</svg>`)})}
const estrela=(r,q=.45,n=5)=>[...Array(n*2)].map((_,i)=>{const a=i*Math.PI/n-Math.PI/2,k=i%2?r*q:r;return(i?'L':'M')+(k*Math.cos(a)).toFixed(1)+' '+(k*Math.sin(a)).toFixed(1)}).join('')+'Z';
const NAVE=[-300,-430,600,520];
// peças da nave, na ordem em que são desenhadas; coordenadas do foguete original (base em 0,0)
const PECAS={
 asa5:par('<path d="M60-190Q190-230 268-120L286-20 238-52 196-6 170-54 60-40z" fill="#5b3fd0" class="o"/><path d="M92-168Q190-190 250-104M88-120L228-70" stroke="#6ff0ff" stroke-width="9" fill="none" stroke-linecap="round"/><path d="M268-124L292-190 286-100z" fill="#ffd12e" class="o"/>'),
 cor4:par('<path d="M226-60V-150a13 13 0 0 1 26 0V-60z" fill="#ffd12e" class="o"/><path d="M222-60h34v22h-34z" fill="#8b93ab" class="o"/><circle cx="239" cy="-158" r="8" fill="#6ff0ff"/>'),
 asa3:par('<path d="M52-160Q130-150 186-66L190-8 128-34 52-26z" fill="#ff4f5e" class="o"/><path d="M70-128Q126-118 166-62" stroke="#ffd12e" stroke-width="11" fill="none" stroke-linecap="round"/>'),
 cor3:par('<path d="M172-40V-140a12 12 0 0 1 24 0V-40z" fill="#4db5ff" class="o"/><path d="M190-40V-122a10 10 0 0 1 20 0V-40z" fill="#b9e4ff" class="o"/><path d="M166-44h48v22h-48z" fill="#5f6785" class="o"/>'),
 mot4:par('<path d="M74-104h48q8 0 8 10V-12H66V-94q0-10 8-10z" fill="#8b93ab" class="o"/><path d="M70-70h56" stroke="#ffd12e" stroke-width="12"/><path d="M72-12h52l8 20H64z" fill="#5f6785" class="o"/><circle cx="98" cy="-88" r="7" fill="#6ff0ff"/>'),
 cor2:par('<path d="M126-52V-150a14 14 0 0 1 28 0V-52z" fill="#c9d0e6" class="o"/><path d="M126-122h28" stroke="#ff9a3d" stroke-width="10"/><path d="M118-58h44v26h-44z" fill="#ff9a3d" class="o"/>'),
 las2:par('<path d="M148-60l16-92 16 92z" fill="#c36bff" class="o"/><circle cx="164" cy="-160" r="13" fill="#ffc8ff" class="o"/>'),
 cor1:par('<path d="M76-60V-138a12 12 0 0 1 24 0V-60z" fill="#c9d0e6" class="o"/><path d="M70-66h36v28H70z" fill="#4db5ff" class="o"/><path d="M56-56h18" class="l"/>'),
 det2:par('<path d="M34-96h22v44H38z" fill="#c9d0e6" class="o" style="stroke-width:5"/><circle cx="46" cy="-84" r="4" fill="#4a2418"/><circle cx="46" cy="-64" r="4" fill="#4a2418"/><circle cx="28" cy="-232" r="8" fill="#7bff8a" class="o" style="stroke-width:4"/>'),
 las1:par('<path d="M50-150l22-10 6-66-14-16-18 20z" fill="#35d6e8" class="o"/><circle cx="66" cy="-248" r="13" fill="#d6fbff" class="o"/>'),
 arm4:'<path d="M-66-118Q0-90 66-118L70-62Q0-36-70-62z" fill="#5f6785" class="o"/><path d="M-50-88Q0-68 50-88" stroke="#6ff0ff" stroke-width="10" fill="none" stroke-linecap="round"/>'+par('<path d="M58-206l26 22-6 54-22-8z" fill="#8b93ab" class="o"/>'),
 cad:par('<path d="M20-262l12-8 10 34-12 6z" fill="#ffd12e" class="o" style="stroke-width:5"/>'),
 cor5:par('<path d="M8-300L40-268 30-236Q8-250 0-250z" fill="#ffd12e" class="o"/><path d="M34-250Q78-250 86-206" stroke="#ffd12e" stroke-width="10" fill="none" stroke-linecap="round"/>')+'<circle cy="-268" r="12" fill="#ff4f5e" class="o" style="stroke-width:5"/>',
 sup1:'<path d="M-22-312L-16-376H16L22-312z" fill="#5f6785" class="o"/><circle cy="-388" r="20" fill="#ff7ad9" class="o"/><circle cx="-6" cy="-394" r="6" fill="#fff"/>',
 sup2:par('<path d="M20-330l26-34 10 8-16 44z" fill="#ff7ad9" class="o"/>')+'<circle cy="-392" r="29" fill="#ff5fd0" class="o"/><path d="'+estrela(17)+'" transform="translate(0 -392)" fill="#fff"/>'};
const ORDEM=['asa5','cor4','asa3','cor3','mot4','cor2','las2','cor1','casco','det2','las1','arm4','cad','cor5','sup1','sup2'];
const bolinha=(c,ic)=>`<circle r="46" fill="${c}" class="o"/><circle r="36" fill="#fff" fill-opacity=".25"/><path d="M-30-18Q-22-34-6-36" stroke="#fff" stroke-width="8" fill="none" stroke-linecap="round"/>${ic}`;
const TIPOS={
 tiros:{c:'#ffb01f',n:'+ TIROS',i:'<g fill="#fff" class="o" style="stroke-width:5"><path d="M-7 18V-14a7 9 0 0 1 14 0V18zM-26 22V-2a6 8 0 0 1 12 0V22zM14 22V-2a6 8 0 0 1 12 0V22z"/></g>'},
 lado:{c:'#4db5ff',n:'CANHÕES!',i:'<path d="M-24 18V-12a7 7 0 0 1 14 0V18zM10 18V-12a7 7 0 0 1 14 0V18z" fill="#c9d0e6" class="o" style="stroke-width:5"/><path d="M-28 12H28V26H-28z" fill="#fff" class="o" style="stroke-width:5"/>'},
 laser:{c:'#35d6e8',n:'LASER!',i:'<path d="M6-30L-18 4H-2L-8 30 18-6H2z" fill="#fff" class="o" style="stroke-width:5"/>'},
 superl:{c:'#ff5fd0',n:'SUPERLASER!',i:`<path d="${estrela(31)}" fill="#fff" class="o" style="stroke-width:5"/><path d="M4-14L-9 3H0L-4 15 9-4H1z" fill="#ff5fd0"/>`},
 cad:{c:'#5fd04a',n:'TIRO RÁPIDO!',i:'<path d="M-24-2L0-26 24-2 14 8 0-6-14 8zM-24 20L0-4 24 20 14 30 0 16-14 30z" fill="#fff" class="o" style="stroke-width:5"/>'},
 nave:{c:'#a066f0',n:'NAVE MAIOR!',i:'<path d="M0-30Q12-16 10 6L28 20V28L10 22H-10L-28 28V20L-10 6Q-12-16 0-30z" fill="#fff" class="o" style="stroke-width:5"/><circle cy="-6" r="6" fill="#a066f0"/>'}};
// ordem dos presentes: o próximo só muda depois de pego, então a evolução nunca se perde
const FILA=['tiros','lado','cad','nave','tiros','laser','lado','cad','nave','superl','tiros','lado','laser','nave','cad','superl','lado','tiros','nave','cad'];
const MARCO=[0,2,6,11,16],NOMES=['','FOGUETE APRIMORADO!','NAVE DE COMBATE!','NAVE DE GUERRA!','NAVE SUPREMA!'],ESC=[.27,.31,.35,.39,.44];
const olhoE=(x,y,r)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="#fff" class="o" style="stroke-width:5"/><circle cx="${x}" cy="${y+r*.25}" r="${r*.5}" fill="#4a2418"/><circle cx="${x-r*.2}" cy="${y+r*.05}" r="${r*.18}" fill="#fff"/>`;
const INIM={
 disco:{r:30,hp:2,vb:[-62,-56,124,100],s:`<path d="M-30-8a30 30 0 0 1 60 0z" fill="#bdf3ff" class="o"/><circle cy="-20" r="13" fill="#7bdc5a" class="o" style="stroke-width:4"/><circle cx="-5" cy="-21" r="3"/><circle cx="5" cy="-21" r="3"/><path d="M-54 4Q0-30 54 4 0 36-54 4z" fill="#ff8fb4" class="o"/><g fill="#ffe34d"><circle cx="-28" cy="5" r="5"/><circle cy="11" r="5"/><circle cx="28" cy="5" r="5"/></g>`},
 peixe:{r:27,hp:2,vb:[-44,-56,88,108],s:`<path d="M-14-34L-28-50 0-44 28-50 14-34z" fill="#ff7a2e" class="o"/><path d="M0-38Q38-20 28 14 16 44 0 46-16 44-28 14-38-20 0-38z" fill="#ffb01f" class="o"/>${par('<path d="M26-8l14-10-2 26z" fill="#ff7a2e" class="o"/>')}${olhoE(-11,10,10)}${olhoE(11,10,10)}<path d="M-9 30Q0 36 9 30" class="l" style="stroke-width:5"/><path d="M-20-16H20" stroke="#fff" stroke-width="7"/>`},
 lula:{r:33,hp:5,vb:[-52,-60,104,122],s:`${par('<path d="M8 16Q14 40 4 54M24 12Q38 32 30 52" stroke="#4a2418" stroke-width="17" fill="none" stroke-linecap="round"/><path d="M8 16Q14 40 4 54M24 12Q38 32 30 52" stroke="#c36bff" stroke-width="7" fill="none" stroke-linecap="round"/>')}<path d="M0-52C34-52 46-20 38 6 30 26-30 26-38 6-46-20-34-52 0-52z" fill="#a066f0" class="o"/>${olhoE(-15,-12,13)}${olhoE(15,-12,13)}<path d="M-8 10Q0 4 8 10" class="l" style="stroke-width:5"/><circle cx="-20" cy="-36" r="5" fill="#d9b8ff"/><circle cx="16" cy="-40" r="4" fill="#d9b8ff"/>`},
 olho:{r:31,hp:7,vb:[-56,-50,112,104],s:`${par('<path d="M24-16Q50-34 48 0 46 14 28 14z" fill="#ff4f5e" class="o"/>')}<circle r="33" fill="#5fd04a" class="o"/><circle r="20" cy="4" fill="#fff" class="o" style="stroke-width:5"/><circle cy="9" r="10" fill="#ff4f5e" class="o" style="stroke-width:4"/><path d="M-26-14Q0-26 26-14L20-26Q0-36-20-26z" fill="#3fa82f" class="o" style="stroke-width:5"/><path d="M-6-34L-12-46M6-34L12-46" class="l"/>`},
 siri:{r:42,hp:14,vb:[-78,-52,156,112],s:`${par('<path d="M40-4Q66-8 64 16" class="l"/><path d="M50 14Q48 40 66 48 62 34 70 30 78 20 70 10z" fill="#ff7a2e" class="o"/>')}<path d="M0-36Q50-36 48 6 40 34 0 34T-48 6Q-50-36 0-36z" fill="#ff5f4e" class="o"/>${olhoE(-17,-2,13)}${olhoE(17,-2,13)}<path d="M-30-22L-8-14M30-22L8-14" class="l"/><path d="M-12 20h24" class="l" style="stroke-width:5"/><path d="M-9 28h18v18H-9z" fill="#5f6785" class="o"/>`},
 tanque:{r:58,hp:44,vb:[-92,-70,184,146],s:`<path d="M-70-8Q-66-62 0-62T70-8z" fill="#ffb84a" class="o"/><g fill="#fff3dc"><ellipse cx="-30" cy="-38" rx="7" ry="4"/><ellipse cx="4" cy="-48" rx="7" ry="4"/><ellipse cx="34" cy="-34" rx="7" ry="4"/></g><path d="M-82-8q14 16 27 0 14 16 28 0 13 16 27 0 14 16 28 0 13 16 27 0 14 16 27 0v10H-82z" fill="#5fd04a" class="o"/><path d="M-76 6H76V24H-76z" fill="#8a4b24" class="o"/><path d="M-70 24H70Q64 58 0 58T-70 24z" fill="#ffb84a" class="o"/>${olhoE(-26,34,14)}${olhoE(26,34,14)}<path d="M-10 46h20" class="l" style="stroke-width:5"/><path d="M-10 56H10V72H-10z" fill="#5f6785" class="o"/>`}};
const OLHOS=[[-122,2],[-43,30],[43,30],[122,2]],OR=37;
const CHEFE=par('<path d="M136 34Q196 60 176 128M96 74Q136 104 112 160" stroke="#4a2418" stroke-width="34" fill="none" stroke-linecap="round"/><path d="M136 34Q196 60 176 128M96 74Q136 104 112 160" stroke="#c36bff" stroke-width="20" fill="none" stroke-linecap="round"/><path d="M80-118L118-190 134-96z" fill="#ffd12e" class="o"/><path d="M168-24L214-60 196 14z" fill="#ff4f5e" class="o"/>')
 +'<path d="M-84-104a84 74 0 0 1 168 0z" fill="#bdf3ff" class="o"/><path d="M-34-106Q-42-150 0-152T34-106z" fill="#7bdc5a" class="o"/><circle cx="-12" cy="-128" r="7" fill="#4a2418"/><circle cx="12" cy="-128" r="7" fill="#4a2418"/><path d="M-22-142L-6-134M22-142L6-134" class="l" style="stroke-width:5"/>'
 +'<path d="M-184 6Q-170-104 0-112 170-104 184 6 150 88 0 100-150 88-184 6z" fill="#7a3fd0" class="o"/><path d="M-150-44Q-90-88 0-90T150-44" stroke="#a97bf5" stroke-width="16" fill="none" stroke-linecap="round"/><g fill="#ffe34d" class="o" style="stroke-width:5"><circle cx="-76" cy="-66" r="9"/><circle cx="0" cy="-76" r="9"/><circle cx="76" cy="-66" r="9"/></g>'
 +'<path d="M-62 70Q0 96 62 70 50 118 0 120T-62 70z" fill="#5a1030" class="o"/><path d="M-50 76l10 16 12-12 12 15 16-13 16 13 12-15 12 12 10-16Q0 96-50 76z" fill="#fff" stroke="#4a2418" stroke-width="4" stroke-linejoin="round"/>';
const OLHO=`<circle r="${OR}" fill="#fff6b8" class="o"/><circle r="${OR-9}" fill="#fff"/>`,PUPILA='<circle r="17" fill="#ff3f4e" class="o" style="stroke-width:5"/><circle r="8" fill="#4a2418"/><circle cx="-6" cy="-7" r="5" fill="#fff"/>',
 PALP=`<path d="M-${OR+4}-14Q-10-${OR+16} ${OR-6}-${OR-8} 6-16-${OR+4}-14z" fill="#5a2aa8" class="o" style="stroke-width:6"/>`,
 DOI=`<circle r="${OR}" fill="#ffb3a8" class="o"/><path d="M-18-16L14 0-18 16" class="l" style="stroke-width:9"/>`,MORTO=`<circle r="${OR}" fill="#6d6480" class="o"/><path d="M-16-16L16 16M16-16L-16 16" class="l" style="stroke-width:10"/>`;
const BAND='<path d="M0 6V-150" stroke="#4a2418" stroke-width="13" stroke-linecap="round"/><path d="M0 6V-150" stroke="#f3e2c4" stroke-width="5" stroke-linecap="round"/><path d="M0-148Q34-162 62-148T122-148V-66Q90-54 62-66T0-66z" fill="#1fa34a" class="o" style="stroke-width:6"/><path d="M61-142L112-107 61-72 10-107z" fill="#ffdf2b"/><circle cx="61" cy="-107" r="20" fill="#2446b0"/><path d="M42-111Q61-117 80-101" stroke="#fff" stroke-width="5" fill="none"/>';
function prepara(d){D=d;return pronto||(pronto=(async()=>{try{await document.fonts.load('800 40px "Baloo 2"')}catch{}
 const P=[],add=(...a)=>P.push(sprite(...a));
 const casco=f=>`${d.foguete}<clipPath id="fw"><circle cy="-162" r="43"/></clipPath><g clip-path="url(#fw)"><g transform="translate(0 -152) scale(.3) translate(-200 -165)">${d.cabeca(f)}</g></g><path d="M-26-184q8-14 24-16" stroke="#fff" stroke-width="7" fill="none" stroke-linecap="round"/>`;
 add('casco0',NAVE,.5,casco('feliz'));add('casco1',NAVE,.5,casco('susto'));add('casco2',NAVE,.5,casco('amor'));
 for(const n in PECAS)add(n,NAVE,.45,PECAS[n]);
 add('fogo',[-60,-34,120,140],.5,'<path d="M-34-26Q-46 40 0 96 46 40 34-26z" fill="#ff7a2e" class="o"/><path d="M-17-26Q-22 22 0 54 22 22 17-26z" fill="#ffe34d"/>');
 add('band',[-14,-172,160,190],.6,BAND);
 for(const n in TIPOS)add('u_'+n,[-54,-54,108,108],1,bolinha(TIPOS[n].c,TIPOS[n].i));
 for(const n in INIM)add(n,INIM[n].vb,1,INIM[n].s,1);
 add('chefe',[-240,-210,480,400],1.6,CHEFE,1);add('ol',[-46,-46,92,92],1.6,OLHO);add('pup',[-24,-24,48,48],1.6,PUPILA);add('palp',[-48,-58,96,70],1.6,PALP);add('doi',[-46,-46,92,92],1.6,DOI);add('morto',[-46,-46,92,92],1.6,MORTO);
 add('vida',[-20,-20,40,40],1,'<path d="M0 15C-22 0-14-17 0-6 14-17 22 0 0 15z" fill="#ff3f6c" class="o" style="stroke-width:4.500"/><circle cx="-6" cy="-3" r="3" fill="#fff"/>');
 add('vazio',[-20,-20,40,40],1,'<path d="M0 15C-22 0-14-17 0-6 14-17 22 0 0 15z" fill="#3a3470" class="o" style="stroke-width:4.500"/>');
 add('t1',[-9,-20,18,40],1,'<path d="M0-16Q7-8 6 10 0 18-6 10-7-8 0-16z" fill="#ffe34d" stroke="#ff7a2e" stroke-width="3.500"/>');
 add('t2',[-10,-22,20,44],1,'<path d="M0-18Q8-8 7 12 0 20-7 12-8-8 0-18z" fill="#bff3ff" stroke="#2f8df0" stroke-width="4"/>');
 add('ruim',[-14,-14,28,28],1.2,'<circle r="10" fill="#ff5fae" stroke="#7a1040" stroke-width="4"/><circle cx="-3" cy="-3" r="3.500" fill="#fff"/>');
 add('p0',[-12,-12,24,24],1.6,`<path d="${estrela(10)}" fill="#ffd12e" stroke="#4a2418" stroke-width="2.500" stroke-linejoin="round"/>`);
 ['#ff5f6d','#ffb01f','#6fe05a','#4db5ff','#d08bff'].forEach((c,i)=>add('p'+(i+1),[-9,-9,18,18],1.6,`<circle r="7" fill="${c}" stroke="#4a2418" stroke-width="2.500"/>`));
 add('puff',[-34,-30,68,60],1.8,'<path d="M-20 18a14 14 0 0 1-2-27 17 17 0 0 1 30-13 16 16 0 0 1 20 17 13 13 0 0 1-6 23z" fill="#fff" class="o" style="stroke-width:4"/>');
 add('bum',[-64,-64,128,128],1.8,`<path d="${estrela(58,.6,9)}" fill="#ff7a2e" class="o" style="stroke-width:5"/><path d="${estrela(36,.6,9)}" fill="#ffe34d"/><circle r="12" fill="#fff"/>`);
 add('pl1',[-70,-70,140,140],1.3,'<circle r="52" fill="#ff9a6b" class="o"/><path d="M-50-10Q0 10 50-10M-46 18Q0 38 46 18" stroke="#ffc39d" stroke-width="10" fill="none"/>');
 add('pl2',[-104,-60,208,120],1.3,'<path d="M-90 14Q0 60 90-22" stroke="#4a2418" stroke-width="22" fill="none" stroke-linecap="round"/><circle r="44" fill="#6fd8c8" class="o"/><path d="M-90 14Q0 60 90-22" stroke="#ffe07a" stroke-width="10" fill="none" stroke-linecap="round"/>');
 await Promise.all(P);
 // brilho macio, usado na energia e nos lasers
 const b=document.createElement('canvas');b.width=b.height=128;const q=b.getContext('2d'),r=q.createRadialGradient(64,64,4,64,64,64);r.addColorStop(0,'rgba(255,255,255,1)');r.addColorStop(.35,'rgba(140,240,255,.55)');r.addColorStop(1,'rgba(90,120,255,0)');q.fillStyle=r;q.fillRect(0,0,128,128);spr.luz={c:b,x:-64,y:-64,w:128,h:128};
 for(const [n,c] of[['r1','90,235,255'],['r2','200,110,255'],['r3','255,95,208']]){const e=document.createElement('canvas');e.width=64;e.height=4;const z=e.getContext('2d'),l=z.createLinearGradient(0,0,64,0);l.addColorStop(0,`rgba(${c},0)`);l.addColorStop(.28,`rgba(${c},.85)`);l.addColorStop(.42,'#fff');l.addColorStop(.58,'#fff');l.addColorStop(.72,`rgba(${c},.85)`);l.addColorStop(1,`rgba(${c},0)`);z.fillStyle=l;z.fillRect(0,0,64,4);spr[n]={c:e}}
 })())}
function tela(){const iw=innerWidth,ih=innerHeight,q=Math.min(devicePixelRatio||1,1.75)*qual;cv.width=Math.round(iw*q);cv.height=Math.round(ih*q);K=cv.height/H;W=iw/ih*H;
 fundo=[.35,.8,1.7].map((v,i)=>{const c=document.createElement('canvas');c.width=Math.ceil(W*K);c.height=Math.ceil(H*K);const z=c.getContext('2d');
  if(!i){const l=z.createLinearGradient(0,0,0,c.height);l.addColorStop(0,'#1a1250');l.addColorStop(.5,'#2c1a6e');l.addColorStop(1,'#1a1250');z.fillStyle=l;z.fillRect(0,0,c.width,c.height);
   for(const[x,y,r,k]of[[.2,.3,.5,'255,95,174'],[.85,.62,.55,'70,150,255'],[.45,.9,.4,'160,102,240']])for(const dy of[-1,0,1]){const o=z.createRadialGradient(x*c.width,(y+dy)*c.height,0,x*c.width,(y+dy)*c.height,r*c.height*.6);o.addColorStop(0,`rgba(${k},.30)`);o.addColorStop(1,`rgba(${k},0)`);z.fillStyle=o;z.fillRect(0,0,c.width,c.height)}}
  z.fillStyle=['#b9b4ff','#fff','#ffe9a8'][i];const n=[70,40,16][i]*Math.max(1,W/500);for(let k=0;k<n;k++){z.beginPath();z.arc(R()*c.width,R()*c.height,(1+i*.9+R()*1.3)*K,0,TAU);z.fill()}return{c,v}})}
function des(n,x,y,s=1,a=0,sx=1,branco){const o=spr[n];if(!o)return;const c=Math.cos(a)*s*K,d=Math.sin(a)*s*K;g.setTransform(c*sx,d*sx,-d,c,x*K,y*K);g.drawImage(branco&&o.b||o.c,o.x,o.y,o.w,o.h)}
const base=()=>g.setTransform(K,0,0,K,0,0);
function texto(t,x,y,tam,cor='#fff',s=1,a=0){g.setTransform(Math.cos(a)*s*K,Math.sin(a)*s*K,-Math.sin(a)*s*K,Math.cos(a)*s*K,x*K,y*K);g.font=`800 ${tam}px "Baloo 2","Trebuchet MS",sans-serif`;g.textAlign='center';g.textBaseline='middle';g.lineJoin='round';g.lineWidth=tam*.26;g.strokeStyle='#4a2418';g.strokeText(t,0,0);g.fillStyle=cor;g.fillText(t,0,0)}

/* ---------- sons ---------- */
let ultS={};const som=(n,min,f)=>{const t=performance.now();if(t-(ultS[n]||0)<min)return;ultS[n]=t;f()};
// sons da nave enviados pelo dono do jogo: tiro, laser contínuo e música de fundo (os dois últimos se repetem sem emenda)
const A={tiro:null,laser:null,fundo:null},PER={laser:3.2,fundo:63.95002};let toca={},ligado=0;
function abreSons(){const l=n=>A[n]?Promise.resolve():D.abre('nave_'+n).then(b=>{A[n]=b}).catch(()=>{});return Promise.all([l('tiro'),l('laser'),l('fundo')])}
function solta(b,vol,volta,taxa=1){const c=D.ctx(),s=c.createBufferSource(),q=c.createGain();s.buffer=b;s.playbackRate.value=taxa;q.gain.value=vol;if(volta){s.loop=true;s.loopStart=.12;s.loopEnd=.12+volta}s.connect(q).connect(c.destination);s.start();return{s,q}}
function volume(n,v,t){const o=toca[n];if(o)o.q.gain.setTargetAtTime(v,D.ctx().currentTime,t)}
function para(n,t=.08){const o=toca[n];if(!o)return;delete toca[n];const c=D.ctx();o.q.gain.setTargetAtTime(0,c.currentTime,t);try{o.s.stop(c.currentTime+t*6)}catch{}}
function fundoLiga(){const c=D.ctx();if(!c||!A.fundo||toca.fundo)return;toca.fundo=solta(A.fundo,.001,PER.fundo);volume('fundo',.6,.3)}
function laserSom(on){const c=D.ctx();if(!c||!A.laser)return on?V.laser():0;const v=on?.2+.05*E.cont.laser+.07*E.cont.superl:0;if(on&&!toca.laser)toca.laser=solta(A.laser,.001,PER.laser);if(toca.laser&&v!==ligado){volume('laser',v,.04);ligado=v}}
const V={
 // toca a cada disparo; mais baixo quando a cadência aumenta, para não cobrir o resto
 tiro:()=>som('tiro',95,()=>{if(A.tiro&&D.ctx())solta(A.tiro,.17-.016*E.cont.cad,0,.96+R()*.08);else D.note(1050+R()*120,0,.05,.028,'square',520)}),
 bate:()=>som('bate',60,()=>D.note(420+R()*200,0,.04,.05,'triangle',260)),
 boom:g=>som('boom',70,()=>{D.ruido(0,g?.5:.24,g?.34:.2,g?1500:1900,120);D.note(g?170:260,0,g?.3:.16,.17,'triangle',55)}),
 pega:n=>{[659,784,988,1319].forEach((f,i)=>D.note(f*(1+n*.02),i*.055,.16,.14,'triangle'))},
 evolui:()=>{D.uivo(0,.65,220,1400,.13,14,30);[523,659,784,1047,1319].forEach((f,i)=>D.note(f,.28+i*.07,.4,.13,'triangle'));D.ruido(.25,.5,.12,900,5000,'bandpass')},
 dano:()=>{D.note(330,0,.22,.3,'square',110);D.ruido(0,.2,.25,900,200)},
 laser:()=>som('laser',900,()=>D.uivo(0,.42,1500,900,.035,40,90,'sawtooth')),
 alerta:()=>{for(let i=0;i<3;i++){D.note(440,i*.7,.32,.16,'square',330)}},
 olho:()=>{D.note(900,0,.25,.2,'sawtooth',200);D.ruido(0,.4,.35,2600,200);D.note(1319,.12,.3,.12,'sine')},
 ruim:()=>som('ruim',160,()=>D.note(300,0,.09,.05,'sine',180)),
 solta:i=>{D.note(700-i*28,0,.12,.16,'sine',300);D.ruido(0,.08,.12,1600,500,'bandpass')},
 vitoria:()=>{[[523,0],[523,.14],[523,.28],[659,.42],[784,.62],[659,.8],[784,.94],[1047,1.12]].forEach(([f,a],i)=>{D.note(f,a,i>6?1:.17,.17,'triangle');D.note(f/2,a,i>6?1:.17,.09,'square')})},
 triste:()=>[392,349,311,262].forEach((f,i)=>D.uivo(i*.28,i>2?.8:.26,f,f*.96,.13,5,6,'triangle')),
 band:()=>[[784,0],[988,.12],[1175,.24],[1568,.4]].forEach(([f,a])=>D.note(f,a,.35,.14,'triangle')),
 zuum:()=>{D.uivo(0,1.3,200,1500,.12,9,24);D.ruido(0,1.2,.25,200,2600,'bandpass',.7,.2)}};
// música simples e original, em compassos curtos
const BAIXO=[110,110,131,131,147,147,98,98],MEL=[440,0,523,587,0,659,587,523,440,0,392,440,0,523,0,0,587,0,659,784,0,659,587,0,523,587,659,0,587,523,440,0];
function musica(){if(A.fundo){if(!E.calou)fundoLiga();return}const c=D.ctx();if(!c||c.state!=='running'||E.fase==='derrota')return;const t=c.currentTime,p=E.chefe?.135:.15;if(!E.mt||E.mt<t-.4)E.mt=t+.05;
 while(E.mt<t+.18){const i=E.mi++,a=E.mt-t;if(i%2===0)D.note(BAIXO[(i>>3)%8]*(E.chefe?.94:1)*(i%4===2?2:1),a,.12,.085,'triangle');const m=MEL[i%32];if(m&&E.som)D.note(m*(E.chefe&&i%8>5?1.06:1),a,.1,.028,'square');if(i%4===2)D.ruido(a,.04,.05,6000,5000,'highpass');E.mt+=p}}

/* ---------- estado ---------- */
function novo(){return{fase:'entra',t:0,ft:0,x:W/2,y:560,vx:0,ax:W/2,ay:600,vidas:VIDAS,inv:0,treme:0,clar:0,n:0,cont:{tiros:0,lado:0,laser:0,superl:0,cad:0,nave:0},peca:{},est:0,estT:-9,meus:[],ruins:[],ini:[],part:[],ups:[],cai:[],msg:null,cT:0,lT:0,prox:.6,upT:1.6,planeta:null,plT:6,chefe:null,cara:0,caraT:0,mt:0,mi:0,som:true,rol:0,vel:1,coP:[],esc:ESC[0],mortos:0}}
const poder=()=>{const c=E.cont,ca=1/(.3-.036*c.cad);return (1+c.tiros*1.25)*ca*.8+c.lado*2*3.4*1.15+c.laser*15+c.superl*26};
function po(x,y,vx,vy,n,v,s=1,gr=0,vr=0){if(E.part.length>(qual<1?90:170))return;E.part.push({x,y,vx,vy,n,t:0,v,s,gr,a:R()*TAU,vr:vr||(R()-.5)*8})}
function explode(x,y,s,n=9){po(x,y,0,0,'bum',.3,s*.62,.8,.1);for(let i=0;i<n*(qual<1?.5:1);i++){const a=R()*TAU,v=(70+R()*190)*Math.sqrt(s);po(x,y,Math.cos(a)*v,Math.sin(a)*v,'p'+(R()*6|0),.45+R()*.4,.9*Math.sqrt(s)+R()*.4)}for(let i=0;i<3;i++){const a=R()*TAU;po(x,y,Math.cos(a)*50,Math.sin(a)*50,'puff',.5+R()*.2,.5*s,.7)}}
const diz=(t,cor='#fff',d=1.5,tam=40)=>{E.msg={t,cor,d,tam,i:0}};
const peca=n=>{if(!E.peca[n])E.peca[n]={t:0}};
function pegou(u){const c=E.cont;c[u.k]++;E.n++;V.pega(E.n);E.cara=2;E.caraT=1;for(let i=0;i<14;i++){const a=i/14*TAU;po(u.x,u.y,Math.cos(a)*190,Math.sin(a)*190,'p'+(i%6),.55,1)}po(u.x,u.y,0,0,'luz',.4,1.6,2);
 if(c.lado>0)peca('cor'+Math.min(4,c.lado));if(c.laser>0)peca('las'+Math.min(2,c.laser));if(c.superl>0)peca('sup'+Math.min(2,c.superl));if(c.cad>0)peca('cad');
 let e=0;for(let i=0;i<5;i++)if(E.n>=MARCO[i])e=i;
 if(e>E.est){E.est=e;E.estT=E.ft;V.evolui();diz(NOMES[e],['','#7bff8a','#ffd12e','#6ff0ff','#ff7ad9'][e],1.7,W<700?38:52);E.clar=.35;E.treme=.35;
  if(e>=1)peca('det2');if(e>=2)peca('asa3');if(e>=3){peca('mot4');peca('arm4')}if(e>=4){peca('asa5');peca('cor5')}}
 else{diz(TIPOS[u.k].n,TIPOS[u.k].c,.9,34)}}
function dano(){if(E.inv>0||E.fase!=='jogo')return;E.vidas--;E.inv=2.2;E.treme=.4;E.cara=1;E.caraT=1.2;V.dano();E.coP.push({i:E.vidas,t:0});for(let i=0;i<8;i++){const a=R()*TAU;po(E.x,E.y,Math.cos(a)*150,Math.sin(a)*150,'p1',.5,1)}
 if(E.vidas<=0){E.fase='derrota';E.ft=0;V.triste();explode(E.x,E.y,1.6,14);E.ruins.length=0}}

/* ---------- inimigos ---------- */
function ini(k,x,y,o={}){if(E.ini.length>=(qual<1?16:24))return;const m=INIM[k];E.ini.push(Object.assign({k,x,y,x0:x,t:0,r:m.r,hp:m.hp*(1+E.n*.085),fl:0,vy:92,am:0,f:1.6,at:0,s:1},o))}
// t vai de 0 a 120: a missão dura 60 s e passa por todas as etapas de dificuldade no dobro do ritmo
function onda(t){const q=Math.min(W,820),c=W/2,rx=()=>c+(R()-.5)*(q-110),op=t<30?['d','v','d','z']:t<60?['d','v','z','l','s','o']:t<90?['v','z','l','s','o','t','l','o']:['v','o','z','v'];const o=op[R()*op.length|0];
 if(o==='d'){const n=t<30?3:4,x=rx(),l=R()<.5?-1:1;for(let i=0;i<n;i++)ini('disco',lim(x+l*i*54,c-q/2+50,c+q/2-50),-50-i*42,{am:34,vy:104})}
 else if(o==='v'){const x=lim(rx(),c-q/2+110,c+q/2-110);for(let i=0;i<5;i++)ini('peixe',x+(i-2)*44,-46-Math.abs(i-2)*40,{vy:t<30?125:158})}
 else if(o==='z'){const x=rx();for(let i=0;i<3;i++)ini('disco',x,-46-i*66,{am:Math.min(110,q*.24),f:2.3,vy:112})}
 else if(o==='l'){for(let i=0;i<2;i++)ini('lula',c+(i?1:-1)*q*.24,-60,{am:58,f:2,vy:84,at:t<60?2.6:2})}
 else if(o==='s')ini('siri',rx(),-60,{am:70,f:1.1,vy:58,at:1.7});
 else if(o==='o'){for(let i=0;i<(t<60?2:3);i++)ini('olho',rx(),-50-i*80,{vy:96,cai:1})}
 else if(o==='t')ini('tanque',c+(R()-.5)*q*.3,-84,{am:46,f:.8,vy:40,at:2})}
function tiroRuim(x,y,a,v){if(E.ruins.length<(qual<1?18:30)){E.ruins.push({x,y,vx:Math.sin(a)*v,vy:Math.cos(a)*v});V.ruim()}}
const mira=(x,y)=>Math.atan2(E.x-x,E.y-y);
function mata(e){explode(e.x,e.y,e.r/30,e.r>40?14:9);V.boom(e.r>40);E.mortos++;if(e.r>50)E.treme=.25}

/* ---------- chefe ---------- */
function criaChefe(){const s=Math.min(W*.92/440,1.2);E.chefe={x:W/2,y:-190*s,s,t:0,lt:0,ol:OLHOS.map(([x,y])=>({x,y,hp:1,mx:1,fl:0,m:false})),fl:0,at:.8,pad:0,vivo:true}}
function chefe(dt){const b=E.chefe;b.t+=dt;b.fl=Math.max(0,b.fl-dt*6);for(const o of b.ol)o.fl=Math.max(0,o.fl-dt*5);const alvoY=W<700?250:275;
 if(E.fase!=='jogo')return;
 b.y+=(alvoY+Math.sin(b.t*1.7)*16-b.y)*Math.min(1,dt*1.5);
 if(E.t<LUTA){for(const o of b.ol)o.hp=o.mx=Math.max(20,poder()*1.05);return}
 b.lt+=dt;const amp=Math.max(0,Math.min(W,760)/2-172*b.s)+12;b.x=W/2+Math.sin(b.lt*1.15)*amp;
 b.at-=dt;if(b.at<=0){const v=b.ol.filter(o=>!o.m),o=v[R()*v.length|0];if(o){const x=b.x+o.x*b.s,y=b.y+o.y*b.s;b.pad++;
   if(b.pad%3===0)for(let i=-3;i<=3;i++)tiroRuim(b.x,b.y+80*b.s,i*.3,175);else for(const d of[-.2,0,.2])tiroRuim(x,y,mira(x,y)+d,190)}b.at=1.15}
 if(b.ol.every(o=>o.m))venceu()}
function feriuOlho(o,d,x,y){if(o.m||E.t<LUTA)return;o.hp-=d;if(o.fl<=.15)V.bate();o.fl=1;if(R()<.4)po(x,y,(R()-.5)*160,90+R()*90,'p'+(R()*3|0),.35,.8);
 if(o.hp<=0){o.m=true;const b=E.chefe;explode(b.x+o.x*b.s,b.y+o.y*b.s,1.7,16);V.olho();E.treme=.35;diz(['','MAIS 3!','MAIS 2!','ÚLTIMO OLHO!',''][b.ol.filter(q=>q.m).length]||'','#ffe34d',.8,34)}}
function venceu(){E.fase='chefeCai';E.ft=0;E.ruins.length=0;for(const e of E.ini)mata(e);E.ini.length=0;E.ups.length=0;E.som=false;E.msg=null}

/* ---------- lasers ---------- */
function feixes(){const c=E.cont,l=[],s=E.esc,y=E.y,p=E.ft%1.1;if(E.fase!=='jogo'&&E.fase!=='super')return l;
 if(c.laser>0&&(p<.62||c.laser>1)){l.push([E.x-66*s,y-78*s,15,7.5*c.laser,'r1'],[E.x+66*s,y-78*s,15,7.5*c.laser,'r1'])}
 if(c.laser>1)l.push([E.x-164*s,y+10*s,13,7,'r2'],[E.x+164*s,y+10*s,13,7,'r2']);
 if(c.superl>0)l.push([E.x,y-220*s,c.superl>1?44:28,26*c.superl,'r3']);
 return l}

/* ---------- passo ---------- */
function atira(dt){const c=E.cont,s=E.esc,m=E.meus;E.cT-=dt;E.lT-=dt;if(m.length>150)return;
 if(E.cT<=0){E.cT=.3-.036*c.cad;const n=1+c.tiros;for(let i=0;i<n;i++){const k=i-(n-1)/2;m.push({x:E.x+k*11,y:E.y-(170+(c.superl?40:0))*s-Math.abs(k)*-5,vx:k*24,vy:-760,d:1,n:'t1'})}V.tiro()}
 if(c.lado&&E.lT<=0){E.lT=.3;const P=[88,140,186,239];for(let i=0;i<Math.min(4,c.lado);i++)for(const l of[-1,1])m.push({x:E.x+l*P[i]*s,y:E.y+20*s,vx:l*(6+i*10),vy:-700,d:1.15,n:'t2'})}}
function passo(dt){E.ft+=dt;E.rol+=dt*(E.vel);if(E.caraT>0&&(E.caraT-=dt)<=0)E.cara=0;E.treme=Math.max(0,E.treme-dt);E.clar=Math.max(0,E.clar-dt);E.inv=Math.max(0,E.inv-dt);
 for(const k in E.peca)E.peca[k].t+=dt;for(const p of E.coP)p.t+=dt;if(E.msg&&(E.msg.i+=dt)>E.msg.d)E.msg=null;
 E.esc+=(ESC[E.est]-E.esc)*Math.min(1,dt*5);
 const f=E.fase;
 // presentes, partículas e planetas
 for(let i=E.part.length;i--;){const p=E.part[i];p.t+=dt;if(p.t>=p.v){E.part[i]=E.part[E.part.length-1];E.part.pop();continue}p.x+=p.vx*dt;p.y+=p.vy*dt;p.vx*=1-dt*1.5;p.vy*=1-dt*1.5;p.a+=p.vr*dt}
 for(let i=E.cai.length;i--;){const p=E.cai[i];p.t+=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=520*dt;p.a+=p.vr*dt;if(p.t>2)E.cai.splice(i,1)}
 E.plT-=dt;if(!E.planeta&&E.plT<0)E.planeta={n:R()<.5?'pl1':'pl2',x:R()*W,y:-120,s:.7+R()*.8,v:46};if(E.planeta&&(E.planeta.y+=E.planeta.v*E.vel*dt)>H+140){E.planeta=null;E.plT=5+R()*6}
 if(f==='entra'){E.y=mix(560,600,ease(seg(E.ft,0,.9)));E.esc=mix(E.s0||.42,ESC[0],ease(seg(E.ft,0,.9)));if(E.ft>1){E.fase='jogo';E.ft=0;diz('DESLIZE O DEDO!','#ffe34d',2,W<700?36:48)}return}
 // a nave segue o dedo com suavidade
 if(f==='jogo'||f==='super'){if(dedo&&f==='jogo'){E.ax=dedo.x;E.ay=dedo.y-74}if(f==='super'){E.ax=E.chefe.x;E.ay=620}
  E.ax=lim(E.ax,34,W-34);E.ay=lim(E.ay,190,H-70);const k=1-Math.exp(-dt*15),nx=E.x+(E.ax-E.x)*k;E.vx=mix(E.vx,(nx-E.x)/Math.max(dt,.001),.25);E.x=nx;E.y+=(E.ay-E.y)*k}
 else E.vx*=.9;
 if(f==='derrota'){if(!E.calou){E.calou=1;para('fundo',.4);para('laser');ligado=0}if(R()<dt*14)po(E.x+Math.sin(E.ft*3)*26,E.y+E.ft*E.ft*62,(R()-.5)*50,-70,'puff',.7,.5,.7);if(E.ft>2&&!E.mostrou){E.mostrou=1;E.cb.volta(false)}if(E.ft>2)cv.style.opacity=1-seg(E.ft,2.05,2.6);if(E.ft>2.65)sai(false);return}
 if(f==='jogo'){E.t+=dt;const t=E.t;atira(dt);
  if(t<CHEGA-2){E.prox-=dt;if(E.prox<=0){onda(t*2);E.prox=t<15?mix(2.1,1.6,t/15):t<30?1.55:t<45?1.22:1.5}}
  if(t>CHEGA-3.2&&!E.alerta){E.alerta=1;V.alerta();diz('ALERTA! NAVE GIGANTE!','#ff5f6d',2.6,W<700?32:46)}
  if(t>=CHEGA&&!E.chefe){criaChefe();E.ini.forEach(e=>e.vy=320)}
  if(t>=LUTA&&!E.luta){E.luta=1;diz('ACERTE OS OLHOS!','#ffe34d',1.3,W<700?36:48);E.mi=0}
  // presentes: dois por vez (três se estiver atrasado); o que escapa volta logo
  E.upT-=dt;if(E.upT<=0&&t<LUTA-1&&E.n+E.ups.length<FILA.length&&E.ups.length<(E.n<t/1.75-1||t>33?3:2)){const k=FILA[E.n+E.ups.length];E.ups.push({k,x:lim(W/2+(R()-.5)*Math.min(W,700)*.7,60,W-60),y:-50,t:0});E.upT=t>33?.75:1.05}
  if(t>=DUR&&E.fase==='jogo'){E.fase='super';E.ft=0;E.ruins.length=0;E.meus.length=0;diz('SUPER RAIO!','#ff7ad9',1.3,W<700?46:60);V.evolui();E.n0=1}}
 if(E.fase==='super'){const b=E.chefe,k=Math.floor((E.ft-.45)/.34);for(let i=0;i<=Math.min(3,k);i++)if(!b.ol[i].m)feriuOlho(b.ol[i],1e9,b.x,b.y);E.treme=.2;if(b.ol.every(o=>o.m)&&E.ft>1.9)venceu()}
 if(E.chefe)chefe(dt);
 for(let i=E.ups.length;i--;){const u=E.ups[i];u.t+=dt;const dx=E.x-u.x,dy=E.y-u.y,d=Math.hypot(dx,dy)||1;u.y+=135*dt;u.x+=Math.sin(u.t*2.2)*34*dt;if(d<200){const v=mix(460,150,d/200);u.x+=dx/d*v*dt;u.y+=dy/d*v*dt}
  if(d<54+60*E.esc){E.ups.splice(i,1);pegou(u)}else if(u.y>H+60){E.ups.splice(i,1);E.upT=Math.min(E.upT,.5)}}
 // tiros do jogador
 const b=E.chefe,m=E.meus;for(let i=m.length;i--;){const p=m[i];p.x+=p.vx*dt;p.y+=p.vy*dt;let fim=p.y<-30;
  if(!fim)for(const e of E.ini)if(Math.abs(p.x-e.x)<e.r+5&&Math.abs(p.y-e.y)<e.r+8){e.hp-=p.d;e.fl=1;fim=true;V.bate();if(R()<.3)po(p.x,p.y,(R()-.5)*90,40,'p2',.22,.6);break}
  if(!fim&&b&&b.vivo){for(const o of b.ol)if(!o.m&&Math.hypot(p.x-b.x-o.x*b.s,p.y-b.y-o.y*b.s)<(OR+7)*b.s){feriuOlho(o,p.d,p.x,p.y);fim=true;break}
   if(!fim&&p.y<b.y+72*b.s&&Math.abs(p.x-b.x)<172*b.s*Math.sqrt(Math.max(0,1-((p.y-b.y)/(112*b.s))**2))){fim=true;b.fl=Math.max(b.fl,.35);if(R()<.2)po(p.x,p.y,(R()-.5)*120,80,'p4',.2,.5)}}
  if(fim){m[i]=m[m.length-1];m.pop()}}
 // lasers
 E.fx=feixes();for(const l of E.fx){l[5]=-20;for(const e of E.ini)if(e.y<l[1]&&e.y>-20&&Math.abs(e.x-l[0])<e.r+l[2]*.4){e.hp-=l[3]*dt;e.fl=Math.max(e.fl,.6)}
  if(b&&b.vivo){let hit=null;for(const o of b.ol)if(!o.m&&Math.abs(b.x+o.x*b.s-l[0])<OR*b.s+l[2]*.3)hit=o;if(hit){l[5]=b.y+hit.y*b.s+20*b.s;feriuOlho(hit,l[3]*dt,l[0],l[5])}else if(Math.abs(l[0]-b.x)<170*b.s)l[5]=b.y+60*b.s}}
 laserSom(E.fx.length>0);
 // inimigos
 for(let i=E.ini.length;i--;){const e=E.ini[i];e.t+=dt;e.fl=Math.max(0,e.fl-dt*8);
  if(e.cai&&e.t>1.3){e.vy=Math.min(330,e.vy+260*dt);e.x+=lim(E.x-e.x,-95,95)*dt}else e.x=e.am?lim(e.x0+Math.sin(e.t*e.f)*e.am,e.r,W-e.r):e.x;
  e.y+=e.vy*dt;if(e.at&&e.y>20&&e.y<470){e.ta=(e.ta===undefined?.7:e.ta)-dt;if(e.ta<=0){e.ta=e.at*(E.t<30?1.15:1);const a=mira(e.x,e.y),v=E.t<30?135:160;if(e.k==='tanque')for(const d of[-.5,-.25,0,.25,.5])tiroRuim(e.x,e.y+50,a+d,v);else if(e.k==='siri')for(const d of[-.22,.22])tiroRuim(e.x,e.y+40,a+d,v);else tiroRuim(e.x,e.y+30,a,v)}}
  let sai=e.y>H+70;if(e.hp<=0){mata(e);sai=true}else if(E.fase==='jogo'&&Math.hypot(e.x-E.x,e.y-E.y)<e.r*.66+12&&E.inv<=0){dano();if(e.r<50){mata(e);sai=true}}
  if(sai){E.ini[i]=E.ini[E.ini.length-1];E.ini.pop()}}
 for(let i=E.ruins.length;i--;){const p=E.ruins[i];if(!p)continue;p.x+=p.vx*dt;p.y+=p.vy*dt;let s=p.y>H+20||p.y<-40||p.x<-20||p.x>W+20;if(!s&&Math.hypot(p.x-E.x,p.y-E.y)<16&&E.inv<=0){dano();s=true}if(s&&E.ruins.length){E.ruins[i]=E.ruins[E.ruins.length-1];E.ruins.pop()}}
 final(dt)}

/* ---------- final: explosão, vitória, desmontagem, bandeira e volta ---------- */
const TIRAR=['sup2','cor5','asa5','cor4','sup1','las2','arm4','mot4','cor3','asa3','las1','cor2','cad','det2','cor1'];
function final(dt){const f=E.fase,t=E.ft,b=E.chefe;
 if(f==='chefeCai'){b.x+=Math.sin(t*46)*2.2;b.y+=dt*9;E.treme=.2;E.som=false;if((E.bt=(E.bt||0)-dt)<=0&&t<2.3){E.bt=.13;explode(b.x+(R()-.5)*300*b.s,b.y+(R()-.5)*170*b.s,.9+R()*.9,7);V.boom(R()<.5)}
  if(t>2.35&&b.vivo){b.vivo=false;E.clar=.55;E.treme=.8;D.vibra();for(let i=0;i<5;i++)explode(b.x+(R()-.5)*200*b.s,b.y+(R()-.5)*110*b.s,2.4+R()*1.6,12);D.ruido(0,1.5,.55,1900,60);D.note(120,0,.9,.4,'triangle',36);
   for(let i=0;i<26;i++){const a=i/26*TAU;po(b.x,b.y,Math.cos(a)*(230+R()*190),Math.sin(a)*(230+R()*190),'p'+(i%6),1.1+R()*.5,1.8)}}
  if(t>3.5){E.fase='vitoria';E.ft=0;V.vitoria();E.cara=2;E.caraT=99;E.chefe=null}}
 else if(f==='vitoria'){E.x+=(W/2-E.x)*dt*3;E.y+=(500+Math.sin(t*5)*22-E.y)*dt*3;E.rod=t>.4&&t<1.5?ease(seg(t,.4,1.5))*TAU:0;if((E.bt=(E.bt||0)-dt)<=0){E.bt=.07;po(R()*W,-10,(R()-.5)*60,190+R()*90,'p'+(R()*6|0),2,1.5)}if(t>2.9){E.fase='desmonta';E.ft=0;E.rod=0;E.di=0}}
 else if(f==='desmonta'){E.x+=(W/2-E.x)*dt*3;E.y+=(520+Math.sin(t*4)*8-E.y)*dt*3;const l=TIRAR.filter(n=>E.peca[n]);
  if(t>.35+E.di*.19){if(l.length){const n=l[0];delete E.peca[n];const s=E.esc;E.cai.push({n,x:E.x,y:E.y+170*s,s,vx:(E.di%2?1:-1)*(60+R()*110),vy:-190,a:0,vr:(E.di%2?1:-1)*(1.5+R()*2),t:0});for(const q of[-1,1])po(E.x+q*70*s,E.y,q*70,-30,'puff',.45,.6,.6);V.solta(E.di);E.di++;E.est=Math.min(E.est,Math.ceil(l.length/4))}
   else if(E.est||t<1.2)E.est=0;else if(t>.35+E.di*.19+.7){E.fase='bandeira';E.ft=0;V.band();diz('BRASIL!','#ffdf2b',1.7,W<700?50:64)}}}
 else if(f==='bandeira'){E.x+=(W/2-E.x)*dt*3;E.y+=(520-E.y)*dt*3;E.band=t;if(t>.12&&!E.bp){E.bp=1;for(let i=0;i<22;i++){const a=R()*TAU;po(E.x+40,E.y,Math.cos(a)*220,Math.sin(a)*220,['p3','p2','p4','p0'][i%4],.8,1.3)}}if(t>1.9){E.fase='volta';E.ft=0;V.zuum();E.p0=[E.x,E.y,E.esc]}}
 else if(f==='volta'){E.band+=dt;const u=ease(seg(t,.15,1.5)),A=E.alvo,s=mix(E.p0[2],A.s,u);E.esc=s;const an=A.a*Math.PI/180;E.rod=an*ease(seg(t,0,.7));const bx=A.x+Math.sin(an)*170*A.s,by=A.y-Math.cos(an)*170*A.s;E.x=mix(E.p0[0],bx,u);E.y=mix(E.p0[1],by,u)-Math.sin(u*Math.PI)*70;E.vel=mix(3,1,u);
  if(t>1.55&&!E.mostrou){E.mostrou=1;E.calou=1;para('fundo',.3);para('laser');ligado=0;E.cb.volta(true)}if(t>1.55)cv.style.opacity=1-seg(t,1.55,2.1);if(t>2.12)sai(true)}}
function sai(ok){cancelAnimationFrame(raf);raf=0;const cb=E.cb;para('fundo',.1);para('laser');A.laser=A.fundo=null;cv.style.display='none';cv.style.opacity=1;cv.width=cv.height=1;fundo=[];dedo=null;E=null;cb.fim(ok)}

/* ---------- desenho ---------- */
function nave(){const s=E.esc,x=E.x,y=E.y,a=(E.rod||0)+lim(E.vx/2600,-.2,.2),co=Math.cos(a),si=Math.sin(a),bx=x-si*170*s,by=y+co*170*s,pisca=E.inv>0&&E.fase==='jogo'&&Math.floor(E.inv*14)%2;
 const loc=(u,v)=>[bx+(u*co-v*si)*s,by+(u*si+v*co)*s];
 if(E.est>=2||E.ft-E.estT<.8){g.globalCompositeOperation='lighter';g.globalAlpha=E.est>=2?.28+.1*Math.sin(E.rol*9):.2;des('luz',x,y,(1.4+E.est*.42)*(1+.06*Math.sin(E.rol*7)),0);g.globalAlpha=1;g.globalCompositeOperation='source-over'}
 const fo=(u,v,k)=>{const p=loc(u,v);des('fogo',p[0],p[1],s*k*(.85+R()*.25),a)};fo(0,0,1.05+E.vel*.1);if(E.peca.mot4){fo(-98,12,.75);fo(98,12,.75)}if(E.peca.asa5){fo(-190,0,.6);fo(190,0,.6)}
 if(pisca)g.globalAlpha=.4;
 for(const n of ORDEM){if(n==='casco'){des('casco'+E.cara,bx,by,s,a);continue}const p=E.peca[n];if(!p)continue;const k=mola(p.t),px=loc(0,-150);
  if(k===1)des(n,bx,by,s,a);else des(n,px[0]+(bx-px[0])*k,px[1]+(by-px[1])*k,s*k,a)}
 g.globalAlpha=1;
 if(E.est>=3){g.globalCompositeOperation='lighter';for(const [u,v]of E.peca.sup1?[[0,-390],[-66,-248],[66,-248]]:[[-66,-248],[66,-248]]){const p=loc(u,v);g.globalAlpha=.7+.3*Math.sin(E.rol*14+u);des('luz',p[0],p[1],s*(E.peca.sup2&&!u?1.5:.75))}g.globalAlpha=1;g.globalCompositeOperation='source-over'}
 if(E.band!==undefined){const k=mola(E.band),p=loc(54,-58);des('band',p[0],p[1],s*1.15*k,a+.16+Math.sin(E.rol*9)*.05)}}
function pintaChefe(){const b=E.chefe;if(!b||!b.vivo)return;const s=b.s,a=Math.sin(b.t*1.3)*.03;des('chefe',b.x,b.y,s,a);if(b.fl>.2){g.globalAlpha=b.fl*.4;des('chefe',b.x,b.y,s,a,1,1);g.globalAlpha=1}
 for(const o of b.ol){const x=b.x+o.x*s,y=b.y+o.y*s;if(o.m){des('morto',x,y,s*.94);if(R()<.12)po(x,y,(R()-.5)*20,-60,'puff',.6,.35,.5);continue}
  if(!o.m&&E.t>=LUTA-1&&E.fase==='jogo'){base();g.lineWidth=5;g.strokeStyle=`rgba(255,227,77,${.55+.4*Math.sin(b.t*8)})`;g.beginPath();g.arc(x,y,(OR+11+3*Math.sin(b.t*8))*s,0,TAU);g.stroke()}
  if(o.fl>.55)des('doi',x+(R()-.5)*5,y,s*1.06);else{des('ol',x,y,s);const m=mira(x,y);des('pup',x+Math.sin(m)*13*s,y+Math.cos(m)*13*s,s);des('palp',x,y,s,0,o.x<0?-1:1)}
  if(E.t>=LUTA&&o.hp<o.mx){base();g.fillStyle='#4a2418';g.fillRect(x-25*s,y+(OR+8)*s,50*s,9);g.fillStyle='#7bff8a';g.fillRect(x-23*s,y+(OR+8)*s+2,46*s*Math.max(0,o.hp/o.mx),5)}}}
function barra(){base();const fx=g.createLinearGradient(0,0,0,76);fx.addColorStop(0,'rgba(18,12,48,.85)');fx.addColorStop(.7,'rgba(18,12,48,.6)');fx.addColorStop(1,'rgba(18,12,48,0)');g.fillStyle=fx;g.fillRect(0,0,W,76);const p=W<700?36:46,x0=W<700?24:W/2-330,y=34;for(let i=0;i<VIDAS;i++){const q=E.coP.find(c=>c.i===i&&c.t<.7),bate=i===E.vidas-1&&E.vidas<=3?1+.14*Math.sin(E.rol*12):1;des('vazio',x0+(W<700?26.5:32)*i,y,W<700?.72:.86);if(i<E.vidas)des('vida',x0+(W<700?26.5:32)*i,y,(W<700?.72:.86)*bate);else if(q){g.globalAlpha=1-q.t/.7;des('vida',x0+(W<700?26.5:32)*i+Math.sin(q.t*40)*4,y+q.t*46,.72*(1+q.t*1.5),q.t*3);g.globalAlpha=1}}
 const r=Math.max(0,Math.ceil(DUR-E.t)),tx=`${r/60|0}:${String(r%60).padStart(2,'0')}`;texto(tx,W<700?W-46:W/2+250,y+2,p*.86,r<=10?'#ff8f9f':'#fff',r<=10?1+.08*Math.sin(E.rol*12):1);
 // nível da nave
 base();for(let i=0;i<5;i++){g.beginPath();g.arc(x0+i*20-3,y+30,6.5,0,TAU);g.fillStyle=i<=E.est?'#ffd12e':'#3a3470';g.fill();g.lineWidth=3;g.strokeStyle='#4a2418';g.stroke()}
 const b=E.chefe;if(b&&b.vivo&&E.t>=LUTA-1.5){const k=b.ol.reduce((s,o)=>s+(o.m?0:Math.max(0,o.hp/o.mx)),0)/4,w=Math.min(W-60,520),x=W/2-w/2,yy=80;g.fillStyle='#4a2418';g.beginPath();g.roundRect?g.roundRect(x-5,yy-5,w+10,26,13):g.rect(x-5,yy-5,w+10,26);g.fill();g.fillStyle='#3a3470';g.fillRect(x,yy,w,16);g.fillStyle=k>.5?'#c36bff':k>.25?'#ffb01f':'#ff4f5e';g.fillRect(x,yy,w*k*seg(E.t,LUTA-1.5,LUTA-.4),16);g.fillStyle='rgba(255,255,255,.35)';g.fillRect(x,yy+2,w*k,4)}}
function pinta(){base();const tr=E.treme>0?E.treme*18:0;
 for(const f of fundo){const h=f.c.height,o=(E.rol*f.v*150*K)%h;g.setTransform(1,0,0,1,0,0);g.drawImage(f.c,0,o);g.drawImage(f.c,0,o-h)}
 if(E.planeta){g.globalAlpha=.85;des(E.planeta.n,E.planeta.x,E.planeta.y,E.planeta.s);g.globalAlpha=1}
 if(E.fase==='entra'||E.vel>1.4){base();g.strokeStyle='rgba(255,255,255,.55)';g.lineWidth=3;g.beginPath();for(let i=0;i<16;i++){const x=(i*137.5)%W,y=(E.rol*1500+i*211)%(H+200)-160;g.moveTo(x,y);g.lineTo(x,y+110)}g.stroke()}
 if(tr)g.translate(0,0);const X0=E.x,Y0=E.y;const sx=(R()-.5)*tr,sy=(R()-.5)*tr;cv.style.transform=tr?`translate(${sx}px,${sy}px) scale(1.02)`:'';
 pintaChefe();
 for(const e of E.ini){const a=Math.sin(e.t*4)*.1;des(e.k,e.x,e.y,e.s*(1+e.fl*.06),a);if(e.fl>.45)des(e.k,e.x,e.y,e.s*(1+e.fl*.06),a,1,1)}
 for(const l of E.fx||[]){const w=l[2]*1.55*(1+.14*Math.sin(E.rol*40+l[0])),y1=Math.min(l[5]??-20,l[1]);base();g.drawImage(spr[l[4]].c,l[0]-w/2,y1,w,l[1]-y1)}
 if(E.fase==='super'&&E.chefe){const b=E.chefe,k=seg(E.ft,.1,.5),w=W*.5*k*(1+.05*Math.sin(E.ft*60));base();g.drawImage(spr.r3.c,E.x-w/2,-20,w,E.y-170*E.esc+20)}
 for(const p of E.meus)des(p.n,p.x,p.y,E.est>=3?1.15:1,Math.atan2(p.vx,-p.vy));
 for(const u of E.ups){g.globalAlpha=.5;des('luz',u.x,u.y,1.05+.12*Math.sin(u.t*7));g.globalAlpha=1;des('u_'+u.k,u.x,u.y,.74*(1+.07*Math.sin(u.t*6)),Math.sin(u.t*3)*.12)}
 if(E.fase!=='derrota')nave();for(const p of E.cai){g.globalAlpha=1-seg(p.t,1.3,2);des(p.n,p.x,p.y,p.s,p.a)}g.globalAlpha=1;
 for(const p of E.ruins)des('ruim',p.x,p.y,1+.12*Math.sin(E.rol*18+p.x));
 for(const p of E.part){const k=p.t/p.v;g.globalAlpha=k>.6?1-(k-.6)/.4:1;des(p.n,p.x,p.y,p.s*(1+p.gr*k)*(p.gr?1:1-k*.5),p.a)}g.globalAlpha=1;
 if(E.clar>0){base();g.fillStyle=`rgba(255,255,255,${Math.min(.42,E.clar)})`;g.fillRect(0,0,W,H)}
 if(E.fase==='jogo'||E.fase==='derrota'||E.fase==='super')barra();
 if(E.msg&&E.fase!=='derrota'){const m=E.msg,k=mola(m.i*1.3)*(1-seg(m.i,m.d-.2,m.d));let t=m.tam;base();g.font=`800 ${t}px "Baloo 2","Trebuchet MS",sans-serif`;const l=g.measureText(m.t).width;if(l>W-50)t*=(W-50)/l;texto(m.t,W/2,m.d>1.2?330:300,t,m.cor,Math.max(.01,k),Math.sin(m.i*7)*.03)}
 if(E.fase==='jogo'&&E.t<4&&!dedo){const x=W/2+Math.sin(E.rol*3)*70;base();g.globalAlpha=.9;g.lineWidth=7;g.strokeStyle='#fff';g.beginPath();g.arc(x,E.y+74,20+6*Math.sin(E.rol*8),0,TAU);g.stroke();g.globalAlpha=1}
 if(E.fase==='vitoria')texto('VITÓRIA!',W/2,250,W<700?66:84,'#ffe34d',Math.max(.01,mola(E.ft)),Math.sin(E.ft*5)*.05);
 if(E.fase==='derrota'){const t=E.ft,k=seg(t,0,2);des('casco1',E.x+Math.sin(t*3)*26,Math.min(H+160,E.y+t*t*62)+45,.27,t*2.6);texto('AI, AI, AI!',W/2,300,W<700?46:62,'#ffe34d',Math.max(.01,mola(t)),Math.sin(t*6)*.05);
  if(t>1.1){const q=(1-seg(t,1.1,1.9))**2*Math.hypot(W,H);base();g.fillStyle='#1b1030';g.beginPath();g.rect(-20,-20,W+40,H+40);g.arc(W/2,H*.55,q,0,TAU,true);g.fill()}}}
function quadro(ms){if(!E)return;raf=requestAnimationFrame(quadro);const bruto=(ms-ultimo)/1000;ultimo=ms;const dt=lim(bruto||.016,.001,.05);
 // se o celular não estiver dando conta, diminui a resolução uma vez
 if(bruto>.026&&bruto<.3)lento+=bruto;else lento=Math.max(0,lento-dt*.5);if(lento>2.2&&qual===1){qual=.68;lento=0;tela()}
 passo(dt);if(!E)return;musica();pinta()}
const pos=e=>({x:e.clientX/innerWidth*W,y:e.clientY/innerHeight*H,id:e.pointerId});
function liga(){const p=document.getElementById('game');
 p.addEventListener('pointerdown',e=>{if(E)dedo=pos(e)});
 p.addEventListener('pointermove',e=>{if(E&&dedo&&e.pointerId===dedo.id)dedo=pos(e)});
 for(const t of['pointerup','pointercancel'])addEventListener(t,e=>{if(dedo&&e.pointerId===dedo.id)dedo=null});
 addEventListener('resize',()=>{if(E){const a=W;tela();E.x*=W/a;E.ax*=W/a}});
 document.addEventListener('visibilitychange',()=>{ultimo=performance.now();dedo=null})}
/* alvo: onde o foguete estava na cena principal {x,y,s,a}; volta(ok): prepara a cena por baixo; fim(ok): devolve o controle. ok=false quando acabaram os corações */
function comeca({alvo,s0,volta,fim}){if(!cv){cv=document.getElementById('arcade');g=cv.getContext('2d',{alpha:false});liga()}tela();E=novo();E.alvo=alvo;E.s0=s0;E.esc=s0;E.cb={volta,fim};cv.style.opacity=0;cv.style.display='block';ultimo=performance.now();dedo=null;lento=0;
 cv.animate?cv.animate([{opacity:0},{opacity:1}],{duration:380}).onfinish=()=>{}:0;cv.style.opacity=1;V.zuum();ligado=0;abreSons();raf=requestAnimationFrame(quadro)}
return{prepara,comeca,get ativa(){return!!E},get _(){return{A,toca,get E(){return E},spr,W:()=>W,LUTA,pegou,passo,setD:p=>dedo=p,novo,poder,qual:()=>qual}}}
})();
