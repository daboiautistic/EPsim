
function skyline(el){
 if(!el)return
 let W=1600,H=380
 el.width=W*1.6;el.height=H*1.6
 let c=el.getContext('2d');c.scale(1.6,1.6)
 let seed=140,rand=()=>((seed=Math.imul(48271,seed)>>>0)/4294967296)
 let rect=(x,y,w,h,color)=>{c.fillStyle=color;c.fillRect(x,y,w,h)},poly=(a,color)=>{c.beginPath();for(let i=0;i<a.length;i+=2)c.lineTo(a[i],a[i+1]);c.closePath();c.fillStyle=color;c.fill()},line=(a,color,w=1)=>{c.beginPath();for(let i=0;i<a.length;i+=2)c.lineTo(a[i],a[i+1]);c.strokeStyle=color;c.lineWidth=w;c.stroke()},circle=(x,y,r,color)=>{c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill()},grad=(a,...stops)=>{let g=c.createLinearGradient(...a);stops.forEach((s,i)=>g.addColorStop(i/(stops.length-1),s));return g}
 rect(0,0,W,H,grad([0,0,0,277],'#1a3566','#515d97','#a57da6','#f8a385','#ffce91'))
 let glow=c.createRadialGradient(1020,203,0,1020,203,285)
 glow.addColorStop(0,'#ffcf84');glow.addColorStop(1,'#ff877000');rect(0,0,W,280,glow)
 for(let i=0;i<130;i++)circle(rand()*W,rand()*135,rand()*.95,'#fff9dc88')
 for(let i=0;i<75;i++){let x=rand()*1600,y=rand()*193,w=rand()*205;poly([x,y,x+w*.6,y-rand()*6,x+w,y,x+w*.5,y+rand()*3],y<90?'#ffbed021':'#ffc3ad4a')}
 circle(1020,200,56,'#fff2c4')
 for(let i=0;i<6;i++)rect(945,202+i*8,150,1+i*.4,'#ffb77f')
 for(let j=0;j<3;j++){let a=[0,292];for(let x=0;x<=1620;x+=15)a.push(x,223+j*17+Math.sin(x*.016+j)*13+rand()*10);poly([...a,1620,290],['#a4718b','#815f84','#544f7b'][j])}
 for(let i=0;i<7;i++){let x=830+rand()*165,y=87+rand()*70,w=3+rand()*5;line([x-w,y-2,x,y+1,x+w,y-3],'#4c3e60',1.5)}
 line([595,148,842,53],'#ffe1cb44',1.3);poly([832,57,849,49,854,49,844,54,841,60,839,60,840,55],'#fff1d7')
 function tower(x,y,w,col,pattern,spire=0){
 let bottom=291,side=round(w*.27),light=col=='#142242'?'#405171':'#394268'
 if(spire){rect(x+w*.45,y-spire,1.6,spire,'#202f4c');circle(x+w*.45+.5,y-spire,1.7,'#ff8c74');rect(x+w*.32,y-spire*.45,w*.34,spire*.5,col);rect(x+w*.17,y-spire*.23,w*.65,spire*.25,col)}
 rect(x,y,w,bottom-y,col);rect(x,y,side,bottom-y,grad([x,y,x+side,y],'#bd7778','#664e6e'));rect(x,y,1.8,bottom-y,'#ffc187b0')
 if(pattern==2)poly([x,y,x+w,y-w*.42,x+w,y],col)
 for(let j=y+5;j<bottom-2;j+=6){if(pattern==1&&j%3==0)rect(x+side,j-1,w-side,1,'#202948')
 for(let i=x+side+3;i<x+w-2;i+=pattern==3?4.4:6)rect(i,j,pattern==3?1.9:3,pattern==3?4:2.4,rand()<.21?(rand()<.4?'#fbb678':'#ffda9f'):light)
 for(let i=x+2;i<x+side;i+=4.5)rect(i,j,2,3,rand()<.26?'#ffd697':'#815873')}
 if(pattern==2||pattern==3)for(let i=x+side;i<x+w;i+=10)rect(i,y,1.4,bottom-y,'#94caf555')
 if(pattern==1)for(let j=y+12;j<bottom;j+=24)rect(x,j,w,1.5,'#fca179')
 }
 for(let x=350;x<1600;){let w=9+rand()*26,h=20+rand()*((x>1070&&x<1480)||x<850?105:37)
 rect(x,286-h,w,h+6,'#454572')
 for(let j=0;j<h;j+=7)rect(x+3,289-h+j,w-5,2,rand()<.28?'#ffa575':'#686088')
 x+=w+2}
 for(let x=460;x<1600;){let w=14+rand()*32,h=25+rand()*(x<870||x>1080?92:18)
 tower(x,round(290-h),w,'#2a355d',floor(rand()*3));x+=w+3}
 ;[[745,157,41,2],[794,128,36,3,32],[1115,167,37,3],[1157,128,46,2],[1220,108,67,1,63],[1308,152,39,2],[1366,91,50,3,24],[1469,141,49,1],[1535,175,36,2]].forEach(([x,y,w,p,s])=>tower(x,y,w,'#142242',p,s))
 for(let x=600;x<1600;){let w=20+floor(rand()*39);tower(x,round(269-rand()*(x<870||x>1115?71:17)),w,'#101d36',floor(rand()*2));x+=w}
 rect(0,288,1600,92,grad([0,288,0,380],'#775574','#2e3559','#14223c'))
 for(let i=0;i<2900;i++){let x=rand()*1600,y=289+rand()*91;rect(x,y,rand()*25,rand()*2,Math.abs(x-1010)<45+rand()*90&&rand()<.5?'#ffb178a0':rand()<.06?'#ffae6e99':'#0a1d3e55')}
 for(let x=0;x<1600;x+=rand()*12+3)circle(x,287,rand()*1.5+.5,'#ffd780')
 let ink='#101b33'
 for(let x of [780,1060]){
 for(let d of [-1,1]){let a=[];for(let i=0;i<=140;i+=5){let q=x+d*i,y=200+68*(1-(1-i/140)**2);a.push(q,y);if(i%10==0)line([q,y,q,274],ink,.9)}
 line(a,ink,2.6)}
 for(let i of [0,11]){poly([x+i-4,298,x+i-2,192,x+i+2,192,x+i+4,298],ink);circle(x+i,191,1.5,'#ff9f6d')}
 for(let j=202;j<268;j+=19)rect(x,j,12,4,ink)
 rect(x-11,290,33,10,ink)
 }
 rect(560,272,690,6,ink);for(let i=560;i<1250;i+=15)circle(i,271,1,'#ffbb77')
 for(let j=0;j<2;j++){let x=j?1120:878,y=j?331:308;poly([x,y,x+85,y,x+71,y+8,x+8,y+8],ink);rect(x+8,y-10,12,10,ink);rect(x+14,y-16,1,8,ink);for(let n=0;n<4;n++)rect(x+24+n*12,y-6,11,6,'#342c48')}
 poly([1130,380,1300,332,1445,315,1600,300,1600,380],'#0d182d')
 for(let x=1270;x<1600;x+=21){rect(x,342-(x-1270)*.12,2,40,ink);circle(x,342-(x-1270)*.12,2,'#ffd189')}
 for(let i=0;i<42000;i++){let x=rand()*1600,y=rand()*380;rect(x,y,1,1,rand()<.5?'#00000009':'#ffffff0a')}
}
const skins=['#f1bd97','#df9865','#af6948','#754532','#ffd4b5'],hairColors=['#332632','#151f2b','#884332','#d9a563','#d9dce0'],shirts=['#2da996','#467ada','#9c76db','#db8652','#485367']
function avatar(f,size=72){
 let [skin,hair,shirt]=[skins[f.skin],hairColors[f.hair],shirts[f.shirt]]
 return `<svg width="${size}" height="${size}" viewBox="0 0 100 100" style="border-radius:50%;background:${shirt}44;flex-shrink:0"><circle cx="50" cy="50" r="45" fill="${shirt}" opacity=".18"/>
 ${f.cut==2?`<rect x="19" y="16" width="62" height="67" rx="26" fill="${hair}"/>`:''}
 <path fill="${shirt}" d="M6 103Q9 72 47 72Q92 71 94 103"/><path fill="${skin}" d="M40 61h20v18Q50 91 40 79Z"/><path d="M40 64h20v7L40 77" fill="#582132" opacity=".2"/>
 <g fill="${skin}"><circle cx="27" cy="49" r="6"/><circle cx="73" cy="49" r="6"/><rect x="27" y="15" width="46" height="56" rx="22"/></g>
 <path fill="${hair}" d="${['M25 47Q15 18 34 18Q45 3 75 15Q83 31 72 48L67 29Q49 37 33 31L29 47','M25 46Q10 31 21 23Q21 11 35 12Q42 1 54 10Q67 5 72 17Q89 25 73 47L68 34L57 31L51 35L40 31L32 35L29 46','M24 51Q13 10 50 11Q85 9 75 52Q65 40 55 24Q43 39 24 42','M26 41Q22 13 49 13Q77 11 74 42Q65 25 49 26Q34 25 26 41',''][f.cut]}"/>
 <path d="M34 41l9-1m14 0 9 1" stroke="${hair}" stroke-width="2.3" stroke-linecap="round"/><g fill="#241d30"><circle cx="39" cy="47" r="2"/><circle cx="61" cy="47" r="2"/></g>
 <path d="M49 48l-2 6h4m-7 5q6 5 12 0" fill="none" stroke="#7e4135" stroke-width="1.6" stroke-linecap="round"/>
 ${f.glasses?'<g stroke="#172132" stroke-width="1.8" fill="none"><circle cx="39" cy="47" r="8"/><circle cx="61" cy="47" r="8"/><path d="M47 46h6"/></g>':''}
 <path d="M39 72l11 11-12 9-8-17m31-3L50 83l12 9 8-17" fill="white" opacity=".83"/></svg>`
}
const icons={
logo:'M3 20V10l4-2v12zm7 0V6l4-2v16zm7 0V2l4 2v16z',home:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',work:'M3 7h18v14H3zM8 7V4h8v3M3 12q9 5 18 0M12 12v4',companies:'M3 21V4h11v17m0-12h7v12M1 21h22M7 8h3m-3 4h3m-3 4h3m7-3h1m-1 4h1',plus:'M12 5v14M5 12h14',finance:'M2 8l10-5 10 5H2zm3 3v7m5-7v7m4-7v7m5-7v7M2 21h20',market:'M3 19l7-7 4 3 7-9m-6 0h6v6',world:'M22 12a10 10 0 1 0-20 0 10 10 0 0 0 20 0M2 12h20M12 2q-9 10 0 20 9-10 0-20',policy:'M12 2v4M5 11a7 6 0 0 1 14 0M3 12h18M6 15v4m6-4v4m6-4v4M2 22h20',life:'M16 7a4 4 0 1 0-8 0 4 4 0 1 0 8 0M4 21v-2a8 6 0 0 1 16 0v2z',save:'M4 3h13l4 4v14H4zM8 3v6h8V3M8 21v-7h9v7',settings:'M4 6h16M4 12h16M4 18h16M8 4v4m8 2v4m-6 2v4',calendar:'M3 5h18v16H3zM7 3v4m10-4v4M3 10h18M8 14h2m4 0h2m-8 3h2',pin:'M19 10q0 5-7 12Q5 15 5 10a7 7 0 1 1 14 0M14.5 10a2.5 2.5 0 1 0-5 0 2.5 2.5 0 1 0 5 0',next:'M4 12h16m-7-7 7 7-7 7',arrow:'M9 5l7 7-7 7',menu:'M3 6h18M3 12h18M3 18h18',x:'M5 5l14 14M5 19 19 5',mail:'M3 5h18v14H3zM3 6l9 7 9-7',money:'M12 2v20M18 7q-1-3-6-3C5 4 4 12 12 12c9 0 7 8 0 8q-5 0-6-3',clock:'M22 12a10 10 0 1 0-20 0 10 10 0 0 0 20 0M12 6v6l4 2',check:'M4 12l5 5L20 6',dice:'M4 3h16q1 0 1 1v16q0 1-1 1H4q-1 0-1-1V4q0-1 1-1M8 8h.3M16 8h.3M12 12h.3M8 16h.3M16 16h.3',folder:'M3 19V5h7l2 3h9v11z',chart:'M4 20V9m8 11V4m8 16v-7',star:'M12 2l3 7 7 .5-5.5 5 2 7-6.5-4-6.5 4 2-7-5.5-5L9 9z',guide:'M12 21Q8 18 2 19V4q6-1 10 2 4-3 10-2v15q-6-1-10 2V6',supply:'M2 6h13v12H2zM15 11h4l3 4v3h-7M7 19a2 2 0 1 1-4 0 2 2 0 1 1 4 0M20 19a2 2 0 1 1-4 0 2 2 0 1 1 4 0',edit:'M3 21l5-1L21 7l-4-4L4 16zM14 6l4 4'}
const ic=(k,n=18)=>`<svg width="${n}" height="${n}" viewBox="0 0 24 24" fill="${k=='logo'?'currentColor':'none'}" stroke="currentColor" stroke-width="${k=='logo'?0:1.75}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${icons[k]}"/></svg>`


function productSketch(t,item,size,style,color,grade){
 const ink='#afc4dd',night='#0c1624',bright='#79f1d4',silver='#d1e1f1',r=[6,14,2][style],sz=.86+size*.08
 const rect=(x,y,w,h,f,rx=r,st='none')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${f}" rx="${rx}" stroke="${st}" stroke-width="1.6"/>`
 const dot=(x,y,rad,fill,stroke='none')=>`<circle cx="${x}" cy="${y}" r="${rad}" fill="${fill}" stroke="${stroke}" stroke-width="1.6"/>`
 const path=(d,f='none',s=ink,w=2)=>`<path d="${d}" stroke-linecap="round" stroke-linejoin="round" stroke-width="${w}" stroke="${s}" fill="${f}"/>`
 const screen=(x,y,w,h)=>rect(x,y,w,h,color,r,ink)+rect(x+4,y+4,w-8,h-8,night,r*.68)+path(`M${x+w*.2} ${y+h*.72}q${w*.24} ${-h*.4} ${w*.4} ${-h*.18}t${w*.21} ${-h*.26}`,'none',bright,3)+dot(x+w*.39,y+h*.28,w*.056,'#ffb27b')
 const btns=(n,x,y,step,w,h,f)=>seq(n).map(i=>rect(x+step*i,y,w,h,f,2)).join('')
 let s=''
 if(item=='Smartphone'||item=='Tablet'){
 let w=item=='Tablet'?82:52
 s=screen(70-w/2,6,w,106)+rect(63,13,14,3,ink,2)+rect(62,104,16,2,'white',1)+rect(70+w/2,31,2,17,silver,1)
 }else if(item=='Smartwatch')s=rect(51,3,38,115,color,10)+btns(3,60,103,8,4,4,night)+screen(36,26,68,68)+dot(108,47,4,silver)
 else if(item=='Gamepad')s=path('M12 83Q19 20 46 29Q71 36 94 29Q121 22 128 83Q130 112 108 95L93 78H47L32 95Q7 110 12 83Z',color,ink)+rect(28,47,22,7,night,1)+rect(35,40,8,21,night,1)+dot(97,51,4,'#ffbd73')+dot(108,43,4,bright)+dot(57,66,9,night,ink)+dot(82,66,9,night,ink)+rect(58,41,24,11,night)
 else if(item=='Laptop'||item=='Desktop')s=screen(16,18,108,72)+(item=='Laptop'?path('M16 91H124L136 104H5Z',color,ink)+rect(56,96,28,5,ink,1):rect(60,91,20,14,silver,2)+rect(43,104,54,4,ink))
 else if(item=='Headphones')s=path('M24 82V62C24 0 116 0 116 62V82','none',ink,13)+path('M24 82V62C24 0 116 0 116 62V82','none',color,9)+rect(12,59,30,39,color,r,ink)+rect(98,59,30,39,color,r,ink)+rect(34,55,17,47,night,r,ink)+rect(89,55,17,47,night,r,ink)
 else if(item=='Keyboard')s=rect(4,29,132,65,color,r,ink)+seq(4).map(i=>btns(10,11,35+11*i,12,10,9,i==0?ink:night)).join('')+rect(35,80,70,8,silver,2)+rect(119,80,10,8,bright,2)
 else if(item=='Camera')s=rect(18,34,104,64,color,r,ink)+rect(52,24,32,14,color,5,ink)+rect(27,29,15,6,silver,2)+dot(77,66,29,night,silver)+dot(77,66,20,'#284b65',ink)+dot(77,66,14,night)+dot(72,60,5,bright)+rect(28,44,16,9,silver,1)
 else if(item=='Router')s=rect(22,15,6,59,ink)+rect(112,15,6,59,ink)+rect(14,58,112,38,color,r,ink)+btns(6,27,77,9,5,5,bright)+rect(100,76,14,6,night)
 else if(['Apparel brand','Garment factory','Jersey resale'].includes(t.name))s=path('M52 13L19 26L5 57L30 66L38 51L34 109H106L102 51L110 66L135 57L121 26L88 13Q70 39 52 13Z',color,ink)+path('M52 13Q70 43 88 13M35 101H105','none',silver,3)+(item=='Hoodie'?path('M52 13Q70 -5 88 13L70 35Z',color,silver)+path('M54 73H86L95 89H45Z','none',ink):path('M75 42L82 34L88 42','none',silver))
 else if(t.name=='Battery factory')s=rect(32,24,76,83,color,r,ink)+rect(52,15,36,9,silver,2)+path('M76 35L53 67H66L61 91L87 55H73Z',bright,bright)
 else if(t.name=='Semiconductor fab')s=seq(8).map(i=>rect(10,29+9*i,120,4,silver)+rect(36+i*9,6,4,110,silver)).join('')+rect(21,15,98,92,color,r,ink)+rect(39,33,62,56,night,r,ink)+rect(48,42,44,37,'#267364',r,bright)
 else if(t.name=='Coffee shop')s=path('M33 30H107L97 110H43Z',silver,silver)+path('M35 48H105L101 92H39Z',color,ink)+rect(26,20,88,13,color,4,ink)+dot(70,69,13,night)+path('M64 74Q72 72 76 63','none',bright)
 else if(t.name=='Pizza restaurant')s=dot(70,61,55,'#cc7940',ink)+dot(70,61,46,'#f8c76a')+seq(6).map(i=>dot(70+Math.cos(i*Math.PI/3)*28,61+Math.sin(i*Math.PI/3)*28,8,'#bd4843')).join('')+dot(70,61,8,'#bd4843')+path('M24 33L116 89M24 89L116 33M70 6V116','none','#8f542999',2)
 else if(t.name=='Airline')s=path('M70 4Q78 5 78 40L133 75V83L77 68L75 95L94 109V115L70 108L46 115V109L65 95L63 68L7 83V75L62 40Q62 5 70 4Z',color,silver)+path('M66 26Q70 20 74 26','none',bright,3)
 else if(t.name=='Vehicle assembly')s=path('M5 83V62L29 55L49 33H91L114 55L134 63V83Z',color,ink)+path('M44 52L55 39H86L103 52Z',night,ink)+[33,106].map(x=>dot(x,83,14,night,ink)+dot(x,83,6,silver)).join('')+rect(118,65,13,4,'#ffd978')
 else s=path('M22 34L70 10L118 34V88L70 112L22 88Z',color,ink)+path('M22 34L70 58V112L22 88Z','#0004','none')+path('M22 34L70 58L118 34L70 10Z','#ffffff38','none')+path('M45 22L95 46V65L83 71V52L34 28Z','#eef6ff99','none')
 return `<ellipse cx="70" cy="115" rx="55" ry="5" fill="#0003"/><g transform="translate(70 60) scale(${sz}) translate(-70 -60)">${s}</g>`+btns(grade+1,7,116,6,4,3,bright)
}

