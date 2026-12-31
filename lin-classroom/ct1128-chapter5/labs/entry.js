/* 第五章首页 / 课堂页：挂上「方程实验室」入口（不改动原有课程与进度逻辑） */
(function(){
'use strict';
var tag=document.currentScript;
var base=new URL('./', tag.src).href;           // .../ct1128-chapter5/labs/
var home=document.getElementById('home'), lesson=document.getElementById('lesson'), heading=document.getElementById('name');
if(!home||!lesson||!heading) return;

var style=document.createElement('style');
style.textContent=
'#home .lab-link{box-sizing:border-box;display:flex;align-items:center;gap:12px;padding:9px 13px;background:linear-gradient(112deg,#1b2f66,#25488f 52%,#2c7f9e);color:#fff;border:1px solid #4d7cc4;border-radius:14px;text-decoration:none;text-align:left;line-height:1.46;box-shadow:0 6px 16px #0a1c3a55}'+
'#home .lab-link .ico{flex:none;width:52px;height:42px;border-radius:9px;background:#0d2148;border:1px solid #5f8fd6;display:flex;align-items:center;justify-content:center}'+
'#home .lab-link .ico svg{width:40px;height:34px}'+
'#home .lab-link .txt{flex:1;min-width:0}'+
'#home .lab-link small{display:block;color:#ffe08f;font-size:12px;letter-spacing:.03em}'+
'#home .lab-link b{display:block;font-size:15px;color:#fffdf6;font-weight:700}'+
'#home .lab-link i{font-style:normal;font-size:24px;color:#ffdb90}'+
'#lesson #name .lab-open{display:inline-flex;vertical-align:middle;align-items:center;background:#dbe8ff;color:#1b3a77;padding:4px 10px;margin:2px 0 2px 8px;min-height:31px;border:1px solid #a9c2ee;border-radius:10px;font-size:13px;font-weight:720;line-height:1.25;white-space:nowrap;text-decoration:none}';
document.head.appendChild(style);

var icon='<svg viewBox="0 0 40 34" fill="none" aria-hidden="true">'+
'<path d="M20 5v22M9 27h22" stroke="#7fc3dd" stroke-width="2.6" stroke-linecap="round"/>'+
'<path d="M6 10h28" stroke="#c9ecff" stroke-width="2.6" stroke-linecap="round"/>'+
'<circle cx="20" cy="10" r="3.4" fill="#e0a63c"/>'+
'<rect x="5" y="15" width="10" height="9" rx="2.6" fill="#2a78c0" stroke="#6fd6ff"/>'+
'<circle cx="31" cy="19.5" r="4.4" fill="#e0a63c" stroke="#ffe2a0"/></svg>';

function addHome(){
  if(home.hidden||home.querySelector('.lab-link')) return;
  var anchor=home.querySelector('.life-link')||home.querySelector('.map-heading');
  if(!anchor) return;
  var a=document.createElement('a');
  a.className='lab-link'; a.href=base;
  a.innerHTML='<span class="ico">'+icon+'</span><span class="txt"><small>方程实验室　·　5 个动手实验</small><b>拖一拖、分一分：天平 · 移项 · 去括号 · 去分母 · 应用题</b></span><i>›</i>';
  anchor.after(a);
}

/* 第 4 课（等式性质）、第 6 课（移项）、第 7 课（去括号）、第 8 课（去分母）挂直达按钮；
   5.3 五道应用题（第 11–15 课，idx 10–14）直达「生活里的数学」风格的应用题实验室 */
var PAGES={3:'balance.html',5:'move.html',6:'bracket.html',7:'denom.html',
  10:'word.html?m=0',11:'word.html?m=1',12:'word.html?m=2',13:'word.html?m=3',14:'word.html?m=4'};
function placeOpen(){
  if(lesson.hidden||typeof idx==='undefined') return;
  var file=PAGES[idx]; if(!file) return;
  if(heading.querySelector('.lab-open')) return;
  var a=document.createElement('a');
  a.className='lab-open'; a.href=base+file; a.textContent=(idx>=10?'打开应用题实验室 ↗':'打开动手实验室 ↗');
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
