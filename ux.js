(()=>{
const doc=document.documentElement,key='gesteresis_theme'
const saved=()=>{try{return localStorage.getItem(key)==='dark'?'dark':'light'}catch{return doc.dataset.theme||'light'}}
doc.dataset.theme=saved()
const cabinet=location.pathname.endsWith('/cabinet.html')
function update(){
 const mode=saved()
 doc.dataset.theme=mode
 if(cabinet&&window.themeManager&&window.themeManager.current!==mode)window.themeManager.apply(mode)
 for(const b of document.querySelectorAll('.switch-theme,#btn-toggle-theme')){
  b.title=mode==='dark'?'Светлая тема':'Тёмная тема'
  b.setAttribute('aria-label',b.title)
 }
}
addEventListener('storage',e=>{if(e.key===key)update()})
addEventListener('pageshow',update)
addEventListener('theme:changed',update)
addEventListener('DOMContentLoaded',()=>{
 const header=document.querySelector('header')
 const nav=header?.querySelector('nav,.nav')
 const bar=header?.querySelector('.header-actions,.header-right')||header
 const button=document.createElement('button')
 button.className='switch-theme'
 button.type='button'
 button.innerHTML='<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" aria-hidden="true"><path class="moon" d="M21 13A9 9 0 1 1 11 3a8 8 0 0 0 10 10Z"/><g class="sun"><circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5"/></g></svg>'
 if(cabinet||!bar) document.body.append(button)
 else if(bar===header)bar.append(button)
 else bar.prepend(button)
 button.onclick=()=>{
 const mode=doc.dataset.theme==='dark'?'light':'dark'
 doc.dataset.theme=mode
 try{localStorage.setItem(key,mode)}catch{}
 update()
 }
 update()
 if(cabinet)return
 if(header){
 const logo=header.querySelector('.logo-group,.header-left,.logo,.logo-type')
 if(logo&&!logo.querySelector('a')){
 const a=document.createElement('a')
 a.href='index.html';a.className='home-link'
 a.setAttribute('aria-label','Главная P—11')
 logo.style.position='relative'
 logo.append(a)
 }
 new ResizeObserver(()=>doc.style.setProperty('--nav-height',header.offsetHeight+'px')).observe(header)
 }
 if(nav){
 const menu=document.createElement('button')
 nav.id='site-nav'
 menu.type='button'
 menu.className='menu-switch'
 menu.setAttribute('aria-controls',nav.id)
 menu.innerHTML='<svg width="18" height="18" viewBox="0 0 18 18" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M1 4h16M1 9h16M1 14h16"/></svg>'
 const set=open=>{
 nav.classList.toggle('expanded',open)
 menu.setAttribute('aria-expanded',String(open))
 menu.setAttribute('aria-label',open?'Закрыть меню':'Открыть меню')
 }
 set(false)
 bar.append(menu)
 menu.onclick=()=>set(!nav.classList.contains('expanded'))
 document.addEventListener('click',e=>{if(!menu.contains(e.target))set(false)})
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&nav.classList.contains('expanded')){set(false);menu.focus()}})
 header.addEventListener('focusout',e=>{if(!header.contains(e.relatedTarget))set(false)})
 }
 const modal=document.querySelector('#orderModal')
 if(modal){
 modal.setAttribute('role','dialog')
 modal.setAttribute('aria-modal','true')
 modal.setAttribute('aria-label','Связаться с бюро')
 let opener
 const close=()=>window.closeOrderModal()
 modal.addEventListener('click',e=>{if(e.target===modal)close()})
 new MutationObserver(()=>{
 const shown=modal.style.display==='flex'
 document.body.classList.toggle('contact-open',shown)
 if(shown){opener=document.activeElement;modal.querySelector('button').focus()}
 else opener?.focus({preventScroll:true})
 }).observe(modal,{attributes:true,attributeFilter:['style']})
 document.addEventListener('keydown',e=>{
 if(modal.style.display!=='flex')return
 if(e.key==='Escape')close()
 if(e.key==='Tab'){
 const list=[...modal.querySelectorAll('button,a[href]')]
 const start=list[0],end=list.at(-1)
 if(e.shiftKey&&document.activeElement===start){e.preventDefault();end.focus()}
 else if(!e.shiftKey&&document.activeElement===end){e.preventDefault();start.focus()}
 }
 })
 }
 for(const dot of document.querySelectorAll('.slider-dot,.node-hitbox')){
 dot.setAttribute('role','button');dot.setAttribute('tabindex','0')
 dot.setAttribute('aria-label',dot.classList.contains('slider-dot')?'Фото '+(1+[...document.querySelectorAll('.slider-dot')].indexOf(dot)):'Перейти к проекту '+dot.getAttribute('onclick').split("'")[1])
 dot.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();dot.dispatchEvent(new MouseEvent('click',{bubbles:true}))}}
 }
 const reduced=matchMedia('(prefers-reduced-motion: reduce)')
 if(reduced.matches)document.querySelectorAll('video[autoplay]').forEach(v=>{v.pause();v.controls=true})
 if('IntersectionObserver' in window){
 const observer=new IntersectionObserver(items=>items.forEach(({target,isIntersecting})=>{
 if(!isIntersecting)return
 observer.unobserve(target)
 if(target.classList.contains('reveal'))target.classList.add('active')
 else if(!reduced.matches&&!target.closest('.reveal')&&target.animate)target.animate([{opacity:.12,translate:'0 16px'},{opacity:1,translate:'0 0'}],{duration:550,easing:'cubic-bezier(.2,.65,.3,1)'})
 }),{threshold:0})
 document.querySelectorAll('.reveal,main>section,.gs>section,.wrapper>section,body>section').forEach(e=>observer.observe(e))
 }else document.querySelectorAll('.reveal').forEach(e=>e.classList.add('active'))
})
})()
addEventListener('DOMContentLoaded',()=>{
 const link=document.querySelector('.header-actions .btn-header:not(.primary)')
 if(link&&document.querySelector('#site-nav')){
 const copy=link.cloneNode(false);copy.className='narrow-link';copy.textContent=link.textContent.includes('Продукты')||link.href.includes('projects')?'Продукты':'Главная P—11';document.querySelector('#site-nav').append(copy)
 }
 document.querySelectorAll('details').forEach(d=>d.addEventListener('toggle',()=>{
 const el=d.querySelector('.toggle-hint')
 if(el)el.textContent=d.open?'Свернуть ↑':'Развернуть ↓'
 }))
})
