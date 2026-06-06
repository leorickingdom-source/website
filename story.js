/* =====================================================================
   Hide and Seeds — Storytelling : scroll mechanics
   ===================================================================== */
(function(){
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const clamp = (v,a,b)=> Math.max(a, Math.min(b, v));

  /* ---------- LOADER ---------- */
  (function loader(){
    const el = document.getElementById('loader');
    if(!el || reduce){ if(el) el.classList.add('done'); start(); return; }
    const fill = el.querySelector('.fill');
    const pct = el.querySelector('.pct');
    let p = 0;
    const tick = ()=>{
      p += Math.random()*16 + 6;
      if(p >= 100){ p = 100; }
      fill.style.width = p + '%';
      pct.textContent = String(Math.floor(p)).padStart(2,'0') + ' %';
      if(p < 100){ setTimeout(tick, 130); }
      else { setTimeout(()=>{ el.classList.add('done'); start(); }, 350); }
    };
    setTimeout(tick, 200);
  })();

  /* ---------- KINETIC TYPE: split into word/char spans ---------- */
  function splitKinetic(){
    document.querySelectorAll('.kinetic').forEach(k=>{
      if(k.dataset.split) return;
      k.dataset.split = '1';
      const walk = (node)=>{
        [...node.childNodes].forEach(n=>{
          if(n.nodeType === 3){ // text
            const frag = document.createDocumentFragment();
            n.textContent.split(/(\s+)/).forEach(tok=>{
              if(tok.trim() === ''){ frag.appendChild(document.createTextNode(tok)); return; }
              const word = document.createElement('span');
              word.className = 'word';
              [...tok].forEach((c,i)=>{
                const ch = document.createElement('span');
                ch.className = 'ch';
                ch.textContent = c;
                ch.style.transitionDelay = (i*0.022) + 's';
                word.appendChild(ch);
              });
              frag.appendChild(word);
            });
            node.replaceChild(frag, n);
          } else if(n.nodeType === 1 && !n.classList.contains('word')){
            walk(n);
          }
        });
      };
      walk(k);
    });
  }

  /* ---------- MAIN START (after loader) ---------- */
  function start(){
    splitKinetic();
    // trigger hero kinetic immediately
    requestAnimationFrame(()=>{
      document.querySelectorAll('.intro .kinetic').forEach(k=> k.classList.add('in'));
    });
  }

  /* ---------- NAV scroll state ---------- */
  const nav = document.getElementById('nav');
  const onScrollNav = ()=> nav.classList.toggle('scrolled', window.scrollY > 40);
  onScrollNav(); window.addEventListener('scroll', onScrollNav, {passive:true});

  /* ---------- MENU overlay ---------- */
  const menuOv = document.getElementById('menuOv');
  const openMenu = ()=>{ menuOv.classList.add('open'); document.body.classList.add('menu-open'); };
  const closeMenu = ()=>{ menuOv.classList.remove('open'); document.body.classList.remove('menu-open'); };
  document.getElementById('menuBtn').addEventListener('click', openMenu);
  document.getElementById('menuClose').addEventListener('click', closeMenu);
  menuOv.querySelectorAll('a[data-jump]').forEach(a=>{
    a.addEventListener('click', (e)=>{
      e.preventDefault();
      closeMenu();
      const t = document.querySelector(a.getAttribute('href'));
      if(t) setTimeout(()=> t.scrollIntoView({behavior: reduce?'auto':'smooth', block:'start'}), 260);
    });
  });
  window.addEventListener('keydown', e=>{ if(e.key==='Escape') closeMenu(); });

  /* ---------- GENERIC reveal-on-scroll ---------- */
  const revIO = new IntersectionObserver((es)=>{
    es.forEach(e=>{ if(e.isIntersecting){ e.target.classList.add('in'); revIO.unobserve(e.target); }});
  },{threshold:0.14, rootMargin:'0px 0px -8% 0px'});
  document.querySelectorAll('.reveal, .kinetic:not(.intro .kinetic)').forEach(el=> revIO.observe(el));

  // kinetic in non-hero sections
  document.querySelectorAll('.kinetic').forEach(k=>{
    if(k.closest('.intro')) return;
    revIO.observe(k);
  });

  /* ---------- CHAPTER RAIL ---------- */
  const chips = [...document.querySelectorAll('.rail .ch')];
  const sections = chips.map(c=> document.getElementById(c.dataset.target)).filter(Boolean);
  chips.forEach(c=>{
    c.addEventListener('click', ()=>{
      const t = document.getElementById(c.dataset.target);
      if(t) t.scrollIntoView({behavior: reduce?'auto':'smooth', block:'start'});
    });
  });
  const railIO = new IntersectionObserver((es)=>{
    es.forEach(e=>{
      if(e.isIntersecting){
        const id = e.target.id;
        chips.forEach(c=> c.classList.toggle('active', c.dataset.target===id));
      }
    });
  },{threshold:0.0, rootMargin:'-45% 0px -45% 0px'});
  sections.forEach(s=> railIO.observe(s));

  /* ---------- shared rAF scroll dispatcher (declared before its callers) ---------- */
  const fns = [];
  function attachScroll(fn){ fns.push(fn); fn(); }
  let ticking = false;
  function onScrollDispatch(){
    if(ticking) return;
    ticking = true;
    requestAnimationFrame(()=>{ fns.forEach(f=>f()); ticking = false; });
  }
  window.addEventListener('scroll', onScrollDispatch, {passive:true});
  window.addEventListener('resize', ()=> fns.forEach(f=>f()));

  /* ---------- CH 01: SEED word-by-word reveal on scroll ---------- */
  (function seed(){
    const sec = document.getElementById('seed');
    if(!sec || reduce) return;
    const words = [...sec.querySelectorAll('.statement .w')];
    const foot = sec.querySelector('.foot');
    function update(){
      const r = sec.getBoundingClientRect();
      const total = sec.offsetHeight - window.innerHeight;
      const p = clamp(-r.top / total, 0, 1);
      const lit = Math.round(p * (words.length + 4)); // overscan so all light before exit
      words.forEach((w,i)=> w.classList.toggle('lit', i < lit));
      if(foot) foot.classList.toggle('in', p > 0.82);
    }
    attachScroll(update);
  })();

  /* ---------- CH 02: WORK beats active state ---------- */
  (function work(){
    const beats = [...document.querySelectorAll('.beat')];
    if(!beats.length) return;
    const io = new IntersectionObserver((es)=>{
      es.forEach(e=> e.target.classList.toggle('active', e.intersectionRatio > 0.55));
    },{threshold:[0,0.55,0.9]});
    beats.forEach(b=> io.observe(b));
    // play/pause videos as they enter
    const vio = new IntersectionObserver((es)=>{
      es.forEach(e=>{
        const v = e.target.querySelector('video');
        if(!v) return;
        if(e.isIntersecting){ const pr=v.play(); if(pr&&pr.catch) pr.catch(()=>{}); }
        else { v.pause(); }
      });
    },{threshold:0.3});
    beats.forEach(b=> vio.observe(b));
  })();

  /* ---------- CH 03: CRAFT horizontal pinned scroll ---------- */
  (function craft(){
    const sec = document.getElementById('craft');
    if(!sec || reduce) return;
    const track = sec.querySelector('.track');
    const prog = sec.querySelector('.prog .b');
    function update(){
      const r = sec.getBoundingClientRect();
      const total = sec.offsetHeight - window.innerHeight;
      const p = clamp(-r.top / total, 0, 1);
      const maxX = track.scrollWidth - window.innerWidth + 48; // pad
      track.style.transform = 'translateX(' + (-p * Math.max(maxX,0)) + 'px)';
      if(prog) prog.style.width = (p*100).toFixed(1) + '%';
    }
    attachScroll(update);
  })();

  /* ---------- client marquee ---------- */
  const clients = ['ASTRO','PETRONAS','MAXIS','NESTLÉ','TM','AIRASIA','MDEC','GENTING','CELCOM','MAYBANK'];
  const mq = document.getElementById('marquee');
  if(mq){ const mk=()=>clients.map(c=>`<div class="clogo"><span>${c}</span></div>`).join(''); mq.innerHTML = mk()+mk(); }

})();
