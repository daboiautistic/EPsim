
const recipeCost={service:.14,store:.46,factory:.39,food:.31,digital:.12,freight:.27,project:.42,venue:.17,raw:.26}
const recipes={'Electric car':['Batteries','Steel','Chips'],'E-bike':['Batteries','Aluminum'],Keyboard:['Chips','Aluminum'],Headphones:['Chips','Batteries'],Gamepad:['Chips','Batteries'],Router:['Chips','Copper'],Fries:['Potatoes'],Espresso:['Coffee'],'Cold brew':['Coffee'],Salad:['Produce'],Tacos:['Grain','Beef'],Soup:['Produce'],Donuts:['Grain','Dairy']}
function components(t,item,grade=2){
 let a=recipes[item]||t.inputs
 return t.name=='Electronics'?[...new Set([...a,['Chemicals','Glass','Aluminum','Steel','Gold'][grade]])]:a
}
const materials=Object.fromEntries(db.map(t=>[t.out,t.price])),spot=k=>(materials[k]||10)*(S.materials[k]||1)
const costFactor=p=>specCost(p)*(.7+.15*p.quality)*(.86+.14*p.size)*(1+p.style*.024)
function competitors(t){let rs=rivals(t);return S.opt.rivals&&rs.length?sum(rs,r=>r.quality/75/r.price)/3:0}
function payroll(c){let staffing=c.autoHR||policy(c,'People')||S.opt.hr==2?need(c):c.staff
 let wage=c.roster?.length&&c.roster.length==staffing?sum(c.roster,e=>e.wage)/c.roster.length/100:1
 let blend=sum(c.sites,s=>s.cap*localCost(s.k,s.city)*marketPreview(s.k).wage)/units(c)
 return (wage*staffing*Math.min(4100,scale(type(c))*units(c)*.235/required(c))*blend*c.pay/100*(1+c.training*.01)+sum(vals(c.team),m=>m.pay))*mult()}
function baseline(t){return {service:.145,raw:.165,food:.115,store:.087,digital:.168,factory:.105,venue:.155,freight:.122,project:.115}[t.model]}
function upkeep(s,t){return (s.book*.002+scale(t)*.013*(s.cap||.3))*mult()}
function freightMode(c){return c.freight==3&&!couriers().some(x=>x!=c)?1:c.freight}
function rivalDemand(r){return r.size*(r.quality/85)/r.price*.71}
function autoExpand(c){
 let t=type(c),q=quote(t,c.k,c.city),cost=q.cost+q.fee,amount=cost+q.float+c.floor
 if(!c.autoSites||S.opt.expansion===2||!c.last||S.t%3||c.sites.length>=1000||c.last.demand<.85*c.last.capacity||avgProfit(c)<=0||c.cash<amount||cost>c.ceiling)return
 let sites=[...c.sites,site(c.k,c.city,c.sites[0].kind,1,q.cost,t)]
 if(room(c,{sites})){c.cash-=cost;c.sites=sites;issue(c.name+' expanded',`Another location in ${c.city} for ${exact(cost)} under your standing instructions.`,'good',c.id)}
}
function plan(c){
 autoExpand(c)
 autoFranchise(c)
 advanceAutomation(c)
 let t=type(c),unitsMax=units(c),gross=scale(t)*unitsMax,chg=policy(c,'People')||c.autoHR||S.opt.hr==2
 if(chg)c.staff=need(c)
 roster(c);for(let e of c.roster)e.skill=clamp(e.skill+.08+.04*c.training)
 let mod=strategy(c,t,gross);mod.demand*=1+officeLevel(c)[2]
 applyProject(c,mod)
 if(policy(c,'People')&&c.morale<61)c.pay=Math.max(c.pay,108)
 if(!controlled(c)){c.ads=3;c.rd=1;c.goal=93;c.autoCare=c.autoStock=true;c.priceMode=1;c.div=50}
 c.morale=S.opt.morale?clamp(.81*c.morale+.19*(76-D()*7+(c.pay-100)*.83+c.training*1.1+managerQuality(c,'People')*9-(workload()>48&&!ceo(c)?8:0)-(c.cash<0?30:0)-(c.union&&c.pay<110?14:0))):85
 if(c.morale<45&&rnd()<.18){c.strike=1;c.union=true;issue(c.name+' walkout','Staff want a 10% pay premium. Output halved this month.','bad',c.id)}
 let service=(c.hqSpent||0)*.003,dep=0,space=0,reach=0,overhead=0,blend=0
 for(let s of c.sites){
  s.condition=S.opt.maintenance==2?100:clamp(s.condition-(.86+rnd()*1.2),18,100)
  if((c.autoCare||policy(c,'Operations'))&&S.opt.maintenance!=2){service+=upkeep(s,t);s.condition=Math.min(100,s.condition+2.05)}
  let drop=s.book*.003;dep+=drop;s.book-=drop
  space+=s.cap*(.4+.006*s.condition)*s.share/100
  let p=places[s.k],city=localCost(s.k,s.city)/p.cost
  reach+=s.cap*p.buy*p.scale*cityAppeal(t,s)*(.74+.26*city)*(s.k===c.k?1:.94)
  blend+=s.cap*tax(s.k)
  overhead+=scale(t)*baseline(t)*(s.cap||.19)*(.5+.5*localCost(s.k,s.city))
 }
 if(c.routes.length)for(let r of c.routes){service+=r.book*.004;dep+=r.book*.003;r.book*=.997}
 let fm=freightMode(c),laborRate=clamp(labor(c)/required(c),0,1.08),tech=S.opt.innovation?clamp(c.tech-S.tech,-5,4):0,rep=competitors(t),capacity=mod.cap*t.cap*space*(.76+.003*c.morale)*laborRate*(c.strike?.5:1)*(1+.035*tech+managerQuality(c,'Operations')*.07)
 c.strike=0
 if(policy(c,'Marketing'))c.ads=c.brand<65?5:2
 let season=t.name=='Snow removal'?[1.8,1.8,1.2,.3,.08,.04,.05,.1,.2,.7,1.2,1.7][(S.t-1)%12]:t.name=='Lawn care'?[.22,.25,.55,1.1,1.5,1.55,1.45,1.45,1.2,.91,.45,.25][(S.t-1)%12]:t.model=='store'&&S.t%12==0?1.38:1
 let age=S.t-c.created,launch=clamp(.75+age*.047,.79,1),crowding=S.opt.rivals?1-clamp(sum(rivals(t),r=>Math.max(0,r.size-4))*.0023,0,.15):1
 let demandBase=launch*crowding*mod.demand*t.cap*reach*(.28+c.brand*.0049+c.rating*.058+c.ads*.015+S.rep*.001)*(1-.127*D())*(1.13-rep*.137*S.opt.rivals)*S.index*(1+.045*tech)*season*(1+c.boost)*(ceo(c)?(.95+managerQuality(c,'CEO')*.1):(1+S.skills*.006-(workload()>48?.08:0)))*(.94+.12*rnd())/(1+.014*(operating(c).length-1))
 let weight=sum(c.products,p=>p.weight)||1,lines=[],demand=0,done=0,score=0,slots=0,stock=sum(c.sites,s=>s.stock)
 let tenders=sum(c.contracts,q=>q.qty),target=(c.flow==1||c.flow==2||c.flow==3||c.dest)?1:0
 for(let p of c.products){
 let factor=equivalents(t,p.item),share=p.weight/weight,base=t.price*factor*(t.model=='raw'?(S.materials[t.out]||1):1),ideal=mod.price*base*specValue(p)*(1+(p.quality-2)*.12+(p.size-1)*.064+p.segment*.028)
 if(c.priceMode){let optimal=c.last?clamp(1+(c.last.demand/Math.max(.1,c.last.capacity)-.92)*.18,.92,1.21):1.03
 p.price=Math.max(.1,round(ideal*([1,1.05,.93,1.19,optimal][c.priceMode]||1)*100)/100)}
 let ratio=p.price/ideal,taste=(hash(t.id+'trend')+floor(S.t/12))%6,fit=(p.color==taste?.055:0)+(p.style==taste%3?.025:0)+(p.segment==taste%3?.055:0)
 let wish=demandBase*share/factor*clamp(1.02+fit+(p.quality-2)*.07-(p.segment==2?.11:0),.3,1.6)*clamp(Math.pow(1/ratio,[2.65,1.94,1.6][p.segment]),.03,2)
 let make=Math.max(0,Math.min(capacity*share/factor*c.goal/100,target?Infinity:Math.max(0,wish-stock*share/factor)+tenders*share/factor))
 if(t.inputs.length&&!c.autoStock&&!policy(c,'Supply')&&S.opt.stock!=2)make=Math.min(make,c.order*share/factor)
 let rating=specAppeal(p)+mod.rating+3.86+.36*(p.quality-2)+fit*2.2+(c.morale-70)*.009-(ratio-1)*1.44-D()*.18+tech*.09+(!S.opt.shipping?0:[-.19,0,.18,.07][fm])
 lines.push({p,share,wish,make,base,ideal,rating,fit,factor,available:make,internal:0,cost:0});demand+=wish*factor;done+=make*factor;score+=share*rating;slots+=share
 }
 if(t.inputs.length&&!c.autoStock&&!policy(c,'Supply')&&S.opt.stock!=2)c.order=Math.max(0,c.order-done)
 let ads=c.ads*gross/100,research=S.opt.innovation?c.rd*gross/100:0
 let h={t:S.t,metric:mod.metric,open:c.cash,capacity,demand,made:done,sold:0,sales:0,group:0,orders:0,shipping:0,inputs:0,fromGroup:0,marketing:ads,research,payroll:payroll(c),service,dep,overhead:overhead*mult()*(1-.075*managerQuality(c,'Finance')),fees:mod.fees,cogs:0,tax:0,interest:0,principal:0,profit:0,dividend:0,payout:0,unsold:0,detail:[],sources:[],rate:blend/unitsMax}
 return {c,t,h,lines,score,fm,stock,gross,mod}
}
function withdraw(c,qty){let n=0,cost=0;for(let s of c.sites){let take=Math.min(s.stock,qty);qty-=take;s.stock-=take;n+=take;cost+=take*s.unit;if(qty<=0)break}return {n,cost}}
function storeGoods(c,qty,unit){
 let start=qty
 for(let s of [...c.sites].sort((a,b)=>a.cap-b.cap)){
 let take=Math.min(Math.max(0,s.limit*c.reserve/100-used(s)),qty)
 if(take){s.unit=(s.stock*s.unit+take*unit)/(s.stock+take);s.stock+=take;qty-=take}
 }
 return start-qty
}
function fulfill(batch){
 for(let b of batch){
 let {c,t,h,lines,fm,mod}=b
 for(let l of lines){
 let {p,make}=l,keysIn=keys(p.inputs),budget=mod.input*t.price*l.factor*recipeCost[t.model]*make*costFactor(p)*mult()*clamp(1-.015*c.patents,.76,1)
 l.cost=budget*(keysIn.length?.12:1)
 for(let key of keysIn){
 let price=spot(key),qty=budget*.88/keysIn.length/(materials[key]||10),pref=p.inputs[key]
 let src=S.opt.stock!=2&&batch.find(x=>x.t.out==key&&x.c!==c&&![2,3,4].includes(x.c.flow)&&(pref==x.c.id||pref==-1))
 let take=0,bill=0,external=1
 if(src){
 let {c:s,h:sh}=src
 for(let a of src.lines){let part=Math.min(qty-take,a.available*a.factor);take+=part;a.available-=part/a.factor;a.internal+=part/a.factor}
 if(take<qty){let w=withdraw(s,qty-take);take+=w.n;sh.cogs+=w.cost}
 if(take>0)b.score+=(s.rating-3.75)*.14*l.share/keysIn.length
 let paid=take*price*.8
 sh.sales+=paid;sh.group+=paid;sh.sold+=take;h.fromGroup+=paid;bill+=paid
 if(s.k!=c.k)bill+=paid*Math.max(0,places[c.k].tariff+market(c.k).tariff)/100
 }
 if(pref<=-2){let r=S.rivals[-pref-2];if(r&&!r.sold){external=r.price*.93;b.score+=(r.quality-75)*.004*l.share/keysIn.length}}
 let reserved=reserveInputs(c,key,Math.max(0,qty-take))
 bill+=reserved.cost;h.drawn=(h.drawn||0)+reserved.cost
 bill+=Math.max(0,qty-take-reserved.qty)*price*external*(1-(c.discount||0))*(1-(c.supplierDeal?.discount||0))
 l.cost+=bill
 h.sources.push({key,qty,take,stored:reserved.qty,bill,source:src?.c.name||''})
 }
 h.inputs+=l.cost
 }
 h.inputs-=h.drawn||0;replenish(c,h)
 let route=clamp(sum(c.routes,r=>(r.k==c.k||c.sites.some(s=>s.k==r.k))?(r.eff||.24):.07),0,.68)
 let charge=S.opt.shipping&&!['digital','service','venue'].includes(t.model)?t.price*h.made*[.018,.042,.074,.028][fm]*(1-route)*(1-managerQuality(c,'Supply')*.11):0
 h.shipping+=charge
 if(fm==3&&charge){let carrier=batch.find(b=>b.c!==c&&couriers().includes(b.c));if(carrier){h.groupFreight=charge;carrier.h.sales+=charge;carrier.h.group+=charge;carrier.h.fees+=charge*.46}}
 }
 for(let b of batch){
 let {h,c,t,lines,fm}=b
 for(let l of lines){
 let {p,make,wish,internal,factor}=l,amount=l.available,cost=l.cost/Math.max(.000001,make),lost=h.shipping>0&&fm==0&&S.opt.shipping&&rnd()<.22?amount*.055:0;amount-=lost
 let contracted=0
 for(let q of c.contracts){let n=Math.min(amount*factor,q.left??q.qty);q.left=(q.left??q.qty)-n;amount-=n/factor;h.orders+=q.price*n;h.sales+=q.price*n;h.sold+=n;contracted+=n/factor}
 let marketUnits=0
 if(c.flow!=2&&!c.dest){
 let w=withdraw(c,Math.min(wish*factor,b.stock*l.share)),direct=Math.min(wish-w.n/factor,amount)
 amount-=direct;marketUnits=w.n/factor+direct;h.cogs+=w.cost;h.sales+=marketUnits*p.price;h.sold+=marketUnits*factor
 }
 let held=[1,2].includes(c.flow)?storeGoods(c,amount*factor,cost/factor)/factor:0;amount-=held
 let outlet=c.dest?destRatio(c):.63
 let cleared=amount*factor*(c.dest?Math.min(spot(t.out)*outlet,t.price*1.35):Math.min(t.price,p.price/factor)*outlet)
 h.sales+=cleared;h.sold+=amount*factor;h.unsold+=amount*factor;h.cogs+=(make-held)*cost
 h.detail.push({name:p.name,sales:marketUnits*p.price+cleared,marketUnits,internal,held,make,wish,contracted,lost,price:p.price,segment:p.segment,spend:l.cost,ideal:l.ideal,fit:l.fit,rating:l.rating})
 }
 let onhand=sum(c.sites,s=>s.stock),limit=sum(c.sites,s=>s.limit)
 if(onhand>0&&c.release&&((c.release==1&&spot(t.out)>=t.price*c.releaseAt)||c.release==2)){
 let w=withdraw(c,c.release==1?onhand:Math.max(0,onhand-.5*limit))
 h.cogs+=w.cost;h.sold+=w.n;h.releaseSales=w.n*spot(t.out)*.92;h.sales+=h.releaseSales;h.released=w.n
 }
 if(t.model=='food'&&onhand){let waste=withdraw(c,.45*sum(c.sites,s=>s.stock));h.cogs+=waste.cost;h.spoiled=waste.n}
 for(let q of c.contracts){if(q.left>.01){h.fees+=q.left*q.price*.15;b.score-=.1}delete q.left;q.months--}
 c.contracts=c.contracts.filter(q=>q.months>0)
 }
}
function destRatio(c){let d=c.dest;if(d=='market')return .94;if(places[d])return places[d].buy*(1-(places[d].tariff+marketPreview(d).tariff)/100)*.97;if(typeof d=='string'&&d.startsWith('r')){let r=S.rivals[+d.slice(1)];return r&&!r.sold?.8+r.margin:.77}return .7}
function settle(b){
 let {c,t,h,score,gross}=b
 let {interest,principal}=serviceDebt(c);h.interest=interest;h.principal=principal
 let roy=c.franchises*scale(t)*.62*c.royalty/100*(c.rating/4)
 h.royalties=roy;h.sales+=roy;h.fees+=h.sales*c.license/100+roy*.17
 if(S.opt.legal&&S.opt.events&&rnd()<(.008+(c.rating<3?.02:0))*(1-c.compliance*.43)){
 let claim=gross*(.09+rnd()*.16);h.fees+=claim;S.rep=clamp(S.rep-(3-c.compliance));issue('Customer claim settled',c.name+' paid '+money(claim)+' in legal expenses. Audit controls reduce exposure.','warn',c.id)}
 let before=h.sales-h.cogs-h.payroll-h.overhead-h.shipping-h.service-h.marketing-h.research-h.fees-h.dep-interest
 h.tax=Math.max(0,before*h.rate);h.profit=before-h.tax
 c.cash+=h.profit+interest+h.dep+h.cogs-h.inputs
 refreshRisk(c)
 if(c.cash<0&&S.opt.sandbox){h.grant=-c.cash;c.cash=0}
 if(c.cash<0){let penalty=-c.cash*.012;c.cash-=penalty;h.interest+=penalty;h.profit-=penalty}
 h.dividend=Math.max(0,Math.min(h.profit*c.div/100,c.cash-c.floor))
 if(c.central&&S.t%3==0)h.dividend=Math.max(h.dividend,c.cash-2*c.floor)
 h.dividend=Math.min(h.dividend,distributable(c))
 c.cash-=h.dividend;h.payout=h.dividend*c.share/100
 let owner=ct(c.parent)||S;owner.cash+=h.payout;if(owner!==S)owner.received=(owner.received||0)+h.payout
 h.cash=c.cash
 c.rating=clamp(.78*c.rating+.22*(score-(h.made<h.demand*.65&&!c.dest&&c.flow!=2?.28:0)),1,5)
 c.brand=clamp(c.brand*.965+c.ads*.49+(c.rating-3)*1.12+c.franchises*.035+managerQuality(c,'Marketing')*.9,3,100)
 c.progress+=S.opt.innovation?(c.rd**.7)*2.7:0
 if(c.progress>=100){c.tech++;c.patents++;c.progress-=100;issue(c.name+' patented a process','Input costs fell and your production technology improved.','good',c.id)}
 projectSettled(c,h)
 if(c.boostLeft>0&&!--c.boostLeft)c.boost=0
 if(c.discountLeft>0&&!--c.discountLeft)c.discount=0
 c.losses=h.profit<0?c.losses+1:0
 c.distress=c.cash<0?c.distress+1:0
 if(c.distress==1)issue(c.name+' needs cash','Cover the shortfall within three more months or creditors will close the firm.','bad',c.id)
 if(c.distress>=4){closeFirm(c,Math.max(0,book(c)*.55*c.share/100));return}
 if(c.share<=50&&c.losses>=3&&!c.ousted){c.ousted=true;delegate(c);issue('Shareholders replaced you',c.name+' has a new CEO after three losses. Recover a majority to return.','warn',c.id)}
 c.hist.push(h);if(c.hist.length>36)c.hist.shift();c.last=h
 if(c.hist.length>3){let old=c.hist.at(-4);c.hist[c.hist.length-4]={t:old.t,sales:old.sales,profit:old.profit,tax:old.tax,dividend:old.dividend}}
}


const legislation=[['Business tax cut','Lower the profit tax by 2 points.'],['Fair wage package','Increase payroll rates by 4% and lift public approval.'],['Investment credit','Cut the setup cost of new locations by 5%.'],['Trade pact','Reduce import duties by 2 points.'],['Public works levy','Raise profit tax by 2 points and increase procurement access.']]
const parties=['Enterprise coalition','Civic labor','Trade alliance']
const ballot=g=>100/(1+Math.exp(-(votePreview(g)-50.5)/3.1))
function politics(){
 if(!S.opt.politics)return
 let activeMarkets=new Set([S.home,...S.cos.flatMap(c=>c.sites.map(s=>s.k))])
 for(let k of activeMarkets)market(k)
 for(let [k,g] of entries(S.gov)){
 let visible=activeMarkets.has(k)||g.lobby
 if(!visible&&!g.meet&&!g.illicit&&g.favor==10&&!g.lastVote&&!g.position)continue
 if(S.t%6==0){
 let support=sum(caucuses(g),x=>sum(seq(x.count),()=>rnd()<x.yes?1:0)),ok=support>=51
 g.lastVote=support+'–'+(100-support);g.hearing=false
 if(ok){if(g.bill==0)g.tax=Math.max(-8,g.tax-2)
 if(g.bill==1){g.wage=Math.min(1.45,g.wage*1.04);g.rep=clamp(g.rep+4)}
 if(g.bill==2)g.grant=Math.min(.25,g.grant+.05)
 if(g.bill==3)g.tariff=Math.max(-places[k].tariff,g.tariff-2)
 if(g.bill==4){g.tax=Math.min(8,g.tax+2);g.favor=clamp(g.favor+7)}}
 if(g.position)g.rep=clamp(g.rep+(g.position==1?1:-1)*(g.bill==0?-5:g.bill==1?4:2))
 if(visible)issue(country(k)+' • '+(ok?'Passed ':'Defeated ')+g.lastVote,legislation[g.bill][0]+(ok?' took effect.':' fell short of a majority.'),g.position?(g.position==1==ok?'good':'warn'):'info')
 g.bill=(g.bill+1+floor(rnd()*3))%5;g.lobby=g.position=0;g.bloc=37+floor(rnd()*24);g.counter=round((rnd()-.5)*10*S.opt.rivals)
 }
 if(S.t%48==0){g.party=rnd()<g.rep/140?g.party:(g.party+1+floor(rnd()*2))%3;g.leader=person();g.favor*=.72;if(visible)issue(country(k)+' election',g.leader+' leads the '+parties[g.party]+'. Legislative priorities shifted.')}
 }
}
const technologies=['Solid-state storage','Adaptive robotics','Low-power computing','Closed-loop recycling','Autonomous freight','Modular fabrication','Grid-scale batteries','Precision agriculture','Photonics','Orbital networks']
function markets(){
 if(S.opt.cycles&&S.t%12==0&&!S.cycle&&rnd()<.18){S.cycle=pick([6,-6,9]);issue(S.cycle>0?'Spending picks up':'A mild recession',`Demand ${S.cycle>0?'rises 9%':'falls 9%'} for ${Math.abs(S.cycle)} months.`)}
 if(!S.opt.cycles)S.cycle=0
 S.index=1+Math.sign(S.cycle)*.09+power()*.035;S.cycle-=Math.sign(S.cycle)
 S.rate=clamp(S.rate*.94+.064*.06+(S.index-1)*.012+(rnd()-.5)*.004,.028,.12)
 if(S.opt.innovation&&S.t%24==0){S.tech++;issue('New standard • '+technologies[(S.tech-1)%technologies.length],`Technology generation ${S.tech+1} is here. Upgrade equipment or invest in research to stay competitive.`,'warn')}
 for(let k of keys(materials)){let bids=sum(S.cos,c=>type(c).out==k?-(c.last?.made||0):sum(c.last?.sources||[],s=>s.key==k?s.qty:0));S.materials[k]=clamp((S.materials[k]||1)*.9+.1+(rnd()-.5)*.055+clamp(bids*materials[k]/1e9,-.02,.02),.66,1.42)}
 let income=0
 for(let a of S.assets){
 a.price=clamp(a.price*(1+.002+(rnd()-.5)*a.vol*2+(S.index-1)*a.vol),.1,1e10);income+=a.units*a.price*a.yieldRate/12;a.track.push(a.price);if(a.track.length>36)a.track.shift()
 }
 for(let r of S.rivals){
 if(r.sold)continue
 let t=db[r.type],ours=S.cos.find(c=>c.type==r.type)
 if(S.opt.rivals&&S.t%3==0){
 let pressure=ours&&ours.rating>4?S.opt.rivals:0
 r.price=clamp(r.price+(rnd()-.5)*.085-pressure*.012,.76,1.4)
 r.quality=clamp(r.quality+(rnd()-.48)*6+pressure*.72,40,99)
 if(rnd()<.026*S.opt.rivals&&r.size<500){r.size++;r.base*=r.size/(r.size-1);if(ours)issue(r.name+' expands',`A rival opened location ${r.size} in ${country(r.home)}.`,'info',ours.id)}
 }
 r.margin=clamp(.88*r.margin+.12*((r.price-.72)*.42+(S.index-1)*.42-(r.quality-72)*.001-(ours?.last?.sales||0)/scale(t)*.002),-.12,.29)
 let tgt=r.base*clamp(.69+r.margin*2.8,.35,1.8)
 r.value=clamp(r.value*(1+(rnd()-.47)*.14)+(tgt-r.value)*.08,r.base*.21,r.base*3)
 r.track.push(round(r.value));if(r.track.length>24)r.track.shift()
 income+=r.value*r.stake/100*Math.max(0,r.margin)*.023
 }
 return income
}
const events=[
 ['A major partner wants exclusivity','A distribution partner will bring you 32% more demand over the next six months. Check capacity before paying for placement.','Secure placement',.091],
 ['Supplier closeout','Lock in a 23% discount on outside inputs for nine months.','Reserve supplies',.062],
 ['The night shift petition','Workers want paid training. Accept for an immediate morale lift and stronger reviews.','Fund training',.038],
 ['Regional franchise inquiry','A local operator offers a fee for your brand. Collect royalties and share the risk to your reputation.','License the name',0],
 ['A university partnership','Sponsor a research lab for 75 points toward your next patent.','Sponsor lab',.13],
 ['A private buyer calls','An investor offers a premium for your full holding. Accepting transfers operations out of your portfolio.','Sell stake',0],
 ['Storm damage','Emergency repairs restore equipment. Decline and lose 18 points of condition.','Repair now',.021],
 ['A rival is cutting prices','A limited ad push keeps your brand visible and drives demand for four months.','Launch campaign',.044],
 ['A local festival needs a sponsor','Trade a modest outlay for name recognition and public goodwill.','Back festival',.035]]
function opportunity(){
 let c=pick(S.cos.filter(c=>controlled(c)&&c.alert));if(!c||S.queue.length>=5)return
 let opts=[0,8]
 if(type(c).inputs.length&&!c.discountLeft)opts.push(1)
 if(S.opt.morale&&c.staff>0&&c.morale<=90)opts.push(2)
 if(S.opt.maintenance!=2)opts.push(6)
 if(S.opt.rivals&&rivals(type(c)).length&&!c.boostLeft)opts.push(7)
 if(S.opt.expansion!==2&&!c.license&&c.rating>4&&room(c,{franchises:c.franchises+1}))opts.push(3)
 if(S.opt.innovation)opts.push(4);if(c.hist.length>=9&&!children(c).length&&!c.parent)opts.push(5)
 let available=opts.filter(e=>e!==S.lastEvent&&!S.queue.some(q=>q.cid==c.id&&q.i==e)&&(!c.boostLeft||e!=0))
 let special=!c.project&&!S.queue.some(q=>q.cid==c.id&&q.i==9)&&(!c.lastCase||c.lastCase+24<=S.t)
 if(!available.length&&!special)return
 let i=special&&(!available.length||rnd()<(c.lastCase?.34:.61))?9:pick(available)
 S.lastEvent=i;if(i==9)c.lastCase=S.t||1
 let q={id:S.next++,cid:c.id,i,until:S.t+6,cost:i==9?0:round(scale(type(c))*units(c)*events[i][3]),price:round(valuation(c)*1.15*c.share/100)}
 S.queue.push(q);issue(caseTitle(q),c.name+' • Respond by '+month(q.until)+'.','warn',c.id)
}
function resolve(q,yes){
 let c=ct(q.cid),i=q.i
 if(c&&yes){
 if(i==3&&!room(c,{franchises:c.franchises+1}))throw Error('Delegate before franchising.')
 charge(c,q.cost)
 if(i==0){c.boostLeft=6;c.boost=.32}
 if(i==1){c.discountLeft=9;c.discount=.23}
 if(i==2){c.morale=100;c.rating=Math.min(5,c.rating+.28)}
 if(i==3){c.franchises++;c.cash+=type(c).cost*.1;c.rating=Math.max(1,c.rating-.09)}
 if(i==4)c.progress+=75
 if(i==5){if(children(c).length||c.parent)throw Error('The ownership structure has changed. Decline this offer.');closeFirm(c,Math.min(q.price,valuation(c)*1.15*c.share/100))}
 if(i==6)for(let s of c.sites)s.condition=100
 if(i==7){c.brand=clamp(c.brand+10);c.boostLeft=4;c.boost=.15}
 if(i==8){S.rep=clamp(S.rep+6);c.brand=clamp(c.brand+10)}
 }else if(c&&i==6)for(let s of c.sites)s.condition=S.opt.maintenance==2?100:clamp(s.condition-18,18,100)
 S.queue=S.queue.filter(x=>x.id!=q.id)
}
const milestones=[['First incorporation',()=>S.cos.length],['In the black',()=>S.cos.some(c=>c.last?.profit>0)],['Hands off',()=>S.cos.some(c=>c.team.CEO)],['Border crossing',()=>S.cos.some(c=>c.sites.some(s=>s.k!=S.home))],['Supply chain',()=>S.cos.some(c=>c.last?.fromGroup>0)],['Franchise operator',()=>S.cos.some(c=>c.franchises)],['Millionaire',()=>net()>=1e6],['Going public',()=>S.cos.some(c=>c.public)],['First patent',()=>S.cos.some(c=>c.patents)],['Billionaire',()=>net()>=1e9],['Family legacy',()=>S.generation>1],['Buying power',()=>power()>.5]]
function tick(){
 S.t++
 let income=markets(),prior=S.cash
 politics()
 for(let c of S.cos)c.received=0
 let batch=S.cos.map(plan)
 fulfill(batch)
 for(let b of batch.reverse())if(ct(b.c.id))settle(b)
 let paid=S.cash-prior
 income+=earn()*(1-tax(S.home)*.74)
 for(let a of S.estate){income+=a.rent;a.value*=a.kind==1?.991:1.002}
 let cost=expenses()
 S.cash+=income-cost
 let service=serviceDebt(S)
 if(S.opt.sandbox&&S.cash<0)S.cash=0
 if(S.cash<-.01){let gap=-S.cash;S.cash=0;S.credit=clamp(S.credit-24,300,800)
 let d=S.debts.find(d=>d.name=='Arrears')
 if(d){d.bal+=gap;d.pay=d.bal*.035;d.term=48}else{addDebt(S,'Arrears',gap,.18,48);issue('Missed payment',`${money(gap)} rolled into emergency debt. Improve income or refinance to protect your credit.`,'bad')}
 }else S.credit=Math.min(790,S.credit+1)
 if(S.job&&S.t%6==0)S.exp=Math.min(70,S.exp+1)
 if(S.t%12==0&&(S.job||S.cos.length))S.skills=Math.max(S.skills,Math.min(20,S.skills+1))
 if(S.study&&!--S.study.left){S.skills+=S.study.points;issue('Course complete',`Gained ${S.study.points} skill points.`,'good');S.study=null}
 if(S.prison>0&&!--S.prison)issue('Sentence complete','You can resume personal work.')
 if(S.opt.aging){
 S.age++;for(let k of S.kids)k.age++
 S.health=clamp(S.health+(workload()>48?-.85:.38)-(S.age>780?.42:0))
 if(!S.opt.immortal&&((S.age>840&&rnd()<.0015+(S.age-840)*.000066)||S.age>1212||S.health<=0))S.dead=true
 }
 for(let q of S.queue.filter(q=>q.until<=S.t))resolve(q,false)
 if(S.opt.events&&S.t%3==0&&rnd()<.76)opportunity()
 let sales=sum(batch,b=>b.h.sales-b.h.group),profit=sum(batch,b=>b.h.profit)
 S.history.push({t:S.t,net:net(),cash:S.cash,income:income+paid,spend:cost+service.interest+service.principal,sales,profit,paid})
 if(S.history.length>600)S.history.shift()
 for(let [name,test] of milestones)if(!S.ach.includes(name)&&test()){S.ach.push(name);issue('Milestone • '+name,month()+' • '+S.name,'good')}
 defaultRisk()
}
function advance(n){
 let t=S.t,wealth=net(),cash=S.cash,why='',periodRows=[]
 for(let i=0;i<n&&!S.over&&!S.dead;i++){
 let old=S.grace;tick();periodRows.push(S.history.at(-1))
 if(old==null&&S.grace!=null){why='Debt recovery period started';break}
 if(S.cos.some(c=>c.distress===1)){why='A company needs working capital';break}
 if(S.opt.offers&&S.queue.some(q=>q.until==S.t+1)){why='An offer expires next month';break}
 }
 report={t,wealth,cash,why,rows:periodRows,end:S.t,endWealth:net(),endCash:S.cash,companies:S.cos.map(c=>({id:c.id,name:c.name,profit:sum(c.hist.filter(x=>x.t>t),x=>x.profit),cash:c.cash})),news:S.logs.filter(x=>x.t>t).slice(0,4)}
}

