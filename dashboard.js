(()=>{
"use strict";
const U=Pandao,{h}=U,V=Variance,$=id=>document.getElementById(id);
const templates={
 "春季新品备货":[["A","确认规格",3],["B","样品打样",6,"A"],["C","包装设计",5,"A"],["D","材料采购",7,"B"],["E","包装印刷",5,"B,C"],["F","批量生产",8,"D"],["G","抽检装箱",3,"E,F"],["H","发运入仓",5,"G"],["I","到货验收",2,"H"]],
 "跨境新品上架":[["S1","选品定款",3],["S2","打样确认",5,"S1"],["S3","包装设计",4,"S1"],["S4","大货生产",12,"S2,S3"],["S5","头程运输",7,"S4"],["S6","上架与首单",3,"S5"]],
 "大促备货":[["K1","活动排期确认",2],["K2","库存盘点",2,"K1"],["K3","备货下单",3,"K2"],["K4","入库与质检",4,"K3"],["K5","页面与广告",3,"K1"],["K6","活动上线",1,"K4,K5"]],
 "项目交付":[["D1","需求确认",1],["D2","资料收集",2,"D1"],["D3","页面制作",4,"D2"],["D4","内部复核",2,"D3"],["D5","客户确认",2,"D4"],["D6","交付归档",1,"D5"]]
};
const rowsFor=name=>templates[name].map(([id,title,duration,dependencies=""])=>({id,title,duration,dependencies}));
let state=V.lock(rowsFor("春季新品备货"),{start:"2027-03-01",skip:false,off:[]});
state.asOf="2027-03-14";
[100,100,100,35,60].forEach((n,i)=>state.actual[i].progress=n);
state.actual[3].delay=5;
state.actual[4].delay=2;
let v,selected=3,timer;
$("brand").prepend(U.panda("mascot"));
const dialog=document.querySelector("dialog");
function notify(msg){
 if(dialog.open){$("error").textContent=msg;return}
 const out=document.querySelector("output");out.textContent=msg;out.hidden=false;
 clearTimeout(timer);timer=setTimeout(()=>out.hidden=true,4000);
}
function commit(next,index=selected){
 try{v=V.forecast(next)}catch(e){notify(e.message);render();return false}
 state=next;selected=index;render();return true;
}
function update(i,key,n){
 const next=structuredClone(state);next.actual[i][key]=n;
 commit(next,i);
}
function table(headers,rows){
 return h("div",{class:"scroll"},h("table",{},[h("thead",{},h("tr",{},headers.map(text=>h("th",{text})))),h("tbody",{},rows.map(row=>h("tr",{},row.map(value=>h("td",{},value)))))]));
}
const short=d=>d.slice(5).replace("-","/"),signed=n=>n>0?"+"+n:String(n);
const tone=n=>n>0?"red":"ok";
function render(){
 const {plan,run,late,affected,critical,details,target,asOf}=v;
 const current=V.point(v,asOf);
 $("dates").textContent="原计划 "+plan.start+" 至 "+plan.finish+"　·　目标交付 "+target;
 const cards=[
 ["原计划 → 预测完工",short(plan.finish)+" → "+short(run.finish),"较原计划 "+signed(v.variance)+" 天","blue"],
 ["总延期天数",Math.max(0,late)+" 天",late>0?"超过目标交付日":late===0?"预计按时交付":"提前 "+(-late)+" 天",tone(late)],
 ["受波及下游任务",affected.length+" 项","共 "+details.length+" 项任务",""],
 ["关键路径任务",critical.length+" 项","预计工期 "+run.duration+" 个工作日",""]];
 const icons=["M4 6H20V20H4ZM8 3V8M16 3V8M4 11H20","M12 3A9 9 0 1 0 12.01 3M12 7V12L16 15","M4 4H10V10H4ZM14 14H20V20H14ZM7 10V17H14","M3 18H9V12H15V6H21M16 3L21 6L18 10"];
 $("cards").replaceChildren(...cards.map(([label,value,note,cls],i)=>{
 const icon=h("i");icon.innerHTML='<svg viewBox="0 0 24 24"><path d="'+icons[i]+'"/></svg>';
 return h("article",{class:cls},[icon,label,h("strong",{text:value}),h("small",{text:note})])}));
 $("asof").value=asOf;
 $("reading").textContent="截至 "+asOf+"　　计划 "+current.plan.toFixed(1)+"%　　实际与估算 "+current.actual.toFixed(1)+"%";
 $("daily").classList.toggle("active",!state.weekly);$("weekly").classList.toggle("active",state.weekly);
 drawCurve(v,state.weekly);
 $("pick").replaceChildren(...details.map((t,i)=>h("option",{value:i,text:t.id+" · "+t.title+(t.cut?"　−"+t.cut+" 天":"")})));
 $("pick").value=selected;
 const task=details[selected];
 $("slider").max=task.maxCut;$("slider").value=task.cut;$("slider").disabled=!task.maxCut;
 $("cut").textContent=task.cut+" 天";$("limit").textContent=task.maxCut+" 天";
 const raw=structuredClone(state);raw.actual.forEach(t=>t.cut=0);
 const gain=V.delta(V.forecast(raw).run.finish,run.finish);
 $("result").replaceChildren(h("small",{text:"预计交付　"+run.finish}),h("strong",{class:tone(late),text:late>0?"仍需追回 "+late+" 天":late===0?"可按时交付":"可提前 "+(-late)+" 天"}),h("small",{text:"比不赶工提前 "+gain+" 天"}));
 $("count").textContent=affected.length+" 项任务推迟开工";
 const span=t=>t.start+" → "+t.finish;
 $("list").replaceChildren(affected.length?table(["受影响任务","前置任务","原计划起止日","预测起止日","开工推迟","完工偏差"],affected.map(t=>[t.title,t.dependencies,span(t.base),span(t),V.delta(t.start,t.base.start)+" 天",signed(t.slip)+" 天"])):h("p",{text:"暂无下游任务推迟开工"}));
 $("table").replaceChildren(table(["任务编号","任务名称","实际进度 %","延期天数","赶工天数","原计划完工","预测完工","偏差天数","工期分布"],details.map((t,i)=>{
 const field=(key,max)=>h("input",{type:"number",min:0,max,step:key==="progress"?"any":1,placeholder:"—",value:t[key],"aria-label":t.id+(key==="progress"?" 实际进度":" 延期天数"),onchange:e=>update(i,key,e.target.value===""&&key==="progress"?null:Number(e.target.value))});
 return [t.id,t.title+(t.critical?" · 关键":""),field("progress",100),field("delay",365),h("button",{text:t.cut+" 天",onclick:()=>{selected=i;render();$("simulation").scrollIntoView({block:"center"})}}),t.base.finish,t.finish,signed(t.slip),h("div",{class:"track"},h("div",{style:"margin-left:"+100*t.offset/run.duration+"%;width:"+100*t.duration/run.duration+"%"}))];
 })));
}
$("pick").onchange=e=>{selected=+e.target.value;render()};
$("slider").oninput=e=>update(selected,"cut",+e.target.value);
$("reset").onclick=()=>{const next=structuredClone(state);next.actual.forEach(r=>r.cut=0);commit(next)};
$("asof").onchange=e=>commit({...state,asOf:e.target.value});
for(const id of ["weekly","daily"])$(id).onclick=()=>commit({...state,weekly:id==="weekly"});
$("print").onclick=()=>window.print();
$("save").onclick=()=>U.download("排程.json",JSON.stringify({...state,selected},null,2),"application/json");
function upload(accept,callback){
 const input=$("file");input.accept=accept;input.value="";
 input.onchange=async()=>{try{const file=input.files[0];if(file)await callback(file)}catch(e){notify(e.message)}};
 input.click();
}
$("restore").onclick=()=>upload(".json",async f=>{
 const next=V.restore(await f.text());
 const i=next.selected;delete next.selected;
 if(commit(next,Number.isInteger(i)&&i>=0&&i<next.actual.length?i:0))notify("已还原排程");
});
$("import").onclick=()=>upload(".xlsx,.csv",async f=>commit(V.batch(state,(await U.readRows(f)).rows)));
$("copy").onclick=async()=>{try{await U.copyText(Planning.formatScheduleBrief(v.run));notify("已复制排期摘要")}catch(e){notify(e.message)}};
const exportsFor=()=>v.details.map(t=>({任务编号:t.id,任务名称:t.title,前置任务:t.dependencies,工作天数:t.base.duration,进度日期:v.asOf,实际进度:t.progress??"",延期天数:t.delay,赶工天数:t.cut,原计划开始:t.base.start,原计划完成:t.base.finish,预测开始:t.start,预测完成:t.finish,完工偏差天数:t.slip,目标交付:v.target,关键任务:t.critical?"是":"否",受波及:t.impact?"是":"否",可延后工作天数:t.slack}));
$("excel").onclick=()=>U.exportRows("排程偏差",exportsFor());
$("csv").onclick=()=>{
 const rows=exportsFor(),quote=x=>'"'+String(U.safeCell(x)).replaceAll('"','""')+'"';
 U.download("排程偏差.csv","\uFEFF"+[Object.keys(rows[0]),...rows.map(Object.values)].map(r=>r.map(quote).join(",")).join("\r\n"),"text/csv;charset=utf-8");
};
let draft;
function editRows(){
 $("draft").replaceChildren(table(["任务编号","任务名称","工作天数","前置任务",""],draft.map((t,i)=>[
 ...["id","title","duration","dependencies"].map(key=>h("input",{"aria-label":key+(i+1),value:t[key],oninput:e=>t[key]=e.target.value})),
 h("button",{text:"移除",onclick:()=>{draft.splice(i,1);editRows()}})
 ])));
}
$("preset").append(h("option",{text:"载入模板",value:""}),...Object.keys(templates).map(text=>h("option",{text})));
$("preset").onchange=e=>{if(e.target.value){draft=rowsFor(e.target.value);editRows();e.target.value=""}};
$("edit").onclick=()=>{
 const {rows,settings}=state.baseline;draft=structuredClone(rows);
 for(const k of ["start","target","off"])$(k).value=settings[k];
 $("skip").checked=settings.skip;$("error").textContent="";editRows();dialog.showModal();
};
$("close").onclick=()=>dialog.close();
$("add").onclick=()=>{draft.push({duration:1});editRows();$("draft").lastChild.scrollIntoView({block:"end"})};
$("load").onclick=()=>upload(".xlsx,.csv",async f=>{
 draft=(await U.readRows(f)).rows.map(r=>({id:r.任务编号,title:r.任务名称,duration:r.工作天数,dependencies:r.前置任务||""}));editRows();
});
$("lock").onclick=()=>{
 try{
 const next=V.lock(draft,{start:$("start").value,target:$("target").value,skip:$("skip").checked,off:$("off").value.split(/[，,;；\s]+/).filter(Boolean)});
 if(commit(next,0)){dialog.close();notify("原计划基线已保存")}
 }catch(e){notify(e.message)}
};
commit(state);
new ResizeObserver(()=>drawCurve(v,state.weekly)).observe($("plot"));
})();
