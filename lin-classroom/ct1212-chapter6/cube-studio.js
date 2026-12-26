/* Orthographic scene. A cube keeps the same coordinates through every turn.
   Only the camera turns, except when a specific piece is lifted or added. */
window.CubeStudio=(()=>{
  'use strict';
  const {cos,sin,abs,min,max,hypot,PI}=Math;
  const {ctx,paint,line,linear,glow,oval,gleam,lerp}=Gallery;
  const {id}=CubeMath;
  const clamp=(x,lo=0,hi=1)=>max(lo,min(x,hi));
  const home=[-.50,.59], targets=[[0,0],[-PI/2,0],[0,PI/2]];
  const colors={
    sea:['#c6fffd','#57dcd1','#1c9dba','#0c5693','#052c5b','#e2fffb'],
    sun:['#fff2a9','#ffc14a','#f5a43b','#c65c1d','#793527','#fffad4'],
    red:['#ffdaca','#ff9279','#f36355','#b33944','#58183d','#fff7d9'],
    mist:['#d6efff','#a2cfff','#679ef1','#3459ac','#1c3467','#edfdff']
  };
  const font='system-ui,"PingFang SC","Microsoft YaHei",sans-serif';
  function label(c,x,y,txt,ink,size,outline){
    c.save();
    c.font='bold '+size+'px '+font;c.textBaseline='middle';c.textAlign='center';
    if(outline){c.strokeStyle='#061b32';c.lineJoin='round';c.lineWidth=4;c.strokeText(txt,x,y)}
    c.fillStyle=ink;c.fillText(txt,x,y);c.restore()
  }
  function mean(poly){return [0,1].map(i=>poly.reduce((n,b)=>n+b[i],0)/poly.length)}
  function inset(p,t){
    const m=mean(p);return p.map(([x,y])=>[lerp(x,m[0],t),lerp(y,m[1],t)])
  }
  function face(c,poly,kind,lit,unit,material,flat){
    const co=colors[material],mid=mean(poly);
    const a=kind==='top'?co[0]:kind==='side'?co[2]:co[1];
    const b=kind==='top'?co[1]:kind==='side'?co[4]:co[3];
    const edge=clamp(unit*.018,.7,2.4);
    c.lineJoin='round';
    paint(c,poly,co[4]);
    c.strokeStyle='#06192b';c.lineWidth=edge;c.stroke();
    const core=inset(poly,.045);
    const fill=linear(c,mid[0]-unit*.32,mid[1]-unit*.58,mid[0]+unit*.27,mid[1]+unit*.55,
        a,kind==='top'?co[0]:kind==='front'?co[2]:co[3],b);
    paint(c,core,fill);
    c.save();
    c.clip();
    c.globalAlpha*=clamp((1-lit)*.38*(1-flat*.8));c.fillStyle='#041533';c.fill();c.restore();
    const frame=inset(poly,.017);
    for(let i=0;i<4;i++){
      const a=frame[i],b=frame[(i+1)%4];
      const shine=(a[1]+b[1])/2<mid[1]-.08*unit || ((a[0]+b[0])/2<mid[0] && (a[1]+b[1])/2<mid[1]+.1*unit);
      line(c,[a,b],shine?co[5]+'eb':co[1]+'a3',edge*.86);
    }
    if(lit<.13||unit<26)return;
    const inside=inset(poly,.11);
    line(c,inside.concat([inside[0]]),co[5]+'42',edge*.48);
    const [p,q,r,t]=inside;
    const mix=(a,b,u)=>[lerp(a[0],b[0],u),lerp(a[1],b[1],u)];
    const sheen=linear(c,p[0],p[1],r[0],r[1],co[5]+'3b',co[5]+'02');
    paint(c,[p,mix(p,q,.83),mix(p,t,.86)],sheen);
  }
  function geometry(s,m){
    const [yaw,tilt]=s.camera,A=cos(yaw),B=sin(yaw),C=cos(tilt),D=sin(tilt);
    const X=1+max(...s.base.map(q=>q[0])),Z=1+max(...s.base.map(q=>q[1]));
    const Y=1+max(...s.base.map(q=>q[2]));
    const basis=(x,z,y)=>[A*x-B*z,(B*x+A*z)*D-C*y,(B*x+A*z)*C+D*y];
    const ux=X*abs(A)+Z*abs(B),uz=X*abs(B)+Z*abs(A);
    const uy=Y*C+uz*D;
    const flat=s.flat;
    const gap=1-flat;
    const u=min(m.w/(ux+.80*gap),(m.h-flat*max(0,35-(m.y-m.h*.5)))/(uy+.54*gap),m.ceiling);
    const cy=m.y+u*.03*gap+flat*.5*max(0,35-(m.y-m.h*.5));
    const P=(x,z,y)=>{
      const [dx,dy,depth]=basis(x-X/2,z-Z/2,y-Y/2);
      return [m.x+dx*u,cy+dy*u,depth]
    };
    return {X,Y,Z,P,u,ux,uy,cy,v:[B*C,A*C,D]};
  }
  function plinth(c,g,s,hits){
    const {X,Z,P,u}=g;
    const base=(x,z,h=-.03)=>P(x,z,h).slice(0,2);
    const path=(h,r)=>[base(-r,-r,h),base(X+r,-r,h),base(X+r,Z+r,h),base(-r,Z+r,h)];
    const [x,y]=base(X/2,Z/2);
    c.save();c.globalAlpha=(1-s.flat)*clamp(s.camera[1]*7);
    for(const [i,t] of [[-.18,'#081522'],[-.14,'#73ccda'],[-.115,'#182d46'],[-.06,'#91e6e7'],[-.03,'#1c3953']]){
      paint(c,path(i,.13),t)
    }
    paint(c,path(-.026,.116),linear(c,x,y-u,x,y+u,'#28536e','#112a42','#214962'));
    const grid='#9ae3ef73';
    for(let i=0;i<=X;i++)line(c,[base(i,0),base(i,Z)],grid,1);
    for(let i=0;i<=Z;i++)line(c,[base(0,i),base(X,i)],grid,1);
    for(const q of s.cells){
      if(q[2])continue;
      const [x,z]=q;
      paint(c,[base(x,z),base(x+1,z),base(x+1.1,z+1.1),base(x-.08,z+1.1)],'#00102087')
    }
    if(s.floor && g.v[2]>.10 && s.flat<.8){
      for(const q of CubeMath.fill){
        if(s.cells.some(p=>id(p)===id(q)))continue;
        const [x,z]=q;
        hits.push({q,corners:[[base(x,z),base(x+1,z),base(x+1,z+1),base(x,z+1)]]});
        const a=base(x+.5,z+.5);
        glow(c,...a,u*.4,'#ffc76d7f');
        label(c,...a,'+','#ffde9b',clamp(u*.30,12,27),true);
      }
    }
    c.restore()
  }
  function markers(c,g,s,m){
    const {X,Z,P,u}=g;
    c.save();c.globalAlpha=(1-s.flat)*clamp((s.camera[1]-.06)*5);
    const axis=[[X/2,Z+.17,0,1,'前'],[-.17,Z/2,-1,0,'左']];
    axis.forEach(([x,z,dx,dz,word],i)=>{
      const [a,b,k]=P(x,z,0),[t,l]=P(x+dx,z+dz,0);
      if(k<-.01)return;
      const len=hypot(a-t,b-l);
      if(len<1)return;
      const X=(t-a)/len,Y=(l-b)/len;
      const r=clamp(u*.22,10,19);
      const tx=clamp(a+X*(r+10),m.left+14,m.right-14),ty=clamp(b+Y*(r+10),m.top+13,m.bottom+9);
      const ink=s.dir===i?'#ffe09b':'#b9f6ff';
      line(c,[[a,b],[tx,ty]],ink,1.6);
      paint(c,[[a,b],[a+X*7-Y*4,b+Y*7+X*4],[a+X*7+Y*4,b+Y*7-X*4]],ink);
      label(c,tx,ty,word,ink,clamp(u*.21,13,20),true)
    });
    c.restore()
  }
  function draw(c,m,s,thumb=false){
    const g=geometry(s,m),{X,Z,P,u,uy,cy,v}=g;
    const focus=new Set(s.gold.map(id)),hits=[];
    if(!thumb){
      oval(c,m.x,m.deck,m.w*.34,min(24,m.h*.055),'#010f23b2');
      glow(c,m.x,m.y,m.w*.50,'#3ee2ee43');
      plinth(c,g,s,hits)
    }
    const pieces=s.cells.map(q=>{
      const [x,z,y]=q,code=id(q);
      const amt=s.motion?.[code]??1,hh=y+1.50*(1-amt);
      const org=P(x+.5,z+.5,hh+.5);
      const ink=code===s.error?'red':focus.has(code)?'sun':s.extra?.includes(code)?'mist':'sea';
      return {q,code,org,ink,amt,hh}
    });
    // Axis-aligned cubes. Along each line of sight, nearest differing
    // coordinate determines order. The sort remains valid at exact alignment.
    pieces.sort((a,b)=>a.org[2]-b.org[2]);
    for(const {q,code,org,ink,amt,hh} of pieces){
      if(amt<=0)continue;
      const [x,z]=q,corners=[];
      const point=(a,b,t)=>P(x+.5+a*.496,z+.5+b*.496,hh+.5+t*.496).slice(0,2);
      const S=Math.sign(v[0]),T=Math.sign(v[1]);
      const faces=[
        [abs(v[0]),'side',[point(S,-1,1),point(S,1,1),point(S,1,-1),point(S,-1,-1)]],
        [abs(v[1]),'front',[point(-1,T,1),point(1,T,1),point(1,T,-1),point(-1,T,-1)]],
        [v[2],'top',[point(-1,-1,1),point(1,-1,1),point(1,1,1),point(-1,1,1)]]
      ].filter(row=>row[0]>.0001).sort((a,b)=>a[0]-b[0]);
      c.save();c.globalAlpha=amt;
      for(const [lit,kind,poly] of faces){
        face(c,poly,kind,lit,u,ink,s.flat);corners.push(poly);
      }
      if(ink==='sun'&&s.flat<.6&&amt===1){
        const [x,y]=point(S||1,T||1,1);
        gleam(c,x,y,min(8,u*.11),'#fff1bc')
      }
      c.restore();
      hits.push({q,corners})
    }
    if(thumb)return;
    markers(c,g,s,m);
    if(s.flat>.92 && s.note){
      const gold=pieces.find(p=>p.ink==='sun');
      const alpha=clamp((s.flat-.92)/.08);
      const y=max(14,cy-uy*u/2-28);
      const x=gold?clamp(gold.org[0],m.left+61,m.right-61):m.x;
      c.save();c.globalAlpha=alpha;
      if(gold){
        const [gx,gy]=gold.org;
        const above=pieces.some(p=>abs(p.org[0]-gx)<.55*u&&p.org[1]<gy-.6*u);
        if(above){
          const tx=clamp(gx+(gx<m.x?-1:1)*u*.57,m.left-7,m.right+7);
          const ty=gy-u*.32;
          line(c,[[x,y+10],[tx,y+13],[tx,ty],[gx+(tx-gx)*.85,ty]],'#ffdf99',1.4)
        }else line(c,[[x,y+10],[gold.org[0],gold.org[1]-u*.50]],'#ffe1a1',1.35)
      }
      label(c,x,y,s.note,'#ffe29e',m.w<440?15:18,true);
      c.restore()
    }
    return hits
  }
  function create(stage){
    const scene=document.getElementById('scene'),sky=document.getElementById('sky');
    const shell=document.getElementById('lesson'),ev=document.getElementById('evidence');
    let m,hits;
    const b=document.getElementById('tools');
    function resize(){
      const W=stage.clientWidth,H=stage.clientHeight;
      const wide=getComputedStyle(document.getElementById('intro')).position==='absolute';
      const M=wide?W*.325:0;
      const front=wide||ev.hidden?0:ev.offsetHeight+8;
      const usable=max(80,H-b.offsetHeight-front-8);
      const w=min((W-M)*.91,usable*2.26);
      const h=min(usable*.78,w*1.14);
      const x=M+(W-M)*.48+(wide?0:W*.02),y=front+usable*.48;
      const deck=y+h*.54;
      m={W,H,w,h,x,y,deck,wide,ceiling:min(w/2.85,h/1.78),
        left:x-w/2,right:x+w/2,top:y-h/2,bottom:y+h/2};
      const span=min(w*1.07,h*1.66);
      Gallery.gallery(sky,shell.clientWidth,shell.clientHeight,{
        cx:stage.offsetLeft+x,cy:stage.offsetTop+y,wide,span,deck:stage.offsetTop+deck});
    }
    function render(s){
      if(!m)resize();
      hits=draw(ctx(scene,m.W,m.H),m,s)
    }
    function hit(x,y){
      function inside(p){
        let ok=false;
        for(let i=0,j=p.length-1;i<p.length;j=i++){
          const [a,b]=p[i],[u,v]=p[j];
          if((b>y)!==(v>y)&&x<(u-a)*(y-b)/(v-b)+a)ok=!ok
        }
        return ok
      }
      return hits.slice().reverse().find(t=>t.corners.some(inside))?.q
    }
    return {render,resize,hit}
  }
  return {create,draw,home,targets,clamp}
})();
