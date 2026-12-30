/* Invite teammates. Preview only for now (?invite-preview): dummy names, nothing is sent. */
(function () {
  if (!/[?&]invite-preview\b/.test(location.search)) return;
  window.cmsInvite = true;   // the install walkthrough shows its Invite step
  var CSS = `.inv-btn{display:inline-flex;align-items:center;gap:8px;height:42px;padding:0 16px;border-radius:12px;border:1px solid rgba(var(--neon-rgb),.55);background:rgba(var(--neon-rgb),.1);color:var(--text);font:600 14.5px var(--font-body);order:8}
.inv-btn svg{width:17px;height:17px;fill:none;stroke:var(--neon);stroke-width:2;stroke-linecap:round;stroke-linejoin:round}
.iw{position:fixed;inset:0;z-index:30;display:grid;place-items:center;background:rgba(6,9,15,.72);backdrop-filter:blur(8px)}
.iv{width:600px;border-radius:20px;padding:24px;background:linear-gradient(160deg,rgba(255,255,255,.10),rgba(255,255,255,.04)),rgba(12,17,27,.98);border:1px solid rgba(255,255,255,.14);box-shadow:0 24px 60px rgba(0,0,0,.5),0 0 40px rgba(var(--neon-rgb),.12);color:var(--text);font-family:var(--font-body)}
.iv h3{margin:0 0 4px;font:700 22px var(--font-display)} .iv .sub{margin:0 0 16px;color:var(--muted);font-size:14px}
.iv .sub b{color:var(--neon);font-weight:600}
.iv .sr{display:flex;align-items:center;gap:10px;height:46px;padding:0 14px;border-radius:12px;border:1px solid rgba(var(--neon-rgb),.6);background:#141b28;font-size:15px}
.iv .sr svg{width:18px;height:18px;fill:none;stroke:var(--muted);stroke-width:2}
.iv .sr .caret{width:1.5px;height:20px;background:var(--neon);margin-left:-8px}
.iv .tabs{display:flex;gap:8px;margin:14px 0 8px}.iv .tabs span{font-size:12.5px;padding:5px 11px;border-radius:999px;border:1px solid var(--edge);color:#c9d3e2}.iv .tabs span.on{border-color:rgba(var(--neon-rgb),.6);background:rgba(var(--neon-rgb),.12);color:var(--text)}
.row{display:flex;align-items:center;gap:12px;padding:10px 6px;border-bottom:1px solid rgba(255,255,255,.06)}
.row .av{width:38px;height:38px;border-radius:50%;display:grid;place-items:center;font:700 13px var(--font-body);color:#071a17;flex:none}
.row .nm{flex:1;min-width:0}.row .nm b{display:block;font-size:15px}.row .nm small{color:var(--muted);font-size:12.5px}
.row .tg{font-size:11px;font-weight:700;letter-spacing:.05em;padding:3px 8px;border-radius:999px;background:rgba(255,196,87,.15);color:#ffc457;margin-left:6px;vertical-align:2px}
.row .s{height:36px;min-width:92px;padding:0 16px;border-radius:999px;border:0;background:var(--neon);color:#06231f;font:700 14px var(--font-body);box-shadow:0 0 18px rgba(var(--neon-rgb),.35)}
.row .s.done{background:transparent;color:var(--neon);box-shadow:none;border:1px solid rgba(var(--neon-rgb),.5)}
.row .s.use{background:transparent;color:var(--muted);box-shadow:none;border:1px solid var(--edge);font-weight:600}
.iv .ft{display:flex;justify-content:space-between;align-items:center;margin-top:14px;color:var(--muted);font-size:12.5px}
.iv .ft i{display:inline-block;width:8px;height:8px;border-radius:50%;background:#46d38a;margin-right:6px;box-shadow:0 0 8px #46d38a}
.toast{position:fixed;left:50%;bottom:40px;transform:translateX(-50%);z-index:31;padding:12px 18px;border-radius:12px;background:#16202e;border:1px solid rgba(var(--neon-rgb),.5);color:var(--text);font:600 14.5px var(--font-body);box-shadow:0 10px 30px rgba(0,0,0,.5)}
.iw{display:none}.iw.on{display:grid}.iv .x{float:right;width:34px;height:34px;border-radius:50%;border:1px solid var(--edge);background:transparent;color:var(--text);font-size:18px;cursor:pointer}
.iv .sr input{flex:1;border:0;outline:0;background:transparent;color:var(--text);font:inherit}
.iv .tabs span{cursor:pointer}.iv .list{max-height:330px;overflow:auto}.row .s{cursor:pointer}.row .s:disabled{cursor:default}
.iv .note{margin-top:10px;font-size:12px;color:#ffc457}.iv .empty{padding:24px;text-align:center;color:var(--muted)}
.toast{opacity:0;transition:opacity .25s;pointer-events:none}.toast.on{opacity:1}`;
  var PEOPLE = [
    ["Riya Menon", "Video Editor - Regional", "new"], ["Kabir Arora", "Performance Marketing", "new"],
    ["Meera Iyer", "Copywriter - Tamil", "new"], ["Arjun Desai", "Motion Designer", ""],
    ["Sana Qureshi", "Growth Marketing", ""], ["Dev Malhotra", "Creative Strategist", ""],
    ["Neha Kulkarni", "Social Media Lead", "use"], ["Rohan Pillai", "Content Producer", ""],
    ["Tara Bose", "Brand Designer", "use"], ["Vikram Rao", "Ads Operations", ""],
    ["Ishita Jain", "UGC Creator Manager", ""], ["Aman Verma", "Video Editor - Hindi", "use"]
  ];
  var GR = ["#74f2df,#8492ff", "#ffc457,#ff7a7a", "#8492ff,#c77dff", "#46d38a,#74f2df", "#ff9ec7,#ffc457"];
  var sent = {}, tab = "not", q = "";
  function el(t, c, h) { var e = document.createElement(t); if (c) e.className = c; if (h != null) e.innerHTML = h; return e; }
  function start() {
    var me = document.getElementById("me"); if (!me) return setTimeout(start, 300);
    var st = el("style"); st.textContent = CSS; document.head.appendChild(st);
    var b = el("button", "inv-btn", '<svg viewBox="0 0 24 24"><circle cx="9" cy="8" r="3.2"/><path d="M3.5 19a5.5 5.5 0 0 1 11 0M18 8v6M15 11h6"/></svg>Invite');
    b.type = "button"; me.parentNode.insertBefore(b, me);
    var w = el("div", "iw"), toast = el("div", "toast"); document.body.appendChild(w); document.body.appendChild(toast);
    w.innerHTML = '<div class="iv"><button class="x" type="button" aria-label="Close">×</button><h3>Invite teammates</h3>' +
      '<p class="sub">Click <b>Send</b> and they get the launcher link on Slack, from you. No typing.</p>' +
      '<div class="sr"><svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/></svg><input placeholder="Search ' + PEOPLE.length + ' people"></div>' +
      '<div class="tabs"></div><div class="list"></div>' +
      '<div class="ft"><span><i></i>Synced with Slack #general</span><span class="cnt"></span></div>' +
      '<div class="note">Preview with sample names. Nothing is sent.</div></div>';
    var list = w.querySelector(".list"), tabs = w.querySelector(".tabs"), inp = w.querySelector("input"), cnt = w.querySelector(".cnt");
    function vis(p) { return tab === "all" || (tab === "new" ? p[2] === "new" : p[2] !== "use"); }
    function draw() {
      var n = function (f) { return PEOPLE.filter(f).length; };
      tabs.innerHTML = [["not", "Not using yet · " + n(function (p) { return p[2] !== "use"; })], ["new", "New joiners · " + n(function (p) { return p[2] === "new"; })], ["all", "Everyone · " + PEOPLE.length]]
        .map(function (t) { return '<span data-t="' + t[0] + '" class="' + (t[0] === tab ? "on" : "") + '">' + t[1] + "</span>"; }).join("");
      var rows = PEOPLE.map(function (p, i) { return [p, i]; }).filter(function (x) { return vis(x[0]) && x[0][0].toLowerCase().indexOf(q) > -1; });
      list.innerHTML = rows.length ? rows.map(function (x) {
        var p = x[0], i = x[1], ini = p[0].split(" ").map(function (s) { return s[0]; }).join("").slice(0, 2);
        var btn = p[2] === "use" ? '<button class="s use" disabled>Using it</button>' : sent[i] ? '<button class="s done" disabled>Sent ✓</button>' : '<button class="s" data-i="' + i + '">Send</button>';
        return '<div class="row"><span class="av" style="background:linear-gradient(140deg,' + GR[i % 5] + ')">' + ini + '</span><div class="nm"><b>' + p[0] + (p[2] === "new" ? '<span class="tg">NEW JOINER</span>' : "") + "</b><small>" + p[1] + "</small></div>" + btn + "</div>";
      }).join("") : '<div class="empty">No one matches that name.</div>';
      var k = Object.keys(sent).length; cnt.textContent = k ? "You invited " + k + " today" : "";
    }
    var tt;
    list.addEventListener("click", function (e) { var s = e.target.closest(".s[data-i]"); if (!s) return; var i = +s.dataset.i; sent[i] = 1; draw();
      toast.textContent = "✓ Sent to " + PEOPLE[i][0].split(" ")[0] + " on Slack (preview)"; toast.classList.add("on"); clearTimeout(tt); tt = setTimeout(function () { toast.classList.remove("on"); }, 2200); });
    tabs.addEventListener("click", function (e) { var t = e.target.closest("[data-t]"); if (t) { tab = t.dataset.t; draw(); } });
    inp.addEventListener("input", function () { q = inp.value.trim().toLowerCase(); draw(); });
    function close() { w.classList.remove("on"); }
    b.addEventListener("click", function () { draw(); w.classList.add("on"); setTimeout(function () { inp.focus(); }, 50); });
    w.querySelector(".x").addEventListener("click", close);
    w.addEventListener("click", function (e) { if (e.target === w) close(); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape") close(); });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start); else start();
})();
