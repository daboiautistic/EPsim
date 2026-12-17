
function crewList(c){
 roster(c)
 let employees=c.roster.map((e,i)=>split(`<div>${b(e.name)}${sm(`${round(e.skill)} skill · ${e.wage}% base pay · ${S.t-e.join} mo`)}</div>`,tiny('Dismiss',()=>{guard(c);c.roster.splice(i,1);c.staff--;c.morale=clamp(c.morale-3);refresh('Position removed.')},'negative')))
 return group('stack gap',kicker('Shift roster'),...employees,actions(btn('Hire one worker',()=>{guard(c);c.staff++;roster(c);refresh('Position filled.')}),btn('Interview',()=>{guard(c)
 let candidates=arr(3,j=>({name:first[(c.id+j*4+c.staff+S.t)%first.length]+' '+last[(j*5+c.id+S.t+c.staff)%last.length],skill:61+17*j,wage:[89,100,114][j],join:S.t}))
 popup('Shift candidates',stack(p('Skill changes throughput. Pay is a percentage of your base wage.'),...candidates.map(e=>tile(split(`<div>${b(e.name)}${sm('Skill '+e.skill+' · '+e.wage+'% base pay')}</div>`,tiny('Hire',()=>{c.roster.push(e);c.staff++;refresh('Hired '+e.name)},'positive'))))))
 })))
}
function hireExecutive(c,role,m){
 c.team[role]=m
 if(role=='CEO'){c.work=false;c.autoHR=true;c.staff=need(c)}
 if(role=='Finance')c.priceMode=4
 roster(c);refresh(`${m.name} hired as ${role}.`)
}
function recruitment(c,role){
 guard(c)
 let rate=managerPay(c,role)
 let names=arr(3,j=>({name:first[(c.id+j*3+S.t+role.length)%first.length]+' '+last[(hash(role)+j*7+c.id+S.t)%last.length],skill:58+j*17,pay:round(rate*(.78+j*.26))}))
 function counter(m,roundNo=1,reply='I can be flexible on base salary for a signing bonus.'){
 let initial=m.pay,minPay=round(m.base*(.97-clamp(S.skills*.006+S.rep*.0006,0,.17)))
 popup('Salary negotiation',stack(split(b(m.name),badge('Round '+roundNo+' / 3','blue')),p(reply),grid(number('wage','Monthly salary ($)',round(initial*.94)),number('bonus','Signing bonus ($)',0)),sm('Current request '+exact(initial)+' per month. A signing bonus is paid from company funds.')),btn('Meet request',()=>hireExecutive(c,role,m))+primary('Propose terms',()=>{
 let salary=integer('wage',1),bonus=integer('bonus',0,m.base*24)
 if(salary+bonus/24>=minPay&&salary>m.base*.69){charge(c,bonus);m.pay=salary;hireExecutive(c,role,m);return}
 if(roundNo>=3){if(!c.blocked)c.blocked={};c.blocked[m.name]=S.t+1;refresh('Candidate withdrew. New applicants arrive next month.');return}
 m.pay=round(Math.max(minPay,initial*.97));counter(m,roundNo+1,'That would be hard to justify. Could you come closer to '+exact(m.pay)+' per month?')
 }))
 }
 let a=names.filter(m=>!(c.blocked?.[m.name]>S.t)).map(m=>tile(stack(split(b(m.name),badge(m.skill+' / 100')),bar(m.skill),split(sm(exact(m.pay)+' per month'),actions(tiny('Negotiate',()=>counter({...m,base:m.pay})),tiny('Appoint',()=>hireExecutive(c,role,m),'positive'))))))
 popup('Hire • '+role,stack(p(teamRoles[role]),...a,sm('A new CEO also takes you off shifts. The company hires replacement staff. A finance director enables demand-based pricing. You can change pricing later.')))
}
function executivePanel(c){
 let lines=keys(teamRoles).map(r=>{
 let m=c.team[r],remove=()=>{
 guard(c);let team={...c.team};delete team[r];if(!room(c,{team}))throw Error('You would exceed 60 hours without this manager.');c.team=team;refresh('Manager dismissed.')}
 return group('stack gap',split(b(r),m?tiny('Dismiss',remove,'negative'):tiny('Recruit',()=>recruitment(c,r),'positive')),m?ink(`${m.name} · ${m.skill}/100 · ${money(m.pay)} / mo`):'',sm(teamRoles[r]))
 })
 return card('Executive team',stack(...lines))
}
function teamView(c,t){
 roster(c)
 let h=hours(c),pay=payroll(c),auto=c.autoHR||S.opt.hr==2||policy(c,'People')
 function set(){
 guard(c)
 let patch={work:check('work'),autoHR:check('hr'),pay:N('pay',60,200),training:N('train',0,20),staff:integer('staff',0,1e7)}
 if(!room(c,patch))throw Error('That puts your week over 60 hours.')
 Object.assign(c,patch);if(c.autoHR||S.opt.hr==2||policy(c,'People'))c.staff=need(c);roster(c);refresh('Staffing plan updated.')
 }
 let controls=card('Staffing plan',stack(meter(),toggle('work','Work shifts yourself',c.work,'18 hours per week · replaces one worker'),toggle('hr','Match staff to capacity',c.autoHR,policy(c,'People')||S.opt.hr==2?'Managed automatically by your team or settings.':'Hire or release staff as capacity changes.'),number('staff','Employees excluding management',c.staff),grid(number('pay','Pay (% of market)',c.pay),number('train','Training (% of pay)',c.training)),primary('Apply staffing plan',set),!auto&&c.staff<10?crewList(c):'',sm('An understaffed business produces less. At 10 staff and above, manage the payroll as one group.')))
 let policies=card('Standing instructions',stack(toggle('grow','Open new locations',c.autoSites,'Quarterly when demand exceeds 85%, profits are positive and reserves remain.'),toggle('allowEvents','Send special offers',c.alert,'Allow unsolicited proposals in your inbox.'),toggle('sweepCash','Sweep excess cash',c.central,'Send cash above twice the reserve to shareholders every quarter, after regular dividends.'),number('ceiling','Approval ceiling per project ($)',round(c.ceiling)),number('floor','Minimum cash reserve ($)',round(c.floor)),primary('Save instructions',()=>{guard(c);let ceiling=N('ceiling'),floor=N('floor');Object.assign(c,{ceiling,floor,autoSites:check('grow'),central:check('sweepCash'),alert:check('allowEvents')});refresh('Instructions saved.')}),p('The reserve limits dividends and expansion. Use Strategy for purchasing agreements, tenders and storage triggers.')))
 return stack(group('four',metric('Payroll',money(pay),'Monthly','blue'),metric('Workers',`${num(labor(c))} / ${num(required(c))}`,'Including owner'),metric('Morale',S.opt.morale?round(c.morale)+'%':'Off',c.union?'Union contract':'Workforce','green'),metric('Your role',h+'h','Each week','warn')),two(stack(controls,policies),executivePanel(c)))
}

