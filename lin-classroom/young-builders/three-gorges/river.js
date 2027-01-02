/* 动态剖面，单位为屏幕像素。塔柱、船厢与船只各自有独立坐标。 */
function makeRiver(){
  const {clamp,fmt,RISE}=LiftModel;
  const cv=document.querySelector('#river'), ctx=cv.getContext('2d',{alpha:true});
  const tank=document.getElementById('tagTank');
  const vars=['tagShip','tagCargo','tagGate','tagAction'].map(id=>document.getElementById(id));
  const PI=Math.PI,TAU=PI*2, sin=Math.sin, cos=Math.cos;
  const mix=(a,b,t)=>a+(b-a)*t;
  const smooth=t=>clamp(t)**2*(3-2*clamp(t));
  let W=1,H=1,ratio=1,t=0;
  function checkSize(){
    let w=cv.clientWidth,h=cv.clientHeight,d=Math.min(window.devicePixelRatio||1,2);
    if(w!==W||h!==H||d!==ratio){
      W=w;H=h;ratio=d;cv.width=Math.round(W*d);cv.height=Math.round(H*d);
    }
  }
  function fill(c){ctx.fillStyle=c;ctx.fill()}
  function rect(x,y,w,h,c){ctx.fillStyle=c;ctx.fillRect(x,y,w,h)}
  function strip(x,y,w,h,a,b){rect(x,y,w,h,grad(x,y,x+w,y,a,b))}
  function grad(x,y,X,Y,...c){
    const g=ctx.createLinearGradient(x,y,X,Y);
    c.forEach((v,i)=>g.addColorStop(i/(c.length-1),v));return g
  }
  function line(x,y,X,Y,c,w=1){
    ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(X,Y);
    ctx.strokeStyle=c;ctx.lineWidth=w;ctx.stroke()
  }
  function path(points,c,stroke,width=1){
    ctx.beginPath();ctx.moveTo(points[0],points[1]);
    for(let i=2;i<points.length;i+=2)ctx.lineTo(points[i],points[i+1]);ctx.closePath();
    if(c)fill(c);
    if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=width;ctx.stroke()}
  }
  function oval(x,y,r,h,c){ctx.beginPath();ctx.ellipse(x,y,r,h,0,0,TAU);fill(c)}
  function disc(x,y,r,c){oval(x,y,r,r,c)}
  function inside(x,y,w,h){ctx.save();ctx.beginPath();ctx.rect(x,y,w,h);ctx.clip()}
  function setTag(i,x,y,txt,below=false){
    const el=vars[i];if(el.textContent!==txt)el.textContent=txt;
    if(!txt)return;
    let size=(W<651?13:Math.max(14,W*.011)),ext=(txt.length*.86*size+18)/2;
    el.style.left=clamp(x,ext+6,W-ext-6).toFixed(1)+'px';el.style.top=y.toFixed(1)+'px';
  }
  function txt(str,x,y,size,color,weight=700){
    ctx.fillStyle=color;ctx.textAlign='center';ctx.textBaseline='middle';
    ctx.font=weight+' '+size+'px "PingFang SC","Microsoft YaHei",sans-serif';ctx.fillText(str,x,y);
  }
  function girder(x,y,w,h,c,edge,step){
    const n=Math.max(1,Math.round(w/step));const L=w/n;
    rect(x,y,w,h*.14,c);rect(x,y+h*.83,w,h*.17,c);
    for(let i=0;i<n;i++){const a=x+i*L;line(a,y+h*.9,a+L*.5,y+h*.07,c,h*.15);line(a+L*.5,y+h*.07,a+L,y+h*.9,c,h*.15)}
    rect(x,y,w,h*.07,edge);
  }
  function rail(x,y,w,h,c){
    const n=Math.max(1,Math.ceil(w/(h*1.55)));
    rect(x,y-h,w,h*.12,c);rect(x,y-h*.54,w,h*.08,c);
    for(let i=0;i<=n;i++)rect(x+w*i/n,y-h,.115*h,h,c)
  }
  function stripes(x,y,w,h){
    rect(x,y,w,h,'#ffc247');
    inside(x,y,w,h);
    for(let i=-h;i<w;i+=h*1.8)path([x+i,y,x+i+h*.85,y,x+i+h*1.55,y+h,x+i+h*.7,y+h],'#253d45');
    ctx.restore();
  }
  function gear(x,y,r,angle,spokes=6){
    ctx.save();ctx.translate(x,y);ctx.rotate(angle);
    disc(0,0,r,'#132e3b');disc(0,0,r*.93,'#718997');disc(0,0,r*.79,'#153645');
    for(let i=0;i<spokes;i++){ctx.rotate(TAU/spokes);rect(-.066*r,-r*.83,r*.132,r*.69,'#93a4a0');disc(0,-r*.865,r*.043,'#efdbab')}
    disc(0,0,r*.36,'#0e2937');disc(0,0,r*.285,'#ffaf2a');disc(0,0,r*.14,'#a96b33');ctx.restore()
  }
  function lights(x,y,r,c){
    ctx.save();ctx.shadowColor=c;ctx.shadowBlur=5;disc(x,y,r,c);ctx.restore()
  }
  function gulls(){
    const f=(t*.012+.2)%1;
    for(let i=0;i<4;i++){
      let x=W*(f*1.3+.055+i*.027)% (W*1.15)-W*.08,y=H*(.225+.018*Math.sin(i*3.7))+(i%2)*10+4*sin(t*.7+i);
      const r=clamp(W*.005,3,9)*(1-i*.092);
      ctx.beginPath();ctx.moveTo(x-r,y-2*sin(t*2+i));ctx.quadraticCurveTo(x-r*.5,y-2.5,x,y+1);ctx.quadraticCurveTo(x+r*.54,y-2.5,x+r,y-2*sin(t*2+i));ctx.strokeStyle='#174454aa';ctx.lineWidth=Math.max(1,r*.2);ctx.stroke();
    }
  }
  function surface(x,y,w,d,top=false){
    if(w<=0||d<=0)return;
    inside(x,y,w,d);
    rect(x,y,w,d,grad(0,y,0,y+d,'#49c4c7','#1c8ca5','#0b5065','#0a3443'));
    rect(x,y,w,2,'#d0fff1');
    for(let j=0;j<Math.min(430,Math.round(w*.4));j++){
      const a=j*137.411,l=(1+sin(j*1333.4))*w*.026+2;
      const q=y+2+(j*31.617%d)*.93;
      const p=x+(a+t*(4+sin(j)*1.7)+(q-y)*.8)%(w+80)-40;
      const bright=p<W*.20;
      const c=j%6===0?'#043e5860':(bright?'#ffe29a':'#a4fbef');
      ctx.globalAlpha=clamp((.2+.15*sin(j+t*2))*(1-(q-y)/d)*(bright?1.9:1));
      rect(p,q+1.6*sin(t+j*15),l,(1+j%3)*.61,c)
    }
    ctx.restore();
  }
  function tower(x,top,bottom,b,up,travel,flip){
    ctx.save();ctx.translate(x,top);
    const h=bottom-top;
    // 背光侧、检修走道和预制混凝土接缝
    path([-b*.44,b*.04,b*.41,b*.04,b*.58,b*.15,b*.58,h,-b*.44,h],'#314c5a');
    rect(-b*.50,0,b,h,grad(-b*.5,0,b*.5,0,'#fff0ce','#d3c8af','#859294','#bac1bb'));
    rect(b*.365,b*.1,b*.135,h,'#7a8e94');
    rect(-b*.475,0,b*.036,h,'#fff5da');
    for(let i=b*.42;i<h;i+=b*.34){
      line(-b*.48,i,b*.49,i,'#596d7049',.8);rect(-b*.47,i+1,b*.17,.75,'#fffadcaf');
      rect(b*.25,i+b*.035,b*.045,b*.06,'#536775')
    }
    rect(-b*.314,b*.26,b*.56,h,'#263e4b');
    rect(-b*.29,b*.27,b*.51,h,grad(0,0,0,h,'#113544','#0a2533','#204756'));
    for(let i=b*.42;i<h;i+=b*.42){
      line(-b*.28,i,b*.22,i-b*.21,'#47616d',b*.036);
      rect(-b*.26,i,b*.49,b*.029,'#5c7173');
    }
    // 两侧的齿条
    for(const z of [-b*.365,b*.186]){
      rect(z,0,b*.08,h,'#243845');rect(z+b*.019,b*.2,b*.026,h,'#ebdfc7');
      for(let i=b*.45;i<h;i+=Math.max(3,b*.064))rect(z,i,b*.069,Math.max(1.5,b*.033),'#c9d5ce')
    }
    // 配重块行程与船厢相反
    const cY=b*.47+up*travel;
    for(let i=-2;i<=2;i++)line(i*b*.071-b*.05,b*.1,i*b*.071-b*.05,cY+b*.2,'#bdd0c6',Math.max(.8,b*.014));
    for(let i=0;i<6;i++){
      const yy=cY+b*.117*i;
      rect(-b*.27,yy,b*.45,b*.115,'#283b48');
      rect(-b*.27,yy,b*.407,b*.094,grad(-b*.27,0,b*.137,0,'#b96320','#f6aa36','#c77823'));
      rect(-b*.27,yy,b*.4,b*.012,'#ffda8a');
      rect(-b*.24,yy+b*.036,b*.028,b*.027,'#85481a');rect(b*.079,yy+b*.036,b*.028,b*.027,'#85481a')
    }
    stripes(-b*.273,cY+b*.701,b*.45,b*.085);
    rect(-b*.77,b*.015,b*1.42,b*.36,'#526773');
    rect(-b*.77,-b*.02,b*1.28,b*.34,grad(0,-b*.02,0,b*.32,'#feedd2','#c7c1ad'));
    for(let i=0;i<7;i++){
      let wx=-.718*b+i*.174*b;rect(wx,b*.048,b*.137,b*.14,'#17394b');rect(wx,b*.054,b*.137,b*.034,'#7296a5');
    }
    rect(-b*.84,-b*.077,b*1.54,b*.084,'#24404e');rect(-b*.84,-b*.087,b*1.54,b*.022,'#fff1c9');
    rail(-b*.78,-b*.08,b*1.40,b*.105,'#de922c');
    gear(-b*.065,b*.17,b*.267,up*travel/b*(flip?-4:4),8);
    rect(-b*.7,-b*.245,b*.026,b*.16,'#2f4750');
    lights(-b*.688,-b*.243,b*.034,Math.sin(t*3)>.65?'#ffd36a':'#ec5127');
    ctx.restore()
  }
  function bin(x,y,w,h,c){
    rect(x,y,w,h,'#173144');rect(x+.6,y+.8,w-1.3,h-1.5,c);
    for(let j=1;j<=9;j++){
      rect(x+w*j/10,y+h*.12,w*.032,h*.77,'#031d353f');
      rect(x+w*j/10+w*.03,y+h*.12,w*.023,h*.77,'#fffbda36')
    }
    rect(x+1,y+1,w-2,h*.052,'#fff8b08f');
    if(w>20){rect(x+w*.1,y+h*.18,w*.21,h*.14,'#ffffe5c0');rect(x+w*.78,y+h*.82,w*.14,h*.047,'#fff3b99f')}
  }
  // 货轮用 400 单位的独立船体坐标，甲板位置为 -31
  function vessel(x,y,w,s){
    const u=w/400;
    ctx.save();ctx.translate(x,y);ctx.scale(u,u);
    const hull=grad(0,-37,0,9,'#234d5c','#102d3e','#061e33');
    // 驾驶室、舷窗、雷达桅杆
    rect(-176,-91,52,58,'#173849');rect(-170,-99,15,42,'#eb752e');rect(-170,-102,15,7,'#172c3b');
    rect(-157,-90,55,60,'#e6d4ae');rect(-157,-90,44,60,'#fffbe3');
    rect(-100,-75,10,44,'#d1b98f');rect(-117,-77,19,44,'#e0d7c4');
    for(let j=0;j<2;j++)for(let i=0;i<6;i++){let q=-150+i*9,r=-70+j*17;rect(q,r,5.8,7,'#254558');rect(q,r,5,1.5,'#60b5c2')}
    rect(-162,-79,72,4,'#a99b7d');rect(-162,-81,72,2,'#fff5ca');
    path([-168,-102,-88,-102,-96,-83,-163,-83],'#fffbeb');
    for(let i=0;i<8;i++){rect(-162+9.1*i,-99,6.6,10,'#123948');rect(-162+9.1*i,-99,6.6,2,'#5b9da9')}
    rect(-170,-106,85,5,'#183844');rect(-148,-111,41,5,'#fff9dd');
    line(-130,-111,-130,-143,'#29424c',2.4);line(-141,-125,-116,-125,'#243643',1.8);
    line(-155,-107,-130,-127,'#3d515b',1.2);line(-130,-132,-93,-106,'#3b5464',1);
    rect(-137,-116,15,3.2,'#e9e7da');disc(-136,-117,1.6,'#e1e5d1');
    path([-131,-141,-147,-141+sin(t*4)*1.7,-155,-136+sin(t*4+2),-146,-132,-131,-132],'#ef4e22');
    disc(-135,-138,1.1,'#ffcf4f');lights(-130,-144,1.8,'#fff6a9');
    // 甲板、固定的底货和岸吊新装的货
    rect(-187,-36,360,6,'#b0562f');rect(-182,-40,348,5,'#eee1ba');
    const colors=['#ce582f','#126772','#e0a02e','#b44927','#306178','#01999c'];
    for(let i=0;i<5;i++){
      bin(-87+i*49,-63,49,23,colors[i]);
      if(i===0||i===1||i===4)bin(-87+i*49,-85,49,22,colors[(i+4)%6])
    }
    if(s.on>0){
      const two=s.plan&&s.split!==0&&s.split!==s.box;
      bin(two?13:34,-88,46,25,'#ffbc26');
      stripes(two?14:35,-66,44,3);
      if(two&&s.on>s.split){bin(62,-88,46,25,'#ff9827');stripes(63,-66,44,3)}
    }
    rect(170,-61,2,24,'#273844');line(160,-40,170,-54,'#1a3e4f',1);disc(171,-61,2.1,'#ffe8a5');
    rail(-189,-32,358,12,'#ffeec4');
    path([-200,-33,151,-33,168,-40,201,-40,173,6,152,14,-176,14,-200,-6],hull);
    path([-200,-14,183,-14,171,8,154,14,-176,14,-200,-6],'#be4322');
    path([-198,-15,185,-15,181,-8,-198,-8],'#ee6632');
    rect(-200,-35,352,3,'#e6ae48');line(152,-33,168,-40,'#e6ae48',3);rect(168,-41,34,2.4,'#ffca72');
    for(let i=0;i<6;i++)disc(105+i*12,-24,2.75,'#fff2bd');
    for(let i=0;i<4;i++){let a=-172+i*29;disc(a,-23,7,'#061d28');disc(a,-23,3.4,'#395868')}
    rect(-33,-25,79,2,'#ceded7');rect(-21,-21,55,1.4,'#a5c8c4');
    if(w>230){ctx.font='bold 10px sans-serif';ctx.fillStyle='#fff8d0';ctx.textAlign='center';ctx.fillText('长 江',66,-18)}
    ctx.restore()
  }
  function quay(x,water,low,k){
    const w=W-x+5;
    if(w<=0)return;
    strip(x,water,w,H-water,'#4b636b','#b5af9a');
    rect(x+1,water+5,w*.16,H,'#344e59');
    const panel=Math.max(w*.26,18);
    for(let i=x+w*.22;i<W+1;i+=panel){
      strip(i,water+8,panel*.86,H-water,'#c4c4b5','#7a9194');
      rect(i,water+8,3,H-water,'#e7dabb');
      for(let y=water+15;y<low+30;y+=k*.51)rect(i+2,y,panel*.84,1,'#415b6e68')
    }
    surface(x,water,w,k*.43,true);
    girder(x,water+k*.4,w,k*.18,'#173e54','#b7bfaf',k*.27);
    rect(x,water+k*.6,w,5,'#e4d6b5');
    rail(x+2,water+k*.37,w,Math.max(4,k*.09),'#ffc161');
    // 岸边刻度表
    const tall=low-water,dx=x+Math.min(w*.68,62);
    rect(dx-12,water,22,tall+5,'#102d38');
    for(let i=0;i<=20;i++){
      const a=water+i*tall/20;
      rect(dx-10,a,i%5===0?17:9,i%5===0?2:1,i%5===0?'#ffca60':'#c5d3d3')
    }
  }
  function crane(x,y,hookX,hookY,w,d,parcel,carry,k){
    // 由岸上独立支撑，缆绳悬挂货物
    const q=clamp(k*.235,9,25);
    const left=hookX-w*.22;
    strip(x-q*.55,y,q,d-y,'#ffb12b','#b9511d');
    for(let a=y+q;a<d-q;a+=q){
      rect(x-q*.47,a,q*.51,q*.82,'#76492f');
      line(x-q*.45,a,x+.08*q,a+q*.8,'#ffd775',q*.114)
    }
    rect(x-q*.8,d-q*.4,q*1.56,q*.4,'#634e37');
    rect(x-q,y+q,q*2,1.3*q,'#c65b1b');rect(x-q+.18*q,y+1.1*q,1.4*q,q*.65,'#263d45');
    rect(x-q*.9,y+1.18*q,q*.5,q*.42,'#cedddd');
    girder(left,y,W-left+2,q,'#d66a1b','#fdb333',q*1.36);
    rect(left,y+q,W-left+3,2,'#864223');
    rect(hookX-q*.75,y+q,q*1.5,q*.41,'#153545');stripes(hookX-q*.51,y+q*1.24,q*1.02,q*.37);
    const boxW=w*.117,boxH=w*.0625;
    let tip=hookY-boxH-boxW*.38;
    for(const dir of [-1,1])line(hookX+dir*q*.25,y+q*1.55,hookX+dir*q*.14,tip,'#18323b',clamp(k*.015,1.15,2));
    disc(hookX,tip,q*.34,'#102c3b');disc(hookX,tip,q*.163,'#f5b33d');
    if(carry&&parcel>0){
      line(hookX,tip,hookX-boxW*.44,hookY-boxH,'#293f4d',1.5);
      line(hookX,tip,hookX+boxW*.44,hookY-boxH,'#293f4d',1.5);
      bin(hookX-boxW/2,hookY-boxH,boxW,boxH,'#ffbf29');
      stripes(hookX-boxW*.49,hookY-boxH*.21,boxW*.98,boxH*.18);
    }else{ctx.beginPath();ctx.arc(hookX,tip+q*.47,q*.2,-1,3.5);ctx.strokeStyle='#18363d';ctx.lineWidth=2;ctx.stroke()}
  }
  function gearGate(x,y,dep,k,closed,flip){
    ctx.save();ctx.translate(x,y+dep);if(flip)ctx.scale(-1,1);
    ctx.rotate(-(1-closed)*PI/2);
    const size=Math.max(k*.133,7);
    rect(-size*.5,-dep-k*.19,size,dep+k*.19,'#162f3b');
    rect(-size*.34,-dep-k*.19,size*.72,dep+k*.19,'#c4672c');
    for(let a=-dep;a<0;a+=size)rect(-size*.31,a,size*.63,size*.18,'#ffbb4b');
    rect(-size*.6,-dep-k*.19,size*1.2,k*.06,'#f5c768');ctx.restore();
    disc(x,y+dep,k*.1,'#163849');disc(x,y+dep,k*.065,'#ffbe41');
  }
  function current(x,y,k,dir,len){
    ctx.save();ctx.globalAlpha=.86;
    for(let j=0;j<2;j++)for(let i=0;i<15;i++){
      const q=(t*1.04+(j*7+i)/15)%1;
      const px=x+dir*(q-.6)*len,py=y+2.6*sin(q*9+i*.5)+j*k*.15;
      ctx.globalAlpha=sin(q*PI);
      line(px,py,px+dir*len*.049,py,'#e4ffff',1.4+j);
      disc(px+dir*len*.053,py,k*.02+1,'#ffffff')
    }
    for(let j=0;j<4;j++){
      const r=(j/4+t*.68)%1;const base=x+dir*(r-.65)*len;
      const a=Math.max(6,k*.11);ctx.globalAlpha=Math.min(1,sin(PI*r)*1.35);
      line(base-dir*a,y,base,y+a,'#fff5a0',3);line(base,y+a,base-dir*a,y+2*a,'#fff5a0',3);
    }
    ctx.restore()
  }
  function paint(s,seconds){
    checkSize();t=seconds;
    ctx.setTransform(ratio,0,0,ratio,0,0);ctx.clearRect(0,0,W,H);
    const phone=W<=650,short=H<320&&!phone;
    const zoom=phone?smooth((s.entry-.1)*1.14):0;
    let L=(phone?.37-.237*zoom:.397)*W,R=(phone?.898-.047*zoom:.868)*W, C=(L+R)*.5;
    const margin=clamp(H*.172,short?38:phone?55:60,126);
    const low=H-margin;
    const hardtop=phone?clamp(.30*H,H<332?126:H<470?141:168,230):short?67:clamp(.20*H,99,170);
    const top=hardtop;
    let sw=Math.min((R-L)*(phone?.652+.075*zoom:.74),(low-top)*.96);
    // 缩放时维持船厢和船的相对关系
    const k=Math.min((R-L)*.17,Math.max(28,(low-top)*.255),119);
    const dep=Math.min(margin*.55,Math.max(phone?24:17,k*.46,H*.06));
    const high=top+Math.max(sw*.384+k*.31,k*1.04);
    const travel=low-high,u=clamp(s.height/RISE),base=low-u*travel;
    const rise=clamp((s.late-s.pump)/Math.max(1,s.box),-1,1)*Math.min(6,k*.14);
    const y=base-rise;
    const shipX=mix(L*.5,C,s.entry)+(W-C+sw*.62)*s.exit;
    const shipY=y+clamp((s.ship-2000)/1500,-1,.65)*sw*.009+(s.on/s.box)*Math.min(sw*.011,4.1)+.56*sin(t*2.1);
    const ramp=L+(R-L)*.11,far=R-(R-L)*.11;
    const towerY=top,bb=low+margin*.61;
    
    const moving=s.running;
    const hasParcel=s.parcel>0&&(s.on<s.box)&&!s.liftCable;
    const craneX=C+sw*(s.plan&&s.split>0&&s.split<s.box?(s.on>=s.split&&!s.liftCable?.2125:.09):.143);
    const hookY=mix(y-(y-top)*.46,shipY-sw*.1575,s.hook);
    const craneY=top-k*.47;
    const shadow=(w,xc,Y)=>oval(xc,Y,w*.50,w*.025,'#06223543');
    
    gulls();
    // 码头基座、塔架和露出的钢索
    rect(L,low+dep,R-L,H-low,'#164253');
    rect(L,low+dep,R-L,margin*.065,'#ffedb8');
    surface(0,low,L+1,margin);
    if(u>0)surface(L-2,low,R-L+3,margin);
    quay(R,high,low,k);
    if(s.upgate<1){
      rect(R-1,high-k*.145,(1-s.upgate)*k*.105,dep+k*.19,'#243e45');
      rect(R-1,high-k*.145,(1-s.upgate)*k*.072,dep+k*.19,'#e99632')
    }
    tower(ramp,towerY,bb,k,u,travel,false);
    tower(far,towerY,bb,k,u,travel,true);
    for(const a of [ramp,far]){
      for(const i of [-1,1]){
        let xx=a+i*k*.32;
        line(xx,towerY+k*.26,xx,base+dep,'#0c2536',k*.029);
        line(xx+k*.012,towerY+k*.26,xx+k*.012,base+dep,'#d3c7a9',k*.01)
      }
    }
    // 水槽远侧，承船厢底梁，移动齿轮
    rect(L,base-k*.09,R-L,dep+k*.1,'#1d4e5c');
    rect(L,base-k*.1,R-L,k*.025,'#f1c66b');
    rail(L,base-k*.094,R-L,Math.max(k*.103,4),'#e0cc9b');
    rect(L,y,R-L,dep+rise+1,grad(0,y,0,base+dep,'#80ece0','#0a91b0','#0c5977'));
    const caissonH=clamp(k*.19,8,20);
    rect(L-1,base+dep,R-L+2,caissonH+3,'#153747');
    girder(L,base+dep+1,R-L,caissonH,'#8ba49c','#f1e0b7',caissonH*1.75);
    rect(L,base+dep+caissonH,R-L,Math.max(3,k*.055),'#143340');
    rect(L,base+dep+caissonH,R-L,Math.max(1.5,k*.016),'#c47627');
    for(const a of [ramp,far]){
      rect(a-k*.25,base+dep-k*.14,k*.50,k*.41,'#163748');
      stripes(a-k*.24,base+dep+k*.2,k*.48,k*.063);
      gear(a,base+dep+k*.046,k*.17,u*travel/k*5)
    }
    if(u>.02){
      const faded=Math.min(1,u*6);
      ctx.globalAlpha=faded;stripes(L-3,low-2,7,dep+6);ctx.globalAlpha=1;
    }
    if(s.exit<1){
      shadow(sw,shipX,shipY+4);vessel(shipX,shipY,sw,s);
      const surfaceY=y;
      inside(shipX-sw*.56,surfaceY,sw*1.15,dep*.93);
      rect(shipX-sw*.52,surfaceY,sw*1.1,dep*.9,grad(0,surfaceY,0,surfaceY+dep*.9,'#168daaad','#08748d62','#118ba400'));
      for(let i=0;i<29;i++){
        const px=shipX+sw*((.073*i-t*.018+5)%1-.48),py=surfaceY+((i*17.7)%dep)*.46;
        rect(px,py,sw*.057,Math.max(1,k*.013),i%3===0?'#b3ede78c':'#042a3f4c')
      }
      ctx.restore()
    }
    line(L,y+1,R,y+1,'#c7f9e7',2.1);
    // 船艏白浪
    if((moving==='enter'||moving==='leave')&&s.exit<1){
      for(let i=0;i<38;i++){
        const z=(t*.98+i*.133)%1;
        oval(shipX+sw*(.46-z*.88),y+1+sin(PI*z)*sin(i*65.33)*4+sin(z*PI)*3,3+sin(i)*2,1.35,'#fff9daab')
      }
    }
    gearGate(R-k*.03,base,dep,k,1-s.upgate,true);
    gearGate(L+k*.03,base,dep,k,s.gate,false);
    
    if(u<.02){
      const isOpen=s.gate<.35;
      rect(L-k*.048,base-k*.32,3,k*.22,'#1f3748');
      const beaconX=L-k*.048+1;
      rect(beaconX-k*.06,base-k*.37,k*.12,k*.16,'#143340');
      lights(beaconX,base-k*.29,k*.043,isOpen?'#53ffad':'#ffc441');
    }
    const canLoad=s.on<s.box&&s.exit===0;
    const hangAt=!canLoad||s.liftCable?mix(top+k*.7,shipY-sw*.1575,s.hook):hookY;
    crane(W-k*.32,craneY,craneX,hangAt,sw,high,s.parcel,hasParcel,k);
    const mW=clamp(W*.042,phone?34:42,70);
    const aX=Math.min(W-mW*.5-2,R+(W-R)*.54);
    const mark=base+1;const mH=clamp(k*.28,20,32);
    rect(aX-mW*.5,mark-mH*.5,mW,mH,'#143447');
    rect(aX-mW*.5,mark-mH*.5,mW,2,'#fdba35');
    txt(Math.round(s.height)+' 米',aX,mark+1,clamp(W*.0105,phone?11:12,17),'#fff2c4');
    if(u<.73&&travel>72){
      const mw=clamp(W*.047,phone?39:52,84);
      const tx=clamp(aX,5+mw*.5,W-4-mw*.5);
      rect(tx-mw*.5,high-mH-4,mw,mH,'#133145e8');
      txt('113 米',tx,high-mH*.5-4,clamp(W*.0104,phone?11:12,16),'#fff');
    }
    const fraction=clamp((shipX+sw*.5-L)/sw)-clamp((shipX+sw*.5-R)/sw);
    const flowEnter=moving==='enter'&&fraction>0&&fraction<1,flowLoad=moving==='cargo'&&s.gate<.5&&s.progress>.36&&s.progress<.88;
    if(flowEnter||flowLoad)current(L,base+dep*.28,k,-1,Math.min(W*.27,sw*.79));
    if(moving==='leave'&&fraction<1&&fraction>0)current(R,base+dep*.38,k,-1,Math.min(sw*.67,W*.25));
    if(moving==='draw'||(!moving&&s.phase==='pump'&&s.pump>0)){
      const a=L+(R-L)*.19;
      ctx.beginPath();ctx.moveTo(a,base+dep*.5);ctx.lineTo(a,base-k*.41);ctx.lineTo(L-k*.21,base-k*.41);ctx.lineTo(L-k*.21,base);
      ctx.strokeStyle='#003246';ctx.lineWidth=Math.max(5,k*.084);ctx.stroke();
      ctx.strokeStyle='#72e6ef';ctx.lineWidth=Math.max(2,k*.032);ctx.stroke();
      if(moving==='draw')current(L,base-k*.48,k,-1,k)
    }
    const haze=grad(0,H-margin*.34,0,H,'#0a344300','#0a3443e0','#0a3443');
    rect(0,H-margin*.34,W,margin*.34,haze);
    setTag(0,shipX,shipY-sw*.38-9,s.entry<.12?'货船 '+fmt(s.ship)+' 吨':'');
    const hasInfo=canLoad&&!s.liftCable&&s.parcel>0&&s.hook<.08;
    setTag(1,craneX,hookY-sw*.15-9,hasInfo?'货箱 '+fmt(s.parcel)+' 吨':'');
    setTag(2,Math.max(47,L+k*.08),base+dep+caissonH+9,!short&&u===0&&margin-dep-caissonH>33?(s.gate<.5?'厢门开':'厢门关'):'',true);
    let msg='';
    if(flowEnter)msg='水流出船厢';
    else if(flowLoad)msg='水又流出去了';
    else if(moving==='cargo'&&s.gate===1&&s.progress>.43)msg='水留在厢里';
    else if(s.phase==='choose'&&!moving)msg='流出 '+fmt(s.ship)+' 吨水';
    else if(s.phase==='pump'&&!moving)msg=s.late===s.pump?'已经平衡':s.late>s.pump?'还重 '+fmt(s.late-s.pump)+' 吨':'轻了 '+fmt(s.pump-s.late)+' 吨';
    else if(moving==='lift'||(s.phase==='lift'&&s.height>0))msg='配重下降';
    else if(s.phase==='top'&&!moving)msg='已到上游';
    else if(s.phase==='finish')msg='货船已出厢';
    let ex=phone?Math.max(L*.85,62):L*.52,ey=low-Math.max(sw*.22,45);
    if(msg==='配重下降'){ex=ramp;ey=top+k*.28+travel*u;if(u<.18)msg=''}
    if(msg==='已到上游'){ex=phone?C:L*.49;ey=phone?Math.min(low+dep*.72,high+dep+caissonH+60):(high+low)*.5}
    if(s.phase==='finish'){ex=C;ey=high+(low-high)*.68}
    if((moving==='enter'&&s.entry<.54)||moving==='cargo'&&H<310&&s.progress<.58)msg='';
    if(phone&&msg==='配重下降'&&ey<185)msg='';
    if(phone&&s.phase==='choose'&&!moving){ex=Math.max(59,L*.85);ey=low-sw*.395-3}
    if(phone&&ex===C&&ey<174)msg='';
    if(phone&&s.phase==='pump'&&!moving)ey=low-sw*.39-3;
    setTag(3,ex,ey,msg);
    const tankTitle=(!moving&&s.entry===0)?'承船厢':'';
    if(tankTitle!==tank.textContent)tank.textContent=tankTitle;
    if(tankTitle){tank.style.left=C+'px';tank.style.top=(y+dep*.51)+'px';}
    return clamp(fraction);
  }
  return {paint};
}

