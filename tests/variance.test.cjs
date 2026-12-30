const test=require("node:test"),assert=require("node:assert/strict"),V=require("../variance.js");
const rows=[{id:"A",title:"准备",duration:2},{id:"B",title:"制作",duration:4,dependencies:"A"},{id:"C",title:"包装",duration:2,dependencies:"A"},{id:"D",title:"完工",duration:1,dependencies:"B,C"}];
const settings={start:"2027-03-01",skip:false,off:[]};
const fresh=()=>V.lock(rows,settings);
test("锁定计划时复制任务和日历",()=>{
 const source=structuredClone(rows),opts=structuredClone(settings),s=V.lock(source,opts);
 source[0].duration=10;opts.off.push(settings.start);
 assert.equal(V.forecast(s).plan.finish,"2027-03-07");
});
test("逆序依赖链传导且跳过周末和休息日",()=>{
 const s=V.lock([...rows].reverse(),{...settings,skip:true,off:["2027-03-08"]});
 s.actual[3].delay=3;const v=V.forecast(s);
 assert.equal(v.details[0].start,"2027-03-15");assert.equal(v.details[2].start,"2027-03-09");
});
test("两条路径汇合只统计一次，独立支路不计入",()=>{
 const s=fresh();s.actual[0].delay=3;
 assert.deepEqual(V.forecast(s).affected.map(t=>t.id),["B","C","D"]);
 s.actual[0].delay=0;s.actual[2].delay=2;
 assert.equal(V.forecast(s).affected.length,0);
 s.actual[2].delay=3;assert.equal(V.forecast(s).affected.length,1);
});
test("关键任务赶工追回交付日，至少保留一天",()=>{
 const s=fresh();s.actual[1].delay=3;
 assert.equal(V.forecast(s).late,3);s.actual[1].cut=3;
 assert.equal(V.forecast(s).late,0);s.actual[1].cut=7;assert.throws(()=>V.forecast(s));
});
test("JSON 还原基线、进度、压缩和粒度，拒绝错误版本",()=>{
 const s=fresh();s.weekly=true;s.actual[1].cut=1;s.actual[0].delay=3;
 assert.deepEqual(V.restore(JSON.stringify(s)),s);s.version=7;assert.throws(()=>V.restore(JSON.stringify(s)));
});
test("离线首屏零外链和零多余备注",()=>{
 for(const name of ["index.html","dashboard.css","dashboard.js","variance.js","chart.js"])
 assert.doesNotMatch(require("node:fs").readFileSync(require("node:path").join(__dirname,"..",name),"utf8"),/https?:|@import|演示数据|内容由|AI 生成|假设示例|仔细甄别/);
});
test("进度落后顺延，累计进度单调且不超过百分之百",()=>{
 const s=fresh();s.asOf="2027-03-02";s.actual[0].progress=25;
 const v=V.forecast(s);assert.equal(v.late,2);assert.equal(V.point(v,s.asOf).actual,100*0.5/9);
 let prior=0;
 for(let i=0;i<30;i++){const n=V.point(v,V.shift(s.asOf,i)).actual;assert.ok(n>=prior&&n<=100);prior=n}
 assert.equal(prior,100);
});
test("批量导入失败时原数据保持不变",()=>{
 const s=fresh();const row={任务编号:"A",延期天数:"3"};
 assert.equal(V.forecast(V.batch(s,[row])).late,3);
 assert.throws(()=>V.batch(s,[row,row]));assert.throws(()=>V.batch(s,[{任务编号:"X",延期天数:2}]));
 assert.deepEqual(s,fresh());
});
