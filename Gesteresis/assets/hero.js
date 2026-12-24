(()=>{
 const root=document.querySelector('.p-hero'),bar=document.querySelector('header')
 const base=document.currentScript.src
 const mobile=matchMedia('(max-width: 900px) and (orientation: portrait)')
 const reduce=matchMedia('(prefers-reduced-motion: reduce)')
 const toggle=root.querySelector('.film-toggle')
 new ResizeObserver(()=>root.style.setProperty('--bar',bar.offsetHeight+'px')).observe(bar)
 let current,paused=false
 function load(){
   current?.pause()
   current?.remove()
   root.classList.remove('has-film')
   toggle.hidden=true
   const files=mobile.matches?['mobile','desktop']:['desktop','mobile']
   function attempt(){
     if(!files.length)return
     const v=document.createElement('video')
     current=v
     v.className='film'
     v.setAttribute('aria-hidden','true')
     v.muted=v.defaultMuted=v.loop=v.playsInline=true
     v.preload='auto'
     v.onloadeddata=()=>{
       if(current!==v)return
       root.classList.add('has-film')
       toggle.hidden=false
       toggle.textContent='Воспроизвести'
       if(!paused&&!reduce.matches)v.play().catch(()=>{})
     }
     v.onplaying=()=>{if(current===v)toggle.textContent='Пауза'}
     v.onpause=()=>{if(current===v)toggle.textContent='Воспроизвести'}
     v.onerror=()=>{if(current===v){root.classList.remove('has-film');toggle.hidden=true;v.remove();attempt()}}
     root.insertBefore(v,toggle)
     v.src=new URL('hero-'+files.shift()+'.mp4',base).href
   }
   attempt()
 }
 toggle.onclick=()=>{paused=!current.paused;if(paused)current.pause();else current.play().catch(()=>{})}
 mobile.addEventListener('change',load)
 reduce.addEventListener('change',()=>{if(reduce.matches)current.pause()})
 load()
})()
