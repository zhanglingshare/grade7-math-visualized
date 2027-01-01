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
const px=v=>(v<0?'('+nd(v)+')':nd(v));
const fmt=v=>String(Math.round(v*100)/100).replace('-','−');
const photo=n=>'<image href="scenes/'+n+'" x="0" y="0" width="960" height="640" preserveAspectRatio="xMidYMid slice"/>';
const panel=(x,y,w,h,op,fill,edge)=>opacity(rect(x,y,w,h,fill||'#fffdf4',20,edge||'#d8c9a6',2.6),op||.93);
const dark=(x,y,w,h)=>opacity(rect(x,y,w,h,'#12211d',20,'#0b1512',3),.9);

/* 通用：滑杆关读数卡（右侧） */
function rc(t,c,x,y,w,h,lines){
 x=x||596;y=y||122;w=w||336;h=h||210;
 let s=dark(x,y,w,h);
 s+=text(x+w/2,y+34,t.label||'当前读数','#bfe6d8',19,700);
 s+=text(x+w/2,y+84,t.value(c.x),'#ffd273',32,820);
 (lines||[]).forEach((ln,i)=>{s+=text(x+w/2,y+126+i*32,ln,c.eq?'#8ff0cf':'#e6f2ec',19,700);});
 return s;
}
/* 通用：点选关 4 选项（2×2 或 2×1 列表），px,py 左上角 */
function pk(t,c,px,py,w,title,cols){
 const p=(typeof c.p==='number')?c.p:-1;
 w=w||540;const wide=(cols===1);const cw=wide?w-56:(w-76)/2, chh=wide?68:104;
 const ph=wide?(118+chh*4+20):(118+chh*2+66);
 let s=panel(px,py,w,ph,.93);
 s+=text(px+w/2,py+42,title||t.title,ink,(title||t.title).length>22?20:23,780);
 t.options.forEach((o,k)=>{
  const cx=wide?px+w/2:px+38+cw/2+(k%2)*(cw+40), cy=wide?(py+84+chh/2+k*(chh+12)):(py+118+chh/2+Math.floor(k/2)*(chh+14));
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


/* 横向一排 4 选项（适合底部或顶部空带） */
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

function s0(t,c){let s=photo('ch2_m0.jpg');s+=rc(t,c,600,130,332,222,['−5＋'+px(c.x)+'＝'+fmt(c.l),'两天合计目标 −8 箱']);s+=text(480,520,'上午出库 5 箱记作 −5　·　下午 '+nd(c.x)+' 箱',white,22,760);return s;}
function s1(t,c){let s=photo('ch2_m1.jpg');s+=pk(t,c,24,122,540,'四笔账合计：16＋(−25)＋24＋(−35)＝？',2);return s;}
function s2(t,c){let s=photo('ch2_m2.jpg');s+=rc(t,c,596,126,336,214,['冷藏室 3℃　差 '+c.x+'℃','冷冻室 3−'+c.x+'＝'+fmt(c.l)+'℃']);s+=text(210,520,'冰箱冷冻室温度：'+fmt(c.l)+'℃',white,22,760);return s;}
function s3(t,c){let s=photo('ch2_m3.jpg');s+=rc(t,c,588,124,344,216,['前三笔 −20＋3＋5＝−12','再扣 '+c.x+' → '+fmt(c.l)+' 元']);s+=text(180,512,'钱包余额：'+nd(c.l)+' 元',white,23,800);return s;}
function s4(t,c){let s=photo('ch2_m4.jpg');s+=rc(t,c,28,124,336,214,['每天 −9℃，过 '+c.x+' 天','(−9)×'+c.x+'＝'+fmt(c.l)+'℃']);s+=text(200,522,'库温变化：'+nd(c.l)+'℃',white,23,800);return s;}
function s5(t,c){let s=photo('ch2_m5.jpg');s+=rc(t,c,600,122,332,210,['长 5 分米 × 宽 '+c.x,'面积 5×'+c.x+'＝'+fmt(c.l)+' dm²']);return s;}
function s6(t,c){let s=photo('ch2_m6.jpg');s+=pk(t,c,24,124,470,'(−2)×3×(−4)×(−5)＝？',2);return s;}
function s7(t,c){let s=photo('ch2_m7.jpg');s+=rc(t,c,600,126,332,214,['每天下降 0.13 米 × '+c.x,'共降 '+fmt(c.l)+' 米']);return s;}
function s8(t,c){let s=photo('ch2_m8.jpg');s+=pk(t,c,20,120,398,'45÷12 写成最简分数？',1);return s;}
function s9(t,c){let s=photo('ch2_m9.jpg');s+=rc(t,c,600,126,332,214,['油箱 45 L − 6×'+c.x+' L','剩油 '+fmt(c.l)+' L（目标 27）']);return s;}
function s10(t,c){let s=photo('ch2_m10.jpg');s+=rc(t,c,600,124,332,216,['对折 '+c.x+' 次','2^'+c.x+' ＝ '+fmt(c.l)+' 层']);return s;}
function s11(t,c){let s=photo('ch2_m11.jpg');s+=pk(t,c,24,124,552,'(−1)¹⁰×2＋(−2)³÷4 等于几分？',2);return s;}
function s12(t,c){let s=photo('ch2_m12.jpg');s+=rc(t,c,28,124,356,218,['光速 3×10⁸ 米/秒','3×10^'+c.x+' ＝ '+fmt(c.l)+' 米']);return s;}
function s13(t,c){let s=photo('ch2_m13.jpg');s+=pk(t,c,24,120,500,'1.804 千克精确到 0.1 千克是？',2);return s;}
function s14(t,c){let s=photo('ch2_m14.jpg');s+=rc(t,c,604,122,328,214,['每行、每列之和都是 x','3×'+c.x+'＝'+fmt(c.l)+'（总和 45）']);return s;}

/* 15 · 超市生鲜台秤：2.45 精确到哪一位（点选） */
function s15(t,c){
 let s=photo('ch2_m15.jpg');
 s+=dark(636,88,310,44); s+=text(791,110,'秤上读数 2.45 千克','#ffd273',20,780);
 s+=pk(t,c,24,124,440,'2.45 精确到哪一位？',2);
 return s;
}
/* 16 · 文具店买 x 套文具：乘法分配律（拖滑杆） */
function s16(t,c){
 let s=photo('ch2_m16.jpg');
 s+=rc(t,c,424,104,352,214,['一套：3 元＋2 元＝5 元','合起来 '+nd(c.x)+'×5＝'+fmt(c.l)+' 元（目标 60）','分开算 '+nd(c.x)+'×3＋'+nd(c.x)+'×2＝'+fmt(c.x*5)+' 元']);
 s+=dark(24,104,392,44); s+=text(220,126,'12 本笔记本（3 元）＋12 支笔（2 元）','#bfe6d8',18,760);
 return s;
}

const SCENES=[s0,s1,s2,s3,s4,s5,s6,s7,s8,s9,s10,s11,s12,s13,s14,s15,s16];
const EQT=['−5＋x＝−8','16＋(−25)＋24＋(−35)＝？','3−x＝−3','−12−x＝−19','(−9)×x＝−54','5x＝1','(−2)×3×(−4)×(−5)＝？','0.13x＝6.5','45÷12＝？','45−6x＝27','2ˣ＝64','(−1)¹⁰×2＋(−2)³÷4＝？','3×10ⁿ＝3×10⁸','1.804 ≈ ？（精确到 0.1）','3x＝45','2.45 精确到哪一位？','x×(3＋2)＝60'];
function art(i,t,c,extra){
 let body='';
 try{body=SCENES[i](t,c)}catch(e){}
 return '<svg viewBox="0 0 960 640" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" font-family="system-ui,Microsoft YaHei,sans-serif">'+defs+body+eqBand(EQT[i],c.live,c.eq)+rect(0,0,960,640,gr('topshade'))+'</svg>';
}
return {art};
})();
