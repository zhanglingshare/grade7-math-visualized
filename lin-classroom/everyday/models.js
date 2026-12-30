window.LifeLab=(()=>{
'use strict';
const signed=n=>n<0?'−'+Math.abs(n):n>0?'＋'+n:'0';
const number=n=>String(Math.round(n*100)/100).replace('-','−');
const two=n=>String(n).padStart(2,'0');
const models=[
 {title:'记录和实重，差在哪？',place:'水果铺',action:'左右拖动，改变箱子的质量',label:'偏差',unit:'克',
  min:-30,max:65,step:5,start:-30,route:[0,-30,0,50,65],stops:[[-30,'少 30 克'],[0,'刚好达标'],[50,'多 50 克'],[65,'多 65 克']],
  toggle:['比一比最重和最轻','回到秤上'],value:v=>signed(v)+' 克',
  calc(d,extra){
   const total=2500+d;
   return {total,d,live:'实重 '+total+' 克',
    rows:extra?[['最重','2500＋65＝2565'],['最轻','2500−30＝2470'],['相差','2565−2470＝95（克）']]:
     [['标准','2500 克，记作 0 克'],['实重','2500'+(d<0?'−':'＋')+Math.abs(d)+'＝'+total],['记录',total+'−2500＝'+number(d)+'（克）']],
    bottom:extra?'在 0 两边，左边少 30 克，右边多 65 克。合起来相差 95 克。':
     d===0?'正好一样重，记录为 0。箱子仍有 2500 克。':'比标准'+(d<0?'轻':'重')+' '+Math.abs(d)+' 克，记作 '+signed(d)+' 克。',
    tip:'秤显示整箱有多重。记录只写比 2500 克多了多少或少了多少。'}
  }
 },
 {title:'从零下到零上，升了几度？',place:'雪地温度计',action:'上下拖动温度计',label:'终温',min:-3,max:3,step:1,start:3,route:[-3,0,3],
  stops:[[-3,'零下 3 度'],[0,'到达零度'],[3,'零上 3 度']],toggle:['把升温分两段看','合起来看'],value:v=>number(v)+' ℃',
  calc(end,extra){
   const below=3+Math.min(end,0),above=Math.max(end,0),rise=below+above;
   return {end,below,above,rise,live:'升温 '+rise+' ℃',
    rows:extra?[['零下这段',below+' ℃'],['零上这段',above+' ℃'],['一共',below+'＋'+above+'＝'+rise+'（℃）']]:
     [['起点','−3 ℃'],['终点',number(end)+' ℃'],['温差',number(end)+'−(−3)＝'+number(end)+'＋3＝'+rise]],
    bottom:end===3?'先从 −3 走到 0，再从 0 走到 3。两段各 3 格，一共上升 6 ℃。':
     end===0?'只到零度，已经走了 3 格。再向上拖，看看过了零度还有几格。':
     end<0?'温度还在零下。和起点相比，已经往上走了 '+rise+' 格。':'零下走过 3 格，零上又走了 '+above+' 格。',
    tip:'看原式 3−(−3)。外面的减号让你算温差，括号里的负号表示起点在零下。'}
  }
 },
 {title:'打车时，哪一段另收费？',place:'江边出租车',action:'左右拖动车子',label:'里程',min:1,max:9,step:1,start:5,route:[1,3,4,8],
  stops:[[1,'走 1 千米'],[3,'刚好 3 千米'],[4,'多走 1 千米'],[8,'走 8 千米']],toggle:['看看多算了哪段','看正确计价'],value:v=>v+' 千米',
  calc(km,extra){
   const over=Math.max(0,km-3),fare=(80+24*over)/10,wrong=(80+24*km)/10;
   return {km,over,fare,wrong,live:'车费 '+number(fare)+' 元',
    rows:[['起步','前 3 千米共 8 元'],['超出',km>3?km+'−3＝'+over+'（千米）':'还没超过 3 千米'],['实付',over?'8＋2.4×'+over+'＝'+number(fare)+'（元）':'8 元']],
    bottom:extra?'误写 8＋2.4x，会把起步段里的 '+Math.min(3,km)+' 千米再算一遍，多付 '+number(wrong-fare)+' 元。':km>3?'把总里程换成 x，超过的那段就是 x−3。车费为 8＋2.4(x−3) 元。':'先看起步范围。行程没超过 3 千米，只付 8 元。原题问的是超过 3 千米的情况。',
    tip:'起步价已经包含前 3 千米。2.4 只乘超过 3 千米的那段路程。'}
  }
 },
 {title:'两个纸盒，一共用多少纸？',place:'书桌上的纸盒',action:'拖开纸盒，找成对的面',label:'拆开程度',min:0,max:100,step:1,start:18,route:[0,48,100],
  stops:[[0,'上下 · ab'],[1,'左右 · bc'],[2,'前后 · ca'],[3,'看六面']],toggle:['看大盒每面怎么算','合并两盒的用纸'],value:v=>v+'%',
  calc(gap,extra,pair){
   const factor=[3,4,3],key=['ab','bc','ca'],size=['长 × 宽','宽 × 高','高 × 长'];
   const rows=extra?[['上下','1.5a × 2b ＝ 3ab'],['左右','2b × 2c ＝ 4bc'],['前后','2c × 1.5a ＝ 3ca']]:
    key.map((x,i)=>[['上下','左右','前后'][i],'2'+x+'＋'+2*factor[i]+x+'＝'+(2+2*factor[i])+x]);
   return {gap,pair,live:extra?'大盒的单个面':'小盒 ＋ 大盒',rows,
    bottom:extra?(pair===3?'这些都是一个面的面积。每种面有两个。':size[pair]+' 得到一个面的面积。这组面有两张，大盒要用 '+2*factor[pair]+key[pair]+'。'):
      '两盒共用纸 8ab＋10bc＋8ca。'+(pair===3?'三组里每组都有两个相对的面。':'亮着的是两个盒子的'+['上下','左右','前后'][pair]+'四个面。'),
    tip:'相对的两个面一样大。只算一张，会少一半。大盒的三种面积也没有都变成同一个倍数。'}
  }
 },
 {title:'船能正好开回来吗？',place:'江上往返',action:'调好船速，点试航',label:'静水速度',min:6,max:18,step:1,start:12,route:[9,12,18,15],
  stops:[[9,'试 9'],[12,'试 12'],[15,'试 15'],[18,'试 18']],toggle:['看方程怎么解','回到试航'],value:v=>v+' 千米/时',
  calc(x,extra){
   const down=2*(x+3),up=3*(x-3),gap=down-up;
   return {x,down,up,gap,live:gap===0?'正好回到码头':(gap>0?'还差 ':'多走 ')+Math.abs(gap)+' 千米',
    rows:extra?[['同路程','2(x＋3)＝3(x−3)'],['展开','2x＋6＝3x−9'],['解出','x＝6＋9＝15']]:
     [['顺水','2×('+x+'＋3)＝'+down+' 千米'],['逆水','3×('+x+'−3)＝'+up+' 千米'],['比较',down+(gap===0?'＝':gap>0?'＞':'＜')+up]],
    bottom:extra?'设静水速度为 x 千米/时。把 15 代回去，两程都是 36 千米。':gap===0?'两程都是 36 千米。顺水用 2 小时，逆水用 3 小时，正好回到出发点。':'顺水走 2 小时，逆水走 3 小时。'+(gap>0?'还没回到码头，试着提高静水速度。':'已经越过码头，试着调低静水速度。'),
    tip:'顺着水，速度加 3。逆着水，速度减 3。相等的是两段路程，时间不同。'}
  }
 },
 {title:'三点半，为什么不是直角？',place:'书桌上的钟',action:'拖动长针，从 3 点拨到 3 点半',label:'时间',min:0,max:30,step:1,start:30,route:[0,15,30],
  stops:[[0,'3:00'],[15,'3:15'],[30,'3:30']],toggle:['假如时针停在 3','看真实的时针'],value:v=>'3:'+two(v),
  calc(m,extra){
   const h=90+m*.5,minute=m*6,angle=Math.abs(minute-h),still=Math.abs(minute-90);
   return {m,h,minute,angle,still,live:'夹角 '+number(angle)+'°',
    rows:[['分针',m+'×6°＝'+minute+'°'],['时针','90°＋'+m+'×0.5°＝'+number(h)+'°'],['夹角',number(Math.max(minute,h))+'°−'+number(Math.min(minute,h))+'°＝'+number(angle)+'°']],
    bottom:extra?'假设时针不走，夹角是 '+number(still)+'°。实际时针已从 3 走了 '+number(m*.5)+'°，真实夹角是 '+number(angle)+'°。':
     m===30?'从 3 到 6 有三大格。时针已经走了半格，两针只差两格半，正好 75°。':
     '都从 12 点方向顺时针量。每过 1 分钟，长针转 6°，短针也会转 0.5°。',
    tip:'短针一小时走一大格，每分钟走 30°÷60＝0.5°。三点半时，它已走过半格。'}
  }
 }
];
return {models,signed,number,two}
})();
