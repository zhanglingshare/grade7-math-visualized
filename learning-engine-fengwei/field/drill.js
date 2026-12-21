// 每场只改变一个条件。试演没有判分权限，也不写存档。
const Drill=(()=>{
 const plays=[
 // 军令、场名、目标、两种试法、结算、声景、动作时长
 [49,'双车转粮','甲车 90 袋，乙车 40 袋。怎样分到一样多？',['转 10 袋','转 20 袋'],[10,20,25],9,3.7],
 [27,'林间箭场','20 发全中 100 分，失一靶得 94 分。战报的 80 分可信吗？',['失 2 靶','失 3 靶'],[2,3,4],6,3.2],
 [53,'双关驰援','东门 27 人，西门 19 人。调来 20 人，让东门人数是西门的两倍。',['东 10 · 西 10','东 15 · 西 5'],[10,15,17],10,4.2],
 [92,'悬臂试重','右侧 1 份距支点 72 厘米。左侧从 3 份加到 6 份，如何恢复平衡？',['加重不移','内移 6 厘米'],[24,18,12],7,3.8],
 [97,'山寺归鸽','每笼 6 只还余 3 只，再来 5 只后每笼正好 8 只。',['试 3 个笼','试 5 个笼'],[3,5,4],14,4.5],
 [54,'赤炉制箭','一天造 500 枚箭头或 250 根箭杆。30 天怎样配成最多的箭？',['制头 15 天','制头 12 天'],[15,12,10],4,3.6],
 [76,'谷口点骑','三批共 168 骑，后一批是前一批的两倍。一骑代表一队。',['每队 10 骑','每队 20 骑'],[10,20,24],0,4.8],
 [84,'行军灶台','一包两大四小。大饼每张用粉 50 克，小饼 20 克。共 45 千克怎样分粉？',['装 1 包','装 2 包'],[1,2,250],13,3.3]
 ];
 plays.push(...Routes.plays,...Algebra.plays,...Frontier.plays);
 const find=key=>plays.findIndex(p=>p[0]===key+1);
 function attach(f,slot,after=false){
  const [number,title,goal,buttons,values,sound,duration]=plays[slot];
  f.drill={adjustable:!!f.city&&!!Market.range(number),number,title,goal,buttons,values,slot,duration,choice:-1,time:0,p:0,after,intro:0,route:Routes.plays.some(r=>r[0]===number),front:Frontier.has(number),algebra:Algebra.has(number)};
  if(f.drill.front&&!after){
   const order=[0,1,2];
   for(let i=2;i>0;i--){const j=Math.floor(Math.random()*(i+1));[order[i],order[j]]=[order[j],order[i]]}
   f.drill.buttons=order.map(i=>buttons[i]);f.drill.values=order.map(i=>values[i])
  }
  if(f.drill.algebra&&!after&&Math.random()<.5){
   f.drill.buttons=[buttons[1],buttons[0]];f.drill.values=[0,1,1]
  }
  f.sound=sound;f.name=title;f.close='看近景';
  if(after)run(f,2)
 }
 function run(f,choice){
  const d=f.drill;
  d.choice=choice;d.value=d.values[choice];d.time=0;d.p=0;d.beat=-1;d.paused=false;d.hold=0;d.update?.();
  if(d.controls)for(let i=0;i<d.controls.children.length;i++)d.controls.children[i].setAttribute('aria-pressed',String(choice===i));
  FieldAudio.fx('tick',f.sound)
 }
 function controls(f,el){
  const d=f.drill,bar=document.createElement('div');bar.className='drillKeys';d.controls=bar;
  for(const [i,text] of d.buttons.entries()){
   const b=document.createElement('button');b.textContent=text;b.setAttribute('aria-pressed','false');
   b.onclick=()=>{
    if(paused)return;
    if(d.front&&d.choice>=0&&d.choice!==i&&d.paused&&d.p<1){
     const p=d.p;run(f,i);d.p=p;d.time=.18+p*d.duration;d.paused=true;d.update()
    }else run(f,i)
   };bar.append(b)
  }
  el.append(bar);timeline(f,el)
 }
 function timeline(f,el){
  const d=f.drill,bar=document.createElement('div');
  bar.className='drillTime';bar.innerHTML='<button type="button" aria-label="播放或暂停试演"></button><input type="range" min="0" max="1000" step="1" value="0" aria-label="拖动查看试演过程"><output></output>';
  const [b,slider,label]=bar.children;
  d.bar=bar;el.append(bar);
  d.update=()=>{
   if(d.number===60)Market.remember(d);
   const text=d.choice<0?'试演':d.p>=1?'重播':d.paused?'继续':'暂停';
   if(b.textContent!==text)b.textContent=text;
   if(!d.dragging)slider.value=Math.round(d.p*1000);
   const output=d.front?(d.choice<0?'待命':Frontier.sample(d).clock):d.route?Routes.sample(d).clock:Math.round(100*d.p)+'%';
   if(label.textContent!==output)label.textContent=output;
   slider.setAttribute('aria-valuetext',label.textContent)
  };
  b.onclick=()=>{
   if(paused)return;
   if(d.choice<0||d.p>=1)run(f,Math.max(0,d.choice));
   else d.paused=!d.paused;
   d.update()
  };
  slider.onpointerdown=()=>{d.paused=true;d.dragging=true;d.update()};
  slider.onpointercancel=slider.onpointerup=()=>{d.dragging=false;d.update()};
  slider.oninput=()=>{
   if(paused)return;
   const progress=Number(slider.value)/1000;
   if(d.choice<0)run(f,0);
   d.paused=true;d.p=progress;d.hold=0;
   if(d.route||d.front){
    const s=d.front?{marks:Frontier.sample(d).stops}:Routes.sample(d);
    for(const stop of s.marks)if(Math.abs(d.p-stop)<.016)d.p=stop
   }
   d.time=.18+d.duration*d.p;d.update()
  };
  d.update()
 }
 function tick(f,dt){
  const d=f.drill;
  if(!d||d.paused||d.dragging)return;
  if(d.choice<0){
   if(d.route&&f.city&&(d.intro+=dt)>1.25)run(f,0);
   return
  }
  if(d.p>=1)return;
  if(d.hold>0){d.hold-=dt;return}
  const old=d.p;
  d.time+=dt*(d.slow?.5:1);d.p=clamp((d.time-.18)/d.duration);
  if(d.front){
   const s=Frontier.sample(d),stop=s.stops.find(k=>k>old&&k<=d.p);
   if(stop){
    d.p=stop;d.time=.18+stop*d.duration;d.hold=[50,13,63,23,30,60].includes(d.number)?1.42:1.08;
    FieldAudio.fx('signal',d.number)
   }else if(old<.9&&d.p>=.9)FieldAudio.fx(s.ok?'seal':'slip',d.number)
  }
  if(d.algebra){
   if(old<.52&&d.p>=.52){
    d.p=.52;d.time=.18+d.duration*.52;d.hold=d.duration>6?1.65:1.15;
    FieldAudio.fx('tick',f.sound)
   }
   if(old<.8&&d.p>=.8)FieldAudio.fx(Algebra.state(d).ok?'seal':'slip',d.number)
  }
  if(d.route){
   const stop=Routes.sample(d).marks.find(x=>x>old&&x<=d.p);
   if(stop>0&&old<stop&&d.p>=stop){
    d.p=stop;d.time=.18+stop*d.duration;d.hold=1.05;
    FieldAudio.fx('tick',f.sound)
   }
  }
  d.update?.();
  const beat=Math.floor(d.p*([5,d.value,4,3,4,5,3,3][d.slot]??5));
  if(d.beat===beat||!d.p)return;
  d.beat=beat;
  if((d.front||d.algebra)&&beat>=4)return;
  FieldAudio.fx('drill',d.number,beat%2?.48:-.48)
 }
 function stats(d){
  if(d.front)return Frontier.sample(d).lines;
  if(d.algebra)return Algebra.state(d).lines;
  if(d.route)return Routes.sample(d).stats;
  const v=d.value||0,p=d.p,k=d.number===49?Math.max(0,Math.min(v,Math.floor(p*(v+4)-1.5))):Math.round(v*p),q=d.choice<0;
  switch(d.number){
   case 49:return ['甲车 '+(90-k)+' 袋','乙车 '+(40+k)+' 袋','相差 '+(50-2*k)+' 袋'];
   case 27:{const missed=Math.floor(v*p);return ['命中 '+(20-missed)+' 靶','得 '+(100-missed*6)+' 分',p===1&&d.after?'82 → 76，跳过了 80':'战报 80 分']}
   case 53:{let a=p<.34?0:Math.min(20,1+Math.floor((p-.34)*19/.66+.00001)),east=Math.round(a*v/20);return ['东门 '+(27+east)+' 人','西门 '+(19+a-east)+' 人','未到位 '+(20-a)+' 人']}
   case 92:{const n=p<.32?3:6,x=24-Math.round((24-v)*clamp((p-.43)/.57));return ['左 '+n+' × '+x,'右 1 × 72',n*x===72?'平衡':'左侧下沉']}
   case 97:return q?['原余 3 只','又来 5 只','每笼增 2 只']:['原有 '+(6*v+3)+' 只','现有 '+(6*v+8)+' 只',p<1?'归巢中':v===4?'刚好住满':v<4?'余 2 只':'缺 2 只'];
   case 54:{const t=Math.floor(30*p),heads=Math.min(v,t)*500,shafts=Math.max(0,t-v)*250;return ['箭头 '+heads,'箭杆 '+shafts,'配成 '+Math.min(heads,shafts)+' 箭']}
   case 76:{let a=p>=1?7:p>=.66?3:p>=.33?1:0;return ['已到 '+a+' 队','共 '+a*v+' 骑','目标 168 骑']}
   case 84:return d.after?['大饼 25 千克','小饼 20 千克','共 250 包']:['大饼 '+100*k+' 克','小饼 '+80*k+' 克','用粉 '+180*k+' 克']
  }
 }
 // 低配设备沿用同一套条件和时间，不依赖 WebGL。
 function diagram(d,c,w,h,top){
  const {number:n,value:v=0,p}=d;
  const bottom=h-($('city').hidden?$('panel'):$('townDeck')).offsetHeight+12;
  const scale=Math.min((w-18)/346,Math.max(.4,(bottom-top-9)/157));
  c.save();c.translate(w/2,top+6+76*scale);c.scale(scale,scale);
  c.fillStyle='#0b171df0';c.fillRect(-173,-76,346,152);
  const jade='#73d1bd',gold='#ffc675',grey='#71685d',brick='#d46b47';
  const dot=(x,y,r,color)=>{c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill()};
  if(d.route){Routes.diagram(Routes.sample(d),c)}else if(n===92){
   const count=p<.32?3:6,x=24-Math.round((24-v)*clamp((p-.43)/.57));
   const a=(count*x-72)/72*.16;
   path(c,0,-22,-14,51,gold,4);path(c,0,-22,14,51,gold,4);
   path(c,-143,-22+143*a,143,-22-143*a,gold,6);
   for(let j of [-x*1.8,129.6]){
    path(c,j,-22-j*a,j,19-j*a,grey,2);
    for(let k=0;k<(j<0?count:1);k++)dot(j+(j>0?0:k%3-1)*13,24-j*a+Math.floor(k/3)*13,6,k<3?jade:brick)
   }
   dot(0,-22,6,brick)
  }else if(n===97){
   if(!v)print(c,'选一种笼数，看看能否住满',0,-18,gold,16);
   const free=8-Math.min(Math.floor(8*p),2*v);
   for(let j=0;j<v;j++){
    const x=(j-(v-1)/2)*61;
    c.strokeStyle=gold;c.strokeRect(x-26,-60,52,93);
    for(let i=0;i<8;i++)dot(x-10+i%2*20,-44+Math.floor(i/2)*20,7,i<6?jade:j*2+i-6<8-free?gold:grey)
   }
   for(let j=0;j<(v?free:3);j++)dot((j-(v?free-1:2)/2)*22,52+4*Math.sin(j+d.time*6),6,gold)
  }else if(n===27||n===76){
   if(n===27)for(let i=0;i<20;i++){
    const x=(i%10-4.5)*31,y=Math.floor(i/10)*43-21;
    dot(x,y,13,gold);dot(x,y,9,grey);dot(x,y,6,i<20-Math.floor(v*p)?jade:brick)
   }else for(let j=0;j<3;j++){
    const a=clamp(p*3-j);
    for(let i=0;i<2**j;i++){const x=(i-(2**j-1)*.5)*44;dot(x,-42+j*43,16,grey);if(a)dot(x,-42+j*43-44*(1-a),13*a,gold)}
   }
  }else{
   const [a,b]=stats(d).map(s=>Number(s.match(/\d+/)?.[0])||0);
   const peak=Math.max(1,a,b);
   for(let j=0;j<2;j++){
    const y=-27+j*55,r=j?b:a;
    path(c,-144,y,144,y,grey,20);if(r)path(c,-144,y,-144+288*r/peak,y,j?jade:gold,20)
   }
  }
  c.restore()
 }

 function hud(f,c,w,h){
  const d=f.drill;if(!d)return;
  const y=f.city?$('townTop').offsetTop+$('townTop').offsetHeight+12:document.querySelector('header').offsetTop+document.querySelector('header').offsetHeight+10;
  if(d.front){Frontier.draw(f,c,w,h,y);return}
  if(d.algebra){Algebra.draw(f,c,w,h,y);return}
  const span=Math.min(w*.95,490),left=(w-span)*.5;
  const parts=stats(d);
  if(!world)diagram(d,c,w,h,y+(d.route&&h>485?71:36));
  c.save();c.fillStyle='#0e191ee8';c.fillRect(left,y,span,36);
  for(let j=0;j<3;j++)print(c,parts[j],left+span*(j+.5)/3,y+18,j===2?'#ffda8a':'#fff4dc',Math.min(15,span/(3.1*Math.max(7,parts[j].length))));
  if(d.route&&h>485){
   const msg=Routes.sample(d).cue;
   c.font='600 14px system-ui';const a=c.measureText(msg).width+22;
   c.fillStyle='#111a20cf';c.fillRect((w-a)/2,y+42,a,26);print(c,msg,w/2,y+55,'#ffdfa5',14)
  }
  c.fillStyle='#efbb6b';c.fillRect(left,y+35,d.p*span,2);c.restore()
 }
 return {plays,find,attach,run,timeline,controls,tick,hud,stats}
})();
