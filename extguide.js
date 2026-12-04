// Guided installer for Chrome extensions (Source Finder Agent). Chrome doesn't let websites install
// extensions, so this walks people through the few steps and notices by itself when it's done.
(function () {
  function el(t, c, x) { var n = document.createElement(t); if (c) n.className = c; if (x != null) n.textContent = x; return n; }
  var CSS = [
    ".xg{position:fixed;inset:0;z-index:30;display:grid;place-items:center;padding:20px;background:rgba(6,9,15,.6);-webkit-backdrop-filter:blur(18px);backdrop-filter:blur(18px)}",
    ".xg-box{width:min(560px,100%);max-height:calc(100vh - 40px);overflow:auto;border-radius:20px;border:1px solid var(--edge);padding:26px 26px 22px;",
    "background:linear-gradient(160deg,rgba(255,255,255,.10),rgba(255,255,255,.04));box-shadow:inset 0 1px 0 rgba(255,255,255,.12),0 24px 60px rgba(0,0,0,.5)}",
    ".xg h2{margin:0 0 4px;font:700 22px var(--font-display)}.xg-sub{margin:0 0 18px;color:var(--muted);font-size:14.5px}",
    ".xg ol{list-style:none;margin:0;padding:0;display:grid;gap:10px;counter-reset:s}",
    ".xg li{counter-increment:s;display:grid;grid-template-columns:30px 1fr;gap:12px;align-items:start;padding:12px;border-radius:14px;background:rgba(255,255,255,.04);border:1px solid rgba(255,255,255,.08)}",
    ".xg li::before{content:counter(s);width:30px;height:30px;border-radius:50%;display:grid;place-items:center;font:700 14px var(--font-body);background:rgba(var(--neon-rgb),.14);color:var(--neon)}",
    ".xg li b{display:block;font-weight:600;margin:4px 0 3px}.xg li span{display:block;color:var(--muted);font-size:13.5px;line-height:1.45}",
    ".xg li .mini,.xg-foot .mini,.xg-watch{margin-top:10px;display:inline-flex;align-items:center;justify-content:center;gap:8px;height:auto;min-height:38px;padding:8px 16px;border-radius:10px;font:600 14px var(--font-body);line-height:1.2;width:fit-content}.xg-foot .mini{margin-top:0}.xg kbd{font-size:11.5px}",
    ".xg li>div{min-width:0}.xg li::before{margin-top:1px}",
    ".xg-watch{margin:0 0 16px;border:1px solid var(--edge);background:var(--glass);color:var(--text);cursor:pointer}.xg-watch:hover{background:var(--glass-strong)}",
    ".xg-video{width:100%;border-radius:12px;border:1px solid var(--edge);margin:0 0 16px;display:block;background:#000}",
    ".xg-shot{margin-top:10px;display:flex;width:fit-content;align-items:center;gap:10px;padding:8px 12px;border-radius:9px;background:#fff;color:#202124;font:500 12.5px system-ui}",
    ".xg-tog{width:30px;height:16px;border-radius:9px;background:#1a73e8;position:relative}.xg-tog::after{content:'';position:absolute;right:2px;top:2px;width:12px;height:12px;border-radius:50%;background:#fff}",
    ".xg-status{margin-top:16px;display:flex;align-items:center;gap:10px;padding:12px 14px;border-radius:12px;font-size:14px;border:1px dashed var(--edge);color:var(--muted)}",
    ".xg-dot{width:9px;height:9px;border-radius:50%;background:var(--warn);animation:xgP 1.2s ease-in-out infinite}@keyframes xgP{50%{opacity:.3}}",
    ".xg-status.ok{border-style:solid;border-color:rgba(var(--neon-rgb),.6);background:rgba(var(--neon-rgb),.1);color:var(--text)}.xg-status.ok .xg-dot{background:var(--neon);animation:none}",
    ".xg-foot{display:flex;justify-content:space-between;align-items:center;gap:10px;margin-top:16px;flex-wrap:wrap}",
    ".xg-alt{color:var(--muted);font-size:12.5px;max-width:330px}"
  ].join("");

  // opts: { id, name, extId, zip, folder, onDone }
  window.cmsExtGuide = function (o) {
    if (!document.getElementById("xg-css")) { var st = el("style"); st.id = "xg-css"; st.textContent = CSS; document.head.appendChild(st); }
    var old = document.querySelector(".xg"); if (old) old.remove();
    var root = el("div", "xg"); root.setAttribute("role", "dialog"); root.setAttribute("aria-modal", "true"); root.setAttribute("aria-label", "Add " + o.name + " to Chrome");
    var box = el("div", "xg-box"); root.appendChild(box);
    box.appendChild(el("h2", "", "Add " + o.name + " to Chrome"));
    box.appendChild(el("p", "xg-sub", "About a minute, only once. Keep this open: it ticks itself when Chrome has it."));
    if (o.video) {   // a short clip that shows every step, for people who'd rather watch
      var wb = el("button", "xg-watch", "\u25B6  Watch how (30 sec)"); wb.type = "button"; box.appendChild(wb);
      wb.addEventListener("click", function () {
        var v = box.querySelector(".xg-video");
        if (v) { v.remove(); wb.textContent = "\u25B6  Watch how (30 sec)"; return; }
        if (/^https:/.test(o.video)) { v = document.createElement("iframe"); v.className = "xg-video"; v.src = o.video; v.allow = "autoplay; fullscreen"; v.style.aspectRatio = "16 / 9"; v.style.height = "auto"; v.title = "How to install " + o.name; }
        else { v = document.createElement("video"); v.className = "xg-video"; v.src = o.video; v.controls = true; v.autoplay = true; v.muted = true; v.playsInline = true; }
        box.insertBefore(v, wb.nextSibling); wb.textContent = "Hide the video";
      });
    }
    var ol = el("ol"); box.appendChild(ol);
    function step(title, text, extra) { var li = el("li"), d = el("div"); d.appendChild(el("b", "", title)); d.appendChild(el("span", "", text)); if (extra) d.appendChild(extra); li.appendChild(d); ol.appendChild(li); return li; }

    var dl = el("button", "mini go", "Download " + o.name); dl.type = "button";
    dl.addEventListener("click", function () { if (o.zip) window.location.href = o.zip; dl.textContent = "Downloading… check your Downloads"; });
    step("Download it", "Saves one file to your Downloads folder.", dl);
    step("Open the file", "Double-click it in Downloads. A folder called " + (o.folderName || "VideoFinderAgent") + " appears. Move that folder to Documents, so it doesn't get cleaned up later.");
    var cp = el("button", "mini go", "Copy the Extensions address"); cp.type = "button";
    cp.addEventListener("click", function () {
      var t = "chrome://extensions";
      (navigator.clipboard ? navigator.clipboard.writeText(t) : Promise.reject()).then(function () { cp.textContent = "Copied ✓ Now press ⌘T (Ctrl+T), paste, Enter"; }, function () { cp.textContent = "Type chrome://extensions in a new tab"; });
    });
    step("Open Chrome's Extensions page", "Chrome doesn't let websites open this page, so copy the address and paste it into a new tab.", cp);
    var shot = el("div", "xg-shot"); shot.appendChild(document.createTextNode("Developer mode")); shot.appendChild(el("i", "xg-tog"));
    step("Turn on Developer mode", "It's the switch at the top right of that page.", shot);
    step("Drag the folder onto that page", "Drag the " + (o.folderName || "VideoFinderAgent") + " folder from Documents and drop it anywhere on the Extensions page. (Or click Load unpacked and pick it.)");

    var status = el("div", "xg-status"); status.appendChild(el("i", "xg-dot")); var stx = el("span", "", "Waiting for Chrome to add it…"); status.appendChild(stx); box.appendChild(status);
    var foot = el("div", "xg-foot");
    var alt = el("div", "xg-alt", o.folder ? "Have Google Drive for desktop? Use the synced folder instead (" + o.folder + "); it updates by itself." : "");
    var close = el("button", "mini", "Close"); close.type = "button";
    foot.appendChild(alt); foot.appendChild(close); box.appendChild(foot);
    document.body.appendChild(root);

    var done = false, timer = null;
    function finish() { clearInterval(timer); document.removeEventListener("keydown", onKey); root.remove(); }
    function onKey(e) { if (e.key === "Escape") finish(); }
    document.addEventListener("keydown", onKey);
    close.addEventListener("click", finish);
    root.addEventListener("click", function (e) { if (e.target === root) finish(); });
    function check() {
      if (done) return;
      fetch("chrome-extension://" + o.extId + "/manifest.json", { cache: "no-store" }).then(function (r) { return r.ok ? r.json() : null; }).then(function (m) {
        if (!m || done) return;
        done = true; clearInterval(timer); if (o.onInstalled) o.onInstalled();
        status.classList.add("ok"); stx.textContent = "Installed ✓  " + o.name + (m.version ? " v" + m.version : "") + " is in Chrome.";
        close.textContent = "Open " + o.name; close.classList.add("go");
        close.onclick = function (e) { e.stopPropagation(); finish(); if (o.onDone) o.onDone(); };
      }).catch(function () {});
    }
    timer = setInterval(check, 2000); check();
  };
})();
