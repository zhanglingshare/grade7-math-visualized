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
const px=v=>(v<0?'('+nd(v)+')':nd(v));
const fmt=v=>String(Math.round(v*100)/100).replace('-','−');
const photo=n=>'<image href="scenes/'+n+'" x="0" y="0" width="960" height="640" preserveAspectRatio="xMidYMid slice"/>';
const panel=(x,y,w,h,op,fill,edge)=>opacity(rect(x,y,w,h,fill||'#fffdf4',20,edge||'#d8c9a6',2.6),op||.93);
const dark=(x,y,w,h)=>opacity(rect(x,y,w,h,'#12211d',20,'#0b1512',3),.9);

function rc(t,c,x,y,w,h,lines){
 x=x||596;y=y||122;w=w||336;h=h||210;
 let s=dark(x,y,w,h);
 s+=text(x+w/2,y+34,t.label||'当前读数','#bfe6d8',19,700);
 s+=text(x+w/2,y+84,t.value(c.x),'#ffd273',32,820);
 (lines||[]).forEach((ln,i)=>{s+=text(x+w/2,y+126+i*32,ln,c.eq?'#8ff0cf':'#e6f2ec',19,700);});
 return s;
}
function pk(t,c,px0,py0,w,title,cols){
 const p=(typeof c.p==='number')?c.p:-1;
 w=w||540;const wide=(cols===1);const cw=wide?w-56:(w-76)/2, chh=wide?66:104;
 const ph=wide?(118+chh*4+16):(118+chh*2+66);
 let s=panel(px0,py0,w,ph,.93);
 s+=text(px0+w/2,py0+42,title||t.title,ink,(title||t.title).length>22?20:23,780);
 t.options.forEach((o,k)=>{
  const cx=wide?px0+w/2:px0+38+cw/2+(k%2)*(cw+40), cy=wide?(py0+80+chh/2+k*(chh+12)):(py0+118+chh/2+Math.floor(k/2)*(chh+14));
  const ok=(p===k&&k===t.answer), bad=(p===k&&k!==t.answer);
  s+=rect(cx-cw/2,cy-chh/2,cw,chh, ok?'#bff2df':(bad?'#ffd8c8':'#fffdf4'),14, ok?'#2fa27f':(bad?'#c8553d':'#c9b48c'),2.6);
  const txt=(wide||o.t.length<=9)?o.t:o.t;
  const fs=wide?21:(o.t.length>10?17:22);
  s+=text(cx-(wide?cw/2-18:0),cy-2,txt,ink,fs,780,wide?'start':'middle');
  if(wide){
   const tail=p===k?o.cmp:'';
   if(tail) s+=text(cx+cw/2-18,cy-2,tail,ok?'#0c6b57':'#9a3418',16,700,'end');
  }else{
   s+=text(cx,cy+26,p===k?o.cmp:'',p===k?(ok?'#0c6b57':'#9a3418'):'#7a6a4d',14,700);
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

function s0(t,c){let s=photo('ch4_m0.jpg');s+=pk(t,c,22,122,452,'πr²h 的系数、次数？',1);return s;}
function s1(t,c){let s=photo('ch4_m1.jpg');s+=pk(t,c,22,120,488,'3a＋2b＋5 的项',1);return s;}
function s2(t,c){let s=photo('ch4_m2.jpg');s+=pkRow(t,c,26,450,908,null,62);return s;}
function s3(t,c){let s=photo('ch4_m3.jpg');s+=rc(t,c,596,124,336,214,['原长 60 cm，两端各锯 '+c.x,'剩下 60−2×'+c.x+'＝'+fmt(c.l)+' cm']);return s;}
function s4(t,c){let s=photo('ch4_m4.jpg');s+=pkRow(t,c,26,114,908,'哪一组是同类项？',86);return s;}
function s5(t,c){let s=photo('ch4_m5.jpg');s+=rc(t,c,596,122,336,214,['7 筐 × 每筐 '+c.x+' ＝ 7x 个','7×'+c.x+'＋8＝'+fmt(c.l)+' 个']);return s;}
function s6(t,c){let s=photo('ch4_m6.jpg');s+=rc(t,c,28,120,332,214,['门票 4x 元，单价 '+c.x,'4×'+c.x+'＝'+fmt(c.l)+' 元']);s+=text(719,358,'单价 x 元',ink,20,780);return s;}
function s7(t,c){let s=photo('ch4_m7.jpg');s+=pk(t,c,24,122,568,'燃气费 8＋2.4(y−3)，去括号化简后是？',1);return s;}
function s8(t,c){let s=photo('ch4_m8.jpg');s+=rc(t,c,596,122,336,214,['每元 4 分，兑掉 6 分','4×'+c.x+'−6＝'+fmt(c.l)+' 分']);return s;}
function s9(t,c){let s=photo('ch4_m9.jpg');s+=rc(t,c,596,122,336,214,['礼盒 40a ＋ 彩带 5×6','40×'+c.x+'＋30＝'+fmt(c.l)+' 元']);return s;}
function s10(t,c){let s=photo('ch4_m10.jpg');s+=pk(t,c,24,120,568,'两位数 10a＋b 与 10b＋a 的和一定是？',1);return s;}

/* 11 · 快递驿站货堆：多项式的次数（点选） */
function s11(t,c){
 let s=photo('ch4_m11.jpg');
 s+=dark(560,104,348,56); s+=text(734,132,'3x²y − 2xy ＋ 5','#ffd273',26,820);
 s+=pk(t,c,24,120,470,'3x²y−2xy＋5 是几次几项式？',1);
 return s;
}
/* 12 · 水果店：苹果比柠檬多多少（去括号变号，点选） */
function s12(t,c){
 let s=photo('ch4_m12.jpg');
 s+=dark(204,196,198,46); s+=text(303,219,'苹果 3x＋4 千克','#cdeef7',19,780);
 s+=dark(560,186,204,46); s+=text(662,209,'柠檬 x−2 千克','#cdeef7',19,780);
 s+=pkRow(t,c,24,446,912,null,76);
 return s;
}

const SCENES=[s0,s1,s2,s3,s4,s5,s6,s7,s8,s9,s10,s11,s12];
const EQT=['πr²h 的系数与次数','3a＋2b＋5 的项','单项式与多项式（整式）','60−2x','合并同类项：字母与次数相同','7x＋8','4x','8＋2.4(y−3)','4a−6','40a＋30','(10a＋b)＋(10b＋a)','3x²y − 2xy ＋ 5','(3x＋4)−(x−2) ＝ ？'];
function art(i,t,c,extra){
 let body='';
 try{body=SCENES[i](t,c)}catch(e){}
 return '<svg viewBox="0 0 960 640" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" font-family="system-ui,Microsoft YaHei,sans-serif">'+defs+body+eqBand(EQT[i],c.live,c.eq)+rect(0,0,960,640,gr('topshade'))+'</svg>';
}
return {art};
})();
