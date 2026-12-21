(function(){
  const C=window.NN_CONFIG,PREFIX=C.cachePrefix+"catalog:";
  const fallback=[
    {id:"character-01",name:"VALE-01 // Kestrel",subtitle:"Vanguard Archivist",releaseDate:"2026-01-15",addedDate:"2026-01-15",description:"A precision scout built to navigate the ruins beyond the Nexus perimeter.",thumbnail:"assets/images/placeholders/character-01.svg",information:"karakter/character-01/information.md",tags:["Demo","Vanguard"],images:["assets/images/placeholders/character-01.svg"],videos:[],other:[]},
    {id:"character-02",name:"MIRA // Null Signal",subtitle:"Phase Interceptor",releaseDate:"2026-02-20",addedDate:"2026-02-20",description:"A signal thief who maps enemy movement before it becomes visible.",thumbnail:"assets/images/placeholders/character-02.svg",information:"karakter/character-02/information.md",tags:["Demo","Interceptor"],images:["assets/images/placeholders/character-02.svg"],videos:[],other:[]},
    {id:"character-03",name:"ORION // Glass Storm",subtitle:"Stratospheric Engineer",releaseDate:"2026-03-08",addedDate:"2026-03-08",description:"An orbital systems specialist recovering lost fragments of the old sky.",thumbnail:"assets/images/placeholders/character-03.svg",information:"karakter/character-03/information.md",tags:["Demo","Engineer"],images:["assets/images/placeholders/character-03.svg"],videos:[],other:[]}
  ];
  function cacheGet(){
    try{const v=JSON.parse(localStorage.getItem(PREFIX+"data"));if(v&&Date.now()-v.time<C.cacheTTL)return v.items}catch(e){}
    return null;
  }
  function cacheSet(items){try{localStorage.setItem(PREFIX+"data",JSON.stringify({time:Date.now(),items}))}catch(e){}}
  async function fetchJson(url,retries=2){
    for(let i=0;i<=retries;i++){
      try{
        const r=await fetch(url,{headers:{Accept:"application/vnd.github+json"}});
        if(r.status===403||r.status===429){throw new Error("RATE_LIMITED")}
        if(!r.ok)throw new Error("HTTP_"+r.status);
        return await r.json();
      }catch(e){if(i===retries)throw e;await new Promise(r=>setTimeout(r,500*(i+1)))}
    }
  }
  function resolveMedia(base,path,folder){if(!path)return "";if(/^https?:/.test(path))return path;let clean=path.replace(/^\/+/,"").replace(/^\.\/+/,"");
    const folderIndex=clean.indexOf(folder+"/");
    if(folderIndex>=0)clean=clean.slice(folderIndex);
    if(clean.startsWith(folder+"/"))return `https://raw.githubusercontent.com/${C.owner}/${C.repository}/${C.branch}/${clean}`;
    return base.replace(/\/$/,"")+"/"+clean;
  }
  async function loadCatalog(){
    const cached=cacheGet();if(cached)return cached;
    try{
      const tree=await fetchJson(`https://api.github.com/repos/${C.owner}/${C.repository}/git/trees/${C.branch}?recursive=1`);
      if(tree.truncated)throw new Error("TREE_TRUNCATED");
      const dataPaths=(tree.tree||[]).filter(x=>x.type==="blob"&&x.path.startsWith(C.characterFolder+"/")&&x.path.endsWith("/data.json"));
      if(!dataPaths.length)return fallback;
      const chars=await Promise.all(dataPaths.map(async item=>{
        const rawBase=`https://raw.githubusercontent.com/${C.owner}/${C.repository}/${C.branch}/${item.path.replace(/\/[^/]*$/,"")}`;
        try{
          const data=await fetchJson(`https://raw.githubusercontent.com/${C.owner}/${C.repository}/${C.branch}/${item.path}`);
          const folder=item.path.replace(/\/[^/]*$/,"");
          data.id=data.id||folder.split("/").pop();
          data.name=data.name||"Unnamed Character";
          data.subtitle=data.subtitle||"";
          data.description=data.description||"";
          data.releaseDate=data.releaseDate||data.addedDate||data.createdAt||"";
          data.addedDate=data.addedDate||data.releaseDate||"";
          data.thumbnail=resolveMedia(rawBase,data.thumbnail||"",folder);
          data.information=resolveMedia(rawBase,data.information||data.informasi||"",folder);
          data.images=(data.images&&data.images.length?data.images:(data.photos||[]).map(photo=>photo.src).filter(Boolean));
          if(!data.images.length)data.images=(tree.tree||[]).filter(x=>x.type==="blob"&&x.path.startsWith(folder+"/image/")).map(x=>`https://raw.githubusercontent.com/${C.owner}/${C.repository}/${C.branch}/${x.path}`);
          data.images=data.images.map(p=>resolveMedia(rawBase,p,folder));
          data.videos=(data.videos||[]).map(v=>({...v,src:resolveMedia(rawBase,v.src||v.url||"",folder)})).filter(v=>v.src);
          data.tags=data.tags||[data.tag].filter(Boolean);data.other=data.other||[];
          return data;
        }catch(e){return null}
      }));
      const valid=chars.filter(Boolean);if(!valid.length)return fallback;cacheSet(valid);return valid;
    }catch(e){
      window.NN_API_ERROR=e.message;return fallback;
    }
  }
  window.NN_GITHUB={loadCatalog,cacheGet,cacheSet,fallback};
})();
