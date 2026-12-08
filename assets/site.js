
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
