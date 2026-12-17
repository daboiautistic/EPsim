for(let j of [0,1]){
 initialize({...F,seed:361199,origin:7,cash:1e8,opt:{...defaults,aging:false,events:false}})
 active=true
 assert(db.every(t=>cases[t.group]))
 for(let group of groups){
 let t=db.find(t=>t.group==group),c=fresh(t,'US','Duluth','Company '+t.name,t.cost,5e7)
 S.cos.push(c);delegate(c)
 let q={id:S.next++,i:9,until:6,cid:c.id};S.queue.push(q)
 go('home');go('mail');eventModal(q);assert(dlg.innerHTML.includes('Commit · '));shut()
 startProject(q,j);company(c.id,'Overview')
 assert(app.innerHTML.includes(cases[group][2+j][0]))
 let proj=projectEffect(c)
 assert(proj.length==8,proj[0])
 }
 assert(S.cos.length==17)
 for(let i=0;i<12;i++){
 tick();assert(Number.isFinite(net()));S=validate(JSON.stringify(S))
 if(i==2&&j==1){
   let snapshot=portableGame(cssSource,scriptSource,JSON.stringify(S))
   assert(snapshot.includes(scriptSource) && snapshot.includes(cssSource))
   importCareer(snapshot)
   assert.equal(S.t,3)
   assert.equal(S.cos.length,17)
   assert(S.cos.every(c=>c.project))
  }
 }
 for(let c of S.cos){assert(!c.project);assert(!isNaN(c.cash))}
}
console.log('34 industry decisions settled and verified at 12 months')
let co=S.cos[0];co.cash=2e5
addDebt(co,'Debt',400000,.08,120);co.central=true;co.div=100;co.floor=0
assert(distributable(co)==0);advance(3);assert.equal(co.last.dividend,0)
transfer(co);field('way',1);field('amount',300);assert.throws(()=>press('Confirm transfer'),/creditors/);shut()
console.log('manual distribution and automatic sweep checks passed')
S.opt.events=true
for(let i=0;i<160;i++){
 tick()
 for(let q of S.queue.slice()){
 let c=ct(q.cid)
 if(!c)throw Error('missing company')
 eventModal(q);shut()
 if(q.i==9&&i%3&&c.cash>projectCost(c,i%2))startProject(q,i%2)
 else resolve(q,q.i!=9&&q.i!=5&&c.cash>q.cost)
 }
 if(i%5==0){go('home');S=validate(JSON.stringify(S))}
 assert(Number.isFinite(net()))
}
console.log('160 simulated months with active inbox and projects passed')
clearTimeout(noticeTimer)
