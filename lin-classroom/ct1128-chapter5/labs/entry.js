/* 第五章首页 / 课堂页：挂上暖色「实验室」入口（不改动原有课程与进度逻辑） */
(function(){
'use strict';
var tag=document.currentScript;
var base=new URL('./', tag.src).href;           // .../ct1128-chapter5/labs/
var home=document.getElementById('home'), lesson=document.getElementById('lesson'), heading=document.getElementById('name');
if(!home||!lesson||!heading) return;

var style=document.createElement('style');
style.textContent=
'#home .lab-link{box-sizing:border-box;display:flex;align-items:center;gap:12px;padding:8px 13px;background:linear-gradient(112deg,#2d4a7a,#3a6ea5);color:white;border:1px solid #5d8ec2;border-radius:14px;text-decoration:none;text-align:left;line-height:1.46;box-shadow:0 4px 12px #1c355022}'+
'#home .lab-link .ico{flex:none;width:56px;height:46px;border-radius:9px;background:#fff8e6;display:flex;align-items:center;justify-content:center;overflow:hidden}'+
'#home .lab-link .ico svg{width:54px;height:44px}'+
'#home .lab-link .txt{flex:1;min-width:0}'+
'#home .lab-link small{display:block;color:#ffe3a1;font-size:12px;letter-spacing:.03em}'+
'#home .lab-link b{display:block;font-size:15px;color:#fffdf6;font-weight:700}'+
'#home .lab-link i{font-style:normal;font-size:24px;color:#ffdb90}'+
'#lesson #name .lab-open{display:inline-flex;vertical-align:middle;align-items:center;background:#ffdea0;color:#563509;padding:4px 10px;margin:2px 0 2px 8px;min-height:31px;border:1px solid #f4c97a;border-radius:10px;font-size:13px;font-weight:720;line-height:1.25;white-space:nowrap;text-decoration:none}';
document.head.appendChild(style);

/* 暖色小天平图标 */
var icon='<svg viewBox="0 0 56 44" fill="none" aria-hidden="true">'+
'<rect x="27" y="8" width="4" height="28" rx="2" fill="#c98d4f"/>'+
'<rect x="15" y="35" width="28" height="5" rx="2.5" fill="#c98d4f"/>'+
'<rect x="9" y="9" width="40" height="5" rx="2.5" fill="#e0b072" stroke="#7a5226" stroke-width="1.4"/>'+
'<circle cx="29" cy="11.5" r="4" fill="#ffd273" stroke="#b7822c" stroke-width="1.4"/>'+
'<path d="M6 21 Q14 28 22 21" stroke="#7a5226" stroke-width="1.8" fill="#f3d7a8"/>'+
'<path d="M36 21 Q44 28 52 21" stroke="#7a5226" stroke-width="1.8" fill="#f3d7a8"/>'+
'<path d="M9 12 L5 21 M9 12 L13 21 M47 12 L43 21 M47 12 L51 21" stroke="#7a5226" stroke-width="1.5"/>'+
'<rect x="11" y="24" width="10" height="9" rx="2.4" fill="#7fe9cd" stroke="#2b8a74" stroke-width="1.4"/>'+
'<circle cx="44" cy="27" r="4.4" fill="#ffd273" stroke="#b7822c" stroke-width="1.4"/></svg>';

function addHome(){
  if(home.hidden||home.querySelector('.lab-link')) return;
  var anchor=home.querySelector('.life-link')||home.querySelector('.map-heading');
  if(!anchor) return;
  var a=document.createElement('a');
  a.className='lab-link'; a.href=base;
  a.innerHTML='<span class="ico">'+icon+'</span><span class="txt"><small>第五章 · 实验室</small><b>解方程 · 应用题：拖一拖、试一试</b></span><i>›</i>';
  anchor.after(a);
}

/* 第 4 课（等式性质）、第 6 课（移项）、第 7 课（去括号）、第 8 课（去分母）直达解方程实验室；
   5.3 五道应用题（idx 10–14）直达应用题实验室 */
var PAGES={3:'solve.html?m=0',5:'solve.html?m=3',6:'solve.html?m=6',7:'solve.html?m=9',
  10:'word.html?m=0',11:'word.html?m=1',12:'word.html?m=2',13:'word.html?m=3',14:'word.html?m=4'};
function placeOpen(){
  if(lesson.hidden||typeof idx==='undefined') return;
  var file=PAGES[idx]; if(!file) return;
  if(heading.querySelector('.lab-open')) return;
  var a=document.createElement('a');
  a.className='lab-open'; a.href=base+file; a.textContent=(idx>=10?'打开应用题实验室 ↗':'打开解方程实验室 ↗');
  a.setAttribute('aria-label','打开这一课的动手实验室');
  a.onclick=function(){ if(typeof stopVoice==='function'){ try{stopVoice()}catch(e){} } };
  heading.appendChild(a);
}

new MutationObserver(addHome).observe(home,{childList:true});
new MutationObserver(addHome).observe(home,{attributes:true,attributeFilter:['hidden']});
new MutationObserver(placeOpen).observe(heading,{childList:true});
new MutationObserver(placeOpen).observe(lesson,{attributes:true,attributeFilter:['hidden']});
addHome(); placeOpen();
})();
