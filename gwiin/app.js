/* 월하 · 2027 귀인 조심할 달 — 앱 로직 (서버·AI 없이 기기 안에서만 계산) */
(function () {
  "use strict";

  var KEY = "wolha.2027gwiin.v1";

  var STEMS_KR = ["갑", "을", "병", "정", "무", "기", "경", "신", "임", "계"];
  var STEMS_HANJA = ["甲", "乙", "丙", "丁", "戊", "己", "庚", "辛", "壬", "癸"];
  var STEM_EL = ["목", "목", "화", "화", "토", "토", "금", "금", "수", "수"];
  var EL_HANJA = { 목: "木", 화: "火", 토: "土", 금: "金", 수: "水" };
  var BRANCH_KR = ["자", "축", "인", "묘", "진", "사", "오", "미", "신", "유", "술", "해"];
  var BRANCH_EL = ["수", "토", "목", "목", "토", "화", "화", "토", "금", "금", "토", "수"];

  var GENERATES = { 목: "화", 화: "토", 토: "금", 금: "수", 수: "목" };
  var CONTROLS = { 목: "금", 화: "수", 토: "목", 금: "화", 수: "토" };

  /* ── 일간 10종 ─────────────────────────────── */
  var SELF = {
    갑: { title: "곧게 자라는 큰 나무", line: "한번 방향을 정하면 위로만 자라는 사람" },
    을: { title: "바람에 휘는 풀", line: "부드럽게 굽히지만 결국 자리를 지키는 사람" },
    병: { title: "해", line: "밝게 비추고 숨기지 못하는 사람" },
    정: { title: "촛불", line: "한 사람을 오래 데우는 사람" },
    무: { title: "산", line: "많은 것을 품고 쉽게 흔들리지 않는 사람" },
    기: { title: "밭", line: "무엇이든 심으면 키워 내는 사람" },
    경: { title: "벼려진 쇠", line: "한번 정하면 밀어붙이는 사람" },
    신: { title: "보석", line: "결을 다듬어 자기 기준을 지키는 사람" },
    임: { title: "큰 강", line: "막힌 곳을 돌아서 결국 바다로 가는 사람" },
    계: { title: "이슬비", line: "조용히 스며들어 오래 남는 사람" }
  };

  /* ── 십성 10종 ─────────────────────────────── */
  var GODS = {
    비견: {
      n: "비견", short: "함께", line: "내 편이 하나 늘어나는 달",
      yearLine: "내 편이 늘어나는 해",
      flow: "내 기운과 똑같은 기운이 겹치는 달이라, 혼자 밀어붙이기보다 둘이 맞춰 갈 때 일이 커져요.",
      todo: "같이 할 일 하나를 정하고, 역할을 먼저 나눠 말해 두세요.",
      caution: "몫을 나누는 말을 아끼면 가까운 사이가 서운해질 수 있어요."
    },
    겁재: {
      n: "겁재", short: "나눔", line: "내 몫을 나눠야 하는 달",
      yearLine: "몫을 나누는 해",
      flow: "욕심이 앞서는 기운이 함께 들어오는 달이에요. 잘 나가는 일에 옆에서 손이 늘어나요.",
      todo: "돈과 시간의 경계를 먼저 정해 두고 시작하세요.",
      caution: "빌려준 것과 나눈 것을 흐리게 두면 마음이 상해요."
    },
    식신: {
      n: "식신", short: "여유", line: "먹이고 베푸는 기운이 도는 달",
      yearLine: "먹고 베푸는 해",
      flow: "내가 낸 기운이 편안함으로 돌아오는 달이에요. 몸과 마음이 느슨해지기 좋아요.",
      todo: "한 끼 잘 챙겨 먹고, 누군가 한 명에게 먼저 대접해 보세요.",
      caution: "편해진 만큼 일을 미루면 다음 달이 빡빡해져요."
    },
    상관: {
      n: "상관", short: "말조심", line: "말과 재주가 세지는 달",
      yearLine: "말과 재주가 드러나는 해",
      flow: "하고 싶은 말이 목까지 올라오는 달이에요. 재주가 드러나지만 말이 앞서기 쉬워요.",
      todo: "말로 승부할 자리라면 준비한 한 가지만 꺼내세요.",
      caution: "맞는 말도 세게 하면 관계가 상해요. 한 번 쉬었다 말하세요."
    },
    편재: {
      n: "편재", short: "기회", line: "바깥에서 돈과 사람이 오가는 달",
      yearLine: "바깥에서 기회가 오가는 해",
      flow: "내 손을 거치지 않고 기회가 들어오는 달이에요. 크게 움직이면 크게 흔들려요.",
      todo: "새로운 제안과 거래는 조건을 종이에 적어 두세요.",
      caution: "쉽게 들어온 돈은 쉽게 나가요. 씀씀이를 한 번만 확인하세요."
    },
    정재: {
      n: "정재", short: "정산", line: "정산과 약속이 맞아떨어지는 달",
      yearLine: "쌓은 것이 숫자로 확인되는 해",
      flow: "쌓아 온 것이 숫자로 확인되는 달이에요. 성실함이 그대로 인정받아요.",
      todo: "미뤄 둔 정산·계약·서류를 이 달에 끝내세요.",
      caution: "확인을 건너뛰면 작은 차이가 오래 남아요."
    },
    편관: {
      n: "편관", short: "압박", line: "조이고 단단해지는 달",
      yearLine: "조이고 단단해지는 해",
      flow: "세게 조이는 기운이 들어오는 달이에요. 힘들지만 그만큼 단단해져요.",
      todo: "해야 할 일을 순서대로 적고, 하나씩만 처리하세요.",
      caution: "버티는 것과 무리하는 것은 달라요. 잠을 줄이지 마세요."
    },
    정관: {
      n: "정관", short: "자리", line: "이름과 자리가 정리되는 달",
      yearLine: "이름과 자리가 정리되는 해",
      flow: "윗사람이나 기관을 통해 내 자리가 정리되는 달이에요. 규칙대로 가면 편해요.",
      todo: "추천·지원·면접처럼 공식적인 자리를 이 달에 잡으세요.",
      caution: "체면을 앞세우면 정작 필요한 부탁을 못 해요."
    },
    편인: {
      n: "편인", short: "새로움", line: "낯선 지식이 들어오는 달",
      yearLine: "낯선 배움이 들어오는 해",
      flow: "갑자기 꽂히는 공부나 새로운 방식이 들어오는 달이에요. 혼자만의 시간이 약이 돼요.",
      todo: "배우고 싶던 것 하나를 이 달에 시작하세요.",
      caution: "생각만 길어지면 시작을 놓쳐요. 30분만 해 보세요."
    },
    정인: {
      n: "정인", short: "배움", line: "배움과 보호가 들어오는 달",
      yearLine: "배움과 보호가 들어오는 해",
      flow: "누가 나를 챙겨 주고 배운 것이 나를 지켜 주는 달이에요. 시험·서류·인터뷰에 특히 좋아요.",
      todo: "도움을 줄 수 있는 사람에게 먼저 연락하세요.",
      caution: "받기만 하고 표현하지 않으면 인연이 조용히 멀어져요."
    }
  };

  /* ── 지지 관계 ─────────────────────────────── */
  var RELS = {
    삼합: { label: "일지와 삼합", line: "기운이 모여 큰 흐름이 되는 달", warn: false, w: 1.5 },
    육합: { label: "일지와 육합", line: "사람 인연이 짝을 이루는 달", warn: false, w: 1.8 },
    충: { label: "일지와 충", line: "정면으로 부딪히는 달", warn: true, w: -2.4 },
    형: { label: "일지와 형", line: "서로 틀어지기 쉬운 달", warn: true, w: -1.5 },
    파: { label: "일지와 파", line: "약속이 어긋나기 쉬운 달", warn: true, w: -1.1 },
    원진: { label: "일지와 원진", line: "괜히 서운해지는 달", warn: true, w: -0.9 },
    해: { label: "일지와 해", line: "은근히 어긋나는 달", warn: true, w: -0.9 },
    "": { label: "", line: "", warn: false, w: 0 }
  };

  /* ── 귀인상 (그 달 천간 십성) ──────────────── */
  var GWIN = {
    비견: {
      who: "같이 걷는 사람",
      desc: "나이도 처지도 비슷해, 말을 반쯤만 해도 알아듣는 사람이에요.",
      where: "동네·학교·동호회처럼 매일 얼굴 보는 자리",
      keys: ["동갑", "동료", "함께"],
      how: "혼자 결정하지 말고 한 사람에게 먼저 물어보세요. 그 사람이 반대편을 봐 줘요."
    },
    겁재: {
      who: "경쟁하다 손 잡는 사람",
      desc: "처음엔 견제했지만 결국 같은 편이 되는 사람이에요.",
      where: "일하는 자리, 시험이나 경쟁이 있는 곳",
      keys: ["경쟁", "몫", "의리"],
      how: "먼저 몫을 나누는 말을 꺼내세요. 그 한마디로 경쟁자가 내 편이 돼요."
    },
    식신: {
      who: "먹이고 챙겨 주는 사람",
      desc: "밥 한 끼로 마음을 푸는, 내 몸을 먼저 챙겨 주는 사람이에요.",
      where: "식당·집밥 자리·편한 모임",
      keys: ["먹거리", "여유", "돌봄"],
      how: "누군가에게 먼저 한 끼를 사 보세요. 그 자리에서 다음 인연이 이어져요."
    },
    상관: {
      who: "말로 길을 열어 주는 사람",
      desc: "내 이야기를 남에게 옮겨 주는, 소개를 잘하는 사람이에요.",
      where: "발표·무대·사람 많은 모임",
      keys: ["소개", "표현", "재주"],
      how: "내가 한 일을 말로 정리해 두세요. 그 사람이 대신 알려 줘요."
    },
    편재: {
      who: "바깥에서 데려오는 사람",
      desc: "내가 모르는 판을 이미 알고 있는, 밖에서 온 사람이에요.",
      where: "새 거래처·여행지·처음 가는 모임",
      keys: ["기회", "인맥", "바깥"],
      how: "새로운 자리에 한 번만 얼굴을 내밀어 보세요. 그 자리가 시작이에요."
    },
    정재: {
      who: "실무에서 도와주는 사람",
      desc: "말보다 처리로 보여 주는, 일이 손에 붙는 사람이에요.",
      where: "은행·관공서·거래처·정산하는 자리",
      keys: ["정산", "계약", "실무"],
      how: "서류와 조건을 들고 가면 그 사람이 정확히 짚어 줘요."
    },
    편관: {
      who: "엄하게 채찍질하는 사람",
      desc: "칭찬은 아끼지만 나를 단단하게 만드는 사람이에요.",
      where: "업무 현장·훈련·면접",
      keys: ["압박", "성장", "규율"],
      how: "혹독한 말도 사실만 골라 들으세요. 그 사람 말이 제일 정확해요."
    },
    정관: {
      who: "윗자리에서 밀어 주는 사람",
      desc: "내 이름을 위에 올려 주는, 신뢰를 먼저 주는 사람이에요.",
      where: "회사·기관·면접장·공식 자리",
      keys: ["추천", "신뢰", "자리"],
      how: "부탁을 돌려 말하지 말고 정확히 말하세요. 이 달에는 그게 통해요."
    },
    편인: {
      who: "낯선 곳에서 만나는 스승",
      desc: "우연히 만나 생각의 방향을 바꿔 주는 사람이에요.",
      where: "온라인 강의·새로 간 모임·여행지",
      keys: ["새로움", "우연", "배움"],
      how: "익숙한 길을 한 번 벗어나 보세요. 그 우연이 이 달의 귀인이에요."
    },
    정인: {
      who: "조용히 알려 주는 어른",
      desc: "말수는 적지만 필요한 것을 먼저 챙겨 주는 사람이에요.",
      where: "서점·도서관·조용한 카페, 배움이 있는 자리",
      keys: ["배움", "소개", "조언"],
      how: "모르는 것을 아는 척하지 말고 물어보세요. 이 달에는 답이 와요."
    }
  };

  /* ── 2027년 12개월 (월건) ──────────────────
     1월은 입춘 전이라 2026 병오년의 마지막 달(신축월)로 봅니다. */
  var MONTHS = [
    { m: 1, br: 1, st: 7 },   // 신축
    { m: 2, br: 2, st: 8 },   // 임인
    { m: 3, br: 3, st: 9 },   // 계묘
    { m: 4, br: 4, st: 0 },   // 갑진
    { m: 5, br: 5, st: 1 },   // 을사
    { m: 6, br: 6, st: 2 },   // 병오
    { m: 7, br: 7, st: 3 },   // 정미
    { m: 8, br: 8, st: 4 },   // 무신
    { m: 9, br: 9, st: 5 },   // 기유
    { m: 10, br: 10, st: 6 }, // 경술
    { m: 11, br: 11, st: 7 }, // 신해
    { m: 12, br: 0, st: 8 }   // 임자
  ];

  var GOD_W = { 비견: 0.5, 겁재: -0.8, 식신: 1.1, 상관: -0.4, 편재: 0.9, 정재: 1.5, 편관: -1.3, 정관: 1.0, 편인: 0.8, 정인: 1.9 };

  /* ── 유틸 ─────────────────────────────────── */
  function pad(n) { return n < 10 ? "0" + n : "" + n; }

  function jdn(y, m, d) {
    var a = Math.floor((14 - m) / 12);
    var yy = y + 4800 - a;
    var mm = m + 12 * a - 3;
    return d + Math.floor((153 * mm + 2) / 5) + 365 * yy + Math.floor(yy / 4)
      - Math.floor(yy / 100) + Math.floor(yy / 400) - 32045;
  }
  function ganji(y, m, d) {
    var diff = jdn(y, m, d) - 2451551; // 2000-01-07 = 갑자일
    var idx = ((diff % 60) + 60) % 60;
    return { idx: idx, stem: idx % 10, branch: idx % 12 };
  }
  function isYangStem(i) { return i % 2 === 0; }
  function isYangBranch(b) { return b % 2 === 0; }

  /* CONTROLS[X] = X를 극하는 오행 (금은 목을 극한다) */
  function godName(meEl, meYang, tEl, tYang) {
    var same = (meYang === tYang);
    if (meEl === tEl) return same ? "비견" : "겁재";
    if (GENERATES[meEl] === tEl) return same ? "식신" : "상관";
    if (CONTROLS[tEl] === meEl) return same ? "편재" : "정재";   // 내가 극하는 쪽 = 재성
    if (CONTROLS[meEl] === tEl) return same ? "편관" : "정관";   // 나를 극하는 쪽 = 관성
    return same ? "편인" : "정인";
  }

  /* 받침에 맞춰 조사 붙이기 */
  function josa(word, withB, withoutB) {
    var c = word.charCodeAt(word.length - 1);
    if (c < 0xAC00 || c > 0xD7A3) return word + withoutB;
    return word + (((c - 0xAC00) % 28) !== 0 ? withB : withoutB);
  }

  var SAMHAP = [[2, 6, 10], [8, 0, 4], [11, 3, 7], [5, 9, 1]];
  var YUKHAP = { 0: 1, 1: 0, 2: 11, 11: 2, 3: 10, 10: 3, 4: 9, 9: 4, 5: 8, 8: 5, 6: 7, 7: 6 };
  var PA = { 0: 9, 9: 0, 1: 4, 4: 1, 2: 11, 11: 2, 3: 6, 6: 3, 5: 8, 8: 5, 7: 10, 10: 7 };
  var HAE = { 0: 7, 7: 0, 1: 6, 6: 1, 2: 5, 5: 2, 3: 4, 4: 3, 8: 11, 11: 8, 9: 10, 10: 9 };
  var WONJIN = { 0: 7, 7: 0, 1: 6, 6: 1, 2: 9, 9: 2, 3: 8, 8: 3, 4: 11, 11: 4, 5: 10, 10: 5 };
  var HYEONG_GROUPS = [[2, 5, 8], [1, 10, 7], [0, 3]];

  function relName(a, b) {
    if (a === b) return (a === 4 || a === 6 || a === 9 || a === 11) ? "형" : "";
    for (var i = 0; i < SAMHAP.length; i++) {
      var g = SAMHAP[i];
      if (g.indexOf(a) >= 0 && g.indexOf(b) >= 0) return "삼합";
    }
    if (YUKHAP[a] === b) return "육합";
    if ((a + 6) % 12 === b) return "충";
    for (var j = 0; j < HYEONG_GROUPS.length; j++) {
      var h = HYEONG_GROUPS[j];
      if (h.indexOf(a) >= 0 && h.indexOf(b) >= 0) return "형";
    }
    if (PA[a] === b) return "파";
    if (WONJIN[a] === b) return "원진";
    if (HAE[a] === b) return "해";
    return "";
  }

  function clamp(n, lo, hi) { return Math.max(lo, Math.min(hi, n)); }

  /* ── 상태 ─────────────────────────────────── */
  var state = { birth: "", stem: 0, branch: 0, yearGod: "", yearRel: "", months: [], gwin: [], care: [] };

  var elBirth = document.getElementById("birth");
  var elHint = document.getElementById("birth-hint");
  var elOk = document.getElementById("input-ok");
  var btnStart = document.getElementById("btn-start");

  function loadStore() {
    try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; }
  }
  function saveStore(patch) {
    var s = loadStore();
    for (var k in patch) s[k] = patch[k];
    try { localStorage.setItem(KEY, JSON.stringify(s)); } catch (e) {}
  }

  function show(which) {
    document.getElementById("view-start").hidden = (which !== "start");
    document.getElementById("view-result").hidden = (which !== "result");
    window.scrollTo(0, 0);
    if (document.scrollingElement) document.scrollingElement.scrollTop = 0;
  }

  function parseBirth(v) {
    if (!/^\d{8}$/.test(v)) return { ok: false, msg: "숫자 8자리로 넣어 주세요. (예: 19990108)" };
    var y = +v.slice(0, 4), m = +v.slice(4, 6), d = +v.slice(6, 8);
    if (y < 1900 || y > 2026) return { ok: false, msg: "연도는 1900~2026 사이로 넣어 주세요." };
    if (m < 1 || m > 12) return { ok: false, msg: "월은 01~12 사이로 넣어 주세요." };
    var last = new Date(y, m, 0).getDate();
    if (d < 1 || d > last) return { ok: false, msg: "그 달에 없는 날짜예요. 다시 확인해 주세요." };
    return { ok: true, y: y, m: m, d: d, msg: "" };
  }

  function setHint(msg) {
    elHint.textContent = msg || "";
    elOk.hidden = !!msg || !/^\d{8}$/.test(elBirth.value);
  }

  /* ── 계산 ─────────────────────────────────── */
  function computeMonths() {
    var meEl = STEM_EL[state.stem], meYang = isYangStem(state.stem);
    var out = [];
    for (var i = 0; i < MONTHS.length; i++) {
      var mo = MONTHS[i];
      var gStem = godName(meEl, meYang, STEM_EL[mo.st], isYangStem(mo.st));
      var gBr = godName(meEl, meYang, BRANCH_EL[mo.br], isYangBranch(mo.br));
      var rel = relName(state.branch, mo.br);
      var total = GOD_W[gStem] + GOD_W[gBr] * 0.55 + RELS[rel].w;
      out.push({
        m: mo.m, br: mo.br, st: mo.st,
        gStem: gStem, gBr: gBr, rel: rel,
        total: total,
        pct: clamp(Math.round(52 + total * 10.5), 6, 98)
      });
    }
    return out;
  }

  function compute() {
    var p = parseBirth(state.birth);
    var g = ganji(p.y, p.m, p.d);
    state.stem = g.stem;
    state.branch = g.branch;

    var meEl = STEM_EL[state.stem], meYang = isYangStem(state.stem);
    state.yearGod = godName(meEl, meYang, "화", false);          // 2027 정(丁) — 음화
    state.yearRel = relName(state.branch, 7);                     // 2027 미(未)

    state.months = computeMonths();

    var sorted = state.months.slice().sort(function (a, b) {
      if (b.total !== a.total) return b.total - a.total;
      return a.m - b.m;
    });
    state.gwin = sorted.slice(0, 2).sort(function (a, b) { return a.m - b.m; });
    state.care = sorted.slice(-2).sort(function (a, b) { return a.m - b.m; });

    for (var i = 0; i < state.months.length; i++) {
      var mo = state.months[i];
      mo.kind = (mo.m === state.gwin[0].m || mo.m === state.gwin[1].m) ? "gwin"
        : (mo.m === state.care[0].m || mo.m === state.care[1].m) ? "care" : "mid";
    }
  }

  function monthByM(m) {
    for (var i = 0; i < state.months.length; i++) if (state.months[i].m === m) return state.months[i];
    return state.months[0];
  }

  function monthsText(arr) {
    return arr.map(function (x) { return x.m + "월"; }).join(", ");
  }

  /* ── 그림: 등불 히어로 ────────────────────── */
  function ringSVG() {
    var s = '<svg viewBox="0 0 240 240" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">';
    s += '<defs><radialGradient id="glow" cx="50%" cy="50%" r="50%">' +
      '<stop offset="0%" stop-color="#FFDCA8" stop-opacity="0.9"/>' +
      '<stop offset="100%" stop-color="#FFDCA8" stop-opacity="0"/>' +
      '</radialGradient></defs>';
    s += '<circle cx="120" cy="118" r="86" fill="url(#glow)"/>';
    s += '<circle cx="120" cy="118" r="96" fill="none" stroke="#E9D9C1" stroke-width="1.4" stroke-dasharray="2 7"/>';
    for (var i = 0; i < 12; i++) {
      var a = (i * 30 - 90) * Math.PI / 180;
      var x = 120 + 96 * Math.cos(a), y = 118 + 96 * Math.sin(a);
      s += '<circle cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" r="10" fill="#FFFDF8" stroke="#E0CDB2" stroke-width="1.4"/>';
      s += '<text x="' + x.toFixed(1) + '" y="' + (y + 3.2).toFixed(1) + '" text-anchor="middle" ' +
        'font-family="sans-serif" font-size="8.5" font-weight="700" fill="#A28C6E">' + (i + 1) + '</text>';
    }
    // 등불
    s += '<ellipse cx="120" cy="168" rx="36" ry="5" fill="#B98A5A" opacity="0.16"/>';
    s += '<path d="M120 42 v12" stroke="#8E6A3E" stroke-width="2" stroke-linecap="round"/>';
    s += '<rect x="109" y="52" width="22" height="7" rx="2.5" fill="#9C6B36"/>';
    s += '<path d="M86 96 q0 -38 34 -38 q34 0 34 38 q0 40 -34 40 q-34 0 -34 -40 z" fill="#BE5440"/>';
    s += '<path d="M120 58 q-20 8 -20 38 q0 30 10 40" fill="none" stroke="#A2402D" stroke-width="1.6" opacity="0.7"/>';
    s += '<path d="M120 58 q20 8 20 38 q0 30 -10 40" fill="none" stroke="#A2402D" stroke-width="1.6" opacity="0.7"/>';
    s += '<path d="M120 58 v78" fill="none" stroke="#A2402D" stroke-width="1.4" opacity="0.5"/>';
    s += '<ellipse cx="120" cy="98" rx="13" ry="17" fill="#FFEFC8" opacity="0.92"/>';
    s += '<path d="M120 88 q-6 8 0 18 q6 -10 0 -18 z" fill="#F0A93C"/>';
    s += '<rect x="109" y="134" width="22" height="7" rx="2.5" fill="#9C6B36"/>';
    s += '<path d="M120 141 v10" stroke="#9C6B36" stroke-width="2" stroke-linecap="round"/>';
    s += '<path d="M116 152 q4 6 8 0" stroke="#9C6B36" stroke-width="2" fill="none" stroke-linecap="round"/>';
    s += '</svg>';
    return s;
  }

  function gwinSVG(kind) {
    var ink = "#A8422F", gold = "#C08A3E", soft = "#FBEAE4";
    var s = '<svg viewBox="0 0 48 48" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" fill="none" ' +
      'stroke="' + ink + '" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round">';
    if (kind === "비견" || kind === "겁재") {
      s += '<circle cx="17" cy="17" r="6"/><circle cx="32" cy="19" r="5"/>';
      s += '<path d="M6 38 q0 -12 11 -12 q11 0 11 12"/><path d="M28 38 q0 -10 9 -10 q7 0 7 10"/>';
    } else if (kind === "식신") {
      s += '<path d="M8 22 h32 q0 12 -16 12 q-16 0 -16 -12z" fill="' + soft + '"/>';
      s += '<path d="M18 34 v6 M30 34 v6"/><path d="M24 14 v-6"/>';
      s += '<path d="M20 8 q4 4 8 0" stroke="' + gold + '"/>';
    } else if (kind === "상관") {
      s += '<path d="M16 26 q8 -6 16 0" fill="' + soft + '"/>';
      s += '<path d="M14 26 l-6 -4 v16 l6 -4z" fill="' + soft + '"/>';
      s += '<path d="M30 12 q6 2 6 8" stroke="' + gold + '"/><path d="M32 20 q8 6 2 12" stroke="' + gold + '"/>';
    } else if (kind === "편재" || kind === "정재") {
      s += '<rect x="9" y="16" width="30" height="20" rx="3" fill="' + soft + '"/>';
      s += '<path d="M9 22 h30"/><circle cx="24" cy="30" r="4" stroke="' + gold + '"/>';
    } else if (kind === "편관" || kind === "정관") {
      s += '<path d="M24 8 l12 5 v9 q0 12 -12 17 q-12 -5 -12 -17 v-9z" fill="' + soft + '"/>';
      s += '<path d="M18 24 l4 4 l8 -9" stroke="' + gold + '"/>';
    } else if (kind === "편인") {
      s += '<path d="M24 12 q10 0 12 10 q-8 -2 -12 2 q-4 -4 -12 -2 q2 -10 12 -10z" fill="' + soft + '"/>';
      s += '<path d="M24 24 v14"/><path d="M14 38 h20"/>';
    } else {
      s += '<path d="M10 14 q14 -4 14 4 v18 q0 -8 -14 -4z" fill="' + soft + '"/>';
      s += '<path d="M38 14 q-14 -4 -14 4 v18 q0 -8 14 -4z" fill="' + soft + '"/>';
      s += '<path d="M24 18 v18"/>';
    }
    return s + "</svg>";
  }

  /* ── 렌더: 결과 ───────────────────────────── */
  function renderResult() {
    var stKR = STEMS_KR[state.stem], el = STEM_EL[state.stem];
    var S = SELF[stKR], YG = GODS[state.yearGod];

    document.getElementById("res-eyebrow").textContent = "2027 정미년 · " + stKR + el + "일간";
    document.getElementById("res-title").textContent = "귀인 달은 " + monthsText(state.gwin);
    var yRel = RELS[state.yearRel];
    document.getElementById("res-sub").textContent =
      "2027년은 " + josa(YG.n, "이", "가") + " 들어오는 해 — " + YG.yearLine + (yRel.warn ? " · 일지와 부딪히니 속도를 조절하세요" : "");

    document.getElementById("self-badge").textContent = STEMS_HANJA[state.stem] + EL_HANJA[el];
    document.getElementById("self-title").textContent = S.title;
    document.getElementById("self-line").textContent = S.line + " · " +
      (state.yearRel && RELS[state.yearRel].warn ? "2027년에는 한 번씩 숨 고르기가 필요해요." : "2027년에는 기운이 순하게 흘러요.");

    /* 귀인 달 */
    document.getElementById("gwin-list").innerHTML = state.gwin.map(function (mo) {
      var G = GODS[mo.gStem], R = RELS[mo.rel], W = GWIN[mo.gStem];
      var sub = (mo.rel ? R.label + " · " : "") + G.flow;
      return '<div class="gwin-item">' +
        '<div class="gwin-top">' +
          '<span class="gwin-num"><b>' + mo.m + '</b><span>월</span></span>' +
          '<span class="gwin-tag">귀인 달</span>' +
        '</div>' +
        '<p class="gwin-line">' + G.line + '</p>' +
        '<p class="gwin-sub">' + sub + '</p>' +
        '<div class="gwin-who"><i>貴</i>이 달에 만나는 귀인 · ' + W.who + '</div>' +
      '</div>';
    }).join("");

    /* 조심할 달 */
    document.getElementById("care-list").innerHTML = state.care.map(function (mo) {
      var G = GODS[mo.gStem], R = RELS[mo.rel];
      var sub = (mo.rel ? R.line + " — " : "") + G.caution;
      return '<div class="care-item">' +
        '<div class="gwin-top">' +
          '<span class="gwin-num"><b>' + mo.m + '</b><span>월</span></span>' +
          '<span class="gwin-tag calm">조심할 달</span>' +
        '</div>' +
        '<p class="gwin-line">' + G.line + '</p>' +
        '<p class="gwin-sub">' + sub + '</p>' +
        '<div class="gwin-who"><i>緩</i>이 달에 챙길 것 · ' + G.todo + '</div>' +
      '</div>';
    }).join("");

    /* 귀인상 */
    var top = state.gwin[0];
    var W = GWIN[top.gStem];
    document.getElementById("gwin-k").textContent = top.m + "월 · " + GODS[top.gStem].n + "의 기운";
    document.getElementById("gwin-name").textContent = W.who;
    document.getElementById("gwin-desc").textContent = W.desc;
    document.getElementById("gwin-where").textContent = W.where;
    document.getElementById("gwin-keys").textContent = W.keys.join(" · ");
    document.getElementById("gwin-how").textContent = W.how;
    document.getElementById("gwin-figure").innerHTML = gwinSVG(top.gStem);

    /* 열두 달 흐름 */
    document.getElementById("flow-list").innerHTML = state.months.map(function (mo) {
      var G = GODS[mo.gStem];
      var relShort = mo.rel ? RELS[mo.rel].label.replace("일지와 ", "") : "";
      var txt = G.short + (relShort ? " · " + relShort : "");
      return '<div class="flow-row is-' + mo.kind + '">' +
        '<span class="flow-m">' + mo.m + '월</span>' +
        '<span class="flow-bar"><i style="width:' + mo.pct + '%"></i></span>' +
        '<span class="flow-txt">' + txt + '</span>' +
      '</div>';
    }).join("");

    var body = document.getElementById("tk-deep-body");
    var lock = document.getElementById("tk-deep-lock");
    if (body) body.hidden = true;
    if (lock) lock.hidden = false;
  }

  /* ── 심층(광고): 열두 달 상세 ─────────────── */
  function deepSpec() {
    var rows = state.months.map(function (mo) {
      var tag = mo.kind === "gwin" ? "귀인" : mo.kind === "care" ? "조심" : "보통";
      return { k: mo.m + "월 · " + GODS[mo.gStem].n, pct: mo.pct, label: tag };
    });
    var notes = state.months.map(function (mo) {
      var G = GODS[mo.gStem], R = RELS[mo.rel];
      var t = mo.m + "월 · " + G.n + (mo.rel ? " · " + R.label : "");
      var b = G.flow + " 할 일 — " + G.todo + " 조심 — " + G.caution;
      return { t: t, b: b };
    });
    return {
      lead: "2027년 열두 달을 내 일간(" + STEMS_KR[state.stem] + EL_HANJA[STEM_EL[state.stem]] + ")과 일지(" +
        BRANCH_KR[state.branch] + ")에 맞춰 풀었어요. 달마다 기운·할 일·조심할 것을 한 줄씩 담았어요.",
      rows: rows,
      notes: notes
    };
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
  function svgImage(svg) {
    return new Promise(function (resolve) {
      var img = new Image();
      var timer = setTimeout(function () { resolve(null); }, 2500);
      img.onload = function () { clearTimeout(timer); resolve(img); };
      img.onerror = function () { clearTimeout(timer); resolve(null); };
      img.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
    });
  }

  function drawShare() {
    var W = 1080, H = 1350;
    var stKR = STEMS_KR[state.stem], el = STEM_EL[state.stem];
    var top = state.gwin[0], W1 = GWIN[top.gStem];
    var careG = GODS[state.care[0].gStem];

    return svgImage(gwinSVG(top.gStem)).then(function (ic) {
      var cv = document.createElement("canvas");
      cv.width = W; cv.height = H;
      var x = cv.getContext("2d");

      x.fillStyle = "#FDF8F1";
      x.fillRect(0, 0, W, H);
      // 위쪽 은은한 빛
      var g1 = x.createRadialGradient(W / 2, 210, 20, W / 2, 210, 460);
      g1.addColorStop(0, "rgba(255,227,190,0.55)");
      g1.addColorStop(1, "rgba(255,227,190,0)");
      x.fillStyle = g1;
      x.fillRect(0, 0, W, 640);

      x.textAlign = "left";
      x.fillStyle = "#241F1C";
      x.font = "800 34px " + FONT;
      x.fillText("2027 귀인 조심할 달", 80, 106);
      x.textAlign = "right";
      x.fillStyle = "#9A8F82";
      x.font = "700 26px " + FONT;
      x.fillText("월하", W - 80, 106);

      x.textAlign = "left";
      x.fillStyle = "#A8422F";
      x.font = "800 25px " + FONT;
      x.fillText("2027 정미년 · " + stKR + el + "일간 · " + GODS[state.yearGod].n, 80, 168);

      x.fillStyle = "#241F1C";
      x.font = "800 40px " + FONT;
      x.fillText("내 귀인 달은", 80, 258);

      x.fillStyle = "#A8422F";
      x.font = "800 84px " + FONT;
      x.fillText(monthsText(state.gwin), 80, 350);

      // 귀인 카드
      roundRect(x, 80, 400, W - 160, 286, 38);
      x.fillStyle = "#FFF9F3"; x.fill();
      x.strokeStyle = "#F3DCCF"; x.lineWidth = 2; x.stroke();

      x.fillStyle = "#A8422F";
      x.font = "800 23px " + FONT;
      x.fillText("귀인이 붙는 달", 120, 448);
      if (ic) x.drawImage(ic, W - 190, 412, 74, 74);

      for (var i = 0; i < 2; i++) {
        var mo = state.gwin[i], G = GODS[mo.gStem], GW = GWIN[mo.gStem];
        var by = 512 + i * 104;
        x.fillStyle = "#A8422F";
        x.font = "800 40px " + FONT;
        x.fillText(mo.m + "월", 120, by);
        x.fillStyle = "#241F1C";
        x.font = "800 27px " + FONT;
        var l1 = G.line;
        x.fillText(l1, 240, by - 10);
        x.fillStyle = "#8A6553";
        x.font = "600 23px " + FONT;
        var l2 = wrap(x, GW.who + " · " + GW.where.split(",")[0], W - 400, 1);
        x.fillText(l2[0] || "", 240, by + 24);
      }

      // 조심할 달
      roundRect(x, 80, 716, W - 160, 210, 38);
      x.fillStyle = "#EDF0F6"; x.fill();
      x.fillStyle = "#3C4A63";
      x.font = "800 23px " + FONT;
      x.fillText("조심할 달", 120, 764);
      x.fillStyle = "#241F1C";
      x.font = "800 40px " + FONT;
      x.fillText(monthsText(state.care), 120, 822);
      x.fillStyle = "#5A6478";
      x.font = "600 24px " + FONT;
      var cl = wrap(x, careG.caution, W - 260, 2);
      for (var k = 0; k < cl.length; k++) x.fillText(cl[k], 120, 866 + k * 33);

      // 열두 달 흐름
      x.fillStyle = "#241F1C";
      x.font = "800 23px " + FONT;
      x.fillText("2027년 열두 달", 80, 1000);

      var bx = 80, bw = (W - 160) / 12, base = 1150, maxH = 96;
      for (var j = 0; j < state.months.length; j++) {
        var mm = state.months[j];
        var h = Math.max(10, Math.round(maxH * mm.pct / 100));
        var cx2 = bx + j * bw + bw / 2;
        x.fillStyle = mm.kind === "gwin" ? "#A8422F" : mm.kind === "care" ? "#3C4A63" : "#DCCBB4";
        roundRect(x, cx2 - 17, base - h, 34, h, 12);
        x.fill();
        x.fillStyle = "#9A8F82";
        x.font = "700 19px " + FONT;
        x.textAlign = "center";
        x.fillText(String(mm.m), cx2, base + 30);
      }
      x.textAlign = "left";

      x.fillStyle = "#A3998C";
      x.font = "600 23px " + FONT;
      x.textAlign = "center";
      x.fillText("월하 · 2027 귀인 조심할 달 · 재미로 보는 서비스", W / 2, H - 52);
      return cv;
    });
  }

  function shareText() {
    var top = state.gwin[0], W1 = GWIN[top.gStem];
    var care = GODS[state.care[0].gStem];
    return [
      "2027년 내 귀인 달은 " + monthsText(state.gwin) + "래요.",
      "귀인은 " + W1.who + " — " + W1.where,
      "조심할 달은 " + monthsText(state.care) + " · " + care.caution,
      "",
      "월하 · 2027 귀인 조심할 달 (재미로 보는 서비스)"
    ].join("\n");
  }

  var sheet = document.getElementById("sheet");

  function openShare() {
    var imgEl = document.getElementById("share-img");
    var dl = document.getElementById("btn-download");
    drawShare().then(function (cv) {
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
    try {
      var file = new File([blob], "2027귀인달력.png", { type: "image/png" });
      if (navigator.canShare && navigator.canShare({ files: [file] })) {
        btn.hidden = false;
        btn.onclick = function () {
          navigator.share({ files: [file], text: shareText() }).catch(function () {});
        };
      } else {
        btn.hidden = true;
      }
    } catch (e) { btn.hidden = true; }
  }

  document.getElementById("btn-card").addEventListener("click", openShare);
  document.getElementById("btn-sheet-close").addEventListener("click", function () { sheet.hidden = true; });
  sheet.addEventListener("click", function (e) { if (e.target === sheet) sheet.hidden = true; });

  /* ── 입력 처리 ─────────────────────────────── */
  elBirth.addEventListener("input", function () {
    var v = elBirth.value.replace(/[^\d]/g, "").slice(0, 8);
    elBirth.value = v;
    if (v.length === 8) { var p = parseBirth(v); setHint(p.ok ? "" : p.msg); }
    else setHint("");
  });
  elBirth.addEventListener("keydown", function (e) {
    if (e.key === "Enter") btnStart.click();
  });

  btnStart.addEventListener("click", function () {
    var v = elBirth.value.replace(/[^\d]/g, "");
    var p = parseBirth(v);
    if (!p.ok) { setHint(p.msg); elBirth.focus(); return; }
    setHint("");
    state.birth = v;
    compute();
    saveStore({ birth: v });
    renderResult();
    show("result");
  });

  document.getElementById("btn-again").addEventListener("click", function () {
    show("start");
    elBirth.focus();
  });

  /* ── 시작 화면 초기화 ─────────────────────── */
  (function init() {
    document.getElementById("hero-ring").innerHTML = ringSVG();
    var s = loadStore();
    if (s.birth && /^\d{8}$/.test(s.birth) && parseBirth(s.birth).ok) {
      state.birth = s.birth;
      elBirth.value = s.birth;
      compute();
      renderResult();
      show("result");
    }
  })();

  /* ── 토스 공유 · 광고 · 알림 연결 ─────────── */
  if (window.TK) {
    window.TK.init({
      appName: "wolha-2027gwiin",
      deepAdGroupId: "ait.v2.live.b305a04d10f1439d",
      notifyTemplateCode: "wolha-2027gwiin-daily",
      shareText: function () { return shareText(); },
      deep: deepSpec
    });
  }
})();
