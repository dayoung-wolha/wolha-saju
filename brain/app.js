/* 월하 · 오늘의 두뇌 트레이닝 — 앱 로직 (서버·AI 없이 기기 안에서만 계산)
   build 20261212-2 — 스크린샷 교체 후 재요청 */
(function () {
  "use strict";

  var KEY = "wolha.brain.v1";
  var APP = "wolha-brain";
  var AD_GROUP = "ait.v2.live.3e6f7e80fb4e467e";
  var NOTIFY_CODE = "wolha-brain-daily";

  var MEM_ROUNDS = [4, 5];
  var RXN_TRIALS = 6;
  var CALC_N = 5;

  var COLORS = [
    { n: "빨강", c: "#F04452" },
    { n: "파랑", c: "#3182F6" },
    { n: "노랑", c: "#F5A623" },
    { n: "초록", c: "#0CA678" }
  ];

  /* ── 유틸 ─────────────────────────────────── */
  function pad(n) { return n < 10 ? "0" + n : "" + n; }
  function ymd(d) { return d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate()); }
  function dateKR(d) {
    var w = ["일", "월", "화", "수", "목", "금", "토"][d.getDay()];
    return (d.getMonth() + 1) + "월 " + d.getDate() + "일 " + w + "요일";
  }
  function shortKR(s) {
    var p = s.split("-");
    return Number(p[1]) + "/" + Number(p[2]);
  }
  function now() {
    if (window.performance && performance.now) return performance.now();
    return Date.now();
  }
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function average(a) {
    if (!a.length) return 1500;
    var s = 0;
    for (var i = 0; i < a.length; i++) s += a[i];
    return s / a.length;
  }

  var today = new Date();
  var TODAY = ymd(today);

  /* ── 저장 ─────────────────────────────────── */
  function loadStore() {
    try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; }
  }
  function saveStore(patch) {
    var s = loadStore();
    for (var k in patch) if (Object.prototype.hasOwnProperty.call(patch, k)) s[k] = patch[k];
    try { localStorage.setItem(KEY, JSON.stringify(s)); } catch (e) {}
    return s;
  }
  function history() {
    var s = loadStore();
    return s.history && typeof s.history === "object" ? s.history : {};
  }

  /* ── 점수 ─────────────────────────────────── */
  function gradeOf(s) { return s >= 85 ? "S" : s >= 70 ? "A" : s >= 55 ? "B" : "C"; }

  function computeRec() {
    var memS = Math.round((state.mem.correct / (MEM_ROUNDS[0] + MEM_ROUNDS[1])) * 100);
    var acc = state.rxn.correct / RXN_TRIALS;
    var avg = average(state.rxn.times);
    var speed = clamp((1100 - avg) / 8, 0, 100);
    var rxnS = Math.round(acc * 70 + speed * 0.3);
    var calcS = Math.round((state.calc.correct / CALC_N) * 100);

    var total = Math.round(memS * 0.34 + rxnS * 0.33 + calcS * 0.33);
    var age = clamp(Math.round(72 - total * 0.52), 20, 70);

    return {
      date: TODAY,
      score: total,
      age: age,
      grade: gradeOf(total),
      mem: memS,
      rxn: rxnS,
      calc: calcS,
      memCorrect: state.mem.correct,
      memTotal: MEM_ROUNDS[0] + MEM_ROUNDS[1],
      rxnCorrect: state.rxn.correct,
      rxnTotal: RXN_TRIALS,
      rxnAvg: Math.round(avg),
      calcCorrect: state.calc.correct,
      calcTotal: CALC_N,
      at: new Date().toISOString()
    };
  }

  function prevRec() {
    var h = history();
    var best = null;
    for (var k in h) {
      if (!Object.prototype.hasOwnProperty.call(h, k)) continue;
      if (k >= TODAY) continue;
      if (!best || k > best.date) best = h[k];
    }
    return best;
  }

  function capOf(r) {
    var areas = [
      { k: "기억력", v: r.mem },
      { k: "반응 속도", v: r.rxn },
      { k: "계산", v: r.calc }
    ];
    areas.sort(function (a, b) { return a.v - b.v; });
    var weak = areas[0], strong = areas[2];

    if (r.score >= 85) return "오늘 기록이 아주 좋아요. " + strong.k + "이 특히 강해요.";
    if (r.score >= 70) return strong.k + "이 강해요. " + weak.k + "만 1분 더 쓰면 더 올라가요.";
    if (r.score >= 55) return "평소 기록이에요. " + weak.k + "을 오늘 한 번 더 연습해 보세요.";
    return "오늘은 " + weak.k + "이 조금 흔들렸어요. 한 번 더 하면 금방 올라가요.";
  }

  /* ── 화면 전환 ────────────────────────────── */
  var V_START = document.getElementById("view-start");
  var V_STAGE = document.getElementById("view-stage");
  var V_RESULT = document.getElementById("view-result");
  var stageArea = document.getElementById("stage-area");
  var stageFoot = document.getElementById("stage-foot");
  var padEl = document.getElementById("pad");
  var stageStep = document.getElementById("stage-step");
  var stageTitle = document.getElementById("stage-title");
  var stageSub = document.getElementById("stage-sub");
  var stageDots = document.getElementById("stage-dots");

  function show(which) {
    V_START.hidden = which !== "start";
    V_STAGE.hidden = which !== "stage";
    V_RESULT.hidden = which !== "result";
    window.scrollTo(0, 0);
  }

  function setHead(step, title, sub) {
    stageStep.textContent = step + " / 3";
    stageTitle.textContent = title;
    stageSub.textContent = sub;
    var dots = "";
    for (var i = 1; i <= 3; i++) dots += "<i" + (i <= step ? ' class="on"' : "") + "></i>";
    stageDots.innerHTML = dots;
  }

  /* ── 타이머 관리 ──────────────────────────── */
  var timers = [];
  function after(ms, fn) {
    var id = setTimeout(fn, ms);
    timers.push(id);
    return id;
  }
  function clearTimers() {
    for (var i = 0; i < timers.length; i++) clearTimeout(timers[i]);
    timers = [];
  }

  /* ── 상태 ─────────────────────────────────── */
  var state = {
    mem: { roundIdx: 0, correct: 0, total: 0, target: [], entered: [] },
    rxn: { idx: 0, correct: 0, times: [], t0: 0, cur: null },
    calc: { idx: 0, correct: 0, items: [], t0: 0 },
    rec: null
  };

  /* ── 1단계: 숫자 기억 ─────────────────────── */
  function randDigits(n) {
    var pool = [1, 2, 3, 4, 5, 6, 7, 8, 9];
    var out = [];
    for (var i = 0; i < n; i++) {
      var j = Math.floor(Math.random() * pool.length);
      out.push(pool.splice(j, 1)[0]);
    }
    return out;
  }

  function startMem() {
    state.mem = { roundIdx: 0, correct: 0, total: 0, target: [], entered: [] };
    setHead(1, "숫자를 기억해 보세요", "잠깐 보여 드려요. 순서대로 기억해 주세요.");
    padEl.hidden = true;
    padEl.innerHTML = "";
    memRound();
  }

  function memRound() {
    if (state.mem.roundIdx >= MEM_ROUNDS.length) { finishMem(); return; }
    var n = MEM_ROUNDS[state.mem.roundIdx];
    state.mem.target = randDigits(n);
    state.mem.entered = [];

    var dur = 1000 + n * 320;
    var cells = "";
    for (var i = 0; i < n; i++) cells += '<span class="mem-digit">' + state.mem.target[i] + "</span>";
    stageArea.innerHTML =
      '<div class="mem-stage">' +
        '<div class="mem-digits">' + cells + "</div>" +
        '<div class="mem-timer"><i id="mem-bar"></i></div>' +
        '<p class="mem-tip">' + n + "자리 숫자예요</p>" +
      "</div>";

    var bar = document.getElementById("mem-bar");
    if (bar) {
      bar.style.transition = "none";
      bar.style.width = "100%";
      requestAnimationFrame(function () {
        requestAnimationFrame(function () {
          bar.style.transition = "width " + dur + "ms linear";
          bar.style.width = "0%";
        });
      });
    }
    after(dur, memInput);
  }

  function memInput() {
    var n = state.mem.target.length;
    var slots = "";
    for (var i = 0; i < n; i++) {
      var v = state.mem.entered[i];
      slots += '<span class="mem-digit ' + (v ? "filled" : "empty") + '">' + (v ? v : "") + "</span>";
    }
    stageArea.innerHTML =
      '<div class="mem-stage">' +
        '<div class="mem-digits">' + slots + "</div>" +
        '<p class="mem-tip">보았던 순서대로 눌러 주세요</p>' +
        '<p class="mem-fb" id="mem-fb"></p>' +
      "</div>";
    buildPad();
  }

  function fillSlots() {
    var n = state.mem.target.length;
    var slots = document.querySelectorAll(".mem-digit");
    for (var i = 0; i < n; i++) {
      var v = state.mem.entered[i];
      var el = slots[i];
      if (!el) continue;
      el.textContent = v ? v : "";
      el.className = "mem-digit " + (v ? "filled" : "empty");
    }
  }

  function buildPad() {
    var keys = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "del", "0", "ok"];
    var html = "";
    for (var i = 0; i < keys.length; i++) {
      var k = keys[i];
      if (k === "del") html += '<button type="button" class="del" data-k="del">지우기</button>';
      else if (k === "ok") html += '<button type="button" class="del" data-k="ok">확인</button>';
      else html += '<button type="button" data-k="' + k + '">' + k + "</button>";
    }
    padEl.innerHTML = html;
    padEl.hidden = false;
    var btns = padEl.querySelectorAll("button");
    for (var j = 0; j < btns.length; j++) {
      btns[j].addEventListener("click", function (e) {
        var k = e.currentTarget.getAttribute("data-k");
        onPad(k);
      });
    }
  }

  function onPad(k) {
    var n = state.mem.target.length;
    if (k === "del") {
      state.mem.entered.pop();
      fillSlots();
      return;
    }
    if (k === "ok") { memCheck(); return; }
    if (state.mem.entered.length >= n) return;
    state.mem.entered.push(Number(k));
    fillSlots();
  }

  function memCheck() {
    var n = state.mem.target.length;
    if (state.mem.entered.length < n) {
      var fb = document.getElementById("mem-fb");
      if (fb) { fb.textContent = n + "자리를 다 채운 뒤 확인을 눌러 주세요."; fb.className = "mem-fb miss"; }
      return;
    }
    var ok = 0;
    for (var i = 0; i < n; i++) if (state.mem.entered[i] === state.mem.target[i]) ok++;
    state.mem.correct += ok;
    state.mem.roundIdx++;

    var fb2 = document.getElementById("mem-fb");
    if (fb2) {
      fb2.textContent = n + "개 중 " + ok + "개 맞혔어요";
      fb2.className = "mem-fb" + (ok === n ? "" : " miss");
    }
    var pad2 = document.getElementById("pad");
    if (pad2) pad2.hidden = true;

    after(950, function () {
      if (state.mem.roundIdx >= MEM_ROUNDS.length) { finishMem(); return; }
      memRound();
    });
  }

  function finishMem() {
    padEl.hidden = true;
    after(120, startRxn);
  }

  /* ── 2단계: 색깔 반응 ─────────────────────── */
  function startRxn() {
    state.rxn = { idx: 0, correct: 0, times: [], t0: 0, cur: null };
    setHead(2, "글자 색을 고르세요", "글자의 뜻이 아니라 실제 색을 빠르게 눌러 주세요.");
    padEl.hidden = true;
    rxnRound();
  }

  function rxnRound() {
    if (state.rxn.idx >= RXN_TRIALS) { finishRxn(); return; }
    var wi = Math.floor(Math.random() * COLORS.length);
    var ii = Math.floor(Math.random() * COLORS.length);
    while (ii === wi) ii = Math.floor(Math.random() * COLORS.length);
    state.rxn.cur = { wi: wi, ii: ii };

    var btns = "";
    for (var i = 0; i < COLORS.length; i++) {
      btns += '<button type="button" data-i="' + i + '">' +
        '<span class="dot" style="background:' + COLORS[i].c + '"></span>' + COLORS[i].n +
        "</button>";
    }
    stageArea.innerHTML =
      '<div class="strue-stage">' +
        '<div class="strue-word" style="color:' + COLORS[ii].c + '">' + COLORS[wi].n + "</div>" +
        '<div class="strue-btns">' + btns + "</div>" +
        '<p class="strue-fb" id="rxn-fb"></p>' +
      "</div>";
    stageFoot.innerHTML = '<p class="mem-tip" style="text-align:center">' +
      (state.rxn.idx + 1) + "번째 · " + RXN_TRIALS + "문제 중</p>";

    var list = document.querySelectorAll(".strue-btns button");
    for (var j = 0; j < list.length; j++) list[j].addEventListener("click", onRxnTap);
    state.rxn.t0 = now();
  }

  function onRxnTap(e) {
    var btn = e.currentTarget;
    var pick = Number(btn.getAttribute("data-i"));
    var dt = now() - state.rxn.t0;
    var ok = pick === state.rxn.cur.ii;

    state.rxn.times.push(dt);
    if (ok) state.rxn.correct++;
    state.rxn.idx++;

    var all = document.querySelectorAll(".strue-btns button");
    for (var i = 0; i < all.length; i++) all[i].disabled = true;

    var fb = document.getElementById("rxn-fb");
    if (fb) {
      fb.textContent = ok ? "정확해요 · " + (dt / 1000).toFixed(2) + "초" : "색을 다시 확인해 보세요";
      fb.className = "strue-fb" + (ok ? "" : " miss");
    }
    after(ok ? 420 : 760, rxnRound);
  }

  function finishRxn() {
    after(120, startCalc);
  }

  /* ── 3단계: 빠른 계산 ─────────────────────── */
  function makeCalcItems(n) {
    var items = [];
    for (var i = 0; i < n; i++) {
      var kind = i % 3;
      var a, b, ans, text;
      if (kind === 0) {
        a = 12 + Math.floor(Math.random() * 37);
        b = 6 + Math.floor(Math.random() * 24);
        ans = a + b; text = a + " + " + b;
      } else if (kind === 1) {
        a = 35 + Math.floor(Math.random() * 55);
        b = 6 + Math.floor(Math.random() * (a - 20));
        ans = a - b; text = a + " − " + b;
      } else {
        a = 3 + Math.floor(Math.random() * 7);
        b = 3 + Math.floor(Math.random() * 7);
        ans = a * b; text = a + " × " + b;
      }

      var opts = [ans];
      var guard = 0;
      while (opts.length < 4 && guard < 60) {
        guard++;
        var d = [1, -1, 2, -2, 3, -3, 10, -10][Math.floor(Math.random() * 8)];
        var v = ans + d;
        if (v > 0 && opts.indexOf(v) === -1) opts.push(v);
      }
      while (opts.length < 4) opts.push(ans + opts.length + 1);
      for (var s = opts.length - 1; s > 0; s--) {
        var r = Math.floor(Math.random() * (s + 1));
        var t = opts[s]; opts[s] = opts[r]; opts[r] = t;
      }
      items.push({ text: text, ans: ans, opts: opts });
    }
    return items;
  }

  function startCalc() {
    state.calc = { idx: 0, correct: 0, items: makeCalcItems(CALC_N), t0: now() };
    setHead(3, "빠르게 계산해 보세요", "눈으로 풀어 정답을 눌러 주세요. 다섯 문제예요.");
    padEl.hidden = true;
    stageFoot.innerHTML = "";
    calcRound();
  }

  function calcRound() {
    if (state.calc.idx >= state.calc.items.length) { finishCalc(); return; }
    var it = state.calc.items[state.calc.idx];
    var opts = "";
    for (var i = 0; i < it.opts.length; i++) {
      opts += '<button type="button" data-v="' + it.opts[i] + '">' + it.opts[i] + "</button>";
    }
    stageArea.innerHTML =
      '<div class="calc-stage">' +
        '<p class="calc-q">' + it.text + "</p>" +
        '<div class="calc-opts" id="calc-opts">' + opts + "</div>" +
        '<p class="calc-prog">' + (state.calc.idx + 1) + " / " + state.calc.items.length + "</p>" +
      "</div>";

    var list = document.querySelectorAll("#calc-opts button");
    for (var j = 0; j < list.length; j++) list[j].addEventListener("click", onCalcTap);
  }

  function onCalcTap(e) {
    var btn = e.currentTarget;
    var v = Number(btn.getAttribute("data-v"));
    var it = state.calc.items[state.calc.idx];
    var ok = v === it.ans;
    if (ok) state.calc.correct++;
    state.calc.idx++;

    var all = document.querySelectorAll("#calc-opts button");
    for (var i = 0; i < all.length; i++) {
      all[i].disabled = true;
      if (Number(all[i].getAttribute("data-v")) === it.ans) all[i].className = "ok";
    }
    if (!ok) btn.className = "no";

    after(ok ? 420 : 760, calcRound);
  }

  function finishCalc() {
    var rec = computeRec();
    var s = loadStore();
    var h = (s.history && typeof s.history === "object") ? s.history : {};
    h[TODAY] = rec;
    saveStore({ history: h, attempts: (s.attempts || 0) + 1, last: TODAY });
    state.rec = rec;
    after(160, function () {
      renderResult();
      show("result");
    });
  }

  /* ── 결과 화면 ────────────────────────────── */
  function paintAreas(r) {
    var vals = [r.mem, r.rxn, r.calc];
    var descs = [
      r.memTotal + "개 중 " + r.memCorrect + "개를 순서대로 맞혔어요",
      r.rxnTotal + "문제 중 " + r.rxnCorrect + "개 정확 · 평균 " + (r.rxnAvg / 1000).toFixed(2) + "초",
      r.calcTotal + "문제 중 " + r.calcCorrect + "개 정답"
    ];
    for (var i = 0; i < 3; i++) {
      document.getElementById("area-v-" + i).textContent = vals[i] + "점";
      document.getElementById("area-fill-" + i).style.width = Math.max(3, vals[i]) + "%";
      document.getElementById("area-d-" + i).textContent = descs[i];
    }
  }

  function renderCompare(r) {
    var prev = prevRec();
    var t = document.getElementById("cmp-t");
    var b = document.getElementById("cmp-b");

    if (!prev) {
      t.textContent = "어제 기록 없음";
      b.innerHTML = "오늘 기록이 첫 기록이에요. 내일 한 번 더 하면 어제와 비교해 드려요.";
      return;
    }
    var d = r.score - prev.score;
    var when = shortKR(prev.date) + " · " + prev.score + "점";
    var head;
    if (d > 0) head = '어제보다 <span class="up">+' + d + "점</span> 올랐어요!";
    else if (d < 0) head = '어제보다 <span class="down">' + d + "점</span> 내려갔어요";
    else head = "어제와 같은 점수예요";

    function one(name, cur, old) {
      var v = cur - old;
      if (v === 0) return name + " 그대로";
      return name + (v > 0 ? " +" : " ") + v;
    }
    var detail = [
      one("기억력", r.mem, prev.mem),
      one("반응", r.rxn, prev.rxn),
      one("계산", r.calc, prev.calc)
    ].join(" · ");

    t.textContent = "어제 기록 (" + when + ")";
    b.innerHTML = head + "<br />" + detail;
  }

  function renderWeek() {
    var h = history();
    var keys = [];
    for (var k in h) if (Object.prototype.hasOwnProperty.call(h, k)) keys.push(k);
    keys.sort();
    keys = keys.slice(-7);

    var list = document.getElementById("week-list");
    var empty = document.getElementById("week-empty");
    if (!keys.length) {
      list.innerHTML = "";
      empty.hidden = false;
      return;
    }
    empty.hidden = true;
    var html = "";
    for (var i = 0; i < keys.length; i++) {
      var rec = h[keys[i]];
      var isToday = keys[i] === TODAY;
      html += '<div class="week-row">' +
        '<span class="week-d">' + (isToday ? "오늘" : shortKR(keys[i])) + "</span>" +
        '<span class="week-bar"><i style="width:' + Math.max(3, rec.score) + '%"></i></span>' +
        '<span class="week-v">' + rec.score + "</span>" +
      "</div>";
    }
    list.innerHTML = html;
  }

  function deepSpec() {
    var r = state.rec;
    if (!r) return { lead: "", rows: [], notes: [] };
    var memNote = r.mem >= 70
      ? "숫자를 덩어리로 묶어 기억하는 힘이 좋아요. 다음엔 6자리에 도전해 보세요."
      : "숫자를 2~3개씩 끊어 소리 내어 되뇌면 기억이 오래가요. 오늘은 4자리부터 다시 해 보세요.";
    var rxnNote = r.rxn >= 70
      ? "색을 빠르게 가려내는 힘이 좋아요. 글자를 읽지 않고 색만 보는 습관이 잘 잡혔어요."
      : "글자를 읽으려는 습관이 속도를 늦춰요. 색 덩어리만 먼저 보고 누르면 0.2초는 줄어요.";
    var calcNote = r.calc >= 70
      ? "암산이 정확해요. 두 자리 덧셈도 흔들리지 않았어요."
      : "10 단위로 끊어 더하면 빨라져요. 예를 들어 38+27은 38+30=68, +7=75처럼요.";

    return {
      lead: "오늘 기록을 영역별로 풀어 봤어요. 센 곳은 그대로 두고 약한 곳만 1분 더 쓰면 돼요.",
      rows: [
        { k: "기억력", pct: r.mem, label: r.memCorrect + "/" + r.memTotal + " · " + r.mem + "점" },
        { k: "반응", pct: r.rxn, label: (r.rxnAvg / 1000).toFixed(2) + "초 · " + r.rxn + "점" },
        { k: "계산", pct: r.calc, label: r.calcCorrect + "/" + r.calcTotal + " · " + r.calc + "점" }
      ],
      notes: [
        { t: "기억력 훈련", b: memNote },
        { t: "반응 훈련", b: rxnNote },
        { t: "계산 훈련", b: calcNote },
        { t: "오늘 해 볼 1분", b: "숫자 5개를 3초 보고 되뇌기 → 색깔 훈련은 글자 대신 색만 보기 → 38+27처럼 두 자리 덧셈을 10 단위로 끊어 풀기. 세 가지를 1분에 담아 보세요." }
      ],
      foot: "훈련 기록으로 계산한 재미용 지표예요. 의학적 진단이 아니에요."
    };
  }

  function paintDeepIfUnlocked() {
    var s = loadStore();
    var d = new Date();
    var key = "deep:" + d.getFullYear() + "-" + (d.getMonth() + 1) + "-" + d.getDate() + "|" + APP;
    if (s[key] && window.TK) {
      var body = document.getElementById("tk-deep-body");
      var lock = document.getElementById("tk-deep-lock");
      try { window.TK.renderDeep(body, deepSpec()); } catch (e) { return; }
      body.hidden = false;
      if (lock) lock.hidden = true;
    }
  }

  function renderResult() {
    var r = state.rec;
    if (!r) {
      var h = history();
      if (h[TODAY]) r = h[TODAY];
      else {
        var keys = [];
        for (var k in h) if (Object.prototype.hasOwnProperty.call(h, k)) keys.push(k);
        keys.sort();
        if (keys.length) r = h[keys[keys.length - 1]];
      }
    }
    if (!r) return;
    state.rec = r;

    document.getElementById("res-date").textContent = r.date === TODAY
      ? dateKR(today) + " 기록"
      : shortKR(r.date) + " 기록";
    document.getElementById("res-grade").textContent = r.grade;
    document.getElementById("res-score").textContent = r.score;
    document.getElementById("res-age").textContent = r.age;
    document.getElementById("res-cap").textContent = capOf(r);
    paintAreas(r);
    renderCompare(r);
    renderWeek();
    paintDeepIfUnlocked();
  }

  /* ── 공유 카드 (1080×1350) ─────────────────── */
  var FONT = "'Apple SD Gothic Neo','Malgun Gothic','Noto Sans KR',sans-serif";

  function roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }
  function wrap(ctx, text, maxWidth, maxLines) {
    var words = String(text).split(" ");
    var lines = [], line = "";
    for (var i = 0; i < words.length; i++) {
      var t = line ? line + " " + words[i] : words[i];
      if (ctx.measureText(t).width > maxWidth && line) { lines.push(line); line = words[i]; }
      else line = t;
    }
    if (line) lines.push(line);
    if (maxLines && lines.length > maxLines) {
      lines = lines.slice(0, maxLines);
      var last = lines[maxLines - 1];
      while (last.length > 1 && ctx.measureText(last + "…").width > maxWidth) last = last.slice(0, -1);
      lines[maxLines - 1] = last.replace(/[,\s]+$/, "") + "…";
    }
    return lines;
  }

  function drawShare() {
    var W = 1080, H = 1350;
    var r = state.rec || history()[TODAY];
    if (!r) return Promise.resolve(null);

    var cv = document.createElement("canvas");
    cv.width = W; cv.height = H;
    var x = cv.getContext("2d");

    x.fillStyle = "#F7F8FA";
    x.fillRect(0, 0, W, H);

    // 상단 브랜드 띠
    var g = x.createLinearGradient(0, 0, W, 300);
    g.addColorStop(0, "#4B3AA8");
    g.addColorStop(1, "#6A55CB");
    x.fillStyle = g;
    x.fillRect(0, 0, W, 300);

    x.textAlign = "left";
    x.fillStyle = "rgba(255,255,255,0.72)";
    x.font = "700 24px " + FONT;
    x.fillText("오늘의 두뇌 트레이닝", 64, 96);

    x.fillStyle = "#FFFFFF";
    x.font = "800 52px " + FONT;
    x.fillText(dateKR(new Date(r.date + "T00:00:00")), 64, 168);

    x.fillStyle = "rgba(255,255,255,0.62)";
    x.font = "600 22px " + FONT;
    x.fillText("1분 3단계 훈련 기록", 64, 214);

    // 점수 카드
    x.fillStyle = "#FFFFFF";
    roundRect(x, 56, 250, W - 112, 630, 40);
    x.fill();

    x.fillStyle = "#6B7684";
    x.font = "800 24px " + FONT;
    x.fillText("오늘의 집중력 점수", 104, 330);

    x.fillStyle = "#191F28";
    x.font = "800 150px " + FONT;
    x.fillText(String(r.score), 100, 470);
    var sw = x.measureText(String(r.score)).width;
    x.fillStyle = "#4B3AA8";
    x.font = "800 44px " + FONT;
    x.fillText("점", 104 + sw + 12, 468);

    // 등급 배지
    var bx = W - 104 - 132;
    x.fillStyle = "#EFECFC";
    roundRect(x, bx, 352, 132, 132, 36);
    x.fill();
    x.fillStyle = "#4B3AA8";
    x.font = "800 78px " + FONT;
    x.textAlign = "center";
    x.fillText(r.grade, bx + 66, 440);

    x.textAlign = "left";
    x.fillStyle = "#333D4B";
    x.font = "800 34px " + FONT;
    x.fillText("두뇌 나이 " + r.age + "세", 104, 546);

    x.fillStyle = "#8B95A1";
    x.font = "600 22px " + FONT;
    x.fillText("같은 나이 또래 기록과 비교해 보세요", 104, 584);

    // 영역 바
    var areas = [
      { n: "기억력", v: r.mem },
      { n: "반응", v: r.rxn },
      { n: "계산", v: r.calc }
    ];
    var ay = 640;
    for (var i = 0; i < areas.length; i++) {
      x.fillStyle = "#6B7684";
      x.font = "700 22px " + FONT;
      x.fillText(areas[i].n, 104, ay + 18);

      x.fillStyle = "#F2F4F6";
      roundRect(x, 210, ay + 2, 620, 16, 8);
      x.fill();

      x.fillStyle = "#6350C6";
      roundRect(x, 210, ay + 2, Math.max(16, 620 * (areas[i].v / 100)), 16, 8);
      x.fill();

      x.fillStyle = "#333D4B";
      x.font = "800 22px " + FONT;
      x.textAlign = "right";
      x.fillText(areas[i].v + "점", W - 104, ay + 18);
      x.textAlign = "left";
      ay += 62;
    }

    // 한 줄 코멘트 (카드 아래)
    x.fillStyle = "#4E5968";
    x.font = "600 25px " + FONT;
    var lines = wrap(x, capOf(r), W - 220, 2);
    var ly = lines.length > 1 ? 936 : 958;
    for (var j = 0; j < lines.length; j++) x.fillText(lines[j], 110, ly + j * 38);

    // 하단
    x.textAlign = "center";
    x.fillStyle = "#4B3AA8";
    x.font = "800 27px " + FONT;
    x.fillText("나도 1분이면 두뇌 나이를 볼 수 있어요", W / 2, 1052);

    x.fillStyle = "#8B95A1";
    x.font = "600 22px " + FONT;
    x.fillText("토스에서 '오늘의 두뇌 트레이닝' 찾아보기", W / 2, 1096);

    // 하단 기록 카드
    x.fillStyle = "#FFFFFF";
    roundRect(x, 56, 1140, W - 112, 150, 32);
    x.fill();
    x.fillStyle = "#8B95A1";
    x.font = "700 21px " + FONT;
    x.textAlign = "left";
    x.fillText("훈련 날짜", 104, 1186);
    x.fillStyle = "#333D4B";
    x.font = "800 24px " + FONT;
    x.fillText(shortKR(r.date), 104, 1226);

    x.fillStyle = "#8B95A1";
    x.font = "700 21px " + FONT;
    x.fillText("훈련 시간", 420, 1186);
    x.fillStyle = "#333D4B";
    x.font = "800 24px " + FONT;
    x.fillText("1분", 420, 1226);

    x.fillStyle = "#8B95A1";
    x.font = "700 21px " + FONT;
    x.fillText("등급", 700, 1186);
    x.fillStyle = "#4B3AA8";
    x.font = "800 24px " + FONT;
    x.fillText(r.grade, 700, 1226);

    x.textAlign = "center";
    x.fillStyle = "#B0B8C1";
    x.font = "600 20px " + FONT;
    x.fillText("월하 · 훈련 기록으로 계산한 재미용 지표예요. 의학적 진단이 아니에요.", W / 2, 1330);

    return Promise.resolve(cv);
  }

  function shareText() {
    var r = state.rec || history()[TODAY];
    if (!r) return "오늘의 두뇌 트레이닝 · 월하";
    var prev = prevRec();
    var cmp = "";
    if (prev) {
      var d = r.score - prev.score;
      cmp = d > 0 ? "\n어제보다 +" + d + "점 올랐어요!" : d < 0 ? "\n어제보다 " + d + "점이에요." : "\n어제와 같은 점수예요.";
    }
    return [
      "오늘의 두뇌 나이 " + r.age + "세 · 집중력 " + r.score + "점 (" + r.grade + ")",
      "기억력 " + r.mem + " · 반응 " + r.rxn + " · 계산 " + r.calc + cmp,
      "",
      "1분 두뇌 트레이닝 · 월하"
    ].join("\n");
  }

  var sheet = document.getElementById("sheet");

  function openShare() {
    var imgEl = document.getElementById("share-img");
    var dl = document.getElementById("btn-download");
    drawShare().then(function (cv) {
      if (!cv) return;
      if (cv.toBlob) {
        cv.toBlob(function (blob) {
          var url = URL.createObjectURL(blob);
          imgEl.src = url;
          dl.href = url;
          setupNativeShare(blob);
        }, "image/png");
      } else {
        var url2 = cv.toDataURL("image/png");
        imgEl.src = url2;
        dl.href = url2;
      }
      sheet.hidden = false;
    });
  }

  function setupNativeShare(blob) {
    var btn = document.getElementById("btn-native-share");
    btn.hidden = true;
    try {
      var file = new File([blob], "오늘의두뇌트레이닝.png", { type: "image/png" });
      if (navigator.canShare && navigator.canShare({ files: [file] })) {
        btn.hidden = false;
        btn.onclick = function () {
          navigator.share({ files: [file], text: shareText() }).catch(function () {});
        };
      }
    } catch (e) {}
  }

  document.getElementById("btn-card").addEventListener("click", openShare);
  document.getElementById("btn-sheet-close").addEventListener("click", function () { sheet.hidden = true; });
  sheet.addEventListener("click", function (e) { if (e.target === sheet) sheet.hidden = true; });

  /* ── 시작 화면 ────────────────────────────── */
  function renderStart() {
    document.getElementById("start-date").textContent = dateKR(today);

    var h = history();
    var r = h[TODAY];
    var stamp = document.getElementById("start-stamp");
    var rows = document.getElementById("start-rows");
    var btn = document.getElementById("btn-start");
    var resume = document.getElementById("btn-resume");

    if (r) {
      stamp.hidden = false;
      stamp.textContent = "오늘 완료";
      document.getElementById("start-title").textContent = "오늘 기록 " + r.score + "점 · 두뇌 나이 " + r.age + "세";
      document.getElementById("start-sub").textContent = "한 번 더 하면 오늘 기록이 새로 갱신돼요.";
      rows.hidden = false;
      var names = ["기억력", "반응", "계산"];
      var vals = [r.mem, r.rxn, r.calc];
      var html = "";
      for (var i = 0; i < 3; i++) {
        html += '<div class="day-row">' +
          '<span class="day-row-k">' + names[i] + "</span>" +
          '<span class="day-row-bar"><i style="width:' + Math.max(3, vals[i]) + '%"></i></span>' +
          '<span class="day-row-v">' + vals[i] + "</span>" +
        "</div>";
      }
      rows.innerHTML = html;
      btn.textContent = "한 번 더 훈련하기";
      resume.hidden = false;
      state.rec = r;
    } else {
      stamp.hidden = true;
      rows.hidden = true;
      document.getElementById("start-title").textContent = "오늘 기록이 아직 없어요";
      document.getElementById("start-sub").textContent = "1분만 집중하면 두뇌 나이와 집중력 점수가 나와요.";
      btn.textContent = "1분 훈련 시작하기";
      resume.hidden = true;
    }
  }

  function startFlow() {
    clearTimers();
    state.rec = null;
    padEl.hidden = true;
    stageFoot.innerHTML = "";
    show("stage");
    startMem();
  }

  document.getElementById("btn-start").addEventListener("click", startFlow);
  document.getElementById("btn-again").addEventListener("click", function () {
    show("start");
    renderStart();
    window.scrollTo(0, 0);
  });
  document.getElementById("btn-resume").addEventListener("click", function () {
    renderResult();
    show("result");
  });

  /* ── 초기화 ───────────────────────────────── */
  renderStart();
  show("start");
  renderResult();

  if (window.TK) {
    window.TK.init({
      appName: APP,
      deepAdGroupId: AD_GROUP,
      notifyTemplateCode: NOTIFY_CODE,
      shareText: shareText,
      deep: deepSpec
    });
  }

  var notifyBtn = document.getElementById("tk-notify-btn");
  var notifyMsg = document.getElementById("tk-notify-msg");
  if (notifyBtn && notifyMsg) {
    notifyBtn.addEventListener("click", function () {
      setTimeout(function () {
        if (notifyMsg.textContent.trim()) notifyMsg.hidden = false;
      }, 350);
    });
  }
})();
