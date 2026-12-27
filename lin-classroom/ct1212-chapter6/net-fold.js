// Grid cells are joined along their full shared edge. Rotate the child's local
// frame about that edge, then transport the hinge through its parent's frame.
window.NetFold=(()=>{
 const {min,max,sin,cos,PI,round,atan2,asin}=Math;
 const clamp=t=>max(0,min(1,t)),dot=(u,v)=>u.reduce((s,x,i)=>s+x*v[i],0);
 const add=(u,v,k=1)=>u.map((x,i)=>x+k*v[i]);
 const cross=[[1,0],[0,1],[1,1],[2,1],[3,1],[1,2]];
 const paper=[
  [[2,0],[1,1],[2,1],[0,2],[1,2],[2,2]],
  [[3,0],[3,1],[0,2],[1,2],[2,2],[3,2]],
  [[0,0],[0,1],[1,1],[2,1],[3,1],[2,2]],
  [[0,0],[2,0],[0,1],[1,1],[2,1],[1,2]]
 ];
 const dirs=[[1,0],[-1,0],[0,1],[0,-1]];
 function hinge(cells,root,late=-1){
  const near=cells.map(([x,y])=>dirs.map(([i,j])=>cells.findIndex(([a,b])=>a===x+i&&b===y+j)).filter(k=>k>=0));
  const deg=near.map(n=>n.length);
  if(root==null)root=deg.indexOf(max(...deg));
  const order=[root],parents=[];
  for(const i of order){
   for(const j of near[i]){
    if(order.includes(j))continue;
    order.push(j);
    const axis=cells[i][0]===cells[j][0]?1:0;
    parents.push({i,j,axis,d:cells[j][axis]-cells[i][axis]})
   }
  }
  const tree=order.length===cells.length&&deg.reduce((a,b)=>a+b,0)===2*(cells.length-1);
  function fold(p){
    if(!tree&&p>0)throw Error('四格围住同一顶点，不能沿所有共边折叠。');
    const faces=[];
    faces[root]={o:[0,0,0],axes:[[1,0,0],[0,1,0],[0,0,1]]};
    for(const {i,j,axis,d} of parents){
     const f=faces[i],basis=f.axes.slice(),v=basis[axis],n=basis[2];
     const t=late<0?p:clamp(j===late?(p-.7)/.3:p/.7);
     const co=t>=1?0:cos(PI*t/2),si=t>=1?1:sin(PI*t/2);
     basis[axis]=v.map((a,k)=>a*co-d*n[k]*si);
     basis[2]=n.map((a,k)=>a*co+d*v[k]*si);
     faces[j]={o:add(f.o,add(v,basis[axis]),d/2),axes:basis}
    }
    return faces.map(({o,axes},i)=>{
     const [u,v,n]=axes;
     return {o,u,v,n,i,p:[[-1,-1],[1,-1],[1,1],[-1,1]].map(([a,b])=>add(add(o,u,a/2),v,b/2))}
    })
  }
  const whole=tree?fold(1):[];
  const normals=new Set(whole.map(f=>String(f.n)));
  const double=whole.filter(f=>whole.some(g=>g!==f&&dot(f.n,g.n)===1)).map(f=>f.i);
  const missing=[[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]].find(v=>!normals.has(String(v)));
  const opposite=i=>whole.find(g=>dot(whole[i].n,g.n)===-1)?.i;
  return {cells,fold,whole,root,late,tree,double,missing,opposite,valid:tree&&normals.size===6}
 }
 function norm(cells){
  const left=min(...cells.map(([x])=>x)),top=min(...cells.map(([,y])=>y));
  return cells.map(([x,y])=>[x-left,y-top]).sort(([x,y],[a,b])=>y-b||x-a)
 }
 function canonical(cells){
  // Translating, reflecting or turning a sheet does not create a new net.
  const reps=[];
  for(const sx of [1,-1])for(const sy of [1,-1])for(const swap of [false,true]){
   const flat=norm(cells.map(([x,y])=>swap?[sx*y,sy*x]:[sx*x,sy*y]));
   reps.push({key:String(flat),flat})
  }
  return reps.sort((a,b)=>a.key.localeCompare(b.key))[0]
 }
 function enumerate(){
  let family=[[[0,0]]];
  for(let n=1;n<6;n++){
   const group=new Map();
   for(const a of family)for(const [x,y] of a)for(const [u,v] of dirs){
    const p=x+u,q=y+v;
    if(a.some(([i,j])=>i===p&&j===q))continue;
    const r=canonical([...a,[p,q]]);group.set(r.key,r.flat)
   }
   family=[...group.values()]
  }
  return family.map(a=>hinge(max(...a.map(c=>c[1]))>max(...a.map(c=>c[0]))?norm(a.map(([x,y])=>[y,-x])):a))
 }
 const examples=[hinge(paper[0]),hinge(paper[1],3,0),hinge(paper[2],2),hinge(paper[3],3,1)];
 const slots=[[1,0],[3,1],[0,2]];
 const repairs=slots.map(p=>hinge(paper[3].map((v,i)=>i===1?p:v),3));
 function look(n){
  const [x,y,z]=n;
  return [y?.57:atan2(x,z)+.43,y?-y*1.03:.38]
 }
 return {clamp,dot,add,cross:hinge(cross,2),examples,slots,repairs,hinge,look,enumerate,canonical}
})();
