// Exact rational arithmetic. Grammar only allows numbers, x, signs, parentheses and basic operations.
(function(root){
  'use strict';
  const fail=m=>{throw new Error(m)};
  function Q(n,d=1n){
    if(d===0n) fail('分母不能为 0。');
    if(d<0n){n=-n;d=-d}
    let a=n<0n?-n:n,b=d;
    while(b){[a,b]=[b,a%b]}
    return {n:n/a,d:d/a};
  }
  const add=(a,b)=>Q(a.n*b.d+a.d*b.n,a.d*b.d),
    mul=(a,b)=>Q(a.n*b.n,a.d*b.d),neg=a=>Q(-a.n,a.d),
    sub=(a,b)=>add(a,neg(b)),div=(a,b)=>Q(a.n*b.d,a.d*b.n),
    eq=(a,b)=>a.n===b.n&&a.d===b.d,
    show=a=>a.d===1n?String(a.n):a.n+'/'+a.d;
  const zero=Q(0n),one=Q(1n);
  function clean(s){
    return s.normalize('NFKC').toLowerCase().replace(/[\s]/g,'').replace(/[−–—]/g,'-')
      .replace(/[×·⋅]/g,'*').replace(/÷/g,'/').replace(/[\[【]/g,'(').replace(/[\]】]/g,')');
  }
  function expression(src){
    const s=clean(src);
    if(!s)fail('等号两边都要有内容。');
    if(s.length>100)fail('式子太长了，试着拆成两步。');
    let i=0;
    function atom(){
      if(s[i]==='+'||s[i]==='-'){
        const minus=s[i++]==='-',v=atom();
        return minus?v.map(neg):v;
      }
      if(s[i]==='('){
        i++;const v=sum();
        if(s[i++]!==')')fail('检查括号是否成对。');
        return v;
      }
      if(s[i]==='x'){i++;return [one,zero]}
      const token=s.slice(i).match(/^(?:\d+(?:\.\d+)?|\.\d+)/);
      if(!token)fail('检查数字和运算符。分数用 /，整个分子用括号括起来。');
      i+=token[0].length;
      const [a,b='']=token[0].split('.');
      return [zero,Q(BigInt(a+b),10n**BigInt(b.length))];
    }
    function product(){
      let v=atom();
      while(i<s.length){
        const op=s[i];
        if(op==='*'||op==='/')i++;
        else if(op!=='x'&&op!=='(')break;
        const w=atom();
        if(op==='/'){
          if(w[0].n)fail('这里练一元一次方程，分母里不放 x。');
          v=v.map(x=>div(x,w[1]));
        }else{
          if(v[0].n&&w[0].n)fail('两个含 x 的一次式相乘会出现平方项。');
          v=[add(mul(v[0],w[1]),mul(v[1],w[0])),mul(v[1],w[1])];
        }
      }
      return v;
    }
    function sum(){
      let v=product();
      while(s[i]==='+'||s[i]==='-'){
        const f=s[i++]==='+'?add:sub,w=product();
        v=v.map((x,j)=>f(x,w[j]));
      }
      return v;
    }
    const v=sum();
    if(i!==s.length)fail('检查括号、乘号或小数点，只用数字和 x 列式。');
    return v;
  }
  function equation(src){
    const sides=clean(src).split('=');
    if(sides.length!==2)fail('请写一个完整的等式，中间放一个等号。');
    const [l,r]=sides.map(expression),k=sub(l[0],r[0]),b=sub(r[1],l[1]);
    if(!k.n)fail(b.n?'两边的 x 抵消后，常数不相等。':'这个等式对所有 x 都成立，无法确定一个值。');
    return {l,r,x:div(b,k),sides};
  }
  const evaluate=(line,x)=>add(mul(line[0],x),line[1]);
  const same=(a,b)=>a.every((v,i)=>eq(v,b[i]));
  const identical=(a,b)=>same(a.l,b.l)&&same(a.r,b.r)||same(a.l,b.r)&&same(a.r,b.l);
  function number(src){
    const t=clean(src).replace(/^x=/,'');
    if(!/^[+-]?(?:\d+(?:\.\d+)?|\.\d+)(?:\/[+-]?\d+)?$/.test(t))fail('填一个数，分数可写成 2/3 这样的形式。');
    return expression(t)[1];
  }
  const compact=s=>clean(s).replace(/\*(?=[x(])/g,'').replace(/\((x)\)/g,'$1');
  function check(task,mode,input,history){
    const ref=equation(task.eq);
    if(mode==='answer'||mode==='verify'){
      const target=mode==='answer'?ref.x:number(task.check);
      const value=number(input);
      if(eq(value,target))return;
      if(mode==='verify')fail(task.testHint);
      const l=show(evaluate(ref.l,value)),r=show(evaluate(ref.r,value));
      fail('把这个数代回，左边是 '+l+'，右边是 '+r+'。'+(task.calc||'回到上一行，检查符号和系数。'));
    }
    const special=(task.errors||[]).find(([wrong])=>compact(input)===compact(wrong));
    if(special)fail(special[1]);
    const typed=equation(input);
    if(!eq(typed.x,ref.x)){
      fail(mode==='model'?task.tip:mode==='repair'?task.why:task.calc||task.tip);
    }
    const isolated=typed.sides.some((s,i)=>{
      const side=i?typed.r:typed.l,other=i?typed.l:typed.r;
      return eq(side[0],one)&&!side[1].n&&!other[0].n&&/^[+-]?(?:\d+(?:\.\d+)?|\.\d+)(?:\/[+-]?\d+)?$/.test(typed.sides[1-i].replace(/[()]/g,''));
    });
    if(mode==='model'){
      if(isolated&&typed.sides.some(s=>/^\+?1?\*?x$/.test(s.replace(/[()]/g,''))))fail('先用题目中的数量列方程，下一步再填答案。');
      // A matching root alone is not evidence of modelling. Allow either orientation and rearrangements.
      const forms=[task.eq,...(task.forms||[])].map(equation);
      if(!forms.some(f=>identical(f,typed)))fail('解相同。请用题目里的量写出等量关系，先别直接写答案。'+task.tip);
      return;
    }
    if(mode==='repair'){
      if(!identical(typed,equation(task.fix)))fail('结果等价。请只修正出错的那一行，保留这一步两侧的量。');
      return;
    }
    const sig=s=>compact(s).replace(/(^|=)\+/g,'$1').replace(/([=+\-]|^)1x/g,'$1x').replace(/([+\-])0(?=$|=)/g,'').split('=').map(z=>{
       while(z.startsWith('(')&&z.endsWith(')')){
         let depth=0,outer=true;
         for(let j=0;j<z.length-1;j++){depth+=Number(z[j]==='(')-Number(z[j]===')');if(!depth){outer=false;break}}
         if(!outer)break;
         z=z.slice(1,-1);
       }
       return z;
    }).sort().join('=');
    if(history.some(s=>sig(s)===sig(input)))fail('这一步已经写过了。试着再化简一处。');
    if(task.key==='15-3'&&history.length<=4){
      const i=history.length-1;
      const issues=[
        '这题要把五步写全。先同乘 6，保留两个分子的括号，右边也要乘 6。',
        '这一步只去括号，写出两组乘积。先保留两项负 2，下一步再移项。',
        '把两个负 2 都移到右边。先保留左边的两个含 x 的项，下一步合并。',
        '先把两边的同类项分别算成一项，最后再求出 x。'
      ];
      const left=typed.l[0].n?typed.sides[0]:typed.sides[1];
      const right=typed.l[0].n?typed.sides[1]:typed.sides[0];
      const complete=[
        !input.includes('/') && (left.match(/\(/g)||[]).length>=2,
        !/[()\/]/.test(left)&& (left.match(/x/g)||[]).length===2 && (left.match(/-2(?!\d)/g)||[]).length===2,
        (left.match(/x/g)||[]).length===2 && !/[()\/]/.test(left),
        /^(3\*?x|x\*3)$/.test(left)&&right==='10'
      ];
      if(!complete[i]||!identical(typed,equation(task.steps[i])))fail(issues[i]);
    }
    if(task.reason&&history.length===1&&!identical(typed,equation(task.steps[0])))fail('这一步等价。按题意，先完成本题指定的同一操作，再填答案。');
    if(isolated&&!(task.key==='14-1'&&typed.sides.every(s=>s.includes('/'))))
      fail('先写出一个中间等式，再填 x 的值。');
  }
  root.FWLinear={expression,equation,number,show,evaluate,eq,check,clean,identical};
})(globalThis);
