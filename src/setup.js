
let F
function resetFounder(){F={name:'Alex',age:18,home:'US',city:'Duluth',skin:0,hair:0,shirt:0,cut:0,glasses:false,origin:1,cash:1000,loan:0,opt:{...defaults}}}
function newGame(toTitle=false){
 front=toTitle===true;resetLocation();active=false;selected='';zoom=1;music();resetFounder();shut();screenID='home';cid=0;sub='Overview';report=null;slot=freeSlot();render();window.scrollTo(0,0)
}
function setup(){
 if(!F)resetFounder()
 let o=F.opt,latest=latestSlot()
 app.innerHTML=group('welcome founderSheet',group('top',btn(ic('back')+' Title screen',titleHome,'ghost'),actions(btn(ic('folder',17)+' Load game',()=>saveModal(),'ghost'),icon('guide',()=>popup('How to play',guidePage(),' ',true),'Handbook'))),
 `<section class="hero large"><canvas id="sky"></canvas><div class="kicker green">New career</div><h1>Create your founder</h1><div class="actions" id="locale">${tag('pin',F.city+', '+country(F.home))}${tag('calendar','January 2026')}</div></section>`,
 fileCareer(),latest?group('mt',pageBtn('save','Continue as '+clean(latest.data.name),month(latest.data.t)+' · '+latest.data.cos.length+' companies · Slot '+latest.n,()=>loadCareer(latest.data,latest.n),'blue')):'',group('setup',card('Founder profile',group('form',
 flex(`<div id="portrait">${avatar(F,83)}</div>`,group('grow stack gap',inp('founder','Full name',F.name,'text',()=>F.name=clean(v('founder'))))),
 grid(number('age','Starting age',F.age,()=>F.age=+v('age'),'min="16" max="80"'),sel('cut','Hair style',['Side part','Curls','Long','Cropped','Shaved'],F.cut,x=>{F.cut=+x;portrait()})),
 cityFields(F.home,F.city,'loc',()=>{F.home=v('loc');F.city=v('loccity');$('locale').innerHTML=tag('pin',F.city+', '+country(F.home))+tag('calendar','January 2026')}),
 grid(swatches('skin','Skin tone',skins),swatches('hair','Hair color',hairColors)),grid(swatches('shirt','Outfit',shirts),group('sp',toggle('specs','Glasses',F.glasses,'',x=>{F.glasses=x;portrait()})))
 ),tiny(ic('dice',16)+' Randomize',()=>{let choose=n=>floor(Math.random()*n);Object.assign(F,{name:first[choose(first.length)]+' '+last[choose(last.length)],skin:choose(5),hair:choose(5),shirt:choose(5),cut:choose(5),glasses:!!choose(2)});render()} ,'ghost'),'life'),
 card('Starting conditions',group('form',sel('origin','Background',origins.map(x=>x[0]),F.origin,x=>{F.origin=+x;F.cash=origins[x][1];F.loan=origins[x][2];render()}),F.origin===8?grid(number('seedCash','Cash ($)',F.cash,()=>F.cash=+v('seedCash')),number('loan','Debt ($)',F.loan,()=>F.loan=+v('loan'))):grid(metric('Starting cash',exact(F.cash),'','green'),metric('Personal debt',exact(F.loan),'',F.loan?'warn':'')),
 group('stack gap',`<label>Difficulty</label>`,segments(difficulty,o.level,i=>{o.level=i;render()})),
 grid(toggle('sandbox','Sandbox',o.sandbox,'Unlimited funding',x=>o.sandbox=x),toggle('immortal','Immortal',o.immortal,'No natural death',x=>o.immortal=x)),btn(ic('settings')+' Game settings '+ic('arrow',15),()=>rulesModal(),'full'),btn('Start career '+ic('next'),launch,'primary big full')
 ),'','settings')))
 skyline($('sky'))
}
function portrait(){$('portrait').innerHTML=avatar(F,83)}
function swatches(k,s,a){return `<div><label>${s}</label><div class="swatches">${a.map((col,i)=>`<button class="swatch ${i==F[k]?'on':''}" style="background:${col}" type="button" aria-label="${s} ${i+1}" onclick="${bind(e=>{F[k]=i;for(let x of e.currentTarget.parentNode.children)x.classList.toggle('on',x===e.currentTarget);portrait()})}"></button>`).join('')}</div></div>`}
function launch(){
 F.name=nameOf('founder');F.age=integer('age',16,80)
 if(F.origin==8){F.cash=N('seedCash');F.loan=N('loan')}
 let run=()=>{slot=freeSlot();resetLocation();screenID='home';cid=0;sub='Overview';initialize(copy(F));active=true;defaultRisk();render(true);music()}
 if(hasSlot(freeSlot()))chooseSlot(run);else run()
}
const rules=[
 ['Time & succession',['aging','Aging','Advance age each month.'],['immortal','Immortal','Continue at any age, even in poor health.'],['family','Relationships & heirs','Meet a partner, raise children and name a successor.'],['personal','Living expenses','Housing and household spending.']],
 ['Markets',['innovation','Market innovation','New technology every two years, research and upgrades.'],['cycles','Economic cycles','Occasional mild expansions and recessions.'],['events','Opportunities','Private offers, supplier deals and operational surprises.'],['legal','Legal risk','Disputes, civil claims and compliance reviews.'],['politics','Political simulation','Lobbying, legislative votes and elections.'],['tax','Taxation','Automatic tax on positive income.'],['permits','Permits','Instant registration with filing fees.'],['shipping','Freight costs','Courier costs and damage risk.']],
 ['People & risk',['morale','Morale','Pay, training, overwork and industrial action.'],['fail','Personal bankruptcy','End your career at $10M or more in loans and guarantees with assets of $10M or less.'],['recovery','Recovery window','Allow three months to restructure before bankruptcy.'],['sandbox','Sandbox','Fund any purchase and suspend personal bankruptcy.']],
 ['Interface',['still','Reduce motion','Pause city traffic and turn off decorative transitions.'],['autosave','Autosave','Update the current slot after decisions.'],['offers','Pause before offers expire','Stop long turns a month early for pending decisions.'],['review','End-of-turn report','Show the financial recap after advancing.'],['sound','Interface sounds','Quiet chimes for selections.'],['music','Ambient music','Soft synthesized chords while the game is open.']]]
function rulesForm(o,draw){
 return stack(label('Difficulty',segments(difficulty,o.level,x=>{o.level=x;draw()})),p('Difficulty changes demand, customer expectations, permit fees, taxes, operating costs, borrowing rates and staff morale.'),sel('rivals','Competitor pressure',['Off','Normal','Aggressive'],o.rivals,x=>o.rivals=+x),
 ...rules.map(([groupName,...a])=>tile(kicker(groupName),group('mt',...a.filter(([k])=>!(k=='family'&&o.immortal&&!active)).map(([k,s,d])=>group('line',toggle('op'+k,s,o[k],d,y=>{o[k]=y;if(k=='immortal')draw()})))))),
 tile(group('form',kicker('Operating defaults'),p('Applying a new default sets it for every operating business. Change it per company in Team or Operations. Outsourcing keeps payroll costs.'),sel('techPolicy','Technology',['Manual upgrades','Automatic upgrades'],o.researchPolicy,x=>o.researchPolicy=+x),...['hr','maintenance','stock','expansion'].map((k,i)=>sel('op'+k,['Hiring & firing','Maintenance','Input purchasing','Location growth'][i],i==3?['Manual','Automatic','Freeze expansion']:['Manual','Automatic',['Outsource staffing','Disable wear','Simplify inputs'][i]],o[k],x=>o[k]=+x)))))
}
function rulesModal(temp=copy(F.opt)){function show(){let y=dlg.scrollTop;popup('Game settings',rulesForm(temp,show),primary('Apply settings',()=>{F.opt=temp;shut();render()}));dlg.scrollTop=y}show()}
function settingsPage(){
 let temp=copy(S.opt)
 function apply(){for(let [k,flag] of entries({hr:'autoHR',stock:'autoStock',expansion:'autoSites',researchPolicy:'researchAuto',maintenance:'autoCare'}))if(temp[k]!=S.opt[k])for(let c of S.cos)c[flag]=temp[k]==1
 S.opt=temp;defaultRisk();music();refresh('Settings saved.')}
 return head('Game settings','Change rules at any time.',primary('Apply changes',apply))+group('cols',card('Simulation',stack(rulesForm(temp,()=>{let y=window.scrollY;document.querySelectorAll('.seg button').forEach((b,i)=>b.classList.toggle('active',i==temp.level));if($('opfamily'))$('opfamily').closest('.line').hidden=temp.immortal}),primary('Apply changes',apply))),stack(card('Current career',stack(p(`${S.name} · Slot ${slot} · ${month()}`),btn('Save & load',()=>go('save')),btn('New career',()=>confirmDo('Leave this career?','Export a backup first if autosave is disabled.',newGame),'negative'))),S.opt.sandbox?card('Sandbox controls',stack(number('sbcash','Personal cash',S.cash),number('sbskill','Skills',S.skills),sel('sbc','Fund company',[[0,'None'],...S.cos.map(c=>[c.id,c.name])]),number('sbamount','Capital grant',1000000),btn('Update simulation',()=>{let x=N('sbcash'),y=integer('sbskill',0,100),a=N('sbamount');S.cash=x;S.skills=y;if(ct(v('sbc')))ct(v('sbc')).cash+=a;refresh('Sandbox updated.')}))):''))
}

