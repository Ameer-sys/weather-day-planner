// Shared setup for the Playwright checks. Offline by default: a deterministic fake of Open-Meteo
// (test/fixtures/fake-open-meteo.mjs) feeds the real backend. Set ATMOS_LIVE=1 to use the real
// weather service, or ATMOS_TEST_URL to test a deployment. Browser: ATMOS_BROWSER_CHANNEL
// (default msedge) or ATMOS_BROWSER_PATH (an executable path).
const {createRequire}=require('node:module');
const req=process.env.PLAYWRIGHT_MODULES?createRequire(process.env.PLAYWRIGHT_MODULES+'/../package.json'):require;
const {chromium}=req('playwright');
async function setup(){
  const {createServer}=await import('../backend.mjs');
  const {fakeFetch}=await import('../test/fixtures/fake-open-meteo.mjs');
  const server=createServer(process.env.ATMOS_LIVE?{}:{fetchImpl:fakeFetch});
  await new Promise(r=>server.listen(0,'127.0.0.1',r));
  const base=process.env.ATMOS_TEST_URL||`http://127.0.0.1:${server.address().port}`;
  const launch={headless:true};
  if(process.env.ATMOS_BROWSER_PATH)launch.executablePath=process.env.ATMOS_BROWSER_PATH;else launch.channel=process.env.ATMOS_BROWSER_CHANNEL||'msedge';
  if(process.env.ATMOS_NO_SANDBOX)launch.args=['--no-sandbox'];
  const browser=await chromium.launch(launch);
  return {base,browser,close:async()=>{await browser.close();await new Promise(r=>server.close(r));}};
}
module.exports={setup,live:/LIVE/};
