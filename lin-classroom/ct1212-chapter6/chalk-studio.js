/* Orthographic paper model. Split polygons at face planes before painting:
   an open lid may be in front of part of a wall and behind another part. */
window.ChalkStudio=(()=>{
 'use strict';
 const G=ChalkGeometry,{line,path,fill,disk,text,glow}=ChalkArt;
 const {clamp,add,sub,scale,dot,cross,corners,at}=G;
 const {PI,abs,sin,cos,min,max}=Math;
 const cream='#fff7d5',gold='#ffcb64',mint='#77ffdd',red='#ff795c',ink='#082a3c';
 const byLength={5:'#ff9369',6:'#7ff8ed',8:'#ffdc75'};
 const average=(a,b)=>scale(add(a,b),.5);
 const home=[.61,.425],flat=[0,0];
 function focus(k){
   if(!k||k==='25')return home;
   const {i,j}=G.edge(k),n=add(G.faces[i].n,G.faces[j].n);
   const a=Math.atan2(n[0],n[2]);
   return [a+(n[1]?(n[0]?-.35:.33):0),n[1]*.66+(n[1]?0:.3)]
 }
 function sort(list,dir){
   if(list.length<2)return list;
   const [first,...others]=list,{o,n}=first.f;
   const visible=dot(n,dir)>0?1:-1,far=[],near=[],plane=[first];
   for(const item of others){
     const {p,f}=item,side=p.map(q=>dot(n,sub(q,o))*visible);
     const a=min(...side)<-1e-6,b=max(...side)>1e-6;
     if(!a&&!b)plane.push(item);
     else if(!a)near.push(item);
     else if(!b)far.push(item);
     else{
       const left=[],right=[];
       p.forEach((v,i)=>{
         const j=(i+1)%p.length,t=side[i],u=side[j];
         if(t<=0)left.push(v);if(t>=0)right.push(v);
         if(t*u<0){
           const q=add(v,scale(sub(p[j],v),t/(t-u)));
           left.push(q);right.push(q)
         }
       });
       far.push({p:left,f});near.push({p:right,f})
     }
   }
   return [...sort(far,dir),...plane,...sort(near,dir)]
 }
 function inFace([x,y],poly){
   let h=false;
   for(let i=0,j=poly.length-1;i<poly.length;j=i++){
     const [a,b]=poly[i],[u,v]=poly[j];
     if((b>y)!==(v>y)&&x<(u-a)*(y-b)/(v-b)+a)h=!h
   }
   return h
 }
 function distance(p,a,b){
   const s=sub(b,a),l=dot(s,s);
   return G.length(sub(p,add(a,scale(s,l?clamp(dot(sub(p,a),s)/l):0))))
 }
 function seam(c,a,b,color,w=3,dash=[]){
   c.save();c.lineCap='round';line(c,[a,b],ink+'a0',w+1.6);
   c.setLineDash(dash);line(c,[a,b],color,w);c.restore()
 }
 function scissors(c,a,b,r){
   const [x,y]=average(a,b);
   glow(c,x,y,r*2.2,'#fbc76c88');
   disk(c,x,y,r,ink,cream,1.2);
   c.save();c.translate(x,y);c.scale(r/20,r/20);
   const t=Math.atan2(b[1]-a[1],b[0]-a[0]);c.rotate(t+(abs(t)>PI/2?PI:0));
   for(const s of [-1,1]){
     disk(c,-8,s*5,3.6,null,gold,2.3);
     line(c,[[-5,s*3],[2,0],[13,-s*5]],cream,2.25)
   }
   disk(c,1,0,1.45,gold);c.restore()
 }
 function draw(c,m,v,cover=false){
   const w=m.w,h=m.h,short=min(w,h),size=clamp(short/405,.74,1.3);
   const {camera:[yaw,pitch],p,net}=v;
   const placed=G.pose(net,p,v.sequence),sides=G.sides(placed,net);
   const cam=[sin(yaw)*cos(pitch),sin(pitch),cos(yaw)*cos(pitch)];
   const x=[cos(yaw),0,-sin(yaw)],y=cross(x,cam);
   const project=q=>[dot(q,x),dot(q,y)];
   const pieces=G.ids.map(i=>({f:placed[i],p:corners(placed[i])})).filter(({f})=>abs(dot(f.n,cam))>1e-5);
   const points=G.ids.flatMap(i=>corners(placed[i]).map(project));
   const xx=points.map(q=>q[0]),yy=points.map(q=>q[1]);
   const cx=(max(...xx)+min(...xx))/2,cy=(max(...yy)+min(...yy))/2;
   const space=v.ruler?clamp(short*.085,22,32):cover?4:clamp(short*.055,12,31);
   const tabs=net===G.book&&p===1&&v.tabs;
   const pad=tabs?2.4:0;
   const unit=min((w-2*space)/(max(...xx)-min(...xx)+pad),(h-2*space)/(max(...yy)-min(...yy)+pad),
     (w-2*space)/9.5,(h-2*space)/7.3);
   const screen=q=>[m.x+(dot(q,x)-cx)*unit,m.y+(dot(q,y)-cy)*unit];
   const queue=sort(pieces,cam),targets=[],hitEdges=[],cuts=v.cuts||[];
   const thick=clamp(short/137,2.4,4.5);
   const hit5=net.invalid&&p<.001;
   c.save();c.lineJoin=c.lineCap='round';
   if(!cover){
     const a=(max(...xx)-min(...xx))*unit/2,b=(max(...yy)-min(...yy))*unit/2;
     c.save();c.translate(m.x,m.y+b+9);c.scale(a*1.08,clamp(b*.11,8,27));
     glow(c,0,0,1,'#010f1f99');c.restore();
     for(const item of pieces)fill(c,item.p.map(v=>add(screen(v),[2,5])),'#03101a69')
   }
   if(tabs){
     for(const {a,b,i,k} of sides){
       if(!['13','50','62','20','30','40','12','32','42'].includes(String(i)+k))continue;
       const axis=sub(b,a),out=sub(average(a,b),placed[i].o);
       const delta=scale(out,1.1/G.length(out));
       const tab=[a,add(add(a,scale(axis,.075)),delta),add(add(b,scale(axis,-.075)),delta),b].map(screen);
       fill(c,tab,'#dfbd8b');line(c,tab,'#fff2cd',1.6);
       c.save();path(c,tab,true);c.clip();
       const A=average(tab[0],tab[2]),l=unit*6;
       for(let z=-l;z<l;z+=6)line(c,[[A[0]+z,A[1]-l],[A[0]+z+l,A[1]+l]],'#9d714e66',1);
       c.restore()
     }
   }
   for(const {f,p:poly} of queue){
     const i=f.i,face=corners(f).map(screen),clip=poly.map(screen);
     const [a,b,,d]=face,u=sub(b,a),t=sub(d,a);
     const depth=dot(f.n,cam),inside=depth<0;
     targets.push({i,clip});
     c.save();path(c,clip,true);c.clip();
     if(v.xray&&!v.selected.includes(i))c.globalAlpha=.14;
     c.save();c.transform(u[0],u[1],t[0],t[1],a[0],a[1]);
     c.drawImage(ChalkArt.print(f,inside),0,0,1,1);c.restore();
     const selected=v.selected?.includes(i),loose=v.loose?.includes(i);
     const shade=clamp(.17-.17*dot(f.n,[-.55,.62,.55]),.015,.34)*(1-p);
     fill(c,face,'rgba(0,18,43,'+shade+')');
     if(v.selected?.length&&!selected)fill(c,face,'#0319318d');
     if(v.ruler||v.swap)fill(c,face,'#061a32a1');
     if(hit5&&i===6){
       fill(c,face,'#cd3b28af');const [X,Y]=screen(f.o),l=unit*7;
       for(let z=-l*2;z<l*2;z+=13)line(c,[[X+z,Y-l],[X+z+l,Y+l]],'#ffd79a55',4)
     }
     if(loose)fill(c,face,'#eb3b27ac');
     if(!cover){
       for(const s of sides.filter(s=>s.i===i)){
         const h=v.cut?false:s.hinge;
         const A=screen(s.a),B=screen(s.b);
         line(c,[A,B],cream,2.1);
         if(h&&p>0&&!v.ruler)seam(c,A,B,mint,thick,[6,5]);
         if(selected||loose)line(c,[A,B],loose?red:gold,thick*2.4)
       }
       if(!v.ruler&&!v.swap&&abs(depth)>.13&&(!v.xray||selected)&&!(hit5&&inside)){
         const r=clamp(unit*min(f.w,f.h)*.134,8,17*size);
         const wide=unit*min(f.w,f.h)*abs(depth)>r*4.35;
         const center=wide?at(f,-f.w*.34,f.h*.3):f.o;
         const [X,Y]=screen(center);
         if(hit5&&i===6){
           const [sx,sy]=screen(f.o);
           if(depth>.12){
             const z=min(17*size,unit*.39);
             c.fillStyle='#7c211e';c.fillRect(sx-2.75*z,sy-z,5.5*z,2*z);
             text(c,'5、6 重合',sx,sy,z,cream)
           }
         }else{
           disk(c,X,Y,r,selected||loose?gold:'#082838e8',cream,1.5);
           text(c,String(i),X,Y+.5,r*1.27,selected||loose?ink:cream,800)
         }
       }
     }
     c.restore()
   }
   if(v.cut){
     for(const e of G.edges){
       if(max(dot(G.faces[e.i].n,cam),dot(G.faces[e.j].n,cam))<1e-5)continue;
       const [a,b]=e.pts.map(screen);hitEdges.push({a,b,k:e.id});
       const cut=cuts.includes(e.id),danger=v.warn===e.id;
       if(cut)seam(c,a,b,red,thick*1.1,[6,6]);
       else if(cuts.length===7)seam(c,a,b,mint,thick);
       else line(c,[a,b],cream,1.4);
       if(danger)seam(c,a,b,red,thick*2)
     }
     const target=hitEdges.find(e=>e.k===(v.hover||v.suggest));
     if(target&&!v.warn){
       const {a,b}=target;
       seam(c,a,b,gold,thick*1.8);
       for(const [x,y] of [a,b])disk(c,x,y,thick+1,cream,ink,1.4);
       scissors(c,a,b,clamp(short*.063,15,26))
     }
   }else if(v.ruler){
     // Each cut gives two segments. Offset the lengths away from the paper.
     for(const s of sides){
       const a=screen(s.a),b=screen(s.b),l=Math.round(G.length(sub(s.b,s.a)));
       if(s.hinge){seam(c,a,b,'#d6f3ea90',1.2,[3,4]);continue}
       if(v.filter&&l!==v.filter){line(c,[a,b],'#fff7cc70',1.3);continue}
       const col=v.highlight?(s.code===v.highlight?gold:'#b3c8d3'):byLength[l],mid=average(a,b),norm=sub(mid,screen(placed[s.i].o));
       seam(c,a,b,col,s.code===v.highlight?thick*1.9:thick);
       for(const j of [a,b])disk(c,...j,thick*.9,cream,ink,1);
       const fs=clamp(short*.042,12,17);
       const pt=add(mid,scale(norm,(fs*.82)/G.length(norm)));
       text(c,String(l),...pt,fs,col,800)
     }
   }else if(v.common&&p<.001){
     const e=G.edge(v.common),[a,b]=e.pts.map(screen);
     if(max(dot(cam,G.faces[e.i].n),dot(cam,G.faces[e.j].n))>1e-5)seam(c,a,b,gold,thick*1.9)
   }
   if(v.swap){
     v.swap.forEach((e,i)=>{
       const [a,b]=e.pts.map(screen),col=i?gold:mint;
       seam(c,a,b,col,thick*1.7,i?[]:[7,5]);
       const mid=average(a,b),r=clamp(short*.039,11,18);
       disk(c,...mid,r,ink,col,2);text(c,String(e.len),...mid,r*1.17,col,800)
     })
   }
   if(v.highlight&&!v.ruler&&p>.05){
     for(const s of sides.filter(s=>!s.hinge&&s.code===v.highlight)){
       if(dot(cam,placed[s.i].n)>0)seam(c,screen(s.a),screen(s.b),gold,thick*1.6)
     }
   }
   if(net.invalid&&p>.999){
     const a=screen(corners(placed[5])[1]),b=screen(corners(placed[5])[2]);
     seam(c,a,b,red,thick*1.35,[6,5])
   }
   if(hit5&&pitch<-.05){
     const base=corners(G.faces[6]).map(screen);
     fill(c,base,'#fa70431a');base.forEach((a,i)=>seam(c,a,base[(i+1)%4],red,thick,[8,6]));
     const [X,Y]=screen(G.faces[6].o);
     if(pitch<-.28){
       c.fillStyle='#502923e8';c.fillRect(X-39*size,Y-14*size,78*size,28*size);
       text(c,'缺少底面',X,Y,15*size,cream)
     }
   }
   c.restore();
   function hit(q){
     if(v.cut){
       return hitEdges.map(e=>({k:e.k,d:distance(q,e.a,e.b)})).sort((a,b)=>a.d-b.d).find(e=>e.d<18)?.k
     }
     return targets.slice().reverse().find(t=>inFace(q,t.clip))?.i
   }
   return {hit,screen,hitEdges}
 }
 function create(stage){
   const scene=document.getElementById('scene'),sky=document.getElementById('sky');
   let W,H,rect,view;
   function resize(){
     W=stage.clientWidth;H=stage.clientHeight;
     const wide=getComputedStyle(document.getElementById('intro')).position==='absolute';
     const x=wide?W*.64:W*.5,h=max(65,document.getElementById('tools').offsetTop-5);
     rect={x,y:h/2,w:wide?W*.65:W*.98,h};
     ChalkArt.blackboard(sky,sky.clientWidth,sky.clientHeight,{x:x+stage.offsetLeft,y:h/2+stage.offsetTop,
       size:min(rect.w,h*1.52),floor:stage.offsetTop+h+4,wide})
   }
   return {resize,render(v){if(!rect)resize();view=draw(Gallery.ctx(scene,W,H),rect,v)},hit(q){return view?.hit(q)},sees(k){return view?.hitEdges.some(e=>e.k===k)}}
 }
 return {home,flat,focus,draw,create}
})();
