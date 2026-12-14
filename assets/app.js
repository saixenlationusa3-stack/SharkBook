'use strict';
const $=s=>document.querySelector(s), app=$('#app'),cover=$('#cover');
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const names=['明细','统计','记一笔','理财','我的'];
const fmt=(v,d=2)=>{let w=String(Math.abs(v)).padStart(d+1,'0');return (v<0?'-':'')+w.slice(0,-d)+'.'+w.slice(-d)};
const units=v=>fmt(v,4).replace(/\.?0+$/,'');
const amount=v=>fmt(v).replace(/\B(?=(\d{3})+\.)/g,',');
const money=v=>(v<0?'−':'')+'¥'+amount(Math.abs(v));
const signed=v=>(v>0?'+':'')+money(v);
const tone=v=>v>0?'pos':v<0?'neg':'';
const sum=(rows,t)=>rows.reduce((s,r)=>s+(r.type===t?r.amount:0),0);
const two=n=>String(n).padStart(2,'0');
function day(d=new Date()){return d.getFullYear()+'-'+two(d.getMonth()+1)+'-'+two(d.getDate())}
const toMonth=m=>m.slice(0,4)+'年'+Number(m.slice(5,7))+'月';
const dateTitle=d=> (d===day()?'今天 · ':'')+Number(d.slice(5,7))+'月'+Number(d.slice(8))+'日  周'+'日一二三四五六'[new Date(d+'T12:00:00').getDay()];
const button=(act,html,cls='',label='')=>`<button type="button" data-act="${act}" class="${cls}" ${label?'aria-label="'+label+'"':''}>${html}</button>`;
const bubble=(name,color='')=>`<span class="bubble ${color}">${icon(name,21)}</span>`;
let page=0,month=day().slice(0,7),previousDay=day(),statType=0,invTab=0,activeKey=null,data,book,recent,tid,backup,formState,returnTo=null;
function refreshDate(){
  if(previousDay!==day()&&cover.hidden){
    if(month===previousDay.slice(0,7))month=day().slice(0,7);
    previousDay=day();draw();
  }
}
function notify(msg){
  $('#toast').textContent=msg;$('#toast').classList.add('show');clearTimeout(tid);
  tid=setTimeout(()=>$('#toast').classList.remove('show'),3100);
}
function reload(){
  data=JSON.parse(Ledger.read());book=calculate(data);recent=data.rows.slice().sort(order).reverse();rankCategories();
}
function change(op){
  let next={...data,rows:data.rows.slice()};
  if(op.op==='add')next.rows.push({...op.row,id:next.rows.reduce((s,r)=>Math.max(s,r.id),0)+1});
  if(op.op==='edit')next.rows=next.rows.map(r=>r.id===op.row.id?op.row:r);
  if(op.op==='delete')next.rows=next.rows.filter(r=>r.id!==op.id);
  if(op.op==='budget')next.budget=op.budget;
  if(op.op==='restore')next=op;
  calculate(next);
  check(Ledger.change(JSON.stringify(op)),'未能保存，请检查手机剩余空间');
  reload();
}
function sheet(title,html,back=null){
  returnTo=back;cover.hidden=false;document.body.classList.add('locked');
  cover.innerHTML=`<section class="sheet" role="dialog" aria-modal="true"><header><b>${title}</b>${button('close',icon('x'),'round','关闭')}</header>${html}</section>`;
  $('.sheet').scrollTop=0;
}
function closeSheet(){scheduleQueued();cover.hidden=true;cover.innerHTML='';document.body.classList.remove('locked');returnTo=null;backup=null}
function dismiss(){let cb=returnTo;closeSheet();if(cb)cb()}
function goBack(){
  if(!$('#picker').hidden){hidePanel();return true}
  if(!cover.hidden){dismiss();return true}
  if(activeKey){activeKey=null;draw();return true}
  if(page!==0){navigate(0);return true}
  return false;
}
function navigate(n){closeSheet();page=n;activeKey=null;draw();window.scrollTo(0,0)}
function nav(){
  $('nav').innerHTML=names.map((name,i)=>button('nav:'+i,`<span>${icon(['book','chart','plus','wallet','me'][i],i===2?28:23)}</span>${i===2&&page===3?"记买入":name}`,i===2?'add':i===page?'current':'')).join('');
}
function header(title,left='',right=''){
  return `<header class="top"><div>${left}</div><h1>${title}</h1><div>${right}</div></header>`;
}
function period(){
 return `<div class="period">${button('prev',icon('left',19),'','上个月')}${button('month',toMonth(month)+icon('down',16))}${button('next',icon('right',19),'','下个月')}</div>`;
}
function hero(title,n,fields,extra=''){
 return `<div class="hero"><div class="hint">${title}（元）</div><strong class="${String(n).length>10?'small':''}">${amount(n)}</strong>${shark}
 <div class="metrics">${fields.map(([a,b,c])=>`<div><small>${a}</small><b class="${c||''}">${amount(b)}</b></div>`).join('')}</div>${extra}</div>`;
}
function empty(title,sub,act='',label=''){
 return `<div class="empty"><div class="doodle">${shark}</div><b>${title}</b><p>${sub}</p>${act?button(act,label,'light'):''}</div>`;
}
function row(r,withDate=false){
 let invest=r.type>=2,gain=book.gains.get(r.id);
 let info=[withDate?r.date:'',invest?labels[r.type]+(r.qty?' '+units(r.qty)+' 份':''):'',r.note].filter(Boolean).join(' · ');
 let sign=['−','+','−','+','+',''][r.type],cash=r.amount+(r.type===2?r.fee:-r.fee);
 if(cash<0)sign='−';
 return button('row:'+r.id,`${bubble(invest?['up','sell','coin','chart'][r.type-2]:catIcon[r.category],r.type===1||r.type===4?'mint':invest?'blue':'')}
 <div class="desc"><b>${esc(r.category)}</b>${info?'<small>'+esc(info)+'</small>':''}</div>
 <div class="right"><b class="${r.type===1?'pos':''}">${sign}${amount(Math.abs(cash))}</b>${gain!==undefined?`<small class="${tone(gain)}">盈亏 ${signed(gain)}</small>`:''}</div>`,'row');
}
function groups(rows){
 let map=new Map();
 for(let r of rows){if(!map.has(r.date))map.set(r.date,[]);map.get(r.date).push(r)}
 return Array.from(map,([d,rs])=>`<section class="card group"><div class="groupTitle"><b>${dateTitle(d)}</b><small>${sum(rs,1)?'收 '+amount(sum(rs,1))+'　':''}${sum(rs,0)?'支 '+amount(sum(rs,0)):''}</small></div>${rs.map(r=>row(r)).join('')}</section>`).join('');
}
function budget(out){
 let b=data.budget;
 return button('budget',`<div class="spread"><b>月预算</b><small>${b?(out>b?'已超支 ':'剩余 ')+money(Math.abs(b-out)):'设置预算'} ${icon('right',14)}</small></div>${b?`<div class="track"><i style="width:${Math.min(100,out/b*100)}%;background:${out>b?'#e97155':'#ffca35'}"></i></div>`:''}`,'card budget');
}
function home(rows){
 let out=sum(rows,0),inc=sum(rows,1);
 return `<div class="yellow">${header('小鲨记账',button('month',icon('calendar'),'round','选择月份'),button('find',icon('find'),'round','搜索'))}${period()}
 ${hero('本月结余',inc-out,[['收入',inc],['支出',out]])}</div>
 <main>${dueCards()}${budget(out)}<div class="heading"><h2>收支明细</h2><small>共 ${rows.length} 笔</small></div>
 ${rows.length?groups(rows):empty('这个月还没有账单','从一杯咖啡、一顿午餐开始记录吧','nav:2','记一笔')}</main>`;
}
function stats(rows){
 let total=sum(rows,statType), map=new Map(),colors=['#ffca38','#70b8f2','#53c7ad','#fb896c','#a492ea','#f3aaca','#95c361','#ef9e40','#4e92ce','#c4bf8f','#95afb9','#7a89b7'];
 rows.filter(r=>r.type===statType).forEach(r=>map.set(r.category,(map.get(r.category)||0)+r.amount));
 let a=Array.from(map).sort((a,b)=>b[1]-a[1]),acc=0;
 let stops=a.map((x,i)=>{let start=acc;acc+=x[1]/total*100;return colors[i%12]+' '+start+'% '+acc+'%'}).join(',');
 const [year,m]=month.split('-').map(Number);
 let trend=[];
 for(let i=5;i>=0;i--){
   let dt=new Date(year,m-i-1,1);
   trend.push([dt.getMonth()+1,sum(recent.filter(r=>r.date.startsWith(day(dt).slice(0,7))),statType)]);
 }
 let max=Math.max(1,...trend.map(x=>x[1]));
 return `<div class="yellow short">${header('收支统计')}${period()}</div><main>
 <div class="tabs">${[0,1].map(i=>button('stat:'+i,labels[i],statType===i?'on':'')).join('')}</div>
 <section class="card padded"><h2>${labels[statType]}分类</h2>
 ${!total?'<p class="center">当月暂无'+labels[statType]+'记录</p>':`<div class="ring" style="background:conic-gradient(${stops})"><div><small>本月${labels[statType]}</small><b>${money(total)}</b></div></div>
 ${a.map(([c,n],i)=>button('category:'+i,`<em style="background:${colors[i%12]}"></em>${esc(c)} <small>${(n*100/total).toFixed(1)}%</small><b>${money(n)}</b>${icon('right',16)}`,'rank')).join('')}`}</section>
 <section class="card padded"><h2>近六个月${labels[statType]}</h2><div class="bars">${trend.map(([m,n])=>`<div><small>${n?Number(fmt(n)).toLocaleString('zh-CN'):'0'}</small><i style="height:${Math.max(2,n/max*94)}px"></i>${m}月</div>`).join('')}</div></section></main>`;
}

const sub=p=>[p.kind,p.account].filter(Boolean).map(esc).join(' · ');
const actionBar=()=>`<div class="actions card">${[2,3,4,5].map(t=>button('trade:'+t,bubble(['up','sell','coin','chart'][t-2],['','blue','mint','lilac'][t-2])+labels[t])).join('')}</div>`;
let cashMonth='',cashType=0;
function tradeHistory(rows){
 let months=Array.from(new Set(rows.map(r=>r.date.slice(0,7))));
 if(!months.includes(cashMonth))cashMonth='';
 const filtered=rows.filter(r=>r.date.startsWith(cashMonth)&&(!cashType||r.type===cashType));
 let buy=0,sale=0,gain=0;
 for(let r of filtered){
   if(r.type===2)buy+=r.amount+r.fee;
   if(r.type===3)sale+=r.amount-r.fee;
   gain+=book.gains.get(r.id)||0;
 }
 const controls=`<div class="grid filters">
 ${select('cashMonth','月份',[['','全部月份'],...months.map(m=>[m,toMonth(m)])],cashMonth)}
 ${select('cashType','交易类型',[[0,'全部类型'],...[2,3,4,5].map(i=>[i,labels[i]])],cashType)}</div>`;
 if(!filtered.length)return controls+empty('没有符合条件的记录','可以切换月份或交易类型');
 const sums=[[2,'买入支出',money(buy)],[3,'卖出到账',money(sale)],[4,'已实现盈亏',signed(gain)]];
 return controls+`<section class="card"><div class="summary">
 ${sums.filter(([t])=>!cashType||cashType===t||cashType===3&&t===4).map(([t,label,s])=>`<div><small>${label}</small><b>${s}</b></div>`).join('')}
 ${cashType===5?'<small>估值记录 · '+filtered.length+' 笔</small>':''}</div>
 ${filtered.map(r=>row(r,true)).join('')}</section>`;
}
document.addEventListener('change',e=>{
 if(e.target.id==='cashType'){cashType=Number(e.target.value);draw()}
 if(e.target.id==='cashMonth'){cashMonth=e.target.value;draw()}
});
function investment(){
 let p=book.list.find(p=>key(p)===activeKey);
 if(p){
   let pnl=p.value-p.cost;
   return `<div class="yellow short">${header('产品详情',button('back',icon('left'),'round','返回'))}
    <div class="asset"><small>${sub(p)}</small><h2>${esc(p.category)}</h2>
    <div class="hint">持有市值（元）</div><strong>${amount(p.value)}</strong>
    <div class="metrics">${[['持有份额',units(p.qty)],['剩余成本',amount(p.cost)],['持仓盈亏',signed(pnl)],['已实现盈亏',signed(p.gain)]].map(([a,b])=>`<div><small>${a}</small><b>${b}</b></div>`).join('')}</div></div></div>
    <main>${actionBar()}<div class="heading"><h2>交易记录</h2><small>累计分红 ${money(p.div)}</small></div><section class="card">${p.rows.slice().reverse().map(r=>row(r,true)).join('')}</section></main>`;
 }
 activeKey=null;
 let {cost,value,gain}=book.total;
 let list=book.list.map((p,i)=>({p,i})).filter(({p})=>invTab===0?p.qty:!p.qty).sort((a,b)=>b.p.value-a.p.value);
 let trades=recent.filter(r=>r.type>=2);
 return `<div class="yellow">${header('理财',button('explain',icon('info'),'round','计算说明'),button('find',icon('find'),'round','搜索'))}
 ${hero('持有总市值',value,[['持有成本',cost],['持仓盈亏',value-cost],['已实现盈亏',gain]])}</div><main>
 ${actionBar()}
 <div class="tabs">${['持有中','已清仓','交易流水'].map((s,i)=>button('tab:'+i,s,invTab===i?'on':'')).join('')}</div>
 ${invTab===2?(trades.length?tradeHistory(trades):empty('还没有交易','买入后可以在这里查看交易记录','trade:2','记一笔买入')):
 list.length?list.map(({p,i})=>button('asset:'+i,`<div class="spread"><div class="desc"><b>${esc(p.category)}</b><small>${sub(p)}</small></div>${icon('right',18)}</div>
 <div class="spread"><div><small>${p.qty?'持有市值':'已实现盈亏'}</small><b>${p.qty?money(p.value):signed(p.gain)}</b></div>
 <div class="right"><small>${p.qty?'持仓盈亏':'累计分红'}</small><b class="${tone(p.qty?p.value-p.cost:p.div)}">${signed(p.qty?p.value-p.cost:p.div)}</b></div></div>`,'card holding')).join(''):invTab===1?empty('暂无清仓产品','全部卖出后，记录会保留在这里'):empty('还没有持仓','记录一笔买入，开始跟踪理财收益','trade:2','记一笔买入')}
 <p class="footer">市值手动更新 · 本金不计入日常收支</p></main>`;
}
function settings(){
 const item=(id,i,s)=>button(id,bubble(i)+'<b>'+s+'</b>'+icon('right',17),'row');
 return `<div class="yellow short">${header('我的账本')}<div class="profile">${shark}<h2>小鲨记账</h2><p>已记录 ${data.rows.filter(r=>r.type<2).length} 笔收支 · ${data.rows.filter(r=>r.type>1).length} 笔理财</p></div></div>
 <main><section class="card">${reminderRow()}${item('budget','wallet','每月预算')}${item('find','find','搜索全部记录')}</section>
 <section class="card">${item('save','save','导出备份')}${item('open','open','从备份恢复')}</section>
 <section class="card">${item('explain','chart','理财计算说明')}${item('about','info','关于与开源许可')}</section>
 <p class="footer">${icon('shield',15)} 数据仅保存在本机，卸载前请导出备份</p></main>`;
}
const monthly=()=>recent.filter(r=>r.type<2&&r.date.startsWith(month));
function draw(){
 nav();app.innerHTML=page===0?home(monthly()):page===1?stats(monthly()):page===3?investment():settings();
}
const input=(id,label,value='',placeholder='',type='text',max=50)=>`<label>${label}<input id="${id}" type="${type==='decimal'?'text':type}" ${type==='decimal'?'inputmode="decimal"':type==='date'?'min="1900-01-01" max="'+day()+'"':''} autocomplete="off" maxlength="${max}" value="${esc(value)}" placeholder="${esc(placeholder)}"></label>`;
const select=(id,label,options,chosen)=>`<label>${label}<select id="${id}">${options.map(([v,s])=>`<option value="${v}" ${v===chosen?'selected':''}>${esc(s)}</option>`).join('')}</select></label>`;
const valueOf=id=>$('#'+id)?$('#'+id).value.trim():'';
const submit=(s='保存')=>button('submit',s,'primary full');
const noteField=r=>input('note','备注',r?r.note:'','选填','text',160);
function bill(r=null,t=r?r.type:0){
 formState={type:t,r,cat:r?r.category:cats[t][ranked[t][0]]};
 sheet(r?'编辑账单':'记一笔',`<div class="tabs" id="billtype"></div><div class="major">${input('amount','金额（元）',r?fmt(r.amount):'','0.00','decimal')}</div>
 <div class="spread catHead"><b>常用分类</b><small>左右滑动</small>${button('allCats','','link')}</div><div id="cats"></div><div id="pageDots"></div>${input('custom','自定义分类','','请输入分类名称')}
 <div class="grid">${dateField(r)}${noteField(r)}</div>${submit()}`);
 billCats();
}
function billCats(){
 let {type:t,cat}=formState;
 $('#billtype').innerHTML=[0,1].map(i=>button('type:'+i,labels[i],t===i?'on':'')).join('');
 let custom=!cats[t].includes(cat);
 const index=custom?cats[t].length:cats[t].indexOf(cat);
 categoryPages(t,index);
 $('#custom').parentElement.hidden=!custom;
 if(custom)$('#custom').value=cat;
}
function trade(t,r=null){
 let selected=r?key(r):activeKey;
 if(!r&&activeKey&&(t===3||t===5)&&!book.list.some(p=>key(p)===activeKey&&p.qty)){
   return notify('此产品已经清仓，请先记录买入');
 }
 const choices=book.list.map((p,i)=>[i,p]).filter(([i,p])=>t===2||t===4||p.qty||(r&&key(p)===selected));
 if(t!==2&&!choices.length){return notify('请先记录一笔买入')}
 let match=choices.find(([i,p])=>key(p)===selected);
 if(!match&&t!==2)match=choices[0];
 let options=choices.map(([i,p])=>[i,p.category+' · '+p.kind+(p.account?' · '+p.account:'')]);
 if(t===2)options.unshift([-1,'＋ 新增产品']);
 formState={type:t,r};
 sheet((r?'编辑':'记录')+labels[t],`${select('product','理财产品',options,match?match[0]:-1)}
 <div id="newProduct">${input('name','产品名称','','如 招商朝朝宝、沪深300')}
 <div class="grid">${select('kind','类型',kinds.map((k,i)=>[i,k]),0)}${input('account','账户 / 平台','','选填','text',30)}</div></div>
 <div id="position"></div>
 ${input('amount',['买入金额（不含手续费）','卖出金额（扣费前）','到账分红 / 利息','当前持有总市值'][t-2]+' · 元',r?fmt(r.amount):'','0.00','decimal')}
 ${t<4?`<div class="grid">${input('qty',t===2?'买入份额':'卖出份额',r?units(r.qty):'',t===2?'可留空':'填写份额','decimal')}${input('fee','手续费（元）',r&&r.fee?fmt(r.fee):'','0.00','decimal')}</div>`:''}
 <p class="tip">${['无份额产品可留空，按 1 元 1 份记录。','部分赎回请填对应份额，全部赎回可点「全部卖出」。','填实际收到的税后金额，计入已实现盈亏。','填写这笔持仓的总市值，不是每份净值。'][t-2]}</p>
 <div class="grid">${dateField(r)}${noteField(r)}</div>${submit()}`);
 $('#product').onchange=()=>{if($('#qty'))$('#qty').value='';position()};
 $('#date').onchange=position;
 position();
}
function position(){
 let p=book.list[Number(valueOf('product'))],t=formState.type;
 $('#newProduct').hidden=!!p;
 let qty=p?p.rows.filter(x=>x.date<valueOf('date')||(x.date===valueOf('date')&&(!formState.r||x.id<formState.r.id))).reduce((a,x)=>a+(x.type===2?x.qty:-x.qty),0):0;
 formState.available=qty;
 $('#position').innerHTML=p?`<div class="spread tip"><span>交易前持有 ${units(qty)} 份</span>${t===3?button('all','全部卖出','link'):''}</div>`:'';
}
function saveEntry(){
 let {type:t,r,cat}=formState;
 if(t==='budget'){change({op:'budget',budget:parseFixed(valueOf('budget'),2,true)});closeSheet();draw();notify('预算已更新');return}
 let date=valueOf('date');check(validDate(date)&&date<=day(),'请选择今天或之前的日期');
 let raw=valueOf('amount');check(raw,'请填写金额');
 let amount=parseFixed(raw,2,t===3||t===5);
 let entry={type:t,date,amount,note:valueOf('note'),category:'',account:'',kind:'',fee:0,qty:0,createdAt:r?r.createdAt:Date.now()};
 if(r)entry.id=r.id;
 if(t<2)entry.category=cats[t].includes(cat)?cat:valueOf('custom');
 else {
   let p=book.list[Number(valueOf('product'))];
   entry.category=p?p.category:valueOf('name');
   entry.kind=p?p.kind:kinds[Number(valueOf('kind'))];
   entry.account=p?p.account:valueOf('account');
   if(t<4){
     entry.qty=t===2&&!valueOf('qty')?amount*100:parseFixed(valueOf('qty'),4);
     entry.fee=parseFixed(valueOf('fee'),2,true);
   }
 }
 change({op:r?'edit':'add',row:entry});
 closeSheet();
 if(t<2){month=date.slice(0,7);navigate(0)}
 else {
   if(activeKey)activeKey=key(entry);
   if(invTab===2){cashMonth='';cashType=0}
   else if(!activeKey)invTab=book.list.some(p=>key(p)===key(entry)&&p.qty)?0:1;
   if(page!==3)navigate(3);else draw()
 }
 notify('已保存'+labels[t]+'记录');
}

function detail(r,back=null){
 let list=[['日期',r.date],[r.type<2?'分类':'产品',r.category]];
 if(r.type>=2)list.push(['类型',r.kind],['账户',r.account||'默认']);
 if(r.qty)list.push(['份额',units(r.qty)],['手续费',money(r.fee)],[r.type===2?'实际支出':'实际到账',money(r.amount+(r.type===2?r.fee:-r.fee))]);
 if(book.gains.has(r.id))list.push(['已实现盈亏',signed(book.gains.get(r.id))]);
 if(r.note)list.push(['备注',r.note]);
 sheet(labels[r.type]+'详情',`<div class="detail">${money(r.amount)}</div>${list.map(([a,b])=>`<div class="pair"><small>${a}</small><b>${esc(b)}</b></div>`).join('')}
 <div class="grid buttons">${button('delete:'+r.id,icon('trash',18)+'删除','danger')}${button('edit:'+r.id,icon('edit',18)+'编辑','primary')}</div>`,back);
}
function find(q=''){
 sheet('查找记录',`<input id="search" placeholder="分类、产品、账户或备注" value="${esc(q)}"><div id="results"></div>`);
 const update=()=>{
   let s=valueOf('search').toLowerCase();
   let rows=recent.filter(r=>[r.note,r.category,r.account,r.kind,labels[r.type],r.date,fmt(r.amount)].join(' ').toLowerCase().includes(s));
   $('#results').innerHTML='<p class="tip">共 '+rows.length+' 笔</p>'+rows.map(r=>row(r,true)).join('');
 };
 $('#search').oninput=update;update();if(!q)$('#search').focus();
}
function previewBackup(str){
 try{
   let d=JSON.parse(str);calculate(d);
   backup={op:'restore',rows:d.rows,budget:d.budget,shark:1};
   sheet('确认恢复',`<p>备份中有 ${d.rows.length} 笔记录，每月预算为 ${money(d.budget)}。</p><p>恢复会替换手机上现有的 ${data.rows.length} 笔记录和预算，建议先导出当前账本。</p>${button('restore','确认替换当前账本','danger full')}`);
 }catch(e){notify('无法恢复，请检查备份文件是否完整')}
}
function setMonth(m){
 check(validDate(m+'-01')&&m<=day().slice(0,7),'请选择当前或之前的月份');
 month=m;closeSheet();draw();
}
function dispatch(act){
 let [id,val]=act.split(':'),n=Number(val),r=['row','edit','delete','confirm'].includes(id)?recent.find(x=>x.id===n):null;
 if(controlAction(id,val,n))return;
 switch(id){
 case 'nav':if(n===2){if(page===3)trade(2);else bill()}else navigate(n);break;
 case 'back':goBack();break;
 case 'close':dismiss();break;
 case 'prev':case 'next':{let [y,m]=month.split('-').map(Number);setMonth(day(new Date(y,m-(id==='prev'?2:0),1)).slice(0,7));break}
 case 'stat':statType=n;draw();break;
 case 'category':{
   let map=new Map(),rs=monthly().filter(x=>x.type===statType);
   rs.forEach(r=>map.set(r.category,(map.get(r.category)||0)+r.amount));
   const cat=Array.from(map).sort((a,b)=>b[1]-a[1])[n][0];
   sheet(esc(cat),rs.filter(x=>x.category===cat).map(x=>row(x,true)).join(''));break;
 }
 case 'budget':formState={type:'budget'};sheet('每月预算',input('budget','每月支出上限（元）',data.budget?fmt(data.budget):'','0.00','decimal')+'<p class="tip">适用于每个月，仅计算日常支出。填 0 可关闭预算。</p>'+submit());break;
 case 'find':find();break;
 case 'type':formState.type=n;formState.cat=cats[n][ranked[n][0]];billCats();break;
 case 'cat':chooseCat(n);break;
 case 'tab':invTab=n;draw();break;
 case 'asset':activeKey=key(book.list[n]);draw();window.scrollTo(0,0);break;
 case 'trade':trade(n);break;
 case 'all':$('#qty').value=units(formState.available);break;
 case 'row':{let q=valueOf('search');detail(r,$('#search')?()=>find(q):null);break}
 case 'edit':if(r.type<2)bill(r);else trade(r.type,r);break;
 case 'delete':sheet('删除记录',`<p>确定删除「${esc(r.category)}」的这笔${labels[r.type]}记录吗？删除后将重新计算统计数据。</p>${button('confirm:'+n,'确认删除','danger full')}`,()=>detail(r));break;
 case 'confirm':change({op:'delete',id:n});closeSheet();draw();notify('已删除');break;
 case 'submit':saveEntry();break;
 case 'save':sheet('导出备份','<p>将全部收支、理财记录和预算保存为未加密的 JSON 文件。请妥善保管，不要发给陌生人。</p>'+button('export','选择保存位置','primary full'));break;
 case 'export':closeSheet();Ledger.choose(true);break;
 case 'open':Ledger.choose(false);break;
 case 'restore':change(backup);month=day().slice(0,7);navigate(0);notify('账本已恢复');break;
 case 'explain':sheet('理财计算说明',`<article><h3>产品与份额</h3><p>名称、类型和账户相同的交易合并计算。没有份额的产品可按每元一份记录，卖出时填写赎回本金对应的份额。交易按日期计算，同一天按录入先后排序。</p>
 <h3>成本与盈亏</h3><p>买入手续费计入成本。部分卖出时按加权平均成本结转，实际到账减去结转成本，就是这笔卖出的盈亏。已实现盈亏包含分红和利息。</p>
 <h3>持有市值</h3><p>没有实时行情。买入时按成交金额增加市值，卖出时按份额比例减少市值。点「估值」可填入最新持仓总市值。持仓盈亏等于市值减剩余成本。</p>
 <p>理财记录单独统计，不影响日常收支和预算。仅用于记录，不能下单或转账。</p></article>`);break;
 case 'about':sheet('关于小鲨记账',`<article><h3>小鲨记账 1.2.0</h3><p>独立开发的本地账本，非鲨鱼记账官方产品。金额单位为人民币。应用不申请网络权限。</p><p>数据库改编自 GitHub 上的 SukiNya591/baifan-jizhang，使用 MIT 许可。</p><pre>${esc(license)}</pre></article>`);break;
 }
}
const license="MIT License\n\nCopyright (c) 2026 SukiNya591\n\nPermission is hereby granted, free of charge, to any person obtaining a copy\nof this software and associated documentation files (the \"Software\"), to deal\nin the Software without restriction, including without limitation the rights\nto use, copy, modify, merge, publish, distribute, sublicense, and/or sell\ncopies of the Software, and to permit persons to whom the Software is\nfurnished to do so, subject to the following conditions:\n\nThe above copyright notice and this permission notice shall be included in all\ncopies or substantial portions of the Software.\n\nTHE SOFTWARE IS PROVIDED \"AS IS\", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR\nIMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,\nFITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE\nAUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER\nLIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,\nOUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE\nSOFTWARE.\n";
document.addEventListener('click',e=>{
 const target=e.target.closest('button[data-act]');
 try{if(target)dispatch(target.dataset.act);else if(e.target===cover)dismiss()}catch(err){notify(err.message)}
});
try{reload();draw()}catch(e){app.innerHTML='<main><h2>暂时无法读取账本</h2><p>请检查手机存储空间，并更新 Android 系统 WebView 后重新打开应用。</p></main>'}

