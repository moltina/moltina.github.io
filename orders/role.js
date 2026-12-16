/* أدوار المستخدمين — المالك كل حاجة، المدير كل الأقسام اللي مسموحة له،
   الكول سنتر الطلبات الحية بس، والكاشير على شاشة الفرع /live/ */
(function(){
  var role='';
  function q(s){return document.querySelector(s)}
  function stripDone(){document.querySelectorAll('.ldone').forEach(function(x){x.remove()})}
  function getRole(){
    if(role) return Promise.resolve(role);
    if(typeof token==='undefined'||!token) return Promise.resolve('');
    return moRpc('mo_who',{p_token:token}).then(function(w){
      role=(w&&w.ok&&w.role)||'';
      try{sessionStorage.setItem('mol-role',role)}catch(e){}
      return role;
    }).catch(function(){return ''});
  }
  function dropTiles(names){
    try{
      for(var i=0;i<unifiedGroups.length;i++){
        unifiedGroups[i][1]=unifiedGroups[i][1].filter(function(t){return names.indexOf(t[0])<0});
      }
      if(typeof unifiedTiles==='function') unifiedTiles();
    }catch(e){}
  }
  function adminView(){
    dropTiles(['users','menu','branch-data']);
    if(String(location.hash).indexOf('s=users')>=0) location.hash='';
  }
  function callcenterView(){
    var chips=q('#chips'); if(chips) chips.style.display='none';
    var home=q('#unified-home'); if(home) home.hidden=true;
    var g=q('#unified-groups'); if(g) g.style.display='none';
    var t=q('#unified-tiles'); if(t) t.style.display='none';
    var bar=q('#unified-viewbar'); if(bar) bar.hidden=true;
    document.querySelectorAll('[data-unified-view]').forEach(function(el){
      el.hidden = el.getAttribute('data-unified-view')!=='live';
    });
    if(typeof livePanels==='function') livePanels();
    if(!window.__ccTimer) window.__ccTimer=setInterval(function(){
      if(typeof token!=='undefined'&&token) livePanels();
    },30000);
  }
  var _lp=window.livePanels;
  if(typeof _lp==='function'){
    window.livePanels=async function(){
      var p=_lp.apply(this,arguments);
      try{await p}catch(e){}
      stripDone();
      return p;
    };
  }
  var _load=window.load;
  if(typeof _load==='function'){
    window.load=async function(){
      try{
        var r=await getRole();
        if(r==='cashier'){
          try{localStorage.setItem('mol-live',token);localStorage.setItem('mol-live-role','cashier')}catch(e){}
          location.replace('/live/');
          return;
        }
        if(r==='callcenter'){
          q('#login').classList.add('hide');
          q('#app').classList.remove('hide');
          callcenterView();
          return;
        }
        if(r==='admin') adminView();
      }catch(e){}
      return _load.apply(this,arguments);
    };
  }
})();
