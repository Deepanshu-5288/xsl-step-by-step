(function(){
  var P = window.__PARTS__, L = window.__LINKS__;
  var GROUPS = [
    {name:"Beginner", range:[1,6], blurb:"Read and write simple stylesheets: loops, conditions, sorting and HTML output."},
    {name:"Intermediate", range:[7,9], blurb:"Use variables, parameters, keys, grouping, namespaces and every output type."},
    {name:"Advanced", range:[10,12], blurb:"Use XSLT 2.0 and 3.0, build PDFs, debug and design real mappings."},
    {name:"Practice and reference", range:[13,14], blurb:"Prove it with exercises and projects, then keep the cheat sheet close."},
    {name:"Going further", range:[15,16], blurb:"Handle real jobs: common recipes, security, using XSLT from code, testing and tuning."}
  ];
  var NUMWORDS = {14:"Fourteen",15:"Fifteen",16:"Sixteen"};
  var F = window.__FILES__, ANS = window.__ANS__, SETUP = window.__SETUP__; var PGD = window.__PG__ || [];
  var CHECK = '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 8.5l3 3 7-7.5"/></svg>';
  var ARROW = '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M8 3v10M3.5 8.5 8 13l4.5-4.5"/></svg>';
  var $ = function(s, r){ return (r||document).querySelector(s); };
  var esc = function(s){ return String(s).replace(/[&<>"]/g, function(c){ return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]; }); };

  var store = {
    get: function(k, d){ try { var v = localStorage.getItem("xslsbs:"+k); return v == null ? d : JSON.parse(v); } catch(e){ return d; } },
    set: function(k, v){ try { localStorage.setItem("xslsbs:"+k, JSON.stringify(v)); } catch(e){} }
  };
  var done = new Set(store.get("done", []));
  var current = null;           // number of the part on screen, or 0 for home
  var headToPart = {};
  P.forEach(function(p){ p.heads.forEach(function(h){ headToPart[h.id] = p.num; }); p.chunks.forEach(function(c){ c.xl = (c.t+" "+c.x).toLowerCase(); }); });

  function groupOf(n){ return GROUPS.filter(function(g){ return n >= g.range[0] && n <= g.range[1]; })[0]; }
  function saveDone(){ store.set("done", Array.from(done)); }

  /* ---------- theme ---------- */
  function applyTheme(t){ if (t) document.documentElement.setAttribute("data-theme", t); else document.documentElement.removeAttribute("data-theme"); }
  var savedTheme = store.get("theme", null); if (savedTheme) applyTheme(savedTheme);
  $("#themeBtn").addEventListener("click", function(){
    var cur = document.documentElement.getAttribute("data-theme");
    var dark = cur ? cur === "dark" : window.matchMedia("(prefers-color-scheme: dark)").matches;
    var next = dark ? "light" : "dark"; applyTheme(next); store.set("theme", next);
  });

  /* ---------- sidebar ---------- */
  function renderSide(){
    var h = '<a class="it home'+(current===0?' on':'')+'" href="#home"><span class="badge" aria-hidden="true">&#8962;</span>Course overview</a>';
    GROUPS.forEach(function(g){
      h += '<h2>'+esc(g.name)+'</h2>';
      for (var n = g.range[0]; n <= g.range[1]; n++){
        var p = P[n-1], isDone = done.has(n);
        h += '<a class="it'+(current===n?' on':'')+(isDone?' is-done':'')+'" href="#part-'+n+'"'+(current===n?' aria-current="page"':'')+'>'
          + '<span class="badge" aria-hidden="true">'+(isDone?CHECK:n)+'</span><span>'+esc(p.short)+'</span></a>';
      }
    });
    h += '<h2>Reference</h2><a class="it'+(current===-1?' on':'')+'" href="#files"'+(current===-1?' aria-current="page"':'')+'><span class="badge" aria-hidden="true">F</span><span>Sample files</span></a>';
    h += '<div class="prog"><strong style="color:var(--ink)">'+done.size+' of '+P.length+' parts done</strong>'
      + '<div class="bar" role="progressbar" aria-valuemin="0" aria-valuemax="'+P.length+'" aria-valuenow="'+done.size+'"><i style="width:'+Math.round(done.size/P.length*100)+'%"></i></div>'
      + '<button class="linkbtn" id="resetBtn" type="button">Reset progress</button></div>';
    $("#side").innerHTML = h;
    var rb = $("#resetBtn");
    rb.addEventListener("click", function(){
      if (rb.dataset.arm){ done.clear(); saveDone(); store.set("tasks", {}); store.set("last", 0); render(); return; }
      rb.dataset.arm = "1"; rb.textContent = "Click again to clear all progress";
      setTimeout(function(){ if (rb.isConnected){ delete rb.dataset.arm; rb.textContent = "Reset progress"; } }, 4000);
    });
  }

  /* ---------- home ---------- */
  function renderHome(){
    var last = store.get("last", 0);
    var next = null; for (var i = 1; i <= P.length; i++){ if (!done.has(i)){ next = i; break; } }
    var resume = last && P[last-1] ? last : next;
    var primary = resume && resume > 1 || (resume === 1 && done.size) ?
      '<a class="btn primary" href="#part-'+resume+'">Continue: Part '+resume+'</a><a class="btn" href="#part-1">Start from Part 1</a>' :
      '<a class="btn primary" href="#part-1">Start with Part 1</a><a class="btn" href="#part-2">Jump to setup</a>';
    var total = P.reduce(function(a,p){ return a + p.minutes; }, 0);
    var h = '<section class="hero"><div>'
      + '<p class="eyebrow">XSLT 1.0 &middot; 2.0 &middot; 3.0 &middot; XPath &middot; XSL-FO</p>'
      + '<h1 class="display">Learn XSLT, one small step at a time</h1>'
      + '<p class="sub">'+(NUMWORDS[P.length]||P.length)+' parts take you from your first stylesheet to grouping, JSON, PDFs, real integration work and safe, tested delivery. Every example was run, and the output you see is the real output.</p>'
      + '<div class="cta">'+primary+'</div>'
      + '<p class="meta">About '+Math.round(total/60)+' hours of reading &middot; '+P.length+' parts &middot; '+PGD.length+' live playgrounds &middot; exercises and answers included</p>'
      + '</div>'
      + '<div class="flow" aria-label="A transformation: XML in, rule, HTML out">'
      + '<div class="card"><h3>1 &middot; Your data <b>XML</b></h3><pre><code class="language-xml">&lt;person&gt;\n  &lt;name&gt;Asha&lt;/name&gt;\n&lt;/person&gt;</code></pre></div>'
      + '<div class="arrow">'+ARROW+'</div>'
      + '<div class="card"><h3>2 &middot; Your rule <b>XSLT</b></h3><pre><code class="language-xml">&lt;xsl:template match="/person"&gt;\n  &lt;p&gt;Hello, &lt;xsl:value-of select="name"/&gt;&lt;/p&gt;\n&lt;/xsl:template&gt;</code></pre></div>'
      + '<div class="arrow">'+ARROW+'</div>'
      + '<div class="card"><h3>3 &middot; The result <b>HTML</b></h3><pre><code class="language-xml">&lt;p&gt;Hello, Asha&lt;/p&gt;</code></pre></div>'
      + '</div></section>';

    h += '<section class="sect"><h2>Your path</h2><p class="lede">Read in order. Each part builds on the one before.</p><div class="paths">';
    GROUPS.forEach(function(g){
      var chips = ""; for (var n = g.range[0]; n <= g.range[1]; n++) chips += '<a class="chip'+(done.has(n)?' is-done':'')+'" href="#part-'+n+'" title="'+esc(P[n-1].short)+'">'+n+'</a>';
      h += '<div class="path"><span class="range">Parts '+g.range[0]+(g.range[1]>g.range[0]?'&ndash;'+g.range[1]:'')+'</span><h3>'+esc(g.name)+'</h3><p>'+esc(g.blurb)+'</p><div class="chips">'+chips+'</div></div>';
    });
    h += '</div></section>';

    h += '<section class="sect"><h2>Keep within reach</h2><p class="lede">The pages you will open again and again.</p><div class="quick">'
      + '<a href="#'+L.cheat+'"><b>Cheat sheet</b><span>XPath, elements, priorities</span></a>'
      + '<a href="#part-2"><b>Setup</b><span>Run XSLT in five minutes</span></a>'
      + '<a href="#'+L.quiz+'"><b>Quick quiz</b><span>30 questions</span></a>'
      + '<a href="#'+L.challenges+'"><b>Coding challenges</b><span>12 stylesheets to write</span></a>'
      + '<a href="#files"><b>Sample files</b><span>All data files in one script</span></a>'
      + '<a href="#'+L.security+'"><b>Security</b><span>Safe handling of outside XML</span></a>'
      + '<a href="#'+L.testing+'"><b>Testing</b><span>Golden files and schemas</span></a>'
      + '<a href="#'+L.glossary+'"><b>Glossary</b><span>Plain-words definitions</span></a></div></section>';

    h += '<section class="sect"><h2>All parts</h2><p class="lede">What each part covers.</p><div class="toc-all">';
    P.forEach(function(p){
      h += '<a href="#part-'+p.num+'"><span class="n">'+String(p.num).padStart(2,"0")+'</span><span class="t">'+esc(p.short)+'<span class="d">'+esc(p.summary)+'</span></span><span class="m">'+(done.has(p.num)?'Done':p.minutes+' min')+'</span></a>';
    });
    h += '</div></section>';
    h += '<p class="foot">Every example was tested with xsltproc (libxslt 1.1.39) for XSLT 1.0, Saxon-HE 12.5 for XSLT 2.0 and 3.0, and Apache FOP 2.12 for PDF. Your progress is saved in this browser only.</p>';
    $("#main").innerHTML = h;
    highlight($("#main"));
  }

  /* ---------- lesson ---------- */
  function renderPart(n){
    var p = P[n-1], g = groupOf(n), isDone = done.has(n);
    var toc = '<h2>On this page</h2>' + p.heads.map(function(h){
      return '<a class="l'+h.level+'" href="#'+h.id+'" data-t="'+h.id+'">'+esc(h.text.replace(/#$/,'').trim())+'</a>';
    }).join("");
    var prev = P[n-2], next = P[n];
    var pager = '<nav class="pager" aria-label="Previous and next part">'
      + (prev ? '<a class="pv" href="#part-'+prev.num+'"><small>Previous</small><b>Part '+prev.num+': '+esc(prev.short)+'</b></a>' : '')
      + (next ? '<a class="nx" href="#part-'+next.num+'"><small>Next</small><b>Part '+next.num+': '+esc(next.short)+'</b></a>' : '<a class="nx" href="#home"><small>You reached the end</small><b>Back to the course overview</b></a>')
      + '</nav>';
    var h = '<div class="lesson"><header class="lesson-head"><div><p class="crumb">'+esc(g.name)+' &middot; Part '+n+' of '+P.length+' &middot; '+p.minutes+' min read</p><h1>'+esc(p.title)+'</h1></div>'
      + '<button class="doneBtn" id="doneBtn" type="button" aria-pressed="'+isDone+'">'+CHECK+'<span>'+(isDone?'Done':'Mark as done')+'</span></button></header>'
      + '<article id="art">'+p.html+'</article><aside class="tocr" id="tocr" aria-label="On this page">'+toc+'</aside>'
      + '<div style="grid-column:1/-1;display:flex;justify-content:flex-start;margin-top:28px"><button class="doneBtn" id="doneBtn2" type="button" aria-pressed="'+isDone+'">'+CHECK+'<span>'+(isDone?'Done':'Mark this part as done')+'</span></button></div>'
      + pager + '</div>';
    $("#main").innerHTML = h;
    var art = $("#art");
    highlight(art);
    // interactive checklists
    var tasks = store.get("tasks", {});
    art.querySelectorAll("input.task").forEach(function(inp){
      var key = n+"-"+inp.dataset.i; inp.checked = !!tasks[key];
      inp.addEventListener("change", function(){ var t = store.get("tasks", {}); if (inp.checked) t[key] = 1; else delete t[key]; store.set("tasks", t); });
    });
    art.querySelectorAll(".ans").forEach(function(d){
      var key = d.dataset.a; if (!ANS[key]) return;
      d.innerHTML = '<details><summary>Show the answers</summary><div class="ans-body"></div></details>';
      var det = d.firstChild, body = det.querySelector(".ans-body");
      det.addEventListener("toggle", function(){ if (det.open && !body.dataset.ready){ body.innerHTML = ANS[key]; body.dataset.ready = "1"; highlight(body); } });
    });
    buildPg(art);
    function toggle(){ if (done.has(n)) done.delete(n); else done.add(n); saveDone(); render(false); }
    $("#doneBtn").addEventListener("click", toggle); $("#doneBtn2").addEventListener("click", toggle);
    store.set("last", n);
  }


  /* ---------- live practice boxes ---------- */
  var POLY = "https://cdn.jsdelivr.net/npm/xslt-polyfill@1.0.23/xslt-polyfill.min.js";
  var NATIVE = (typeof window.XSLTProcessor === "function" && /native code/.test(String(window.XSLTProcessor))) ? window.XSLTProcessor : null;
  var SMOKE_XSL = '<xsl:stylesheet version="1.0" xmlns:xsl="http://www.w3.org/1999/XSL/Transform"><xsl:output method="text"/><xsl:template match="/"><xsl:value-of select="1+1"/></xsl:template></xsl:stylesheet>';
  function smoke(P){
    var d = new DOMParser(), pr = new P();
    pr.importStylesheet(d.parseFromString(SMOKE_XSL, "application/xml"));
    var o = pr.transformToDocument(d.parseFromString("<a/>", "application/xml"));
    return !!o && !!o.documentElement && /2/.test(o.documentElement.textContent);
  }
  var engineP = null, TAP = null;
  function loadEngine(){
    if (engineP) return engineP;
    ["error", "warn"].forEach(function(k){
      var orig = console[k];
      console[k] = function(){ if (TAP) TAP.push([].slice.call(arguments).join(" ")); return orig.apply(console, arguments); };
    });
    engineP = new Promise(function(resolve){
      var done = false, tries = 0, timer = null, poll = null;
      function fallback(){ return NATIVE ? { kind: "native", P: NATIVE } : { kind: "none", P: null }; }
      function fin(r){ if (done) return; done = true; clearTimeout(timer); clearInterval(poll); resolve(r); }
      timer = setTimeout(function(){ fin(fallback()); }, 25000);
      try {
        window.xsltUsePolyfillAlways = true;
        var sc = document.createElement("script");
        sc.src = POLY; sc.async = true;
        sc.onerror = function(){ fin(fallback()); };
        sc.onload = function(){
          poll = setInterval(function(){
            tries++;
            try { var P = window.XSLTProcessor; if (smoke(P)) fin({ kind: "wasm", P: P }); }
            catch (e) { if (tries > 200) fin(fallback()); }
          }, 100);
        };
        document.head.appendChild(sc);
      } catch (e) { fin(fallback()); }
    });
    return engineP;
  }
  function xmlParse(text, what){
    var d = new DOMParser().parseFromString(text, "application/xml");
    var err = d.getElementsByTagName("parsererror")[0];
    if (err) {
      var raw = err.textContent.replace(/\s+/g, " ").trim(), m = raw.match(/error on line (\d+) at column (\d+): (.*?)(?:Below is a rendering.*)?$/i);
      throw new Error(what + " is not well-formed XML.\n" + (m ? "Line " + m[1] + ", column " + m[2] + ": " + m[3].trim() : raw.slice(0, 320)));
    }
    return d;
  }
  function prettyXml(x){
    var pad = 0;
    return x.replace(/>\s*</g, "><").replace(/(>)(<)(\/*)/g, "$1\n$2$3").split("\n").map(function(t){
      if (/^<\//.test(t)) pad = Math.max(0, pad - 1);
      var line = new Array(pad + 1).join("  ") + t;
      if (/^<[^\/!?][^>]*[^\/]>$/.test(t)) pad++;
      return line;
    }).join("\n");
  }
  function cleanMsgs(msgs){
    var seen = {}, out = [];
    msgs.join("\n").split("\n").forEach(function(l){
      l = l.replace(/file \S+ line (\d+)/, "line $1").trim();
      if (!l || /have been deprecated by all browsers/.test(l) || seen[l]) return;
      seen[l] = 1; out.push(l);
    });
    return out.join("\n");
  }
  function runXslt(P, xmlText, xslText){
    var xml = xmlParse(xmlText, "The input XML"), xsl = xmlParse(xslText, "The stylesheet");
    var msgs = [];
    var out, thrown = null;
    TAP = msgs;
    try {
      var proc = new P();
      proc.importStylesheet(xsl);
      out = proc.transformToDocument(xml);
    } catch (e) { thrown = e; }
    finally { TAP = null; }
    var detail = cleanMsgs(msgs);
    var hardErr = /error/i.test(detail);
    var raw = out && out.documentElement ? out.documentElement.textContent : "";
    if (thrown || hardErr || !out || !out.documentElement || /This page contains the following errors/.test(raw)) {
      throw new Error("The stylesheet could not be run.\n" + (detail || (thrown && thrown.message) || "Check the xsl: tags, the xmlns:xsl line and the paths in select and match."));
    }
    var o = xsl.getElementsByTagNameNS("http://www.w3.org/1999/XSL/Transform", "output")[0];
    var method = o ? (o.getAttribute("method") || "") : "";
    var indent = o && o.getAttribute("indent") === "yes";
    if (method === "text") return out.documentElement.textContent;
    var txt;
    if (out.documentElement.localName === "html" && out.contentType && /html/.test(out.contentType) && method !== "xml") txt = out.documentElement.outerHTML;
    else txt = new XMLSerializer().serializeToString(out);
    txt = txt.replace(/<head>\s*<\/head>\s*/, "");
    return indent ? prettyXml(txt) : txt;
  }
  function squash(s){ return String(s).replace(/<\?xml[^>]*\?>\s*/, "").split("\n").map(function(l){ return l.replace(/\s+/g, " ").trim(); }).filter(Boolean); }
  function buildPg(root){
    var boxes = root.querySelectorAll(".pg"); if (!boxes.length) return;
    var enginePromise = loadEngine();
    boxes.forEach(function(box){
      var g = PGD[+box.dataset.pg]; if (!g || box.dataset.ready) return; box.dataset.ready = "1";
      var chal = g.kind === "challenge";
      var uid = "pg" + box.dataset.pg;
      var cur = "xsl", text = { xsl: g.xsl, xml: g.xml }, eng = null, ran = false;
      box.innerHTML =
        '<div class="pg-head"><p class="pg-kicker">' + (chal ? 'Challenge' : 'Try it live') + '</p><p class="pg-title">' + esc(g.title) + '</p><p class="pg-intro">' + g.intro + '</p></div>'
        + '<div class="pg-tabs" role="tablist"><button type="button" class="pg-tab" role="tab" aria-selected="true" data-t="xsl">Stylesheet (XSL)</button>'
        + '<button type="button" class="pg-tab" role="tab" aria-selected="false" data-t="xml">Input XML (' + esc(g.xmlName) + ')</button></div>'
        + '<textarea id="' + uid + '-ta" spellcheck="false" autocomplete="off" autocapitalize="off" aria-label="Editor"></textarea>'
        + '<div class="pg-bar"><button type="button" class="btn primary pg-run" disabled>Run</button>'
        + (chal ? '<button type="button" class="btn pg-check" disabled>Check</button><button type="button" class="btn pg-show">Show expected output</button>' : '')
        + '<button type="button" class="btn pg-reset">Reset</button>'
        + '<span class="pg-status" aria-live="polite">Loading the XSLT engine...</span></div>'
        + '<p class="pg-out-label">Output</p><pre class="pg-out" aria-live="polite"></pre>'
        + '<p class="pg-tries-h">' + (chal ? 'Hint' : 'Things to try') + '</p><ul class="pg-tries">' + g.tries.map(function(t){ return '<li>' + t + '</li>'; }).join("") + '</ul>';
      var ta = box.querySelector("textarea"), out = box.querySelector(".pg-out"), lab = box.querySelector(".pg-out-label"), st = box.querySelector(".pg-status");
      var runB = box.querySelector(".pg-run"), chkB = box.querySelector(".pg-check"), showB = box.querySelector(".pg-show");
      function size(){ var n = Math.min(22, Math.max(7, ta.value.split("\n").length + 1)); ta.rows = n; ta.style.height = "auto"; }
      function show(){ ta.value = text[cur]; size(); }
      function showOut(t, isErr, label){ out.textContent = String(t).replace(/^(\s*\n)+/, ""); out.classList.toggle("err", !!isErr); lab.textContent = label; }
      var expShown = g.expected;
      if (/<xsl:output[^>]*indent="yes"/.test(g.xsl) && /^</.test(expShown) && !/method="text"/.test(g.xsl)) expShown = prettyXml(expShown.replace(/<\?xml[^>]*\?>\s*/, "")).replace(/<head>\s*<\/head>\s*/, "");
      function original(){ if (chal) showOut("Press Run to see your output.", false, "Output"); else showOut(expShown, false, eng && eng.kind !== "none" ? "Output (from the original code)" : "Output"); }
      show(); original();
      enginePromise.then(function(e){
        eng = e;
        if (e.kind === "none") {
          st.textContent = "This browser could not start an XSLT engine, so Run is switched off." + (chal ? "" : " The output below is the real output of the original code.");
        } else {
          runB.disabled = false; if (chkB) chkB.disabled = false;
          st.textContent = "Press Run, or Ctrl+Enter, to see your result.";
        }
        if (!chal) original();
      });
      box.querySelectorAll(".pg-tab").forEach(function(b){
        b.addEventListener("click", function(){
          text[cur] = ta.value; cur = b.dataset.t; show();
          box.querySelectorAll(".pg-tab").forEach(function(o){ o.setAttribute("aria-selected", o === b ? "true" : "false"); });
        });
      });
      ta.addEventListener("input", function(){ text[cur] = ta.value; size(); });
      function run(){
        if (!eng || eng.kind === "none") return null;
        text[cur] = ta.value; ran = true;
        try {
          var r = runXslt(eng.P, text.xml, text.xsl);
          showOut(r.trim() === "" ? "(The result is empty. Check the paths in select and match.)" : r, false, "Output (your result)");
          st.textContent = "Done.";
          return r;
        } catch (e) { showOut(e.message, true, "Problem"); st.textContent = "Nothing was produced. Fix the problem and press Run again."; return null; }
      }
      runB.addEventListener("click", run);
      if (chkB) chkB.addEventListener("click", function(){
        var r = run(); if (r === null) return;
        var mine = squash(r), want = squash(g.expected), bad = -1;
        for (var i = 0; i < Math.max(mine.length, want.length); i++) { if (mine[i] !== want[i]) { bad = i; break; } }
        if (bad < 0) { st.textContent = "Correct. Your output matches the expected output."; st.style.color = "var(--accent)"; }
        else {
          st.style.color = "";
          st.textContent = "Not the same yet. " + (mine.length !== want.length ? "Your output has " + mine.length + " lines, the expected one has " + want.length + ". " : "") + "First difference is on line " + (bad + 1) + ".";
        }
      });
      if (showB) showB.addEventListener("click", function(){ showOut(g.expected, false, "Expected output"); });
      box.querySelector(".pg-reset").addEventListener("click", function(){
        text = { xsl: g.xsl, xml: g.xml }; show(); original(); ran = false; st.style.color = "";
        if (eng && eng.kind !== "none") st.textContent = "Back to the original.";
      });
      ta.addEventListener("keydown", function(e){
        if ((e.ctrlKey || e.metaKey) && e.key === "Enter") { e.preventDefault(); (chal && chkB ? chkB : runB).click(); }
        else if (e.key === "Tab" && !e.shiftKey && !e.ctrlKey && !e.metaKey && !e.altKey) {
          e.preventDefault(); var a = ta.selectionStart, b = ta.selectionEnd;
          ta.value = ta.value.slice(0, a) + "  " + ta.value.slice(b); ta.selectionStart = ta.selectionEnd = a + 2; text[cur] = ta.value;
        }
      });
    });
  }

  function renderFiles(){
    var h = '<div class="lesson single"><header class="lesson-head"><div><p class="crumb">Reference</p><h1>Sample files</h1></div></header><article id="art">'
      + '<p class="lead">The tutorial uses a few small data files again and again. Create all '+F.length+' in one step, or copy them one at a time.</p>'
      + '<h3>Create them all at once</h3>'
      + '<p>Save the script as <code>make-samples.sh</code> and run <code>bash make-samples.sh</code>. It makes a folder called <code>xsl-practice</code> with every file below. It works on Linux and macOS. On Windows, run it in Git Bash or WSL.</p>'
      + '<div class="setup"><button class="btn primary" id="copySetup" type="button">Copy the setup script</button><span id="copyNote" style="font-size:14px;color:var(--muted)"></span></div>'
      + '<h3>Or copy one file</h3><p>Open a file to see it, and copy it with the button.</p>';
    F.forEach(function(f){
      var lang = /\.csv$/.test(f.name) ? "text" : "xml";
      h += '<details class="file"><summary><b>'+esc(f.name)+'</b><span>'+esc(f.desc)+'</span></summary>'
        + '<figure class="code lang-'+lang+'"><figcaption><span>'+esc(f.name)+'</span><button type="button" class="copy" aria-label="Copy '+esc(f.name)+'">Copy</button></figcaption><pre><code class="language-'+lang+'">'+esc(f.content)+'</code></pre></figure></details>';
    });
    h += '</article></div>';
    $("#main").innerHTML = h;
    highlight($("#main"));
    $("#copySetup").addEventListener("click", function(){
      var note = $("#copyNote");
      function ok(){ note.textContent = "Copied! Paste into make-samples.sh, then run: bash make-samples.sh"; }
      function fail(){ note.textContent = "Your browser blocked copying. Open a file below and select its text instead."; }
      try { navigator.clipboard.writeText(SETUP).then(ok, fail); } catch(e){ fail(); }
    });
  }

  function highlight(root){
    if (!window.hljs) return;
    root.querySelectorAll("code[class*='language-']").forEach(function(el){
      if (/language-text/.test(el.className)) return;
      try { window.hljs.highlightElement(el); } catch(e){}
    });
    root.querySelectorAll(".hljs-name").forEach(function(el){ if (/^xsl:/.test(el.textContent)) el.classList.add("is-xsl"); });
  }

  /* ---------- router ---------- */
  function render(scroll){
    var h = decodeURIComponent(location.hash.slice(1)), m, anchor = null, n = 0;
    if (h === "files") n = -1;
    else if ((m = /^part-(\d+)$/.exec(h)) && P[m[1]-1]) n = +m[1];
    else if (/^h-\d+$/.test(h) && headToPart[h]) { n = headToPart[h]; anchor = h; }
    var changed = n !== current || scroll === true;
    var wasArt = $("#art");
    var keepY = (!changed && scroll === false) ? window.scrollY : null;
    current = n;
    renderSide();
    if (n === 0) renderHome(); else if (n === -1) renderFiles(); else renderPart(n);
    document.title = n > 0 ? "Part "+n+": "+P[n-1].short+" | XSL Step by Step" : (n === -1 ? "Sample files | XSL Step by Step" : "XSL Step by Step");
    closeMenu();
    requestAnimationFrame(function(){
      if (keepY !== null) { window.scrollTo(0, keepY); }
      else if (anchor) { var el = document.getElementById(anchor); if (el) el.scrollIntoView(); }
      else window.scrollTo(0, 0);
      watchToc();
    });
  }
  window.addEventListener("hashchange", function(){ render(true); });

  /* ---------- toc highlight ---------- */
  var ticking = false;
  function watchToc(){
    var toc = $("#tocr"); if (!toc) return;
    var links = Array.prototype.slice.call(toc.querySelectorAll("a"));
    var heads = links.map(function(a){ return document.getElementById(a.dataset.t); });
    var y = 130, idx = -1;
    heads.forEach(function(el, i){ if (el && el.getBoundingClientRect().top < y) idx = i; });
    links.forEach(function(a, i){ a.classList.toggle("on", i === idx); });
  }
  window.addEventListener("scroll", function(){ if (!ticking){ ticking = true; requestAnimationFrame(function(){ ticking = false; watchToc(); }); } }, {passive:true});

  /* ---------- copy buttons ---------- */
  document.addEventListener("click", function(e){
    var b = e.target.closest && e.target.closest("button.copy"); if (!b) return;
    var pre = b.closest("figure").querySelector("pre"), txt = pre.textContent;
    function ok(){ b.textContent = "Copied"; setTimeout(function(){ b.textContent = "Copy"; }, 1400); }
    function fallback(){ var r = document.createRange(); r.selectNodeContents(pre); var s = getSelection(); s.removeAllRanges(); s.addRange(r); b.textContent = "Press Ctrl+C"; setTimeout(function(){ b.textContent = "Copy"; }, 2200); }
    try { navigator.clipboard.writeText(txt).then(ok, fallback); } catch(err){ fallback(); }
  });

  /* ---------- mobile menu ---------- */
  function closeMenu(){ $("#side").classList.remove("open"); $("#scrim").classList.remove("open"); $("#menuBtn").setAttribute("aria-expanded","false"); }
  $("#menuBtn").addEventListener("click", function(){ var o = $("#side").classList.toggle("open"); $("#scrim").classList.toggle("open", o); this.setAttribute("aria-expanded", String(o)); });
  $("#scrim").addEventListener("click", closeMenu);

  /* ---------- search ---------- */
  var q = $("#q"), box = $("#results"), sel = -1, hits = [];
  function search(term){
    var words = term.toLowerCase().split(/\s+/).filter(function(w){ return w.length > 1; });
    if (!words.length) return [];
    var out = [];
    P.forEach(function(p){
      p.chunks.forEach(function(c){
        var score = 0, ok = true, tl = c.t.toLowerCase();
        for (var i = 0; i < words.length; i++){
          var w = words[i], at = c.xl.indexOf(w);
          if (at < 0){ ok = false; break; }
          var cnt = 0, pos = at; while (pos >= 0 && cnt < 6){ cnt++; pos = c.xl.indexOf(w, pos + w.length); }
          score += cnt + (tl.indexOf(w) >= 0 ? 8 : 0);
        }
        if (ok) out.push({c:c, p:p, score:score, w:words});
      });
    });
    out.sort(function(a,b){ return b.score - a.score; });
    return out.slice(0, 8);
  }
  function snippet(hit){
    var x = hit.c.x, xl = x.toLowerCase(), w = hit.w[0], at = xl.indexOf(w); if (at < 0) at = 0;
    var s = Math.max(0, at - 50), seg = x.slice(s, s + 150); if (s > 0) seg = "…" + seg; if (s + 150 < x.length) seg += "…";
    seg = esc(seg);
    hit.w.forEach(function(wd){ seg = seg.replace(new RegExp("("+wd.replace(/[.*+?^${}()|[\]\\]/g,"\\$&")+")","ig"), "<mark>$1</mark>"); });
    return seg;
  }
  function showResults(){
    var term = q.value.trim();
    if (term.length < 2){ box.hidden = true; return; }
    hits = search(term); sel = -1;
    box.innerHTML = hits.length ? hits.map(function(h, i){
      return '<a role="option" href="#'+h.c.id+'" data-i="'+i+'"><span class="rp">Part '+h.p.num+' &middot; '+esc(h.p.short)+'</span><span class="rt">'+esc(h.c.t.replace(/#$/,''))+'</span><div class="rs">'+snippet(h)+'</div></a>';
    }).join("") : '<div class="none">Nothing found for &ldquo;'+esc(term)+'&rdquo;. Try a shorter word, such as <em>namespace</em> or <em>sort</em>.</div>';
    box.hidden = false;
  }
  q.addEventListener("input", showResults);
  q.addEventListener("focus", showResults);
  q.addEventListener("keydown", function(e){
    var items = box.querySelectorAll("a");
    if (e.key === "ArrowDown" || e.key === "ArrowUp"){
      if (!items.length) return; e.preventDefault();
      sel = (sel + (e.key === "ArrowDown" ? 1 : -1) + items.length) % items.length;
      items.forEach(function(a, i){ a.classList.toggle("sel", i === sel); }); items[sel].scrollIntoView({block:"nearest"});
    } else if (e.key === "Enter"){
      var t = items[sel >= 0 ? sel : 0]; if (t){ e.preventDefault(); t.click(); }
    } else if (e.key === "Escape"){ box.hidden = true; q.blur(); }
  });
  box.addEventListener("click", function(e){ var a = e.target.closest("a"); if (a){ box.hidden = true; q.blur(); q.value = ""; if (location.hash === a.getAttribute("href")) render(true); } });
  document.addEventListener("click", function(e){ if (!e.target.closest(".search")) box.hidden = true; });
  document.addEventListener("keydown", function(e){
    if (e.key === "/" && !/INPUT|TEXTAREA/.test((document.activeElement||{}).tagName||"")){ e.preventDefault(); q.focus(); }
  });

  render(true);
})();