/* ============================================================
   特种兵选拔营 · 5.2 解一元一次方程
   科目 06《军械分解》 五步解方程（去分母 / 去括号 / 移项 / 合并 / 系数化为1 + 检验）
   科目 07《夜战排障》 查错步 · 公式变形 · 两式相等（同频）
   ============================================================ */
(function () {
  'use strict';
  if (!window.FWSpecops) return;
  function fr(n, d) { return '<span class="fr"><i>' + n + '</i><b>' + d + '</b></span>'; }

  (function css52() {
    if (document.getElementById('sp52Style')) return;
    var st = document.createElement('style');
    st.id = 'sp52Style';
    st.textContent = [
      /* 06 军械分解 */
      '.arm-scene{position:absolute;inset:0;padding:clamp(12px,2vw,24px);display:flex;flex-direction:column;gap:10px;font-family:inherit}',
      '.arm-head{display:flex;justify-content:space-between;gap:8px;font-size:10.5px;letter-spacing:.16em;color:rgba(246,213,150,.76);border-bottom:1px solid rgba(246,213,150,.18);padding-bottom:8px}',
      '.arm-body{flex:1 1 auto;min-height:0;display:grid;grid-template-columns:minmax(0,.84fr) minmax(0,1.16fr);gap:12px}',
      '.arm-bench{position:relative;border:1px solid rgba(246,213,150,.18);background:radial-gradient(ellipse at 50% 45%,rgba(48,38,20,.42),rgba(6,9,14,.65));display:flex;flex-direction:column;align-items:center;justify-content:center;padding:8px;min-height:0}',
      '.arm-bench svg{width:100%;max-height:150px;display:block;filter:drop-shadow(0 0 10px rgba(246,213,150,.22))}',
      '.arm-bench .pname{margin-top:4px;font-size:11px;letter-spacing:.14em;color:rgba(246,213,150,.72);text-align:center}',
      '.arm-log{min-height:0;overflow-y:auto;border:1px solid rgba(121,169,201,.18);background:rgba(6,11,18,.6);padding:9px 11px;display:flex;flex-direction:column;gap:5px}',
      '.arm-logrow{display:flex;align-items:baseline;gap:8px;font-size:clamp(13px,1.25vw,16.5px);line-height:1.5;color:rgba(233,237,242,.52);padding:2px 0}',
      '.arm-logrow i{flex:0 0 auto;font-style:normal;font-size:9px;letter-spacing:.1em;color:rgba(140,175,205,.6);border:1px solid rgba(140,175,205,.24);padding:1px 4px;min-width:42px;text-align:center}',
      '.arm-logrow span{font-family:"DejaVu Sans Mono","Noto Sans SC",monospace;letter-spacing:.01em}',
      '.arm-logrow.now{color:#ffe9c2;background:linear-gradient(90deg,rgba(246,213,150,.12),transparent);border-left:2px solid #f6d596;padding-left:7px}',
      '.arm-logrow.now i{color:#f6d596;border-color:rgba(246,213,150,.5)}',
      '.arm-logrow.done{color:rgba(174,247,206,.8)}',
      '.arm-logrow.done i{color:#84ffbc;border-color:rgba(132,255,188,.4)}',
      '.arm-steps{display:grid;grid-template-columns:repeat(5,1fr);gap:6px}',
      '.arm-steps div{border:1px solid rgba(121,169,201,.22);background:rgba(6,12,20,.55);padding:6px 3px;text-align:center;font-size:10.5px;letter-spacing:.04em;color:rgba(233,237,242,.45)}',
      '.arm-steps div.on{border-color:#f6d596;color:#ffe9c2;background:rgba(66,48,22,.5);box-shadow:0 0 12px rgba(246,213,150,.18)}',
      '.arm-steps div small{display:block;font-size:8.5px;opacity:.6;letter-spacing:.1em}',
      '.arm-eqbig{border:1px solid rgba(246,213,150,.26);background:rgba(12,12,14,.55);padding:10px 10px;text-align:center;font:600 clamp(19px,2.1vw,28px)/1.4 "DejaVu Sans Mono","Noto Sans SC",monospace;color:#ffe9c2;margin-bottom:10px;overflow-x:auto}',
      '.arm-opts .sp-opt .tx b{display:block;font-weight:650;font-size:.94em}',
      '.arm-opts .sp-opt .tx em{display:block;font-style:normal;font-family:"DejaVu Sans Mono","Noto Sans SC",monospace;font-size:.95em;color:#f6d596;margin-top:2px}',
      '.arm-check{border:1px solid rgba(132,255,188,.36);background:rgba(14,46,34,.4);padding:12px 13px;margin-top:10px}',
      '.arm-check .hit{display:inline-block;border:2px solid #84ffbc;color:#aef7ce;font-weight:800;letter-spacing:.18em;padding:3px 9px;transform:rotate(-3deg);margin-bottom:8px;font-size:12px}',
      '.arm-check .sub{font-family:"DejaVu Sans Mono","Noto Sans SC",monospace;font-size:12.5px;line-height:1.7;color:#d9ffec}',
      '.v-specops.mob .arm-scene{position:relative;padding:8px 10px;gap:5px}',
      '.v-specops.mob .arm-head{display:none}',
      '.v-specops.mob .arm-body{display:block}',
      '.v-specops.mob .arm-bench{display:none}',
      '.v-specops.mob .arm-log{max-height:86px;padding:6px 8px}',
      '.v-specops.mob .arm-logrow{font-size:12.5px}',
      '.v-specops.mob .arm-steps{gap:4px}',
      '.v-specops.mob .arm-steps div{font-size:9px;padding:4px 1px}',
      '.v-specops.mob .arm-steps div small{display:none}',
      '.v-specops.mob .arm-eqbig{font-size:20px;padding:7px 6px;margin-bottom:8px}',
      '.v-specops.land .arm-scene{position:absolute;padding:5px 7px;gap:3px}',
      '.v-specops.land .arm-head,.v-specops.land .arm-bench{display:none}',
      '.v-specops.land .arm-body{display:block}',
      '.v-specops.land .arm-log{max-height:none;padding:4px 6px;gap:2px}',
      '.v-specops.land .arm-logrow{font-size:10.5px;gap:4px;padding:1px 0}',
      '.v-specops.land .arm-logrow i{font-size:7px;min-width:30px;padding:0 2px}',
      '.v-specops.land .arm-steps{gap:3px}',
      '.v-specops.land .arm-steps div{font-size:8px;padding:2px 0}',
      '.v-specops.land .arm-eqbig{font-size:15px;padding:5px 4px;margin-bottom:6px}',

      /* 07 夜战排障 */
      '.ng-scene{position:absolute;inset:0;padding:clamp(12px,2vw,24px);display:flex;flex-direction:column;gap:8px;font-family:inherit;background:radial-gradient(ellipse at 30% 30%,rgba(20,64,48,.28),transparent 62%)}',
      '.ng-head{display:flex;justify-content:space-between;gap:8px;font-size:10.5px;letter-spacing:.16em;color:rgba(157,255,122,.76);border-bottom:1px solid rgba(157,255,122,.18);padding-bottom:8px}',
      '.ng-body{flex:1 1 auto;min-height:0;display:flex;align-items:center;gap:clamp(10px,2.4vw,28px);position:relative}',
      '.ng-radar{position:relative;flex:0 0 auto;width:clamp(130px,15vw,200px);height:clamp(120px,14vw,180px);display:flex;align-items:center;justify-content:center}',
      '.ng-radar svg{width:100%;height:100%;display:block}',
      '.ng-sweep{transform-origin:100px 100px;animation:spSpin 4.2s linear infinite}',
      '.ng-info{flex:1 1 auto;min-width:0}',
      '.ng-badge{display:inline-block;font-size:10px;letter-spacing:.2em;border:1px solid rgba(157,255,122,.45);color:#b9ff9e;padding:3px 8px;margin-bottom:7px}',
      '.ng-info h3{margin:0 0 5px;font-size:clamp(18px,2vw,25px);letter-spacing:.06em;color:#e7ffe0;font-weight:800}',
      '.ng-info p{margin:0;font-size:12.5px;line-height:1.65;color:rgba(231,255,224,.66)}',
      '.ng-status{margin-top:8px;font-size:12px;letter-spacing:.1em;color:rgba(157,255,122,.8);min-height:18px}',
      '.ng-status.ok{color:#b9ff9e}.ng-status.bad{color:#ff9d8d}',
      '.ng-wave{position:absolute;left:0;right:0;bottom:0;height:26px;opacity:.55;pointer-events:none}',
      '.ng-wave path{stroke:#9dff7a;fill:none;stroke-width:1.4;stroke-dasharray:4 6;animation:spDash 1.6s linear infinite}',
      '.ng-expr{border:1px solid rgba(157,255,122,.26);background:rgba(8,20,14,.6);padding:9px 11px;text-align:center;font:600 clamp(17px,1.9vw,24px)/1.4 "DejaVu Sans Mono","Noto Sans SC",monospace;color:#d9ffd0;margin-bottom:10px}',
      '.ng-lines{display:flex;flex-direction:column;gap:7px}',
      '.ng-line{font-family:"DejaVu Sans Mono","Noto Sans SC",monospace;font-size:clamp(12.5px,1.18vw,15.5px);line-height:1.5}',
      '.ng-line .k{font-family:"DejaVu Sans Mono",monospace}',
      '.ng-fix{margin-top:8px;font-size:12.5px;line-height:1.65;color:rgba(174,247,206,.9);border-top:1px dashed rgba(157,255,122,.28);padding-top:7px}',
      '.v-specops.mob .ng-scene{position:relative;padding:8px 10px;gap:4px}',
      '.v-specops.mob .ng-head{display:none}',
      '.v-specops.mob .ng-radar{display:none}',
      '.v-specops.mob .ng-body{display:block}',
      '.v-specops.mob .ng-badge{margin-bottom:4px;font-size:9px;padding:2px 6px}',
      '.v-specops.mob .ng-info h3{font-size:15px;margin-bottom:2px}',
      '.v-specops.mob .ng-info p{font-size:11.5px;line-height:1.5}',
      '.v-specops.mob .ng-status{margin-top:4px;font-size:11px}',
      '.v-specops.mob .ng-wave{display:none}',
      '.v-specops.mob .ng-expr{font-size:17px;padding:6px 8px;margin-bottom:8px}',
      '.v-specops.mob .ng-line{font-size:12.5px}',
      '.v-specops.land .ng-scene{position:absolute;padding:5px 7px;gap:2px}',
      '.v-specops.land .ng-head,.v-specops.land .ng-radar,.v-specops.land .ng-wave{display:none}',
      '.v-specops.land .ng-body{display:block}',
      '.v-specops.land .ng-badge{font-size:7.5px;padding:1px 4px;margin-bottom:2px}',
      '.v-specops.land .ng-info h3{font-size:11.5px;margin-bottom:1px}',
      '.v-specops.land .ng-info p{font-size:9.5px;line-height:1.35}',
      '.v-specops.land .ng-status{display:none}',
      '.v-specops.land .ng-expr{font-size:13px;padding:4px 5px;margin-bottom:5px}',
      '.v-specops.land .ng-line{font-size:10.5px;padding:4px 6px;min-height:30px}',
      '.v-specops.land .ng-fix{font-size:10px;padding-top:4px;margin-top:4px}'
    ].join('\n');
    document.head.appendChild(st);
  })();

  /* ============================================================
     科目 06 · 军械分解
     ============================================================ */
  function O(l, r, ok, why) { return { l: l, r: r, ok: !!ok, why: why || '' }; }
  var EQS = [
    {
      name: '92 式手枪 · 初检', eq: '3x + 2x = 20',
      steps: [
        { stepName: '合并同类项', ask: '观察左边，第一步最该做什么？', opts: [
          O('合并同类项', '5x = 20', 1, '3x + 2x = (3+2)x = 5x，左边合并成 5x。'),
          O('移项', '3x − 2x = 20', 0, '2x 与 3x 在同一侧，不需要移项；移项只发生在跨过等号的时候，而且要变号。'),
          O('两边同除以 5', 'x = 4', 0, '还没合并，左边不是 5x，不能直接除以 5。先合并同类项。'),
          O('去分母', '6x + 4x = 40', 0, '原式没有分母，不需要去分母。')
        ] },
        { stepName: '系数化为 1', ask: '5x = 20，怎样把 x 的系数化为 1？', opts: [
          O('系数化为 1：两边同除以 5', 'x = 4', 1, '两边同除以 5：5x÷5 = 20÷5 → x = 4。'),
          O('两边同乘 5', '25x = 100', 0, '两边同乘 5 仍然相等，但系数变成 25，离 x 更远了。'),
          O('两边同减 5', '5x − 5 = 15', 0, '两边同减 5 仍然相等，但没有把系数变 1。'),
          O('两边同除以 20', 'x/4 = 1', 0, '虽然仍然相等，但左边是 x/4，不是 x；应同除以 x 的系数 5。')
        ] }
      ],
      check: 'x = 4 代入：左边 = 3×4 + 2×4 = 20，右边 = 20 → 左边 = 右边 ✓'
    },
    {
      name: '95 式步枪 · 移项校准', eq: '5x − 2 = 3x + 6',
      steps: [
        { stepName: '移项', ask: '把含 x 的项移到左边、常数项移到右边，正确的是？', opts: [
          O('移项：5x − 3x = 6 + 2', '2x = 8', 1, '跨过等号要变号：3x 从右边移到左边变 −3x；−2 从左边移到右边变 +2。'),
          O('移项：5x + 3x = 6 − 2', '8x = 4', 0, '3x 移到左边没有变号，−2 移到右边也没有变号。'),
          O('移项：5x − 3x = 6 − 2', '2x = 4', 0, '3x 变号对了，但 −2 移到右边要变成 +2，不是 −2。'),
          O('移项：5x + 3x = 6 + 2', '8x = 8', 0, '3x 移到左边应变成 −3x，不能加 3x。')
        ] },
        { stepName: '系数化为 1', ask: '2x = 8，最后一步？', opts: [
          O('系数化为 1：两边同除以 2', 'x = 4', 1, '两边同除以 2：2x÷2 = 8÷2 → x = 4。'),
          O('两边同乘 2', '4x = 16', 0, '两边同乘 2 后系数是 4，不是 1。'),
          O('两边同减 2', '2x − 2 = 6', 0, '两边同减 2 仍然相等，但没有解出 x。'),
          O('两边同除以 8', 'x/4 = 1', 0, '虽然仍然相等，但左边是 x/4；应除以系数 2。')
        ] }
      ],
      check: 'x = 4 代入：左边 = 5×4 − 2 = 18，右边 = 3×4 + 6 = 18 → 左边 = 右边 ✓'
    },
    {
      name: 'QBZ 191 · 负号去括号', eq: '5 − 2(x − 1) = 3',
      steps: [
        { stepName: '去括号', ask: '括号前是 −2，去括号后正确的是？', opts: [
          O('去括号：−2 乘括号内每一项', '5 − 2x + 2 = 3', 1, '−2×x = −2x，−2×(−1) = +2，所以 5 − 2(x−1) = 5 − 2x + 2。'),
          O('去括号：只乘第一项', '5 − 2x − 2 = 3', 0, '−2 要乘括号里的每一项；−2×(−1) = +2，不能写成 −2。'),
          O('去括号：漏乘 2', '5 − 2x + 1 = 3', 0, '−2 是括号前的整个系数，−2×(−1)=+2，不是 +1。'),
          O('去括号：符号不变', '5 + 2x − 2 = 3', 0, '括号前是负号，去括号后括号内每一项都要变号。')
        ] },
        { stepName: '合并同类项', ask: '5 − 2x + 2 = 3，合并左边的常数项，得到？', opts: [
          O('合并同类项', '7 − 2x = 3', 1, '5 + 2 = 7，所以左边变成 7 − 2x。'),
          O('合并同类项', '3 − 2x = 3', 0, '5 + 2 = 7，不是 3（5−2 才是 3，但这里两项都是正数）。'),
          O('合并同类项', '7 + 2x = 3', 0, '−2x 的负号不能丢，5+2=7，所以是 7 − 2x。'),
          O('合并同类项', '5 − 2x = 1', 0, '右边的 3 不能先减 2；先合并左边的常数 5+2。')
        ] },
        { stepName: '移项', ask: '7 − 2x = 3，移项后正确的是？', opts: [
          O('移项：把 +7 移到右边', '−2x = 3 − 7', 1, '+7 跨过等号变 −7：−2x = 3 − 7 = −4。'),
          O('移项：把 +7 移到右边', '−2x = 7 − 3', 0, '7 在左边是 +7，移到右边必须变成 −7，所以是 3−7，不是 7−3。'),
          O('移项：把 −2x 移到右边', '2x = 3 − 7', 0, '−2x 留在左边就好；如果移它，也应该变 +2x 到右边，这里符号乱了。'),
          O('移项：把 +7 移到右边', '2x = 3 + 7', 0, '−2x 的负号不能凭空消失，+7 移项后应变成 −7。')
        ] },
        { stepName: '系数化为 1', ask: '−2x = −4，怎样得到 x？', opts: [
          O('系数化为 1：两边同除以 −2', 'x = 2', 1, '−2x÷(−2) = −4÷(−2) → x = 2。负数除以负数得正。'),
          O('两边同除以 2', '−x = −2', 0, '两边同除以 2 得到 −x = −2，还差一步乘 −1；而且这样没把系数直接化为 1。'),
          O('两边同乘 −2', '4x = 8', 0, '两边同乘 −2 后系数变成 4，不是 1。'),
          O('两边同加 2', '−2x + 2 = −2', 0, '两边同加 2 仍然相等，但没有解出 x。')
        ] }
      ],
      check: 'x = 2 代入：左边 = 5 − 2×(2 − 1) = 5 − 2 = 3，右边 = 3 → 左边 = 右边 ✓'
    },
    {
      name: '瞄准镜 · 两边都有括号', eq: '2(x + 3) = 3(x − 2)',
      steps: [
        { stepName: '去括号', ask: '两边分别去括号，正确的是？', opts: [
          O('去括号：两边分别乘进去', '2x + 6 = 3x − 6', 1, '2×x+2×3 = 2x+6；3×x+3×(−2) = 3x−6。'),
          O('去括号：漏乘括号内的项', '2x + 3 = 3x − 2', 0, '括号外的 2 和 3 都要乘括号里的每一项，不能只乘 x。'),
          O('去括号：右边符号写错', '2x + 6 = 3x + 6', 0, '3×(−2) = −6，不是 +6。'),
          O('去括号：右边漏乘 2', '2x + 6 = 3x − 2', 0, '3×(−2) = −6，右边的 −2 也要乘 3。')
        ] },
        { stepName: '移项', ask: '2x + 6 = 3x − 6，移项后正确的是？', opts: [
          O('移项：含 x 的项归左，常数归右', '2x − 3x = −6 − 6', 1, '3x 移到左边变 −3x；+6 移到右边变 −6；合并得 −x = −12。'),
          O('移项：都没变号', '2x + 3x = −6 + 6', 0, '3x 移到左边要变 −3x，+6 移到右边要变 −6。'),
          O('移项：只有 3x 变号', '2x − 3x = −6 + 6', 0, '+6 移到右边要变成 −6，不是 +6。'),
          O('移项：只有 6 变号', '2x + 3x = −6 − 6', 0, '3x 移到左边要变成 −3x，不能还是 +3x。')
        ] },
        { stepName: '系数化为 1', ask: '合并得 −x = −12，怎样得到 x？', opts: [
          O('系数化为 1：两边同乘 −1', 'x = 12', 1, '−x 的系数是 −1：两边同乘 −1（或同除以 −1），x = 12。'),
          O('两边同除以 −12', 'x = 1', 0, '−x÷(−12) = x/12，−12÷(−12)=1，得到 x/12=1，还要再乘 12。'),
          O('两边同乘 −12', '12x = 144', 0, '两边同乘 −12 后系数变成 12，不是 1。'),
          O('两边同加 12', '−x + 12 = 0', 0, '两边同加 12 仍然相等，但没有解出 x。')
        ] }
      ],
      check: 'x = 12 代入：左边 = 2×(12+3) = 30，右边 = 3×(12−2) = 30 → 左边 = 右边 ✓'
    },
    {
      name: '行军水壶 · 去分母', eq: fr('x + 1', '2') + ' − ' + fr('x − 2', '3') + ' = 1',
      steps: [
        { stepName: '去分母', ask: '两边同乘各分母的最小公倍数 6，去分母后是？', opts: [
          O('去分母：两边同乘 6', '3(x + 1) − 2(x − 2) = 6', 1, '6÷2=3，第一项分子乘 3；6÷3=2，第二项分子乘 2；右边的 1 也要乘 6。'),
          O('去分母：右边漏乘 6', '3(x + 1) − 2(x − 2) = 1', 0, '去分母是两边同乘 6，右边的 1 也要乘 6，得 6。'),
          O('去分母：商写反了', '2(x + 1) − 3(x − 2) = 6', 0, '6÷2=3 应乘第一个分子，6÷3=2 应乘第二个分子，不能写反。'),
          O('去分母：第二项漏乘 2', '3(x + 1) − (x − 2) = 6', 0, '第二项的分母是 3，6÷3=2，整个分子 (x−2) 要乘 2，并且前面有负号要加括号。')
        ] },
        { stepName: '去括号', ask: '3(x + 1) − 2(x − 2) = 6，去括号后正确的是？', opts: [
          O('去括号：负号分配给两项', '3x + 3 − 2x + 4 = 6', 1, '3(x+1)=3x+3；−2(x−2)=−2x+4，因为 −2×(−2)=+4。'),
          O('去括号：第二项没变号', '3x + 3 − 2x − 4 = 6', 0, '−2×(−2)=+4，不是 −4。'),
          O('去括号：漏乘 2', '3x + 3 − 2x + 2 = 6', 0, '−2×(−2)=+4，不是 +2（−1×2 才得 2）。'),
          O('去括号：第二项漏乘', '3x + 3 − 2x − 2 = 6', 0, '括号内 −2 乘 −2 得 +4，−2 要乘两项。')
        ] },
        { stepName: '合并同类项', ask: '3x + 3 − 2x + 4 = 6，合并左边得？', opts: [
          O('合并同类项', 'x + 7 = 6', 1, '3x−2x = x，3+4 = 7，所以左边是 x+7。'),
          O('合并同类项', 'x + 1 = 6', 0, '常数项 3+4=7，不是 3−4= −1 或 1。'),
          O('合并同类项', '5x + 7 = 6', 0, '3x−2x = x，不是 5x（3x 与 2x 异号，应相减）。'),
          O('合并同类项', 'x − 1 = 6', 0, '3+4 = 7，常数是 +7，不是 −1。')
        ] },
        { stepName: '移项', ask: 'x + 7 = 6，移项得？', opts: [
          O('移项：把 +7 移到右边', 'x = 6 − 7 = −1', 1, '+7 跨过等号变 −7：x = 6 − 7 = −1。'),
          O('移项：不变号', 'x = 6 + 7 = 13', 0, '+7 移到右边要变成 −7，不是 +7。'),
          O('移项：顺序反了', 'x = 7 − 6 = 1', 0, '左边是 6，右边移过来的是 −7，应写成 6−7，不是 7−6。'),
          O('移项：符号写错', '−x = −1，即 x = 1', 0, '移项不改变 x 的符号，应是 x=6−7=−1。')
        ] }
      ],
      check: 'x = −1 代入：左边 = (−1+1)/2 − (−1−2)/3 = 0 − (−3)/3 = 1，右边 = 1 → 左边 = 右边 ✓'
    },
    {
      name: '夜视仪 · 多分母综合', eq: fr('2x − 1', '3') + ' − ' + fr('x + 2', '6') + ' = 1',
      steps: [
        { stepName: '去分母', ask: '两边同乘最小公倍数 6，去分母后是？', opts: [
          O('去分母：两边同乘 6（分子加括号）', '2(2x − 1) − (x + 2) = 6', 1, '6÷3=2，第一项乘 2；6÷6=1，第二项是 1×(x+2)，前面有负号写成 −(x+2)；右边 1×6=6。'),
          O('去分母：右边漏乘 6', '2(2x − 1) − (x + 2) = 1', 0, '右边的 1 也要乘 6，得 6。'),
          O('去分母：第一项漏乘 2', '(2x − 1) − (x + 2) = 6', 0, '第一项分母 3，6÷3=2，分子 (2x−1) 要乘 2。'),
          O('去分母：第二项乘错', '2(2x − 1) − 2(x + 2) = 6', 0, '第二项分母是 6，6÷6=1，应乘 1，不是 2。')
        ] },
        { stepName: '去括号', ask: '2(2x − 1) − (x + 2) = 6，去括号后正确的是？', opts: [
          O('去括号：括号前负号，各项变号', '4x − 2 − x − 2 = 6', 1, '2(2x−1)=4x−2；−(x+2)=−x−2，括号里两项都变号。'),
          O('去括号：第二项没变号', '4x − 2 − x + 2 = 6', 0, '括号前是负号，−(x+2) = −x − 2，+2 要变成 −2。'),
          O('去括号：漏乘 2', '4x − 1 − x − 2 = 6', 0, '2×(2x−1)=4x−2，2×(−1)=−2，不是 −1。'),
          O('去括号：x 项符号错', '4x − 2 + x − 2 = 6', 0, '−(x+2) 中 −x 的负号不能丢，不能写成 +x。')
        ] },
        { stepName: '合并同类项', ask: '4x − 2 − x − 2 = 6，合并左边得？', opts: [
          O('合并同类项', '3x − 4 = 6', 1, '4x−x=3x；−2−2=−4，所以左边 3x−4。'),
          O('合并同类项', '3x − 2 = 6', 0, '常数项 −2−2=−4，不是 −2。'),
          O('合并同类项', '5x − 4 = 6', 0, '4x−x=3x，不是 5x。'),
          O('合并同类项', '3x + 4 = 6', 0, '−2−2=−4，常数项是负的。')
        ] },
        { stepName: '移项', ask: '3x − 4 = 6，移项得？', opts: [
          O('移项：−4 移到右边变 +4', '3x = 6 + 4', 1, '−4 跨过等号变 +4：3x = 6 + 4 = 10。'),
          O('移项：不变号', '3x = 6 − 4', 0, '−4 移到右边要变成 +4，不是 −4。'),
          O('移项：写反了', '3x = 4 − 6', 0, '右边是 6，移过去的是 +4，应写成 6+4。'),
          O('移项：x 项符号错', '−3x = 10', 0, '3x 留在左边就好，不要把正号变成负号。')
        ] },
        { stepName: '系数化为 1', ask: '3x = 10，最后一步得？', opts: [
          O('系数化为 1：两边同除以 3', 'x = 10/3', 1, '两边同除以 3：x = 10/3。方程的解可以是分数。'),
          O('两边同乘 3', 'x = 30', 0, '左边 3x 乘 3 会变成 9x，不是 x；应同除以 3。'),
          O('两边同除以 10', 'x = 3/10', 0, '系数是 3，应该除以 3，不是除以 10。'),
          O('直接相减', 'x = 10 − 3 = 7', 0, '3x 表示 3×x，不是 3+x，不能用减法。')
        ] }
      ],
      check: 'x = 10/3 代入：左边 = (17/3)/3 − (16/3)/6 = 17/9 − 8/9 = 1，右边 = 1 → 左边 = 右边 ✓'
    },
    {
      name: '侦察无人机 · 小数系数', eq: '0.5x − 0.7 = 6.5 − 1.3x',
      steps: [
        { stepName: '去分母', ask: '小数系数不便计算，两边同乘 10，得到？', opts: [
          O('两边同乘 10（化小数为整数）', '5x − 7 = 65 − 13x', 1, '每一项都乘 10：0.5x→5x，0.7→7，6.5→65，1.3x→13x。'),
          O('两边同乘 10：漏乘 0.7', '5x − 0.7 = 65 − 1.3x', 0, '两边同乘 10，每一项都要乘：0.7 也要变成 7。'),
          O('两边同乘 10：漏乘 1.3x', '5x − 7 = 65 − 1.3x', 0, '1.3x 也要乘 10，变成 13x。'),
          O('两边同乘 100', '50x − 7 = 65 − 13x', 0, '两边同乘 100，0.7 应变成 70 而不是 7；同乘 10 就够了。')
        ] },
        { stepName: '移项', ask: '5x − 7 = 65 − 13x，移项后正确的是？', opts: [
          O('移项：−13x 移左变号，−7 移右变号', '5x + 13x = 65 + 7', 1, '−13x 移到左边变 +13x；−7 移到右边变 +7；合并得 18x = 72。'),
          O('移项：都没变号', '5x − 13x = 65 − 7', 0, '跨过等号要变号：−13x 变 +13x，−7 变 +7。'),
          O('移项：只有 13x 变号', '5x + 13x = 65 − 7', 0, '−7 移到右边要变成 +7，不是 −7。'),
          O('移项：只有 7 变号', '5x − 13x = 65 + 7', 0, '−13x 移到左边要变成 +13x，不能还是 −13x。')
        ] },
        { stepName: '系数化为 1', ask: '18x = 72，最后一步？', opts: [
          O('系数化为 1：两边同除以 18', 'x = 4', 1, '两边同除以 18：x = 72 ÷ 18 = 4。'),
          O('两边同除以 18，算错商', 'x = 40', 0, '72 ÷ 18 = 4，不是 40，小数点不能丢错。'),
          O('两边同乘 18', 'x = 1296', 0, '左边 18x 乘 18 会变成 324x，不是 x；应同除以 18。'),
          O('两边同减 18', '18x − 18 = 54', 0, '两边同减 18 仍然相等，但没有解出 x。')
        ] }
      ],
      check: 'x = 4 代入：左边 = 0.5×4 − 0.7 = 1.3，右边 = 6.5 − 1.3×4 = 1.3 → 左边 = 右边 ✓'
    },
    {
      name: '重型装备 · 多层括号', eq: '3[2x − (x − 1)] = 15',
      steps: [
        { stepName: '去括号', ask: '先去小括号：括号前是负号，−(x − 1) 变成？', opts: [
          O('去小括号：括号内各项变号', '3[2x − x + 1] = 15', 1, '−(x−1) = −x + 1：括号前是负号，括号里每一项都变号。'),
          O('去小括号：第二项没变号', '3[2x − x − 1] = 15', 0, '−(−1) = +1，不是 −1。'),
          O('去小括号：x 符号错', '3[2x + x − 1] = 15', 0, '−(x−1) 中 −x 的负号不能丢。'),
          O('去小括号：漏项', '3[2x − x + 0] = 15', 0, '−(−1)=+1，不能把常数项丢掉。')
        ] },
        { stepName: '合并同类项', ask: '3[2x − x + 1] = 15，合并中括号里的同类项得？', opts: [
          O('合并中括号内同类项', '3[x + 1] = 15', 1, '2x − x = x，括号内变成 x+1。'),
          O('合并同类项', '3[3x + 1] = 15', 0, '2x−x = x，不是 3x（2x 与 x 相减）。'),
          O('合并同类项', '3[x − 1] = 15', 0, '常数项是 +1，不是 −1。'),
          O('合并同类项', '3[x + 2] = 15', 0, '2x−x=x，常数 1 不变，不是 +2。')
        ] },
        { stepName: '去括号', ask: '3[x + 1] = 15，下一步怎样化简最简便？', opts: [
          O('两边同除以 3', 'x + 1 = 5', 1, '两边同除以 3：x+1 = 15÷3 = 5。（也可以去括号得 3x+3=15，两条路都对。）'),
          O('两边同除以 3 但右边没除', 'x + 1 = 15', 0, '两边同除以 3，右边的 15 也要除以 3 得 5。'),
          O('两边同乘 3', 'x + 1 = 45', 0, '15 已经等于 3×(x+1)，要消去乘 3 应两边同除以 3，不是同乘 3。'),
          O('直接去掉中括号', 'x + 1 = 15', 0, '去掉中括号要乘 3：3(x+1)=3x+3，不能把系数 3 丢掉。')
        ] },
        { stepName: '移项', ask: 'x + 1 = 5，移项得？', opts: [
          O('移项：+1 移到右边变 −1', 'x = 5 − 1 = 4', 1, '+1 跨过等号变 −1：x = 5−1 = 4。'),
          O('移项：不变号', 'x = 5 + 1 = 6', 0, '+1 移到右边要变成 −1。'),
          O('移项：写反了', 'x = 1 − 5 = −4', 0, '右边是 5，移过去的是 −1，应写成 5−1。'),
          O('移项：用错数字', 'x = 15 − 1 = 14', 0, '右边是 5（15÷3），不是 15。')
        ] }
      ],
      check: 'x = 4 代入：3[2×4 − (4 − 1)] = 3[8 − 3] = 15 → 左边 = 右边 ✓'
    },
    {
      name: '穿甲弹 · 分数系数', eq: fr('2', '3') + 'x = −8',
      steps: [
        { stepName: '系数化为 1', ask: '两边同乘多少，才能把 x 的系数化为 1？', opts: [
          O('系数化为 1：两边同乘 3/2', 'x = −12', 1, '(2/3)×(3/2)=1，−8×(3/2)=−12 → x = −12。'),
          O('两边同乘 2/3', '(4/9)x = −16/3', 0, '系数 2/3 乘 2/3 得 4/9，不是 1；应乘它的倒数 3/2。'),
          O('两边同除以 2', '(1/3)x = −4', 0, '除以 2 后系数变成 1/3，还不是 1；应除以 2/3（即乘 3/2）。'),
          O('两边同乘 3', '2x = −24', 0, '乘 3 后系数变成 2，还差一步除以 2 才得到 x=−12。')
        ] }
      ],
      check: 'x = −12 代入：(2/3)×(−12) = −8 → 左边 = 右边 ✓'
    }
  ];
  var TOTAL_STEPS = 0;
  EQS.forEach(function (e) { TOTAL_STEPS += e.steps.length; });
  var STEP_LABELS = ['去分母', '去括号', '移项', '合并同类项', '系数化为 1'];

  (function () {
    FWSpecops.register({
      id: 'armory', no: '06', name: '军械分解', nameHtml: '军械<em>分解</em>', kp: '5.2 解一元一次方程 · 五步法',
      desc: '九件装备，每一件都是一道一元一次方程。从「合并同类项 / 移项 / 去括号 / 去分母 / 系数化为 1」中选出正确的下一步，把方程一层层拆到 <b>x = ?</b>，最后代入原方程试射校靶。',
      tags: ['五步法', '去分母', '去括号', '检验'], color: '#f6d596', bg: './assets-ch5/specops-vault.jpg', shield: 5,
      tip: '解方程五步：去分母 → 去括号 → 移项 → 合并同类项 → 系数化为 1。顺序可以灵活，但每一步都要「两边同时做」。',
      brief: {
        facts: [
          ['9 道方程 · 28 步', '每一步都要选出既正确、又能推进到 x 的操作'],
          ['五步分解台', '去分母 / 去括号 / 移项 / 合并同类项 / 系数化为 1'],
          ['试射校靶', '求出 x 后必须代回原方程检验：左边 = 右边'],
          ['护盾 5 格', '选错扣 1 格并显示错因，可重新选']
        ]
      },
      make: function (api) {
        var ei = 0, si = 0, stepsDone = 0, log = [], locked = false, dimmed = {}, order = [], phase = 'step', seen = 0;
        var totalSteps = TOTAL_STEPS;
        function weaponSvg() {
          return '<svg viewBox="0 0 300 120" preserveAspectRatio="xMidYMid meet">' +
            '<rect x="30" y="52" width="150" height="13" rx="2" fill="rgba(246,213,150,.18)" stroke="rgba(246,213,150,.75)" stroke-width="1.6"/>' +
            '<rect x="180" y="55" width="72" height="7" rx="2" fill="rgba(246,213,150,.12)" stroke="rgba(246,213,150,.6)" stroke-width="1.4"/>' +
            '<rect x="252" y="53" width="10" height="11" fill="rgba(246,213,150,.35)" stroke="rgba(246,213,150,.7)"/>' +
            '<path d="M82 65 L70 104 L92 104 L104 65 Z" fill="rgba(246,213,150,.13)" stroke="rgba(246,213,150,.65)" stroke-width="1.5"/>' +
            '<path d="M126 65 L116 92 L130 92 L140 65 Z" fill="rgba(246,213,150,.1)" stroke="rgba(246,213,150,.5)" stroke-width="1.4"/>' +
            '<circle cx="186" cy="58" r="4" fill="rgba(111,214,255,.8)"/>' +
            '<rect x="42" y="47" width="30" height="5" fill="rgba(246,213,150,.5)"/>' +
            '<circle cx="214" cy="44" r="6" fill="none" stroke="rgba(246,213,150,.5)" stroke-width="1.4"/>' +
            '<line x1="214" y1="50" x2="214" y2="56" stroke="rgba(246,213,150,.5)" stroke-width="1.4"/>' +
            '<text x="150" y="118" text-anchor="middle" fill="rgba(246,213,150,.42)" font-size="8" letter-spacing="3">FIELD STRIP · EQUATION BENCH</text>' +
          '</svg>';
        }
        function usedStations() {
          var used = {};
          log.forEach(function (g) {
            var name = g.label;
            if (name.indexOf('去分母') >= 0 || name.indexOf('同乘 10') >= 0) used[0] = true;
            else if (name.indexOf('去括号') >= 0) used[1] = true;
            else if (name.indexOf('移项') >= 0) used[2] = true;
            else if (name.indexOf('合并') >= 0) used[3] = true;
            else if (name.indexOf('系数化为 1') >= 0) used[4] = true;
          });
          return used;
        }
        function sceneHtml() {
          var it = EQS[order[ei]];
          var used = usedStations();
          var rows = '<div class="arm-logrow"><i>原式</i><span>' + it.eq + '</span></div>';
          log.forEach(function (g) {
            rows += '<div class="arm-logrow done"><i>' + g.short + '</i><span>' + g.line + '</span></div>';
          });
          if (!locked) {
            var curFrom = si === 0 ? it.eq : log[log.length - 1].line;
            rows += '<div class="arm-logrow now"><i>当前</i><span>' + curFrom + '</span></div>';
          }
          var stations = STEP_LABELS.map(function (s, i) {
            return '<div class="' + (used[i] ? 'on' : '') + '"><small>' + pad2(i + 1) + '</small>' + s + '</div>';
          }).join('');
          return '<div class="arm-scene">' +
            '<div class="arm-head"><span>军械分解台 · ' + it.name + '</span><span>5.2 解一元一次方程</span></div>' +
            '<div class="arm-body">' +
              '<div class="arm-bench">' + weaponSvg() + '<div class="pname">第 ' + (ei + 1) + ' / ' + EQS.length + ' 件 · ' + it.name + '</div></div>' +
              '<div class="arm-log">' + rows + '</div>' +
            '</div>' +
            '<div class="arm-steps">' + stations + '</div>' +
          '</div>';
        }
        function pad2(n) { return n < 10 ? '0' + n : '' + n; }
        function render() {
          var it = EQS[order[ei]];
          var stp = it.steps[si];
          var curFrom = si === 0 ? it.eq : log[log.length - 1].line;
          locked = false; dimmed = {}; phase = 'step'; api.clearFeedback();
          api.progress(stepsDone, totalSteps);
          api.scene(sceneHtml());
          api.panel(
            '<div class="sp-step-k">第 ' + (ei + 1) + ' / ' + EQS.length + ' 件 · ' + stp.stepName + ' · 第 ' + (si + 1) + ' / ' + it.steps.length + ' 步</div>' +
            '<div class="arm-eqbig">' + curFrom + '</div>' +
            '<div class="sp-q">' + stp.ask + '</div>' +
            '<div class="sp-sub">选出「运算名称 + 运算结果」都正确的一项。运算名称要能说清依据的是哪一步。</div>' +
            '<div class="arm-opts">' + api.choices(stp.opts.map(function (o) { return { t: o.l, sub: '' }; })) + '</div>'
          );
          Array.prototype.forEach.call(document.querySelectorAll('#spPanelIn .sp-opt'), function (b, i) {
            var o = stp.opts[i];
            b.querySelector('.tx').innerHTML = '<b>' + o.l + '</b><em>→ ' + o.r + '</em>';
            b.onclick = function () { pick(i); };
          });
        }
        function pick(i) {
          if (locked) return;
          var it = EQS[order[ei]], stp = it.steps[si], o = stp.opts[i];
          if (o.ok) {
            locked = true;
            var gain = api.hit(90);
            api.sfx('ok');
            api.markOpt(i, 'ok'); api.disableOpts();
            log.push({ label: o.l, short: stp.stepName.slice(0, 4), line: o.r });
            stepsDone++;
            var isLast = si + 1 >= it.steps.length;
            if (isLast) si = it.steps.length;
            api.scene(sceneHtml());
            api.feedback('<span class="tt">✓ ' + stp.stepName + '　+' + gain + '</span>' + o.why +
              '<div style="margin-top:8px"><button class="sp-cta" id="armNext" type="button">' + (isLast ? '试射校靶 →' : '下一步 →') + '</button></div>', 'ok');
            document.getElementById('armNext').onclick = function () {
              api.sfx('tap');
              if (isLast) { renderCheck(); } else { si++; render(); }
            };
          } else {
            api.miss(); api.sfx('bad');
            api.markOpt(i, 'bad');
            var b = document.querySelector('#spPanelIn .sp-opt[data-i="' + i + '"]');
            if (b) { b.classList.add('dim'); b.disabled = true; }
            api.feedback('<span class="tt">✕ 这一步不对</span>' + o.why, 'bad');
          }
        }
        function renderCheck() {
          var it = EQS[order[ei]];
          phase = 'check';
          api.progress(stepsDone, totalSteps);
          api.scene(sceneHtml());
          api.panel(
            '<div class="sp-step-k">试射校靶 · 第 ' + (ei + 1) + ' / ' + EQS.length + ' 件</div>' +
            '<div class="arm-eqbig">' + it.eq + '</div>' +
            '<div class="arm-check"><span class="hit">命中靶心 · 解正确</span><div class="sub">' + it.check + '</div></div>' +
            '<div class="sp-sub" style="margin-top:10px">检验不是可做可不做的一步：把 x 的值代回<b>原方程</b>，左边 = 右边，才能确认没有算错。</div>' +
            '<button class="sp-cta" id="armCheckNext" type="button">' + (ei + 1 >= EQS.length ? '全部装备分解完成 · 查看总评 →' : '校准通过 · 下一件装备 →') + '</button>'
          );
          api.sfx('ok');
          document.getElementById('armCheckNext').onclick = function () {
            api.sfx('tap');
            if (ei + 1 >= EQS.length) { done(); return; }
            ei++; si = 0; log = []; render();
          };
        }
        function done() {
          var st = FWSpecops._state();
          api.finish({
            win: true, title: '军械分解全部完成',
            sub: '9 道方程、' + totalSteps + ' 步变形、9 次代入检验全部通过。解方程不是背步骤，而是每一步都知道「为什么可以这样做」。',
            stats: [
              { b: Math.round(st.hit / Math.max(1, st.hit + st.miss) * 100) + '%', l: '步骤正确率' },
              { b: '×' + st.maxCombo, l: '最高连击' },
              { b: String(st.score), l: '总分' },
              { b: totalSteps + ' 步', l: '完成步数' }
            ]
          });
        }
        function start() {
          ei = 0; si = 0; stepsDone = 0; log = [];
          order = api.shuffle(EQS.map(function (_, i) { return i; }));
          render();
        }
        function hint() {
          if (locked || phase !== 'step') return false;
          var it = EQS[order[ei]], stp = it.steps[si];
          var ansIdx = -1;
          for (var i = 0; i < stp.opts.length; i++) if (stp.opts[i].ok) ansIdx = i;
          for (var k = 1; k < stp.opts.length; k++) {
            var j = (ansIdx + k) % stp.opts.length;
            if (!dimmed[j]) {
              dimmed[j] = true;
              var b = document.querySelector('#spPanelIn .sp-opt[data-i="' + j + '"]');
              if (b) { b.classList.add('dim'); b.disabled = true; }
              api.toast('排除一个错误选项。这一步属于「' + stp.stepName + '」。');
              return true;
            }
          }
          return false;
        }
        function key(e) {
          if (e.key === 'Enter' && locked) {
            var n = document.getElementById('armNext') || document.getElementById('armCheckNext');
            if (n) n.click();
          }
        }
        return {
          start: start, stop: function () {}, hint: hint, key: key,
          state: function () { return { ei: ei + 1, si: si + 1, stepsDone: stepsDone, totalSteps: totalSteps, locked: locked, phase: phase, eq: EQS[order[ei]] ? EQS[order[ei]].eq : null }; },
          ans: function () {
            if (phase !== 'step') return -1;
            var it = EQS[order[ei]], stp = it.steps[si]; if (!stp) return -1;
            for (var i = 0; i < stp.opts.length; i++) if (stp.opts[i].ok) return i;
            return -1;
          }
        };
      }
    });
  })();

  /* ============================================================
     科目 07 · 夜战排障
     ============================================================ */
  var NIGHT = [
    /* --- 故障排查 --- */
    { type: 'debug', tag: '军械故障排查', title: '2(x − 1) = 3x + 4', q: '下面是一位新兵解方程的过程，其中有一处错误。错在第几步？',
      lines: ['① 去括号：2x − 2 = 3x + 4', '② 移项：2x − 3x = 4 + 2', '③ 合并同类项：−x = 6', '④ 系数化为 1：x = 6'], ans: 3,
      why: '第 ④ 步：−x=6 两边同除以 −1，6÷(−1) = −6，所以 x=−6，不是 6。', fix: '④ 应为：x = −6' },
    { type: 'debug', tag: '军械故障排查', title: '(x + 1)/2 − 1 = (x − 1)/3', q: '下面解方程的过程中有一处错误。错在第几步？',
      lines: ['① 去分母（乘 6）：3(x + 1) − 6 = 2(x − 1)', '② 去括号：3x + 3 − 6 = 2x − 2', '③ 合并：3x − 3 = 2x − 2', '④ 移项、合并：x = −5'], ans: 3,
      why: '第 ④ 步：3x−2x = −2+3，−3 移到右边要变 +3，所以 x=1，不是 −5。', fix: '④ 应为：x = −2 + 3 = 1' },
    { type: 'debug', tag: '军械故障排查', title: '5 − 2(x − 1) = 3', q: '下面解方程的过程中有一处错误。错在第几步？',
      lines: ['① 去括号：5 − 2x − 2 = 3', '② 合并：3 − 2x = 3', '③ 移项：−2x = 3 − 3', '④ 系数化为 1：x = 0'], ans: 0,
      why: '第 ① 步：−2×(−1)=+2，去括号应为 5−2x+2=3。正确解：7−2x=3 → −2x=−4 → x=2。', fix: '① 应为：5 − 2x + 2 = 3' },
    { type: 'debug', tag: '军械故障排查', title: '(2x − 1)/3 − (x + 2)/6 = 1', q: '下面解方程的过程中有一处错误。错在第几步？',
      lines: ['① 去分母（乘 6）：2(2x − 1) − (x + 2) = 6', '② 去括号：4x − 2 − x + 2 = 6', '③ 合并：3x = 6', '④ 系数化为 1：x = 2'], ans: 1,
      why: '第 ② 步：括号前是负号，−(x+2) = −x−2，两项都要变号。正确过程：4x−2−x−2=6 → 3x−4=6 → x=10/3。', fix: '② 应为：4x − 2 − x − 2 = 6' },
    /* --- 公式变形 --- */
    { type: 'formula', tag: '公式变形', title: '梯形面积公式', q: '梯形面积公式 S = (a + b)h ÷ 2。已知 S = 30，h = 5，a = 4，求下底 b。',
      expr: 'S = (a + b)h ÷ 2　→　b = ?', opts: ['b = 8', 'b = 10', 'b = 6', 'b = 4'], ans: 0,
      why: '由 30 = (4+b)×5÷2，两边同乘 2：60 = (4+b)×5；两边同除以 5：12 = 4+b；b = 8。' },
    { type: 'formula', tag: '公式变形', title: '路程公式', q: '路程 s = vt。我军车队 3 小时行驶 210 km，求平均速度 v。',
      expr: 's = vt　→　v = s ÷ t', opts: ['v = 70 km/h', 'v = 630 km/h', 'v = 213 km/h', 'v = 73.5 km/h'], ans: 0,
      why: '由 s=vt 得 v=s÷t=210÷3=70 km/h。' },
    { type: 'formula', tag: '公式变形', title: '三角形面积公式', q: '三角形面积 S = ah ÷ 2。已知 S = 36，底 a = 9，求高 h。',
      expr: 'S = ah ÷ 2　→　h = 2S ÷ a', opts: ['h = 4', 'h = 8', 'h = 16', 'h = 2'], ans: 1,
      why: '36 = 9h÷2 → 两边同乘 2 得 72 = 9h → h = 8。也可以直接用变形公式 h = 2S÷a = 72÷9 = 8。' },
    { type: 'formula', tag: '公式变形', title: '长方形周长公式', q: '长方形周长 C = 2(a + b)。已知 C = 36，宽 b = 11，求长 a。',
      expr: 'C = 2(a + b)　→　a = C ÷ 2 − b', opts: ['a = 7', 'a = 14', 'a = 25', 'a = 18'], ans: 0,
      why: '36 = 2(a+11) → 两边同除以 2 得 18 = a+11 → a = 7。' },
    /* --- 两式相等（同频） --- */
    { type: 'equal', tag: '两式相等 · 同频', title: '双路信号同频', q: '当 x 为何值时，代数式 3x + 1 与 x + 9 的值相等？',
      expr: '3x + 1　＝　x + 9', opts: ['x = 4', 'x = 2', 'x = 5', 'x = 8'], ans: 0,
      why: '「值相等」就是列方程 3x+1 = x+9：移项得 2x=8，x=4。此时两路信号都等于 13。' },
    { type: 'equal', tag: '两式相等 · 同频', title: '双路信号同频', q: '当 x 为何值时，2(x − 1) 与 x + 4 的值相等？',
      expr: '2(x − 1)　＝　x + 4', opts: ['x = 6', 'x = 2', 'x = −6', 'x = 3'], ans: 0,
      why: '2(x−1)=x+4 → 2x−2=x+4 → 2x−x=4+2 → x=6。此时两式都等于 10。' },
    { type: 'equal', tag: '两式相等 · 同频', title: '双路信号同频', q: '两路信号 (x + 2)/3 与 (2x − 1)/2 的值相等时，x 是？',
      expr: fr('x + 2', '3') + '　＝　' + fr('2x − 1', '2'), opts: ['x = 7/4', 'x = 4/7', 'x = −1/4', 'x = 1'], ans: 0,
      why: '两边同乘 6：2(x+2) = 3(2x−1) → 2x+4 = 6x−3 → 4x = 7 → x = 7/4。' },
    { type: 'equal', tag: '两式相等 · 同频', title: '双路信号同频', q: '两路信号 5x − 3 与 2x + 12 同频（值相等）时，x 是？',
      expr: '5x − 3　＝　2x + 12', opts: ['x = 5', 'x = 3', 'x = 15', 'x = −5'], ans: 0,
      why: '5x−3 = 2x+12 → 5x−2x = 12+3 → 3x=15 → x=5。此时两路信号都等于 22。' }
  ];
  (function () {
    FWSpecops.register({
      id: 'nightops', no: '07', name: '夜战排障', nameHtml: '夜战<em>排障</em>', kp: '5.2 查错步 · 公式变形 · 两式相等',
      desc: '夜间三组任务：<b>军械故障排查</b>（找出错在第几步）、<b>公式变形</b>（由公式反求未知量）、<b>两式相等</b>（让两路信号同频）。12 个目标，夜视电量 5 格。',
      tags: ['查错步', '公式变形', '两式相等'], color: '#9dff7a', bg: './assets-ch5/specops-night.jpg', shield: 5,
      tip: '查错题：一步一步核对「去括号有没有变号、移项有没有变号、去分母是不是每一项都乘了、系数化 1 有没有算错」。',
      brief: {
        facts: [
          ['12 个目标准', '4 道故障排查 + 4 道公式变形 + 4 道两式相等'],
          ['故障排查', '在 4 行解题过程中点出错误的那一步'],
          ['公式变形', '由 S=(a+b)h÷2、s=vt、S=ah÷2、C=2(a+b) 反求未知量'],
          ['两式相等', '「值相等」就是列方程，解出 x 让两路信号同频']
        ]
      },
      make: function (api) {
        var idx = 0, locked = false, dimmed = {}, order = [], items = [], solved = 0, phase = 'q';
        function shuffChoices(it) {
          var base = it.type === 'debug' ? it.lines : it.opts;
          var ch = base.map(function (t, i) { return { t: t, ok: i === it.ans }; });
          return it.type === 'debug' ? ch : api.shuffle(ch);
        }
        function renderScene(it) {
          var status = '';
          api.scene(
            '<div class="ng-scene">' +
              '<div class="ng-head"><span>夜视作战系统 · NVG-07</span><span>5.2 解一元一次方程 · 夜间排障</span></div>' +
              '<div class="ng-body">' +
                '<div class="ng-radar">' +
                  '<svg viewBox="0 0 200 200">' +
                    '<circle cx="100" cy="100" r="88" fill="rgba(10,34,22,.5)" stroke="rgba(157,255,122,.35)" stroke-width="1.5"/>' +
                    '<circle cx="100" cy="100" r="60" fill="none" stroke="rgba(157,255,122,.2)" stroke-width="1" stroke-dasharray="3 5"/>' +
                    '<circle cx="100" cy="100" r="32" fill="none" stroke="rgba(157,255,122,.18)" stroke-width="1"/>' +
                    '<line x1="100" y1="12" x2="100" y2="188" stroke="rgba(157,255,122,.14)" stroke-width="1"/>' +
                    '<line x1="12" y1="100" x2="188" y2="100" stroke="rgba(157,255,122,.14)" stroke-width="1"/>' +
                    '<g class="ng-sweep"><line x1="100" y1="100" x2="100" y2="12" stroke="rgba(157,255,122,.8)" stroke-width="2"/><path d="M100 100 L100 12 A88 88 0 0 1 162 38 Z" fill="rgba(157,255,122,.12)"/></g>' +
                    '<circle cx="142" cy="72" r="4" fill="#9dff7a"/><circle cx="66" cy="132" r="3" fill="#f6d596"/><circle cx="120" cy="146" r="3" fill="#9dff7a"/>' +
                  '</svg>' +
                '</div>' +
                '<div class="ng-info">' +
                  '<div class="ng-badge">' + it.tag + '</div>' +
                  '<h3>' + it.title + '</h3>' +
                  '<p>' + (it.type === 'debug' ? '逐行核对解题过程，找出唯一出错的那一步，并说出它错在哪里。' : (it.type === 'formula' ? '把公式看成方程，用等式的性质反求出未知量。' : '两个代数式的值相等 → 列方程 → 解出 x。')) + '</p>' +
                  '<div class="ng-status" id="ngStatus"></div>' +
                '</div>' +
              '</div>' +
              '<svg class="ng-wave" viewBox="0 0 600 26" preserveAspectRatio="none"><path d="M0 13 L60 13 L70 4 L80 22 L90 13 L180 13 L190 6 L200 20 L210 13 L320 13 L330 4 L340 22 L350 13 L440 13 L450 6 L460 20 L470 13 L600 13"/></svg>' +
            '</div>'
          );
        }
        function render() {
          var it = items[order[idx]];
          locked = false; dimmed = {}; phase = 'q'; api.clearFeedback();
          api.progress(idx + 1, NIGHT.length);
          renderScene(it);
          if (it.type === 'debug') {
            api.panel(
              '<div class="sp-step-k">' + it.tag + ' · 目标 ' + (idx + 1) + ' / ' + NIGHT.length + '</div>' +
              '<div class="sp-q">解方程：' + it.title + '</div>' +
              '<div class="sp-sub">下面有四行解题过程，只有一行错了。点出错误的那一步：</div>' +
              '<div class="ng-lines">' + it.choices.map(function (c, i) {
                return '<button class="sp-opt ng-line" type="button" data-i="' + i + '"><span class="k">' + (i + 1) + '</span><span class="tx">' + c.t + '</span><span class="mark"></span></button>';
              }).join('') + '</div>'
            );
          } else {
            api.panel(
              '<div class="sp-step-k">' + it.tag + ' · 目标 ' + (idx + 1) + ' / ' + NIGHT.length + '</div>' +
              '<div class="ng-expr">' + it.expr + '</div>' +
              '<div class="sp-q">' + it.q + '</div>' +
              '<div class="sp-sub">' + (it.type === 'formula' ? '把已知量代进去，先想清楚要求的是哪个字母、怎样用等式的性质把它单独留在一边。' : '「值相等」= 用等号把两个式子连起来，再解这个一元一次方程。') + '</div>' +
              api.choices(it.choices.map(function (c) { return '<span class="eq">' + c.t + '</span>'; }))
            );
          }
          Array.prototype.forEach.call(document.querySelectorAll('#spPanelIn .sp-opt'), function (b) {
            b.onclick = function () { pick(Number(b.getAttribute('data-i'))); };
          });
        }
        function pick(i) {
          if (locked) return;
          var it = items[order[idx]], c = it.choices[i];
          if (c.ok) {
            locked = true; solved++;
            var gain = api.hit(110);
            api.sfx('ok');
            api.markOpt(i, 'ok'); api.disableOpts();
            var s = document.getElementById('ngStatus'); if (s) { s.className = 'ng-status ok'; s.textContent = it.type === 'debug' ? '故障已定位 · 线路恢复' : (it.type === 'formula' ? '公式变形完成 · 参数已解出' : '两路信号同频 · 锁定成功'); }
            if (it.type === 'debug') {
              var badB = document.querySelector('#spPanelIn .sp-opt[data-i="' + i + '"]');
              if (badB) badB.classList.remove('ng-line');
            }
            api.feedback('<span class="tt">✓ 目标清除　+' + gain + '</span>' + it.why +
              (it.fix ? '<div class="ng-fix">正确写法 → ' + it.fix + '</div>' : '') +
              '<div style="margin-top:8px"><button class="sp-cta" id="ngNext" type="button">' + (idx + 1 >= NIGHT.length ? '查看夜战总评 →' : '下一个目标 →') + '</button></div>', 'ok');
            document.getElementById('ngNext').onclick = function () { api.sfx('tap'); next(); };
          } else {
            api.miss(); api.sfx('bad');
            api.markOpt(i, 'bad');
            var b = document.querySelector('#spPanelIn .sp-opt[data-i="' + i + '"]');
            if (b) { b.classList.add('dim'); b.disabled = true; }
            var s2 = document.getElementById('ngStatus'); if (s2) { s2.className = 'ng-status bad'; s2.textContent = it.type === 'debug' ? '这一步没有错 · 重新逐行核对' : '结果不对 · 再检查移项、去括号或公式变形'; }
            api.feedback('<span class="tt">✕ 还没锁定</span>' + (it.type === 'debug' ? '这一步本身是正确的，再逐行核对：有没有变号、有没有乘漏、合并有没有算错。' : '这个结果不对。把选项代回原式检验，或者重新按等式性质一步步变形。'), 'bad');
          }
        }
        function next() { if (idx + 1 >= NIGHT.length) { done(); return; } idx++; render(); }
        function done() {
          var st = FWSpecops._state();
          api.finish({
            win: true, title: '夜战排障全部完成',
            sub: '故障排查、公式变形、两式相等三类目标全部清除。会找错，比只会做对更重要。',
            stats: [
              { b: Math.round(st.hit / Math.max(1, st.hit + st.miss) * 100) + '%', l: '排障正确率' },
              { b: '×' + st.maxCombo, l: '最高连击' },
              { b: String(st.score), l: '总分' },
              { b: '12 个', l: '清除目标' }
            ]
          });
        }
        function start() {
          idx = 0; solved = 0;
          items = NIGHT.map(function (it) {
            var cp = {};
            for (var k in it) if (Object.prototype.hasOwnProperty.call(it, k)) cp[k] = it[k];
            cp.choices = shuffChoices(it);
            return cp;
          });
          order = api.shuffle(items.map(function (_, i) { return i; }));
          render();
        }
        function hint() {
          if (locked) return false;
          var it = items[order[idx]];
          var ansIdx = -1;
          for (var q = 0; q < it.choices.length; q++) if (it.choices[q].ok) ansIdx = q;
          if (ansIdx < 0) return false;
          for (var k = 1; k < it.choices.length; k++) {
            var j = (ansIdx + k) % it.choices.length;
            if (!dimmed[j]) {
              dimmed[j] = true;
              var b = document.querySelector('#spPanelIn .sp-opt[data-i="' + j + '"]');
              if (b) { b.classList.add('dim'); b.disabled = true; }
              api.toast(it.type === 'debug' ? '排除：这一行没有错。' : '排除一个错误选项。');
              return true;
            }
          }
          return false;
        }
        function key(e) { if (e.key === 'Enter' && locked) { var n = document.getElementById('ngNext'); if (n) n.click(); } }
        return {
          start: start, stop: function () {}, hint: hint, key: key,
          state: function () { return { idx: idx + 1, locked: locked, type: items[order[idx]] ? items[order[idx]].type : null }; },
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