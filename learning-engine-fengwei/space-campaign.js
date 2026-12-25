/*!
 * 峰玮学习引擎 · 战役内核（space-campaign.js）
 * 1) ?space=1 —— 第六章《几何图形初步》「空间工程」7 个行动串成一条连续战役：
 *    自动进下一个行动 / 失败自动重来 / 行动 12 全通后回到「苍穹远征」第 1 关，一直玩。
 * 2) 大厅入口收拢 —— 「苍穹行动」「空间工程」两个世界和首页入口，全部指向统一战役（不再有选题、选关菜单）。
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

  var BASE_CSS = [
    '#hallEnter7,#hallEnter8,#hallEnter9,#hallEnter10,#hallEnter11,#hallEnter12,#hallPreview{display:none!important}',
    '#btnSky{margin-top:0}',
    '@media(max-width:640px){#btnSky .tt span{font-size:11px}}',
    /* 首页两个大战役按钮：小屏收紧一点，别压住标题 */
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

    /* 首页：加一个「苍穹远征」入口，和「烽火山河」并列 */
    var actions = document.querySelector('.v-home .actions');
    var ref = actions && actions.querySelector('a.btn-primary[data-act="sky"]');
    if (actions && ref && !document.getElementById('btnSky')) {
      var a = document.createElement('a');
      a.id = 'btnSky';
      a.href = '../lin-classroom/sky-campaign/index.html';
      a.className = 'btn-primary';
      a.style.textDecoration = 'none';
      a.innerHTML =
        '<span class="ic"><svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor">' +
        '<path d="M2.2 15.6l19.4-9.4-5.6 12.2-4.4-4.1-2.6 3.2-.5-5.4z"/></svg></span>' +
        '<span class="tt"><b>苍穹远征</b><span id="skyBtnSub">第五章 73 关空战 + 第六章 空间工程 7 行动</span></span>' +
        '<span class="arrow">›</span>';
      ref.parentNode.insertBefore(a, ref);
      var kicker = document.querySelector('.v-home .greet .kicker');
      if (kicker) kicker.textContent = 'Mission Control · 两大战役 · 第五章 × 第六章';
      refreshHomeSub();
    }

    /* 大厅：世界 05 / 06 都走统一战役，拦掉旧的游戏/关卡选择 */
    var he = document.getElementById('hallEnter');
    if (he && !he.__spWired) {
      he.__spWired = true;
      he.addEventListener('click', function (e) {
        e.preventDefault();
        e.stopImmediatePropagation();
        var w = (document.getElementById('featNum') || {}).textContent || '05';
        if (w.trim() === '06') location.href = './index.html?space=1&fresh=1';
        else location.href = '../lin-classroom/sky-campaign/index.html';
      }, true);
    }
    function fixHallLabel() {
      var w = ((document.getElementById('featNum') || {}).textContent || '').trim();
      var is06 = w === '06';
      var sub = document.getElementById('hallEnterSub');
      var tt = document.querySelector('#hallEnter .tt b');
      var desc = document.getElementById('featDesc');
      if (sub) sub.textContent = is06 ? '第六章 空间工程 · 7 行动一条线' : '第五章 苍穹远征 · 73 关空战';
      if (tt) tt.textContent = is06 ? '进入空间工程战役' : '进入苍穹远征';
      if (desc) desc.textContent = is06
        ? '一条线一直玩：平分航向 → 余补破盾 → 中点空降 → 分秒必锁 → 折叠封锁 → 维度造物 → 光刃定界 · 打完自动进下一行动，7 个行动全通后回到苍穹远征'
        : '一条线一直玩：73 关空战 · 破阵 → 破云 → 逆风 → 压轴 · 通关后自动进入第六章「空间工程」';
    }
    var fn = document.getElementById('featNum');
    if (fn && !fn.__spObs) {
      fn.__spObs = true;
      try { new MutationObserver(fixHallLabel).observe(fn, { childList: true, characterData: true, subtree: true }); } catch (e) {}
    }
    fixHallLabel();

    /* 角色中心：「出击 · 苍穹行动」→ 直接进统一后的苍穹远征 */
    var rd = document.getElementById('rDeploy');
    if (rd && !rd.__spWired) {
      rd.__spWired = true;
      rd.addEventListener('click', function (e) {
        if ((rd.textContent || '').indexOf('苍穹行动') >= 0) {
          e.preventDefault();
          e.stopImmediatePropagation();
          location.href = '../lin-classroom/sky-campaign/index.html';
        }
      }, true);
    }
    /* 旧的 25 战场「苍穹行动」视图（无论从哪进）也直接转去苍穹远征 */
    if (!CAMPAIGN && window.__fwShowView && !window.__fwShowView.__spWrap) {
      var baseShow = window.__fwShowView;
      var wrapped = function (name) {
        if (name === 'game') { location.href = '../lin-classroom/sky-campaign/index.html'; return; }
        return baseShow(name);
      };
      wrapped.__spWrap = true;
      window.__fwShowView = wrapped;
    }
  }

  function refreshHomeSub() {
    var el = document.getElementById('skyBtnSub');
    if (!el) return;
    var sky = {}; try { sky = JSON.parse(localStorage.getItem('skyc-v1') || '{}') || {}; } catch (e) {}
    var sp = loadState();
    if (sp.started) {
      var k = Math.max(0, Math.min(6, sp.act | 0));
      el.textContent = '空战 73 关已通 · 空间工程 行动 ' + ACTS[k].no + '（第 ' + (k + 1) + ' / 7）· ' + ACTS[k].name;
    } else {
      var mi = Math.max(0, Math.min(73, sky.mi | 0));
      el.textContent = '第 ' + (mi + 1) + ' / 73 关 · 打完自动进空间工程';
    }
  }

  /* ============================================================
   * 二、空间工程 · 连续战役（?space=1）
   * ============================================================ */
  var origShow = null, busy = false, cur = -1, toastT = 0;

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

  function go(idx) {
    idx = Math.max(0, Math.min(ACTS.length - 1, idx));
    cur = idx;
    var st = loadState();
    st.act = idx; st.started = true; saveState(st);
    origShow('game' + ACTS[idx].n);
    showToast(idx);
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
      st.cleared = (st.cleared || 0) + 1; st.act = 0; st.started = false; saveState(st);
      note(n, '空间工程 · <b>7 个行动全部通关！</b><br>即将回到 <b>苍穹远征</b> 第 1 关，再打一轮', 7);
      setTimeout(function () {
        if (!stillOnResult(n)) { busy = false; return; }
        location.href = '../lin-classroom/sky-campaign/index.html?from=space';
      }, 7200);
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
    if (busy || cur < 0) return;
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

  function bootCampaign() {
    document.body.classList.add('sp-camp');
    injectCss('spCampStyle', CAMP_CSS);
    buildUI();

    /* 战役模式下不允许“返回大厅/回首页”把线打断 */
    window.__fwShowView = function (name) {
      if (!/^game(6|7|8|9|10|11|12)$/.test(String(name))) return;
      return origShow(name);
    };
    /* 记住孩子有没有选过“竖屏仍然继续” */
    document.addEventListener('click', function (e) {
      var b = e.target && e.target.closest && e.target.closest('.g6-rotate button');
      if (b) { try { sessionStorage.setItem('fw_space_rot', '1'); } catch (err) {} }
    }, true);

    var st = loadState(), start = 0;
    if (qp('fresh') === '1') {
      start = 0;
      /* 去掉 fresh，之后再刷新页面就能从存下的行动续玩 */
      try { history.replaceState(null, '', location.pathname + '?space=1' + (location.hash || '')); } catch (e) {}
    } else {
      var ap = qp('act');
      if (/^\d+$/.test(ap)) { var v = parseInt(ap, 10); start = v >= 6 ? v - 6 : v; }
      else if (typeof st.act === 'number') start = st.act;
    }
    start = Math.max(0, Math.min(ACTS.length - 1, start));
    go(start);
    setInterval(tick, 250);
  }

  function ready(fn) {
    var tries = 0;
    (function chk() {
      if (window.__fwShowView && window.FWGame6 && document.body) { fn(); return; }
      if (++tries > 400) return;
      setTimeout(chk, 100);
    })();
  }

  ready(function () {
    origShow = window.__fwShowView;
    wireLobby();
    if (CAMPAIGN) bootCampaign();
  });
})();