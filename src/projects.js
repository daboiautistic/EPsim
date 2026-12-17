
const cases={
 'Local services':[
 'An apartment block opens','The tenants need a regular provider. The building manager can offer access to every floor, or you can sign households one at a time.',
 ['Take the master agreement',6,5,34,10,-11,0,-.04],['Offer reserved time slots',9,4,7,-6,12,3,.25]],
 'Food & dining':[
 'Lunch at the arena','A renovated arena is opening across town. You have one kitchen and the organizers are offering two placements.',
 ['Run the concourse counter',6,11,38,18,-8,6,-.12],['Cater the private boxes',6,8,6,-5,22,14,.18]],
 'Retail & online':[
 'The returns pile','A distributor will supply open-box stock if you handle returns. Regrade the merchandise or use it for outlet sales.',
 ['Launch an outlet',6,5,32,13,-14,-19,-.23],['Certify every return',9,8,9,-9,12,-7,.24]],
 'Farming & fishing':[
 'A co-op has spare capacity','Nearby producers are splitting the cost of shared equipment. The pack house and the sorting line each have one slot available.',
 ['Lease the pack house',9,12,15,28,-7,-10,0],['Sort for premium grades',9,7,-4,-10,23,6,.21]],
 'Resources':[
 'A new survey comes in','Engineers found two workable areas on your concession. A shallow layer is cheaper to extract. The deeper one is higher grade.',
 ['Move to the shallow layer',12,10,9,24,-8,-18,-.09],['Pursue high-grade output',12,12,11,-13,24,10,.25]],
 'Energy & utilities':[
 'Peak demand is shifting','The grid operator expects more demand at night. Choose between a stable supply agreement and selling into the peak.',
 ['Guarantee a base load',12,6,29,9,-9,-6,.07],['Reserve peak capacity',6,8,4,-6,18,8,.18]],
 'Processing':[
 'The mill has a waiting list','A toll processor has a gap in production. You can take over a full run or commission a small, high-spec batch.',
 ['Book the whole run',6,12,18,32,-8,-8,-.06],['Order a specialty batch',6,6,4,-8,22,9,.25]],
 'Manufacturing':[
 'Changeover week','Your production engineer has a window to refit the line. The team can optimize for longer runs or fewer defects.',
 ['Standardize the line',12,11,9,23,-5,-13,-.06],['Add final inspection',12,7,5,-8,14,3,.36]],
 'Technology':[
 'A platform opens its marketplace','The platform has room for a featured partner. A broad launch will bring support costs. A private integration will tie up the development team.',
 ['Go on the front page',6,11,41,16,-8,12,-.17],['Build the private integration',9,6,3,-9,24,4,.23]],
 'Transport & logistics':[
 'The empty return leg','A terminal operator offers regular traffic on a quiet stretch. Another client will pay a premium for reserved departures.',
 ['Fill the return trip',9,6,22,16,-9,-14,0],['Guarantee departures',9,8,6,-8,18,5,.3]],
 'Property & building':[
 'A district is being redeveloped','The planning board wants a lead partner. Compete for repeatable work across several blocks or focus on the landmark property.',
 ['Standardize the blocks',12,16,24,21,-9,-8,-.07],['Take the landmark',12,10,3,-11,23,9,.33]],
 'Defense & aerospace':[
 'A supplier loses certification','A prime contractor needs a replacement partner. It will fund volume purchases or pay a premium for independent inspection.',
 ['Fill the supply gap',9,13,33,18,-6,5,0],['Certify each shipment',12,9,3,-12,21,6,.32]],
 'Finance':[
 'A large employer needs a partner','A local employer is changing its benefits package. You can serve everyone on standard terms or provide individual appointments.',
 ['Enroll the whole payroll',9,8,36,15,-11,-6,-.07],['Offer dedicated advisers',9,6,4,-7,18,7,.29]],
 'Arts & media':[
 'The rights auction','A distributor wants a first window. Your producer favors a release through independent venues where you can set higher prices.',
 ['Take wide distribution',6,6,45,23,-17,-7,-.07],['Keep independent rights',12,11,6,-7,20,8,.24]],
 'Hospitality & sports':[
 'The city wins a tournament','Travel coordinators want to book early. You can fill blocks of capacity with team packages or keep space open for supporters.',
 ['Offer team packages',6,6,36,12,-12,-5,.04],['Host visiting supporters',6,9,13,-2,16,9,.19]],
 'Health & education':[
 'A waiting list across town','Another provider is renovating. You can take a large number of short appointments or reserve time for a smaller group.',
 ['Open additional sessions',6,7,32,22,-6,4,-.17],['Provide individual follow-up',9,7,6,-9,18,8,.35]],
 'Professional services':[
 'A partner is retiring','A retiring partner wants a home for their clients. Bid for the full book or bring over the specialist accounts.',
 ['Absorb the practice',12,14,37,15,-12,-4,-.09],['Select specialist accounts',12,9,7,-7,17,6,.27]]
}
function caseFor(c){return cases[type(c).group]}
function projectCost(c,i){return round(scale(type(c))*units(c)*caseFor(c)[i+2][2]/100)}
function projectEffect(c){
 let a=c.project
 if(!a)return null
 return caseFor(c)[a.choice+2]
}
function applyProject(c,mod){
 let e=projectEffect(c);if(!e)return
 mod.demand*=1+e[3]/100;mod.cap*=1+e[4]/100;mod.price*=1+e[5]/100;mod.input*=1+e[6]/100;mod.rating+=e[7]
}
function projectSettled(c,h){
 let a=c.project;if(!a)return
 a.profit+=h.profit;a.revenue+=h.sales;a.age++
 let e=projectEffect(c)
 if(a.age>=e[1]){
 let diff=a.profit-a.fee-a.baseline*a.age
 issue(e[0]+' completed',`${c.name} earned ${money(a.profit-a.fee)} after its project fee. That’s ${delta(diff)} against keeping the prior monthly profit for ${a.age} months. Market changes also affected results.`,diff>=0?'good':'warn',c.id)
 c.project=null
 }
}
function caseTitle(q){return q.i==9?caseFor(ct(q.cid))[0]:events[q.i][0]}
function describeEffects(e){return [['Demand',e[3]],['Capacity',e[4]],['Fair price',e[5]],['Input costs',e[6]],['Review',e[7]]].filter(x=>x[1]).map(([k,v])=>`${k} ${v>0?'+':''}${v}${k=='Review'?' ★':'%'}`).join(' · ')}
function startProject(q,i){
 let c=ct(q.cid);guard(c)
 if(c.project)throw Error('Finish the current project first.')
 let fee=projectCost(c,i);charge(c,fee)
 c.project={choice:i,age:0,fee,profit:0,revenue:0,baseline:avgProfit(c)}
 S.queue=S.queue.filter(x=>x.id!=q.id)
 issue(projectEffect(c)[0],c.name+' committed '+money(fee)+' through '+month(S.t+projectEffect(c)[1]-1)+'.','good',c.id)
}
function projectModal(q){
 let c=ct(q.cid),[title,desc,...choices]=caseFor(c)
 popup(title,stack(split(b(c.name),badge(c.city,'blue')),p(desc),...choices.map((e,i)=>tile(stack(split(b(e[0]),sm(e[1]+' months')),p(describeEffects(e)),primary('Commit · '+exact(projectCost(c,i)),()=>{startProject(q,i);refresh('Project started. Check your company overview.')},!controlled(c))))),sm('The fee comes out of company cash now. Review your prices to capture changes in what buyers will pay. Declining has no penalty. Expires '+month(q.until)+'.')),btn('Pass',()=>{resolve(q,false);refresh('Offer declined.')}))
}
function projectCard(c){
 let a=c.project,e=projectEffect(c)
 if(!a)return ''
 return card(e[0],stack(bar(100*a.age/e[1]),sm(describeEffects(e)),split(sm('Profit during project, less setup fee'),amt(a.profit-a.fee))),badge((e[1]-a.age)+' months left','blue'))
}

