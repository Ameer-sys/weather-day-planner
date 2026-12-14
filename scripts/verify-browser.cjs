// End-to-end checks of the main ATMOS workflows. See scripts/browser-setup.cjs for options.
const fs=require('node:fs');
const assert=require('node:assert/strict');
const {setup,live}=require('./browser-setup.cjs');
(async()=>{
 const {base,browser,close}=await setup();
 const errors=[],checks=[];fs.mkdirSync('artifacts',{recursive:true});
 const nav=(page,name)=>page.getByRole('button',{name,exact:true}).first().click();
 const chip=page=>page.locator('.page-head .status-chip');
 try{
  const context=await browser.newContext({viewport:{width:1440,height:1000},timezoneId:'America/Los_Angeles',acceptDownloads:true,locale:'en-CA'});
  await context.grantPermissions(['clipboard-read','clipboard-write'],{origin:base});
  const page=await context.newPage();
  page.on('pageerror',e=>errors.push(e.message));

  await page.goto(base);await chip(page).filter({hasText:live}).waitFor();
  assert.equal(await page.locator('h1').innerText(),'Hamilton');
  assert.ok(await page.locator('.hour-cell').count()>=24,'next 24 hours strip');
  assert.equal(await page.locator('.day-row').count(),10,'10-day list');
  assert.doesNotMatch(await page.locator('.content').innerText(),/Unavailable|Try another day|Awaiting/);
  checks.push('First visit opens on live weather for today, never on a past date');

  await page.getByRole('button',{name:'Got it',exact:true}).click();
  await page.reload();await chip(page).filter({hasText:live}).waitFor();
  assert.equal(await page.locator('.welcome').count(),0);checks.push('Welcome card can be dismissed and stays dismissed');

  await page.keyboard.press('/');assert.equal(await page.evaluate(()=>document.activeElement.id),'searchInput');
  await page.keyboard.type('Tok');await page.locator('.search-result',{hasText:'Tokyo'}).waitFor();
  await page.keyboard.press('Enter');await page.locator('h1',{hasText:'Tokyo'}).waitFor();await chip(page).filter({hasText:live}).waitFor();
  assert.match(await page.locator('#liveClock').innerText(),/JST|GMT\+9/);checks.push('Keyboard search switches city and uses its time zone');

  await page.getByRole('button',{name:'Add to favourites',exact:true}).click();
  await page.locator('#searchInput').fill('Ham');await page.locator('.search-result',{hasText:'Hamilton'}).first().click();
  await page.locator('h1',{hasText:'Hamilton'}).waitFor();await page.locator('#searchInput').focus();
  await page.locator('.search-group',{hasText:'Favourites'}).waitFor();
  assert.match(await page.locator('#searchResults').innerText(),/Tokyo/);await page.keyboard.press('Escape');checks.push('Favourites and recent places appear in the search box');

  await nav(page,'Plan an outing');
  assert.ok(await page.locator('#plan-date').inputValue()>=await page.evaluate(()=>new Date().toISOString().slice(0,10)).then(d=>d.slice(0,8)));
  await page.locator('#plan-activity').selectOption('Cycling');
  await page.locator('#plan-start').selectOption('11');await page.locator('#plan-end').selectOption('17');
  assert.ok(await page.locator('.best-day').count()>=14,'best days across the forecast');
  await page.locator('.best-day').nth(2).click();
  const chosen=await page.locator('#plan-date').inputValue();
  await page.locator('.slot-btn').first().click();
  const [from,to]=[await page.locator('#plan-start').inputValue(),await page.locator('#plan-end').inputValue()];
  assert.equal(Number(to)-Number(from),3);checks.push('Best days and best times can be applied with one click');

  await page.getByRole('button',{name:'Save plan',exact:true}).click();
  const saved=await page.locator('.notifier').innerText();assert.match(saved,/Plan saved/,saved);
  await nav(page,'Saved plans');assert.equal(await page.locator('.plan-row').count(),1);
  await page.reload();await chip(page).filter({hasText:live}).waitFor();await nav(page,'Saved plans');
  assert.equal(await page.locator('.plan-row').count(),1);
  const download=page.waitForEvent('download');await page.getByRole('button',{name:/Calendar/}).first().click();
  const ics=fs.readFileSync(await (await download).path(),'utf8');
  assert.match(ics,/BEGIN:VEVENT/);assert.match(ics,/DTSTART:\d{8}T\d{6}Z/);assert.match(ics,/SUMMARY:Cycling/);
  checks.push('Plans persist, and export a calendar event in UTC');

  await page.getByRole('button',{name:'Open',exact:true}).click();
  assert.equal(await page.locator('#plan-activity').inputValue(),'Cycling');assert.equal(await page.locator('#plan-date').inputValue(),chosen);
  await page.getByRole('button',{name:'Share',exact:true}).click();
  const link=await page.evaluate(()=>navigator.clipboard.readText());
  assert.match(link,/lat=43\.2557/);assert.match(link,/act=Cycling/);
  const other=await context.newPage();await other.goto(link);await other.locator('#plan-activity').waitFor();
  assert.equal(await other.locator('#plan-activity').inputValue(),'Cycling');assert.equal(await other.locator('#plan-start').inputValue(),from);await other.close();
  checks.push('Share links reopen the same place, date, hours and activity');

  await nav(page,'Forecast');
  for(const [mode,label] of [['Temperature',/temperature/],['Wind',/wind/],['Rain amount',/millimetres/],['Chance of rain',/percent/]]){
   await page.getByRole('button',{name:mode,exact:true}).click();assert.match(await page.locator('.main-chart').getAttribute('aria-label'),label);
  }
  await page.locator('.chart-hit').nth(10).focus();assert.equal(await page.locator('#chartFloating').isVisible(),true);
  await page.locator('summary').click();assert.ok(await page.locator('.hourly-data tbody tr').count()>=23);await page.locator('summary').click();
  checks.push('Four chart types, keyboard inspector and hourly table');

  await nav(page,'Settings');
  await page.getByLabel('Temperature units').selectOption('F');await page.getByLabel('Wind units').selectOption('mph');await page.getByLabel('Rain units').selectOption('in');
  await nav(page,'Today');
  assert.match(await page.locator('.strip-panel .panel-sub').innerText(),/mph/);assert.match(await page.locator('.details-panel').innerText(),/mph|inHg/);
  await nav(page,'Settings');await page.getByLabel('Temperature units').selectOption('C');await page.getByLabel('Wind units').selectOption('kmh');await page.getByLabel('Rain units').selectOption('mm');
  checks.push('Temperature, wind and rain units');

  await page.evaluate(()=>{const w=JSON.parse(localStorage.getItem('atmos.watches'));w.push({id:'old',place:'Old trip',lat:45,lon:-75,timezone:'America/Toronto',date:'2026-01-02',activity:'Picnic',start:10,end:12});localStorage.setItem('atmos.watches',JSON.stringify(w));});
  await page.reload();await chip(page).filter({hasText:live}).waitFor();await nav(page,'Saved plans');
  await page.locator('.past-plans').waitFor();await page.getByRole('button',{name:/Clear past plans/}).click();
  assert.equal(await page.locator('.past-plans').count(),0);assert.equal(await page.locator('.plan-row').count(),1);checks.push('Past plans are separated and can be cleared');

  await nav(page,'Today');
  await page.route('**/api/forecast?*',r=>r.fulfill({status:502,contentType:'application/json',body:JSON.stringify({error:'Weather provider temporarily unavailable'})}));
  await page.getByRole('button',{name:'Refresh',exact:true}).click();
  await chip(page).filter({hasText:'OUT OF DATE'}).waitFor();assert.match(await page.locator('.advisor-box').innerText(),/Refresh/);
  await page.reload();await chip(page).filter({hasText:'OUT OF DATE'}).waitFor();
  assert.notEqual(await page.locator('.hero-temp').innerText(),'--°','saved forecast shown when offline');checks.push('Failed refresh keeps a clearly labelled saved forecast and pauses advice');
  await page.unroute('**/api/forecast?*');

  await nav(page,'Settings');await page.getByRole('button',{name:'Show demo',exact:true}).click();
  await chip(page).filter({hasText:'DEMO DATA'}).waitFor();await nav(page,'Today');
  await page.getByRole('button',{name:'Show real weather',exact:true}).click();await chip(page).filter({hasText:live}).waitFor();checks.push('Demo is explicit and leaves cleanly');

  await page.emulateMedia({reducedMotion:'reduce'});
  for(const [name,width,height] of [['desktop',1440,1000],['tablet',768,1024],['mobile',390,844]]){
   await page.setViewportSize({width,height});
   for(const view of ['Today','Forecast','Plan an outing','Saved plans','Updates','Settings']){
    await nav(page,view);await page.waitForTimeout(150);
    const sizes=await page.evaluate(()=>({scroll:document.documentElement.scrollWidth,width:innerWidth}));
    assert.ok(sizes.scroll<=sizes.width,`${name} ${view} overflows: ${JSON.stringify(sizes)}`);
    if(view==='Today')await page.screenshot({path:`artifacts/${name}.png`,fullPage:true});
   }
  }
  checks.push('All six pages at 1440, 768 and 390px without horizontal overflow');

  await nav(page,'Settings');await page.getByRole('button',{name:'Reset',exact:true}).click();await page.getByRole('button',{name:'Press again to erase',exact:true}).click();
  await page.waitForURL(base+'/');await chip(page).filter({hasText:live}).waitFor();
  assert.equal(await page.evaluate(()=>Object.keys(localStorage).filter(k=>k.startsWith('atmos.')&&k!=='atmos.lastForecast'&&k!=='atmos.location').length),0);checks.push('Reset erases local data after a second press');

  assert.deepEqual(errors,[]);
  fs.writeFileSync('artifacts/browser-results.json',JSON.stringify({checks,errors},null,2));console.log(JSON.stringify({checks,errors},null,2));
 }finally{await close();}
})().catch(e=>{console.error(e);process.exitCode=1});
