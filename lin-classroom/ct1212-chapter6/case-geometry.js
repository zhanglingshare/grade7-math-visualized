// 顶点编号的三个二进制位分别表示 x、y、z 的正负。每一条棱只存一次。
(function (root) {
  'use strict';
  const V = Array.from({length:8},(_,i)=>[1.64,.50,1.06].map((s,k)=>(i>>k&1)?s:-s));
  // 各面按贴图的左上、右上、右下、左下排列。
  const F = [[2,3,7,6],[4,5,1,0],[6,7,5,4],[3,2,0,1],[2,6,4,0],[7,3,1,5]];
  const names = ['上','下','前','后','左','右'];
  const E = [];
  for (const [v] of V.entries()) {
    for(const mask of [1,2,4]) if(!(v & mask)){
      const w=v|mask;
      const faces=F.flatMap((face,i)=>face.includes(v)&&face.includes(w)?[i]:[]);
      E.push({v,w,faces,group:mask===2?2:(v&2)?0:1});
    }
  }
  function strips(chosen) {
    const parts=E.map(e=>e.faces.filter(f=>chosen.includes(f)));
    const used=parts.filter(a=>a.length>0).length;
    const shared=parts.filter(a=>a.length===2).length;
    return {parts,used,shared,total:used+shared};
  }
  function camera(yaw,pitch) {
    const c=Math.cos(yaw),s=Math.sin(yaw),u=Math.cos(pitch),v=Math.sin(pitch);
    return ([x,y,z])=>[c*x-s*z, v*(s*x+c*z)-u*y, u*(s*x+c*z)+v*y];
  }
  // 正投影下，面是否可见只取决于朝向；棱、顶点随其所在的面一起判断。
  function view(yaw,pitch){
    const proj=camera(yaw,pitch);
    const p=V.map(proj);
    const normal=[[0,1,0],[0,-1,0],[0,0,1],[0,0,-1],[-1,0,0],[1,0,0]].map(proj);
    const faces=normal.map(n=>n[2]>.0001);
    const edges=E.map(e=>e.faces.some(i=>faces[i]));
    const pins=V.map((_,i)=>F.some((face,j)=>faces[j]&&face.includes(i)));
    return {p,normal,faces,edges,pins};
  }
  function contains(quad,x,y){
    const side=quad.map(([a,b],i)=>{
      const [c,d]=quad[(i+1)%4];return (x-a)*(d-b)-(y-b)*(c-a)
    });
    return side.every(n=>n<=0)||side.every(n=>n>=0)
  }
  function distance(a,b,x,y) {
    const u=b[0]-a[0],v=b[1]-a[1];
    const t=Math.min(1,Math.max(0,((x-a[0])*u+(y-a[1])*v)/(u*u+v*v||1)));
    return Math.hypot(x-a[0]-t*u,y-a[1]-t*v);
  }
  root.CaseGeometry={V,F,names,E,strips,view,contains,distance};
})(typeof window==='undefined'?module.exports:window);
