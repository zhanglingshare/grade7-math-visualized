// Paper, cut-outs and river lights are generated on-device. The square panels
// are painted once, then mapped to the projected corners of the actual faces.
window.Lantern=(()=>{
 const {sin,cos,max,min,PI,abs,round}=Math;
 const {disk,oval,line,linear,glow,rect,grad,paint,gleam}=Gallery;
 const {dot,add}=NetFold;
 const gold='#ffce7d',ice='#90edff',rose='#ff977e',white='#fff7dc',mint='#a7ffdf',ink='#15253c';
 function random(seed){return()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)}
 function ridge(c,r,w,y,z,col){
  const p=[[0,y+z]];let v=0;
  for(let i=0;i<=110;i++){
   v=.62*v+.38*(r()-.5);
   p.push([w*i/110,y+z*(v+.19*cos(i*.22)+.18*sin(i*.42))])
  }
  paint(c,[...p,[w,y+z]],col)
 }
 function temple(c,x,y,s,col){
  c.save();c.translate(x,y);c.scale(s,s);
  for(let k=0;k<5;k++){
   let w=36-k*4,Y=-k*20;
   rect(c,-.56*w,Y-17,1.12*w,18,col);
   c.beginPath();c.moveTo(-w,Y-22);c.quadraticCurveTo(-w*.68,Y-14,0,Y-36);c.quadraticCurveTo(.68*w,Y-14,w,Y-22);
   c.lineTo(w-4,Y-16);c.quadraticCurveTo(0,Y-12,4-w,Y-16);c.closePath();c.fillStyle=col;c.fill();
   for(let j=-1;j<=1;j++)rect(c,j*w*.3-1.6,Y-11,3.2,7,'#ffde85')
  }
  line(c,[[0,-115],[0,-133]],col,2);disk(c,0,-126,3,col);c.restore()
 }
 function night(canvas,w,h){
  const c=Gallery.ctx(canvas,w,h),r=random(2161),sea=h*.741;
  rect(c,0,0,w,h,linear(c,0,0,0,h,'#060f27','#19244c','#595387','#cf7b72','#3f4478'));
  glow(c,w*.65,sea,h*.65,'#ff95474d');
  for(let i=0;i<205;i++){
   const x=r()*w,y=r()*sea;
   if(i%24===0)gleam(c,x,y,3+r()*4,'#ffe6ac');
   disk(c,x,y,.4+r()*.9,'rgba(248,244,241,'+(.12+.58*r())+')')
  }
  ridge(c,r,w,h*.607,h*.155,'#444379');ridge(c,r,w,h*.667,h*.123,'#2d3059');
  const glowX=[];
  for(let i=0;i<w;i+=14){
   const v=sea-13-22*r();rect(c,i,v,15,sea-v+2,'#1d2444');
   if(r()>.45){rect(c,i+4,v+6,4,3,gold);glow(c,i+6,v+8,9,'#ffa6618c');glowX.push(i+6)}
  }
  temple(c,w*.112,sea-5,min(w/1150,h/820),'#171f42');
  rect(c,0,sea,w,h-sea,linear(c,0,sea,0,h,'#34375d','#152449','#050f24'));
  for(let i=0;i<1100;i++){
   const x=r()*w,yr=r(),y=sea+yr*h*.25;
   rect(c,x,y,2+r()*27,.4+r()*1.2,glowX.some(v=>abs(v-x)<6)&&r()>.55?'#ffa76273':'#bac3fd1b')
  }
  for(let i=0;i<26;i++){
   let x=r()*w,y=h*(.106+r()*.534),a=(2+r()**2*8)*min(1,w/638+.33);
   if((x>w*.32&&x<w*.84)||(x<w*.4&&y<h*.42))continue;
   c.save();c.translate(x,y);c.rotate(.23*r()-.16);glow(c,0,0,a*3.8,'#fd833990');
   paint(c,[[-a*.77,-a],[a*.77,-a],[a*.5,a],[-a*.5,a]],linear(c,0,-a,0,a,'#ec6554','#ffb36e','#fff5bb'));c.restore()
  }
  rect(c,0,0,w,h,linear(c,0,0,w,0,'#050f278c','#080d2200','#040b2219'))
 }
 const stock=[];
 function paper(i){
  if(stock[i])return stock[i];
  const tile=document.createElement('canvas');tile.width=tile.height=512;
  const c=tile.getContext('2d'),r=random(i*1088),red='#973125',deep='#641f23';
  const flame=grad(c.createRadialGradient(255,226,26,262,256,329),['#fff6bb','#ffdb7c','#f7a44b','#d75c34','#941f25']);
  rect(c,0,0,512,512,flame);
  c.save();c.beginPath();c.rect(29,29,454,454);c.clip();
  for(let j=0;j<17000;j++){rect(c,512*r(),512*r(),.5+r()*3,.6+r(),r()>.5?'#782f1119':'#fff7b43b')}
  for(let j=0;j<27;j++)rect(c,20*j,0,1,512,'#873a1326');
  if(i===0||i===5){
   c.translate(256,256);
   for(let k=0;k<16;k++){
    c.rotate(PI/8);c.beginPath();c.moveTo(0,-28);c.bezierCurveTo(37,-83,30,-139,0,-198);c.bezierCurveTo(-32,-155,-33,-75,0,-28);
    c.fillStyle=k%2?'#d65c2f93':'#b6342c9c';c.fill();c.strokeStyle=red;c.lineWidth=2.7;c.stroke();
    line(c,[[0,-81],[0,-152]],'#ffeb99',3);disk(c,0,-171,5,'#ffd378')
   }
   disk(c,0,0,53,red,'#ffe68b',6);disk(c,0,0,40,'#ffdf7b','#6e2020',4);disk(c,0,0,205,null,red,4)
  }else{
   disk(c,i===2?181:335,158,74,'#fff3ad','#b8462b',3);
   for(let j=0;j<4;j++){
    const tx=105+j*91,ty=191+23*sin(j*3.8)+r()*15;
    line(c,[[tx-14,ty-7],[tx-6,ty-5],[tx,ty+1],[tx+7,ty-7],[tx+15,ty-9]],red,3.8)
   }
   for(let j=0;j<3;j++){
    const pts=[[0,499]];
    for(let x=0;x<530;x+=6)pts.push([x,269+j*59+42*sin(x*.018+i+j*1.5)+17*cos(x*.037+i+j)+r()*7]);
    paint(c,[...pts,[520,510]],['#eb8e3b','#d9562b','#aa3126'][j]);line(c,pts,'#ffd679',3)
   }
   if(i%2===0)temple(c,332,346,1.69,deep);
   else{
    c.save();c.translate(203,360);c.scale(1.4,1.4);
    for(let k=0;k<7;k++){
     const x=(k-3)*43,y=15+26*sin(k);
     line(c,[[x,y],[x+3,y-65]],deep,5);
     for(let j=0;j<4;j++){let d=25-j*3.7;paint(c,[[x-d,y-17-j*13],[x+3,y-60-j*13],[x+d,y-17-j*13]],deep)}
    }c.restore()
   }
   for(let j=0;j<14;j++){
    const y=395+j*6;let pts=[];for(let x=0;x<518;x+=4)pts.push([x,y+8*cos(x*.051+j*.23)]);line(c,pts,j%3===0?'#ffbe5b':'#772323',2.8)
   }
  }
  c.restore();
  for(const [inset,w,col] of [[8,17,'#502126'],[17,4,'#ffbd63'],[22,7,'#74221a'],[32,6,'#802523'],[40,2,'#ffe288']]){
   c.strokeStyle=col;c.lineWidth=w;c.strokeRect(inset,inset,512-2*inset,512-2*inset)
  }
  for(let j=0;j<4;j++){
   c.translate(512,0);c.rotate(PI/2);line(c,[[29,116],[62,116],[62,83],[99,83],[99,50],[81,50],[81,66],[51,66],[51,32]],red,8);
   disk(c,19,19,9,'#e98638','#671c24',2);disk(c,16,16,4,'#fff2aa')
  }
  return stock[i]=tile
 }
 function text(c,x,y,s,col,size){
  c.fillStyle=col;c.font='680 '+size+'px system-ui,sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText(s,x,y)
 }
 function frame(c,x,y,w,h,r,col,border){
  c.beginPath();c.roundRect(x,y,w,h,r);c.fillStyle=col;c.fill();
  if(border){c.strokeStyle=border;c.lineWidth=1.35;c.stroke()}
 }
 function tassel(c,x,y,size){
  c.save();c.translate(x,y);c.scale(size,size);
  line(c,[[0,0],[0,48]],'#ffb65e',4);
  disk(c,0,17,7,'#a13429',gold,1.5);
  for(let j=0;j<25;j++){const u=(j-12)/12;line(c,[[u*7,32],[u*10,65],[u*14+1,103+3*sin(j)]],['#da4530','#f87a36','#bd2823'][j%3],1.2)}
  oval(c,0,30,9,8,'#fd913a',gold,1.4);rect(c,-9,36,18,5,'#ffcf77');c.restore()
 }
 function solid(c,area,v){
  const {cam:[a,b],model,p}=v;
  const ax=[cos(a),0,-sin(a)],ay=[sin(a)*sin(b),cos(b),cos(a)*sin(b)],az=[sin(a)*cos(b),-sin(b),cos(a)*cos(b)];
  const proj=q=>[dot(q,ax),dot(q,ay),dot(q,az)];
  const faces=model.fold(p),coords=faces.flatMap(f=>f.p.map(proj));
  function bounds(i){const all=coords.map(q=>q[i]),m=min(...all),M=max(...all);return [(m+M)/2,max(1.16,M-m)]}
  const [cx,w]=bounds(0),[cy,h]=bounds(1);
  const s=v.stars?
   min((area.w-50)/w,(area.h-47)/h,area.h*.63,area.w*.67):
   min(area.w*.906/w,area.h*(v.festive?.76:.877)/h,area.h*.67,area.w*.72);
  const x=area.x-cx*s,y=area.y-cy*s-(v.festive?.025*area.h:0);
  const screen=q=>{const [a,b]=proj(q);return [x+s*a,y+s*b]};
  c.lineJoin=c.lineCap='round';
  glow(c,area.x,area.y,min(area.w,area.h)*.58,v.festive?'#ffab4a66':'#48c3ff3a');
  const tie=v.festive&&p>.999;
  if(tie){
   const [m,n]=screen([0,-.5,-.5]);
   line(c,[[m,-2],[m,n]],'#eb9047',max(2,s*.018));line(c,[[m-1,-2],[m-1,n]],'#ffe891',1.15);
   const [k,l]=screen([0,.5,-.5]);tassel(c,k,l,s*.0066)
  }
  const steps=faces.map(f=>({...f,z:dot(f.o,az),dir:dot(f.n,az)}));
  steps.sort((f,g)=>f.z-g.z||Number(f.i===model.late)-Number(g.i===model.late));
  const selected=v.mark||[];
  function paintFace(f){
   const u=f.p.map(screen),[A,B,C,D]=u,[m,n]=screen(f.o);
   if(abs(f.dir)<.0001)return;
   const pos=selected.indexOf(f.i),special=pos>=0,over=model.double.includes(f.i);
   const light=v.festive?gold:over?(f.i===model.late?rose:gold):special?(pos===0?gold:mint):ice;
   const together=over&&p>=.99999;
   if(v.festive){
    c.save();c.transform((B[0]-A[0])/512,(B[1]-A[1])/512,(D[0]-A[0])/512,(D[1]-A[1])/512,A[0],A[1]);
    c.drawImage(paper(f.i),0,0);
    rect(c,0,0,512,512,f.i===0?'#fff2aa30':f.i===3?'#65152228':'#bb372015');c.restore()
   }else{
    const shaded=selected.length&&!special&&!over;
    const tint=shaded?['#325077','#1a3256']:light===gold?['#ffd58c','#ec9247']:light===rose?['#ffb491','#e25d5c']:light===mint?['#a4f9d1','#38c7be']:['#7bcbef','#3876bd'];
    paint(c,u,linear(c,m-s*.42,n-s*.49,m+s*.34,n+s*.57,...tint));
    paint(c,u,'rgba(4,19,60,'+(.04+.18*(1-abs(f.dir))+(f.dir<0?.13:0))+')');
    const inset=u.map(([x,y])=>[m+(x-m)*.906,n+(y-n)*.906]);
    line(c,[...inset,inset[0]],'#e3faff56',max(1,s*.009));
    if(together){
     c.save();paint(c,u,'#ff8767');c.clip();
     for(let j=-2*s;j<2*s;j+=max(9,s*.083))line(c,[[m+j,n-s],[m+j+s,n+s]],'#ffdf8c66',max(3,s*.03));
     c.restore()
    }
   }
   line(c,[...u,A],v.festive?'#ffbf76':special||over?'#fff4be':'#c6f4ff',max(1.2,min(3.4,s*.016)));
   if(!v.festive&&abs(f.dir)>.185&&v.numbers!==false){
    const size=min(38,s*.32,s*abs(f.dir)*.66),w=size*(together?1.28:.78);
    if(size>8){
     frame(c,m-w,n-size*.78,2*w,size*1.56,size*.7,'#0b2441d9',light);
     text(c,m,n,together?model.double.map(i=>i+1).join('＋'):f.i+1,white,size*.97)
    }
   }
  }
  for(const f of steps)paintFace(f);
  if(v.vertex){
   const [m,n]=screen([.5,-.5,0]),r=min(11,max(5,s*.059));
   const visible=p<.1||steps.some(f=>[0,2,3].includes(f.i)&&f.dir>.003);
   if(visible){
    glow(c,m,n,r*4.7,'#ffac2bca');disk(c,m,n,r*1.45,'#fff1aa39','#fff8c5',1.5);
    disk(c,m,n,r,'#fffde8','#ffb232',2);gleam(c,m,n,r*2.58,'#ffffff')
   }
  }
  if(v.hole&&p===1&&model.missing&&dot(model.missing,az)>0){
   const n=model.missing,base=add([0,0,-.5],n,.5);
   const dirs=[[1,0,0],[0,1,0],[0,0,1]].filter(u=>!dot(n,u));
   const pts=[[-1,-1],[1,-1],[1,1],[-1,1],[-1,-1]].map(([a,b])=>screen(add(add(base,dirs[0],a*.5),dirs[1],b*.5)));
   c.setLineDash([7,6]);line(c,pts,rose,3);c.setLineDash([]);
   const [X,Y]=screen(base);frame(c,X-35,Y-18,70,36,14,'#471c2ceb',rose);text(c,X,Y,'空缺',white,17)
  }
  if(v.stars)return StarPins.draw(c,v.stars,faces,screen,s,p,az);
  return steps.map(f=>({i:f.i,pts:f.p.map(screen)}))
 }
 function flat(c,area,cells,opt={}){
  const big=opt.repair||opt.block;
  const all=opt.repair?[...cells,...NetFold.slots]:cells;
  const w=max(...all.map(([x])=>x))+1,h=max(...all.map(([,y])=>y))+1;
  const s=min(area.w/(w+.37),area.h/(h+.37)),ox=area.x-w*s/2,oy=area.y-h*s/2;
  const size=min(23,s*.4);
  const buttons=[];
  for(let i=0;i<cells.length;i++){
   const [x,y]=cells[i],m=ox+x*s,n=oy+y*s;
   const hit=opt.block&&[x,x+1].includes(opt.block[0])&&[y,y+1].includes(opt.block[1]);
   const moved=opt.repair&&i===1||opt.moved&&i===1;
   frame(c,m+1,n+1,s-2,s-2,s*.066,hit?'#b7474c':moved?'#f5af55':linear(c,m,n,m+s*.27,n+s,'#8addf4','#4083ce'),hit?rose:moved?white:'#a9ecff');
   if(hit||moved||opt.label)text(c,m+s/2,n+s/2,moved&&opt.repair?'移':i+1,moved?ink:white,size)
  }
  if(opt.repair)NetFold.slots.forEach(([i,j],k)=>{
   const x=ox+i*s,y=oy+j*s;
   c.setLineDash([5,4]);frame(c,x+3,y+3,s-6,s-6,s*.09,'#092c49cf',gold);c.setLineDash([]);
   text(c,x+s/2,y+s/2,'甲乙丙'[k],gold,size);
   buttons.push({x,y,w:s,h:s,k})
  });
  if(opt.block){
   const [i,j]=opt.block,m=ox+i*s,n=oy+j*s;
   glow(c,m,n,s*.55,'#ffdd7eaa');disk(c,m,n,s*.17,'#3a2236',gold,2);text(c,m,n,'4',gold,size*.71);
   for(const x of [-1,1])for(const y of [-1,1])line(c,[[m+x*s*.12,n+y*s*.12],[m+x*s*.285,n+y*s*.285]],white,2)
  }
  return buttons
 }
 function sheet(c,area,v){
  if(!v.list)return flat(c,{...area,w:area.w*.9,h:area.h*.89},v.model.cells,v);
  const count=v.list.length,cols=count===4?2:area.w<area.h?3:4,rows=Math.ceil(count/cols);
  const w=min(area.w*.96,area.h*cols/rows*1.65),h=min(area.h*.97,w*rows/cols*1.35);
  return v.list.map((model,k)=>{
   const pw=w/cols,ph=h/rows,x=area.x-w/2+pw*(k%cols)+4,y=area.y-h/2+ph*Math.floor(k/cols)+4;
   const tag=count===4?'ABCD'[k]:String(k+1);
   const seen=v.tried?.has(k),r=min(count===4?18:12,pw*.115,ph*.128);
   frame(c,x,y,pw-8,ph-8,min(ph*.135,18),'#061f3df0',seen?gold:'#70c4ed7a');
   const cx=x+pw*.5-4,cy=y+ph*.5-4;
   flat(c,{x:cx,y:cy+r*.54,w:(pw-8)*.82,h:(ph-8)*.72},model.cells);
   text(c,x+r*1.55,y+r*1.33,tag,seen?gold:ice,r*1.2);
   return {x,y,w:pw-8,h:ph-8,k}
  })
 }
 function make(stage){
  const canvas=document.getElementById('scene'),sky=document.getElementById('sky');
  const tools=document.getElementById('tools'),intro=document.getElementById('intro');
  let w,h,area,geo,cache;
  function resize(){
   w=stage.clientWidth;h=stage.clientHeight;
   const wide=getComputedStyle(intro).position==='absolute',H=max(55,tools.offsetTop-4);
   area={x:w*(wide?.641:.5),y:H/2,w:w*(wide?.648:.985),h:H};
   const key=[sky.clientWidth,sky.clientHeight].join('/');
   if(key!==cache&&sky.clientWidth&&sky.clientHeight){night(sky,sky.clientWidth,sky.clientHeight);cache=key}
  }
  function render(v){
   if(!area)resize();
   const c=Gallery.ctx(canvas,w,h);
   geo=v.sheet?sheet(c,area,v):solid(c,area,v)
  }
  return {resize,render,get geo(){return geo}}
 }
 return {make,solid,night}
})();
