/* ============================================================
   第五章 · 一元一次方程 —— 赛车手 · 极限赛道 · 解方程追击战（5.2 解一元一次方程）
   战斗范式总纲：「角色决定战斗范式，装备决定数学工具，战斗是方程变形的具象化」
   - 角色：赛车手（夜战超跑 · 氮气追击）
   - 每一次「解方程的一步变形」= 一次超车动作：
       合并同类项 → 直线加速
       移项变号   → 变道超车
       去括号     → 破障过弯
       去分母     → 氮气充能
       系数化为1  → 冲线定速
       多层括号   → 连续 S 弯
       错步识别   → 轮胎排雷
       综合/公式  → 终局冲线
   - 8 赛段 × 3 对手 = 24 题，全部选择题按钮 + 手动操作（不做填空题）。
   知识点（人教版 2024 七上 §5.2，不超纲）：
       合并同类项 / 移项 / 去括号（含负号、两边括号）/ 去分母（整数项也乘、多分母）/
       系数化为 1（负系数、分数系数、小数系数）/ 多层括号 / 错步识别 / 两个代数式相等 / 公式变形
   自包含 IIFE：动态注入 DOM + 样式，自带 WebAudio，读 localStorage['fw_equipped']。
   ============================================================ */
(function () {
  'use strict';

  var W = 1440, H = 810;
  var FZH = '"Noto Sans CJK SC","Noto Sans SC","PingFang SC","Microsoft YaHei",sans-serif';
  var FMONO = '"DejaVu Sans Mono","Liberation Mono","SFMono-Regular",monospace';
  var GOLD = '#f6d596', SILVER = '#E9EDF2', TECH = '#7fb3d5', GR = '#84ffbc';
  var WARN = '#ffb45e', RED = '#ff765f', CYAN = '#6fd6ff', PINK = '#ff5e9a';

  /* ---------------- 8 赛段 × 3 对手 = 24 题 ---------------- */
  var WAVES = [
    {
      name: '直线加速 · 合并同类项', kp: '5.2 合并同类项', tag: 'STAGE 01 // 直线加速',
      brief: '直道全油门。把同类项并成一项，系数相加、字母不变，速度就上来了。',
      enemies: [
        { eq: '3x + 2x = 20', q: '合并同类项，得？', kp: '合并同类项：系数相加，字母部分不变',
          opts: ['5x = 20', '6x = 20', '5x² = 20', '2x = 20'], ans: 0,
          why: '3x + 2x = (3 + 2)x = 5x，所以 5x = 20。' },
        { eq: '7x − 3x = 12', q: '合并同类项，得？', kp: '合并同类项：7 − 3 = 4',
          opts: ['4x = 12', '10x = 12', '−4x = 12', '4x = −12'], ans: 0,
          why: '7x − 3x = (7 − 3)x = 4x，所以 4x = 12。' },
        { eq: '5x + 2x − 4x = 18', q: '合并同类项，得？', kp: '合并同类项：5 + 2 − 4 = 3',
          opts: ['11x = 18', '3x = 18', '3x = 6', 'x = 3'], ans: 1,
          why: '5 + 2 − 4 = 3，得 3x = 18。' }
      ]
    },
    {
      name: '变道超车 · 移项变号', kp: '5.2 移项', tag: 'STAGE 02 // 变道超车',
      brief: '把含 x 的项移到等号左边、常数移到右边——变道必打灯：移项必须变号。',
      enemies: [
        { eq: '3x − 7 = 2x + 5', q: '移项，正确的是？', kp: '移项要变号：过等号就换符号',
          opts: ['3x − 2x = 5 + 7', '3x + 2x = 5 − 7', '3x − 2x = 5 − 7', '3x + 2x = 5 + 7'], ans: 0,
          why: '右边的 2x 移到左边变 −2x，左边的 −7 移到右边变 +7：3x − 2x = 5 + 7。' },
        { eq: '5x + 3 = 2x − 9', q: '移项，正确的是？', kp: '移项要变号：2x → −2x，+3 → −3',
          opts: ['5x + 2x = −9 + 3', '5x − 2x = −9 − 3', '5x − 2x = −9 + 3', '5x + 2x = −9 − 3'], ans: 1,
          why: '2x 移到左边变 −2x，+3 移到右边变 −3：5x − 2x = −9 − 3。' },
        { eq: '4x − 2 = 10 − 3x', q: '移项，正确的是？', kp: '移项要变号：−3x → +3x，−2 → +2',
          opts: ['4x − 3x = 10 + 2', '4x + 3x = 10 − 2', '4x + 3x = 10 + 2', '4x − 3x = 10 − 2'], ans: 2,
          why: '−3x 移到左边变 +3x，−2 移到右边变 +2：4x + 3x = 10 + 2。' }
      ]
    },
    {
      name: '破障过弯 · 去括号', kp: '5.2 去括号', tag: 'STAGE 03 // 破障过弯',
      brief: '括号就是路障。括号外的数要乘进去每一项；括号前是负号，去掉后每项都要变号。',
      enemies: [
        { eq: '2(x + 3) = 10', q: '去括号，正确的是？', kp: '乘法分配律：括号外的数乘每一项',
          opts: ['2x + 3 = 10', '2x + 6 = 10', 'x + 6 = 10', '2x + 6 = 5'], ans: 1,
          why: '2 要乘括号里的每一项：2·x + 2·3 = 2x + 6，得 2x + 6 = 10。' },
        { eq: '5 − 2(x − 1) = 3', q: '去括号，正确的是？', kp: '括号前是 −2：−2·x = −2x，−2·(−1) = +2',
          opts: ['5 − 2x − 2 = 3', '5 − 2x + 2 = 3', '5 − 2x + 1 = 3', '5 − 2x − 1 = 3'], ans: 1,
          why: '−2 要乘括号里的每一项：−2·x = −2x，−2·(−1) = +2，得 5 − 2x + 2 = 3。' },
        { eq: '2(x + 3) = 3(x − 2)', q: '去括号，正确的是？', kp: '两边都有括号：各自乘进去',
          opts: ['2x + 3 = 3x − 2', '2x + 6 = 3x − 6', '2x + 6 = 3x − 2', '2x + 6 = 3x + 6'], ans: 1,
          why: '左边 2x + 6，右边 3x − 6，得 2x + 6 = 3x − 6。括号外的数要乘每一项。' }
      ]
    },
    {
      name: '氮气充能 · 去分母', kp: '5.2 去分母', tag: 'STAGE 04 // 氮气充能',
      brief: '两边同乘各分母的最小公倍数。每一项都要乘——单独的整数项也不能漏；分子要加括号。',
      enemies: [
        { eq: '(x + 1)/2 = 3', q: '去分母（两边同乘 2），正确的是？', kp: '去分母：两边每一项都乘 2',
          opts: ['x + 1 = 3', 'x + 1 = 6', 'x + 1 = 1.5', '2x + 1 = 6'], ans: 1,
          why: '左边 (x+1)/2 × 2 = x + 1；右边的 3 也要乘 2 得 6。x + 1 = 6。' },
        { eq: '(2x − 1)/3 = (x + 2)/2', q: '去分母（两边同乘 6），正确的是？', kp: '公分母 6：6 ÷ 3 = 2，6 ÷ 2 = 3',
          opts: ['3(2x − 1) = 2(x + 2)', '2(2x − 1) = 3(x + 2)', '2x − 1 = x + 2', '6(2x − 1) = 6(x + 2)'], ans: 1,
          why: '两边同乘 6：左边 6 × (2x−1)/3 = 2(2x − 1)，右边 6 × (x+2)/2 = 3(x + 2)。分子要加括号。' },
        { eq: '(x + 1)/2 − (x − 2)/3 = 1', q: '去分母（两边同乘 6），正确的是？', kp: '每一项都乘 6，整数项 1 也要乘',
          opts: ['3(x + 1) − 2(x − 2) = 1', '3(x + 1) − 2(x − 2) = 6', '2(x + 1) − 3(x − 2) = 6', '3(x + 1) + 2(x − 2) = 6'], ans: 1,
          why: '6 ÷ 2 = 3 → 3(x + 1)；6 ÷ 3 = 2 → 2(x − 2)；右边的 1 也要乘 6。得 3(x + 1) − 2(x − 2) = 6。' }
      ]
    },
    {
      name: '冲线定速 · 系数化为 1', kp: '5.2 系数化为 1', tag: 'STAGE 05 // 冲线定速',
      brief: '最后一步：把 x 的系数变成 1。负系数、分数系数、小数系数——方向别打偏。',
      enemies: [
        { eq: '−5x = 20', q: '系数化为 1，得？', kp: '两边同除以 −5',
          opts: ['x = 4', 'x = −4', 'x = 100', 'x = −1/4'], ans: 1,
          why: '两边同除以 −5：x = 20 ÷ (−5) = −4。' },
        { eq: '(2/3)x = −8', q: '系数化为 1，得？', kp: '两边同乘 3/2（或同除以 2/3）',
          opts: ['x = −12', 'x = 12', 'x = −16/3', 'x = −16'], ans: 0,
          why: '两边同乘 3/2：x = −8 × 3/2 = −12。' },
        { eq: '0.5x − 0.7 = 6.5 − 1.3x', q: '解这个方程，得？', kp: '小数系数：移项 → 合并 → 系数化为 1',
          opts: ['x = 4', 'x = 2', 'x = −4', 'x = 1.8'], ans: 0,
          why: '移项：0.5x + 1.3x = 6.5 + 0.7，合并得 1.8x = 7.2，系数化为 1：x = 4。' }
      ]
    },
    {
      name: '连续 S 弯 · 多层括号', kp: '5.2 去括号 · 综合', tag: 'STAGE 06 // 连续 S 弯',
      brief: '括号里套括号：先去小括号，再去中括号；每去一层都要检查变号。',
      enemies: [
        { eq: '3[2x − (x − 1)] = 15', q: '第一步去小括号，正确的是？', kp: '括号前是减号，去括号要变号',
          opts: ['3(2x − x + 1) = 15', '3(2x − x − 1) = 15', '3(2x + x − 1) = 15', '3(x − 1) = 15'], ans: 0,
          why: '−(x − 1) = −x + 1，得 3(2x − x + 1) = 15，即 3(x + 1) = 15。' },
        { eq: '3(x + 1) = 15', q: '接着解得 x = ？', kp: '两边同除以 3，再同减 1',
          opts: ['x = 4', 'x = 5', 'x = 14/3', 'x = 3'], ans: 0,
          why: '两边同除以 3：x + 1 = 5；两边同减 1：x = 4。' },
        { eq: '2(x − 1) − 3(2 − x) = 5', q: '去括号，正确的是？', kp: '−3 × (−x) = +3x，符号要拿稳',
          opts: ['2x − 2 − 6 + 3x = 5', '2x − 2 − 6 − 3x = 5', '2x − 1 − 6 + 3x = 5', '2x − 2 − 6 + x = 5'], ans: 0,
          why: '2(x − 1) = 2x − 2；−3(2 − x) = −6 + 3x。得 2x − 2 − 6 + 3x = 5。' }
      ]
    },
    {
      name: '轮胎排雷 · 错步识别', kp: '5.2 解方程 · 步骤辨错', tag: 'STAGE 07 // 轮胎排雷',
      brief: '对手在赛道上撒了钉刺——每一步都埋着「漏乘、漏变号、错合并」的雷。找出错在哪。',
      enemies: [
        { eq: '2(x − 3) = 10', q: '小峰写成「去括号，得 2x − 3 = 10」。错在哪？', kp: '漏乘：括号外的 2 只乘了 x',
          opts: ['括号外的 2 没有乘 −3', '应该写成 2x + 3 = 10', '10 没有变号', '没有错'], ans: 0,
          why: '2 要乘括号里的每一项：2x − 6 = 10。他只乘了 x，漏乘了 −3。' },
        { eq: '(x + 1)/2 = 3', q: '小峰写成「去分母，得 x + 1 = 3」。错在哪？', kp: '漏乘：右边的 3 没有乘 2',
          opts: ['右边的 3 没有乘 2', '左边的 1 没有乘 2', '分子没有加括号', '没有错'], ans: 0,
          why: '去分母时两边每一项都要乘 2：x + 1 = 6。右边的 3 漏乘了 2。' },
        { eq: '3x = 2x + 5', q: '小峰写成「移项，得 3x + 2x = 5」。错在哪？', kp: '移项没有变号',
          opts: ['2x 移到左边没有变号', '5 没有变号', '3x 不能留在左边', '没有错'], ans: 0,
          why: '移项要变号：2x 从右边移到左边应为 −2x，得 3x − 2x = 5。' }
      ]
    },
    {
      name: '终局冲线 · 综合与公式', kp: '5.2 综合 · 公式变形', tag: 'STAGE 08 // 终局冲线', boss: true,
      brief: '终点线前的最后一辆黑金战车：综合方程、两个代数式相等、公式变形，全部压上。',
      enemies: [
        { eq: '(2x − 1)/3 − (x + 2)/6 = 1', q: '去分母（两边同乘 6），正确的是？', kp: '6 ÷ 3 = 2，6 ÷ 6 = 1，右边的 1 也要乘 6',
          opts: ['2(2x − 1) − (x + 2) = 1', '2(2x − 1) − (x + 2) = 6', '2(2x − 1) − 2(x + 2) = 6', '(2x − 1) − (x + 2) = 6'], ans: 1,
          why: '6 ÷ 3 = 2 → 2(2x − 1)；6 ÷ 6 = 1 → (x + 2)；右边 1 × 6 = 6。得 2(2x − 1) − (x + 2) = 6。' },
        { eq: '3(x − 1) = 2x + 4', q: '当 x 为何值时，代数式 3(x − 1) 与 2x + 4 的值相等？', kp: '值相等 → 列方程 → 解方程',
          opts: ['x = 7', 'x = 1', 'x = −7', 'x = 5'], ans: 0,
          why: '值相等就是 3(x − 1) = 2x + 4：3x − 3 = 2x + 4，得 x = 7。' },
        { eq: 'S = (a + b)h ÷ 2', q: '梯形面积 S = (a + b)h ÷ 2。已知 S = 30，h = 5，b = 8，求上底 a。', kp: '公式变形：a = 2S ÷ h − b',
          opts: ['a = 4', 'a = 2', 'a = 10', 'a = 20'], ans: 0,
          why: '两边同乘 2 再除以 h：a + b = 2S ÷ h = 60 ÷ 5 = 12，所以 a = 12 − 8 = 4。' }
      ]
    }
  ];

  /* ---------------- 装备联动：装备 stat → 赛车手战斗数值 ---------------- */
  var GEAR_EFFECT = {
    helmet:   { name: '星尘头盔',    role: '防护 +2 → 车体装甲 +2',           apply: function (p) { p.shield += 2; } },
    suit:     { name: '轨道飞行服',  role: '耐力 +3 → 车体装甲 +3',           apply: function (p) { p.shield += 3; } },
    backpack: { name: '远征背包',    role: '负重 +2 → 可重选 2 次走线',        apply: function (p) { p.reshuffle += 2; } },
    scanner:  { name: '光谱扫描仪',  role: '探测 +3 → 高亮正确变形',           apply: function (p) { p.scan = true; } },
    nav:      { name: '星图导航仪',  role: '导航 +2 → 对手甩开速度 −20%',      apply: function (p) { p.enemySpeed *= 0.8; } },
    tool:     { name: '工程机械臂',  role: '建造 +4 → 每次命中氮气 +2',        apply: function (p) { p.ultGain += 1; } },
    core:     { name: '能源核心',    role: '能源 +5 → 氮气槽上限 +5',          apply: function (p) { p.ultMax += 5; } },
    j20:      { name: '歼-20 验证机', role: '航程 +300 → 每赛段开场超车 1 辆',   apply: function (p) { p.airstrike = true; } }
  };

  function loadGear() {
    var p = { shield: 3, reshuffle: 0, scan: false, enemySpeed: 1.0, ultGain: 1, ultMax: 5, airstrike: false, equipped: [] };
    var eq = {};
    try { var s = localStorage.getItem('fw_equipped'); if (s) eq = JSON.parse(s); } catch (e) {}
    if (!eq || Object.keys(eq).length === 0) eq = { helmet: true, suit: true };
    Object.keys(GEAR_EFFECT).forEach(function (id) {
      if (eq[id]) { GEAR_EFFECT[id].apply(p); p.equipped.push(GEAR_EFFECT[id].name); }
    });
    return p;
  }

  /* ---------------- DOM ---------------- */
  var view = null, cv = null, ctx = null, stageEl = null;
  var dpr = 1, sc = 1, ox = 0, oy = 0;
  var active = false, started = false, bound = false;
  var rafId = 0, lastFrame = 0, msgTimer = 0;
  var elBrief = null, elResult = null, elChoices = null, elWhy = null;

  function inject() {
    if (document.getElementById('racerView')) { view = document.getElementById('racerView'); return; }
    var style = document.createElement('style');
    style.textContent = [
      "body[data-view=\"racer\"] .topbar,body[data-view=\"racer\"] .dock{display:none}",
      ".v-racer{background:#05030d;overflow:hidden;font-family:" + FZH + ";color:" + SILVER + "}",
      ".v-racer canvas{position:absolute;inset:0;width:100%;height:100%;display:block;touch-action:none;user-select:none;-webkit-user-select:none}",
      ".rc-stage{position:absolute;left:0;top:0;width:" + W + "px;height:" + H + "px;transform-origin:0 0;z-index:2;font-family:" + FZH + ";color:" + SILVER + ";-webkit-font-smoothing:antialiased;pointer-events:none}",
      ".rc-stage *{pointer-events:auto}",
      ".rc-dim{position:absolute;inset:0;background:radial-gradient(ellipse 62% 58% at 50% 46%,rgba(4,2,12,.82) 0%,rgba(6,3,16,.55) 55%,rgba(3,2,8,.45) 100%);opacity:0;transition:opacity .28s;pointer-events:none}",
      ".rc-dim.on{opacity:1}",
      ".rc-btnrow{position:absolute;left:28px;top:18px;display:flex;gap:10px;pointer-events:auto}",
      ".rc-btn{height:34px;padding:0 14px;border:1px solid rgba(255,150,190,.35);background:rgba(14,8,24,.62);color:" + SILVER + ";font-size:11.5px;letter-spacing:.18em;cursor:pointer;transition:.15s}",
      ".rc-btn:hover{border-color:" + PINK + ";color:" + PINK + "}",
      ".rc-hud{position:absolute;left:28px;right:28px;top:64px;display:flex;align-items:center;gap:18px;pointer-events:none}",
      ".rc-tag{font-size:12px;letter-spacing:.22em;color:" + PINK + ";opacity:.92}",
      ".rc-wave{font-size:17px;font-weight:650;letter-spacing:.06em;margin-top:2px}",
      ".rc-kp{flex:1;text-align:center;font-size:12px;letter-spacing:.1em;color:rgba(233,237,242,.62)}",
      ".rc-armor{display:flex;align-items:center;gap:8px;font-size:13px;letter-spacing:.08em}",
      ".rc-armor b{color:" + GR + ";font-variant-numeric:tabular-nums;min-width:22px;text-align:right}",
      ".rc-nitro{display:flex;align-items:center;gap:8px;font-size:12px;letter-spacing:.08em;color:" + CYAN + ";cursor:pointer}",
      ".rc-nitro .bar{width:120px;height:6px;background:rgba(16,12,26,.72);border:1px solid rgba(111,214,255,.3);overflow:hidden}",
      ".rc-nitro .bar i{display:block;height:100%;background:linear-gradient(90deg," + CYAN + ",#b7f0ff);width:0;transition:width .2s}",
      ".rc-nitro.ready{animation:rcPulse 1s infinite}",
      "@keyframes rcPulse{0%,100%{filter:none}50%{filter:drop-shadow(0 0 8px rgba(111,214,255,.85))}}",
      ".rc-gear{position:absolute;right:28px;top:106px;display:flex;flex-direction:column;gap:5px;align-items:flex-end;pointer-events:none}",
      ".rc-gear span{font-size:11px;letter-spacing:.06em;color:rgba(233,237,242,.55)}",
      ".rc-gear span b{color:" + GOLD + ";font-weight:600}",
      ".rc-spd{position:absolute;right:28px;top:108px;text-align:right;pointer-events:none;display:none}",
      ".rc-panel{position:absolute;left:50%;bottom:26px;transform:translateX(-50%);width:min(1000px,90%);pointer-events:auto}",
      ".rc-panel::before{content:\"\";position:absolute;inset:0;background:rgba(10,7,20,.82);border:1px solid rgba(255,120,170,.24);backdrop-filter:blur(8px)}",
      ".rc-eq{position:relative;text-align:center;font-family:" + FMONO + ";font-size:30px;font-weight:700;letter-spacing:.03em;padding:16px 22px 4px;color:" + GOLD + "}",
      ".rc-q{position:relative;text-align:center;font-size:16px;line-height:1.5;padding:4px 22px 12px;color:rgba(233,237,242,.92)}",
      ".rc-q .kp{display:block;margin-top:4px;font-size:12px;color:" + TECH + ";letter-spacing:.04em}",
      ".rc-choices{position:relative;display:grid;grid-template-columns:1fr 1fr;gap:10px;padding:0 22px 18px}",
      ".rc-opt{position:relative;height:56px;border:1px solid rgba(255,150,190,.30);background:rgba(18,12,30,.66);color:" + SILVER + ";font-family:" + FMONO + ";font-size:17px;font-weight:600;letter-spacing:.02em;cursor:pointer;transition:.15s;overflow:hidden}",
      ".rc-opt:hover{border-color:" + GOLD + ";color:" + GOLD + ";background:rgba(26,18,40,.85)}",
      ".rc-opt .k{position:absolute;left:12px;top:50%;transform:translateY(-50%);font-size:11px;color:" + PINK + ";letter-spacing:.08em;font-family:" + FZH + "}",
      ".rc-opt.scan{border-color:" + GR + ";box-shadow:0 0 0 1px rgba(132,255,188,.5),0 0 18px rgba(132,255,188,.25)}",
      ".rc-opt.wrong{animation:rcShake .35s;border-color:" + RED + ";background:rgba(70,16,24,.55)}",
      ".rc-opt.right{animation:rcHit .4s;border-color:" + GR + ";background:rgba(10,50,32,.62);color:" + GR + "}",
      "@keyframes rcShake{0%,100%{transform:translateX(0)}25%{transform:translateX(-8px)}75%{transform:translateX(8px)}}",
      "@keyframes rcHit{0%{transform:scale(1)}40%{transform:scale(1.05)}100%{transform:scale(1)}}",
      ".rc-why{position:relative;display:none;padding:0 22px 14px;font-size:13px;line-height:1.5;color:rgba(132,255,188,.85)}",
      ".rc-why.on{display:block}",
      ".rc-reshuffle{position:relative;display:none;text-align:center;padding:0 22px 14px}",
      ".rc-reshuffle.on{display:block}",
      ".rc-reshuffle button{height:34px;padding:0 18px;border:1px solid rgba(111,214,255,.4);background:rgba(10,20,30,.5);color:" + CYAN + ";font-size:12px;letter-spacing:.1em;cursor:pointer;transition:.15s}",
      ".rc-reshuffle button:hover{border-color:" + CYAN + ";background:rgba(111,214,255,.08)}",
      ".rc-toast{position:absolute;left:50%;top:124px;transform:translateX(-50%);font-size:14px;letter-spacing:.06em;color:" + WARN + ";opacity:0;transition:opacity .2s;pointer-events:none;text-shadow:0 0 12px rgba(0,0,0,.8)}",
      ".rc-toast.on{opacity:1}",
      ".rc-brief{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;opacity:0;visibility:hidden;transition:.28s;pointer-events:none}",
      ".rc-brief.on{opacity:1;visibility:visible;pointer-events:auto}",
      ".rc-brief .box{position:relative;width:min(680px,80%);padding:32px 38px;background:rgba(10,6,20,.9);border:1px solid rgba(255,150,190,.32);text-align:center}",
      ".rc-brief .box::before,.rc-brief .box::after{content:\"\";position:absolute;width:18px;height:18px;border:1px solid " + PINK + "}",
      ".rc-brief .box::before{left:-1px;top:-1px;border-right:0;border-bottom:0}",
      ".rc-brief .box::after{right:-1px;bottom:-1px;border-left:0;border-top:0}",
      ".rc-brief .k{font-size:12px;letter-spacing:.28em;color:" + PINK + "}",
      ".rc-brief h2{font-size:26px;font-weight:700;letter-spacing:.04em;margin:12px 0 8px;color:" + GOLD + "}",
      ".rc-brief p{font-size:14.5px;line-height:1.75;color:rgba(233,237,242,.82);margin:0 0 20px}",
      ".rc-brief .kp{font-size:12px;color:" + TECH + ";letter-spacing:.08em;margin-bottom:20px}",
      ".rc-brief .go{height:46px;padding:0 34px;border:1px solid " + GOLD + ";background:rgba(217,181,120,.08);color:" + GOLD + ";font-size:14px;letter-spacing:.2em;cursor:pointer;transition:.15s}",
      ".rc-brief .go:hover{background:rgba(217,181,120,.18)}",
      ".rc-result{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;opacity:0;visibility:hidden;transition:.28s;pointer-events:none}",
      ".rc-result.on{opacity:1;visibility:visible;pointer-events:auto}",
      ".rc-result .box{position:relative;width:min(560px,82%);padding:36px 40px;background:rgba(10,6,20,.92);border:1px solid rgba(255,150,190,.3);text-align:center}",
      ".rc-result .k{font-size:12px;letter-spacing:.28em;color:" + PINK + "}",
      ".rc-result h2{font-size:24px;font-weight:700;letter-spacing:.04em;margin:12px 0 6px}",
      ".rc-result h2.win{color:" + GR + "}.rc-result h2.lose{color:" + RED + "}",
      ".rc-result .sub{font-size:13.5px;line-height:1.7;color:rgba(233,237,242,.78);margin:0 0 18px}",
      ".rc-result .stats{display:flex;justify-content:center;gap:26px;margin-bottom:22px}",
      ".rc-result .stats div{text-align:center}",
      ".rc-result .stats b{display:block;font-size:26px;font-variant-numeric:tabular-nums;color:" + GOLD + "}",
      ".rc-result .stats span{font-size:11px;letter-spacing:.14em;color:rgba(233,237,242,.6)}",
      ".rc-result .btns{display:flex;gap:12px;justify-content:center}",
      ".rc-result .btn{height:42px;padding:0 26px;border:1px solid rgba(255,150,190,.4);background:rgba(18,12,30,.7);color:" + SILVER + ";font-size:13px;letter-spacing:.14em;cursor:pointer;transition:.15s}",
      ".rc-result .btn:hover{border-color:" + GOLD + ";color:" + GOLD + "}",
      ".rc-result .btn.primary{border-color:" + GOLD + ";background:rgba(217,181,120,.1);color:" + GOLD + "}",
      ".rc-rotate{position:absolute;inset:0;z-index:60;display:none;align-items:center;justify-content:center;background:rgba(4,2,12,.96);pointer-events:auto;text-align:center}",
      ".rc-rotate.on{display:flex}",
      ".rc-rotate .ic{font-size:54px;margin-bottom:16px}",
      ".rc-rotate p{font-size:15px;letter-spacing:.14em;line-height:2;color:rgba(233,237,242,.88)}"
    ].join('\n');
    document.head.appendChild(style);

    var sec = document.createElement('section');
    sec.className = 'v-view v-racer';
    sec.dataset.view = 'racer';
    sec.id = 'racerView';
    sec.innerHTML =
      '<canvas id="rcCv"></canvas>' +
      '<div class="rc-stage" id="rcStage">' +
        '<div class="rc-dim" id="rcDim"></div>' +
        '<div class="rc-btnrow">' +
          '<button class="rc-btn" id="rcPause" type="button">暂停</button>' +
          '<button class="rc-btn" id="rcExit" type="button">‹ 返回</button>' +
        '</div>' +
        '<div class="rc-hud">' +
          '<div><div class="rc-tag">RACER // 极限赛道 · 解方程追击战</div><div class="rc-wave" id="rcWave">赛段 1 / 8</div></div>' +
          '<div class="rc-kp" id="rcKp"></div>' +
          '<div class="rc-armor">车体装甲 <b id="rcShield">3</b></div>' +
          '<div class="rc-nitro" id="rcNitro"><span>氮气直冲</span><span class="bar"><i id="rcNitroBar"></i></span></div>' +
        '</div>' +
        '<div class="rc-gear" id="rcGear"></div>' +
        '<div class="rc-panel" id="rcPanel">' +
          '<div class="rc-eq" id="rcEq"></div>' +
          '<div class="rc-q" id="rcQ"></div>' +
          '<div class="rc-why" id="rcWhy"></div>' +
          '<div class="rc-choices" id="rcChoices"></div>' +
          '<div class="rc-reshuffle" id="rcReshuffle"><button type="button">↻ 重选走线 · 剩余 <b id="rcReCount">0</b> 次</button></div>' +
        '</div>' +
        '<div class="rc-toast" id="rcToast"></div>' +
        '<div class="rc-rotate" id="rcRotate"><div><div class="ic">🔄</div><p>请将设备横屏<br>体验极限赛道追击战</p></div></div>' +
        '<div class="rc-brief" id="rcBrief"><div class="box">' +
          '<div class="k" id="rcbK"></div><h2 id="rcbName"></h2>' +
          '<p id="rcbBrief"></p><div class="kp" id="rcbKp"></div>' +
          '<button class="go" id="rcGo" type="button">上赛道 →</button>' +
        '</div></div>' +
        '<div class="rc-result" id="rcResult"><div class="box">' +
          '<div class="k">RACE REPORT</div><h2 id="rcrTitle"></h2>' +
          '<p class="sub" id="rcrSub"></p><div class="stats">' +
            '<div><b id="rcrHit">0</b><span>超车</span></div>' +
            '<div><b id="rcrMiss">0</b><span>被超</span></div>' +
            '<div><b id="rcrWave">0</b><span>赛段</span></div>' +
          '</div><div class="btns">' +
            '<button class="btn" id="rcrHall" type="button">返回大厅</button>' +
            '<button class="btn primary" id="rcrRetry" type="button">再来一次</button>' +
          '</div>' +
        '</div></div>' +
      '</div>';
    document.body.appendChild(sec);
    view = sec;
  }

  function grab() {
    cv = document.getElementById('rcCv'); ctx = cv.getContext('2d');
    stageEl = document.getElementById('rcStage');
    elBrief = document.getElementById('rcBrief'); elResult = document.getElementById('rcResult');
    elChoices = document.getElementById('rcChoices'); elWhy = document.getElementById('rcWhy');
  }

  /* ---------------- 状态 ---------------- */
  var S = null;
  var sparks = [], booms = [], floats = [];
  var SLOT_DX = 330, RIVAL_Y = 440, CAR_Y = 650;

  function clamp(v, a, b) { return v < a ? a : (v > b ? b : v); }
  function rnd(a, b) { return a + Math.random() * (b - a); }

  function newGame() {
    S = {
      phase: 'brief', paused: false,
      wave: 0, enemy: 0,
      gear: loadGear(),
      shield: 0, ult: 0, hit: 0, miss: 0,
      enemyProg: 0, enemySpeedBase: 0.06,
      reshuffleLeft: 0,
      fireT: 0, hitFx: 0, wrongFx: 0, shake: 0, flash: 0,
      pass: 0,           // 超车动画进度
      speed: 210,
      ended: false, win: false
    };
    S.shield = S.gear.shield;
    S.reshuffleLeft = S.gear.reshuffle;
    sparks = []; booms = []; floats = [];
  }

  function curWave() { return WAVES[S.wave]; }
  function curEnemy() { return WAVES[S.wave].enemies[S.enemy]; }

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
  function noiseBurst(dur, vol, f1, f2) {
    var c = audio(); if (!c || !SND_ON) return;
    try {
      var t = c.currentTime;
      var len = Math.floor(c.sampleRate * dur);
      var buf = c.createBuffer(1, len, c.sampleRate);
      var d = buf.getChannelData(0);
      for (var i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
      var src = c.createBufferSource(); src.buffer = buf;
      var f = c.createBiquadFilter(); f.type = 'lowpass';
      f.frequency.setValueAtTime(f1, t); f.frequency.exponentialRampToValueAtTime(Math.max(40, f2), t + dur);
      var g = c.createGain(); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      src.connect(f); f.connect(g); g.connect(c.destination); src.start(t); src.stop(t + dur + 0.05);
    } catch (e) {}
  }
  function sfx(name) {
    try {
      if (name === 'hit') { tone(520, 1040, 0.22, 'sawtooth', 0.09); noiseBurst(0.22, 0.1, 2600, 300); }
      else if (name === 'wrong') { tone(200, 90, 0.26, 'square', 0.08); noiseBurst(0.18, 0.12, 900, 120); }
      else if (name === 'win') { tone(523, 523, 0.12, 'sine', 0.14); tone(784, 1046, 0.3, 'sine', 0.13, 0.09); }
      else if (name === 'wave') { tone(660, 990, 0.14, 'sine', 0.14); tone(990, 1320, 0.2, 'sine', 0.1, 0.08); }
      else if (name === 'nitro') { tone(220, 1200, 0.5, 'sawtooth', 0.12); noiseBurst(0.6, 0.18, 1400, 250); }
    } catch (e) {}
  }

  /* ---------------- 渲染 ---------------- */
  function resize() {
    if (!view) return;
    var vw = view.clientWidth || window.innerWidth, vh = view.clientHeight || window.innerHeight;
    dpr = Math.min(2, window.devicePixelRatio || 1);
    cv.width = Math.round(vw * dpr); cv.height = Math.round(vh * dpr);
    sc = Math.min(vw / W, vh / H);
    ox = (vw - W * sc) / 2; oy = (vh - H * sc) / 2;
    stageEl.style.transform = 'translate(' + ox + 'px,' + oy + 'px) scale(' + sc + ')';
    ctx.setTransform(dpr * sc, 0, 0, dpr * sc, ox * dpr, oy * dpr);
    var rot = document.getElementById('rcRotate');
    if (rot) rot.classList.toggle('on', vh > vw * 1.08);
  }

  var HORIZON = 330;

  function drawBg(t) {
    // 夜空
    var sky = ctx.createLinearGradient(0, 0, 0, HORIZON + 20);
    sky.addColorStop(0, '#04020c');
    sky.addColorStop(0.45, '#150a2c');
    sky.addColorStop(0.8, '#3b1452');
    sky.addColorStop(1, '#7a2460');
    ctx.fillStyle = sky; ctx.fillRect(0, 0, W, HORIZON + 20);

    // 星
    for (var i = 0; i < 70; i++) {
      var sx = (i * 197.3 + 30) % W, sy = (i * 53.7 + 12) % 290;
      var tw = 0.25 + 0.4 * Math.abs(Math.sin(t / 1500 + i * 0.6));
      ctx.fillStyle = 'rgba(220,215,255,' + tw.toFixed(3) + ')';
      ctx.fillRect(sx, sy, i % 6 === 0 ? 2.4 : 1.6, i % 6 === 0 ? 2.4 : 1.6);
    }

    // 落日（合成波条纹）
    var sunX = 720, sunY = 296, sunR = 138;
    var sg = ctx.createLinearGradient(0, sunY - sunR, 0, sunY + sunR);
    sg.addColorStop(0, '#ffe08a'); sg.addColorStop(0.45, '#ff7e6e'); sg.addColorStop(1, '#c026a8');
    ctx.save();
    ctx.beginPath(); ctx.arc(sunX, sunY, sunR, 0, 6.283); ctx.clip();
    ctx.fillStyle = sg; ctx.fillRect(sunX - sunR, sunY - sunR, sunR * 2, sunR * 2);
    // 下半部的横向切条
    ctx.fillStyle = '#2a0f42';
    for (var b = 0; b < 7; b++) {
      var by = sunY + 8 + b * 19;
      var bh = 3 + b * 1.4;
      ctx.fillRect(sunX - sunR, by, sunR * 2, bh);
    }
    ctx.restore();
    // 落日光晕
    var halo = ctx.createRadialGradient(sunX, sunY, sunR * 0.8, sunX, sunY, sunR * 1.8);
    halo.addColorStop(0, 'rgba(255,110,140,0.26)'); halo.addColorStop(1, 'rgba(255,110,140,0)');
    ctx.fillStyle = halo; ctx.beginPath(); ctx.arc(sunX, sunY, sunR * 1.8, 0, 6.283); ctx.fill();

    // 远山（两层）
    ctx.fillStyle = '#241040';
    ctx.beginPath(); ctx.moveTo(0, HORIZON + 4);
    for (var x = 0; x <= W; x += 26) {
      var h1 = 34 + 46 * Math.abs(Math.sin(x * 0.0075 + 0.6)) + 18 * Math.abs(Math.sin(x * 0.021));
      ctx.lineTo(x, HORIZON + 4 - h1);
    }
    ctx.lineTo(W, HORIZON + 4); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#120a24';
    ctx.beginPath(); ctx.moveTo(0, HORIZON + 4);
    for (var x2 = 0; x2 <= W; x2 += 22) {
      var h2 = 14 + 26 * Math.abs(Math.sin(x2 * 0.012 + 2.1)) + 10 * Math.abs(Math.sin(x2 * 0.041));
      ctx.lineTo(x2, HORIZON + 4 - h2);
    }
    ctx.lineTo(W, HORIZON + 4); ctx.closePath(); ctx.fill();

    // 地面底色
    var gr = ctx.createLinearGradient(0, HORIZON, 0, H);
    gr.addColorStop(0, '#17091f'); gr.addColorStop(0.5, '#0c0616'); gr.addColorStop(1, '#06030c');
    ctx.fillStyle = gr; ctx.fillRect(0, HORIZON, W, H - HORIZON);

    // 公路（透视梯形）
    var topHalf = 48, botL = -110, botR = 1550;
    ctx.fillStyle = '#0b0a14';
    ctx.beginPath(); ctx.moveTo(720 - topHalf, HORIZON); ctx.lineTo(720 + topHalf, HORIZON);
    ctx.lineTo(botR, H); ctx.lineTo(botL, H); ctx.closePath(); ctx.fill();
    // 路面高光
    var rg = ctx.createLinearGradient(0, HORIZON, 0, H);
    rg.addColorStop(0, 'rgba(255,120,170,0.16)'); rg.addColorStop(0.4, 'rgba(120,80,200,0.05)'); rg.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = rg;
    ctx.beginPath(); ctx.moveTo(720 - topHalf, HORIZON); ctx.lineTo(720 + topHalf, HORIZON);
    ctx.lineTo(botR, H); ctx.lineTo(botL, H); ctx.closePath(); ctx.fill();

    // 车道虚线：位置由透视 s 决定
    var ph = (t / 1000 * 0.55) % 1;
    for (var lane = 0; lane < 2; lane++) {
      var xb = lane === 0 ? 450 : 990;
      for (var k = 0; k < 22; k++) {
        var s0 = ((k / 22) + ph) % 1;
        var s1 = Math.min(1, s0 + 0.034);
        var y0 = HORIZON + (H - HORIZON) * s0 * s0;
        var y1 = HORIZON + (H - HORIZON) * s1 * s1;
        var xa = 720 + (xb - 720) * s0, xz = 720 + (xb - 720) * s1;
        ctx.strokeStyle = 'rgba(215,225,255,' + (0.18 + 0.42 * s0).toFixed(3) + ')';
        ctx.lineWidth = 1.5 + 4.5 * s0;
        ctx.beginPath(); ctx.moveTo(xa, y0); ctx.lineTo(xz, y1); ctx.stroke();
      }
    }

    // 路沿霓虹
    ctx.save();
    ctx.lineCap = 'round';
    for (var side = -1; side <= 1; side += 2) {
      var xt = 720 + side * topHalf, xbm = 720 + side * 810;
      ctx.strokeStyle = side < 0 ? 'rgba(111,214,255,0.85)' : 'rgba(255,94,154,0.85)';
      ctx.shadowColor = side < 0 ? 'rgba(111,214,255,0.9)' : 'rgba(255,94,154,0.9)';
      ctx.shadowBlur = 14;
      ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(xt, HORIZON); ctx.lineTo(xbm, H); ctx.stroke();
    }
    ctx.restore();

    // 两侧速度线
    ctx.strokeStyle = 'rgba(200,220,255,0.14)';
    ctx.lineWidth = 2;
    for (var q = 0; q < 16; q++) {
      var sq = ((q * 0.137 + t / 1000 * 0.9) % 1);
      var yq = HORIZON + (H - HORIZON) * sq * sq;
      var xx = 60 + (q * 211) % 300;
      ctx.beginPath(); ctx.moveTo(xx, yq); ctx.lineTo(xx - 4, yq + 40 + 90 * sq); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(W - xx, yq); ctx.lineTo(W - xx + 4, yq + 40 + 90 * sq); ctx.stroke();
    }

    // 暗角
    var vg = ctx.createRadialGradient(W / 2, 420, 160, W / 2, 420, 860);
    vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,0.55)');
    ctx.fillStyle = vg; ctx.fillRect(0, 0, W, H);
  }

  function roundRect(c, x, y, w, h, r) {
    c.beginPath();
    c.moveTo(x + r, y);
    c.arcTo(x + w, y, x + w, y + h, r);
    c.arcTo(x + w, y + h, x, y + h, r);
    c.arcTo(x, y + h, x, y, r);
    c.arcTo(x, y, x + w, y, r);
    c.closePath();
  }

  // 车（后视）：origin 在后轮接地中心
  function drawCar(x, y, s, pal, nitro, t) {
    ctx.save();
    ctx.translate(x, y); ctx.scale(s, s);
    // 地面阴影
    ctx.fillStyle = 'rgba(0,0,0,0.6)';
    ctx.beginPath(); ctx.ellipse(0, 4, 96, 13, 0, 0, 6.283); ctx.fill();
    // 氮气尾焰
    if (nitro) {
      var fl = 34 + 16 * Math.sin(t / 55) + 8 * Math.sin(t / 31);
      for (var s2 = -1; s2 <= 1; s2 += 2) {
        var fx = s2 * 24;
        var fg = ctx.createLinearGradient(0, -4, 0, fl + 20);
        fg.addColorStop(0, 'rgba(220,250,255,0.95)');
        fg.addColorStop(0.35, 'rgba(110,214,255,0.85)');
        fg.addColorStop(1, 'rgba(60,90,255,0)');
        ctx.fillStyle = fg;
        ctx.beginPath();
        ctx.moveTo(fx - 11, -6); ctx.lineTo(fx + 11, -6);
        ctx.quadraticCurveTo(fx + 6, fl * 0.6, fx, fl);
        ctx.quadraticCurveTo(fx - 6, fl * 0.6, fx - 11, -6);
        ctx.closePath(); ctx.fill();
      }
    }
    // 后轮
    for (var w = -1; w <= 1; w += 2) {
      ctx.fillStyle = '#07070d';
      roundRect(ctx, w * 66 - 17, -46, 34, 52, 8); ctx.fill();
      ctx.strokeStyle = pal.rim; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(w * 66, -20, 10, 0, 6.283); ctx.stroke();
    }
    // 尾部扩散器
    ctx.fillStyle = '#0b0b13';
    roundRect(ctx, -62, -18, 124, 22, 4); ctx.fill();
    ctx.strokeStyle = 'rgba(160,180,220,0.25)'; ctx.lineWidth = 1;
    for (var dv = -36; dv <= 36; dv += 12) { ctx.beginPath(); ctx.moveTo(dv, -16); ctx.lineTo(dv, 2); ctx.stroke(); }
    // 车身主体
    var bg = ctx.createLinearGradient(0, -102, 0, -8);
    bg.addColorStop(0, pal.top); bg.addColorStop(0.55, pal.mid); bg.addColorStop(1, pal.low);
    ctx.fillStyle = bg;
    ctx.beginPath();
    ctx.moveTo(-60, -78); ctx.lineTo(-46, -100); ctx.lineTo(46, -100); ctx.lineTo(60, -78);
    ctx.lineTo(72, -36); ctx.lineTo(62, -10); ctx.lineTo(-62, -10); ctx.lineTo(-72, -36);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = pal.line; ctx.lineWidth = 1.6; ctx.stroke();
    // 后窗
    ctx.fillStyle = 'rgba(10,14,26,0.85)';
    ctx.beginPath(); ctx.moveTo(-30, -98); ctx.lineTo(30, -98); ctx.lineTo(38, -74); ctx.lineTo(-38, -74); ctx.closePath(); ctx.fill();
    // 尾翼
    ctx.fillStyle = pal.wing;
    roundRect(ctx, -88, -112, 176, 10, 3); ctx.fill();
    for (var s3 = -1; s3 <= 1; s3 += 2) { roundRect(ctx, s3 * 86 - 4, -112, 8, 30, 2); ctx.fill(); }
    ctx.strokeStyle = pal.line; ctx.lineWidth = 1.2; ctx.strokeRect(-88, -112, 176, 10);
    // 尾灯
    ctx.save();
    ctx.shadowColor = pal.tailGlow; ctx.shadowBlur = 16;
    ctx.fillStyle = pal.tail;
    roundRect(ctx, -54, -62, 34, 7, 3); ctx.fill();
    roundRect(ctx, 20, -62, 34, 7, 3); ctx.fill();
    ctx.restore();
    // 中央灯条
    ctx.fillStyle = pal.stripe;
    roundRect(ctx, -3, -64, 6, 30, 2); ctx.fill();
    ctx.restore();
  }

  var PAL_PLAYER = { top: '#4a5f8f', mid: '#22304f', low: '#0e1526', line: 'rgba(140,220,255,0.85)', wing: '#16213a', rim: 'rgba(111,214,255,0.75)', tail: '#a8f0ff', tailGlow: 'rgba(111,214,255,0.95)', stripe: 'rgba(246,213,150,0.9)' };
  var PAL_RIVAL = { top: '#8a5a1c', mid: '#4a2a10', low: '#1c0f06', line: 'rgba(255,180,110,0.9)', wing: '#2a1608', rim: 'rgba(255,170,90,0.75)', tail: '#ff5c6e', tailGlow: 'rgba(255,80,100,0.95)', stripe: 'rgba(255,200,120,0.9)' };
  var PAL_BOSS = { top: '#7a1f3c', mid: '#3d0f22', low: '#17060e', line: 'rgba(255,120,170,0.95)', wing: '#28081a', rim: 'rgba(255,110,160,0.75)', tail: '#ff8ea2', tailGlow: 'rgba(255,80,140,0.95)', stripe: 'rgba(255,225,180,0.9)' };

  function drawRivals(t) {
    var wv = WAVES[S.wave];
    var laneX = [-128, 112, -46];
    // 后方（更远的）对手：赛道前方的小尾灯
    for (var i = S.enemy + 1; i < 3; i++) {
      var fx = 720 + laneX[i] * 0.5, fy = 362 - (i - S.enemy - 1) * 16;
      ctx.save(); ctx.globalAlpha = 0.45;
      drawCar(fx, fy, 0.30 - (i - S.enemy - 1) * 0.04, wv.boss ? PAL_BOSS : PAL_RIVAL, false, t);
      ctx.restore();
    }
    // 当前对手
    var e = curEnemy();
    var rx = 720 + laneX[S.enemy % 3];
    var ry = RIVAL_Y - S.enemyProg * 70 + Math.sin(t / 600) * 3;
    var rs = 0.74;
    var alpha = 1;
    if (S.pass > 0) { ry += S.pass * 300; rs += S.pass * 0.55; alpha = 1 - S.pass * 0.75; }
    ctx.save();
    ctx.globalAlpha = alpha;
    drawCar(rx, ry, rs, wv.boss ? PAL_BOSS : PAL_RIVAL, S.pass > 0, t);
    ctx.restore();

    // 对手方程全息牌（在车上方）
    var plateW = 210, plateH = 44, py = ry - 128 * rs - 30;
    ctx.save();
    ctx.fillStyle = 'rgba(8,5,16,0.86)';
    roundRect(ctx, rx - plateW / 2, py - plateH / 2, plateW, plateH, 4); ctx.fill();
    ctx.strokeStyle = wv.boss ? 'rgba(255,120,170,0.9)' : 'rgba(246,213,150,0.8)';
    ctx.lineWidth = 1.4; ctx.stroke();
    ctx.fillStyle = wv.boss ? 'rgba(255,140,180,0.95)' : 'rgba(246,213,150,0.95)';
    ctx.fillRect(rx - plateW / 2, py - plateH / 2, 7, 2); ctx.fillRect(rx - plateW / 2, py - plateH / 2, 2, 7);
    ctx.fillRect(rx + plateW / 2 - 7, py - plateH / 2, 7, 2); ctx.fillRect(rx + plateW / 2 - 2, py - plateH / 2, 2, 7);
    ctx.fillRect(rx - plateW / 2, py + plateH / 2 - 2, 7, 2); ctx.fillRect(rx - plateW / 2, py + plateH / 2 - 7, 2, 7);
    ctx.fillRect(rx + plateW / 2 - 7, py + plateH / 2 - 2, 7, 2); ctx.fillRect(rx + plateW / 2 - 2, py + plateH / 2 - 7, 2, 7);
    ctx.font = '700 21px ' + FMONO;
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillStyle = GOLD;
    ctx.fillText(e.eq, rx, py + 1);
    // 锁定倒三角
    ctx.fillStyle = wv.boss ? 'rgba(255,120,170,0.9)' : 'rgba(246,213,150,0.85)';
    ctx.beginPath(); ctx.moveTo(rx - 7, py + plateH / 2 + 4); ctx.lineTo(rx + 7, py + plateH / 2 + 4); ctx.lineTo(rx, py + plateH / 2 + 14); ctx.closePath(); ctx.fill();
    ctx.restore();
  }

  function drawPlayerCar(t) {
    var bob = Math.sin(t / 90) * 1.6;
    ctx.save();
    if (S.shake > 0) ctx.translate(rnd(-S.shake, S.shake), rnd(-S.shake, S.shake));
    // 尾灯地面反光
    var gl = ctx.createRadialGradient(720, CAR_Y + 8, 10, 720, CAR_Y + 8, 260);
    gl.addColorStop(0, 'rgba(111,214,255,0.20)'); gl.addColorStop(1, 'rgba(111,214,255,0)');
    ctx.fillStyle = gl; ctx.beginPath(); ctx.ellipse(720, CAR_Y + 8, 260, 44, 0, 0, 6.283); ctx.fill();
    drawCar(720, CAR_Y + bob, 1.0, PAL_PLAYER, true, t);
    ctx.restore();
  }

  function drawFx() {
    for (var i = 0; i < sparks.length; i++) {
      var p = sparks[i];
      ctx.save(); ctx.globalAlpha = clamp(p.t, 0, 1);
      ctx.fillStyle = p.c; ctx.fillRect(p.x - p.s / 2, p.y - p.s / 2, p.s, p.s);
      ctx.restore();
    }
    for (var j = 0; j < booms.length; j++) {
      var b = booms[j]; var k = clamp(b.t / b.dur, 0, 1);
      var r = 12 + k * 78;
      ctx.save();
      ctx.globalAlpha = (1 - k) * 0.9;
      ctx.strokeStyle = '#ffd98a'; ctx.lineWidth = 4 * (1 - k) + 1;
      ctx.beginPath(); ctx.arc(b.x, b.y, r, 0, 6.283); ctx.stroke();
      ctx.globalAlpha = (1 - k) * 0.5;
      var g = ctx.createRadialGradient(b.x, b.y, 1, b.x, b.y, r * 0.8);
      g.addColorStop(0, 'rgba(255,250,225,0.95)'); g.addColorStop(0.5, 'rgba(255,190,110,0.5)'); g.addColorStop(1, 'rgba(255,150,80,0)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(b.x, b.y, r * 0.8, 0, 6.283); ctx.fill();
      ctx.restore();
    }
    for (var f = 0; f < floats.length; f++) {
      var fl = floats[f];
      ctx.save(); ctx.globalAlpha = clamp(fl.t, 0, 1);
      ctx.font = '700 ' + fl.size + 'px ' + FZH; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillStyle = fl.c; ctx.shadowColor = 'rgba(0,0,0,0.8)'; ctx.shadowBlur = 8;
      ctx.fillText(fl.txt, fl.x, fl.y);
      ctx.restore();
    }
  }

  function drawFlash() {
    if (S.flash > 0) { ctx.fillStyle = 'rgba(255,90,110,' + clamp(S.flash, 0, 0.4) + ')'; ctx.fillRect(0, 0, W, H); }
    if (S.hitFx > 0) { ctx.fillStyle = 'rgba(140,240,255,' + clamp(S.hitFx, 0, 0.22) + ')'; ctx.fillRect(0, 0, W, H); }
  }

  function draw() {
    if (!ctx || !S) return;
    var t = Date.now();
    drawBg(t);
    drawRivals(t);
    drawPlayerCar(t);
    drawFx();
    drawFlash();
  }

  /* ---------------- UI 更新 ---------------- */
  function syncHud() {
    if (!S) return;
    document.getElementById('rcWave').textContent = '赛段 ' + (S.wave + 1) + ' / ' + WAVES.length;
    document.getElementById('rcKp').textContent = curWave().kp;
    document.getElementById('rcShield').textContent = S.shield;
    var nEl = document.getElementById('rcNitro');
    document.getElementById('rcNitroBar').style.width = (clamp(S.ult / S.gear.ultMax, 0, 1) * 100) + '%';
    nEl.classList.toggle('ready', S.ult >= S.gear.ultMax);
    var g = document.getElementById('rcGear');
    if (g) {
      var html = S.gear.equipped.map(function (n) { return '<span><b>' + n + '</b></span>'; }).join('');
      g.innerHTML = '<span style="letter-spacing:.14em;opacity:.7">已装载数学工具</span>' + html;
    }
  }

  function renderChoices(scanIdx) {
    var e = curEnemy();
    if (!e) return;
    document.getElementById('rcEq').textContent = e.eq || '';
    document.getElementById('rcQ').innerHTML = e.q + '<span class="kp">' + (e.kp || '') + '</span>';
    elWhy.classList.remove('on'); elWhy.textContent = '';
    var re = document.getElementById('rcReshuffle');
    if (re) {
      var hasRe = S.reshuffleLeft > 0;
      re.classList.toggle('on', hasRe);
      if (hasRe) document.getElementById('rcReCount').textContent = S.reshuffleLeft;
    }
    elChoices.innerHTML = '';
    e.opts.forEach(function (o, i) {
      var b = document.createElement('button');
      b.className = 'rc-opt' + (scanIdx === i ? ' scan' : '');
      b.type = 'button';
      b.innerHTML = '<span class="k">' + String.fromCharCode(65 + i) + '</span><span>' + o + '</span>';
      b.addEventListener('click', function () { answer(i); });
      elChoices.appendChild(b);
    });
  }

  function showToast(msg) {
    var el = document.getElementById('rcToast');
    el.textContent = msg; el.classList.add('on');
    clearTimeout(msgTimer);
    msgTimer = setTimeout(function () { el.classList.remove('on'); }, 1500);
  }

  function showBrief() {
    var w = curWave();
    document.getElementById('rcbK').textContent = w.tag + ' · ' + w.kp;
    document.getElementById('rcbName').textContent = w.name;
    document.getElementById('rcbBrief').textContent = w.brief;
    document.getElementById('rcbKp').textContent = w.kp;
    elBrief.classList.add('on');
    document.getElementById('rcDim').classList.add('on');
    S.phase = 'brief';
  }

  /* ---------------- 战斗逻辑 ---------------- */
  function burst(x, y, color) {
    for (var i = 0; i < 26; i++) {
      var a = Math.random() * 6.283, sp = rnd(2, 7);
      sparks.push({ x: x, y: y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 2, t: rnd(0.4, 0.9), s: rnd(2, 5), c: color });
    }
  }

  function answer(i) {
    if (!S || S.phase !== 'fight' || S.paused || S.ended) return;
    if (S.fireT > 0.1 || S.pass > 0) return;
    var e = curEnemy();
    var correct = (i === e.ans);
    var buttons = elChoices.querySelectorAll('.rc-opt');
    if (correct) {
      sfx('hit');
      S.hit++; S.fireT = 0.3; S.hitFx = 0.28; S.pass = 0.001;
      S.ult = clamp(S.ult + S.gear.ultGain, 0, S.gear.ultMax);
      S.speed = Math.min(348, S.speed + 9);
      buttons[i].classList.add('right');
      var rx = 720 + [-128, 112, -46][S.enemy % 3], ry = RIVAL_Y + 6;
      booms.push({ x: rx, y: ry, t: 0, dur: 0.5 });
      burst(rx, ry, GR); burst(rx, ry, GOLD);
      floats.push({ txt: '超车！', x: rx, y: ry - 150, t: 1.0, size: 26, c: '#f6d596' });
      document.getElementById('rcWhy').textContent = '✓ ' + e.why;
      document.getElementById('rcWhy').classList.add('on');
      setTimeout(function () { nextEnemy(); }, 680);
    } else {
      sfx('wrong');
      S.miss++; S.shield--; S.wrongFx = 0.4; S.shake = 7; S.flash = 0.4;
      S.enemyProg = clamp(S.enemyProg + 0.42, 0, 1);
      S.speed = Math.max(120, S.speed - 30);
      buttons[i].classList.add('wrong');
      floats.push({ txt: '被超 · 装甲 −1', x: 720, y: CAR_Y - 148, t: 1.2, size: 24, c: '#ff8f78' });
      showToast(e.kp || '走线失误 · 装甲 −1');
      if (S.gear.scan) { for (var k = 0; k < buttons.length; k++) if (k === e.ans) buttons[k].classList.add('scan'); }
      if (S.shield <= 0) { finish(false); return; }
      if (S.enemyProg >= 1) {
        showToast('对手甩开了你');
        setTimeout(function () { nextEnemy(); }, 700);
      }
    }
    syncHud();
  }

  function nextEnemy() {
    S.enemyProg = 0; S.pass = 0;
    S.enemy++;
    if (S.enemy >= 3) { nextWave(); return; }
    renderChoices(S.gear.scan ? curEnemy().ans : -1);
    syncHud();
  }

  function nextWave() {
    if (S.wave + 1 >= WAVES.length) { finish(true); return; }
    S.wave++; S.enemy = 0; S.enemyProg = 0; S.pass = 0;
    sfx('wave');
    if (S.gear.airstrike) {
      showToast('歼-20 高空援护 · 直接超车 1 辆');
      S.hit++;
      burst(720, RIVAL_Y, CYAN);
      floats.push({ txt: '歼-20 援护超车', x: 720, y: RIVAL_Y - 150, t: 1.1, size: 22, c: '#6fd6ff' });
    }
    showBrief();
  }

  function finish(win) {
    S.ended = true; S.win = win; S.phase = 'result';
    if (win) sfx('win'); else sfx('wrong');
    try {
      var k = 'fw_racer_v1';
      var save = JSON.parse(localStorage.getItem(k) || '{}');
      if (win) save.cleared = true;
      save.hit = (save.hit || 0) + S.hit;
      localStorage.setItem(k, JSON.stringify(save));
    } catch (e) {}
    var t = document.getElementById('rcrTitle');
    t.textContent = win ? '极限赛道 · 全程超车' : '装甲耗尽 · 追击失败';
    t.className = win ? 'win' : 'lose';
    document.getElementById('rcrSub').textContent = win
      ? '第五章 5.2 解一元一次方程全部 8 个赛段已跑完：合并同类项、移项、去括号、去分母、系数化为 1、多层括号、错步识别、综合与公式变形。'
      : '车体装甲归零。回装备仓库换装（头盔 / 飞行服能加装甲），再来一次。';
    document.getElementById('rcrHit').textContent = S.hit;
    document.getElementById('rcrMiss').textContent = S.miss;
    document.getElementById('rcrWave').textContent = (S.wave + 1) + '/' + WAVES.length;
    elResult.classList.add('on');
    syncHud();
  }

  function nitroBoost() {
    if (!S || S.phase !== 'fight' || S.ended || S.paused) return;
    if (S.ult < S.gear.ultMax) { showToast('氮气未满，超车可充能'); return; }
    S.ult = 0; sfx('nitro');
    S.pass = 0.001; S.hit++; S.hitFx = 0.4; S.speed = Math.min(360, S.speed + 20);
    var rx = 720 + [-128, 112, -46][S.enemy % 3];
    booms.push({ x: rx, y: RIVAL_Y + 6, t: 0, dur: 0.6 });
    burst(rx, RIVAL_Y, CYAN);
    floats.push({ txt: '氮气直冲 · 强制超车', x: rx, y: RIVAL_Y - 160, t: 1.2, size: 24, c: '#8cf0ff' });
    document.getElementById('rcWhy').textContent = '⚡ 氮气直冲：把这一步变形直接交给氮气推进，瞬间完成超车。';
    document.getElementById('rcWhy').classList.add('on');
    syncHud();
    setTimeout(function () { nextEnemy(); }, 720);
  }

  /* ---------------- 主循环 ---------------- */
  function loop(t) {
    if (!active) return;
    if (!lastFrame) lastFrame = t;
    var dt = Math.min(0.05, (t - lastFrame) / 1000);
    lastFrame = t;

    if (S && !S.paused && S.phase === 'fight' && !S.ended) {
      if (S.pass <= 0 && S.fireT <= 0.1) S.enemyProg = clamp(S.enemyProg + S.gear.enemySpeed * dt * 0.35, 0, 1);
    }
    if (S) {
      if (S.pass > 0) S.pass = Math.min(1.2, S.pass + dt / 0.42);
      S.fireT = Math.max(0, S.fireT - dt);
      S.hitFx = Math.max(0, S.hitFx - dt);
      S.flash = Math.max(0, S.flash - dt);
      S.shake = Math.max(0, S.shake - dt * 20);
      S.wrongFx = Math.max(0, S.wrongFx - dt);
      // 速度表回落
      S.speed = Math.max(210, S.speed - dt * 8);
    }
    for (var i = sparks.length - 1; i >= 0; i--) {
      var p = sparks[i]; p.x += p.vx; p.y += p.vy; p.vy += 0.12; p.t -= 0.03;
      if (p.t <= 0) sparks.splice(i, 1);
    }
    for (var j = booms.length - 1; j >= 0; j--) { booms[j].t += dt; if (booms[j].t >= booms[j].dur) booms.splice(j, 1); }
    for (var f = floats.length - 1; f >= 0; f--) { floats[f].t -= dt * 1.05; floats[f].y -= dt * 36; if (floats[f].t <= 0) floats.splice(f, 1); }

    draw();
    rafId = requestAnimationFrame(loop);
  }

  /* ---------------- enter / leave ---------------- */
  function bind() {
    if (bound) return;
    bound = true;
    document.getElementById('rcGo').addEventListener('click', function () {
      elBrief.classList.remove('on');
      document.getElementById('rcDim').classList.remove('on');
      S.phase = 'fight';
      if (S.gear.airstrike && S.wave === 0 && S.enemy === 0) {
        showToast('歼-20 高空援护 · 直接超车 1 辆');
        S.hit++;
        burst(720, RIVAL_Y, CYAN);
        floats.push({ txt: '歼-20 援护超车', x: 720, y: RIVAL_Y - 150, t: 1.1, size: 22, c: '#6fd6ff' });
      }
      renderChoices(S.gear.scan ? curEnemy().ans : -1);
      syncHud();
    });
    document.getElementById('rcPause').addEventListener('click', function () {
      if (!S) return;
      S.paused = !S.paused;
      this.textContent = S.paused ? '继续' : '暂停';
      document.getElementById('rcDim').classList.toggle('on', S.paused);
    });
    document.getElementById('rcExit').addEventListener('click', function () {
      var nav = window.__fwShowView || window.showView;
      if (nav) nav('role');
    });
    document.getElementById('rcrHall').addEventListener('click', function () {
      var nav = window.__fwShowView || window.showView;
      if (nav) nav('hall');
    });
    document.getElementById('rcrRetry').addEventListener('click', function () { startRace(); });
    document.getElementById('rcNitro').addEventListener('click', nitroBoost);
    document.querySelector('#rcReshuffle button').addEventListener('click', function () {
      if (!S || S.phase !== 'fight' || S.ended || S.paused) return;
      if (S.reshuffleLeft <= 0) { showToast('重选次数已用完'); return; }
      S.reshuffleLeft--;
      sfx('wave');
      showToast('重选走线 · 跳过这道（不扣装甲）');
      nextEnemy();
      syncHud();
    });
    window.addEventListener('resize', onResize);
  }

  function onResize() { if (active) resize(); }

  function startRace() {
    newGame();
    elResult.classList.remove('on');
    syncHud();
    showBrief();
  }

  function enter() {
    if (!started) { bind(); started = true; }
    active = true;
    resize();
    startRace();
    if (rafId) cancelAnimationFrame(rafId);
    lastFrame = 0;
    rafId = requestAnimationFrame(loop);
  }

  function leave() {
    active = false; S = null;
    sparks = []; booms = []; floats = [];
    if (rafId) { cancelAnimationFrame(rafId); rafId = 0; }
    if (elBrief) elBrief.classList.remove('on');
    if (elResult) elResult.classList.remove('on');
  }

  inject();
  grab();

  window.FWRacer = {
    enter: enter, leave: leave, startRace: startRace,
    _state: function () {
      if (!S) return { phase: 'idle' };
      return {
        phase: S.phase, wave: S.wave + 1, enemy: S.enemy + 1, shield: S.shield,
        ult: S.ult, hit: S.hit, miss: S.miss, ended: S.ended, win: S.win,
        gear: S.gear.equipped.slice(), speed: Math.round(S.speed)
      };
    },
    _ans: function () { return WAVES[S.wave].enemies[S.enemy].ans; }
  };
})();