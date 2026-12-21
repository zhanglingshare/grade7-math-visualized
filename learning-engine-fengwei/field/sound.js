// 烽火山河 · 本地合成。声音跟随战场的时钟，停战和后台不再调度。
const FieldAudio=(()=>{
 const key='fh_audio_enabled',button=document.getElementById('sound');
 let ac,bus,bed,source,filter,noise,enabled=true,id=-1,last=-1,pulse=-1,level=-1,blocked=false;
 try{enabled=localStorage.getItem(key)!=='0'}catch{}
 const kinds=['hoof','rain','siege','oar','forge','drum','wind','chain','drum','wheel','march','port','scroll','wood','leaf','hoof','stone','oar','chain','star'];
 function label(){
  const on=enabled&&ac?.state==='running';
  button.textContent=on?'声音 开':enabled?'开声音':'声音 关';
  button.setAttribute('aria-pressed',String(on));
  button.setAttribute('aria-label',on?'关闭战场声音':'开启战场声音');
 }
 function fade(g,v,sec=.04){g.gain.setTargetAtTime(v,ac.currentTime,sec)}
 function hush(stop){
  if(blocked===stop)return;blocked=stop;
  if(bus)fade(bus,stop?0:.84,.016);
 }
 function start(){
  if(!enabled)return;
  try{
   if(!ac){
    ac=new (window.AudioContext||window.webkitAudioContext)();
    bus=ac.createGain();bus.gain.value=blocked?0:.84;
    const limiter=ac.createDynamicsCompressor();limiter.threshold.value=-17;limiter.ratio.value=5;
    bus.connect(limiter).connect(ac.destination);
    noise=ac.createBuffer(1,3*ac.sampleRate,ac.sampleRate);
    const data=noise.getChannelData(0);
    for(let k=0;k<data.length;k++)data[k]=Math.random()*2-1;
    source=ac.createBufferSource();source.buffer=noise;source.loop=true;
    filter=ac.createBiquadFilter();filter.type='bandpass';filter.Q.value=.67;
    bed=ac.createGain();bed.gain.value=0;
    source.connect(filter).connect(bed).connect(bus);source.start();
    ac.onstatechange=label;
   }
   if(ac.state!=='running')ac.resume().then(label).catch(label);
   fade(bus,blocked?0:.84);label();
  }catch{button.textContent='无音频'}
 }
 function gesture(e){
  if(!enabled||ac?.state==='running'||e.target.closest?.('#sound,#townAudio'))return;
  start()
 }
 for(const ev of ['pointerdown','touchend','keydown','click'])document.addEventListener(ev,gesture,true);
 document.addEventListener('visibilitychange',()=>hush(document.hidden||paused||$('menu').open));
 button.onclick=()=>{
  enabled=!(enabled&&ac?.state==='running');
  try{localStorage.setItem(key,enabled?'1':'0')}catch{}
  if(enabled){start();bell(523,.14)}else if(ac){fade(bus,0,.01);ac.suspend().catch(()=>{})}
  label();
 };
 label();
 // All one-shots have bounded lifetimes. Noise starts at a random offset.
 function voice(type,f,end,len,vol,pan=0,delay=0,attack=.004){
  if(!enabled||!ac||blocked)return;
  const t=ac.currentTime+delay,g=ac.createGain(),air=type==='noise';
  let v=air?ac.createBufferSource():ac.createOscillator(),node=v;
  if(air){
   v.buffer=noise;node=ac.createBiquadFilter();node.type='bandpass';node.Q.value=.92;v.connect(node)
  }else v.type=type;
  node.frequency.setValueAtTime(f,t);node.frequency.exponentialRampToValueAtTime(end,t+len);
  g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+attack);
  g.gain.exponentialRampToValueAtTime(.00005,t+len);
  node.connect(g);
  if(pan&&ac.createStereoPanner){
   const p=ac.createStereoPanner();p.pan.value=Math.min(.95,Math.max(-.95,pan));g.connect(p).connect(bus)
  }else g.connect(bus);
  if(air)v.start(t,Math.random());else v.start(t);
  v.stop(t+len+.01)
 }
 const air=(...a)=>voice('noise',...a),note=(...a)=>voice('sine',...a);
 function drum(v=.27,p=0,t=0,hz=155){
  note(hz,54,.49,v,p,t);note(hz*1.54,94,.27,v*.56,p,t);air(780,155,.21,v*.65,p,t)
 }
 function bell(f,v,p=0,t=0){
  [1,2.03,3.72,5.46].forEach((n,i)=>note(f*n,f*n*.995,1.3/(1+i*.55),v/(1+i),p,t))
 }
 function wood(v,p,t=0){
  voice('triangle',380+Math.random()*60,120,.105,v,p,t);air(1480,460,.134,v*1.3,p,t)
 }
 function tick(r,active,time){
  if(!enabled||!ac||ac.state!=='running'||blocked)return;
  const k=kinds[r],sea=k==='oar'||k==='port',battle=mode==='fight'&&!City.active;
  if(id!==r||time<last){id=r;last=-1;pulse=-1;level=-1}
  if(level!==+active){
   level=+active;
   filter.frequency.setTargetAtTime(k==='rain'?2280:sea?690:k==='leaf'?1850:k==='forge'?450:265,ac.currentTime,.28);
   fade(bed,(active?1:.22)*(k==='rain'?.094:sea?.122:k==='scroll'||k==='star'?.044:.146),.2);
  }
  if(!active){last=time;return}
  const p=Math.sin(time*.83)*.57;
  const period=({hoof:r===0?1/(7.62*.222*2):1/3.34,rain:Math.PI/8,siege:.87,oar:2*Math.PI/3.24,forge:Math.PI/4,drum:.68,wind:1.61,chain:.81,wheel:.43,march:Math.PI/8,port:2*Math.PI/3.24,scroll:2.3,wood:.67,leaf:1.44,stone:1.14,star:1.94})[k];
  const n=Math.floor(time/period),side=n%2?.55:-.55;
  if(last<0||Math.floor(last/period)!==n){
   switch(k){
   case 'hoof':wood(.135,side);wood(.089,side,.097);note(138,71,.21,.118,side);air(440,160,.24,.12,side);break;
   case 'march':case 'rain':air(910,185,.26,.23,side);note(152,81,.16,.099,side);if(n%3===1)air(4340,2310,.11,.079,-side,.18);break;
   case 'oar':case 'port':air(1360,347,.92,.32,p,0,.092);air(2870,671,.76,.17,-p,.18,.12);wood(.07,p);if(k==='port'&&n%4===0)bell(462,.063,-p);break;
   case 'stone':case 'forge':wood(.13,side);air(3880,980,.19,.2,side);if(k==='forge')bell(739,.092,side);else drum(.14,side);break;
   case 'drum':drum(n%4?.17:.35,side);if(n%4===3)drum(.14,-side,.33,214);break;
   case 'chain':bell(831,.057,p);bell(1090,.041,p,.081);air(1410,330,.29,.125,p);break;
   case 'star':bell([392,523,587,784,659][n%5],.053,p);break;
   case 'leaf':case 'wind':case 'scroll':air(k==='wind'?570:2470,360,1.45,.18,p,0,.25);if(k==='wind')air(3420,1140,.14,.057,p);break;
   default:wood(.12,p);wood(.055,-p,.19);air(475,133,.46,.18,p);break
   }
  }
  const bar=Math.floor(time/(battle?1.5:3.2));
  if(bar!==pulse){
   pulse=bar;
   if(battle||['hoof','march','siege','drum'].includes(k))drum(battle?.29:.15,-p,.02,123);
   if(battle||bar%3===0){
    const f=[146.83,164.81,196,220,261.63][(r+bar)%5];
    voice('triangle',f*.97,f,1.85,battle?.129:.081,p,.07,.29);
    note(f*1.5,f*1.5,1.56,.042,-p,.21,.32)
   }
  }
  last=time
 }
 function fx(type,r=0,p=0){
  if(!enabled||!ac||blocked)return;
  const k=kinds[r],metal=['forge','chain','star'].includes(k),sea=k==='port'||k==='oar';
  if(type==='muster'){drum(.3,-.32,0,135);drum(.23,.36,.19,118);voice('triangle',169,222,.95,.121,0,.28,.12);return}
  if(type==='release'){
   if(r===69)for(let j=0;j<5;j++){wood(.15,j*.35-.7,j*.115);air(3600,479,.51,.266,j*.37-.78,j*.118)}
   if(r===22)for(let j=0;j<6;j++){wood(.14,.2,j*.136);bell(620-j*31,.044,-.23,j*.136)}
   if(r===19){air(300,1238,1.57,.5,.36,.14,.44);note(125,63,.82,.132,-.32)}
   return
  }
  if(type==='impact'){drum(.28,0,0,104);air(1150,259,.63,.32,.12);if(r===69)for(let j=0;j<4;j++)wood(.118,.64-.33*j,j*.095);return}
  if(type==='signal'){wood(.12,p);bell(392,.074,p,.048);return}
  if(type==='seal'){bell(523,.105,-.2);bell(784,.1,.24,.14);return}
  if(type==='slip'){wood(.14,.1);note(184,103,.32,.12,-.1);return}
  if(type==='drill'){
   if([9,19,72,89,93,99].includes(r)){air(1780,370,.66,.17,p);wood(.095,-p,.145);if(r===72)bell(622,.08,p)}
   else if([6,10,22,29,40,67,91].includes(r)){wood(.11,p);bell(361+r*3,.066,-p,.096);wood(.08,p,.21)}
   else if([26,31,42,71,78,86,87,88].includes(r)){drum(.23,p);wood(.08,-p,.089);if(r===87)air(3380,520,.32,.245,p)}
   else if([61,64,65,96,32].includes(r)){bell(392,.068,p);bell(523,.052,-p,.18)}
   else if([7,35,68,69,77].includes(r)){air(1170,277,.51,.17,p);wood(.096,p,.082);wood(.071,-p,.19)}
   else if([66,79,81,82,83,94,98,36].includes(r)){wood(.126,p);note(183,86,.29,.12,p);bell(613,.055,-p,.083)}
   else if(r===80){drum(.22,p);wood(.15,p,.09);wood(.085,-p,.2)}
   else if(r===75){wood(.12,p);bell(534,.083,p,.09);note(110,77,.53,.1,-p)}
   else if(r===100){bell(392,.084,p);bell(587,.059,-p,.22)}
   else if(r===85){wood(.13,p);bell(871,.082,-p,.027)}
   else if(r===90){air(1260,318,.61,.23,p);wood(.12,-p,.18)}
   else if(r===70||r===95){wood(.16,p);wood(.08,-p,.14);note(181,71,.26,.09,p)}
   else if([23,24,34].includes(r)){wood(.088,p);bell(r===34?647:857,.066,-p,.06);note(209,105,.17,.09,p)}
   else if([60,57].includes(r)){bell(1046,.064,p);bell(1397,.046,p,.09)}
   else if([56,59].includes(r)){air(1400,380,.55,.235,p);wood(.073,p,.23)}
   else if(r===30){air(1842,640,.51,.19,p);wood(.092,p,.14);wood(.066,-p,.21)}
   else if(r===33){drum(.2,p);wood(.1,p,.07);wood(.074,-p,.19)}
   else if(r===62){air(680,1690,.42,.13,p);note(296,518,.073,.052,p,.03);note(314,645,.104,.046,-p,.14)}
   else if(r===25||r===55){wood(.143,p);air(1521,356,.28,.146,-p,.05)}
   else if([50,47,5].includes(r)){wood(.143,p);wood(.11,p,.09);note(152,71,.18,.12,p);wood(.08,p,.225)}
   else if(r===13){wood(.2,p);note(198,96,.24,.15,-p);air(1540,420,.38,.16,p,.046)}
   else if([20,58].includes(r)){air(1560,381,.48,.22,p);wood(.072,-p,.14)}
   else if(r===21){wood(.17,p);bell(756,.066,-p,.02);wood(.1,p,.15)}
   else if(r===28){bell(873,.073,p,.028);bell(1230,.05,p,.105)}
   else if(r===63){air(460,1120,.23,.14,p);wood(.14,-p,.19)}
   else if([11,3,48].includes(r)){wood(.12,p);wood(.086,-p,.14);drum(.096,p)}
   else if([43,41].includes(r)){drum(.21,p);wood(.08,-p,.08)}
   else if([12,39].includes(r)){wood(.18,p);wood(.11,-p,.15)}
   else if([15,45,73].includes(r)){wood(.14,p);wood(.09,p,.073);note(138,85,.3,.085,-p)}
   else if(r===37||r===38){bell(r===38?1065:521,.08,p);wood(.13,p)}
   else if(r===44){air(2350,630,.42,.24,p);wood(.15,-p,.37)}
   else if(r===74){air(1050,415,.69,.27,p)}
   else if(r===8){note(261,294,.48,.08,p)}
   else if([16,17,18].includes(r)){air(1890,470,.56,.23,p);wood(.077,-p,.11)}
   else if([1,2,46].includes(r)){wood(.14,p);wood(.095,p,.095);note(152,81,.18,.12,p)}
   else if([14,51,52].includes(r)){wood(.14,p);bell(507,.046,p,.06)}
   else if(r===27){air(3520,750,.31,.38,p);wood(.29,-p,.22)}
   else if(r===92){bell(658,.12,p);bell(983,.048,-p,.12)}
   else if(r===97){air(1800,640,.23,.21,p);air(1430,490,.25,.19,p,.13)}
   else if(r===54){wood(.2,p);bell(914,.14,p,.027)}
   else if(r===76||r===53){drum(.26,p);wood(.15,p,.093);wood(.11,-p,.19)}
   else {air(1170,183,.27,.26,p);wood(.14,p,.069)}
   return
  }
  if(type==='tick'){wood(.11,p);return}
  if(type==='beat'){drum(.31,p*.51,0,194+p*67);bell([294,392,523][p+1],.08,p*.36);return}
  if(type==='string'){air(530,1540,.59,.078,0,0,.26);voice('triangle',89,250,.68,.036,0,0,.18);return}
  if(type==='cast'){
   if(k==='drum')drum(.32,p);
   else if(metal)wood(.25,p);
   else voice('triangle',353,84,.196,.174,p);
   air(3820,347,.37,.26,p,0,.043);air(930,2760,.265,.16,p,.05,.08)
  }else if(type==='hit'){
   if(r===8){drum(.52,p,0,133);drum(.24,-p,.18,157);return}
   if(r===19){[523,659,784,1046].forEach((f,i)=>bell(f,.095,p,i*.082));return}
   if(r===12||r===13){air(3100,530,.41,.25,p);wood(.27,p,.14);return}
   if(r===18||r===16)for(let i=0;i<5;i++){wood(.146,p,.1*i);bell(601+i*92,.064,p,.1*i)}
   drum(.28,p);wood(.22,p,.018);
   if(sea)air(2120,490,.88,.49,p,.012,.05);
   else if(k==='wind'||k==='leaf')air(412,3180,.65,.34,p,.02,.128);
   bell(metal?554:392,metal?.19:.102,p,.059)
  }else if(type==='miss')air(690,179,.35,.26,p);
  else if(type==='right'){bell(523,.14);bell(784,.13,.18,.134)}
  else if(type==='retry'){voice('triangle',294,220,.31,.12);note(196,165,.32,.11,0,.16)}
  else if(type==='victory'){[0,.17,.33,.67].forEach((t,i)=>{drum(.29,0,t);bell([392,523,659,784][i],.15,0,t)})}
 }
 return {tick,fx,hush}
})();
