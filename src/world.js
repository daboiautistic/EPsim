
let selected='',zoom=1
function policyPage(){
 let k=selected||S.home,g=market(k),bill=legislation[g.bill],chance=ballot(g)
 let policy=stack(grid(metric('Approval odds',chance.toFixed(0)+'%','Next vote '+month(S.t+6-S.t%6),'blue'),metric('Relationships',round(g.favor)+'/100','Local influence')),p(bill[1]),bar(chance),sm(`Expected yes votes ${round(votePreview(g))} · ${g.position?g.position==1?'Supporting':'Opposing':'No position'} · ${round(g.lobby)} lobbying points`),actions(btn('Support',()=>lobby(1),'positive'),btn('Oppose',()=>lobby(-1)),btn('Meet officials',()=>{
 guard();if(g.meet>S.t)throw Error('Another meeting is available in '+month(g.meet)+'.')
 charge(S,450);g.meet=S.t+6;g.favor=clamp(g.favor+7+S.skills*.25);refresh('Officials heard your concerns. Influence improved.')
 })),sm('Official meeting • $450 every six months.'))
 function lobby(dir){
 guard()
 popup(dir>0?'Support the bill':'Oppose the bill',stack(b(bill[0]),sel('lobbyPlan','Approach',['Industry association · $1,500','Public campaign · $6,000','Government affairs firm · $22,000']),p('Your expenditure shifts passage odds. Changing sides forfeits previous lobbying points. Each new bill resets the position.')),primary('Commit funds',()=>{
 let i=+v('lobbyPlan');charge(S,[1500,6000,22000][i]);g.lobby=clamp((dir==g.position?g.lobby:0)+[5,12,23][i],0,39);g.position=dir;g.favor=clamp(g.favor+i+1);if(i==1)S.rep=clamp(S.rep+(dir==(g.bill==1?1:-1)?2:-2));refresh('Campaign funded.')
 }))
 }
 return head('Government','Political influence, legislation and procurement.')+stack(sel('pk','Jurisdiction',countries.map(z=>[z,country(z)]),k,z=>{selected=z;render()}),S.opt.politics?two(stack(card(bill[0],policy,badge('Legislature','blue')),votePanel(k,g)),stack(card('Government',rows([['Coalition',parties[g.party]],['Leader',g.leader],['Election',month(S.t+48-S.t%48)],['Public reputation',round(S.rep)+'/100'],['Tax on profits',pct(tax(k))],['Economic influence',pct(power())]])),card('Ethics & risk',stack(p('An intermediary offers improper influence. A scandal could trigger fines, a lost reputation and a prison term.'),btn('Consider illicit offer',()=>scandal(k),'negative',!!S.prison||g.illicit>S.t))))):hint('Politics is switched off. Procurement is still available.'),card('Public contracts',S.cos.length?rows(S.cos.map(c=>[b(c.name),tiny('View tender',()=>procure(c),'positive'),type(c).group+' · '+c.contracts.length+' active'])):pageBtn('work','Open a business','Public agencies request bids from operating companies.',()=>catalog())))
}
function scandal(k){
 guard()
 confirmDo('Risk an investigation?','Pay $8,000 for 25 influence points. There is a 40% chance of losing $40,000 and 25 reputation points, with possible incarceration.',()=>{
 let g=market(k);charge(S,8000);g.illicit=S.t+12
 let caught=rnd()<.4
 if(caught){S.rep=clamp(S.rep-25);g.favor=0;let fine=40000;if(S.cash<fine){addDebt(S,'Court judgment',fine-S.cash,.13,24);S.cash=0}else S.cash-=fine
 if(rnd()<.55){S.prison=6;S.job=S.gig=0;for(let c of S.cos)if(!ceo(c))delegate(c)}
 issue('Influence scandal','A court imposed a fine.'+(S.prison?' Managers take over during your sentence.':''),'bad')
 }else{g.favor=clamp(g.favor+25);issue('Intermediary delivered','Relations improved in '+country(k)+'.','warn')}
 refresh(caught?'Investigated and fined.':'Influence increased.')
 },'Take the risk',true)
}

function tender(c){
 let t=type(c),mil=t.group=='Defense & aerospace',ind=floor(S.t/3)%4
 let agency=(mil?['Defense logistics office','Fleet support command','National procurement office','Field services agency']:['Transit authority','School procurement office','Municipal purchasing office','Public works agency'])[ind]
 let qty=Math.max(1,round(t.cap*units(c)*(mil?.35:.2)))
 let guide=round(t.price*(mil?1.3:1.09)*100)/100,duration=mil?12:6
 return {agency,qty,guide,duration,mil}
}
function bidChance(c,offer,price){
 return clamp(55+(c.rating-3.8)*18+market(c.k).favor*.31+S.rep*.13+(1-price/offer.guide)*155-D()*7+(offer.mil&&c.focus==2?12:0),3,98)
}
function placeBid(c,offer,price,auto=false){
 let ok=rnd()*100<bidChance(c,offer,price)
 c.bidNext=S.t+3
 if(ok)c.contracts.push({name:offer.agency,qty:offer.qty,months:offer.duration,price})
 if(ok||!auto)issue(ok?'Bid won':'Bid lost',`${offer.agency} · ${c.name} · ${money(price*offer.qty*offer.duration)}`,ok?'good':'warn',c.id)
 return ok
}
function procure(c){
 guard(c)
 let offer=tender(c),{agency,qty,guide,duration,mil}=offer
 function update(){$('odds').innerHTML=hint(round(bidChance(c,offer,+v('bid')))+'% estimated chance · '+money(+v('bid')*qty*duration)+' potential revenue')}
 popup('Request for bids',stack(b(agency+' · '+country(c.k)),p(c.name+' • '+c.products[0].name),rows([['Monthly volume',num(qty)],['Duration',duration+' months'],['Reference price','$'+guide],['Missed delivery fee','15% of missed value']]),number('bid','Price per unit ($)',guide,update),`<div id="odds"></div>`,sm('Government orders draw from output left after internal transfers, ahead of retail. One bid per quarter.'),mil?hint('Certified supply adds 12 points to defense bid odds. See Strategy.','blue'):'',c.bidNext>S.t?hint('Next tender '+month(c.bidNext),'warn'):''),primary('Submit bid',()=>{
 let price=N('bid',.1,guide*1.5),ok=placeBid(c,offer,price)
 refresh(ok?'Contract secured.':'Awarded to a competitor.')
 },c.bidNext>S.t));update()
}


function caucuses(g){
 let ruling=47+floor(g.bloc/12),minor=27+floor((g.rep-50)*.13)
 let counts=parties.map((_,i)=>i==g.party?ruling:i==(g.party+1)%3?minor:100-ruling-minor)
 let preferences=[[.81,.27,.56],[.23,.89,.48],[.78,.64,.39],[.51,.3,.86],[.33,.79,.46]][g.bill]
 let publicPressure=(g.rep-50)/350,otherSide=(g.counter||0)/100,ourPressure=g.position*clamp(g.lobby+g.favor*.18+power()*12,0,39)/100
 return counts.map((count,i)=>({name:parties[i],count,yes:clamp(preferences[i]+(g.bloc-50)*.009+publicPressure+otherSide+ourPressure,.03,.97)}))
}
function votePreview(g){return sum(caucuses(g),x=>x.count*x.yes)}
function votePanel(k,g){
 let lanes=caucuses(g)
 let co=['Industry council','Workers’ alliance','Small business league','Export coalition','Public services union'][g.bill]
 function join(){
 guard();let price=2000
 confirmDo('Back a public hearing?',`Spend ${money(price)} personally to raise local support and your standing with the legislature. One hearing per bill.`,()=>{
 charge(S,price);g.hearing=true;g.rep=clamp(g.rep+7);g.favor=clamp(g.favor+4);refresh('Hearing completed.')},'Host hearing')
 }
 return card('Assembly forecast',stack(table(['Party','Seats','Likely yes'],lanes.map(x=>[x.name,x.count,round(x.count*x.yes)])),split(b('Projected support'),badge(round(votePreview(g))+' of 100','blue')),bar(votePreview(g),'blue'),p('51 seats pass a bill. The vote can shift when legislators break ranks.'),rows([['Local approval',round(g.rep)+'%'],[co,(g.counter>0?'+':'')+(g.counter||0)+' points','Outside campaign pressure'],g.lastVote&&['Last ballot',g.lastVote]]),btn('Host hearing · $2k',join,'',!!g.hearing)))
}

