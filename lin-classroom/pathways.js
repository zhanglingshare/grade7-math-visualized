// 同一份期末题数据供教室、章页和讲题页使用。浏览到末步与做对题分别记录。
(()=>{
'use strict';
const root=document.getElementById('pathways');
if(!root||!window.LinSelections)return;
const unit=Number(root.dataset.unit),base=unit?'../':'./lin-classroom/';
const names='一二三四五六',labels={chapter:'章节目录',rise:'期末选编',mid:'中档含进阶',plus:'难题'};
const saved=k=>{try{return localStorage.getItem(k)}catch{return null}};
const all=LinSelections.flatMap((book,b)=>book.map(q=>({...q,b:b+1}))).sort((x,y)=>x.rank-y.rank);
const seen=t=>!!saved('lin-semester1-view-'+t.id);
const href=(q,r)=>base+'semester1/?unit='+q.ch.slice(2)+'&paper='+q.b+'&q='+q.n+'&path='+r;
const select=(c,r)=>all.filter(t=>t.ch==='ch'+c&&(r==='plus'?t.rank===3:r==='mid'?t.rank<3:true));
const group=(c,r)=>{
 const qs=select(c,r);
 return {count:qs.filter(seen).length,total:qs.length,q:qs.find(t=>!seen(t))||qs[0]}
};
if(!unit){
 const tabs=[...root.querySelectorAll('button')],cards=[...document.querySelectorAll('.chg .card')];
 const original=cards.map(a=>({href:a.getAttribute('href'),html:a.querySelector('.txt').innerHTML}));
 function render(r){
  for(const btn of tabs)btn.setAttribute('aria-pressed',String(btn.dataset.r===r));
  cards.forEach((a,j)=>{
   const c=j+1,txt=a.querySelector('.txt');
   a.href=original[j].href;txt.innerHTML=original[j].html;
   if(r==='chapter')return;
   const {q,count,total}=group(c,r);
   if(!q)return;
   a.href=href(q,r);
   txt.querySelector('small').textContent='第'+names[j]+'章 · '+q.lv;
   txt.querySelector('b').textContent=q.title;
   txt.querySelector('p').textContent=q.name.split(' · ')[0]+' · 第 '+q.no+' 题';
   txt.querySelector('[data-bar]').style.width=(100*count/total)+'%';
   txt.querySelector('[data-txt]').textContent='看过末步 '+count+' / '+total
  });
  document.getElementById('flight').textContent=({chapter:'按小节找实验、易错题和期末讲解。',rise:'每章 5 组，按独立思考的步骤分层。随时能看提示。',mid:'从常规解法到多想一步。中档和中档进阶都在这里。',plus:'先想一想题目没说出来的条件，卡住就听林老师讲。'})[r];
  try{localStorage.setItem('lin7-route-v2',r)}catch{}
 }
 tabs.forEach(btn=>btn.onclick=()=>render(btn.dataset.r));
 const key=saved('lin7-route-v2');render(tabs.some(btn=>btn.dataset.r===key)?key:'chapter');return
}
for(const r of ['rise','mid','plus']){
 const {q,count,total}=group(unit,r);if(!q)continue;
 const a=document.createElement('a'),small=document.createElement('small'),b=document.createElement('b');
 small.textContent=labels[r]+' · '+total+' 组';b.textContent=q.title;a.href=href(q,r);
 a.append(small,b);root.append(a)
}
const where={
 s122:'A1 B1 A7 B7 C1',s211:'C2',s221:'A2 A8',s231:'B2',sact:'B8 A10',
 s31:'A3 B3 C3',s32:'A9 B4',s41:'B10',s42:'A4 B9 C4',s511:'B11',s53:'A5 A11 B5 C5'
};
for(const q of select(unit,'rise')){
 const id=Object.keys(where).find(k=>where[k].split(' ').includes(q.code)),bank=document.querySelector('#'+id+' .quiz');
 if(!bank)continue;
 const a=document.createElement('a');a.className='q'+(q.rank===3?' higher':'');
 a.href=href(q,'rise');a.dataset.source=q.code;
 for(const [tag,text] of [['span',q.name.split(' · ')[0]+' · '+q.no],['b',q.title],['em',q.lv+' · '+(seen(q)?'看过末步':'分步讲解')]]){
   const el=document.createElement(tag);el.textContent=text;a.append(el)
 }
 bank.append(a)
}
for(const s of document.querySelectorAll('.sec')){
 const small=s.querySelector('h3 small');
 small.textContent=small.textContent.replace(/\d+\s*条/,s.querySelectorAll('.q').length+' 条')
}
const count=document.querySelectorAll('.sec .q').length;
document.querySelector('.listNote').textContent='共 '+count+' 条，含期末选编 '+select(unit,'rise').length+' 组。点题名看讲解。';
window.addEventListener('pageshow',e=>{if(e.persisted)location.reload()})
})();