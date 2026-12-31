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

/* 2 · 超市数卡（点选） */
function s2(t,c){
 let s=room()+topbar('挑出负分数');
 const p=(typeof c.p==='number')?c.p:-1;
 t.options.forEach((o,k)=>{
  const cx=150+k*220,ok=(p===k&&k===t.answer),bad=(p===k&&k!==t.answer);
  s+=shade(cx,352,84,10);
  s+=rect(cx-80,184,160,164,gr('card'),16,ok?'#2fa27f':(bad?'#c8553d':'#d8c9a6'),3.4);
  s+=text(cx,266,o.t,ink,44,820);
  s+=text(cx,392,o.val,p===k?(ok?'#0c6b57':'#9a3418'):'#7a6a4d',20,740);
 });
 s+=bandcard(486,'先看符号，再看是整数还是分数',c.eq?'green':'light',22,40);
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

/* 6 · 冷库记录单（点选 −(−5)） */
function s6(t,c){
 let s=rect(0,0,960,640,'#dfeef2')+rect(0,444,960,196,'#c3d6da');
 s+=rect(46,124,474,396,gr('card'),18,'#9fb4b8',3.4);
 s+=text(283,166,'冷库温度记录单',ink,28,780);
 s+=line(76,192,486,192,'#b9c9cc',3);
 s+=text(283,254,'−(−5) ℃ ＝ ？',ink,48,820);
 s+=text(283,306,'记录员写的是多少度？',ink,21,700);
 s+=text(283,346,'两个负号，结果是什么？',ink,20,660);
 s+=text(283,410,'实际温度',ink,20,700);
 s+=text(283,466,c.eq?'5℃ ✓':'？℃',c.eq?'#0c6b57':'#7a6a4d',40,820);
 const p=(typeof c.p==='number')?c.p:-1;
 t.options.forEach((o,k)=>{
  const y=132+k*98,ok=(p===k&&k===t.answer),bad=(p===k&&k!==t.answer);
  s+=rect(556,y,350,76,ok?'#bff2df':(bad?'#ffd8c8':'#fffef9'),16,ok?'#2fa27f':(bad?'#c8553d':'#d8c9a6'),2.6);
  s+=text(731,y+31,o.t,ink,30,800);
  s+=text(731,y+59,p===k?(ok?'负负得正，选对了 ✓':o.cmp):'点它试试',p===k?(ok?'#0c6b57':'#9a3418'):'#7a6a4d',17,720);
 });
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

/* 8 · 冷链车温度记录仪（点选 |m|＝10） */
function s8(t,c){
 let s=skyline()+rect(0,432,960,208,gr('road'));
 s+=rect(56,170,420,230,'#fff8ea',16,'#b98a54',3.4);
 s+=text(266,216,'冷链运输车',ink,28,780);
 s+=rect(106,244,320,96,'#20342f',12,'#10201c',3);
 s+=text(266,292,'|m| ＝ 10 ℃',c.eq?'#8ff0cf':'#ffd273',42,820);
 s+=oval(146,404,34,34,'#33413d','#1c2a26',3)+oval(386,404,34,34,'#33413d','#1c2a26',3);
 s+=text(266,476,'记录：m 是负数',ink,22,740);
 s+=text(266,512,'温度计显示 m℃',ink,19,660);
 const p=(typeof c.p==='number')?c.p:-1;
 t.options.forEach((o,k)=>{
  const y=124+k*104,ok=(p===k&&k===t.answer),bad=(p===k&&k!==t.answer);
  s+=rect(530,y,380,86,ok?'#bff2df':(bad?'#ffd8c8':'#fffef9'),16,ok?'#2fa27f':(bad?'#c8553d':'#d8c9a6'),2.6);
  s+=text(622,y+44,o.t,ink,38,820);
  s+=text(742,y+34,o.val||'',p===k?(ok?'#0c6b57':'#9a3418'):'#7a6a4d',19,740);
  s+=text(742,y+64,p===k?(ok?'m＝−10 ✓':o.cmp):'点它试试',p===k?(ok?'#0c6b57':'#9a3418'):'#7a6a4d',17,700);
 });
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

/* 10 · 海拔牌（点选两个负数比较） */
function s10(t,c){
 let s=rect(0,0,960,640,gr('sky'));
 s+=path('M0 520 L0 320 L230 170 L420 340 L470 520 Z','#dfe8d8','#a9bfae',3);
 s+=path('M420 520 L640 290 L820 420 L960 330 L960 520 Z','#d3e0cb','#a9bfae',3);
 s+=rect(0,470,960,170,'#9ed3d8');
 s+=rect(70,236,300,98,gr('card'),16,'#c9b48c',2.6)+text(220,270,'艾丁湖','#1f4e5e',30,800)+text(220,310,'海拔 −154 m',ink,28,800);
 s+=rect(566,300,330,98,gr('card'),16,'#c9b48c',2.6)+text(731,334,'死海','#1f4e5e',30,800)+text(731,374,'海拔 −430 m',ink,28,800);
 s+=text(480,512,'哪个海拔更高？点一点下面的一张牌',ink,22,760);
 const p=(typeof c.p==='number')?c.p:-1;
 t.options.forEach((o,k)=>{const cx=120+k*240,ok=(p===k&&k===t.answer),bad=(p===k&&k!==t.answer);
  s+=rect(cx-100,134,200,72,ok?'#bff2df':(bad?'#ffd8c8':'#fffef9'),16,ok?'#2fa27f':(bad?'#c8553d':'#d8c9a6'),2.6);
  s+=text(cx,170,o.t,ink,32,820);
 });
 if(p>=0)s+=bandcard(516,t.options[p].cmp,p===t.answer?'green':'bad',21,36);
 return s;
}

/* 11 · 教室白板猜数游戏（点选） */
function s11(t,c){
 let s=room()+topbar('猜数游戏');
 s+=rect(46,126,540,388,gr('card'),18,'#b98a54',4.4);
 s+=text(316,172,'−50 ～ 50 的整数',ink,26,780);
 s+=text(316,236,'猜 0 → “小了” → 答案 ＞ 0',ink,24,740);
 s+=text(316,296,'猜 25 → “大了” → 答案 ＜ 25',ink,24,740);
 s+=text(316,368,'0 ＜ 答案 ＜ 25','#0c6b57',36,820);
 s+=text(316,430,'最大的整数是？',ink,24,760);
 s+=rect(46,468,540,48,'#9fb0a8',10,'#7a8a80',2);
 const p=(typeof c.p==='number')?c.p:-1;
 t.options.forEach((o,k)=>{const y=132+k*110,ok=(p===k&&k===t.answer),bad=(p===k&&k!==t.answer);
  s+=rect(632,y,296,86,ok?'#bff2df':(bad?'#ffd8c8':'#fffef9'),16,ok?'#2fa27f':(bad?'#c8553d':'#d8c9a6'),2.6);
  s+=text(780,y+36,o.t,ink,38,820);
  s+=text(780,y+66,p===k?(ok?'最大整数 ✓':o.cmp):'点它试试',p===k?(ok?'#0c6b57':'#9a3418'):'#7a6a4d',17,720);
 });
 if(p>=0)s+=bandcard(516,t.options[p].cmp,p===t.answer?'green':'bad',21,36);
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
