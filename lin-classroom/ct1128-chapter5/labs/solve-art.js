/* 第五章 · 解方程实验室：真实生活/工程 3D 场景 + 浅色暖调叠层
   沿用「生活里的数学」的交互：拖滑杆或点选，场景、板书、易错提醒跟着一起变 */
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
const eqBand=(eqText,live,ok,y=550)=>rect(170,y,620,86,gr('card'),20,'#d8c9a6',2)+opacity(rect(164,y+4,632,94,'#351702',22),.10)+text(480,y+30,eqText,ink,33,760)+rect(280,y+48,400,30,ok?'#bff2df':'#f6ecd2',15,ok?'#57b99b':'#dcc9a3',2)+text(480,y+63,live,ok?'#0c5546':'#7a5a1f',24,760);
const fmtNum=v=>{const r=Math.round(v*100)/100;return String(r).replace('-','−')};
const EQT=['2x＋3＝11','3x−4＝8','4x＝2x＋6','3x＋20＝4x−25','4x−3＝2x＋5','7x−1＝4x＋8','3(x＋2)＝15','2(x＋x＋3)＝18','2x＋(x−3)＝21','x/2＋x/3＋5＝x','x/4−x/12＝1','2x/3＝4','3x−1＝8','5x−2x＋4＝16','0.8x＋0.5(x−1)＝4.7','18＋0.2(x−50)＝0.3x','哪一张是一元一次方程？','3(x−2)−2(x＋1)＝2','(2x−1)/3 − (x＋1)/2 ＝ 1'];
const nd=v=>String(v).replace('-','−');
const px=v=>(v<0?'('+nd(v)+')':nd(v));
const fmt=v=>String(Math.round(v*100)/100).replace('-','−');
const photo=n=>'<image href="scenes/'+n+'" x="0" y="0" width="960" height="640" preserveAspectRatio="xMidYMid slice"/>';
const panel=(x,y,w,h,op,fill,edge)=>opacity(rect(x,y,w,h,fill||'#fffdf4',20,edge||'#d8c9a6',2.6),op||.93);
const dark=(x,y,w,h)=>opacity(rect(x,y,w,h,'#12211d',20,'#0b1512',3),.9);
const ct=(x,cy,txt,col,size,w,anchor)=>text(x,cy-(size||18)*0.34,txt,col,size||18,w||760,anchor);
const chip=(x,y,w,h,txt,size,col)=>{let s=opacity(rect(x,y,w,h,'#12211d',14,'#0b1512',2),.86);s+=ct(x+w/2,y+h/2,txt,col||'#e9f6f0',size||18,760);return s;};

/* 左侧读数卡：title + 多行 [左标签, 右数值, 颜色] */
function box(x,y,w,title,rows){
 const h=50+rows.length*30+12;
 let s=dark(x,y,w,h);
 s+=ct(x+w/2,y+27,title,'#bfe6d8',19,760);
 rows.forEach((r,k)=>{
  const cy=y+56+k*30;
  s+=ct(x+18,cy,r[0],'#a9cfc5',16,700,'start');
  s+=ct(x+w-18,cy,r[1],r[2]||'#ffd273',19,820,'end');
 });
 return s;
}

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
  const len=o.t.length;
  s+=text(cx,cy-8,o.t,ink,len>13?18:(len>8?21:26),820);
  s+=text(cx,cy+24,p===k?o.cmp:(o.sub||'').slice(0,16),p===k?(ok?'#0c6b57':'#9a3418'):'#7a6a4d',14,700);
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
  s+=text(cx,cy-8,o.t,ink,fs,820);
  const tail=p===k?o.cmp:(o.sub||'').slice(0,11);
  if(tail) s+=text(cx,cy+ch/2-14,tail,p===k?(ok?'#0c6b57':'#9a3418'):'#7a6a4d',12,700);
 });
 return s;
}

/* 0 · 奶茶店：2x＋3＝11 */
function s0(t,c){
 let s=photo('ch5_m0.jpg');
 s+=box(24,136,336,'奶茶店 · 点单',[['2 杯奶茶',fmt(c.x*2)+' 元'],['＋配送费','3 元'],['合计',fmt(c.l)+' 元',c.eq?'#8ff0cf':'#ffd273']]);
 s+=chip(672,262,196,42,'x ＝ '+nd(c.x)+' 元/杯',20);
 return s;
}

/* 1 · 水果店后仓：3x−4＝8 */
function s1(t,c){
 let s=photo('ch5_m1.jpg');
 s+=dark(32,201,896,301);
 for(let k=0;k<3;k++){
  const x=56+294*k;
  s+=rect(x,236,260,163,'#b07945',15,'#f1c77d',4);
  for(let j=0;j<c.x;j++){
   const ax=x+38+j%4*61,ay=276+Math.floor(j/4)*69,eaten=k*c.x+j<4&&!c.invalid;
   s+=eaten?oval(ax,ay,24,24,'none','#ffdca2',2)+line(ax-19,ay+17,ax+19,ay-17,'#ffdfab',4):
    oval(ax,ay,25,25,'#db4934','#922c1d')+oval(ax-8,ay-8,6,5,'#ffb486')+path('M'+ax+' '+(ay-20)+' q0 -17 20 -13 q-4 12 -20 13','#91c86a');
  }
 }
 s+=text(480,450,c.invalid?'只有 '+3*c.x+' 个，拿不出 4 个':'共 '+3*c.x+' 个　拿走 4 个　还剩 '+c.l+' 个',white,35,770);

 s+=card(481,201,328,'每箱 '+c.x+' 个','light',30,54);
 return s;
}

/* 2 · 仓库大秤。横梁绕支点转，两个秤盘随梁端升降，吊绳始终竖直。 */
function warehouse(){
 let rack=rect(0,410,960,230,gr('bench'));
 let windows='';
 for(let k=0;k<8;k++){
  const x=k*128-28;
  windows+=rect(x,36,119,251,gr('window'),4)+rect(x,158,119,7,'#668178');
 }
 for(const x of [-150,798]){
  for(let j=0;j<3;j++){
   const y=150+98*j;
   for(let n=0;n<4;n++)rack+=rect(x+12+72*n,y+17,67,73,j===1?'#b28a57':'#d4ae7b',3)+rect(x+38+72*n,y+17,13,73,'#f7d9a2');
   rack+=rect(x,y+90,328,12,'#996b3a');
  }
  for(let n=0;n<3;n++)rack+=rect(x+n*154,126,13,315,'#4e625c');
 }
 for(let y=437;y<640;y+=45)rack+=line(0,y,960,y,'#8b603e38',2);
 return '<defs>'+linear('hall',['#314743','#a6b3a5','#e8d6ae'])+
  linear('window',['#688581','#f7ebc8'])+linear('bench',['#ac8158','#edc992','#c99265'])+
  linear('beam',['#f6daa0','#bb7f31','#895026','#ecad51'])+linear('brass',['#b47a3d','#f6d499','#b5732e','#754421'],1,0)+
  linear('iron',['#507a6f','#17453e','#092c29','#2f6356'],1,0)+
  linear('crate',['#ffdea1','#dca05d'])+radial('pin',['#fff1bc','#e9b353','#86541c'],.34,.24)+
  '<filter id="depth"><feGaussianBlur stdDeviation="5"/></filter>'+
  '<g id="parcel">'+
  path('M-42 -58 l16 -10 h80 l-12 10z','#ffe2a4','#9d672f',1.6)+
  path('M42 -58 l12 -10 v58 L42 0Z','#b97c43','#955627',1.6)+
  rect(-42,-58,84,58,gr('crate'),3,'#a96d35',1.6)+
  path('M-11 -58l16 -10h20l-14 10v18l-5 -3l-5 3l-6 -3l-6 3Z','#ffefc1')+
  rect(-30,-29,35,18,'#fff1cd',2)+[0,1,2,3,4,5,6].map(k=>line(-26+k*4,-26,-26+k*4,-14,'#836442',k%2?1:2)).join('')+
  path('M18 -12v-15m-4 5l4 -5l4 5 M29 -12v-15m-4 5l4 -5l4 5','none','#875c37',2.5)+'</g></defs>'+
  rect(0,0,960,640,gr('hall'))+group(windows+rect(0,282,960,135,'#82958d')+rack, 'filter="url(#depth)"')+
  rect(0,0,960,430,'#18332633')+rect(0,0,960,640,gr('topshade'))+
  oval(480,514,362,22,gr('shade'))+rect(358,477,244,36,gr('iron'),12,'#20392c')+
  rect(370,472,220,12,gr('beam'),6)+path('M417 471 L460 169 Q480 126 500 169 L543 471Z',gr('iron'),'#18453d',3)+
  path('M446 456L470 231H490L514 456Z',gr('brass'))+oval(480,296,13,13,gr('pin'));
}
function balance(){
 const rope=(x)=>line(0,2,x,227,'#4c361d',5)+line(0,2,x,227,'#f3d68e',2);
 function pan(side){
  const left=side==='left';
  return '<g id="pan-'+side+'" class="moves">'+
   rope(-154)+rope(154)+oval(0,0,10,10,gr('pin'),'#734421')+
   oval(0,226,164,15,'#946333')+oval(0,220,164,13,'#f8d596','#cb913d')+
   '<g id="cargo-'+side+'" class="moves">'+
   '<g class="first-pair"><use href="#parcel" x="-59" y="220"/><use href="#parcel" x="33" y="220"/></g>'+
   (left?'<g class="second-pair moves"><use href="#parcel" x="-59" y="157"/><use href="#parcel" x="33" y="157"/></g>':'')+
   '</g>'+
   (left?'':'<g id="mass" class="moves">'+
   rect(-17,121,34,22,'none',9,'#153f38',9)+path('M-36 150 Q-34 140 -25 140 H25 Q34 140 36 150 L47 212 Q47 220 38 220 H-38 Q-47 220 -47 212Z',gr('iron'),'#143b31',2)+
   rect(-46,207,92,6,gr('brass'),3)+
   '<text id="mass-text" x="0" y="189" text-anchor="middle" fill="#ffeaad" font-size="24" font-weight="800"></text></g>')+
   rect(-161,220,322,16,gr('beam'),7,'#88541d',2)+
   rect(-130,248,260,52,'#123e38',19,'#f7da9c',2)+
   '<text id="label-'+side+'" y="284" fill="#fff7db" font-size="30" font-weight="750" text-anchor="middle"></text></g>';
 }
 return '<g id="balance">'+warehouse()+
  '<g id="arm" class="moves">'+rect(-276,-11,552,22,gr('beam'),8,'#73441d',2)+
  rect(-259,-6,518,3,'#ffebbe',2)+path('M-8 0L0 -58 L8 0Z','#fdce66','#825a1e')+'</g>'+
  pan('left')+pan('right')+
  oval(480,180,28,28,'#07342f','#ffc35e',3)+oval(480,180,17,17,gr('pin'))+
  rect(141,531,678,92,'#fff9e8',20,'#c6a26b',2)+
  '<text id="beam-eq" x="480" y="570" font-size="37" font-weight="840" fill="#143c34" text-anchor="middle"></text>'+
  '<text id="beam-note" x="480" y="608" font-size="29" font-weight="730" fill="#8a4a18" text-anchor="middle"></text></g>';
}
function weigh(host,c,step){
 const get=id=>host.querySelector('#'+id);
 const guide=step>=0,angle=guide?0:Math.max(-11,Math.min(11,-2*c.d));
 const theta=angle*Math.PI/180,dx=267*Math.cos(theta),dy=267*Math.sin(theta);
 const move=(id,x,y)=>{get(id).style.transform='translate('+x+'px,'+y+'px)'};
 get('arm').style.transform='translate(480px,180px) rotate('+angle+'deg)';
 move('pan-left',480-dx,180-dy);
 move('pan-right',480+dx,180+dy);
 const split=step===2,removed=step>0;
 move('cargo-right',removed?-22:-53,0);
 get('cargo-right').style.opacity=removed?0:1;
 move('cargo-left',split?53:0,0);
 get('cargo-left').querySelector('.second-pair').style.opacity=removed?0:1;
 get('cargo-left').querySelector('.first-pair use:last-child').style.opacity=split?0:1;
 move('mass',removed?0:87,0);
 get('mass-text').textContent=split?'3千克':'6千克';
 get('label-left').textContent=guide?['左 4 箱','左 2 箱','左 1 箱'][step]:'左 '+c.l+' 千克';
 get('label-right').textContent=guide?['右 2 箱＋6 千克','右 6 千克','右 3 千克'][step]:'右 '+c.r+' 千克';
 get('beam-eq').textContent=guide?['4x＝2x＋6','2x＝6','x＝3'][step]:c.l+(c.eq?' ＝ ':c.d>0?' ＞ ':' ＜ ')+c.r+' 千克';
 get('beam-note').textContent=guide?['按题意，原来两边一样重','两边各拿走两箱，还是平衡','两边各取一半，每箱 3 千克'][step]:
  c.eq?'正好平衡，试试两边同时拿走两箱':(c.d>0?'左':'右')+'边重 '+Math.abs(c.d)+' 千克，往下沉';
}

/* 3 · 教室图书角：3x＋20＝4x−25 */
function s3(t,c){
 let s=photo('ch5_m3.jpg');
 s+=box(24,136,336,'教室图书角 · 分书',[['每人 3 本',fmt(c.l)+' 本'],['每人 4 本',fmt(c.r)+' 本',c.eq?'#8ff0cf':'#ffd273'],['同学人数',nd(c.x)+' 人']]);
 return s;
}

/* 4 · 植树的山坡：4x−3＝2x＋5 */
function s4(t,c){
 let s=photo('ch5_m4.jpg');
 s+=box(24,136,336,'山坡植树 · 两种分法',[['每人 4 棵',fmt(c.l)+' 棵'],['每人 2 棵',fmt(c.r)+' 棵',c.eq?'#8ff0cf':'#ffd273'],['参加人数',nd(c.x)+' 人']]);
 return s;
}

/* 5 · 文具店：7x−1＝4x＋8 */
function s5(t,c){
 let s=photo('ch5_m5.jpg');
 s+=box(24,136,336,'文具店 · 买笔记本',[['买 7 本',fmt(c.l)+' 元'],['买 4 本',fmt(c.r)+' 元',c.eq?'#8ff0cf':'#ffd273']]);
 s+=chip(656,300,196,42,'每本 x ＝ '+nd(c.x)+' 元',19);
 return s;
}

/* 6 · 水果店果篮：3(x＋2)＝15 */
function s6(t,c){
 let s=photo('ch5_m6.jpg');
 s+=box(24,136,336,'水果店果篮 · 每篮一个瓜＋2 kg',[['每篮 x＋2',fmt(c.x+2)+' 千克'],['3 篮',fmt(c.l)+' 千克',c.eq?'#8ff0cf':'#ffd273'],['一共','15 千克']]);
 return s;
}

/* 7 · 学校花坛：2(x＋x＋3)＝18 */
function s7(t,c){
 let s=photo('ch5_m7.jpg');
 s+=box(24,136,336,'学校花坛 · 长方形',[['宽 x',nd(c.x)+' 米'],['长 x＋3',nd(c.x+3)+' 米'],['周长',fmt(c.l)+' 米',c.eq?'#8ff0cf':'#ffd273']]);
 return s;
}

/* 8 · 学校食堂：2x＋(x−3)＝21 */
function s8(t,c){
 let s=photo('ch5_m8.jpg');
 if(c.invalid)return s+dark(100,321,760,143)+text(480,365,'甲 '+c.x+' 元，乙要再便宜 3 元',white,34)+text(480,418,'钱不够减，试着提高甲的单价','#ffda90',32);
 s+=box(24,136,336,'学校食堂 · 两种套餐',[['2 份甲',fmt(c.x*2)+' 元'],['1 份乙 x−3',fmt(c.x-3)+' 元'],['合起来',fmt(c.l)+' 元',c.eq?'#8ff0cf':'#ffd273']]);
 s+=chip(84,376,190,40,'甲 '+nd(c.x)+' 元/份',18);
 s+=chip(606,376,190,40,'乙 '+nd(c.x-3)+' 元/份',18);
 return s;
}

/* 9 · 河边的菜地：x/2＋x/3＋5＝x */
function s9(t,c){
 let s=photo('ch5_m9.jpg');
 s+=box(24,136,336,'河边的菜地 · 分块种菜',[['番茄 x÷2',fmt(c.x/2)+' 亩'],['黄瓜 x÷3',fmt(c.x/3)+' 亩'],['加玉米 5 亩',fmt(c.l)+' 亩',c.eq?'#8ff0cf':'#ffd273']]);
 return s;
}

/* 10 · 上学路：x/4−x/12＝1 */
function s10(t,c){
 let s=photo('ch5_m10.jpg');
 s+=box(24,136,336,'上学路 · 步行与骑车',[['步行时间',(c.x*15)+' 分钟'],['骑车时间',(c.x*5)+' 分钟'],['相差',(c.x*10)+' 分钟',c.eq?'#8ff0cf':'#ffd273']]);
 s+=chip(282,470,190,40,'步行 '+(c.x*15)+' 分钟',18);
 s+=chip(492,450,190,40,'骑车 '+(c.x*5)+' 分钟',18);
 return s;
}

/* 11 · 一段给甲，两段给乙，比较乙修这两段的用时与 4 天。 */
function s11(t,c){
 let s=photo('ch5_m11.jpg')+dark(56,260,848,256);
 s+=text(480,304,'整条路分 3 等份，甲乙同时开工',white,30);
 for(let k=0;k<3;k++){
  const x=92+260*k;
  s+=rect(x,341,253,65,gr(k?'goldg':'mintg'),10)+text(x+126,373,k?'乙修 1/3':'甲修 1/3',ink,30);
 }
 s+=path('M352 417v12h514v-12','none','#ffe3a0',4);
 s+=text(609,470,'乙用 '+c.parts+' 天，目标 4 天','#ffe3a0',30);
 s+=text(217,470,'甲用 4 天','#a7f3d8',30);
 return s;
}

/* 12 · 验算台（点选：哪个是 3x−1＝8 的解） */
function s12(t,c){
 let s=photo('ch5_m12.jpg');
 s+=pkRow(t,c,24,438,912,'',82);
 return s;
}

/* 13 · 文具店礼盒：5x−2x＋4＝16 */
function s13(t,c){
 let s=photo('ch5_m13.jpg');
 s+=box(24,136,336,'文具店礼盒 · 合并同类项',[['5 盒',nd(c.x*5)+' 支'],['卖后剩 3 盒','3x＝'+nd(c.x*3)+' 支'],['＋4 支散的',fmt(c.l)+' 支',c.eq?'#8ff0cf':'#ffd273'],['目标','16 支']]);
 s+=chip(366,346,200,40,'剩 3x＝'+nd(c.x*3)+' 支',18);
 s+=chip(614,378,196,40,'散的 ＋4 支',18);
 return s;
}

/* 14 · 水果摊：0.8x＋0.5(x−1)＝4.7 */
function s14(t,c){
 let s=photo('ch5_m14.jpg');
 s+=box(24,136,336,'水果摊 · 小数系数',[['0.8 kg 苹果',fmt(0.8*c.x)+' 元'],['0.5 kg 橙子',fmt(0.5*(c.x-1))+' 元'],['合起来',fmt(c.l)+' 元',c.eq?'#8ff0cf':'#ffd273']]);
 s+=chip(742,304,204,42,'秤上 '+fmt(c.l)+' 元',19);
 return s;
}

/* 15 · 营业厅：18＋0.2(x−50)＝0.3x */
function s15(t,c){
 let s=photo('ch5_m15.jpg');
 s+=box(24,136,336,'营业厅 · 两种套餐比价',[['A 套餐',fmt(c.l)+' 元'],['B 套餐',fmt(c.r)+' 元',c.eq?'#8ff0cf':'#ffd273'],['通话时长',nd(c.x)+' 分钟']]);
 return s;
}

/* 16 · 数学游园会（点选：哪一张是一元一次方程） */
function s16(t,c){
 let s=photo('ch5_m16.jpg');
 s+=pkRow(t,c,24,438,912,'',82);
 return s;
}

/* 17 · 学校合唱节：3(x−2)−2(x＋1)＝2 */
function s17(t,c){
 let s=photo('ch5_m17.jpg');
 s+=box(24,136,336,'学校合唱节 · 分名额',[['六年级 3 个班',fmt(3*(c.x-2))+' 人'],['五年级 2 个班',fmt(2*(c.x+1))+' 人'],[c.l<0?'六年级少':'六年级多',Math.abs(c.l)+' 人',c.eq?'#8ff0cf':'#ffd273']]);
 s+=chip(376,168,190,40,'六 '+nd(3*(c.x-2))+' 人',18);
 s+=chip(634,236,190,40,'五 '+nd(2*(c.x+1))+' 人',18);
 return s;
}

/* 18 · 两种切法共用一把尺。颜色最亮的一段就是要比较的长度。 */
function s18(t,c){
 let s=photo('ch5_m18.jpg')+dark(40,179,880,346);
 const bar=(y,total,n,name,expr,value,fill,color)=>{
  const unit=25,segment=total*unit/n;
  let p=text(84,y-38,name+'　'+expr+'＝'+total+' 厘米',white,28,720,'start');
  p+=text(878,y-38,'每段 '+value+' 厘米',color,29,780,'end');
  for(let j=0;j<n;j++){
   p+=rect(85+j*segment,y,segment,40,gr(fill),4,'#12372e',2);
   if(j)p+=rect(85+j*segment,y,segment,40,'#091a1f66',3);
  }
  return p;
 };
 s+=bar(262,2*c.x-1,3,'张','2×'+c.x+'−1',c.parts[0],'mintg','#8ef3d3');
 s+=bar(410,c.x+1,2,'李',c.x+'＋1',c.parts[1],'goldg','#ffda8a');
 const a=85+25*(2*c.x-1)/3,b=85+25*(c.x+1)/2;
 s+=line(a,302,a,465,'#a8ffe2',2,'5 7')+line(b,450,b,465,'#fff4aa',2)+line(a,465,b,465,white,4);
 return s+text(482,487,'看亮色的第一段，比的是每段的长度',white,26);
}

const SCENES=[s0,s1,balance,s3,s4,s5,s6,s7,s8,s9,s10,s11,s12,s13,s14,s15,s16,s17,s18];
function art(i,t,c,extra){
 let body='';
 body=SCENES[i](t,c);
 return '<svg viewBox="0 0 960 640" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" font-family="system-ui,Microsoft YaHei,sans-serif">'+defs+body+(i===2?'':eqBand(i===15&&c.x<=50?'18＝0.3x ？':EQT[i],c.live,c.eq)+rect(0,0,960,640,gr('topshade')))+'</svg>';
}
return {art,weigh};
})();
