
const physical=t=>['raw','store','factory','food'].includes(t.model)||['Defense & aerospace','Property & building'].includes(t.group)
const operatingModels={
'Local services':['Scheduling','One-off bookings','Neighborhood routes','Maintenance plans','Clients on plans','Route optimizer','Electric service fleet'],
'Food & dining':['Kitchen model','Counter service','Drive-through','Chef’s menu','Delivery orders','Smart ovens','Predictive prep'],
'Retail & online':['Distribution','Direct retail','Flash sales','Membership store','Repeat shoppers','Smart checkout','Demand forecasting'],
'Farming & fishing':['Harvest','Seasonal harvest','Intensive harvest','Regenerative production','Yield index','Precision sensors','Climate adaptation'],
'Resources':['Extraction','Balanced output','Deep extraction','High-grade screening','Reserves remaining','Remote drilling','Mineral recovery'],
'Energy & utilities':['Grid dispatch','Spot dispatch','Peak supply','Long-term tariffs','Power under contract','Grid storage','Demand response'],
'Processing':['Process control','Batch runs','Continuous runs','High purity','Reject rate','Closed-loop cooling','Automated inspection'],
'Manufacturing':['Assembly line','Standard shift','Second shift','Precision builds','Warranty claims','Robotic assembly','Digital fabrication'],
'Technology':['Licensing','Perpetual license','Free tier','Recurring license','Active subscriptions','Edge hosting','Adaptive computing'],
'Transport & logistics':['Fleet strategy','Scheduled routes','Hub and spoke','Express network','Fleet utilization','Route prediction','Autonomous handling'],
'Property & building':['Projects','Open bids','Volume builds','Design & build','Backlog','Modular construction','Energy retrofits'],
'Defense & aerospace':['Procurement','Civilian orders','Contract manufacturing','Certified supply','Contract volume','Composite fabrication','Orbital logistics'],
'Finance':['Underwriting','Balanced book','High yield','Secured accounts','Delinquency rate','Underwriting analytics','Instant settlement'],
'Arts & media':['Distribution','Single release','Ad supported','Subscriber access','Paying subscribers','Virtual production','Immersive content'],
'Hospitality & sports':['Booking','Walk-ins','Group bookings','Season passes','Occupancy','Dynamic booking','Immersive suites'],
'Health & education':['Enrollment','Individual sessions','Group sessions','Continuing care','Returning clients','Remote access','Adaptive tutoring'],
'Professional services':['Billing','Hourly','Fixed fee','Retainer','Clients on retainer','Digital workflow','Smart contracts']}
const sectorsWithRetention=['Local services','Technology','Arts & media','Retail & online','Health & education','Professional services']
const upgradePrice=c=>round(type(c).cost*.31*units(c)+scale(type(c))*.045*units(c))
function roster(c){
 if(c.staff>9||c.autoHR||policy(c,'People')||S.opt.hr==2){c.roster=[];return}
 while(c.roster.length<c.staff){let j=c.roster.length,seed=hash(c.name+'-'+c.id+' '+j)
 c.roster.push({name:first[seed%first.length]+' '+last[(seed+j)%last.length],skill:63+seed%24,wage:100,join:S.t})}
 c.roster.length=c.staff
}
function headCountQuality(c){return !c.roster?.length?1:1+((sum(c.roster,e=>e.skill)/c.roster.length)-75)*.0023*c.staff/Math.max(labor(c),1)}
function strategy(c,t,gross){
 let n=c.focus,kind=t.group,cap=1,demand=1,price=1,rating=0,fees=0,input=1,metric='—'
 if(n==1){demand=1.21;price=.91;cap=1.18;rating=-.13;fees=gross*.019}
 if(n==2){demand=.865;price=1.19;cap=.94;rating=.19;fees=gross*.023;input=1.055}
 if(c.upgrades?.includes(0))cap*=1.115
 if(c.upgrades?.includes(1)){input*=.9;rating+=.07}
 cap*=headCountQuality(c)
 if(sectorsWithRetention.includes(kind)){
 let retention=clamp((c.rating-1)*.21+(n==2?.16:0),.22,.94)
 c.regular=(c.regular||0)*retention+(c.last?.sold||0)*[.055,.04,.146][n]
 c.regular=Math.min(c.regular,t.cap*units(c)*.65)
 demand+=c.regular/(t.cap*units(c))*.49
 metric=num(c.regular)
 }else if(kind=='Resources'){
 let max=t.cap*units(c)*144
 c.depleted=(c.depleted||0)+(c.last?.made||0)
 let remaining=Math.max(0,max-c.depleted),charge=round(t.cost*.36*units(c))
 if(remaining<t.cap*units(c)*3&&c.autoCare&&c.cash>=charge+c.floor&&charge<=c.ceiling){c.cash-=charge;c.depleted=0;remaining=max;issue(c.name+' renewed extraction rights',money(charge)+' invested in reserve rights.','info',c.id)}
 cap*=clamp(remaining/(t.cap*units(c)*8),0,1);metric=pct(remaining/max);if(n==1)cap*=1.13
 }else if(kind=='Farming & fishing'){
 let yieldFactor=(.88+.24*rnd())*(n==2?1.03:1)
 cap*=yieldFactor;metric=pct(yieldFactor)
 }else if(kind=='Energy & utilities'){
 let fixedShare=[0,.18,.72][n];demand+=fixedShare*.21;price*=1-fixedShare*.09
 metric=pct(fixedShare)
 }else if(kind=='Processing'||kind=='Manufacturing'){
 let reject=clamp(.015+(100-c.morale)*.00045+(n==1?.023:n==2?-.012:0)-c.patents*.001,.004,.17)
 fees+=reject*(c.last?.sales||0)*.6;metric=pct(reject)
 }else if(kind=='Finance'){
 let delinquency=[.035,.094,.011][n]+Math.max(0,1-S.index)*.69
 fees+=delinquency*(c.last?.sales||0);metric=pct(delinquency);if(n==1)price*=1.16
 }else if(kind=='Food & dining'){
 let rate=[.12,.38,.05][n];metric=pct(rate);fees+=rate*(c.last?.sales||0)*.11
 }else if(kind=='Transport & logistics'||kind=='Hospitality & sports'){
 let fill=c.last?clamp(c.last.sold/Math.max(c.last.capacity,.1),0,1):0
 fees+=(1-fill)*gross*.022;metric=pct(fill)
 }else if(kind=='Property & building'){
 c.backlog=clamp((c.backlog||0)*.57+Math.max(0,(c.last?.demand||0)-(c.last?.sold||0))*.5,0,t.cap*units(c)*.55)
 demand+=c.backlog/(t.cap*units(c));metric=num(c.backlog)+' units'
 }else if(kind=='Defense & aerospace')metric=num(sum(c.contracts,q=>q.qty))+' / mo'
 if(c.brandPlan==1){demand*=1+Math.min(.16,c.ads*.025);fees+=gross*.012}
 if(c.brandPlan==2){rating+=.17;fees+=gross*.016}
 if(c.compliance==1)fees+=gross*.007
 if(c.compliance==2){fees+=gross*.015;rating+=.11}
 return {cap,price,rating,demand,fees,input,metric}
}
function advanceAutomation(c){
 const t=type(c),budget=cost=>c.cash>=cost+c.floor&&c.ceiling>=cost
 if(c.researchAuto&&S.opt.innovation&&c.tech<S.tech&&budget(upgradePrice(c))){
 let price=upgradePrice(c);c.cash-=price;c.tech=S.tech;issue('Technology upgraded',c.name+' invested '+money(price)+'.', 'good',c.id)}
 if(S.opt.expansion!==2&&c.stockAuto&&physical(t)&&S.t%3==0&&sum(c.sites,used)>=sum(c.sites,s=>s.limit)*c.stockGoal/100){
 let q=quote(t,c.k,c.city),cost=round(q.cost*.52)+round(Math.max(1100,t.cost*.17)*localCost(c.k,c.city)*mult()),full=cost+q.fee
 if(budget(full)&&c.sites.length<1000){c.cash-=full;c.sites.push(site(c.k,c.city,'Warehouse',0,cost,t));issue('Warehouse opened',c.name+' bought land and added '+num(t.cap*2)+' storage slots for '+money(full)+'.', 'good',c.id)}
 }
 if(c.contractsAuto&&controlled(c)&&!(c.bidNext>S.t)&&!c.contracts.length&&S.t%3==0){
 let offer=tender(c)
 placeBid(c,offer,offer.guide*.94,true)
 }
 if(c.supplierDeal&&c.supplierDeal.until<S.t){
 let d=c.supplierDeal
 if(d.renew&&budget(d.cost)){c.cash-=d.cost;d.until+=d.length}else c.supplierDeal=null
 }
}


function strategyPage(c,t){
 let [title,...arr]=operatingModels[t.group],n=c.focus,can=physical(t),h=c.last,planInfo=[
 'Standard capacity, overhead and customer expectations.',
 '18% more capacity and 21% more leads. Buyers expect 9% lower prices. Extra shifts add overhead and reduce satisfaction slightly.',
 'Buyers accept about 19% higher prices. Demand starts smaller, each order costs more and the service earns stronger reviews.']
 let options=arr.slice(0,3).map((name,i)=>btn(`<div>${split(b(name),n==i?badge('Active'):sm('Choose'))}${p(planInfo[i])}</div>`,()=>{guard(c);c.focus=i;refresh(name+' selected. Automatic pricing reflects the new model.')},'full pageBtn '+(i==n?'positive':'')))
 let detail=card(title,stack(...options,metric(arr[3],h?.metric||'—','Last settlement'),sm('Changing positioning affects perceived value. Adjust your price under Products or choose a pricing policy in Operations.')))
 let lab=card('Technology roadmap',stack(split(b('Generation '+(c.tech+1)),badge(c.patents+' patents','blue')),bar(c.progress),p(S.opt.innovation?'Research produces patents. New standards spread every two years.':'Market innovation is disabled.'),...arr.slice(4).map((name,i)=>{
 let owned=c.upgrades?.includes(i),ready=Math.max(S.tech,c.tech)>=i+1,cost=round((.18*t.cost+scale(t)*.14)*units(c)*(1+i*.43))
 return tile(stack(b(name),sm(i?'Reduce component costs 10% and improve satisfaction.':'Increase permanent capacity by 11.5%.'),owned?badge('Installed'):btn(ready?'Install · '+money(cost):'Unlock at generation '+(i+2),()=>{guard(c);charge(c,cost);if(!c.upgrades)c.upgrades=[];c.upgrades.push(i);refresh('Installed '+name+'.')},'',!ready||!S.opt.innovation)))
 }),t.group=='Resources'?btn('Renew rights · '+money(t.cost*.36*units(c)),()=>{guard(c);charge(c,t.cost*.36*units(c));c.depleted=-(c.last?.made||0);refresh('Reserve rights renewed.')}):''))
 let standing=card('Standing orders',stack(sel('channel','Customer acquisition',['Organic & local','Paid acquisition · 1.2% extra','Loyalty program · 1.6% extra'],c.brandPlan),sel('compliance','Compliance program',['Standard','Internal audits · 0.7%','Independent oversight · 1.5%'],c.compliance),
 toggle('fundTech','Keep technology current',c.researchAuto,'Use surplus cash within the Team approval ceiling.'),toggle('bidauto','Bid on public contracts',c.contractsAuto,'Offer 6% below reference every quarter without an active order.'),
 can?stack(toggle('wareauto','Build overflow warehouses',c.stockAuto,'Purchase land and storage within the Team spending limit. Set a compatible fill limit in Operations.'),number('stockTarget','Build when occupied (%)',c.stockGoal),sel('release','Sell stock automatically',['Manual or internal use','Above target price','Keep half and clear excess'],c.release),number('releaseAt','Market price trigger (% of base)',round(c.releaseAt*100))):'',
 primary('Save orders',()=>{guard(c);let x={brandPlan:+v('channel'),compliance:+v('compliance'),researchAuto:check('fundTech'),contractsAuto:check('bidauto')};if(can)Object.assign(x,{stockAuto:check('wareauto'),stockGoal:N('stockTarget',1,100),release:+v('release'),releaseAt:N('releaseAt',40,180)/100});Object.assign(c,x);refresh('Standing orders saved.')}),sm('Percentages in this section use full-capacity monthly sales as a baseline.')))
 let deals=card('Sourcing agreements',stack(c.supplierDeal?hint(`${pct(c.supplierDeal.discount)} discount through ${month(c.supplierDeal.until)} · ${c.supplierDeal.renew?'Auto-renew':'Fixed term'}`,'green'):p('Negotiate a recurring price for components from outside your group.'),btn('Negotiate supply',()=>supplierDeal(c),'',!c.products.some(p=>keys(p.inputs).length)),c.supplierDeal?btn(c.supplierDeal.renew?'Stop auto-renewal':'Renew automatically',()=>{guard(c);c.supplierDeal.renew=!c.supplierDeal.renew;refresh()}):''))
 return two(stack(detail,lab),stack(standing,deals,forecastCard(c)))
}
function supplierDeal(c){
 guard(c)
 let t=type(c),vendor=brands[(t.id+floor(S.t/6))%brands.length]+' Procurement',length=12,gross=scale(t)*units(c),cost=round(gross*recipeCost[t.model]*.52),rate=9,rounds=3
 function show(msg){
 popup(vendor,stack(hint(msg),rows([['Term',length+' months'],['Upfront retainer',exact(cost)],['Input discount',rate+'%'],['Rounds left',rounds]]),number('discount','Ask for a discount (%)',rate+3),sm('Covers all external component purchases. Replaces your previous deal. The same fee is due on renewal.')),
 btn('Counter',()=>{let offer=integer('discount',rate,35),ceiling=12+floor(S.skills*.28+managerQuality(c,'Supply')*5+S.rep*.021)
 if(offer<=ceiling){rate=offer;rounds=0;show('Agreed. Your terms are ready for signature.')}
 else {rate=Math.min(ceiling,rate+1);rounds--;show('The supplier can improve the discount, but will not go that far.')}},'',!rounds)+primary('Sign agreement',()=>{charge(c,cost);c.supplierDeal={discount:rate/100,cost,length,until:S.t+length,renew:true};refresh('Contract signed.')}))
 }
 show('We can pool your orders across locations. We charge a retainer for priority purchasing.')
}
function forecastCard(c){
 return card('What if?',stack(p('Compare margins at different price points before committing to a change.'),btn('Run price study',()=>forecast(c))))
}
function forecast(c){
 let original=S,id=c.id,results=[]
 try{
 for(let factor of [.83,.93,1,1.08,1.18,1.28]){
 S=copy(original)
 let test=ct(id);test.priceMode=0;test.pricingAssist=false
 for(let p of test.products)p.price=round(p.price*factor*100)/100
 tick()
 results.push([pct(factor),num(test.last?.demand||0),money(test.last?.sales||0),amt(test.last?.profit||0)])
 }
 }finally{S=original}
 popup('One-month price study',stack(p('Estimated next month using your current list prices and mix. Each scenario holds market conditions constant. Actual results vary.'),table(['Price','Demand','Revenue','Profit'],results),sm('Includes interest, existing agreements and recurring costs. No time passed and no prices changed.')),primary('Edit pricing',()=>company(id,'Products')),true)
}


const priceBook={
 Electronics:{Smartphone:699,Tablet:549,Gamepad:90,Laptop:1250,Desktop:1500,Smartwatch:320,Headphones:169,Keyboard:110,Router:149,Camera:890},
 'Apparel brand':{Hoodie:62,'T-shirt':27,Jacket:115,Joggers:45,Hat:26},
 'Pizza restaurant':{Calzone:13,Breadsticks:7,'Deep dish':29},
 'Burger shop':{Fries:5,Sliders:10},'Coffee shop':{Espresso:3,'Cold brew':5,Mocha:7},
 'Vehicle assembly':{'Electric car':46000,Pickup:49500,Van:42000,SUV:48200},
 'Semiconductor fab':{'Mobile processor':110,'Graphics processor':430},'Battery factory':{'Power bank':55,'Storage cell':230},
 Airline:{'Business class':1150,Charter:2400},Hotel:{Suite:340,Double:215},
 'Military contractor':{'Protective gear':1750,'Field kitchens':27500,'Base support':25000,'Communications kits':8750,'Transport vehicles':129000}
}
const itemPrice=(t,item)=>priceBook[t.name]?.[item]||t.price
const equivalents=(t,item)=>itemPrice(t,item)/t.price
function featureSets(t){
 if(t.name=='Electronics')return [['Processor tier','Efficiency','Balanced','Flagship'],['Enclosure','Indoor','Splash resistant','Rugged'],['Power system','Plug-in','Standard','Extended life']]
 if(['Apparel brand','Garment factory','Jersey resale'].includes(t.name))return [['Fabric weight','Lightweight','Midweight','Heavyweight'],['Stitching','Standard','Reinforced','Custom'],['Finish','Plain','Printed','Embroidered']]
 if(t.model=='food')return [['Ingredient origin','Bulk','Regional','Local farm'],['Preparation','Ready-made','Fresh','Made to order'],['Packing','Paper','Recyclable','Reusable']]
 if(t.model=='digital')return [['License','Individual','Team','Enterprise'],['Support','Community','Help desk','Dedicated'],['Hosting','Shared','Managed','Dedicated']]
 if(t.model=='freight')return [['Routing','Consolidated','Direct','Express'],['Insurance','Basic','Standard','Full'],['Availability','Weekdays','Daily','24/7']]
 if(t.model=='service')return [['Turnaround','Flexible','Scheduled','Priority'],['Support','Basic','Standard','Dedicated'],['Coverage','Local','Regional','Nationwide']]
 if(t.model=='venue')return [['Access','General','Reserved','Exclusive'],['Amenities','Minimal','Standard','Full service'],['Flexibility','Fixed','Flexible','Anytime']]
 return [['Specification','Economy','Standard','Bespoke'],['Inspection','Batch','Sampled','Individual'],['Warranty','Basic','One year','Extended']]
}
const specs=p=>p.specs||[1,1,1],specCost=p=>1+sum(specs(p),(x)=>x-1)*.065,specValue=p=>1+sum(specs(p),(x)=>x-1)*.046,specAppeal=p=>sum(specs(p),x=>x-1)*.055
function cityAppeal(t,s){
 let tiny=['Proctor','Manono','Thimphu','Yaren','Thunder Bay'].includes(s.city),local=['service','food','venue','store'].includes(t.model),variety=.89+(hash(t.name+'•'+s.city)%24)*.01
 let cityScale=local?(tiny?.85:s.city=='Duluth'?.975:1):1
 return variety*cityScale
}
function priceReport(t,id,key,city,role,franchise,hqi=0){
 // Work on a small projection of the current book, with no effect on the random stream.
 let original=S
 try{
 S={...original,gov:copy(original.gov),cos:[],logs:[],t:original.t+1}
 let q=quote(t,key,city),c=fresh(t,key,city,'Preview',q.cost,q.float);installHQ(c,hqi,officeBudget(key,city,hqi))
 if(role==2)delegate(c)
 if(role==1){c.work=false;c.staff=required(c)}
 if(franchise){c.brand=78;c.rating=4.14;c.license=6}
 c.created--;S.cos.push(c);let b=plan(c);fulfill([b]);settle(b)
 return b.h
 }finally{S=original}
}


function groupPolicy(){
 guard()
 let cos=S.cos.filter(controlled)
 let options=[['autoHR','Staffing'],['autoCare','Maintenance'],['autoStock','Input sourcing'],['autoSites','Expansion'],['central','Cash sweeps'],['contractsAuto','Bidding'],['researchAuto','Tech upgrades'],['alert','Offers']]
 let fields=options.map(([key,title])=>sel('bulk'+key,title,['Keep existing','Enable','Disable']))
 let rules=grid(...fields)
 popup('Portfolio instructions',stack(p('Set the same standing orders across your companies. Leave a rule unchanged to preserve local decisions.'),sel('scope','Apply to',[[0,'All controlled companies'],[-1,'All with a CEO'],[-2,'All subsidiaries'],...cos.map(c=>[c.id,c.name+' and immediate subsidiaries'])]),rules,grid(sel('bulkPrice','Pricing',['Keep existing','Manual','Fair value','Volume','Premium','Respond to demand']),sel('bulkDiv','Dividends',['Keep existing','Retain all','25%','50%','75%','100%'])),toggle('fillroles','Appoint missing CEOs',false,'Adds management salaries and replaces your shifts. Review total cost before confirming.'),toggle('catchUp','Fill understaffed positions',false,'Hire up to current operating capacity once.')),primary('Review changes',()=>{
 let n=+v('scope'),a=cos.filter(c=>!n||n==-1&&ceo(c)||n==-2&&c.parent||n>0&&(c.id==n||c.parent==n))
 if(!a.length)throw Error('There are no matching businesses.')
 let plan=Object.fromEntries(options.filter(([k])=>+v('bulk'+k)).map(([k])=>[k,+v('bulk'+k)==1]))
 if(+v('bulkPrice'))plan.priceMode=+v('bulkPrice')-1
 if(+v('bulkDiv'))plan.div=(+v('bulkDiv')-1)*25
 let exec=check('fillroles'),staff=check('catchUp'),add=a.filter(c=>exec&&!ceo(c))
 confirmDo('Apply to '+a.length+' companies?',`${add.length} new CEOs at ${exact(sum(add,c=>managerPay(c,'CEO')))} total per month, plus replacement staff. Existing managers retain authority over their departments.`,()=>{
 for(let c of a){if(add.includes(c))delegate(c);Object.assign(c,plan);if(c.autoHR||policy(c,'People')||S.opt.hr==2)c.staff=need(c);else if(staff)c.staff=Math.max(c.staff,need(c));roster(c)}
 refresh('Instructions applied across your portfolio.')
 },'Apply changes')
 }),true)
}
function portfolioOverview(){
 let cos=S.cos,internal=sum(cos,c=>c.last?.group||0),sales=globalVol()-internal,profit=sum(cos,c=>c.last?.profit||0)
 let cost=sum(cos,c=>c.last?.payroll||0),per=cos.filter(ceo).length
 let rows=cos.map(c=>[tiny(c.name,()=>company(c.id)),c.team.CEO?.name||'Founder',hours(c)+'h',money(c.cash),money(c.last?.sales||0),amt(c.last?.profit||0),tiny('Manage',()=>company(c.id,'Team'))])
 return stack(group('four',metric('Outside sales',money(sales),'Last month','blue'),metric('Combined profit',money(profit),'Before distributions',good(profit)),metric('Payroll',money(cost),num(sum(cos,c=>c.staff+keys(c.team).length))+' employees'),metric('Delegated',per+' / '+cos.length,'Companies with CEOs','violet')),card('Management desk',stack(table(['Business','CEO','Time','Cash','Sales','Profit',''],rows),sm(`Outside sales exclude ${money(internal)} of cross-company transactions. Individual figures include them.`)),tiny('Bulk instructions',groupPolicy,'positive')))
}
function lineResults(c){
 let a=c.last?.detail||[],k=hash(c.name+S.t),q=c.last
 if(!q)return ''
 let m=sum(a,d=>d.marketUnits),pools=[0,0,0]
 for(let d of a){for(let j of [0,1,2])pools[j]+=d.marketUnits*(d.segment==j?.63:.185)}
 return stack(card('Retail breakdown',stack(table(['Line','Made','Requested','Retail units','Stored','Input bill'],a.map(d=>[d.name,num(d.make),num(d.wish),num(d.marketUnits),num(d.held),money(d.spend)])),m>0?group('three',...pools.map((v,i)=>tile(sm(audiences[i]+' buyers'),b(pct(v/m)),bar(v/m*100,['blue','green','violet'][i])))):sm('No retail orders this month.'),sm('Demand is estimated from price, product fit, brand awareness and service quality. Buyer mix is modeled from the audience of each product.'))),two(card('Where revenue came from',rows([['Direct customer sales',exact(sum(a,x=>x.marketUnits*x.price))],['Public contracts',exact(q.orders)],['Group transfers',exact(q.group)],['Royalties',exact(q.royalties)],['Other buyers',exact((q.releaseSales||0)+sum(a,x=>x.sales-x.marketUnits*x.price))]])),forecastCard(c)))
}

