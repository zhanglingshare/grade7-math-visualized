window.LifeArt=(()=>{
'use strict';
const {signed,number,two}=window.LifeLab;
const ink='#153936',ever='#086251',paper='#fff8e7',gold='#ffd273',orange='#f29436',white='#fffdf4',mint='#80e9cf',blue='#366d92',red='#a23926';
const pi=Math.PI,rad=deg=>deg*pi/180,cs=Math.cos,sn=Math.sin,f=x=>Math.round(x*100)/100;
const each=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
function group(s,attrs){return '<g '+attrs+'>'+s+'</g>'}
function move(s,x,y,scale=1,rotation=0){return group(s,'transform="translate('+f(x)+' '+f(y)+') rotate('+f(rotation)+') scale('+scale+')"')}
const opacity=(s,k)=>group(s,'opacity="'+f(k)+'"');
function rect(x,y,w,h,c,r=0,b='none',sw=2){return '<rect x="'+f(x)+'" y="'+f(y)+'" width="'+f(w)+'" height="'+f(h)+'" rx="'+r+'" fill="'+c+'" stroke="'+b+'" stroke-width="'+sw+'"/>'}
function oval(x,y,rx,ry,c,b='none',w=2){return '<ellipse cx="'+f(x)+'" cy="'+f(y)+'" rx="'+f(rx)+'" ry="'+f(ry)+'" fill="'+c+'" stroke="'+b+'" stroke-width="'+w+'"/>'}
const dot=(x,y,r,c,b,w)=>oval(x,y,r,r,c,b,w);
function path(d,c,b='none',w=2,attrs=''){return '<path d="'+d+'" fill="'+c+'" stroke="'+b+'" stroke-width="'+w+'" stroke-linecap="round" stroke-linejoin="round" '+attrs+'/>'}
const line=(x,y,X,Y,c,w=3,dash='')=>path('M'+f(x)+' '+f(y)+' L'+f(X)+' '+f(Y),'none',c,w,dash?'stroke-dasharray="'+dash+'"':'');
const text=(x,y,t,c=ink,size=32,weight=690,anchor='middle')=>'<text x="'+f(x)+'" y="'+f(y+size*.34)+'" fill="'+c+'" font-size="'+size+'" font-weight="'+weight+'" text-anchor="'+anchor+'">'+t+'</text>';
const polygon=(ps,c,b,w)=>path('M'+ps.map(p=>p.map(f).join(' ')).join('L')+'Z',c,b,w);
function arrow(x,y,X,Y,c,w=5){
 const d=Math.hypot(X-x,Y-y);
 if(d<1)return '';
 const a=Math.atan2(Y-y,X-x),h=Math.min(17,d*.33);
 return line(x,y,X,Y,c,w)+line(X,Y,X-h*cs(a-.53),Y-h*sn(a-.53),c,w)+line(X,Y,X-h*cs(a+.53),Y-h*sn(a+.53),c,w)
}
const gr=id=>'url(#'+id+')';
function stops(colors){return colors.map((c,i)=>'<stop offset="'+i/(colors.length-1)+'" stop-color="'+c+'"/>').join('')}
const linear=(id,colors,x=0,y=1)=>'<linearGradient id="'+id+'" x2="'+x+'" y2="'+y+'">'+stops(colors)+'</linearGradient>';
const radial=(id,colors,x=.5,y=.5)=>'<radialGradient id="'+id+'" cx="'+x+'" cy="'+y+'" r=".72">'+stops(colors)+'</radialGradient>';
const defs='<defs>'+linear('brass',['#9b632c','#fadc91','#fff4c3','#d99749','#99541e'],.72,1)+linear('enamel',['#51877b','#1d5952','#143e3c','#102826'])+
 linear('card',['#fffefa','#fff5d9'])+linear('steel',['#bbd3c8','#f9fff9','#a0ae9e','#6e8079'])+
 linear('cab',['#fff5ae','#ffd046','#efa222','#9c540d'])+linear('glass',['#9cbfcc','#658b9d','#234357','#132d39'],.3,1)+
 linear('rubber',['#38404a','#101418','#292f31'])+linear('float',['#d9e6e8','#ffffff','#eff0e7','#aec6c4'])+
 linear('water',['#fcd494','#ef8a4b','#c24630'])+linear('ab',['#d9fff0','#71d4b8','#36ab95'],.82,.6)+
 linear('bc',['#deedff','#84bfeb','#589bd3'],.7,.55)+linear('ca',['#fff1ab','#ffcd73','#e99836'],.72,.58)+
 radial('fruit',['#fff4ae','#ffd343','#f59511','#d45105','#8f3104'],.34,.24)+radial('dial',['#fffef4','#fffae7','#e2d1ae'])+
 '<radialGradient id="shade"><stop stop-color="#221001" stop-opacity=".5"/><stop offset="1" stop-color="#210d00" stop-opacity="0"/></radialGradient></defs>';
function card(x,y,w,label,kind='light',size=31,h=55){
 const [bg,color,border]=({light:[gr('card'),ink,white],dark:[gr('enamel'),white,'#719f8d'],yellow:[gold,'#482705','#ffe9ac'],bad:['#ffead9',red,'#ffc1a3'],green:[mint,ink,'#aeffef'],ice:['#c9eaff','#184869','#ebf8ff']})[kind];
 return opacity(rect(x-w/2+1,y-h/2+6,w,h,'#351702',13),.24)+rect(x-w/2,y-h/2,w,h,bg,13,border,2)+text(x,y-1,label,color,size)
}
const shadow=(x,y,w,h=33)=>oval(x,y,w,h,gr('shade'));
const label=(x,y,t,c=ink,size=32)=>text(x,y,t,c,size,730);
function fruit(x,y,k,a){
 let body=oval(0,4,42,39,gr('fruit'),'#bd6315',1)+opacity(oval(-12,-15,15,8,'#ffedb0'),.38);
 for(let i=0;i<16;i++){
  const p=i*2.41,b=11+23*(i%7)/7;
  body+=opacity(dot(cs(p)*b,sn(p)*b+3,1.2,'#fff2a2'),.28)
 }
 body+=path('M-5 -30Q-12 -49 23 -43Q10 -28 -5 -30Z','#47823c','#266535')+line(-4,-30,13,-40,'#97b967',1.7)+line(-6,-30,-10,-38,'#774d16',3);
 return move(body,x,y,k,a)
}
const scale=({d,total},extra)=>{
 let s=shadow(470,481,330,36);
 s+=rect(385,285,190,62,gr('steel'),12,'#a4926d',3)+rect(264,322,432,151,'#122b27',29)+rect(263,310,434,150,gr('enamel'),29,'#c4d6bd',3);
 s+=rect(293,334,374,98,'#0a2521',18,'#b59e60',3)+text(477,384,total+' 克','#c9ffcd',59,650);
 s+=path('M214 277L746 277L704 308L252 308Z',gr('steel'),'#52695c',3)+rect(206,266,550,20,gr('steel'),7,'#64756a',2);
 s+=rect(250,183,460,87,'#a26431',14,'#fcd595',4);
 for(const [i,y] of [[0,201],[1,164],[2,213]]){
  for(let j=0;j<5-i;j++)s+=fruit(304+44*i+88*j,y+(j%2)*6,1.05,(j-i)*19-27)
 }
 s+=path('M240 206H720L706 269H254Z','#b9733a','#814c22',2)+rect(238,200,484,14,'#fed494',5)+rect(250,252,460,10,'#eebd77',3);
 for(const x of [264,696])s+=rect(x-12,202,24,63,'#e8ae64',4)+dot(x,218,3,'#69401b')+dot(x,248,3,'#69401b');
 s+=text(480,232,'标准 2500 克','#fff7d9',29);
 const p=v=>327+5*v;
 s+=rect(63,495,834,116,gr('card'),22,white,2);
 s+=line(p(-40),560,p(80),560,ink,4);
 for(let h=-40;h<=80;h+=5)s+=line(p(h),560,p(h),h%10===0?578:570,ink,2);
 s+=text(804,536,'偏差（克）',ink,25);
 for(const v of [-30,0,65])s+=text(p(v),592,signed(v),ink,25);
 s+=line(p(0),542,p(0),576,ever,4);
 if(extra){
  s+=line(p(-30),537,p(65),537,red,5)+card((p(-30)+p(65))/2,530,159,'相差 95','yellow',26,39);
  for(const v of [-30,65])s+=line(p(v),520,p(v),560,red,4)+dot(p(v),560,8,red)
 }else{
  s+=line(p(0),560,p(d),560,d<0?red:ever,7)+dot(p(d),559,10,d<0?red:ever,white,2);
  s+=card(p(d),522,110,signed(d),d<0?'bad':'green',28,41)
 }
 return s
};
function thermometer({end,rise,below,above},extra){
 const y=n=>333-56*n,top=y(end);
 let s=shadow(314,597,240,28)+rect(194,105,255,489,gr('brass'),53,'#65482d',4)+rect(204,113,235,472,gr('card'),44,'#be985d',2);
 s+=rect(267,133,45,391,'#c5bab1',22,'#69573c',2)+rect(273,140,33,390,'#ffe4cd',15);
 s+=rect(275,top,29,536-top,gr('water'),12)+dot(289,535,35,'#b73b23','#672d24',3)+dot(278,521,9,'#ef9a6d')+line(280,top+9,280,503,'#ffb875',4);
 for(let n=-3;n<=3;n++){
  s+=line(324,y(n),354,y(n),ink,4)+text(391,y(n),n===0?'0':signed(n),n===0?red:ink,31);
  if(n<3)s+=line(324,y(n)-28,342,y(n)-28,ink,2)
 }
 s+=line(184,333,260,333,'#ffefa9',4,'9 8')+line(448,333,654,333,'#ffefa9',4,'9 8')+card(125,333,121,'零度','yellow',28,48);
 s+=line(262,top,221,top,'#b3462a',6)+dot(261,top,6,red);
 s+=line(453,501,675,501,'#c8efff',4,'8 8')+card(762,501,204,'起点 −3℃','ice',30);
 if(extra){
  if(below)s+=arrow(507,501,507,y(Math.min(0,end)),mint,7)+card(578,(501+y(Math.min(0,end)))/2,110,below+' 格','green',29,49);
  if(above)s+=arrow(507,333,507,top,gold,7)+card(578,(333+top)/2,110,above+' 格','yellow',29,49)
 }else if(rise){
  s+=arrow(503,501,503,top,white,7)+card(582,(501+top)/2,160,'升了 '+rise+'℃','dark',31)
 }
 s+=line(453,top,503,top,white,4,'6 6')+card(756,Math.min(top,422),208,'终点 '+number(end)+'℃','light',30);
 if(!rise)s+=line(757,458,757,471,white,4);
 return s
}
function auto(x,y,n){
 let t=shadow(0,55,141,13)+path('M-117 24L-113 -5Q-107 -13 -78 -18L-52 -46Q-42 -55 -31 -56L32 -56Q48 -54 81 -20L118 -10Q131 -6 133 10L132 36Q116 45 79 43H-89Q-119 44 -120 31Z',gr('cab'),'#70440c',2.5);
 t+=path('M-68 -18L-47 -43Q-44 -47 -31 -47H-9V-18Z M0 -47H29Q39 -47 68 -18H0Z',gr('glass'),'#59420c',2);
 t+=line(-112,7,127,7,'#146258',10)+line(-6,-17,-6,37,'#9b6118',2)+line(-47,-7,-35,-7,ink,2)+line(6,-7,18,-7,ink,2);
 t+=rect(-20,-72,46,16,gr('cab'),4,ink,1.5)+rect(-116,-2,12,17,'#bd4029',4)+rect(116,-4,16,13,'#fffde0',5);
 for(const k of [-77,89]){
  t+=dot(k,38,27,gr('rubber'),'#202421',3)+dot(k,38,15,gr('steel'),ink,2);
  t+=move(each(4,i=>line(13*cs(i*pi/2),13*sn(i*pi/2),0,0,'#546358',3)),k,38,1,n*100)+dot(k,38,4,'#222d31')
 }
 return move(t,x,y,.91)
}
function road({km,over,fare,wrong},extra){
 const x=v=>92+82*v,now=x(km);
 let s=card(193,184,285,'起步价  8 元','dark',33,67)+card(764,184,282,'车费  '+number(fare)+' 元','yellow',34,67);
 s+=rect(42,493,876,119,'#102e33',20,'#609089',2)+line(x(0),541,x(9),541,'#577474',12);
 s+=line(x(0),541,x(Math.min(3,km)),541,mint,14);
 if(over>0)s+=line(x(3),541,now,541,'#ffa444',14);
 for(let i=0;i<=9;i++)s+=dot(x(i),541,i===3?10:6,i<=km?white:'#95a7a1')+text(x(i),576,i,i===3?gold:white,28);
 s+=text(876,576,'千米',white,24)+line(now,468,now,491,white,4,'5 5')+dot(now,540,11,gold,ink,3);
 s+=text(214,515,'起步段',mint,25)+text(605,515,'超出 '+over+' 千米','#ffbf69',25);
 if(extra){
  s+=rect(x(0)-10,531,x(Math.min(km,3))-x(0)+20,20,'#e85739',9,white,2);
  s+=card(620,273,522,'误算 '+number(wrong)+' 元　多收 '+number(wrong-fare)+' 元','bad',31,60);
  s+=line(113,310,113,529,'#ff7053',5,'8 8')+card(183,283,282,'红段重复收费','bad',30);
 }
 s+=auto(now-7,404,km);
 return s
}

// Each pair of rectangular faces is translated along its normal.
// ab is horizontal, bc is a side and ca is the front or back.
function panels(w,d,h,gap){
 const x=w/2,y=d/2,z=h/2,L=gap;
 const out=[];
 for(const k of [-1,1]){
  out.push([0,k,[[-x,-y,k*(z+L)],[x,-y,k*(z+L)],[x,y,k*(z+L)],[-x,y,k*(z+L)]]]);
  out.push([1,k,[[k*(x+L),-y,-z],[k*(x+L),y,-z],[k*(x+L),y,z],[k*(x+L),-y,z]]]);
  out.push([2,k,[[-x,k*(y+L),-z],[x,k*(y+L),-z],[x,k*(y+L),z],[-x,k*(y+L),z]]])
 }
 return out
}
function boxes({gap,pair},extra){
 const g=gap/100;
 const a=rad(33+6*g),b=rad(27+5*g);
 function project([x,y,z]){
  const rear=x*sn(a)-y*cs(a);
  return [x*cs(a)+y*sn(a),rear*sn(b)-z*cs(b),rear*cs(b)+z*sn(b)]
 }
 let s='';
 for(const large of [false,true]){
  const x=large?672:243,y=large?339:355,size=[large?249:166,large?154:77,large?133:66.5],away=(large?85:89)*g;
  let faces=panels(...size,away).map(([type,k,pts])=>{
   const projected=pts.map(project),center=[0,1,2].map(i=>projected.reduce((s,v)=>s+v[i],0)/4);
   return {type,k,vertices:projected.map(p=>p.slice(0,2)),center}
  }).sort((a,b)=>a.center[2]-b.center[2]);
  s+=shadow(x,large?509:469,large?240:170,53);
  let body='';
  for(const {center:[u,v],vertices} of faces){
   body+=opacity(line(u,v,0,0,ink,2.1,'5 5'),.48*g)
  }
  const labels=[];
  for(const {type,k,vertices,center} of faces){
   const [u,v,z]=center,show=pair===3||pair===type,col=['ab','bc','ca'][type],edge=['#086959','#244c77','#8a4d0b'][type];
   const face=polygon(vertices,gr(col),edge,2.6)+polygon(vertices.map(([x,y])=>[x*.95+u*.05,y*.95+v*.05]),'none',white,1.8);
   body+=opacity(face,show?(z>0?.96:pair===3?.74:.91):.14);
   if(show&&(z>0||pair!==3&&g>.55))labels.push([u,v,large?['3ab','4bc','3ca'][type]:col,z>0?1:.86])
  }
  for(const [u,v,word,op] of labels)body+=opacity(text(u,v,word,ink,large?30:24),op);
  s+=move(body,x,y);
  s+=card(x,568,large?393:346,large?'大盒　1.5a × 2b × 2c':'小盒　a × b × c','dark',large?29:30,56)
 }
 return s
}
function boat(x,y,dir,returning){
 let b=shadow(0,4,84,30);
 for(let j=0;j<4;j++)b+=opacity(path('M42 -3Q8 '+(-20-j*4)+' -91 '+(-22-j*10)+' M42 3Q8 '+(20+j*4)+' -91 '+(22+j*10),'none','#d4fff0',2.5),.83-j*.18);
 b+=path('M-63 -21Q14 -36 70 0Q14 36 -63 21Z',gr('float'),'#243c44',3)+path('M-52 -16Q8 -25 54 0Q8 25 -52 16Z',returning?'#ffba42':'#2a9582','#245e5e',2);
 b+=rect(-49,-12,27,24,'#955623',4)+line(-39,-10,-39,10,'#d9a460',2)+rect(-19,-17,45,34,gr('float'),8)+path('M14 -14Q34 0 14 14L7 13L7 -13Z',gr('glass'),ink,1.5)+rect(-12,-9,13,18,'#70a3b0',3)+line(44,0,55,0,white,2);
 return move(b,x,y,.9,dir===-1?180:0)
}
function river({down,up,gap,x,elapsedHours=5},extra){
 const k=15.45,A=130,B=A+down*k,C=B-up*k;
 let s='';
 for(let i=0;i<8;i++){
  const left=80+i*110;
  s+=opacity(arrow(left,313,left+60,313,'#d4fff1',3),.62)
 }
 s+=card(472,313,281,'水流  3 千米/时  →','dark',28,46);
 s+=line(A,157,A,491,white,4,'7 9')+line(B,155,B,471,white,3.7,'6 7');
 s+=card(130,146,168,'出发码头','light',30,52)+card(B,146,140,'折返处','light',30,52);
 const out=Math.min(1,elapsedHours/2),back=Math.max(0,(elapsedHours-2)/3);
 const at=A+(B-A)*out,home=B+(C-B)*back;
 s+=opacity(line(A,242,B,242,white,5,'5 8')+line(B,413,C,413,white,5,'5 8'),.65);
 s+=line(A,242,at,242,mint,8)+line(B,413,home,413,gold,8);
 s+=arrow(A,242,A+(B-A)*.53,242,mint,7)+arrow(B,413,B-(B-C)*.6,413,gold,7);
 s+=dot(A,242,10,white,ever,3)+dot(B,413,10,white,ever,3);
 if(out<1||back>=1)s+=boat(at,242,1,false);
 if(out>=1)s+=boat(home,413,-1,true);
 const e=extra?'2(x＋3)':'顺水 2 小时　'+down+' 千米',r=extra?'3(x−3)':'逆水 3 小时　'+up+' 千米';
 s+=card(Math.max(373,(A+B)/2),200,extra?208:350,e,'green',29,47)+card(Math.max(477,(B+C)/2+68),468,extra?211:351,r,'yellow',29,47);
 if(back<1){
  const mins=Math.floor(elapsedHours*60);
  return s+card(300,563,480,'已航行 '+Math.floor(mins/60)+' 小时 '+(mins%60)+' 分','light',30,56)
 }
 s+=line(C,435,C,513,gold,4,'7 6')+dot(C,515,7,gold,ink);
 if(!gap)s+=card(A+9,553,228,'回到码头','green',29,52);
 else{
  s+=line(A,515,C,515,gold,6)+dot(A,515,7,white)+card(202,560,290,(gap>0?'还差 ':'多走 ')+Math.abs(gap)+' 千米','yellow',31,51)
 }
 return s
}
const polar=(r,a)=>[r*sn(rad(a)),-r*cs(rad(a))];
function clock({m,minute,h,angle,still},extra){
 const radius=224;
 let s=shadow(431,574,298,52);
 const p=polar;
 let face=dot(0,9,radius+9,'#58361c')+dot(0,0,radius+9,gr('brass'),'#7a4720',3)+dot(0,0,radius,'#10483e','#f1ca79',3)+dot(0,0,radius-14,gr('dial'),'#734725',3);
 for(let i=0;i<60;i++){
  const thick=i%5===0;
  face+=line(...p(thick?182:192,i*6),...p(201,i*6),thick?ink:'#8b7357',thick?5:2.4);
  if(thick)face+=text(...p(157,i*6),i/5||12,ink,31,720)
 }
 const sector=(a,c,r,fill)=>{
  const u=p(r,a),v=p(r,c);
  if(a===c)return '';
  return path('M0 0L'+u.map(f).join(' ')+'A'+r+' '+r+' 0 0 '+(c>a?1:0)+' '+v.map(f).join(' ')+'Z',fill)
 };
 face+=opacity(sector(h,minute,112,'#f5b235'),.68);
 if(extra)face+=line(0,0,139,0,'#b9482b',6,'8 9')+dot(139,0,6,'#cf653d');
 const hand=(angle,length,w,col)=>move(path('M-'+w+' 18L-'+w*.5+' -'+(length-14)+'L0 -'+length+'L'+w*.5+' -'+(length-14)+' L'+w+' 18 Q0 30 -'+w+' 18Z',col,white,1.5),0,0,1,angle);
 face+=hand(h,128,10,ever)+hand(minute,176,6,'#b84b26')+dot(0,0,13,gr('brass'),'#60351e',2)+dot(0,0,5,ink);
 if(angle>=54)face+=text(...p(75,(h+minute)/2),number(angle)+'°',ink,26,780);
 s+=move(face,340,355);
 s+=card(773,182,228,'3:'+two(m),'dark',46,85);
 s+=card(773,293,224,'长针 '+number(minute)+'°','bad',29)+card(773,368,224,'短针 '+number(h)+'°','green',29);
 s+=card(773,456,243,'夹角 '+number(angle)+'°','yellow',36,72);
 if(extra)s+=card(750,551,330,'停在 3 会是 '+number(still)+'°','bad',29,59);
 else s+=card(740,550,340,'短针也走了 '+number(m*.5)+'°','light',28,55);
 return s
}
const draw=[scale,thermometer,road,boxes,river,clock];
function art(i,state,extra){
 return '<svg viewBox="0 0 960 640" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" font-family="system-ui,Microsoft YaHei,sans-serif">'+defs+draw[i](state,extra)+'</svg>'
}
return {art,panels}
})();
