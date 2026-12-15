'use strict';
const byId=id=>document.getElementById(id);
const all=s=>[...document.querySelectorAll(s)];

const frames=all('.frames button'),photos=all('.photos img');
const featured=[
  ['mc21-fcs','MC-21 · Passenger aircraft'],
  ['uav-autonomous','eVTOL · Tiltrotor concept'],
  ['active-vibration-isolation','Isolation platform · Concept']
];
let visible=0,start;
function setFrame(i){
  visible=(i+frames.length)%frames.length;
  frames.forEach((b,j)=>{
    b.setAttribute('aria-pressed',j===visible);
    photos[j].classList.toggle('shown',j===visible);
    photos[j].setAttribute('aria-hidden',j!==visible);
  });
  const [id,title]=featured[visible];
  byId('featured').href='#'+id;byId('featured').textContent=title;
}
frames.forEach((button,i)=>{
  button.onclick=()=>setFrame(i);
  button.onkeydown=e=>{
    if(['ArrowRight','ArrowLeft'].includes(e.key)){
      e.preventDefault();setFrame(i+(e.key==='ArrowRight'?1:-1));frames[visible].focus();
    }
  };
});
const hero=document.querySelector('.hero');
hero?.addEventListener('touchstart',e=>start=e.touches[0],{passive:true});
hero?.addEventListener('touchend',e=>{
  if(!start)return;
  const dx=e.changedTouches[0].clientX-start.clientX,dy=e.changedTouches[0].clientY-start.clientY;
  if(Math.abs(dx)>50&&Math.abs(dx)>Math.abs(dy)*1.6)setFrame(visible-Math.sign(dx));
  start=null;
},{passive:true});
const filters=all('.filters button');
function filter(by){
  filters.forEach(btn=>btn.setAttribute('aria-pressed',btn.textContent===by));
  for(const card of all('.card'))card.hidden=by!=='All'&&card.dataset.group!==by;
}
for(const btn of filters)btn.onclick=()=>filter(btn.textContent);
const menu=byId('menu');
function toggleMenu(show){
  menu.setAttribute('aria-expanded',show);
  byId('links').classList.toggle('open',show);
}
menu.onclick=()=>toggleMenu(menu.getAttribute('aria-expanded')!=='true');
document.addEventListener('click',e=>{if(!menu.contains(e.target))toggleMenu(false)});
document.addEventListener('keydown',e=>{if(e.key==='Escape')toggleMenu(false)});

// Project links work from the lab, the About page and shared URLs.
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
}
function dismissProject() {
  if (history.state?.projectOpened) history.back();
  else {
    history.replaceState(null, '', '#projects');
    syncProject();
    byId('projects').scrollIntoView();
  }
}
if (projects.length) {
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
