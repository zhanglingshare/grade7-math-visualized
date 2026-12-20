/* 烽火山河 • 实时战场。世界坐标以米计，蓝队朝 -Z，镜头随玩家跟进。
   同类部件共用一次 GPU 绘制。移动设备只需要本站已有的 Three 运行库。 */
(function(){
'use strict';
const {sin,cos,PI,abs,floor,max,min,pow,sqrt}=Math,TAU=PI*2;
const limit=(v,a=0,b=1)=>min(b,max(a,v)),lerp=(a,b,f)=>a+(b-a)*f;
const fract=a=>a-floor(a),random=a=>fract(4573.47219*sin(15.417*a+2.521)),cycle=(a,b)=>a-b*floor(a/b);
const setting=[
 // sky, horizon, fog, lit, shadow, earth, haze, distance
 ['#3a6681','#ffd89b','#e7b883','#ffda96','#4a5066','#a1794b','#fed7a3',51],
 ['#091225','#476983','#365678','#ffbf88','#313f63','#34404a','#7199b6',41],
 ['#5c4a52','#ffb869','#d39468','#ffd387','#554553','#856046','#ffc579',60],
 ['#21546e','#e6e4bf','#a0c8c8','#ffe7b2','#365470','#266575','#cbf0ec',71],
 ['#463339','#f4ae63','#b97c52','#ffbd6b','#5b464a','#885639','#fac686',37],
 ['#305064','#ffdaa2','#c4a478','#ffe8b5','#524b5c','#818060','#efcf82',80]
];
function init(canvas){
 const T=window.THREE;
 if(!T)throw Error('missing game runtime');
 const engine=new T.WebGLRenderer({canvas,alpha:true,antialias:false,powerPreference:'high-performance',preserveDrawingBuffer:false});
 engine.setClearColor(0,0);
 const scene=new T.Scene(), camera=new T.PerspectiveCamera(49,1,.08,130);
 const matrix=new T.Matrix4(), pos=new T.Vector3(),scale=new T.Vector3(), rot=new T.Quaternion(),euler=new T.Euler(),up=new T.Vector3(0,1,0),dir=new T.Vector3();
 const basis=[new T.Matrix4()],colors=new Map(),col=s=>{if(!colors.has(s))colors.set(s,new T.Color(s));return colors.get(s)};
 let level=0,clock=0,region=-1,round=0,w=0,h=0,width=0,height=0,speed=0,run=0,steer=0, lean=0,shootAt=-10;
 let fog=setting[0],scouts=[],old=new Set(),elapsed=0,volley=null,particles=[],stamps=new Map(),flash=0,focus=0;
 const env={mist:{value:col('#e0b888')},sun:{value:col('#ffecb8')},far:{value:50},night:{value:0},tick:{value:0}};
 // The light camera follows the unit column. Render a small depth atlas for contact and shadows.
 const size=768,depthRT=new T.WebGLRenderTarget(size,size,{minFilter:T.NearestFilter,magFilter:T.NearestFilter});
 const light=new T.OrthographicCamera(-17,17,17,-17,.1,70),sunMatrix=new T.Matrix4();
 light.position.set(11,23,-20);light.lookAt(0,0,-6);light.updateMatrixWorld();
 sunMatrix.multiplyMatrices(light.projectionMatrix,light.matrixWorldInverse);
 const shadowPass=new T.ShaderMaterial({
 vertexShader:`void main(){gl_Position=projectionMatrix*viewMatrix*instanceMatrix*vec4(position,1.);}`,
 fragmentShader:`void main(){gl_FragColor=vec4(gl_FragCoord.zzz,1.);}`});
 // Seamless terrain noise, generated once and sampled in world space.
 const da=new Uint8Array(256*256*4);
 for(let j=0;j<256;j++)for(let k=0;k<256;k++){
  let s=0;
  for(let span of [2,4,8,16,32,64]){
    let dx=k%span/span,dy=j%span/span,nn=(u,v)=>random(256*cycle(floor(k/span)+u,256/span)+cycle(floor(j/span)+v,256/span));
    s+=lerp(lerp(nn(0,0),nn(1,0),dx),lerp(nn(0,1),nn(1,1),dx),dy)
  }
  let o=(j*256+k)*4;da[o]=limit(s/6)*255;da[o+1]=random(o)*255;da[o+2]=255;da[o+3]=255;
 }
 const grain=new T.DataTexture(da,256,256,T.RGBAFormat);
 grain.wrapS=grain.wrapT=T.RepeatWrapping;grain.magFilter=grain.minFilter=T.LinearFilter;grain.needsUpdate=true;
 Object.assign(env,{lightMap:{value:depthRT.texture},grain:{value:grain},sunMatrix:{value:sunMatrix},scroll:{value:0},zone:{value:0},shadows:{value:1}});
 const surface=new T.ShaderMaterial({uniforms:env,
 vertexShader:`uniform vec3 mist,sun;uniform float far,night,tick;
 uniform mat4 sunMatrix; varying vec3 shade,pt,uvz; varying float fog,fire;
 void main(){
 mat4 m=instanceMatrix;
 vec3 world=(m*vec4(position,1.)).xyz;
 vec4 p=viewMatrix*vec4(world,1.);
 vec3 n=normalize(mat3(m)*(normal/vec3(dot(m[0].xyz,m[0].xyz),dot(m[1].xyz,m[1].xyz),dot(m[2].xyz,m[2].xyz))));
 vec3 v=normalize(cameraPosition-world);
 vec3 l=normalize(vec3(.45,.91,-.58));
 float d=max(0.,dot(l,n));
 float rim=pow(1.-max(0.,dot(v,n)),3.)*max(dot(l,n)+.23,0.);
 vec3 light=vec3(.43,.51,.63)+n.y*.115+sun*d*.65;
 light=mix(light,light*vec3(.63,.74,.9),night);
 vec3 value=instanceColor*light+sun*(rim*.58+pow(max(0.,dot(n,normalize(l+v))),18.)*.19);
 if(night>0.01){float torch=pow(max(0.,1.-abs(world.z-2.)/5.),2.);value+=instanceColor*vec3(.76,.30,.08)*torch;}
 fire=step(.989,instanceColor.r)*(1.-step(.65,instanceColor.b));
 if(fire>.5)value=instanceColor*(1.09+.10*sin(tick*18.));
 float dist=clamp((-p.z-6.)/far,0.,1.);
 fog=dist*(1.61-.62*dist);
 pt=world;
 shade=value;
 uvz=(sunMatrix*vec4(world,1.)).xyz*.5+.5;
 gl_Position=projectionMatrix*p;
 }`,fragmentShader:`uniform sampler2D lightMap,grain;
 uniform float scroll,tick,night,zone,shadows;uniform vec3 mist;
 varying vec3 shade,pt,uvz;varying float fog,fire;
 void main(){
 vec3 color=shade;
 vec2 k=vec2(pt.x+pt.y*.16,pt.z-scroll+pt.y*.82);
 vec2 noise=texture2D(grain,k*.114).rg;
 float a=noise.r-.5,b=noise.g-.5;
 color*=1.+.3*a+.048*b;
 if(pt.y<.062){
   float sunspot=texture2D(grain,k*.025).r;
   if(zone==3.){
     float water=texture2D(grain,k*vec2(.036,.42)+vec2(tick*.037,0.)+a*.06).r;
     color=color*vec3(.74,.88,.91)+vec3(.6,.78,.8)*pow(max(0.,water+.18*a),3.2);
     color+=vec3(.86,.84,.56)*smoothstep(.59,.86,water)*max(0.,1.-abs(pt.x-1.)*.21);
   }else{
    color*=.57+sunspot*.64+.68*a+.11*b;
    if(zone==0.||zone==4.){
      float v=abs(abs(pt.x+.056*a)-1.48);
      float track=1.-smoothstep(.02,.15,abs(v-.31));
      color*=1.-.16*track;
    }
    if(zone==1.){color+=vec3(.43,.16,.052)*max(0.,1.-abs(abs(pt.x)-3.33+a*.75))*(.42+b*.77);}
   }
 }
 float depth=1.-smoothstep(.34,.5,max(abs(uvz.x-.5),abs(uvz.y-.5)));
 if(depth>0.&&fire<.5&&shadows>.5&&zone!=1.){
   float z0=uvz.z-.0036;
   float occl=step(texture2D(lightMap,uvz.xy).r,z0);
   occl+=step(texture2D(lightMap,uvz.xy+vec2(.00091,-.00091)).r,z0);
   occl+=step(texture2D(lightMap,uvz.xy-vec2(.00091,-.00091)).r,z0);
   color*=mix(vec3(1.),vec3(.53,.63,.81),depth*occl/3.);
 }
 color=mix(color,mist,fog);
 gl_FragColor=vec4(color,1.);
 }`});
 const shadowMat=new T.ShaderMaterial({transparent:true,depthWrite:false,
 vertexShader:`varying vec2 q;void main(){q=position.xz*2.;gl_Position=projectionMatrix*viewMatrix*instanceMatrix*vec4(position,1.);}`,
 fragmentShader:`varying vec2 q;void main(){gl_FragColor=vec4(.05,.03,.055,.52*(1.-smoothstep(.12,1.0,dot(q,q))));}`});
 const batches=[];
 function batch(g,cap,mat=surface){
  const mesh=new T.InstancedMesh(g,mat,cap);mesh.frustumCulled=false;mesh.setColorAt(0,col('#ffffff'));mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);mesh.instanceColor.setUsage(T.DynamicDrawUsage);scene.add(mesh);
  const b={mesh,cap,n:0};batches.push(b);return b;
 }
 function solid(g){if(g.index)g=g.toNonIndexed();g.computeVertexNormals();return g}
 const box=batch(new T.BoxGeometry(1,1,1),5100),gem=batch(new T.DodecahedronGeometry(.5),1900),ball=batch(solid(new T.SphereGeometry(.5,10,7)),350),
 log=batch(solid(new T.CylinderGeometry(.5,.5,1,7)),2450),tip=batch(solid(new T.ConeGeometry(.5,1,7)),1350),roof=batch(solid(new T.CylinderGeometry(.24,.71,1,4,PI/4)),470),
 rock=batch(solid(new T.CylinderGeometry(.33,.58,1,7)),620),plane=batch(new T.PlaneGeometry(1,1).rotateX(-PI/2),250,shadowMat);
 function group(x,y,z,size=1,ry=0,rx=0,rz=0){
  const b=basis[++level]||(basis[level]=new T.Matrix4());
  b.compose(pos.set(x,y,z),rot.setFromEuler(euler.set(rx,ry,rz,'YXZ')),scale.setScalar(size));b.premultiply(basis[level-1])
 }
 function pop(){level--}
 function put(b,color){
  if(b.n===b.cap)return;
  if(level)matrix.premultiply(basis[level]);
  b.mesh.setMatrixAt(b.n,matrix);b.mesh.setColorAt(b.n++,col(color))
 }
 function m(b,color,x,y,z,a,d,e,rx=0,ry=0,rz=0){
  matrix.compose(pos.set(x,y,z),rot.setFromEuler(euler.set(rx,ry,rz,'YXZ')),scale.set(a,d,e));put(b,color)
 }
 function bar(color,x,y,z,X,Y,Z,thick,b=log,wide=thick){
  dir.set(X-x,Y-y,Z-z);const len=dir.length();if(len<.0001)return;
  matrix.compose(pos.set((x+X)*.5,(y+Y)*.5,(z+Z)*.5),rot.setFromUnitVectors(up,dir.multiplyScalar(1/len)),scale.set(thick,len,wide));put(b,color)
 }
 function blob(x,z,a,b,y=.035){m(plane,'#000000',x,y,z,a,1,b)}
 const blue='#137da9',red='#cc3422',brass='#edb863',iron='#273549',gold='#ffd068',wood='#70391d',rope='#c59352',dark='#201c25',tile='#293344',paper='#f6e6bb';
 const RGB=['#a95026','#e3b273','#603524','#64352e','#cdb796'];
 function banner(x,y,z,size,color,phase,side=false){
  group(x,y,z,size,side?PI/2:0);
  bar(wood,0,-1.78,0,0,.13,0,.052);m(tip,brass,0,.17,0,.125,.25,.125);
  let lastX=0,lastY=0;
  for(let k=0;k<7;k++){
   let u=(k+1)/7,v=clock*7+phase-u*5;
   let x=u*(.298+.165*sin(v)),y=u*(-.11+.069*cos(v+.44));
   let ht=k>=5?.56-(k-4)*.08:.58;
   m(box,color,(x+lastX)*.5,(y+lastY)*.5-.29,k*.136+.068,.026,ht,.169,-(y-lastY)*6,(x-lastX)*6);
   m(box,brass,x*.5+lastX*.5,y*.5+lastY*.5-.014,k*.136+.068,.032,.025,.162,-(y-lastY)*6,(x-lastX)*6);
   if(k===1||k===2)m(box,paper,x,y-.3,k*.136+.068,.035,k===1?.22:.12,.148);
   lastX=x;lastY=y;
  }
  pop()
 }
 // A rigid upper body on a moving pelvis. Arms pivot independently of the chest.
 function warrior(team,phase,type,detail=1){
  const man=team===blue?'#162e48':'#4a1c21',steel='#56586b',skin='#c58058',tt=clock*8+phase,walk=type==='foot',ride=type==='ride',work=type==='work',aim=type==='bow';
  const lift=work?max(0,sin(tt*.72))*1.8:0;
  let bob=walk?.043*abs(sin(tt)):ride?.042*sin(phase):0;
  if(walk)for(let k of [-1,1]){
   const stride=sin(tt)*k;
   const foot=.39*stride;
   const Y=-.77+.21*max(0,k*cos(tt));
   const knee=-.13+.19*stride;
   bar(man,.115*k,0,0,.13*k,-.36,knee,.19);
   bar(dark,.13*k,-.36,knee,.14*k,Y,foot,.145);
   m(box,dark,.14*k,Y,foot-.05,.153,.11,.25);
  }
  group(0,bob,0,1,aim?.5:0,ride?-.19:work?-.25+.11*lift:walk?-.14:-.03);
  m(rock,man,0,.14,0,.48,.40,.34);m(rock,iron,0,.385,0,.55,.32,.39);
  m(log,brass,0,.15,0,.51,.067,.396);
  if(detail){
   for(let l=0;l<3;l++)m(log,steel,0,.225+l*.086,0,.494-l*.029,.016,.365-l*.025)
   m(gem,brass,0,.384,-.18,.157,.19,.068)
  }
  m(log,team,0,.536,0,.375,.11,.328);m(gem,skin,0,.69,-.045,.293,.35,.294);
  m(rock,iron,0,.794,-.018,.39,.20,.40);m(log,brass,0,.743,-.04,.398,.042,.424);
  m(gem,iron,0,.682,.088,.338,.295,.22);
  m(box,dark,0,.688,-.18,.20,.024,.019);
  m(gem,brass,0,.921,-.01,.129,.128,.132);
  bar(team,0,.95,0,0,1.012,.12,.093);bar(team,0,1.012,.12,.04*sin(tt),.95+.046*cos(tt),.29,.09,tip);
  for(let k of [-1,1]){
   let a=walk?k*sin(tt)*.36:0,hand=ride?-.54:aim?k===-1?-.74:-.18:work?-.54:-.32+a;
   const hy=ride?.2:aim?.54:work?.38+lift*.42:.115-a*.4;
   let ex=.31*k,ey=.25+(aim?.24:0)+lift*.19,ez=ride?-.21:aim?-.28:work?-.24:a*.55;
   bar(man,k*.22,.47,0,ex,ey,ez,.152);
   bar(steel,ex,ey,ez,k*.17,hy,hand,.121);
   m(gem,skin,k*.17,hy,hand,.128,.123,.153);
   m(rock,iron,k*.252,.457,0,.264,.22,.29,0,0,k*.26);
   m(log,brass,k*.253,.413,0,.256,.029,.299,0,0,k*.26);
   if(k===1&&work){let Y=hy-.32+.46*lift,Z=hand-.44;bar(wood,.17,hy,hand,.17,Y,Z,.064);m(box,iron,.17,Y,Z,.255,.18,.182)}
  }
  if(aim){
   for(let k of [-1,1]){bar(brass,-.17,.54,-.74,-.15,.54+k*.63,-.49,.039);bar(paper,-.15,.54+k*.63,-.49,.17,.54,-.18,.011)}
   bar(wood,.17,.54,-.18,-.26,.54,-1.06,.024)
  }else if(!work){
   bar(wood,.25,-.41,.52,.112,1.08,-.97,.039);bar('#e0d8b4',.112,1.08,-.97,.08,1.32,-1.18,.092,tip);
  }
  if(detail&&!work){
   let sy=.5,sz=.154;
   for(let j=0;j<5;j++){
    const f=(1+j)/5,h=.514-f*(ride?.68:.69)+f*.093*sin(tt-4*f),z=.154+f*(ride?.76:.47);
    let a=(sy+h)*.5,b=(z+sz)*.5,ang=Math.atan2(h-sy,z-sz);
    m(box,team,.035*f*cos(tt),a,b,.46+f*.22,.045,Math.hypot(h-sy,z-sz)+.045,-ang,.06*f*sin(tt));
    for(let k of [-1,1])m(box,brass,k*(.19+.1*f)+.036*f*cos(tt),a,b,.02,.054,Math.hypot(h-sy,z-sz)+.035,-ang)
    sy=h;sz=z
   }
  }
  pop()
 }

 // Four-beat gallop. Stance sweeps rearward, then the hoof folds under the chest.
 function cavalry(team,ph,hue=0,leader=false,detail=1){
  const color=RGB[hue%RGB.length],mane=hue===1?'#6c3726':'#291c1f';
  const a=ph*TAU,bounce=.09*sin(a*2-.5)+.055*sin(a),head=.052*cos(a*2);
  blob(-.12,0,1.4,3.18);
  for(const k of [-1,1])for(let front of [false,true]){
   const z=front?-.55:.59,phase=fract(ph+(k===1?.14:0)+(front?.48:0));
   let stance=phase<.36,u=stance?phase/.36:(phase-.36)/.64;
   const oz=z+(stance?1.44*(u-.5):.72*cos(u*PI))+(front?-.07:0);
   const oy=.089+(stance?0:(.36+.12*(front?1:0))*sin(PI*u)**2);
   const top=1.20+bounce+(front?head:-head);
   const dir=front?1:-1,fold=stance?.06:.12+.29*sin(u*PI);
   let iz=lerp(z,oz,.43)-dir*fold,iy=lerp(top,oy,.45)+.055;
   let az=lerp(iz,oz,.70)+dir*(stance?.07:.145),ay=lerp(iy,oy,.71);
   let x=k*.215;
   if(detail)m(gem,color,x,top-.055,z,.34,.67,.493);
   bar(color,x,top,z,x,iy,iz,front?.19:.25);
   bar(color,x,iy,iz,x,ay,az,.128);
   bar(mane,x,ay,az,x,oy,oz,.102);
   m(gem,mane,x,oy,oz-.027,.155,.177,.227);
  }
  group(0,1.24+bounce,0,1,0,head*.7);
  const shape=detail?ball:gem;
  m(shape,color,0,.005,.02,.78,.87,1.96);
  m(shape,color,0,.022,-.509,.77,.9,.96);
  m(shape,color,0,.061,.582,.816,.91,.94);
  m(log,team,0,.1,0,.862,.79,.909,PI/2);
  m(box,brass,0,.072,0,.874,.094,.796);
  m(gem,wood,0,.404,0,.88,.239,.819);
  group(0,.139,-.59,1,0,head-.045);
  bar(color,0,-.02,0,0,.78,-.518,.486,rock);
  m(gem,color,0,.233,-.16,.52,.724,.696,-.52);
  bar(mane,0,.18,.21,0,.843,-.495,.207);
  m(shape,color,0,.79,-.598,.379,.45,.51,.12);
  bar(color,0,.795,-.605,0,.493,-1.025,.328,rock);
  m(gem,mane,0,.506,-1.005,.28,.256,.28);
  m(log,brass,0,.597,-.911,.319,.068,.318,.944);
  for(let k of [-1,1]){
    m(tip,color,k*.126,1.04,-.522,.12,.261,.153,-.17,0,-k*.29);
    m(gem,dark,k*.165,.811,-.727,.055,.062,.054);
    if(detail)m(gem,paper,k*.183,.825,-.734,.023,.024,.021);
    bar(wood,k*.13,.574,-.93,k*.19,.916,-.55,.033);
    bar(wood,k*.165,.597,-.911,k*.23,.37,.084,.025)
  }
  pop();
  let tx=0,ty=.302,tz=.925;
  for(let j=0;j<4;j++){
   let x=sin(a-j*.48)*.12,y=ty-.165+sin(a-1.4*j)*.065,z=tz+.154;
   bar(mane,tx,ty,tz,x,y,z,.177-.018*j);tx=x;ty=y;tz=z;
  }
  for(let k of [-1,1]){
   bar(iron,k*.18,.41,.076,k*.43,.08,-.288,.195);
   bar(dark,k*.43,.08,-.288,k*.43,-.33,-.101,.148);
   m(box,dark,k*.43,-.31,-.159,.169,.134,.249);
   m(box,brass,k*.43,-.38,-.157,.18,.042,.156)
  }
  group(0,.477,.084,1);warrior(team,a*2,'ride',detail);pop();
  if(leader)banner(-.44,2.18,.16,1.13,team,ph);
  pop()
 }
 function walker(team,p,job='foot',detail=1){
  blob(0,0,1,.85);group(0,.83,0);warrior(team,p,job,detail);pop()
 }
 function cart(a,ram,team=red){
  blob(0,0,2.85,3.92);
  m(box,wood,0,.73,0,1.66,.39,2.95);
  for(let side of [-1,1]){
   for(let j of [-1,1]){
    let z=j*.95;group(side*.955,.534,z,1,0,a);
    m(log,'#372622',0,0,0,1.07,.21,1.07,0,0,PI*.5);
    m(log,'#87552f',side*.034,0,0,.929,.226,.929,0,0,PI*.5);
    for(let k=0;k<5;k++)m(box,'#c08146',side*.157,0,0,.059,.076,.883,k*PI/5);
    m(log,brass,side*.182,0,0,.23,.154,.23,0,0,PI/2);
    pop();
   }
   if(ram)for(let k=0;k<3;k++)m(box,'#94583c',side*.86,1.09+.302*k,0,.18,.277,3.075)
  }
  if(ram){
   for(let k of [-1,1])m(box,iron,k*.54,2.05,0,1.38,.121,3.37,0,0,-k*.54);
   m(log,wood,0,1.36,-.69,.57,4.85,.57,PI/2);m(tip,iron,0,1.36,-3.25,.651,.61,.651,-PI*.5);
   for(let k=0;k<4;k++)m(box,brass,0,1.30,-1.37+.91*k,1.93,.912,.073)
  }else{
   for(let i=0;i<9;i++)m(gem,'#dda963',i%3*.495-.5,1.112,.83*floor(i/3)-.83,.633,.61,.98);
   m(box,'#956234',0,1.051,0,1.79,.211,2.67)
  }
  banner(-.77,ram?3.87:2.98,1.13,1.29,team,1)
 }
 function boat(team,ph){
  group(0,.13+.093*sin(clock*2.1+ph),0,1,0,.038*sin(clock*1.65+ph),.048*cos(clock*1.63+ph));
  m(rock,'#5c2c1f',0,.31,0,3.6,.88,7.01,PI);
  m(box,wood,0,.64,0,2.43,.52,5.23);
  m(box,'#cb8442',0,.90,0,2.48,.17,5.25);
  for(let k of [-1,1]){
   for(let j=0;j<2;j++)m(box,team,k*1.245,.546+j*.34,0,.075,.166,5.22);
   for(let j=0;j<7;j++){
    let z=j*.8-2.4;bar(wood,k*1.16,.95,z,k*1.16,1.34,z,.085)
    let p=clock*3.24+ph;bar('#a36337',k*1.06,1.12,z,k*2.51,.128+.22*sin(p),z+cos(p)*.73,.087)
   }
   bar(brass,k*1.16,1.34,-2.48,k*1.16,1.34,2.45,.076)
  }
  m(roof,wood,0,.97,-2.6,2.411,.76,1.6,PI);
  m(gem,brass,0,1.42,-3,.45,.57,.607);
  for(let side of [-1,1])for(let j=0;j<3;j++){
      group(side*.89,.94,j*.78-1.78,.56,side*1.25);
      walker(team,j,'bow',0);pop()
    }
    bar(wood,0,.88,-.2,0,5.81,-.2,.137);
  group(0,0,-.19,1,.69+.098*sin(clock*1.5+ph));
  for(let j=0;j<8;j++){
    let y=1.63+j*.445,z=-.356*sin(j*.412+.21)+.061*sin(ph+clock*3+j*.54);
    m(box,team===blue?'#b7c5ac':'#ba4a28',0,y,z,2.92-j*.119,.505,.139);
    m(box,wood,0,y+.196,z,3.1-j*.119,.038,.17);
    m(box,team,-.45,y,z,.264,.473,.154)
  }
  pop();
  banner(0,6.41,-.2,1.14,team,ph);m(box,wood,0,1.39,1.48,1.841,.813,1.532);for(let j=-1;j<=1;j++)m(box,'#ffbd58',j*.51,1.46,2.27,.36,.39,.08);m(roof,tile,0,2,1.48,2.46,.641,2.058);
  pop();
  for(let s of [-1,1])for(let j=0;j<11;j++){
   let z=cycle(clock*6+1.1*j+ph,12)-2.23;
   m(gem,'#d6ede0',s*(1.4+(z+2.23)*.215),.084+sin(clock*5+j)*.029,z,.21,.087,1.40,0,s*.215)
  }
 }
 function turret(x,y,z,s,storeys,lit){
  group(x,y,z,s);
  m(rock,'#545059',0,1.32,0,5.3,2.74,5.21);
  m(box,'#695b54',0,2.74,0,4.12,.34,4.12);
  for(let j=0;j<storeys;j++){
   let h=2.88+2.05*j,b=3.88-j*.43;
   m(box,'#532d24',0,h+.71,0,b,1.45,b);
   m(box,lit?'#ffaf4a':'#342933',0,h+.88,0,b+.032,.64,b+.032);
   for(let k=-1;k<=1;k++)for(let side of [-1,1]){
    m(box,'#873322',k*b*.44,h+.77,side*b*.51,.182,1.55,.18);
    m(box,'#873322',side*b*.51,h+.77,k*b*.44,.182,1.55,.18)
   }
   m(roof,tile,0,h+1.61,0,b+1.361,.959,b+1.36);
   for(let k of [-1,1])for(let l of [-1,1]){
    bar(tile,k*b*.51,h+1.26,l*b*.51,k*(b*.5+.82),h+1.58,l*(b*.5+.82),.15)
   }
  }
  banner(0,2.9+storeys*2.05+1.56,0,1.3,red,4,true);
  pop()
 }
 function pine(x,y,z,s){
  m(log,'#382b23',x,y+s*.48,z,s*.101,s,s*.101);
  for(let i=0;i<3;i++)m(tip,['#162f2b','#284039','#394e3c'][i],x,y+s*(.55+i*.201),z,(.73-.14*i)*s,.614*s,(.695-.132*i)*s,0,i)
 }

 function firePit(x,y,z,size){
  m(log,'#552b20',x,y-.3*size,z,.164*size,1.17*size,.164*size);
  m(rock,'#372522',x,y+.157*size,z,.58*size,.448*size,.58*size,PI);
  for(let i=0;i<4;i++){
   const u=fract(.47*i+clock*1.93+x);
   m(tip,i%2?'#ffce49':'#ff6420',x+.16*u*size,y+(.33+u*.58)*size,z+.08*cos(i*7.1)*size,(.53-.4*u)*size,(.64-.28*u)*size,.36*size,0,0,-u*.5)
  }
 }
 function skyPaint(){
  const sky=document.getElementById('cloud'),c=sky.getContext('2d');
  sky.width=960;sky.height=720;
  const g=c.createLinearGradient(0,0,0,345);g.addColorStop(0,fog[0]);g.addColorStop(.78,fog[1]);g.addColorStop(1,fog[2]);c.fillStyle=g;c.fillRect(0,0,960,720);
  const sunX=654,sunY=144;
  const grad=c.createRadialGradient(sunX,sunY,9,sunX,sunY,260);
  grad.addColorStop(0,region===1?'#b8e0fc86':'#ffefb9fb');grad.addColorStop(1,region===1?'#7faace00':'#ffdaa000');
  c.fillStyle=grad;c.fillRect(220,0,740,440);
  c.fillStyle=region===1?'#f1f7ff':'#fffce0';c.beginPath();c.ellipse(sunX,sunY,Math.min(62,24*height/width),Math.min(62*width/height,24)*.75,0,0,TAU);c.fill();
  for(let j=0;j<5;j++){
   c.beginPath();c.moveTo(-1,460);
   for(let x=-1;x<=966;x+=4)c.lineTo(x,215+j*26+28*sin(x*.014+j*3)+18*sin(x*.056+j)+7*cos(x*.025+j*4.3)+9*random(x+56*j));
   c.lineTo(969,550);c.closePath();c.fillStyle=region===1?'#13233470':'#56505b46';c.fill();
  }
  for(let j=0;j<124;j++){
    c.fillStyle=region===1?'#bdd9f219':'#fff4cd21';c.beginPath();c.ellipse(random(j+.1)*980,random(j+.2)*308,8+random(j+.6)*154,.53+random(j+.3)*4,-.042,0,TAU);c.fill()
  }
 }
 function land(){
  const city=region===1,sea=region===3,siege=region===2,shop=region===4,table=region===5;
  m(box,fog[5],0,-.275,-22,135,.52,94);
  const band=sea?11:city?5.42:shop?6.8:table?11:siege?12:6;
  if(!city&&!shop){
   for(let s of [-1,1]){
    for(let j=0;j<13;j++){
      const k=j+s*37,rad=5+8*random(k+.08);
      const z=cycle(6.6*j+run*.99,86)-71;
      let y=(sea?11:table?4:siege?5:10)*(1+1.13*random(k+.18)),x=s*(band+rad*.52+random(k+.5)*2);
      if(!sea&&abs(z)<9)y*=.65;
      if(s>0&&region===0)y*=.63;
      if(region===0)x+=s*2.43;
      m(rock,j%2?'#675541':'#8e735e',x,y*.25,z,rad,y*1.5,rad*1.4,.063*sin(j),k,.13*s);
      m(gem,sea?'#2c5641':'#4a4d36',x,y-.36,z,rad*.76,1.5,rad*.91)
      for(let d=0;d<3;d++)m(rock,d===0?'#827361':'#746657',x-s*(rad*.15+1.69*random(d+k+.12)),y*(.11+.12*d),z+d*1.65,rad*.48,y*(.53+.24*d),rad*.72,.13,k*.91,.15*s);
      if(j%3!==1)pine(x,y,z,2.4);else turret(x,y,z,.73,1,false)
    }
   }
  }
  if(sea){
   for(let j=0;j<620;j++){
    const z=cycle(random(j)*69+run*1.26,69)-57,x=(random(j+.734)-.5)*38;
    const k=clock*2+z*1.9+x*1.6;
    m(gem,j%14===0?'#c3ddd1':j%4?'#356d78':'#255464',x,.028+.017*sin(k),z,.42+random(j+.34)*1.33,.05+.089*random(j+.5),.28+.48*random(j+.18),0,.15*cos(k))
   }
   return
  }
  if(!city){
   for(let j=0;j<450;j++){
    const z=cycle(random(j)*60+run,60)-50;
    const x=(random(j+.422)-.5)*(table||siege?28:14);
    const a=random(j+.3);
    m(gem,j%3===0?'#b08d5a':j%3===1?'#896441':'#c09a60',x,-.021,z,.083+a*.26,.075,.15+random(j+.2)*1.54,0,a*.15)
   }
   for(let s of [-1,1])for(let j=0;j<38;j++){
     const z=cycle(j*1.64+run,62.32)-51,x=s*(band-1.58+random(21*j)*2.83);
     const rad=.45+1.3*random(j+.54);
     m(gem,j%2?'#584735':'#745b41',x,.07,z,rad,.53*rad,rad*.93);
     if(!shop){
      for(let l=0;l<3;l++)m(tip,l===1?'#ddae53':'#95782e',x-s*.75,.237,z+.16*l,.14,.62,.21,0,.64*l,s*.41*(l-1)+.1*sin(clock*3));
      if(j%3===0)pine(x+s*1.63,0,z,2.96+2.4*random(j+.77))
     }
   }
  }else{
   for(let j=0;j<36;j++){
    let z=cycle(j*1.62+run,1.62*36)-49;
    for(let k=-3;k<=3;k++)m(box,(j+k)%3?'#465460':'#4b5562',k*2.11+(j%2)*.96,-.01,z,2.072,.06,1.58);
    m(box,'#b1744d',sin(j*54)*.34+2,.023,z,random(j+8)*.5,.01,1.42)
   }
  }
  if(city||shop)for(let s of [-1,1])for(let j=0;j<9;j++){
    let z=cycle(j*7+run,63)-52;
    const b=band+2.64;
    m(box,city?'#532e2e':'#694634',s*b,2.74,z,5.5,5.47,6.91);
    m(roof,tile,s*b,6,z,9.4,2.072,9.83);
    m(roof,tile,s*b,3.17,z,7.67,1.033,8.4);
    m(box,city?'#ff9234':'#e6a649',s*(band-.14),1.66,z,.064,1.16,5.84);
    for(let f=-5;f<=5;f++)m(box,wood,s*(band-.2),1.68,z+.537*f,.165,1.326,.076);
    for(let k of [-1,1])m(log,'#6f2d25',s*(band-1.095),1.52,z+2.46*k,.296,3.2,.296);
    if(city){
     bar(wood,s*(band-.91),2.768,z,s*(band-1.94),2.768,z,.098);
     m(gem,'#ff4920',s*(band-1.81),2.292,z,.737,.923,.715);
     m(log,brass,s*(band-1.81),1.875,z,.33,.141,.33);
     m(tip,red,s*(band-1.81),1.63,z,.12,.39,.12,PI);
    }else{
     m(log,wood,s*band,1,z,.279,2,.279);
     m(box,wood,s*band,2.8,z,4.32,.25,.25)
    }
  }
  if(siege||table){
   const edge=table?-14:-26;
   for(let j=-5;j<=5;j++){
     let x=j*4;
     m(box,'#706467',x,1.75,edge,4.04,3.51,2);
     for(let k=-1;k<=1;k++)m(box,'#85726b',x+k*1.245,3.79,edge+.635,.67,.726,.66);
     if(j%2===0)banner(x,5.9,edge+.9,1.32,red,j,true)
   }
   for(let k=-1;k<=1;k++)turret(k*11,3.3,edge,1.38,k===0?2:1,true);
   m(box,wood,0,1.79,edge+1.035,3.3,3.59,.13);
   if(siege){
    for(let j=-9;j<=9;j++){
     m(box,'#897668',j*1.17,.373,.7,1.167,.824,1.17);
     m(box,'#877965',j*1.17,.998,.7,.71,.632,.968)
    }
   }
  }
  if(!city&&!shop&&!table&&!siege){
    for(let s of [-1,1])for(let j=0;j<6;j++){
     const z=cycle(10*j+run,60)-49;
     bar(wood,4.12*s,0,z,4.12*s,3.28,z,.113);
     banner(4.12*s,3.44,z,1.73,s<0?blue:red,j,true)
    }
  }
 }
 function worldPoint(x,y,z){
  const v=pos.set(x,y,z).applyMatrix4(basis[level]).project(camera);
  return {x:(v.x*.5+.5)*width,y:(.5-v.y*.5)*height,z:v.z}
 }
 function tag(name,x,y,z,r,info,phase=0){
  
  const point=worldPoint(x,y,z),p2=worldPoint(x,y+r,z);
  if(point.z>1||point.z<0)return;
  const rr=abs(p2.y-point.y);
  if(point.x>10&&point.x<width-10&&point.y>height*.17&&point.y<height*.805&&rr>5)
    scouts.push({name,x:point.x,y:point.y,r:limit(rr,18,min(52,width*.103)),info,phase});
 }
 function warriorPose(j){
    const n=sin(clock*3+j*2.94);
    group(0,0,0,1,0,n*.066);walker(blue,j,'bow');pop()
 }
 function recoil(id){
   if(!old.has(id))return 0;
   const age=clock-stamps.get(id);
   return limit(age*4)*(1-.14*sin(age*16)*Math.exp(-age*2));
 }
 function units(){
   const ss=clock, k=round%5, practice=focus==='fight';
   if(region===0){
    for(let j=0;j<10;j++){
      let z=-4.21-floor(j/2)*4.58+.63*sin(ss*1.51+j*4)+j%2*.92;
      let x=-2.04+(j%2)*1.424+.23*sin(ss+j);
      group(x,0,z,.96+.075*random(j),.13*sin(ss+j));cavalry(blue,run*.222+j*.37,j%5,j%4===1,z>-10);pop();
    }
    const slower=k===1||k===3;
    for(let j=0;j<9;j++){
      let motion=(slower?4.13:11.78)*ss+j*5.8+44.3;
      const z=cycle(motion,52.2)-44;
      if(z>4.2)continue;
      let x=1.24+1.69*(j%2)+.143*sin(ss*1.74+j);
      const hit=recoil('c'+j+'-'+floor(motion/52.2));
      group(x+hit*1.52,0,z,1,(slower?0:PI)+hit*(slower?-.52:.52),0,-.15*hit);
      if(k===3)cart(ss*5,false);else cavalry(red,ss*(slower?1.18:1.98)+j*.36,(j+2)%4,j%2===0,z>-11);
      tag('c'+j+'-'+floor(motion/52.2),0,k===3?1.19:1.973,0,.59,k===3?'粮车':'斥候',z);
      pop()
    }
    group(-.77+steer,0,1,.998,-lean*.15,0,-lean*.09);cavalry(blue,run*.222,2,true);pop()
   }else if(region===1){
    for(let j=0;j<10;j++){
     let motion=ss*5.75+j*5.3+41.37,z=cycle(motion,53)-45,side=j%2?1:-1;
     if(z>3.67)continue;
     const hit=recoil('g'+j+'-'+floor(motion/53));
     group(side*(1.73+.42*sin(j+ss)+hit*.78),0,z,1.12,PI+hit*side*.88);
     walker(red,j);firePit(-.42,1.21,-.16,.68);
     tag('g'+j+'-'+floor(motion/53),-.42,1.62,-.16,.47,'巡灯',z);
     pop()
    }
    group(steer-.63,0,1,1.16,-lean*.12);walker(blue,0);pop()
   }else if(region===2){
    for(let j=0;j<6;j++){
     const dz=ss*1.65+j*4+17.6,z=cycle(dz,24)-24;
     if(z> -2.38)continue;
     const hit=recoil('a'+j+'-'+floor(dz/24));
     group((j%2?.86:-.86)*(2+.5*cos(j)+hit*.92),0,z-hit*1.43,.87,PI+.35*hit,.16*hit,-.24*hit);
     if(hit>.05){firePit(-.52,1.8,-.51,1.25*hit);firePit(.5,1.97,.1,1.7*hit)}
     cart(-ss*2.78,true);
     tag('a'+j+'-'+floor(dz/24),0,1.63,0,1.05,'攻城车',z);pop()
    }
    for(let j=0;j<28;j++){
     let z=cycle(2.07*ss+j*4.155,21.4)-23,x=(j%2?1:-1)*(j%3===0?.6:4.56+(j%4)*1.04);
     group(x,0,z,1,PI);walker(red,j,'foot',0);pop();
    }
    for(let j=-3;j<=3;j++){
     group(j*2.28+(j===0?steer-.63:0),0,1.82,1.02,Math.sin(ss+j)*.32);
     warriorPose(j);pop();
     if(j%2)banner(j*2.32,.9+2.51,1.95,1.55,blue,j)
    }
   }else if(region===3){
    for(let j=0;j<10;j++){
     const dz=floor(j/3)*18.2+ss*6.37+46.2+(j%3)*4.31,z=cycle(dz,65)-65;
     if(z>-2.08)continue;
     const hit=recoil('s'+j+'-'+floor(dz/65));
     group((j%3===0?-5.69:j%3===1?4.78:1.83)+sin(ss*.61+j*3.6)+hit*1.9,0,z,.84+random(j)*.24,j%3===0?0:PI-.09+hit*.68,0,.114*hit);
     boat(j%3===0?blue:red,j);
     if(j%3!==0)tag('s'+j+'-'+floor(dz/65),0,3,-.149,1.53,'战船',z);
     pop()
    }
    group(-1.54+steer*1.1,0,.1,1.08,-lean*.27);boat(blue,1);pop()
   }else if(region===4){
    for(let j=0;j<7;j++){
     const dz=j*5.65+ss*2.36+29.31,z=cycle(dz,39.55)-35;
     const hit=recoil('w'+j+'-'+floor(dz/39.55));
     group(1.246+hit*.76,0,z,.94,PI+.39*hit);
     if(hit>.1)banner(0,1.58,0,.72,blue,j);
     cart(-ss*4.72,false);
     tag('w'+j+'-'+floor(dz/39.55),0,1.24,0,.76,'车轴',z);pop();
     group(2.52,0,z+1,1,PI);walker(red,j);pop();
    }
    for(let j=0;j<7;j++){
     const z=2.12-j*4.96;
     group(-2.39,0,z,1.17,-PI/2);
     walker(blue,j,'work');
     m(box,dark,0,.626,-1,.562,.265,.66);m(log,wood,0,.28,-1,.451,.574,.46);
     m(box,'#ff9631',.17,.80,-1,.234,.045,.556);
     for(let l=0;l<14;l++){
       let f=fract((ss*8+j)*.72/TAU-.5+l*.003);
       if(f<.36)m(gem,'#ffbd47',.17+f*2*cos(l),.83+f*(4+1.6*sin(l*7))-11*f*f,-1+2*f*sin(l),.032,.076,.021,0,l,f*l)
     }pop();
     firePit(-4.3,.63,z-1.94,1.5);
    }
    group(steer-.72,0,1,1.07);walker(blue,1,'bow');pop()
   }else{
    for(let team of [red,blue])for(let j=0;j<32;j++){
     const sign=team===red?-1:1;
     let dz=ss*1.51+floor(j/8)*2.85+(j%8)*.037+(sign<0?6:2),z=cycle(dz,11.82);
     let x=((j%8)-3.5)*1.27+.18*sin(ss+j+.2);
     const hit=sign<0?recoil('f'+j+'-'+floor(dz/11.82)):0;
     group(x+hit*.56,0,(z-11.61)*-sign-2-hit*1.45,.834,sign<0?PI+hit*2.5:0,0,hit*.21);
     if(j%4===1)cavalry(team,ss*1.452+j,j%4,true,0);
     else walker(team,j,'foot',0);
     if(j%4===1&&sign<0)tag('f'+j+'-'+floor(dz/11.82),0,2.46,0,.991,'战旗',z);
     pop()
    }
   }
 }

 function arrows(){
  if(region!==2&&region!==5)return;
  const range=region===2?22:15;
  for(let i=0;i<34;i++){
   const f=fract(clock*.713+random(i+4.5)),s=i%2?1:-1;
   const z=1-range*(s>0?f:1-f),x=sin(i*6.92)*6;
   const y=1.73+f*(1-f)*(13+i%4);
   bar('#ffbc5b',x,y,z,x,y-(1-2*f)*.75,z+s*.97,.045);
   if(s<0&&f>.88){
    const tm=(f-.88)*8;
    for(let k=0;k<11;k++)m(gem,'#ff7a24',x+tm*sin(k*2.9),.72+tm*(k%5)*.6,1-tm*.541,.048,.133,.046,0,0,k)
   }
  }
 }
 function draw(time,active,chapter,no,W,H,x,tilt,marked){
  focus=active;clock=time;round=no;old=marked;
  if(!old.size)stamps.clear();
  for(const id of old)if(!stamps.has(id))stamps.set(id,clock);
  const redraw=region!==chapter||width!==W||height!==H;
  if(region!==chapter){
    region=chapter;fog=setting[region];
    env.mist.value=col(fog[2]);env.sun.value=col(fog[3]);env.far.value=fog[7];env.night.value=region===1?1:0
  }
  if(width!==W||height!==H){
   width=W;height=H;
   const ratio=limit(Math.sqrt(595000/(W*H)),.7,min(devicePixelRatio,1.76));
   engine.setSize(Math.round(W*ratio),Math.round(H*ratio),false);
   camera.aspect=W/H
  }
  if(redraw)skyPaint();
  steer=x;lean=tilt;
  const wide=width/height,angle=clock*.57;
  speed=[7.62,3.48,0,4.95,0,0][region];
  run=clock*speed;env.tick.value=clock;
  const sea=region===3, high=region===5,siege=region===2;
  const camY=high?11.4:siege?4.46:sea?5.77:region===4?3.25:region===1?2.13:3.28;
  const camZ=high?12:siege?6.8:sea?10.9:region===1?4.54:region===0?5.94+.86*(1-cos(clock*.59)):6.42;
  const pitch=high?.626:siege?.349:sea?.336:region===4?.307:region===0?.238:.211;
  let dist=limit((.76-wide)*6.1,0,1.5);
  const intro=region===0?1.46*Math.cos(clock*.59)+.27:0;
  const camX=(high?4.71*sin(clock*.21):siege?1.38*sin(clock*.28):region===4?-.6:region===0?.65-intro*.82:-1.94)+.365*sin(angle)+steer*.56;
  const swing=region===0?.057*sin(clock*10.63):region===1?.049*sin(clock*8):sea?.117*sin(clock*1.95):.046*sin(clock*1.82);
  camera.fov=(high?53:sea?50:51)+(region===1?3:0)+dist*4;
  camera.position.set(camX,camY+swing,camZ+dist);
  camera.rotation.set(-pitch+(sea?.012*sin(clock*1.89):.004*sin(clock*2)),Math.atan2(camX-steer*.42,camZ+dist+(high?3.07:region===0?3.08:2.55)),.006*cos(angle)-lean*.021,'YXZ');
  camera.updateProjectionMatrix();camera.updateMatrixWorld();
  scouts.length=0;
  for(const b of batches)b.n=0;
  land();units();arrows();
  for(const b of batches){
   b.mesh.count=b.n;
   b.mesh.instanceMatrix.needsUpdate=true;b.mesh.instanceColor.needsUpdate=true
  }
  env.scroll.value=run;env.zone.value=region;
  if(region!==1&&env.shadows.value){
   plane.mesh.visible=false;scene.overrideMaterial=shadowPass;
   engine.setRenderTarget(depthRT);engine.setClearColor(0xffffff,1);
   engine.render(scene,light);
   engine.setRenderTarget(null);engine.setClearColor(0,0);scene.overrideMaterial=null;plane.mesh.visible=true;
  }
  engine.render(scene,camera);
  return scouts.sort((a,b)=>b.r-a.r)
 }
 return {draw,reduced:()=>env.shadows.value=0,stats:()=>({...engine.info.render,batches:batches.map(b=>b.n)})}
}
window.FHWorld={init};
})();
