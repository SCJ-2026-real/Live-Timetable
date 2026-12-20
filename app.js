/* Live Timetable – app logic.
   You normally don't need to edit this file. Edit config.js instead. */
(function () {
  "use strict";

  var DAY_KEYS = ["sun", "mon", "tue", "wed", "thu", "fri", "sat"];
  var DAY_NAMES = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

  var $ = function (id) { return document.getElementById(id); };
  var esc = function (s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  };

  /* ---------- Storage (namespaced per site path, so several copies can share a domain) ---------- */
  var NS = "live-timetable:" + location.pathname + ":";
  function load(k) { try { return localStorage.getItem(NS + k); } catch (e) { return null; } }
  function save(k, v) { try { localStorage.setItem(NS + k, v); } catch (e) {} }

  /* ---------- Config -> internal model, with friendly validation ---------- */
  function parseRange(str) {
    var m = /^\s*(\d{1,2}):(\d{2})\s*[-–—]\s*(\d{1,2}):(\d{2})\s*$/.exec(str || "");
    if (!m) return null;
    var s = +m[1] + m[2] / 60, e = +m[3] + m[4] / 60;
    if (+m[1] > 23 || +m[3] > 24 || +m[2] > 59 || +m[4] > 59) return null;
    return { s: s, e: e };
  }

  function build(cfg) {
    var errors = [];
    var subjects = cfg.subjects || {};
    var sets = cfg.batchSets || {};
    var days = {};

    Object.keys(sets).forEach(function (id) {
      var st = sets[id];
      if (!st || !Array.isArray(st.batches) || !st.batches.length)
        errors.push('batchSets.' + id + ': needs a "batches" list with at least one batch');
      else st.batches.forEach(function (b, i) {
        if (!b || !b.name) errors.push('batchSets.' + id + '.batches[' + i + ']: needs a "name"');
      });
    });

    DAY_KEYS.forEach(function (key, di) {
      var raw = (cfg.schedule || {})[key];
      if (raw === undefined) return;
      if (!Array.isArray(raw)) { errors.push("schedule." + key + " must be a list [ ... ]"); return; }
      var out = [];
      raw.forEach(function (blk, n) {
        var where = "schedule." + key + "[" + n + "]";
        var r = parseRange(blk && blk.time);
        if (!r) { errors.push(where + ': "time" must look like "08:30-09:30" (24-hour)'); return; }
        if (r.e <= r.s) { errors.push(where + ": end time must be after start time"); return; }
        if (blk.break) { out.push({ s: r.s, e: r.e, br: true }); return; }
        if (blk.split) {
          var set = sets[blk.split];
          if (!set || !Array.isArray(set.batches)) { errors.push(where + ': unknown batch set "' + blk.split + '"'); return; }
          var ss = blk.sessions;
          if (!Array.isArray(ss) || ss.length !== set.batches.length) {
            errors.push(where + ': "sessions" needs exactly ' + set.batches.length + ' entries (one per batch in "' + blk.split + '")');
            return;
          }
          var ok = true;
          ss.forEach(function (y) {
            if (y && !subjects[y[0]]) { errors.push(where + ': unknown subject "' + (y && y[0]) + '"'); ok = false; }
          });
          if (ok) out.push({ s: r.s, e: r.e, set: blk.split, sessions: ss });
          return;
        }
        if (!subjects[blk.subject]) { errors.push(where + ': unknown subject "' + blk.subject + '"'); return; }
        out.push({ s: r.s, e: r.e, k: blk.subject, r: blk.room == null ? "" : String(blk.room) });
      });
      out.sort(function (a, b) { return a.s - b.s; });
      for (var i = 1; i < out.length; i++)
        if (out[i].s < out[i - 1].e) errors.push("schedule." + key + ": two entries overlap around " + fmtPlain(out[i].s));
      days[di] = out;
    });

    return { errors: errors, subjects: subjects, sets: sets, days: days };
  }

  function fmtPlain(h) { var H = Math.floor(h), m = Math.round((h - H) * 60); return H + ":" + (m < 10 ? "0" : "") + m; }

  function showErrors(list) {
    $("app").innerHTML =
      '<div class="err"><h2>Check your config.js</h2>Fix the following and reload:<ul>' +
      list.map(function (e) { return "<li>" + esc(e) + "</li>"; }).join("") + "</ul></div>";
  }

  /* ---------- Boot ---------- */
  var CFG = window.TIMETABLE_CONFIG;
  if (!CFG) {
    showErrors(["config.js didn't load or has a typo (a missing comma or quote). Open the browser console (F12) to see where."]);
    return;
  }
  var M = build(CFG);
  if (M.errors.length) { showErrors(M.errors); return; }

  var APP = CFG.app || {};
  var SUB = M.subjects, SETS = M.sets, D = M.days;
  var setIds = Object.keys(SETS);
  var roomLabels = CFG.rooms || {};

  if (APP.accent) {
    document.documentElement.style.setProperty("--brand", APP.accent);
    var tc = document.querySelector('meta[name="theme-color"]');
    if (tc) tc.setAttribute("content", APP.accent);
  }

  /* Day tabs: Mon–Fri always, Sat/Sun only if they have a schedule */
  var tabDays = [1, 2, 3, 4, 5];
  if (D[6]) tabDays.push(6);
  if (D[0]) tabDays.push(0);

  /* Roll-number ranges (only used if batches define from/to) */
  var maxRoll = 0;
  setIds.forEach(function (id) {
    SETS[id].batches.forEach(function (b) { if (b.to > maxRoll) maxRoll = b.to; });
  });

  /* Selected batch per set + roll number (persisted) */
  var sel = {}, roll = load("roll") || "";
  setIds.forEach(function (id) {
    var v = parseInt(load("set:" + id), 10);
    sel[id] = v >= 0 && v < SETS[id].batches.length ? v : 0;
  });

  /* ---------- Helpers ---------- */
  function is24() { return !!APP.use24h; }
  function fmt(h) {
    var H = Math.floor(h), m = Math.round((h - H) * 60);
    if (m === 60) { H++; m = 0; }
    var mm = (m < 10 ? "0" : "") + m;
    if (is24()) return (H < 10 ? "0" : "") + (H % 24) + ":" + mm;
    var ap = H % 24 >= 12 ? "PM" : "AM";
    return ((H % 12) || 12) + ":" + mm + " " + ap;
  }
  function dur(m) {
    m = Math.max(1, Math.round(m));
    return m >= 60 ? Math.floor(m / 60) + "h" + (m % 60 ? " " + (m % 60) + "m" : "") : m + " min";
  }
  function roomName(r) {
    if (!r) return "";
    return roomLabels[r] != null ? roomLabels[r] : "Room " + r;
  }
  function subj(k) {
    var s = SUB[k] || {};
    return { name: s.name || k, teacher: s.teacher || "", color: s.color || "#64748b", type: s.type };
  }

  /* Turn a schedule block into what the current student should see */
  function resolve(blk) {
    if (blk.br) return { br: true };
    if (blk.set) {
      var bi = sel[blk.set], bn = SETS[blk.set].batches[bi].name, y = blk.sessions[bi];
      if (!y) return { none: true, bn: bn };
      return { k: y[0], r: y[1] == null ? "" : String(y[1]), split: true, bn: bn };
    }
    return { k: blk.k, r: blk.r };
  }
  function typeOf(x) { return subj(x.k).type || (x.split ? "Practical" : "Lecture"); }

  function nextClass(d0, t) {
    for (var o = 0; o < 8; o++) {
      var d = (d0 + o) % 7, bl = D[d] || [];
      for (var i = 0; i < bl.length; i++) {
        var x = resolve(bl[i]);
        if (x.k && (o > 0 || bl[i].s > t)) return { x: x, s: bl[i].s, o: o, d: d };
      }
    }
    return null;
  }

  /* ---------- Static header ---------- */
  function buildHeader() {
    var logo = APP.logo
      ? '<img class="lg" src="' + esc(APP.logo) + '" alt="">'
      : '<div class="badge">' + esc(APP.badge || "LT") + "</div>";
    var subs = (APP.subtitle || []).map(function (s) { return '<div class="cs">' + esc(s) + "</div>"; }).join("");
    $("brand").innerHTML = logo +
      '<div style="flex:1;min-width:0"><div class="cn">' + esc(APP.title || "Live Timetable") + "</div>" + subs + "</div>";
    $("ft").textContent = APP.footer || "";
  }

  /* ---------- Batch / roll picker ---------- */
  function buildPicker() {
    if (!setIds.length) { $("bt").innerHTML = ""; return; }
    var h = "";
    if (maxRoll) {
      h += '<div class="g">Roll no. <input id="rl" type="number" inputmode="numeric" min="1" max="' + maxRoll +
        '" value="' + esc(roll) + '"><span class="hint">Picks your batches automatically</span></div>';
    }
    setIds.forEach(function (id) {
      h += '<div class="g">' + esc(SETS[id].label || id) + ": " +
        SETS[id].batches.map(function (b, i) {
          var range = b.from != null && b.to != null ? " (" + b.from + "–" + b.to + ")" : "";
          return '<button data-set="' + esc(id) + '" data-i="' + i + '" class="' + (sel[id] === i ? "on" : "") + '">' +
            esc(b.name) + range + "</button>";
        }).join("") + "</div>";
    });
    $("bt").innerHTML = h;
  }

  function applyRoll(v) {
    var n = parseInt(v, 10);
    if (n >= 1 && n <= maxRoll) {
      roll = String(n);
      setIds.forEach(function (id) {
        SETS[id].batches.forEach(function (b, i) {
          if (b.from != null && b.to != null && n >= b.from && n <= b.to) { sel[id] = i; save("set:" + id, i); }
        });
      });
    } else roll = "";
    save("roll", roll);
    buildPicker(); render();
  }

  /* ---------- Rendering ---------- */
  var view = null, lastDay = null;
  function defaultView(td) {
    for (var o = 0; o < 7; o++) { var d = (td + o) % 7; if (tabDays.indexOf(d) > -1) return d; }
    return tabDays[0];
  }

  function render() {
    var n = new Date(), t = n.getHours() + n.getMinutes() / 60 + n.getSeconds() / 3600, td = n.getDay();
    if (view === null || lastDay !== td) { view = defaultView(td); lastDay = td; }

    var h = n.getHours();
    $("clk").textContent = is24()
      ? (h < 10 ? "0" : "") + h + ":" + (n.getMinutes() < 10 ? "0" : "") + n.getMinutes()
      : (h % 12 || 12) + ":" + (n.getMinutes() < 10 ? "0" : "") + n.getMinutes() + " " + (h >= 12 ? "PM" : "AM");
    $("dt").textContent = DAY_NAMES[td] + ", " + n.toLocaleDateString(undefined, { day: "numeric", month: "long" });

    var bl = D[td] || [], cur = null, col = "", html = "";
    for (var i = 0; i < bl.length; i++) if (t >= bl[i].s && t < bl[i].e) { cur = bl[i]; break; }

    if (!bl.length) {
      html = '<div class="lab">Today</div><div class="nm">No classes today</div><div class="sub">Enjoy the day off.</div>';
    } else if (cur) {
      var x = resolve(cur), left = (cur.e - t) * 60, pct = Math.min(100, (t - cur.s) / (cur.e - cur.s) * 100);
      var bar = '<div class="bar"><i style="width:' + pct + '%"></i></div>';
      if (x.br) {
        html = '<div class="lab">Right now</div><div class="nm">Break</div><div class="sub">Ends at ' + fmt(cur.e) + " (" + dur(left) + " left)</div>" + bar;
      } else if (x.none) {
        html = '<div class="lab">Right now</div><div class="nm">Free period</div><div class="sub">No session for ' + esc(x.bn) +
          " until " + fmt(cur.e) + " (" + dur(left) + " left)</div>" + bar;
      } else {
        var s = subj(x.k); col = s.color;
        html = '<div class="lab">Right now · ' + esc(typeOf(x)) + (x.split ? " · " + esc(x.bn) : "") + "</div>" +
          '<div class="nm">' + esc(s.name) + "</div>" +
          (x.r ? '<div class="room">' + esc(roomName(x.r)) + "</div>" : "") +
          '<div class="sub">' + (s.teacher ? esc(s.teacher) + " · " : "") + fmt(cur.s) + " – " + fmt(cur.e) + " · " + dur(left) + " left</div>" + bar;
      }
    } else {
      var first = bl[0].s, last = bl[bl.length - 1].e;
      if (t < first) html = '<div class="lab">Right now</div><div class="nm">Day starts at ' + fmt(first) + '</div><div class="sub">First class in ' + dur((first - t) * 60) + ".</div>";
      else if (t >= last) html = '<div class="lab">Right now</div><div class="nm">All done for today</div><div class="sub">No more scheduled classes.</div>';
      else html = '<div class="lab">Right now</div><div class="nm">Free period</div><div class="sub">Nothing scheduled.</div>';
    }
    var nw = $("now"); nw.className = "now"; nw.style.setProperty("--c", col || "var(--ac)"); nw.innerHTML = html;

    var nc = nextClass(td, t), nx = $("nx");
    if (nc) {
      var s2 = subj(nc.x.k);
      var when = nc.o === 0 ? "in " + dur((nc.s - t) * 60) + " (" + fmt(nc.s) + ")"
        : (nc.o === 1 ? "Tomorrow" : DAY_NAMES[nc.d]) + " at " + fmt(nc.s);
      nx.innerHTML = "Next: <b>" + esc(s2.name) + "</b> · " + esc(typeOf(nc.x)) +
        (nc.x.r ? " · " + esc(roomName(nc.x.r)) : "") + "<br><span class='sub'>" + when + "</span>";
    } else nx.textContent = "No upcoming classes found.";

    $("tabs").innerHTML = tabDays.map(function (d) {
      return '<button data-d="' + d + '" class="' + (d === view ? "on " : "") + (d === td ? "td" : "") + '">' + DAY_NAMES[d].slice(0, 3) + "</button>";
    }).join("");

    var L = D[view] || [], out = "";
    if (!L.length) out = '<div class="sub">No classes on ' + DAY_NAMES[view] + ".</div>";
    L.forEach(function (blk) {
      var x = resolve(blk), isCur = view === td && t >= blk.s && t < blk.e, tm = fmt(blk.s) + "<br>" + fmt(blk.e);
      var curCls = isCur ? " cur" : "";
      if (x.br) out += '<div class="row mu' + curCls + '"><div class="tm">' + tm + '</div><div><div class="rn">Break</div></div></div>';
      else if (x.none) out += '<div class="row mu' + curCls + '"><div class="tm">' + tm + '</div><div><div class="rn">Free</div><div class="rr sub">No session for ' + esc(x.bn) + "</div></div></div>";
      else {
        var s = subj(x.k);
        out += '<div class="row' + curCls + '" style="--c:' + esc(s.color) + '"><div class="tm">' + tm + '</div><div>' +
          '<div class="rn">' + esc(s.name) + '<span class="tag">' + esc(typeOf(x)) + (x.split ? " · " + esc(x.bn) : "") + "</span></div>" +
          (x.r ? '<div class="rr">' + esc(roomName(x.r)) + "</div>" : "") +
          (s.teacher ? '<div class="sub">' + esc(s.teacher) + "</div>" : "") + "</div></div>";
      }
    });
    $("list").innerHTML = out;
  }

  /* ---------- Events ---------- */
  $("bt").addEventListener("click", function (e) {
    var b = e.target.closest("button[data-set]");
    if (!b) return;
    sel[b.dataset.set] = +b.dataset.i; save("set:" + b.dataset.set, b.dataset.i);
    buildPicker(); render();
  });
  $("bt").addEventListener("change", function (e) { if (e.target.id === "rl") applyRoll(e.target.value); });
  $("tabs").addEventListener("click", function (e) {
    var b = e.target.closest("button[data-d]");
    if (b) { view = +b.dataset.d; render(); }
  });

  buildHeader();
  buildPicker();
  render();
  setInterval(render, 20000);
  document.addEventListener("visibilitychange", render);
})();
