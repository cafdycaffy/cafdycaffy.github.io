(function(){
  let characters=[],currentCategory="ALL",savedCharacterScroll=0,musicTracks=[],featuredCharacterId="";
  const app=document.getElementById("app");
  const months=["JANUARY","FEBRUARY","MARCH","APRIL","MAY","JUNE","JULY","AUGUST","SEPTEMBER","OCTOBER","NOVEMBER","DECEMBER"];
  function routeTo(render=true){let route=NN_ROUTER.getPath();if(route==="home")route="menu";const menuView=route==="menu";
    document.querySelector(".app-shell").classList.toggle("focus-view",!menuView);
    document.querySelectorAll(".nav-item").forEach(b=>b.classList.toggle("active",(b.dataset.route===route||route.startsWith(b.dataset.route+"/")||(route.startsWith("character/")&&b.dataset.route==="characters"))));
    const back=document.getElementById("screen-back");
    back.textContent=route.startsWith("character/")?"← ROSTER":"← BACK TO MENU";
    back.setAttribute("aria-label",route.startsWith("character/")?"Back to character roster":"Back to main menu");
    back.onclick=()=>NN_ROUTER.navigate(route.startsWith("character/")?"characters":"menu");
    if(!render)return;
    app.innerHTML='<div class="loading">ACCESSING ARCHIVE</div>';
    if(route==="menu")renderHome();
    else if(route==="characters")renderCharacters();
    else if(route.startsWith("character/"))renderCharacterDetail(decodeURIComponent(route.split("/")[1]));
    else if(route==="music")renderMusic();
    else if(route==="credits")renderCredits();
    else if(route==="settings")renderSettings();
  }
  async function init(){
    NN_UI.initParticles();NN_UI.initAudio();NN_UI.applySettings();
    document.addEventListener("pointerover",e=>{const c=e.target.closest("button,a,[role=button],input[type=range],select");if(c&&!c.dataset.sfxHover){c.dataset.sfxHover="1";NN_UI.sfx("hover")}});
    document.addEventListener("click",e=>{const c=e.target.closest("button,a,[role=button],input[type=checkbox],select");if(!c)return;const kind=c.id==="screen-back"?"back":c.matches("[data-category]")?"category":c.matches("[data-character]")?"character":c.matches("[data-tab]")?"tab":c.matches("input[type=checkbox]")?"toggle":c.matches(".player-control")?"audio":"click";NN_UI.sfx(kind)} ,true);
    document.addEventListener("change",e=>{if(e.target.matches("input[type=range],select,input[type=checkbox]"))NN_UI.sfx("toggle")});
    document.querySelectorAll("[data-route]").forEach(b=>b.addEventListener("click",()=>{NN_UI.sfx("click");NN_ROUTER.navigate(b.dataset.route)}));
    document.getElementById("contact-link").onclick=()=>location.href=NN_CONFIG.contact;
    window.addEventListener("keydown",e=>{if(e.key==="Escape")document.querySelector(".gallery-modal")?.remove()});
    NN_ROUTER.on(routeTo);
    document.getElementById("boot-screen").classList.add("done");
    const [chars]=await Promise.all([NN_GITHUB.loadCatalog(),loadChangelog(),loadMusic()]);
    characters=chars||NN_GITHUB.fallback;
    window.NN_CHARACTERS=characters;
    renderUpdatePanel();
    routeTo();
  }
  function renderHome(){
    const featured=[...characters].sort(()=>Math.random()-.5).slice(0,5);
    const tiles=featured.map((c,i)=>`<button class="menu-character" data-character="${NN_UI.escapeHtml(c.id)}" style="--tile:${i}"><img src="${NN_UI.escapeHtml(c.thumbnail||"assets/images/placeholders/character-01.svg")}" alt=""><span>${NN_UI.escapeHtml(c.name)}</span></button>`).join("");
    app.innerHTML=`<section class="command-menu page-enter">
      <div class="command-copy"><span class="section-kicker">MULTIVERSE CHARACTER ARCHIVE // EST. 2026</span>
      <h1>BEYOND<br><em>THE FRAME.</em></h1><p>Explore characters, worlds, stories and soundtracks from anime, games, virtual creators and beyond.</p>
      <div class="command-actions"><button class="command-primary" data-open="characters">EXPLORE ARCHIVE <b>↗</b></button><button class="command-secondary" data-open="music">OPEN SOUNDTRACK</button></div>
      <div class="universe-tags"><span>ANIME</span><span>GAMES</span><span>VTUBERS</span><span>ORIGINAL</span></div></div>
      <div class="multiverse-art"><div class="art-orbit orbit-one"></div><div class="art-orbit orbit-two"></div><div class="art-label label-a">ANIME / 01</div><div class="art-label label-b">GAMES / 02</div><div class="art-label label-c">VIRTUAL / 03</div><div class="menu-character-wall">${tiles}</div><div class="art-caption">A COLLECTION OF WORLDS<br><b>ONE ARCHIVE</b></div></div>
      <div class="command-footer"><span>CATALOGUED ENTRIES <b>${characters.length.toString().padStart(3,"0")}</b></span><span>SCROLL TO DISCOVER <b>↓</b></span></div>
    </section>`;
    app.querySelectorAll("[data-open]").forEach(b=>b.onclick=()=>{NN_UI.sfx("confirm");NN_ROUTER.navigate(b.dataset.open)});
    app.querySelectorAll("[data-character]").forEach(b=>b.onclick=()=>{NN_UI.sfx("character");NN_ROUTER.navigate("character/"+encodeURIComponent(b.dataset.character))});
  }
  async function loadChangelog(){try{const r=await fetch("data/changelog.json");if(r.ok)return await r.json();throw 0}catch(e){return {updates:[{version:"0.1.0",date:"2026-03-08",title:"Nexus Archive Initialized",description:"Demonstration interface and character discovery system are active.",type:"SYSTEM"}]}}}
  async function renderUpdatePanel(){const data=await loadChangelog();const updates=data.updates||[];window.NN_UPDATES=updates;let index=0;
    const panel=document.getElementById("update-panel");
    function draw(){const u=updates[index];if(!u){panel.innerHTML="";return}panel.innerHTML=`<div class="update-kicker"><span>${NN_UI.escapeHtml(u.type||"UPDATE")}</span><span>${NN_UI.escapeHtml(u.version||"")}</span></div><h2>${NN_UI.escapeHtml(u.title||"Untitled Update")}</h2><p>${NN_UI.escapeHtml(u.description||"")}</p><div class="update-actions"><button id="older-update" ${index>=updates.length-1?"disabled":""}>OLDER</button><span class="update-count">${index+1} // ${updates.length}</span><button id="newer-update" ${index===0?"disabled":""}>NEWER</button></div>`;
      document.getElementById("older-update").onclick=()=>{index=Math.min(updates.length-1,index+1);draw()};
      document.getElementById("newer-update").onclick=()=>{index=Math.max(0,index-1);draw()};
    }draw();
  }
  function renderCharacters(){
    if(savedCharacterScroll)requestAnimationFrame(()=>{app.scrollTop=savedCharacterScroll});
    const sorted=[...characters].sort((a,b)=>String(b.releaseDate||b.addedDate||"").localeCompare(String(a.releaseDate||a.addedDate||"")));
    const categorySet=new Map();
    sorted.forEach(c=>{const date=c.releaseDate||c.addedDate;if(!date)return;const d=new Date(date+"T00:00:00");if(!isNaN(d))categorySet.set(`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}`,`${months[d.getMonth()]} ${d.getFullYear()}`)});
    const categories=["ALL",...Array.from(categorySet,([k,v])=>({key:k,label:v})).sort((a,b)=>b.key.localeCompare(a.key)).map(x=>x.label)];
    app.innerHTML=`<section class="characters-page page-enter"><header class="roster-header"><div><span class="section-kicker">PERSONNEL INDEX // ${sorted.length}</span><h1 class="section-title">CHARACTERS</h1></div><div class="roster-status">DISCOVERY<br><b>${window.NN_API_ERROR?"FALLBACK":"ONLINE"}</b></div></header><nav class="category-nav" aria-label="Character categories">${categories.map(c=>`<button data-category="${NN_UI.escapeHtml(c)}" class="${(currentCategory===c||(!categories.includes(currentCategory)&&c==="ALL"))?"active":""}">${NN_UI.escapeHtml(c)}</button>`).join("")}</nav><div id="character-grid" class="character-grid"></div></section>`;
    const nav=app.querySelector(".category-nav");
    nav.querySelectorAll("button").forEach(b=>b.onpointerenter=()=>NN_UI.sfx("hover"));
    nav.querySelectorAll("button").forEach(b=>b.onclick=()=>{
      NN_UI.sfx("category");currentCategory=b.dataset.category;
      nav.querySelectorAll("button").forEach(x=>x.classList.toggle("active",x===b));drawGrid();
    });
    function drawGrid(){
      let list=sorted;if(currentCategory!=="ALL"){list=sorted.filter(c=>{const date=c.releaseDate||c.addedDate;const d=new Date(date+"T00:00:00");return `${months[d.getMonth()]} ${d.getFullYear()}`===currentCategory})}
      const grid=app.querySelector("#character-grid");
      grid.innerHTML=list.map((c,i)=>`<button class="character-card" data-id="${NN_UI.escapeHtml(c.id)}" style="--i:${i%8}"><div class="card-art"><img src="${NN_UI.escapeHtml(c.thumbnail||"assets/images/placeholders/character-01.svg")}" alt="" loading="lazy"><span class="card-scan"></span></div><div class="card-meta"><span>${NN_UI.escapeHtml(c.subtitle||"ARCHIVE ASSET")}</span><strong>${NN_UI.escapeHtml(c.name)}</strong><small>${NN_UI.escapeHtml(formatDate(c.releaseDate||c.addedDate))}</small></div></button>`).join("")||'<div class="empty-state">NO ARCHIVE ENTRIES</div>';
      grid.querySelectorAll(".character-card").forEach(card=>card.onclick=()=>{savedCharacterScroll=app.scrollTop;NN_UI.sfx("character");NN_ROUTER.navigate("character/"+encodeURIComponent(card.dataset.id))});
      observeCards(grid);
    }drawGrid();
  }
  function observeCards(root){
    if(!("IntersectionObserver" in window))return;
    let lastY=root.scrollTop||0;
    const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add("revealed");e.target.classList.toggle("enter-from-bottom",lastY>=0);io.unobserve(e.target)}}),{root,threshold:.08});
    root.querySelectorAll(".character-card").forEach(c=>io.observe(c));
  }
  async function renderCharacterDetail(id){
    const c=characters.find(x=>x.id===id)||characters[0];if(!c){app.innerHTML='<div class="empty-state">CHARACTER NOT FOUND</div>';return}
    app.innerHTML=`<section class="detail-page page-enter"><div class="detail-art"><img src="${NN_UI.escapeHtml(c.thumbnail||"assets/images/placeholders/character-01.svg")}" alt="${NN_UI.escapeHtml(c.name)}"><div class="detail-art-lines"></div></div><article class="detail-copy"><span class="section-kicker">ARCHIVE DOSSIER // ${NN_UI.escapeHtml(c.id)}</span><h1>${NN_UI.escapeHtml(c.name)}</h1><h2>${NN_UI.escapeHtml(c.subtitle||"Unknown Classification")}</h2><div class="detail-tabs"><button class="active" data-tab="overview">OVERVIEW</button><button data-tab="information">INFORMATION</button><button data-tab="gallery">GALLERY</button><button data-tab="videos">VIDEOS</button><button data-tab="other">OTHER</button></div><div id="detail-tab-content" class="detail-tab-content"></div></article></section>`;
    const tabs=app.querySelectorAll(".detail-tabs button");
    tabs.forEach(t=>t.onclick=()=>{NN_UI.sfx("category");tabs.forEach(x=>x.classList.toggle("active",x===t));drawDetailTab(t.dataset.tab,c)});
    drawDetailTab("overview",c);
  }
  async function drawDetailTab(tab,c){
    const box=app.querySelector("#detail-tab-content");
    if(tab==="overview"){box.innerHTML=`<dl class="stat-list"><div><dt>RELEASE DATE</dt><dd>${NN_UI.escapeHtml(formatDate(c.releaseDate||c.addedDate))}</dd></div><div><dt>CLASSIFICATION</dt><dd>${NN_UI.escapeHtml(c.tags?.join(" // ")||"UNCATALOGED")}</dd></div></dl><p class="detail-description">${NN_UI.escapeHtml(c.description||"No description provided.")}</p>`;return}
    if(tab==="information"){
      if(!c.information&&c.about){box.innerHTML=renderAbout(c.about);return}
      if(!c.information){box.innerHTML='<p class="detail-description">No independent information is available for this archive entry.</p>';return}
      box.innerHTML='<div class="loading">LOADING INFORMATION</div>';
      try{const r=await fetch(c.information);if(!r.ok)throw new Error("Information unavailable");const md=await r.text();box.innerHTML=renderMarkdown(md)}
      catch(e){box.innerHTML=c.about?renderAbout(c.about):'<p class="detail-description">Information could not be loaded. Check the character information file and try again.</p>'}
      return;
    }
    if(tab==="gallery"){const imgs=c.images?.length?c.images:[c.thumbnail].filter(Boolean);box.innerHTML=`<div class="gallery-grid">${imgs.map((src,i)=>`<button data-image="${NN_UI.escapeHtml(src)}" data-index="${i}"><img src="${NN_UI.escapeHtml(src)}" alt="Gallery image ${i+1}" loading="lazy"></button>`).join("")}</div>`;box.querySelectorAll("[data-image]").forEach(b=>b.onclick=()=>openGallery(imgs,Number(b.dataset.index)));return}
    if(tab==="videos"){if(!c.videos?.length){box.innerHTML='<p class="detail-description">No video media is attached.</p>';return}box.innerHTML=c.videos.map(v=>`<video controls preload="metadata" src="${NN_UI.escapeHtml(v.src)}" type="${NN_UI.escapeHtml(v.type||"video/mp4")}"><p>Video unavailable</p></video>`).join("");return}
    const other=c.other||[];box.innerHTML=other.length?`<dl class="stat-list">${other.map(v=>`<div><dt>${NN_UI.escapeHtml(v.label||v.name||"DATA")}</dt><dd>${NN_UI.escapeHtml(v.value||"")}</dd></div>`).join("")}</dl>`:'<p class="detail-description">No additional metadata is attached.</p>';
  }
  function openGallery(imgs,index){let i=index;const modal=document.createElement("div");modal.className="gallery-modal";modal.innerHTML=`<button class="gallery-close">&times;</button><button class="gallery-prev">&#8249;</button><img><button class="gallery-next">&#8250;</button>`;document.body.appendChild(modal);const img=modal.querySelector("img");const draw=()=>img.src=imgs[i];draw();modal.querySelector(".gallery-close").onclick=()=>modal.remove();modal.querySelector(".gallery-prev").onclick=()=>{i=(i-1+imgs.length)%imgs.length;draw()};modal.querySelector(".gallery-next").onclick=()=>{i=(i+1)%imgs.length;draw()};modal.onkeydown=e=>{if(e.key==="ArrowLeft")modal.querySelector(".gallery-prev").click();if(e.key==="ArrowRight")modal.querySelector(".gallery-next").click()};modal.tabIndex=-1;modal.focus();modal.addEventListener("click",e=>{if(e.target===modal)modal.remove()})}
  function renderAbout(about){
    const facts=(about.facts||[]).filter(Array.isArray);
    return `<section class="about-record">${about.lead?`<p class="about-lead">${NN_UI.escapeHtml(about.lead)}</p>`:""}${(about.paragraphs||[]).map(p=>`<p>${NN_UI.escapeHtml(p)}</p>`).join("")}${facts.length?`<dl class="fact-grid">${facts.map(f=>`<div><dt>${NN_UI.escapeHtml(f[0]||"")}</dt><dd>${NN_UI.escapeHtml(f[1]||"")}</dd></div>`).join("")}</dl>`:""}${about.notes?`<aside class="about-notes"><span>ARCHIVE NOTES</span><p>${NN_UI.escapeHtml(about.notes)}</p></aside>`:""}</section>`;
  }
  function renderMarkdown(md){
    const escape=s=>s.replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;");
    const inline=s=>escape(s).replace(/\*\*(.+?)\*\*/g,"<strong>$1</strong>").replace(/\*(.+?)\*/g,"<em>$1</em>").replace(/`([^`]+)`/g,"<code>$1</code>");
    const lines=md.replace(/\r/g,"").split("\n"),out=[];let i=0;
    while(i<lines.length){
      const line=lines[i].trim();if(!line){i++;continue}
      if(/^\[(h1|h2|h3)\]$/i.test(line)){
        const level=line.slice(1,3).toLowerCase();i++;
        while(i<lines.length&&!lines[i].trim())i++;
        if(i<lines.length)out.push(`<${level}>${inline(lines[i].trim())}</${level}>`);
        i++;continue;
      }
      if(/^\[list\]$/i.test(line)){
        i++;const items=[];
        while(i<lines.length&&lines[i].trim()&&!/^\[[a-z0-9]+\]$/i.test(lines[i].trim())){
          const item=lines[i].trim();items.push(item.replace(/^[-*]\s+/,""));i++;
        }
        if(items.length)out.push(`<ul>${items.map(item=>`<li>${inline(item)}</li>`).join("")}</ul>`);
        continue;
      }
      if(/^\[paragraph\]$/i.test(line)){i++;while(i<lines.length&&!lines[i].trim())i++;if(i<lines.length)out.push(`<p>${inline(lines[i].trim())}</p>`);i++;continue}
      if(/^\s*[-*]\s+/.test(line)){
        const items=[];while(i<lines.length&&/^\s*[-*]\s+/.test(lines[i]))items.push(lines[i++].trim().replace(/^[-*]\s+/,""));
        out.push(`<ul>${items.map(item=>`<li>${inline(item)}</li>`).join("")}</ul>`);continue;
      }
      if(/^###\s+/.test(line)){out.push(`<h3>${inline(line.replace(/^###\s+/,""))}</h3>`);i++;continue}
      if(/^##\s+/.test(line)){out.push(`<h2>${inline(line.replace(/^##\s+/,""))}</h2>`);i++;continue}
      if(/^#\s+/.test(line)){out.push(`<h2>${inline(line.replace(/^#\s+/,""))}</h2>`);i++;continue}
      if(/^>\s?/.test(line)){out.push(`<blockquote>${inline(line.replace(/^>\s?/,""))}</blockquote>`);i++;continue}
      const paragraph=[lines[i++].trim()];
      while(i<lines.length&&lines[i].trim()&&!/^\[[a-z0-9]+\]$/i.test(lines[i].trim())&&!/^#{1,3}\s+/.test(lines[i].trim()))paragraph.push(lines[i++].trim());
      out.push(`<p>${paragraph.map(inline).join(" ")}</p>`);
    }
    return `<article class="information-document">${out.join("")}</article>`;
  }
  async function loadMusic(){
    try{const r=await fetch("music/music-data.json");if(r.ok){const d=await r.json();musicTracks=d.tracks||[]}}catch(e){musicTracks=[]}
    if(!musicTracks.length)musicTracks=[{id:"demo-01",title:"Static Horizon",artist:"Nocturne Demo",album:"Nexus Archive",src:"",cover:"assets/images/placeholders/cover.svg"}];
    NN_AUDIO.setTracks(musicTracks);NN_UI.renderQueue();return musicTracks;
  }
  function renderMusic(){
    app.innerHTML=`<section class="music-page page-enter"><header class="roster-header"><div><span class="section-kicker">AUDIO TRANSMISSION</span><h1 class="section-title">MUSIC</h1></div><label class="music-volume">VOLUME <input id="music-volume" type="range" min="0" max="100" value="60"></label></header><div class="music-tools"><input id="music-search" type="search" placeholder="SEARCH TRACKS"><select id="music-sort"><option value="title">TITLE</option><option value="artist">ARTIST</option><option value="album">ALBUM</option></select></div><div id="track-list" class="track-list"></div></section>`;
    const settings=NN_UI.loadSettings();app.querySelector("#music-volume").value=Math.round((settings.music||.6)*100);
    app.querySelector("#music-volume").oninput=e=>{const s=NN_UI.loadSettings();s.music=e.target.value/100;NN_UI.saveSettings(s);NN_AUDIO.syncVolume()};
    app.querySelector("#music-search").oninput=drawTracks;app.querySelector("#music-sort").onchange=drawTracks;
    drawTracks();
  }
  function drawTracks(){
    const query=(app.querySelector("#music-search")?.value||"").toLowerCase();const sort=app.querySelector("#music-sort")?.value||"title";
    const list=[...musicTracks].filter(t=>`${t.title} ${t.artist} ${t.album}`.toLowerCase().includes(query)).sort((a,b)=>String(a[sort]||"").localeCompare(String(b[sort]||"")));
    app.querySelector("#track-list").innerHTML=list.map((t,i)=>`<div class="track-row"><button class="track-play" data-track="${NN_UI.escapeHtml(t.id)}">&#9654;</button><img src="${NN_UI.escapeHtml(t.cover||"assets/images/placeholders/cover.svg")}" alt=""><div class="track-name"><strong>${NN_UI.escapeHtml(t.title)}</strong><span>${NN_UI.escapeHtml(t.artist||"UNKNOWN")}</span></div><span class="track-album">${NN_UI.escapeHtml(t.album||"NO ALBUM")}</span><button class="track-add" data-add="${NN_UI.escapeHtml(t.id)}">+ QUEUE</button></div>`).join("")||'<div class="empty-state">NO TRACKS FOUND</div>';
    app.querySelectorAll("[data-track]").forEach(b=>b.onclick=()=>{const i=musicTracks.findIndex(t=>t.id===b.dataset.track);NN_UI.sfx("character");NN_AUDIO.playIndex(i)});
    app.querySelectorAll("[data-add]").forEach(b=>b.onclick=()=>{const t=musicTracks.find(x=>x.id===b.dataset.add);NN_AUDIO.addQueue(t);NN_UI.toast("ADDED TO QUEUE")});
  }
  function renderCredits(){
    app.innerHTML=`<section class="credits-page page-enter"><header><span class="section-kicker">PROJECT RECORD</span><h1 class="section-title">CREDITS</h1></header><div class="credits-grid hud-panel"><article><span>01 // DEVELOPMENT</span><h2>CAF DYC AFFY</h2><p>Project developer and interface design.</p></article><article><span>02 // DEMONSTRATION</span><h2>ORIGINAL PLACEHOLDERS</h2><p>Characters and interface artwork are fictional demonstration assets created for this archive.</p></article><article><span>03 // TECHNOLOGY</span><h2>WEB PLATFORM</h2><p>HTML5, CSS3, Vanilla JavaScript, GitHub Pages and the public GitHub REST API.</p></article><article><span>04 // CONTACT</span><h2>PROJECT LINK</h2><p><button id="credits-contact" class="enter-button">OPEN CHANNEL</button></p></article></div></section>`;
    app.querySelector("#credits-contact").onclick=()=>location.href=NN_CONFIG.contact;
  }
  function renderSettings(){
    const s=NN_UI.loadSettings();
    app.innerHTML=`<section class="settings-page page-enter"><header><span class="section-kicker">SYSTEM CONFIGURATION</span><h1 class="section-title">SETTINGS</h1></header><div class="settings-grid"><section class="hud-panel"><h2>AUDIO</h2><label>MASTER <input data-setting="master" type="range" min="0" max="100" value="${s.master*100}"></label><label>MUSIC <input data-setting="music" type="range" min="0" max="100" value="${s.music*100}"></label><label>SFX <input data-setting="sfx" type="range" min="0" max="100" value="${s.sfx*100}"></label><label class="toggle">MUTE ALL <input data-setting="mute" type="checkbox" ${s.mute?"checked":""}><span></span></label><label class="toggle">UI SOUNDS <input data-setting="uiSounds" type="checkbox" ${s.uiSounds?"checked":""}><span></span></label></section><section class="hud-panel"><h2>DISPLAY</h2><label class="toggle">BACKGROUND EFFECTS <input data-setting="background" type="checkbox" ${s.background?"checked":""}><span></span></label><label class="toggle">REDUCE MOTION <input data-setting="reduceMotion" type="checkbox" ${s.reduceMotion?"checked":""}><span></span></label><label>ANIMATION <select data-setting="animations"><option value="full" ${s.animations==="full"?"selected":""}>FULL</option><option value="reduced" ${s.animations==="reduced"?"selected":""}>REDUCED</option></select></label><label>INTERFACE SCALE <input data-setting="scale" type="range" min="85" max="115" value="${(s.scale||1)*100}"></label></section><section class="hud-panel"><h2>DATA</h2><button id="clear-cache" class="setting-button">CLEAR CHARACTER CACHE</button><button id="reset-queue" class="setting-button">RESET MUSIC QUEUE</button><button id="reset-settings" class="setting-button">RESTORE DEFAULTS</button><button id="fullscreen" class="setting-button">TOGGLE FULLSCREEN</button></section></div></section>`;
    app.querySelectorAll("[data-setting]").forEach(el=>el.onchange=()=>{const s=NN_UI.loadSettings();if(el.type==="checkbox")s[el.dataset.setting]=el.checked;else if(el.type==="range"){const n=Number(el.value);s[el.dataset.setting]=el.dataset.setting==="scale"?n/100:n/100}else s[el.dataset.setting]=el.value;NN_UI.saveSettings(s);NN_UI.applySettings();NN_AUDIO.syncVolume();NN_UI.sfx("toggle")});
    app.querySelector("#clear-cache").onclick=()=>{Object.keys(localStorage).filter(k=>k.startsWith(NN_CONFIG.cachePrefix+"catalog")).forEach(k=>localStorage.removeItem(k));NN_UI.toast("CHARACTER CACHE CLEARED")};
    app.querySelector("#reset-queue").onclick=()=>{NN_AUDIO.queue=[];NN_UI.renderQueue();NN_UI.toast("QUEUE RESET")};
    app.querySelector("#reset-settings").onclick=()=>{localStorage.removeItem("nn:settings");NN_UI.applySettings();NN_UI.toast("DEFAULT SETTINGS RESTORED");renderSettings()};
    app.querySelector("#fullscreen").onclick=()=>{if(!document.fullscreenElement)document.documentElement.requestFullscreen?.();else document.exitFullscreen?.()};
  }
  function formatDate(s){if(!s)return "DATE UNKNOWN";const d=new Date(s+"T00:00:00");return isNaN(d)?s:d.toLocaleDateString("en-US",{month:"short",day:"2-digit",year:"numeric"}).toUpperCase()}
  init();
})();
