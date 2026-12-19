/* ============================================================
   第五章 · 一元一次方程 —— 特种兵选拔营 · 共享框架
   ------------------------------------------------------------
   · 选拔营大厅：科目 01–10（01 新兵档案审查在 recruit.js，02–10 在这里注册）
   · 统一 HUD：进度 / 得分 / 连击 / 护盾 / 提示（H）
   · 统一结算与存档 fw_specops_v1，与装备 fw_equipped 联动
   · 电脑端（宽 ≥900 且高 ≥560）双栏 1440 舞台；手机端独立单栏/横屏紧凑布局
   ============================================================ */
(function () {
  'use strict';

  var FZH = '"Noto Sans CJK SC","Noto Sans SC","PingFang SC","Microsoft YaHei",sans-serif';
  var FMONO = '"DejaVu Sans Mono","Liberation Mono","SFMono-Regular",monospace';
  var SILVER = '#E9EDF2', GOLD = '#f6d596', GR = '#84ffbc', WARN = '#ffb45e', RED = '#ff765f';
  var STORE = 'fw_specops_v1';
  var DEFS = [];
  var view, hubEl, playEl, bgEl, sceneEl, panelInEl, fbEl, briefEl, resultEl;
  var active = false, started = false, bound = false;
  var curDef = null, curInst = null, gear = null, S = null, api = null;
  var mob = false, land = false;
  var fbTimer = 0;

  var GEAR_NAMES = {
    helmet: '星尘头盔', suit: '轨道飞行服', backpack: '远征背包', scanner: '光谱扫描仪',
    nvg: '夜视战术头盔', gloves: '战术作训手套', lens: '军籍识别镜', plate: '陶瓷防弹插板', patch: '特战臂章'
  };

  /* 装备 → 选拔营加成：每件装备都改变一科或全科的玩法 */
  function loadGear() {
    var g = { shield: 0, hints: 0, comboShield: 0, scoreMul: 1, list: [], bonuses: [] };
    var eq = {};
    try { var s = localStorage.getItem('fw_equipped'); if (s) eq = JSON.parse(s) || {}; } catch (e) { eq = {}; }
    if (!eq || Object.keys(eq).length === 0) eq = { helmet: true, suit: true };
    if (eq.helmet) { g.shield += 1; g.bonuses.push('星尘头盔：护盾 +1'); }
    if (eq.suit) { g.comboShield += 1; g.bonuses.push('轨道飞行服：首次失误不断连击'); }
    if (eq.backpack) { g.hints += 1; g.bonuses.push('远征背包：提示 +1'); }
    if (eq.scanner) { g.hints += 1; g.bonuses.push('光谱扫描仪：提示 +1'); }
    if (eq.nvg) { g.hints += 1; g.bonuses.push('夜视战术头盔：提示 +1'); }
    if (eq.gloves) { g.hints += 1; g.bonuses.push('战术作训手套：提示 +1'); }
    if (eq.lens) { g.hints += 1; g.bonuses.push('军籍识别镜：提示 +1'); }
    if (eq.plate) { g.shield += 1; g.bonuses.push('陶瓷防弹插板：护盾 +1'); }
    if (eq.patch) { g.scoreMul *= 1.5; g.bonuses.push('特战臂章：得分 ×1.5'); }
    ['helmet', 'suit', 'backpack', 'scanner', 'nvg', 'gloves', 'lens', 'plate', 'patch'].forEach(function (id) {
      if (eq[id]) g.list.push(GEAR_NAMES[id]);
    });
    return g;
  }

  function loadProg() {
    try { var o = JSON.parse(localStorage.getItem(STORE) || '{}'); return o && typeof o === 'object' ? o : {}; } catch (e) { return {}; }
  }
  function saveProg(p) { try { localStorage.setItem(STORE, JSON.stringify(p)); } catch (e) {} }

  function esc(s) {
    return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }
  function shuffle(a) {
    var r = a.slice();
    for (var i = r.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = r[i]; r[i] = r[j]; r[j] = t; }
    return r;
  }
  function clamp(n, a, b) { return n < a ? a : (n > b ? b : n); }
  function pad2(n) { return n < 10 ? '0' + n : '' + n; }

  /* ---------------- 音效 ---------------- */
  var AU = null;
  function audio() {
    if (AU) return AU;
    try {
      var AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      AU = new AC();
    } catch (e) { AU = null; }
    return AU;
  }
  function tone(f1, f2, dur, type, vol, delay) {
    var ac = audio(); if (!ac) return;
    try {
      var t0 = ac.currentTime + (delay || 0);
      var o = ac.createOscillator(), g = ac.createGain();
      o.type = type || 'sine';
      o.frequency.setValueAtTime(f1, t0);
      if (f2 && f2 !== f1) o.frequency.exponentialRampToValueAtTime(Math.max(30, f2), t0 + dur);
      g.gain.setValueAtTime(0.0001, t0);
      g.gain.exponentialRampToValueAtTime(vol || 0.05, t0 + 0.012);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
      o.connect(g); g.connect(ac.destination);
      o.start(t0); o.stop(t0 + dur + 0.03);
    } catch (e) {}
  }
  function sfx(name) {
    if (name === 'tap') tone(520, 520, 0.05, 'square', 0.028);
    else if (name === 'ok') { tone(660, 660, 0.09, 'triangle', 0.06); tone(990, 990, 0.14, 'triangle', 0.06, 0.075); }
    else if (name === 'bad') { tone(190, 110, 0.22, 'sawtooth', 0.05); }
    else if (name === 'spin') tone(300, 900, 0.28, 'sine', 0.045);
    else if (name === 'lock') { tone(180, 180, 0.08, 'square', 0.05); tone(90, 90, 0.16, 'square', 0.04, 0.07); }
    else if (name === 'win') { [523, 659, 784, 1046].forEach(function (f, i) { tone(f, f, 0.18, 'triangle', 0.06, i * 0.11); }); }
    else if (name === 'fail') { tone(300, 120, 0.45, 'sawtooth', 0.055); }
    else if (name === 'tick') tone(880, 880, 0.03, 'sine', 0.02);
  }

  /* ---------------- 样式 ---------------- */
  function inject() {
    if (document.getElementById('specopsView')) { view = document.getElementById('specopsView'); return; }
    var st = document.createElement('style');
    st.textContent = [
      'body[data-view="specops"] .topbar,body[data-view="specops"] .dock{display:none}',
      '.v-specops{--ac:#6fd6ff;background:#03060b;overflow:hidden;font-family:' + FZH + ';color:' + SILVER + ';-webkit-font-smoothing:antialiased}',
      '.sp-bg{position:absolute;inset:0;background:#03060b center/cover no-repeat;filter:brightness(.5) saturate(.9);transform:scale(1.03);transition:background-image .35s}',
      '.v-specops::before{content:"";position:absolute;inset:0;z-index:1;pointer-events:none;background:radial-gradient(ellipse at 50% 20%,rgba(6,12,20,.12),rgba(3,6,11,.78) 68%,rgba(3,6,11,.94)),linear-gradient(180deg,rgba(3,6,11,.55),rgba(3,6,11,.25) 30%,rgba(3,6,11,.86))}',
      '.v-specops::after{content:"";position:absolute;inset:0;z-index:2;pointer-events:none;opacity:.16;background:repeating-linear-gradient(0deg,transparent 0 3px,rgba(160,200,235,.15) 3px 4px)}',
      '.sp-wrap{position:absolute;inset:0;z-index:5}',
      '.sp-hub{position:absolute;inset:0;overflow-y:auto;-webkit-overflow-scrolling:touch;padding:26px clamp(16px,4vw,64px) 46px;background:linear-gradient(180deg,rgba(3,7,12,.6),rgba(3,7,12,.86) 34%,rgba(3,6,11,.96))}',
      '.sp-hub[hidden]{display:none}',
      '.sp-hub-head{display:flex;align-items:flex-end;gap:18px;flex-wrap:wrap;margin-bottom:18px}',
      '.sp-hub-k{font:600 11px/1 ' + FMONO + ';letter-spacing:.32em;color:var(--ac);opacity:.85}',
      '.sp-hub-head h1{margin:8px 0 6px;font-size:clamp(28px,4vw,48px);line-height:1.05;letter-spacing:.06em;font-weight:800;color:#f4f7fb}',
      '.sp-hub-head h1 em{font-style:normal;color:' + GOLD + '}',
      '.sp-hub-head p{margin:0;font-size:clamp(12.5px,1.35vw,15px);color:rgba(233,237,242,.66);letter-spacing:.08em}',
      '.sp-hub-head .sp-hub-stats{margin-left:auto;display:flex;gap:10px;align-items:stretch}',
      '.sp-hub-stat{min-width:98px;border:1px solid rgba(121,169,201,.26);background:rgba(8,14,22,.66);padding:8px 14px;display:flex;flex-direction:column;gap:3px}',
      '.sp-hub-stat b{font:700 22px/1.1 ' + FMONO + ';color:' + GOLD + ';letter-spacing:.03em}',
      '.sp-hub-stat span{font-size:10.5px;letter-spacing:.2em;color:rgba(233,237,242,.55)}',
      '.sp-hub-btn{height:32px;padding:0 14px;border:1px solid rgba(121,169,201,.35);background:rgba(8,14,22,.7);color:' + SILVER + ';font-family:' + FZH + ';font-size:12px;letter-spacing:.16em;cursor:pointer;align-self:center}',
      '.sp-hub-btn:hover{border-color:' + GOLD + ';color:' + GOLD + '}',
      '.sp-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(288px,1fr));gap:14px}',
      '.sp-card{position:relative;min-height:178px;border:1px solid rgba(121,169,201,.24);background:#08101a center/cover no-repeat;cursor:pointer;text-align:left;color:' + SILVER + ';padding:16px 16px 14px;overflow:hidden;font-family:' + FZH + ';transition:transform .16s,border-color .16s,box-shadow .16s;display:flex;flex-direction:column}',
      '.sp-card::before{content:"";position:absolute;inset:0;background:linear-gradient(160deg,rgba(4,8,13,.9) 0%,rgba(4,8,13,.72) 48%,rgba(4,8,13,.5) 100%)}',
      '.sp-card::after{content:"";position:absolute;left:0;top:0;bottom:0;width:3px;background:var(--c,#6fd6ff);box-shadow:0 0 16px var(--c,#6fd6ff);opacity:.9}',
      '.sp-card:hover,.sp-card:focus-visible{transform:translateY(-3px);border-color:var(--c,#6fd6ff);box-shadow:0 12px 34px rgba(0,0,0,.55),0 0 0 1px var(--c,#6fd6ff) inset;outline:none}',
      '.sp-card>*{position:relative;z-index:1}',
      '.sp-card-top{display:flex;align-items:center;gap:8px;margin-bottom:8px}',
      '.sp-card-no{font:700 12px/1 ' + FMONO + ';letter-spacing:.12em;color:var(--c,#6fd6ff);border:1px solid currentColor;padding:4px 6px}',
      '.sp-card-kp{font-size:10.5px;letter-spacing:.08em;color:rgba(233,237,242,.6)}',
      '.sp-card h3{margin:0 0 5px;font-size:21px;font-weight:800;letter-spacing:.04em;line-height:1.2;color:#f4f7fb}',
      '.sp-card p{margin:0;font-size:12px;line-height:1.55;color:rgba(233,237,242,.7);max-width:94%}',
      '.sp-card-foot{margin-top:auto;padding-top:10px;display:flex;align-items:center;flex-wrap:wrap;gap:6px}',
      '.sp-tag{font-size:10px;padding:3px 7px;border:1px solid rgba(160,196,224,.24);color:rgba(233,237,242,.75);background:rgba(8,14,22,.55)}',
      '.sp-card-rank{margin-left:auto;font:700 12px/1 ' + FMONO + ';letter-spacing:.08em;color:' + GOLD + '}',
      '.sp-card-rank.idle{color:rgba(233,237,242,.42);font-weight:500}',
      '.sp-card.external::before{background:linear-gradient(160deg,rgba(5,9,14,.92),rgba(5,9,14,.74))}',

      /* ------- 游戏页 ------- */
      '.sp-play{position:absolute;inset:0;display:flex;flex-direction:column;padding:0 clamp(14px,3vw,44px) 12px}',
      '.sp-play[hidden]{display:none}',
      '.sp-top{flex:0 0 auto;min-height:64px;display:flex;align-items:center;gap:14px;border-bottom:1px solid rgba(121,169,201,.2);padding:6px 0}',
      '.sp-back{flex:0 0 auto;height:32px;padding:0 12px;border:1px solid rgba(121,169,201,.38);background:rgba(7,12,19,.72);color:' + SILVER + ';font-family:' + FZH + ';font-size:12px;letter-spacing:.14em;cursor:pointer}',
      '.sp-back:hover{border-color:' + GOLD + ';color:' + GOLD + '}',
      '.sp-title{min-width:0}',
      '.sp-title .k{font:600 9.5px/1.2 ' + FMONO + ';letter-spacing:.2em;color:var(--ac);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
      '.sp-title .n{font-size:17px;font-weight:750;letter-spacing:.04em;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;margin-top:2px}',
      '.sp-title .kp{font-size:10.5px;color:rgba(233,237,242,.56);letter-spacing:.06em;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;margin-top:1px}',
      '.sp-hud{display:flex;align-items:center;gap:16px;margin-left:auto;flex:0 0 auto}',
      '.sp-prog{display:flex;flex-direction:column;gap:4px;min-width:86px}',
      '.sp-prog span{font-size:9.5px;letter-spacing:.18em;color:rgba(233,237,242,.55);display:flex;justify-content:space-between;gap:8px}',
      '.sp-prog span b{font:600 10.5px/1 ' + FMONO + ';color:' + SILVER + ';letter-spacing:.04em}',
      '.sp-prog i{display:block;height:4px;background:rgba(140,175,205,.2);position:relative;overflow:hidden}',
      '.sp-prog i em{position:absolute;left:0;top:0;bottom:0;width:0%;background:var(--ac);box-shadow:0 0 10px var(--ac);transition:width .25s}',
      '.sp-stat{display:flex;flex-direction:column;gap:3px;min-width:54px}',
      '.sp-stat span{font-size:9.5px;letter-spacing:.18em;color:rgba(233,237,242,.55)}',
      '.sp-stat b{font:700 17px/1 ' + FMONO + ';color:' + SILVER + ';letter-spacing:.02em}',
      '.sp-stat b.gold{color:' + GOLD + '}',
      '.sp-shield{display:flex;align-items:center;gap:4px}',
      '.sp-shield i{display:block;width:11px;height:13px;background:var(--ac);clip-path:polygon(50% 0,100% 22%,92% 72%,50% 100%,8% 72%,0 22%);opacity:.92}',
      '.sp-shield i.off{background:rgba(160,190,215,.2);opacity:.5}',
      '.sp-hintbtn{height:32px;padding:0 11px;border:1px solid rgba(246,213,150,.42);background:rgba(18,15,9,.55);color:' + GOLD + ';font-family:' + FZH + ';font-size:12px;letter-spacing:.08em;cursor:pointer;display:flex;align-items:center;gap:6px}',
      '.sp-hintbtn b{font:700 12px/1 ' + FMONO + '}',
      '.sp-hintbtn:hover{border-color:' + GOLD + ';background:rgba(246,213,150,.12)}',
      '.sp-hintbtn.zero{opacity:.42;cursor:default}',
      '.sp-main{flex:1 1 auto;min-height:0;display:grid;grid-template-columns:minmax(0,1.04fr) minmax(0,.96fr);gap:clamp(12px,2.2vw,26px);padding-top:14px}',
      '.sp-scene{position:relative;min-height:0;border:1px solid rgba(121,169,201,.22);background:linear-gradient(165deg,rgba(7,13,21,.74),rgba(5,9,15,.86));overflow:hidden;display:flex;flex-direction:column}',
      '.sp-scene::before,.sp-scene::after{content:"";position:absolute;width:16px;height:16px;border:2px solid var(--ac);opacity:.75;z-index:3;pointer-events:none}',
      '.sp-scene::before{left:-1px;top:-1px;border-right:0;border-bottom:0}',
      '.sp-scene::after{right:-1px;bottom:-1px;border-left:0;border-top:0}',
      '.sp-panel{position:relative;min-height:0;border:1px solid rgba(121,169,201,.22);background:rgba(6,11,18,.84);display:flex;flex-direction:column;overflow:hidden}',
      '.sp-panel-in{flex:1 1 auto;min-height:0;overflow-y:auto;-webkit-overflow-scrolling:touch;padding:clamp(14px,1.9vw,26px)}',
      '.sp-fb{flex:0 0 auto;display:none;margin:0 clamp(14px,1.9vw,26px) 14px;padding:10px 13px;border-left:3px solid var(--ac);background:rgba(11,19,30,.94);font-size:14px;line-height:1.65;color:#dfe7ef;max-height:30vh;overflow-y:auto}',
      '.sp-fb.on{display:block}',
      '.sp-fb.ok{border-left-color:' + GR + '}',
      '.sp-fb.bad{border-left-color:' + RED + '}',
      '.sp-fb b{color:' + GOLD + ';font-weight:700}',
      '.sp-fb .tt{display:block;font-weight:700;letter-spacing:.06em;margin-bottom:2px}',
      '.sp-fb.ok .tt{color:' + GR + '}.sp-fb.bad .tt{color:' + RED + '}',

      /* 通用交互件 */
      '.sp-step-k{display:inline-block;font-size:10.5px;letter-spacing:.2em;color:var(--ac);border:1px solid color-mix(in srgb,var(--ac) 45%,transparent);padding:4px 8px;margin-bottom:10px}',
      '.sp-q{font-size:clamp(17px,1.65vw,22px);font-weight:750;line-height:1.45;letter-spacing:.02em;margin:0 0 10px;color:#f4f7fb}',
      '.sp-sub{font-size:13px;line-height:1.65;color:rgba(233,237,242,.7);margin:0 0 12px}',
      '.sp-opts{display:grid;gap:8px;margin-top:12px}',
      '.sp-opts.two{grid-template-columns:1fr 1fr}',
      '.sp-opt{position:relative;display:flex;align-items:center;gap:10px;width:100%;min-height:48px;padding:9px 13px;border:1px solid rgba(130,170,205,.28);background:rgba(10,17,27,.72);color:' + SILVER + ';font-family:' + FZH + ';font-size:clamp(14px,1.25vw,16.5px);line-height:1.45;text-align:left;cursor:pointer;transition:border-color .14s,background .14s,transform .14s}',
      '.sp-opt:hover{border-color:var(--ac);background:rgba(16,27,42,.86)}',
      '.sp-opt .k{flex:0 0 auto;width:22px;height:22px;border:1px solid rgba(150,185,215,.36);display:flex;align-items:center;justify-content:center;font:600 11px/1 ' + FMONO + ';color:rgba(233,237,242,.62)}',
      '.sp-opt .tx{flex:1 1 auto;min-width:0}',
      '.sp-opt .eq{font-family:' + FMONO + ', ' + FZH + ';letter-spacing:.01em}',
      '.sp-opt.ok{border-color:' + GR + ';background:rgba(22,64,48,.55)}',
      '.sp-opt.ok .k{border-color:' + GR + ';color:' + GR + '}',
      '.sp-opt.bad{border-color:' + RED + ';background:rgba(72,24,20,.55);opacity:.86}',
      '.sp-opt.bad .k{border-color:' + RED + ';color:' + RED + '}',
      '.sp-opt.dim{opacity:.34}',
      '.sp-opt:disabled{cursor:default}',
      '.sp-opt .mark{margin-left:auto;font-size:16px;flex:0 0 auto}',
      '.sp-cta{display:inline-flex;align-items:center;justify-content:center;gap:8px;height:44px;padding:0 22px;border:1px solid var(--ac);background:linear-gradient(180deg,rgba(26,48,68,.9),rgba(10,20,32,.9));color:#f4f7fb;font-family:' + FZH + ';font-size:14px;font-weight:650;letter-spacing:.14em;cursor:pointer;margin-top:14px}',
      '.sp-cta:hover{background:linear-gradient(180deg,rgba(40,72,98,.95),rgba(14,28,44,.95))}',
      '.sp-cta.primary{border-color:' + GOLD + ';color:' + GOLD + '}',
      '.sp-mono{font-family:' + FMONO + ', ' + FZH + '}',
      '.fr{display:inline-flex;flex-direction:column;vertical-align:middle;text-align:center;line-height:1.08;margin:0 .16em;font-size:.9em}',
      '.fr i{font-style:normal;border-bottom:1.5px solid currentColor;padding:0 .28em}',
      '.fr b{font-weight:500;padding:0 .28em}',
      '.sp-gold{color:' + GOLD + '}.sp-gr{color:' + GR + '}.sp-red{color:' + RED + '}.sp-warn{color:' + WARN + '}.sp-tech{color:var(--ac)}',
      '.sp-shake{animation:spShake .32s ease}',
      '@keyframes spShake{0%,100%{transform:translateX(0)}25%{transform:translateX(-6px)}75%{transform:translateX(6px)}}',
      '@keyframes spPulse{0%,100%{opacity:.45}50%{opacity:1}}',
      '@keyframes spScan{0%{transform:translateY(-120%)}100%{transform:translateY(520%)}}',
      '@keyframes spFloat{0%{transform:translateY(0);opacity:0}12%{opacity:1}100%{transform:translateY(-46px);opacity:0}}',
      '@keyframes spSpin{to{transform:rotate(360deg)}}',
      '@keyframes spBlink{0%,100%{opacity:1}50%{opacity:.25}}',
      '@keyframes spDash{to{stroke-dashoffset:-24}}',

      /* ------- 弹层 ------- */
      '.sp-modal{position:absolute;inset:0;z-index:40;display:none;align-items:center;justify-content:center;padding:14px;background:rgba(2,5,9,.8);backdrop-filter:blur(7px);-webkit-backdrop-filter:blur(7px)}',
      '.sp-modal.on{display:flex}',
      '.sp-box{position:relative;width:min(660px,96vw);max-height:94vh;overflow-y:auto;-webkit-overflow-scrolling:touch;background:linear-gradient(160deg,#0c1622 0%,#070c13 62%,#060a10 100%);border:1px solid rgba(140,180,215,.34);box-shadow:0 26px 80px rgba(0,0,0,.7),0 0 0 1px rgba(255,255,255,.03) inset;padding:clamp(18px,2.6vw,34px)}',
      '.sp-box::before{content:"";position:absolute;left:0;top:0;width:44px;height:3px;background:var(--ac,#6fd6ff);box-shadow:0 0 14px var(--ac,#6fd6ff)}',
      '.sp-box .k{font:600 10.5px/1.3 ' + FMONO + ';letter-spacing:.26em;color:var(--ac,#6fd6ff);margin-bottom:10px}',
      '.sp-box h2{margin:0 0 6px;font-size:clamp(24px,3.2vw,36px);font-weight:800;letter-spacing:.05em;color:#f4f7fb;line-height:1.15}',
      '.sp-box h2 em{font-style:normal;color:' + GOLD + '}',
      '.sp-box .kpline{font-size:12px;letter-spacing:.08em;color:rgba(233,237,242,.58);margin-bottom:13px}',
      '.sp-box p{margin:0 0 11px;font-size:14px;line-height:1.72;color:rgba(233,237,242,.82)}',
      '.sp-brieffacts{display:grid;grid-template-columns:repeat(auto-fit,minmax(128px,1fr));gap:8px;margin:12px 0}',
      '.sp-brieffact{border:1px solid rgba(130,170,205,.22);background:rgba(9,16,25,.6);padding:9px 10px}',
      '.sp-brieffact b{display:block;font-size:13px;color:' + GOLD + ';letter-spacing:.04em;margin-bottom:3px}',
      '.sp-brieffact span{display:block;font-size:11.5px;line-height:1.5;color:rgba(233,237,242,.66)}',
      '.sp-tip{font-size:12.5px !important;color:rgba(246,213,150,.82) !important;border-left:2px solid rgba(246,213,150,.5);padding-left:10px;margin-top:10px !important}',
      '.sp-gearline{font-size:11.5px;line-height:1.65;color:rgba(160,200,230,.78);border-top:1px dashed rgba(130,170,205,.24);padding-top:9px;margin-top:10px}',
      '.sp-box .btns{display:flex;flex-wrap:wrap;gap:10px;margin-top:18px}',
      '.sp-btn{height:44px;padding:0 20px;border:1px solid rgba(140,180,215,.4);background:rgba(10,18,28,.76);color:' + SILVER + ';font-family:' + FZH + ';font-size:13.5px;font-weight:600;letter-spacing:.12em;cursor:pointer}',
      '.sp-btn:hover{border-color:' + GOLD + ';color:' + GOLD + '}',
      '.sp-btn.primary{border-color:' + GOLD + ';background:linear-gradient(180deg,rgba(86,64,28,.62),rgba(34,24,10,.78));color:#ffe9c2}',
      '.sp-btn.primary:hover{background:linear-gradient(180deg,rgba(112,82,34,.78),rgba(44,32,14,.88));color:#fff1d6}',
      '.sp-btn.ghost{border-color:rgba(130,170,205,.24);color:rgba(233,237,242,.7)}',
      '.sp-result-top{display:flex;align-items:center;gap:16px;flex-wrap:wrap}',
      '.sp-rank{flex:0 0 auto;width:82px;height:82px;border:2px solid var(--ac);display:flex;flex-direction:column;align-items:center;justify-content:center;transform:rotate(-4deg);box-shadow:0 0 26px color-mix(in srgb,var(--ac) 35%,transparent)}',
      '.sp-rank b{font:800 40px/1 ' + FMONO + ';color:var(--ac)}',
      '.sp-rank span{font-size:9px;letter-spacing:.2em;color:rgba(233,237,242,.65);margin-top:2px}',
      '.sp-rank.fail{border-color:' + RED + ';box-shadow:none;opacity:.85}',
      '.sp-rank.fail b{font-size:26px;color:' + RED + '}',
      '.sp-stats{display:grid;grid-template-columns:repeat(4,1fr);gap:8px;margin:16px 0 4px}',
      '.sp-stats div{border:1px solid rgba(130,170,205,.2);background:rgba(9,15,24,.66);padding:10px 6px;text-align:center}',
      '.sp-stats b{display:block;font:700 clamp(16px,2vw,22px)/1.15 ' + FMONO + ';color:#f4f7fb}',
      '.sp-stats span{display:block;font-size:10px;letter-spacing:.14em;color:rgba(233,237,242,.52);margin-top:4px}',
      '.sp-result-note{font-size:12px;line-height:1.65;color:rgba(233,237,242,.64);margin-top:10px}',

      /* ------- 手机端 ------- */
      '.v-specops.mob .sp-hub{padding:14px 12px 30px 12px}',
      '.v-specops.mob .sp-hub-head{align-items:center;gap:8px;margin-bottom:10px}',
      '.v-specops.mob .sp-hub-head h1{font-size:25px;margin:4px 0 2px}',
      '.v-specops.mob .sp-hub-head p{font-size:11px;letter-spacing:.03em}',
      '.v-specops.mob .sp-hub-stats{margin-left:0;width:100%;gap:6px}',
      '.v-specops.mob .sp-hub-stat{flex:1;min-width:0;padding:6px 10px}',
      '.v-specops.mob .sp-hub-stat b{font-size:18px}',
      '.v-specops.mob .sp-grid{grid-template-columns:1fr;gap:9px}',
      '.v-specops.mob .sp-card{min-height:0;padding:11px 12px 10px}',
      '.v-specops.mob .sp-card h3{font-size:18px;margin-bottom:2px}',
      '.v-specops.mob .sp-card p{font-size:11.5px;line-height:1.45}',
      '.v-specops.mob .sp-card-foot{padding-top:7px}',
      '.v-specops.mob .sp-play{padding:0 10px calc(8px + env(safe-area-inset-bottom))}',
      '.v-specops.mob .sp-top{min-height:0;padding:6px 0 5px;gap:7px;flex-wrap:nowrap}',
      '.v-specops.mob .sp-back{height:28px;padding:0 8px;font-size:10.5px;letter-spacing:.04em}',
      '.v-specops.mob .sp-title{flex:1 1 auto}',
      '.v-specops.mob .sp-title .k{display:none}',
      '.v-specops.mob .sp-title .n{font-size:14px;margin-top:0}',
      '.v-specops.mob .sp-title .kp{font-size:9px;letter-spacing:0}',
      '.v-specops.mob .sp-hud{gap:8px;margin-left:0}',
      '.v-specops.mob .sp-prog{display:none}',
      '.v-specops.mob .sp-stat{min-width:0;gap:1px}',
      '.v-specops.mob .sp-stat span{font-size:8px;letter-spacing:.06em}',
      '.v-specops.mob .sp-stat b{font-size:13px}',
      '.v-specops.mob .sp-shield{gap:2px}',
      '.v-specops.mob .sp-shield i{width:8px;height:10px}',
      '.v-specops.mob .sp-hintbtn{height:28px;padding:0 7px;font-size:10.5px;gap:3px}',
      '.v-specops.mob .sp-main{display:flex;flex-direction:column;gap:8px;padding-top:8px;flex:1 1 auto;min-height:0;overflow-y:auto;-webkit-overflow-scrolling:touch}',
      '.v-specops.mob .sp-scene{flex:0 0 auto;overflow:visible}',
      '.v-specops.mob .sp-panel{flex:0 0 auto;overflow:visible}',
      '.v-specops.mob .sp-panel-in{overflow:visible;padding:12px}',
      '.v-specops.mob .sp-fb{margin:0 12px 12px;font-size:12.5px;line-height:1.6;max-height:none}',
      '.v-specops.mob .sp-q{font-size:17px;margin-bottom:8px}',
      '.v-specops.mob .sp-sub{font-size:12px;margin-bottom:8px}',
      '.v-specops.mob .sp-opt{min-height:44px;padding:8px 10px;font-size:14px;gap:8px}',
      '.v-specops.mob .sp-opt .k{width:20px;height:20px;font-size:10px}',
      '.v-specops.mob .sp-opts{gap:7px;margin-top:9px}',
      '.v-specops.mob .sp-box{padding:18px 16px;max-height:92vh}',
      '.v-specops.mob .sp-stats{grid-template-columns:repeat(2,1fr)}',
      '.v-specops.mob .sp-rank{width:64px;height:64px}',
      '.v-specops.mob .sp-rank b{font-size:30px}',
      '.v-specops.mob .sp-btn{height:42px;padding:0 13px;font-size:12.5px;letter-spacing:.06em}',
      '.v-specops.mob .sp-cta{height:42px;padding:0 16px;font-size:13px}',

      /* 手机横屏 / 矮屏：双栏紧凑 */
      '.v-specops.land .sp-play{padding:0 12px 6px;overflow:hidden}',
      '.v-specops.land .sp-top{min-height:0;height:38px;padding:2px 0}',
      '.v-specops.land .sp-back{height:26px;padding:0 8px;font-size:10px}',
      '.v-specops.land .sp-title .n{font-size:13px}',
      '.v-specops.land .sp-title .kp{display:none}',
      '.v-specops.land .sp-hud{gap:9px}',
      '.v-specops.land .sp-stat b{font-size:12px}',
      '.v-specops.land .sp-stat span{font-size:7.5px}',
      '.v-specops.land .sp-hintbtn{height:26px;font-size:10px}',
      '.v-specops.land .sp-main{display:grid;grid-template-columns:37% minmax(0,63%);gap:8px;padding-top:6px;overflow:hidden;min-height:0}',
      '.v-specops.land .sp-scene{overflow:hidden}',
      '.v-specops.land .sp-panel{overflow:hidden}',
      '.v-specops.land .sp-panel-in{overflow-y:auto;padding:10px}',
      '.v-specops.land .sp-fb{margin:0 10px 8px;font-size:11.5px;padding:7px 9px;max-height:26vh}',
      '.v-specops.land .sp-q{font-size:14.5px;margin-bottom:6px}',
      '.v-specops.land .sp-sub{font-size:11px;margin-bottom:6px;line-height:1.5}',
      '.v-specops.land .sp-opt{min-height:36px;padding:5px 8px;font-size:12.5px;gap:6px}',
      '.v-specops.land .sp-opts{gap:5px;margin-top:6px}',
      '.v-specops.land .sp-opt .k{width:17px;height:17px;font-size:9px}',
      '.v-specops.land .sp-cta{height:36px;font-size:12px;margin-top:8px}',
      '.v-specops.land .sp-box{padding:14px 18px;width:min(720px,94vw);max-height:94vh}',
      '.v-specops.land .sp-box h2{font-size:22px}',
      '.v-specops.land .sp-box p{font-size:12px;line-height:1.55;margin-bottom:7px}',
      '.v-specops.land .sp-brieffacts{grid-template-columns:repeat(3,1fr);gap:5px;margin:7px 0}',
      '.v-specops.land .sp-brieffact{padding:6px 7px}',
      '.v-specops.land .sp-brieffact b{font-size:11.5px}',
      '.v-specops.land .sp-brieffact span{font-size:10px;line-height:1.35}',
      '.v-specops.land .sp-gearline{display:none}',
      '.v-specops.land .sp-tip{font-size:11px !important;margin-top:6px !important}',
      '.v-specops.land .sp-box .btns{margin-top:8px;gap:8px}',
      '.v-specops.land .sp-btn{height:36px;font-size:12px;padding:0 14px}',
      '.v-specops.land .sp-stats{margin:8px 0 2px;gap:5px}',
      '.v-specops.land .sp-stats div{padding:6px 4px}',
      '.v-specops.land .sp-stats b{font-size:15px}',
      '.v-specops.land .sp-rank{width:56px;height:56px}',
      '.v-specops.land .sp-rank b{font-size:26px}',
      '.v-specops.land .sp-result-note{font-size:10.5px;margin-top:5px}',
      '@media (orientation:portrait) and (max-width:420px){',
      '  .v-specops.mob .sp-hintbtn .lb{display:none}',
      '}'
    ].join('\n');
    document.head.appendChild(st);

    var sec = document.createElement('section');
    sec.className = 'v-view v-specops';
    sec.dataset.view = 'specops';
    sec.id = 'specopsView';
    sec.innerHTML = [
      '<div class="sp-bg" id="spBg"></div>',
      '<div class="sp-wrap">',
      '  <div class="sp-hub" id="spHub"></div>',
      '  <div class="sp-play" id="spPlay" hidden>',
      '    <div class="sp-top">',
      '      <button class="sp-back" id="spBack" type="button">‹ 选拔营</button>',
      '      <div class="sp-title"><div class="k" id="spTopK"></div><div class="n" id="spTopN"></div><div class="kp" id="spTopKp"></div></div>',
      '      <div class="sp-hud">',
      '        <div class="sp-prog"><span><em style="font-style:normal">进度</em><b id="spProgT">0 / 0</b></span><i><em id="spProgBar"></em></i></div>',
      '        <div class="sp-stat"><span>得分</span><b id="spScore" class="gold">0</b></div>',
      '        <div class="sp-stat"><span>连击</span><b id="spCombo">×0</b></div>',
      '        <div class="sp-stat"><span>护盾</span><div class="sp-shield" id="spShield"></div></div>',
      '        <button class="sp-hintbtn" id="spHintBtn" type="button" aria-label="使用提示"><span class="lb">提示</span><b id="spHintN">0</b></button>',
      '      </div>',
      '    </div>',
      '    <div class="sp-main" id="spMain">',
      '      <div class="sp-scene" id="spScene"></div>',
      '      <div class="sp-panel" id="spPanel"><div class="sp-panel-in" id="spPanelIn"></div><div class="sp-fb" id="spFb"></div></div>',
      '    </div>',
      '  </div>',
      '</div>',
      '<div class="sp-modal" id="spBrief"><div class="sp-box" id="spBriefBox"></div></div>',
      '<div class="sp-modal" id="spResult"><div class="sp-box" id="spResultBox"></div></div>'
    ].join('');
    document.body.appendChild(sec);
    view = sec;
    hubEl = sec.querySelector('#spHub'); playEl = sec.querySelector('#spPlay'); bgEl = sec.querySelector('#spBg');
    sceneEl = sec.querySelector('#spScene'); panelInEl = sec.querySelector('#spPanelIn'); fbEl = sec.querySelector('#spFb');
    briefEl = sec.querySelector('#spBrief'); resultEl = sec.querySelector('#spResult');
  }

  function resize() {
    var vw = window.innerWidth || 1280, vh = window.innerHeight || 720;
    mob = vw < 900 || vh < 560;
    land = mob && vw > vh;
    if (!view) return;
    view.classList.toggle('mob', mob);
    view.classList.toggle('land', land);
  }

  /* ---------------- HUD ---------------- */
  function shieldHtml() {
    if (!S) return '';
    var h = '';
    for (var i = 0; i < S.shieldMax; i++) h += '<i class="' + (i < S.shield ? '' : 'off') + '"></i>';
    return h;
  }
  function updateHud() {
    if (!S || !view) return;
    var q = function (id) { return view.querySelector('#' + id); };
    q('spScore').textContent = S.score;
    q('spCombo').textContent = '×' + S.combo;
    q('spShield').innerHTML = shieldHtml();
    q('spHintN').textContent = S.hints;
    q('spHintBtn').classList.toggle('zero', S.hints <= 0);
    q('spProgT').textContent = S.prog.cur + ' / ' + S.prog.total;
    q('spProgBar').style.width = (S.prog.total > 0 ? clamp(S.prog.cur / S.prog.total * 100, 0, 100) : 0) + '%';
  }

  /* ---------------- 提示 / 反馈 / toast ---------------- */
  function feedback(html, tone, ms) {
    if (!fbEl) return;
    clearTimeout(fbTimer);
    fbEl.className = 'sp-fb on ' + (tone || '');
    fbEl.innerHTML = html;
    try { fbEl.scrollIntoView({ block: 'nearest' }); } catch (e) {}
    if (ms) fbTimer = setTimeout(function () { fbEl.classList.remove('on'); }, ms);
  }
  function clearFeedback() { clearTimeout(fbTimer); if (fbEl) { fbEl.className = 'sp-fb'; fbEl.innerHTML = ''; } }
  function toast(text) {
    if (!S || !curInst) return;
    if (curInst.toast) { try { curInst.toast(text); return; } catch (e) {} }
    feedback('<b>提示</b>　' + esc(text), '', 2200);
  }
  function useHint() {
    if (!S || S.over) return;
    if (S.hints <= 0) { sfx('bad'); toast('提示次数已用完。装备夜视战术头盔、军籍识别镜等可增加提示。'); return; }
    if (!curInst || !curInst.hint) return;
    var ok = false;
    try { ok = curInst.hint(); } catch (e) { ok = false; }
    if (ok === true) { S.hints -= 1; updateHud(); sfx('spin'); }
  }

  /* ---------------- 计分 ---------------- */
  function hit(base) {
    if (!S || S.over) return 0;
    S.combo += 1; if (S.combo > S.maxCombo) S.maxCombo = S.combo;
    S.hit += 1;
    var mul = 1 + Math.min(S.combo - 1, 5) * 0.15;
    var gain = Math.round((base || 100) * mul * gear.scoreMul);
    S.score += gain;
    updateHud();
    return gain;
  }
  function miss() {
    if (!S || S.over) return 0;
    S.miss += 1;
    var kept = false;
    if (S.comboShieldLeft > 0) { S.comboShieldLeft -= 1; kept = true; }
    else S.combo = 0;
    S.shield = Math.max(0, S.shield - 1);
    updateHud();
    if (kept) toast('轨道飞行服生效：本次失误不断连击。');
    if (S.shield <= 0) {
      var snapshot = S, def = curDef;
      setTimeout(function () {
        if (S !== snapshot || !S || S.over) return;
        finish({ win: false, title: '考核中断', sub: '护盾耗尽，本科目考核中断。看清错因，调整状态再战一次。' });
      }, 1100);
    }
    return S.shield;
  }

  /* ---------------- 结算 ---------------- */
  var RANK_ORDER = { S: 4, A: 3, B: 2, C: 1 };
  function finish(opts) {
    opts = opts || {};
    if (!S || S.over) return;
    if (opts.win !== false && S.shield <= 0) opts.win = false;
    S.over = true;
    try { if (curInst && curInst.stop) curInst.stop(); } catch (e) {}
    clearFeedback();
    var total = S.hit + S.miss;
    var acc = opts.acc != null ? opts.acc : (total > 0 ? S.hit / total : 1);
    var win = opts.win !== false;
    var rank = '—';
    if (win) rank = (acc >= 0.95 && S.maxCombo >= 6) ? 'S' : (acc >= 0.85 ? 'A' : (acc >= 0.7 ? 'B' : 'C'));
    var secs = Math.max(1, Math.round((performance.now() - S.startT) / 1000));
    var timeStr = secs >= 60 ? Math.floor(secs / 60) + '分' + (secs % 60) + '秒' : secs + '秒';

    /* 存档 */
    var prog = loadProg();
    var old = prog[curDef.id] || { best: 0, rank: '', cleared: false, plays: 0 };
    var newBest = win && S.score > (old.best || 0) ? S.score : (old.best || 0);
    var bestRank = old.rank || '';
    if (win && (!bestRank || (RANK_ORDER[rank] || 0) > (RANK_ORDER[bestRank] || 0))) bestRank = rank;
    prog[curDef.id] = {
      best: newBest, rank: bestRank, cleared: !!old.cleared || win,
      acc: Math.max(old.acc || 0, Math.round(acc * 100)), plays: (old.plays || 0) + 1, at: Date.now()
    };
    saveProg(prog);

    sfx(win ? 'win' : 'fail');
    var stats = opts.stats || [
      { b: Math.round(acc * 100) + '%', l: '正确率' },
      { b: '×' + S.maxCombo, l: '最高连击' },
      { b: String(S.score), l: '总分' },
      { b: timeStr, l: '用时' }
    ];
    var statsHtml = stats.map(function (x) { return '<div><b>' + esc(x.b) + '</b><span>' + esc(x.l) + '</span></div>'; }).join('');
    var nextDef = nextOf(curDef.id);
    var html = [
      '<div class="k">AFTER ACTION REPORT · 科目 ' + esc(curDef.no) + ' · ' + esc(curDef.name) + '</div>',
      '<div class="sp-result-top">',
      '  <div class="sp-rank ' + (win ? '' : 'fail') + '"><b>' + (win ? esc(rank) : '中断') + '</b><span>' + (win ? '综合评级' : '重新整备') + '</span></div>',
      '  <div><h2>' + esc(opts.title || (win ? '考核通过' : '考核中断')) + '</h2><div class="kpline">' + esc(curDef.kp) + '　·　' + esc(curDef.name) + '</div></div>',
      '</div>',
      '<p style="margin-top:12px">' + esc(opts.sub || (win ? '全部科目动作完成，训练记录已归档。' : '还有知识点没有拿下，回去把错因过一遍再来。')) + '</p>',
      '<div class="sp-stats">' + statsHtml + '</div>',
      '<div class="sp-result-note">' + (win ? '本科最佳：' + newBest + ' 分 · 评级 ' + esc(bestRank) + '。' : '护盾耗尽 · 未通过。错题解析已在本轮出现，重战可刷新题目顺序。') + '</div>',
      '<div class="btns">',
      '  <button class="sp-btn ghost" id="spResHub" type="button">返回选拔营</button>',
      '  <button class="sp-btn" id="spResRetry" type="button">重战本科</button>',
      (nextDef ? '  <button class="sp-btn primary" id="spResNext" type="button">下一科：' + esc(nextDef.no) + ' ' + esc(nextDef.name) + ' →</button>' : '  <button class="sp-btn primary" id="spResHub2" type="button">完成全部科目 · 返回选拔营</button>'),
      '</div>'
    ].join('');
    view.querySelector('#spResultBox').innerHTML = html;
    resultEl.classList.add('on');
    view.querySelector('#spResHub').onclick = function () { sfx('tap'); closeModals(); showHub(); };
    view.querySelector('#spResRetry').onclick = function () { sfx('tap'); closeModals(); open(curDef.id); };
    var nx = view.querySelector('#spResNext');
    if (nx) nx.onclick = function () { sfx('tap'); closeModals(); open(nextDef.id); };
    var nx2 = view.querySelector('#spResHub2');
    if (nx2) nx2.onclick = function () { sfx('tap'); closeModals(); showHub(); };
  }

  function nextOf(id) {
    var idx = -1;
    for (var i = 0; i < DEFS.length; i++) if (DEFS[i].id === id) { idx = i; break; }
    if (idx >= 0 && idx + 1 < DEFS.length) return DEFS[idx + 1];
    return null;
  }

  function closeModals() {
    briefEl.classList.remove('on'); resultEl.classList.remove('on');
  }

  /* ---------------- 科目打开 / 开始 ---------------- */
  function open(id) {
    var def = null;
    for (var i = 0; i < DEFS.length; i++) if (DEFS[i].id === id) { def = DEFS[i]; break; }
    if (!def) return;
    gear = loadGear();
    if (api) api.gear = gear;
    if (curInst && curInst.stop) { try { curInst.stop(); } catch (e) {} }
    curInst = null; curDef = def; S = null;
    hubEl.hidden = true; playEl.hidden = false;
    view.style.setProperty('--ac', def.color || '#6fd6ff');
    bgEl.style.backgroundImage = 'url("' + (def.bg || './assets-ch5/recruit-bg.jpg') + '")';
    view.querySelector('#spTopK').textContent = 'SPECIAL FORCES // 科目 ' + def.no;
    view.querySelector('#spTopN').textContent = def.name;
    view.querySelector('#spTopKp').textContent = def.kp;
    sceneEl.innerHTML = ''; panelInEl.innerHTML = ''; clearFeedback();
    S = {
      score: 0, combo: 0, maxCombo: 0, hit: 0, miss: 0,
      shield: (def.shield || 3) + gear.shield, shieldMax: (def.shield || 3) + gear.shield,
      hints: 1 + gear.hints, hintsMax: 1 + gear.hints,
      comboShieldLeft: gear.comboShield, startT: performance.now(), over: false,
      prog: { cur: 0, total: 1 }
    };
    updateHud();
    /* 简报 */
    var facts = (def.brief.facts || []).map(function (f) { return '<div class="sp-brieffact"><b>' + f[0] + '</b><span>' + f[1] + '</span></div>'; }).join('');
    var gearLine = gear.bonuses.length
      ? '本次出战装备加成：' + gear.bonuses.join('　·　')
      : '当前未启用加成装备（默认轻装）。到装备仓库穿戴头盔 / 护甲 / 夜视仪等会改变本科目打法。';
    view.querySelector('#spBriefBox').innerHTML = [
      '<div class="k">SPECIAL FORCES SELECTION · 科目 ' + esc(def.no) + ' / ' + esc(def.kp) + '</div>',
      '<h2>' + def.nameHtml + '</h2>',
      '<div class="kpline">' + esc(def.kp) + '</div>',
      '<p>' + def.desc + '</p>',
      facts ? '<div class="sp-brieffacts">' + facts + '</div>' : '',
      def.tip ? '<p class="sp-tip">' + def.tip + '</p>' : '',
      '<div class="sp-gearline">' + gearLine + '</div>',
      '<div class="btns"><button class="sp-btn ghost" id="spBriefBack" type="button">返回选拔营</button><button class="sp-btn primary" id="spBriefGo" type="button">' + esc(def.goText || '开始考核 →') + '</button></div>'
    ].join('');
    view.querySelector('#spBriefBack').onclick = function () { sfx('tap'); closeModals(); showHub(); };
    view.querySelector('#spBriefGo').onclick = function () { sfx('tap'); startCur(); };
    briefEl.classList.add('on');
    /* 创建科目实例（只准备，不启动） */
    try { curInst = def.make(api); } catch (e) { curInst = null; if (window.console) console.error('specops make', id, e); }
  }

  function startCur() {
    if (!curDef) return;
    closeModals();
    if (!curInst) { try { curInst = curDef.make(api); } catch (e) { curInst = null; } }
    if (!curInst) { feedback('<span class="tt">本科技能尚未就绪</span>请返回选拔营。', 'bad'); return; }
    clearFeedback();
    if (curInst.start) curInst.start();
  }

  /* ---------------- 大厅 ---------------- */
  var HUB01 = {
    id: 'recruit', no: '01', name: '新兵档案审查', kp: '5.1 方程的概念',
    desc: '24 份新兵档案 · 3 批限时审查。识破伪装式，分清代数式 / 等式 / 方程，守住信誉。',
    tags: ['代数式', '等式', '方程', '伪装式'], color: '#f6d596', bg: './assets-ch5/recruit-bg.jpg', external: true
  };
  var cardBgs = {};
  function showHub() {
    gear = loadGear();
    if (curInst && curInst.stop) { try { curInst.stop(); } catch (e) {} }
    curInst = null; curDef = null; S = null;
    closeModals();
    playEl.hidden = true; hubEl.hidden = false;
    view.style.setProperty('--ac', '#6fd6ff');
    bgEl.style.backgroundImage = 'url("./assets-ch5/recruit-bg.jpg")';
    var prog = loadProg();
    var rp = {};
    try { rp = JSON.parse(localStorage.getItem('fw_recruit_v1') || '{}') || {}; } catch (e) { rp = {}; }
    var all = [HUB01].concat(DEFS.slice().sort(function (a, b) { return (a.no || '').localeCompare(b.no || ''); }));
    var cleared = 0, totalBest = 0;
    var cards = all.map(function (d) {
      var p = d.external ? { cleared: !!rp.cleared, best: rp.best || 0, rank: rp.rank || '' } : (prog[d.id] || null);
      if (p && p.cleared) cleared++;
      if (p && p.best) totalBest += p.best;
      var tags = (d.tags || []).slice(0, 4).map(function (t) { return '<span class="sp-tag">' + esc(t) + '</span>'; }).join('');
      var rankTxt = p && p.cleared ? ('★ ' + (p.rank || '已过') + ' · ' + (p.best || 0) + ' 分') : '未开训';
      return '<button class="sp-card' + (d.external ? ' external' : '') + '" type="button" data-sub="' + esc(d.id) + '" style="--c:' + (d.color || '#6fd6ff') + ';background-image:linear-gradient(160deg,rgba(4,8,13,.9),rgba(4,8,13,.66) 55%,rgba(4,8,13,.85)),url(' + (d.bg || '') + ')">' +
        '<div class="sp-card-top"><span class="sp-card-no">' + esc(d.no) + '</span><span class="sp-card-kp">' + esc(d.kp) + '</span></div>' +
        '<h3>' + esc(d.name) + '</h3><p>' + (d.desc || '') + '</p>' +
        '<div class="sp-card-foot">' + tags + '<span class="sp-card-rank' + (p && p.cleared ? '' : ' idle') + '">' + esc(rankTxt) + '</span></div>' +
        '</button>';
    }).join('');
    var cnt = all.length;
    hubEl.innerHTML = [
      '<div class="sp-hub-head">',
      '  <div><div class="sp-hub-k">SPECIAL FORCES SELECTION CAMP · CHAPTER 05</div>',
      '  <h1>特种兵选拔营 <em>·</em> 十科全训</h1>',
      '  <p>第五章「一元一次方程」知识点全覆盖 · 角色决定战斗范式，装备决定数学工具，战斗是方程变形的具象化</p></div>',
      '  <div class="sp-hub-stats"><div class="sp-hub-stat"><b>' + cleared + ' / ' + cnt + '</b><span>已通过科目</span></div><div class="sp-hub-stat"><b>' + totalBest + '</b><span>累计最佳得分</span></div><button class="sp-hub-btn" id="spHubBack" type="button">‹ 返回游戏大厅</button></div>',
      '</div>',
      '<div class="sp-grid">' + cards + '</div>'
    ].join('');
    hubEl.querySelector('#spHubBack').onclick = function () {
      sfx('tap');
      var nav = window.__fwShowView || window.showView;
      if (nav) nav('game');
    };
    Array.prototype.forEach.call(hubEl.querySelectorAll('.sp-card'), function (btn) {
      btn.onclick = function () {
        sfx('tap');
        var id = btn.getAttribute('data-sub');
        if (id === 'recruit') {
          var nav = window.__fwShowView || window.showView;
          if (nav) nav('recruit');
        } else open(id);
      };
    });
    hubEl.scrollTop = 0;
  }

  /* ---------------- 公共 API ---------------- */
  function buildApi() {
    return {
      gear: null,
      esc: esc, shuffle: shuffle, sfx: sfx, el: function (id) { return document.getElementById(id); },
      scene: function (html) { sceneEl.innerHTML = html; },
      panel: function (html) { panelInEl.innerHTML = html; },
      feedback: feedback, clearFeedback: clearFeedback, toast: toast,
      hit: hit, miss: miss, useHint: useHint,
      progress: function (cur, total) { if (S) { S.prog.cur = cur; S.prog.total = total; updateHud(); } },
      shield: function () { return S ? S.shield : 0; },
      score: function () { return S ? S.score : 0; },
      combo: function () { return S ? S.combo : 0; },
      finish: finish,
      closeModals: closeModals,
      open: open,
      backHub: function () { closeModals(); showHub(); },
      choices: function (arr, opts) {
        opts = opts || {};
        var cls = 'sp-opts' + (opts.two ? ' two' : '');
        return '<div class="' + cls + '">' + arr.map(function (o, i) {
          var tx = typeof o === 'string' ? o : o.t;
          var sub = (typeof o === 'object' && o.sub) ? '<div class="sp-sub" style="margin:2px 0 0;font-size:.8em;opacity:.7">' + o.sub + '</div>' : '';
          return '<button class="sp-opt' + (opts.cls ? ' ' + opts.cls : '') + '" type="button" data-i="' + i + '"><span class="k">' + (opts.keys ? opts.keys[i] : (i + 1)) + '</span><span class="tx">' + tx + sub + '</span><span class="mark"></span></button>';
        }).join('') + '</div>';
      },
      markOpt: function (i, state) {
        var el = panelInEl.querySelector('.sp-opt[data-i="' + i + '"]');
        if (!el) return;
        el.classList.remove('ok', 'bad', 'dim');
        if (state) el.classList.add(state);
        el.querySelector('.mark').textContent = state === 'ok' ? '✓' : (state === 'bad' ? '✕' : '');
      },
      disableOpts: function () {
        Array.prototype.forEach.call(panelInEl.querySelectorAll('.sp-opt'), function (b) { b.disabled = true; });
      },
      setTagText: function (txt) { var t = view.querySelector('#spTopKp'); if (t) t.textContent = txt; }
    };
  }

  /* ---------------- 进入 / 离开 ---------------- */
  function enter() {
    gear = loadGear();
    if (api) api.gear = gear;
    active = true; resize(); showHub();
  }
  function leave() {
    active = false;
    clearTimeout(fbTimer);
    if (curInst && curInst.stop) { try { curInst.stop(); } catch (e) {} }
    curInst = null; curDef = null; S = null;
    closeModals();
  }

  function bind() {
    if (bound) return; bound = true;
    view.querySelector('#spBack').addEventListener('click', function () { sfx('tap'); showHub(); });
    view.querySelector('#spHintBtn').addEventListener('click', function () { useHint(); });
    window.addEventListener('resize', resize);
    window.addEventListener('orientationchange', function () { setTimeout(resize, 120); });
    document.addEventListener('keydown', function (e) {
      if (!active || !view.classList.contains('active')) return;
      if (briefEl.classList.contains('on')) {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); var g = view.querySelector('#spBriefGo'); if (g) g.click(); }
        return;
      }
      if (resultEl.classList.contains('on')) return;
      if (e.key === 'h' || e.key === 'H') { e.preventDefault(); useHint(); return; }
      if (e.key === 'Escape') { showHub(); return; }
      if (e.key === '1' || e.key === '2' || e.key === '3' || e.key === '4') {
        var btn = panelInEl.querySelector('.sp-opt[data-i="' + (Number(e.key) - 1) + '"]');
        if (btn && !btn.disabled) { e.preventDefault(); btn.click(); }
      }
      if (curInst && curInst.key) { try { curInst.key(e); } catch (er) {} }
    });
  }

  inject();
  api = buildApi();
  bind();

  window.FWSpecops = {
    register: function (def) { if (def && def.id) DEFS.push(def); },
    enter: enter, leave: leave, open: open, hub: showHub,
    _state: function () {
      if (!S) return { phase: 'hub' };
      return {
        phase: S.over ? 'over' : 'play', id: curDef && curDef.id, subject: curDef && curDef.name,
        progress: S.prog, score: S.score, combo: S.combo, maxCombo: S.maxCombo,
        hit: S.hit, miss: S.miss, shield: S.shield, shieldMax: S.shieldMax, hints: S.hints,
        over: S.over, gear: gear ? gear.list.slice() : []
      };
    },
    _open: function (id) { var nav = window.__fwShowView || window.showView; if (nav) nav('specops'); open(id); },
    _inst: function () { return curInst; },
    _defs: function () { return DEFS.map(function (d) { return { id: d.id, no: d.no, name: d.name }; }); }
  };
})();