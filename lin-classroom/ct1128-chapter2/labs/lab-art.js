/* 第二章 · 运算实验室 场景绘制：沿用「生活里的数学」浅色调色板与手绘 SVG 风格 */
window.LabArt=(()=>{
'use strict';
const ink='#153936',ever='#086251',white='#fffdf4',woodD='#7a5226';
const f=x=>Math.round(x*100)/100;
const group=(s,a)=>'<g '+a+'>'+s+'</g>';
const opacity=(s,k)=>group(s,'opacity="'+f(k)+'"');
const rect=(x,y,w,h,c,r=0,b='none',sw=2)=>'<rect x="'+f(x)+'" y="'+f(y)+'" width="'+f(w)+'" height="'+f(h)+'" rx="'+r+'" fill="'+c+'" stroke="'+b+'" stroke-width="'+sw+'"/>';
const oval=(x,y,rx,ry,c,b='none',w=2)=>'<ellipse cx="'+f(x)+'" cy="'+f(y)+'" rx="'+f(rx)+'" ry="'+f(ry)+'" fill="'+c+'" stroke="'+b+'" stroke-width="'+w+'"/>';
const path=(d,c,b='none',w=2,a='')=>'<path d="'+d+'" fill="'+c+'" stroke="'+b+'" stroke-width="'+w+'" stroke-linecap="round" stroke-linejoin="round" '+a+'/>';
const line=(x,y,X,Y,c,w=3,dash='')=>path('M'+f(x)+' '+f(y)+' L'+f(X)+' '+f(Y),'none',c,w,dash?'stroke-dasharray="'+dash+'"':'');
const text=(x,y,t,c=ink,size=32,weight=690,anchor='middle')=>'<text x="'+f(x)+'" y="'+f(y+size*.34)+'" fill="'+c+'" font-size="'+size+'" font-weight="'+weight+'" text-anchor="'+anchor+'">'+t+'</text>';
const gr=id=>'url(#'+id+')';
const stops=cs=>cs.map((c,i)=>'<stop offset="'+i/(cs.length-1)+'" stop-color="'+c+'"/>').join('');
const linear=(id,cs,x=0,y=1)=>'<linearGradient id="'+id+'" x2="'+x+'" y2="'+y+'">'+stops(cs)+'</linearGradient>';
const radial=(id,cs,x=.5,y=.5)=>'<radialGradient id="'+id+'" cx="'+x+'" cy="'+y+'" r=".72">'+stops(cs)+'</radialGradient>';
const defs='<defs>'+
 linear('card',['#fffefa','#fff4d6'])+linear('room',['#fffcf3','#f6edd9'],.4,1)+linear('floor',['#efdcba','#dcc28e'],0,1)+
 linear('mintg',['#d9fff0','#71d4b8','#3bb79f'],.85,.55)+linear('goldg',['#fff1ab','#ffcd73','#e99836'],.75,.55)+
 linear('woodg',['#e8bd84','#c98d4f','#a9713a'],0,1)+linear('wall',['#fdf6e6','#f3e6c9'],.4,1)+
 linear('road',['#d8d2c4','#bfb7a5'],0,1)+linear('field',['#d9f0c4','#a8d98a'],0,1)+linear('sky',['#e9f4ee','#d7ead9'],0,1)+
 radial('shade',['#22100188','#210d0000'])+
 '<linearGradient id="topshade" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#071716" stop-opacity=".55"/><stop offset=".15" stop-color="#071716" stop-opacity="0"/></linearGradient>'+
 '</defs>';
function card(x,y,w,label,kind='light',size=28,h=50){
 const K={light:[gr('card'),ink,white],dark:['#155047',white,'#3f7d70'],yellow:['#ffd273','#482705','#ffe9ac'],bad:['#ffe3d2','#8f2a17','#ffbfa0'],green:['#7fe9cd','#0d4a3c','#aeffef'],ice:['#c9eaff','#184869','#ebf8ff']}[kind]||[gr('card'),ink,white];
 return opacity(rect(x-w/2+1,y-h/2+6,w,h,'#351702',13),.22)+rect(x-w/2,y-h/2,w,h,K[0],13,K[2],2)+text(x,y-1,label,K[1],size);
}
const autow=(t,sz)=>Math.max(120,Math.round(String(t).length*sz*1.02)+44);
const shade=(x,y,w,h=18)=>oval(x,y,w,h,gr('shade'));
const eqBand=(eqText,live,ok,y=550)=>rect(170,y,620,86,gr('card'),20,'#d8c9a6',2)+opacity(rect(164,y+4,632,94,'#351702',22),.10)+text(480,y+30,eqText,ink,33,760)+rect(280,y+48,400,30,ok?'#bff2df':'#f6ecd2',15,ok?'#57b99b':'#dcc9a3',2)+text(480,y+63,live,ok?'#0c5546':'#7a5a1f',21,760);
const fmtNum=v=>{const r=Math.round(v*100)/100;return String(r).replace('-','−')};
function bandcard(y,label,kind,size,h){return card(480,y,autow(label,size||22),label,kind||'light',size||22,h||40)}
const nd=v=>String(v).replace('-','−');
const fmt=v=>String(Math.round(v*100)/100).replace('-','−');
function room(){return rect(0,0,960,640,gr('room'))+rect(0,432,960,208,gr('floor'))+line(0,432,960,432,'#d2b884',3)}
function skyline(){return rect(0,0,960,640,gr('sky'))+oval(842,168,44,44,'#ffe08a','#f0b94a',3)+rect(0,440,960,200,'#e9dcc0')}
function topbar(txt){return ''}
function box(x,y,w,h,c,l1,l2){let s=rect(x,y,w,h,c||gr('woodg'),10,woodD,2.4)+rect(x+6,y+10,w-12,8,'#ffffff40',4);if(l1)s+=text(x+w/2,y+h/2,l1,white,24,800);if(l2)s+=text(x+w/2,y+h-16,l2,'#fff4d9',16,700);return s}

/* 0 · 超市冷库出库单 */
function s0(t,c){
 let s=rect(0,0,960,640,'#e6f1f2')+rect(0,440,960,200,'#cfdfe1')+topbar('冷库 · 出库');
 s+=rect(60,150,330,360,gr('card'),18,'#9fb4b8',3.4);
 s+=text(225,192,'冷库出库单',ink,28,780);
 s+=line(90,216,360,216,'#b9c9cc',3);
 s+=text(100,258,'上午出库 5 箱',ink,23,720,'start');s+=text(350,258,'−5','#2c5a72',28,820,'end');
 s+=text(100,318,'下午变动 x 箱',ink,23,720,'start');s+=text(350,318,(c.x>0?'＋':'')+nd(c.x),'#b5452f',28,820,'end');
 s+=line(90,344,360,344,'#b9c9cc',2.4);
 s+=text(100,392,'两天共变化',ink,23,720,'start');s+=text(350,392,fmt(c.l)+' 箱',c.eq?'#0c6b57':'#8a4a16',30,820,'end');
 s+=text(225,452,'两天合计：−8 箱',ink,21,700);
 // 货架箱子
 s+=rect(470,384,430,26,gr('woodg'),8,woodD,2);
 for(let k=0;k<3;k++)s+=box(500+k*130,300,96,84,'#e8c48c','箱'+k,'出库');
 s+=rect(470,230,430,80,'#1d4a44',14,'#12332e',3);
 s+=text(685,258,'库存变化', '#cdeee3',20,720);
 s+=text(685,290,'下午 '+(c.x>0?'＋':'')+nd(c.x)+' 箱 → 共 '+fmt(c.l)+' 箱',c.eq?'#8ff0cf':'#ffd273',30,820);
 return s;
}

/* 1 · 文具店四笔账（点选） */
function s1(t,c){
 let s=room()+topbar('今日收款');
 s+=rect(50,136,420,384,gr('card'),18,'#c9b48c',3.4);
 s+=text(260,176,'校门口文具店 · 今日流水',ink,24,780);
 s+=line(80,200,440,200,'#dcc9a3',3);
 const rows=[['收入','＋16 元','#0c6b57'],['支出','−25 元','#b5452f'],['收入','＋24 元','#0c6b57'],['支出','−35 元','#b5452f']];
 rows.forEach((r,k)=>{const y=248+k*62;s+=text(100,y,r[0],ink,24,720,'start');s+=text(430,y,r[1],r[2],28,820,'end');s+=line(80,y+22,440,y+22,'#f0e6d2',2);});
 s+=text(260,496,'合计 ＝ ？',ink,26,780);
 const p=(typeof c.p==='number')?c.p:-1;
 t.options.forEach((o,k)=>{const y=150+k*98,ok=(p===k&&k===t.answer),bad=(p===k&&k!==t.answer);
  s+=rect(520,y,380,80,ok?'#bff2df':(bad?'#ffd8c8':'#fffef9'),16,ok?'#2fa27f':(bad?'#c8553d':'#d8c9a6'),2.6);
  s+=text(710,y+38,o.t,ink,34,800);
  s+=text(710,y+66,p===k?(ok?'同号凑整，选对了 ✓':o.cmp):'点它试试',p===k?(ok?'#0c6b57':'#9a3418'):'#7a6a4d',17,720);
 });
 return s;
}

/* 2 · 厨房冰箱温差 */
function s2(t,c){
 let s=room()+topbar('冰箱 · 温度');
 s+=rect(120,130,340,390,'#dfe9ec',24,'#9fb4b8',4);
 s+=line(120,320,460,320,'#9fb4b8',4)+rect(400,200,14,60,'#9fb4b8',6)+rect(400,360,14,60,'#9fb4b8',6);
 s+=text(290,196,'冷藏室','#1f5e6b',28,800)+text(290,256,'3℃','#1f6f8c',60,820);
 s+=text(290,380,'冷冻室','#1f5e6b',28,800)+text(290,444,'−3℃','#2c5a72',60,820);
 // 右侧温差尺
 s+=rect(540,150,370,150,gr('card'),18,'#d8c9a6',2.6);
 s+=text(725,190,'温差 x ＝ 冷藏室 − 冷冻室',ink,21,720);
 s+=text(725,256,'3 − '+c.x+' ＝ '+fmt(c.l)+'℃',c.eq?'#0c6b57':'#8a4a16',40,820);
 s+=rect(560,330,330,26,'#f1e5cb',13,'#dcc9a3',2);
 const w=Math.max(0,Math.min(330,c.x/12*330));
 s+=rect(560,330,w,26,c.eq?'#2fa27f':'#e0a24a',13);
 s+=text(560,382,'0℃',ink,18,700,'start')+text(890,382,'12℃',ink,18,700,'end');
 s+=text(725,428,'3 − x ＝ −3 时，温差对上',ink,20,720);
 return s;
}

/* 3 · 手机零钱账单 */
function s3(t,c){
 let s=room()+topbar('零钱账单');
 s+=rect(90,124,330,420,'#223f38',30,'#11251f',4);
 s+=rect(108,160,294,352,'#fffdf4',16,'#d8c9a6',2.4);
 s+=text(255,192,'零钱账单',ink,23,780);
 const rows=[['扣款','−20 元','#b5452f'],['收款','＋3 元','#0c6b57'],['退回','＋5 元','#0c6b57']];
 rows.forEach((r,k)=>{const y=232+k*50;s+=text(126,y,r[0],ink,21,720,'start');s+=text(384,y,r[1],r[2],24,820,'end');s+=line(120,y+16,390,y+16,'#f0e6d2',2);});
 s+=text(126,404,'最后扣款',ink,21,720,'start');s+=text(384,404,'−'+c.x+' 元','#b5452f',24,820,'end');
 s+=line(120,420,390,420,'#dcc9a3',2.4);
 s+=text(126,456,'合计变化',ink,21,720,'start');s+=text(384,456,fmt(c.l)+' 元',c.eq?'#0c6b57':'#8a4a16',24,820,'end');
 s+=rect(470,160,420,160,gr('card'),18,'#d8c9a6',2.6);
 s+=text(680,200,'前三笔：−20＋3＋5＝−12 元',ink,22,720);
 s+=text(680,262,'−12 − '+c.x+' ＝ '+fmt(c.l)+' 元',c.eq?'#0c6b57':'#8a4a16',38,820);
 s+=text(680,304,'账单合计要等于 −19 元',ink,19,700);
 s+=rect(470,350,420,150,gr('card'),18,'#d8c9a6',2.6);
 s+=text(680,388,'−20＋3＋5−x＝−19',ink,24,760);
 s+=text(680,436,'x ＝ ？',c.eq?'#0c6b57':'#7a6a4d',34,820);
 s+=text(680,478,c.eq?'−20＋3＋5−7＝−19 ✓':'再调一调最后一笔',c.eq?'#0c6b57':'#7a6a4d',20,720);
 return s;
}

/* 4 · 超市冷库每天降 9℃ */
function s4(t,c){
 let s=rect(0,0,960,640,'#e6f1f2')+rect(0,448,960,192,'#cfdfe1')+topbar('冷库温度表');
 s+=rect(80,140,250,370,'#dfe9ec',20,'#9fb4b8',4)+rect(232,180,18,300,'#b9d3d8',9);
 const tot=-9*c.x;
 const yTop=180+300-((tot+120)/120)*0?0:0;
 s+=text(205,186,'每天 −9℃',ink,22,720);
 s+=rect(130,236,224,40,'#223f38',10,'#11251f',2);
 s+=text(242,256,'累计 '+fmt(tot)+'℃',c.eq?'#8ff0cf':'#ffd273',30,820);
 // 日历
 s+=rect(400,150,500,150,gr('card'),18,'#d8c9a6',2.6);
 s+=text(470,200,'第',ink,24,720)+text(560,200,String(c.x),'#8a4a16',46,820)+text(650,200,'天',ink,24,720);
 s+=text(470,262,'(−9)×'+c.x+'＝'+fmt(tot)+'℃',c.eq?'#0c6b57':'#8a4a16',34,820);
 s+=rect(400,330,500,150,gr('card'),18,'#d8c9a6',2.6);
 s+=text(650,370,'目标：累计降温 −54℃',ink,24,760);
 s+=rect(440,400,420,30,'#f1e5cb',15,'#dcc9a3',2);
 s+=rect(440,400,Math.max(0,Math.min(420,(-tot)/54*420)),30,c.eq?'#2fa27f':'#e0a24a',15);
 s+=text(650,462,c.eq?'正好 −54℃ ✓':'还差 '+fmt(tot+54)+'℃',c.eq?'#0c6b57':'#7a6a4d',24,780);
 return s;
}

/* 5 · 裁缝铺长方形布条（倒数） */
function s5(t,c){
 let s=room()+topbar('周长布条');
 s+=rect(80,150,470,300,gr('card'),18,'#c9b48c',3);
 s+=text(315,190,'长 5 分米 × 宽 x 分米',ink,26,780);
 const wdt=Math.max(10,c.x*300);
 s+=rect(150,300,380,46,'#d9b3d0',8,'#8f5f86',2.4);
 s+=rect(150,260,380,90,'#f3d7ea',6,'#8f5f86',2.4);
 s+=rect(150,260,Math.max(14,c.x*380),90,'#a66aa0',6,'#6a3a64',2.4);
 s+=text(340,236,'长 ＝ 5 分米',ink,20,700);
 s+=text(340,378,'宽 x ＝ '+fmt(c.x)+' 分米',ink,22,760);
 s+=text(340,420,'面积 ＝ 5 × '+fmt(c.x)+' ＝ '+fmt(c.l)+' 平方分米',c.eq?'#0c6b57':'#8a4a16',24,780);
 s+=rect(590,150,320,260,gr('card'),18,'#d8c9a6',2.6);
 s+=text(750,190,'每块布条面积',ink,23,760);
 s+=text(750,260,fmt(c.l)+' 平方分米',c.eq?'#0c6b57':'#8a4a16',42,820);
 s+=text(750,316,'要求正好 1 平方分米',ink,20,720);
 s+=text(750,362,'5×x＝1 → x＝'+fmt(c.x),c.eq?'#0c6b57':'#7a6a4d',24,760);
 return s;
}

/* 6 · 物流仓库四张单据（点选） */
function s6(t,c){
 let s=rect(0,0,960,640,'#f2ead8')+rect(0,450,960,190,'#dcc9a3')+topbar('物流仓库');
 s+=rect(48,132,450,388,gr('card'),18,'#c9b48c',3.4);
 s+=text(273,172,'四张单据',ink,26,780);
 const boxes=[['−2','#f6b04a'],['3','#8fc9a8'],['−4','#f6b04a'],['−5','#f6b04a']];
 boxes.forEach((b,k)=>{const bx=110+(k%2)*200,by=222+Math.floor(k/2)*126;
  s+=rect(bx,by,150,92,b[1],12,'#8a5a16',2.6);s+=text(bx+75,by+46,b[0],'#3a2a10',44,820);});
 s+=text(273,462,'(−2)×3×(−4)×(−5)＝？',ink,26,780);
 const p=(typeof c.p==='number')?c.p:-1;
 t.options.forEach((o,k)=>{const y=142+k*102,ok=(p===k&&k===t.answer),bad=(p===k&&k!==t.answer);
  s+=rect(530,y,390,84,ok?'#bff2df':(bad?'#ffd8c8':'#fffef9'),16,ok?'#2fa27f':(bad?'#c8553d':'#d8c9a6'),2.6);
  s+=text(640,y+44,o.t,ink,38,820);
  s+=text(800,y+34,o.val||'',p===k?(ok?'#0c6b57':'#9a3418'):'#7a6a4d',19,740);
  s+=text(800,y+64,p===k?(ok?'积为负 ✓':o.cmp):'点它试试',p===k?(ok?'#0c6b57':'#9a3418'):'#7a6a4d',17,700);
 });
 return s;
}

/* 7 · 水库放水（除法） */
function s7(t,c){
 let s=skyline()+topbar('水库 · 水位');
 s+=rect(0,330,420,300,'#c9b48c')+path('M420 640 L420 380 L520 430 L560 640 Z','#b7a37f','#8a7a5c',3);
 s+=rect(0,400,440,240,'#7cc0d6')+path('M0 400 Q110 388 220 400 T440 400 L440 430 L0 430 Z','#a5dcec');
 s+=text(210,352,'水库水位标尺',ink,24,780);
 // 标尺
 s+=rect(540,130,26,380,'#fff8ea',10,'#b98a54',3);
 for(let k=0;k<=5;k++){const yy=150+k*70;s+=line(566,yy,592,yy,'#7a6a4d',2);s+=text(606,yy,(6.5-k*1.3).toFixed(1)+' m',ink,18,700,'start');}
 const drop=0.13*c.x, yy=150+Math.min(5,drop/6.5*5)*70;
 s+=rect(540,150,26,Math.max(0,Math.min(350,yy-150)),'#e2574c',8);
 s+=text(540,118,'水位下降 '+fmt(drop)+' 米',c.eq?'#0c6b57':'#8a4a16',26,780,'start');
 s+=rect(700,150,230,200,gr('card'),18,'#d8c9a6',2.6);
 s+=text(815,190,'放水天数',ink,22,720);
 s+=text(815,252,c.x+' 天',c.eq?'#0c6b57':'#8a4a16',52,820);
 s+=text(815,302,'每天 0.13 米',ink,20,700);
 return s;
}

/* 8 · 冷库温度曲线（点选分数化简） */
function s8(t,c){
 let s=rect(0,0,960,640,'#e6f1f2')+topbar('冷库温度曲线');
 s+=rect(46,132,450,392,gr('card'),18,'#9fb4b8',3.4);
 s+=text(271,172,'12 小时降温记录',ink,26,780);
 s+=line(90,412,460,412,'#7a8a80',3)+line(90,200,90,412,'#7a8a80',3);
 s+=path('M90 220 L460 400','none','#2f7fa2',5);
 s+=text(120,242,'0 h','#1f4e5e',18,700)+text(420,428,'12 h','#1f4e5e',18,700,'end');
 s+=text(240,300,'共降 45℃',ink,26,800);
 s+=text(271,470,'45 ÷ 12 ＝ 平均每小时降多少？',ink,22,760);
 const p=(typeof c.p==='number')?c.p:-1;
 t.options.forEach((o,k)=>{const y=140+k*100,ok=(p===k&&k===t.answer),bad=(p===k&&k!==t.answer);
  s+=rect(530,y,390,82,ok?'#bff2df':(bad?'#ffd8c8':'#fffef9'),16,ok?'#2fa27f':(bad?'#c8553d':'#d8c9a6'),2.6);
  s+=text(700,y+40,o.t,ink,34,820);
  s+=text(700,y+68,p===k?(ok?'同除以 3，选对了 ✓':o.cmp):'点它试试',p===k?(ok?'#0c6b57':'#9a3418'):'#7a6a4d',17,720);
 });
 return s;
}

/* 9 · 加油站油箱 */
function s9(t,c){
 let s=skyline()+rect(0,440,960,200,gr('road'))+topbar('自驾出发');
 s+=rect(70,170,420,250,'#fff8ea',20,'#b98a54',3.4)+path('M130 170 L130 130 L330 130 L360 170 Z','#cfe3ea','#8fa3a8',3);
 s+=oval(170,428,36,36,'#33413d','#1c2a26',3)+oval(410,428,36,36,'#33413d','#1c2a26',3);
 s+=text(280,218,'油箱 45 L',ink,28,800);
 s+=rect(110,240,340,42,'#e9dcc0',10,'#b98a54',2.4);
 const fuel=45-6*c.x;
 s+=rect(110,240,Math.max(0,Math.min(340,fuel/45*340)),42,fuel>=27?'#5fbf9a':'#e0a24a',10);
 s+=text(280,308,'已开 '+c.x+' 小时，每小时耗油 6 L',ink,22,740);
 s+=text(280,356,'剩余 '+fmt(fuel)+' L',c.eq?'#0c6b57':'#8a4a16',40,820);
 s+=rect(540,170,360,230,gr('card'),18,'#d8c9a6',2.6);
 s+=text(720,212,'耗油量',ink,23,760);
 s+=text(720,282,'6 × '+c.x+' ＝ '+fmt(6*c.x)+' L',ink,40,820);
 s+=text(720,340,'45 − '+fmt(6*c.x)+' ＝ '+fmt(fuel)+' L',c.eq?'#0c6b57':'#8a4a16',28,760);
 return s;
}

/* 10 · 教室折纸（乘方） */
function s10(t,c){
 let s=room()+topbar('折纸实验');
 s+=rect(80,150,400,380,gr('card'),18,'#c9b48c',3);
 s+=text(280,190,'一张纸反复对折',ink,26,780);
 const n=Math.max(1,c.x);const stack=Math.min(160,2*n*3+18);
 for(let k=0;k<Math.min(10,n);k++)s+=rect(170,460-k*10-stack/2,220,8,'#f3d9a4',2,'#b98a54',1.4);
 s+=text(280,380,'对折 '+c.x+' 次',ink,28,800);
 s+=text(280,496,'层数 ＝ 2 的 '+c.x+' 次方',ink,20,720);
 s+=rect(540,150,370,240,gr('card'),18,'#d8c9a6',2.6);
 s+=text(725,192,'层数',ink,23,760);
 s+=text(725,268,fmt(c.l)+' 层',c.eq?'#0c6b57':'#8a4a16',56,820);
 s+=text(725,330,'目标 64 层',ink,22,720);
 s+=text(725,376,'2×2×…（'+c.x+' 个 2）',ink,20,700);
 return s;
}

/* 11 · 游戏厅计分（点选） */
function s11(t,c){
 let s=rect(0,0,960,640,'#1d3a4a')+rect(0,470,960,170,'#13293a')+topbar('闯关计分');
 s+=rect(60,130,380,400,'#2a5a6b',20,'#12293a',4);
 s+=rect(84,156,332,250,'#0e2531',12,'#0a1a22',3);
 s+=text(250,204,'得分 ＝', '#bfe6f0',22,720);
 s+=text(250,254,'(−1)¹⁰×2', '#ffd273',34,820);
 s+=text(250,310,'＋(−2)³÷4', '#ffd273',34,820);
 s+=text(250,368,'＝ ？', '#8ff0cf',36,820);
 s+=rect(140,430,220,60,'#ffd273',12,'#b9821c',2)+text(250,460,'最后得分', '#3a2a10',26,820);
 const p=(typeof c.p==='number')?c.p:-1;
 t.options.forEach((o,k)=>{const y=140+k*102,ok=(p===k&&k===t.answer),bad=(p===k&&k!==t.answer);
  s+=rect(520,y,390,84,ok?'#8ff0cf':(bad?'#ffb9a0':'#fffef9'),16,ok?'#2fa27f':(bad?'#c8553d':'#d8c9a6'),2.6);
  s+=text(650,y+44,o.t,ok||bad?'#0c3b33':'#153936',36,820);
  s+=text(820,y+44,p===k?(ok?'选对了 ✓':o.cmp):'点它试试',p===k?(ok?'#0c5a4c':'#9a3418'):'#7a6a4d',18,740);
 });
 return s;
}

/* 12 · 天文馆光速屏（科学记数法） */
function s12(t,c){
 let s=rect(0,0,960,640,'#152b3a');
 for(let k=0;k<26;k++){const x=(k*137)%940+10,y=(k*89)%560+10;s+=oval(x,y,(k%3)+1.6,(k%3)+1.6,'#fff8ea');}
 s+=topbar('光速 · 天文馆');
 s+=rect(60,140,840,110,'#0e2531',16,'#2b5566',3);
 s+=text(480,196,'光每秒约走 300 000 000 米', '#eaf7fb',30,780);
 s+=rect(60,280,380,250,gr('card'),18,'#c9b48c',3);
 s+=text(250,322,'大约光速',ink,24,760);
 s+=text(250,398,'3×10ⁿ 米','#1f4e5e',46,820);
 s+=text(250,462,'n ＝ '+c.x,ink,28,760);
 s+=rect(470,280,430,250,gr('card'),18,'#c9b48c',3);
 s+=text(685,322,'3×10 的 '+c.x+' 次方',ink,24,760);
 s+=text(685,398,fmt(c.l),c.eq?'#0c6b57':'#8a4a16',42,820);
 s+=text(685,462,c.eq?'正好 300 000 000 ✓':'要等于 300 000 000',c.eq?'#0c6b57':'#7a6a4d',22,740);
 return s;
}

/* 13 · 快递驿站电子秤（点选近似数） */
function s13(t,c){
 let s=room()+topbar('快递电子秤');
 s+=rect(70,150,430,370,gr('card'),18,'#c9b48c',3);
 s+=rect(120,220,330,150,'#d9b78a',14,'#8a5a2a',3)+line(285,220,285,370,'#8a5a2a',3)+rect(255,284,60,24,'#f6e3bf',6,'#8a5a2a',2);
 s+=text(285,410,'包裹',ink,24,760);
 s+=rect(120,440,330,66,'#223f38',12,'#11251f',3)+text(285,474,'电子秤 1.804 kg','#8ff0cf',28,820);
 const p=(typeof c.p==='number')?c.p:-1;
 t.options.forEach((o,k)=>{const y=142+k*98,ok=(p===k&&k===t.answer),bad=(p===k&&k!==t.answer);
  s+=rect(540,y,380,80,ok?'#bff2df':(bad?'#ffd8c8':'#fffef9'),16,ok?'#2fa27f':(bad?'#c8553d':'#d8c9a6'),2.6);
  s+=text(690,y+38,o.t,ink,32,800);
  s+=text(690,y+66,p===k?(ok?o.cmp+' ✓':o.cmp):'点它试试',p===k?(ok?'#0c6b57':'#9a3418'):'#7a6a4d',16,700);
 });
 return s;
}

/* 14 · 三阶幻方（数学活动） */
function s14(t,c){
 let s=room()+topbar('九宫格');
 s+=rect(70,150,390,380,gr('card'),18,'#c9b48c',3.4);
 const g=[3,4,7,6,8,1,9,2,5]; // 0..8 -> 河图? use standard 洛书 8 1 6 / 3 5 7 / 4 9 2
 const lo=[8,1,6,3,5,7,4,9,2];
 lo.forEach((v,k)=>{const col=k%3,row=(k-col)/3;const cx=130+col*110,cy=200+row*110;
  s+=rect(cx,cy,96,96,v===5?'#ffd273':gr('card'),10,v===5?'#b9821c':'#c9b48c',2.4);
  s+=text(cx+48,cy+48,String(v),ink,40,820);});
 s+=text(265,158-0,'三阶幻方（洛书）',ink,20,700);
 s+=rect(510,150,400,150,gr('card'),18,'#d8c9a6',2.6);
 s+=text(710,190,'九个数：1＋2＋…＋9＝45',ink,24,760);
 s+=text(710,262,'每行和 x → 3×x ＝ '+fmt(c.l),c.eq?'#0c6b57':'#8a4a16',32,820);
 s+=rect(510,330,400,150,gr('card'),18,'#d8c9a6',2.6);
 s+=text(710,370,'每行的和',ink,23,760);
 s+=text(710,436,'x ＝ '+c.x,c.eq?'#0c6b57':'#8a4a16',44,820);
 s+=text(710,472,c.eq?'3×15＝45 ✓':'三行加起来要等于 45',c.eq?'#0c6b57':'#7a6a4d',19,720);
 return s;
}

const SCENES=[s0,s1,s2,s3,s4,s5,s6,s7,s8,s9,s10,s11,s12,s13,s14];
const EQT=['−5＋x＝−8','16＋(−25)＋24＋(−35)＝？','3−x＝−3','−12−x＝−19','(−9)×x＝−54','5x＝1','(−2)×3×(−4)×(−5)＝？','0.13x＝6.5','45÷12＝？','45−6x＝27','2^x＝64','(−1)¹⁰×2＋(−2)³÷4＝？','3×10ⁿ＝300000000','1.804≈？（精确到0.1）','3x＝45'];
function art(i,t,c,extra){
 let body='';
 try{body=SCENES[i](t,c)}catch(e){}
 return '<svg viewBox="0 0 960 640" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" font-family="system-ui,Microsoft YaHei,sans-serif">'+defs+body+eqBand(EQT[i],c.live,c.eq)+rect(0,0,960,640,gr('topshade'))+'</svg>';
}
return {art};
})();
