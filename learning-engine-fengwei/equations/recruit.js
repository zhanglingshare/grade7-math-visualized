/* ============================================================
   第五章 · 一元一次方程 —— 特种兵选拔营 · 科目 01
   《新兵档案审查》（5.1 方程的概念）
   ------------------------------------------------------------
   知识点（人教版 2024 七上 §5.1，不超纲）：
     · 方程的定义：含有未知数的等式
     · 方程与等式、代数式的区别：方程一定是等式，等式不一定是方程
     · 识别伪装式：x = 5、x² = 9、2x + 3y = 8、2x + 1 = 2x + 3 等
   玩法：
     24 张档案 / 3 批（初筛 · 复检 · 终审），每张档案限时审查。
     把档案送进「代数式 / 等式 / 方程」三条通道；3 格信誉，错 1 次扣 1 格。
     连击加分；新装备（夜视战术头盔 / 战术作训手套 / 军籍识别镜 /
     陶瓷防弹插板 / 特战臂章）与原有装备都会改变这一科的玩法。
   自包含：动态注入 DOM 与样式，仅依赖 localStorage 的 fw_equipped。
   ============================================================ */
(function () {
  'use strict';

  var W = 1440, H = 810;
  var FZH = '"Noto Sans CJK SC","Noto Sans SC","PingFang SC","Microsoft YaHei",sans-serif';
  var FMONO = '"DejaVu Sans Mono","Liberation Mono","SFMono-Regular",monospace';
  var GOLD = '#f6d596', SILVER = '#E9EDF2', TECH = '#7fb3d5', GR = '#84ffbc', WARN = '#ffb45e', RED = '#ff765f', CYAN = '#6fd6ff';

  /* ---------------- 三条通道 ---------------- */
  var CATS = [
    { name: '代数式', sub: '没有等号', c: TECH },
    { name: '等式', sub: '有等号 · 没有未知数', c: GOLD },
    { name: '方程', sub: '有等号 · 含未知数', c: GR }
  ];

  /* ---------------- 24 张档案（3 批 × 8） ---------------- */
  var WAVES = [
    {
      name: '初筛', desc: '一眼辨形：代数式、等式、方程',
      time: 16000,
      cards: [
        { expr: '3x + 5', ans: 0, why: '没有等号 → 只是代数式。' },
        { expr: 'x + 2 = 7', ans: 2, why: '有等号，又含未知数 x → 方程。' },
        { expr: '4 + 6 = 10', ans: 1, why: '有等号，但没有未知数 → 只是等式。' },
        { expr: '2a − 1', ans: 0, why: '没有等号 → 只是代数式。' },
        { expr: '5y = 20', ans: 2, why: '有等号，又含未知数 y → 方程。' },
        { expr: '12 ÷ 3 = 4', ans: 1, why: '有等号，但没有未知数 → 只是等式。' },
        { expr: 'x / 3', ans: 0, why: '没有等号 → 只是代数式。' },
        { expr: '3(x − 1) = 6', ans: 2, why: '有等号，又含未知数 x → 方程。' }
      ]
    },
    {
      name: '复检', desc: '伪装式出现：x = 5、x² = 9 ……',
      time: 14000,
      cards: [
        { expr: 'x = 5', ans: 2, why: '左边含未知数 x，是方程（虽然右边是数字）。' },
        { expr: '2x + 3y = 8', ans: 2, why: '含两个未知数，但仍是方程（以后会学二元方程）。' },
        { expr: 'x² = 9', ans: 2, why: '未知数次数是 2，仍是方程（不是一元一次方程）。' },
        { expr: '2(x + 1)', ans: 0, why: '没有等号 → 只是代数式。' },
        { expr: '3 + 5 = 9 − 1', ans: 1, why: '两边都是数、没有未知数 → 只是等式。' },
        { expr: '2x + 5 = 2x + 5', ans: 2, why: '两边恒等，但它是含未知数的等式 → 方程。' },
        { expr: 'x / 2 = 4', ans: 2, why: 'x 在分子里，是含未知数的等式 → 方程。' },
        { expr: '5(x − 2) + 1', ans: 0, why: '没有等号 → 只是代数式。' }
      ]
    },
    {
      name: '终审', desc: '终审加时赛：先看等号，再找未知数',
      time: 12000,
      cards: [
        { expr: '2x + 1 = 2x + 3', ans: 2, why: '方程不一定有解；定义只看「含未知数的等式」。' },
        { expr: '0.5x = 4', ans: 2, why: '有等号，又含未知数 x → 方程。' },
        { expr: 'a + b', ans: 0, why: '没有等号 → 只是代数式。' },
        { expr: '6 ÷ 2 = 3', ans: 1, why: '有等号，但没有未知数 → 只是等式。' },
        { expr: '1 / x = 2', ans: 2, why: '分母含未知数 x，仍是方程（以后学分式方程）。' },
        { expr: '8 = 8', ans: 1, why: '有等号，但没有未知数 → 只是等式。' },
        { expr: '3x + 2 = 11 − x', ans: 2, why: '有等号，又含未知数 x → 方程。' },
        { expr: '(x + 1) / 2', ans: 0, why: '没有等号 → 只是代数式。' }
      ]
    }
  ];

  var TOTAL = 0;
  WAVES.forEach(function (w) { TOTAL += w.cards.length; });

  /* ---------------- 装备联动 ---------------- */
  var GEAR_NAMES = {
    helmet: '星尘头盔', suit: '轨道飞行服', backpack: '远征背包', scanner: '光谱扫描仪',
    nvg: '夜视战术头盔', gloves: '战术作训手套', lens: '军籍识别镜', plate: '陶瓷防弹插板', patch: '特战臂章'
  };

  function loadGear() {
    var g = { trustBonus: 0, timeMul: 1, retry: 0, scan: 0, plate: 0, scoreMul: 1, list: [] };
    var eq = {};
    try { var s = localStorage.getItem('fw_equipped'); if (s) eq = JSON.parse(s); } catch (e) {}
    if (!eq || Object.keys(eq).length === 0) eq = { helmet: true, suit: true };
    if (eq.helmet) { g.trustBonus += 1; }        // 星尘头盔：防护 +2 → 审查信誉 +1
    if (eq.suit) { g.timeMul *= 1.10; }           // 轨道飞行服：耐力 +3 → 审查时间 +10%
    if (eq.backpack) { g.retry += 2; }            // 远征背包：负重 +2 → 重检 +2
    if (eq.scanner) { g.scan += 2; }              // 光谱扫描仪：探测 +3 → 扫描 +2
    if (eq.nvg) { g.timeMul *= 1.30; }            // 夜视战术头盔：审查时间 +30%
    if (eq.gloves) { g.retry += 2; }              // 战术作训手套：重检 +2
    if (eq.lens) { g.scan += 2; }                 // 军籍识别镜：扫描 +2
    if (eq.plate) { g.plate += 1; }               // 陶瓷防弹插板：首次误判免罚
    if (eq.patch) { g.scoreMul *= 1.5; }          // 特战臂章：连击得分 ×1.5
    ['helmet', 'suit', 'backpack', 'scanner', 'nvg', 'gloves', 'lens', 'plate', 'patch'].forEach(function (id) {
      if (eq[id]) g.list.push(GEAR_NAMES[id]);
    });
    return g;
  }

  /* ---------------- DOM / 画布 ---------------- */
  var view = null, cv = null, ctx = null, stageEl = null;
  var dpr = 1, sc = 1, ox = 0, oy = 0, mob = false;
  var active = false, started = false, bound = false;
  var rafId = 0, lastFrame = 0, msgTimer = 0;
  var bgImg = null, bgReady = false;
  var dust = [];

  function inject() {
    if (document.getElementById('recruitView')) { view = document.getElementById('recruitView'); return; }

    var style = document.createElement('style');
    style.textContent = [
      'body[data-view="recruit"] .topbar,body[data-view="recruit"] .dock{display:none}',
      '.v-recruit{background:#04070c;overflow:hidden;font-family:' + FZH + ';color:' + SILVER + '}',
      '.v-recruit canvas{position:absolute;inset:0;width:100%;height:100%;display:block;touch-action:none;user-select:none;-webkit-user-select:none}',
      '.sf-stage{position:absolute;left:0;top:0;width:' + W + 'px;height:' + H + 'px;transform-origin:0 0;pointer-events:none;z-index:2;font-family:' + FZH + ';color:' + SILVER + ';-webkit-font-smoothing:antialiased}',
      '.sf-stage *{pointer-events:auto}',
      '.sf-btnrow{position:absolute;left:28px;top:18px;display:flex;gap:10px;z-index:6}',
      '.sf-btn{height:34px;padding:0 14px;border:1px solid rgba(121,169,201,.35);background:rgba(10,16,25,.62);color:' + SILVER + ';font-family:' + FZH + ';font-size:11.5px;letter-spacing:.18em;cursor:pointer;transition:.15s}',
      '.sf-btn:hover{border-color:' + GOLD + ';color:' + GOLD + '}',
      '.sf-hud{position:absolute;left:28px;right:28px;top:64px;display:flex;align-items:center;gap:18px;pointer-events:none}',
      '.sf-tag{font-size:12px;letter-spacing:.22em;color:' + TECH + ';opacity:.9}',
      '.sf-wave{font-size:17px;font-weight:650;letter-spacing:.06em}',
      '.sf-kp{flex:1;text-align:center;font-size:12px;letter-spacing:.1em;color:rgba(233,237,242,.62)}',
      '.sf-stat{display:flex;align-items:baseline;gap:7px;font-size:12px;letter-spacing:.08em;color:rgba(233,237,242,.62)}',
      '.sf-stat b{font-size:22px;color:' + GOLD + ';font-variant-numeric:tabular-nums;font-weight:700}',
      '.sf-trust{display:flex;align-items:baseline;gap:7px;font-size:12px;letter-spacing:.08em;color:rgba(233,237,242,.62)}',
      '.sf-trust b{font-size:22px;color:' + GR + ';font-weight:700;font-variant-numeric:tabular-nums}',
      '.sf-card{position:absolute;left:50%;margin-left:-320px;top:158px;width:640px;min-height:250px;box-sizing:border-box;padding:15px 30px 18px;background:linear-gradient(180deg,rgba(10,17,27,.93),rgba(6,11,18,.94));border:1px solid rgba(121,169,201,.36);box-shadow:0 30px 80px rgba(0,0,0,.55),inset 0 0 0 1px rgba(255,255,255,.03);opacity:0;transform:translateY(-22px);transition:opacity .22s ease,transform .22s ease}',
      '.sf-card.in{opacity:1;transform:translateY(0)}',
      '.sf-card.ok{border-color:rgba(132,255,188,.72);box-shadow:0 0 0 1px rgba(132,255,188,.32),0 0 46px rgba(132,255,188,.16),0 30px 80px rgba(0,0,0,.55)}',
      '.sf-card.bad{border-color:rgba(255,118,95,.78);animation:sfShake .32s}',
      '@keyframes sfShake{0%,100%{transform:translate(0,0)}20%{transform:translate(-7px,0)}40%{transform:translate(7px,0)}60%{transform:translate(-5px,0)}80%{transform:translate(5px,0)}}',
      '.sf-cardtop{display:flex;justify-content:space-between;font-size:12px;letter-spacing:.16em;color:rgba(121,169,201,.92)}',
      '.sf-clear{color:' + GOLD + ';letter-spacing:.12em}',
      '.sf-expr{font-family:' + FMONO + ';font-size:62px;font-weight:700;line-height:1.18;text-align:center;letter-spacing:.015em;padding:24px 0 22px;color:#fff;text-shadow:0 0 22px rgba(111,214,255,.22);white-space:nowrap}',
      '.sf-expr[data-len="m"]{font-size:52px}',
      '.sf-expr[data-len="l"]{font-size:44px}',
      '.sf-timebar{position:relative;height:6px;background:rgba(121,169,201,.14);overflow:hidden}',
      '.sf-timebar i{display:block;height:100%;width:100%;background:' + GR + ';transition:background .2s linear}',
      '.sf-stamp{position:absolute;right:24px;bottom:24px;padding:6px 12px;border:3px solid currentColor;font-size:21px;font-weight:800;letter-spacing:.12em;transform:rotate(-7deg) scale(1.55);opacity:0;transition:opacity .16s ease,transform .16s ease;pointer-events:none;white-space:nowrap;background:rgba(5,10,16,.55)}',
      '.sf-stamp.on{opacity:.94;transform:rotate(-7deg) scale(1)}',
      '.sf-stamp.ok{color:' + GR + '}',
      '.sf-stamp.bad{color:' + RED + '}',
      '.sf-gain{position:absolute;left:30px;top:46px;font-size:30px;font-weight:800;color:' + GOLD + ';opacity:0;pointer-events:none;text-shadow:0 0 16px rgba(246,213,150,.35)}',
      '.sf-gain.on{animation:sfGain .8s ease-out}',
      '@keyframes sfGain{0%{opacity:0;transform:translateY(10px) scale(.9)}25%{opacity:1;transform:translateY(0) scale(1.1)}100%{opacity:0;transform:translateY(-28px) scale(1)}}',
      '.sf-fb{position:absolute;left:50%;transform:translateX(-50%);top:432px;width:min(980px,72%);text-align:center;font-size:15px;line-height:1.55;letter-spacing:.02em;color:rgba(233,237,242,.86);opacity:0;transition:opacity .16s;pointer-events:none;text-shadow:0 2px 12px rgba(0,0,0,.85)}',
      '.sf-fb.on{opacity:1}',
      '.sf-fb .okc{color:' + GR + ';font-weight:700}',
      '.sf-fb .badc{color:' + RED + ';font-weight:700}',
      '.sf-fb .whyc{color:' + GOLD + '}',
      '.sf-tools{position:absolute;left:50%;transform:translateX(-50%);bottom:200px;display:flex;gap:12px}',
      '.sf-tool{height:36px;padding:0 16px;border:1px solid rgba(111,214,255,.34);background:rgba(8,16,26,.7);color:' + CYAN + ';font-family:' + FZH + ';font-size:12px;letter-spacing:.08em;cursor:pointer;display:flex;align-items:center;gap:7px;transition:.15s}',
      '.sf-tool:hover{border-color:' + CYAN + ';background:rgba(111,214,255,.08)}',
      '.sf-tool .k{font-size:10px;border:1px solid rgba(111,214,255,.42);padding:1px 5px;opacity:.82;letter-spacing:.08em}',
      '.sf-tool b{color:' + GOLD + ';font-size:15px;font-variant-numeric:tabular-nums}',
      '.sf-tool:disabled{opacity:.3;cursor:default}',
      '.sf-bins{position:absolute;left:50%;margin-left:-590px;bottom:24px;width:1180px;display:flex;gap:20px}',
      '.sf-bin{position:relative;flex:1;height:158px;box-sizing:border-box;padding:14px 18px 12px;background:rgba(8,13,21,.84);border:1px solid rgba(121,169,201,.28);backdrop-filter:blur(8px);cursor:pointer;text-align:left;color:' + SILVER + ';font-family:' + FZH + ';transition:.15s ease;overflow:hidden}',
      '.sf-bin::before{content:"";position:absolute;left:0;top:0;bottom:0;width:3px;background:var(--c);opacity:.8}',
      '.sf-bin:hover{border-color:var(--c);background:rgba(13,22,33,.92);transform:translateY(-2px)}',
      '.sf-bin .k{position:absolute;right:14px;top:12px;font-size:12px;letter-spacing:.1em;color:rgba(233,237,242,.52);border:1px solid rgba(233,237,242,.24);padding:2px 7px}',
      '.sf-bin .nm{display:block;font-size:27px;font-weight:750;letter-spacing:.06em;color:var(--c);margin-top:12px}',
      '.sf-bin .sb{display:block;font-size:13.5px;color:rgba(233,237,242,.72);letter-spacing:.04em;margin-top:10px}',
      '.sf-bin.elim{opacity:.26;pointer-events:none;filter:grayscale(.85)}',
      '.sf-bin.elim::after{content:"已排除";position:absolute;left:18px;bottom:10px;color:' + RED + ';font-size:12px;letter-spacing:.14em}',
      '.sf-bin.ok{border-color:' + GR + ';background:rgba(10,44,28,.78);box-shadow:0 0 0 1px rgba(132,255,188,.4),0 0 30px rgba(132,255,188,.18)}',
      '.sf-bin.bad{border-color:' + RED + ';background:rgba(52,14,14,.66)}',
      '.sf-bin.showans{border-color:' + GR + ';border-style:dashed}',
      '.sf-toast{position:absolute;left:50%;top:124px;transform:translateX(-50%);font-size:14px;letter-spacing:.06em;color:' + WARN + ';opacity:0;transition:opacity .2s;pointer-events:none;text-shadow:0 0 12px rgba(0,0,0,.8)}',
      '.sf-toast.on{opacity:1}',
      '.sf-wavebanner{position:absolute;left:0;right:0;top:286px;text-align:center;opacity:0;transition:.25s;pointer-events:none}',
      '.sf-wavebanner.on{opacity:1}',
      '.sf-wavebanner .k{font-size:13px;letter-spacing:.3em;color:' + TECH + '}',
      '.sf-wavebanner h3{font-size:56px;font-weight:800;letter-spacing:.14em;color:' + GOLD + ';margin:10px 0 6px;text-shadow:0 0 30px rgba(246,213,150,.25)}',
      '.sf-wavebanner p{font-size:15px;letter-spacing:.12em;color:rgba(233,237,242,.78)}',
      '.sf-brief,.sf-result{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;opacity:0;visibility:hidden;transition:.28s;pointer-events:none;background:radial-gradient(ellipse 60% 60% at 50% 50%,rgba(3,8,16,.55),rgba(2,5,10,.78))}',
      '.sf-brief.on,.sf-result.on{opacity:1;visibility:visible;pointer-events:auto}',
      '.sf-brief .box,.sf-result .box{position:relative;width:min(720px,84%);padding:30px 38px 28px;box-sizing:border-box;background:rgba(8,13,21,.92);border:1px solid rgba(121,169,201,.3);text-align:center}',
      '.sf-brief .box::before,.sf-brief .box::after,.sf-result .box::before,.sf-result .box::after{content:"";position:absolute;width:18px;height:18px;border:1px solid ' + GOLD + '}',
      '.sf-brief .box::before,.sf-result .box::before{left:-1px;top:-1px;border-right:0;border-bottom:0}',
      '.sf-brief .box::after,.sf-result .box::after{right:-1px;bottom:-1px;border-left:0;border-top:0}',
      '.sf-brief .k,.sf-result .k{font-size:12px;letter-spacing:.28em;color:' + TECH + '}',
      '.sf-brief h2{font-size:30px;font-weight:750;letter-spacing:.08em;margin:12px 0 10px;color:' + GOLD + '}',
      '.sf-brief p{font-size:14.5px;line-height:1.75;color:rgba(233,237,242,.84);margin:0 0 16px}',
      '.sf-brief .rules{display:flex;gap:10px;margin:0 0 12px}',
      '.sf-brief .rule{flex:1;padding:10px 6px;border:1px solid rgba(121,169,201,.26);background:rgba(12,20,30,.6)}',
      '.sf-brief .rule b{display:block;font-size:17px;letter-spacing:.06em;margin-bottom:5px}',
      '.sf-brief .rule:nth-child(1) b{color:' + TECH + '}.sf-brief .rule:nth-child(2) b{color:' + GOLD + '}.sf-brief .rule:nth-child(3) b{color:' + GR + '}',
      '.sf-brief .rule span{font-size:12px;color:rgba(233,237,242,.72);letter-spacing:.04em}',
      '.sf-brief .tip{font-size:13px;color:' + GOLD + ';margin-bottom:10px}',
      '.sf-brief .gearline{font-size:12px;color:rgba(121,169,201,.92);letter-spacing:.04em;margin-bottom:18px;min-height:18px}',
      '.sf-brief .go,.sf-result .btn{height:46px;padding:0 32px;border:1px solid ' + GOLD + ';background:rgba(217,181,120,.08);color:' + GOLD + ';font-family:' + FZH + ';font-size:14px;letter-spacing:.2em;cursor:pointer;transition:.15s}',
      '.sf-brief .go:hover,.sf-result .btn.primary:hover{background:rgba(217,181,120,.18)}',
      '.sf-result .btn{border-color:rgba(121,169,201,.4);background:rgba(13,20,30,.7);color:' + SILVER + ';letter-spacing:.14em;padding:0 24px}',
      '.sf-result .btn:hover{border-color:' + GOLD + ';color:' + GOLD + '}',
      '.sf-result .btn.primary{border-color:' + GOLD + ';background:rgba(217,181,120,.1);color:' + GOLD + '}',
      '.sf-result h2{font-size:28px;font-weight:750;letter-spacing:.08em;margin:12px 0 6px}',
      '.sf-result h2.win{color:' + GR + '}.sf-result h2.lose{color:' + RED + '}',
      '.sf-result .sub{font-size:13.5px;line-height:1.75;color:rgba(233,237,242,.8);margin:0 0 18px}',
      '.sf-result .stats{display:flex;justify-content:center;gap:24px;margin-bottom:22px}',
      '.sf-result .stats div{text-align:center;min-width:74px}',
      '.sf-result .stats b{display:block;font-size:24px;font-variant-numeric:tabular-nums;color:' + GOLD + '}',
      '.sf-result .stats span{font-size:11px;letter-spacing:.12em;color:rgba(233,237,242,.6)}',
      '.sf-result .btns{display:flex;gap:12px;justify-content:center}',
      '.sf-rotate{position:absolute;inset:0;z-index:60;display:none;align-items:center;justify-content:center;background:rgba(3,8,16,.95);pointer-events:auto;text-align:center}',
      '.sf-rotate.on{display:flex}',
      '.sf-rotate .ic{font-size:60px;margin-bottom:18px}',
      '.sf-rotate p{font-size:20px;letter-spacing:.14em;line-height:2;color:rgba(233,237,242,.88)}',
      /* ===== 手机端：独立移动布局（真实 CSS 像素，不缩放 1440 舞台） ===== */
      '.v-recruit.mob{background:#04070c url("./assets-ch5/recruit-bg.jpg") center/cover no-repeat;overflow:hidden;-webkit-tap-highlight-color:transparent}',
      '.v-recruit.mob #sfCv{display:none}',
      '.v-recruit.mob .sf-stage{position:absolute;left:0;right:0;top:0;bottom:0;width:auto;height:auto;max-width:620px;margin:0 auto;transform:none!important;display:flex;flex-direction:column;box-sizing:border-box;padding:calc(env(safe-area-inset-top,0px) + 10px) 14px calc(env(safe-area-inset-bottom,0px) + 12px);gap:8px;background:radial-gradient(ellipse 90% 55% at 50% 38%,rgba(3,8,16,.16),rgba(2,6,12,.74));overflow:hidden}',
      '.v-recruit.mob .sf-stage *{pointer-events:auto}',
      '.v-recruit.mob .sf-btnrow{position:static;left:auto;top:auto;display:flex;z-index:6;order:1}',
      '.v-recruit.mob .sf-btn{height:32px;font-size:12.5px;letter-spacing:.06em;padding:0 12px;touch-action:manipulation}',
      '.v-recruit.mob .sf-hud{position:static;left:auto;right:auto;top:auto;display:flex;align-items:center;gap:8px;height:34px;flex:none;order:2}',
      '.v-recruit.mob .sf-tag{display:none}',
      '.v-recruit.mob .sf-wave{font-size:15.5px;flex:1;white-space:nowrap;letter-spacing:.02em}',
      '.v-recruit.mob .sf-kp{display:none}',
      '.v-recruit.mob .sf-stat,.v-recruit.mob .sf-trust{font-size:11.5px;gap:3px;letter-spacing:.01em;white-space:nowrap}',
      '.v-recruit.mob .sf-stat b,.v-recruit.mob .sf-trust b{font-size:19px}',
      '.v-recruit.mob .sf-card{position:relative;left:auto;top:auto;margin:0;width:auto;min-height:0;height:clamp(200px,36vh,320px);flex:none;padding:12px 16px 14px;display:flex;flex-direction:column;order:3}',
      '.v-recruit.mob .sf-cardtop{font-size:12px;letter-spacing:.1em}',
      '.v-recruit.mob .sf-expr{flex:1;display:flex;align-items:center;justify-content:center;padding:4px 0 8px;font-size:min(16.5vw,10vh,64px);line-height:1.1;overflow:hidden}',
      '.v-recruit.mob .sf-expr[data-len="m"]{font-size:min(11.3vw,7.2vh,44px)}',
      '.v-recruit.mob .sf-expr[data-len="l"]{font-size:min(8.8vw,5.6vh,36px)}',
      '.v-recruit.mob .sf-timebar{height:5px;flex:none}',
      '.v-recruit.mob .sf-stamp{right:10px;bottom:12px;font-size:15px;padding:3px 8px;border-width:2px;letter-spacing:.08em}',
      '.v-recruit.mob .sf-gain{left:14px;top:36px;font-size:24px}',
      '.v-recruit.mob .sf-fb{position:static;left:auto;top:auto;transform:none;width:auto;min-height:40px;font-size:13.5px;line-height:1.5;display:block;text-align:center;padding:4px 4px;flex:none;order:5}',
      '.v-recruit.mob .sf-tools{position:static;left:auto;right:auto;bottom:auto;transform:none;display:flex;justify-content:center;gap:10px;flex:none;order:6}',
      '.v-recruit.mob .sf-tool{height:38px;font-size:12.5px;padding:0 12px;gap:5px;letter-spacing:.04em;touch-action:manipulation}',
      '.v-recruit.mob .sf-tool .k{display:none}',
      '.v-recruit.mob .sf-tool b{font-size:15px}',
      '.v-recruit.mob .sf-bins{position:static;left:auto;margin:auto 0 0;width:auto;display:flex;flex-direction:column;gap:8px;flex:none;order:7}',
      '.v-recruit.mob .sf-bin{flex:none;height:clamp(60px,8.6vh,76px);padding:0 16px 0 18px;display:flex;align-items:center;gap:10px;backdrop-filter:blur(6px);touch-action:manipulation}',
      '.v-recruit.mob .sf-bin:hover{transform:none}',
      '.v-recruit.mob .sf-bin .k{display:none}',
      '.v-recruit.mob .sf-bin .nm{margin-top:0;font-size:clamp(20px,5.6vw,25px);flex:none;line-height:1}',
      '.v-recruit.mob .sf-bin .sb{margin-top:0;font-size:13px;flex:1;text-align:right;letter-spacing:.02em;opacity:.92}',
      '.v-recruit.mob .sf-bin.elim .sb{opacity:0}',
      '.v-recruit.mob .sf-bin.elim::after{left:auto;right:16px;bottom:auto;top:50%;transform:translateY(-50%)}',
      '.v-recruit.mob .sf-toast{position:static;left:auto;right:auto;top:auto;transform:none;height:18px;line-height:18px;text-align:center;font-size:12.5px;letter-spacing:.02em;flex:none;order:4;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
      '.v-recruit.mob .sf-wavebanner{position:absolute;left:12px;right:12px;top:34%;text-align:center}',
      '.v-recruit.mob .sf-wavebanner .k{font-size:12px}',
      '.v-recruit.mob .sf-wavebanner h3{font-size:44px;margin:6px 0 4px}',
      '.v-recruit.mob .sf-wavebanner p{font-size:14px}',
      '.v-recruit.mob .sf-brief,.v-recruit.mob .sf-result{position:absolute;inset:0;padding:calc(env(safe-area-inset-top,0px) + 12px) 12px calc(env(safe-area-inset-bottom,0px) + 12px)}',
      '.v-recruit.mob .sf-brief .box,.v-recruit.mob .sf-result .box{width:100%;max-width:520px;max-height:100%;overflow-y:auto;padding:22px 18px 20px}',
      '.v-recruit.mob .sf-brief .k,.v-recruit.mob .sf-result .k{font-size:10.5px;letter-spacing:.18em}',
      '.v-recruit.mob .sf-brief h2{font-size:26px;margin:8px 0 8px}',
      '.v-recruit.mob .sf-brief p{font-size:13.5px;line-height:1.65;margin:0 0 12px}',
      '.v-recruit.mob .sf-brief .rules{gap:6px;margin:0 0 10px}',
      '.v-recruit.mob .sf-brief .rule{padding:8px 2px}',
      '.v-recruit.mob .sf-brief .rule b{font-size:16px;margin-bottom:3px}',
      '.v-recruit.mob .sf-brief .rule span{font-size:10.5px;letter-spacing:0;white-space:nowrap}',
      '.v-recruit.mob .sf-brief .tip{font-size:13px;margin-bottom:8px}',
      '.v-recruit.mob .sf-brief .gearline{font-size:11.5px;line-height:1.55;margin-bottom:14px}',
      '.v-recruit.mob .sf-brief .go{height:46px;padding:0 28px;font-size:15px}',
      '.v-recruit.mob .sf-result h2{font-size:25px;margin:6px 0 6px}',
      '.v-recruit.mob .sf-result .sub{font-size:13px;line-height:1.6;margin-bottom:14px}',
      '.v-recruit.mob .sf-result .stats{gap:10px;margin-bottom:16px}',
      '.v-recruit.mob .sf-result .stats div{min-width:58px}',
      '.v-recruit.mob .sf-result .stats b{font-size:20px}',
      '.v-recruit.mob .sf-result .stats span{font-size:10.5px;letter-spacing:.06em}',
      '.v-recruit.mob .sf-result .btn{height:44px;padding:0 18px;font-size:14px}',
      '.v-recruit.mob .sf-result .btns{gap:10px}',
      /* 手机横屏：同一套移动布局，压成单屏 */
      '@media (orientation:landscape) and (max-height:560px){',
      '.v-recruit.mob .sf-stage{max-width:none;padding:calc(env(safe-area-inset-top,0px) + 6px) 16px calc(env(safe-area-inset-bottom,0px) + 8px);gap:5px}',
      '.v-recruit.mob .sf-btnrow{position:absolute;left:14px;top:calc(env(safe-area-inset-top,0px) + 8px);z-index:6}',
      '.v-recruit.mob .sf-btn{height:30px;font-size:12px}',
      '.v-recruit.mob .sf-hud{position:absolute;right:16px;top:calc(env(safe-area-inset-top,0px) + 6px);left:auto;height:32px;z-index:6;gap:10px}',
      '.v-recruit.mob .sf-wave{font-size:14px;flex:none}',
      '.v-recruit.mob .sf-card{height:clamp(118px,35vh,160px);width:min(640px,94vw);align-self:center;margin-top:34px;padding:8px 18px 10px;order:3}',
      '.v-recruit.mob .sf-cardtop{font-size:10.5px;letter-spacing:.08em}',
      '.v-recruit.mob .sf-expr{font-size:clamp(30px,8.2vh,44px);padding:2px 0}',
      '.v-recruit.mob .sf-expr[data-len="m"]{font-size:clamp(26px,7.2vh,38px)}',
      '.v-recruit.mob .sf-expr[data-len="l"]{font-size:clamp(22px,6.2vh,32px)}',
      '.v-recruit.mob .sf-stamp{font-size:13px;right:12px;bottom:8px;padding:2px 7px}',
      '.v-recruit.mob .sf-gain{top:24px;left:16px;font-size:20px}',
      '.v-recruit.mob .sf-fb{min-height:18px;font-size:12.5px;line-height:1.35;padding:0 4px}',
      '.v-recruit.mob .sf-tools{gap:8px}',
      '.v-recruit.mob .sf-tool{height:30px;font-size:11.5px;padding:0 12px}',
      '.v-recruit.mob .sf-tool .k{display:inline-block;font-size:10px;padding:0 4px}',
      '.v-recruit.mob .sf-bins{flex-direction:row;gap:10px;width:min(800px,96vw);align-self:center;max-width:none;order:7}',
      '.v-recruit.mob .sf-bin{flex:1;height:clamp(48px,13.5vh,62px);padding:0 12px 0 14px;gap:8px}',
      '.v-recruit.mob .sf-bin .nm{font-size:clamp(17px,4.4vh,22px)}',
      '.v-recruit.mob .sf-bin .sb{font-size:clamp(10.5px,2.8vh,12.5px)}',
      '.v-recruit.mob .sf-toast{height:15px;line-height:15px;font-size:11.5px}',
      '.v-recruit.mob .sf-wavebanner{top:26%}',
      '.v-recruit.mob .sf-wavebanner h3{font-size:36px;margin:2px 0}',
      '.v-recruit.mob .sf-wavebanner p{font-size:12px}',
      '.v-recruit.mob .sf-brief,.v-recruit.mob .sf-result{padding:8px 14px}',
      '.v-recruit.mob .sf-brief .box{max-width:640px;padding:12px 20px}',
      '.v-recruit.mob .sf-brief h2{font-size:21px;margin:3px 0 4px}',
      '.v-recruit.mob .sf-brief p{font-size:12px;line-height:1.5;margin-bottom:6px}',
      '.v-recruit.mob .sf-brief .rule{padding:5px 4px}',
      '.v-recruit.mob .sf-brief .rule b{font-size:14px;margin-bottom:2px}',
      '.v-recruit.mob .sf-brief .rule span{font-size:10.5px;white-space:nowrap}',
      '.v-recruit.mob .sf-brief .tip{font-size:12px;margin-bottom:4px}',
      '.v-recruit.mob .sf-brief .gearline{font-size:10.5px;margin-bottom:8px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
      '.v-recruit.mob .sf-brief .go{height:36px;font-size:13.5px;padding:0 24px}',
      '.v-recruit.mob .sf-result .box{max-width:600px;padding:12px 20px}',
      '.v-recruit.mob .sf-result h2{font-size:20px;margin:2px 0}',
      '.v-recruit.mob .sf-result .sub{font-size:11.5px;line-height:1.5;margin-bottom:8px}',
      '.v-recruit.mob .sf-result .stats{gap:14px;margin-bottom:10px}',
      '.v-recruit.mob .sf-result .stats b{font-size:17px}',
      '.v-recruit.mob .sf-result .stats span{font-size:10px}',
      '.v-recruit.mob .sf-result .btn{height:34px;font-size:12.5px;padding:0 16px}',
      '}',
      /* 矮屏手机竖屏（360×640 / 320×568 一类）：再压一档 */
      '@media (orientation:portrait) and (max-height:680px){',
      '.v-recruit.mob .sf-stage{padding-top:calc(env(safe-area-inset-top,0px) + 8px);gap:6px}',
      '.v-recruit.mob .sf-btn{height:28px;font-size:12px}',
      '.v-recruit.mob .sf-hud{height:28px}',
      '.v-recruit.mob .sf-wave{font-size:14px}',
      '.v-recruit.mob .sf-card{height:clamp(156px,30vh,210px);padding:10px 14px 12px}',
      '.v-recruit.mob .sf-expr{font-size:min(16.5vw,9vh,56px)}',
      '.v-recruit.mob .sf-expr[data-len="m"]{font-size:min(11.3vw,6.6vh,40px)}',
      '.v-recruit.mob .sf-expr[data-len="l"]{font-size:min(8.8vw,5.2vh,32px)}',
      '.v-recruit.mob .sf-fb{min-height:34px;font-size:12px}',
      '.v-recruit.mob .sf-tool{height:34px;font-size:12px}',
      '.v-recruit.mob .sf-bin{height:clamp(50px,7.6vh,60px)}',
      '.v-recruit.mob .sf-bin .nm{font-size:21px}',
      '.v-recruit.mob .sf-bin .sb{font-size:12px}',
      '}',
    ].join('\n');
    document.head.appendChild(style);

    var sec = document.createElement('section');
    sec.className = 'v-view v-recruit';
    sec.dataset.view = 'recruit';
    sec.id = 'recruitView';
    sec.innerHTML =
      '<canvas id="sfCv"></canvas>' +
      '<div class="sf-stage" id="sfStage">' +
        '<div class="sf-btnrow"><button class="sf-btn" id="sfExit" type="button">‹ 返回行动列表</button></div>' +
        '<div class="sf-hud">' +
          '<div><div class="sf-tag">SPECIAL FORCES // 特种兵选拔营</div><div class="sf-wave" id="sfWave">第 1 / 3 批 · 初筛</div></div>' +
          '<div class="sf-kp" id="sfKp">5.1 方程 · 方程的概念</div>' +
          '<div class="sf-stat"><span>得分</span><b id="sfScore">0</b></div>' +
          '<div class="sf-stat"><span>连击</span><b id="sfCombo">×0</b></div>' +
          '<div class="sf-trust"><span>信誉</span><b id="sfTrust">3</b></div>' +
        '</div>' +
        '<div class="sf-card" id="sfCard">' +
          '<div class="sf-cardtop"><span id="sfNo">档案 01 / 24</span><span class="sf-clear" id="sfClear">待审查</span></div>' +
          '<div class="sf-expr" id="sfExpr"></div>' +
          '<div class="sf-timebar"><i id="sfTimeBar"></i></div>' +
          '<div class="sf-stamp" id="sfStamp"></div>' +
          '<div class="sf-gain" id="sfGain"></div>' +
        '</div>' +
        '<div class="sf-fb" id="sfFb"></div>' +
        '<div class="sf-tools" id="sfTools">' +
          '<button class="sf-tool" id="sfScanBtn" type="button"><span class="k">Q</span>军籍识别镜 · 扫描 <b id="sfScanN">0</b></button>' +
          '<button class="sf-tool" id="sfRetryBtn" type="button"><span class="k">R</span>战术手套 · 重检 <b id="sfRetryN">0</b></button>' +
        '</div>' +
        '<div class="sf-bins" id="sfBins"></div>' +
        '<div class="sf-toast" id="sfToast"></div>' +
        '<div class="sf-wavebanner" id="sfWaveBanner"><div class="k" id="sfWaveK">BATCH 01</div><h3 id="sfWaveName">初筛</h3><p id="sfWaveDesc"></p></div>' +
        '<div class="sf-rotate" id="sfRotate"><div><div class="ic">🔄</div><p>请将设备横屏<br>进入新兵档案审查</p></div></div>' +
        '<div class="sf-brief" id="sfBrief"><div class="box">' +
          '<div class="k">SPECIAL FORCES SELECTION · 科目 01</div>' +
          '<h2>新兵档案审查</h2>' +
          '<p>训练营收到一批新兵档案，里面混进了大量「伪装式」。你是今天的档案审查员：<br>在时限内把每一份档案送进正确的通道，守住 3 格信誉。</p>' +
          '<div class="rules">' +
            '<div class="rule"><b>代数式</b><span>没有等号</span></div>' +
            '<div class="rule"><b>等式</b><span>有等号 · 没有未知数</span></div>' +
            '<div class="rule"><b>方程</b><span>有等号 · 含未知数</span></div>' +
          '</div>' +
          '<p class="tip">口诀：有等号 → 等式；再含有未知数 → 方程。</p>' +
          '<div class="gearline" id="sfGearLine"></div>' +
          '<button class="go" id="sfGo" type="button">开始审查 →</button>' +
        '</div></div>' +
        '<div class="sf-result" id="sfResult"><div class="box">' +
          '<div class="k" id="sfrK">REVIEW REPORT</div><h2 id="sfrTitle"></h2>' +
          '<p class="sub" id="sfrSub"></p>' +
          '<div class="stats">' +
            '<div><b id="sfrAcc">0%</b><span>正确率</span></div>' +
            '<div><b id="sfrCombo">0</b><span>最高连击</span></div>' +
            '<div><b id="sfrScore">0</b><span>总分</span></div>' +
            '<div><b id="sfrTime">0s</b><span>用时</span></div>' +
          '</div>' +
          '<div class="btns">' +
            '<button class="btn" id="sfrHall" type="button">返回大厅</button>' +
            '<button class="btn primary" id="sfrRetry" type="button">再查一次</button>' +
          '</div>' +
        '</div></div>' +
      '</div>';
    document.body.appendChild(sec);
    sec.appendChild(document.getElementById('sfRotate'));
    view = sec;

    // 三条通道（动态生成，便于 key 绑定）
    var bins = document.getElementById('sfBins');
    bins.innerHTML = CATS.map(function (c, i) {
      return '<button class="sf-bin" data-i="' + i + '" type="button" style="--c:' + c.c + '">' +
        '<span class="k">' + (i + 1) + '</span>' +
        '<span class="nm">' + c.name + '</span>' +
        '<span class="sb">' + c.sub + '</span>' +
        '</button>';
    }).join('');

    bgImg = new Image();
    bgImg.onload = function () { bgReady = true; };
    bgImg.src = './assets-ch5/recruit-bg.jpg';

    for (var i = 0; i < 46; i++) {
      dust.push({ x: Math.random() * W, y: Math.random() * H, r: 0.7 + Math.random() * 1.8, sp: 0.25 + Math.random() * 0.9, ph: Math.random() * 6.28 });
    }
  }

  function grab() {
    cv = document.getElementById('sfCv'); ctx = cv.getContext('2d');
    stageEl = document.getElementById('sfStage');
  }

  /* ---------------- 音效（自包含 WebAudio） ---------------- */
  var AU = null, SND_ON = true;
  function audio() {
    if (!AU) {
      try {
        var AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return null;
        AU = new AC();
        try { if (localStorage.getItem('fw_sound') === '0') SND_ON = false; } catch (e) {}
      } catch (e) { return null; }
    }
    if (AU && AU.state === 'suspended') { try { AU.resume(); } catch (e) {} }
    return AU;
  }
  function tone(f1, f2, dur, type, vol, delay) {
    var c = audio(); if (!c || !SND_ON) return;
    try {
      var t = c.currentTime + (delay || 0);
      var o = c.createOscillator(), g = c.createGain();
      o.type = type || 'sine';
      o.frequency.setValueAtTime(Math.max(20, f1), t);
      if (f2 && f2 !== f1) o.frequency.exponentialRampToValueAtTime(Math.max(20, f2), t + dur);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(Math.max(0.0002, vol), t + 0.012);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      o.connect(g); g.connect(c.destination); o.start(t); o.stop(t + dur + 0.04);
    } catch (e) {}
  }
  function sfx(name) {
    try {
      if (name === 'hit') { tone(760, 1180, 0.14, 'triangle', 0.12); }
      else if (name === 'wrong') { tone(190, 110, 0.22, 'square', 0.08); }
      else if (name === 'scan') { tone(1200, 1700, 0.1, 'sine', 0.08); }
      else if (name === 'wave') { tone(440, 660, 0.12, 'sine', 0.1); tone(660, 880, 0.16, 'sine', 0.09, 0.08); }
      else if (name === 'win') { tone(523, 523, 0.12, 'sine', 0.13); tone(784, 1046, 0.3, 'sine', 0.12, 0.09); }
    } catch (e) {}
  }

  /* ---------------- 状态 ---------------- */
  var S = null;

  function clamp(v, a, b) { return v < a ? a : (v > b ? b : v); }
  function pad2(n) { return n < 10 ? '0' + n : '' + n; }
  function shuffle(a) { for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; }

  function newGame() {
    var g = loadGear();
    S = {
      phase: 'brief', paused: false, wave: 0, idx: 0, seen: 0,
      locked: false, ended: false, win: false,
      trust: 3 + g.trustBonus, trustMax: 3 + g.trustBonus,
      score: 0, combo: 0, maxCombo: 0, hit: 0, miss: 0, timeout: 0,
      scanLeft: g.scan, retryLeft: g.retry, plateLeft: g.plate,
      gear: g, deadline: 0, timeTotal: 1, startT: 0,
      feedbackTimer: 0, waveTimer: 0,
      disabled: [false, false, false],
      session: WAVES.map(function (w) {
        return { name: w.name, desc: w.desc, time: w.time, cards: shuffle(w.cards.slice()) };
      })
    };
  }

  function curWave() { return S.session[S.wave]; }
  function curCard() { return S.session[S.wave].cards[S.idx]; }

  /* ---------------- 画布 ---------------- */
  function resize() {
    if (!view) return;
    var vw = view.clientWidth || window.innerWidth, vh = view.clientHeight || window.innerHeight;
    mob = (vw < 900) || (vh < 560);
    view.classList.toggle('mob', mob);
    var rot = document.getElementById('sfRotate');
    if (mob) {
      // 手机端：走独立的移动布局（真实像素、触控优先），不使用 1440 舞台缩放
      stageEl.style.transform = 'none';
      if (rot) rot.classList.remove('on');
      return;
    }
    dpr = Math.min(2, window.devicePixelRatio || 1);
    cv.width = Math.round(vw * dpr); cv.height = Math.round(vh * dpr);
    sc = Math.min(vw / W, vh / H);
    ox = (vw - W * sc) / 2; oy = (vh - H * sc) / 2;
    stageEl.style.transform = 'translate(' + ox + 'px,' + oy + 'px) scale(' + sc + ')';
    ctx.setTransform(dpr * sc, 0, 0, dpr * sc, ox * dpr, oy * dpr);
    if (rot) rot.classList.toggle('on', vh > vw * 1.08);
  }

  function bracket(x, y, dx, dy) {
    ctx.beginPath(); ctx.moveTo(x + dx * 26, y); ctx.lineTo(x, y); ctx.lineTo(x, y + dy * 26); ctx.stroke();
  }

  function draw(t) {
    if (!ctx) return;
    ctx.clearRect(0, 0, W, H);
    if (bgReady) ctx.drawImage(bgImg, 0, 0, W, H);
    else { ctx.fillStyle = '#050a11'; ctx.fillRect(0, 0, W, H); }

    // 暗角，聚焦中央审查台
    var vg = ctx.createRadialGradient(W / 2, 360, 150, W / 2, 360, 820);
    vg.addColorStop(0, 'rgba(4,8,14,0)');
    vg.addColorStop(1, 'rgba(2,5,9,.74)');
    ctx.fillStyle = vg; ctx.fillRect(0, 0, W, H);

    var ct = t * 0.001;

    // 扫描光束（卡片区域内上下巡扫）
    var sy = 186 + (Math.sin(ct * 0.85) * 0.5 + 0.5) * 286;
    var grd = ctx.createLinearGradient(420, 0, 1020, 0);
    grd.addColorStop(0, 'rgba(111,214,255,0)');
    grd.addColorStop(0.5, 'rgba(111,214,255,.5)');
    grd.addColorStop(1, 'rgba(111,214,255,0)');
    ctx.save();
    ctx.strokeStyle = grd; ctx.lineWidth = 2;
    ctx.shadowColor = 'rgba(111,214,255,.7)'; ctx.shadowBlur = 18;
    ctx.beginPath(); ctx.moveTo(420, sy); ctx.lineTo(1020, sy); ctx.stroke();
    ctx.restore();
    // 光束两侧刻度
    ctx.strokeStyle = 'rgba(111,214,255,.28)'; ctx.lineWidth = 1;
    for (var k = 0; k < 8; k++) {
      var tx = 470 + k * 72;
      ctx.beginPath(); ctx.moveTo(tx, sy - 6); ctx.lineTo(tx, sy + 6); ctx.stroke();
    }

    // 卡片四角取景框（呼吸）
    var pulse = 0.34 + 0.12 * Math.sin(ct * 2.1);
    ctx.strokeStyle = 'rgba(246,213,150,' + pulse.toFixed(3) + ')'; ctx.lineWidth = 2;
    bracket(404, 140, 1, 1); bracket(1036, 140, -1, 1);
    bracket(404, 452, 1, -1); bracket(1036, 452, -1, -1);

    // 浮尘
    for (var i = 0; i < dust.length; i++) {
      var d = dust[i];
      var yy = ((d.y - ct * 12 * d.sp) % H + H) % H;
      var xx = d.x + Math.sin(ct * 0.5 + d.ph) * 26;
      ctx.fillStyle = 'rgba(170,214,240,' + (0.05 + 0.12 * Math.abs(Math.sin(ct * 0.8 + d.ph))).toFixed(3) + ')';
      ctx.beginPath(); ctx.arc(xx, yy, d.r, 0, 6.283); ctx.fill();
    }

    // 两侧竖向铭文
    ctx.save();
    ctx.translate(66, 430); ctx.rotate(-Math.PI / 2);
    ctx.font = '600 12px ' + FMONO; ctx.fillStyle = 'rgba(121,169,201,.34)';
    ctx.fillText('SPECIAL FORCES SELECTION · ARCHIVE INTAKE · CH.05', 0, 0);
    ctx.restore();
    ctx.save();
    ctx.translate(1374, 430); ctx.rotate(Math.PI / 2);
    ctx.font = '600 12px ' + FMONO; ctx.fillStyle = 'rgba(121,169,201,.34)';
    ctx.fillText('LEVEL 01 · EQUATION IDENTIFICATION', 0, 0);
    ctx.restore();
  }

  /* ---------------- HUD ---------------- */
  function syncHud() {
    if (!S) return;
    var w = curWave();
    document.getElementById('sfWave').textContent = '第 ' + (S.wave + 1) + ' / ' + S.session.length + ' 批 · ' + w.name;
    document.getElementById('sfScore').textContent = S.score;
    document.getElementById('sfCombo').textContent = '×' + S.combo;
    var tr = document.getElementById('sfTrust');
    tr.textContent = S.trust;
    tr.style.color = S.trust <= 1 ? RED : GR;
    document.getElementById('sfScanN').textContent = S.scanLeft;
    document.getElementById('sfRetryN').textContent = S.retryLeft;
    var sb = document.getElementById('sfScanBtn'), rb = document.getElementById('sfRetryBtn');
    if (sb) sb.disabled = S.scanLeft <= 0;
    if (rb) rb.disabled = S.retryLeft <= 0;
  }

  function showToast(msg) {
    var el = document.getElementById('sfToast');
    el.textContent = msg; el.classList.add('on');
    clearTimeout(msgTimer);
    msgTimer = setTimeout(function () { el.classList.remove('on'); }, 1500);
  }

  function showBrief() {
    S.phase = 'brief';
    var bCard = document.getElementById('sfCard'); if (bCard) bCard.classList.remove('in', 'ok', 'bad');
    var bStamp = document.getElementById('sfStamp'); if (bStamp) { bStamp.className = 'sf-stamp'; bStamp.textContent = ''; }
    var bFb = document.getElementById('sfFb'); if (bFb) { bFb.classList.remove('on'); bFb.innerHTML = ''; }
    var gl = document.getElementById('sfGearLine');
    if (gl) {
      gl.textContent = S.gear.list.length
        ? '已装载数学工具：' + S.gear.list.join(' / ')
        : '未装载专项装备：去装备仓库装配 夜视战术头盔 / 军籍识别镜 / 战术作训手套 / 防弹插板 / 特战臂章';
    }
    document.getElementById('sfBrief').classList.add('on');
    document.getElementById('sfResult').classList.remove('on');
  }

  /* ---------------- 出牌 ---------------- */
  function showCard() {
    if (!S) return;
    var w = curWave(), c = w.cards[S.idx];
    S.locked = false;
    S.disabled = [false, false, false];
    S.timeTotal = w.time * S.gear.timeMul;
    S.deadline = performance.now() + S.timeTotal;
    S.seen++;

    var cardEl = document.getElementById('sfCard');
    cardEl.className = 'sf-card';
    document.getElementById('sfNo').textContent = '档案 ' + pad2(S.seen) + ' / ' + pad2(TOTAL);
    document.getElementById('sfClear').textContent = '待审查';
    var ex = document.getElementById('sfExpr');
    ex.textContent = c.expr;
    ex.style.fontSize = '';
    ex.setAttribute('data-len', c.expr.length > 12 ? 'l' : (c.expr.length > 8 ? 'm' : 's'));
    var st = document.getElementById('sfStamp'); st.className = 'sf-stamp'; st.textContent = '';
    var gain = document.getElementById('sfGain'); gain.className = 'sf-gain'; gain.textContent = '';
    var fb = document.getElementById('sfFb'); fb.className = 'sf-fb'; fb.innerHTML = '';
    var tb = document.getElementById('sfTimeBar'); tb.style.width = '100%'; tb.style.background = GR;

    var bins = document.querySelectorAll('#recruitView .sf-bin');
    for (var i = 0; i < bins.length; i++) bins[i].classList.remove('ok', 'bad', 'elim', 'showans');

    void cardEl.offsetWidth;
    cardEl.classList.add('in');
    syncHud();
  }

  function beginWave() {
    if (!S) return;
    S.phase = 'wave'; S.locked = true;
    var w = curWave();
    var cardEl = document.getElementById('sfCard'); cardEl.classList.remove('in', 'ok', 'bad');
    document.getElementById('sfFb').classList.remove('on');
    document.getElementById('sfWaveK').textContent = 'BATCH ' + pad2(S.wave + 1) + ' / ' + pad2(S.session.length);
    document.getElementById('sfWaveName').textContent = w.name;
    document.getElementById('sfWaveDesc').textContent = w.desc;
    document.getElementById('sfWaveBanner').classList.add('on');
    sfx('wave');
    clearTimeout(S.waveTimer);
    S.waveTimer = setTimeout(function () {
      if (!S) return;
      document.getElementById('sfWaveBanner').classList.remove('on');
      S.phase = 'fight';
      showCard();
    }, 1200);
  }

  function nextCard() {
    if (!S) return;
    var w = curWave();
    if (S.idx + 1 < w.cards.length) { S.idx++; showCard(); return; }
    if (S.wave + 1 < S.session.length) { S.wave++; S.idx = 0; beginWave(); return; }
    finish(true);
  }

  /* ---------------- 判题 ---------------- */
  function answer(i) {
    if (!S || S.phase !== 'fight' || S.locked || S.ended) return;
    if (S.disabled && S.disabled[i]) { showToast('这条通道已被识别镜排除'); return; }
    var c = curCard();
    var ok = (i === c.ans);
    S.locked = true;

    var bins = document.querySelectorAll('#recruitView .sf-bin');
    var cardEl = document.getElementById('sfCard');
    var st = document.getElementById('sfStamp');
    var fb = document.getElementById('sfFb');

    if (ok) {
      S.hit++; S.combo++;
      if (S.combo > S.maxCombo) S.maxCombo = S.combo;
      var bonus = Math.min(S.combo - 1, 5) * 20;
      var gainVal = Math.round((100 + bonus) * S.gear.scoreMul);
      S.score += gainVal;
      sfx('hit');
      bins[i].classList.add('ok');
      cardEl.classList.add('ok');
      st.className = 'sf-stamp ok on'; st.textContent = CATS[c.ans].name + ' · 准予归档';
      var gEl = document.getElementById('sfGain'); gEl.textContent = '+' + gainVal; gEl.className = 'sf-gain on';
      document.getElementById('sfClear').textContent = '已归档';
      fb.className = 'sf-fb on';
      fb.innerHTML = '<span class="okc">✓ 命中</span>　<span class="whyc">' + CATS[c.ans].name + '</span>：' + c.why +
        (S.combo >= 3 ? '　<span class="okc">连击 ×' + S.combo + '</span>' : '');
    } else {
      S.miss++; S.combo = 0;
      var saved = false;
      if (S.plateLeft > 0) { S.plateLeft--; saved = true; }
      if (!saved) S.trust--;
      sfx('wrong');
      bins[i].classList.add('bad');
      bins[c.ans].classList.add('showans');
      cardEl.classList.add('bad');
      st.className = 'sf-stamp bad on'; st.textContent = '退回 · 重查';
      document.getElementById('sfClear').textContent = '已退回';
      fb.className = 'sf-fb on';
      fb.innerHTML = '<span class="badc">✗ 退回</span>　正确通道是 <span class="whyc">' + CATS[c.ans].name + '</span>：' + c.why +
        (saved ? '　<span class="whyc">防弹插板挡住，信誉未扣</span>' : '　<span class="badc">信誉 −1</span>');
    }
    syncHud();

    clearTimeout(S.feedbackTimer);
    S.feedbackTimer = setTimeout(function () {
      if (!S) return;
      if (S.trust <= 0) { finish(false); return; }
      nextCard();
    }, ok ? 1050 : 1900);
  }

  function timeoutCard() {
    if (!S || S.phase !== 'fight' || S.locked || S.ended) return;
    var c = curCard();
    S.locked = true; S.timeout++; S.miss++; S.combo = 0;
    var saved = false;
    if (S.plateLeft > 0) { S.plateLeft--; saved = true; }
    if (!saved) S.trust--;
    sfx('wrong');
    document.getElementById('sfCard').classList.add('bad');
    var st = document.getElementById('sfStamp'); st.className = 'sf-stamp bad on'; st.textContent = '超时 · 碎纸口';
    document.getElementById('sfClear').textContent = '超时';
    document.querySelectorAll('#recruitView .sf-bin')[c.ans].classList.add('showans');
    var fb = document.getElementById('sfFb');
    fb.className = 'sf-fb on';
    fb.innerHTML = '<span class="badc">⏱ 超时</span>　正确通道是 <span class="whyc">' + CATS[c.ans].name + '</span>：' + c.why +
      (saved ? '　<span class="whyc">防弹插板挡住，信誉未扣</span>' : '　<span class="badc">信誉 −1</span>');
    syncHud();
    clearTimeout(S.feedbackTimer);
    S.feedbackTimer = setTimeout(function () {
      if (!S) return;
      if (S.trust <= 0) { finish(false); return; }
      nextCard();
    }, 1900);
  }

  /* ---------------- 工具：扫描 / 重检 ---------------- */
  function useScan() {
    if (!S || S.phase !== 'fight' || S.locked || S.ended) return;
    if (S.scanLeft <= 0) { showToast('扫描次数已用完（装备仓库可装 军籍识别镜 / 光谱扫描仪）'); return; }
    var c = curCard();
    var cand = [];
    for (var i = 0; i < 3; i++) if (i !== c.ans && !S.disabled[i]) cand.push(i);
    if (!cand.length) { showToast('已经没有可排除的通道'); return; }
    var pick = cand[Math.floor(Math.random() * cand.length)];
    S.disabled[pick] = true; S.scanLeft--;
    document.querySelectorAll('#recruitView .sf-bin')[pick].classList.add('elim');
    showToast('军籍识别镜：排除「' + CATS[pick].name + '」');
    sfx('scan');
    syncHud();
  }

  function useRetry() {
    if (!S || S.phase !== 'fight' || S.locked || S.ended) return;
    if (S.retryLeft <= 0) { showToast('重检次数已用完（装备仓库可装 战术作训手套 / 远征背包）'); return; }
    S.retryLeft--; S.locked = true;
    sfx('scan');
    showToast('战术手套：申请重检，换下一张档案');
    document.getElementById('sfCard').classList.add('in');
    document.getElementById('sfCard').classList.remove('ok', 'bad');
    syncHud();
    clearTimeout(S.feedbackTimer);
    S.feedbackTimer = setTimeout(function () { if (S) nextCard(); }, 260);
  }

  /* ---------------- 结算 ---------------- */
  function finish(win) {
    if (!S) return;
    S.ended = true; S.win = win; S.phase = 'result'; S.locked = true;
    clearTimeout(S.feedbackTimer); clearTimeout(S.waveTimer);
    var fbHide = document.getElementById('sfFb');
    if (fbHide) { fbHide.classList.remove('on'); fbHide.innerHTML = ''; }
    if (win) sfx('win');

    var attempted = S.hit + S.miss;
    var acc = attempted ? Math.round(S.hit / attempted * 100) : 0;
    var secs = Math.max(1, Math.round((performance.now() - S.startT) / 1000));
    var rank;
    if (!win) rank = 'D · 退回重训';
    else if (acc >= 95 && S.maxCombo >= 8) rank = 'S · 特种兵苗子';
    else if (acc >= 85) rank = 'A · 审查通过';
    else rank = 'B · 勉强通过';

    var t = document.getElementById('sfrTitle');
    t.textContent = win ? '审查通过' : '档案退回';
    t.className = win ? 'win' : 'lose';
    document.getElementById('sfrSub').textContent = win
      ? '评级 ' + rank + ' · 5.1 方程的概念：含有未知数的等式叫方程；方程一定是等式，等式不一定是方程。'
      : '信誉归零 · 5.1 方程的概念：有等号 → 等式；再含未知数 → 方程。回到大厅调整装备后再来一次。';
    document.getElementById('sfrAcc').textContent = acc + '%';
    document.getElementById('sfrCombo').textContent = S.maxCombo;
    document.getElementById('sfrScore').textContent = S.score;
    document.getElementById('sfrTime').textContent = secs + 's';
    document.getElementById('sfrK').textContent = 'REVIEW REPORT · ' + rank;
    document.getElementById('sfResult').classList.add('on');

    try {
      var k = 'fw_recruit_v1';
      var save = JSON.parse(localStorage.getItem(k) || '{}');
      if (win) save.cleared = true;
      save.best = Math.max(save.best || 0, S.score);
      save.rank = rank; save.acc = acc;
      localStorage.setItem(k, JSON.stringify(save));
    } catch (e) {}
  }

  /* ---------------- 循环 ---------------- */
  function loop(t) {
    if (!active) return;
    if (!lastFrame) lastFrame = t;
    lastFrame = t;
    if (S && S.phase === 'fight' && !S.locked && !S.ended) {
      var rem = S.deadline - performance.now();
      var pct = clamp(rem / S.timeTotal, 0, 1);
      var tb = document.getElementById('sfTimeBar');
      if (tb) { tb.style.width = (pct * 100).toFixed(1) + '%'; tb.style.background = pct > 0.5 ? GR : (pct > 0.25 ? GOLD : RED); }
      if (rem <= 0) timeoutCard();
    }
    if (!mob) draw(t);
    rafId = requestAnimationFrame(loop);
  }

  /* ---------------- 绑定 ---------------- */
  function bind() {
    if (bound) return;
    bound = true;
    document.getElementById('sfGo').addEventListener('click', function () {
      document.getElementById('sfBrief').classList.remove('on');
      startReview();
    });
    document.getElementById('sfExit').addEventListener('click', function () {
      var nav = window.__fwShowView || window.showView;
      if (nav) nav('game');
    });
    document.getElementById('sfrHall').addEventListener('click', function () {
      var nav = window.__fwShowView || window.showView;
      if (nav) nav('hall');
    });
    document.getElementById('sfrRetry').addEventListener('click', function () {
      document.getElementById('sfResult').classList.remove('on');
      newGame(); showBrief();
    });
    document.getElementById('sfScanBtn').addEventListener('click', useScan);
    document.getElementById('sfRetryBtn').addEventListener('click', useRetry);
    var bins = document.querySelectorAll('#recruitView .sf-bin');
    for (var i = 0; i < bins.length; i++) {
      (function (idx) {
        bins[idx].addEventListener('click', function () { answer(idx); });
      })(i);
    }
    window.addEventListener('keydown', function (e) {
      if (document.body.dataset.view !== 'recruit') return;
      if (e.code === 'Digit1' || e.code === 'Numpad1' || e.code === 'KeyA') { answer(0); }
      else if (e.code === 'Digit2' || e.code === 'Numpad2' || e.code === 'KeyS') { answer(1); }
      else if (e.code === 'Digit3' || e.code === 'Numpad3' || e.code === 'KeyD') { answer(2); }
      else if (e.code === 'KeyQ') { useScan(); }
      else if (e.code === 'KeyR') { useRetry(); }
      else if (e.code === 'Escape') { var nav = window.__fwShowView || window.showView; if (nav) nav('game'); }
    });
    window.addEventListener('resize', function () { if (active) resize(); });
  }

  function startReview() {
    if (!S) newGame();
    S.phase = 'wave'; S.locked = true;
    document.getElementById('sfResult').classList.remove('on');
    document.getElementById('sfBrief').classList.remove('on');
    S.startT = performance.now();
    beginWave();
  }

  function enter() {
    if (!started) { bind(); started = true; }
    active = true;
    newGame();
    resize();
    document.getElementById('sfResult').classList.remove('on');
    showBrief();
    if (rafId) cancelAnimationFrame(rafId);
    lastFrame = 0;
    rafId = requestAnimationFrame(loop);
  }

  function leave() {
    active = false;
    if (S) { clearTimeout(S.feedbackTimer); clearTimeout(S.waveTimer); }
    S = null;
    if (rafId) { cancelAnimationFrame(rafId); rafId = 0; }
    clearTimeout(msgTimer);
    var el;
    if ((el = document.getElementById('sfToast'))) el.classList.remove('on');
    if ((el = document.getElementById('sfFb'))) { el.classList.remove('on'); el.innerHTML = ''; }
    if ((el = document.getElementById('sfBrief'))) el.classList.remove('on');
    if ((el = document.getElementById('sfResult'))) el.classList.remove('on');
    if ((el = document.getElementById('sfWaveBanner'))) el.classList.remove('on');
  }

  /* ---------------- 暴露 ---------------- */
  inject(); grab();

  window.FWRecruit = {
    enter: enter, leave: leave, start: startReview,
    _state: function () {
      if (!S) return { phase: 'idle' };
      return {
        phase: S.phase, wave: S.wave + 1, idx: S.idx + 1, seen: S.seen, total: TOTAL,
        trust: S.trust, score: S.score, combo: S.combo, maxCombo: S.maxCombo,
        hit: S.hit, miss: S.miss, timeout: S.timeout,
        scanLeft: S.scanLeft, retryLeft: S.retryLeft, plateLeft: S.plateLeft,
        ended: S.ended, win: S.win,
        expr: S.session[S.wave].cards[S.idx] ? S.session[S.wave].cards[S.idx].expr : null,
        gear: S.gear.list.slice()
      };
    },
    _ans: function () {
      if (!S || S.phase !== 'fight' || !S.session[S.wave].cards[S.idx]) return -1;
      return S.session[S.wave].cards[S.idx].ans;
    },
    _gear: loadGear
  };
})();