(function(){
  const listeners=new Set();
  function getPath(){
    const hash=location.hash.replace(/^#/,"");
    if(!hash) return "menu";
    return hash;
  }
  function navigate(route, replace=false){
    if(location.hash !== "#"+route) history[replace?"replaceState":"pushState"]({route},"","#"+route);
    emit();
  }
  function emit(){ listeners.forEach(fn=>fn(getPath())); }
  window.addEventListener("popstate",emit);
  window.addEventListener("hashchange",emit);
  window.NN_ROUTER={getPath,navigate,on(fn){listeners.add(fn);return ()=>listeners.delete(fn)}};
})();
