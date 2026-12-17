
Object.assign(icons,{
 city:'M2 21h20M4 21V9h5m0 12V3l8-2v20m0-13h4v13M12 6h1m-1 4h1m-1 4h1m-1 4h1M6 12v1m0 3v1',
 ledger:icons.home,home:'M2 6l6-3 8 3 6-3v15l-6 3-8-3-6 3zM8 3v15m8-12v15',back:'M20 12H4m7-7-7 7 7 7',
 forward:'M4 5l7 7-7 7m9-14 7 7-7 7',moon:'M20.7 14.2A9 9 0 0 1 9.8 3.3a9 9 0 1 0 10.9 10.9Z',
 sun:'M16 12a4 4 0 1 1-8 0 4 4 0 1 1 8 0M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M19 5l-1.5 1.5m-11 11L5 19',
 dusk:'M2 17h20m-16 4h12M5 14a7 7 0 0 1 14 0M12 2v2m-10 1 2 2m18-2-2 2',minus:'M5 12h14',focus:'M20 12a8 8 0 1 1-16 0 8 8 0 1 1 16 0 M12 2v5m0 10v5M2 12h5m10 0h5M12 12h.01',
 eye:'M2 12Q12-3 22 12 12 27 2 12ZM15 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0',hide:'M3 3l18 18M5 9l-3 3q7 9 14 6m4-3 2-3Q17 4 9 6',
 down:'M6 9l6 6 6-6',sound:'M3 9h4l5-5v16l-5-5H3ZM16 8q4 4 0 8m3-11q6 7 0 14',mute:'M3 9h4l5-5v16l-5-5H3Zm13 0 6 6m0-6-6 6',
 full:'M3 9V3h6M15 3h6v6M3 15v6h6m6 0h6v-6',expand:'M3 7l9-5 9 5-9 5ZM3 12l9 5 9-5M3 17l9 5 9-5',play:'M7 4l12 8-12 8Z',bell:'M5 16v-6a7 7 0 1 1 14 0v6l2 2H3ZM10 21h4',search:'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0M15 15l6 6',
 build:'M3 21h18M6 21V3h4v18M2 8h20L10 3H6ZM18 8v6h3v4h-6v-4h3M6 9l4 4-4 4 4 4',map:icons.world,flag:'M5 22V4c5-5 9 4 15 0v10c-6 4-10-5-15 0'
})
let front=true,lens=0,place=null,cam={},pinMode=0,mapMemo=null,justBuilt=0,tagScene=0
const mode=()=>active?S.opt:F.opt
const emblems=['dusk','sun','moon'],ambience=['Sunset','Daylight','Night']
function sceneTone(){return mode().lighting??0}
function brightness(){mode().lighting=(sceneTone()+1)%3;render();if(active)notify(ambience[sceneTone()])}
function fullscreen(){
 if(document.fullscreenElement)document.exitFullscreen?.()
 else document.documentElement.requestFullscreen?.().catch(()=>notify('Fullscreen is unavailable in this window.'))
}
function startTitle(){
 let latest=latestSlot(),carry=fileCareer(),main=latest&&!latest.data.over&&(!latest.data.dead||latest.data.kids?.length||latest.data.partner)
 let brandWord=`<h1 class="wordmark"><span>Entrepreneur</span><em>Simulator</em></h1>`
 let cta=(icon,name,fn,lead=false,caption='')=>btn(ic(icon,22)+`<span>${name}${caption?sm(caption):''}</span>`+ic('next',19),fn,'mainPlay '+(lead?'lead':''))
 let actionList=group('startList',carry,main?cta('play','Continue',()=>loadCareer(latest.data,latest.n),true,clean(latest.data.name)+' · '+month(latest.data.t)):'',cta(main?'plus':'play','New career',()=>{front=false;render(true)},!main),cta('folder','Load game',saveModal),group('menuOptions',btn(ic('settings')+' Settings',()=>rulesModal(),'ghost'),btn(ic('guide')+' Handbook',()=>popup('How to play',guidePage(),' ',true),'ghost')))
 app.innerHTML=`<div class="cover"><canvas id="vista" aria-hidden="true"></canvas><div class="film"></div>${group('skySwitch',icon(emblems[sceneTone()],brightness,'Change lighting'),document.documentElement?.requestFullscreen?icon('full',fullscreen,'Toggle fullscreen'):'')}${group('startOverlay',brandWord,actionList)}${group('locationLine',ic('pin',15),F.city+'  ·  '+country(F.home))}</div>`
 paintTown($('vista'),{title:true,k:F.home,city:F.city,theme:sceneTone()})
}
function resetLocation(){heat=0;atlas=null;place=null;cam={};pinMode=0;mapMemo=null;justBuilt=0}
function returnToTitle(){newGame(true)}
function titleHome(){if(active)confirmDo('Return to title?','You can continue from your latest save. Export a backup first if browser storage is unavailable.',returnToTitle,'Return');else{front=true;render(true)}}


const isMapPage=()=>screenID=='home'||screenID=='world'
const activeTown=()=>place||{k:S.home,city:S.city}
const townName=o=>o.city+', '+country(o.k)
function setTown(k,city,site=0){
 place={k,city};selected=k;pinMode=0;cam={};mapMemo=null
 if(site){let plot=cityObjects(k,city,S).find(x=>x.s.id==site)
 if(plot){
 let [cx,cy]=iso(plot.i*100,plot.j*100,plot.height*.52)
 cam={cx,cy,z:1.27,key:site}
 }}
 go('home')
}
function showPlot(s,built=false){
 assignBlocks(S)
 if(built)justBuilt=s.id
 setTown(s.k,s.city,s.id)
}
function mapCompany(c,s){
 let onLand=!s.kind
 let t=type(c)
 popup(c.name,stack(split(b(s.city+' · '+country(s.k)),badge((s.kind||'Undeveloped lot')+' · Block '+(s.block+1),'blue')),group('grid',metric('Company cash',money(c.cash)),metric('Profit / mo',money(c.last?.profit||0),'Company total',good(c.last?.profit||0))),
 onLand?stack(line('Land value',money(s.value)),primary('Build facility',()=>develop(c,s.id),S.opt.expansion==2)):stack(
 rows([['Site capacity',num(s.cap*t.cap)+' units'],['Storage',num(used(s))+' / '+num(s.limit)],['Condition',pct(s.condition/100)],['Director',c.team.CEO?.name||S.name]]),
 grid(btn(ic('settings')+' Manage site',()=>manageSite(c,s)),btn(ic('supply')+' Operations',()=>company(c.id,'Operations')),btn(ic('life')+' Team',()=>company(c.id,'Team')),btn(ic('chart')+' Financials',()=>company(c.id,'Financials')))),
 c.ousted?hint('The board controls operations. You can buy back shares in Ownership.','warn'):''),
 btn('Expansion',()=>company(c.id,'Expansion'))+primary('Open company '+ic('next',15),()=>company(c.id)))
}
function mapExpansion(o,route=false,block){
 if(S.opt.expansion===2)throw Error('Location growth is frozen in Settings.')
 let list=S.cos.filter(controlled)
 let pick=c=>route?openRoute(c,o.k,o.city):landPurchase(c,o.k,o.city,block)
 if(list.length==1)return pick(list[0])
 popup(route?'New route':'Acquire land',stack(p(townName(o)+' · Select a company to fund this project.'),...list.map(c=>pageBtn(route?'supply':'build',c.name,money(c.cash)+' available',()=>pick(c)))))
}
function locationInfo(o){
 let {k,city}=o,g=marketPreview(k),l=places[k],items=cityObjects(k,city,S)
 let a=S.cos.filter(controlled).length
 popup(townName(o),stack(group('three',metric('Profit tax',pct(tax(k))),metric('Local costs',pct(localCost(k,city))),metric('Permit',money(permit(k)))),
 rows([['Demand',pct(l.buy*l.scale*S.index)],['Import duty',pct((l.tariff+g.tariff)/100)],['Local positions',num(items.length)]]),
 primary(ic('plus')+' Start a company',()=>catalog(k,city)),a&&S.opt.expansion!=2?grid(btn(ic('build')+' Buy land',()=>mapExpansion(o)),btn(ic('supply')+' New route',()=>mapExpansion(o,true))):'',
 items.length?stack(kicker('Properties'),...items.map(r=>pageBtn('companies',r.c.name,r.kind+' · #'+r.s.id,()=>mapCompany(r.c,r.s)))):''),btn('Government',()=>{selected=k;go('policy')})+btn('Change city',cityPicker))
}
function cityPicker(){
 let k=activeTown().k,ownedCities=[{k:S.home,city:S.city},...S.cos.flatMap(c=>[...c.sites,...c.land])]
 let stops=[...new Map(ownedCities.map(s=>[districtKey(s.k,s.city),s])).values()]
 function search(){
 let a=v('findCity').toLowerCase().trim()
 let matched=countries.flatMap(k=>places[k].cities.filter(city=>(city+' '+country(k)+' '+k).toLowerCase().includes(a)).map(city=>({k,city})))
 $('matches').innerHTML=a?stack(kicker(matched.length+' locations'),...matched.slice(0,48).map(r=>pageBtn('pin',townName(r),pct(tax(r.k))+' tax · '+pct(localCost(r.k,r.city))+' local costs',()=>setTown(r.k,r.city)))):''
 }
 popup('Change city',stack(inp('findCity','City or country','','search',search,'placeholder="Find a location…"'),`<div id="matches"></div>`,kicker('Your locations'),
 ...stops.map(o=>pageBtn('pin',townName(o),`${cityObjects(o.k,o.city,S).length} properties`+(o.city==S.city&&o.k==S.home?' · Home':''),()=>setTown(o.k,o.city),'green')),
 cityFields(k,activeTown().city,'jump'),grid(btn('Market details',()=>locationInfo({k:v('jump'),city:v('jumpcity')})),primary('Visit city',()=>setTown(v('jump'),v('jumpcity')))),sm('Visiting a city is free. Use Personal life to move your home.')))
}
function resumeMap(){go('home')}
function deskMenu(){
 const links=a=>grid(...a.map(k=>btn(ic(k,19)+pages[k][0],()=>go(k),'menuLink')))
 popup('Game menu',stack(flex(avatar(S,42),`<div>${b(S.name)}${sm('Age '+floor(S.age/12)+' · '+workload()+'h / week · '+difficulty[S.opt.level])}</div>`),
 links(['home','ledger','companies','finance','work','market','world','supply','policy','life','mail','guide']),
 group('line',sm(saveOk?(S.opt.autosave?'Autosave on':'Manual saves')+' · Slot '+slot:'Browser storage unavailable. Make a backup in Save & load.')),
 links(['save','settings'])),btn('Title screen',titleHome,'ghost')+primary('Resume',shut))
}
function firstMove(o){
 let {k,city}=o
 if(!S.cos.length)return catalog(k,city)
 let a=S.cos.filter(controlled)
 popup('Build in '+city,stack(pageBtn('plus','Start a company',country(k)+' · '+money(S.cash)+' in personal funds',()=>catalog(k,city)),
 a.length&&S.opt.expansion!==2?stack(pageBtn('build','Buy land','Add a plot for a new facility',()=>mapExpansion(o),'blue'),pageBtn('supply','Build a route','Connect your sites to '+city,()=>mapExpansion(o,true),'blue'),
 ...a.flatMap(c=>c.land.filter(s=>s.k==k&&s.city==city).map(s=>pageBtn('companies',c.name,'Build on parcel #'+s.id,()=>develop(c,s.id),'warn')))):p('Select an industry to launch a new business.'),
 pageBtn('market','Acquire a business','Negotiate ownership or merge with a rival',()=>go('market',0,'Companies'),'violet')))
}
function pinInfo(kind,o){
 const k=o.k
 if(kind=='bank')return go('finance')
 if(kind=='hall'){selected=k;go('policy');return}
 if(kind=='house')return go('life')
 if(kind=='jobs')return go('work')
 if(kind=='exchange')return go('market')
 if(kind=='dock')return go('supply')
 if(kind=='lot')return firstMove(o)
 if(kind=='spire')return go('ledger')
 locationInfo(o)
}
function cityHUD(world=false){
 let o=activeTown(),val=net(),h=workload(),q=S.queue.length,hue=h>48?'bad':h>38?'warn':'green'
 let city=btn(ic('pin',18)+`<b>${o.city}</b>`+ic('down',15),cityPicker,'cityTag')
 let tabs=group('mapTabs',btn(ic('city',17)+' City',resumeMap,world?'':'lit'),btn(ic('world',17)+' World',()=>go('world'),world?'lit':''))
 let founder=btn(avatar(S,43)+`<span class="profileText"><b>${S.name}</b>${sm('Age '+floor(S.age/12)+' · '+h+'h / week')}${bar(h*100/60,hue)}</span>`,()=>go('life'),'player','' ,'Personal life')
 let cash=btn(ic('money',20)+`<span>${sm('Cash')}<b id="wallet">${money(S.cash)}</b></span>`,()=>go('finance'),'cashStat',false,'Banking')
 let worth=btn(ic('chart',20)+`<span>${sm('Net worth')}<b>${money(val)}</b></span>`,()=>go('ledger'),'cashStat worth',false,'Overview')
 let left=group('glass statBar',founder,cash,worth)
 let step=sel('step','',[[1,'1 month'],[3,'Quarter'],[6,'6 months'],[12,'1 year']],S.opt.step,x=>{S.opt.step=+x;saveAuto()})
 let time=group('glass timePod',`<div class="timeRead"><b>${month()}</b>${step}</div>`,primary('Advance '+ic('forward',16),nextTurn))
 let iconButton=(k,fn,name,cls='')=>btn(ic(k,20),fn,'icon mapButton '+cls,false,name)
 let tools=group('mapTools',iconButton('plus',()=>zoomTown(1.32),'Zoom in'),iconButton('minus',()=>zoomTown(1/1.32),'Zoom out'),iconButton('focus',()=>{cam.move?.({z:1,cx:0,cy:0,key:null})},'Reset view'),iconButton(pinMode==2?'hide':'eye',()=>{pinMode=(pinMode+1)%3;render();notify(['All markers','My properties','Scenic view'][pinMode])},'Switch markers'),iconButton(emblems[sceneTone()],brightness,'Change lighting'))
 let link=(k,label,fn,extra='',tail='')=>btn(`${ic(k,23)}<span>${label}</span>${tail}`,fn||(()=>go(k)),'tool '+extra,false,label)
 let more=link('menu','Menu',deskMenu)
 let dock=group('glass dock',link('companies','Companies'),link('finance','Banking'),link('market','Markets',null,'wideTools'),link('plus','Build',()=>firstMove(o),'goldTool'),link('work','Work'),link('mail','Inbox',null,'',q?`<i>${q}</i>`:''),more)
 let warning=S.grace!==null?btn('Debt deadline · '+(S.grace-S.t)+' mo',()=>go('finance'),'negative'):S.prison?btn('Sentence · '+S.prison+' mo',()=>go('life'),'negative'):!saveOk?btn(ic('save',15)+' Back up',()=>go('save'),'saveWarn'):null
 return group('gameTop',left,time)+group('mapBar',world?'':city,tabs,warning||'')+
 (world?'':tools+group('mapMisc',iconButton('save',()=>go('save'),'Save & load'),iconButton('settings',()=>go('settings'),'Settings'))+dock+
 `<div class="mapHint">${btn(ic('expand',17)+' '+(S.opt.sandbox?'Sandbox':'Overview'),()=>go('ledger'),'mapButton')}</div>`)
}
function mapMarkup(){
 let o=activeTown()
 if(screenID=='world')return globeView()
 let items=cityObjects(o.k,o.city,S)
 let pins=[]
 function pin(i,j,z,icn,name,style,fn,id,rank=0){
 let [x,y]=iso(i*100,j*100,z)
 pins.push({x,y,icn,name,style,fn,id,rank})
 }
 for(let p of items.filter(x=>x.index<plotList.length)){
 pin(p.i,p.j,p.height,p.kind=='Lot'?'build':'companies',p.kind=='Lot'?'Develop lot':p.c.name,p.kind=='Lot'?'site vacant':p.c.cash<0?'site distress':'site',()=>mapCompany(p.c,p.s),p.s.id,p.s.id==cam.key?10:5)
 }
 if(!items.some(p=>p.index===0))pin(1,1,5,'plus',S.cos.length?'Build here':'Start a company','firstLot',()=>firstMove(o),'lot',8)
 const names={bank:['finance','Bank','amber'],exchange:['market','Markets','lilac'],jobs:['work','Find work','sky'],hall:['policy','City hall','clay'],dock:['supply','Port','sky'],house:['life','Personal life','rose'],spire:['chart','Overview','mint']}
 for(let [i,j,t,h] of landMarks)if(names[t]){
 let [icn,label,style]=names[t];pin(i,j,h+1,icn,label,style,()=>pinInfo(t,o),t, t=='jobs'||t=='bank'?3:1)
 }
 let shapes=pins.sort((a,b)=>b.rank-a.rank).map((p,i)=>`<div class="mapPin ${p.style} ${p.id===justBuilt?'newSite':''} ${p.id===cam.key?'focusPin':''}" id="pin${i}">${btn(ic(p.icn,18)+`<span>${p.name}</span>`,p.fn,'bubble',false,p.name)}<i></i></div>`).join('')
 mapMemo={o,pins,items}
 return `<canvas id="town" role="img" aria-label="${o.city} business district"></canvas><div class="shadeMap"></div><div class="mapLayer" id="pins">${shapes}</div>`+cityHUD()
}


function zoomTown(f,mx=cam.w/2,my=cam.h/2){
 if(!cam.move)return
 let z=clamp(cam.z*f,Math.max(.54,cam.minScale/cam.base),Math.max(2,2.4/cam.base))
 let dx=(mx-cam.x)/cam.K,dy=(my-cam.y)/cam.K
 cam.move({z,cx:cam.cx+dx*(1-cam.z/z),cy:cam.cy+dy*(1-cam.z/z)})
}
function pointerMap(el,drag,scale,tap){
 let pts=new Map(),distance=()=>{let [a,b]=[...pts.values()];return a&&b?Math.hypot(a.x-b.x,a.y-b.y):0}
 function center(){let [a,b]=[...pts.values()];return b?[(a.x+b.x)/2,(a.y+b.y)/2]:[a.x,a.y]}
 let start,moved=false
 el.addEventListener('pointerdown',e=>{
 if(e.button>0)return
 if(!pts.size){moved=false;start=[e.clientX,e.clientY,e.target]}
 else moved=true
 pts.set(e.pointerId,{x:e.clientX,y:e.clientY});el.setPointerCapture?.(e.pointerId);el.classList.add('moving')
 })
 el.addEventListener('pointermove',e=>{
 if(!pts.has(e.pointerId))return
 let d=distance(),[x,y]=center()
 pts.set(e.pointerId,{x:e.clientX,y:e.clientY})
 let [u,v]=center()
 if(Math.hypot(u-start[0],v-start[1])>4)moved=true
 if(!moved)return
 if(pts.size==2&&d>6)scale(distance()/d,u,v)
 drag(u-x,v-y)
 })
 function end(e){
 if(!pts.has(e.pointerId))return
 pts.delete(e.pointerId)
 if(!pts.size){el.classList.remove('moving');if(e.type=='pointerup'&&!moved)tap(...start)}
 }
 for(let t of ['pointerup','pointercancel','lostpointercapture'])el.addEventListener(t,end)
 el.addEventListener('wheel',e=>{e.preventDefault();scale(Math.exp(-clamp(e.deltaY,-120,120)*.0022),e.clientX,e.clientY)},{passive:false})
 el.addEventListener('dblclick',e=>scale(1.35,e.clientX,e.clientY))
}
function placePins({X,Y,w,h,K}){
 let {pins}=mapMemo,covered=[],mobile=w<700,margin=mobile?8:18
 let lower=h-(mobile?87:116),top=mobile?121:114
 for(let [i,p] of pins.entries()){
 let x=X+p.x*K,y=Y+p.y*K
 let el=$('pin'+i)
 if(!el)continue
 let focus=p.id===cam.key
 el.classList.toggle('focusPin',focus)
 let hide=pinMode==2||pinMode==1&&p.rank<5||x<margin+10||x>w-margin-10||y<top+7||y>lower+27
 let small=(w<700||K<.74)&&p.rank<3
 let fullWidth=Math.min(175,Math.max(80,p.name.length*7.7+54))
 function layout(){
 let wid=small?38:fullWidth
 let left=clamp(x,margin+wid/2,w-margin-wid/2),up=clamp(y-41,top+12,lower)
 if(left+wid/2>w-(mobile?54:76)&&up>h*.31-60&&up<h*.65+36)left=w-wid/2-(mobile?55:80)
 return {left,up,wid}
 }
 let a=layout()
 function overlap(){return covered.some(q=>Math.abs(q.left-a.left)<(q.wid+a.wid)/2+6&&Math.abs(q.up-a.up)<46)}
 if(overlap()&&!hide&&p.rank>=3&&!small){a.up=p.id=='jobs'?a.up-48:a.up+47}
 if(overlap()&&!hide){small=true;a=layout();if(overlap())hide=true}
 el.hidden=hide
 if(hide)continue
 covered.push(a)
 el.classList.toggle('shortPin',small)
 el.style.left=Math.round(a.left)+'px';el.style.top=Math.round(a.up)+'px'
 let da=clamp(x-a.left,-46,46),db=clamp(y-a.up-16,4,58)
 let stem=el.children[1]
 stem.style.height=Math.max(5,Math.hypot(da,db))+'px';stem.style.transform='rotate('+(-Math.atan2(da,db))+'rad)'
 }
}
function mountTown(){
 if(screenID=='world')return mountGlobe()
 let el=$('town');if(!el?.getBoundingClientRect)return
 let {items,o}=mapMemo
 paintTown(el,{theme:sceneTone(),view:cam,k:o.k,city:o.city,items,arrange:placePins})
 pointerMap(el,(dx,dy)=>cam.move?.({cx:cam.cx-dx/cam.K,cy:cam.cy-dy/cam.K}),zoomTown,(mx,my)=>{
 let x=(mx-cam.X)/cam.K,y=(my-cam.Y)/cam.K
 if(pinMode==2)return
 let u=round((x+y/isoY)/200),v=round((y/isoY-x)/200)
 let candidates=items.filter(r=>r.index<plotList.length&&Math.abs((r.i-r.j)*100-x)<59&&y<iso(r.i*100,r.j*100)[1]+29&&y>iso(r.i*100,r.j*100)[1]-r.height)
 if(candidates.length){let r=candidates.sort((a,b)=>b.i+b.j-a.i-a.j)[0];mapCompany(r.c,r.s);return}
 let r=items.find(p=>p.index<plotList.length&&p.i==u&&p.j==v)
 if(r)return mapCompany(r.c,r.s)
 let m=landMarks.find(p=>p[0]==u&&p[1]==v)
 if(m)return pinInfo(m[2],o)
 if(!items.length&&u==1&&v==1)return firstMove(o)
 let block=plotList.findIndex(p=>p[0]==u&&p[1]==v)
 if(block>=0)vacancy(o,block)
 else if(u<=3&&v<=3)locationInfo(o)
 })
 if(items.some(p=>p.s.id==justBuilt)){
 justBuilt=0
 if(motionAllowed()){
 let el=app.querySelector('.newSite')
 if(el)celebrate(el)
 }}
}
function celebrate(el){
 for(let i=0;i<22;i++){
 let a=document.createElement('i'),f=i*2.4,d=36+(i*17)%63
 a.className='confetti';a.style.cssText=`--dx:${Math.cos(f)*d}px;--dy:${Math.sin(f)*d-55}px;background:${['#ffbd68','#64f2ca','#fff6da','#c290ff'][i%4]};animation-delay:${(i%7)*.055}s`
 el.append(a);setTimeout(()=>a.remove(),2100)
 }
}


function illustratedHead(name,desc,button){
 let c=screenID=='companies'?ct(cid):null
 let tint=({companies:'#4cefc1',finance:'#ffcd88',market:'#be9bff',supply:'#71d3ff',policy:'#ff9675',work:'#ffe084',life:'#ffa8b4'})[screenID]||'#8dbbff'
 let label=c?(type(c).group+' · '+(c.public?'Listed':forms[c.form])):({companies:'Portfolio',finance:'Treasury',market:'Exchange',supply:'Logistics',policy:country(selected||S.home),work:'Career',life:S.city,settings:'Game rules',mail:month(),save:S.name,guide:'Field notes'})[screenID]
 return `<div class="heading sceneHead" style="--tint:${tint}"><div class="heroDetails">${group('eyeText',ic(screenID,15),label||'Entrepreneur')}<h1>${name}</h1>${desc?p(desc):''}</div>${button?group('headActions',button):''}<canvas id="headArt" width="470" height="400" aria-hidden="true"></canvas></div>`
}
function miniDock(){
 let a=['home','companies','ledger','mail','menu']
 return group('miniDock',...a.map(k=>btn(ic(k,19)+`<span>${({home:'City',companies:'Companies',ledger:'Overview',mail:'Inbox',menu:'Menu'})[k]}</span>`,()=>k=='menu'?deskMenu():go(k),screenID==k?'mini on':'mini')))
}
function paintLandmark(el=$('headArt'),target){
 if(!el?.getBoundingClientRect)return
 let c=target||(screenID=='companies'?ct(cid):null)
 let kind=({companies:'terraces',finance:'bank',market:'exchange',policy:'hall',life:'house',work:'shops',supply:'dock',save:'shed',settings:'works',guide:'stadium',mail:'jobs'})[screenID]||'arc',height=85
 if(c){
 let p=cityObjects(c.k,c.city,{cos:[c]})[0]
 if(p){kind=p.appearance;height=p.height}
 }
 let y=kind=='office'?height*.88+73:kind=='exchange'?136:kind=='bank'?99:Math.max(60,height)
 let g=el.getContext('2d'),r=Math.min(2.38,357/(y+67))
 g.translate(235,380-52*r);g.scale(r,r)
 cityArt(g,null,0,S.home,S.city,[],false,{kind,height})
}


function vacancy(o,block){
 let {k,city}=o,cos=S.cos.filter(controlled)
 let base=cos.length?Math.min(...cos.map(c=>round(Math.max(1100,type(c).cost*.17)*localCost(k,city)*mult()))):0
 popup('Block '+(block+1)+' · '+city,stack(grid(metric('Permit fee',exact(permit(k))),metric('Profit tax',pct(tax(k)))),
 p('This block is available for development. Register here or buy a plot for an existing business.'),
 pageBtn('plus','Start a company',money(S.cash)+' available',()=>catalog(k,city,0,block)),cos.length&&S.opt.expansion!=2?pageBtn('build','Buy land','From '+money(base)+' per plot',()=>mapExpansion(o,false,block),'blue'):'',
 btn('Market details',()=>locationInfo(o))))
}

