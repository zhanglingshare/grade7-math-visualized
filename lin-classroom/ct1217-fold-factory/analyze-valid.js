/* 读取 valid-nets.json，按旋转/镜像归一化到自由形状，应得 11 种，并输出标准坐标。 */
const fs=require('fs');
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

const free=new Map();
for(const net of valid){
  const fc=freeCanon(net);
  if(!free.has(fc))free.set(fc,parse(fc));
}
const list=[...free.values()];
console.log('自由形状去重后:',list.length,'种（应为 11）\n');

// 分类：按行/列结构判定经典四型
function classify(net){
  const rows={};net.forEach(([r])=>rows[r]=(rows[r]||0)+1);
  const rc=Object.values(rows).sort((a,b)=>b-a).join('-');
  if(rc==='4-1-1')return '1-4-1';
  if(rc==='3-2-1')return '2-3-1';
  if(rc==='2-2-2')return '2-2-2';
  if(rc==='3-3')return '3-3';
  return '其它:'+rc;
}
const groups={};
list.forEach(net=>{const t=classify(net);(groups[t]=groups[t]||[]).push(net);});
const out=[];
Object.keys(groups).sort().forEach(t=>{
  console.log(`【${t} 型】 ${groups[t].length} 种`);
  groups[t].forEach(net=>{
    const line=net.map(a=>'['+a.join(',')+']').join(',');
    console.log('  '+line);out.push(net);
  });
  console.log();
});
fs.writeFileSync('nets-11.json',JSON.stringify(out,null,1));
console.log('已写入 nets-11.json（',out.length,'种标准展开图）');
