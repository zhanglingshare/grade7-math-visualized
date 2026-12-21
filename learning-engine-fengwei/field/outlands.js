// 演练从三种提案中洗牌。正式军令沿用题库四个选项的原始次序，独立重算所选方案。
const Outlands=(()=>{
 const rows=[
 // 编号、场名、演练军报、试演提案、声景、时长、俯角、地色、观察点
 [69,'围绳立寨','40 丈绳围四边，长是宽的 1.5 倍。长和宽各几丈？','12 和 8|15 和 5|24 和 16',13,6.8,.94,'#839456','绳子用完，还要验长宽比'],
 [19,'双闸观潮','两闸水位为 0.4x＋1 和 7−0.6x 米。几小时后齐平？','6 时|4 时|8 时',3,6.1,.46,'#407f90','一道涨，一道落，盯住水线'],
 [6,'三关验符','取一张一元一次方程的通行符。','x/2＝3|2/x＝3|x²＝3',7,5.8,.49,'#786355','查等号、未知数的位置和次数'],
 [77,'三日粮道','次日运量是首日的 2 倍，第三日是次日的 1.5 倍。共 240 石，第三日运几石？','120 石|80 石|60 石',9,7.1,.77,'#b28b5c','第二次翻算，参照哪一天？'],
 [22,'悬崖吊梁','右臂 80 厘米挂 1 份。左挂 4 份等重物，力臂多长才平？','20 厘米|40 厘米|80 厘米',7,5.7,.36,'#736e5c','看支点两边的重量乘距离'],
 [61,'七列轮值','月历同列连续三周，日期之和是 36。哪三天？','5·12·19|11·12·13|4·12·20',12,5.9,1.08,'#74624e','上下相邻一格隔了几天？'],
 [83,'铸弩配件','8 方铁，每方铸 20 主件或 120 副件。每套一主两副。几方铸主件正好配齐？','6 方|2 方|4 方',4,6.3,.58,'#846351','最后按能组装的套数比较'],
 [10,'换位城锁','两位数个位是 2，换位后小了 27。原数是多少？','52|25|42',7,5.3,.38,'#565364','十位值十，个位值一'],
 [93,'浮桥铺渡','梯形浮桥上底 4 丈，高 3 丈，面积 18 平方丈。下底多长？','8 丈|12 丈|6 丈',17,6.4,1.03,'#387e87','两底相加，乘高还要折半'],
 [35,'寒谷验令','将 x＝−3 代回 4x−2＝5x＋1，两边各是多少？','−14，−14|10，16|−10，−16',1,5.7,.66,'#a4b0bc','乘负数后，常数的符号不变'],
 [86,'校场对阵','甲营骑训 5 次、弓训 2 次共 14 时，乙营骑训 3 次、弓训 2 次共 10 时。每次骑训多久？','2 时|4 时|1 时',0,6.8,.79,'#9f8c63','两排同时撤去相同训练'],
 [67,'粮库过秤','左盘 2 袋加 3 斤，右盘 1 袋加 9 斤。每袋 x 斤，哪条账对？','2x+3=x+9|2(x+3)=x+9|2x+3=9',9,6.1,.41,'#a9815b','铜块单放，别算进每一袋'],
 [9,'暗渠定标','(k−3)x＋8＝0。要唯一确定闸位，k 的完整条件是？','k≠3|k≠0|k＞3',3,6.2,.71,'#476d75','让系数等于零试一次'],
 [88,'擂台记功','十战全负得 10 分，胜 3 负 7 得 19 分。胜 5 负 5 得几分？','25 分|20 分|15 分',5,6.2,.79,'#ac804f','胜一场替掉一场负局'],
 [68,'军田分垄','两块田同宽 x 丈，长 6 和 4 丈，总面积 50 平方丈。哪式算面积？','6x+4x=50|6x+4=50|6×4x=50',14,6.4,.98,'#869442','两块地各自都要乘宽'],
 [7,'雪岭寻印','口令 4x−a＝7，内应报 x＝−2。a 是多少？','−15|15|−1',6,5.5,.7,'#aebcbd','代入后，减去负数是向前走'],
 [79,'车关限重','两车载重比 3∶5。轻车低于限额 20 斤，重车超过 40 斤。限额多少？','110 斤|90 斤|150 斤',9,6.6,.61,'#a09270','从两边量到同一道限重线'],
 [64,'星盘循数','星盘反复转出 0.454545…，写成精确分数。','45/99|45/100|45/999',19,6.3,.45,'#394354','转满几位，后面的数字才能对齐？'],
 [81,'两营筑垒','甲 2 人修 90 平方米，乙 3 人修 120 平方米。甲每人比乙多修多少？','5 平方米|30 平方米|−5 平方米',16,6.5,.69,'#a68970','先分给每人，再比较'],
 [31,'增援点将','营里原有 x 人，增援 6 人后共有 24 人。选出描述过程的方程。','x+6=24|x+6|24−6=18',10,5.4,.84,'#728659','既要有未知数，也要有相等关系'],
 [94,'石垛增高','梯形石垛上底 4 丈，下底是上底的 2 倍，面积 30 平方丈。垂直高几丈？','5 丈|2.5 丈|6 丈',16,6.1,.35,'#95836c','把垂线和斜边区分开'],
 [42,'山脊旗阵','后一道旗数是前一道的 −2 倍，三数和 −36。第一道是多少？','−12|12|−18',6,6.3,.59,'#81946b','每过一座峰，都要反向再翻倍'],
 [89,'水师换帆','甲船购置 900 钱，每年 60 钱，乙船 600 钱，每年 120 钱。用满 7 年谁省？','甲省 120|甲省 420|乙省 300',17,7.1,.85,'#39798b','先看打平，再看最后一年'],
 [29,'地宫双轮','(2x−1)/3 − (x＋2)/6＝2，试出开关值。','16/3|4|6',7,6.5,.45,'#545163','第二个括号前的减号管两项'],
 [78,'雁门布兵','三队人数比 2∶4∶5，共 132 人，中队多少人？','48 人|12 人|24 人',5,6.1,.94,'#827c59','一份不等于一队'],
 [96,'古卷分金','原数加上它的一半、三分之一和六分之一，和为 26。求原数。','13|26|12',12,6.7,.89,'#886541','别漏掉原来的那一整份'],
 [82,'连机装箱','甲 3 台产 5 箱另 4 件，乙 4 台产 6 箱另 4 件。甲每台多 2 件。每箱几件？','10 件|8 件|16 件',4,7.2,.74,'#8a7462','整箱加零件，再除以台数'],
 [40,'逆风绞盘','−(3/4)x−2＝4。绞盘刻度 x 是多少？','−8|8|−4.5',7,5.8,.49,'#656f73','除以负分数，方向也要反过来'],
 [66,'双墙接龙','上墙两段 x 加 4 丈，下墙一段 x 加 10 丈。两墙等长，选方程。','2x+4=x+10|2(x+4)=x+10|2x+4=10',16,5.8,.77,'#a48b6c','数清固定段出现了几次'],
 [26,'军报辨伪','十场有胜有负，胜记 2 分、负记 1 分。胜负两边所得相同，军报可信吗？','不可信|胜 3 场|胜 4 场',5,6.1,.95,'#816357','场次能不能取小数？'],
 [91,'城楼悬重','横杆长 120 厘米，支点居中。右端挂 1 份，左挂 n 份，距离为 x 厘米。哪条总成立？','nx＝60|nx＝120|x＝60n',7,6.5,.41,'#687c87','先找到右端离支点的距离'],
 [32,'密札合兵','暗号是 x 的 2 倍再加 6，也等于 3x。应怎样合符？','2x+6=3x|2(x+6)=3x|2x=3x+6',12,5.6,.78,'#8c705b','增加的六枚印记只加一次'],
 [98,'军器定额','甲 3 人做 3 倍定额多 12 件，乙 4 人做 5 倍定额少 16 件。甲人均多 3 件。定额几件？','20 件|24 件|32 件',4,6.9,.68,'#96836e','整组多做的，要平分给每个人'],
 [71,'烽台归零','4x＋3＝2x−7。右侧全移至左侧，不再约分。x 的系数和常数依次是？','2，10|2，−4|6，10',6,6,.53,'#636057','移来两项，两个符号都要改'],
 [36,'商队验货','甲乙两箱等重，乙丙也等重。甲丙谁重？','一样重|甲重|丙重',9,5.7,.58,'#b89a71','乙箱是两次比较的共同参照'],
 [87,'弓骑补训','骑训每次 2 小时，弓训每次 1.5 小时。骑训 3 次，合计 12 小时，弓训几次？','4 次|3 次|6 次',0,6.3,.68,'#748f5c','先扣骑训，再用余时排弓训'],
 [72,'隔江联灯','南灯 (x−2)/2，北灯 4−(x＋1)/3。两灯读数相同，x 是多少？','28/5|32/5|5',3,6.1,.48,'#335f70','北灯要减去整个商'],
 [65,'父女归营','父女今年共 78 岁。某年父龄是女儿今年的 2 倍，女儿当年是父亲今年的 1/3。女儿今年几岁？','24 岁|18 岁|30 岁',12,7.2,.65,'#99814d','两个人回到过去，年龄差不会变'],
 [99,'漕关收税','前 100 石每石 3 钱，接着 50 石每石 5 钱，其余每石 8 钱。共付 425 钱。运了多少？','125 石|85 石|150 石',17,6.8,.82,'#427777','只给越过界桩的粮食换单价']
 ];
 const table=new Map(rows.map(r=>[r[0],r]));
 const plays=rows.map(([n,title,goal,keys,sound,duration])=>[n,title,goal,keys.split('|'),[0,1,2],sound,duration]);
 const fmt=x=>Number(x.toFixed(2)),abs=Math.abs,cap=x=>Math.max(0,Math.min(1,x));
 const near=(a,b)=>abs(a-b)<1e-7;
 function sample(d){
  const n=d.number,row=table.get(n),orig=d.after,wait=d.choice<0;
  const i=wait?0:orig?(d.fault?d.fault.index+1:0):d.value,ok=i===0;
  const p=d.p,t=cap(p/.91);
  const choose=(official,practice)=> (orig?official:practice)[i];
  let a,b,L,R,line,end,v={},stop=.54;
  function pair(x,y,l,r,action,outcome){
   a=x;b=y;L=l;R=r;line=action;end=outcome
  }
  const same=(x,y,yes,unit='')=>near(x,y)?yes:(x>y?'多 ':'少 ')+fmt(abs(x-y))+unit;
  switch(n){

   case 69:{
    const [x,y]=choose([[18,12],[36,24],[20,10],[12,18]],[[12,8],[15,5],[24,16]]),rope=orig?60:40;
    const want=2*(x+y);v={x,y,rope,want};
    pair(want,rope,'需 '+want+' 丈','有 '+rope+' 丈','两长两宽，共需 '+want+' 丈',want!==rope?'绳子只够围一半':x!==1.5*y?'绳长正好，但长应是 '+fmt(1.5*y)+' 丈':'长宽比 3∶2，绳子刚好用完');stop=.69;break
   }
   case 19:{
    const x=choose([4,.4,9,3],[6,4,8]),k=orig?.5:.4,u=orig?-.7:1,r=orig?6.5:7,l=orig?1.3:.6;
    v={x,k,u,r,l};const left=u+k*x,right=r-l*x;
    pair(left,right,'西 '+fmt(left),'东 '+fmt(right),'过 '+x+' 小时，两闸各走一程',ok?'水线齐平，可以通航':'水位还差 '+fmt(abs(left-right))+' 米');stop=Math.min(.75,(r-u)/(l+k)/x);break
   }
   case 6:{
    const eq=orig?['x/3＋2＝6','3/x＋2＝6','x²＋2＝6','3x＋2'][i]:['x/2＝3','2/x＝3','x²＝3'][i];
    v={eq,pass:[3,1,2,0][i]};
    pair(v.pass,3,'过 '+v.pass+' 关','共 3 关',eq,['未知数在分子，次数为一','分母含 x，不能通行','最高次数是二','缺了等号，只有代数式'][i]);break
   }
   case 77:{
    const x=choose([180,120,90,60],[120,80,60]),z=orig?330:240,y=x/(orig?2:1.5),w=y/(orig?1.5:2);
    v={loads:[w,y,x]};pair(x+y+w,z,'合计 '+fmt(x+y+w),'应运 '+z,'倒推次日 '+fmt(y)+' 石，再推首日',same(x+y+w,z,'三日合计 '+z+' 石，运粮完毕',' 石'));stop=.65;break
   }
   case 22:case 91:{
    const arm=n===91?60:orig?60:80,num=n===91?3:orig?3:4;
    const x=n===22?choose([20,180,60,30],[20,40,80]):[arm/num,2*arm/num,num*arm,arm-num][i];
    v={arm,num,x};pair(num*x,arm,'左 '+num*x,'右 '+arm,(n===91?'试 n＝3，':'')+'左挂 '+num+' 份，距支点 '+x+' 厘米',n===91&&i===3?'份数和长度不能直接相加':x>arm?(n===91?'挂点越过杆端，无法悬挂':'力矩过大，无法平衡'):ok?'两侧力矩相等，横梁平衡':'左侧力矩大，横梁左沉');break
   }
   case 61:{
    const mid=orig?10:12,gap=[7,1,8,7][i];v={mid,gap};
    pair(mid-gap,mid+gap,'首日 '+(mid-gap),'末日 '+(mid+gap),'三天合计 '+3*mid+'，中间是 '+mid+' 日',i===0?'每次加 7，三次同列':i===3?'3、10、17 都在月历内':'日期和对，但相隔 '+gap+' 天');break
   }
   case 83:{
    const x=choose([4,2,3,1.5],[6,2,4]),stock=orig?6:8,main=x*(orig?40:20),sub=(stock-x)*(orig?240:120),ratio=orig?3:2;
    v={main,sub,ratio};pair(main,sub/ratio,'主 '+main+' 套','副 '+sub/ratio+' 套',main+' 个主件，'+sub+' 个副件',ok?'全数配齐，共 '+main+' 套':'余下 '+(sub-main*ratio)+' 个副件');break
   }
   case 10:{
    const x=choose([31,13,21,41],[52,25,42]),rev=x%10*10+Math.floor(x/10),goal=orig?18:27;
    v={x,rev};pair(x,rev,'原 '+x,'新 '+rev,'十位和个位对换，得到 '+rev,x<rev?'换完反而大了 '+(rev-x):'换后小 '+(x-rev)+(ok?'，符合暗号':'，应小 '+goal));break
   }
   case 93:case 94:{
    const h=n===93?(orig?4:3):choose([6.25,3.125,10,8],[5,2.5,6]),A=orig?6:4,B=n===94?(orig?10:8):choose([9,15,1.5,12],[8,12,6]),goal=n===94?(orig?50:30):(orig?30:18);
    v={A,B,h};const area=(A+B)*h/2;
    pair(area,goal,'面积 '+area,'目标 '+goal,'底和 '+(A+B)+'，垂直高 '+h,same(area,goal,'面积正好 '+area+' 平方丈',' 平方丈'));stop=.68;break
   }
   case 35:{
    const [l,r]=choose([[-20,-20],[4,12],[-20,-12],[-4,-20]],[[-14,-14],[10,16],[-10,-16]]);
    const x=orig?-2:-3;v={x,l,r};
    pair(l,r,'左 '+l,'右 '+r,'左边乘积 '+(-12)+'，右边乘积 '+(orig?-16:-15),ok?'左右相等，原值通过':i===1?'代入时丢了负号':'代入后，按原式加减常数');break
   }
   case 86:{
    const x=choose([2,1.5,2.5,3.5],[2,4,1]),extra=orig?1:2;
    v={extra,x,count:orig?3:2};pair(extra*x,extra*2,'骑训 '+extra*x,'多用 '+extra*2,'撤掉相同训练，多出 '+extra+' 次骑训',same(extra*x,extra*2,'每次骑训正好 2 小时',' 小时'));break
   }
   case 67:case 66:{
    const scale=n===67,num=scale&&orig?3:2,x=orig?(scale?4:9):6,add=orig?(scale?2:6):(scale?3:4),other=orig?(scale?10:15):(scale?9:10);
    const left=[num*x+add,num*(x+add),num*x+add,num*x][i],right=[x+other,x+other,other,x+other+add][i];
    v={num,x,add,other,nr:i===2?0:1,al:i===1?add*num:i===3?0:add,ar:i===3?other+add:other};
    pair(left,right,'左 '+left,'右 '+right,'代入 x＝'+x+'，比较两端',['两边都是 '+left+'，与原图吻合','固定量被重复计算','右边漏掉了 x','移项时固定量应变号'][i]);break
   }
   case 9:{
    const k=orig?2:3,probe=orig?[1,k,k,1][i]:[1,k,1][i],coef=probe-k;
    v={k,probe,coef};pair(coef,0,'系数 '+coef,'禁值 0','取 k＝'+probe+'，系数为 '+coef,coef===0?'零乘任何数都抵不掉常数':ok?'只排除 '+k+'，其余均有唯一解':'k＝1 也能定位，漏掉了它');break
   }
   case 88:{
    const x=choose([22,18,16,24],[25,20,15]),wins=orig?6:5,score=orig?3:4,total=wins*score+10-wins;
    v={wins,score};pair(x,total,'所报 '+x,'核实 '+total,'负一场 1 分，胜一场 '+score+' 分',same(x,total,'胜负合计 '+total+' 分',' 分'));break
   }
   case 68:{
    const x=orig?6:5,y=orig?9:6,z=orig?5:4,goal=x*(y+z);
    v={x,y,z};const val=[goal,y*x+z,orig?2*(y+z+x):y*z*x,y*z*x][i];
    pair(val,goal,'代入 '+val,'面积 '+goal,'两块田共用 '+x+' 丈宽',ok?y*x+' ＋ '+z*x+'＝'+goal+' 平方丈':i===1?'第二块田漏乘宽':orig&&i===2?'算的是周长，单位不符':'两块面积要相加');break
   }
   case 7:case 40:{
    const x=n===7?choose([-11,11,-1,1],[-15,15,-1]):choose([-12,12,-16/3,3],[-8,8,-4.5]);
    const first=n===7?(orig?-6:-8):x*(orig?-2/3:-.75),val=n===7?first-x:first-(orig?5:2),goal=n===7?(orig?5:7):(orig?3:4);
    v={x,first};pair(val,goal,'算得 '+fmt(val),'目标 '+goal,'先乘得 '+fmt(first)+'，再减 '+(n===7?'('+x+')':orig?5:2),ok?'代回正好得到 '+goal:'代回得到 '+fmt(val)+'，不等于 '+goal);break
   }
   case 79:{
    const x=choose([160,100,250,150],[110,90,150]),low=orig?100:90,high=orig?250:150;
    v={x,low,high};pair(x-low,high-x,'低 '+(x-low),'超 '+(high-x),'载重相差 '+(high-low)+' 斤，每份 '+(orig?50:30)+' 斤',ok?'两车指向同一限额 '+x+' 斤':'应低 '+(orig?60:20)+' 斤、超 '+(orig?90:40)+' 斤');break
   }
   case 64:{
    const digits=orig?73:45,num=i===3?7:digits,den=[99,100,999,9][i];v={digits,num,den};
    pair(num*99,digits*den,'99×'+num,den+'×'+digits,'100x 与 x 的循环小数部分相同',ok?'相减得 99x＝'+digits:i===1?'截到两位，后面还有无限位':i===2?'循环节只有两位':'7/9 反复出现的是 7');break
   }
   case 81:{
    const na=orig?3:2,nb=orig?5:3,A=orig?(i===1?466:366):90,B=orig?(i===1?480:560):120;
    const left=orig?(i===2?A:A/na):[5,30,-5][i],right=orig?(i===2?B:B/nb):5;
    v={na,nb,A,B};
    pair(left,right,orig?'甲 '+fmt(left):'所报 '+left,orig?'乙 '+fmt(right):'核实 5',orig?'代入每段 52 平方米':'甲每人 45，乙每人 40',orig?['人均 122 比 112 多 10','少修应减，多修应加','总量相减没有除以人数','乙减甲得到 −10，方向反了'][i]:['甲每人多修 5 平方米','30 是两组总量之差','要用甲减乙'][i]);break
   }
   case 31:{
    const g=orig?8:6,total=orig?35:24;v={g,total};
    pair(total-g,g,'原 '+(total-g),'援 '+g,'原有人数加增援，合计 '+total,['未知数、等号、总数齐全','只有式子，没有等号','算式成立，但缺少未知数','正好相等，不能用大于号'][i]);break
   }
   case 42:{
    const x=choose([-27,-21,27,-63],[-12,12,-18]),factor=orig?-3:-2,flags=[x,x*factor,x*factor*factor],goal=orig?-189:-36;
    const sum=flags.reduce((a,b)=>a+b);v={flags};pair(sum,goal,'合 '+sum,'令 '+goal,flags.join(' → '),ok?'三道合计 '+goal+'，传令成功':'合计 '+sum+'，军令要求 '+goal);break
   }

   case 89:{
    const years=orig?8:7,first=orig?3000:900,second=orig?2600:600,ra=orig?320:60,rb=orig?400:120;
    const x=first+ra*years,y=second+rb*years;v={years,first,second,ra,rb};
    pair(x,y,'甲 '+x,'乙 '+y,'第 5 年打平，接着比较',ok?'甲船少花 '+(y-x)+' 钱':['','漏掉甲船多付的购价','只比了购置费','第 5 年后甲船开始省钱'][i]);stop=5/years;break
   }
   case 29:{
    const x=choose([10/3,2,5/3,10],[16/3,4,6]),goal=orig?6:12,val=3*x-4;v={x};
    pair(val,goal,'左 '+fmt(val),'右 '+goal,'同乘 6，左轮 4x−2，右轮扣 x＋2',ok?'3x−4＝'+goal+'，双轮解锁':'左侧为 '+fmt(val)+'，应为 '+goal);break
   }
   case 78:{
    const x=choose([54,18,36,72],[48,12,24]),ratio=orig?[2,3,7]:[2,4,5],unit=orig?18:12;
    v={ratio,unit,x};pair(x,unit*ratio[1],'已派 '+x,'应派 '+unit*ratio[1],'每份 '+unit+' 人，中队 '+ratio[1]+' 份',same(x,unit*ratio[1],'中队到齐，开拔',' 人'));break
   }
   case 96:{
    const x=choose([1386/97,33,21,18],[13,26,12]),parts=orig?[42,28,21,6]:[6,3,2,1],goal=orig?33:26;
    const sum=x*parts.reduce((a,b)=>a+b)/parts[0];v={x,parts};
    pair(sum,goal,'合 '+fmt(sum),'总 '+goal,'通分后有 '+parts.reduce((a,b)=>a+b)+' 份，每份是原数的 1/'+parts[0],ok?(orig?'97x＝1386，保留准确分数':'两倍原数是 26'):sum>goal?'合计已超过 '+goal:'合计不足 '+goal);break
   }
   case 82:case 98:{
    const box=n===82;
    const x=box?choose([12,7,17,35],[10,8,16]):choose([35,45,55,30],[20,24,32]);
    const na=box?(orig?5:3):(orig?4:3),nb=box?(orig?7:4):(orig?5:4);
    const A=box?(orig?8:5)*x+4:na*x+(orig?20:12),B=box?(orig?11*x+1:6*x+4):(nb+1)*x-(orig?20:16);
    const goal=box?(orig?1:2):(orig?2:3),diff=A/na-B/nb;v={x,na,nb,A,B};
    pair(A/na,B/nb,'甲 '+fmt(A/na),'乙 '+fmt(B/nb),'甲共 '+A+' 件，乙共 '+B+' 件',ok?'分摊后甲恰好多 '+goal+' 件':'甲减乙约为 '+fmt(diff)+'，应为 '+goal);break
   }
   case 26:{
    const total=orig?14:10,x=choose([4,5,4,7],[3,3,4]);v={x,total};
    pair(x*2,total-x,'胜 '+x*2+' 分','负 '+(total-x)+' 分','先试胜 '+x+' 场，负 '+(total-x)+' 场',ok?'3 倍胜场为 '+total+'，不能整除':'两边分数相差 '+abs(3*x-total)+' 分');stop=.64;break
   }
   case 32:{
    const k=orig?3:2,x=orig?5:6,left=[k*x+x,k*(x+x),k*x,x+k+x][i],right=(k+1)*x+(i===2?x:0);
    v={x,k};pair(left,right,'左 '+left,'右 '+right,'试用 x＝'+x+' 合并两封军令',['倍乘后再加，两封相合','常数也被倍乘了','加在了另一封信上','倍数不能当加数'][i]);break
   }
   case 71:{
    const u=orig?5:4,h=orig?7:3,j=orig?8:7;
    const x=[u-2,u-2,u+2,2-u][i],y=[h+j,h-j,h+j,-h-j][i];v={u,h,j,x,y};
    pair(x,y,'系数 '+x,'常数 '+y,'右侧 2x−'+j+'，整体变号',['合并得 '+x+'x＋'+y+'＝0','负常数移来应变正','右侧的 2x 要改成 −2x','多乘了 −1，未按指定方向整理'][i]);break
   }
   case 36:{
    v={claim:[0,1,-1,0][i]};pair(1,1,'甲＝乙','乙＝丙','先比甲乙，再换成乙丙',ok?'去掉共同参照，甲与丙等重':i===3?'两次等重足以比较甲丙':'乙箱没变，甲丙也必须等重');break
   }
   case 87:{
    const x=choose([2,1,3,4],[4,3,6]),ride=orig?4:6,total=orig?7:12;v={x,ride,total};
    pair(ride+1.5*x,total,'合计 '+(ride+1.5*x),'总时 '+total,'骑训占 '+ride+' 小时，每次弓训 1.5 小时',same(ride+x*1.5,total,'时间用尽，合计 '+x+' 次弓训',' 小时'));break
   }
   case 72:{
    const x=choose([37/5,41/5,31/5,7],[28/5,32/5,5]),l=(x-(orig?3:2))/2,r=(orig?5:4)-(x+1)/3;
    v={x};pair(l,r,'南 '+fmt(l),'北 '+fmt(r),'南灯先减再分，北灯减去整个商',ok?'双灯同为 '+fmt(l)+'，江面通航':'两灯仍相差约 '+fmt(abs(l-r)));break
   }
   case 65:{
    const x=choose([28,21,26,35],[24,18,30]),y=(orig?91:78)-x;v={x,y};
    pair(y-x,2*x-y/3,'今差 '+(y-x),'昔差 '+fmt(2*x-y/3),'今年 '+y+' 和 '+x+' 岁，当年 '+2*x+' 和 '+(y%3?y+'/3':y/3)+' 岁',ok?'两次都相差 '+(y-x)+' 岁':'两次的年龄差不相同');stop=.63;break
   }
   case 99:{
    const x=choose([200,155,195,210],[125,85,150]),limit=orig?180:100,k=orig?4.5:3,j=orig?6:5,goal=orig?930:425;
    const cost=Math.min(limit,x)*k+Math.max(0,x-limit)*j;
    v={x,limit,k,j};pair(cost,goal,'计费 '+cost,'已付 '+goal,'第一段收 '+Math.min(x,limit)*k+' 钱，余 '+Math.max(0,x-limit)+' 石',same(cost,goal,'恰好 '+goal+' 钱，不进第三档',' 钱'));stop=.61;break
   }
  }
  const head=orig?(i&&d.fault.text.length<=18?'错招　·　你选了 '+d.fault.text:(i?'错招':'正解')+'　·　'+row[1]):'试演　·　'+row[1];
  const finish=p>=.91,title=wait?'先看军情　·　任选一策':head;
  const msg=wait||t<.22?row[8]:t<(n===99||n===19||n===89?.99:.76)?line:end;
  const top=Math.max(abs(a),abs(b),1),labels=wait?['待选方案','等待核验']:[L,R];
  return {n,i,p,t,orig,wait,ok,a,b,v,labels,finish,title,msg,lines:[title,msg,L,R],
   bars:wait?[0,0]:[abs(a)/top,abs(b)/top],stops:[stop*.91],clock:finish?'核验完毕':t<.22?'布阵':t<.73?'推演':'核验'}
 }
 return {plays,sample,has:n=>table.has(n),style:n=>table.get(n).slice(6,8)}
})();

