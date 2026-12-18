/* Optical workshop • parallel camera, physical surface coordinates, two
   independent canvases. Only the foreground is redrawn during an orbit. */
(() => {
'use strict';
const {min,max,PI,sin,cos,hypot,abs,floor}=Math;
const {ctx,path,paint,line,disk,oval,grad,linear,glow,gleam,rect,lerp}=window.Gallery;
const G=window.Workpiece;
const {clamp,range,project,edges,portions,mix,bounds,feature,diagram}=G;
function rng(seed){return ()=>(seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296}
function close(c,p){path(c,p);c.closePath()}
function border(c,p,color,width){close(c,p);c.strokeStyle=color;c.lineWidth=width;c.stroke()}
function canvas(w,h){const a=document.createElement('canvas');a.width=w;a.height=h;return a.getContext('2d')}
function gradient(c,x,y,u,v,stops){
 const g=c.createLinearGradient(x,y,u,v);
 for(const [k,t] of stops)g.addColorStop(k,t);
 return g
}
function workshop(cv,w,h,left,top,m){
 const c=ctx(cv,w,h),random=rng(17219);
 const H=m.h,R=min(m.size*.64,H*.6),x=m.x+left,y=m.y+top,ground=y+.46*H;
 const edge=min(x*.98,R*1.025),u=max(.44,R/320);
 // Glass wall opening onto the far bank and a last strip of sunset.
 rect(c,0,0,w,h,gradient(c,0,0,0,ground,[[0,'#031223'],[.16,'#0a1c37'],[.48,'#165078'],[.8,'#5594a8'],[.94,'#f2b88b'],[1,'#ffb873']]));
 glow(c,x+edge*.64,ground-R*.09,1.12*R,'#edb06b56');
 glow(c,x-.8*edge,y,R,'#2fe7ed38');
 for(let i=0;i<60;i++){
   const a=x+(random()*3.8-1.9)*R,b=ground-random()*.89*R;
   const len=R*(.1+random()*.39);
   rect(c,a,b,len,u*(.35+random()*2.3),linear(c,a,b,a+len,b,'#ffdfb000','#ffdbb339','#ffc99d00'))
 }
 for(let k=0;k<3;k++){
   const p=[[0,ground+1]];
   for(let i=0;i<=w+6;i+=5){
     p.push([i,ground-R*(.24-.071*k+.05*sin(i*.009+2*k)+.031*sin(i*.039)+.021*random())])
   }
   paint(c,[...p,[w,ground+3]],['#34597f59','#2a536d9c','#22425c'][k])
 }
 for(let i=0;i<w;i+=u*(2+random()*9)){
   const t=R*(.02+.13*random()**2),l=u*(3+random()*8);
   rect(c,i,ground-t,l,t,'#132e48');
   for(let j=0;j<6;j++)if(random()>.46)rect(c,i+random()*(l-1),ground-t+t*.81*random(),1.1,.8,'#ffd0969a')
 }
 for(const dir of [-1,1]){
   c.save();c.translate(x,ground);c.scale(dir*u,u);
   const a=edge/u;
   for(let j=0;j<8;j++){
     const t=a*.3+j*81;
     rect(c,t,-750,2,750,'#082138a1');
     rect(c,t+1,-750,1,715,'#aecbdd47')
   }
   // Suspended gantry crane; the hook hangs clear of the drawing.
   const start=-R/u*1.11;
   const beam=linear(c,0,start-18,0,start+8,'#5f5948','#a97440','#2f3a43','#082139');
   rect(c,a*.32,start-16,760,23,beam);
   for(let i=0;i<35;i++){
     const px=a*.32+i*30;
     line(c,[[px,start-13],[px+15,start+2],[px+30,start-13]],'#0e263cba',2.7)
   }
   const hook=a*.828;
   rect(c,hook-18,start-11,36,20,'#172d41');
   for(let i=0;i<3;i++)rect(c,hook-11+i*7,start-6,4,2,'#fbc574');
   const fall=dir>0?93:126;
   for(const x1 of [-4,4])line(c,[[hook+x1,start+8],[hook+x1*.5,start+fall]],'#162f44',1.1);
   paint(c,[[hook-7,start+fall-4],[hook+7,start+fall-4],[hook+4,start+fall+8],[hook-4,start+fall+8]],'#80572e');
   c.beginPath();c.arc(hook,start+fall+12,4,-PI/2,PI);c.strokeStyle='#243444';c.lineWidth=2;c.stroke();
   // Receding trusses, walkway, equipment cabinets, tall strips of work light.
   for(let j=0;j<6;j++){
     const t=a*(1.02+j*.444);
     const ht=R/u*(1.54+.2*j);
     rect(c,t,-ht,116,ht,linear(c,t,0,t+116,0,'#132b3ed9','#0a203698','#23445ab5'));
     for(let i=0;i<8;i++){
       rect(c,t+i*17,-ht,1,ht,'#81a8be22');
       const h=-ht+i*73;
       line(c,[[t,h],[t+78,h+73],[t,h+146]],'#07192a8f',6);
       line(c,[[t,h+1],[t+73,h+73]],'#86c4dc33',1)
     }
     rect(c,t-5,-ht,22,ht,linear(c,t-5,0,t+17,0,'#0c263a','#2b536a','#0a2034','#06182a'));
     rect(c,t-5,-ht,2,ht,'#538296');
     rect(c,t-2,-ht*.74,3,ht*.51,'#67c1de61');
     for(let k=0;k<3;k++)rect(c,t+3,-ht*.78+k*51,2.5,33,'#b5faffb8');
     const pos=-44+random()*22;
     rect(c,t+17,pos-82,42,116,'#071827');
     for(let k=0;k<4;k++)rect(c,t+20,pos-76+k*7,34,2,'#416477');
     rect(c,t+24,pos-26,11,3,'#ffba59');
     glow(c,t+29,pos-25,14,'#ffac3454')
   }
   const rail=a*.46;
   for(let i=0;i<46;i++)rect(c,rail+i*24,-67,1.6,33,'#10293d');
   for(const k of [-67,-52,-36])rect(c,rail,k,1100,2.1,'#1d3548');
   rect(c,0,-34,1200,35,'#071b30');
   rect(c,0,-32,1200,1.7,'#558497');
   for(let i=0;i<24;i++){
     const a1=i*54+40;
     rect(c,a1,-24,23,2,'#e5ae67');
     glow(c,a1+12,-23,14,'#ffbb5d40')
   }
   // Ceiling soffits, baffles and amber inspection lamps.
   const roofY=-H/u*.877;
   for(let j=0;j<4;j++){
     const yy=roofY-j*43;
     paint(c,[[0,yy],[70,yy],[1250,yy-270],[1250,yy-343],[0,yy-60]],'#0a2034');
     line(c,[[0,yy-3],[70,yy-3],[1250,yy-273]],'#52798a8e',1);
     for(let k=0;k<5;k++){
       const t=88+k*180;
       line(c,[[t,yy-(t-70)*.228-9],[t+118,yy-(t+48)*.228-9]],j===0?'#89d0e0ad':'#4473835e',2.3)
     }
   }
   c.restore()
 }
 // Long exposure light falling onto the floor; quiet centre behind the part.
 for(let i=0;i<14;i++){
   const a=x+R*(random()*2.5-1.25),b=y-R*.98;
   const p=R*(.025+random()*.17);
   paint(c,[[a,b],[a+p,b],[a+p-.42*R,ground],[a-R*.74,ground]],linear(c,a,b,a,ground,'#e9fcff00','#d9fbff08','#d9fbff00'))
 }
 rect(c,0,ground,w,h-ground,linear(c,0,ground,0,h,'#102d45','#0b1c33','#041221'));
 for(let i=-18;i<=18;i++){
   const dx=i*R*.19;
   line(c,[[x+dx,ground],[x+dx*4,h]],'#5a8d9e49',.85)
 }
 for(let i=0;i<13;i++){
   const a=ground+R*.012*i*i;rect(c,0,a,w,1,'#6b92a532')
 }
 for(let j=0;j<40;j++){
   const a=random()*w,len=R*(.09+random()*.3);
   rect(c,a,ground,random()*13,len,linear(c,a,ground,a,ground+len,'#ffbf7033','#ffc57300'))
 }
 const rim=linear(c,0,0,0,h,'#020f21de','#03182b66','#05233814','#02112459','#041224da');
 rect(c,0,0,w,h,rim);
 if(m.wide)rect(c,0,0,w*.55,h,linear(c,0,0,w*.55,0,'#041426ef','#021427ae','#05142500'));
 if(w>m.w*1.42)rect(c,m.w*.7,0,w,h,linear(c,m.w*.7,0,m.w*1.1,0,'#02122600','#061627f2'));
 for(let j=0;j<140;j++){
   const a=random()*w,b=ground-random()*1.7*R;
   disk(c,a,b,.18+.84*random(),'#fff3d9a8');
   if(j%14===0)glow(c,a,b,5,'#ffc6766e')
 }
}


function platform(c,m,g,fade){
 const r=min(m.w*.458,g.size*.591),y=g.y+min(g.size*.474,m.h*.459),x=g.x;
 const hl=linear(c,-r,0,r,0,'#214c64','#72e9ee','#d5ffff','#1b5061','#429fb4');
 c.save();c.globalAlpha*=fade;c.translate(x,y);c.scale(r/300,r/300);
 for(let i=0;i<5;i++)oval(c,0,16,334-i*9,50-i*3,'#01091631');
 // A chamfered inspection table; the long rails stay horizontal.
 const rail=(k,z)=>[[-232,-40],[-266,-27],[-300,19],[-258,41],[258,41],[300,19],[266,-27],[232,-40]].map(([a,b])=>[a*k,b*k+z]);
 const stripe=linear(c,-300,0,300,0,'#1d4351','#aed6df','#1d3c56','#567a87','#365771','#bee6e8','#123446');
 const brass=linear(c,-300,0,300,0,'#4c311e','#ffce85','#ad793b','#f4c17a','#56321c');
 for(const [k,z,col,edge] of [[1,21,'#061123',stripe],[.987,18,'#0a2339','#33546d'],[.984,15,'#0a2233','#072338'],[.978,12,'#0a1b2c','#70c9cd'],[.974,7,'#0a1627','#1f3444'],[.99,3,'#132638',brass],[1,0,linear(c,0,-40,0,44,'#3896a7','#235072','#0e2a46','#183951'),stripe]]){
   const p=rail(k,z);paint(c,p,col);border(c,p,edge,1.5)
 }
 for(const k of [.965,.817,.79])border(c,rail(k,0),k===.817?'#f1c48096':'#68919aae',1.05);
 for(const d of [-1,1]){
   c.save();c.scale(d,1);
   for(let i=0;i<18;i++)line(c,[[69+i*9,35],[70+i*9,35-(i%4===0?4:2.4)]],'#c2ffff99',1.1);
   for(let j=0;j<3;j++){
     const a=261+j*8,b=29-j*10;
     line(c,[[a-5,b],[a+3,b-8]],'#ffe0a1',3.2)
   }
   line(c,[[138,48],[237,48]],'#5ff0f2',3);
   line(c,[[241,48],[254,48]],'#ffe6aa',3.3);c.restore()
 }
 for(let k=0;k<9;k++)rect(c,-29+7*k,46,3,7,'#020d1b');
 oval(c,0,-2,230,26,'#091c2d9c');
 for(let i=0;i<6;i++)oval(c,0,-6,202-i*13,24-i*2,'#04101c25');
 c.scale(1,.135);glow(c,0,0,250,'#46fefd38');
 c.restore()
}
let grain;
function brushing(){
 if(grain)return grain;
 const rnd=rng(8214),c=canvas(768,768);
 for(let i=0;i<3850;i++){
   const x=rnd()*800-250,y=rnd()*768;
   rect(c,x,y,rnd()*540,rnd()*.68+.12,rnd()>.52?'#d4ffff2b':'#0a294122')
 }
 for(let i=0;i<22000;i++)rect(c,rnd()*768,rnd()*768,.9,.65,rnd()>.55?'#fbfff522':'#02203329');
 grain=c.canvas;return grain
}
function brushed(c,g,f,r,flat){
 const {poly:p,id}=f,b=bounds(p),n=f.n;
 const side=Math.abs(n[0])>.1,top=n[1]>.5;
 const t=clamp((f.facing-.2)*.51);
 const light=top?['#fcffef','#aff9ed','#62cacc','#82ecdc']:side?
   ['#58b5c3','#317f9d','#185478','#0c334e']:id==='foot'?
   ['#548798','#254762','#132e43','#3d6880']:
   ['#b3fdf6','#4cd1cd','#169eab','#127a9e','#165c86'];
 const shine=gradient(c,b.l,b.t,b.r,b.b,[[0,'#f8ffff37'],[.185,'#f7ffff12'],[.305,'#faffff29'],[.413,'#f9fff900'],[.66,'#d9fbff00'],[.875,'#a6ecff26'],[1,'#cefffe0d']]);
 c.save();close(c,p);c.clip();
 rect(c,b.l-2,b.t-2,b.w+4,b.h+4,linear(c,b.l+.18*b.w,b.t,b.r-.08*b.w,b.b,...light));
 rect(c,b.l-1,b.t-1,b.w+2,b.h+2,shine);
 c.save();c.globalAlpha*=.48+t*.28;
 const [a,z,q]=[p[0],p[1],p.at(-1)];
 const f1=id==='front'||id==='back'?G.H/G.B:1;
 c.transform((z[0]-a[0])/768,(z[1]-a[1])/768,(q[0]-a[0])*f1/768,(q[1]-a[1])*f1/768,a[0],a[1]);
 c.drawImage(brushing(),0,0);c.restore();
 if(!top)rect(c,b.l,b.t,b.w,b.h,linear(c,b.l,b.t,b.l,b.b,'#deffff1f','#97c6e200','#0312322e'));
 if(id==='low'||id==='riser'){
   const h=p[1];
   const a=id==='low'?p[0]:p[1],z=id==='low'?p[1]:p[0];
   rect(c,b.l,b.t,b.w,b.h,gradient(c,...a,...z,[[0,'#03233c00'],[.61,'#042a4712'],[.9,'#00213838'],[1,'#00233881']]))
 }
 const facet=linear(c,b.l,b.t,b.r,b.b,'#ecfffec7','#a1f6ff68','#285a7c75','#bfffffbc');
 const sw=r*clamp(f.facing*2.6,.18,1);
 border(c,p,'#01273e42',sw*11);border(c,p,facet,sw*8.25);border(c,p,'#00173160',sw*4.3);
 if(flat>0){c.globalAlpha*=flat;paint(c,p,'#b9e1db')}
 c.restore();
}
function lines(c,g,s,r,flat){
 const mark=clamp(s.mark||0),d=s.dir;
 const rim=gradient(c,g.b.l,g.b.t,g.b.r,g.b.b,[[0,'#fff6c6'],[.11,'#ebffff'],[.31,'#aeedf3'],[.53,'#fff9d6'],[.65,'#fff2b6'],[.83,'#72bed2'],[1,'#efffee']]);
 const hidden=[],lit=[];
 for(const [i,j] of edges){
   for(const q of portions(g,i,j))if(q.hidden)hidden.push(q.line);else lit.push(q.line)
 }
 for(const p of lit){
   line(c,p,'#071829d4',r*3.3);
   line(c,p,rim,r*1.9)
 }
 if(s.wire&&!s.icon&&!s.review&&flat<1){
   c.save();c.globalAlpha*=(1-flat)*(s.wireAlpha??1);
   c.setLineDash([4.5*r,4*r]);c.lineCap='butt';
   for(const p of hidden){
     line(c,p,'#102741aa',2.55*r);line(c,p,'#ff91a9',1.46*r)
   }
   c.restore()
 }
 if(flat>0){
   c.save();c.globalAlpha*=flat;
   for(const p of lit)line(c,p,'#123745',r*2.9);
   c.restore()
 }
 if(mark>0){
   c.save();c.globalAlpha*=mark;
   const feats=feature[d];
   const merge=range(.77,1,s.progress||0);
   feats.forEach(([i,j],k)=>{
     if(d&&k&&merge===1)return;
     const parts=portions(g,i,j);
     const color=k===0||d===0||merge>.6?'#ffbb32':'#fff2ae';
     for(const part of parts){
       if(part.hidden&&(d===0||s.progress<.34&&d===1))continue;
       c.save();
       if(part.hidden){c.setLineDash([r*3,r*3]);c.globalAlpha*=.65}
       line(c,part.line,'#723607cc',r*4.6);
       line(c,part.line,color,r*2.95);
       line(c,part.line,'#fff0a3ba',r*.94);
       if(d&&(!part.hidden||s.progress===1)){
         for(const p of part.line)disk(c,...p,clamp(r*3.55,2.8,7.2),'#ffe6a1','#83441b',r*1.17)
       }
       c.restore()
     }
   });
   c.restore()
 }
}
function drafting(c,m,g,s,flat){
 if(!flat)return;
 const b=g.b,d=s.dir,pad=clamp(g.size*.061,10,32);
 c.save();c.globalAlpha*=flat;
 const l=b.l-pad,t=b.t-pad,w=b.w+2*pad,h=b.h+2*pad;
 rect(c,l,t,w,h,'#061b31a8');
 const z=clamp(g.scale*.25,8,42);
 for(let j=0;j<w;j+=z)line(c,[[l+j,t],[l+j,t+h]],'#71c6ce32',.6);
 for(let j=0;j<h;j+=z)line(c,[[l,t+j],[l+w,t+j]],'#71c6ce32',.6);
 for(const [a,x] of [[1,l],[-1,l+w]])for(const [u,y] of [[1,t],[-1,t+h]]){
   line(c,[[x+a*pad*.67,y],[x,y],[x,y+u*pad*.67]],'#ffda87bd',1.6)
 }
 c.restore()
}
function render(c,g,m,s){
 const r=clamp(g.size/273,.76,2.12);
 c.save();c.lineCap=c.lineJoin='round';c.globalAlpha=clamp((s.enter??1)*2.7);
 const flat=range(.886,1,s.progress||0);
 if(!s.icon){
   platform(c,m,g,1-flat);
   glow(c,g.x,g.y,min(g.y,g.size*.63),'#67e9fc24');
   drafting(c,m,g,s,flat)
 }
 for(const f of g.visible)brushed(c,g,f,r,flat);
 lines(c,g,s,r,flat);
 if(flat<1){
   c.save();c.globalAlpha*=(1-flat)*.92;
   const corner=g.p.reduce((v,p)=>p[1]-.125*p[0]<v[1]-.125*v[0]?p:v);
   gleam(c,...corner,r*9,'#fffada');
   const front=g.p[5];if(g.n[0]>=0&&g.n[2]>.23&&g.n[1]>0)gleam(c,...front,r*5.25,'#eeffff');
   c.restore()
 }
 c.restore()
}
function create(cv,sky){
 return {backdrop:(...args)=>workshop(sky,...args),draw(m,s){
   const c=ctx(cv,m.w,m.height),g=project(m,s);
   render(c,g,m,s);return g
 }}
}
window.Atelier={create};
})();

