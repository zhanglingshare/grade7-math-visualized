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
 light=mix(light,light*vec3(.63,.74,.9),min(1.,night));
 vec3 value=instanceColor*light+sun*(rim*.58+pow(max(0.,dot(n,normalize(l+v))),18.)*.19);
 if(night>0.01){float torch=pow(max(0.,1.-abs(world.z-2.)/5.),2.);value+=instanceColor*vec3(.76,.30,.08)*torch;}
 if(night>1.5)value*=vec3(.51,.68,.98);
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
 rock=batch(solid(new T.CylinderGeometry(.33,.58,1,7)),1380),plane=batch(new T.PlaneGeometry(1,1).rotateX(-PI/2),250,shadowMat);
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
 function cart(a,ram,team=red,empty=false){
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
   if(!empty)for(let i=0;i<9;i++)m(gem,'#dda963',i%3*.495-.5,1.112,.83*floor(i/3)-.83,.633,.61,.98);
   m(box,'#956234',0,1.051,0,1.79,.211,2.67)
  }
  if(!empty)banner(-.77,ram?3.87:2.98,1.13,1.29,team,1)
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
  if(theater===19)for(let i=0;i<260;i++){c.fillStyle=i%3?'#ffe8ae':'#bcdaff';c.fillRect(random(i)*960,random(i+303)*238,1+i%3,1+i%2)}
  const sunX=theater<6?654:225+random(theater)*537,sunY=theater<6?144:97+random(theater+12)*97;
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
 // Each additional campaign has its own light, camera, scenery, motion and targets.
 let theater=-1;
 const skies=[
 ['294c74','abc7d5','96abc5','fff4e1','344677','c4dbde',52],
 ['6e3227','ffce76','b07950','ffcc6e','3e272a','6c5041',30],
 ['8e2e29','ffad65','d87c54','ffdb94','47333c','983f24',51],
 ['43768c','fff4c5','94b7c6','ffebca','324758','598593',60],
 ['241c35','e14d28','733b3c','ffa25a','37243c','5e403d',38],
 ['4d90a8','fff3c4','a1ccc2','fff2b8','355569','236071',56],
 ['171326','9a4e2b','68322e','ffb054','453247','67372d',25],
 ['5486a0','f5ebc3','bfc897','fff5c9','464841','78814b',64],
 ['1e4645','ffce89','789a72','ffe291','164435','354834',33],
 ['557eab','fed29c','c3c384','ffd698','423746','929341',80],
 ['775f56','ffe0ad','c5a281','ffdaa0','524447','867460',45],
 ['6e4065','ffb27b','cc836a','ffc395','573548','433e64',52],
 ['284461','bad4d5','71919c','e0ebf1','283045','164458',56],
 ['060e2f','563064','473553','fac071','242245','1c263d',45]
 ].map(([a,b,c,d,e,f,z])=>['#'+a,'#'+b,'#'+c,'#'+d,'#'+e,'#'+f,'#'+b,z]);
 const views=[[3.5,6,-.9,1.3],[2.45,5.3,.72,1.92],[5.6,6.5,2,1.15],[3.1,6,-1.3,1.05],[2.2,5.4,0,1.44],[5.6,7.6,-2.6,1.04],[2.05,4,.2,1.61],[7.2,5.3,2.8,.41],[2.35,4.9,-1.4,2.02],[4.5,7,2,1.2],[3,6,1.5,1.7],[3.7,6.5,.62,1.15],[4.95,6.5,0,1.4],[3.45,6.3,-1.3,1.95]];
 function campaignView(r){
  const [y,z,x,h]=views[r-6],k=round%5,zoom=limit(.65-width/height,0,.38)*8;
  const swing=[0,-1.5,1.6,-.64,.84][k]+sin(clock*.41+r)*.76;
  camera.position.set(x+swing+steer,y+.17*cos(clock*.69)+[0,.65,-.26,1.15,.22][k],z+zoom+cos(clock*.54)*.49);
  camera.lookAt(steer*.55,h,-4.25);
  camera.rotateZ(-lean*.026)
 }
 function campaignLand(r){
  const t=clock,k=round%5,stone='#736970',snow='#d9ebef',jade='#238779',sides=[-1,1],n=old.size;
  const sea=r===11||r===17||r===18,bridge=r===9;
  const target=(i,x,y,z,size)=>tag('m'+i,x,y,z,size,missions[r][0]);
  const hit=i=>recoil('m'+i);
  function man(x,y,z,p,ang=0,team=blue,job='foot',s=1){
   group(x,y,z,s,ang);walker(team,p,job,z>-9);pop()
  }
  function chest(x,y,z,s,c=wood){
   group(x,y,z,s);m(box,c,0,0,0,1.42,1,1);
   for(let d of sides)m(box,brass,d*.51,0,0,.1,1.04,1.05);
   m(box,iron,0,0,0,1.44,.11,1.02);m(box,gold,0,0,.54,.24,.26,.05);pop()
  }
  function ring(x,y,z,r,color,th=.07){
   for(let i=0;i<32;i++){
    const a=i*TAU/32;
    m(box,color,x+r*sin(a),y+r*cos(a),z,r*.203,th,th,0,0,-a)
   }
  }
  function wheel(x,y,z,r,a,c){
   group(x,y,z,r,0,0,a);ring(0,0,0,1,c,.18);
   for(let i=0;i<6;i++)m(box,i%2?rope:c,0,0,0,.098,2,.12,0,0,i*PI/6);
   m(log,brass,0,0,0,.5,.33,.5,PI/2);pop()
  }
  function lamp(x,y,z,s,c){
   group(x,y,z,s);m(ball,c,0,0,0,1,1.32,1);
   for(let d of [-1,0,1])m(log,d?dark:gold,0,d*.59,0,d?.59:1.02,.113,d?.59:1.02);
   m(log,red,0,-.9,0,.078,.63,.078);pop()
  }
  function gate(z,s){
   group(0,0,z,s);
   for(let d of sides){
    m(box,stone,d*6,2,0,7,4,1.76);
    m(box,tile,d*6,4,0,7.3,.27,2);
    for(let i=0;i<7;i++)m(box,stone,d*(3+i),4.51,0,.66,.87,1.5);
    turret(d*5,3.8,0,.67,2,true);m(box,red,d*2.44,2.37,.94,.35,4.77,.35);
   }
   m(box,wood,0,4.4,0,5.8,1.04,2);m(roof,tile,0,5.47,0,8,1.21,3.8);
   m(box,brass,0,4.4,1.04,1.67,.72,.14);pop()
  }
  m(box,fog[5],0,bridge?-7.31:-.275,-21,145,.52,97);
  for(let i=0;i<36;i++){
   const a=random(31+i+r),h=(3+13*a)*(r===15?.38:1);
   const x=(i%2?1:-1)*(5+random(i+3)*30),z=-16-31*random(i+1);
   m(rock,fog[4],x,h*.36-4,z,8+12*a,h+6,10,0,i);
   if(r===6||r===9)m(tip,snow,x,h*.86-.45,z,7+6*a,1.6,7);
  }
  if(r===6){
   // Snow-covered parapets. Each signal lights the next section.
   for(let j=0;j<39;j++){
    const z=4-j*1.32,x=sin(z*.16)*max(0,-z-8)*.25;
    m(box,stone,x,-.19,z,6.6,.51,1.35);
    for(let d of sides){
     m(box,stone,x+d*3,.49,z,.62,j%2?1.08:1.76,1.38);
     m(box,snow,x+d*3,j%2?1.09:1.42,z,.72,.17,1.36)
    }
   }
   turret(0,0,-13,1.39,2,true);turret(6,0,-29,1.61,1,true);
   for(let i=0;i<5;i++){
    let x=(i%2?1:-1)*1.57,z=-1.82-i*1.88;
    m(rock,iron,x,.61,z,1.55,1.21,1.55);m(rock,wood,x,1.3,z,1.33,.45,1.33,PI);
    m(log,brass,x,1.49,z,1.42,.12,1.42);
    if(hit(i))firePit(x,1.45,z,2.15*hit(i));else target(i,x,1.38,z,.59);
    banner(x*1.57,2.75,z-.42,1.42,i%2?red:blue,i,true)
   }
   for(let i=0;i<4;i++)man(.42*sin(i),.09,2-cycle(t*1.41+i*3,12),i)
  }else if(r===7){
   // A counterweighted beam with four independently suspended pans.
   for(let d of sides){
    for(let j=0;j<7;j++){
     const z=2-3*j;m(log,wood,d*3,3,z,.49,6,.49);
     m(box,wood,0,5.2,z,7,.48,.5);firePit(d*2.8,1,z,1.27)
    }
    man(d*2.13,0,-1,d,d*1.52,blue,'work')
   }
   m(rock,dark,0,.36,-4,1.6,.75,1.63);m(log,red,0,2,-4,.41,4,.41);
   const a=.24*sin(t*1.83+k)/(1+n*2);
   group(0,3.65,-4,1,0,0,a);
   m(box,brass,0,0,0,5.5,.25,.31);m(log,iron,0,0,0,.64,.49,.64,PI/2);
   for(let i=0;i<4;i++){
    const len=i===1||i===2?1:2.39,x=(i-1.5)*1.45;
    group(x,0,0,1,0,0,-a+.043*sin(i+t*3));
    for(let d of sides)bar(gold,0,0,0,d*.54,-len,0,.037);
    m(log,hit(i)?jade:brass,0,-len,0,1.25,.11,1.25);m(rock,hit(i)?jade:iron,0,-len+.23,0,.68,.42,.67);
    target(i,0,-len+.19,0,.43);pop()
   }pop()
  }else if(r===8){
   for(let j=0;j<3;j++)m(log,[tile,red,rope][j],0,.07+j*.08,-5,12-j*2,.15,12-j*2);
   for(let i=0;i<16;i++){
    const a=i*TAU/16;if(sin(a)>.35)continue;banner(5.2*cos(a),3.65,-5+5.2*sin(a),1.97,i%3?red:gold,i,true)
   }
   for(let i=0;i<5;i++){
    const a=i*TAU/5+t*.21+k*.6,x=2.55*sin(a),z=-5+2.55*cos(a),y=1.31+.09*sin(t*9.24+i)+hit(i)*.32;
    group(x,y,z,1,0,-.72);
    m(log,hit(i)?blue:red,0,0,0,1.46,.91,1.46,PI/2);
    m(log,paper,0,0,.49,1.5,.09,1.5,PI/2);
    ring(0,0,.56,.71,gold,.085);ring(0,0,.56,.31,red,.055);
    target(i,0,0,.51,.62);pop();
    for(let d of sides)bar(wood,x+d*.65,.2,z,x+d*.42,y,z,.16);
    man(x,.29,z-1,i,PI,red,'work')
   }
   for(let i=0;i<22;i++)man((i%11-5)*1.21,0,-12-floor(i/11)*1.5,i,PI,red)
  }else if(r===9){
   for(let j=0;j<88;j++){
    let z=cycle(j*.56+t*3.4,49.28)-44;
    m(box,j%3?wood:rope,0,0,z,5,.23,.526);
    for(let d of sides){
     m(box,wood,d*2.33,-.56,z,.27,.5,.63);
     if(j%4===0){m(log,wood,d*2.33,-2.75,z,.3,8.2,.3);m(log,rope,d*2.33,1.21,z,.34,.24,.34)}
     bar(rope,d*2.33,1.17,z,d*2.33,1.17,z+.59,.094);
     if(j%5===0){pine(d*(4+random(j)*3),-3,z,6+4*random(j));m(rock,tile,7*d,-3,z,6,5,5)}
    }
   }
   for(let i=0;i<6;i++){
    let z=-1.83-4*i+1.35*sin(t*.86+i),x=i%2?-1.01:1.01;
    group(x,.11,z,.74,0);cart(-t*6,false,hit(i)?blue:red);
    if(hit(i))banner(0,3,0,1.5,blue,i,true);target(i,0,1.28,0,.83);pop();
    man(-x,.1,z,i,0,blue)
   }
  }else if(r===10){
   gate(-8,1.29);
   for(let d of sides){
    for(let j=0;j<9;j++){
     const z=2-j*2;
     m(roof,tile,d*5,2.8,z,4,1.52,3);m(box,wood,d*5,1,z,3.2,2.5,2.4);
     firePit(d*3.2,.17,z,2+sin(j+t*2));banner(3.16*d,3.6,z,1.12,red,j,true)
    }
   }
   for(let j=0;j<25;j++){
    const u=t*2.67+j*1.2,z=cycle(u,30)-27,x=(j%3-1)*1.47+.32*sin(t+j);
    man(x,0,z,j,PI,j%3?blue:red);
    if(j%3===1)continue;
    const id=j+'-'+floor(u/30);banner(x,2.89,z,1.32,hit(id)?blue:gold,j,true);target(id,x+.46,2.45,z,.56)
   }
   man(steer-.8,0,1.3,0,0,blue,'bow')
  }else if(r===11){
   for(let d of sides){
    for(let j=0;j<11;j++){
     const z=3-3*j;m(box,wood,d*5,.37,z,4,.71,3);m(log,iron,d*3.22,.66,z,.34,1.68,.34);
     chest(d*4,1.17,z,.83);if(j%2===0)turret(d*9,0,z,.94,1,false)
    }
    group(d*1.47,0,-13+d*3+.16*sin(t), .82,0);boat(d>0?blue:red,d);pop()
   }
   for(let j=0;j<5;j++){
    const d=j%2?-1:1,z=-1.6-j*2.53,x=d*(1.59+.68*sin(t+j*3)),y=1.77+.84*cos(t*1.39+j)+hit(j);
    m(box,wood,d*3.81,2.72,z,.38,5.44,.38);
    bar(wood,d*3.81,2.63,z,x,5.12,z,.28);
    bar(rope,x,5.11,z,x,y,z,.059);chest(x,y,z,1.09,hit(j)?jade:red);target(j,x,y,z,.74)
   }
  }else if(r===12){
   for(let d of sides)for(let j=0;j<8;j++){
    const z=2-j*2.27;m(log,red,d*2.68,2.61,z,.42,5.38,.42);
    m(box,wood,0,4.76,z,6,.33,.38);m(log,brass,d*2.68,.41,z,.56,.63,.56);
    lamp(d*2.18,3.57+.13*sin(j+t),z,.69,'#ff9839');
    for(let i=0;i<7;i++)m(box,i%2?dark:brass,d*3.3,2.43,z-i*.32,.16,4.86,.13)
   }
   m(box,red,0,.041,-6,2,.07,20);m(box,wood,0,.72,-4,4.6,.17,2.37);
   for(let d of sides)m(box,dark,d*1.87,.36,-4,.27,.71,2.2);
   for(let i=0;i<5;i++){
    const x=(i-2)*.93,z=-4+.5*cos(t*.74+i),y=1.83+.26*sin(t*2+i)+hit(i)*.62;
    group(x,y,z,1,.32*cos(t+i),0,.068*sin(t+i));m(box,paper,0,0,0,.75,1.79,.052);
    for(let d of sides)m(log,brass,0,d*.87,0,.17,.94,.17,0,0,PI/2);
    for(let j=0;j<6;j++)m(box,iron,.09*sin(i+j),.6-j*.124,.036,.24+random(i+j)*.22,.044,.04);
    m(box,hit(i)?jade:red,0,-.41,.061,.34,.34,.06);target(i,0,-.2,0,.43);pop()
   }
   man(-1,0,-1,0,0,blue,'bow')
  }
  else if(r===13){
   for(let j=0;j<18;j++){
    const z=2-floor(j/2)*4.88,x=(j%2?1:-1)*(5+.9*sin(j));
    m(box,j%3?paper:rope,x,.68,z,3,1.38,3);m(roof,paper,x,2.03,z,3.9,1.5,3.9);
    m(box,dark,x, .7,z+1.51,.91,1.42,.1);banner(x,3.73,z,1.22,red,j,true)
   }
   for(let i=0;i<40;i++){
    let x=i*.42-8;m(log,wood,x,1,-9,.41,2,.41);m(tip,rope,x,2.31,-9,.41,.62,.41)
   }
   const dx=1.75+.18*k,dz=2.05+.33*(k%3);
   for(let j=0;j<4;j++){
    let x=j<2?-dx:dx,z=-4+(j%3?dz:-dz);
    m(log,wood,x,.91,z,.19,1.83,.19);banner(x,2.14,z,1.1,hit(j)?blue:red,j,true);
    target(j,x,1.82,z,.52);
    const span=.08+.92*hit(j);
    bar(hit(j)?gold:paper,x,.8,z,j%2?x*(1-2*span):x,.8,j%2?z:z-(8+2*z)*span,.066)
   }
   for(let i=0;i<4;i++)man((i%2?1:-1)*.92,0,-7+cycle(i*2+t,7),i,PI)
  }else if(r===14){
   for(let i=0;i<144;i++){
    let x=(i%2?1:-1)*(2.63+random(i+3)*9),z=4-31*random(i+23);
    if(i%6===3){z-=12;x*=.22}
    group(x,0,z,1,0,0,.16*sin(i+t*.47));
    m(log,i%3?'#234734':'#49602f',0,4,0,.19,8,.19);
    for(let j=1;j<7;j++){
     m(log,'#829149',0,j+.15,0,.21,.044,.21);
     if(j>2)m(gem,'#3b6a39',.53*sin(i+j),j,0,1.43,.094,.36,0,j,sin(t+i)*.36)
    }pop()
   }
   for(let j=0;j<7;j++){
    const x=1.73*sin(t*.71+j*2.45),z=-1.55-j*1.65,y=1.9+1.03*cos(t*1.26+j)+hit(j)*4;
    lamp(x,y,z,.88,hit(j)?jade:'#ff8323');target(j,x,y,z,.5)
   }
   man(-.81,0,.43,1,0,blue,'bow')
  }else if(r===15){
   for(let j=0;j<370;j++){
    let x=(random(j+.4)-.5)*30,z=cycle(t*5.5+j*.86,32)-28;
    m(tip,j%2?'#a1a453':'#bf9a49',x,.18,z,.19,.48,.15,0,0,.41*sin(t*5+j))
   }
   for(let j=0;j<24;j++){
    let d=j%3-1,v=floor(j/3),x=d*(2.34+.7*sin(t*.74+v*.72))+.53*sin(v+t),z=-1.92-v*3.52-abs(d)*(1.8+sin(t*.88+k));
    group(x*.98+hit(j)*d*1.34,0,z-2.68*hit(j),.89,.12*cos(t+j)+d*.34*hit(j),0,.041*sin(t+j));
    cavalry(hit(j)?blue:[red,blue,jade][d+1],t*1.67+j*.231,j%5,j<3,j<8);
    if(v%2===0){banner(0,3.14,0,1.43,hit(j)?blue:gold,j,true);target(j,0,2.17,0,.72)}
    pop()
   }
  }else if(r===16){
   for(let j=0;j<12;j++)for(let i=0;i<6;i++){
    const x=(j-5.5)*1.94+i%2*.97;
    if(i<=1+random(j)*3+n)m(box,(i+j)%2?stone:'#90816a',x,.48+i,-8,1.91,.97,2)
   }
   for(let d of sides){
    for(let j=0;j<3;j++){
     const x=d*(1.73+j*1.57);m(log,wood,x,3,-5,.26,6,.26);
     bar(wood,x,.1,-5,x+d*1.6,3,-5,.15);m(box,wood,d*3.5,2.89,-5,4.6,.21,1.53)
    }
    man(d*2.96,3,-5,d,PI,red,'work');man(d*.86,0,-1,d,0,blue,'work')
   }
   for(let j=0;j<4;j++){
    let x=(j%2?1:-1)*(j<2?1.66:1.32),y=j<2?1.14:3.84,z=j<2?-2.61:-5;
    wheel(x,y,z,.96,hit(j)?0:t*1.47+j,hit(j)?jade:wood);target(j,x,y,z,.74);
    bar(rope,x+.81*Math.sign(x),y,z,x+.81*Math.sign(x),5.79,-5,.075)
   }
   for(let j=0;j<3;j++)m(box,stone,0,.53+hit(j)*4,-6+j*.72,1.75,.91,.67)
  }else if(r===17){
   for(let i=0;i<12;i++){
    const x=i*3-16.5;
    m(log,stone,x,1.38,-13,.71,3,.71);m(box,wood,x,2.7,-13,3.04,.5,2.41);
    lamp(x,3.9,-12.3,.62,'#ff9a27');bar(wood,x,2.9,-12,x,4.5,-12,.121)
   }
   for(let j=0;j<8;j++){
    const z=-2.18-(j%2)*5.1,u=t*1.37+floor(j/2)*5.62,x=(cycle(u,22.48)-11.24+3.11)*(j%2?-1:1);
    group(x,.05,z,.7,j%2?PI/2:-PI/2);boat(j%2?blue:red,j);pop()
   }
   for(let i=0;i<5;i++){
    const z=-1.31-(i%2)*3.23,x=(i-2)*1.16+.21*sin(t+i),y=.79+.16*sin(2*t+i);
    m(rock,wood,x,y-.52,z,1.29,.58,1.29,PI);
    chest(x,y,z,.71,hit(i)?jade:rope);target(i,x,y,z,.52)
   }
   for(let i=0;i<7;i++)m(box,wood,0,.41,1.13+i*.46,3.51,.26,.43);
   man(-.83,.56,1.45,0)
  }else if(r===18){
   gate(-8.81,1.34);
   const angle=max(.035,.86+.07*sin(t)-.408*[0,1,2].reduce((v,i)=>v+hit(i),0));
   group(0,.34,-8,1,0,-angle);
   for(let i=0;i<24;i++)m(box,i%3?wood:rope,0,0,.16+i*.37,4.6,.3,.353);
   for(let d of sides)m(box,iron,d*2,-.19,4.38,.22,.33,8.82);pop();
   for(let d of sides){
    const x=d*1.86;
    bar(iron,x,6.56,-7.9,x,.34+8.27*sin(angle),-8+8.27*cos(angle),.16);
    m(log,wood,x,3,-7.37,.38,7.35,.38);
    wheel(x,2,-2.77,.92,-d*angle*4,hit(d+1)?jade:brass);
    m(log,iron,x,.96,-2.77,.28,2,.28);target(d+1,x,2,-2.77,.68)
   }
   let y=.34+6*sin(angle);m(box,hit(1)?jade:red,0,y+.16,-8+6*cos(angle)+.31,1.22,1,.19);
   target(1,0,y,-8+6*cos(angle)+.36,.62);
   m(box,stone,0,.03,3,6,.69,4.71);man(0,.4,2,1)
  }else if(r===19){
   for(let j=0;j<4;j++)m(log,j%2?tile:brass,0,j*.13,-4,11-j*.83,.16,11-j*.83);
   for(let j=0;j<12;j++){
    const a=TAU*j/12,x=5.68*cos(a),z=-4+5.68*sin(a);if(z>-.5)continue;
    m(log,tile,x,1.33,z,.53,2.82,.53);firePit(x,2.9,z,1.37)
   }
   group(0,2.71,-4,1,.32*sin(t*.62));ring(0,0,0,2.44,gold,.128);
   for(let j=0;j<3;j++){
    group(0,0,0,1,t*(.41+.19*j)+j,PI/3*j);ring(0,0,0,2.19-j*.25,j===1?jade:brass,.073);pop()
   }
   m(ball,gold,0,0,0,.91,.91,.91);
   for(let j=0;j<5;j++){
    const a=j*TAU/5+t*.38+k,x=1.97*cos(a),y=1.97*sin(a);
    group(x,y,.42,1,.24*sin(t+j));m(log,hit(j)?jade:red,0,0,0,.94,.19,.94,PI/2);
    ring(0,0,.12,.48,gold,.071);
    for(let l=0;l<=j;l++)m(box,paper,(l-j*.5)*.14,0,.13,.065,.42,.03);
    target(j,0,0,.2,.53);pop()
   }pop()
   man(-.7,.5,-.53,1,0,blue,'bow')
  }
 }

 // The first order and the final engagement take place in the original stronghold.
 // Between them the camera follows the expedition out to a different work site.
 let sortie=-1,lastSortie=null;
 function fieldView(u){
  const [height,back,look,az]={
   A:[2.8,6.6,1.8,-.8], B:[3.4,6,1.65,.7], C:[3.36,5.3,2.14,1.29],
   D:[8.65,7.3,0,-.41], E:[2.96,5.7,2.17,-.67], F:[12.4,2.8,.4,1.72],
   G:[4,5.6,1.7,0],H:[4.35,6.3,1.38,-.6],I:[4.14,5.6,1.03,0]
  }[u.kind];
  const d=limit(.59-camera.aspect,0,.36)*9;
  const offset=u.kind==='I'?steer*.89:az*(theater%2?-1:1)+sin(.39*clock+round)*.69;
  camera.position.set(offset,height+.12*cos(clock*1.3),back+d);
  const bias={A:.65,B:1.1,C:1.1,D:1.8,E:1.29,F:.09,G:1.42,H:.93,I:.62}[u.kind];
  camera.lookAt(steer*.3,look-bias,u.kind==='F'?-3.45:-4.7);
 }
 function outpost(u){
  const {kind,v,r,k}=u,t=clock,sides=[-1,1],jade='#1e9782',slate='#626577',rice='#e8ca8c';
  const estuary=[3,11,17,18].includes(r),naval=estuary&&'ABHI'.includes(kind),snow=r===6||r===9;
  const mounted=[0,5,9,15].includes(r),road=kind==='I',march=road?t*5.6:0;
  const id=i=>'post'+i,hit=i=>recoil(id(i)),dye=i=>hit(i)?jade:i%2?red:blue;
  function mark(i,x,y,z,radius){tag(id(i),x,y,z,radius,'军令')}
  function crew(x,y,z,ang,team,n,job='foot',scale=1){
   group(x,y,z,scale,ang);walker(team,n,job,z>-9);pop()
  }
  const shingle=(i)=>[tile,wood,'#435242','#393953'][i%4];
  m(box,naval?'#28627a':snow?'#c4d2d5':estuary?'#997756':fog[5],0,-.27,-20,135,.51,110);
  // Large silhouettes and battle-specific paths.
  for(let j=0;j<27;j++){
   let a=random(j+round*19),x=(j%2?1:-1)*(8+random(j+8)*26),z=-13-34*random(j+r*49+4),h=6+13*a;
   if(mounted&&k===2)h*=.38;
   m(rock,fog[4],x,h*.5-2,z,10,h,8,.06,j);
   if(snow)m(tip,'#f0ffff',x,h-1.9,z,6.29,3,6);
  }
  if(r===19){
   for(let i=0;i<94;i++)m(gem,i%2?gold:paper,random(i)*24-12,random(i+45)*16,-13,.086,.086,.086);
   for(let d of sides)for(let j=0;j<6;j++){
    const h=1+j%3;
    m(rock,tile,d*4.2,h*.5,1-j*3,1,h,1);m(gem,brass,d*4.2,h+.63+.19*sin(t+j),1-j*3,.62,1.21,.62,0,t+j)
   }
  }else if(estuary){
   for(let d of sides)for(let j=0;j<8;j++){
    const z=cycle(j*4+march+2,32)-27;
    m(box,wood,d*6,.42,z,3.5,.72,4.06);
    m(log,wood,d*4.4,.9,z,.42,2.04,.42);
    if(j%3===0)turret(d*7,0,z,.89,2,true);
    else banner(d*4.4,3.48,z,1.3,d<0?red:blue,j,true)
   }
   for(let i=0;i<95;i++)if(naval)m(gem,'#80b4c6',15*random(i)-7.5,.02,cycle(i*.36+t*3.62,30)-25,.37+.41*random(i+6),.04,.1)
  }else if([4,7,12,16].includes(r)){
   for(let j=0;j<6;j++){
    const z=2-j*3.4;
    for(let d of sides){
     m(log,r===12?red:wood,d*4.2,3.35,z,.38,6.7,.38);
     bar(wood,d*4.2,4.36,z,d*2.11,6.14,z,.28);
     m(log,brass,d*4.2,1.06,z,.45,.4,.45);
     if(r===12||j%2)m(ball,'#ffae43',d*3.46,4.74+.14*sin(t+j),z,.77,1.23,.77);
     else firePit(d*3.4,1.04,z,1.6);
    }
    if(k%2||r===12)m(box,wood,0,6.2,z,9,.4,.56)
   }
  }else if([1,2,8,10,13].includes(r)){
   for(let j=0;j<12;j++){
    let x=(j-5.5)*1.58;
    const h=r===13?2.06:4.83;
    m(box,slate,x,h*.5,-15,1.55,h,1.42);
    m(box,tile,x,h+.36,-15,.82,.76,1.4);
    if(j%4===0)turret(x,h,-15,1.06,1,true)
   }
   for(let d of sides)for(let j=0;j<7;j++){
    let z=cycle(j*3.61+march,25.27)-21,x=d*(5.13+.65*sin(j));
    m(box,r===13?rice:wood,x,1.24,z,2.8,2.47,2.8);
    m(roof,r===13?paper:tile,x,3.1,z,4,1.65,4.2);
    if(j%2)banner(x,5,z,1.27,red,j,true);else firePit(d*3.67,1,z,1.25)
   }
  }else{
   for(let d of sides)for(let j=0;j<32;j++){
    const z=cycle(j*1.42+march,45.44)-40,x=d*(4.12+random(j+23)*6);
    if(r===14||r===9||j%3===0)pine(x,0,z,(2+random(j)*5)*(r===15?.48:1));
    if(j%4===0){m(rock,slate,x,0,z,2.8,1.93,3.1);banner(x,3.42,z,1.8,d<0?blue:red,j,true)}
   }
  }
  // Landmarks on the horizon change as the party moves from station to station.
  if(![12,19].includes(r))switch((r+k)%5){
   case 0:turret(0,0,-19,1.64,3,true);break;
   case 1:for(let d of sides){turret(d*4,-.7,-14,1.38,2,false);bar(wood,d*4,5,-14,0,6,-14,.5)}break;
   case 2:for(let j=-6;j<=6;j++){pine(j*1.7,0,-14+sin(j)*2,3+random(j+9)*6)}break;
   case 3:for(let j=-3;j<=3;j++){m(roof,rice,j*3,1.43,-14,3.72,3.8,3.4);banner(j*3,4.8,-14,1.48,red,j,true)}break;
   case 4:for(let j=-3;j<=3;j++){firePit(2.51*j,.41,-13,3.6);banner(2.51*j,5.5,-13,2.72,red,j,true)}
  }
  if(kind==='I'){
   // Gates approach the actual player column, following the lane and clock of the control.
   const z=-13+u.run*13;
   for(let j=0;j<3;j++){
    const x=(j-1)*1.92;
    if(j!==u.gap){
     for(let a=0;a<4;a++){
      const b=x+(a-1.5)*.4;
      bar(wood,b-.26,.1,z,b+.25,1.05,z,.145);
      bar(rope,b+.26,.1,z,b-.25,1.05,z,.145);
      m(tip,iron,b+.25,1.16,z,.19,.39,.19,0,0,-.43)
     }
     m(log,red,x,.63,z, .22,1.78,.22,0,0,PI*.5)
    }else{
     for(let d of sides){banner(x+d*.87,2.36,z,1.32,jade,j,true)}
    }
    for(let b=0;b<14;b++)m(box,naval?'#c6ddd5':rice,x,.045,cycle(march+2*b,28)-23,.046,.036,.86)
   }
   group(steer*2.66,.02,.12,naval?.54:.86,-lean*.2,0,-lean*.17);
   if(naval)boat(blue,1);else if(mounted)cavalry(blue,t*1.66,2,true);else walker(blue,t,'foot');pop();
   for(let i=0;i<3;i++)mark(i,(i-1)*1.18,1.42,-5,.49)
  }else if(kind==='D'){
   const fast=mounted&&r!==9;
   const spacing=fast?1.83:1.36;
   for(let j=0;j<u.total;j++){
    const d=j<u.num?-1:1,i=d<0?j:j-u.num;
    const x=d*(.56+i%3*.75),z=-2.9-floor(i/3)*spacing;
    const p=u.ranks[j]||(u.ranks[j]={x,z});p.x+=.17*(x-p.x);p.z+=.17*(z-p.z);
    const side=d<0?blue:red;
    group(p.x,0,p.z,fast?.55:.78,PI+.32*sin(t*.52+j));if(fast)cavalry(side,t*1.26+j,j%4);else walker(side,j);pop()
   }
   for(let j=0;j<3;j++){
    const x=(j-1)*2.15;banner(x,3.22,-7.56,1.86,dye(j),j,true);mark(j,x*.74,.99,-4.41,.58)
   }
   for(let j=0;j<12;j++)m(box,rice,0,.035,-j*.97,.061,.032,.73);
  }else if(kind==='E'){
   // Equal lever arms are drawn to scale. The moving hanger and beam share one pivot.
   const a=limit((u.slot*u.left-u.right)*.041,-.32,.32);
   m(rock,tile,0,.5,-4,2.41,1.07,2.41);m(log,red,0,1.71,-4,.36,3.54,.36);
   group(0,3.04,-4,1,0,0,a);
   m(box,rope,0,0,0,5.47,.21,.23);m(log,brass,0,0,0,.67,.36,.67,PI/2);mark(2,0,0,0,.45);
   for(let i=-6;i<=6;i++)m(box,iron,i*.415,.057,.12,.043,.14,.04);
   for(let j=0;j<2;j++){
    const x=(j?.415:-u.slot*.415),qty=j?u.right:u.left;
    group(x,0,0,1,0,0,-a+.067*sin(t*3+j));
    for(let d of sides)bar(brass,0,0,0,d*.52,-1.61,0,.032);
    m(log,dye(j),0,-1.64,0,1.27,.13,1.27);
    m(rock,iron,0,-1.49+qty*.022,0,.68,.25+qty*.044,.68);
    m(log,brass,0,-1.31+qty*.043,0,.29,.17,.29);
    mark(j,0,-1.32,0,.47);pop()
   }pop();
   for(let d of sides)crew(d*2.81,0,-2.38,d*1.48,blue,d,'work')
  }else if(kind==='F'){
   for(let j=0;j<7;j++){
    m(box,wood,0,.015,-10.61+j*2.01,9.92,.07,.032);
    m(box,wood,(j-3)*1.64,.015,-5,.039,.08,12)
   }
   for(let i=0;i<u.order.length;i++){
    const [x,z]=u.points[u.order[i]],xx=(x-1)*1.95,zz=-5.5+(z-.5)*4.5;
    m(rock,tile,xx,.34,zz,1.26,.74,1.2);banner(xx,2.71,zz,1.5,i<u.step?jade:red,i,true);
    if(i<u.step)firePit(xx-.35,1.15,zz,.91);
    if(i&&i<u.step){
     const [a,b]=u.points[u.order[i-1]];
     bar(gold,(a-1)*1.95,.85,-5.5+(b-.5)*4.5,xx,.85,zz,.11)
    }
    crew(xx+.59,.1,zz+.57,i,blue,i,'foot',.76);mark(i,xx,1.27,zz,.56)
   }
  }else if(kind==='C'){
   const progress=limit((u.j+u.turn)/2);
   for(let d of sides){
    m(log,wood,d*2.41,2.7,-5.1,.46,5.45,.46);m(log,brass,d*2.41,4.47,-5.1,.55,.32,.55);
    bar(rope,d*2.41,5.14,-5,d*1.78,1.94+progress*2.47,-5,.097);
    crew(d*2.23,0,-2.18,-d*1.55,blue,d,'work')
   }
   m(box,wood,0,5.28,-5.1,5.94,.32,.39);
   if(r===18){
    group(0,.29,-9,1,0,-.84*progress);
    for(let j=0;j<18;j++)m(box,j%2?rope:wood,0,0,j*.45,3.91,.32,.43);pop()
   }else for(let i=0;i<8;i++){
    const x=(i-3.5)*.49;
    m(log,r===19?brass:wood,x,1.84+progress*2.47,-5.11,.215,3.71,.215);m(tip,iron,x,progress*2.47,-5.11,.31,.59,.31,PI)
   }
   group(0,2.17,-3,1,0,0,-u.side*u.turn*TAU);
   for(let j=0;j<24;j++){
    const a=TAU*j/24;
    m(box,j%3?wood:brass,1.55*sin(a),1.55*cos(a),0,.45,.19,.21,0,0,-a);
    if(j%3===0)bar(rope,0,0,0,1.55*sin(a),1.55*cos(a),0,.134)
   }
   m(log,iron,0,0,0,.79,.48,.79,PI*.5);m(log,gold,0,0,.27,.37,.11,.37,PI/2);pop();
   for(let j=0;j<3;j++)mark(j,(j-1)*1.37,2.21,-2.92,.58)
  }else if(kind==='G'){
   for(let i=0;i<3;i++){
    const x=(i-1)*1.75,lit=u.lit===i&&u.t-u.beat<.22;
    group(x,1.56+(lit?.21:0),-4.37+.28*abs(i-1),1,-x*.19,-.57);
    m(log,[blue,brass,red][i],0,0,0,1.64,1.36,1.64,PI/2);
    m(log,lit?gold:paper,0,0,.71,1.52,.12,1.52,PI/2);
    for(let j=0;j<16;j++)m(ball,iron,.71*sin(PI*j/8),.71*cos(PI*j/8),.78,.097,.1,.13);
    m(log,[blue,brass,red][i],0,0,.79,.53,.054,.53,PI/2);mark(i,0,0,.74,.68);pop();
    m(rock,wood,x,.45,-4.47,1.46,.98,1.46);
    banner(x,4.21,-6.1,1.64,[blue,brass,red][i],i,true);
    crew(x,0,-5.49,PI,red,i,'work',1.26);
    if(lit)firePit(x,2.01,-5.96,1.47)
   }
   for(let j=0;j<16;j++)crew((j%8-3.5)*1.05,0,-9-floor(j/8)*1.12,PI,blue,j)
  }else{
   // Moving objectives: supply carts, couriers, boats and fire signals.
   for(let i=0;i<4;i++){
    const x=(i%2?1:-1)*(1.12+.53*sin(t*(kind==='B'?1.76:.89)+i*3.64)),
     z=-3.12-i*2.79+.57*sin(1.76*t+i),team=hit(i)?jade:kind==='H'?blue:red;
    const fall=hit(i);
    group(x+fall*.47,0,z-fall*.34,naval?.66:.94,PI+.26*cos(t+i),0,fall*.16);
    if(naval){boat(team,i);mark(i,0,2.57,0,1.12)}
    else if(mounted||r===10){cavalry(team,t*1.34+i,i,true);mark(i,0,1.75,0,.67)}
    else if([1,6,14].includes(r)){
     const y=1.81+.52*sin(t*1.92+i)+fall*3;
     m(ball,fall?gold:'#fe7728',0,y,0,.91,1.32,.91);
     for(let d of sides)m(log,wood,0,y+d*.58,0,.61,.13,.61);
     m(log,red,0,y-.97,0,.069,.81,.069);mark(i,0,y,0,.57)
    }else{cart(t*2.46,r===2,team);mark(i,0,1.21,0,.79)}
    if(fall)banner(0,2.87,0,1.33,jade,i,true);
    pop()
   }
   if(!naval)crew(-.76,0,1.26,0,blue,1,'bow',1.06);
  }
 }


 // River garrison. The town keeps moving while the commander reads.
 function townView(f){
  if(f.fort){
   const s=f.fort,k=s.k,p=s.p,ratio=height/max(s.space,118);
   const rush=sin(PI*limit((p-.38)/.62))*(s.m.ok?1:0);
   const relief=k===1&&s.m.ok?limit((p-.51)/.32):0;
   const a=[.143,-.22,.008][k]+.35*f.orbit+sin(f.age*.25)*.022+(.11-k*.07)*rush-.49*relief;
   const tilt=[.772,.401,.544][k]-.16*rush+.46*relief;
   const D=max([11.15,11.36,11.56][k]*height/s.width,[8.83,7.26,8.98][k]*ratio)*(1-.09*rush);
   const Y=[.35,1.94,1.93][k],Z=-4+[0,-.84,.4][k]+[1.55,.42,-.84][k]*rush-.46*relief;
   camera.fov=48;
   camera.position.set(D*cos(tilt)*sin(a),Y+D*sin(tilt),Z+D*cos(tilt)*cos(a));
   camera.lookAt(0,Y,Z);camera.setViewOffset(width,height,(width-s.width)/2,height/2-s.cy,width,height);
   return
  }
  if(f.id===-1){
   const a=.10+f.orbit*.45+sin(f.age*.18)*.025;
   camera.fov=46;
   camera.position.set(sin(a)*25,22,cos(a)*25+3);camera.lookAt(0,0,3);return
  }
  if(f.drill?.algebra||f.drill?.front){
   const d=f.drill,aspect=width/height;
   const dist=max(10.6,(d.front?10.25:9.65)/aspect)*(1-.10*f.zoom);
   const tilt=d.front?Frontier.style(d.number)[0]:({43:.73,12:.65,15:.59,37:.32,38:.46,41:.51,44:.76,45:.33,73:.36,74:.53,8:.43,39:.56})[d.number];
   const a=.074*sin(f.age*.32)+.28*(f.orbit||0),y=aspect>.82?1.02:.02;
   camera.fov=48;
   camera.position.set(sin(a)*dist*cos(tilt),y+dist*sin(tilt),-4+cos(a)*dist*cos(tilt));
   camera.lookAt(0,y,-4);return
  }
  if(f.drill){
   const d=f.drill,aspect=width/height;
   const distance=max(10.6,9.7/aspect),a=.063*sin(f.age*.41)+.26*(f.orbit||0);
   const tilt=d.route?({4:.84,14:.44,16:.61,17:.77,51:.57,52:.59}[d.number]??.67):[.58,.43,.61,.31,.39,.56,.49,.62][d.slot];
   const dz=distance*cos(tilt),rise=aspect>1.1?.9:aspect>.78?.71:1.32;
   const y=(d.route?(d.number===14?1.46:1.06):[1.28,1.37,.98,1.91,1.91,1.26,1.25,1.17][d.slot])-rise;
   const k=(d.route?1.026:1)-.106*f.zoom;
   camera.fov=48;camera.position.set(dz*sin(a)*k,y+distance*sin(tilt)*k,-4+dz*cos(a)*k);
   camera.lookAt(0,y,-4);return
  }
  const z=f.zoom,h=f.id,side=(h%2?-1:1);
  const [cx,cy,cz,ty]=[
   [2,5.5,11,2.63],[-3.8,6.4,10.6,1.12],[5,10,9,.82],[4,9,11,1.2],
   [-2.5,6,8.5,1.25],[4.8,8,11,1.2],[5,7.5,10,.82],[-3.9,5,9,1.48],
   [3,6.2,10,1.85],[-1.6,4.2,8,1.6],[6.2,7.8,11,2.33],[3.6,8.8,11,.85],
   [6,11,8,.41],[-.8,4.8,8,1.91],[2.45,5.5,9,1.71],[-4.4,6.7,10,2]
  ][h];
  const glide=sin(f.age*.25+round*.57)+(f.orbit||0)*3,extra=limit(.6-width/height,0,.32)*11;
  camera.fov=50;
  if(round===67){
   camera.position.set(lerp(1.49,-1.63,z)+glide*.47,lerp(12.76,4.37,z),lerp(6.77,2.41,z)+extra);
   camera.lookAt(0,.13,-3.08-z*1.6);return
  }
  camera.position.set(lerp(cx*(round%3===2?-1:1),-side*3.36,z)+glide*.89,lerp(cy,3.47,z)+.17*cos(f.age*.47),lerp(cz,5.4,z)+extra);
  camera.lookAt(lerp(0,side*.38,z),ty-.67,lerp(-4.3,-3.34,z));
 }
 function town(f){
  const id=f.id,t=f.age,sides=[-1,1],sand='#c7a578',wall='#a69275',leaf='#547044',river='#4f9291',jade='#348377',cloth='#efe2bc';
  const change=limit(f.win/2.43),gain=change*change*(3-2*change),day=f.count,water=id===5||id===6;
  const dye=['#a64428','#327670','#d79640','#566592','#dbc68f','#694053','#456547'];
  function person(x,z,i,angle=0,y=0,walk=true,load=false,job=''){
   const clerk=job==='serve',field=job==='reap',porter=job==='cart',small=id<0;
   const phase=t*(load?5.1:6.06)+i*2.6,step=walk?sin(phase):0;
   const lift=walk?.047*abs(step):.008*sin(phase),u=.5+.5*sin(t*(field?2.75:1.91)+i);
   const skin=i%2?'#bd8057':'#e8ad7f',c=dye[(i+round)%7],hat=i%3===0||field||porter;
   const lean=field?.15+.82*u:clerk?.07+.32*u:load?.16:porter?.22:.055;
   group(x,y,z,.79+(i%3)*.044,angle);
   blob(0,0,.63,.66);
   for(const d of sides){
    const stride=d*step,up=walk?.153*max(0,-d*cos(phase)):0;
    const footZ=.222*stride,kneeZ=footZ*.52-.106-up*.73;
    bar(dark,d*.101,.64+lift,0,d*.11,.356+up*.35,kneeZ,.154);
    bar('#574339',d*.11,.356+up*.35,kneeZ,d*.115,.113+up,footZ,.123);
    m(box,dark,d*.115,.065+up,footZ-.051,.134,.105,.23,up*.84)
   }
   group(0,.69+lift,0,1,.135*step, -lean,.031*sin(phase));
   m(rock,c,0,.029,0,.61,.51,.42);m(rock,c,0,.355,0,.5,.47,.361,PI);
   m(log,dark,0,.167,0,.498,.069,.4);
   if(!small){
    bar(cloth,-.145,.57,-.133,.104,.21,-.19,.035);
    bar(rope,.14,.57,-.134,-.036,.399,-.179,.033);
    m(box,brass,0,.17,-.213,.101,.052,.033);
    m(rock,skin,0,.562,0,.135,.154,.14)
   }
   for(const d of sides){
    const swing=-step*d,ex=.245*d,ez=load||clerk||porter?-.124:swing*.124;
    const hx=field?.1*d:clerk?d*.225:porter?.341*d:load?.226*d:.239*d;
    const hy=field?.23+d*.126:clerk?.24+u*.17*d:porter?.015:load?.191:-.012+.059*abs(swing);
    const hz=field?-.44:clerk?-.372-.104*u:load?-.399:porter?-.16:-.084+swing*.254;
    bar(c,.161*d,.471,0,ex,.229,ez,.168);
    bar(c,ex,.229,ez,hx,hy,hz,.132);
    m(gem,skin,hx,hy,hz,.114,.126,.127);
    if(!small)bar(cloth,hx*.81+ex*.19,hy*.81+.229*.19,hz*.81+ez*.19,hx,hy,hz,.14)
   }
   group(0,.718,0,1,.25*sin(t*1.11+i),lean*.49);
   m(gem,skin,0,0,-.018,.334,.396,.311);m(ball,dark,0,.126,.018,.376,.226,.354);
   if(!small){
    for(let d of sides){
     m(gem,skin,.148*d,-.004,0,.062,.102,.075);m(box,dark,.061*d,.019,-.162,.049,.017,.021)
    }
    m(gem,skin,0,-.014,-.171,.046,.059,.048);
    m(box,'#793e32',0,-.077,-.152,.069,.014,.014);
    m(gem,dark,0,.02,.118,.307,.262,.141)
   }
   if(hat){m(tip,rope,0,.262,0,.76,.312,.76);m(log,'#896132',0,.119,0,.731,.026,.731)}
   else {m(gem,dark,0,.256,.058,.173,.177,.181);m(log,c,0,.226,.06,.171,.046,.17)}
   pop();
   if(load){m(gem,rope,0,.252,-.392,.644,.565,.44);m(log,wood,0,.46,-.393,.176,.057,.18)}
   if(clerk){
    m(rock,cloth,-.235,.21,-.422,.31,.17,.298,PI);
    bar(wood,.225,.24+.17*u,-.372-.104*u,.12,-.074+.44*u,-.794,.047);
    m(rock,iron,.12,-.074+.44*u,-.794,.265,.113,.26,PI)
   }
   if(field){bar(wood,.11,.461,-.456,-.181,-.57,-.84,.061);m(box,iron,-.18,-.57,-.84,.31,.086,.174)}
   pop();pop()
  }
  function tree(x,z,s){
   group(x,0,z,s);m(log,wood,0,1.34,0,.29,2.76,.29);
   for(let j=0;j<9;j++){
    const a=j*2.4,c=cos(a)*.86,h=2.43+random(j+x)*1.53,b=sin(a)*.82;
    bar(wood,0,1.21,0,c,h,b,.11);
    m(gem,['#345544',leaf,'#849351'][j%3],c+.066*sin(t*1.86+j),h,b,1.64,1.61,1.43,0,a)
   }pop()
  }
  function home(x,z,size,angle=0,lit=false){
   const compact=id<0,ornate=day>=2||lit||id===14;
   const beam=ornate?'#873925':wood,shale=ornate?'#27434a':tile;
   group(x,0,z,size,angle);
   m(box,slate,0,.13,0,3.7,.29,3.14);m(box,cloth,0,1.12,0,3.37,1.97,2.87);
   for(let j=-2;j<=2;j++){
    m(box,beam,j*.781,1.2,1.472,.127,2.25,.14);
    if(j===0)continue;
    const X=(j>0?j-.5:j+.5)*.76;
    m(box,lit||f.night?'#ffb440':dark,X,1.37,1.448,.63,.74,.07);
    if(!compact)for(let a of [-1,0,1])m(box,beam,X+a*.155,1.37,1.498,.031,.76,.039)
   }
   for(let d of sides){
    m(box,wood,0,1.91,d*1.47,3.55,.235,.131);
    for(let j=-1;j<=1;j++)m(box,wood,d*1.69,1.13,j*1.33,.128,1.96,.116);
    m(box,wood,d*1.68,1.88,0,.14,.17,2.82);
    for(let a of sides){
     m(box,lit||f.night?'#ffbd63':dark,d*1.692,1.23,a*.644,.077,.72,.81);
     if(!compact)for(let j=-1;j<=1;j++)m(box,wood,d*1.74,1.23,a*.644+j*.206,.044,.74,.044);
     m(box,beam,a*1.57,1.96,d*1.55,.36,.137,.45);
     m(box,ornate?brass:rope,a*1.57,2.062,d*1.55,.51,.114,.56)
    }
    // Sloped tile roof with a shallow sweep at the eaves and lifted corner spars.
    m(box,shale,0,2.61,d*.796,4.16,.159,1.967,d*.584);
    m(box,shale,0,2.021,d*1.746,4.35,.125,.78,d*.147);
    for(let j=-8;j<=8;j+=compact?4:1){
     const e=abs(j/8)**6*.18;
     bar('#4b595c',j*.254,3.198,0,j*.254,2.158,d*1.48,.081);
     bar('#4b595c',j*.254,2.158,d*1.48,j*.266,2.01+e,d*2.13,.086)
    }
    bar(shale,0,3.13,0,d*2.39,3.2,0,.21);m(tip,ornate?brass:shale,d*2.3,3.36,0,.189,.46,.189);
    for(let a of sides){
     bar(shale,d*1.78,1.97,a*2.09,d*2.44,2.31,a*2.26,.174);
     bar(shale,d*2.001,2.58,a*.99,d*2.44,2.31,a*2.26,.133)
    }
   }
   m(box,wood,0,1.05,1.519,.97,1.81,.11);
   m(box,iron,0,1.65,1.595,1.23,.273,.067);
   for(let j=-1;j<=1;j++)m(box,brass,j*.249,1.658,1.641,.099,.154,.046,0,0,.78);
   for(let j=0;j<2;j++)m(box,wall,0,j*.088+.049,1.91-j*.14,1.37,.106,.56);
   for(let d of sides){
    m(log,brass,d*.097,.991,1.59,.071,.051,.071,PI/2);
    group(d*1.43,1.96,1.826,1,0,0,.097*sin(t*2.3+x));
    m(ball,lit||f.night?'#ff821c':red,0,-.316,0,.361,.45,.36);
    for(let l of [-.54,-.1])m(log,brass,0,l,0,.221,.064,.226);
    m(log,red,0,-.668,0,.041,.238,.041);pop()
   }
   pop()
  }
  function gate(z,raised){
   group(0,0,z,1);
   for(let d of sides){
    m(box,slate,d*6,2.21,0,8.33,4.42,2.08);
    for(let i=0;i<9;i++){
     m(box,wall,d*(2.27+i),4.76,0,.67,.78,1.95);
     for(let j=0;j<6;j++)m(box,j%2?'#958571':'#9e927a',d*(2.4+i+.14*(j%2)),j*.71+.39,1.07,.986,.68,.145)
    }
    group(1.88*d,0,.74,1,-d*(.32+raised*1.1));m(box,wood,-.9*d,1.73,0,1.8,3.46,.16);
    for(let j=0;j<4;j++)m(box,brass,-.9*d,.55+j*.77,.089,1.78,.074,.043);pop();
    banner(d*3.5,6.55,.73,1.43,red,1,true)
   }
   m(box,wall,0,4.03,0,4,1.32,2.32);m(box,wood,0,4.16,1.25,1.65,.74,.126);
   for(let j=-1;j<=1;j++)m(box,gold,j*.41,4.16,1.33,.164,.32,.032,0,0,.75);
   group(0,4.69,0,1.28);home(0,0,1.21);pop();pop()
  }
  function cartAt(x,z,ang,amount=3,y=0){
   group(x,y,z,.77,ang);m(box,wood,0,.61,0,1.25,.18,1.78);
   for(let d of sides){
    group(d*.68,.47,0,1,0,t*2.46);
    m(log,dark,0,0,0,.94,.13,.94,0,0,PI*.5);
    for(let j=0;j<5;j++)m(box,rope,d*.08,0,0,.047,.067,.89,j*PI/5);pop();
    bar(wood,d*.52,.61,0,d*.42,.8,-2.31,.087)
   }
   for(let j=0;j<amount;j++)m(gem,'#deb267',j%2*.56-.28,.97+.43*floor(j/4),floor(j/2)%2*.71-.38,.68,.61,.93);
   person(0,-1.81,6,0,0,true,false,'cart');pop()
  }
  function tent(x,z,size,c){
   group(x,0,z,size);m(log,cloth,0,.73,0,2.75,1.45,2.75);m(tip,c,0,2,0,3.46,1.44,3.46);
   m(box,dark,0,.68,1.31,.8,1.35,.097);banner(0,3.84,0,1.24,c,3,true);pop()
  }
  function fence(x,z,w,n,progress=1){
   for(let j=0;j<=n;j++){
    const h=limit(progress*(n+1)-j);
    if(h>0)m(log,wood,x+w*j/n,h*.46,z,.102,.94*h,.102)
   }
   if(progress>.01)for(let h of [.36,.71])bar(rope,x,h,z,x+w*progress,h,z,.081)
  }
  const slate='#70645c';
  if(id===-1){
   const L=f.levels,night=f.night;
   const road='#d7b88b',sidewalk='#b69367',turf='#869555';
   m(box,river,0,-.24,4,140,.48,6);
   for(const d of sides){
    m(box,d===1?turf:'#9f985f',0,-.7,4+d*30,140,1.84,55.4);
    m(box,wall,0,.14,4+d*2.35,140,.65,.3);
    for(let i=-17;i<=17;i++)m(box,i%2?slate:'#948677',i,.51,4+d*2.35,.977,.105,.43)
   }
   for(let j=0;j<26;j++)m(rock,j%2?'#415e54':'#657459',random(j)*78-39,1,-22-random(j+44)*19,10,7+random(j+30)*13,13,.2,j);
   group(0,.22,0);
   m(box,road,0,.02,-6.91,4.72,.04,16.86);m(box,road,0,.02,15,3.42,.04,17.12);
   m(box,sidewalk,0,.04,-4.8,42,.044,1.69);
   for(let j=0;j<154;j++){
    const z=random(j+61)*30-14;
    if(abs(z-4)<2.46)continue;
    m(rock,j%2?'#c8a87a':'#dfc596',(random(j+359)-.5)*3.23,.06,z,.04+random(j)*.192,.021,.102,0,j)
   }
   gate(-14.4,L[0]?1:0);
   for(let j=0;j<L[0];j++)banner((j%2?1:-1)*(4.43+floor(j/2)*.94),6.12,-13.72,.95,red,j,true);
   for(const d of sides){
    turret(d*10.3,0,-14.2,.99,1+floor(L[8]/4),L[10]>0);
    for(let j=0;j<5;j++)home(d*(3+j*4.32),-19,.92,0,night);
    for(let j=0;j<16;j++){
     const z=12-random(118+j)*25;
     if(abs(z-4)>3)tree(d*(10+random(j+44)*13),z,.85+random(j))
    }
    for(let j=0;j<4;j++)tree(d*(j%2?6.85:8.92),[-10.82,-4.91,.56,8.44][j],1.03);
    if(L[10])firePit(3.2*d,4.6,-13.9,.7+L[10]*.078);
    for(let i=0;i<L[8];i++)m(box,wall,d*(3.94+i*.86),5.38,-14.4,.57,.38,1.1);
    for(let j=0;j<3;j++){
     const z=-8+j*3.65,x=d*(3.89+j*.174);
     if(j===1)continue;
     if(d<0&&j===0&&L[14])turret(x,0,z,.68,1+floor(L[14]/6),true);
     else if(j===0||d>0||L[3])home(x,z,.855,d*.12,night||L[4]>0);
     else {m(box,slate,x,.11,z,3.1,.22,2.61);for(let p of sides)for(let q of sides)m(log,wood,x+p*1.38,1,z+q, .117,2,.117)}
    }
    for(let j=0;j<5;j++){
     if(j<L[3]||j===4)home(d*(8.56+4.02*(j%2)),-8.53+floor(j/2)*4.1,.88,0,true);
     else fence(d*7.53-1.16,-8.53+floor(j/2)*4.1,2.2,4)
    }
   }
   for(let j=0;j<L[11];j++){
    const x=(j%2?1:-1)*(2.38+.87*floor(j/2));
    person(x,-11.25,j,PI,0,false);bar(wood,x+.28,0,-11.31,x+.3,2.02,-11.31,.058);m(tip,iron,x+.3,2.1,-11.31,.13,.37,.13)
   }
   for(let j=0;j<L[4];j++){
    const d=j%2?1:-1,x=d*(2.74+floor(j/2)*1.64);
    group(x,0,-4.74);
    for(let k of sides)m(log,wood,k*.66,.9,0,.081,1.89,.081);
    for(let i=-2;i<=2;i++)m(box,i%2?cloth:j%2?jade:red,i*.32,1.77,0,.32,.088,1.65,.23);
    m(box,wood,0,.55,0,1.42,1.09,.71);
    for(let i=0;i<5;i++)m(gem,i%2?rope:'#d34c26',i*.25-.5,1.18,0,.25,.22,.26);
    pop()
   }
   if(L[15])for(let i=0;i<6;i++){
    const a=t*.6+i*.36;
    for(const d of sides)m(box,cloth,sin(a)*4+.18*d,5.32+.2*i,-4+cos(a)*3,.39,.044,.22,0,0,d*sin(t*10+i)*.76)
   }
   const height=z=>max(0,1-((z-4)/3.2)**2)*(L[6]?.9:.17);
   for(let j=-8;j<=8;j++){
    const z=4+j*.37,h=height(z),stone=L[6]>0;
    m(box,stone?(j%2?'#aea58c':'#d1c5a7'):wood,0,h,z,stone?3.06:2.35,.22,.38);
    for(const d of sides){
     const x=d*(stone?1.43:1.12);
     if(j%2===0)m(log,stone?wall:rope,x,h+.17,z,.132,.98,.132);
     if(j<8)bar(stone?cloth:wood,x,h+.56,z,x,height(z+.37)+.56,z+.37,.087);
     if(abs(j)===5)m(box,slate,x*.66,-.26,z,.72,1.27,.63)
    }
   }
   for(let i=0;i<L[6];i++)banner((i%2?1:-1)*1.58,2.13,1.43+floor(i/2)*2.58,.91,red,i,true);
   for(let i=0;i<L[5];i++){
    const d=i%2?1:-1;
    group(d*(4.15+cycle(t*.52+i*4,13)), -.19,4,.46,-d*PI/2);boat(i%2?red:blue,i);pop()
   }
   for(let j=0;j<L[13];j++)m(box,wood,2.66+j%3*.67,.34,.84-floor(j/3)*.71,.64,.68,.66);
   if(night)for(let j=0;j<5;j++)for(let d of sides){
    const x=d*(j===4?1.86:2.21),z=[-10.6,-6.1,-2.97,1.13,7.22][j];
    m(log,wood,x,1.19,z,.093,2.38,.093);
    m(box,wood,x-d*.21,2.29,z,.62,.083,.093);
    m(ball,'#ff7a1a',x-d*.42,1.93,z,.391,.51,.38);
    m(log,'#ffd078',x-d*.42,1.71,z,.25,.092,.26)
   }
   for(let i=0;i<6+floor(f.progress/9);i++){
    const d=i%2?1:-1,z=cycle(i*5.28+t*d*(1.02+i%3*.17),28)-11.3;
    person(d*(.36+.32*random(i+4)),z,i,d>0?PI:0,.082+height(z),true,i%3===2)
   }
   for(let k=0;k<L[9];k++)banner(-2.17,2.53,-.31-k*2,.99,jade,k,true);
   if(L[9]){
    group(-1.49,.04,-1.1-cycle(t*2.3,10),.69);cavalry(red,t*1.43,1,true);pop()
   }
   for(let d of sides){
    for(let j=0;j<2;j++){
     const x=d*(4.26+j*4.66),z=10.64;
     fence(x-2.09,z-3.22,4.18,7);fence(x-2.09,z+3.3,4.18,7);
     m(box,'#8b5f3c',x,.03,z,4.16,.052,6.16);
     for(let i=0;i<10;i++){
      const a=x-1.83+i*.404;
      m(box,'#a97843',a,.113,z,.269,.128,6.13);
      if(!L[2])continue;
      for(let k=0;k<16;k++){
       const h=.31+.38*random(i+k*17)+.18*L[2];
       const bend=sin(t*2+i*.47+k*.24);
       m(tip,(i+k)%3===1?'#c78923':'#edb03d',a,h*.51,z-2.9+k*.383,.52,h,.49,.18*bend);
       m(gem,'#f6d889',a,h*.98,z-2.9+k*.383+.077*bend,.13,.26,.14,.31*bend)
      }
     }
    }
    person(2.04*d,8.55+sin(t*.44)*.29,d+3,-d*PI/2,0,false,false,'reap')
   }
   for(let i=0;i<L[12];i++)tent(3.8+i*3.21,15,.89,red);
   if(L[7]){home(-4.44,15,.9,0,true);firePit(-2.4,0,14.74,.57+L[7]*.046);
    for(let j=0;j<L[7];j++)m(gem,iron,-1.98,.16+j*.125,14.27,.54,.22,.54)
   }
   if(L[1]){
    cartAt(.19,15.7-cycle(t*.86,6.36),0,min(6,L[1]+1));
    for(let j=0;j<L[1];j++)m(gem,rope,-2.38-j*.53,.41,6.79,.53,.81,.58)
   }
   pop();
   f.marks=[worldPoint(-4.48,3,-12),worldPoint(4,2,-2.92),worldPoint(-3.9,.45,4),worldPoint(3.51,.7,10.53)];
   return
  }
  if(f.city&&day>1){
   for(let j=1;j<day;j++){
    let d=j%2?1:-1,z=1.28-floor((j-1)/2)*2.28;
    const x=d*(water?5.01:4.53);
    banner(x,2.91,z,1.52,j%3?red:jade,j,true);
    m(gem,'#ff972b',x,1.58,z,.36,.49,.36)
   }
  }

  const rnum=f.drill?.route?f.drill.number:0;
  const baseColor=rnum?({1:'#7c9651',2:'#d2a05d',4:'#bba07c',14:'#815c4e',46:'#c9dbe2',51:'#ad955c'})[rnum]||river:f.drill?.front?Frontier.style(f.drill.number)[1]:f.drill?.algebra?({43:'#a69059',12:'#bd9562',15:river,37:'#a08560',38:'#674d45',41:'#74864c',44:'#879055',45:'#827167',73:'#504657',74:river,8:'#93a8b3',39:'#ba9b77'})[f.drill.number]:f.drill?['#c9a471','#85894f','#ad9170','#867464','#949871','#846454','#b49266','#ceb18a'][f.drill.slot]:sand;
  m(box,water&&!f.drill?.algebra&&!f.drill?.front?river:baseColor,0,-.287,-23,126,.55,113);
  for(let i=0;i<26;i++){
   const x=(i%2?-1:1)*(3+random(i+10)*28),z=-22-random(i)*23;
   m(rock,i%2?leaf:'#687164',x,1,z,12,6+random(i+11)*16,12,.16,i)
  }
  if(f.drill?.front){
   const d=f.drill,s=Frontier.sample(d),{n,t:q,v,pick,labels,orig,wait}=s;
   const hot='#ffc682',ice='#91d9ff',snow='#edf3ed',grass='#739850',clay='#c0804f',glint='#ffe691',blueInk='#166393';
   const fade=(a,b)=>limit((q-a)/(b-a));
   const pace=(a,b)=>{const u=fade(a,b);return u*u*(3-2*u)};
   const on=(x,y,z,ang,size,team,ph)=>{
    group(x,y,z,size,ang);cavalry(team,ph,team===red?1:3,true);pop()
   };
   function eaves(x,y,z,w,depth){
    for(const a of sides){
     m(box,tile,x,y,z+a*depth*.24,w,.124,depth*.58,a*.36);
     for(let j=0;j<=12;j++){
      const X=x+w*(j/12-.5);
      bar('#455161',X,y+depth*.11,z,X,y-depth*.085,z+a*depth*.52,.064)
     }
     bar(wood,x-w*.49,y-depth*.116,z+a*depth*.43,x+w*.49,y-depth*.116,z+a*depth*.43,.104)
    }
    m(box,slate,x,y+depth*.13,z,w+.16,.14,.13)
   }
   function pack(x,y,z,size,c){
    m(box,c,x,y+size*.45,z,size,.88*size,size);
    for(const a of sides)m(box,wood,x+a*size*.3,y+.47*size,z,size*.08,size*.95,size*1.04)
   }
   function trace(x,z,X,Z,c,w=.085,y=.085){
    bar(c,x,y,z,X,y,Z,w)
   }
   function pin(text,x,y,z,tone){
    if(text)d.tags.push({...worldPoint(x,y,z),text,tone})
   }
   function bank(x,z,w,depth,col=grass){
    m(box,wall,x,.07,z,w,.37,depth);
    m(box,col,x,.28,z,w+.08,.12,depth+.08)
   }
   d.tags=[];
   group(0,0,n===5?-4.46:-4,n===5?.88:1);
   function post(x,y,z,h){
    m(log,wood,x,y+h/2,z,.17,h,.17);
    m(log,brass,x,y+h-.13,z,.19,.12,.19)
   }
   if(f.fort){
    const s=f.fort,r=s.m,play=s.phase!=='plan',p=s.p,win=r.ok&&play;
    const ramp=(a,b)=>{const u=limit((p-a)/(b-a));return u*u*(3-2*u)};
    const brick='#9d3121',amber='#e79535',copper='#a45b31',stone='#7c7871',beam='#793b23',blueTile='#254145';
    function tag(text,x,y,z,col,j,step){
     s.tags.push({...worldPoint(x,y,z),text,col,j,step})
    }
    function rider(x,y,z,angle,size,team,ph,detail=0){
     group(x,y,z,size,angle);cavalry(team,ph,team===blue?0:3,true,detail);pop()
    }
    function patrol(x,y,z,angle,size,team,job,ph){
     group(x,y,z,size,angle);walker(team,ph,job,1);pop()
    }
    function rampart(x,z,size,col=blue){
     group(x,0,z,size);
     gate(0,.79);for(let a of sides){
      home(5.65*a,0,1.13,0,true);
      banner(2.29*a,5.21,1.38,1.29,col,a+2,true);
      for(let j=0;j<4;j++){
       m(log,'#c62517',a*(2.57+j*1.22),3.95,1.32,.43,.54,.43);
       m(log,glint,a*(2.57+j*1.22),3.67,1.32,.22,.12,.22)
      }
      firePit(a*1.97,1.15,1.66,.97)
     }
     pop()
    }
    function willow(x,z,size,seed){
     group(x,0,z,size,seed);
     const hues=seed%3?['#456033','#6f8638','#889443','#bd9a3f']:['#983420','#c94016','#ce6a25','#d09330'];
     bar(wood,0,0,0,.05,1.5,0,.29);
     for(let j=0;j<9;j++){
      const a=j*2.4,Y=1.87+random(j+seed)*1.59,X=cos(a)*1.06,Z=sin(a)*1.06;
      bar(wood,.05,1.1,0,X,Y,Z,.116);
      for(let k=0;k<4;k++){
       const u=sin(t*1.3+a)*.04,rad=.74+random(j+2*k)*.54;
       m(gem,hues[k],X+u+.39*sin(j+k*1.6),Y+k*.22,Z+.41*cos(j+k*1.6),rad,rad*.63,rad,0,a,.09)
      }
     }
     pop()
    }
    function watchtower(x,z,h){
     group(x,0,z,h);
     for(let a of sides){
      for(let b of sides)post(a*.5,0,b*.5,2.6);
      for(let l=0;l<3;l++)m(box,wood,.56*a,.96+.34*l,0,.12,.22,1.26);
      bar(rope,.49*a,.02,.51,-.49*a,1.36,.51,.096)
     }
     m(box,copper,0,1.53,0,1.51,.18,1.51);
     m(roof,blueTile,0,2.91,0,2.07,.66,2.07);m(roof,brass,0,2.61,0,2.08,.08,2.08);
     banner(0,4.54,0,1.05,red,2,true);firePit(0,1.85,.34,.65);pop()
    }
    function blast(x,y,z,u,size=1){
     if(u<=0||u>=1)return;
     for(let j=0;j<21;j++){
      const v=random(j+25),R=(.58+v*1.41)*u*size;
      const radius=size*(j<11?.175:.093)*(1-u);
      m(gem,j<6?'#fe6823':j<13?glint:paper,x+R*cos(j*2.4),y+size*(.06+u*(4+v*1.42-4.02*u)),z+R*sin(j*2.4),radius,2.14*radius,radius,j,0,u*5)
     }
    }
    function wheelAt(x,y,z,size,spin){
     group(x,y,z,size,0,0,spin);
     for(let j=0;j<16;j++){
      const a=j*TAU/16;
      m(box,copper,.86*sin(a),.86*cos(a),0,.364,.134,.26,0,0,-a);
      if(j%2===0)bar(wood,0,0,0,.83*cos(a),.83*sin(a),0,.115)
     }
     m(log,brass,0,0,0,.35,.37,.35,PI/2);pop()
    }
    function shore(x,z,w,d,h){
     m(box,stone,x,h/2-.1,z,w,h+.2,d);m(box,'#b59568',x,h+.017,z,w+.12,.12,d+.1);
     for(let j=0;j<12;j++)m(box,j%2?slate:wall,x-w/2+w*(j+.5)/12,h-.26,z+d*.5,w/12-.02,.44,.1)
    }
    function dust(x,y,z,ph){
     for(let j=0;j<4;j++){
      const a=fract(ph+j/4),size=.16*(1-a);
      m(gem,j%2?'#d9af6d':'#bd935a',x+sin(j*5)*.32,y+.09+.23*a,z+a*.78,size,.08,size)
     }
    }
    const k=s.k;
    if(k===0){
     // 以真实长宽比放样，短绳只铺到末桩。地上的小旗标出两个拖动点。
     const scale=.394,W=r.x*scale,H=r.y*scale,X=W/2,Z=H/2;
     const build=play?ramp(.01,.37):.26;
     rampart(0,-8.55,.81);
     for(let a of sides){
      for(let j=0;j<3;j++){
       const x=a*(3.76+j*.85);
       home(x,-5.76+j*.31,.51+.15*random(j+2),a*-.4);
       willow(a*(4.99+.52*random(j+3)),-3.81+3.36*j,.83+j*.15,j+2+(a>0?1:0))
      }
      for(let j=0;j<16;j++){
       const x=a*(4.01+(j%4)*.38),z=-2.38+floor(j/4)*1.15;
       for(let h=0;h<5;h++)m(tip,j%3?amber:'#cdaf4f',x+.14*cos(h*4),.31,z+.15*h,.32,.65+.23*random(h+j),.26,.19*sin(t+h))
      }
      watchtower(a*3.76,-3.53,.68);
      for(let j=0;j<2;j++)person(a*(1.37+.43*j),-6.44+cycle(t*.64+j*2.67,3.32),j+3,PI,0,true,true)
     }
     for(let j=0;j<48;j++){
      const z=j*.44-9.23;
      for(let a of sides)m(box,j%3?'#b59062':'#b79a73',a*.56,.033,z,1.12,.069,.43,0,.024*sin(j))
     }
     for(let j=0;j<92;j++){
      const x=random(j+3)*10-5,z=random(j+122)*12-6;
      if(abs(x)>X+.11||abs(z)>Z+.11)m(rock,j%3?slate:wall,x,.074,z,.066+.22*random(j+113),.084,.21,.18,j)
     }
     m(box,'#bf955b',0,.089,0,W,.084,H);
     for(let j=1;j<r.x;j++)trace(-X+j*scale,-Z,-X+j*scale,Z,'#977146',.018,.14);
     for(let j=1;j<r.y;j++)trace(-X,-Z+j*scale,X,-Z+j*scale,'#977146',.018,.14);
     for(let a of sides){
      const x=a*X*.54;
      group(x,.142,-Z*.24,min(.74,X*.366,Z*.5));
      m(log,'#b6702d',0,.72,0,1.98,1.44,1.98);
      for(let j=0;j<15;j++){
       const ang=j*TAU/15;
       m(box,'#8c4723',sin(ang)*.996,.72,cos(ang)*.996,.067,1.4,.054,0,ang)
      }
      for(let j=0;j<3;j++)m(log,wood,0,.24+j*.46,0,2.12,.105,2.12);
      m(tip,'#de9a39',0,1.99,0,2.69,1.26,2.69);
      for(let j=0;j<8;j++)bar('#965521',0,2.65,0,1.29*cos(j*.785),1.39,1.29*sin(j*.785),.068);
      m(log,wood,0,2.6,0,.24,.48,.24);pop();
      if(X>1.43)for(let j=0;j<5;j++)m(gem,paper,x+.32*(j%3-1),.314+floor(j/3)*.29,Z*.51,.42,.33,.39,0,j)
     }
     banner(0,2.13,-Z*.31,1.13,blue,2,true);
     const pts=[[X,-Z],[-X,-Z],[-X,Z],[X,Z],[X,-Z]];
     let remain=s.cfg[0];
     for(let j=0;j<4;j++){
      const [x,z]=pts[j],[x2,z2]=pts[j+1],len=j%2?r.y:r.x,laid=limit(remain,0,len);
      const u=laid/len;
      trace(x,z,x2,z2,u===1?brass:red,.073,.164);
      for(let l=0;l<laid;l++){
       const P=lerp(x,x2,l/len),Q=lerp(z,z2,l/len),raise=.21+.67*build;
       post(P,.13,Q,raise);m(tip,rope,P,raise+.22,Q,.18,.2,.18)
      }
      for(let Y of [.19,.52])trace(x,z,lerp(x,x2,u),lerp(z,z2,u),Y>.2?gold:wood,.062,.16+Y*build);
      if(u<1)for(let h=0;h<4;h++)m(gem,'#ff6941',lerp(x,x2,u+(1-u)*(h+.5)/4),.28+.069*sin(t*3.2),lerp(z,z2,u+(1-u)*(h+.5)/4),.166,.12,.166);
      remain-=len
     }
     if(!play||!win){
      tag('长 '+r.x+' 丈',0,.44,Z+.49,glint,0,2/max(14,width*.038));
      tag('宽 '+r.y+' 丈',X+.28,.77,-.09,ice,1,2/max(11,width*.028))
     }
     if(r.gap===0&&!r.match&&p>.38){
      const L=r.y*s.cfg[1]*scale/s.cfg[2];
      trace(-X,-Z-.29,-X+L,-Z-.29,glint,.121,.27);
      tag('按此宽应长 '+Number((L/scale).toFixed(2))+' 丈',0,1.48,-Z-.29,hot)
     }
     if(!play){
      for(let j=0;j<3;j++){
       const u=cycle(t*.41+j*2.28,6.84),x=u-3.42;
       rider(x,0,4.35+.33*sin(j*5),-PI/2,.44,red,t*.75+.43*j)
      }
      for(let h of sides)person(h*(X+.32),sin(t*.72+h)*Z,3+h,cos(t*.72+h)>0?PI:0,0,true,true);
      cartAt(-2.5+cycle(t*.86,5.9),-3.25,-PI/2,6);
     }
     if(play){
      for(let j=0;j<5;j++){
       const x=(j-2)*W*.174;
       patrol(x,.16,Z-.39,PI,min(.49,W/9),blue,'bow',j);
       const back=win?ramp(.69,.95):ramp(.47,.74);
       const z=Z+1.79+abs(j-2)*.276+(1-ramp(.03,.52))*3.72+back*7.63;
       if(z<9){
        rider((j-2)*1.16,0,z,back*PI,.52,red,t*1.66+j*.32,1);
        dust((j-2)*1.16,0,z,t*2.4+j)
       }
       if(win){
        for(let l=0;l<3;l++){
         const u=limit((p-.45-l*.045-j*.007)/.195);
         if(u>0&&u<1){
          const a=u=>[lerp(x,(j-2)*1.16+l*.16,u),.97-u*.8+7.8*u*(1-u),Z-.25+u*1.98];
          bar(glint,...a(u),...a(max(0,u-.16)),.051);m(gem,glint,...a(u),.101,.1,.106)
         }
        }
        blast((j-2)*1.16,.1,Z+1.65,limit((p-.645-.011*j)*6.1),.74)
       }
      }
     }
    }

    else if(k===1){
     // 吊桥沿北岸转动。吊梁在南岸，挂绳保持竖直。
     shore(0,-9.4,23,10,.64);shore(0,5.04,23,10,.64);
     group(0,.67,-8.25,.69);rampart(0,0,1);pop();
     for(let a of sides){
      for(let j=0;j<3;j++)pine(a*(4.16+j*.96),.56,-5.3-j*.24,2.41+random(j)*1.58);
      group(a*3.71,.64,-5.72,.78);watchtower(0,0,1);pop();
      for(let j=0;j<14;j++)m(rock,j%3?slate:wall,a*(2.29+random(j*7)*3.61),.21,-random(j*4)*4.13,.82,.67,.85);
      for(let j=0;j<4;j++)m(box,'#ddc39b',a*.66,.73,.78+1.37*j,1.29,.06,1.31);
      firePit(a*3.56,1.74,2.82,.72);
     }
     const down=win?ramp(.43,.735):0,angle=1.16*(1-down);
     group(0,.78,-4.48,1,0,-angle);
     for(let j=0;j<21;j++)m(box,j%2?rope:copper,0,.01,.11+j*.22,2.72,.16,.212);
     for(let a of sides){
      m(box,wood,a*1.22,-.12,2.32,.21,.27,4.66);
      for(let j=0;j<7;j++)post(a*1.29,.07,j*.71+.18,.58);
      bar(rope,a*1.29,.6,.1,a*1.29,.6,4.52,.076)
     }
     pop();
     for(let a of sides){
      post(a*1.61,.71,-4.72,4.91);
      bar(rope,a*1.61,5.5,-4.72,a*1.26,.94+sin(angle)*4.25,-4.48+cos(angle)*4.25,.064);
      wheelAt(a*1.66,1.61,-4.26,.65,a*down*TAU)
     }
     const tilt=limit(r.gap/r.arm,-.71,.71)*(play?.44*ramp(.06,.37):.32);
     const Y=3.81,Z=1.75;
     for(let h of sides){
      post(h*2.43,.68,Z-.29,3.4);
      bar(wood,h*2.4,2.91,Z-.3,h*1.42,Y,Z-.3,.17);
      m(box,copper,2.43*h,1.03,Z-.29,.52,.74,.58)
     }
     m(box,wood,0,Y,Z-.29,5.28,.29,.26);
     group(0,Y,Z,1,0,0,tilt);
     m(box,wood,0,0,0,6.8,.29,.31);
     for(let j=-r.arm;j<=r.arm;j+=5)m(box,brass,j*3.14/r.arm,0,.174,.041,j%10?.17:.29,.046);
     m(log,brass,0,0,.161,.53,.27,.53,PI/2);pop();
     for(let side of sides){
      const pos=side<0?-3.14*r.x/r.arm:3.14,x=pos*cos(tilt),y=Y+pos*sin(tilt),count=side<0?r.num:1;
      const off=play?.13*sin(p*31)*(1-p):.025*sin(t*2);
      bar(rope,x,y,Z,x+off,y-1.27,Z,.063);
      for(let j=0;j<count;j++){
       m(log,side<0?blue:brick,x+off,y-1.28+j*.19,Z,.69,.18,.69);
       m(log,brass,x+off,y-1.36+j*.19,Z,.71,.044,.71)
      }
      if(!win||p<.51)tag(side<0?count+' 枚 · '+r.x+' 厘米':'1 枚 · '+r.arm+' 厘米',x,y+.45,Z,side<0?hot:ice,side<0?0:undefined,-r.arm*3.5/width);
     }
     if(!play||!win)tag('支点',0,Y-.61,Z,glint);
     for(let j=0;j<6;j++){
      const z=-5.5-floor(j/2)*1.68+(win?ramp(.707,1)*7.05:0);
      rider(j%2?.55:-.55,z<-4.52?.74:.88,z,PI,.47,blue,j*.577+down*.38+(z+5.5)*.49)
     }
     if(win)for(let a of sides)blast(a*1.31,.65,.08,limit((p-.713)*6),.69)
    }else{
     // 两水道标尺共用同一零点，水位和船身都跟随同一个时刻。
     const [u,v,g,j]=s.cfg,hour=r.x*(play?ramp(.01,.38):1);
     const west=(u+v*hour)/10,east=(g-j*hour)/10,waterline=m=>.29+m*.279;
     const lift=win?ramp(.45,.726):0;
     shore(0,-15.05,31,10,1.6);
     for(let i=-3;i<=3;i++){
      group(i*3.21,1.65,-11.93,.71+.24*random(i+5));
      if(i%2)willow(0,0,1.36,i+4);else home(0,0,1.13,0,true);
      pop()
     }
     for(let a of sides){
      const z=5.08*a,y=waterline(a===1?west:east);
      m(box,a<0?'#327780':'#2f8389',0,y/2,z,11.62,y,10.17);
      for(let l=0;l<62;l++){
       const x=(random(l+8)*2-1)*5.28,Z=z+4.97*sin(l*4.22+t*.17);
       m(box,l%3?'#87babc':'#b5c9b9',x,y+.023,Z,.27+random(l)*.69,.017,.036,.04,.12*sin(t+l))
      }
      shore(a*6.16,-1.8,5.59,24,2.4);
      for(let l=0;l<5;l++){
       const X=a*(4.72+random(l)*.43),Z=-8.9+l*3.56;
       group(X,2.48,Z,.72,-a*1.46);
       if(l===1||l===4)willow(0,0,1.07,l+4);else home(0,0,1,0,true);
       pop()
      }
      const x=2.69*a;
      const sideWater=a===-1?west:east,z1=.57;
      post(x,.12,z1,3.29);
      for(let l=0;l<9;l++)m(box,brass,x,waterline(l),z1+.12,.46,.044,.072);
      m(box,glint,x,waterline(sideWater),z1+.18,.87,.091,.1);
      if(!win||p<.48)tag((a<0?'西 ':'东 ')+Number(sideWater.toFixed(2))+' 米',x,waterline(sideWater)+.53,z1+.31,a<0?hot:ice);
      const X=a*(1.37+lift*2.74);
      m(box,beam,X,1.71,0,2.73,3.39,.31);
      for(let l=0;l<9;l++)m(box,copper,X+(l-4)*.295,1.76,.17,.258,3.16,.087);
      for(let l=0;l<3;l++)m(box,iron,X,.48+l*1.13,.22,2.74,.115,.127);
      wheelAt(X,2.39,.31,.52,a*lift*TAU);
      group(3.09*a,0,0,1);
      stoneBase(0,0,1.32,3.86);eaves(0,4.22,0,2.12,2.26);
      banner(0,5.92,.17,1.13,red,4,true);firePit(-a*.62,3.66,.77,.71);
      pop()
     }
     function stoneBase(x,z,w,h){
      m(box,slate,x,h*.5,z,w,h,1.81);
      for(let j=0;j<7;j++)m(box,j%2?wall:stone,x,.24+j*.5,z+.92,w-.03,.46,.117)
     }
     const sail=win?ramp(.67,1):0;
     for(let l=0;l<3;l++){
      const z=3.03+l*2.4-sail*6.02,x=(l%2?1:-1)*.74;
      group(x,waterline(z>0?west:east)-.052+.046*sin(t*2+l),z,.443,0,.021*cos(t+l));
      boat(blue,l);pop()
     }
     if(win)for(let a of sides)blast(a*1.49,waterline(west),.33,limit((p-.625)*4.4),.59)
    }
    pop();return
   }

   if(Outlands.has(n)){
    const {a,b,ok,i}=s;
    const ease=(lo,hi)=>{const r=limit((q-lo)/(hi-lo));return r*r*(3-2*r)};
    const set=ease(.02,.39),go=ease(.23,.75),verdict=ease(.72,.97),win=ok?verdict:0;
    const bronze='#bf843c',jade='#299978',amber='#db872e',coal='#323541',brick='#944634',steel='#66778b';
    const result=verdict>.35?ok?'#9cf9c8':'#ff9873':paper,light=ok?glint:'#ff6334';
    const fmt=x=>Number(x.toFixed(2));
    function tags(x=2.14,h=1.6,z=.45){
     if(!wait){pin(labels[0],-x,h,z,hot);pin(labels[1],x,h,z,ice)}
    }
    function grove(z=-3.9,count=9){
     for(let j=0;j<count;j++)pine((j-count/2)*1.38,z>0?.36:0,z-random(j+n)*1.28,1.75+random(j+n+8)*2.7)
    }
    function quay(z=-4){
     bank(0,z-2.47,30,5);
     for(let j=-2;j<=2;j++)home(3.31*j,z-1.61,.66+.2*random(j+n),.1*sin(j),true)
    }
    function floorboards(x,y,z,w,len,num=13){
     for(let j=0;j<num;j++)m(box,j%2?rope:'#ad6d39',x,y,z-len*.5+(j+.5)*len/num,w,.14,len/num*.96)
    }
    function stone(x,y,z,W,H,D,c=wall){
     m(box,c,x,y+H/2,z,W,H,D);
     m(box,slate,x,y+H,z,W+.08,.105,D+.09)
    }
    function dial(x,y,z,R,turn,count=10){
     group(x,y,z,R,0,0,turn);m(log,wood,0,0,0,2,.27,2,PI/2);m(log,coal,0,0,.12,1.88,.14,1.88,PI/2);
     for(let h=0;h<count;h++){
      const ang=h*TAU/count;
      m(box,h===0?light:brass,.79*sin(ang),.79*cos(ang),.21,.084,.31,.061,0,0,-ang)
     }
     m(log,brass,0,0,.22,.32,.22,.32,PI/2);m(box,glint,0,.35,.29,.056,.65,.05);
     pop()
    }
    function spark(x,y,z,ratio=verdict){
     if(!ratio||ratio>=1)return;
     for(let j=0;j<17;j++){
      const l=ratio*(.6+random(j)*1.28),r=.1*(1-ratio);
      m(gem,light,x+l*sin(j*4),y+ratio*(3.91-3.8*ratio+random(j)),z+l*cos(j*4),r,2*r,r)
     }
    }
    function pile(x,y,z,nu,c,ratio=go){
     for(let j=0;j<nu;j++){
      const u=limit(ratio*1.41-.41*j/nu);
      m(log,c,x+(j%3-1)*.36,y+.09+floor(j/3)*.158+(1-u)*2.1,z,.36,.158,.36)
     }
    }
    function troops(x,z,k,cols,size,c,march,face=PI){
     for(let j=0;j<k;j++){
      const dz=floor(j/cols)*size*1.45,dx=((j%cols)-(cols-1)*.5)*size*1.21;
      group(x+dx,.065,z+dz+(1-march)*2.48,size,face);
      walker(c,j*1.51+march*18,'guard',0);pop()
     }
    }
    function mast(x,z,h,c){
     post(x,0,z,h);
     m(box,wood,x,h,z,1.05,.16,.29);
     for(let side of sides){
      const X=x+side*.36,Y=h-.5+.06*cos(t*3+side);
      m(log,brass,X,Y,z,.39,.68,.39);m(ball,c,X,Y,z,.48,.61,.47)
     }
    }
    switch(n){
     case 69:{
      grove();const unit=6.52/max(v.x*1.1,v.y*1.5),W=v.x*unit,H=v.y*unit;
      m(box,'#bb9c67',0,.02,0,W,.081,H);
      for(const side of sides)tent(side*W*.235,-.38,min(.69,W*.13,H*.2),side===1?red:blue);
      const left=-W/2,right=W/2,lo=-H/2,hi=H/2;
      const path=[[left,lo],[right,lo],[right,hi],[left,hi],[left,lo]];
      let length=ease(.02,.69)*v.rope*unit;
      for(let j=0;j<4;j++){
       const [x,z]=path[j],[X,Z]=path[j+1],len=j%2?H:W,u=limit(length/len);
       trace(x,z,X,Z,coal,.051,.085);
       if(u>0){
        const P=lerp(x,X,u),Q=lerp(z,Z,u);
        for(let l=0;l<=u*10;l++)post(lerp(x,X,l/10),.078,lerp(z,Z,l/10),.69);
        trace(x,z,P,Q,brass,.099,.64);
        if(u<1)person(P,Q,3,-PI/2)
       }
       length-=len
      }
      if(!wait){pin('长 '+v.x+' 丈',0,1.17,hi,hot);pin('宽 '+v.y+' 丈',left,1.1,0,ice)}
      if(verdict>.02){
       const target=v.y*1.5*unit;
       trace(left,lo-.34,left+target,lo-.34,light,.16,.14);pin('应长 '+fmt(v.y*1.5)+' 丈',0,1.04,lo,result)
      }
      break
     }
     case 19:{
      quay(-3.6);const hour=v.x*q,h1=v.u+hour*v.k,h2=v.r-hour*v.l;
      for(let side of sides){
       const x=side*1.89,val=side<0?h1:h2,Y=1.68+.25*val;
       stone(x,0,-1.2,3.62,3.68,.49);floorboards(x,.13,1.24,3.47,2.02);
       m(box,side<0?'#409aba':'#4fbeb6',x,Y/2,.23,3.28,Y,2.47);
       for(let l=0;l<9;l++)m(box,'#99dfdc',x+1.28*sin(2.63*l+t),Y+.02,-.68+random(l)*1.87,.53,.03,.047);
       m(box,coal,x,1.9,1.53,.22,3.8,.16);
       for(let l=-6;l<=7;l++)m(box,paper,x,1.68+l*.25,1.63,.27,.047,.061);
       m(box,glint,x,Y,1.68,.73,.073,.072);
       pin((side<0?'西 ':'东 ')+fmt(val)+' 米',x,Y+.55,1.43,side<0?hot:ice)
      }
      m(box,wood,0,1.91+2*win,1.55,.33,3.87,.37);pin(fmt(hour)+' 时',0,.61,2.84,result);break
     }
     case 6:{
      group(0,0,-4.1,.7);gate(0,win);pop();
      for(let j=0;j<3;j++){
       const z=2.36-1.87*j,open=ease(.07+.22*j,.29+.22*j)*(j<v.pass?1:0);
       for(let side of sides){
        post(side*1.6,0,z,1.25);
        bar(open>.8?jade:brick,side*1.6,1.03,z,side*(1.6-1.57*cos(open*1.49)),1.03+1.57*sin(open*1.49),z,.149)
       }
       pin(['等号','分母','次数'][j],-2.36,1.33,z,open>.8?'#9cf9c8':paper)
      }
      const z=3.43-min(8*ease(.01,.97),v.pass*1.87+.21+win*2.58);
      on(.01,.08,z,0,.64,blue,q*11);if(!wait)pin(v.eq,.83,2.33,z,result);break
     }
     case 77:{
      for(let j=0;j<3;j++){
       const x=(j-1)*2.55,u=ease(j*.23,.32+j*.23),z=3.31-u*3.45-win*3.34;
       home(x,-4.53,.68,0,true);m(box,'#d4b381',x,.02,0,2.1,.059,10);
       cartAt(x,z,0,max(1,floor(v.loads[j]/15)));
       if(!wait&&u>.12)pin('第'+(j+1)+'日 '+fmt(v.loads[j]),x,2.08,z,[hot,paper,ice][j])
      }
      for(let x of [-3.73,-1.23,1.23,3.73])fence(x-.29,1.74,.58,3);
      break
     }
     case 22:case 91:case 67:{
      const grain=n===67,legal=grain||v.x<=v.arm;
      const m1=grain?-2.62:-3.14*min(1,v.x/v.arm),m2=grain?2.62:3.14;
      const angle=legal?limit((a-b)/max(a,b),-.85,.85)*.49*go+.11*sin(q*18)*sin(PI*q):0;
      if(grain){home(-2.84,-3.61,.88,0,true);home(2.84,-3.61,.88);floorboards(0,.08,0,8,4.42)}
      else if(n===22){for(let j=-3;j<=3;j++)m(rock,slate,j*1.74,1.27,-5.6,2.9,3.6+sin(j),3);grove(-3)}
      else{group(0,0,-4.43,.51);gate(0,0);pop();for(let h of sides)banner(h*3.85,2.91,.39,1.74,red,2,true)}
      for(let h of sides)bar(wood,h*.97,.15,0,0,2.89,0,.24);
      group(0,2.93,0,1,0,0,angle);m(box,wood,0,0,0,6.8,.24,.34);
      for(let l=-12;l<=12;l++)m(box,brass,l*.262,0,.18,.037,l%3?.12:.24,.041);pop();
      for(let side of sides){
       const pos=side<0?m1:m2,x=pos*cos(angle),y=2.93+pos*sin(angle);
       if(!legal&&side<0){pin(n===91?'超出杆端':'距离过大',-3.25,3.56,0,result);continue}
       const Y=y-(grain?1.76:1.33);
       for(let h of sides)bar(rope,x,y,0,x+h*.83,Y,0,.043);
       m(log,brass,x,Y,0,1.82,.126,1.35);
       if(grain){
        for(let j=0;j<(side<0?v.num:v.nr);j++)m(gem,paper,x-.38+j*.32,Y+.32+.36*(1-set),.12,.38,.56,.44);
        pile(x,Y+.07,-.21,side<0?v.al:v.ar,amber,set)
       }else{
        const count=side<0?v.num:1;
        for(let j=0;j<count;j++)m(log,iron,x,Y+.18+j*.24+(1-set)*.31,0,.68,.22,.68)
       }
       pin(grain?(side<0?'左盘':'右盘')+(go>.5?' '+(side<0?a:b):''):wait?(side<0?'左挂点':'右挂点'):(side<0?v.x:v.arm)+' 厘米',x, y+.43,0,side<0?hot:ice)
      }
      spark(0,3,0);break
     }
     case 61:{
      floorboards(0,.07,0,7.91,6.1,17);const picks=[v.mid-v.gap,v.mid,v.mid+v.gap];
      for(let j=1;j<=28;j++){
       const x=((j-1)%7-3)*1.04,z=(floor((j-1)/7)-1.5)*1.38,k=picks.indexOf(j),h=k<0?.08:.08+.84*ease(.04+k*.22,.31+k*.22);
       m(box,k>=0&&h>.21?k===1?brass:ok?jade:brick:paper,x,.18+h*.5,z,.94,h,1.23);
       const glyphs=['012345','12','01346','01236','1256','02356','023456','012','0123456','012356'];
       const digits=String(j);
       for(let d=0;d<digits.length;d++){
        const X=x+.39*(d-(digits.length-1)*.5);
        for(const r of glyphs[digits[d]]){
         const l=+r,horiz=l===0||l===3||l===6;
         m(box,wood,X+(horiz?0:l<3?.14:-.14),h+.2,z+(l===6?0:l===0?-.31:l===3?.31:l===1||l===5?-.15:.15),horiz?.31:.063,.032,horiz?.068:.31)
        }
       }
       if(k>=0&&!wait&&h>.14)pin(j+' 日',x,h+.48,z,result)
      }
      for(let h of sides)m(log,bronze,h*3.86,.38,0,.47,6.68,.47,PI/2);
      break
     }
     case 83:case 82:case 98:{
      const forge=n===83,boxes=n===82;
      if(forge){for(let h of sides){stone(h*2.91,0,-2.4,1.57,1.25,1.6);firePit(h*2.91,1.29,-2.39,1.22)}eaves(0,3.97,-4,10,2.2)}
      if(boxes){for(let j=0;j<4;j++)home(-3.7+j*2.53,-4.81,.71);floorboards(0,.11,0,8.21,5.32)}
      if(n===98){tent(-2.7,-3.52,.92,blue);tent(2.7,-3.52,.85,red);tree(0,-4.01,.88)}
      for(let side of sides){
       const X=side*2.1,c=side===1?blue:brick,count=forge?3:side<0?v.na:v.nb;
       for(let j=0;j<count;j++){
        const z=-1.95+4*(j+.5)/count,shift=set*(.41+.17*sin(t+j));
        if(forge)bar(steel,X-.71,.79,z,X+.71,.79,z,.138);
        else if(boxes){pack(X,.21,z,.58,c);m(box,iron,X,.91+shift,z,.52,.25,.52);post(X+side*.49,.2,z,1.51)}
        else {person(X+side*.59,z,j+1,side*PI/2,0,false,false,'serve');m(box,wood,X,.52,z,1.01,.13,.73);bar(steel,X-.4,.62,z,X+.4,.62,z,.096)}
        pack(X*(1-.62*go),.22+sin(go*PI)*1.2,z,.45,c)
       }
       if(forge){stone(X,0,0,1.74,.59,4.44);person(X+side*1.25,0,5,side*PI/2,0,false,false,'serve')}
      }
      if(forge){dial(0,1.02,1.5,.93,q*4,8);spark(0,1.24,1.41)}
      else if(boxes)cartAt(-1.62+go*3.24,2.86,-PI/2,3);
      else banner(0,3.23,-1.5,1.83,red,3,true);
      tags(2.07,2.43);break
     }

     case 10:case 64:case 29:case 40:{
      const stars=n===64;
      if(stars){
       grove(-5.7);m(log,iron,0,.21,0,7.55,.38,5.75);
       for(let j=0;j<15;j++){
        const h=PI*j/14;
        m(gem,j%2?glint:ice,3.58*cos(h),.5+3.58*sin(h),-1.44,.19,.19,.19);
        if(j)bar(brass,3.58*cos(h),.5+3.58*sin(h),-1.44,3.58*cos(h-PI/14),.5+3.58*sin(h-PI/14),-1.44,.062)
       }
       dial(0,1.99,-.67,1.75,go*TAU*2,20);
       if(!wait){pin('0.'+String(v.digits).repeat(3)+'…',0,3.73,0,ice);pin(v.num+' / '+v.den,0,.61,1.18,result)}
      }else if(n===40){
       stone(-2.83,0,-.86,1.12,3.66,1.19);stone(2.83,0,-.86,1.12,3.66,1.19);
       bar(wood,-2.82,2.96,-.86,2.82,2.96,-.86,.26);
       dial(-1.65,2.17,.22,1.48,Math.sign(v.x)*go*4.5);
       const height=.44+go*(v.x<0?1.34:.36);
       bar(rope,1.68,height,-.86,1.68,3.01,-.86,.09);
       pack(1.68,height-.33,-.86,.95,steel);
       for(let j=0;j<9;j++)m(box,brass,2.84,.39+j*.32,-.23,.36,.047,.072);
       tags(1.74,3.66,0)
      }else{
       if(n===10){group(0,0,-3.7,.72);gate(0,win);pop()}
       else {stone(0,0,-2.81,10,4.61,1.03,coal);for(let h of sides)firePit(h*3.35,.02,.26,1.14)}
       for(let h of sides){
        const x=h*(n===10?1.61*cos(PI*go):1.44+win*1.46),Y=1.56+(n===10?h*1.24*sin(PI*go):0),z=n===10?h*sin(PI*go):-.66;
        dial(x,Y,z,n===10?1:1.29,h*set*2+go*(n===29?h*3:0),n===10?10:h<0?6:3);
        if(n===10&&!wait)pin(String(h<0?floor(v.x/10):v.x%10),x,Y,z+.49,glint);
        if(n===29)pin(h===1?'减去 (x＋2)':'4x−2',x,Y+.1,z+.48,h<0?hot:ice)
       }
       if(n===10){floorboards(0,.04,0,7.22,4.96);pin('十位',-1.65,.54,1.37);pin('个位',1.65,.54,1.37)}
       else if(verdict>.03)pin('3x−4＝'+fmt(a),0,.6,.81,result);
       spark(0,1.04,.47)
      }
      break
     }
     case 93:case 94:{
      const bridge=n===93,scale=min(.51,7.46/max(v.A,v.B)),H=bridge?4.42:v.h*.399;
      if(bridge){quay(-2.3);bank(0,5.5,22,6.59)}
      else{grove(-4.1);for(let h of sides)banner(h*3.56,3.31,-1,1.82,blue,4,true)}
      const B=bridge?lerp(v.A,v.B,go):v.B;
      for(let j=0;j<20;j++){
       const u=(j+.5)/20,len=lerp(v.A,B,u)*scale;
       if(bridge){
        m(box,j%2?wood:rope,0,.52,H*(u-.5),len,.23,H/20-.008);
        if(j%4===1)for(let h of sides)post(h*len*.495,.5,H*(u-.5),.62)
       }else{
        const lift=.28+.72*go;
        for(let k=0;k<4;k++)m(box,(k+j)%3?wall:slate,(k-1.5)*len/4,lift*H*(1-u),0,len*.249,lift*H*.049,1.67)
       }
      }
      if(bridge){
       for(let h of sides)bar(rope,h*v.A*scale/2,1.11,-H/2,h*B*scale/2,1.11,H/2,.064);
       person(.15,2.64-5.75*win,5,0,.68,true,true);
       pin('上底 '+v.A,0,1.26,-H/2,hot);pin(wait?'下底待定':'下底 '+fmt(B),0,1.07,H/2,ice)
      }else{
       const Y=H*(.28+.72*go);
       bar(glint,-.26,.03,.92,-.26,Y,.92,.091);
       pin('上底 '+v.A,0,Y+.48,.1,hot);pin('下底 '+B,-1.32,.25,1.04,ice);
       if(!wait)pin('高 '+fmt(v.h*(.28+.72*go))+' 丈',1.22,Y/2,.98,result)
      }
      break
     }
     case 35:case 7:{
      grove();const two=n===35;
      for(let j=0;j<(two?2:1);j++){
       const z=two?1.46*(j===0?-1:1):0;
       floorboards(0,.11,z,7.84,1.49,5);
       const start=two?(j===0?-12:orig?-16:-15):v.first,target=two?(j===0?a:b):a;
       const maxN=two?21:24;
       for(let l=-maxN;l<=maxN;l++){
        const x=l*3.75/maxN;
        m(box,l===0?glint:iron,x,.22,z,.046,.08,l%5?.21:.65)
       }
       const at=lerp(start*set,target,ease(.43,.88)),X=at*3.75/maxN;
       trace(0,z,X,z,j?blue:brick,.134,.27);
       on(X,.29,z,at<0?PI/2:-PI/2,.47,j?blue:red,q*19);
       pin((two?(j?'右 ':'左 '):'位置 ')+fmt(at),X,1.68,z,j?ice:hot)
      }
      if(n===7){tent(2.49,-2.41,.78,red);mast(b*3.75/24,1.21,1.81,glint);pin('目标 '+b,b*3.75/24,2.42,1.21,ice)}
      break
     }
     case 86:case 87:{
      if(n===86){
       for(let h of sides){
        const z=h*1.43;
        fence(-3.7,z-1,7.4,14);
        for(let j=0;j<3+(h===-1?v.extra:0);j++){
         const x=-3.07+1.09*j;
         if(j>=3||go<1)on(x,.05,z+(j<3?h*go*6:0),PI,j<3?.48*(1-go*.99):.48,h<0?blue:red,q*14+j)
        }
        if(go<1)for(let j=0;j<v.count;j++)dial(2.14+j*.62+go*3,.7,z,.34*(1-go),0,6);
        pin(h<0?'甲营':'乙营',-2.58,1.82,z)
       }
       if(go>.7)pin('多 '+v.extra+' 次骑训',.87,1.77,-1.4,result)
      }else{
       grove();fence(-4,-2.72,8,17);
       for(let j=0;j<6;j++){
        const X=(j-2.5)*1.29,hit=j<v.x?ease(.18+j*.095,.38+j*.095):0;
        post(X,0,-1.76,1.24);dial(X,1.28,-1.61,.59,hit*.44,8);
        if(hit>0)bar(glint,X,1.19,-1.28+4*(1-hit),X,1.16,-.51+4*(1-hit),.052);
        if(hit===1)m(gem,light,X,1.26,-1.26,.24,.24,.24)
       }
       on(-3.16+6.32*set,.04,1.33,-PI/2,.72,blue,q*16);
       if(!wait)pin('弓训 '+v.x+' 次',0,2.38,-1.5,result)
      }
      break
     }
     case 9:{
      quay(-2.45);for(let h of sides)bank(h*4.58,0,5.54,5.21);
      const x=v.coef?(orig?-6:-8)/v.coef:0;
      for(let j=-1;j<=1;j++){
       const z=1.66*j;post(-1.81,.32,z,2.41);post(1.81,.32,z,2.41);
       const rise=v.coef&&j===0?go*1.87:0;
       m(box,wood,0,1.12+rise,z,3.54,1.73,.18);
       for(let l of sides)m(box,brass,l*1.12,1.11+rise,z+.12,.13,1.65,.05)
      }
      if(!wait){pin('k＝'+v.probe,-2.64,1.78,0,hot);pin(v.coef?'x＝'+x:'系数 0',2.64,1.78,0,result)}
      break
     }
     case 88:case 26:{
      const contest=n===88,num=contest?10:v.total,wins=contest?v.wins:v.x;
      if(contest){tent(-2.86,-3.63,.81,red);tent(2.86,-3.63,.81,blue);floorboards(0,.1,0,8.26,5.13,22)}
      else {grove();for(let j=0;j<3;j++)m(log,j%2?wood:rope,0,.03+.06*j,0,7.25-j*.3,.07,6.35-j*.3)}
      for(let j=0;j<num;j++){
       const lead=j<wins,h=lead?-1:1,k=lead?j:j-wins,ph=ease(.025+j*.028,.3+j*.031);
       const X=lerp((j-num/2+.5)*.49,(k-(lead?wins:num-wins)/2+.5)*.68,ph),Z=ph*h*1.42;
       banner(X,.9+ph*.83,Z,.8,lead?blue:red,j,true);
       if(go>.12)for(let l=0;l<(lead?(contest?v.score:2):1);l++)m(log,brass,X,.27+.135*l,Z+.36,.38,.112,.38)
      }
      if(!wait){pin('胜 '+wins+' 场',0,2.37,-1.45,ice);pin('负 '+(num-wins)+' 场',0,2.37,1.59,hot)}
      if(n===26&&i===0&&go>.64)pin('再添一胜就反超',0,1.21,0,result);break
     }
     case 68:{
      grove(-4.5);const scale=.53,full=v.y+v.z;
      floorboards(0,.09,2.47,8.6,.78,4);
      for(let j=0;j<full;j++){
       const X=(j-full*.5+.5)*scale,one=j<v.y,ratio=ease(.41*j/full,.41*j/full+.43);
       m(box,'#755030',X,.051,0,scale*.96,.124,4.06);
       for(let l=0;l<15;l++){
        const z=(l-7)*.253,H=.09+.68*ratio*(.8+.23*random(l+j*5));
        for(let h of sides)m(tip,one?'#e6b037':jade,X+.099*h,H/2+.12,z,.235,H,.246,.11*sin(t+l))
       }
      }
      fence(-full*scale/2,-2.22,full*scale,21);
      for(let h of sides)person(h*(2.91-2.31*go),2.56,h+4,PI*h/2,.17,true,false,'reap');
      pin('长 '+v.y,-v.z*scale/2,1.21,0,hot);pin('长 '+v.z,v.y*scale/2,1.21,0,ice);
      if(!wait)pin('同宽 x＝'+v.x,0,1.38,2.17,result);break
     }
     case 79:{
      group(0,0,-4.8,.61);gate(0,win);pop();
      for(let h of sides){
       const z=2.72-set*2.44-win*3.73,x=h*1.82,load=h<0?v.low:v.high;
       cartAt(x,z,0,h<0?3:9);post(x+.86*h,0,.02,3.34);
       const y=load/v.high*3;
       m(box,h<0?brick:blue,x+h*.86,y/2,.22,.31,y,.31);
       pin(load+' 斤',x,2.06,z,h<0?hot:ice)
      }
      const H=3*(1-go+go*v.x/v.high);
      trace(-3.21,.42,3.21,.42,glint,.064,H);pin(wait?'限重线':'限 '+v.x,0,H+.63,.42,result);break
     }
     case 81:case 66:{
      if(n===81){
       grove();for(let h of sides){
        const k=h<0?v.na:v.nb,W=3.31,x=1.94*h;
        for(let j=0;j<6;j++)for(let l=0;l<6;l++){
         const rise=ease(.064*j,.52+j*.072);
         if(rise>0)m(box,h<0?'#ba7652':'#9b9d9a',x+(l-2.5)*.55,.23+j*.43+(1-rise)*3,-1.77,.53,.41,.91)
        }
        for(let j=0;j<k;j++)person(x+(j-(k-1)/2)*W/k,.92-.98*go,j+3,0,0,true,true);
        pin((h<0?'甲 '+v.A:'乙 '+v.B)+' ÷ '+k,x,3.14,-1.75,h<0?hot:ice)
       }
      }else{
       for(let h of sides){
        const total=max(a,b),z=h*1.64,l=h===-1?a:b,W=l*7/total,k=h===-1?v.num:v.nr;
        for(let j=0;j<l;j++){
         const rise=ease(j/l*.45,.41+j/l*.45),X=-3.5+(j+.5)*7/total;
         if(rise>.01)stone(X,0,z,7/total-.011,rise*(1.12+.33*(j%2)),.92,j<k*v.x?steel:brick)
        }
        for(let j=0;j<k;j++)pin('x',-3.5+(j+.5)*7*v.x/total,1.94,z,ice);
        pin('＋'+(l-k*v.x),-3.5+(W+k*v.x*7/total)*.5,1.94,z,hot)
       }
       trace(3.51,-2.31,3.51,2.31,brass,.09,.14)
      }
      break
     }

     case 31:case 78:{
      if(n===31){
       group(0,0,-4.92,.73);gate(0,set);pop();
       troops(0,-.34,v.total-v.g,9,.48,blue,1);
       troops(0,-2.37,v.g,v.g,.47,red,1+(1-set)*1.36);
       pin('增援 '+v.g,0,1.61,-2.26,hot);pin('原有 x 人',0,1.04,1.52,ice);
       if(verdict>.21)pin('共 '+v.total+' 人',0,1.61,.07,result)
      }else{
       for(let h of sides)tent(h*3.23,-3.71,.72,h<0?blue:red);
       for(let j=0;j<3;j++){
        const z=j*2.14-2.68,total=v.ratio[j],shown=j===1?Math.round(v.x/v.unit):total;
        for(let l=0;l<shown;l++){
         const x=(l-(shown-1)/2)*1.03;
         troops(x,z,4,2,.38,[blue,red,jade][j],ease(.11*j,.46+j*.11)+.57*win)
        }
        pin(['前','中','后'][j]+(wait?'应有 '+total+' 份':shown+' 份 · '+shown*v.unit+' 人'),0,1.19,z,j===1?result:paper)
       }
      }
      break
     }
     case 42:case 71:case 72:{
      if(n===42){
       for(let j=0;j<3;j++){
        const x=(j-1)*2.74,z=j===1?-2.21:.05,y=j===1?2.96:1.42,u=ease(.24*j,.31+.24*j);
        m(rock,slate,x,.35*y,z,3.81,1.24*y,3.6);
        m(log,wall,x,y-.18,z,1.64,.72,1.64);
        const sign=Math.sign(v.flags[j]);
        banner(x,y+.85+u*1.34,z,1.14,sign<0?blue:red,j,true);
        if(u>.31)firePit(x+.53,y+.17,z,.43);
        if(!wait&&u>.47)pin(String(v.flags[j]),x,y+.82,z+.61,sign<0?ice:hot)
       }
      }else if(n===71){
       for(let h of sides){
        const x=h*2.31;
        stone(x,0,-.56,2.13,1.83,2.27);eaves(x,3.76,-.56,3.14,2.67);
        for(let k of sides)post(x+.86*k,1.86,-.21,1.88);
        firePit(x,1.91,-.56,.67);
        if(!wait)pin(go<.63?h<0?v.u+'x＋'+v.h:'2x−'+v.j:h<0?v.x+'x'+(v.y>0?'＋':'')+v.y:'0',x,2.43,.6,result)
       }
       for(let j=0;j<2;j++){
        const u=ease(.19+j*.26,.61+j*.26),x=2.32-4.64*u;
        m(log,j===0?blue:brick,x,1.11+sin(PI*u),1.1,.68,.17,.68,PI/2+PI*u);
        if(u>.06&&u<.96)pin(j===0?u<.5?'2x':'−2x':u<.5?'−'+v.j:'＋'+v.j,x,.56,1.26)
       }
      }else{
       for(let h of sides){
        const x=h*2.66;bank(x+h*2.55,0,6.81,11.73);
        const H=1.61+lerp(h<0?0:3.7,h<0?a:b,go)*.74;
        mast(x,-1.16,H,h<0?glint:'#ff5936');
        if(!wait&&go>.69)pin(labels[h<0?0:1],x,H+.37,-1.08,h<0?hot:ice)
       }
       group(0,.12,2.12-win*5.38,.43);boat(blue,t);pop();
       if(win>.01)bar(glint,-2.66,1.1+a*.74,-1.15,2.66,1.1+b*.74,-1.15,.052)
      }
      break
     }
     case 89:{
      quay();const year=Math.round(q*v.years);
      for(let h of sides){
       const price=h<0?v.first+v.ra*year:v.second+v.rb*year;
       const z=1.68-(price/v.first-1)*3.36;
       group(h*2.18,.11,z,.46,-.36*h);boat(h<0?red:blue,t);pop();
       pin((h===-1?'甲 ':'乙 ')+price+' 钱',h*1.95,2.15,z,h<0?hot:ice)
      }
      floorboards(0,.25,.26,.82,6.47);
      pin(year?'第 '+year+' 年':'购入时',0,1.26,2.47,result);break
     }
     case 96:case 32:{
      if(n===96){
       floorboards(0,.19,0,7.91,5.43,23);
       for(let h of sides)m(log,wood,h*3.83,.42,0,.51,6.42,.51,PI/2);
       for(let j=0;j<4;j++){
        const z=j*1.2-1.84,amount=v.parts[j],u=ease(.16*j,.31+.16*j);
        const width=6.52/v.parts[0];
        for(let k=0;k<amount;k++)m(box,[brass,jade,brick,blue][j],-3.36+(k+.5)*width,.41+(1-u)*1.31,z,.91*width,.24,.86);
        if(u>.41)pin(amount+' 份',3.09,.97,z,paper)
       }
      }else{
       grove();for(let h of sides){
        const count=h<0?a:b,z=1.41*h;
        floorboards(0,.58,z,7.49,2.14,7);
        for(let j=0;j<count;j++){
         const u=ease(.39*j/count,.43+.39*j/count),x=(j%12-5.5)*.54;
         m(log,j>=v.k*v.x&&h<0?brass:h<0?brick:blue,x,.81+1.71*(1-u),z+(floor(j/12)-.5)*.56,.41,.24,.41)
        }
        if(!wait)pin((h<0?'甲札 ':'乙札 ')+count,0,1.42,z,h<0?hot:ice)
       }
      }
      break
     }
     case 36:{
      for(let j=0;j<3;j++)home((j-1)*3.09,-4.83,.81,0,true);
      stone(0,0,.17,1.04,1.32,.83);m(box,wood,0,1.52,.17,6.13,.23,1.38);
      const locations=[[-2.04,0,-2.04],[2.04,-2.04,0],[0,2.04,2.04]];
      const next=ease(.21,.54),last=ease(.6,.94);
      for(let j=0;j<3;j++){
       const [w,x,y]=locations[j],X=lerp(lerp(w,x,next),y,last);
       const Z=lerp(lerp(j===2?2.42:0,j===0?2.42:0,next),j===1?2.42:0,last);
       const Y=1.66-.65*Z+sin(PI*next)*.63+sin(PI*last)*.61;
       pack(X,Y,Z,1.12,[brick,amber,blue][j]);pin(['甲','乙','丙'][j],X,Y+1.39,Z)
      }
      break
     }
     case 65:{
      home(-2.91,-4,.91);tree(3.41,-3.69,1.23);fence(-3.61,-2.46,7.11,19);
      for(let h of sides){
       const start=h<0?v.y:v.x,end=h<0?2*v.x:v.y/3;
       const age=lerp(start,end,go),x=-3.66+age*.092,z=h*1.36;
       floorboards(0,.06,z,7.66,.72,4);
       trace(-3.66,z,x,z,h<0?brick:blue,.15,.21);
       group(x,.17,z,h===-1?1.07:.84,PI/2);
       person(0,0,h<0?1:5,0,0,go<1&&go>0);pop();
       if(!wait)pin((h<0?'父 ':'女 ')+fmt(age)+' 岁',x,1.99,z,h<0?hot:ice)
      }
      if(!wait&&go>.96)pin('当年相差 '+fmt(b)+' 岁',-.26,1,0,result);break
     }
     case 99:{
      quay(-2.58);floorboards(0,.22,-1.84,9.8,1.56);
      for(let j=0;j<3;j++){
       const x=-3.48+j*3.01;
       mast(x,-1.87,1.91,[glint,'#ff6a25',brick][j]);
       pin([v.k+' 钱',v.j+' 钱','8 钱'][j],x,2.37,-1.85,paper)
      }
      const count=Math.round(min(v.x,v.limit)*ease(.01,.61)+max(0,v.x-v.limit)*ease(.61,.88)),x=-3.48+3.01*(min(count,v.limit)/v.limit+max(0,count-v.limit)/(orig?60:50));
      group(x,.01,.84,.53,-PI/2);boat(blue,t);pop();
      const paid=min(count,v.limit)*v.k+max(0,count-v.limit)*v.j;
      if(!wait)pin(count+' 石 · '+paid+' 钱',x,1.91,1.34,result);
      break
     }
    }
    pop();return
   }

   if(Siege.has(n)){
    const {k,u,bad,step,ok}=s;
    const move=(start,end)=>{const x=limit((step-start)/(end-start));return x*x*(3-2*x)};
    const win=ok?move(4,4.88):0,loss=bad?move(k,k+.72):0;
    const bronze='#b87639',green='#4ba883',coal='#313139',teal='#247880';
    const tint=bad||(!ok&&k===4)?red:glint;
    function ring(x,y,z,r,g,spin,lit){
     group(x,y,z,r,0,0,spin);
     m(log,coal,0,0,0,2,.21,2,PI/2);m(log,lit?bronze:slate,0,0,.1,1.78,.16,1.78,PI/2);
     m(log,iron,0,0,.17,1.28,.09,1.28,PI/2);
     for(let i=0;i<g;i++){
      group(0,0,0,1,0,0,TAU*i/g);
      m(box,lit?gold:brass,0,.72,.196,.09,.31,.08);
      if(i%2===0)m(box,bronze,0,.4,.22,.07,.75,.08);
      pop()
     }
     m(log,brass,0,0,.21,.35,.26,.35,PI/2);
     m(tip,lit?glint:red,0,.74,.29,.32,.5,.11);pop()
    }
    function flare(x,y,z,amount,color){
     if(amount<=0||amount>=1)return;
     for(let j=0;j<18;j++){
      const a=TAU*j/18,l=amount*(1.2+random(j)),r=.105*(1-amount);
      m(gem,color,x+l*cos(a),y+amount*(4.6-amount*4+random(j)),z+sin(a)*l,r,r*2.3,r,a)
     }
    }
    if(n===80){
     group(0,0,-5.12,.72);gate(0,win);pop();
     for(const a of sides){tent(a*4.33,-2.3,.63,a<0?red:blue);pine(a*4.45,0,.16,2.53)}
     const colors=[red,teal,blue],names=['前锋','中军','后卫'];
     for(let j=0;j<3;j++){
      const x=(j-1)*2.47,enter=j===1?move(0,.76):move(.5,1.64);
      const size=v.groups[j],shift=win*(1.36+j*.34);
      m(box,'#af9e67',x,.012,-.14,2.28,.088,5.02);
      for(let r=0;r<7;r++)trace(x-1.09,-2.54+r*.7,x+1.09,-2.54+r*.7,rope,.026);
      for(let i=0;i<size;i++){
       const row=floor(i/4),col=i%4,arrive=wait?1:limit(enter*1.44-i/size*.44);
       const Z=-2.12+row*.675+(1-arrive)*5.46-shift;
       const X=x+(col-1.5)*.485;
       group(X,.061,Z,.369,win>.1?0:PI);
       walker(colors[j],arrive*31+win*15+i*.31,'guard',0);pop();
       if(k>=3&&bad&&i>=size-2)m(log,red,X,.09,Z,.4,.07,.41)
      }
      banner(x-.86,2.19,-2.49-shift,1.17,colors[j],j,true);
      const tag=bad&&k<2?(k===0?[null,['x＋7','x','x＋4'],['x−7','x','x＋4'],['x＋11','x','x−4']]:[null,['x＋7','漏掉','x−4'],['x＋7','x','x＋4'],['＋7','x','−4']])[bad][j]:'';
      pin(names[j]+(tag?' '+tag:step>=2.4&&(!orig||k>=4||bad&&bad!==3)?' '+size:''),x,1.42,-1.84,j===0?hot:j===2?ice:paper)
     }
     if(orig&&k>=2&&k<4){
      const remainder=65-s.a;
      if(k===2&&bad===3)pin('68/3 不是整数',0,1.34,1.75,hot);
      else if(!bad||k===3&&bad===3){
       for(const a of sides){group(.34*a,.05,1.87,.49,PI);walker(red,u*8,'guard',0);pop()}
       pin('中军按 20 人，余 2 人',0,1.24,1.97)
      }else pin(remainder<0?'超编 '+(-remainder)+' 人':'剩 '+remainder+' 人',0,1.34,1.75,hot)
     }
     if(k===4)flare(0,1,-2.6,win,glint)
    }else if(n===95){
     const scale=.435,base=orig?12:10,top=orig?8:6;
     const gx=orig?move(2,2.84):move(.92,2.84);
     const A=lerp(top,v.A,gx),B=lerp(base,v.B,gx),wide=max(A,B);
     const unit=min(scale,7.62/wide),Z=-.61,depth=orig?4.64:4.05;
     for(const a of sides){
      bank(0,Z+a*(depth*.5+2.67),26,5.35);
      for(let j=0;j<4;j++)pine((j%2?1:-1)*(3.1+j*.37),.36,Z+a*(3.61+random(j)*1.62),1.27+random(j+2))
     }
     for(let j=0;j<24;j++){
      const p=(j+.5)/24,len=lerp(A,B,p),old=lerp(top,base,p),z=Z+(p-.5)*depth;
      m(box,j%2?wood:bronze,0,.51,z,old*unit,.19,depth/24-.005);
      for(const a of sides){
       const extra=(len-old)*unit*.5;
       if(extra>.0001)m(box,bad&&k===3&&a>0?red:(k===4&&j/24<win?clay:brass),a*(old*unit+extra)*.5,.53,z,extra,.17,depth/24-.006);
       if(j%4===0)post(a*len*unit*.501,.5,z,.59)
      }
     }
     for(const a of sides)bar(rope,a*A*unit/2,1.01,Z-depth/2,a*B*unit/2,1.01,Z+depth/2,.058);
     if(win>.02){group(0,.61,2.34-win*5.71,.59);cart(win*8,false);pop()}
     else{
      for(const a of sides)person(a*1.16,Z+1.37,4+a,-.88*a,.64,false,false,'serve')
     }
     const show=orig&&k<2;
     pin(show?'上底 8 ＋ x':'上底 '+Number(A.toFixed(1))+' 米',0,1.26,Z-depth*.48,ice);
     pin(show?'下底 12 ＋ x':'下底 '+Number(B.toFixed(1))+' 米',0,.83,Z+depth*.49,hot);
     if(k===3&&bad)pin('分别加 '+(v.A-top)+'、'+(v.B-base)+' 米',0,1.23,Z)
    }else if(n===70){
     for(let i=-5;i<=5;i++){
      const h=3.22+random(i)*3.43;
      m(rock,i%2?'#6c7356':'#665c4d',i*1.62,h*.32,-5.83,3.56,h,3.77,.13,i);
      pine(i*1.39,0,-3.51,1.32+random(i))
     }
     const unit=min(.24,6.77/v.len,4.67/v.w),L=v.len*unit,W=v.w*unit,front=-2.76+W;
     m(box,'#c4ac6d',0,.04,front-W*.5,L,.116,W);
     for(const a of sides){
      trace(a*L/2,-2.76,a*L/2,front,brass,.082,.129);
      group(a*L/2,.092,-2.76,1,-PI/2);
      fence(0,0,W,9,wait?.22:move(.56,1.65));pop();
      tent(a*min(L*.248,1.38),-1.57,.58,a===1?red:blue)
     }
     if((k===1&&bad===1)||(k===3&&bad===2))fence(-L/2,-2.69,L,14,loss);
     const ratio=orig&&k===4?min(1,v.delivery/v.len):min(1,max(0,(v.stock-2*v.w)/v.len));
     const built=move(1.7,3.63)*ratio;
     for(let a of sides){
      const wing=L*.413*built;
      if(wing>.01)fence(a<0?-L/2:L/2-wing,front,wing,max(1,floor(wing*4)));
      post(a*L*.086,.1,front,1.62);
      group(a*L*.086,.13,front,1,-a*win*1.22);
      m(box,wood,-a*L*.043,.54,0,L*.086,1.07,.132);pop()
     }
     if(k===4&&ok)on(0,.091,front+.96-win*2.23,0,.57,red,win*3.4);
     else cartAt(-2.42+move(0,3)*1.42,front+.77,-PI/2,4);
     pin('依山一侧',0,1.83,-2.77);
     if(k>=2)pin('宽 '+v.w+' 丈',-L*.45,.94,front-W/2,ice);
     if(k>=3)pin('长 '+v.len+' 丈',0,1.86,front,hot)
    }else if(n===75){
     m(box,coal,0,2.47,-3.62,13,5.04,.48);
     for(let j=0;j<10;j++)m(box,j%2?slate:iron,0,.03,j*.63-3.46,8,.09,.596);
     for(const a of sides){
      const x=1.29*a+win*1.63*a;
      m(box,'#723327',x,2.27,-1.82,2.56,4.48,.38);
      for(let j=0;j<6;j++)m(box,bronze,x, .53+j*.68,-1.58,2.49,.074,.06);
      for(const b of sides)post(x+.98*b,0,-1.55,4.43);
      const angle=a<0?move(0,.92):move(1,2.23);
      ring(x,2.35,-1.34,1.04,12,a*(angle*TAU-loss*1.85),angle>.9&&!bad);
      firePit(3.3*a,1.48,.04,1.26)
     }
     eaves(0,4.94,-1.8,8.5,2.64);
     m(box,slate,0,.45,1.06,3.2,.91,1.23);
     for(let j=0;j<6;j++){
      const lit=j/6<move(2,4.82);
      m(gem,lit?(bad?red:gold):iron,(j-2.5)*.47,1.01,1.16,.36,.325,.36)
     }
     if(k<2){
      const left=k===0&&bad?['','x−2/2','x/2−2','2(x−2)'][bad]:'先减再分';
      const right=k===1&&bad?['','扣 (x−2)/3','加 x/3','扣 1/3'][bad]:'扣原数的 1/3';
      pin(left,-1.35,1.21,-.95);pin(right,1.48,1.21,-.95)
     }
     else if(k===4)pin('输入 '+v.code,0,1.91,.71,tint);
     else pin('校验目标 '+v.target,0,1.91,.71,tint);
     if(win>.24)on(0,.12,-3.46+win*3.1,PI,.67,red,win*6)
    }
    else if(n===85){
     eaves(0,3.82,-4.11,11,3.77);
     m(box,'#552e24',0,1.71,-4.24,11,3.48,.29);
     for(let j=-3;j<=3;j++)post(j*1.48,0,-3.48,3.61);
     for(const a of sides){
      firePit(a*3.54,1.34,-1.85,1.17);
      person(a*2.65,.68,a+3,a*1.51,0,false,false,'serve');
      const X=2.45*a;
      for(let j=0;j<(a<0?v.x:v.total-v.x);j++){
       const q=move(.6,1.89);
       if(a<0)m(box,bronze,X,.18+j*.127,-1.13,1.66,.12,1.08,0,(1-q)*.17*j);
       else m(log,wood,X+(j%5-2)*.23,.21+floor(j/5)*.3,-1.17,.19,1.79,.19,PI/2)
      }
     }
     group(0,.046,.19-win*3.12,.87);
     cart(win*12,false,red,true);
     for(const a of sides)for(let j=0;j<2;j++){
      const p=move(1.58+j*.35,2.67+j*.35);
      bar(wood,a*.68,1.01,j*1.66-.84,a*(.68+(1-p)*1.32),1.02+1.54*p,j*1.66-.84,.12)
     }
     if(step>=2.2){
      const y=3.79-1.78*move(2.2,3.5);
      m(box,bad?red:teal,0,y,-.97,2.22,1.93,.22);
      for(let j=0;j<3;j++)m(box,bronze,(j-1)*.94,y,-.84,.089,1.92,.057);
      m(log,brass,0,y,-1.12,.59,.16,.59,PI/2)
     }
     pop();
     if(k<2){pin('盾板料',-2.4,1.93,-1.16);pin('支杆料',2.39,1.93,-1.16)}
     else {pin(labels[0],-2.47,1.97,-1.22,hot);pin(labels[1],2.41,1.97,-1.22,ice)}
     if(k===4)pin('能装 '+v.cars+' 辆',0,1.29,.86,tint)
    }else if(n===90){
     bank(0,-6.58,24,5.27,'#bcaa72');
     for(let j=-1;j<=1;j++)home(j*3.49,-5.79,.76,0,true);
     for(let j=0;j<17;j++)m(box,j%2?bronze:wood,0,.47,-4.38+j*.36,1.15,.14,.33);
     for(let j=0;j<6;j++)post(.54,.1,-4.39+j*1.17,1.16);
     const high=max(s.a,s.b);
     for(const a of sides){
      const x=2.23*a,Z=-.17+(a<0?win*2.28:0);
      group(x,0,Z,.615,PI+a*.09);boat(a<0?red:blue,a);pop();
      const paid=a<0?s.a:s.b;
      const count=Math.round(18*paid/high);
      for(let i=0;i<count;i++)m(log,brass,x+.24*(i%3-1),.26+floor(i/3)*.128,-2.92,.246,.125,.246);
      pin(labels[a<0?0:1]+' 钱',x,2.63,.19,a<0?hot:ice)
     }
     pin(v.year?'第 '+v.year+' 年':'购入时',0,1.36,1.16,tint)
    }else if(n===100){
     for(let j=-3;j<=3;j++){
      m(box,slate,1.46*j,.12,-.8,1.43,.23,6.82);
      pine(j*1.69,0,-5.16,2.36+random(j)*3.32)
     }
     for(const a of sides){
      firePit(3.73*a,1.54,.35,1.21);tree(a*4.51,-2.48,.89)
     }
     const segments=v.spans;
     for(let j=0;j<6;j++){
      const x=(j-2.5)*1.19,z=-2.48+x*x*.24,rise=move(.12+j*.28,.98+j*.28),h=.66+rise*(.78+segments[j]*.037);
      m(rock,iron,x,.37,z,1.41,.41,1.16);
      m(box,j%2?'#60606a':'#77716b',x,.54+h/2,z,.96,h,.54);
      m(roof,coal,x,h+.68,z,1.22,.3,.84);
      for(let l=0;l<6;l++){
       const lit=l/6<move(2+j*.21,2.84+j*.21);
       m(box,lit?tint:coal,x,.68+l*(h-.31)/6,z+.286,.33+random(l+j)*.36,.053,.028)
      }
      const marks=orig?['1/6','1/12','1/7','5年','1/2','4年']:['1/4','1/8','1/8','6年','1/4','4年'];
      pin(step>=3&&(!bad||k!==2)?String(segments[j]):marks[j],x,h+.93,z,tint)
     }
     group(-2.6+move(1.12,4.2)*5.14,.27,1.48,.82,-PI/2);
     walker('#873323',step*7,'guard');pop();
     if(k===4)flare(0,1,.17,win,gold)
    }
    if(bad&&u>.22){
     const jolt=move(k+.22,k+.76);
     for(let a of sides){
      const x=a*(3.33-.32*jolt);
      banner(x,1.61+.61*jolt,1.59,1.12,red,3,true)
     }
    }
    pop();return
   }

   if(Market.has(n)){
    const bronze='#a5612a',steel='#96afc1',wine='#94342a',ink='#36455a',sky='#37769a',silk='#f6ce8e';
    function coins(x,z,count,color=gold,y=.11){
     for(let j=0;j<count;j++){
      const a=x+floor(j/8)*.53-.25,h=y+(j%8)*.099;
      m(log,j%2?brass:color,a,h,z,.51,.093,.51);m(box,bronze,a,h+.059,z,.13,.01,.13)
     }
    }
    function armor(x,y,z,col,ph){
     group(x,y,z,1,ph);
     m(rock,wood,0,.16,0,1.25,.31,1);
     post(0,0,0,2.31);bar(wood,-.89,1.91,0,.89,1.91,0,.16);
     m(rock,col,0,1.52,0,1.31,1.34,.83,PI);
     m(rock,ink,0,.75,0,1.65,.71,1.02);
     for(let j=0;j<5;j++){
      for(let i=-2;i<=2;i++){
       const k=i*.217,h=1.99-j*.214;
       m(box,j%2?col:ink,k,h,.41-.32*k*k,.202,.197,.105,0,k*.39);
       m(ball,gold,k,h+.042,.47-.32*k*k,.047,.047,.047)
      }
     }
     for(const a of sides){
      m(rock,col,.7*a,1.87,0,.62,.59,.84,0,0,a*.22);
      m(log,brass,.7*a,1.64,0,.65,.052,.81,0,0,a*.22)
     }
     m(box,bronze,0,1.02,.46,1.23,.14,.103);m(gem,gold,0,1.02,.55,.23,.23,.15);
     m(ball,iron,0,2.49,0,.92,.85,.94);m(log,col,0,2.42,0,1.02,.135,1.01);
     m(tip,brass,0,2.95,0,.27,.47,.27);
     m(gem,wine,0,3.15,-.2,.26,.32,.79,.3);pop()
    }
    if(n===34){
     for(const a of sides){turret(a*3.51,0,-4.49,.56,2,true);banner(a*2.27,2.97,-3.5,1.68,a<0?red:blue,1,true)}
     for(let j=0;j<v.total;j++){
      const heavy=j<v.h,k=heavy?j:j-v.h,side=heavy?-1:1;
      const arrived=heavy?k<v.sent:k<v.rest,lead=heavy?fade(0,.44):fade(.44,1);
      const u=wait?1:limit((lead*(heavy?v.h:v.l)-k)*2.4);
      const cols=heavy&&v.h>12||!heavy&&v.l>12?4:3;
      const x=side*1.83+(k%cols-(cols-1)/2)*(cols===3?1.02:.81),z=1.73-floor(k/cols)*1.03-(1-u)*3.55;
      if(!wait&&!arrived&&u===0)continue;
      group(x,0,z,.78,.17*side,-.25*(1-u));
      walker(heavy?red:blue,lead*18+j,'guard',1);
      if(heavy){
       m(box,wine,0,.72,.46,1.04,1.34,.21);
       for(const a of sides)m(box,brass,.48*a,.72,.59,.07,1.38,.067);
       m(box,gold,0,.79,.58,.48,.46,.06,0,0,PI/4)
      }else{
       m(log,sky,0,.82,.48,1.08,.17,1.08,PI/2);m(log,steel,0,.82,.59,.82,.06,.82,PI/2);m(gem,brass,0,.82,.66,.32,.32,.23)
      }
      pop()
     }
     pin(wait?'重盾':labels[0],-1.78,1.95,-1.97,hot);pin(wait?'轻盾':labels[1],1.78,1.95,-1.97,ice)
    }else if(n===60){
     for(let k=-2;k<=2;k++)home(k*3.37,-5.76,.84,0,true);
     for(const a of sides){
      const x=a*2.12,col=a<0?wine:sky;
      m(box,wood,x,.52,.03,3.02,.92,1.12);m(box,clay,x,1.04,0,3.12,.13,1.3);
      for(const b of sides)post(x+b*1.4,0,-.86,3.46);
      bar(wood,x-1.63,3.27,-.86,x+1.63,3.27,-.86,.12);
      const len=wait?1.86:.96+1.23*pace(.08,.6);
      for(let j=0;j<12;j++){
       const z=-.8+.36*sin(j*.24)+.082*sin(t*3-j*.32),y=3.2-j*len/12;
       m(box,j===0||j===11?col:paper,x,y,z,2.49,.03+len/12,.062);
       m(box,col,x,y,z+.045,.11,.03+len/12,.04)
      }
      for(let j=0;j<6;j++)m(box,j%2?col:silk,x+(j-2.5)*.51,3.54,-.49,.514,.12,1.55,.24);
      person(x+.79*a,.93,a+4,-a*1.44,0,false,false,'serve');
      coins(x,.31,Math.round((a<0?s.a:s.b)*.125*pace(.21,.87)),gold,1.17);
      pin(a<0?(wait?'甲 · 满减':labels[0]):(wait?'乙 · 折扣':labels[1]),x,2.23,.23,a<0?hot:ice)
     }
     if(!wait)pin(v.cut?'减 '+v.cut+' 钱':'未满减',-2.28,1.09,1.31,v.cut?glint:snow);
     person(-.52+1.08*pace(.3,.86),1.3,5,.44,0,q>.3&&q<.86,false)
    }else if(n===23){
     eaves(0,3.91,-3.67,10,2.75);m(box,'#582b22',0,1.62,-4,9,3.24,.37);
     for(let j=-3;j<=3;j++)post(1.43*j,0,-3.28,3.74);
     for(const a of sides){
      const x=1.89*a,r=pace(a<0?0:.35,a<0?.38:.69);
      m(log,slate,x,.19,-.28,2.8,.38,2.8);
      armor(x,.38,-.28,a<0?wine:sky,a*(1-r)*.85+.11*sin(t));
      firePit(a*3.46,1.08,-.6,.93);
      coins(x,1.39,Math.round((a<0?s.a:s.b)/10*r));
      pin(r>.96?labels[a<0?0:1]:a<0?'赚 '+(orig?25:20)+'%':'亏 '+(orig?25:20)+'%',x,1.05,.84,a<0?hot:ice)
     }
     if(q>.69)pin('实收 '+2*v.price+' 两',0,2.32,-1.94)
    }else if(n===30){
     for(const a of sides){
      const x=a*2.36,size=a<0?v.last:pick;
      home(x,-5.22,.74,a*.1);tree(x+a*1.28,-3.23,.69);
      m(box,'#836138',x,.04,-.56,2.93,.12,5.12);
      fence(x-1.47,2.11,2.94,5);
      for(let j=0;j<size;j++){
       const X=x+(j%4-1.5)*.72,Z=1.68-floor(j/4)*4.95/Math.ceil(size/4),depth=4.79/Math.ceil(size/4);
       m(box,a<0?'#a8a151':'#dcb53c',X,.135,Z-depth*.39,.68,.092,depth*.94);
       for(let k=0;k<8;k++){
        const xx=X+(k%4-1.5)*.152,zz=Z-depth*.67*floor(k/4),h=.16+(a<0?.34:.51)*(wait?.94:pace(0,.55))+.05*sin(k+t*2+j);
        bar(leaf,xx,.13,zz,xx+.046*sin(t*2+j),h,zz,.044);
        m(gem,a<0?'#f0c864':'#ffdb39',xx,h,zz,.181,.183,.162)
       }
      }
      pin(wait?(a<0?'去年':'今年'):(a<0?'去年 '+v.old:'今年 '+v.now)+'%',x,1.57,-1.58,a<0?hot:ice)
     }
     for(let j=0;j<2;j++){
      const z=.63-j*1.4,amount=s.b>s.a?(j===0?1:s.a/s.b):(j===0?s.b/s.a:1);
      m(log,wood,0,.33,z,1.18,.66,1.18);
      const h=.04+amount*pace(.52,1)*.84;m(log,brass,0,.66+h/2,z,1.1,h,1.1)
     }
     if(q>.65)pin((s.b<s.a?'减产 ':'增产 ')+Math.abs(s.b-s.a)+' 千克',0,1.74,.36)
    }else if(n===57){
     bank(4.7,0,9.38,25,'#a89b64');
     for(let j=-3;j<4;j++){pine(3.79,.32,j*1.91,1.68+random(j));post(.14,.32,j*1.13,1.03)}
     m(box,sand,1.97,.36,-1,2.43,.13,14.6);
     const move=pace(.15,.92);
     group(-1.97,0,1.09-3.31*move,.65);boat(blue,3);pop();
     group(1.86,.42,.52-move*3.17,.76);cart(q*8,false,red,true);
     for(let j=0;j<Math.ceil(v.land/v.total*16);j++)pack((j%3-1)*.49,1.19+floor(j/12)*.5,(floor(j/3)%4-1.5)*.53,.46,brass);pop();
     for(let j=0;j<Math.ceil(v.water/v.total*16);j++)pack(-1.96+(j%3-1)*.41,.78+floor(j/9)*.4,1.09-move*3.31+(floor(j/3)%3-1)*.43,.36,brass);
     pin(q<.48?'水路 '+v.water:labels[0],-1.93,2.04,.93,ice);pin(q<.48?'陆路 '+v.land:labels[1],1.86,2.04,.93,hot)
    }else if(n===33){
     group(0,0,-5.57,.71);gate(0,.6);pop();
     const size=orig?12:5;
     for(const a of sides){
      const count=(a<0?v.arch:v.sword)/size;
      for(let j=0;j<count;j++){
       const extra=j>=v.sword/size,u=pace(.08,.53);
       const x=a*(.48+(j%4)*.71+(.82*(1-u)))+(extra?.68*pace(.53,1):0),z=-2.76+floor(j/4)*.98;
       group(x,.03,z,.55,PI+a*(1-u)*.56);walker(a<0?red:blue,u*12+j,a<0?'bow':'guard');pop();
       if(extra&&q>.52)m(log,gold,x,.038,z,.68,.028,.68)
      }
     }
     pin(labels[0],-1.78,1.58,-2.65,hot);pin(labels[1],1.78,1.58,-2.65,ice);
     pin('每队 '+size+' 人',.28,.78,1.67)
    }
    else if(n===24){
     for(const a of sides){
      m(rock,slate,a*3.12,.74,-1.38,1.97,1.49,1.92);
      firePit(a*3.12,1.77,-1.38,1.26);
      for(let j=0;j<6;j++){
       const x=a*(.65+j*.6);
       bar(wood,x,0,-3.2,x+a*.46,3.31,-3.2,.081);m(tip,steel,x+a*.46,3.51,-3.2,.21,.48,.19)
      }
     }
     m(box,wood,0,.46,-.33,4.47,.91,1.5);
     m(box,wine,0,.95,-.33,4.71,.14,1.66);
     for(const a of sides)post(1.14*a,1.01,-.3,.73);
     group(0,1.63+pace(0,.42)*.9,-.21,1,0,0,.14*sin(q*PI));
     m(box,bronze,-1.51,0,0,1.01,.2,.22);m(box,gold,-1.03,.01,0,.14,.76,.31);
     for(let i=0;i<7;i++)m(box,ink,-1.96+.132*i,0,0,.078,.223,.23);
     m(box,steel,.47,.1,0,2.93,.42,.18);
     m(box,paper,.47,-.079,.07,2.93,.083,.084);
     m(tip,steel,2.12,.13,0,.49,.58,.16,0,0,-PI/2);pop();
     for(let j=0;j<3;j++){
      const val=[v.paid,v.tag,v.cost][j],show=j===0||q>=(j===1?.4:.7);
      if(show){
       coins((j-1)*2,1.21,Math.round(val/12));
       pin(['成交 ','标价 ','成本 '][j]+val,(j-1)*2,1.63,1.34,j===2?ice:hot)
      }
     }
    }else if(n===55){
     for(const a of sides){
      const x=1.96*a,num=a<0?v.m:v.k;
      tent(x,-4.6,.94,a<0?red:blue);
      for(let j=0;j<num;j++){
       const z=1.48-j*1.06;
       person(x+a*.48,z,j+1,a*1.57,0,false,false,'serve');
       m(box,wood,x-a*.52,.34,z,1.1,.71,.88);
       for(let k=0;k<4;k++){
        const u=pace(.16+j*.055,.58+j*.067);
        const h=.085+.13*(a<0?s.a:s.b)/Math.max(s.a,s.b);
        m(box,a<0?'#a14b27':'#346f97',lerp(.23*a,x-a*.54,u),.78+k*h+.53*sin(PI*u),lerp(-3.38,z,u),.66,h*.89,.58)
       }
      }
      pin(q<.48?(a<0?v.first:v.second)+' 件':labels[a<0?0:1],x,1.93,-1.46,a<0?hot:ice)
     }
    }else if(n===59){
     for(const a of sides){
      bank(a*6.05,-1,6.3,18,'#9d9c63');
      group(a*4.28,.34,-2.68,.56);home(0,0,1,-a*.73,true);pop();
      post(a*3.14,.37,-.85,1.9);banner(a*3.14,2.29,-.85,.97,a<0?red:blue,1,true)
     }
     const u=(1-cos(q*TAU*1.5))/2,X=-2.51+u*5.02;
     bar(rope,-3.13,1.36,-.85,3.13,1.36,-.85,.068);
     group(X,.15+.055*sin(t*2.6),-.78,.93);
     for(let j=0;j<10;j++)m(log,clay,0,.08,j*.193-.87,.218,2.18,.218,0,0,PI/2);
     for(const a of sides){post(a*.83,.12,0,1.31);group(a*.37,.18,.29,.64,PI/2);walker(blue,0,'foot');pop()}
     pop();
     for(let j=0;j<2;j++){
      const z=1.06+j*.64,cap=j?v.k:v.m;
      m(box,wood,0,.21,z,6.9,.24,.55);
      for(let k=0;k<v.total;k++)m(box,k>=v.times?slate:k<cap?jade:gold,-3.22+k*6.44/(v.total-1),.39,z,5.4/v.total,.18,.36)
     }
     pin(labels[0],-1.96,1.48,-2.16,hot);pin(labels[1],1.96,1.48,-2.16,ice);
     pin('金色为超额次数',0,1.14,.54)
    }else if(n===25){
     for(let j=-3;j<=3;j++)pine(j*1.47,0,-4.64,2.35+random(j)*1.54);
     for(const a of sides){
      const x=1.98*a;
      const bundles=Math.ceil((a<0?v.before:v.after)/20);
      for(let j=0;j<bundles;j++){
       const u=a<0?1:pace(.06+j*.04,.36+j*.05);
       const z=-1.94+floor(j/4)*1.16;
       group(x+(j%4-1.5)*.72,(1-u)*1.8,z,.61,0,0,0);
       for(let k=0;k<10;k++){
        const b=k*.1,B=b+.1;
        bar(wood,.54*sin(PI*b),.21+3*b,0,.54*sin(PI*B),.21+3*B,0,.096)
       }
       bar(silk,0,.21,0,0,3.21,0,.028);pop()
      }
      post(x-1.56,0,-1.58,1.85);post(x+1.55,0,-1.58,1.85);bar(wood,x-1.56,.92,-1.58,x+1.55,.92,-1.58,.16);
      pin(a<0?'每条 5 钱':'每条 4 钱',x,2.42,-1.84,a<0?hot:ice);
      if(q>.38)pin(labels[a<0?0:1],x,.86,1.02,a<0?hot:ice)
     }
     for(let j=0;j<3;j++)person((j-1)*1.22,1.38,j+4,0,0,false,true,'cart')
    }else if(n===56){
     bank(0,-6.2,18,4.61);group(0,.35,-5.7,.78);home(0,0,1.51,0,true);pop();
     for(let k=0;k<2;k++){
      const x=k?1.75:-1.89,z=k?-1.07:.05;
      group(x,0,z+(k?pace(.48,1):pace(0,.48))*.84,k?.87:.58,k?-.41:.27);boat(k?blue:red,k);pop();
      pin(k?labels[1]:labels[0],x,1.09,1.89,k?ice:hot);
      pin((k?'大舟 ':'小舟 ')+(k?v.big:pick)+' 两',x,2.17,-1.16,k?ice:hot)
     }
    }else if(n===62){
     for(let a of sides){tent(a*3.28,-2.55,.85,wine);pine(4.03*a,0,-.86,3.74)}
     for(let j=-4;j<=4;j++)pine(j*1.03,0,-5.74,3+random(j)*1.83);
     for(let j=0;j<12;j++)m(rock,slate,1.31*sin(j*PI/6),.21,1.31*cos(j*PI/6),.78,.53,.74);
     for(const a of sides){
      firePit(a*.63,.45,0,.96);bar(wood,1.99*a,0,0,.73*a,3.51,0,.14);
      bar(iron,.86*a,3.21,0,1.18*a,1.4,0,.056)
     }
     bar(wood,-1.37,3.19,0,1.37,3.19,0,.134);
     m(rock,iron,0,1.17,0,2.46,1.04,2.46,PI);
     m(log,'#84afc4',0,1.68,0,2.48,.045,2.48);
     for(let j=0;j<17;j++){
      const u=fract(j*.38+t*.62),a=j*1.89,w=.09+.22*u;
      m(gem,'#d8e6ea',sin(a)*.69+u*.18,1.71+u*v.temp*.035,cos(a)*.7,w,w,w)
     }
     const x=2.65,scale=.059;
     post(x,0,1.12,3.48);
     m(box,red,x,v.temp*scale/2,1.29,.22,v.temp*scale,.2);
     for(let j=0;j<=10;j++)m(box,j*5===v.goal?gold:paper,x+.19,j*5*scale+.08,1.31,.18,.034,.04);
     pin(labels[0],0,2.31,.54,hot);pin(labels[1],x,v.goal*scale+.26,1.32,ice)
    }
    pop();return
   }

   if(n===50){
    // 两队共享一条路，相遇后在地面标出仍待走完的两段。
    for(const a of sides){
     for(let j=0;j<10;j++){
      const x=a*(2.4+random(j+11)*1.47),z=j*1.36-8;
      const h=(j<6?2.8:1.2)*(.55+random(j+a)*.91);
      m(rock,j%2?'#705543':'#ad7754',x,h*.35,z,2.2,h,2.53,.05,j);
      if(j%2)pine(x,h*.78,z,1.31+random(j))
     }
     tent(1.63*a,-.55-3.72*a,.51,a>0?red:blue)
    }
    m(box,'#d7ac72',0,.014,-.62,3.72,.078,7.56);
    const z=u=>3.06-7.47*u,mz=z(v.meet);
    trace(-.65,z(0),-.65,z(v.fast),red,.15);trace(.67,z(1),.67,z(1-v.slow),blue,.15);
    for(let j=0;j<9;j++)trace(-1.64,j*.9-4.29,-1.37,j*.9-4.29,paper,.082);
    if(q>=.36){
     trace(-1.84,mz,1.84,mz,gold,.12);
     banner(-1.58,1.83,mz,1.03,red,3,true);
     pin('相遇点',-1.95,1.75,mz)
    }
    on(-.64,.08,z(v.fast),0,.62,red,v.fast*5);
    for(let j=0;j<3;j++){
     group(.67+(j-1)*.44,.08,z(1-v.slow)-abs(j-1)*.45,.57,PI);
     walker(blue,v.slow*30+j,'guard');pop()
    }
    pin('快骑',-.51,2.03,z(v.fast),hot);
    pin('慢队',.69,1.44,z(1-v.slow),ice)
   }else if(n===13){
    const count=v.total/2;
    for(const a of sides){
     turret(a*4.37,0,-1.57,.61,1,true);
     for(let i=0;i<6;i++)pine(a*(1+i),0,-4-random(i)*2,2.5+random(i)*2)
    }
    for(let j=0;j<v.total;j++){
     const cell=j%count,h=floor(j/count),size=6.66/count,x=(cell-(count-1)/2)*size;
     const u=limit(v.done-j);
     if(u>0)m(box,j<v.first?'#b68455':'#548896',x,h*.96+.49+1.02*(1-u),-1.3,size*.966,.92,1.22);
     if(h&&u===1)m(box,snow,x,1.931,-1.3,size,.061,1.26);
     if(h&&!(j%3)&&u===1)m(box,slate,x,2.19,-1.31,size*1.6,.44,1.24)
    }
    for(let j=0;j<pick+2;j++){
     const added=j>=pick,step=added?fade(.09,.33333):1;
     const x=(j-(pick+1)/2)*1.01;
     group(x,0,.17+(1-step)*4.5,.87,0);
     walker(added?blue:red,q*43+j,'work');pop()
    }
    for(let j=0;j<79;j++){
     const a=fract(random(j)+t*.27),x=8*random(j+50)-4;
     m(gem,snow,x+.4*sin(a*5+j),5.7*(1-a),8*random(j+10)-5,.05,.05,.05)
    }
    pin(labels[0]+' 工时',0,2.64,-1.09);
    if(v.now>=v.h-.00001)pin('援军 ＋2',1.96,1.59,.28,ice)
   }else if(n===58){
    bank(0,-6.7,22,6);group(0,.33,0);home(-2.75,-5.76,1.01,0,true);home(2.63,-5.65,.89);pop();
    for(const a of sides){
     const x=2.02*a,move=pace(.74,1);
     group(x,0,-.64+move*.96,.72,PI);
     boat(a<0?red:blue,a);
     for(let j=0;j<Math.ceil(v.units/5);j++)pack(j%3*.67-.67,1.02+floor(j/6)*.51,1.15+floor(j/3)%2*.61,.56,clay);
     pop();
     pin(labels[a<0?0:1],x,2.43,.42+move, a<0?hot:ice)
    }
    for(let j=0;j<20;j++)m(box,j%2?wood:clay,0,.52,-3.91+j*.301,1.46,.19,.29);
    for(const a of sides)for(let j=0;j<4;j++)m(log,wood,.65*a,.57,j*1.8-3.76,.15,1.59,.15);
    person(0,-2.31+1.76*sin(q*PI),2,PI,.63,true,true);
    if(v.units>=v.limit)pin('超额 '+(v.units-v.limit)+' 箱',0,1.26,-2.8)
   }else if(n===5){
    const cyclePoint=(u,r)=>[r*sin(u*TAU),r*cos(u*TAU)];
    for(let j=0;j<64;j++){
     const a=j*TAU/64;
     for(const [r,h,b,c] of [[3.11,.07,1.48,'#c69e6c'],[4.04,.48,.4,slate],[2.27,.17,.14,rope]]){
      m(box,c,r*sin(a),h*.5,r*cos(a),r*.102,h,b,0,a);
      if(r>4&&j%2===0)m(box,wall,r*sin(a),.64,r*cos(a),.35,.33,.4,0,a)
     }
     if(j%8===0)firePit(4.1*sin(a),.83,4.1*cos(a),.6)
    }
    turret(0,0,0,.4,1,true);
    for(const a of sides){
     const u=a<0?v.red:-v.blue,r=a<0?2.81:3.48,[x,z]=cyclePoint(u,r);
     on(x,.08,z,TAU*u+PI/2*a,.49,a<0?red:blue,abs(u)*12);
     if(!wait)pin(a<0?'赤骑':'青骑',x,1.57,z,a<0?hot:ice)
    }
    for(let j=1;j<=v.met;j++){
     const u=j*(orig?190/400:100/240),[x,z]=cyclePoint(u,3.16),[X,Z]=cyclePoint(u,2.36);
     trace(X,Z,x*1.19,z*1.19,gold,.16,.16);
     pin('第 '+j+' 次',X,1.17,Z)
    }
   }else if(n===21){
    m(box,'#604534',0,1.28,-3.57,9.6,2.62,.38);
    m(box,wood,0,2.71,-3.16,9.81,.36,.88);
    eaves(0,3.26,-3.18,9.68,3.41);
    for(let j=-3;j<=3;j++){
     const x=j*1.37;
     m(log,wood,x,1.54,-3.28,.19,3.1,.19);
     if(j%2===0)firePit(x,.91,-2.32,.73)
    }
    function spoke(x,y,z,r,phase){
     group(x,y,z,r,0,0,phase);
     m(log,dark,0,0,0,2,.24,2,PI/2);m(log,clay,0,0,.085,1.79,.21,1.79,PI/2);
     for(let j=0;j<5;j++)m(box,wood,0,0,.23,.113,1.83,.079,0,0,j*PI/5);
     m(log,brass,0,0,.27,.46,.24,.46,PI/2);pop()
    }
    for(let j=0;j<Math.min(12,v.made-v.fitted);j++)spoke(-3.38+j%4*.61,.43+floor(j/4)*.56,-1.16,.296,q*11);
    const slots=v.fitted&&v.fitted%4===0?4:v.fitted%4;
    group(0,0,.56,1.12);
    m(box,wood,0,.96,0,3.39,.24,1.49);
    for(let j=0;j<6;j++)m(box,j%2?'#cb985e':clay,j*.54-1.35,1.23,0,.51,.31,1.47);
    for(const a of sides)bar(wood,1.26,.87,a*.52,3,.72,a*.52,.114);
    for(let j=0;j<4;j++){
     const X=j%2?1.06:-1.06,Z=j<2?-.89:.89;
     if(j<slots)spoke(X,.59,Z,.58,q*12);else m(log,iron,X,.59,Z,.25,.44,.25,PI/2)
    }
    pop();
    for(const a of sides)person(a*2.94,.8,a+4,a*1.57,0,false,false,'serve');
    pin('完工 '+Math.floor(v.fitted/4)+' / '+pick+' 辆',0,2.16,.45);
    pin(labels[1],-2.15,2.38,-2,ice)
   }else if(n===11){
    for(let j=-2;j<=2;j++)tent(j*1.94,-3.41,.55,j%2?red:jade);
    for(const a of sides){
     const x=2*a,c=a<0?v.one:v.two,per=orig?5:1;
     m(box,wood,x,.11,-.21,2.84,.23,4.21);
     for(let j=0;j<Math.ceil(c/per);j++){
      const X=x+(j%5-2)*.49,Z=1.51-(floor(j/5)%8)*.49,Y=.43+floor(j/40)*.41;
      m(gem,j*per>=pick*v.a&&a<0?glint:paper,X,Y,Z,.49,.46,.54,.25,j*.12)
     }
     pin(labels[a<0?0:1],x,1.49,-.61,a<0?hot:ice)
    }
    cartAt(0,1.32-q*2,0,4);
    if(orig)pin('每堆 5 袋',0,.7,1.46);
    if(!wait&&q>.41)pin((d.fault?'试算 ':'')+'余 '+(v.left>0?'＋':'−')+v.r+'　缺 '+(v.right>0?'＋':'−')+v.s,0,2.15,-2.26,d.fault?hot:glint)
   }
   else if(n===3){
    for(let i=0;i<23;i++){
     const x=(i%2?1:-1)*(2.37+random(i)*2.15),z=4-i*.52;
     m(rock,i%3?slate:wall,x,.11-z*.22,z,2.71,1.76-z*.21,2.21,0,i);
     if(i%3)pine(x,1.02-z*.34,z,1.46+random(i))
    }
    for(let j=0;j<24;j++){
     const h=.125*(j+1);
     m(box,j%2?'#a7a096':'#bcb3a2',0,h/2,2.84-j*.28,3.71,h,.28);
     for(const a of [-1,0,1])if(j%3===0){
      m(log,wood,a*1.78,h+.29,2.84-j*.28,.086,.64,.086);
      if(j<21)bar(rope,a*1.78,h+.5,2.84-j*.28,a*1.78,h+.89,2-j*.28,.054)
     }
    }
    group(0,3,-4.86,.38);gate(0,s.ok&&s.finish?1:0);pop();
    for(const a of sides){
     const u=a<0?v.x:v.y,x=.87*a,z=2.85-u*6.44,h=.125*(1+Math.floor(u*23));
     group(x,h,z,.67);walker(a<0?red:blue,u*39,'guard');pop();
     pin(labels[a<0?0:1],x*1.89,h+1.53,z,a<0?hot:ice)
    }
   }else if(n===28){
    for(const a of sides){
     bank(0,a*6.42,22,6.8,'#9b9d5d');
     group(0,.34,0);home(2.71,a*4.9,.82,a>0?PI:0);pop()
    }
    for(let j=0;j<25;j++){
     const z=j*.27-3.24,y=.39+.83*sin(PI*j/24);
     m(box,j%2?wall:'#cabe9a',-1.87,y-.18,z,2.14,.36,.289);
     for(const a of sides){
      const x=-1.87+a;
      m(box,slate,x,y+.19,z,.11,.37,.28);
      if(j%4===0)m(log,wall,x,y+.34,z,.17,.79,.17)
     }
    }
    // 旗令累计多次时只跟拍最后一次，避免骑兵在桥上高速折返。
    const u=pace(.1,.97);
    on(-1.88,.4+.83*sin(u*PI),3.24-u*6.48,0,.6,red,u*6);
    group(1.63,.03,2.7-u*5.48,.83);
    for(let j=-4;j<=4;j++)m(log,clay,j*.24,.14,0,.266,2.83,.266,PI/2);
    banner(-.76,2.25,.87,1.15,blue,1,true);
    bar(wood,.82,1.78,.36,1.41,-.17,.43+.72*sin(q*33),.093);
    group(.36,.27,.12,.79);walker(blue,0,'work');pop();pop();
    pin(labels[0],-1.93,2.8,-.35,hot);pin(labels[1],1.87,2.8,-.35,ice);
    if(v.units===v.threshold)pin('打平',0,1.06,1.21)
   }else if(n===63){
    const L=v.len,W=pick,scale=.69;
    group(-L*scale/2,0,-(W+2)*scale/2-.9,scale);
    for(let j=0;j<W;j++)for(let i=0;i<L-2;i++){
     m(box,(j+i)%2?'#b8a66d':'#c3b478',i+.5,.071,j+.5,.968,.139,.968)
    }
    for(let j=0;j<v.added;j++){
     const X=j%(L-2),Z=W+floor(j/(L-2));
     m(box,q>.9&&j>=v.removed?'#b53e26':'#53644c',X+.5,.061,Z+.5,.957,.12,.957)
    }
    for(let j=0;j<v.removed;j++){
     const startX=L-1.5+j%2,startZ=floor(j/2)+.5;
     const a=limit((q-.045*j)/.32),b=limit((q-.42-j*.016)/.31),extra=j>=v.added;
     const X=extra?L-.5+j%2:j%(L-2)+.5,Z=extra?floor((j-v.added)/2)+.5:W+floor(j/(L-2))+.5;
     m(box,extra&&q>.8?red:gold,lerp(startX,X,b),.19+a*(1-b)*(1.12+j*.027),lerp(startZ,Z,b),.94,.23,.94,0,0,0)
    }
    const right=L-2*pace(.12,.46),front=W+2*pace(.45,.86);
    fence(0,0,right,9);fence(0,front,right,9);
    for(let i of [0,right]){group(i,0,0,1,-PI/2);fence(0,0,front,8);pop()}
    tent(1.31,1.61,.62,red);tent(3,1.61,.53,blue);
    pin('长 '+(q<.46?L:L-2)+' 丈',right/2,1.45,-.21);
    pin('宽 '+(q<.86?W:W+2)+' 丈',-.54,.91,front/2,ice);pop();
    for(let j=0;j<6;j++)tree((j-2.5)*2.1,-6.28,.61+random(j)*.4)
   }else if(n===47){
    const x=u=>-3.43+6.77*u/v.dist,cross=x(v.gate);
    for(let j=0;j<13;j++){
     const X=j*1.15-7.2;
     m(rock,j%2?'#a76038':'#a87547',X,.52,-5.45,2.05,2.04+2.41*random(j),2.72,.11,j)
    }
    m(box,'#d9a464',0,.03,-.49,13,.066,2.17);
    // 报时牌与关门在路后，骑兵始终在前景。
    for(const a of sides){
     m(log,'#8a3921',cross+a*.78,1.36,-1.07,.21,2.74,.21);
     m(box,brass,cross+a*.78,1.92,-1.07,.26,.09,.27)
    }
    m(box,wood,cross,2.35,-1.07,2.17,.29,.28);
    eaves(cross,2.82,-1.07,2.87,1.55);
    trace(cross,-1.18,cross,.52,glint,.107,.102);
    for(let j=0;j<4;j++)pine(-3.43+j*.69,0,-2.7,1.43+random(j)*1.2);
    for(const a of sides){
     const X=a<0?x(v.gate-v.pre):x(v.dist);
     m(log,wood,X,.77,-1.52,.096,1.66,.096);
     m(box,clay,X,1.49,-1.53,1.08,.52,.09);
     pin((a<0?'关前 '+v.pre:'关后 '+v.post)+' 里',X,a<0?1.93:2.52,-1.55,ice)
    }
    trace(-3.45,.43,x(v.where),.43,red,.12,.11);
    on(x(v.where),.09,-.31,-PI/2,.64,red,q*5);
    if(!wait){
     banner(x(pick),1.72,1.23,.97,red,1,true);
     pin('标旗 '+pick+' 里',x(pick),.23,1.76,hot)
    }
   }else if(n===20){
    bank(0,-6.5,23,7.1,'#bc9d6b');
    group(0,.38,0);
    for(let j=-1;j<2;j++)home(3.57*j,-5.16,.82,0,true);pop();
    for(let j=-2;j<=2;j++)m(log,wood,j*1.76,.32,-2.67,.25,1.36,.25);
    m(box,clay,0,.56,-2.67,9.61,.21,.61);
    const z=-.56+pace(.7,1)*1.28;
    group(0,.08+.034*sin(t*2),z,1,0,0,.018*cos(t*1.7));
    m(rock,wood,0,.46,0,8.69,.95,3.36,PI);
    m(box,clay,0,.89,0,6.91,.19,2.38);
    for(const a of sides)m(box,wood,0,1.1,1.15*a,7,.42,.122);
    for(let j=0;j<3;j++){
     const X=(j-1)*2.22,unit=orig?10:5;
     for(let k=0;k<Math.ceil(v.parts[j]/unit);k++){
      const size=k===Math.ceil(v.parts[j]/unit)-1?(v.parts[j]-k*unit)/unit:1;
      m(gem,[paper,gold,'#de7142'][j],X+(k%3-1)*.6,1.19+.53*floor(k/9),floor(k/3)%3*.58-.55,.68,.63*size,.78)
     }
     m(box,wood,X-1.04,1.16,0,.093,.49,2.24);
     pin(v.parts[j]+' × '+v.r[j],X,2.56,.19,[paper,glint,hot][j])
    }
    pop();
    group(-2.76,.66,-2.93,1,-.24);
    const hook=1.85+.64*sin(q*26);
    m(log,wood,0,1.68,0,.26,3.46,.26);
    bar(wood,0,3.38,0,1.38,3.51,1.92,.18);
    bar(rope,1.38,3.5,1.92,1.38,hook,1.92,.074);
    if(q<.84)pack(1.38,hook-.45,1.92,.42,clay);pop()
   }else if(n===48){
    for(let j=0;j<13;j++){
     const z=-6+j*.82;
     for(const a of sides)tree((3.91+random(j)*1.15)*a,z,.56+random(3*j)*.44)
    }
    turret(0,0,-5.37,.63,2,true);
    for(const a of sides){
     const x=a*1.31,r=a<0?v.x:v.y,Z=2.53-6.07*r;
     m(box,'#938368',x,.012,-.54,2.01,.09,6.43);
     trace(x,2.53,x,Z,a<0?red:blue,.126,.083);
     for(let j=0;j<5;j++)m(box,cloth,x,.069,2.53-j*1.515,1.95,.03,.079);
     if(a>0)on(x,.084,Z,0,.64,blue,r*5);
     else for(let k=0;k<4;k++){
      group(x+(k%2-.5)*.52,.084,Z+.54*floor(k/2),.59);walker(red,r*35+k,'guard');pop()
     }
     pin(labels[a<0?0:1],x,1.84,Z,a<0?hot:ice)
    }
    for(let j=0;j<87;j++){
     const x=8*random(j)-4,y=6*(1-fract(t*1.54+random(j+7))),z=10*random(j+1)-6;
     bar('#a6c9cd',x,y,z,x+.06,y-.31,z,.016)
    }
   }
   pop();return
  }

  if(f.drill?.algebra){
   const d=f.drill,n=d.number,p=d.p,{effect:ok}=Algebra.state(d);
   const ease=(a,b)=>{const q=limit((p-a)/(b-a));return q*q*(3-2*q)};
   const wind=ease(.11,.51),hit=ease(.52,.82),pass=ok?hit:0,err=ok?0:hit,fail=d.fault?.index;
   const oak='#975726',rim='#cb8943',teal='#24877a',glow='#ffdb80',ash='#535462';
   function crate(x,y,z,s,c=oak){
    group(x,y,z,s);m(box,c,0,.45,0,.96,.9,.96);
    for(const a of sides){
     m(box,wood,.35*a,.45,0,.08,.96,1);
     m(box,brass,.35*a,.45,.51,.11,.11,.035)
    }
    m(box,rope,0,.49,.5,1,.06,.04);pop()
   }
   function sparks(x,y,z,q,color=glow){
    if(!q||q>=1)return;
    for(let j=0;j<22;j++){
     const r=q*(.45+random(j)*1.28),w=.107*(1-q);
     m(gem,color,x+cos(j*2.4)*r,y+q*(3.5+random(37+j)*2-4*q),z+sin(j*2.4)*r,w,w*2.4,w,j,j)
    }
   }
   function wheel(x,y,z,r,count,angle,c){
    group(x,y,z,r,0,0,angle);
    m(log,iron,0,0,0,1.84,.19,1.84,PI/2);
    m(log,c,0,0,.077,1.68,.16,1.68,PI/2);
    m(log,dark,0,0,.15,1.28,.1,1.28,PI/2);
    for(let j=0;j<count;j++){
     group(0,0,0,1,0,0,j*TAU/count);
     m(box,c,0,.94,0,1.65/count,.22,.24);
     if(j%2===0)m(box,c,0,.39,.21,.094,.69,.085);
     m(ball,gold,0,.736,.18,.076,.076,.065);
     pop()
    }
    m(log,brass,0,0,.21,.39,.21,.39,PI/2);
    m(box,glow,0,.46,.29,.089,.72,.05);pop()
   }
   group(0,0,-4);
   d.captions=[];
   function mark(label,x,y,z){
    if(label)d.captions.push({...worldPoint(x,y,z),label})
   }
   if(n===43){
    group(0,0,-5.6,.79);gate(0,pass);pop();
    for(const a of sides){
     for(let k=0;k<4;k++)tent(a*4.85,k*2.6-3,.78,a<0?red:blue);
     for(let j=0;j<9;j++){
      const col=j%3,row=Math.floor(j/3);
      const x=a*(2.4+col*.66-1.81*wind+err*1.45),z=row*1.14+.9-wind*2.31-pass*1.55+err*row*.62;
      group(x,.01,z,.72,-a*(.75*(1-wind)-err*.92));
      walker(a<0?red:blue,wind*17+j+hit*9,'guard');pop()
     }
     const left=d.after?'3x':'2x',right=d.after?'32':'19',term=d.after?'2x':'x',num=d.after?'7':'4';
     const lhs=left+((ok||fail===1)?'＋':'−')+term,rhs=right+(fail===1?'＋':'−')+num;
     mark(a<0?(wind<.75?left+'＋'+num:fail===2?'−3x＋2x':lhs):(wind<.75?right+'−'+term:fail===2?'−32−7':rhs),a*(2.42-.86*wind+err),2.75,-.12);
     banner(a*(2.72-1.62*wind+1.41*err),3.14,-1.1-pass*1.6,1.77,a<0?red:blue,a,true)
    }
    group(0,0,-3.2+1.6*wind,1.03,PI);cavalry(red,wind*12,2,true);pop();
    sparks(0,1.85,-1.4,pass)
   }else if(n===12){
    const formal=d.after,total=formal?20:18;
    for(const a of sides){
     turret(a*3.01,0,-4.08,.58,2,true);person(a*2.6,.57,4+a,-a*1.27,0,false,false,'serve')
    }
    m(box,wood,0,.11,.25,4.45,.24,2.94);
    for(let j=0;j<total;j++){
     const a=j%2?1:-1,k=Math.floor(j/2),end=formal?(fail===0?8:fail===1?(a<0?3:4):fail===2?0:2):ok?3:7;
     const q=k<end?ease(.19+k*.032,.64+k*.028):0;
     const base=a*(.32+(k%3)*.66),z=(Math.floor(k/3)-1)*.63;
     crate(lerp(base,a*(2.55+(k%3)*.54),q),.24*(1-q)+1.62*q*(1-q),lerp(z,-1.78+Math.floor(k/3)*.52,q),.53,err&&k>2&&q?red:rim)
    }
    const qty=formal?[4,13,36][fail]??16:ok?12:4;
    mark(p<.19?'库存 '+total+' 箱':p<.82?'取 x＝5':fail===2?'试算超出库存':(ok?'余 ':'试算余 ')+qty+' 箱',0,1.26,0);
    if(fail===2)banner(0,2.5,-1.6,1.4,red,t,true)
   }else if(n===15){
    m(box,wall,0,.19,-6.35,20,.54,8);m(box,wall,0,.19,5.82,20,.54,6.2);
    group(0,.46,-3.61,.78);gate(0,pass);pop();
    const ang=-1.1+.51*wind+.59*pass;
    group(0,.55,-2.41,1,0,ang);
    for(let i=0;i<15;i++)m(box,i%2?oak:rim,0,0,.18+.342*i,2.94,.16,.32);
    for(const a of sides)m(box,iron,1.31*a,.12,2.57,.13,.08,5.12);pop();
    for(const a of sides){
     bar(rope,1.3*a,3.82,-2.31,1.3*a,.55-4.97*sin(ang),-2.41+4.97*cos(ang),.071);
     const right=d.after?'3':'4';
     mark(a<0?(p<.52?'左侧 ×6':fail===2?'2 和 3 调反':'系数 3、2'):(p<.52?'右侧 '+right:ok||fail===1||fail===2?right+' × 6':right+' 漏乘'),2.47*a,2.58,-1.7);
     wheel(2.65*a,1.41,-2.32,.87,12,a*(wind+pass)*PI,brass)
    }
    if(pass>.42){group(0,.67,-3.2+4.45*(pass-.42),.84,PI);cavalry(red,pass*15,2,true);pop()}
   }else if(n===37){
    for(const a of sides){home(a*4.6,-4.7,.9);person(a*3.58,.91,3+a,-a*1.67,0,false,false,'serve')}
    m(rock,ash,0,.23,0,2,.48,1.5);m(log,wood,0,1.91,0,.35,3.59,.35);
    const tilt=fail===0?0:fail===1?.28*err:-.24*err;
    group(0,3.32,0,1,0,0,tilt);
    m(box,wood,0,0,0,5.51,.22,.23);m(gem,brass,0,0,.17,.47,.47,.38);
    for(const a of sides){
     group(2.27*a,0,0,1,0,0,-tilt);
     for(const j of sides)bar(rope,0,0,0,.87*j,-1.95,0,.052);
     m(rock,brass,0,-1.98,0,1.97,.34,1.47,PI);
     const remove=fail===0||fail===1&&a===1;
     const add=!remove&&(a===1||ok||fail===1);
     const delta=remove?'−x':add?'＋x':'不变';
     mark(wind<.28?(a<0?(d.after?'2x':'3x'):(d.after?'15−x':'20−x')):delta,0,-.38,.14);
     for(let j=0;j<4;j++){
      if(j===3&&!add||d.after&&j===0)continue;
      const rise=j===3?2.65*(1-wind):remove&&j===2?2.62*wind:0;
      const cell=d.after?j-1:j;
      m(gem,j===3?gold:paper,(cell%2-.5)*.57,-1.56+.5*Math.floor(cell/2)+rise,0,.69,.58,.67)
     }
     pop()
    }
    pop()
   }else if(n===38){
    for(const a of sides){
     m(rock,dark,a*3.85,1,-2,2.4,2.38,2.5);
     firePit(a*3.85,2.24,-2,1.68);person(a*2.84,.4,3+a,-a*1.57,0,false,false,'serve')
    }
    for(let i=-3;i<4;i++)m(box,wood,i*1.47,1.87,-4.34,.19,3.74,.38);
    m(roof,tile,0,4.14,-4.45,10,1.21,3);
    m(log,wood,0,.44,0,2.3,.9,2.3);m(box,iron,0,1,0,2.46,.33,1.2);
    m(box,pass>.86?gold:'#ff6529',0,1.28,0,1.33,.21,.59);
    const op=d.after?['÷5','×(−5)','÷(−5)'][fail]??'÷(−5)':ok?'÷(−4)':'÷4';
    mark(p<.23?(d.after?'−5x':'−4x'):op,0,1.4,1.1);
    const x=-1.92+1.92*pass,y=2.64+1.03*wind-1.86*hit;
    m(box,ash,x,y,0,1.36,.85,.94);m(box,iron,x,y,0,.55,.91,1);
    bar(wood,x,y,0,2.56,1.52,-.32,.21);sparks(x,1.4,0,ease(.75,1),ok?glow:ash)
   }else if(n===41){
    for(let k=0;k<5;k++)tent((k-2)*2.7,-5.12,.91,wood);
    for(let j=0;j<4;j++){
     const a=j%2?1:-1,x=(j-1.5)*(1.92-.75*wind),z=j%2?.25:-1.29;
     const parts=d.after?['7x','−2.5x','3x','−1.5x']:['5x','−1.5x','2x','−0.5x'];
     if(p<.72)mark(!ok&&p>.3&&(!d.after||fail===0||fail===1&&j===3)?parts[j].replace('−','＋'):parts[j],x,2.25,z);
     banner(x,2.92+.21*sin(t+j)-.91*hit,z,1.48,a>0?blue:red,j,true);
     group(x,0,z,.85,PI);walker(a>0?blue:red,wind*21+j,'guard');pop()
    }
    m(log,red,0,.92,1.32,1.45,1.29,1.45,PI/2);
    m(log,paper,0,.92,2,1.37,.09,1.37,PI/2);
    for(let j=0;j<14;j++)m(ball,brass,.59*sin(j*TAU/14),.92+.59*cos(j*TAU/14),2.06,.09,.09,.09);
    if(p>=.72)mark(d.fault?.text||(d.after?'6x':ok?'5x':'9x'),0,2.42,1.24);
    if(hit>.01)banner(-.9,1.53+2.55*hit,1.12,2,ok?teal:dark,0,true)
   }
   else if(n===44){
    for(const a of sides){
     for(let j=0;j<7;j++)pine(a*(4.6+random(j)*1.3),0,j*1.55-6,2.4+random(j+2)*2);
     const x=a*1.93,miss=!ok&&(fail===2||a===(fail===1?1:-1));
     const L=d.after?['−7','＋7','＋1'][fail]??'＋7':ok?'＋6':'−6',R=d.after?['−6','＋6','−3'][fail]??'−6':'−2';
     mark(p<.45?(a<0?(d.after?'−7 × (−1)':'−3 × (−2)'):(d.after?'−2 × 3':'−2 × 1')):a<0?L:R,x,2.63,-2.7);
     m(log,wood,x,1,-2.77,.2,2,.19);
     for(let k=0;k<4;k++)m(log,[wood,paper,red,gold][k],x,1.29,-2.75+k*.061,2.04-k*.51,.141,2.04-k*.51,PI/2);
     for(const b of sides){
      bar(wood,x+.43*b,.13,1.87,x,1.02,1.46,.19);
      bar(wood,x,1.11,1.42,x+b*1.16,1.11,1.76,.138);
      bar(paper,x+b*1.16,1.11,1.76,x,1.11,1.91+.76*wind*(1-hit),.041)
     }
     m(box,wood,x,1.05,1.96,.33,.21,2.12);
     const flight=ease(.52,.79),X=x+a*(miss?1.66:0)*flight,Z=2.47-.6*wind-4.43*flight,Y=1.21+flight*.08+3.4*flight*(1-flight);
     bar(iron,X,Y,Z,X,Y+.25*flight,Z+.99,.092);m(tip,brass,X,Y,Z,.19,.41,.19,-PI/2);
     if(!miss)sparks(x,1.29,-2.33,ease(.76,.99));
     group(x+a*.93,0,1.41,.88);walker(red,t*.6,'bow');pop()
    }
   }else if(n===45){
    m(box,dark,0,2,-1.22,9.15,4.34,.82);
    m(roof,tile,0,4.61,-1.26,10.21,1,2.55);
    for(const a of sides){
     m(log,red,a*3.94,2,-.61,.33,4.32,.33);
     const r=a===1?1.84:1.38,q=wind*.43+.57*hit;
     const offset=0;
     const div=a<0?(d.after?4:3):(d.after?6:4);
     const multiplier=!ok&&(!d.after||fail===2)?6:12;
     mark(p<.23?'分母 '+div:multiplier+' ÷ '+div+'＝'+multiplier/div,a*r,2.19,.42);
     wheel(a*r,2.19,-.27,r,a===1?16:12,offset+a*TAU*(1-q*(multiplier%div?.5:1)),a===1?rim:brass);
     m(tip,hit>.91?(ok||a<0?teal:red):glow,a*r,4.23,-.19,.46,.54,.46,PI);
     firePit(a*3.84,.97,1.31,.95)
    }
    sparks(0,2.12,.18,pass)
   }else if(n===73){
    for(let k=0;k<7;k++){
     m(box,k%2?ash:dark,0,.06,k*.69-1.47,6.7,.13,.65);
     for(const a of sides)m(box,k%2?ash:iron,a*(4.64-k*.05),.37+k*.68,-1.63,4.91,.66,1.32)
    }
    m(box,dark,0,2.18,-2.49,5,4.53,.18);
    for(let j=0;j<4;j++)for(let a of sides)crate(a*(.42+j%2*.87),.15+Math.floor(j/2)*.82,-1.91,.84,gold);
    for(const a of sides){
     const q=a<0?wind-err*.7:pass;
     group(a*(1.04+2.02*q),0,-.67);
     m(box,'#703b35',0,2.06,0,2.07,4.12,.41);
     for(let j=0;j<5;j++){
      m(box,wood,j*.39-.76,2.1,.22,.035,4,.07);
      for(const b of sides)m(ball,brass,b*.72,j*.79+.52,.28,.135,.13,.11)
     }
     if(p<.85)mark(a<0?'内层':'外层',0,3.36,.32);
     wheel(0,2.18,.27,.68,8,q*PI*a,brass);pop();
     firePit(a*2.92,1.57,.82,1.36);
     m(log,ash,a*3.61,2.13,-.24,.73,4.25,.76)
    }
    m(box,ash,0,4.46,-.25,8.86,.42,1.05);sparks(0,1.63,-.92,pass)
   }else if(n===74){
    for(let j=0;j<4;j++)m(box,wall,(j-1.5)*2.46,1.46,-1.13,.54,3.11,1.46);
    m(box,wood,0,3.18,-1.13,8.55,.41,1.56);
    for(let j=-1;j<=1;j++){
     const x=j*2.46,blocked=!ok&&(fail===2?j!==1:fail===1?j===0:j===1);
     const v=blocked?0:ease(.17+(j+1)*.218,.43+(j+1)*.218);
     for(let k=0;k<6;k++)m(box,k%2?wood:oak,x,.24+.46*k+v*1.52,-1.06,1.91,.437,.26);
     mark(p<.52?['÷3','÷4',d.after?'−1':'−2'][j+1]:j<1?(fail===2?['×3','×4']:['×4','×3'])[j+1]:(blocked?'漏乘':'×12'),x,2.67,-.3);
     wheel(x,3.41,-.27,.48,10,v*6,brass);
     if(v>0)for(let i=0;i<32;i++){
      const a=fract(i*.376+t*.62),z=-.89+4.61*a;
      m(gem,i%4?'#6abcbe':paper,x+.81*sin(i*3.57),.13+v*1.22*(1-a)**5,z,.16,.12*v,.59)
     }
    }
    for(const a of sides){m(box,wall,a*6,1,-1,4.19,2.14,3);turret(a*5.4,2,-1,.54,1,false)}
   }else if(n===8){
    for(let j=-2;j<=2;j++){
     const x=j*1.78,z=1.34-abs(j)*1.82,h=.58+abs(j)*.71;
     const light=(j===0||!ok)&&p>.52+.096*abs(j);
     m(rock,'#616f80',x,h*.41,z,2.67,h,2.41);
     m(rock,'#e1edf1',x,h*.92,z,1.85,.26,1.69);
     m(rock,ash,x,h+.46,z,1.31,1.04,1.29);
     m(box,iron,x,h+1,z,1.41,.22,1.36);
     for(const a of sides)m(box,wall,x+a*.59,h+1.24,z,.19,.4,1.18);
     if(light)mark('x＝'+((d.after?-3:-4)+j),x,h+2.32,z);
     if(light)firePit(x,h+1.42,z,1.01);
     pine(x+.78,0,z+1.18,1.44)
    }
    for(let i=0;i<15;i++)pine(i*.94-6,0,-4-random(i)*4,2+random(i+12)*3);
    if(p>.05&&p<.52)m(gem,gold,-3.6+3.6*wind,3.9-wind+1.58*sin(PI*wind),-2.4+3.76*wind,.27,.31,.27)
   }else if(n===39){
    for(const a of sides){
     home(a*2.91,-3.76,1.11,-a*.31,true);
     m(box,wood,a*2.14,.22,-.31,2.77,.43,2.84);
     if(p>.22)mark(d.after?(p<.52?'a＝0':'a ≠ 0'):ok?'a＝−2':'a＝0',a*2.14,1.75,-.31);
     for(let k=0;k<(d.after?6:4);k++){
      const q=d.after?1-wind+pass:1-err;
      if(q>.01)crate(a*(1.49+k%3*.71),.46,-.81+.86*Math.floor(k/3),q*.69,paper)
     }
     person(a*(3.21-wind*1.22),1.64,3+a,-a*1.52,0,wind>0&&wind<1,true,'cart')
    }
    wheel(0,1.31,1.09,.92,8,wind*PI,hit>.87?ok?teal:red:brass);
    sparks(0,1.6,1.52,pass)
   }
   pop();return
  }

  if(f.drill?.route){
   const d=f.drill,s=Routes.sample(d),{n,a,b,elapsed:e,v}=s,p=d.p;
   const teal='#18837c',ocher='#efb146',clay='#aa5532',cream='#ffdf94',chalk='#e7dfc2';
   const roll=p*d.duration,frozen=d.paused||p===1||d.hold>0||d.choice<0;
   const X=value=>-3.37+(value-s.base)*6.74/s.limit;
   group(0,0,-4);
   function strip(x,end,z,color,w=.106,h=.084){
    if(abs(end-x)>.001)m(box,color,(x+end)/2,h,z,abs(x-end),.039,w)
   }
   function post(x,z,h,c){
    m(log,wood,x,h/2,z,.092,h,.092);
    m(ball,c,x,h,z,.255,.288,.255);
    m(tip,iron,x,h+.18,z,.38,.164,.38)
   }
   function rider(x,z,dir,team,j,size=.63){
    group(x,.075,z,size,-dir*PI/2);
    cavalry(team,roll*1.03+j,j,true,1);pop();
    if(!frozen)for(let k=0;k<5;k++){
     const u=fract(roll*1.23+j+k*.2);
     m(gem,'#d7b583',x-dir*(.54+u*.73),.12+.24*u,z+.14*cos(k),.28*(1-u),.157,.133)
    }
   }
   function dock(x,z,width){
    for(let i=0;i<12;i++)m(box,i%2?wood:'#935839',x,.36,z+(i-5.5)*.24,width,.156,.228);
    for(let k of sides)for(let j of sides)m(log,wood,x+k*(width/2-.05),.35,z+j*1.28,.154,1.14,.154)
   }
   function vessel(x,z,dir,team,j,scale=.319){
    group(x,.064,z,scale,-dir*PI/2);boat(team,j);pop();
    if(!frozen)for(const k of sides)for(let i=0;i<6;i++){
     const u=fract(p*3+i/6);
     m(gem,'#c5e2d4',x-dir*(.72+u*.96),.054,z+k*(.24+u*.56),.42*(1-u),.046,.094)
    }
   }
   function hill(x,z,h,color){m(rock,color,x,h*.24,z,4,h*1.52,3.68,.07,x,.13)}
   if([16,17,18].includes(n)){
    const bank=n===18?'#697661':n===17?'#3e605a':'#939448';
    for(const k of sides){
     m(box,bank,0,-.15,k*8.22,45,.8,9.38);
     for(let j=0;j<46;j++)m(rock,j%2?wall:slate,j*.58-12,.086,3.63*k+.36*random(j),.74,.31+.27*random(j+3),.92,.03,j)
    }
    for(let j=0;j<68;j++){
     const z=random(j+2)*6.9-3.44;
     m(gem,'#a2cfc3',cycle(j*1.31+(n===16||n===17?t:-t)*1.07,16)-8,.032,z,.19+.44*random(j),.037,.036)
    }
    if(n===16){
     // 回程沿原航道反向行驶，船速试值改变折返点。
     for(let j=-1;j<=1;j++)home(j*3.79,-6.47,1.02,.08*j,true);
     for(let k of sides){tree(5.68*k,-4.37,1.26);dock(k*4.9,-2.51,1.18)}
     const x=val=>-3.06+val*6.12/72,turn=x((v+3)*2);
     for(let h of [-1,1]){post(x(0),h*1.34,1.27,'#ff9819');post(turn,h*1.34,1.27,teal)}
     strip(x(0),x(b),-1.69,cream,.111,.102);strip(x(a),x(b),1.69,teal,.117,.095);
     const facing=e<120?1:-1;
     vessel(x(a),0,facing,red,2,.41);
     for(let i=-3;i<4;i++)for(let k of sides)bar(chalk,i-.24,.09,2.35+.16*k,i+.08,.09,2.35,.042);
     group(-2.34,1.39,-3.37,1,0,0,t*.66);
     for(let i=0;i<12;i++){
      const a=i*PI/6;bar(wood,0,0,0,1.18*cos(a),1.18*sin(a),0,.068);
      bar(rope,1.13*cos(a),1.13*sin(a),0,1.13*cos(a+PI/6),1.13*sin(a+PI/6),0,.11);
      m(box,wood,1.2*cos(a),1.2*sin(a),0,.294,.289,.492,0,0,a)
     }pop();m(log,wood,-2.34,1.39,-3.72,.224,1.53,.224,PI/2)
    }else if(n===18){
     for(let k of sides){
      dock(k*3.76,-2.6,1.23);turret(k*3.27,.27,-5.31,.84,1,true);
      banner(k*2.15,3.68,-3.97,1.79,k<0?red:blue,k,true);
      for(let j=0;j<9;j++)m(tip,wood,k*(.32+j*.51),.97,-3.67,.29,1.94,.29)
     }
     strip(-3.37,X(a),-2.01,ocher);strip(3.37,X(b),2.05,teal);
     vessel(X(a),-1.01,1,red,1,.364);vessel(X(b),1.01,-1,blue,3,.364);
     for(let i=-5;i<=5;i++)m(ball,cream,i*.674,.13,0,.115,.116,.115);
     if(d.after&&p>.91)for(let i=0;i<15;i++){
      let k=(p-.91)/.09;m(gem,cream,X(a)+k*sin(4*i),.54+4*k*(1-k)+k*random(i),k*cos(4*i),.086,.14,.094)
     }
    }else{
     for(let k of sides)for(let i=0;i<4;i++){
      hill(k*(4.56+random(i)*1.64),-3.89-2*i,4.18+random(i)*3.16,slate);
      pine(k*(3.92+random(i)),.15,-4-i*1.68,3.12+random(i+1))
     }
     for(let i=-2;i<=2;i++)m(box,wall,1.29*i,1.56,-5.17,.61,3.22,.89);
     m(box,wood,0,3.23,-5.13,7.34,.27,1.12);home(0,-8.03,1.64,0,true);
     for(let k of sides)post(0,k*2.72,1.75,'#ff952c');
     const A=3.25*a/56,B=-3.25*b/56;
     strip(0,A,-2.03,cream);strip(0,B,2.03,teal);
     vessel(A,-.89,1,red,0,.329);vessel(B,.89,-1,blue,1,.329);
     for(let i=-5;i<=5;i++)m(box,i===0?red:chalk,i*.65,.085,0,.074,.094,.24)
    }
   }else if([1,2,46].includes(n)){
    const snow=n===46;
    for(let k of sides){
     m(box,snow?'#cdc4a9':n===2?'#bb824b':'#bd985d',0,.022,k*1.21,20,.084,1.62);
     for(let j=0;j<24;j++)m(gem,slate,j*.55-6,.057,k*2.14,.12+random(j)*.23,.12,.15)
    }
    if(n===1){
     for(let k of sides){
      turret(k*3.61,0,-4.65,.73,2,true);
      banner(k*2.38,2.86,-3.14,1.57,k<0?red:blue,k,true);
      for(let j=0;j<5;j++)tree(k*(2.12+j),-8.65+random(j),1.42)
     }
     m(box,'#488686',0,-.08,-8.74,22,.29,7.06);
     const q=y=>(y/v-.5)*6.58;
     for(let j=0;j<2;j++){
      const x=q(j?b:a),k=j?1:-1;
      strip(k*3.29,x,k*2.09,j?teal:cream,.16);
      rider(x,k*1.22,-k,j?blue:red,j,.73)
     }
     strip(q(a),q(b),0,cream,.105);
     for(let x of [q(a),q(b)])m(log,clay,x,.09,0,.117,.22,.117);
     for(let j=0;j<21;j++)m(gem,'#a6bbc2',cycle(j*3.7+t*.46,16)-8,.11,-6-random(j)*4,.75,.054,.17)
    }else if(snow){
     for(let j=-4;j<=4;j++){
      const h=3+random(j+6)*4;
      hill(j*2.57,-7.2,h,'#657783');m(tip,'#e5eff1',j*2.57,h*.82,-7.2,3.64,h*.65,3.72);
      pine(j*1.89,0,-3.84-random(2+j),2.4+random(j+22)*1.87)
     }
     for(let j=0;j<9;j++)post(X(j),0,j%2?.51:.33,j===3?red:cream);
     strip(X(1),X(a),-2.16,clay);strip(X(3),X(b),2.16,teal);
     for(let j=0;j<2;j++){
      group(X(j?b:a),.078,j?1.28:-1.26,.88,-PI/2);walker(j?blue:red,j,frozen?'guard':'foot');pop()
     }
     for(let j=0;j<99;j++)m(gem,'#eaf4f7',random(j)*13-6+sin(t+j)*.35,cycle(j*.5-t*.92,8),random(j+1)*11-6,.059,.059,.06)
    }else{
     for(let k of sides){
      for(let j=0;j<5;j++)hill(k*(4+.57*j),-4.76-j*1.26,2.34+j*1.18,j%2?'#b9613b':'#be8654');
      tent(2.03*k,-4.97,1.05,k<0?red:jade)
     }
     for(let j=0;j<6;j++)post(X(j*1000),0,.64,cream);
     strip(X(0),X(1800),1.94,slate,.17);strip(X(1800),X(b),1.94,teal,.17);strip(X(0),X(a),-1.94,cream,.17);
     rider(X(a),-1.13,1,red,1);rider(X(b),1.13,1,blue,2);
     for(let j=0;j<26;j++)m(gem,'#d39459',cycle(j*1.84-t*2.14,12)-6,.36+random(j),-2.68-random(j)*3,.49,.04,.09)
    }
   }else if(n===4){
    const x=q=>X(q)*1.06;
    for(let k of [-1]){
     m(box,slate,x(150),1.26,k*1.97,x(300)-x(0),2.53,.55);
     for(let j=0;j<6;j++)m(box,wall,x(25+50*j),2.66,k*1.97,.21,.46,.57);
     for(let j=0;j<=3;j++)m(box,wall,x(150),.28+j*.55,k*1.97,(x(300)-x(0))*.995,.51,.59)
    }
    turret(x(0),0,-3.21,.62,1,true);turret(x(300),0,-3.3,.52,1,true);
    post(x(0),-.99,2.64,'#ff9720');post(x(300),-.99,2.64,jade);
    for(let j of [0,300])m(box,j?teal:cream,x(j),.068,0,.084,.082,3.3);
    for(let j=0;j<4;j++){
     group(x(b+(j+.5)*v/4),.11,0,(x(v)-x(0))/13.17,-PI/2);
     cart(roll*3.77,false,j===3?red:blue);pop()
    }
    strip(x(b),x(a),.91,ocher,.146);
    for(let q of [a,b])post(x(q),.91,.87,q===a?red:blue)
   }else if(n===51){
    for(let k of sides){
     turret(k*4.58,0,-.7,.68,2,true);
     banner(k*3.19,3.24,-1.87,1.56,k<0?red:jade,k,true);
     for(let j=0;j<4;j++)pine(k*(j+1.52),0,-5-j*.54,2.76+random(j)*2.1)
    }
    for(let i=0;i<24;i++){
     const x=X(i+.5),L=limit(a-i),R=limit(b-23+i),h=max(L,R);
     m(box,slate,x,.092,-.73,.272,.21,1.32);
     if(h)for(let j=0;j<5;j++){
      const z=limit(5*h-j);if(z)m(box,j===4?(L?clay:jade):j%2?wall:slate,x,.195+.426*j+z*.208,-.73,.272,.414*z,1.21)
     }
    }
    for(let k of sides){
     const x=X(k<0?a:24-b);
     group(x+k*.41,0,.79,.81);walker(k<0?red:blue,k,'work');pop();
     for(let j=0;j<4;j++)m(box,wall,k*(1.27+j*.56),.25,2.37,.53,.51,.76)
    }
   }else if(n===14){
    for(let j=-5;j<=5;j++){
     const h=4.77+random(j)*3.81;
     hill(j*1.92,-3.47,h,j%2?'#665857':'#796056');
     m(rock,wall,j*1.17,-.32,2.54,1.65,1.49,1.17)
    }
    m(box,dark,0,1.28,-.97,7.52,2.61,1.16);
    for(let i=0;i<40;i++){
     const left=limit(i+1-a/2);
     if(left>0)m(rock,i%2?'#9f8566':'#b1957b',X(i*2+2-left),1.33,-.146,.261*left,2.93,1.37)
    }
    for(let j=0;j<=a;j+=10){
     m(log,wood,X(j),1.4,.41,.162,2.91,.162);
     m(box,wood,X(j),2.78,.07,.89,.18,1.57);firePit(X(j),1.93,.62,.56)
    }
    post(X(60),.64,3.49,'#ffbc25');m(box,cream,X(60),1.62,.64,.062,3.21,.062);
    for(let i=0;i<v+(e>=2?5:0);i++){
     group(X(a)-.34-(i%4)*.51,0,.7+floor(i/4)*.88,.48,-PI/2);
     walker(i<v?red:blue,i,'work');pop()
    }
   }else if(n===52){
    for(let j=0;j<6;j++)hill(j*2.62-6.2,-3.96,5+random(j)*2.48,j%2?slate:'#55675c');
    for(let j=0;j<15;j++){
     const x=X((j+.5)/15),l=limit(a*15-j),r=limit(b*15-14+j),u=max(l,r);
     m(log,wood,x,.49,-.27,.096,1.07,.096);
     if(u>0){
      m(box,l?'#bb5a35':'#458777',x,1.06,-.31,.44,.16*u,1.61);
      for(let k of sides)m(log,wood,x,1.48,k*.71-.31,.087,.78,.087)
     }
    }
    for(let k of sides){
     m(rock,slate,k*4,.15,-.31,2.36,1.84,3.86);
     const x=k<0?X(a)-.24:X(1-b)+.24;
     if(k>0||e<60){group(x,1.17,-.23,.76,-k*PI/2);walker(k<0?red:blue,k,'work');pop()}
    }
    for(let j=0;j<89;j++)m(log,'#b4d3dc',random(j)*11-5.5,cycle(j*.34-t*6,7),random(j+12)*7-2.5,.013,.43,.013,.06,0,-.19)
   }
   pop();return
  }
  for(let d of sides)for(let i=0;i<6;i++){
   let z=3-i*4.53;
   if(water)m(box,wall,d*8,.08,z,6.65,.55,4.58);
   if((i+id)%3===0)tree(d*5.61,z,1.08+random(i)*.46);
   else if(![9,10,11,12].includes(id))home(d*7.32,z,.93+.039*min(day,4),-d*PI*.5,i<=day||f.full);
   else pine(d*6.41,0,z,4+random(i)*4)
  }
  if(f.drill){
   const {number:n,value:v=0,p,after}=f.drill;
   const u=a=>{a=limit(a);return a*a*(3-2*a)};
   const wheat='#e5b161',linen='#f2d6a6',ink='#354956',clay='#ab4b2e';
   // 前景按各军令单独搭建。视线朝负 Z，标尺、车、校场在同一局部坐标内。
   group(0,0,-4);
   for(let i=0;i<72;i++){
    const x=random(i)*13-6,z=random(i+26)*12-7;
    m(gem,i%2?wall:'#b48b64',x,.013,z,.07+random(i)*.21,.037,.104,0,i)
   }
   function crate(x,z,s){
    group(x,0,z,s);m(box,'#a26438',0,.43,0,1,.86,.88);
    for(let d of sides)m(box,wood,d*.36,.45,0,.09,.92,.92);
    bar(rope,-.46,.04,.47,.48,.81,.47,.08);pop()
   }
   function arrow(x,y,z,angle=0){
    group(x,y,z,1,0,angle);m(log,wood,0,0,0,.04,1.29,.04,PI/2);m(tip,iron,0,0,-.67,.142,.28,.142,-PI/2);
    m(box,red,0,0,.48,.039,.15,.32);pop()
   }
   if(n===49){
    for(let d of sides){
     home(d*3.16,-6.3,1.29,.21*d,true);banner(d*3.51,3.3,-1.95,1.83,d<0?red:jade,d,true);
     group(d*2.09,0,0,1.04,PI/2);cart(0,false,d<0?red:jade,true);pop();
     for(let j=0;j<3;j++)crate(d*(3.7+.71*j),-2.85,.68);
     person(d*3.15,1.48,d+2,PI+d*.6,0,false)
    }
    // 吊梁上的小车随绳索移动，横移时避开粮堆。
    for(const d of sides){
     for(const z of [-.99,.97])m(log,wood,d*3.74,2.12,z,.166,4.24,.166);
     m(box,wood,d*3.74,4.07,0,.28,.19,2.54);
     bar(wood,d*3.74,3.19,.97,d*2.97,4.16,.97,.104)
    }
    for(const z of [-.96,.96])m(box,wood,0,4.21,z,7.87,.16,.14);
    const sack=(d,i)=>[d*2.09+((i%5)-2)*.545,1.42+.257*floor(i/15),(floor(i/5)%3-1)*.54];
    for(let j=0;j<130;j++){
     const active=j<v,a=limit((p*(v+4)-j)/5);
     const from=j<90?sack(-1,89-j):sack(1,j-90),to=active?sack(1,40+j):from;
     const [x,y,z]=from.map((x,i)=>lerp(x,to[i],u((a-.17)/.66)));
     const h=lerp(y,3.17+.14*(j%3),u(min(a,1-a)/.19));
     if(active&&a>0&&a<1){
      m(box,iron,x,4.18,z,.23,.15,.26);
      m(box,wood,x,4.09,0,.068,.094,2.06);
      bar(rope,x,h+.12,z,x,4.12,z,.041)
     }
     group(x,h,z,1,0,0,.15*sin(PI*2*a));m(gem,active&&a>0?'#f7d788':wheat,0,0,0,.61,.331,.589);
     m(log,wood,0,0,0,.33,.053,.55,0,0,PI/2);pop()
    }
    person(.31*sin(t*.86),-1.68,1,PI,0,false,false,'serve');
    for(let j=0;j<2;j++)person(cycle(t*1.38+5*j,10)-5,-3.6+j*.83,j+2,-PI/2,0,true,true)
   }else if(n===27){
    for(let d of sides)for(let j=0;j<9;j++)pine(d*(4.64+1.77*random(j)),0,-1.1-1.53*j,2.76+random(j+4)*3.31);
    for(let j=-4;j<=4;j++)pine(j*1.53,0,-8.66+random(j)*1.75,3.42+random(j+9)*2.94);
    for(let j=-5;j<=5;j++){
     const x=j*.94; m(log,wood,x,1.27,-5.12,.27,2.56,.27);
     m(box,j%2?rope:wheat,x,1.38,-5.14,.91,2.27,.24)
    }
    if(f.night)for(let d of sides)firePit(d*3.24,1.64,.14,1.24);
    fence(-5,-5.2,10,12);
    for(let j=-1;j<2;j++){
     group(j*2.41,0,-1.36,1);
     for(let d of sides)bar(wood,d*.73,0,.51,d*.21,2.16,0,.142);
     const hit=!v?0:sin(PI*limit((p*v%1-.82)*6))*.08;
     group(0,1.86,0,1,0,hit);
     for(let i=0;i<6;i++)m(log,[wood,wheat,linen,ink,linen,red][i],0,0,.045*i,2.01-i*.332,i?.058:.12,2.01-i*.332,PI/2);
     for(let i=0;i<3;i++)arrow(.15*sin(j+i*8),.19*cos(i),.85,i*.058);
     pop();pop()
    }
    group(-2.08,0,2.26,.99,-.45);walker(blue,t,'bow');pop();
    for(let j=0;j<v;j++){
     const a=limit(p*v-j);
     if(a<=0)continue;
     arrow(lerp(-1.65,1.48+j*.48,a),1.51+.54*sin(a*PI)-1.46*a*a,1.94-5.61*a,-.37*a);
     for(let i=0;i<6;i++)if(a>.91&&a<1)m(gem,rope,1.48+j*.48+.31*sin(i),.24+random(i)*.24,-3.9,.13,.09,.12)
    }
    for(let j=0;j<20;j++)m(box,j<20-floor(p*v)?jade:clay,(j%10-4.5)*.37,.052,1.48+floor(j/10)*.39,.318,.083,.31)
   }else if(n===53){
    for(let d of sides){
     group(d*2.28,0,-3.94,.87);
     m(box,slate,0,2.09,0,4.98,4.18,1.12);m(box,dark,0,1.48,.59,2.19,2.97,.12);
     for(let j=-2;j<=2;j++)m(box,wall,j,4.43,0,.73,.62,1.24);
     for(let a of sides)m(box,wood,a*1.18,1.48,.66,.24,3.1,.23);
     for(let a of sides){
      for(let k=0;k<5;k++)m(box,k%2?wall:'#988a7b',1.8*a,.44+.806*k,.6,1.18,.78,.19);
      m(log,wood,1.27*a,1.52,.83,.17,3.03,.17);
      m(ball,'#ff7923',a*1.52,2.65,1.03,.42,.66,.41)
     }
     m(box,d<0?red:blue,0,3.54,.72,2.05,.69,.22);
     for(let k=-1;k<2;k++)m(box,brass,.44*k,3.51,.86,.26,.27,.07,0,0,.77);
     m(roof,tile,0,4.65,0,5.02,1.3,3.42);
     banner(0,6.62,0,1.13,d<0?red:blue,1,true);pop()
    }
    for(let i=0;i<20;i++){
     const east=Math.round((i+1)*v/20)>Math.round(i*v/20),d=east?-1:1;
     const order=east?Math.round(i*v/20):i-Math.round(i*v/20);
     const a=u((p-i*.66/19)/.34);
     const x=lerp((i%5-2)*.67,d*2.04+(order%4-1.5)*.78,a),z=lerp(.31+floor(i/5)*.87,-2.77+floor(order/4)*.94,a);
     group(x,0,z,.546,-.39*d*sin(a*PI));
     walker(a>.42?east?red:blue:jade,i,a>.001&&a<.999?'foot':'guard',0);pop()
    }
   }else if(n===92){
    home(0,-6.36,1.56,0,true);
    for(const d of sides){firePit(3.51*d,.7,-1.11,1.39);crate(d*3.1,1.36,.67)}
    m(box,slate,0,.15,0,1.57,.29,1.1);for(const d of sides)bar(wood,d*.56,.27,0,0,3.14,0,.24);
    const x=24-Math.round((24-v)*limit((p-.43)/.57)),heavy=p>=.32;
    const angle=(heavy?.145*(6*x-72)/72:0)+.055*sin(p*PI*6)*(p>0&&p<1);
    group(0,3.03,0,1,0,0,angle);
    m(box,wood,0,0,0,6.71,.24,.28);
    for(let j=-12;j<=12;j++)m(box,brass,j*.25,0,.152,.038,j%2?.11:.21,.044);
    m(log,gold,0,0,.216,.36,.21,.36,PI/2);
    for(let d of sides){
     group(d<0?-x/24:3,0,0,1,0,0,-angle);
     for(let k of sides)bar(rope,0,0,0,.48*k,-1.91,0,.038);
     m(log,brass,0,-1.94,0,1.07,.123,1.09);
     for(let i=0;i<(d<0?6:1);i++){
      if(i>=3&&p===0)continue;
      const lift=i>=3?2.55*(1-u(p/.32)):0;
      m(log,i<3?jade:clay,d>0?0:(i%3-1)*.29,-1.737+floor(i/3)*.31+lift,0,.284,.295,.28)
     }pop()
    }pop();person(-2.84,.51,2,-1.36,0,false)
   }else if(n===97){
    turret(0,0,-8.4,1.13,3,true);for(let d of sides)tree(4.11*d,-3.6,1.32);
    const houses=v||0;
    if(!v){
     for(let j=-2;j<=2;j++)m(box,wood,0,1.01+.05*j,1.06+j*.34,4.93,.161,.33);
     for(const d of sides)m(log,wood,2.03*d,.53,1,.21,1.07,.21);
     person(-1.34,-.18,4,PI,0,false,true);
     for(let j=-1;j<=1;j++)bird(j*.71,1.22,1.23,j+1,false)
    }
    function bird(x,y,z,j,fly){
     group(x,y,z,.76,.31*sin(t+j)+PI);
     m(gem,cloth,0,0,0,.33,.36,.6);m(ball,paper,0,.23,-.22,.26,.25,.26);m(tip,rope,0,.19,-.391,.13,.23,.12,-PI/2);
     for(let a of sides)m(gem,slate,a*.244,.06,0,.44,.079,.31,0,0,a*(fly?.95*sin(t*14+j):.72));pop()
    }
    for(let j=0;j<houses;j++){
     const x=(j-(houses-1)*.5)*1.53;
     m(log,wood,x,.66,0,.26,1.36,.27);m(box,wood,x,2.04,0,1.35,1.68,1);m(roof,tile,x,3.14,0,1.68,.62,1.36);
     for(let k=0;k<8;k++){
      const X=x+(k%2-.5)*.55,Y=1.46+floor(k/2)*.39;
      m(box,dark,X,Y,.51,.49,.35,.07);
      if(k<6)bird(X,Y,.61,k,false)
     }
    }
    for(let j=0;j<8;j++){
     const a=v&&j<2*v?u(p*1.66-j*.091):0;
     const x=(floor(j/2)-(houses-1)*.5)*1.53+(j%2-.5)*.55;
     const flight=t*1.31+j*.96;
     if(!v)continue;
     bird(lerp(2.97*sin(flight),x,a),lerp(3.32+.72*cos(flight*2),2.63,a)+sin(a*PI),lerp(1.91+cos(flight),.62,a),j,a<1)
    }
   }else if(n===54){
    for(const d of sides){
     m(box,wood,d*2.1,.57,0,2.49,1.13,2.71);
     m(box,slate,d*2.1,1.18,0,2.71,.13,2.81);firePit(d*3.01,1.24,-2.66,2.36);
     group(d*1.59,0,-1.96,1.12,PI);walker(blue,d,'work');pop();
     for(let j=0;j<5;j++)m(box,slate,3.52*d,.31+j*.64,-4,1.6,.6,2.42)
    }
    const days=floor(p*30),heads=min(days,v),shafts=max(0,days-v);
    for(let i=0;i<30;i++){
     const x=(i<15?-1:1)*(.86+i%5*.54),z=1.61+floor(i%15/5)*.34;
     m(box,i<days?i<v?clay:jade:slate,x,.07,z,.49,.13,.28)
    }
    for(let j=0;j<heads;j++)for(let a of sides)m(tip,iron,-2.91+j%5*.4,1.59+floor(j/5)*.36,.44*a,.41,.64,.46);
    for(let j=0;j<shafts;j++)m(log,rope,1.31+j%6*.31,1.42+floor(j/6)*.26,0,.23,2.36,.23,PI/2);
    for(let i=0;i<8;i++)if(i<min(heads*2,shafts))arrow((i%3-1)*.19,.19+.19*floor(i/3),.08);
   }else if(n===76){
    for(let d of sides)for(let j=0;j<8;j++){
     m(rock,j%2?slate:wall,d*(5.62+.55*random(j)),.43,3-j*2.51,4.46,4+random(j)*6,4.51,0,j);
     pine(d*4.3,0,3-j*2.41,2.18+random(j)*2.62)
    }
    for(let j=0;j<7;j++){
     const r=j<1?0:j<3?1:2,a=u((p-r/3)*3);
     const x=r===0?0:r===1?(j-1.5)*2.23:(j-4.5)*1.72;
     const z=lerp(-10-r*2,1.94-r*2.6,a);
     group(x,0,z,.72,PI);cavalry([red,blue,jade][r],t*(a<1?1.77:.17)+j,j%4,false,0);pop();
     banner(x-.64,2.78,z,1.39,[red,blue,jade][r],j,true)
    }
   }else{
    home(-1.95,-4.68,1.32,.4,true);home(2.46,-4.81,1.14,-.4,true);
    person(0,-1.98,2,PI,0,false,false,'serve');
    for(const d of sides){
     m(log,slate,d*2.64,.45,-.21,2.21,.89,2.31);
     m(box,dark,d*2.64,.66,.89,1.04,.81,.21);
     firePit(d*2.64,.39,.99,.85);
     m(log,iron,d*2.64,1.49,-.21,2.13,.13,2.21);
     for(let i=0;i<8;i++){
      const a=fract(t*.51+i*.16);
      m(gem,'#ddd3af',d*2.64+.52*sin(t+i),1.68+a*1.34,-.38+.46*cos(i),.08+a*.13,.16,.11)
     }
    }
    m(box,wood,0,.45,.28,2.86,.91,2.63);
    for(let boxN=0;boxN<(after?1:max(1,v));boxN++){
     for(let j=0;j<6;j++){
      const big=j<2,r=big?.788:.454,a=v?u(p*2.1-j*.16-boxN*.3):0;
      const x=lerp((big?-2.61:2.6)+(j%2-.5)*.77,big?-.61:.36+j%2*.57,a);
      const z=lerp(big?0:floor((j-2)/2)*.66-.36,(j%2-.5)*.91*(big?1:.33)+(big?0:floor((j-2)/2)*.66-.34),a);
      m(log,wheat,x,1.68+.14*boxN-.66*a+sin(a*PI)*1.11,z,r,.145,r)
     }
    }
   }
   pop();return
  }

  if(!water){
   for(let j=0;j<76;j++){
    const x=(random(j+.2)-.5)*11,z=7-random(j+.4)*22;
    m(gem,j%2?wall:'#b59064',x,.007,z,.11+random(j)*.29,.061,.13,0,j)
   }
   if(![2,9,10,11,12,15].includes(id))for(let j=0;j<26;j++)m(box,j%2?'#b49a80':'#baa086',0,.008,6-j*.79,2.5,.043,.77);
  }
  if([0,1,3,4].includes(id)){
   if(id===0||id===1)gate(id===0?-5.87:-10,.41+.51*gain);
   else for(let j=-2;j<=2;j++)home(j*3.92,-12,1.02,0,true);
   if(id===1){
    m(box,wood,-.32,.72,-3,3.77,.19,1.24);
    for(let x of [-1.84,1.18])m(box,wood,x,.37,-3,.16,.77,1.1);
    m(rock,iron,0,1.13,-3,1.36,.76,1.17,PI);m(log,cloth,0,1.51,-3,1.13,.08,1.04);
    for(let i=0;i<9;i++){
     const a=fract(t*.43+i*.24);
     m(gem,'#dfd5bd',sin(i+t)*.26,1.6+a*1.31,-3,.16+a*.25,.24,.22)
    }
    person(.32,-4.11,4,PI,0,false,false,'serve');
    for(let i=0;i<9;i++)person(-.56+.12*sin(i),-1.51+cycle(i*1.06-t*.52-2.4*gain,9.54),i);
    for(let i=0;i<12;i++)m(gem,rope,-2.99+i%2*.61,.33+.55*floor(i/6),-3+floor(i/2)%3*.83,.81,.75,1.02);
    cartAt(2.24,3-cycle(t*1.22+gain*4,12),0,6)
   }else{
    if(id===3)for(let d of sides)for(let j=0;j<4;j++){
     const u=j===1&&d===1?.015+.985*gain:1;
     if(u<.97)for(let q of [-1,1])m(log,wood,d*3.66+q,1.22,-3.17,.19,2.46,.19);
     group(d*3.68,0,.52-3.69*j,u,-d*PI/2);home(0,0,.92,0,!!gain);pop()
    }
    if(id===4)for(let d of sides)for(let i=0;i<5;i++){
     const z=2.46-i*2.89;
     group(d*2.77,.03,z,1,-d*PI/2);
     m(box,wood,0,.47,0,2.35,.86,1.16);
     for(let a of sides)m(log,wood,a*1.13,1.12,-.34,.1,2.24,.1);
     for(let j=-3;j<=3;j++)m(box,j%2?cloth:dye[(i+round)%7],j*.359,2.08,.21,.365,.15,1.91,.19);
     for(let j=0;j<5+floor(gain*10);j++)m(gem,j%2?'#ed9731':leaf,j%5*.39-.76,1+floor(j/5)*.18,.26,.31,.26,.34);
     if(gain>.12){
      group(.9,2.15,1.02,1,0,0,sin(t*2+i)*.092);
      m(ball,'#ff7324',0,-.325,0,.42,.56,.42);
      for(let a of sides)m(log,brass,0,-.325+.27*a,0,.219,.08,.219);
      m(log,red,0,-.715,0,.041,.31,.041);pop()
     }
     person(0,-.89,i+2,PI,0,false);pop()
    }
    for(let j=0;j<12+min(day,4)+floor(gain*7);j++){
     const d=j%2?1:-1,z=cycle(t*(.82+random(j)*.37)+j*3.41,19);
     person(d*(.27+.47*random(j))+sin(t+j)*.136,d>0?5-z:z-14,j,d>0?0:PI,0,true,j%5===0)
    }
    if(id===0)cartAt(-.07,5-cycle(t*1.49+gain*5,19),0,5)
   }
  }else if(id===2){
   if(round===67){
    // At 0.43 model units per 丈 the two adjacent parcels measure 9x and 5x.
    const unit=.43,z=-4.62;
    for(let j=0;j<2;j++){
     const len=j?5:9,x0=(j?2:-7)*unit,x=x0+unit*len/2;
     m(box,j?'#745133':'#965836',x,.048,z,len*unit,.071,6*unit);
     for(let i=0;i<12*len*2;i++){
      const X=x0+(i%(len*2)+.5)*unit/2,Z=z+(floor(i/(len*2))-5.5)*unit/2;
      const a=sin(t*2.86+X+Z*.62),h=(.21+.58*gain)*(.84+.27*random(i));
      m(tip,gain>.5?'#e8bd47':j?'#528442':'#8caa44',X,.09+h*.5,Z,.25,h,.26,.14,0,a*.16);
      m(gem,gain>.5?'#ffdf79':leaf,X-.04*a,h+.09,Z,.096,.15,.119,.07,0,a*.24)
     }
     person(x+.51*sin(t*.66+j),z-1.81,j+2,PI/2,0,false,false,'reap');
    }
    for(let q of [-7,2,7])bar(cloth,q*unit,.29,z-3*unit,q*unit,.29,z+3*unit,.063);
    for(let d of sides)fence(-7*unit,z+d*3*unit,14*unit,12);
    if(focus==='dispatch'&&!f.full&&f.zoom<.18){
     f.pins=[[-2.5,.3,'9 丈'],[4.5,.3,'5 丈'],[2,4.39,'共宽 x 丈']].map(([x,a,name])=>({...worldPoint(x*unit,.44,z+a*unit),name}))
    }else f.pins=null;
    for(let i=-1;i<=1;i++)home(i*3.92,-10.41,1.07,0,true);
    for(let d of sides){tree(d*3.93,-6.1,1.09);tree(d*4.1,-1.33,.92)}
    cartAt(4.71-cycle(t*.92+gain*2,10),z+2.27,PI/2,2+floor(gain*5))
   }else{
   for(let d of sides)for(let j=0;j<3;j++){
    const z=1.13-j*4.55;
    m(box,'#745133',d*3.04,.027,z,4.39,.072,4.17);
    fence(d*3.04-2.17,z+2.09,4.34,6);
    for(let i=0;i<102;i++){
     const x=d*(.99+i%12*.36)+.068*sin(i),Z=z-1.79+floor(i/12)*.416,wind=sin(t*2.86+x+Z*.62);
     const ripe=j===0||d<0&&j===1?gain:1;
     const h=(.35+.82*ripe)*(.83+.27*random(i));
     m(tip,ripe<.48?'#859337':i%2?'#d6a027':'#f0c856',x,h*.5,Z,.42,h,.38,.14,0,wind*.23);
     m(gem,ripe<.48?leaf:'#ffdf82',x-.12*wind,h,Z,.136,.32,.145,.06,0,wind*.32)
    }
    person(d*(1.6+random(j)*2.05),z+sin(t*.67+j)*.2,j+3,d*1.4,0,false,false,'reap')
   }
   home(0,-13,1.4,0,true);cartAt(0,3.6-cycle(t*1.24+gain*4,16),0,4+floor(gain*3))
   }
  }
  else if(water){
   for(let j=0;j<130;j++)m(gem,'#93b5ac',random(j)*9-4.5,.024,cycle(j*.41+t*1.22,24)-19,.31+.48*random(j),.046,.096);
   const z=id===6?-3.81:-12.7;
   const deck=x=>.68+1.74*(1-(x/5)**2);
   for(let j=-12;j<=12;j++){
    const x=j*.415,y=deck(x),drop=id===6&&abs(j)<4?1-gain:0;
    group(x,y-drop*2.84,z,1,0,0,-x*.13);
    m(box,wall,0,0,0,.468,.34,2.51);
    for(let d of sides){m(box,slate,0,.26,d*1.22,.48,.41,.146);m(box,cloth,0,.79,d*1.22,.49,.128,.147);
     if(j%2===0)m(log,cloth,0,.59,d*1.22,.134,1.18,.134)}
    if(abs(j)>5)m(box,slate,0,-1.22,0,.51,2.24,2.31);
    pop()
   }
   if(id===6){
    if(gain>.92){const x=4.49-cycle((f.win-2.06)*1.32,9);cartAt(x,z,PI/2,4,deck(x)+.21)}
    for(let d of sides){person(d*2.49,z+.26,d+4,d*1.56,deck(2.49)+.19,false);
    group(d*2.9,0,-9+.38*sin(t),.64);boat(d<0?blue:red,d);pop()}
   }else for(let j=0;j<5;j++){
    const d=j%2?-1:1,Z=cycle(t*(.92+.32*random(j))+gain*4.1+5.73*j,27)-20;
    group(d*1.94,0,d>0?Z:-Z-13,.68,d>0?PI:0);boat(d<0?blue:red,j);pop()
   }
  }else if(id===7||id===13){
   home(0,-10,1.53,0,true);
   for(let d of sides){
    for(let i=0;i<6;i++)m(box,wood,3.77*d,.28,1-1.55*i,1.76,.56,1.51);
    for(let j=0;j<3;j++)m(log,wood,d*3.42,2.68,1-4*j,.27,5.37,.27);
    for(let i=0;i<3;i++){m(box,wood,0,5.28,1-4*i,7.43,.37,.29);firePit(3.24*d,1,-4*i,1.06)}
   }
   if(id===7){
    for(let j=0;j<3;j++){
     const z=-2.3-j*2.2;
     group(-1.76,0,z,1.04,-PI/2);walker(blue,j,'work');pop();
     m(log,iron,-.93,.39,z,.79,.81,.82);m(box,'#ff9631',-.92,.9,z,.68,.17,.32);
     for(let b=0;b<9;b++){const a=fract(t*1.45+b*.012+j);if(a<.42)m(gem,gold,-.93+2*a*sin(b),.97+4*a-9*a*a,z+2*a*cos(b),.07,.11,.07)}
     firePit(-2.47,1,z,1.36+gain)
    }
    for(let i=0;i<2+floor(4*gain);i++){
     group(1.69,0,-1.36-i*1.23,1,-1.16);m(log,wood,0,.85,0,.14,1.74,.14);m(rock,iron,0,1.32,0,.98,1,.63);m(log,brass,0,1.04,0,.98,.12,.64);m(gem,tile,0,2,0,.57,.63,.57);pop()
    }
   }else{
    m(log,wood,0,1.83,-4,.36,3.65,.36);
    const angle=(.18+.08*sin(t*2.16))*(1-gain);
    group(0,3.4,-4,1,0,0,angle);
    m(box,brass,0,0,0,5.51,.18,.17);
    for(let i=-10;i<=10;i++)m(box,iron,i*.252,0,.11,.047,.15,.048);
    for(let d of sides){
     group(1.95*d,0,0,1,0,0,-angle);
     for(let a of sides)bar(rope,0,0,0,a*.65,-1.96,0,.046);
     m(log,iron,0,-1.98,0,1.49,.13,1.49);m(rock,d<0?rope:jade,0,-1.64,0,.87,.64,.87);pop()
    }pop();
    person(-1,.24,3);person(.83,-5,6,PI,0,false);if(gain>.03)cartAt(1.56,-1.7+gain*3.4,PI,4)
   }
  }else if(id===8||id===12){
   if(id===8){
    for(let i=-5;i<=5;i++)for(let j=0;j<6;j++){
     const progress=j<3||abs(i)>2?1:limit(gain*4-j+3);
     if(progress>0)m(box,j%2?wall:slate,i*1.21+.27*(j%2),j*.82+.41,-5.26,1.18,.79*progress,1.95)
    }
    for(let d of sides){turret(d*5.9,0,-5,1.12,2,true);banner(d*2.4,4.61+gain*2.18,-4.42,1.47,red,d,true)}
    for(let j=0;j<6;j++)person(-2.74+j*1.12,-2.71+.51*sin(t+j),j,0,0,true,true);
    cartAt(3.1-cycle(t*1.24,7.2),-.7,PI/2,6)
   }else{
    for(let d of sides){
     tent(d*2.36,-7,1.17,d<0?red:jade);tent(d*2.36,-3,.31+.76*gain,red);
     group(3.96*d,0,.12,1,PI/2);fence(0,0,10,11,.52+.48*gain);pop()
    }
    fence(-4,-10,8,14);fence(-4,0,3.1,6);fence(.9,0,3.1,6);
    for(let j=0;j<5;j++)person(.54*sin(j),2.6-cycle(j*2.23+t,11),j)
   }
  }else if(id===9||id===11){
   for(let j=0;j<18;j++){
    const z=cycle(j*2.26+t*2.3,32)-25;
    for(let d of sides){
     if(id===9)pine(d*(3.71+random(j)*2.18),0,z,2.96+random(j+7)*3.15);
     else if(j%3===0)banner(d*4.3,3.7,z,1.97,d>0?red:blue,j,true)
    }
   }
   if(id===9){
    for(let j=0;j<5;j++){
     const x=(j%2?1:-1)*1.02,z=cycle(t*(j%2?2.96:4.25)+j*4.3+gain*5,22)-17;
     group(x,0,j%2?z:-z-12,.96,j%2?PI:0);cavalry(j%2?blue:red,t*1.63+j,j,true);pop()
    }
   }else{
    gate(-13,1);
    for(let i=0;i<28;i++){
     const d=i%2?1:-1;
     group(d*(.59+floor(i/2)%3*.99)-gain*d*.31,0,-1.6-floor(i/6)*1.72-3*gain,.87,0);walker(d<0?blue:red,i);pop()
    }
   }
  }else if(id===10){
   for(let j=0;j<5;j++){
    const x=sin(j*2.17)*3.59,z=-2.3-j*6.82;
    m(rock,slate,x,j*.91-3.22,z,6.6,6.72,6.31);
    turret(x,j*.91,z,.76,1,true);
    if(j<2+gain*3)firePit(x,4.01+j*.91,z,2.26);
    for(let d of sides)pine(x+d*3,j*.91-2,z,3.72)
   }
  }else{
   if(id===14){
    for(let i=0;i<5;i++){const a=limit(gain*6-i);if(a>0)m(log,rope,-1.35+.08*sin(i),1+i*.16,-3.5+2*(1-a),.17,.82,.17,0,0,PI/2)}
    home(0,-9.16,1.51,0,true);m(box,wood,0,.82,-3.42,4.3,.17,2.3);
    for(let d of sides){
     m(box,wood,1.78*d,.43,-3.42,.25,.86,1.91);
     for(let j=0;j<5;j++){
      m(box,wood,d*3.24,.37+j*.74,-4,1.06,.13,6.11);
      for(let i=0;i<11;i++)m(log,i%2?rope:rope,d*3.17,.64+j*.74,-6.51+i*.51,.39,1.04,.39,0,0,PI/2)
     }
     firePit(d*1.92,1.11,-4,.83+gain*.53)
    }
    m(box,cloth,0,.93,-3.4,1.94,.05,1.19);person(0,-4.99,4,PI,0,false);
    for(let j=0;j<6;j++)m(box,iron,.15*sin(j),.97,-3.82+j*.14,.83+random(j)*.47,.017,.04)
   }else{
    for(let i=0;i<3;i++){
     const x=(i-1)*2.25;
     m(log,wood,x,1.21,-5,.27,2.44,.27);m(box,rope,x,2.39,-5,1.7,1.46,1.33);m(roof,tile,x,3.48,-5,2.37,.91,1.93);
     for(let j=0;j<3;j++)m(log,iron,x+(j-1)*.49,2.47,-4.33,.37,.11,.37,PI/2)
    }
    for(let i=0;i<13;i++){
     const a=t*.66+i*2.54;
     group((2.25+gain)*sin(a),1.38+1.14*sin(a*2)+1.73*gain,-3.91+2*cos(a),1,-PI/2-a);
     m(gem,cloth,0,0,0,.22,.24,.46);m(ball,slate,0,.11,-.22,.17,.17,.17);
     for(let d of sides)m(gem,paper,d*.24,.11*sin(t*12+i),0,.61,.067,.33,0,0,d*.81*sin(t*12+i));pop()
    }
   }
  }
 }


 function draw(time,active,chapter,no,W,H,x,tilt,marked,visit=null){
  focus=active;clock=time;round=no;old=marked;
  if(!visit&&!old.size)stamps.clear();
  for(const id of old)if(!stamps.has(id))stamps.set(id,clock);
  const current=typeof Maneuvers!=='undefined'?Maneuvers.motion:null;
  if(!visit){
  if(round%5&&current&&!current.boss)lastSortie=current;
  if(active==='fight'||lastSortie?.key!==round)lastSortie=null;
  }
  const townState=visit||(typeof Watch!=='undefined'?Watch.state:null);
  const out=townState?null:lastSortie,site=visit?.fort?800+visit.fort.k+(visit.night?10:0):visit?.drill?400+visit.key+(visit.night?110:0):visit?300+visit.id+(visit.night?25:0):townState?101+round:out?round:-1;
  const changed=site!==sortie||theater!==floor(round/5);sortie=site;theater=floor(round/5);
  const redraw=changed||region!==chapter||width!==W||height!==H;
  if(changed||region!==chapter){
    region=chapter;fog=skies[theater-6]||setting[region];
    if(out){
     const skiesByHour=[
      ['#19374b','#ffc692','#c49c7c','#ffcd8d'],
      ['#21294a','#a485b8','#716988','#ffc988'],
      ['#365d74','#cae9e9','#a2b3bd','#f6fcff'],
      ['#772f31','#ff9a49','#b85a42','#ffbc69'],
      ['#101c36','#54668e','#425471','#f5be79']
     ];
     const hour=(theater+out.k)%5;
     fog=[...skiesByHour[hour],...fog.slice(4)];
    }
    if(townState){
     const dusk=[4,10,14].includes(townState.id);
     fog=dusk?['#172b4c','#e69862','#826267','#ffbf71','#363453','#885b42','#d39562',43]:['#427798','#ffedc5','#bbc0aa','#ffe3af','#434853','#b9a976','#ffe4bc',52]
    }
    if(visit)fog=visit.night?['#101f3b','#704963','#334968','#ffd195','#24344f','#715453','#616778',95]:['#4e81a4','#fadca7','#b6c3bc','#ffe3ac','#314155','#bb9c6b','#ffefad',125];
    if(townState?.drill&&!townState.night){
     const [sun,mist]=[['#ffd699','#ddb289'],['#ffefaa','#96b4ab'],['#edba84','#d5946f'],['#ffcf99','#ae917d'],['#fff1b2','#c3d5d4'],['#e37b43','#826263'],['#ffb566','#d98d62'],['#ffdc91','#cda58b']][townState.drill.slot]??({16:['#ffcd94','#e4b489'],46:['#cfedff','#a8b6c3'],14:['#ffaf67','#795c54'],2:['#ffcb76','#cd8965'],52:['#c9dbf2','#839ca2']}[townState.drill.number]||['#ffe0a6','#a5bcba']);
     fog=[...fog];fog[2]=mist;fog[3]=sun;fog[7]=110
    }
    if(visit?.fort){
     const k=visit.fort.k;
     fog=[...fog];fog[2]=['#ecc392','#9cb4be','#dcaf96'][k];fog[3]=['#ffcf8f','#ffe1ac','#ffce8c'][k];fog[7]=84
    }
    env.mist.value=col(fog[2]);env.sun.value=col(fog[3]);env.far.value=fog[7];env.night.value=visit?.night?2:!townState&&region===1?1:0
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
  if(camera.view?.enabled)camera.clearViewOffset();
  if(townState)townView(townState);else if(out)fieldView(out);else if(theater>=6)campaignView(theater);
  camera.updateProjectionMatrix();camera.updateMatrixWorld();
  scouts.length=0;
  for(const b of batches)b.n=0;
  if(townState)town(townState);else if(out)outpost(out);else if(theater<6){land();units();arrows()}else campaignLand(theater);
  for(const b of batches){
   b.mesh.count=b.n;
   b.mesh.instanceMatrix.needsUpdate=true;b.mesh.instanceColor.needsUpdate=true
  }
  env.scroll.value=out?(out.kind==='I'?clock*5.6:0):theater<6?run:0;
  env.zone.value=out&&[3,11,17,18].includes(theater)?('ABHI'.includes(out.kind)?3:2):theater===18?3:region;
  if(townState){env.scroll.value=0;env.zone.value=(townState.drill?.front?[28,20,58,56,57,59,90,95,19,9,72,89,93,99].includes(townState.drill.number):townState.drill?.algebra?[15,74].includes(townState.drill.number):[-1,5,6].includes(townState.id)||townState.drill?.number===52)?3:2}
  if(visit?.fort?.k===1)env.zone.value=3;
  if((townState||region!==1)&&env.shadows.value){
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
