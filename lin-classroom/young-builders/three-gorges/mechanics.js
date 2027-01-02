/* 全部质量以吨计算。以达到标准水深的空承船厢作为零点。
   进入和离开的中间帧只作守恒演示，结算读数取动作完成后的静止状态。 */
const LiftModel = (() => {
  const BASE = 15500, RISE = 113, ORDER = 24, DRAIN = 9;
  const clamp = (x,lo=0,hi=1) => Math.max(lo,Math.min(hi,x));
  const fmt = n => Math.round(n).toLocaleString('en-US');
  const signed = n => (n>0?'＋':n<0?'−':'')+fmt(Math.abs(n));
  const create = (ship=2000,box=1,plan=false,split=12) => ({
    ship,box:plan?ORDER:box,plan,split,entry:0,on:0,late:0,gate:0,pump:0,
    height:0,exit:0,upgate:0,hook:0,liftCable:0,parcel:plan?split:box,hoisting:false,
    progress:0,phase:plan?'design':'start',running:'',order:'',paused:false
  });
  function measure(s,fraction=s.entry-s.exit){
    // 先夹取驶入或驶出时位于箱体内的部分，再按同一读数扣掉排出的水。
    const present=clamp(fraction);
    const mass=Math.round(present*(s.ship+s.on));
    const locked=Math.round(s.late-s.pump);
    const water=locked-mass;
    const delta=mass+water;
    return {mass,water,delta,total:BASE+delta};
  }
  function result(s){
    // 抽水前的两种结果要分开保存，不能用调平以后的读数覆盖。
    const early=s.box-s.late;
    return {ship:s.ship,box:s.box,early,late:s.late,plan:s.plan,order:s.order,
        water:-(s.ship+early),delta:s.late,pump:s.pump};
  }
  function pair(log,s){
    const match=log.filter(j=>!j.plan&&j.ship===s.ship&&j.box===s.box);
    return [match.find(j=>j.order==='open'),match.find(j=>j.order==='closed')];
  }
  function ready(s){
    return s.entry===1&&s.gate===1&&s.on===s.box&&measure(s).delta===0&&s.height===0&&s.exit===0;
  }
  return {create,measure,result,pair,ready,fmt,signed,clamp,BASE,RISE,ORDER,DRAIN};
})();
if(typeof module!=='undefined')module.exports=LiftModel;
