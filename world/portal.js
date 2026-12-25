'use strict';
const el=id=>document.getElementById(id);
const sheet=el('sheet'), content=el('content');
const chapter='./lin-classroom/', sixth=chapter+'ct1212-chapter6/';
const fifth=chapter+'ct1128-chapter5/';
const sets={
 school:['林老师的教室',[
  ['正在学','第五章 · 一元一次方程',fifth,'进入林老师的方程世界'],
  ...['有理数','有理数的运算','代数式','整式的加减'].map((t,i)=>['0'+(i+1),t,chapter+'ct1128-chapter'+(i+1)+'/']),
  ['06','几何图形初步',sixth,'预习'], 
  ['难题','压轴题精选',chapter+'ct1128-capstone-hub/']
 ],'#fff0d3','#a5450b'],
 lab:['数学造物工坊',[
  ['第五章','方程天平',()=>challenge(daySeed),'调一调 x，让天平两边一样重'],
  ['第五章','隧道追光','./learning-engine-fengwei/?action=32#train','车头出洞了，为什么还没有通过？'],
  ['第五章','实验记录站','./learning-engine-fengwei/?action=36#train','读温度表、算三档水费、调杠杆'],
  ['3D','几何互动实验室',chapter+'ct1217-chapter6-3d/','搭积木、折纸、画角平分线'],
  ...[['150','从实物到几何图形','from-life.html'],['151','立体图形与平面图形','one-plane.html'],['151','棱柱和棱锥','prism-pyramid.html'],['152','图案中的平面图形','patterns.html'],['152','表面中的平面图形','surface-faces.html?v=2'],['153','从不同方向观察','step-views.html?v=2']].map(([page,title,file])=>[page+' 页',title,sixth+file]),
  ['01','进位制实验室',chapter+'ct1128-number-bases/','二进制、八进制与编码']
 ]],
 quest:['数学冒险岛',[
  ['第五章','烽火山河','./learning-engine-fengwei/field/?v=fh100','六个战场 · 20 组战役，100 道军令'],
  ['第五章','苍穹行动','./learning-engine-fengwei/?v=air25b#game','25 个战场 · 峡谷突围、航母防线、日蚀要塞'],
  ['训练','第五章方程训练','./learning-engine-fengwei/?v=air25b#train','列式、计算和验算 · 跟林老师练习'],
  ['闯关','苍穹破阵',chapter+'ct1128-chapter5-delta/','一元一次方程 · 闯关练习'],
  ['02','田径运动场',chapter+'ct1128-sports-field/','设计跑道与起跑线'],
  ['03','猫咪数学冒险',chapter+'cat-director/'],
  ['05','苍穹作战基地',chapter+'math-home/','进入原来的游戏大厅']
 ],'#ede7ff','#6234a4']
};
const links=Object.values(sets).flatMap(s=>s[1]);
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const get=(name,def)=>{try{return JSON.parse(localStorage.getItem('fw-map-1-'+name))??def}catch{return def}};
function save(name,value){try{localStorage.setItem('fw-map-1-'+name,JSON.stringify(value))}catch{}}
let misses=get('misses',[]), last=get('last',''), playMotion=get('motion',true);
if(!Array.isArray(misses))misses=[];
misses=misses.filter(Number.isSafeInteger);
const chevron='<svg aria-hidden="true"><use href="#go"/></svg>';
// 每天只端一件：工坊的小实验按天轮换，冒险岛的游戏按周轮换（都不出第五章）。
const labCycle=[
 ['隧道追光','./learning-engine-fengwei/?action=32#train'],
 ['实验记录站','./learning-engine-fengwei/?action=36#train']
];
const questCycle=[
 ['烽火山河','./learning-engine-fengwei/field/?v=fh100'],
 ['苍穹行动','./learning-engine-fengwei/?v=air25b#game'],
 ['苍穹破阵','./lin-classroom/ct1128-chapter5-delta/']
];
function jump(target){return links.find(item=>item[2]===target)}
function skyMisses(){try{return Object.values(JSON.parse(localStorage.getItem('fw_sky_math_v1')||'{}')).filter(v=>v?.review).length}catch{return 0}}
function writtenMisses(){try{return Object.keys(JSON.parse(localStorage.getItem('fw5_practice_v2')||'{}')).length}catch{return 0}}
function refresh(){
 last=get('last',last);
 const rb=el('reviewButton');
 if(rb)rb.toggleAttribute('data-has',misses.length>0||writtenMisses()>0||skyMisses()>0);
 const now=new Date(),day=Math.floor(Date.UTC(now.getFullYear(),now.getMonth(),now.getDate())/86400000);
 daySeed=EQUATION_BASE+day-20806;
 const labPick=labCycle[((day%labCycle.length)+labCycle.length)%labCycle.length];
 const questPick=questCycle[((Math.floor(day/7)%questCycle.length)+questCycle.length)%questCycle.length];
 const labLink=el('todayLab'), questLink=el('todayQuest');
 if(labLink){labLink.href=labPick[1];el('todayLabText').textContent='今天 · '+labPick[0]}
 if(questLink){questLink.href=questPick[1];el('todayQuestText').textContent='本周 · '+questPick[0]}
 const q=discovery(daySeed);
 el('teaser').textContent=q.short;
 const solved=get('solved',null)===daySeed;
 el('tag').textContent='第五章 · 每日一题'+(solved?' · 已解开':'');
 el('today').querySelector('strong span').textContent=solved?'再看看':'试一试';
 paint(el('mini'),q,q.start,true);
}
function openSheet(title){
 el('panelTitle').textContent=title;content.replaceChildren();sheet.scrollTop=0;
 if(!sheet.open)sheet.showModal();
 el('exit').focus({preventScroll:true});
}
function row(badge,name,action,note=''){
 const anchor=typeof action==='string';
 const item=document.createElement(anchor?'a':'button');
 item.className='row';
 if(anchor){
  item.href=action;
  if(jump(action))item.onclick=()=>{last=action;save('last',last);refresh();sheet.close()};
 }else item.onclick=action;
 item.innerHTML='<em></em><span></span>'+chevron;
 item.firstChild.textContent=badge;
 const title=item.children[1];title.textContent=name;
 if(note){let small=document.createElement('small');small.textContent=note;title.append(small)}
 content.append(item);
 return item;
}
function group(title,list){
 const box=document.createElement('details');box.className='fold';
 const sum=document.createElement('summary');
 const label=document.createElement('span');label.textContent=title;
 const count=document.createElement('small');count.textContent=list.length+' 个入口';
 sum.append(label,count);box.append(sum);
 list.forEach(args=>box.append(row(...args)));
 content.append(box);
 return box;
}
function panel(id){
 if(id==='menu'){
  openSheet('全部工具');
  content.style.setProperty('--paper','#dcf4f6');content.style.setProperty('--tone','#14677e');
  const prev=jump(last);
  if(prev)row('上次',prev[1],prev[2],'回到上次打开的页面');
  group('林老师的教室',sets.school[1]);
  group('数学造物工坊',sets.lab[1]);
  group('数学冒险岛',sets.quest[1]);
  row('求助','拍照求助','./lin-classroom/help-me/','拍照或上传题目');
  row('复习','错题复习',()=>panel('review'),misses.length||writtenMisses()||skyMisses()?'本机有需要复习的题':'看看做错的题');
  row('地图',playMotion?'暂停场景动画':'开启场景动画',()=>{playMotion=!playMotion;save('motion',playMotion);sheet.close();animateMap()});
  row('旧版','原学习站','./legacy.html');
  return;
 }
 if(id==='review'){
  openSheet('错题复习');
  content.style.setProperty('--paper','#dcf4f6');content.style.setProperty('--tone','#14677e');
  content.innerHTML='<p>'+(misses.length?'这里收着在本机答错的每日题。独立答对一次，题目就会移出。':'本机还没有待复习的每日题。')+'</p>';
  row('第五章','烽火山河 · 错题重战','./learning-engine-fengwei/field/?v=fh100#review','查看本机待复核的军令');
  if(skyMisses())row('第五章','苍穹行动 · 重飞 '+skyMisses()+' 段','./learning-engine-fengwei/?v=air25b&flight=retry#game','独立完成计算和航门判断后移出');
  if(writtenMisses())row('第五章','方程错题重练 · '+writtenMisses()+' 题','./learning-engine-fengwei/?action=review#train','独立通过后移出');
  misses.forEach(seed=>row('复习',discovery(seed).short,()=>challenge(seed,true)));
  if(!misses.length)row('今天',discovery(daySeed).short,()=>challenge(daySeed));
  return;
 }
 const [title,list,paper,tone]=sets[id]||['全部工具'];
 openSheet(title);
 content.style.setProperty('--paper',paper||'#dcf4f6');content.style.setProperty('--tone',tone||'#14677e');
 if(list){
  list.forEach(args=>row(...args));
  if(content.firstElementChild)content.firstElementChild.classList.add('featured');
 }
}
document.querySelectorAll('[data-panel]').forEach(btn=>btn.onclick=()=>panel(btn.dataset.panel));
el('exit').onclick=()=>sheet.close();
sheet.addEventListener('click',e=>{if(e.target===sheet){let r=sheet.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)sheet.close()}});
let daySeed;
el('today').onclick=()=>challenge(daySeed);
['todaySchool','todayLab','todayQuest'].forEach(id=>{const a=el(id);if(a)a.addEventListener('click',()=>{last=a.getAttribute('href');save('last',last)})});
addEventListener('pageshow',refresh);
document.addEventListener('visibilitychange',()=>{if(!document.hidden)refresh()});
setInterval(refresh,60000);
refresh();