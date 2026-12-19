/* ============================================================
   第五章 · 一元一次方程 —— 工程师 · 轨道炮配平战（5.1 等式性质）
   战斗范式总纲落地第一炮：
     「角色决定战斗范式，装备决定数学工具，战斗是方程变形的具象化」
   - 角色：工程师（机甲 + 双轨道炮）
   - 装备：8 件装备的 stat 真实进入战斗数值
   - 战斗：每一步「等式变形」都是一次双炮操作——
       等式性质1 = 双炮同步配平（同加/同减）
       等式性质2 = 双炮同步充能（同乘/同除，除 0 炸膛）
       方程的解   = 代回检验，命中确认
   知识点全覆盖（人教版 2024 七上 §5.1，不超纲）：
       5.1.1 方程的概念 / 5.1.2 一元一次方程的概念 / 5.1.3 方程的解
       5.1.4 等式性质 1（同加同减）/ 5.1.5 等式性质 2（同乘同除 + 除 0 陷阱）
   8 波 × 3 敌 = 24 题，全部选择题按钮 + 手动操作（不做填空题）。
   自包含：动态注入 DOM 与样式，仅依赖 Snd / showView / ROLES / ITEMS / equipped。
   ============================================================ */
(function () {
  'use strict';

  /* ---------------- 设计分辨率 ---------------- */
  var W = 1440, H = 810;
  var FZH = '"Noto Sans CJK SC","Noto Sans SC","PingFang SC","Microsoft YaHei",sans-serif';
  var FMONO = '"DejaVu Sans Mono","Liberation Mono","SFMono-Regular",monospace';
  var GOLD = '#f6d596', SILVER = '#E9EDF2', TECH = '#7fb3d5', GR = '#84ffbc';
  var WARN = '#ffb45e', RED = '#ff765f', CYAN = '#6fd6ff';

  /* ---------------- 知识点波次数据（8 波 × 3 敌 = 24 题） ---------------- */
  var WAVES = [
    {
      name: '敌情识别 · 方程概念', kp: '5.1.1 方程 · 5.1.2 一元一次方程',
      brief: '先分清「谁是方程、谁是一元一次方程」。选对 → 双炮锁定；选错 → 雷达失准，护盾受损。',
      enemies: [
        { eq: '3x + 5', tag: '识别', q: '下列哪个式子是「方程」？', kp: '方程：含有未知数的等式',
          opts: ['3x + 5', 'x + 2 = 7', '2x > 4', '3 + 2 = 5'], ans: 1,
          why: '方程是含有未知数的等式。只有 x + 2 = 7 含未知数 x 又是等式。' },
        { eq: '3x − 1 = 8', tag: '识别', q: '下列哪个是「一元一次方程」？', kp: '一元一次：一个未知数、次数为 1、等号两边都是整式',
          opts: ['x² = 9', 'x + y = 5', '3x − 1 = 8', '2/x = 4'], ans: 2,
          why: '一元一次方程只含一个未知数、未知数次数是 1、两边都是整式。3x − 1 = 8 符合。' },
        { eq: 'x + 3 = 5', tag: '检验', q: 'x = 2 是下列哪个方程的解？', kp: '方程的解：代入后左右两边相等的未知数的值',
          opts: ['x + 3 = 5', 'x − 1 = 4', '2x = 6', 'x/2 = 4'], ans: 0,
          why: '把 x = 2 代入：2 + 3 = 5 ✓，所以 x = 2 是 x + 3 = 5 的解。' }
      ]
    },
    {
      name: '双炮同步配平 · 加减', kp: '5.1.4 等式性质 1',
      brief: '等式两边同加（或同减）同一个数，结果仍相等——左炮、右炮必须同步装填，才能保持平衡。',
      enemies: [
        { eq: 'x + 5 = 12', tag: '性质1', q: 'x + 5 = 12，下一步正确的配平操作是？', kp: '等式性质 1：两边同加 / 同减同一个数',
          opts: ['两边同加 5', '两边同减 5', '两边同乘 5', '两边同除以 5'], ans: 1,
          why: '要消去 +5，就两边同减 5：x + 5 − 5 = 12 − 5。' },
        { eq: 'x + 5 = 12', tag: '性质1', q: '两边同减 5 后，x = ？', kp: '性质 1 落地：x = 12 − 5',
          opts: ['x = 7', 'x = 17', 'x = 2.4', 'x = 60'], ans: 0,
          why: 'x + 5 − 5 = 12 − 5，得 x = 7。' },
        { eq: 'x − 3 = 8', tag: '性质1', q: 'x − 3 = 8，两边应同时做哪个操作？', kp: '性质 1 落地：消去 −3 要两边同加 3',
          opts: ['同加 3', '同减 3', '同乘 3', '同除以 3'], ans: 0,
          why: '消去 −3 要两边同加 3：x − 3 + 3 = 8 + 3，得 x = 11。' }
      ]
    },
    {
      name: '配平攻坚 · 加减（含负）', kp: '5.1.4 等式性质 1',
      brief: '配平不只是正数——减号、负数都出现在等号两边，同步操作不能手抖。',
      enemies: [
        { eq: 'x + 7 = 2', tag: '性质1', q: 'x + 7 = 2，x = ？', kp: '两边同减 7：x = 2 − 7',
          opts: ['x = 9', 'x = −5', 'x = 5', 'x = 2/7'], ans: 1,
          why: '两边同减 7：x = 2 − 7 = −5。' },
        { eq: '−3 + x = 5', tag: '性质1', q: '−3 + x = 5，x = ？', kp: '两边同加 3：x = 5 + 3',
          opts: ['x = 2', 'x = −8', 'x = 8', 'x = −2'], ans: 2,
          why: '两边同加 3：x = 5 + 3 = 8。' },
        { eq: 'a = b', tag: '性质1', q: '由 a = b 得到 a − 5 = b − 5，依据是？', kp: '性质 1：两边同减 5',
          opts: ['等式性质 1', '等式性质 2', '合并同类项', '移项'], ans: 0,
          why: '两边同时减同一个数 5，这是等式性质 1。' }
      ]
    },
    {
      name: '双炮同步充能 · 乘除', kp: '5.1.5 等式性质 2',
      brief: '等式两边同乘同一个数、或同除以同一个不为 0 的数，结果仍相等——双炮同步充能。',
      enemies: [
        { eq: '3x = 15', tag: '性质2', q: '3x = 15，下一步正确的充能操作是？', kp: '性质 2：两边同乘 / 同除以（除数不为 0）',
          opts: ['两边同加 3', '两边同减 3', '两边同乘 3', '两边同除以 3'], ans: 3,
          why: '要化系数为 1，就两边同除以 3（3 ≠ 0）。' },
        { eq: '3x = 15', tag: '性质2', q: '两边同除以 3 后，x = ？', kp: '性质 2 落地：x = 15 ÷ 3',
          opts: ['x = 45', 'x = 5', 'x = 18', 'x = 12'], ans: 1,
          why: '3x ÷ 3 = 15 ÷ 3，得 x = 5。' },
        { eq: 'x/4 = 3', tag: '性质2', q: 'x/4 = 3，两边应同时做哪个操作？', kp: '性质 2 落地：消去 ÷4 要两边同乘 4',
          opts: ['同加 4', '同减 4', '同乘 4', '同除以 4'], ans: 2,
          why: '消去 ÷4 要两边同乘 4：x = 3 × 4 = 12。' }
      ]
    },
    {
      name: '充能锁定 · 乘除（负系数）', kp: '5.1.5 等式性质 2',
      brief: '系数是负数、分数时，同步充能的「符号」要拿稳，正负一错整条弹道就偏了。',
      enemies: [
        { eq: '−2x = 8', tag: '性质2', q: '−2x = 8，x = ？', kp: '两边同除以 −2：x = 8 ÷ (−2)',
          opts: ['x = 4', 'x = −4', 'x = 6', 'x = −16'], ans: 1,
          why: '两边同除以 −2：x = 8 ÷ (−2) = −4。' },
        { eq: 'x/(−3) = 2', tag: '性质2', q: 'x/(−3) = 2，两边应同时？', kp: '两边同乘 −3：x = 2 × (−3)',
          opts: ['同乘 −3', '同除以 −3', '同乘 3', '同加 3'], ans: 0,
          why: '消去 ÷(−3) 要两边同乘 −3：x = 2 × (−3) = −6。' },
        { eq: '2a = 2b', tag: '性质2', q: '由 2a = 2b 得到 a = b，依据是？', kp: '性质 2：两边同除以 2',
          opts: ['等式性质 1', '等式性质 2', '移项', '合并同类项'], ans: 1,
          why: '两边同除以同一个不为 0 的数 2，这是等式性质 2。' }
      ]
    },
    {
      name: '炸膛预警 · 除数为 0', kp: '5.1.5 陷阱',
      brief: '等式性质 2 有个雷区：除数不能是 0。选错「÷0」就会炸膛——这一波专门排查雷区。',
      enemies: [
        { eq: '0·x = 5', tag: '陷阱', q: '方程 0·x = 5 的说法正确的是？', kp: '0 × 任何数都不可能等于 5',
          opts: ['x = 5', 'x = 0', '无解', 'x = 5/0'], ans: 2,
          why: '0 乘任何数都等于 0，不可能等于 5，所以无解。' },
        { eq: 'x ÷ 0', tag: '陷阱', q: '解方程时，等号两边能同时除以 0 吗？', kp: '0 不能作除数（性质 2 的前提）',
          opts: ['能，随时可以', '不能', '只有 x=0 时能', '能乘不能除'], ans: 1,
          why: '0 不能作除数。等式性质 2 要求「除以同一个不为 0 的数」。' },
        { eq: '0·x = 0', tag: '陷阱', q: '方程 0·x = 0 的解是？', kp: '0 乘任何数都等于 0',
          opts: ['只有 x = 0', '任意数都是解', '无解', 'x = 1'], ans: 1,
          why: '0 乘任何数都等于 0，所以任意数都是它的解。' }
      ]
    },
    {
      name: '命中确认 · 方程的解', kp: '5.1.3 方程的解',
      brief: '算出的解到底对不对？要「代回检验」——把解代入原方程，左右相等才算命中。',
      enemies: [
        { eq: '2x + 1 = 7', tag: '检验', q: 'x = 3 是不是方程 2x + 1 = 7 的解？', kp: '代入：2 × 3 + 1 = 7',
          opts: ['是，左右相等', '不是', '无法判断', '代入得 8'], ans: 0,
          why: '把 x = 3 代入：2 × 3 + 1 = 7 ✓，左右相等，是解。' },
        { eq: '5x − 2 = 13', tag: '检验', q: '方程 5x − 2 = 13 的解是？', kp: '代入：5 × 3 − 2 = 13',
          opts: ['x = 3', 'x = 2', 'x = 11/5', 'x = 5'], ans: 0,
          why: '代入检验：5 × 3 − 2 = 13 ✓，x = 3 是解。' },
        { eq: 'x/2 + 1 = 3', tag: '检验', q: '检验 x = 4 是否为 x/2 + 1 = 3 的解？', kp: '代入：4 ÷ 2 + 1 = 3',
          opts: ['是，左右相等', '不是', '无法判断', '代入得 1'], ans: 0,
          why: '代入：4 ÷ 2 + 1 = 3 ✓，左右相等，是解。' }
      ]
    },
    {
      name: '终局 · 综合验证（Boss）', kp: '5.1 综合',
      brief: 'Boss 装甲来袭：先用性质 1 配平，再用性质 2 充能，最后代回检验——三步一气呵成。',
      boss: true,
      enemies: [
        { eq: '4x − 3 = 13', tag: '综合', q: '解 4x − 3 = 13，第一步应？', kp: '先用性质 1：两边同加 3',
          opts: ['两边同加 3', '两边同减 3', '两边同乘 4', '两边同除以 4'], ans: 0,
          why: '先消去 −3：两边同加 3，得 4x = 16。' },
        { eq: '4x = 16', tag: '综合', q: '接着 4x = 16，x = ？', kp: '再用性质 2：两边同除以 4',
          opts: ['x = 4', 'x = 12', 'x = 20', 'x = 64'], ans: 0,
          why: '两边同除以 4：x = 16 ÷ 4 = 4。' },
        { eq: '4x − 3 = 13', tag: '检验', q: '最后代回检验：x = 4 代入 4x − 3 = 13？', kp: '代入：4 × 4 − 3 = 13',
          opts: ['成立', '不成立', '无法判断', '得 −13'], ans: 0,
          why: '4 × 4 − 3 = 13 ✓，代回检验成立，命中确认。' }
      ]
    }
  ];

  /* ---------------- 装备联动：8 件装备 stat 进入战斗 ---------------- */
  // 装备 id → 战斗效果说明（stat 决定数值）
  var GEAR_EFFECT = {
    helmet:   { name: '星尘头盔',   role: '防护 +2 → 初始护盾 +2',      apply: function (p) { p.shield += 2; } },
    suit:     { name: '轨道飞行服', role: '耐力 +3 → 护盾上限 +3',      apply: function (p) { p.shield += 3; } },
    backpack: { name: '远征背包',   role: '负重 +2 → 可重配 2 次敌情',   apply: function (p) { p.reshuffle += 2; } },
    scanner:  { name: '光谱扫描仪', role: '探测 +3 → 高亮最先出错的一步', apply: function (p) { p.scan = true; } },
    nav:      { name: '星图导航仪', role: '导航 +2 → 敌推进减速 20%',   apply: function (p) { p.enemySpeed *= 0.8; } },
    tool:     { name: '工程机械臂', role: '建造 +4 → 炮击伤害 +1',       apply: function (p) { p.damage += 1; } },
    core:     { name: '能源核心',   role: '能源 +5 → 大招蓄能槽 +5',     apply: function (p) { p.ultMax += 5; } },
    j20:      { name: '歼-20 验证机', role: '航程 +300 → 每波开场援护空袭', apply: function (p) { p.airstrike = true; } }
  };

  function loadGear() {
    var p = {
      shield: 3, reshuffle: 0, scan: false, enemySpeed: 1.0,
      damage: 1, ultMax: 5, airstrike: false, equipped: []
    };
    // 装备状态持久化在 localStorage（装备仓库写入），此处直读，不依赖页面内部变量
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
  var elHud = null, elEq = null, elQ = null, elWhy = null, elChoices = null, elBrief = null, elResult = null;

  function inject() {
    if (document.getElementById('battleView')) { view = document.getElementById('battleView'); return; }

    var style = document.createElement('style');
    style.textContent = [
      "body[data-view=\"battle\"] .topbar,body[data-view=\"battle\"] .dock{display:none}",
      ".v-battle{background:#05080e;overflow:hidden;font-family:" + FZH + ";color:" + SILVER + "}",
      ".v-battle canvas{position:absolute;inset:0;width:100%;height:100%;display:block;touch-action:none;user-select:none;-webkit-user-select:none}",
      ".bt-stage{position:absolute;left:0;top:0;width:" + W + "px;height:" + H + "px;transform-origin:0 0;pointer-events:none;z-index:2;font-family:" + FZH + ";color:" + SILVER + ";-webkit-font-smoothing:antialiased}",
      ".bt-stage *{pointer-events:auto}",
      ".bt-dim{position:absolute;inset:0;background:radial-gradient(ellipse 62% 58% at 50% 50%,rgba(3,8,16,.82) 0%,rgba(4,10,18,.55) 55%,rgba(2,5,10,.4) 100%);opacity:0;transition:opacity .28s;pointer-events:none}",
      ".bt-dim.on{opacity:1}",
      ".bt-hud{position:absolute;left:28px;right:28px;top:64px;display:flex;align-items:center;gap:18px;pointer-events:none}",
      ".bt-tag{font-size:12px;letter-spacing:.22em;color:" + TECH + ";opacity:.9}",
      ".bt-wave{font-size:17px;font-weight:650;letter-spacing:.06em}",
      ".bt-kp{flex:1;text-align:center;font-size:12px;letter-spacing:.1em;color:rgba(233,237,242,.62)}",
      ".bt-shield{display:flex;align-items:center;gap:8px;font-size:13px;letter-spacing:.08em}",
      ".bt-shield b{color:" + GR + ";font-variant-numeric:tabular-nums;min-width:22px;text-align:right}",
      ".bt-ult{display:flex;align-items:center;gap:8px;font-size:12px;letter-spacing:.08em;color:" + CYAN + "}",
      ".bt-ult .bar{width:120px;height:6px;background:rgba(16,21,29,.72);border:1px solid rgba(111,214,255,.3);overflow:hidden}",
      ".bt-ult .bar i{display:block;height:100%;background:" + CYAN + ";width:0;transition:width .2s}",
      ".bt-ult.ready{animation:btPulse 1s infinite}",
      "@keyframes btPulse{0%,100%{filter:none}50%{filter:drop-shadow(0 0 8px rgba(111,214,255,.8))}}",
      ".bt-gear{position:absolute;right:28px;top:108px;display:flex;flex-direction:column;gap:5px;align-items:flex-end;pointer-events:none}",
      ".bt-gear span{font-size:11px;letter-spacing:.06em;color:rgba(233,237,242,.55)}",
      ".bt-gear span b{color:" + GOLD + ";font-weight:600}",
      ".bt-panel{position:absolute;left:50%;bottom:26px;transform:translateX(-50%);width:min(960px,88%);pointer-events:auto}",
      ".bt-panel::before{content:\"\";position:absolute;inset:0;background:rgba(8,13,21,.78);border:1px solid rgba(121,169,201,.24);backdrop-filter:blur(8px)}",
      ".bt-eq{position:relative;text-align:center;font-family:" + FMONO + ";font-size:30px;font-weight:700;letter-spacing:.04em;padding:18px 22px 6px;color:" + GOLD + "}",
      ".bt-eq .mx{color:" + CYAN + "}",
      ".bt-q{position:relative;text-align:center;font-size:16px;line-height:1.5;padding:6px 22px 14px;color:rgba(233,237,242,.92)}",
      ".bt-q .kp{display:block;margin-top:4px;font-size:12px;color:" + TECH + ";letter-spacing:.04em}",
      ".bt-choices{position:relative;display:grid;grid-template-columns:1fr 1fr;gap:10px;padding:0 22px 20px}",
      ".bt-opt{position:relative;height:58px;border:1px solid rgba(121,169,201,.32);background:rgba(13,20,30,.66);color:" + SILVER + ";font-family:" + FZH + ";font-size:16px;font-weight:600;letter-spacing:.03em;cursor:pointer;transition:.15s;overflow:hidden}",
      ".bt-opt:hover{border-color:" + GOLD + ";color:" + GOLD + ";background:rgba(20,28,40,.8)}",
      ".bt-opt .k{position:absolute;left:12px;top:50%;transform:translateY(-50%);font-size:11px;color:" + TECH + ";letter-spacing:.08em}",
      ".bt-opt.scan{border-color:" + GR + ";box-shadow:0 0 0 1px rgba(132,255,188,.5),0 0 18px rgba(132,255,188,.25)}",
      ".bt-opt.wrong{animation:btShake .35s;border-color:" + RED + ";background:rgba(60,16,16,.5)}",
      ".bt-opt.right{animation:btHit .4s;border-color:" + GR + ";background:rgba(10,48,30,.6);color:" + GR + "}",
      "@keyframes btShake{0%,100%{transform:translateX(0)}25%{transform:translateX(-8px)}75%{transform:translateX(8px)}}",
      "@keyframes btHit{0%{transform:scale(1)}40%{transform:scale(1.05)}100%{transform:scale(1)}}",
      ".bt-why{position:relative;display:none;padding:0 22px 16px;font-size:13px;line-height:1.5;color:rgba(132,255,188,.85)}",
      ".bt-why.on{display:block}",
      ".bt-reshuffle{position:relative;display:none;text-align:center;padding:0 22px 16px}",
      ".bt-reshuffle.on{display:block}",
      ".bt-reshuffle button{height:34px;padding:0 18px;border:1px solid rgba(111,214,255,.4);background:rgba(10,20,30,.5);color:" + CYAN + ";font-size:12px;letter-spacing:.1em;cursor:pointer;transition:.15s}",
      ".bt-reshuffle button:hover{border-color:" + CYAN + ";background:rgba(111,214,255,.08)}",
      ".bt-reshuffle button:disabled{opacity:.35;cursor:default}",
      ".bt-btnrow{position:absolute;left:28px;top:18px;display:flex;gap:10px;pointer-events:auto}",
      ".bt-btn{height:34px;padding:0 14px;border:1px solid rgba(121,169,201,.35);background:rgba(10,16,25,.62);color:" + SILVER + ";font-size:11.5px;letter-spacing:.18em;cursor:pointer;transition:.15s}",
      ".bt-btn:hover{border-color:" + GOLD + ";color:" + GOLD + "}",
      ".bt-toast{position:absolute;left:50%;top:124px;transform:translateX(-50%);font-size:14px;letter-spacing:.06em;color:" + WARN + ";opacity:0;transition:opacity .2s;pointer-events:none;text-shadow:0 0 12px rgba(0,0,0,.8)}",
      ".bt-toast.on{opacity:1}",
      ".bt-brief{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;opacity:0;visibility:hidden;transition:.28s;pointer-events:none}",
      ".bt-brief.on{opacity:1;visibility:visible;pointer-events:auto}",
      ".bt-brief .box{position:relative;width:min(680px,80%);padding:34px 38px;background:rgba(8,13,21,.88);border:1px solid rgba(121,169,201,.3);text-align:center}",
      ".bt-brief .box::before,.bt-brief .box::after{content:\"\";position:absolute;width:18px;height:18px;border:1px solid " + GOLD + "}",
      ".bt-brief .box::before{left:-1px;top:-1px;border-right:0;border-bottom:0}",
      ".bt-brief .box::after{right:-1px;bottom:-1px;border-left:0;border-top:0}",
      ".bt-brief .k{font-size:12px;letter-spacing:.28em;color:" + TECH + "}",
      ".bt-brief h2{font-size:26px;font-weight:700;letter-spacing:.04em;margin:12px 0 8px;color:" + GOLD + "}",
      ".bt-brief p{font-size:14.5px;line-height:1.75;color:rgba(233,237,242,.82);margin:0 0 20px}",
      ".bt-brief .kp{font-size:12px;color:" + TECH + ";letter-spacing:.08em;margin-bottom:20px}",
      ".bt-brief .go{height:46px;padding:0 34px;border:1px solid " + GOLD + ";background:rgba(217,181,120,.08);color:" + GOLD + ";font-size:14px;letter-spacing:.2em;cursor:pointer;transition:.15s}",
      ".bt-brief .go:hover{background:rgba(217,181,120,.18)}",
      ".bt-result{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;opacity:0;visibility:hidden;transition:.28s;pointer-events:none}",
      ".bt-result.on{opacity:1;visibility:visible;pointer-events:auto}",
      ".bt-result .box{position:relative;width:min(560px,82%);padding:36px 40px;background:rgba(8,13,21,.9);border:1px solid rgba(121,169,201,.3);text-align:center}",
      ".bt-result .k{font-size:12px;letter-spacing:.28em;color:" + TECH + "}",
      ".bt-result h2{font-size:24px;font-weight:700;letter-spacing:.04em;margin:12px 0 6px}",
      ".bt-result h2.win{color:" + GR + "}.bt-result h2.lose{color:" + RED + "}",
      ".bt-result .sub{font-size:13.5px;line-height:1.7;color:rgba(233,237,242,.78);margin:0 0 18px}",
      ".bt-result .stats{display:flex;justify-content:center;gap:26px;margin-bottom:22px}",
      ".bt-result .stats div{text-align:center}",
      ".bt-result .stats b{display:block;font-size:26px;font-variant-numeric:tabular-nums;color:" + GOLD + "}",
      ".bt-result .stats span{font-size:11px;letter-spacing:.14em;color:rgba(233,237,242,.6)}",
      ".bt-result .btns{display:flex;gap:12px;justify-content:center}",
      ".bt-result .btn{height:42px;padding:0 26px;border:1px solid rgba(121,169,201,.4);background:rgba(13,20,30,.7);color:" + SILVER + ";font-size:13px;letter-spacing:.14em;cursor:pointer;transition:.15s}",
      ".bt-result .btn:hover{border-color:" + GOLD + ";color:" + GOLD + "}",
      ".bt-result .btn.primary{border-color:" + GOLD + ";background:rgba(217,181,120,.1);color:" + GOLD + "}",
      ".bt-rotate{position:absolute;inset:0;z-index:60;display:none;align-items:center;justify-content:center;background:rgba(3,8,16,.95);pointer-events:auto;text-align:center}",
      ".bt-rotate.on{display:flex}",
      ".bt-rotate .ic{font-size:54px;margin-bottom:16px}",
      ".bt-rotate p{font-size:15px;letter-spacing:.14em;line-height:2;color:rgba(233,237,242,.88)}"
    ].join('\n');
    document.head.appendChild(style);

    var sec = document.createElement('section');
    sec.className = 'v-view v-battle';
    sec.dataset.view = 'battle';
    sec.id = 'battleView';
    sec.innerHTML =
      '<canvas id="btCv"></canvas>' +
      '<div class="bt-stage" id="btStage">' +
        '<div class="bt-dim" id="btDim"></div>' +
        '<div class="bt-btnrow">' +
          '<button class="bt-btn" id="btPause" type="button">暂停</button>' +
          '<button class="bt-btn" id="btExit" type="button">‹ 返回</button>' +
        '</div>' +
        '<div class="bt-hud">' +
          '<div><div class="bt-tag">ENGINEER // 轨道炮配平战</div><div class="bt-wave" id="btWave">第 1 / 8 波</div></div>' +
          '<div class="bt-kp" id="btKp"></div>' +
          '<div class="bt-shield">护盾 <b id="btShield">3</b></div>' +
          '<div class="bt-ult" id="btUlt"><span>代回检验</span><span class="bar"><i id="btUltBar"></i></span></div>' +
        '</div>' +
        '<div class="bt-gear" id="btGear"></div>' +
        '<div class="bt-panel" id="btPanel">' +
          '<div class="bt-eq" id="btEq"></div>' +
          '<div class="bt-q" id="btQ"></div>' +
          '<div class="bt-why" id="btWhy"></div>' +
          '<div class="bt-choices" id="btChoices"></div>' +
          '<div class="bt-reshuffle" id="btReshuffle"><button type="button">↻ 重配敌情 · 剩余 <b id="btReCount">0</b> 次</button></div>' +
        '</div>' +
        '<div class="bt-toast" id="btToast"></div>' +
        '<div class="bt-rotate" id="btRotate"><div><div class="ic">🔄</div><p>请将设备横屏<br>体验轨道炮配平战</p></div></div>' +
        '<div class="bt-brief" id="btBrief"><div class="box">' +
          '<div class="k" id="btbK"></div><h2 id="btbName"></h2>' +
          '<p id="btbBrief"></p><div class="kp" id="btbKp"></div>' +
          '<button class="go" id="btGo" type="button">进入战斗 →</button>' +
        '</div></div>' +
        '<div class="bt-result" id="btResult"><div class="box">' +
          '<div class="k" id="btrK">MISSION REPORT</div><h2 id="btrTitle"></h2>' +
          '<p class="sub" id="btrSub"></p><div class="stats">' +
            '<div><b id="btrHit">0</b><span>命中</span></div>' +
            '<div><b id="btrMiss">0</b><span>失准</span></div>' +
            '<div><b id="btrWave">0</b><span>波次</span></div>' +
          '</div><div class="btns">' +
            '<button class="btn" id="btrHall" type="button">返回大厅</button>' +
            '<button class="btn primary" id="btrRetry" type="button">再来一次</button>' +
          '</div>' +
        '</div></div>' +
      '</div>';
    document.body.appendChild(sec);
    view = sec;
  }

  function grab() {
    cv = document.getElementById('btCv'); ctx = cv.getContext('2d');
    stageEl = document.getElementById('btStage');
    elHud = document.getElementById('btDim');
    elEq = document.getElementById('btEq'); elQ = document.getElementById('btQ');
    elWhy = document.getElementById('btWhy'); elChoices = document.getElementById('btChoices');
    elBrief = document.getElementById('btBrief'); elResult = document.getElementById('btResult');
  }

  /* ---------------- 战斗状态 ---------------- */
  var S = null;
  var particles = [], shots = [], booms = [], floats = [];

  function clamp(v, a, b) { return v < a ? a : (v > b ? b : v); }
  function rnd(a, b) { return a + Math.random() * (b - a); }

  function newGame() {
    S = {
      phase: 'brief', paused: false,
      wave: 0, enemy: 0,
      gear: loadGear(),
      shield: 0, ult: 0,
      hit: 0, miss: 0,
      enemyProg: 0, enemySpeedBase: 0.06, enemyHp: 1,
      reshuffleLeft: 0,
      fireT: 0, hitFx: 0, wrongFx: 0, shake: 0, flash: 0,
      ended: false, win: false, why: ''
    };
    S.shield = S.gear.shield;
    S.reshuffleLeft = S.gear.reshuffle;
    particles = []; shots = []; booms = []; floats = [];
  }

  function curWave() { return WAVES[S.wave]; }
  function curEnemy() { return WAVES[S.wave].enemies[S.enemy]; }

  /* ---------------- 音效（自包含 WebAudio，不依赖页面内部 Snd） ---------------- */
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
      if (name === 'hit') { tone(880, 1318, 0.16, 'sawtooth', 0.14); noiseBurst(0.18, 0.12, 2400, 300); }
      else if (name === 'wrong') { tone(190, 120, 0.2, 'square', 0.08); }
      else if (name === 'win') { tone(523, 523, 0.12, 'sine', 0.14); tone(784, 1046, 0.3, 'sine', 0.13, 0.09); }
      else if (name === 'fire') { tone(160, 90, 0.28, 'sawtooth', 0.2); noiseBurst(0.3, 0.22, 1800, 120); }
      else if (name === 'wave') { tone(880, 1175, 0.14, 'sine', 0.15); tone(1175, 1568, 0.2, 'sine', 0.11, 0.08); }
      else if (name === 'ult') { tone(523, 1046, 0.5, 'sine', 0.16); tone(784, 1568, 0.5, 'sine', 0.12, 0.08); }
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
    // 竖屏提示横屏（战斗画面需要横向视野）
    var rot = document.getElementById('btRotate');
    if (rot) rot.classList.toggle('on', vh > vw * 1.08);
  }

  var SLOT_DX = 330, ENEMY_Y = 202, MECH_Y = 505;
  function slotX(i) { return W / 2 + (i - 1) * SLOT_DX; }

  function drawBg(t) {
    // 深空天幕
    var sky = ctx.createLinearGradient(0, 0, 0, 425);
    sky.addColorStop(0, '#03050b');
    sky.addColorStop(0.55, '#06101d');
    sky.addColorStop(1, '#0e2537');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, W, 425);

    // 星点
    for (var i = 0; i < 72; i++) {
      var sx = (i * 173.3 + 40) % W;
      var sy = (i * 67.7 + 16) % 372;
      var tw = 0.25 + 0.4 * Math.abs(Math.sin(t / 1400 + i * 0.7));
      ctx.fillStyle = 'rgba(190,220,245,' + tw.toFixed(3) + ')';
      var ss = (i % 7 === 0) ? 2.4 : 1.6;
      ctx.fillRect(sx, sy, ss, ss);
    }

    // 行星
    var px = 1176, py = 186, pr = 70;
    var halo = ctx.createRadialGradient(px, py, pr * 0.6, px, py, pr * 2.1);
    halo.addColorStop(0, 'rgba(90,150,215,0.22)');
    halo.addColorStop(1, 'rgba(90,150,215,0)');
    ctx.fillStyle = halo;
    ctx.beginPath(); ctx.arc(px, py, pr * 2.1, 0, 6.283); ctx.fill();
    var pg = ctx.createRadialGradient(px - 26, py - 26, 6, px, py, pr);
    pg.addColorStop(0, '#a9cbe6');
    pg.addColorStop(0.45, '#4f7ca6');
    pg.addColorStop(1, '#132a44');
    ctx.fillStyle = pg;
    ctx.beginPath(); ctx.arc(px, py, pr, 0, 6.283); ctx.fill();
    ctx.save();
    ctx.beginPath(); ctx.arc(px, py, pr, 0, 6.283); ctx.clip();
    ctx.fillStyle = 'rgba(4,8,15,0.72)';
    ctx.beginPath(); ctx.arc(px + 36, py + 20, pr, 0, 6.283); ctx.fill();
    ctx.restore();
    ctx.strokeStyle = 'rgba(160,205,235,0.26)';
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.ellipse(px, py + 6, pr * 1.55, pr * 0.30, -0.22, 0, 6.283); ctx.stroke();

    // 地平线远山剪影
    ctx.fillStyle = '#081522';
    ctx.beginPath();
    ctx.moveTo(0, 421);
    for (var x = 0; x <= W; x += 24) {
      var hh = 14 + 26 * Math.abs(Math.sin(x * 0.011 + 1.3)) + 12 * Math.abs(Math.sin(x * 0.037));
      ctx.lineTo(x, 421 - hh);
    }
    ctx.lineTo(W, 421); ctx.closePath(); ctx.fill();
    // 远方哨塔灯
    for (var k = 0; k < 8; k++) {
      var tx = 90 + k * 180, ty = 421 - (26 + 7 * (k % 3));
      ctx.fillStyle = 'rgba(255,150,110,' + (0.4 + 0.35 * Math.sin(t / 600 + k)).toFixed(3) + ')';
      ctx.fillRect(tx, ty, 3, 3);
    }

    // 地面
    var gr = ctx.createLinearGradient(0, 421, 0, H);
    gr.addColorStop(0, '#0c1c2c');
    gr.addColorStop(0.5, '#07121e');
    gr.addColorStop(1, '#03060b');
    ctx.fillStyle = gr;
    ctx.fillRect(0, 421, W, H - 421);
    // 地平线辉光
    var hz = ctx.createLinearGradient(0, 400, 0, 456);
    hz.addColorStop(0, 'rgba(80,150,210,0)');
    hz.addColorStop(0.5, 'rgba(96,176,232,0.22)');
    hz.addColorStop(1, 'rgba(80,150,210,0)');
    ctx.fillStyle = hz; ctx.fillRect(0, 400, W, 56);
    // 透视网格地面
    ctx.strokeStyle = 'rgba(96,156,208,0.14)';
    ctx.lineWidth = 1;
    for (var j = -14; j <= 14; j++) {
      ctx.beginPath(); ctx.moveTo(720 + j * 26, 421); ctx.lineTo(720 + j * 235, H); ctx.stroke();
    }
    for (var q = 1; q <= 12; q++) {
      var yy = 421 + Math.pow(q / 12, 1.9) * (H - 421);
      ctx.beginPath(); ctx.moveTo(0, yy); ctx.lineTo(W, yy); ctx.stroke();
    }
    // 四角暗角
    var vg = ctx.createRadialGradient(W / 2, 460, 140, W / 2, 460, 860);
    vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,0.5)');
    ctx.fillStyle = vg; ctx.fillRect(0, 0, W, H);
  }

  function drawMech(t) {
    var bob = Math.sin(t / 520) * 2.2;
    var recoil = S.fireT > 0 ? Math.min(1, S.fireT / 0.32) * 10 : 0;
    ctx.save();
    ctx.translate(W / 2, MECH_Y + bob);
    if (S.shake > 0) ctx.translate(rnd(-S.shake, S.shake), rnd(-S.shake, S.shake));

    // 平台光圈
    var glow = ctx.createRadialGradient(0, 2, 10, 0, 2, 150);
    glow.addColorStop(0, 'rgba(111,214,255,0.30)');
    glow.addColorStop(0.5, 'rgba(111,214,255,0.10)');
    glow.addColorStop(1, 'rgba(111,214,255,0)');
    ctx.fillStyle = glow;
    ctx.beginPath(); ctx.ellipse(0, 4, 150, 26, 0, 0, 6.283); ctx.fill();
    ctx.strokeStyle = 'rgba(111,214,255,0.35)'; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.ellipse(0, 4, 118, 17, 0, 0, 6.283); ctx.stroke();

    // 双腿
    for (var s = -1; s <= 1; s += 2) {
      ctx.strokeStyle = '#2b3f55'; ctx.lineWidth = 16; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(s * 22, -60); ctx.lineTo(s * 40, -26); ctx.lineTo(s * 44, -8); ctx.stroke();
      ctx.strokeStyle = '#5f819e'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(s * 22, -60); ctx.lineTo(s * 40, -26); ctx.stroke();
      ctx.fillStyle = '#22344a';
      roundRect(ctx, s * 44 - 22, -11, 44, 12, 3); ctx.fill();
      ctx.strokeStyle = 'rgba(140,190,230,0.5)'; ctx.lineWidth = 1.2; ctx.stroke();
    }
    // 髋部
    ctx.fillStyle = '#1b2b3d';
    roundRect(ctx, -32, -74, 64, 20, 4); ctx.fill();
    ctx.strokeStyle = 'rgba(140,190,230,0.4)'; ctx.lineWidth = 1.2; ctx.stroke();

    // 躯干装甲
    var tg = ctx.createLinearGradient(0, -136, 0, -64);
    tg.addColorStop(0, '#3d5873'); tg.addColorStop(0.5, '#243850'); tg.addColorStop(1, '#152436');
    ctx.fillStyle = tg;
    ctx.beginPath();
    ctx.moveTo(-46, -120); ctx.lineTo(-28, -136); ctx.lineTo(28, -136); ctx.lineTo(46, -120);
    ctx.lineTo(36, -68); ctx.lineTo(-36, -68); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(150,200,240,0.75)'; ctx.lineWidth = 1.6; ctx.stroke();
    ctx.fillStyle = 'rgba(8,16,26,0.55)';
    roundRect(ctx, -24, -122, 48, 40, 4); ctx.fill();
    // 能量核心
    var pulse = 0.6 + 0.4 * Math.sin(t / 260);
    var cg = ctx.createRadialGradient(0, -102, 2, 0, -102, 22);
    cg.addColorStop(0, 'rgba(140,240,255,' + (0.55 + 0.4 * pulse).toFixed(3) + ')');
    cg.addColorStop(0.45, 'rgba(80,190,240,0.5)');
    cg.addColorStop(1, 'rgba(80,190,240,0)');
    ctx.fillStyle = cg;
    ctx.beginPath(); ctx.arc(0, -102, 22, 0, 6.283); ctx.fill();
    ctx.fillStyle = '#d8f6ff';
    ctx.beginPath(); ctx.arc(0, -102, 6.5, 0, 6.283); ctx.fill();
    ctx.strokeStyle = 'rgba(111,214,255,0.8)'; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.arc(0, -102, 13, 0, 6.283); ctx.stroke();

    // 头部
    ctx.fillStyle = '#2c4259';
    roundRect(ctx, -15, -158, 30, 22, 3); ctx.fill();
    ctx.strokeStyle = 'rgba(150,200,240,0.7)'; ctx.stroke();
    ctx.fillStyle = 'rgba(140,240,255,' + (0.75 + 0.25 * Math.sin(t / 300)).toFixed(3) + ')';
    roundRect(ctx, -10, -151, 20, 5, 2); ctx.fill();
    ctx.strokeStyle = '#6f93b2'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(12, -158); ctx.lineTo(18, -178); ctx.stroke();

    // 双肩 + 双轨道炮（等式两边同步操作）
    for (var s2 = -1; s2 <= 1; s2 += 2) {
      var gx = s2 * 60;
      ctx.fillStyle = '#35506a';
      ctx.beginPath();
      ctx.moveTo(s2 * 30, -132); ctx.lineTo(s2 * 76, -124); ctx.lineTo(s2 * 76, -98); ctx.lineTo(s2 * 36, -86);
      ctx.closePath(); ctx.fill();
      ctx.strokeStyle = 'rgba(150,200,240,0.6)'; ctx.lineWidth = 1.4; ctx.stroke();

      var gy0 = -206 - recoil;   // 枪口（相对 y）
      var gy1 = -98;             // 枪尾
      ctx.fillStyle = '#8fb2cc';
      roundRect(ctx, gx - 10, gy0, 6, gy1 - gy0, 2); ctx.fill();
      roundRect(ctx, gx + 4, gy0, 6, gy1 - gy0, 2); ctx.fill();
      ctx.fillStyle = 'rgba(215,240,255,0.85)';
      ctx.fillRect(gx - 3, gy0 + 2, 6, gy1 - gy0 - 4);
      // 电磁线圈
      for (var ci = 0; ci < 4; ci++) {
        var cy = gy0 + 16 + ci * 26;
        ctx.fillStyle = 'rgba(246,213,150,0.85)';
        roundRect(ctx, gx - 13, cy, 26, 5, 2); ctx.fill();
      }
      // 枪口
      ctx.fillStyle = S.fireT > 0 ? '#fff2c4' : '#ffcf7a';
      ctx.beginPath(); ctx.arc(gx, gy0, 8, 0, 6.283); ctx.fill();
      if (S.fireT > 0) {
        var mg = ctx.createRadialGradient(gx, gy0, 2, gx, gy0, 34);
        mg.addColorStop(0, 'rgba(255,240,190,0.9)'); mg.addColorStop(1, 'rgba(255,240,190,0)');
        ctx.fillStyle = mg; ctx.beginPath(); ctx.arc(gx, gy0, 34, 0, 6.283); ctx.fill();
      }
    }
    ctx.restore();
  }

  function drawEnemy(t) {
    if (!curEnemy()) return;
    var wv = WAVES[S.wave];
    for (var i = 0; i < 3; i++) {
      var e = wv.enemies[i];
      var ex = slotX(i);
      var ey = ENEMY_Y + (i === S.enemy ? S.enemyProg * 60 : 0) + Math.sin(t / 700 + i * 1.7) * 4;
      var dead = i < S.enemy;
      var cur = i === S.enemy;
      ctx.save();
      ctx.translate(ex, ey);
      ctx.globalAlpha = dead ? 0.22 : (cur ? 1 : 0.5);

      // 悬浮推进光
      if (!dead) {
        var th = ctx.createRadialGradient(0, 36, 2, 0, 36, 30);
        th.addColorStop(0, cur ? 'rgba(255,120,90,0.55)' : 'rgba(255,120,90,0.25)');
        th.addColorStop(1, 'rgba(255,120,90,0)');
        ctx.fillStyle = th; ctx.beginPath(); ctx.arc(0, 36, 30, 0, 6.283); ctx.fill();
      }
      // 侧翼
      for (var w = -1; w <= 1; w += 2) {
        ctx.fillStyle = dead ? '#2a2f36' : '#3a2530';
        ctx.beginPath();
        ctx.moveTo(w * 44, -8); ctx.lineTo(w * 92, -26); ctx.lineTo(w * 98, -14); ctx.lineTo(w * 52, 10); ctx.closePath(); ctx.fill();
        ctx.strokeStyle = cur ? 'rgba(255,140,110,0.75)' : 'rgba(150,110,120,0.5)'; ctx.lineWidth = 1.3; ctx.stroke();
        ctx.fillStyle = cur ? 'rgba(255,130,100,' + (0.55 + 0.4 * Math.sin(t / 180 + i)).toFixed(3) + ')' : 'rgba(255,130,100,0.3)';
        ctx.beginPath(); ctx.arc(w * 94, -22, 3.2, 0, 6.283); ctx.fill();
      }
      // 机体
      var bg = ctx.createLinearGradient(0, -32, 0, 30);
      if (dead) { bg.addColorStop(0, '#3a3f46'); bg.addColorStop(1, '#23272c'); }
      else { bg.addColorStop(0, '#5a2c34'); bg.addColorStop(0.55, '#341b24'); bg.addColorStop(1, '#1c1016'); }
      ctx.fillStyle = bg;
      ctx.beginPath();
      ctx.moveTo(-74, 0); ctx.lineTo(-46, -24); ctx.lineTo(-16, -33); ctx.lineTo(16, -33); ctx.lineTo(46, -24);
      ctx.lineTo(74, 0); ctx.lineTo(46, 21); ctx.lineTo(16, 27); ctx.lineTo(-16, 27); ctx.lineTo(-46, 21);
      ctx.closePath(); ctx.fill();
      ctx.strokeStyle = cur ? 'rgba(255,130,100,0.95)' : 'rgba(140,120,130,0.5)';
      ctx.lineWidth = cur ? 2.2 : 1.4; ctx.stroke();
      ctx.strokeStyle = 'rgba(255,160,130,0.25)'; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(-40, -12); ctx.lineTo(40, -12); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-30, 12); ctx.lineTo(30, 12); ctx.stroke();
      // 核心眼
      if (dead) {
        ctx.fillStyle = '#596068'; ctx.beginPath(); ctx.arc(0, 0, 9, 0, 6.283); ctx.fill();
      } else {
        var eg = ctx.createRadialGradient(0, 0, 1, 0, 0, 18);
        eg.addColorStop(0, '#ffe1c9'); eg.addColorStop(0.3, '#ff7a5f'); eg.addColorStop(1, 'rgba(255,90,60,0)');
        ctx.fillStyle = eg;
        ctx.beginPath(); ctx.arc(0, 0, 18, 0, 6.283); ctx.fill();
        ctx.fillStyle = '#ffd6c2'; ctx.beginPath(); ctx.arc(0, 0, 4.5, 0, 6.283); ctx.fill();
      }
      // 方程全息牌
      var plateW = 190, plateH = 42, py = -82;
      ctx.fillStyle = 'rgba(6,10,17,0.88)';
      roundRect(ctx, -plateW / 2, py - plateH / 2, plateW, plateH, 4); ctx.fill();
      ctx.strokeStyle = dead ? 'rgba(120,130,140,0.4)' : (cur ? 'rgba(246,213,150,0.9)' : 'rgba(246,213,150,0.4)');
      ctx.lineWidth = 1.4; ctx.stroke();
      ctx.fillStyle = cur ? 'rgba(246,213,150,0.95)' : 'rgba(246,213,150,0.5)';
      ctx.fillRect(-plateW / 2, py - plateH / 2, 7, 2); ctx.fillRect(-plateW / 2, py - plateH / 2, 2, 7);
      ctx.fillRect(plateW / 2 - 7, py - plateH / 2, 7, 2); ctx.fillRect(plateW / 2 - 2, py - plateH / 2, 2, 7);
      ctx.fillRect(-plateW / 2, py + plateH / 2 - 2, 7, 2); ctx.fillRect(-plateW / 2, py + plateH / 2 - 7, 2, 7);
      ctx.fillRect(plateW / 2 - 7, py + plateH / 2 - 2, 7, 2); ctx.fillRect(plateW / 2 - 2, py + plateH / 2 - 7, 2, 7);
      ctx.font = '700 21px ' + FMONO;
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillStyle = dead ? 'rgba(160,170,180,0.6)' : (cur ? '#f6d596' : 'rgba(233,237,242,0.72)');
      ctx.fillText(dead ? '✓ 已击破' : (e.eq || '?'), 0, py + 1);

      // 锁定框
      if (cur) {
        var lk = 0.6 + 0.4 * Math.sin(t / 160);
        ctx.strokeStyle = 'rgba(255,118,95,' + (0.55 + 0.4 * lk).toFixed(3) + ')';
        ctx.lineWidth = 2;
        var bx = 112, byTop = -112, byBot = 44;
        ctx.beginPath(); ctx.moveTo(-bx, byTop + 18); ctx.lineTo(-bx, byTop); ctx.lineTo(-bx + 18, byTop); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(bx - 18, byTop); ctx.lineTo(bx, byTop); ctx.lineTo(bx, byTop + 18); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(-bx, byBot - 18); ctx.lineTo(-bx, byBot); ctx.lineTo(-bx + 18, byBot); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(bx - 18, byBot); ctx.lineTo(bx, byBot); ctx.lineTo(bx, byBot - 18); ctx.stroke();
      }
      // 重甲血条
      if (cur && S.enemyHp > 1) {
        var need = Math.ceil(S.enemyHp / S.gear.damage);
        ctx.fillStyle = 'rgba(255,150,120,0.8)';
        ctx.font = '600 12px ' + FZH; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText('重甲 · 还需 ' + need + ' 次命中', 0, 62);
        for (var hp = 0; hp < need; hp++) {
          ctx.fillStyle = '#ff8a6a';
          ctx.fillRect(-need * 12 + hp * 25 + 3, 48, 19, 5);
        }
      }
      ctx.restore();
    }
  }

  function drawShots() {
    for (var i = 0; i < shots.length; i++) {
      var s = shots[i];
      var tt = clamp(s.t, 0, 1);
      var e = tt * tt * (3 - 2 * tt);
      var x = s.x0 + (s.x1 - s.x0) * e;
      var y = s.y0 + (s.y1 - s.y0) * e;
      var tp = Math.max(0, e - 0.16);
      var qx = s.x0 + (s.x1 - s.x0) * tp;
      var qy = s.y0 + (s.y1 - s.y0) * tp;
      ctx.save();
      ctx.strokeStyle = 'rgba(255,236,170,0.9)';
      ctx.lineWidth = 5; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(qx, qy); ctx.lineTo(x, y); ctx.stroke();
      ctx.strokeStyle = 'rgba(255,255,255,0.92)'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(qx, qy); ctx.lineTo(x, y); ctx.stroke();
      var g = ctx.createRadialGradient(x, y, 1, x, y, 16);
      g.addColorStop(0, 'rgba(255,245,210,0.95)'); g.addColorStop(1, 'rgba(255,220,150,0)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, 16, 0, 6.283); ctx.fill();
      ctx.restore();
    }
  }

  function drawBooms() {
    for (var i = 0; i < booms.length; i++) {
      var b = booms[i];
      var k = clamp(b.t / b.dur, 0, 1);
      var r = 14 + k * 92;
      ctx.save();
      ctx.globalAlpha = (1 - k) * 0.9;
      ctx.strokeStyle = '#ffd98a'; ctx.lineWidth = 4 * (1 - k) + 1;
      ctx.beginPath(); ctx.arc(b.x, b.y, r, 0, 6.283); ctx.stroke();
      ctx.globalAlpha = (1 - k) * 0.5;
      ctx.strokeStyle = '#8cf0ff'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(b.x, b.y, r * 0.62, 0, 6.283); ctx.stroke();
      ctx.globalAlpha = (1 - k) * 0.55;
      var g = ctx.createRadialGradient(b.x, b.y, 1, b.x, b.y, r * 0.8);
      g.addColorStop(0, 'rgba(255,250,225,0.95)'); g.addColorStop(0.5, 'rgba(255,190,110,0.5)'); g.addColorStop(1, 'rgba(255,150,80,0)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(b.x, b.y, r * 0.8, 0, 6.283); ctx.fill();
      ctx.restore();
    }
  }

  function drawFloats() {
    for (var i = 0; i < floats.length; i++) {
      var f = floats[i];
      ctx.save();
      ctx.globalAlpha = clamp(f.t, 0, 1);
      ctx.font = '700 ' + f.size + 'px ' + FZH;
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillStyle = f.c;
      ctx.shadowColor = 'rgba(0,0,0,0.8)'; ctx.shadowBlur = 8;
      ctx.fillText(f.txt, f.x, f.y);
      ctx.restore();
    }
  }

  function drawParticles() {
    for (var i = particles.length - 1; i >= 0; i--) {
      var p = particles[i];
      p.x += p.vx; p.y += p.vy; p.vy += 0.12; p.t -= 0.03;
      if (p.t <= 0) { particles.splice(i, 1); continue; }
      ctx.save();
      ctx.globalAlpha = clamp(p.t, 0, 1);
      ctx.fillStyle = p.c;
      ctx.fillRect(p.x - p.s / 2, p.y - p.s / 2, p.s, p.s);
      ctx.restore();
    }
  }

  function drawFlash() {
    if (S.flash > 0) {
      ctx.fillStyle = 'rgba(255,118,95,' + clamp(S.flash, 0, 0.45) + ')';
      ctx.fillRect(0, 0, W, H);
    }
    if (S.hitFx > 0) {
      ctx.fillStyle = 'rgba(132,255,188,' + clamp(S.hitFx, 0, 0.3) + ')';
      ctx.fillRect(0, 0, W, H);
    }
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

  function draw() {
    if (!ctx || !S) return;
    var t = Date.now();
    drawBg(t);
    drawEnemy(t);
    drawMech(t);
    drawShots();
    drawBooms();
    drawParticles();
    drawFloats();
    drawFlash();
  }

  /* ---------------- UI 更新 ---------------- */
  function syncHud() {
    if (!S) return;
    document.getElementById('btWave').textContent = '第 ' + (S.wave + 1) + ' / ' + WAVES.length + ' 波';
    document.getElementById('btKp').textContent = curWave().kp;
    document.getElementById('btShield').textContent = S.shield;
    var ultEl = document.getElementById('btUlt');
    document.getElementById('btUltBar').style.width = (clamp(S.ult / S.gear.ultMax, 0, 1) * 100) + '%';
    ultEl.classList.toggle('ready', S.ult >= S.gear.ultMax);
    // 装备徽章
    var g = document.getElementById('btGear');
    if (g) {
      var html = S.gear.equipped.map(function (n) { return '<span><b>' + n + '</b></span>'; }).join('');
      g.innerHTML = '<span style="letter-spacing:.14em;opacity:.7">已装载数学工具</span>' + html;
    }
  }

  function renderChoices(scanIdx) {
    var e = curEnemy();
    if (!e) return;
    var q = e.q;
    var kp = e.kp || '';
    document.getElementById('btEq').innerHTML = '<span class="mx">' + (e.eq || '') + '</span>';
    document.getElementById('btQ').innerHTML = q + '<span class="kp">' + kp + '</span>';
    var el = document.getElementById('btWhy');
    el.classList.remove('on'); el.textContent = '';
    // 敌人血量：Boss 波 2 血，普通 1 血（工程机械臂伤害 +1 可一击破甲）
    S.enemyHp = curWave().boss ? 2 : 1;
    // 重配敌情按钮（远征背包提供次数）
    var re = document.getElementById('btReshuffle');
    if (re) {
      var hasRe = S.reshuffleLeft > 0;
      re.classList.toggle('on', hasRe);
      if (hasRe) document.getElementById('btReCount').textContent = S.reshuffleLeft;
    }
    elChoices.innerHTML = '';
    e.opts.forEach(function (o, i) {
      var b = document.createElement('button');
      b.className = 'bt-opt' + (scanIdx === i ? ' scan' : '');
      b.type = 'button';
      b.innerHTML = '<span class="k">' + String.fromCharCode(65 + i) + '</span><span>' + o + '</span>';
      b.addEventListener('click', function () { answer(i); });
      elChoices.appendChild(b);
    });
  }

  function showToast(msg) {
    var el = document.getElementById('btToast');
    el.textContent = msg; el.classList.add('on');
    clearTimeout(msgTimer);
    msgTimer = setTimeout(function () { el.classList.remove('on'); }, 1500);
  }

  function showBrief() {
    var w = curWave();
    document.getElementById('btbK').textContent = 'WAVE ' + (S.wave + 1) + ' · ' + w.kp;
    document.getElementById('btbName').textContent = w.name;
    document.getElementById('btbBrief').textContent = w.brief;
    document.getElementById('btbKp').textContent = w.kp;
    elBrief.classList.add('on');
    document.getElementById('btDim').classList.add('on');
    S.phase = 'brief';
  }

  /* ---------------- 战斗逻辑 ---------------- */
  function answer(i) {
    if (!S || S.phase !== 'fight' || S.paused || S.ended) return;
    var e = curEnemy();
    if (S.fireT > 0.12) return; // 开炮动画中锁定
    var correct = (i === e.ans);
    var buttons = elChoices.querySelectorAll('.bt-opt');
    if (correct) {
      sfx('hit');
      S.hit++; S.fireT = 0.32; S.hitFx = 0.3;
      S.ult = clamp(S.ult + 1, 0, S.gear.ultMax);
      S.enemyHp -= S.gear.damage;
      buttons[i].classList.add('right');
      fireShots();
      floats.push({ txt: '双炮命中', x: slotX(S.enemy), y: ENEMY_Y + S.enemyProg * 60 - 92, t: 1.0, size: 20, c: '#f6d596' });
      if (S.enemyHp > 0) {
        // Boss 装甲未破：继续命中同一敌人（工程机械臂伤害 +1 可加速破甲）
        document.getElementById('btWhy').textContent = '⚔ 命中！装甲 −' + S.gear.damage + '，还剩 ' + S.enemyHp + ' 层';
        document.getElementById('btWhy').classList.add('on');
        setTimeout(function () { document.getElementById('btWhy').classList.remove('on'); }, 900);
      } else {
        document.getElementById('btWhy').textContent = '✓ ' + e.why;
        document.getElementById('btWhy').classList.add('on');
        setTimeout(function () { nextEnemy(); }, 620);
      }
    } else {
      sfx('wrong');
      S.miss++; S.shield--; S.wrongFx = 0.4; S.shake = 7; S.flash = 0.4;
      S.enemyProg = clamp(S.enemyProg + 0.42, 0, 1);
      buttons[i].classList.add('wrong');
      floats.push({ txt: '护盾 −1', x: W / 2, y: MECH_Y - 150, t: 1.2, size: 24, c: '#ff8f78' });
      showToast(e.kp || '配平失衡 · 护盾 −1');
      if (S.gear.scan) { for (var k = 0; k < buttons.length; k++) if (k === e.ans) buttons[k].classList.add('scan'); }
      if (S.shield <= 0) { finish(false); return; }
      if (S.enemyProg >= 1) {
        // 敌人逼近撞击，本题判漏，跳下一敌
        showToast('敌机突破防线');
        setTimeout(function () { nextEnemy(); }, 700);
      }
    }
    syncHud();
  }

  function nextEnemy() {
    S.enemyProg = 0;
    S.enemy++;
    if (S.enemy >= 3) { nextWave(); return; }
    renderChoices(S.gear.scan ? curEnemy().ans : -1);
    syncHud();
  }

  function nextWave() {
    if (S.wave + 1 >= WAVES.length) { finish(true); return; }
    S.wave++; S.enemy = 0; S.enemyProg = 0;
    sfx('wave');
    // 歼20 援护空袭：每波开场自动击破第一个敌人
    if (S.gear.airstrike) {
      showToast('歼-20 援护空袭 · 清除首个敌情');
      S.hit++;
      spawnBurst(W / 2 - 300, 190, CYAN);
    }
    showBrief();
  }

  function finish(win) {
    S.ended = true; S.win = win;
    S.phase = 'result';
    if (win) sfx('win'); else sfx('wrong');
    // 保存进度
    try {
      var k = 'fw_battle_v1';
      var save = JSON.parse(localStorage.getItem(k) || '{}');
      if (win) save.cleared = true;
      save.hit = (save.hit || 0) + S.hit;
      localStorage.setItem(k, JSON.stringify(save));
    } catch (e) {}
    var t = document.getElementById('btrTitle');
    t.textContent = win ? '配平战 · 全线击破' : '配平失衡 · 任务失败';
    t.className = win ? 'win' : 'lose';
    document.getElementById('btrSub').textContent = win
      ? '第五章 5.1 等式性质全部 8 波已击破：方程概念、一元一次方程、方程的解、等式性质 1/2 与除数为 0 陷阱。'
      : '护盾归零。回到大厅重配装备（头盔 / 飞行服能加护盾），再来一次。';
    document.getElementById('btrHit').textContent = S.hit;
    document.getElementById('btrMiss').textContent = S.miss;
    document.getElementById('btrWave').textContent = (S.wave + 1) + '/' + WAVES.length;
    elResult.classList.add('on');
    syncHud();
  }

  function fireShots() {
    var tx = slotX(S.enemy), ty = ENEMY_Y + S.enemyProg * 60;
    for (var s = -1; s <= 1; s += 2) {
      shots.push({ x0: W / 2 + s * 60, y0: MECH_Y - 206, x1: tx + s * 8, y1: ty, t: 0 });
    }
  }

  function spawnBurst(x, y, color) {
    for (var i = 0; i < 26; i++) {
      var a = Math.random() * 6.283, sp = rnd(2, 7);
      particles.push({ x: x, y: y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 2, t: rnd(0.4, 0.9), s: rnd(2, 5), c: color });
    }
  }

  function ultFire() {
    if (!S || S.phase !== 'fight' || S.ended || S.paused) return;
    if (S.ult < S.gear.ultMax) { showToast('能量未满，命中敌人充能'); return; }
    S.ult = 0; sfx('ult');
    // 代回检验大招：直接击破当前敌人（相当于用「代入检验」确认）
    var e = curEnemy();
    S.hit++; S.fireT = 0.4; S.hitFx = 0.5;
    document.getElementById('btWhy').textContent = '⚡ 代回检验大招：代入原方程，左右相等 → 命中确认';
    document.getElementById('btWhy').classList.add('on');
    fireShots();
    floats.push({ txt: '代回检验 · 确认命中', x: W / 2, y: ENEMY_Y - 104, t: 1.2, size: 22, c: '#8cf0ff' });
    syncHud();
    setTimeout(function () { nextEnemy(); }, 680);
  }

  /* ---------------- 循环 ---------------- */
  function loop(t) {
    if (!active) return;
    if (!lastFrame) lastFrame = t;
    var dt = Math.min(0.05, (t - lastFrame) / 1000);
    lastFrame = t;

    if (S && !S.paused && S.phase === 'fight' && !S.ended) {
      // 敌人缓慢推进
      if (S.fireT <= 0.12) S.enemyProg = clamp(S.enemyProg + S.gear.enemySpeed * dt * 0.55, 0, 1);
      if (S.enemyProg >= 1) { S.enemyProg = 1; }
    }
    // 炮弹 → 爆炸 → 飘字
    for (var si = shots.length - 1; si >= 0; si--) {
      shots[si].t += dt / 0.17;
      if (shots[si].t >= 1) {
        booms.push({ x: shots[si].x1, y: shots[si].y1, t: 0, dur: 0.5 });
        spawnBurst(shots[si].x1, shots[si].y1, GR);
        spawnBurst(shots[si].x1, shots[si].y1, GOLD);
        shots.splice(si, 1);
      }
    }
    for (var bi = booms.length - 1; bi >= 0; bi--) {
      booms[bi].t += dt;
      if (booms[bi].t >= booms[bi].dur) booms.splice(bi, 1);
    }
    for (var fi = floats.length - 1; fi >= 0; fi--) {
      floats[fi].t -= dt * 1.05; floats[fi].y -= dt * 34;
      if (floats[fi].t <= 0) floats.splice(fi, 1);
    }
    // 衰减特效
    if (S) {
      S.fireT = Math.max(0, S.fireT - dt);
      S.hitFx = Math.max(0, S.hitFx - dt);
      S.flash = Math.max(0, S.flash - dt);
      S.shake = Math.max(0, S.shake - dt * 20);
      S.wrongFx = Math.max(0, S.wrongFx - dt);
    }
    draw();
    rafId = requestAnimationFrame(loop);
  }

  /* ---------------- enter / leave ---------------- */
  function bind() {
    if (bound) return;
    bound = true;
    document.getElementById('btGo').addEventListener('click', function () {
      elBrief.classList.remove('on');
      document.getElementById('btDim').classList.remove('on');
      S.phase = 'fight';
      // 歼20 援护空袭在首波也可触发
      if (S.gear.airstrike && S.wave === 0 && S.enemy === 0) {
        showToast('歼-20 援护空袭 · 清除首个敌情');
        S.hit++;
        spawnBurst(W / 2 - 300, 190, CYAN);
      }
      renderChoices(S.gear.scan ? curEnemy().ans : -1);
      syncHud();
    });
    document.getElementById('btPause').addEventListener('click', function () {
      if (!S) return;
      S.paused = !S.paused;
      this.textContent = S.paused ? '继续' : '暂停';
      document.getElementById('btDim').classList.toggle('on', S.paused);
    });
    document.getElementById('btExit').addEventListener('click', function () {
      var nav = window.__fwShowView || window.showView;
      if (nav) nav('role');
    });
    document.getElementById('btrHall').addEventListener('click', function () {
      var nav = window.__fwShowView || window.showView;
      if (nav) nav('hall');
    });
    document.getElementById('btrRetry').addEventListener('click', function () {
      startBattle();
    });
    document.getElementById('btUlt').addEventListener('click', ultFire);
    document.querySelector('#btReshuffle button').addEventListener('click', function () {
      if (!S || S.phase !== 'fight' || S.ended || S.paused) return;
      if (S.reshuffleLeft <= 0) { showToast('重配次数已用完'); return; }
      S.reshuffleLeft--;
      sfx('wave');
      showToast('重配敌情 · 跳过当前题（不扣护盾）');
      nextEnemy();
      syncHud();
    });
    window.addEventListener('resize', onResize);
  }

  function onResize() { if (active) resize(); }

  function startBattle() {
    newGame();
    elResult.classList.remove('on');
    syncHud();
    showBrief();
  }

  function enter() {
    if (!started) { bind(); started = true; }
    active = true;
    resize();
    startBattle();
    if (rafId) cancelAnimationFrame(rafId);
    lastFrame = 0;
    rafId = requestAnimationFrame(loop);
  }

  function leave() {
    active = false;
    S = null;
    particles = [];
    if (rafId) { cancelAnimationFrame(rafId); rafId = 0; }
    if (elBrief) elBrief.classList.remove('on');
    if (elResult) elResult.classList.remove('on');
    if (elHud) elHud.classList.remove('on');
  }

  /* ---------------- 暴露 ---------------- */
  // 页面加载时立即注入视图 DOM（让 showView 能正确标记 .active）
  inject();
  grab();

  window.FWBattle = {
    enter: enter,
    leave: leave,
    startBattle: startBattle,
    _view: function () { return S ? S.phase : 'idle'; },
    _state: function () {
      if (!S) return { phase: 'idle' };
      return {
        phase: S.phase, wave: S.wave + 1, enemy: S.enemy + 1, shield: S.shield,
        ult: S.ult, hit: S.hit, miss: S.miss, ended: S.ended, win: S.win,
        gear: S.gear.equipped.slice(), enemyProg: Math.round(S.enemyProg * 100) / 100
      };
    }
  };
})();
