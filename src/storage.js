
let audioCtx,timer,chord=0,targetSlot=0
function tone(freq,time=.1,vol=.025){
 try{
 if(!audioCtx)audioCtx=new (window.AudioContext||window.webkitAudioContext)()
 let t=audioCtx.currentTime,osc=audioCtx.createOscillator(),g=audioCtx.createGain()
 osc.frequency.value=freq;g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(vol,t+time*.15);g.gain.exponentialRampToValueAtTime(.0001,t+time);osc.connect(g);g.connect(audioCtx.destination);osc.start();osc.stop(t+time)
 }catch{}
}
function sound(){if(active&&S.opt.sound)tone(570)}
function music(){
 clearInterval(timer)
 if(!active||!S.opt.music)return
 function play(){if(!active||!S.opt.music||document.hidden)return
 let root=[146.83,130.81,110,98][chord++%4];for(let x of [1,1.5,2,2.38])tone(root*x,4.3,.012)}
 play();timer=setInterval(play,3700)
}
const slotKey=n=>'entrepreneur.sim.1.slot.'+n,slots=[1,2,3,4,5]
function readSlot(n){try{return localStorage.getItem(slotKey(n))}catch{return null}}
function hasSlot(n){return !!readSlot(n)}
function freeSlot(){return targetSlot||slots.find(n=>!hasSlot(n))||1}
function latestSlot(){
 let rec
 for(let n of slots){let raw=readSlot(n);if(!raw)continue
 try{let data=validate(raw);if(!rec||(data.saved||0)>(rec.data.saved||0))rec={data,n}}catch{}}
 return rec
}
function writeSave(n=slot){
 if(!S||!active)return false
 try{S.saved=Date.now();localStorage.setItem(slotKey(n),JSON.stringify(S));saveOk=true;return true}catch{saveOk=false;return false}
}
function saveAuto(){if(active&&S.opt.autosave)writeSave()}
const programElement=document.currentScript
function portableGame(css,code,saved){
 let data=saved.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;')
 return '<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Entrepreneur Simulator</title><meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover"><meta name="theme-color" content="#0b1019"><style id="game-style">'+css+'</style></head><body><div id="app"></div><dialog id="dialog"></dialog><input hidden type=file id="upload" accept=".json,application/json,.html,text/html"><noscript>Enable JavaScript in a browser to play.</noscript><div hidden id="embedded">'+data+'</div>\n<scr'+'ipt>'+code+'<\u002f'+'script>\n</body></html>'
}
function fileCareer(){
 if(!$('embedded'))return ''
 let raw=$('embedded').textContent,data
 try{data=validate(raw)}catch{return hint('The embedded save is unreadable. You can still load a JSON backup.','warn')}
 return group('mt',pageBtn('folder','Resume bundled career',clean(data.name)+' · '+month(data.t)+' · '+data.cos.length+' companies',()=>importCareer(raw),'green'))
}
function importCareer(raw){
 if(/^\s*<!doctype html/i.test(raw)){
 let block=raw.split('<scr'+'ipt>')[0].match(/<div hidden id="embedded">([\s\S]*?)<\/div>/)
 if(!block)throw Error('This HTML file has no career saved inside. Choose a playable save or a JSON file.')
 raw=block[1].replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&amp;/g,'&')
 }
 let data=validate(raw),run=()=>{let n=freeSlot();loadCareer(data,n);writeSave(n)}
 if(hasSlot(freeSlot()))chooseSlot(run);else run()
}
function exportFile(html=false){
 let bundle=html===true
 let raw=JSON.stringify(S)
 let body=bundle?portableGame($('game-style').textContent,programElement.textContent,raw):raw
 let link=document.createElement('a'),url=URL.createObjectURL(new Blob([body],{type:bundle?'text/html;charset=utf-8':'application/json'}))
 link.href=url;link.download=(bundle?'Entrepreneur-':'Career-')+'Slot'+slot+'-'+S.t+(bundle?'.html':'.json');document.body.append(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(url),60000)
}
function validate(raw){
 let data=JSON.parse(raw,(k,x)=>{
 if(['__proto__','constructor','prototype'].includes(k)||/[<>"]/.test(k)||typeof x=='string'&&/[<>"]/.test(x)||typeof x=='number'&&!isFinite(x))throw Error('Unsupported save content.')
 return x})
 if(!data||data.v!==VERSION||!places[data.home]||!data.opt||!Array.isArray(data.cos)||!Array.isArray(data.history)||!Number.isInteger(data.t)||!Number.isFinite(data.cash)||data.rivals?.length!=db.length*3||!Array.isArray(data.logs)||typeof data.name!='string')throw Error('Incompatible save. Choose a career JSON or playable HTML save.')
 for(let c of data.cos){if(!db[c.type]||!c.sites?.length||!c.products?.length||!places[c.k])throw Error('Company data is damaged.')
 let x=c,chain=new Set()
 while(x.parent){if(chain.has(x))throw Error('Invalid ownership tree.');chain.add(x);x=data.cos.find(z=>z.id===x.parent);if(!x)throw Error('Missing parent.')}
 }
 data.opt={...defaults,...data.opt};return data
}
function loadCareer(data,n){
 let old=S,oldSlot=slot,was=active,oldScreen=screenID
 try{resetLocation();S=data;slot=n;active=true;selected='';report=null;zoom=1;go('home');music();notify('Loaded slot '+n)}
 catch(e){S=old;slot=oldSlot;active=was;go(oldScreen);throw Error('Could not read the career data.')}
}
function chooseSlot(run){
 popup('Select a slot to replace',stack(p('All five slots are occupied. Replacing a career removes its previous local save.'),...slots.map(n=>btn('Replace slot '+n,()=>confirmDo('Replace slot '+n+'?','The previous local save will be overwritten.',()=>{targetSlot=n;try{run()}finally{targetSlot=0}},'Replace',true)))))
}
function saveList(){
 return stack(...slots.map(n=>{
 let data,raw=readSlot(n)
 try{if(raw)data=validate(raw)}catch{}
 let here=active&&n==slot
 function write(){if(writeSave(n)){slot=n;render();notify('Saved to slot '+n)}else notify('Storage full or blocked. Export a JSON backup.',true)}
 return group('tile split',`<div>${b('Slot '+n)} ${here?badge('Current'):''}${sm(data?`${clean(data.name)} · ${month(data.t)} · ${data.cos.length} companies`:raw?'Unreadable save':'Empty')}</div>`,actions(active?tiny('Save',()=>raw&&!here?confirmDo('Replace slot '+n+'?','This will become the active career slot.',write,'Replace',true):write()):'',data?tiny('Load',()=>active?confirmDo('Load slot '+n+'?','Any unsaved changes will be lost.',()=>loadCareer(data,n),'Load'):loadCareer(data,n),'positive'):''))
 }),actions(active?primary('Export JSON',()=>exportFile()):'',active?btn('Save playable HTML',()=>exportFile(true)):'',btn('Import JSON or HTML',()=>$('upload').click())),sm('Slots are local to this browser and file location. Export JSON to update the game. A playable HTML copy includes this career. Open that copy and select Resume bundled career to restore the snapshot.'))
}
function saveModal(){popup('Load game',saveList())}
function savePage(){return head('Save & load','Career file format 1',btn('New career',()=>confirmDo('Start over?','Your saved slots are retained.',newGame)))+card('Local careers',saveList(),badge(S.opt.autosave&&saveOk?'Autosave on':'Manual backup','blue'))}
function boot(){
 $('upload').onchange=async e=>{
 let f=e.target.files[0];if(!f)return;e.target.value=''
 try{
 if(f.size>60000000)throw Error('Save file too large.')
 importCareer(await f.text())
 }catch(err){notify('Import failed. '+err.message,true)}
 }
 dlg.oncancel=()=>dlg.innerHTML=''
 resetFounder();render()
}

