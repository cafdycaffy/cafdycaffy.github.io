const $=s=>document.querySelector(s),app=$('#app'),store=(k,v)=>{try{if(v===undefined)return JSON.parse(localStorage[k]);localStorage[k]=JSON.stringify(v)}catch{}};
const DEF={music:70,sfx:60,master:80,bright:100,fx:true,calm:false};let S={...DEF,...store('set')},list=store('pl')||[],idx=0,loop=false,shuffle=false,chars=[],songs=[],month='All',page=0,dir=1;
const audio=new Audio();let ac;
function sfx(f,d=.07){if(!S.sfx||!S.master)return;ac??=new AudioContext();if(ac.state!='running'){ac.resume();return}const o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime;o.type='triangle';o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(f*1.6,t+d);g.gain.setValueAtTime(S.sfx*S.master/40000,t);g.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(g).connect(ac.destination);o.start();o.stop(t+d)}
const HOT='a,button,.track,figure';let last;
addEventListener('mouseover',e=>{const h=e.target.closest(HOT);if(h&&h!=last)sfx(880,.05);last=h});
addEventListener('click',e=>{if(e.target.closest(HOT))sfx(520,.14)});
const enc=p=>p.split('/').map(encodeURIComponent).join('/'),nice=p=>decodeURI(p.split('/').pop()).replace(/\.\w+$/,'').replace(/[-_]/g,' ');
const img=(src,alt,cls='')=>`<img class="${cls}" src="${src||'assets/fallback.jpg'}" alt="${alt}" onerror="if(!this.dataset.f){this.dataset.f=1;this.src='assets/fallback.jpg'}">`;
async function files(){
 const m=location.hostname.match(/^(.+)\.github\.io$/),repo=CONFIG.repo||(m&&m[1]+'/'+(location.pathname.split('/')[1]&&!location.pathname.split('/')[1].includes('.')?location.pathname.split('/')[1]:m[1]+'.github.io'));
 if(repo){const c=store('tree');if(c&&Date.now()-c.t<3e5)return c.f;
  try{const r=await fetch(`https://api.github.com/repos/${repo}/git/trees/HEAD?recursive=1`);if(r.ok){const f=(await r.json()).tree.filter(x=>x.type=='blob'&&x.path.startsWith(CONFIG.folder)).map(x=>x.path.slice(CONFIG.folder.length));store('tree',{t:Date.now(),f});return f}}catch{}
  if(c)return c.f}
 return[]}
async function load(){
 const f=await files();songs=f.filter(p=>/^musik\/.+\.(mp3|ogg|wav|m4a|flac)$/i.test(p));
 const ids=[...new Set(f.filter(p=>/^karakter\/[^/]+\//.test(p)).map(p=>p.split('/')[1]))];
 chars=await Promise.all(ids.map(async id=>{const base=`karakter/${id}/`,own=f.filter(p=>p.startsWith(base));let d={};
  if(own.includes(base+'data.json'))d=await fetch(enc(base+'data.json')).then(r=>r.json()).catch(()=>({}));
  const media=re=>own.filter(p=>re.test(p)).map(p=>({src:enc(p),nama:nice(p),...d.media?.[p.slice(base.length)]}));
  const images=media(/\.(png|jpe?g|webp|gif|avif)$/i),info=own.find(p=>/\/(informasi|about)\.(md|html|txt)$/i.test(p));
  return{id,nama:d.nama||nice(id),julukan:d.julukan||'',tanggal:d.tanggal||'',deskripsi:d.deskripsi||'',images,videos:media(/\.(mp4|webm|ogv|mov|mkv)$/i),info:info&&enc(info),cover:own.includes(base+d.cover)?enc(base+d.cover):images[0]?.src}}));
 chars.sort((a,b)=>b.tanggal.localeCompare(a.tanggal));list=list.filter(s=>songs.includes(s));route()}
const mon=c=>c.tanggal?new Date(c.tanggal).toLocaleDateString('id',{month:'long',year:'numeric'}):'Tanpa tanggal';
const head=(t,back='#')=>`<header class="row"><a class="btn" href="${back}">‹ Kembali</a><h1>${t}</h1></header>`;
const modal=h=>{const m=$('#modal');m.innerHTML=h?h+'<button class="x">✕ Tutup</button>':'';m.classList.toggle('open',!!h)};
$('#modal').onclick=e=>{if(e.target.id=='modal'||e.target.matches('.x'))modal()};
function home(){app.innerHTML=`<div><div class="brand">✦ NOCTURNE<br>NEXUS</div><p>Character archive & music library</p></div>
<nav class="menu">${[['characters','Characters'],['music','Music'],['credits','Credits'],['settings','Settings']].map(([h,n])=>`<a href="#${h}">◆ ${n}</a>`).join('')}</nav>
<aside class="side"><div class="box news"><h3>Yang baru</h3>${CONFIG.updates.map(u=>`<p><b>${u[0]}</b> <small>${u[1]}</small><br>${u[2]}</p>`).join('')}</div><a class="box" id="feat"></a></aside>
<div class="foot">© 2026 Nocturne Nexus. All rights reserved.</div><button id="fab">✉ Contact</button><div class="tip box">${Object.entries(CONFIG.contact).map(([n,u])=>`<a class="btn" href="${u}" target="_blank" rel="noopener">${n}</a>`).join('')}</div>`;
 $('#fab').onclick=()=>$('.tip').classList.toggle('open');feature()}
let featured;function feature(){const el=$('#feat');if(!el||!chars.length)return;const o=chars.filter(c=>c!=featured);featured=o[Math.random()*o.length|0]||chars[0];el.href='#c/'+encodeURIComponent(featured.id);el.style.animation='none';el.offsetWidth;el.style.animation='in .8s';el.innerHTML=`${img(featured.cover,featured.nama)}<b>${featured.nama}</b><br>${featured.julukan}`}
setInterval(feature,10000);
const per=()=>Math.max(2,Math.floor(innerWidth*.86/185));
function characters(){const all=[...new Set(chars.map(mon))],max=innerWidth<900?2:4;let tabs=all.slice(0,max);if(month!='All'&&!tabs.includes(month))tabs=[month,...tabs.slice(0,max-1)];
 const L=chars.filter(c=>month=='All'||mon(c)==month),n=per(),pages=Math.ceil(L.length/n)||1;page=(page+pages)%pages;
 app.innerHTML=head('Characters')+`<div class="row">${['All',...tabs].map(t=>`<button data-m="${t}" class="${t==month?'on':''}">${t}</button>`).join('')}<button id="more" aria-label="Semua bulan">▦</button></div>
<div class="row grow" style="flex-wrap:nowrap"><button data-p="-1">‹</button><div class="grow" style="height:100%"><div class="cards" style="grid-template-columns:repeat(${n},1fr)">${L.slice(page*n,(page+1)*n).map((c,i)=>`<a class="box card" style="--d:${dir};animation-delay:${i*50}ms" href="#c/${encodeURIComponent(c.id)}">${img(c.cover,c.nama)}<span><b>${c.nama}</b><br><small>${mon(c)}</small></span></a>`).join('')||'<p>Belum ada karakter. Tambahkan folder di karakter/.</p>'}</div></div><button data-p="1">›</button></div><p style="text-align:center">${page+1} / ${pages}</p>`;
 app.querySelectorAll('[data-m]').forEach(b=>b.onclick=()=>pick(b.dataset.m));app.querySelectorAll('[data-p]').forEach(b=>b.onclick=()=>turn(+b.dataset.p));
 $('#more').onclick=()=>{modal(`<div class="box row">${['All',...all].map(t=>`<button data-x="${t}">${t}</button>`).join('')}</div>`);document.querySelectorAll('[data-x]').forEach(b=>b.onclick=()=>{modal();pick(b.dataset.x)})}}
const pick=m=>{month=m;page=0;characters()},turn=d=>{dir=d;page+=d;sfx(300,.2);characters()};
let tx;addEventListener('touchstart',e=>tx=e.touches[0].clientX);addEventListener('touchend',e=>{const d=e.changedTouches[0].clientX-tx;if(location.hash=='#characters'&&Math.abs(d)>60)turn(d<0?1:-1)});
addEventListener('keydown',e=>{if(e.key=='Escape')modal();if(location.hash=='#characters'&&/Arrow(Left|Right)/.test(e.key))turn(e.key=='ArrowLeft'?-1:1)});
function detail(c){app.innerHTML=head(c.nama,'#characters')+`<div class="detail grow">${img(c.cover,c.nama,'hero box')}<section class="box scroll"><div class="row">${['Overview','Informasi','Gallery','Video'].map(t=>`<button data-t="${t}">${t}</button>`).join('')}</div><div id="tab"></div></section></div>`;
 const show=async t=>{app.querySelectorAll('[data-t]').forEach(b=>b.classList.toggle('on',b.dataset.t==t));const el=$('#tab');
  if(t=='Overview')el.innerHTML=`<h2>${c.julukan}</h2><p>${mon(c)}</p><p>${c.deskripsi}</p>`;
  else if(t=='Informasi'){const s=c.info?await fetch(c.info).then(r=>r.text()):'Belum ada informasi.';el.innerHTML=window.marked?marked.parse(s):s}
  else{const v=t=='Video',L=v?c.videos:c.images;el.innerHTML=`<div class="gal">${L.map((m,i)=>`<figure data-i="${i}" tabindex="0">${v?`<video src="${m.src}" muted preload="metadata"></video>`:img(m.src,m.nama)}<figcaption>${m.nama}</figcaption></figure>`).join('')||'Belum ada berkas.'}</div>`;
   const open=i=>{i=(i+L.length)%L.length;const m=L[i];if(v)audio.pause();modal(`<div style="text-align:center">${v?`<video src="${m.src}" controls autoplay loop></video>`:img(m.src,m.nama)}<h3>${m.nama}</h3><p>${m.deskripsi||''}</p><button id="pv">‹</button> <button id="nx">›</button></div>`);$('#pv').onclick=()=>open(i-1);$('#nx').onclick=()=>open(i+1)};
   el.querySelectorAll('figure').forEach(g=>g.onclick=()=>open(+g.dataset.i))}};
 app.querySelectorAll('[data-t]').forEach(b=>b.onclick=()=>show(b.dataset.t));show('Overview')}
const vol=()=>audio.volume=S.master*S.music/10000;
function play(i){if(!list.length)return;idx=(i+list.length)%list.length;audio.src=enc(list[idx]);vol();audio.play().catch(()=>{});mark()}
function ctl(a){if(a=='play'){if(!audio.src)play(0);else audio.paused?audio.play():audio.pause()}else play(shuffle?Math.random()*list.length|0:idx+(a=='next'?1:-1))}
audio.onended=()=>loop?play(idx):ctl('next');audio.onplay=audio.onpause=()=>mark();
audio.ontimeupdate=()=>{const s=$('#seek');if(s&&audio.duration){s.value=audio.currentTime/audio.duration*100;$('#time').textContent=[audio.currentTime,audio.duration].map(t=>(t/60|0)+':'+String(t%60|0).padStart(2,'0')).join(' / ')}};
function mark(){const t=list[idx]?nice(list[idx]):'Playlist kosong';$('#mt').textContent=t;if($('#now'))$('#now').textContent=t;$('#mini').classList.toggle('spin',!audio.paused)}
function add(s){if(s&&!list.includes(s)){list.push(s);store('pl',list);music()}}
function music(){app.innerHTML=head('Music library')+`<div class="music grow"><section class="box scroll"><input id="q" placeholder="Cari musik"> <select id="so"><option value="1">A–Z</option><option value="-1">Z–A</option></select><div id="songs"></div></section><section class="box scroll" id="drop"><h3>Playlist (seret lagu ke sini)</h3>${list.map((s,i)=>`<div class="track" data-i="${i}"><span>${nice(s)}</span><button data-r="${i}" aria-label="Hapus">✕</button></div>`).join('')}</section></div>
<div class="box row"><b id="now"></b><button id="sh" class="${shuffle?'on':''}">🔀</button><button data-a="prev">⏮</button><button data-a="play">⏯</button><button data-a="next">⏭</button><button id="lp" class="${loop?'on':''}">🔁</button><input type="range" id="seek" value="0" aria-label="Posisi lagu"><span id="time"></span></div>`;
 const fill=()=>{$('#songs').innerHTML=songs.filter(s=>nice(s).toLowerCase().includes($('#q').value.toLowerCase())).sort((a,b)=>nice(a).localeCompare(nice(b))*$('#so').value).map(s=>`<div class="track" draggable="true" data-s="${songs.indexOf(s)}"><span>${nice(s)}</span><button aria-label="Tambah">＋</button></div>`).join('');
  $('#songs').querySelectorAll('.track').forEach(e=>{const s=songs[e.dataset.s];e.ondragstart=v=>v.dataTransfer.setData('text',s);e.querySelector('button').onclick=()=>add(s)})};
 fill();$('#q').oninput=$('#so').onchange=fill;const d=$('#drop');d.ondragover=e=>e.preventDefault();d.ondrop=e=>{e.preventDefault();const s=e.dataTransfer.getData('text');if(songs.includes(s))add(s)};
 d.onclick=e=>{const r=e.target.dataset.r,t=e.target.closest('[data-i]');if(r!=null){list.splice(r,1);store('pl',list);music()}else if(t)play(+t.dataset.i)};
 $('#sh').onclick=e=>{shuffle=!shuffle;e.target.classList.toggle('on')};$('#lp').onclick=e=>{loop=!loop;e.target.classList.toggle('on')};$('#seek').oninput=e=>{if(audio.duration)audio.currentTime=e.target.value/100*audio.duration};bind();mark()}
const bind=()=>document.querySelectorAll('[data-a]').forEach(b=>b.onclick=()=>ctl(b.dataset.a));
function credits(){app.innerHTML=head('Credits')+`<div class="grow scroll"><div class="story">${['Di balik langit yang tak pernah pagi,','ada sebuah arsip yang menyimpan setiap karakter yang pernah dibayangkan.','Setiap gambar adalah bintang, setiap lagu adalah jalan pulang.','Karya dan kurasi: pemilik Nocturne Nexus','Font: Cinzel & Barlow. Markdown: marked.','Terima kasih sudah berkunjung.'].map(t=>`<p>${t}</p>`).join('')}<button id="star">✦</button></div></div>`;$('#star').onclick=()=>{burst=260;sfx(1200,.6)}}
function settings(){app.innerHTML=head('Settings')+`<div class="box scroll" style="max-width:600px;width:100%;margin:auto">${[['master','Volume utama',0],['music','Volume musik',0],['sfx','Volume SFX',0],['bright','Kecerahan',40]].map(([k,n,m])=>`<label class="row">${n}<input type="range" min="${m}" max="${k=='bright'?130:100}" data-k="${k}" value="${S[k]}"></label><br>`).join('')}${[['fx','Efek latar'],['calm','Kurangi gerakan']].map(([k,n])=>`<label class="row"><input type="checkbox" data-k="${k}" ${S[k]?'checked':''}>${n}</label>`).join('')}<br><div class="row"><button id="fs">Layar penuh</button><button id="cc">Hapus cache</button><button id="rs">Kembalikan default</button></div></div>`;
 app.querySelectorAll('[data-k]').forEach(i=>i.oninput=()=>{S[i.dataset.k]=i.type=='checkbox'?i.checked:+i.value;apply()});
 $('#fs').onclick=()=>document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen?.();$('#cc').onclick=()=>{try{localStorage.removeItem('tree')}catch{}location.reload()};$('#rs').onclick=()=>{S={...DEF};apply();settings()}}
function apply(){store('set',S);vol();document.body.style.filter=S.bright==100?'':`brightness(${S.bright}%)`;document.body.classList.toggle('calm',S.calm)}
function route(){const h=location.hash.slice(1),c=h.startsWith('c/')&&chars.find(c=>c.id==decodeURIComponent(h.slice(2)));modal();document.body.className=(S.calm?'calm ':'')+(h?'':'home');$('#mini').style.display=h=='music'?'none':'';app.style.animation='none';app.offsetWidth;app.style.animation='';
 c?detail(c):({characters,music,credits,settings}[h]||home)();bind()}
addEventListener('hashchange',route);addEventListener('resize',()=>location.hash=='#characters'&&characters());
$('#disc').onclick=()=>$('#mini').classList.toggle('open');
const move=(x,y)=>{if(!S.calm&&!location.hash.slice(1))$('#bg').style.transform=`translate(${-x*3}%,${-y*3}%)`},cl=v=>Math.max(-1,Math.min(1,v));
addEventListener('mousemove',e=>move(e.clientX/innerWidth*2-1,e.clientY/innerHeight*2-1));
const tilt=e=>{if(e.beta==null)return;const a=screen.orientation?.angle||0,s=a==90?1:-1;move(cl(s*e.beta/25),cl((Math.abs(e.gamma)-45)/25))};
addEventListener('click',()=>{const D=window.DeviceOrientationEvent;D?.requestPermission?.().then(r=>r=='granted'&&addEventListener('deviceorientation',tilt))},{once:true});addEventListener('deviceorientation',tilt);
const cv=$('#fx'),g=cv.getContext('2d'),P=Array.from({length:60},()=>[Math.random(),Math.random(),Math.random()*2+.5]);let burst=0;
(function draw(){requestAnimationFrame(draw);cv.width=innerWidth;cv.height=innerHeight;if(!S.fx||S.calm)return;g.fillStyle='#cfc2ff';if(burst)burst--;for(const p of P){p[1]=(p[1]-p[2]*(burst?-.012:.0003)+1)%1;g.fillRect(p[0]*cv.width,p[1]*cv.height,p[2],p[2]*(burst?18:1))}})();
apply();route();load();
