window.TubeStage=(()=>{
 'use strict';
 const M=TubeMath,A=TubeArt;
 const {dot,mix,clamp,tau,sheet,axes,progress,contact,landing}=M;
 const {PI,cos,sin,min,max,abs,ceil,hypot}=Math;
 const {ice,gold,white,red,navy,stroke,tag,txt,shadow}=A;
 const {disk,line,paint,path,linear,glow}=Gallery;
 const front=[.035,.38,.28],flat=[0,0,0],seam=[PI-.47,.20,.12],gap=[PI,.45,0];
 const dims={C:15,H:12},pair=[[-1,0],[1,0]];
 const series=(a,b,n,f)=>Array.from({length:n+1},(_,i)=>f(mix(a,b,i/n)));
 function edge(c,pts,color,width,dash=[]){
   stroke(c,pts,'#02172dad',width+2);stroke(c,pts,color,width,dash)
 }
 function arrow(c,a,b,col,w=1.6){
   const r=Math.atan2(b[1]-a[1],b[0]-a[0]);
   stroke(c,[a,b],col,w);
   for(const pt of [a,b])stroke(c,[-6,6].map(d=>[pt[0]+d*sin(r),pt[1]-d*cos(r)]),col,w)
 }
 function measure(c,a,b,offset,t,size,col){
   const f=p=>[p[0]+offset[0],p[1]+offset[1]],s=f(a),e=f(b);
   arrow(c,s,e,col);tag(c,t,(s[0]+e[0])/2,(s[1]+e[1])/2,size,col)
 }
 function cuts(a,b,cam,k){
   // Divide exactly at each vertical silhouette so the visible outside
   // covers the rear surface even for a nearly end-on view.
   const breaks=[a,b];
   if(k){
     for(let j=-2;j<3;j++){
       const s=(cam+PI/2+j*PI)/k;
       if(s>a+1e-6&&s<b-1e-6)breaks.push(s)
     }
   }
   breaks.sort((i,j)=>i-j);
   return breaks.slice(1).map((r,i)=>{
     const l=breaks[i];
     return {l,r,back:cos(k*(l+r)/2-cam)<0}
   })
 }
 // Project the print into camera space before applying camera roll.
 // Every generator then occupies a vertical column. Inverting the cylinder's
 // sine here avoids a separate rotated, clipped drawImage per narrow strip.
 const levels=new Map();
 function source(level){
   if(levels.has(level))return levels.get(level);
   const tex=A.texture(),w=tex.width/level,h=tex.height/level;
   let c=tex.getContext('2d');
   if(level!==1){
     const low=document.createElement('canvas');low.width=w;low.height=h;
     c=low.getContext('2d');c.drawImage(tex,0,0,w,h)
   }
   const pixels=new Uint32Array(c.getImageData(0,0,w,h).data.buffer);
   const data={pixels,w,h};levels.set(level,data);return data
 }
 const buffer=document.createElement('canvas').getContext('2d');
 let raster,rgba;
 // Opaque print. Interpolate R/B together and G separately.
 function blend(p,q,n){
   const m=0xff00ff,f=0xff00;
   return 0xff000000|((((p&m)*(256-n)+(q&m)*n)>>>8)&m)|((((p&f)*(256-n)+(q&f)*n)>>>8)&f)
 }
 function wrapPrint(c,P,m,a,b,cam,L){
   const {k,H,C}=m,[yaw,pitch,roll]=cam;
   const start=P(a,-H/2),end=P(b,-H/2);
   const width=(end[0]-start[0])*cos(roll)+(end[1]-start[1])*sin(roll);
   const height=cos(pitch)*L*H;
   if(width<.005||height<.005)return;
   c.save();c.translate(...start);c.rotate(roll);
   if(k<1e-6){
     c.drawImage(A.texture(),0,0,width,height);c.restore();return
   }
   const transform=c.getTransform();
   const dpi=clamp(hypot(transform.a,transform.b)*1.08,1.48,2.5);
   const res=min(dpi,1650/max(width,height));
   const alpha=k*a-yaw,beta=k*b-yaw,period=tau*Math.round((alpha+beta)/(2*tau));
   const lo=sin(alpha),hi=sin(beta),f=L*sin(pitch)/k;
   const dy=(cos(beta)-cos(alpha))*f;
   const crest=alpha<=period&&beta>=period?(1-cos(alpha))*f:0;
   const top=min(0,dy,crest),span=max(0,dy,crest)-top;
   const cols=ceil(width*res),rows=ceil(height*res);
   const total=rows+ceil(span*res)+6;
   if(!raster||cols>raster.width||total>raster.height){
     const w=buffer.canvas.width=max(raster?.width||0,ceil(cols/128)*128);
     const h=buffer.canvas.height=max(raster?.height||0,ceil(total/128)*128);
     raster=buffer.createImageData(w,h);rgba=new Uint32Array(raster.data.buffer)
   }
   const stride=raster.width;
   const {pixels,w,h}=source(rows<285?4:rows<560?2:1);
   const sy=h/(height*res);
   rgba.fill(0,0,stride*total);
   for(let i=0;i<cols;i++){
     const angle=Math.asin(clamp(mix(lo,hi,(i+.5)/cols),-1,1));
     const s=(angle+period+yaw)/k;
     const x=clamp(w*(.5+s/C)-.5,0,w-1.001);
     const left=Math.floor(x),t=Math.floor((x-left)*256);
     const offset=((cos(angle)-cos(alpha))*f-top)*res;
     let at=i+Math.floor(offset)*stride;
     const y0=(Math.floor(offset)-offset-1.5)*sy-.5;
     for(let j=0;j<rows+4;j++,at+=stride){
       const y=clamp(y0+j*sy,0,h-1.001);
       const row=Math.floor(y),n=row*w+left;
       const p=blend(pixels[n],pixels[n+1],t);
       const q=blend(pixels[n+w],pixels[n+w+1],t);
       rgba[at]=blend(p,q,Math.floor(256*(y-row)))
     }
   }
   // The current outline clips the few padded pixels at the two ends.
   buffer.putImageData(raster,0,0,0,0,cols,total);
   c.drawImage(buffer.canvas,0,0,cols,total,0,top-2/res,width,total/res);
   c.restore()
 }
 function printWall(c,P,m,a,b,back,v,outline,L){
   const {H,C,k}=m;
   const tint=v.tint||'#197cc2';
   c.save();path(c,outline);c.closePath();c.clip();
   if(back||v.plain){
     const p=P(a,-H/2),q=P(b,H/2);
     const metal=linear(c,...p,...q,'#5c7992','#bad3dd','#fff4cb','#8ea3b3');
     paint(c,outline,back?metal:tint)
   }else{
     wrapPrint(c,P,m,a,b,v.cam,L)
   }
   if(k){
     const p=P(a,0),q=P(b,0),proj=(q[0]-p[0])*cos(v.cam[2])+(q[1]-p[1])*sin(v.cam[2]);
     if(abs(proj)>.001){
       const g=c.createLinearGradient(...p,p[0]+proj*cos(v.cam[2]),p[1]+proj*sin(v.cam[2]));
       const lo=sin(k*a-v.cam[0]),hi=sin(k*b-v.cam[0]);
       for(let i=0;i<=44;i++){
         const x=mix(lo,hi,i/44),f=Math.sqrt(max(0,1-x*x));
         const light=Math.exp(-((x+.52)**2)*37)+.32*Math.exp(-((x-.82)**2)*90);
         const dark=back?.33+.42*(1-f):.46*(1-f)+max(0,.32*x);
         g.addColorStop(i/44,light>.20&&!back?'rgba(218,254,255,'+(light-.2)*.34+')':'rgba(0,12,42,'+dark+')')
       }
       c.fillStyle=g;c.fillRect(-2*L*C,-2*L*C,2*L*C+c.canvas.width+12,2*L*C+c.canvas.height+12)
     }
   }
   c.restore()
 }
 function draw(c,area,v,cover=false){
   const {x,y,w,h}=area,{C,H}=v,{cam}=v;
   const {curl,a,b}=progress(v.p),m=sheet(C,H,curl);
   const {x:X,y:Y,eye}=axes(cam);
   const raw=p=>[dot(p,X),dot(p,Y)];
   const caps=(v.caps||[]).map(([side,at],i)=>m.cap(side,at,i?b:a));
   const low=-C/2,high=C/2;
   const arc=(l,r,y,n=76)=>series(l,r,n,s=>raw(m.at(s,y)));
   const rim=d=>series(0,tau,90,t=>raw(d.edge(t)));
   const points=arc(low,high,-H/2).concat(arc(low,high,H/2),...caps.map(rim));
   const xv=points.map(p=>p[0]),yv=points.map(p=>p[1]);
   const dx=max(...xv)-min(...xv),dy=max(...yv)-min(...yv);
   const cx=(max(...xv)+min(...xv))/2,cy=(max(...yv)+min(...yv))/2;
   const unit=min(w,h),fs=clamp(unit*.039,12,18);
   const pad=cover?4:v.measure?fs*2.45:v.cut!=null?clamp(unit*.13,26,57):clamp(unit*.057,10,34);
   const L=area.unit||max(2,min((w-2*pad)/max(dx,C*.29),(h-2*pad)/max(dy,C*.29)));
   const ox=x-L*cx,oy=y-L*cy;
   const px=q=>[ox+L*q[0],oy+L*q[1]];
   const screen=q=>px(raw(q)),P=(s,t)=>screen(m.at(s,t));
   const strokeW=clamp(unit*.009,2.2,5.3);
   const goldSide=v.swap?ice:gold,coldSide=v.swap?gold:ice;
   const curve=(l,r,y)=>arc(l,r,y,ceil(abs(r-l)*m.k*22)+2).map(px);
   const band=(l,r)=>[...curve(l,r,-H/2),...curve(r,l,H/2)];
   const shade=clamp(unit*.058,6,29);
   c.save();c.lineCap=c.lineJoin='round';
   if(!cover&&!v.noShadow)shadow(c,x,y+dy*L/2+shade*.32,dx*L*.58,shade);
   function endcap(d,i){
     const center=screen(d.center),U=raw(d.u),V=raw(d.v);
     const pts=rim(d).map(px);
     c.save();
     const scale=m.R*L/100;
     c.transform(U[0]*scale,U[1]*scale,V[0]*scale,V[1]*scale,...center);
     if(!v.plain)A.cover(c,i===1);
     else{
       disk(c,0,0,100,i?'#16bcae':'#ffb849');
       disk(c,0,0,87,null,i?ice:white,2.1);
       A.star(c,0,0,29,i?'#074455':'#783f07')
     }
     c.restore();
     stroke(c,pts,'#00152e',strokeW*.91+1.1);stroke(c,pts,i?ice:gold,strokeW*.85)
   }
   // A sheet and a lid occupy disjoint y ranges until closure. Look
   // from the lid's end to see the lid in front, otherwise draw it behind.
   const far=d=>d.side*eye[1]<-1e-7;
   caps.forEach((d,i)=>{if(far(d))endcap(d,i)});
   const runs=cuts(low,high,cam[0],m.k);
   const canSee=s=>dot(m.normal(s),eye)>=-1e-6;
   const gapSize=v.width!=null?C-v.width:0;
   const start=gapSize>0?low+gapSize/2:low,stop=gapSize>0?high-gapSize/2:high;
   function wall(d){
     const l=max(start,d.l),r=min(stop,d.r);
     if(r-l<1e-7)return;
     const outline=band(l,r);
     if(v.ghost&&!d.back)c.globalAlpha=.28;
     printWall(c,P,m,l,r,d.back,v,outline,L);
     c.globalAlpha=1;
     if(v.trace||v.width!=null){
       for(const edgeY of [-H/2,H/2]){
         const color=v.sides?(edgeY*caps[0].side>0?gold:ice):goldSide;
         edge(c,curve(l,r,edgeY),color,strokeW)
       }
       for(const t of [l,r])if(abs(t-start)<1e-5||abs(t-stop)<1e-5){
         edge(c,[P(t,-H/2),P(t,H/2)],coldSide,strokeW)
       }
     }else{
       stroke(c,outline.concat([outline[0]]),'#b3f4ff94',1.35)
     }
   }
   for(const d of runs)if(d.back)wall(d);
   if(v.ballY!=null){
     const center=screen([0,v.ballY-H/2,-m.R]);
     A.ball(c,...center,2*L)
   }
   for(const d of runs)if(!d.back)wall(d);
   if(v.width!=null&&gapSize<0){
     // Extra paper lies on top of the first layer, centred on the seam.
     for(const s of [low,high]){
       const t=s-Math.sign(s)*abs(gapSize)/2;
       const lo=min(s,t),hi=max(s,t);
       for(const d of runs)if(!d.back){
         const l=max(lo,d.l),r=min(hi,d.r);if(r<=l)continue;
         const shape=band(l,r);
         paint(c,shape,'#fb5014c4');c.save();path(c,shape);c.closePath();c.clip();
         for(let z=-H;z<H;z+=.53)line(c,[P(l,z),P(r,z+.83)],'#ffe6aab8',2);
         c.restore();
         edge(c,curve(l,r,-H/2),red,strokeW);
         edge(c,curve(l,r,H/2),red,strokeW)
       }
       if(canSee(t))edge(c,[P(t,-H/2),P(t,H/2)],red,strokeW,[5,4])
     }
   }
   caps.forEach((d,i)=>{if(!far(d))endcap(d,i)});
   if(v.width!=null){
     const color=gapSize>0?red:gapSize<0?'#ff925d':ice;
     const endY=eye[1]<0?H/2:-H/2;
     if(gapSize){
       for(let s of [low,high]){
         const t=s-Math.sign(s)*abs(gapSize)/2;
         edge(c,curve(s,t,endY),color,strokeW*1.48,gapSize>0?[6,5]:[]);
         disk(c,...P(t,endY),strokeW*1.1,white,navy,1.5)
       }
     }else{
       edge(c,curve(low,high,endY),ice,strokeW);
       if(canSee(low))edge(c,[P(low,-H/2),P(low,H/2)],ice,strokeW)
     }
   }
   if(v.hole){
     const ty=-caps[0].side*H/2;
     if(eye[1]*ty>0){
       edge(c,curve(low,high,ty),red,strokeW,[6,6]);
       tag(c,'空口',...screen([0,ty,-m.R]),fs,white,'#792d29')
     }
   }
   const from=P(high,-H/2),to=P(high,H/2);
   if(v.seam&&canSee(high)){
     edge(c,[from,to],ice,strokeW,[7,6]);
     if(v.cut!=null){
       edge(c,[from,P(high,(v.cut-.5)*H)],gold,strokeW);
       A.scissors(c,from,to,v.cut,clamp(unit*.068,18,31))
     }
   }
   if(v.measure&&v.p===0&&abs(cam[0])+abs(cam[1])+abs(cam[2])<.025){
     const wLabel=C+' 厘米',hLabel=H+' 厘米';
     const A0=P(low,-H/2),A1=P(high,-H/2),B0=P(low,H/2),B1=P(high,H/2);
     if(!caps.length&&v.measure!=='edge'){
       measure(c,A0,A1,[0,-fs*1.55],wLabel,fs,goldSide);
       measure(c,B1,A1,[0,0],hLabel,fs,coldSide)
     }else if(v.measure==='test'){
       measure(c,B0,B1,[0,-fs*1.52],wLabel,fs,white);
       measure(c,B1,A1,[0,0],hLabel,fs,white)
     }else{
       tag(c,'绕一圈',...P(-C*.32,-H/2),fs,goldSide);
       tag(c,'高',...P(high,0),fs,coldSide)
     }
   }
   c.restore();
   return {from,to,L,screen,P,dx,dy}
 }
 function rolling(c,area,v){
   const {x,y,w,h}=area,C=dims.C;
   const size=clamp(min(w,h)*.042,12,18);
   const full=h>w*.84&&h>230;
   const L=max(1,min((w-15)/(C+2*C/tau+.9),(h-4.1*size)/(C*2/tau+(full?dims.H:2.5))));
   const {x:distance,angle,r}=contact(C,v.t);
   const rPx=r*L,len=C*L;
   const base=y+rPx+(full?size*1.27-dims.H*L*.5:-size*.44),zero=x-len/2,cx=zero+distance*L,cy=base-rPx;
   const polar=t=>[cx-rPx*sin(t),cy+rPx*cos(t)];
   c.save();c.lineJoin=c.lineCap='round';
   if(full){
     shadow(c,x,base+dims.H*L,w*.43,size*.85);
     c.drawImage(A.texture(),zero,base,len,dims.H*L);
     c.strokeStyle=ice;c.lineWidth=1.2;c.strokeRect(zero,base,len,dims.H*L);
     c.fillStyle='#041b334d';c.fillRect(zero,base,len,dims.H*L);
   }else shadow(c,x,base+size*2.9,w*.45,size*.6);
   const band=2.4*size;
   c.save();rectBand(c,zero,base,len,band);
   for(let n=0;n<=30;n++){
     const pos=zero+L*n*.5;
     const tall=n%15===0?1:n%2===0?.68:.35;
     line(c,[[pos,base],[pos,base+band*tall*.62]],n%15===0?white:'#b4e8f1',n%15===0?2.1:1.15)
   }
   const hot=series(0,angle,105,t=>polar(angle-t));
   edge(c,[[zero,base],[zero+len,base]],'#6e93aa',3);
   if(v.t>0)edge(c,[[zero,base],[cx,base]],gold,5);
   for(let i=0;i<3;i++)tag(c,['0','7.5','15'][i],zero+i*len/2,base+band+2,size,white);
   c.save();c.translate(cx,cy);c.rotate(angle);c.scale(rPx/100,rPx/100);
   A.cover(c,false);c.restore();
   stroke(c,series(0,tau,110,polar),'#d99949',3);
   if(v.t>0)stroke(c,hot,white,4);
   const mark=polar(angle);
   stroke(c,[[cx,cy],mark],'#802621',max(1.8,size*.14));
   disk(c,cx,cy,3,'#5b230e');
   disk(c,...mark,max(6,size*.51),'#f24331','#fffeea',2);
   if(v.t>0&&v.t<1)disk(c,cx,base,3.3,gold,navy,1.2);
   c.restore();
   const now=Math.round(distance*100)/100;
   tag(c,now+' 厘米',x,cy-rPx-size*1.62,size,gold);
   c.restore();
   return {zero,len,cx,cy,r:rPx}
 }
 function rectBand(c,x,y,w,h){
   c.fillStyle=linear(c,x,y,x,y+h,'#245e94','#09416b','#0d2e4d');
   c.fillRect(x,y,w,h);c.strokeStyle='#bee7ff';c.lineWidth=1;c.strokeRect(x,y,w,h)
 }
 function choices(c,area,v){
   const {x,y,w,h}=area,stack=h>w*1.17;
   const W=stack?w:w*.49,H=stack?h*.48:h,unit=min(H,W);
   const fs=clamp(unit*.078,13,19);
   const cards=v.quiz.map((item,i)=>{
     const cx=x+(stack?0:(i-.5)*w*.5),cy=y+(stack?(i-.5)*h*.5:0);
     const box={x:cx,y:cy-fs*1.32,w:W*.975,h:H-fs*2.84};
     const paper={cam:item.cam,caps:item.caps,C:15,H:10,p:0,plain:true,noShadow:true};
     draw(c,box,paper);
     tag(c,item.name,cx,cy+H*.5-fs*1.25,fs);return {x:cx,y:cy,w:W,h:H}
   });
   return {cards}
 }
 function compare(c,area,v){
   const {x,y,w,h}=area,enough=h>345,fs=clamp(min(w,h)*.039,11,18);
   const width=w*.48,row=fs*(enough?2.12:1.79);
   const {sizes,drop,show,rolled,top}=v.compare;
   const mx=max(...sizes),ma=mx/tau;
   const L=max(1.5,min((width-20)/mix(mx,2*max(ma,2)+.9,rolled),(h-2.6*row)/(mx+6.5)));
   const spread=min(w*.25,max(fs*5.1,mx*L*.86));
   const baseY=y+.5*mix(mx*L,(mx+5.4)*L-1.2*row,rolled);
   const turn=mix(.24,PI/2,top);
   const cards=[];
   for(let i=0;i<2;i++){
     const C=sizes[i],H=sizes[1-i],result=landing(C,H),name=i?'乙':'甲';
     const cx=x+(i?1:-1)*spread;
     const topY=baseY-cos(turn)*H*L;
     const color=i?ice:gold;
     // A common centimetre scale and a common plane under the two tubes.
     const cy=baseY-cos(turn)*H*L/2;
     const above=-3.7;
     const final=result.y,startT=Math.sqrt((final-above)/(mx-2-above));
     const t=clamp(drop/startT);
     const bounce=sin(clamp((drop-startT)*7)*PI)*min(1,startT)*.39;
     const ballY=mix(above,final,t*t)-bounce;
     const view={C,H,p:rolled*.60,cam:[0,turn*rolled,0],trace:true,swap:!!i,plain:true,
       tint:i?'#117e91':'#1355b3',noShadow:true};
     if(rolled===1){
       view.ballY=ballY;
       view.ghost=drop>0&&result.fits&&top<.95;
       view.caps=[[1,0]];view.p=1
     }
     const scaleTop=min(width*.77/(2*max(ma,2)),(h-3.5*row)/(2*max(ma,2)));
     const scale=mix(L,scaleTop,top);
     const yy=mix(cy,y-row*.04,top);
     shadow(c,cx,mix(baseY+L*.53,yy+ma*scale,top),max(2.8,ma*1.54)*scale,scale*.62);
     const coords=top===1?null:draw(c,{x:cx,y:yy,unit:scale,w:width,h},view);
     if(rolled===0){
       tag(c,C+' 厘米',cx,cy-H*L/2-fs*1.36,fs,color);
       tag(c,H+' 厘米',cx,cy,fs,i?gold:ice)
     }else if(rolled===1&&top===1){
       const r=result.r*scale;
       // Overlay the widest cross-section for a direct size comparison.
       disk(c,cx,yy,r,navy);
       disk(c,cx,yy,2*scale,linear(c,cx,yy-2*scale,cx,yy+2*scale,'#ffd36a','#f37b1d'),'#fff2c3',1);
       edge(c,series(0,tau,112,a=>[cx+r*cos(a),yy+r*sin(a)]),color,2.3,[5,4])
     }
     let caption=name;
     if(rolled===1&&show)caption+=' · '+(result.fits?'落到底':'卡住了');
     else if(rolled===1)caption+=' · 高 '+H+' 厘米';
     const labelY=mix(baseY+row*.72+ma*L*rolled*.24,yy+max(ma,2)*scale+row*.84,top);
     tag(c,caption,cx,labelY,fs,color);
     if(rolled===1&&show){
       const z=mix(topY-(result.fits?ma*.24:2-result.y)*L-fs*1.64,yy-max(ma,2)*scale-row*.81,top);
       tag(c,'一圈 '+C+' 厘米',cx,max(y-h/2+fs*1.03,z),fs,color)
     }
     cards.push(coords)
   }
   return {cards}
 }
 function make(stage){
   const canvas=document.getElementById('scene'),sky=document.getElementById('sky');
   const tools=document.getElementById('tools'),intro=document.getElementById('intro');
   let w,h,area,geo,cache;
   function resize(){
     w=stage.clientWidth;h=stage.clientHeight;
     const wide=getComputedStyle(intro).position==='absolute';
     const H=max(70,tools.offsetTop-5);
     area={x:w*(wide?.641:.5),y:H/2,w:w*(wide?.647:.97),h:H,wide};
     // Keep the court fixed as the narration, subtitles and controls resize.
     // Only repaint its blurred lights and net on actual viewport changes.
     const key=[sky.clientWidth,sky.clientHeight,wide].join('/');
     if(cache!==key&&sky.clientWidth&&sky.clientHeight){
       paintCourt(sky,{top:stage.offsetTop,height:H});cache=key
     }
   }
   function render(v){
     if(!area)resize();
     const c=Gallery.ctx(canvas,w,h);
     geo=v.quiz?choices(c,area,v):v.compare?compare(c,area,v):v.t!=null?rolling(c,area,v):draw(c,area,v)
   }
   return {resize,render,get geo(){return geo}}
 }
 return {draw,make,front,flat,seam,gap,dims,pair}
})();
