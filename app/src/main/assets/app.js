var store = load();
var tab = "home";
var stack = [];
var ui = { progCat: "all", libCat: "all", libPlace: "all", libSearch: "", timerMode: "interval", progTab: "overview" };
var timerSet = { work: 30, rest: 15, rounds: 8, boxRound: 180, boxRest: 60, boxRounds: 3, comboLevel: 1, comboRound: 120, comboRounds: 3, comboGap: 4 };
var player = null;
var tick = null;
var audio = null;
var builder = null;
var watch = { on: false, start: 0, total: 0, laps: [] };
var watchTick = null;

var ageMult = { kid: 0.7, teen: 0.9, adult: 1, senior: 0.75 };
var levelMult = { 1: 0.8, 2: 1, 3: 1.25 };
var levelNames = { 1: "Beginner", 2: "Intermediate", 3: "Advanced" };
var groupNames = { kid: "Kids (under 13)", teen: "Teens (13 to 17)", adult: "Adults (18 to 49)", senior: "50 and up" };
var goalNames = { strength: "Get stronger", fit: "Get fit and healthy", boxing: "Learn boxing", flex: "Get flexible", stamina: "Build stamina" };
var dayShort = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
var monthNames = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

function load() {
  var d = null;
  try { d = JSON.parse(localStorage.getItem("trainingData")); } catch (e) { d = null; }
  if (!d) d = {};
  d.profile = d.profile || null;
  d.history = d.history || [];
  d.records = d.records || [];
  d.custom = d.custom || [];
  d.favs = d.favs || [];
  d.badges = d.badges || {};
  d.settings = d.settings || { sound: true, vibrate: true, rest: 45, voice: true, showHow: true };
  return d;
}

function save() {
  try { localStorage.setItem("trainingData", JSON.stringify(store)); } catch (e) {}
}

function esc(s) {
  return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
    return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
  });
}

function $(sel) { return document.querySelector(sel); }

function toast(msg) {
  var t = $("#toast");
  t.textContent = msg;
  t.className = "show";
  clearTimeout(t.timer);
  t.timer = setTimeout(function () { t.className = ""; }, 1800);
}

function groupOf(age) {
  if (age < 13) return "kid";
  if (age < 18) return "teen";
  if (age < 50) return "adult";
  return "senior";
}

function prof() { return store.profile; }

function todayKey(d) {
  d = d || new Date();
  return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
}

function fmtTime(sec) {
  sec = Math.max(0, Math.round(sec));
  var m = Math.floor(sec / 60);
  var s = sec % 60;
  return m + ":" + String(s).padStart(2, "0");
}

function fmtDur(sec) {
  if (sec < 60) return sec + " sec";
  var m = Math.floor(sec / 60);
  var s = sec % 60;
  return s ? m + " min " + s + " sec" : m + " min";
}

function lvlBars(n) {
  var h = '<span class="lvl">';
  for (var i = 1; i <= 3; i++) h += '<i class="' + (i <= n ? "f" : "") + '"></i>';
  return h + "</span>";
}

function beep(freq, len, vol) {
  if (!store.settings.sound) return;
  try {
    if (!audio) audio = new (window.AudioContext || window.webkitAudioContext)();
    if (audio.state === "suspended") audio.resume();
    var o = audio.createOscillator();
    var g = audio.createGain();
    o.frequency.value = freq || 880;
    o.type = "sine";
    g.gain.value = vol || 0.25;
    o.connect(g);
    g.connect(audio.destination);
    var now = audio.currentTime;
    g.gain.setValueAtTime(vol || 0.25, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + (len || 0.15));
    o.start(now);
    o.stop(now + (len || 0.15) + 0.02);
  } catch (e) {}
}

function bell() {
  beep(1200, 0.6, 0.35);
  setTimeout(function () { beep(1200, 0.6, 0.35); }, 250);
  setTimeout(function () { beep(1200, 0.8, 0.35); }, 500);
}

function buzz(ms) {
  if (!store.settings.vibrate) return;
  try { if (navigator.vibrate) navigator.vibrate(ms); } catch (e) {}
}

function say(text) {
  if (!store.settings.voice) return;
  try {
    if (window.speechSynthesis) {
      window.speechSynthesis.cancel();
      var u = new SpeechSynthesisUtterance(text);
      u.rate = 1.1;
      window.speechSynthesis.speak(u);
    }
  } catch (e) {}
}

function keepOn(on) {
  try { if (window.Android) window.Android.keepScreenOn(on); } catch (e) {}
}

function pickEx(id) {
  var e = exById[id];
  if (!e) return null;
  var p = prof();
  if (p && p.group === "kid" && e.kid === false && e.alt) return exById[e.alt];
  return e;
}

function amountFor(e, p) {
  p = p || prof();
  if (e.noScale || e.cat === "stretch") return e.base;
  var m = ageMult[p.group] * levelMult[p.level];
  if (e.cat === "boxoff" || e.cat === "boxdef") m = Math.max(0.8, m);
  var v = e.base * m;
  if (e.type === "time") {
    v = Math.round(v / 5) * 5;
    return Math.max(15, v);
  }
  return Math.max(Math.min(e.base, 5), Math.round(v));
}

function amountLabel(e, amt) {
  if (e.type === "time") return fmtDur(amt) + (e.perSide ? " each side" : "");
  return amt + " reps" + (e.perSide ? " each side" : "");
}

function setsFor(prog, p) {
  var s = prog.sets || (p.level === 1 ? 2 : p.level === 2 ? 3 : 4);
  if (p.group === "kid") s = Math.min(s, 2);
  if (p.group === "senior") s = Math.min(s, 3);
  return s;
}

function isBox(cat) { return cat === "boxoff" || cat === "boxdef"; }

function buildSteps(prog) {
  var p = prof();
  var steps = [];
  var rest = store.settings.rest;
  if (p.group === "kid") rest = Math.max(rest, 45);
  if (p.group === "senior") rest = Math.max(rest, 60);
  steps.push({ kind: "prep", secs: 10, label: "Get ready", name: prog.name });

  if (prog.warm) {
    var ws = isBox(prog.cat) ? boxWarmSet : warmSet;
    ws.forEach(function (id) {
      var e = exById[id];
      addWork(steps, e, e.type === "time" ? (e.perSide ? e.base * 2 : e.base) : e.base, "Warm-up", null);
    });
    steps.push({ kind: "rest", secs: 20, label: "Warm-up done. Get set!" });
  }

  var sets = setsFor(prog, p);
  var list = prog.items.map(pickEx).filter(Boolean);

  if (prog.circuit) {
    for (var r = 1; r <= sets; r++) {
      list.forEach(function (e, i) {
        var amt;
        if (prog.work) {
          amt = Math.round(prog.work * Math.max(0.75, ageMult[p.group] * levelMult[p.level]) / 5) * 5;
          if (e.type === "time" && e.base > prog.work * 2) amt = amountFor(e, p);
          addTimed(steps, e, amt, "Round " + r + " of " + sets);
        } else {
          addWork(steps, e, amountFor(e, p), "Round " + r + " of " + sets, null);
        }
        var last = i === list.length - 1;
        if (!last) steps.push({ kind: "rest", secs: prog.rest || 15, label: "Rest" });
      });
      if (r < sets) steps.push({ kind: "rest", secs: Math.max(45, rest), label: "Round rest" });
    }
  } else {
    list.forEach(function (e, i) {
      var amt = amountFor(e, p);
      var n = e.cat === "stretch" || e.id === "shadowbox" || e.id === "stance" ? 1 : sets;
      for (var s = 1; s <= n; s++) {
        addWork(steps, e, amt, n > 1 ? "Set " + s + " of " + n : "", null);
        var lastEx = i === list.length - 1 && s === n;
        if (!lastEx) {
          var rs = e.cat === "stretch" ? 5 : (s < n ? rest : Math.max(20, Math.round(rest * 0.75)));
          steps.push({ kind: "rest", secs: rs, label: e.cat === "stretch" ? "Next stretch" : "Rest" });
        }
      }
    });
  }

  if (prog.cool) {
    steps.push({ kind: "rest", secs: 15, label: "Great work! Cooldown next" });
    var cs = isBox(prog.cat) ? boxCoolSet : coolSet;
    cs.forEach(function (id, i) {
      var e = exById[id];
      addWork(steps, e, e.base, "Cooldown", null);
      if (i < cs.length - 1) steps.push({ kind: "rest", secs: 5, label: "Next stretch" });
    });
  }
  return steps;
}

function addTimed(steps, e, secs, sub) {
  steps.push({ kind: "time", ex: e.id, name: e.name, secs: e.perSide ? secs * 2 : secs, side: e.perSide, sub: sub, cue: e.cue });
}

function addWork(steps, e, amt, sub) {
  if (e.type === "time") {
    steps.push({ kind: "time", ex: e.id, name: e.name, secs: e.perSide ? amt * 2 : amt, side: e.perSide, sub: sub, cue: e.cue });
  } else {
    steps.push({ kind: "reps", ex: e.id, name: e.name, reps: amt, side: e.perSide, sub: sub, est: Math.round(amt * (e.perSide ? 2 : 1) * 3 + 5) });
  }
}

function estSecs(steps) {
  var t = 0;
  steps.forEach(function (s) { t += s.kind === "reps" ? s.est : s.secs; });
  return t;
}

function workCount(prog) {
  return prog.items.length;
}

function allPrograms() {
  return programs.concat(store.custom);
}

function findProg(id) {
  var all = allPrograms();
  for (var i = 0; i < all.length; i++) if (all[i].id === id) return all[i];
  return null;
}

function fitsAge(prog) {
  var p = prof();
  if (!prog.ages) return true;
  return prog.ages.indexOf(p.group) >= 0;
}

function planList() {
  var p = prof();
  var gym = p.place === "gym" || p.place === "both";
  var lists = {
    strength: gym ? (p.level === 1 ? ["gym_teen", "home_full", "gym_a", "core_back", "gym_b"] : ["gym_a", "gym_b", "gym_push", "gym_pull", "gym_legs", "core_crush"]) : (p.level === 1 ? ["home_full", "home_pushup", "core_back", "home_legs"] : ["home_upper", "home_legs", "core_crush", "home_strong", "home_full"]),
    fit: ["home_full", "hiit", "core_crush", "cardio_easy", "str_full", "seven"],
    boxing: p.level === 1 ? ["box_basics", "def_basics", "def_foot", "box_combos", "str_upper"] : ["box_combos", "def_counter", "box_full", "def_foot", "box_cond", gym ? "box_bag" : "hiit"],
    flex: ["str_full", "str_hips", "core_back", "str_upper", "str_morning", "str_bed"],
    stamina: ["cardio_easy", "hiit", "box_cond", "core_quick", "seven", "def_foot"]
  };
  var l = lists[p.goal] || lists.fit;
  if (p.group === "kid") l = ["kids_fun", "cardio_easy", "box_basics", "core_back", "str_morning", "def_foot"];
  if (p.group === "senior") l = ["gentle", "str_morning", "core_back", "cardio_easy", "str_full", "gentle"];
  if (p.group === "teen" && gym && p.goal === "strength" && p.level < 3) {
    l = l.map(function (id) { return id === "gym_strength" ? "gym_a" : id; });
  }
  return l;
}

function planDays() {
  var n = prof().days;
  var map = { 2: [1, 4], 3: [1, 3, 5], 4: [1, 2, 4, 5], 5: [1, 2, 3, 5, 6], 6: [1, 2, 3, 4, 5, 6], 7: [0, 1, 2, 3, 4, 5, 6] };
  return map[n] || map[3];
}

function planFor(date) {
  var days = planDays();
  var dow = date.getDay();
  var idx = days.indexOf(dow);
  if (idx < 0) return null;
  var l = planList();
  var week = Math.floor((date.getTime() / 86400000 + 4) / 7);
  return l[(idx + week * days.length) % l.length];
}

function doneOn(key) {
  return store.history.some(function (h) { return h.day === key; });
}

function streak() {
  var d = new Date();
  var s = 0;
  if (!doneOn(todayKey(d))) d.setDate(d.getDate() - 1);
  while (doneOn(todayKey(d))) {
    s += 1;
    d.setDate(d.getDate() - 1);
  }
  return s;
}

function bestStreak() {
  var days = {};
  store.history.forEach(function (h) { days[h.day] = true; });
  var keys = Object.keys(days).sort();
  var best = 0;
  var cur = 0;
  var prev = null;
  keys.forEach(function (k) {
    var t = new Date(k + "T12:00:00").getTime();
    if (prev !== null && Math.round((t - prev) / 86400000) === 1) cur += 1;
    else cur = 1;
    best = Math.max(best, cur);
    prev = t;
  });
  return best;
}

function totalMins() {
  return store.history.reduce(function (a, h) { return a + (h.mins || 0); }, 0);
}

function weekMins() {
  var now = new Date();
  var start = new Date(now);
  start.setDate(now.getDate() - now.getDay());
  start.setHours(0, 0, 0, 0);
  return store.history.filter(function (h) { return new Date(h.at) >= start; }).reduce(function (a, h) { return a + h.mins; }, 0);
}

function catCount(cat) {
  return store.history.filter(function (h) { return h.cat === cat; }).length;
}

function checkBadges(extra) {
  var got = [];
  var n = store.history.length;
  var st = Math.max(streak(), bestStreak());
  var mins = totalMins();
  var have = function (id, cond) {
    if (cond && !store.badges[id]) {
      store.badges[id] = todayKey();
      got.push(id);
    }
  };
  have("first", n >= 1);
  have("w5", n >= 5);
  have("w10", n >= 10);
  have("w25", n >= 25);
  have("w50", n >= 50);
  have("w100", n >= 100);
  have("s3", st >= 3);
  have("s7", st >= 7);
  have("s30", st >= 30);
  have("boxer", catCount("boxoff") >= 5);
  have("wall", catCount("boxdef") >= 5);
  have("flex", catCount("stretch") >= 5);
  have("gymrat", catCount("gym") >= 5);
  have("homehero", catCount("home") >= 5);
  have("core", catCount("core") >= 5);
  have("hiit", catCount("cardio") >= 5);
  have("m300", mins >= 300);
  have("m1000", mins >= 1000);
  have("allround", Object.keys(cats).filter(function (c) { return c !== "warmup"; }).every(function (c) { return catCount(c) > 0; }));
  have("builder", store.custom.length > 0);
  have("pr", store.records.length > 0);
  if (extra) {
    var h = new Date().getHours();
    if (extra.timed) {
      have("early", h < 8);
      have("night", h >= 21);
    }
    if (extra.combo) have("combo", true);
  }
  save();
  return got;
}

function badgeById(id) {
  for (var i = 0; i < badgeList.length; i++) if (badgeList[i].id === id) return badgeList[i];
  return null;
}

function render() {
  var app = $("#app");
  if (!store.profile) {
    renderOnboarding();
    return;
  }
  var top = stack.length ? stack[stack.length - 1] : null;
  if (top) {
    app.innerHTML = renderView(top);
    afterRender(top);
    return;
  }
  var body = "";
  if (tab === "home") body = homeView();
  if (tab === "workouts") body = workoutsView();
  if (tab === "library") body = libraryView();
  if (tab === "timer") body = timerView();
  if (tab === "progress") body = progressView();
  app.innerHTML = body + navBar();
  var pg = $(".page");
  if (pg && ui.scroll && ui.scroll[tab]) pg.scrollTop = ui.scroll[tab];
  if (tab === "library") {
    var s = $("#libsearch");
    if (s && ui.focusSearch) {
      s.focus();
      s.setSelectionRange(s.value.length, s.value.length);
    }
  }
}

function rememberScroll() {
  var pg = $(".page");
  ui.scroll = ui.scroll || {};
  if (pg && !stack.length) ui.scroll[tab] = pg.scrollTop;
}

function navBar() {
  var items = [["home", "🏠", "Home"], ["workouts", "💪", "Workouts"], ["library", "📖", "Exercises"], ["timer", "⏱️", "Timer"], ["progress", "📊", "Progress"]];
  return '<div class="nav">' + items.map(function (it) {
    return '<button class="' + (tab === it[0] ? "on" : "") + '" onclick="setTab(\'' + it[0] + '\')"><span class="ni">' + it[1] + "</span>" + it[2] + "</button>";
  }).join("") + "</div>";
}

function setTab(t) {
  rememberScroll();
  tab = t;
  stack = [];
  ui.focusSearch = false;
  render();
  var pg = $(".page");
  if (pg && !(ui.scroll && ui.scroll[t])) pg.scrollTop = 0;
}

function push(view) {
  rememberScroll();
  stack.push(view);
  render();
  var pg = $(".page");
  if (pg) pg.scrollTop = 0;
}

function goBack() {
  if (!store.profile && editingBackup) {
    store.profile = editingBackup;
    editingBackup = null;
    onb = null;
    render();
    return true;
  }
  if ($("#modal").innerHTML) {
    closeModal();
    return true;
  }
  if (player) {
    askQuit();
    return true;
  }
  if (stack.length) {
    stack.pop();
    render();
    return true;
  }
  if (tab !== "home") {
    setTab("home");
    return true;
  }
  return false;
}

function header(title, sub, right) {
  return '<div class="top"><div><h1>' + title + "</h1>" + (sub ? '<div class="sub">' + sub + "</div>" : "") + "</div>" + (right || "") + "</div>";
}

function backHeader(title, right) {
  return '<div class="top"><div class="row"><button class="iconbtn" onclick="goBack()">←</button><h1 style="font-size:20px">' + title + "</h1></div>" + (right || "") + "</div>";
}

function avatarIcon() {
  var p = prof();
  var map = { boy: "🧑", girl: "👧", other: "🙂" };
  if (p.group === "senior") map = { boy: "👨", girl: "👩", other: "🙂" };
  if (p.group === "kid") map = { boy: "👦", girl: "👧", other: "🙂" };
  return map[p.gender] || "🙂";
}

function greet() {
  var h = new Date().getHours();
  if (h < 12) return "Good morning";
  if (h < 18) return "Good afternoon";
  return "Good evening";
}

function homeView() {
  var p = prof();
  var now = new Date();
  var todayId = planFor(now);
  var todayProg = todayId ? findProg(todayId) : null;
  var did = doneOn(todayKey(now));
  var h = header(greet() + ", " + esc(p.name) + " " + avatarIcon(), goalNames[p.goal] + " · " + levelNames[p.level], '<button class="iconbtn" onclick="push({type:\'settings\'})">⚙️</button>');
  h += '<div class="page pad-nav">';

  if (did) {
    h += '<div class="card hero"><div class="row between"><div><div class="muted small">TODAY</div><h2>Workout done! 🎉</h2><div class="muted small">Nice work. Rest up or stretch it out.</div></div><div style="font-size:40px">✅</div></div>';
    h += '<button class="btn white full" style="margin-top:14px" onclick="openProg(\'str_cool\')">Do a cooldown stretch</button></div>';
  } else if (todayProg) {
    var steps = buildSteps(todayProg);
    h += '<div class="card hero"><div class="muted small">TODAY\'S WORKOUT</div><h2>' + esc(todayProg.name) + "</h2>";
    h += '<div class="muted small">' + cats[todayProg.cat].icon + " " + cats[todayProg.cat].name + " · about " + Math.round(estSecs(steps) / 60) + " min · " + workCount(todayProg) + " exercises</div>";
    h += '<div class="row" style="margin-top:14px"><button class="btn white grow" onclick="startProg(\'' + todayProg.id + '\')">▶ Start</button><button class="btn ghost" style="background:rgba(255,255,255,0.2);color:#fff" onclick="openProg(\'' + todayProg.id + '\')">Details</button></div></div>';
  } else {
    h += '<div class="card hero"><div class="muted small">TODAY</div><h2>Rest day 😌</h2><div class="muted small">Recovery is where you get stronger. A light stretch is a great idea.</div>';
    h += '<div class="row" style="margin-top:14px"><button class="btn white grow" onclick="startProg(\'str_morning\')">Light stretch</button><button class="btn ghost" style="background:rgba(255,255,255,0.2);color:#fff" onclick="setTab(\'workouts\')">Train anyway</button></div></div>';
  }

  h += '<div class="stats"><div class="stat"><b>' + streak() + '🔥</b><span>Day streak</span></div><div class="stat"><b>' + weekMins() + '</b><span>Min this week</span></div><div class="stat"><b>' + store.history.length + "</b><span>Workouts</span></div></div>";

  h += '<div class="card"><div class="row between" style="margin-bottom:10px"><h3 style="margin:0">This week</h3><span class="small muted">' + p.days + " days/week plan</span></div><div class=\"week\">";
  var start = new Date(now);
  start.setDate(now.getDate() - now.getDay());
  for (var i = 0; i < 7; i++) {
    var d = new Date(start);
    d.setDate(start.getDate() + i);
    var k = todayKey(d);
    var cls = "day" + (doneOn(k) ? " done" : "") + (k === todayKey(now) ? " today" : "");
    var planned = planFor(d);
    h += '<div class="' + cls + '"' + (planned ? ' onclick="openProg(\'' + planned + '\')"' : "") + ">" + dayShort[i].charAt(0) + "<b>" + d.getDate() + "</b>" + (planned ? '<div class="dot"></div>' : '<div class="dot" style="visibility:hidden"></div>') + "</div>";
  }
  h += "</div></div>";

  h += '<div class="sec-title">Quick start</div><div class="catgrid">';
  ["home", "gym", "boxoff", "boxdef", "stretch", "core", "cardio"].forEach(function (c) {
    var n = programs.filter(function (pr) { return pr.cat === c && fitsAge(pr); }).length;
    h += '<div class="catbox tap" onclick="ui.progCat=\'' + c + '\';setTab(\'workouts\')" style="border-left:4px solid ' + cats[c].color + '"><div class="ci">' + cats[c].icon + "</div><b>" + cats[c].name + "</b><span>" + n + " workouts</span></div>";
  });
  h += '<div class="catbox tap" onclick="startBuilder()" style="border-left:4px solid #9CA3AF"><div class="ci">🛠️</div><b>Make your own</b><span>Custom workout</span></div>';
  h += "</div>";

  var tipList = tips.filter(function (t) { return t.a === "all" || t.a === p.group || (t.a === "box" && p.goal === "boxing"); });
  var dayNum = Math.floor(Date.now() / 86400000);
  var tip = tipList[dayNum % tipList.length];
  h += '<div class="sec-title">Tip of the day</div><div class="card tap" onclick="push({type:\'tips\'})"><h3>💡 ' + esc(tip.t) + '</h3><div class="muted">' + esc(tip.b) + '</div><div class="small" style="color:#FF7A59;margin-top:8px;font-weight:700">See all tips →</div></div>';
  h += '<div class="card" style="text-align:center"><div style="font-size:22px">💬</div><div style="font-weight:700;margin-top:6px">"' + esc(quotes[dayNum % quotes.length]) + '"</div></div>';

  var earned = badgeList.filter(function (b) { return store.badges[b.id]; });
  h += '<div class="sec-title">Badges · ' + earned.length + " of " + badgeList.length + '</div><div class="card tap" onclick="ui.progTab=\'badges\';setTab(\'progress\')">';
  if (earned.length) {
    h += '<div class="row wrap" style="gap:8px;font-size:28px">' + earned.slice(-8).map(function (b) { return b.icon; }).join("") + "</div>";
  } else {
    h += '<div class="muted">Finish your first workout to earn your first badge 👟</div>';
  }
  h += "</div></div>";
  return h;
}

function progCard(pr) {
  var steps = buildSteps(pr);
  var mins = Math.max(1, Math.round(estSecs(steps) / 60));
  var c = cats[pr.cat] || cats.home;
  var fav = store.favs.indexOf(pr.id) >= 0;
  return '<div class="prog tap" onclick="openProg(\'' + pr.id + '\')"><div class="pi" style="background:' + c.color + '22">' + c.icon + '</div><div class="grow"><b>' + esc(pr.name) + '</b><div class="meta">' + lvlBars(pr.level || 1) + levelNames[pr.level || 1] + " · " + mins + " min · " + workCount(pr) + ' moves</div></div><button class="fav" onclick="event.stopPropagation();toggleFav(\'' + pr.id + '\')">' + (fav ? "❤️" : "🤍") + "</button></div>";
}

function toggleFav(id) {
  var i = store.favs.indexOf(id);
  if (i >= 0) store.favs.splice(i, 1);
  else store.favs.push(id);
  save();
  rememberScroll();
  render();
}

function workoutsView() {
  var p = prof();
  var h = header("Workouts", "Pick one and hit start", '<button class="iconbtn" onclick="startBuilder()">＋</button>');
  h += '<div class="page pad-nav">';
  var chipList = [["all", "All"], ["fav", "❤️ Favorites"], ["mine", "🛠️ Mine"], ["recommended", "⭐ For you"]];
  Object.keys(cats).forEach(function (c) { if (c !== "warmup") chipList.push([c, cats[c].icon + " " + cats[c].name]); });
  h += '<div class="chips">' + chipList.map(function (c) {
    return '<button class="chip ' + (ui.progCat === c[0] ? "on" : "") + '" onclick="ui.progCat=\'' + c[0] + '\';render()">' + c[1] + "</button>";
  }).join("") + "</div>";

  var list = allPrograms().filter(fitsAge);
  if (ui.progCat === "fav") list = list.filter(function (pr) { return store.favs.indexOf(pr.id) >= 0; });
  else if (ui.progCat === "mine") list = store.custom.slice();
  else if (ui.progCat === "recommended") {
    var ids = planList();
    list = list.filter(function (pr) { return ids.indexOf(pr.id) >= 0 || (pr.level || 1) === p.level; });
  } else if (ui.progCat !== "all") list = list.filter(function (pr) { return pr.cat === ui.progCat; });

  if (ui.progCat === "gym" && (p.group === "teen" || p.group === "kid")) {
    h += '<div class="card" style="border-color:#3A2A12"><div class="small" style="color:#FBBF24">⚠️ ' + (p.group === "kid" ? "Heavy barbell lifts are swapped for lighter dumbbell moves for your age." : "Start with light weights and get a coach or trainer to check your form on barbell lifts.") + "</div></div>";
  }
  if (ui.progCat === "mine") {
    h += '<button class="btn ghost full" style="margin-bottom:12px" onclick="startBuilder()">＋ Create a workout</button>';
  }
  if (!list.length) {
    h += '<div class="empty"><div class="ei">' + (ui.progCat === "fav" ? "🤍" : "🛠️") + "</div>" + (ui.progCat === "fav" ? "Tap the heart on any workout to save it here." : "Nothing here yet.") + "</div>";
  }
  list.forEach(function (pr) { h += progCard(pr); });
  h += "</div>";
  return h;
}

function libraryView() {
  var h = header("Exercises", exList.length + " moves with how-to steps");
  h += '<div class="page pad-nav">';
  h += '<input class="search" id="libsearch" placeholder="🔍  Search exercises or muscles" value="' + esc(ui.libSearch) + '" oninput="ui.libSearch=this.value;ui.focusSearch=true;render()">';
  var chipList = [["all", "All"]];
  Object.keys(cats).forEach(function (c) { chipList.push([c, cats[c].icon + " " + cats[c].name]); });
  h += '<div class="chips">' + chipList.map(function (c) {
    return '<button class="chip ' + (ui.libCat === c[0] ? "on" : "") + '" onclick="ui.libCat=\'' + c[0] + '\';ui.focusSearch=false;render()">' + c[1] + "</button>";
  }).join("") + "</div>";
  h += '<div class="chips">' + [["all", "Anywhere"], ["home", "🏠 Can do at home"], ["gym", "🏋️ Gym only"]].map(function (c) {
    return '<button class="chip ' + (ui.libPlace === c[0] ? "on" : "") + '" onclick="ui.libPlace=\'' + c[0] + '\';ui.focusSearch=false;render()">' + c[1] + "</button>";
  }).join("") + "</div>";

  var q = ui.libSearch.trim().toLowerCase();
  var list = exList.filter(function (e) {
    if (ui.libCat !== "all" && e.cat !== ui.libCat) return false;
    if (ui.libPlace === "home" && e.place === "gym") return false;
    if (ui.libPlace === "gym" && e.place !== "gym") return false;
    if (q && (e.name + " " + e.muscles + " " + cats[e.cat].name).toLowerCase().indexOf(q) < 0) return false;
    return true;
  });
  if (!list.length) h += '<div class="empty"><div class="ei">🔍</div>No exercises match that.</div>';
  else h += '<div class="card" style="padding:6px 12px">';
  list.forEach(function (e) {
    var amt = amountFor(e);
    h += '<div class="exrow tap" onclick="push({type:\'exercise\',id:\'' + e.id + '\'})"><div class="num">' + cats[e.cat].icon + '</div><div class="grow"><b>' + esc(e.name) + '</b><div class="small muted">' + esc(e.muscles) + '</div></div><div class="amt small">' + amountLabel(e, amt).replace(" each side", "/side") + "</div></div>";
  });
  if (list.length) h += "</div>";
  h += "</div>";
  return h;
}

function stepper(label, key, min, max, step, fmt) {
  var v = timerSet[key];
  return '<div class="stepper"><div class="lab">' + label + '</div><div class="ctl"><button onclick="bump(\'' + key + "'," + (0 - step) + "," + min + "," + max + ')">−</button><div class="val">' + (fmt ? fmt(v) : v) + '</div><button onclick="bump(\'' + key + "'," + step + "," + min + "," + max + ')">+</button></div></div>';
}

function bump(key, d, min, max) {
  timerSet[key] = Math.min(max, Math.max(min, timerSet[key] + d));
  render();
}

function timerView() {
  var h = header("Timer", "Intervals, boxing rounds and more");
  h += '<div class="page pad-nav">';
  var modes = [["interval", "Interval"], ["boxing", "Rounds"], ["combo", "Combos"], ["watch", "Stopwatch"]];
  h += '<div class="seg">' + modes.map(function (m) {
    return '<button class="' + (ui.timerMode === m[0] ? "on" : "") + '" onclick="ui.timerMode=\'' + m[0] + '\';render()">' + m[1] + "</button>";
  }).join("") + "</div>";

  if (ui.timerMode === "interval") {
    h += '<div class="card"><h3>⚡ Interval timer</h3><div class="small muted" style="margin-bottom:12px">For HIIT, Tabata, circuits or any exercise.</div>';
    h += stepper("Work", "work", 5, 300, 5, fmtTime) + stepper("Rest", "rest", 0, 300, 5, fmtTime) + stepper("Rounds", "rounds", 1, 50, 1);
    h += '<div class="small muted" style="margin:6px 0 14px">Total: ' + fmtTime(timerSet.work * timerSet.rounds + timerSet.rest * (timerSet.rounds - 1)) + "</div>";
    h += '<button class="btn full" onclick="startInterval()">▶ Start</button></div>';
    h += '<div class="sec-title">Presets</div><div class="row wrap">';
    [["Tabata", 20, 10, 8], ["30 / 30", 30, 30, 10], ["40 / 20", 40, 20, 8], ["EMOM 10", 60, 0, 10], ["Plank ladder", 45, 15, 4]].forEach(function (pr) {
      h += '<button class="chip" onclick="timerSet.work=' + pr[1] + ";timerSet.rest=" + pr[2] + ";timerSet.rounds=" + pr[3] + ';render()">' + pr[0] + "</button>";
    });
    h += "</div>";
  }

  if (ui.timerMode === "boxing") {
    h += '<div class="card"><h3>🥊 Boxing round timer</h3><div class="small muted" style="margin-bottom:12px">Bell at start and end, warning clap at 10 seconds left.</div>';
    h += stepper("Round", "boxRound", 30, 300, 30, fmtTime) + stepper("Rest", "boxRest", 15, 120, 15, fmtTime) + stepper("Rounds", "boxRounds", 1, 12, 1);
    h += '<button class="btn full" onclick="startRounds()">▶ Start rounds</button></div>';
    h += '<div class="card"><h3>How to use it</h3><div class="muted small">Shadowbox, hit the bag, jump rope or do pad work. Pros fight 3 minute rounds with 1 minute rest. Beginners can start at 1 to 2 minutes.</div></div>';
  }

  if (ui.timerMode === "combo") {
    h += '<div class="card"><h3>👊 Combo caller</h3><div class="small muted" style="margin-bottom:12px">The app calls out punches and you throw them. Great for shadowboxing or the bag.</div>';
    h += '<div class="opts three" style="margin-bottom:12px">' + [1, 2, 3].map(function (l) {
      return '<button class="opt ' + (timerSet.comboLevel === l ? "on" : "") + '" onclick="timerSet.comboLevel=' + l + ';render()">' + levelNames[l] + "</button>";
    }).join("") + "</div>";
    h += stepper("Round", "comboRound", 30, 300, 30, fmtTime) + stepper("Rounds", "comboRounds", 1, 12, 1) + stepper("Call every", "comboGap", 2, 8, 1, function (v) { return v + "s"; });
    h += '<button class="btn full" onclick="startCombo()">▶ Start calling</button></div>';
    h += '<div class="card"><h3>Punch numbers</h3><div class="small muted">1 = Jab · 2 = Cross · 3 = Lead hook · 4 = Rear hook · 5 = Lead uppercut · 6 = Rear uppercut. "Body" means aim low. Slip, Roll, Parry and Catch are defense moves.</div></div>';
  }

  if (ui.timerMode === "watch") {
    var t = watch.total + (watch.on ? Date.now() - watch.start : 0);
    h += '<div class="card" style="text-align:center;padding:30px 16px"><div id="watchval" style="font-size:56px;font-weight:800;font-variant-numeric:tabular-nums">' + fmtWatch(t) + "</div>";
    h += '<div class="row" style="justify-content:center;margin-top:20px;gap:12px">';
    h += '<button class="btn ' + (watch.on ? "red" : "") + '" onclick="watchToggle()">' + (watch.on ? "Stop" : "Start") + "</button>";
    h += '<button class="btn ghost" onclick="' + (watch.on ? "watchLap()" : "watchReset()") + '">' + (watch.on ? "Lap" : "Reset") + "</button></div>";
    if (watch.laps.length) {
      h += '<div class="laps" style="margin:16px auto 0">' + watch.laps.map(function (l, i) {
        return "<div><span class=\"muted\">Lap " + (i + 1) + "</span><span>" + fmtWatch(l) + "</span></div>";
      }).reverse().join("") + "</div>";
    }
    h += "</div>";
  }
  h += "</div>";
  return h;
}

function fmtWatch(ms) {
  var cs = Math.floor(ms / 10) % 100;
  var s = Math.floor(ms / 1000);
  return fmtTime(s) + "." + String(cs).padStart(2, "0");
}

function watchToggle() {
  if (watch.on) {
    watch.total += Date.now() - watch.start;
    watch.on = false;
    clearInterval(watchTick);
  } else {
    watch.start = Date.now();
    watch.on = true;
    watchTick = setInterval(function () {
      var el = $("#watchval");
      if (el) el.textContent = fmtWatch(watch.total + Date.now() - watch.start);
    }, 50);
  }
  render();
}

function watchLap() {
  var t = watch.total + Date.now() - watch.start;
  var prev = watch.laps.reduce(function (a, b) { return a + b; }, 0);
  watch.laps.push(t - prev);
  render();
}

function watchReset() {
  watch = { on: false, start: 0, total: 0, laps: [] };
  render();
}

function progressView() {
  var h = header("Progress", "Every workout counts");
  h += '<div class="page pad-nav">';
  var tabs = [["overview", "Overview"], ["badges", "Badges"], ["records", "Records"], ["history", "History"]];
  h += '<div class="seg">' + tabs.map(function (t) {
    return '<button class="' + (ui.progTab === t[0] ? "on" : "") + '" onclick="ui.progTab=\'' + t[0] + '\';render()">' + t[1] + "</button>";
  }).join("") + "</div>";

  if (ui.progTab === "overview") {
    h += '<div class="stats"><div class="stat"><b>' + store.history.length + '</b><span>Workouts</span></div><div class="stat"><b>' + totalMins() + '</b><span>Minutes</span></div><div class="stat"><b>' + bestStreak() + "</b><span>Best streak</span></div></div>";
    h += calendarCard();
    h += weeksCard();
    h += '<div class="card"><h3>What you train</h3>';
    var total = store.history.length || 1;
    Object.keys(cats).forEach(function (c) {
      if (c === "warmup") return;
      var n = catCount(c);
      h += '<div style="margin-bottom:10px"><div class="row between small"><span>' + cats[c].icon + " " + cats[c].name + '</span><span class="muted">' + n + '</span></div><div class="meter"><i style="width:' + Math.round(n / total * 100) + "%;background:" + cats[c].color + '"></i></div></div>';
    });
    h += "</div>";
  }

  if (ui.progTab === "badges") {
    h += '<div class="badges">' + badgeList.map(function (b) {
      var on = store.badges[b.id];
      return '<div class="badge tap ' + (on ? "" : "locked") + '" onclick="showBadge(\'' + b.id + '\')"><div class="bi">' + b.icon + "</div><b>" + esc(b.name) + "</b></div>";
    }).join("") + "</div>";
  }

  if (ui.progTab === "records") {
    h += '<button class="btn full" style="margin-bottom:14px" onclick="addRecord()">＋ Log a personal record</button>';
    var best = {};
    store.records.forEach(function (r) {
      var lowBetter = r.type === "mile";
      if (!best[r.type] || (lowBetter ? r.value < best[r.type].value : r.value > best[r.type].value)) best[r.type] = r;
    });
    var keys = Object.keys(best);
    if (!keys.length) h += '<div class="empty"><div class="ei">📈</div>Test yourself! Log max push-ups, plank time, lifts and more, then try to beat them.</div>';
    else {
      h += '<div class="card" style="padding:6px 12px">';
      recordTypes.forEach(function (rt) {
        var b = best[rt.id];
        if (!b) return;
        var count = store.records.filter(function (r) { return r.type === rt.id; }).length;
        h += '<div class="exrow tap" onclick="recordHistory(\'' + rt.id + '\')"><div class="num">🏅</div><div class="grow"><b>' + rt.name + '</b><div class="small muted">' + count + " entr" + (count === 1 ? "y" : "ies") + " · best on " + b.day + '</div></div><div class="amt">' + b.value + " " + rt.unit + "</div></div>";
      });
      h += "</div>";
    }
  }

  if (ui.progTab === "history") {
    if (!store.history.length) h += '<div class="empty"><div class="ei">📝</div>Your finished workouts show up here.</div>';
    else {
      h += '<div class="card" style="padding:6px 12px">';
      store.history.slice().reverse().slice(0, 100).forEach(function (w) {
        var c = cats[w.cat] || cats.home;
        var d = new Date(w.at);
        h += '<div class="exrow tap" onclick="historyItem(\'' + w.at + '\')"><div class="num">' + c.icon + '</div><div class="grow"><b>' + esc(w.name) + '</b><div class="small muted">' + dayShort[d.getDay()] + " " + monthNames[d.getMonth()].slice(0, 3) + " " + d.getDate() + ", " + d.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" }) + '</div></div><div class="amt">' + w.mins + " min</div></div>";
      });
      h += "</div>";
    }
  }
  h += "</div>";
  return h;
}

function calendarCard() {
  var m = ui.calMonth;
  var now = new Date();
  if (!m) m = ui.calMonth = { y: now.getFullYear(), m: now.getMonth() };
  var first = new Date(m.y, m.m, 1);
  var daysIn = new Date(m.y, m.m + 1, 0).getDate();
  var count = 0;
  var h = '<div class="card"><div class="row between" style="margin-bottom:8px"><button class="iconbtn" onclick="moveCal(-1)">‹</button><h3 style="margin:0">' + monthNames[m.m] + " " + m.y + '</h3><button class="iconbtn" onclick="moveCal(1)">›</button></div><div class="cal">';
  dayShort.forEach(function (d) { h += '<div class="h">' + d.charAt(0) + "</div>"; });
  for (var i = 0; i < first.getDay(); i++) h += '<div class="c empty">0</div>';
  for (var d = 1; d <= daysIn; d++) {
    var k = todayKey(new Date(m.y, m.m, d));
    var done = doneOn(k);
    if (done) count += 1;
    h += '<div class="c' + (done ? " done" : "") + (k === todayKey(now) ? " today" : "") + '">' + d + "</div>";
  }
  h += '</div><div class="small muted" style="margin-top:10px;text-align:center">' + count + " training day" + (count === 1 ? "" : "s") + " this month</div></div>";
  return h;
}

function moveCal(d) {
  var m = ui.calMonth;
  m.m += d;
  if (m.m < 0) { m.m = 11; m.y -= 1; }
  if (m.m > 11) { m.m = 0; m.y += 1; }
  rememberScroll();
  render();
}

function weeksCard() {
  var now = new Date();
  var start = new Date(now);
  start.setDate(now.getDate() - now.getDay());
  start.setHours(0, 0, 0, 0);
  var weeks = [];
  for (var i = 7; i >= 0; i -= 1) {
    var a = new Date(start);
    a.setDate(start.getDate() - i * 7);
    var b = new Date(a);
    b.setDate(a.getDate() + 7);
    var mins = store.history.filter(function (h) { var t = new Date(h.at); return t >= a && t < b; }).reduce(function (x, h) { return x + h.mins; }, 0);
    weeks.push({ label: (a.getMonth() + 1) + "/" + a.getDate(), mins: mins });
  }
  var max = Math.max.apply(null, weeks.map(function (w) { return w.mins; }).concat([30]));
  var h = '<div class="card"><h3>Minutes per week</h3><div class="bars">';
  weeks.forEach(function (w) {
    h += '<div class="bw"><div class="bv">' + (w.mins || "") + '</div><div class="b" style="height:' + Math.round(w.mins / max * 85) + '%"></div><div class="bl">' + w.label + "</div></div>";
  });
  return h + "</div></div>";
}

function showBadge(id) {
  var b = badgeById(id);
  var on = store.badges[id];
  openModal('<div style="text-align:center"><div style="font-size:64px;' + (on ? "" : "filter:grayscale(1);opacity:0.35") + '">' + b.icon + "</div><h2>" + esc(b.name) + '</h2><div class="muted">' + esc(b.desc) + '</div><div class="small" style="margin-top:10px;color:' + (on ? "#4ADE80" : "#6B7280") + '">' + (on ? "Earned on " + on : "Not earned yet") + '</div><button class="btn ghost full" style="margin-top:18px" onclick="closeModal()">Close</button></div>');
}

function addRecord() {
  var opts = recordTypes.map(function (r) { return '<option value="' + r.id + '">' + r.name + " (" + r.unit + ")</option>"; }).join("");
  openModal('<h2>Log a record 📈</h2><div class="field"><label>What did you test?</label><select id="rtype">' + opts + '</select></div><div class="field"><label>Your result</label><input id="rval" type="number" inputmode="decimal" placeholder="e.g. 25"></div><button class="btn full" onclick="saveRecord()">Save</button><button class="btn ghost full" style="margin-top:8px" onclick="closeModal()">Cancel</button>');
}

function saveRecord() {
  var type = $("#rtype").value;
  var val = parseFloat($("#rval").value);
  if (!val || val <= 0) { toast("Enter a number"); return; }
  var prevBest = null;
  store.records.forEach(function (r) {
    if (r.type !== type) return;
    if (prevBest === null) prevBest = r.value;
    else prevBest = type === "mile" ? Math.min(prevBest, r.value) : Math.max(prevBest, r.value);
  });
  store.records.push({ type: type, value: val, day: todayKey(), at: Date.now() });
  var got = checkBadges();
  save();
  closeModal();
  var beat = prevBest !== null && (type === "mile" ? val < prevBest : val > prevBest);
  toast(beat ? "New personal best! 🎉" : "Record saved");
  if (got.length) showNewBadges(got);
  render();
}

function recordHistory(type) {
  var rt = recordTypes.filter(function (r) { return r.id === type; })[0];
  var list = store.records.filter(function (r) { return r.type === type; }).slice().reverse();
  var h = "<h2>" + rt.name + "</h2>";
  list.forEach(function (r) {
    h += '<div class="exrow"><div class="grow">' + r.day + '</div><div class="amt">' + r.value + " " + rt.unit + '</div><button class="btn sm red" onclick="delRecord(' + r.at + ')">✕</button></div>';
  });
  h += '<button class="btn ghost full" style="margin-top:14px" onclick="closeModal()">Close</button>';
  openModal(h);
}

function delRecord(at) {
  store.records = store.records.filter(function (r) { return r.at !== at; });
  save();
  closeModal();
  render();
}

function historyItem(at) {
  var w = store.history.filter(function (h) { return String(h.at) === String(at); })[0];
  if (!w) return;
  var d = new Date(w.at);
  openModal("<h2>" + esc(w.name) + '</h2><div class="muted">' + d.toLocaleString() + '</div><div class="stats" style="margin-top:14px"><div class="stat"><b>' + w.mins + '</b><span>Minutes</span></div><div class="stat"><b>' + (w.moves || 0) + '</b><span>Moves done</span></div><div class="stat"><b>' + (cats[w.cat] ? cats[w.cat].icon : "💪") + '</b><span>' + (cats[w.cat] ? cats[w.cat].name : "") + "</span></div></div>" + (w.feel ? '<div class="muted" style="margin-bottom:12px">You felt: ' + esc(w.feel) + "</div>" : "") + '<button class="btn ghost full" onclick="closeModal()">Close</button><button class="btn red full" style="margin-top:8px" onclick="delHistory(\'' + w.at + '\')">Delete this workout</button>');
}

function delHistory(at) {
  store.history = store.history.filter(function (h) { return String(h.at) !== String(at); });
  save();
  closeModal();
  render();
}

function openModal(html) {
  $("#modal").innerHTML = '<div class="bg" onclick="if(event.target===this)closeModal()"><div class="sheet">' + html + "</div></div>";
}

function closeModal() {
  $("#modal").innerHTML = "";
}

function openProg(id) {
  push({ type: "program", id: id });
}

function renderView(v) {
  if (v.type === "program") return programDetail(v.id);
  if (v.type === "exercise") return exerciseDetail(v.id);
  if (v.type === "settings") return settingsView();
  if (v.type === "tips") return tipsView();
  if (v.type === "builder") return builderView();
  if (v.type === "pickex") return pickExView();
  if (v.type === "done") return doneView(v);
  return "";
}

function afterRender(v) {
  if (v.type === "pickex" && ui.focusPick) {
    var s = $("#picksearch");
    if (s) {
      s.focus();
      s.setSelectionRange(s.value.length, s.value.length);
    }
  }
}

function programDetail(id) {
  var pr = findProg(id);
  if (!pr) return backHeader("Not found");
  var p = prof();
  var steps = buildSteps(pr);
  var c = cats[pr.cat] || cats.home;
  var sets = setsFor(pr, p);
  var fav = store.favs.indexOf(pr.id) >= 0;
  var h = backHeader("", '<button class="iconbtn" onclick="toggleFav(\'' + pr.id + '\')">' + (fav ? "❤️" : "🤍") + "</button>");
  h += '<div class="page">';
  h += '<div class="card" style="background:' + c.color + '18;border-color:' + c.color + '44"><div style="font-size:34px">' + c.icon + "</div><h2 style=\"font-size:22px;margin-top:6px\">" + esc(pr.name) + '</h2><div class="muted">' + esc(pr.desc || "Your custom workout.") + "</div>";
  h += '<div class="row wrap" style="margin-top:12px"><span class="tag">⏱ ~' + Math.round(estSecs(steps) / 60) + ' min</span><span class="tag">' + lvlBars(pr.level || 1) + levelNames[pr.level || 1] + '</span><span class="tag">' + (pr.circuit ? sets + " rounds" : sets + " sets") + "</span>" + (pr.warm ? '<span class="tag">🔥 Warm-up</span>' : "") + (pr.cool ? '<span class="tag">🧘 Cooldown</span>' : "") + "</div></div>";

  var heavy = pr.items.some(function (i) { return exById[i] && exById[i].heavy; });
  if (heavy && p.group === "teen") h += '<div class="card" style="border-color:#3A2A12"><div class="small" style="color:#FBBF24">⚠️ This has barbell lifts. Start with just the bar or light weight, use safety arms or a spotter, and ask a coach to check your form.</div></div>';
  if (heavy && p.group === "kid") h += '<div class="card" style="border-color:#3A2A12"><div class="small" style="color:#FBBF24">👍 Barbell lifts have been swapped for dumbbell moves that fit your age.</div></div>';
  if (isBox(pr.cat)) h += '<div class="card"><div class="small muted">🥊 Right handed? Left foot forward. Left handed? Right foot forward. Hand wraps and gloves for any bag work.</div></div>';

  h += '<div class="sec-title">Exercises (' + pr.items.length + ")</div><div class=\"card\" style=\"padding:6px 12px\">";
  pr.items.forEach(function (id, i) {
    var e = pickEx(id);
    if (!e) return;
    var amt = pr.circuit && pr.work ? Math.round(pr.work * Math.max(0.75, ageMult[p.group] * levelMult[p.level]) / 5) * 5 : amountFor(e, p);
    var label = pr.circuit && pr.work ? fmtDur(amt) : amountLabel(e, amt);
    h += '<div class="exrow tap" onclick="push({type:\'exercise\',id:\'' + e.id + '\'})"><div class="num">' + (i + 1) + '</div><div class="grow"><b>' + esc(e.name) + '</b><div class="small muted">' + esc(e.muscles) + '</div></div><div class="amt">' + label + "</div></div>";
  });
  h += "</div>";
  if (pr.custom) {
    h += '<div class="row" style="margin-bottom:14px"><button class="btn ghost grow" onclick="editCustom(\'' + pr.id + '\')">✏️ Edit</button><button class="btn red grow" onclick="delCustom(\'' + pr.id + '\')">🗑 Delete</button></div>';
  }
  h += "</div>";
  h += '<div style="padding:12px 16px 22px;border-top:1px solid #23252F;background:#0E0F13"><button class="btn full" onclick="startProg(\'' + pr.id + '\')">▶ Start workout</button></div>';
  return h;
}

function exerciseDetail(id) {
  var e = exById[id];
  var p = prof();
  var amt = amountFor(e, p);
  var c = cats[e.cat];
  var h = backHeader("");
  h += '<div class="page">';
  h += '<div class="card" style="background:' + c.color + '18;border-color:' + c.color + '44"><div style="font-size:34px">' + c.icon + '</div><h2 style="font-size:22px;margin-top:6px">' + esc(e.name) + "</h2>";
  h += '<div class="row wrap" style="margin-top:8px"><span class="tag">' + c.name + '</span><span class="tag">' + equipNames[e.equip] + '</span><span class="tag">' + (e.place === "gym" ? "🏋️ Gym" : "🏠 Home or gym") + "</span></div></div>";
  h += '<div class="card"><div class="row between"><div><div class="small muted">YOUR TARGET</div><div style="font-size:22px;font-weight:800;color:#FF7A59">' + amountLabel(e, amt) + '</div></div><div class="small muted" style="text-align:right">' + levelNames[p.level] + "<br>" + groupNames[p.group] + "</div></div></div>";
  h += '<div class="card"><h3>Muscles worked</h3><div class="muted">' + esc(e.muscles) + "</div></div>";
  h += '<div class="card"><h3>How to do it</h3>';
  e.steps.forEach(function (s, i) {
    h += '<div class="row" style="align-items:flex-start;margin-bottom:10px"><div class="num" style="width:24px;height:24px;border-radius:8px;background:#FF5A36;color:#fff;display:flex;align-items:center;justify-content:center;font-size:12px;font-weight:800;flex-shrink:0">' + (i + 1) + '</div><div class="grow">' + esc(s) + "</div></div>";
  });
  h += "</div>";
  h += '<div class="card"><h3>💡 Coach tip</h3><div class="muted">' + esc(e.tip) + "</div></div>";
  if (e.heavy) {
    h += '<div class="card" style="border-color:#3A2A12"><div class="small" style="color:#FBBF24">⚠️ ' + (p.group === "kid" ? "This lift is for older teens and adults. Try " + exById[e.alt].name + " instead." : "Heavy barbell lift. Learn it with an empty bar, use a spotter or safety arms, and get your form checked by a coach.") + "</div></div>";
  }
  h += "</div>";
  h += '<div style="padding:12px 16px 22px;border-top:1px solid #23252F;background:#0E0F13"><button class="btn full" onclick="tryExercise(\'' + e.id + '\')">▶ Try it now</button></div>';
  return h;
}

function tryExercise(id) {
  var e = pickEx(id);
  var p = prof();
  var sets = e.cat === "stretch" ? 1 : Math.min(3, setsFor({}, p));
  var steps = [{ kind: "prep", secs: 10, label: "Get ready", name: e.name }];
  for (var s = 1; s <= sets; s++) {
    addWork(steps, e, amountFor(e, p), sets > 1 ? "Set " + s + " of " + sets : "");
    if (s < sets) steps.push({ kind: "rest", secs: store.settings.rest, label: "Rest" });
  }
  startPlayer({ title: e.name, cat: e.cat, steps: steps, id: "ex_" + e.id, log: true });
}

function settingsView() {
  var p = prof();
  var s = store.settings;
  var h = backHeader("Settings");
  h += '<div class="page">';
  h += '<div class="card"><div class="row"><div class="avatar" style="width:56px;height:56px;font-size:28px">' + avatarIcon() + '</div><div class="grow"><h2>' + esc(p.name) + '</h2><div class="small muted">' + p.age + " · " + groupNames[p.group] + " · " + levelNames[p.level] + '</div></div></div><button class="btn ghost full" style="margin-top:14px" onclick="editProfile()">Edit profile and goals</button></div>';
  h += '<div class="card" style="padding:4px 16px">';
  h += toggleRow("🔊 Sounds and beeps", "sound");
  h += toggleRow("📳 Vibration", "vibrate");
  h += toggleRow("🗣️ Voice coach (calls out exercises)", "voice");
  h += toggleRow("📋 Show how-to during workouts", "showHow");
  h += "</div>";
  h += '<div class="card"><h3>Rest between sets</h3><div class="opts three">' + [30, 45, 60, 90, 120, 180].map(function (r) {
    return '<button class="opt ' + (s.rest === r ? "on" : "") + '" onclick="store.settings.rest=' + r + ';save();render()">' + fmtDur(r).replace(" min", "m").replace(" sec", "s") + "</button>";
  }).join("") + "</div></div>";
  h += '<div class="card tap" onclick="push({type:\'tips\'})"><div class="row between"><b>💡 Safety and training tips</b><span>›</span></div></div>';
  h += '<div class="card"><h3>Your data</h3><div class="small muted" style="margin-bottom:12px">Everything is saved on this phone only. Nothing is uploaded.</div><button class="btn red full" onclick="askReset()">Reset all data</button></div>';
  h += '<div class="small muted" style="text-align:center;margin:10px 0 20px">Training v1.0 · ' + exList.length + " exercises · " + programs.length + " workouts</div>";
  h += "</div>";
  return h;
}

function toggleRow(label, key) {
  return '<div class="setrow tap" onclick="store.settings.' + key + "=!store.settings." + key + ';save();render()"><span>' + label + '</span><div class="switch ' + (store.settings[key] ? "on" : "") + '"></div></div>';
}

function askReset() {
  openModal('<h2>Reset everything?</h2><div class="muted" style="margin-bottom:16px">This deletes your profile, workout history, records, badges and custom workouts. It can\'t be undone.</div><button class="btn red full" onclick="doReset()">Yes, delete everything</button><button class="btn ghost full" style="margin-top:8px" onclick="closeModal()">Cancel</button>');
}

function doReset() {
  localStorage.removeItem("trainingData");
  store = load();
  stack = [];
  tab = "home";
  closeModal();
  onb = null;
  render();
}

function tipsView() {
  var p = prof();
  var h = backHeader("Tips");
  h += '<div class="page">';
  var groups = [["all", "For everyone"], [p.group, "For " + groupNames[p.group].toLowerCase()], ["box", "Boxing safety"]];
  groups.forEach(function (g) {
    var list = tips.filter(function (t) { return t.a === g[0]; });
    if (!list.length) return;
    h += '<div class="sec-title">' + g[1] + "</div>";
    list.forEach(function (t) {
      h += '<div class="card"><h3>' + esc(t.t) + '</h3><div class="muted">' + esc(t.b) + "</div></div>";
    });
  });
  h += "</div>";
  return h;
}

function startBuilder(existing) {
  if (existing) {
    builder = { id: existing.id, name: existing.name, cat: existing.cat, sets: existing.sets || 3, warm: existing.warm, cool: existing.cool, items: existing.items.slice(), level: existing.level || 2 };
  } else {
    builder = { id: null, name: "", cat: "home", sets: 3, warm: true, cool: true, items: [], level: prof().level };
  }
  push({ type: "builder" });
}

function editCustom(id) {
  var pr = findProg(id);
  stack.pop();
  startBuilder(pr);
}

function delCustom(id) {
  store.custom = store.custom.filter(function (c) { return c.id !== id; });
  store.favs = store.favs.filter(function (f) { return f !== id; });
  save();
  stack.pop();
  toast("Workout deleted");
  render();
}

function builderView() {
  var b = builder;
  var h = backHeader(b.id ? "Edit workout" : "New workout");
  h += '<div class="page">';
  h += '<div class="field"><label>Name</label><input id="bname" placeholder="My workout" value="' + esc(b.name) + '" oninput="builder.name=this.value"></div>';
  h += '<div class="field"><label>Type</label><div class="chips" style="flex-wrap:wrap">' + Object.keys(cats).filter(function (c) { return c !== "warmup"; }).map(function (c) {
    return '<button class="chip ' + (b.cat === c ? "on" : "") + '" onclick="builder.cat=\'' + c + '\';render()">' + cats[c].icon + " " + cats[c].name + "</button>";
  }).join("") + "</div></div>";
  h += '<div class="stepper"><div class="lab">Sets per exercise</div><div class="ctl"><button onclick="builder.sets=Math.max(1,builder.sets-1);render()">−</button><div class="val">' + b.sets + '</div><button onclick="builder.sets=Math.min(6,builder.sets+1);render()">+</button></div></div>';
  h += '<div class="card" style="padding:4px 16px"><div class="setrow tap" onclick="builder.warm=!builder.warm;render()"><span>🔥 Add warm-up</span><div class="switch ' + (b.warm ? "on" : "") + '"></div></div><div class="setrow tap" style="border:none" onclick="builder.cool=!builder.cool;render()"><span>🧘 Add cooldown</span><div class="switch ' + (b.cool ? "on" : "") + '"></div></div></div>';
  h += '<div class="sec-title">Exercises (' + b.items.length + ")</div>";
  if (!b.items.length) h += '<div class="empty"><div class="ei">➕</div>Add some exercises to get started.</div>';
  else {
    h += '<div class="card" style="padding:6px 12px">';
    b.items.forEach(function (id, i) {
      var e = exById[id];
      h += '<div class="exrow"><div class="num">' + (i + 1) + '</div><div class="grow"><b>' + esc(e.name) + '</b><div class="small muted">' + amountLabel(e, amountFor(e)) + '</div></div><button class="btn sm ghost" onclick="moveItem(' + i + ',-1)">↑</button><button class="btn sm ghost" onclick="moveItem(' + i + ',1)">↓</button><button class="btn sm red" onclick="builder.items.splice(' + i + ',1);render()">✕</button></div>';
    });
    h += "</div>";
  }
  h += '<button class="btn ghost full" onclick="ui.pickSearch=\'\';ui.pickCat=\'all\';push({type:\'pickex\'})">＋ Add exercises</button>';
  h += "</div>";
  h += '<div style="padding:12px 16px 22px;border-top:1px solid #23252F;background:#0E0F13"><button class="btn full" onclick="saveBuilder()">💾 Save workout</button></div>';
  return h;
}

function moveItem(i, d) {
  var j = i + d;
  var it = builder.items;
  if (j < 0 || j >= it.length) return;
  var t = it[i];
  it[i] = it[j];
  it[j] = t;
  render();
}

function pickExView() {
  ui.pickSearch = ui.pickSearch || "";
  ui.pickCat = ui.pickCat || "all";
  var h = backHeader("Add exercises", '<button class="btn sm" onclick="goBack()">Done</button>');
  h += '<div class="page">';
  h += '<input class="search" id="picksearch" placeholder="🔍  Search" value="' + esc(ui.pickSearch) + '" oninput="ui.pickSearch=this.value;ui.focusPick=true;render()">';
  var chipList = [["all", "All"]];
  Object.keys(cats).forEach(function (c) { chipList.push([c, cats[c].icon + " " + cats[c].name]); });
  h += '<div class="chips">' + chipList.map(function (c) {
    return '<button class="chip ' + (ui.pickCat === c[0] ? "on" : "") + '" onclick="ui.pickCat=\'' + c[0] + '\';ui.focusPick=false;render()">' + c[1] + "</button>";
  }).join("") + "</div>";
  var q = ui.pickSearch.toLowerCase().trim();
  h += '<div class="card" style="padding:6px 12px">';
  exList.forEach(function (e) {
    if (ui.pickCat !== "all" && e.cat !== ui.pickCat) return;
    if (q && (e.name + " " + e.muscles).toLowerCase().indexOf(q) < 0) return;
    var n = builder.items.filter(function (x) { return x === e.id; }).length;
    h += '<div class="exrow tap" onclick="builder.items.push(\'' + e.id + '\');ui.focusPick=false;toast(\'Added ' + esc(e.name.replace(/'/g, "")) + '\');render()"><div class="num">' + cats[e.cat].icon + '</div><div class="grow"><b>' + esc(e.name) + '</b><div class="small muted">' + esc(e.muscles) + '</div></div><div class="amt">' + (n ? "✓ " + n : "＋") + "</div></div>";
  });
  h += "</div></div>";
  return h;
}

function saveBuilder() {
  var b = builder;
  if (!b.name.trim()) { toast("Give it a name"); return; }
  if (!b.items.length) { toast("Add at least one exercise"); return; }
  var pr = { id: b.id || "c" + Date.now(), name: b.name.trim().slice(0, 40), cat: b.cat, level: b.level, desc: "Your custom workout.", warm: b.warm, cool: b.cool, sets: b.sets, items: b.items.slice(), custom: true };
  var idx = -1;
  store.custom.forEach(function (c, i) { if (c.id === pr.id) idx = i; });
  if (idx >= 0) store.custom[idx] = pr;
  else store.custom.push(pr);
  var got = checkBadges();
  save();
  stack = [];
  tab = "workouts";
  ui.progCat = "mine";
  toast("Workout saved 💪");
  render();
  if (got.length) showNewBadges(got);
}

function startProg(id) {
  var pr = findProg(id);
  if (!pr) return;
  startPlayer({ title: pr.name, cat: pr.cat, steps: buildSteps(pr), id: pr.id, log: true });
}

function startInterval() {
  var steps = [{ kind: "prep", secs: 10, label: "Get ready", name: "Interval timer" }];
  for (var r = 1; r <= timerSet.rounds; r++) {
    steps.push({ kind: "time", name: "Work", secs: timerSet.work, sub: "Round " + r + " of " + timerSet.rounds });
    if (r < timerSet.rounds && timerSet.rest > 0) steps.push({ kind: "rest", secs: timerSet.rest, label: "Rest" });
  }
  startPlayer({ title: "Interval timer", cat: "cardio", steps: steps, id: "timer", log: false });
}

function startRounds() {
  var steps = [{ kind: "prep", secs: 10, label: "Get ready", name: "Boxing rounds" }];
  for (var r = 1; r <= timerSet.boxRounds; r++) {
    steps.push({ kind: "time", name: "Round " + r + " of " + timerSet.boxRounds, secs: timerSet.boxRound, sub: "Fight!", boxing: true });
    if (r < timerSet.boxRounds) steps.push({ kind: "rest", secs: timerSet.boxRest, label: "Rest. Breathe, shake out your arms" });
  }
  startPlayer({ title: "Boxing rounds", cat: "boxoff", steps: steps, id: "rounds", log: true, logName: "Boxing Rounds" });
}

function startCombo() {
  var steps = [{ kind: "prep", secs: 10, label: "Get in your stance", name: "Combo caller" }];
  for (var r = 1; r <= timerSet.comboRounds; r++) {
    steps.push({ kind: "time", name: "Round " + r + " of " + timerSet.comboRounds, secs: timerSet.comboRound, sub: "Throw what you see", boxing: true, caller: true });
    if (r < timerSet.comboRounds) steps.push({ kind: "rest", secs: 45, label: "Rest" });
  }
  startPlayer({ title: "Combo caller", cat: "boxoff", steps: steps, id: "combo", log: true, logName: "Combo Caller", combo: true });
}

function startPlayer(opts) {
  player = {
    opts: opts, steps: opts.steps, idx: 0, left: opts.steps[0].secs || 0, paused: false,
    started: Date.now(), last: Date.now(), active: 0, done: 0, call: "", nextCall: 0, half: false, warned: false
  };
  beep(660, 0.1, 0.01);
  keepOn(true);
  enterStep();
  drawPlayer();
  clearInterval(tick);
  tick = setInterval(playerTick, 200);
}

function curStep() { return player.steps[player.idx]; }

function enterStep() {
  var s = curStep();
  player.left = s.secs || 0;
  player.half = false;
  player.warned = false;
  player.call = "";
  player.nextCall = 2;
  if (s.kind === "time" || s.kind === "reps") {
    if (s.boxing) bell();
    else beep(1000, 0.35, 0.3);
    buzz(300);
    if (s.name && !s.boxing && s.kind !== "rest") say(s.name + (s.kind === "reps" ? ", " + s.reps + " reps" : ""));
  } else if (s.kind === "rest") {
    if (s.secs >= 10) say(s.label || "Rest");
    beep(500, 0.25, 0.25);
    buzz(150);
  } else if (s.kind === "prep") {
    say(s.label);
  }
}

function playerTick() {
  if (!player) return;
  var now = Date.now();
  var dt = (now - player.last) / 1000;
  player.last = now;
  if (player.paused) return;
  player.active += dt;
  var s = curStep();
  if (s.kind === "reps") {
    updateClock();
    return;
  }
  var before = Math.ceil(player.left);
  player.left -= dt;
  var after = Math.ceil(player.left);
  if (after !== before) {
    if (after <= 3 && after > 0) beep(after === 1 ? 880 : 740, 0.12, 0.25);
    if (s.side && !player.half && player.left <= s.secs / 2) {
      player.half = true;
      beep(1200, 0.25, 0.3);
      buzz(200);
      say("Switch sides");
      toast("Switch sides! 🔄");
    }
    if (s.boxing && !player.warned && after === 10 && s.secs > 20) {
      player.warned = true;
      beep(1500, 0.06, 0.3);
      setTimeout(function () { beep(1500, 0.06, 0.3); }, 120);
      setTimeout(function () { beep(1500, 0.06, 0.3); }, 240);
    }
    if (s.caller && player.left > 2) {
      player.nextCall -= 1;
      if (player.nextCall <= 0) {
        var list = combos[timerSet.comboLevel];
        var c = list[Math.floor(Math.random() * list.length)];
        if (c === player.call && list.length > 1) c = list[(list.indexOf(c) + 1) % list.length];
        player.call = c;
        player.nextCall = timerSet.comboGap;
        beep(900, 0.08, 0.2);
        say(c.replace(/-/g, " "));
        var co = $("#callout");
        if (co) co.textContent = c;
      }
    }
    if (s.cue && s.kind === "time" && !s.caller && (s.secs - after) % 4 === 0 && after > 2 && s.secs - after > 0) {
      var cb = $("#callout");
      if (cb) {
        cb.textContent = s.cue + "!";
        setTimeout(function () { if (cb) cb.textContent = ""; }, 1200);
      }
    }
  }
  if (player.left <= 0) {
    nextStep(true);
    return;
  }
  updateClock();
}

function updateClock() {
  var s = curStep();
  var t = $("#ptime");
  if (t && s.kind !== "reps") t.textContent = s.secs >= 60 ? fmtTime(player.left) : Math.ceil(player.left);
  var arc = $("#parc");
  if (arc && s.secs) {
    var frac = Math.max(0, player.left / s.secs);
    arc.setAttribute("stroke-dashoffset", String(653.45 * (1 - frac)));
  }
  var el = $("#pelapsed");
  if (el) el.textContent = fmtTime(player.active);
}

function nextStep(auto) {
  var s = curStep();
  if (s.kind === "time" || s.kind === "reps") player.done += 1;
  if (player.idx >= player.steps.length - 1) {
    finishPlayer();
    return;
  }
  player.idx += 1;
  enterStep();
  drawPlayer();
}

function prevStep() {
  if (player.idx <= 0) return;
  player.idx -= 1;
  if (curStep().kind === "rest" && player.idx > 0) player.idx -= 1;
  enterStep();
  drawPlayer();
}

function togglePause() {
  player.paused = !player.paused;
  player.last = Date.now();
  drawPlayer();
}

function addTime(sec) {
  player.left += sec;
  curStep().secs = Math.max(curStep().secs, player.left);
  updateClock();
}

function askQuit() {
  var wasPaused = player.paused;
  player.paused = true;
  openModal('<h2>End workout?</h2><div class="muted" style="margin-bottom:16px">You\'ve done ' + fmtTime(player.active) + ". You can save what you've done so far or quit without saving.</div>" +
    '<button class="btn full" onclick="closeModal();finishPlayer()">Save and finish</button>' +
    '<button class="btn red full" style="margin-top:8px" onclick="closeModal();quitPlayer()">Quit without saving</button>' +
    '<button class="btn ghost full" style="margin-top:8px" onclick="closeModal();player.paused=' + wasPaused + ';player.last=Date.now();drawPlayer()">Keep going</button>');
}

function quitPlayer() {
  clearInterval(tick);
  player = null;
  keepOn(false);
  try { if (window.speechSynthesis) window.speechSynthesis.cancel(); } catch (e) {}
  render();
}

function drawPlayer() {
  var s = curStep();
  var o = player.opts;
  var cls = "player" + (s.kind === "rest" ? " rest" : s.kind === "prep" ? " prep" : "");
  var pct = Math.round(player.idx / player.steps.length * 100);
  var nextWork = null;
  for (var i = player.idx + 1; i < player.steps.length; i++) {
    if (player.steps[i].kind === "time" || player.steps[i].kind === "reps") { nextWork = player.steps[i]; break; }
  }
  var h = '<div class="' + cls + '">';
  h += '<div class="ptop"><button class="iconbtn" onclick="askQuit()">✕</button><div style="text-align:center"><div style="font-weight:800">' + esc(o.title) + '</div><div class="small muted"><span id="pelapsed">' + fmtTime(player.active) + "</span> · " + (player.idx + 1) + "/" + player.steps.length + '</div></div><button class="iconbtn" onclick="store.settings.sound=!store.settings.sound;save();drawPlayer()">' + (store.settings.sound ? "🔊" : "🔇") + "</button></div>";
  h += '<div class="pbar"><i style="width:' + pct + '%"></i></div>';
  h += '<div class="pmain">';

  if (s.kind === "prep") {
    h += '<div class="kind">' + esc(s.label) + '</div><div class="pname">' + esc(s.name || o.title) + "</div>";
    h += ring();
    if (nextWork) h += '<div class="pnext">First up: <b>' + esc(nextWork.name) + "</b></div>";
  } else if (s.kind === "rest") {
    h += '<div class="kind">Rest</div><div class="pname" style="font-size:22px">' + esc(s.label || "Rest") + "</div>";
    h += ring();
    if (nextWork) h += '<div class="pnext">Next: <b>' + esc(nextWork.name) + "</b>" + (nextWork.kind === "reps" ? " · " + nextWork.reps + " reps" : " · " + fmtDur(nextWork.side ? nextWork.secs / 2 : nextWork.secs)) + (nextWork.sub ? " · " + esc(nextWork.sub) : "") + "</div>";
  } else {
    var e = s.ex ? exById[s.ex] : null;
    h += '<div class="kind">' + (e ? cats[e.cat].icon + " " + esc(s.sub || cats[e.cat].name) : esc(s.sub || "Work")) + '</div><div class="pname">' + esc(s.name) + "</div>";
    if (s.kind === "reps") {
      h += '<div class="bigreps">×' + s.reps + "</div><div class=\"pset\">" + (s.side ? "reps each side" : "reps") + "</div>";
    } else {
      h += ring();
      if (s.side) h += '<div class="pset">Switch sides halfway</div>';
    }
    if (s.caller || s.cue) h += '<div class="callout" id="callout">' + esc(player.call) + "</div>";
    if (e && store.settings.showHow && !s.caller) {
      h += '<div class="phow"><b>How:</b><ol>' + e.steps.map(function (x) { return "<li>" + esc(x) + "</li>"; }).join("") + '</ol><div class="small" style="color:#FF7A59;margin-top:4px">💡 ' + esc(e.tip) + "</div></div>";
    }
  }
  h += "</div>";

  h += '<div class="pctl">';
  h += '<button class="round" onclick="prevStep()">⏮</button>';
  if (s.kind === "reps") {
    h += '<button class="donebtn" onclick="nextStep()">✓ Done</button>';
  } else {
    h += '<button class="main" onclick="togglePause()">' + (player.paused ? "▶" : "⏸") + "</button>";
  }
  if (s.kind === "rest" || s.kind === "prep") h += '<button class="round" onclick="addTime(15)" style="font-size:14px;font-weight:800">+15</button>';
  h += '<button class="round" onclick="nextStep()">⏭</button>';
  h += "</div></div>";
  $("#app").innerHTML = h;
  updateClock();
}

function ring() {
  var s = curStep();
  var col = s.kind === "rest" ? "#2DD4BF" : s.kind === "prep" ? "#FBBF24" : "#FF5A36";
  return '<div class="ring"><svg width="230" height="230" viewBox="0 0 230 230"><circle cx="115" cy="115" r="104" stroke="#23252F" stroke-width="12" fill="none"/><circle id="parc" cx="115" cy="115" r="104" stroke="' + col + '" stroke-width="12" fill="none" stroke-linecap="round" stroke-dasharray="653.45" stroke-dashoffset="0"/></svg><div class="rt"><b id="ptime">' + (s.secs >= 60 ? fmtTime(player.left) : Math.ceil(player.left)) + "</b><span>" + (player.paused ? "PAUSED" : s.secs >= 60 ? "min : sec" : "seconds") + "</span></div></div>";
}

function finishPlayer() {
  clearInterval(tick);
  keepOn(false);
  var o = player.opts;
  var mins = Math.max(1, Math.round(player.active / 60));
  var moves = player.done;
  var got = [];
  bell();
  buzz(500);
  say("Workout complete. Great job!");
  var logged = o.log && player.active >= 30;
  if (logged) {
    store.history.push({ at: Date.now(), day: todayKey(), id: o.id, name: o.logName || o.title, cat: o.cat, mins: mins, moves: moves });
    got = checkBadges({ timed: true, combo: o.combo });
    save();
  }
  player = null;
  stack = [{ type: "done", mins: mins, moves: moves, title: o.title, badges: got, logged: logged }];
  render();
}

function doneView(v) {
  var h = '<div class="page" style="display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding-top:40px">';
  h += '<div class="confetti">🎉</div><h1 style="font-size:28px;font-weight:900">Workout complete!</h1><div class="muted" style="margin-top:6px">' + esc(v.title) + "</div>";
  h += '<div class="stats" style="width:100%;margin-top:24px"><div class="stat"><b>' + v.mins + '</b><span>Minutes</span></div><div class="stat"><b>' + v.moves + '</b><span>Moves</span></div><div class="stat"><b>' + streak() + '🔥</b><span>Streak</span></div></div>';
  if (v.badges && v.badges.length) {
    h += '<div class="card" style="width:100%"><h3>New badge' + (v.badges.length > 1 ? "s" : "") + " unlocked!</h3>";
    v.badges.forEach(function (id) {
      var b = badgeById(id);
      h += '<div class="row" style="margin-top:8px"><div style="font-size:32px">' + b.icon + '</div><div style="text-align:left"><b>' + esc(b.name) + '</b><div class="small muted">' + esc(b.desc) + "</div></div></div>";
    });
    h += "</div>";
  }
  if (v.logged) {
    h += '<div class="card" style="width:100%"><h3>How did that feel?</h3><div class="opts three">';
    [["😮‍💨", "Too easy"], ["💪", "Just right"], ["🥵", "Too hard"]].forEach(function (f) {
      h += '<button class="opt ' + (v.feel === f[1] ? "on" : "") + '" onclick="setFeel(\'' + f[1] + '\')"><span class="oi">' + f[0] + "</span>" + f[1] + "</button>";
    });
    h += "</div>";
    if (v.feel === "Too easy" && prof().level < 3) h += '<div class="small muted" style="margin-top:10px">Nice! <a style="color:#FF7A59;font-weight:700" onclick="bumpLevel(1)">Move up to ' + levelNames[prof().level + 1] + "</a> for harder workouts.</div>";
    if (v.feel === "Too hard" && prof().level > 1) h += '<div class="small muted" style="margin-top:10px">That\'s okay! <a style="color:#FF7A59;font-weight:700" onclick="bumpLevel(-1)">Switch to ' + levelNames[prof().level - 1] + "</a> to build up.</div>";
    h += "</div>";
  }
  h += '<button class="btn full" style="margin-top:10px" onclick="stack=[];setTab(\'home\')">Back to home</button>';
  h += "</div>";
  return h;
}

function setFeel(f) {
  var v = stack[stack.length - 1];
  v.feel = f;
  var last = store.history[store.history.length - 1];
  if (last) last.feel = f;
  save();
  render();
}

function bumpLevel(d) {
  store.profile.level = Math.min(3, Math.max(1, store.profile.level + d));
  save();
  toast("Level set to " + levelNames[store.profile.level]);
  render();
}

function showNewBadges(ids) {
  var h = '<div style="text-align:center"><h2>New badge' + (ids.length > 1 ? "s" : "") + "! 🏆</h2>";
  ids.forEach(function (id) {
    var b = badgeById(id);
    h += '<div style="font-size:54px;margin-top:10px">' + b.icon + "</div><b>" + esc(b.name) + '</b><div class="small muted">' + esc(b.desc) + "</div>";
  });
  h += '<button class="btn full" style="margin-top:18px" onclick="closeModal()">Awesome</button></div>';
  openModal(h);
}

var onb = null;

function renderOnboarding() {
  if (!onb) onb = { step: 0, name: "", age: "", gender: "", level: 0, goal: "", place: "", days: 3 };
  var total = 6;
  var h = '<div class="onb">';
  if (onb.step > 0) {
    h += '<div class="dots">';
    for (var i = 1; i <= total; i++) h += '<i class="' + (i === onb.step ? "on" : "") + '"></i>';
    h += "</div>";
  }
  if (onb.step === 0) {
    h += '<div style="padding-top:40px"><div class="logo">💪</div><h1>Welcome to Training</h1><p class="lead">Workouts for any age. Home, gym, boxing offense and defense, stretching and more. For boys and girls, beginners to advanced.</p>';
    h += '<div class="card"><div class="row" style="margin-bottom:10px"><span style="font-size:22px">🏠</span><span>Home and gym workouts</span></div><div class="row" style="margin-bottom:10px"><span style="font-size:22px">🥊</span><span>Boxing offense, defense and combo caller</span></div><div class="row" style="margin-bottom:10px"><span style="font-size:22px">🧘</span><span>Stretching and flexibility</span></div><div class="row" style="margin-bottom:10px"><span style="font-size:22px">📈</span><span>Streaks, badges and personal records</span></div><div class="row"><span style="font-size:22px">🎯</span><span>Plans that fit your age and level</span></div></div></div>';
  }
  if (onb.step === 1) {
    h += '<h1>What\'s your name?</h1><p class="lead">So we can cheer you on.</p><div class="field"><input id="oname" placeholder="Your name" value="' + esc(onb.name) + '" oninput="onb.name=this.value" maxlength="20"></div>';
    h += '<div class="field"><label>How old are you?</label><input id="oage" type="number" inputmode="numeric" placeholder="Age" value="' + esc(onb.age) + '" oninput="onb.age=this.value"></div>';
    h += '<div class="small muted">Your age changes how many reps, how long and which exercises you get, so it\'s safe for you.</div>';
  }
  if (onb.step === 2) {
    h += '<h1>You are a...</h1><p class="lead">Everyone gets the same great workouts. This just picks your avatar.</p><div class="opts three">';
    [["boy", "🧑", "Boy"], ["girl", "👧", "Girl"], ["other", "🙂", "Skip"]].forEach(function (g) {
      h += '<button class="opt ' + (onb.gender === g[0] ? "on" : "") + '" onclick="onb.gender=\'' + g[0] + '\';render()"><span class="oi">' + g[1] + "</span>" + g[2] + "</button>";
    });
    h += "</div>";
  }
  if (onb.step === 3) {
    h += '<h1>Your level</h1><p class="lead">Be honest. You can change it any time.</p><div class="opts" style="grid-template-columns:1fr">';
    [[1, "🌱", "Beginner", "New to working out or coming back"], [2, "🌿", "Intermediate", "I train sometimes and know the basics"], [3, "🌳", "Advanced", "I train a lot and want a challenge"]].forEach(function (l) {
      h += '<button class="opt ' + (onb.level === l[0] ? "on" : "") + '" style="text-align:left;display:flex;align-items:center;gap:12px" onclick="onb.level=' + l[0] + ';render()"><span style="font-size:28px">' + l[1] + "</span><span>" + l[2] + "<small>" + l[3] + "</small></span></button>";
    });
    h += "</div>";
  }
  if (onb.step === 4) {
    h += '<h1>Main goal?</h1><p class="lead">We\'ll build your weekly plan around it.</p><div class="opts">';
    [["strength", "💪", "Get stronger"], ["fit", "❤️", "Get fit and healthy"], ["boxing", "🥊", "Learn boxing"], ["flex", "🧘", "Get flexible"], ["stamina", "⚡", "Build stamina"]].forEach(function (g) {
      h += '<button class="opt ' + (onb.goal === g[0] ? "on" : "") + '" onclick="onb.goal=\'' + g[0] + '\';render()"><span class="oi">' + g[1] + "</span>" + g[2] + "</button>";
    });
    h += "</div>";
  }
  if (onb.step === 5) {
    h += '<h1>Where do you train?</h1><p class="lead">Pick what you have access to.</p><div class="opts three">';
    [["home", "🏠", "Home"], ["gym", "🏋️", "Gym"], ["both", "🔁", "Both"]].forEach(function (g) {
      h += '<button class="opt ' + (onb.place === g[0] ? "on" : "") + '" onclick="onb.place=\'' + g[0] + '\';render()"><span class="oi">' + g[1] + "</span>" + g[2] + "</button>";
    });
    h += "</div>";
  }
  if (onb.step === 6) {
    h += '<h1>Days per week?</h1><p class="lead">Start small. 3 days is perfect for most people.</p><div class="opts three">';
    [2, 3, 4, 5, 6, 7].forEach(function (d) {
      h += '<button class="opt ' + (onb.days === d ? "on" : "") + '" onclick="onb.days=' + d + ';render()"><span class="oi" style="font-weight:900">' + d + "</span>days</button>";
    });
    h += "</div>";
    var a = parseInt(onb.age, 10);
    if (a < 13 && onb.days > 5) h += '<div class="small muted" style="margin-top:12px">For kids, mix workouts with sports and play. Rest days help you grow!</div>';
  }
  h += "</div>";
  h += '<div class="onbfoot">';
  if (onb.step > 1 || (onb.step === 1 && !editingBackup)) h += '<button class="btn ghost" onclick="onb.step-=1;render()">Back</button>';
  if (onb.step === 1 && editingBackup) h += '<button class="btn ghost" onclick="goBack()">Cancel</button>';
  h += '<button class="btn grow" onclick="onbNext()">' + (onb.step === 0 ? "Get started" : onb.step === total ? "Let's go! 🚀" : "Next") + "</button>";
  h += "</div>";
  $("#app").innerHTML = h;
}

function onbNext() {
  if (onb.step === 1) {
    var a = parseInt(onb.age, 10);
    if (!onb.name.trim()) { toast("Enter your name"); return; }
    if (!a || a < 5 || a > 100) { toast("Enter an age between 5 and 100"); return; }
  }
  if (onb.step === 2 && !onb.gender) { toast("Pick one"); return; }
  if (onb.step === 3 && !onb.level) { toast("Pick your level"); return; }
  if (onb.step === 4 && !onb.goal) { toast("Pick a goal"); return; }
  if (onb.step === 5 && !onb.place) { toast("Pick where you train"); return; }
  if (onb.step === 6) {
    var age = parseInt(onb.age, 10);
    var keep = editingBackup || {};
    editingBackup = null;
    store.profile = { name: onb.name.trim(), age: age, group: groupOf(age), gender: onb.gender, level: onb.level, goal: onb.goal, place: onb.place, days: onb.days, joined: keep.joined || todayKey() };
    save();
    onb = null;
    stack = [];
    tab = "home";
    render();
    toast("Your plan is ready 💪");
    return;
  }
  onb.step += 1;
  render();
}

function editProfile() {
  var p = prof();
  onb = { step: 1, name: p.name, age: String(p.age), gender: p.gender, level: p.level, goal: p.goal, place: p.place, days: p.days };
  store.profile = null;
  stack = [];
  editingBackup = p;
  render();
}

var editingBackup = null;

render();
