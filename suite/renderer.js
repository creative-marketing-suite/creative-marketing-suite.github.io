var APPS = [], GROUPS = [], PLATFORM = "", VERSION = "", SETTINGS = {}, UPDATE = null, CAPS = ["notify", "tray", "autoStart", "hotkey"];
var ICONS = {
  all: '<rect x="4" y="4" width="6.5" height="6.5" rx="1.5"/><rect x="13.5" y="4" width="6.5" height="6.5" rx="1.5"/><rect x="4" y="13.5" width="6.5" height="6.5" rx="1.5"/><rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1.5"/>',
  updates: '<path d="M6 16V11a6 6 0 0 1 12 0v5l1.5 2h-15zM10 20h4"/>',
  pinned: '<path d="M12 4l2.4 5 5.6.8-4 3.9.9 5.5-4.9-2.6-4.9 2.6.9-5.5-4-3.9 5.6-.8z"/>',
  group: '<path d="M12 4l8 4-8 4-8-4zM4 12l8 4 8-4M4 16l8 4 8-4"/>',
  refresh: '<path d="M19 12a7 7 0 1 1-2.1-5M19 4.5V8h-3.5"/>',
  settings: '<circle cx="12" cy="12" r="3"/><path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.1 2.1M16.3 16.3l2.1 2.1M5.6 18.4l2.1-2.1M16.3 7.7l2.1-2.1"/>'
};
var state = { tab: "all", q: "" }, HIDE_SETTINGS = false, LIST_VERSION = "", WEB_VERSION = "", WEB_LATEST = "";
var pins = {};
var main = document.getElementById("main"), nav = document.getElementById("nav"), toast = document.getElementById("toast"), q = document.getElementById("q"), tt;

// Year label the way Adobe names releases: from October the coming year's edition is out.
var EDITION = (function () { var d = new Date(); return String(d.getMonth() >= 9 ? d.getFullYear() + 1 : d.getFullYear()); })();
// "Updated today", "Updated 3 days ago" ... from a YYYY-MM-DD date
function since(day) {
  var m = /^(\d{4})-(\d{2})-(\d{2})/.exec(day || ""); if (!m) return "";
  var then = new Date(+m[1], +m[2] - 1, +m[3]), now = new Date(); now.setHours(0, 0, 0, 0);
  var n = Math.round((now - then) / 86400000);
  if (n <= 0) return "Updated today";
  if (n === 1) return "Updated yesterday";
  if (n < 14) return "Updated " + n + " days ago";
  if (n < 60) return "Updated " + Math.round(n / 7) + " weeks ago";
  if (n < 365) return "Updated " + Math.round(n / 30) + " months ago";
  return "Updated over a year ago";
}
function el(t, c, x) { var n = document.createElement(t); if (c) n.className = c; if (x != null) n.textContent = x; return n; }
function say(m) { toast.textContent = m; toast.hidden = false; clearTimeout(tt); tt = setTimeout(function () { toast.hidden = true; }, 7000); }
var ARROW = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 17L17 7M9 7h8v8"/></svg>';
function navList() {
  var list = [{ id: "all", label: "All apps", icon: ICONS.all }, { id: "updates", label: "Updates", icon: ICONS.updates }, { id: "pinned", label: "Pinned", icon: ICONS.pinned }];
  GROUPS.forEach(function (g) { list.push({ id: "g:" + g.id, label: g.label, icon: ICONS.group, group: g.id }); });
  if (!HIDE_SETTINGS) list.push({ id: "refresh", label: "Refresh", icon: ICONS.refresh, action: true });
  if (!HIDE_SETTINGS) list.push({ id: "settings", label: "Settings", icon: ICONS.settings });
  return list;
}
function apply(s) {
  if (!s) return;
  APPS = s.apps || APPS; PLATFORM = s.platform || PLATFORM; VERSION = s.version || VERSION; SETTINGS = s.settings || SETTINGS; UPDATE = s.update || null;
  if (s.groups && s.groups.length) GROUPS = s.groups;
  if (s.caps) CAPS = s.caps;
  if (s.hideSettings) HIDE_SETTINGS = true;
  if (s.listVersion) LIST_VERSION = s.listVersion;
  if (s.webVersion) WEB_VERSION = s.webVersion;
  if (s.webLatest) WEB_LATEST = s.webLatest;
  showVersion();
  if (!GROUPS.length) {
    var seenG = {}; APPS.forEach(function (a) { if (!seenG[a.group]) { seenG[a.group] = 1; GROUPS.push({ id: a.group, label: a.group }); } });
  }
  renderNav(); render(); showNews(s.news); showUpdate(UPDATE);
}
// A small label in the sidebar, so anyone can read out which version they have.
function showVersion() {
  var side = document.querySelector(".side"); if (!side || !VERSION) return;
  var v = document.getElementById("ver");
  if (!v) { v = el("div", "ver"); v.id = "ver"; side.appendChild(v); }
  var web = VERSION === "web";
  var me = (web ? "Web app " : "Desktop app ") + EDITION + ((web ? WEB_VERSION : VERSION) ? " \u00b7 v" + (web ? WEB_VERSION : VERSION) : "");
  var fresh = web ? (WEB_LATEST && WEB_VERSION && WEB_LATEST !== WEB_VERSION ? "v" + WEB_LATEST + " ready, reopen the app" : "latest") : (!UPDATE ? "latest" : "v" + UPDATE.latest + " available");
  v.textContent = me + " \u00b7 " + fresh;
  v.title = "Tell this to whoever looks after the suite if something seems out of date." + (LIST_VERSION ? " (Tools list " + LIST_VERSION + ")" : "");
  // the same, small, under the name at the top, so it's always visible
  var sub = document.querySelector(".brand span");
  if (sub) sub.textContent = "ShareChat " + EDITION + ((web ? WEB_VERSION : VERSION) ? " \u00b7 v" + (web ? WEB_VERSION : VERSION) : "");
}
function setApps(list) { if (list) { APPS = list; renderNav(); render(); } }
function flagged() { return APPS.filter(function (a) { return a.badge; }); }

function runButton(app, i, cls) {
  var x = app.actions[i];
  if (x.href && !x.off) {
    var a = el("a", cls); a.href = x.href; a.target = "_blank"; a.rel = "noopener noreferrer";
    a.appendChild(document.createTextNode(x.label));
    if (cls === "open") a.insertAdjacentHTML("beforeend", ARROW);
    a.setAttribute("aria-label", x.label + " " + app.name);
    a.addEventListener("click", function () { if (i === 0 && app.badge) window.suite.ack(app.id).then(setApps); });
    return a;
  }
  var b = el("button", cls); b.type = "button";
  var label = x.off || x.label;
  b.disabled = !!x.off;
  if (cls === "open" && !x.off && x.kind !== "copy") b.innerHTML = "", b.appendChild(document.createTextNode(label)), b.insertAdjacentHTML("beforeend", ARROW);
  else b.textContent = label;
  b.setAttribute("aria-label", label + " " + app.name);
  b.addEventListener("click", function () {
    var old = b.innerHTML; b.classList.add("busy"); b.textContent = "Opening";
    setTimeout(function () { b.classList.remove("busy"); b.innerHTML = old; }, 1200);
    window.suite.run(app.id, i).then(function (r) { if (r && r.message) say(r.message); });
    if (i === 0 && app.badge && x.kind === "web") window.suite.ack(app.id).then(setApps);
  });
  return b;
}
function card(app) {
  var c = el("article", "card");
  c.addEventListener("pointermove", function (e) {
    var r = c.getBoundingClientRect();
    c.style.setProperty("--mx", (e.clientX - r.left) + "px"); c.style.setProperty("--my", (e.clientY - r.top) + "px");
  });
  var pin = el("button", "pin"); pin.type = "button";
  pin.setAttribute("aria-pressed", String(!!pins[app.id])); pin.setAttribute("aria-label", (pins[app.id] ? "Unpin " : "Pin ") + app.name);
  pin.innerHTML = '<svg viewBox="0 0 24 24">' + ICONS.pinned + '</svg>';
  pin.addEventListener("click", function () { if (pins[app.id]) delete pins[app.id]; else pins[app.id] = true; window.suite.storeSet("pins", pins); renderNav(); render(); });
  c.appendChild(pin);
  var head = el("div", "head"), tile = el("div", "tile"); tile.setAttribute("aria-hidden", "true");
  if (app.img) { var im = document.createElement("img"); im.src = app.img; im.alt = ""; tile.appendChild(im); tile.classList.add("pic"); }
  else if (app.icon) { tile.style.setProperty("--h", app.hue || "#55607a"); tile.innerHTML = '<svg viewBox="0 0 24 24">' + app.icon + '</svg>'; }
  else { tile.style.setProperty("--h", app.hue || "#55607a"); tile.textContent = app.mark || app.name.slice(0, 2); tile.classList.add("letters"); }
  var titles = el("div", "titles"); titles.appendChild(el("h3", "", app.name));
  var ver = app.version && !/\d{4}$/.test(app.version) ? (/^\d+(\.\d+)*$/.test(app.version) ? "v" + app.version : app.version) : "";
  var parts = [EDITION];
  if (ver) parts.push(ver);
  var ago = since(app.updated);
  if (ago) parts.push(ago); else if (!ver && app.actions[0] && app.actions[0].kind === "web") parts.push("Live");
  titles.appendChild(el("span", "tver", parts.join(" \u00b7 ")));
  head.appendChild(tile); head.appendChild(titles); c.appendChild(head);
  c.appendChild(el("p", "desc", app.desc));
  if (app.badge) {
    var words = { "new": "New in the suite", "updated": "Updated", "update": "Update available" };
    var box = el("div", "badge"), line = el("div", "badge-line");
    line.appendChild(el("b", "", words[app.badge.type] + (app.badge.version ? " · " + app.badge.version : "")));
    if (app.badge.hasDownload) {
      var g = el("button", "mini go", "Get update"); g.type = "button";
      g.addEventListener("click", function () { window.suite.download(app.id).then(setApps); });
      line.appendChild(g);
    }
    var ok = el("button", "mini", "Got it"); ok.type = "button";
    ok.setAttribute("aria-label", "Mark " + app.name + " as seen");
    ok.addEventListener("click", function () { window.suite.ack(app.id).then(setApps); });
    line.appendChild(ok); box.appendChild(line);
    if (app.badge.notes) box.appendChild(el("p", "", app.badge.notes));
    else if (app.badge.type === "updated") box.appendChild(el("p", "", "This tool changed since you last opened it. Open it to use the new version."));
    c.appendChild(box);
  }
  var foot = el("div", "foot");
  foot.appendChild(el("span", app.note ? "status need" : "status", app.note || "Ready"));
  var x0 = app.actions[0], go = el("div", "go");
  // web app only: a plain link that opens the tool as a normal browser tab (handy with few tabs open);
  // the Open button keeps opening it in its own window, easy to find among many tabs
  if (PLATFORM === "web" && x0 && !x0.off && (x0.kind === "web" || x0.kind === "link" || (x0.kind === "extension" && x0.label === "Open"))) {
    var tl = el("a", "tablink", "Open in a tab"); tl.target = "_blank"; tl.rel = "noopener";
    tl.href = (window.suite.tabUrl && window.suite.tabUrl(app.id)) || "#";
    tl.setAttribute("aria-label", "Open " + app.name + " in a browser tab");
    tl.addEventListener("click", function (e) {
      // a real link opens in the main browser window as a normal tab, even from the installed app window
      var u = window.suite.tabUrl && window.suite.tabUrl(app.id);
      if (u) tl.href = u;   // fresh sign-in pass for CPE and Rebrand Studio
      else { e.preventDefault(); window.suite.run(app.id, 0, { tab: true }).then(function (r) { if (r && r.message) say(r.message); }); }
      if (app.badge && x0.kind === "web") window.suite.ack(app.id).then(setApps);
    });
    go.appendChild(tl);
  }
  go.appendChild(runButton(app, 0, "open"));
  foot.appendChild(go);
  c.appendChild(foot);
  if (app.actions.length > 1) {
    var more = el("div", "more");
    for (var i = 1; i < app.actions.length; i++) more.appendChild(runButton(app, i, "mini"));
    c.appendChild(more);
  }
  if (app.how && app.how.length) {
    var d = el("details", "how"); d.appendChild(el("summary", "", "How to open"));
    var ol = el("ol"); app.how.forEach(function (s) { ol.appendChild(el("li", "", s)); }); d.appendChild(ol); c.appendChild(d);
  }
  return c;
}
function hit(a) { return !state.q || (a.name + " " + a.desc + " " + (a.mark || "") + " " + (a.keys || "")).toLowerCase().indexOf(state.q) !== -1; }
function section(label, list) {
  var s = el("section", "group"); s.appendChild(el("h2", "", label));
  var g = el("div", "grid"); list.forEach(function (a) { g.appendChild(card(a)); }); s.appendChild(g); main.appendChild(s);
}
function renderNav() {
  nav.textContent = "";
  navList().forEach(function (t) {
    var n = t.id === "all" ? APPS.length : t.id === "updates" ? flagged().length : t.id === "pinned" ? APPS.filter(function (a) { return pins[a.id]; }).length
      : t.group ? APPS.filter(function (a) { return a.group === t.group; }).length : "";
    var b = el("button", t.id === "refresh" ? "last" : ""); b.type = "button";
    if (!t.action) b.setAttribute("aria-pressed", String(state.tab === t.id));
    b.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true">' + t.icon + '</svg>';
    b.appendChild(el("span", "", t.label));
    if (n !== "") b.appendChild(el("span", t.id === "updates" && n ? "n hot" : "n", String(n)));
    b.addEventListener("click", function () {
      if (t.action) return doRefresh(b);
      state.tab = t.id; renderNav(); render();
    });
    nav.appendChild(b);
  });
}
function doRefresh(b) {
  b.disabled = true; b.lastChild.textContent = "Refreshing";
  var job = window.suite.reload ? window.suite.reload() : window.suite.refresh().then(function (s) { if (s) apply(s); });
  job.then(function () { b.disabled = false; renderNav(); say("Refreshed."); }, function () { b.disabled = false; renderNav(); });
}
function toggle(key, title, help) {
  var row = el("label", "setting");
  var box = document.createElement("input"); box.type = "checkbox"; box.id = "set-" + key; box.checked = !!SETTINGS[key];
  box.addEventListener("change", function () { window.suite.setSetting(key, box.checked).then(function (s) { SETTINGS = s; }); });
  var text = el("span", "setting-text"); text.appendChild(el("b", "", title)); text.appendChild(el("small", "", help));
  row.appendChild(box); row.appendChild(text);
  return row;
}
function renderSettings() {
  var s = el("section", "group"); s.appendChild(el("h2", "", "Settings"));
  var panel = el("div", "panel");
  var tray = PLATFORM === "darwin" ? "menu bar" : "system tray";
  var keys = PLATFORM === "darwin" ? "Cmd + Shift + Space" : "Ctrl + Shift + Space";
  var has = function (k) { return CAPS.indexOf(k) !== -1; };
  if (has("notify")) panel.appendChild(toggle("notify", "Tell me when a tool is updated", "Shows a notification on this computer."));
  if (has("tray")) panel.appendChild(toggle("tray", "Keep running in the " + tray, "Closing the window keeps the suite running, so notifications still arrive. Quit from its " + tray + " icon."));
  if (has("autoStart")) panel.appendChild(toggle("autoStart", "Start when I turn on my computer", "Opens quietly in the " + tray + " if the option above is on."));
  if (has("hotkey")) panel.appendChild(toggle("hotkey", "Open the suite with " + keys, "Works from any app while the suite is running."));
  var row = el("div", "setting plain");
  row.appendChild(el("span", "setting-text", (VERSION === "web" ? "Web app. It updates itself." : "Launcher version " + VERSION) + (LIST_VERSION ? " \u00b7 Tools list " + LIST_VERSION : "")));
  var b = el("button", "mini", "Check for updates now"); b.type = "button";
  b.addEventListener("click", function () {
    b.textContent = "Checking";
    window.suite.refresh().then(function (r) { if (r) apply(r); else render(); say(r ? (flagged().length ? flagged().length + " tool update(s) found." : "Everything is up to date.") : "No update source is reachable right now, so nothing changed."); });
  });
  row.appendChild(b); panel.appendChild(row);
  s.appendChild(panel); main.appendChild(s);
}
function render() {
  main.textContent = "";
  var tabs = navList(), cur = tabs.filter(function (t) { return t.id === state.tab; })[0] || tabs[0];
  state.tab = cur.id;
  document.getElementById("title").textContent = cur.label;
  if (cur.id === "settings") return renderSettings();
  var shown = 0, pinned = APPS.filter(function (a) { return pins[a.id] && hit(a); });
  if (cur.id === "updates") { var f = flagged().filter(hit); if (f.length) { section("New and updated", f); shown = f.length; } }
  else if (cur.id === "pinned") { if (pinned.length) { section("Pinned", pinned); shown = pinned.length; } }
  else {
    if (cur.id === "all" && pinned.length && !state.q) section("Pinned", pinned);
    GROUPS.forEach(function (g) {
      if (cur.group && cur.group !== g.id) return;
      var list = APPS.filter(function (a) { return a.group === g.id && hit(a); });
      if (list.length) { section(g.label, list); shown += list.length; }
    });
  }
  if (!shown) main.appendChild(el("p", "empty", cur.id === "updates" && !state.q ? "Everything is up to date. New and changed tools will show here."
    : cur.id === "pinned" && !state.q ? "Nothing pinned yet. Hover a card and click the star to pin it." : "No app matches that search. Press Esc to clear it."));
}
function showNews(n) {
  var box = document.getElementById("news"); box.textContent = "";
  if (!n) { box.hidden = true; return; }
  box.appendChild(el("span", "", n.text));
  var b = el("button", "mini", "Got it"); b.type = "button";
  b.addEventListener("click", function () { window.suite.ackNews(); box.hidden = true; });
  box.appendChild(b); box.hidden = false;
}
function showUpdate(u) {
  var box = document.getElementById("update"); box.textContent = "";
  if (!u) { box.hidden = true; return; }
  var text = el("span", "", "Launcher v" + VERSION + " \u2192 " + u.latest + (u.notes ? ". " + u.notes : " is available."));
  box.appendChild(text);
  if (u.auto && window.suite.applyUpdate) {
    var b = el("button", "mini go", "Update now"); b.type = "button";
    b.addEventListener("click", function () {
      b.disabled = true; b.textContent = "Downloading";
      window.suite.applyUpdate().then(function (r) {
        if (r && r.message) say(r.message);
        if (!r || !r.ok) { b.disabled = false; b.textContent = "Update now"; }
      });
    });
    box.appendChild(b);
  } else if (u.hasPage) {
    var g = el("button", "mini go", "Get the update"); g.type = "button";
    g.addEventListener("click", function () { window.suite.getUpdate(); });
    box.appendChild(g);
  }
  box.hidden = false;
}
q.addEventListener("input", function () { state.q = q.value.trim().toLowerCase(); if (state.tab === "settings") state.tab = "all"; renderNav(); render(); });
document.addEventListener("keydown", function (e) {
  if (e.key === "/" && document.activeElement !== q) { e.preventDefault(); q.focus(); }
  if (e.key === "Escape") { q.value = ""; state.q = ""; q.blur(); render(); }
});
window.suite.onEvent(function (m) {
  if (m.type === "state") apply(m.state);
  if (m.type === "tab") { state.tab = m.tab; renderNav(); render(); }
});
window.suite.storeGet("pins").then(function (p) {
  if (p && typeof p === "object") pins = p;
  return window.suite.state();
}).then(function (s) {
  apply(s);
  return window.suite.refresh();
}).then(apply);

// Scrolling: pause the cards' hover lift/glow until scrolling stops, so cards passing under the mouse don't flicker
(function () {
  var t = 0, root = document.documentElement;
  function onScroll() {
    if (!t) root.classList.add("scrolling");
    clearTimeout(t); t = setTimeout(function () { t = 0; root.classList.remove("scrolling"); }, 160);
  }
  window.addEventListener("scroll", onScroll, { passive: true, capture: true });   // capture: also catches the inner scroll area
})();
