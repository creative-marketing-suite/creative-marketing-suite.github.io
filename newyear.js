/* Year-end and New Year greeting (V01 design + fireworks show).
   31 Dec 2026: "last day of the year" thank-you, once per person.
   First open in January 2027 (any day): "Happy New Year", once per person.
   ?ny=eve or ?ny=new shows it on demand (for previews). */
(function () {
  var FORCE = (location.search.match(/[?&]ny=(eve|new)\b/) || [])[1] || "";
  var d = new Date(), y = d.getFullYear(), m = d.getMonth() + 1, day = d.getDate();
  var mode = FORCE || (y === 2026 && m === 12 && day === 31 ? "eve" : (y === 2027 && m === 1 ? "new" : ""));
  if (!mode) return;
  var KEY = mode === "eve" ? "cms-ny-eve-2026" : "cms-ny-2027";
  function seen() { try { return !FORCE && localStorage.getItem(KEY) === "1"; } catch (x) { return false; } }
  function mark() { try { if (!FORCE) localStorage.setItem(KEY, "1"); } catch (x) {} }
  if (seen()) return;
  var REDUCED = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;

  var CSS = [
    ".ny-wrap{position:fixed;inset:0;z-index:40;display:grid;place-items:center;background:rgba(6,9,15,.62);backdrop-filter:blur(6px);opacity:0;transition:opacity .45s ease}",
    ".ny-wrap.on{opacity:1}",
    ".ny-fx{position:fixed;inset:0;pointer-events:none}",
    ".ny.pulse{animation:nypulse .9s ease}",
    "@keyframes nypulse{35%{box-shadow:0 30px 80px rgba(0,0,0,.55),0 0 140px rgba(var(--neon-rgb),.6)}}",
    ".ny{position:relative;width:min(560px,calc(100% - 40px));padding:40px 40px 30px;border-radius:26px;text-align:center;overflow:hidden;",
    "background:radial-gradient(120% 90% at 50% 0%,rgba(var(--neon-rgb),.16),transparent 60%),linear-gradient(160deg,rgba(255,255,255,.09),rgba(255,255,255,.03)),rgba(12,17,27,.97);",
    "border:1px solid rgba(var(--neon-rgb),.45);box-shadow:0 30px 80px rgba(0,0,0,.55),0 0 60px rgba(var(--neon-rgb),.18);color:var(--text);font-family:var(--font-body);",
    "transform:translateY(16px) scale(.97);transition:transform .6s cubic-bezier(.2,.9,.3,1.1)}",
    ".ny-wrap.on .ny{transform:none}",
    ".ny-kick{font-size:12.5px;letter-spacing:.22em;text-transform:uppercase;color:rgba(var(--neon-rgb),.95);margin-bottom:10px}",
    ".ny-year{position:relative;height:96px;overflow:hidden;font:800 88px/96px var(--font-display);letter-spacing:-.02em;margin:0 auto 14px;filter:drop-shadow(0 0 22px rgba(var(--neon-rgb),.35))}",
    ".ny-roll span{display:block;background:linear-gradient(180deg,#fff,rgba(var(--neon-rgb),1));-webkit-background-clip:text;background-clip:text;color:transparent}",
    ".ny-roll{display:flex;flex-direction:column;transition:transform 1.1s cubic-bezier(.7,0,.2,1)}",
    ".ny-roll span{height:96px}",
    ".ny-roll.up{transform:translateY(-96px)}",
    ".ny h3{margin:0 0 8px;font:700 27px/1.2 var(--font-display)}",
    ".ny p{margin:0 auto;max-width:400px;color:#c9d3e2;font-size:15.5px;line-height:1.55}",
    ".ny button{margin-top:24px;height:44px;padding:0 26px;border-radius:999px;border:0;background:var(--neon);background:rgb(var(--neon-rgb));color:#06231f;font:700 15px var(--font-body);cursor:pointer;box-shadow:0 0 26px rgba(var(--neon-rgb),.45)}",
    ".ny small{display:block;margin-top:12px;color:var(--muted);font-size:12px}",
  ].join("");

  // ---- fireworks on a canvas behind the card ----
  function fireworks(cv) {
    var g = cv.getContext("2d"), dpr = Math.min(2, window.devicePixelRatio || 1), parts = [], rockets = [], running = true, last = performance.now();
    function size() { cv.width = innerWidth * dpr; cv.height = innerHeight * dpr; cv.style.width = innerWidth + "px"; cv.style.height = innerHeight + "px"; g.setTransform(dpr, 0, 0, dpr, 0, 0); }
    size(); addEventListener("resize", size);
    var COLS = ["116,242,223", "234,240,248", "132,146,255", "255,196,87", "255,158,199"];
    function pick() { return COLS[(Math.random() * COLS.length) | 0]; }
    function burst(x, yy, n, col, kind) {
      kind = kind || ["peony", "peony", "ring", "willow", "crackle"][(Math.random() * 5) | 0];
      if (parts.length > 2600) n = Math.min(n, 40);   // keep it smooth on slower computers
      var c2 = pick();
      for (var i = 0; i < n; i++) {
        var a = Math.PI * 2 * i / n + Math.random() * .15, sp = kind === "ring" ? 4.6 : 1.8 + Math.random() * 4.4;
        var p = { x: x, y: yy, px: x, py: yy, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, life: 1, decay: .009 + Math.random() * .011, c: col || pick(), w: 1.5 + Math.random() * 1.5, g: .045, tw: false };
        if (kind === "willow") { p.c = "255,196,87"; p.decay = .005 + Math.random() * .004; p.g = .03; p.w = 1.3; p.vx *= .8; p.vy *= .8; }
        if (kind === "crackle") { p.tw = true; p.decay = .014 + Math.random() * .01; }
        if (kind === "peony" && i % 2) p.c = c2;   // two-colour bursts
        parts.push(p);
      }
      flash = Math.min(1, flash + .35);
    }
    function launch(x, toY, col, kind) { rockets.push({ x: x, y: innerHeight + 10, ty: toY, vy: -(10 + Math.random() * 3.5), c: col || pick(), k: kind, sx: (Math.random() - .5) * .6 }); }
    var flash = 0;
    function frame(t) {
      var dt = Math.min(2.5, (t - last) / 16.7); last = t;
      g.clearRect(0, 0, innerWidth, innerHeight);
      if (flash > .01) { g.fillStyle = "rgba(116,242,223," + (flash * .06) + ")"; g.fillRect(0, 0, innerWidth, innerHeight); flash *= .9; }   // the sky lights up a little on each burst
      rockets = rockets.filter(function (r) {
        var oy = r.y, ox = r.x; r.y += r.vy * dt; r.x += r.sx * dt; r.vy *= .985;
        g.strokeStyle = "rgba(" + r.c + ",.95)"; g.lineWidth = 2.2; g.beginPath(); g.moveTo(ox, oy + 10); g.lineTo(r.x, r.y); g.stroke();
        if (Math.random() < .6) parts.push({ x: r.x, y: r.y + 6, px: r.x, py: r.y + 6, vx: (Math.random() - .5) * .6, vy: 1 + Math.random(), life: .7, decay: .04, c: "255,220,160", w: 1.2, g: .02 });   // sparks under the rocket
        if (r.y <= r.ty || r.vy > -2) { burst(r.x, r.y, 80 + ((Math.random() * 50) | 0), r.c, r.k); return false; } return true;
      });
      parts = parts.filter(function (p) {
        p.px = p.x; p.py = p.y; p.vx *= .985; p.vy = p.vy * .985 + (p.g == null ? .045 : p.g) * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.life -= p.decay * dt;
        if (p.life <= 0) return false;
        var al = Math.max(0, p.life); if (p.tw && Math.random() < .35) al *= .15;   // crackle twinkles
        g.strokeStyle = "rgba(" + p.c + "," + al + ")"; g.lineWidth = p.w; g.lineCap = "round";
        g.beginPath(); g.moveTo(p.px, p.py); g.lineTo(p.x, p.y); g.stroke(); return true;
      });
      if (running || parts.length || rockets.length) requestAnimationFrame(frame); else g.clearRect(0, 0, innerWidth, innerHeight);
    }
    requestAnimationFrame(frame);
    // a steady show: rockets from random spots along the bottom, every 220-420 ms
    var showTimer = null;
    function show(ms) {
      var end = performance.now() + ms;
      (function next() {
        if (!running || performance.now() > end) return;
        var n = Math.random() < .35 ? 2 : 1;
        for (var i = 0; i < n; i++) launch(innerWidth * (.06 + Math.random() * .88), innerHeight * (.08 + Math.random() * .38));
        showTimer = setTimeout(next, 220 + Math.random() * 200);
      })();
    }
    return { launch: launch, burst: burst, show: show, stop: function () { running = false; clearTimeout(showTimer); } };
  }

  function first(n) { return String(n || "").trim().split(/\s+/)[0] || ""; }
  function show(name) {
    if (document.querySelector(".ny-wrap")) return;
    var st = document.createElement("style"); st.textContent = CSS; document.head.appendChild(st);
    var hi = first(name);
    var html = mode === "eve"
      ? '<div class="ny-kick">Last day of the year</div>' +
        '<div class="ny-year"><div class="ny-roll"><span>2026</span></div></div>' +
        "<h3>Thank you" + (hi ? ", " + hi : "") + "</h3>" +
        "<p>Every ad, edit and idea this year started right here. See you in 2027.</p>" +
        '<button type="button">See you next year</button>'
      : '<div class="ny-kick">Welcome to the new year</div>' +
        '<div class="ny-year"><div class="ny-roll"><span>2026</span><span>2027</span></div></div>' +
        "<h3>Happy New Year" + (hi ? ", " + hi : "") + "!</h3>" +
        "<p>A fresh year, and all your tools are ready in one place. Let's make 2027 our best one yet.</p>" +
        '<button type="button">Let\'s go</button>';
    var w = document.createElement("div"); w.className = "ny-wrap";
    w.innerHTML = '<canvas class="ny-fx"></canvas><div class="ny" role="dialog" aria-label="' + (mode === "eve" ? "Year-end message" : "Happy New Year") + '">' + html + "<small>From the Creative Marketing Suite team</small></div>";
    document.body.appendChild(w);
    var card = w.querySelector(".ny");
    var fx = REDUCED ? null : fireworks(w.querySelector(".ny-fx"));
    requestAnimationFrame(function () { w.classList.add("on"); });
    if (mode === "new") setTimeout(function () { var r = w.querySelector(".ny-roll"); if (r) r.classList.add("up"); }, REDUCED ? 0 : 900);
    if (fx) {
      var R = function () { return card.getBoundingClientRect(); };
      if (mode === "eve") {
        setTimeout(function () { var r = R(); fx.launch(r.left - 60, r.top + 40, "116,242,223", "peony"); fx.launch(r.right + 60, r.top + 60, "255,196,87", "willow"); fx.show(6500); }, 600);
        setTimeout(function () { var r = R(); fx.launch(innerWidth * .5, Math.max(60, r.top - 40), "234,240,248", "ring"); }, 3600);
      } else {
        setTimeout(function () {   // the moment 2026 rolls to 2027
          var r = R(), cx = r.left + r.width / 2, top = r.top;
          card.classList.add("pulse");
          fx.burst(cx, Math.max(70, top - 30), 130, "116,242,223"); fx.burst(r.left + 30, top + 20, 60, "255,196,87"); fx.burst(r.right - 30, top + 20, 60, "255,158,199");
          fx.launch(r.left - 80, top + 20, "255,196,87", "willow"); fx.launch(r.right + 80, top + 40, "132,146,255", "ring");
          fx.show(7000);
        }, 1700);
        setTimeout(function () { for (var f = 0; f < 6; f++) (function (f) { setTimeout(function () { fx.launch(innerWidth * (.1 + f * .16), innerHeight * (.12 + (f % 2) * .1), null, f % 3 === 1 ? "crackle" : "peony"); }, f * 110); })(f); }, 4900);
      }
      setTimeout(function () { fx.stop(); }, 9000);
    }
    mark();
    var gone = false;
    function close() { if (gone) return; gone = true; if (fx) fx.stop(); w.classList.remove("on"); setTimeout(function () { w.remove(); }, 450); }
    w.querySelector("button").addEventListener("click", close);
    w.addEventListener("click", function (e) { if (e.target === w || e.target.classList.contains("ny-fx")) close(); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape") close(); });
    setTimeout(close, 14000);
  }

  // wait until the person is signed in and the launcher is on screen, and after the first-time "Hello" if it shows
  function ready() {
    var acc = null; try { acc = JSON.parse(localStorage.getItem("cms-account")); } catch (x) {}
    if (!acc || !document.getElementById("me")) return setTimeout(ready, 600);
    if (document.querySelector(".wl")) return setTimeout(ready, 800);
    setTimeout(function () { show(acc.name); }, 700);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", ready); else ready();
})();
