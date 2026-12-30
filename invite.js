/* Invite teammates: pick a person, click Send, they get the launcher link on Slack from you.
   The list is everyone in Slack #general (kept in the usage sheet). Sending switches on by itself once
   the Slack workflow link is saved in the backend; until then the button only shows with ?invite-preview
   and nothing is ever sent. */
(function () {
  var API = "https://script.google.com/macros/s/AKfycbyp4QaHrvebxdwWMLOX2YAUxtACn4CsLv0ZR2kFGsK1t5bKlqk3W1fV3VxTfR-Wq4_Vcg/exec";
  var PREVIEW = /[?&]invite-preview\b/.test(location.search);
  var ON = true; try { ON = localStorage.getItem("cms-invite-on") !== "0"; } catch (x) {}   // on unless the backend last said off
  if (PREVIEW || ON) window.cmsInvite = true;   // the install walkthrough shows its Invite step
  var CSS = `.inv-btn{display:inline-flex;align-items:center;gap:8px;height:42px;padding:0 16px;border-radius:12px;border:1px solid rgba(var(--neon-rgb),.55);background:rgba(var(--neon-rgb),.1);color:var(--text);font:600 14.5px var(--font-body);order:8}
.inv-btn svg{width:17px;height:17px;fill:none;stroke:var(--neon);stroke-width:2;stroke-linecap:round;stroke-linejoin:round}
.iw{position:fixed;inset:0;z-index:30;display:grid;place-items:center;background:rgba(6,9,15,.72);backdrop-filter:blur(8px)}
.iv{width:600px;border-radius:20px;padding:24px;background:linear-gradient(160deg,rgba(255,255,255,.10),rgba(255,255,255,.04)),rgba(12,17,27,.98);border:1px solid rgba(255,255,255,.14);box-shadow:0 24px 60px rgba(0,0,0,.5),0 0 40px rgba(var(--neon-rgb),.12);color:var(--text);font-family:var(--font-body)}
.iv h3{margin:0 0 4px;font:700 22px var(--font-display)} .iv .sub{margin:0 0 16px;color:var(--muted);font-size:14px}
.iv .sub b{color:var(--neon);font-weight:600}
.iv .sr{display:flex;align-items:center;gap:10px;height:46px;padding:0 14px;border-radius:12px;border:1px solid rgba(var(--neon-rgb),.6);background:#141b28;font-size:15px}
.iv .sr svg{width:18px;height:18px;fill:none;stroke:var(--muted);stroke-width:2}
.iv .sr .caret{width:1.5px;height:20px;background:var(--neon);margin-left:-8px}
.iv .tabs{display:flex;gap:8px;margin:14px 0 8px}.iv [hidden]{display:none!important}.iv .list{margin-top:12px}.iv .tabs span{font-size:12.5px;padding:5px 11px;border-radius:999px;border:1px solid var(--edge);color:#c9d3e2}.iv .tabs span.on{border-color:rgba(var(--neon-rgb),.6);background:rgba(var(--neon-rgb),.12);color:var(--text)}
.row{display:flex;align-items:center;gap:12px;padding:10px 6px;border-bottom:1px solid rgba(255,255,255,.06)}
.row .av{width:38px;height:38px;border-radius:50%;display:grid;place-items:center;font:700 13px var(--font-body);color:#071a17;flex:none}
.row .nm{flex:1;min-width:0}.row .nm b{display:block;font-size:15px}.row .nm small{color:var(--muted);font-size:12.5px}
.row .tg{font-size:11px;font-weight:700;letter-spacing:.05em;padding:3px 8px;border-radius:999px;background:rgba(255,196,87,.15);color:#ffc457;margin-left:6px;vertical-align:2px}
.row .s{height:36px;min-width:92px;padding:0 16px;border-radius:999px;border:0;background:var(--neon);color:#06231f;font:700 14px var(--font-body);box-shadow:0 0 18px rgba(var(--neon-rgb),.35)}
.row .s.done{background:transparent;color:var(--neon);box-shadow:none;border:1px solid rgba(var(--neon-rgb),.5)}
.row .s.use{background:transparent;color:var(--muted);box-shadow:none;border:1px solid var(--edge);font-weight:600}
.iv .ft{display:flex;justify-content:space-between;align-items:center;margin-top:14px;color:var(--muted);font-size:12.5px}
.iv .ft i{display:inline-block;width:8px;height:8px;border-radius:50%;background:#46d38a;margin-right:6px;box-shadow:0 0 8px #46d38a}
.inv-toast{position:fixed;left:50%;bottom:40px;transform:translateX(-50%);z-index:31;padding:12px 18px;border-radius:12px;background:#16202e;border:1px solid rgba(var(--neon-rgb),.5);color:var(--text);font:600 14.5px var(--font-body);box-shadow:0 10px 30px rgba(0,0,0,.5)}
.iw{display:none}.iw.on{display:grid}.iv .x{float:right;width:34px;height:34px;border-radius:50%;border:1px solid var(--edge);background:transparent;color:var(--text);font-size:18px;cursor:pointer}
.iv .sr input{flex:1;border:0;outline:0;background:transparent;color:var(--text);font:inherit}
.iv .tabs span{cursor:pointer}.iv .list{max-height:330px;overflow:auto}.row .s{cursor:pointer}.row .s:disabled{cursor:default}
.iv .note{margin-top:10px;font-size:12px;color:#ffc457}.iv .empty{padding:24px;text-align:center;color:var(--muted)}
.inv-toast{opacity:0;transition:opacity .25s;pointer-events:none}.inv-toast.on{opacity:1}`;
  var SAMPLE = [
    ["Riya Menon", "Video Editor - Regional", "w"], ["Kabir Arora", "Performance Marketing", "w"],
    ["Meera Iyer", "Copywriter - Tamil", "w"], ["Arjun Desai", "Motion Designer", ""],
    ["Sana Qureshi", "Growth Marketing", ""], ["Dev Malhotra", "Creative Strategist", ""],
    ["Neha Kulkarni", "Social Media Lead", "u"], ["Rohan Pillai", "Content Producer", ""],
    ["Tara Bose", "Brand Designer", "u"], ["Vikram Rao", "Ads Operations", ""]
  ].map(function (p, k) { return { i: "S" + k, n: p[0], t: p[1], u: p[2] === "u" ? 1 : 0, w: p[2] === "w" ? 1 : 0, s: 0 }; });
  var GR = ["#74f2df,#8492ff", "#ffc457,#ff7a7a", "#8492ff,#c77dff", "#46d38a,#74f2df", "#ff9ec7,#ffc457"];
  var MAX = 60;
  var people = [], enabled = false, sample = false, left = 40, busy = {}, tab = "not", q = "", loading = false, refresh = null, btnEl = null;
  var KEY = "cms-invite-people";   // last list, so the button and list show at once while the fresh list loads
  function me() { try { return JSON.parse(localStorage.getItem("cms-account")) || null; } catch (x) { return null; } }
  function call(body) { return fetch(API, { method: "POST", body: JSON.stringify(body), redirect: "follow" }).then(function (r) { return r.json(); }); }
  function esc(t) { return String(t).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function el(t, c, h) { var e = document.createElement(t); if (c) e.className = c; if (h != null) e.innerHTML = h; return e; }
  function start() {
    var meEl = document.getElementById("me");
    if (!meEl) {   // add the button in the same moment the profile appears, so nothing jumps
      var mo = new MutationObserver(function () { if (document.getElementById("me")) { mo.disconnect(); start(); } });
      mo.observe(document.documentElement, { childList: true, subtree: true }); return;
    }
    var acc = me();
    if (!acc || !acc.session) { if (PREVIEW) { people = SAMPLE; sample = true; build(); } else return setTimeout(start, 1500); return; }
    if (ON || PREVIEW) {   // show the button straight away; the list fills in when it arrives
      try { var c = JSON.parse(localStorage.getItem(KEY) || "null"); if (c && c.e === acc.email && c.p) people = c.p; } catch (x) {}
      enabled = ON; loading = true; build();
    }
    call({ type: "people", email: acc.email, session: acc.session }).then(function (r) {
      if (!r || !r.ok) throw 0;
      enabled = !!r.enabled; people = r.people || []; left = r.left == null ? 40 : r.left; loading = false;
      try { localStorage.setItem("cms-invite-on", enabled ? "1" : "0"); localStorage.setItem(KEY, JSON.stringify({ e: acc.email, p: people })); } catch (x) {}
      if (enabled) window.cmsInvite = true;
      if (enabled || PREVIEW) { build(); if (btnEl) btnEl.hidden = false; if (refresh) refresh(); }
      else if (btnEl) btnEl.hidden = true;   // Invite was switched off
    }).catch(function () { loading = false; if (!people.length && PREVIEW) { people = SAMPLE; sample = true; } if (enabled || PREVIEW) { build(); if (refresh) refresh(); } });
  }
  function build() {
    if (document.querySelector(".inv-btn")) return;
    var meEl = document.getElementById("me");
    var st = el("style"); st.textContent = CSS; document.head.appendChild(st);
    var b = el("button", "inv-btn", '<svg viewBox="0 0 24 24"><circle cx="9" cy="8" r="3.2"/><path d="M3.5 19a5.5 5.5 0 0 1 11 0M18 8v6M15 11h6"/></svg>Invite');
    b.type = "button"; meEl.parentNode.insertBefore(b, meEl); btnEl = b;
    var w = el("div", "iw"), toast = el("div", "inv-toast"); document.body.appendChild(w); document.body.appendChild(toast);
    w.innerHTML = '<div class="iv" role="dialog" aria-label="Invite teammates"><button class="x" type="button" aria-label="Close">×</button><h3>Invite teammates</h3>' +
      '<p class="sub">Type a name, click <b>Send</b>. They get the launcher link on Slack, from you.</p>' +
      '<div class="sr"><svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/></svg><input placeholder="Search people"></div>' +
      '<div class="tabs" hidden></div><div class="list"></div><span class="cnt" hidden></span></div>';
    var list = w.querySelector(".list"), tabs = w.querySelector(".tabs"), inp = w.querySelector("input"), cnt = w.querySelector(".cnt");
    function inTab(p) { return q ? true : !p.u; }   // list: people not using it yet; search: everyone
    function draw() {
      var n = function (f) { return people.filter(f).length; };
      tabs.innerHTML = [["not", "Not using yet · " + n(function (p) { return !p.u; })], ["new", "New joiners · " + n(function (p) { return p.w; })], ["all", "Everyone · " + people.length]]
        .map(function (t) { return '<span data-t="' + t[0] + '" class="' + (t[0] === tab ? "on" : "") + '">' + t[1] + "</span>"; }).join("");
      var rows = people.filter(function (p) { return inTab(p) && (!q || p.n.toLowerCase().indexOf(q) > -1 || p.t.toLowerCase().indexOf(q) > -1); });
      var more = rows.length - MAX;
      list.innerHTML = rows.length ? rows.slice(0, MAX).map(function (p) {
        var k = people.indexOf(p), ini = p.n.split(/\s+/).map(function (s) { return s.charAt(0); }).join("").slice(0, 2).toUpperCase();
        var btn = p.u ? '<button class="s use" disabled>Using it</button>' : p.s ? '<button class="s done" disabled>Sent ✓</button>' :
          busy[p.i] ? '<button class="s" disabled>Sending…</button>' : '<button class="s" data-k="' + k + '">Send</button>';
        return '<div class="row"><span class="av" style="background:linear-gradient(140deg,' + GR[k % 5] + ')">' + esc(ini) + '</span><div class="nm"><b>' + esc(p.n) +
          (p.w ? '<span class="tg">NEW JOINER</span>' : "") + "</b><small>" + esc(p.t || " ") + "</small></div>" + btn + "</div>";
      }).join("") + (more > 0 ? '<div class="empty">' + more + " more. Type a name to find them.</div>" : "") : '<div class="empty">' + (loading && !people.length ? "Loading people…" : "No one matches that name.") + "</div>";
      if (people.length) inp.placeholder = "Search " + people.length + " people";
      var k = people.filter(function (p) { return p.s; }).length;
      cnt.textContent = enabled ? (k ? "You invited " + k + " · " : "") + left + " left today" : "";
    }
    var tt;
    function say(t) { toast.textContent = t; toast.classList.add("on"); clearTimeout(tt); tt = setTimeout(function () { toast.classList.remove("on"); }, 2600); }
    list.addEventListener("click", function (e) {
      var s = e.target.closest(".s[data-k]"); if (!s) return; var p = people[+s.dataset.k], first = p.n.split(" ")[0];
      if (!enabled) { if (sample) { p.s = 1; draw(); } say(sample ? "✓ Sent to " + first + " (preview)" : "Preview: nothing sent. Goes live once Slack is connected."); return; }
      var acc = me(); if (!acc) return say("Please sign in again.");
      busy[p.i] = 1; draw();
      call({ type: "invite", email: acc.email, session: acc.session, to: p.i }).then(function (r) {
        delete busy[p.i];
        if (r && r.ok) { p.s = 1; if (!r.already) left = Math.max(0, left - 1); say(r.already ? "You already invited " + first : "✓ Sent to " + first + " on Slack"); }
        else say(r && r.error === "limit" ? "That's today's limit. Try again tomorrow." : r && r.error === "signin" ? "Please sign in again." : "Couldn't send to " + first + ". Try again.");
        draw();
      }).catch(function () { delete busy[p.i]; draw(); say("Couldn't send. Check your internet and try again."); });
    });
    tabs.addEventListener("click", function (e) { var t = e.target.closest("[data-t]"); if (t) { tab = t.dataset.t; draw(); } });
    inp.addEventListener("input", function () { q = inp.value.trim().toLowerCase(); if (q && tab !== "all") tab = "all"; draw(); });
    refresh = function () { if (w.classList.contains("on")) draw(); };
    function close() { w.classList.remove("on"); }
    b.addEventListener("click", function () { draw(); w.classList.add("on"); setTimeout(function () { inp.focus(); }, 50); });
    w.querySelector(".x").addEventListener("click", close);
    w.addEventListener("click", function (e) { if (e.target === w) close(); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape") close(); });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start); else start();
})();
