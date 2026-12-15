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
  byId('featured').href='../#'+id;byId('featured').textContent=title;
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
hero.addEventListener('touchstart',e=>start=e.touches[0],{passive:true});
hero.addEventListener('touchend',e=>{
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
