/* 第一章 · 有理数实验室 场景绘制：沿用「生活里的数学」浅色调色板与手绘 SVG 风格 */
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
function topbar(txt){return rect(0,0,960,110,'#1d4a44')+rect(0,104,960,8,'#12332e')+text(920,56,txt,'#cdeee3',22,700,'end')}

/* 0 · 清晨气温：天气牌 + 温度计 */
function s0(t,c){
 let s=skyline();
 s+=rect(52,130,368,300,gr('card'),24,'#c9b48c',3);
 s+=text(236,172,'今日天气 · 惠州',ink,25,780);
 s+=line(84,198,388,198,'#dcc9a3',2.4);
 s+=text(236,254,'中午  '+c.r+'℃',ink,44,820);
 s+=text(236,324,'清晨  '+nd(c.x)+'℃',c.eq?'#0c6b57':'#8a4a16',42,820);
 s+=text(236,380,'清晨比中午低 8℃',ink,21,700);
 s+=text(236,414,'x ＋ 8 ＝ '+c.r,c.eq?'#0c6b57':'#7a6a4d',24,760);
 s+=rect(548,128,52,330,'#fff8ea',24,'#b98a54',3.4);
 s+=rect(565,168,18,276,'#ffe3d2',8);
 const y=444-((c.x+10)/20)*250;
 s+=rect(565,y,18,444-y,'#e2574c',8);
 s+=oval(574,452,30,30,'#e2574c','#9c3524',2.4);
 for(const v of [-10,-5,0,5,10]){const yy=444-((v+10)/20)*250;s+=line(604,yy,628,yy,'#7a6a4d',2);s+=text(650,yy,v>0?'+'+v:v,ink,18,700,'start');}
 s+=text(680,300,'温度计（℃）',ink,20,720,'start');
 s+=rect(680,336,220,92,gr('card'),16,'#d8c9a6',2.4);
 s+=text(790,364,'此刻 '+nd(c.x)+'℃ ＋ 8℃',ink,19,700);
 s+=text(790,402,'中午 '+fmt(c.x+8)+'℃',c.eq?'#0c6b57':'#8a4a16',30,820);
 return s;
}

/* 1 · 水果批发电子秤 */
function s1(t,c){
 let s=room()+topbar('标准筐 2500 g');
 s+=rect(150,380,430,34,gr('woodg'),10,woodD,2.4);
 s+=rect(200,290,150,90,gr('woodg'),10,woodD,2.4)+text(275,334,'橘子筐',white,24,780);
 s+=oval(240,290,18,18,'#f0a03a','#b05a1c',2)+oval(285,290,18,18,'#f0a03a','#b05a1c',2)+oval(262,270,18,18,'#f6b04a','#b05a1c',2);
 s+=rect(630,150,290,200,'#223f38',22,'#11251f',3);
 s+=text(775,186,'电子秤读数','#bfe6d8',21,720);
 s+=text(775,252,fmt(c.l)+' g',c.eq?'#8ff0cf':'#ffd273',54,820);
 s+=text(775,298,'标准 2500 g　记作 '+((c.x>0)?'＋':'')+nd(c.x)+' g','#bfe6d8',18,660);
 s+=bandcard(496,'2500＋('+nd(c.x)+')＝'+fmt(c.l)+' g　比一比 2470 g',c.eq?'green':'light',21,40);
 return s;
}

/* 2 · 超市冷冻柜货架（点选负分数） */
function s2(t,c){
 let s=room();
 const p=(typeof c.p==='number')?c.p:-1;
 // 冷冻柜体（三层玻璃门冷柜）
 s+=rect(40,146,560,346,'#e8f1f3',18,'#9fb4b8',4);
 s+=rect(52,158,536,20,'#cfdfe1',8,'#9fb4b8',2);
 s+=text(320,176,'超市冷冻柜 · 商品带着数卡','#1f4e5e',19,720);
 // 层板
 for(let k=0;k<3;k++){const y=246+k*84;s+=rect(60,y,520,10,'#cfdfe1',5,'#9fb4b8',2);}
 const hl=k=>(p===k&&k===t.answer)?'#2fa27f':((p===k)?'#c8553d':'#d8c9a6');
 // 第一层：冷冻水饺袋（−6）
 s+=rect(96,196,120,50,'#f3d7ae',8,'#8a5a2a',2.4)+text(156,228,'速冻水饺','#7a4a16',17,720);
 s+=rect(100,256,74,44,'#fffdf4',8,hl(0),3)+text(137,288,t.options[0].t,ink,30,820);
 // 第二层：矿泉水（0）+ 酸奶（3.2）
 s+=rect(300,198,40,48,'#cfe9f5',10,'#7fb3c8',2)+oval(320,194,12,9,'#9fd0e0','#7fb3c8',2);
 s+=text(320,246,'矿泉水','#1f4e5e',15,700);
 s+=rect(430,196,56,50,'#fdf3df',8,'#c8a04a',2)+text(458,228,'酸奶','#7a5a20',18,720);
 s+=rect(300,340,74,44,'#fffdf4',8,hl(1),3)+text(337,372,t.options[1].t,ink,30,820);
 s+=rect(430,340,74,44,'#fffdf4',8,hl(2),3)+text(467,372,t.options[2].t,ink,30,820);
 // 第三层：速冻汤圆（−5/2）
 s+=rect(120,282+82,130,50,'#eadcf0',8,'#8a5a8a',2.4)+text(185,362,'速冻汤圆','#5a3a5a',17,720);
 s+=rect(126,424,86,44,'#fffdf4',8,hl(3),3)+text(169,456,t.options[3].t,ink,28,820);
 // 冷气与右栏
 s+=text(320,484,'哪张数卡是负分数？看符号，再看类型',ink,20,700);
 s+=rect(636,146,288,110,gr('card'),16,'#c9b48c',2.6);
 s+=text(780,186,'冷柜里的四张数卡','#1f4e5e',22,760);
 s+=text(780,236,'点下面一张试试',ink,19,660);
 s+=rect(636,270,288,120,gr('card'),16,'#c9b48c',2.6);
 s+=text(780,306,'负整数：−6','#1f4e5e',21,740);
 s+=text(780,340,'整数：0　正分数：3.2',ink,19,660);
 s+=text(780,372,'负分数：−5/2',p===3?'#0c6b57':'#7a6a4d',21,780);
 return s;
}
/* 3 · 小区电梯到地下二层 */
function s3(t,c){
 let s=room()+topbar('0 层是地面');
 s+=rect(60,132,540,390,gr('wall'),18,'#c9b48c',3);
 s+=rect(110,156,240,342,'#c7d3d6',10,'#8fa3a8',3)+line(230,156,230,498,'#8fa3a8',3.4);
 const floor=3-c.x;
 s+=rect(400,160,170,96,'#20342f',14,'#10201c',3)+text(485,208,floor<0?'−'+(-floor):String(floor),'#ffd273',54,820);
 s+=text(485,286,'电梯楼层显示',ink,20,720);
 const btns=[[3,'3'],[2,'2'],[1,'1'],[0,'0'],[-1,'地下1'],[-2,'地下2']];
 btns.forEach((b,k)=>{const col=k%2,row=(k-col)/2;const bx=414+col*82,by=340+row*60;const on=(b[0]===floor);
  s+=oval(bx,by,25,25,on?'#ffd273':'#fff8ea',on?'#b9821c':'#c9b48c',2.4)+text(bx,by,b[1],ink,b[1].length>1?13:22,760);
 });
 s+=bandcard(512,'从 3 层下降 '+c.x+' 层：3−'+c.x+'＝'+fmt(floor)+' 层',c.eq?'green':'light',21,38);
 return s;
}

/* 4 · 马路边里程牌（数轴） */
function s4(t,c){
 let s=skyline()+topbar('岗亭 0 · 往东为正');
 s+=rect(0,360,960,280,gr('road'),0,'#b5ad9a',0);
 s+=line(60,440,900,440,'#6b6252',6);
 for(let k=-4;k<=5;k++){const X=480+k*76;s+=line(X,418,X,462,'#6b6252',3);s+=text(X,494,k>0?'+'+k:k,ink,21,720);}
 s+=oval(328,440,12,12,'#0f5a4c','#fff8ea',3);
 s+=text(328,382,'小明出发 −2',ink,20,780);
 s+=rect(624,346,150,44,gr('card'),10,'#2fa27f',2.4)+text(699,368,'公交站 +3',ink,20,780);
 s+=line(699,390,699,430,'#2fa27f',4);
 const wx=480+(-2+c.x)*76;
 s+=shade(wx,444,20,5);
 s+=group(oval(0,-18,11,11,'#e07a5f','#9c4a34',2)+path('M-14 20 Q-14 0 0 0 Q14 0 14 20 Z','#e07a5f','#9c4a34',2),'transform="translate('+f(wx)+' 440)"');
 s+=bandcard(516,'−2＋'+c.x+'＝'+fmt(-2+c.x)+' km　比一比 +3 km',c.eq?'green':'light',21,38);
 return s;
}

/* 5 · 家庭记账本（相反数） */
function s5(t,c){
 let s=room()+topbar('收入 ＋4 元');
 s+=rect(96,130,388,384,gr('card'),22,'#c9b48c',3);
 s+=text(290,172,'家庭记账本',ink,28,780);
 s+=line(126,200,454,200,'#dcc9a3',3);
 s+=text(136,254,'收入',ink,23,720,'start');s+=text(444,254,'＋4 元','#0c6b57',30,820,'end');
 s+=line(126,280,454,280,'#f0e6d2',2);
 s+=text(136,326,'这笔支出',ink,23,720,'start');s+=text(444,326,(c.x>0?'＋':'')+nd(c.x)+' 元','#b5452f',30,820,'end');
 s+=line(126,352,454,352,'#dcc9a3',3);
 s+=text(290,400,'−x ＝ 4 ?',ink,28,780);
 s+=text(290,446,'方向相反、金额相同 → 相反数',ink,17,660);
 s+=rect(530,140,356,250,gr('card'),20,'#d8c9a6',2.6);
 s+=text(708,188,'与 ＋4 元互为相反数',ink,23,780);
 s+=text(708,266,'−('+nd(c.x)+') ＝ '+fmt(-c.x),c.eq?'#0c6b57':'#8a4a16',46,820);
 s+=text(708,322,c.eq?'正好是 ＋4 元 ✓':'要让右边等于 ＋4',c.eq?'#0c6b57':'#7a6a4d',20,720);
 s+=bandcard(500,'−('+nd(c.x)+')＝'+fmt(-c.x)+' 元　比一比 ＋4 元',c.eq?'green':'light',21,38);
 return s;
}

/* 6 · 冷库大门与记录单（点选 −(−5)） */
function s6(t,c){
 let s=rect(0,0,960,640,'#dfeef2')+rect(0,452,960,188,'#c3d6da');
 // 冷库厚门
 s+=rect(56,150,340,300,'#cfdfe3',14,'#8fa3a8',4.4);
 s+=line(226,150,226,450,'#8fa3a8',3.4);
 s+=rect(196,286,60,16,'#8fa3a8',6,'#6b7f84',2)+rect(196,316,60,16,'#8fa3a8',6,'#6b7f84',2);
 s+=text(226,192,'冷 库','#1f4e5e',30,820);
 s+=rect(92,210,150,56,'#223f38',10,'#11251f',3)+text(167,248,'−18℃','#8ff0cf',30,820);
 s+=text(167,286,'库温显示屏',ink,17,660);
 // 门缝冷气
 s+=path('M120 452 q20 -18 8 -36 q-10 -16 4 -30','none','#ffffff',5);
 s+=path('M320 452 q-16 -20 -6 -38','none','#ffffff',5);
 // 墙上挂温度计
 s+=rect(420,170,40,190,'#fff8ea',12,'#b98a54',3)+rect(434,206,12,140,'#e2574c',5);
 s+=oval(440,368,20,20,'#e2574c','#9c3524',2.4);
 s+=text(440,152,'温度计',ink,17,660);
 // 剪贴板记录单
 s+=rect(500,160,220,290,'#d9b78a',10,'#8a5a2a',3);
 s+=rect(514,176,192,258,'#f8f2e0',4,'#c9b48c',2);
 s+=rect(560,148,100,32,'#b98a54',8,'#7a5226',2.4)+oval(610,164,10,10,'#7a5226','#fff8ea',2);
 s+=text(610,214,'温度记录单',ink,23,780);
 s+=line(540,236,680,236,'#dcc9a3',2);
 s+=text(610,300,'−(−5)℃',ink,44,820);
 s+=text(610,352,'记录员写的是多少度？',ink,19,700);
 s+=text(610,388,'两个负号，结果是什么？',ink,18,660);
 // 右侧选项
 const p=(typeof c.p==='number')?c.p:-1;
 t.options.forEach((o,k)=>{
  const y=142+k*104,ok=(p===k&&k===t.answer),bad=(p===k&&k!==t.answer);
  s+=rect(756,y,182,88,ok?'#bff2df':(bad?'#ffd8c8':'#fffef9'),16,ok?'#2fa27f':(bad?'#c8553d':'#d8c9a6'),2.6);
  s+=text(847,y+38,o.t,ink,32,820);
  s+=text(847,y+68,p===k?(ok?'负负得正 ✓':o.cmp):'点它试试',p===k?(ok?'#0c6b57':'#9a3418'):'#7a6a4d',15,700);
 });
 s+=text(847,560,'冷库门口：门缝冒冷气','#7a6a4d',16,640);
 return s;
}
/* 7 · 海边水下机器人（绝对值） */
function s7(t,c){
 let s=rect(0,0,960,640,'#d9eef5');
 s+=rect(0,478,960,162,'#1f6f8c')+rect(0,470,960,10,'#8fd3e6');
 s+=line(120,120,120,492,'#3b7a8c',4);
 for(const d of [0,-2,-4,-6,-8]){const yy=462+d*40;s+=line(104,yy,136,yy,'#3b7a8c',3);s+=text(160,yy,d+' m',ink,21,720,'start');}
 const pos=-6+c.x,py=462+pos*40;
 s+=group(rect(-52,-34,104,64,'#ffd273',16,'#8a5a16',3)+oval(16,-6,13,13,'#8fd3e6','#2c5a72',2.4)+path('M-52 0 L-88 -14 M-52 0 L-88 14','none','#8a5a16',4)+rect(-34,-46,22,12,'#e07a5f',3,'#9c4a34',2)+path('M52 0 L74 -12 M52 0 L74 12','none','#b9821c',4),'transform="translate(430 '+f(py)+')"');
 s+=text(640,142,'海面 0 m',ink,22,760);
 s+=rect(640,168,270,140,gr('card'),18,'#d8c9a6',2.4);
 s+=text(775,206,'现在位置',ink,21,720);
 s+=text(775,262,fmt(pos)+' m',c.eq?'#0c6b57':'#1f4e5e',48,820);
 s+=bandcard(510,'−6＋'+c.x+'＝'+fmt(pos)+' 米　比一比 0 米',c.eq?'green':'light',21,38);
 return s;
}

/* 8 · 冷链车与记录仪（点选 |m|＝10） */
function s8(t,c){
 let s=skyline()+rect(0,440,960,200,gr('road'));
 for(let k=0;k<9;k++)s+=rect(50+k*110,478,64,8,'#e9dcc0',4);
 const p=(typeof c.p==='number')?c.p:-1;
 // 顶部四张选项牌
 t.options.forEach((o,k)=>{const cx=136+k*232,ok=(p===k&&k===t.answer),bad=(p===k&&k!==t.answer);
  s+=rect(cx-102,132,204,72,ok?'#bff2df':(bad?'#ffd8c8':'#fffef9'),16,ok?'#2fa27f':(bad?'#c8553d':'#d8c9a6'),2.6);
  s+=text(cx,168,o.t,ink,32,820);
  s+=text(cx,196,p===k?(ok?'m＝−10 ✓':o.cmp):'点它试试',p===k?(ok?'#0c6b57':'#9a3418'):'#7a6a4d',16,700);
 });
 // 冷链车：车头
 s+=rect(60,268,110,150,'#e07a5f',12,'#9c4a34',3);
 s+=rect(74,282,82,52,'#cfe9f5',8,'#7fb3c8',2.4);
 s+=rect(84,376,60,30,'#33413d',6,'#1c2a26',2);
 // 厢体
 s+=rect(170,230,410,200,'#dfe9ec',10,'#8fa3a8',4);
 s+=line(196,250,196,410,'#c3d6da',2)+line(554,250,554,410,'#c3d6da',2);
 s+=text(375,330,'冷 链 运 输','#1f4e5e',40,820);
 s+=text(375,376,'冷冻配送 · 全程温控',ink,20,700);
 // 车顶制冷机组
 s+=rect(216,200,100,34,'#9fb4b8',8,'#6b7f84',3)+oval(266,217,12,12,'#6b7f84','#cfdfe1',2.4);
 // 车轮
 s+=oval(130,428,30,30,'#33413d','#1c2a26',3)+oval(300,428,30,30,'#33413d','#1c2a26',3)+oval(460,428,30,30,'#33413d','#1c2a26',3);
 // 车尾温度记录仪
 s+=rect(606,246,300,150,'#223f38',12,'#11251f',3);
 s+=text(756,282,'车厢温度记录仪','#bfe6d8',20,720);
 s+=text(756,336,'|m| ＝ 10 ℃',c.eq?'#8ff0cf':'#ffd273',36,820);
 s+=text(756,378,'记录：m 是负数','#ffd273',21,740);
 s+=text(480,502,'车顶的制冷机组一路把车厢冻住，记录仪记下温度 m℃',ink,20,700);
 return s;
}
/* 9 · 两座城市温度牌（温差） */
function s9(t,c){
 let s=skyline()+topbar('同一天 · 温差');
 s+=rect(56,126,384,296,gr('card'),20,'#c9b48c',3.4)+text(248,168,'哈尔滨',ink,32,800);
 s+=text(248,262,'−7℃','#2c5a72',66,820);
 s+=text(248,330,'今天 · 下雪',ink,20,700);
 s+=text(248,372,'−7 ＋ x ＝ 3',ink,22,760);
 s+=rect(520,126,384,296,gr('card'),20,'#c9b48c',3.4)+text(712,168,'广州',ink,32,800);
 s+=text(712,262,'3℃','#c95a2a',66,820);
 s+=text(712,330,'今天 · 晴',ink,20,700);
 s+=text(712,372,'现在调到 '+fmt(-7+c.x)+'℃',c.eq?'#0c6b57':'#7a6a4d',22,760);
 s+=bandcard(500,'−7＋'+c.x+'＝'+fmt(-7+c.x)+'℃　比一比 3℃',c.eq?'green':'light',21,38);
 return s;
}

/* 10 · 湖盆剖面（点选两个负数比较） */
function s10(t,c){
 let s=rect(0,0,960,640,gr('sky'));
 const p=(typeof c.p==='number')?c.p:-1;
 // 顶部四张海拔牌
 t.options.forEach((o,k)=>{const cx=136+k*232,ok=(p===k&&k===t.answer),bad=(p===k&&k!==t.answer);
  s+=rect(cx-102,130,204,74,ok?'#bff2df':(bad?'#ffd8c8':'#fffef9'),16,ok?'#2fa27f':(bad?'#c8553d':'#d8c9a6'),2.6);
  s+=text(cx,166,o.t,ink,32,820);
  s+=text(cx,196,p===k?(ok?'−154 大 ✓':o.cmp):'点它试试',p===k?(ok?'#0c6b57':'#9a3418'):'#7a6a4d',16,700);
 });
 // 海平面基准线
 const y0=250;
 s+=line(60,y0,900,y0,'#7a6a4d',3);
 s+=text(900,y0-12,'海平面 0 m','#7a6a4d',19,700,'end');
 // 左：艾丁湖（湖面 −154，比例 0.5px/m）
 const yA=y0+154*0.5;
 s+=path('M60 '+y0+' L120 270 L200 '+f(yA-26)+' L300 '+f(yA-26)+' L380 270 L420 '+y0+' L420 510 L60 510 Z','#dfe8d8','#a9bfae',3);
 s+=rect(200,yA,100,510-yA,'#9ed3d8');
 s+=path('M200 '+f(yA)+' q25 -8 50 0 t50 0','none','#e6f6f8',3);
 s+=text(250,f(yA+34),'艾丁湖','#1f4e5e',26,800);
 s+=text(250,f(yA+66),'海拔 −154 m',ink,24,800);
 // 右：死海（湖面 −430）
 const yD=y0+430*0.5;
 s+=path('M520 '+y0+' L560 280 L640 '+f(yD-30)+' L840 '+f(yD-30)+' L900 280 L940 '+y0+' L940 510 L520 510 Z','#d3e0cb','#a9bfae',3);
 s+=rect(640,yD,200,510-yD,'#7cbfd0');
 s+=path('M640 '+f(yD)+' q30 -9 60 0 t60 0 t60 0','none','#dff2f6',3);
 s+=text(740,f(yD+36),'死海','#1f4e5e',26,800);
 s+=text(740,f(yD+66),'海拔 −430 m',ink,24,800);
 // 中间地面标注
 s+=text(480,540,'湖面都比海平面低：哪个海拔更高？看绝对值',ink,20,700);
 s+=text(480,576,'−154 的绝对值小 → −154 更接近 0 → 海拔更高',p===0?'#0c6b57':'#7a6a4d',20,p===0?780:660);
 return s;
}
/* 11 · 教室里猜数（点选） */
function s11(t,c){
 let s=room();
 const p=(typeof c.p==='number')?c.p:-1;
 // 白板
 s+=rect(50,146,400,240,'#fffdf4',12,'#c9b48c',4);
 s+=line(80,186,420,186,'#dcc9a3',2.4);
 s+=text(250,178,'猜数游戏','#1f4e5e',22,780);
 s+=text(250,232,'猜 0 → “小了” → 答案＞0',ink,23,740);
 s+=text(250,286,'猜 25 → “大了” → 答案＜25',ink,23,740);
 s+=text(250,346,'0 ＜ 答案 ＜ 25','#0c6b57',32,820);
 // 白板支腿
 s+=line(110,386,90,470,'#b98a54',6)+line(390,386,410,470,'#b98a54',6);
 // 老师（举卡片，指向白板）
 s+=group(
  oval(0,-96,24,24,'#ffd9b8','#b98a54',2.4)+
  path('M-26 -70 L26 -70 L18 20 L-18 20 Z','#2f7fa2','#1f5e6b',2.4)+
  path('M-26 -62 L-64 -34','none','#2f7fa2',9)+
  path('M26 -62 L58 -70','none','#ffd9b8',9)+
  rect(38,-116,56,44,'#fffdf4',6,(p>=0&&p!==1)?'#c9b48c':'#c8553d',3)+
  text(66,-88,'？',ink,32,820)
  ,'transform="translate(560 300)"');
 s+=oval(614,176,20,15,'#ffffff','#c9b48c',2)+oval(634,154,26,18,'#ffffff','#c9b48c',2)+oval(660,128,34,22,'#ffffff','#c9b48c',2);
 s+=text(560,392,'老师心里想着那个数',ink,18,660);
 // 学生举手
 s+=group(
  oval(0,-70,20,20,'#ffd9b8','#b98a54',2.4)+
  path('M-22 -48 L22 -48 L16 26 L-16 26 Z','#e07a5f','#9c4a34',2.4)+
  path('M-14 -60 L-34 -98','none','#ffd9b8',7)
  ,'transform="translate(180 430)"');
 s+=group(
  oval(0,-70,20,20,'#ffd9b8','#b98a54',2.4)+
  path('M-22 -48 L22 -48 L16 26 L-16 26 Z','#8fc9a8','#5a9a7a',2.4)+
  path('M14 -60 L36 -96','none','#ffd9b8',7)
  ,'transform="translate(300 430)"');
 s+=text(240,486,'两个同学都想抢答',ink,17,640);
 // 右侧选项卡
 t.options.forEach((o,k)=>{const y=142+k*100,ok=(p===k&&k===t.answer),bad=(p===k&&k!==t.answer);
  s+=rect(700,y,238,84,ok?'#bff2df':(bad?'#ffd8c8':'#fffef9'),16,ok?'#2fa27f':(bad?'#c8553d':'#d8c9a6'),2.6);
  s+=text(819,y+38,o.t,ink,38,820);
  s+=text(819,y+66,p===k?(ok?'最大整数 ✓':o.cmp):'点它试试',p===k?(ok?'#0c6b57':'#9a3418'):'#7a6a4d',17,700);
 });
 s+=text(819,568,'“小了”抬高下限，“大了”压低上界','#7a6a4d',16,640);
 return s;
}
const SCENES=[s0,s1,s2,s3,s4,s5,s6,s7,s8,s9,s10,s11];
const EQT=['x＋8＝5','2500＋x＝2470','−6　0　3.2　−5/2','3−x＝−2','−2＋x＝3','−x＝4','−(−5)＝？','−6＋x＝0','|m|＝10，m＜0','−7＋x＝3','海拔：−154 m 与 −430 m','0＜答案＜25'];
function art(i,t,c,extra){
 let body='';
 try{body=SCENES[i](t,c)}catch(e){}
 return '<svg viewBox="0 0 960 640" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" font-family="system-ui,Microsoft YaHei,sans-serif">'+defs+body+eqBand(EQT[i],c.live,c.eq)+rect(0,0,960,640,gr('topshade'))+'</svg>';
}
return {art};
})();
