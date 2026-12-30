function drawCurve(v,weekly){
 const {point,shift,delta}=Variance;
 const plot=document.querySelector("#plot"),svg=plot.firstElementChild,tip=plot.lastElementChild;
 const w=plot.clientWidth,h=plot.clientHeight,L=42,R=w-16,B=h-32,T=34;
 const first=[shift(v.plan.start,-1),v.target].sort()[0],last=[v.plan.finish,v.run.finish,v.target].sort().pop();
 const days=delta(last,first),x=i=>L+(R-L)*i/days,y=n=>B-(B-T)*n/100;
 const at=i=>point(v,shift(first,i));
 const step=(weekly?7:1)*Math.max(1,Math.ceil(days/((weekly?7:1)*1500)));
 const indices=new Set([0,days,...[v.plan.finish,v.run.finish,v.target,v.asOf].map(d=>delta(d,first)).filter(i=>i>0&&i<days)]);
 for(let i=0;i<days;i+=step)indices.add(i);
 const data=[...indices].sort((a,b)=>a-b).map(i=>({...at(i),x:x(i)}));
 const coord=(p,k)=>p.x+','+y(p[k]);
 const path=k=>data.map(p=>coord(p,k)).join(' ');
 svg.setAttribute('viewBox',[0,0,w,h].join(' '));
 let body='<defs><linearGradient id="wash" x2="0" y2="1"><stop stop-color="#245dff" stop-opacity=".16"/><stop offset="1" stop-color="#245dff" stop-opacity=".01"/></linearGradient></defs>';
 for(let a=0;a<=100;a+=25)body+='<path stroke="#e6ecf5" stroke-dasharray="4 4" d="M'+L+' '+y(a)+'H'+R+'"/><text x="0" y="'+(y(a)+4)+'">'+a+'%</text>';
 const n=Math.max(1,Math.min(days,Math.floor((R-L)/72)));
 for(let j=0;j<=n;j++){
   const i=Math.round(days*j/n);
   body+='<text text-anchor="middle" x="'+x(i)+'" y="'+(h-6)+'">'+shift(first,i).slice(5)+'</text>';
 }
 const tx=x(delta(v.target,first));
 body+='<polygon fill="url(#wash)" points="'+L+','+B+' '+path("actual")+' '+R+','+B+'"/>';
 body+='<polygon fill="#ff6378" opacity=".22" points="'+path("plan")+' '+data.slice().reverse().map(p=>p.x+','+y(Math.min(p.plan,p.actual))).join(' ')+'"/>';
 body+='<path stroke="#e54b62" stroke-dasharray="5 4" d="M'+tx+' '+(T-7)+'V'+B+'"/><text style="fill:#ce3652" x="'+Math.max(55,Math.min(w-56,tx))+'" y="15" text-anchor="middle">目标 '+v.target.slice(5)+'</text>';
 for(const k of ["plan","actual"]){
   const color=k==="plan"?"#8b9aba":"#235cff";
   body+='<polyline points="'+path(k)+'" stroke="'+color+'" stroke-width="3" stroke-linejoin="round" fill="none" '+(k==="plan"?'stroke-dasharray="6 5"':'')+'/>';
   data.forEach((p,i)=>{if(i%Math.ceil(data.length/10)===0||i===data.length-1)body+='<circle cx="'+p.x+'" cy="'+y(p[k])+'" r="3.7" fill="white" stroke="'+color+'" stroke-width="2"/>'});
 }
 svg.innerHTML=body+'<g></g>';tip.hidden=true;
 const g=svg.lastElementChild;
 plot.onpointermove=plot.onpointerdown=e=>{
   const px=e.clientX-plot.getBoundingClientRect().left;
   const i=Math.max(0,Math.min(days,Math.round((px-L)*days/(R-L))));
   const p=at(i),cx=x(i),cy=y(p.actual);
   g.innerHTML='<path d="M'+cx+' '+T+'V'+B+'M'+L+' '+cy+'H'+R+'" stroke="#6078ac" stroke-dasharray="3 3"/><circle cx="'+cx+'" cy="'+cy+'" r="5" fill="#235cff" stroke="white"/>';
   tip.textContent=p.date+'\n原计划　'+p.plan.toFixed(1)+'%\n'+(p.date>v.asOf?'预测':'实际估算')+'　'+p.actual.toFixed(1)+'%\n偏差　'+(p.actual-p.plan).toFixed(1)+' 个百分点\n受阻　'+(p.blocked.slice(0,3).join('、')||'无')+(p.blocked.length>3?' 等 '+p.blocked.length+' 项':'');
   tip.hidden=false;tip.style.left=Math.max(0,Math.min(w-tip.offsetWidth,cx>w/2?cx-tip.offsetWidth-14:cx+14))+'px';
   tip.style.top=(cy>B/2?12:Math.max(0,B-tip.offsetHeight))+'px';
 };
 plot.onpointerleave=()=>{g.replaceChildren();tip.hidden=true};
}
