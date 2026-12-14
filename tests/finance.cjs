const {calculate,parseFixed,prorate}=require('../assets/core.js');
const assert=require('node:assert/strict');
const test=require('node:test');
const row=(id,type,amount,qty=0,fee=0,extra={})=>({id,type,category:'活期稳健',account:'账户一',kind:'银行理财',amount,qty,fee,note:'',createdAt:id,date:'2026-01-05',...extra});
const run=(...rows)=>calculate({shark:1,budget:0,rows});
const buy=row(1,2,100000,1000000,100);
const topup=row(2,2,60000,500000,50);
const sale=row(3,3,60000,500000,10);
test('金额和份额精度',()=>{
  assert.equal(parseFixed('0.1')+parseFixed('0.2'),30);
  assert.equal(parseFixed('.0001',4),1);
  for(const s of ['0','-2','1e8','1.005','NaN','Infinity',''])assert.throws(()=>parseFixed(s));
});
test('多次买入、排序及含手续费的部分卖出',()=>{
  const r=run(sale,topup,buy);
  assert.deepEqual(r.total,{cost:106767,value:106667,gain:6607});
  assert.equal(r.list[0].qty,1000000);
});
test('分红、估值、清仓与重开',()=>{
  const div=row(4,4,300);
  const mark=row(5,5,115000);
  const all=row(6,3,115000,1000000,5);
  assert.deepEqual(run(buy,topup,sale,div,mark).total,{cost:106767,value:115000,gain:6907});
  assert.deepEqual(run(buy,topup,sale,div,mark,all).total,{cost:0,value:0,gain:15135});
  assert.deepEqual(run(buy,topup,sale,div,mark,all,row(7,2,200,10000)).total,{cost:200,value:200,gain:15135});
});
test('日常收支独立、同名不同账户分开',()=>{
  assert.equal(run(buy,{...buy,id:2,account:'账户二'}).list.length,2);
  assert.deepEqual(run(buy,row(2,1,30000,0,0,{kind:'',account:''})).total,run(buy).total);
});
test('超额卖出、无持仓估值、改日期和错误备份',()=>{
  for(const rows of [[sale],[buy,{...sale,qty:1000001}],[row(1,5,100)],[buy,{...sale,date:'2025-12-31'}],[buy,buy],[{...buy,date:'2026-02-29'}],[{...buy,fee:-1}],[{...buy,amount:1.1}]]){
    assert.throws(()=>run(...rows));
  }
});
test('多次部分卖出后尾差归零，实际盈亏守恒',()=>{
 for(let i=1;i<=300;i++){
   let cost=70000+i*3,qty=7*i;
   let entries=[row(1,2,cost,qty,10)];
   for(let j=0;j<7;j++)entries.push(row(2+j,3,10000,i,2));
   assert.deepEqual(run(...entries).total,{cost:0,value:0,gain:70000-cost-24});
 }
 assert.equal(prorate(99999999999999,49999999999999,99999999999999),49999999999999);
});
