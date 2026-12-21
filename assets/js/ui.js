(function(){
  let audio,settings;
  function loadSettings(){
    try{return Object.assign({master:.7,music:.6,sfx:.5,mute:false,uiSounds:true,animations:"full",background:true,reduceMotion:false,theme:"slate",scale:1},JSON.parse(localStorage.getItem("nn:settings")||"{}"))}catch(e){return {master:.7,music:.6,sfx:.5,mute:false,uiSounds:true,animations:"full",background:true,reduceMotion:false,theme:"slate",scale:1}}
  }
  function saveSettings(next){localStorage.setItem("nn:settings",JSON.stringify(next))}
  function toast(message,error=false){
    const el=document.createElement("div");el.className="toast"+(error?" error":"");el.textContent=message;
    document.getElementById("toast-region").appendChild(el);setTimeout(()=>el.remove(),2800);
  }
  function sfx(name){
    settings=loadSettings();
    if(!settings.uiSounds||settings.mute)return;
    try{
      const C=window.AudioContext||window.webkitAudioContext;if(!C)return;
      const ctx=sfx.ctx||(sfx.ctx=new C());const o=ctx.createOscillator(),g=ctx.createGain();
      const tones={hover:[440,.022],click:[640,.055],category:[350,.075],character:[190,.14],error:[105,.16],toggle:[540,.045],confirm:[780,.095],tab:[490,.04],audio:[330,.07],back:[260,.08],success:[880,.11],notification:[720,.13]};
      const [freq,duration]=tones[name]||tones.click;o.type=name==="character"?"triangle":name==="error"?"square":"sine";o.frequency.setValueAtTime(freq,ctx.currentTime);if(name==="confirm"||name==="success")o.frequency.exponentialRampToValueAtTime(freq*1.35,ctx.currentTime+duration*.65);
      g.gain.setValueAtTime(.0001,ctx.currentTime);g.gain.exponentialRampToValueAtTime(Math.max(.001,settings.sfx*settings.master*.12),ctx.currentTime+.008);
      g.gain.exponentialRampToValueAtTime(.0001,ctx.currentTime+duration);o.connect(g);g.connect(ctx.destination);o.start();o.stop(ctx.currentTime+duration+.02);
    }catch(e){}
  }
  function applySettings(){
    settings=loadSettings();document.documentElement.style.setProperty("--ui-scale",settings.scale||1);
    document.documentElement.dataset.theme=settings.theme||"slate";
    if(settings.reduceMotion||settings.animations==="reduced")document.documentElement.classList.add("reduce-motion");
    else document.documentElement.classList.remove("reduce-motion");
    const canvas=document.getElementById("particle-canvas");if(canvas)canvas.style.display=settings.background?"block":"none";
  }
  function initParticles(){
    const canvas=document.getElementById("particle-canvas"),ctx=canvas.getContext("2d");let w,h,raf;
    const points=[];
    function resize(){w=canvas.width=canvas.clientWidth*devicePixelRatio;h=canvas.height=canvas.clientHeight*devicePixelRatio}
    function draw(){
      ctx.clearRect(0,0,w,h);ctx.fillStyle="rgba(177,216,235,.22)";
      for(const p of points){p.x+=p.vx;p.y+=p.vy;if(p.x<0)p.x=w;if(p.x>w)p.x=0;if(p.y<0)p.y=h;if(p.y>h)p.y=0;ctx.fillRect(p.x,p.y,p.s,p.s)}
      if(!document.documentElement.classList.contains("reduce-motion"))raf=requestAnimationFrame(draw);else if(raf)cancelAnimationFrame(raf);
    }
    resize();for(let i=0;i<35;i++)points.push({x:Math.random()*w,y:Math.random()*h,vx:(Math.random()-.5)*.12*devicePixelRatio,vy:Math.random()*-.18*devicePixelRatio,s:Math.random()*1.5*devicePixelRatio+.5});
    addEventListener("resize",resize);draw();
  }
  function initAudio(){
    audio=document.getElementById("audio-element");
    const state=JSON.parse(localStorage.getItem("nn:player")||'{}');
    window.NN_AUDIO={audio,state,tracks:[],queue:[],currentIndex:-1,
      setTracks(tracks){this.tracks=tracks||[];if(this.queue.length===0)this.queue=[...this.tracks];},
      syncVolume(){const s=loadSettings();audio.volume= s.mute?0:(s.master||1)*(s.music||1)},
      async playIndex(index){if(!this.tracks[index])return;this.currentIndex=index;const t=this.tracks[index];audio.src=t.src;syncPlayer(t);await audio.play().catch(()=>toast("AUTOPLAY BLOCKED // PRESS PLAY"));localStorage.setItem("nn:player",JSON.stringify({index:idSafe(index),track:t.id||t.src}));},
      play(){if(!audio.src&&this.tracks.length)this.playIndex(0);else audio.play().catch(()=>toast("PLAYBACK UNAVAILABLE",true));},
      pause(){audio.pause()},next(){if(!this.tracks.length)return;this.playIndex((this.currentIndex+1)%this.tracks.length)},prev(){if(!this.tracks.length)return;this.playIndex((this.currentIndex-1+this.tracks.length)%this.tracks.length)},
      addQueue(track){this.queue.push(track);renderQueue()}
    };
    audio.addEventListener("ended",()=>window.NN_AUDIO.next());
    audio.addEventListener("timeupdate",()=>{const el=document.getElementById("player-progress");if(audio.duration&&!el.matches(":active"))el.value=(audio.currentTime/audio.duration)*100});
    document.getElementById("play-pause").addEventListener("click",()=>{if(audio.paused)window.NN_AUDIO.play();else window.NN_AUDIO.pause();});
    document.getElementById("prev-track").addEventListener("click",()=>window.NN_AUDIO.prev());
    document.getElementById("next-track").addEventListener("click",()=>window.NN_AUDIO.next());
    document.getElementById("player-progress").addEventListener("input",e=>{if(audio.duration)audio.currentTime=(e.target.value/100)*audio.duration});
    document.getElementById("mute-toggle").addEventListener("click",()=>{const s=loadSettings();s.mute=!s.mute;saveSettings(s);window.NN_AUDIO.syncVolume();applySettings();evolvingMute(s.mute)});
    document.getElementById("queue-toggle").addEventListener("click",()=>document.getElementById("queue-panel").classList.toggle("open"));
    document.getElementById("close-queue").addEventListener("click",()=>document.getElementById("queue-panel").classList.remove("open"));
  }
  function idSafe(v){return v}
  function evolvingMute(m){document.getElementById("mute-toggle").textContent=m?"MUTE":"AUD"}
  function syncPlayer(track){
    document.getElementById("music-player").classList.add("visible");
    document.getElementById("player-title").textContent=track.title||"UNTITLED";
    document.getElementById("player-artist").textContent=track.artist||"UNKNOWN";
    document.getElementById("player-cover").src=track.cover||"assets/images/placeholders/cover.svg";
  }
  function renderQueue(){const box=document.getElementById("queue-list");const q=window.NN_AUDIO.queue||[];box.innerHTML=q.map((t,i)=>`<div class="queue-row"><button data-play="${i}">${i+1}</button><span>${escapeHtml(t.title||"Untitled")}</span><button data-remove="${i}">&times;</button></div>`).join("")||'<div class="queue-row">QUEUE EMPTY</div>';
    box.querySelectorAll("[data-play]").forEach(b=>b.onclick=()=>window.NN_AUDIO.playIndex(Number(b.dataset.play)));
    box.querySelectorAll("[data-remove]").forEach(b=>b.onclick=()=>{window.NN_AUDIO.queue.splice(Number(b.dataset.remove),1);renderQueue()});
  }
  function escapeHtml(value){const d=document.createElement("div");d.textContent=value||"";return d.innerHTML}
  window.NN_UI={toast,sfx,applySettings,initParticles,initAudio,loadSettings,saveSettings,escapeHtml,renderQueue};
})();
