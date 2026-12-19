/* ============================================================
   特种兵选拔营 · 5.1 方程（续）
   科目 02《体检三关》   一元一次方程的三条件
   科目 03《密码锁试钥》 方程的解、代入检验、已知解反求参数
   科目 04《圆木·分绳》  等式的基本性质 1 / 2
   科目 05《情报分析室》 文字 / 图形情境设元与列方程
   ============================================================ */
(function () {
  'use strict';
  if (!window.FWSpecops) return;
  function fr(n, d) { return '<span class="fr"><i>' + n + '</i><b>' + d + '</b></span>'; }

  /* ---------- 共用样式 ---------- */
  (function css51() {
    if (document.getElementById('sp51Style')) return;
    var st = document.createElement('style');
    st.id = 'sp51Style';
    st.textContent = [
      /* 02 体检三关 */
      '.med-scene{position:absolute;inset:0;padding:clamp(12px,2vw,24px);display:flex;flex-direction:column;gap:10px;font-family:inherit}',
      '.med-scene .mh{display:flex;justify-content:space-between;gap:10px;font-size:10.5px;letter-spacing:.16em;color:rgba(160,215,245,.72);border-bottom:1px solid rgba(111,214,255,.18);padding-bottom:8px}',
      '.med-gates{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}',
      '.med-gate{position:relative;border:1px solid rgba(121,169,201,.24);background:rgba(6,13,21,.6);padding:10px 8px 9px;text-align:center;overflow:hidden}',
      '.med-gate .no{font:700 10px/1 ' + "monospace" + ';color:rgba(160,200,230,.55);letter-spacing:.14em}',
      '.med-gate b{display:block;margin-top:5px;font-size:14px;letter-spacing:.06em;color:rgba(233,237,242,.78)}',
      '.med-gate span{display:block;margin-top:2px;font-size:10.5px;color:rgba(233,237,242,.46)}',
      '.med-gate .lamp{width:10px;height:10px;border-radius:50%;background:rgba(140,180,210,.25);margin:0 auto 4px;box-shadow:none;transition:.2s}',
      '.med-gate.pass{border-color:#84ffbc;background:rgba(18,54,42,.55)}',
      '.med-gate.pass .lamp{background:#84ffbc;box-shadow:0 0 14px #84ffbc}',
      '.med-gate.pass b{color:#b8ffd8}',
      '.med-gate.fail{border-color:#ff765f;background:rgba(64,20,18,.6)}',
      '.med-gate.fail .lamp{background:#ff765f;box-shadow:0 0 14px #ff765f}',
      '.med-gate.fail b{color:#ffb0a2}',
      '.med-gate.off{opacity:.36}',
      '.med-eq{position:relative;flex:1 1 auto;min-height:96px;display:flex;flex-direction:column;align-items:center;justify-content:center;border:1px solid rgba(111,214,255,.22);background:radial-gradient(ellipse at 50% 50%,rgba(20,52,78,.5),rgba(6,12,20,.72));overflow:hidden}',
      '.med-eq small{font-size:10px;letter-spacing:.28em;color:rgba(140,200,235,.6);margin-bottom:8px}',
      '.med-eq .big{font:600 clamp(26px,3.4vw,46px)/1.2 "DejaVu Sans Mono","Noto Sans SC",monospace;color:#eaf6ff;text-shadow:0 0 22px rgba(111,214,255,.28);letter-spacing:.02em;padding:0 8px;text-align:center}',
      '.med-eq .scan{position:absolute;left:0;right:0;top:0;height:36%;background:linear-gradient(180deg,transparent,rgba(111,214,255,.16),transparent);animation:spScan 2.6s linear infinite;pointer-events:none}',
      '.med-verdict{min-height:34px;display:flex;align-items:center;justify-content:center;text-align:center;font-size:12.5px;letter-spacing:.08em;border:1px dashed rgba(121,169,201,.28);padding:6px 8px;color:rgba(233,237,242,.65)}',
      '.med-verdict.ok{border-color:rgba(132,255,188,.55);color:#aef7ce;background:rgba(14,46,34,.4)}',
      '.med-verdict.bad{border-color:rgba(255,118,95,.55);color:#ffb2a4;background:rgba(54,18,14,.4)}',
      '.med-timer{height:5px;background:rgba(140,180,215,.16);overflow:hidden}',
      '.med-timer i{display:block;height:100%;width:100%;background:linear-gradient(90deg,#6fd6ff,#84ffbc);box-shadow:0 0 10px rgba(111,214,255,.5)}',
      '.v-specops.mob .med-scene{position:relative;padding:10px 10px 8px;gap:6px}',
      '.v-specops.mob .med-gates{gap:5px}',
      '.v-specops.mob .med-gate{padding:5px 3px}',
      '.v-specops.mob .med-gate b{font-size:11px;margin-top:2px}',
      '.v-specops.mob .med-gate span{display:none}',
      '.v-specops.mob .med-gate .lamp{width:7px;height:7px;margin-bottom:2px}',
      '.v-specops.mob .med-eq{min-height:62px;flex:none;padding:6px 0}',
      '.v-specops.mob .med-eq .big{font-size:clamp(22px,7vw,34px)}',
      '.v-specops.mob .med-eq small{display:none}',
      '.v-specops.mob .med-scene .mh{font-size:9px;letter-spacing:.06em;padding-bottom:5px}',
      '.v-specops.mob .med-verdict{min-height:26px;font-size:11px;padding:3px 6px}',
      '.v-specops.land .med-scene{position:absolute;padding:6px 8px;gap:4px}',
      '.v-specops.land .med-scene .mh{display:none}',
      '.v-specops.land .med-gate{padding:4px 2px}',
      '.v-specops.land .med-gate b{font-size:10px;margin-top:1px}',
      '.v-specops.land .med-gate span{display:none}',
      '.v-specops.land .med-gate .lamp{width:6px;height:6px;margin-bottom:1px}',
      '.v-specops.land .med-eq{min-height:40px;flex:1;padding:3px 0}',
      '.v-specops.land .med-eq .big{font-size:20px}',
      '.v-specops.land .med-eq small{display:none}',
      '.v-specops.land .med-verdict{min-height:0;font-size:10px;padding:2px 4px;line-height:1.3}',
      '.v-specops.land .med-timer{height:3px}',

      /* 03 密码锁试钥 */
      '.va-scene{position:absolute;inset:0;padding:clamp(12px,2vw,24px);display:flex;flex-direction:column;font-family:inherit}',
      '.va-head{display:flex;justify-content:space-between;gap:8px;font-size:10.5px;letter-spacing:.16em;color:rgba(246,213,150,.74);border-bottom:1px solid rgba(246,213,150,.18);padding-bottom:8px}',
      '.va-door{flex:1 1 auto;min-height:0;display:flex;align-items:center;justify-content:center;gap:clamp(14px,3vw,36px);position:relative}',
      '.va-ringwrap{position:relative;width:clamp(150px,17vw,220px);height:clamp(150px,17vw,220px);flex:0 0 auto}',
      '.va-ringwrap svg{width:100%;height:100%;display:block;filter:drop-shadow(0 0 14px rgba(246,213,150,.22))}',
      '.va-dial{transform-origin:100px 100px;transition:transform .75s cubic-bezier(.2,.8,.2,1)}',
      '.va-door.open .va-dial{transform:rotate(220deg)}',
      '.va-door.open .va-ringwrap{filter:drop-shadow(0 0 22px rgba(132,255,188,.45))}',
      '.va-center{position:absolute;inset:26%;border-radius:50%;border:1px solid rgba(246,213,150,.4);background:radial-gradient(circle,rgba(24,20,12,.9),rgba(6,10,16,.94));display:flex;flex-direction:column;align-items:center;justify-content:center}',
      '.va-center small{font-size:8.5px;letter-spacing:.2em;color:rgba(246,213,150,.62)}',
      '.va-center b{font:700 clamp(20px,2.3vw,30px)/1.1 "DejaVu Sans Mono","Noto Sans SC",monospace;color:#ffe9bd;margin-top:3px;text-align:center;padding:0 4px}',
      '.va-door.open .va-center{border-color:#84ffbc}',
      '.va-door.open .va-center b{color:#aef7ce}',
      '.va-pins{display:flex;flex-direction:column;gap:10px;flex:0 0 auto}',
      '.va-pin{width:46px;height:11px;border:1px solid rgba(246,213,150,.35);background:rgba(12,16,22,.8);position:relative;overflow:hidden}',
      '.va-pin i{position:absolute;left:0;top:0;bottom:0;width:0;background:linear-gradient(90deg,#f6d596,#84ffbc);transition:width .5s}',
      '.va-pin.on i{width:100%}',
      '.va-readout{margin-top:8px;border-top:1px solid rgba(246,213,150,.18);padding-top:8px;font-size:12.5px;line-height:1.55;color:rgba(233,237,242,.7);letter-spacing:.04em;min-height:38px}',
      '.va-readout b{color:#ffe9bd}',
      '.va-eqbig{border:1px solid rgba(246,213,150,.24);background:rgba(12,12,14,.55);padding:10px 12px;text-align:center;font:600 clamp(19px,2.1vw,28px)/1.35 "DejaVu Sans Mono","Noto Sans SC",monospace;color:#ffe9bd;margin-bottom:10px;letter-spacing:.02em}',
      '.v-specops.mob .va-scene{position:relative;padding:9px 10px 8px;flex-direction:row;align-items:center;gap:10px}',
      '.v-specops.mob .va-head{display:none}',
      '.v-specops.mob .va-door{flex:0 0 auto;min-height:0;gap:8px}',
      '.v-specops.mob .va-ringwrap{width:92px;height:92px}',
      '.v-specops.mob .va-center small{display:none}',
      '.v-specops.mob .va-center b{font-size:15px;margin-top:0}',
      '.v-specops.mob .va-pins{display:none}',
      '.v-specops.mob .va-readout{margin:0;padding:0;border:0;font-size:11px;flex:1 1 auto;min-height:0}',
      '.v-specops.land .va-scene{position:absolute;padding:6px 8px}',
      '.v-specops.land .va-head{display:none}',
      '.v-specops.land .va-ringwrap{width:88px;height:88px}',
      '.v-specops.land .va-center small{display:none}',
      '.v-specops.land .va-center b{font-size:14px}',
      '.v-specops.land .va-pins{display:none}',
      '.v-specops.land .va-readout{display:none}',

      /* 04 扛圆木·分绳过涧 */
      '.ba-scene{position:absolute;inset:0;padding:clamp(12px,2vw,24px);display:flex;flex-direction:column;font-family:inherit}',
      '.ba-head{display:flex;justify-content:space-between;gap:8px;font-size:10.5px;letter-spacing:.16em;color:rgba(255,180,94,.78);border-bottom:1px solid rgba(255,180,94,.18);padding-bottom:8px}',
      '.ba-phase{flex:1 1 auto;min-height:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px;position:relative}',
      '.ba-tag{font-size:11.5px;letter-spacing:.22em;color:rgba(255,205,150,.82)}',
      '.ba-phase h3{margin:0;font-size:clamp(18px,2vw,26px);letter-spacing:.1em;font-weight:800;color:#ffe6c4}',
      '.ba-scale{width:min(92%,520px);height:auto;margin:2px 0;overflow:visible}',
      '.ba-pan-l{transition:transform .5s ease}',
      '.ba-pan-r{transition:transform .5s ease}',
      '.ba-phase.solve .ba-scale{animation:spPulse .8s ease}',
      '.ba-eqline{display:flex;align-items:center;justify-content:center;gap:14px;border:1px solid rgba(255,180,94,.24);background:rgba(14,12,9,.55);padding:8px 14px;min-width:min(86%,420px);text-align:center}',
      '.ba-eqline .side{flex:1;font:600 clamp(15px,1.5vw,21px)/1.3 "DejaVu Sans Mono","Noto Sans SC",monospace;color:#ffe9d0}',
      '.ba-eqline .eq-sign{font-size:18px;color:rgba(255,180,94,.8)}',
      '.ba-eqline .side small{display:block;font:400 9px/1.4 inherit;font-family:inherit;letter-spacing:.16em;color:rgba(233,237,242,.42);margin-bottom:2px}',
      '.ba-note{margin-top:6px;font-size:11.5px;color:rgba(233,237,242,.58);letter-spacing:.06em;text-align:center;padding:0 8px}',
      '.ba-opts .sp-opt{flex-direction:row}',
      '.ba-opts .sp-opt .tx b{display:block;font-weight:650;font-size:.95em;letter-spacing:.02em}',
      '.ba-opts .sp-opt .tx em{display:block;font-style:normal;font-family:"DejaVu Sans Mono","Noto Sans SC",monospace;font-size:.86em;color:rgba(246,213,150,.86);margin-top:2px}',
      '.v-specops.mob .ba-scene{position:relative;padding:8px 10px;flex-direction:row;align-items:center;gap:8px}',
      '.v-specops.mob .ba-head{display:none}',
      '.v-specops.mob .ba-phase{flex:0 0 auto;align-items:flex-start;gap:1px}',
      '.v-specops.mob .ba-phase h3{font-size:13px}',
      '.v-specops.mob .ba-tag{font-size:9px;letter-spacing:.08em}',
      '.v-specops.mob .ba-scale{display:none}',
      '.v-specops.mob .ba-eqline{flex:1 1 auto;min-width:0;padding:6px 8px;gap:6px}',
      '.v-specops.mob .ba-eqline .side{font-size:14px}',
      '.v-specops.mob .ba-note{display:none}',
      '.v-specops.land .ba-scene{position:absolute;padding:6px 8px}',
      '.v-specops.land .ba-head,.v-specops.land .ba-tag,.v-specops.land .ba-note{display:none}',
      '.v-specops.land .ba-phase h3{font-size:11px}',
      '.v-specops.land .ba-scale{display:none}',
      '.v-specops.land .ba-eqline{padding:4px 5px;min-width:0;width:100%;gap:4px;flex-wrap:wrap}',
      '.v-specops.land .ba-eqline .side{font-size:11px}',
      '.v-specops.land .ba-eqline .side small{display:none}',

      /* 05 情报分析室 */
      '.in-scene{position:absolute;inset:0;padding:clamp(12px,2vw,24px);display:flex;flex-direction:column;gap:8px;font-family:inherit;overflow-y:auto}',
      '.in-head{display:flex;justify-content:space-between;gap:8px;font-size:10.5px;letter-spacing:.16em;color:rgba(127,179,213,.82);border-bottom:1px solid rgba(127,179,213,.22);padding-bottom:7px}',
      '.in-story{font-size:clamp(13px,1.3vw,16px);line-height:1.8;color:#eef3f8;letter-spacing:.02em}',
      '.in-story b{color:#f6d596}',
      '.in-diagram{flex:1 1 auto;min-height:100px;display:flex;align-items:center;justify-content:center;border:1px solid rgba(127,179,213,.18);background:rgba(8,18,30,.5);padding:4px}',
      '.in-diagram svg{width:100%;height:100%;max-height:34vh;display:block}',
      '.in-foot{margin-top:auto;display:flex;justify-content:space-between;align-items:center;font-size:10.5px;letter-spacing:.1em;color:rgba(233,237,242,.46);border-top:1px dashed rgba(127,179,213,.2);padding-top:6px}',
      '.in-stamp{border:1px solid rgba(246,213,150,.5);color:rgba(246,213,150,.85);padding:2px 7px;letter-spacing:.2em}',
      '.in-stepbar{display:flex;gap:6px;margin-bottom:12px}',
      '.in-step{flex:1;border:1px solid rgba(127,179,213,.24);padding:6px 8px;font-size:10.5px;letter-spacing:.1em;color:rgba(233,237,242,.5);text-align:center}',
      '.in-step.on{border-color:#7fb3d5;color:#bfe0f5;background:rgba(24,52,78,.55)}',
      '.in-step.done{border-color:rgba(132,255,188,.5);color:#aef7ce;background:rgba(16,48,36,.45)}',
      '.v-specops.mob .in-scene{position:relative;padding:9px 10px 8px;gap:6px;max-height:33vh;overflow-y:auto}',
      '.v-specops.mob .in-head{display:none}',
      '.v-specops.mob .in-story{font-size:12.5px;line-height:1.65}',
      '.v-specops.mob .in-diagram{min-height:0;max-height:130px;flex:none}',
      '.v-specops.mob .in-diagram svg{max-height:120px}',
      '.v-specops.mob .in-foot{display:none}',
      '.v-specops.land .in-scene{position:absolute;padding:6px 8px;gap:3px;overflow:hidden}',
      '.v-specops.land .in-head,.v-specops.land .in-foot{display:none}',
      '.v-specops.land .in-story{font-size:10.5px;line-height:1.45}',
      '.v-specops.land .in-diagram{min-height:0;padding:1px}',
      '.v-specops.land .in-diagram svg{max-height:105px}'
    ].join('\n');
    document.head.appendChild(st);
  })();

  /* ============================================================
     科目 02 · 体检三关（5.1 一元一次方程的三条件）
     ============================================================ */
  var MED = [
    { eq: '3x + 5 = 11', cat: 0, why: '是等式；只含一个未知数 x；次数是 1，分母是常数 → 一元一次方程。' },
    { eq: 'x + y = 5', cat: 2, why: '含 x、y 两个未知数，不是「一元」。卡在第 ② 关。' },
    { eq: 'x² − 4 = 0', cat: 3, why: '未知数最高次数是 2，不是「一次」。卡在第 ③ 关。' },
    { eq: '3x + 5', cat: 1, why: '没有等号，只是代数式，不是等式、更不是方程。卡在第 ① 关。' },
    { eq: 'x/2 + 1 = 4', cat: 0, why: '分母是数字 2（不是未知数），x 的次数是 1 → 一元一次方程。' },
    { eq: '2/x = 1', cat: 3, why: '分母里含未知数 x，不是整式方程（以后学分式方程）。卡在第 ③ 关。' },
    { eq: '4 + 6 = 10', cat: 1, why: '有等号但没有未知数，只是等式。卡在第 ① 关。' },
    { eq: '5(2x − 1) = 3x', cat: 0, why: '是等式、只含 x、整式且次数为 1（去括号后 10x−5=3x）→ 一元一次方程。' },
    { eq: '2a + 3b = 8', cat: 2, why: '含 a、b 两个未知数，不是「一元」。卡在第 ② 关。' },
    { eq: '−4x = 16', cat: 0, why: '只含 x，次数 1，系数 −4 ≠ 0 → 一元一次方程（解是 x=−4）。' },
    { eq: '6 − 2 = 4', cat: 1, why: '没有未知数，只是等式。卡在第 ① 关。' },
    { eq: '1 − 2x = 3x + 1', cat: 0, why: '一个未知数 x，次数 1，整理后 −5x=0 → 一元一次方程。' },
    { eq: 'x/3 − y = 2', cat: 2, why: '含 x、y 两个未知数，不是「一元」。卡在第 ② 关。' },
    { eq: '7 − x² = 2', cat: 3, why: '含 x²，未知数最高次数是 2。卡在第 ③ 关。' }
  ];
  var MED_CATS = [
    { name: '体检合格', sub: '三项全过 → 一元一次方程', tone: 'ok' },
    { name: '卡在①：不是等式', sub: '没有等号（代数式）或有等号无未知数', tone: 'bad' },
    { name: '卡在②：不是一元', sub: '未知数不止一个', tone: 'bad' },
    { name: '卡在③：不是整式一次', sub: '次数不为 1，或分母含未知数', tone: 'bad' }
  ];
  (function () {
    var st = FWSpecops;
    st.register({
      id: 'med', no: '02', name: '体检三关', nameHtml: '体检<em>三关</em>', kp: '5.1 一元一次方程的三条件',
      desc: '新兵方程逐个过体检舱：<b>① 是等式　② 只含一个未知数　③ 整式且次数为 1</b>。三项全过才算合格；卡在哪一关，就送进哪条转科通道。',
      tags: ['三条件', '整式方程', '转科'], color: '#6fd6ff', bg: './assets-ch5/specops-med.jpg', shield: 3,
      tip: '口诀：先看等号 → 再数未知数 → 最后查次数和分母。分母里有 x 的，不是整式方程。',
      brief: {
        facts: [
          ['三关体检', '每一关都亮灯：①等式 ②一元 ③整式且一次'],
          ['判定通道', '合格 / 卡① / 卡② / 卡③ 四选一'],
          ['限时', '每份档案 18 秒，超时按误判处理'],
          ['护盾', '3 格；答错或超时扣 1 格，归零中断']
        ]
      },
      make: function (api) {
        var idx = 0, locked = false, lockedAt = 0, dimmed = {}, timerId = 0, t0 = 0, phase = 'q', chose = -1;
        var LIMIT = 18000;
        var order = [];
        function lk() { return document.getElementById('medScene') ? true : true; }
        function sceneHtml(it) {
          var gates = [
            ['①', '等式', '有等号'], ['②', '一元', '一个未知数'], ['③', '整式·一次', '次数 1 · 分母无 x']
          ];
          return '<div class="med-scene" id="medScene">' +
            '<div class="mh"><span>基地医疗体检中心 · 03 号体检舱</span><span>一元一次方程 · 三条件</span></div>' +
            '<div class="med-gates">' + gates.map(function (g, i) {
              return '<div class="med-gate" data-g="' + i + '"><div class="lamp"></div><div class="no">' + g[0] + '</div><b>' + g[1] + '</b><span>' + g[2] + '</span></div>';
            }).join('') + '</div>' +
            '<div class="med-eq"><small>受检方程</small><div class="big" id="medEqBig">' + it.eq + '</div><div class="scan"></div></div>' +
            '<div class="med-verdict" id="medVerdict">等待判定…</div>' +
            '<div class="med-timer"><i id="medTimer"></i></div>' +
            '</div>';
        }
        function stopTimer() { if (timerId) { clearInterval(timerId); timerId = 0; } }
        function startTimer() {
          stopTimer(); t0 = performance.now();
          timerId = setInterval(function () {
            var left = Math.max(0, LIMIT - (performance.now() - t0));
            var bar = document.getElementById('medTimer');
            if (bar) bar.style.width = (left / LIMIT * 100) + '%';
            if (left <= 0 && !locked) { stopTimer(); timeout(); }
          }, 100);
        }
        function paintGates(cat) {
          var gs = document.querySelectorAll('#medScene .med-gate');
          Array.prototype.forEach.call(gs, function (g, i) {
            g.classList.remove('pass', 'fail', 'off');
            if (cat === 0) g.classList.add('pass');
            else if (cat === 1) { if (i === 0) g.classList.add('fail'); else g.classList.add('off'); }
            else if (cat === 2) { if (i === 0) g.classList.add('pass'); else if (i === 1) g.classList.add('fail'); else g.classList.add('off'); }
            else { if (i < 2) g.classList.add('pass'); else g.classList.add('fail'); }
          });
        }
        function render() {
          var it = MED[order[idx]];
          locked = false; lockedAt = 0; dimmed = {}; phase = 'q'; chose = -1;
          api.clearFeedback();
          api.progress(idx + 1, MED.length);
          api.scene(sceneHtml(it));
          var opts = MED_CATS.map(function (c) { return { t: c.name, sub: c.sub }; });
          api.panel(
            '<div class="sp-step-k">体检科目 · 02 / 14</div>' +
            '<div class="sp-q">这份式子能通过三关体检吗？</div>' +
            '<div class="sp-sub">先看是不是等式，再看是不是只含一个未知数，最后看整式且次数为 1。把它送进正确的判定通道。</div>' +
            api.choices(opts) +
            '<div id="medRetryWrap"></div>'
          );
          bindOpts(); startTimer();
        }
        function bindOpts() {
          Array.prototype.forEach.call(document.querySelectorAll('#spPanelIn .sp-opt'), function (b) {
            b.onclick = function () { choose(Number(b.getAttribute('data-i'))); };
          });
        }
        function choose(i) {
          if (locked) return;
          var it = MED[order[idx]];
          if (i === it.cat) {
            locked = true; stopTimer(); api.sfx('ok');
            var gain = api.hit(100);
            paintGates(it.cat);
            api.markOpt(i, 'ok'); api.disableOpts();
            var v = document.getElementById('medVerdict');
            if (v) { v.className = 'med-verdict ok'; v.textContent = '体检通过 · 三项全过'; }
            api.feedback('<span class="tt">✓ 归档正确　+' + gain + '</span>' + it.why + '<div style="margin-top:8px"><button class="sp-cta" id="medNext" type="button">' + (idx + 1 >= MED.length ? '查看体检总评 →' : '下一份档案 →') + '</button></div>', 'ok');
            document.getElementById('medNext').onclick = function () { api.sfx('tap'); next(); };
          } else {
            api.miss(); api.sfx('bad');
            api.markOpt(i, 'bad'); paintGates(it.cat);
            var v2 = document.getElementById('medVerdict');
            if (v2) { v2.className = 'med-verdict bad'; v2.textContent = '误判 · 正确通道：' + MED_CATS[it.cat].name; }
            locked = true; stopTimer();
            Array.prototype.forEach.call(document.querySelectorAll('#spPanelIn .sp-opt'), function (b) {
              b.disabled = true; if (Number(b.getAttribute('data-i')) === it.cat) b.classList.add('ok');
            });
            api.feedback('<span class="tt">✕ 体检误判</span>正确结果：<b>' + MED_CATS[it.cat].name + '</b>。' + it.why + '<div style="margin-top:8px"><button class="sp-cta" id="medNext" type="button">' + (idx + 1 >= MED.length ? '查看体检总评 →' : '下一份档案 →') + '</button></div>', 'bad');
            document.getElementById('medNext').onclick = function () { api.sfx('tap'); if (api.shield() <= 0) return; next(); };
          }
        }
        function timeout() {
          if (locked) return;
          var it = MED[order[idx]];
          locked = true; api.miss(); api.sfx('bad');
          Array.prototype.forEach.call(document.querySelectorAll('#spPanelIn .sp-opt'), function (b) {
            b.disabled = true; if (Number(b.getAttribute('data-i')) === it.cat) b.classList.add('ok');
          });
          paintGates(it.cat);
          var v = document.getElementById('medVerdict');
          if (v) { v.className = 'med-verdict bad'; v.textContent = '超时 · 正确通道：' + MED_CATS[it.cat].name; }
          api.feedback('<span class="tt">⏱ 超时未判</span>正确结果：<b>' + MED_CATS[it.cat].name + '</b>。' + it.why + '<div style="margin-top:8px"><button class="sp-cta" id="medNext" type="button">' + (idx + 1 >= MED.length ? '查看体检总评 →' : '下一份档案 →') + '</button></div>', 'bad');
          document.getElementById('medNext').onclick = function () { api.sfx('tap'); if (api.shield() <= 0) return; next(); };
        }
        function next() {
          if (idx + 1 >= MED.length) { finish(); return; }
          idx++; render();
        }
        function finish() {
          var st = FWSpecops._state();
          var total = MED.length;
          api.finish({
            win: true, title: '体检总评通过',
            sub: '全部 ' + total + ' 份方程档案完成三关体检。记住判定顺序：等式 → 一元 → 整式且一次。',
            stats: [
              { b: Math.round((st.hit / Math.max(1, st.hit + st.miss)) * 100) + '%', l: '判定正确率' },
              { b: '×' + st.maxCombo, l: '最高连击' },
              { b: String(st.score), l: '总分' },
              { b: total + ' 份', l: '完成档案' }
            ]
          });
        }
        function start() {
          idx = 0;
          order = api.shuffle(MED.map(function (_, i) { return i; }));
          render();
        }
        function stop() { stopTimer(); }
        function hint() {
          if (locked) return false;
          var it = MED[order[idx]];
          for (var k = 0; k < 4; k++) {
            var j = (it.cat + 1 + k) % 4;
            if (!dimmed[j]) {
              dimmed[j] = true;
              var b = document.querySelector('#spPanelIn .sp-opt[data-i="' + j + '"]');
              if (b) { b.classList.add('dim'); b.disabled = true; }
              api.toast('排除一个错误通道：先看「' + it.eq + '」是否满足 ' + (it.cat === 0 ? '三项条件' : '对应关卡') + '。');
              return true;
            }
          }
          return false;
        }
        function key(e) {
          if (e.key === 'Enter' && locked && phase === 'q') {
            var n = document.getElementById('medNext'); if (n) n.click();
          }
        }
        return {
          start: start, stop: stop, hint: hint, key: key,
          state: function () { return { idx: idx + 1, locked: locked, phase: locked ? 'fb' : 'q', eq: MED[order[idx]] ? MED[order[idx]].eq : null, cat: MED[order[idx]] ? MED[order[idx]].cat : -1 }; },
          ans: function () { return MED[order[idx]] ? MED[order[idx]].cat : -1; }
        };
      }
    });
  })();

  /* ============================================================
     科目 03 · 密码锁试钥（5.1 方程的解）
     ============================================================ */
  var VAULT = [
    { tag: '代入检验', eq: '2x + 5 = 13', q: '方程 2x + 5 = 13 的解是？', opts: ['x = 3', 'x = 4', 'x = 9', 'x = −4'], ans: 1, code: 'x = 4',
      why: '把 x=4 代入：左边 = 2×4+5 = 13，右边 = 13，左边=右边，所以 x=4 是方程的解。', check: '左边 = 2×4 + 5 = 13　·　右边 = 13　→　相等 ✓' },
    { tag: '代入检验', eq: '3(x − 1) = x + 5', q: '方程 3(x − 1) = x + 5 的解是？', opts: ['x = 2', 'x = 3', 'x = 4', 'x = −4'], ans: 2, code: 'x = 4',
      why: '去括号得 3x−3=x+5，移项合并得 2x=8，x=4。代入检验：左边=3×(4−1)=9，右边=4+5=9。', check: '左边 = 3×(4−1) = 9　·　右边 = 4+5 = 9　→　相等 ✓' },
    { tag: '代入检验', eq: '(x + 1)/2 = 2x − 4', q: '方程 (x + 1)/2 = 2x − 4 的解是？', opts: ['x = 2', 'x = 3', 'x = −3', 'x = 9'], ans: 1, code: 'x = 3',
      why: '去分母：x+1 = 4x−8 → 9 = 3x → x=3。代入：左边=(3+1)/2=2，右边=6−4=2。', check: '左边 = (3+1)/2 = 2　·　右边 = 2×3−4 = 2　→　相等 ✓' },
    { tag: '代入检验', eq: '0.5x − 0.2 = 1.3', q: '方程 0.5x − 0.2 = 1.3 的解是？', opts: ['x = 2', 'x = 2.2', 'x = 3', 'x = 1.5'], ans: 2, code: 'x = 3',
      why: '两边同加 0.2 得 0.5x=1.5，两边同除以 0.5 得 x=3。代入：0.5×3−0.2=1.3。', check: '左边 = 0.5×3 − 0.2 = 1.3　·　右边 = 1.3　→　相等 ✓' },
    { tag: '反向找锁', eq: '口令　x = 2', q: '口令 x = 2 能打开哪把锁？（哪个方程的解是 x=2）', opts: ['3x − 1 = 5', '2x + 3 = 8', '4x = 6', '5 − x = 2x'], ans: 0, code: 'x = 2',
      why: '把 x=2 逐一代入：3×2−1=5 ✓；2×2+3=7 ≠ 8；4×2=8 ≠ 6；5−2=3，2×2=4，不相等。', check: '3x − 1 = 5：左边 = 3×2 − 1 = 5 = 右边 ✓' },
    { tag: '反向找锁', eq: '口令　x = −1', q: '口令 x = −1 能打开哪把锁？', opts: ['x − 2 = 3', '3x = 3', '2x + 3 = 1', '−2x = 4'], ans: 2, code: 'x = −1',
      why: '2×(−1)+3 = 1 ✓。其余：−1−2=−3≠3；3×(−1)=−3≠3；−2×(−1)=2≠4。', check: '2x + 3 = 1：左边 = 2×(−1) + 3 = 1 = 右边 ✓' },
    { tag: '磨掉编号的武器', eq: '3x − a = 5　（解是 x = 2）', q: '方程 3x − a = 5 的解是 x = 2，被磨掉的编号 a 是？', opts: ['a = −1', 'a = 1', 'a = 4', 'a = 11'], ans: 1, code: 'a = 1',
      why: '既然 x=2 是解，代入一定成立：3×2−a=5 → 6−a=5 → a=1。', check: '代入 x=2：3×2 − a = 5　→　a = 1 ✓' },
    { tag: '磨掉编号的武器', eq: '2x + a = 4x − 3　（解是 x = 3）', q: '已知 x = 3 是方程 2x + a = 4x − 3 的解，a 是？', opts: ['a = 3', 'a = −3', 'a = 6', 'a = 9'], ans: 0, code: 'a = 3',
      why: '代入 x=3：2×3+a = 4×3−3 → 6+a = 9 → a=3。', check: '左边 = 6 + 3 = 9　·　右边 = 12 − 3 = 9　→　相等 ✓' },
    { tag: '磨掉编号的武器', eq: '5(x − 1) − a = 2x　（解是 x = −1）', q: '已知 x = −1 是方程 5(x − 1) − a = 2x 的解，a 是？', opts: ['a = 8', 'a = −8', 'a = −12', 'a = 2'], ans: 1, code: 'a = −8',
      why: '代入 x=−1：5×(−2)−a = −2 → −10−a = −2 → a = −8。', check: '左边 = 5×(−2) − (−8) = −2　·　右边 = 2×(−1) = −2　→　相等 ✓' },
    { tag: '磨掉编号的武器', eq: '(2x + a)/3 = 4　（解是 x = 3）', q: '已知 x = 3 是方程 (2x + a)/3 = 4 的解，a 是？', opts: ['a = 2', 'a = 6', 'a = 18', 'a = −6'], ans: 1, code: 'a = 6',
      why: '代入 x=3：(6+a)/3 = 4 → 6+a = 12 → a=6。', check: '左边 = (2×3 + 6)/3 = 4　·　右边 = 4　→　相等 ✓' },
    { tag: '一次项系数不能为 0', eq: '(m − 2)x = 6', q: '若关于 x 的方程 (m − 2)x = 6 是一元一次方程，则 m 应满足？', opts: ['m = 2', 'm ≠ 2', 'm ≠ 0', 'm > 2'], ans: 1, code: 'm ≠ 2',
      why: '一元一次方程要求一次项系数不为 0：m−2 ≠ 0，即 m ≠ 2。若 m=2，左边变成 0，方程不再是一元一次方程。', check: '一次项系数 m − 2 ≠ 0　→　m ≠ 2 ✓' }
  ];
  (function () {
    FWSpecops.register({
      id: 'vault', no: '03', name: '密码锁试钥', nameHtml: '密码锁<em>试钥</em>', kp: '5.1 方程的解 · 代入检验 · 反求参数',
      desc: '军械库的每一道密码锁都对应一个方程。找出正确的「钥匙」（方程的解），或从被磨掉的编号里反推出参数；每答对一题，锁就向打开转一格。',
      tags: ['方程的解', '代入检验', '反求参数'], color: '#f6d596', bg: './assets-ch5/specops-vault.jpg', shield: 3,
      tip: '检验方程的解：把数代入方程的左边和右边，左边 = 右边才是解。已知解反求参数，也是「先代入，再解」。',
      brief: {
        facts: [
          ['11 道密码锁', '判断解 · 反向找方程 · 反求参数 · 系数不为 0'],
          ['试钥规则', '每把锁 4 把钥匙，选错扣 1 格护盾，可重新选'],
          ['代入检验', '答对后显示左边、右边的代入结果'],
          ['提示 H', '排除一把错误的钥匙']
        ]
      },
      make: function (api) {
        var idx = 0, locked = false, dimmed = {}, solved = 0, order = [];
        function render() {
          var it = VAULT[order[idx]];
          locked = false; dimmed = {}; api.clearFeedback();
          api.progress(idx + 1, VAULT.length);
          api.scene(
            '<div class="va-scene">' +
              '<div class="va-head"><span>军械保险库 · 机械密码锁</span><span>5.1 方程的解</span></div>' +
              '<div class="va-door" id="vaDoor">' +
                '<div class="va-ringwrap">' +
                  '<svg viewBox="0 0 200 200">' +
                    '<circle cx="100" cy="100" r="88" fill="rgba(8,12,18,.6)" stroke="rgba(246,213,150,.35)" stroke-width="2"/>' +
                    '<g class="va-dial" id="vaDial">' +
                      '<circle cx="100" cy="100" r="74" fill="none" stroke="rgba(246,213,150,.24)" stroke-width="1" stroke-dasharray="3 6"/>' +
                      Array(24).fill(0).map(function (_, k) {
                        var a = k * 15 * Math.PI / 180, r1 = 66, r2 = k % 3 === 0 ? 76 : 71;
                        return '<line x1="' + (100 + Math.sin(a) * r1) + '" y1="' + (100 - Math.cos(a) * r1) + '" x2="' + (100 + Math.sin(a) * r2) + '" y2="' + (100 - Math.cos(a) * r2) + '" stroke="rgba(246,213,150,' + (k % 3 === 0 ? '.85' : '.4') + ')" stroke-width="' + (k % 3 === 0 ? '2' : '1') + '"/>';
                      }).join('') +
                      '<polygon points="100,20 106,36 100,32 94,36" fill="#f6d596"/>' +
                    '</g>' +
                    '<circle cx="100" cy="100" r="50" fill="rgba(8,12,18,.2)" stroke="rgba(246,213,150,.22)" stroke-width="1"/>' +
                  '</svg>' +
                  '<div class="va-center"><small>LOCK CODE</small><b id="vaCode">? ?</b></div>' +
                '</div>' +
                '<div class="va-pins"><div class="va-pin" id="vaPin0"><i></i></div><div class="va-pin" id="vaPin1"><i></i></div><div class="va-pin" id="vaPin2"><i></i></div></div>' +
              '</div>' +
              '<div class="va-readout" id="vaRead">锁芯纹路：<b>等待钥匙…</b></div>' +
            '</div>'
          );
          api.panel(
            '<div class="sp-step-k">' + it.tag + ' · 锁 ' + (idx + 1) + ' / ' + VAULT.length + '</div>' +
            '<div class="va-eqbig">' + it.eq + '</div>' +
            '<div class="sp-q">' + it.q + '</div>' +
            '<div class="sp-sub">钥匙 = 使方程左右两边相等的未知数的值。选一把钥匙插进锁芯。</div>' +
            api.choices(it.opts.map(function (o) { return '<span class="eq">' + o + '</span>'; })) +
            '<div id="vaNextWrap"></div>'
          );
          Array.prototype.forEach.call(document.querySelectorAll('#spPanelIn .sp-opt'), function (b) {
            b.onclick = function () { pick(Number(b.getAttribute('data-i'))); };
          });
        }
        function pick(i) {
          if (locked) return;
          var it = VAULT[order[idx]];
          if (i === it.ans) {
            locked = true; solved++;
            var gain = api.hit(110);
            api.sfx('ok'); setTimeout(function () { api.sfx('lock'); }, 180);
            api.markOpt(i, 'ok'); api.disableOpts();
            var door = document.getElementById('vaDoor'); if (door) door.classList.add('open');
            var code = document.getElementById('vaCode'); if (code) code.textContent = it.code;
            var read = document.getElementById('vaRead'); if (read) read.innerHTML = '锁芯咬合：<b>' + it.check + '</b>';
            [0, 1, 2].forEach(function (p) { var el = document.getElementById('vaPin' + p); if (el) el.classList.add('on'); });
            api.feedback('<span class="tt">✓ 钥匙咬合　+' + gain + '</span>' + it.why +
              '<div class="sp-mono" style="margin-top:6px;font-size:12.5px;color:rgba(174,247,206,.85)">' + it.check + '</div>' +
              '<div style="margin-top:8px"><button class="sp-cta" id="vaNext" type="button">' + (idx + 1 >= VAULT.length ? '查看开锁总评 →' : '下一道锁 →') + '</button></div>', 'ok');
            document.getElementById('vaNext').onclick = function () { api.sfx('tap'); next(); };
          } else {
            api.miss(); api.sfx('bad');
            api.markOpt(i, 'bad');
            var btn = document.querySelector('#spPanelIn .sp-opt[data-i="' + i + '"]');
            if (btn) { btn.classList.add('dim'); btn.disabled = true; }
            var door2 = document.getElementById('vaDoor'); if (door2) { door2.classList.remove('open'); door2.classList.add('sp-shake'); setTimeout(function () { door2.classList.remove('sp-shake'); }, 340); }
            var read2 = document.getElementById('vaRead'); if (read2) read2.innerHTML = '钥匙 <b>' + it.opts[i] + '</b> 没有咬合：代入后左右两边不相等。再验一次左边的值，换一把钥匙。';
            api.feedback('<span class="tt">✕ 钥匙不匹配</span>把 <b>' + it.opts[i] + '</b> 代进去，左边和右边不相等。先算一遍左边的值，再试下一把钥匙。', 'bad');
          }
        }
        function next() { if (idx + 1 >= VAULT.length) { done(); return; } idx++; render(); }
        function done() {
          var st = FWSpecops._state();
          api.finish({
            win: true, title: '保险库开启',
            sub: '11 道锁全部咬合。检验方程的解，永远用「代入 → 左边 = 右边」；已知解求参数，也走同一条路。',
            stats: [
              { b: Math.round(st.hit / Math.max(1, st.hit + st.miss) * 100) + '%', l: '试钥正确率' },
              { b: '×' + st.maxCombo, l: '最高连击' },
              { b: String(st.score), l: '总分' },
              { b: '11 道', l: '开启锁数' }
            ]
          });
        }
        function start() { idx = 0; solved = 0; order = api.shuffle(VAULT.map(function (_, i) { return i; })); render(); }
        function hint() {
          if (locked) return false;
          var it = VAULT[order[idx]];
          for (var k = 1; k < it.opts.length; k++) {
            var j = (it.ans + k) % it.opts.length;
            if (!dimmed[j]) {
              dimmed[j] = true;
              var b = document.querySelector('#spPanelIn .sp-opt[data-i="' + j + '"]');
              if (b) { b.classList.add('dim'); b.disabled = true; }
              api.toast('排除：' + it.opts[j]);
              return true;
            }
          }
          return false;
        }
        function key(e) { if (e.key === 'Enter' && locked) { var n = document.getElementById('vaNext'); if (n) n.click(); } }
        return {
          start: start, stop: function () {}, hint: hint, key: key,
          state: function () { return { idx: idx + 1, locked: locked, eq: VAULT[order[idx]] ? VAULT[order[idx]].eq : null }; },
          ans: function () { return VAULT[order[idx]] ? VAULT[order[idx]].ans : -1; }
        };
      }
    });
  })();

  /* ============================================================
     科目 04 · 扛圆木 · 分绳过涧（5.1 等式的基本性质）
     ============================================================ */
  var BAL = [
    /* 性质 1：两边同加 / 同减同一个数或式子 */
    { ph: 1, eq: 'x + 6 = 14', goal: '让左边只剩下 x', opts: [
      { t: '两边同减 6', r: 'x = 8', ok: 1, why: '等式性质 1：两边同减 6，x+6−6 = 14−6，左边只剩 x，得 x=8。' },
      { t: '两边同加 6', r: 'x + 12 = 20', ok: 0, why: '等式仍然成立，但左边变成 x+12，没有单独剩下 x，离「解」还差一步。' },
      { t: '只把左边减 6', r: 'x = 14', ok: 0, why: '只动一边，天平失衡。x=8 时左边才等于右边；只减左边会得到 x=14，是错的。' },
      { t: '两边同减 14', r: 'x − 8 = 0', ok: 0, why: '两边同减 14 等式成立，但左边是 x−8，没有只剩 x。' }
    ] },
    { ph: 1, eq: 'x − 9 = 4', goal: '让左边只剩下 x', opts: [
      { t: '两边同加 9', r: 'x = 13', ok: 1, why: '两边同加 9：x−9+9 = 4+9，左边只剩 x，得 x=13。' },
      { t: '两边同减 9', r: 'x − 18 = −5', ok: 0, why: '两边同减 9 仍然相等，但 x 还带着 −18，没有解出来。' },
      { t: '只把左边加 9', r: 'x = 4', ok: 0, why: '只把左边加 9，右边没动，等式不成立了。' },
      { t: '两边同加 4', r: 'x − 5 = 8', ok: 0, why: '两边同加 4 仍然相等，但左边不是单独 x。' }
    ] },
    { ph: 1, eq: '5 = x + 2', goal: '让右边只剩下 x', opts: [
      { t: '两边同减 2', r: '3 = x', ok: 1, why: '两边同减 2：5−2 = x+2−2，得 3=x，也就是 x=3。' },
      { t: '两边同加 2', r: '7 = x + 4', ok: 0, why: '等式成立，但右边变成 x+4，没有只剩下 x。' },
      { t: '只把右边减 2', r: '5 = x', ok: 0, why: '只动右边，左边没动，等式不成立（x=3，不是 5）。' },
      { t: '两边同减 5', r: '0 = x − 3', ok: 0, why: '两边同减 5 仍然相等，但右边是 x−3。' }
    ] },
    { ph: 1, eq: 'x − 4 = −10', goal: '让左边只剩下 x', opts: [
      { t: '两边同加 4', r: 'x = −6', ok: 1, why: '两边同加 4：x−4+4 = −10+4 → x=−6。' },
      { t: '两边同减 4', r: 'x − 8 = −14', ok: 0, why: '仍然相等，但没有把 −4 消掉。' },
      { t: '只把左边加 4', r: 'x = −10', ok: 0, why: '只加左边，等式不成立。' },
      { t: '两边同加 10', r: 'x + 6 = 0', ok: 0, why: '仍然相等，但左边不是单独 x。' }
    ] },
    { ph: 1, eq: 'x + 0.5 = 2.5', goal: '让左边只剩下 x', opts: [
      { t: '两边同减 0.5', r: 'x = 2', ok: 1, why: '两边同减 0.5：x+0.5−0.5 = 2.5−0.5 → x=2。' },
      { t: '两边同加 0.5', r: 'x + 1 = 3', ok: 0, why: '仍然相等，但左边没有只剩 x。' },
      { t: '只把左边减 0.5', r: 'x = 2.5', ok: 0, why: '只动一边，等式不成立。' },
      { t: '两边同减 2.5', r: 'x − 2 = 0', ok: 0, why: '仍然相等，但没有把常数消掉。' }
    ] },
    { ph: 1, eq: '−3 = x − 7', goal: '让右边只剩下 x', opts: [
      { t: '两边同加 7', r: '4 = x', ok: 1, why: '两边同加 7：−3+7 = x−7+7 → 4=x，即 x=4。' },
      { t: '两边同减 7', r: '−10 = x − 14', ok: 0, why: '仍然相等，但右边是 x−14。' },
      { t: '只把右边加 7', r: '−3 = x', ok: 0, why: '只动右边，等式不成立。' },
      { t: '两边同加 3', r: '0 = x − 4', ok: 0, why: '仍然相等，但右边不是单独 x。' }
    ] },
    /* 性质 2：两边同乘 / 同除以同一个不为 0 的数 */
    { ph: 2, eq: '4x = 20', goal: '让左边只剩下 x', opts: [
      { t: '两边同除以 4', r: 'x = 5', ok: 1, why: '等式性质 2：两边同除以 4（4≠0），4x÷4 = 20÷4 → x=5。' },
      { t: '两边同乘 4', r: '16x = 80', ok: 0, why: '仍然相等，但 x 的系数变成 16，更远了。' },
      { t: '两边同减 4', r: '4x − 4 = 16', ok: 0, why: '仍然相等，但左边不是单独 x。' },
      { t: '两边同除以 0', r: '无意义', ok: 0, why: '0 不能作除数，等式性质 2 要求除以的数不为 0。' }
    ] },
    { ph: 2, eq: '−3x = 12', goal: '让左边只剩下 x', opts: [
      { t: '两边同除以 −3', r: 'x = −4', ok: 1, why: '两边同除以 −3：−3x÷(−3) = 12÷(−3) → x=−4。负数除以负数得正。' },
      { t: '两边同除以 3', r: '−x = 4', ok: 0, why: '仍然相等，但得到 −x=4，还要再乘 −1 才得到 x=−4。' },
      { t: '两边同乘 −3', r: '9x = −36', ok: 0, why: '仍然相等，但 x 的系数变成 9。' },
      { t: '两边同加 3', r: '−3x + 3 = 15', ok: 0, why: '仍然相等，但没有把系数变 1。' }
    ] },
    { ph: 2, eq: 'x/5 = −2', goal: '让左边只剩下 x', opts: [
      { t: '两边同乘 5', r: 'x = −10', ok: 1, why: '两边同乘 5：(x/5)×5 = −2×5 → x=−10。' },
      { t: '两边同除以 5', r: 'x/25 = −0.4', ok: 0, why: '仍然相等，但 x 被越除越小，不是解。' },
      { t: '两边同乘 −2', r: '−2x/5 = 4', ok: 0, why: '仍然相等，但左边不是单独 x。' },
      { t: '两边同减 5', r: 'x/5 − 5 = −7', ok: 0, why: '仍然相等，但没有把分母 5 消掉。' }
    ] },
    { ph: 2, eq: '(2/3)x = 8', goal: '让左边只剩下 x', opts: [
      { t: '两边同乘 3/2', r: 'x = 12', ok: 1, why: '两边同乘 3/2（2/3 的倒数）：(2/3)×(3/2)x = 8×(3/2) → x=12。' },
      { t: '两边同乘 2/3', r: '4x/9 = 16/3', ok: 0, why: '仍然相等，但系数没有变成 1。' },
      { t: '两边同除以 2', r: 'x/3 = 4', ok: 0, why: '仍然相等，但得到 x/3=4，还要再乘 3。' },
      { t: '两边同加 2/3', r: '(2/3)x + 2/3 = 26/3', ok: 0, why: '仍然相等，但左边不是单独 x。' }
    ] },
    { ph: 2, eq: '−x = 7', goal: '让左边只剩下 x', opts: [
      { t: '两边同乘 −1', r: 'x = −7', ok: 1, why: '−x 的系数是 −1：两边同乘 −1，(−x)×(−1) = 7×(−1) → x=−7。' },
      { t: '两边同除以 7', r: '−x/7 = 1', ok: 0, why: '仍然相等，但左边不是单独 x。' },
      { t: '两边同乘 7', r: '−7x = 49', ok: 0, why: '仍然相等，但系数变成 −7。' },
      { t: '两边同减 7', r: '−x − 7 = 0', ok: 0, why: '仍然相等，但没有解出 x。' }
    ] },
    { ph: 2, eq: '5x = 15', goal: '让左边只剩下 x', opts: [
      { t: '两边同除以 5', r: 'x = 3', ok: 1, why: '两边同除以 5（5≠0）：5x÷5 = 15÷5 → x=3。' },
      { t: '两边同乘 0', r: '0 = 0', ok: 0, why: '两边同乘 0 虽然相等，但 0=0 对任何 x 都成立，原方程的信息全丢了，不能这样解。' },
      { t: '两边同除以 0', r: '无意义', ok: 0, why: '0 不能作除数；等式性质 2 中除数必须不为 0。' },
      { t: '只把左边除以 5', r: 'x = 15', ok: 0, why: '只动左边，等式不成立；右边也必须除以 5。' }
    ] }
  ];
  (function () {
    FWSpecops.register({
      id: 'balance', no: '04', name: '扛圆木 · 分绳过涧', nameHtml: '扛圆木 <em>·</em> 分绳过涧', kp: '5.1 等式的基本性质 1 / 2',
      desc: '两个科目连训：<b>扛圆木</b>考「两边同加同减」，<b>分绳过涧</b>考「两边同乘同除（除数不为 0）」。每一次操作都会同时落在天平的两只托盘上——只动一边，天平立刻失衡。',
      tags: ['等式性质 1', '等式性质 2', '不为 0'], color: '#ffb45e', bg: './assets-ch5/specops-field.jpg', shield: 4,
      tip: '等式性质 1：两边同加（或同减）同一个数或式子，结果仍相等。等式性质 2：两边同乘同一个数，或同除以同一个不为 0 的数，结果仍相等。',
      brief: {
        facts: [
          ['两段训练', '前 6 题扛圆木（加减）· 后 6 题分绳过涧（乘除）'],
          ['操作选择', '选出能让一边只剩 x 的正确操作，同时看结果'],
          ['陷阱', '只动一边、乘 0、除以 0 都会让等式失效'],
          ['护盾', '4 格；选错扣 1 格，可继续选到正确为止']
        ]
      },
      make: function (api) {
        var idx = 0, locked = false, dimmed = {}, order = [];
        function panHtml(it) {
          var parts = it.eq.split('=');
          var L = (parts[0] || '').trim(), R = (parts[1] || '').trim();
          var isPh2 = it.ph === 2;
          return '<div class="ba-scene">' +
            '<div class="ba-head"><span>特种兵体能训练场 · ' + (isPh2 ? '分绳过涧' : '扛圆木') + '</span><span>5.1 等式的基本性质</span></div>' +
            '<div class="ba-phase' + (locked ? ' solve' : '') + '" id="baPhase">' +
              '<div class="ba-tag">' + (isPh2 ? 'PHASE 2 · 等式性质 2（乘除）' : 'PHASE 1 · 等式性质 1（加减）') + '</div>' +
              '<h3>' + (isPh2 ? '分绳过涧 · 绳子两端同时受力' : '扛圆木 · 两人同起同落') + '</h3>' +
              '<svg class="ba-scale" viewBox="0 0 520 230">' +
                '<line x1="260" y1="18" x2="260" y2="170" stroke="rgba(255,180,94,.55)" stroke-width="4"/>' +
                '<circle cx="260" cy="18" r="10" fill="#ffb45e"/>' +
                '<line x1="70" y1="58" x2="450" y2="58" stroke="rgba(255,225,190,.75)" stroke-width="5" stroke-linecap="round"/>' +
                '<line x1="90" y1="58" x2="90" y2="112" stroke="rgba(255,180,94,.5)" stroke-width="2"/>' +
                '<line x1="430" y1="58" x2="430" y2="112" stroke="rgba(255,180,94,.5)" stroke-width="2"/>' +
                '<path d="M30 112 H150 L130 152 H50 Z" fill="rgba(28,22,14,.78)" stroke="rgba(255,180,94,.65)" stroke-width="2"/>' +
                '<path d="M370 112 H490 L470 152 H390 Z" fill="rgba(28,22,14,.78)" stroke="rgba(255,180,94,.65)" stroke-width="2"/>' +
                '<text x="90" y="139" text-anchor="middle" fill="#ffe9d0" font-size="20" font-family="DejaVu Sans Mono, Noto Sans SC, monospace">' + L + '</text>' +
                '<text x="430" y="139" text-anchor="middle" fill="#ffe9d0" font-size="20" font-family="DejaVu Sans Mono, Noto Sans SC, monospace">' + R + '</text>' +
                '<polygon points="260,170 222,230 298,230" fill="rgba(255,180,94,.28)" stroke="rgba(255,180,94,.65)" stroke-width="2"/>' +
              '</svg>' +
              '<div class="ba-eqline">' +
                '<div class="side"><small>左边</small>' + L + '</div><div class="eq-sign">=</div>' +
                '<div class="side"><small>右边</small>' + R + '</div>' +
              '</div>' +
              '<div class="ba-note">目标：' + it.goal + '。选一个操作，让天平两边同时发生变化。</div>' +
            '</div>' +
          '</div>';
        }
        function render() {
          var it = BAL[order[idx]];
          locked = false; dimmed = {}; api.clearFeedback();
          api.progress(idx + 1, BAL.length);
          api.scene(panHtml(it));
          api.panel(
            '<div class="sp-step-k">' + (it.ph === 1 ? '扛圆木 · 等式性质 1' : '分绳过涧 · 等式性质 2') + ' · ' + (idx + 1) + ' / ' + BAL.length + '</div>' +
            '<div class="sp-q">要让「' + it.eq + '」' + it.goal + '，应该怎样操作？</div>' +
            '<div class="sp-sub">依据等式的基本性质：<b>' + (it.ph === 1 ? '两边同加或同减同一个数（或式子）' : '两边同乘同一个数，或同除以同一个不为 0 的数') + '</b>，结果仍然相等。</div>' +
            '<div class="ba-opts">' + api.choices(it.opts.map(function (o) { return { t: o.t, sub: '' }; })) + '</div>' +
            '<div id="baNextWrap"></div>'
          );
          /* 给选项加上结果预览 */
          Array.prototype.forEach.call(document.querySelectorAll('#spPanelIn .sp-opt'), function (b, i) {
            var o = it.opts[i];
            b.querySelector('.tx').innerHTML = '<b>' + o.t + '</b><em>→ ' + o.r + '</em>';
            b.onclick = function () { pick(i); };
          });
        }
        function pick(i) {
          if (locked) return;
          var it = BAL[order[idx]];
          var o = it.opts[i];
          if (o.ok) {
            locked = true;
            var gain = api.hit(120);
            api.sfx('ok');
            api.markOpt(i, 'ok'); api.disableOpts();
            var ph = document.getElementById('baPhase'); if (ph) ph.classList.add('solve');
            var line = document.querySelector('.ba-eqline');
            if (line) {
              var parts = o.r.split('=');
              line.innerHTML = '<div class="side"><small>操作后</small>' + (parts[0] || '').trim() + '</div><div class="eq-sign">=</div><div class="side"><small>右边</small>' + (parts.slice(1).join('=') || '').trim() + '</div>';
            }
            api.feedback('<span class="tt">✓ 天平保持平衡　+' + gain + '</span>' + o.why +
              '<div style="margin-top:8px"><button class="sp-cta" id="baNext" type="button">' + (idx + 1 >= BAL.length ? (it.ph === 1 ? '扛圆木完成 · 进入分绳过涧 →' : '查看本科总评 →') : '下一题 →') + '</button></div>', 'ok');
            document.getElementById('baNext').onclick = function () {
              api.sfx('tap');
              if (idx + 1 < BAL.length && BAL[order[idx + 1]].ph !== it.ph) { api.toast('进入第二阶段：分绳过涧 · 等式性质 2'); }
              next();
            };
          } else {
            api.miss(); api.sfx('bad');
            api.markOpt(i, 'bad');
            var b = document.querySelector('#spPanelIn .sp-opt[data-i="' + i + '"]');
            if (b) { b.classList.add('dim'); b.disabled = true; }
            var ph2 = document.getElementById('baPhase'); if (ph2) { ph2.classList.add('sp-shake'); setTimeout(function () { ph2.classList.remove('sp-shake'); }, 340); }
            api.feedback('<span class="tt">✕ 这个操作不对</span>' + o.why, 'bad');
          }
        }
        function next() { if (idx + 1 >= BAL.length) { done(); return; } idx++; render(); }
        function done() {
          var st = FWSpecops._state();
          api.finish({
            win: true, title: '两段体能训练达标',
            sub: '扛圆木与分绳过涧全部通过。等式就像一架天平：两边做同样的事（除数不为 0），天平永远保持平衡。',
            stats: [
              { b: Math.round(st.hit / Math.max(1, st.hit + st.miss) * 100) + '%', l: '操作正确率' },
              { b: '×' + st.maxCombo, l: '最高连击' },
              { b: String(st.score), l: '总分' },
              { b: '12 题', l: '完成题数' }
            ]
          });
        }
        function start() {
          idx = 0;
          var p1 = [], p2 = [];
          BAL.forEach(function (it, i) { (it.ph === 1 ? p1 : p2).push(i); });
          order = api.shuffle(p1).concat(api.shuffle(p2));
          render();
        }
        function hint() {
          if (locked) return false;
          var it = BAL[order[idx]];
          for (var k = 1; k < it.opts.length; k++) {
            var j = (it.opts.findIndex(function (o) { return o.ok; }) + k) % it.opts.length;
            if (!dimmed[j]) {
              dimmed[j] = true;
              var b = document.querySelector('#spPanelIn .sp-opt[data-i="' + j + '"]');
              if (b) { b.classList.add('dim'); b.disabled = true; }
              api.toast('排除一个错误操作：' + it.opts[j].t + '。');
              return true;
            }
          }
          return false;
        }
        function key(e) { if (e.key === 'Enter' && locked) { var n = document.getElementById('baNext'); if (n) n.click(); } }
        return {
          start: start, stop: function () {}, hint: hint, key: key,
          state: function () { return { idx: idx + 1, locked: locked, eq: BAL[order[idx]] ? BAL[order[idx]].eq : null }; },
          ans: function () {
            var it = BAL[order[idx]]; if (!it) return -1;
            for (var i = 0; i < it.opts.length; i++) if (it.opts[i].ok) return i;
            return -1;
          }
        };
      }
    });
  })();

  /* ============================================================
     科目 05 · 情报分析室（5.1 文字 / 图形情境 设元与列方程）
     ============================================================ */
  var INTEL = [
    {
      code: 'INTEL-051', tag: '文字情境 · 和倍', story: '侦察分队共有 <b>48 人</b>，其中突击手人数是狙击手的 <b>2 倍</b>。狙击手有多少人？',
      dia: '<svg viewBox="0 0 420 170"><rect x="30" y="58" width="140" height="54" rx="4" fill="rgba(127,179,213,.16)" stroke="rgba(127,179,213,.6)"/><text x="100" y="83" text-anchor="middle" fill="#eaf6ff" font-size="17">狙击手</text><text x="100" y="103" text-anchor="middle" fill="#f6d596" font-size="15">x 人</text><rect x="210" y="58" width="170" height="54" rx="4" fill="rgba(246,213,150,.14)" stroke="rgba(246,213,150,.55)"/><text x="295" y="83" text-anchor="middle" fill="#eaf6ff" font-size="17">突击手</text><text x="295" y="103" text-anchor="middle" fill="#f6d596" font-size="15">2x 人</text><text x="210" y="140" text-anchor="middle" fill="rgba(233,237,242,.66)" font-size="13">合计 48 人</text><path d="M190 85 H202" stroke="#f6d596" stroke-width="2"/></svg>',
      s1q: '怎样设未知数，能直接表示「突击手是狙击手的 2 倍」？',
      s1: ['设狙击手有 x 人，则突击手有 2x 人', '设狙击手有 x 人，则突击手有 (x + 2) 人', '设突击手有 x 人，则狙击手有 2x 人', '设两队共有 x 人'], s1a: 0,
      s1w: '把「是狙击手的 2 倍」翻译成 2x；设较小的量（狙击手）为 x，另一个量直接用 2x 表示，最简洁。',
      s2q: '等量关系「狙击手 + 突击手 = 48 人」，列出的方程是？',
      s2: ['x + 2x = 48', '2x − x = 48', 'x + 2 + x = 48', '2(x + x) = 48'], s2a: 0,
      s2w: '合并同类项得 3x=48，x=16：狙击手 16 人，突击手 32 人。'
    },
    {
      code: 'INTEL-052', tag: '图形情境 · 长方形周长', story: '用一根 <b>22 cm</b> 长的铁丝围成一个长方形，长比宽多 <b>3 cm</b>。这个长方形的宽是多少？',
      dia: '<svg viewBox="0 0 420 170"><rect x="120" y="34" width="180" height="96" fill="rgba(127,179,213,.12)" stroke="rgba(127,179,213,.65)" stroke-width="2"/><text x="210" y="24" text-anchor="middle" fill="#f6d596" font-size="15">长：x + 3</text><text x="322" y="88" fill="#f6d596" font-size="15">宽：x</text><text x="210" y="150" text-anchor="middle" fill="rgba(233,237,242,.66)" font-size="13">周长 22 cm</text></svg>',
      s1q: '设宽为 x cm，长和周长分别怎样表示？',
      s1: ['长为 (x + 3) cm，周长 = 2[x + (x + 3)]', '长为 (x − 3) cm，周长 = 2[x + (x − 3)]', '长为 3x cm，周长 = x · 3x', '长为 (x + 3) cm，周长 = x + (x + 3)'], s1a: 0,
      s1w: '长比宽多 3 → 长 = x+3；长方形有两组「长+宽」，所以周长 = 2×(长+宽)。',
      s2q: '根据「周长 = 22 cm」列方程，正确的是？',
      s2: ['2[x + (x + 3)] = 22', 'x + (x + 3) = 22', '2x + (x + 3) = 22', '2[x + (x − 3)] = 22'], s2a: 0,
      s2w: '2(2x+3)=22 → 4x+6=22 → x=4：宽 4 cm，长 7 cm，周长 22 cm。'
    },
    {
      code: 'INTEL-053', tag: '图形情境 · 长方形面积变化', story: '一块长方形钢板长 <b>10 cm</b>，宽为 x cm。把长减少 <b>2 cm</b>、宽不变，面积变为 <b>48 cm²</b>。原来宽是多少？',
      dia: '<svg viewBox="0 0 420 170"><rect x="70" y="36" width="150" height="92" fill="rgba(127,179,213,.12)" stroke="rgba(127,179,213,.6)" stroke-width="2"/><text x="145" y="26" text-anchor="middle" fill="#eaf6ff" font-size="14">原长 10</text><text x="52" y="88" fill="#f6d596" font-size="14">x</text><path d="M232 82 H270" stroke="#f6d596" stroke-width="2" marker-end="url(#arr)"/><defs><marker id="arr" markerWidth="8" markerHeight="8" refX="6" refY="3" orient="auto"><path d="M0,0 L7,3 L0,6 Z" fill="#f6d596"/></marker></defs><rect x="282" y="36" width="96" height="92" fill="rgba(246,213,150,.13)" stroke="rgba(246,213,150,.6)" stroke-width="2"/><text x="330" y="26" text-anchor="middle" fill="#f6d596" font-size="14">10 − 2</text><text x="330" y="150" text-anchor="middle" fill="rgba(233,237,242,.7)" font-size="13">面积 48 cm²</text></svg>',
      s1q: '设原长方形的宽为 x cm，长减少 2 cm 后，新长方形的长是？',
      s1: ['10 − 2 = 8 (cm)', '10 + 2 = 12 (cm)', 'x − 2 (cm)', '10 − x (cm)'], s1a: 0,
      s1w: '长减少 2 cm：10−2=8；宽没有变，还是 x cm。',
      s2q: '根据「变化后的面积 = 48 cm²」列方程，正确的是？',
      s2: ['8x = 48', '10x = 48', '8 + x = 48', '2(8 + x) = 48'], s2a: 0,
      s2w: '长方形面积 = 长×宽：8x=48 → x=6，原来的宽是 6 cm。'
    },
    {
      code: 'INTEL-054', tag: '图形情境 · 等腰三角形周长', story: '一个等腰三角形的周长是 <b>30 cm</b>，腰比底边多 <b>3 cm</b>。底边是多少？',
      dia: '<svg viewBox="0 0 420 170"><polygon points="210,22 120,132 300,132" fill="rgba(127,179,213,.12)" stroke="rgba(127,179,213,.65)" stroke-width="2"/><text x="148" y="72" text-anchor="end" fill="#f6d596" font-size="14">腰 x+3</text><text x="272" y="72" fill="#f6d596" font-size="14">腰 x+3</text><text x="210" y="152" text-anchor="middle" fill="#eaf6ff" font-size="14">底边 x</text><text x="330" y="90" fill="rgba(233,237,242,.6)" font-size="13">周长 30</text></svg>',
      s1q: '设底边长为 x cm，两条腰分别怎样表示？',
      s1: ['腰长都是 (x + 3) cm', '腰长都是 (x − 3) cm', '腰长都是 3x cm', '腰长都是 (x + 3) 与 (x − 3)'], s1a: 0,
      s1w: '腰比底边多 3 → 腰 = x+3；等腰三角形两条腰相等，所以两条腰都是 x+3。',
      s2q: '根据「底边 + 两条腰 = 30」列方程，正确的是？',
      s2: ['x + 2(x + 3) = 30', 'x + (x + 3) = 30', '3x + 3 = 30', 'x + 2x + 3 = 30'], s2a: 0,
      s2w: 'x+2(x+3)=30 → x+2x+6=30 → 3x=24 → x=8：底边 8 cm，腰 11 cm，8+11+11=30。'
    },
    {
      code: 'INTEL-055', tag: '文字情境 · 相遇路程', story: '两支巡逻队从相距 <b>30 km</b> 的 A、B 两地同时出发，相向而行。甲队 <b>4 km/h</b>，乙队 <b>6 km/h</b>。几小时后两队相遇？',
      dia: '<svg viewBox="0 0 420 170"><line x1="40" y1="90" x2="380" y2="90" stroke="rgba(127,179,213,.45)" stroke-width="2" stroke-dasharray="6 6"/><circle cx="40" cy="90" r="6" fill="#6fd6ff"/><circle cx="380" cy="90" r="6" fill="#f6d596"/><text x="40" y="72" text-anchor="middle" fill="#eaf6ff" font-size="14">A 甲</text><text x="380" y="72" text-anchor="middle" fill="#eaf6ff" font-size="14">B 乙</text><text x="132" y="120" text-anchor="middle" fill="#6fd6ff" font-size="14">甲走 4x</text><text x="292" y="120" text-anchor="middle" fill="#f6d596" font-size="14">乙走 6x</text><text x="210" y="48" text-anchor="middle" fill="rgba(233,237,242,.7)" font-size="13">全程 30 km</text></svg>',
      s1q: '设 x 小时后两队相遇，甲、乙各走了多少千米？',
      s1: ['甲走 4x km，乙走 6x km', '甲走 6x km，乙走 4x km', '甲走 (4 + x) km，乙走 (6 + x) km', '甲走 4x km，乙走 6(x + 1) km'], s1a: 0,
      s1w: '路程 = 速度 × 时间：甲 4x，乙 6x，两队同时出发，走的时间都是 x 小时。',
      s2q: '等量关系「甲的路程 + 乙的路程 = 30」，列方程正确的是？',
      s2: ['4x + 6x = 30', '6x − 4x = 30', '4x + 6x = 30 × 2', '(4 + 6)x = 30 ÷ 2'], s2a: 0,
      s2w: '4x+6x=30 → 10x=30 → x=3：3 小时后相遇（甲走 12 km，乙走 18 km）。'
    },
    {
      code: 'INTEL-056', tag: '图形情境 · 数轴距离', story: '数轴上点 A 表示 <b>−2</b>，点 B 表示 x，A、B 两点间的距离是 <b>5</b>，且 B 在 A 的右侧。x 是多少？',
      dia: '<svg viewBox="0 0 420 170"><line x1="40" y1="96" x2="380" y2="96" stroke="rgba(127,179,213,.55)" stroke-width="2"/><polygon points="380,96 368,90 368,102" fill="rgba(127,179,213,.55)"/><line x1="120" y1="84" x2="120" y2="108" stroke="#6fd6ff" stroke-width="2"/><text x="120" y="128" text-anchor="middle" fill="#6fd6ff" font-size="14">A：−2</text><line x1="270" y1="84" x2="270" y2="108" stroke="#f6d596" stroke-width="2"/><text x="270" y="128" text-anchor="middle" fill="#f6d596" font-size="14">B：x</text><path d="M120 70 H270" stroke="#f6d596" stroke-width="1.6" stroke-dasharray="4 4"/><text x="195" y="60" text-anchor="middle" fill="#f6d596" font-size="14">距离 5</text><text x="300" y="128" fill="rgba(233,237,242,.5)" font-size="12">B 在 A 右侧</text></svg>',
      s1q: '数轴上两点间的距离 = 右边的数 − 左边的数。A、B 的距离怎样表示？',
      s1: ['x − (−2)', 'x + (−2)', '(−2) − x', '2 − x'], s1a: 0,
      s1w: '距离 = 右 − 左 = x − (−2) = x + 2（B 在 A 右侧，所以 x > −2）。',
      s2q: '根据「距离为 5」列方程，正确的是？',
      s2: ['x − (−2) = 5', '(−2) − x = 5', 'x + (−2) = 5', '5 − x = −2'], s2a: 0,
      s2w: 'x−(−2)=5 → x+2=5 → x=3，即点 B 表示 3。'
    },
    {
      code: 'INTEL-057', tag: '文字情境 · 连续奇数', story: '三个连续奇数的和是 <b>51</b>，求中间的那个奇数。',
      dia: '<svg viewBox="0 0 420 170"><rect x="40" y="56" width="90" height="58" fill="rgba(127,179,213,.12)" stroke="rgba(127,179,213,.55)"/><rect x="165" y="56" width="90" height="58" fill="rgba(246,213,150,.16)" stroke="rgba(246,213,150,.7)"/><rect x="290" y="56" width="90" height="58" fill="rgba(127,179,213,.12)" stroke="rgba(127,179,213,.55)"/><text x="85" y="82" text-anchor="middle" fill="#eaf6ff" font-size="14">前一个</text><text x="85" y="102" text-anchor="middle" fill="#f6d596" font-size="14">x − 2</text><text x="210" y="82" text-anchor="middle" fill="#eaf6ff" font-size="14">中间</text><text x="210" y="102" text-anchor="middle" fill="#f6d596" font-size="14">x</text><text x="335" y="82" text-anchor="middle" fill="#eaf6ff" font-size="14">后一个</text><text x="335" y="102" text-anchor="middle" fill="#f6d596" font-size="14">x + 2</text><text x="210" y="145" text-anchor="middle" fill="rgba(233,237,242,.66)" font-size="13">三个连续奇数 · 和为 51</text></svg>',
      s1q: '相邻两个奇数相差 2。设中间的奇数为 x，另外两个怎样表示？',
      s1: ['前一个 x − 2，后一个 x + 2', '前一个 x − 2，后一个 x + 1', '前一个 x − 1，后一个 x + 2', '三个数都是 x'], s1a: 0,
      s1w: '连续奇数之间都相差 2：前一个 x−2，后一个 x+2；中间为 x 时三者最对称，相加后 −2 与 +2 抵消。',
      s2q: '根据「三个数之和为 51」列方程，正确的是？',
      s2: ['(x − 2) + x + (x + 2) = 51', '(x − 2) + x + (x + 1) = 51', '3x + 2 = 51', '(x − 2) + x = 51'], s2a: 0,
      s2w: '(x−2)+x+(x+2)=51 → 3x=51 → x=17。三个奇数是 15、17、19，和确实是 51。'
    },
    {
      code: 'INTEL-058', tag: '图形情境 · 梯形面积', story: '一块梯形工事示意图的上底是 x m，下底比上底多 <b>2 m</b>，高是 <b>4 m</b>，面积是 <b>24 m²</b>。上底是多少？',
      dia: '<svg viewBox="0 0 420 170"><polygon points="150,30 290,30 350,124 80,124" fill="rgba(127,179,213,.12)" stroke="rgba(127,179,213,.65)" stroke-width="2"/><text x="220" y="22" text-anchor="middle" fill="#f6d596" font-size="14">上底 x</text><text x="215" y="146" text-anchor="middle" fill="#f6d596" font-size="14">下底 x + 2</text><line x1="330" y1="30" x2="330" y2="124" stroke="rgba(233,237,242,.5)" stroke-width="1.4" stroke-dasharray="4 4"/><text x="343" y="82" fill="rgba(233,237,242,.65)" font-size="13">高 4</text><text x="42" y="82" fill="rgba(233,237,242,.65)" font-size="13">面积 24</text></svg>',
      s1q: '设上底为 x m，下底怎样表示？',
      s1: ['下底为 (x + 2) m', '下底为 (x − 2) m', '下底为 2x m', '下底为 x/2 m'], s1a: 0,
      s1w: '下底比上底多 2 m → 下底 = x+2。',
      s2q: '梯形面积 = (上底 + 下底) × 高 ÷ 2。列方程正确的是？',
      s2: ['(x + x + 2) × 4 ÷ 2 = 24', '(x + x + 2) × 4 = 24', '(x + 2) × 4 ÷ 2 = 24', '(x + x + 2) ÷ 2 = 24'], s2a: 0,
      s2w: '(2x+2)×4÷2=24 → 2(2x+2)=24 → 4x+4=24 → x=5：上底 5 m，下底 7 m。'
    }
  ];
  (function () {
    FWSpecops.register({
      id: 'intel', no: '05', name: '情报分析室', nameHtml: '情报<em>分析室</em>', kp: '5.1 文字 / 图形情境 · 设元与列方程',
      desc: '八份前线情报，既有纯文字也有作战图形。每份情报分两步破译：<b>① 设元 / 表示相关量 → ② 找等量关系列方程</b>。列对方程，比急着算答案更重要。',
      tags: ['设元', '等量关系', '图形列方程'], color: '#7fb3d5', bg: './assets-ch5/specops-intel.jpg', shield: 4,
      tip: '列方程三步：① 设未知数（常设较小的量）② 用含 x 的式子表示其他量 ③ 找能画等号的那句话。',
      brief: {
        facts: [
          ['8 份情报', '和倍 · 周长 · 面积 · 等腰三角形 · 相遇 · 数轴 · 连续奇数 · 梯形'],
          ['两步破译', '先过「设元 / 表示」关，再过「列方程」关'],
          ['错选重试', '选错扣 1 格护盾并显示错因，可重新选择'],
          ['提示 H', '帮你排除一个错误选项']
        ]
      },
      make: function (api) {
        var idx = 0, step = 1, locked = false, dimmed = {}, order = [];
        function renderScene(it) {
          api.scene(
            '<div class="in-scene">' +
              '<div class="in-head"><span>' + it.code + ' · 前线情报室</span><span>' + it.tag + '</span></div>' +
              '<div class="in-story">' + it.story + '</div>' +
              '<div class="in-diagram">' + it.dia + '</div>' +
              '<div class="in-foot"><span>5.1 从文字 / 图形中找出等量关系</span><span class="in-stamp">待破译</span></div>' +
            '</div>'
          );
        }
        function render() {
          var it = INTEL[order[idx]];
          locked = false; dimmed = {}; api.clearFeedback();
          api.progress(idx + 1, INTEL.length);
          renderScene(it);
          var q = step === 1 ? it.s1q : it.s2q;
          var opts = step === 1 ? it.s1 : it.s2;
          var ans = step === 1 ? it.s1a : it.s2a;
          var hintLine = step === 1
            ? '第 1 步 · 设元与表示：把题中的数量关系翻译成含 x 的式子。'
            : '第 2 步 · 列方程：把「相等」的那句话写成含 x 的等式（先不用解）。';
          api.panel(
            '<div class="in-stepbar"><div class="in-step ' + (step === 1 ? 'on' : 'done') + '">① 设元 / 表示' + (step === 2 ? ' ✓' : '') + '</div><div class="in-step ' + (step === 2 ? 'on' : '') + '">② 列方程</div></div>' +
            '<div class="sp-q">' + q + '</div>' +
            '<div class="sp-sub">' + hintLine + '</div>' +
            api.choices(opts.map(function (o) { return '<span class="' + (step === 2 ? 'eq' : '') + '">' + o + '</span>'; })) +
            '<div id="inNextWrap"></div>'
          );
          Array.prototype.forEach.call(document.querySelectorAll('#spPanelIn .sp-opt'), function (b) {
            b.onclick = function () { pick(Number(b.getAttribute('data-i'))); };
          });
        }
        function pick(i) {
          if (locked) return;
          var it = INTEL[order[idx]];
          var ans = step === 1 ? it.s1a : it.s2a;
          if (i === ans) {
            locked = true;
            var gain = api.hit(step === 1 ? 90 : 130);
            api.sfx('ok');
            api.markOpt(i, 'ok'); api.disableOpts();
            if (step === 1) {
              api.feedback('<span class="tt">✓ 表示正确　+' + gain + '</span>' + it.s1w +
                '<div style="margin-top:8px"><button class="sp-cta" id="inNext" type="button">进入第 2 步 · 列方程 →</button></div>', 'ok');
              document.getElementById('inNext').onclick = function () { api.sfx('tap'); step = 2; render(); };
            } else {
              /* 盖章 */
              var stamp = document.querySelector('.in-stamp'); if (stamp) stamp.textContent = '已破译 ✓';
              api.feedback('<span class="tt">✓ 方程列对了　+' + gain + '</span>' + it.s2w +
                '<div style="margin-top:8px"><button class="sp-cta" id="inNext" type="button">' + (idx + 1 >= INTEL.length ? '查看情报总评 →' : '下一份情报 →') + '</button></div>', 'ok');
              document.getElementById('inNext').onclick = function () { api.sfx('tap'); next(); };
            }
          } else {
            api.miss(); api.sfx('bad');
            api.markOpt(i, 'bad');
            var b = document.querySelector('#spPanelIn .sp-opt[data-i="' + i + '"]');
            if (b) { b.classList.add('dim'); b.disabled = true; }
            var why = step === 1
              ? '这个表示和题中的数量关系对不上。再看一遍：谁是 x？另一个量比它多、少，还是它的几倍？'
              : '这个等式左右两边表示的不是同一个量（或者漏了「2 倍」）。回到等量关系：哪两样东西是相等的？';
            api.feedback('<span class="tt">✕ 还没对上</span>' + why, 'bad');
          }
        }
        function next() { if (idx + 1 >= INTEL.length) { done(); return; } idx++; step = 1; render(); }
        function done() {
          var st = FWSpecops._state();
          api.finish({
            win: true, title: '八份情报全部破译',
            sub: '文字和图形都能翻译成方程。下次拿到应用题，先问自己：设谁为 x？另一个量怎么表示？哪句话能画等号？',
            stats: [
              { b: Math.round(st.hit / Math.max(1, st.hit + st.miss) * 100) + '%', l: '破译正确率' },
              { b: '×' + st.maxCombo, l: '最高连击' },
              { b: String(st.score), l: '总分' },
              { b: '8 份', l: '破译情报' }
            ]
          });
        }
        function start() { idx = 0; step = 1; order = api.shuffle(INTEL.map(function (_, i) { return i; })); render(); }
        function hint() {
          if (locked) return false;
          var it = INTEL[order[idx]];
          var ans = step === 1 ? it.s1a : it.s2a;
          var n = (step === 1 ? it.s1 : it.s2).length;
          for (var k = 1; k < n; k++) {
            var j = (ans + k) % n;
            if (!dimmed[j]) {
              dimmed[j] = true;
              var b = document.querySelector('#spPanelIn .sp-opt[data-i="' + j + '"]');
              if (b) { b.classList.add('dim'); b.disabled = true; }
              api.toast(step === 1 ? '排除一个错误的表示方式。' : '排除一个错误的方程。');
              return true;
            }
          }
          return false;
        }
        function key(e) { if (e.key === 'Enter' && locked) { var n = document.getElementById('inNext'); if (n) n.click(); } }
        return {
          start: start, stop: function () {}, hint: hint, key: key,
          state: function () { return { idx: idx + 1, step: step, locked: locked }; },
          ans: function () { var it = INTEL[order[idx]]; if (!it) return -1; return step === 1 ? it.s1a : it.s2a; }
        };
      }
    });
  })();
})();