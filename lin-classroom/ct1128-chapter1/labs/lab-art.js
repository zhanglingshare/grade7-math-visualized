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
const px=v=>(v<0?'('+nd(v)+')':nd(v));
const fmt=v=>String(Math.round(v*100)/100).replace('-','−');
const photo=n=>'<image href="scenes/'+n+'" x="0" y="0" width="960" height="640" preserveAspectRatio="xMidYMid slice"/>';
const panel=(x,y,w,h,op,fill,edge)=>opacity(rect(x,y,w,h,fill||'#fffdf4',20,edge||'#d8c9a6',2.6),op||.93);
const dark=(x,y,w,h)=>opacity(rect(x,y,w,h,'#12211d',20,'#0b1512',3),.9);
/* 居中文字：cy 是文字中线（text 内部会加 size*0.34 基线偏移） */
const ct=(x,cy,txt,col,size,w,anchor)=>text(x,cy-(size||18)*0.34,txt,col,size||18,w||760,anchor);
/* 深色小标签 */
const chip=(x,y,w,h,txt,size,col)=>{let s=opacity(rect(x,y,w,h,'#12211d',14,'#0b1512',2),.86);s+=ct(x+w/2,y+h/2,txt,col||'#e9f6f0',size||18,760);return s;};

/* 点选关 4 选项（2×2 或单列），px,py 左上角 */
function pk(t,c,px_,py,w,title,cols){
 const p=(typeof c.p==='number')?c.p:-1;
 w=w||540;const wide=(cols===1);const cw=wide?w-56:(w-76)/2, chh=wide?68:104;
 const ph=wide?(118+chh*4+20):(118+chh*2+66);
 let s=panel(px_,py,w,ph,.93);
 s+=text(px_+w/2,py+42,title||t.title,ink,(title||t.title).length>22?20:23,780);
 t.options.forEach((o,k)=>{
  const cx=wide?px_+w/2:px_+38+cw/2+(k%2)*(cw+40), cy=wide?(py+84+chh/2+k*(chh+12)):(py+118+chh/2+Math.floor(k/2)*(chh+14));
  const ok=(p===k&&k===t.answer), bad=(p===k&&k!==t.answer);
  s+=rect(cx-cw/2,cy-chh/2,cw,chh, ok?'#bff2df':(bad?'#ffd8c8':'#fffdf4'),14, ok?'#2fa27f':(bad?'#c8553d':'#c9b48c'),2.6);
  if(wide){
   s+=text(cx-cw/2+18,cy-4,o.t,ink,21,780,'start');
   if(p===k||ok||bad) s+=text(cx+cw/2-18,cy-4,p===k?o.cmp:'',p===k?(ok?'#0c6b57':'#9a3418'):ink,17,700,'end');
   else s+=text(cx+cw/2-18,cy-4,(o.sub||o.val||'').slice(0,22),'#7a6a4d',14,600,'end');
  }else{
   const len=o.t.length;
   s+=text(cx,cy-8,o.t,ink,len>13?18:(len>8?21:26),820);
   s+=text(cx,cy+24,p===k?o.cmp:(o.sub||'').slice(0,16),p===k?(ok?'#0c6b57':'#9a3418'):'#7a6a4d',14,700);
  }
 });
 return s;
}

/* 横向一排 4 选项（底部空带） */
function pkRow(t,c,x,y,w,title,hCard){
 const p=(typeof c.p==='number')?c.p:-1;
 const th=title?36:0, ch=hCard||86, H=th+ch+20;
 let s=panel(x,y,w,H,.94);
 if(title) s+=text(x+w/2,y+26,title,ink,20,780);
 const cw=(w-40-3*16)/4;
 t.options.forEach((o,k)=>{
  const cx=x+20+cw/2+k*(cw+16), cy=y+th+10+ch/2;
  const ok=(p===k&&k===t.answer), bad=(p===k&&k!==t.answer);
  s+=rect(cx-cw/2,cy-ch/2,cw,ch, ok?'#bff2df':(bad?'#ffd8c8':'#fffdf4'),12, ok?'#2fa27f':(bad?'#c8553d':'#c9b48c'),2.4);
  const len=o.t.length; let fs=len>12?16:(len>8?18:21);
  if(len>11){
   const m=Math.ceil(len/2);
   s+=text(cx,cy-16,o.t.slice(0,m),ink,fs,780);
   s+=text(cx,cy+6,o.t.slice(m),ink,fs,780);
  }else{
   s+=text(cx,cy-6,o.t,ink,fs,820);
  }
  const tail=p===k?o.cmp:(o.sub||'').slice(0,10);
  if(tail) s+=text(cx,cy+ch/2-12,tail,p===k?(ok?'#0c6b57':'#9a3418'):'#7a6a4d',12,700);
 });
 return s;
}

/* 0 · 清晨窗台温度计（滑杆） */
function s0(t,c){
 let s=photo('ch1_m0.jpg');
 s+=dark(24,440,912,100);
 s+=ct(226,486,'清晨 '+nd(c.x)+'℃','#ffd273',36,820);
 s+=ct(480,484,'＋8℃','#bfe6d8',30,800);
 s+=ct(742,486,'中午 '+fmt(c.l)+'℃',c.eq?'#8ff0cf':'#e6f2ec',36,820);
 s+=ct(480,520,'清晨气温 ＋ 8 ＝ 中午气温 5℃', '#8fbcb0',16,700);
 return s;
}

/* 1 · 水果批发电子秤（滑杆） */
function s1(t,c){
 let s=photo('ch1_m1.jpg');
 s+=dark(24,114,360,178);
 s+=ct(204,144,'批发档口 · 电子秤','#bfe6d8',20,740);
 s+=ct(204,180,'标准 2500 g　记作 '+(c.x>0?'＋':'')+nd(c.x)+' g','#cfe6df',17,700);
 s+=ct(204,220,'2500＋'+px(c.x)+'＝'+fmt(c.l)+' g',c.eq?'#8ff0cf':'#ffd273',25,820);
 s+=ct(204,262,c.eq?'秤上显示 2470 g ✓':'秤上显示 '+fmt(c.l)+' g',c.eq?'#8ff0cf':'#e6f2ec',18,700);
 s+=ct(696,268,'电子秤读数','#0f3a2c',15,760);
 s+=ct(696,302,fmt(c.l)+' g','#0b2a20',30,840);
 return s;
}

/* 2 · 超市冰柜数卡（点选） */
function s2(t,c){
 let s=photo('ch1_m2.jpg');
 s+=pk(t,c,24,124,424,'冰柜上贴着 4 张数卡：哪一张是负分数？',2);
 s+=ct(549,181,'−6',ink,17,820);
 s+=ct(611,176,'0',ink,17,820);
 s+=ct(673,182,'3.2',ink,17,820);
 s+=ct(735,176,'−5/2',ink,16,820);
 return s;
}

/* 3 · 小区电梯（滑杆） */
function s3(t,c){
 let s=photo('ch1_m3.jpg');
 const fl=3-c.x;
 s+=dark(600,118,332,216);
 s+=ct(766,146,'电梯楼层显示','#bfe6d8',20,740);
 s+=ct(766,196,'下降 '+c.x+' 层','#ffd273',30,820);
 s+=ct(766,242,'3 − '+c.x+' ＝ '+fmt(fl)+' 层',c.eq?'#8ff0cf':'#e6f2ec',25,800);
 s+=ct(766,286,(fl<0?'地下 '+(-fl)+' 层，记作 '+fmt(fl):'地上 '+fl+' 层'),'#e6f2ec',19,700);
 return s;
}

/* 4 · 马路边里程牌：数轴（滑杆） */
function s4(t,c){
 let s=photo('ch1_m4.jpg');
 s+=panel(40,376,880,168,.93);
 s+=ct(480,398,'岗亭 0 是原点，往东记为正，往西记为负','#5b5342',17,740);
 s+=line(80,470,884,470,'#6b6252',5);
 for(let k=-4;k<=5;k++){const X=482+k*78;s+=line(X,452,X,488,'#6b6252',3);s+=ct(X,514,k>0?'+'+k:k,ink,20,740);}
 s+=oval(482-2*78,470,10,10,'#0f5a4c','#fff8ea',3);
 s+=ct(482-2*78,428,'小明出发 −2',ink,19,780);
 s+=rect(482+3*78-58,410,116,32,gr('card'),10,'#2fa27f',2.4)+ct(482+3*78,426,'公交站 +3',ink,18,780);
 const wx=482+(-2+c.x)*78;
 s+=oval(wx,470,11,11,'#e07a5f','#9c4a34',2.4);
 return s;
}

/* 5 · 家庭记账本：相反数（滑杆） */
function s5(t,c){
 let s=photo('ch1_m5.jpg');
 s+=dark(470,114,420,184);
 s+=ct(680,142,'家庭记账本 · 相反数','#bfe6d8',21,740);
 s+=ct(680,186,'收入　＋4 元','#e6f2ec',22,760);
 s+=ct(680,230,'−('+px(c.x)+') ＝ '+fmt(c.l),c.eq?'#8ff0cf':'#ffd273',30,820);
 s+=ct(680,270,c.eq?'正好是 ＋4 元 ✓':'要让右边等于 ＋4 元','#e6f2ec',18,700);
 return s;
}

/* 6 · 冷库门口记录单（点选 −(−5)℃） */
function s6(t,c){
 let s=photo('ch1_m6.jpg');
 s+=pk(t,c,24,124,440,'记录单上写着 −(−5)℃，实际是多少度？',2);
 return s;
}

/* 7 · 海边水下机器人：绝对值（滑杆） */
function s7(t,c){
 let s=photo('ch1_m7.jpg');
 s+=dark(16,112,318,206);
 s+=ct(175,140,'水下机器人 ROV','#bfe6d8',20,740);
 s+=ct(175,184,'起点 −6 m','#e6f2ec',22,760);
 s+=ct(175,226,'上浮 '+c.x+' m → '+fmt(-6+c.x)+' m',c.eq?'#8ff0cf':'#ffd273',24,820);
 s+=ct(175,268,'离海面还差 '+fmt(0-(-6+c.x))+' m','#e6f2ec',19,700);
 s+=ct(175,300,'|−6| ＝ 6','#bfe6d8',17,700);
 return s;
}

/* 8 · 冷链车温度记录仪（点选 |m|＝10, m＜0） */
function s8(t,c){
 let s=photo('ch1_m8.jpg');
 s+=pk(t,c,24,132,470,'|m|＝10，且 m 是负数：m 是多少？',2);
 return s;
}

/* 9 · 两座城市的温度牌（滑杆） */
function s9(t,c){
 let s=photo('ch1_m9.jpg');
 s+=ct(241,214,'哈尔滨',ink,25,800);
 s+=ct(241,262,'−7℃','#2c5a72',44,820);
 s+=ct(719,214,'广州',ink,25,800);
 s+=ct(719,262,'3℃','#c95a2a',44,820);
 s+=dark(24,446,912,94);
 s+=ct(292,482,'−7＋'+px(c.x)+' ＝ '+fmt(c.l)+'℃',c.eq?'#8ff0cf':'#ffd273',30,820);
 s+=ct(692,482,c.eq?'广州比哈尔滨高 10℃ ✓':'广州 3℃','#e6f2ec',26,780);
 return s;
}

/* 10 · 死海与艾丁湖海平面（点选哪个海拔高） */
function s10(t,c){
 let s=photo('ch1_m10.jpg');
 s+=chip(372,292,212,40,'海平面 0 m',20,'#bfe6d8');
 s+=chip(146,240,236,40,'艾丁湖 −154 m',20,'#cdeef7');
 s+=chip(560,276,224,40,'死海 −430 m',20,'#cdeef7');
 s+=pkRow(t,c,24,452,912,'',76);
 return s;
}

/* 11 · 教室白板猜数（点选最大整数） */
function s11(t,c){
 let s=photo('ch1_m11.jpg');
 s+=ct(470,168,'猜 0 → “小了” → 答案＞0',ink,22,760);
 s+=ct(470,198,'猜 25 → “大了” → 答案＜25',ink,22,760);
 s+=ct(470,230,'0 ＜ 答案 ＜ 25', '#0c6b57',29,820);
 s+=pkRow(t,c,24,452,912,'',76);
 return s;
}

/* 12 · 课桌上的纸带数轴（拖滑杆找 3） */
function s12(t,c){
 let s=photo('ch1_m12.jpg');
 s+=dark(20,88,300,198);
 s+=ct(170,120,'数轴三要素','#bfe6d8',21,800);
 s+=ct(170,158,'① 原点 0（红刻度）','#e6f2ec',18,700);
 s+=ct(170,188,'② 箭头 → 正方向','#e6f2ec',18,700);
 s+=ct(170,218,'③ 每格一样长：单位长度','#e6f2ec',18,700);
 s+=ct(170,262,'点 P 在第 '+nd(c.x)+' 格','#ffd273',23,820);
 for(let i=1;i<=6;i++) s+=ct(227.7+55.2*i,374,nd(i),'#f3e7c8',17,760);
 s+=opacity(oval(227.7+55.2*c.x,315,18,18,'#ffd273','#8a5a12',2.5),.96);
 s+=ct(227.7+55.2*c.x,283,'P','#fff3c8',22,820);
 s+=chip(600,112,336,44,c.eq?'点 P 正好落在 3 ✓':(c.x<3?'P 在 3 的左边，往右调':'P 在 3 的右边，往左调'),19,c.eq?'#8ff0cf':'#ffd273');
 s+=chip(600,240,240,40,'右端箭头 = 正方向',18,'#bfe6d8');
 return s;
}

const SCENES=[s0,s1,s2,s3,s4,s5,s6,s7,s8,s9,s10,s11,s12];
const EQT=['x＋8＝5','2500＋x＝2470','负分数是哪一个？','3−x＝−2','−2＋x＝3','−x＝4','−(−5)＝？','−6＋x＝0','|m|＝10，m＜0','−7＋x＝3','海拔：−154 m 与 −430 m','0＜答案＜25','点 P 表示的数 x＝3'];
function art(i,t,c,extra){
 let body='';
 try{body=SCENES[i](t,c)}catch(e){}
 return '<svg viewBox="0 0 960 640" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" font-family="system-ui,Microsoft YaHei,sans-serif">'+defs+body+eqBand(EQT[i],c.live,c.eq)+rect(0,0,960,640,gr('topshade'))+'</svg>';
}
return {art};
})();
