// Minimal DOM and storage for game logic tests. No graphics or local files are required.
let dom={},storage={},errors=[],toasts=[]
const window={scrollTo(){}},localStorage={setItem(k,v){storage[k]=v},getItem:k=>storage[k]},fake=()=>{},mockgradient={addColorStop:fake}
class Widget{
 set value(s){this._v=String(s)} get value(){return this._v}
 constructor(id){this.id=id;this.value='';this.style={};this.classList={toggle:fake,remove:fake};dom[id]=this}
 append(x){if(x.id=='toast'){toasts.push(x.textContent);if(x.className.includes('bad'))errors.push(x.textContent)}}
 set innerHTML(s){this.html=s
 if(this.tag=='select')this.value=optionsExtract(s)
 for(let m of s.matchAll(/<(select|input|canvas|div)\b[^>]*?\bid="([^"]+)"[^>]*>/g)){
 let e=new Widget(m[2]);e.tag=m[1];e.raw=m[0];e.value=m[0].match(/value="([^"]*)"/)?.[1]||'';e.checked=m[0].includes(' checked')
 if(e.tag=='select')e.value=optionsExtract(s.slice(m.index).split('</select>')[0])
 }}
 get innerHTML(){return this.html||''}
 getContext(){return new Proxy({createLinearGradient:()=>mockgradient,createRadialGradient:()=>mockgradient},{get:(o,p)=>o[p]||fake})}
 showModal(){this.open=true} close(){this.open=false} remove(){delete dom[this.id]}
 dispatchEvent(e){let a=this.raw.match(/onchange="invoke\((\d+)/);if(a)handlers[+a[1]](e)}
}
function optionsExtract(s){let a=Array.from(s.matchAll(/<option value="([^"]*)"([^>]*)>/g));return (a.find(m=>m[2].includes('selected'))||a[0])?.[1]||''}
const document={body:new Widget('body'),createElement:id=>new Widget(id),querySelectorAll:()=>[],getElementById:id=>dom[id]}
new Widget('app');new Widget('dialog');new Widget('upload')
function press(txt,node=(dlg.open?dlg:app)){
 let a=Array.from(node.innerHTML.matchAll(/<button [^>]*?onclick="invoke\((\d+),event\)"([^>]*)>([\s\S]*?)<\/button>/g))
 let list=a.map(m=>m[3].replaceAll(/<[^>]+>/g,'').trim())
 let i=list.findIndex(x=>x==txt);if(i<0)i=list.findIndex(x=>x.startsWith(txt))
 if(i<0)throw Error(txt+' not available in '+list.slice(0,30))
 if(a[i][2].includes('disabled'))throw Error(txt+' disabled')
 handlers[+a[i][1]]({type:'click'})
}
function field(id,x){dom[id].value=String(x);dom[id].dispatchEvent({type:'change'})}
