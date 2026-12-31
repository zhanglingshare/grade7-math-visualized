/* 第五章 · 解方程实验室：场景绘制（沿用「生活里的数学」的浅色调色板与手绘 SVG 风格）
   4 类场景：A 天平 / B 过河（移项）/ C 去括号 / D 去分母 */
window.SolveArt=(()=>{
'use strict';
const ink='#153936',ever='#086251',white='#fffdf4',wood='#c98d4f',woodD='#7a5226';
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
 linear('woodg',['#e8bd84','#c98d4f','#a9713a'],0,1)+
 linear('river',['#d3eef3','#8fcad6','#66aec0'],0,1)+
 radial('sky',['#fdf8ea','#f1e6cf'],.5,.4)+
 radial('shade',['#22100188','#210d0000'])+'<linearGradient id="topshade" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#071716" stop-opacity=".55"/><stop offset=".15" stop-color="#071716" stop-opacity="0"/></linearGradient>'+
 '</defs>';
function card(x,y,w,label,kind='light',size=28,h=50){
 const K={light:[gr('card'),ink,white],dark:['#155047',white,'#3f7d70'],yellow:['#ffd273','#482705','#ffe9ac'],bad:['#ffe3d2','#8f2a17','#ffbfa0'],green:['#7fe9cd','#0d4a3c','#aeffef']}[kind]||[gr('card'),ink,white];
 return opacity(rect(x-w/2+1,y-h/2+6,w,h,'#351702',13),.22)+rect(x-w/2,y-h/2,w,h,K[0],13,K[2],2)+text(x,y-1,label,K[1],size);
}
const shade=(x,y,w,h=20)=>oval(x,y,w,h,gr('shade'));
const autow=(t,sz)=>Math.max(150,Math.round(String(t).length*sz*1.02)+46);

/* ---------- 方程底栏 ---------- */
function eqBand(eqText,live,ok,y=550){
 return rect(170,y,620,86,gr('card'),20,'#d8c9a6',2)+
  opacity(rect(164,y+4,632,94,'#351702',22),.10)+
  text(480,y+30,eqText,ink,33,760)+
  rect(280,y+48,400,30,ok?'#bff2df':'#f6ecd2',15,ok?'#57b99b':'#dcc9a3',2)+
  text(480,y+63,live,ok?'#0c5546':'#7a5a1f',21,760);
}
const EQT=['2x＋3＝11','3x−4＝8','4x＝2x＋6','5x−7＝2x＋8','4x−3＝2x＋5','7x−1＝4x＋8','3(x＋2)＝15','−2(x−3)＝−2','2(x−3)−(x＋4)＝−4','x/2＋x/3＝5','(x＋1)/2−1＝(x−1)/3','(2x−1)/3−(x＋1)/2＝1'];
const LSTR=['2x＋3','3x−4','4x','5x−7','4x−3','7x−1'];
const RSTR=['11','8','2x＋6','2x＋8','2x＋5','4x＋8'];

/* ---------- 记号 ---------- */
const xLabel=n=>n===1?'x':n===-1?'−x':(n<0?'−':'')+Math.abs(n)+'x';
const cLabel=n=>(n>0?'＋':'−')+Math.abs(n);
function tokens(sd){
 const a=[];
 if(sd.x)a.push([xLabel(sd.x),'green',Math.max(58,42+17*xLabel(sd.x).length)]);
 if(sd.c)a.push([cLabel(sd.c),sd.c>0?'yellow':'light',Math.max(58,42+17*cLabel(sd.c).length)]);
 return a;
}
function fmtNum(v){const r=Math.round(v*100)/100;return String(r).replace('-','−')}

/* ---------- A · 天平 ---------- */
function plate(ex,ey,val,sd){
 let s=line(ex-24,ey,ex-48,ey+84,'#8a6b3f',3)+line(ex+24,ey,ex+48,ey+84,'#8a6b3f',3);
 const py=ey+90;
 s+=path('M'+(ex-66)+' '+py+' Q'+ex+' '+(py+26)+' '+(ex+66)+' '+py+' Z','#e7b877',woodD,2)+oval(ex,py,66,10,'#f4cf9b',woodD,2);
 const tk=tokens(sd),tw=tk.reduce((a,q)=>a+q[2]+8,0)-8;let x=ex-tw/2;
 const top=py-14;
 tk.forEach(q=>{s+=card(x+q[2]/2,top-24,q[2],q[0],q[1],25,44);x+=q[2]+8});
 s+=card(ex,py+44,162,'＝ '+val+' 克',sd.c<0?'bad':'light',22,36);
 return s;
}
function scale(idx,t,c,extra){
 const d=c.d,ang=Math.max(-8,Math.min(8,-d*0.5));
 const rad=ang*Math.PI/180,L=252,cx=480,cy=188;
 const lx=cx-L*Math.cos(rad),ly=cy-L*Math.sin(rad);
 const rx=cx+L*Math.cos(rad),ry=cy+L*Math.sin(rad);
 let s=rect(0,0,960,640,gr('room'))+rect(0,462,960,178,gr('floor'))+line(0,462,960,462,'#d2b884',3);
 s+=shade(480,498,240,22);
 s+=rect(456,236,48,232,gr('woodg'),12,woodD,2)+rect(340,462,280,28,gr('woodg'),14,woodD,2);
 s+=plate(lx,ly,c.l,t.L)+plate(rx,ry,c.r,t.R);
 s+=group(rect(cx-L,cy-8,2*L,16,gr('woodg'),8,woodD,2)+oval(cx-L,cy,10,10,'#ffe6b0',woodD,2)+oval(cx+L,cy,10,10,'#ffe6b0',woodD,2),'transform="rotate('+f(ang)+' '+cx+' '+cy+')"');
 s+=oval(cx,cy,22,22,gr('goldg'),'#c68a2e',2)+text(cx,cy-1,'＝',ink,24,800);
 {const tx=c.eq?'两边一样重，天平正好平衡 ✓':'天平歪了：'+(d>0?'左边重':'右边重');s+=card(480,522,autow(tx,22),tx,c.eq?'green':'bad',22,40);}
 s+=eqBand(EQT[idx],c.live,c.eq);
 s+=rect(0,0,960,640,gr('topshade'));
 return s;
}

/* ---------- B · 过河（移项） ---------- */
function bank(x,label,sd,val,expr){
 let s=rect(x-186,152,372,266,gr('card'),22,'#d8c9a6',2)+opacity(rect(x-180,158,360,276,'#351702',24),.10);
 s+=card(x-92,192,118,label,'dark',23,40)+card(x+86,192,152,'＝ '+val,'light',23,40);
 const tk=tokens(sd),tw=tk.reduce((a,q)=>a+q[2]+10,0)-10;let bx=x-tw/2;
 tk.forEach(q=>{s+=card(bx+q[2]/2,270,q[2],q[0],q[1],29,54);bx+=q[2]+10});
 s+=text(x,342,expr,'#7c6a4a',25,720);
 return s;
}
function river(idx,t,c,extra){
 let s=rect(0,0,960,640,gr('sky'))+rect(0,430,960,210,gr('floor'))+line(0,430,960,430,'#d2b884',3);
 s+=rect(438,0,84,640,gr('river'));
 for(let k=0;k<5;k++){const y=70+k*118;s+=path('M454 '+y+' q17 -13 34 0 q17 13 34 0','none','#f2fbfd',3)}
 s+=path('M418 296 L542 296 L542 332 L418 332 Z',gr('woodg'),woodD,2);
 for(let k=0;k<6;k++)s+=line(432+k*20,296,432+k*20,332,woodD,2);
 s+=line(418,264,542,264,woodD,5)+line(418,276,542,276,woodD,3);
 [420,462,498,540].forEach(x=>s+=line(x,264,x,296,woodD,3));
 s+=card(480,236,autow('移项要变号',20),'移项要变号','yellow',20,34);
 s+=bank(222,'左边',t.L,c.l,LSTR[idx])+bank(738,'右边',t.R,c.r,RSTR[idx]);
 {const tx=c.eq?'两边相等 ✓':(c.d>0?'左边大':'右边大');s+=card(480,466,autow(tx,21),tx,c.eq?'green':'bad',21,36);}
 s+=eqBand(EQT[idx],c.live,c.eq);
 s+=rect(0,0,960,640,gr('topshade'));
 return s;
}

/* ---------- C · 去括号 ---------- */
function paren(x,y,w,h){
 return path('M'+(x-10)+' '+(y-h/2)+' Q'+(x-28)+' '+y+' '+(x-10)+' '+(y+h/2),'none','#8a6b3f',5)+
  path('M'+(x+w+10)+' '+(y-h/2)+' Q'+(x+w+28)+' '+y+' '+(x+w+10)+' '+(y+h/2),'none','#8a6b3f',5);
}
function chipRow(items,cx,y,size,h){
 const tw=items.reduce((a,q)=>a+q[2]+10,0)-10;let x=cx-tw/2;
 let s='';
 items.forEach(q=>{s+=card(x+q[2]/2,y,q[2],q[0],q[1],size,h);x+=q[2]+10});
 return {s,w:tw};
}
const BR={
 6:{a:'3',inner:[['x','green',62],['＋2','yellow',70]],out:[['3x','green',68],['＋6','yellow',68]],rd:'括号里每一项都乘 3'},
 7:{a:'−2',inner:[['x','green',62],['−3','light',70]],out:[['−2x','green',86],['＋6','yellow',68]],rd:'括号里每一项都乘 −2'},
 8:{out:[['x','green',62],['−10','yellow',82]],rd:'第二个括号每一项变号'}
};
function brackets(idx,t,c,extra){
 const B=BR[idx];
 let s=rect(0,0,960,640,gr('room'))+rect(0,478,960,162,gr('floor'))+line(0,478,960,478,'#d2b884',3);
 const y1=182,y2=388;
 s+=card(84,y1,84,'原式','dark',21,38);
 if(idx===6||idx===7){
  let x=150;
  s+=card(x+34,y1,68,B.a,'yellow',32,52);x+=86;
  const items=B.inner,tw=items.reduce((a,q)=>a+q[2]+10,0)-10;
  s+=paren(x,y1,tw,72);
  s+=chipRow(items,x+tw/2,y1,27,48).s;
  s+=text(x+tw+64,y1,'＝ '+c.r,'#1c4f45',34,760,'start');
 }else{
  let x=150;
  s+=card(x+30,y1,60,'2','yellow',28,48);x+=64;
  s+=paren(x,y1,62+10+70,72);s+=chipRow([['x','green',62],['−3','light',70]],x+(62+10+70)/2,y1,26,46).s;x+=62+10+70;
  s+=text(x+42,y1,'−','#a23926',46,800);x+=80;
  s+=paren(x,y1,62+10+70,72);s+=chipRow([['x','green',62],['＋4','yellow',70]],x+(62+10+70)/2,y1,26,46).s;
  s+=text(x+62+10+70+92,y1,'＝ −4','#1c4f45',32,760,'start');
 }
 s+=line(480,y1+46,480,y1+138,'#2f7d68',5,'10 9')+path('M463 '+(y1+126)+' L480 '+(y1+150)+' L497 '+(y1+126)+'Z','#2f7d68');
 s+=card(716,y1+92,250,B.rd,'yellow',20,36);
 s+=card(84,y2,84,'展开','dark',21,38);
 s+=chipRow(B.out,480,y2,34,58).s;
 s+=card(126,y2+84,156,'原式 ＝ '+c.l,'light',22,38)+card(834,y2+84,156,'展开 ＝ '+c.l,'light',22,38);
 {const tx=c.eq?'两种算法结果一样 ✓':'还没对上，继续调 x';s+=card(480,y2+84,autow(tx,22),tx,c.eq?'green':'bad',22,38);}
 s+=eqBand(EQT[idx],c.live,c.eq);
 s+=rect(0,0,960,640,gr('topshade'));
 return s;
}

/* ---------- D · 去分母 ---------- */
function fracBlock(x,y,n,d,val){
 const w=Math.max(88,30+25*Math.max(n.length,d.length));
 let s=rect(x-w/2,y-26,w,54,gr('card'),14,white,2)+text(x,y-17,n,ink,34,760)+
  line(x-w/2+8,y+14,x+w/2-8,y+14,ink,4)+text(x,y+38,d,'#1c4f45',30,760)+
  card(x,y+88,124,'＝ '+fmtNum(val),'light',22,36);
 return {s,w};
}
const FR={
 9:{rows:[{n:'x',d:'2'},{sign:'＋',n:'x',d:'3'},{eq:1,rhs:'5'}],rd:'两边同乘 6'},
 10:{rows:[{n:'x＋1',d:'2'},{sign:'−',n:'1',d:'1'},{eq:1,rhs:{n:'x−1',d:'3'}}],rd:'两边同乘 6'},
 11:{rows:[{n:'2x−1',d:'3'},{sign:'−',n:'x＋1',d:'2'},{eq:1,rhs:'1'}],rd:'两边同乘 6'}
};
function frac(idx,t,c,extra){
 const F=FR[idx],x0=c.x;
 let s=rect(0,0,960,640,gr('room'))+rect(0,496,960,144,gr('floor'))+line(0,496,960,496,'#d2b884',3);
 const y=184;
 const val=(q)=>{const n=(a,b,e)=>{/*eval*/return 0};
  if(q.n==='x')return x0/+q.d; if(q.n==='x＋1')return (x0+1)/+q.d; if(q.n==='2x−1')return (2*x0-1)/+q.d; if(q.n==='x−1')return (x0-1)/+q.d; return +q.n/ +q.d;};
 const parts=[];
 parts.push({w:100,draw:(x)=>card(x,y,100,'左边','dark',22,40)});
 F.rows.forEach((r,k)=>{
  if(r.sign)parts.push({w:46,draw:(x)=>text(x,y+6,r.sign,'#8a4a1a',42,800)});
  if(r.eq)parts.push({w:52,draw:(x)=>text(x,y+6,'＝','#1c4f45',42,800)});
  if(r.rhs){
   if(typeof r.rhs==='string')parts.push({w:110,draw:(x)=>card(x,y,110,r.rhs,'yellow',34,56)});
   else {const p=fracBlock(0,y,r.rhs.n,r.rhs.d,0);parts.push({w:p.w,draw:(x)=>fracBlock(x,y,r.rhs.n,r.rhs.d,val(r.rhs)).s});}
  }else{
   if(r.d==='1')parts.push({w:96,draw:(x)=>card(x,y,86,r.n,'yellow',34,52)+card(x,y+88,124,'＝ '+fmtNum(val(r)),'light',22,36)});
   else {const p=fracBlock(0,y,r.n,r.d,0);parts.push({w:p.w,draw:(x)=>fracBlock(x,y,r.n,r.d,val(r)).s});}
  }
 });
 const gap=16,total=parts.reduce((a,p)=>a+p.w,0)+gap*(parts.length-1);
 let x=480-total/2;
 parts.forEach(p=>{s+=p.draw(x+p.w/2);x+=p.w+gap});
 s+=card(480,350,560,'左边合起来 '+fmtNum(c.l)+'　　右边 '+fmtNum(c.r),c.eq?'green':'light',23,44);
 s+=card(480,432,400,c.eq?'左边 ＝ 右边 ✓':'还对不上，继续调 x',c.eq?'green':'bad',22,40);
 s+=eqBand(EQT[idx],c.live,c.eq);
 s+=rect(0,0,960,640,gr('topshade'));
 return s;
}

/* ---------- 入口 ---------- */
function art(i,t,c,extra){
 let body='';
 switch(t.grp){
  case 'A':body=scale(i,t,c,extra);break;
  case 'B':body=river(i,t,c,extra);break;
  case 'C':body=brackets(i,t,c,extra);break;
  case 'D':body=frac(i,t,c,extra);break;
 }
 return '<svg viewBox="0 0 960 640" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" font-family="system-ui,Microsoft YaHei,sans-serif">'+defs+body+'</svg>';
}
return {art};
})();
