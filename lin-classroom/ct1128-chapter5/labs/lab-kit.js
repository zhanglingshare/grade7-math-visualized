/* 第五章 · 方程实验室共用运行时：星空背景、晓晓预录语音、拖动、进度 */
(function(){
  'use strict';
  var $ = function(id){ return document.getElementById(id); };

  /* ---------- 星空背景 ---------- */
  function sky(){
    var c = $('sky'); if(!c) return;
    var dpr = Math.min(2, window.devicePixelRatio || 1);
    function draw(){
      var w = c.clientWidth || window.innerWidth, h = c.clientHeight || window.innerHeight;
      c.width = w * dpr; c.height = h * dpr;
      var g = c.getContext('2d'); g.setTransform(dpr,0,0,dpr,0,0);
      g.clearRect(0,0,w,h);
      var seed = 20261, rnd = function(){ seed = seed * 16807 % 2147483647; return seed / 2147483647; };
      for(var i=0;i<64;i++){
        var x = rnd()*w, y = rnd()*h, r = 0.7 + rnd()*1.9;
        g.fillStyle = 'rgba(141,255,244,' + (0.05 + rnd()*0.17).toFixed(3) + ')';
        g.beginPath(); g.arc(x,y,r,0,7); g.fill();
      }
      for(var j=0;j<24;j++){
        var x2 = rnd()*w, y2 = rnd()*h*0.62, r2 = 0.7 + rnd()*1.3;
        g.fillStyle = 'rgba(255,203,119,' + (0.10 + rnd()*0.30).toFixed(3) + ')';
        g.beginPath(); g.arc(x2,y2,r2,0,7); g.fill();
      }
    }
    draw();
    window.addEventListener('resize', draw);
  }

  /* ---------- 语音：晓晓预录优先，缺失才回退系统TTS ---------- */
  function voice(opt){
    var sp = opt.speech, teach = opt.teacher;
    var L = window.LAB_LINES || {};
    var el = null, lastId = '', retry = null, q = [];
    function stop(){
      if(el){ el.onended = null; el.onerror = null; try{ el.pause(); }catch(e){} el = null; }
      q = [];
      try{ if(window.speechSynthesis) speechSynthesis.cancel(); }catch(e){}
      teach && teach.classList.remove('playing');
    }
    function fallback(t, next){
      try{
        if(!window.SpeechSynthesisUtterance){ if(next) next(); return; }
        var u = new SpeechSynthesisUtterance(t);
        u.lang = 'zh-CN'; u.rate = 0.9;
        var vs = (speechSynthesis.getVoices()||[]).filter(function(v){ return /zh/i.test(v.lang) && /Xiao[xX]iao|晓晓|Ting|婷婷|Xiaoyi|Huihui/.test(v.name); });
        if(vs[0]) u.voice = vs[0];
        u.onstart = function(){ teach && teach.classList.add('playing'); };
        u.onend = function(){ teach && teach.classList.remove('playing'); if(next) next(); };
        speechSynthesis.speak(u);
      }catch(e){ if(next) next(); }
    }
    function play(id, tail){
      var it = L[id]; if(!it){ if(tail) tail(); return; }
      if(sp) sp.textContent = it.t;
      if(!it.f){ fallback(it.t, tail); return; }
      lastId = id;
      teach && teach.classList.add('playing');
      var a = new Audio('audio/' + it.f); el = a;
      var settled = false;
      a.onended = function(){ if(settled && el !== a) return; teach && teach.classList.remove('playing'); if(el === a) el = null; if(tail) tail(); };
      a.onerror = function(){ if(settled) return; settled = true; teach && teach.classList.remove('playing'); fallback(it.t, tail); };
      var p = a.play();
      if(p && p.then){
        p.then(function(){ settled = true; }).catch(function(e){
          teach && teach.classList.remove('playing');
          if(e && e.name === 'NotAllowedError'){ retry = function(){ retry = null; play(lastId, tail); }; }
          else if(!settled){ settled = true; fallback(it.t, tail); }
        });
      }
    }
    function nextInQueue(){ if(q.length) play(q.shift(), nextInQueue); }
    function say(id){ stop(); play(id, null); }
    function seq(ids){ stop(); q = (ids||[]).slice(); nextInQueue(); }
    ['pointerdown','touchstart','click'].forEach(function(ev){
      document.addEventListener(ev, function(){ if(retry){ var f = retry; retry = null; f(); } }, { capture: true, passive: true });
    });
    if(opt.replay) opt.replay.addEventListener('click', function(){ if(lastId) say(lastId); });
    return { say: say, seq: seq, stop: stop, replay: function(){ if(lastId) say(lastId); } };
  }

  /* ---------- 进度点 ---------- */
  function progress(total, idx, phaseText, qHtml){
    var stepEl = $('step'), dots = $('dots'), phase = $('phase'), q = $('q');
    if(stepEl) stepEl.textContent = ('0' + (idx + 1)).slice(-2) + ' / ' + ('0' + total).slice(-2);
    if(dots){
      if(dots.children.length !== total){
        dots.innerHTML = '';
        for(var i = 0; i < total; i++) dots.appendChild(document.createElement('i'));
      }
      for(var k = 0; k < total; k++) dots.children[k].className = k <= idx ? 'on' : '';
    }
    if(phase && phaseText != null) phase.textContent = phaseText;
    if(q && qHtml != null) q.innerHTML = qHtml;
  }

  /* ---------- 拖动：pointer 统一鼠标 / 触摸 ---------- */
  function drag(el, on){
    el.classList.add('drag');
    el.addEventListener('pointerdown', function(e){
      if(e.button !== undefined && e.button !== 0) return;
      if(el.disabled) return;
      var id = e.pointerId, sx = e.clientX, sy = e.clientY, moved = false, t0 = performance.now();
      try{ el.setPointerCapture(id); }catch(_){}
      el.classList.add('dragging');
      if(on.start) on.start(e);
      function mv(ev){
        if(ev.pointerId !== id) return;
        var dx = ev.clientX - sx, dy = ev.clientY - sy;
        if(Math.hypot(dx, dy) > 8) moved = true;
        el.style.transform = 'translate(' + dx + 'px,' + dy + 'px)';
        if(on.move) on.move(ev.clientX, ev.clientY);
        ev.preventDefault();
      }
      function up(ev){
        if(ev.pointerId !== id) return;
        el.removeEventListener('pointermove', mv);
        el.removeEventListener('pointerup', up);
        el.removeEventListener('pointercancel', up);
        el.classList.remove('dragging');
        el.style.transform = '';
        if(on.end) on.end(ev.clientX, ev.clientY, moved);
        if(!moved && performance.now() - t0 < 650 && on.tap) on.tap(ev);
      }
      el.addEventListener('pointermove', mv);
      el.addEventListener('pointerup', up);
      el.addEventListener('pointercancel', up);
    });
  }

  /* ---------- 命中检测 ---------- */
  function inRect(x, y, el, pad){
    if(!el) return false;
    var r = el.getBoundingClientRect(); pad = pad || 0;
    return x >= r.left - pad && x <= r.right + pad && y >= r.top - pad && y <= r.bottom + pad;
  }
  function inAny(x, y, els, pad){
    for(var i = 0; i < els.length; i++){ if(inRect(x, y, els[i], pad)) return els[i]; }
    return null;
  }

  /* ---------- 小特效 ---------- */
  function burst(host, x, y, n){
    if(!host) return;
    var r = host.getBoundingClientRect();
    n = n || 12;
    for(var i = 0; i < n; i++){
      var s = document.createElement('i'); s.className = 'spark';
      var a = Math.random() * Math.PI * 2, d = 30 + Math.random() * 60;
      s.style.left = (x - r.left) + 'px'; s.style.top = (y - r.top) + 'px';
      s.style.setProperty('--dx', Math.cos(a) * d + 'px');
      s.style.setProperty('--dy', Math.sin(a) * d + 'px');
      s.style.background = Math.random() < 0.5 ? '#ffcb77' : '#8dfff4';
      host.appendChild(s);
      (function(node){ setTimeout(function(){ node.remove(); }, 750); })(s);
    }
  }
  function shake(el){ if(!el) return; el.style.animation = 'none'; void el.offsetWidth; el.style.animation = 'shake .36s'; }

  /* ---------- 本地存档 ---------- */
  function save(key, val){ try{ localStorage.setItem('ch5lab.' + key, JSON.stringify(val)); }catch(e){} }
  function load(key){ try{ var v = localStorage.getItem('ch5lab.' + key); return v ? JSON.parse(v) : null; }catch(e){ return null; } }

  window.LabKit = { $: $, sky: sky, voice: voice, progress: progress, drag: drag, inRect: inRect, inAny: inAny, burst: burst, shake: shake, save: save, load: load };
})();
