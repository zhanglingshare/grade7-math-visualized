// Orthographic renderer. Printed artwork is mapped to actual faces, not screen coordinates.
window.CaseStudio=(()=>{
  'use strict';
  const {ctx,line,linear,oval,paint,rect,disk,glow,grad,gleam,point}=Gallery;
  const {F,V,E,names,view,strips,distance,contains}=CaseGeometry;
  const {PI,sin,cos,max,min,abs,hypot,round}=Math, TAU=2*PI;
  const colors=['#ffcf63','#4fdbff','#7af0c1','#d294ff','#ff9b88','#cecfff'];
  function surface(w,h){
    const canvas=document.createElement('canvas');canvas.width=w;canvas.height=h;
    return canvas.getContext('2d')
  }
  function random(i){return ()=>((i=(i*1664525+1013904223)>>>0)/4294967296)}
  function ring(c,x,y,r,a,b,color,width){
    c.beginPath();c.arc(x,y,r,a,b);c.lineWidth=width;c.strokeStyle=color;c.stroke()
  }
  function printCover(){
    const w=1240,h=800,c=surface(w,h),rand=random(41);
    rect(c,0,0,w,h,linear(c,0,0,w,h,'#116486','#0e344f','#0b2447'));
    for(let j=0;j<7;j++){
      const t=j*38;
      line(c,[[0,190+t],[405,190+t],[1070+t*.7,-120]],'#6bf7dc28',2);
    }
    for(let i=0;i<22;i++)for(let j=0;j<15;j++){
      disk(c,75+19*i,442+j*19,4*(1-i/22),'#beffeb4c')
    }
    c.save();c.translate(675,340);c.rotate(-.52);
    for(const [x,col,width] of [[-284,'#125678',88],[-153,'#16929b',125],[-69,'#52d9b8',22],
      [42,'#a3ecd2',148],[155,'#d6e9c8',43],[235,'#49beac',96],[315,'#35a0a3',20]]){
      rect(c,x-width/2,-1100,width,2200,col)
    }
    c.restore();
    for(let j=0;j<4;j++)ring(c,640,344,298+j*22,-.5,3.1,'#eaffdf64',j?2:5);
    // Laminated blade, red rubber and a flared striped handle.
    c.save();c.translate(585,304);c.rotate(-.86);
    c.shadowColor='#011423a8';c.shadowBlur=33;c.shadowOffsetX=23;c.shadowOffsetY=27;
    oval(c,0,18,223,237,'#162636');c.shadowColor='transparent';
    oval(c,0,12,223,238,'#ffbe79');oval(c,0,6,223,238,'#fff2bc');
    oval(c,0,0,223,238,linear(c,-208,-148,167,169,'#ff8661','#fa5442','#c52939','#9b1f32'),'#ff9374',6);
    c.save();c.beginPath();c.ellipse(0,0,216,231,0,0,TAU);c.clip();
    for(let x=-221;x<=221;x+=10)for(let y=-235;y<=235;y+=10)disk(c,x,y,2.4,'#64263543','#ffbc9b33',1);
    c.restore();
    c.fillStyle='#fdd9b7';c.beginPath();c.ellipse(0,-7,194,208,0,3.53,4.72);c.strokeStyle='#ffb48f';c.lineWidth=6;c.stroke();
    const grip=[[-74,180],[-44,221],[-39,296],[-59,522],[59,522],[39,296],[44,221],[74,180]];
    line(c,[[-62,208],[-47,289],[-62,528],[55,528],[60,515]],'#553326',10);
    paint(c,grip,linear(c,-62,0,64,0,'#aa693e','#ffe495','#ffca71','#ffefaa','#b86439'));
    paint(c,[[-37,180],[-21,223],[-25,522],[25,522],[21,223],[37,180]],'#113958');
    rect(c,-5,183,10,336,'#fbc770');rect(c,-58,496,116,12,'#f59950');
    c.restore();
    for(let i=0;i<4;i++)line(c,[[795+i*23,500+i*30],[1310,333+i*30]],'#ffe9a9b8',i===0?8:3);
    c.save();c.shadowColor='#000b22aa';c.shadowBlur=23;c.shadowOffsetY=18;
    disk(c,922,243,88,grad(c.createRadialGradient(890,208,5,928,237,96),['#ffffff','#fff6cf','#ffd881','#d99043']));
    c.restore();ring(c,922,243,72,3.76,4.84,'#fffffb',6);
    for(let i=0;i<12000;i++)rect(c,rand()*w,rand()*h,2,1,'#ffffff15');
    for(const t of [13,25]){c.strokeStyle=t===13?'#8ffff6':'#97e9ff55';c.lineWidth=t===13?3:2;c.strokeRect(t,t,w-2*t,h-2*t)}
    for(let i=0;i<3;i++)paint(c,[[65+i*36,69],[94+i*36,69],[76+i*36,109],[47+i*36,109]],i===0?'#ff875b':'#e9ffec');
    return c.canvas;
  }
  function printSide(i){
    const w=i<4?984:636,h=i===1?636:300,c=surface(w,h);
    const edge=i===1?'#103e5e':'#123852';
    rect(c,0,0,w,h,linear(c,0,0,0,h,'#246983',edge,'#0c2740'));
    for(let x=-210;x<w+190;x+=26)line(c,[[x,0],[x-175,h]],'#a9fbe41b',3);
    rect(c,0,18,w,4,'#7dfbd983');rect(c,0,h-25,w,5,'#74d8dd88');
    for(let j=0;j<3;j++){
      const x=w*.085+j*37,y=h*.5;
      paint(c,[[x-17,y-38],[x+4,y-38],[x+29,y],[x+4,y+38],[x-17,y+38],[x+8,y]],['#ff7956','#ffc66e','#fff2bf'][j]);
    }
    c.translate(w*.72,0);
    for(let j=0;j<3;j++){
      const x=58*j;
      paint(c,[[x,0],[x+45,0],[x-155,h],[x-200,h]],['#3e9da3','#66dec0','#c6f0d4'][j])
    }
    if(i===1){
      const x=-150;
      for(let j=0;j<3;j++)ring(c,x,300,106+22*j,0,TAU,'#85e5e5a9',3);
      disk(c,x,300,82,'#e0ead6');ring(c,x,300,57,-1.2,0,'#4dafaa',6)
    }
    return c.canvas
  }
  // Table markings and net are part of the setting; only the solid takes input.
  function court(canvas,stage,cx,cy,size){
    const w=canvas.clientWidth,h=canvas.clientHeight,c=ctx(canvas,w,h),rand=random(63);
    const x=cx+stage.offsetLeft,y=cy+stage.offsetTop;
    const wide=stage.clientWidth>=w*.94&&w>980&&w/h>1.2;
    rect(c,0,0,w,h,linear(c,0,0,0,h,'#031325','#0a3047','#124e61','#041427'));
    glow(c,x,y,size*.90,'#0c99a75e');
    const horizon=y+size*.04,net=horizon-size*.088,px=max(4,size*.011);
    for(let j=0;j<2;j++){
      const u=x+(j===0?-.61:.59)*size;
      glow(c,u,horizon-size*.41,size*.36,'#acf7f32a');
      paint(c,[[u-size*.035,net-size*.43],[u+size*.035,net-size*.43],[x+(j?1:-1)*size*.76,horizon],[x+(j?.12:-.12)*size,horizon]],'#bcfff707');
    }
    for(let i=0;i<150;i++){
      const u=rand()*w,v=horizon-size*(.13+.41*rand());
      if(rand()>.7)glow(c,u,v,rand()*8+3,'#a7fbf22d');
      disk(c,u,v,.5+rand()*1.25,rand()>.55?'#fffad45a':'#8eebff52');
    }
    const edge=size*.86,near=horizon+max(size*.61,h);
    const table=[[x-edge,horizon],[x+edge,horizon],[x+edge*1.94,near],[x-edge*1.94,near]];
    paint(c,table,linear(c,0,horizon,0,near,'#125978','#0e516b','#092c47','#041526'));
    line(c,[...table,table[0]],'#bcf9e077',4);
    line(c,[[x,horizon],[x,near]],'#aef4fb49',2);
    c.save();c.beginPath();c.rect(x-edge,net,edge*2,horizon-net);c.clip();
    rect(c,x-edge,net,2*edge,horizon-net,'#072035c2');
    for(let u=x-edge;u<=x+edge;u+=px)rect(c,u,net,.7,horizon-net,'#8ce4fa5e');
    for(let v=horizon;v>net;v-=px)rect(c,x-edge,v,edge*2,.8,'#a6f7e966');
    c.restore();
    rect(c,x-edge,net,edge*2,3,'#ceebc197');
    for(let a of [-1,1])rect(c,x+a*edge-4,net-5,8,horizon-net+11,'#80b9c6');
    for(let i=0;i<10;i++)line(c,[[x-edge*1.2,horizon+size*(.17+i*.004)],[x+edge*1.2,horizon+size*(.17+i*.004)]],'#b6eee404',.6);
    if(wide)rect(c,0,0,w*.54,h,linear(c,0,0,w*.54,0,'#031526ec','#04162dc4','#03132300'));
  }
  function midpoint(q){return point(q[0],q[2],.5)}
  function label(c,pt,text,bg,fg,size=14){
    c.save();c.font='bold '+size+'px system-ui,sans-serif';c.textAlign='center';c.textBaseline='middle';
    const w=c.measureText(text).width+size*1.15,h=size*1.8;
    c.beginPath();c.roundRect(pt[0]-w/2,pt[1]-h/2,w,h,h/2);c.fillStyle=bg;c.fill();
    c.strokeStyle=fg+'8a';c.lineWidth=1;c.stroke();c.fillStyle=fg;c.fillText(text,pt[0],pt[1]-.4);c.restore()
  }
  const baseInk='#b5edff',honey='#ffd274',mint='#7bf9dc',dup='#ff9460';
  function make(stage){
    const canvas=document.getElementById('scene'),sky=document.getElementById('sky');
    const prints=F.map((_,i)=>i?printSide(i):printCover());
    let W,H,cx,cy,size,scale,hits=[];
    function resize(){
      W=stage.clientWidth;H=stage.clientHeight;
      const wide=getComputedStyle(document.getElementById('intro')).position==='absolute';
      const h=max(H-54,60),w=W*(wide?.65:1);
      cx=W-w*.52; if(!wide)cx=W/2;
      cy=h*.49;
      size=min(w*.94,h*1.48,900);scale=size/4.24;
      court(sky,stage,cx,cy,size)
    }
    function render(state){
      if(!W||!H)return;
      const c=ctx(canvas,W,H), {yaw,pitch,mode,picked=[],hot=-1,chosen=[],flash=-1,group=-1}=state;
      const m=view(yaw,pitch);
      const fcs=m.faces.flatMap((v,i)=>v?[i]:[]);
      const dy=max(1, ...m.p.map(v=>abs(v[1])));
      const s=min(scale,(H-58)/2/(dy+.20));
      const project=p=>[cx+s*p[0],cy+s*p[1]];
      const pts=m.p.map(project),quads=F.map(f=>f.map(i=>pts[i]));
      const ratio=min(1.45,max(.65,s/104)),r=max(6,ratio*8.2),font=min(17,max(12,s*.12));
      const ghost=!!state.ghost,faceMode=mode==='face'||mode==='pair'||mode==='free';
      const edgeMode=mode==='edge'||mode==='seam',pinMode=mode==='pin'||mode==='meet';
      const proof=mode==='proof'||mode==='free',stats=strips(chosen);
      const glowLine=(p,q,ink,w,blur=12)=>{
        c.save();c.shadowColor=ink;c.shadowBlur=blur;line(c,[p,q],ink,w);c.restore()
      };
      hits=[];c.lineCap='round';c.lineJoin='round';
      const floorY=min(H-47,cy+dy*s+s*.22);
      c.save();c.translate(cx,floorY);c.scale(1,.125);
      glow(c,0,0,s*1.91,'#000b1bec');c.restore();
      if(!state.thumb)for(let v of [1,.91]){
        c.save();if(v===1)c.setLineDash([3,7]);oval(c,cx,floorY,s*1.93*v,s*.145*v,null,v===1?'#afe6e74a':'#7cebe94d',1.1);c.restore();
      }
      function face(i){
        const q=quads[i],normal=m.normal[i];
        const active=chosen.indexOf(i),tint=active>=0?colors[active]:null;
        const on=picked.includes(i)&&mode==='face';
        c.save();
        paint(c,q,'#103452');
        if(abs(normal[2])>.005){
          c.save();const [a,b,,d]=q,img=prints[i];
          c.transform((b[0]-a[0])/img.width,(b[1]-a[1])/img.width,(d[0]-a[0])/img.height,(d[1]-a[1])/img.height,a[0],a[1]);
          c.drawImage(img,0,0);c.restore()
        }
        const dark=mode==='face'||mode==='pair'?0:mode==='edge'||mode==='pin'?.58:.68;
        paint(c,q,'rgba(4,22,44,'+min(.92,dark+.25*max(0,normal[1])+.13*(1-normal[2]))+')');
        if(tint||on){
          const rgb=tint||mint;
          paint(c,q,rgb+(mode==='pair'?'66':'95'));
          line(c,[...q,q[0]],rgb,2.6*ratio);
        }
        if(faceMode&&i===hot){paint(c,q,'#fff8b649');line(c,[...q,q[0]],'#fff6c3',3)}
        c.restore()
      }
      c.save();if(ghost)c.globalAlpha=.55;
      fcs.forEach(face);c.restore();
      function hiddenLine(e,ink,w){
        c.save();c.setLineDash([5*ratio,5*ratio]);line(c,[pts[e.v],pts[e.w]],ink,w);c.restore()
      }
      const focus=state.vertex??7;
      const all=mode==='groups'||mode==='pindone';
      const seam=stats.parts.findIndex(a=>a.length===2);
      const gap=mode==='free'&&chosen.length===4?stats.parts.findIndex(a=>!a.length):-1;
      const list=E.map((e,i)=>({...e,i})).sort((a,b)=>Number(m.edges[a.i])-Number(m.edges[b.i]));
      for(const {v,w,i,group:g} of list){
        const a=pts[v],b=pts[w],visible=m.edges[i];
        let ink=null,width=4;
        const id=picked.indexOf(i);
        if(edgeMode&&id>=0)ink=mint;
        if(mode==='seamOK'&&i===seam){ink='#fff5bb';width=6}
        if(mode==='groups'&&(group<0||group===g))ink=[honey,'#6fe5fc','#8af2b9'][g];
        if(mode==='meet'&&(focus===v||focus===w))ink=state.solved?[honey,'#72e7fc','#82f7c2'][Math.log2(v^w)]:mint;
        if(proof&&stats.parts[i].length){
          ink=stats.parts[i].length===2?dup:colors[chosen.indexOf(stats.parts[i][0])];width=stats.parts[i].length===2?6:4
        }
        if(i===gap){ink='#ffffff';width=4}
        if(edgeMode&&hot===i)ink='#ffffce';
        if(flash===i&&mode==='seam')ink='#ff8c7b';
        if(!visible){
          if(ghost||all||proof||ink)hiddenLine({v,w},ink||'#b2dfec9e',ink?max(2,width*ratio*.73):1.45);
        }else{
          line(c,[a,b],'#022139',3.9*ratio);
          line(c,[a,b],ink?baseInk:edgeMode?'#c6effc':'#c0f8f2bf',max(1.15,ratio*(edgeMode?2.2:1.45)));
          if(ink)glowLine(a,b,ink,ratio*width,9);
        }
        if(visible&&edgeMode)hits.push({i,a,b,pos:point(a,b,.5),kind:'edge'})
      }
      if(faceMode||mode==='ask'||mode==='proof'){
        for(const i of fcs){
          const q=quads[i],o=midpoint(q),id=picked.indexOf(i);
          if(faceMode)hits.push({i,q,pos:o,kind:'face'});
          if(m.normal[i][2]<.17)continue;
          if(mode==='face'&&id>=0)label(c,o,(id+1)+' · '+names[i]+'面','#082d38',mint,font);
          if(mode==='pair'||chosen.includes(i)){
            const j=chosen.indexOf(i);
            label(c,o,names[i]+'面','#081e31',j===-1?'#b2e9ff':colors[j],font)
          }
        }
      }
      if(mode==='seam'||mode==='seamOK'){
        for(const [j,i] of chosen.entries())if(m.normal[i][2]>.20)label(c,midpoint(quads[i]),names[i]+'面','#062135',colors[j],font)
      }
      for(const {v,w,i,group:g} of list){
        const o=point(pts[v],pts[w],.5),id=picked.indexOf(i);
        if(mode==='edge'&&id>=0&&m.edges[i])label(c,o,String(id+1),'#022a30',mint,font-1);
        if(mode==='seamOK'&&i===seam&&m.edges[i])label(c,o,'公共棱','#3c3017','#fff0a4',font);
        if(mode==='groups'&&group===g&&m.edges[i])label(c,o,String(E.slice(0,i+1).filter(e=>e.group===g).length),'#0a2536',honey,font);
        if(proof&&stats.parts[i].length===2&&m.edges[i])label(c,o,'共用','#4e271f','#ffc188',font-1);
      }
      if(gap>=0){
        const e=E[gap],p=point(pts[e.v],pts[e.w],.5);
        const x=min(W-27,max(27,p[0])),y=min(H-64,max(13,p[1]));
        label(c,[x,y],'未封','#f7faff','#0a2137',font);
      }
      if(pinMode||mode==='pindone'){
        const order=V.map((_,i)=>i).sort((a,b)=>m.p[a][2]-m.p[b][2]);
        for(const i of order){
          const [x,y]=pts[i],id=picked.indexOf(i),show=m.pins[i],focusPin=mode==='meet'&&i===focus;
          if(!show&&!ghost&&!focusPin)continue;
          if(show&&pinMode)hits.push({i,pos:pts[i],kind:'pin'});
          const active=focusPin||mode==='pindone'||id>=0;
          if(active||i===hot)glow(c,x,y,r*3.6,'#ffda6ec4');
          disk(c,x,y,r*(focusPin?1.34:1),active?honey:'#0c2d42',i===hot?'#fff':show?'#fef8ce':'#b0eaff99',1.8);
          if(id>=0||mode==='pindone'){
            c.fillStyle='#112545';c.font='bold '+max(10,r*1.3)+'px system-ui';c.textAlign='center';c.textBaseline='middle';c.fillText(String(id>=0?id+1:i+1),x,y)
          }else if(focusPin)disk(c,x,y,r*.54,'#fffee3');
          else disk(c,x,y,r*.33,'#99e8e8')
        }
      }
      if(!state.thumb&&mode==='face'&&picked.length===0&&fcs.length){
        const q=quads[fcs[0]],o=point(q[0],q[2],.17);if(m.normal[fcs[0]][2]>.25)gleam(c,o[0],o[1],12*ratio,'#fffbde')
      }
    }
    function hit(x,y){
      let nearest=-1,dist=matchMedia('(pointer:coarse)').matches?27:21;
      for(const t of hits){
        if(t.kind==='face'){
          if(contains(t.q,x,y))return t.i;
          continue
        }
        const d=t.kind==='edge'?distance(t.a,t.b,x,y):hypot(x-t.pos[0],y-t.pos[1]);
        if(d<dist){nearest=t.i;dist=d}
      }
      return nearest
    }
    return {resize,render,hit,visible:()=>hits.map(h=>h.i)}
  }
  return {make,colors}
})();
