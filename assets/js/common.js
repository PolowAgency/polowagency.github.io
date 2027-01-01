import {lerp,reducedMotion,onFrame} from './scroll.js';
import {snd,toggleSound,onSoundChange,armFirstGesture} from './sound.js';
import {T} from './i18n.js';
import {initMix} from './mix/index.js';

const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
export {$,$$};
export const RM=reducedMotion();
if(RM) document.documentElement.classList.add('rm');

export const track=name=>window.va?.('event',{name,data:{page:location.pathname}});

export function initCommon(){
  /* ---------- son ---------- */
  const sndBtn=$('#snd'), sndTxt=$('#sndTxt'), ear=$('#ear'), earTap=$('#earTap');
  onSoundChange(v=>{
    sndBtn.classList.toggle('on',v); sndTxt.textContent=v?T.soundOn:T.soundOff;
    if(ear){ ear.setAttribute('aria-pressed',v); earTap.textContent=v?T.earDone:T.earTap; }
  });
  sndBtn.addEventListener('click',toggleSound);
  if(ear){
    ear.addEventListener('click',toggleSound);
    ear.addEventListener('keydown',e=>{ if(e.key==='Enter'||e.key===' '){ e.preventDefault(); toggleSound(); } });
  }
  armFirstGesture();

  /* ---------- curseur ---------- */
  const cur=$('#cur'); let mx=innerWidth/2,my=innerHeight/2,cx=mx,cy=my;
  addEventListener('pointermove',e=>{mx=e.clientX;my=e.clientY});
  $$('[data-hover], a, button, label.chip, label.pref').forEach(el=>{
    el.addEventListener('mouseenter',()=>{snd.blip(); cur.classList.add('big')});
    el.addEventListener('mouseleave',()=>cur.classList.remove('big'));
    el.addEventListener('click',()=>snd.pop());
  });

  /* ---------- menu ---------- */
  const burger=$('#burger');
  const setMenu=open=>{
    document.body.classList.toggle('menu-open',open);
    burger.setAttribute('aria-expanded',open); burger.setAttribute('aria-label',open?T.menuClose:T.menuOpen);
    if(open) snd.whoosh(.6);
  };
  burger.addEventListener('click',()=>setMenu(!document.body.classList.contains('menu-open')));
  $$('.menu a').forEach(a=>a.addEventListener('click',()=>setMenu(false)));
  addEventListener('keydown',e=>{ if(e.key==='Escape') setMenu(false); });

  /* ---------- header : fond au scroll, masqué en descendant ---------- */
  const hd=$('#hd'); let lastY=0;
  const head=()=>{
    const y=scrollY;
    hd.classList.toggle('solid',y>40);
    hd.classList.toggle('hide',!RM&&y>lastY&&y>200&&!document.body.classList.contains('menu-open')); lastY=y;
  };
  head(); addEventListener('scroll',head,{passive:true});
  if(!RM) onFrame(()=>{ cx=lerp(cx,mx,.2); cy=lerp(cy,my,.2); cur.style.transform=`translate(${cx}px,${cy}px) translate(-50%,-50%)`; });

  /* ---------- mesure sans cookie : clics de contact (Vercel Web Analytics) ---------- */
  document.addEventListener('click',e=>{
    const a=e.target.closest?.('a[href]'); if(!a) return;
    const h=a.href, name=h.includes('calendly.com')?'Rendez-vous':/wa\.me|whatsapp/.test(h)?'WhatsApp':h.startsWith('tel:')?'Téléphone':h.startsWith('mailto:')?'E-mail':'';
    if(name) track(name);
  });

  /* ---------- langue : on mémorise le choix, sans jamais rediriger ---------- */
  $$('.lang a').forEach(a=>a.addEventListener('click',()=>{ try{ localStorage.setItem('polow-lang',a.getAttribute('lang')); }catch{} }));

  /* ---------- offres sur téléphone : listes longues et blocs secondaires repliés (visibles en entier sans JavaScript) ---------- */
  $$('.offer').forEach(o=>{
    const ul=o.querySelector('ul'); if(!ul||ul.children.length<4) return;
    const b=document.createElement('button'); b.type='button'; b.className='more'; b.textContent=T.more; b.setAttribute('aria-expanded','false');
    b.addEventListener('click',()=>{ const v=o.classList.toggle('open'); b.textContent=v?T.less:T.more; b.setAttribute('aria-expanded',v); });
    o.classList.add('cut'); ul.after(b);
  });
  $$('.sub-h:not([id])').forEach((h,i)=>{
    const box=h.nextElementSibling; if(!box) return;
    const mq=matchMedia('(max-width:700px)'), b=document.createElement('button'), ic=document.createElement('i');
    box.id=box.id||'fold'+i; box.dataset.fold=''; h.classList.add('fold');
    b.type='button'; b.className='fold-b'; b.append(...h.childNodes); ic.textContent='+'; ic.setAttribute('aria-hidden','true'); b.append(ic);
    b.setAttribute('aria-controls',box.id); h.append(b);
    const sync=()=>{ b.disabled=!mq.matches; b.setAttribute('aria-expanded',!mq.matches||box.classList.contains('open')); };
    b.addEventListener('click',()=>{ box.classList.toggle('open'); sync(); });
    mq.addEventListener('change',sync); sync();
  });

  /* ---------- révélations, halo, FAQ ---------- */
  const io=new IntersectionObserver(es=>es.forEach(e=>{ if(e.isIntersecting){ e.target.classList.add('in'); io.unobserve(e.target);} }),{threshold:.15});
  $$('.rv, #exp, #steps').forEach(el=>io.observe(el));
  $$('.sv').forEach(c=>c.addEventListener('pointermove',e=>{const r=c.getBoundingClientRect(); c.style.setProperty('--mx',e.clientX-r.left+'px'); c.style.setProperty('--my',e.clientY-r.top+'px');}));
  $$('.q button').forEach(b=>b.addEventListener('click',()=>{
    const q=b.parentElement, o=q.classList.contains('open');
    $$('.q').forEach(x=>{ x.classList.remove('open'); x.querySelector('button').setAttribute('aria-expanded','false'); });
    if(!o){ q.classList.add('open'); b.setAttribute('aria-expanded','true'); }
  }));

  initMix();
}
