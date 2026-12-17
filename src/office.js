
const offices=[
 ['On-site office',0,0,0],['Converted garage',1800,.025,.05],['Downtown suite',36000,.05,.11],['Corporate campus',1200000,.09,.19],['Skyline tower',24000000,.15,.28]]
const officeBudget=(k,city,i)=>round(offices[i][1]*localCost(k,city)*mult())
const officeLevel=c=>offices[c.hq||0]
function installHQ(c,i,cost){c.hq=i;c.hqSpent=(c.hqSpent||0)+cost;c.sites[0].book+=cost}
function officeDescription(i){let a=offices[i];return i?`Adds ${pct(a[2])} to demand and reduces management time by ${pct(a[3])}. Monthly office expenses are 0.3% of the investment, plus depreciation.`:'Run the company from your first location. You can move to a larger headquarters under Expansion.'}
function drawOffice(i){
 let pos=0
 function plate(x,y,w,h,f,delay=0){
 return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="1" fill="${f}" style="animation-delay:${delay}s"/>`
 }
 function block(x,w,h,columns,accent=false){
 let d=.11*pos++,y=124-h
 let lines=plate(x,y,w,h,accent?'#33566d':'#263c56',d)+plate(x+w*.74,y,w*.26,h,'#16273e',d)+plate(x,y,w,3,accent?'#58e2bf':'#6587b5',d+.1)
 for(let r=0;r<floor((h-12)/8);r++){
 for(let j=0;j<columns;j++)lines+=plate(x+4+j*(w-6)/columns,y+7+r*8,(w-7)/columns-2.2,4,(r*7+j*3)%4<1?'#ffd198':(j+r)%3?'#7398bd':'#3d6583',d+.36+r*.011)
 }
 return lines+plate(x+w*.35,114,Math.min(13,w*.27),10,'#70c4bd',d+.55)
 }
 let scene=plate(8,124,284,2,'#59758d')
 if(i==0)scene+=block(98,104,44,8,true)+plate(92,88,115,8,'#46b499',.45)+plate(114,98,72,21,'#0d1c31',.5)+plate(180,98,16,26,'#75afc8',.5)
 if(i==1)scene+=block(88,124,48,10,true)+plate(95,68,109,10,'#3b6376',.12)+plate(99,61,100,9,'#5f879e',.19)+plate(99,90,65,34,'#193143',.55)+seq(5).map(j=>plate(102,94+j*6,59,3,'#637d98',.6+j*.04)).join('')
 if(i==2)scene+=block(75,42,36,4)+block(181,48,59,4)+block(109,78,85,7,true)+plate(116,32,51,8,'#42717b',.45)
 if(i==3)scene+=block(39,74,52,7)+block(180,77,71,8)+block(78,68,90,7,true)+block(138,66,59,5,true)+plate(67,109,171,6,'#78ceb8',.52)
 if(i==4)scene+=block(62,36,43,3)+block(207,27,39,2)+block(91,50,76,4)+block(167,44,66,4)+block(149,40,99,4)+block(115,51,109,5,true)+plate(122,10,27,6,'#649bb3',.78)+plate(128,2,2,10,'#94a6bd',.84)
 for(let x of [28,56,241,266])scene+=plate(x,110,2,14,'#74919f',.6)+plate(x-4,102-(x%5),10,14,'#337970',.69)
 return `<svg class="built" width="270" height="121" style="max-width:100%" viewBox="0 0 300 134" aria-hidden="true">${scene}</svg>`
}
function officeModal(c){
 guard(c)
 let base=c.hq||0
 function change(){
 let i=+v('hqPlan'),diff=officeBudget(c.k,c.city,i)-officeBudget(c.k,c.city,base)
 $('officeQuote').innerHTML=stack(group('center',drawOffice(i)),p(officeDescription(i)),line('Additional investment',exact(diff)),line('Permit',exact(permit(c.k))))
 return {i,diff}
 }
 popup('Build headquarters',stack(p('The company keeps its original site. Previous headquarters count toward your new construction budget.'),sel('hqPlan','Headquarters in '+c.city,offices.map((a,i)=>[i,a[0]]).slice(base+1),base+1,change),'<div id="officeQuote"></div>'),primary('Build headquarters',()=>{
 let {i,diff}=change();charge(c,diff+permit(c.k));installHQ(c,i,diff)
 issue(c.name+' opened '+officeLevel(c)[0],c.city+' · '+money(diff)+' invested.','good',c.id);justBuilt=c.sites[0].id;refresh('Headquarters completed.')
 }));change()
}
function hqCard(c){
 return card('Headquarters',stack(group('center',drawOffice(c.hq||0)),split(b(officeLevel(c)[0]),badge(c.city,'blue')),sm(officeDescription(c.hq||0)),(c.hq||0)<4&&S.opt.expansion!=2?btn('Upgrade headquarters',()=>officeModal(c)):'' ))
}
function franchisePlan(c){
 guard(c)
 popup('Franchise instructions',stack(p('Once a quarter, your team screens applicants. Growth pauses if ratings are low or the additional workload would exceed 60 hours.'),toggle('autoFranchise','Sign new operators automatically',!!c.autoFranchise),grid(number('fq','Maximum per quarter',c.fq||2),number('fmax','Total operator limit',c.fmax||25)),grid(number('fmin','Minimum rating',c.fmin||4),number('fr','Royalty for the network (%)',c.royalty)),sm('Independent operators fund their locations. Each pays you '+money(type(c).cost*.085)+' up front. Higher royalties attract fewer applicants.')),primary('Set instructions',()=>{
 let patch={autoFranchise:check('autoFranchise'),fq:integer('fq',1,100),fmax:integer('fmax',1,100000),fmin:N('fmin',1,5),royalty:N('fr',2,15)}
 Object.assign(c,patch);refresh('Franchise instructions saved.')
 }))
}
const applicants=(c,rate)=>Math.max(0,floor((c.brand+c.rating*18-94-rate*2)/9))
function addFranchises(c,n,rate){
 c.franchises+=n;c.cash+=type(c).cost*.085*n;c.royalty=rate;c.fnext=S.t+3;c.rating=clamp(c.rating-.035*n,1,5)
}
function autoFranchise(c){
 if(!c.autoFranchise||c.license||!controlled(c)||S.t%3||c.fnext>S.t||S.opt.expansion==2||c.rating<c.fmin)return
 let n=Math.min(c.fq,c.fmax-c.franchises,applicants(c,c.royalty))
 while(n>0&&!room(c,{franchises:c.franchises+n}))n--
 if(n>0){addFranchises(c,n,c.royalty);issue('Franchise expansion',c.name+' signed '+n+' new operators, bringing the total to '+c.franchises+'.','good',c.id)}
}

