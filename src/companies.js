
const owned=t=>S.cos.find(c=>c.type==t.id),guard=c=>{if(S.prison)throw Error('Operations are delegated until release.');if(c&&!controlled(c))throw Error('Recover board control in Ownership first.')}
function catalog(k=S.home,city=k==S.home?S.city:places[k].cities[0],parent=0,block){
 guard()
 function list(){
 let cat=+v('cat'),q=v('search').toLowerCase(),o=ct(parent)||S
 let a=db.filter(t=>(cat<0||groups[cat]==t.group)&&[t.name,t.group,...t.items,...t.inputs].join(' ').toLowerCase().includes(q)).map(t=>[t,quote(t,k,city).total]).sort((a,b)=>a[1]-b[1])
 $('results').innerHTML=split(sm(a.length+' businesses · '+city),b(ink(money(o.cash)+' available')))+group('mt stack gap',...a.map(([t,price])=>btn(`${mark(ic(({raw:'world',service:'work',freight:'supply',digital:'market'})[t.model]||'companies'),['green','blue','violet','warn'][groups.indexOf(t.group)%4])}<div>${b(t.name)}${sm(t.group+' · '+t.out)}</div><span class="${owned(t)?'blue':price>o.cash&&!S.opt.sandbox?'muted':'green'}">${owned(t)?'Manage':money(price)}</span>${ic('arrow',15)}`,()=>owned(t)?company(owned(t).id):incorporate(t,k,city,parent,block),'full pageBtn tile')))
 }
 popup(parent?'Start a subsidiary':'Start a company',stack(grid(inp('search','Search industries or products','','search',list,'placeholder="Pizza, chips, airline…"'),sel('cat','Sector',[[-1,'All sectors'],...groups.map((s,i)=>[i,s])],-1,list)),`<div id="results"></div>`),'',true);list()
}
function incorporate(t,k,city,parent,block){
 let q,firm
 function calc(){
 let key=v('hq'),town=v('hqcity'),o=ct(v('parent'))||S
 q=quote(t,key,town)
 let hqi=+v('hqType'),extra=officeBudget(key,town,hqi),franchise=check('buybrand'),ratio=+v('form')==1?.65:1,fee=franchise?round(q.cost*.18):0,need=ceil((q.total+fee+extra)*ratio)
 let previousId=S.next,c=fresh(t,key,town,'',q.cost,q.float);S.next=previousId;installHQ(c,hqi,extra)
 if(+v('role')==1){c.work=false;c.staff=required(c)}
 let h=+v('role')==2?0:hours(c)
 let projected=workload()+h,est=priceReport(t,0,key,town,+v('role'),franchise,hqi)
 $('quote').innerHTML=stack(sm(officeDescription(hqi)),rows([['Equipment & location',exact(q.cost)],extra&&[offices[hqi][0],exact(extra)],['Permit',exact(q.fee)],['Operating cash',exact(q.float)],franchise&&['Franchise fee',exact(fee)],ratio<1&&['Partner contribution',amt(need-q.total-fee-extra)],['Total due',b(ink(exact(need)))],+v('role')==2&&['CEO salary',exact(managerPay(c,'CEO'))+' / mo'],['Your weekly hours',ink(projected+' / 60',projected>60?'bad':'green'),h+'h added · '+(+v('role')==2?required(c):c.staff)+' staff at opening']]),projected>60?hint('Choose a lighter role or delegate first.','bad'):o.cash<need&&!S.opt.sandbox?hint('Funding gap of '+exact(need-o.cash)+'. Visit Banking for credit.','warn'):hint('Available after filing • '+exact(Math.max(0,o.cash-need)),'green'))
 $('quote').innerHTML+=group('mt',hint(`First-month estimate • ${money(est.sales)} sales and ${delta(est.profit)} profit. Assumes outside suppliers. Actual orders vary.`,est.profit<0?'warn':'blue'))
 firm={o,key,town,need,ratio,franchise,projected,hqi,extra}
 }
 popup('Register a business',stack(tile(split(b(t.name),badge(t.group,'blue')),p(`Up to ${num(t.cap)} units per month at ${exact(t.price)} each. Inputs • ${t.inputs.join(', ')||'No outside supplies'}.`)),
 inp('coName','Company name',clean(S.name.split(' ').at(-1)+' '+t.name)),cityFields(k,city,'hq',calc),grid(sel('form','Structure',forms,2,calc),sel('parent','Funded by',[[0,'Personal account'],...S.cos.filter(c=>controlled(c)&&c.form!=0).map(c=>[c.id,c.name])],parent,calc)),
 sel('hqType','Headquarters',offices.map(x=>x[0]),0,calc),sel('role','Your role',['Run operations + work shifts','Executive only · hire the crew','Appoint CEO · paid monthly'],0,calc),
 ['food','store','service','venue'].includes(t.model)?toggle('buybrand','Buy an existing franchise',false,'Start with stronger awareness. Pay 6% of sales plus an 18% entry fee.',calc):'<input id="buybrand" type="checkbox" hidden>',
 sm('Partnerships fund 35% in exchange for 35% ownership. Sole owners cannot issue equity or hold subsidiaries.'),`<div id="quote"></div>`),
 btn('Banking',()=>go('finance'))+primary('Sign & launch',()=>{
 let name=nameOf('coName');let {o,key,town,need,ratio,franchise,projected,hqi,extra}=firm
 if(o!==S&&(o.form==0||!controlled(o)))throw Error('Choose another parent or fund this yourself.');if(owned(t))throw Error('Expand your existing business in this industry.')
 if(projected>60)throw Error('This would exceed 60 hours per week.')
 let c=fresh(t,key,town,name,q.cost,q.float,o===S?0:o.id);installHQ(c,hqi,extra)
 if(+v('role')==1){c.work=false;c.staff=required(c)}
 if(+v('role')==2)delegate(c);roster(c)
 c.share=ratio*100;c.form=+v('form')
 if(franchise){c.brand=78;c.license=6;c.rating=4.14}
 charge(o,need);if(key==k&&town==city&&block!=null)c.sites[0].block=block;S.cos.push(c);issue(name+' incorporated',`${town} · ${exact(need)} invested.`,'good',c.id);justBuilt=c.sites[0].id;company(c.id);sign(c)
 }));calc()
}
function companiesPage(){
 let c=ct(cid)
 if(!c)return head('Companies',`${S.cos.length} operating businesses · ${money(equity())} in founder equity`,primary(ic('plus')+' Start company',()=>catalog()))+stack(S.cos.length?portfolioOverview():card('Open for business',stack(p('Choose a sector, compare setup costs and sign your incorporation papers. Each business has its own account and debts.'),pageBtn('companies','Browse the catalog',db.length+' business types',()=>catalog()),pageBtn('market','Acquire a company','Negotiate with a private owner or buy a public rival',()=>go('market'),'blue'))),card('Ownership',S.cos.length?tree(0):p('Subsidiaries appear here with their parent companies.')))
 let t=type(c),views={Overview:companySummary,Strategy:strategyPage,Products:productsView,Operations:operationsView,Team:teamView,Expansion:sitesPage,Customers:customerPage,Financials:statements,Ownership:ownershipPage}
 return group('mb',split(tiny('← Companies',()=>go('companies'),'ghost'),S.cos.length>1?sel('chooseCompany','',S.cos.map(x=>[x.id,x.name]),c.id,id=>company(id,sub)):''))+head(c.name,`${t.name} · ${c.city}, ${country(c.k)} · ${money(c.cash)} cash`,actions(tiny(ic('pin',15)+' Map',()=>showPlot(c.sites[0])),tiny('Transfer funds',()=>transfer(c)),tiny('Credit',()=>borrow(c))))+group('tabCut',tabs(keys(views),sub,s=>company(c.id,s)),btn(ic('expand',19),()=>popup('Departments',group('deptTiles',...keys(views).map(s=>btn(ic(({Overview:'ledger',Strategy:'market',Products:'companies',Operations:'supply',Team:'life',Expansion:'build',Customers:'work',Financials:'finance',Ownership:'flag'})[s],21)+s,()=>company(c.id,s),s==sub?'positive':'')))),'jumpDept icon',false,'All departments'))+(c.ousted?group('mb',hint('The board appointed a CEO. Restore majority control in Ownership.','warn')):'')+views[sub](c,t)
}
function tree(id){return S.cos.filter(c=>c.parent==id).map(c=>group('line',split(flex(logo(c),`<div>${b(c.name)}${sm(`${pct(c.share/100)} · ${forms[c.form]}`)}</div>`),tiny(money(valuation(c))+' →',()=>company(c.id,'Ownership'))),children(c).length?`<div style="margin:12px 0 0 14px;border-left:1px solid var(--line);padding-left:15px">${tree(c.id)}</div>`:'')).join('')}
function companySummary(c,t){
 let h=c.last,turn=h?.sales||0,profit=h?.profit||0,cap=units(c)*t.cap,estimate=scale(t)*units(c),warnings=[]
 if(c.cash<0)warnings.push(`Fund ${exact(-c.cash)} before creditors close the business. ${4-c.distress} monthly settlements remain.`)
 if(labor(c)<required(c))warnings.push(`Short ${required(c)-labor(c)} workers. Add staff or switch on automatic hiring.`)
 if(t.inputs.length&&!c.autoStock&&!policy(c,'Supply')&&S.opt.stock!=2&&c.order<1)warnings.push('No input orders. Set a purchase quantity in Operations.')
 if(c.last&&h.demand>h.capacity*1.1)warnings.push('Demand is higher than output capacity. Increase prices or add another site.')
 if(c.tech<S.tech)warnings.push('Current equipment trails the market. Visit Operations for technology upgrades.')
 return stack(...warnings.map(s=>hint(s,'warn')),projectCard(c),c.boostLeft?hint('Promotional demand +'+pct(c.boost)+' for '+c.boostLeft+' more months.','green'):'',c.discountLeft?hint('Input discount '+pct(c.discount)+' for '+c.discountLeft+' more months.','green'):'',group('four',metric('Sales',money(turn),'Last month','blue'),metric('Net profit',money(profit),turn?pct(profit/turn)+' margin':'Awaiting results',good(profit)),metric('Valuation',money(valuation(c)),pct(c.share/100)+' held','violet'),metric('Customer rating',c.rating.toFixed(2)+' / 5',round(c.brand)+'% awareness','warn')),
 group('cols',stack(card('Performance',h?stack(spark(c.hist.map(x=>x.profit)),split(sm('Monthly profit · '+month(c.hist[0].t-1)),sm(month(h.t-1))),grid(metric('Units sold',num(h.sold)),metric('Demand',num(h.demand))),p(`Fulfilled ${num(h.made)} units of production against ${num(h.capacity)} effective capacity. ${num(h.unsold)} sold through wholesale channels.`)):stack(p('Advance time to see your first results. Your current operating plan will repeat every month.'),rows([['Monthly capacity',num(cap)],['Target production',c.goal+'%'],['Payroll estimate',exact(payroll(c))],['Marketing budget',exact(c.ads*estimate/100)],['Profit tax',pct(tax(c.k))]])),tiny('Statements',()=>company(c.id,'Financials'))),
 card('Production plan',group('stack gap',...c.products.map((x,i)=>pageBtn('edit',x.name,`${x.item} · $${x.price} · ${x.weight} allocation points`,()=>design(c,i),'blue')),btn('Add product',()=>design(c,-1))))),
 stack(card('Leadership',stack(meter(),rows([['Your role',hours(c)+'h / week'],['CEO',c.team.CEO?.name||'You'],['Employees',num(c.staff)],['Morale',S.opt.morale?round(c.morale)+'%':'Off']]),btn('Manage team',()=>company(c.id,'Team')))),card('Growth',stack(pageBtn('chart','Strategy & automation',operatingModels[t.group][1+c.focus]+' · Standing orders',()=>company(c.id,'Strategy')),pageBtn('companies','Expand',operating(c).length+' sites · '+c.franchises+' franchises',()=>company(c.id,'Expansion')),pageBtn('market','Study rivals','Pricing, ratings and acquisitions',()=>company(c.id,'Customers'),'blue'),pageBtn('policy','Bid on contracts',c.contracts.length+' active agreements',()=>procure(c),'violet'),pageBtn('plus','New subsidiary',money(c.cash)+' in company funds',()=>catalog(c.k,c.city,c.id),'warn'))))))
}
const colors=['Midnight','Pearl','Ocean','Forest','Rose','Copper'],paints=['#455779','#d8dfed','#4984fb','#3dba8b','#eb7595','#c88852'],grades=['Economy','Basic','Standard','Premium','Luxury'],audiences=['Budget','Everyday','Premium']
function productsView(c,t){
 let w=sum(c.products,p=>p.weight)
 return stack(split(p('Points divide capacity. More expensive models use more of the line. The warehouse tracks equivalent units of the base product.'),primary(ic('plus')+' New product',()=>design(c,-1))),...c.products.map((x,i)=>card(x.name,stack(group('three',metric('List price','$'+x.price),metric('Mix',pct(x.weight/w)),metric('Grade',grades[x.quality])),p(`${x.item} · ${audiences[x.segment]} · ${colors[x.color]} · ${keys(x.inputs).join(', ')||'No purchased inputs'}`),c.last?.detail.find(d=>d.name==x.name)?p('Last month • '+num(c.last.detail.find(d=>d.name==x.name).make)+' made'):'',actions(btn('Edit design',()=>design(c,i)),c.products.length>1?tiny('Discontinue',()=>confirmDo('Discontinue '+x.name+'?','Redistribute production to the other lines.',()=>{guard(c);c.products.splice(i,1);refresh('Line retired.')}),'negative'):'')),badge(x.item,'blue'))))
}
function design(c,i){
 guard(c);let t=type(c),x=i<0?product(t):copy(c.products[i]),electronics=t.name=='Electronics'
 let families=electronics?{'Touchscreen devices':['Smartphone','Tablet','Gamepad','Smartwatch'],Computers:['Laptop','Desktop'],Accessories:['Headphones','Keyboard'],Miscellaneous:['Router','Camera']}:{[t.group]:t.items}
 let groupName=keys(families).find(k=>families[k].includes(x.item))
 function preview(){
 let z=+v('size'),a=+v('style'),color=paints[+v('paint')],quality=+v('quality')
 let visual=productSketch(t,v('item'),z,a,color,quality)
 let base=itemPrice(t,v('item')),cost=base*recipeCost[t.model]*costFactor({quality,size:z,style:a,specs:[0,1,2].map(i=>+v('spec'+i))})*mult();$('basePrice').innerHTML=metric('Reference price',exact(base))
 $('productInfo').innerHTML=group('tile flex',`<svg width="102" height="95" viewBox="0 0 140 122">${visual}</svg>`,`<div>${kicker('Input estimate')}${b('$'+cost.toFixed(2)+' / unit')}${p(`List price $${+v('price')} · ${grades[quality]}`)}${sm('Before labor, shipping and supplier rates.')}</div>`)
 }
 function sources(){
 for(let [i,k] of (x.oldParts||[]).entries())if($('source'+i))x.inputs[k]=+v('source'+i)
 let list=components(t,v('item'),+v('quality'));x.oldParts=list
 $('sourceFields').innerHTML=list.length?group('form',kicker('Component suppliers'),...list.map((k,j)=>{
 let producers=db.filter(a=>a.out==k),other=producers.flatMap(rivals).slice(0,4)
 return sel('source'+j,k,[[ -1,'Prefer own supply, then market'],[0,'Open market · $'+spot(k).toFixed(2)],...S.cos.filter(s=>s!=c&&type(s).out==k).map(s=>[s.id,s.name+' · internal']),...other.map(r=>[-r.i-2,r.name+' · '+pct(r.price*.93)+' of spot'])],x.inputs[k]??-1)})):sm('No external materials required.')
 preview()
 }
 function itemChange(){$('prodName').value=v('item');$('price').value=itemPrice(t,v('item'));sources()}
 let mats=electronics?['Polymer','Tempered glass','Aluminum','Stainless steel','Gold inlay']:t.model=='food'?['Value ingredients','House blend','Fresh ingredients','Organic ingredients','Artisan ingredients']:grades
 popup(i<0?'Create product':'Edit product',stack(grid(sel('linegroup','Category',keys(families).map(k=>[k,k]),groupName,k=>{$('item').innerHTML=options(families[k].map(z=>[z,z]),'');itemChange()}),sel('item','Product type',families[groupName].map(z=>[z,z]),x.item,itemChange)),inp('prodName','Product name',x.name),`<div id="productInfo"></div>`,grid(sel('quality',electronics?'Case material':'Material / quality',mats,x.quality,sources),sel('size','Size',['Compact','Regular','Large'],x.size,preview),sel('style','Shape',['Classic','Rounded','Angular'],x.style,preview),sel('paint','Color',colors,x.color,preview),sel('audience','Audience',audiences,x.segment),number('weight','Allocation points',x.weight),number('price','Unit price ($)',x.price,preview),`<div id="basePrice"></div>`),group('three',...featureSets(t).map(([key,...a],j)=>sel('spec'+j,key,a,specs(x)[j],preview))),`<div id="sourceFields"></div>`,sm('Manual prices apply until you choose an automatic pricing policy. A size or material change affects production costs.')),
 primary(i<0?'Launch product':'Update line',()=>{
 let item=v('item'),inputs=Object.fromEntries(components(t,item,+v('quality')).map((k,j)=>[k,+v('source'+j)]))
 let a={...x,name:nameOf('prodName'),item,inputs,specs:[0,1,2].map(j=>+v('spec'+j)),price:N('price',.1,itemPrice(t,item)*5),quality:+v('quality'),size:+v('size'),style:+v('style'),color:+v('paint'),segment:+v('audience'),weight:integer('weight',1,10000)}
 delete a.oldParts
 if(c.products.some((p,j)=>j!=i&&p.name==a.name))throw Error('Use a unique product name.')
 if(i<0)c.products.push(a);else c.products[i]=a;c.priceMode=0;refresh('Product plan saved.')
 }),true);sources()
}


const flows=['Use internally, sell surplus','Use internally, store surplus','Stockpile first, clear overflow','Sell all externally','Reserve for retail only']
function operationsView(c,t){
 let total=scale(t)*units(c),upgrade=upgradePrice(c)
 let choices=[[0,'Retail demand, then clearance'],['market','Open commodity exchange · 94% of spot'],...db.filter(a=>a.inputs.includes(t.out)).flatMap(rivals).slice(0,7).map(r=>['r'+r.i,r.name+' · '+pct(.8+r.margin)+' of spot']),...countries.map(k=>[k,country(k)+' · '+pct(destRatio({dest:k}))])]
 let save=()=>{
 guard(c)
 let fields={goal:integer('goal',0,100),ads:N('ads',0,30),rd:N('rd',0,25),reserve:N('reserve',0,100),order:N('order'),flow:+v('flow'),dest:v('dest')=='0'?0:v('dest'),freight:+v('carrier'),priceMode:+v('priceMode'),autoStock:check('autoStock'),autoCare:check('autoCare')}
 Object.assign(c,fields);refresh('Operating instructions saved.')
 }
 let auto=policy(c,'Supply')||S.opt.stock==2
 return stack(two(stack(card('Production & pricing',stack(grid(number('goal','Capacity target (%)',c.goal),number('ads','Advertising (%)',c.ads)),sel('priceMode','Pricing',['Manual list prices','Match market value','Volume discount','Premium markup','Respond to demand'],c.priceMode),number('rd','Research budget (%)',c.rd),sm('Ad and research budgets use full-capacity monthly revenue of '+exact(total)+'. A marketing director adjusts the ad budget automatically.'),toggle('autoCare','Routine maintenance',c.autoCare,'Operations managers also maintain equipment. Turn wear off in Settings to omit maintenance.'))),card('Research lab',stack(split(b(`Generation ${c.tech+1}`),badge('Industry '+(S.tech+1),'blue')),bar(c.progress),p(`${c.patents} patents · ${round(c.progress)}% to next breakthrough`),btn('Modernize · '+money(upgrade),()=>{guard(c);charge(c,upgrade);c.tech=S.tech;refresh('Equipment upgraded.')},'',!S.opt.innovation||c.tech>=S.tech),sm(S.opt.innovation?'Patents reduce input costs and improve capacity.':'Innovation is disabled.')))),stack(card('Purchasing & distribution',stack(toggle('autoStock','Buy inputs as needed',c.autoStock,auto?'Managed automatically by staff or game settings.':'Source components from the suppliers set under Products.'),number('order','Manual inputs · production units',round(c.order)),sel('flow','Output policy',physical(t)?flows:[[0,'Fill orders as received'],[4,'Reserve for retail only']],c.flow),number('reserve','Storage fill limit (%)',c.reserve),sel('dest','Outside buyer',choices,c.dest),sel('carrier','Courier',carriers.map((s,i)=>s+' · '+['1.8% / damage risk','4.2%','7.4% / better reviews','2.8% / own carrier'][i]),c.freight),sm(physical(t)?'Group freight falls back to standard without a carrier. A wholesale buyer replaces retail sales. Stockpile first reserves output from group demand and sells overflow above the fill limit. Signed contracts still take priority.':'Capacity is perishable. Available services are booked as needed.'))),materialsCard(c),card('Contracts',rows(c.contracts.map(q=>[q.name,`${num(q.qty)} / mo`,`${q.months} months left · ${money(q.price)} each`]))+btn('Procurement board',()=>procure(c),'mt full')))),btn('Apply operating plan',save,'primary big full'))
}
function customerPage(c,t){
 let rs=rivals(t),user=(c.last?.sold||0)/t.cap,total=user+sum(rs,rivalDemand)||1,taste=(hash(t.id+'trend')+floor(S.t/12))%6
 let quotes=[c.rating>=4?'“Easy to recommend. Service has been consistent.”':'“The experience could be more consistent.”',(c.last?.detail?.[0]?.price||0)>(c.last?.detail?.[0]?.ideal||t.price)*1.12?'“I like it, but I have to watch the price.”':'“Good value compared with the alternatives.”',c.last?.demand>c.last?.capacity?'“They ran out when I needed one.”':c.morale<50?'“Everyone seems overworked.”':'“The staff knew what they were doing.”']
 return stack(group('four',metric('Rating',c.rating.toFixed(2)+' / 5','','warn'),metric('Satisfaction',round(c.rating*20)+'%','','green'),metric('Share of tracked sales',pct(user/total)),metric('Brand awareness',round(c.brand)+'%')),two(card('Customer pulse',stack(hint(`This year’s strongest fit • ${audiences[taste%3]} buyers, ${colors[taste]} color, ${['classic','rounded','angular'][taste%3]} styling.`),...c.last?quotes.map(x=>tile(p(x))):[p('Advance one month to collect feedback.')],btn('Design a product',()=>design(c,-1)))),card('Competitors',stack(...rs.map(r=>tile(stack(split(b(r.name),badge(pct(rivalDemand(r)/total),'blue')),bar(rivalDemand(r)*100/total,'blue'),split(sm(`Price ${money(r.price*t.price)} · Quality ${round(r.quality)}`),tiny('Approach',()=>inspect(r)))))),p('Shares compare your monthly sales volume with the simulated volume of tracked rivals.')))),buyerReport(c),lineResults(c))
}
function statements(c){
 let h=c.last
 return stack(group('three',metric('Cash',money(c.cash)),metric('Book equity',money(book(c))),metric('Average profit',money(avgProfit(c)),'Up to 12 months',good(avgProfit(c)))),two(card('Income statement',!h?p('First statement available after a month.'):rows([['Sales',amt(h.sales)],['Cost of goods',amt(-h.cogs)],['Payroll',amt(-h.payroll)],['Shipping',amt(-h.shipping)],['Advertising & research',amt(-h.marketing-h.research)],['Overhead & service',amt(-h.overhead-h.service)],['Fees & depreciation',amt(-h.dep-h.fees)],['Interest',amt(-h.interest)],['Tax · '+pct(h.rate),amt(-h.tax)],['Net income',b(amt(h.profit))]]),h?badge(month(h.t-1),'blue'):''),stack(card('Balance sheet',rows([['Property & equipment',exact(fixed(c))],['Inventory',exact(inventory(c))],['Cash',exact(c.cash)],['Borrowing',exact(debt(c))],['Standalone equity',exact(book(c))],['Subsidiary stakes',exact(valuation(c)-ownValue(c))]])),h?card('Monthly cash movements',rows([['Opening cash',exact(h.open)],['Trading cash',amt(h.profit+h.dep+h.cogs-h.inputs)],['Loan principal paid',amt(-h.principal)],['Dividends paid',amt(-h.dividend)],['From subsidiaries',amt(c.received||0)],['Current cash',exact(c.cash),'Includes financing and other transfers']])):'')),card('History',table(['Month','Revenue','Profit','Tax','Dividends'],[...c.hist].reverse().map(x=>[month(x.t-1),exact(x.sales),amt(x.profit),exact(x.tax),exact(x.dividend)]))))
}


function buyerReport(c){
 let a=c.last?.detail||[]
 if(!a.length)return ''
 return card('Line analysis',stack(...a.map(d=>{
 let gap=d.ideal?d.price/d.ideal-1:0,sales=d.marketUnits*d.price,missed=Math.max(0,d.wish-d.marketUnits),i=c.products.findIndex(p=>p.name==d.name)
 let label=gap>.08?'High price':gap<-.1?'Below market':'Fair price',color=gap>.08?'warn':gap<-.1?'blue':'green'
 let tip=c.dest||[2,3].includes(c.flow)?'Output policy redirects some sales away from retail.':gap>.08?'A lower price could recover buyers. Run a price study before changing the line.':d.lost>0?'Damaged shipments reduced deliveries. Review your courier in Operations.':missed>d.wish*.15?'Buyers are waiting. Consider a larger allocation or higher price.':gap<-.1?'Test a higher price to protect your margin.':d.fit<.03?'The design missed this year’s preferences. Compare the audience, shape and color with the market trend.':'Demand and supply are close. Review the input bill before expanding.'
 return tile(stack(split(b(d.name),badge(label,color)),grid(metric('Retail sales',money(sales),num(d.marketUnits)+' units sold'),metric('Buyer value','$'+(d.ideal||d.price).toFixed(2),'List price $'+d.price.toFixed(2))),sm('Estimated appeal '+clamp(d.rating||c.rating,1,5).toFixed(2)+' / 5 · '+num(missed)+' unfilled retail requests'),p(tip),i>=0?tiny('Edit line',()=>design(c,i)):''))})),badge(month(c.last.t-1),'blue'))
}

