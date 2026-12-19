// Campaign director for 苍穹行动. Terrain, formations, warning windows and flight paths.
(function(root){
'use strict';
const TAU=Math.PI*2, clamp=(v,min,max)=>Math.max(min,Math.min(max,v)),pad=n=>String(n).padStart(2,'0');
const areas=[
 ['破晓跑道','边境机场','sun','pair',0,'scramble','先清掉迎面来袭的截击机，再穿越跑道信标。'],
 ['珊瑚海','南部岛链','spray','flak',1,'convoy','掩护补给船，避开海面炮火，接住空投。'],
 ['赤岩峡谷','河谷低空','sand','pass',0,'cross','从崖壁间突围，追上僚机，击落无人机。'],
 ['风暴之眼','台风外环','rain','storm',2,'rescue','躲开预警闪电，突破风墙，飞抵救援信标。'],
 ['地球弧光','近地轨道','stars','laser',6,'ace','横移避开轨道炮，在倒计时内拦截指挥机。'],
 ['熔岩裂谷','火山口','ash','meteor',5,'cross','击碎火山弹，拦住低空掠过的敌军编队。'],
 ['极光冰湾','北极前哨','snow','pulse',1,'stealth','根据雷达的红色标记，追击隐身飞行器。'],
 ['落日大桥','海峡航道','sun','pass',4,'convoy','守住大桥，绕过桥塔，飞向会合点。'],
 ['碎星带','深空矿区','stars','rock',5,'mine','用主炮打碎陨石，在碎片间歼灭伏兵。'],
 ['月背基地','静海上空','stars','flak',7,'ace','避开月面防空火力，抢在信号关闭前歼敌。'],
 ['沙海遗迹','沙丘腹地','sand','wind',3,'stealth','沙暴会改变航向，跟踪敌机留下的红色尾迹。'],
 ['航母防线','东部舰队','spray','flak',3,'convoy','守住甲板防线，拦截轰炸机，接回补给。'],
 ['冰川隧道','蓝冰裂隙','ice','pass',0,'cross','切入冰洞窄口，用快速装填的导弹追击。'],
 ['霓虹天际','城市夜航','drizzle','laser',2,'cross','在两座高楼间游走，躲开移动光束。'],
 ['星环暗面','外环轨道','stars','rock',6,'ace','清理环带碎片，冲破旗舰的交叉弹幕。'],
 ['钢铁机库','弹射轨道','sparks','pass',4,'scramble','穿过机械闸门，带领僚机冲出机库。'],
 ['悬瀑群岛','雨林河道','mist','flak',2,'rescue','躲开瀑布后的伏击，接通临时护盾。'],
 ['雾港吊桥','集装箱港','mist','mine',3,'convoy','守住港口，击毁浮雷，护送物资转运。'],
 ['峡湾大坝','泄洪区','spray','storm',7,'ace','闪开电弧，在援军会合前截击指挥机。'],
 ['雪山垭口','山脊航道','snow','wind',1,'rescue','逆着山风修正航向，带队穿越雪线。'],
 ['烈焰油田','外海平台','ash','meteor',3,'convoy','保护燃油平台，避开爆燃碎片，召回僚机。'],
 ['沉船海湾','残骸禁区','drizzle','mine',5,'mine','引爆漂雷，拦截从残骸后冲出的敌机。'],
 ['镜阵荒原','聚光塔群','sun','laser',2,'stealth','追踪隐形编队，闪开聚光塔的灼热光束。'],
 ['雷云之巅','平流层','rain','storm',6,'ace','在雷暴中突进，趁追踪电量耗尽前拦截。'],
 ['日蚀要塞','跃迁核心','stars','eclipse',8,'ace','带领双僚机突破护航机群，击毁跃迁母舰。']
].map(([name,zone,air,hazard,unit,mode,tip],i)=>({i,name,zone,air,hazard,unit,mode,tip,
 url:i===23?'./assets-ch5/art-a9dd761dc38e.jpg':'./air/'+pad(i+1)+'.webp'}));
const order={scramble:'紧急升空',convoy:'守卫防线',cross:'交叉突袭',rescue:'突围救援',ace:'指挥机战',stealth:'雷达追踪',mine:'清障突围'};
const pilot=[['玄隼','双炮 · 均衡',-1],['霜翼','散射 · 清场',1],['蓝锋','重炮 · 贯穿',4]];
const cache=new Map(),fleet=new Image();fleet.src='./air/fleet.webp';
const frames=[[49,16,338,322],[451,18,351,320],[859,19,366,319],[0,408,453,261],[473,346,307,333],[835,354,418,322],[18,705,371,511],[394,704,454,506],[850,685,404,553]];
function load(i){
 const r=areas[i];if(!r)return null;
 if(!cache.has(i)){let img=new Image();img.decoding='async';img.src=r.url;cache.set(i,img)}
 return cache.get(i);
}
function valid(img){return img&&img.complete&&img.naturalWidth>0}
function hull(c,idx,x,y,w,h,angle,alpha=1){
 if(!valid(fleet)||idx<0)return false;
 c.save();c.translate(x,y);c.rotate(angle);c.globalAlpha=alpha;
 c.drawImage(fleet,...frames[idx],-w/2,-h/2,w,h);c.restore();return true;
}
function info(i){return areas[i]||areas[0]}
function initial(i,m){
 const s=info(i),guard=s.mode==='convoy',first=i===0;
 const kills=first?3:s.mode==='ace'?3:guard?4:3+((i+1)%2);
 return {code:m.code,name:s.name,front:true,params:{},fuel:110,burn:.7,par:22,storm:false,
   obj:{killTotal:kills},drone:{start:0,every:first?2.15:2.35,max:5},
   intro: first?'拖动战机 · 自动开火':guard?'守住底线 · 不让敌机突破':s.mode==='stealth'?'红框会标出隐形机':s.mode==='mine'?'击碎障碍 · 拦截敌机':'迎击先遣编队'};
}
function equip(g,i,p){
 const s=info(i);load(i);
 g.zone=s;g.pilot=p;g.events=[];g.nextRisk=g.m.front?2.5:3.3;g.raid=0;g.moved=0;
 g.defense=g.m.front&&s.mode==='convoy'?4:null;
 g.skyTime=0;g.wave=0;
 if(!g.m.front){
   if(i===0){g.m.drone={start:1.1,every:3.6,max:3};g.droneNext=1.1;g.obj.killTotal=2;}
   if(i===1||i===3)g.obj.killTotal=2;
 }
}
function mob(g,e,W,H){
 const s=g.zone,n=g.raid++,side=n%2===0?1:-1;
 const type=(s.unit>=6?[5,0,1,3][(s.i+n)%4]:n%4===3?(s.unit+1)%6:s.unit);
 e.kind=type;e.number=n;e.side=side;e.theta=0;e.fade=1;
 e.x0=e.x=W*(s.i===0&&n===0?.5:n%3===2?.5:side>0?.24:.76);
 e.y=g.m.front&&n<2?H*(n===0?.19:.08):-e.h;
 e.ph=n%2?1.55:-1.55;
 e.path=s.mode==='cross'?'cut':type===2?'hover':s.mode==='stealth'?'cloak':type===3?'heavy':type===5?'rush':n%3===0?'swerve':'chase';
 e.vy=H*(type===3?.112:type===2?.145:type===5?.177:.153);
 e.w=clamp(H*.080,42,76)*(type===3?1.32:1);e.h=e.w*(type===3?.62:type===4?1.03:.91);
 e.r=e.w*.41;e.hp=type===3?5:type===2?4:3;
 e.fireCd=1.26+.18*(n%3);
 if(s.i===0&&n===0){e.vy=H*.12;e.path='first'}
}
function move(g,e,dt,W,H){
 let t=e.t,x=e.x,y=e.y,r=(e.side===1?1:-1),rad=.1*W;
 switch(e.path){
 case 'cut':e.y+=e.vy*dt*.9;e.x=e.x0+r*W*(.25-.31*Math.cos(1.55*t));break;
 case 'hover':e.y+=e.vy*dt*(e.y>H*.26&&t<4?.14:1);e.x=e.x0+r*rad*(.62+Math.sin(t*1.55));break;
 case 'heavy':e.y+=e.vy*dt;e.x=e.x0+r*rad*(.6+Math.sin(t*.89));break;
 case 'cloak':e.y+=e.vy*dt*.91;e.x=e.x0+r*rad*1.45*Math.sin(t*1.44);e.fade=.19+.81*Math.min(1,Math.max(0,Math.sin(t*2.55)+.56));break;
 case 'rush':e.y+=e.vy*dt*(t<1.5?.7:1.15);e.x=e.x0+r*rad*(1-Math.cos(t*1.83));break;
 case 'first':e.y+=e.vy*dt;break;
 case 'chase':e.y+=e.vy*dt;e.x+=clamp(g.jx-e.x,-.11*W,.11*W)*dt*.72;break;
 default:e.y+=e.vy*dt;e.x=e.x0+Math.sin(t*1.52)*rad;
 }
 e.x=clamp(e.x,24,W-24);e.theta+=(clamp(-Math.atan2(e.x-x,Math.max(.1,e.y-y)),-.61,.61)-e.theta)*Math.min(1,dt*8);
}
function front(g,dt,W,H,helpers){
 if(!g.zone||g.finished)return;
 const {hurt,spark,boom,say,warn}=helpers,s=g.zone;
 g.skyTime+=dt;
 if(s.hazard==='wind'){
   let wind=Math.sin(g.t*.87+1)*Math.min(W*.066,48)*dt;
   g.tx=clamp(g.tx+wind,25,W-25);
 }
 const risk=s.hazard==='eclipse'?(g.boss?.rage?'laser':'rock'):s.hazard;
 if(g.t>=g.nextRisk){
   const q={kind:risk,t:0,x:g.jx,y:g.jy,salt:g.wave++,hit:false},boss=!!g.boss;
   g.nextRisk=g.t+(boss?5.7:4.35);
   if(['flak','laser','storm'].includes(risk)){
     q.warn=boss?1.8:1.55;q.r=risk==='flak'?clamp(W*.16,48,84):clamp(W*.085,28,52);
     g.events.push(q);warn();
   }else if(['rock','meteor','mine'].includes(risk)){
     const left=q.salt%2===0;
     q.x=clamp(g.jx+W*(left?-.09:.09),38,W-38);q.y=-36;
     q.vx=left?13:-13;q.hp=risk==='mine'?1:2;q.r=Math.min(32,W*.07);g.events.push(q);
     g.nextRisk=g.t+(boss?3.85:2.75);
   }else if(risk==='pass'){
     q.x=W*(q.salt%2?.61:.39);q.gap=clamp(W*.31,88,240);q.y=-30;
     g.events.push(q);g.nextRisk=g.t+5.1;
   }
 }
 for(let i=g.events.length-1;i>=0;i--){
   let e=g.events[i];e.t+=dt;let drop=false;
   if(e.warn){
     const on=e.t>=e.warn;
     if(on&&!e.hit){
       const dx=g.jx-e.x;
       if((e.kind==='flak'?Math.hypot(dx,g.jy-e.y):Math.abs(dx))<e.r){
         hurt(14);e.hit=true;
       }
     }
     if(on&&!e.fired){e.fired=true;spark(e.x,e.y,'255,163,87',18,130)}
     drop=e.t>=e.warn+.34;
   }else if(e.kind==='pass'){
     e.y+=dt*H*.205;
     if(!e.hit&&Math.abs(g.jy-e.y)<17&&Math.abs(g.jx-e.x)>e.gap){
       e.hit=true;hurt(13);say('从青色指示灯之间通过',1050);
     }
     drop=e.y>H+55;
   }else{
     e.y+=H*dt*(e.kind==='meteor'?.245:e.kind==='mine'?.14:.20);e.x+=e.vx*dt;
     for(let k=g.bolts.length-1;k>=0;k--){
       let b=g.bolts[k];if(Math.hypot(e.x-b.x,e.y-b.y)<e.r+4){
        g.bolts.splice(k,1);e.hp-=b.dmg;
        if(e.hp<=0){spark(e.x,e.y,'250,211,128',18,195);g.cleared=(g.cleared||0)+1;drop=true;break}
       }
     }
     if(!drop&&Math.hypot(g.jx-e.x,g.jy-e.y)<e.r+11){hurt(14);boom(e.x,e.y,.65,false);drop=true}
     if(e.y>H+60)drop=true;
   }
   if(drop)g.events.splice(i,1);
 }
}
function renderEvents(c,g,W,H){
 if(!g.zone)return;
 c.save();
 if(g.defense!=null){
  c.fillStyle='#0b243bc5';c.fillRect(0,H-27,W,27);c.fillStyle='#8bdfff';c.fillRect(0,H-28,W,1.5);
  c.font='600 12px sans-serif';c.textAlign='center';c.fillText('防线　'+'◆ '.repeat(Math.max(0,g.defense)),W/2,H-9);
 }
 for(const e of g.events){
   c.save();c.translate(e.x,e.y);
   if(e.warn){
    const dur=Math.min(1,e.t/e.warn),strike=dur===1;
    c.fillStyle=strike?'#ffd99698':'rgba(255,55,26,'+(.10+dur*.13)+')';
    c.lineWidth=strike?3:1.5;c.strokeStyle=strike?'#fffbd4':'#ff8462';
    if(e.kind==='flak'){
      c.beginPath();c.arc(0,0,e.r,0,TAU);c.fill();c.stroke();
      c.lineWidth=4;c.beginPath();c.arc(0,0,e.r*(1.55-.55*dur),-1.57,TAU*dur-1.57);c.stroke();
      if(!strike){c.fillStyle='#fff';c.font='bold 19px sans-serif';c.textAlign='center';c.fillText('!',0,-e.r-8)}
    }else{
      c.fillRect(-e.r,-H,2*e.r,H*2);c.strokeRect(-e.r,-H,2*e.r,H*2);
      if(strike){
        c.strokeStyle='#fffbd4';c.shadowColor='#ffd85c';c.shadowBlur=12;c.lineWidth=5;
        c.beginPath();c.moveTo(0,-H);
        for(let y=-H;y<H;y+=22)c.lineTo(e.kind==='storm'?Math.sin(y*8.28+g.t*49)*e.r*.86:0,y);c.stroke();
      }else{
        c.fillStyle='#ff6b42';
        for(let j=0;j<10;j++){let y=H*(j*.115)-e.y;c.fillRect(-2,y,4,12)}
        c.fillStyle='#fff';c.font='bold 13px sans-serif';c.textAlign='center';c.shadowColor='#420000';c.shadowBlur=4;
        c.fillText('快躲开',0,H*.29-e.y);
      }
    }
   }else if(e.kind==='pass'){
    for(let side of [-1,1]){
      c.save();c.scale(side,1);c.translate(e.gap,0);
      let w=W;
      const col=c.createLinearGradient(0,-11,0,11);
      col.addColorStop(0,'#d79968');col.addColorStop(.25,'#463527');col.addColorStop(1,'#121b26');
      c.fillStyle=col;c.fillRect(0,-11,w,22);
      c.fillStyle='#ffc375';for(let i=10;i<w;i+=22)c.fillRect(i,-3,12,5);
      c.fillStyle='#b8fff5';c.shadowColor='#58e6ef';c.shadowBlur=12;c.fillRect(-4,-18,7,36);c.restore();
    }
    c.setLineDash([5,7]);c.strokeStyle='#83ffe6aa';c.beginPath();c.moveTo(-e.gap,0);c.lineTo(e.gap,0);c.stroke();
   }else{
    const mine=e.kind==='mine',hot=e.kind==='meteor';
    c.rotate(e.t*.9);
    const r=e.r;
    let light=c.createRadialGradient(-r*.4,-r*.45,1,0,0,r);
    light.addColorStop(0,hot?'#fff4a8':mine?'#d4edff':'#bda68a');light.addColorStop(.65,hot?'#e4430e':mine?'#384556':'#625348');light.addColorStop(1,'#150f18');
    c.fillStyle=light;c.strokeStyle=hot?'#ff7134':'#e1c79b';c.lineWidth=1.5;
    c.beginPath();
    for(let j=0;j<16;j++){
      let a=j*TAU/16,k=mine?(j%2?.65:1):(.84+.16*Math.sin(j*14.38));
      c.lineTo(Math.sin(a)*k*r,Math.cos(a)*k*r);
    }
    c.closePath();c.fill();c.stroke();
    if(!mine){c.fillStyle='#190c104d';for(let j=0;j<7;j++){c.beginPath();c.arc(Math.sin(j*13)*r*.6,Math.cos(j*4)*r*.58,r*(.09+j*.013),0,TAU);c.fill()}}
    else{c.fillStyle='#ff5d36';c.shadowColor='#ff2121';c.shadowBlur=12;c.beginPath();c.arc(0,0,6,0,TAU);c.fill()}
   }
   c.restore();
 }
 c.restore();
}
// Flight deck and the in-flight renderer share art and load adjacent airspaces on demand.
let current=0,ship=0,open=false,menuReady=false,deck,board,bar,dropdown,onPick,missionBook,stageWidth;
const get=id=>document.getElementById(id);
try{ship=Number(localStorage.getItem('fw_c5_pilot'))||0;if(!pilot[ship])ship=0}catch{}
function showStrip(){
 const button=bar.children[current];if(!button)return;
 bar.scrollLeft=button.offsetLeft-(bar.clientWidth-button.offsetWidth)/2;
}
function select(i,move=true){
 current=(i+25)%25;const s=info(current);load(current);
 const m=missionBook[current];
 get('azWhere').textContent=s.name;
 get('azKind').textContent='行动 '+pad(current+1)+'　 /　'+order[s.mode];
 get('azPlan').textContent=s.tip;
 get('azSkill').textContent=m.name+'　·　'+m.skill;
 get('azRank').textContent=onPick(current)?.rank?'最佳 '+onPick(current).rank:'';
 get('azGo').textContent=onPick(current)?.rank?'再次出击　▸':'立即出击　▸';
 for(let el of [bar,board])Array.from(el.children).forEach((b,j)=>b.setAttribute('aria-pressed',j===current));
 if(move)showStrip();
}
function setShip(i){
 ship=i;
 get('azPilot').innerHTML='<b>'+pilot[i][0]+'　⌃</b><span>'+pilot[i][1]+'</span>';
 Array.from(dropdown.children).forEach((b,j)=>b.setAttribute('aria-pressed',i===j));
 dropdown.hidden=true;get('azPilot').setAttribute('aria-expanded','false');
 try{localStorage.setItem('fw_c5_pilot',ship)}catch{}
}
function overlay(isOn){
 get('azMap').hidden=!isOn;get('azDeck').hidden=isOn;
 dropdown.hidden=true;
 if(isOn){get('azMap').scrollTop=0;board.children[current].scrollIntoView({block:'nearest'})}
 else showStrip();
}
function closeMap(){
 if(!open)return false;
 if(!dropdown.hidden){dropdown.hidden=true;get('azPilot').setAttribute('aria-expanded','false');return true}
 if(!get('azMap').hidden){overlay(false);return true}
 return false;
}
function bind(events){
 deck=get('azDeck');bar=get('azStrip');board=get('azGrid');dropdown=get('azShips');
 get('azBalance').onclick=()=>get('gmBalance').click();get('azHall').onclick=events.hall;get('azPractice').onclick=events.practice;
 get('azGo').onclick=()=>events.launch(current);
 get('azPilot').onclick=()=>{dropdown.hidden=!dropdown.hidden;get('azPilot').setAttribute('aria-expanded',String(!dropdown.hidden))};
 get('azMore').onclick=()=>overlay(true);get('azClose').onclick=()=>overlay(false);
 get('azPrev').onclick=()=>select(current-1);get('azNext').onclick=()=>select(current+1);
 for(const [i,p] of pilot.entries()){
   const el=document.createElement('button');el.innerHTML='<b>'+p[0]+'</b><span>'+p[1]+'</span>';el.onclick=()=>setShip(i);dropdown.append(el);
 }
 let down;
 get('azGlass').onpointerdown=e=>{down=e.clientX};
 get('azGlass').onpointerup=e=>{
  if(down!==undefined&&Math.abs(e.clientX-down)>32)select(current+(e.clientX<down?1:-1));
  down=undefined;
 };
 for(let list of [bar,board])for(const s of areas){
   let b=document.createElement('button');b.type='button';b.dataset.area=String(s.i+1);
   b.innerHTML='<img loading="lazy" decoding="async" alt="" src="'+s.url+'"><i>'+pad(s.i+1)+'</i><b>'+s.name+'</b><small></small><em></em>';
   b.onclick=()=>{select(s.i);overlay(false)};list.append(b);
 }
 setShip(ship);
 window.addEventListener('resize',()=>{if(open)showStrip()});
 menuReady=true;
}
function menu(active,index,book,best,events){
 open=active;
 get('gMenu').classList.toggle('az-open',active);
 if(!active)return;
 if(!menuReady)bind(events);
 missionBook=book;onPick=best;
 let score=0;
 for(let s of areas){
    const rank=best(s.i)?.rank;if(rank)score++;
    for(let list of [bar,board]){
      let item=list.children[s.i];
      item.querySelector('em').textContent=rank||'';
      if(list===board)item.querySelector('small').textContent=book[s.i].skill;
    }
 }
 get('azDone').textContent=score+' / 25';
 select(index);overlay(false);requestAnimationFrame(showStrip);
}
function key(e){
 if(!open)return false;
 if(e.key==='Escape')return closeMap();
 if(!get('azMap').hidden||!dropdown.hidden)return false;
 if(['ArrowLeft','ArrowRight'].includes(e.key)){select(current+(e.key==='ArrowRight'?1:-1));return true}
 return false;
}
const airColors={snow:'#f4faff',ash:'#ffad54',mist:'#bceffc',stars:'#e1ebff',sparks:'#ffae55',ice:'#cafaff',sand:'#ffcf7d',spray:'#deffff',rain:'#afdbef',drizzle:'#a0dcff',sun:'#ffda8b'};
function scenery(c,W,H,g,time,art,preview){
 const s=preview?info(current):g.zone;
 const img=load(s.i),photo=valid(img)?img:art.sky;
 let t=preview?time:g.t,amount=preview?.55:g.jx/W,bank=preview?Math.sin(time*.51)*.065:g.bank;
 c.save();
 if(valid(photo)){
   let scale=Math.max(W/photo.naturalWidth,H/photo.naturalHeight)*1.08;
   let w=photo.naturalWidth*scale,h=photo.naturalHeight*scale;
   let px=(W-w)*(.5+.17*(amount-.5)+.032*Math.sin(t*.35));
   let py=(H-h)*(W/H>1.1?.365:.5)+(preview?Math.cos(t*.36)*.015:Math.sin(t*.52)*.008)*H;
   c.drawImage(photo,px,py,w,h);
 }else{c.fillStyle='#183250';c.fillRect(0,0,W,H)}
 const grad=c.createLinearGradient(0,0,0,H);
 grad.addColorStop(0,preview?'#030d1c97':'#030c1ecf');grad.addColorStop(.22,preview?'#070e1b05':'#07132036');
 grad.addColorStop(.55,preview?'#030a1550':'#030b195a');grad.addColorStop(1,preview?'#030910ed':'#040b1995');
 c.fillStyle=grad;c.fillRect(0,0,W,H);
 const air=s.air,rain=air==='rain'||air==='drizzle',space=air==='stars',dust=air==='sand';
 let offset=preview?t*.2:g.scroll/H;
 const moving=g?.boostOn?2:1;
 c.globalCompositeOperation='lighter';
 c.strokeStyle=c.fillStyle=airColors[air]||'#e1ebff';
 if(!rain){
  // Project particles moving along the flight axis. Velocity increases near the camera.
  const cx=W*(.5-bank*.11)+Math.cos(t*.38)*W*.02,cy=H*(space?.39:.31);
  for(let n=0;n<(space?110:air==='snow'?95:60);n++){
    let z=1-((n*.628015+offset*(.36+(n%3)*.22))%1),k=1/(1.5*z+.11);
    let x=cx+W*Math.sin(19.033*n)*.45*k,y=cy+H*Math.cos(81.733*n)*.39*k;
    if(x<0||x>W||y<0||y>H)continue;
    c.globalAlpha=(.09+.18*(1-z))*(preview?.68:1);
    let streak=(g?.boostOn?.07:.015)*k*(air==='sun'?.6:1);
    c.lineWidth=clamp(k*1.15,.8,air==='snow'?4:2);
    c.beginPath();c.moveTo(x,y);c.lineTo(x+(x-cx)*streak+(dust?18:0),y+(y-cy)*streak+1.3);c.stroke();
  }
 }
 if(rain||dust||air==='snow'||air==='ash'){
   for(let n=0;n<(rain?118:70);n++){
     let y=((n*.61803+offset*(.68+(n%4)*.49))%1)*H;
     let x=((n*.4362+32+Math.sin(t*.9+n)*.02+(dust?Math.sin(t*.32)*.6:0))%1)*W;
     c.globalAlpha=(n%4+1)*.105;
     if(rain||dust){c.lineWidth=.9;c.beginPath();c.moveTo(x,y);c.lineTo(x+(dust?34:-9),y+(dust?6:26));c.stroke()}
     else c.fillRect(x,y,1.5+(n%3),1.5+(n%3));
   }
 }
 // Runway or hangar lights approach in perspective.
 if(s.i===0||s.i===15){
   const vx=.5*W,vy=H*(s.i===0?.267:.39);
   for(let j=0;j<19;j++){
    let z=1/(.92+((j*.57-offset*2.2+11000)%10)),yy=vy+z*(H-vy);
    c.globalAlpha=Math.min(.72,z*.93);
    for(let side of [-1,1]){
      let x=vx+side*z*W*.426;
      c.fillStyle='#ffc670';c.fillRect(x,yy,2+z*4,1+z*4);
    }
   }
 }
 if(s.mode==='stealth'&&!preview){
   const r=t%3/3*Math.max(W,H);c.globalAlpha=.3*(1-t%3/3);
   c.lineWidth=1.5;c.beginPath();c.arc(g.jx,g.jy,r,0,TAU);c.stroke();
 }
 c.restore();
}
function theatre(c,W,H,t,art){
 scenery(c,W,H,null,t,art,true);
 const s=info(current);
 let skinny=W<770||W/H<1.16;
 const x=W*(skinny?.5:.666)+Math.sin(.9*t)*W*.024;
 const y=H*(skinny?.325:.39)+Math.sin(t*1.3)*5;
 const h=Math.min(H*(skinny?.212:.315),W*(skinny?.411:.246)),w=h*.785;
 function plane(px,py,k,roll,choice){
   c.save();c.translate(px,py);c.rotate(roll);c.scale(k,k);
   let fire=c.createLinearGradient(0,h*.33,0,h*.94);
   fire.addColorStop(0,'#a6e7ff');fire.addColorStop(.4,'#ff8734a9');fire.addColorStop(1,'#ff600000');
   c.fillStyle=fire;c.globalCompositeOperation='lighter';
   for(let sign of [-1,1]){
     let a=w*.112*sign;
     c.beginPath();c.moveTo(a-6,h*.35);c.lineTo(a+6,h*.35);c.lineTo(a,h*(.85+.07*Math.sin(t*14)));c.fill();
   }
   c.globalCompositeOperation='source-over';
   c.shadowColor='#02050ab8';c.shadowOffsetY=h*.13;c.shadowBlur=12;
   if(!hull(c,choice,0,0,w,h,0)&&valid(art.jet))c.drawImage(art.jet,-w/2,-h/2,w,h);
   c.restore();
 }
 for(let sign of [-1,1])plane(x+sign*w*1.01,y+h*(.20+Math.sin(t+sign)*.065),.42,sign*.085+Math.sin(t*.82)*.04,-1);
 plane(x,y,1,Math.sin(t*.85)*.072,pilot[ship][2]);
}
function shipSprite(c,w,h,alpha){
 return hull(c,pilot[ship][2],0,0,w,h,0,alpha);
}
function enemy(c,e,isBoss,g){
 let idx=isBoss?g.zone.unit:e.kind;
 if(!valid(fleet)||idx===undefined)return false;
 const w=isBoss?clamp(c.canvas.clientWidth*.2,150,240):e.w,h=isBoss?w*.89:e.h;
 const a=Math.PI+(isBoss?Math.cos(e.t*.92)*.10:e.theta||0);
 c.save();c.translate(e.x,e.y);
 c.shadowColor='rgba(0,0,0,.63)';c.shadowOffsetY=4;c.shadowBlur=5;
 hull(c,idx,0,0,w,h,a,e.fade??1);
 c.shadowBlur=0;c.shadowOffsetY=0;
 if(e.flash>0){
  c.globalCompositeOperation='lighter';hull(c,idx,0,0,w,h,a,Math.min(1,e.flash*5));c.globalCompositeOperation='source-over';
 }
 c.strokeStyle=isBoss?'#ffad74':'#ff7955';c.lineWidth=1.7;
 for(let i of [-1,1])for(let j of [-1,1]){
    c.beginPath();c.moveTo(i*w*.57,j*h*.34);c.lineTo(i*w*.57,j*h*.52);c.lineTo(i*w*.42,j*h*.52);c.stroke();
 }
 if(e.path==='hover'&&e.fireCd<.55){
   c.strokeStyle='#ff926488';c.setLineDash([5,6]);c.beginPath();c.moveTo(0,0);c.lineTo(g.jx-e.x,g.jy-e.y);c.stroke();
 }
 c.restore();return true;
}
root.FWAir={info,areas,mob,move,equip,front,initial,enemy,renderEvents,theatre,scenery,menu,key,closeMap,shipSprite,
  get selected(){return current},get open(){return open},get ship(){return ship},get ready(){return valid(fleet)}};
})(globalThis);
