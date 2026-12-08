import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
const require = createRequire(import.meta.url);
const origin = 'http://127.0.0.1:8765';
const browser = await chromium.launch({headless:true});
const pages = [
  {path:'/', lang:'es', pdf:'/src/resources/CV.pdf', home:true},
  {path:'/en/', lang:'en', pdf:'/src/resources/CV-EN.pdf', home:true},
  {path:'/cv.html', lang:'es', pdf:'/src/resources/CV.pdf', home:false},
  {path:'/en/cv.html', lang:'en', pdf:'/src/resources/CV-EN.pdf', home:false},
];
const failures=[];
try {
  for (const viewport of [{width:1280,height:900},{width:390,height:844}]) {
    for (const item of pages) {
      const context = await browser.newContext({viewport, reducedMotion:'no-preference', colorScheme:'light'});
      try {
        await context.route('**/*', route => {
          const u = new URL(route.request().url());
          if (u.href==='https://raw.githubusercontent.com/AdolfoGu/AdolfoGu/profile-stats/statistics-light.svg') {
            return route.fulfill({status:200,contentType:'image/svg+xml',headers:{'Access-Control-Allow-Origin':'*'},body:'<svg xmlns="http://www.w3.org/2000/svg"><text>Public repositories</text><text>321</text><text>Original public projects (excl. profile)</text><text>123</text><text>Stars on public repositories</text><text>45</text><text>Forks of public repositories</text><text>6</text><text>Updated 2026-12-08</text></svg>'});
          }
          return u.origin===origin ? route.continue() : route.abort();
        });
        const page=await context.newPage();
        page.setDefaultTimeout(10000);
        const errors=[];
        page.on('pageerror', err=>errors.push(err.name));
        const response=await page.goto(origin+item.path,{waitUntil:'load'});
        assert.equal(response.status(),200);
        assert.equal(await page.locator('html').getAttribute('lang'),item.lang);
        assert.equal(await page.locator('h1').count(),1);
        assert.equal(await page.locator('main').count(),1);
        assert.ok(await page.locator('a[download][href="'+item.pdf+'"]').count()>0);
        const pdf=await context.request.get(origin+item.pdf);
        assert.equal(pdf.status(),200);
        assert.equal((await pdf.body()).subarray(0,5).toString(),'%PDF-');
        const overflow=await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth+2);
        assert.equal(overflow,false,'horizontal page overflow');
        if(item.home) {
          await page.waitForFunction(()=>document.querySelector('[data-stat="0"]')?.textContent==='321');
          await page.keyboard.press('Tab');
          assert.equal(await page.evaluate(()=>document.activeElement.getAttribute('href')),'#main-content');
          const theme=page.locator('#theme-toggle');
          await theme.click();
          assert.equal(await page.locator('html').getAttribute('data-theme'),'dark');
          await page.reload();
          assert.equal(await page.locator('html').getAttribute('data-theme'),'dark');
          await theme.click();
          assert.equal(await page.locator('html').getAttribute('data-theme'),'light');
          const motion=page.locator('#motion-toggle');
          await motion.click();
          assert.equal(await motion.getAttribute('aria-pressed'),'true');
          await motion.click();
          assert.equal(await motion.getAttribute('aria-pressed'),'false');
          await page.emulateMedia({reducedMotion:'reduce'});
          assert.equal(await motion.isVisible(),false,'motion toggle hidden when OS requests reduced motion');
          assert.equal(await page.locator('.identity-art .ring-spin').first().evaluate(el=>getComputedStyle(el).animationName),'none');
        }
        // Execute the trusted test library via the browser automation context, not a page script tag.
        // Keep the site's actual CSP enabled and separately test its enforcement below.
        await page.evaluate(readFileSync(require.resolve('axe-core/axe.min.js'),'utf8'));
        if (!item.home) {
          await page.evaluate(()=>{window.print=()=>{window.__printInvoked=true;};});
          await page.locator('#print-cv').click();
          assert.equal(await page.evaluate(()=>window.__printInvoked),true,'CV print handler works under CSP');
        }
        const blocked=await page.evaluate(async()=>{
          const violation=new Promise(resolve=>{
            document.addEventListener('securitypolicyviolation',event=>resolve(event.blockedURI==='inline'),{once:true});
            setTimeout(()=>resolve(false),1500);
          });
          const script=document.createElement('script');
          script.textContent='window.__unexpectedInlineExecution=true';
          document.head.appendChild(script);
          script.remove();
          return (await violation) && !window.__unexpectedInlineExecution;
        });
        assert.equal(blocked,true,'CSP must block unauthorized inline scripts');
        const result=await page.evaluate(async()=>await window.axe.run(document,{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa']}}));
        const issues=result.violations.map(v=>({rule:v.id,impact:v.impact,nodes:v.nodes.length,targets:v.nodes.map(n=>n.target)}));
        console.log(JSON.stringify({path:item.path,width:viewport.width,accessibility:issues,incomplete:result.incomplete.length}));
        if(issues.some(v=>v.impact==='critical'||v.impact==='serious')) failures.push(item.path+' '+viewport.width+': serious accessibility findings');
        assert.deepEqual(errors,[],'uncaught JavaScript errors');
        if(item.home) {
          await page.locator('#language-alt').click();
          await page.waitForURL(url=>url.origin===origin && url.pathname===(item.lang==='es'?'/en/':'/'));
          assert.equal(await page.locator('html').getAttribute('lang'),item.lang==='es'?'en':'es');
        }
      } catch(error) {
        failures.push(item.path+' '+viewport.width+': '+error.message);
      } finally { await context.close(); }
    }
  }
} finally { await browser.close(); }
assert.deepEqual(failures,[],'Browser and accessibility checks failed');
