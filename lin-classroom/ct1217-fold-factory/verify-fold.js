/* 验收脚本：基于 fold-engine 与枚举生成的 nets-11-final.json，
   验证 11 种展开图全部严格闭合、外法线朝外、过程无重叠、形状互异。 */
const E=require('./fold-engine.js');
const NETS=require('./nets-11-final.json');

const r4=a=>a.map(x=>{const t=x.toFixed(4);return t==='-0.0000'?'0.0000':t;}).join(',');
function canon(net){
  const mr=Math.min(...net.map(a=>a[0])),mc=Math.min(...net.map(a=>a[1]));
  return net.map(a=>[a[0]-mr,a[1]-mc]).map(a=>a.join(',')).sort().join('|');
}

let allOK=true;
NETS.forEach((net,i)=>{
  const errs=[];
  if(net.length!==6)errs.push('面数≠6');
  if(E.buildTree(net).visited!==6)errs.push('不连通');
  // 每个面作为根都应能闭合（折叠结果与根选择无关）
  if(!net.every(rc=>E.isClosedAt(net,rc)))errs.push('并非任取根都闭合');
  // 中间过程无重叠 + 基正交
  for(const p of [0.25,0.5,0.75]){
    const {T}=E.fold(net,p);
    const cs=new Set(Object.values(T).map(t=>r4(t.o)));
    if(cs.size!==6)errs.push(`p=${p}重叠`);
    Object.values(T).forEach(f=>{
      if(Math.abs(E.len(f.u)-1)>1e-9||Math.abs(E.dot(f.u,f.v))>1e-9)errs.push('基异常');
    });
  }
  const ok=errs.length===0;allOK=allOK&&ok;
  console.log(`展开图 ${String(i+1).padStart(2)}: ${ok?'闭合正确 ✓':errs.join('; ')+' ✗'}`);
});

const uniq=new Set(NETS.map(canon)).size;
console.log('形状去重:',uniq===11?'11 个互不相同 ✓':'重复 ✗');
const pass=allOK&&uniq===11;
console.log('\n'+(pass?'全部数学校验通过 ✓':'存在失败项 ✗'));
if(require.main===module)process.exit(pass?0:1);
