/* The quiet landscape is painted once per viewport. Enamel tiles are drawn
   separately in their own object space and lit in the camera's coordinates. */
(function(){
'use strict';
const {PI,cos,sin,min,max,abs,sqrt}=Math,TAU=2*PI;
const {ctx,paint,path,line,disk,oval,grad,linear,glow,gleam,rect,point,lerp}=window.Gallery;
function rng(s){return ()=>((s=Math.imul(1664525,s)+1013904223>>>0)/4294967296)}
function arc(c,x,y,r,a,b,col,lw){
  c.beginPath();c.arc(x,y,r,a,b);c.strokeStyle=col;c.lineWidth=lw;c.stroke()
}
function sky(canvas,w,h,view){
  const c=ctx(canvas,w,h),{cx,cy,span,wide}=view;
  const rand=rng(1680),u=min(view.w*1.05,span*1.15);
  const compact=cx+.575*u>=view.w;
  const level=cy+.272*u,sunX=cx+(compact?.13:.495)*u,sunY=cy-u*(compact?.338:.22);
  rect(c,0,0,w,h,linear(c,0,0,0,h,'#050f20','#10304b','#22606d','#0b2d3f','#071524','#051422'));
  glow(c,cx,cy,.87*u,'#35d0bd46');
  glow(c,sunX,sunY,.36*u,'#fac17c40');
  for(let j=0;j<124;j++){
    const x=rand()*w,y=rand()*level,r=rand();
    disk(c,x,y,.28+.9*r,'rgba(249,235,178,'+(.12+.47*r)+')')
  }
  if(sunX<w+u*.05&&(!compact||span>u*.94)){
    const r=(compact?.041:.056)*u;
    glow(c,sunX,sunY,r*2.44,'#ffcf8068');
    disk(c,sunX,sunY,r,linear(c,0,sunY-r,0,sunY+r,'#fff3c3','#efbb79','#ec8f5d'));
    for(let i=0;i<6;i++)disk(c,sunX,sunY,r*(1.16+i*.16),null,'#ffdb9234',.65)
  }
  for(let j=0;j<44;j++){
    const x=cx+(rand()-.5)*2.4*u,y=cy+(rand()-.6)*.71*u,d=(.05+.19*rand())*u;
    const a=linear(c,x,0,x+d,0,'#80d0cc00','#eeceb447','#c6dbd100');
    rect(c,x,y,d,1.3,a);rect(c,x+d*.13,y+4,d*.57,.75,a)
  }
  const ridges=['#34777d','#266571','#205565','#163f51','#0b2b3f','#0a263b'];
  for(let k=0;k<6;k++){
    let v=0;const p=[];
    for(let i=-1;i<=640;i++){
      const x=i*w/638,t=(x-cx)/u;
      v=.83*v+(.5-rand())*.009*u;
      const peak=sin(9*t+k*1.78)*.061+sin(26*t-k)*.042+cos(41*t+k)*.018+sin(78*t+1.12*k)*.008;
      const y=min(level,level-u*(.292-.05*k+peak+abs(t)*.055)+v);
      p.push([x,y])
    }
    const col=linear(c,0,level-(.3-.032*k)*u,0,level,ridges[k],k<4?'#4b8c90':'#11324a');
    paint(c,[...p,[w,level],[0,level]],col);
    line(c,p,k<4?'#e9bd7436':'#72b7b62c',.85);
    if(k===4)for(let i=0;i<70;i++){
      const j=Math.floor(rand()*638),[x,y]=p[j],r=u*(.004+.006*rand());
      if(y>level-4)continue;
      paint(c,[[x-r*.33,y+1],[x,y-r*1.97],[x+r*.42,y+2]],'#123348')
    }
  }
  function pagoda(x,y,r){
    const shade='#081d30';
    for(let i=0;i<5;i++){
      const a=r*(1-i*.132),top=y-r*(.56+i*.56);
      rect(c,x-.5*a,top-.3*a,a,.91*a,'#092238');
      for(let k=-2;k<3;k++){
        const px=x+k*a*.16;
        glow(c,px,top+.12*a,.26*a,'#ffad4f66');
        rect(c,px-.031*a,top-.04*a,.07*a,.245*a,'#ffc478')
      }
      const roof=[[x-a,top-.16*a],[x-a*.75,top-.108*a],[x-a*.41,top-.231*a],[x,top-.61*a],[x+a*.41,top-.231*a],[x+a*.70,top-.108*a],[x+a,top-.16*a],[x+.7*a,top],[x-.7*a,top]];
      paint(c,roof,shade);line(c,roof.slice(0,7),'#ecc3838c',.94);
      for(const s of [-1,1])disk(c,x+s*.91*a,top,.028*r,'#ffd174')
    }
    line(c,[[x,y-2.9*r],[x,y-r*3.6]],shade,r*.033);
    disk(c,x,y-r*3.58,r*.046,'#ffc785')
  }
  const towerX=cx+u*.536;
  if(towerX<w-.04*u)pagoda(towerX,level-.012*u,.054*u);
  for(let i=0;i<55;i++){
    const x=cx+(rand()-.5)*u*2.08,y=level-u*rand()*.021;
    const r=u*(.0018+.009*rand());
    glow(c,x,y,r,'#ffaf4f9c');disk(c,x,y,rand()*1.5+.55,'#ffdc94d9')
  }
  rect(c,0,level,w,h-level,linear(c,0,level,0,h,'#214956','#0a283b','#031125','#030f22'));
  for(let i=0;i<860;i++){
    const a=rand(),x=rand()*w,y=level+.359*u*a*a,d=u*rand()*.058;
    const light=abs(x-towerX)+abs(y-level)*.24<.056*u&&rand()>.45;
    rect(c,x,y,light?d*.36:d,.5+1.1*rand(),light?'#ffbe6b82':'#90eade17')
  }
  rect(c,0,0,w,h,grad(c.createRadialGradient(cx,cy,u*.086,cx,cy,u*.87),['#0217291c','#01182e36','#00112770','#020f20f3']));
  if(wide)rect(c,0,0,w*.5,h,linear(c,0,0,w*.5,0,'#051325fe','#061829c6','#00132300'));
  rect(c,0,0,w,h,linear(c,0,0,0,h,'#041123be','#06223b00','#06223b00','#02122838','#031326f5'));
  // A moon window, with brass thread inlaid into the inner rim.
  const r=min(view.w*.54,span*.478);
  const gold=linear(c,cx-r,cy-r,cx+r,cy+r,'#bc85482e','#c99e55ac','#fff2b2c4','#96612d62','#d5b065a2','#ffd98457');
  disk(c,cx,cy,r,'#0623324d','#75f8dc31',1.4);
  for(const [k,sw] of [[1.006,.88],[.983,1.45],[.963,.75]])disk(c,cx,cy,r*k,null,gold,sw);
  for(let i=0;i<8;i++){
    const a=i*TAU/8;
    arc(c,cx,cy,r*.988,a+.027,a+.15,gold,2.4);
    const x=cx+r*cos(a),y=cy+r*sin(a);
    c.save();c.translate(x,y);c.rotate(a);
    paint(c,[[-8,0],[0,-3.2],[8,0],[0,3.2]],'#f3ce87bd');
    c.restore()
  }
  for(const a of [3.87,-.52,1.24,2.46]){
    const x=cx+r*.983*cos(a),y=cy+r*.983*sin(a);
    gleam(c,x,y,9,'#ffe5a2')
  }
  glow(c,cx,cy,r*.99,'#329d9e70');
  for(let k=0;k<96;k++){
    const a=rand()*TAU,rad=r*(.74+rand()*.49),x=cx+rad*cos(a),y=cy+rad*sin(a);
    const z=rand();
    if(z>.73)glow(c,x,y,z*5,'#ffd16a69');
    disk(c,x,y,z*1.45+.23,'rgba(245,215,144,'+(z*.55+.19)+')')
  }
}
const palettes=[
  ['#dffc96','#91d536','#278337','#09442f'], // upper left
  ['#ffeabe','#ffab63','#e26743','#872423'],
  ['#ffe998','#ffce2a','#ed8707','#8a3a00'],
  ['#ffc2d5','#ff619a','#c32d71','#771348'],
  ['#90edff','#399dec','#205aca','#122775'],
  ['#b9fffb','#51e1d9','#12afac','#026969'],
  ['#ffa99b','#fc4b48','#d41b39','#710c31'],
  ['#ffe4a5','#ffac32','#ed7624','#94320f'],
  ['#ffedbd','#ffbe59','#ec8d34','#9e4211'],
  ['#ffdc8d','#ff9528','#db6711','#83350a'],
  ['#ffebb7','#ffb454','#f38b33','#993111']
];
function enamel(k){
  const N=448,cv=document.createElement('canvas');
  cv.width=cv.height=N;
  const c=cv.getContext('2d'),rand=rng(k+112);
  const a=palettes[k];
  rect(c,0,0,N,N,linear(c,N*.12,-N*.08,N*.63,N*1.16,...a));
  // Scattered mineral grain, sparse bronze flakes and flowing lacquer veins.
  for(let i=0;i<21;i++){
    const x=rand()*N,y=rand()*N;
    glow(c,x,y,(rand()*.32+.08)*N,i%3?a[0]+'30':a[3]+'21')
  }
  for(let j=-10;j<35;j++){
    let p=[];
    for(let i=0;i<=72;i++){
      const x=N*i/72,y=N*(.49+.045*j+.16*sin(5*i/72+.27*j+k*.63)-.49*i/72+.036*cos(.09*j+13*i/72+1.3*k));
      p.push([x,y])
    }
    line(c,p,j%9===0?'#fff9c45a':'#ffeab22a',j%9===0?1.4:.85)
  }
  for(let i=0;i<4300;i++){
    const x=rand()*N,y=rand()*N,d=rand();
    rect(c,x,y,1+d,1+d,i%3?'#f9edaf19':'#01163114')
  }
  for(let i=0;i<83;i++){
    const x=N*rand(),y=N*rand(),d=rand()*2.2+.27;
    paint(c,[[x-d,y],[x,y-d],[x+d*.82,y-d*.31],[x+.38*d,y+d]],'#fff2b295')
  }
  return cv
}
window.MoonDesk={sky,enamel,palettes};
})();
