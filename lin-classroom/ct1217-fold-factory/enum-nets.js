/* 枚举所有六连格（hexomino），用折叠引擎筛出能折成正方体的，应恰好 11 种。 */
const E=require('./fold-engine.js');

function canon(cells){
  const mr=Math.min(...cells.map(a=>a[0])),mc=Math.min(...cells.map(a=>a[1]));
  return cells.map(a=>[a[0]-mr,a[1]-mc]).map(a=>a.join(',')).sort().join('|');
}
const parse=s=>s.split('|').map(t=>t.split(',').map(Number));
const neigh=([r,c])=>[[r-1,c],[r+1,c],[r,c-1],[r,c+1]];

let shapes=new Set([canon([[0,0]])]);
for(let size=1;size<6;size++){
  const next=new Set();
  for(const s of shapes){
    const cells=parse(s),occupied=new Set(cells.map(a=>a.join(',')));
    const candidates=new Set();
    for(const cell of cells)for(const n of neigh(cell))if(!occupied.has(n.join(',')))candidates.add(n.join(','));
    for(const c of candidates){
      const grown=cells.concat([c.split(',').map(Number)]);
      next.add(canon(grown));
    }
  }
  shapes=next;
  console.log(`大小 ${size+1}: ${shapes.size} 种连格`);
}

const all=[...shapes].map(parse);
const valid=all.filter(net=>E.canFold(net));
console.log(`\n六连格总数 ${all.length}，能折成正方体的有 ${valid.length} 种`);

// 按“最长行长度”分类输出
function typeName(net){
  const rows={};
  net.forEach(([r,c])=>{rows[r]=(rows[r]||0)+1;});
  const counts=Object.values(rows).sort((a,b)=>b-a);
  return counts.join('-');
}
const byType={};
valid.forEach(net=>{
  const t=typeName(net);(byType[t]=byType[t]||[]).push(net);
});
Object.keys(byType).sort().forEach(t=>{
  console.log(`\n【${t} 型】 ${byType[t].length} 种`);
  byType[t].forEach(net=>console.log('  '+net.map(a=>'['+a.join(',')+']').join(',')));
});

require('fs').writeFileSync('valid-nets.json',JSON.stringify(valid,null,1));
console.log('\n已写入 valid-nets.json');
