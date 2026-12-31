/* 第三章 · 代数式实验室 场景绘制：沿用「生活里的数学」浅色调色板与手绘 SVG 风格 */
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

/* 0 · 代数式书写（点选四张卡片） */
function s0(t,c){
 let s=rect(0,0,960,640,'#f4ecd8')+rect(0,448,960,192,'#dcc9a3')+rect(70,130,820,110,'#1d4a44',18,'#12332e',4);
 s+=text(480,178,'把「a 与 b 的和的 2 倍」写成代数式','#cdeee3',26,720);
 s+=text(480,218,'（数字写在括号前，省略乘号）','#8fc9b8',20,700);
 const p=(typeof c.p==='number')?c.p:-1;
 t.options.forEach((o,k)=>{const x=70+(k%2)*420,y=270+Math.floor(k/2)*150;
  const ok=(p===k&&k===t.answer),bad=(p===k&&k!==t.answer);
  s+=rect(x,y,390,124,ok?'#bff2df':(bad?'#ffd8c8':'#fffef9'),18,ok?'#2fa27f':(bad?'#c8553d':'#c9b48c'),3.2);
  s+=text(x+195,y+58,o.t,ink,48,820);
  s+=text(x+195,y+98,p===k?(ok?'规范 ✓':o.cmp):'点它试试',p===k?(ok?'#0c6b57':'#9a3418'):'#7a6a4d',18,720);
 });
 return s;
}

/* 1 · 出租车分段计费 */
function s1(t,c){
 let s=skyline()+rect(0,452,960,188,'#5b6a63')+rect(0,452,960,14,'#3f4d46');
 for(let k=0;k<8;k++)s+=rect(40+k*120,506,70,10,'#e9dcc0',4);
 s+=rect(90,250,340,170,'#f2c94c',26,'#a87c1c',3);
 s+=path('M150 250 L180 200 L340 200 L380 250 Z','#f7e08a','#a87c1c',3);
 s+=rect(160,300,110,54,'#cfe3ea',8,'#8a6a1c',2.4)+rect(290,300,90,54,'#cfe3ea',8,'#8a6a1c',2.4);
 s+=oval(170,424,34,34,'#2b3532','#111',3)+oval(360,424,34,34,'#2b3532','#111',3);
 s+=text(260,238,'出租车',ink,24,800);
 // 计价器
 s+=rect(470,140,420,300,gr('card'),18,'#c9b48c',3.4);
 s+=text(680,180,'计价器',ink,24,780);
 s+=text(510,232,'起步价（含 3 公里）：8 元',ink,21,720,'start');
 s+=text(510,280,'超出 '+fmt(c.x-3)+' 公里 × 2.4 元',ink,21,720,'start');
 s+=line(500,302,860,302,'#dcc9a3',2.4);
 s+=text(680,356,'8＋2.4×'+fmt(c.x-3)+'＝'+fmt(c.l)+' 元',c.eq?'#0c6b57':'#8a4a16',32,820);
 s+=text(680,410,'已付 22.4 元，里程 x ＝ '+fmt(c.x)+' 公里',ink,21,720);
 return s;
}

/* 2 · 代数式意义（点选） */
function s2(t,c){
 let s=rect(0,0,960,640,'#f4ecd8')+rect(0,448,960,192,'#dcc9a3');
 s+=rect(70,136,360,290,gr('card'),18,'#c9b48c',3.4);
 s+=text(250,186,'代数式',ink,24,760);
 s+=text(250,290,'3x−1', '#1d4a44',96,860);
 s+=text(250,370,'读一读它的意思',ink,21,720);
 s+=text(250,460,'先乘后减',ink,22,760);
 const p=(typeof c.p==='number')?c.p:-1;
 t.options.forEach((o,k)=>{const y=146+k*106,ok=(p===k&&k===t.answer),bad=(p===k&&k!==t.answer);
  s+=rect(470,y,440,88,ok?'#bff2df':(bad?'#ffd8c8':'#fffef9'),16,ok?'#2fa27f':(bad?'#c8553d':'#d8c9a6'),2.6);
  s+=text(690,y+40,o.t,ink,28,800);
  s+=text(690,y+70,p===k?(ok?'选对了 ✓':o.cmp):'点它试试',p===k?(ok?'#0c6b57':'#9a3418'):'#7a6a4d',17,720);
 });
 return s;
}

/* 3 · 村口修路（反比例） */
function s3(t,c){
 let s=skyline()+rect(0,440,960,200,'#cdbfa0')+rect(0,470,960,60,'#8f8a7e');
 for(let k=0;k<10;k++)s+=rect(60+k*90,494,44,10,'#f1e5cb',4);
 s+=rect(70,140,470,270,gr('card'),18,'#c9b48c',3.4);
 s+=text(90,184,'村口 · 60 米水泥路',ink,26,780,'start');
 s+=rect(110,230,390,34,'#e9dcc0',10,'#b98a54',2.4);
 const w=Math.max(0,Math.min(390,c.l/60*390));
 s+=rect(110,230,w,34,c.eq?'#2fa27f':'#e0a24a',10);
 s+=text(110,296,'已修 '+fmt(c.l)+' 米 / 60 米',ink,24,760,'start');
 s+=text(110,346,'每天修 5 米 × '+c.x+' 天',ink,23,740,'start');
 s+=text(110,392,c.eq?'12 天正好修完 ✓':'还差 '+fmt(60-c.l)+' 米',c.eq?'#0c6b57':'#8a4a16',24,780,'start');
 // 工人挖路
 s+=rect(600,250,300,150,'#d9c39a',14,'#8a7a5c',3);
 s+=rect(600,250,300,40,'#b9a37f',14,'#8a7a5c',3);
 s+=oval(690,330,26,26,'#ffd9b8','#b98a54',3)+rect(666,356,48,62,'#2f7fa2',10,'#1f5e6b',2.4);
 s+=line(714,380,780,320,'#8a5a2a',8)+path('M780 320 l30 -18 l10 12 z','#cfd6d9','#7a8a90',3);
 s+=text(750,490,'每天修 5 米，x 天修完',ink,22,760);
 s+=text(750,540,'x ＝ '+c.x+' 天',c.eq?'#0c6b57':'#8a4a16',34,820);
 return s;
}

/* 4 · 水果摊 */
function s4(t,c){
 let s=room()+rect(80,320,470,40,gr('woodg'),10,woodD,3);
 s+=rect(100,360,430,150,gr('card'),14,'#c9b48c',3);
 s+=text(315,400,'苹果 2 元 / 个　袋子 1 元',ink,24,780);
 s+=text(315,456,'买 '+c.x+' 个：2×'+c.x+'＋1＝'+fmt(c.l)+' 元',c.eq?'#0c6b57':'#8a4a16',30,820);
 for(let k=0;k<Math.max(1,c.x);k++)s+=oval(150+k*54,300,26,26,k%2?'#e2574c':'#d94a3b','#8a2a1e',2.4);
 s+=rect(590,150,320,200,gr('card'),18,'#d8c9a6',2.6);
 s+=text(750,190,'一共付了',ink,23,760);
 s+=text(750,262,'7 元', '#1d4a44',64,860);
 s+=text(750,318,'正好买几个？',ink,21,720);
 s+=text(750,400,'2x＋1＝7',ink,34,820);
 s+=text(750,452,'x ＝ '+c.x,c.eq?'#0c6b57':'#8a4a16',50,860);
 return s;
}

/* 5 · 三角板求高 */
function s5(t,c){
 let s=room()+rect(70,136,470,392,gr('card'),18,'#c9b48c',3.4);
 const A=[130,470],B=[490,470],C=[250,180];
 s+=path('M130 470 L490 470 L250 180 Z','#cfe9e2','#1f6f63',4);
 s+=line(250,180,250,470,'#e2574c',4);
 s+=line(130,470,250,470,'#b98a54',5)+text(190,504,'底 6 厘米',ink,24,780);
 s+=text(266,340,'高 x', '#b5452f',26,800,'start');
 s+=line(250,450,268,450,'#e2574c',2.4)+line(250,470,268,470,'#e2574c',2.4);
 s+=text(300,240,'面积 12 平方厘米',ink,24,780);
 s+=text(300,300,'6×x÷2＝12',ink,30,820);
 s+=text(560,170,'求高',ink,26,780,'start')+text(560,240,'S ＝ 底×高÷2',ink,26,760,'start');
 s+=text(560,306,'6×'+c.x+'÷2＝'+fmt(c.l),c.eq?'#0c6b57':'#8a4a16',32,820,'start');
 s+=text(560,372,'x ＝ '+c.x+' 厘米',c.eq?'#0c6b57':'#8a4a16',44,860,'start');
 s+=text(560,440,c.eq?'面积正好 12 ✓':'目标面积 12',c.eq?'#0c6b57':'#7a6a4d',24,760,'start');
 s+=text(560,500,'高 ＝ 面积×2÷底',ink,22,720,'start');
 return s;
}

/* 6 · 火柴棒规律（提升） */
function s6(t,c){
 let s=room()+rect(60,130,840,210,gr('card'),18,'#c9b48c',3.4);
 s+=text(480,168,'用小棒摆一排相连的正方形',ink,25,780);
 const n=Math.min(8,c.x),x0=90,base=300,sz=54;
 for(let k=0;k<n;k++){const x=x0+k*sz;
  s+=line(x,base-sz,x+sz,base-sz,'#b9821c',6)+line(x,base,x+sz,base,'#b9821c',6)+line(x,base-sz,x,base,'#b9821c',6);
  if(k===n-1)s+=line(x+sz,base-sz,x+sz,base,'#b9821c',6);}
 if(c.x>8)s+=text(x0+n*sz+50,base-20,'… 共 '+c.x+' 个','#7a6a4d',26,780,'start');
 s+=text(480,384,'1 个：4 根　每多 1 个多 3 根',ink,24,760);
 s+=rect(70,402,400,104,gr('card'),18,'#d8c9a6',2.6);
 s+=text(270,438,'x 个正方形用',ink,22,720);
 s+=text(270,486,'3x＋1 根', '#1d4a44',40,860);
 s+=rect(500,402,400,104,gr('card'),18,'#d8c9a6',2.6);
 s+=text(700,438,'用了 31 根：3×'+c.x+'＋1',ink,22,720);
 s+=text(700,486,'＝'+fmt(c.l)+' 根'+(c.eq?' ✓':''),c.eq?'#0c6b57':'#8a4a16',40,860);
 return s;
}

const SCENES=[s0,s1,s2,s3,s4,s5,s6];
const EQT=['2(a＋b)','8＋2.4(x−3)＝22.4','3x−1 表示？','5x＝60','2x＋1＝7','6x÷2＝12','3x＋1＝31'];
function art(i,t,c,extra){
 let body='';
 try{body=SCENES[i](t,c)}catch(e){}
 return '<svg viewBox="0 0 960 640" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" font-family="system-ui,Microsoft YaHei,sans-serif">'+defs+body+eqBand(EQT[i],c.live,c.eq)+rect(0,0,960,640,gr('topshade'))+'</svg>';
}
return {art};
})();
