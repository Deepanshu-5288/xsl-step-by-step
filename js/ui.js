(function(){
  /* ---- config (change FEEDBACK_EMAIL to your own address) ---- */
  var FEEDBACK_EMAIL = 'deepanshugar55@gmail.com';

  /* ---- profile storage ---- */
  var PKEY = 'xslsbs:profile';
  function loadProf(){ try{ return JSON.parse(localStorage.getItem(PKEY)||'null')||{}; }catch(e){ return {}; } }
  function saveProf(p){ try{ localStorage.setItem(PKEY, JSON.stringify(p)); }catch(e){} }

  function initials(name){
    var w = (name||'').trim().split(/\s+/).filter(Boolean);
    if (!w.length) return '?';
    return (w[0][0]+(w.length>1?w[w.length-1][0]:'')).toUpperCase();
  }

  function updateProfileUI(){
    var p = loadProf(), name = p.name||'';
    document.getElementById('profInitials').textContent = name ? initials(name) : '?';
    document.getElementById('profName').textContent = name||'Profile';
  }

  /* ---- modals ---- */
  function openModal(id){ var el=document.getElementById(id); el.hidden=false; document.body.style.overflow='hidden'; var first=el.querySelector('input,textarea,select,button:not(.modal-close)'); if(first) setTimeout(function(){ first.focus(); },60); }
  function closeModal(id){ document.getElementById(id).hidden=true; document.body.style.overflow=''; }

  document.querySelectorAll('.modal-scrim').forEach(function(s){
    s.addEventListener('click', function(e){ if(e.target===s) closeModal(s.id); });
  });
  document.querySelectorAll('.modal-close').forEach(function(b){
    b.addEventListener('click', function(){ closeModal(b.closest('.modal-scrim').id); });
  });
  document.addEventListener('keydown', function(e){
    if(e.key==='Escape') document.querySelectorAll('.modal-scrim:not([hidden])').forEach(function(m){ closeModal(m.id); });
  });

  /* ---- profile modal ---- */
  function buildExportCode(){
    var exp={ profile:loadProf(), done:JSON.parse(localStorage.getItem('xslsbs:done')||'[]'), tasks:JSON.parse(localStorage.getItem('xslsbs:tasks')||'{}') };
    return btoa(unescape(encodeURIComponent(JSON.stringify(exp))));
  }

  document.getElementById('profileBtn').addEventListener('click', function(){
    var p = loadProf();
    document.getElementById('profNameInput').value = p.name||'';
    document.getElementById('profEmailInput').value = p.email||'';
    document.getElementById('exportCode').textContent = buildExportCode();
    document.getElementById('exportNote').textContent = '';
    openModal('profileModal');
  });

  document.getElementById('profCancelBtn').addEventListener('click', function(){ closeModal('profileModal'); });

  document.getElementById('profSaveBtn').addEventListener('click', function(){
    var p = loadProf();
    var name = document.getElementById('profNameInput').value.trim();
    var email = document.getElementById('profEmailInput').value.trim();
    if(name) p.name=name; else delete p.name;
    if(email) p.email=email; else delete p.email;
    saveProf(p);
    updateProfileUI();
    closeModal('profileModal');
  });

  document.getElementById('exportBtn').addEventListener('click', function(){
    var code = buildExportCode();
    document.getElementById('exportCode').textContent = code;
    var note = document.getElementById('exportNote');
    navigator.clipboard.writeText(code).then(function(){
      note.textContent = 'Copied! Paste it on your other device under Profile \u2192 Import.';
      note.className = 'form-note ok';
    }).catch(function(){
      note.textContent = 'Select the code above and copy it manually (Ctrl+C \u2022 Cmd+C).';
      note.className = 'form-note';
    });
  });

  document.getElementById('importBtn').addEventListener('click', function(){
    var code = prompt('Paste your progress code:');
    if(!code) return;
    try{
      var data = JSON.parse(decodeURIComponent(escape(atob(code.trim()))));
      if(data.done) localStorage.setItem('xslsbs:done', JSON.stringify(data.done));
      if(data.tasks) localStorage.setItem('xslsbs:tasks', JSON.stringify(data.tasks));
      if(data.profile) saveProf(data.profile);
      updateProfileUI();
      closeModal('profileModal');
      location.reload();
    }catch(e){ alert('That code is not valid. Make sure you copied the whole thing.'); }
  });

  /* ---- sidebar greeting patch ---- */
  var sideEl = document.getElementById('side');
  if(sideEl) new MutationObserver(function(){
    var prog = sideEl.querySelector('.prog');
    if(prog && !prog.dataset.gpatch){
      prog.dataset.gpatch='1';
      var p=loadProf();
      if(p.name){
        var g=document.createElement('p');
        g.style.cssText='margin:0 0 6px;font:600 14px var(--font-ui);color:var(--ink)';
        g.textContent='Hi, '+p.name.split(' ')[0]+'!';
        prog.insertBefore(g, prog.firstChild);
      }
    }
  }).observe(sideEl, {childList:true});

  /* ---- feedback modal ---- */
  document.getElementById('feedbackBtn').addEventListener('click', function(){
    var p=loadProf();
    if(p.name) document.getElementById('fbName').value=p.name;
    var sel=document.getElementById('fbPart');
    if(sel.options.length<=1 && window.__PARTS__){
      window.__PARTS__.forEach(function(pt){
        var o=document.createElement('option');
        o.value=pt.num; o.textContent='Part '+pt.num+': '+pt.short; sel.appendChild(o);
      });
    }
    document.getElementById('fbNote').textContent='';
    document.getElementById('fbNote').className='form-note';
    openModal('feedbackModal');
  });

  document.getElementById('fbCopyBtn').addEventListener('click', function(){
    var msg = document.getElementById('fbMsg').value.trim();
    if(!msg){ document.getElementById('fbNote').textContent='Add a message first.'; return; }
    var full = buildFeedbackText();
    navigator.clipboard.writeText(full).then(function(){
      var n=document.getElementById('fbNote');
      n.textContent='Copied! Paste it into an email to '+FEEDBACK_EMAIL;
      n.className='form-note ok';
    }).catch(function(){ document.getElementById('fbNote').textContent='Could not copy. Send it manually to '+FEEDBACK_EMAIL; });
  });

  document.getElementById('fbEmailBtn').addEventListener('click', function(){
    var msg = document.getElementById('fbMsg').value.trim();
    if(!msg){ var n=document.getElementById('fbNote'); n.textContent='Add a message first.'; n.className='form-note'; return; }
    var subject=buildFeedbackSubject(), body=buildFeedbackText();
    var link='mailto:'+FEEDBACK_EMAIL+'?subject='+encodeURIComponent(subject)+'&body='+encodeURIComponent(body);
    window.open(link,'_self');
    var n=document.getElementById('fbNote');
    n.textContent='Your email client should open. If it did not, use the Copy button instead.';
    n.className='form-note';
  });

  function typeLabel(v){ return {feedback:'Feedback',wrong:'Wrong/misleading content',missing:'Missing content',bug:'Bug report',other:'Other'}[v]||v; }

  function buildFeedbackSubject(){
    var type=document.getElementById('fbType').value;
    var pSel=document.getElementById('fbPart'); var pTxt=pSel.value?pSel.options[pSel.selectedIndex].text:'';
    return '[XSL Step by Step] '+typeLabel(type)+(pTxt?' \u2014 '+pTxt:'');
  }

  function buildFeedbackText(){
    var name=document.getElementById('fbName').value.trim();
    var type=document.getElementById('fbType').value;
    var pSel=document.getElementById('fbPart'); var pTxt=pSel.value?pSel.options[pSel.selectedIndex].text:'General';
    var msg=document.getElementById('fbMsg').value.trim();
    return (name?'From: '+name+'\n':'')+'Type: '+typeLabel(type)+'\nPart: '+pTxt+'\n\n'+msg;
  }

  updateProfileUI();
})();