'use strict';
const $=id=>document.getElementById(id);
const copy={
en:{marine:'Virtual anchor →',title:'Active vibration isolation',project:'View project',lead:'Change the base frequency and compare the platform motion with feedback on and off.',rig:'1-DOF simulation',caption:'Illustrative model · Magnified motion at a fixed playback rate',plot:'Transmissibility',reset:'Reset',active:'Active control',passive:'Passive suspension',base:'Base',plate:'Platform',gain:'Gain',freq:'Base frequency',kv:'Velocity gain',feedback:'Velocity feedback',on:'On',off:'Off',res:'Set to 2 Hz',more:'Model and assumptions',notes:'The base moves sinusoidally with amplitude y₀ = 100 μm. The platform displacement is x. The spring and damper act on relative motion. An ideal actuator applies a force proportional to the absolute velocity of the platform.',constants:'Mass 20 kg · Stiffness 3,158 N/m · Passive damping 40 N·s/m · Natural frequency 2 Hz. Gain is 20 log₁₀ |X/Y|. Both curves show the steady-state displacement ratio. The blue curve retains the chosen gain when feedback is off.',limits:'Illustrative values only. This simplified model omits sensor dynamics, delays, force limits and other axes. At each frequency, both modes use the same motion scale. The animation shows phase and amplitude, not real elapsed time. These are calculated values, not measurements from a test bench.',play:'Play',pause:'Pause',um:'μm',db:'dB',hz:'Hz',units:'N·s/m',axis:'Frequency, Hz',diagram:'A platform supported by two springs with a central actuator over a moving base.'},
ru:{marine:'Виртуальный якорь →',title:'Активная виброизоляция',project:'О проекте',lead:'Измени частоту колебаний основания и сравни движение платформы с обратной связью и без неё.',rig:'Одноосевая модель',caption:'Демонстрационная модель · Темп анимации условный',plot:'АЧХ по перемещению',reset:'Сброс',active:'Активная система',passive:'Пассивная',base:'Основание',plate:'Платформа',gain:'Передача',freq:'Частота основания',kv:'Усиление Kᵥ',feedback:'Связь по скорости',on:'Вкл',off:'Выкл',res:'Задать 2 Гц',more:'Модель и допущения',notes:'Основание совершает гармонические колебания с амплитудой 100 мкм. x — перемещение платформы, y — основания. Пружины и демпфер реагируют на относительное движение. Идеальный привод создаёт силу, пропорциональную абсолютной скорости платформы и направленную против неё.',constants:'Масса 20 кг · Жёсткость 3 158 Н/м · Пассивное демпфирование 40 Н·с/м · Собственная частота 2 Гц. Обе кривые показывают установившееся отношение амплитуд в децибелах, 20 log₁₀ |X/Y|. При отключении связи синяя кривая сохраняется для сравнения.',limits:'Параметры выбраны для иллюстрации. Показаны расчётные значения, а не измерения на стенде. Динамика датчиков, задержки, ограничения привода и связь с другими осями не учитываются. Для каждой частоты масштаб движения одинаков в обоих режимах. Анимация передаёт фазовый сдвиг и соотношение амплитуд при постоянном темпе.',play:'Пуск',pause:'Пауза',um:'мкм',db:'дБ',hz:'Гц',units:'Н·с/м',axis:'Частота, Гц',diagram:'Платформа на двух пружинах с центральным приводом и подвижным основанием.'}
};
let lang=(navigator.language||'').startsWith('ru')?'ru':'en', t=copy[lang], f=f0, kv=350, active=true, paused=matchMedia('(prefers-reduced-motion: reduce)').matches, phase=1.1;
const blue='#52c7ff',orange='#ff975d';
const num=(v,n=1)=>v.toFixed(n).replace('.',lang==='ru'?',':'.');
const grad=(id,colors,vert=false)=>'<linearGradient id="'+id+'" '+(vert?'x1="0" x2="0" y1="0" y2="1"':'')+'>'+colors.split(' ').map((color,i,arr)=>'<stop offset="'+i/(arr.length-1)+'" stop-color="#'+color+'"/>').join('')+'</linearGradient>';
function slab(y,upper){
 let holes='';
 for(let i=0;i<9;i++)for(let j=0;j<3;j++){
   if(!upper&&i>0&&i<8)continue;
   const x=240+(i-4)*(32+j*1.6), cy=y-31+j*12;
   holes+='<ellipse cx="'+x+'" cy="'+(cy+1.3)+'" rx="4" ry="2.1" fill="#cddfec"/><ellipse cx="'+x+'" cy="'+cy+'" rx="4" ry="2.2" fill="#263641"/>';
 }
 return `<path d="M66 ${y} L92 ${y-40}H388L414 ${y}Z" fill="url(#deck)" stroke="#c3d6e5"/>${holes}
 <rect x="66" y="${y}" width="348" height="28" rx="3" fill="url(#edge)" stroke="#526578"/>
 <path d="M68 ${y+1}h344" stroke="#e0f3ff"/><path d="M68 ${y+25}h344" stroke="#03070b" opacity=".8"/>
 <rect x="69" y="${y+5}" width="342" height="2" fill="${upper?'var(--motion)':orange}"/>
 ${[82,398].map(x=>`<circle cx="${x}" cy="${y+16}" r="5" fill="#101620" stroke="#788695"/><path d="M${x-2.6} ${y+16}h5.2" stroke="#889cb1"/>`).join('')}
 <text x="240" y="${y+20}" text-anchor="middle" fill="#e1efff" font-family="monospace" font-size="12" letter-spacing="2">${upper?(lang==='ru'?'20 кг':'20 kg'):'Y'}</text>`;
}
function cylinder(x,y,w,h,fill){
 let r=w/2,d=Math.min(8,w/9);
 return `<path d="M${x-r} ${y}v${h}a${r} ${d} 0 0 0 ${w} 0v-${h}Z" fill="url(#${fill})" stroke="#162636" stroke-width=".8"/><ellipse cx="${x}" cy="${y}" rx="${r}" ry="${d}" fill="url(#deck)" stroke="#9dabb8" stroke-width=".7"/>`;
}
function makeRig(){
 let spiral='';
 for(let layer=0;layer<2;layer++)for(let i=0;i<8;i++){
   let yy=i*13+3;
   const d=layer?`M-19 ${yy}Q-21 ${yy+4} 0 ${yy+5}T19 ${yy+8}`:`M19 ${yy+8}L-19 ${yy+13}`;
   spiral+=`<path d="${d}" stroke="#060d17" stroke-width="8"/><path d="${d}" stroke="${layer?'url(#wire)':'#47586b'}" stroke-width="6"/>`;
 }
 const shafts=[142,338];
 $('rigSvg').innerHTML=`<defs>
 ${grad('deck','667c91 a5bacb 748da4',true)}
 ${grad('edge','354554 5d6e7c 374654 293646 33404c 4b5c6e 233040')}
 ${grad('rod','293847 b6ccdf f2fcff 8396aa 3b4958 8496a7')}
 ${grad('body','142436 3f5269 71869b 35475d 172a40 0d1d2b 435771')}
 ${grad('wire','394c64 c2d8e9 f2fdff 8ea3bd 526a86 8b9eb6')}
 ${grad('copper','543421 b56838 ffba7a c76427 98441a 592c1f')}
 <radialGradient id="shadow"><stop stop-color="#000" stop-opacity=".85"/><stop offset="1" stop-opacity="0"/></radialGradient>
 <g id="helix" stroke-linecap="round" fill="none">${spiral}</g></defs>
 <ellipse cx="240" cy="298" rx="221" ry="25" fill="url(#shadow)"/>
 <g id="ground">${slab(265,false)}
 ${shafts.map(x=>cylinder(x,232,58,14,'body')).join('')}
 ${cylinder(240,232,105,14,'body')}</g>
 <g id="springSet">${shafts.map(x=>`<use x="${x}" href="#helix"/>`).join('')}</g>
 <g id="stage">${shafts.map(x=>cylinder(x,111,55,14,'body')).join('')}${cylinder(240,98,28,102,'rod')}${cylinder(240,107,70,19,'body')}${slab(86,true)}
 <path stroke="var(--motion)" opacity=".8" d="M414 92h27m-5-5 5 5-5 5" fill="none"/><text fill="var(--motion)" font-size="18" x="449" y="97" font-style="italic">x</text></g>
 <g id="drive">${cylinder(240,162,86,72,'body')}${cylinder(240,162,40,5,'rod')}
 ${Array.from({length:10},(_,i)=>`<path d="M197 ${179+i*4}q43 14 86 0" fill="none" stroke="url(#copper)" stroke-width="3"/>`).join('')}
 <path id="light" d="M198 223q42 14 84 0" stroke-width="3" stroke="var(--motion)" fill="none"/>
 <path stroke="${orange}" opacity=".8" d="M414 271h27m-5-5 5 5-5 5" fill="none"/><text fill="${orange}" font-size="18" x="449" y="276" font-style="italic">y</text></g>`;
}
function animate(){
 // Use a single motion scale at each frequency for an honest A/B comparison.
 const h=response(f,active?kv:0), passive=response(f,0);
 const rel=Math.hypot(passive.ratio*Math.cos(passive.phase)-1,passive.ratio*Math.sin(passive.phase));
 const scale=Math.min(23/Math.max(1,passive.ratio),29/Math.max(1,rel));
 const y=-scale*Math.sin(phase), x=-scale*h.ratio*Math.sin(phase+h.phase);
 $('stage').setAttribute('transform','translate(0 '+x+')');
 for(const id of ['ground','drive']) $(id).setAttribute('transform','translate(0 '+y+')');
 $('springSet').setAttribute('transform','translate(0 '+(122+x)+') scale(1 '+((111+y-x)/105)+')');
}
let last,raf;
function frame(now){
 if(last)phase=(phase+Math.min(50,now-last)*.00365)%(2*Math.PI);
 last=now;animate();if(!paused)raf=requestAnimationFrame(frame);
}
function play(){
 $('playIcon').setAttribute('d',paused?'M3 1L14 8 3 15Z':'M3 2h3v12H3zM10 2h3v12h-3z');
 $('pause').lastElementChild.textContent=paused?t.play:t.pause;
 cancelAnimationFrame(raf);last=0;if(!paused)raf=requestAnimationFrame(frame);
}

function draw(){
 const w=$('chart').clientWidth,h=$('chart').clientHeight;if(!w||!h)return;
 const left=41,right=w-15,top=21,bottom=h-46;
 const X=a=>left+frac(a)*(right-left),Y=db=>top+(20-db)/70*(bottom-top),at=X(f);
 let marks='';
 for(let n=20;n>=-50;n-=10){
 const y=Y(n);
 marks+=`<path d="M${left} ${y}H${right}" stroke="${n===0?'#687c91':'#283646'}"/><text x="${left-9}" y="${y+4}" text-anchor="end">${n>0?'+':''}${n}</text>`;
 }
 for(const v of [.3,.5,1,2,3,5,10,20,30]){
 if(w<455 && [.5,3,20].includes(v))continue;
 marks+=`<path d="M${X(v)} ${top}V${bottom}" stroke="#283646"/><text x="${X(v)}" y="${bottom+18}" text-anchor="middle">${v===.3?num(.3):v}</text>`;
 }
 function curve(K,col,dash,alpha){
 let path='';
 for(let i=0;i<=420;i++)path+=(i?'L':'M')+(left+i/420*(right-left)).toFixed(2)+' '+Y(response(freqAt(i/420),K).db).toFixed(2);
 return `<path d="${path}" stroke="${col}" stroke-width="${dash?2:2.7}" stroke-dasharray="${dash?'5 5':'none'}" stroke-linecap="round" fill="none" opacity="${alpha}"/>`;
 }
 function dot(K,col,r){return `<circle cx="${at}" cy="${Y(response(f,K).db)}" r="${r+5}" fill="${col}" opacity=".13"/><circle cx="${at}" cy="${Y(response(f,K).db)}" r="${r}" fill="${col}" stroke="#0a111c" stroke-width="2"/>`}
 $('chart').setAttribute('viewBox',`0 0 ${w} ${h}`);
 $('chart').innerHTML=marks+`<text x="5" y="12">${t.db}</text><text x="${(left+right)/2}" y="${h-4}" text-anchor="middle">${t.axis}</text>
 <path d="M${at} ${top}V${bottom}" stroke="#bcc9d9" stroke-dasharray="3 4"/>
 ${curve(0,orange,true,1)}${curve(kv,blue,false,active?1:.4)}
 ${active?dot(0,orange,4)+dot(kv,blue,6):dot(0,orange,6)}`;
 $('chart').setAttribute('aria-label',t.plot+' · '+$('freqVal').textContent+' · '+$('gainDB').textContent);
}
function display(){
 const a=response(f,kv),p=response(f,0),now=active?a:p;
 const level=num(now.db), diff=num(p.db-a.db), passive=num(p.ratio*baseUm), controlled=num(a.ratio*baseUm), frequency=num(f,2);
 document.body.classList.toggle('off',!active);
 $('rigSvg').style.setProperty('--motion',active?blue:orange);
 $('light').style.opacity=active&&kv?1:.12;
 $('kv').disabled=!active;
 $('on').setAttribute('aria-pressed',active);$('off').setAttribute('aria-pressed',!active);
 $('freq').value=Math.round(frac(f)*2000);$('kv').value=kv;
 $('freqVal').textContent=frequency+' '+t.hz;$('kvVal').textContent=kv+' '+t.units;
 for(const id of ['kv','freq']){
  const input=$(id);input.style.setProperty('--pct',(100*input.value/input.max)+'%');
  input.setAttribute('aria-valuetext',$(id+'Val').textContent);
 }
 $('baseVal').innerHTML=baseUm+' <i>'+t.um+'</i>';
 $('ampl').innerHTML=(active?controlled:passive)+' <i>'+t.um+'</i>';
 $('gainDB').innerHTML=(now.db>=.05?'+':'')+level+' <i>'+t.db+'</i>';
 let msg;
 if(lang==='ru'){
 msg=kv===0?'При нулевом усилении привод не создаёт усилия. Активная и пассивная кривые совпадают.':
 (active?`При ${frequency} Гц обратная связь снижает амплитуду платформы с ${passive} до ${controlled} мкм. Снижение на ${diff} дБ.`:`Обратная связь выключена. При ${frequency} Гц амплитуда платформы равна ${passive} мкм. С обратной связью она составила бы ${controlled} мкм.`);
 if(kv&&p.db-a.db<.05)msg='На этой частоте обратная связь меняет амплитуду менее чем на 0,05 дБ. Попробуй частоту 2 Гц.';
 }else{
 msg=kv===0?'At zero gain, the actuator produces no force. The active and passive responses coincide.':
 (active?`At ${frequency} Hz, feedback reduces platform motion from ${passive} to ${controlled} μm, a reduction of ${diff} dB.`:`Feedback is off. At ${frequency} Hz the platform moves ${passive} μm. Switching on feedback would bring it to ${controlled} μm.`);
 if(kv&&p.db-a.db<.05)msg='At this frequency feedback changes the response by less than 0.05 dB. Try 2 Hz to see the effect near resonance.';
 }
 $('result').textContent=msg;animate();draw();
}
function locale(l){
 const home=l==='ru'?'../ru/':'../';
 const author=l==='ru'?'Сергей Тетерин':'Sergey Teterin';
 document.querySelector('[data-i="marine"]').href="anchor/#"+l;
 document.querySelector('.brand').href=home;
 document.querySelector('.brand span').textContent=author;
 document.querySelector('footer span').textContent=author+' · VVTOL';
 for(const link of document.querySelectorAll('a[data-i="project"]'))link.href=home+'#active-vibration-isolation';
 lang=l;t=copy[l];document.documentElement.lang=l;document.title=t.title+' · VVTOL Lab';
 for(const el of document.querySelectorAll('[data-i]'))el.textContent=t[el.dataset.i];
 $('rigSvg').setAttribute('aria-label',t.diagram);
 $('stage').querySelector('text').textContent=l==='ru'?'20 кг':'20 kg';
 for(const id of ['en','ru'])$(id).setAttribute('aria-pressed',id===l);
 document.querySelector('.scale span').textContent=num(.3);
 play();display();
}
function setFreq(s){f=freqAt(Math.max(0,Math.min(1,s)));if(Math.abs(f-2)<.003)f=2;display()}
$('freq').oninput=e=>setFreq(e.target.value/2000);
$('kv').oninput=e=>{kv=+e.target.value;display()};
$('on').onclick=()=>{active=true;display()};$('off').onclick=()=>{active=false;display()};
$('res').onclick=()=>{f=f0;display()};
$('reset').onclick=()=>{kv=350;active=true;f=f0;phase=1.1;display()};
$('pause').onclick=()=>{paused=!paused;play()};
for(const id of ['ru','en'])$(id).onclick=()=>{
 history.replaceState(null,'','#'+id);
 locale(id);
};
window.addEventListener('hashchange',()=>{
 if(['ru','en'].includes(location.hash.slice(1)))locale(location.hash.slice(1));
});
const graph=$('chart');
function pick(e){const rect=graph.getBoundingClientRect();setFreq((e.clientX-rect.left-41)/(rect.width-56))}
graph.onpointerdown=e=>{graph.setPointerCapture(e.pointerId);pick(e)};
graph.onpointermove=e=>{if(graph.hasPointerCapture(e.pointerId))pick(e)};
if(['ru','en'].includes(location.hash.slice(1)))lang=location.hash.slice(1);makeRig();locale(lang);new ResizeObserver(draw).observe(graph);

