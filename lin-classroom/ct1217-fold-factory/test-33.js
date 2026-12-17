const { chromium } = require('playwright');
const path = require('path');
const FILE = 'file://' + path.resolve(__dirname, 'index.html');
const ARGS = ['--no-sandbox','--enable-webgl','--ignore-gpu-blocklist',
  '--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'];
(async () => {
  const browser = await chromium.launch({ executablePath: '/opt/browser/chrome', args: ARGS });
  const page = await (await browser.newContext({ viewport: { width: 1280, height: 800 } })).newPage();
  const errs=[];page.on('pageerror',e=>errs.push(e.message));
  await page.goto(FILE);await page.waitForTimeout(800);
  const thumbs = await page.$$('.thumb');
  console.log('缩略图总数:', thumbs.length, '（最后一个=3-3 型编号5）');
  await thumbs[thumbs.length-1].click();
  await page.waitForTimeout(600);
  await page.screenshot({ path: path.join(__dirname, 'shots/real33-open.png') });
  await page.click('#btnClose');await page.waitForTimeout(2500);
  await page.screenshot({ path: path.join(__dirname, 'shots/real33-closed.png') });
  console.log('真正 3-3 闭合:', await page.textContent('#statusTitle'),
    '| 重叠', await page.textContent('#ovStat'), '| 错误', errs.length?errs:'无');
  await browser.close();
})();
