// 雁回关。三个独立演练只改变沙盘，正式军令仍由原题库计分。
const Defense=(()=>{
 const acts=[
  {n:69,name:'立寨',title:'抢筑粮营',order:'擂鼓守营',seconds:7.4,bed:10,
   variants:[[40,3,2,15,5],[36,2,1,10,8],[42,4,3,10,7]]},
  {n:22,name:'吊桥',title:'接应援军',order:'松开绞盘',seconds:6.8,bed:7,
   variants:[[4,80,35],[3,90,15],[5,75,25]]},
  {n:19,name:'水门',title:'开闸迎粮',order:'试开水闸',seconds:7.6,bed:3,
   variants:[[10,4,70,6,4],[12,6,62,4,7],[8,3,72,5,5]]}
 ];
 const sealKey='fh_defense_seals_v1';
 let seals=0;
 try{seals=Number(localStorage.getItem(sealKey))&7}catch{}
 const read=(x)=>Number(x.toFixed(2));
 function measure(s){
  const [x,y]=s.val,[a,b,c,d]=s.cfg;
  if(s.k===0){
   const need=2*(x+y),gap=need-a,match=x*c===y*b;
   return {x,y,need,gap,match,ok:!gap&&match,formula:'2×('+x+'＋'+y+')＝'+need+' 丈',
    hint:gap>0?'还缺 '+gap+' 丈围绳':gap<0?'还剩 '+(-gap)+' 丈围绳':match?'四边闭合，长宽比符合军令':'绳子刚好用完，长宽比不符',
    why:gap?'两长两宽共 '+need+' 丈，手里只有 '+a+' 丈。':match?'长宽共 '+a/2+' 丈，按 '+b+'∶'+c+' 分，每份 '+a/2/(b+c)+' 丈。':'长应是宽的 '+b+'/'+c+'。若宽 '+y+' 丈，长应为 '+read(y*b/c)+' 丈。'}
  }
  if(s.k===1){
   const gap=x*a-b;
   return {x,num:a,arm:b,gap,ok:!gap,formula:'左 '+a+' × '+x+'　右 1 × '+b,
    hint:gap?'左端'+(gap>0?'下沉，向支点靠近':'上翘，向外移动'):'横梁平衡，桥闩对正',
    why:gap?'左侧是 '+a*x+'，右侧是 '+b+'。同重砝码，比较份数乘距离。':a+'x＝'+b+'，左挂点距支点 '+x+' 厘米。'}
  }
  const west=a+b*x,east=c-d*x,gap=west-east;
  return {x,west,east,gap,ok:!gap,formula:'西 '+west/10+' 米　东 '+east/10+' 米',
   hint:gap?(gap<0?'开早了':'开晚了')+'，水位差 '+Math.abs(gap)/10+' 米':'两侧水位相同，水门开启',
   why:gap?'每小时西涨 '+b/10+' 米、东降 '+d/10+' 米，差距每小时变化 '+(b+d)/10+' 米。':'初始相差 '+(c-a)/10+' 米。两侧一涨一落，'+(c-a)/10+' ÷ '+(b+d)/10+'＝'+x+' 小时。'}
 }
 function setup(f,k,variant=0){
  const act=acts[k],cfg=act.variants[variant],[a,b,c,d,e]=cfg;
  const goal=k===0?'用完 '+a+' 丈围绳，长宽之比为 '+b+'∶'+c+'。':k===1?'右臂 '+b+' 厘米挂 1 枚。左挂 '+a+' 枚等重砝码，调平才能落桥。':'西闸 '+a/10+' 米，每小时涨 '+b/10+' 米。东闸 '+c/10+' 米，每小时降 '+d/10+' 米。齐平开闸。';
  const vars=k===0?[['长',5,18,1,'丈',d],['宽',4,12,1,'丈',e]]:k===1?[['左臂',5,b,5,'厘米',c]]:[['开闸',0,10,1,'小时后',e]];
  const s=f.fort={k,variant,cfg,vars,act,goal,val:vars.map(r=>r[5]),phase:'plan',p:0,hold:0,paused:false,tags:[],view:0};
  s.m=measure(s);f.age=0;f.pan=f.orbit=0;f.sound=act.bed;
  const deck=$('townDeck');
  deck.innerHTML='<div class="fortTabs">'+acts.map((a,j)=>'<button data-fort="'+j+'" aria-pressed="'+(j===k)+'"><i>'+['壹','贰','叁'][j]+'</i>'+a.name+'<b></b></button>').join('')+'</div>'+
    '<div class="fortOrder"><h2>'+act.title+'</h2><span>雁回关</span></div><p id="fortGoal"></p>'+
    '<div id="fortInputs">'+vars.map(([label,lo,hi,step,unit,val],j)=>'<div class="fortRow"><output></output><button aria-label="减少'+label+'">−</button><input aria-label="'+label+'" type="range" min="'+lo+'" max="'+hi+'" step="'+step+'" value="'+val+'"><button aria-label="增加'+label+'">＋</button></div>').join('')+'</div>'+
    '<div id="fortReport" aria-live="polite" hidden></div><div class="fortActions"><button id="fortOther"></button><button class="townGo" id="fortGo"></button></div>';
  deck.querySelectorAll('[data-fort]').forEach((btn,j)=>btn.onclick=()=>City.defense(j));
  for(const [j,row] of [...$('fortInputs').children].entries()){
   const input=row.querySelector('input');
   input.oninput=()=>change(s,j,+input.value);
   row.querySelectorAll('button').forEach((button,i)=>button.onclick=()=>change(s,j,s.val[j]+(i?1:-1)*vars[j][3]))
  }
  $('townBack').textContent='‹ 全城';
  $('fortOther').onclick=()=>{
   if(s.phase==='play'){s.paused=!s.paused;update(s);return}
   if(s.phase==='result'){plan(s);return}
   City.order(act.n)
  };
  $('fortGo').onclick=()=>{
   if(s.phase==='plan'){start(s);return}
   if(s.phase==='play'){finish(s);return}
   if(!s.m.ok){plan(s);return}
   if(k===2){City.order(act.n);return}
   City.defense(k+1)
  };
  update(s)
 }
 function update(s){
  const plan=s.phase==='plan',run=s.phase==='play',win=s.m.ok;
  $('townCompare').textContent=run?'重演':'换条件';$('townCompare').setAttribute('aria-pressed','false');
  $('fortGoal').textContent=s.goal;
  $('fortInputs').hidden=!plan;$('fortReport').hidden=plan;
  $('fortReport').textContent=run?s.m.formula:s.m.why;
  $('fortOther').textContent=plan?'正式军令':run?s.paused?'继续':'暂停':win?'再布一次':'调整方案';
  $('fortGo').textContent=plan?s.act.order+'  ›':run?'看结果  ›':win?(s.k===2?'正式军令  ›':'下一战 · '+acts[s.k+1].name+'  ›'):'返回重试  ›';
  if(!run&&!plan&&!win){$('fortOther').textContent='看推导';$('fortOther').onclick=()=>{
   const [a,b,c,d]=s.cfg;
   $('fortReport').textContent=[ '设宽为 x，长为 '+b+'/'+c+' 倍的宽。两边相加应为 '+a/2+' 丈。', '设左臂为 x 厘米，平衡时 '+a+'x＝'+b+'。','设 x 小时后齐平，'+a/10+'＋'+b/10+'x＝'+c/10+'−'+d/10+'x。'][s.k]
  }}
  $('townDeck').querySelectorAll('[data-fort] b').forEach((b,j)=>b.textContent=seals&(1<<j)?'✓':'');
  for(let j=0;j<s.vars.length;j++){
   const row=$('fortInputs').children[j],[name,lo,hi,step,unit]=s.vars[j],v=s.val[j],input=row.querySelector('input');
   input.value=v;input.style.setProperty('--pct',100*(v-lo)/(hi-lo)+'%');input.setAttribute('aria-valuetext',v+' '+unit);
   row.querySelector('output').textContent=name+' '+v+' '+unit;
   row.querySelectorAll('button').forEach((button,i)=>button.disabled=v===(i?hi:lo))
  }
 }
 function plan(s){
  const f=City.state,values=s.val.slice();setup(f,s.k,s.variant);
  const r=f.fort;r.val=values;r.m=measure(r);update(r)
 }
 function change(s,j,value){
  if(s.phase!=='plan')return;
  const [,lo,hi,step]=s.vars[j],v=clamp(lo+Math.round((value-lo)/step)*step,lo,hi);
  if(v===s.val[j])return;
  s.val[j]=v;s.m=measure(s);s.touched=true;update(s);
  FieldAudio.fx('tick',s.act.n)
 }
 function start(s){
  s.phase='play';s.p=s.hold=0;s.paused=false;update(s);FieldAudio.fx('muster',s.act.n)
 }
 function finish(s){
  if(s.phase!=='play')return;
  s.phase='result';s.p=1;s.paused=false;
  if(s.m.ok){
   seals|=1<<s.k;
   try{localStorage.setItem(sealKey,String(seals))}catch{}
  }
  FieldAudio.fx(s.m.ok?'seal':'slip',s.act.n);update(s)
 }
 function tick(f,dt){
  const s=f.fort;
  if(s.paused)return;
  const before=s.p;
  if(s.phase==='play'){
   if(s.hold>0){s.hold-=dt;return}
   s.p=Math.min(1,before+dt/s.act.seconds);
   const cross=v=>before<v&&s.p>=v;
   if(cross(.38)){s.p=.38;s.hold=.94;FieldAudio.fx('drill',s.act.n)}
   if(cross(.49))FieldAudio.fx(s.m.ok?'release':'slip',s.act.n);
   if(cross(.69)&&s.m.ok)FieldAudio.fx('impact',s.act.n);
   if(s.p===1)finish(s)
  }
 }
 function drag(s,e){
  if(s.phase!=='plan')return null;
  const point=s.tags.find(p=>p.j!==undefined&&Math.hypot(e.clientX-p.X,e.clientY-p.Y)<39);
  if(!point)return null;
  return {j:point.j,init:s.val[point.j],step:point.step}
 }
 function shift(s,handle,x,y){change(s,handle.j,handle.init+(handle.j===1?y:x)*handle.step)}
 function switchPlan(f){
  const s=f.fort;
  if(s.phase==='play')start(s);else setup(f,s.k,(s.variant+1)%s.act.variants.length)
 }
 function fallback(c,w,h,s){
  const y=s.cy,z=Math.min(w*.7,s.space*1.46,450),{x,y:Y}=s.m;
  c.save();c.translate(w/2,y);c.fillStyle='#0c1821e8';c.fillRect(-z*.61,-z*.31,z*1.22,z*.62);
  c.strokeStyle='#edbe77';c.lineWidth=4;c.fillStyle='#65abab';
  if(s.k===0){
   const u=z/24;c.strokeRect(-x*u/2,-Y*u/2,x*u,Y*u)
  }else if(s.k===1){
   c.rotate(clamp(s.m.gap/s.cfg[1],-.6,.6)*-.26);c.beginPath();c.moveTo(-z*.45,0);c.lineTo(z*.45,0);c.stroke();
   for(let j=0;j<s.m.num;j++)c.fillRect(-x/s.m.arm*z*.43-8,6+j*10,16,8);c.fillRect(z*.43-8,6,16,8)
  }else{
   const y=z*.22;
   c.fillRect(-z*.4,y,z*.34,-s.m.west/80*2*y);c.fillRect(z*.06,y,z*.34,-s.m.east/80*2*y)
  }
  c.restore()
 }
 function layout(f,w,h){
  const s=f.fort,deck=$('townDeck').getBoundingClientRect(),b=$('townTop').getBoundingClientRect();
  s.top=b.bottom+9;s.width=deck.left>w*.5?deck.left:w;s.bottom=s.width<w?h-6:deck.top;s.space=Math.max(65,s.bottom-s.top-58);s.cy=s.top+51+s.space*.5;
  s.tags=[]
 }
 function hud(f,c,w,h){
  const s=f.fort,r=s.m,plan=s.phase==='plan',ongoing=s.phase==='play'&&s.p<.48;
  w=s.width;
  const width=Math.min(412,w-32),x=(w-width)/2,y=s.top;
  if(!world)fallback(c,w,h,s);
  c.save();c.textAlign='center';c.textBaseline='middle';
  const g=c.createLinearGradient(x,y,x+width,y);
  g.addColorStop(0,'#0b151f22');g.addColorStop(.17,'#0b151fea');g.addColorStop(.83,'#0b151fea');g.addColorStop(1,'#0b151f22');
  c.fillStyle=g;c.fillRect(x,y,width,50);
  c.font='bold 17px system-ui';c.fillStyle=plan||ongoing?'#fff4da':r.ok?'#a5f3d0':'#ffbd95';
  c.fillText(plan||ongoing?r.formula:r.hint,w/2,y+15,width-32);
  c.font='13px system-ui';c.fillStyle='#ffe1a2';
  const info=plan?[r.gap?'围绳'+(r.gap>0?'还缺 '+r.gap:'剩余 '+(-r.gap))+' 丈':'绳长刚好，别忘了长宽比','挂点离支点越远，左侧越沉','调时刻，观察两边的水线'][s.k]:ongoing?['工兵立桩，骑兵逼近','松开卡榫，观察横梁','等候潮汐，船队待命'][s.k]:r.ok?(s.p<.79?['弓手放箭，截住来骑','桥闩松开，正在放桥','两侧水位齐平，正在开闸']:['来骑退去，粮营守住了','吊桥落定，援军入关','水门已开，粮船入港'])[s.k]:['重定营界，再行布防','桥闩错位，援军暂留','水门仍锁，粮船待命'][s.k];
  c.fillText(info,w/2,y+36,width-40);
  if(s.phase==='play'){c.fillStyle='#f7c16d';c.fillRect(x,y+49,width*s.p,2)}
  const seen=[];
  for(const p of s.tags){
   const interactive=p.j!==undefined&&plan,hh=interactive?30:24;
   c.font='bold 14px system-ui';
   const tw=c.measureText(p.text).width+(interactive?33:17);
   const X=p.X=clamp(p.x,tw*.5+9,w-tw*.5-9);
   let Y=clamp(p.y,y+68,s.bottom-17);
   for(const k of seen)if(Math.abs(X-k.x)<(tw+k.w)/2+3&&Math.abs(Y-k.y)<hh+2)Y=k.y>=(s.bottom-50)?k.y-hh-3:k.y+hh+3;
   p.Y=Y;seen.push({x:X,y:Y,w:tw});
   c.fillStyle='#0e1924ee';c.strokeStyle=interactive?'#f5ca7d':'#baa87966';c.lineWidth=1;
   c.beginPath();c.roundRect(X-tw/2,Y-hh/2,tw,hh,4);c.fill();c.stroke();
   c.fillStyle=interactive?'#ffdb89':p.col||'#fbf2da';c.fillText((interactive?(p.j===1?'↕ ':'↔ '):'')+p.text,X,Y)
  }
  c.restore()
 }
 return {acts,setup,tick,drag,shift,hud,layout,switchPlan,measure}
})();
