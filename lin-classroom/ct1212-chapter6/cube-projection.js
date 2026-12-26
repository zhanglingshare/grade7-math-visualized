/* 第 153 页 · 列从左到右，排从后到前，层从下到上，均从零开始。
   观察者移到左侧后，后排在纸面左侧。所有平面图都从同一个模型投影。 */
(function (scope) {
  'use strict';
  const id = ([x,z,y]) => x + ',' + z + ',' + y;
  const square = ([u,v]) => u + ',' + v;
  function build(rows) {
    const cells = [];
    rows.forEach((row,z)=>[...row].forEach((height,x)=>{
      for (let y=0; y<Number(height); y++) cells.push([x,z,y]);
    }));
    return cells;
  }
  const book = build(['21110','00011','00011']);
  const removed = '4,1,0';
  const cut = book.filter(cell=>id(cell)!==removed);
  const maxSet = build(['21111','11111','11111']);
  const fill = maxSet.filter(c=>!book.some(b=>id(b)===id(c)));
  const drills = [
    build(['0120','1111','1100']),
    build(['200','111','012']),
    build(['1112','0021','0010']),
    build(['1100','1211','0013'])
  ];
  // v measures height in two elevations and depth (in reverse) in the plan.
  function project(cells, d) {
    const depth = Math.max(...cells.map(p=>p[1]));
    const groups = new Map();
    for (const c of cells) {
      const [x,z,y] = c;
      const uv = d===0 ? [x,y] : d===1 ? [z,y] : [x,depth-z];
      const key = square(uv);
      if (!groups.has(key)) groups.set(key,{u:uv[0],v:uv[1],key,cells:[]});
      groups.get(key).cells.push(c);
    }
    const list = [...groups.values()].sort((a,b)=>a.v-b.v || a.u-b.u);
    const w = 1+Math.max(...list.map(g=>g.u)), h = 1+Math.max(...list.map(g=>g.v));
    return {list,groups,w,h,count:list.length};
  }
  function diagram(p) {
    return Array.from({length:p.h},(_,v)=>
      Array.from({length:p.w},(_,u)=>p.groups.has(square([u,p.h-1-v]))?'1':'0').join('')
    );
  }
  function distractors(p,d) {
    const rows=diagram(p), one=rows.map(line=>line.split('').reverse().join(''));
    const two=rows.slice().reverse();
    const full=rows.map(row=>'1'.repeat(p.w));
    const less=rows.slice(1);
    const extra=rows.map(row=>row.replace('0','1'));
    const seen=new Set([rows.join('/')]), options=[];
    for (const data of [one,d===2?two:less,extra,full,two]) {
      const key=data.join('/');
      if (!key || seen.has(key)) continue;
      options.push(data); seen.add(key);
      if (options.length===2) break;
    }
    return options;
  }
  scope.CubeMath={book,cut,removed,fill,maxSet,drills,id,project,diagram,distractors};
})(typeof window==='undefined' ? module.exports : window);
