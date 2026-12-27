window.TeaStudio=(()=>{
 'use strict';
 const M=TeaMath,A=TeaArt,{L,H,clamp,dot,pose,view,side,sub,painter,fits}=M;
 const {PI,min,max,abs,hypot,cos,sin}=Math;
 const {line,fill,path,text,disk,ramp,glow}=ChalkArt;
 const {rose,jade,gold,pale,deep}=A;
 const home=[-.83,-.72,1.83],other=[-.83,.72,1.83],flat=[0,0,0],turn=[0,0,PI/2];
 const north=[PI,-.94,.04],south=[-1.03,1.17,1.85];
 const palette=['#5fc7ad','#438d9c','#71cbb2',rose,gold];
 const dist=(a,b)=>hypot(a[0]-b[0],a[1]-b[1]);
 function within(p,poly){
   const signs=poly.map(([x,y],i)=>{const [u,v]=poly[(i+1)%poly.length];return (p[0]-x)*(v-y)-(p[1]-y)*(u-x)});
   return max(...signs)<=0||min(...signs)>=0
 }
 function stroke(c,pts,col,width,dash=[]){
   c.setLineDash(dash);line(c,pts,col,width);c.setLineDash([])
 }
 function border(c,pts,col,width,dash=[]){stroke(c,[...pts,pts[0]],col,width,dash)}
 function accent(c,pts,col,w,dash=[]){
   stroke(c,pts,'#092432da',w+2.7);stroke(c,pts,col,w,dash)
 }
 function label(c,s,x,y,u,fg=pale,bg='#03192dda'){
   const w=(s.length+.94)*u,h=1.82*u;
   c.beginPath();c.roundRect(x-w/2,y-h/2,w,h,h*.32);c.fillStyle=bg;c.fill();
   text(c,s,x,y,u,fg,650)
 }
 function region(points,box,pad,unit){
   const X=points.map(p=>p[0]),Y=points.map(p=>p[1]);
   const w=max(...X)-min(...X),h=max(...Y)-min(...Y);
   const scale=unit||max(4,min((box.w-2*pad)/max(.65,w),(box.h-2*pad)/max(.65,h)));
   const center=[box.x-scale*(min(...X)+w/2),box.y-scale*(min(...Y)+h/2)];
   return {scale,w:w*scale,h:h*scale,place:p=>[center[0]+p[0]*scale,center[1]+p[1]*scale]}
 }
 // A small handful of tea starts inside the open triangular rim, each
 // leaf with a different ejection time, drift, gravity and tumbling rate.
 function spill(c,box,origin,unit,t){
   const [x,y]=origin,fall=box.y+box.h/2-y-2;
   for(let i=0;i<22;i++){
     const d=(t-.14-i*.019)*2.55;
     if(d<=0||d>=1)continue;
     const r=clamp(unit*(.038+.020*(.5+.5*cos(i*4.1))),4,18);
     const u=x+unit*(.094*sin(i*5.1)+(.23*cos(i*3.8)-.17)*d);
     const z=y+fall*(.12*d+.88*d*d)+unit*.067*cos(i*4);
     c.save();c.translate(u,z);c.rotate(i*2.6+d*(4.6+sin(i)*4));
     c.globalAlpha=clamp(d*12)*clamp((1-d)*7);
     c.scale(r,r*(.55+.44*abs(cos(i+d*5))));
     c.beginPath();c.moveTo(-1.25,0);c.quadraticCurveTo(-.15,-1.21,1.23,0);c.quadraticCurveTo(.06,1.1,-1.25,0);
     c.fillStyle=['#8fb930','#d2de67','#76ba70','#b09844'][i%4];c.fill();
     c.lineWidth=.09;c.strokeStyle='#173d26';c.stroke();
     line(c,[[-1.48,0],[.73,-.04]],'#ffffa5',.084);
     c.restore()
   }
 }
 function draw(c,box,v,cover=false){
   const frameArea=box;
   if(v.pour){
     const k=clamp(v.pour/.17)*clamp((1-v.pour)/.17);
     box={...box,h:box.h*(1-.28*k),y:box.y-box.h*.14*k}
   }
   const {eye,project,X,Y}=view(v.cam),b=pose(v.pair,v.p);
   const {w,h,x,y}=box,small=min(w,h);
   const frame=v.repair?[...b.faces,...Array.from({length:6},(_,i)=>b.slot(i))]:b.faces;
   const points=frame.flatMap(f=>f.verts.map(project));
   const pad=cover?3:clamp(small*(v.plain?.035:.054),6,35);
   const fit=region(points,box,pad,box.unit),unit=fit.scale;
   const P=q=>fit.place(project(q)),pol=f=>f.verts.map(P);
   const rim=s=>b.rim(s).map(edge=>edge.map(P));
   const thick=clamp(small*.0088,2.1,5.6);
   c.save();c.lineJoin=c.lineCap='round';
   if(!cover){
     c.save();c.translate(x,y+fit.h*.5+pad*.31);
     c.scale(max(9,fit.w*.65),max(4,min(28,fit.h*.065)));
     glow(c,0,0,1,'#000e16cd');c.restore()
   }
   function sheet(f){
     const tri=f.id>=3,verts=pol(f);
     const facing=dot(f.n,eye),at=(u,q)=>P(f.at(u,q));
     if(abs(facing)<.0008){border(c,verts,A.paper,1);return}
     c.save();path(c,verts,true);c.clip();
     if(v.plain){
       fill(c,verts,v.neutral?'#d5efe3':palette[f.id]);
       if(facing<0)fill(c,verts,'#0327398a')
     }else if(facing<0){
       const [u,d]=[at(0,0),at(0,tri?H:L)];
       fill(c,verts,ramp(c,...u,...d,'#0a393b','#6a9d87','#c0d3a2'));
       const n=tri?14:26;
       for(let i=0;i<n;i++)line(c,[at(0,i/16),at(1,i/16)],'#edffd62d',1);
       if(tri)fill(c,verts,f.id===3?'#c04f3366':'#fec04955')
     }else{
       const img=A.sample(f.id),dx=sub(at(1,0),verts[0]),dy=sub(at(0,1),verts[0]);
       c.save();c.imageSmoothingQuality="medium";c.transform(...dx,...dy,...verts[0]);
       if(f.id===4&&v.pair[1]>=3){c.translate(1,0);c.scale(-1,1)}
       c.drawImage(img,0,0,1,tri?H:L);c.restore();
       const light=clamp((-dot(f.n,Y)*.54+facing*.8-dot(f.n,X)*.17),0,1);
       fill(c,verts,'rgba(0,13,24,'+(.35*(1-light))+')');
       const shade=ramp(c,...verts[0],...verts[2],'#fff2bb30','#fff6c000','#fdffde16','#2a13001a');
       fill(c,verts,shade)
     }
     c.restore();
     border(c,verts,v.plain?'#082838':'#05212a',v.plain?2.5:2.9);
     border(c,verts,v.plain?'#edfff9':'#ffe6a9',v.plain?.95:1.25);
     if(v.trace&&f.id<3){
       for(const s of [-1,1]){
         const pts=rim(s)[f.id];accent(c,pts,s<0?rose:jade,thick)
       }
     }
     if(v.focus==='sides'&&f.id<3)border(c,verts,jade,thick);
     if(v.focus==='ends'&&tri)border(c,verts,f.id===3?rose:gold,thick)
   }
   for(let {face,poly} of painter(b.faces,eye)){
     if(face.id===4&&v.grab)continue;
     const sliced=poly!==face.verts;
     if(sliced){c.save();path(c,poly.map(P),true);c.clip()}
     sheet(face);
     if(sliced)c.restore()
   }
   if(v.p<.001&&!cover){
     for(const i of [0,1]){
       const f=b.sides[i];stroke(c,[P(f.at(1,0)),P(f.at(1,L))],v.plain?'#29515a':'#fffad4',clamp(unit*.013,1,2.4),[5,5])
     }
     for(const f of b.lids){
       const edge=pol(f).slice(0,2);
       if(!v.trace)stroke(c,edge,v.plain?'#143647':'#fffbd4',clamp(unit*.015,1.25,2.6),[5,4])
     }
   }
   if(v.pour&&!fits(v.pair)&&v.p===1){
     spill(c,frameArea,P([0,L/2,-H/3]),unit,v.pour)
   }
   if(v.hole&&v.p>.999){
     const empty=-side(v.pair[0]);
     if(eye[1]*empty>.05)for(const edge of rim(empty))accent(c,edge,'#ff8760',thick,[8,6])
   }
   const slots=Array.from({length:6},(_,k)=>({poly:pol(b.slot(k)),pt:P(b.slot(k).mid)}));
   if(v.repair){
     const rad=clamp(unit*.172,10,23);
     for(const [i,k] of v.options.entries()){
       const {poly,pt}=slots[k],hot=v.over===k;
       fill(c,poly,hot?'#ffe48455':'#b6f7de20');border(c,poly,hot?gold:'#b3eee2',hot?3:1.55,[5,4]);
       disk(c,...pt,rad,hot?gold:'#092d35',hot?'#ffedc9':'#b5f2df',1.6);
       text(c,String(i+1),...pt,rad*1.1,hot?deep:pale)
     }
     if(v.grab){
       c.save();c.globalAlpha=.94;c.translate(...v.grab);
       if(v.spinLid){
         const [x,y]=slots[2].pt;c.translate(x,y);c.rotate(v.spinLid);c.translate(-x,-y)
       }
       sheet(b.lids[1]);c.restore()
     }else border(c,pol(b.lids[1]),gold,thick)
   }
   c.restore();
   return {unit,slots,faces:b.faces.map(pol),centers:b.faces.map(f=>P(f.mid)),w:fit.w,h:fit.h}
 }
 function choices(c,area,v){
   const {x,y,w,h}=area,tall=h>w*(v.quiz.length===3?1.4:1.02);
   const count=v.quiz.length,W=tall?w:w/count,B=tall?h/count:h;
   const size=clamp(min(W,B)*.083,11,18);
   const cards=[];
   v.quiz.forEach(({pair,cam,tag},i)=>{
     const idx=i-(count-1)/2,a=x+(tall?0:idx*W),d=y+(tall?idx*B:0);
     const box={w:W-8,h:B-2.25*size,x:a,y:d-1.03*size};
     const net=draw(c,box,{cam,pair,p:0,plain:true,neutral:!v.quiz.colored});
     label(c,tag,a,min(d+B/2-1.08*size,box.y+net.h*.5+size*1.38),size);
     cards.push({x:a,y:d,w:W,h:B})
   });
   return {cards}
 }
 function combinations(c,area,v){
   const {x,y,w,h}=area;
   const u=min(w/3.17,h/3.23);
   const cards=[];
   for(let i=0;i<3;i++)for(let j=0;j<3;j++){
     const n=i*3+j,a=x+(j-1)*u*1.04,d=y+(i-1)*u*1.047;
     const active=n===v.chosen;
     const span=u*.975;
     c.beginPath();c.roundRect(a-span*.5,d-span*.5,span,span,max(4,u*.084));
     c.fillStyle=active?'#285650':'#092c36b8';c.fill();
     c.strokeStyle=active?gold:'#d7faff42';c.lineWidth=active?2.4:1;c.stroke();
     draw(c,{w:u*.81,h:u*.85,x:a,y:d},{cam:flat,pair:[i,j+3],p:0,plain:true},true);
     cards.push({x:a,y:d,w:u*1.04,h:u*1.04})
   }
   return {cards}
 }
 function make(stage){
   const canvas=document.getElementById('scene'),sky=document.getElementById('sky');
   let w,h,area,geo,cache;
   function resize(){
     w=stage.clientWidth;h=stage.clientHeight;
     const wide=getComputedStyle(document.getElementById('intro')).position==='absolute';
     const H=max(58,document.getElementById('tools').offsetTop-4);
     area={x:w*(wide?.64:.5),y:H/2,w:w*(wide?.655:.975),h:H,wide};
     const bg={...area,x:area.x+stage.offsetLeft,y:area.y+stage.offsetTop};
     const key=[sky.clientWidth,sky.clientHeight,bg.x,bg.y,bg.w,bg.h].join('-');
     if(cache!==key){
       A.backdrop(sky,sky.clientWidth,sky.clientHeight,bg);cache=key
     }
   }
   function render(v){
     if(!area)resize();
     const c=Gallery.ctx(canvas,w,h);
     geo=v.quiz?choices(c,area,v):v.all?combinations(c,area,v):draw(c,area,v)
   }
   return {render,resize,get geo(){return geo}}
 }
 return {draw,make,within,dist,home,other,flat,turn,north,south}
})();
