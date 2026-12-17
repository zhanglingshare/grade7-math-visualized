/* 为 11 种自由形状各选一个横向、规整的代表坐标，并按经典四型排序输出。 */
const fs=require('fs');
const E=require('./fold-engine.js');
const valid=JSON.parse(fs.readFileSync('valid-nets.json','utf8'));

function canon(cells){
  const mr=Math.min(...cells.map(a=>a[0])),mc=Math.min(...cells.map(a=>a[1]));
  return cells.map(a=>[a[0]-mr,a[1]-mc]).map(a=>a.join(',')).sort().join('|');
}
const rot90=cells=>cells.map(([r,c])=>[c,-r]);
const mirror=cells=>cells.map(([r,c])=>[r,-c]);
function freeCanon(cells){
  const vs=[];let cur=cells;
  for(let i=0;i<4;i++){vs.push(canon(cur));cur=rot90(cur);}
  cur=mirror(cells);
  for(let i=0;i<4;i++){vs.push(canon(cur));cur=rot90(cur);}
  return vs.sort()[0];
}
const parse=s=>s.split('|').map(t=>t.split(',').map(Number));
const span=(net,i)=>{const v=net.map(a=>a[i]);return Math.max(...v)-Math.min(...v);};
const nRows=net=>new Set(net.map(a=>a[0])).size;

// 收集每个自由形状的所有固定朝向
const groups=new Map();
for(const net of valid){
  const fc=freeCanon(net);
  if(!groups.has(fc))groups.set(fc,[]);
  groups.get(fc).push(net);
}
function classify(net){
  const rows={};net.forEach(([r])=>rows[r]=(rows[r]||0)+1);
  const rc=Object.values(rows).sort((a,b)=>b-a).join('-');
  return {'4-1-1':'1-4-1','3-2-1':'2-3-1','2-2-2':'2-2-2','3-3':'3-3'}[rc]||rc;
}
const reps=[];
for(const variants of groups.values()){
  // 横向优先（宽>=高），再行数少（扁），再 canon 确定
  const scored=variants.map(net=>{
    const horiz=span(net,1)>=span(net,0)?0:1;
    return [horiz,nRows(net),canon(net),net];
  }).sort((a,b)=>a[0]-b[0]||a[1]-b[1]||(a[2]<b[2]?-1:1));
  reps.push(scored[0][3]);
}
const order={'1-4-1':0,'2-3-1':1,'2-2-2':2,'3-3':3};
reps.sort((a,b)=>order[classify(a)]-order[classify(b)]||canon(a)<canon(b)?-1:1);

const final={};
reps.forEach((net,i)=>{
  const t=classify(net);
  (final[t]=final[t]||[]);
  console.log(`${String(i+1).padStart(2)} [${t}] `+net.map(a=>'['+a.join(',')+']').join(','));
});
fs.writeFileSync('nets-11-final.json',JSON.stringify(reps));
console.log('\n各型数量:',Object.fromEntries(Object.entries(order).map(([k])=>[k,reps.filter(n=>classify(n)===k).length])));
console.log('已写入 nets-11-final.json');
