const { chromium } = require('playwright');
const path = require('path');
const FILE = 'file://' + path.resolve(__dirname, 'index.html');
const ARGS = ['--no-sandbox','--enable-webgl','--ignore-gpu-blocklist',
  '--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'];
const idx=(r,c)=>r*7+c;
(async () => {
  const browser = await chromium.launch({ executablePath: '/opt/browser/chrome', args: ARGS });
  const page = await (await browser.newContext({ viewport: { width: 1280, height: 860 } })).newPage();
  const errs=[];page.on('pageerror',e=>errs.push(e.message));
  await page.goto(FILE);await page.waitForTimeout(700);
  await page.click('#openFree');await page.waitForTimeout(400);

  // 合法 1-4-1 十字
  const legal=[[3,2],[3,3],[3,4],[3,5],[2,3],[4,3]];
  for(const[r,c]of legal)await page.click('.gcell:nth-child('+(idx(r,c)+1)+')');
  await page.waitForTimeout(300);
  await page.screenshot({path:path.join(__dirname,'shots/free-legal.png')});
  console.log('合法网:',await page.textContent('#foTitle'),
    '| 试折可用:',await page.$eval('#foTry',el=>!el.disabled));

  // 试折 → 回到3D并折叠
  await page.click('#foTry');await page.waitForTimeout(400);
  await page.click('#btnClose');await page.waitForTimeout(2200);
  await page.screenshot({path:path.join(__dirname,'shots/free-tried.png')});
  console.log('试折后闭合:',await page.textContent('#statusTitle'));

  // 重新打开，测田字格
  await page.click('#openFree');await page.waitForTimeout(300);
  await page.click('#foClear');
  const tian=[[2,2],[2,3],[3,2],[3,3],[4,3],[4,4]];
  for(const[r,c]of tian)await page.click('.gcell:nth-child('+(idx(r,c)+1)+')');
  await page.waitForTimeout(300);
  await page.screenshot({path:path.join(__dirname,'shots/free-tian.png')});
  console.log('田字格:',await page.textContent('#foTitle'),
    '| 试折禁用:',await page.$eval('#foTry',el=>el.disabled));

  // 不连通
  await page.click('#foClear');
  const disc=[[1,1],[1,2],[1,3],[5,1],[5,2],[5,3]];
  for(const[r,c]of disc)await page.click('.gcell:nth-child('+(idx(r,c)+1)+')');
  await page.waitForTimeout(300);
  console.log('不连通:',await page.textContent('#foTitle'));

  console.log('\n错误:',errs.length?errs:'无');
  await browser.close();
})();
