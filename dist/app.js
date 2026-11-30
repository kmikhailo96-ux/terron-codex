(() => {
 'use strict';
 const strings=JSON.parse(document.getElementById('page-strings')?.textContent||'{}');
 const reduced=window.matchMedia('(prefers-reduced-motion: reduce)');
 const menuButton=document.querySelector('.menu-toggle');
 const menu=document.getElementById('mobile-nav');
 function closeMenu(){menu.hidden=true;menuButton.setAttribute('aria-expanded','false');document.body.classList.remove('menu-open');}
 menuButton?.addEventListener('click',()=>{const open=menuButton.getAttribute('aria-expanded')==='true';menu.hidden=open;menuButton.setAttribute('aria-expanded',String(!open));document.body.classList.toggle('menu-open',!open);});
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!menu.hidden){closeMenu();menuButton.focus();}if(e.key==='Tab'&&!menu.hidden){const focusables=[menuButton,...menu.querySelectorAll('a')];if(e.shiftKey&&document.activeElement===focusables[0]){e.preventDefault();focusables.at(-1).focus();}else if(!e.shiftKey&&document.activeElement===focusables.at(-1)){e.preventDefault();focusables[0].focus();}}});
 window.matchMedia('(min-width: 851px)').addEventListener('change',e=>{if(e.matches)closeMenu();});
 // Language changes keep the route, form context and URL filter.
 const languageLink=document.querySelector('.language-switch');
 if(languageLink) languageLink.href+=location.search+location.hash;
 const filters=[...document.querySelectorAll('[data-filter]')];
 const cards=[...document.querySelectorAll('.catalog-grid .product-card')];
 function filter(value,update=true){if(!filters.some(b=>b.dataset.filter===value))value='all';filters.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.filter===value)));let count=0;cards.forEach(c=>{c.hidden=value!=='all'&&c.dataset.category!==value;if(!c.hidden)count++;});const counter=document.getElementById('result-count');if(counter)counter.textContent=String(count);const noun=document.getElementById('result-noun');if(noun)noun.textContent=document.documentElement.lang==='uk'?({one:'модель',few:'моделі',many:'моделей',other:'моделі'}[new Intl.PluralRules('uk').select(count)]):(count===1?'model':'models');if(update){const u=new URL(location.href);value==='all'?u.searchParams.delete('filter'):u.searchParams.set('filter',value);history.replaceState(null,'',u);if(languageLink)languageLink.search=u.search;}}
 if(filters.length){filter(new URLSearchParams(location.search).get('filter')||'all',false);filters.forEach(b=>b.addEventListener('click',()=>filter(b.dataset.filter)));}
 let paused=reduced.matches;
 const motion=document.querySelector('.motion-toggle');
 function setMotion(){document.body.classList.toggle('motion-paused',paused);if(motion){motion.setAttribute('aria-pressed',String(paused));motion.setAttribute('aria-label',paused?strings.controlPlay:strings.controlPause);motion.querySelector('.motion-label').textContent=paused?strings.controlPlay:strings.controlPause;motion.firstElementChild.textContent=paused?'▷':'Ⅱ';}}
 setMotion();motion?.addEventListener('click',()=>{paused=!paused;setMotion();});reduced.addEventListener('change',e=>{paused=e.matches;setMotion();});
 if('IntersectionObserver' in window&&!reduced.matches){
  const observer=new IntersectionObserver(entries=>entries.forEach(entry=>{if(entry.isIntersecting){entry.target.classList.add('is-visible');observer.unobserve(entry.target);}}),{threshold:.08});
  document.querySelectorAll('.section-heading,.mission-inner,.technology-heading,.news-card,.career-strip>div,.application-item').forEach(el=>{el.classList.add('reveal-ready');observer.observe(el);});
  const counts=new IntersectionObserver(entries=>entries.forEach(entry=>{if(!entry.isIntersecting)return;const el=entry.target;counts.unobserve(el);const target=Number(el.dataset.count),suffix=el.dataset.suffix||'';if(paused)return;const start=performance.now();const tick=now=>{const progress=Math.min((now-start)/1200,1),eased=1-Math.pow(1-progress,3);el.textContent=Math.round(target*eased).toLocaleString(document.documentElement.lang)+suffix;if(progress<1&&!paused)requestAnimationFrame(tick);else el.textContent=target.toLocaleString(document.documentElement.lang)+suffix;};requestAnimationFrame(tick);}),{threshold:.5});
  document.querySelectorAll('[data-count]').forEach(el=>counts.observe(el));
 }
 const production=document.querySelector('.production-feature');
 let framePending=false;
 if(production&&!reduced.matches){window.addEventListener('scroll',()=>{if(framePending||paused)return;framePending=true;requestAnimationFrame(()=>{const rect=production.getBoundingClientRect();if(rect.top<innerHeight&&rect.bottom>0){const offset=(innerHeight/2-(rect.top+rect.height/2))*.09;production.firstElementChild.style.transform=`translateY(${Math.max(-45,Math.min(45,offset))}px)`;}framePending=false;});},{passive:true});}
 const form=document.getElementById('contact-form');
 if(form){
  const params=new URLSearchParams(location.search);for(const key of ['model','topic']){const select=form.elements.namedItem(key);if([...select.options].some(o=>o.value===params.get(key)))select.value=params.get(key);}
  const success=document.getElementById('form-success');let enquiry='';
  form.addEventListener('invalid',()=>form.classList.add('invalid'),true);
  form.addEventListener('submit',e=>{e.preventDefault();if(!form.reportValidity())return;const data=new FormData(form);const fields=[...form.querySelectorAll('input:not([type=checkbox]),select,textarea')];enquiry='TERRON ROBOTICS — '+(document.documentElement.lang==='uk'?'Запит':'Enquiry')+'\n\n'+fields.map(field=>{const title=field.closest('label').childNodes[0].textContent.trim();const value=field.tagName==='SELECT'?field.selectedOptions[0].textContent:String(data.get(field.name)||'').trim();return `${title}: ${value||'—'}`;}).join('\n\n');document.getElementById('enquiry-preview').textContent=enquiry;form.hidden=true;success.hidden=false;success.focus();});
  document.getElementById('edit-enquiry').addEventListener('click',()=>{success.hidden=true;form.hidden=false;form.elements.namedItem('name').focus();document.getElementById('copy-status').textContent='';});
  document.getElementById('download-enquiry').addEventListener('click',()=>{const blob=new Blob(['\uFEFF'+enquiry],{type:'text/plain;charset=utf-8'});const href=URL.createObjectURL(blob);const a=document.createElement('a');a.href=href;a.download='terron-enquiry.txt';a.click();setTimeout(()=>URL.revokeObjectURL(href),1000);});
  document.getElementById('copy-enquiry').addEventListener('click',async()=>{try{await navigator.clipboard.writeText(enquiry);document.getElementById('copy-status').textContent=strings.copied;}catch{const range=document.createRange();range.selectNodeContents(document.getElementById('enquiry-preview'));const selection=getSelection();selection.removeAllRanges();selection.addRange(range);document.getElementById('copy-status').textContent=document.documentElement.lang==='uk'?'Текст виділено. Натисніть Ctrl+C або ⌘C.':'Text selected. Press Ctrl+C or ⌘C.';}});
 }
})();
