/* Layered paper, ink and foil. Decoration is drawn in the coordinates of
   the actual paper, so a mark at the brim stays there throughout the roll. */
window.HatArt=(()=>{
 'use strict';
 const {PI,TAU,clamp}=HatMath,{cos,sin,min,max,round}=Math;
 const gold='#ffce66',ice='#77ffe1',white='#fff7de',ink='#101831';
 const {path,fill,line,rect,disk,glow,ramp,text}=ChalkArt;
 function seed(n){return ()=>((n=Math.imul(n,1664525)+1013904223>>>0)/4294967296)}
 const ring=(x,y,r,n=32)=>Array.from({length:n},(_,i)=>[x+r*sin(i*TAU/n),y+r*cos(i*TAU/n)]);
 function stroke(c,pts,col,l=1,dash=[]){
   c.save();c.lineJoin=c.lineCap='round';c.setLineDash(dash);line(c,pts,col,l);c.restore()
 }
 function label(c,t,x,y,fs,fg=white,bg='#0a1633ea'){
   c.save();c.font='650 '+fs+'px "Noto Sans CJK SC", sans-serif';
   const w=c.measureText(t).width+1.45*fs;
   c.fillStyle=bg;c.beginPath();c.roundRect(x-w/2,y-fs,w,fs*2,fs*.6);c.fill();
   text(c,t,x,y,fs,fg);c.restore()
 }
 function board(canvas,W,H,area){
   const c=Gallery.ctx(canvas,W,H),{x,y,w,h,wide}=area,rad=min(w,h*1.08),r=rad*.488;
   const rand=seed(759);
   rect(c,0,0,W,H,ramp(c,0,0,W,H,'#080f26','#172955','#191c3c','#0b1327'));
   glow(c,x,y,rad*.98,'#416abbaa');glow(c,x+r*.66,y+r*.62,r*1.34,'#995bcb66');
   glow(c,x-r*.78,y-r*.66,r*1.07,'#1cafd943');
   for(let i=0;i<125;i++){
     let a=rand()*W,b=rand()*H,u=rand()*1.35+.18;
     disk(c,a,b,u,rand()<.55?'#f1fbff60':'#f8cd805a');
     if(u>1.45){glow(c,a,b,u*15,'#bfceff40');line(c,[[a-5,b],[a+5,b]],'#ffffe56a');line(c,[[a,b-5],[a,b+5]],'#ffffe56a')}
   }
   c.save();c.translate(x,y);
   for(let k of [1,1.09,1.36]){
     c.beginPath();c.arc(0,0,r*k,0,TAU);c.strokeStyle=k===1.09?'#fadaac45':'#c6e2ff24';c.stroke()
   }
   for(let k=0;k<180;k++){
     const t=k*PI/90;
     const at=R=>[R*cos(t),R*sin(t)];
     line(c,[at(r*1.09),at(r*1.09-(k%5?3:10))],k%5?'#e8deff35':'#f4dfaf7d',k%5?1:1.4)
   }
   for(let k=0;k<30;k++){
     const t=rand()*TAU,R=r*(1+rand()*.89);
     const col=['#fbb777','#889aff','#fa8695','#76efea'][k%4];
     c.save();c.translate(cos(t)*R,sin(t)*R);c.rotate(rand()*TAU);
     c.globalAlpha=.28+rand()*.49;const a=clamp(rad/445,.63,1.32)*(1+rand()*.52);
     c.scale(a,a);if(k%3===0){
       fill(c,[[0,1],[2,-2],[3,-9],[5,-4],[4,0],[2,5]],col)
     }else if(k%3===1){
       rect(c,-1,-4,3,10,col)
     }else{
       fill(c,[[0,-7],[1,0],[5,1],[1,2],[0,7],[-1,2],[-5,1],[-1,0]],col)
     }
     c.restore()
   }
   c.restore();
   const floor=y+h*.485;
   rect(c,0,floor,W,H-floor,ramp(c,0,floor,0,H,'#56669b35','#273555','#091631','#091120'));
   line(c,[[0,floor],[W,floor]],'#d3ddff1f',1);
   for(let i=0;i<30;i++){
     const a=rand()*W,b=floor+rand()*85;
     line(c,[[a,b],[a+45+rand()*120,b]],'#bdc9f413',rand()*2)
   }
   rect(c,0,0,W,H,ramp(c,0,0,0,H,'#070d20bf','#09143100','#040f2200','#081227df'));
   if(wide)rect(c,0,0,W*.59,H,ramp(c,0,0,W*.59,0,'#071225fb','#0a1831b8','#07172f00'))
 }
 function pom(c,x,y,r){
   const rand=seed(122);
   c.save();c.translate(x,y);c.scale(r,r);
   glow(c,0,0,1.8,'#ffac5375');
   const g=c.createRadialGradient(-.3,-.4,.1,.03,0,1);
   g.addColorStop(0,'#ffffdd');g.addColorStop(.42,'#ffe8a1');g.addColorStop(.77,'#ffa148');g.addColorStop(1,'#ae3e4a');
   disk(c,0,0,.95,g);
   for(let i=0;i<340;i++){
     const a=rand()*TAU,d=Math.sqrt(rand())*.83,l=.13+rand()*.24;
     const p=(t,z)=>[cos(t)*z,sin(t)*z];
     const q=sin(a+.75)*d;
     line(c,[p(a,d),p(a+.13,d+l*.55),p(a-.05,d+l)],q>.28?'#fe9145a8':q<-.28?'#fff6caab':i%2?'#ffc460ba':'#fff3b990',.017+rand()*.027)
   }
   c.restore()
 }
 function shears(c,a,b,point,r){
   const [x,y]=point;
   glow(c,x,y,r*1.8,'#e5995268');disk(c,x,y,r,ink,white,1.6);
   c.save();c.translate(x,y);c.rotate(Math.atan2(b[1]-a[1],b[0]-a[0]));c.scale(r/21,r/21);
   for(const p of [1,-1]){
     disk(c,-8,p*5,4,null,gold,2.25);line(c,[[-5,p*2],[12,-p*5]],white,2.4)
   }
   disk(c,0,0,1.7,gold);c.restore()
 }
 function paper(c,a,b,face,P,L,f,inner,plain){
   const rim=(r,A=a,B=b,n=max(2,Math.ceil((B-A)*78)))=>Array.from({length:n+1},(_,i)=>P(A+(B-A)*i/n,r));
   const band=(u,v,col)=>fill(c,[...rim(v),...rim(u).reverse()],col);
   const apex=P(0,0),outline=[apex,...rim(1),apex];
   const full=[P(0,.4),P(.4,.9),P(-.7,.75)];
   const cx=apex[0],cy=apex[1],z=max(10,L*f*2);
   const blue=ramp(c,cx,cy-L*.12,cx+L*.08,cy+L,'#18235b','#5d45bd','#3169ca','#143375','#1b2255');
   const beige=ramp(c,cx,cy-L*.45,cx+L*.35,cy+L,'#70466a','#d39c89','#f3c596','#ab6574');
   fill(c,outline,inner?beige:blue);
   c.save();path(c,outline,true);c.clip();
   if(!inner){
     const foil=ramp(c,cx-z,cy,cx+z,cy+z*.18,'#f28436','#ffed8e','#ffc14e','#fff4b4','#e47736');
     if(!plain){
       const rand=seed(41);
       for(let i=0;i<200;i++){
         const t=rand()*2-1,r=.07+rand()*.91;
         if(t<a||t>b)continue;
         const pt=P(t,r);disk(c,...pt,L*(.0005+rand()*.002),i%3?'#c9f0ff8c':'#ffdb87af')
       }
       for(let k=0;k<16;k++){
         const t=k/8-1;
         if(t+.12<a||t>b)continue;
         fill(c,[P(t,.56),P(t+.08,.56),P(t+.14,.96),P(t+.13,.96)],'#abedff18')
       }
       // Local foil shapes are mapped to polar paper coordinates before curling.
       function motif(t,r,size,points,colour,offset=0,ratio=.44){
         if(t<a-.24||t>b+.24)return;
         const q=[];
         for(let i=0;i<2*points;i++){
           const u=offset+PI*i/points,v=(i%2?ratio:1)*size;
           const dx=v*sin(u),dy=r-v*cos(u);
           q.push(P(t+Math.atan2(dx,dy)/(f*PI),Math.hypot(dx,dy)))
         }
         fill(c,q,colour)
       }
       for(const i of [-1,0,1]){
         const mid=i*.66;
         for(let j=0;j<11;j++){
           const u=mid+(rand()-.5)*.57,v=.16+rand()*.56;
           if(Math.abs(u-mid)<.15&&Math.abs(v-.55)<.16)continue;
           motif(u,v,.011+rand()*.016,4,j%2?white:foil,.25, .25)
         }
         const rad=min(.155,f*.43);
         motif(mid,.55,rad*1.09,5,'#132361',i*.12);
         motif(mid,.542,rad*1.045,5,white,i*.12);
         motif(mid,.542,rad*.95,5,foil,i*.12);
         motif(mid,.542,rad*.64,5,'#ed7b39',i*.12);
         motif(mid,.531,rad*.59,5,'#fff5b8',i*.12);
         for(const k of [-1,1]){
           motif(mid+k*.214,.642,.036,4,'#ffd269',.25,.25);
           motif(mid+k*.206,.445,.018,4,white,.12,.25)
         }
       }
       band(.145,.195,foil);band(.208,.228,'#ff7965');band(.239,.246,white);
       for(const r of [.739,.756,.90,.969])stroke(c,rim(r),foil,max(1,.007*L));
       band(.77,.887,'#ee6159');band(.777,.796,'#ff9872');
       const step=2/22;
       for(let i=0;i<22;i++){
         const t=i*step-1;
         if(t+.12<a||t>b)continue;
         fill(c,[P(t,.774),P(t+step,.774),P(t+step*.5,.871)],i%2?'#fff0bd':'#5be2d4');
         motif(t,.854,.013,4,white,0,.38)
       }
       band(.89,.914,foil);band(.953,.97,'#ff9072');band(.97,1,foil)
     }else{
       band(.91,.97,foil);
       for(let k=0;k<12;k++){const t=k/6-.98;if(t>=a&&t<=b)disk(c,...P(t,.8),L*.008,white)}
     }
   }else{
     for(let i=0;i<15;i++)stroke(c,rim(.95-i*.06),'#74363e20',.9);
     band(.935,.98,'#ffe1bf80')
   }
   const shading=ramp(c,cx-z*.61,cy,cx+z*.58,cy,'#030b37af','#0412356e','#baaaff1e','#fff9c930','#1e216022','#09133775','#020c2dab');
   c.globalAlpha=1-.83*face;fill(c,outline,shading);
   c.restore();stroke(c,outline,'#fff0cbba',1)
 }
 return {white,gold,ice,ink,board,pom,shears,paper,label,stroke,ring}
})();
