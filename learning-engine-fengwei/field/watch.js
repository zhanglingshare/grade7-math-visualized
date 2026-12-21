// 军情阶段使用单独的场景时钟，不靠定时器强制打开题面。
const Watch=(()=>{
 const places=[
 ['北门关','核验通行','城门开启，行人入关','看城楼',10],
 ['赈粮场','分发军粮','粮车出库，百姓领粮','看粮车',9],
 ['河湾屯田','核对田亩','麦浪铺开，收粮入仓','看麦田',14],
 ['安民坊','安置军户','新屋落成，街巷亮灯','看新屋',12],
 ['东市灯街','核对账目','商铺开张，货摊添货','看铺面',12],
 ['南津渡','核定船期','船队离岸，顺流出港','看船队',3],
 ['石梁津','验收桥面','桥面贯通，车队过河','看桥面',17],
 ['铁甲坊','安排生产','炉火升起，新甲上架','看炉火',4],
 ['西城工地','核算工期','城墙加高，守旗升起','看城墙',16],
 ['青松驿道','推算行程','驿骑出发，传令进山','看驿骑',0],
 ['雁岭烽燧','核对密令','烽烟接力，山口应答','看烽台',6],
 ['校兵原','调遣人马','前阵集结，队伍开拔','看前阵',10],
 ['南山营垒','丈量营地','围栏立起，营帐搭成','看营地',13],
 ['军需衡台','校验配重','横梁回平，军需封箱','看吊秤',7],
 ['水榭藏书楼','查阅密卷','密卷入架，楼灯点亮','看卷宗',12],
 ['城南鸽舍','核算笼位','鸽舍开笼，信鸽起飞','看鸽舍',14]
 ];
 const byOrder=[
 [9,0,10,0,8],[0,14,10,0,14],[1,7,8,12,0],[5,6,5,6,1],[7,13,4,7,4],
 [11,8,0,14,2],[0,10,11,7,14],[1,13,7,14,13],[10,11,10,11,10],[9,0,9,1,9],
 [8,3,0,7,3],[5,4,5,6,4],[14,3,12,14,3],[8,13,2,12,10],[14,10,14,10,14],
 [11,1,11,9,11],[8,7,13,1,7],[11,9,11,5,4],[13,7,6,8,6],[14,15,3,1,14]
 ].flat();
 const orders=[
  '判断相遇 追上慢马 安排登高 测算过关 推算再遇',
  '选通行符 破解口令 核验坐标 排查密道 还原暗号',
  '核算余粮 清点箭库 安排修墙 核定工时 转动绞盘',
  '核算航程 推算水速 判断相遇 核对潮位 结算运费',
  '分派工匠 调整力臂 核算盈亏 核定售价 查算销量',
  '查验胜负 复核射分 比较通行费 破解机关 核算产油',
  '清点守卫 翻译暗号 核算弓兵 分配盾牌 核验口令',
  '比较箱重 校准天平 纠正偏差 核查零件 调整刻度',
  '合并旗号 推算旗语 移项变号 拆开括号 消去分母',
  '推算追及 核对时刻 比较路程 调拨军粮 推算相遇',
  '安排合修 调整工序 分派援兵 安排排产 核对定额',
  '比较利润 分配本金 核计运费 选择渡令 比较帆价',
  '排定轮值 反推时间 调整营地 推算比例 核验年龄',
  '测量城墙 称量军粮 丈量军田 围建粮营 沿山设营',
  '归整灯号 核对灯号 拆解密令 消去分母 还原密钥',
  '清点骑兵 核算运粮 按比分兵 核对载重 调遣三军',
  '调配工匠 核算产量 分配材料 配发军粮 安排排料',
  '比较训练 补全记录 核对战绩 比较船费 决定换船',
  '查验杠杆 移动挂点 测量桥面 核算城垛 核算扩建',
  '解析古卷 安排鸽笼 核算定额 核算运费 解读古碑'
 ].flatMap(line=>line.split(' '));
 let f=null;
 const spot=()=>byOrder[idx];
 function clear(){f=null}
 function settle(){
  const r=route(idx),k=idx%5;
  // Let the hit animation complete. Keep all reading time in the player's hands.
  return [1.45,1.72,1.6,1.81,1.35,1.6,1.71,1.53,1.62,1.8,1.58,1.72,1.53,1.66,1.61,1.62,1.74,1.71,2.48,1.9][r]+(k===4?.24:0);
 }
 function scene(){
  if(!f||f.key!==idx){
   const id=spot(),[name,action,result,close,sound]=places[id];
   f={key:idx,id,name,action:orders[idx]||action,result,close,sound,age:0,win:0,full:false,near:false,zoom:0,
    count:byOrder.filter((p,i)=>p===id&&i!==idx&&data[i]?.done).length};
  }
  return f
 }
 function dispatch(after=false,fault=null){
  const o=scene();
  const slot=Drill.find(idx);
  if(slot>=0)Drill.attach(o,slot,after);
  if(fault)o.drill.fault=fault;
  phase('dispatch');flashes=[];targets=[];steer=dest=0;
  $('name').hidden=true;$('sim').hidden=true;
  $('label').textContent=campaigns[route(idx)]+'　·　'+(fault?'查错':after?'战果':(o.drill?.front||o.drill?.algebra)?'换数演练':'两份军报已齐');
  const el=$('body');
  el.innerHTML='<h1>'+o.name+'</h1><div id="intel"></div><div class="attack"><button class="back" id="view" type="button"></button><button class="go" id="decide" type="button"></button></div>';
  for(const msg of fault?[fault.why]:after?[Siege.has(idx+1)?'五步军令全部核准，可拖动回看各步。':o.drill?records[idx].choices.find(c=>c.ok).why:o.result]:(o.drill?.front||o.drill?.algebra)?[o.drill.goal,'正式军令会换一组数。']:reports[idx]){
   const li=document.createElement('p');li.textContent=msg;$('intel').append(li)
  }
  if(o.drill&&!after)Drill.controls(o,$('intel'));
  if(after){
   const b=document.createElement('button');b.id='visitBuilt';b.textContent='入城查看 ›';
   b.onclick=()=>City.open(o.id);if(!fault)$('intel').append(b);
   if(o.drill){
    Drill.timeline(o,$('intel'));
    const again=document.createElement('button');again.id='showAgain';again.textContent=fault?'重查这步':'重演战果';
    again.onclick=()=>{if(!paused)Drill.run(o,2)};$('intel').append(again);
    if(fault&&Outlands.has(idx+1)){
     const compare=document.createElement('button');compare.id='compareFault';compare.className='back';
     compare.textContent='看正解';
     compare.onclick=()=>{
      if(paused)return;
      const drill=o.drill;
      drill.fault=drill.fault?null:fault;
      compare.textContent=drill.fault?'看正解':'看错招';
      $('intel').querySelector('p').textContent=drill.fault?fault.why:records[idx].choices.find(c=>c.ok).why;
      $('label').textContent=campaigns[route(idx)]+'　·　'+(drill.fault?'查错':'正解对照');
      Drill.run(o,2)
     };
     $('intel').append(compare)
    }
   }
  }
  function label(){$('view').textContent=o.near?'看全景':o.close}
  label();
  $('view').onclick=()=>{if(!paused){o.near=!o.near;label();FieldAudio.fx('tick',o.sound)}};
  const go=$('decide');
  go.textContent=fault?'重新下令  ›':after?'继续行军  ›':'下令 · '+o.action+'  ›';
  go.onclick=()=>{
   if(paused)return;
   if(after){const fn=o.next;o.next=null;fn()}
   else load(idx)
  };
  window.scrollTo(0,0)
 }
 function result(done,next){
  if(!done&&!Siege.has(idx+1)&&(Algebra.has(idx+1)||Frontier.has(idx+1))){
   const wrong=records[idx].choices.filter(v=>!v.ok);
   const i=wrong.findIndex(v=>v.text===selected);
   if(i>=0){
    const btn=document.createElement('button');btn.id='outcome';btn.className='back';btn.textContent='查错';
    btn.onclick=()=>{
     if(paused)return;
     const o=scene();o.next=next;o.near=false;o.full=false;o.win=0;
     dispatch(true,{text:wrong[i].text,why:wrong[i].why,index:i})
    };
    $('again').after(btn)
   }
   return
  }
  if(!done||review)return;
  const o=scene();
  o.full=true;o.win=0;
  const b=document.createElement('button');b.id='outcome';b.className='back';b.textContent=Siege.has(idx+1)?'回看五步':'看战果';
  b.onclick=()=>{if(paused)return;o.next=next;o.win=0;o.near=false;dispatch(true)};
  $('again').after(b)
 }
 function tick(dt){
  if(!f||mode==='scout'||mode==='fight')return;
  if(mode==='dispatch')Drill.tick(f,dt);
  f.age+=dt*(mode==='dispatch'?1:.47);
  if(f.full)f.win+=dt;
  f.zoom+=(Number(f.near)-f.zoom)*Math.min(1,dt*3.4)
 }
 let sheet;
 function light(c,w,h,f=Watch.state){
  if(!sheet){sheet=new Image();sheet.src='garrison.webp?v=garrison1'}
  if(!sheet.naturalWidth)return [];
  const W=sheet.width/4,H=sheet.height/8,scale=Math.max(w/W,h/H)*(1+f.zoom*.32);
  c.save();
  function frame(i){
   c.drawImage(sheet,(i%4)*W,Math.floor(i/4)*H,W,H,(w-W*scale)/2,(h-H*scale)*.48,W*scale,H*scale)
  }
  frame(f.id);
  if(f.full){c.globalAlpha=Math.min(1,f.win*.64);frame(f.id+16)}
  c.globalAlpha=.57;
  for(let j=0;j<25;j++){
   const x=(j*47+12*Math.sin(f.age*.5+j)+w)%w,y=h-(j*37+f.age*(12+j%8))%h;
   c.fillStyle=f.full?'#ffdc81':'#eee4ca';c.fillRect(x,y,1.8,1.7)
  }
  c.restore();return []
 }
 return {places,orders,byOrder,light,get state(){return f},scene,clear,dispatch,settle,result,tick}
})();
