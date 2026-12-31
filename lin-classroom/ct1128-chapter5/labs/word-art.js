/* 第五章 · 5.3 应用题实验室：场景绘制（沿用「生活里的数学」的浅色调色板与手绘 SVG 风格） */
window.WordArt=(()=>{
'use strict';
const ink='#153936',ever='#086251',paper='#fff8e7',gold='#ffd273',orange='#f29436',white='#fffdf4',mint='#80e9cf',blue='#366d92',red='#a23926';
const f=x=>Math.round(x*100)/100;
const group=(s,a)=>'<g '+a+'>'+s+'</g>';
const move=(s,x,y,k=1,r=0)=>group(s,'transform="translate('+f(x)+' '+f(y)+') rotate('+r+') scale('+k+')"');
const opacity=(s,k)=>group(s,'opacity="'+f(k)+'"');
const rect=(x,y,w,h,c,r=0,b='none',sw=2)=>'<rect x="'+f(x)+'" y="'+f(y)+'" width="'+f(w)+'" height="'+f(h)+'" rx="'+r+'" fill="'+c+'" stroke="'+b+'" stroke-width="'+sw+'"/>';
const oval=(x,y,rx,ry,c,b='none',w=2)=>'<ellipse cx="'+f(x)+'" cy="'+f(y)+'" rx="'+f(rx)+'" ry="'+f(ry)+'" fill="'+c+'" stroke="'+b+'" stroke-width="'+w+'"/>';
const dot=(x,y,r,c,b='none',w=2)=>oval(x,y,r,r,c,b,w);
const path=(d,c,b='none',w=2,a='')=>'<path d="'+d+'" fill="'+c+'" stroke="'+b+'" stroke-width="'+w+'" stroke-linecap="round" stroke-linejoin="round" '+a+'/>';
const line=(x,y,X,Y,c,w=3,dash='')=>path('M'+f(x)+' '+f(y)+' L'+f(X)+' '+f(Y),'none',c,w,dash?'stroke-dasharray="'+dash+'"':'');
const text=(x,y,t,c=ink,size=32,weight=690,anchor='middle')=>'<text x="'+f(x)+'" y="'+f(y+size*.34)+'" fill="'+c+'" font-size="'+size+'" font-weight="'+weight+'" text-anchor="'+anchor+'">'+t+'</text>';
const gr=id=>'url(#'+id+')';
const stops=cs=>cs.map((c,i)=>'<stop offset="'+i/(cs.length-1)+'" stop-color="'+c+'"/>').join('');
const linear=(id,cs,x=0,y=1)=>'<linearGradient id="'+id+'" x2="'+x+'" y2="'+y+'">'+stops(cs)+'</linearGradient>';
const radial=(id,cs,x=.5,y=.5)=>'<radialGradient id="'+id+'" cx="'+x+'" cy="'+y+'" r=".72">'+stops(cs)+'</radialGradient>';
const defs='<defs>'+linear('card',['#fffefa','#fff5d9'])+linear('enamel',['#51877b','#1d5952','#143e3c','#102826'])+
 linear('room',['#fffcf3','#f6edd9'],.4,1)+linear('floor',['#efdcba','#dcc28e'],0,1)+
 linear('mintg',['#d9fff0','#71d4b8','#3bb79f'],.85,.55)+linear('goldg',['#fff1ab','#ffcd73','#e99836'],.75,.55)+
 linear('unit',['#ffffff','#f4f8f6','#dfe9e3'])+'<linearGradient id="topshade" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#071716" stop-opacity=".6"/><stop offset=".25" stop-color="#071716" stop-opacity="0"/></linearGradient>'+
 radial('shade',['#22100188','#210d0000'])+radial('ball',['#ffd58a','#f08a33','#bd4d1b'],.36,.3)+
 '</defs>';
function card(x,y,w,label,kind='light',size=29,h=52){
 const [bg,color,border]=({light:[gr('card'),ink,white],dark:[gr('enamel'),white,'#719f8d'],yellow:[gold,'#482705','#ffe9ac'],bad:['#ffead9',red,'#ffc1a3'],green:[mint,ink,'#aeffef'],ice:['#c9eaff','#184869','#ebf8ff']})[kind];
 return opacity(rect(x-w/2+1,y-h/2+6,w,h,'#351702',13),.24)+rect(x-w/2,y-h/2,w,h,bg,13,border,2)+text(x,y-1,label,color,size);
}
const shade=(x,y,w,h=24)=>oval(x,y,w,h,gr('shade'));
const fmt=n=>String(Math.round(n*100)/100).replace('-','−');
function person(x,y,k,c,stroke){
 return move(dot(0,-15,8.6,c,stroke,1.6)+path('M-11.5 15Q-11.5 0 0 0Q11.5 0 11.5 15Z',c,stroke,1.6),x,y,k);
}
function tree(x,y,k=1){ // 小盆栽当装饰
 return move(rect(-13,-14,26,26,'#c98d4f',5,'#8a5a26',2)+path('M0 -14Q-26 -34 -6 -52Q0 -34 0 -14Z','#5aa57f','#27704f',2)+path('M0 -14Q24 -36 10 -58Q4 -36 0 -16Z','#3f9d8a','#1f6350',2),x,y,k);
}
function check(x,y,s=22){return path('M'+(x-9*s/22)+' '+y+' l'+(6*s/22)+' '+(7*s/22)+' l'+(13*s/22)+' '+(-15*s/22),'none',ever,4.6);}

/* 1 · 配套：21 人做猫屋（屋顶 × 墙板） */
function factory(c){
 let s=rect(0,0,960,640,gr('room'))+rect(0,478,960,162,gr('floor'))+line(0,478,960,478,'#d2b884',3);
 // 21 个工人
 for(let n=0;n<21;n++){
  const col=n%7,row=Math.floor(n/7),X=66+col*43,Y=300+row*64,roof=n<c.x;
  s+=person(X,Y,1.08,roof?'#3f9d8a':'#e7a233',roof?'#134b41':'#9c5c12');
 }
 s+=card(186,214,190,'一共 21 人','light',23,42);
 s+=card(186,502,336,'屋顶 '+c.x+' 人 × 4 ＝ '+c.roofs+' 个','green',21,42);
 s+=card(186,552,336,'墙板 '+(21-c.x)+' 人 × 6 ＝ '+c.boards+' 块','yellow',21,42);
 // 需要 vs 已做 两条对比条
 const bx=470,bw=440,MAX=168;
 s+=text(bx,222,'每个屋顶要 2 块墙板：2 × '+c.roofs+' ＝ '+c.need+' 块','#2c5a4e',23,720,'start');
 s+=rect(bx,240,bw,42,'#efe3c8',13,'#d8c49a',2);
 s+=rect(bx,240,Math.max(8,bw*c.need/MAX),42,gr('mintg'),13,'#7fd6c0',2);
 s+=card(Math.min(bx+bw-46,bx+Math.max(8,bw*c.need/MAX)+56),261,86,c.need+' 块','light',23,36);
 s+=text(bx,308,'已经做好墙板：'+c.boards+' 块','#7a4a12',23,720,'start');
 s+=rect(bx,326,bw,42,'#efe3c8',13,'#d8c49a',2);
 s+=rect(bx,326,Math.max(8,bw*c.boards/MAX),42,gr('goldg'),13,'#d69a3c',2);
 s+=card(Math.min(bx+bw-46,bx+Math.max(8,bw*c.boards/MAX)+56),347,86,c.boards+' 块','light',23,36);
 // 状态牌
 s+=text(486,414,'两道条一样长，才叫配套',ink,22,640);
 s+=card(700,470,430,c.eq?'正好配齐 ✓ '+c.roofs+' 套':(c.diff>0?'墙板多出 '+c.diff+' 块':'墙板还差 '+(-c.diff)+' 块'),c.eq?'green':'bad',30,62);
 s+=rect(0,0,960,640,gr('topshade'));
 return s;
}

/* 2 · 工程：整理 40 人时的图书（一格 = 1 人时） */
function library(c){
 let s=rect(0,0,960,640,gr('room'))+rect(0,492,960,148,gr('floor'))+line(0,492,960,492,'#d2b884',3);
 // 书架
 s+=rect(34,156,300,336,'#b97c3c',16,'#8a5a26',3)+rect(48,170,272,308,'#f4dcae',10);
 const cols=['#2c8573','#e0a63c','#c96a3e','#3c6f95','#7cc4ad','#c94a2c'];
 for(let r=0;r<4;r++){
  const y=180+r*74;
  s+=line(48,y+64,320,y+64,'#c79a56',5);
  let x=56;
  for(let b=0;b<10;b++){
   const w=15+(b*7+r*5)%10,h=50-(b*3+r*4)%14;
   s+=rect(x,y+64-h,w,h,cols[(b+r*2)%cols.length],2,'#00000022',1);
   x+=w+3;if(x>300)break;
  }
 }
 s+=card(184,520,336,'前 4 小时：'+c.x+' 人 → '+c.p1+' 人时','green',20,42);
 s+=card(184,570,336,'后 8 小时：'+(c.x+2)+' 人 → '+c.p2+' 人时','yellow',20,42);
 // 40 格
 const cell=56,gap=8,gx=430,gy=170;
 s+=text(gx,138,'一格 ＝ 1 人时，一共 40 人时',ink,23,720,'start');
 for(let b=0;b<40;b++){
  const X=gx+(b%8)*(cell+gap),Y=gy+Math.floor(b/8)*(cell+gap);
  const a=b<c.p1,n=!a&&b<c.p1+c.p2;
  s+=rect(X,Y,cell,cell,a?gr('mintg'):n?gr('goldg'):'#f7f0dc',10,a?'#43a894':n?'#c98c2c':'#d6c69e',2);
 }
 if(c.gap>0)s+=rect(gx-8,gy-8,8*cell+7*gap+16,5*cell+4*gap+16,'none',18,'#c0472c',5);
 s+=card(692,536,420,c.eq?'正好 40 人时 ✓':(c.gap>0?'超出 '+c.gap+' 人时':'还差 '+(-c.gap)+' 人时'),c.eq?'green':'bad',32,64);
 s+=rect(0,0,960,640,gr('topshade'));
 return s;
}

/* 3 · 销售盈亏：两件都卖 60 元 */
function shirt(cx,top,color,stroke){
 const k=.94,ty=top;
 const d='M'+(cx-56*k)+' '+(ty+34*k)+' L'+(cx-24*k)+' '+ty+' Q'+cx+' '+(ty+24*k)+' '+(cx+24*k)+' '+ty+' L'+(cx+56*k)+' '+(ty+34*k)+
  ' L'+(cx+98*k)+' '+(ty+92*k)+' L'+(cx+60*k)+' '+(ty+120*k)+' L'+(cx+54*k)+' '+(ty+196*k)+' L'+(cx-54*k)+' '+(ty+196*k)+
  ' L'+(cx-60*k)+' '+(ty+120*k)+' L'+(cx-98*k)+' '+(ty+92*k)+' Z';
 let s=path(d,color,stroke,3.2);
 s+=line(cx,ty+46*k,cx,ty+188*k,stroke,2,'8 9');
 s+=path('M'+(cx-54*k)+' '+(ty+120*k)+' H'+(cx-60*k),'none',stroke,2);
 return s;
}
function shop(c,extra){
 let s=rect(0,0,960,640,gr('room'))+rect(0,486,960,154,gr('floor'))+line(0,486,960,486,'#d2b884',3);
 s+=shade(250,398,128,18)+shade(710,398,128,18);
 s+=shirt(250,212,'#8fdcc6','#1c6b5c')+shirt(710,212,'#ffd98f','#b4701d');
 s+=card(250,196,196,'盈利 25%','green',25,44)+card(710,196,196,'亏损 25%','yellow',25,44);
 s+=card(250,418,170,'售价 60 元','light',24,44)+card(710,418,170,'售价 60 元','light',24,44);
 // 盈利那件：可拖
 s+=card(250,476,390,'1.25 × '+c.x+' ＝ '+fmt(c.s)+' 元',c.eq?'green':'ice',28,56);
 s+=text(250,522,c.eq?'正好 60 元 ✓':'按这个进价卖 '+fmt(c.s)+' 元，要卖到 60 元',c.eq?ever:'#2c5a4e',22,690);
 // 亏损那件
 if(extra){
  s+=card(710,476,390,'0.75 × 80 ＝ 60 元 ✓','green',28,56);
  s+=text(710,522,'亏损那件的进价是 80 元',ever,22,690);
  s+=card(480,586,560,'总利润：120 − 128 ＝ −8 元','bad',30,58);
 }else{
  s+=card(710,476,390,'0.75 × y ＝ 60 元','light',28,56);
  s+=text(710,522,'亏损那件的进价 y 是多少？',ink,22,690);
  s+=card(480,586,560,'两件都卖 60 元，合起来是赚还是亏？','light',25,52);
 }
 s+=rect(0,0,960,640,gr('topshade'));
 return s;
}

/* 4 · 球赛积分：先看全负队，再求胜一场 */
function league(c,extra){
 let s=rect(0,0,960,640,gr('room'));
 s+=rect(0,552,960,88,'#e2bf84')+line(0,552,960,552,'#c39a58',3)+path('M120 640 Q480 580 840 640','none','#f4dcae',5);
 s+=rect(110,158,740,272,gr('enamel'),26,'#c9ae6e',4)+rect(128,176,704,236,'#0b2c27',16,'#6f9a88',2);
 // 飞鹰队（extra 时高亮）
 if(extra)s+=rect(140,186,680,100,'#ffd98014',14,'#ffd980',3.5);
 s+=text(162,236,'飞鹰队',mint,34,780,'start')+text(318,238,'10 胜 4 负','#cdeee2',26,650,'start')+text(806,238,'24 分',gold,42,800,'end');
 s+=line(148,292,812,292,'#4b7a6c',2);
 if(!extra)s+=rect(140,298,680,100,'#ffd98014',14,'#ffd980',3.5);
 s+=text(162,348,'新星队',mint,34,780,'start')+text(318,350,'0 胜 14 负','#cdeee2',26,650,'start')+text(806,350,'14 分',gold,42,800,'end');
 // 球场上的球
 s+=dot(858,478,36,gr('ball'),'#7a2c0c',3)+path('M822 478 Q858 448 894 478','none','#8a340e',3)+path('M858 442 Q880 478 858 514','none','#8a340e',3);
 if(extra)
  s+=card(440,492,620,'10 × '+c.v+' ＋ 4 × 1 ＝ '+c.sc+' 分'+(c.eq?' ✓':''),c.eq?'green':'bad',29,58);
 else
  s+=card(440,492,620,'14 × '+c.v+' ＝ '+c.sc+' 分'+(c.eq?' ✓':''),c.eq?'green':'bad',29,58);
 s+=rect(0,0,960,640,gr('topshade'));
 return s;
}

/* 5 · 方案选择：两台空调，用几年一样贵 */
function ac(cx,top,name,tint){
 let u=rect(cx-134,top,268,94,gr('unit'),18,'#aebcb6',3);
 u+=rect(cx-118,top+58,236,20,'#dde6e1',6,'#b7c3bd',1.6)+line(cx-104,top+68,cx+104,top+68,'#a7b6b0',3);
 u+=dot(cx+100,top+28,7,'#39bf8d','#1d7a5c',1.5)+text(cx-92,top+36,name,ink,36,800,'start');
 for(let k=0;k<3;k++)u+=path('M'+(cx-78+k*70)+' '+(top+102)+' q12 18 0 34','none','#8fbccb',4);
 return u;
}
function air(c){
 let s=rect(0,0,960,640,'#f5efe0')+rect(0,0,960,300,gr('room'));
 s+=line(0,300,960,300,'#e2d3ad',3);
 s+=shade(240,338,118,12)+shade(720,338,118,12);
 s+=ac(240,172,'甲','#16695b')+ac(720,172,'乙','#a35a16');
 s+=card(240,312,196,'3000 元','yellow',25,44)+card(720,312,196,'2600 元','yellow',25,44);
 const MAXC=6200,bx=56,bw=700;
 s+=text(bx,362,'甲：3000 ＋ 320 × '+c.t+' ＝ '+c.a+' 元',ever,26,760,'start');
 s+=rect(bx,380,bw,44,'#efe3c8',14,'#d8c49a',2)+rect(bx,380,Math.max(10,bw*c.a/MAXC),44,gr('mintg'),14,'#7fd6c0',2);
 s+=text(bx,452,'乙：2600 ＋ 400 × '+c.t+' ＝ '+c.b+' 元','#a35a16',26,760,'start');
 s+=rect(bx,470,bw,44,'#efe3c8',14,'#d8c49a',2)+rect(bx,470,Math.max(10,bw*c.b/MAXC),44,gr('goldg'),14,'#d69a3c',2);
 s+=card(480,570,520,c.eq?'两台都是 '+c.a+' 元 ✓':(c.d>0?'甲比乙贵 '+c.d+' 元':'乙比甲贵 '+(-c.d)+' 元'),c.eq?'green':'bad',32,62);
 s+=rect(0,0,960,640,gr('topshade'));
 return s;
}

const draw=[factory,library,shop,league,air];
function art(i,state,extra){
 return '<svg viewBox="0 0 960 640" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" font-family="system-ui,Microsoft YaHei,sans-serif">'+defs+draw[i](state,extra)+'</svg>';
}
return {art};
})();
