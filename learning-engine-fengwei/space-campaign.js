/*!
 * 峰玮学习引擎 · 战役内核（space-campaign.js）
 * 第六章《几何图形初步》「空间工程」7 个行动串成一条连续战役：
 *   自动进下一个行动 / 失败自动重来 / 行动 12 全通后回到行动 06 再来一轮（一直玩）。
 * 入口：?space=1（门户 / 大厅 / 首页按钮都从这里进，页面内直接开局不用刷新）。
 * 大厅里旧的「苍穹行动」世界、角色中心「出击·苍穹行动」已收拢到本战役。
 */
(function () {
  'use strict';

  var qs = location.search || '';
  function qp(k) {
    var m = qs.match(new RegExp('[?&]' + k + '=([^&]*)'));
    return m ? decodeURIComponent(m[1]) : '';
  }
  var CAMPAIGN = qp('space') === '1';

  var ACTS = [
    { n: 6,  no: '06', name: '平分航向', sub: '角平分线' },
    { n: 7,  no: '07', name: '余补破盾', sub: '余角和补角' },
    { n: 8,  no: '08', name: '中点空降', sub: '线段的比较与运算' },
    { n: 9,  no: '09', name: '分秒必锁', sub: '角的概念 · 度分秒' },
    { n: 10, no: '10', name: '折叠封锁', sub: '正方体的展开图' },
    { n: 11, no: '11', name: '维度造物', sub: '点、线、面、体' },
    { n: 12, no: '12', name: '光刃定界', sub: '直线、射线、线段' }
  ];
  var SKEY = 'fw_space_v1';
  function loadState() { try { return JSON.parse(localStorage.getItem(SKEY) || '{}') || {}; } catch (e) { return {}; } }
  function saveState(o) { try { localStorage.setItem(SKEY, JSON.stringify(o)); } catch (e) {} }
  function resumeAct() {
    var st = loadState();
    return (typeof st.act === 'number') ? st.act : 0;
  }

  var BASE_CSS = [
    '#hallEnter7,#hallEnter8,#hallEnter9,#hallEnter10,#hallEnter11,#hallEnter12,#hallPreview{display:none!important}',
    /* 旧的「苍穹行动」世界已废，大厅只留世界 06 空间工程 */
    '#worldList .world-item:nth-child(1){display:none!important}',
    '#btnSpace{margin-top:0}',
    '@media(max-width:640px){#btnSpace .tt span{font-size:11px}}',
    /* 首页两个战役按钮：小屏收紧一点，别压住标题 */
    '@media(max-width:820px){',
    '  .v-home .actions{gap:10px}',
    '  .v-home .greet .kicker{display:none}',
    '  .v-home .greet h1{font-size:23px;line-height:1.15}',
    '  .v-home .btn-primary{min-height:54px}',
    '  .v-home .sub-row{gap:6px}',
    '  .v-home .sub{min-height:52px}',
    '}',
    '@media(max-height:940px){.v-home .greet p{display:none}}',
    '@media(max-height:600px){',
    '  .v-home .actions{bottom:80px;gap:7px}',
    '  .v-home .greet h1{font-size:20px}',
    '  .v-home .btn-primary{min-height:46px}',
    '  .v-home .sub{min-height:40px}',
    '  .v-home .sub span{display:none}',
    '}'
  ].join('\n');

  var CAMP_CSS = [
    /* 战役模式：藏掉“返回大厅”这类出口，只留一条线 */
    'body.sp-camp [id$="rHall"],body.sp-camp [id$="fHall"],body.sp-camp [id$="pHall"],body.sp-camp [id$="ExitBtn"]{display:none!important}',
    /* 顶部 4 秒提示 */
    '#spUI{position:fixed;inset:0;z-index:99990;pointer-events:none;',
    '  font-family:"HarmonyOS Sans SC","PingFang SC","Microsoft YaHei",system-ui,sans-serif;}',
    '#spToast{position:fixed;left:50%;top:calc(8px + env(safe-area-inset-top,0px));transform:translate(-50%,-14px);opacity:0;',
    '  display:flex;align-items:center;gap:8px;padding:7px 16px;border-radius:999px;white-space:nowrap;',
    '  background:rgba(5,13,24,.78);border:1px solid rgba(110,200,255,.38);box-shadow:0 0 22px rgba(60,170,255,.25);',
    '  color:#dff2ff;font-size:12.5px;letter-spacing:.05em;backdrop-filter:blur(7px);-webkit-backdrop-filter:blur(7px);',
    '  transition:opacity .35s ease,transform .35s ease;max-width:94vw;overflow:hidden;text-overflow:ellipsis}',
    '#spToast.on{opacity:1;transform:translate(-50%,0)}',
    '#spToast .k{color:#ffd271;font-weight:800;letter-spacing:.12em}',
    '#spToast i.dot{width:5px;height:5px;border-radius:50%;background:#6fd3ff;box-shadow:0 0 8px #6fd3ff;flex:none}',
    /* 过场：下一行动 */
    '#spTrans{position:fixed;inset:0;z-index:99999;display:flex;flex-direction:column;align-items:center;justify-content:center;',
    '  opacity:0;pointer-events:none;transition:opacity .45s ease;overflow:hidden;text-align:center;',
    '  background:radial-gradient(circle at 50% 42%,rgba(16,58,92,.94),rgba(3,7,14,.975) 64%)}',
    '#spTrans.on{opacity:1;pointer-events:auto}',
    '#spTrans .ring{position:absolute;left:50%;top:42%;width:min(74vw,520px);aspect-ratio:1;border-radius:50%;',
    '  border:1px solid rgba(110,200,255,.28);transform:translate(-50%,-50%);',
    '  box-shadow:0 0 60px rgba(50,160,255,.22) inset,0 0 60px rgba(50,160,255,.18);animation:sp-spin 9s linear infinite}',
    '#spTrans .ring.r2{width:min(52vw,360px);border-style:dashed;border-color:rgba(255,190,90,.32);animation-direction:reverse;animation-duration:14s}',
    '@keyframes sp-spin{to{transform:translate(-50%,-50%) rotate(360deg)}}',
    '#spTrans .scan{position:absolute;left:0;right:0;top:0;height:2px;background:linear-gradient(90deg,transparent,rgba(120,215,255,.85),transparent);',
    '  box-shadow:0 0 16px rgba(90,190,255,.8);animation:sp-scan 2.4s ease-in-out infinite}',
    '@keyframes sp-scan{0%{top:0;opacity:.1}50%{top:100%;opacity:.9}100%{top:0;opacity:.1}}',
    '#spTrans .k{position:relative;font-size:12px;letter-spacing:.34em;color:#7fd6ff;text-transform:uppercase;margin-bottom:14px}',
    '#spTrans .code{position:relative;font-size:clamp(15px,2.6vw,20px);font-weight:800;letter-spacing:.4em;color:#ffd271;text-shadow:0 0 18px rgba(255,190,80,.55)}',
    '#spTrans .name{position:relative;font-size:clamp(44px,9vw,86px);font-weight:900;letter-spacing:.14em;color:#f4fbff;line-height:1.12;margin-top:6px;',
    '  text-shadow:0 0 34px rgba(90,190,255,.55),0 6px 0 rgba(0,0,0,.45)}',
    '#spTrans .sub{position:relative;margin-top:12px;font-size:14px;letter-spacing:.14em;color:#a9c8dd}',
    '#spTrans .dots{position:relative;display:flex;gap:9px;margin-top:26px}',
    '#spTrans .dots i{width:26px;height:5px;border-radius:4px;background:rgba(160,200,225,.22)}',
    '#spTrans .dots i.done{background:rgba(120,215,255,.55)}',
    '#spTrans .dots i.now{background:#ffd271;box-shadow:0 0 14px rgba(255,200,90,.9)}',
    '#spTrans .go{position:relative;margin-top:20px;font-size:12px;letter-spacing:.22em;color:#6f93ab}',
    /* 结算/失败遮罩里的倒计时条 */
    '.sp-auto{margin:14px auto 2px;max-width:540px;text-align:center;font-size:13.5px;line-height:1.7;color:#ffe3ad;letter-spacing:.02em}',
    '.sp-auto b{color:#fff3d0}',
    '.sp-auto .cd{display:block;height:4px;border-radius:3px;background:rgba(255,255,255,.13);overflow:hidden;margin-top:10px}',
    '.sp-auto .cd u{display:block;height:100%;width:100%;background:linear-gradient(90deg,#ffd271,#ff9c4a);transform-origin:left center;animation:spcd linear forwards}',
    '@keyframes spcd{from{transform:scaleX(1)}to{transform:scaleX(0)}}',
    '@media (prefers-reduced-motion:reduce){#spTrans .ring,#spTrans .scan{animation:none}}'
  ].join('\n');

  function injectCss(id, css) {
    if (document.getElementById(id)) return;
    var s = document.createElement('style');
    s.id = id; s.textContent = css;
    document.head.appendChild(s);
  }

  /* ============================================================
   * 一、大厅入口收拢（任何方式打开 index.html 都生效）
   * ============================================================ */
  function wireLobby() {
    injectCss('spBaseStyle', BASE_CSS);

    /* 首页：空间工程（第六章）与烽火山河（第五章）两大入口 */
    var actions = document.querySelector('.v-home .actions');
    var ref = actions && actions.querySelector('a.btn-primary[data-act="sky"]');
    if (actions && ref && !document.getElementById('btnSpace')) {
      var a = document.createElement('a');
      a.id = 'btnSpace';
      a.href = './index.html?space=1';
      a.className = 'btn-primary';
      a.style.textDecoration = 'none';
      a.innerHTML =
        '<span class="ic"><svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor">' +
        '<circle cx="12" cy="12" r="4.6"/>' +
        '<path d="M3.2 15.9c-.5-1.1 1.6-3.8 5.6-6.2 4-2.3 7.6-3.3 8.1-2.2.5 1.1-1.6 3.8-5.6 6.2-4 2.4-7.6 3.3-8.1 2.2z" fill="none" stroke="currentColor" stroke-width="1.7"/>' +
        '</svg></span>' +
        '<span class="tt"><b>空间工程</b><span id="spaceBtnSub">7 个行动一条线 · 自动下一行动 · 通关闭环绕圈</span></span>' +
        '<span class="arrow">›</span>';
      ref.parentNode.insertBefore(a, ref);
      a.addEventListener('click', function (e) { e.preventDefault(); startCampaign(resumeAct()); });
      var kicker = document.querySelector('.v-home .greet .kicker');
      if (kicker) kicker.textContent = 'Mission Control · 两大战役 · 第六章 空间工程 × 第五章 烽火山河';
    }
    refreshHomeSub();

    /* 大厅：只剩世界 06 空间工程 → 进入就是空间工程战役 */
    var he = document.getElementById('hallEnter');
    if (he && !he.__spWired) {
      he.__spWired = true;
      he.addEventListener('click', function (e) {
        e.preventDefault();
        e.stopImmediatePropagation();
        startCampaign(resumeAct());
      }, true);
    }
    function fixHallLabel() {
      var sub = document.getElementById('hallEnterSub');
      var tt = document.querySelector('#hallEnter .tt b');
      var desc = document.getElementById('featDesc');
      var fn = document.getElementById('featNum'), ft = document.getElementById('featTitle');
      if (fn && fn.textContent !== '06') fn.textContent = '06';
      if (ft && ft.textContent !== '空间工程') ft.textContent = '空间工程';
      if (sub) sub.textContent = '第六章 空间工程 · 7 行动一条线';
      if (tt) tt.textContent = '进入空间工程战役';
      if (desc) desc.textContent = '一条线一直玩：平分航向 → 余补破盾 → 中点空降 → 分秒必锁 → 折叠封锁 → 维度造物 → 光刃定界 · 打完自动进下一行动，7 个行动全通后回到行动 06 再来一轮';
    }
    var fn = document.getElementById('featNum');
    if (fn && !fn.__spObs) {
      fn.__spObs = true;
      try { new MutationObserver(fixHallLabel).observe(fn, { childList: true, characterData: true, subtree: true }); } catch (e) {}
    }
    fixHallLabel();


    /* 旧的 25 战场「苍穹行动」视图（无论从哪进）→ 空间工程战役；进大厅自动选中空间工程世界 */
    if (!CAMPAIGN && window.__fwShowView && !window.__fwShowView.__spWrap) {
      var baseShow = window.__fwShowView;
      var wrapped = function (name) {
        if (name === 'game') { startCampaign(resumeAct()); return; }
        var r = baseShow(name);
        if (name === 'hall') setTimeout(selectSpaceWorld, 30);
        return r;
      };
      wrapped.__spWrap = true;
      window.__fwShowView = wrapped;
    }
  }

  function selectSpaceWorld() {
    var wl = document.getElementById('worldList');
    if (wl && wl.children[1]) wl.children[1].click();
  }

  function refreshHomeSub() {
    var el = document.getElementById('spaceBtnSub');
    if (!el) return;
    var sp = loadState();
    var k = Math.max(0, Math.min(ACTS.length - 1, sp.act | 0));
    var cl = sp.cleared | 0;
    if (sp.started) {
      el.textContent = '行动 ' + ACTS[k].no + ' · ' + ACTS[k].name + '（第 ' + (k + 1) + ' / 7）' + (cl > 0 ? ' · 已通 ' + cl + ' 轮' : '');
    } else {
      el.textContent = '7 个行动一条线 · 自动下一行动 · 通关闭环绕圈';
    }
  }

  /* ============================================================
   * 二、空间工程 · 连续战役
   * ============================================================ */
  var origShow = null, busy = false, cur = -1, toastT = 0, campOn = false, tickT = 0;

  function buildUI() {
    if (document.getElementById('spUI')) return;
    var box = document.createElement('div');
    box.id = 'spUI';
    box.innerHTML =
      '<div id="spToast"><span class="k">空间工程</span><i class="dot"></i><span id="spToastT"></span></div>' +
      '<div id="spTrans">' +
        '<div class="ring"></div><div class="ring r2"></div><div class="scan"></div>' +
        '<div class="k">第六章 · 几何图形初步 · 空间工程</div>' +
        '<div class="code" id="spTrCode">行动 07</div>' +
        '<div class="name" id="spTrName">余补破盾</div>' +
        '<div class="sub" id="spTrSub"></div>' +
        '<div class="dots" id="spTrDots"></div>' +
        '<div class="go">自动进入 · 不用点</div>' +
      '</div>';
    document.body.appendChild(box);
  }

  function showToast(idx) {
    var a = ACTS[idx], el = document.getElementById('spToast');
    if (!el) return;
    document.getElementById('spToastT').textContent = '行动 ' + a.no + ' / 07 · ' + a.name + ' · ' + a.sub;
    el.classList.remove('on'); void el.offsetWidth; el.classList.add('on');
    clearTimeout(toastT);
    toastT = setTimeout(function () { el.classList.remove('on'); }, 4200);
  }

  function go(idx, rs) {
    idx = Math.max(0, Math.min(ACTS.length - 1, idx));
    cur = idx;
    lastPersist = '';
    var st = loadState();
    st.act = idx; st.started = true;
    if (rs && rs.progress) {
      st.wave = Math.max(0, Math.min(2, Number(rs.wave) || 0));
      st.hull = Math.max(1, Math.min(3, Number(rs.hull) || 3));
      st.progress = true;
      window.__fwSpaceResume = { n: ACTS[idx].n, wave: st.wave, hull: st.hull };
    } else {
      st.wave = 0; st.hull = 3; st.progress = false;
      window.__fwSpaceResume = null;
    }
    saveState(st);
    origShow('game' + ACTS[idx].n);
    showToast(idx);
  }

  /* 每 260ms 读一次当前游戏的波次/机体；只在真正开打后落盘，不把“只打开看一眼”当成进度 */
  var lastPersist = '';
  function persistTick() {
    if (!campOn || cur < 0) return;
    var a = ACTS[cur], G = window['FWGame' + a.n];
    if (!G || typeof G._state !== 'function') return;
    var s;
    try { s = G._state(); } catch (e) { return; }
    if (!s) return;
    var ph = String(s.state || '');
    if (!ph || ph === 'result' || ph === 'fail' || ph === 'idle') return;
    var w = Math.max(0, Math.min(2, Number(s.wave) || 0));
    if (ph === 'brief' && w === 0) return;
    var hp = Math.max(1, Math.min(3, Number(s.hull != null ? s.hull : s.life) || 3));
    var sig = cur + '|' + w + '|' + hp;
    if (sig === lastPersist) return;
    lastPersist = sig;
    var st = loadState();
    st.act = cur; st.started = true; st.wave = w; st.hull = hp; st.progress = true; st.ts = Date.now();
    saveState(st);
    refreshHomeSub();
  }

  function stillOnResult(n) {
    var r = document.getElementById('g' + n + 'Result');
    return !!(r && r.classList.contains('on'));
  }

  /* 在结算 / 失败遮罩里插一条“自动继续”的倒计时条 */
  function note(n, html, secs, rootSel) {
    var box = document.querySelector((rootSel || ('#g' + n + 'Result')) + ' .g6-box');
    if (!box) return;
    var olds = box.querySelectorAll('.sp-auto');
    for (var i = 0; i < olds.length; i++) olds[i].parentNode.removeChild(olds[i]);
    var d = document.createElement('div');
    d.className = 'sp-auto';
    d.innerHTML = '<span>' + html + '</span><span class="cd"><u style="animation-duration:' + secs + 's"></u></span>';
    var btns = box.querySelector('.g6-btns');
    if (btns && btns.parentNode === box) box.insertBefore(d, btns); else box.appendChild(d);
  }

  function dots(active) {
    var w = document.getElementById('spTrDots'); if (!w) return;
    var h = '';
    for (var i = 0; i < ACTS.length; i++) h += '<i class="' + (i < active ? 'done' : (i === active ? 'now' : '')) + '"></i>';
    w.innerHTML = h;
  }

  function transition(ni) {
    var a = ACTS[ni], el = document.getElementById('spTrans');
    document.getElementById('spTrCode').textContent = '行动 ' + a.no;
    document.getElementById('spTrName').textContent = a.name;
    document.getElementById('spTrSub').textContent = a.sub + ' · 第 ' + (ni + 1) + ' / ' + ACTS.length + ' 个行动';
    dots(ni);
    el.classList.add('on');
    setTimeout(function () {
      go(ni);
      setTimeout(function () { el.classList.remove('on'); busy = false; }, 900);
    }, 1600);
  }

  function onClear() {
    busy = true;
    var a = ACTS[cur], n = a.n;
    if (cur === ACTS.length - 1) {
      var st = loadState();
      st.cleared = (st.cleared || 0) + 1; st.act = 0; st.started = true; saveState(st);
      note(n, '空间工程 · <b>7 个行动全部通关！</b>（第 ' + st.cleared + ' 轮）<br>3 秒后回到 <b>行动 06 · 平分航向</b>，再来一轮', 6);
      setTimeout(function () {
        if (!stillOnResult(n)) { busy = false; return; }
        transition(0);
      }, 6200);
    } else {
      var nx = ACTS[cur + 1];
      note(n, '下一行动：<b>行动 ' + nx.no + ' · ' + nx.name + '</b>（' + nx.sub + '）', 4.2);
      setTimeout(function () {
        if (!stillOnResult(n)) { busy = false; return; }
        transition(cur + 1);
      }, 4200);
    }
  }

  function onFail() {
    busy = true;
    var n = ACTS[cur].n;
    note(n, '机体受损 —— <b>4 秒后自动重新起飞</b>，不用点', 4.2, '#g' + n + 'Fail');
    setTimeout(function () {
      var f = document.getElementById('g' + n + 'Fail');
      if (f && f.classList.contains('on')) {
        var b = document.getElementById('g' + n + 'fRetry');
        if (b) b.click();
      }
      setTimeout(function () { busy = false; }, 700);
    }, 4200);
  }

  function tick() {
    if (cur < 0) return;
    persistTick();
    if (busy) return;
    var n = ACTS[cur].n;
    if (document.body.dataset.view !== 'game' + n) return;
    var res = document.getElementById('g' + n + 'Result');
    if (res && res.classList.contains('on')) { onClear(); return; }
    var fail = document.getElementById('g' + n + 'Fail');
    if (fail && fail.classList.contains('on')) { onFail(); return; }
    /* 竖屏提示：孩子点过一次“仍然继续”，后面自动继续，不再打断 */
    var rot = document.querySelector('#game' + n + 'View .g6-rotate.on');
    if (rot) {
      var ok = false;
      try { ok = sessionStorage.getItem('fw_space_rot') === '1'; } catch (e) {}
      if (ok) { var b = rot.querySelector('button'); if (b) b.click(); }
    }
  }

  function onRotClick(e) {
    var b = e.target && e.target.closest && e.target.closest('.g6-rotate button');
    if (b) { try { sessionStorage.setItem('fw_space_rot', '1'); } catch (err) {} }
  }

  function startCampaign(startIdx, rs) {
    if (campOn) return;
    campOn = true; CAMPAIGN = true;
    /* 地址变成 ?space=1#gameN —— 刷新、退出再进来都从存下的行动继续 */
    try { history.replaceState(null, '', location.pathname + '?space=1' + (location.hash || '')); } catch (e) {}
    document.body.classList.add('sp-camp');
    injectCss('spCampStyle', CAMP_CSS);
    buildUI();

    /* 战役模式下不允许“返回大厅/回首页”把线打断 */
    window.__fwShowView = function (name) {
      if (!/^game(6|7|8|9|10|11|12)$/.test(String(name))) return;
      return origShow(name);
    };
    document.addEventListener('click', onRotClick, true);

    go(Math.max(0, Math.min(ACTS.length - 1, startIdx | 0)), rs);
    if (!tickT) tickT = setInterval(tick, 260);
  }

  function ready(fn) {
    var tries = 0;
    (function chk() {
      if (window.__fwShowView && window.FWGame6 && document.body) { fn(); return; }
      if (++tries > 400) return;
      setTimeout(chk, 100);
    })();
  }

  /* 存档读档面板 */
  function showResumePanel(cur, st, onGo, onFresh) {
    var old = document.getElementById('fwResume'); if (old) old.remove();
    var a = ACTS[cur] || { no: String(cur + 6), name: '', sub: '' };
    var rounds = (st && st.cleared) ? (' · 已通关 ' + st.cleared + ' 轮') : '';
    var wv = (st && st.progress) ? (' · 第 ' + ((Number(st.wave) || 0) + 1) + ' / 3 波') : '';
    var d = document.createElement('div');
    d.id = 'fwResume';
    d.style.cssText = 'position:fixed;inset:0;z-index:99999;display:flex;align-items:center;justify-content:center;background:rgba(3,8,18,.82);-webkit-backdrop-filter:blur(4px);backdrop-filter:blur(4px);padding:16px';
    d.innerHTML = '<div style="width:min(92vw,430px);background:linear-gradient(180deg,#0e1b33,#081221);border:1px solid rgba(96,165,250,.45);border-radius:20px;padding:24px 20px;color:#e8f1ff;font-family:system-ui,-apple-system,sans-serif;box-shadow:0 20px 60px rgba(0,0,0,.65);text-align:center">'
      + '<div style="font-size:13px;letter-spacing:3px;color:#7dd3fc">已 自 动 存 档</div>'
      + '<div style="font-size:15px;color:#94a3b8;margin-top:12px">上次学到</div>'
      + '<div style="font-size:26px;font-weight:800;margin:4px 0 2px;color:#fff">行动 ' + a.no + ' · ' + a.name + '</div>'
      + '<div style="font-size:14px;color:#cbd5e1;margin-bottom:20px">' + a.sub + ' · 第 ' + (cur + 1) + ' / ' + ACTS.length + ' 站' + wv + rounds + '</div>'
      + '<button id="fwResumeGo" style="display:block;width:100%;padding:15px;border:0;border-radius:14px;font-size:18px;font-weight:800;color:#06210f;background:linear-gradient(180deg,#4ade80,#16a34a);cursor:pointer">▶ 继续上次</button>'
      + '<button id="fwResumeNew" style="display:block;width:100%;margin-top:10px;padding:12px;border:1px solid rgba(148,163,184,.45);border-radius:14px;font-size:14px;color:#cbd5e1;background:transparent;cursor:pointer">从头开始（回行动 06 重打）</button>'
      + '</div>';
    document.body.appendChild(d);
    d.querySelector('#fwResumeGo').onclick = function () { d.remove(); onGo(); };
    d.querySelector('#fwResumeNew').onclick = function () { d.remove(); onFresh(); };
  }

  ready(function () {
    origShow = window.__fwShowView;
    wireLobby();
    if (CAMPAIGN) {
      var start = 0, direct = false;
      if (qp('fresh') === '1') start = 0;
      else {
        var ap = qp('act');
        if (/^\d+$/.test(ap)) { var v = parseInt(ap, 10); start = v >= 6 ? v - 6 : v; direct = true; }
        else { var st = loadState(); if (typeof st.act === 'number') start = st.act; }
      }
      /* 存档读档：只要真正开打过（哪怕还在第一个行动第一波），退出再进都先让孩子选「继续上次 / 从头开始」 */
      var ps = loadState();
      var hasProgress = !!(ps && ps.progress && (Number(ps.act) || 0) === start);
      if (qp('fresh') !== '1' && hasProgress) {
        showResumePanel(start, ps, function () { startCampaign(start, ps); }, function () {
          var s2 = loadState(); s2.act = 0; s2.started = true; s2.wave = 0; s2.hull = 3; s2.progress = false; saveState(s2); startCampaign(0);
        });
      } else startCampaign(start, (ps && ps.progress && (Number(ps.act) || 0) === start) ? ps : null);
    }
  });
})();