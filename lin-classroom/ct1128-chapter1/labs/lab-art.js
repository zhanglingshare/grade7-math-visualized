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
const photo=n=>'<image href="scenes/'+n+'" x="0" y="0" width="960" height="640" preserveAspectRatio="xMidYMid slice"/>';
const panel=(x,y,w,h,op,fill,edge)=>opacity(rect(x,y,w,h,fill||'#fffdf4',20,edge||'#d8c9a6',2.6),op||.93);

/* 0 · 清晨气温：窗台温度计（真实 3D 渲染） */
function s0(t,c){
 let s=photo('ch1_m0.jpg');
 s+=panel(556,132,376,232,.93);
 s+=text(744,168,'今日天气 · 惠州',ink,23,780);
 s+=text(744,224,'中午 '+c.r+'℃',ink,40,820);
 s+=text(744,286,'清晨 '+nd(c.x)+'℃',c.eq?'#0c6b57':'#8a4a16',40,820);
 s+=text(744,336,'清晨比中午低 8℃　x＋8＝'+c.r,ink,19,720);
 s+=text(150,556,'',ink,18,600);
 return s;
}

/* 1 · 水果批发电子秤：屏幕读数叠在秤的显示屏上 */
function s1(t,c){
 let s=photo('ch1_m1.jpg');
 s+=text(632,486,'电子秤读数','#bfe6d8',15,700);
 s+=text(632,516,fmt(c.l)+' g',c.eq?'#8ff0cf':'#ffd273',34,820);
 return s;
}

/* 2 · 超市冷冻柜（点选数卡：哪个是负分数） */
function s2(t,c){
 let s=photo('ch1_m2.jpg');
 const p=(typeof c.p==='number')?c.p:-1;
 s+=panel(120,150,640,360,.90);
 s+=text(440,190,'冰柜上贴着 4 张数卡：哪一张是负分数？',ink,23,780);
 t.options.forEach((o,k)=>{const cx=270+((k%2)?270:0), cy=282+((k>1)?112:0);
  const ok=(p===k&&k===t.answer), bad=(p===k&&k!==t.answer);
  s+=rect(cx-110,cy-44,220,88, ok?'#bff2df':(bad?'#ffd8c8':'#fffdf4'),16, ok?'#2fa27f':(bad?'#c8553d':'#c9b48c'),3);
  s+=text(cx,cy-6,o.t,ink,36,820);
  s+=text(cx,cy+26,p===k?(ok?'负分数 ✓':o.cmp):(o.sub||''),p===k?(ok?'#0c6b57':'#9a3418'):'#7a6a4d',15,700);
 });
 s+=text(440,492,'负整数 −6　·　整数 0　·　正分数 3.2　·　负分数 −5/2',ink,17,700);
 return s;
}

/* 3 · 小区电梯：楼层显示屏 */
function s3(t,c){
 let s=photo('ch1_m3.jpg');
 const floor=3-c.x;
 s+=opacity(rect(600,128,332,196,'#12211d',22,'#0b1512',3),.86);
 s+=text(766,166,'电梯楼层显示','#bfe6d8',20,720);
 s+=text(766,238,(floor<0?'−'+(-floor):String(floor))+' 层','#ffd273',56,820);
 s+=text(766,288,'3 − '+c.x+' ＝ '+fmt(floor),'#bfe6d8',22,760);
 return s;
}

/* 4 · 马路边里程牌：数轴 */
function s4(t,c){
 let s=photo('ch1_m4.jpg');
 s+=panel(40,382,880,164,.92);
 s+=line(80,466,884,466,'#6b6252',5);
 for(let k=-4;k<=5;k++){const X=482+k*78;s+=line(X,446,X,486,'#6b6252',3);s+=text(X,512,k>0?'+'+k:k,ink,20,720);}
 s+=line(482-2*78,466,482-2*78,466,'#0f5a4c',0);
 s+=oval(482-2*78,466,10,10,'#0f5a4c','#fff8ea',3);
 s+=text(482-2*78,412,'小明出发 −2',ink,19,780);
 s+=rect(482+3*78-56,392,112,34,gr('card'),10,'#2fa27f',2.4)+text(482+3*78,409,'公交站 +3',ink,18,780);
 const wx=482+(-2+c.x)*78;
 s+=oval(wx,466,11,11,'#e07a5f','#9c4a34',2.4);
 s+=text(wx,548,'',ink,18,700);
 return s;
}

/* 5 · 家庭记账本：相反数 */
function s5(t,c){
 let s=photo('ch1_m5.jpg');
 s+=panel(556,132,376,258,.93);
 s+=text(744,168,'家庭记账本',ink,24,780);
 s+=line(600,187,888,187,'#dcc9a3',2);
 s+=text(612,220,'收入　＋4 元','#0c6b57',25,800,'start');
 s+=text(612,262,'这笔支出　'+(c.x>0?'＋':'')+nd(c.x)+' 元','#b5452f',25,800,'start');
 s+=text(744,318,'−('+nd(c.x)+') ＝ '+fmt(-c.x),c.eq?'#0c6b57':'#8a4a16',42,820);
 s+=text(744,362,c.eq?'正好是 ＋4 元 ✓':'要让右边等于 ＋4 元',c.eq?'#0c6b57':'#7a6a4d',19,720);
 return s;
}

/* 6 · 冷库门口记录单（点选 −(−5)℃） */
function s6(t,c){
 let s=photo('ch1_m6.jpg');
 const p=(typeof c.p==='number')?c.p:-1;
 s+=panel(110,146,620,362,.90);
 s+=text(420,186,'记录单上写着 −(−5)℃，到底是多少度？',ink,23,780);
 t.options.forEach((o,k)=>{const cx=270+((k%2)?310:0), cy=280+((k>1)?112:0);
  const ok=(p===k&&k===t.answer), bad=(p===k&&k!==t.answer);
  s+=rect(cx-112,cy-44,224,88, ok?'#bff2df':(bad?'#ffd8c8':'#fffdf4'),16, ok?'#2fa27f':(bad?'#c8553d':'#c9b48c'),3);
  s+=text(cx,cy-6,o.t,ink,36,820);
  s+=text(cx,cy+26,p===k?(ok?'负负得正 ✓':o.cmp):'点它试试',p===k?(ok?'#0c6b57':'#9a3418'):'#7a6a4d',15,700);
 });
 s+=text(420,492,'两个负号相遇：−(−5) 表示 −5 的相反数',ink,18,700);
 return s;
}

/* 7 · 海边水下机器人：绝对值 */
function s7(t,c){
 let s=photo('ch1_m7.jpg');
 s+=opacity(rect(560,132,372,196,'#0b2530',22,'#0a1a20',3),.80);
 s+=text(746,166,'水下机器人','#bfe9f7',21,720);
 s+=text(746,218,'起点 −6 m',ink,26,800);
 s+=text(746,262,'上浮 '+c.x+' m　→　'+fmt(-6+c.x)+' m',c.eq?'#8ff0cf':'#ffd273',25,780);
 s+=text(746,300,'离海面还差 '+fmt(0-(-6+c.x))+' m',ink,18,660);
 return s;
}

/* 8 · 冷链车温度记录仪（点选 |m|＝10, m＜0） */
function s8(t,c){
 let s=photo('ch1_m8.jpg');
 const p=(typeof c.p==='number')?c.p:-1;
 s+=panel(70,150,540,352,.90);
 s+=text(340,188,'|m|＝10，且 m 是负数：m 是多少？',ink,22,780);
 t.options.forEach((o,k)=>{const cx=205+((k%2)?270:0), cy=280+((k>1)?112:0);
  const ok=(p===k&&k===t.answer), bad=(p===k&&k!==t.answer);
  s+=rect(cx-110,cy-44,220,88, ok?'#bff2df':(bad?'#ffd8c8':'#fffdf4'),16, ok?'#2fa27f':(bad?'#c8553d':'#c9b48c'),3);
  s+=text(cx,cy-6,o.t,ink,36,820);
  s+=text(cx,cy+26,p===k?(ok?'m＝−10 ✓':o.cmp):'点它试试',p===k?(ok?'#0c6b57':'#9a3418'):'#7a6a4d',15,700);
 });
 s+=text(340,492,'绝对值是 10 的有两个：10 和 −10',ink,18,700);
 return s;
}

/* 9 · 两座城市的温度牌 */
function s9(t,c){
 let s=photo('ch1_m9.jpg');
 s+=text(232,246,'哈尔滨',ink,28,800);
 s+=text(232,306,'−7℃','#2c5a72',48,820);
 s+=text(232,342,'−7＋x＝'+fmt(-7+c.x),ink,18,720);
 s+=text(728,246,'广州',ink,28,800);
 s+=text(728,306,'3℃','#c95a2a',48,820);
 s+=text(728,342,'比一比 '+fmt(-7+c.x)+' 与 3',ink,18,720);
 return s;
}

/* 10 · 死海与艾丁湖海平面（点选哪个海拔高） */
function s10(t,c){
 let s=photo('ch1_m10.jpg');
 const p=(typeof c.p==='number')?c.p:-1;
 s+=opacity(rect(352,128,256,40,'#12211d',14,'#0b1512',2),.8);
 s+=text(480,148,'海平面 0 m','#bfe6d8',20,760);
 s+=text(232,244,'艾丁湖 −154 m','#1f4e5e',21,800);
 s+=text(728,304,'死海 −430 m','#1f4e5e',21,800);
 t.options.forEach((o,k)=>{const cx=140+k*228, cy=470;
  const ok=(p===k&&k===t.answer), bad=(p===k&&k!==t.answer);
  s+=rect(cx-102,cy-36,204,72, ok?'#bff2df':(bad?'#ffd8c8':'#fffdf4'),14, ok?'#2fa27f':(bad?'#c8553d':'#c9b48c'),3);
  s+=text(cx,cy-4,o.t,ink,26,820);
  s+=text(cx,cy+22,p===k?(ok?o.val+' ✓':o.cmp):'点它试试',p===k?(ok?'#0c6b57':'#9a3418'):'#7a6a4d',13,700);
 });
 return s;
}

/* 11 · 教室白板猜数（点选最大整数） */
function s11(t,c){
 let s=photo('ch1_m11.jpg');
 const p=(typeof c.p==='number')?c.p:-1;
 s+=text(483,132,'猜数游戏', '#1f4e5e',24,800);
 s+=text(483,178,'猜 0 → “小了” → 答案＞0',ink,21,740);
 s+=text(483,220,'猜 25 → “大了” → 答案＜25',ink,21,740);
 s+=text(483,258,'0 ＜ 答案 ＜ 25', '#0c6b57',30,820);
 t.options.forEach((o,k)=>{const cx=165+k*210, cy=470;
  const ok=(p===k&&k===t.answer), bad=(p===k&&k!==t.answer);
  s+=rect(cx-92,cy-40,184,80, ok?'#bff2df':(bad?'#ffd8c8':'#fffdf4'),14, ok?'#2fa27f':(bad?'#c8553d':'#c9b48c'),3);
  s+=text(cx,cy-6,o.t,ink,34,820);
  s+=text(cx,cy+24,p===k?(ok?'最大整数 ✓':o.cmp):'点它试试',p===k?(ok?'#0c6b57':'#9a3418'):'#7a6a4d',13,700);
 });
 return s;
}

const SCENES=[s0,s1,s2,s3,s4,s5,s6,s7,s8,s9,s10,s11];
const EQT=['x＋8＝5','2500＋x＝2470','负分数是哪一个？','3−x＝−2','−2＋x＝3','−x＝4','−(−5)＝？','−6＋x＝0','|m|＝10，m＜0','−7＋x＝3','海拔：−154 m 与 −430 m','0＜答案＜25'];
function art(i,t,c,extra){
 let body='';
 try{body=SCENES[i](t,c)}catch(e){}
 return '<svg viewBox="0 0 960 640" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" font-family="system-ui,Microsoft YaHei,sans-serif">'+defs+body+eqBand(EQT[i],c.live,c.eq)+rect(0,0,960,640,gr('topshade'))+'</svg>';
}
return {art};
})();
