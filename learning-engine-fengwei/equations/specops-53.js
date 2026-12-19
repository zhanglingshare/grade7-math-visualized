/* ============================================================
   特种兵选拔营 · 5.3 实际问题与一元一次方程 + 数学活动
   科目 08《军需官》   配套 / 工程 / 盈亏 / 有余不足 / 比例 / 和差倍分 /
                     数字 / 年龄 / 数量转移 / 利息 / 比赛积分 / 两种商品总价
   科目 09《行军参谋》 相遇 / 追及 / 环形 / 顺逆流 / 顺逆风 / 过隧道 / 平均速度 /
                     日历 / 几何 / 分段计费 / 方案临界 / 检验现实 / 队尾过关 / 两次等距
   科目 10《作战计划室》 无限电码 / 撬棍破障（杠杆）/ 弹道数据表 / 自主建模
   ============================================================ */
(function () {
  'use strict';
  if (!window.FWSpecops) return;
  function fr(n, d) { return '<span class="fr"><i>' + n + '</i><b>' + d + '</b></span>'; }
  function O(t, ok, why) { return { t: t, ok: !!ok, why: why || '' }; }

  (function css53() {
    if (document.getElementById('sp53Style')) return;
    var st = document.createElement('style');
    st.id = 'sp53Style';
    st.textContent = [
      /* 应用题共用：两段式 */
      '.ap-scene{position:absolute;inset:0;padding:clamp(12px,2vw,24px);display:flex;flex-direction:column;gap:9px;font-family:inherit;overflow-y:auto}',
      '.ap-head{display:flex;justify-content:space-between;gap:8px;font-size:10.5px;letter-spacing:.16em;color:var(--sc,rgba(255,180,94,.8));border-bottom:1px solid rgba(255,180,94,.2);padding-bottom:7px}',
      '.ap-tagrow{display:flex;align-items:center;gap:8px;flex-wrap:wrap}',
      '.ap-tag{font-size:10.5px;letter-spacing:.14em;color:#0a0d12;background:var(--sc,#ffb45e);padding:3px 8px;font-weight:700}',
      '.ap-title{font-size:clamp(16px,1.7vw,21px);font-weight:800;letter-spacing:.04em;color:#f4f7fb}',
      '.ap-story{font-size:clamp(13px,1.28vw,16px);line-height:1.8;color:#eaf0f6;letter-spacing:.01em}',
      '.ap-story b{color:#ffd9a0;font-weight:700}',
      '.ap-chips{display:flex;flex-wrap:wrap;gap:6px}',
      '.ap-chip{border:1px solid rgba(255,180,94,.28);background:rgba(24,18,10,.5);padding:4px 8px;font-size:11.5px;color:rgba(255,225,190,.86);letter-spacing:.02em}',
      '.ap-viz{flex:0 0 auto;height:min(33vh,290px);min-height:110px;display:flex;align-items:center;justify-content:center;border:1px solid rgba(255,180,94,.16);background:rgba(10,10,9,.45);overflow:hidden}',
      '.ap-viz svg{width:100%;height:100%;max-height:26vh;display:block}',
      '.ap-foot{margin-top:auto;border-top:1px dashed rgba(255,180,94,.22);padding-top:6px;font-size:10.5px;letter-spacing:.08em;color:rgba(233,237,242,.46)}',
      '.ap-stepbar{display:flex;gap:6px;margin-bottom:12px}',
      '.ap-step{flex:1;border:1px solid rgba(255,180,94,.24);padding:6px 8px;font-size:10.5px;letter-spacing:.1em;color:rgba(233,237,242,.5);text-align:center}',
      '.ap-step.on{border-color:#ffb45e;color:#ffe2ba;background:rgba(70,42,14,.5)}',
      '.ap-step.done{border-color:rgba(132,255,188,.5);color:#aef7ce;background:rgba(16,48,36,.45)}',
      '.ap-setup{font-size:12.5px;line-height:1.6;color:rgba(255,220,180,.82);border-left:2px solid rgba(255,180,94,.6);padding-left:9px;margin-bottom:10px}',

      /* 08 军需官场景 */
      '.dp-body{flex:1 1 auto;min-height:0;display:flex;gap:14px;align-items:stretch}',
      '.dp-left{flex:1 1 auto;min-width:0;display:flex;flex-direction:column;justify-content:center;gap:12px}',
      '.dp-art{flex:0 0 31%;max-height:292px;align-self:center;border:1px solid rgba(255,180,94,.2);background:radial-gradient(ellipse at 50% 50%,rgba(70,44,16,.42),rgba(8,9,11,.5));display:flex;align-items:center;justify-content:center;padding:10px}',
      '.dp-art svg{width:100%;height:100%;max-height:30vh}',
      '.v-specops.mob .ap-scene{position:relative;padding:9px 10px 8px;gap:6px;max-height:36vh}',
      '.v-specops.mob .ap-head{display:none}',
      '.v-specops.mob .ap-title{font-size:14px}',
      '.v-specops.mob .ap-story{font-size:12px;line-height:1.6}',
      '.v-specops.mob .ap-chips{gap:4px}',
      '.v-specops.mob .ap-chip{font-size:10px;padding:2px 5px}',
      '.v-specops.mob .ap-viz{min-height:0;height:auto;max-height:104px;flex:none}',
      '.v-specops.mob .ap-viz svg{max-height:100px}',
      '.v-specops.mob .dp-art{display:none}',
      '.v-specops.mob .ap-foot{display:none}',
      '.v-specops.land .ap-scene{position:absolute;padding:6px 8px;gap:4px;overflow:hidden}',
      '.v-specops.land .ap-head,.v-specops.land .ap-foot{display:none}',
      '.v-specops.land .ap-tag{font-size:8px;padding:1px 4px}',
      '.v-specops.land .ap-title{font-size:10.5px}',
      '.v-specops.land .ap-story{font-size:10px;line-height:1.42}',
      '.v-specops.land .ap-chips{display:none}',
      '.v-specops.land .ap-viz{min-height:0;height:auto;flex:1;border:0;background:transparent}',
      '.v-specops.land .ap-viz svg{max-height:82px}',
      '.v-specops.land .dp-art{display:none}',
      '.mc-scene .ap-viz{background:rgba(6,18,26,.55);border-color:rgba(111,214,255,.18)}',

      /* 10 作战计划室 */
      '.wr-scene{position:absolute;inset:0;padding:clamp(12px,2vw,24px);display:flex;flex-direction:column;gap:9px;font-family:inherit;overflow-y:auto;background:radial-gradient(ellipse at 70% 20%,rgba(70,40,20,.26),transparent 60%)}',
      '.wr-head{display:flex;justify-content:space-between;gap:8px;font-size:10.5px;letter-spacing:.16em;color:rgba(246,213,150,.8);border-bottom:1px solid rgba(246,213,150,.2);padding-bottom:7px}',
      '.wr-viz{flex:1 1 auto;min-height:120px;display:flex;align-items:center;justify-content:center;border:1px solid rgba(246,213,150,.2);background:rgba(10,13,18,.55);padding:10px;overflow:auto}',
      '.wr-viz svg{width:100%;height:100%;max-height:32vh;display:block}',
      '.wr-viz .codebig{font:600 clamp(20px,2.4vw,34px)/1.4 "DejaVu Sans Mono","Noto Sans SC",monospace;color:#ffe9bd;text-align:center;letter-spacing:.02em}',
      '.wr-viz .codebig small{display:block;font-size:11px;letter-spacing:.18em;color:rgba(246,213,150,.55);margin-bottom:6px;font-family:inherit}',
      '.wr-viz .codebig b{color:#84ffbc;font-weight:600}',
      '.wr-viz .datatable{border-collapse:collapse;font-family:"DejaVu Sans Mono","Noto Sans SC",monospace;font-size:clamp(13px,1.3vw,17px);color:#ffe9c2;min-width:72%}',
      '.wr-viz .datatable th,.wr-viz .datatable td{border:1px solid rgba(246,213,150,.3);padding:7px 10px;text-align:center}',
      '.wr-viz .datatable th{background:rgba(70,48,20,.45);color:#ffdca0;font-weight:600;letter-spacing:.06em}',
      '.wr-viz .planbox{font-size:clamp(13px,1.25vw,16px);line-height:1.9;color:#eaf0f6;text-align:left;max-width:92%}',
      '.wr-viz .planbox b{color:#f6d596}',
      '.wr-note{font-size:11.5px;line-height:1.6;color:rgba(233,237,242,.6);border-top:1px dashed rgba(246,213,150,.2);padding-top:6px}',
      '.v-specops.mob .wr-scene{position:relative;padding:9px 10px 8px;gap:6px;max-height:34vh}',
      '.v-specops.mob .wr-head{display:none}',
      '.v-specops.mob .wr-viz{min-height:0;max-height:120px;padding:6px}',
      '.v-specops.mob .wr-viz svg{max-height:110px}',
      '.v-specops.mob .wr-viz .datatable{font-size:12px;min-width:86%}',
      '.v-specops.mob .wr-viz .datatable th,.v-specops.mob .wr-viz .datatable td{padding:4px 5px}',
      '.v-specops.mob .wr-viz .planbox{font-size:11.5px;line-height:1.6}',
      '.v-specops.mob .wr-note{display:none}',
      '.v-specops.land .wr-scene{position:absolute;padding:5px 7px;gap:3px;overflow:hidden}',
      '.v-specops.land .wr-head,.v-specops.land .wr-note{display:none}',
      '.v-specops.land .wr-viz{min-height:0;padding:3px;border:0;background:transparent}',
      '.v-specops.land .wr-viz svg{max-height:100px}',
      '.v-specops.land .wr-viz .datatable{font-size:10.5px;min-width:96%}',
      '.v-specops.land .wr-viz .datatable th,.v-specops.land .wr-viz .datatable td{padding:2px 3px}',
      '.v-specops.land .wr-viz .planbox{font-size:9.5px;line-height:1.45}'
    ].join('\n');
    st.textContent += '\n' + [
      '.v-specops.land #spPanelIn > .sp-sub{display:none}',
      '.v-specops.land .sp-panel-in{padding:7px 8px}',
      '.v-specops.land .ap-stepbar{margin-bottom:5px}',
      '.v-specops.land .ap-step{padding:3px 4px;font-size:9px}',
      '.v-specops.land .ap-setup{font-size:10px;line-height:1.42;margin-bottom:5px;padding-left:6px}',
      '.v-specops.land #spPanelIn .sp-q{font-size:14px;line-height:1.3}',
      '.v-specops.land .sp-opt{padding-top:3px;padding-bottom:3px;min-height:32px}',
      '.v-specops.land .sp-opts{gap:4px;margin-top:5px}',
      '.v-specops.land .wr-viz .codebig{font-size:14px;line-height:1.4;white-space:nowrap}',
      '@media (max-height:700px) and (orientation:portrait){',
      '.v-specops.mob .ap-scene{max-height:26vh}',
      '.v-specops.mob .ap-chips{display:none}',
      '.v-specops.mob .ap-story{font-size:11.5px;line-height:1.5}',
      '.v-specops.mob .ap-title{font-size:13px}',
      '.v-specops.mob .ap-viz{max-height:74px}',
      '.v-specops.mob .ap-viz svg{max-height:70px}',
      '.v-specops.mob .wr-scene{max-height:25vh}',
      '.v-specops.mob .ng-scene{max-height:27vh}',
      '}'
    ].join('\n');
    document.head.appendChild(st);
  })();

  /* ============================================================
     应用题通用引擎（08 / 09 共用）
     ============================================================ */
  function makeApplied(def) {
    return function (api) {
      var idx = 0, step = 1, locked = false, dimmed = {}, order = [], cases = [], phase = 'q';
      function cur() { return cases[order[idx]]; }
      function prep(c) {
        var cp = {};
        for (var k in c) if (Object.prototype.hasOwnProperty.call(c, k)) cp[k] = c[k];
        cp.eqChoices = api.shuffle(c.eq.opts.map(function (o) { return { t: o.t, ok: !!o.ok, why: o.why || '' }; }));
        cp.ansChoices = api.shuffle(c.ans.opts.map(function (o) { return { t: o.t, ok: !!o.ok, why: o.why || '' }; }));
        return cp;
      }
      function render() {
        var c = cur();
        locked = false; dimmed = {}; phase = 'q'; api.clearFeedback();
        var total = cases.length * 2;
        api.progress(idx * 2 + step, total);
        api.scene(c.scene());
        var curStep = step, q = curStep === 1 ? (c.eqQ || '第一步 · 根据题意列方程，正确的是？') : (c.ansQ || '第二步 · 解方程，得出答案：');
        var choices = curStep === 1 ? c.eqChoices : c.ansChoices;
        api.panel(
          '<div class="ap-stepbar"><div class="ap-step ' + (curStep === 1 ? 'on' : 'done') + '">① 找等量关系 · 列方程' + (curStep === 2 ? ' ✓' : '') + '</div><div class="ap-step ' + (curStep === 2 ? 'on' : '') + '">② 解方程 · 回到实际</div></div>' +
          '<div class="sp-step-k">' + c.tag + ' · ' + (idx + 1) + ' / ' + cases.length + ' · 第 ' + curStep + ' 步</div>' +
          '<div class="ap-setup">' + c.setup + '</div>' +
          '<div class="sp-q">' + q + '</div>' +
          '<div class="sp-sub">' + (curStep === 1 ? '先找题里「同一个量」的两种表示，用等号把它们连起来。' : '解出 x 后，看清题目问的是什么，再检查结果是否符合实际。') + '</div>' +
          api.choices(choices.map(function (o) { return '<span class="' + (curStep === 1 ? 'eq' : '') + '">' + o.t + '</span>'; })) +
          '<div id="apNextWrap"></div>'
        );
        Array.prototype.forEach.call(document.querySelectorAll('#spPanelIn .sp-opt'), function (b) {
          b.onclick = function () { pick(Number(b.getAttribute('data-i'))); };
        });
      }
      function pick(i) {
        if (locked) return;
        var c = cur(), choices = step === 1 ? c.eqChoices : c.ansChoices, o = choices[i];
        if (o.ok) {
          locked = true;
          var gain = api.hit(step === 1 ? 100 : 120);
          api.sfx('ok');
          api.markOpt(i, 'ok'); api.disableOpts();
          if (step === 1) {
            var eqWhy = o.why || c.eq.why || '';
            api.feedback('<span class="tt">✓ 等量关系找对了　+' + gain + '</span>' + eqWhy +
              '<div style="margin-top:8px"><button class="sp-cta" id="apNext" type="button">进入第 2 步 · 解方程 →</button></div>', 'ok');
            document.getElementById('apNext').onclick = function () { api.sfx('tap'); step = 2; render(); };
          } else {
            var stamp = document.querySelector('.ap-viz, .dp-body');
            if (stamp) stamp.classList.add('solved');
            api.feedback('<span class="tt">✓ 答案正确　+' + gain + '</span>' + (o.why || c.ans.why || '') +
              '<div class="ap-verify sp-mono" style="margin-top:7px;font-size:12.5px;color:rgba(174,247,206,.88)">检验：' + c.verify + '</div>' +
              '<div style="margin-top:8px"><button class="sp-cta" id="apNext" type="button">' + (idx + 1 >= cases.length ? '查看总评 →' : '下一题 →') + '</button></div>', 'ok');
            document.getElementById('apNext').onclick = function () { api.sfx('tap'); next(); };
          }
        } else {
          api.miss(); api.sfx('bad'); dimmed[i] = true;
          api.markOpt(i, 'bad');
          var b = document.querySelector('#spPanelIn .sp-opt[data-i="' + i + '"]');
          if (b) { b.classList.add('dim'); b.disabled = true; }
          api.feedback('<span class="tt">✕ 还不对</span>' + (o.why || (step === 1 ? '这个方程左右两边表示的不是同一个量，或符号/系数写错了。回到题中找「相等」的那句话。' : '结果不对，把这个选项代回方程或重新解一遍。')), 'bad');
        }
      }
      function next() { if (idx + 1 >= cases.length) { done(); return; } idx++; step = 1; render(); }
      function done() {
        var st = FWSpecops._state();
        api.finish({
          win: true, title: def.doneTitle,
          sub: def.doneSub,
          stats: [
            { b: Math.round(st.hit / Math.max(1, st.hit + st.miss) * 100) + '%', l: '解题正确率' },
            { b: '×' + st.maxCombo, l: '最高连击' },
            { b: String(st.score), l: '总分' },
            { b: cases.length + ' 题', l: '完成题数' }
          ]
        });
      }
      function start() {
        idx = 0; step = 1;
        cases = def.cases.map(prep);
        order = api.shuffle(cases.map(function (_, i) { return i; }));
        render();
      }
      function hint() {
        if (locked) return false;
        var c = cur(), choices = step === 1 ? c.eqChoices : c.ansChoices;
        var ansIdx = -1;
        for (var i = 0; i < choices.length; i++) if (choices[i].ok) ansIdx = i;
        for (var k = 1; k < choices.length; k++) {
          var j = (ansIdx + k) % choices.length;
          if (!dimmed[j]) {
            dimmed[j] = true;
            var b = document.querySelector('#spPanelIn .sp-opt[data-i="' + j + '"]');
            if (b) { b.classList.add('dim'); b.disabled = true; }
            api.toast(step === 1 ? '排除一个错误方程。等量关系：' + c.eqHint : '排除一个错误答案。');
            return true;
          }
        }
        return false;
      }
      function key(e) { if (e.key === 'Enter' && locked) { var n = document.getElementById('apNext'); if (n) n.click(); } }
      return {
        start: start, stop: function () {}, hint: hint, key: key,
        state: function () { return { idx: idx + 1, step: step, locked: locked, tag: cur() ? cur().tag : null }; },
        ans: function () {
          var c = cur(); if (!c) return -1;
          var choices = step === 1 ? c.eqChoices : c.ansChoices;
          for (var i = 0; i < choices.length; i++) if (choices[i].ok) return i;
          return -1;
        }
      };
    };
  }

  /* ---------- 08 场景 ---------- */
  function depotScene(c) {
    return '<div class="ap-scene dp-scene" style="--sc:#ffb45e">' +
      '<div class="ap-head"><span>军需调度中心 · SUPPLY-08</span><span>5.3 实际问题与一元一次方程</span></div>' +
      '<div class="dp-body">' +
        '<div class="dp-left">' +
          '<div class="ap-tagrow"><span class="ap-tag">' + c.tag + '</span><span class="ap-title">' + c.title + '</span></div>' +
          '<div class="ap-story">' + c.story + '</div>' +
          '<div class="ap-chips">' + (c.chips || []).map(function (t) { return '<span class="ap-chip">' + t + '</span>'; }).join('') + '</div>' +
        '</div>' +
        '<div class="dp-art">' + crateSvg() + '</div>' +
      '</div>' +
      '<div class="ap-foot">等量关系 → 列方程 → 解方程 → 检验是否符合实际</div>' +
    '</div>';
  }
  function crateSvg() {
    return '<svg viewBox="0 0 240 200" preserveAspectRatio="xMidYMid meet">' +
      '<rect x="34" y="96" width="82" height="70" fill="rgba(255,180,94,.12)" stroke="rgba(255,180,94,.65)" stroke-width="2"/>' +
      '<rect x="132" y="62" width="78" height="104" fill="rgba(255,180,94,.16)" stroke="rgba(255,180,94,.75)" stroke-width="2"/>' +
      '<rect x="42" y="54" width="64" height="42" fill="rgba(255,180,94,.1)" stroke="rgba(255,180,94,.5)" stroke-width="1.6"/>' +
      '<path d="M34 118 H116 M34 142 H116 M132 88 H210 M132 120 H210 M132 152 H210" stroke="rgba(255,180,94,.4)" stroke-width="1.2"/>' +
      '<path d="M34 118 L24 138 M116 118 L126 138" stroke="rgba(255,180,94,.35)" stroke-width="2"/>' +
      '<circle cx="171" cy="104" r="14" fill="none" stroke="rgba(255,180,94,.75)" stroke-width="2"/>' +
      '<path d="M165 104 L170 109 L178 99" fill="none" stroke="#84ffbc" stroke-width="2.4" stroke-linecap="round"/>' +
      '<text x="120" y="188" text-anchor="middle" fill="rgba(255,210,160,.45)" font-size="9" letter-spacing="4">SUPPLY DEPOT · LOGISTICS</text>' +
    '</svg>';
  }

  var SUPPLY = [
    {
      tag: '配套问题', title: '无人机装配车间',
      story: '装配车间有 <b>25 名技工</b>，每人每天可造 <b>1 个机身</b>或 <b>6 条机臂</b>。1 个机身要配 4 条机臂，每天生产的机身和机臂恰好配套。应安排多少人造机身？',
      chips: ['25 名技工', '1 机身 ∶ 4 机臂', '每人：1 机身 或 6 机臂'], setup: '设安排 x 人造机身，则造机臂的有 (25 − x) 人。机身每天产 x 个，机臂每天产 6(25 − x) 条。', eqHint: '机身数 × 4 = 机臂数',
      eq: { opts: [
        O('4x = 6(25 − x)', 1, '1 个机身配 4 条机臂，所以 x 个机身需要 4x 条机臂；造机臂的 (25−x) 人每天生产 6(25−x) 条，两者相等。'),
        O('x = 6(25 − x)', 0, '左边只算了机身数 x，忘了每个机身要配 4 条机臂。'),
        O('6x = 4(25 − x)', 0, '比例写反了：造机身的人每天只造 1 个，造机臂的人每天造 6 条。'),
        O('4x + 6x = 25', 0, '等式两边应该是「机臂需求」和「机臂产量」，不是把人数和产量相加。')
      ] },
      ans: { opts: [
        O('15 人', 1, '4x = 6(25−x) → 4x = 150 − 6x → 10x = 150 → x = 15。造机身的 15 人，造机臂的 10 人。'),
        O('10 人', 0, '10 是造机臂的人数（25−15=10），题目问的是造机身的人数。'),
        O('12 人', 0, '代回：4×12=48 条需求，6×13=78 条产量，不配套。'),
        O('16 人', 0, '代回：4×16=64 条需求，6×9=54 条产量，多了 10 条。')
      ] },
      verify: '15 个机身需要 15×4=60 条机臂；10 人造机臂 10×6=60 条，恰好配套 ✓'
    },
    {
      tag: '工程问题', title: '工事构筑',
      story: '一段战壕，甲班单独挖需 <b>12 小时</b>，乙班单独挖需 <b>24 小时</b>。甲班先挖 <b>3 小时</b>，然后两班合作，还需合作多少小时才能完成？',
      chips: ['甲独做 12 h', '乙独做 24 h', '甲先做 3 h'], setup: '设还需合作 x 小时。把整段战壕看作单位「1」：甲每小时完成 1/12，乙每小时完成 1/24。', eqHint: '甲先做的量 + 两班合作的量 = 1',
      eq: { opts: [
        O('3 × ' + fr('1', '12') + ' + (' + fr('1', '12') + ' + ' + fr('1', '24') + ')x = 1', 1, '甲先做 3 小时完成 3/12；合作 x 小时完成 (1/12+1/24)x；两部分加起来是全部工程 1。'),
        O('(' + fr('1', '12') + ' + ' + fr('1', '24') + ')x = 1', 0, '漏掉了甲班先挖 3 小时完成的那部分。'),
        O('3 × ' + fr('1', '12') + ' + (' + fr('1', '12') + ' − ' + fr('1', '24') + ')x = 1', 0, '两班合作效率应相加，不是相减。'),
        O('(' + fr('1', '12') + ' + ' + fr('1', '24') + ')x = 3 × ' + fr('1', '12'), 0, '等量关系错了：两部分工作量之和应等于总工程 1，不是等于甲先做的量。')
      ] },
      ans: { opts: [
        O('6 小时', 1, '3/12 + (1/8)x = 1 → 1/4 + x/8 = 1 → x/8 = 3/4 → x = 6。'),
        O('8 小时', 0, '代回：1/4 + 8/8 = 1.25 > 1，超期了。'),
        O('4 小时', 0, '代回：1/4 + 4/8 = 0.75 < 1，还没挖完。'),
        O('9 小时', 0, '1/4 + 9/8 > 1，两队不可能干这么久还只完成这一段。')
      ] },
      verify: '甲先做 3/12 = 1/4；合作 6 小时做 6×(1/12+1/24) = 6×1/8 = 3/4；1/4+3/4 = 1 ✓'
    },
    {
      tag: '盈亏问题', title: '作战靴折扣',
      story: '军需商店把一批作战靴按进价提高 <b>50%</b> 标价，换季时按标价 <b>8 折</b>出售，每双仍获利 <b>40 元</b>。每双作战靴的进价是多少元？',
      chips: ['提价 50% 标价', '按标价 8 折卖', '每双仍赚 40 元'], setup: '设每双进价 x 元，则标价为 (1+50%)x 元，8 折售价为 (1+50%)x × 0.8 元。', eqHint: '售价 − 进价 = 利润 40 元',
      eq: { opts: [
        O('(1 + 50%)x × 0.8 − x = 40', 1, '售价 = 标价的 8 折 = 1.5x×0.8 = 1.2x；售价 − 进价 = 利润：1.2x − x = 40。'),
        O('(1 + 50%)x × 0.8 = 40', 0, '左边是打折后的售价，不是利润；利润 = 售价 − 进价。'),
        O('(1 + 50%)x − 0.8x = 40', 0, '打折是在标价基础上打 8 折，不是直接减 0.8x。'),
        O('x × 0.8 × 50% = 40', 0, '进价 × 0.8 不是售价，也没有按「提价 50%」标价。')
      ] },
      ans: { opts: [
        O('200 元', 1, '1.5x×0.8 − x = 40 → 1.2x − x = 40 → 0.2x = 40 → x = 200。'),
        O('160 元', 0, '代回：售价 240 元，进价 160 元，利润 80 元，不是 40 元。'),
        O('250 元', 0, '代回：售价 300 元，进价 250 元，利润 50 元，不是 40 元。'),
        O('180 元', 0, '代回：售价 216 元，进价 180 元，利润 36 元，不是 40 元。')
      ] },
      verify: '进价 200 元 → 标价 300 元 → 8 折售价 240 元 → 利润 240−200 = 40 元 ✓'
    },
    {
      tag: '有余不足', title: '边防哨所分面罩',
      story: '给边防哨所分发防护面罩：每所分 <b>8 个</b>，还剩 <b>12 个</b>；每所分 <b>10 个</b>，还差 <b>8 个</b>。一共有多少只面罩？',
      chips: ['每所 8 个 → 余 12', '每所 10 个 → 差 8'], setup: '设有 x 个哨所。按第一种分法，面罩总数是 8x + 12；按第二种分法，面罩总数是 10x − 8。', eqHint: '两种分法表示的是同一批面罩',
      eq: { opts: [
        O('8x + 12 = 10x − 8', 1, '同一批面罩：第一种分法总数 8x+12，第二种分法总数 10x−8，两者相等。'),
        O('8x − 12 = 10x + 8', 0, '「余」表示还要加上去，「差」表示不够要减去；符号正好反了。'),
        O('8x + 12 = 10x + 8', 0, '每所分 10 个是「差 8 个」，总数应为 10x−8，不是加 8。'),
        O('8x − 12 = 10x − 8', 0, '「每所 8 个余 12 个」表示发完还有 12 个，总数是 8x+12，不是减。')
      ] },
      ans: { opts: [
        O('92 只', 1, '8x+12 = 10x−8 → 20 = 2x → x = 10 个哨所；面罩 8×10+12 = 92 只。'),
        O('80 只', 0, '80 只是 8×10，忘了加上余下的 12 只。'),
        O('100 只', 0, '100 只是 10×10，第二种分法还差 8 只，应该是 92 只。'),
        O('88 只', 0, '代回：每所分 10 个时只有 88 只，还差 12 只，不是 8 只。')
      ] },
      verify: '10 个哨所：每所 8 个用 80 只，余 12 只 → 92 只；每所 10 个需 100 只，差 8 只 → 92 只 ✓'
    },
    {
      tag: '比例分配', title: '三排物资配给',
      story: '三个排按 <b>2 ∶ 3 ∶ 5</b> 的比例领取 <b>240 箱</b>补给。第三排领到多少箱？',
      chips: ['2 ∶ 3 ∶ 5', '共 240 箱'], setup: '设每一份为 x 箱，则三个排分别领 2x、3x、5x 箱。', eqHint: '三排箱数之和 = 240',
      eq: { opts: [
        O('2x + 3x + 5x = 240', 1, '三排分别是 2x、3x、5x 箱，合起来 10x = 240，x = 24。'),
        O('2x + 3x + 5x + x = 240', 0, 'x 已经是「一份」，不需要再把 x 本身加进去。'),
        O('10x = 2400', 0, '总数是 240，不是 2400；10x = 240 才對。'),
        O('2x + 3x + 5x = 240 ÷ 10', 0, '左边已经是三排之和，应等于总数 240，不应再除以 10。')
      ] },
      ans: { opts: [
        O('120 箱', 1, '10x = 240 → x = 24；第三排是 5x = 5×24 = 120 箱。'),
        O('48 箱', 0, '48 箱是第一排 2x = 48，不是第三排。'),
        O('72 箱', 0, '72 箱是第二排 3x = 72，不是第三排。'),
        O('24 箱', 0, '24 箱只是「一份」x，第三排占 5 份。')
      ] },
      verify: '2×24=48，3×24=72，5×24=120；48+72+120 = 240 ✓'
    },
    {
      tag: '和差倍分', title: '弹药基数',
      story: '三个班共领 <b>360 发</b>子弹。二班比一班多领 <b>20 发</b>，三班领的是一班的 <b>2 倍</b>。三班领到多少发？',
      chips: ['三个班共 360 发', '二班 = 一班 + 20', '三班 = 一班的 2 倍'], setup: '设一班领 x 发，则二班领 (x + 20) 发，三班领 2x 发。', eqHint: '一班 + 二班 + 三班 = 360',
      eq: { opts: [
        O('x + (x + 20) + 2x = 360', 1, '三个班的量都用含 x 的式子表示：x、(x+20)、2x，相加等于 360。'),
        O('x + (x − 20) + 2x = 360', 0, '二班比一班「多 20」，应是 x+20，不是 x−20。'),
        O('x + (x + 20) + x/2 = 360', 0, '三班是一班的 2 倍，应是 2x，不是 x/2。'),
        O('3x + 20 = 360', 0, '把三班也当成了 x；三班是 2x，所以 x+x+2x = 4x。')
      ] },
      ans: { opts: [
        O('170 发', 1, 'x+(x+20)+2x = 360 → 4x+20 = 360 → 4x = 340 → x = 85；三班 2x = 170 发。'),
        O('85 发', 0, '85 发是一班领的 x，题目问三班（是一班的 2 倍）。'),
        O('105 发', 0, '105 发是二班领的 x+20，不是三班。'),
        O('90 发', 0, '代回：一班 90，二班 110，三班 180，总和 380 ≠ 360。')
      ] },
      verify: '一班 85 发，二班 105 发，三班 170 发；85+105+170 = 360 ✓'
    },
    {
      tag: '数字问题', title: '两位密码本',
      story: '一个两位密码，十位数字比个位数字大 <b>3</b>。把十位与个位对调后，新数与原数的和是 <b>121</b>。原来的密码是多少？',
      chips: ['十位 = 个位 + 3', '原数 + 新数 = 121'], setup: '设个位数字为 x，则十位数字为 (x + 3)。原数 = 10(x + 3) + x，新数 = 10x + (x + 3)。', eqHint: '原数 + 新数 = 121（注意：十位数字要乘 10）',
      eq: { opts: [
        O('[10(x + 3) + x] + [10x + (x + 3)] = 121', 1, '两位数 = 10×十位数字 + 个位数字：原数 10(x+3)+x，新数 10x+(x+3)，相加得 121。'),
        O('(x + 3) + x = 121', 0, '这只是十位与个位数字之和，不是两个两位数之和；十位数字要乘 10。'),
        O('[10(x + 3) + x] − [10x + (x + 3)] = 121', 0, '题目说的是「和是 121」，不是差。'),
        O('10(x + 3) + x + x = 121', 0, '只写了原数再加一个个位数字，漏掉了对调后的新数。')
      ] },
      ans: { opts: [
        O('74', 1, '原式化简：11x+30 + 11x+3 = 121 → 22x+33 = 121 → 22x = 88 → x = 4，十位 7，原数 74。'),
        O('47', 0, '47 是对调后的新数（十位 4、个位 7），而题设十位比个位大 3，原数应为 74。'),
        O('73', 0, '73 对调后是 37，73+37 = 110，不是 121。'),
        O('37', 0, '37 的十位比个位小，而且 37+73 = 110 ≠ 121。')
      ] },
      verify: '原数 74，新数 47；74 + 47 = 121；十位 7 比个位 4 大 3 ✓'
    },
    {
      tag: '年龄问题', title: '班长与小周',
      story: '今年班长的年龄是小周年龄的 <b>3 倍</b>，<b>10 年后</b>班长的年龄是小周的 <b>2 倍</b>。今年班长多少岁？',
      chips: ['今年：班长 = 3 × 小周', '10 年后：班长 = 2 × 小周'], setup: '设今年小周 x 岁，则今年班长 3x 岁；10 年后小周 (x+10) 岁，班长 (3x+10) 岁。', eqHint: '10 年后：班长年龄 = 2 × 小周年龄',
      eq: { opts: [
        O('3x + 10 = 2(x + 10)', 1, '10 年后两人都长了 10 岁：班长 3x+10，小周 x+10，班长是小周的 2 倍。'),
        O('3x + 10 = 2x + 10', 0, '右边忘记把「2 倍」乘到 (x+10) 上；2 倍要乘整个 10 年后小周的年龄。'),
        O('3(x + 10) = 2(x + 10)', 0, '10 年后班长是 3x+10，不是把今年的 3 倍关系再套到 10 年后。'),
        O('3x = 2(x + 10)', 0, '左边漏了班长 10 年后也长了 10 岁（应为 3x+10）。')
      ] },
      ans: { opts: [
        O('30 岁', 1, '3x+10 = 2(x+10) → 3x+10 = 2x+20 → x = 10；班长今年 3×10 = 30 岁。'),
        O('10 岁', 0, '10 岁是小周今年的年龄，题目问班长。'),
        O('20 岁', 0, '代回：10 年后班长 30 岁，小周 20 岁，30 不是 20 的 2 倍（是 1.5 倍）。'),
        O('40 岁', 0, '代回：小周今年约 13.3 岁，不符合 3 倍关系。')
      ] },
      verify: '小周 10 岁、班长 30 岁；10 年后 20 岁与 40 岁，40 = 2×20 ✓'
    },
    {
      tag: '数量转移', title: '弹药库调拨',
      story: '甲库有 <b>140 箱</b>弹药，乙库有 <b>100 箱</b>。从甲库调 x 箱到乙库后，乙库的箱数是甲库的 <b>2 倍</b>。从甲库调走了多少箱？',
      chips: ['甲 140 箱', '乙 100 箱', '调 x 箱后：乙 = 2 × 甲'], setup: '从甲调 x 箱到乙：甲库剩 (140 − x) 箱，乙库有 (100 + x) 箱。', eqHint: '调拨后：乙库 = 2 × 甲库',
      eq: { opts: [
        O('100 + x = 2(140 − x)', 1, '甲调出 x 后剩 140−x，乙调入 x 后有 100+x；乙是甲的 2 倍：100+x = 2(140−x)。'),
        O('100 − x = 2(140 + x)', 0, '调拨方向反了：甲减少 x、乙增加 x。'),
        O('140 − x = 2(100 + x)', 0, '倍数是「乙是甲的 2 倍」，应把甲乘以 2，不是把乙乘以 2。'),
        O('100 + x = 140 − x', 0, '这个方程表示两库相等，不是乙库是甲库的 2 倍。')
      ] },
      ans: { opts: [
        O('60 箱', 1, '100+x = 280−2x → 3x = 180 → x = 60；调后甲 80 箱、乙 160 箱。'),
        O('40 箱', 0, '代回：甲 100 箱、乙 140 箱，不是 2 倍关系。'),
        O('80 箱', 0, '80 是调拨后甲库剩下的箱数，题目问调走多少箱（140−80=60）。'),
        O('20 箱', 0, '代回：甲 120 箱、乙 120 箱，两库相等，不是 2 倍。')
      ] },
      verify: '调走 60 箱：甲 140−60=80 箱，乙 100+60=160 箱，160 = 2×80 ✓'
    },
    {
      tag: '利息问题', title: '退伍安置金',
      story: '小李把 <b>30000 元</b>退伍安置金存入银行，定期 <b>两年</b>，到期取回本息和 <b>31260 元</b>。设年利率为 x，这笔存款的年利率是多少？',
      chips: ['本金 30000 元', '定期 2 年', '本息和 31260 元'], setup: '利息 = 本金 × 年利率 × 年数。两年利息 = 30000 × x × 2，本息和 = 本金 + 利息。', eqHint: '本金 × (1 + 年利率 × 2) = 本息和',
      eq: { opts: [
        O('30000(1 + 2x) = 31260', 1, '本息和 = 本金 + 本金×年利率×2 = 30000(1+2x)，等于 31260。'),
        O('30000(1 + x) = 31260', 0, '只算了一年利息；定期是两年，利息要乘 2。'),
        O('30000 × 2x = 31260', 0, '左边只是两年利息，不是本息和（本息和要加上本金 30000）。'),
        O('30000(1 + 2x) = 31260 − 30000', 0, '右边只写了两年的利息 1260，左边却是本息和，两边表示的量不一致。')
      ] },
      ans: { opts: [
        O('2.1%', 1, '30000(1+2x)=31260 → 1+2x=1.042 → 2x=0.042 → x=0.021=2.1%。'),
        O('1.05%', 0, '这是把 2.1% 除以 2 得到的「平均每年」，但年利率 x 本身满足 2x=4.2%，x=2.1%，不用再除。'),
        O('4.2%', 0, '4.2% 是两年的总利率 2x，年利率要再除以 2。'),
        O('0.21%', 0, '代回：30000×0.21%×2=126 元利息，本息和 30126，远少于 31260。')
      ] },
      verify: '利息 = 30000 × 2.1% × 2 = 1260 元；本息和 = 30000 + 1260 = 31260 元 ✓'
    },
    {
      tag: '比赛积分', title: '军事比武',
      story: '军事比武共赛 <b>10 场</b>，某班保持不败（胜或平）。胜一场得 <b>3 分</b>，平一场得 <b>1 分</b>，最后共得 <b>22 分</b>。这个班胜了几场？',
      chips: ['共 10 场 · 不败', '胜 3 分 / 场', '平 1 分 / 场', '总 22 分'], setup: '设胜了 x 场，则平了 (10 − x) 场。胜场得分 3x，平场得分 (10 − x)。', eqHint: '胜场总分 + 平场总分 = 22',
      eq: { opts: [
        O('3x + (10 − x) = 22', 1, '胜 x 场得 3x 分；平 (10−x) 场得 1×(10−x) 分；总分为 22。'),
        O('3x + 3(10 − x) = 22', 0, '平一场只得 1 分，不是 3 分。'),
        O('x + (10 − x) = 22', 0, '胜一场得 3 分，胜场得分应是 3x，不是 x。'),
        O('3x = 22', 0, '漏掉了平局得到的分数；10 场不败说明还有 (10−x) 场平局。')
      ] },
      ans: { opts: [
        O('6 场', 1, '3x+10−x = 22 → 2x = 12 → x = 6：胜 6 场、平 4 场，得分 18+4 = 22。'),
        O('4 场', 0, '4 是平局场数（10−6=4），题目问胜了几场。'),
        O('5 场', 0, '代回：胜 5 场得 15 分，平 5 场得 5 分，共 20 分，不是 22 分。'),
        O('7 场', 0, '代回：胜 7 场得 21 分，平 3 场得 3 分，共 24 分，不是 22 分。')
      ] },
      verify: '胜 6 场 ×3 分 = 18 分；平 4 场 ×1 分 = 4 分；18+4 = 22 分，且 6+4 = 10 场 ✓'
    },
    {
      tag: '两种商品总价', title: '防寒装备采购',
      story: '采购防寒手套和护膝共 <b>30 件</b>：手套每副 <b>15 元</b>，护膝每副 <b>25 元</b>，一共花了 <b>560 元</b>。采购了手套多少副？',
      chips: ['共 30 件', '手套 15 元/副', '护膝 25 元/副', '总价 560 元'], setup: '设手套采购 x 副，则护膝采购 (30 − x) 副。手套总价 15x 元，护膝总价 25(30 − x) 元。', eqHint: '手套总价 + 护膝总价 = 560 元',
      eq: { opts: [
        O('15x + 25(30 − x) = 560', 1, '手套 x 副共 15x 元；护膝 (30−x) 副共 25(30−x) 元；合计 560 元。'),
        O('15x + 25(x − 30) = 560', 0, '护膝数量是 (30−x) 副，不是 (x−30)。'),
        O('25x + 15(30 − x) = 560', 0, '如果设手套为 x，手套每副 15 元，应是 15x；25x 表示设的是护膝。'),
        O('15x + 25x = 560', 0, '护膝不是 x 副，而是 (30−x) 副。')
      ] },
      ans: { opts: [
        O('19 副', 1, '15x + 750 − 25x = 560 → −10x = −190 → x = 19；护膝 11 副。'),
        O('11 副', 0, '11 是护膝的副数（30−19=11），题目问手套。'),
        O('18 副', 0, '代回：18×15 + 12×25 = 270+300 = 570 元，多了 10 元。'),
        O('20 副', 0, '代回：20×15 + 10×25 = 300+250 = 550 元，少了 10 元。')
      ] },
      verify: '手套 19 副 ×15 元 = 285 元；护膝 11 副 ×25 元 = 275 元；合计 560 元，共 30 件 ✓'
    }
  ];

  (function () {
    FWSpecops.register({
      id: 'supply', no: '08', name: '军需官', nameHtml: '军需<em>官</em>', kp: '5.3 实际问题 · 配套 / 工程 / 盈亏 / 分配 / 比例 / 数字 / 年龄 / 利息 / 积分',
      desc: '十二道军需调度任务，覆盖 5.3 最常考的实际问题。每题两步：<b>① 找等量关系列方程 → ② 解方程回到实际</b>。方程列错，后面全盘皆输；列对了，还要看清代的是哪个量。',
      tags: ['配套', '工程', '盈亏', '有余不足', '比例', '利息'], color: '#ffb45e', bg: './assets-ch5/specops-depot.jpg', shield: 5,
      tip: '应用题先找「同一个量」：同一个总数、同一个价格、同一个距离……用两种方法表示它，就能画等号。',
      brief: {
        facts: [
          ['12 道应用题', '配套 · 工程 · 盈亏 · 有余不足 · 比例 · 和差倍分 · 数字 · 年龄 · 转移 · 利息 · 积分 · 总价'],
          ['两步作答', '先选方程，再选结果；两关都过才算拿下'],
          ['错选解析', '每个错误选项都有针对性的错因说明'],
          ['护盾 5 格', '选错扣 1 格并显示解析，可重新选']
        ]
      },
      make: makeApplied({
        cases: SUPPLY.map(function (c) {
          var x = {}; for (var k in c) if (Object.prototype.hasOwnProperty.call(c, k)) x[k] = c[k];
          x.scene = function () { return depotScene(c); }; return x;
        }),
        doneTitle: '军需调度全部完成',
        doneSub: '12 道实际问题、24 步全部拿下。下次看到应用题，先问：题里哪句话可以画等号？'
      })
    });
  })();

  /* ============================================================
     09 行军参谋 —— 场景示意 SVG
     ============================================================ */
  var C1 = '#6fd6ff', CG = '#ffb45e', CS = '#eaf0f6', CM = 'rgba(233,237,242,.6)';
  function svgWrap(inner) { return '<svg viewBox="0 0 480 180" preserveAspectRatio="xMidYMid meet" font-family="Noto Sans SC, Microsoft YaHei, sans-serif">' + inner + '</svg>'; }
  function arrow(x1, y1, x2, y2, col, w) {
    var dx = x2 - x1, dy = y2 - y1, L = Math.sqrt(dx * dx + dy * dy) || 1, ux = dx / L, uy = dy / L;
    var px = -uy * 7, py = ux * 7, bx = x2 - ux * 13, by = y2 - uy * 13;
    return '<line x1="' + x1 + '" y1="' + y1 + '" x2="' + bx + '" y2="' + by + '" stroke="' + col + '" stroke-width="' + (w || 2.4) + '"/>' +
      '<polygon points="' + x2 + ',' + y2 + ' ' + (bx + px) + ',' + (by + py) + ' ' + (bx - px) + ',' + (by - py) + '" fill="' + col + '"/>';
  }
  function vizMeet() { return svgWrap(
    '<line x1="40" y1="102" x2="440" y2="102" stroke="rgba(233,237,242,.3)" stroke-width="2" stroke-dasharray="6 6"/>' +
    '<circle cx="40" cy="102" r="7" fill="' + C1 + '"/><circle cx="440" cy="102" r="7" fill="' + CG + '"/>' +
    '<text x="40" y="82" text-anchor="middle" fill="' + CS + '" font-size="14">甲队</text><text x="440" y="82" text-anchor="middle" fill="' + CS + '" font-size="14">乙队</text>' +
    arrow(60, 126, 220, 126, C1) + arrow(420, 126, 260, 126, CG) +
    '<text x="140" y="146" text-anchor="middle" fill="' + C1 + '" font-size="13">5x km</text><text x="340" y="146" text-anchor="middle" fill="' + CG + '" font-size="13">4x km</text>' +
    '<text x="240" y="40" text-anchor="middle" fill="' + CS + '" font-size="14">两城相距 36 km · 同时相向出发</text>' +
    '<text x="240" y="64" text-anchor="middle" fill="' + CM + '" font-size="12">x 小时后相遇：甲路程 + 乙路程 = 全程</text>'
  ); }
  function vizChase() { return svgWrap(
    '<line x1="40" y1="118" x2="450" y2="118" stroke="rgba(233,237,242,.25)" stroke-width="2" stroke-dasharray="5 6"/>' +
    arrow(60, 70, 400, 70, C1) + arrow(100, 144, 400, 144, CG) +
    '<text x="220" y="58" text-anchor="middle" fill="' + C1 + '" font-size="13">我军 9 km/h · x 小时走 9x</text>' +
    '<text x="250" y="166" text-anchor="middle" fill="' + CG + '" font-size="13">敌军 6 km/h · 先行 2 h，共走 (x+2) 小时：6(x+2)</text>' +
    '<line x1="410" y1="42" x2="410" y2="160" stroke="#84ffbc" stroke-width="2" stroke-dasharray="4 4"/>' +
    '<text x="410" y="34" text-anchor="middle" fill="#84ffbc" font-size="12">追上</text>'
  ); }
  function vizRing() { return svgWrap(
    '<circle cx="240" cy="92" r="58" fill="none" stroke="rgba(111,214,255,.45)" stroke-width="3"/>' +
    '<circle cx="240" cy="92" r="5" fill="#84ffbc"/>' +
    arrow(240, 26, 318, 44, C1) + arrow(240, 158, 162, 140, CG) +
    '<text x="345" y="36" fill="' + C1 + '" font-size="13">甲 6 m/s</text><text x="132" y="166" text-anchor="end" fill="' + CG + '" font-size="13">乙 4 m/s</text>' +
    '<text x="240" y="88" text-anchor="middle" fill="' + CS + '" font-size="13">一圈 400 m</text>' +
    '<text x="240" y="106" text-anchor="middle" fill="' + CM + '" font-size="11">反向出发 · 第二次相遇合走 2 圈</text>'
  ); }
  function vizBoat() { return svgWrap(
    '<path d="M0 150 Q30 140 60 150 T120 150 T180 150 T240 150 T300 150 T360 150 T420 150 T480 150" fill="none" stroke="rgba(111,214,255,.35)" stroke-width="2"/>' +
    arrow(50, 60, 420, 60, C1) + arrow(430, 104, 60, 104, CG) +
    '<text x="240" y="46" text-anchor="middle" fill="' + C1 + '" font-size="13">顺流：速度 (x+3) km/h · 2 小时</text>' +
    '<text x="240" y="128" text-anchor="middle" fill="' + CG + '" font-size="13">逆流：速度 (x−3) km/h · 3 小时</text>' +
    '<text x="240" y="26" text-anchor="middle" fill="' + CM + '" font-size="11">顺流路程 = 逆流路程</text>'
  ); }
  function vizPlane() { return svgWrap(
    '<path d="M200 26 H280 M210 36 H290 M200 46 H270" stroke="rgba(132,255,188,.5)" stroke-width="1.6" stroke-dasharray="3 4"/>' +
    '<polygon points="80,88 128,74 128,102" fill="rgba(111,214,255,.28)" stroke="' + C1 + '" stroke-width="2"/><line x1="60" y1="88" x2="128" y2="88" stroke="' + C1 + '" stroke-width="2"/>' +
    '<text x="110" y="132" text-anchor="middle" fill="' + C1 + '" font-size="12">顺风 1800 km / 3 h → 600 km/h</text>' +
    '<polygon points="400,88 352,74 352,102" fill="rgba(255,180,94,.28)" stroke="' + CG + '" stroke-width="2"/><line x1="352" y1="88" x2="420" y2="88" stroke="' + CG + '" stroke-width="2"/>' +
    '<text x="360" y="132" text-anchor="middle" fill="' + CG + '" font-size="12">逆风 1800 km / 4 h → 450 km/h</text>' +
    '<text x="240" y="166" text-anchor="middle" fill="' + CM + '" font-size="12">静风速度不变：顺风速度 − 风速 = 逆风速度 + 风速</text>'
  ); }
  function vizTrain() { return svgWrap(
    '<rect x="150" y="48" width="210" height="86" fill="rgba(255,180,94,.1)" stroke="rgba(255,180,94,.5)" stroke-width="2" stroke-dasharray="8 5"/>' +
    '<rect x="44" y="76" width="122" height="30" rx="3" fill="rgba(111,214,255,.18)" stroke="' + C1 + '" stroke-width="2"/>' +
    '<rect x="52" y="84" width="18" height="12" fill="rgba(111,214,255,.35)"/><rect x="76" y="84" width="18" height="12" fill="rgba(111,214,255,.35)"/><rect x="100" y="84" width="18" height="12" fill="rgba(111,214,255,.35)"/>' +
    arrow(180, 92, 250, 92, C1, 2) +
    '<text x="150" y="160" text-anchor="middle" fill="' + CM + '" font-size="12">隧道长 400 m</text>' +
    '<text x="106" y="64" text-anchor="middle" fill="' + C1 + '" font-size="12">车长 200 m</text>' +
    '<text x="255" y="160" text-anchor="middle" fill="' + CS + '" font-size="12">车头进 → 车尾出：15x = 400 + 200</text>' +
    '<text x="410" y="60" text-anchor="middle" fill="' + CG + '" font-size="12">15 m/s</text>'
  ); }
  function vizSlope() { return svgWrap(
    '<polygon points="60,142 240,36 420,142" fill="rgba(111,214,255,.08)" stroke="rgba(111,214,255,.45)" stroke-width="2"/>' +
    '<path d="M110 120 L240 48" stroke="' + C1 + '" stroke-width="2" stroke-dasharray="5 4"/>' + arrow(180, 88, 238, 50, C1, 2) +
    '<path d="M370 120 L242 52" stroke="' + CG + '" stroke-width="2" stroke-dasharray="5 4"/>' + arrow(310, 88, 246, 52, CG, 2) +
    '<text x="128" y="104" text-anchor="end" fill="' + C1 + '" font-size="12">上山 3 km/h</text>' +
    '<text x="356" y="104" fill="' + CG + '" font-size="12">下山 6 km/h</text>' +
    '<text x="240" y="166" text-anchor="middle" fill="' + CS + '" font-size="12">单程 12 km · 往返平均速度 = 总路程 ÷ 总时间</text>'
  ); }
  function vizCal() {
    var cells = '';
    var nums = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26, 27, 28];
    for (var r = 0; r < 4; r++) for (var c = 0; c < 7; c++) {
      var n = nums[r * 7 + c], x = 108 + c * 38, y = 24 + r * 34;
      var hl = (r === 1 && (c === 2 || c === 3)) || (r === 2 && (c === 2 || c === 3));
      cells += '<rect x="' + x + '" y="' + y + '" width="34" height="30" fill="' + (hl ? 'rgba(255,180,94,.28)' : 'rgba(8,14,22,.5)') + '" stroke="' + (hl ? '#ffb45e' : 'rgba(130,170,205,.28)') + '" stroke-width="' + (hl ? 2 : 1) + '"/>';
      cells += '<text x="' + (x + 17) + '" y="' + (y + 20) + '" text-anchor="middle" fill="' + (hl ? '#ffe2ba' : 'rgba(233,237,242,.55)') + '" font-size="12">' + n + '</text>';
    }
    return svgWrap(cells +
      '<text x="240" y="172" text-anchor="middle" fill="' + CM + '" font-size="12">2×2 方框：同一行相邻相差 1，下一行同一列相差 7</text>');
  }
  function vizRect() { return svgWrap(
    '<rect x="140" y="40" width="200" height="86" fill="rgba(111,214,255,.1)" stroke="' + C1 + '" stroke-width="2"/>' +
    '<text x="240" y="30" text-anchor="middle" fill="' + CG + '" font-size="13">长：x + 4</text>' +
    '<text x="356" y="88" fill="' + CG + '" font-size="13">宽：x</text>' +
    '<text x="240" y="152" text-anchor="middle" fill="' + CS + '" font-size="13">铁丝总长 = 周长 36 cm = 2 × (长 + 宽)</text>'
  ); }
  function vizTier() { return svgWrap(
    '<rect x="70" y="92" width="150" height="34" fill="rgba(111,214,255,.18)" stroke="' + C1 + '" stroke-width="1.8"/>' +
    '<text x="145" y="114" text-anchor="middle" fill="' + CS + '" font-size="12">前 100 袋：5 元/袋</text>' +
    '<rect x="220" y="72" width="190" height="34" fill="rgba(255,180,94,.2)" stroke="' + CG + '" stroke-width="1.8"/>' +
    '<text x="315" y="94" text-anchor="middle" fill="' + CS + '" font-size="12">超过部分 (x−100) 袋：4 元/袋</text>' +
    '<path d="M70 140 H410" stroke="rgba(233,237,242,.4)" stroke-width="2"/>' +
    '<text x="240" y="162" text-anchor="middle" fill="' + CM + '" font-size="12">分段计费：先算前 100 袋的 500 元，再加超出部分的钱 = 640 元</text>'
  ); }
  function vizPlan() { return svgWrap(
    '<line x1="60" y1="140" x2="440" y2="140" stroke="rgba(233,237,242,.4)" stroke-width="2"/><line x1="60" y1="140" x2="60" y2="26" stroke="rgba(233,237,242,.4)" stroke-width="2"/>' +
    '<line x1="60" y1="132" x2="440" y2="30" stroke="' + C1 + '" stroke-width="2.4"/>' +
    '<line x1="60" y1="140" x2="440" y2="44" stroke="' + CG + '" stroke-width="2.4"/>' +
    '<line x1="250" y1="140" x2="250" y2="70" stroke="#84ffbc" stroke-width="1.6" stroke-dasharray="4 4"/>' +
    '<text x="400" y="30" text-anchor="end" fill="' + C1 + '" font-size="12">A：30 + 0.1x</text>' +
    '<text x="400" y="62" text-anchor="end" fill="' + CG + '" font-size="12">B：0.2x</text>' +
    '<text x="250" y="160" text-anchor="middle" fill="#84ffbc" font-size="12">x = 300 分钟 · 费用相同</text>' +
    '<text x="80" y="40" fill="' + CM + '" font-size="11">费用</text><text x="430" y="158" text-anchor="end" fill="' + CM + '" font-size="11">通话分钟数</text>'
  ); }
  function vizCheck() { return svgWrap(
    '<rect x="96" y="18" width="288" height="130" rx="6" fill="rgba(8,14,22,.6)" stroke="rgba(130,170,205,.45)" stroke-width="2"/>' +
    '<rect x="210" y="10" width="60" height="16" rx="3" fill="rgba(130,170,205,.35)"/>' +
    '<text x="240" y="52" text-anchor="middle" fill="' + CS + '" font-size="13">14 人 · 有胜有负 · 无平局</text>' +
    '<text x="240" y="78" text-anchor="middle" fill="' + C1 + '" font-size="13">胜队：每人 2 分　负队：每人 1 分</text>' +
    '<text x="240" y="104" text-anchor="middle" fill="' + CG + '" font-size="13">胜队总分 = 负队总分？</text>' +
    '<text x="240" y="134" text-anchor="middle" fill="' + CM + '" font-size="12">设胜队 x 人：2x = 14 − x</text>' +
    '<g transform="rotate(-12 375 120)"><rect x="320" y="96" width="112" height="44" fill="rgba(255,118,95,.1)" stroke="#ff765f" stroke-width="2"/><text x="376" y="124" text-anchor="middle" fill="#ffb2a4" font-size="15" font-weight="700">人数是整数吗？</text></g>'
  ); }
  function vizConvoy() { return svgWrap(
    '<line x1="30" y1="126" x2="450" y2="126" stroke="rgba(233,237,242,.28)" stroke-width="2"/>' +
    '<path d="M180 46 H330 V126 H180" fill="none" stroke="rgba(255,180,94,.6)" stroke-width="2" stroke-dasharray="7 5"/>' +
    '<text x="255" y="38" text-anchor="middle" fill="' + CG + '" font-size="12">关道 300 m</text>' +
    '<rect x="52" y="96" width="120" height="24" rx="2" fill="rgba(111,214,255,.2)" stroke="' + C1 + '" stroke-width="2"/>' +
    '<text x="112" y="86" text-anchor="middle" fill="' + C1 + '" font-size="12">车队长度 x m</text>' +
    '<circle cx="420" cy="54" r="7" fill="rgba(246,213,150,.7)"/><path d="M420 62 L400 110 H440 Z" fill="rgba(246,213,150,.16)" stroke="rgba(246,213,150,.5)" stroke-dasharray="3 3"/>' +
    '<text x="420" y="150" text-anchor="middle" fill="' + CM + '" font-size="11">灯照完全队 10 s → 走 x m</text>' +
    '<text x="210" y="164" text-anchor="middle" fill="' + CS + '" font-size="12">全队过关 20 s → 走 (300 + x) m · 速度相同</text>'
  ); }
  function vizGap() { return svgWrap(
    '<text x="240" y="24" text-anchor="middle" fill="' + CS + '" font-size="13">A、B 两城相距 x km · 两队同时相向出发</text>' +
    '<line x1="50" y1="70" x2="430" y2="70" stroke="rgba(233,237,242,.3)" stroke-width="2"/>' +
    '<circle cx="50" cy="70" r="6" fill="' + C1 + '"/><circle cx="430" cy="70" r="6" fill="' + CG + '"/>' +
    arrow(70, 70, 200, 70, C1) + arrow(410, 70, 280, 70, CG) +
    '<text x="240" y="58" text-anchor="middle" fill="' + CG + '" font-size="12">0.5 h 后：还相距 9 km（没相遇）</text>' +
    '<line x1="50" y1="126" x2="430" y2="126" stroke="rgba(233,237,242,.3)" stroke-width="2"/>' +
    '<circle cx="50" cy="126" r="6" fill="' + C1 + '"/><circle cx="430" cy="126" r="6" fill="' + CG + '"/>' +
    arrow(70, 126, 270, 126, C1) + arrow(410, 126, 210, 126, CG) +
    '<text x="240" y="114" text-anchor="middle" fill="#84ffbc" font-size="12">1 h 后：相遇后又相距 9 km</text>' +
    '<text x="240" y="164" text-anchor="middle" fill="' + CM + '" font-size="11">0.5 h 时合走 (x−9)；1 h 时合走 (x+9)；1 h 是 0.5 h 的 2 倍 → 2(x−9) = x+9</text>'
  ); }

  var MARCH = [
    {
      tag: '相遇问题', title: '两军会师', viz: vizMeet,
      story: '两支巡逻队相距 <b>36 km</b>，同时相向出发：甲队 <b>5 km/h</b>，乙队 <b>4 km/h</b>。设 x 小时后相遇。',
      chips: ['相距 36 km', '甲 5 km/h', '乙 4 km/h'], setup: '设 x 小时后相遇，则甲队走了 5x km，乙队走了 4x km。',
      eq: { opts: [
        O('5x + 4x = 36', 1, '相向而行，两队走的路程之和等于全程：5x + 4x = 36。'),
        O('5x − 4x = 36', 0, '相向而行是「合走」，应相加；相减只在同向追及时用。'),
        O('5x + 4x = 36 × 2', 0, '全程只有 36 km，两队合走 36 km 就相遇，不用乘 2。'),
        O('(5 + 4)x = 36 ÷ 2', 0, '合走的路程应等于 36，不应除以 2。')
      ] },
      ans: { opts: [
        O('4 小时', 1, '5x+4x = 36 → 9x = 36 → x = 4：甲走 20 km，乙走 16 km，合计 36 km。'),
        O('3 小时', 0, '代回：甲 15 km + 乙 12 km = 27 km，还没相遇。'),
        O('2.4 小时', 0, '代回：合走 21.6 km，离相遇还差 14.4 km。'),
        O('6 小时', 0, '代回：合走 54 km，两队早已相遇并错开了。')
      ] },
      verify: '甲 5×4 = 20 km，乙 4×4 = 16 km；20 + 16 = 36 km ✓'
    },
    {
      tag: '提前出发 · 追及', title: '追击敌军', viz: vizChase,
      story: '敌军先行 <b>2 小时</b>，速度 <b>6 km/h</b>；我军从同一地点出发，速度 <b>9 km/h</b>。设我军出发 x 小时后追上敌军。',
      chips: ['敌军先行 2 h', '敌军 6 km/h', '我军 9 km/h'], setup: '我军走 x 小时到追上点，路程 9x；敌军先走 2 小时，一共走了 (x + 2) 小时，路程 6(x + 2)。',
      eq: { opts: [
        O('9x = 6(x + 2)', 1, '追上时路程相等：我军 9x = 敌军 6(x+2)（敌军先行了 2 小时）。'),
        O('9x = 6x + 2', 0, '敌军先行的 2 小时也按 6 km/h 走，是 6×2=12 km，不是 2 km。'),
        O('9(x + 2) = 6x', 0, '先行 2 小时的是敌军，应该给敌军的时间加 2，不是给我军加。'),
        O('9x − 6x = 2', 0, '路程差来自敌军先行的 2 小时：6×2=12 km，不是 2 km。')
      ] },
      ans: { opts: [
        O('4 小时', 1, '9x = 6x+12 → 3x = 12 → x = 4：我军走 36 km，敌军共走 6 小时 36 km。'),
        O('2 小时', 0, '代回：我军走 18 km，敌军共走 4 小时 24 km，还没追上。'),
        O('3 小时', 0, '代回：我军 27 km，敌军 30 km，还差 3 km。'),
        O('6 小时', 0, '代回：我军 54 km，敌军 48 km，已经超过敌军了。')
      ] },
      verify: '我军 9×4 = 36 km；敌军 6×(4+2) = 36 km，路程相等 ✓'
    },
    {
      tag: '环形跑道 · 第二次相遇', title: '环形竞速', viz: vizRing,
      story: '环形跑道一圈 <b>400 m</b>，甲、乙从同一点同时<b>反向</b>出发，速度分别是 <b>6 m/s</b> 和 <b>4 m/s</b>。设 x 秒后两人第二次相遇。',
      chips: ['一圈 400 m', '反向出发', '甲 6 m/s · 乙 4 m/s'], setup: '反向跑时，每相遇一次两人合走一圈。第二次相遇，两人合走 2 圈。',
      eq: { opts: [
        O('(6 + 4)x = 400 × 2', 1, '反向：两人 1 秒合走 (6+4) m；第二次相遇合走 2 圈 = 400×2 m。'),
        O('(6 + 4)x = 400', 0, '合走一圈只是第一次相遇；题目问第二次相遇。'),
        O('(6 − 4)x = 400 × 2', 0, '反向而行是合走（速度相加）；速度相减用于同向追及。'),
        O('6x + 4x = 400 + 2', 0, '第二次相遇是合走两圈 800 m，不是 402 m。')
      ] },
      ans: { opts: [
        O('80 秒', 1, '10x = 800 → x = 80 秒。此时甲跑 480 m，乙跑 320 m，合计 800 m = 2 圈。'),
        O('40 秒', 0, '40 秒合走 400 m，只是第一次相遇。'),
        O('200 秒', 0, '200 秒合走 2000 m = 5 圈，已经是第 5 次相遇了。'),
        O('60 秒', 0, '60 秒合走 600 m = 1.5 圈，还没到第二次相遇。')
      ] },
      verify: '10×80 = 800 m = 2 × 400 m；甲 480 + 乙 320 = 800 m ✓'
    },
    {
      tag: '顺流 · 逆流', title: '水路运输', viz: vizBoat,
      story: '一艘运输船在静水中的速度是 x km/h，水流速度是 <b>3 km/h</b>。它顺流航行 <b>2 小时</b>的路程，与逆流航行 <b>3 小时</b>的路程相等。',
      chips: ['静水 x km/h', '水流 3 km/h', '顺流 2 h · 逆流 3 h'], setup: '顺流速度 = (x + 3) km/h，逆流速度 = (x − 3) km/h。路程 = 速度 × 时间。',
      eq: { opts: [
        O('2(x + 3) = 3(x − 3)', 1, '顺流速度 x+3，走 2 小时；逆流速度 x−3，走 3 小时；两段路程相等。'),
        O('2(x − 3) = 3(x + 3)', 0, '顺流速度是 x+3（水推着船走），逆流才是 x−3；写反了。'),
        O('2x + 3 = 3x − 3', 0, '速度要整体乘时间：2(x+3)、3(x−3)，不能只乘 x。'),
        O('2(x + 3) = 3(x + 3)', 0, '逆流时船要克服水流，速度是 x−3，不是 x+3。')
      ] },
      ans: { opts: [
        O('15 km/h', 1, '2x+6 = 3x−9 → x = 15：顺流 18 km/h，逆流 12 km/h，路程都是 36 km。'),
        O('12 km/h', 0, '12 是逆流速度（x−3）；代回方程：顺流 2×15=30？实际 x=12 时顺流 30 km、逆流 27 km，不相等。'),
        O('9 km/h', 0, '代回：顺流 2×12=24 km，逆流 3×6=18 km，不相等。'),
        O('18 km/h', 0, '代回：顺流 2×21=42 km，逆流 3×15=45 km，不相等。')
      ] },
      verify: '静水 15 km/h：顺流 (15+3)×2 = 36 km；逆流 (15−3)×3 = 36 km ✓'
    },
    {
      tag: '顺风 · 逆风', title: '空中补给', viz: vizPlane,
      story: '一架运输机顺风飞行 <b>3 小时</b>飞行 <b>1800 km</b>，逆风沿原路返回用 <b>4 小时</b>。设风速为 x km/h。',
      chips: ['顺风 1800 km / 3 h', '逆风 1800 km / 4 h'], setup: '顺风速度 = 1800÷3 = 600 km/h；逆风速度 = 1800÷4 = 450 km/h。静风速度不变：600 − x = 450 + x。',
      eq: { opts: [
        O('600 − x = 450 + x', 1, '顺风速度 = 静风速度 + x = 600 → 静风速度 = 600−x；逆风速度 = 静风速度 − x = 450 → 静风速度 = 450+x；两者相等。'),
        O('600 + x = 450 − x', 0, '顺风时风速帮忙，静风速度 = 顺风速度 − x；逆风时风速阻碍，静风速度 = 逆风速度 + x。符号写反了。'),
        O('3(600 − x) = 4(450 + x)', 0, '左边已经乘了 3 小时、右边乘了 4 小时，又是两个静风速度，量对不上；静风速度直接相等即可。'),
        O('x = 600 − 450', 0, '600−450=150 是风速的 2 倍（顺风与逆风速度差 = 2x），还要除以 2。')
      ] },
      ans: { opts: [
        O('75 km/h', 1, '600−x = 450+x → 2x = 150 → x = 75；静风速度 525 km/h。'),
        O('150 km/h', 0, '150 是 2x（顺逆速度差），不是风速 x。'),
        O('525 km/h', 0, '525 是静风速度，题目问的是风速。'),
        O('50 km/h', 0, '代回：静风速度 = 600−50 = 550，同时 = 450+50 = 500，不相等。')
      ] },
      verify: '静风 525 km/h、风速 75 km/h：顺风 525+75 = 600 km/h ×3 h = 1800 km；逆风 525−75 = 450 km/h ×4 h = 1800 km ✓'
    },
    {
      tag: '火车过隧道', title: '运兵车过隧道', viz: vizTrain,
      story: '一列运兵车长 <b>200 m</b>，以 <b>15 m/s</b> 的速度匀速通过 <b>400 m</b> 长的隧道（从车头进隧道到车尾出隧道）。设需要 x 秒。',
      chips: ['车长 200 m', '隧道 400 m', '速度 15 m/s'], setup: '从车头进入到车尾出来，车头一共要走「隧道长 + 车长」。设需要 x 秒，车头走 15x m。',
      eq: { opts: [
        O('15x = 400 + 200', 1, '车头走过的路程 = 隧道长 400 m + 车身长 200 m = 600 m；速度 15 m/s，所以 15x = 600。'),
        O('15x = 400', 0, '只算了车头出隧道；要到车尾也出来，还要多走一个车长 200 m。'),
        O('15x = 400 − 200', 0, '要完全通过，路程应大于隧道长（还要加上车长），不能减。'),
        O('x = 400 + 200', 0, '路程 600 m 还要除以速度 15 m/s 才是时间。')
      ] },
      ans: { opts: [
        O('40 秒', 1, '15x = 600 → x = 40 秒。'),
        O('26.7 秒', 0, '这是只算 400 m 隧道的时间（400÷15≈26.7），漏了车长 200 m。'),
        O('60 秒', 0, '代回：60 秒车头走 900 m，超过 600 m，车早已完全通过。'),
        O('13.3 秒', 0, '这是 200÷15≈13.3，只算了车长，还漏了隧道长。')
      ] },
      verify: '车头走 400 + 200 = 600 m；600 ÷ 15 = 40 秒 ✓'
    },
    {
      tag: '上下坡 · 平均速度', title: '山地拉练', viz: vizSlope,
      story: '一段山路长 <b>12 km</b>，上山速度 <b>3 km/h</b>，沿原路下山速度 <b>6 km/h</b>。设往返全程的平均速度为 x km/h。',
      chips: ['单程 12 km', '上山 3 km/h', '下山 6 km/h'], setup: '往返总路程 = 12×2 = 24 km；总时间 = 上山时间 12÷3 + 下山时间 12÷6 = 6 小时。平均速度 = 总路程 ÷ 总时间。',
      eq: { opts: [
        O('x(12 ÷ 3 + 12 ÷ 6) = 12 × 2', 1, '平均速度×总时间 = 总路程：总时间 12/3 + 12/6 = 6 h，总路程 24 km，所以 x×6 = 24。'),
        O('x = (3 + 6) ÷ 2', 0, '平均速度不是两个速度的算术平均：上下山用的时间不同，不能直接相加除以 2。'),
        O('x(12 ÷ 3 + 12 ÷ 6) = 12', 0, '右边只写了一个单程 12 km，往返总路程是 12×2 = 24 km。'),
        O('x = 12 × 2', 0, '24 是总路程，平均速度还要除以总时间 6 小时。')
      ] },
      ans: { opts: [
        O('4 km/h', 1, '6x = 24 → x = 4 km/h。'),
        O('4.5 km/h', 0, '4.5 是 (3+6)÷2 的算术平均，上下山时间不一样，不能这样算。'),
        O('3.6 km/h', 0, '代回：3.6×6 = 21.6 km ≠ 24 km。'),
        O('6 km/h', 0, '6 km/h 是下山速度，不是往返平均速度。')
      ] },
      verify: '总路程 24 km，总时间 12/3 + 12/6 = 4+2 = 6 h；24 ÷ 6 = 4 km/h ✓'
    },
    {
      tag: '日历问题', title: '行动窗口', viz: vizCal,
      story: '某月日历中，用一个 <b>2×2</b> 的方框圈出相邻的 4 个数，它们的和是 <b>44</b>。设方框左上角最小的数为 x（也就是最小的日期）。',
      chips: ['2×2 方框', '4 个数之和 44'], setup: '同一行相邻两数相差 1，下一行同一列相差 7。四个数分别是：x，x+1，x+7，x+8。',
      eq: { opts: [
        O('x + (x + 1) + (x + 7) + (x + 8) = 44', 1, '左上 x，右上 x+1，左下比左上多 7 天 = x+7，右下 x+8；四数相加为 44。'),
        O('x + (x + 1) + (x + 2) + (x + 3) = 44', 0, '这是同一行连续 4 个数，不是 2×2 方框；方框下一行要加 7。'),
        O('x + (x + 1) + (x + 6) + (x + 7) = 44', 0, '日历相邻两行同一列相差 7 天，不是 6 天。'),
        O('4x = 44', 0, '四个数并不相等，分别比 x 多 0、1、7、8；不能写成 4x。')
      ] },
      ans: { opts: [
        O('7 号', 1, 'x+(x+1)+(x+7)+(x+8) = 44 → 4x+16 = 44 → 4x = 28 → x = 7。'),
        O('8 号', 0, '8 号是 x+1；最小的日期是 7 号。'),
        O('6 号', 0, '代回：6+7+13+14 = 40，不是 44。'),
        O('11 号', 0, '11+12+18+19 = 60，远超 44。')
      ] },
      verify: '7 + 8 + 14 + 15 = 44，正好是一个 2×2 方框 ✓'
    },
    {
      tag: '几何问题', title: '营地围栏', viz: vizRect,
      story: '用一根 <b>36 cm</b> 长的铁丝围成一个长方形，长比宽多 <b>4 cm</b>。设宽为 x cm，这个长方形的面积是多少？',
      chips: ['周长 36 cm', '长比宽多 4 cm'], setup: '设宽 x cm，则长 (x + 4) cm。长方形周长 = 2 × (长 + 宽)。',
      eq: { opts: [
        O('2[x + (x + 4)] = 36', 1, '长 = x+4，宽 = x；周长 = 2×(长+宽) = 2[x+(x+4)] = 36。'),
        O('x + (x + 4) = 36', 0, '这是「长 + 宽」，只是周长的一半；长方形有两组「长 + 宽」。'),
        O('2x + (x + 4) = 36', 0, '周长公式是 2×(长+宽)，只给宽乘 2 不对。'),
        O('2[x + (x − 4)] = 36', 0, '长比宽「多 4」，长是 x+4，不是 x−4。')
      ] },
      ans: { opts: [
        O('面积 77 cm²', 1, '2(2x+4) = 36 → 2x+4 = 18 → x = 7（宽）；长 11；面积 7×11 = 77 cm²。'),
        O('面积 72 cm²', 0, '72 可能是 8×9 或算错长宽；本题宽 7、长 11。'),
        O('面积 65 cm²', 0, '65 = 5×13，对应的长比宽多 8，不符合。'),
        O('面积 45 cm²', 0, '45 = 5×9，周长 28，不是 36。')
      ] },
      verify: '宽 7 cm、长 11 cm：周长 2×(7+11) = 36 cm；面积 7×11 = 77 cm² ✓'
    },
    {
      tag: '分段计费', title: '粮库运输', viz: vizTier,
      story: '粮库运粮：前 <b>100 袋</b>每袋运费 <b>5 元</b>，超过 100 袋的部分每袋运费 <b>4 元</b>。一共付了运费 <b>640 元</b>。设共运 x 袋。',
      chips: ['前 100 袋 5 元/袋', '超出部分 4 元/袋', '总运费 640 元'], setup: '前 100 袋运费 100×5 = 500 元；超过的 (x − 100) 袋按 4 元/袋算。',
      eq: { opts: [
        O('100 × 5 + 4(x − 100) = 640', 1, '前 100 袋固定 500 元，超过的 (x−100) 袋每袋 4 元，合计 640 元。'),
        O('100 × 5 + 4x = 640', 0, '4x 把前 100 袋也按 4 元算了；超过部分只有 (x−100) 袋。'),
        O('5x = 640', 0, '全部按 5 元/袋算了，没有考虑超过 100 袋后降为 4 元。'),
        O('100 × 5 + 4(x + 100) = 640', 0, '超过部分应是 (x−100) 袋，不是 (x+100)。')
      ] },
      ans: { opts: [
        O('135 袋', 1, '500 + 4x − 400 = 640 → 4x + 100 = 640 → 4x = 540 → x = 135。'),
        O('128 袋', 0, '代回：500 + 4×28 = 612 元，不是 640 元。'),
        O('160 袋', 0, '代回：500 + 4×60 = 740 元，多付了 100 元。'),
        O('120 袋', 0, '代回：500 + 4×20 = 580 元，少了 60 元。')
      ] },
      verify: '前 100 袋 500 元；超出 35 袋 ×4 元 = 140 元；500 + 140 = 640 元 ✓'
    },
    {
      tag: '方案选择 · 临界点', title: '通信套餐', viz: vizPlan,
      story: '野外驻训要选通信套餐：<b>A 套餐</b>月租 30 元，每分钟 0.1 元；<b>B 套餐</b>无月租，每分钟 0.2 元。设每月通话 x 分钟。',
      chips: ['A：30 元 + 0.1 元/分', 'B：0.2 元/分'], setup: 'A 套餐每月费用 = 30 + 0.1x 元；B 套餐每月费用 = 0.2x 元。先求费用相同时的临界点，再判断临界点两侧该选谁。',
      eq: { opts: [
        O('30 + 0.1x = 0.2x', 1, '两套餐费用相同：30 + 0.1x = 0.2x。'),
        O('30 + 0.2x = 0.1x', 0, 'A 套餐是月租 30 加 0.1x；B 套餐是 0.2x；写反了。'),
        O('30x + 0.1 = 0.2x', 0, '月租 30 是固定费用，不是每分钟 30 元。'),
        O('0.1x = 0.2x', 0, '漏掉了 A 套餐的月租 30 元。')
      ] },
      ans: { opts: [
        O('x = 300 分钟；通话 400 分钟时选 A 更省', 1, '30 = 0.1x → x = 300。400 分钟时：A = 30 + 40 = 70 元，B = 80 元，所以选 A。'),
        O('x = 300 分钟；通话 400 分钟时选 B 更省', 0, '超过临界点后 A 套餐更便宜：400 分钟时 A 70 元 < B 80 元。'),
        O('x = 200 分钟；通话 400 分钟时选 A', 0, '30+0.1×200 = 50 元，B = 40 元，费用并不相同；临界点是 300 分钟。'),
        O('x = 300 分钟；400 分钟时两种一样省', 0, '只有 300 分钟时费用相同；400 分钟时 A 70 元、B 80 元，不一样。')
      ] },
      verify: '300 分钟：A = 30+30 = 60 元，B = 60 元；400 分钟：A = 70 元，B = 80 元，A 省 10 元 ✓'
    },
    {
      tag: '检验 · 是否符合实际', title: '军报可信吗', viz: vizCheck,
      story: '侦察排 <b>14 人</b>参加演练，有胜有负、没有平局。胜队每人记 <b>2 分</b>，负队每人记 <b>1 分</b>。军报称：「胜队总分与负队总分相同」。设胜队有 x 人。',
      chips: ['共 14 人', '胜队 2 分/人', '负队 1 分/人'], setup: '胜队 x 人得 2x 分；负队 (14 − x) 人得 (14 − x) 分。令两者相等：2x = 14 − x。',
      eq: { opts: [
        O('2x = 14 − x', 1, '胜队总分 2x，负队总分 1×(14−x)，两者相等：2x = 14 − x。'),
        O('2x = 14 + x', 0, '负队人数是 14−x，不是 14+x。'),
        O('x = 2(14 − x)', 0, '胜队每人 2 分，胜队总分应是 2x；不是把负队总分乘 2。'),
        O('2x + 14 − x = 0', 0, '「总分相同」是相等关系，不是相加等于 0。')
      ] },
      ans: { opts: [
        O('x = 14/3，不是整数，军报不可信', 1, '2x = 14−x → 3x = 14 → x = 14/3。人数必须是整数，所以这种情况不可能出现，军报有误。'),
        O('x = 5，胜队 5 人，可信', 0, '代回：胜队 10 分，负队 9 人得 9 分，10 ≠ 9，不相等。'),
        O('x = 4，胜队 4 人，可信', 0, '代回：胜队 8 分，负队 10 人得 10 分，不相等。'),
        O('x = 7，两队各 7 人，可信', 0, '代回：胜队 14 分，负队 7 分，不相等（而且这也不满足方程）。')
      ] },
      verify: '解方程得 x = 14/3，人数不能是分数 → 不符合实际，军报「胜队总分 = 负队总分」不可信 ✓'
    },
    {
      tag: '队尾过关', title: '车队过关道', viz: vizConvoy,
      story: '一列车队长 x m，以恒定速度通过长 <b>300 m</b> 的关道：从队首进关到队尾出关共用 <b>20 秒</b>；路旁一盏灯从照见队首到照见队尾共用 <b>10 秒</b>。设车队长为 x m。',
      chips: ['关道长 300 m', '全队过关 20 s', '灯照全队 10 s'], setup: '灯照完整个车队，车队走了一个队长 x 米，用 10 秒 → 速度 = x ÷ 10。全队过关走「关道长 + 队长」= (300+x) 米，用 20 秒 → 速度 = (300+x) ÷ 20。速度相同。',
      eq: { opts: [
        O('x ÷ 10 = (300 + x) ÷ 20', 1, '两次描述的是同一速度：灯照全队 10 秒走 x 米；全队过关 20 秒走 (300+x) 米。'),
        O('x ÷ 10 = (300 − x) ÷ 20', 0, '全队过关要走「关道长 + 队长」，是 300+x，不是 300−x。'),
        O('(300 + x) ÷ 10 = x ÷ 20', 0, '灯照全程 10 秒对应走 x 米；全队过关 20 秒对应 (300+x) 米，对应反了。'),
        O('x ÷ 20 = 300 ÷ 10', 0, '时间与路程没有对齐：20 秒对应 (300+x) m，10 秒对应 x m，速度不是 300÷10。')
      ] },
      ans: { opts: [
        O('300 m', 1, 'x/10 = (300+x)/20 → 两边同乘 20：2x = 300+x → x = 300 m。速度 30 m/s。'),
        O('150 m', 0, '代回：速度 15 m/s；全队过关走 450 m 需 30 秒，不是 20 秒。'),
        O('600 m', 0, '代回：速度 60 m/s；全队过关走 900 m 只需 15 秒，不是 20 秒。'),
        O('200 m', 0, '代回：速度 20 m/s；全队过关走 500 m 需 25 秒，不是 20 秒。')
      ] },
      verify: '队长 300 m，速度 30 m/s：灯照全队 300÷30 = 10 s；全队过关 (300+300)÷30 = 20 s ✓'
    },
    {
      tag: '相遇前后两次等距', title: '斥候侦察', viz: vizGap,
      story: '甲、乙两队同时从 A、B 两城相向出发。出发 <b>0.5 小时</b>后两队相距 <b>9 km</b>（还没相遇）；<b>1 小时</b>后两队又相距 <b>9 km</b>（相遇后错开）。设 A、B 两城相距 x km。',
      chips: ['0.5 h 后：相距 9 km', '1 h 后：又相距 9 km', '速度和不变'], setup: '0.5 小时两队合走了 (x − 9) km；1 小时两队合走了 (x + 9) km。时间是 2 倍，路程也是 2 倍：2(x − 9) = x + 9。',
      eq: { opts: [
        O('2(x − 9) = x + 9', 1, '0.5 h 合走 x−9；1 h 是 0.5 h 的 2 倍时间，所以合走 2(x−9)。而 1 h 实际合走了全程再加 9 km，即 x+9。'),
        O('x − 9 = 2(x + 9)', 0, '1 小时的路程应是 0.5 小时的 2 倍，所以 2 要乘在 (x−9) 上，不是乘 (x+9)。'),
        O('x − 9 = x + 9', 0, '漏了时间倍数关系：两个路程并不相等，1 小时的路程是 0.5 小时的 2 倍。'),
        O('2x − 9 = x + 9', 0, '2(x−9) = 2x−18，不是 2x−9；括号要整体乘 2。')
      ] },
      ans: { opts: [
        O('27 km', 1, '2(x−9) = x+9 → 2x−18 = x+9 → x = 27 km。速度和 36 km/h：0.5h 走 18 km，还差 9 km；1h 走 36 km，超出 9 km。'),
        O('18 km', 0, '代回：0.5 h 合走 9 km，1 h 合走 18 km，但按方程 1 h 应合走 27 km；不满足 2 倍关系。'),
        O('36 km', 0, '代回：0.5 h 合走 27 km（路程比全程还长），不可能还没相遇。'),
        O('9 km', 0, '代回：0.5 h 合走 0 km，两队根本没动。')
      ] },
      verify: '速度和 = (x+9)÷1 = 36 km/h；0.5 h 合走 18 km = 27−9，还差 9 km 相遇；1 h 合走 36 km = 27+9 ✓'
    }
  ];

  (function () {
    FWSpecops.register({
      id: 'march', no: '09', name: '行军参谋', nameHtml: '行军<em>参谋</em>', kp: '5.3 行程 · 工程 · 日历 · 几何 · 分段 · 方案 · 检验',
      desc: '十四道行军与作战计算任务：<b>相遇、追及、环形、顺逆流、顺逆风、过隧道、平均速度、日历、几何、分段计费、方案临界、现实检验、车队过关、两次等距</b>。先看沙盘图景，再把运动过程写成方程。',
      tags: ['行程', '方案临界', '检验现实', '分段计费'], color: '#6fd6ff', bg: './assets-ch5/specops-command.jpg', shield: 5,
      tip: '行程题先画图：谁和谁、同时还是先后、同向还是反向、路程怎么相等。算完一定要回头看结果是否符合实际。',
      brief: {
        facts: [
          ['14 道题 · 28 步', '每题先选方程，再选结果；沙盘图同步给出运动示意'],
          ['行程全覆盖', '相遇 · 提前追及 · 环形二次相遇 · 顺逆流 · 顺逆风 · 过隧道 · 平均速度 · 队尾过关 · 两次等距'],
          ['建模与决策', '日历 · 几何 · 分段计费 · 方案临界点两侧的选择'],
          ['检验现实', '解出分数/负数时，要判断它在实际情境里是否成立']
        ]
      },
      make: makeApplied({
        cases: MARCH.map(function (c) {
          var x = {}; for (var k in c) if (Object.prototype.hasOwnProperty.call(c, k)) x[k] = c[k];
          x.scene = function () {
            return '<div class="ap-scene mc-scene" style="--sc:#6fd6ff">' +
              '<div class="ap-head"><span>作战沙盘 · MARCH-09</span><span>5.3 实际问题 · 行程与建模</span></div>' +
              '<div class="ap-tagrow"><span class="ap-tag">' + c.tag + '</span><span class="ap-title">' + c.title + '</span></div>' +
              '<div class="ap-viz">' + c.viz() + '</div>' +
              '<div class="ap-story">' + c.story + '</div>' +
              '<div class="ap-foot">先画图 → 找路程/时间/总价的相等关系 → 列方程 → 检验</div>' +
            '</div>';
          };
          return x;
        }),
        doneTitle: '行军参谋考核通过',
        doneSub: '14 道题、28 步全部拿下。行程题的关键不是背公式，而是把「路程、速度、时间」在图上对齐；算完记得回到实际检验。'
      })
    });
  })();

  /* ============================================================
     科目 10 · 作战计划室（数学活动）
     ============================================================ */
  function tableHtml(head, row) {
    return '<table class="datatable"><tr>' + head.map(function (h) { return '<th>' + h + '</th>'; }).join('') + '</tr><tr>' +
      row.map(function (v) { return '<td>' + v + '</td>'; }).join('') + '</tr></table>';
  }
  function leverSvg(leftLabel, rightLabel, note) {
    return svgWrap(
      '<polygon points="60,150 240,70 420,150" fill="rgba(246,213,150,.08)" stroke="rgba(246,213,150,.4)" stroke-width="1.6"/>' +
      '<line x1="70" y1="70" x2="410" y2="70" stroke="#f6d596" stroke-width="5" stroke-linecap="round"/>' +
      '<polygon points="240,70 225,150 255,150" fill="rgba(246,213,150,.28)" stroke="rgba(246,213,150,.7)"/>' +
      '<circle cx="240" cy="70" r="6" fill="#f6d596"/>' +
      '<rect x="70" y="44" width="86" height="26" fill="rgba(111,214,255,.2)" stroke="#6fd6ff" stroke-width="1.8"/>' +
      '<rect x="324" y="44" width="86" height="26" fill="rgba(255,180,94,.2)" stroke="#ffb45e" stroke-width="1.8"/>' +
      '<text x="113" y="62" text-anchor="middle" fill="#eaf6ff" font-size="12">' + leftLabel + '</text>' +
      '<text x="367" y="62" text-anchor="middle" fill="#eaf6ff" font-size="12">' + rightLabel + '</text>' +
      '<text x="155" y="140" text-anchor="middle" fill="rgba(233,237,242,.62)" font-size="11">动力臂</text>' +
      '<text x="325" y="140" text-anchor="middle" fill="rgba(233,237,242,.62)" font-size="11">阻力臂</text>' +
      '<text x="240" y="172" text-anchor="middle" fill="#ffe9c2" font-size="12">' + note + '</text>'
    );
  }
  var ROOM = [
    { sec: 'code', tag: '无限电码 · 循环小数化分数', q: '把循环小数 0.777… 化为分数。设 x = 0.777…，则 10x = 7.777…。两式相减，正确的是？',
      note: '无限电码：一个循环节有几位，就乘 10 的几次方，再相减消去循环部分。',
      viz: '<div class="codebig"><small>INFINITE CODE · 0.777…</small>x = 0.777…<br>10x = 7.777…<br><b>10x − x = ?</b></div>',
      opts: [O('10x − x = 7，即 9x = 7，x = 7/9', 1, '两式相减：7.777… − 0.777… = 7，左边 10x−x = 9x，所以 9x=7，x=7/9。'), O('10x + x = 7，即 11x = 7', 0, '要消去小数部分应该相减：10x − x = 7.777… − 0.777… = 7。'), O('10x = 7，x = 7/10', 0, '10x = 7.777…，不是 7；还要减去 x 才得到整数 7。'), O('x = 7，因为循环节是 7', 0, '循环节 7 在十分位上，0.777… 小于 1，不可能等于 7。')] },
    { sec: 'code', tag: '无限电码 · 两位循环节', q: '把 0.4545…（45 循环）化为分数。设 x = 0.4545…，下面方程与结果都正确的是？',
      note: '循环节有两位 → 乘 100；三位 → 乘 1000。',
      viz: '<div class="codebig"><small>INFINITE CODE · 0.4545…</small>x = 0.4545…<br>100x = 45.4545…<br><b>100x − x = ?</b></div>',
      opts: [O('100x − x = 45，99x = 45，x = 5/11', 1, '100x−x = 45.4545…−0.4545… = 45，所以 99x=45，x=45/99=5/11。'), O('100x + x = 45，x = 5/11', 0, '应相减消去循环部分：100x−x=45；相加得不到 45。'), O('100x − x = 45，x = 45/11', 0, '100x−x = 99x，不是 11x；所以 x=45/99=5/11。'), O('10x − x = 45，x = 5', 0, '循环节有两位，要乘 100（不是 10）；10x−x 消不掉循环部分。')] },
    { sec: 'code', tag: '无限电码 · 混合循环', q: '0.1666…（6 循环）化为分数。设 x = 0.1666…，则 10x = 1.666…，10x − x = 1.5 → 9x = 1.5。x 等于？',
      note: '先乘 10 让循环节紧贴小数点，再相减。',
      viz: '<div class="codebig"><small>INFINITE CODE · 0.1666…</small>x = 0.1666…<br>10x = 1.666…<br>10x − x = 1.5 → 9x = 1.5</div>',
      opts: [O('x = 1/6', 1, '9x = 1.5 = 3/2 → x = (3/2)÷9 = 3/18 = 1/6。'), O('x = 1/16', 0, '1/16 = 0.0625，是有限小数，不是 0.1666…。'), O('x = 16/99', 0, '16/99 = 0.1616…，循环节是两位 16，不是 6。'), O('x = 1/5', 0, '1/5 = 0.2，比 0.1666… 大。')] },
    { sec: 'lever', tag: '撬棍破障 · 杠杆平衡', q: '用撬棍撬动巨石：阻力 600 N，阻力臂 0.5 m，动力臂 2 m。杠杆平衡时，动力 F 是多少？',
      note: '杠杆平衡条件：动力 × 动力臂 = 阻力 × 阻力臂。',
      viz: leverSvg('动力 F · 2 m', '阻力 600 N · 0.5 m', 'F × 2 = 600 × 0.5 → F = ?'),
      opts: [O('F = 150 N', 1, 'F×2 = 600×0.5 = 300 → F = 150 N。'), O('F = 300 N', 0, '300 是 600×0.5 的结果，还要除以动力臂 2 m。'), O('F = 1200 N', 0, '把动力臂和阻力臂用反了：F×0.5=600×2 才会得到 2400/2=1200，实际动力臂更长应更省力。'), O('F = 600 N', 0, '动力臂 2 m 大于阻力臂 0.5 m，应该省力，F 应小于 600 N。')] },
    { sec: 'lever', tag: '撬棍破障 · 横木配重', q: '横木正中设支点。右边距支点 60 cm 处挂 1 枚砝码；左边挂 3 枚同样的砝码。左边应挂在距支点多远处才能平衡？',
      note: '每枚砝码重 G：3G × x = 1G × 60，两边同除以 G，得到 3x = 60。',
      viz: leverSvg('3 枚 · 距支点 x', '1 枚 · 60 cm', '3x = 1 × 60 → x = ?'),
      opts: [O('20 cm', 1, '3x = 1×60 → 3x = 60 → x = 20 cm。重的一边要更靠近支点。'), O('60 cm', 0, '距离相同而左边重 3 倍，左边会下沉；应更靠近支点。'), O('180 cm', 0, '若挂在 180 cm，左边力矩 3×180 远大于右边 60，会失衡。'), O('30 cm', 0, '代回：左边 3×30 = 90 > 右边 60，不平衡。')] },
    { sec: 'lever', tag: '撬棍破障 · 撬棍实战', q: '用长 1.8 m 的撬棍撬石头，支点离石头 0.3 m，撬动需要克服 900 N 的阻力（不计撬棍自重）。在另一端至少要用多大力？',
      note: '阻力臂 = 0.3 m；动力臂 = 撬棍全长 − 阻力臂 = 1.8 − 0.3 = 1.5 m。',
      viz: leverSvg('动力 F · 1.5 m', '阻力 900 N · 0.3 m', 'F × 1.5 = 900 × 0.3 → F = ?'),
      opts: [O('F = 180 N', 1, '动力臂 1.8−0.3 = 1.5 m；F×1.5 = 900×0.3 = 270 → F = 180 N。'), O('F = 270 N', 0, '270 是 900×0.3 的力矩，还要除以动力臂 1.5 m。'), O('F = 900 N', 0, '动力臂 1.5 m 是阻力臂 0.3 m 的 5 倍，应该省力到原来的 1/5。'), O('F = 150 N', 0, '若 F=150，150×1.5=225 < 270，撬不动；可能把阻力臂算错了。')] },
    { sec: 'table', tag: '弹道数据表 · 发现规律', q: '侦察车匀速行驶，测得数据如下表。设路程 s（km）与时间 t（s）的关系为 s = vt，正确的关系式是？',
      note: '看比值 s÷t 是否恒定：0.8÷1 = 0.8，1.6÷2 = 0.8 ……',
      viz: tableHtml(['时间 t / s', '1', '2', '3', '4'], ['路程 s / km', '0.8', '1.6', '2.4', '3.2']),
      opts: [O('s = 0.8t', 1, '每组 s÷t = 0.8，所以速度 v=0.8 km/s，s=0.8t。'), O('s = 1.6t', 0, 't=2 时 1.6×2=3.2，但表中是 1.6；1.6 是 1.6÷1 的错算。'), O('s = 0.8 + t', 0, 't=2 时 0.8+2=2.8 ≠ 1.6，不符合正比例关系。'), O('t = 0.8s', 0, '变形反了：由 s=0.8t 应得 t = s÷0.8，不是 0.8s。')] },
    { sec: 'table', tag: '弹道数据表 · 反求时间', q: '仍用上表规律（s = 0.8t）。当路程 s = 6.4 km 时，时间 t 是多少？',
      note: '把 s=6.4 代入 s=0.8t，解一元一次方程。',
      viz: tableHtml(['时间 t / s', '1', '2', '3', '4'], ['路程 s / km', '0.8', '1.6', '2.4', '3.2']) + '<div class="wr-note" style="margin-top:8px">目标路程 s = 6.4 km</div>',
      opts: [O('t = 8 s', 1, '0.8t = 6.4 → t = 6.4÷0.8 = 8 s。'), O('t = 6.4 s', 0, '把路程直接当成了时间；还要除以速度 0.8。'), O('t = 5.6 s', 0, '6.4−0.8=5.6 是减法，不是除法；应 6.4÷0.8。'), O('t = 0.8 s', 0, '0.8 是速度，不是时间。')] },
    { sec: 'table', tag: '弹道数据表 · 初速规律', q: '炮弹发射试验数据如下表。按此规律，发射药量为 200 g 时，弹丸初速是多少？',
      note: '药量每增加 20 g，初速增加 40 m/s → 每 1 g 增加 2 m/s；m=100 g 时 300 m/s，所以 v = 2m + 100。',
      viz: tableHtml(['药量 m / g', '100', '120', '140', '160'], ['初速 v / (m/s)', '300', '340', '380', '420']),
      opts: [O('v = 500 m/s', 1, '规律 v = 2m + 100：m=200 时 v=2×200+100=500 m/s。'), O('v = 460 m/s', 0, '从 160 g 到 200 g 增加 40 g，初速应增加 40×2=80，得 420+80=500。'), O('v = 520 m/s', 0, '代回规律：2×200+100=500，不是 520。'), O('v = 480 m/s', 0, '只按每 20 g 加 40 算了一次（180 g 才是 460），到 200 g 应是 500。')] },
    { sec: 'plan', tag: '作战计划室 · 运输方案', q: '要把 50 吨物资一次运完，派出大、小卡车共 10 辆。大车每辆载 6 吨，小车每辆载 4 吨，恰好装满。设大车 x 辆。下列方程与解都正确的是？',
      note: '大车运 6x 吨，小车运 4(10−x) 吨，合起来 50 吨。',
      viz: '<div class="planbox"><b>任务：</b>50 吨物资，10 辆车一次运完<br><b>大车：</b>6 吨/辆，x 辆　　<b>小车：</b>4 吨/辆，(10−x) 辆<br><b>等量关系：</b>大车运量 + 小车运量 = 50 吨</div>',
      opts: [O('6x + 4(10 − x) = 50，x = 5', 1, '6x+40−4x=50 → 2x=10 → x=5：大车 5 辆、小车 5 辆，运 30+20=50 吨。'), O('4x + 6(10 − x) = 50，x = 5', 0, '设的是大车 x 辆，大车每辆 6 吨，应是 6x；4x 把大小车的载重写反了。'), O('6x + 4(10 − x) = 50，x = 6', 0, '解方程：2x+40=50 → 2x=10 → x=5，不是 6。'), O('6x + 4(10 + x) = 50，x = 5', 0, '小车数量是 (10−x) 辆，不是 (10+x)。')] },
    { sec: 'plan', tag: '作战计划室 · 采购方案', q: '用 8000 元采购夜视仪和对讲机共 20 台：夜视仪每台 600 元，对讲机每台 200 元，钱恰好用完。设夜视仪 x 台。下列方程与解都正确的是？',
      note: '夜视仪花 600x 元，对讲机花 200(20−x) 元，合计 8000 元。',
      viz: '<div class="planbox"><b>预算：</b>8000 元　<b>数量：</b>共 20 台<br><b>夜视仪：</b>600 元/台，x 台　　<b>对讲机：</b>200 元/台，(20−x) 台<br><b>等量关系：</b>夜视仪总价 + 对讲机总价 = 8000 元</div>',
      opts: [O('600x + 200(20 − x) = 8000，x = 10', 1, '600x + 4000 − 200x = 8000 → 400x = 4000 → x = 10：各买 10 台。'), O('200x + 600(20 − x) = 8000，x = 10', 0, '设夜视仪 x 台，夜视仪单价 600，应是 600x；200x 把两种装备的单价换位了。'), O('600x + 200(20 − x) = 8000，x = 20', 0, '解方程得 400x = 4000 → x = 10，不是 20。'), O('600x + 200(20 + x) = 8000，x = 5', 0, '对讲机是 (20−x) 台，不是 (20+x)；而且这样解也不是 5。')] },
    { sec: 'plan', tag: '作战计划室 · 宿营方案', q: '小分队共 46 人宿营，搭了大、小帐篷共 9 顶，恰好住满：大帐篷每顶住 6 人，小帐篷每顶住 4 人。设大帐篷 x 顶。下列方程与解都正确的是？',
      note: '大帐篷住 6x 人，小帐篷住 4(9−x) 人，合计 46 人。',
      viz: '<div class="planbox"><b>人数：</b>46 人　<b>帐篷：</b>共 9 顶<br><b>大帐篷：</b>6 人/顶，x 顶　　<b>小帐篷：</b>4 人/顶，(9−x) 顶<br><b>等量关系：</b>大帐篷人数 + 小帐篷人数 = 46 人</div>',
      opts: [O('6x + 4(9 − x) = 46，x = 5', 1, '6x + 36 − 4x = 46 → 2x = 10 → x = 5：大帐篷 5 顶、小帐篷 4 顶，共 30+16=46 人。'), O('4x + 6(9 − x) = 46，x = 5', 0, '设大帐篷 x 顶，大帐篷每顶 6 人，应是 6x；写反了。'), O('6x + 4(9 − x) = 46，x = 6', 0, '2x+36=46 → 2x=10 → x=5，不是 6。'), O('6x + 4(9 + x) = 46，x = 1', 0, '小帐篷是 (9−x) 顶，不是 (9+x)。')] }
  ];
  (function () {
    FWSpecops.register({
      id: 'warroom', no: '10', name: '作战计划室', nameHtml: '作战<em>计划室</em>', kp: '5.1–5.3 数学活动 · 无限电码 / 杠杆 / 数据表 / 自主建模',
      desc: '四块全息屏对应四个数学活动：<b>无限电码</b>（循环小数化分数）、<b>撬棍破障</b>（杠杆平衡）、<b>弹道数据表</b>（从表格找规律列方程）、<b>作战计划室</b>（自主设元建模）。12 道推演题，全部用一元一次方程解决。',
      tags: ['无限电码', '杠杆平衡', '数据表', '自主建模'], color: '#f6d596', bg: './assets-ch5/specops-command.jpg', shield: 4,
      tip: '数学活动题没有现成公式：先设未知数，再把「规律 / 平衡 / 总量」写成等式——这正是一元一次方程最本质的用法。',
      brief: {
        facts: [
          ['12 道推演题', '无限电码 3 · 撬棍破障 3 · 弹道数据表 3 · 自主建模 3'],
          ['循环小数', '一个循环节 n 位 → 乘 10ⁿ 再相减，消去循环部分'],
          ['杠杆平衡', '动力 × 动力臂 = 阻力 × 阻力臂'],
          ['数据表', '先看每格差多少，找出 v = 2m + 100 这样的关系式']
        ]
      },
      make: function (api) {
        var idx = 0, locked = false, dimmed = {}, order = [], items = [];
        function prep(it) {
          var cp = {};
          for (var k in it) if (Object.prototype.hasOwnProperty.call(it, k)) cp[k] = it[k];
          cp.choices = api.shuffle(it.opts.map(function (o) { return { t: o.t, ok: !!o.ok, why: o.why || '' }; }));
          return cp;
        }
        function render() {
          var it = items[order[idx]];
          locked = false; dimmed = {}; api.clearFeedback();
          api.progress(idx + 1, items.length);
          api.scene(
            '<div class="wr-scene">' +
              '<div class="wr-head"><span>作战计划室 · WAR ROOM 10</span><span>' + it.tag + '</span></div>' +
              '<div class="ap-tagrow"><span class="ap-tag" style="--sc:#f6d596">' + it.tag + '</span></div>' +
              '<div class="wr-viz">' + it.viz + '</div>' +
              '<div class="wr-note">' + it.note + '</div>' +
            '</div>'
          );
          api.panel(
            '<div class="sp-step-k">' + it.tag + ' · ' + (idx + 1) + ' / ' + items.length + '</div>' +
            '<div class="sp-q">' + it.q + '</div>' +
            '<div class="sp-sub">把情境翻译成一元一次方程，再选出正确结论。</div>' +
            api.choices(it.choices.map(function (c) { return '<span class="eq">' + c.t + '</span>'; }))
          );
          Array.prototype.forEach.call(document.querySelectorAll('#spPanelIn .sp-opt'), function (b) {
            b.onclick = function () { pick(Number(b.getAttribute('data-i'))); };
          });
        }
        function pick(i) {
          if (locked) return;
          var it = items[order[idx]], c = it.choices[i];
          if (c.ok) {
            locked = true;
            var gain = api.hit(120);
            api.sfx('ok');
            api.markOpt(i, 'ok'); api.disableOpts();
            api.feedback('<span class="tt">✓ 推演成立　+' + gain + '</span>' + c.why +
              '<div style="margin-top:8px"><button class="sp-cta" id="wrNext" type="button">' + (idx + 1 >= items.length ? '查看计划室总评 →' : '下一道推演 →') + '</button></div>', 'ok');
            document.getElementById('wrNext').onclick = function () { api.sfx('tap'); next(); };
          } else {
            api.miss(); api.sfx('bad'); dimmed[i] = true;
            api.markOpt(i, 'bad');
            var b = document.querySelector('#spPanelIn .sp-opt[data-i="' + i + '"]');
            if (b) { b.classList.add('dim'); b.disabled = true; }
            api.feedback('<span class="tt">✕ 推演不成立</span>' + (c.why || '这个选项与方程或公式不符，再检查等量关系和变形。'), 'bad');
          }
        }
        function next() { if (idx + 1 >= items.length) { done(); return; } idx++; render(); }
        function done() {
          var st = FWSpecops._state();
          api.finish({
            win: true, title: '作战计划室推演通过',
            sub: '无限电码、撬棍破障、弹道数据表、自主建模四块屏幕全部点亮。数学活动题的本质，还是「设未知数 → 找等量关系 → 列方程」。',
            stats: [
              { b: Math.round(st.hit / Math.max(1, st.hit + st.miss) * 100) + '%', l: '推演正确率' },
              { b: '×' + st.maxCombo, l: '最高连击' },
              { b: String(st.score), l: '总分' },
              { b: '12 道', l: '完成推演' }
            ]
          });
        }
        function start() { idx = 0; items = ROOM.map(prep); order = api.shuffle(items.map(function (_, i) { return i; })); render(); }
        function hint() {
          if (locked) return false;
          var it = items[order[idx]];
          var ansIdx = -1;
          for (var i = 0; i < it.choices.length; i++) if (it.choices[i].ok) ansIdx = i;
          for (var k = 1; k < it.choices.length; k++) {
            var j = (ansIdx + k) % it.choices.length;
            if (!dimmed[j]) {
              dimmed[j] = true;
              var b = document.querySelector('#spPanelIn .sp-opt[data-i="' + j + '"]');
              if (b) { b.classList.add('dim'); b.disabled = true; }
              api.toast('排除一个错误选项。');
              return true;
            }
          }
          return false;
        }
        function key(e) { if (e.key === 'Enter' && locked) { var n = document.getElementById('wrNext'); if (n) n.click(); } }
        return {
          start: start, stop: function () {}, hint: hint, key: key,
          state: function () { return { idx: idx + 1, locked: locked, sec: items[order[idx]] ? items[order[idx]].sec : null }; },
          ans: function () {
            var it = items[order[idx]]; if (!it) return -1;
            for (var i = 0; i < it.choices.length; i++) if (it.choices[i].ok) return i;
            return -1;
          }
        };
      }
    });
  })();
})();