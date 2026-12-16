/* أدوار المستخدمين — المالك كل حاجة، المدير كل الأقسام ما عدا صفحة المستخدمين،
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
  function hideTile(name){
    document.querySelectorAll('#unified-tiles button').forEach(function(b){
      if((b.textContent||'').trim()===name) b.remove();
    });
  }
  function adminView(){ hideTile('المستخدمين والصلاحيات'); }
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
    setTimeout(stripDone,800);
    if(!window.__ccTimer) window.__ccTimer=setInterval(function(){
      if(typeof token!=='undefined'&&token){ livePanels(); setTimeout(stripDone,800); }
    },30000);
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
