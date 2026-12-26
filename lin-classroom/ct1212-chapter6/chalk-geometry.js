/* 长方体的 6 个面与 12 条棱。单位为厘米，原点在盒心，1 号是正面。
   以相接的面为树，沿共享棱旋转，面在运动中始终保持原来的长、宽。 */
(function(scope){
  'use strict';
  const add=(a,b)=>a.map((v,i)=>v+b[i]);
  const sub=(a,b)=>a.map((v,i)=>v-b[i]);
  const scale=(a,t)=>a.map(v=>v*t);
  const dot=(a,b)=>a.reduce((s,n,i)=>s+n*b[i],0);
  const cross=([a,b,c],[x,y,z])=>[b*z-c*y,c*x-a*z,a*y-b*x];
  const neg=a=>scale(a,-1);
  const length=a=>Math.hypot(...a);
  const clamp=(t,l=0,h=1)=>Math.min(h,Math.max(l,t));
  const X=[1,0,0],Y=[0,1,0],Z=[0,0,1],halfPi=Math.PI/2;
  function rotate(p,axis,r){
    const s=Math.sin(r),c=Math.cos(r);
    return add(add(scale(p,c),scale(cross(axis,p),s)),scale(axis,dot(axis,p)*(1-c)))
  }
  function face(i,u,v,w,h,d){
    const n=cross(u,v);
    return {i,u,v,n,w,h,o:scale(n,d/2)}
  }
  const faces=[
    null,face(1,X,Y,8,6,5),face(2,neg(Z),Y,5,6,8),face(3,neg(X),Y,8,6,5),
    face(4,Z,Y,5,6,8),face(5,X,neg(Z),8,5,6),face(6,neg(Z),X,5,8,6)
  ];
  // 改错题把底面移到右侧面的上边。合拢时，两盖重合，底面留空。
  const faulty=faces.slice();faulty[6]=face(6,neg(Z),neg(X),5,8,6);
  const pairs=[[1,3],[2,4],[5,6]];
  const key=(i,j)=>i<j?i+''+j:j+''+i;
  const preset=['25','35','45','14','46','36','16'];
  const ids=[1,2,3,4,5,6];
  function at(f,x,y){return add(f.o,add(scale(f.u,x),scale(f.v,y)))}
  function corners(f){
    return [[-1,1],[1,1],[1,-1],[-1,-1]].map(([a,b])=>at(f,a*f.w/2,b*f.h/2))
  }
  const edges=[];
  for(const i of ids)for(const j of ids){
    if(j<=i||dot(faces[i].n,faces[j].n)!==0)continue;
    const pts=corners(faces[i]).filter(a=>corners(faces[j]).some(b=>length(sub(a,b))<1e-8));
    edges.push({id:key(i,j),i,j,pts,len:length(sub(...pts))})
  }
  const edge=k=>edges.find(e=>e.id===k);
  function graph(cuts){
    const parent=[null,0],order=[1];
    for(const i of order){
      for(const {id,i:a,j:b} of edges){
        if(cuts.includes(id)||!(a===i||b===i))continue;
        const j=i===a?b:a;
        if(parent[j]===undefined){parent[j]=i;order.push(j)}
      }
    }
    return {order,parent,connected:order.length===6}
  }
  function allowed(cuts,k){
    return cuts.length<7&&!cuts.includes(k)&&!!edge(k)&&graph(cuts.concat(k)).connected
  }
  function next(cuts){
    return [...preset,...edges.map(e=>e.id)].find(k=>allowed(cuts,k))
  }
  function layout(cuts=preset,invalid=false){
    const {parent,order,connected}=graph(cuts);
    if(!connected||cuts.length!==7||new Set(cuts).size!==7||cuts.some(k=>!edge(k)))throw Error('展开时需要六面连通，且仅保留五条折痕');
    const stock=invalid?faulty:faces,hinges=[];
    for(const i of order.slice(1)){
      const j=parent[i],child=stock[i],par=stock[j];
      hinges.push({i,j,axis:cross(child.n,par.n),pivot:add(child.o,par.o)})
    }
    return {hinges,stock,invalid}
  }
  const book=layout(),bad=layout(preset,true);
  function pose(net,p,sequential=false){
    const {hinges,stock}=net;
    const transforms=[null,v=>v],out=stock.slice();
    for(const {i,j,axis,pivot} of hinges){
      const t=sequential?clamp(i===6?p*4:i===5?p*4-1:p*2-1):clamp(p);
      const parent=transforms[j],f=stock[i];
      const move=transforms[i]=v=>parent(add(pivot,rotate(sub(v,pivot),axis,t*halfPi)));
      const o=move(f.o);
      const u=sub(move(add(f.o,f.u)),o),v=sub(move(add(f.o,f.v)),o);
      out[i]={...f,o,u,v,n:cross(u,v)}
    }
    return out
  }
  // A cut appears along both paper boundaries, an uncut seam only once.
  function near(a,b){return length(sub(a,b))<1e-6}
  function sides(placed,net){
    const output=[];
    for(const i of ids){
      const points=corners(placed[i]),rest=corners(net.stock[i]);
      for(let k=0;k<4;k++){
        const q=(k+1)%4;
        const hinge=net.hinges.find(h=>{
          if(h.i!==i&&h.j!==i)return false;
          const mid=scale(add(rest[k],rest[q]),.5);
          return near(mid,h.pivot)
        });
        const e=edges.find(e=>(e.i===i||e.j===i)&&e.pts.every(p=>near(p,rest[k])||near(p,rest[q])));
        output.push({i,k,hinge:!!hinge,code:e?.id,a:points[k],b:points[q]})
      }
    }
    return output
  }
  function totals(cuts){
    const counts=[8,6,5].map(cm=>({cm,num:cuts.filter(k=>edge(k).len===cm).length}));
    return {counts,sum:counts.reduce((v,t)=>v+t.cm*t.num,0)}
  }
  // Exchange two adjacent edges in the cut set, preserving the spanning tree.
  function swap(cuts){
    for(const k of cuts){
      const kept=edge(k);
      for(const opened of edges){
        if(cuts.includes(opened.id)||Math.abs(opened.len-kept.len)!==3)continue;
        if(![opened.i,opened.j].some(i=>i===kept.i||i===kept.j))continue;
        const after=cuts.map(c=>c===k?opened.id:c);
        if(graph(after).connected)return {kept,opened,after}
      }
    }
  }
  scope.ChalkGeometry={faces,edges,ids,edge,pairs,preset,graph,allowed,next,layout,pose,book,bad,
    sides,corners,at,key,add,sub,scale,dot,cross,clamp,length,rotate,totals,swap}
})(typeof window==='undefined'?module.exports:window);
