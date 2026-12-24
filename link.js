/* 기기끼리 직접 주고받기: QR로 보내기, 떨어져서 함께 찍기.
   연결 상대를 찾을 때만 PeerJS 공개 중계 서버를 쓰고, 사진과 영상은 기기 사이에 암호화되어 오간다. */
var duo=null,got=false;let peer=null,mode='',linkUrl='';
const canLink=!inClaude&&'RTCPeerConnection'in window;
const lib=src=>new Promise((ok,no)=>{if(document.querySelector(`script[src="${src}"]`)?.dataset.ok)return ok();const s=el('script',{src});s.onload=()=>{s.dataset.ok=1;ok()};s.onerror=()=>{s.remove();no(Error(src))};document.head.append(s)});
const unlink=()=>{const p=peer;peer=null;mode='';duo=null;p?.destroy();duoView(null)};
const open=async()=>{await lib('peerjs.min.js');const id='ruby-'+Array.from(crypto.getRandomValues(new Uint8Array(12)),b=>b.toString(16).padStart(2,'0')).join('');
 return new Promise((ok,no)=>{const p=new Peer(id,window.PEER_OPTS||{}),t=setTimeout(()=>{p.destroy();no(Error('timeout'))},15000);p.on('open',()=>{clearTimeout(t);ok(p)});p.on('error',e=>{clearTimeout(t);if(!p.open)p.destroy();no(e)})})};
const drawQR=async u=>{await lib('qrcode.js');const q=qrcode(0,'M');q.addData(u);q.make();const n=q.getModuleCount(),c=$('qrc'),k=8;c.width=c.height=(n+8)*k;const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);x.fillStyle='#000';for(let r=0;r<n;r++)for(let a=0;a<n;a++)if(q.isDark(r,a))x.fillRect((a+4)*k,(r+4)*k,k,k)};
const panel=({t,p,s='',go='',qr=false})=>{$('linkT').textContent=t;$('linkP').textContent=p;$('linkS').textContent=s;$('linkGo').textContent=go;$('linkGo').style.display=go?'':'none';$('qrc').style.display=qr?'':'none';$('linkShare').style.display=qr?'':'none';show('link')};
const only='이 기능은 홈 화면에 설치한 앱에서만 쓸 수 있어요.',lost='연결하지 못했어요. 인터넷 연결을 확인하고 다시 눌러 주세요.';
$('linkShare').onclick=async()=>{try{navigator.share?await navigator.share({url:linkUrl}):(await navigator.clipboard.writeText(linkUrl),say('링크를 복사했어요.'))}catch(e){if(e?.name!=='AbortError')say('링크를 보내지 못했어요. QR 코드를 써 주세요.')}};
const leave=()=>{const back=mode==='send'&&blob;unlink();off();if(location.hash)history.replaceState(null,'',location.pathname);show(back?'done':'home')};
$('linkBack').onclick=leave;
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&peer?.disconnected&&!peer.destroyed)peer.reconnect()});
/* ---------- QR로 보내기 ---------- */
$('qr').onclick=async()=>{if(!canLink)return say(only);const b=$('qr');b.disabled=true;try{const p=await open();peer=p;mode='send';linkUrl=location.href.split('#')[0]+'#get-'+p.id;await drawQR(linkUrl);const img=await blob.arrayBuffer(),v=vid&&await vid.arrayBuffer(),vt=vid?.type;let n=0;
 p.on('connection',c=>{c.on('open',()=>{$('linkS').textContent='보내는 중이에요.';c.send({k:'photo',img,lay:resLay,v,vt})});c.on('data',d=>{if(d?.k==='ok')$('linkS').textContent=`${++n}명이 받았어요.`})});
 panel({t:'QR 코드',p:'휴대폰으로 찍으면 바로 받아요. 받는 동안 이 화면을 열어 두세요.',s:'기다리는 중이에요.',qr:true})}catch{unlink();say(lost)}b.disabled=false};
const receive=async id=>{panel({t:'네컷 받기',p:'사진을 받고 있어요.'});const bad=()=>{if(got)return;unlink();panel({t:'네컷 받기',p:'사진을 받지 못했어요. 보내는 쪽에서 QR 화면을 열어 둔 채로 다시 찍어 주세요.'})};
 try{const p=await open();peer=p;const t=setTimeout(bad,40000);p.on('error',bad);const c=p.connect(id,{reliable:true});c.on('data',d=>{if(d?.k!=='photo'||got)return;clearTimeout(t);got=true;c.send({k:'ok'});const im=new Blob([d.img],{type:'image/jpeg'}),v=d.v?new Blob([d.v],{type:d.vt==='video/mp4'?'video/mp4':'video/webm'}):null;curId=null;result(im,LAY[d.lay]?d.lay:'grid',false,v);history.replaceState(null,'',location.pathname);setTimeout(()=>{if(peer===p)unlink()},3000)})}catch{bad()}};
/* ---------- 떨어져서 함께 찍기: 한 칸을 둘이 반씩 채움 ---------- */
const halfRatio=()=>{const L=LAY[set.lay];return L.cw>L.ch?L.cw/2/L.ch:L.cw/(L.ch/2)};
const join=(me,ot,w)=>{const r=ratio(),c=mk(w,w/r),x=c.getContext('2d'),[a,b]=duo.host?[me,ot]:[ot,me],W=c.width,H=c.height;if(r>1){x.drawImage(a,0,0,W/2,H);x.drawImage(b,W/2,0,W/2,H)}else{x.drawImage(a,0,0,W,H/2);x.drawImage(b,0,H/2,W,H/2)}return c};
const duoView=d=>{const c=$('fr').classList;c.toggle('duo',!!d);c.toggle('tall',!!d&&ratio()<=1);c.toggle('guest',!!d&&!d.host);c.toggle('mir2',!!d?.mir);if(!d)$('v2').srcObject=null;sizeView()};
const enter=(c,host,mir)=>{duo={host,mir,c,box:{},want:{}};shots=[];sel=[];deco=null;thumbs();duoView(duo);idle();show('shoot');sizeView();
 c.on('close',()=>{if(!duo||duo.c!==c||duo.done)return;off();unlink();say('친구와 연결이 끊겼어요.');shots.length?toPick():show('home')})};
const seen=s=>{$('v2').srcObject=s;$('v2').play().catch(()=>{})};
const heard=async d=>{if(!duo)return;if(d.k==='half'){const c=await load(new Blob([d.b],{type:'image/jpeg'}));if(!duo||!c)return;duo.want[d.i]?duo.want[d.i](c):duo.box[d.i]=c}if(d.k==='count'&&!duo.host)duoShot(d.i,++run)};
const duoShot=async(i,me)=>{const D=duo;busy=true;$('count').textContent=`${i+1} / ${set.n}`;$('last').style.display='none';nextPose();film();
 for(let s=set.sec;s>0;s--){$('num').textContent=s;beep(s<4?880:560);await wait(1000);if(me!==run)return false}
 $('num').textContent='';$('poseT').textContent='';clearInterval(roll);const h=grab($('v'),halfRatio(),set.face==='user',900);if(!h)return false;const b=await new Promise(r=>h.toBlob(r,'image/jpeg',.9));D.c.send({k:'half',i,b:await b.arrayBuffer()});$('count').textContent='친구 사진을 받는 중';
 const o=D.box[i]||await new Promise(r=>{D.want[i]=r;setTimeout(r,15000,null)});if(me!==run||duo!==D)return false;if(!o){off();unlink();say('친구 사진을 받지 못했어요.');shots.length?toPick():show('home');return false}
 const c=join(h,o,1400);c.clip=clip;flash(c);if(shots.length>=set.n)D.done=true;await wait(1300);if(me!==run)return false;if(D.done){off();setTimeout(()=>{if(duo===D||!duo)unlink()},800);toPick()}return true};
const duoGo=async()=>{const me=++run;$('shutter').disabled=true;for(let i=0;i<set.n;i++){if(!duo)return;duo.c.send({k:'count',i});if(!await duoShot(i,me))return}};
const cam=async()=>{try{ac??=new(window.AudioContext||window.webkitAudioContext)();ac.resume?.()}catch{}try{await camera();return true}catch(e){off();camErr(e);return false}};
$('openDuo').onclick=async()=>{if(!canLink)return say(only);const b=$('openDuo');b.disabled=true;if(await cam())try{const p=await open();peer=p;mode='host';linkUrl=location.href.split('#')[0]+'#join-'+p.id;await drawQR(linkUrl);
 p.on('connection',c=>{if(duo||p.taken)return c.on('open',()=>c.close());p.taken=true;c.on('open',()=>c.send({k:'hi',lay:set.lay,n:set.n,sec:set.sec,pose:set.pose,mir:set.face==='user'}));c.on('close',()=>{if(!duo)p.taken=false});
  c.on('data',d=>{if(d?.k==='ready'&&!duo){enter(c,true,!!d.mir);p.call(c.peer,stream).on('stream',seen)}else if(d)heard(d)})});
 panel({t:'떨어져서 함께 찍기',p:'친구에게 QR이나 링크를 보내 주세요. 친구가 들어오면 바로 촬영 화면으로 넘어가요.',s:'친구를 기다리는 중이에요.',qr:true})}catch{off();unlink();say(lost)}b.disabled=false};
const guest=id=>{panel({t:'떨어져서 함께 찍기',p:'친구가 네컷을 함께 찍자고 초대했어요. 들어가면 서로의 카메라 화면이 보여요.',go:'카메라 켜고 들어가기'});
 $('linkGo').onclick=async()=>{const b=$('linkGo');b.disabled=true;if(await cam())try{const p=await open();peer=p;mode='guest';$('linkS').textContent='연결하는 중이에요.';
  const bad=()=>{if(duo)return;off();unlink();b.disabled=false;$('linkS').textContent='연결하지 못했어요. 친구 화면이 열려 있는지 확인하고 다시 눌러 주세요.'},t=setTimeout(bad,25000);p.on('error',bad);
  p.on('call',m=>{m.answer(stream);m.on('stream',seen)});const c=p.connect(id,{reliable:true});
  c.on('data',d=>{if(d?.k==='hi'&&!duo){clearTimeout(t);if(!LAY[d.lay]||![4,6,8].includes(d.n)||![3,5,10].includes(d.sec))return bad();Object.assign(set,{lay:d.lay,n:d.n,sec:d.sec,pose:[1,2,3].includes(d.pose)?d.pose:0});enter(c,false,!!d.mir);history.replaceState(null,'',location.pathname);c.send({k:'ready',mir:set.face==='user'})}else if(d)heard(d)})}catch{off();unlink();$('linkS').textContent=lost}b.disabled=false}};
{const m=/^#(get|join)-(ruby-[0-9a-f]{24})$/.exec(location.hash);if(m)canLink?m[1]==='get'?receive(m[2]):guest(m[2]):say(only)}
