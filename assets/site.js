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

const languageLink = document.querySelector('#language-alt');
if (languageLink) {
  const alternate = languageLink.getAttribute('href');
  const sections = [...document.querySelectorAll('main section[id]')];
  const syncLanguageLink = () => {
    const headerHeight = document.querySelector('header').offsetHeight;
    const current = sections.filter(section => section.getBoundingClientRect().top <= headerHeight + 120).pop();
    languageLink.href = alternate + (current && current.id !== 'inicio' ? '#' + current.id : '');
  };
  window.addEventListener('scroll', syncLanguageLink, { passive: true });
  window.addEventListener('pageshow', syncLanguageLink);
  syncLanguageLink();
}

async function refreshRepoStats() {
  const date = document.getElementById('stats-date');
  if (!date) return;
  const response = await fetch('https://raw.githubusercontent.com/AdolfoGu/AdolfoGu/profile-stats/statistics-light.svg');
  if (!response.ok) return;
  const doc = new DOMParser().parseFromString(await response.text(), 'image/svg+xml');
  const labels = ['Public repositories', 'Original public projects (excl. profile)', 'Stars on public repositories', 'Forks of public repositories'];
  const lines = [...doc.querySelectorAll('text')];
  const values = labels.map(label => lines.find(line => line.textContent === label)?.nextElementSibling?.textContent);
  const stamp = lines.map(line => line.textContent.match(/Updated (\d{4}-\d{2}-\d{2})/)).find(Boolean);
  if (!stamp || !values.every(value => /^\d+$/.test(value))) return;
  document.querySelectorAll('[data-stat]').forEach(node => {
    node.textContent = values[Number(node.dataset.stat)];
  });
  date.dateTime = date.textContent = stamp[1];
}
// Keep the dated HTML snapshot available when the public feed is offline.
refreshRepoStats().catch(() => {});
