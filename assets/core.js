'use strict';
// Integer cents, 1/10000 units. Rows with the same date follow insertion order.
const kinds=['银行理财','基金','股票','债券','定期存款','黄金','其他'];
const labels=['支出','收入','买入','卖出','分红','估值'];
const limit=99999999999999;
function check(condition,msg='账本数据格式错误'){if(!condition)throw Error(msg)}
function parseFixed(value,places=2,zero=false){
  let s=String(value).trim();
  if(!s && zero)return 0;
  check(/^(?:\d+\.?\d*|\.\d+)$/.test(s),'请填写有效数字');
  let [whole,part='']=s.split('.');
  check(part.length<=places,'最多支持 '+places+' 位小数');
  let n=Number(whole+part.padEnd(places,'0'));
  check(n<=limit,'数值过大');
  check(zero||n>0,'金额或份额必须大于 0');
  return n;
}
function validDate(d){return typeof d==='string' && /^(19|20)\d\d-\d\d-\d\d$/.test(d) && !isNaN(Date.parse(d)) && new Date(d).toISOString().slice(0,10)===d}
function key(r){return JSON.stringify([r.category,r.kind,r.account])}
function order(a,b){return a.date===b.date?a.id-b.id:(a.date<b.date?-1:1)}
function prorate(money,qty,held){
  if(qty===held)return money;
  if(typeof BigInt==='function'){
    const n=BigInt(held);
    return Number((BigInt(money)*BigInt(qty)+n/BigInt(2))/n);
  }
  return Math.round(money*qty/held);
}
function calculate(data){
  check(data && data.shark===1 && Array.isArray(data.rows) && Number.isSafeInteger(data.budget) && data.budget>=0 && data.budget<=limit,'请选择小鲨记账的 JSON 备份');
  const ids=new Set(), products=new Map(), gains=new Map();
  let turnover=0;
  for(let r of data.rows.slice().sort(order)){
    check(Number.isSafeInteger(r.id)&&r.id>0&&r.id<1e14&&!ids.has(r.id));
    ids.add(r.id);
    check(Number.isSafeInteger(r.createdAt)&&r.createdAt>=0);
    check(validDate(r.date),'请选择有效日期');
    check([0,1,2,3,4,5].includes(r.type));
    check([r.category,r.note,r.kind,r.account].every(s=>typeof s==='string'&&s.length<=160));
    check(r.category.trim()===r.category && r.category.length && r.category.length<=50,'请填写名称');
    check(r.account.length<=30 && r.account.trim()===r.account);
    check([r.qty,r.fee,r.amount].every(x=>Number.isSafeInteger(x)&&x>=0&&x<=limit));
    check(r.amount>0 || r.type===5 || r.type===3,'金额必须大于 0');
    check((r.type===2||r.type===3)?r.qty>0:r.qty===0&&r.fee===0,'请填写交易份额');
    turnover+=r.amount+r.fee;
    check(Number.isSafeInteger(turnover),'累计金额超出计算范围');
    if(r.type<2){check(!r.kind&&!r.account);continue}
    check(kinds.includes(r.kind));
    let k=key(r), p=products.get(k);
    if(!p){
      p={category:r.category,account:r.account,kind:r.kind,qty:0,cost:0,value:0,gain:0,div:0,rows:[]};
      products.set(k,p);
    }
    const err=r.date+'「'+r.category+'」';
    if(r.type===2){
      check(Number.isSafeInteger(p.qty+r.qty),'份额超出计算范围');
      p.qty+=r.qty;p.cost+=r.amount+r.fee;p.value+=r.amount;
    }else if(r.type===3){
      check(r.qty<=p.qty,err+'卖出份额超过当时持仓，请检查日期和份额');
      const released=prorate(p.cost,r.qty,p.qty);
      const gain=r.amount-r.fee-released;
      gains.set(r.id,gain);p.gain+=gain;
      p.value-=prorate(p.value,r.qty,p.qty);
      p.cost-=released;p.qty-=r.qty;
    }else if(r.type===4){
      check(p.rows.length>0,err+'分红前没有买入记录');
      p.gain+=r.amount;p.div+=r.amount;gains.set(r.id,r.amount);
    }else{
      check(p.qty>0,err+'估值时没有持仓');
      p.value=r.amount;
    }
    p.rows.push(r);
  }
  const list=Array.from(products.values());
  let total={cost:0,value:0,gain:0};
  for(let p of list)for(let f of Object.keys(total))total[f]+=p[f];
  return {list,total,gains};
}
if(typeof module!=='undefined')module.exports={calculate,order,parseFixed,prorate};
