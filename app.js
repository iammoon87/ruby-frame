const $=i=>document.getElementById(i);
const el=(t,p={})=>Object.assign(document.createElement(t),p);
const mk=(w,h)=>el('canvas',{width:Math.round(w),height:Math.round(h)});
const grid=(w,h,m,g,cw,ch,cols,rows)=>({w,h,cw,ch,foot:m+rows*ch+(rows-1)*g,cells:Array.from({length:4},(_,i)=>[m+(i%cols)*(cw+g),m+(i/cols|0)*(ch+g)])});
const LAY={strip:{name:'2×6 스트립',sub:'세로로 네 컷',...grid(600,1800,36,20,528,384,1,4)},grid:{name:'기본 네컷',sub:'2×2 네 컷',...grid(1200,1800,48,24,540,740,2,2)},wide:{name:'가로 네컷',sub:'옆으로 넓게',...grid(1800,1200,48,24,840,500,2,2)}};
let set={lay:'grid',sec:5,n:6,face:'user',pose:1,cap:'',logo:true,recent:[]};
try{Object.assign(set,JSON.parse(localStorage.getItem('necut-set')||'{}'))}catch{}
if(!LAY[set.lay])set.lay='grid';if(set.cap==='바다네컷')set.cap='';if(!Array.isArray(set.recent))set.recent=[];
try{localStorage.removeItem('necut-cat')}catch{}
const keep=()=>{try{localStorage.setItem('necut-set',JSON.stringify(set))}catch{}};
let mt;const say=(t,ms=4500)=>{$('msg').textContent=t;$('msg').style.display='block';clearTimeout(mt);mt=setTimeout(()=>$('msg').style.display='none',ms)};
const TABS=[['home','홈','home'],['frame','프레임','frames'],['make','만들기','maker'],['album','보관함','album']];
const show=id=>{closeSheet();document.activeElement?.blur();document.querySelectorAll('section').forEach(s=>s.classList.toggle('on',s.id===id));$('nav').classList.toggle('on',['home','frames','album'].includes(id));for(const b of $('nav').children)b.dataset.to===id?b.setAttribute('aria-current','page'):b.removeAttribute('aria-current');if(id==='deco')fit();if(id==='home')made()};
/* 아이콘 채우기 */
document.querySelectorAll('[data-i]').forEach(b=>b.insertAdjacentHTML('afterbegin',icon(b.dataset.i,+b.dataset.s)));
const btn=(t,f,on,c='')=>{const b=el('button',{textContent:t,onclick:f,className:c});if(on!=null)b.setAttribute('aria-pressed',on);return b};
const chipsOf=(items,on,f)=>{const d=el('div',{className:'chips'});items.forEach(([k,t])=>d.append(btn(t,()=>f(k),on===k)));requestAnimationFrame(()=>{const a=d.querySelector('[aria-pressed=true]');if(a)d.scrollLeft=a.offsetLeft-d.offsetLeft-60});return d};
/* 아래에서 올라오는 판과 확인 창 */
let onClose=null;const closeSheet=()=>{if(!$('sheet').classList.contains('on'))return;$('sheet').classList.remove('on');const f=onClose;onClose=null;f?.()};
const sheet=(t,nodes,mid=false,done=null)=>{$('setBox').parentElement.hidden||$('stash').append($('setBox'));$('sheetT').textContent=t;$('sheetB').replaceChildren(...nodes);onClose=done;$('sheet').className=mid?'on mid2':'on'};
$('setBox').parentElement.id='stash';
$('sheet').onclick=e=>{if(e.target===$('sheet'))closeSheet()};
const confirmBox=(t,p,list,done)=>sheet(t,[...(p?[el('p',{textContent:p})]:[]),...list.map(([n,f,k])=>btn(n,()=>{closeSheet();f?.()},null,k?'big k':'big'))],true,done);

/* ---------- 필터: [채도, 대비, 밝기, R, G, B, 바램] ---------- */
const FI=[['원본'],['화사하게',1.06,.94,20,1.02,1.01,1.02,8],['흑백',0,1.12,4,1,1,1,0],['바다',.95,1.05,4,.93,1.01,1.1,4],['노을',1.1,1.03,4,1.09,1,.88,4],['필름',.82,1.1,2,1.04,1,.94,18],['빈티지',.6,.92,6,1.1,1,.82,24]];
const filt=(src,k,w)=>{const s=Math.min(1,w/src.width),c=mk(src.width*s,src.height*s),x=c.getContext('2d',{willReadFrequently:true});x.drawImage(src,0,0,c.width,c.height);const f=FI[k];if(f.length<2)return c;
 const d=x.getImageData(0,0,c.width,c.height),p=d.data,[,sa,co,br,r,g,b,fa]=f,m=[r,g,b],z=1-fa/255;
 for(let i=0;i<p.length;i+=4){const l=.299*p[i]+.587*p[i+1]+.114*p[i+2];for(let j=0;j<3;j++)p[i+j]=(((l+(p[i+j]-l)*sa)*m[j]-128)*co+128+br)*z+fa}
 x.putImageData(d,0,0);return c};
/* ---------- 스티커 (100x100, 가운데 기준) ---------- */
const ST={
 '조개':x=>{P(x,'#ff9c8f','M0 42C-20 42-20 34-18 30C-48 18-52-12-36-28C-20-46 20-46 36-28C52-12 48 18 18 30C20 34 20 42 0 42Z','#fff',5);P(x,0,'M0 30V-32M-9 28L-24-24M9 28L24-24','#d9584b',3)},
 '불가사리':x=>{P(x,'#ffb52e',star(5,44,21),'#ffb52e',12);dot(x,'#0b2a45',-8,-3,3.5);dot(x,'#0b2a45',8,-3,3.5);P(x,0,'M-6 6Q0 12 6 6','#0b2a45',3)},
 '물고기':x=>{P(x,'#ff7d3c','M26 0L48-20V20Z');P(x,'#ff7d3c','M-46 0C-30-34 14-34 32 0C14 34-30 34-46 0Z');P(x,'#fff','M-10-25Q0 0-10 25L2 24Q12 0 2-24Z');dot(x,'#fff',-26,-6,7);dot(x,'#0b2a45',-27,-6,3.6)},
 '고래':x=>{P(x,'#2f8fdc','M-46 8C-46-26 8-30 22 2C26 12 32 6 34-8C22-14 22-26 26-30C34-28 38-24 39-20C41-26 46-28 50-28C52-18 46-10 40-8C44 26 18 36-8 36C-34 36-46 26-46 8Z');P(x,'#dff0fb','M-44 16C-30 26-4 26 8 18C6 32-6 36-14 36C-34 36-44 28-44 16Z');dot(x,'#0b2a45',-26,4,3.6);P(x,0,'M-14-26V-36M-14-36Q-24-46-28-36M-14-36Q-4-46 0-36','#5bb9ea',4)},
 '하트':x=>P(x,'#ff5a6e','M0 38C-60 0-40-40-14-36C-4-34 0-26 0-22C0-26 4-34 14-36C40-40 60 0 0 38Z','#fff',5),
 '별':x=>P(x,'#ffd93b',star(5,42,19),'#fff',6),
 '반짝':x=>P(x,'#fff','M0-46Q5-5 46 0Q5 5 0 46Q-5 5-46 0Q-5-5 0-46Z','#ffd93b',3),
 '선글라스':x=>{P(x,'#111','M-48-12H-4C-4 14-14 20-26 20S-48 12-48-12ZM4-12H48C48 12 38 20 26 20S4 14 4-12Z');P(x,0,'M-48-11H48','#111',6);P(x,0,'M-38-2L-28 10M14-2L24 10','#fff9',4)},
 '선장 모자':x=>{P(x,'#fff','M-46-8C-50-40 50-40 46-8L34 10H-34Z','#0b2a45',3);P(x,'#0b2a45','M-34 4H34V20H-34Z');P(x,'#111','M-36 20Q0 40 36 20Z');P(x,0,'M0-24V0M-9-6Q0 6 9-6M-6-18H6','#e0a100',4)},
 '리본':x=>{P(x,'#ff6fa5','M0 0C-20-30-46-30-46-22V22C-46 30-20 30 0 0C20 30 46 30 46 22V-22C46-30 20-30 0 0Z','#fff',4);dot(x,'#d93a78',0,0,11)},
 '말':x=>{x.scale(.72,.72);horse(x)},
 '말굽':x=>{P(x,0,'M-15 34C-46 0-32-38 0-38S46 0 15 34','#111',27);P(x,0,'M-15 32C-44 0-30-36 0-36S44 0 15 32','#ffb52e',19);[[-29,-4],[-22,-24],[0,-36],[22,-24],[29,-4]].forEach(([a,b])=>dot(x,'#111',a,b,3))},
 '루비':x=>{P(x,'#c8102e','M-24-34H24L46-8L0 40L-46-8Z','#fff',5);P(x,0,'M-46-8H46M-24-34L-14-8L0 40L14-8L24-34M-14-8L0-34L14-8','#ffffffcc',3)},
 '볼터치':x=>{x.globalAlpha=.55;dot(x,'#ff5a7a',-32,0,16);dot(x,'#ff5a7a',32,0,16);x.globalAlpha=1},
 '튜브':x=>{x.lineWidth=22;for(let i=0;i<8;i++){x.strokeStyle=i%2?'#fff':'#ff5a4d';x.beginPath();x.arc(0,0,33,i*TAU/8,(i+1)*TAU/8+.02);x.stroke()}}};
/* 말풍선과 글자 스티커 */
const word=(x,t,c,y=0,z=20)=>{x.font=`700 ${z}px "Noto Sans KR","Apple SD Gothic Neo",sans-serif`;x.textAlign='center';x.textBaseline='middle';x.fillStyle=c;x.fillText(t,0,y)};
const bub=(t,b,c)=>x=>{P(x,b,'M-38-28H38Q50-28 50-16V6Q50 18 38 18H-10L-26 34L-24 18H-38Q-50 18-50 6V-16Q-50-28-38-28Z','#fff',4);word(x,t,c,-4)};
const burst=(t,b,c)=>x=>{P(x,b,star(14,50,40),'#fff',3);word(x,t,c,1,24)};
const band=(t,b,c)=>x=>{P(x,b,'M-50-16H50L42 0L50 16H-50L-42 0Z','#fff',3);word(x,t,c,1,17)};
const WORD={'찰칵':burst('찰칵','#ffd93b','#0b2a45'),'바다 가자':bub('바다 가자','#8fd6f7','#07457f'),'귀여워':bub('귀여워','#ffc2cf','#a81f45'),'최고':burst('최고','#ff5a4d','#ffffff'),'완전 신나':band('완전 신나','#c3efdf','#0c4635'),'사랑해':bub('사랑해','#ff5a6e','#ffffff'),'또 만나':band('또 만나','#ffb52e','#5a3400'),'오늘 날짜':x=>{P(x,'#fff','M-36-15H36Q50-15 50 0T36 15H-36Q-50 15-50 0T-36-15Z','#111',4);word(x,today(),'#111',1,15)}};
Object.assign(ST,WORD);
const SG={'추천':['오늘 날짜','귀여워','찰칵','말','바다 가자','말굽','하트','완전 신나','루비','최고','또 만나','별','조개','리본'],'말풍선':['바다 가자','귀여워','사랑해'],'배지':['찰칵','최고','완전 신나','또 만나','오늘 날짜'],'꾸밈':['하트','별','반짝','리본','루비','선글라스','선장 모자','볼터치'],'여름':['조개','불가사리','물고기','고래','튜브'],'말':['말','말굽']};
const recent=k=>{set.recent=[k,...set.recent.filter(q=>q!==k)].filter(q=>ST[q]).slice(0,16);keep()};
/* ---------- 네컷 그리기 ---------- */
const today=()=>{const d=new Date(),z=n=>String(n).padStart(2,'0');return`${d.getFullYear()}.${z(d.getMonth()+1)}.${z(d.getDate())}`};
/* 템플릿은 그림마다 사진 칸 자리가 다르다 */
const tpOf=(lay,F)=>lay==='grid'&&F&&TP[F.p],layOf=(lay,F)=>tpOf(lay,F)?.L||LAY[lay];
const slack=(im,L)=>{const k=Math.max(L.cw/im.width,L.ch/im.height);return[k,im.width*k-L.cw,im.height*k-L.ch]};
/* 글자와 로고가 놓일 바탕의 밝기 */
const footOf=F=>{const ink=F.ink||'#111111',light=lum(ink)>.4;if(F.img)return{plate:light?'#000000b0':'#ffffffe6',bg:light?'#222222':'#ffffff'};if(XM[F.p])return XM[F.p].foot;if(SPE[F.p])return{bg:light?'#222222':'#ffffff',mono:F.p!=='film'};return{plate:F.p==='plain'||F.p==='line'?null:F.a,bg:F.a||'#ffffff'}};
const HAND='"Poor Story","Noto Sans KR","Apple SD Gothic Neo",sans-serif';
const paint=(cv,S,lay,imgs,d,sel)=>{const T=tpOf(lay,d.frame),L=layOf(lay,d.frame);cv.width=L.w*S;cv.height=L.h*S;const x=cv.getContext('2d');x.scale(S,S);x.imageSmoothingQuality='high';const F=d.frame,ink=F.ink||'#111111';const X=XM[F.p];X?layer(x,L,S,F.p+lay,y=>ground(y,L.w,L.h,F)):ground(x,L.w,L.h,F);
 L.cells.forEach(([a,b],i)=>{const im=imgs[i],p=SHAPE[T?'rect':d.shape][1](x,a,b,L.cw,L.ch);if(!im){x.fillStyle='#e4e4e4';x.fill(p);return}const[k,sx,sy]=slack(im,L),o=d.pan[i]||[.5,.5];x.save();x.clip(p);x.drawImage(im,a-sx*o[0],b-sy*o[1],im.width*k,im.height*k);x.restore()});
 if(X)layer(x,L,S,F.p+lay+d.shape,y=>X.over(y,L,d.shape));
 if(T){const g=tplImg(F.p);if(g)x.drawImage(g,0,0,L.w,L.h)}else{
 const fh=L.h-L.foot,mid=L.foot+fh/2,fs=Math.min(fh*.4,84),fo=footOf(F),logo=!d.cap&&d.logo;x.textAlign='center';x.textBaseline='middle';
 if(F.cor&&ST[F.cor])for(const q of[.13,.87]){x.save();x.translate(L.w*q,mid);x.scale(fs/62,fs/62);ST[F.cor](x);x.restore();x.textAlign='center';x.textBaseline='middle'}
 const room=L.w*(F.cor||X?.52:.84);let z=fs*1.08,w=0,m=null,t=null,mh=0,tw=0;x.font=`${z}px ${HAND}`;
 if(d.cap){w=x.measureText(d.cap).width;if(w>room){z*=room/w;w=room}}
 if(logo){const dark=lum(fo.bg)<.4,c=dark?'#ffffff':'#111111',mono=fo.mono||contrast(fo.bg,'#c8102e')<2.4;m=tint('mark',c,mono);t=tint('word',c);if(m&&t){mh=fh*(d.date?.5:.6);tw=mh*.6*t.width/t.height;w=mh*1.24+tw;if(w>room){const k=room/w;mh*=k;tw*=k;w=room}}}
 const dz=fs*.36;if(fo.plate&&(w||d.date)){x.font=`600 ${dz}px "Noto Sans KR",sans-serif`;const W=Math.max(w,d.date?x.measureText(d.day).width:0)+fs*.9,H=fh*(w&&d.date?.86:.66);x.fillStyle=fo.plate;x.beginPath();x.roundRect((L.w-W)/2,mid-H/2,W,H,fs*.24);x.fill();if(fo.stitch){x.setLineDash([fs*.16,fs*.12]);x.lineCap='round';x.lineWidth=fs*.045;x.strokeStyle=fo.stitch;x.beginPath();x.roundRect((L.w-W)/2+fs*.12,mid-H/2+fs*.12,W-fs*.24,H-fs*.24,fs*.16);x.stroke();x.setLineDash([])}}
 x.fillStyle=ink;const up=d.date?fh*.13:0;if(d.cap){x.font=`${z}px ${HAND}`;x.fillText(d.cap,L.w/2,mid-up)}
 if(m&&t){const a=(L.w-w)/2,y=mid-up;x.drawImage(m,a,y-mh/2,mh,mh);x.drawImage(t,a+mh*1.24,y-mh*.6*.46,tw,mh*.6)}
 if(d.date){x.fillStyle=ink;x.font=`600 ${dz}px "Noto Sans KR","Apple SD Gothic Neo",sans-serif`;x.fillText(d.day,L.w/2,w?mid+fh*.28:mid)}}
 d.st.forEach((s,i)=>{x.save();x.translate(s.x,s.y);x.rotate(s.r);x.scale(s.s,s.s);if(s.t){x.font=`64px ${HAND}`;x.lineWidth=12;x.lineJoin='round';x.strokeStyle=s.c==='#ffffff'?'#111':'#fff';x.strokeText(s.t,0,0);x.fillStyle=s.c;x.fillText(s.t,0,0)}else ST[s.k]?.(x);
  if(i===sel){x.font=`64px ${HAND}`;const w=s.t?x.measureText(s.t).width/2+16:54,h=s.t?42:54;x.setLineDash([8,6]);x.lineWidth=3/s.s;x.strokeStyle='#111';x.strokeRect(-w,-h,w*2,h*2)}x.restore()})};
/* 예시 사진: 루비프레임 모델. 생일 프레임에는 케이크 사진을 쓴다 */
const people=[null,null,null,null],cake=[null,null,null,null],cast=n=>n==='생일 파티'&&cake[3]?cake:people,headPan=()=>people.map(()=>[.5,.24]);
const loadSet=(a,u)=>Promise.all(u.map(async(q,i)=>{const im=new Image();im.src=q;await im.decode();const c=mk(im.width,im.height);c.getContext('2d').drawImage(im,0,0);a[i]=c})),loadPeople=()=>loadSet(people,MODEL.day);

/* ---------- 홈, 촬영 준비 ---------- */
/* pre: 프레임 탭에서 미리 고른 것 */
let pre={};
const fresh=()=>({frame:{...FRAMES.find(f=>f.g==='plain')},filter:0,shape:'rect',cap:set.cap,logo:set.logo,date:true,day:today(),pan:[],st:[],...(TP[pre.frame?.p]&&set.lay!=='grid'?{filter:pre.filter||0}:structuredClone(pre))});
const pony=(id,w)=>{const c=$(id);c.width=c.height=w*2;const x=c.getContext('2d');x.translate(w,w);x.scale(w/66,w/66);horse(x)};
const bigLogo=()=>{const m=tint('mark','#111111'),t=tint('word','#111111');if(!m||!t)return;const c=$('logo');c.width=964;c.height=1168;const x=c.getContext('2d');x.drawImage(m,29,0,906,906);x.drawImage(t,-4,994,972,176)};
const made=async()=>{try{const n=await db('readonly',s=>s.count());$('made').textContent=n?`내가 만든 네컷: ${n}장`:'첫 네컷을 찍어 보세요'}catch{$('made').textContent=''}};
const fitTo=(c,box,L)=>{const k=Math.min(box.clientWidth/L.w,box.clientHeight/L.h);if(k>0){c.style.width=L.w*k+'px';c.style.height=L.h*k+'px'}};
const POSN=['끄기','혼자','둘이','여럿'];
const miniShape=(k,w)=>{const r={grid:[[6,6,17,20],[25,6,17,20],[6,28,17,20],[25,28,17,20]],strip:[[14,4,20,13],[14,19,20,13],[14,34,20,13],[14,49,20,13]],wide:[[4,14,19,14],[25,14,19,14],[4,30,19,14],[25,30,19,14]]}[k],o={grid:[2,2,44,62],strip:[10,0,28,70],wide:[0,10,48,44]}[k];return`<svg aria-hidden="true" viewBox="-1 -1 50 72" width="${w}" height="${Math.round(w*1.44)}"><rect x="${o[0]}" y="${o[1]}" width="${o[2]}" height="${o[3]}" rx="2" fill="#f2f2f2" stroke="#cfcfcf"/>${r.map(q=>`<rect x="${q[0]}" y="${q[1]}" width="${q[2]}" height="${q[3]}" fill="currentColor"/>`).join('')}</svg>`};
const demo=()=>{const L=LAY[set.lay];paint($('demo'),1,set.lay,cast(pre.n).map(p=>p&&filt(p,pre.filter||0,512)),{...fresh(),pan:headPan()});fitTo($('demo'),$('demo').parentElement,L);
 $('openShape').innerHTML=miniShape(set.lay,46)+'<span><b></b><em style="font-style:normal"></em></span>'+icon('next',26);$('openShape').querySelector('b').textContent=L.name;$('openShape').querySelector('em').textContent=L.sub+(pre.n?`, ${pre.n} 프레임`:'');
 for(const[i,n,t]of[['oSec','timer',`${set.sec}초 뒤 촬영`],['oN','cam',`${set.n}장 찍기`],['oPose','two',`포즈: ${POSN[set.pose]||'끄기'}`]])$(i).innerHTML=icon(n,36)+t};
new ResizeObserver(()=>fitTo($('demo'),$('demo').parentElement,LAY[set.lay])).observe($('demo').parentElement);
const KEYS={sec:[[3,'3초'],[5,'5초'],[10,'10초']],n:[[4,'4장'],[6,'6장'],[8,'8장']],pose:[[0,'끄기'],[1,'혼자'],[2,'둘이'],[3,'여럿']]};
const choose=(box,key,cb)=>box.replaceChildren(...KEYS[key].map(([v,t])=>btn(t,()=>{set[key]=v;keep();choose(box,key,cb);cb?.()},set[key]===v)));
const pickOne=(t,key)=>()=>{const d=el('div',{className:'chips wrap'});choose(d,key,()=>{demo();closeSheet()});sheet(t,[d])};
$('oSec').onclick=pickOne('몇 초 뒤에 찍을까요?','sec');$('oN').onclick=pickOne('몇 장 찍을까요?','n');$('oPose').onclick=pickOne('어떤 포즈를 추천할까요?','pose');
$('gear').onclick=()=>{for(const k in KEYS)choose($('s-'+k),k,demo);sheet('설정',[$('setBox')],false,()=>$('stash').append($('setBox')))};
$('openShape').onclick=()=>{const g=el('div',{className:'three'});for(const k of['grid','strip','wide']){const b=btn('',()=>{if(k!=='grid'&&TP[pre.frame?.p]){pre=pre.filter?{filter:pre.filter}:{};say('고른 프레임은 기본 네컷에만 맞아서 하얀 프레임으로 바꿨어요.')}set.lay=k;keep();demo();closeSheet()},set.lay===k,'shape');b.innerHTML=miniShape(k,74)+`<b>${LAY[k].name}</b><span>${LAY[k].sub}</span>`;g.append(b)}
 const c=(ic,t,s,f)=>{const b=btn('',f,null,'cardb');b.innerHTML=`<span class="pl">${icon(ic,30)}</span><span><b>${t}</b>${s}</span>${icon('next',24)}`;return b};
 sheet('어떤 프레임으로 찍을까요?',[g,c('frame','프레임 디자인 고르기','무늬와 색을 미리 골라요',()=>openFrames()),c('plus','새 프레임 만들기','무늬, 색, 문구를 골라 직접 만들어요',()=>openMaker('ready'))])};
$('toReady').onclick=()=>{show('ready');demo()};$('promoMove').onclick=()=>{$('toReady').click();say('카메라로 네컷을 찍으면 꾸미기 화면 위쪽 영상 단추로 움직이는 네컷을 만들 수 있어요.',6000)};
document.querySelectorAll('[data-go]').forEach(b=>b.onclick=()=>show(b.dataset.go));
$('nav').replaceChildren(...TABS.map(([i,t,to])=>{const b=btn('',()=>({frames:openFrames,maker:()=>openMaker('home'),album:()=>openAlbum()}[to]||(()=>show('home')))());b.dataset.to=to;b.innerHTML=icon(i,34)+t;if(to==='home')b.setAttribute('aria-current','page');return b}));

/* ---------- 촬영 ---------- */
let shots=[],sel=[],stream,run=0,ac,skip,busy=false,wake;
const beep=(f,t=.12)=>{if(!ac)return;const o=ac.createOscillator(),g=ac.createGain();o.frequency.value=f;g.gain.setValueAtTime(.15,ac.currentTime);g.gain.exponentialRampToValueAtTime(.001,ac.currentTime+t);o.connect(g).connect(ac.destination);o.start();o.stop(ac.currentTime+t)};
const off=()=>{run++;clearInterval(roll);busy=false;skip=null;stream?.getTracks().forEach(t=>t.stop());stream=null;$('v').srcObject=null;wake?.release?.().catch(()=>{});wake=null};
const camera=async()=>{if(!navigator.mediaDevices?.getUserMedia)throw{name:'NotAllowedError'};const s=await navigator.mediaDevices.getUserMedia({audio:false,video:{facingMode:set.face,width:{ideal:1920},height:{ideal:1440}}});stream?.getTracks().forEach(t=>t.stop());stream=s;$('v').srcObject=s;$('fr').classList.toggle('mir',set.face==='user');await $('v').play().catch(()=>{})};
const shotLay=()=>window.duo?LAY[set.lay]:layOf(set.lay,pre.frame);
const sizeView=()=>{const L=shotLay(),b=$('view'),k=Math.min(b.clientWidth/L.cw,b.clientHeight/L.ch);$('fr').style.width=L.cw*k+'px';$('fr').style.height=L.ch*k+'px'};
new ResizeObserver(sizeView).observe($('view'));
const thumbs=()=>{};
let hold=false,left=0;const idle=()=>{$('poseT').textContent='';$('plus').disabled=true;$('soon').classList.remove('on');$('num').textContent='';$('last').style.display='none';$('shutter').textContent='촬영 시작';$('count').textContent=duo?(duo.host?`친구와 ${set.n}장을 찍어요`:'친구가 시작하면 찍혀요'):`${set.n}장을 찍어요`;$('flip').disabled=!!duo;$('shutter').disabled=!!duo&&!duo.host;$('card').style.display='none'};
/* 포즈 카드 */
let deck=[];const nextPose=()=>{const k=$('card');$('poseT').textContent='';if(!set.pose){k.style.display='none';return}if(!deck.length||deck[0][0]!==set.pose)deck=POSE.filter(p=>p[0]===set.pose).sort(()=>Math.random()-.5);const p=deck.shift(),im=p.img&&IMG.get(p.img),c=im?mk(288,288):mk(300,224);im?c.getContext('2d').drawImage(im,0,0,288,288):pose(c.getContext('2d'),300,224,p);k.replaceChildren(c);$('poseT').textContent=p[1];k.style.display='block'};
const camErr=e=>say(e?.name==='NotFoundError'||e?.name==='OverconstrainedError'?'카메라를 찾지 못했어요. 앨범에서 사진을 골라도 돼요.':'카메라를 쓸 수 없어요. Safari에서 열고 카메라를 허용한 뒤 다시 눌러 주세요. 앨범에서 사진을 골라도 돼요.',9000);
$('start').onclick=async()=>{const b=$('start');b.disabled=true;try{ac??=new(window.AudioContext||window.webkitAudioContext)();ac.resume?.()}catch{}
 try{await camera();shots=[];sel=[];deco=null;duoView(null);thumbs();idle();show('shoot');sizeView();try{wake=await navigator.wakeLock?.request('screen')}catch{}soon()}catch(e){off();camErr(e)}b.disabled=false};
/* 화면에 보이는 그대로 잘라 담기. r: 가로/세로 비율 */
const grab=(v,r,mir,max)=>{const W=v.videoWidth,H=v.videoHeight;if(!W)return null;let w=W,h=W/r;if(h>H){h=H;w=H*r}const c=mk(Math.min(w,max),Math.min(w,max)/r),x=c.getContext('2d');if(mir){x.translate(c.width,0);x.scale(-1,1)}x.drawImage(v,(W-w)/2,(H-h)/2,w,h,0,0,c.width,c.height);return c};
const ratio=()=>shotLay().cw/shotLay().ch,snap=()=>grab($('v'),ratio(),set.face==='user',1600);
/* 움직이는 네컷용: 찍기 직전 3초를 작은 그림으로 모아 둠 */
let roll=0,clip=[];const FPS=7;
const mini=()=>{const r=ratio(),w=Math.sqrt(70000*r);if(!duo)return grab($('v'),r,set.face==='user',w);const h=halfRatio(),z=r>1?w/2:w,m=grab($('v'),h,set.face==='user',z),o=grab($('v2'),h,duo.mir,z);return m&&o?join(m,o,w):null};
const film=()=>{clip=[];clearInterval(roll);roll=setInterval(()=>{const c=mini();if(c){clip.push(c);if(clip.length>FPS*3)clip.shift()}},1000/FPS)};
const flash=c=>{beep(1400,.25);shots.push(c);$('flash').animate([{opacity:.95},{opacity:0}],{duration:350});const l=$('last');l.width=c.width;l.height=c.height;l.getContext('2d').drawImage(c,0,0);l.style.display='block';thumbs()};
const wait=(ms,canSkip)=>new Promise(r=>{const t=setTimeout(r,ms);if(canSkip)skip=()=>{clearTimeout(t);r('skip')}});
const paused=async me=>{while(hold&&me===run)await wait(150)};
/* 곧 시작한다고 알려 주고 바로 카운트다운 */
const soon=async()=>{const me=++run;busy=true;$('soon').classList.add('on');$('shutter').disabled=true;await wait(1700);await paused(me);if(me!==run)return;$('soon').classList.remove('on');$('shutter').disabled=false;go()};
$('plus').onclick=()=>{left=Math.min(30,left+3);$('num').textContent=left};
const go=async()=>{const me=++run;busy=true;$('flip').disabled=true;$('plus').disabled=false;$('shutter').textContent='바로 촬영';
 while(shots.length<set.n){$('count').textContent=`${shots.length+1} / ${set.n}`;$('last').style.display='none';nextPose();film();
  for(left=set.sec;left>0;left--){$('num').textContent=left;beep(left<4?880:560);const q=await wait(1000,true);await paused(me);if(me!==run)return;if(q)break}
  skip=null;$('num').textContent='';$('poseT').textContent='';clearInterval(roll);const c=snap();if(!c){say('카메라 화면이 아직 준비되지 않았어요. 다시 눌러 주세요.');busy=false;idle();return}
  c.clip=clip;flash(c);await wait(1100);if(me!==run)return}
 off();toPick()};
$('shutter').onclick=()=>duo?busy||duoGo():busy?skip?.():go();
$('flip').onclick=async()=>{const o=set.face;set.face=o==='user'?'environment':'user';stream?.getTracks().forEach(t=>t.stop());try{await camera();keep()}catch{set.face=o;say('다른 카메라로 바꾸지 못했어요.');camera().catch(camErr)}};
$('quit').onclick=()=>{hold=true;const out=f=>()=>{hold=false;off();unlink();f()};confirmBox('촬영을 그만할까요?',shots.length?'지금 나가면 찍은 사진이 사라져요.':'',[['계속 찍기',null,true],...(shots.length>=4?[[`찍은 ${shots.length}장으로 만들기`,out(()=>toPick())]]:[]),['나가기',out(()=>{shots=[];show('home')})]],()=>{hold=false})};
document.addEventListener('visibilitychange',()=>{if(document.hidden&&$('shoot').classList.contains('on')){hold=false;off();unlink();shots.length?toPick():show('home')}});
/* 리모컨: 키보드처럼 신호를 보내는 제품만 웹에서 받을 수 있음 */
addEventListener('keydown',e=>{if(!$('shoot').classList.contains('on')||e.repeat||$('sheet').classList.contains('on')||e.metaKey||e.ctrlKey||/^(Tab|Shift|Escape|Alt)$/.test(e.key)||(e.target.tagName==='BUTTON'&&e.target.id!=='shutter'&&e.target.closest('#shoot')))return;e.preventDefault();if(!$('shutter').disabled)$('shutter').click()});
/* ---------- 고르기 ---------- */
const load=f=>new Promise(r=>{const u=URL.createObjectURL(f),i=new Image();i.onload=()=>{const k=Math.min(1,2000/Math.max(i.naturalWidth,i.naturalHeight)),c=mk(i.naturalWidth*k,i.naturalHeight*k);c.getContext('2d').drawImage(i,0,0,c.width,c.height);URL.revokeObjectURL(u);r(c)};i.onerror=()=>{URL.revokeObjectURL(u);r(null)};i.src=u});
const addFiles=async(inp,reset)=>{const fs=[...inp.files].slice(0,12);inp.value='';if(!fs.length)return;if(reset){shots=[];sel=[];deco=null}let bad=0;for(const f of fs){const c=await load(f);c?shots.push(c):bad++}if(bad)say(`${bad}장은 열지 못했어요.`);if(shots.length)toPick()};
$('files').onchange=e=>addFiles(e.target,true);
const drawPick=()=>{const L=LAY[set.lay],n=4-sel.length;$('pickT').textContent=n?shots.length<4?`사진이 ${4-shots.length}장 더 필요해요`:`${n}장 더 골라 주세요 (${sel.length}/4)`:'사진 선택 (4/4)';$('toDeco').disabled=!!n;
 paint($('pvc'),.6,set.lay,sel.map(i=>shots[i]),deco?{...deco,pan:[],st:[]}:fresh(),-1);fitTo($('pvc'),$('pvb'),L);const keepAt=$('shots').scrollLeft;
 const add=el('label',{className:'btn'});add.innerHTML=icon('plus',32)+'사진 더 넣기';const inp=el('input',{type:'file',id:'more',accept:'image/*',multiple:true});inp.onchange=()=>addFiles(inp);add.append(inp);
 $('shots').replaceChildren(...shots.map((s,i)=>{const b=el('button'),c=mk(300,300*L.ch/L.cw),[k,sx,sy]=slack(s,L),q=300/L.cw,m=sel.indexOf(i);c.getContext('2d').drawImage(s,-sx*q/2,-sy*q/2,s.width*k*q,s.height*k*q);b.append(c);b.setAttribute('aria-label',`사진 ${i+1}`);b.setAttribute('aria-pressed',m>=0);if(m>=0){b.className='sel';b.append(el('b',{textContent:m+1}))}
  b.onclick=()=>{m>=0?sel.splice(m,1):sel.length<4?sel.push(i):say('네 장을 다 골랐어요. 바꾸려면 고른 사진을 먼저 눌러 빼 주세요.');drawPick()};return b}),add);$('shots').scrollLeft=keepAt};
new ResizeObserver(()=>fitTo($('pvc'),$('pvb'),LAY[set.lay])).observe($('pvb'));
const toPick=()=>{if(!sel.length&&shots.length>=4)sel=[0,1,2,3];else if(shots.length<4)sel=shots.map((_,i)=>i);show('pick');drawPick()};
const wipe=()=>{shots=[];sel=[];deco=null;curId=null;imgs=[];ik='';show('home')};
$('again').onclick=()=>confirmBox('처음으로 갈까요?','지금 사진은 사라져요.',[['계속 고르기',null,true],['처음으로',wipe]]);
/* ---------- 꾸미기 ---------- */
let deco=null,hist=[],cur=-1,tab='frame',grp='전체',pgrp='stripe',sgrp='추천',mine=[],imgs=[],ik='',curId=null,url='';
const pics=()=>{const k=sel.join()+'|'+deco.filter;if(k!==ik){ik=k;imgs=sel.map(i=>filt(shots[i],deco.filter,900))}return imgs};
const fit=()=>{const s=$('stage'),L=LAY[set.lay],k=Math.min((s.clientWidth-32)/L.w,(s.clientHeight-(tab==='stick'||deco?.st[cur]?(innerHeight<760?60:78):(innerHeight<760?16:30)))/L.h);$('cv').style.width=L.w*k+'px';$('cv').style.height=L.h*k+'px'};
new ResizeObserver(fit).observe($('stage'));
let raf=0;const draw=()=>{raf||=requestAnimationFrame(()=>{raf=0;if(!deco)return;paint($('cv'),1,set.lay,pics(),deco,cur);fit();$('tools').style.display=deco.st[cur]?'flex':'none';$('undo').disabled=!hist.length})};
const mark=()=>{hist.push(JSON.stringify(deco));if(hist.length>40)hist.shift()};
$('undo').onclick=()=>{if(!hist.length)return;deco=JSON.parse(hist.pop());cur=-1;draw();opts()};
$('toDeco').onclick=()=>{const k=sel.join();if(!deco||deco.key!==k){deco=deco?{...deco,key:k,pan:[]}:{...fresh(),key:k};hist=[]}cur=-1;ik='';curId=null;opts();show('deco');draw()};
$('back').onclick=toPick;$('decoHome').onclick=()=>confirmBox('처음으로 갈까요?','저장하지 않은 네컷은 사라져요.',[['계속 꾸미기',null,true],['처음으로',wipe]]);
const add=s=>{mark();const L=LAY[set.lay],n=deco.st.length;deco.st.push({x:L.w/2+(n%3-1)*60,y:L.h*.3+(n%5)*70,s:L.w>700?2.6:1.8,r:0,...s});cur=deco.st.length-1;draw()};
const sw=(n,on,f,c)=>{const b=el('button');if(c)b.append(c);b.append(el('span',{textContent:n}));if(on!=null)b.setAttribute('aria-pressed',on);b.onclick=f;return b};
const same=(a,b)=>a.p===b.p&&a.a===b.a&&a.b===b.b&&a.img===b.img&&a.cor===b.cor&&a.id===b.id;
/* 프레임 갈래 */
const CATS=[['전체','전체'],['내','내 프레임'],...['크리스마스','기본','여름','커플','친구','봄가을','겨울','축하','캐릭터','특별','무늬'].map(t=>[t,t])];
const PLAIN=FRAMES.filter(f=>f.g==='plain'),SPEC=FRAMES.filter(f=>f.g==='sp');
const asF=f=>f.f?{n:f.n,frame:{...f.f,id:f.id},shape:SHAPE[f.shape]?f.shape:'rect',cap:f.cap==='바다네컷'?'':f.cap||'',id:f.id,tag:'내 프레임'}:{n:f.n,frame:{p:f.p,a:f.a,b:f.b,ink:f.ink,cor:f.cor},shape:f.shape,cap:f.cap,tag:f.tag||(f.g==='sp'?'특별':f.g==='plain'?'기본':PAT[f.g]?.[0])};
const listOf=g=>(g==='전체'?[...PLAIN.slice(0,2),...THEMES,...SPEC,...PLAIN.slice(2)]:g==='내'?mine:g==='특별'?[...THEMES.filter(f=>f.tag===g),...SPEC]:g==='무늬'?FRAMES.filter(f=>f.g===pgrp):[...(g==='기본'?PLAIN:[]),...THEMES.filter(f=>f.tag===g)]).map(asF);
const patChips=cb=>chipsOf(Object.entries(PAT).filter(([k])=>k!=='plain').map(([k,v])=>[k,v[0]]),pgrp,k=>{pgrp=k;cb()});
const round=f=>{const c=mk(172,172),x=c.getContext('2d');x.scale(.6,.6);const t=TP[f.p];if(t){const g=tplImg(f.p);x.fillStyle='#dfe3e8';x.fillRect(0,0,287,287);if(g)x.drawImage(g,t.z[0],t.z[1],t.z[2],t.z[2],0,0,287,287);return c}ground(x,287,287,f);XM[f.p]?.sw(x,287);return c};
const useF=(d,q)=>{d.frame={...q.frame};d.shape=q.shape||(d.cap||d.shape!=='rect'?d.shape:'rect');d.cap=q.cap??set.cap;return d};
const stick=(k,z=132)=>{const c=mk(z,z),x=c.getContext('2d');x.translate(z/2,z/2);x.scale(z/116,z/116);ST[k](x);return c};
const field=(t,i)=>{const l=el('label');l.append(t,i);return l};
const opts=()=>{$('tabs').replaceChildren(...[['frame','프레임'],['stick','스티커'],['filter','필터']].map(([k,t])=>btn(t,()=>{tab=k;opts();fit()},tab===k)));const o=$('opts');o.replaceChildren();o.scrollTop=0;
 if(tab==='frame'){o.append(chipsOf([...CATS.slice(0,2),['칸','칸 모양'],['글','문구와 로고'],...CATS.slice(2)],grp,k=>{grp=k;opts()}));
  if((grp==='칸'||grp==='글')&&tpOf(set.lay,deco.frame))return void o.append(el('p',{style:'padding:8px 4px',textContent:grp==='칸'?'이 프레임은 그림에 맞춰 칸 모양이 정해져 있어요.':'이 프레임은 문구가 그림 안에 있어요. 글자를 더 넣고 싶으면 스티커의 글자 쓰기를 눌러 주세요.'}));
  if(grp==='칸'){const g=el('div',{className:'rail sw sq'});Object.entries(SHAPE).forEach(([k,[n,f]])=>{const c=mk(140,140),x=c.getContext('2d');x.fillStyle='#111';x.fill(f(x,10,10,120,120));g.append(sw(n,deco.shape===k,()=>{mark();deco.shape=k;draw();opts()},c))});return void o.append(g)}
  if(grp==='글'){const a=el('input',{type:'text',id:'cap',maxLength:24,value:deco.cap,placeholder:'비워 두면 Ruby Frame 로고가 나와요'});a.onfocus=mark;a.oninput=()=>{deco.cap=a.value.trim();set.cap=deco.cap;keep();draw();const lb=r.lastChild;lb.disabled=!!deco.cap;lb.setAttribute('aria-pressed',deco.logo&&!deco.cap)};const d=el('div',{className:'field'}),r=el('div',{className:'chips'});
   r.append(btn('날짜 넣기',()=>{mark();deco.date=!deco.date;draw();opts()},deco.date),btn('로고 넣기',()=>{mark();deco.logo=set.logo=!deco.logo;keep();draw();opts()},deco.logo&&!deco.cap));r.lastChild.disabled=!!deco.cap;d.append(field('아래쪽 문구',a),r);return void o.append(d)}
  if(grp==='무늬')o.append(patChips(opts));const g=el('div',{className:'rail sw'});listOf(grp).filter(q=>set.lay==='grid'||!TP[q.frame.p]).forEach(q=>g.append(sw(q.n,same(q.frame,deco.frame),()=>{mark();useF(deco,q);draw();const at=$('opts').querySelector('.rail').scrollLeft;opts();$('opts').querySelector('.rail').scrollLeft=at},round(q.frame))));
  const plus=el('canvas',{width:172,height:172}),px=plus.getContext('2d');px.fillStyle='#efefef';px.fillRect(0,0,172,172);px.strokeStyle='#111';px.lineWidth=7;px.lineCap='round';px.beginPath();px.moveTo(86,56);px.lineTo(86,116);px.moveTo(56,86);px.lineTo(116,86);px.stroke();const nb=sw('새로 만들기',null,()=>openMaker('deco'),plus);grp==='내'?g.prepend(nb):g.append(nb);o.append(g)}
 if(tab==='filter'){const g=el('div',{className:'rail sw fi'});FI.forEach(([n],i)=>{const s=shots[sel[0]],m=Math.min(s.width,s.height),t=mk(208,208);t.getContext('2d').drawImage(s,(s.width-m)/2,(s.height-m)/2,m,m,0,0,208,208);g.append(sw(n,deco.filter===i,()=>{mark();deco.filter=i;draw();opts()},filt(t,i,208)))});o.append(g)}
 if(tab==='stick'){o.append(chipsOf([['최근','최근'],...Object.keys(SG).map(k=>[k,k]),['글자','글자 쓰기']],sgrp,k=>{sgrp=k;opts()}));
  if(sgrp==='글자'){const t=el('input',{type:'text',id:'txt',maxLength:20,placeholder:'예: 우리 오늘 최고'}),r=el('div',{className:'chips'}),d=el('div',{className:'field'});[['검정','#111111'],['하양','#ffffff'],['루비','#c8102e'],['노랑','#ffc400'],['파랑','#1277c9']].forEach(([n,c])=>r.append(btn(n+' 글자',()=>{const v=t.value.trim();if(!v)return say('넣을 글자를 먼저 적어 주세요.');add({t:v,c})})));d.append(field('사진 위에 올릴 글자',t),r);return void o.append(d)}
  const l=sgrp==='최근'?set.recent.filter(k=>ST[k]):SG[sgrp];if(!l.length)return void o.append(el('p',{textContent:'붙인 스티커가 여기에 모여요.'}));const g=el('div',{className:'st'});l.forEach(k=>{const b=btn('',()=>{recent(k);add({k})});b.setAttribute('aria-label',k);b.append(stick(k));g.append(b)});o.append(g)}};
/* ---------- 프레임 탭 ---------- */
let seg='프레임',fg='전체';
const mini4=q=>{const c=mk(1,1);c.className='mini';paint(c,.28,'grid',cast(q.n),{...fresh(),frame:q.frame,shape:q.shape||'rect',cap:q.cap||'',date:false,filter:0},-1);return c};
const drawFrames=()=>{$('seg').replaceChildren(...['프레임','스티커','필터'].map(t=>btn(t,()=>{seg=t;drawFrames()},seg===t)));const l=$('flist'),fc=$('fchips');l.className='list navpad'+(seg==='스티커'?' stk':seg==='필터'?' one':'');l.replaceChildren();l.scrollTop=0;fc.replaceChildren();$('toMaker').style.display=seg==='프레임'?'':'none';fc.parentElement.querySelectorAll('.chips:not(#fchips)').forEach(n=>n.remove());fc.style.display='none';
 if(seg==='프레임'){fc.after(chipsOf(CATS,fg,k=>{fg=k;drawFrames()}));if(fg==='무늬')fc.parentElement.append(patChips(drawFrames));const a=listOf(fg);if(!a.length)l.append(el('p',{textContent:'직접 만든 프레임이 여기에 모여요.',style:'grid-column:1/-1'}));
  a.forEach(q=>{const b=sw(q.n,null,()=>{const use=()=>{if(TP[q.frame.p]&&set.lay!=='grid'){set.lay='grid';keep()}pre={frame:q.frame,n:q.n,...(pre.filter?{filter:pre.filter}:{})};if(q.shape)pre.shape=q.shape;if(q.cap!=null)pre.cap=q.cap;show('ready');demo()};q.id?confirmBox(q.n,'',[['이 프레임으로 찍기',use,true],['지우기',async()=>{try{await db('readwrite',s=>s.delete(q.id),'f');if(pre.n===q.n)pre={};await getMine();drawFrames();say('내 프레임에서 지웠어요.')}catch{say('지우지 못했어요.')}}],['닫기']]):use()},mini4(q));b.append(el('small',{textContent:q.tag}));l.append(b)})}
 if(seg==='스티커')Object.keys(ST).forEach(k=>l.append(sw(k,null,()=>{recent(k);say(`꾸미기 화면의 최근 스티커에 "${k}"를 넣어 두었어요.`)},stick(k,176))));
 if(seg==='필터')FI.forEach(([n],i)=>l.append(sw(n,(pre.filter||0)===i,()=>{pre={...pre,filter:i};drawFrames();say(i?`다음 네컷은 "${n}" 필터로 시작해요.`:'다음 네컷은 필터 없이 시작해요.')},people[3]?filt(people[3],i,400):mk(1,1))))};
const openFrames=()=>{show('frames');drawFrames()};$('toMaker').onclick=()=>openMaker('frames');
/* ---------- 프레임 만들기 ---------- */
let M=null,mFrom='home';
const drawM=()=>{if(!M)return;const L=LAY[set.lay];paint($('mcv'),.7,set.lay,mFrom==='deco'?pics():people,{...M,pan:mFrom==='deco'?[]:headPan(),st:[]},-1);fitTo($('mcv'),{clientWidth:$('mst').clientWidth-48,clientHeight:$('mst').clientHeight-48},L)};
new ResizeObserver(drawM).observe($('mst'));
const openMaker=from=>{mFrom=from;const b=from==='deco'?deco:fresh();M={...b,frame:{...b.frame,id:undefined}};if(SPE[M.frame.p]||TP[M.frame.p])M.frame={p:'plain',a:'#ffffff',b:'#f0a3ae',ink:'#111111'};if(from!=='deco'){M.frame={p:'row',a:'#ffffff',b:'#e0566b',ink:'#8c0f25'};M.shape='round';M.cap='오늘도 신나게'}show('maker');drawMk();$('mk').scrollTop=0;drawM()};
const drawMk=()=>{const f=M.frame,o=$('mk'),put=(k,v)=>{const q={...M.frame,[k]:v};if(k==='a'&&Math.abs(lum(v)-lum(q.ink||'#111111'))<.25)q.ink=lum(v)>.4?'#111111':'#ffffff';M.frame=q;drawM()},ch=(k,v)=>{put(k,v);drawMk();if(M.frame.img&&(k==='a'||k==='b'))say('배경 사진에 가려져 있어요. 색을 보려면 배경 사진을 빼 주세요.',2600)},at=o.scrollTop;o.replaceChildren();
 const part=(t,n,w)=>{const d=el('div',{className:w?'w':''});d.append(el('p',{textContent:t,className:'t'}),n);o.append(d)},tiles=c=>el('div',{className:'tiles '+(c||'')});
 const pats=[],tint=()=>pats.forEach(([x,k])=>ground(x,180,180,{p:k,a:M.frame.a,b:M.frame.b}));const r1=tiles();Object.entries(PAT).forEach(([k,v])=>{const c=mk(108,108),x=c.getContext('2d');x.scale(.6,.6);ground(x,180,180,{p:k,a:f.a,b:f.b});pats.push([x,k]);const b=btn('',()=>{M.frame={...M.frame,p:k,img:undefined};drawM();drawMk()},!f.img&&f.p===k);b.setAttribute('aria-label',v[0]);b.append(c);r1.append(b)});part('무늬',r1);
 const r2=tiles();Object.entries(SHAPE).forEach(([k,[n,g]])=>{const c=mk(108,108),x=c.getContext('2d');x.fillStyle='#111';x.fill(g(x,24,20,60,68));const b=btn('',()=>{M.shape=k;drawM();drawMk()},M.shape===k);b.setAttribute('aria-label',n);b.append(c);r2.append(b)});part('칸 모양',r2);
 const cols=(k,l)=>{const r=tiles('c'),v=(f[k]||'#ffffff').toLowerCase();l.forEach(c=>{const b=btn('',()=>ch(k,c),v===c);b.style.background=c;b.setAttribute('aria-label','색 '+c);r.append(b)});const w=el('label'),i=el('input',{type:'color',id:'c-'+k,value:v});i.setAttribute('aria-label','다른 색 고르기');/* 색 고르는 창이 열린 동안 입력칸을 새로 만들면 창이 닫히므로 화면만 고친다 */i.oninput=i.onchange=()=>{put(k,i.value);r.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',false));w.setAttribute('aria-pressed',true);tint()};w.setAttribute('aria-pressed',!l.includes(v));w.style.background='conic-gradient(#ff5a5a,#ffd93b,#5ad17a,#4aa8ff,#b46bff,#ff5a5a)';w.append(i);r.append(w);return r};
 part('바탕색',cols('a',['#ffffff','#111111','#ffe7b0','#ffdfe8','#cdeefb']));part('무늬색',cols('b',['#e0566b','#07457f','#ff8a7d','#a7e0a0','#b6a2ea']));part('글자색',cols('ink',['#111111','#ffffff','#8c0f25','#07457f','#5a3c00']));
 const nm=el('input',{type:'text',id:'mname',maxLength:12,value:M.name||'',placeholder:'예: 우리집 프레임'});nm.oninput=()=>M.name=nm.value;part('프레임 이름',nm);
 const c=el('input',{type:'text',id:'mcap',maxLength:24,value:M.cap,placeholder:'비워 두면 Ruby Frame 로고가 나와요'});c.oninput=()=>{M.cap=c.value.trim();drawM()};part('문구',c,1);
 const two=el('div',{className:'two w'}),l=el('label',{className:'btn big'}),i=el('input',{type:'file',id:'bgfile',accept:'image/*'});l.innerHTML=icon('album',28)+(f.img?'배경 사진 바꾸기':'내 사진을 배경으로');i.onchange=async()=>{const c=i.files[0]&&await load(i.files[0]);if(!c)return say('사진을 열지 못했어요.');const k=Math.min(1,1200/Math.max(c.width,c.height)),s=mk(c.width*k,c.height*k);s.getContext('2d').drawImage(c,0,0,s.width,s.height);const u=s.toDataURL('image/jpeg',.82);await ready(u);ch('img',u)};l.append(i);
 const cb=btn('',()=>{const g=el('div',{className:'st',style:'grid:none/repeat(auto-fill,minmax(84px,1fr));grid-auto-rows:74px'});g.append(btn('없음',()=>{closeSheet();ch('cor',undefined)}));Object.keys(ST).filter(k=>!WORD[k]).forEach(k=>{const b=btn('',()=>{closeSheet();ch('cor',k)});b.setAttribute('aria-label',k);b.append(stick(k));g.append(b)});sheet('문구 양옆에 넣을 그림',[g])},null,'big');cb.innerHTML=icon('make',28)+(f.cor?`양옆 그림: ${f.cor}`:'양옆 그림 넣기');two.append(l,cb);if(f.img)two.append(btn('배경 사진 빼기',()=>ch('img',undefined),null,'big'));o.append(two);o.scrollTop=at};
$('mBack').onclick=()=>{const b=mFrom;M=null;b==='deco'?(show('deco'),draw()):b==='frames'?openFrames():(show(b),b==='ready'&&demo())};
$('mSave').onclick=async()=>{if(!M||$('mSave').disabled)return;$('mSave').disabled=true;try{await saveM()}finally{$('mSave').disabled=false}};
const saveM=async()=>{const q={id:Date.now(),n:(M.name||'').trim()||`내 프레임 ${mine.length+1}`,f:{...M.frame,id:undefined},shape:M.shape,cap:M.cap};try{await db('readwrite',s=>s.put(q),'f');await getMine()}catch{return say('프레임을 저장하지 못했어요.')}
 if(mFrom==='deco'){mark();useF(deco,asF(q));grp='내';M=null;show('deco');opts();draw()}else{pre={frame:asF(q).frame,shape:q.shape,cap:q.cap,n:q.n,...(pre.filter?{filter:pre.filter}:{})};const b=mFrom;M=null;if(b==='ready'){show('ready');demo()}else{seg='프레임';fg='내';openFrames()}}say('내 프레임에 저장했어요.',2400)};
/* ---------- 끌기, 돌리기 ---------- */
const pt=e=>{const b=$('cv').getBoundingClientRect(),L=LAY[set.lay];return[(e.clientX-b.left)*L.w/b.width,(e.clientY-b.top)*L.h/b.height]};
const ps=new Map();let act=null;const pinch=()=>{const[a,b]=[...ps.values()];return[Math.hypot(b[0]-a[0],b[1]-a[1]),Math.atan2(b[1]-a[1],b[0]-a[0])]};
$('cv').onpointerdown=e=>{e.preventDefault();$('cv').setPointerCapture(e.pointerId);const p=pt(e);ps.set(e.pointerId,p);
 if(ps.size===2&&deco.st[cur]){const s=deco.st[cur];if(!act?.moved)mark();act={two:pinch(),s0:s.s,r0:s.r,moved:true};return}
 if(ps.size>1)return;let h=-1;deco.st.forEach((s,i)=>{const dx=p[0]-s.x,dy=p[1]-s.y,c=Math.cos(-s.r),q=Math.sin(-s.r),u=(dx*c-dy*q)/s.s,v=(dx*q+dy*c)/s.s;if(Math.abs(u)<(s.t?s.t.length*30:54)&&Math.abs(v)<(s.t?42:54))h=i});cur=h;
 if(h>=0){const s=deco.st[h];act={s,dx:s.x-p[0],dy:s.y-p[1]}}else{const L=layOf(set.lay,deco.frame),i=L.cells.findIndex(([a,b])=>p[0]>=a&&p[0]<=a+L.cw&&p[1]>=b&&p[1]<=b+L.ch);act=i<0?null:{i,p,o:deco.pan[i]||[.5,.5]}}draw()};
$('cv').onpointermove=e=>{if(!ps.has(e.pointerId)||!act)return;const p=pt(e);ps.set(e.pointerId,p);const L=layOf(set.lay,deco.frame);
 if(act.two){if(ps.size<2)return;const[d,a]=pinch(),s=deco.st[cur];s.s=Math.min(12,Math.max(.5,act.s0*d/act.two[0]));s.r=act.r0+a-act.two[1];return draw()}
 if(act.s){if(!act.moved){mark();act.moved=true}act.s.x=Math.min(L.w,Math.max(0,p[0]+act.dx));act.s.y=Math.min(L.h,Math.max(0,p[1]+act.dy))}
 else{const[,sx,sy]=slack(pics()[act.i],L);if(sx<2&&sy<2)return;if(!act.moved){mark();act.moved=true}const lim=v=>Math.min(1,Math.max(0,v));deco.pan[act.i]=[sx<2?.5:lim(act.o[0]-(p[0]-act.p[0])/sx),sy<2?.5:lim(act.o[1]-(p[1]-act.p[1])/sy)]}draw()};
$('cv').onpointerup=$('cv').onpointercancel=e=>{ps.delete(e.pointerId);act=null};
$('tools').onclick=e=>{const t=e.target.dataset.t,s=deco.st[cur];if(!t||!s)return;mark();if(t==='small')s.s=Math.max(.5,s.s/1.2);if(t==='big')s.s=Math.min(12,s.s*1.2);if(t==='left')s.r-=Math.PI/12;if(t==='right')s.r+=Math.PI/12;if(t==='del'){deco.st.splice(cur,1);cur=-1}draw()};
/* ---------- 보관함 (이 기기에만) ---------- */
const db=(mode,f,st='p')=>new Promise((ok,no)=>{let r;try{r=indexedDB.open('necut',2)}catch(e){return no(e)}r.onupgradeneeded=()=>{for(const n of['p','f'])if(!r.result.objectStoreNames.contains(n))r.result.createObjectStore(n,{keyPath:'id'})};r.onerror=()=>no(r.error);r.onsuccess=()=>{const t=r.result.transaction(st,mode),q=f(t.objectStore(st));t.oncomplete=()=>{r.result.close();ok(q.result)};t.onerror=t.onabort=()=>{r.result.close();no(t.error)}}});
const getMine=async()=>{const a=await db('readonly',s=>s.getAll(),'f');for(const m of a)await ready(m.f.img).catch(()=>{});mine=a.reverse()};getMine().catch(()=>{});
let blob=null,vid=null,vurl='',resLay='grid';
/* Claude 화면 안인지, 홈 화면에 설치한 앱인지 */
const inClaude=!!window.claude||window.top!==window,shareable=f=>{try{return!inClaude&&navigator.canShare?.({files:[f]})}catch{return false}};
const face=v=>{const on=v&&vid;$('res').style.display=on?'none':'';$('mov').style.display=on?'':'none';on?$('mov').play().catch(()=>{}):$('mov').pause();$('see').textContent=on?'사진으로 보기':'영상으로 보기';$('see').style.display=vid?'':'none';$('save').textContent=on?'영상 저장':'사진 저장';$('tip').textContent=on?'':'사진을 길게 눌러 "사진 앱에 저장"을 골라도 돼요.'};
const setVid=v=>{vid=v||null;URL.revokeObjectURL(vurl);vurl=vid?URL.createObjectURL(vid):'';if(vid)$('mov').src=vurl;else $('mov').removeAttribute('src')};
const canMove=()=>!!deco&&sel.length===4&&sel.every(i=>shots[i]?.clip?.length>3)&&'MediaRecorder'in window&&!!HTMLCanvasElement.prototype.captureStream;
const result=(b,lay,canEdit,v)=>{blob=b;resLay=lay;URL.revokeObjectURL(url);url=URL.createObjectURL(b);$('res').src=url;setVid(v);face(false);const on=(i,t)=>$(i).style.display=t?'':'none';on('edit',canEdit);on('move',canEdit&&canMove());on('print',!inClaude);on('del',curId);on('qr',!got);on('story',true);show('done')};
const isVid=()=>$('mov').style.display!=='none';
$('see').onclick=()=>face(!isVid());
/* 움직이는 네컷: 네 칸이 함께 움직이는 약 6초 영상 */
$('move').onclick=async()=>{const b=$('move');b.disabled=true;b.textContent='만드는 중 0%';let t=0;try{
 const S={strip:.8,grid:.6,wide:.5}[set.lay],cs=sel.map(i=>shots[i].clip.map(c=>filt(c,deco.filter,c.width))),N=Math.max(...cs.map(c=>c.length)),c=mk(1,1),fr=i=>paint(c,S,set.lay,cs.map(a=>a[Math.floor(i%N*a.length/N)]),deco,-1);fr(0);
 const type=['video/mp4;codecs=avc1.42E01F','video/mp4','video/webm'].find(m=>MediaRecorder.isTypeSupported(m)),r=new MediaRecorder(c.captureStream(FPS*2),{mimeType:type,videoBitsPerSecond:5e6}),part=[];r.ondataavailable=e=>e.data.size&&part.push(e.data);
 const end=new Promise((ok,no)=>{r.onstop=ok;r.onerror=no});r.start();let i=0;await new Promise(ok=>{t=setInterval(()=>{i++;fr(i);b.textContent=`만드는 중 ${Math.min(99,Math.round(i/N*50))}%`;if(i>=N*2)ok()},1000/FPS)});clearInterval(t);r.stop();await end;
 const v=new Blob(part,{type:type.split(';')[0]});if(!v.size)throw 0;setVid(v);face(true);if(curId)db('readwrite',s=>s.put({id:curId,blob,lay:resLay,vid:v})).catch(()=>{})}catch{clearInterval(t);say('영상을 만들지 못했어요. 다시 눌러 주세요.')}b.disabled=false;b.textContent='움직이는 네컷 만들기'};
const make=async()=>{const b=$('finish');b.disabled=true;let good=false;say('만드는 중이에요.',9000);await new Promise(r=>setTimeout(r,30));
 try{const c=mk(1,1),full=sel.map(i=>filt(shots[i],deco.filter,1700));paint(c,2,set.lay,full,deco,-1);const out=await new Promise(r=>c.toBlob(r,'image/jpeg',.93));c.width=c.height=1;if(!out)throw 0;
  const old=curId;curId=old||Date.now();try{await db('readwrite',s=>s.put({id:curId,blob:out,lay:set.lay}))}catch{curId=null;say('보관함에는 넣지 못했어요. 사진 저장을 꼭 눌러 주세요.')}$('msg').style.display='none';result(out,set.lay,true);good=true}catch{say('사진을 만들지 못했어요. 다시 눌러 주세요.')}b.disabled=false;return good};
$('finish').onclick=async()=>{if(await make())$('save').click()};$('dQr').onclick=async()=>{if(await make())$('qr').click()};
$('dPrint').onclick=async()=>{if(await make())$('print').click()};$('dMove').onclick=async()=>{if(!canMove())return say('움직이는 네컷은 이 앱의 카메라로 찍은 사진으로만 만들 수 있어요.');if(await make())$('move').click()};if(inClaude)$('dPrint').style.display='none';
const saveAs=async(data,mv,tail='')=>{const d=new Date(curId||Date.now()),name=`rubyframe-${d.getFullYear()}${String(d.getMonth()+1).padStart(2,'0')}${String(d.getDate()).padStart(2,'0')}-${String(d.getTime()).slice(-5)}${tail}.${mv?vid.type.includes('mp4')?'mp4':'webm':'jpg'}`,f=new File([data],name,{type:data.type});
 try{if(shareable(f))return void await navigator.share({files:[f]});
  if(inClaude){const dl=await Promise.race([window.claude?.use('downloads')??null,new Promise(r=>setTimeout(r,4000,null))]);if(!dl)return say('여기서는 바로 저장할 수 없어요. 사진을 길게 눌러 저장해 주세요.');await dl.save({filename:name,data});return say('저장했어요.')}
  const a=el('a',{href:mv?vurl:data===blob?url:URL.createObjectURL(data),download:name});a.click();say('저장했어요.')}catch(e){if(e?.name==='NotAllowedError')say('사진 저장을 한 번 더 눌러 주세요.');else if(e?.name!=='AbortError')say('저장하지 못했어요. 사진을 길게 눌러 저장해 주세요.')}};
$('save').onclick=()=>isVid()?saveAs(vid,true):saveAs(blob,false);
/* 공유용: 인스타그램 스토리 크기(1080x1920) 가운데에 네컷을 올린 사진 */
$('story').onclick=async()=>{const b=$('story');b.disabled=true;try{const i=new Image();i.src=url;await i.decode();const c=mk(1080,1920),x=c.getContext('2d');x.fillStyle='#f1f1f1';x.fillRect(0,0,1080,1920);const k=Math.min(900/i.width,1500/i.height),w=i.width*k,h=i.height*k;x.save();x.shadowColor='#0003';x.shadowBlur=50;x.shadowOffsetY=16;x.drawImage(i,(1080-w)/2,(1920-h)/2,w,h);x.restore();const o=await new Promise(r=>c.toBlob(r,'image/jpeg',.92));if(!o)throw 0;await saveAs(o,false,'-share')}catch{say('공유용 사진을 만들지 못했어요.')}b.disabled=false};
const doPrint=async two=>{const i=new Image();i.src=url;await i.decode();const wide=resLay==='wide',c=wide?mk(1800,1200):mk(1200,1800),x=c.getContext('2d');if(two){x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);const a=i.width/i.height;if(wide){const w=880,h=w/a;for(const q of[10,910])x.drawImage(i,q,(1200-h)/2,w,h)}else{const h=1180,w=h*a;for(const q of[450,1350]){x.save();x.translate(600,q);x.rotate(Math.PI/2);x.drawImage(i,-w/2,-h/2,w,h);x.restore()}}}else if(resLay==='strip'){x.drawImage(i,0,0,600,1800);x.drawImage(i,600,0,600,1800)}else x.drawImage(i,0,0,c.width,c.height);
 let s=$('pg');if(!s){s=el('style',{id:'pg'});document.head.append(s)}s.textContent=`@page{size:${wide?'6in 4in':'4in 6in'};margin:0}`;const p=$('paper');p.src=c.toDataURL('image/jpeg',.95);await p.decode();print()};
$('print').onclick=()=>resLay==='strip'?doPrint():confirmBox('어떻게 인쇄할까요?','4×6인치 사진 용지에 맞춰 나와요.',[['크게 한 장',()=>doPrint(),true],['작게 두 장',()=>doPrint(true)],['닫기']]);
$('edit').onclick=()=>{show('deco');draw()};
$('del').onclick=()=>confirmBox('이 네컷을 지울까요?','지우면 되돌릴 수 없어요.',[['그대로 두기',null,true],['지우기',async()=>{try{await db('readwrite',s=>s.delete(curId));curId=null;say('지웠어요.');openAlbum()}catch{say('지우지 못했어요.')}}]]);
$('new').onclick=()=>{got=false;setVid(null);wipe()};
let urls=[],ag='전체';const openAlbum=async()=>{let a=[];$('achips').replaceChildren(...['전체','사진','움직이는 네컷'].map(t=>btn(t,()=>{ag=t;openAlbum()},ag===t)));try{a=await db('readonly',s=>s.getAll())}catch{say('보관함을 열지 못했어요.')}urls.forEach(u=>URL.revokeObjectURL(u));urls=[];
 a=a.filter(p=>ag==='전체'||(ag==='사진')===!p.vid);$('saved').replaceChildren(...a.reverse().map(p=>{const b=el('button'),u=URL.createObjectURL(p.blob),d=new Date(p.id);urls.push(u);b.append(el('img',{src:u,alt:'',className:'pic'}),d.toDateString()===new Date().toDateString()?'오늘':`${d.getMonth()+1}월 ${d.getDate()}일`);b.onclick=()=>{curId=p.id;result(p.blob,p.lay,false,p.vid)};return b}));
 if(!a.length)$('saved').append(el('p',{textContent:ag==='전체'?'아직 만든 네컷이 없어요. 완성한 네컷은 이 기기에 자동으로 모여요.':'여기에 해당하는 네컷이 아직 없어요.'}));show('album')};

/* ---------- 시작 ---------- */
const boot=()=>{bigLogo();demo();if($('frames').classList.contains('on'))drawFrames()};pony('pony',130);pony('pony2',130);pony('pony3',52);$('pony2').style.width='130px';$('pony3').style.width='52px';made();demo();
Promise.all([ready(LOGO.mark),ready(LOGO.word),loadPeople()]).then(boot).catch(()=>{});
/* 템플릿 그림은 첫 화면을 띄운 뒤에 읽는다 */
MODEL.pose.forEach(p=>ready(p[1]).catch(()=>{}));
Promise.all([...Object.values(TPL).map(ready),loadSet(cake,MODEL.cake)]).then(()=>{if($('frames').classList.contains('on'))drawFrames();if($('ready').classList.contains('on'))demo();if($('deco').classList.contains('on')&&deco){opts();draw()}}).catch(()=>{});
Promise.all([document.fonts?.load('40px "Poor Story"','오늘도 신나게'),document.fonts?.load('700 20px "Noto Sans KR"','귀여워')]).then(boot).catch(()=>{});
/* ---------- 글자 입력 ----------
   아이폰은 아래쪽 입력칸에 키보드를 띄울 때 화면 전체를 밀어 올리고 되돌리지 않을 때가 있다.
   그래서 글자는 늘 화면 맨 위의 입력창에서 받고, 원래 칸에는 그대로 옮겨 적는다. */
const settle=()=>{window.scrollTo(0,0);for(const n of [document.documentElement,document.body,...document.querySelectorAll('section')])n.scrollTop&&!(n.id&&getComputedStyle(n).overflowY==='auto')&&(n.scrollTop=0)};
let askTo=null;
const askOpen=n=>{askTo=n;const i=$('askI');$('askT').textContent=n.closest('.field')?.querySelector('label,p,span')?.textContent||n.parentElement.querySelector('.t')?.textContent||'글자';i.maxLength=n.maxLength;i.placeholder=n.placeholder;i.value=n.value;n.onfocus?.();$('ask').classList.add('on');i.focus({preventScroll:true});i.setSelectionRange(i.value.length,i.value.length)};
const askClose=()=>{if(!askTo)return;askTo=null;$('ask').classList.remove('on');$('askI').blur();settle();setTimeout(settle,350)};
const askable=e=>{const n=e.target;return n.matches?.('input[type=text]')&&n.id!=='askI'?n:null};
document.addEventListener('mousedown',e=>askable(e)&&e.preventDefault(),true);
document.addEventListener('focusin',e=>{const n=askable(e);if(n)n.readOnly=true},true);
document.addEventListener('click',e=>{const n=askable(e);if(n){e.preventDefault();askOpen(n)}},true);
document.addEventListener('keydown',e=>{const n=askable(e);if(n&&e.key==='Enter'){e.preventDefault();askOpen(n)}},true);
$('askI').oninput=()=>{if(!askTo)return;askTo.value=$('askI').value;askTo.dispatchEvent(new Event('input',{bubbles:true}))};
$('askB').onclick=askClose;$('ask').onclick=e=>e.target===$('ask')&&askClose();
$('askI').onkeydown=e=>{if(e.key==='Escape'||e.key==='Enter'&&!e.isComposing){e.preventDefault();askClose()}};
$('askI').onblur=()=>setTimeout(()=>{if(askTo&&document.activeElement!==$('askI')&&document.hasFocus())askClose()},250);
window.visualViewport?.addEventListener('resize',()=>askTo||settle());
