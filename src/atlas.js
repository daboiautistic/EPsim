
let atlas=null,heat=0
const layers=['Properties','Profit tax','Demand','Wages','Import duties']
function heatData(){
 let values=countries.map(z=>{let l=places[z],g=marketPreview(z);return [z,[0,tax(z),l.buy*l.scale*S.index,l.cost*g.wage,(l.tariff+g.tariff)/100][heat]]})
 let bands=values.map(a=>a[1]).sort((a,b)=>a-b),low=bands[5],high=bands.at(-5)
 let colors=['#486295','#538ec0','#51c4c9','#e6b364','#ff846c']
 let data=Object.fromEntries(values.map(([z,v])=>[z,{c:colors[round(4*clamp((v-low)/Math.max(.01,high-low),0,1))],v:pct(v)}]))
 return {data,colors,low,high}
}
function mapLens(){
 let {low,high,colors}=heatData()
 popup('Compare markets',stack(...layers.map((name,i)=>btn(name+(heat==i?'  ✓':''),()=>{heat=i;render()},i==heat?'positive full':'full')),sm('Colors run from low to high. Demand and wage levels are relative to a baseline of 100%. Country outlines and values in the game are approximate.')))
}
function routesNow(){
 let points={},paths=[],count=0
 const add=(k,howmany=1)=>points[k]=(points[k]||0)+howmany
 const connect=(k,to,label,mode)=>{
 if(!geo[k]||!geo[to]||k==to)return
 let existing=paths.find(x=>x.k==k&&x.to==to&&x.mode==mode)
 if(existing)existing.labels.push(label)
 else paths.push({k,to,mode,labels:[label]})
 }
 add(S.home,0)
 for(let c of S.cos){
 for(let s of [...c.sites,...c.land]){add(s.k);count++}
 for(let r of c.routes){let k=r.origin||c.sites.find(s=>s.city==r.from)?.k||c.k;add(r.k,0);connect(k,r.k,c.name+' · '+r.mode+' · '+r.from+' to '+r.city,'Freight')}
 for(let d of c.last?.sources||[])if(d.take>0&&d.source){
 let o=S.cos.find(o=>o.name==d.source)
 if(o)connect(o.k,c.k,d.key+' · '+o.name+' to '+c.name,'Supply')
 }
 if(places[c.dest]&&c.last?.unsold>0){add(c.dest,0);connect(c.k,c.dest,c.name+' · '+type(c).out,'Exports')}
 }
 return {points,paths,count}
}
function atlasDetails(){
 let {points,paths,count}=routesNow()
 popup('International network',stack(grid(metric('Sites & plots',num(count)),metric('Cross-border routes',paths.length)),...keys(points).map(z=>pageBtn('pin',country(z),points[z]+' properties'+(z==S.home?' · Home':''),()=>selectMarket(z,true))),
 kicker('Freight & sales'),paths.length?stack(...paths.map(d=>tile(split(b(country(d.k)+' → '+country(d.to)),badge(d.mode,d.mode=='Supply'?'green':d.mode=='Freight'?'blue':'warn')),...[...new Set(d.labels)].map(x=>p(x))))):p('Open a cross-border transport link or trade across markets. Routes show built links and last month’s internal supplies and exports.'),
 sm('Map data adapted from Natural Earth. Economic parameters are simulated.')),btn('Supply chain',()=>go('supply'))+primary('Back to map',shut))
}
function selectMarket(z,focus){
 selected=z;if(!atlas)atlas={}
 atlas.city=places[z].cities[0];atlas.key=z
 if(focus){atlas.cx=geo[z][1];atlas.cy=geo[z][2];atlas.z=Math.max(2,atlas.z||1)}
 render()
}
function globeView(){
 let k=selected||activeTown().k
 if(!atlas||atlas.key!==k)atlas={key:k,city:k==activeTown().k?activeTown().city:places[k].cities[0]}
 let {points,paths}=routesNow(),l=places[k],g=marketPreview(k),{data,colors,low,high}=heatData()
 let optionsCity=l.cities.map(c=>[c,c])
 let dest=()=>({k,city:v('atlasCity')||atlas.city})
 let widget=group('worldInfo',group('atlasTop',sel('wk','Country',countries.map(z=>[z,country(z)]),k,z=>selectMarket(z,true)),sel('atlasCity','City',optionsCity,atlas.city,z=>atlas.city=z)),
 group('regional',...[[pct(tax(k)),'Profit tax'],[pct(l.buy*l.scale*S.index),'Demand'],[pct((l.tariff+g.tariff)/100),'Duty'],[money(permit(k)),'Permit']].map(([v,s])=>group('regionalRate',sm(s),b(v)))),
 group('atlasActions',btn('Details',()=>locationInfo(dest())),btn('Start here',()=>catalog(k,dest().city),'positive'),primary('Visit city '+ic('next',15),()=>setTown(k,dest().city))))
 const art=entries(geo).map(([z,[d]])=>`<path d="${d}" ${heat&&data[z]?'style="fill:'+data[z].c+'"':''} data-region="${z}" class="countryShape ${k==z?'chosen':z in points?'present':places[z]?'':'mutedLand'}"><title>${places[z]?country(z)+(heat?' · '+data[z].v:''):''}</title></path>`).join('')
 let routes=paths.map(({k,to,mode},i)=>{
 let [,x,y]=geo[k],[,u,v]=geo[to],h=Math.max(40,Math.min(y,v)-Math.hypot(x-u,y-v)*.21)
 let d=`M${x} ${y}Q${(x+u)/2} ${h} ${u} ${v}`
 let c={Freight:'#7cbfff',Supply:'#5cf2ca',Exports:'#ffca78'}[mode]
 return `<path d="${d}" fill="none" vector-effect="non-scaling-stroke" stroke="${c}" stroke-width="1.9" stroke-dasharray="5 3" opacity=".95"/>`+(motionAllowed()&&i<48?`<circle r="8" fill="${c}"><animateMotion dur="${4+(i%5)}s" repeatCount="indefinite" path="${d}"/></circle>`:'')
 }).join('')
 let tags=[...new Set([k,...keys(points)])].map(z=>`<g data-region="${z}" class="countryDot" transform="translate(${geo[z][1]} ${geo[z][2]})"><circle fill="${z==k?'#78f8d5':'#9bc5ff'}" r="17" opacity=".27"/><circle r="6" stroke="white" stroke-width="1.6" fill="${z==k?'#34cca5':'#4688ef'}"/>${z==k?`<rect x="${-country(z).length*3.75-10}" y="-39" width="${country(z).length*7.5+20}" height="24" fill="#0a192e" rx="6"/><text font-size="12" font-weight="700" text-anchor="middle" y="-23" fill="#d4f8ff">${country(z)}</text>`:''}</g>`).join('')
 let surf=`<svg id="worldSurface" aria-label="World markets" viewBox="0 0 3600 1500" xmlns="http://www.w3.org/2000/svg"><g id="globe"><g>${art}</g><g pointer-events="none">${routes}</g>${tags}</g></svg>`
 let legend=group('lensBlock',btn(ic('expand',16)+' '+layers[heat]+ic('down',14),mapLens,'mapButton'),heat?group('legend',sm(pct(low)),...colors.map(c=>'<i style="background:'+c+'"></i>'),sm(pct(high))):'')
 let tools=group('globeTools glass',icon('plus',()=>atlas.scale?.(1.5),'Zoom in'),icon('minus',()=>atlas.scale?.(.667),'Zoom out'),icon('focus',()=>{atlas.cx=1800;atlas.cy=750;atlas.z=1;atlas.update?.()},'Fit to screen'))
 return '<div class="oceanGrid">'+surf+'</div>'+cityHUD(true)+widget+tools+legend+group('routeCount',btn(ic('supply',16)+' Network · '+paths.length,atlasDetails,'mapButton'),btn(ic('menu',19),deskMenu,'mapButton icon',false,'Menu'))
}
function mountGlobe(){
 let el=$('worldSurface')
 if(!el?.getBoundingClientRect)return
 let world=$('globe'),w,h,K,X,Y,base,bias,at=atlas
 let set=()=>{
 let box=el.getBoundingClientRect()
 w=box.width;h=box.height
 if(!w||!h)return
 bias=w<701?0:Math.min(375,w*.33)
 base=Math.min((w-bias)/3700,h/1650)
 if(!at.z){at.z=w<701?2.55:1;at.cx=w<701?geo[at.key][1]:1800;at.cy=w<701?geo[at.key][2]:750}
 at.z=clamp(at.z,1,23)
 K=base*at.z
 at.cx=clamp(at.cx,Math.min((w-bias)/2/K,1800),3600-Math.min((w-bias)/2/K,1800))
 at.cy=clamp(at.cy,Math.min(h/2/K,750),1500-Math.min(h/2/K,750))
 X=(w+bias)/2-at.cx*K;Y=h/2-at.cy*K
 el.setAttribute('viewBox',`0 0 ${w} ${h}`)
 world.setAttribute('transform',`translate(${X} ${Y}) scale(${K})`)
 for(let marker of el.querySelectorAll('.countryDot')){
 let [,x,y]=geo[marker.dataset.region]
 marker.setAttribute('transform',`translate(${x} ${y}) scale(${1/K})`)
 }
 }
 let scale=(f,x,y)=>{
 let r=el.getBoundingClientRect()
 let a=(x==null?0:x-r.left-(w+bias)/2)/K,b=(y==null?0:y-r.top-h/2)/K
 let old=at.z;at.z=clamp(old*f,1,23);at.cx+=a*(1-old/at.z);at.cy+=b*(1-old/at.z);set()
 }
 at.scale=scale;at.update=set;set()
 pointerMap(el,(x,y)=>{at.cx-=x/K;at.cy-=y/K;set()},scale,(x,y,node)=>{
 let target=node.closest?.('[data-region]')?.dataset.region
 if(places[target]&&at.key!=target)selectMarket(target,false);else if(places[target])locationInfo({k:target,city:atlas.city})
 })
 window.addEventListener('resize',set)
 motion=()=>{window.removeEventListener('resize',set);at.update=at.scale=null}
}

