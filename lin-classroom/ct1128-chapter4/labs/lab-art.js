/* 第四章 · 整式实验室 场景绘制：沿用「生活里的数学」浅色调色板与手绘 SVG 风格 */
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
/* 点选四张答题卡：左上角留场景由调用者先画 */
function pick4(t,c,x0,y0,w,h,gap){
 const p=(typeof c.p==='number')?c.p:-1;let s='';
 t.options.forEach((o,k)=>{const x=x0+(k%2)*(w+gap),y=y0+Math.floor(k/2)*(h+gap);
  const ok=(p===k&&k===t.answer),bad=(p===k&&k!==t.answer);
  s+=rect(x,y,w,h,ok?'#bff2df':(bad?'#ffd8c8':'#fffef9'),16,ok?'#2fa27f':(bad?'#c8553d':'#c9b48c'),2.8);
  s+=text(x+w/2,y+h*0.44,o.t,ink,34,820);
  s+=text(x+w/2,y+h*0.78,p===k?(ok?'选对了 ✓':o.cmp):(o.val?o.val:'点它试试'),p===k?(ok?'#0c6b57':'#9a3418'):'#7a6a4d',17,720);
 });return s;
}

/* 0 · 快递站圆柱纸箱（单项式） */
function s0(t,c){
 let s=rect(0,0,960,640,'#f2ead8')+rect(0,448,960,192,'#dcc9a3')+rect(60,130,300,360,gr('card'),18,'#c9b48c',3.2);
 s+=text(210,172,'圆柱形纸箱',ink,24,780);
 s+=oval(210,260,90,26,'#e9c48c','#8a5a2a',3)+rect(120,260,180,140,'#f3d7ae',0,'none',0)+path('M120 400 A90 26 0 0 0 300 400','#e9c48c','#8a5a2a',3);
 s+=line(236,264,330,264,'#2f7fa2',3)+text(300,240,'r','#1f4a7a',30,800);
 s+=line(330,270,330,396,'#2f7fa2',3)+text(360,336,'h','#1f4a7a',30,800,'start');
 s+=text(210,446,'体积 V ＝ πr²h',ink,28,820);
 s+=text(640,168,'πr²h 的系数和次数是？',ink,26,800,'start');
 s+=pick4(t,c,420,182,250,130,20);
 return s;
}

/* 1 · 购物小票（多项式项） */
function s1(t,c){
 let s=rect(0,0,960,640,'#f4ecd8')+rect(0,448,960,192,'#dcc9a3')+rect(56,130,330,400,'#fffdf4',16,'#c9b48c',3);
 s+=text(220,176,'购物小票',ink,26,800)+line(80,196,362,196,'#dcc9a3',3);
 s+=text(90,246,'笔 3 元/支 × a 支','#153936',22,720,'start')+text(360,246,'3a','#8a4a16',26,820,'end');
 s+=text(90,300,'本子 2 元/本 × b 本','#153936',22,720,'start')+text(360,300,'2b','#8a4a16',26,820,'end');
 s+=text(90,354,'袋子','#153936',22,720,'start')+text(360,354,'5','#8a4a16',26,820,'end');
 s+=line(80,376,362,376,'#dcc9a3',2.4);
 s+=text(90,426,'合计  3a＋2b＋5','#153936',26,820,'start');
 s+=text(90,480,'有几项？常数项？',ink,22,760,'start');
 s+=pick4(t,c,420,182,250,130,20);
 return s;
}

/* 2 · 整式分一分 */
function s2(t,c){
 let s=rect(0,0,960,640,'#f4ecd8')+rect(0,448,960,192,'#dcc9a3');
 s+=rect(60,140,320,340,gr('card'),18,'#c9b48c',3.2);
 s+=text(220,190,'分一分',ink,28,820);
 s+=text(220,254,'单项式、多项式','#7a6a4d',24,760);
 s+=text(220,304,'统称 整式','#1d4a44',34,860);
 s+=text(220,372,'分母里没有字母',ink,22,740);
 s+=text(220,424,'才是整式', '#0c6b57',26,800);
 s+=text(680,168,'下面哪个式子是整式？',ink,26,800);
 s+=pick4(t,c,400,150,270,130,20);
 return s;
}

/* 3 · 木工房锯木板 */
function s3(t,c){
 let s=room()+rect(60,150,840,240,gr('card'),18,'#c9b48c',3.2);
 s+=text(480,190,'一块长 60 厘米的木板',ink,25,780);
 const L=700,x0=130;
 s+=rect(x0,260,L,64,'#e2c08c',8,'#8a5a2a',3);
 s+=rect(x0,260,Math.max(0,c.x*40),64,'#c9a068',8,'#8a5a2a',3);
 s+=rect(x0+L-Math.max(0,c.x*40),260,Math.max(0,c.x*40),64,'#c9a068',8,'#8a5a2a',3);
 s+=line(x0,250,x0,334,'#e2574c',3)+line(x0+L,250,x0+L,334,'#e2574c',3);
 s+=text(x0+40,354,'锯 '+c.x+' 厘米', '#b5452f',20,760,'start');
 s+=text(x0+L-40,354,'锯 '+c.x+' 厘米', '#b5452f',20,760,'end');
 s+=text(480,394,'剩下 '+fmt(c.l)+' 厘米（要等于 54 厘米）',c.eq?'#0c6b57':'#8a4a16',24,780);
 s+=rect(60,412,410,96,gr('card'),16,'#d8c9a6',2.4);
 s+=text(265,444,'剩下长度',ink,21,740)+text(265,486,'60−2×'+c.x+'＝'+fmt(c.l),ink,32,820);
 s+=rect(490,412,410,96,gr('card'),16,'#d8c9a6',2.4);
 s+=text(695,444,'要等于 54 厘米',ink,21,740)+text(695,486,c.eq?'60−2×3＝54 ✓':'60−2x＝54，x＝？',c.eq?'#0c6b57':'#8a4a16',32,820);
 return s;
}

/* 4 · 同类项分类卡 */
function s4(t,c){
 let s=rect(0,0,960,640,'#f4ecd8')+rect(0,448,960,192,'#dcc9a3');
 s+=rect(50,140,330,200,gr('card'),16,'#c9b48c',3.2);
 s+=text(215,180,'同类项',ink,30,820);
 s+=text(215,226,'字母相同','#153936',24,780);
 s+=text(215,268,'相同字母的指数也相同','#0c6b57',23,800);
 s+=text(215,312,'与系数、顺序无关','#7a6a4d',21,720);
 s+=rect(50,360,330,200,gr('card'),16,'#d8c9a6',2.4);
 s+=text(215,400,'哪一组是同类项？',ink,24,800);
 s+=text(215,450,'点下面一组试试','#7a6a4d',21,720);
 s+=pick4(t,c,400,150,265,130,20);
 return s;
}

/* 5 · 水果店 7 筐苹果 */
function s5(t,c){
 let s=room()+rect(60,136,400,400,gr('card'),18,'#c9b48c',3.2);
 s+=text(260,176,'刚到的 7 筐苹果',ink,25,780);
 for(let k=0;k<7;k++){const bx=90+(k%4)*88,by=210+Math.floor(k/4)*100;
  s+=rect(bx,by,72,64,'#d9b78a',8,'#8a5a2a',2.4);
  for(let j=0;j<3;j++)s+=oval(bx+16+j*20,by+16,10,10,'#e2574c','#8a2a1e',2);}
 s+=text(260,440,'每筐 x 个，7 筐是 7x 个',ink,24,760);
 s+=text(260,486,'另有散装 8 个',ink,24,760);
 s+=rect(500,150,410,150,gr('card'),18,'#d8c9a6',2.6);
 s+=text(705,190,'一共 29 个',ink,24,780);
 s+=text(705,258,'7×'+c.x+'＋8＝'+fmt(c.l)+' 个',c.eq?'#0c6b57':'#8a4a16',34,820);
 s+=rect(500,320,410,150,gr('card'),18,'#d8c9a6',2.6);
 s+=text(705,358,'每筐 x 个',ink,23,760);
 s+=text(705,416,'x ＝ '+c.x,'#1d4a44',44,860);
 s+=text(705,456,c.eq?'7×3＋8＝29 ✓':'比一比 29',c.eq?'#0c6b57':'#7a6a4d',21,760);
 return s;
}

/* 6 · 游乐园售票处 */
function s6(t,c){
 let s=skyline()+rect(0,440,960,200,'#e2d3b3')+rect(80,170,360,270,'#f2c94c',20,'#a87c1c',3.4)+path('M70 170 L260 110 L450 170 Z','#e2574c','#8a2a1e',3.4);
 s+=text(260,214,'售票处',ink,30,820)+rect(150,240,220,70,'#fff8ea',10,'#a87c1c',2.4)+text(260,280,'门票 x 元 / 人',ink,28,800);
 s+=text(260,360,'全家 4 人',ink,26,780)+text(260,410,'一共 140 元',ink,26,780);
 for(let k=0;k<3;k++){const x=520+k*130;s+=oval(x+40,330,26,26,'#ffd9b8','#b98a54',3)+rect(x+14,358,54,80,'#2f7fa2',12,'#1f5e6b',2.4);}
 s+=rect(500,460,420,110,gr('card'),18,'#d8c9a6',2.6);
 s+=text(710,500,'4×'+c.x+'＝'+fmt(c.l)+' 元',c.eq?'#0c6b57':'#8a4a16',38,820);
 s+=text(710,542,c.eq?'4×35＝140 ✓':'4x＝140，x＝？',c.eq?'#0c6b57':'#7a6a4d',23,760);
 return s;
}

/* 7 · 燃气账单去括号 */
function s7(t,c){
 let s=rect(0,0,960,640,'#f2ead8')+rect(0,448,960,192,'#dcc9a3')+rect(50,130,340,380,'#fffdf4',16,'#c9b48c',3);
 s+=text(220,176,'燃气有限公司',ink,26,800)+line(70,196,370,196,'#dcc9a3',3);
 s+=text(80,242,'基础费','#7a6a4d',22,720,'start')+text(360,242,'8 元','#153936',26,820,'end');
 s+=text(80,298,'用气 y 立方米（y＞3）','#7a6a4d',22,720,'start');
 s+=text(80,346,'超出部分每方 2.4 元','#7a6a4d',22,720,'start');
 s+=line(70,372,370,372,'#dcc9a3',2.4);
 s+=text(80,420,'8＋2.4(y−3)','#1d4a44',34,860,'start');
 s+=text(80,472,'化简后是？','#b5452f',24,760,'start');
 s+=text(690,162,'去括号再合并',ink,26,800)+pick4(t,c,420,182,250,130,20);
 return s;
}

/* 8 · 超市会员积分 */
function s8(t,c){
 let s=room()+rect(60,140,390,230,gr('card'),18,'#c9b48c',3.2);
 s+=text(255,180,'会员积分',ink,26,800)+text(255,234,'消费 1 元 ＝ 4 分','#153936',26,780);
 s+=text(255,290,'消费 a 元 → 4a 分','#0c6b57',28,800)+text(255,340,'兑换用掉 6 分','#b5452f',24,740);
 s+=rect(60,390,390,130,gr('card'),18,'#d8c9a6',2.6);
 s+=text(255,428,'本月还剩 34 分',ink,23,760)+text(255,486,'4×'+c.x+'−6＝'+fmt(c.l),c.eq?'#0c6b57':'#8a4a16',34,820);
 s+=rect(500,160,400,120,'#223f38',16,'#11251f',3)+text(700,205,'还剩 '+fmt(c.l)+' 分','#8ff0cf',34,820)+text(700,250,c.eq?'正好 34 分 ✓':'目标 34 分',c.eq?'#8ff0cf':'#ffd273',21,740);
 s+=rect(500,310,400,170,gr('card'),18,'#d8c9a6',2.6);
 s+=text(700,350,'消费金额 a',ink,23,760)+text(700,420,'a ＝ '+c.x+' 元','#1d4a44',46,860)+text(700,462,'4a−6＝34',ink,22,740);
 return s;
}

/* 9 · 文具店礼盒与彩带 */
function s9(t,c){
 let s=room()+rect(60,140,380,380,gr('card'),18,'#c9b48c',3.2);
 s+=text(250,178,'礼盒 40 元 / 个，彩带 5 元 / 条',ink,22,780);
 const n=Math.max(1,Math.min(4,c.x));
 for(let k=0;k<n;k++){const x=90+k*88;s+=rect(x,250,74,74,'#f3b0a0',10,'#8a2a1e',2.8)+rect(x+28,234,18,16,'#f6e3bf',4,'#8a2a1e',2.4)+line(x,287,x+74,287,'#e2574c',5);}
 s+=text(250,372,'礼盒 '+c.x+' 个 → 40×'+c.x+'＝'+fmt(40*c.x)+' 元',ink,23,760);
 s+=text(250,424,'彩带 6 条 → 5×6＝30 元',ink,23,760);
 s+=text(250,484,'合计 '+fmt(c.l)+' 元',c.eq?'#0c6b57':'#8a4a16',32,820);
 s+=rect(480,150,430,150,gr('card'),18,'#d8c9a6',2.6);
 s+=text(695,190,'一共花了 110 元',ink,24,780)+text(695,256,'40a＋30＝110',ink,38,820);
 s+=rect(480,320,430,170,gr('card'),18,'#d8c9a6',2.6);
 s+=text(695,360,'礼盒个数 a',ink,23,760)+text(695,430,'a ＝ '+c.x+' 个','#1d4a44',46,860)+text(695,472,c.eq?'40×2＋30＝110 ✓':'比一比 110',c.eq?'#0c6b57':'#7a6a4d',21,760);
 return s;
}

/* 10 · 数字谜：倒序数和 */
function s10(t,c){
 let s=rect(0,0,960,640,'#f4ecd8')+rect(0,448,960,192,'#dcc9a3')+rect(50,134,380,310,gr('card'),18,'#c9b48c',3.2);
 s+=text(240,176,'两位数：十位 a，个位 b',ink,24,780);
 s+=rect(90,202,150,96,'#ffd273',12,'#b9821c',2.6)+rect(250,202,150,96,'#bfe3ec',12,'#2f7fa2',2.6);
 s+=text(165,250,'a','#3a2a10',40,860)+text(325,250,'b','#1f4a5a',40,860);
 s+=text(240,336,'原数 ＝ 10a＋b','#1d4a44',30,820);
 s+=rect(90,362,150,56,'#bfe3ec',12,'#2f7fa2',2.6)+rect(250,362,150,56,'#ffd273',12,'#b9821c',2.6);
 s+=text(165,392,'b','#1f4a5a',30,860)+text(325,392,'a','#3a2a10',30,860);
 s+=text(240,432,'倒序数 ＝ 10b＋a','#7a6a4d',21,760);
 s+=rect(50,460,380,80,gr('card'),16,'#d8c9a6',2.4);
 s+=text(240,508,'两数相加，一定是？','#b5452f',26,820);
 s+=pick4(t,c,450,170,235,125,20);
 return s;
}

const SCENES=[s0,s1,s2,s3,s4,s5,s6,s7,s8,s9,s10];
const EQT=['πr²h 的系数和次数','3a＋2b＋5 的项','哪个是整式？','60−2x＝54','哪组是同类项？','7x＋8＝29','4x＝140','8＋2.4(y−3)＝？','4a−6＝34','40a＋30＝110','(10a＋b)＋(10b＋a)＝？'];
function art(i,t,c,extra){
 let body='';
 try{body=SCENES[i](t,c)}catch(e){}
 return '<svg viewBox="0 0 960 640" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" font-family="system-ui,Microsoft YaHei,sans-serif">'+defs+body+eqBand(EQT[i],c.live,c.eq)+rect(0,0,960,640,gr('topshade'))+'</svg>';
}
return {art};
})();
