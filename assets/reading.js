/* Progressive long-form navigation; no scroll interception or hidden content. */
(() => {
  'use strict';
  const sections=[...document.querySelectorAll('[data-reading-title]')];
  const dialog=document.getElementById('readingDialog');
  if(!sections.length||!dialog)return;
  const current=document.getElementById('readingCurrent');
  const nav=document.getElementById('readingNav');
  const label=document.querySelector('[data-reading-label]')?.dataset.readingLabel||'阅读路线';
  sections.forEach((s,i)=>{
    const a=document.createElement('a'), n=document.createElement('span');
    a.href=`#${s.id}`;n.textContent=String(i+1).padStart(2,'0');
    a.append(n,document.createTextNode(s.dataset.readingTitle));nav.append(a);
  });
  const links=[...nav.querySelectorAll('a')];
  let scheduled=false;
  function update(){
    scheduled=false;
    const height=document.documentElement.scrollHeight-innerHeight;
    document.documentElement.style.setProperty('--reading-progress',height>0?String(Math.max(0,Math.min(1,scrollY/height))):'0');
    let active=-1;
    sections.forEach((s,i)=>{if(s.getBoundingClientRect().top<=innerHeight*.36)active=i;});
    current.textContent=active<0?label:`${String(active+1).padStart(2,'0')} / ${sections[active].dataset.readingTitle}`;
    links.forEach((a,i)=>{if(i===active)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current');});
  }
  const schedule=()=>{if(!scheduled){scheduled=true;requestAnimationFrame(update);}};
  window.addEventListener('scroll',schedule,{passive:true});window.addEventListener('resize',schedule);
  document.addEventListener('toggle',schedule,true);
  if('ResizeObserver' in window)new ResizeObserver(schedule).observe(document.querySelector('main'));
  document.getElementById('readingOpen').addEventListener('click',()=>dialog.showModal());
  document.getElementById('readingClose').addEventListener('click',()=>dialog.close());
  nav.addEventListener('click',e=>{
    const link=e.target.closest('a');if(!link)return;
    dialog.close();
    const target=document.getElementById(link.hash.slice(1));
    if(target){target.setAttribute('tabindex','-1');requestAnimationFrame(()=>target.focus({preventScroll:true}));}
  });
  document.getElementById('reportPrint').addEventListener('click',()=>{dialog.close();window.print();});
  let printState=[];
  window.addEventListener('beforeprint',()=>{printState=[...document.querySelectorAll('main details')].map(d=>[d,d.open]);printState.forEach(([d])=>d.open=true);});
  window.addEventListener('afterprint',()=>{printState.forEach(([d,open])=>d.open=open);printState=[];schedule();});
  if('IntersectionObserver' in window){
    const observer=new IntersectionObserver(entries=>entries.forEach(entry=>{if(entry.isIntersecting){entry.target.classList.add('is-seen');observer.unobserve(entry.target);}}),{threshold:.15});
    document.querySelectorAll('.section-heading').forEach(el=>observer.observe(el));
  }
  update();
})();
