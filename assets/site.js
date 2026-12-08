
    (() => {
      const root = document.documentElement;
      const button = document.getElementById('theme-toggle');
      const media = window.matchMedia('(prefers-color-scheme: dark)');
      let chosen = null;
      try { chosen = localStorage.getItem('ag-portfolio-theme'); } catch (_) {}
      const update = () => {
        const dark = (chosen || (media.matches ? 'dark' : 'light')) === 'dark';
        root.dataset.theme = dark ? 'dark' : 'light';
        button.textContent = dark ? '☀' : '☾';
        button.setAttribute('aria-label', dark ? 'Activar tema claro' : 'Activar tema oscuro');
      };
      update();
      button.hidden = false;
      const motion = document.getElementById('motion-toggle');
      const art = document.getElementById('identity-art');
      if (motion && art) {
        motion.hidden = false;
        motion.addEventListener('click', () => {
          const paused = art.toggleAttribute('data-paused');
          motion.setAttribute('aria-pressed', String(paused));
          motion.textContent = paused ? (document.documentElement.lang==='en'?'Resume animation':'Reanudar animación') : (document.documentElement.lang==='en'?'Pause animation':'Pausar animación');
        });
      }
      button.addEventListener('click', () => {
        chosen = root.dataset.theme === 'dark' ? 'light' : 'dark';
        try { localStorage.setItem('ag-portfolio-theme', chosen); } catch (_) {}
        update();
      });
      if (media.addEventListener) media.addEventListener('change', update);
    })();
  
(() => {
 const en=document.documentElement.lang==='en';
 const buttons=[...document.querySelectorAll('[data-filter]')], cards=[...document.querySelectorAll('[data-category]')];
 buttons.forEach(b=>b.addEventListener('click',()=>{buttons.forEach(x=>x.setAttribute('aria-pressed',String(x===b)));cards.forEach(c=>c.hidden=b.dataset.filter!=='all'&&c.dataset.category!==b.dataset.filter);}));
 const form=document.querySelector('#profile-query');
 if(form)form.addEventListener('submit',e=>{e.preventDefault();const q=document.querySelector('#query').value.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');const entries=[[/hdi|exper|work|empleo|job|trabajo/,en?'HDI Seguros (2023–present): technology project management and integrations, now focused on AI. SICAPVIP (2022–2023): software development.':'HDI Seguros (2023–actualidad): gestión tecnológica e integraciones, con enfoque actual en IA. SICAPVIP (2022–2023): desarrollo de software.'],[/ia|ai|llm|guardrail|voicebot|chatbot|automat/,en?'Applied AI: evaluation of LLM platforms, guardrails, conversational analytics and automation. See the synthetic-data lab.':'IA aplicada: evaluación de plataformas LLM, guardrails, analítica conversacional y automatización. Consulta el laboratorio sintético.'],[/python|react|tech|stack|api|cloud|skill|habil/,en?'Python, Django, React, React Native, REST APIs, PostgreSQL, Docker, Kubernetes, AWS and Linux.':'Python, Django, React, React Native, APIs REST, PostgreSQL, Docker, Kubernetes, AWS y Linux.'],[/educ|univers|degree|idioma|language/,en?'Computer Systems Engineering, Universidad de Guanajuato (2016–2022). Native Spanish, intermediate English.':'Ingeniería en Sistemas Computacionales, Universidad de Guanajuato (2016–2022). Español nativo e inglés intermedio.'],[/contact|cv|linkedin|email/,en?'Use the LinkedIn and GitHub links or download the public CV.':'Utiliza LinkedIn o GitHub, o descarga el CV público.']];const matches=entries.filter(([r])=>r.test(q)).map(([,v])=>v);document.querySelector('#profile-answer').textContent=matches.join('\n\n')||(en?'No matching public information. Try AI, experience, education or technology.':'No encontré información pública relacionada. Prueba IA, experiencia, formación o tecnologías.');});
 const switcher=document.querySelector('#language-alt');if(switcher)switcher.addEventListener('click',()=>{try{localStorage.setItem('ag-language',switcher.dataset.lang)}catch(_){}});
 const theme=document.getElementById('theme-toggle');if(theme&&en){const sync=()=>theme.setAttribute('aria-label',document.documentElement.dataset.theme==='dark'?'Switch to light theme':'Switch to dark theme');sync();theme.addEventListener('click',sync);}
})();

(()=>{try{if(location.pathname==='/'&&localStorage.getItem('ag-language')==='en'&&!location.hash&&!new URLSearchParams(location.search).has('lang'))location.replace('/en/');}catch(_){}const en=document.documentElement.lang==='en';const map={guardrails:[['Entrada sintética','Synthetic input'],['Reglas y categorías','Rules & categories'],['Hallazgos / revisión','Findings / review']],voicebots:[['Datos sintéticos','Synthetic records'],['Clasificar y contar','Classify & count'],['Indicadores','Metrics']],governance:[['Activo ficticio','Synthetic asset'],['Impacto × prob.','Impact × likelihood'],['Riesgo y brechas','Risk & gaps']],r36s:[['Interfaz web','Web interface'],['Gestión de archivos','File management'],['Validación y respaldo','Validation & backup']],hos:[['Perfil de consola','Console profile'],['Mejoras aisladas','Isolated changes'],['Regresión física','Device regression']],store:[['Catálogo','Catalog'],['Administración / API','Admin / API'],['Notificaciones','Notifications']],portfolio:[['Contenido ES/EN','ES/EN content'],['HTML + CSS + JS','HTML + CSS + JS'],['Pruebas y Pages','Checks & Pages']]};const match=location.pathname.match(/\/cases\/([a-z]+)\.html$/);if(match&&map[match[1]]){const fig=document.createElement('figure');fig.className='diagram';const ns='http://www.w3.org/2000/svg';const svg=document.createElementNS(ns,'svg');svg.setAttribute('viewBox','0 0 600 95');svg.setAttribute('role','img');svg.setAttribute('aria-label',en?'Conceptual workflow':'Flujo conceptual');function node(tag,attrs,txt){const n=document.createElementNS(ns,tag);for(const [k,v] of Object.entries(attrs))n.setAttribute(k,v);if(txt)n.textContent=txt;svg.append(n)}map[match[1]].forEach((l,i)=>{node('rect',{x:8+i*201,y:18,width:182,height:55,rx:8});node('text',{x:99+i*201,y:50,'text-anchor':'middle'},l[en?1:0])});node('path',{d:'M190 46h19m-6-6 6 6-6 6M391 46h19m-6-6 6 6-6 6'});fig.append(svg);const cap=document.createElement('figcaption');cap.textContent=en?'Conceptual architecture diagram; not a production screenshot.':'Diagrama conceptual de arquitectura; no es una captura de producción.';fig.append(cap);document.querySelector('main article')?.append(fig)}})();
