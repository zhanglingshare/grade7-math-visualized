// Loaded after the original chapter script. Keep the exercise and its progress alive.
(()=>{
'use strict';
const tag=document.currentScript;
const chapter=Number(tag.dataset.chapter);
const examples=[
 [1,'水果铺','记录写着 −30 克，秤上是多少？','橘子称重'],
 [2,'雪地温度计','从 −3 ℃ 升到 3 ℃，走了几格？','拖温度计'],
 [1,'江边出租车','起步价里，已经付过哪一段的钱？','拖动出租车'],
 [9,'书桌上的纸盒','拆开两个盒子，找出成对的面','拆纸盒'],
 [9,'江上往返','把船速调到多少，才能正好回来？','调船速'],
 [11,'书桌上的钟','三点半，两根针真的成直角吗？','拨动钟表']
];
const example=examples[chapter-1];
const home=document.getElementById('home'),lesson=document.getElementById('lesson'),heading=document.getElementById('name');
if(!example||!home||!lesson||!heading)return;
const [key,label,title,button]=example;
const url=new URL('./?c='+chapter,tag.src);
const style=document.createElement('style');
style.textContent=`
#home .life-link{box-sizing:border-box;display:flex;align-items:center;gap:12px;padding:8px 13px;background:linear-gradient(112deg,#123f38,#206454);color:white;border:1px solid #347864;border-radius:14px;text-decoration:none;text-align:left;line-height:1.46}
#home .life-link span{flex:1;min-width:0}#home .life-link small{display:block;color:#ffdd91;font-size:12px;letter-spacing:.03em}
#home .life-link b{display:block;font-size:15px;color:#fffdf6}#home .life-link i{font-style:normal;font-size:24px;color:#ffdb90}
#home .life-link img{width:63px;height:46px;object-fit:cover;border-radius:8px}
#lesson #name .life-open{display:inline-flex;vertical-align:middle;align-items:center;background:#ffdea0;color:#563509;padding:4px 10px;margin:2px 0 2px 8px;min-height:31px;border:1px solid #f4c97a;border-radius:10px;font-size:13px;font-weight:720;line-height:1.25;white-space:nowrap;text-decoration:none;cursor:pointer}
#life-dialog{position:fixed;inset:0;padding:0;border:0;margin:0;width:100vw;height:100vh;height:100dvh;max-height:none;max-width:none;overflow:hidden;background:#f7f4ec}
#life-dialog::backdrop{background:#f7f4ec}
#life-dialog iframe{display:block;border:0;width:100%;height:100%}
body:has(#life-dialog[open]){overflow:hidden}
#life-dialog .life-fallback{position:absolute;right:20px;top:15px;z-index:1;background:#115f54;color:white;border:1px solid #184534}`;
document.head.appendChild(style);
function addHome(){
 const h=home.querySelector('.map-heading');
 if(!h||home.querySelector('.life-link'))return;
 const a=document.createElement('a');
 a.className='life-link';a.href=url.href;
 const pic=['view-0.webp','view-1.webp','view-2.webp','../mistakes/book.webp','view-3.webp','../mistakes/book.webp'][chapter-1];
 a.innerHTML='<img width="63" height="46" alt="" src="'+new URL(pic,tag.src).href+'"><span><small>生活里的数学　·　'+label+'</small><b>'+title+'</b></span><i>›</i>';
 h.after(a)
}
function openLesson(e){
 if(e.ctrlKey||e.metaKey||e.shiftKey||typeof HTMLDialogElement==='undefined')return;
 e.preventDefault();
 if(typeof stop==='function')stop();
 if(typeof stopVoice==='function')stopVoice();
 const modal=document.createElement('dialog'),frame=document.createElement('iframe'),button=document.createElement('button');
 modal.id='life-dialog';modal.setAttribute('aria-label','生活里的数学');
 button.className='life-fallback';button.textContent='回到课堂';button.onclick=()=>modal.close();
 frame.title=title;frame.src=url.href+'&lesson=1';
 function receive(e){
  if(e.origin!==location.origin||e.source!==frame.contentWindow)return;
  if(e.data==='lin-close-life')modal.close();
  if(e.data==='lin-life-ready')button.remove()
 }
 window.addEventListener('message',receive);
 modal.addEventListener('close',()=>{window.removeEventListener('message',receive);modal.remove()},{once:true});
 modal.append(button,frame);document.body.appendChild(modal);modal.showModal()
}
function placeLink(){
 if(lesson.hidden||typeof idx==='undefined'||idx!==key||heading.querySelector('.life-open'))return;
 const a=document.createElement('a');
 a.className='life-open';a.textContent=button+'　↗';a.href=url.href;a.onclick=openLesson;
 a.setAttribute('aria-label','生活里的数学 · '+button);
 heading.appendChild(a)
}
new MutationObserver(addHome).observe(home,{childList:true});
new MutationObserver(placeLink).observe(heading,{childList:true});
addHome();placeLink();
// Chapter six already supports this address and waits for its own geometry module.
if(chapter!==6&&location.hash==='#train-'+(key+1)&&!home.hidden){
 const button=home.querySelector('.map-node[data-i="'+key+'"]');
 if(button){
  try{history.replaceState(null,'',location.pathname+location.search)}catch{}
  button.click()
 }
}
})();
