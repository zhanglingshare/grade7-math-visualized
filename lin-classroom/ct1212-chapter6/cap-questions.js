// All lengths are in cm. Continuous geometry is evaluated directly, independent of animation speed.
(()=>{
'use strict';
const books={};
const opt=(answers,key)=>({options:answers.split('|'),key});
const reason=(feedback,question,choices,correct)=>({proof:{feedback,question,...opt(choices,correct)}});
const Q=(ask,hints,why,evidence,fields)=>({ask,hints:hints.split('|'),why,evidence,...fields});
const motion=(t,c)=>2*Math.min(t,c-t);
const clocks=(positions,c)=>[...new Set(positions.filter(x=>x>=0&&x<=c).flatMap(x=>[x/2,c-x/2]))].sort((a,b)=>a-b);
const leg=(c,fields={})=>({c,max:c,at:0,unit:'秒',param:'经过时间',given:'A、B、C 依次在同一直线上。AB＝12 厘米，AC＝'+c+' 厘米。P 从 A 出发，每秒走 2 厘米，到 C 立即原速返回 A。',...fields});
const journey=(c,extra)=>leg(c,{target:clocks([8,24],c),...extra});
books.turn={title:'折返点的秘密',section:'6.2.2',tag:'线段比例与折返运动',train:10,old:18,preview:[2,7],steps:[
 Q('出发 3 秒后，PA 和 PB 各是多少厘米？','先找到出发点。|三秒能走多远？此时 P 越过 B 了吗？|P 在 A、B 之间，PA 与 PB 合起来是 12。','走了三秒，P 离 A 六厘米，恰好在 AB 的中点。到 A 和 B 的距离都是六厘米。','PA＝2 × 3＝6，PB＝12 − 6＝6',leg(24,{...opt('3 和 9|6 和 6|6 和 18',1),show:3,errors:['每秒走两厘米，不能把秒数直接当作路程。','','P 还没有经过 B，应该用全长减去已经走过的距离。']})),
 Q('PA＝2PB 时，P 离 A 多远？记下所有符合的位置。','暂时把时间放在一边，先挪动 P。|P 越过 B 后，原来的线段关系还成立吗？|P 在中间用 PA＋PB＝12，B 在中间用 PA−PB＝12。','P 在 B 左边，三份合起来是十二，PA 为八。在 B 右边，两份减一份是十二，PA 为二十四。','A、P、B 时 PA＝8；A、B、P 时 PA＝24',leg(24,{given:'A、B、C 依次在同一直线上。AB＝12 厘米，AC＝24 厘米。点 P 可在线段 AC 上移动。',position:true,at:5,unit:'厘米',param:'P 离 A 的距离',target:[8,24]})),
 Q('整个往返途中，什么时候 PA＝2PB？找全所有时刻。','位置和经过那个位置的时刻，有什么区别？|走到一个位置后，回程还会经过吗？|到八厘米处用四秒；到二十四厘米恰好折返。回到 A 共用二十四秒。','去程四秒经过八厘米处，十二秒到折返点。回程还要再经过八厘米处，是第二十秒。掉头的那一刻只能记一次。','4 秒、12 秒、20 秒',journey(24,reason('把去程结束和回程开始标在同一条时间轴上，两个标记重合吗？','为什么转身的时刻只能登记一次？','返程所有时刻都可以忽略|去和回在同一时刻、同一地点接上了|每个位置都只能对应一个时刻',1))),
 Q('把 C 移近。整个往返中，何时 PA＝2PB？','比例没改，改变的是能走多远。|刚才找到的位置，P 都能到吗？|P 最远到二十二厘米。往返总时间是二十二秒。','P 到不了二十四厘米处。只经过八厘米处，去程用四秒，回来时距离全程结束还差四秒。','4 秒、18 秒',journey(22)),
 Q('再把 C 移远。整个往返中，何时 PA＝2PB？','先判断符合比例的位置有没有变。|逐一检查去程和返程。|回程的时刻等于全程用时减去去程到达同一位置的时间。','去程第四秒和第十二秒都符合。第十三秒才折返，于是回程还有第十四秒和第二十二秒。试着移动 C，比较三种情况。','4 秒、12 秒、14 秒、22 秒',journey(26,reason('把 C 分别放在二十四厘米之前、正好在这里、超过这里。P 到这里的次数一样吗？','折返点经过 24 厘米处时，为什么答案的个数会改变？','速度发生了改变|只有在折返点才能满足比例|这个位置会从到不了，变成恰好到达，再变成往返都经过',2)))
]};

// Both highlighted half-angles are interior, including only 0 < x < aperture.
const fan=(aperture,back,extra={})=>{
 const max=aperture/5*(back?2:1),time=t=>5*(back?Math.min(t,max-t):t);
 return {aperture,back,max,time,at:3,unit:'秒',param:'经过时间',stops:[aperture/5],
  given:'∠AOB＝'+aperture+'°，OP 从 OA 起每秒转 5°，到 OB'+(back?' 后立即原速转回 OA':' 停止')+'。当 OP 在角内时，OM、ON 分别平分 ∠AOP、∠POB。',
  error:t=>time(t)===0||time(t)===aperture?'此时 OP 在边上，题目只研究角内部。':'此时 ∠MOP 是 '+time(t)/2+'°，∠PON 是 '+(aperture-time(t))/2+'°。再核对倍数。',...extra}
};
books.rays={title:'旋转中的平分线',section:'6.3.2',tag:'动角、不变量与往返',train:15,old:19,preview:[2,14],steps:[
 Q('第 8 秒，∠MOP 和 ∠PON 各是多少？','让 OP 转动八秒。|OP 扫过的角是四十度，剩下的角怎么求？|两条平分线各分自己所在的角。','八秒转过四十度，右侧的一半是二十度。剩下八十度，另一半是四十度。','∠MOP＝40°÷2＝20°，∠PON＝80°÷2＝40°',fan(120,false,{...opt('40° 和 80°|20° 和 60°|20° 和 40°',2),show:8,errors:['算出了原来的角，还差平分这一步。','ON 只平分剩下的角，不能把整个角对半分。']})),
 Q('OP 在角内转动，∠MON 怎样变？','先找出夹在 OM 与 ON 之间的射线。|∠MON 由哪两个半角拼成？|把这两个半角都加倍，恰好拼成整个角。','一个半角增大多少，另一个就减小多少。两个半角相加，始终是整角的一半。','2∠MON＝∠AOP＋∠POB＝120°',fan(120,false,{...opt('恒为 60°|一直增大|先增后减',0),show:11,...reason('把 OP 移到靠近 OA 的地方。此时左右两角还一样大吗？','哪个等式对每个内部位置都成立？','∠MOP＝∠PON|2∠MON＝∠AOP＋∠POB|∠AOP＝∠POB',1)})),
 Q('转到什么时候，∠MOP 恰好是 ∠PON 的 2 倍？','别把要比较的两个角认反。|两个半角合起来是多少度？|把较小角看成一份，六十度被分成三份。再还原 OP 转过的角。','一份二十度，靠近 M 的半角是四十度。OP 转过的是它的两倍，共八十度。每秒五度，正好十六秒。','∠MOP＝40°，∠AOP＝80°，t＝16 秒',fan(120,false,{target:[16],...reason('每秒五度说的是哪条射线？从它的起点开始看。','求时间时为什么要用 80° 除以角速度？','OP 实际扫过 ∠AOP|OP 实际扫过 ∠MON|两个平分线的速度相加',0)})),
 Q('增加返程。什么时候 ∠MOP 是 ∠PON 的 2 倍？','所需的角度位置变了吗？|OP 碰到 OB 后会经过哪些旧位置？|从回到 OA 的时刻往前数。','转到八十度仍需十六秒。来回共四十八秒。回程经过这个位置后还需十六秒，因而在第三十二秒也满足。','16 秒、48 − 16＝32 秒',fan(120,true,{target:[16,32],miss:'转过去和转回来，都要检查同一个角度。'})),
 Q('整角改为 100°。∠MOP 和 ∠PON 中，一个是另一个的 4 倍。找全时刻。','题目指定哪个角更大了吗？|半角之和是五十度。分成五份后，两角各占几份？|先列出 OP 扫过的角，再把每个位置放回往返过程。','两角分别是十度和四十度，谁大都可以。所以 OP 的位置是二十度或八十度，去程四秒和十六秒，返程用四十秒分别减去它们。','去程 4、16 秒，返程 24、36 秒',fan(100,true,{target:[4,16,24,36],miss:'核对谁是四倍，再看去程、回程是否都经过。',...reason('只把两角的大小调换一次，还能保证所有时刻都查过了吗？','怎样说明没有漏解？','只查 ∠MOP 较大的位置|只查转到 OB 前的位置|两种大小次序分别求位置，再逐段查经过时刻',2)}))
]};
window.CapMath={books,motion,clocks};
})();
