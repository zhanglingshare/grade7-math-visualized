// 同一张图的时间、位置和读数始终由同一个参数计算。分数秒用整数刻度存储。
window.showModel=(()=>{
 const mint='#87edd6',gold='#ffcf7a',white='#effefa',muted='#b3cdcb',pink='#ffb9ad';
 const round=x=>String(+x.toFixed(2)).replace('-','−');
 const angle=(a,b)=>Math.abs(((a-b+900)%360)-180);
 const fmt=(v,d)=>{if(Number.isInteger(v))return v;let a=Math.round(v*d),b=d;while(b)[a,b]=[b,a%b];return Math.round(v*d/a)+'/'+(d/a)};
 const line=(x,y,u,v,c,w=3)=>'<path d="M'+x+' '+y+'L'+u+' '+v+'" fill="none" stroke="'+c+'" stroke-width="'+w+'" stroke-linecap="round"/>';
 const label=(x,y,s,c=white,size=18)=>'<text x="'+x+'" y="'+y+'" text-anchor="middle" font-family="system-ui,sans-serif" font-weight="600" font-size="'+size+'" fill="'+c+'">'+s+'</text>';
 const dot=(x,y,c,r=6)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+c+'" stroke="#163932" stroke-width="2"/>';
 const saved=new Map();
 return function(panel,b,i,plus,step,interrupt){
  const id='AB'[b]+(i+1),key=id+(plus?'+':''),crew=id==='A20',stores=id==='B21',rays=id==='A22'||id==='B23',stack=key==='B7+',discount=key==='B8+';
  if(!['A10','A20','A22','A23','B21','B22','B23'].includes(id)&&!discount&&!stack)return;
  if(stack&&step<2)return;
  if(id==='A22'&&!plus&&step<5)return;
  const spin=id==='A22',crewN=plus?34:35;
  const [min,max,den,start,unit]=stack?[1,6,1,1,'排法']:discount?[21,220,1,70,'原价 / 元']:crew?[0,crewN,1,13,'做螺钉 / 人']:stores?[1,170,1,50,'复印 / 份']:
    [0,({A10:20,A22:24,A23:6,B22:16,B23:30})[id],id==='A10'?12:b===1?3:4,0,'时间 / 秒'];
  const box=document.createElement('div');box.className='explorer';
  const height=rays?178:stack?142:106;
  box.innerHTML='<svg viewBox="0 0 480 '+height+'" aria-hidden="true"></svg><label><span>'+unit+'</span><input type="range" min="'+min*den+'" max="'+max*den+'" step="1" value="'+(saved.get(key)??start*den)+'"><output></output></label>';
  const slider=box.querySelector('input'),image=box.querySelector('svg');
  function draw(){
   let t=Number(slider.value)/den,s='',result='';
   if(stack){
    const [a,b,c,d]=[[1,2,2,3],[1,2,3,2],[2,1,2,3],[2,1,3,2],[2,2,1,3],[2,2,3,1]][t-1];
    const rows=[[b,d],[a,c,1]];
    rows.forEach((row,y)=>{s+=label(52,42+y*52,y?'前排':'后排',muted);row.forEach((v,x)=>{
     s+='<rect x="'+(95+x*57)+'" y="'+(10+y*52)+'" width="51" height="48" rx="7" fill="#315859"/>'+label(120+x*57,42+y*52,v,mint,23)
    })});
    [2,3,1].forEach((v,x)=>{for(let j=0;j<v;j++)s+='<rect x="'+(314+x*44)+'" y="'+(81-34*j)+'" width="40" height="32" rx="4" fill="#f7c87a"/>'});
    s+=label(168,137,'从上看 · 格中是层数',mint,16)+label(378,137,'从正面看',gold,16);result='共 9 块';
   }else if(stores||crew||discount){
    const x=crew?8*t:discount?(8*t-100)/10:(150+6*t)/10;
    const y=crew?6*(crewN-t):discount?8*(t-10)/10:(8*t-(plus?4*Math.max(0,t-100):0))/10;
    const scale=257/Math.max(1,x,y),suffix=crew?' 套':' 元';
    [x,y].forEach((v,j)=>{
     const c=j?gold:mint,yy=22+34*j;
     s+=label(57,yy+6,crew?(j?'螺母够配':'螺钉够配'):(j?'乙店':'甲店'),c)+line(117,yy,117+v*scale,yy,c,12)+label(428,yy+6,round(v)+suffix,white,17)
    });
    result=crew?'最多配 '+Math.min(x,y)+' 套':x===y?'同价':(x<y?'甲':'乙')+'便宜 '+round(Math.abs(x-y))+' 元';
    s+=label(240,95,crew?'螺母组 '+(crewN-t)+' 人　·　'+result:result,white,19)
   }else if(rays){
    const a=spin?60-15*t:40+4*t,z=120+2*t;
    const raysList=spin?[[0,'A',muted],[180,'B',white],[30,'M',mint],[a,'P',gold]]:[[0,'A',muted],[120,'B',white],[z,'D',mint],[a,'C',gold]];
    const x=137,y=88;
    s+='<circle cx="137" cy="88" r="65" fill="none" stroke="#669d96" stroke-dasharray="4 5"/>';
    raysList.forEach(([f,l,col],j)=>{
     let c=Math.cos(f*Math.PI/180),d=-Math.sin(f*Math.PI/180),r=[103,85,62,45][j];
     if(!plus&&spin&&l==='M')return;
     s+=line(x,y,x+c*(j===3?62:70),y+d*(j===3?62:70),col,j===3?5:2)+label(x+c*r,y+d*r+5,l,col)
    });
    const p=spin?angle(a,plus?30:0):angle(120,a),q=spin?angle(a,180):angle(a,z);
    const degrees=v=>fmt(Math.round(v*den)/den,den)+'°';
    result=(spin?(plus?'∠MOP':'∠AOP'):'∠BOC')+' = '+degrees(p);
    const other=(spin?'∠BOP':'∠COD')+' = '+degrees(q);
    s+=dot(x,y,white,4)+label(x-14,y+18,'O',muted,15)+label(355,68,result,gold,22)+label(355,111,other,mint,22);result+='，'+other;
   }else{
    const back=id==='B22',mid=id==='A23',left=back?-10:-6,right=back?6:mid?12:6;
    const a10=id==='A10',p=back?-10+2*Math.min(t,16-t):a10?Math.min(4,-6+3*t):Math.min(plus&&!mid?4:12,-6+3*t),q=a10?(t<=10?4-t:Math.min(4,t-16)):back?(plus?-10+t:6):(mid?12:4)-t;
    const X=v=>42+(v-left)*396/(right-left);
    s+=line(24,52,457,52,muted,2);
    for(let j=left;j<=right;j+=2)s+=line(X(j),47,X(j),57,j===0?white:muted,j===0?4:1.5)+label(X(j),77,j,muted,15);
    const m=(p+q)/2;
    s+=line(X(p),52,X(q),52,mint,5)+dot(X(p),52,gold)+dot(X(q),52,mint,4)+label(X(p),27,'P',gold)+label(X(q),100,back&&!plus?'B':'Q',mint);
    if(mid&&plus)s+=dot(X(m),52,pink,5)+label(X(m),43,'M',pink,16);
    result=(back&&!plus?'PB':'PQ')+' = '+fmt(Math.abs(p-q),den)+(mid&&plus?'，OM = '+fmt(m,den):'');
    s+=label(X(p)<240?338:145,24,result,white,17)
   }
   image.innerHTML=s;
   const shown=fmt(t,den);
   box.querySelector('output').textContent=shown;
   slider.setAttribute('aria-valuetext',unit+' '+shown+'，'+result);
  }
  slider.oninput=()=>{interrupt();saved.set(key,Number(slider.value));draw()};
  draw();panel.querySelector('.math').before(box)
 }
})();
