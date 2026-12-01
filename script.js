document.documentElement.classList.add('js');
document.addEventListener('DOMContentLoaded',()=>{
  const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
  const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
  $('#ano').innerHTML='&copy; '+new Date().getFullYear();

  // Header, progresso e link ativo
  const hd=$('header'),bar=$('.bar-p'),links=$$('nav a'),secs=links.map(a=>$(a.getAttribute('href'))),qc=$('.qc');
  let ly=scrollY;
  const onScroll=()=>{
    const m=document.documentElement.scrollHeight-innerHeight;
    hd.classList.toggle('s',scrollY>30);
    bar.style.setProperty('--p',m>0?scrollY/m:0);
    const dy=scrollY-ly;
    if(Math.abs(dy)>6){
      const atEnd=scrollY+innerHeight>=document.documentElement.scrollHeight-8;
      qc.classList.toggle('hide',scrollY<200||(dy>0&&scrollY>280&&!atEnd));
      ly=scrollY;
    }
    if(scrollY<200)qc.classList.add('hide');
    let cur=-1;secs.forEach((s,i)=>{if(s&&s.getBoundingClientRect().top<innerHeight*.4)cur=i});
    links.forEach((a,i)=>a.classList.toggle('on',i===cur));
  };
  let tk=0;const req=()=>{if(!tk){tk=1;requestAnimationFrame(()=>{tk=0;onScroll()})}};
  onScroll();addEventListener('scroll',req,{passive:true});

  // Menu mobile
  const bg=$('.burger'),nav=$('#menu');
  const set=o=>{nav.classList.toggle('open',o);bg.setAttribute('aria-expanded',o);bg.setAttribute('aria-label',o?'Fechar menu':'Abrir menu')};
  bg.addEventListener('click',()=>set(!nav.classList.contains('open')));
  links.forEach(a=>a.addEventListener('click',()=>set(false)));
  addEventListener('keydown',e=>{if(e.key==='Escape')set(false)});
  matchMedia('(min-width: 901px)').addEventListener('change',()=>set(false));

  // Revelação ao rolar
  const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}}),{threshold:.12,rootMargin:'0px 0px -5% 0px'});
  $$('.rv').forEach(el=>{el.style.setProperty('--d',(Array.prototype.indexOf.call(el.parentElement.children,el)%3)*90+'ms');io.observe(el)});

  // Brilho que segue o cursor nos cards
  if(matchMedia('(hover: hover)').matches)$$('.card,.pc').forEach(c=>c.addEventListener('pointermove',e=>{
    const r=c.getBoundingClientRect();c.style.setProperty('--mx',e.clientX-r.left+'px');c.style.setProperty('--my',e.clientY-r.top+'px');
  }));

  if(reduce||matchMedia('(max-width: 900px), (hover: none)').matches)return;
  // Constelação discreta no hero
  const cv=$('.hero canvas'),x=cv.getContext('2d'),dpr=Math.min(devicePixelRatio||1,2);
  let W,H,pts=[],run=true,m={x:-999,y:-999};
  const size=()=>{const r=cv.getBoundingClientRect();W=r.width;H=r.height;cv.width=W*dpr;cv.height=H*dpr;x.setTransform(dpr,0,0,dpr,0,0);
    pts=Array.from({length:Math.min(70,Math.floor(W*H/18000))},()=>({x:Math.random()*W,y:Math.random()*H,vx:(Math.random()-.5)*.25,vy:(Math.random()-.5)*.25}))};
  size();addEventListener('resize',size);
  cv.parentElement.addEventListener('pointermove',e=>{const r=cv.getBoundingClientRect();m.x=e.clientX-r.left;m.y=e.clientY-r.top});
  cv.parentElement.addEventListener('pointerleave',()=>m.x=m.y=-999);
  new IntersectionObserver(([e])=>run=e.isIntersecting).observe(cv);
  (function loop(){requestAnimationFrame(loop);if(!run)return;x.clearRect(0,0,W,H);
    for(const p of pts){p.x+=p.vx;p.y+=p.vy;if(p.x<0||p.x>W)p.vx*=-1;if(p.y<0||p.y>H)p.vy*=-1;x.fillStyle='rgba(167,139,250,.8)';x.beginPath();x.arc(p.x,p.y,1.5,0,6.283);x.fill()}
    for(let i=0;i<pts.length;i++){const a=pts[i];
      for(let j=i+1;j<pts.length;j++){const b=pts[j],d=Math.hypot(a.x-b.x,a.y-b.y);if(d<120){x.strokeStyle=`rgba(139,92,246,${(1-d/120)*.35})`;x.beginPath();x.moveTo(a.x,a.y);x.lineTo(b.x,b.y);x.stroke()}}
      const d=Math.hypot(a.x-m.x,a.y-m.y);if(d<150){x.strokeStyle=`rgba(196,181,253,${(1-d/150)*.5})`;x.beginPath();x.moveTo(a.x,a.y);x.lineTo(m.x,m.y);x.stroke()}}
  })();
});
