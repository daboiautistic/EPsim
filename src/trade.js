
function landPurchase(c,k=c.k,town=c.city,block){
 let t=type(c)
 guard(c)
 let price
 function calc(){let k=v('lot'),city=v('lotcity');price=round(Math.max(1100,t.cost*.17)*localCost(k,city)*mult());$('parcel').innerHTML=hint(`${exact(price)} per plot · ${pct(tax(k))} profit tax · ${exact(permit(k))} construction permit`)}
 popup('Purchase land',stack(cityFields(k,town,'lot',calc),number('plots','Number of plots',1),`<div id="parcel"></div>`),primary('Buy land',()=>{let n=integer('plots',1,100);charge(c,n*price);for(let i=0;i<n;i++)c.land.push({id:S.next++,k:v('lot'),city:v('lotcity'),value:price,block:i===0&&v('lot')==k&&v('lotcity')==town?block:undefined});if(isMapPage())showPlot(c.land.at(-n));else refresh('Land acquired.')}));calc()
 }
 function develop(c,id){
 let t=type(c);guard(c);if(!c.land.length)return landPurchase(c)
 let a,kind,price,cap,fee
 function calc(){
 a=c.land.find(x=>x.id==v('plot'));let i=+v('building');kind=['Branch','Factory','Warehouse','Office','Flagship'][i];cap=[1,2,0,.55,3][i];let q=quote(t,a.k,a.city);price=round(q.cost*[.86,1.68,.52,.55,2.4][i]);fee=q.fee
 $('blueprint').innerHTML=stack(grid(metric('Construction',exact(price)),metric('Permit',exact(fee))),p(`${num(cap*t.cap)} units of capacity and ${num(ceil(t.cap*(cap?cap*.45:2)))} storage slots. ${cap?'Staffing needs will change.':'Warehouse stock is filled first.'}`))
 }
 popup('Develop a plot',stack(sel('plot','Parcel',c.land.map(a=>[a.id,a.city+' · '+country(a.k)+' #'+a.id]),id||c.land[0].id,calc),sel('building','Facility',['Branch','Factory','Warehouse','Office','Flagship'],0,calc),`<div id="blueprint"></div>`),primary('Build now',()=>{
 let s=site(a.k,a.city,kind,cap,price+a.value,t);s.block=a.block
 if(!room(c,{sites:[...c.sites,s]}))throw Error('Delegate before expanding. This would exceed 60 hours.')
 charge(c,price+fee);c.land=c.land.filter(x=>x!=a);c.sites.push(s);if(c.autoHR||policy(c,'People')||S.opt.hr==2)c.staff=need(c);if(isMapPage())showPlot(s,true);else {justBuilt=s.id;refresh(kind+' opened in '+s.city+'.')}
 }));calc()
 }
 function openRoute(c,k=c.k,town=c.city){
 let t=type(c);guard(c)
 let price=round(Math.max(1900,t.cost*.09)*mult())
 popup('Build a transport link',stack(sel('from','From',c.sites.map(s=>[s.id,s.city+' · '+s.kind])),cityFields(k,town,'end'),sel('mode','Network',['Delivery vans','Freight terminal','Rail connection','Air cargo hub'].map((name,i)=>[i,name+' · '+money(price*[1,3,6,12][i])])),p('Local links reduce shipping costs more than routes into unserved markets. Larger networks carry more freight. Up to 68% combined savings.')),primary('Open link',()=>{
 let i=+v('mode'),cost=price*[1,3,6,12][i];charge(c,cost);c.routes.push({from:c.sites.find(s=>s.id==v('from')).city,origin:c.sites.find(s=>s.id==v('from')).k,k:v('end'),city:v('endcity'),mode:['Vans','Terminal','Rail','Air'][i],book:cost,eff:[.12,.21,.35,.49][i]});refresh('Transport link open.')
 }))
 }
function sitesPage(c,t){
 const land=()=>landPurchase(c),build=()=>develop(c),route=()=>openRoute(c)
 function franchise(){
 guard(c)
 popup('Franchise your brand',stack(p('Independent owners fund their locations. You collect fees and monthly royalties. A higher royalty reduces applicant demand. One development round per quarter.'),number('frate','Royalty rate (%)',c.royalty),number('fnum','Maximum agreements',1),hint(`Brand ${round(c.brand)}/100 · rating ${c.rating.toFixed(1)} · fee ${exact(t.cost*.085)} per location`)),primary('Review applicants',()=>{
 let rate=N('frate',2,15),n=integer('fnum',1,100),count=Math.min(n,applicants(c,rate))
 if(!count)throw Error('No applicants. Grow brand awareness or lower the rate.')
 if(!room(c,{franchises:c.franchises+count}))throw Error('Delegate first to avoid overwork.')
 let fee=t.cost*.085*count
 confirmDo('Sign '+count+' operators?',`Receive ${exact(fee)} and set network royalties at ${rate}%. Fast expansion may reduce ratings.`,()=>{addFranchises(c,count,rate);refresh('New franchise partners signed.')},'Sign agreements')
 }))
 }
 return stack(group('three',metric('Active sites',operating(c).length),metric('Monthly capacity',num(t.cap*units(c))),metric('Asset value',money(fixed(c)))),S.opt.expansion==2?hint('Expansion is frozen in Settings.','warn'):actions(primary('Buy land',land),btn('Build facility',build,'',!c.land.length),btn('Transport link',route),btn('Franchise',franchise,'',!!c.license||c.fnext>S.t)),
 card('Facilities',table(['Facility','City','Capacity','Stock','Condition',''],c.sites.map(s=>[s.kind,s.city+' · '+s.k,num(s.cap*t.cap),num(used(s))+' / '+num(s.limit),pct(s.condition/100),actions(tiny('Map',()=>showPlot(s)),tiny('Manage',()=>manageSite(c,s)))]))),
 two(card('Land bank',c.land.length?rows(c.land.map(l=>[l.city+' · '+l.k,tiny('Sell '+money(l.value*.92),()=>{guard(c);c.cash+=l.value*.92;c.land=c.land.filter(x=>x!=l);refresh('Parcel sold.')} )])):p('Purchase a plot to build a factory, warehouse, office or branch.')),card('Franchise network',stack(rows([['Operators',c.franchises],['Royalty',c.royalty+'%'],['Last receipts',money(c.last?.royalties||0)],['Next round',c.fnext>S.t?month(c.fnext):c.license?'Franchisee':'Available']]),c.license||S.opt.expansion==2?'':btn(c.autoFranchise?'Automatic growth · '+c.fmax+' limit':'Automate franchising',()=>franchisePlan(c))))),two(hqCard(c),card('Transportation',c.routes.length?rows(c.routes.map(r=>[`${r.from} → ${r.city}`,r.mode,exact(r.book)])):p('External carriers handle transport unless you open a link or select a group carrier.'))))
}
function manageSite(c,s){
 guard(c)
 let fee=round(upkeep(s,type(c))*Math.max(.1,(100-s.condition)/2))
 popup(s.kind+' · '+s.city,stack(grid(metric('Occupied',num(used(s))+' / '+num(s.limit)),metric('Condition',round(s.condition)+'%')),s.cap?number('util','Production schedule (%)',s.share):'',actions(btn('Service · '+money(fee),()=>{charge(c,fee);s.condition=100;refresh('Facility serviced.')}),s.cap?btn('Update schedule',()=>{s.share=N('util',0,100);refresh('Schedule saved.')}):''),s.stock>.001?stack(number('q','Output units to move or sell',s.stock),sel('warehouse','Destination',[[0,'Spot market · 85% of reference'],...c.sites.filter(x=>x!=s).map(x=>[x.id,x.kind+' · '+x.city+' · '+num(roomAt(x))+' free'])]),btn('Dispatch',()=>{
 let n=Math.min(s.stock,N('q',.0001)),dest=c.sites.find(x=>x.id==v('warehouse'))
 if(dest){if(n>roomAt(dest))throw Error('Insufficient storage at this site.');charge(c,n*type(c).price*.02);dest.unit=(dest.unit*dest.stock+s.unit*n)/(n+dest.stock);dest.stock+=n}else{let sales=n*spot(type(c).out)*.85;c.cash+=sales-Math.max(0,sales-n*s.unit)*tax(c.k)}
 s.stock-=n;refresh('Shipment processed.')
 })):sm('No stored inventory.'),s!=c.sites[0]?btn('Sell location',()=>confirmDo('Sell location?',`Release staff capacity and receive ${money(s.book*.76)}. Empty the site first.`,()=>{if(used(s)>.001)throw Error('Move output and inputs first.');c.cash+=s.book*.76;c.sites=c.sites.filter(a=>a!=s);refresh('Facility sold.')},'Sell',true),'negative'):''))
}
function supplyPage(){
 let links=S.cos.flatMap(c=>c.products.flatMap(p=>keys(p.inputs).map(key=>[c,p,key])))
 return head('Supply chain','Monthly production flows between your businesses before outside orders settle.',primary('Add producer',()=>catalog()))+stack(group('three',metric('Internal purchases',money(sum(S.cos,c=>c.last?.fromGroup||0)),'Last month','green'),metric('Inventory value',money(sum(S.cos,inventory)),'At production cost'),metric('Freight cost',money(sum(S.cos,c=>c.last?.shipping||0)),couriers().length+' eligible carriers','blue')),card('Sourcing network',links.length?table(['Component','Source','Buyer','Policy'],links.map(([c,p,key])=>{
 let pref=p.inputs[key],source=S.cos.find(s=>type(s).out==key&&s!=c&&(pref==-1||pref==s.id)&&![2,3,4].includes(s.flow))
 return [key,source?ink(source.name):pref<=-2&&!S.rivals[-pref-2]?.sold?S.rivals[-pref-2].name:'Market',c.name+' · '+p.name,tiny('Change',()=>design(c,c.products.indexOf(p)))]
 })):p('Start a business with purchased inputs. A battery factory can source lithium from a mine and supply an electronics line.')),card('Storage & routing',rows(S.cos.map(c=>[b(c.name),actions(parts(c).length?tiny('Buy inputs',()=>purchaseInputs(c)):'',tiny('Routing',()=>company(c.id,'Operations')),tiny('Facilities',()=>company(c.id,'Expansion'))),`${type(c).out} · ${num(sum(c.sites,s=>s.stock))} stored · ${flows[c.flow]}`]))),...S.cos.filter(c=>c.last?.sources.length).map(c=>card(c.name,table(['Input','Needed','Internal','Reserve','Input bill'],c.last.sources.map(s=>[s.key,num(s.qty),num(s.take),num(s.stored||0),money(s.bill)])))),hint('Internal transfers use 80% of spot plus any import duty. Each company books its side of the sale. Markets fill shortfalls. Stores and warehouses carry pooled finished units at average cost.'))
}
function ownershipPage(c,t){
 let o=ct(c.parent)||S,child=children(c)
 function issueEquity(){
 guard(c)
 popup('Raise equity',stack(p('Issue new shares for company cash. Your ownership dilutes proportionally. Three consecutive losses without majority control can cost you the CEO role.'),number('raise','New investor ownership (%)',20),toggle('ipo','Public offering',!!c.public,'Public shares receive a 12% valuation premium. Listing requires 12 months of history.'),hint('Current valuation • '+exact(valuation(c)))),primary('Review offer',()=>{
 let a=N('raise',1,65)/100,pub=check('ipo')||c.public
 if(pub&&c.hist.length<12)throw Error('Operate for 12 months before listing.')
 let funds=valuation(c)*(pub?1.12:.85)*a/(1-a)
 if(funds<100)throw Error('Build more value first.')
 confirmDo('Approve dilution?',`Raise ${exact(funds)} and retain ${pct(c.share*(1-a)/100)}.`,()=>{c.cash+=funds;c.share*=1-a;c.public=pub;refresh('Equity issued.')},'Issue shares')
 }))
 }
 function buyBack(){
 popup('Repurchase equity',stack(number('buyPct','Percentage points',+(100-c.share).toFixed(4)),p('The owning account pays a 15% premium over fair value. Buy back a majority to reclaim the CEO role.')),primary('Buy shares',()=>{
 let n=Math.min(100-c.share,N('buyPct',.001,100-c.share+.001)),cost=valuation(c)*1.15*n/100
 charge(o,cost);c.share=Math.min(100,c.share+n);if(c.share>50)c.ousted=false;refresh('Ownership updated.')
 }))
 }
 return stack(group('three',metric('Ownership',pct(c.share/100),o===S?'Personal holding':o.name),metric('Holding value',money(valuation(c)*c.share/100)),metric('Status',c.public?'Public':'Private',forms[c.form])),two(card('Capital structure',stack(bar(c.share),sm(`${c.ousted?'Board appointed CEO':c.share>50?'Majority control':'Board can replace you'} · ${c.losses} consecutive losses`),actions(btn('Raise equity',issueEquity,'',c.form==0||c.ousted||c.share<5),btn('Buy back',buyBack,'',c.share>=99.999),btn('Sell shares',()=>secondary(c),'',c.form==0||c.share<=1||c.ousted)),number('payout','Distribute profit (%)',c.div),btn('Set dividend policy',()=>{guard(c);c.div=N('payout',0,100);refresh('Policy updated.')}),sm('Dividends are paid monthly above your minimum reserve. Outside owners receive their percentage.'))),card('Corporate actions',stack(btn('Reorganize ownership',()=>reorganize(c),'',c.ousted),btn('Launch subsidiary',()=>catalog(c.k,c.city,c.id),'',c.form==0||c.ousted),btn('Buy a competitor',()=>marketBrowser(t.id)),btn('Sell my interest',()=>confirmDo('Exit '+c.name+'?',`Receive ${exact(valuation(c)*c.share/100*.86)} after sale costs. Dispose of subsidiaries first. Any uncovered personal guarantees still apply.`,()=>{guard(c);closeFirm(c,valuation(c)*c.share/100*.86);go('companies')},'Sell',true),'negative',!!child.length),btn('Liquidate',()=>confirmDo('Liquidate '+c.name+'?',`You recover your share of ${money(Math.max(0,book(c)-fixed(c)*.3))} after selling equipment. Guarantees may be called.`,()=>{guard(c);closeFirm(c,Math.max(0,book(c)-fixed(c)*.3)*c.share/100);go('companies')},'Liquidate',true),'negative',!!child.length)))),card('Subsidiaries',tree(c.id)||p('No subsidiaries yet.')))
}


function reorganize(c){
 guard(c)
 function eligible(z){if(z==c||!controlled(z)||z.form==0||z.share<99.999)return false
 let p=z;while(p){if(p===c||p.share<99.999||p.ousted)return false;p=ct(p.parent)}
 return true}
 let old=ct(c.parent);if(old&&!eligible(old))throw Error('The parent must be wholly owned to move an existing stake.')
 let fee=permit(c.k)*2
 popup('Reorganize ownership',stack(p('Transfer your current stake between wholly owned parents. Each company keeps its locations, staff, debts and contracts. Dividends flow to the new parent.'),sel('ownForm','Company structure',c.share<99.999||children(c).length?[[2,'Private company'],[3,'Holding company']]:[[0,'Sole owner'],[2,'Private company'],[3,'Holding company']],c.form),sel('newOwner','New direct owner',[[0,'Founder'],...S.cos.filter(eligible).map(z=>[z.id,z.name])],c.parent),sm('Filing cost · '+exact(fee))),primary('File transfer',()=>{
 let p=+v('newOwner'),form=+v('ownForm')
 if(p===c.id||p&&!eligible(ct(p)))throw Error('Invalid ownership structure.')
 if(c.public&&form==0)throw Error('Public firms cannot convert to sole ownership.')
 charge(c,fee);c.parent=p;c.form=form;refresh('Structure updated.')
 }))
}

