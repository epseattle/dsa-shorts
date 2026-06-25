/* =========================================================================
   DSA Shorts — app logic
   Endless swipe feed · quiz/single/learn modes · spaced repetition ·
   streaks/XP/daily-goal · confetti/haptics · settings · PWA + offline.
   Vanilla JS, no dependencies. Data comes from window.DSA_DATA (data.js).
   ========================================================================= */
(function () {
  "use strict";

  var APP_VERSION = "2026-06-25b";
  var DATA = window.DSA_DATA || { cards: [], patternPool: [] };
  var CARDS = DATA.cards || [];
  var POOL = DATA.patternPool || [];

  /* commonly-confused pattern families (for "close / related, not wrong") */
  var RELATED = {
    "Two Pointers": ["Sliding Window", "Fast & Slow Pointers"],
    "Sliding Window": ["Two Pointers"],
    "Fast & Slow Pointers": ["Two Pointers", "Linked List"],
    "Linked List": ["Fast & Slow Pointers"],
    "Trees (DFS)": ["BFS", "Graphs (DFS/BFS)", "Backtracking"],
    "BFS": ["Trees (DFS)", "Graphs (DFS/BFS)", "Dijkstra"],
    "Graphs (DFS/BFS)": ["Trees (DFS)", "BFS", "Topological Sort", "Union Find"],
    "Topological Sort": ["Graphs (DFS/BFS)"],
    "Union Find": ["Graphs (DFS/BFS)"],
    "Dijkstra": ["Heap / Priority Queue", "BFS", "Graphs (DFS/BFS)"],
    "Monotonic Stack": ["Stack"],
    "Stack": ["Monotonic Stack"],
    "Heap / Priority Queue": ["Sorting", "Dijkstra"],
    "Dynamic Programming": ["Greedy"],
    "Greedy": ["Dynamic Programming"],
    "Backtracking": ["Trees (DFS)", "Graphs (DFS/BFS)"],
    "Prefix Sum": ["Hash Map / Set"],
    "Matrix": ["Graphs (DFS/BFS)"]
  };

  var GOT_DAYS = [0, 0, 1, 2, 4, 7, 14]; // spaced-rep escalation by "ease"

  /* ---------------------------------------------------------------- storage */
  var KEY = "dsa-shorts-v1";
  var state = load();

  function defaults() {
    return {
      v: 1,
      progress: {},
      saved: {},
      stats: { xp: 0, level: 1, streak: 0, dayDate: null, dayCount: 0,
               combo: 0, totalAnswered: 0, goalDoneDate: null },
      settings: {
        mode: "active", difficulty: "all", order: "smart", theme: "auto",
        reduceMotion: matchMedia("(prefers-reduced-motion: reduce)").matches,
        showTitles: false, showExample: true, goal: 20
      },
      coachSeen: false
    };
  }
  function load() {
    try {
      var s = JSON.parse(localStorage.getItem(KEY));
      if (!s || s.v !== 1) return defaults();
      var d = defaults();
      s.stats = Object.assign(d.stats, s.stats || {});
      s.settings = Object.assign(d.settings, s.settings || {});
      s.progress = s.progress || {};
      s.saved = s.saved || {};
      return s;
    } catch (e) { return defaults(); }
  }
  var saveTimer;
  function save() {
    clearTimeout(saveTimer);
    saveTimer = setTimeout(function () {
      try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) {}
    }, 120);
  }

  /* ------------------------------------------------------------- DOM helpers */
  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  }
  function $(id) { return document.getElementById(id); }
  var feed = $("feed");

  /* --------------------------------------------------------- seeded shuffle */
  function hash(str) { var h = 2166136261; for (var i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
  function mulberry32(a) { return function () { a |= 0; a = (a + 0x6D2B79F5) | 0; var t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  function shuffle(arr, rng) { var a = arr.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(rng() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; }

  function optionsFor(card) {
    var rng = mulberry32(hash(card.slug));
    var correct = card.patterns.slice();
    var pool = POOL.filter(function (p) { return correct.indexOf(p) < 0; });
    var nDistract = Math.min(pool.length, Math.max(3, 5 - correct.length));
    var distract = shuffle(pool, rng).slice(0, nDistract);
    return shuffle(correct.concat(distract), rng);
  }

  /* ----------------------------------------------------------- feed building */
  var appended = [];   // slugs in DOM order
  var history = [];    // recently served (avoid repeats)

  function pool() {
    var diff = state.settings.difficulty;
    var list = diff === "all" ? CARDS : CARDS.filter(function (c) { return c.difficulty === diff; });
    return list.length ? list : CARDS;
  }
  function weightFor(c) {
    var p = state.progress[c.slug], now = Date.now();
    if (!p || !p.seen) return 6;            // unseen first
    if (p.due && p.due <= now) return 4;    // due for review
    if (!p.known) return 2;                 // still learning
    return 0.5;                             // mastered
  }
  function pickCard() {
    var list = pool();
    var avoid = Math.min(history.length, Math.max(0, Math.min(8, list.length - 1)));
    var recent = history.slice(history.length - avoid);
    var cand = list.filter(function (c) { return recent.indexOf(c.slug) < 0; });
    if (!cand.length) cand = list;
    var shuffleMode = state.settings.order === "shuffle";
    var total = 0, weights = cand.map(function (c) { var w = shuffleMode ? 1 : weightFor(c) * (0.6 + Math.random() * 0.8); total += w; return w; });
    var r = Math.random() * total, acc = 0, chosen = cand[0];
    for (var i = 0; i < cand.length; i++) { acc += weights[i]; if (r <= acc) { chosen = cand[i]; break; } }
    history.push(chosen.slug);
    if (history.length > 40) history.shift();
    return chosen;
  }

  function appendCards(n) {
    for (var i = 0; i < n; i++) {
      var card = pickCard();
      var node = buildCard(card);
      feed.appendChild(node);
      appended.push(card.slug);
      io.observe(node);
    }
  }
  function buildFeed() {
    if (io) io.disconnect();
    feed.innerHTML = "";
    appended = []; history = [];
    appendCards(4);
    feed.scrollTo({ top: 0 });
  }

  /* ------------------------------------------------------------- card render */
  function url(slug) { return "https://leetcode.com/problems/" + slug + "/"; }

  function buildCard(card) {
    var mode = state.settings.mode;
    var art = el("article", "card");
    art.dataset.diff = card.difficulty;
    art.dataset.slug = card.slug;
    art._card = card; art._selected = {}; art._revealed = false; art._counted = false; art._mode = mode;

    var scroll = el("div", "card-scroll");

    var pill = el("div", "diff-pill");
    pill.appendChild(el("span", null, card.difficulty));
    pill.appendChild(el("span", "num", " · #" + card.num));
    scroll.appendChild(pill);

    var pw = el("div", "prompt-wrap");
    var prompt = el("p", "prompt", card.paraphrase);
    if (state.settings.showTitles) {
      prompt.appendChild(el("span", "title-reveal", card.title + " · #" + card.num));
    }
    pw.appendChild(prompt);
    if (card.example) pw.appendChild(buildExample(card));
    scroll.appendChild(pw);

    var ans = el("div", "answer");
    if (mode !== "passive") {
      var ask = el("div", "ask");
      ask.appendChild(document.createTextNode(mode === "single" ? "Tap the pattern " : "Which patterns fit? "));
      ask.appendChild(el("span", null, mode === "single" ? "(reveals instantly)" : "tap all that apply"));
      ans.appendChild(ask);

      var chips = el("div", "chips");
      optionsFor(card).forEach(function (label) {
        var chip = el("button", "chip", label);
        chip.type = "button";
        chip.dataset.val = label;
        chip.setAttribute("aria-pressed", "false");
        chip.addEventListener("click", function () { onChip(art, chip); });
        chips.appendChild(chip);
      });
      ans.appendChild(chips);

      var rb = el("button", "btn block reveal-btn", "Reveal answer");
      rb.type = "button";
      if (mode === "single") rb.hidden = true;
      rb.addEventListener("click", function () { toggleReveal(art); });
      ans.appendChild(rb);
    } else {
      var rb2 = el("button", "btn ghost block reveal-btn", "Tap to reveal");
      rb2.type = "button";
      rb2.addEventListener("click", function () { toggleReveal(art); });
      ans.appendChild(rb2);
    }

    var rv = el("div", "reveal"); rv.hidden = true; ans.appendChild(rv);

    var grade = el("div", "grade"); grade.hidden = true;
    [["g-got", "😎 Got it", "got"], ["g-part", "🤔 Partly", "partly"], ["g-rev", "🔁 Review", "review"]]
      .forEach(function (g) {
        var b = el("button", g[0], g[1]); b.type = "button";
        b.addEventListener("click", function () { onGrade(art, g[2]); });
        grade.appendChild(b);
      });
    ans.appendChild(grade);

    var retry = el("button", "btn ghost block retry-btn", "↺ Try again");
    retry.type = "button"; retry.hidden = true;
    retry.addEventListener("click", function () { resetCard(art); });
    ans.appendChild(retry);

    scroll.appendChild(ans);

    var hint = el("div", "swipe-hint");
    hint.appendChild(el("span", "chev", "⌃"));
    hint.appendChild(document.createTextNode("Swipe up for next"));
    scroll.appendChild(hint);
    art.appendChild(scroll);

    // right action rail
    var rail = el("nav", "rail"); rail.setAttribute("aria-label", "Card actions");
    var saveBtn = railBtn("🔖", "Save");
    if (state.saved[card.slug]) saveBtn.classList.add("on");
    saveBtn.addEventListener("click", function () { onSave(card, saveBtn); });
    var lc = el("a", "rail-btn"); lc.href = url(card.slug); lc.target = "_blank"; lc.rel = "noopener";
    lc.setAttribute("aria-label", "Open on LeetCode");
    lc.appendChild(document.createTextNode("↗"));
    rail.appendChild(saveBtn); rail.appendChild(lc);
    art.appendChild(rail);

    return art;
  }
  function railBtn(icon, label) {
    var b = el("button", "rail-btn"); b.type = "button";
    b.setAttribute("aria-label", label);
    b.appendChild(document.createTextNode(icon));
    return b;
  }

  function buildExample(card) {
    var ex = card.example, open = !!state.settings.showExample;
    var wrap = el("div", "example-wrap");
    var btn = el("button", "example-toggle");
    btn.type = "button";
    btn.setAttribute("aria-expanded", open ? "true" : "false");
    btn.textContent = open ? "− Hide example" : "＋ Show example";
    var box = el("div", "example"); box.hidden = !open;
    function row(k, v) {
      var r = el("div", "ex-row");
      r.appendChild(el("span", "ex-k", k));
      r.appendChild(el("code", "ex-v", v));
      return r;
    }
    if (ex.input) box.appendChild(row("Input", ex.input));
    if (ex.output) box.appendChild(row("Output", ex.output));
    if (ex.note) box.appendChild(el("div", "ex-note", "↳ " + ex.note));
    btn.addEventListener("click", function () {
      var nowOpen = box.hidden;
      box.hidden = !nowOpen;
      btn.setAttribute("aria-expanded", nowOpen ? "true" : "false");
      btn.textContent = nowOpen ? "− Hide example" : "＋ Show example";
    });
    wrap.appendChild(btn); wrap.appendChild(box);
    return wrap;
  }

  /* ------------------------------------------------------------- interactions */
  function onChip(art, chip) {
    if (art._revealed) return;
    var label = chip.dataset.val;
    if (state.settings.mode === "single") {
      art._selected = {}; art._selected[label] = true;
      doReveal(art);
      return;
    }
    var on = !art._selected[label];
    art._selected[label] = on;
    if (!on) delete art._selected[label];
    chip.classList.toggle("selected", on);
    chip.setAttribute("aria-pressed", on ? "true" : "false");
    haptic(8);
  }

  function doReveal(art) {
    if (art._revealed) return;
    art._revealed = true;
    var card = art._card;
    var correct = {}; card.patterns.forEach(function (p) { correct[p] = true; });
    var relatedToCorrect = {};
    card.patterns.forEach(function (p) { (RELATED[p] || []).forEach(function (r) { relatedToCorrect[r] = true; }); });

    // colour the chips in place
    var chips = art.querySelectorAll(".chip");
    Array.prototype.forEach.call(chips, function (chip) {
      var label = chip.dataset.val, sel = !!art._selected[label];
      chip.disabled = true;
      chip.classList.remove("selected");
      if (correct[label]) {
        chip.classList.add(sel ? "is-correct" : "is-missed");
        chip.appendChild(mark(sel ? "✓" : "you missed"));
      } else if (sel) {
        if (relatedToCorrect[label]) { chip.classList.add("is-close"); chip.appendChild(mark("≈ close")); }
        else { chip.classList.add("is-wrong"); chip.appendChild(mark("✕")); }
      }
    });

    var panel = art.querySelector(".reveal");
    panel.innerHTML = "";
    panel.appendChild(buildRevealBody(card, art._selected, relatedToCorrect));
    panel.hidden = false;
    art.querySelector(".grade").hidden = false;
    var retryBtn = art.querySelector(".retry-btn"); if (retryBtn) retryBtn.hidden = false;
    var rb = art.querySelector(".reveal-btn"); if (rb) { rb.hidden = false; rb.textContent = "Hide explanation"; }
    var exBox = art.querySelector(".example"), exTog = art.querySelector(".example-toggle");
    if (exBox && !exBox.hidden) { exBox.hidden = true; if (exTog) { exTog.setAttribute("aria-expanded", "false"); exTog.textContent = "＋ Show example"; } }
    art.classList.add("revealed");
    art.classList.remove("collapsed");

    if (!art._counted) { art._counted = true; registerAnswer(card, art._selected, correct); }
    haptic(14);
  }
  function mark(t) { var s = el("span", "mk", t); return s; }

  function toggleReveal(art) {
    if (!art._revealed) { doReveal(art); return; }
    var collapsed = art.classList.toggle("collapsed");
    var panel = art.querySelector(".reveal"); if (panel) panel.hidden = collapsed;
    var grade = art.querySelector(".grade"); if (grade) grade.hidden = collapsed;
    var rb = art.querySelector(".reveal-btn"); if (rb) rb.textContent = collapsed ? "Show explanation" : "Hide explanation";
  }

  function resetCard(art) {
    art._revealed = false;
    art._selected = {};
    Array.prototype.forEach.call(art.querySelectorAll(".chip"), function (chip) {
      chip.disabled = false;
      chip.classList.remove("selected", "is-correct", "is-close", "is-wrong", "is-missed");
      chip.setAttribute("aria-pressed", "false");
      Array.prototype.forEach.call(chip.querySelectorAll(".mk"), function (m) { m.remove(); });
    });
    var rv = art.querySelector(".reveal"); if (rv) { rv.hidden = true; rv.innerHTML = ""; }
    var grade = art.querySelector(".grade"); if (grade) grade.hidden = true;
    var retry = art.querySelector(".retry-btn"); if (retry) retry.hidden = true;
    var rb = art.querySelector(".reveal-btn");
    if (rb) { rb.textContent = art._mode === "passive" ? "Tap to reveal" : "Reveal answer"; rb.hidden = (art._mode === "single"); }
    art.classList.remove("revealed", "collapsed");
    haptic(8);
  }

  function buildRevealBody(card, selected, relatedToCorrect) {
    var frag = document.createDocumentFragment();
    frag.appendChild(el("div", "rv-pattern", card.patterns.join("  +  ")));
    var t = el("div", "rv-title");
    t.appendChild(document.createTextNode(card.title + " · "));
    var a = el("a", null, "#" + card.num + " ↗"); a.href = url(card.slug); a.target = "_blank"; a.rel = "noopener";
    t.appendChild(a);
    frag.appendChild(t);

    // why it fits
    frag.appendChild(section("rv-fits", "Why it fits", card.patterns.map(function (p) {
      return strongLine(p, card.whyTagsFit && card.whyTagsFit[p] ? card.whyTagsFit[p] : "Core technique for this problem.");
    })));

    // why not (curated confusions + any wrong picks)
    var notItems = [], seen = {};
    if (card.whyNot) Object.keys(card.whyNot).forEach(function (p) { seen[p] = 1; notItems.push(strongLine(p, card.whyNot[p])); });
    Object.keys(selected).forEach(function (p) {
      if (card.patterns.indexOf(p) >= 0 || seen[p]) return;
      if (relatedToCorrect[p]) notItems.push(strongLine(p, "Closely related — but the precise pattern here is " + card.patterns.join(" / ") + "."));
      else notItems.push(strongLine(p, "Not the main technique the wording points to here."));
    });
    if (notItems.length) frag.appendChild(section("rv-not", "Why not", notItems));

    // signals
    if (card.signals && card.signals.length) {
      frag.appendChild(section("rv-sig", "Signals to read for", card.signals.map(function (s) { return el("li", null, s); })));
    }

    // approach + complexity
    var meta = el("div", "rv-meta");
    meta.appendChild(el("span", "rv-app", "Approach: " + card.approach));
    meta.appendChild(el("span", "rv-cx", card.complexity));
    frag.appendChild(meta);
    return frag;
  }
  function section(cls, heading, items) {
    var sec = el("div", "rv-sec " + cls);
    sec.appendChild(el("div", "rv-h", heading));
    var ul = el("ul", "rv-list");
    items.forEach(function (li) { ul.appendChild(li); });
    sec.appendChild(ul);
    return sec;
  }
  function strongLine(label, rest) {
    var li = el("li");
    li.appendChild(el("b", null, label + " — "));
    li.appendChild(document.createTextNode(rest));
    return li;
  }

  /* ----------------------------------------------------------------- scoring */
  function prog(slug) {
    var p = state.progress[slug];
    if (!p) { p = { seen: 0, correct: 0, wrong: 0, known: false, ease: 2, due: 0, last: 0 }; state.progress[slug] = p; }
    return p;
  }
  function sameSet(selected, correct) {
    var ks = Object.keys(selected), kc = Object.keys(correct);
    if (ks.length !== kc.length) return false;
    for (var i = 0; i < kc.length; i++) if (!selected[kc[i]]) return false;
    return true;
  }
  function registerActivity() {
    var today = dayStr(0);
    if (state.stats.dayDate !== today) {
      state.stats.streak = (state.stats.dayDate === dayStr(-1)) ? state.stats.streak + 1 : 1;
      state.stats.dayDate = today;
      state.stats.dayCount = 0;
    }
  }
  function registerAnswer(card, selected, correct) {
    var p = prog(card.slug);
    p.seen++; p.last = Date.now();
    if (sameSet(selected, correct)) p.correct++; else p.wrong++;
    registerActivity();
    state.stats.totalAnswered++;
    state.stats.dayCount++;
    addXp(10);
    updateHud();
    checkGoal();
    save();
  }
  function onGrade(art, val) {
    var p = prog(art._card.slug), now = Date.now();
    if (val === "got") {
      p.known = true; p.ease = Math.min(p.ease + 1, 6);
      p.due = now + GOT_DAYS[p.ease] * 86400000;
      state.stats.combo++;
      addXp(5 * Math.min(state.stats.combo, 5));
      if (state.stats.combo === 5 || state.stats.combo === 10 || state.stats.combo === 20) {
        burst(20); toast("🔥 " + state.stats.combo + " in a row!");
      }
    } else if (val === "partly") {
      p.known = false; p.due = now + 45 * 60000; state.stats.combo = 0;
    } else {
      p.known = false; p.ease = 2; p.due = now + 5 * 60000; state.stats.combo = 0;
    }
    updateHud(); save();
    advance(art);
  }
  function onSave(card, btn) {
    var on = !state.saved[card.slug];
    if (on) state.saved[card.slug] = true; else delete state.saved[card.slug];
    btn.classList.toggle("on", on); pop(btn);
    toast(on ? "🔖 Saved to review" : "Removed"); save();
  }
  function onMaster(card, btn) {
    var p = prog(card.slug); p.known = true; p.ease = 6; p.due = Date.now() + GOT_DAYS[6] * 86400000;
    pop(btn); toast("✅ Marked mastered"); save();
  }

  function addXp(n) {
    state.stats.xp += n;
    var lvl = 1 + Math.floor(state.stats.xp / 120);
    if (lvl > state.stats.level) { state.stats.level = lvl; burst(28); toast("⚡ Level " + lvl + "!"); }
  }
  function checkGoal() {
    var today = dayStr(0);
    if (state.stats.dayCount >= state.settings.goal && state.stats.goalDoneDate !== today) {
      state.stats.goalDoneDate = today;
      burst(40); toast("🎉 Daily goal complete!");
    }
  }

  /* --------------------------------------------------------------- navigation */
  function advance(art) {
    var next = art.nextElementSibling;
    if (!next) { appendCards(2); next = art.nextElementSibling; }
    if (next) next.scrollIntoView({ behavior: reduced() ? "auto" : "smooth", block: "start" });
  }

  /* ------------------------------------------------------------- HUD + extras */
  var RING_C = 113.097;
  function updateHud() {
    $("streakVal").textContent = state.stats.streak;
    $("streakBtn").classList.toggle("lit", state.stats.streak > 0);
    $("goalCount").textContent = state.stats.dayCount;
    var frac = Math.min(state.stats.dayCount / Math.max(1, state.settings.goal), 1);
    $("goalRing").style.strokeDashoffset = String(RING_C * (1 - frac));
  }
  function toast(msg) {
    var t = $("toast"); t.textContent = msg; t.hidden = false;
    clearTimeout(t._timer); t._timer = setTimeout(function () { t.hidden = true; }, 1900);
  }
  function pop(node) { node.classList.remove("pop"); void node.offsetWidth; node.classList.add("pop"); }
  function reduced() { return state.settings.reduceMotion || matchMedia("(prefers-reduced-motion: reduce)").matches; }
  function haptic(ms) { if (!reduced() && navigator.vibrate) { try { navigator.vibrate(ms); } catch (e) {} } }
  var CONFETTI = ["#818cf8", "#c084fc", "#e879f9", "#34d399", "#fbbf24", "#22d3ee"];
  function burst(n) {
    if (reduced()) return;
    var box = $("confetti");
    for (var i = 0; i < n; i++) {
      var p = el("i");
      p.style.left = Math.random() * 100 + "%";
      p.style.background = CONFETTI[i % CONFETTI.length];
      p.style.setProperty("--dur", (1.8 + Math.random()) + "s");
      p.style.transform = "rotate(" + (Math.random() * 360) + "deg)";
      p.style.animationDelay = (Math.random() * 0.2) + "s";
      box.appendChild(p);
      (function (node) { setTimeout(function () { node.remove(); }, 3200); })(p);
    }
  }

  /* ------------------------------------------------------- intersection / view */
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (e.intersectionRatio < 0.6) return;
      var art = e.target;
      if (!art._entered) { art._entered = true; art.classList.add("enter"); }
      var idx = Array.prototype.indexOf.call(feed.children, art);
      if (idx >= feed.children.length - 3) appendCards(3);
      if (state.settings.mode === "passive" && !art._revealed) {
        setTimeout(function () { if (!art._revealed) doReveal(art); }, 480);
      }
    });
  }, { root: feed, threshold: [0.6] });

  /* ------------------------------------------------------------- date helpers */
  function dayStr(offset) { var d = new Date(); d.setDate(d.getDate() + offset); return d.toISOString().slice(0, 10); }

  /* ----------------------------------------------------------------- settings */
  function openSheet() { $("scrim").hidden = false; $("sheet").hidden = false; syncSheet(); }
  function closeSheet() { $("scrim").hidden = true; $("sheet").hidden = true; }
  function syncSheet() {
    setSeg("mode", state.settings.mode);
    setSeg("difficulty", state.settings.difficulty);
    setSeg("order", state.settings.order);
    setSeg("theme", state.settings.theme);
    $("goalInput").value = state.settings.goal;
    $("reduceMotion").checked = state.settings.reduceMotion;
    $("showTitles").checked = state.settings.showTitles;
    $("showExample").checked = state.settings.showExample;
  }
  function setSeg(group, val) {
    var segs = document.querySelectorAll('.seg[data-group="' + group + '"] button');
    Array.prototype.forEach.call(segs, function (b) { b.classList.toggle("active", b.dataset.val === val); });
  }
  function wireSeg(group, handler) {
    var seg = document.querySelector('.seg[data-group="' + group + '"]');
    seg.addEventListener("click", function (e) {
      var b = e.target.closest("button"); if (!b) return;
      handler(b.dataset.val); setSeg(group, b.dataset.val);
    });
  }
  function applyTheme(theme) {
    var root = document.documentElement, light;
    if (theme === "light") light = true;
    else if (theme === "dark") light = false;
    else light = matchMedia("(prefers-color-scheme: light)").matches;
    if (light) root.setAttribute("data-theme", "light"); else root.removeAttribute("data-theme");
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute("content", light ? "#eef0f7" : "#0a0c11");
  }
  function applyMotion() { document.documentElement.classList.toggle("reduce-motion", state.settings.reduceMotion); }

  /* --------------------------------------------------------------- PWA / install */
  var deferredPrompt = null;
  window.addEventListener("beforeinstallprompt", function (e) {
    e.preventDefault(); deferredPrompt = e; $("installBtn").hidden = false;
  });
  function maybeIosHint() {
    var ios = /iphone|ipad|ipod/i.test(navigator.userAgent);
    var standalone = ("standalone" in navigator && navigator.standalone) || matchMedia("(display-mode: standalone)").matches;
    if (ios && !standalone) $("iosHint").hidden = false;
  }
  function registerSW() {
    if (!("serviceWorker" in navigator)) return;
    // Only use a service worker on the deployed HTTPS site. On http/localhost
    // previews, proactively remove any stale worker so updated files always load.
    if (location.protocol === "https:") {
      window.addEventListener("load", function () {
        navigator.serviceWorker.register("sw.js").then(function (reg) { try { reg.update(); } catch (e) {} }).catch(function () {});
      });
      var refreshing = false;
      navigator.serviceWorker.addEventListener("controllerchange", function () {
        if (refreshing) return; refreshing = true; location.reload();
      });
    } else {
      navigator.serviceWorker.getRegistrations().then(function (rs) { rs.forEach(function (r) { r.unregister(); }); }).catch(function () {});
      if (window.caches && caches.keys) { caches.keys().then(function (ks) { ks.forEach(function (k) { caches.delete(k); }); }).catch(function () {}); }
    }
  }

  /* ----------------------------------------------------------------- keyboard */
  document.addEventListener("keydown", function (e) {
    if (!$("sheet").hidden) { if (e.key === "Escape") closeSheet(); return; }
    var active = currentCard();
    if (!active) return;
    if (e.key === "ArrowDown" || e.key === "j") { e.preventDefault(); advance(active); }
    else if (e.key === "ArrowUp" || e.key === "k") { e.preventDefault(); var prev = active.previousElementSibling; if (prev) prev.scrollIntoView({ behavior: reduced() ? "auto" : "smooth", block: "start" }); }
    else if (e.key === "Enter") { e.preventDefault(); if (active._revealed) advance(active); else doReveal(active); }
    else if (e.key === "s") { var sb = active.querySelector('.rail-btn[aria-label="Save"]'); if (sb) sb.click(); }
    else if (e.key === "r") { resetCard(active); }
    else if (e.key === "e") { var et = active.querySelector(".example-toggle"); if (et) et.click(); }
    else if (/^[1-9]$/.test(e.key)) { var chips = active.querySelectorAll(".chip"); var i = parseInt(e.key, 10) - 1; if (chips[i]) chips[i].click(); }
  });
  function currentCard() {
    var mid = feed.scrollTop + feed.clientHeight / 2;
    var kids = feed.children;
    for (var i = 0; i < kids.length; i++) {
      if (kids[i].offsetTop <= mid && kids[i].offsetTop + kids[i].offsetHeight > mid) return kids[i];
    }
    return kids[0];
  }

  /* --------------------------------------------------------------------- init */
  function init() {
    if (!CARDS.length) { feed.appendChild(el("p", "kicker", "No cards loaded.")); return; }

    applyTheme(state.settings.theme);
    applyMotion();
    updateHud();
    var av = $("appVersion"); if (av) av.textContent = "DSA Shorts · build " + APP_VERSION;

    $("settingsBtn").addEventListener("click", openSheet);
    $("scrim").addEventListener("click", closeSheet);
    $("goalBtn").addEventListener("click", openSheet);

    wireSeg("mode", function (v) { state.settings.mode = v; save(); buildFeed(); closeSheet(); });
    wireSeg("difficulty", function (v) { state.settings.difficulty = v; save(); buildFeed(); });
    wireSeg("order", function (v) { state.settings.order = v; save(); buildFeed(); });
    wireSeg("theme", function (v) { state.settings.theme = v; applyTheme(v); save(); });

    $("goalInput").addEventListener("change", function () {
      var g = Math.max(5, Math.min(200, parseInt(this.value, 10) || 20));
      state.settings.goal = g; this.value = g; updateHud(); save();
    });
    $("reduceMotion").addEventListener("change", function () { state.settings.reduceMotion = this.checked; applyMotion(); save(); });
    $("showTitles").addEventListener("change", function () { state.settings.showTitles = this.checked; save(); buildFeed(); });
    $("showExample").addEventListener("change", function () { state.settings.showExample = this.checked; save(); buildFeed(); });
    $("installBtn").addEventListener("click", function () {
      if (deferredPrompt) { deferredPrompt.prompt(); deferredPrompt = null; $("installBtn").hidden = true; }
    });
    $("resetBtn").addEventListener("click", function () {
      if (!confirm("Reset all progress, streak and saved cards?")) return;
      var settings = state.settings, coach = state.coachSeen;
      state = defaults(); state.settings = settings; state.coachSeen = coach;
      save(); updateHud(); buildFeed(); closeSheet(); toast("Progress reset");
    });

    maybeIosHint();
    registerSW();

    buildFeed();

    if (!state.coachSeen) {
      $("coach").hidden = false;
      $("coachClose").addEventListener("click", function () {
        $("coach").hidden = true; state.coachSeen = true; save();
      });
    }
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
