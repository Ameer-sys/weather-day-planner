// Layout checks at six widths for all six pages. See scripts/browser-setup.cjs for options.
const fs=require('node:fs');
const assert=require('node:assert/strict');
const {setup,live}=require('./browser-setup.cjs');
const views=['Today','Forecast','Plan an outing','Saved plans','Updates','Settings'];
(async()=>{
 const {base,browser,close}=await setup();
 const results=[],errors=[];fs.mkdirSync('artifacts/layout',{recursive:true});
 try{
  const page=await browser.newPage({viewport:{width:3440,height:1440}});
  page.on('pageerror',e=>errors.push(e.message));
  await page.goto(base);await page.locator('.page-head .status-chip',{hasText:live}).waitFor();
  await page.emulateMedia({reducedMotion:'reduce'});
  for(const width of [3440,2560,1920,1440,768,390]){
   await page.setViewportSize({width,height:width>1920?1440:width>640?1080:844});
   for(const view of views){
    await page.getByRole('button',{name:view,exact:true}).first().click();
    const metrics=await page.evaluate(()=>{
     const box=s=>{const r=document.querySelector(s).getBoundingClientRect();return {left:r.left,right:r.right,width:r.width};};
     const chart=document.querySelector('.main-chart'),m=chart?.getScreenCTM();
     return {viewport:innerWidth,scroll:document.documentElement.scrollWidth,shell:box('.shell'),sidebar:box('.sidebar'),main:box('.main'),padding:parseFloat(getComputedStyle(document.querySelector('.content')).paddingRight),chart:chart?box('.main-chart'):null,chartPanel:chart?box('.chart-panel'):null,chartScale:m?{x:m.a,y:m.d}:null};
    });
    if(view==='Today'||view==='Plan an outing')await page.screenshot({path:`artifacts/layout/${view==='Today'?'today':'planner'}-${width}.png`,fullPage:true});
    assert.ok(Math.abs(metrics.shell.width-width)<1,`${width} ${view}: shell uses ${metrics.shell.width}px`);
    assert.equal(metrics.sidebar.left,0,`${width} ${view}: sidebar left edge`);
    assert.equal(metrics.main.right,width,`${width} ${view}: main right edge`);
    assert.ok(metrics.scroll<=width,`${width} ${view}: horizontal overflow`);
    if(width>=1440)assert.ok(metrics.padding>=24&&metrics.padding<=32,`${width}: content padding ${metrics.padding}`);
    if(metrics.chartScale){
     assert.ok(Math.abs(metrics.chartScale.x-metrics.chartScale.y)<.001,'Chart is distorted');
     assert.ok(metrics.chart.left>=metrics.chartPanel.left&&metrics.chart.right<=metrics.chartPanel.right,`${width} ${view}: chart escapes its card`);
    }
    results.push({width,view,...metrics});
   }
  }
  await page.setViewportSize({width:3440,height:1440});
  await page.getByRole('button',{name:'Today',exact:true}).first().click();
  await page.route('**/api/forecast?*',r=>r.fulfill({status:502,json:{error:'Test outage'}}));
  await page.getByRole('button',{name:'Refresh',exact:true}).click();
  await page.locator('.page-head .status-chip',{hasText:'OUT OF DATE'}).waitFor();
  const cards=await page.locator('.content-today .panel').evaluateAll(nodes=>nodes.map(el=>{const r=el.getBoundingClientRect();return {left:r.left,right:r.right,top:r.top,bottom:r.bottom};}));
  for(let i=0;i<cards.length;i++)for(let j=i+1;j<cards.length;j++){
   const a=cards[i],b=cards[j];assert.ok(a.right<=b.left+.5||b.right<=a.left+.5||a.bottom<=b.top+.5||b.bottom<=a.top+.5,'Cards overlap when the error banner appears');
  }
  await page.screenshot({path:'artifacts/layout/ultrawide-stale.png',fullPage:true});
  await page.emulateMedia({reducedMotion:'no-preference'});
  assert.notEqual(await page.locator('.plasma-cloud').evaluate(el=>getComputedStyle(el).animationName),'none');
  assert.deepEqual(errors,[]);
  fs.writeFileSync('artifacts/layout/results.json',JSON.stringify({results,errors},null,2));
  console.log(JSON.stringify({viewports:6,pagesPerViewport:6,checks:results.length,errors}));
 }finally{await close();}
})().catch(e=>{console.error(e);process.exitCode=1});
