// Build a playable save entirely in memory. Simulate a save from before map positions existed.
initialize({...F,origin:7,seed:361199,cash:1e8,opt:{...defaults,aging:false,events:false}})
active=true
for(let group of groups){
 let t=db.find(t=>t.group==group),c=fresh(t,'US','Duluth','Company '+t.name,t.cost,5e7)
 S.cos.push(c)
 delegate(c)
}
advance(3)
for (let firm of S.cos) for(let p of [...firm.sites,...firm.land]) delete p.block
let original=portableGame(cssSource,scriptSource,JSON.stringify(S))
assert(original.includes('id="embedded"'))
importCareer(original)
assert.equal(S.t,3);assert.equal(S.cos.length,17);assert(S.cos.every(c=>Number.isInteger(c.sites[0].block)))
let v1=JSON.stringify(S)
assert.throws(()=>importCareer('<!doctype html><html><div>no progress here</div></html>'),/no career/)
assert.equal(JSON.stringify(S),v1)
for(let k of keys(pages))go(k)
advance(3);assert(S.t===6)
console.log('Save without map positions restored and advanced to month 6 with',S.cos.length,'companies')
let before=JSON.stringify(S)
let snap=()=>[net(),S.seed,S.t,S.index,JSON.stringify(S.gov),S.logs.map(x=>x.title).join('-')]
tick();let outcome=snap();S=validate(before);S.opt.autosave=false
let k=JSON.stringify(S.gov)
for(let dest of ['GB','IT','JP','NO','US','CN','CD','MX','IN']){
 selected=dest;go('world');locationInfo({k:dest,city:places[dest].cities[0]})
 for(let i of [0,1,2,3,4]){heat=i;assert(!Object.values(heatData().data).some(x=>!x.c))}
}
go('companies',S.cos[0].id,'Operations');go('ledger')
assert.equal(k,JSON.stringify(S.gov))
tick();assert.deepEqual(snap(),outcome)
console.log('Passive market browsing leaves RNG and taxes unchanged')
initialize({...F,origin:7,seed:2221,cash:80000000,opt:{...defaults,events:false,aging:false}});active=true;resetLocation();go('home')
press('Start a company');press('Electronics',dom.results);field('role',2);press('Sign & launch');press('View on map')
let c=S.cos[0]
assert.equal(mapMemo.items[0].s.id,c.sites[0].id)
press(c.name);press('Open company');assert.equal(screenID,'companies');press('Transfer funds');field('amount',300000);press('Confirm transfer');go('world');selectMarket('CA',false);press('Visit city')
assert(activeTown().k=='CA')
press('Build here');press('Buy land');press('Buy land')
assert(c.land.length===1&&c.land[0].k=='CA')
let block=c.land[0].block;press('Develop lot');press('Build facility');field('building',2);press('Build now');assert(c.sites[1].kind=='Warehouse'&&c.sites[1].k=='CA');assert.equal(mapMemo.items[0].s.id,c.sites[1].id)
firstMove(activeTown());press('Build a route');press('Open link')
assert.equal(c.sites[1].block,block);let routes=routesNow();assert(routes.paths.some(r=>r.k=='US'&&r.to=='CA'));console.log('City to world, expansion, warehouse, transport path passed')
let keysSeen=new Set()
for(let code of countries){
 for(let name of places[code].cities){
 let o=cityObjects(code,name,S)
 for(let r of o)keysSeen.add(r.s.id)
 }
}
assert.equal(keysSeen.size,2)
S.opt.still=true
let z=JSON.stringify(S);loadCareer(validate(z),slot);assert(S.opt.still&&S.cos[0].sites.length==2)
console.log('JSON with new locations & motion setting works')
clearTimeout(noticeTimer)


let beforeSite=S.cos[0].sites[0].block
let trial=S.cos[0]
trial.land.push({id:S.next++,k:S.home,city:S.city,value:10},{id:S.next++,k:S.home,city:S.city,value:30})
assignBlocks(S);let preserved=trial.land[1].block
trial.land.shift();assignBlocks(S)
assert.equal(trial.land[0].block,preserved);assert.notEqual(trial.land[0].block,beforeSite)
vacancy(activeTown(),14);press('Buy land');press('Buy land')
assert.equal(trial.land.at(-1).block,14)
S=validate(JSON.stringify(S));assignBlocks(S)
assert.equal(S.cos[0].land.at(-1).block,14)
console.log('Block selection, building in place, disposal and save persistence verified')
clearTimeout(noticeTimer)
