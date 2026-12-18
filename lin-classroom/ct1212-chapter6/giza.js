/* 6.1.1 — Orthographic 3D renderer. Only convex faces, so projecting
   the triangles directly also works on phones without a WebGL driver. */
(() => {
'use strict';
const {PI,sin,cos,abs,max,min,sqrt}=Math,tau=2*PI,H=1.63,tilt=PI*.302;
const extent=1.235;
const clamp=(x,a,b)=>min(b,max(a,x)), mix=(a,b,t)=>a+(b-a)*t;
const lerp=(a,b,t)=>[mix(a[0],b[0],t),mix(a[1],b[1],t)];
function rng(n){return ()=>((n=Math.imul(n,1664525)+1013904223>>>0)/4294967296)}
function poly(c,p,close=true){
  c.beginPath();p.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));if(close)c.closePath()
}
function line(c,p,color,sw=1){
  poly(c,p,false);c.strokeStyle=color;c.lineWidth=sw;c.stroke()
}
function fill(c,p,col){poly(c,p);c.fillStyle=col;c.fill()}
function circle(c,p,r,color,stroke,width=1){
  c.beginPath();c.arc(p[0],p[1],r,0,tau);
  if(color){c.fillStyle=color;c.fill()}if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.stroke()}
}
function grad(g,stops){for(const [at,v] of stops)g.addColorStop(at,v);return g}
function glow(c,p,r,col,end=col.slice(0,7)+'00'){
  if(r<.5)return;circle(c,p,r,grad(c.createRadialGradient(...p,0,...p,r),[[0,col],[1,end]]))
}
function res(c,w,h,d){
  const a=Math.round(w*d),b=Math.round(h*d);
  if(c.width!==a||c.height!==b){c.width=a;c.height=b}
  const ctx=c.getContext('2d');ctx.setTransform(d,0,0,d,0,0);ctx.clearRect(0,0,w,h);return ctx
}
const density=(w,h)=>min(window.devicePixelRatio||1,2.5,sqrt(3800000/(w*h)));
// The horizon, distant escarpments, grain and birds are independent of the lesson geometry.
function horizon(cv,w,h,y,compact){
  const c=res(cv,w,h,density(w,h)), rnd=rng(90211);
  const u=min(w,1.5*h),xSun=compact?w*.825:w*.807,top=y-u*.072;
  let sky=grad(c.createLinearGradient(0,0,0,h),[[0,'#06162b'],[.26,'#16405a'],[.42,'#5f7182'],[.54,'#d68867'],[.68,'#8c574e'],[.92,'#14253b'],[1,'#071628']]);
  c.fillStyle=sky;c.fillRect(0,0,w,h);
  const warm=grad(c.createRadialGradient(xSun,top,u*.02,xSun,top,u*.56),[[0,'#ffeabe'],[.15,'#ffa663c9'],[.44,'#f37f5840'],[1,'#b5534600']]);
  c.fillStyle=warm;c.fillRect(0,0,w,h);
  for(let i=0;i<Math.round(w/3);i++){
    const x=rnd()*w,yy=rnd()*h*.31;
    circle(c,[x,yy],rnd()*.85+.1,'rgba(214,247,255,'+(rnd()*.63*(1-yy/(h*.34)))+')')
  }
  for(let i=0;i<110;i++){
    const x=rnd()*w,z=top+(rnd()-.45)*u*.24,ww=(.03+rnd()*.25)*u,hh=(.0003+.004*rnd())*u;
    c.fillStyle='rgba(255,206,153,'+(.008+rnd()*.07)+')';
    c.beginPath();c.ellipse(x,z,ww,hh,-.024,0,tau);c.fill()
  }
  glow(c,[xSun,top],u*.147,'#ffd98f95');glow(c,[xSun,top],u*.056,'#ffe5a8bb');
  circle(c,[xSun,top],u*.032,grad(c.createLinearGradient(0,top-u*.032,0,top+u*.032),[[0,'#fffbe1'],[1,'#ffdd9d']]));
  for(let i=0;i<5;i++){
    const x=xSun+u*[-.066,-.081,-.089,-.104,-.074][i],yy=top+u*[-.041,-.036,-.05,-.03,-.023][i];
    const r=u*[.0055,.0033,.005,.0035,.0038][i];
    c.beginPath();c.moveTo(x-r,yy);c.quadraticCurveTo(x-r*.33,yy-r*.19,x,yy+r*.26);c.quadraticCurveTo(x+r*.3,yy-r*.48,x+r,yy-r*.59);
    c.strokeStyle='#583b429c';c.lineWidth=max(.65,u*.00125);c.stroke()
  }
  for(let j=0;j<4;j++){
    const strip=[[0,h]];let n=0;
    for(let x=0;x<=w+5;x+=4){
      n=.88*n+(rnd()-.5)*.003*u;
      const yy=y+(.016*j-.009+.008*sin(x/u*18-2*j)+.006*sin(x/u*33+j)+.004*sin(x/u*88+1.7*j))*u+n;
      strip.push([x,yy])
    }
    strip.push([w,h]);
    fill(c,strip,grad(c.createLinearGradient(0,y-.02*u,0,y+.06*u),[[0,['#90535863','#7d4b58ad','#58425ddd','#383451'][j]],[1,'#d38760']]))
  }
  function distant(x,base,a){
    const p=[x,base-a*.69],l=[x-1.06*a,base],r=[x+.96*a,base],b=[x-.34*a,base+.022*a];
    fill(c,[l,p,b],'#614557');fill(c,[b,p,r],grad(c.createLinearGradient(x-a*.12,base,x+a,base),[[0,'#ae6651'],[1,'#f3a261']]));
    line(c,[p,r],'#ffd69896',1)
  }
  c.save();c.globalAlpha=.78;
  distant(w*.113,y+u*.027,u*.088);distant(w*.204,y+u*.02,u*.047);
  distant(w*.96,y+u*.04,u*.066);c.restore();
  for(let j=0;j<6;j++){
    const v=y+u*(.013+.021*j),row=x=>v+u*(.014*sin(x/u*10+j*3.81)+.009*cos(x/u*5+j*2.3)-.022*cos(x/u*3+1.83*j));
    const p=[];
    for(let i=0;i<=250;i++)p.push([w*i/250,row(w*i/250)]);
    const g=grad(c.createLinearGradient(0,v-.014*u,0,v+.072*u),[[0,['#db865d','#ae674e','#94544a','#5e3b45','#453047','#24304a'][j]],[1,'#172237']]);
    fill(c,[...p,[w,h],[0,h]],g);
    line(c,p,'rgba(255,193,122,'+(.4-j*.059)+')',u*.0018);
    for(let k=0;k<70;k++){
      const x=rnd()*w,wx=(.015+rnd()*.16)*u,off=rnd()*u*.034;
      line(c,Array.from({length:6},(_,i)=>[x+wx*i/5,row(x+wx*i/5)+off]),rnd()<.51?'#ffe89c0d':'#1d1e390d',.5+rnd()*1.3)
    }
  }
  const shade=grad(c.createLinearGradient(0,0,0,h),[[0,'#041226ad'],[.26,'#02192a15'],[.44,'#07182e00'],[.71,'#0a1d3261'],[.87,'#07182efa'],[1,'#051429']]);
  c.fillStyle=shade;c.fillRect(0,0,w,h);
  for(let i=0;i<min(82000,w*h*.09);i++){
    c.fillStyle=rnd()>.54?'#fff5cd0b':'#03132a0b';c.fillRect(rnd()*w,rnd()*h,1,1)
  }
}
function masonry(){
  const r=rng(45031),size=900,p=document.createElement('canvas');p.width=p.height=size;
  const c=p.getContext('2d');c.fillStyle='#774024';c.fillRect(0,0,size,size);
  const rows=38;
  for(let j=0;j<rows;j++){
    const y0=Math.floor(size*j/rows),y1=Math.ceil(size*(j+1)/rows),h=y1-y0;
    let x=-r()*53;
    const layer=r()*.08;
    while(x<size){
      const w=28+r()*41,lv=.57+r()*.37-layer;
      c.fillStyle='rgb('+[271*lv+13,180*lv+9,96*lv+13].map(n=>Math.floor(n)).join(',')+')';
      c.fillRect(x+.8,y0,w-.9,h-.9);
      c.fillStyle='#ffe2a044';c.fillRect(x+.3,y0,w-1,1.9);
      c.fillStyle='#6b321250';c.fillRect(x+.5,y0+1,1.6,h-1.5);c.fillRect(x+.3,y1-2.5,w,2.25);
      for(let k=0;k<20;k++){
        const px=x+r()*(w-7),py=y0+h*r();
        c.fillStyle=r()>.43?'#ffd49830':'#622b172c';
        c.fillRect(px,py,1+r()*10,.8+r()*2.2)
      }
      if(r()>.87)fill(c,[[x,y0],[x+10*r(),y0],[x,y0+12*r()]],'#73352190');
      x+=w
    }
  }
  return p
}
const corners=[[-1,-1],[1,-1],[1,1],[-1,1]];
const lift=(x,z,r)=>[x,(1-z)*sin(r),1+(z-1)*cos(r)];
function layout(w,h,s){
  const a=s.az,b=s.el,ca=cos(a),sa=sin(a),cb=cos(b),sb=sin(b);
  const phone=w<=660,wide=s.wide??(!phone&&w>980&&w/(h+250)>1.2);
  const room=h-(wide?6:47),ox=w*(wide?.537:.5);
  const r=tilt*s.fold,rg=tilt*s.grid+(s.probe||0)*Math.atan(H);
  const aim=s.anchor??(1-s.fold);
  // Project all guide corners before choosing a scale. During the height experiment
  // both possible extremes of the vertex are always included. The foot stays still.
  function project(x,y,z){return [x*ca-z*sa,(x*sa+z*ca)*sb-y*cb]}
  const midX=project(...lift(0,0,r))[0];
  const all=[project(0,H*aim,0)];
  // Orthographic X is monotone in cos(angle). For Y, also include the
  // stationary point of ca*sb*cos(angle)+cb*sin(angle) if the plane reaches it.
  const sweep=s.fixed?Math.atan(H):r;
  const peak=Math.atan2(cb,ca*sb);
  const bounds=sweep>0?[0,sweep]:[rg];
  if(peak>0&&peak<sweep)bounds.push(peak);
  for(const [x,z] of corners){
    all.push(project(...lift(x,z,r)));
    for(const angle of bounds)all.push(project(...lift(extent*x,extent*z,angle)))
  }
  const bottom=max(...all.map(p=>p[1])),top=min(...all.map(p=>p[1]));
  const spanX=max(...all.map(p=>abs(p[0]-midX)));
  const edge=wide?14:8,margin=min(30,room*.088);
  const u=min(w*(wide?.237:.288),(min(ox,w-ox)-edge)/spanX,(room-2*margin)/(bottom-top),room*.425);
  const oy=room*.5,y0=oy-(bottom+top)*u*.5;
  const centerZ=1-cos(r),centerY=sin(r);
  function P(x,y,z){
    const pp=project(x,y,z);
    return [ox+u*(pp[0]-midX),y0+u*pp[1]]
  }
  const plane=(x,z)=>P(...lift(x,z,rg));
  const base=corners.map(v=>P(...lift(...v,r)));
  const foot=P(0,0,0),apex=P(0,s.level*H,0),mid=P(0,centerY,centerZ);
  
  const normals=[-ca,sa,ca,-sa];
  const facing=normals.map(n=>n*cb+sb/(H*max(1e-6,s.level)));
  return {w,h,ox,oy,u,P,plane,base,foot,apex,mid,facing,ca,sa,cb,sb,phone,wide,r,rg,y0}
}
function drawPlane(c,t,s){
  const {plane,u,rg,ca,cb,sb}=t,corner=corners.map(([x,z])=>plane(x*extent,z*extent));
  const center=plane(0,0),theta=abs(ca*cb*sin(rg)+sb*cos(rg));
  c.save();
  if(theta>.02){
    const g=grad(c.createRadialGradient(...center,.08*u,...center,u*2.07),[[0,'#0d6c82da'],[.54,'#11728aa6'],[1,'#1b859652']]);
    fill(c,corner,g)
  }
  const count=6;
  c.lineJoin='round';
  for(let i=-count;i<=count;i++){
    const val=extent*i/count;if(theta<.04&&i%2)continue;
    for(let p of [[plane(val,-extent),plane(val,extent)],[plane(-extent,val),plane(extent,val)]]){
      line(c,p,i===0?'#9fffffc4':'#83edfd7c',i===0?1.12:.78)
    }
  }
  c.shadowBlur=8;c.shadowColor='#6af3ff9e';line(c,[...corner,corner[0]],'#92f7ffdf',1.3);
  c.restore()
}
function stone(c,img,a,b,v,u,light){
  c.save();poly(c,[a,b,v]);c.clip();
  c.save();
  const ax=b[0]-a[0],ay=b[1]-a[1],bx=(a[0]+b[0])/2-v[0],by=(a[1]+b[1])/2-v[1];
  const ox=v[0]-ax*.5,oy=v[1]-ay*.5;
  c.transform(ax,ay,bx,by,ox,oy);c.drawImage(img,0,0,1,1);
  c.restore();
  const lav=grad(c.createLinearGradient(...v,...lerp(a,b,.5)),[[0,'#ffd39f20'],[.19,'#793c3800'],[.77,'#9445282e'],[1,'#28152a75']]);
  c.fillStyle=lav;c.fillRect(0,0,c.canvas.width,c.canvas.height);
  const shine=clamp((light+.05)/.74,0,1),shade=clamp(.58-.52*light,0,.87)*(1-shine);
  fill(c,[a,b,v],'rgba(22,20,48,'+shade+')');
  c.save();c.globalAlpha*=1-shine;
  fill(c,[a,b,v],grad(c.createLinearGradient(...v,...lerp(a,b,.5)),[[0,'#ff946024'],[1,'#2a173640']]));
  c.restore();c.save();c.globalAlpha*=shine;
  fill(c,[a,b,v],grad(c.createLinearGradient(...v,...lerp(a,b,.5)),[[0,'#fff4ad65'],[.55,'#ffd17932'],[1,'#d6652812']]));
  c.restore();
  const k=.105,A=lerp(v,a,k),B=lerp(v,b,k);
  fill(c,[v,A,B],grad(c.createLinearGradient(...A,...B),[[0,light>.5?'#fff4ba':'#a66638'],[.5,light>.5?'#ffca55':'#d28a46'],[1,light>.5?'#ffe38b':'#955738']]));
  line(c,[A,B],'#ffe5a8',1.15);
  c.restore()
}
function crystal(c,base,v,t,s){
  const {facing,u}=t,amount=s.level;
  c.save();c.lineJoin='round';
  fill(c,base,'#1bc4cc50');
  line(c,[...base,base[0]],'#68ffffac',2);
  for(let i=0;i<4;i++){
    const f=facing[i],a=base[i],b=base[(i+1)%4],light=[t.sa,t.ca,-t.sa,-t.ca][i];
    if(f<=0)continue;
    const m=lerp(a,b,.5);
    let g=grad(c.createLinearGradient(...v,...m),[[0,'#fff7b9ce'],[.19,'#ffc865b9'],[.63,'#ed873b72'],[1,'#ffbc6240']]);
    if(light<0)g=grad(c.createLinearGradient(...v,...m),[[0,'#ffcd68b4'],[.16,'#f6763173'],[.91,'#942e3445'],[1,'#b451292d']]);
    fill(c,[a,b,v],g);
    const q=lerp(a,b,.61);
    fill(c,[v,q,b],'#ffdeb815');
    line(c,[a,b],'#a0ffff',1.6)
  }
  for(let i=0;i<4;i++){
    const visible=facing[i]>0||facing[(i+3)%4]>0;
    c.setLineDash(visible?[]:[5,5]);
    line(c,[base[i],v],visible?'#fff0ad':'#ffc575bb',visible?max(1.6,u*.009):1.4)
  }
  c.restore()
}
// In the comparison the plane pivots about the front edge. At atan(H) the
// vertex is on it. The two back corners are still 2 sin(angle) away from it.
function missingCorners(c,t,s){
  const {base,u,plane,rg,apex}=t;
  c.save();
  c.globalAlpha=clamp(s.probe*3,0,1);
  const r=clamp(u*.029,4.3,7.5);
  for(let i=0;i<2;i++){
    const p=base[i],q=plane(i?1:-1,1-2*cos(rg));
    c.save();c.setLineDash([4,5]);
    line(c,[p,q],'#ffc4a1',2);c.restore();
    circle(c,q,r*.64,'#0d5779','#c7ffff',1.6);
    glow(c,p,4*r,'#ff5628cc');circle(c,p,r*1.6,null,'#ffaa6f',1.6);
    circle(c,p,r,'#ff7649','#fff4cf',2)
  }
  if(s.probe===1)mark(c,apex,1.1*r);
  c.restore()
}
function mark(c,pt,r,hot=false){
  c.save();
  glow(c,pt,r*3,hot?'#ffab319e':'#35fff090');
  circle(c,pt,r,hot?'#ffc43f':'#81fff5',hot?'#fff5cb':'#f0ffff',max(1.25,r*.23));
  c.restore()
}
function plate(c,t,s){
  const {base,u,mid}=t,aligned=abs(s.fold-s.grid)<.002;
  const edge=aligned?'#aefff9':'#ffdc84',p=base[0],q=base[2];
  const sheet=grad(c.createLinearGradient(...p,...q),aligned?[[0,'#3edccc85'],[.52,'#9dfff992'],[1,'#12ccd891']]:[[0,'#ffb338e5'],[.42,'#ffda8ee0'],[1,'#ff8948d9']]);
  c.save();
  fill(c,base,sheet);
  const streak=[lerp(base[0],base[3],.27),lerp(base[0],base[3],.04),lerp(base[1],base[2],.61),lerp(base[1],base[2],.84)];
  fill(c,streak,'#ffffff1e');
  c.shadowColor=aligned?'#6afafa':'#ffbf55';c.shadowBlur=13;
  line(c,[...base,base[0]],edge,clamp(.018*u,2,4));
  c.restore();
  for(const p of base)mark(c,p,clamp(u*.024,3,5.6),!aligned)
}

function pointer(c,t,s){
  const {apex,foot,cb,u}=t,r=clamp(u*.055,8,12),d=H*cb*u,up=s.level<=.5;
  c.save();
  if(s.level>0){
    c.setLineDash([4,5]);line(c,[apex,foot],'#fff3b1',1.8);c.setLineDash([]);
    circle(c,foot,4,'#123954','#b5fff6',1.8)
  }
  if(s.control){
    const start=apex[1]+(up?-1:1)*(r+8),end=start+(up?-1:1)*min(37,d*.26);
    const x=apex[0];
    if(up){
      c.setLineDash([4,5]);line(c,[[x,start],[x,foot[1]-d]],'#fff2b183',1.8);c.setLineDash([])
    }
    const sg=up?-1:1;
    c.lineJoin='round';c.lineCap='round';
    c.shadowColor='#431e08';c.shadowBlur=4;
    line(c,[[x,start],[x,end]],'#fff8df',2.75);line(c,[[x-6,end-6*sg],[x,end],[x+6,end-6*sg]],'#fff8df',2.7);
    c.shadowBlur=0;
    circle(c,apex,r+5,'#ae582868','#fff2b0b5',1.5);
    circle(c,apex,r+10+s.pulse*7,null,'rgba(255,227,116,'+(.65*(1-s.pulse))+')',1.6)
  }
  mark(c,apex,r,true);c.restore()
}
// Small offsets have exactly the same mathematical meaning as large ones.
function zoom(c,t,s){
  const {u,foot,apex,w,phone}=t;
  const rad=clamp(u*.265,31,59);
  const x=clamp(apex[0]+u*.77,rad+6,w-rad-8), y=clamp(apex[1]-rad-11,rad+3,t.h-rad-47);
  c.save();
  line(c,[lerp(apex,[x,y],.19),[x,y]],'#fff4d985',1.15);
  circle(c,[x,y],rad,'#0c2541f5','#fff5cfa6',1.6);c.clip();
  // Increase magnification for the smallest settings. Both endpoints stay distinct.
  const gap=clamp((foot[1]-apex[1])*3.4,.58*rad,1.22*rad);
  const top=[x,y-gap*.5],bottom=[x,y+gap*.5];
  line(c,[[x-rad,bottom[1]],[x+rad,bottom[1]]],'#6df6ff',2.5);
  c.setLineDash([3,4]);line(c,[top,bottom],'#f8e4a3',1.8);c.setLineDash([]);
  mark(c,bottom,3);mark(c,top,5,true);
  c.restore()
}
function build(scene,back){
  const img=masonry();let bgKey='';
  function draw(w,h,s){
    const c=res(scene,w,h,density(w,h));
    const t=layout(w,h,s),{P,base,apex:v,foot,u,mid,sa,ca,sb,facing}=t;
    c.save();c.lineJoin='round';c.lineCap='round';
    if(!s.icon){
      c.save();
      c.translate(...foot);c.scale(1.6,.18+sb*.62);
      glow(c,[0,0],u*1.25,'#061727c5');c.restore();
      drawPlane(c,t,s)
    }
    if(s.level>0&&s.stone>0){
      c.save();
      c.globalAlpha=s.stone;
      const cornersInSun=[sa,ca,-sa,-ca];
      const order=[0,1,2,3].sort((i,j)=>facing[i]-facing[j]);
      if(!s.icon&&!s.thumb)glow(c,v,min(v[1],u*.48),'#ffb73d45');
      for(let i of order)if(facing[i]>1e-5){
        const a=base[i],b=base[(i+1)%4];
        stone(c,img,a,b,v,u,cornersInSun[i]);
        line(c,[a,v,b],cornersInSun[i]>.45?'#fff4b4cc':'#ffb959ac',clamp(u*.005,1,2));
        
      }
      c.restore()
    }
    if(s.level===0)plate(c,t,s);
    else if(s.stone<1){
      c.save();c.globalAlpha=1-s.stone;
      crystal(c,base,v,t,s);
      for(const point of base)mark(c,point,clamp(u*.024,3,5.6));
      c.restore()
    }
    if(s.stone>0&&!s.icon){
      c.save();c.globalAlpha=s.stone;
      c.shadowColor='#47fff8';c.shadowBlur=10;
      for(let i=0;i<4;i++)if(facing[i]>0){
        const a=base[i],b=base[(i+1)%4];
        line(c,[a,b],'#91fffc',clamp(.015*u,2,3.7));mark(c,a,3.8);mark(c,b,3.8)
      }
      c.restore();
      glow(c,v,min(v[1],u*.175),'#ffca4a91');mark(c,v,clamp(.027*u,3,6),true)
    }
    if(s.gap>0){
      c.save();c.globalAlpha=s.gap;
      const x=foot[0]+min(u*1.26,w*.385);
      c.setLineDash([4,4]);line(c,[v,[x,v[1]]],'#fff8cdcc',1.3);
      line(c,[foot,[x,foot[1]]],'#abfff7cc',1.3);c.setLineDash([]);
      const top=v[1],bottom=foot[1];line(c,[[x,top],[x,bottom]],'#fff2b8',1.9);
      line(c,[[x-5,top+6],[x,top],[x+5,top+6]],'#fff2b8',2);
      line(c,[[x-5,bottom-6],[x,bottom],[x+5,bottom-6]],'#fff2b8',2);
      c.restore()
    }
    if(s.probe>0)missingCorners(c,t,s);
    else if(s.control || (s.stone===0&&s.level>0))pointer(c,t,s);
    if(s.level>0&&s.level<.14&&s.control)zoom(c,t,s);
    c.restore();return t
  }
  function sky(w,h,y,compact){
    const key=[w,h,y,compact,density(w,h)].join('/');
    if(bgKey===key)return;
    bgKey=key;horizon(back,w,h,y,compact)
  }
  return {draw,sky}
}
window.GizaScene={build,layout,H,tilt};
})();
