const { chromium } = require('playwright');
const path = require('path');
const fs = require('fs');
const FILE = 'file://' + path.resolve(__dirname, 'index.html');
const SHOTS = path.resolve(__dirname, 'shots');
if (!fs.existsSync(SHOTS)) fs.mkdirSync(SHOTS);

const ARGS = ['--no-sandbox','--enable-webgl','--ignore-gpu-blocklist',
  '--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'];

(async () => {
  const browser = await chromium.launch({ executablePath: '/opt/browser/chrome', args: ARGS });
  const errors = [];

  // ===== 横屏（鸿蒙平板横屏近全屏）=====
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 }, deviceScaleFactor: 1 });
  const page = await ctx.newPage();
  page.on('pageerror', e => errors.push('pageerror: ' + e.message));
  page.on('console', m => { if (m.type() === 'error') errors.push('console: ' + m.text()); });
  await page.goto(FILE);
  await page.waitForTimeout(1200);
  await page.screenshot({ path: path.join(SHOTS, 'land-1-open.png') });

  // 折叠到闭合
  await page.click('#btnClose');
  await page.waitForTimeout(2200);
  await page.screenshot({ path: path.join(SHOTS, 'land-2-closed.png') });
  const title = await page.textContent('#statusTitle');
  const overlap = await page.textContent('#ovStat');
  console.log('横屏闭合态标题:', title, '| 重叠数:', overlap);

  // 切换到 3-3 型（编号5）并折叠
  await page.click('.thumb:nth-child(1)'); // 先点第一个确保
  const thumbs = await page.$$('.thumb');
  await thumbs[4].click(); // 第5个 = 3-3
  await page.waitForTimeout(500);
  await page.screenshot({ path: path.join(SHOTS, 'land-3-33-open.png') });
  await page.click('#btnClose');
  await page.waitForTimeout(2200);
  await page.screenshot({ path: path.join(SHOTS, 'land-4-33-closed.png') });
  console.log('3-3 型闭合标题:', await page.textContent('#statusTitle'));

  // 大尺寸横屏验证充满
  await page.setViewportSize({ width: 2560, height: 1600 });
  await page.waitForTimeout(800);
  await page.screenshot({ path: path.join(SHOTS, 'land-5-large.png') });

  // ===== 竖屏（手机）=====
  const ctx2 = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true });
  const page2 = await ctx2.newPage();
  page2.on('pageerror', e => errors.push('mobile pageerror: ' + e.message));
  await page2.goto(FILE);
  await page2.waitForTimeout(1200);
  await page2.screenshot({ path: path.join(SHOTS, 'port-1-open.png') });
  await page2.click('#btnClose');
  await page2.waitForTimeout(3500);
  await page2.screenshot({ path: path.join(SHOTS, 'port-2-closed.png') });
  console.log('竖屏闭合标题:', await page2.textContent('#statusTitle'));

  console.log('\n运行期错误:', errors.length ? errors : '无');
  await browser.close();
})();
