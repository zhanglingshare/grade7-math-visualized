/* ============================================================
   第五章 · 一元一次方程 —— 探险家 · 极地前线 · 冰原突围战（5.3 实际问题与一元一次方程）
   战斗范式总纲：「角色决定战斗范式，装备决定数学工具，战斗是方程变形的具象化」
   - 角色：探险家（极地破冰车 + 补给车队）
   - 每一道「实际问题 → 选出正确的方程」= 一次破冰突围：
       同一批物资 / 同一段路 / 同一个总量……找到那个「不变的相等关系」，
       把它写成方程，冰障就碎了；写错，暴风雪逼近，暖量 −1。
   - 8 站 × 3 题 = 24 题，全部选择题按钮 + 手动操作（不做填空题）。
   知识点（人教版 2024 七上 §5.3，不超纲）：
       配套问题 / 工程问题 / 销售盈亏 / 分配有余不足与比例 / 行程（相遇·追及·顺水逆水）/
       年龄·数位·日历 / 图形与公式 / 方案比较·百分率·混合总量
   自包含 IIFE：动态注入 DOM + 样式，自带 WebAudio，读 localStorage['fw_equipped']。
   ============================================================ */
(function () {
  'use strict';

  var W = 1440, H = 810;
  var FZH = '"Noto Sans CJK SC","Noto Sans SC","PingFang SC","Microsoft YaHei",sans-serif';
  var FMONO = '"DejaVu Sans Mono","Liberation Mono","SFMono-Regular",monospace';
  var GOLD = '#f6d596', SILVER = '#E9EDF2', TECH = '#7fb3d5', GR = '#84ffbc';
  var WARN = '#ffb45e', RED = '#ff765f', CYAN = '#6fd6ff', ICE = '#9fe6ff', AUR = '#6cffc9';

  /* ---------------- 8 站 × 3 题 = 24 题 ---------------- */
  var WAVES = [
    {
      name: '配套前线', kp: '5.3 配套问题', tag: 'STATION 01 // 配套前线',
      brief: '零件要配套才能装机。抓住「谁是谁的几倍」——配套比就是相等关系。',
      enemies: [
        { t: '木工作坊：1 名师傅每天做 15 张桌面，1 名徒弟每天做 20 条桌腿。1 张桌面要配 4 条桌腿。共 16 名工人，设 x 名师傅做桌面，其余徒弟做桌腿，做出的桌面和桌腿恰好配套。',
          q: '列方程正确的是？', kp: '桌腿数 = 4 × 桌面数',
          opts: ['4 × 15x = 20(16 − x)', '15x = 4 × 20(16 − x)', '15x = 20(16 − x)', '4 × 20(16 − x) = 15x'], ans: 0,
          why: '1 张桌面配 4 条桌腿 → 桌腿数是桌面数的 4 倍：4 × 15x = 20(16 − x)，解得 x = 4。' },
        { t: '服装厂：1 件上衣配 2 条裤子。每人每天做上衣 20 件或裤子 30 条。共 21 人，设 x 人做上衣，其余做裤子，恰好配套。',
          q: '列方程正确的是？', kp: '裤子数 = 2 × 上衣数',
          opts: ['2 × 20x = 30(21 − x)', '20x = 2 × 30(21 − x)', '20x = 30(21 − x)', '2 × 30(21 − x) = 20x'], ans: 0,
          why: '裤子数是上衣数的 2 倍：2 × 20x = 30(21 − x)，解得 x = 9。' },
        { t: '螺丝车间：每人每天做螺钉 1200 个或螺母 2000 个，1 个螺钉配 2 个螺母。共 22 人，设 x 人做螺钉，其余做螺母，恰好配套。',
          q: '列方程正确的是？', kp: '螺母数 = 2 × 螺钉数',
          opts: ['2 × 1200x = 2000(22 − x)', '1200x = 2 × 2000(22 − x)', '1200x = 2000(22 − x)', '1200(22 − x) = 2000x'], ans: 0,
          why: '1 个螺钉配 2 个螺母 → 螺母数是螺钉数的 2 倍：2000(22 − x) = 2 × 1200x，即 2 × 1200x = 2000(22 − x)，解得 x = 10。' }
      ]
    },
    {
      name: '工程前线', kp: '5.3 工程问题', tag: 'STATION 02 // 工程前线',
      brief: '把总工作量看作 1：甲每天 1/a，乙每天 1/b。各人做的份额加起来，等于 1。',
      enemies: [
        { t: '一条检修线，甲队单独 10 天完成，乙队单独 15 天完成。两队合作 x 天完成。',
          q: '列方程正确的是？', kp: '总工作量 = 1，合作 x 天的份额之和 = 1',
          opts: ['x/10 + x/15 = 1', 'x/10 − x/15 = 1', '10x + 15x = 1', '1/10 + 1/15 = x'], ans: 0,
          why: '把总工作量看作 1：甲每天 1/10，乙每天 1/15，合作 x 天完成：x/10 + x/15 = 1。' },
        { t: '一段冰路，甲队单独 12 天修完，乙队单独 18 天修完。甲先修 3 天后乙队加入，设乙加入后 x 天完成。',
          q: '列方程正确的是？', kp: '甲的 3 天 + 甲乙同做 x 天 = 1',
          opts: ['3/12 + x/12 + x/18 = 1', 'x/12 + x/18 = 1', '3/12 + x/18 = 1', '3/12 + x/12 = 1'], ans: 0,
          why: '甲先做 3 天完成 3/12；之后甲、乙同做 x 天，完成 x/12 + x/18。三部分合起来是 1。' },
        { t: '一项工程，甲单独 20 天，乙单独 30 天。两人合作 6 天后，剩下的由甲单独完成，设甲还需 x 天。',
          q: '列方程正确的是？', kp: '合作 6 天 + 甲再做 x 天 = 1',
          opts: ['6/20 + 6/30 + x/20 = 1', '6/20 + 6/30 + x/30 = 1', '6/20 + x/20 = 1', '6/20 + 6/30 = x'], ans: 0,
          why: '合作 6 天完成 6/20 + 6/30；甲再做 x 天完成 x/20。总量为 1：6/20 + 6/30 + x/20 = 1，解得 x = 10。' }
      ]
    },
    {
      name: '盈亏前线', kp: '5.3 销售盈亏', tag: 'STATION 03 // 盈亏前线',
      brief: '售价 − 进价 = 利润；利润率 = 利润 ÷ 进价。打几折，就是标价乘十分之几。',
      enemies: [
        { t: '一件防寒服进价 x 元，标价 300 元，打 8 折出售，仍可盈利 20%（相对进价）。',
          q: '列方程正确的是？', kp: '利润 = 售价 − 进价 = 进价 × 20%',
          opts: ['300 × 0.8 − x = 0.2x', '300 × 8 − x = 0.2x', '300 × 0.8 − x = 0.2 × 300', '300 × 0.8 + x = 0.2x'], ans: 0,
          why: '售价 300 × 0.8 = 240，利润 240 − x；利润率以进价为基准：240 − x = 0.2x，解得 x = 200。' },
        { t: '商店同时卖出两台取暖器，每台售价 300 元：一台盈利 20%，另一台亏损 20%。设盈利那台的进价为 x 元。',
          q: '列方程正确的是？', kp: '盈利 20%：进价 + 进价 × 20% = 售价',
          opts: ['x + 0.2x = 300', 'x − 0.2x = 300', 'x + 0.2 = 300', '0.2x = 300'], ans: 0,
          why: '盈利 20%：x + 0.2x = 300，得 x = 250；亏损那台 y − 0.2y = 300，得 y = 375。总进价 625 > 总售价 600，亏 25 元。' },
        { t: '小峰按 8 折买了一件装备，比原价少付 24 元。设原价为 x 元。',
          q: '列方程正确的是？', kp: '少付的钱 = 原价 − 折后价',
          opts: ['x − 0.8x = 24', '0.8x = 24', 'x + 0.8x = 24', 'x − 0.8 = 24'], ans: 0,
          why: '少付的是原价的 2 折：x − 0.8x = 24，即 0.2x = 24，x = 120。' }
      ]
    },
    {
      name: '分配前线', kp: '5.3 分配与比例', tag: 'STATION 04 // 分配前线',
      brief: '两种分法，说的是同一批物资；按比例分，就设「一份」为 x。',
      enemies: [
        { t: '给队员分补给：每人 3 包还剩 20 包；每人 4 包则差 25 包。设共有 x 名队员。',
          q: '列方程正确的是？', kp: '两种分法表示同一批补给的总数',
          opts: ['3x + 20 = 4x − 25', '3x − 20 = 4x + 25', '3x + 20 = 4x + 25', '3x − 25 = 4x + 20'], ans: 0,
          why: '两种分法表示的是同一批补给的总数：3x + 20 = 4x − 25，解得 x = 45。' },
        { t: '三支小队共种树 300 棵，甲、乙、丙三队棵数之比为 2 : 3 : 5。设每份为 x 棵。',
          q: '列方程正确的是？', kp: '按比例分配：设一份为 x',
          opts: ['2x + 3x + 5x = 300', '2 + 3 + 5 = 300x', '2x + 3x + 5x = 100', '5x − 2x = 300'], ans: 0,
          why: '三队分别是 2x、3x、5x 棵，合起来 300 棵：10x = 300，x = 30，丙队 150 棵。' },
        { t: '一个长方形的周长是 60 cm，长与宽的比是 3 : 2。设长为 3x cm，宽为 2x cm。',
          q: '列方程正确的是？', kp: '周长 = 2 × (长 + 宽)',
          opts: ['2(3x + 2x) = 60', '3x + 2x = 60', '3x × 2x = 60', '2(3x + 2x) = 120'], ans: 0,
          why: '周长 = 2 × (长 + 宽)：2(3x + 2x) = 60，10x = 60，x = 6，长 18 cm。' }
      ]
    },
    {
      name: '行程前线', kp: '5.3 行程问题', tag: 'STATION 05 // 行程前线',
      brief: '相遇：路程之和 = 总距离；追及：路程之差 = 领先距离；顺水：静水速度 + 水速。',
      enemies: [
        { t: '两站相距 180 km，两队同时相向出发，速度分别为 40 km/h 和 50 km/h。设 x h 后相遇。',
          q: '列方程正确的是？', kp: '相遇：两队路程之和 = 180',
          opts: ['40x + 50x = 180', '50x − 40x = 180', '40x + 50x = 180 × 2', '40 + 50 = 180x'], ans: 0,
          why: '相遇时两队路程加起来正好是 180 km：40x + 50x = 180，x = 2。' },
        { t: '乙在甲前方 24 km，两人同时同向出发。甲 18 km/h，乙 12 km/h。设 x h 后甲追上乙。',
          q: '列方程正确的是？', kp: '追及：甲的路程 − 乙的路程 = 24',
          opts: ['18x − 12x = 24', '18x + 12x = 24', '12x − 18x = 24', '18x − 12x = 180'], ans: 0,
          why: '追上时甲比乙多走 24 km：18x − 12x = 24，x = 4，甲共走 72 km。' },
        { t: '一艘补给船在两码头间往返：顺水航行 3 h，逆水航行 5 h。船在静水中速度 20 km/h，设水流速度为 x km/h。',
          q: '列方程正确的是？', kp: '顺水 = 20 + x，逆水 = 20 − x，两码头距离不变',
          opts: ['3(20 + x) = 5(20 − x)', '3(20 − x) = 5(20 + x)', '3(20 + x) = 5(20 + x)', '3 × 20 = 5(20 − x)'], ans: 0,
          why: '顺水速度 20 + x，逆水速度 20 − x，两码头距离不变：3(20 + x) = 5(20 − x)，x = 5。' }
      ]
    },
    {
      name: '时光前线', kp: '5.3 年龄 · 数位 · 日历', tag: 'STATION 06 // 时光前线',
      brief: '年龄同增同减；两位数 = 10 × 十位 + 个位；横排日历相邻两天相差 1。',
      enemies: [
        { t: '今年父亲 38 岁，儿子 10 岁。设 x 年后父亲的年龄是儿子的 3 倍。',
          q: '列方程正确的是？', kp: 'x 年后：父亲 38 + x，儿子 10 + x',
          opts: ['38 + x = 3(10 + x)', '38 + x = 3 × 10 + x', '38 − x = 3(10 − x)', '3(38 + x) = 10 + x'], ans: 0,
          why: 'x 年后父亲 38 + x 岁，儿子 10 + x 岁：38 + x = 3(10 + x)，x = 4。' },
        { t: '一个两位数，十位上的数字比个位上的数字大 2，两个数字之和是 12。设个位数字为 x。',
          q: '列方程正确的是？', kp: '十位是 x + 2，个位是 x',
          opts: ['(x + 2) + x = 12', 'x + 2 = 12', '10(x + 2) + x = 12', '(x − 2) + x = 12'], ans: 0,
          why: '十位是 x + 2，个位是 x：x + 2 + x = 12，x = 5，十位是 7，这个两位数是 75。' },
        { t: '日历上横排相邻的三个日期之和是 39。设中间的日期为 x。',
          q: '列方程正确的是？', kp: '横排相邻日期相差 1：左 x − 1，右 x + 1',
          opts: ['(x − 1) + x + (x + 1) = 39', 'x + (x + 1) + (x + 2) = 39', 'x + (x + 7) + (x + 14) = 39', '(x − 1) + x + (x + 1) = 39 × 3'], ans: 0,
          why: '横排相邻日期相差 1：左边 x − 1，右边 x + 1，和是 39，3x = 39，x = 13。' }
      ]
    },
    {
      name: '建造前线', kp: '5.3 图形与公式', tag: 'STATION 07 // 建造前线',
      brief: '把图形的周长、面积公式翻译成方程；靠墙围栏要看清「哪条边不用围」。',
      enemies: [
        { t: '一个长方形冰场的长比宽多 3 m，周长是 26 m。设宽为 x m。',
          q: '列方程正确的是？', kp: '长 = x + 3，周长 = 2(长 + 宽)',
          opts: ['2(x + x + 3) = 26', 'x + (x + 3) = 26', '2x + 3 = 26', '2(x + x + 3) = 13'], ans: 0,
          why: '长是 x + 3，周长 2(x + x + 3) = 26，x = 5，长 8 m。' },
        { t: '一个梯形上底 3 cm，下底 x cm，高 4 cm，面积 16 cm²。',
          q: '列方程正确的是？', kp: '梯形面积 = (上底 + 下底) × 高 ÷ 2',
          opts: ['(3 + x) × 4 ÷ 2 = 16', '(3 + x) × 4 = 16', '3x × 4 ÷ 2 = 16', '(3 + x) × 2 = 16'], ans: 0,
          why: '梯形面积 = (上底 + 下底) × 高 ÷ 2：(3 + x) × 4 ÷ 2 = 16，x = 5。' },
        { t: '用 26 m 长的栅栏靠墙围一个长方形羊圈，长边靠墙。宽为 x m，长比宽多 2 m。',
          q: '列方程正确的是？', kp: '一条长靠墙：栅栏 = 2 条宽 + 1 条长',
          opts: ['2x + (x + 2) = 26', '2(x + x + 2) = 26', 'x + (x + 2) = 26', '2x + 2(x + 2) = 26'], ans: 0,
          why: '一条长靠墙，栅栏只围两条宽和一条长：2x + (x + 2) = 26，x = 8，长 10 m。' }
      ]
    },
    {
      name: '终局前线 · 综合决策', kp: '5.3 方案 · 百分率 · 混合', tag: 'STATION 08 // 终局前线', boss: true,
      brief: '最后的冰封堡垒：方案比较、百分率、两种物资的总量——三道综合题，破冰即通关。',
      enemies: [
        { t: '两种通讯套餐：A 月租 20 元，每分钟 0.1 元；B 无月租，每分钟 0.2 元。设每月通话 x 分钟，两种套餐费用相等。',
          q: '列方程正确的是？', kp: 'A 费用 = 20 + 0.1x，B 费用 = 0.2x',
          opts: ['20 + 0.1x = 0.2x', '0.1x = 20 + 0.2x', '20 + 0.2x = 0.1x', '20x + 0.1 = 0.2x'], ans: 0,
          why: 'A 费用 20 + 0.1x，B 费用 0.2x，相等：20 + 0.1x = 0.2x，x = 200。少于 200 分钟选 B，多于 200 分钟选 A。' },
        { t: '去年用水 x 吨，今年比去年节约 15%，今年用水 340 吨。',
          q: '列方程正确的是？', kp: '今年 = 去年 × (1 − 15%)',
          opts: ['(1 − 0.15)x = 340', '(1 + 0.15)x = 340', '0.15x = 340', 'x − 0.15 = 340'], ans: 0,
          why: '节约 15% 就是去年的 (1 − 15%)：(1 − 0.15)x = 340，x = 400。' },
        { t: '补给站有 A、B 两种燃料共 120 桶：A 种每桶 30 升，B 种每桶 20 升，一共 3200 升。设 A 种 x 桶。',
          q: '列方程正确的是？', kp: 'A 种升数 + B 种升数 = 3200，B 种有 (120 − x) 桶',
          opts: ['30x + 20(120 − x) = 3200', '30x + 20x = 3200', '30(120 − x) + 20x = 3200', '30x + 20(120 − x) = 120'], ans: 0,
          why: 'A 种 x 桶，B 种 120 − x 桶，总升数 3200：30x + 20(120 − x) = 3200，10x = 800，x = 80。' }
      ]
    }
  ];

  /* ---------------- 装备联动 ---------------- */
  var GEAR_EFFECT = {
    helmet:   { name: '星尘头盔',    role: '防护 +2 → 暖量 +2',            apply: function (p) { p.shield += 2; } },
    suit:     { name: '轨道飞行服',  role: '耐力 +3 → 暖量 +3',            apply: function (p) { p.shield += 3; } },
    backpack: { name: '远征背包',    role: '负重 +2 → 可重选 2 次补给路线',  apply: function (p) { p.reshuffle += 2; } },
    scanner:  { name: '光谱扫描仪',  role: '探测 +3 → 高亮正确方程',        apply: function (p) { p.scan = true; } },
    nav:      { name: '星图导航仪',  role: '导航 +2 → 暴风雪逼近速度 −20%',  apply: function (p) { p.enemySpeed *= 0.8; } },
    tool:     { name: '工程机械臂',  role: '建造 +4 → 破冰伤害 +1（Boss 破甲）', apply: function (p) { p.damage += 1; } },
    core:     { name: '能源核心',    role: '能源 +5 → 热能槽上限 +5',        apply: function (p) { p.ultMax += 5; } },
    j20:      { name: '歼-20 验证机', role: '航程 +300 → 每站开场空投补给',   apply: function (p) { p.airstrike = true; } }
  };

  function loadGear() {
    var p = { shield: 3, reshuffle: 0, scan: false, enemySpeed: 1.0, damage: 1, ultMax: 5, airstrike: false, equipped: [] };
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
    if (document.getElementById('explorerView')) { view = document.getElementById('explorerView'); return; }
    var style = document.createElement('style');
    style.textContent = [
      "body[data-view=\"explorer\"] .topbar,body[data-view=\"explorer\"] .dock{display:none}",
      ".v-explorer{background:#04101c;overflow:hidden;font-family:" + FZH + ";color:" + SILVER + "}",
      ".v-explorer canvas{position:absolute;inset:0;width:100%;height:100%;display:block;touch-action:none;user-select:none;-webkit-user-select:none}",
      ".ex-stage{position:absolute;left:0;top:0;width:" + W + "px;height:" + H + "px;transform-origin:0 0;z-index:2;font-family:" + FZH + ";color:" + SILVER + ";-webkit-font-smoothing:antialiased;pointer-events:none}",
      ".ex-stage *{pointer-events:auto}",
      ".ex-dim{position:absolute;inset:0;background:radial-gradient(ellipse 62% 58% at 50% 46%,rgba(3,12,22,.82) 0%,rgba(4,16,28,.55) 55%,rgba(2,8,14,.45) 100%);opacity:0;transition:opacity .28s;pointer-events:none}",
      ".ex-dim.on{opacity:1}",
      ".ex-btnrow{position:absolute;left:28px;top:18px;display:flex;gap:10px;pointer-events:auto}",
      ".ex-btn{height:34px;padding:0 14px;border:1px solid rgba(120,220,200,.35);background:rgba(6,18,28,.62);color:" + SILVER + ";font-size:11.5px;letter-spacing:.18em;cursor:pointer;transition:.15s}",
      ".ex-btn:hover{border-color:" + AUR + ";color:" + AUR + "}",
      ".ex-hud{position:absolute;left:28px;right:28px;top:64px;display:flex;align-items:center;gap:18px;pointer-events:none}",
      ".ex-tag{font-size:12px;letter-spacing:.22em;color:" + AUR + ";opacity:.95}",
      ".ex-wave{font-size:17px;font-weight:650;letter-spacing:.06em;margin-top:2px}",
      ".ex-kp{flex:1;text-align:center;font-size:12px;letter-spacing:.1em;color:rgba(233,237,242,.62)}",
      ".ex-heat{display:flex;align-items:center;gap:8px;font-size:13px;letter-spacing:.08em}",
      ".ex-heat b{color:" + GR + ";font-variant-numeric:tabular-nums;min-width:22px;text-align:right}",
      ".ex-ult{display:flex;align-items:center;gap:8px;font-size:12px;letter-spacing:.08em;color:" + CYAN + ";cursor:pointer}",
      ".ex-ult .bar{width:120px;height:6px;background:rgba(8,20,30,.72);border:1px solid rgba(111,214,255,.3);overflow:hidden}",
      ".ex-ult .bar i{display:block;height:100%;background:" + CYAN + ";width:0;transition:width .2s}",
      ".ex-ult.ready{animation:exPulse 1s infinite}",
      "@keyframes exPulse{0%,100%{filter:none}50%{filter:drop-shadow(0 0 8px rgba(111,214,255,.85))}}",
      ".ex-gear{position:absolute;right:28px;top:106px;display:flex;flex-direction:column;gap:5px;align-items:flex-end;pointer-events:none}",
      ".ex-gear span{font-size:11px;letter-spacing:.06em;color:rgba(233,237,242,.55)}",
      ".ex-gear span b{color:" + GOLD + ";font-weight:600}",
      ".ex-panel{position:absolute;left:50%;bottom:26px;transform:translateX(-50%);width:min(1040px,92%);pointer-events:auto}",
      ".ex-panel::before{content:\"\";position:absolute;inset:0;background:rgba(5,15,25,.84);border:1px solid rgba(111,214,255,.24);backdrop-filter:blur(8px)}",
      ".ex-case{position:relative;padding:16px 26px 4px;font-size:16.5px;line-height:1.62;color:rgba(233,237,242,.95);letter-spacing:.01em}",
      ".ex-case b{color:" + GOLD + ";font-weight:600}",
      ".ex-q{position:relative;padding:6px 26px 12px;font-size:15px;line-height:1.5;color:" + GOLD + ";font-weight:600}",
      ".ex-q .kp{display:inline;margin-left:10px;font-size:12px;font-weight:400;color:" + TECH + ";letter-spacing:.04em}",
      ".ex-choices{position:relative;display:grid;grid-template-columns:1fr 1fr;gap:9px;padding:0 22px 18px}",
      ".ex-opt{position:relative;min-height:54px;padding:6px 12px 6px 40px;border:1px solid rgba(111,214,255,.30);background:rgba(8,22,34,.68);color:" + SILVER + ";font-family:" + FMONO + ";font-size:18px;font-weight:600;letter-spacing:.01em;cursor:pointer;transition:.15s;display:flex;align-items:center;justify-content:center;text-align:center}",
      ".ex-opt:hover{border-color:" + GOLD + ";color:" + GOLD + ";background:rgba(14,30,44,.88)}",
      ".ex-opt .k{position:absolute;left:12px;top:50%;transform:translateY(-50%);font-size:11px;color:" + AUR + ";letter-spacing:.08em;font-family:" + FZH + "}",
      ".ex-opt.scan{border-color:" + GR + ";box-shadow:0 0 0 1px rgba(132,255,188,.5),0 0 18px rgba(132,255,188,.25)}",
      ".ex-opt.wrong{animation:exShake .35s;border-color:" + RED + ";background:rgba(66,18,20,.55)}",
      ".ex-opt.right{animation:exHit .4s;border-color:" + GR + ";background:rgba(10,52,34,.62);color:" + GR + "}",
      "@keyframes exShake{0%,100%{transform:translateX(0)}25%{transform:translateX(-8px)}75%{transform:translateX(8px)}}",
      "@keyframes exHit{0%{transform:scale(1)}40%{transform:scale(1.04)}100%{transform:scale(1)}}",
      ".ex-why{position:relative;display:none;padding:0 22px 14px;font-size:13px;line-height:1.55;color:rgba(132,255,188,.88)}",
      ".ex-why.on{display:block}",
      ".ex-reshuffle{position:relative;display:none;text-align:center;padding:0 22px 12px}",
      ".ex-reshuffle.on{display:block}",
      ".ex-reshuffle button{height:34px;padding:0 18px;border:1px solid rgba(111,214,255,.4);background:rgba(10,20,30,.5);color:" + CYAN + ";font-size:12px;letter-spacing:.1em;cursor:pointer;transition:.15s}",
      ".ex-reshuffle button:hover{border-color:" + CYAN + ";background:rgba(111,214,255,.08)}",
      ".ex-toast{position:absolute;left:50%;top:122px;transform:translateX(-50%);font-size:14px;letter-spacing:.06em;color:" + WARN + ";opacity:0;transition:opacity .2s;pointer-events:none;text-shadow:0 0 12px rgba(0,0,0,.8)}",
      ".ex-toast.on{opacity:1}",
      ".ex-brief{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;opacity:0;visibility:hidden;transition:.28s;pointer-events:none}",
      ".ex-brief.on{opacity:1;visibility:visible;pointer-events:auto}",
      ".ex-brief .box{position:relative;width:min(680px,80%);padding:32px 38px;background:rgba(5,15,25,.9);border:1px solid rgba(111,214,255,.32);text-align:center}",
      ".ex-brief .box::before,.ex-brief .box::after{content:\"\";position:absolute;width:18px;height:18px;border:1px solid " + AUR + "}",
      ".ex-brief .box::before{left:-1px;top:-1px;border-right:0;border-bottom:0}",
      ".ex-brief .box::after{right:-1px;bottom:-1px;border-left:0;border-top:0}",
      ".ex-brief .k{font-size:12px;letter-spacing:.28em;color:" + AUR + "}",
      ".ex-brief h2{font-size:26px;font-weight:700;letter-spacing:.04em;margin:12px 0 8px;color:" + GOLD + "}",
      ".ex-brief p{font-size:14.5px;line-height:1.75;color:rgba(233,237,242,.82);margin:0 0 20px}",
      ".ex-brief .kp{font-size:12px;color:" + TECH + ";letter-spacing:.08em;margin-bottom:20px}",
      ".ex-brief .go{height:46px;padding:0 34px;border:1px solid " + GOLD + ";background:rgba(217,181,120,.08);color:" + GOLD + ";font-size:14px;letter-spacing:.2em;cursor:pointer;transition:.15s}",
      ".ex-brief .go:hover{background:rgba(217,181,120,.18)}",
      ".ex-result{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;opacity:0;visibility:hidden;transition:.28s;pointer-events:none}",
      ".ex-result.on{opacity:1;visibility:visible;pointer-events:auto}",
      ".ex-result .box{position:relative;width:min(560px,82%);padding:36px 40px;background:rgba(5,15,25,.92);border:1px solid rgba(111,214,255,.3);text-align:center}",
      ".ex-result .k{font-size:12px;letter-spacing:.28em;color:" + AUR + "}",
      ".ex-result h2{font-size:24px;font-weight:700;letter-spacing:.04em;margin:12px 0 6px}",
      ".ex-result h2.win{color:" + GR + "}.ex-result h2.lose{color:" + RED + "}",
      ".ex-result .sub{font-size:13.5px;line-height:1.7;color:rgba(233,237,242,.78);margin:0 0 18px}",
      ".ex-result .stats{display:flex;justify-content:center;gap:26px;margin-bottom:22px}",
      ".ex-result .stats div{text-align:center}",
      ".ex-result .stats b{display:block;font-size:26px;font-variant-numeric:tabular-nums;color:" + GOLD + "}",
      ".ex-result .stats span{font-size:11px;letter-spacing:.14em;color:rgba(233,237,242,.6)}",
      ".ex-result .btns{display:flex;gap:12px;justify-content:center}",
      ".ex-result .btn{height:42px;padding:0 26px;border:1px solid rgba(111,214,255,.4);background:rgba(10,24,36,.7);color:" + SILVER + ";font-size:13px;letter-spacing:.14em;cursor:pointer;transition:.15s}",
      ".ex-result .btn:hover{border-color:" + GOLD + ";color:" + GOLD + "}",
      ".ex-result .btn.primary{border-color:" + GOLD + ";background:rgba(217,181,120,.1);color:" + GOLD + "}",
      ".ex-rotate{position:absolute;inset:0;z-index:60;display:none;align-items:center;justify-content:center;background:rgba(3,10,18,.96);pointer-events:auto;text-align:center}",
      ".ex-rotate.on{display:flex}",
      ".ex-rotate .ic{font-size:54px;margin-bottom:16px}",
      ".ex-rotate p{font-size:15px;letter-spacing:.14em;line-height:2;color:rgba(233,237,242,.88)}"
    ].join('\n');
    document.head.appendChild(style);

    var sec = document.createElement('section');
    sec.className = 'v-view v-explorer';
    sec.dataset.view = 'explorer';
    sec.id = 'explorerView';
    sec.innerHTML =
      '<canvas id="exCv"></canvas>' +
      '<div class="ex-stage" id="exStage">' +
        '<div class="ex-dim" id="exDim"></div>' +
        '<div class="ex-btnrow">' +
          '<button class="ex-btn" id="exPause" type="button">暂停</button>' +
          '<button class="ex-btn" id="exExit" type="button">‹ 返回</button>' +
        '</div>' +
        '<div class="ex-hud">' +
          '<div><div class="ex-tag">EXPLORER // 极地前线 · 冰原突围战</div><div class="ex-wave" id="exWave">第 1 / 8 站</div></div>' +
          '<div class="ex-kp" id="exKp"></div>' +
          '<div class="ex-heat">暖量 <b id="exShield">3</b></div>' +
          '<div class="ex-ult" id="exUlt"><span>热能冲击</span><span class="bar"><i id="exUltBar"></i></span></div>' +
        '</div>' +
        '<div class="ex-gear" id="exGear"></div>' +
        '<div class="ex-panel" id="exPanel">' +
          '<div class="ex-case" id="exCase"></div>' +
          '<div class="ex-q" id="exQ"></div>' +
          '<div class="ex-why" id="exWhy"></div>' +
          '<div class="ex-choices" id="exChoices"></div>' +
          '<div class="ex-reshuffle" id="exReshuffle"><button type="button">↻ 重选补给路线 · 剩余 <b id="exReCount">0</b> 次</button></div>' +
        '</div>' +
        '<div class="ex-toast" id="exToast"></div>' +
        '<div class="ex-rotate" id="exRotate"><div><div class="ic">🔄</div><p>请将设备横屏<br>体验极地前线突围战</p></div></div>' +
        '<div class="ex-brief" id="exBrief"><div class="box">' +
          '<div class="k" id="exbK"></div><h2 id="exbName"></h2>' +
          '<p id="exbBrief"></p><div class="kp" id="exbKp"></div>' +
          '<button class="go" id="exGo" type="button">推进到站 →</button>' +
        '</div></div>' +
        '<div class="ex-result" id="exResult"><div class="box">' +
          '<div class="k">EXPEDITION REPORT</div><h2 id="exrTitle"></h2>' +
          '<p class="sub" id="exrSub"></p><div class="stats">' +
            '<div><b id="exrHit">0</b><span>破冰</span></div>' +
            '<div><b id="exrMiss">0</b><span>失温</span></div>' +
            '<div><b id="exrWave">0</b><span>站点</span></div>' +
          '</div><div class="btns">' +
            '<button class="btn" id="exrHall" type="button">返回大厅</button>' +
            '<button class="btn primary" id="exrRetry" type="button">再来一次</button>' +
          '</div>' +
        '</div></div>' +
      '</div>';
    document.body.appendChild(sec);
    view = sec;
  }

  function grab() {
    cv = document.getElementById('exCv'); ctx = cv.getContext('2d');
    stageEl = document.getElementById('exStage');
    elBrief = document.getElementById('exBrief'); elResult = document.getElementById('exResult');
    elChoices = document.getElementById('exChoices'); elWhy = document.getElementById('exWhy');
  }

  /* ---------------- 状态 ---------------- */
  var S = null;
  var shards = [], rings = [], floats = [];
  var STATIONS = [[132, 428], [322, 332], [506, 424], [684, 300], [860, 410], [1036, 306], [1186, 426], [1300, 300]];

  function clamp(v, a, b) { return v < a ? a : (v > b ? b : v); }
  function rnd(a, b) { return a + Math.random() * (b - a); }

  function newGame() {
    S = {
      phase: 'brief', paused: false,
      wave: 0, enemy: 0,
      gear: loadGear(),
      shield: 0, ult: 0, hit: 0, miss: 0,
      enemyProg: 0, enemySpeedBase: 0.06, enemyHp: 1,
      reshuffleLeft: 0,
      fireT: 0, hitFx: 0, wrongFx: 0, shake: 0, flash: 0,
      ended: false, win: false
    };
    S.shield = S.gear.shield;
    S.reshuffleLeft = S.gear.reshuffle;
    shards = []; rings = []; floats = [];
  }

  function curWave() { return WAVES[S.wave]; }
  function curEnemy() { return WAVES[S.wave].enemies[S.enemy]; }

  /* ---------------- 音效 ---------------- */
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
      if (name === 'hit') { tone(880, 1568, 0.16, 'triangle', 0.13); noiseBurst(0.24, 0.14, 3200, 500); }
      else if (name === 'wrong') { tone(180, 100, 0.22, 'square', 0.08); noiseBurst(0.3, 0.09, 700, 200); }
      else if (name === 'win') { tone(523, 523, 0.12, 'sine', 0.14); tone(784, 1046, 0.3, 'sine', 0.13, 0.09); }
      else if (name === 'wave') { tone(587, 880, 0.14, 'sine', 0.14); tone(880, 1175, 0.2, 'sine', 0.1, 0.08); }
      else if (name === 'ult') { tone(392, 1568, 0.5, 'sine', 0.14); tone(784, 1568, 0.5, 'sine', 0.1, 0.08); }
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
    var rot = document.getElementById('exRotate');
    if (rot) rot.classList.toggle('on', vh > vw * 1.08);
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

  function hexPath(c, x, y, r) {
    c.beginPath();
    for (var i = 0; i < 6; i++) {
      var a = Math.PI / 6 + i * Math.PI / 3;
      var px = x + Math.cos(a) * r, py = y + Math.sin(a) * r;
      if (i === 0) c.moveTo(px, py); else c.lineTo(px, py);
    }
    c.closePath();
  }

  function drawBg(t) {
    // 极夜冰原底色
    var g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, '#05121f');
    g.addColorStop(0.45, '#0a2438');
    g.addColorStop(1, '#061826');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);

    // 极光
    ctx.save();
    for (var a = 0; a < 3; a++) {
      var col = a === 0 ? '108,255,201' : (a === 1 ? '111,214,255' : '160,140,255');
      var ag = ctx.createLinearGradient(0, 86, 0, 250 + a * 20);
      ag.addColorStop(0, 'rgba(' + col + ',0)');
      ag.addColorStop(0.45, 'rgba(' + col + ',' + (0.14 - a * 0.03).toFixed(3) + ')');
      ag.addColorStop(1, 'rgba(' + col + ',0)');
      ctx.fillStyle = ag;
      ctx.beginPath();
      ctx.moveTo(0, 130 + a * 18);
      for (var x = 0; x <= W; x += 30) {
        ctx.lineTo(x, 138 + a * 22 + Math.sin(x / (190 + a * 40) + t / (2600 + a * 700) + a) * (26 + a * 8));
      }
      ctx.lineTo(W, 300); ctx.lineTo(0, 300); ctx.closePath(); ctx.fill();
    }
    ctx.restore();

    // 冰原地形等高线
    ctx.strokeStyle = 'rgba(160,220,255,0.07)';
    ctx.lineWidth = 1.2;
    for (var k = 0; k < 7; k++) {
      ctx.beginPath();
      for (var x2 = 0; x2 <= W; x2 += 24) {
        var y = 190 + k * 48 + Math.sin(x2 / 210 + k * 1.7) * 20 + Math.sin(x2 / 77 + k) * 6;
        if (x2 === 0) ctx.moveTo(x2, y); else ctx.lineTo(x2, y);
      }
      ctx.stroke();
    }
    // 冰裂纹
    ctx.strokeStyle = 'rgba(180,235,255,0.13)';
    ctx.lineWidth = 1.5;
    var cracks = [[[60, 250], [120, 280], [150, 262], [210, 300]], [[420, 200], [470, 232], [520, 208], [560, 240]], [[760, 350], [810, 372], [860, 348], [900, 380]], [[1060, 200], [1120, 230], [1170, 206], [1230, 250]], [[240, 440], [300, 470], [340, 450]], [[960, 300], [1000, 330], [1050, 310]]];
    cracks.forEach(function (cr) {
      ctx.beginPath(); cr.forEach(function (p, i) { if (i === 0) ctx.moveTo(p[0], p[1]); else ctx.lineTo(p[0], p[1]); }); ctx.stroke();
    });

    // 飘雪
    for (var s = 0; s < 88; s++) {
      var sx = (s * 173.7 + t / 18 * (1 + (s % 3) * 0.4)) % W;
      var sy = (s * 97.3 + t / 12 * (0.6 + (s % 5) * 0.25)) % (H - 250);
      var al = 0.12 + 0.3 * ((s % 4) / 4);
      ctx.fillStyle = 'rgba(220,245,255,' + al.toFixed(3) + ')';
      var sz = 1.4 + (s % 3) * 0.7;
      ctx.fillRect(sx, 90 + sy, sz, sz);
    }
  }

  function drawRoute(t) {
    // 行进路线
    ctx.save();
    ctx.lineWidth = 4;
    ctx.setLineDash([12, 12]);
    ctx.lineDashOffset = -t / 40;
    for (var i = 0; i < STATIONS.length - 1; i++) {
      var a = STATIONS[i], b = STATIONS[i + 1];
      ctx.strokeStyle = i < S.wave ? 'rgba(132,255,188,0.75)' : 'rgba(111,214,255,0.28)';
      ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke();
    }
    ctx.restore();
  }

  function drawStations(t) {
    for (var i = 0; i < STATIONS.length; i++) {
      var sx = STATIONS[i][0], sy = STATIONS[i][1];
      var passed = i < S.wave;
      var cur = i === S.wave;
      ctx.save();
      // 外圈光晕
      if (cur) {
        var pr = 46 + 8 * Math.sin(t / 260);
        var hg = ctx.createRadialGradient(sx, sy, 18, sx, sy, pr + 26);
        hg.addColorStop(0, 'rgba(111,214,255,0.35)');
        hg.addColorStop(1, 'rgba(111,214,255,0)');
        ctx.fillStyle = hg; ctx.beginPath(); ctx.arc(sx, sy, pr + 26, 0, 6.283); ctx.fill();
      }
      hexPath(ctx, sx, sy, cur ? 34 : 27);
      ctx.fillStyle = passed ? 'rgba(18,60,48,0.9)' : (cur ? 'rgba(16,48,72,0.95)' : 'rgba(10,28,42,0.85)');
      ctx.fill();
      ctx.lineWidth = cur ? 2.6 : 1.4;
      ctx.strokeStyle = passed ? 'rgba(132,255,188,0.85)' : (cur ? 'rgba(246,213,150,0.95)' : 'rgba(111,214,255,0.4)');
      ctx.stroke();
      // 编号
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.font = '700 ' + (cur ? 22 : 18) + 'px ' + FMONO;
      ctx.fillStyle = passed ? 'rgba(132,255,188,0.95)' : (cur ? '#f6d596' : 'rgba(233,237,242,0.55)');
      ctx.fillText(passed ? '✓' : String(i + 1), sx, sy + 1);
      // 站名
      ctx.font = '600 13px ' + FZH;
      ctx.fillStyle = cur ? 'rgba(246,213,150,0.95)' : 'rgba(233,237,242,0.5)';
      ctx.fillText(WAVES[i].name.split(' · ')[0], sx, sy + (cur ? 54 : 46));
      // 冰障进度（本站 3 题）
      if (cur) {
        for (var p = 0; p < 3; p++) {
          var bx = sx - 22 + p * 22, by = sy - 52;
          ctx.save();
          ctx.translate(bx, by); ctx.rotate(Math.PI / 4);
          ctx.fillStyle = p < S.enemy ? 'rgba(120,140,160,0.35)' : '#9fe6ff';
          ctx.shadowColor = p < S.enemy ? 'transparent' : 'rgba(111,214,255,0.9)';
          ctx.shadowBlur = p < S.enemy ? 0 : 10;
          ctx.fillRect(-6, -6, 12, 12);
          ctx.restore();
        }
      }
      ctx.restore();
    }
  }

  // 破冰车（俯视）
  function drawRover(t) {
    var st = STATIONS[S.wave];
    var rx = st[0], ry = st[1] + 96;
    var bob = Math.sin(t / 520) * 2;
    ctx.save();
    ctx.translate(rx, ry + bob);
    // 车灯光束
    var lg = ctx.createLinearGradient(0, -22, 0, -76);
    lg.addColorStop(0, 'rgba(255,240,190,0.28)'); lg.addColorStop(1, 'rgba(255,240,190,0)');
    ctx.fillStyle = lg;
    ctx.beginPath(); ctx.moveTo(-14, -22); ctx.lineTo(-30, -76); ctx.lineTo(30, -76); ctx.lineTo(14, -22); ctx.closePath(); ctx.fill();
    // 履带
    ctx.fillStyle = '#0c1722';
    roundRect(ctx, -34, -22, 12, 46, 4); ctx.fill();
    roundRect(ctx, 22, -22, 12, 46, 4); ctx.fill();
    ctx.strokeStyle = 'rgba(140,200,230,0.35)'; ctx.lineWidth = 1;
    for (var i = -16; i < 20; i += 8) { ctx.beginPath(); ctx.moveTo(-34, i); ctx.lineTo(-22, i); ctx.stroke(); ctx.beginPath(); ctx.moveTo(22, i); ctx.lineTo(34, i); ctx.stroke(); }
    // 车身
    var bg = ctx.createLinearGradient(0, -24, 0, 26);
    bg.addColorStop(0, '#5f88a8'); bg.addColorStop(0.5, '#2d4a66'); bg.addColorStop(1, '#182c40');
    ctx.fillStyle = bg;
    roundRect(ctx, -24, -24, 48, 48, 8); ctx.fill();
    ctx.strokeStyle = 'rgba(160,220,250,0.75)'; ctx.lineWidth = 1.5; ctx.stroke();
    // 挡风玻璃
    ctx.fillStyle = 'rgba(150,230,255,0.85)';
    roundRect(ctx, -15, -16, 30, 10, 3); ctx.fill();
    // 车顶灯
    ctx.fillStyle = (Math.floor(t / 400) % 2 === 0) ? '#ffb45e' : 'rgba(255,180,94,0.3)';
    ctx.beginPath(); ctx.arc(0, 6, 5, 0, 6.283); ctx.fill();
    // 小旗（身份：探险家）
    ctx.strokeStyle = '#8fb2cc'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(20, -20); ctx.lineTo(20, -50); ctx.stroke();
    ctx.fillStyle = AUR;
    ctx.beginPath(); ctx.moveTo(20, -50); ctx.lineTo(38, -44); ctx.lineTo(20, -38); ctx.closePath(); ctx.fill();
    ctx.restore();
  }

  // 当前题目的冰障（在站点与车之间）
  function drawIceWall(t) {
    var st = STATIONS[S.wave];
    var ix = st[0], iy = st[1] + 50;
    var hp = S.enemyHp;
    if (S.phase !== 'fight' || S.ended) return;
    ctx.save();
    ctx.translate(ix, iy);
    // 冰晶簇
    for (var k = 0; k < 3; k++) {
      var ang = -0.5 + k * 0.5;
      var hgt = 26 + (k === 1 ? 10 : 0);
      ctx.save(); ctx.rotate(ang);
      ctx.fillStyle = 'rgba(140,225,255,' + (0.5 + 0.25 * Math.sin(t / 300 + k)).toFixed(3) + ')';
      ctx.beginPath(); ctx.moveTo(0, 12); ctx.lineTo(-8, 0); ctx.lineTo(0, -hgt); ctx.lineTo(8, 0); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = 'rgba(220,250,255,0.85)'; ctx.lineWidth = 1.2; ctx.stroke();
      ctx.restore();
    }
    ctx.restore();
  }

  function drawFx() {
    for (var i = 0; i < shards.length; i++) {
      var p = shards[i];
      ctx.save(); ctx.globalAlpha = clamp(p.t, 0, 1);
      ctx.translate(p.x, p.y); ctx.rotate(p.a);
      ctx.fillStyle = p.c;
      ctx.beginPath(); ctx.moveTo(0, -p.s); ctx.lineTo(p.s * 0.7, 0); ctx.lineTo(0, p.s); ctx.lineTo(-p.s * 0.7, 0); ctx.closePath(); ctx.fill();
      ctx.restore();
    }
    for (var j = 0; j < rings.length; j++) {
      var b = rings[j]; var k = clamp(b.t / b.dur, 0, 1);
      var r = 10 + k * 84;
      ctx.save();
      ctx.globalAlpha = (1 - k) * 0.9;
      ctx.strokeStyle = '#9fe6ff'; ctx.lineWidth = 3.5 * (1 - k) + 1;
      ctx.beginPath(); ctx.arc(b.x, b.y, r, 0, 6.283); ctx.stroke();
      ctx.globalAlpha = (1 - k) * 0.45;
      ctx.strokeStyle = '#84ffbc'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(b.x, b.y, r * 0.62, 0, 6.283); ctx.stroke();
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
    if (S.flash > 0) { ctx.fillStyle = 'rgba(255,110,100,' + clamp(S.flash, 0, 0.4) + ')'; ctx.fillRect(0, 0, W, H); }
    if (S.hitFx > 0) { ctx.fillStyle = 'rgba(140,240,255,' + clamp(S.hitFx, 0, 0.2) + ')'; ctx.fillRect(0, 0, W, H); }
  }

  function draw() {
    if (!ctx || !S) return;
    var t = Date.now();
    drawBg(t);
    drawRoute(t);
    drawStations(t);
    drawIceWall(t);
    drawRover(t);
    drawFx();
    drawFlash();
  }

  /* ---------------- UI 更新 ---------------- */
  function syncHud() {
    if (!S) return;
    document.getElementById('exWave').textContent = '第 ' + (S.wave + 1) + ' / ' + WAVES.length + ' 站';
    document.getElementById('exKp').textContent = curWave().kp;
    document.getElementById('exShield').textContent = S.shield;
    var uEl = document.getElementById('exUlt');
    document.getElementById('exUltBar').style.width = (clamp(S.ult / S.gear.ultMax, 0, 1) * 100) + '%';
    uEl.classList.toggle('ready', S.ult >= S.gear.ultMax);
    var g = document.getElementById('exGear');
    if (g) {
      var html = S.gear.equipped.map(function (n) { return '<span><b>' + n + '</b></span>'; }).join('');
      g.innerHTML = '<span style="letter-spacing:.14em;opacity:.7">已装载数学工具</span>' + html;
    }
  }

  function renderChoices(scanIdx) {
    var e = curEnemy();
    if (!e) return;
    document.getElementById('exCase').innerHTML = e.t;
    document.getElementById('exQ').innerHTML = e.q + '<span class="kp">' + (e.kp || '') + '</span>';
    elWhy.classList.remove('on'); elWhy.textContent = '';
    S.enemyHp = curWave().boss ? 2 : 1;
    var re = document.getElementById('exReshuffle');
    if (re) {
      var hasRe = S.reshuffleLeft > 0;
      re.classList.toggle('on', hasRe);
      if (hasRe) document.getElementById('exReCount').textContent = S.reshuffleLeft;
    }
    elChoices.innerHTML = '';
    e.opts.forEach(function (o, i) {
      var b = document.createElement('button');
      b.className = 'ex-opt' + (scanIdx === i ? ' scan' : '');
      b.type = 'button';
      b.innerHTML = '<span class="k">' + String.fromCharCode(65 + i) + '</span><span>' + o + '</span>';
      b.addEventListener('click', function () { answer(i); });
      elChoices.appendChild(b);
    });
  }

  function showToast(msg) {
    var el = document.getElementById('exToast');
    el.textContent = msg; el.classList.add('on');
    clearTimeout(msgTimer);
    msgTimer = setTimeout(function () { el.classList.remove('on'); }, 1500);
  }

  function showBrief() {
    var w = curWave();
    document.getElementById('exbK').textContent = w.tag + ' · ' + w.kp;
    document.getElementById('exbName').textContent = w.name;
    document.getElementById('exbBrief').textContent = w.brief;
    document.getElementById('exbKp').textContent = w.kp;
    elBrief.classList.add('on');
    document.getElementById('exDim').classList.add('on');
    S.phase = 'brief';
  }

  /* ---------------- 战斗逻辑 ---------------- */
  function shatter(x, y, color) {
    for (var i = 0; i < 24; i++) {
      var a = Math.random() * 6.283, sp = rnd(2, 7);
      shards.push({ x: x, y: y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 2, t: rnd(0.45, 0.95), s: rnd(3, 7), a: Math.random() * 3.14, va: rnd(-0.2, 0.2), c: color });
    }
  }

  function answer(i) {
    if (!S || S.phase !== 'fight' || S.paused || S.ended) return;
    if (S.fireT > 0.12) return;
    var e = curEnemy();
    var correct = (i === e.ans);
    var buttons = elChoices.querySelectorAll('.ex-opt');
    if (correct) {
      sfx('hit');
      S.hit++; S.fireT = 0.32; S.hitFx = 0.28;
      S.ult = clamp(S.ult + 1, 0, S.gear.ultMax);
      S.enemyHp -= S.gear.damage;
      buttons[i].classList.add('right');
      var ix = STATIONS[S.wave][0], iy = STATIONS[S.wave][1] + 50;
      rings.push({ x: ix, y: iy, t: 0, dur: 0.5 });
      shatter(ix, iy, '#9fe6ff'); shatter(ix, iy, GR);
      floats.push({ txt: '破冰！', x: ix, y: iy - 70, t: 1.0, size: 22, c: '#f6d596' });
      if (S.enemyHp > 0) {
        document.getElementById('exWhy').textContent = '⚒ 命中冰障！装甲 −' + S.gear.damage + '，这层冰障还剩 ' + S.enemyHp + ' 层';
        document.getElementById('exWhy').classList.add('on');
        setTimeout(function () { document.getElementById('exWhy').classList.remove('on'); }, 900);
      } else {
        document.getElementById('exWhy').textContent = '✓ ' + e.why;
        document.getElementById('exWhy').classList.add('on');
        setTimeout(function () { nextEnemy(); }, 620);
      }
    } else {
      sfx('wrong');
      S.miss++; S.shield--; S.wrongFx = 0.4; S.shake = 7; S.flash = 0.4;
      S.enemyProg = clamp(S.enemyProg + 0.42, 0, 1);
      buttons[i].classList.add('wrong');
      floats.push({ txt: '暴风雪 · 暖量 −1', x: 720, y: 440, t: 1.2, size: 24, c: '#ff9a86' });
      showToast(e.kp || '暴风雪逼近 · 暖量 −1');
      if (S.gear.scan) { for (var k = 0; k < buttons.length; k++) if (k === e.ans) buttons[k].classList.add('scan'); }
      if (S.shield <= 0) { finish(false); return; }
      if (S.enemyProg >= 1) {
        showToast('暴风雪吞没了这一站');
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
    if (S.gear.airstrike) {
      showToast('歼-20 空投补给 · 清除首个冰障');
      S.hit++;
      var nx = STATIONS[S.wave][0], ny = STATIONS[S.wave][1] + 50;
      shatter(nx, ny, CYAN);
      floats.push({ txt: '空投补给 · 破冰', x: nx, y: ny - 70, t: 1.1, size: 22, c: '#6fd6ff' });
    }
    showBrief();
  }

  function finish(win) {
    S.ended = true; S.win = win; S.phase = 'result';
    if (win) sfx('win'); else sfx('wrong');
    try {
      var k = 'fw_explorer_v1';
      var save = JSON.parse(localStorage.getItem(k) || '{}');
      if (win) save.cleared = true;
      save.hit = (save.hit || 0) + S.hit;
      localStorage.setItem(k, JSON.stringify(save));
    } catch (e) {}
    var t = document.getElementById('exrTitle');
    t.textContent = win ? '极地前线 · 全线突围' : '暖量耗尽 · 突围失败';
    t.className = win ? 'win' : 'lose';
    document.getElementById('exrSub').textContent = win
      ? '第五章 5.3 实际问题与一元一次方程全部 8 站已突破：配套、工程、盈亏、分配比例、行程、年龄数位日历、图形公式、方案与混合。'
      : '暖量归零。回装备仓库换装（头盔 / 飞行服能加暖量），再来一次。';
    document.getElementById('exrHit').textContent = S.hit;
    document.getElementById('exrMiss').textContent = S.miss;
    document.getElementById('exrWave').textContent = (S.wave + 1) + '/' + WAVES.length;
    elResult.classList.add('on');
    syncHud();
  }

  function ultFire() {
    if (!S || S.phase !== 'fight' || S.ended || S.paused) return;
    if (S.ult < S.gear.ultMax) { showToast('热能未满，破冰可充能'); return; }
    S.ult = 0; sfx('ult');
    S.hit++; S.fireT = 0.36; S.hitFx = 0.45;
    var ix = STATIONS[S.wave][0], iy = STATIONS[S.wave][1] + 50;
    rings.push({ x: ix, y: iy, t: 0, dur: 0.6 });
    shatter(ix, iy, CYAN); shatter(ix, iy, GR);
    floats.push({ txt: '热能冲击 · 冰障击碎', x: ix, y: iy - 70, t: 1.2, size: 22, c: '#8cf0ff' });
    document.getElementById('exWhy').textContent = '⚡ 热能冲击：把相等关系直接对准冰障，一击破开。';
    document.getElementById('exWhy').classList.add('on');
    syncHud();
    setTimeout(function () { nextEnemy(); }, 700);
  }

  /* ---------------- 主循环 ---------------- */
  function loop(t) {
    if (!active) return;
    if (!lastFrame) lastFrame = t;
    var dt = Math.min(0.05, (t - lastFrame) / 1000);
    lastFrame = t;

    if (S && !S.paused && S.phase === 'fight' && !S.ended) {
      if (S.fireT <= 0.12) S.enemyProg = clamp(S.enemyProg + S.gear.enemySpeed * dt * 0.35, 0, 1);
    }
    if (S) {
      S.fireT = Math.max(0, S.fireT - dt);
      S.hitFx = Math.max(0, S.hitFx - dt);
      S.flash = Math.max(0, S.flash - dt);
      S.shake = Math.max(0, S.shake - dt * 20);
      S.wrongFx = Math.max(0, S.wrongFx - dt);
    }
    for (var i = shards.length - 1; i >= 0; i--) {
      var p = shards[i]; p.x += p.vx; p.y += p.vy; p.vy += 0.14; p.a += p.va; p.t -= 0.03;
      if (p.t <= 0) shards.splice(i, 1);
    }
    for (var j = rings.length - 1; j >= 0; j--) { rings[j].t += dt; if (rings[j].t >= rings[j].dur) rings.splice(j, 1); }
    for (var f = floats.length - 1; f >= 0; f--) { floats[f].t -= dt * 1.05; floats[f].y -= dt * 36; if (floats[f].t <= 0) floats.splice(f, 1); }

    draw();
    rafId = requestAnimationFrame(loop);
  }

  /* ---------------- enter / leave ---------------- */
  function bind() {
    if (bound) return;
    bound = true;
    document.getElementById('exGo').addEventListener('click', function () {
      elBrief.classList.remove('on');
      document.getElementById('exDim').classList.remove('on');
      S.phase = 'fight';
      if (S.gear.airstrike && S.wave === 0 && S.enemy === 0) {
        showToast('歼-20 空投补给 · 清除首个冰障');
        S.hit++;
        var nx = STATIONS[0][0], ny = STATIONS[0][1] + 50;
        shatter(nx, ny, CYAN);
      }
      renderChoices(S.gear.scan ? curEnemy().ans : -1);
      syncHud();
    });
    document.getElementById('exPause').addEventListener('click', function () {
      if (!S) return;
      S.paused = !S.paused;
      this.textContent = S.paused ? '继续' : '暂停';
      document.getElementById('exDim').classList.toggle('on', S.paused);
    });
    document.getElementById('exExit').addEventListener('click', function () {
      var nav = window.__fwShowView || window.showView;
      if (nav) nav('role');
    });
    document.getElementById('exrHall').addEventListener('click', function () {
      var nav = window.__fwShowView || window.showView;
      if (nav) nav('hall');
    });
    document.getElementById('exrRetry').addEventListener('click', function () { startExp(); });
    document.getElementById('exUlt').addEventListener('click', ultFire);
    document.querySelector('#exReshuffle button').addEventListener('click', function () {
      if (!S || S.phase !== 'fight' || S.ended || S.paused) return;
      if (S.reshuffleLeft <= 0) { showToast('重选次数已用完'); return; }
      S.reshuffleLeft--;
      sfx('wave');
      showToast('重选补给路线 · 跳过这道（不扣暖量）');
      nextEnemy();
      syncHud();
    });
    window.addEventListener('resize', onResize);
  }

  function onResize() { if (active) resize(); }

  function startExp() {
    newGame();
    elResult.classList.remove('on');
    syncHud();
    showBrief();
  }

  function enter() {
    if (!started) { bind(); started = true; }
    active = true;
    resize();
    startExp();
    if (rafId) cancelAnimationFrame(rafId);
    lastFrame = 0;
    rafId = requestAnimationFrame(loop);
  }

  function leave() {
    active = false; S = null;
    shards = []; rings = []; floats = [];
    if (rafId) { cancelAnimationFrame(rafId); rafId = 0; }
    if (elBrief) elBrief.classList.remove('on');
    if (elResult) elResult.classList.remove('on');
  }

  inject();
  grab();

  window.FWExplorer = {
    enter: enter, leave: leave, startExp: startExp,
    _state: function () {
      if (!S) return { phase: 'idle' };
      return {
        phase: S.phase, wave: S.wave + 1, enemy: S.enemy + 1, shield: S.shield,
        ult: S.ult, hit: S.hit, miss: S.miss, ended: S.ended, win: S.win,
        gear: S.gear.equipped.slice(), enemyProg: Math.round(S.enemyProg * 100) / 100, hp: S.enemyHp
      };
    },
    _ans: function () { return WAVES[S.wave].enemies[S.enemy].ans; }
  };
})();