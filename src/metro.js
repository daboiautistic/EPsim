
// Separate random stream so moving the camera cannot change a simulation outcome.
const cityWidth=2260,cityHeight=1500,isoY=.485
const landMarks=[
 [-1,1,'bank',76],[1,-1,'exchange',111],[0,3,'hall',63],[3,0,'jobs',46],[3,3,'dock',42],[-3,0,'house',40],[0,0,'spire',245],
 [3,2,'wheel',92],[3,-3,'containers',55],[-1,-2,'needle',202],[0,-3,'arc',168],[2,-2,'park',24],[-2,0,'terraces',134],
 [-3,3,'stadium',51],[-2,2,'park',24],[1,3,'shops',27],[2,2,'square',13],[-5,-1,'works',71],[-2,-3,'park',29],
 [2,3,'marina',23],[3,-1,'square',29],[-5,2,'arc',147],[1,-4,'works',52],[3,-6,'works',55],[-4,1,'shops',28]]
const plotList=[[1,1],[2,1],[1,2],[2,0],[0,2],[1,0],[0,1],[2,-1],[-1,2],[-1,0],[0,-1],[1,-2],[3,1],[-1,3],[2,-3],[-1,-1],[3,-2],[-2,1]]
for(let a=-6;a<=3;a++)for(let b=-6;b<=3;b++)if(![...landMarks,...plotList].some(x=>a==x[0]&&b==x[1]))plotList.push([a,b])
const iso=(u,v,z=0)=>[u-v,(u+v)*isoY-z]
const districtKey=(k,city)=>k+'|'+city
function assignBlocks(model){
 let used=new Map(),waiting=[]
 for(let c of model.cos)for(let s of [...c.sites,...c.land]){
 let key=districtKey(s.k,s.city)
 if(!used.has(key))used.set(key,{ids:new Set(),first:0})
 let map=used.get(key)
 if(Number.isInteger(s.block)&&s.block>=0&&s.block<plotList.length&&!map.ids.has(s.block))map.ids.add(s.block)
 else waiting.push([map,s])
 }
 for(let [map,s] of waiting){
 while(map.ids.has(map.first))map.first++
 s.block=map.first++
 }
}
function cityObjects(k,city,model){
 let out=[],index=0
 if(!model)return out
 for(let c of model.cos){
 for(let s of [...c.sites,...c.land]){
 if(s.k!=k||s.city!=city)continue
 let pos=s.block??index++,slot=plotList[pos%plotList.length],t=type(c),primary=s==c.sites[0],kind=s.kind||'Lot'
 let appearance=kind=='Lot'?'lot':kind=='Warehouse'?'shed':primary&&c.hq>=2?'office':kind=='Factory'||t.model=='raw'||t.model=='factory'?'works':t.model=='food'||t.model=='store'?'shops':t.model=='freight'?'containers':t.model=='venue'?'arc':kind=='Office'||t.model=='digital'||scale(t)>70000?'office':'house'
 let height=appearance=='office'?(primary?[68,75,96,142,206][c.hq||0]:74):({shed:29,works:47,lot:6,shops:32,house:37,arc:63,containers:32})[appearance]
 out.push({i:slot[0],j:slot[1],c,s,kind,appearance,height,primary,index:pos})
 }}
 return out.sort((a,b)=>a.index-b.index)
}
function cityArt(blocks,lights,theme,k,city,objects,title,solo=null){
 let w=cityWidth,h=cityHeight,m=w/2,n=h/2,R=0
 const rand=()=>((R=Math.imul(R,1664525)+1013904223>>>0)/4294967296),choose=a=>a[floor(rand()*a.length)]
 let g=blocks,uid=hash(k+city)%2e6,signals=[],wind=[],water=[]
 function path(points,fill,edge,thick=1,closed=true){
 g.beginPath()
 for(let i=0;i<points.length;i++){let p=points[i];if(!i)g.moveTo(...p);else g.lineTo(...p)}
 if(closed)g.closePath()
 if(fill){g.fillStyle=fill;g.fill()}
 if(edge){g.strokeStyle=edge;g.lineWidth=thick;g.stroke()}
 }
 function line(p,col,width=1){path(p,null,col,width,false)}
 function dot([x,y],rx,col,ry=rx){g.beginPath();g.ellipse(x,y,rx,ry,0,0,Math.PI*2);g.fillStyle=col;g.fill()}
 function glow(p,r,col,alpha=.3){
 let [x,y]=p,l=g.createRadialGradient(x,y,0,x,y,r);l.addColorStop(0,col);l.addColorStop(.38,col+'75');l.addColorStop(1,col+'00')
 g.globalAlpha=alpha;g.fillStyle=l;g.fillRect(x-r,y-r,r*2,r*2);g.globalAlpha=1
 }
 function gradient(y1,y2,cols){let l=g.createLinearGradient(0,y1,0,y2);cols.forEach((c,i)=>l.addColorStop(i/(cols.length-1),c));return l}
 const sun=theme==1,dark=theme==2
 const color=(d,a,b)=>sun?a:dark?b:d
 const waterCol=color(['#514371','#315786','#105977','#0c466b','#102349'],['#6996b1','#56bed0','#2599bc','#176ca0'],['#14224c','#153854','#0a4051','#102440','#071534'])
 const land=color('#2a3151','#505475','#1c2642'),border=color('#827494','#ae9f9c','#30516e'),pave=color('#57597a','#9f9691','#334263'),trees=sun?['#287555','#41875b','#7fa553','#8bb44c','#abb840']:dark?['#0d3a41','#135252','#1d6960','#0b414c']:['#176364','#19736b','#338373','#439578','#71a55e']
 let U=0,V=0,bridge
 const pt=(x,y,z=0)=>iso(x+U,y+V,z)
 const seg=(a,b,c,d,e,f,col,width)=>line([pt(a,b,c),pt(d,e,f)],col,width)
 function flat(x,y,z,a,b,f,s,width){path([pt(x,y,z),pt(x+a,y,z),pt(x+a,y+b,z),pt(x,y+b,z)],f,s,width)}
 function solid(x,y,z,a,b,height,top,l,r,edge=null){
 let A=pt(x,y,z+height),B=pt(x+a,y,z+height),C=pt(x+a,y+b,z+height),D=pt(x,y+b,z+height)
 path([D,C,pt(x+a,y+b,z),pt(x,y+b,z)],l,edge,.55)
 path([B,C,pt(x+a,y+b,z),pt(x+a,y,z)],r,edge,.55)
 path([A,B,C,D],top,edge,.55)
 }
 function rod(a,b,z,height,c='#282c49',width=1.7){seg(a,b,z,a,b,z+height,c,width)}
 function light(x,y,z=0,col='#ffd88c',size=1.25){
 let p=pt(x,y,z);if(!sun)glow(p,10*size,col,.32);dot(p,size,col)
 }
 function lamp(x,y){
 rod(x,y,3,9,'#292d47',1.15);light(x,y,12,'#ffcd79',1.23)
 }


 const isLand=i=>i<=3||i>=7,bridges=[[150,false],[-450,false],[-50,true],[-650,true]]
 if(!solo){
 g=lights;R=4993
 g.fillStyle=gradient(-430,780,waterCol);g.fillRect(-m,-n,w,h)
 for(let i=0;i<4900;i++){
 let x=rand()*w-m,y=rand()*h-n
 if((Math.abs(x+y/isoY-1000)>345)&&(Math.abs(-x+y/isoY-1000)>345))continue
 line([[x,y],[x+3+rand()*19,y]],choose(['#6edcff36','#97ecf42a','#152d5149','#7bdaf927','#85dbf715']),.3+rand()*1.1)
 }
 for(let i=-15;i<16;i++){
 if(isLand(i))for(let j=-15;j<16;j++){
 if(!isLand(j))continue
 U=i*100;V=j*100
 flat(-50.3,-50.3,0,100.6,100.6,land)
 for(let l=-48;l<46;l+=12){
 if(i!=7)seg(-50,l,0,-50,l+5,0,'#cbac7a9c',.86)
 if(j!=7)seg(l,-50,0,l+5,-50,0,'#cbac7a9c',.86)
 }
 for(let l=0;l<6;l++){
 if(i!=7&&j!=7){
 seg(-56+l*2.3,-41,0,-56+l*2.3,-38,0,'#b0afd0a0',1)
 seg(-41,-56+l*2.3,0,-38,-56+l*2.3,0,'#b0afd0a0',1)
 }}
 for(let alt of [0,1])if((alt?j:i)==3){
 let landPoint=(a,b,z)=>alt?pt(b,a,z):pt(a,b,z)
 path([landPoint(50,-50,0),landPoint(50,50,0),landPoint(50,50,-11),landPoint(50,-50,-11)],'#1a2942')
 line([landPoint(50,-50,0),landPoint(50,50,0)],'#ffa982',2.7)
 for(let v=-50;v<49;v+=5){
 let p=landPoint(50,v,-11)
 let x=p[0],y=p[1],c=choose(['#ffc785','#ff915f','#98e5ff','#2a8cb4','#66b2ff'])
 if(!sun)for(let b=0;b<11;b++){
 let d=rand(),l=rand()*8
 g.globalAlpha=(1-d)*.47;line([[x-l,y+76*d],[x+l,y+76*d]],c,.8+rand());g.globalAlpha=1
 }
 }
 }
 }}
 U=V=0
 bridge=function(v,upper,other=false){
 const P=(u,y,z=0)=>other?iso(v+y,u,z):iso(u,v+y,z)
 let a=350,b=650
 if(!upper){
 path([P(a,-11),P(b,-11),P(b,11),P(a,11)],land)
 for(let l=a;l<b;l+=12)line([P(l,0),P(l+6,0)],'#fed891',1.2)
 path([P(a,11),P(b,11),P(b,11,-7),P(a,11,-7)],'#162339')
 line([P(a,-11),P(b,-11)],'#ff9669',2)
 return
 }
 let tc=other?'#bf6c71':'#e27860'
 for(let y of [-11,11]){
 line([P(a,y),P(b,y)],'#efc78f',1.7)
 for(let x of [399,601]){
 let p1=P(x,y,-3),p2=P(x,y,92)
 line([p1,p2],'#4b344d',8);line([p1,p2],tc,5);line([P(x+1,y,-1),P(x+1,y,92)],'#ffac72',1.45)
 line([P(x,y,-4),P(x,y,7)],'#272f50',10)
 if(y==11)for(let z of [24,46,68,88])line([P(x,-11,z),P(x,11,z)],tc,4.7)
 dot(p2,2,'#ff544b');signals.push(p2)
 }
 let last=null
 for(let u=a;u<=b;u+=5){
 let z=u<400?5+(u-350)*1.64:u>600?5+(650-u)*1.64:21+66*Math.pow((u-500)/100,2)
 let pos=P(u,y,z)
 if(last)line([last,pos],other?'#f5bb9f':'#ffe1b6',1.6)
 if(!(u%10))line([pos,P(u,y,2)],'#f3b88ec7',.82)
 if(!(u%15)){dot(pos,1.5,'#fff3c3');if(!sun)glow(pos,6,'#ffb371',.5)}
 last=pos
 }
 }
 }
 for(let [v,other] of bridges)bridge(v,false,other)
 }
 g=blocks
 let styles=[
 ['#849bc3','#455f86','#233856','#243a59','#69c2dc'],
 ['#8397b0','#3a5e7a','#17334f','#132e4d','#70efd6'],
 ['#cf907e','#9b5d5c','#583a50','#543d54','#ffb570'],
 ['#9288bb','#624f88','#3b325e','#313058','#ae95ff'],
 ['#eeb590','#b87b68','#754359','#53384d','#ffcc90'],
 ['#847aac','#4b4f79','#32365b','#1d314f','#93bfff'],
 ['#789bb4','#3a577b','#1f2c4e','#203357','#6eb5ff'],
 ['#cbb8ab','#977e80','#50506a','#444464','#ffc182']]
 function tree(x,y,z=3,size=1){
 let [a,b]=pt(x,y,z),s=size
 dot([a-2*s,b],8*s,'#12253770',3.4*s)
 rod(x,y,z,s*8,'#342b43',1.5*s)
 let c=choose(trees)
 path([[a,b-3*s],[a-5.7*s,b-7*s],[a-4.2*s,b-14*s],[a,b-18*s],[a+4.5*s,b-14*s],[a+5.9*s,b-7*s]],c)
 path([[a,b-3*s],[a,b-18*s],[a+4.5*s,b-14*s],[a+5.9*s,b-7*s]],'#09294168')
 path([[a,b-18*s],[a,b-11*s],[a-5.5*s,b-8*s],[a-4.2*s,b-14*s]],'#fff7ab24')
 }
 function strip(x,y,z,a,b,c,t=1){
 seg(x,y+b,z,x+a,y+b,z,c,t);seg(x+a,y,z,x+a,y+b,z,c,t)
 }
 function rooftop(x,y,z,a,b,s){
 for(let i=0;i<(a>29?3:1);i++){
 let dx=x+2+rand()*(a-10),dy=y+2+rand()*(b-10)
 solid(dx,dy,z,6,5,3,'#99a4bb','#515770','#41415d')
 dot(pt(dx+3,dy+2.5,z+3.4),2.5,'#44506a',1.35)
 }
 if(a>25&&rand()>.6){
 let dx=x+a*.65,dy=y+b*.48
 rod(dx,dy,z,13,'#9eabd3',1.3);dot(pt(dx,dy,z+13),1,'#ff8f66')
 }
 }


 function tower(x,y,z,a,b,height,sty,glass=false,roof=true,custom=null){
 let [top,l,r,win,accent]=styles[sty]
 if(custom)accent=custom
 let base=z+height
 let y0=pt(x,y,base)[1]
 solid(x,y,z,a,b,height,top,gradient(y0,y0+height+b*.6,[l,l,win]),gradient(y0,y0+height+b*.6,[r,r,'#192541']),'#24284363')
 if(height>9){
 for(let face of [0,1]){
 let len=face?a:b
 let along=(u,t)=>face?pt(x+u,y+b,z+t):pt(x+a,y+u,z+t)
 let nx=Math.max(1,floor((len-2)/(glass?4.15:5.3))),ny=Math.max(1,floor((height-4)/(glass?5.9:7.8))),dx=(len-3)/nx,dy=(height-4)/ny
 let baseColor=face?win:'#121f3b',hue=choose(['#ffe59e','#ffc374','#ffd299','#fff4b6',accent])
 for(let row=0;row<ny;row++){
 let hh=3+row*dy+dy*.32
 let big=glass&&rand()<.23
 line([along(1,hh),along(len-1,hh)],baseColor,glass?dy*.76:dy*.46)
 for(let col=0;col<nx;col++){
 let coin=rand(),lit=coin<(sun?.085:dark?.36:.25)*(big?2.4:1)
 let paint=lit?(coin<.06?accent:hue):coin<.65?(face?'#7392c387':'#44638a97'):null
 if(paint){let lft=1.7+col*dx;line([along(lft,hh),along(lft+dx*(glass?.81:.64),hh)],paint,glass?dy*.53:dy*.42)}
 }
 }
 if(glass){
 for(let i=0;i<=nx;i+=3)line([along(1.25+i*dx,0),along(1.25+i*dx,height)],face?'#b5d9ff49':'#6991bd58',.7)
 path([along(1,height-2),along(len*.54,height-2),along(len*.76,height*.44),along(len*.66,0),along(len*.43,0)],face?'#ffc2b81a':'#3097c118')
 }
 line([along(0,0),along(0,height)],'#c0d8ec70',1.2)
 }
 }
 if(glass||custom){
 strip(x,y,base-3,a,b,accent,2);strip(x,y,z+2,a,b,accent,1.3)
 if(height>64)strip(x,y,z+height*.41,a,b,accent,1.1)
 }
 flat(x+1.3,y+1.3,base+.12,a-2.6,b-2.6,'#29385861','#e6f5ff6e',1)
 if(roof)rooftop(x,y,base+.5,a,b,sty)
 }
 function spire(h,sty,accent){
 tower(-32,-32,3,64,64,24,sty,true,false,accent)
 tower(-23,-23,27,46,46,h*.66,sty,true,false,accent)
 for(let [x,y] of [[-22,23],[22,23],[23,-22],[9,23],[23,9]])rod(x,y,27,h*.66,accent,1.1)
 let z=h*.66+27
 tower(-18,-18,z,36,36,h*.17,sty,true,false,accent)
 z+=h*.17
 for(let r=13;r>2;r-=3){
 solid(-r,-r,z,2*r,2*r,7,'#c9e7f1','#5c7f97','#2f5776')
 strip(-r,-r,z+5,2*r,2*r,accent,3)
 z+=7
 }
 glow(pt(0,0,z-11),35,accent,.49)
 rod(0,0,z,35,'#d7f9ff',1.9);rod(0,0,z+3,28,accent,.95)
 signals.push(pt(0,0,z+35));light(0,0,z+35,'#ff684f',1.7)
 }
 function monument(hall){
 let stone='#ffd5ab',cream='#efb88b'
 for(let i=0;i<4;i++)solid(-34+i,-29+i,3+i,68-2*i,63-i*2,1,stone,cream,'#876665')
 tower(-28,-23,7,56,42,hall?20:44,hall?7:6,false,false,'#ffc774')
 for(let i=-27;i<28;i+=7.7){rod(i,24,7,19,cream,3.5);rod(i-.7,24,7,19,stone,1.4);light(i,25,8)}
 solid(-31,-26,26,62,54,4,stone,cream,'#986562')
 if(hall){
 let d=pt(0,0,38)
 dot(d,21,'#459d9d',20);dot([d[0]-4,d[1]-4],15,'#74bfad',15)
 dot([d[0],d[1]+4],21,'#46677d',6)
 solid(-3,-3,54,6,6,7,stone,cream,'#926462');rod(0,0,61,16,'#ffe3b5',1.4)
 path([pt(0,0,77),pt(0,-10,71),pt(0,0,70)],'#ef6963')
 }else{
 tower(-20,-15,51,40,28,13,7,false,false)
 for(let i=0;i<4;i++)solid(-18+i*3,-15+i*3,64+i*2,36-6*i,30-i*6,2,stone,cream,'#936669')
 rod(0,0,72,20,stone);light(0,0,92)
 }
 }
 function house(x,y,s=1){
 let a=s*23,b=s*25,h=14*s
 tower(x,y,3,a,b,h,choose([2,4,7]),false,false)
 let A=pt(x-2,y+b+2,h+3),B=pt(x+a+2,y+b+2,h+3),C=pt(x+a+2,y-2,h+3),D=pt(x+a/2,y+b+2,h+13),E=pt(x+a/2,y-2,h+13)
 path([A,D,B],'#ffc997');path([E,D,B,C],'#733c50','#f1916e');path([pt(x-2,y-2,h+3),A,D,E],'#cd6a56')
 }
 function shops(owned){
 let col=owned?'#3fffd3':choose(['#ea6558','#e28547','#56c3b2'])
 tower(-32,-29,3,59,47,23,owned?1:2,false,true,col)
 for(let i=0;i<9;i++){
 let x=-32+i*6.5
 flat(x,18,15,6.6,7,i%2?col:'#fff1bd');seg(x,25,14,x+6.5,25,14,i%2?col:'#ffffd4',2.9)
 seg(x+1,19,9,x+5.5,19,9,'#f7c18e',6)
 }
 solid(-25,-16,26,29,2,10,col,'#292d44',col)
 for(let x=-23;x<3;x+=4)rod(x,-14,28,5,col,2.6)
 }
 function works(owned){
 for(let a=0;a<3;a++){
 let x=-22+15*a
 rod(x,-18,3,53,'#aa7071',9)
 for(let y=13;y<55;y+=14)rod(x,-18,y,6,'#ddd7ba',9)
 dot(pt(x,-18,56),4.8,'#493344',2)
 wind.push(pt(x,-18,57));light(x+4,-18,55,'#ff635b')
 }
 tower(-31,-8,3,62,37,19,6,false,false,owned?'#4efedb':'#ff955c')
 for(let x=-31;x<25;x+=13){
 path([pt(x,-8,22),pt(x,29,22),pt(x+10,29,30),pt(x+10,-8,30)],'#9aacbc')
 path([pt(x+10,-8,30),pt(x+10,29,30),pt(x+12,29,22),pt(x+12,-8,22)],'#314057')
 }
 }
 function dock(){
 for(let x=-3;x<=3;x++)for(let j=0;j<3;j++){
 let a=x*10-4,b=j*22-32,ht=choose([6,6,12,18])
 let c=choose(['#e8674d','#4abaaa','#818bbb','#e5ab4e','#4e76bb'])
 solid(a,b,3,8,19,ht,c,'#594260','#354163')
 for(let p=1;p<ht;p+=6)strip(a,b,3+p,8,19,c,3)
 }
 for(let v of [-25,22]){
 let y='#ffac58'
 for(let a of [14,32])rod(a,v,3,38,y,3)
 seg(6,v,41,65,v,41,y,3);seg(20,v,41,20,v,55,y,3);seg(20,v,55,62,v,41,y,1.4);seg(20,v,55,6,v,41,y,1.4)
 solid(9,v-3,42,8,6,4,'#ffce76','#ff9d61','#d75446')
 rod(58,v,17,24,'#1b2949',.85);solid(54,v-7,14,8,13,5,'#ce7271','#b65450','#812f44')
 }
 }


 let wheel
 function block(i,j){
 let def=landMarks.find(q=>q[0]==i&&q[1]==j),owned=objects.find(o=>o.index<plotList.length&&o.i==i&&o.j==j)
 let kind=owned?.appearance||def?.[2]||(!title&&i==1&&j==1?'lot':'')
 let height=owned?.height||def?.[3];if(solo){kind=solo.kind;height=solo.height}
 let d=Math.hypot(i,j),sty=choose([0,1,2,3,4,5,6,7]),accent=owned?'#58ffcd':null
 let park=kind=='park'||kind=='wheel'||kind=='marina'||kind=='square'
 solid(-40,-40,0,80,80,3,park?'#286866':pave,'#34415f','#30304a',border)
 let lit=owned?'#58ffcd':'#ffe09f'
 flat(-37,-37,3.2,74,74,park?'#306e66':'#3f4560',owned?lit:border,owned?2.8:.8)
 if(owned)strip(-40,-40,1.45,80,80,lit,2.3)
 for(let a=-34;a<=34;a+=17){
 if(rand()<.48)tree(-35,a,3,.8)
 if(rand()<.52)tree(a,-35,3,.85)
 }
 flat(-35,-16,3.5,64,50,'#15243857')
 if(!kind){
 if(d<1.45)kind=i===1&&j===1?'shops':i<=0?'mid':'park'
 else if(d<2.45)kind=choose(['mid','mid','house','jobs'])
 else if(d>6.5)kind=choose(['mid','house','mid','house','park','shops','tower','mid'])
 else kind=choose(['house','house','mid','tower','mid','shops'])
 }
 switch(kind){
 case 'spire':spire(239,1,'#6affdb');break
 case 'needle':spire(178,5,'#ffb485');break
 case 'office':spire(height*.86,1,'#50ffce');break
 case 'bank':case 'hall':monument(kind=='hall');break
 case 'dock':case 'containers':dock();break
 case 'works':works(owned);break
 case 'house':house(-30,-29);house(5,-31);house(-31,6);for(let q=0;q<3;q++)tree(11+q*8,14,3,1.25);break
 case 'jobs':case 'shed':
 tower(-30,-28,3,60,53,kind=='jobs'?40:24,kind=='jobs'?4:0,false,true,accent||'#ffd379')
 for(let x=-22;x<26;x+=12){seg(x,26,9,x+8,26,9,kind=='jobs'?'#ffb77d':'#969aa8',8)}
 break
 case 'exchange':
 tower(-30,-29,3,61,57,22,3,true,false)
 tower(-17,-20,25,34,40,86,3,true,false,'#e8a6ff')
 for(let l=0;l<5;l++)solid(-17+l*2,-20+l*2,111+4*l,34-l*4,40-l*4,4,'#b8a6d7','#8268ae','#664b95')
 light(0,0,131,'#ffa9e4',3);break
 case 'terraces':case 'arc':case 'tower':{
 let high=height||74+rand()*60
 tower(-26,-24,3,49,52,high*.61,sty,true,false,accent)
 tower(-22,-21,3+high*.61,41,42,high*.39,sty,true,true,accent)
 if(rand()<.6)signals.push(pt(18,22,high+5))
 break}
 case 'shops':shops(owned);break
 case 'lot':
 flat(-30,-30,4,60,60,'#306967','#59ffd5',1.5)
 flat(-12,-3,4.1,24,6,'#86ffc5');flat(-3,-12,4.1,6,24,'#86ffc5')
 for(let s of [-1,1])for(let t of [-1,1]){rod(s*30,t*30,4,10,'#172d49');light(s*30,t*30,14,'#5efedc',1.8)}
 break
 case 'stadium':{
 let p=pt(0,0,23)
 dot(pt(0,0,12),50,'#a37976',25)
 for(let r=51;r>26;r-=3)dot(p,r,r%2?'#515682':'#ded3c7',r*.49)
 dot(p,27,'#39a37f',13)
 for(let a of [-30,30])for(let b of [-30,30]){
 rod(a,b,3,45,'#bbc5c8',2);light(a,b,48,'#fffac9',2.5)}
 break}
 case 'wheel':
 wheel=pt(0,0,49)
 for(let x of [15,-15])seg(x,0,4,0,0,49,'#fedfab',3)
 break
 case 'square':case 'park':case 'marina':
 flat(-34,-4,4,68,8,'#8f887c');flat(-4,-34,4,8,68,'#a3997e')
 for(let p=0;p<26;p++)if(rand()<.69)tree((rand()>.5?1:-1)*(9+rand()*22),(rand()>.5?1:-1)*(9+rand()*22),4,.75+rand()*.74)
 dot(pt(0,0,5),14,'#a4b7b9',7);dot(pt(0,0,5),11,'#4fb8c5',5.5);light(0,0,7,'#99fff7',2)
 if(kind=='marina')for(let a=-26;a<38;a+=17)solid(a,41,-5,5,37,5,'#aa8177','#936179','#382e44')
 break
 default:
 for(let [x,y] of [[-31,-32],[-31,3],[4,-32],[4,3]]){
 let H=12+rand()*(d<2?34:70)
 tower(x,y,3,27,27,H,choose([sty,0,2,3,4,5,7]),H>62)
 }
 }
 for(let a=-31;a<=34;a+=16){
 if(rand()<.59)tree(a,34,3,.7+rand()*.42)
 if(rand()<.57)tree(34,a,3,.68+rand()*.66)
 }
 for(let j of [-37,0,37]){lamp(j,38);if(j!=37)lamp(38,j)}
 if(owned)for(let j of [-38,38])light(j,36,4,lit,2)
 }
 if(solo){R=uid;solid(-40,-40,-7,80,80,9,'#5a6890','#394967','#243450');block(0,0);return}
 for(let z=-16;z<20;z++){
 if(z==11){U=V=0;for(let [a,b] of bridges)bridge(a,true,b)}
 for(let i=-15;i<=15;i++){
 let j=z-i
 if(!isLand(i)||!isLand(j)||Math.abs(i-j)>12||Math.abs(j)>16)continue
 U=i*100;V=j*100;R=hash(i+'_'+j+'#'+uid)
 block(i,j)
 }
 }
 return {wheel,signals,wind,bridges}
}

