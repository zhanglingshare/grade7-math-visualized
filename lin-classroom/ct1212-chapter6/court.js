/* A static court behind the inspection space. Redraw on resize only. */
function paintCourt(canvas, bounds) {
  const w = canvas.clientWidth, h = canvas.clientHeight;
  if (!w || !h) return;
  const dpi = Math.min(window.devicePixelRatio||1, 1.8, Math.sqrt(3800000/(w*h)));
  canvas.width = Math.round(w*dpi); canvas.height = Math.round(h*dpi);
  let ctx = canvas.getContext('2d');
  ctx.scale(dpi,dpi);
  const cx=w*.5, cy=bounds.top+bounds.height*.5, sz=Math.min(w,bounds.height);
  const lineY=cy+sz*.07;
  const {PI}=Math;
  let seed=20;
  const rand=()=> (seed=seed*16807%2147483647)/2147483647;
  function stops(g,colors){
    colors.forEach((c,i)=>g.addColorStop(i/(colors.length-1),c)); return g;
  }
  function line(x,y,a,b,...colors){return stops(ctx.createLinearGradient(x,y,a,b),colors)}
  function ellipse(x,y,a,b,fill){
    ctx.beginPath();ctx.ellipse(x,y,a,b,0,0,2*PI);ctx.fillStyle=fill;ctx.fill();
  }
  function wash(x,y,rx,ry,...colors){
    ctx.save();ctx.translate(x,y);ctx.scale(rx,ry);
    ctx.fillStyle=stops(ctx.createRadialGradient(0,0,0,0,0,1),colors);
    ctx.fillRect(-1,-1,2,2);ctx.restore();
  }
  function poly(p,c){
    ctx.beginPath();ctx.moveTo(p[0],p[1]);
    for(let i=2;i<p.length;i+=2)ctx.lineTo(p[i],p[i+1]);
    ctx.closePath();ctx.fillStyle=c;ctx.fill();
  }
  function stroke(x,y,a,b,c,l){
    ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(a,b);ctx.lineWidth=l;ctx.strokeStyle=c;ctx.stroke();
  }
  // Far wall and pools of the overhead lights, out of focus.
  ctx.fillStyle=line(0,0,0,lineY,'#061528','#09203c','#0d4259','#0f4771');ctx.fillRect(0,0,w,h);
  wash(.56*w,cy-.16*sz,.49*w,sz*.88,'#24809ac7','#1a648277','#16385600');
  ctx.save();ctx.filter='blur('+Math.max(4,sz*.016)*dpi+'px)';
  const unit=Math.max(w*.135,sz*.31);
  for(let i=-6;i<=6;i++){
    let x=cx+i*unit;
    stroke(x-unit*.2,cy-sz*.55,x,cy+sz*.12,'#05162866',unit*.12);
    ctx.fillStyle=line(0,cy-.45*sz,0,cy,'#39c2e000','#47a8c25a','#6adbf721');
    ctx.fillRect(x+unit*.15,cy-sz*.5,.64*unit,sz*.5);
  }
  stroke(0,cy-.04*sz,w,cy-.18*sz,'#05162ec9',sz*.15);
  stroke(0,cy-.33*sz,w,cy-.55*sz,'#01142975',sz*.08);
  for(let i=0;i<50;i++){
    const x=rand()*w, y=cy-(.055+rand()*.14+x/w*.09)*sz;
    ellipse(x,y,(.003+rand()*.009)*sz,.009*sz,rand()>.75?'#ffab4a90':'#40dae685');
  }
  ctx.restore();
  for(let i=-3;i<=3;i++){
    let x=cx+i*.29*w,y=cy-sz*(.59+.064*i);
    wash(x,y,.14*w,sz*.34,'#76dcff30','#387ABE14','#0b345200');
    ctx.save();ctx.filter='blur('+sz*.009*dpi+'px)';
    stroke(x-.057*w,y+.008*w,x+.057*w,y-.008*w,'#b1fcffad',sz*.017);
    ctx.restore();
  }
  // The net is a single perspective lattice. The white binding casts a shadow down the mesh.
  const slope=-Math.min(.205,sz*.185/w), netY=x=>lineY+(x-cx)*slope;
  const bottom=x=>netY(x)+sz*(.295-.09*x/w);
  poly([0,netY(0),w,netY(w),w,h,0,h],line(0,lineY-sz*.12,0,h,'#277799','#13507d','#0a335a','#082446'));
  wash(cx,cy+sz*.34,w*.48,sz*.46,'#399dc297','#1887ba30','#11789900');
  const k=sz*.014;
  poly([cx-.57*w,netY(0),cx-.55*w,netY(0),w*.4,h,w*.33,h],'#b3eeef9e');
  poly([cx+.16*w,netY(cx+.16*w),cx+.17*w,netY(cx+.17*w),1.46*w,h,1.415*w,h],'#b6faff82');
  stroke(0,bottom(0),w,bottom(w),'#06203999',k*2.1);
  const net=document.createElement('canvas');net.width=canvas.width;net.height=canvas.height;
  const n=net.getContext('2d');n.scale(dpi,dpi);
  n.beginPath();n.moveTo(0,netY(0));n.lineTo(w,netY(w));n.lineTo(w,bottom(w));n.lineTo(0,bottom(0));n.closePath();n.fillStyle='#0a223ac0';n.fill();
  n.beginPath();
  for(let x=-k;x<w+k;x+=k*(1.25-.4*x/w)){n.moveTo(x,netY(x));n.lineTo(x+.03*k,bottom(x))}
  for(let i=0;i<=20;i++){let j=i/20;n.moveTo(0,netY(0)*(1-j)+bottom(0)*j);n.lineTo(w,netY(w)*(1-j)+bottom(w)*j)}
  n.lineWidth=Math.max(.85,k*.165); n.strokeStyle='#04152ee8';n.stroke();
  n.beginPath();n.moveTo(-2,netY(-2));n.lineTo(w+2,netY(w+2));
  n.strokeStyle=line(0,0,w,0,'#5985a1','#a7e4eb','#71d5e8','#b6e0ea','#6795aa');n.lineWidth=k*1.85;n.stroke();
  ctx.save();ctx.filter='blur('+Math.max(.9,k*.16)*dpi+'px)';ctx.drawImage(net,0,0,w,h);ctx.restore();
  // Rubber, laminated wood, and the grip of a table tennis paddle.
  function paddle(x,y,r){
    ctx.save();ctx.translate(x,y);ctx.scale(r,r*.49);ctx.rotate(.57);
    wash(-.14,.18,1.42,1.4,'#010a15ed','#010c18bc','#010c1800');
    ctx.save();ctx.translate(.8,-.2);wash(.75,.37,1.72,.55,'#020a15de','#010f1b88','#010f1b00');ctx.restore();
    for(const [d,col] of [[.22,'#07101e'],[.18,'#8f4934'],[.155,'#edbd84'],[.116,'#83553c'],[.1,'#dbae87'],[.06,'#651325']]){
      ellipse(-.45*d,.82*d,1.02,.945,col)
    }
    ellipse(0,0,1.02,.945,line(0,-1,0,1,'#ff795e','#ee3c39','#a61333'));
    ctx.save();ctx.beginPath();ctx.ellipse(0,0,1.02,.945,0,0,PI*2);ctx.clip();
    for(let i=0;i<2600;i++)ellipse(rand()*2-1,rand()*2-1,.006,.006,'#610e2c3b');ctx.restore();
    for(let d=.28;d>-.005;d-=.04){
      let v=d*.74,u=-d*.53;
      poly([.84+u,-.31+v,1.25+u,-.2+v,2.52+u,-.26+v,2.58+u,.25+v,1.25+u,.19+v,.84+u,.31+v],
      d<.015?line(0,-.28,0,.28,'#b08051','#fad59c','#d69f71'):d>.18?'#693e23':'#925e38')
    }
    stroke(.86,0,2.55,0,'#221e33',.22);stroke(1,0,2.52,0,'#386586',.11);
    ctx.restore();
  }
  const table=ctx,layer=document.createElement('canvas');layer.width=canvas.width;layer.height=canvas.height;
  ctx=layer.getContext('2d');ctx.scale(dpi,dpi);ctx.save();
  if(w>sz*1.5){ctx.translate(w*.85,cy+sz*.316);ctx.scale(-1,1);paddle(0,0,sz*.222)}
  else {ctx.translate(w*.966,cy+sz*.355);ctx.scale(-1,1);paddle(0,0,sz*.203)}
  ctx.restore();
  function ball(x,y,r){
    wash(x-r*.38,y+r*.94,r*1.82,r*.48,'#010914cf','#04152b8d','#02071700');
    ellipse(x,y,r,r,stops(ctx.createRadialGradient(x-r*.36,y-r*.47,r*.01,x,y,r*1.1),['#fffef1','#e5fafb','#9bc5d8','#4f708e','#b0dfee']));
  }
  if(w>sz*1.42){ball(w*.156,cy+sz*.47,sz*.066);ball(w*.216,cy+sz*.414,sz*.054)}
  else ball(w*.085,cy+sz*.496,sz*.079);
  ctx=table;ctx.save();ctx.filter='blur('+Math.max(1,sz*.0033)*dpi+'px)';ctx.drawImage(layer,0,0,w,h);ctx.restore();
  ctx.fillStyle=line(0,0,0,h,'#04101fbb','#0a213500','#081e3300','#09233b1c','#061832ba');ctx.fillRect(0,0,w,h);
  wash(cx,cy,w*.8,h*.77,'#071d3000','#05142a16','#001022ae');
  // Very fine paper/screen grain. Not animated, to avoid shimmer.
  const tile=document.createElement('canvas');tile.width=tile.height=150;
  const c=tile.getContext('2d'),data=c.createImageData(150,150);
  for(let i=0;i<data.data.length;i+=4){
    data.data[i]=data.data[i+1]=data.data[i+2]=rand()>.5?255:0;data.data[i+3]=rand()*8;
  }
  c.putImageData(data,0,0);ctx.fillStyle=ctx.createPattern(tile,'repeat');ctx.fillRect(0,0,w,h);
}
