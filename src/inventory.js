
const bins=s=>s.bins||{},used=s=>s.stock+sum(vals(bins(s)),r=>r.n),roomAt=s=>Math.max(0,s.limit-used(s)),parts=c=>[...new Set(c.products.flatMap(p=>keys(p.inputs)))]
function addToBin(s,key,n,price){
 if(n>roomAt(s)+.0001)throw Error('Not enough space here. Try another site.')
 if(!s.bins)s.bins={}
 let slot=s.bins[key]||(s.bins[key]={n:0,basis:0})
 slot.basis+=price*n;slot.n+=n
}
function takeFromBin(s,key,n){
 let slot=bins(s)[key]
 if(!slot?.n)return {qty:0,cost:0}
 let qty=Math.min(slot.n,n),cost=slot.basis*qty/slot.n
 slot.n-=qty;slot.basis-=cost
 if(slot.n<.000001)delete s.bins[key]
 return {qty,cost}
}
function reserveInputs(c,key,n){
 let qty=0,cost=0
 for(let s of c.sites){
 if(qty>=n)break
 let b=takeFromBin(s,key,n-qty);qty+=b.qty;cost+=b.cost
 }
 return {qty,cost}
}
function replenish(c,h){
 if(!c.buyOrder||S.opt.stock==2)return
 let {key,id,goal,threshold}=c.buyOrder,s=c.sites.find(x=>x.id==id)
 if(!s||!parts(c).includes(key)){c.buyOrder=null;return}
 let rate=spot(key)
 if(rate>materials[key]*threshold/100)return
 let n=Math.max(0,Math.min(roomAt(s),goal-(bins(s)[key]?.n||0),(c.cash-c.floor)/rate,c.ceiling/rate))
 if(n>=.01){addToBin(s,key,n,rate);h.inputs+=n*rate;h.replenished=n*rate}
}
function purchaseInputs(c,target){
 guard(c)
 if(!parts(c).length)throw Error('No purchased inputs in this product line.')
 function info(){
 let k=v('comp'),s=c.sites.find(x=>x.id==v('buildingId')),amount=+v('qty'),available=roomAt(s)
 $('buyQuote').innerHTML=stack(grid(metric('Spot price','$'+spot(k).toFixed(2)),metric('Available space',num(available))),hint('Current order • '+exact(amount*spot(k))+' · '+pct(spot(k)/materials[k])+' of base price'))
 }
 let o=c.buyOrder
 popup('Purchase inputs',stack(p('Held stock is used after internal supply and before spot purchases. On-demand sourcing still covers shortages.'),sel('comp','Component',parts(c).map(k=>[k,k]),o?.key,info),sel('buildingId','Store at',c.sites.map(s=>[s.id,s.kind+' · '+s.city+' #'+s.id]),target?.id||o?.id||c.sites[0].id,info),number('qty','Immediate order (units)',0,info),`<div id="buyQuote"></div>`,toggle('repeat','Maintain an input reserve',!!o,'One standing order per company. Uses surplus cash within your spending limit.'),grid(number('fillQty','Stock target (units)',o?.goal||50),number('below','Buy below (% of base)',o?.threshold||100))),primary('Confirm order',()=>{
 let s=c.sites.find(x=>x.id==v('buildingId')),key=v('comp'),n=N('qty'),goal=N('fillQty'),threshold=N('below',1,200),auto=check('repeat')
 if(n>roomAt(s))throw Error('Not enough available storage.')
 if(auto&&goal>s.limit)throw Error(`Target cannot exceed ${num(s.limit)} storage slots.`)
 if(n){charge(c,n*spot(key));addToBin(s,key,n,spot(key))}
 c.buyOrder=auto?{key,id:s.id,goal,threshold}:null;refresh('Inventory orders updated.')
 }));info()
}
function inputActions(c,s,k){
 guard(c)
 let slot=bins(s)[k]
 popup('Move '+k.toLowerCase(),stack(p(s.kind+' · '+s.city),number('nunits','Available stock · '+num(slot.n),slot.n),sel('destbin','Destination',[[0,'Outside sale · 90% spot'],...c.sites.filter(a=>a!=s).map(a=>[a.id,`${a.kind} · ${a.city} #${a.id} · ${num(roomAt(a))} open`])])),primary('Dispatch',()=>{
 let n=N('nunits',.000001,slot.n),d=c.sites.find(a=>a.id==v('destbin'))
 if(d){if(roomAt(d)<n)throw Error('Destination is full.');charge(c,n*spot(k)*.02);addToBin(d,k,n,slot.basis/slot.n)}
 let w=takeFromBin(s,k,n)
 if(!d){let sales=n*spot(k)*.9;c.cash+=sales-Math.max(0,sales-w.cost)*tax(c.k)}
 refresh('Stock moved.')
 }))
}
function materialsCard(c){
 let list=c.sites.flatMap(s=>entries(bins(s)).map(([k,z])=>[b(k),tiny('Move',()=>inputActions(c,s,k)),`${s.city} · ${s.kind} #${s.id} · ${num(z.n)} in stock · ${money(z.basis)} cost`]))
 if(!parts(c).length&&!list.length)return ''
 let order=c.buyOrder
 return card('Input reserves',stack(list.length?rows(list):p('Components are purchased as needed. Buy in advance to lock in current prices.'),order?hint(`Keep ${num(order.goal)} units of ${order.key} when the price is at most ${order.threshold}% of base.`,'blue'):'',sm('Inputs and output share storage space. Finished goods are tracked in standard units.')),tiny('Buy inputs',()=>purchaseInputs(c),'positive',!parts(c).length))
}

