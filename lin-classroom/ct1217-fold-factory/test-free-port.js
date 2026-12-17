const { chromium } = require('playwright');
const path = require('path');
const FILE = 'file://' + path.resolve(__dirname, 'index.html');
const ARGS = ['--no-sandbox','--enable-webgl','--ignore-gpu-blocklist',
  '--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'];
const idx=(r,c)=>r*7+c;
(async () => {
  const browser = await chromium.launch({ executablePath: '/opt/browser/chrome', args: ARGS });
  const page = await (await browser.newContext(
    {viewport:{width:390,height:844},deviceScaleFactor:2,isMobile:true,hasTouch:true})).newPage();
  const errs=[];page.on('pageerror',e=>errs.push(e.message));
  await page.goto(FILE);await page.waitForTimeout(800);
  await page.click('#openFree');await page.waitForTimeout(400);
  const legal=[[3,2],[3,3],[3,4],[3,5],[2,3],[4,3]];
  for(const[r,c]of legal)await page.click('.gcell:nth-child('+(idx(r,c)+1)+')');
  await page.waitForTimeout(400);
  await page.screenshot({path:path.join(__dirname,'shots/free-port.png'),fullPage:true});
  console.log('竖屏判定:',await page.textContent('#foTitle'),'| 错误',errs.length?errs:'无');
  await browser.close();
})();
