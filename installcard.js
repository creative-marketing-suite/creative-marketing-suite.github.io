// "Use the launcher like an app": a card for people using the launcher in a normal browser tab.
// Install now opens the browser's own install box (Chrome, Edge); Safari gets the steps.
// Watch how plays a 15-second walkthrough. Not now hides the card for a week. Once installed it never shows again.
(function () {
  var SNOOZE = "cms-install-snooze", WEEK = 7 * 24 * 3600 * 1000;
  // ?install-preview shows the card even where the app is installed, for checking how it looks
  var PREVIEW = /[?&]install-preview\b/.test(location.search);
  var css = [
    ".ic-card{display:flex;align-items:center;gap:16px;margin:0 0 18px;padding:14px 18px;border-radius:16px;border:1px solid rgba(var(--neon-rgb),.5);",
    "background:linear-gradient(120deg,rgba(var(--neon-rgb),.13),rgba(132,146,255,.10)),rgba(12,17,27,.6);box-shadow:0 0 30px rgba(var(--neon-rgb),.10)}",
    ".ic-card[hidden]{display:none!important}",
    ".ic-ic{flex:none;width:46px;height:46px;border-radius:13px;display:grid;place-items:center;background:rgba(var(--neon-rgb),.14);border:1px solid rgba(var(--neon-rgb),.5)}",
    ".ic-ic svg{width:23px;height:23px;fill:none;stroke:var(--neon);stroke-width:2;stroke-linecap:round;stroke-linejoin:round}",
    ".ic-tx{flex:1;min-width:0}.ic-tx b{display:block;font:700 16px var(--font-display)}.ic-tx span{display:block;color:var(--muted);font-size:13.5px;margin-top:2px}",
    ".ic-acts{flex:none;margin-left:auto;display:flex;align-items:center;gap:10px;flex-wrap:nowrap;justify-content:flex-end}",
    ".ic-btn{height:36px;padding:0 16px;border-radius:999px;border:1px solid var(--edge);background:rgba(255,255,255,.05);color:var(--text);font:600 13.5px var(--font-body);cursor:pointer;white-space:nowrap}",
    ".ic-btn:hover{border-color:rgba(var(--neon-rgb),.6)}",
    ".ic-btn.go{background:var(--neon);color:#06231f;border-color:var(--neon);box-shadow:0 0 22px rgba(var(--neon-rgb),.45)}",
    ".ic-link{background:none;border:0;color:var(--muted);font:500 13px var(--font-body);text-decoration:underline;text-underline-offset:3px;cursor:pointer;white-space:nowrap}",
    ".ic-link:hover{color:var(--text)}",
    ".ic-steps{margin-top:6px;color:var(--text);font-size:13.5px}",
    ".ic-wrap{position:fixed;inset:0;z-index:35;display:grid;place-items:center;padding:20px;background:rgba(6,9,15,.72);-webkit-backdrop-filter:blur(8px);backdrop-filter:blur(8px)}",
    ".ic-box{width:min(960px,100%);border-radius:20px;overflow:hidden;border:1px solid rgba(255,255,255,.14);background:#0c111b;box-shadow:0 30px 80px rgba(0,0,0,.6)}",
    ".ic-box iframe{display:block;width:100%;aspect-ratio:16/9;border:0;background:#070a12}",
    ".ic-foot{display:flex;align-items:center;gap:10px;padding:14px 18px;border-top:1px solid var(--edge)}",
    ".ic-foot span{color:var(--muted);font-size:13.5px;margin-right:auto}",
    "@media (max-width:1000px){.ic-card{flex-wrap:wrap}.ic-acts{margin-left:auto;flex-wrap:wrap}}"
  ].join("");
  var ICON = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="4" width="18" height="13" rx="2"/><path d="M8 21h8M12 17v4M12 7v6M9.5 10.5L12 13l2.5-2.5"/></svg>';
  function el(t, c, x) { var n = document.createElement(t); if (c) n.className = c; if (x != null) n.textContent = x; return n; }
  function snoozed() { try { return Date.now() < Number(localStorage.getItem(SNOOZE) || 0); } catch (e) { return false; } }

  var card = null, steps = null;
  function build() {
    var st = el("style"); st.textContent = css; document.head.appendChild(st);
    card = el("section", "ic-card"); card.hidden = true; card.setAttribute("aria-label", "Install the launcher");
    var ic = el("div", "ic-ic"); ic.innerHTML = ICON; card.appendChild(ic);
    var tx = el("div", "ic-tx"); tx.appendChild(el("b", "", "Use the launcher like an app"));
    tx.appendChild(el("span", "", "Install it once, then open it from your Dock or taskbar. No bookmarks, no searching."));
    steps = el("div", "ic-steps"); steps.hidden = true; tx.appendChild(steps); card.appendChild(tx);
    var acts = el("div", "ic-acts");
    var later = el("button", "ic-link", "Not now"); later.type = "button";
    var watch = el("button", "ic-btn", "Watch how \u00b7 " + (window.cmsInvite ? "25" : "20") + " sec"); watch.type = "button";
    var go = el("button", "ic-btn go", "Install now"); go.type = "button";
    acts.appendChild(later); acts.appendChild(watch); acts.appendChild(go); card.appendChild(acts);
    later.addEventListener("click", function () { if (!PREVIEW) { try { localStorage.setItem(SNOOZE, String(Date.now() + WEEK)); } catch (e) {} } card.hidden = true; });
    watch.addEventListener("click", showVideo);
    go.addEventListener("click", install);
    var main = document.getElementById("main"); main.parentNode.insertBefore(card, main);
    window.addEventListener("cms-install-change", update);
    update();
  }
  function update() {
    var s = window.cmsInstall ? window.cmsInstall.state() : null;
    var show = PREVIEW || (s && !s.installed && !s.mobile && (s.canPrompt || s.safari) && !snoozed());
    card.hidden = !show;
  }
  function install() {
    var s = window.cmsInstall.state();
    if (s.canPrompt) { window.cmsInstall.prompt().then(update); return; }
    if (s.safari) { steps.hidden = false; steps.textContent = "In Safari's menu bar choose File, then Add to Dock. That's it."; return; }
    if (PREVIEW) { steps.hidden = false; steps.textContent = "Preview: you already have the app, so nothing to install here. For everyone else this button opens the install box."; }
  }
  function showVideo() {
    var w = el("div", "ic-wrap"); w.setAttribute("role", "dialog"); w.setAttribute("aria-modal", "true"); w.setAttribute("aria-label", "How to install the launcher");
    var box = el("div", "ic-box");
    var f = document.createElement("iframe"); f.src = "guides/install-demo.html" + (window.cmsInvite ? "?invite=1" : ""); f.title = "How to install the launcher"; box.appendChild(f);
    var foot = el("div", "ic-foot"); foot.appendChild(el("span", "", "Takes " + (window.cmsInvite ? "25" : "20") + " seconds, once."));
    var close = el("button", "ic-btn", "Close"); close.type = "button";
    var go = el("button", "ic-btn go", "Install now"); go.type = "button";
    var s = window.cmsInstall && window.cmsInstall.state(); if (!PREVIEW && (!s || (!s.canPrompt && !s.safari) || s.installed)) go.hidden = true;
    foot.appendChild(close); foot.appendChild(go); box.appendChild(foot); w.appendChild(box); document.body.appendChild(w);
    function done() { w.remove(); document.removeEventListener("keydown", key); }
    function key(e) { if (e.key === "Escape") done(); }
    close.addEventListener("click", done); w.addEventListener("click", function (e) { if (e.target === w) done(); });
    go.addEventListener("click", function () { done(); install(); });
    document.addEventListener("keydown", key);
    setTimeout(function () { close.focus(); }, 50);
  }
  if (document.getElementById("main")) build(); else document.addEventListener("DOMContentLoaded", build);
})();
