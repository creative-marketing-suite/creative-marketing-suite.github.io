// One-time welcome after a person's first sign-in: liquid "Hello" in our languages, three short screens, Get started.
// It never shows again on this computer once it has opened (finished or skipped).
(function () {
  var WORDS = [
    { t: "Hello", f: "" },
    { t: "नमस्ते", f: "Noto Sans Devanagari" },
    { t: "வணக்கம்", f: "Noto Sans Tamil" },
    { t: "నమస్కారం", f: "Noto Sans Telugu" },
    { t: "ನಮಸ್ಕಾರ", f: "Noto Sans Kannada" },
    { t: "നമസ്കാരം", f: "Noto Sans Malayalam" },
    { t: "নমস্কার", f: "Noto Sans Bengali" },
    { t: "Hello", f: "" }
  ];
  var REDUCED = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  function key(email) { return "cms-welcomed-" + String(email || "").toLowerCase(); }
  function el(t, c, x) { var n = document.createElement(t); if (c) n.className = c; if (x != null) n.textContent = x; return n; }
  function svg(path) { return '<svg viewBox="0 0 24 24" aria-hidden="true">' + path + "</svg>"; }

  var CSS = [
    ".wl{position:fixed;inset:0;z-index:40;display:grid;place-items:center;overflow:hidden;background:rgba(6,9,15,.62);-webkit-backdrop-filter:blur(34px) saturate(160%);backdrop-filter:blur(34px) saturate(160%);opacity:0;transition:opacity .7s ease}",
    ".wl.in{opacity:1}.wl.out{opacity:0;transition:opacity .6s ease}",
    ".wl-fog{position:absolute;inset:-25%;pointer-events:none;filter:blur(50px);opacity:.9;animation:wlDrift 18s ease-in-out infinite alternate;",
    "background:radial-gradient(36% 32% at 24% 30%,rgba(116,242,223,.28),transparent 70%),radial-gradient(40% 38% at 76% 22%,rgba(132,146,255,.32),transparent 70%),radial-gradient(48% 40% at 58% 84%,rgba(190,205,230,.16),transparent 72%)}",
    "@keyframes wlDrift{to{transform:translate3d(5%,-4%,0) scale(1.08)}}",
    ".wl-skip{position:absolute;top:26px;right:30px;z-index:2;background:none;border:0;color:var(--muted);font:500 15px var(--font-body);cursor:pointer;padding:8px 12px;border-radius:10px}",
    ".wl-skip:hover{color:var(--text);background:rgba(255,255,255,.06)}",
    ".wl-slide{position:absolute;inset:0;display:grid;place-items:center;text-align:center;padding:0 24px;opacity:0;transform:scale(1.04);filter:blur(14px);pointer-events:none;transition:opacity .8s ease,transform .9s cubic-bezier(.2,.8,.2,1),filter .8s ease}",
    ".wl-slide.on{opacity:1;transform:none;filter:none;pointer-events:auto}",
    ".wl-slide.gone{opacity:0;transform:scale(.96);filter:blur(14px)}",
    ".wl-inner{max-width:720px}",
    // the evolving word: each letter rises out of a soft blur while the old word's letters drift away
    ".wl-morph{position:relative;height:1.45em;font:700 clamp(62px,12vw,150px)/1 var(--font-display);letter-spacing:-.02em}",
    ".wl-morph::before{content:'';position:absolute;left:15%;right:15%;top:5%;bottom:5%;background:radial-gradient(closest-side,rgba(116,242,223,.20),transparent);filter:blur(24px);pointer-events:none}",
    ".wl-word{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);white-space:nowrap;line-height:1.5;padding:.08em .2em}",
    ".wl-ch{display:inline-block;color:transparent;-webkit-background-clip:text;background-clip:text;background-repeat:no-repeat;background-image:linear-gradient(110deg,#ffffff 0%,#d9fff8 26%,#74f2df 50%,#ffffff 64%,#8492ff 100%);",
    "will-change:transform,opacity,filter;backface-visibility:hidden;transition:transform 1s cubic-bezier(.22,1,.36,1),opacity .45s cubic-bezier(.2,.7,.3,1),filter .9s cubic-bezier(.22,1,.36,1);transition-delay:calc(var(--i) * 55ms + var(--o, 0ms))}",
    ".wl-ch.pre{opacity:0;transform:translate3d(0,.32em,0) scale(.9);filter:blur(12px)}",
    ".wl-ch.out{opacity:0;transform:translate3d(0,-.26em,0) scale(1.06);filter:blur(12px);transition:transform .8s cubic-bezier(.45,0,.55,1),opacity .75s cubic-bezier(.6,0,.9,.4),filter .75s ease-in;transition-delay:calc(var(--i) * 55ms)}",
    "@media (max-width:760px){.wl-ch.pre,.wl-ch.out{filter:blur(7px)}}",
    "@keyframes wlSheen{from{background-position:120% 0}to{background-position:-130% 0}}",
    ".wl-sub{color:var(--muted);font-size:clamp(17px,2vw,22px);margin-top:18px;opacity:0;transform:translateY(8px);transition:opacity .9s ease .3s,transform .9s ease .3s}",
    ".wl-sub.on{opacity:1;transform:none}",
    ".wl-glass{width:96px;height:96px;margin:0 auto 28px;border-radius:26px;display:grid;place-items:center;position:relative;overflow:hidden;",
    "background:linear-gradient(150deg,rgba(255,255,255,.22),rgba(255,255,255,.04));border:1px solid rgba(255,255,255,.22);box-shadow:inset 0 1px 0 rgba(255,255,255,.4),0 20px 50px rgba(0,0,0,.35),0 0 50px rgba(116,242,223,.22)}",
    ".wl-glass::after{content:'';position:absolute;inset:-40%;background:linear-gradient(115deg,transparent 40%,rgba(255,255,255,.35) 50%,transparent 60%);animation:wlGlint 3.8s ease-in-out infinite}",
    "@keyframes wlGlint{0%,40%{transform:translateX(-60%)}80%,100%{transform:translateX(60%)}}",
    ".wl-glass svg{width:46px;height:46px;fill:none;stroke:#fff;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round;position:relative;z-index:1}",
    ".wl h2{font:700 clamp(38px,5vw,56px)/1.06 var(--font-display);letter-spacing:-.02em;margin:0 0 16px}",
    ".wl p{color:var(--muted);font-size:clamp(16px,1.8vw,20px);line-height:1.5;margin:0 auto;max-width:560px}",
    ".wl-row{display:flex;gap:12px;justify-content:center;margin-top:30px}",
    ".wl-row span{width:54px;height:54px;border-radius:15px;display:grid;place-items:center;overflow:hidden;font:700 15px var(--font-display);color:#fff;box-shadow:inset 0 1px 0 rgba(255,255,255,.3),0 8px 20px rgba(0,0,0,.35);opacity:0;transform:translateY(14px) scale(.9);transition:opacity .6s ease,transform .7s cubic-bezier(.2,.9,.25,1.2)}",
    ".wl-row span img{width:100%;height:100%}.wl-row span svg{width:28px;height:28px;fill:none;stroke:#fff;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}",
    ".wl-slide.on .wl-row span{opacity:1;transform:none}",
    ".wl-chip{display:inline-flex;gap:8px;align-items:center;margin-top:28px;padding:10px 18px;border-radius:999px;border:1px solid rgba(255,255,255,.18);background:rgba(255,255,255,.07);font-size:15px;-webkit-backdrop-filter:blur(10px);backdrop-filter:blur(10px)}",
    ".wl-chip b{color:var(--neon);font-weight:600}",
    ".wl-people{display:flex;justify-content:center;margin-top:30px}",
    ".wl-people span{width:48px;height:48px;border-radius:50%;margin-left:-10px;border:2px solid rgba(10,14,22,.9);display:grid;place-items:center;overflow:hidden;font:700 14px var(--font-body);color:#071a17;background:linear-gradient(140deg,#74f2df,#8492ff)}",
    ".wl-people span img{width:100%;height:100%;object-fit:cover}",
    ".wl-done{font:700 clamp(60px,9vw,104px)/1.1 var(--font-display);letter-spacing:-.03em;background:linear-gradient(110deg,#fff 0%,#74f2df 45%,#fff 55%,#8492ff 100%);background-size:250% 100%;-webkit-background-clip:text;background-clip:text;color:transparent;animation:wlSheen 4.5s linear infinite}",
    ".wl-go{display:inline-flex;align-items:center;gap:8px;margin-top:36px;height:52px;padding:0 30px;border-radius:999px;border:1px solid rgba(255,255,255,.35);cursor:pointer;",
    "background:linear-gradient(150deg,rgba(116,242,223,.95),rgba(132,146,255,.85));color:#06231f;font:600 17px var(--font-body);box-shadow:inset 0 1px 0 rgba(255,255,255,.55),0 0 36px rgba(116,242,223,.45);transition:transform .15s,box-shadow .2s}",
    ".wl-go:hover{transform:translateY(-1px);box-shadow:inset 0 1px 0 rgba(255,255,255,.55),0 0 50px rgba(116,242,223,.65)}",
    ".wl-next{margin-top:34px;height:46px;padding:0 24px;border-radius:999px;border:1px solid rgba(255,255,255,.22);background:rgba(255,255,255,.08);color:var(--text);font:600 16px var(--font-body);cursor:pointer;-webkit-backdrop-filter:blur(12px);backdrop-filter:blur(12px)}",
    ".wl-next:hover{background:rgba(255,255,255,.14)}",
    ".wl-dots{position:absolute;bottom:40px;left:50%;transform:translateX(-50%);display:flex;gap:8px}",
    ".wl-dots i{width:8px;height:8px;border-radius:4px;background:rgba(255,255,255,.25);transition:width .4s,background .4s}.wl-dots i.on{width:26px;background:var(--neon)}",
    "@media (prefers-reduced-motion: reduce){.wl-fog,.wl-done,.wl-glass::after{animation:none}.wl-slide{transition:opacity .3s}}"
  ].join("");

  function start(me, users) {
    if (!me || !me.email) return;
    // ?welcome in the address replays it (for checking how it looks); otherwise it shows only once
    var replay = /(^|[?&#])welcome\b/.test(location.search.slice(1) + "&" + location.hash.slice(1));
    if (replay) { try { history.replaceState(null, "", location.pathname); } catch (e) {} }
    try { if (!replay && localStorage.getItem(key(me.email))) return; localStorage.setItem(key(me.email), String(Date.now())); } catch (e) { if (!replay) return; }
    if (!document.getElementById("wl-css")) {
      var st = el("style"); st.id = "wl-css"; st.textContent = CSS; document.head.appendChild(st);
      var fl = el("link"); fl.rel = "stylesheet"; fl.href = "https://fonts.googleapis.com/css2?family=Noto+Sans+Devanagari:wght@700&family=Noto+Sans+Tamil:wght@700&family=Noto+Sans+Telugu:wght@700&family=Noto+Sans+Kannada:wght@700&family=Noto+Sans+Malayalam:wght@700&family=Noto+Sans+Bengali:wght@700&display=swap";
      document.head.appendChild(fl);
    }
    var first = String(me.name || "").split(/\s+/)[0] || "there";
    var root = el("div", "wl"); root.setAttribute("role", "dialog"); root.setAttribute("aria-modal", "true"); root.setAttribute("aria-label", "Welcome to the Creative Marketing Suite");
    root.innerHTML = '<svg width="0" height="0" style="position:absolute"><filter id="wl-goo"><feColorMatrix in="SourceGraphic" type="matrix" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 28 -11"/></filter></svg>';
    root.appendChild(el("div", "wl-fog"));
    var skip = el("button", "wl-skip", "Skip"); skip.type = "button"; root.appendChild(skip);
    var slides = [], dots = el("div", "wl-dots");

    // 1: liquid hello
    var s1 = el("div", "wl-slide"), i1 = el("div", "wl-inner");
    var morph = el("div", "wl-morph"); morph.setAttribute("role", "img"); morph.setAttribute("aria-label", "Hello");
    var sub = el("div", "wl-sub", "Welcome to the Creative Marketing Suite, " + first);
    var n1 = el("button", "wl-next", "Continue"); n1.type = "button"; n1.style.visibility = "hidden";
    i1.appendChild(morph); i1.appendChild(sub); i1.appendChild(n1); s1.appendChild(i1);

    // 2: every tool, one place
    var s2 = panel(svg('<rect x="4" y="4" width="6.5" height="6.5" rx="1.5"/><rect x="13.5" y="4" width="6.5" height="6.5" rx="1.5"/><rect x="4" y="13.5" width="6.5" height="6.5" rx="1.5"/><rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1.5"/>'),
      "Every tool.\nOne place.", "CPE Studio, Rebrand Studio, Source Finder and the AI tools, all a click away. You've signed in once, that's it.");
    var row = el("div", "wl-row"); s2.querySelector(".wl-inner").insertBefore(row, s2.querySelector(".wl-next"));
    if (window.suite && window.suite.state) window.suite.state().then(function (s) {
      (s.apps || []).slice(0, 6).forEach(function (ap, k) {
        var t = el("span"); t.style.transitionDelay = (0.15 + k * 0.08) + "s"; t.title = ap.name;
        if (ap.img) { var im = new Image(); im.src = ap.img; im.alt = ""; t.appendChild(im); }
        else if (ap.icon) { t.style.background = ap.hue || "#55607a"; t.innerHTML = svg(ap.icon); }
        else { t.style.background = ap.hue || "#55607a"; t.textContent = ap.mark || ap.name.slice(0, 2); }
        row.appendChild(t);
      });
    }).catch(function () {});

    // 4: the team
    var s4 = panel(svg('<circle cx="9" cy="8" r="3.2"/><path d="M3.5 19a5.5 5.5 0 0 1 11 0M16 5.5a3 3 0 0 1 0 5.8M17.5 14.2A5.5 5.5 0 0 1 20.5 19"/>'), "You're part of the team.", "See who else uses the suite in the sidebar. Your profile lives at the top right.");
    var ppl = el("div", "wl-people"), list = (users || []).slice(0, 5);
    list.forEach(function (u) {
      var sp = el("span", "", String(u.name || "?").split(/\s+/).map(function (w) { return w.charAt(0); }).join("").slice(0, 2).toUpperCase());
      if (u.photo && /^https:\/\/[\w.-]+\.googleusercontent\.com\//.test(u.photo)) { var im = new Image(); im.referrerPolicy = "no-referrer"; im.alt = ""; im.onload = function () { sp.textContent = ""; sp.appendChild(im); }; im.src = u.photo; }
      ppl.appendChild(sp);
    });
    if ((users || []).length > 5) ppl.appendChild(el("span", "", "+" + (users.length - 5)));
    if (list.length) s4.querySelector(".wl-inner").insertBefore(ppl, s4.querySelector(".wl-next"));

    // 5: all set
    var s5 = el("div", "wl-slide"), i5 = el("div", "wl-inner");
    i5.appendChild(el("div", "wl-done", "You're all set."));
    var p5 = el("p", "", "Create, launch and measure. All from one place."); p5.style.marginTop = "18px"; i5.appendChild(p5);
    var go = el("button", "wl-go", "Get started →"); go.type = "button"; i5.appendChild(go); s5.appendChild(i5);

    slides = [s1, s2, s4, s5];
    slides.forEach(function (s) { root.appendChild(s); dots.appendChild(el("i")); });
    root.appendChild(dots);
    document.body.appendChild(root);
    requestAnimationFrame(function () { root.classList.add("in"); });

    var cur = -1, running = true;
    function show(n) {
      if (n === cur || n < 0 || n >= slides.length) return;
      if (cur >= 0) { var old = slides[cur]; old.classList.remove("on"); old.classList.add("gone"); setTimeout(function () { old.classList.remove("gone"); }, 900); }
      cur = n; slides[n].classList.add("on");
      [].forEach.call(dots.children, function (d, k) { d.classList.toggle("on", k === n); });
      skip.style.visibility = n === slides.length - 1 ? "hidden" : "visible";
      var f = slides[n].querySelector("button"); if (f && n > 0) setTimeout(function () { try { f.focus({ preventScroll: true }); } catch (e) {} }, 500);
    }
    function close() {
      running = false; root.classList.add("out");
      document.removeEventListener("keydown", onKey);
      setTimeout(function () { root.remove(); }, 650);
    }
    function onKey(e) {
      if (e.key === "Escape") close();
      else if (e.key === "ArrowRight" || e.key === "Enter") { if (cur === slides.length - 1) close(); else show(cur + 1); e.preventDefault(); }
      else if (e.key === "ArrowLeft") show(cur - 1);
    }
    document.addEventListener("keydown", onKey);
    skip.addEventListener("click", close);
    go.addEventListener("click", close);
    n1.addEventListener("click", function () { show(1); });
    [s2, s4].forEach(function (s, k) { s.querySelector(".wl-next").addEventListener("click", function () { show(k + 2); }); });
    show(0);

    // the evolving word: letters (grapheme groups, so Indian conjuncts stay whole) rise in and drift out, one after another
    var VIRAMA = /[\u094D\u09CD\u0A4D\u0ACD\u0B4D\u0BCD\u0C4D\u0CCD\u0D4D\u200D\u200C]$/;
    function pieces(t) {
      var g = [];
      try { var seg = new Intl.Segmenter(undefined, { granularity: "grapheme" }); for (var it of seg.segment(t)) g.push(it.segment); } catch (e) { g = Array.from(t); }
      var out = [];
      g.forEach(function (c) { if (out.length && (VIRAMA.test(out[out.length - 1]) || /^[\u200D\u200C\u0300-\u036F\u0900-\u0903\u093A-\u094F\u0951-\u0957\u0962\u0963\u0981-\u0983\u09BC-\u09D7\u0B82\u0BBE-\u0BD7\u0C00-\u0C04\u0C3E-\u0C56\u0C81-\u0C83\u0CBC-\u0CD6\u0D00-\u0D03\u0D3E-\u0D57]/.test(c))) out[out.length - 1] += c; else out.push(c); });
      return out;
    }
    function build(w, offset) {
      var d = el("div", "wl-word"); d.setAttribute("aria-hidden", "true");
      d.style.fontFamily = w.f ? '"' + w.f + '", var(--font-display)' : "";
      if (w.f) d.style.fontSize = "0.8em";
      pieces(w.t).forEach(function (c, i) { var sp = el("span", "wl-ch pre", c); sp.style.setProperty("--i", i); if (offset) sp.style.setProperty("--o", offset + "ms"); d.appendChild(sp); });
      morph.appendChild(d);
      var max = window.innerWidth * 0.9, wide = d.scrollWidth;
      if (wide > max) d.style.fontSize = (parseFloat(getComputedStyle(d).fontSize) * max / wide).toFixed(1) + "px";
      var W = d.scrollWidth;   // one smooth colour sweep across the whole word, even though each letter moves on its own
      [].forEach.call(d.children, function (sp) { sp.style.backgroundSize = W + "px 100%"; sp.style.backgroundPosition = (-sp.offsetLeft) + "px 0"; });
      return d;
    }
    function enter(d) { d.offsetWidth; requestAnimationFrame(function () { [].forEach.call(d.children, function (sp) { sp.classList.remove("pre"); }); }); }
    function leave(d) { [].forEach.call(d.children, function (sp) { sp.style.setProperty("--o", "0ms"); sp.classList.add("out"); }); setTimeout(function () { d.remove(); }, 1600); }
    function reveal() { sub.classList.add("on"); n1.style.visibility = "visible"; }

    var curW = build(WORDS[0]);
    if (REDUCED) { [].forEach.call(curW.children, function (sp) { sp.classList.remove("pre"); }); reveal(); return; }
    enter(curW);
    setTimeout(reveal, 1400);
    // load every script's font before the first change, so no word ever appears in a stand-in font first
    var fams = WORDS.filter(function (w) { return w.f; });
    var fontsReady = Promise.race([
      Promise.all(fams.map(function (w) { return document.fonts && document.fonts.load ? document.fonts.load('700 100px "' + w.f + '"', w.t).catch(function () {}) : null; })),
      new Promise(function (r) { setTimeout(r, 3500); })
    ]);
    var idx = 0, HOLD = 1250, GAP = 760;
    function nextWord() {
      if (!running || idx >= WORDS.length - 1) return;
      idx++;
      // one word at a time: the old word blurs away completely, then the new one rises in
      var gone = (curW.children.length - 1) * 55 + GAP;
      var nx = build(WORDS[idx], gone);
      leave(curW); enter(nx); curW = nx;
      setTimeout(nextWord, gone + HOLD + pieces(WORDS[idx].t).length * 55);
    }
    Promise.all([fontsReady, new Promise(function (r) { setTimeout(r, 1500); })]).then(function () { if (running) nextWord(); });

    function panel(icon, title, text) {
      var s = el("div", "wl-slide"), i = el("div", "wl-inner"), g = el("div", "wl-glass");
      g.innerHTML = icon; i.appendChild(g);
      var h = el("h2"); title.split("\n").forEach(function (line, k) { if (k) h.appendChild(el("br")); h.appendChild(document.createTextNode(line)); });
      i.appendChild(h); i.appendChild(el("p", "", text));
      var nx = el("button", "wl-next", "Continue"); nx.type = "button"; i.appendChild(nx);
      s.appendChild(i); return s;
    }
  }
  window.cmsWelcome = start;
})();
