
function meter(){
 let h=workload(),state=h>48?'bad':h>38?'warn':'green'
 return `<div>${split(b(h+' / 60 hours'),badge(h>48?'Overworked':h>38?'Busy':'Sustainable',state))}${bar(h/60*100,state)}</div>`
}
const logo=c=>mark(c.name.split(' ').slice(0,2).map(x=>x[0]).join('').toUpperCase(),['green','blue','warn','violet'][c.type%4])
function listCompanies(a){
 return `<div>${a.map(c=>group('line split',flex(logo(c),`<div>${b(c.name)}${sm(type(c).name+' · '+c.city+(c.parent?' · Subsidiary':''))}</div>`),flex(`<div class="right">${b(c.last?amt(c.last.profit):money(c.cash))}${sm(c.last?'Monthly profit':'Opening cash')}</div>`,icon('arrow',()=>company(c.id),'Open '+c.name)))).join('')}</div>`
}
function logList(a){return `<div>${a.map(x=>group('line',split(b(ink(x.title,x.kind)),sm(month(x.t))),p(x.body),ct(x.link)?tiny(ct(x.link).name+' →',()=>company(x.link),'ghost'):'')).join('')}</div>`}
function dashboard(){
 let H=S.history.at(-1),n=net(),empty=!S.cos.length,m=workload(),w=S.history.at(-2)?.net||0
 let focus=S.cos.filter(c=>c.cash<0||c.losses>=2||c.last?.demand>c.last?.capacity*1.25||labor(c)<required(c))
 return stack(`<div class="hero"><canvas id="sky"></canvas><div class="kicker green">Personal net worth</div><h1>${exact(n)}</h1>${actions(tag('life',S.name),tag('pin',S.city),S.t?badge(delta(n-w)+' this month',good(n-w)):'')}</div>`,
 group('four',metric('Cash available',money(S.cash),'Personal account','green'),metric('Company equity',money(equity()),S.cos.length+' businesses','blue'),metric('Investments',money(holdings()),'Market value','violet'),metric('Debt exposure',money(risk()),'Credit score '+S.credit,'warn')),
 group('cols',stack(
 empty?card('Your next move',stack(pageBtn('plus','Start a company',`Browse ${db.length} business types in ${groups.length} sectors`,()=>catalog()),pageBtn('work','Find work',`Earn wages or start a side hustle · ${60-m} hours free`,()=>go('work'),'blue'),pageBtn('finance','Arrange financing',`Up to ${money(lending(S).limit)} available from lenders`,()=>go('finance'),'violet')),'','companies'):
 card('Your companies',listCompanies(S.cos.slice(0,6))+group('mt',split(tiny('View all',()=>go('companies')),tiny('Supply chain',()=>go('supply')))),tiny(ic('plus',15)+' Start',()=>catalog(),'positive'),'companies'),
 S.t?card('Net worth history',spark(S.history.map(x=>x.net))+split(sm(month(Math.max(0,S.t-35))),sm(month())),report?tiny('Turn report',review):'','chart'):card('First month',stack(p('Make decisions freely. When you advance, each month settles wages, sales, taxes and debt payments. The clock waits for you.'),split(sm('Household cash flow before dividends'),b(amt(living())+' / mo'))),tiny('Handbook',()=>go('guide'))),
 card('Recent activity',logList(S.logs.slice(0,3)),tiny('Inbox',()=>go('mail')))),stack(
 card('Weekly workload',stack(meter(),rows([[jobs[S.job][0],jobs[S.job][1]+'h'],[gigs[S.gig][0]=='None'?'Side hustle':gigs[S.gig][0],gigs[S.gig][1]+'h'],['Company roles',sum(S.cos,hours)+'h'],S.study&&['Study',S.study.hours+'h']]),btn('Manage time',()=>go('work'))),'','clock'),
 S.queue.length||focus.length?card('Needs attention',stack(...S.queue.slice(0,2).map(q=>pageBtn('mail',caseTitle(q),ct(q.cid).name,()=>eventModal(q),'warn')),...focus.slice(0,3).map(c=>pageBtn('chart',c.name,c.cash<0?'Short on cash':c.losses>=2?'Recurring losses':labor(c)<required(c)?'Understaffed':'Demand exceeds capacity',()=>company(c.id),'warn')))):card('Market pulse',rows([['Consumer demand',pct(S.index)],['Base rate',pct(S.rate)],['Technology','Gen '+(S.tech+1)],['Local profit tax',pct(tax(S.home))]]),tiny('Map',()=>go('world'))),
 card('Personal budget',rows([['Work income',amt(earn())],['Living costs',money(expenses())],['Before dividends',amt(living())],['Last cash change',amt(H.income-H.spend)]]),tiny('Banking',()=>go('finance'))))))
}
function eventModal(q){
 if(q.i==9)return projectModal(q)
 let c=ct(q.cid),e=events[q.i]
 popup(e[0],stack(b(c.name),p(e[1]),line(q.i==5?'Buyer’s offer':'Company cost',exact(q.i==5?q.price:q.cost)),sm('Expires '+month(q.until)+' · No response counts as declining.')),btn('Pass',()=>{resolve(q,false);refresh('Offer declined.')})+primary(e[2],()=>{resolve(q,true);refresh('Deal completed.')},!controlled(c)))
}
function mailPage(){return head('Inbox','Offers expire automatically. Routine updates stay here.')+stack(card('Open decisions',S.queue.length?stack(...S.queue.map(q=>pageBtn('mail',caseTitle(q),ct(q.cid).name+' · Expires '+month(q.until),()=>eventModal(q),'warn'))):p('No outstanding offers.')),card('Activity log',logList(S.logs)))}
function workPage(){
 const income=earn()
 function choose(job,gig){
 if(S.prison)throw Error('Employment is suspended during a sentence.')
 let h=workload()-jobs[S.job][1]-gigs[S.gig][1]+jobs[job][1]+gigs[gig][1]
 if(h>60)throw Error(`That requires ${h} hours. Free up ${h-60} first.`)
 S.job=job;S.gig=gig;refresh('Weekly schedule updated.')
 }
 return head('Work & study','Only ongoing responsibilities count toward the 60-hour limit.')+stack(group('three',metric('Monthly earnings',money(income),'Before income tax','green'),metric('Skill level',S.skills,'Experience and education'),metric('Monthly cash flow',delta(living()),'Before investments',good(living()))),card('Workload',meter()+group('mt',rows([...S.cos.map(c=>[c.name,tiny(hours(c)+'h · Delegate',()=>company(c.id,'Team'))]),['Job + side hustle',jobs[S.job][1]+gigs[S.gig][1]+'h'],S.study&&['Education',S.study.hours+'h']]))),
 two(card('Employment',rows(jobs.map(([name,h,rate,req],i)=>[b(name),i==S.job?badge('Current'):tiny(req>S.skills?'Skill '+req:i?'Accept':'Resign',()=>choose(i,S.gig),'',req>S.skills),`${h}h / week · ${money(rate*h*52/12*(1+S.exp*.01))} / month`]))),stack(card('Side hustle',rows(gigs.map(([name,h,rate],i)=>[b(name),i==S.gig?badge('Current'):tiny(i?'Start':'Stop',()=>choose(S.job,i)),`${h}h / week · ${money(rate*h*4.33*(1+.04*S.skills))} / month`]))),card('Education',S.study?line(S.study.name,badge(S.study.left+' months left')):rows(education.map(([name,cost,time,h,points])=>[name,tiny(money(cost),()=>{if(h+workload()>60||S.prison)throw Error('Free up time first.');charge(S,cost);S.study={name,left:time,hours:h,points};refresh('Enrollment complete.')}),`${time} months · ${h}h / week · +${points} skills`]))))))
}


function review(){
 let r=report,h=r.rows,profit=sum(h,x=>x.profit),change=r.endWealth-r.wealth,diff=r.endCash-r.cash,heights=[r.wealth,...h.map(x=>x.net)]
 let theme=change>=0?'var(--mint)':'var(--red)'
 let graph=group('reportGraph',`<div>${kicker('Net worth change')}<h2 id="earnings" class="${good(change)}">${delta(change)}</h2>${sm(exact(r.wealth)+' → '+exact(r.endWealth))}</div>`,spark(heights,theme,206))
 popup(`${month(r.t)} → ${month(r.end)}`,stack(r.why?hint(r.why,'warn'):'',graph,rows([['Personal cash change',amt(diff)],['Outside sales',exact(sum(h,x=>x.sales))],['Business profit',amt(profit)]]),
 r.companies.length?table(['Company','Period profit','Cash'],r.companies.map(c=>[ct(c.id)?tiny(c.name,()=>company(c.id,'Financials')):c.name,amt(c.profit),money(c.cash)])):'',
 S.queue.length?btn('Review '+S.queue.length+' open offers',()=>go('mail'),'positive'):'',r.news.length?logList(r.news):p('Operations settled without major news.')),primary('Continue',shut))
 let el=$('earnings')
 if(el&&motionAllowed()&&window.requestAnimationFrame){
 let start=performance.now()
 function count(time){
 if(!el.isConnected)return
 let f=clamp((time-start)/646,0,1);el.textContent=delta(change*(1-(1-f)**3))
 if(f<1)window.requestAnimationFrame(count)
 }
 window.requestAnimationFrame(count)
 }
}

