// The web version of the suite. It gives the screen (suite/renderer.js) the same services
// the desktop launcher gives it, using only what a browser allows.
(function () {
  var LIST = "suite/suite.json";
  var INLINE = window.SUITE_DATA || null;      // single-page version: the list is inside the page
  var APPS = [], GROUPS = [], NEWS = null;
  var listeners = [];
  function load(key, fallback) { try { var v = JSON.parse(localStorage.getItem(key)); return v == null ? fallback : v; } catch (e) { return fallback; } }
  function save(key, v) { try { localStorage.setItem(key, JSON.stringify(v)); } catch (e) {} }
  var seen = load("cms-seen", { acked: {}, current: {}, known: null, news: "", notified: {} });
  var settings = load("cms-settings", { notify: false });
  var isStr = function (v, max) { return typeof v === "string" && v.length > 0 && v.length <= max; };
  var SCHEME = /^(?!https?:|file:|javascript:|data:|blob:|vbscript:)[a-z][a-z0-9+.\-]{2,30}:\/\/[\w\-.\/?=&%]*$/i;

  // Which browser is this? Chrome-only features (extensions, folder access) need Chrome or Edge on a computer.
  var UA = navigator.userAgent || "";
  var MOBILE = /Android|iPhone|iPad|iPod/i.test(UA) || (navigator.maxTouchPoints > 1 && /Macintosh/.test(UA));
  var CHROMIUM = !MOBILE && (!!(navigator.userAgentData && navigator.userAgentData.brands && navigator.userAgentData.brands.some(function (b) { return /Chrom|Edge/i.test(b.brand); })) || (/Chrome\/|Edg\//.test(UA) && !/Firefox|FxiOS|OPR\//.test(UA)));
  var SAFARI = /Safari\//.test(UA) && !/Chrome\/|Chromium|CriOS|Edg|FxiOS|Firefox/.test(UA);
  function action(a, label) {
    if (!a || typeof a !== "object") return null;
    var o = { label: isStr(a.label, 24) ? a.label : label, kind: a.kind, off: "" };
    if (a.kind === "web") { if (!/^https?:\/\//i.test(a.url || "")) return null; o.url = a.url; o.tab = a.open === "tab"; o.size = Array.isArray(a.size) ? a.size : null; }
    else if (a.kind === "link") { if (!/^https:\/\//i.test(a.url || "")) return null; o.url = a.url; }
    else if (a.kind === "copy") { if (!isStr(a.text, 5000)) return null; o.text = a.text; if (!isStr(a.label, 24)) o.label = "Copy"; }
    else if (a.kind === "extension") {
      var id = isStr(a.extId, 40) && /^[a-p]{32}$/.test(a.extId) ? a.extId : "";
      o.extId = id; o.getUrl = isStr(a.getUrl, 2000) && /^https:\/\//i.test(a.getUrl) ? a.getUrl : "";
      o.zip = isStr(a.zip, 2000) && /^https:\/\//i.test(a.zip) ? a.zip : ""; o.folder = isStr(a.folder, 300) ? a.folder : ""; o.folderName = isStr(a.folderName, 80) ? a.folderName : ""; o.video = isStr(a.video, 300) && (/^[\w\/.-]+\.(mp4|html)$/.test(a.video) || /^https:\/\/drive\.google\.com\/file\/d\/[\w-]+\/preview$/.test(a.video)) ? a.video : "";
      o.label = id && EXT.hasOwnProperty(id) ? "Open" : (id ? "Get extension" : "How to open");
      if (!CHROMIUM) o.off = "Needs Chrome or Edge";
    }
    else if (a.kind === "app" || a.kind === "macapp") {
      o.kind = "app";
      var mac = /Mac/i.test(navigator.platform || navigator.userAgent);
      if (isStr(a.scheme, 80) && SCHEME.test(a.scheme) && (a.macApp ? mac || a.winApp : true)) o.scheme = a.scheme;
      else o.off = "Opens from your computer";
    }
    else if (a.kind === "path") { o.off = "Desktop launcher only"; }
    else return null;
    return o;
  }
  function clean(a) {
    if (!a || !isStr(a.id, 40) || !isStr(a.name, 80) || !isStr(a.desc, 240) || !isStr(a.group, 30)) return null;
    var first = action(a, "Open"); if (!first) return null;
    var out = { id: a.id, name: a.name, desc: a.desc, group: a.group, actions: [first] };
    (Array.isArray(a.actions) ? a.actions.slice(0, 5) : []).forEach(function (x) { var c = action(x, "Open"); if (c && !c.off) out.actions.push(c); });
    ["mark", "keys", "note", "hue", "version", "updated", "notes"].forEach(function (k) { if (isStr(a[k], 300)) out[k] = a[k]; });
    if (isStr(a.img, 200000) && /^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+\/=]+$/.test(a.img)) out.img = a.img;
    if (isStr(a.icon, 2000) && /^[<>\w\s="'.,\-\/]*$/.test(a.icon) && !/script|href|style|\son\w+=/i.test(a.icon)) out.icon = a.icon;
    if (Array.isArray(a.how)) out.how = a.how.filter(function (s) { return isStr(s, 400); }).slice(0, 8);
    if (isStr(a.download, 2000) && /^https:\/\//i.test(a.download)) out.download = a.download;
    if (a.watch === true && first.kind === "web") out.watch = true;
    if (isStr(a.versionUrl, 2000) && /^https:\/\//i.test(a.versionUrl)) out.versioned = true;
    if (VER[a.id]) { out.version = "v" + VER[a.id].v.replace(/^v/i, ""); seen.current[a.id] = "ver-" + VER[a.id].v; if (VER[a.id].t) out.notes = VER[a.id].t; }
    else if (out.versioned && seen.current[a.id] && !/^ver-/.test(seen.current[a.id])) delete seen.current[a.id];   // drop an old ETag; wait for the version
    if (!CHROMIUM && (a.kind === "extension" || a.needs === "chromium")) out.note = MOBILE ? "Use a computer with Chrome or Edge" : "Use Chrome or Edge for this one";
    if (first.extId && EXT[first.extId]) { if (EXT[first.extId] === "?") out.version = "Older copy · reload it in Chrome"; else { out.version = "v" + EXT[first.extId]; seen.current[a.id] = "ext-" + EXT[first.extId]; } }
    return out;
  }
  function badge(a) {
    var ack = seen.acked[a.id], tag = seen.current[a.id] || "", type = "";
    if (Array.isArray(seen.known) && seen.known.indexOf(a.id) === -1) type = "new";
    else if (ack && ((a.updated && ack.u !== a.updated) || (tag && ack.e && ack.e !== tag))) type = a.actions[0].kind === "web" ? "updated" : "update";
    return type ? { type: type, version: a.version || "", notes: a.notes || "", hasDownload: !!a.download, key: type + "|" + (a.updated || "") + "|" + tag } : null;
  }
  function decorated() {
    return APPS.map(function (a) {
      var o = { id: a.id, name: a.name, desc: a.desc, group: a.group };
      ["mark", "keys", "note", "hue", "img", "icon", "how", "version"].forEach(function (k) { if (a[k] !== undefined) o[k] = a[k]; });
      if (/^\d{4}-\d{2}-\d{2}/.test(a.updated || "")) o.updated = a.updated.slice(0, 10);
      o.actions = a.actions.map(function (x) {
        var v = { label: x.label, kind: x.kind, off: x.off };
        if (INLINE && !x.off && (x.kind === "web" || x.kind === "link")) v.href = x.url;   // plain links work everywhere
        return v;
      });
      var b = badge(a); if (b) o.badge = b;
      return o;
    });
  }
  function settle() {
    if (!Array.isArray(seen.known)) seen.known = APPS.map(function (a) { return a.id; });
    APPS.forEach(function (a) {
      if (seen.known.indexOf(a.id) === -1) return;
      var tag = seen.current[a.id] || "", ack = seen.acked[a.id];
      if (!ack) seen.acked[a.id] = { u: a.updated || "", e: tag };
      else if (tag && (!ack.e || (/^ver-/.test(tag) && !/^ver-/.test(ack.e)))) ack.e = tag;   // first version seen, or moving from ETag to version.json
    });
    save("cms-seen", seen);
  }
  function ack(id) {
    var a = APPS.filter(function (x) { return x.id === id; })[0]; if (!a) return;
    seen.acked[id] = { u: a.updated || "", e: seen.current[id] || "" };
    if (Array.isArray(seen.known) && seen.known.indexOf(id) === -1) seen.known.push(id);
    save("cms-seen", seen); paint();
  }
  function paint() {
    var n = APPS.filter(badge).length;
    try { if (navigator.setAppBadge) { if (n) navigator.setAppBadge(n); else navigator.clearAppBadge(); } } catch (e) {}
  }
  function notifyNew() {
    var words = { "new": "New tool", "updated": "Updated", "update": "Update available" };
    APPS.forEach(function (a) {
      var b = badge(a); if (!b || seen.notified[a.id] === b.key) return;
      seen.notified[a.id] = b.key;
      if (settings.notify && window.Notification && Notification.permission === "granted") {
        try { new Notification(words[b.type] + ": " + a.name, { body: b.notes || (b.type === "new" ? a.desc : "Open the suite to see what changed."), icon: "icon-192.png" }); } catch (e) {}
      }
    });
    save("cms-seen", seen);
  }
  // Tools on sites that allow it can be checked for changes automatically.
  // Chrome extensions: is it installed, and which version is in its folder right now?
  var EXT = {}, LISTV = "";
  var WEB_VERSION = "3.8.0", WEB_LATEST = "";   // raise WEB_VERSION (and "webLatest" in suite.json) with every web change
  function probeExtensions(list) {
    var ids = []; (list || []).forEach(function (a) { if (a && a.kind === "extension" && isStr(a.extId, 40) && /^[a-p]{32}$/.test(a.extId)) ids.push(a.extId); });
    return Promise.all(ids.map(function (id) {
      return fetch("chrome-extension://" + id + "/manifest.json", { cache: "no-store" }).then(function (r) { return r.ok ? r.json() : null; })
        .then(function (m) { if (m && isStr(m.version, 30)) EXT[id] = m.version; else throw 0; })
        .catch(function () {   // older copies don't share their version, but their page still answers
          return fetch("chrome-extension://" + id + "/app.html", { cache: "no-store" }).then(function (r) { if (r.ok) EXT[id] = "?"; else delete EXT[id]; }).catch(function () { delete EXT[id]; });
        });
    }));
  }
  // Tools that publish a version file (version.json with a "version") show their real version, live.
  var VER = {};
  function probeVersions(list) {
    return Promise.all((list || []).filter(function (a) { return a && isStr(a.id, 40) && isStr(a.versionUrl, 2000) && /^https:\/\//i.test(a.versionUrl); }).map(function (a) {
      return fetch(a.versionUrl + (a.versionUrl.indexOf("?") < 0 ? "?" : "&") + "t=" + Date.now(), { cache: "no-store" }).then(function (r) { return r.ok ? r.json() : null; })
        .then(function (j) { if (j && isStr(String(j.version || ""), 30)) VER[a.id] = { v: String(j.version), t: isStr(j.title, 200) ? j.title : "" }; })
        .catch(function () {});
    }));
  }
  function checkTags() {
    return Promise.all(APPS.filter(function (a) { return a.watch && !a.versioned; }).map(function (a) {   // version.json wins over headers
      return fetch(a.actions[0].url, { method: "HEAD", cache: "no-store", mode: "cors" }).then(function (r) {
        var tag = r.ok ? (r.headers.get("etag") || r.headers.get("last-modified") || "") : "";
        if (tag) seen.current[a.id] = tag.replace(/^W\//, "").slice(0, 200);
      }).catch(function () {});
    }));
  }
  function state() {
    return { apps: decorated(), groups: GROUPS, platform: "web", version: "web", webVersion: WEB_VERSION, webLatest: WEB_LATEST, listVersion: LISTV, news: NEWS && seen.news !== NEWS.id ? NEWS : null, update: null, settings: settings, caps: !INLINE && window.Notification ? ["notify"] : [], hideSettings: !!INLINE };
  }
  var checking = null;
  function refresh() {
    if (checking) return checking;
    checking = (INLINE ? Promise.resolve(INLINE) : fetch(LIST + "?" + Date.now(), { cache: "no-store" }).then(function (r) { return r.ok ? r.json() : null; })).then(function (d) {
      if (!d || !Array.isArray(d.apps)) return null;
      return (INLINE ? Promise.resolve() : Promise.all([probeExtensions(d.apps), probeVersions(d.apps)])).then(function () { return d; });
    }).then(function (d) {
      if (!d) return null;
      var apps = d.apps.map(clean).filter(Boolean); if (!apps.length) return null;
      APPS = apps;
      GROUPS = Array.isArray(d.groups) ? d.groups.filter(function (g) { return g && isStr(g.id, 30) && isStr(g.label, 40); }) : [];
      NEWS = d.news && isStr(d.news.id, 40) && isStr(d.news.text, 400) ? { id: d.news.id, text: d.news.text } : null;
      LISTV = isStr(d.listVersion, 24) ? d.listVersion : LISTV;
      WEB_LATEST = isStr(d.webLatest, 20) ? d.webLatest : WEB_LATEST;
      if (!INLINE) save("cms-list", d);
      return (INLINE ? Promise.resolve() : checkTags()).then(function () { settle(); notifyNew(); paint(); return state(); });
    }).catch(function () { return null; }).then(function (s) { checking = null; return s; });
    return checking;
  }
  // Each tool opens once in its own window. Clicking it again brings that window to the front.
  var OPEN = {};
  function anyOpen() { for (var k in OPEN) { try { if (OPEN[k] && !OPEN[k].closed) return true; } catch (e) {} } return false; }
  function openTool(url, key) {
    var w = OPEN[key];
    try { if (w && !w.closed) { w.focus(); return ""; } } catch (e) {}
    w = window.open(url, "_blank", "popup,width=" + Math.min(1440, screen.availWidth) + ",height=" + Math.min(920, screen.availHeight));
    if (w) OPEN[key] = w;
    return "";
  }
  // Closing the launcher while tools are open: ask first, so it can keep track of them
  window.addEventListener("beforeunload", function (e) { if (anyOpen()) { e.preventDefault(); e.returnValue = ""; } });
  function run(id, n, opt) {
    var a = APPS.filter(function (x) { return x.id === id; })[0], x = a && a.actions[n || 0];
    if (opt && opt.tab && x && !x.off) {   // "Open in a tab": a normal browser tab instead of the tool's own window
      var tu = x.kind === "web" || x.kind === "link" ? (window.cmsSSO ? window.cmsSSO(a.id, x.url) : x.url)
        : (x.kind === "extension" && x.extId && EXT.hasOwnProperty(x.extId) ? "chrome-extension://" + x.extId + "/app.html" : "");
      if (tu && x.kind === "extension" && window.chrome && chrome.runtime && chrome.runtime.sendMessage) {
        // Source Finder 11.11+ opens its own page as a normal browser tab when the launcher asks; older versions fall back to a window
        return new Promise(function (done) {
          var fell = false, fallback = function () { if (fell) return; fell = true; window.open(tu, "_blank"); done({ ok: true }); };
          var t = setTimeout(fallback, 1500);
          try {
            chrome.runtime.sendMessage(x.extId, { type: "openTab" }, function (r) {
              clearTimeout(t);
              if (chrome.runtime.lastError || !r || !r.ok) fallback(); else if (!fell) { fell = true; done({ ok: true }); }
            });
          } catch (e) { clearTimeout(t); fallback(); }
        });
      }
      if (tu) { window.open(tu, "_blank"); return Promise.resolve({ ok: true }); }
    }
    if (!x || x.off) return Promise.resolve({ ok: false, message: "That cannot be opened from the web version." });
    if (x.kind === "web" || x.kind === "link") { var m = openTool(window.cmsSSO ? window.cmsSSO(a.id, x.url) : x.url, a.id + "-" + (n || 0)); return Promise.resolve(m ? { ok: true, message: m } : { ok: true }); }
    if (x.kind === "copy") { return navigator.clipboard.writeText(x.text).then(function () { return { ok: true, message: "Copied." }; }, function () { return { ok: false, message: "Could not copy." }; }); }
    if (x.kind === "extension") {
      if (x.extId && EXT.hasOwnProperty(x.extId)) { var m2 = openTool("chrome-extension://" + x.extId + "/app.html", a.id); return Promise.resolve(m2 ? { ok: true, message: m2 } : { ok: true }); }
      if (x.extId && x.zip && window.cmsExtGuide) {   // guided install: one download, a few clicks, ticks itself when done
        var tell = function () { refresh().then(function (s) { if (s) listeners.forEach(function (fn) { fn({ type: "state", state: s }); }); }); };
        window.cmsExtGuide({ name: a.name, extId: x.extId, zip: x.zip, folder: x.folder, folderName: x.folderName, video: x.video,
          onInstalled: tell,   // the card's button turns into Open straight away
          onDone: function () { openTool("chrome-extension://" + x.extId + "/app.html", a.id); } });
        return Promise.resolve({ ok: true });
      }
      if (x.getUrl) window.open(x.getUrl, "_blank", "noopener");
      return Promise.resolve({ ok: true, message: x.extId ? "To install: in Chrome open the Extensions page (chrome://extensions), turn on Developer mode, click Load unpacked and pick the " + a.name + " folder from Google Drive. Then come back and click Open." : "Click the " + a.name + " icon in Chrome's toolbar." });
    }
    if (x.kind === "app" && x.scheme) { window.location.href = x.scheme; return Promise.resolve({ ok: true, message: "If nothing opened, " + a.name + " is not installed on this computer yet." }); }
    return Promise.resolve({ ok: false, message: "That cannot be opened from the web version." });
  }

  // start from the last saved list so the screen is never empty
  var cached = INLINE || load("cms-list", null);
  if (cached && Array.isArray(cached.apps)) {
    APPS = cached.apps.map(clean).filter(Boolean);
    GROUPS = Array.isArray(cached.groups) ? cached.groups : [];
    NEWS = cached.news && cached.news.id ? cached.news : null;
  }

  // Download the desktop app (Workspace window with all tools as tabs) for this computer
  var REL = "https://github.com/creative-marketing-suite/creative-marketing-suite.github.io/releases/latest/download/";
  function getDesktop() {
    var isWin = /Windows/i.test(UA), isMac = /Macintosh|Mac OS X/i.test(UA) && !MOBILE;
    if (MOBILE || (!isWin && !isMac)) return Promise.resolve({ ok: false, message: "The desktop app is for Mac and Windows computers. Open this page on your computer to get it." });
    if (isWin) { window.location.href = REL + "Creative-Marketing-Suite-Windows.zip"; return Promise.resolve({ ok: true, message: "Downloading for Windows. Unzip it, open the folder and double-click Creative Marketing Suite - ShareChat. It updates itself after that." }); }
    var arch = navigator.userAgentData && navigator.userAgentData.getHighEntropyValues ? navigator.userAgentData.getHighEntropyValues(["architecture"]).then(function (v) { return v.architecture; }).catch(function () { return ""; }) : Promise.resolve("");
    return arch.then(function (a) {
      var intel = a === "x86";
      window.location.href = REL + (intel ? "Creative-Marketing-Suite-Mac-Intel.zip" : "Creative-Marketing-Suite-Mac-AppleSilicon.zip");
      var cmd = "xattr -cr \"/Applications/Creative Marketing Suite - ShareChat.app\"";
      try { navigator.clipboard.writeText(cmd); } catch (e) {}
      return { ok: true, message: "Downloading for Mac" + (intel ? " (Intel)" : "") + ". Unzip it and drag the app into Applications. If macOS says it is damaged: open Terminal, paste (it's copied) and press Return, then open the app. It updates itself after that." };
    });
  }
  window.suite = {
    api: 3,
    state: function () { return APPS.length ? Promise.resolve(state()) : refresh().then(function (s) { return s || state(); }); },
    refresh: refresh,
    run: run,
    tabUrl: function (id) {   // address for "Open in a tab" (a real link, so it opens in the person's main browser window)
      var a = APPS.filter(function (x) { return x.id === id; })[0], x = a && a.actions[0];
      if (!x || x.off || (x.kind !== "web" && x.kind !== "link")) return "";
      return window.cmsSSO ? window.cmsSSO(a.id, x.url) : x.url;
    },
    ack: function (id) { ack(id); return Promise.resolve(decorated()); },
    ackNews: function () { if (NEWS) { seen.news = NEWS.id; save("cms-seen", seen); } return Promise.resolve(); },
    download: function (id) {
      var a = APPS.filter(function (x) { return x.id === id; })[0];
      if (a && a.download) { window.open(a.download, "_blank", "noopener"); ack(id); }
      return Promise.resolve(decorated());
    },
    getUpdate: function () { return Promise.resolve(); },
    setSetting: function (key, value) {
      if (key === "notify" && typeof value === "boolean") {
        settings.notify = value; save("cms-settings", settings);
        if (value && window.Notification && Notification.permission === "default") Notification.requestPermission();
      }
      return Promise.resolve(settings);
    },
    openLink: function (url) { if (/^https:\/\//i.test(url)) window.open(url, "_blank", "noopener"); return Promise.resolve(); },
    notify: function () { return Promise.resolve(); },
    copy: function (t) { return navigator.clipboard.writeText(String(t)); },
    storeGet: function (key) { return Promise.resolve(load("cms-store-" + key, undefined)); },
    storeSet: function (key, v) { save("cms-store-" + key, v); return Promise.resolve(true); },
    getDesktop: function () { return getDesktop(); },
    onEvent: function (fn) { listeners.push(fn); }
  };

  // check again every 20 minutes while the suite is open
  if (!INLINE) setInterval(function () { refresh().then(function (s) { if (s) listeners.forEach(function (fn) { fn({ type: "state", state: s }); }); }); }, 20 * 60000);

  // the Install button (Chrome and Edge offer this)
  var offer = null, btn = document.getElementById("install");
  // Already running as the installed app: never show the Install button.
  var installed = (window.matchMedia && (matchMedia("(display-mode: standalone)").matches || matchMedia("(display-mode: window-controls-overlay)").matches)) || navigator.standalone === true;
  function changed() { try { window.dispatchEvent(new Event("cms-install-change")); } catch (x) {} }
  window.addEventListener("beforeinstallprompt", function (e) { e.preventDefault(); offer = e; if (btn && !installed) btn.hidden = false; changed(); });
  // for the "Use the launcher like an app" card
  window.cmsInstall = {
    state: function () { return { installed: installed, canPrompt: !!offer, safari: SAFARI, mobile: MOBILE }; },
    prompt: function () {
      if (!offer) return Promise.resolve("unavailable");
      var o = offer; offer = null; if (btn) btn.hidden = true; o.prompt();
      return (o.userChoice || Promise.resolve({ outcome: "unknown" })).then(function (c) { if (c && c.outcome === "accepted") installed = true; changed(); return c && c.outcome; });
    }
  };
  // Safari has no install prompt: show the button with the steps instead (Firefox can't install sites, so it stays hidden there)
  if (btn && !installed && SAFARI) btn.hidden = false;
  function tell(t) { var el = document.getElementById("toast"); if (!el) return; el.textContent = t; el.hidden = false; clearTimeout(tell.t); tell.t = setTimeout(function () { el.hidden = true; }, 9000); }
  if (btn) btn.addEventListener("click", function () {
    if (offer) { window.cmsInstall.prompt(); return; }
    if (SAFARI) tell(MOBILE ? "To install: tap the Share button, then Add to Home Screen." : "To install: in the Safari menu bar choose File, then Add to Dock.");
  });
  window.addEventListener("appinstalled", function () { installed = true; if (btn) btn.hidden = true; changed(); });
  if (!INLINE && "serviceWorker" in navigator) navigator.serviceWorker.register("sw.js").catch(function () {});
})();
