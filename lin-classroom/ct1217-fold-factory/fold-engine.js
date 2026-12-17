/* 折叠几何引擎（无副作用，Node 与浏览器通用，不依赖 Three.js）。
   半长 = 1。根面=底面，中心在原点，最终盒子 y∈[0,2]。
   面局部基：u=c 向(+x)、v=r 向(+z)、n=外法向(-y)，且 u×v=n。 */
(function (global) {
  const X=[1,0,0],Z=[0,0,1];
  const add=(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]];
  const scl=(a,k)=>[a[0]*k,a[1]*k,a[2]*k];
  const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
  const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
  const len=a=>Math.hypot(...a);
  const norm=a=>scl(a,1/len(a));
  const sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]];
  function rot(v,k,angle){
    const c=Math.cos(angle),s=Math.sin(angle);
    return add(add(scl(v,c),scl(cross(k,v),s)),scl(k,dot(k,v)*(1-c)));
  }
  // 带符号的铰链方向：base 选父局部基，sign 决定正负
  const DIR_RULE={
    E:{axis:'v',ang: Math.PI/2,base:'u',sign: 1},
    W:{axis:'v',ang:-Math.PI/2,base:'u',sign:-1},
    S:{axis:'u',ang:-Math.PI/2,base:'v',sign: 1},
    N:{axis:'u',ang: Math.PI/2,base:'v',sign:-1},
  };

  const keyOf=rc=>rc.join(',');
  function buildTree(net,root){
    const set=new Set(net.map(keyOf));
    root=root||net.slice().sort((a,b)=>a[0]-b[0]||a[1]-b[1])[0];
    const parent={},dir={},order=[];
    const q=[root];parent[keyOf(root)]=null;
    while(q.length){
      const cur=q.shift();order.push(cur);
      const [r,c]=cur;
      for(const d of [['N',r-1,c],['S',r+1,c],['W',r,c-1],['E',r,c+1]]){
        const k=d[1]+','+d[2];
        if(set.has(k)&&!(k in parent)){parent[k]=cur;dir[k]=d[0];q.push([d[1],d[2]]);}
      }
    }
    return {root,parent,dir,order,visited:order.length};
  }

  function fold(net,p=1,root){
    const {root:rt,parent,dir,order,visited}=buildTree(net,root);
    const T={};
    for(const rc of order){
      const k=keyOf(rc);
      if(parent[k]===null){T[k]={o:[0,0,0],u:X,v:Z,n:norm(cross(X,Z))};continue;}
      const P=T[keyOf(parent[k])],rule=DIR_RULE[dir[k]];
      const axis=P[rule.axis];
      const dv=scl(P[rule.base],rule.sign);
      const H=add(P.o,dv),ang=rule.ang*p;
      T[k]={o:add(H,rot(dv,axis,ang)),
            u:rot(P.u,axis,ang),v:rot(P.v,axis,ang),n:rot(P.n,axis,ang)};
    }
    return {T,visited,rootKey:keyOf(rt)};
  }

  // 期望闭合
  const K=a=>a.map(x=>{const t=x.toFixed(4);return t==='-0.0000'?'0.0000':t;}).join(',');
  const EXPECT_CENTER=new Set([
    '0,0,0','1,1,0','-1,1,0','0,1,1','0,1,-1','0,2,0'
  ].map(s=>s.split(',').map(x=>(+x).toFixed(4)).join(',')));
  const EXPECT_NORMAL={};
  [['0,0,0',[0,-1,0]],['1,1,0',[1,0,0]],['-1,1,0',[-1,0,0]],
   ['0,1,1',[0,0,1]],['0,1,-1',[0,0,-1]],['0,2,0',[0,1,0]]
  ].forEach(([k,v])=>{EXPECT_NORMAL[k.split(',').map(x=>(+x).toFixed(4)).join(',')]=v;});

  // 判定给定网在指定根下是否严格闭合
  function isClosedAt(net,root){
    const {T,visited}=fold(net,1,root);
    if(visited!==net.length||net.length!==6)return false;
    const seen=new Set();
    for(const f of Object.values(T)){
      const ck=K(f.o);
      if(seen.has(ck))return false;seen.add(ck);
      if(!EXPECT_CENTER.has(ck))return false;
      const exp=EXPECT_NORMAL[ck];
      if(!exp||sub(f.n,exp).some(x=>Math.abs(x)>1e-9))return false;
      if(Math.abs(len(f.u)-1)>1e-9||Math.abs(dot(f.u,f.v))>1e-9)return false;
    }
    return seen.size===6;
  }
  // 任取一个可行根
  function canFold(net){
    return net.some(rc=>isClosedAt(net,rc));
  }

  const api={add,scl,dot,cross,len,norm,sub,rot,buildTree,fold,
             isClosedAt,canFold,DIR_RULE,K,EXPECT_CENTER,EXPECT_NORMAL};
  if(typeof module!=='undefined'&&module.exports)module.exports=api;
  global.FoldEngine=api;
})(typeof window!=='undefined'?window:globalThis);
