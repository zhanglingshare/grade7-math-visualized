// Positions are lattice points of the unfolded sheet. The same physical
// corners, transported by the hinges, drive both grading and drawing.
window.StarPins=(()=>{
 const N=NetFold,letters='甲乙丙';
 const corners=[[0,0],[1,0],[1,1],[0,1]];
 const same=(a,b)=>a.every((x,k)=>Math.abs(x-b[k])<1e-7);
 function pin(model,[x,y]){
   const touches=[];
   model.cells.forEach(([u,v],i)=>{
     const j=corners.findIndex(([du,dv])=>u+du===x&&v+dv===y);
     if(j!==-1)touches.push([i,j])
   });
   const [face,corner]=touches[0];
   const point=faces=>faces[face].p[corner];
   const final=point(model.whole);
   if(!touches.every(([i,j])=>same(model.whole[i].p[j],final)))throw Error('纸样上同一角不能分离');
   return {face,corner,faces:touches.map(p=>p[0]),point,final}
 }
 function create(model,xy,options,cam,story){
   const star=pin(model,xy),pins=options.map(q=>pin(model,q));
   const match=pins.map(p=>same(p.final,star.final));
   const answer=match.flatMap((hit,k)=>hit?[k]:[]);
   const faces=[...star.faces,...answer.flatMap(i=>pins[i].faces)];
   if(!model.valid||new Set(faces).size!==3||answer.length<1||answer.length>2)throw Error('请检查顶点标记');
   const choices=answer.length===1?[[0],[1],[2]]:[[0,1],[0,2],[1,2]];
   const name=ids=>ids.map(i=>letters[i]).join('、');
   const solve=ids=>ids.length===answer.length&&answer.every(k=>ids.includes(k));
   return {model,star,pins,match,answer,faces,choices,cam,story,name,solve}
 }
 const tasks=[
   create(N.examples[2],[2,1],[[0,0],[1,0],[4,1]],[.87,.73],{
    text:'金星在三号面和四号面交界的上端。合灯时，哪一个点会和金星碰在一起？',
    hint:'先让横排的四格围成一圈。把一号面想成盖子，它的右边会贴着三号面。沿着这条边找另一头。',
    win:'一号面的右边和三号面的上边合成一条棱。乙正好落在这条棱的另一头，和金星重合。',
    misses:['甲和乙都在一号面上。甲落在四号面与五号面之间，离金星还差一条棱。','','丙在五号面上。五号面和三号面相对，碰不到三号面上的金星。']
   }),
   create(N.hinge([[2,0],[0,1],[1,1],[2,1],[3,1],[1,2]],2),
    [1,3],[[0,2],[3,0],[4,2]],[-2.28,-.42],{
    text:'换一张纸。金星在六号面上，要和另外两个点合成一个顶点。哪两个点能一起到达？',
    hint:'六号面是底，一号面是盖。盖子上的点能碰到底部吗？再想想，横排两端会在哪儿接起来。',
    win:'二号面和五号面围过来，两端的下角相遇。六号面封住底部，金星刚好和甲、丙重合。',
    misses:['','乙在一号面上。它和六号面相对。合好后，乙在上，金星在下，隔着一条棱。','']
   }),
   create(N.hinge([[2,0],[3,0],[1,1],[2,1],[0,2],[1,2]],0),
    [2,0],[[1,1],[0,2],[0,3]],[-.80,.82],{
    text:'这次是阶梯形。乙和丙在同一个面上。哪两个点最后会与金星合在一起？',
    hint:'三号面和五号面已有一个公共点。看三号面的左边和五号面的上边，折好会拼成一条棱。它们另一端是谁？',
    win:'先看三号面的左边和五号面的上边。合起来，甲和乙是同一条棱的同一端。一号面折下来，金星也到了这里。',
    misses:['','','丙和乙都在五号面上，可它们是同一条棱的两端。再看看哪一端能跟三号面上的甲相遇。']
   })
 ];
 // Keep the labels attached to the moving corners, not to their screen
 // positions. At the end only coincident *3D* points merge into a clasp.
 function draw(c,state,faces,project,scale,phase,depth){
   const {disk,glow,paint,line}=Gallery;
   const {task,ids,peek,checked}=state;
   const flat=phase<.001,closed=phase>.99999;
   const r=Math.min(22,Math.max(11,scale*.198));
   const places=[],origin=project(task.star.point(faces));
   const gold='#ffd178',blue='#71d8ff',green='#8effd8',red='#ff9984',ink='#0a1e3b';
   function disc(x,y,u,fill,stroke){
    glow(c,x,y,2.2*u,stroke+'82');disk(c,x,y,u,fill,stroke,Math.max(1.5,u*.1))
   }
   function label(p,s,col,active){
    const [x,y]=p;
    disc(x,y,r,active?col:ink,col);
    c.font='bold '+r*1.22+'px system-ui,sans-serif';c.textAlign='center';c.textBaseline='middle';
    c.fillStyle=active?ink:'#effaff';c.fillText(s,x,y+.35)
   }
   c.save();
   if(peek&&flat){
    for(const [i,a,b] of [[[0,1,2],[2,0,1]],[[0,0,1],[5,3,2]],[[2,0,3],[4,0,1]]][tasks.indexOf(task)]){
     const p=faces[i].p;
     line(c,[project(p[a]),project(p[b])],gold,Math.max(4,scale*.05))
    }
   }
   function visible(pin){
    return !closed||faces.some(f=>f.p.some(p=>same(p,pin.final))&&f.n.reduce((s,x,k)=>s+x*depth[k],0)>.0001)
   }
   for(let j=0;j<3;j++){
    if(checked&&!ids.includes(j))continue;
    const pin=task.pins[j],p=project(pin.point(faces));
    if(!checked)places.push({x:p[0]-r-6,y:p[1]-r-6,w:2*r+12,h:2*r+12,k:j});
    if(closed&&task.match[j]||!visible(pin))continue;
    const col=checked&&closed?red:ids.includes(j)?green:blue;
    if(checked&&!closed){
     c.setLineDash([3,6]);line(c,[p,origin],'#b5ffffad',1.7);c.setLineDash([])
    }
    label(p,letters[j],col,ids.includes(j))
   }
   if(visible(task.star)){
    const [x,y]=origin,ok=checked&&closed&&task.solve(ids);
    if(ok){
     glow(c,x,y,r*4.4,'#ffb42cea');
     disk(c,x,y,r*1.46,'#ffdfa525','#fff3b9',1.3)
    }
    disc(x,y,r*1.08,'#66361e',gold);
    const points=Array.from({length:10},(_,i)=>{
     const a=(i*2-5)*Math.PI/10,u=r*(i%2?.39:.91);
     return [x+Math.cos(a)*u,y+Math.sin(a)*u]
    });
    paint(c,points,'#fff5b7')
   }
   c.restore();return places
 }
 return {tasks,draw}
})();
