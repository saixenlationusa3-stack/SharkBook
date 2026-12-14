'use strict';
let calendar=null;
function openPanel(content,full=false){
  const host=$('#picker');
  if(document.activeElement)document.activeElement.blur();
  host.hidden=false;
  document.body.classList.add('locked');
  host.innerHTML=`<section class="panel ${full?'expanded':''}" role="dialog" aria-modal="true">${content}</section>`;
}
function hidePanel(){
  $('#picker').hidden=true;
  $('#picker').innerHTML='';
  calendar=null;
  scheduleQueued();
  if(cover.hidden)document.body.classList.remove('locked');
}
function dateField(r){
  const d=r?r.date:page===0&&month<day().slice(0,7)?month+'-01':day();
  return `<div class="dateLabel">日期<input type="hidden" id="date" value="${d}">${button('openDate','<span>'+d+'</span>'+icon('calendar',16),'dateField','选择日期')}</div>`;
}
function showCalendar(isDay){
  const value=isDay?valueOf('date'):month;
  calendar={isDay,mode:isDay?'days':'months',ym:value.slice(0,7),value};
  paintCalendar();
}
function paintCalendar(){
  const {isDay,mode,ym,value}=calendar;
  const [y,m]=ym.split('-').map(Number),now=day(),end=now.slice(0,7);
  const days=mode==='days',years=mode==='years';
  const first=Math.floor((y-1900)/12)*12+1900;
  const label=days?toMonth(ym):years?first+' – '+Math.min(first+11,Number(now.slice(0,4))):y+'年';
  const prev=days?ym>'1900-01':years?first>1900:y>1900;
  const next=days?ym<end:years?first+12<=Number(end.slice(0,4)):y<Number(end.slice(0,4));
  const arrow=(side,active)=>active?button('shift:'+side,icon(side<0?'left':'right',20),'round',side<0?'向前':'向后'):'<span class="round"></span>';
  let cells='';
  function cell(v,text,selected,future,today){
     cells+=`<button type="button" data-act="dateCell:${v}" class="${selected?'selected':today?'today':''}" ${future?'disabled':''}>${text}</button>`;
  }
  if(days){
    cells=Array.from('一二三四五六日',d=>'<small>'+d+'</small>').join('');
    cells+='<i></i>'.repeat((new Date(y,m-1,1).getDay()+6)%7);
    for(let i=1;i<=new Date(y,m,0).getDate();i++){
      const d=ym+'-'+two(i);
      cell(d,i,d===value,d>now,d===now);
    }
  }else if(years){
    for(let i=first;i<first+12;i++)cell(i,i,i===y,i>Number(end.slice(0,4)),false);
  }else{
    for(let i=1;i<=12;i++){
      const d=y+'-'+two(i);
      cell(d,i+'月',d===value.slice(0,7),d>end,d===end);
    }
  }
  const title=days?'选择日期':years?'选择年份':'选择月份';
  openPanel(`<div class="cap"><b>${title}</b>${button('cancelPanel',icon('x',19),'round','关闭')}</div>
    <div class="calHead">${arrow(-1,prev)}${years?'<b>'+label+'</b>':button('zoom',label+icon('down',15),'zoom')}${arrow(1,next)}</div>
    <div class="calGrid ${days?'days':''}">${cells}</div>
    <div class="calBottom">${button('cancelPanel','取消','neutral')}${button('today',isDay?'回到今天':'回到本月','primary')}</div>`);
}
function pickValue(v){
  const {isDay,mode}=calendar;
  if(mode==='years'&&v.length===4){
    calendar.ym=v+'-01';calendar.mode='months';paintCalendar();return;
  }
  if(isDay&&v.length===7){
    calendar.ym=v;calendar.mode='days';paintCalendar();return;
  }
  hidePanel();
  if(!isDay){setMonth(v);return}
  $('#date').value=v;
  $('.dateField span').textContent=v;
  $('#date').dispatchEvent(new Event('change',{bubbles:true}));
}
function shiftDate(step){
  let [y,m]=calendar.ym.split('-').map(Number);
  if(calendar.mode==='days')calendar.ym=day(new Date(y,m-1+step,1)).slice(0,7);
  else calendar.ym=(y+step*(calendar.mode==='years'?12:1))+'-01';
  paintCalendar();
}
function catButton(t,i,expanded){
  const c=cats[t][i]||'自定义';
  const chosen=i===cats[t].length?!cats[t].includes(formState.cat):c===formState.cat;
  return button((expanded?'selectCat:':'cat:')+i,bubble(c==='自定义'?'edit':catIcon[c])+'<span class="catLabel">'+esc(c)+'</span>',chosen?'chosen':'');
}
function allCategories(){
  const t=formState.type;
  openPanel(`<div class="cap"><b>${labels[t]}分类</b>${button('cancelPanel',icon('x',19),'round','关闭')}</div>
   <div id="allCats">${ranked[t].concat(cats[t].length).map(i=>catButton(t,i,true)).join('')}</div>`,true);
  const chosen=$('#allCats .chosen');
  if(chosen)chosen.scrollIntoView({block:'nearest'});
}
function chooseCat(n){
  const t=formState.type;
  formState.cat=cats[t][n]||'';
  billCats();
  if(!formState.cat)$('#custom').focus();
}
function controlAction(id,val,n){
 switch(id){
 case 'openDate':showCalendar(true);break;
 case 'month':showCalendar(false);break;
 case 'cancelPanel':hidePanel();break;
 case 'dateCell':pickValue(val);break;
 case 'today':pickValue(calendar.isDay?day():day().slice(0,7));break;
 case 'shift':shiftDate(n);break;
 case 'zoom':calendar.mode=calendar.mode==='days'?'months':'years';paintCalendar();break;
 case 'allCats':allCategories();break;
 case 'selectCat':hidePanel();chooseCat(n);break;
 default:return planAction(id,val,n);
 }
 return true;
}
document.addEventListener('click',e=>{if(e.target.id==='picker')hidePanel()});
