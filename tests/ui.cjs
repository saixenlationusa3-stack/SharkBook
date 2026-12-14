const {chromium}=require('playwright');
const {resolve}=require('path');
const {pathToFileURL}=require('url');
const assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({channel:'chrome',headless:true});
 try{
 const p=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true,locale:'zh-CN'});
 p.setDefaultTimeout(3000);
 p.on('pageerror',e=>{console.error(e);process.exitCode=1});
 p.on('console',msg=>{if(msg.type()==='error')console.error(msg.text())});
 await p.addInitScript(()=>{
   window.Ledger={
    reminder(){return localStorage.getItem('reminder')||JSON.stringify({daily:[{enabled:false,minutes:1260},{enabled:false,minutes:720}],fixed:[],exact:false,allowed:true,fixedAllowed:true})},
    plan(text){
      const state=JSON.parse(this.reminder()),op=JSON.parse(text);
      const found=state.fixed.find(f=>f.id===op.id);
      switch(op.action){
        case 'test':window.testPosted=true;reminderChanged('测试通知已发送');break;
        case 'daily':state.daily=op.daily;break;
        case 'save':if(found)Object.assign(found,op);else state.fixed.push({...op,id:1000+state.fixed.length,due:''});break;
        case 'toggle':found.enabled=op.enabled;if(!op.enabled)found.due='';break;
        case 'delete':state.fixed=state.fixed.filter(f=>f.id!==op.id);break;
        case 'done':found.due='';break;
        default:throw new Error(op.action);
      }
      localStorage.setItem('reminder',JSON.stringify(state));return '';
    },
    reminderSettings(exact){window.settingsOpened=exact?'exact':'notification'},
    read(){return localStorage.getItem('mock')||'{"shark":1,"rows":[],"budget":0}'},
    change(text){
      let d=JSON.parse(this.read()),o=JSON.parse(text);
      switch(o.op){
        case 'add':d.rows.push({...o.row,id:d.rows.reduce((s,r)=>Math.max(s,r.id),0)+1});break;
        case 'edit':d.rows=d.rows.map(r=>r.id===o.row.id?o.row:r);break;
        case 'delete':d.rows=d.rows.filter(r=>r.id!==o.id);break;
        case 'restore':d={shark:1,rows:o.rows,budget:o.budget};break;
        case 'budget':d.budget=o.budget;break;
        default:throw new Error('op');
      }
      localStorage.setItem('mock',JSON.stringify(d));return true;
    },choose(){}
   }
 });
 await p.goto(pathToFileURL(resolve(__dirname,'../assets/index.html')).href);
 let click=async a=>p.locator('[data-act="'+a+'"]').first().click(),fill=(id,t)=>p.fill('#'+id,t),
 shot=async n=>{await p.evaluate(()=>document.querySelector('#toast').classList.remove('show'));await p.waitForTimeout(180);await p.screenshot({path:n+'.png'})},
 state=()=>p.evaluate(()=>JSON.parse(Ledger.read())),save=async()=>{await click('submit');assert.equal(await p.isHidden('#cover'),true,await p.innerText('#toast'))};
 await shot('empty');await click('nav:3');await click('trade:2');await fill('name','稳健月月盈');await fill('account','招商银行');await fill('amount','10000');await fill('fee','10');await shot('buy');await save();
 await click('trade:3');await fill('amount','16000');await fill('qty','16000');await click('submit');assert.match(await p.innerText('#toast'),/超过/);await fill('amount','3100');await fill('qty','3000');await fill('fee','2');await save();
 await click('trade:4');await fill('amount','25');await save();await click('trade:5');await fill('amount','7140');await save();
 assert.deepEqual(await p.evaluate(()=>book.total),{cost:700700,value:714000,gain:12000});
 await click('trade:2');await fill('name','沪深 300 指数');await p.selectOption('#kind','1');await fill('account','支付宝');await fill('amount','3000');await fill('qty','2500');await save();
 await shot('invest');
 await click('tab:2');
 await p.selectOption('#cashType','3');
 await p.selectOption('#cashMonth',{index:1});
 assert.equal(await p.locator('.row').count(),1);
 assert.match(await p.innerText('.summary'),/3,098.00/);
 assert.match(await p.innerText('.summary'),/95.00/);
 await shot('sell');await p.selectOption('#cashType','0');await shot('history');await click('tab:0');
 await click('asset:0');await shot('product');await click('row:1');await click('delete:1');await click('confirm:1');assert.match(await p.innerText('#toast'),/超过/);await click('close');await click('close');
 await click('back');await click('nav:0');await click('budget');await fill('budget','3500');await save();
 for(const [type,cat,price,note] of [[1,0,'9800','十二月工资'],[0,4,'1800','房租'],[0,2,'169.9','运动鞋'],[0,1,'18','地铁充值'],[0,0,'38.5','午餐']]){
   await click('nav:2');if(type)await click('type:1');await click('cat:'+cat);await fill('amount',price);await fill('note',note);if(note==='午餐')await shot('entry');await save()
 }
 await p.reload();assert.match(await p.innerText('#app'),/7,773.60/);await shot('home');await click('nav:1');await shot('stats');await click('category:0');await click('close');
 await click('nav:4');await click('find');await fill('search','午餐');await click('row:10');await click('edit:10');await fill('amount','40');await save();assert.equal((await state()).rows[9].amount,4000);
 const snap=await state();
 await click('row:10');await click('delete:10');await click('confirm:10');assert.equal((await state()).rows.length,9);
 await p.evaluate(s=>previewBackup(JSON.stringify(s)),snap);await click('restore');assert.deepEqual(await state(),snap);
 await click('nav:3');await click('asset:0');await click('trade:3');await click('all');assert.equal(await p.inputValue('#qty'),'7000');await fill('amount','7240');await save();
 await click('back');await click('tab:1');assert.match(await p.innerText('#app'),/稳健月月盈/);
 await p.setViewportSize({width:320,height:625});
 for(const n of [0,1,3,4]){
   await click('nav:'+n);if(n===3)await click('tab:0');
   await shot('narrow'+n);assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth),320);
 }
 await click('nav:3');await click('trade:2');await shot('narrowform');
 const centered=async selector=>{
   const box=await p.locator(selector).boundingBox(),v=p.viewportSize();
   assert.ok(Math.abs(box.x+box.width/2-v.width/2)<1 && Math.abs(box.y+box.height/2-v.height/2)<1,JSON.stringify(box));
 };
 await click('openDate');await centered('.panel');await shot('smallDate');await click('shift:-1');
 await p.locator('.days button').first().click();assert.match(await p.inputValue('#date'),/-01$/);
 await click('close');await click('nav:0');await click('month');await centered('.panel');await shot('smallMonth');
 await p.evaluate(()=>goBack());assert.equal(await p.isHidden('#picker'),true);
 await p.setViewportSize({width:390,height:844});await click('month');await centered('.panel');await shot('monthly');
 await click('shift:-1');await p.locator('.calGrid button').nth(2).click();assert.match(await p.innerText('.period'),/年3月/);
 await click('month');await click('today');await click('nav:2');await fill('amount','52.80');await fill('note','超市采购');
 await click('allCats');assert.equal(await p.locator('#allCats button').count(),45);
 await shot('categories');await click('selectCat:12');assert.equal(await p.innerText('#cats .chosen'),'水果');
 await click('openDate');await centered('.panel');await shot('calendar');
 await click('zoom');await click('zoom');
 while(!await p.locator('[data-act="dateCell:2024"]').count())await click('shift:-1');
 await click('dateCell:2024');await click('dateCell:2024-02');await click('dateCell:2024-02-29');
 assert.equal(await p.inputValue('#date'),'2024-02-29');assert.equal(await p.inputValue('#amount'),'52.80');
 await save();const latest=(await state()).rows.at(-1);assert.equal(latest.date,'2024-02-29');assert.equal(latest.category,'水果');
 await click('nav:2');await click('type:1');await click('allCats');assert.equal(await p.locator('#allCats button').count(),17);
 await click('selectCat:12');assert.equal(await p.innerText('#cats .chosen'),'二手');await click('close');
 await click('nav:4');await click('remind');await click('toggleRemind');await p.selectOption('#hour','21');await p.selectOption('#minute','30');
 await click('toggleRemind:2');await p.selectOption('#hour2','21');await p.selectOption('#minute2','30');
 await click('saveReminder');assert.match(await p.innerText('#toast'),/不同时间/);await p.selectOption('#hour2','12');
 await shot('reminder');await click('exactSettings');assert.equal(await p.evaluate(()=>settingsOpened),'exact');
 await click('testReminder');assert.ok(await p.evaluate(()=>testPosted));await click('saveReminder');
 await p.reload();await click('nav:4');assert.match(await p.innerText('#app'),/21:30/);
 assert.match(await p.innerText('#app'),/12:30/);await click('remind');await click('toggleRemind');await click('saveReminder');assert.match(await p.innerText('#app'),/12:30/);
 await click('remind');await click('toggleRemind:2');await click('saveReminder');assert.match(await p.innerText('#app'),/未开启/);
 await click('fixed');await click('editFixed:0');await p.selectOption('#fixedDay','31');await shot('fixedEdit');await click('saveFixed:0');
 await click('editFixed:0');await fill('fixedName','水电费');await p.selectOption('#fixedDay','10');await p.selectOption('#hour','18');
 await fill('fixedAmount','180');await click('saveFixed:0');await click('toggleFixed:1001');await shot('fixedList');
 await click('editFixed:1000');await p.selectOption('#fixedDay','5');await click('saveFixed:1000');
 assert.match(await p.innerText('#fixedList'),/每月 5 日/);await click('close');await click('nav:0');
 const due=()=>p.evaluate(()=>{let s=preferences();s.fixed[0].due=day();localStorage.setItem('reminder',JSON.stringify(s));presentDue(1000)});
 const before=(await state()).rows.length;
 await due();await shot('fixedDue');assert.equal(await p.inputValue('#note'),'房租');await click('close');
 assert.equal((await state()).rows.length,before);await click('due:1000');await fill('amount','2350');await click('payFixed:1000');
 assert.equal((await state()).rows.at(-1).amount,235000);assert.equal((await state()).rows.at(-1).category,'住房');
 await p.evaluate(()=>presentDue(1000));assert.ok(await p.isHidden('#cover'));
 await click('nav:2');await fill('note','正在编辑');await due();assert.equal(await p.inputValue('#note'),'正在编辑');await click('close');
 await p.waitForSelector('#dueForm');await click('skipFixed:1000');assert.equal((await state()).rows.length,before+1);
 await click('nav:4');await click('fixed');await click('delFixed:1000');await click('removeFixed:1000');assert.doesNotMatch(await p.innerText('#fixedList'),/房租/);
 assert.equal((await state()).rows.length,before+1);await click('close');await click('nav:0');
 await click('nav:2');assert.equal(await p.locator('#cats button').count(),45);
 const box=await p.locator('#cats').boundingBox();
 await p.mouse.move(box.x+box.width*.75,box.y+box.height*.5);
 await p.mouse.wheel(Math.round(box.width*.86),0);
 await p.waitForFunction(()=>document.querySelector('#cats').scrollLeft>280);
 await p.waitForTimeout(350);
 assert.equal(await p.locator('#pageDots .active').getAttribute('data-act'),'catPage:1');
 await click('catPage:2');await p.waitForTimeout(150);
 assert.ok(await p.evaluate(()=>document.querySelector('#cats').scrollLeft>500));await shot('slide');
 await click('cat:26');await fill('amount','65');await save();
 for(let i=0;i<2;i++){await click('nav:2');await click('cat:26');await fill('amount','20');await save()}
 await p.reload();await click('nav:2');assert.equal(await p.locator('#cats button').first().innerText(),'宠物');await shot('ranked');
 await click('type:1');assert.equal(await p.locator('#cats button').first().innerText(),'工资');await click('close');
 await click('nav:2');await click('cat:44');await fill('custom','手作材料');await fill('amount','15');await save();
 await click('nav:2');assert.equal(await p.locator('#cats button').count(),46);
 assert.ok((await p.locator('#cats .catPage').first().innerText()).includes('手作材料'));await click('close');
 console.log('PASS: two times, duplicate guard, monthly CRUD, delayed entry, skip, draft queue, ranking, pagination');
 await p.evaluate(()=>openFromReminder());assert.ok(await p.isVisible('#amount'));await fill('note','未保存的备注');
 await p.evaluate(()=>openFromReminder());assert.equal(await p.inputValue('#note'),'未保存的备注');
 console.log('PASS: centered calendar and month selector, leap day, categories, saved reminders, notification routing, draft preservation');
 console.log('PASS: first purchase, oversell, partial sale, valuation, dividend, history protection, budget, daily ledger, stats, search, edit/delete, restore, liquidation and 320px viewport');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
