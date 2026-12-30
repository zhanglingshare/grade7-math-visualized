// The diagrams are drawn in a 900 by 600 local coordinate system.
// Every frame is computed from the scrubber alone, including the hinged net.
window.FloatLab=(()=>{
'use strict';
const ink='#193936',green='#087763',dark='#133c3c',amber='#ffce68',rust='#a34521',red='#c64a31',cream='#fff9e9',sky='#226187',light='#bdeee0';
const c01=x=>Math.max(0,Math.min(1,x)),mix=(a,b,t)=>a+(b-a)*t;
const smooth=t=>t*t*(3-2*t),ease=(t,a,b)=>smooth(c01((t-a)/(b-a)));
const fix=x=>Math.round(x*100)/100;
const range=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
const group=(s,props='')=>'<g '+props+'>'+s+'</g>';
const alpha=(s,v)=>v<.0001?'':v>.999?s:group(s,'opacity="'+fix(c01(v))+'"');
const shift=(s,x,y,scale=1,a=0)=>group(s,'transform="translate('+fix(x)+' '+fix(y)+') rotate('+fix(a)+') scale('+scale+')"');
function rect(x,y,w,h,col,r=9,stroke='none',sw=2){
 return '<rect x="'+fix(x)+'" y="'+fix(y)+'" width="'+fix(w)+'" height="'+fix(h)+'" fill="'+col+'" rx="'+r+'" stroke="'+stroke+'" stroke-width="'+sw+'"/>'
}
const oval=(x,y,a,b,fill,stroke='none',w=1)=>'<ellipse cx="'+fix(x)+'" cy="'+fix(y)+'" rx="'+fix(a)+'" ry="'+fix(b)+'" fill="'+fill+'" stroke="'+stroke+'" stroke-width="'+w+'"/>';
const dot=(x,y,r,c,border='none',w=1)=>oval(x,y,r,r,c,border,w);
const txt=(x,y,s,c=ink,size=33,weight=700,align='middle')=>'<text x="'+fix(x)+'" y="'+fix(y+size*.348)+'" fill="'+c+'" text-anchor="'+align+'" font-weight="'+weight+'" font-size="'+size+'">'+s+'</text>';
const line=(x,y,X,Y,c=ink,w=3,d='')=>'<line x1="'+fix(x)+'" y1="'+fix(y)+'" x2="'+fix(X)+'" y2="'+fix(Y)+'" stroke="'+c+'" stroke-width="'+w+'" stroke-linecap="round" stroke-dasharray="'+(d||'none')+'"/>';
const curve=(d,stroke,w=3,fill='none',attr='')=>'<path d="'+d+'" fill="'+fill+'" stroke="'+stroke+'" stroke-width="'+w+'" stroke-linejoin="round" stroke-linecap="round" '+attr+'/>';
const pts=ps=>ps.map(p=>p.map(fix).join(',')).join(' ');
const poly=(ps,col,c='none',w=2)=>'<polygon points="'+pts(ps)+'" fill="'+col+'" stroke="'+c+'" stroke-linejoin="round" stroke-width="'+w+'"/>';
const grad=(id,cols,x=0,y=1)=>'<linearGradient id="'+id+'" x2="'+x+'" y2="'+y+'">'+cols.map((c,j)=>'<stop offset="'+j/(cols.length-1)+'" stop-color="'+c+'"/>').join('')+'</linearGradient>';
const defs='<defs>'+grad('ivory',['#fffffa','#f8ebd1'])+grad('slate',['#27544f','#0d2a2d'])+grad('gold',['#ffea9b','#ffbc44'])+grad('jade',['#dcfff1','#88dac6'])+grad('aqua',['#e8f9ff','#a6d5f8'])+grad('peach',['#fff2de','#ffb39c'])+grad('rubber',['#fb5535','#a51820'],.25,1)+grad('grip',['#66422c','#cf9352','#fbd488','#a26833','#693b22'],1,0)+grad('boxSun',['#fff4af','#ffbc37','#e79520'],.8,.7)+grad('boxSea',['#ddfff8','#5fddc7','#088b80'],.6,1)+grad('boxTop',['#fff9cf','#fbf0cd','#9ce0d4'],.52,1)+
 '<radialGradient id="ball" cx="30%" cy="22%" r="74%"><stop stop-color="white"/><stop offset=".7" stop-color="#f6e9d0"/><stop offset="1" stop-color="#b9aa93"/></radialGradient>'+
 '<radialGradient id="shade"><stop stop-color="#3d2312" stop-opacity=".38"/><stop offset="1" stop-color="#391900" stop-opacity="0"/></radialGradient>'+
 '<radialGradient id="halo"><stop stop-color="#fff5ae" stop-opacity=".86"/><stop offset="1" stop-color="#fff1ba" stop-opacity="0"/></radialGradient></defs>';
const tone=n=>n==='ink'?cream:n==='peach'?rust:n==='aqua'?sky:n==='jade'?'#075848':'#482e0c';
const paint=n=>'url(#'+(n==='ink'?'slate':n)+')';
function tag(x,y,w,h,s,f='ivory',size=32){
 const r=Math.min(14,h*.26);
 return alpha(rect(x-w/2+2,y-h/2+8,w,h,'#3b2418',r),.2)+rect(x-w/2,y-h/2+5,w,h,f==='ink'?'#062225':f==='gold'?'#b77717':f==='jade'?'#4ca693':f==='aqua'?'#639bc0':'#c09968',r)+rect(x-w/2,y-h/2,w,h,paint(f),r,f==='ink'?'#a5c5ae':'#fff8dc',1.8)+txt(x,y-1,s,tone(f),size)
}
function arrow(x,y,X,Y,color=green,w=5){
 const a=Math.atan2(Y-y,X-x),k=Math.min(Math.hypot(X-x,Y-y)*.4,15);
 return line(x,y,X,Y,color,w)+line(X,Y,X-k*Math.cos(a-.57),Y-k*Math.sin(a-.57),color,w)+line(X,Y,X-k*Math.cos(a+.57),Y-k*Math.sin(a+.57),color,w)
}
function span(x,X,y,s,c,flip=false){
 return line(x,y,X,y,c,3)+line(x,y-8,x,y+8,c)+line(X,y-8,X,y+8,c)+tag((x+X)/2,y+(flip?34:-34),Math.max(90,s.length*24+19),44,s,flip?'gold':'jade',26)
}
function paperGround(q,u){
 let s=txt(476,432,q.ink,'#514130',28,550)+line(249,461,708,461,'#8d775a',1.6);
 if(q.id==='a4')s=range(6,i=>{
  const [x,y]=[[-1,0],[0,0],[1,0],[2,0],[0,-1],[0,1]][i];
  return rect(418+x*54,426+y*24,54,24,'none',0,'#64482c',1.8)+txt(445+x*54,438+y*24,'东江岸水风月'[i],'#533923',18)
 });
 if(['b6','a16.1','b3','a17.2'].includes(q.id))return '';
 return alpha(group(s,'transform="rotate(-3 450 455) skewX(-1)"'),.57*u)
}
function lift(s,u,scale=.66){
 const k=mix(scale,1,u);
 const z=mix(.49,1,u);
 return group(s,'transform="translate('+fix(450+24*(1-u))+' '+fix(302+109*(1-u))+') rotate('+fix(-4*(1-u))+') scale('+fix(k)+' '+fix(k*z)+') translate(-450 -302)"')
}
function floor(x=450,y=442,w=334){return oval(x,y,w,55,'url(#shade)')}
function rod(x,y,X,Y,w,c){
 return line(x+2,y+5,X+2,Y+5,'#715332',w)+line(x,y,X,Y,c,w)+line(x,y-w*.18,X,Y-w*.18,'#fffcdd',w*.14)
}
function sign(n){return n>0?'＋'+n:n<0?'−'+(-n):'0'}
function digits(x,y,v,f='ink',r=70){
 const label=String(v).replace('-','−');
 return tag(x,y,r,61,label,f,34)
}
const locations={
 a1:'乒乓球馆 · 训练计数牌',b6:'书桌实验 · 两段相反的路','a16.1':'书桌实验 · 撤回一步',b3:'卷面拆解 · 圈住底数',
 a6:'书桌实验 · 两道加工工序',b4:'乒乓球馆 · 球拍价签',b7:'卷面拆解 · 字母配对',a12:'卷面拆解 · 一整组变号',
 'a17.2':'书桌实验 · 平衡秤',b20:'乒乓球馆 · 两张账单',a4:'书桌实验 · 折一只纸盒','b19.2':'书桌实验 · 直尺量两边'
};
const club=k=>['a1','b4','b20'].includes(k);

// The training card shows paired values, so a negative record never appears as a count.
function tennis(t,u,v,w){
 const n=20-4*v,active=count(v),x=274+(n-16)*72;
 let p=floor(444,444,391)+rect(51,175,795,264,'#102a2a',20)+rect(51,164,795,263,'url(#slate)',20,'#f3c977',3);
 p+=rect(76,188,143,91,'#32635c',12)+rect(76,304,143,91,'#32635c',12);
 p+=txt(148,234,'实际次数',cream,28)+txt(148,347,'训练记录',cream,28);
 for(let j=0;j<8;j++){
  const k=j+16,hi=active===k,a=274+72*j;
  p+=rect(a-32,189,64,91,hi?paint('gold'):'#052023',7)+rect(a-32,303,64,91,hi?paint('gold'):'#052023',7);
  p+=txt(a,234,k,hi?ink:cream,34)+txt(a,348,sign(k-20),hi?ink:k<20?'#ffbb99':light,31);
  if(k===20||k===23)p+=dot(a,294,5,k===20?amber:light)
 }
 p+=alpha(rect(274+7*72-33,187,66,210,'none',9,light,4),w);
 const y=156-25*Math.abs(Math.sin(4*Math.PI*v));
 p+=oval(x,169,21,7,'url(#shade)')+dot(x,y,23,'url(#ball)');
 return lift(p,u,.82)
}
function track(first,last,labels,y=314){
 const x=a=>119+(a-first)*662/(last-first);
 let p=rect(64,y-57,772,118,'#956f46',19)+rect(64,y-64,772,118,paint('ivory'),19,'#fff4d6');
 p+=arrow(95,y,810,y,ink,3);
 for(let a=first;a<=last;a++){
  p+=line(x(a),y-10,x(a),y+8,ink,2);
  if(labels[a]!=null)p+=txt(x(a),y+28,labels[a],ink,27)
 }
 return {x,p}
}
function walk(t,u,v,w,terms){
 const neg=terms?-2:-7,end=terms?4:5;
 const {x,p:base}=track(neg,end,terms?{'-2':'a',0:'0',4:'b'}:{'-7':'−7',0:'0',5:'5'});
 let p=base;
 const a=x(neg),zero=x(0),b=x(end);
 if(terms){
  const target=mix(b,x(2),v);
  p+=arrow(zero,301,b,301,green,7)+arrow(zero,301,a,301,red,7);
  p+=tag((zero+b)/2,190,204,53,'向右走 b','jade',29)+tag((zero+a)/2,190,177,53,'向左走 |a|','peach',27);
  p+=alpha(arrow(b,256,target,256,red,6),v)+dot(target,256,13,red,cream,3);
  p+=alpha(line(target,272,target,356,rust,2,'5 7')+span(zero,target,383,'a＋b＞0',green,true),v);
  p+=alpha(tag(218,414,199,48,'|a|＝−a','jade',27),w)
 }else{
  const target=x(Math.round(-7+12*v-5*w));
  p+=tag(448,150,353,55,'− (−12) 变成 ＋12','ink',30);
  p+=alpha(arrow(a,215,mix(a,b,v),215,green,7)+tag(410,212,104,44,'＋12','jade',28),v);
  p+=alpha(arrow(b,404,mix(b,zero,w),404,rust,6)+tag((b+zero)/2,399,98,45,'−5','peach',27),w);
  p+=line(target,266,target,311,ink,3)+dot(target,307,11,red,cream,3)+digits(target,265,Math.round(-7+12*v-5*w))
 }
 return floor()+lift(p,u)
}
function square(t,u,v,w){
 let s=tag(254,157,230,59,'A　−3²','peach',34)+tag(650,157,254,59,'D　(−3)²',v>.2?'jade':'ivory',34);
 for(let i=0;i<9;i++){
  const a=i%3,b=Math.floor(i/3),d=ease(u,0,.6+i*.05),h=ease(v,0,.6+i*.05);
  s+=alpha(rect(201+a*50,211+b*50,46,46,'#d09662',7)+rect(201+a*50,206+b*50,46,46,paint('peach'),7,'#fff0ca'),d);
  s+=alpha(rect(575+a*50,211+b*50,46,46,'#517a5e',7)+rect(575+a*50,206+b*50,46,46,paint('jade'),7,'#ecfff2'),h)
 }
 s+=tag(146,276,71,61,'−','ink',42)+tag(243,408,344,61,'−(3×3)＝−9','peach',33);
 s+=alpha(tag(650,408,374,61,'(−3)×(−3)＝9','jade',33),v);
 s+=alpha(tag(450,272,124,53,'选 D','gold',30),w);
 return floor()+lift(s,u)
}

// Each machine changes the whole object that passed the previous roller.
function machine(t,u,v,w){
 let p=rect(100,334,700,56,paint('slate'),27,cream,3)+line(110,395,790,395,ink,5);
 for(let j=0;j<12;j++){
  const x=143+56*j;
  p+=dot(x,361,16,'#6f9790',cream,2);
  p+=shift(line(0,-11,0,11,ink,4),x,361,1,t*720)
 }
 for(const [x,s,k,lab] of [[266,'减 3','jade','先'],[632,'乘 2','gold','再']]){
  p+=rect(x-84,158,168,172,'#1e403e',15,'#efd390',3)+rect(x-63,216,126,114,'#092626',10);
  p+=tag(x,173,176,62,lab+' '+s,k,31)
 }
 let x=mix(148,439,ease(u,.08,.98))+v*305;
 const eq=u<.53?'x':v<.63?'x−3':'2(x−3)';
 p+=tag(x,282,eq==='x'?85:eq==='x−3'?164:202,74,eq,w>.5?'gold':'ivory',36);
 p+=alpha(tag(449,440,491,52,'输入 5　→　2　→　4','jade',30),w);
 return floor(450,443)+lift(p,u)
}
function paddle(x,y,a){
 const p=rect(-26,18,54,219,paint('grip'),11,'#6a3220',4)+rect(-9,47,18,183,'#30565c',4)+
  oval(6,5,106,123,'#6d271e')+oval(2,2,106,123,'#f7cc91')+oval(0,-3,106,122,'#301d19')+oval(-3,-7,104,119,paint('rubber'),'#ff9970',2)+
  alpha(curve('M-93 3 Q-96 -79 -35 -107','#fff4de',3),.52)+
  curve('M-26 115 Q0 105 25 115 L26 155 L-26 155Z','#593219',1,paint('grip'))+
  rect(-17,122,34,13,ink,4)+dot(0,207,7,'#f8ce8a',ink);
 return shift(p,x,y,.96,a)
}
function ticket(x,y,w,h){
 let p=rect(x+5,y+9,w,h,'#906237',15)+rect(x,y,w,h,paint('ivory'),15,'#fff',2);
 p+=range(Math.floor((w-16)/21),j=>line(x+12+21*j,y+h-7,x+22+21*j,y+h-7,'#b99a75',3));
 return p
}
function shop(t,u,v,w){
 let p=floor(456,446,390)+paddle(204,261,-36+8*v);
 p+=ticket(367,140,447,306)+dot(396,165,7,ink)+txt(594,178,'球拍价签　·　以 100 元为例',rust,25);
 const n=120-24*v;
 for(const [j,a,b,col] of [[0,'原价',100,sky],[1,'涨后',120,'#b35e16'],[2,'八折',n,green]]){
  const y=237+67*j;
  p+=txt(431,y,a,ink,26)+rect(485,y-13,209,27,'#e4d9c4',4);
  p+=alpha(rect(485,y-13,b*1.74,27,col,4)+txt(790,y,(j===2&&v<1?'折算中':b+' 元'),col,25,700,'end'),j<2?1:ease(t,.32,.41))
 }
 p+=alpha(tag(240,168,163,61,'0.96a','gold',36),w);
 return lift(p,u,.81)
}
function pair(t,u,v,w){
 let p='';
 for(const [j,c,x,y] of [[0,'3',211,187],[1,'−5',211,316]]){
  p+=tag(x,y,113,89,c,'ivory',42);
  for(const [k,a,lit] of [[0,j?'x³':'xᵐ',1],[1,j?'yⁿ':'y²',v]]){
   const pos=412+k*218;
   p+=tag(pos,y,178,88,a,lit>.4?k?'gold':'jade':'ivory',56)
  }
 }
 p+=alpha(line(412,233,412,271,green,6,'7 7')+tag(408,251,134,46,'m＝3','ink',27),u)
 p+=alpha(line(630,233,630,271,rust,6,'7 7')+tag(630,251,134,46,'n＝2','ink',27),v);
 p+=alpha(tag(444,424,420,64,'2m−n＝2×3−2＝4','gold',32),w);
 return floor()+lift(p,u)
}
function flip(t,u,v,w){
 let s=tag(134,186,130,76,'4a','ivory',41)+tag(259,186,76,74,'−','peach',44);
 s+=rect(320,131,502,114,'none',23,'#ffe395',3)+rect(325,136,492,104,'none',20,'#be7430',1);
 for(const [j,name,other] of [[0,'2a','−2a'],[1,'−3b','＋3b'],[2,'＋5','−5']]){
  const x=408+j*162,show=ease(v,.21*j,.57+.21*j);
  s+=tag(x,186,141,76,name,'ivory',37);
  s+=alpha(arrow(x,248,x,291,ink,5)+tag(x,335,141,71,other,j===1?'jade':'peach',35),show)
 }
 s+=alpha(tag(134,335,130,71,'4a','ivory',39)+line(134,235,134,289,green,4,'7 8'),v);
 s+=alpha(tag(450,429,399,58,'2a＋3b−5','gold',35),w);
 return floor()+lift(s,u)
}
function scales(t,u,v,w){
 let p=rect(346,422,208,22,paint('grip'),9)+rect(435,165,30,268,paint('grip'),7,'#84531c');
 p+=rod(224,178,678,178,12,amber)+dot(450,178,23,green,cream,4)+dot(450,178,8,amber);
 for(const [x,sz] of [[224,177],[678,143]]){
  p+=line(x,178,x-sz,371,ink,3)+line(x,178,x+sz,371,ink,3);
  p+=dot(x,178,11,amber,ink,3)+curve('M'+(x-sz)+' 371 q'+sz+' 75 '+(sz*2)+' 0Z','#976022',3,paint('gold'))
 }
 const op=w>.1?'− 7':'× 6';
 p+=alpha(tag(224,229,124,51,op,'jade',31)+tag(678,229,124,51,op,'jade',31),ease(u,.2,.34)*(1-ease(v,0,.18))+ease(w,.1,.38));
 const mult=ease(u,.23,.85);
 const l=w>.48?'x':v>.65?'x＋7':v>.15?'3x＋3−2x＋4':mult>.25?'3(x＋1)−2(x−2)':'(x＋1)/2 − (x−2)/3';
 const r=w>.48?'5':mult===1?'12':mult>.25?'2 × 6':'2';
 p+=tag(225,320,360,79,l,'ivory',l.length>14?26:l.length>8?31:39)+tag(678,320-22*Math.sin(Math.PI*mult),212,79,r,'gold',42);
 p+=alpha(tag(448,428,295,54,'验算　3−1＝2','ink',28),w);
 return floor()+lift(p,u)
}
function receipts(t,u,v,w){
 let p=floor(449,442,390)+ticket(66,143,766,300);
 const {n,ab,bb}=fee(w),x=242,k=4.05;
 const row=(label,y,size,color,val,split=false)=>{
  let s=txt(152,y,label,ink,29)+rect(x,y-16,405,32,'#e5dfd1',4);
  if(split){
   s+=rect(x,y-16,50*k,32,'#b1c6bd',4)+rect(x+50*k,y-16,(size-50)*k,32,color,4);
   s+=line(x+50*k,y-25,x+50*k,y+25,rust,3)
  }else s+=rect(x,y-16,k*size,32,color,4);
  return s+txt(791,y,typeof val==='number'?val+' 元':val,ink,30,700,'end')
 };
 p+=row('原价',201,n,'#fab84a',n,true);
 p+=txt(339,257,'原价 50',green,26)+txt(517,257,'只折这段',rust,26)+line(443,232,443,271,rust,2,'5 4');
 const a=mix(n,ab,v),b=mix(n,bb,v);
 const due=cost=>!v?'待算':v<1?'折算中':Math.round(cost*10)/10;
 p+=row('甲',307,a,'#4c92bb',due(a));
 p+=row('乙',384,b,'#ed9e2f',due(b),true);
 return lift(p,u,.81)
}

// A one-unit square stays fixed. Each side hinges about its own edge;
// the lid uses the already rotated eastward edge of the right-hand face.
function faces(angle,lid,ends){
 const c=Math.cos(angle),z=Math.sin(angle),f=Math.cos(ends),h=Math.sin(ends);
 const dx=.5+c,dz=z,tx=dx+Math.cos(angle+lid),tz=dz+Math.sin(angle+lid);
 const side=k=>[[.5*k,-.5,0],[k*dx,-.5,dz],[k*dx,.5,dz],[.5*k,.5,0]];
 const end=k=>[[-.5,.5*k,0],[.5,.5*k,0],[.5,k*(.5+f),h],[-.5,k*(.5+f),h]];
 return [
  ['江',[[-.5,-.5,0],[.5,-.5,0],[.5,.5,0],[-.5,.5,0]],'boxTop'],
  ['东',side(-1),'boxSun'],['岸',side(1),'boxSun'],
  ['风',end(-1),'boxSea'],['月',end(1),'boxSea'],
  ['水',[[dx,-.5,dz],[tx,-.5,tz],[tx,.5,tz],[dx,.5,dz]],'boxTop']
 ]
}
function box(t,u,v,w){
 const tilt=mix(.46,.59,u)-.06*w,yaw=-.045+.18*u+.12*v+.34*w;
 const turn=Math.PI/2,fold=turn*v,cap=turn*ease(t,.73,.93),ends=turn*ease(t,.66,.84);
 const size=96+54*u+36*w;
 const centerX=489-39*u-.5*size*(1-v),centerY=391-84*u+45*v-5*w;
 const ca=Math.cos(yaw),sa=Math.sin(yaw),ct=Math.cos(tilt),st=Math.sin(tilt);
 const project=([x,y,z])=>{
  const l=x*sa+y*ca;
  return [centerX+size*(x*ca-y*sa),centerY+size*(l*st-z*ct),l*ct+z*st]
 };
 const list=faces(fold,cap,ends).map(([name,vs,style])=>{
  const points=vs.map(project);
  const center=[0,1,2].map(j=>points.reduce((a,b)=>a+b[j],0)/4);
  return {name,points:points.map(p=>p.slice(0,2)),z:center[2],pos:center.slice(0,2),style}
 });
 const pos=k=>list.find(f=>f.name===k).pos;
 let p=oval(461,432,319-92*w,68,'url(#halo)')+floor(469,431,233-64*w);
 for(const m of list)p+=alpha(poly(m.points.map(([a,b])=>[mix(a,a+20,u),440+(b-350)*.17]),ink,'none'),.07*u);
 const bottom=pos('江');
 p+=alpha(line(bottom[0],bottom[1],470,437,'#fff5b0',3,'3 7'),u);
 for(const face of [...list].sort((a,b)=>a.z-b.z)){
  const {style,points,name}=face;
  const main=style==='boxSun',border=main?'#ab570e':'#215f5c';
  p+=poly(points.map(([x,y])=>[x+1,y+3]),'none',border,3.3);
  p+=alpha(poly(points,paint(style)),main?.94-.16*w:style==='boxSea'?.87-.44*w:.9-.24*v);
  p+=poly(points,'none',main?'#ffe79b':'#e0fff7',3.5);
  const inside=points.map(([aa,bb])=>[mix(aa,face.pos[0],.065),mix(bb,face.pos[1],.065)]);
  p+=alpha(poly(inside,'none',border,1.6),.6);
  p+=alpha(poly([points[0],points[1],inside[1],inside[0]],'#fff'),.42)
 }
 const callout=(m,x,y)=>{
  const [a,b]=pos(m);
  return line(a,b,x,y,'#75451d',4)+line(a,b,x,y,'#ffe9a0',2)+dot(a,b,7,'#ffca41',ink,2)+tag(x,y,80,57,m,'ink',35)
 };
 const sideTags=ease(t,.387,.454);
 for(const {name,style,pos:[a,b]} of list){
  const fade=style==='boxSun'?1-sideTags:name==='江'?1-ease(t,.655,.72):name==='水'?1-ease(t,.39,.52):1-ease(t,.64,.74);
  p+=alpha(txt(a,b,name,style==='boxSun'?'#633500':ink,27+7*u,750),fade)
 }
 p+=alpha(callout('东',122,251)+callout('岸',774,251),sideTags);
 p+=alpha(callout('水',710,147),ease(t,.46,.53));
 const [a,b]=pos('东'),[d,e]=pos('岸'),xm=(a+d)/2,ym=(b+e)/2;
 p+=alpha(arrow(xm,ym,a+12,b+3,ink,3.5)+arrow(xm,ym,d-12,e-3,ink,3.5)+dot(xm,ym,6,cream,ink,2),ease(t,.465,.57));
 return p
}
function ruler(t,u,v,w){
 const x=n=>105+41*n,a=x(0),b=x(12),c=x(w<.5?8:16),m=x(w<.5?4:8);
 let p=rect(43,292,813,123,'#a66121',10)+rect(43,285,813,122,'url(#gold)',10,'#fff5bc');
 p+=range(37,i=>{
  const n=i-1,a=x(n*.5);
  return line(a,287,a,n%2===0?321:304,'#573b25',n%2===0?2.5:1.6)+(n%2===0&&n>=0?txt(a,348,n/2,'#573b25',25):'')
 });
 p+=txt((a+b)/2,379,'AB＝12 厘米',ink,25);
 p+=line(a,382,(a+b)/2-96,382,'#973312',5)+line((a+b)/2+96,382,b,382,'#973312',5);
 p+=line(x(-.65),266,x(17.5),266,ink,4);
 const post=(x,k,col,y=211)=>line(x,y,x,281,ink,3)+dot(x,266,8,cream,ink,2.5)+tag(x,y,63,51,k,col,31);
 p+=post(a,'A','ink')+post(b,'B','ink');
 p+=alpha(post(x(8),'C','jade')+post(x(16),'C','jade')+span(x(8),b,161,'4 厘米',green)+span(b,x(16),161,'4 厘米',green),1-ease(v,0,.29));
 const one=ease(v,.3,.6)*(1-ease(w,0,.24)),two=ease(w,.73,1);
 const show=one+two;
 if(show>0)p+=alpha(line(a,266,c,266,green,7)+post(a,'A','ink')+post(b,'B','ink')+post(c,'C','jade')+post(m,'M','gold')+span(m,b,165,w<.5?'BM＝8':'BM＝4',rust),show);
 if(w>.02&&w<.97)p+=alpha(post(x(8),'C','jade')+post(x(16),'C','jade'),1-show);
 return floor()+lift(p,u)
}
const draw={a1:tennis,b6:(...args)=>walk(...args,true),'a16.1':(...args)=>walk(...args,false),b3:square,a6:machine,b4:shop,b7:pair,a12:flip,'a17.2':scales,b20:receipts,a4:box,'b19.2':ruler};
const captions={
 a1:['从标准的 20 下出发','记录退 4 格，实际次数也退 4 格','实际次数 − 标准次数 ＝ 记录'],
 b6:['用两段路表示两个数','向左退，仍然在 0 右边','两段路拼起来，正好是 b'],
 'a16.1':['手指先停在 −7','撤回向左走的 12 格','最后再向左走 5 格'],
 b3:['负号留在方格外面','括号把负号也圈进了底数','先看括号，再数负因数'],
 a6:['第一道工序，先减掉 3','整个结果进入第二道工序','用 5 试一次，看出料口的结果'],
 b4:['第一张价签，按原价涨两成','第二张价签，按新价打折','涨了 20 元，少了 24 元'],
 b7:['先配对两张 x 卡片','再配对两张 y 卡片','把找到的数放回最后一问'],
 a12:['圈起要拿走的整组卡片','每张卡片都要翻转符号','只有同类项可以放在一起'],
 'a17.2':['秤的两边，都扩大到原来的 6 倍','左边展开，再把同类项合并','两边都减去 7，秤仍然平衡'],
 b20:['把账单在 50 元处分开','蓝条是甲，乙只给黄条打折','调到原价 100 元，两条等长'],
 a4:['用手按住中间的“江”','“东”和“岸”各立起一个直角','“水”盖住“江”，“东”正对“岸”'],
 'b19.2':['从 B 出发，左右各量 4 厘米','先把 C 放在刻度 8','再把 C 放在刻度 16，重找中点']
};
const step=t=>t<.316?0:t<.657?1:2;
const count=v=>Math.round(20-4*v);
const fee=w=>{
 const n=80+Math.round(w*20);
 return {n,ab:n*8/10,bb:50+(n-50)*6/10}
};
function link(id,t){
 if(id==='boat')return field.fuel(t);
 const v=ease(t,.32,.55),w=ease(t,.66,.91);
 if(id==='a1'){
  const a=count(v),d=20-a;
  return w>.8?'16 − 20 ＝ −4':d?'20 − '+d+' ＝ '+a+' 下':'20 下，记作 0'
 }
 if(id==='b20'){
  const {n,ab,bb}=fee(w);
  return v<1?'80 − 50 ＝ 30 元':n===100?'甲 ＝ 乙 ＝ 80 元':'甲比乙少 '+Math.round((bb-ab)*10)/10+' 元'
 }
 if(id==='b4')return v<1?'100 × 1.2 ＝ 120':'120 × 0.8 ＝ 96';
 if(id==='a16.1'){
  const a=Math.round(-7+12*v-5*w);
  return '现在停在 '+String(a).replace('-','−')
 }
 if(id==='a4')return v<1?'按住“江”':w<1?'“东”和“岸”面对面':'“水”正对“江”';
 if(id==='b19.2')return w>.75?'M 在 8，BM＝4':v>.55&&w<.25?'M 在 4，BM＝8':'C 有两个位置';
 if(id==='a17.2')return w>.48?'x＝5':v>.65?'x＋7＝12':'右边 2 × 6 ＝ 12';
 return ''
}
const field=window.FieldIllustrations?.({ink,green,dark,amber,rust,red,cream,sky,light,mix,ease,fix,range,alpha,shift,rect,oval,dot,txt,line,curve,poly,tag,arrow,lift,floor,paint,step,defs});
function art(q,t){
 if(q.meta)return field.art(q,c01(t));
 t=c01(t);
 const u=ease(t,0,.195),v=ease(t,.32,.55),w=ease(t,.66,.91);
 const k=q.id,j=step(t);
 const s=captions[k][j];
 const body=(club(k)?'':paperGround(q,u))+draw[k](t,u,v,w);
 const plate=rect(38,495,824,78,'#102d2b',16,'#fff5ce',1.2)+rect(54,509,63,50,'#ffcf70',10)+txt(85,533,'0'+(j+1),ink,26)+txt(136,532,s,cream,Math.min(31,665/s.length),640,'start');
 return '<svg xmlns="http://www.w3.org/2000/svg" aria-hidden="true" viewBox="0 0 900 600" font-family="system-ui,Microsoft YaHei,sans-serif">'+defs+body+plate+'</svg>'
}
return {art,faces,step,link,fee,place:k=>locations[k],club}
})();
