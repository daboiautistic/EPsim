
const $=id=>document.getElementById(id),app=$('app'),dlg=$('dialog'),v=id=>$(id).value,N=(id,min=0,max=1e12)=>{let n=Number(v(id));if(v(id).trim()===''||!Number.isFinite(n)||n<min||n>max)throw Error(`Enter a number from ${min.toLocaleString()} to ${max.toLocaleString()}.`);return n},integer=(id,min=0,max=1e9)=>floor(N(id,min,max)),check=id=>$(id).checked,clean=(s,n=42)=>String(s??'').replace(/[<>&"'`\\]/g,'').trim().slice(0,n),nameOf=id=>{let s=clean(v(id));if(!s)throw Error('Give it a name first.');return s}
let handlers=[],noticeTimer,active=false,saveOk=true
function bind(f){return `invoke(${handlers.push(f)-1},event)`}
function invoke(i,e){try{let f=handlers[i];if(f){if(e.type=='click')sound();f(e)}}catch(err){notify(err.message,true);if(err.name!=='Error')console.error(err)}}
function notify(s,bad=false){clearTimeout(noticeTimer);$('toast')?.remove();let t=document.createElement('div');t.className='toast'+(bad?' bad':'');t.id='toast';t.role='status';t.textContent=s;(dlg.open?dlg:document.body).append(t);noticeTimer=setTimeout(()=>t.remove(),bad?5100:2800)}
const btn=(s,f,cls='',disabled=false,title='')=>`<button type="button" class="${cls}" onclick="${bind(f)}" ${disabled?'disabled':''} ${title?'aria-label="'+title+'" title="'+title+'"':''}>${s}</button>`,primary=(s,f,d=false)=>btn(s,f,'primary',d),icon=(k,f,label)=>btn(ic(k),f,'ghost icon',false,label),tiny=(s,f,cls='',d=false)=>btn(s,f,'small '+cls,d)
const label=(s,html)=>`<label>${s?`<span>${s}</span>`:''}${html}</label>`,inp=(id,s,value='',type='text',on=null,attr='')=>label(s,`<input autocomplete="off" id="${id}" type="${type}" value="${value}" ${type=='number'?'step="any"':'maxlength="42"'} ${on?'oninput="'+bind(on)+'"':''} ${attr}>`),number=(id,s,val=0,on,attr='')=>inp(id,s,val,'number',on,attr),options=(a,val)=>a.map((o,i)=>{let [k,s]=Array.isArray(o)?o:[i,o];return `<option value="${k}" ${String(k)==String(val)?'selected':''}>${s}</option>`}).join(''),sel=(id,s,a,val=0,on=null)=>label(s,`<select id="${id}" aria-label="${s||id}" ${on?'onchange="'+bind(()=>on(v(id)))+'"':''}>${options(a,val)}</select>`),toggle=(id,s,on,desc='',f=null)=>`<label class="switch"><div>${s}${desc?`<small>${desc}</small>`:''}</div><input type="checkbox" id="${id}" ${on?'checked':''} ${f?'onchange="'+bind(()=>f(check(id)))+'"':''}></label>`,segments=(a,x,fn)=>`<div class="seg">${a.map((s,i)=>btn(s,()=>fn(i),i==x?'active':'')).join('')}</div>`,tabs=(a,x,fn)=>`<div class="tabs">${a.map(s=>btn(s,()=>fn(s),s==x?'active':'')).join('')}</div>`
const group=(cls,...parts)=>`<div class="${cls}">${parts.join('')}</div>`,grid=(...a)=>group('grid',...a),two=(...a)=>group('two',...a),flex=(...a)=>group('flex',...a),stack=(...a)=>group('stack',...a),split=(...a)=>group('split',...a),actions=(...a)=>group('actions',...a),p=s=>`<p>${s}</p>`,sm=s=>`<small>${s}</small>`,b=s=>`<b>${s}</b>`,ink=(s,c='green')=>`<span class="${c}">${s}</span>`,good=n=>n<0?'bad':'green',amt=n=>ink(exact(n),good(n)),hint=(s,c='')=>group('hint '+c,s),badge=(s,c='green')=>`<span class="badge ${c}">${s}</span>`,mark=(s,c='green')=>`<span class="mark ${c}">${s}</span>`,line=(k,m='',s='')=>group('line split',`<div>${k}${s?sm(s):''}</div>`,m),rows=a=>`<div>${a.filter(Boolean).map(x=>line(...x)).join('')}</div>`,bar=(n,color='green')=>`<div class="bar ${color}"><i style="width:${clamp(n)}%"></i></div>`,metric=(key,val,desc='',cls='')=>group('metric',sm(key),b(ink(val,cls)),desc?p(desc):''),card=(title,html,control='',ico='')=>group('card',title?group('cardhead',`<h3>${ico?ic(ico,19):''}${title}</h3>`,control):'',html),tile=(...a)=>group('tile',...a),head=(s,desc='',button='')=>illustratedHead(s,desc,button),pageBtn=(k,title,desc,f,color='green')=>btn(`${mark(ic(k,20),color)}<div>${b(title)}${sm(desc)}</div>${ic('arrow',15)}`,f,'full pageBtn tile'),table=(h,a)=>group('scroll',`<table><thead><tr>${h.map(x=>`<th>${x}</th>`).join('')}</tr></thead><tbody>${a.map(row=>`<tr>${row.map(x=>`<td>${x}</td>`).join('')}</tr>`).join('')}</tbody></table>`),tag=(k,s)=>`<span class="tag">${ic(k,16)}${s}</span>`,brand=()=>group('brand',ic('logo',27),'Entrepreneur'+(!active?' Simulator':'')),kicker=s=>group('kicker',s)
function spark(values,color='var(--mint)',height=120){
 let arr=values.slice(-36),lo=Math.min(...arr),hi=Math.max(...arr),pad=hi==lo?1:(hi-lo)*.15
 let pts=arr.map((v,i)=>`${i*500/Math.max(1,arr.length-1)},${height*(1-(v-lo+pad)/(hi-lo+2*pad))}`)
 let id='g'+(spark.uid=(spark.uid||0)+1)
 return `<svg class="chart" viewBox="0 0 500 ${height}" preserveAspectRatio="none"><defs><linearGradient id="${id}" x2="0" y2="1"><stop stop-color="${color}" stop-opacity=".25"/><stop offset="100%" stop-color="${color}" stop-opacity="0"/></linearGradient></defs>${seq(5).map(i=>`<path d="M0 ${i*height/4}h500" stroke="#2b3949" stroke-dasharray="4 4"/>`).join('')}<path d="M0 ${height}L${pts.join(' ')}L${arr.length>1?500:0} ${height}Z" fill="url(#${id})"/><polyline points="${pts.join(' ')}" stroke="${color}" fill="none" stroke-width="2.6" vector-effect="non-scaling-stroke"/><circle cx="${arr.length>1?497:3}" cy="${pts.at(-1)?.split(',')[1]||60}" fill="${color}" r="3.5"/></svg>`
}
function cityFields(k,city,id='loc',f=null){
 return grid(sel(id,'Country',countries.map(k=>[k,country(k)]),k,x=>{$(id+'city').innerHTML=options(places[x].cities.map(s=>[s,s]),'');f?.()}),sel(id+'city','City / region',places[k].cities.map(s=>[s,s]),city,f))
}
function popup(title,body,foot='',wide=false){
 $('toast')?.remove()
 dlg.className=wide?'wide':''
 dlg.innerHTML=group('cap split',`<h2>${title}</h2>`,icon('x',shut,'Close'))+`<article>${body}${foot?group('foot',foot):''}</article>`
 if(!dlg.open)dlg.showModal();dlg.scrollTop=0
}
function shut(){dlg.close();dlg.innerHTML=''}
function confirmDo(title,txt,f,call='Confirm',danger=false){popup(title,p(txt),btn('Cancel',shut)+btn(call,f,danger?'negative':'primary'))}
function menu(){document.body.classList.toggle('open')}
const pages={home:['City map',mapMarkup],ledger:['Overview',dashboard],companies:['Companies',companiesPage],supply:['Supply chain',supplyPage],finance:['Banking',financePage],market:['Markets',marketPage],world:['World map',mapMarkup],policy:['Government',policyPage],work:['Work & study',workPage],life:['Personal life',lifePage],mail:['Inbox',mailPage],settings:['Settings',settingsPage],save:['Save & load',savePage],guide:['Handbook',guidePage]}
function go(k,id=0,tab='Overview'){screenID=k;cid=+id;sub=tab;render(true)}
function company(id,tab='Overview'){go('companies',id,tab)}
function refresh(message,top=false){render(top);if(message)notify(message)}
function render(top=false){
 stopMotion();shut();handlers=[];document.body.classList.remove('open')
 document.body.classList.toggle('still',!!mode()?.still)
 if(!active)return front?startTitle():setup()
 defaultRisk()
 assignBlocks(S)
 if(!ct(cid))cid=0
 if(S.over||S.dead){app.innerHTML=ending();skyline($('sky'));saveAuto();if(top)window.scrollTo(0,0);return}
 if(isMapPage()){
 app.innerHTML='<section class="mapScreen">'+mapMarkup()+'</section>'
 mountTown();saveAuto();return
 }
 const links=list=>list.map(k=>btn(ic(k)+pages[k][0]+(k=='mail'&&S.queue.length?badge(S.queue.length,'warn'):''),()=>go(k),'nav '+(screenID==k?'active':''))).join('')
 let side=`<aside>${btn(brand(),resumeMap,'ghost brandButton')}${links(['home','ledger','mail'])}${kicker('Business')}${links(['companies','supply','finance','market','world','policy'])}${kicker('Founder')}${links(['work','life'])}${kicker('Game')}${links(['settings','save','guide'])}${btn(ic('back')+' Title screen',titleHome,'nav navTitle')}${group('profile',btn(avatar(S,34)+`<div>${b(S.name)}${sm(`Age ${floor(S.age/12)} · ${workload()}h / wk`)}</div>`,()=>go('life'),'tile'))}</aside><div id="shade" onclick="${bind(menu)}"></div>`
 let toolbar=group('topbar',split(flex(btn(ic('menu'),menu,'icon mobile',false,'Menu'),btn(ic('home',20),resumeMap,'mobile icon mapBack',false,'City map'),`<div class="date">${b(month())}${sm(period()+' · '+difficulty[S.opt.level])}</div>`,`<div class="hide-sm">${badge(S.opt.sandbox?'Sandbox':saveOk&&S.opt.autosave?'Autosave on':'Manual save',saveOk?'blue':'warn')}</div>`),group('toolbar',`<div class="right hide-sm">${sm('Personal cash')}${b(ink(money(S.cash)))}</div>`,btn(ic('save'),()=>go('save'),'icon ghost hide-sm',false,'Save game'),sel('step','',[[1,'1 month'],[3,'Quarter'],[6,'6 months'],[12,'1 year']],S.opt.step,x=>{S.opt.step=+x;saveAuto()}),primary('Advance '+ic('next',16),nextTurn))))
 let alerts=(S.grace!==null?group('mb',hint(`Debt recovery • ${S.grace-S.t} months left. Bring exposure below $10M or assets above $10M.`,'bad')):'')+(S.prison?group('mb',hint(`Serving a sentence • ${S.prison} months left. Managers run operations.`,'warn')):'')+(!saveOk?group('mb',hint('Browser storage is unavailable or full. Export a backup in Save & load.','warn')):'')
 app.innerHTML=side+`<main>${toolbar}<div class="content">${alerts}${pages[screenID][1]()}</div></main>${miniDock()}`
 paintLandmark();skyline($('sky'));if(top)window.scrollTo(0,0)
 for(let x of document.querySelectorAll('.tabs .active'))x.parentElement.scrollLeft=Math.max(0,x.offsetLeft-x.parentElement.offsetLeft-45)
 saveAuto()
}
function nextTurn(){
 let n=+v('step');advance(n);render(true)
 if(!S.dead&&!S.over&&(S.opt.review||report.why))review()
}
function sign(c){
 popup('Registration complete',stack(`<div class="center"><div class="unveil"><canvas id="ribbon" width="470" height="400"></canvas><i></i></div><h2>${c.name}</h2>${p(`${type(c).name} · ${c.city}, ${country(c.k)}`)}</div>`,group('tile certificate',kicker('Certificate of formation'),'<strong>Filed</strong>',`<svg width="210" height="68" viewBox="0 0 210 68" class="signed"><path d="M8 46Q71 -11 42 14T21 54Q34 64 53 32T41 58L72 34Q66 60 78 42T87 47L117 19Q82 69 116 39T122 45Q124 54 153 31T162 43L196 33L26 62" stroke="#9dbfff" fill="none" stroke-width="2"/></svg>`,split(b(S.name),sm(month()))),hint(`Your ${officeLevel(c)[0].toLowerCase()} is ready. ${exact(c.cash)} remains in the company account.`,'green')),btn(ic('pin')+' View on map',()=>showPlot(c.sites[0]))+primary('Open company '+ic('next'),shut))
 paintLandmark($('ribbon'),c)
}

