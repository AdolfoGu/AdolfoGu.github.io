(() => {
 const root=document.documentElement, en=root.lang==='en';
 const button=document.getElementById('theme-toggle');
 const media=window.matchMedia('(prefers-color-scheme: dark)');
 let chosen=null;
 try {
   chosen=localStorage.getItem('ag-portfolio-theme');
   if(location.pathname==='/'&&localStorage.getItem('ag-language')==='en'&&!location.hash&&!new URLSearchParams(location.search).has('lang'))location.replace('/en/');
 } catch (_) {}
 const update=()=>{
   const dark=(chosen||(media.matches?'dark':'light'))==='dark';
   root.dataset.theme=dark?'dark':'light';
   if(button){button.textContent=dark?'☀':'☾';button.setAttribute('aria-label',en?(dark?'Switch to light theme':'Switch to dark theme'):(dark?'Activar tema claro':'Activar tema oscuro'));}
 };
 update();
 if(button){button.hidden=false;button.addEventListener('click',()=>{chosen=root.dataset.theme==='dark'?'light':'dark';try{localStorage.setItem('ag-portfolio-theme',chosen)}catch(_){}update();});}
 if(media.addEventListener)media.addEventListener('change',update);
 const motion=document.getElementById('motion-toggle'),art=document.getElementById('identity-art');
 if(motion&&art){motion.hidden=false;motion.addEventListener('click',()=>{const paused=art.toggleAttribute('data-paused');motion.setAttribute('aria-pressed',String(paused));motion.textContent=paused?(en?'Resume animation':'Reanudar animación'):(en?'Pause animation':'Pausar animación');});}
 document.querySelectorAll('a[data-lang]').forEach(a=>a.addEventListener('click',()=>{try{localStorage.setItem('ag-language',a.dataset.lang)}catch(_){}}));
})();
