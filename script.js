// Scroll reveal
const obs = new IntersectionObserver((entries)=>{
  entries.forEach((e,i)=>{
    if(e.isIntersecting){ setTimeout(()=>e.target.classList.add('in'), i*70); obs.unobserve(e.target); }
  });
},{threshold:.12,rootMargin:'0px 0px -40px 0px'});
document.querySelectorAll('.reveal').forEach(el=>obs.observe(el));

// Mini Tesla: annotated CAD section viewer
document.querySelectorAll('[data-xsec]').forEach(root=>{
  const tabs=[...root.querySelectorAll('.xsec-tab')];
  const select=t=>{
    tabs.forEach(b=>{
      const on=b===t;
      b.setAttribute('aria-selected',on);
      b.tabIndex=on?0:-1;
      document.getElementById(b.getAttribute('aria-controls')).hidden=!on;
    });
  };
  tabs.forEach((t,i)=>{
    t.addEventListener('click',()=>select(t));
    t.addEventListener('keydown',e=>{
      const d=e.key==='ArrowRight'?1:e.key==='ArrowLeft'?-1:0;
      if(!d) return;
      const n=tabs[(i+d+tabs.length)%tabs.length]; select(n); n.focus();
    });
  });
  root.querySelectorAll('.xsec-panel').forEach(p=>{
    const fig=p.querySelector('.xsec-fig');
    const items=[...p.querySelectorAll('[data-n]')];
    let pinned=null;
    const show=n=>{
      fig.classList.toggle('focus',!!n);
      items.forEach(el=>el.classList.toggle('on',!!n&&el.dataset.n===n));
    };
    items.forEach(el=>{
      el.addEventListener('mouseenter',()=>show(el.dataset.n));
      el.addEventListener('mouseleave',()=>show(pinned));
      el.addEventListener('focus',()=>show(el.dataset.n));
      el.addEventListener('blur',()=>show(pinned));
      el.addEventListener('click',()=>{pinned=pinned===el.dataset.n?null:el.dataset.n;show(pinned);});
    });
  });
});

// Dark mode toggle
(()=>{
  const root=document.documentElement;
  const btns=document.querySelectorAll('.theme-toggle');
  const sync=()=>{
    const dark=root.getAttribute('data-theme')==='dark';
    btns.forEach(b=>{
      b.setAttribute('aria-pressed',dark);
      b.setAttribute('aria-label',dark?'Switch to light mode':'Switch to dark mode');
    });
  };
  btns.forEach(b=>b.addEventListener('click',()=>{
    const next=root.getAttribute('data-theme')==='dark'?'light':'dark';
    root.setAttribute('data-theme',next);
    try{localStorage.setItem('theme',next)}catch(e){}
    sync();
  }));
  sync();
})();

// Demo clips: play while on screen, pause when scrolled away
(()=>{
  const vids=document.querySelectorAll('video[data-autoplay]');
  if(!vids.length||matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const vo=new IntersectionObserver(es=>es.forEach(e=>{
    if(e.isIntersecting) e.target.play().catch(()=>{}); else e.target.pause();
  }),{threshold:.5});
  vids.forEach(v=>vo.observe(v));
})();

// Mini Tesla: jump nav (hero buttons + sticky bar that follows the page and tracks the section)
(function(){
  const hero=document.querySelector('.jump');
  if(!hero) return;
  const hdr=document.querySelector('header');
  const setH=()=>document.documentElement.style.setProperty('--hdr-h',(hdr?hdr.offsetHeight:76)+'px');
  setH(); addEventListener('resize',setH);

  const bar=document.createElement('nav');
  bar.className='jump-bar'; bar.setAttribute('aria-label','Page sections');
  const copy=hero.cloneNode(true); copy.removeAttribute('aria-label');
  bar.appendChild(copy); document.body.appendChild(bar);

  // highlight the section currently on screen
  const links=[...copy.querySelectorAll('a[href^="#"]')];
  const items=links.map(a=>({a,el:document.getElementById(a.getAttribute('href').slice(1))})).filter(x=>x.el);
  let current=null;
  const spy=()=>{
    // show the bar once the hero buttons have scrolled up behind the site header
    bar.classList.toggle('show',hero.getBoundingClientRect().bottom<((hdr&&hdr.offsetHeight)||76));
    const y=innerHeight*0.4; let hit=null;
    items.forEach(x=>{ if(x.el.getBoundingClientRect().top<=y) hit=x; });
    if(hit===current) return;
    current=hit;
    items.forEach(x=>{ const on=x===hit; x.a.classList.toggle('active',on); on?x.a.setAttribute('aria-current','true'):x.a.removeAttribute('aria-current'); });
    if(hit&&copy.scrollWidth>copy.clientWidth){
      copy.scrollTo({left:hit.a.offsetLeft-copy.clientWidth/2+hit.a.offsetWidth/2,behavior:'smooth'});
    }
  };
  addEventListener('scroll',spy,{passive:true}); addEventListener('resize',spy); addEventListener('load',spy); spy();
})();
