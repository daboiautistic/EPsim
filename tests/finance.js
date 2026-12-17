const near=(a,b=.0)=>assert(Math.abs(a-b)<.0001,`diff ${a-b} from ${a} ${b}`)
function reset(cash=50000000,extra={}){
 initialize({...F,seed:651219,origin:7,cash,opt:{...defaults,aging:false,events:false},...extra});active=true
}
function add(name,k='US',boss=true,par=0){
 let t=db.find(x=>x.name==name),town=places[k].cities[0],q=quote(t,k,town)
 let c=fresh(t,k,town,name,q.cost,q.float,par);if(boss)delegate(c);S.cos.push(c);return c
}
reset(0);S.job=1;advance(12);assert(S.cash>4000);console.log('0-start cash at year 1',S.cash)
reset(1e7);addDebt(S,'Test',1e7,.075,120);defaultRisk();assert(S.over)
reset(1e7+1);addDebt(S,'Test',1e7,.075,120);defaultRisk();assert(!S.over)
reset(1e7);S.opt.recovery=true;addDebt(S,'Test',1e7,.075,120);defaultRisk();assert.equal(S.grace,3);S.cash+=1;defaultRisk();assert.equal(S.grace,null)
reset(50000);S.opt.recovery=true;let c=add('Junk removal');addDebt(c,'Test',1.5e7,.085,120);defaultRisk();assert.equal(S.grace,null);c.debts[0].guarantee=true;defaultRisk();assert.equal(S.grace,3);advance(1);assert(!S.over);advance(2);assert(S.over);console.log('failure checks pass')
reset(2000);c=add('Movie theater');let f=add('Battery factory','CN',true,c.id),u=add('Lithium mine','CD',true,c.id)
u.cash+=2000000
let farm=add('Grain farm'),drink=add('Bakery','US'),debtC=add('Pizza restaurant','US',false)
debtC.cash+=800000;addDebt(debtC,'Business loan',145000,.0925,36)
let x=add('Electronics');c.div=100;f.div=90;u.flow=2;u.reserve=100;u.stockAuto=true;u.stockGoal=80;u.ceiling=3e6
let total=0
for(let i=0;i<120;i++){
 let pb=book(debtC),old=S.cash,oldStock=sum(u.sites,s=>s.stock)
 tick()
 let h=debtC.last
 near(book(debtC)-pb,h.profit-h.dividend)
 near(h.cash,h.open+h.profit+h.dep+h.cogs-h.inputs-h.principal-h.dividend)
 let sold=sum(S.cos,z=>z.last.group),bought=sum(S.cos,z=>z.last.fromGroup);near(sold,bought)
 near(sum(u.sites,s=>s.stock),oldStock+u.last.made-u.last.sold)
 assert(workload()<=60)
 if(i==1)console.log('after two months of trading',u.last.group,f.last.group)
 if(i==59){console.log('stack at year 5',u.sites.length,sum(u.sites,s=>s.stock));u.flow=0;u.release=2}
 if(i==70)u.stockAuto=false
 for(let company of S.cos)assert(Number.isFinite(book(company))&&Number.isFinite(company.last.sales))
}
assert(!debt(debtC));assert(!S.dead);assert(S.age==216)
console.log('10 years, debt, inventory, dividends and balance sheet checks pass',net())
let old=JSON.stringify(S);forecast(f);assert.equal(JSON.stringify(S),old);shut();console.log('what-if projection restores live state')
let saved=validate(old);tick();let nn=net();S=saved;tick();near(net(),nn);console.log('roundtrip deterministic',nn)
reset(100000)
c=add('Burger shop','US',false);c.cash=250000;c.share=40;c.goal=0
advance(3);assert(c.ousted);console.log('board removed founder')
reset();let worst=0,naughty=0
for(let t of db){
 for(let diff of seq(4)){
 S.opt.level=diff;let k=countries[(t.id*9+diff+11)%countries.length]
 let h=priceReport(t,0,k,places[k].cities[0],diff%3,false)
 assert(Number.isFinite(h.profit),t.name)
 if(h.profit<0)naughty++
 }
}
console.log('708 business forecasts complete',naughty,'negative')
reset();for(let t of db){let c=add(t.name,countries[t.id]);c.cash=5e8;c.focus=c.id%3;c.researchAuto=c.contractsAuto=true}
advance(6);assert(S.cos.length===177);assert(Number.isFinite(net()))
console.log('all companies six months together',net(),'serialized size',JSON.stringify(S).length)
clearTimeout(noticeTimer)
