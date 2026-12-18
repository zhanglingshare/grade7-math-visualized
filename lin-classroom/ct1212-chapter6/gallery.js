/* Night gallery for 6.1.1 — stage lighting and textures are procedural.
   The three solids, not the backdrop, determine all hit tests. */
(function(){
'use strict';
const {PI,sin,cos,max,min,abs,sqrt,round}=Math, circle=2*PI;
const lerp=(a,b,t)=>a+(b-a)*t, point=(a,b,t)=>[lerp(a[0],b[0],t),lerp(a[1],b[1],t)];
function seed(n){return ()=>((n=Math.imul(1664525,n)+1013904223>>>0)/4294967296)}
function sheet(w,h){const cv=document.createElement('canvas');cv.width=w;cv.height=h;return cv.getContext('2d')}
function ctx(cv,w,h){
 const r=min(2.5,window.devicePixelRatio||1,sqrt(3600000/(w*h)));
 const a=round(w*r),b=round(h*r);
 if(cv.width!==a||cv.height!==b){cv.width=a;cv.height=b}
 const c=cv.getContext('2d');c.setTransform(r,0,0,r,0,0);c.clearRect(0,0,w,h);return c
}
function path(c,p){c.beginPath();for(let i=0;i<p.length;i++)i?c.lineTo(...p[i]):c.moveTo(...p[i])}
function paint(c,p,col){path(c,p);c.closePath();c.fillStyle=col;c.fill()}
function line(c,p,col,sw=1){path(c,p);c.lineWidth=sw;c.strokeStyle=col;c.stroke()}
function disk(c,x,y,r,col,b,w=1){c.beginPath();c.arc(x,y,r,0,circle);if(col){c.fillStyle=col;c.fill()}if(b){c.strokeStyle=b;c.lineWidth=w;c.stroke()}}
function oval(c,x,y,a,b,col,edge,w=1){
 c.beginPath();c.ellipse(x,y,a,b,0,0,circle);
 if(col){c.fillStyle=col;c.fill()}if(edge){c.strokeStyle=edge;c.lineWidth=w;c.stroke()}
}
function grad(g,a){a.forEach((e,i)=>g.addColorStop(i/(a.length-1),e));return g}
function linear(c,x,y,k,l,...a){return grad(c.createLinearGradient(x,y,k,l),a)}
function glow(c,x,y,r,col){if(r>0)disk(c,x,y,r,grad(c.createRadialGradient(x,y,0,x,y,r),[col,col.slice(0,7)+'00']))}
function rect(c,x,y,w,h,col){c.fillStyle=col;c.fillRect(x,y,w,h)}
function gleam(c,x,y,r,col){
 glow(c,x,y,r,col+'77');
 paint(c,[[x-r*.78,y],[x-r*.08,y-.45],[x,y-r],[x+r*.08,y-.45],[x+r*.78,y],[x+r*.08,y+.4],[x,y+r],[x-r*.08,y+.4]],col)
}
function gallery(canvas,W,H,m){
 const c=ctx(canvas,W,H),rnd=seed(62116),{cx,cy,span,deck,wide}=m;
 const u=min(W*1.22,span*1.36),Y=cy+span*.155;
 rect(c,0,0,W,H,linear(c,0,0,0,H,'#030e20','#122f45','#264059','#0e2238','#040e1b'));
 glow(c,cx,Y,u*.72,'#429ca997');
 // Pierced portals, frosted clerestory and fluted brass columns.
 const pitch=u*.223,rad=pitch*.388,base=cy+span*.277,top=cy-span*.118;
 function arch(x,r,y=top){
   c.beginPath();c.moveTo(x-r,base);c.lineTo(x-r,y);c.arc(x,y,r,PI,circle);c.lineTo(x+r,base)
 }
 for(let j=-7;j<=7;j++){
   const x=cx+j*pitch;
   arch(x,rad);c.fillStyle=linear(c,x,top-rad,x,base,'#172c44','#183048','#345568','#cc8d5e');c.fill();
   for(const [f,col,sw] of [[1.13,'#020e21aa',7],[1.18,'#b88b5f49',1.5],[1.015,'#78c4d66e',1.5],[.94,'#0e233c',3]]){
     arch(x,rad*f);c.lineWidth=sw;c.strokeStyle=col;c.stroke()
   }
   c.save();arch(x,rad*.95);c.clip();
   for(let k=-3;k<=3;k++)rect(c,x+k*rad*.305-1,top-rad,2,base-top+rad,'#12273ba0');
   for(let k=0;k<7;k++)rect(c,x-rad,top+k*rad*.46,rad*2,2,'#12273bb0');
   for(let k=0;k<25;k++){
     const a=x+(2*rnd()-1)*rad,b=base-rnd()*rad*.65;
     rect(c,a,b,rad*rnd()*.34,base-b,'#0d263bb3');
     if(rnd()>.43)glow(c,a,b,1+5*rnd(),'#ffd08dd9')
   }
   c.restore();
   const px=x-pitch/2,l=pitch*.069;
   rect(c,px-l,top-.12*u,l*2,base-top+.12*u,linear(c,px-l,0,px+l,0,'#0a1726','#193044','#395263','#091a30','#06172a'));
   rect(c,px+l*.37,top-.12*u,1,base-top+.12*u,'#79c4e045');
   for(const v of [top-3,top,base-5,base-8])rect(c,px-l*1.26,v,l*2.55,1,'#d5a16a9a');
   const ly=cy+.036*span-.038*span*(j%2);
   glow(c,px,ly,.067*u,'#ed9d5166');glow(c,px,ly,.018*u,'#ffbc6195');
   rect(c,px-.002*u,ly-.018*u,.004*u,.036*u,'#ffd396')
 }
 rect(c,0,base,W,H-base,linear(c,0,base,0,H,'#162e41','#0b192d','#041428','#061428'));
 for(let j=-13;j<14;j++){
   const x=cx+j*pitch/2;
   line(c,[[x,base],[x+j*pitch,H]],'#7db2bf21',1.2);
   if(abs(j)%2){
     const h=u*.12;rect(c,x-.025*u,base,.047*u,h,linear(c,0,base,0,base+h,'#ffbc7645','#ffbc7600'))
   }
 }
 for(let i=0;i<8;i++)line(c,[[0,base+u*.007*i*i],[W,base+u*.007*i*i]],'#8fcedb1c',1);
 // A circular skylight above the display.
 const roof=cy-.427*span;
 rect(c,0,0,W,max(0,roof),linear(c,0,0,0,max(1,roof),'#020b1b','#0f2b40'));
 oval(c,cx,roof,.596*u,.133*u,linear(c,0,roof-.14*u,0,roof+.14*u,'#031729','#224362','#092335'),'#79c9df45',1.3);
 for(let i=0;i<42;i++){
   const a=i*circle/42;
   line(c,[[cx+.26*u*cos(a),roof+.07*u*sin(a)],[cx+.592*u*cos(a),roof+.131*u*sin(a)]],'#06162e99',3)
 }
 for(const v of [.298,.313,.57])oval(c,cx,roof,v*u,v*u*.221,null,'#eac29285',1.2);
 oval(c,cx,roof,.29*u,.064*u,'#71c5d836','#82fffb5c',3);
 c.save();c.globalCompositeOperation='screen';
 for(let i=0;i<20;i++){
   const z=rnd()-.5,x=cx+z*u*.5,x2=cx+z*u,y=roof+u*.038;
   paint(c,[[x,y],[x+rnd()*u*.04,y],[x2+u*.1,base],[x2,base]],linear(c,0,y,0,base,'#a3def00c','#91f2fe08','#caeeff00'))
 }
 c.restore();
 glow(c,cx,cy,.435*u,'#77eada48');
 rect(c,0,0,W,H,grad(c.createRadialGradient(cx,cy,.067*u,cx,cy,u*.72),['#02172b12','#04182d52','#020f22dd']));
 rect(c,0,0,W,H,linear(c,0,0,0,max(60,cy),'#051121e8','#05162855','#02101d00'));
 if(wide)rect(c,0,0,W*.47,H,linear(c,0,0,W*.47,0,'#041225f0','#051528ae','#07162900'));
 for(let i=0;i<120;i++){
   const x=cx+(rnd()-.5)*1.1*u,y=cy+span*(rnd()-.54)*.87,r=rnd();
   disk(c,x,y,.3+r*1.22,'rgba(255,232,171,'+(.1+r*.49)+')');
   if(r>.76)glow(c,x,y,r*3.82,'#ffc6855a')
 }
 // Recessed turntable; all supports stay still when the shape rotates.
 const R=min(W*(wide?.305:.422),span*.535),B=R*.133;
 oval(c,cx,deck+B*.9,1.19*R,1.23*B,'#020a164a');
 for(let j=0;j<13;j++){
   const g=linear(c,cx-R,0,cx+R,0,'#edb677','#281c2c','#3a3941','#9a673d','#371e20','#edb677');
   oval(c,cx,deck+(.78-j*.065)*B,R,B,j===2||j===9?g:'#0e192a',j===5?'#78564199':null)
 }
 oval(c,cx,deck,R,B,linear(c,0,deck-B,0,deck+B,'#527789','#182c42','#0d2036','#254158'),'#ffc9899c',1.6);
 oval(c,cx,deck,R*.954,B*.91,null,'#0b1d31',4.1);
 oval(c,cx,deck,R*.911,B*.872,'#102437bb','#8cebe791',1.3);
 oval(c,cx,deck,R*.746,B*.713,null,'#e5fcff4d',1);
 for(let i=0;i<88;i++){
   const a=circle*i/88,v=i%11?.938:.907;
   line(c,[[cx+v*R*cos(a),deck+v*B*sin(a)],[cx+.962*R*cos(a),deck+.962*B*sin(a)]],i%11?'#ffe9b241':'#ffe4ac',1.3)
 }
 oval(c,cx,deck,R*.69,B*.71,'#05172fc5');
 gleam(c,cx-.707*R,deck+.71*B,10,'#ffedc3');
}
function boxArt(end){
 const c=sheet(end?740:1260,700),W=c.canvas.width,H=c.canvas.height,r=seed(end?317:135);
 const gold=linear(c,0,0,W,H,'#efb757','#fff0af','#b97c31','#ffdf83','#ffedb2','#b7721e');
 rect(c,0,0,W,H,linear(c,0,0,W*.16,H,'#008579','#026e6d','#005451','#03393c','#052d37'));
 const sun=[end?W*.5:W*.68,end?H*.536:H*.355],R=end?W*.123:H*.166;
 for(let i=1;i<=6;i++)disk(c,...sun,R+26*i,null,'#e3cc7552',1.8);
 for(let i=0;i<98;i++){
   const a=circle*i/98;
   line(c,[[sun[0]+R*cos(a),sun[1]+R*sin(a)],[sun[0]+(R+152)*cos(a),sun[1]+(R+152)*sin(a)]],'#ffd78c31',1.4)
 }
 disk(c,...sun,R,linear(c,0,sun[1]-R,0,sun[1]+R,'#fff1ba','#ffbb58','#ec7e36'));
 for(let i=0;i<5;i++){
   const p=[];let q=0;
   for(let j=0;j<=210;j++){
     const t=j/210;
     q=q*.87+(r()-.5)*8;
     const dy=sin(t*9+2+i*1.42)*47+cos(t*16+2.5*i)*34+sin(t*31+i*3.728)*16+q;
     p.push([t*W,H*((end?.632:.449)+.096*i)+dy])
   }
   paint(c,[...p,[W,H],[0,H]],['#62b79e','#2c8981','#0f655e','#004a4d','#03363e'][i]);
   for(let k=6;k>=0;k--)line(c,p.map(([x,y])=>[x,y+k*7]),k?'#ffe1a243':gold,k?1.1:3)
 }
 if(!end){
   for(let i=0;i<5;i++){
     const x=W*(.53-.031*i),y=H*(.212+r()*.16),w=11+r()*12;
     line(c,[[x-w,y-8],[x-w*.32,y-4],[x,y+1],[x+w*.27,y-4],[x+w,y-5]],gold,3)
   }
   for(let i=0;i<6;i++){
     const x=60+r()*W*.44,y=H*(.11+r()*.22);
     line(c,[[x,y],[x+36,y],[x+51,y-10],[x+115,y-10],[x+132,y],[x+197,y]],'#f6d88ea6',3)
   }
   for(let j of [0,1]){
     const x=j?W-114:60;
     for(let [dx,w] of [[-13,3],[-7,3],[0,54],[61,3],[69,3]])rect(c,x+dx,0,w,H,gold);
     for(let i=0;i<14;i++){
       const y=i*54;
       line(c,[[x,y],[x+27,y+27],[x+54,y],[x+27,y-27],[x,y]],'#956024',2);
       disk(c,x+27,y,4,'#9f6027')
     }
   }
   for(const v of [18,H-18])rect(c,0,v,W,3,gold)
 }else{
   for(const f of [.9,.862])line(c,[[W/2,H*(1-f)*.666],[W*(.5+f*.5),H*(.666+f*.334)],[W*(.5-f*.5),H*(.666+f*.334)],[W/2,H*(1-f)*.666]],gold,f===.9?8:3)
 }
 for(let i=0;i<16500;i++)rect(c,r()*W,r()*H,1+r()*2,1,r()>.5?'#f1e9a421':'#01282827');
 return c.canvas
}
function pencilArt(){
 const c=sheet(1400,128),r=seed(155);
 rect(c,0,0,1400,128,linear(c,0,0,0,128,'#ffd569','#ffb330','#f8a72a','#ffbd3e','#f2871e'));
 for(let i=0;i<500;i++)rect(c,r()*1400,r()*128,14+r()*280,r(),r()>.5?'#aa3c1220':'#fffca522');
 rect(c,1114,0,286,128,linear(c,0,0,0,128,'#205969','#0d3848','#195059','#0d4046'));
 for(let x of [18,31,1099,1108,1120,1369,1380])rect(c,x,0,5,128,'#ffea99');
 c.font='bold 62px serif';c.textAlign='center';c.textBaseline='middle';c.fillStyle='#ffdf82';c.fillText('2B',1245,66);
 c.fillStyle='#704121';c.font='bold 49px serif';c.fillText('G E O M E T R Y',590,64);
 for(let x of [310,865])paint(c,[[x-16,64],[x,48],[x+16,64],[x,80]],'#72401c');
 return c.canvas
}
window.Gallery={ctx,gallery,boxArt,pencilArt,paint,path,line,disk,oval,grad,linear,glow,gleam,rect,point,lerp};
})();
