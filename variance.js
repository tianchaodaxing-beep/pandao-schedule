(function(root,P){
"use strict";
const day=86400000, delta=(a,b)=>(Date.parse(a)-Date.parse(b))/day;
const shift=(a,n)=>new Date(Date.parse(a)+n*day).toISOString().slice(0,10);
function check(ok,msg="排程存档格式不正确"){if(!ok)throw Error(msg)}
function lock(rows,settings){
 const baseline=structuredClone({rows,settings});
 const {start,skip,off,target}=settings;
 check(typeof skip==="boolean" && Array.isArray(off));
 const plan=P.schedule(rows,start,skip,off);
 if(target) P.date(target);
 else baseline.settings.target=plan.finish;
 return {version:2,baseline,asOf:plan.start,weekly:false,
 actual:rows.map(()=>({progress:null,delay:0,cut:0}))};
}
function forecast(state){
 const {version,baseline:{rows,settings:{start,skip,off,target}},actual,asOf,weekly}=state;
 check(version===2&&typeof weekly==="boolean"&&typeof skip==="boolean"&&Array.isArray(actual)&&actual.length===rows.length);
 P.date(target);P.date(asOf);
 const plan=P.schedule(rows,start,skip,off);
 const byId=new Map(), changed=Array(rows.length);
 // Workday offsets let parallel branches consume their own slack before a join moves.
 let elapsed=0;
 const holidays=new Set(off),end=P.date(asOf);
 for(let n=P.date(start);n<=end;n+=day){
   const t=new Date(n);
   if((!skip||![0,6].includes(t.getUTCDay()))&&!holidays.has(t.toISOString().slice(0,10)))elapsed++;
 }
 for(const [i,t] of [...plan.details.entries()].sort((a,b)=>a[1].offset-b[1].offset)){
   const {progress,delay,cut}=actual[i];
   check([delay,cut].every(x=>Number.isInteger(x)&&x>=0)&&(progress===null||Number.isFinite(progress)&&progress>=0&&progress<=100),"请核对进度和天数");
   const begin=Math.max(0,...P.splitDependencies(t.dependencies).map(id=>byId.get(id)));
   check(!progress||begin<elapsed,t.title+" 尚未开工，请核对进度日期和前置任务");
   const spent=Math.max(0,elapsed-begin);
   const remaining=Math.ceil(t.duration*(100-progress)/100);
   const length=progress===100?Math.min(spent,t.duration+delay):
     Math.max(t.duration+delay,progress===null?0:spent+remaining);
   const maxCut=progress===100?0:Math.max(0,length-(progress===null?0:spent)-1);
   check(cut<=maxCut,t.title+" 最多可压缩 "+maxCut+" 天，请先重置赶工");
   changed[i]={...t,duration:length-cut,maxCut};
   byId.set(t.id,begin+length-cut);
 }
 const run=P.scheduleAnalysis(changed,start,skip,off,target);
 const details=run.details.map((t,i)=>({...t,base:plan.details[i],...actual[i],maxCut:changed[i].maxCut,
   impact:t.offset>plan.details[i].offset,slip:delta(t.finish,plan.details[i].finish)}));
 return {plan,run,details,asOf,target,late:delta(run.finish,target),variance:delta(run.finish,plan.finish),
   affected:details.filter(t=>t.impact),critical:details.filter(t=>t.critical)};
}
function count(days,date){
 let lo=0,hi=days.length;
 while(lo<hi){const mid=(lo+hi)>>1;if(days[mid]<=date)lo=mid+1;else hi=mid}
 return lo;
}
function point(v,date){
 const p=count(v.plan.workdays,date),a=count(v.run.workdays,date),cutoff=count(v.run.workdays,v.asOf);
 let plan=0,actual=0,total=0;
 const blocked=[];
 for(const t of v.details){
   const weight=t.base.duration;
   total+=weight;
   const expected=Math.min(weight,Math.max(0,p-t.base.offset));
   plan+=expected;
   const age=Math.min(t.duration,Math.max(0,a-t.offset)),spent=Math.min(t.duration,Math.max(0,cutoff-t.offset));
   let fraction=Math.min(1,age/t.duration);
   if(t.progress!==null){
     const done=t.progress/100;
     fraction=age<=spent?done*age/Math.max(1,spent):done+(1-done)*(age-spent)/Math.max(1,t.duration-spent);
   }
   actual+=weight*fraction;
   if(expected>weight*fraction+1e-7)blocked.push(t.title);
 }
 return {date,plan:plan*100/total,actual:actual*100/total,blocked};
}
function restore(text){const state=JSON.parse(text);forecast(state);return state}
function batch(state,rows){
 const next=structuredClone(state),seen=new Set();
 for(const row of rows){
   const id=String(row.任务编号??"").trim(),i=state.baseline.rows.findIndex(t=>String(t.id).trim()===id);
   check(i>=0&&!seen.has(id),"编号不存在或重复："+id);seen.add(id);
   let found=false;
   for(const [key,name] of [["progress","实际进度"],["delay","延期天数"]]){
     const raw=String(row[name]??row[name+"%"]??"").trim();
     if(!raw)continue;
     const value=key==="progress"?raw.replace(/%$/,""):raw;
     check(/^\d+(\.\d+)?$/.test(value),"无效的"+name);
     next.actual[i][key]=Number(value);found=true;
   }
   check(found,"请填写实际进度或延期天数");
 }
 forecast(next);return next;
}
const api={lock,forecast,point,restore,batch,shift,delta};
if(typeof module==="object")module.exports=api;else root.Variance=api;
})(globalThis,typeof module==="object"?require("./planning.js"):Planning);


