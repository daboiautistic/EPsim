
function accounts(){return [[0,'Personal · '+money(S.cash)],...S.cos.filter(controlled).map(c=>[c.id,c.name+' · '+money(c.cash)])]}
function transfer(c){
 guard(c)
 let owner=ct(c.parent)||S,send=owner===S?'Personal':owner.name
 popup('Move funds',stack(grid(metric(send,money(owner.cash)),metric(c.name,money(c.cash))),sel('way','Transfer',[[0,`${send} → ${c.name} · inject capital`],[1,`${c.name} → ${send} · distribute`]]),number('amount','Total amount ($)',round(Math.min(Math.max(0,owner.cash),Math.max(1000,c.floor-c.cash)))),p('Distributions pay every shareholder pro rata. Your account receives '+pct(c.share/100)+'. The company can distribute '+exact(distributable(c))+' without taking its net assets below zero. Injections leave ownership unchanged.')),primary('Confirm transfer',()=>{
 let n=N('amount',.01)
 if(+v('way')){if(n>distributable(c)+.001&&!S.opt.sandbox)throw Error('Reduce the distribution to '+exact(distributable(c))+' or less to protect creditors.');charge(c,n);owner.cash+=n*c.share/100}else{charge(owner,n);c.cash+=n}
 if(c.cash>=0)c.distress=0;defaultRisk();refresh('Transfer completed.')
 }))
}
function bankName(o){return o===S?'Personal':o.name}
function borrow(o=S){
 guard(o==S?null:o)
 let terms=lending(o),limit=terms.limit,base=terms.apr
 function prep(){
 let l=+v('kind')==1,g=o!=S&&check('guar'),n=+v('amt'),months=+v('term')
 let max=round(limit*(l?.68:1)+(g?lending(S).limit*.45:0)),apr=clamp(base+(l?.022:months>60?.011:0)-(g?.009:0),.019,.25)
 let i=apr/12
 $('estimate').innerHTML=stack(grid(metric('Credit limit',exact(max)),metric('Opening APR',pct(apr))),p(l?'Interest only on funds drawn. Auto-draw covers operating shortfalls and sweeps surplus cash.':`Estimated monthly payment ${exact(n*i/(1-(1+i)**(-months)))}. First payment at next settlement.`))
 return {n,l,g,max,months,apr}
 }
 popup('Apply for financing',stack(hint(`Northstar Bank · ${bankName(o)} · Credit score ${S.credit}`),sel('kind','Facility',['Term loan','Revolving line of credit'],0,prep),number('amt','Amount requested ($)',Math.min(limit,10000),prep),sel('term','Term for fixed loans',[[12,'1 year'],[36,'3 years'],[60,'5 years'],[120,'10 years'],[240,'20 years']],60,prep),o==S?'':toggle('guar','Personal guarantee',false,'Adds the balance to your personal failure test.',prep),`<div id="estimate"></div>`),primary('Request terms',()=>{
 let {l,n,g,max,months,apr}=prep()
 N('amt',1);if(n>max&&!S.opt.sandbox)throw Error('Requested amount exceeds the credit limit.')
 let floorRate=Math.max(.014,apr-.002-.00055*Math.min(S.skills,15)-S.rep*.00006)
 function counter(rate,step=1,quote='Your application has been approved.'){
 let i=rate/12
 popup('Northstar Bank',stack(split(b('Round '+step+' of 3'),badge(bankName(o),'blue')),hint(quote),rows([['Facility',l?'Revolving credit':'Term loan'],['Approved',exact(n)],['APR',pct(rate)],['Payment',l?'Interest only':exact(n*i/(1-(1+i)**(-months)))+' / mo'],['Personal exposure',o==S||g?'Yes':'No']]),step<3?number('offerRate','Your counter APR (%)',+(rate*95).toFixed(2)):''),
 (step<3?btn('Counter',()=>{let offer=N('offerRate',.01,100)/100;if(offer>=rate)throw Error('Offer a lower rate.');counter(Math.max(floorRate,offer<floorRate?rate-(rate-floorRate)*.55:offer),offer>=floorRate?3:step+1,offer>=floorRate?'We can agree to that rate.':'We can meet you partway.')}):'')+primary('Sign agreement',()=>{
 addDebt(o,l?'Credit line':'Term loan',l?0:n,rate,months,g,l?n:0);if(!l)o.cash+=n;defaultRisk();go('finance',o===S?0:o.id);notify(l?'Credit line ready to draw.':'Loan funded.')
 }))
 }
 counter(apr)
 }));prep()
}
function repay(o,d){
 function action(draw,all=false){
 let n=all?d.bal:N('paydown',.01)
 if(draw){if(n>d.line-d.bal+.001)throw Error('Insufficient available credit.');o.cash+=n;d.bal+=n}
 else{n=Math.min(n,d.bal);charge(o,n);d.bal-=n}
 if(!d.line&&d.bal<.01)o.debts=o.debts.filter(x=>x!=d)
 defaultRisk();refresh(draw?'Funds drawn.':'Balance reduced.')
 }
 popup(d.name,stack(grid(metric('Outstanding',exact(d.bal)),metric('Cash',exact(o.cash))),number('paydown','Amount ($)',floor(d.line?d.line-d.bal:Math.max(.01,Math.min(o.cash,d.bal)))),d.line?toggle('sweep','Automatic draw & repayment',d.auto,'Draws after a cash shortfall. Preserves $2,500 personally or the company reserve.',x=>{d.auto=x;saveAuto()}):p('Extra payments reduce principal, shortening the repayment term.'),actions(d.line?btn('Draw',()=>action(true)):'',btn('Pay down',()=>action(false),'',!d.bal),btn('Pay in full',()=>action(false,true),'positive',!d.bal),d.line&&!d.bal?btn('Close line',()=>{o.debts=o.debts.filter(l=>l!==d);refresh('Credit line closed.')}):'')))
}
function financePage(){
 let o=ct(cid)||S
 return head('Banking','Keep personal and business accounts separate.',primary('Apply for financing',()=>borrow(o)))+stack(sel('account','Account',accounts(),cid,x=>go('finance',x)),group('four',metric('Cash',money(o.cash),'Available','green'),metric('Liabilities',money(debt(o)),o.debts.length+' facilities','warn'),metric('New credit',money(lending(o).limit),'Estimated ceiling','blue'),metric('Credit score',S.credit,'Personal')),two(stack(card('Loans & lines',o.debts.length?rows(o.debts.map(d=>[b(d.name)+(d.guarantee?' '+badge('Guaranteed','warn'):''),tiny('Manage',()=>repay(o,d)),`${exact(d.bal)} at ${pct(d.apr)} · ${d.line?money(d.line-d.bal)+' available':money(Math.min(d.pay,d.bal*(1+d.apr/12)))+' / mo'}`])):p('No borrowing on this account. A loan deposits funds immediately. A credit line can be drawn as needed.')),card('Cash transfers',S.cos.length?rows(S.cos.filter(controlled).map(c=>[c.name,tiny('Transfer',()=>transfer(c)),exact(c.cash)+(c.parent?' · Parent '+ct(c.parent).name:'')])):p('Once you open a company, transfer funds between it and its owner here.'))),stack(card('Personal statement',rows([['Cash',exact(S.cash)],['Business equity',exact(equity())],['Securities',exact(holdings())],['Property',exact(sum(S.estate,a=>a.value))],['Personal debt',exact(debt(S))],['Net worth',b(amt(net()))]])),card('Failure test',stack(rows([['Guaranteed balances',exact(guarantees())],['Total exposure',exact(risk())],['Total assets',exact(assets())]]),bar(risk()/1e5,'warn'),p(S.opt.fail&&!S.opt.sandbox?'At $10M or more in exposure with assets at or below $10M, you have three months to recover. Unguaranteed company loans stay with the business.':'Personal bankruptcy is off.'))))))
}
function marketPage(){
 let holdingsR=S.rivals.filter(r=>r.stake>0&&!r.sold),category=['Securities','Companies','My holdings'],view=category.includes(sub)?sub:category[0]
 return head('Markets','Simulated prices settle monthly. Dividends arrive automatically.',badge(money(holdings())+' invested','blue'))+tabs(category,view,s=>go('market',0,s))+(view=='Companies'?browserList():stack(view=='My holdings'?card('Business stakes',holdingsR.length?rows(holdingsR.map(r=>[b(r.name),tiny('Review',()=>inspect(r)),`${pct(r.stake/100)} · ${money(r.value*r.stake/100)} · ${delta(r.value*r.stake/100-r.cost)}`])):p('Negotiate a private stake or trade shares under Companies.')):'',group('two',...S.assets.filter(a=>view!='My holdings'||a.units>0).map(a=>card(a.name,stack(split(b('$'+a.price.toFixed(2)),badge(a.kind,'blue')),a.track.length>1?spark(a.track):sm('Advance a month to begin price history.'),split(sm(`Yield ${pct(a.yieldRate)} · ${a.units} units`),amt(a.price*a.units-a.cost))),tiny('Trade',()=>tradeAsset(a),'positive')))),view!='My holdings'?pageBtn('market','Find companies','Buy shares, negotiate a stake or make a takeover offer',()=>go('market',0,'Companies')):''))
}
function tradeAsset(a,r=null){
 let shares=!!r,price=r?r.value/10000:a.price,held=r?round(r.stake*100):a.units
 popup(r?r.name:a.name,stack(grid(metric('Unit price','$'+price.toFixed(2)),metric('Held',num(held))),number('quantity',r?'Shares · 10,000 outstanding':'Units',1,update),`<div id="value"></div>`,sm(`Available ${exact(S.cash)} · Trading fee 0.5%${r?' · Maximum public stake 49%. Negotiate to acquire control.':''}`)),btn('Sell',()=>place(false),'',!held)+primary('Buy',()=>place(true)));update()
 function update(){$('value').innerHTML=hint('Gross value '+exact(+v('quantity')*price))}
 function place(buy){
 let n=integer('quantity',1),total=n*price,obj=r||a
 if(buy){if(r&&held+n>4900)throw Error('Make a buyout offer to take control.');charge(S,total*1.005);obj.cost+=total*1.005}
 else{if(n>held)throw Error('You do not own that many units.');obj.cost*=1-n/held;S.cash+=total*.995}
 if(r)r.stake=(held+(buy?n:-n))/100;else a.units+=buy?n:-n
 refresh('Trade settled.')
 }}
function browserList(filter=-1){
 let draw=()=>{
 let q=v('mq').toLowerCase(),industry=+v('industry'),kind=+v('listing'),a=S.rivals.filter(r=>!r.sold&&(industry==-1||r.type==industry)&&(kind==0||kind==1&&r.listed||kind==2&&!r.listed)&&(r.name+' '+db[r.type].name+' '+db[r.type].group).toLowerCase().includes(q))
 $('stocks').innerHTML=sm(a.length+' matches')+table(['Company','Value','Change',''],a.map(r=>[b(r.name)+sm(db[r.type].name+' · '+(r.listed?'Public':'Private')),money(r.value),r.track.length==1?'—':ink(pct(r.value/r.track.at(-2)-1),good(r.value-r.track.at(-2))),tiny('View',()=>inspect(r))]))
 }
 return stack(inp('mq','Search companies','','search',draw,'placeholder="Company, sector or business…"'),grid(sel('industry','Industry',[[-1,'All industries'],...db.map(t=>[t.id,t.name])],filter,draw),sel('listing','Listing',['All','Public','Private'],0,draw)),`<div id="stocks"></div>`)+(queueMicrotask(()=>{if($('stocks'))draw()}),'')
}
function marketBrowser(id){go('market',0,'Companies');$('industry').value=id;$('industry').dispatchEvent(new Event('change'))}
function inspect(r){
 let t=db[r.type],rev=rivalDemand(r)*r.price*scale(t)
 popup(r.name,stack(split(b(t.name),badge(r.listed?'Public':'Private','blue')),p(`${r.manager} · ${r.persona} · ${country(r.home)} · ${r.size} locations`),grid(metric('Valuation',money(r.value)),metric('Your stake',pct(r.stake/100)),metric('Est. revenue / mo',money(rev)),metric('Est. net margin',pct(r.margin),'',good(r.margin))),r.track.length>1?spark(r.track):'',r.lock>S.t?hint('Talks can resume in '+month(r.lock)+'.','warn'):hint(owned(t)?'Buying the remaining shares merges these locations into '+owned(t).name+'.':'A complete acquisition brings operating assets, staff and an appointed CEO.')), (r.listed?btn('Trade shares',()=>tradeAsset(null,r)):r.stake>0?btn('Sell stake',()=>privateExit(r)):'')+btn('Negotiate',()=>negotiate(r),'primary',r.lock>S.t))
}


function negotiate(r){
 guard()
 let t=db[r.type],existing=owned(t)
 if(existing)guard(existing)
 let unowned=100-r.stake
 let initial=r.persona=='Proud'?1.36:r.persona=='Patient'?1.25:r.persona=='Eager'?1.09:1.18
 let min=initial-.14-Math.min(.08,S.skills*.005)-r.relation*.006
 function setupDeal(){
 popup('Approach '+r.manager,stack(hint(`${r.persona} seller · ${money(r.value)} valuation · You own ${pct(r.stake/100)}`),sel('take','Proposal',[[1,existing?'Acquire and merge':'Acquire outright'],...existing?[]:[[61,'Acquire control · 60%'],[81,'Acquire control · 80%']],...[5,10,25,49].filter(n=>n+r.stake<=49).map(n=>[n+1,'Buy another '+n+'%'])],1),sel('paytype','Financing',['Cash','Seller note · 50% over 5 years at 9%']),sm('Minority investments use personal cash. A merger can draw on the operating account. Seller notes require a complete takeover. Control purchases pay for the difference between your current stake and the target.'),existing?toggle('corporate','Use company funds',true,existing.name+' · '+money(existing.cash)):'',p('You have three rounds. If negotiations break down, the seller will wait three months before reopening talks.')),primary('Open talks',()=>{
 let prop=+v('take'),full=prop==1||prop>50,percent=prop==1?unowned:prop>50?prop-1-r.stake:prop-1,note=prop==1&&+v('paytype'),payer=full&&existing&&check('corporate')?existing:S
 let base=r.value*percent/100,threshold=round(base*(min+(note?.04:0))),ask=round(base*initial*(note?1.04:1)),step=1
 function talk(msg){
 let due=round(ask*(note?.5:1))
 popup('Round '+step+' of 3',stack(split(b(r.manager),badge(r.persona,'violet')),hint(msg),rows([['Additional stake',pct(percent/100)],['Seller asks',exact(ask)],['Due now',exact(due)],['Paying account',bankName(payer)+' · '+money(payer.cash)],note&&['Seller loan',money(ask-due)]]),number('offer','Your total offer ($)',round(ask*.91)),sm('Walking away ends talks for this quarter.')),
 btn('Walk',()=>{r.lock=S.t+3;refresh('Talks ended.')})+btn('Counter',()=>{
 let a=round(N('offer',1));if(a>=threshold){ask=Math.min(ask,a);agreement();return}
 if(step==3||a<base*.42){r.lock=S.t+3;r.relation=clamp(r.relation-1,-5,10);refresh('Offer rejected. The seller has left talks.');return}
 step++;ask=round(Math.max(threshold,ask-(ask-a)*(r.persona=='Eager'?.62:.3)))
 talk(a<base*.8?'“That is below what our investors would accept.”':'“I can come down a little. Here is my revised price.”')
 })+primary('Accept',agreement))
 }
 function agreement(){
 let due=round(ask*(note?.5:1))
 confirmDo('Close transaction?',`Acquire ${pct(percent/100)} of ${r.name} for ${exact(ask)}. ${exact(due)} due now${note?' with the balance financed by the operating company':''}.`,()=>{
 if(!full){charge(S,ask);r.stake=round((r.stake+percent)*100)/100;r.cost+=ask;r.relation++;refresh('Private placement complete.');return}
 let city=places[r.home].cities[0],c=existing||fresh(t,r.home,city,r.name,t.cost,scale(t)*.24)
 let sites=existing?[...c.sites]:[]
 for(let i=0;i<r.size;i++)sites.push(site(r.home,city,c.sites[0].kind,1,t.cost,t))
 if(existing&&!room(existing,{sites}))throw Error('Appoint a CEO before the merger.')
 charge(payer,due)
 c.sites=sites;c.brand=clamp(Math.max(c.brand,r.quality*.76));c.rating=Math.max(c.rating,r.quality/20);c.staff=need(c)
 if(!existing){c.share=r.stake+percent;c.public=r.listed;delegate(c);S.cos.push(c)}
 if(note)addDebt(c,'Seller financing',ask-due,.09,60)
 r.sold=true;r.stake=r.cost=0;issue('Transaction closed',r.name+' joined '+c.name+'.','good',c.id);company(c.id)
 },'Sign deal')
 }
 talk('“We’re open to a deal if the terms work.”')
 }))
 }
 setupDeal()
}


function privateExit(r){
 let payout=r.value*r.stake/100*(.86+.006*Math.min(r.relation,10))
 confirmDo('Sell to the partners?',`Receive ${exact(payout)} for your full ${pct(r.stake/100)} stake in ${r.name}, after the private market discount.`,()=>{
 S.cash+=payout;r.stake=r.cost=0;refresh('Sold private stake.')
 },'Sell interest')
}
function secondary(c){
 guard(c)
 let owner=ct(c.parent)||S
 popup('Sell existing shares',stack(hint('Proceeds go directly to '+(owner==S?'your personal account':owner.name)+'. This does not raise capital for the business.'),number('stakePts','Sell percentage points',Math.min(10,c.share-1)),sm('Keep at least 1%. Three consecutive loss months at 50% ownership or less may trigger a board takeover.')),primary('Get quote',()=>{
 let pts=N('stakePts',.01,c.share-1),price=valuation(c)*pts/100*(c.public?.985:.88)
 confirmDo('Accept '+exact(price)+'?',`You will retain ${pct((c.share-pts)/100)}. The buyer receives future dividends on the rest.`,()=>{owner.cash+=price;c.share-=pts;refresh('Shares transferred.')},'Accept offer')
 }))
}

