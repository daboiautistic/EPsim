
let metroCache=null,motion=null
function stopMotion(){if(motion){motion();motion=null}}
function motionAllowed(){return !(active?S:F)?.opt.still&&!(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches)}
function layersFor(k,city,items,title,theme){
 let key=[city,k,theme,+title,items.filter(x=>x.index<plotList.length).map(x=>x.index+':'+x.s.id+':'+x.appearance+x.height)].join('|')
 if(metroCache?.key===key)return metroCache
 if(metroCache)for(let el of [metroCache.city,metroCache.water]){el.width=el.height=1}
 let res=window.innerWidth<740?1.04:1.28
 function make(){
 let el=document.createElement('canvas');el.width=cityWidth*res;el.height=cityHeight*res
 let g=el.getContext('2d');g.scale(res,res);g.translate(cityWidth/2,cityHeight/2);g.lineJoin='round'
 return {el,g}
 }
 let panel=make(),ocean=make(),syms=cityArt(panel.g,ocean.g,theme,k,city,items,title)
 metroCache={key,city:panel.el,water:ocean.el,syms}
 return metroCache
}
function motionArt(g,t,syms,theme,top,view){
 const {X,Y,K,w,h}=view
 const seen=([x,y],r=36)=>X+x*K>=-r&&Y+y*K>=-r&&X+x*K<=w+r&&Y+y*K<=h+r
 function oval(x,y,r,a,c){g.fillStyle=c;g.beginPath();g.ellipse(x,y,r,a,0,0,6.284);g.fill()}
 function stroke(a,b,c,width=1){g.beginPath();g.moveTo(...a);g.lineTo(...b);g.lineWidth=width;g.strokeStyle=c;g.stroke()}
 function flare(x,y,size,c){
 let l=g.createRadialGradient(x,y,0,x,y,size);l.addColorStop(0,c);l.addColorStop(1,c.slice(0,7)+'00');g.fillStyle=l;g.fillRect(x-size,y-size,size*2,size*2)
 }
 if(!top){
 // Slow ripple bands below the elevated railings.
 for(let i=0;i<240;i++){
 let q=(i*137.2%2500)-1250,p=421+i*117%182
 let a=!(i%2)?iso(p,q):iso(q,p);if(!seen(a))continue
 let y=a[1]+Math.sin(i+t*.9)*2,l=3+2*Math.sin(t*1.1+i)
 stroke([a[0]-l,y],[a[0]+l,y],'#92f2fd50',.9)
 }
 for(let i=0;i<8;i++){
 let v=(t*(i%2?9:14)+i*289+725)%2100-1050,u=i%2?430:562
 if(i%2)v=-v
 let [x,y]=i<4?iso(u,v):iso(v,u);if(!seen([x,y],84))continue
 if(syms.bridges.some(([l,b])=>b==(i>=4)&&Math.abs(v-l)<19))continue
 let dir=(i%2?-1:1),sgn=i<4?-1:1
 g.save();g.translate(x,y);g.rotate(Math.atan2(dir*isoY,dir*sgn))
 for(let a of [-1,1])for(let j=0;j<9;j++){let x=-7-j*4
 stroke([x,a*(5+j*1.3)],[x-3,a*(5.9+j*1.3)],'rgba(180,250,255,'+(.51-j*.05)+')',1.8)}
 oval(1,1,20,6,'#081b37');oval(0,0,18,5,'#d1e2e6');g.fillStyle=i%2?'#f98054':'#3c6694';g.fillRect(-13,-4,17,8)
 g.fillStyle='#5e809b';g.fillRect(5,-3,6,6);oval(14,0,1.5,1.5,'#ffdb95');g.restore()
 }
 for(let dir=0;dir<=1;dir++)for(let i=-11;i<9;i++){
 let lane=i*100+50
 if(i>=4&&i<=5)continue
 let through=syms.bridges.some(([v,b])=>v==lane&&dir==+b)
 for(let j=0;j<17;j++){
 let forward=j%2?1:-1
 let u=(t*(21+((i*3+dir+47)%5)*2)+j*143+i*71+2828)%2430-1215
 u*=forward
 if(!through&&u>341&&u<658)continue
 let v=lane+forward*4.6
 let p=(n,z=0)=>dir?iso(v,u+n*forward,z):iso(u+n*forward,v,z)
 let at=p(0);if(!seen(at,23))continue
 let color=['#91bdd6','#ff8452','#8d9eef','#e8e9ff','#f6cd7c','#54b1a2','#6476ae'][(i*13+j*3+dir*47+222)%7]
 let len=(j*7+i+10)%9==0?8.2:4.9
 g.lineCap='round'
 stroke(p(-len,-.2),p(len,-.2),'#121b32',5.5);stroke(p(-len,1.9),p(len,1.9),color,4.4)
 stroke(p(-len*.53,3),p(len*.65,3),'#354058',3.5)
 stroke(p(-len*.5,3.7),p(len*.18,3.7),color,3)
 let [x,y]=p(len+.3,1.9),[a,b]=p(-len-.15,1.9)
 if(theme!=1){flare(x,y,9,'#ffce77ab');flare(a,b,7,'#ff4d4186')}
 oval(x,y,1.4,1,'#fffad8');oval(a,b,1.45,1.06,'#ff5d45')
 }
 }
 return
 }
 if(syms.wheel&&seen(syms.wheel,100)){
 let [x,y]=syms.wheel;g.save();g.translate(x,y);g.scale(.83,1)
 const r=39,point=(a,b)=>[Math.cos(a)*b,Math.sin(a)*b]
 for(let i=0;i<18;i++){
 let a=t*.128+i*Math.PI/9,b=a+Math.PI/9,pt=point(a,r)
 stroke([0,0],pt,'#d2c6daca',1)
 stroke(point(a,r-4),point(b,r-4),'#ffc98b',1.3)
 stroke(pt,point(b,r),'#fc8d72',2.4)
 oval(...pt,3,3,i%2?'#fff7c6':'#89f6e5')
 }
 oval(0,0,5,5,'#ffd891');g.restore()
 }
 for(let [x,y] of syms.signals)if(seen([x,y])){
 let flash=Math.pow(Math.max(0,Math.sin(3*t+x)),5)
 if(flash>.03){flare(x,y,10*flash+3,'#ff634bbf');oval(x,y,1.9,1.9,'#ffae98')}
 }
 for(let [x,y] of syms.wind)if(seen([x,y],80))for(let l=0;l<6;l++){
 let a=((t*.24+l/6+x+4000)%1)
 oval(x+23*a*a+Math.sin(a*7+t)*a*3,y-45*a,2+a*10,2.2+a*7,`rgba(194,199,224,${.24*(1-a)})`)
 }
 for(let f=0;f<3;f++){
 let x=(t*18+f*686)%1800-900,y=-170-f*77+Math.sin(x*.01)*18
 if(!seen([x,y],100))continue
 for(let b=0;b<5;b++){
 let a=x-b*12,B=y+(b%2?1:-1)*b*5
 let d=3*Math.sin(t*4+b*21)
 stroke([a-4,B-d],[a,B],'#151c32cf',1.25);stroke([a,B],[a+4,B-d*.88],'#151c32cf',1.25)
 }
 }
}


function paintTown(stage,params){
 if(!stage?.getBoundingClientRect)return
 let {title=false,theme=0,k,city,items=[],view={},arrange}=params
 let art=layersFor(k,city,items,title,theme),g=stage.getContext('2d')
 let raf,dead=false,old=0,dirty=true,begin=performance.now(),running=motionAllowed(),t=0
 const resize=()=>{
 if(dead)return
 let r=stage.getBoundingClientRect(),w=r.width||window.innerWidth,h=r.height||window.innerHeight
 let ratio=Math.min(1.55,window.devicePixelRatio||1.27,Math.sqrt(3100000/(w*h)))
 stage.width=Math.round(w*ratio);stage.height=Math.round(h*ratio)
 let mobile=w<680&&h>w
 let base=title?(mobile?Math.max(w/690,h/1390):Math.max(w/1290,h/820)):Math.max(Math.min((w-30)/866,(h-148)/633,1.32),.58)
 let minScale=Math.max(w/(cityWidth-5),h/(cityHeight-5))
 let k0=Math.max(base,minScale)
 let x=(title?(mobile?.5:.67):.5)*w,y=(title?(mobile?.31:.537):.512)*h
 Object.assign(view,{w,h,x,y,base:k0,minScale,ratio})
 camera();draw(performance.now(),true)
 }
 function camera(){
 let {w,h,x,y,minScale,base}=view
 view.z=clamp(view.z||1,Math.max(.54,minScale/base),Math.max(2,2.4/base))
 let K=view.K=view.z*base
 let A=K*cityWidth/2-1,B=K*cityHeight/2-1
 view.X=clamp(x-(view.cx||0)*K,w-A,A);view.Y=clamp(y-(view.cy||0)*K,h-B,B)
 view.cx=(x-view.X)/K;view.cy=(y-view.Y)/K
 dirty=true;arrange?.(view)
 }
 function draw(time,force=false){
 if(dead)return
 if(!force&&!stage.isConnected){stop();return}
 if(!force)raf=requestAnimationFrame(tick)
 if(!force&&(!dirty&&(!running||time-old<38||document.hidden||dlg.open)))return
 dirty=false;old=time;t=running?time/1000:3
 const {ratio,w,h,K,X,Y}=view
 g.setTransform(ratio*K,0,0,ratio*K,X*ratio,Y*ratio)
 const render=el=>g.drawImage(el,-cityWidth/2,-cityHeight/2,cityWidth,cityHeight)
 render(art.water)
 motionArt(g,t,art.syms,theme,false,view)
 render(art.city)
 motionArt(g,t,art.syms,theme,true,view)
 g.setTransform(ratio,0,0,ratio,0,0)
 let L=g.createLinearGradient(0,0,0,h)
 if(theme==2){L.addColorStop(0,'#09143b9e');L.addColorStop(.42,'#0b0d2b36');L.addColorStop(1,'#01071b75')}
 else if(theme==1){L.addColorStop(0,'#fbe7ce91');L.addColorStop(.5,'#ffe8b62b');L.addColorStop(1,'#62dae512')}
 else {L.addColorStop(0,'#8c74ba83');L.addColorStop(.36,'#532c6f0c');L.addColorStop(.63,'#1b2e5c0e');L.addColorStop(1,'#06153c73')}
 g.fillStyle=L;g.fillRect(0,0,w,h)
 if(theme!=2){
 let q=g.createRadialGradient(.83*w,-.13*h,0,.83*w,-.13*h,h*.81)
 q.addColorStop(0,theme?'#fff3babe':'#ffc786e8');q.addColorStop(.38,theme?'#ffe6b444':'#ff896753');q.addColorStop(1,'#fb776000')
 g.fillStyle=q;g.fillRect(0,0,w,h)
 }
 }
 const tick=time=>draw(time)
 const stop=()=>{dead=true;cancelAnimationFrame(raf);window.removeEventListener('resize',resize);view.move=null}
 view.move=patch=>{Object.assign(view,patch);camera();if(!running)draw(performance.now(),true)}
 window.addEventListener('resize',resize);motion=stop
 resize();if(running)raf=requestAnimationFrame(tick)
}

