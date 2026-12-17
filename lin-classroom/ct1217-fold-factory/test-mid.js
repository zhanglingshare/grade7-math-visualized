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
  // 选一个 1-4-1 标准十字（编号10，DOM 索引4），半折叠
  const thumbs=await page.$$('.thumb');
  // 找编号10：1-4-1 组 DOM 索引 0..5 对应编号 6,7,8,9,10,11 → 索引4
  await thumbs[4].click();await page.waitForTimeout(400);
  await page.evaluate(()=>{
    const s=document.getElementById('foldSlider');
    s.value=500;s.dispatchEvent(new Event('input',{bubbles:true}));
  });
  await page.waitForTimeout(500);
  await page.screenshot({ path: path.join(__dirname, 'shots/mid-half.png') });
  console.log('角度:',await page.textContent('#angleVal'),
    '| 状态:',await page.textContent('#statusTitle'),'| 错误',errs.length?errs:'无');
  await browser.close();
})();
