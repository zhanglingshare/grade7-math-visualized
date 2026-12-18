/* Evening at the observatory. The static sky, planetary arch and buildings
   are painted only on resize. The moving solids are lit in camera space. */
(() => {
'use strict';
const {PI,sin,cos,abs,pow,min,max,sqrt,atan2,floor,hypot}=Math;
const {ctx,paint,path,line,disk,oval,grad,linear,glow,gleam,rect,lerp}=window.Gallery;
const {clamp,TAU,ease,bounds,project,add,mul,sub,center}=window.SurfaceGeometry;
function rng(a){return ()=>((a=Math.imul(a,1664525)+1013904223>>>0)/4294967296)}
function closed(c,p){path(c,p);c.closePath()}
function stroke(c,p,col,width=1){closed(c,p);c.lineWidth=width;c.strokeStyle=col;c.stroke()}
function stops(c,x,y,u,v,list){const g=c.createLinearGradient(x,y,u,v);for(const [k,color] of list)g.addColorStop(k,color);return g}
function arc(c,x,y,r,a,b,col,w){
  c.beginPath();c.arc(x,y,r,a,b);c.lineWidth=w;c.strokeStyle=col;c.stroke()
}
function observatory(cv,w,h,left,top,m){
  const c=ctx(cv,w,h),rand=rng(753);
  const x=left+m.x,y=top+m.y,R=m.size*.713,ground=top+.71*m.h;
  const base=x-R*.85,sk=ground-.072*R;
  const sky=stops(c,0,0,0,ground,[[0,'#031224'],[.31,'#09213f'],[.59,'#173f62'],[.84,'#546281'],[.94,'#b07c80'],[1,'#ffbc81']]);
  rect(c,0,0,w,h,sky);
  glow(c,base,sk,R*1.27,'#ff966652');
  glow(c,x+.68*R,y,R*1.43,'#27aecc37');
  // Star fields and the faint bands of the upper atmosphere.
  for(let i=0;i<w*h/1550;i++){
    const a=rand()*w,b=rand()*ground*.88,r=rand()**4;
    disk(c,a,b,r+.23,'rgba(188,231,255,'+(.22+.56*rand())+')');
    if(r>.91)glow(c,a,b,5,'#a8dcff44');
    if(r>.986)gleam(c,a,b,4+rand()*3,'#fff0bc')
  }
  for(let i=0;i<6;i++){
    const ax=rand()*w,ay=rand()*.45*ground,r=(.06+.25*rand())*R;
    line(c,[[ax+r,ay-.44*r],[ax,ay]],linear(c,ax+r,ay-.44*r,ax,ay,'#9cefff00','#bdedff47'),.65)
  }
  const moonX=x+.748*R,moonY=y-.611*R,moonR=R*.069;
  if(moonX<w-moonR*1.15){
    glow(c,moonX,moonY,R*.35,'#ffc4874b');
    c.save();c.translate(moonX,moonY);c.rotate(-.36);
    disk(c,0,0,moonR,linear(c,0,-moonR,0,moonR,'#ffeeba','#efb376','#937784'));
    oval(c,0,0,moonR*1.95,moonR*.235,null,'#ffd69892',.9);
    c.beginPath();c.ellipse(0,0,moonR*1.8,moonR*.205,0,0,PI);c.strokeStyle='#ffe0a9b8';c.lineWidth=1.45;c.stroke();c.restore()
  }
  // A distant layer of sunlit cloud banks.
  for(let i=0;i<77;i++){
    const a=rand()*w,b=ground-R*(.03+rand()**1.85*.45),rw=R*(.037+.36*rand()),rh=R*(.004+.014*rand());
    c.save();c.translate(a,b);c.scale(rw,rh);
    const g=c.createRadialGradient(0,0,0,0,0,1);
    g.addColorStop(0,'#ffe19d30');g.addColorStop(1,'#ffcea000');
    disk(c,0,0,1,g);c.restore()
  }
  for(let j=0;j<3;j++){
    const pts=[[0,h]];
    for(let i=0;i<=w+3;i+=3)pts.push([i,ground+R*((j-1)*.049+.031*sin(.017*i+j*2)+.023*sin(i*.049+.2*j)+rand()*.016)]);
    pts.push([w,h]);paint(c,pts,['#58466588','#343954a0','#142d46'][j])
  }
  function tower(a,b,f){
    c.save();c.translate(a,b);c.scale(f,f);
    rect(c,-24,-58,48,81,linear(c,-24,0,24,0,'#081d33','#1a3047','#091e32'));
    rect(c,-27,-58,54,3,'#b38156');rect(c,-25,-53,50,3,'#5b555a');
    for(let i=-18;i<22;i+=6){
      rect(c,i,-46,2,47,'#142137');
      rect(c,i,-42,1.5,32,'#fdc07887');
      if(rand()>.5)rect(c,i,-36,1.5,9,'#ffdc89')
    }
    c.beginPath();c.arc(0,-59,22,PI,TAU);c.fillStyle=linear(c,-22,0,22,0,'#684143','#ab845e','#16283c','#10253a');c.fill();
    for(let i=-2;i<=2;i++){
      c.beginPath();c.ellipse(0,-59,abs(8*i)+1,22,0,PI,TAU);c.strokeStyle='#ffda9166';c.lineWidth=.9;c.stroke()
    }
    line(c,[[0,-79],[0,-103]],'#d6a773',1.1);gleam(c,0,-103,5,'#ffe196');c.restore()
  }
  const scale=clamp(R/265,.52,1.62);
  for(let i=-18;i<w+20;i+=scale*(7+rand()*14)){
    const f=scale*(.3+rand()),b=ground+.09*R,l=f*(11+rand()*32);
    rect(c,i,b-l,14*f,l+4,'#202f48');
    rect(c,i,b-l,14*f,1,'#ebb67870');
    for(let k=0;k<4;k++)if(rand()>.6)rect(c,i+f*(1+k*3),b-l+4,f*1.7,f*(3+rand()*7),'#ffbe788e')
  }
  for(const a of [-1.51,-.85,.83,1.46]){
    const xx=x+a*R;
    tower(xx-55*scale,ground+.08*R,.54*scale);
    tower(xx,ground+.085*R,scale*(a<0?1.08:.93));
    tower(xx+51*scale,ground+.08*R,.67*scale)
  }
  rect(c,0,ground+.06*R,w,h,linear(c,0,ground+.052*R,0,ground+.5*R,'#355872','#0c2945','#04162a','#021324'));
  for(let i=0;i<w*1.85;i++){
    const a=rand()*w,b=ground+R*(.06+.36*rand()**1.6);
    rect(c,a,b,rand()*.067*R,.24+rand()*.59,rand()>.83?'#ffbe743d':'#67cef127')
  }
  // Twin bronze arcs, engraved ticks, and an open centre for the lesson.
  const rad=R*1.087;
  for(const i of [-1,1]){
    c.save();c.translate(x,y);c.scale(i,1);
    for(const [r,col,d] of [[1.021,'#132a43ab',.036],[1.041,'#8b9a9e85',.003],[1.035,'#ffda8c8f',.002],[1,'#ffd49678',.003],[.987,'#ffdb8936',.002],[.953,'#e2bc876b',.0018]]){
      arc(c,0,0,r*rad,-1.54,.52,col,max(.5,rad*d))
    }
    for(let t=-42;t<14;t++){
      const a=t*PI/87,d=(t%5===0?.024:.011);
      line(c,[[rad*cos(a)*.986,rad*sin(a)*.986],[rad*cos(a)*(.986-d),rad*sin(a)*(.986-d)]],t%5===0?'#ffd79bac':'#c7f1f94d',t%5===0?1:.6);
    }
    for(const a of [-1.14,-.78,-.42,-.06,.30]){
      const px=rad*1.019*cos(a),py=rad*1.019*sin(a);
      glow(c,px,py,rad*.054,'#ffc56842');disk(c,px,py,max(1.4,rad*.008),'#ffe4a4')
    }
    c.restore()
  }
  // Stone and copper balustrade above the water.
  const low=ground+R*.235;
  rect(c,0,low,w,h,linear(c,0,low,0,h,'#0b2139','#041426','#031124'));
  for(let j=0;j<3;j++){
    const pos=low+j*R*.035;
    rect(c,0,pos,w,.65,j===0?'#f6bc735c':'#94d0e21f')
  }
  for(let i=-17;i<=17;i++){
    const px=x+i*R*.18;
    line(c,[[px,low],[x+(px-x)*3,low+R]],'#94d0e212',.78)
  }
  rect(c,0,0,w,h,linear(c,0,0,0,h,'#021020ab','#09163400','#02142600','#031121ab'));
  if(m.wide)rect(c,0,0,w*.56,h,linear(c,0,0,w*.56,0,'#03162be8','#0315289c','#04132d00'));
  if(w-left>m.w*1.4)rect(c,m.w*.6,0,w,h,linear(c,m.w*.6,0,m.w*1.1,0,'#06152800','#041528'))
}
function plinth(c,m,g,t){
  const r=min(m.size*.59,lerp(m.w*.46,m.w*.205,t)),x=g.x,y=g.b.b+min(m.size*.092,m.h*.085),h=r*.119,step=r*.046;
  c.save();c.globalAlpha*=1-.65*t;
  oval(c,x,y+step*1.73,r*1.15,h*1.28,'#020b1657');
  const metal=linear(c,x-r,y,x+r,y,'#483136','#fbca86','#5c4b4a','#978973','#ffeace','#554039','#262e40');
  for(const [k,d] of [[1.04,1.32],[1.038,1.16],[.99,.63],[1,.36],[1,0]]){
    oval(c,x,y+step*d,r*k,h*k,d===0?'#0a1f33':d===1.16?'#1a3346':'#081526',d===.63?'#30546a':metal,d===0?1.55:.88)
  }
  const f=linear(c,x,y-h,x,y+h,'#33899c','#082942','#153b52');
  oval(c,x,y,r*.925,h*.91,f,'#5fabb4',.7);
  oval(c,x,y,r*.815,h*.803,null,'#f6c77c67',.85);
  for(let j=0;j<96;j++){
    const a=TAU*j/96,b=j%8?.887:.844;
    line(c,[[x+r*b*cos(a),y+h*b*sin(a)],[x+r*.918*cos(a),y+h*.916*sin(a)]],j%8?'#70bdbb76':'#ffe189c7',j%8?.7:1.42)
  }
  oval(c,x,y,r*.73,h*.68,'#040e23bb');
  c.translate(x,y);c.scale(1,.19);glow(c,0,-h*.6,r*.69,'#26ebe655');c.restore()
}


// Porcelain, blue glass and fine gold inlay. Texture follows the plane's
// own local axes, so that moving the camera never shears the painted face.
const palette=[
 ['#c5fff0','#55f3dd','#14afbf','#075593','#062c5f','#021739'],
 ['#fff3ec','#ffb2ae','#cc6bb9','#754fa8','#373682','#1e2153'],
 ['#edffdb','#8df9be','#23bd96','#086d78','#064361','#022a3f'],
 ['#fff3b2','#ffcc67','#ff8c48','#d84c3d','#822645','#491c42'],
 ['#daf6ff','#6cdbff','#369ceb','#2254b1','#142963','#101b44']
];
const amber=['#fffce1','#ffec97','#ffcb53','#f78b30','#af4626','#742d26'];
let veil;
function glaze(){
  if(veil)return veil;
  veil=document.createElement('canvas');
  veil.width=veil.height=512;
  const d=veil.getContext('2d'),rand=rng(7654);
  for(let k=0;k<12;k++){
    const y=110+rand()*440,f=rand()*.043+.008;
    const h=rand()*33,j=rand()*6.28;
    const wave=x=>y-.18*x+h*(sin(f*x+j)+.15*sin(x*.127+k));
    for(let v=0;v<4;v++){
      const p=[];
      for(let i=-4;i<520;i+=4)p.push([i,wave(i)+v*4+rand()*1.25]);
      line(d,p,v?'#dbfff613':'#dfffd934',v?.8:1.3);
      if(!v)paint(d,[...p,[512,512],[0,512]],linear(d,0,y-65,0,y+27,'#9dfffa0b','#f8ffff00'))
    }
    for(let i=0;i<170;i++){
      const a=512*rand(),b=wave(a)+rand()**2*48;
      disk(d,a,b,.21+rand()**3*1.41,rand()>.1?'#b7f3ec5c':'#ffdb78a0')
    }
  }
  for(let j=0;j<3300;j++){
    const a=512*rand(),b=512*rand();
    disk(d,a,b,rand()*.94,j%3?'#f4fffd42':'#02234934')
  }
  return veil
}
function jewel(c,p,shade,r){
  const b=bounds(p);
  if(b.w<.01||b.h<.01)return;
  const gold=stops(c,b.l,b.t,b.r,b.b,[[0,'#ffefb4'],[.18,'#ffcf78'],[.26,'#fffce5'],[.38,'#d99146'],[.56,'#fff1b0'],[.83,'#c37839'],[.94,'#ffdd87'],[1,'#ffffd3']]);
  c.lineJoin='round';
  stroke(c,p,'#56311fb8',r*3.9);
  stroke(c,p,shade||gold,r*2.65);
  stroke(c,p,'#fff9d4c6',r*.7)
}
function spark(c,x,y,r){
  glow(c,x,y,r*1.5,'#ffda876b');gleam(c,x,y,r,'#ffffdd')
}
function tile(c,p,pal,f,g,alpha,free,r){
  const b=bounds(p);
  if(b.h<.001||b.w<.001)return;
  const n=f.n||[0,0,1],u=clamp(.04-.41*n[0]+.61*n[1]+.48*n[2]);

  c.save();closed(c,p);c.clip();
  const color=free?amber:pal;
  rect(c,b.l-1,b.t-1,b.w+2,b.h+2,
       linear(c,b.l+.04*b.w,b.t,b.r-.06*b.w,b.b,color[0],color[1],color[2],color[3],color[4]));
  if(!free){
    c.save();c.globalAlpha*=.78*(1-u);rect(c,b.l,b.t,b.w,b.h,color[5]);c.restore()
  }
  c.save();
  if(!free){
    const a=g.turn(f.u),v=g.turn(f.v),scale=g.size*2.2/512;
    c.transform(a[0]*scale,-a[1]*scale,-v[0]*scale,v[1]*scale,f.c[0],f.c[1]);
    c.globalAlpha*=.53;c.drawImage(glaze(),-382,-382,764,764)
  }else{
    c.globalAlpha*=.48;c.drawImage(glaze(),b.l,b.t,b.w,b.h)
  }
  c.restore();
  const shift=n[0]*.27+n[1]*.07;
  rect(c,b.l,b.t,b.w,b.h,stops(c,b.l+shift*b.w,b.t,b.r+shift*b.w,b.t+b.h*.58,[
    [0,'#ffffff00'],[.18,'#ffffff00'],[.30,'#ffffff22'],[.305,'#ffffff06'],[.34,'#ffffff14'],[.36,'#ffffff04'],[.44,'#ffffff00'],[.69,'#e4faff00'],[.94,'#e4faff25'],[1,'#e1faff08']]));
  if(alpha>0){
    c.save();c.globalAlpha*=alpha;
    rect(c,b.l,b.t,b.w,b.h,linear(c,b.l,b.t,b.r,b.b,'#fffbbaee','#ffc13cda','#ee771edf'));
    c.restore()
  }
  const bevel=linear(c,b.l,b.t,b.r,b.b,'#ffffffeb','#eaffff42','#00193479','#e8ffff80');
  stroke(c,p,'#0e202c46',r*13);
  stroke(c,p,bevel,r*9);
  stroke(c,p,'#19203855',r*5.3);
  c.restore()
}
function curved(c,g,s,r){
  const f=g.list[0],p=f.poly,b=bounds(p),obj=g.obj,cx=b.x,cy=b.y;
  const colors=palette[obj.index],cone=obj.pyramid;
  c.save();closed(c,p);c.clip();
  const glass=stops(c,b.l,b.t,b.r,b.t,[
    [0,colors[1]],[.028,colors[3]],[.13,colors[2]],[.25,colors[1]],[.39,colors[2]],[.59,colors[3]],[.83,colors[4]],[.945,colors[3]],[.988,colors[1]],[1,colors[2]]]);
  rect(c,b.l,b.t,b.w,b.h,glass);
  // Meridians of a cone converge at its actual vertex, even after tilting.
  const tip=g.pt(obj.tip);
  if(cone&&c.createConicGradient){
    const eye=sin(s.tilt),lim=clamp(-.99*eye/(2*obj.h*cos(s.tilt)),-1,1);
    const a=Math.acos(lim)-s.yaw;
    const tangent=g.pt([.99*sin(a),-obj.h,.99*cos(a)]);
    const spread=clamp(atan2(tangent[0]-tip[0],tangent[1]-tip[1]),.13,PI);
    const light=c.createConicGradient(-.5*PI,tip[0],tip[1]);
    for(const [q,col] of [[-1,colors[1]],[-.925,colors[3]],[-.69,colors[4]],[-.32,colors[3]],[.13,colors[2]],[.46,colors[1]],[.64,colors[2]],[.9,colors[3]],[1,colors[1]]]){
      light.addColorStop(clamp(.5+q*spread/TAU),col)
    }
    rect(c,b.l,b.t,b.w,b.h,light);
    if(eye>.87)glow(c,...tip,b.w*.57,'#fff0c364')
  }
  const band=stops(c,b.l,b.t,b.l,b.b,[[0,'#efffff6b'],[.14,'#c6ffff08'],[.47,'#6ef4ff05'],[.78,'#02154143'],[.94,'#0322539a'],[1,'#29efff40']]);
  rect(c,b.l,b.t,b.w,b.h,band);
  const origin=cone?tip:[b.x,b.t];
  const beam=(a,u,v,col)=>paint(c,[[origin[0]+(cone?0:a*b.w),origin[1]],[origin[0]+(cone?0:(a+v)*b.w),origin[1]],[b.x+(u+v)*b.w,b.b],[b.x+u*b.w,b.b]],col);
  const ray=linear(c,b.x,b.t,b.x,b.b,'#ffffff77','#ffffff0d','#a8fff600');
  if(!cone)for(const [x,k] of [[-.338,.042],[-.285,.008],[-.23,.097],[.409,.019]])beam(x,x-.025,k,ray);
  c.save();c.globalAlpha*=.54;
  const shift=((s.yaw/TAU)%1+1)%1;
  for(const i of [-1,0])c.drawImage(glaze(),b.l+(i+shift)*b.w,b.t,b.w,b.h);
  c.restore();
  // Highlights track the silhouette instead of showing polygonal facets.
  stroke(c,p,'#081e4478',r*9);stroke(c,p,'#f4fffda9',r*6);
  if(s.hover===f.id)rect(c,b.l,b.t,b.w,b.h,'#e0faff17');
  if(s.scan>0){
    rect(c,b.l,b.t,b.w,b.h,'#53193b60');
    // Actual parallels of the visible surface; no flat quadrilateral proxy.
    const eye=g.turn([0,1,0])[2],slope=cone?.99/(obj.h*2):0;
    const lim=clamp(-slope*eye/sqrt(max(.00001,1-eye*eye)),-1,1),ang=Math.acos(lim);
    for(let j=0;j<4;j++){
      const u=j*.19+.215,d=cone?.99*(1-u):.98;
      const q=[];
      for(let i=0;i<=80;i++){
        const t=ang*(2*i/80-1)-s.yaw;
        q.push(g.pt([d*sin(t),obj.h*(2*u-1),d*cos(t)]))
      }
      line(c,q,'#ffde9577',r*1.25);
      const h=clamp(s.scan*1.4-j*.115);const pts=q.slice(0,max(1,Math.ceil(80*h)+1));
      line(c,pts,'#fff29e',r*1.72);
      if(h>0&&h<1)spark(c,...pts.at(-1),r*4.5)
    }
  }
  c.restore();
  stroke(c,p,'#99ffffa6',r*1.26)
}


function detached(c,g,m,r,correct){
  const {t,poly,end,b,start}=g.copy;

  if(t>.03){
    c.save();c.globalAlpha*=ease(t*2.5);
    const [dx,dy]=sub(end,start);
    const p=[start[0]+dx*.62+dy*.128,start[1]+dy*.62-dx*.128];
    c.beginPath();c.moveTo(...start);c.quadraticCurveTo(...p,...end);
    c.strokeStyle='#ffe298d1';c.lineWidth=1.4;c.setLineDash([3,6]);c.stroke();c.restore();
    disk(c,...start,4.5,'#fff9bd','#a5551c',1.4);glow(c,...start,22,'#ffca4185')
  }
  const radius=max(b.w,b.h)/2;
  glow(c,...end,radius*1.55,'#ffb32e45');
  c.save();c.shadowBlur=17;c.shadowOffsetY=7;c.shadowColor='#030d24ad';paint(c,poly,'#442509');c.restore();
  tile(c,poly,amber,g.copy.f,g,0,true,r);
  jewel(c,poly,'#fff1ad',r);
  if(correct){
    const ink='#fff9e8';
    if(g.copy.f.shape==='圆'){
      const p=poly[Math.floor(poly.length*.17)];
      const rad=hypot(...sub(p,end));
      c.save();c.setLineDash([4,4]);
      line(c,[[end[0]+rad,end[1]],end,[end[0],end[1]-rad]],'#fff6d4ce',1.45);c.restore();
      disk(c,...end,3.5,ink);
    }else for(const q of poly)disk(c,...q,max(3,2*r),ink,'#9f622d',1)
  }
  if(t<1&&t>.06)spark(c,...poly[Math.floor(poly.length*t)%poly.length],12*sin(PI*t))
}
function render(c,g,m,s){
  const r=clamp(min(g.b.w,g.b.h)/176,.67,2.28);
  c.save();c.lineCap=c.lineJoin='round';c.globalAlpha=s.enter==null?1:clamp(s.enter*2.4);
  if(!s.icon)plinth(c,m,g,ease(s.lift||0));
  if(!s.icon)glow(c,g.x,g.y,min(g.y-.1,max(g.b.w,g.b.h)*.64),'#37b9f336');
  if(g.obj.round)curved(c,g,s,r);
  const poly=g.list.filter(f=>f.group!=='curve');
  for(const f of poly){
    const hit=f.id===s.face,hover=s.hover===f.id,hint=s.hint===f.id;
    const picked=hit?max(.51,(s.lift||0)*.72):s.group===f.group?.72:0;
    const k=hint?.35+s.pulse*.28:picked||0;
    const color=f.group==='roof'?palette[3]:f.group==='join'?amber:palette[s.index];
    tile(c,f.poly,color,f,g,k,false,r);
    if(hover)paint(c,f.poly,'#ecffff27');
    if(f.group==='join'){
      c.save();closed(c,f.poly);c.clip();
      const b=bounds(f.poly);
      for(let x=b.l-b.h;x<b.r;x+=12)line(c,[[x,b.b],[x+b.h,b.t]],'#fff7c968',3);
      c.restore()
    }
    jewel(c,f.poly,hit||hint?'#fff0a0':null,r)
  }
  for(const f of poly){
    const hot=s.hover===f.id||s.hint===f.id||s.face===f.id;
    if(hot)stroke(c,f.poly,s.face===f.id||s.hint===f.id?'#fff292':'#d7ffff',r*2.39);
    if(s.hint===f.id){
      const a=s.pulse;
      disk(c,...f.c,10+11*a,null,'rgba(255,241,170,'+(1-.86*a)+')',2.4);
      disk(c,...f.c,5,'#fff3ba','#af6d24',2)
    }
  }
  if(g.obj.round){
    if(!g.obj.pyramid){
      const lower=s.tilt>0?g.obj.bot:g.obj.top,pts=[];
      for(let i=0;i<=96;i++){
        const a=PI*(i/96-.5)-s.yaw;
        pts.push(g.pt([.98*sin(a),lower[0][1],.98*cos(a)]))
      }
      line(c,pts,'#b88457',r*2.1);line(c,pts,'#ffecaa',r*1.2)
    }
    const top=g.obj.pyramid?g.pt(g.obj.tip):g.pt([-.98*sin(s.yaw+.88),g.obj.h,.98*cos(s.yaw+.88)]);
    if(!g.obj.pyramid||s.tilt>-1.16)spark(c,...top,r*7.5)
  }else{
    const light=poly.flatMap(f=>f.poly).sort((a,b)=>a[1]-b[1]+.19*(a[0]-b[0]));
    if(light.length)spark(c,...light[0],6.9*r);
    const edge=light.sort((a,b)=>b[0]-a[0])[0];
    if(edge)spark(c,...edge,4.6*r)
  }
  if(g.copy)detached(c,g,m,max(.99,r),s.correct);
  c.restore()
}
function create(canvas,sky){
  return {backdrop:(...a)=>observatory(sky,...a),draw(m,s){
    const g=project(m,s);
    render(ctx(canvas,m.w,m.height),g,m,s);
    return g
  }}
}
window.Enamel={create};
})();

