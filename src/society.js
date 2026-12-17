
const propertyTypes=[['Condo',160000,1100,215],['Sports car',69000,0,235],['Rental duplex',235000,2200,610],['Lake house',480000,3100,820],['City penthouse',1550000,8700,2300],['Superyacht',8600000,0,22900]]
function lifePage(){
 let meet=()=>{
 guard();if(S.age<216)throw Error('Available from age 18.')
 let name=person();confirmDo('Meet '+name+'?',`Start a household with ${name}. Living expenses rise by $190 a month when enabled.`,()=>{S.partner=name;refresh('You started a household.')},'Get married')
 }
 let adopt=()=>{
 guard();if(S.age<216||S.childNext>S.t)throw Error('Available from age 18, once per year.')
 popup('Grow your family',stack(inp('child','Name',person()),p('Adoption costs $2,500. A child adds $125 to monthly living costs.')),primary('Adopt',()=>{let name=nameOf('child');charge(S,2500);S.kids.push({name,age:0});S.childNext=S.t+12;refresh('Family updated.')}))
 }
 let gift=()=>popup('Charitable gift',stack(number('gift','Contribution ($)',1000),sm('Improve public reputation through local grants.')),primary('Donate',()=>{let n=N('gift',100);charge(S,n);S.rep=clamp(S.rep+Math.sqrt(n/1000));refresh('Gift recorded.')}))
 let shop=()=>popup('Personal purchases',rows(propertyTypes.map(([name,price,rent,upkeep],kind)=>[b(name),tiny(money(price),()=>{charge(S,price);S.estate.push({name,kind,value:price,rent,upkeep});refresh('Purchase completed.')},'positive'),`${money(rent)} rent · ${money(upkeep)} upkeep / mo`])))
 let prop=card('Personal assets',stack(rows(S.estate.map((a,i)=>[b(a.name),tiny('Sell '+money(a.value*.94),()=>confirmDo('Sell '+a.name+'?','Receive '+exact(a.value*.94)+' after fees.',()=>{S.cash+=a.value*.94;S.estate.splice(i,1);refresh('Asset sold.')},'Sell')),money(a.rent-a.upkeep)+' / month'])),btn('Buy property or vehicle',shop)))
 let family=S.opt.family?stack(rows([['Partner',S.partner||'Single'],...S.kids.map(k=>[k.name,'Age '+floor(k.age/12)])]),actions(!S.partner?btn('Meet someone',meet):'',btn('Adopt a child',adopt)),sm('At death, choose a partner or child to inherit the portfolio. A trust manages it until a young heir reaches 16.')):p('Relationships are off. Enable them in Settings.')
 let profile=card('Household',stack(flex(avatar(S,68),`<div>${b(S.name)}${sm(`${S.city}, ${country(S.home)}`)}${sm('Living expenses '+exact(expenses())+' / month')}</div>`),family))
 let legacy=card('Legacy',stack(p('Long weeks erode health. Sustainable hours restore it. A new generation retains financial accounts and businesses.'),btn('Make a charitable gift',gift),!S.opt.immortal&&S.opt.family?btn('Plan succession',()=>successors(true),'',!S.kids.length&&!S.partner):''))
 let milestonesCard=card('Milestones',actions(...milestones.map(([n])=>badge((S.ach.includes(n)?'✓ ':'')+n,S.ach.includes(n)?'green':'muted'))),badge(S.ach.length+' / '+milestones.length))
 return head('Personal life','Generation '+S.generation+' · '+origins[S.origin][0],btn('Edit profile',editProfile))+stack(group('four',metric('Age',floor(S.age/12),S.opt.immortal?'Immortal':S.opt.aging?'Years':'Aging paused'),metric('Health',round(S.health)+'%','',S.health<40?'bad':'green'),metric('Reputation',round(S.rep)+'/100'),metric('Skill level',S.skills)),two(stack(profile,legacy),stack(prop,milestonesCard)))
}
function editProfile(){
 popup('Edit profile',stack(inp('rename','Name',S.name),cityFields(S.home,S.city,'res'),sel('newhair','Hairstyle',['Side part','Curls','Long','Cropped','Shaved'],S.cut),sel('newoutfit','Outfit',['Teal','Blue','Violet','Orange','Slate'],S.shirt),toggle('newglasses','Glasses',S.glasses)),primary('Save profile',()=>{Object.assign(S,{name:nameOf('rename'),home:v('res'),city:v('rescity'),cut:+v('newhair'),shirt:+v('newoutfit'),glasses:check('newglasses')});market(S.home);refresh('Profile updated.')}))
}
function successors(retire){
 let a=[...S.kids,...S.partner?[{name:S.partner,age:Math.max(216,S.age-36)}]:[]]
 function take(k){confirmDo('Continue as '+k.name+'?','Your current founder leaves the game. The family’s portfolio stays in place.',()=>{
 S.name=k.name;S.age=Math.max(192,k.age);S.generation++;S.job=S.gig=S.exp=S.prison=0;S.partner='';S.kids=[];S.study=null;S.childNext=0;S.health=100;S.dead=false;S.skills=2;S.cut=floor(rnd()*5);S.shirt=floor(rnd()*5);issue('Succession',k.name+' takes over.','good');report=null;go('home')
 },'Continue')}
 popup(retire?'Pass on the business':'Select your heir',stack(p('The heir takes over all personal assets and obligations. Positions at your companies stay intact.'),...a.map(k=>pageBtn('life',k.name,k.age<192?'Trust to age 16':'Age '+floor(k.age/12),()=>take(k)))))
}
function ending(){
 let stats=stack(p(S.over?'Personal loans and guarantees remained at or above $10M with no more than $10M in assets.':'Your career spanned '+floor(S.t/12)+' years across '+S.generation+' generations.'),grid(metric('Final net worth',money(net())),metric('Companies',S.cos.length)),spark(S.history.map(h=>h.net)),actions(!S.over&&S.opt.family&&(S.partner||S.kids.length)?primary('Choose heir',()=>successors(false)):'',btn('New career',newGame),btn('Load game',saveModal),btn('Export',exportFile)))
 return group('welcome',group('top',brand()),stack(`<div class="hero"><canvas id="sky"></canvas><div class="kicker green">${month()}</div><h1>${S.over?'Bankruptcy':'A life in business'}</h1>${tag('life',S.name)}</div>`,card(S.over?(S.opt.recovery?'The recovery window closed':'Debt limit reached'):'Your founder died at age '+floor(S.age/12),stats)))
}


function guidePage(){
 const tips=[
 ['City and world maps','Drag to explore a city. Pinch, scroll or use + and − to zoom. Tap a landmark or a company marker to manage it. Tap another city block to open a business there. The eye button cycles through all markers, owned sites and a clear view. Visit World to compare costs or see trade routes. Cities are stylized districts. Market locations are approximate.'],

 ['First quarter','Choose Work & study for a paying job, or start with a service company. A part-time job and an owner shift can fit in one week. Bank financing covers larger launches. Personal living costs continue each month, so leave cash for them.'],
 ['Time and workload','Advance by month, quarter, half-year or year. Each month settles in sequence. Offers, cash problems and debt deadlines may pause a long turn. Jobs, shifts, study and oversight consume weekly hours. Up to 38 is sustainable. Over 48 reduces health and performance. The limit is 60.'],
 ['Testing a strategy','Use Strategy to compare prices without using a turn. Review the effect on demand and profit. Some inbox offers present a choice between two operating plans. Each runs for a fixed period. Compare results on the company overview or decline the offer at no cost.'],
 ['Where the money goes','Business cash stays in the company. Set dividends under Ownership or distribute cash from Banking. Last month’s figures are on Financials. Principal repayments affect cash differently than profit. Check the turn report for longer periods.'],
 ['Independent businesses','Start one firm of each business type. Buying another of the same type merges its sites. Start a subsidiary using the parent’s cash. Dividends go to the immediate parent. Company loans stay separate unless personally guaranteed.'],
 ['Building a supply chain','Try a lithium mine in DR Congo, a battery factory in China and electronics in the US. Default sourcing prioritizes group production. Use Operations to sell directly, route to other businesses or stockpile goods. Use Expansion to buy a plot, add facilities, service equipment or transfer warehouse stock.'],
 ['Production math','Product allocation points split capacity proportionally. Input costs depend on quality and size. Prices above perceived value shrink demand. Ingredients and component requirements use simulated equivalent units. Stockpiles pool product variants. Outside buyers take overflow at clearance prices.'],
 ['Hands-off operations','Open Companies and choose Bulk instructions to set pricing, dividends, growth and staffing across the group. A CEO removes oversight hours. Team controls spending limits and reserves. Strategy automates bids, research and warehouse construction. Change the operating defaults in Settings or adjust one business at a time.'],
 ['Deals and voting rights','Markets lists securities and companies. Public shares trade in lots of one out of 10,000. Negotiate minority stakes or buy the remaining shares. Raising equity gives outsiders a vote. After three monthly losses without majority control you may be replaced. Buy back a majority to return.'],
 ['Government','Explore World map for costs and taxes. Lobby for or against a policy before the next six-month vote. Elections occur every four years. Public bids use company output before retail and carry underdelivery penalties. Countries use invented economic parameters. All amounts are game dollars.'],
 ['Debt and bankruptcy','Uncovered personal bills create high-interest arrears and lower your credit. If exposure reaches $10M and assets are at most $10M, your career ends. Exposure includes personal debt and company loans you guaranteed. You can enable a three-month recovery window in Settings. Four straight months of negative cash close a company. Sandbox covers purchases, but operating losses still matter.'],
 ['Saves and privacy','The game runs locally. Autosave uses browser storage when available. Export JSON backups regularly, especially before moving the HTML file or clearing your browser. Load game accepts JSON and playable HTML snapshots. No account or network connection is required.']]
 return (active?head('Handbook','A field guide to your first company and beyond.'):'')+stack(...tips.map(([title,desc],i)=>tile(`<details ${i==0?'open':''}><summary>${title}</summary>${p(desc)}</details>`)))
}

