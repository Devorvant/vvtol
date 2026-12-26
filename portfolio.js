'use strict';
const byId=id=>document.getElementById(id);
const all=s=>[...document.querySelectorAll(s)];

const frames=all('.frames button'),photos=all('.photos img');
const russian=document.documentElement.lang==='ru';
const featured=russian?[
  ['mc21-fcs','МС-21 · Пассажирский самолёт'],
  ['uav-autonomous','eVTOL · Конвертоплан'],
  ['active-vibration-isolation','Виброизоляционная платформа · Эскиз'],
  ['marine-control','Катер · Виртуальный якорь']
]:[
  ['mc21-fcs','MC-21 · Passenger aircraft'],
  ['uav-autonomous','eVTOL · Tiltrotor concept'],
  ['active-vibration-isolation','Isolation platform · Concept'],
  ['marine-control','Motorboat · Virtual anchor']
];
const hero=document.querySelector('.hero');
const rotation=byId('rotation');
const slideDelay=4000;
let visible=0,start,timer,paused=false,hoveringLink=false;
function scheduleSlide(){
  clearTimeout(timer);
  if(!rotation || paused || document.hidden || hoveringLink || start ||
     document.activeElement===byId('featured') || document.querySelector('dialog[open]')) return;
  timer=setTimeout(()=>setFrame(visible+1),slideDelay);
}
function setPaused(value){
  paused=value;
  rotation.classList.toggle('paused',paused);
  rotation.title=russian?(paused?'Продолжить показ':'Остановить показ'):paused?'Play slideshow':'Pause slideshow';
  rotation.setAttribute('aria-label',rotation.title);
  byId('featured').setAttribute('aria-live',paused?'polite':'off');
  scheduleSlide();
}
if(rotation && frames.length>1){
  const motion=matchMedia('(prefers-reduced-motion: reduce)');
  setPaused(motion.matches);
  rotation.hidden=false;
  rotation.onclick=()=>setPaused(!paused);
  motion.addEventListener('change',e=>{if(e.matches)setPaused(true)});
  document.addEventListener('visibilitychange',scheduleSlide);
  const caption=byId('featured');
  caption.addEventListener('focus',scheduleSlide);
  caption.addEventListener('blur',scheduleSlide);
  caption.addEventListener('pointerenter',e=>{
    if(e.pointerType==='mouse'){hoveringLink=true;scheduleSlide()}
  });
  caption.addEventListener('pointerleave',()=>{hoveringLink=false;scheduleSlide()});
}
function setFrame(i){
  const previous=visible;
  visible=(i+frames.length)%frames.length;
  if(previous===visible){scheduleSlide();return;}
  frames.forEach((b,j)=>{
    b.setAttribute('aria-pressed',j===visible);
    photos[j].classList.toggle('previous',j===previous);
    photos[j].classList.toggle('entering',j===visible);
    photos[j].classList.toggle('shown',j===visible);
    photos[j].setAttribute('aria-hidden',j!==visible);
  });
  const [id,title]=featured[visible];
  byId('featured').href='#'+id;byId('featured').textContent=title;
  scheduleSlide();
}
frames.forEach((button,i)=>{
  button.onclick=()=>setFrame(i);
  button.onkeydown=e=>{
    if(['ArrowRight','ArrowLeft'].includes(e.key)){
      e.preventDefault();setFrame(i+(e.key==='ArrowRight'?1:-1));frames[visible].focus();
    }
  };
});
hero?.addEventListener('touchstart',e=>{start=e.touches[0];scheduleSlide()},{passive:true});
hero?.addEventListener('touchcancel',()=>{start=null;scheduleSlide()},{passive:true});
hero?.addEventListener('touchend',e=>{
  if(!start)return;
  const dx=e.changedTouches[0].clientX-start.clientX,dy=e.changedTouches[0].clientY-start.clientY;
  start=null;
  if(Math.abs(dx)>50&&Math.abs(dx)>Math.abs(dy)*1.6)setFrame(visible-Math.sign(dx));
  else scheduleSlide();
},{passive:true});
const filters=all('.filters button');
function filter(by){
  filters.forEach(btn=>btn.setAttribute('aria-pressed',btn.dataset.filter===by));
  for(const card of all('.card'))card.hidden=by!=='All'&&card.dataset.group!==by;
}
for(const btn of filters)btn.onclick=()=>filter(btn.dataset.filter);
const menu=byId('menu');
function toggleMenu(show){
  menu.setAttribute('aria-expanded',show);
  byId('links').classList.toggle('open',show);
}
menu.onclick=()=>toggleMenu(menu.getAttribute('aria-expanded')!=='true');
document.addEventListener('click',e=>{if(!menu.contains(e.target))toggleMenu(false)});
document.addEventListener('keydown',e=>{if(e.key==='Escape')toggleMenu(false)});

// Project links work from the lab, the About page and shared URLs.
// Keep project and section links shareable across languages.
const languageLink=document.querySelector('header .languages a');
function matchSection(){
  if(languageLink) languageLink.hash=location.hash;
}
matchSection();
window.addEventListener('hashchange',matchSection);
for(const link of all('dialog .languages a'))link.hash=link.closest('dialog').dataset.project;
const projects = all('dialog[data-project]');
function syncProject() {
  const match = projects.find(d => d.dataset.project === location.hash.slice(1));
  projects.forEach(d => {
    if (d.open && d !== match) d.close();
  });
  if (match && !match.open) {
    match.showModal();
    match.scrollTop = 0;
  }
  scheduleSlide();
}
function dismissProject() {
  if (history.state?.projectOpened) history.back();
  else {
    history.replaceState(null, '', '#projects');
    matchSection();
    syncProject();
    byId('projects').scrollIntoView();
  }
}
if (projects.length) {
  // Pin a shorter column only once its last line can be read.
  if ('ResizeObserver' in window) {
    const sizes = new ResizeObserver(entries => {
      for (const {target, contentRect} of entries) {
        if (contentRect.height) target.style.setProperty('--column-height', Math.ceil(contentRect.height) + 'px');
      }
    });
    all('dialog .inside > div').forEach(column => sizes.observe(column));
  }
  document.addEventListener('click', e => {
    const link = e.target.closest('a');
    if (!link || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey || e.button !== 0) return;
    if (projects.some(d => '#' + d.dataset.project === link.getAttribute('href'))) {
      e.preventDefault();
      history.pushState({projectOpened:true}, '', link.hash);
      syncProject();
    } else if (link.closest('dialog') && link.hash === '#partnerships') {
      e.preventDefault();
      history.replaceState(null, '', link.hash);
      matchSection();
      syncProject();
      byId('partnerships').scrollIntoView();
    }
  });
  projects.forEach(d => {
    d.querySelector('.dismiss').onclick = dismissProject;
    d.addEventListener('cancel', e => { e.preventDefault(); dismissProject(); });
    d.addEventListener('click', e => {
      if(e.target === d) dismissProject();
    });
  });
  window.addEventListener('hashchange', syncProject);
  window.addEventListener('popstate', syncProject);
  syncProject();
}
