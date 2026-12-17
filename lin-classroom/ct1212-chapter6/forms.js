/* Projection and animation share the same dimensions on GPU and Canvas. Units: tube radius = 1. */
(() => {
'use strict';
const PI=Math.PI, TAU=2*PI, mix=(a,b,t)=>a+(b-a)*t, sat=t=>Math.min(1,Math.max(0,t));
const ease=x=>sat(x)**2*(3-2*sat(x));
function layout(w,h,s) {
  const a=s.open, z=s.end;
  const span=Math.abs(Math.cos(s.tip)*Math.sin(s.roll)), upright=Math.abs(Math.cos(s.tip)*Math.cos(s.roll));
  const extent=t=>3*t+(s.choice==='box'?1.42:1)*Math.sqrt(Math.max(0,1-t*t));
  const r=Math.min(w*.18,h*.155,w*.471/extent(span),h*.493/extent(upright)), m=Math.min(w*.17,h*.163);
  const spread=Math.min(w*.234,h*.303), pickY=h*.196, big=m*1.2;
  const p=[0,-h*.206,.842*m], q=[spread,pickY,big], box=[-spread,pickY,big];
  const sideTitle=w>980&&w/(window.innerHeight||h)>1.2;
  const f=Math.min(w/(sideTitle?13.8:10.45),h*.151);
  const offset=sideTitle?Math.min(.1*w,1.42*f):0;
  const from=[-Math.sin(s.roll)*1.883*r*Math.cos(s.tip),-Math.cos(s.roll)*1.883*r*Math.cos(s.tip),.942*r];
  function inter(a,b,t){return a.map((v,i)=>mix(v,b[i],t))}
  const release=ease((a-.15)/.48)*2.7*r*Math.cos(s.tip);
  // Hold the ball in place and slide the container along its own axis until
  // the opening clears it. Only then move the tube sideways.
  const exit=ease((a-.63)/.37);
  const tubeX=inter([release*Math.sin(s.roll),release*Math.cos(s.roll),r],[-w*.85,h*.58,.64*r],exit);
  const rise=from;
  const ball=inter(rise,p,ease((a-.63)/.37));
  const appear=ease((a-.66)/.34);
  const pick=[q[0],q[1]+(1-appear)*h*.6,q[2]*appear];
  const lcap=[box[0]-z*w*.6,box[1]+(1-appear)*h*.6,box[2]*appear*(1-z)];
  const last=[offset-3.05*f,0,f];
  return {
    tube: z>0?inter([-w*.68,0,.9*f],last,ease(z)):tubeX,
    ball: inter(ball,[offset-.14*f,.16*f,.94*f],ease(z)),
    soccer:inter(pick,[offset+2.83*f,0,1.7*f],ease(z)), tin:lcap,
    capLift: a<1 ? ease(a/.34)*6.8 : 0
  };
}
function paintTexture(w,h,paint){
  const c=document.createElement('canvas');c.width=w;c.height=h;
  const g=c.getContext('2d');
  const label=(t,x,y,font,color,rot=0)=>{
    g.save();g.translate(x,y);g.rotate(rot);g.textAlign='center';g.textBaseline='middle';g.font=font;g.fillStyle=color;g.fillText(t,0,0);g.restore()
  };
  const star=(x,y,r,c)=>{
    g.beginPath();for(let i=0;i<10;i++){
      const a=PI*i/5-PI*.5, f=r*(i%2?.445:1);
      g.lineTo(x+f*Math.cos(a),y+f*Math.sin(a))
    }g.closePath();g.fillStyle=c;g.fill();
  };
  paint(g,label,star);
  return c;
}
const ballArt=()=>paintTexture(1024,512,(g,word,star)=>{
  g.fillStyle='#ff9424';g.fillRect(0,0,1024,512);
  for(let i=0;i<2;i++){
    const x=512-i*512;
    for(let j=-1;j<2;j++)star(x+j*20,235,9,'#4e2e1c');
    word('40+',x,261,'italic 900 36px Arial, sans-serif','#462d20');
    word('T A B L E   T E N N I S',x,286,'bold 8px Arial','#653616');
  }
  for(let j=-1;j<=1;j++)star(1024+j*20,235,9,'#4e2e1c');
  word('40+',1024,261,'italic 900 36px Arial','#462d20');
  word('T A B L E   T E N N I S',1024,286,'bold 8px Arial','#653616');
});
const sleeveArt=()=>paintTexture(1536,512,(g,word,star)=>{
  g.fillStyle='#09234c';g.fillRect(0,0,1536,512);
  for(let i=-3;i<13;i++){
    g.beginPath();g.moveTo(i*144,0);g.lineTo(i*144+76,0);g.lineTo(i*144-190,512);g.lineTo(i*144-320,512);g.fillStyle='#0d3060';g.fill()
  }
  for(let i=-2;i<3;i++){
    let x=768+i*768;
    g.save();g.translate(x,240);g.rotate(-.16);
    const arc=(cx,cy,dx,dy,c,sw)=>{
      g.beginPath();g.ellipse(cx,cy,dx,dy,-.35,0,TAU);g.lineWidth=sw;g.strokeStyle=c;g.stroke();
    };
    arc(94,442,490,204,'#39e1cf',42);
    arc(76,470,490,204,'#b8fdce',6);
    arc(-159,-407,410,196,'#1297b5',34);
    arc(-159,-439,410,210,'#54e6ec',9);
    for(let j=0;j<9;j++)for(let l=0;l<14;l++){
      g.beginPath();g.arc(268+j*12,-50+l*12,Math.max(1,4-.3*j),0,TAU);g.fillStyle='#66d7ff';g.fill()
    }
    g.restore();
    if(i%2===0){
      g.save();g.translate(x+10,240);g.rotate(-.085);
      word('SPIN',0,2,'italic 900 143px Arial, sans-serif','#fbfff0');
      g.fillStyle='#ff9822';g.beginPath();g.arc(162,-91,26,0,TAU);g.fill();
      for(let j=-1;j<=1;j++)star(j*36,-103,14,'#ffb438');
      word('P R O    4 0 +',0,103,'bold 26px Arial, sans-serif','#b9f6f2');
      g.restore();
    }else{
      word('40+',x,214,'italic 900 117px Arial','#f1faf4');
      word('P R A C T I C E',x,302,'bold 28px Arial','#70dcec');
      for(let j=-1;j<=1;j++)star(x+j*25,125,10,'#ffaf30');
    }
  }
  g.fillStyle='#ff9424';g.fillRect(0,0,1536,9);
  g.fillStyle='#54efdc';g.fillRect(0,497,1536,15);
});
const topArt=()=>paintTexture(512,512,(g,word,star)=>{
  g.fillStyle='#19b6ae';g.fillRect(0,0,512,512);
  for(let [r,w,c] of [[221,6,'#179794'],[211,3,'#9cf3d9'],[183,3,'#159d99']]){
    g.beginPath();g.arc(256,256,r,0,TAU);g.strokeStyle=c;g.lineWidth=w;g.stroke()
  }
  for(let j=-1;j<=1;j++)star(256+60*j,202,20,'#fffadb');
  word('SPIN',256,287,'italic 900 98px Arial','#ebfde4');
});
// Construct the 12 pentagons and 20 hexagons of a football. Intersect rays
// with the supporting planes of a truncated icosahedron, then bevel the seams in UV space.
function soccerArt(T){
  const geo=new T.IcosahedronGeometry(1,0), attr=geo.attributes.position, faces=[], verts=[];
  for(let i=0;i<attr.count;i+=3){
    const v=[0,1,2].map(k=>new T.Vector3().fromBufferAttribute(attr,i+k));
    let c=v[0].clone().add(v[1]).add(v[2]).normalize();
    faces.push(c.clone().divideScalar(c.dot(v[0])));
    v.forEach((a,k)=>{
      let f=a.clone().divideScalar((2+a.dot(v[(k+1)%3]))/3);
      if(!verts.some(b=>f.distanceTo(b)<1e-4))verts.push(f)
    })
  }
  geo.dispose();
  const normals=faces.concat(verts);
  return paintTexture(1024,512,g=>{
    const d=g.createImageData(1024,512);
    for(let y=0;y<512;y++){
      let b=(y+.5)*PI/512;
      for(let x=0;x<1024;x++){
        const a=TAU*(x+.5)/1024-PI*.5;
        const vx=-Math.cos(a)*Math.sin(b),vy=Math.cos(b),vz=Math.sin(a)*Math.sin(b);
        let best=-2,second=-2,k=-1;
        for(let i=0;i<normals.length;i++){
          const n=normals[i],value=vx*n.x+vy*n.y+vz*n.z;
          if(value>best){second=best;best=value;k=i}else if(value>second)second=value;
        }
        let bright=best-second,base=k<faces.length?[249,249,239]:[26,42,61];
        const shade=bright<.004?.20:bright<.012?.73+bright*21:bright<.018?1.11:1;
        let id=(y*1024+x)*4;
        for(let j=0;j<3;j++)d.data[id+j]=base[j]*shade;
        d.data[id+3]=255;
      }
    }
    g.putImageData(d,0,0);
  });
}
function stateDepth(s,l){
  if(s.end>0||s.open>.63)return 0;
  const rise=1.884+2.7*ease((s.open-.15)/.48);
  return Math.sin(s.tip)*rise*l.tube[2];
}
function gpu(canvas,T,context) {
  const renderer=new T.WebGLRenderer({canvas,context,alpha:true,antialias:true,powerPreference:'low-power'});
  const scene=new T.Scene(), camera=new T.OrthographicCamera(-1,1,1,-1,.1,5000);camera.position.z=2400;
  const tube=new T.Group(), packageGroup=new T.Group(), abstractGroup=new T.Group(), lid=new T.Group(), cage=new T.Group();
  scene.add(tube);tube.add(packageGroup,abstractGroup,cage);packageGroup.add(lid);
  function tex(c){const t=new T.CanvasTexture(c);t.anisotropy=Math.min(4,renderer.capabilities.getMaxAnisotropy());return t}
  const tableTex=tex(ballArt()), wrapTex=tex(sleeveArt()), cover=tex(topArt());
  let footTex;
  const vertexShader=`
    varying vec3 norm,local;
    varying vec2 st;
    void main(){
      norm = normalize(normalMatrix*normal);
      local = position;
      st=uv;
      gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
    }`;
  // Local Y is the shared measurement axis. Clipping and the blue model have
  // the exact same radius and lengths, independent of the viewing angle.
  const cut={value:-3.1};
  function material(mode,color,map=null,y=0,k=1,clip=true,opts={}){
    const fragmentShader=`
      varying vec3 norm,local;
      varying vec2 st;
      uniform float cut;
      uniform vec3 dye;
      uniform sampler2D img;
      uniform float amount;
      float sq(float x){return x*x;}
      float lightband(float x,float p,float w){return exp(-sq((x-p)/w));}
      void main(){
        ${clip?'if(local.y * '+k.toFixed(6)+' + '+y.toFixed(6)+' < cut) discard;':''}
        vec3 n=normalize(norm);
        vec3 L=normalize(vec3(-.6,.9,.72));
        float key=dot(n,L);
        float edge=pow(1.-abs(n.z),2.65);
        float shoulder=max(0.,dot(n,normalize(vec3(.84,.48,-.14))));
        float shine=max(0.,dot(n,normalize(vec3(-.49,.60,.67))));
        vec3 c=${map?'texture2D(img,st).rgb':'dye'};
        float a=1.;
        ${mode==='glass'?`
        float v=abs(n.z);
        float row=st.x*6.28318;
        float glint=.55*lightband(v,.46,.085)+.26*lightband(v,.65,.034);
        glint*=.4+.6*smoothstep(-.22,.64,-n.x);
        glint+=.13*lightband(v,.89,.09);
        glint+=.22*lightband(v,.27,.05);
        glint*=.83+.17*cos(7.*st.y+row);
        c=mix(vec3(.13,.64,.88),vec3(.96,1.,1.),smoothstep(.0,.17,glint)+.01);
        a=clamp(.043+edge*.79+glint,.0,.94);
        `:mode==='ideal'?`
        float env=smoothstep(-1.,1.,key);
        vec3 deep=vec3(.035,.21,.57), sky=vec3(.21,.94,.98);
        vec3 cyan=mix(deep,sky,env*env*.92+.09);
        cyan+=vec3(.12,.42,.51)*pow(shoulder,3.)+vec3(.48,.92,1.)*edge;
        cyan+=vec3(.25,.28,.2)*pow(shine,8.);
        cyan+=.1*vec3(.21,.88,1.)*(local.y*.5+.5);
        c=cyan;
        `:`
        float env=smoothstep(-1.,1.,key);
        vec3 base=c;
        c=base*(vec3(.46,.47,.57)+vec3(.71,.66,.53)*env);
        c+=vec3(.36,.65,.79)*pow(shoulder,6.)*.61;
        c+=vec3(.14,.5,.67)*max(0.,-n.y)*.38;
        c+=vec3(.17,.42,.42)*edge;
        ${mode==='ball'?`
         float ao=1.-.26*pow(abs(local.y),8.);
         c*=ao;
         c+=vec3(.27,.25,.17)*pow(shine,12.)+vec3(.22,.25,.23)*pow(shine,75.);
         c.r+=.132*(1.-env);c.g*=.9;c.b*=.82;
         c+=vec3(.13,.075,.005)*(1.-n.z)*.45;
        `:mode==='soccer'?`
         c+=.23*pow(shine,17.);
        `:`
         c+=vec3(.21,.24,.21)*pow(shine,15.);
         ${mode==='grip'?'c*=.945+.075*sin(st.x*136.*6.283);':''}
        `}
        `}
        ${mode==='ball'||mode==='soccer'?'c=mix(c,vec3(.0,.0,.0),.035*fract(sin(dot(floor(st*vec2(910.,455.)),vec2(12.9,73.83)))*4123.23));':''}
        gl_FragColor=vec4(c,a*(1.-amount));
      }`;
    const col=new T.Vector3(...color.map(v=>v/255));
    return new T.ShaderMaterial({uniforms:{dye:{value:col},img:{value:map},cut,amount:{value:0}},
      vertexShader,fragmentShader,transparent:mode==='glass',depthWrite:mode!=='glass',...opts});
  }
  const white=[255,255,255], sea=[37,204,187], petrol=[7,69,104], orange=[252,131,32];
  function mesh(parent,geo,mat,y=0,order=0){
    const obj=new T.Mesh(geo,mat);parent.add(obj);obj.position.y=y;obj.renderOrder=order;return obj
  }
  function cyl(r,h,open=false){return new T.CylinderGeometry(r,r,h,112,1,open,-PI)}
  const sphereGeo=new T.SphereGeometry(1,72,48,-PI/2);
  function ball(parent,y,turn,clip=true){
    let b=mesh(parent,sphereGeo,material('ball',white,tableTex,y,.942,clip),y);
    b.rotation.y=turn;if(clip)b.scale.setScalar(.942);return b
  }
  const b1=ball(packageGroup,1.884,.02),b2=ball(packageGroup,0,.9),b3=ball(packageGroup,-1.884,-1.5);
  const glass=mesh(packageGroup,cyl(.996,5.75,true),material('glass',white,null,0,1,true),0,2);
  mesh(packageGroup,cyl(.995,5.76,true),material('plain',[15,98,137],null,0,1,true,{side:T.BackSide}));
  mesh(packageGroup,cyl(1,1.89,true),material('paper',white,wrapTex,-1.90),-1.90);
  mesh(packageGroup,cyl(.999,.145),material('plain',petrol,null,-2.9275),-2.9275);
  mesh(packageGroup,cyl(1,.038),material('plain',[82,237,218],null,-2.854),-2.854);
  mesh(packageGroup,cyl(1,.026,true),material('plain',petrol,null,2.79),2.79);
  mesh(lid,cyl(1,.169),material('grip',sea,null,2.9075),2.9075);
  mesh(lid,cyl(.995,.018),material('plain',[112,251,221],null,2.98),2.98);
  const cap=mesh(lid,new T.CircleGeometry(1,112),material('paper',white,cover,3,0),3);
  cap.rotation.x=-PI/2;
  mesh(lid,cyl(1,.037),material('plain',[8,136,146],null,2.82),2.82);
  function solid(color,alpha=1,front=false){
    return new T.MeshBasicMaterial({color,transparent:alpha<1||front,opacity:alpha,depthWrite:!front,depthTest:!front,side:T.DoubleSide})
  }
  function ring(parent,r,y,color,size=.011,front=false){
    let o=mesh(parent,new T.TorusGeometry(r,size,7,112),solid(color,1,front),y,front?6:3);o.rotation.x=-PI/2;return o
  }
  const ideal=material('ideal',sea,null,0,1,false);
  const body=mesh(abstractGroup,cyl(1,1),ideal);
  const hi=ring(abstractGroup,1,3,0xa9ffff,.014),lo=ring(abstractGroup,1,-3,0xa9ffff,.014);
  const scan=ring(abstractGroup,1,0,0xf2ffff,.025,true), bloom=ring(abstractGroup,1,0,0x7ffff3,.068,true);
  bloom.material.opacity=.27;
  const edgeMat=solid(0xffcc69,1,true);
  for(let axis of [-1,1])for(let axis2 of [-1,1]){
    for(let d=0;d<3;d++){
      const height=d===1?6:2;
      const e=mesh(cage,new T.CylinderGeometry(.014,.014,height,6),edgeMat,0,5);
      if(d===0){e.rotation.z=PI/2;e.position.set(0,axis*3,axis2)}
      if(d===1)e.position.set(axis,0,axis2);
      if(d===2){e.rotation.x=PI/2;e.position.set(axis,axis2*3,0)}
    }
  }
  const gapMat=solid(0xffb534,.74,true);gapMat.depthTest=edgeMat.depthTest=true;
  const gap=new T.Shape();gap.moveTo(1,0);gap.lineTo(1,1);gap.lineTo(0,1);
  gap.absarc(0,0,1,PI/2,0,true);
  for(let i=0;i<4;i++)for(let sign of [-1,1]){
    const g=mesh(cage,new T.ShapeGeometry(gap,24),gapMat,3*sign,4);
    g.rotation.set(PI/2,0,i*PI/2);
  }
  const ballMark=new T.Group();tube.add(ballMark);ballMark.position.y=1.884;
  for(let i=0;i<3;i++){
    const edge=ring(ballMark,.953,0,0xffed90,.013,true);
    edge.rotation.set(i===0?PI/2:0,i===1?PI/2:0,0);
  }
  const isolated=ball(scene,0,0,false);
  const tin=new T.Group();scene.add(tin);
  mesh(tin,cyl(1,.41),material('grip',orange,null,0,1,false));
  mesh(tin,cyl(.95,.16),material('plain',[203,78,24],null,0,1,false),-.256);
  mesh(tin,cyl(.92,.025),material('plain',[251,153,40],null,0,1,false),.205);
  ring(tin,.90,.222,0xffb853,.011);
  const pingIdeal=mesh(scene,sphereGeo,ideal),footIdeal=mesh(scene,sphereGeo,ideal);
  let football;
  let lastW=0,lastH=0;
  const place=(obj,[x,y,scale])=>{obj.position.set(x,-y,0);obj.scale.setScalar(Math.max(.001,scale));obj.visible=scale>.01};
  return (w,h,s,l)=>{
    if(lastW!==w||lastH!==h){
      lastW=w;lastH=h;
      const dpr=Math.min(2.2,window.devicePixelRatio||1,Math.sqrt(2150000/w/h));
      renderer.setSize(Math.round(w*dpr),Math.round(h*dpr),false);
      camera.left=-w/2;camera.right=w/2;camera.top=h/2;camera.bottom=-h/2;camera.updateProjectionMatrix()
    }
    place(tube,l.tube);
    tube.visible=s.open<.997||s.end>0;
    tube.rotation.set(s.tip,s.turn,s.roll,'ZXY');
    const t=s.mix;
    cut.value=t<=0?-3.1:t*6-3;
    packageGroup.visible=t<.9999;
    abstractGroup.visible=t>.0001;
    lid.position.y=l.capLift;
    b1.visible=s.open<=.0001||s.end>0;
    const size=Math.max(.001,t*6);
    body.scale.y=size;body.position.y=-3+size/2;
    hi.position.y=scan.position.y=bloom.position.y=-3+size;
    scan.visible=bloom.visible=t<.9999;
    cage.visible=s.choice==='box'&&s.open===0;
    ballMark.visible=s.choice==='ball'&&s.open===0;
    if(s.open>.0001) {
      const trans=s.end>0?t:0;
      if(l.soccer[2] && !football){
        footTex=tex(soccerArt(T));football=mesh(scene,sphereGeo,material('soccer',white,footTex,0,1,false))
      }
      place(isolated,l.ball);place(tin,l.tin);
      tin.rotation.set(s.lid,s.turn*.77,s.roll,'ZXY');
      isolated.position.z=stateDepth(s,l);
      isolated.rotation.set(s.tip-.25*ease((s.open-.6)/.4),s.turn+.02,s.roll,'ZXY');
      if(football){place(football,l.soccer);football.rotation.set(s.tip+.3,s.turn-.11,s.roll,'ZXY')}
      // Match the balls to the ideal spheres without changing radius or center.
      for(const [m,actual,coords] of [[pingIdeal,isolated,l.ball],[footIdeal,football,l.soccer]]){
        if(!actual)continue;
        place(m,coords);m.visible=trans>0;
        actual.visible=trans<1&&coords[2]>0;
        if(trans>0&&trans<1){
          actual.material.transparent=true;
          actual.material.uniforms.amount.value=trans;
          m.scale.multiplyScalar(.999);
        }else {actual.material.transparent=false;actual.material.uniforms.amount.value=0}
      }
    } else {
      if(football)football.visible=false;
      isolated.visible=tin.visible=pingIdeal.visible=footIdeal.visible=false;
    }
    renderer.render(scene,camera);
  }
}
// Software orthographic projection. Used when WebGL is blocked or the graphics
// context is lost. The model, tilt, inspection plane and hit targets stay live.
function software(canvas){
  const g=canvas.getContext('2d');
  let W=0,H=0;
  function stroke(points,c,width,close=false){
    g.beginPath();points.forEach(p=>g.lineTo(...p));if(close)g.closePath();
    g.lineWidth=width;g.strokeStyle=c;g.stroke()
  }
  function colors(c,list){list.forEach((v,i)=>c.addColorStop(i/(list.length-1),v));return c}
  function ov(x,y,rx,ry,col){
    g.beginPath();g.ellipse(x,y,rx,Math.max(.0003,ry),0,0,TAU);g.fillStyle=col;g.fill()
  }
  function at([x,y,r],f){
    if(r<.001)return;
    g.save();g.translate(x,y);g.scale(r,r);f();g.restore()
  }
  function ball(x,y,r,s,id='ping',amount=0){
    at([x,y,r],()=>{
      g.beginPath();g.arc(0,0,1,0,TAU);g.clip();
      function globe(cols){
        ov(0,0,1,1,colors(g.createRadialGradient(-.39,-.54,.02,0,0,1.12),cols))
      }
      if(id==='ping'){
        globe(['#fff8c1','#ffbd4c','#ff9822','#f4760a','#ce4a00','#ffe590']);
        g.save();g.translate(.86*Math.sin(s.turn),.6*Math.sin(s.tip));
        g.scale(Math.cos(s.turn),Math.cos(s.tip));g.rotate(-s.roll);
        if(Math.cos(s.turn)>0&&Math.cos(s.tip)>0){
          g.fillStyle='#71330d';g.textAlign='center';g.font='italic bold .25px Arial';g.fillText('40+',0,.08);
          g.font='.13px sans-serif';g.fillText('★★★',0,-.17)
        }g.restore()
      }else{
        globe(['#fff','#fffceb','#ebf2ed','#b8c6d0','#758e9d','#4f7192']);
        for(let i=-1;i<5;i++){
          const phi=i*TAU/5-s.roll+s.turn, X=i===-1?0:.923*Math.sin(phi),Y=i===-1?0:-.923*Math.cos(phi);
          g.save();g.translate(X,Y);g.rotate(phi);
          g.fillStyle='#192941';g.beginPath();for(let k=0;k<5;k++)g.lineTo(.337*Math.sin(k*TAU/5+s.turn-s.roll),-.337*Math.cos(k*TAU/5+s.turn-s.roll));g.fill();
          if(i>=0)stroke([[0,0],[0,.23],[-.27,.42],[-.55,.15]],'#27374e',.025);
          g.restore()
        }
      }
      if(amount>0){g.globalAlpha=amount;globe(['#d9fffe','#74f6fa','#24b1ef','#0d70ba','#004d98','#5bfaf9'])}
    });
  }
  function part(low,high,tilt,palette,top,glow=false){
    if(low>=high)return;
    const cs=Math.cos(tilt),sn=Math.sin(tilt),ry=Math.abs(sn);
    const a=-high*cs,b=-low*cs;
    const grad=colors(g.createLinearGradient(-1,0,1,0),palette);
    const up=sn*cs>=0, f=up?Math.min(a,b):Math.max(a,b);
    ov(0,Math.min(a,b),1,ry,grad);ov(0,Math.max(a,b),1,ry,grad);
    g.fillStyle=grad;g.fillRect(-1,Math.min(a,b),2,Math.abs(b-a));
    const k=up?Math.max(a,b):Math.min(a,b);
    if(glow){
      g.beginPath();g.ellipse(0,k,1,ry,0,up?0:PI,up?PI:TAU);g.strokeStyle='#99fffe';g.lineWidth=.028;g.stroke()
    }
    ov(0,f,1,ry,top);if(glow){g.strokeStyle='#cbffff';g.lineWidth=.034;g.stroke()}
  }
  function tube(s,coords,lift){
    at(coords,()=>{
      g.rotate(-s.roll);
      const cs=Math.cos(s.tip),sn=Math.sin(s.tip),a=-3+6*s.mix;
      const blue=['#103963','#234973','#133465','#09142c'],cap=['#159092','#63e6c9','#3098a3','#126782'];
      if(s.mix<1){
        for(let i=-1;i<=1;i++)if(i<1||!s.open||s.end>0)ball(0,-i*1.884*cs,.942,{...s,roll:0,turn:s.turn+(1-i)*.98});
        part(-2.88,2.83,s.tip,['#c3f9ffaf','#f1ffff16','#b8ecff0a','#e4fcff3c','#b1fcff13','#edf8ff6f'],'#cbf6ff3d');
        part(-3,-.99,s.tip,blue,'#235569');
        g.save();g.translate(.75*Math.sin(s.turn),1.96*cs);g.scale(1,cs);
        if(Math.cos(s.turn)>.25){
          g.fillStyle='ivory';g.textAlign='center';g.font='italic 900 .55px Arial';g.fillText('SPIN',0,.18);
          g.fillStyle='#ffb93b';g.font='.15px sans-serif';g.fillText('★★★',0,-.26);
          stroke([[-.89,.76],[.89,.47]],'#4beee2',.07);
        }g.restore();
        part(2.81+lift,3+lift,s.tip,cap,'#4bdeca');
        if(sn>0){g.save();g.translate(0,-(3+lift)*cs);g.scale(1,sn);g.rotate(s.turn);g.fillStyle='#fff';g.textAlign='center';g.font='italic 900 .36px Arial';g.fillText('SPIN',0,.11);g.restore()}
        if(s.choice==='ball'){
          g.beginPath();g.arc(0,-1.884*cs,.958,0,TAU);g.strokeStyle='#fff479';g.lineWidth=.04;g.stroke()
        }
        if(s.choice==='box'){
          const point=(i,j)=>[1.414*Math.cos(s.turn+i*PI/2+PI/4),j*3*cs-1.414*Math.sin(s.turn+i*PI/2+PI/4)*sn];
          for(let j of [-1,1])stroke([0,1,2,3].map(i=>point(i,j)),'#ffcc42',.033,true);
          for(let i=0;i<4;i++)stroke([point(i,1),point(i,-1)],'#ffcc42',.029)
        }
      }
      part(-3,a,s.tip,['#b2ffff','#18e0fb','#1daee4','#085eb0','#0987b8'],'#68f6fc',true);
      if(s.mix>0&&s.mix<1){g.beginPath();g.ellipse(0,-a*cs,1,Math.abs(sn),0,0,TAU);g.strokeStyle='#dffffb';g.lineWidth=.044;g.stroke()}
    })
  }
  return (w,h,s,l)=>{
    let d=Math.min(window.devicePixelRatio||1,2);
    if(w!==W||h!==H){W=w;H=h;canvas.width=w*d;canvas.height=h*d}
    g.setTransform(d,0,0,d,0,0);g.clearRect(0,0,w,h);g.translate(w/2,h/2);
    if(s.open<.997||s.end)tube(s,l.tube,l.capLift);
    if(s.open>0){
      ball(...l.ball,s,'ping',s.end?s.mix:0);ball(...l.soccer,s,'soccer',s.end?s.mix:0);
      at(l.tin,()=>{g.rotate(-s.roll);part(-.33,.218,s.lid,['#fd9','#f92','#c60'],'#ff9a22')})
    }
  }
}
window.makeGeometryView=function(canvas,backup,onLoss){
  let draw;
  function useSoftware(){
    canvas.hidden=true;backup.hidden=false;draw=software(backup);
  }
  try{
    const options={alpha:true,antialias:true,powerPreference:'low-power',premultipliedAlpha:true};
    const gl=window.THREE&&(canvas.getContext('webgl2',options)||canvas.getContext('webgl',options));
    if(!gl)useSoftware();
    else{
      draw=gpu(canvas,window.THREE,gl);
      canvas.addEventListener('webglcontextlost',()=>{useSoftware();onLoss()},{once:true})
    }
  }catch(err){console.warn('Using software projection.',err);useSoftware()}
  return function(w,h,s){
    const l=layout(w,h,s);
    try{draw(w,h,s,l)}catch(e){if(canvas.hidden)throw e;useSoftware();draw(w,h,s,l)}
    return l;
  }
};
})();
