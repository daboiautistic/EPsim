
let S,screenID='home',cid=0,sub='Overview',slot=1,report=null
const START=2026,VERSION=1,difficulty=['Easy','Normal','Hard','Tycoon'],money=x=>{let n=Math.abs(x);return(x<0?'−':'')+'$'+(n>=1e12?+(n/1e12).toFixed(2)+'T':n>=1e9?+(n/1e9).toFixed(2)+'B':n>=1e6?+(n/1e6).toFixed(2)+'M':n>=10000?+(n/1000).toFixed(1)+'k':round(n).toLocaleString('en-US'))},exact=x=>(x<0?'−':'')+'$'+round(Math.abs(x)).toLocaleString('en-US'),num=x=>round(x).toLocaleString('en-US'),pct=x=>+(100*x).toFixed(1)+'%',delta=n=>(n>0?'+':'')+money(n),month=(t=S.t)=>'Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split(' ')[t%12]+' '+(START+floor(t/12)),period=(t=S.t)=>`Q${floor(t%12/3)+1} ${START+floor(t/12)}`,arr=(n,f)=>seq(n).map(f)
const origins=[
 ['Rock bottom',0,0,0,'Shared housing and no savings. Start with paid work.'],
 ['High school graduate',1000,0,1,'A small cushion and an open schedule.'],
 ['College dropout',3000,6500,2,'Some experience and a student loan.'],
 ['College graduate',5000,18000,4,'Access to professional roles from day one.'],
 ['Skilled tradesperson',12000,0,3,'Practical skills and no education debt.'],
 ['Corporate employee',32000,0,5,'A full-time role and industry connections.'],
 ['Wealthy family',250000,0,2,'Enough capital to start with a storefront.'],
 ['Private investor',5000000,0,6,'Acquire companies or build a group.'],
 ['Custom',10000,0,2,'Set your own savings and liabilities.']]
const jobs=[['No employment',0,0,0],['Shop assistant',16,18,0],['Warehouse associate',32,22,0],['Sales rep',40,25,1],['Technician',36,30,3],['Business analyst',40,38,4],['Operations director',44,58,7],['Managing partner',48,96,11]]
const gigs=[['None',0,0],['Pet sitting',5,17],['Delivery shifts',10,21],['Sports officiating',8,29],['Freelancing',16,32],['Reselling jerseys',12,27],['Weekend detailing',18,28]]
const education=[['Night classes',650,3,4,1],['Management certificate',2400,6,6,2],['Business degree',16500,24,14,5]]
const defaults={level:1,immortal:false,aging:true,family:true,innovation:true,rivals:1,cycles:true,events:true,morale:true,hr:0,expansion:0,maintenance:1,stock:1,shipping:true,politics:true,tax:true,personal:true,fail:true,recovery:false,sandbox:false,autosave:true,sound:false,music:false,step:3,review:true,permits:true,offers:false,managers:true,researchPolicy:0,legal:true,autoTreasury:false}
const genericAssets=[['Treasury ladder','Bonds',100,.044,.006],['Northstar REIT','Real estate',65,.058,.05],['Gold vault','Commodities',2200,0,.044],['Crude basket','Commodities',80,0,.085],['Blockbyte','Crypto',1400,0,.21],['Wide market','Index fund',245,.022,.042]]
const first='Mara Leo Ren Anika Iris Felix Selma Jules Alex Joe Priya Nico Val Anton Mia Rae Theo Lena Harper Daniel Ruby Dana Dev Aya Omar Clara Jae Alma Diego'.split(' '),last='Liu Morris Walsh Bello Martin Yu Okafor Costa Hill Tan Baxter Patel Cruz Kay Weber Silva Kato Diaz Lane Cole Fox Rivera Brooks Jensen Singh Roy'.split(' '),brands='Kindred Vector Orbit Apex Skylark Loom Northline Lighthouse Arbor Point Zenith Crux Verve Barrel Crest Juniper Fable Ridge Pioneer Aurelia Common Prism Copper Quay Westport Birch Daybreak Drift Ember Slate Indigo Meridian Cedar Flint Glacier Clover Redwood Harbor Nimbus Strata Alpine Summit Canopy Rivet Wavelength Willow Voyage Hearth'.split(' ')
function rnd(){S.seed=(Math.imul(1664525,S.seed)+1013904223)>>>0;return S.seed/4294967296}
const pick=a=>a[floor(rnd()*a.length)],person=()=>pick(first)+' '+pick(last),D=()=>S.opt.level-1,mult=()=>1+.09*D(),ct=id=>S.cos.find(c=>c.id==id),type=c=>db[c.type],controlled=c=>!c.ousted,globalVol=()=>sum(S.cos,c=>c.last?.sales||0),power=()=>clamp(Math.log10(1+globalVol()/1e6)/4,0,1)
function marketPreview(k){return S.gov[k]||{party:hash(k)%3,tax:0,tariff:0,wage:1,grant:0,favor:10,lobby:0,counter:hash(k+'v')%9-4,bill:hash(k)%5,position:0,bloc:40+hash(k)%17,leader:first[hash(k+'l')%first.length]+' '+last[hash(k+'k')%last.length],rep:50}}
function market(k){if(!S.gov[k])S.gov[k]=marketPreview(k);return S.gov[k]}
function tax(k){return !S.opt.tax?0:clamp((places[k].tax+marketPreview(k).tax)*(1+D()*.16)/100,.025,.5)}
function permit(k){return S.opt.permits?round(places[k].permit*(1+.23*D())*(1-marketPreview(k).favor/200)):0}
function localCost(k,city){return places[k].cost*(['New York','Tokyo','London','San Francisco','Singapore','Paris','Los Angeles','Zürich'].includes(city)?1.19:['Proctor','Duluth','Thunder Bay','Manono'].includes(city)?.87:1)}
function issue(title,body,kind='info',link=0){S.logs.unshift({t:S.t,title,body,kind,link});S.logs.length=Math.min(S.logs.length,125)}
function randomRival(t,j){
 let n=t.id*3+j,pre=brands[(n*17+floor(n/brands.length))%brands.length],name=({Electronics:['Pear Devices','Samsonic','OneMinus'],Airline:['Delayta','American Airchairs','Untied'], 'Burger shop':['McDoublespeak','Burger Prince','Windy’s'], 'Online marketplace':['Amazin’','eBargain','AllTheBaba'], 'Software studio':['Macrosoft','Salesfort','Oftenware'], 'Coffee shop':['Starbeans','Dippin’','Tim Mortons']})[t.name]?.[j]||pre+' '+t.name
 let size=[1,3,9][j],value=round(size*(t.cost+t.price*t.cap*(1.1+rnd()*1.3)))
 return {i:n,type:t.id,name,manager:person(),persona:pick(['Patient','Pragmatic','Eager','Proud']),size,price:.84+rnd()*.39,quality:55+floor(rnd()*39),value,base:value,track:[value],margin:.045+rnd()*.12,stake:0,cost:0,relation:0,listed:j>0,home:pick(['US','CN','IN','CA','GB','DE','BR','AU','JP']),lock:0}
}
function initialize(f){
 S={v:VERSION,t:0,seed:floor(Math.random()*4e9),...f,cash:+f.cash,age:+f.age*12,initial:+f.cash,skills:origins[f.origin][3],credit:760,rep:53,health:100,job:f.origin==5?5:0,gig:0,exp:0,study:null,partner:'',kids:[],generation:1,estate:[],cos:[],debts:[],logs:[],rivals:[],index:1,cycle:0,tech:0,rate:.064,materials:{},gov:{},queue:[],assets:genericAssets.map(([name,kind,price,yieldRate,vol])=>({name,kind,price,yieldRate,vol,units:0,cost:0,track:[price]})),history:[],ach:[],next:1,grace:null,prison:0,dead:false,over:false,read:0}
 if(f.loan>0)addDebt(S,f.origin==8?'Opening loan':'Student loan',+f.loan,.048,120)
 S.rivals=db.flatMap(t=>arr(3,j=>randomRival(t,j)))
 market(f.home)
 S.history.push({t:0,net:net(),cash:S.cash,income:0,spend:0,sales:0,profit:0})
 issue('The first move is yours',`You’re in ${f.city} with ${exact(S.cash)} in cash. A job can cover expenses while you finance your first venture.`)
}
function addDebt(o,name,bal,apr,term,guarantee=false,line=0){
 let loan={id:S.next++,name,bal,apr,term,guarantee,line,auto:!!line,pay:line?0:bal*(apr/12)/(1-(1+apr/12)**(-term))}
 o.debts.push(loan);return loan
}
const debt=o=>sum(o.debts,d=>d.bal),guarantees=()=>sum(S.cos,c=>sum(c.debts,d=>d.guarantee?d.bal:0)),risk=()=>debt(S)+guarantees(),holdings=()=>sum(S.assets,a=>a.price*a.units)+sum(S.rivals,r=>r.stake*r.value/100),fixed=c=>sum(c.sites,s=>s.book)+sum(c.land,l=>l.value)+sum(c.routes,r=>r.book),inventory=c=>sum(c.sites,s=>s.stock*s.unit+sum(vals(bins(s)),x=>x.basis)),book=c=>fixed(c)+inventory(c)+c.cash-debt(c),avgProfit=c=>sum(c.hist.slice(-12),h=>h.profit)/Math.max(3,Math.min(12,c.hist.length)),ownValue=c=>Math.max(0,book(c)+Math.max(0,avgProfit(c))*clamp(10+c.brand*.13+c.rating*1.5,10,34)*Math.min(1,c.hist.length/9)),children=c=>S.cos.filter(ch=>ch.parent==c.id),valuation=c=>ownValue(c)+sum(children(c),ch=>valuation(ch)*ch.share/100),equity=()=>sum(S.cos,c=>!c.parent?valuation(c)*c.share/100:0),assets=()=>Math.max(0,S.cash)+holdings()+equity()+sum(S.estate,a=>a.value),net=()=>assets()-debt(S)+Math.min(0,S.cash),scale=t=>t.cap*t.price


function operating(c){return c.sites.filter(s=>s.cap>0)}
function units(c){return sum(c.sites,s=>s.cap)}
function required(c){return Math.max(1,ceil(units(c)*scale(type(c))*({service:.26,project:.19,digital:.2,food:.21,raw:.115,factory:.15,store:.13,freight:.19,venue:.22}[type(c).model])/4200))}
const need=c=>Math.max(0,required(c)-(c.work?1:0)),labor=c=>(c.autoHR||S.opt.hr==2||policy(c,"People")?need(c):c.staff)+(c.work?1:0),hired=(c,role)=>!!c.team[role],ceo=c=>hired(c,'CEO')||!controlled(c),policy=(c,key)=>ceo(c)||hired(c,key)
function hours(c){if(!controlled(c))return 0
 let admin=ceil((6+Math.log2(Math.max(1,scale(type(c))*units(c)/9000))*3+Math.log2(operating(c).length+c.franchises)*4)*(hired(c,'Operations')?.58:1)*(hired(c,'People')?.88:1)*(1-officeLevel(c)[3]))
 return (ceo(c)?0:Math.min(60,admin))+(c.work?18:0)}
const workload=()=>jobs[S.job][1]+gigs[S.gig][1]+(S.study?.hours||0)+sum(S.cos,hours)
function room(c,patch){let old={...c};Object.assign(c,patch);let ok=workload()<=60;Object.assign(c,old);return ok}
const annualWage=()=>jobs[S.job][1]*jobs[S.job][2]*52*(1+S.exp*.01),earn=()=>annualWage()/12+gigs[S.gig][1]*gigs[S.gig][2]*4.33*(1+S.skills*.04),expenses=()=>S.opt.personal?round((S.origin==0?250:710)*localCost(S.home,S.city)+(S.partner?190:0)+S.kids.length*125+sum(S.estate,a=>a.upkeep)):0
function living(){return earn()*(1-tax(S.home)*.74)-expenses()-sum(S.debts,d=>d.line?d.bal*d.apr/12:Math.min(d.pay,d.bal*(1+d.apr/12)))}
function quote(t,k,city){
 const cost=round(t.cost*(.6+.4*localCost(k,city))*mult()*(1-marketPreview(k).grant)),fee=permit(k),float=ceil(scale(t)*(t.cost<=1000?.055:.25)*mult())
 return {cost,fee,float,total:cost+fee+float}
}
const carriers=['Economy','Standard','Priority','Group fleet'],couriers=()=>S.cos.filter(c=>type(c).model=='freight'&&!['Airline','Taxi fleet','Bus operator','Warehousing','Freight broker'].includes(type(c).name))
function site(k,city,kind,cap,book,t){return {id:S.next++,k,city,kind,cap,book,stock:0,unit:0,condition:100,limit:ceil(t.cap*(cap?cap*.45:2)),share:100}}
const forms=['Sole owner','Partnership','Private company','Holding company']
function product(t){return {name:t.items[0],item:t.items[0],price:t.price,quality:2,size:1,style:0,color:0,segment:1,inputs:Object.fromEntries(components(t,t.items[0]).map(key=>[key,-1])),weight:100,design:0}}
function fresh(t,k,city,name,cost,float,parent=0){
 let hq=({food:'Kitchen',store:'Shop',venue:'Venue',raw:'Production site',project:'Yard',factory:'Factory',freight:'Terminal',digital:'Studio',service:'Office'})[t.model]
 let c={id:S.next++,name,type:t.id,parent,k,city,form:2,share:100,created:S.t,cash:float,debts:[],sites:[site(k,city,hq,1,cost,t)],land:[],routes:[],products:[product(t)],rating:3.8,brand:23,tech:S.tech,staff:0,team:{},work:true,pay:100,morale:75,training:0,ads:3,rd:1,progress:0,condition:100,freight:1,priceMode:0,goal:85,stockGoal:95,stockAuto:false,release:0,releaseAt:1.1,flow:0,dest:0,reserve:70,div:30,franchises:0,royalty:6,license:0,autoHR:S.opt.hr==1,autoCare:S.opt.maintenance==1,autoSites:S.opt.expansion==1,ceiling:round(cost*1.6+scale(t)),floor:round(scale(t)*.2),researchAuto:S.opt.researchPolicy==1,autoStock:S.opt.stock==1,order:0,hist:[],last:null,patents:0,union:false,strike:0,ousted:false,losses:0,distress:0,contracts:[],boost:0,buff:0,dealBook:[],roster:[],contractsAuto:false,alert:true,focus:0,brandPlan:0,compliance:0,pricingAssist:false,capex:0,trainingFund:0,central:false}
 c.staff=need(c)
 return c
}
const teamRoles={CEO:'Directs every department and removes your executive hours.',Operations:'Schedules maintenance, expansion and production. Reduces executive hours.',People:'Adjusts headcount as capacity changes and supports morale.',Supply:'Sources group inputs, handles stock levels and freight.',Finance:'Enables demand pricing and negotiates a reduction in overhead.',Marketing:'Adapts campaigns to customer demand and improves brand reach.'}
function managerPay(c,r){let g=units(c)*scale(type(c));return round(Math.min(g*(r=='CEO'?.15:.075),(r=='CEO'?4800:2900)+Math.sqrt(g)*(r=='CEO'?3.1:1.55))*places[c.k].cost)}
const managerQuality=(c,r)=>(c.team[r]?.skill||c.team.CEO?.skill||(!controlled(c)?78:0))/100
function delegate(c){c.work=false;c.staff=required(c);c.team.CEO={name:person(),skill:78,pay:managerPay(c,'CEO')};c.autoHR=c.autoStock=c.autoCare=true}
function charge(o,n){if(!Number.isFinite(n)||n<0)throw Error('Invalid amount');if(!n)return
 if(o.cash+.001<n){if(S.opt.sandbox)o.cash=n;else throw Error(`Short by ${exact(n-o.cash)}. Transfer funds or arrange credit first.`)}
 o.cash-=n;if(o.cash<.001)o.cash=0
}
function distributable(c){return Math.max(0,Math.min(c.cash,book(c)))}
function defaultRisk(){
 if(!S.opt.fail||S.opt.sandbox||risk()<1e7||assets()>1e7){S.grace=null;return}
 if(!S.opt.recovery){S.over=true;S.grace=null;return}
 if(S.grace===null){S.grace=S.t+3;issue('90 days to restructure','Reduce personal exposure below $10M or push assets above $10M.','bad')}
 if(S.t>=S.grace)S.over=true
}
function closeFirm(c,price=0){
 let owner=ct(c.parent)||S
 owner.cash+=price
 for(let ch of children(c)){ch.parent=c.parent;ch.share=ch.share*c.share/100}
 let deficit=Math.max(0,-book(c)),owed=Math.min(deficit,sum(c.debts,d=>d.guarantee?d.bal:0))
 if(owed>0)addDebt(S,'Called guarantee',owed,.125,72)
 S.cos=S.cos.filter(x=>x!==c);S.queue=S.queue.filter(q=>q.cid!=c.id)
 issue(c.name+' left the portfolio',`${exact(price)} returned to ${owner===S?'you':owner.name}. ${owed?exact(owed)+' in guarantees called.':''}`,'warn')
}
function lending(o){
 let self=o===S,a=self?assets():Math.max(0,book(o)),pay=self?Math.max(0,living()):Math.max(0,avgProfit(o))
 let limit=Math.max(0,floor(((self?12000:5000)+a*.75+pay*23)*clamp((S.credit-420)/330,.15,1.25)-debt(o)-(self?guarantees()*.5:0)-sum(o.debts,d=>Math.max(0,d.line-d.bal))))
 return {limit,apr:clamp(S.rate+(760-S.credit)*.00025+D()*.008+(self?.012:.022),.02,.21)}
}
function refreshRisk(o){
 for(let l of o.debts)if(l.line&&l.auto&&o.cash<0){let draw=Math.min(l.line-l.bal,-o.cash);o.cash+=draw;l.bal+=draw}
}
function serviceDebt(o){
 let interest=0,principal=0
 for(let l of o.debts){
 let i=l.bal*l.apr/12,p=l.line?0:Math.min(l.bal,Math.max(0,l.pay-i))
 if(l.line&&l.auto&&o.cash>0)p=Math.min(l.bal,Math.max(0,o.cash-i-(o===S?2500:o.floor)))
 l.bal-=p;interest+=i;principal+=p;o.cash-=i+p;if(!l.line)l.term--
 }
 o.debts=o.debts.filter(l=>l.line||l.bal>.01)
 refreshRisk(o)
 return {interest,principal}
}

function rivals(t){return S.rivals.slice(t.id*3,t.id*3+3).filter(r=>!r.sold)}
