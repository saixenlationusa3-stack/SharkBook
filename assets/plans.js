'use strict';
let ranked=[];
function rankCategories(){
 ranked=[0,1].map(t=>{
   const counts=new Map(),last=new Map();
   recent.forEach((r,i)=>{
     if(r.type!==t)return;
     counts.set(r.category,1+(counts.get(r.category)||0));
     if(!last.has(r.category))last.set(r.category,i);
   });
   cats[t]=Array.from(new Set([...Object.keys(categoryGroups[t]),...counts.keys()]));
   return cats[t].map((c,i)=>i).sort((a,b)=>{
     const x=cats[t][a],y=cats[t][b];
     return (counts.get(y)||0)-(counts.get(x)||0)||(last.get(x)-last.get(y))||a-b;
   });
 });
}
function categoryPages(t,index){
 const list=ranked[t].slice(),host=$('#cats');
 list.splice(11,0,cats[t].length);
 const pages=Math.ceil(list.length/12),sections=[];
 for(let i=0;i<pages;i++){
   const buttons=list.slice(i*12,i*12+12).map(j=>catButton(t,j,false)).join('');
   sections.push(`<div class="catPage">${buttons}</div>`);
 }
 $('[data-act="allCats"]').innerHTML='全部分类 · '+cats[t].length+icon('right',16);
 host.innerHTML=sections.join('');
 $('#pageDots').innerHTML=sections.map((_,i)=>button('catPage:'+i,'<i></i>','','第 '+(i+1)+' 页')).join('');
 const update=()=>{
   const page=Math.round(host.scrollLeft/host.clientWidth);
   document.querySelectorAll('#pageDots button').forEach((b,i)=>b.classList.toggle('active',i===page));
 };
 host.onscroll=update;
 host.scrollLeft=host.clientWidth*Math.floor(list.indexOf(index)/12);
 update();
}
function preferences(){return JSON.parse(Ledger.reminder())}
function plan(op){
 const error=Ledger.plan(JSON.stringify(op));
 check(!error,error);
}
function clockLabel(mins){return two(Math.floor(mins/60))+':'+two(mins%60)}
function reminderRow(){
 const s=preferences(), active=s.daily.filter(r=>r.enabled);
 const status=!active.length?'未开启':!s.allowed?'通知已关闭':active.map(r=>clockLabel(r.minutes)).join(' / ');
 const count=s.fixed.filter(x=>x.enabled).length;
 const fixed=count?count+' 项已开启':'添加提醒';
 return button('remind',bubble('bell')+'<b>定时提醒</b><small>'+status+'</small>'+icon('right',17),'row')+
   button('fixed',bubble('calendar','blue')+'<b>每月固定支出</b><small>'+fixed+'</small>'+icon('right',17),'row');
}
function switches(act,id,on,title){
 return `<button type="button" data-act="${act}" role="switch" id="${id}" aria-label="${esc(title)}" aria-checked="${on}" class="switch"><i></i></button>`;
}
function timeSelect(m,slot=''){
 const fields=(count,sel)=>Array.from({length:count},(_,i)=>`<option value="${i}" ${i===sel?'selected':''}>${two(i)}</option>`).join('');
 return `<div class="clock"><select aria-label="小时" id="hour${slot}">${fields(24,Math.floor(m/60))}</select><b>:</b><select aria-label="分钟" id="minute${slot}">${fields(60,m%60)}</select></div>`;
}
function isOn(s=''){return $('#enable'+s).getAttribute('aria-checked')==='true'}
function readTime(s=''){return Number(valueOf('hour'+s))*60+Number(valueOf('minute'+s))}
function bindClock(slot=''){
 $('#hour'+slot).onchange=$('#minute'+slot).onchange=()=>{
  $('#enable'+slot).setAttribute('aria-checked','true');syncReminder()
 };
}
function reminderEditor(){
 const r=preferences();
 const slots=r.daily.map((d,i)=>{
    const s=i?'2':'', title=i?'提醒二':'提醒一';
    return `<div class="dailySlot"><div class="spread"><b>${title}</b>${switches('toggleRemind'+(i?':2':''),'enable'+s,d.enabled,title)}</div>${timeSelect(d.minutes,s)}</div>`;
 }).join('');
 sheet('定时提醒',`<p class="tip">每天按手机当地时间提醒，两个时间可分别开启。</p>${slots}
   <div id="remindStatus"></div>${button('testReminder',icon('bell',17)+'发送测试通知','testBtn')}${button('saveReminder','保存','primary full')}`);
 bindClock();bindClock('2');syncReminder();
}
function syncReminder(){
 const status=$('#remindStatus');if(!status)return;
 const r=preferences(),fixed=!$('#enable2'),allowed=fixed?r.fixedAllowed:r.allowed;
 const on=$('#enable')?isOn()||(!fixed&&isOn('2')):r.fixed.some(f=>f.enabled);
 let info='';
 if(!allowed)info=`<p>请允许系统通知，以便在后台收到提醒。${button('notifSettings','通知设置','link')}</p>`;
 if(!r.exact&&on)info+=`<p>系统可能延后提醒。${button('exactSettings','允许准时提醒','link')}</p>`;
 status.innerHTML=info;
 document.querySelectorAll('.dailySlot').forEach((div,i)=>div.classList.toggle('off',!isOn(i?'2':'')));
}
function reminderChanged(msg){
 if(page===4||page===0)draw();
 syncReminder();
 if(msg)notify(msg);
}
function openFromReminder(){
 if(!cover.hidden||!$('#picker').hidden){
   notify('当前内容已保留，完成后可点「记一笔」');return;
 }
 month=day().slice(0,7);navigate(0);bill();
}
function getFixed(id){return preferences().fixed.find(f=>f.id===id)}
function fixedList(){
 const items=preferences().fixed;
 const rows=items.map(f=>{
   const moneyText=f.amount?' · '+money(f.amount):' · 到时填写金额';
   return `<div class="fixedItem">
     <div class="spread">${button('editFixed:'+f.id,bubble(catIcon[f.category],'blue')+`<span class="desc"><b>${esc(f.name)}</b><small>每月 ${f.day} 日 · ${clockLabel(f.minutes)}</small></span>`,'fixedMain')}
     ${switches('toggleFixed:'+f.id,'active'+f.id,f.enabled,f.name)}</div>
     <div class="spread"><small>${esc(f.category)}${moneyText}</small>
       <div>${button('editFixed:'+f.id,icon('edit',17),'round','编辑') }${button('delFixed:'+f.id,icon('trash',17),'round remove','删除')}</div>
     </div>
     ${f.enabled&&f.due?button('due:'+f.id,'待填写 · '+f.due+icon('right',16),'light full'):''}
   </div>`;
 }).join('');
 sheet('每月固定支出',`<div id="fixedList"><p class="tip">到期提醒你填写金额，确认后才会记账。</p>
   ${rows||'<div class="noneFixed">'+bubble('calendar','blue')+'<b>还没有固定支出提醒</b><small>可添加房租、水电费、物业费等</small></div>'}
   <div id="remindStatus"></div>${button('editFixed:0',icon('plus',19)+'添加固定支出','primary full')}</div>`);
 syncReminder();
}
function fixedEditor(id){
 const f=id?getFixed(id):{id:0,enabled:true,name:'房租',category:'住房',day:1,minutes:540,amount:0};
 const categories=Array.from(new Set([f.category,...cats[0]]));
 sheet(id?'编辑固定支出':'添加固定支出',`<div class="spread remindSwitch"><b>每月提醒</b>${switches('toggleRemind','enable',f.enabled,'每月提醒')}</div>
   <div class="grid">${input('fixedName','支出名称',f.name,'如 房租','text',40)}
   ${select('fixedCat','支出分类',categories.map((c,i)=>[i,c]),0)}</div>
   ${input('fixedAmount','预填金额（元，可选）',f.amount?fmt(f.amount):'','留空，到期再填写','decimal')}
   <div class="fixedTime"><small>每月提醒时间</small><div>
   <select aria-label="每月几日" id="fixedDay">${Array.from({length:31},(_,i)=>`<option value="${i+1}" ${i+1===f.day?'selected':''}>${i+1} 日</option>`).join('')}</select>
   ${timeSelect(f.minutes)}</div></div>
   <p class="tip">当月没有所选日期时，在当月最后一天提醒。</p><div id="remindStatus"></div>
   ${button('saveFixed:'+id,'保存','primary full')}`,fixedList);
 bindClock();syncReminder();
}
function saveFixed(id){
 let name=valueOf('fixedName');check(name,'请填写支出名称');
 let category=$('#fixedCat').selectedOptions[0].textContent;
 const op={action:'save',id,name,category,enabled:isOn(),amount:parseFixed(valueOf('fixedAmount'),2,true),day:Number(valueOf('fixedDay')),minutes:readTime()};
 plan(op);draw();fixedList();notify('已保存固定支出提醒');
}
function dueItems(){return preferences().fixed.filter(f=>f.enabled&&f.due)}
function dueCards(){
 return dueItems().map(f=>button('due:'+f.id,bubble('calendar')+`<div class="desc"><b>${esc(f.name)} · 待填写</b><small>${f.due} · 每月固定支出</small></div>`+icon('right',16),'card row pending')).join('');
}
let queuedDue=0;
function scheduleQueued(){
 if(queuedDue)setTimeout(()=>{if(cover.hidden&&$('#picker').hidden)presentDue(queuedDue)},100);
}
function presentDue(id=0){
 const list=dueItems();
 let f=list.find(x=>x.id===id)||list[0];
 if(page===0||page===4)draw();
 if(!f){queuedDue=0;return}
 if(!cover.hidden||!$('#picker').hidden){
   if($('#dueForm')&&Number($('#dueForm').dataset.id)===f.id)return;
   queuedDue=f.id;
   if($('#fixedList'))fixedList();
   if(id)notify('固定支出待填写，已保留当前输入');
   return;
 }
 queuedDue=0;dueEditor(f.id);
}
function dueEditor(id){
 const f=getFixed(id);check(f&&f.enabled&&f.due,'这次提醒已处理');
 const fromList=!!$('#fixedList');
 sheet('填写固定支出',`<div id="dueForm" data-id="${id}" data-due="${f.due}">
   <div class="fixedTitle">${bubble(catIcon[f.category],'blue')}<div><h2>${esc(f.name)}</h2><small>${esc(f.category)} · ${f.due} 到期</small></div></div>
   <div class="major">${input('amount','支出金额（元）',f.amount?fmt(f.amount):'','请输入金额','decimal')}</div>
   <div class="grid">${dateField({date:f.due})}${input('note','备注',f.name,'选填','text',160)}</div>
   ${button('payFixed:'+id,'确认记入支出','primary full')}
   <div class="spread later">${button('skipFixed:'+id,'跳过本次','link')}${button('close','稍后填写','link')}</div>
   </div>`,fromList?fixedList:null);
 if(queuedDue===id)queuedDue=0;
}
function finishDue(id,save){
 const f=getFixed(id);
 check(f&&f.enabled&&f.due&&f.due===$('#dueForm').dataset.due,'该提醒已变更，请重新打开');
 if(save){
   const amount=parseFixed(valueOf('amount')),date=valueOf('date');
   check(validDate(date)&&date<=day(),'请选择今天或之前的日期');
   change({op:'add',row:{type:0,amount,date,note:valueOf('note'),category:f.category,qty:0,fee:0,account:'',kind:'',createdAt:Date.now()}});
   month=date.slice(0,7);
 }
 const err=Ledger.plan(JSON.stringify({action:'done',id,date:f.due}));
 navigate(0);notify(err?(save?'账目已保存，提醒状态更新失败':err):save?'已记入支出':'本次已跳过，下月继续提醒');
}
function planAction(id,val,n){
 switch(id){
 case 'catPage':$('#cats').scrollLeft=n*$('#cats').clientWidth;break;
 case 'remind':reminderEditor();break;
 case 'toggleRemind':{
   const b=$('#enable'+(val||''));b.setAttribute('aria-checked',String(b.getAttribute('aria-checked')!=='true'));syncReminder();break;
 }
 case 'saveReminder':{
   const daily=['','2'].map(s=>({enabled:isOn(s),minutes:readTime(s)}));
   check(!daily.every(x=>x.enabled)||daily[0].minutes!==daily[1].minutes,'两次提醒请选择不同时间');
   plan({action:'daily',daily});closeSheet();draw();notify('已保存每日提醒');break;
 }
 case 'testReminder':plan({action:'test'});break;
 case 'exactSettings':case 'notifSettings':Ledger.reminderSettings(id==='exactSettings');break;
 case 'fixed':fixedList();break;
 case 'editFixed':fixedEditor(n);break;
 case 'saveFixed':saveFixed(n);break;
 case 'toggleFixed':plan({action:'toggle',id:n,enabled:!getFixed(n).enabled});draw();fixedList();break;
 case 'delFixed':sheet('删除固定支出提醒',`<p>确定删除「${esc(getFixed(n).name)}」的每月提醒吗？已保存的账单会保留。</p>${button('removeFixed:'+n,'确认删除','danger full')}`,fixedList);break;
 case 'removeFixed':plan({action:'delete',id:n});draw();fixedList();break;
 case 'due':dueEditor(n);break;
 case 'payFixed':case 'skipFixed':finishDue(n,id==='payFixed');break;
 default:return false;
 }
 return true;
}
