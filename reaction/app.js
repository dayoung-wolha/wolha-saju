/* 월하 · 3초 순발력 테스트 — 앱 로직 (서버·AI 없이 기기 안에서만 측정) */
(function () {
  "use strict";

  var KEY = "wolha.reaction.v1";
  var APP = "wolha-reaction";
  var AD_GROUP = "ait.v2.live.c13e9ba901114633";
  var NOTIFY_CODE = "wolha-reaction-daily";
  var CAP = 3000;            /* 한 번의 측정 상한: 3초 */
  var GO_TRIALS = 4;         /* 1라운드 1회 + 2라운드 3회 */
  var COLOR_FLASHES = 4;     /* 3라운드: 초록 2번, 주황 2번 */

  /* ── 등급 · 동체시력 동물 ───────────────────── */
  var GRADES = [
    { k: "S", max: 250, animal: "치타", emoji: "🐆", name: "번쩍 치타",
      tag: "생각보다 손이 먼저 나가는 타입",
      sum: "색이 바뀌는 순간을 거의 놓치지 않아요. 시작이 빠르고, 눈에 들어온 기회를 그 자리에서 잡는 힘이 있어요.",
      good: ["망설임 없이 첫걸음을 떼요", "새로운 화면·상황에 빨리 적응해요"],
      care: ["빨리 시작한 일은 마무리도 같이 챙겨봐요", "서두를 때 한 번 더 확인하는 습관"],
      mate: "빠른 판단에 차분한 마무리를 얹어 주는 느긋한 고양이형과 잘 맞아요." },
    { k: "A", max: 305, animal: "매", emoji: "🦅", name: "날카로운 매",
      tag: "필요한 순간에 정확히 튀어나가는 타입",
      sum: "평소엔 차분한데 결정적인 순간에 정확하게 반응해요. 속도와 정확도의 균형이 좋은 편이에요.",
      good: ["중요한 순간에 집중이 확 올라가요", "실수 없이 처리하는 편이에요"],
      care: ["컨디션이 떨어지면 반응도 같이 느려져요", "자주 쉬어 주면 기록이 더 좋아져요"],
      mate: "속도를 끌어올려 주는 치타형, 마음을 편하게 해 주는 거북이형 모두 잘 맞아요." },
    { k: "B", max: 375, animal: "고양이", emoji: "🐈", name: "느긋한 고양이",
      tag: "결정적인 순간에만 움직이는 타입",
      sum: "평소엔 느긋하게 보고 있다가, 진짜 필요할 때 집중해서 움직여요. 쓸데없는 반응을 아끼는 편이에요.",
      good: ["급하게 움직이지 않아 실수가 적어요", "한 번 집중하면 오래 끌고 가요"],
      care: ["화면 피로가 쌓이면 반응이 더 느려져요", "잠깐의 스트레칭이 기록을 올려줘요"],
      mate: "속도를 살짝만 올려 주는 매형과 잘 맞아요." },
    { k: "C", max: 99999, animal: "거북이", emoji: "🐢", name: "차분한 거북이",
      tag: "확인하고 천천히 움직이는 타입",
      sum: "서두르기보다 한 번 더 확인하고 움직여요. 오늘은 컨디션이나 화면 상태의 영향이 컸을 수 있어요.",
      good: ["확인하고 움직여서 실수가 적어요", "끝까지 해내는 힘이 있어요"],
      care: ["손가락을 화면에 붙이고 있으면 늦어져요", "잠을 줄인 날은 기록이 확 느려져요"],
      mate: "속도를 끌어올려 주는 치타형과 함께하면 템포가 맞아요." }
  ];
  function gradeOf(ms) {
    for (var i = 0; i < GRADES.length; i++) if (ms <= GRADES[i].max) return GRADES[i];
    return GRADES[GRADES.length - 1];
  }
  function gradeByKey(k) {
    for (var i = 0; i < GRADES.length; i++) if (GRADES[i].k === k) return GRADES[i];
    return GRADES[2];
  }

  /* ── 오늘의 루틴 (규칙 기반, 날짜별 고정) ───── */
  var TIPS = [
    { t: "먼 곳 보기", b: "30초 동안 창밖 먼 곳을 봐요. 가까운 화면만 보면 눈의 초점이 굳어서 반응이 늦어져요." },
    { t: "물 한 잔", b: "미지근한 물을 한 잔 마셔요. 목이 마르면 집중이 먼저 떨어져요." },
    { t: "어깨 돌리기", b: "어깨를 크게 뒤로 세 번 돌려요. 목·어깨가 굳으면 손이 늦게 나가요." },
    { t: "무릎 두드리기", b: "손바닥으로 무릎을 20초 리듬 있게 두드려요. 리듬이 빨라지면 반응도 따라와요." },
    { t: "계단 한 층", b: "계단 한 층만 오르내려요. 짧은 움직임이 머리를 깨워요." },
    { t: "화면 10분 쉬기", b: "10분만 화면을 뒤집어 둬요. 화면 피로가 쌓이면 반응이 눈에 띄게 느려져요." },
    { t: "손끝 깨우기", b: "따뜻한 물로 손을 씻고 손끝까지 물기를 털어요. 손 감각이 살아나면 탭이 빨라져요." },
    { t: "한 소절 따라 부르기", b: "좋아하는 노래 한 소절을 크게 불러요. 호흡이 정리되면 집중이 돌아와요." }
  ];
  var MISSIONS = [
    "지금 이 자리에서 눈을 감고 3초 동안 들리는 소리를 3개 세어보세요.",
    "가까운 물건 하나를 5초 보고, 눈을 감고 그 색을 떠올려 보세요.",
    "한 손으로 10초 동안 손가락을 하나씩 접었다 펴 보세요.",
    "벽에 손바닥을 대고 10초만 힘껏 밀어보세요. 몸이 깨어나요.",
    "오늘 마지막으로 마신 물이 언제인지 떠올리고, 한 모금 마셔요."
  ];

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
  function hash(str) {
    var h = 2166136261;
    for (var i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = (h * 16777619) >>> 0; }
    return h >>> 0;
  }
  function pad(n) { return n < 10 ? "0" + n : "" + n; }
  function ymd(d) { return d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate()); }
  function dateKR(d) { return (d.getMonth() + 1) + "월 " + d.getDate() + "일"; }
  function mean(a) {
    if (!a.length) return CAP;
    var s = 0;
    for (var i = 0; i < a.length; i++) s += a[i];
    return s / a.length;
  }
  function clamp(v, a, b) { return v < a ? a : (v > b ? b : v); }

  /* ── 화면 ─────────────────────────────────── */
  var views = {
    start: document.getElementById("view-start"),
    test: document.getElementById("view-test"),
    result: document.getElementById("view-result")
  };
  function show(name) {
    for (var k in views) if (Object.prototype.hasOwnProperty.call(views, k)) views[k].hidden = (k !== name);
    try { window.scrollTo(0, 0); } catch (e) {}
  }

  /* ── 측정 상태 ─────────────────────────────── */
  var T = { warm: null, main: [], rows: [], ch: [], cf: 0, cm: 0 };
  var run = { on: false, phase: "idle", t0: 0, timers: [], goIdx: 0, seq: [], ci: 0 };

  var stage = document.getElementById("stage");
  var sym = document.getElementById("stage-sym");
  var stageT = document.getElementById("stage-t");
  var stageS = document.getElementById("stage-s");
  var msRead = document.getElementById("ms-read");

  function later(fn, ms) {
    var id = setTimeout(fn, ms);
    run.timers.push(id);
    return id;
  }
  function clearTimers() {
    for (var i = 0; i < run.timers.length; i++) clearTimeout(run.timers[i]);
    run.timers = [];
  }
  function now() { return (window.performance && performance.now) ? performance.now() : Date.now(); }

  function paint(state, sy, t, s, color) {
    if (color) stage.style.background = color; else stage.style.background = "";
    stage.setAttribute("data-state", state);
    sym.textContent = sy;
    stageT.textContent = t;
    stageS.textContent = s || "";
  }
  function read(msg, bad) {
    msRead.textContent = msg || "";
    msRead.className = "ms-read" + (bad ? " bad" : "");
  }

  var dotsBox = document.getElementById("test-dots");
  dotsBox.innerHTML = "<i></i><i></i><i></i><i></i><i></i>";
  var dotEls = dotsBox.querySelectorAll("i");
  function dots(n) { for (var i = 0; i < dotEls.length; i++) dotEls[i].className = i <= n ? "on" : ""; }

  /* ── 1·2라운드: 색이 바뀌면 탭 ─────────────── */
  function goTrial(i) {
    run.goIdx = i;
    run.phase = "wait";
    document.getElementById("test-step").textContent = i === 0 ? "1라운드 · 첫 반응" : "2라운드 · " + i + "회차";
    document.getElementById("test-q").textContent = i === 0 ? "곧 색이 바뀌어요" : "한 번 더, 준비하세요";
    document.getElementById("test-sub").textContent =
      i === 0 ? "바뀌는 순간, 화면을 탭하세요. 3초를 넘기면 다음으로 넘어가요."
              : "같은 방식으로 한 번 더 재요. 이 세 번의 평균이 내 기록이 돼요.";
    document.getElementById("test-foot").textContent = "손가락은 화면을 덮지 말고, 살짝 띄워 두세요.";
    dots(i);
    read("");
    paint("wait", "●", "준비…", "색이 바뀌면 탭");
    var delay = 1100 + Math.random() * 1600;
    later(function () { arm(i); }, delay);
  }

  function arm(i) {
    if (!run.on) return;
    run.phase = "go";
    paint("go", "⚡", "지금!", "바로 탭!");
    run.t0 = now();
    later(function () { miss(i); }, CAP);
  }

  function miss(i) {
    if (run.phase !== "go") return;
    clearTimers();
    run.phase = "settle";
    record(i, CAP);
    paint("miss", "⏱", "3초를 넘겼어요", "다음으로 넘어갈게요");
    read("3초 안에 탭하지 않았어요", true);
    later(next, 1150);
  }

  function hit() {
    var dt = Math.round(now() - run.t0);
    dt = clamp(dt, 40, CAP);
    clearTimers();
    run.phase = "settle";
    record(run.goIdx, dt);
    paint("hit", "✓", dt + "ms", dt <= 250 ? "아주 빨라요" : (dt <= 320 ? "빠른 편이에요" : "기록했어요"));
    read(dt + "ms", false);
    later(next, 1050);
  }

  function record(i, ms) {
    if (i === 0) T.warm = ms;
    else T.main.push(ms);
    T.rows.push(ms);
  }

  function next() {
    if (!run.on) return;
    if (run.goIdx + 1 < GO_TRIALS) goTrial(run.goIdx + 1);
    else startColor();
  }

  /* ── 3라운드: 초록만 탭, 주황은 참기 ───────── */
  function startColor() {
    run.phase = "gap";
    document.getElementById("test-step").textContent = "3라운드 · 색 구분";
    document.getElementById("test-q").textContent = "초록이 나오면 탭, 주황은 참기";
    document.getElementById("test-sub").textContent = "네 번 중 두 번이 초록이에요. 색을 확인하고 움직여 보세요.";
    document.getElementById("test-foot").textContent = "모양도 함께 봐도 돼요. 초록은 동그라미, 주황은 세모예요.";
    dots(4);
    read("");

    var seq = ["target", "target", "distract", "distract"];
    for (var i = seq.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var tmp = seq[i]; seq[i] = seq[j]; seq[j] = tmp;
    }
    run.seq = seq;
    run.ci = 0;

    var n = 3;
    paint("gap", String(n), "곧 시작해요", "");
    (function tick() {
      n--;
      if (n > 0) {
        paint("gap", String(n), "곧 시작해요", "");
        later(tick, 620);
      } else {
        later(function () { flash(0); }, 620);
      }
    })();
  }

  function flash(idx) {
    if (!run.on) return;
    run.ci = idx;
    var kind = run.seq[idx];
    if (kind === "target") {
      run.phase = "color-target";
      paint("target", "○", "초록", "지금 탭!", "linear-gradient(170deg,#2AB98D 0%,#159068 100%)");
    } else {
      run.phase = "color-distract";
      paint("target", "△", "주황", "이건 참아요", "linear-gradient(170deg,#F5A05A 0%,#E07A2F 100%)");
    }
    run.t0 = now();
    later(function () { flashTimeout(kind); }, 1300);
  }

  function flashTimeout(kind) {
    if (run.phase !== "color-target" && run.phase !== "color-distract") return;
    clearTimers();
    run.phase = "settle";
    if (kind === "target") {
      T.cm++;
      paint("miss", "…", "놓쳤어요", "다음 색을 보세요");
      read("초록을 놓쳤어요", true);
      later(nextFlash, 700);
    } else {
      paint("okskip", "✓", "잘 참았어요", "");
      read("");
      later(nextFlash, 520);
    }
  }

  function nextFlash() {
    if (!run.on) return;
    var idx = run.ci + 1;
    if (idx >= run.seq.length) { finishTest(); return; }
    run.phase = "gap";
    paint("gap", "·", "", "");
    later(function () { flash(idx); }, 420);
  }

  /* ── 탭 입력 ───────────────────────────────── */
  var penDown = false;

  function press(e) {
    if (!run.on) return;
    if (run.phase === "wait") {
      clearTimers();
      run.phase = "early";
      paint("early", "✋", "아직이에요", "색이 바뀐 뒤에 탭해 주세요");
      read("색이 바뀌기 전에 눌렀어요", true);
      later(function () { goTrial(run.goIdx); }, 950);
      return;
    }
    if (run.phase === "go") { hit(); return; }
    if (run.phase === "color-target") {
      var dt = clamp(Math.round(now() - run.t0), 40, CAP);
      clearTimers();
      run.phase = "settle";
      T.ch.push(dt);
      paint("hit", "✓", dt + "ms", "");
      read(dt + "ms", false);
      later(nextFlash, 760);
      return;
    }
    if (run.phase === "color-distract") {
      clearTimers();
      run.phase = "settle";
      T.cf++;
      paint("wrong", "✕", "이건 참아야 했어요", "주황은 넘겨야 해요", "linear-gradient(170deg,#F5A05A 0%,#E07A2F 100%)");
      read("주황을 눌렀어요", true);
      later(nextFlash, 760);
    }
  }

  stage.addEventListener("pointerdown", function (e) {
    penDown = true;
    press(e);
  });
  stage.addEventListener("click", function (e) {
    if (penDown) { penDown = false; return; }
    press(e);
  });

  /* ── 측정 시작·종료 ────────────────────────── */
  function startTest() {
    clearTimers();
    T = { warm: null, main: [], rows: [], ch: [], cf: 0, cm: 0 };
    run = { on: true, phase: "idle", t0: 0, timers: [], goIdx: 0, seq: [], ci: 0 };
    show("test");
    goTrial(0);
  }

  function snapshot() {
    var avg = Math.round(mean(T.main));
    var colorAvg = Math.round(mean(T.ch));
    var errors = T.cf + T.cm;
    var score = Math.round(avg * 0.8 + colorAvg * 0.2) + Math.min(120, errors * 30);
    var g = gradeOf(score);
    return {
      d: ymd(new Date()),
      avg: avg, score: score, grade: g.k,
      rows: T.rows.slice(), warm: T.warm,
      ch: T.ch.slice(), cf: T.cf, cm: T.cm,
      hits: T.ch.length
    };
  }

  function finishTest() {
    run.on = false;
    clearTimers();
    var res = snapshot();
    var store = loadStore();
    var hist = (store.hist || []).slice();
    hist.unshift({ d: res.d, ms: res.avg, g: res.grade });
    if (hist.length > 7) hist = hist.slice(0, 7);
    saveStore({ last: res, hist: hist });
    renderResult(res);
    show("result");
  }

  /* ── 결과 그리기 ───────────────────────────── */
  function renderResult(res) {
    if (!res) res = loadStore().last;
    if (!res) return;

    var G = gradeByKey(res.grade);
    var pct = clamp(Math.round(((470 - res.score) / (470 - 200)) * 100), 6, 99);

    document.getElementById("res-ms").textContent = String(res.avg);
    document.getElementById("res-grade").textContent = "두뇌 순발력 " + G.k + "등급";
    document.getElementById("res-animal").textContent = "동체시력 " + G.animal + " " + G.emoji;

    var arc = document.getElementById("ring-arc");
    var total = 2 * Math.PI * 52;
    arc.setAttribute("stroke-dasharray", total.toFixed(1));
    arc.setAttribute("stroke-dashoffset", total.toFixed(1));
    setTimeout(function () {
      arc.setAttribute("stroke-dashoffset", (total * (1 - pct / 100)).toFixed(1));
    }, 60);

    document.getElementById("beast-emoji").textContent = G.emoji;
    document.getElementById("beast-name").textContent = G.name;
    document.getElementById("beast-tag").textContent = G.tag;
    document.getElementById("beast-sum").textContent = G.sum;

    var rows = res.rows || [];
    var labels = ["첫 반응", "1회차", "2회차", "3회차"];
    var html = "";
    for (var i = 0; i < rows.length; i++) {
      var ms = rows[i];
      var w = clamp(Math.round(((470 - ms) / (470 - 200)) * 100), 7, 100);
      html += '<div class="row"><span class="row-k">' + labels[i] + '</span>' +
        '<span class="row-bar"><i style="width:' + w + '%"></i></span>' +
        '<span class="row-v">' + ms + 'ms</span></div>';
    }
    document.getElementById("res-rows").innerHTML = html;

    var hitN = (res.ch || []).length;
    var errN = (res.cf || 0) + (res.cm || 0);
    document.getElementById("res-color").textContent =
      "맞힘 " + hitN + " / 2 · 실수 " + errN;

    var warm = res.warm;
    var bench = "종합 점수 " + res.score + "ms로 등급을 정했어요.";
    if (warm) bench = "첫 반응 " + warm + "ms · 종합 " + res.score + "ms로 등급을 정했어요.";
    bench += " 화면을 보고 손이 반응하는 시간은 대체로 200~300ms 사이로 알려져 있어요. 기기·조명·컨디션에 따라 차이가 커요.";
    document.getElementById("res-bench").textContent = bench;

    document.getElementById("res-good").innerHTML = G.good.map(function (g) { return "<li>" + g + "</li>"; }).join("");
    document.getElementById("res-care").innerHTML = G.care.map(function (g) { return "<li>" + g + "</li>"; }).join("");
    document.getElementById("res-mate").textContent = G.mate;

    document.getElementById("plan-b").textContent =
      "광고를 보면 「" + G.name + "」에게 맞는 오늘의 루틴 3개와 30초 미션이 열려요.";

    renderPlan(G, res);
    renderHistory();
  }

  /* ── 오늘의 루틴 (리워드 광고) ─────────────── */
  function todayTips(G) {
    var seed = ymd(new Date()) + "|" + G.k;
    var idx = [], used = {};
    var h = hash(seed);
    for (var n = 0; idx.length < 3 && n < 60; n++) {
      var v = (h + n * 2654435761) % TIPS.length;
      if (!used[v]) { used[v] = 1; idx.push(v); }
      h = (h * 16777619 + 13) >>> 0;
    }
    var out = [];
    for (var i = 0; i < idx.length; i++) out.push(TIPS[idx[i]]);
    return out;
  }
  function todayMission(G) {
    return MISSIONS[hash(ymd(new Date()) + "|M|" + G.k) % MISSIONS.length];
  }

  function renderPlan(G, res) {
    var store = loadStore();
    var key = "plan:" + ymd(new Date());
    var unlocked = !!store[key];
    var lock = document.getElementById("plan-lock");
    var body = document.getElementById("plan-body");
    var note = document.getElementById("plan-note");

    var tips = todayTips(G);
    document.getElementById("plan-lead").textContent =
      dateKR(new Date()) + " · " + G.name + "에게 맞춘 루틴이에요. 하나만 골라 지금 해봐요.";
    document.getElementById("plan-tips").innerHTML = tips.map(function (t, i) {
      return "<li><b>" + (i + 1) + "</b>" + t.t + " — " + t.b + "</li>";
    }).join("");
    var mission = document.getElementById("plan-mission");
    document.getElementById("plan-mission-t").textContent = todayMission(G);
    mission.className = "check" + (store["mission:" + ymd(new Date())] ? " on" : "");

    if (unlocked) { lock.hidden = true; body.hidden = false; note.hidden = true; }
    else { lock.hidden = false; body.hidden = true; note.hidden = true; }
  }

  var openBtn = document.getElementById("plan-open");
  openBtn.addEventListener("click", function () {
    if (!window.TK) return;
    openBtn.disabled = true;
    var note = document.getElementById("plan-note");
    note.hidden = true;
    window.TK.reward({
      groupId: AD_GROUP,
      onGranted: function () { unlockPlan(); },
      onDenied: function () {
        openBtn.disabled = false;
        note.textContent = "광고를 끝까지 보면 열려요. 다시 눌러 주세요.";
        note.hidden = false;
      },
      onUnavailable: function () {
        unlockPlan();
        note.textContent = "지금은 광고 없이 열었어요.";
        note.hidden = false;
      }
    });
  });

  function unlockPlan() {
    openBtn.disabled = false;
    var p = {};
    p["plan:" + ymd(new Date())] = 1;
    saveStore(p);
    document.getElementById("plan-lock").hidden = true;
    var body = document.getElementById("plan-body");
    body.hidden = false;
    if (body.scrollIntoView) body.scrollIntoView({ block: "nearest" });
  }

  document.getElementById("plan-mission").addEventListener("click", function () {
    var on = this.className.indexOf("on") === -1;
    this.className = "check" + (on ? " on" : "");
    var p = {};
    p["mission:" + ymd(new Date())] = on ? 1 : 0;
    saveStore(p);
  });

  /* ── 최근 기록 ─────────────────────────────── */
  function renderHistory() {
    var store = loadStore();
    var hist = store.hist || [];
    var el = document.getElementById("history");
    if (!hist.length) {
      el.innerHTML = '<p class="hist-empty">아직 기록이 없어요.</p>';
      return;
    }
    el.innerHTML = hist.map(function (h) {
      var dense = h.d.slice(5).replace("-", "/");
      var w = clamp(Math.round(((470 - h.ms) / (470 - 200)) * 100), 7, 100);
      return '<div class="hist"><span class="hist-d">' + dense + '</span>' +
        '<span class="hist-bar"><i style="width:' + w + '%"></i></span>' +
        '<span class="hist-v">' + h.ms + 'ms<em>' + h.g + '</em></span></div>';
    }).join("");
  }

  /* ── 공유 카드 (1080×1350) ─────────────────── */
  var FONT = "'Apple SD Gothic Neo','Malgun Gothic','Noto Sans KR',sans-serif";
  var EMOJI = "'Apple Color Emoji','Noto Color Emoji','Segoe UI Emoji',sans-serif";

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

  function drawShare(res) {
    var W = 1080, H = 1350;
    var G = gradeByKey(res.grade);
    var cv = document.createElement("canvas");
    cv.width = W; cv.height = H;
    var x = cv.getContext("2d");

    x.fillStyle = "#FFF9F4";
    x.fillRect(0, 0, W, H);

    /* 배경 장식 */
    x.fillStyle = "rgba(255,106,77,.07)";
    x.beginPath(); x.arc(1020, 120, 220, 0, Math.PI * 2); x.fill();
    x.fillStyle = "rgba(32,169,129,.07)";
    x.beginPath(); x.arc(60, 1290, 200, 0, Math.PI * 2); x.fill();

    /* 헤더 */
    x.fillStyle = "#FF6A4D";
    roundRect(x, 80, 78, 54, 54, 17); x.fill();
    x.fillStyle = "#FFFFFF";
    x.beginPath();
    x.moveTo(114, 88); x.lineTo(96, 112); x.lineTo(106, 112); x.lineTo(101, 124);
    x.lineTo(120, 99); x.lineTo(109, 99); x.closePath(); x.fill();
    x.textAlign = "left";
    x.fillStyle = "#241C18";
    x.font = "800 30px " + FONT;
    x.fillText("3초 순발력 테스트", 152, 116);
    x.textAlign = "right";
    x.fillStyle = "#A2948A";
    x.font = "700 22px " + FONT;
    x.fillText("월하", W - 80, 114);

    /* 점수 카드 */
    x.fillStyle = "#FFFFFF";
    roundRect(x, 60, 176, 960, 636, 40); x.fill();
    x.strokeStyle = "#F2E4D8"; x.lineWidth = 2; x.stroke();

    x.textAlign = "center";
    x.fillStyle = "#A2948A";
    x.font = "700 26px " + FONT;
    x.fillText("3회 평균 반응속도", W / 2, 254);

    var num = String(res.avg);
    x.font = "800 176px " + FONT;
    var nw = x.measureText(num).width;
    x.font = "800 52px " + FONT;
    var uw = x.measureText("ms").width;
    var total = nw + 12 + uw;
    var sx = (W - total) / 2;
    x.textAlign = "left";
    x.fillStyle = "#241C18";
    x.font = "800 176px " + FONT;
    x.fillText(num, sx, 424);
    x.fillStyle = "#A2948A";
    x.font = "800 52px " + FONT;
    x.fillText("ms", sx + nw + 12, 418);

    /* 등급 알약 */
    x.textAlign = "center";
    x.font = "800 34px " + FONT;
    var label = "두뇌 순발력 " + G.k + "등급";
    var lw = x.measureText(label).width + 68;
    x.fillStyle = "#FFE7DF";
    roundRect(x, (W - lw) / 2, 470, lw, 74, 37); x.fill();
    x.fillStyle = "#E04E30";
    x.fillText(label, W / 2, 521);

    /* 동물 */
    x.font = "84px " + EMOJI;
    x.fillText(G.emoji, W / 2, 660);
    x.fillStyle = "#241C18";
    x.font = "800 40px " + FONT;
    x.fillText("동체시력 " + G.animal, W / 2, 716);
    x.fillStyle = "#7B6A5F";
    x.font = "700 26px " + FONT;
    x.fillText(G.tag, W / 2, 762);

    /* 기록 카드 */
    x.fillStyle = "#FFFFFF";
    roundRect(x, 60, 840, 960, 340, 34); x.fill();
    x.strokeStyle = "#F2E4D8"; x.lineWidth = 2; x.stroke();

    var rows = res.rows || [];
    var labels = ["첫 반응", "1회차", "2회차", "3회차"];
    for (var i = 0; i < rows.length && i < 4; i++) {
      var y = 892 + i * 54;
      x.textAlign = "left";
      x.fillStyle = "#7B6A5F";
      x.font = "800 24px " + FONT;
      x.fillText(labels[i], 108, y);
      var barW = 620;
      x.fillStyle = "#F6EDE6";
      roundRect(x, 210, y - 19, barW, 16, 8); x.fill();
      var w = clamp(((470 - rows[i]) / (470 - 200)), 0.08, 1);
      x.fillStyle = "#FF8A70";
      roundRect(x, 210, y - 19, barW * w, 16, 8); x.fill();
      x.textAlign = "right";
      x.fillStyle = "#241C18";
      x.font = "800 26px " + FONT;
      x.fillText(rows[i] + "ms", 952, y);
    }

    var hitN = (res.ch || []).length;
    var errN = (res.cf || 0) + (res.cm || 0);
    x.textAlign = "left";
    x.fillStyle = "#7B6A5F";
    x.font = "700 24px " + FONT;
    x.fillText("색 구분", 108, 1124);
    x.textAlign = "right";
    x.fillStyle = "#241C18";
    x.font = "800 26px " + FONT;
    x.fillText("맞힘 " + hitN + " / 2 · 실수 " + errN, 952, 1124);

    /* 꼬리말 */
    x.textAlign = "center";
    x.fillStyle = "#241C18";
    x.font = "800 30px " + FONT;
    x.fillText("내 동체시력은 " + G.animal + " " + G.emoji + " · 너는 어떤 동물일까?", W / 2, 1222);
    x.fillStyle = "#A2948A";
    x.font = "700 22px " + FONT;
    x.fillText("재미로 보는 컨디션 측정 · 3초 순발력 테스트 · 월하", W / 2, H - 46);

    return cv;
  }

  function shareText(res) {
    var G = gradeByKey(res.grade);
    var errN = (res.cf || 0) + (res.cm || 0);
    return [
      "내 반응속도 " + res.avg + "ms · 두뇌 순발력 " + G.k + "등급 (동체시력 " + G.animal + " " + G.emoji + ")",
      "3회 평균 기준 · 색 구분 실수 " + errN + "번",
      G.tag,
      "",
      "너는 몇 ms 나올까? 「3초 순발력 테스트」 · 월하",
      "재미로 보는 컨디션 측정이에요."
    ].join("\n");
  }

  var sheet = document.getElementById("sheet");
  var lastRes = null;

  function openShare() {
    var res = lastRes || loadStore().last;
    var imgEl = document.getElementById("share-img");
    var dl = document.getElementById("btn-download");
    var cv = drawShare(res);
    /* 미리보기는 즉시 그려지도록 dataURL 로, 파일·공유용 Blob 은 따로 만듭니다 */
    var dataUrl = cv.toDataURL("image/png");
    imgEl.src = dataUrl;
    dl.href = dataUrl;
    if (cv.toBlob) {
      cv.toBlob(function (blob) { setupNativeShare(blob); }, "image/png");
    }
    sheet.hidden = false;
  }

  function setupNativeShare(blob) {
    var btn = document.getElementById("btn-native-share");
    try {
      var res = lastRes || loadStore().last;
      var file = new File([blob], "3초순발력테스트.png", { type: "image/png" });
      if (navigator.canShare && navigator.canShare({ files: [file] })) {
        btn.hidden = false;
        btn.onclick = function () {
          navigator.share({ files: [file], text: shareText(res) }).catch(function () {});
        };
      }
    } catch (e) {}
  }

  document.getElementById("btn-card").addEventListener("click", openShare);
  document.getElementById("btn-sheet-close").addEventListener("click", function () { sheet.hidden = true; });
  sheet.addEventListener("click", function (e) { if (e.target === sheet) sheet.hidden = true; });

  /* ── 시작 · 다시 ───────────────────────────── */
  document.getElementById("btn-start").addEventListener("click", function () {
    lastRes = null;
    startTest();
  });
  document.getElementById("btn-again").addEventListener("click", function () {
    lastRes = null;
    startTest();
  });
  document.getElementById("btn-resume").addEventListener("click", function () {
    var s = loadStore();
    if (s.last) { lastRes = s.last; renderResult(s.last); show("result"); }
  });

  /* ── 시작 화면 그림 ────────────────────────── */
  function heroSVG() {
    return '<svg viewBox="0 0 320 190" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="반응 버튼과 초시계 그림">' +
      '<ellipse cx="160" cy="168" rx="102" ry="13" fill="#E9C6B4" opacity=".32"/>' +
      '<circle cx="142" cy="98" r="62" fill="#FFFFFF" stroke="#F0DACB" stroke-width="4"/>' +
      '<circle cx="142" cy="98" r="46" fill="#FFE7DF"/>' +
      '<path d="M150 72 132 104h14l-6 24 22-30h-14z" fill="#FF6A4D"/>' +
      '<circle cx="238" cy="118" r="42" fill="#2AB98D"/>' +
      '<circle cx="238" cy="118" r="32" fill="none" stroke="#FFFFFF" stroke-width="4" opacity=".55"/>' +
      '<path d="M238 96v22l14 10" fill="none" stroke="#FFFFFF" stroke-width="5" stroke-linecap="round"/>' +
      '<rect x="228" y="66" width="20" height="9" rx="4" fill="#159068"/>' +
      '<path d="M58 52l7 19 19 7-19 7-7 19-7-19-19-7 19-7z" fill="#FFD166"/>' +
      '<path d="M286 46l5 13 13 5-13 5-5 13-5-13-13-5 13-5z" fill="#FFFFFF" opacity=".85"/>' +
      '<circle cx="94" cy="132" r="9" fill="#FFB9A5"/>' +
      '<circle cx="188" cy="42" r="7" fill="#CFEFE3"/>' +
      "</svg>";
  }

  /* ── 초기화 ───────────────────────────────── */
  document.getElementById("hero-art").innerHTML = heroSVG();

  var boot = loadStore();
  if (boot.last) document.getElementById("btn-resume").hidden = false;
  if (boot.last) { lastRes = boot.last; renderResult(boot.last); }
  show("start");

  if (window.TK) {
    window.TK.init({
      appName: APP,
      deepAdGroupId: AD_GROUP,
      notifyTemplateCode: NOTIFY_CODE,
      shareText: function () {
        var res = lastRes || loadStore().last;
        return res ? shareText(res) : "3초 순발력 테스트 · 월하";
      }
    });
  }

  /* 알림 안내 문구가 생기면 보이게 (키트는 문구만 채웁니다) */
  var notifyBtn = document.getElementById("tk-notify-btn");
  var notifyMsg = document.getElementById("tk-notify-msg");
  if (notifyBtn && notifyMsg) {
    notifyBtn.addEventListener("click", function () {
      setTimeout(function () {
        if (notifyMsg.textContent.trim()) notifyMsg.hidden = false;
      }, 350);
    });
  }

  window.__wolhaTest = {
    start: startTest,
    snapshot: snapshot,
    state: function () { return T; },
    res: function () { return lastRes || loadStore().last; },
    card: function () { var r = lastRes || loadStore().last; return r ? drawShare(r) : null; }
  };
})();
