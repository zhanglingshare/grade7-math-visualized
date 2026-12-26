/* 烽火山河 · 存档读档面板：有存档时进入先让孩子点「继续上次 / 从头开始」 */
(function () {
  function show() {
    try {
      if (/[?&]q=/.test(location.search)) return;            /* 直接指定某关时不弹 */
      if (typeof records === 'undefined' || !records.length) return;
      if (typeof data === 'undefined' || !data) return;
      var last = (data.last | 0);
      if (!records[last]) last = 0;
      var n = 0, k;
      for (k = 0; k < records.length; k++) if (data[k] && data[k].done) n++;
      if (!(data.started || last > 0 || n > 0)) return;      /* 没真正开打过不打扰 */
      var old = document.getElementById('fwResume'); if (old) old.remove();
      var war = Math.floor(last / 5) + 1;
      var d = document.createElement('div');
      d.id = 'fwResume';
      d.style.cssText = 'position:fixed;inset:0;z-index:99999;display:flex;align-items:center;justify-content:center;background:rgba(8,5,3,.82);-webkit-backdrop-filter:blur(4px);backdrop-filter:blur(4px);padding:16px';
      d.innerHTML = '<div style="width:min(92vw,430px);background:linear-gradient(180deg,#24160c,#120b06);border:1px solid rgba(251,146,60,.5);border-radius:20px;padding:24px 20px;color:#fff4e0;font-family:system-ui,-apple-system,sans-serif;box-shadow:0 20px 60px rgba(0,0,0,.7);text-align:center">'
        + '<div style="font-size:13px;letter-spacing:3px;color:#fdba74">已 自 动 存 档</div>'
        + '<div style="font-size:15px;color:#d6b896;margin-top:12px">上次战到</div>'
        + '<div style="font-size:26px;font-weight:800;margin:4px 0 2px;color:#fff">第 ' + war + ' 战</div>'
        + '<div style="font-size:14px;color:#e7cfae">当前第 ' + ((last % 5) + 1) + ' / 5 道军令</div>'
        + '<div style="font-size:14px;color:#c9aa84;margin-bottom:20px">已攻下 ' + n + ' / ' + records.length + ' 道军令</div>'
        + '<button id="fwResumeGo" style="display:block;width:100%;padding:15px;border:0;border-radius:14px;font-size:18px;font-weight:800;color:#2b1403;background:linear-gradient(180deg,#fdba74,#f97316);cursor:pointer">▶ 继续上次</button>'
        + '<button id="fwResumeNew" style="display:block;width:100%;margin-top:10px;padding:12px;border:1px solid rgba(231,207,174,.45);border-radius:14px;font-size:14px;color:#e7cfae;background:transparent;cursor:pointer">从头开始（清空存档）</button>'
        + '</div>';
      document.body.appendChild(d);
      d.querySelector('#fwResumeGo').onclick = function () { d.remove(); };
      d.querySelector('#fwResumeNew').onclick = function () {
        try { localStorage.removeItem('fw_fenghuo_1'); localStorage.removeItem('fh_last_drill'); } catch (e) {}
        d.remove();
        location.reload();
      };
    } catch (e) {}
  }
  if (document.readyState === 'complete') setTimeout(show, 60);
  else window.addEventListener('load', function () { setTimeout(show, 60); });
})();