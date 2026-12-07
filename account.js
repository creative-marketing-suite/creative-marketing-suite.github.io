// One sign-in for the whole suite (web app). Google account, sharechat.co / mohallatech.co only.
// Shows a welcome + profile at the top right, the Activated users list in the sidebar,
// and records which tools people open into the suite's usage sheet.
(function () {
  var CLIENT_ID = "429624805524-lh7gdch7sl39gt9bctqud31t19ekl79n.apps.googleusercontent.com";
  var API = "https://script.google.com/macros/s/AKfycbyp4QaHrvebxdwWMLOX2YAUxtACn4CsLv0ZR2kFGsK1t5bKlqk3W1fV3VxTfR-Wq4_Vcg/exec";
  var KEY = "cms-account", USERS = "cms-users";
  var ALLOWED = /@(sharechat\.co|mohallatech\.co)$/i;
  var HIDDEN = ["vishnusunilwork@gmail.com"];
  function load(k, f) { try { var v = JSON.parse(localStorage.getItem(k)); return v == null ? f : v; } catch (e) { return f; } }
  function save(k, v) { try { if (v == null) localStorage.removeItem(k); else localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function el(t, c, x) { var n = document.createElement(t); if (c) n.className = c; if (x != null) n.textContent = x; return n; }
  var me = load(KEY, null), users = load(USERS, []);
  function call(body) {
    body.platform = "web"; body.version = WEB_V();
    return fetch(API, { method: "POST", body: JSON.stringify(body), redirect: "follow" }).then(function (r) { return r.json(); });
  }
  function WEB_V() { var v = document.getElementById("ver"); var m = v && /v(\d+(\.\d+)+)/.exec(v.textContent); return m ? m[1] : "web"; }
  function initials(n) { return String(n || "?").split(/\s+/).filter(Boolean).slice(0, 2).map(function (w) { return w.charAt(0).toUpperCase(); }).join(""); }
  function avatar(u, cls) {
    var a = el("span", "av " + (cls || ""));
    a.textContent = initials(u.name);
    if (u.photo && /^https:\/\/[\w.-]+\.googleusercontent\.com\//.test(u.photo)) {
      var im = new Image(); im.alt = ""; im.referrerPolicy = "no-referrer";
      im.onload = function () { a.textContent = ""; a.appendChild(im); };
      im.src = u.photo;
    }
    return a;
  }
  function first(n) { return String(n || "").split(/\s+/)[0] || n; }

  // ---------- sign-in screen ----------
  var gate = null;
  function showGate(msg) {
    document.documentElement.classList.add("locked");
    if (!gate) {
      gate = el("div", "gate"); gate.setAttribute("role", "dialog"); gate.setAttribute("aria-modal", "true"); gate.setAttribute("aria-labelledby", "gate-t");
      var box = el("div", "gate-box");
      var logo = el("div", "logo"); logo.setAttribute("aria-hidden", "true"); for (var i = 0; i < 4; i++) logo.appendChild(el("i"));
      box.appendChild(logo);
      var t = el("h2", "", "Creative Marketing Suite"); t.id = "gate-t"; box.appendChild(t);
      box.appendChild(el("p", "", "Sign in once with your ShareChat or Mohalla Tech Google account. After that every tool opens straight away."));
      var b = el("div", "gate-btn"); b.id = "gate-btn"; box.appendChild(b);
      box.appendChild(el("p", "gate-msg")).setAttribute("role", "status");
      var retry = el("button", "mini gate-retry", "Try a different account"); retry.type = "button"; retry.hidden = true;
      retry.addEventListener("click", function () {
        var bad = retry.getAttribute("data-email") || "";
        retry.hidden = true;
        try { google.accounts.id.disableAutoSelect(); } catch (e) {}
        var again = function () { drawButton(); gate.querySelector(".gate-msg").textContent = "Now click the Google button and choose your @sharechat.co or @mohallatech.co account."; };
        try { if (bad) google.accounts.id.revoke(bad, again); else again(); } catch (e) { again(); }
      });
      box.appendChild(retry);
      box.appendChild(el("p", "gate-small", "Only @sharechat.co and @mohallatech.co accounts can sign in. Wrong account? Click the small arrow on the Google button to pick another one."));
      gate.appendChild(box); document.body.appendChild(gate);
      loadGoogle();
    }
    gate.hidden = false;
    gate.querySelector(".gate-msg").textContent = msg || "";
    gate.querySelector(".gate-retry").hidden = true;
  }
  function hideGate() { if (gate) gate.hidden = true; document.documentElement.classList.remove("locked"); }
  var gsiLoading = false;
  function loadGoogle() {
    if (window.google && google.accounts && google.accounts.id) return drawButton();
    if (gsiLoading) return; gsiLoading = true;
    var s = document.createElement("script"); s.src = "https://accounts.google.com/gsi/client"; s.async = true;
    s.onload = drawButton;
    s.onerror = function () { gsiLoading = false; showGate("Couldn't reach Google. Check your internet connection, then reload the page."); };
    document.head.appendChild(s);
  }
  function drawButton() {
    google.accounts.id.initialize({ client_id: CLIENT_ID, callback: onGoogle, ux_mode: "popup", itp_support: true, auto_select: false, cancel_on_tap_outside: true });
    var b = document.getElementById("gate-btn"); b.textContent = "";
    google.accounts.id.renderButton(b, { theme: "filled_black", size: "large", shape: "pill", text: "signin_with", logo_alignment: "left", width: 280 });
  }
  function onGoogle(resp) {
    var msg = gate.querySelector(".gate-msg");
    msg.textContent = "Checking your account…";
    call({ type: "signin", idToken: resp.credential }).then(function (r) {
      if (r && r.ok) {
        me = { email: r.user.email, name: r.user.name, photo: r.user.photo, session: r.session };
        save(KEY, me); users = r.users || []; save(USERS, users);
        hideGate(); paint(); getTicket();
        if (window.cmsWelcome && !localStorage.getItem("cms-welcomed-" + me.email)) window.cmsWelcome(me, users);
        else say((r.first ? "Welcome to the suite, " : "Welcome back, ") + first(me.name) + "!");
      } else if (r && r.error === "denied") {
        msg.textContent = (r.email || "That account") + " can't sign in here. Use your @sharechat.co or @mohallatech.co Google account.";
        try { google.accounts.id.disableAutoSelect(); } catch (e) {}
        var rb = gate.querySelector(".gate-retry"); rb.setAttribute("data-email", r.email || ""); rb.hidden = false; rb.focus();
      } else msg.textContent = (r && r.error) || "Sign-in didn't go through. Please try again.";
    }).catch(function () { msg.textContent = "Couldn't reach the suite's server. Check your internet connection and try again."; });
  }
  function say(t) { var x = document.getElementById("toast"); if (!x) return; x.textContent = t; x.hidden = false; setTimeout(function () { x.hidden = true; }, 6000); }

  // ---------- profile (top right) ----------
  function paintProfile() {
    var bar = document.querySelector(".bar"); if (!bar) return;
    var p = document.getElementById("me");
    if (!me) { if (p) p.remove(); return; }
    if (!p) {
      p = el("div", "me"); p.id = "me";
      var btn = el("button", "me-btn"); btn.type = "button"; btn.setAttribute("aria-haspopup", "true"); btn.setAttribute("aria-expanded", "false");
      p.appendChild(btn);
      var menu = el("div", "me-menu"); menu.hidden = true; p.appendChild(menu);
      btn.addEventListener("click", function (e) { e.stopPropagation(); menu.hidden = !menu.hidden; btn.setAttribute("aria-expanded", String(!menu.hidden)); });
      document.addEventListener("click", function (e) { if (!p.contains(e.target)) { menu.hidden = true; btn.setAttribute("aria-expanded", "false"); } });
      document.addEventListener("keydown", function (e) { if (e.key === "Escape") { menu.hidden = true; btn.setAttribute("aria-expanded", "false"); } });
      bar.appendChild(p);
    }
    var b = p.querySelector(".me-btn"), m = p.querySelector(".me-menu");
    b.textContent = ""; b.setAttribute("aria-label", "Signed in as " + me.name + ". Open profile menu");
    var hi = el("span", "me-hi"); hi.appendChild(el("small", "", "Welcome")); hi.appendChild(el("b", "", me.name));
    b.appendChild(hi); b.appendChild(avatar(me));
    m.textContent = "";
    var top = el("div", "me-top"); top.appendChild(avatar(me, "big"));
    var who = el("div"); who.appendChild(el("b", "", me.name)); who.appendChild(el("span", "", me.email)); top.appendChild(who); m.appendChild(top);
    var mine = users.filter(function (u) { return String(u.email).toLowerCase() === me.email; })[0];
    if (mine && mine.since) m.appendChild(el("p", "me-since", "Activated on " + mine.since));
    var out = el("button", "mini", "Sign out"); out.type = "button";
    out.addEventListener("click", signOut); m.appendChild(out);
  }
  function signOut() {
    try { google.accounts.id.disableAutoSelect(); } catch (e) {}
    me = null; save(KEY, null); paint(); showGate("You're signed out.");
  }

  // ---------- Activated users (sidebar) ----------
  function paintUsers() {
    var side = document.querySelector(".side"); if (!side) return;
    var box = document.getElementById("people");
    if (!me) { if (box) box.remove(); return; }
    if (!box) {
      box = el("details", "people"); box.id = "people"; box.open = !(window.matchMedia && matchMedia("(max-width: 760px)").matches);
      box.appendChild(el("summary"));
      box.appendChild(el("ul"));
      var hint = side.querySelector(".hint"); side.insertBefore(box, hint || null);
    }
    // the owner's personal Gmail can sign in but isn't listed (unless that's who is signed in)
    var shown = users.filter(function (u) { var e = String(u.email).toLowerCase(); return HIDDEN.indexOf(e) < 0 || e === me.email; });
    box.querySelector("summary").textContent = "Activated users";
    var n = el("span", "n", String(shown.length)); box.querySelector("summary").appendChild(n);
    var ul = box.querySelector("ul"); ul.textContent = "";
    shown.forEach(function (u) {
      var li = el("li"); li.title = u.email;
      li.appendChild(avatar(u));
      var t = el("div"); t.appendChild(el("b", "", u.name + (String(u.email).toLowerCase() === me.email ? " (you)" : "")));
      li.appendChild(t); ul.appendChild(li);
    });
  }
  function paint() { paintProfile(); paintUsers(); }

  // ---------- record tool opens ----------
  function wrapRun() {
    if (!window.suite || window.suite._tracked) return;
    var run = window.suite.run;
    window.suite.run = function (id, n, opt) {
      if (!me) { showGate(""); return Promise.resolve({ ok: true }); }
      return run(id, n, opt).then(function (res) {
        if (res && res.ok !== false) {
          window.suite.state().then(function (s) {
            var a = (s.apps || []).filter(function (x) { return x.id === id; })[0];
            var act = a && a.actions[n || 0];
            if (act && act.kind === "copy") return;
            call({ type: "open", email: me.email, session: me.session, toolId: id, tool: a ? a.name + (n ? " · " + act.label : "") : id }).then(function (r) {
              if (r && r.error === "signin") { me = null; save(KEY, null); paint(); showGate("Please sign in again."); }
            }).catch(function () {});
          });
        }
        return res;
      });
    };
    window.suite._tracked = true;
  }

  // ---------- sign-on handover to CPE Studio / Rebrand Studio ----------
  // The launcher keeps a fresh one-time pass ready, so opening those tools needs no second sign-in.
  var SSO_SITE = /^https:\/\/cpe-studio\.pages\.dev(\/|$)/i, TICKET = null, fetching = false;
  function getTicket() {
    if (!me || fetching) return; fetching = true;
    call({ type: "ticket", email: me.email, session: me.session }).then(function (r) {
      if (r && r.ok && r.ticket) TICKET = { t: r.ticket, until: Date.now() + Math.max(30, (r.expires || 180) - 30) * 1000 };
    }).catch(function () {}).then(function () { fetching = false; });
  }
  window.cmsSSO = function (id, url) {
    if (!me || !SSO_SITE.test(url)) return url;
    if (!TICKET || Date.now() > TICKET.until) { getTicket(); return url; }   // no pass yet: the tool asks as usual
    var t = TICKET.t; TICKET = null; getTicket();                            // each pass is used once
    return url.split("#")[0] + "#sso=" + t;
  };
  setInterval(function () { if (me && (!TICKET || Date.now() > TICKET.until - 20000)) getTicket(); }, 30000);

  // ---------- start ----------
  wrapRun();
  function start() {
    if (!me || !ALLOWED.test(me.email) && me.email !== "vishnusunilwork@gmail.com") { me = null; save(KEY, null); showGate(""); return; }
    paint();
    var welcomed = false;
    function welcome() { if (!welcomed && me && window.cmsWelcome) { welcomed = true; window.cmsWelcome(me, users); } }   // once only; it remembers
    setTimeout(welcome, 2500);   // don't wait forever if the network is slow
    call({ type: "hello", email: me.email, session: me.session }).then(function (r) {
      if (r && r.ok) { users = r.users || users; save(USERS, users); paint(); welcome(); getTicket(); }
      else if (r && r.error === "signin") { me = null; save(KEY, null); paint(); showGate("Please sign in again."); }
    }).catch(function () {});   // offline: keep working with what we have
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start); else start();
  // the screen redraws its sidebar sometimes; put the list back if it went missing
  setInterval(function () { if (me && (!document.getElementById("people") || !document.getElementById("me"))) paint(); }, 1500);
})();
