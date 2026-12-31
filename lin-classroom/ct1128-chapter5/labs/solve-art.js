/* 第五章 · 解方程实验室：12 个真实场景绘制（奶茶店 / 水果仓 / 仓库大秤 / 图书角 / 植树 / 文具店 / 果篮 / 花坛 / 食堂 / 菜地 / 上学路 / 修路工地）
   沿用「生活里的数学」的浅色调色板与手绘 SVG 风格 */
window.SolveArt=(()=>{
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
const EQT=['2x＋3＝11','3x−4＝8','4x＝2x＋6','3x＋20＝4x−25','4x−3＝2x＋5','7x−1＝4x＋8','3(x＋2)＝15','2(x＋x＋3)＝18','2x＋(x−3)＝21','x/2＋x/3＋5＝x','x/4−x/12＝1','4/12＋4/x＝1','3x−1＝8','5x−2x＋4＝16','0.8x＋0.5(x−1)＝4.7','18＋0.2(x−50)＝0.3x','哪一张是一元一次方程？','3(x−2)−2(x＋1)＝2','(2x−1)/3 − (x＋1)/2 ＝ 1'];

function room(){return rect(0,0,960,640,gr('room'))+rect(0,432,960,208,gr('floor'))+line(0,432,960,432,'#d2b884',3)}

/* ---------- 小道具 ---------- */
function cup(x,base,label){ // 奶茶杯
 let s=path('M'+(x-30)+' '+(base-86)+' L'+(x+30)+' '+(base-86)+' L'+(x+22)+' '+base+' L'+(x-22)+' '+base+' Z','#f7e3c2','#b98a54',2.4);
 s+=rect(x-34,base-98,68,14,'#fff8ea',6,'#b98a54',2.4);
 s+=line(x+14,base-100,x+26,base-128,'#d0574b',5);
 s+=oval(x,base-52,16,10,'#c98a4f',woodD,1.6);
 return s+text(x,base-16,label,ink,21,760);
}
function apple(x,y,r=12,c='#e46a4e'){return oval(x,y,r,r,c,'#9c3524',1.8)+line(x,y-r,x+3,y-r-6,'#6b4a25',2.4)}
function crate(x,y,w,label){
 return shade(x,y+34,w/2*0.9,10)+rect(x-w/2,y-30,w,60,gr('woodg'),8,woodD,2.2)+line(x-w/2+4,y-8,x+w/2-4,y-8,'#b0824e',2)+card(x,y-60,autow(label,21),label,'light',21,34);
}
function book(x,y,w,th,c){return rect(x-w/2,y-th/2,w,th,c,3,'#8d6b3f',1.6)+line(x-w/2+6,y-th/2+3,x-w/2+6,y+th/2-3,'#fff8ea',2)}
function sapling(x,y,s=1){return group(rect(-3,-22,6,22,'#8a5a26',2)+path('M0 -18 Q-20 -34 -6 -52 Q0 -34 0 -18Z','#5aa57f','#27704f',2)+path('M0 -20 Q20 -38 8 -56 Q2 -36 0 -20Z','#3f9d8a','#1f6350',2),'transform="translate('+f(x)+' '+f(y)+') scale('+s+')"');}
function notebook(x,y,s=1){return group(rect(-34,-24,68,48,'#f6b04a',5,'#b9791f',2)+rect(-34,-24,10,48,'#c9822a',4,'#8a5a16',1.6)+line(-16,-6,26,-6,'#fff8ea',2.4)+line(-16,8,18,8,'#fff8ea',2.4),'transform="translate('+f(x)+' '+f(y)+') scale('+s+')"');}
function person(x,y,c='#3f9d8a',k=1){return group(oval(0,-16,9,9,c,'#134b41',1.6)+path('M-12 16 Q-12 0 0 0 Q12 0 12 16 Z',c,'#134b41',1.6),'transform="translate('+f(x)+' '+f(y)+') scale('+k+')"');}
function cone(x,y){return path('M'+(x-13)+' '+y+' L'+x+' '+(y-26)+' L'+(x+13)+' '+y+' Z','#f08a3a','#b05a1c',2)+rect(x-16,y,32,7,'#c96a28',3,'#8a4a16',1.6)}
function melon(x,y,r,label,c='#7fbf6a'){let s=oval(x,y,r,r*0.92,c,'#3f7a3c',2)+path('M'+x+' '+(y-r*0.8)+' Q'+(x-r*0.5)+' '+y+' '+x+' '+(y+r*0.8),'none','#3f7a3c',2);if(label)s+=text(x,y,label,'#144018',Math.max(15,r*0.6),780);return s}
function bike(x,y,k=1){return group(oval(-26,0,16,16,'none','#2c5a72',3.4)+oval(26,0,16,16,'none','#2c5a72',3.4)+path('M-26 0 L-4 -20 L16 0 M-4 -20 L26 0 M-4 -20 L-12 -24','none','#2c5a72',3.4)+line(-22,-24,-2,-24,'#2c5a72',3.4),'transform="translate('+f(x)+' '+f(y)+') scale('+k+')"')}
function school(x,y,k=1){return group(rect(-70,-38,140,76,'#fff6e0',8,'#c9a36a',3)+path('M-80 -38 L0 -84 L80 -38 Z','#e07a5f','#9c4a34',3)+rect(-14,4,28,34,'#c98d4f',3,'#7a5226',2)+rect(-52,-4,30,24,'#bfe3ee',4,'#6aa6bd',2)+rect(22,-4,30,24,'#bfe3ee',4,'#6aa6bd',2),'transform="translate('+f(x)+' '+f(y)+') scale('+k+')"')}
function house(x,y,k=1){return group(rect(-56,-38,112,76,'#fbe7c2',8,'#b98a54',3)+path('M-66 -38 L0 -86 L66 -38 Z','#c06a4a','#8a3e2a',3)+rect(-16,0,30,38,'#8a5a26',3,'#5a3a16',2),'transform="translate('+f(x)+' '+f(y)+') scale('+k+')"')}

/* ---------- 1 · 奶茶店 ---------- */
function shop(t,c){
 let s=room();
 s+=rect(0,392,960,42,gr('woodg'),0,woodD,0)+line(0,392,960,392,woodD,2.4);
 s+=rect(66,150,236,92,'#2a4a43',14,'#17332c',3)+text(184,178,'奶茶 · 点单',white,22,760)+text(184,208,'中杯 1 杯？',white,17,620);
 s+=cup(268,392,'x 元')+cup(372,392,'x 元');
 s+=rect(486,238,158,74,'#fff8e8',14,'#c8a86c',2.4)+text(565,262,'配送费',ink,21,720)+text(565,290,'＋3 元','#a35a16',22,800);
 s+=shade(320,404,150,10);
 s+=rect(720,216,190,128,gr('card'),18,'#d8c9a6',2.4)+opacity(rect(724,222,190,130,'#351702',18),.10);
 s+=text(815,248,'一共付',ink,21,700)+text(815,300,c.r+' 元','#0d5a4a',46,820);
 s+=card(480,470,autow('2×'+c.x+'＋3＝'+c.l+' 元',23),'2×'+c.x+'＋3＝'+c.l+' 元','light',23,40);
 return s;
}
/* ---------- 2 · 水果店后仓（苹果） ---------- */
function apples(t,c){
 let s=room();
 s+=shade(310,398,270,16);
 s+=crate(170,340,120,'x 个')+crate(310,340,120,'x 个')+crate(450,340,120,'x 个');
 s+=text(310,400,'3 箱一样多',ink,21,700);
 for(let k=0;k<4;k++){s+=opacity(apple(626+k*30,250,12,'#d88a6a'),.55)}
 s+=card(670,206,160,'吃掉 4 个','yellow',21,34)+text(670,296,'－4',ink,26,760);
 s+=path('M760 250 L820 300','none',ever,4,'8 7')+path('M806 302 L822 312 L822 294Z',ever);
 s+=rect(760,330,170,96,gr('card'),16,'#d8c9a6',2.4)+text(845,356,'还剩',ink,21,700)+text(845,396,c.r+' 个','#0d5a4a',38,820);
 s+=card(480,470,autow('3×'+c.x+'−4＝'+c.l+' 个',22),'3×'+c.x+'−4＝'+c.l+' 个','light',22,38);
 return s;
}
/* ---------- 3 · 仓库大秤 ---------- */
function scale(t,c){
 const d=c.d,ang=Math.max(-7,Math.min(7,-d*0.6));
 const rad=ang*Math.PI/180,L=250,cx=480,cy=190;
 const lx=cx-L*Math.cos(rad),ly=cy-L*Math.sin(rad),rx=cx+L*Math.cos(rad),ry=cy+L*Math.sin(rad);
 let s=room();
 s+=shade(480,446,250,18);
 s+=rect(456,236,48,210,gr('woodg'),12,woodD,2)+rect(336,440,288,28,gr('woodg'),14,woodD,2);
 const pan=(ex,ey,n,extraW,val)=>{
  let o=line(ex-22,ey,ex-52,ey+74,'#8a6b3f',3)+line(ex+22,ey,ex+52,ey+74,'#8a6b3f',3);
  const py=ey+80;
  o+=path('M'+(ex-74)+' '+py+' Q'+ex+' '+(py+24)+' '+(ex+74)+' '+py+' Z','#e7b877',woodD,2)+oval(ex,py,74,9,'#f4cf9b',woodD,2);
  for(let k=0;k<n;k++){o+=rect(ex-40+k*42,py-66,42,58,gr('woodg'),5,woodD,1.8)+text(ex-19+k*42,py-36,'x',white,22,800)}
  if(extraW){o+=oval(ex+74,py-26,40,24,'#f0b25c','#8a5a16',2.4)+text(ex+74,py-27,'6 千克',ink,18,800)}
  o+=card(ex,py+40,150,'＝ '+val+' 千克','light',22,36);
  return o;
 };
 s+=pan(lx,ly,4,false,c.l)+pan(rx,ry,2,true,c.r);
 s+=group(rect(cx-L,cy-8,2*L,16,gr('woodg'),8,woodD,2)+oval(cx-L,cy,10,10,'#ffe6b0',woodD,2)+oval(cx+L,cy,10,10,'#ffe6b0',woodD,2),'transform="rotate('+f(ang)+' '+cx+' '+cy+')"');
 s+=oval(cx,cy,22,22,gr('goldg'),'#c68a2e',2)+text(cx,cy-1,'＝',ink,24,800);
 const tx=c.eq?'两边一样重，大秤正好平衡 ✓':'大秤歪了：'+(d>0?'左边重':'右边重');
 s+=card(480,498,autow(tx,22),tx,c.eq?'green':'bad',22,38);
 return s;
}
/* ---------- 4 · 教室图书角 ---------- */
function library(t,c){
 let s=room();
 /* 书架：两层横板 + 两侧立板 */
 s+=rect(56,132,848,16,gr('woodg'),4,woodD,2)+rect(56,218,848,14,gr('woodg'),4,woodD,2)+rect(56,300,848,16,gr('woodg'),4,woodD,2);
 s+=rect(56,132,16,184,gr('woodg'),4,woodD,2)+rect(888,132,16,184,gr('woodg'),4,woodD,2);
 for(let k=0;k<11;k++){s+=book(118+k*44,196,34,10+(k%3)*4,['#e07a5f','#7fb7c9','#e8b04a','#8fbf7f'][k%4])}
 for(let k=0;k<9;k++){s+=book(126+k*44,282,34,12+(k%2)*4,['#8fbf7f','#c98d4f','#7fb7c9'][k%3])}
 s+=text(852,168,'图书角',ink,22,760,'end');
 s+=card(270,376,320,'每人 3 本 → 还剩 20 本','ice',22,42);
 s+=card(690,376,320,'每人 4 本 → 还缺 25 本','yellow',22,42);
 for(let k=0;k<5;k++){s+=person(356+k*66,486,['#3f9d8a','#e7a233','#a86fd0','#4a8ad0','#e07a5f'][k],1.5)}
 s+=card(200,470,150,c.x+' 名同学','green',24,44);
 return s;
}
/* ---------- 5 · 植树的山坡 ---------- */
function hill(t,c){
 let s=rect(0,0,960,640,gr('sky'))+path('M0 360 Q240 236 480 330 Q720 420 960 300 L960 640 L0 640 Z',gr('field'),'#6aa85a',3);
 s+=path('M0 430 Q260 360 520 430 Q760 490 960 420 L960 640 L0 640 Z','#bfe3a1','#6aa85a',2);
 for(let k=0;k<8;k++){s+=sapling(126+k*74,486+(k%2)*10,0.9)}
 for(let k=0;k<6;k++){s+=sapling(190+k*86,530,0.82)}
 s+=card(300,192,320,'每人 4 棵 → 还差 3 棵','yellow',22,40);
 s+=card(668,192,320,'每人 2 棵 → 还多 5 棵','ice',22,40);
 s+=card(490,268,150,c.x+' 人参加','green',24,44);
 s+=text(760,300,'树苗一批',ink,20,700);
 return s;
}
/* ---------- 6 · 文具店 ---------- */
function stationery(t,c){
 let s=room();
 s+=rect(60,150,840,150,'#e8f1ee',14,'#a9c8be',2.4)+text(130,182,'文具区 · 笔记本',ink,20,720,'start');
 for(let k=0;k<7;k++){s+=notebook(160+k*56,244,0.78)}
 s+=card(250,392,300,'买 7 本 → 差 1 元','ice',22,42);
 s+=card(700,392,300,'买 4 本 → 剩 8 元','yellow',22,42);
 s+=rect(690,172,150,94,'#c06a4a',14,'#8a3e2a',2.6)+rect(820,200,26,36,'#e7b25c',8,'#8a5a16',2)+text(760,220,'小红的钱',white,20,720);
 s+=card(480,462,autoCap(c),'带的钱：7 本算 '+c.l+' 元 ｜ 4 本算 '+c.r+' 元','light',21,38);
 return s;
}
function autoCap(c){return Math.max(420,Math.round(('带的钱：7 本算 '+c.l+' 元 ｜ 4 本算 '+c.r+' 元').length*21*1.02)+44)}
/* ---------- 7 · 水果店果篮 ---------- */
function basket(t,c){
 let s=room();
 s+=shade(480,406,400,16);
 [230,480,730].forEach((x,k)=>{
  s+=path('M'+(x-92)+' 316 Q'+x+' 402 '+(x+92)+' 316 Z','#d9a45e',woodD,2.6);
  s+=line(x-92,316,x+92,316,woodD,3);
  s+=melon(x-4,268,34,'x');
  s+=melon(x-56,300,17,'1')+melon(x+50,300,17,'1');
  s+=text(x,340,'第 '+(k+1)+' 篮',ink,19,720);
 });
 s+=rect(770,150,170,108,gr('card'),16,'#d8c9a6',2.4)+text(855,180,'3 篮一共',ink,20,700)+text(855,226,'15 千克','#0d5a4a',32,820);
 s+=text(150,176,'每篮：1 个哈密瓜 x 千克',ink,20,720,'start')+text(150,204,'＋2 个 1 千克香瓜',ink,20,720,'start');
 s+=card(480,462,autoCap2(c),'每篮重 '+(c.x+2)+' 千克，3 篮合起来 '+c.l+' 千克','light',21,38);
 return s;
}
function autoCap2(c){return Math.max(380,Math.round(('每篮重 '+(c.x+2)+' 千克，3 篮合起来 '+c.l+' 千克').length*21*1.02)+44)}
/* ---------- 8 · 学校花坛 ---------- */
function garden(t,c){
 let s=room();
 const X=258,Y=196,W=420,H=Math.max(110,Math.min(230,90+c.x*36));
 s+=rect(X,Y,W,H,gr('field'),16,'#6aa85a',3.4);
 const nc=7,nr=Math.max(1,Math.min(3,Math.round(H/78)));
 for(let k=0;k<=12;k++){s+=line(X+k*(W/12),Y-14,X+k*(W/12),Y,'#8a5a26',4);s+=line(X+k*(W/12),Y+H,X+k*(W/12),Y+H+14,'#8a5a26',4)}
 for(let k=0;k<=8;k++){s+=line(X-14,Y+k*(H/8),X,Y+k*(H/8),'#8a5a26',4);s+=line(X+W,Y+k*(H/8),X+W+14,Y+k*(H/8),'#8a5a26',4)}
 s+=line(X-14,Y-14,X+W+14,Y-14,'#a9713a',5)+line(X-14,Y+H+14,X+W+14,Y+H+14,'#a9713a',5)+line(X-14,Y-14,X-14,Y+H+14,'#a9713a',5)+line(X+W+14,Y-14,X+W+14,Y+H+14,'#a9713a',5);
 for(let r=0;r<nr;r++){for(let k=0;k<nc;k++){
  const fx=X+38+k*((W-76)/(nc-1))+ (r%2?18:0), fy=Y+30+r*((H-56)/Math.max(1,nr-1||1)) + (nr===1?16:0);
  const fc=['#e07a5f','#f2b64a','#e8a0c8'][(k+r)%3];
  s+=oval(fx,fy,10,10,fc,'#8a4a2a',1.6)+oval(fx,fy,3.6,3.6,'#fff3c9');
 }}
 s+=text(X+W/2,Y+H+46,'宽 x ＝ '+c.x+' 米',ink,23,780);
 s+=text(X+W/2,Y-34,'长 x＋3 ＝ '+(c.x+3)+' 米',ink,23,780);
 s+=rect(718,206,196,118,gr('card'),16,'#d8c9a6',2.4)+text(816,238,'围一圈',ink,21,700)+text(816,282,'周长 18 米','#0d5a4a',29,820);
 return s;
}
/* ---------- 9 · 学校食堂 ---------- */
function canteen(t,c){
 let s=room();
 s+=rect(0,138,960,56,'#2a4a43',0,'#17332c',0)+text(480,166,'食堂窗口 · 今日套餐',white,24,760);
 const tray=(x,y,label,sub,kind)=>{
  let o=shade(x,y+44,92,12)+oval(x,y+4,96,38,'#fff8e8','#c8a86c',2.6)+oval(x,y-2,72,26,'#f1dfbd','#c8a86c',1.8);
  o+=card(x,y-62,autow(label,21),label,kind,21,36)+text(x,y+30,sub,ink,19,720);
  return o;
 };
 s+=tray(200,366,'甲套餐 x 元','× 2 份','yellow')+tray(410,366,'甲套餐 x 元','× 2 份','yellow');
 s+=tray(730,366,'乙套餐 x−3 元','× 1 份','ice');
 s+=rect(656,150,208,112,gr('card'),16,'#d8c9a6',2.4)+text(760,180,'一共付',ink,21,700)+text(760,226,'21 元','#0d5a4a',44,820);
 return s;
}
/* ---------- 10 · 河边的菜地 ---------- */
function field(t,c){
 let s=rect(0,0,960,640,gr('sky'))+rect(0,432,960,208,gr('floor'))+line(0,432,960,432,'#d2b884',3);
 const X=100,Y=212,W=760,H=140;
 const w1=W*0.5,w2=W/3,w3=W-w1-w2;
 s+=rect(X,Y,w1,H,'#f6c6b0',0,'#b9704e',2.4)+rect(X+w1,Y,w2,H,'#d7efac',0,'#6fa54a',2.4)+rect(X+w1+w2,Y,w3,H,'#ffe39b',0,'#c49a3a',2.4);
 s+=text(X+w1/2,Y-26,'番茄 1/2 ＝ '+fmtNum(c.x/2)+' 亩',ink,22,780);
 s+=text(X+w1+w2/2,Y-26,'黄瓜 1/3 ＝ '+fmtNum(c.x/3)+' 亩',ink,22,780);
 s+=text(X+w1+w2+w3/2,Y-26,'玉米 5 亩',ink,22,780);
 for(let k=0;k<4;k++){s+=sapling(X+50+k*76,Y+104,0.62)}
 for(let k=0;k<3;k++){s+=sapling(X+w1+40+k*66,Y+104,0.62)}
 s+=sapling(X+w1+w2+w3/2,Y+104,0.66)
 s+=card(480,436,autoCap3(c),'这块地一共 '+c.x+' 亩，三种作物合起来 '+fmtNum(c.l)+' 亩','light',20,38);
 return s;
}
function autoCap3(c){return Math.max(420,Math.round(('这块地一共 '+c.x+' 亩，三种作物合起来 '+fmtNum(c.l)+' 亩').length*20*1.02)+44)}
/* ---------- 11 · 上学路 ---------- */
function commute(t,c){
 let s=rect(0,0,960,640,gr('sky'))+rect(0,388,960,252,gr('floor'))+line(0,388,960,388,'#c9c0a6',3);
 s+=rect(0,300,960,96,gr('road'),0,'#9a917e',2.4);
 for(let k=0;k<12;k++){s+=rect(40+k*80,344,44,7,'#fff7e0',3)}
 s+=house(104,296,0.82)+school(856,292,0.86);
 s+=line(170,300,800,300,'#0d5a4a',3,'10 8');
 s+=card(480,232,270,'家到学校 x ＝ '+c.x+' 千米','yellow',22,38);
 s+=person(262,244,'#3f9d8a',1.0)+text(262,284,'步行 4 千米/时',ink,19,760);
 s+=bike(672,240,0.92)+text(672,284,'骑车 12 千米/时',ink,19,760);
 const tx='步行 '+fmtNum(c.x/4)+' 小时 · 骑车 '+fmtNum(c.x/12)+' 小时 · 相差 '+fmtNum(c.l)+' 小时';
 s+=card(480,432,autoCap4(tx),tx,'light',21,40);
 return s;
}
function autoCap4(tx){return Math.max(420,Math.round(tx.length*21*1.02)+44)}
/* ---------- 12 · 修路工地 ---------- */
function roadwork(t,c){
 let s=rect(0,0,960,640,gr('sky'))+rect(0,432,960,208,gr('floor'))+line(0,432,960,432,'#d2b884',3);
 const X=110,Y=236,W=740,H=96;
 s+=rect(X,Y,W,H,'#e9e1cf',16,'#a89a7e',2.8);
 const a=W*(1/3), b=Math.max(0,Math.min(W-a,W*(4/c.x)));
 s+=rect(X,Y,a,H,'#f0a85c',14,'#b9702a',2);
 s+=rect(X+a,Y,b,H,'#7fd2b4',14,'#2f8f6f',2);
 s+=line(X+a,Y,X+a,Y+H,'#7a4a20',3);
 s+=text(X+a/2,Y+H/2,'甲 4 天','#4a2a08',21,780);
 if(b>50)s+=text(X+a+b/2,Y+H/2,'乙 4 天','#083a2c',21,780);
 s+=rect(X,Y+H+16,W,10,'#cfc5ad',5,'#a89a7e',1.6);
 const done=Math.max(6,Math.min(W,W*c.l));
 s+=rect(X,Y+H+16,done,10,c.l>=1?'#2f8f6f':'#d8a23a',5,'none',0);
 s+=text(X,Y+H+50,'整条路 ＝ 1：甲做了 4/12 ＝ '+fmtNum(1/3)+'，乙做了 4/x ＝ '+fmtNum(4/c.x)+'，合起来 '+fmtNum(c.l),ink,20,720,'start');
 s+=cone(120,516)+cone(840,516);
 s+=card(480,158,autow('甲队单独 12 天，乙队单独 x ＝ '+c.x+' 天，合做 4 天修完',21),'甲队单独 12 天 · 乙队单独 x ＝ '+c.x+' 天 · 合做 4 天修完','dark',21,38);
 return s;
}

/* ---------- 13 · 验算台（方程的解，点选） ---------- */
function verify(t,c){
 let s=rect(0,0,960,640,gr('room'));
 /* 验算机 */
 s+=rect(300,206,360,110,gr('card'),20,'#d8c9a6',2.6);
 s+=text(480,238,'验 算 机',ink,20,700);
 s+=text(480,290,'3x − 1 ＝ 8',ink,44,820);
 /* 四个候选数卡片：没选时显示 ?，选了才把左边算出来 */
 const p=(typeof c.p==='number')?c.p:-1;
 t.options.forEach((o,k)=>{
  const cx=180+k*200, ok=(p===k&&p===t.answer), bad=(p===k&&p!==t.answer);
  s+=card(cx,372,150,o.t,bad?'bad':(ok?'green':'light'),26,52);
  const val=(p<0)?'左边 ＝ ？':('左边 ＝ '+o.val);
  s+=text(cx,424,val,ok?'#0c5546':(bad?'#9a3418':'#7a6a4d'),20,760);
  if(p===k)s+=text(cx,456,ok?'左边＝右边 ✓':'左边≠右边',ok?'#0c5546':'#9a3418',19,780);
 });
 s+=card(480,500,autow(p<0?'把数代进去，左边算出来和 8 比一比':(p===t.answer?'中间那张：代进去正好等于 8':'再试一张：代进去要让左边等于 8'),21),p<0?'把数代进去，左边算出来和 8 比一比':(p===t.answer?'中间那张：代进去正好等于 8':'再试一张：代进去要让左边等于 8'),p===t.answer?'green':'light',21,36);
 return s;
}
/* ---------- 14 · 文具店礼盒（合并同类项） ---------- */
function gifts(t,c){
 let s=room();
 s+=shade(480,404,360,16);
 /* 5 盒铅笔：前 3 盒留下，后 2 盒卖出（虚线） */
 for(let k=0;k<5;k++){
  const x=170+k*118, sold=k>=3;
  const g=rect(x-42,300,84,92,gr('woodg'),10,woodD,2.4)+rect(x-42,300,84,18,'#f6d7a6',6,woodD,1.8)+text(x,352,'x 支',sold?'#8a6a48':white,21,780);
  s+=sold?opacity(g,.38):g;
  if(sold)s+=line(x-34,310,x+34,382,'#9a5a3a',3.4);
 }
 s+=card(584,256,210,'卖出 2 盒（5x−2x）','bad',19,34);
 /* 4 支散装 */
 for(let k=0;k<4;k++){s+=rect(160+k*22,418,10,52,'#e7b25c',5,'#a9712a',1.6)+path('M'+(160+k*22)+' 418 L'+(165+k*22)+' 402 L'+(170+k*22)+' 418 Z','#e07a5f','#9a4a34',1.6)}
 s+=card(250,470,200,'散装 4 支 ＋4','yellow',20,36);
 s+=rect(736,214,200,120,gr('card'),18,'#d8c9a6',2.6)+text(836,244,'还剩',ink,20,700)+text(836,292,c.l+' 支','#0d5a4a',42,820);
 s+=card(480,196,autow('3 盒剩下的 ＋ 4 支散装 ＝ '+c.l+' 支（要 16 支）',20),'3 盒剩下的 ＋ 4 支散装 ＝ '+c.l+' 支（要 16 支）','light',20,34);
 return s;
}
/* ---------- 15 · 水果摊（小数分母） ---------- */
function fruitStand(t,c){
 let s=room();
 s+=shade(480,404,400,16);
 /* 苹果堆 0.8 千克 */
 s+=path('M120 286 Q210 396 300 286 Z','#d9a45e',woodD,2.6)+line(120,286,300,286,woodD,3);
 for(let k=0;k<6;k++){s+=apple(150+k*26,272-(k%2)*12,15,'#e46a4e')}
 s+=card(210,230,200,'苹果 0.8 千克','ice',21,38)+text(210,352,'x 元/千克 → 0.8x 元',ink,20,760);
 /* 橙子堆 0.5 千克 */
 s+=path('M660 286 Q750 396 840 286 Z','#d9a45e',woodD,2.6)+line(660,286,840,286,woodD,3);
 for(let k=0;k<5;k++){s+=oval(692+k*32,268-(k%2)*12,16,15,'#f0a03c','#a35a16',2)}
 s+=card(750,230,200,'橙子 0.5 千克','yellow',21,38)+text(750,352,'(x−1) 元/千克 → 0.5(x−1) 元',ink,19,760);
 /* 小票 */
 s+=rect(420,404,300,84,gr('card'),14,'#d8c9a6',2.4)+text(470,438,'合计',ink,20,700)+text(620,436,c.l+' 元','#0d5a4a',34,820);
 s+=text(480,196,'两种水果称一称，一共 4.7 元',ink,21,760);
 return s;
}
/* ---------- 16 · 营业厅（分段计费 / 方案比较） ---------- */
function telecom(t,c){
 let s=room();
 const plan=(x,w,title,tone,lines)=>{
  let o=card(x,186,w,title,tone,24,44);
  lines.forEach((ln,k)=>{o+=text(x,230+k*28,ln,ink,20,720)});
  return o;
 };
 s+=plan(268,380,'A 套餐','light',['月租 18 元 · 含 50 分钟','超出部分 0.2 元/分钟']);
 s+=plan(700,380,'B 套餐','yellow',['没有月租 · 0.3 元/分钟','打多少算多少']);
 const lx=268,ry=700;
 s+=rect(lx-140,300,280,96,gr('card'),16,'#d8c9a6',2.4)+text(lx,326,'A 花',ink,19,700)+text(lx,372,fmtNum(c.l)+' 元','#0d5a4a',36,820);
 s+=rect(ry-140,300,280,96,gr('card'),16,'#d8c9a6',2.4)+text(ry,326,'B 花',ink,19,700)+text(ry,372,fmtNum(c.r)+' 元','#0d5a4a',36,820);
 s+=oval(480,348,36,36,c.eq?gr('goldg'):'#efe6d0',c.eq?'#c68a2e':'#c8b48a',2.4)+text(480,348,c.eq?'＝':'?',ink,32,820);
 /* 通话分钟数条 */
 s+=rect(120,424,720,16,'#e2dfd3',8,'#cbbf9f',1.6);
 const w=Math.max(8,Math.round(720*(c.x-50)/70));
 s+=rect(120,424,w,16,c.eq?'#2f8f6f':'#d8a23a',8,'none',0);
 s+=text(480,462,'这个月通话 x ＝ '+c.x+' 分钟（A 含 50 分钟，超出的 '+Math.max(0,c.x-50)+' 分钟按 0.2 元算）',ink,20,720);
 s+=card(480,506,autow(c.eq?'两份套餐一样贵：都花 '+fmtNum(c.l)+' 元':(c.l>c.r?'B 套餐更便宜，分钟数调小一点':'A 套餐更便宜，分钟数调大一点'),21),c.eq?'两份套餐一样贵：都花 '+fmtNum(c.l)+' 元':(c.l>c.r?'B 套餐更便宜，分钟数调小一点':'A 套餐更便宜，分钟数调大一点'),c.eq?'green':'light',21,36);
 return s;
}


/* ---------- 17 · 数学游园会（一元一次方程概念辨析，点选） ---------- */
function concept(t,c){
 let s=room();
 const p=(typeof c.p==='number')?c.p:-1;
 s+=text(480,232,'游园会转盘：哪一张才是“一元一次方程”？',ink,22,760);
 t.options.forEach((o,k)=>{
  const cx=130+k*233, ok=(p===k&&p===t.answer), bad=(p===k&&p!==t.answer);
  s+=card(cx,320,202,o.t,bad?'bad':(ok?'green':'light'),27,88);
  if(p===k)s+=text(cx,392,ok?'✓ 就是它':'✗ '+o.tag,ok?'#0c5546':'#9a3418',21,780);
 });
 const msg=p<0?'三条一起看：一个未知数 · 次数是 1 · 整式方程':(p===t.answer?'三条全满足：2x＋3＝7 就是一元一次方程':'再挑一张：数一数未知数的个数、次数和分母');
 s+=card(480,478,autow(msg,21),msg,p===t.answer?'green':'light',21,38);
 return s;
}
/* ---------- 18 · 学校合唱节（括号前是减号） ---------- */
function chorus(t,c){
 let s=room();
 const a=c.x-2,b=c.x+1,A=3*a,B=2*b,ok=c.eq;
 s+=shade(480,438,430,14);
 s+=rect(48,236,424,190,gr('card'),16,'#d8c9a6',2.4);
 s+=text(260,262,'六年级 · 3 个班',ink,22,780);
 [148,260,372].forEach(x=>{s+=card(x,332,100,'('+fmtNum(a)+') 人','yellow',21,48)});
 s+=text(260,398,'3×'+fmtNum(a)+'＝'+A+' 人','#0d5a4a',24,820);
 s+=rect(492,236,424,190,gr('card'),16,'#d8c9a6',2.4);
 s+=text(704,262,'五年级 · 2 个班',ink,22,780);
 [630,778].forEach(x=>{s+=card(x,332,136,'('+b+') 人','ice',22,50)});
 s+=text(704,398,'2×'+b+'＝'+B+' 人','#184869',24,820);
 const msg=ok?('六年级 '+A+' 人，五年级 '+B+' 人，'+A+'−'+B+'＝2 人 ✓'):('六年级 '+A+' 人，五年级 '+B+' 人，相差 '+fmtNum(c.l)+' 人，'+(c.l>2?'比 2 人多':'不到 2 人'));
 s+=card(480,478,autow(msg,21),msg,ok?'green':'light',21,38);
 return s;
}
/* ---------- 19 · 零件车间（分子是多项式的去分母） ---------- */
function workshop(t,c){
 let s=room();
 const A=(2*c.x-1)/3,B=(c.x+1)/2,ok=c.eq;
 s+=shade(480,434,430,14);
 s+=rect(300,216,360,76,gr('card'),14,'#d8c9a6',2.4)+text(480,240,'订单总数',ink,20,720)+text(480,272,'x ＝ '+c.x+' 个','#0d5a4a',32,820);
 const machine=(x,title,formula,who,val,bg,bd,vc)=>{
  let o=rect(x-135,318,270,104,bg,16,bd,2.4);
  o+=text(x,344,title+' '+formula,ink,22,780);
  o+=text(x,388,who+' '+val+' 个',vc,26,820);
  return o;
 };
 s+=machine(245,'张师傅','(2x−1)/3','做了',fmtNum(A),'#dcece4','#7aa596','#0d5a4a');
 s+=machine(715,'李师傅','(x＋1)/2','做了',fmtNum(B),'#fdeccd','#c9a35c','#8a4a12');
 s+=oval(480,370,40,40,ok?gr('goldg'):'#efe6d0',ok?'#c68a2e':'#c8b48a',2.4)+text(480,370,ok?'＝':'?',ink,30,820);
 const msg=ok?('张师傅 '+fmtNum(A)+' 个，李师傅 '+fmtNum(B)+' 个，'+fmtNum(A)+'−'+fmtNum(B)+'＝1 个 ✓'):('张师傅比李师傅多 '+fmtNum(c.l)+' 个，'+(c.l>1?'比 1 个多':'不到 1 个'));
 s+=card(480,474,autow(msg,21),msg,ok?'green':'light',21,38);
 return s;
}

const SCENES=[shop,apples,scale,library,hill,stationery,basket,garden,canteen,field,commute,roadwork,verify,gifts,fruitStand,telecom,concept,chorus,workshop];
function art(i,t,c,extra){
 let body='';
 try{body=SCENES[i](t,c)}catch(e){body=''}
 return '<svg viewBox="0 0 960 640" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" font-family="system-ui,Microsoft YaHei,sans-serif">'+defs+body+eqBand(EQT[i],c.live,c.eq)+rect(0,0,960,640,gr('topshade'))+'</svg>';
}
return {art};
})();
