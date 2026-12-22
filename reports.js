/* ============================================================
   월하 月下 — 체험단 무료 심층 리포트 4종 (reports.js, 2026-12-22)
   ① love  : 연애 심리 × 타로 속마음 리포트 (정가 990원)
   ② mbti  : 정밀 MBTI × 타로 성향 분석 (정가 1,900원)
   ③ y2027 : 2027 연애·재물 전환점 리포트 (정가 2,900원)
   ④ full  : 1:1 맞춤 심리·타로·사주 종합 리포트 (정가 4,900원)
   - 모든 내용은 이미 가진 생년월일시(state.input·state.natal)와
     engine.js 계산 결과 + 질문/카드로 브라우저 안에서 생성합니다.
   - 서버 전송 없음 · 외부 AI 호출 없음.
   ============================================================ */
window.WolhaReports = (function () {
  'use strict';

  var E = SajuEngine;
  var SITE_URL = 'https://wolha-saju.netlify.app';
  var MIRROR_URL = 'https://dayoung-wolha.github.io/wolha-saju/';

  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  /* ── 문자열 → 결정적 난수 (같은 사람·같은 질문이면 같은 카드) ── */
  function hashSeed(str) {
    var h = 2166136261;
    for (var i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = Math.imul ? Math.imul(h, 16777619) : ((h * 16777619) | 0);
    }
    return h >>> 0;
  }
  function rngFor(str) {
    var a = hashSeed(str);
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function dots(score) {
    var h = '';
    for (var i = 1; i <= 5; i++) h += '<i class="' + (i <= score ? 'on' : '') + '"></i>';
    return '<span class="score" role="img" aria-label="5점 만점에 ' + score + '점">' + h + '</span>';
  }

  function todayLabel() {
    var d = new Date();
    return d.getFullYear() + '.' + String(d.getMonth() + 1).padStart(2, '0') + '.' + String(d.getDate()).padStart(2, '0');
  }

  function callName(inp) {
    var nm = (inp && inp.name ? String(inp.name) : '').trim();
    return nm ? nm + ' 님' : '당신';
  }

  function birthLine(inp, n) {
    var s = n.solar;
    var calTxt = n.inputLunar
      ? '음력 ' + inp.y + '.' + inp.m + '.' + inp.d + (n.inputLunar.leap ? '(윤달)' : '') + ' → 양력 ' + s.y + '.' + s.m + '.' + s.d
      : '양력 ' + s.y + '.' + s.m + '.' + s.d;
    var hourTxt = (n.hourBranch === null || n.hourBranch === undefined) ? '시간 모름' : E.HOUR_RANGES[n.hourBranch][0];
    return calTxt + ' · ' + hourTxt + (inp.gender ? ' · ' + inp.gender : '');
  }

  function gzText(n) {
    return n.pillars.map(function (p) {
      return p.stem === null ? '?' : E.STEMS[p.stem] + E.BRANCHES[p.branch];
    }).join(' ');
  }
  function gzHanjaText(n) {
    return n.pillars.map(function (p) {
      return p.stem === null ? '?' : E.STEMS_H[p.stem] + E.BRANCHES_H[p.branch];
    }).join(' ');
  }

  /* ── 공통 데이터 ── */
  function context(ctx) {
    var n = ctx.natal;
    var inp = ctx.input || {};
    var stem = E.STEMS[n.dayStem];
    var dg = E.DAY_STEM_INFO[stem];
    var deep = E.STEM_DEEP[stem] || {};
    var verdicts = E.elementVerdicts(n.counts, n.total);
    var strongest = E.strongestElement(n);
    var weakest = E.weakestElement(n);
    var astro = E.westernAstrology(n);
    var yf = E.yearFortune(n.dayStem, 2027);
    var ff = E.fieldFortune(n, 2027);
    var mf = E.monthlyFlow(n, 2027);
    var lucky = E.luckyPoints(n);
    var themes = E.coreThemes(n);
    var structure = E.structureReading(n);
    var zw = null;
    try { zw = E.ziweiChart(n, inp.gender || ''); if (zw && zw.error) zw = null; } catch (e) { zw = null; }
    var vd = null, vr = null;
    try {
      var place = E.VD_PLACE[0];
      for (var i = 0; i < E.VD_PLACE.length; i++) if (E.VD_PLACE[i].name === '서울') place = E.VD_PLACE[i];
      var hb = (typeof inp.hourBranch === 'number') ? inp.hourBranch : (typeof inp.hourBranch === 'string' && inp.hourBranch !== '' ? parseInt(inp.hourBranch, 10) : null);
      vd = E.vedicChart({
        y: n.solar.y, m: n.solar.m, d: n.solar.d,
        hourDec: null, hourBranch: hb,
        lat: place.lat, lon: place.lon, placeName: place.name
      });
      vr = E.vedicReading(vd);
    } catch (e2) { vd = null; vr = null; }
    return {
      n: n, inp: inp, stem: stem, dg: dg, deep: deep, name: callName(inp), who: callName(inp),
      verdicts: verdicts, strongest: strongest, weakest: weakest,
      astro: astro, sig: astro.sign, yf: yf, ff: ff, mf: mf, lucky: lucky,
      themes: themes, structure: structure, zw: zw, vd: vd, vr: vr,
      meta: ctx.meta || {}
    };
  }

  function reportOf(id) {
    return (window.WolhaCoupon && window.WolhaCoupon.reportOf(id)) || { id: id, no: '', name: id, full: id, price: 0, line: '', hanja: '' };
  }

  /* ── 커버 (후기 캡처용) ── */
  function cover(id, d, ctx) {
    var r = reportOf(id);
    return '' +
      '<header class="rp-cover">' +
        '<div class="rp-cover-top">' +
          '<span class="rp-brand"><span class="rp-moon" aria-hidden="true">☾</span> 월하 <em>月下</em></span>' +
          '<span class="rp-ticket-badge">🎟️ 체험단 무료 리포트</span>' +
        '</div>' +
        '<p class="rp-cover-kicker">' + r.no + ' · 정가 ' + r.price.toLocaleString('ko-KR') + '원 리포트</p>' +
        '<h3 class="rp-cover-title">' + esc(r.full) + '</h3>' +
        '<p class="rp-cover-sub">' + esc(r.line) + '</p>' +
        '<div class="rp-cover-meta">' +
          '<span>' + esc(d.name) + '</span>' +
          '<span>' + esc(birthLine(d.inp, d.n)) + '</span>' +
          '<span>' + todayLabel() + '</span>' +
        '</div>' +
        '<div class="rp-cover-foot"><span>wolha-saju.netlify.app</span><span>@_wolha_saju</span></div>' +
      '</header>';
  }

  function qbox(q, extra) {
    if (!q) return '';
    return '<div class="rp-qbox">' +
      '<span class="rp-qtag">Q</span>' +
      '<div><p class="rp-qtext">' + esc(q) + '</p>' + (extra ? '<p class="rp-qsub">' + extra + '</p>' : '') + '</div>' +
      '</div>';
  }

  /* ── 타로 카드 묶음 ── */
  function tarotCardsHtml(dr, labels) {
    return dr.cards.map(function (c, i) {
      var pos = labels && labels[i] ? labels[i] : c.position;
      var loveRow = '', workRow = '', caRow = '';
      (c.rows || []).forEach(function (rw) {
        if (rw.key === 'love') loveRow = rw.text;
        if (rw.key === 'work') workRow = rw.text;
        if (rw.key === 'caution') caRow = rw.text;
      });
      return '<article class="rp-card">' +
        '<div class="rp-card-top">' +
          '<span class="rp-card-pos">' + (i + 1) + '. ' + pos + '</span>' +
          '<span class="rp-card-dir' + (c.reversed ? ' is-rev' : '') + '">' + (c.reversed ? '역방향' : '정방향') + '</span>' +
        '</div>' +
        '<div class="rp-card-name">' +
          '<span class="rp-card-sym" aria-hidden="true">' + c.card.symbol + '</span>' +
          '<b>' + c.card.roman + ' · ' + c.card.name + '</b><em>' + c.card.en + '</em>' +
        '</div>' +
        '<div class="rp-card-keys">' + c.card.keys.map(function (k) { return '<span>' + k + '</span>'; }).join('') + '</div>' +
        '<p class="rp-card-meaning"><b>' + (c.reversed ? '거꾸로 선 뜻' : '바른 뜻') + '</b> ' + c.meaning + '</p>' +
        (c.scene ? '<p class="rp-card-scene">' + c.scene + '</p>' : '') +
        (c.story ? '<p class="rp-card-story">' + c.story + '</p>' : '') +
        '<div class="rp-card-rows">' +
          (c.mind ? '<p><b>속마음</b> ' + c.mind + '</p>' : '') +
          (loveRow ? '<p><b>연애·관계</b> ' + loveRow + '</p>' : '') +
          (workRow ? '<p><b>일·돈</b> ' + workRow + '</p>' : '') +
          (caRow ? '<p><b>주의</b> ' + caRow + '</p>' : '') +
          '<p><b>지금 할 것</b> ' + (c.oneAction || c.card.advice) + '</p>' +
        '</div>' +
      '</article>';
    }).join('');
  }

  function tarotSummary(dr) {
    return '<div class="rp-tarot-sum">' +
      '<div class="rp-ts-row"><span>흐름</span><b>' + dr.flow.label + '</b></div>' +
      '<p class="rp-ts-headline">' + dr.headline + '</p>' +
      '<p class="rp-ts-note">' + dr.flow.note + '</p>' +
      '<div class="rp-ts-two">' +
        '<div><b>지금 할 것</b><p>' + dr.doText + '</p></div>' +
        '<div><b>피할 것</b><p>' + dr.avoidText + '</p></div>' +
      '</div>' +
    '</div>';
  }

  /* ── 질문 → 타로 주제 고르기 ── */
  function topicFromQuestion(q) {
    var s = String(q || '');
    if (/재회|다시\s*만|연락|읽씹|전남친|전여친|헤어|이별|끊긴|돌아올|붙잡/.test(s)) return { key: 'reunion', label: '재회·연락' };
    if (/연애|사랑|썸|소개팅|고백|짝사랑|남자|여자|남친|여친|연인|결혼|첫인상/.test(s)) return { key: 'love', label: '연애·속마음' };
    if (/돈|재물|월급|수입|투자|부업|취업|이직|합격|시험|직장|사업|창업|면접|연봉/.test(s)) return { key: 'money', label: '재물·직장' };
    return { key: 'today', label: '오늘의 흐름' };
  }

  function drawReading(topicKey, seedStr) {
    var picked = E.drawCards(topicKey, rngFor(seedStr));
    return E.tarotDeepReading(topicKey, picked);
  }

  /* ════════════════════════════════════════════════════════
     ① 연애 심리 × 타로 속마음 리포트 · 990원
     ════════════════════════════════════════════════════════ */
  function buildLove(d, ctx) {
    var n = d.n, dg = d.dg, deep = d.deep, astro = d.astro, sig = d.sig;
    var q = (d.meta.question || '').trim();
    var attempt = (d.meta.attempts && d.meta.attempts.love) || 0;
    var seed = [n.solar.y, n.solar.m, n.solar.d, n.hourBranch, d.inp.gender, q, attempt, 'love'].join('|');
    var dr = drawReading('love', seed);
    var a = dr.cards[0], b = dr.cards[1], c = dr.cards[2];

    var strongF = E.ELEM_FORTUNE[d.strongest.el] || {};
    var weakF = E.ELEM_FORTUNE[d.weakest.el] || {};

    var summary =
      '<section class="tldr" aria-label="한눈에 보기">' +
        '<div class="tldr-head"><h3 class="tldr-title">한눈에 보기</h3><span class="tldr-note">속마음 리포트 30초 요약</span></div>' +
        '<ul class="tldr-list">' +
          '<li class="tldr-row"><span class="tldr-no">01</span><div class="tldr-body"><div class="tldr-top"><span class="tldr-label">타고난 사랑 방식</span><span class="tldr-value">' + d.stem + d.n.myElement + ' · ' + dg.image + '</span></div><p class="tldr-desc">' + dg.core + ' — ' + dg.love + '</p></div></li>' +
          '<li class="tldr-row"><span class="tldr-no">02</span><div class="tldr-body"><div class="tldr-top"><span class="tldr-label">끌리는 사람 · 잘 맞는 사람</span><span class="tldr-value">' + sig.sym + ' ' + sig.name + ' · ' + astro.matchEl + ' 원소</span></div><p class="tldr-desc">' + sig.attract + ' ' + astro.matchText + '</p></div></li>' +
          '<li class="tldr-row"><span class="tldr-no">03</span><div class="tldr-body"><div class="tldr-top"><span class="tldr-label">지금 마음의 흐름</span><span class="tldr-value">' + dr.flow.label + '</span></div><p class="tldr-desc">' + dr.headline + '</p></div></li>' +
        '</ul>' +
      '</section>';

    /* ① 무의식 연애 패턴 */
    var pat = '';
    pat += '<p class="para"><b>' + esc(d.name) + '</b>의 사주는 <b>' + d.stem + d.n.myElement + '(' + dg.hanja + ') · ' + d.n.strength + '</b>이에요. ' + dg.text + '</p>';
    pat += '<p class="para">사랑할 때는 이렇게 나와요 — <b>' + dg.love + '</b> 반대로 지칠 때는 <b>' + dg.caution + '</b></p>';
    pat += '<div class="rp-quote-s"><b>타고난 무기</b><p>' + (deep.gift || '') + '</p></div>';
    pat += '<div class="rp-quote-s is-warn"><b>무의식의 그림자</b><p>' + (deep.trap || dg.caution) + '</p></div>';
    pat += '<div class="rp-sub-head">오행으로 보는 감정 습관</div>';
    pat += '<ul class="rp-ul">';
    pat += '<li><b>' + d.strongest.el + '(' + d.strongest.hanja + ') ' + Math.round(d.strongest.pct) + '% — ' + d.strongest.keys + '</b> ' + (d.strongest.state === '과다' ? (strongF.over || '') : (strongF.scene || '') + ' 기운이 넉넉해요.') + '</li>';
    pat += '<li><b>' + d.weakest.el + '(' + d.weakest.hanja + ') ' + Math.round(d.weakest.pct) + '% — 가장 적은 기운</b> ' + (weakF.lack || '') + '</li>';
    pat += '</ul>';
    pat += '<div class="rp-sub-head">별자리로 보는 연애 성향 — ' + sig.sym + ' ' + sig.name + '</div>';
    pat += '<p class="para">' + sig.love + ' ' + astro.elementText + ' ' + astro.modalityText + '</p>';
    pat += '<p class="para"><b>반복하는 패턴</b> ' + sig.pattern + '</p>';

    if (d.zw) {
      var sp = d.zw.spouse;
      var spTxt = '';
      if (sp.stars.length) {
        spTxt = sp.stars.map(function (s) {
          var zs = E.ZW_STARS[s.name] || {};
          return '<b>' + s.name + '(' + s.hanja + ') · ' + (zs.key || s.key) + '</b> — ' + (zs.love || '');
        }).join('<br>');
      } else {
        spTxt = '부처궁에 주성이 없어 맞은편 궁의 기운으로 읽어요. 인연은 겉으로 드러난 조건보다, 나를 편하게 해 주는 사람에게서 열려요.';
      }
      pat += '<div class="rp-sub-head">자미두수 부처궁 — 인연의 자리</div>' +
        '<div class="rp-quote-s"><b>' + sp.palace.name + ' · ' + sp.palace.branch + '(' + sp.palace.branchHanja + ') 자리</b><p>' + spTxt + '</p></div>';
    }

    if (d.vr) {
      var vl = d.vr.love || {};
      pat += '<div class="rp-sub-head">베딕 점성술 — 사랑의 별</div>' +
        '<p class="para">' + (vl.house || '') + ' ' + (vl.lord || '') + ' <b>끌리는 사람</b> ' + (vl.style || '') + ' <b>금성</b> ' + (vl.venus || '') + '</p>';
    }

    /* 질문 맞춤 한 단락 */
    var qpara = '';
    if (q) {
      qpara = '<div class="rp-qbox"><span class="rp-qtag">Q</span><div><p class="rp-qtext">' + esc(q) + '</p>' +
        '<p class="rp-qsub">질문하신 결을 이 리포트 전체에 반영했어요.</p></div></div>' +
        '<p class="para"><b>«' + esc(q) + '»</b> — 이 질문 앞에서 ' + esc(d.name) + '의 마음은 <b>' + a.card.name + (a.reversed ? '(역방향)' : '') + '</b>으로 놓여요. ' + (a.mind || a.meaning) + ' 상대 쪽은 <b>' + b.card.name + (b.reversed ? '(역방향)' : '') + '</b> — ' + (b.mind || b.meaning) + ' 그래서 지금은 <b>' + dr.headline + '</b> ' + dr.flow.note + '</p>';
    }

    var sec1 = secWrap('01', '무의식 연애 패턴', '사주 · 별 · 궁으로 본 사랑의 결', qpara + pat);
    var sec2 = secWrap('02', '상대 속마음 3카드', '타로 심층 리딩 · ' + dr.topic.title, tarotSummary(dr) + '<div class="rp-cards">' + tarotCardsHtml(dr) + '</div>' +
      '<div class="rp-sub-head">세 장을 겹쳐 읽으면</div>' +
      dr.paras.map(function (p) { return '<p class="para">' + p + '</p>'; }).join('') +
      '<div class="tip-box"><b>카드가 건네는 거울</b><p>' + dr.mirror + '</p></div>');

    var sec3 = secWrap('03', '지금 사랑에 쓰는 처방 3가지', '오늘부터 해볼 것', '<ul class="rp-ul">' +
      '<li><b>1. ' + dg.tip + '</b> — 타고난 기질(' + dg.image + ')을 살짝만 꺾어 주는 연습이에요.</li>' +
      '<li><b>2. ' + dr.action + '</b> — 이번 카드가 고른 오늘의 한 수예요.' + (dr.actionExtra ? ' ' + dr.actionExtra : '') + '</li>' +
      '<li><b>3. ' + d.lucky.fill.routine + '</b> — 모자란 ' + d.lucky.fill.el + '(' + d.lucky.fill.hanja + ') 기운을 채우는 루틴. ' + d.lucky.fill.color + ' 계열 소품, ' + d.lucky.fill.direction + ' 방향도 도움이 돼요.</li>' +
      '</ul>' +
      '<div class="tip-box"><b>월하 도령의 한마디</b><p>' + esc(d.name) + ', 지금 제일 궁금한 건 아마 상대의 마음일 거예요. 그런데 이 카드들은 한결같이 「' + dr.doText + '」을(를) 먼저 하라고 말해요. 상대를 읽는 눈보다, 나를 지키는 태도가 사랑을 오래 가게 만듭니다.</p></div>');

    return summary + sec1 + sec2 + sec3;
  }

  /* ════════════════════════════════════════════════════════
     ② 정밀 MBTI × 타로 성향 분석 · 1,900원
     ════════════════════════════════════════════════════════ */
  var MBTI_NICK = {
    INFP: '열정적인 중재자', ENFP: '재기발랄한 활동가', INFJ: '선의의 옹호자', ENFJ: '정의로운 사회운동가',
    INTJ: '용의주도한 전략가', ENTJ: '대담한 통솔자', INTP: '논리적인 사색가', ENTP: '뜨거운 논쟁을 즐기는 변론가',
    ISFJ: '용감한 수호자', ESFJ: '사교적인 외교관', ISTJ: '청렴결백한 논리주의자', ESTJ: '엄격한 관리자',
    ISFP: '호기심 많은 예술가', ESFP: '자유로운 영혼의 연예인', ISTP: '만능 재주꾼', ESTP: '모험을 즐기는 사업가'
  };
  var MBTI_LETTER = {
    E: ['외향', '사람과 이야기하며 에너지를 채워요. 밖에 있을수록 기운이 올라요.'],
    I: ['내향', '혼자 정리하고 충전할 때 기운이 차요. 깊게 들어가는 쪽이에요.'],
    S: ['감각', '눈에 보이는 사실과 경험을 먼저 믿어요. 지금 여기 안에서 답을 찾아요.'],
    N: ['직관', '보이지 않는 가능성과 의미를 먼저 봐요. 패턴과 앞날을 그림으로 그려요.'],
    T: ['사고', '맞고 틀림, 원인과 결과로 판단해요. 할 말은 하고 보는 편이에요.'],
    F: ['감정', '사람의 마음과 관계의 온도로 판단해요. 분위기를 먼저 읽어요.'],
    J: ['판단', '계획을 세워 두고 미리 끝내야 편해요. 결정이 빨라요.'],
    P: ['인식', '열린 채로 두고 상황에 맞춰 움직일 때 편해요. 기회가 보이면 바로 가요.']
  };

  function guessMbti(d) {
    var n = d.n;
    var ei = n.strength === '신강' ? 'E' : n.strength === '신약' ? 'I' : (d.sig.el === '불' || d.sig.el === '바람' ? 'E' : 'I');
    var sn = (n.myElement === '목' || n.myElement === '수') ? 'N' : 'S';
    var tf = ['갑', '병', '경', '무', '임'].indexOf(d.stem) !== -1 ? 'T' : 'F';
    var jp = n.strength === '신강' ? 'J' : 'P';
    return ei + sn + tf + jp;
  }

  function buildMbti(d, ctx) {
    var n = d.n, dg = d.dg, deep = d.deep, sig = d.sig, astro = d.astro;
    var q = (d.meta.question || '').trim();
    var attempt = (d.meta.attempts && d.meta.attempts.mbti) || 0;
    var seed = [n.solar.y, n.solar.m, n.solar.d, n.hourBranch, d.inp.gender, q, attempt, 'mbti'].join('|');
    var dr = drawReading('today', seed);
    var a = dr.cards[0], b = dr.cards[1], c = dr.cards[2];
    var given = String(d.meta.mbti || '').toUpperCase().trim();
    var isGiven = /^[EI][SN][TF][JP]$/.test(given);
    var mbti = isGiven ? given : guessMbti(d);
    var nick = MBTI_NICK[mbti] || '';

    var summary =
      '<section class="tldr" aria-label="한눈에 보기">' +
        '<div class="tldr-head"><h3 class="tldr-title">한눈에 보기</h3><span class="tldr-note">' + (isGiven ? '입력하신 MBTI 기준' : 'MBTI 미입력 · 사주로 추정한 기본값') + '</span></div>' +
        '<ul class="tldr-list">' +
          '<li class="tldr-row"><span class="tldr-no">01</span><div class="tldr-body"><div class="tldr-top"><span class="tldr-label">' + (isGiven ? '겉으로 보이는 나' : '사주로 추정한 성향 코드') + '</span><span class="tldr-value">' + mbti + ' · ' + nick + '</span></div><p class="tldr-desc">' + (isGiven ? '입력하신 MBTI를 사주·타로로 한 겹 더 까서 읽어드릴게요.' : '아래 MBTI 입력칸에서 실제 MBTI를 넣으면 겉과 속을 직접 비교한 풀이가 열려요.') + '</p></div></li>' +
          '<li class="tldr-row"><span class="tldr-no">02</span><div class="tldr-body"><div class="tldr-top"><span class="tldr-label">타고난 기질</span><span class="tldr-value">' + d.stem + n.myElement + ' · ' + dg.image + '</span></div><p class="tldr-desc">' + dg.core + ' — ' + (deep.gift || '') + '</p></div></li>' +
          '<li class="tldr-row"><span class="tldr-no">03</span><div class="tldr-body"><div class="tldr-top"><span class="tldr-label">타로로 본 숨은 내면</span><span class="tldr-value">' + c.card.name + (c.reversed ? ' (역)' : '') + '</span></div><p class="tldr-desc">' + (c.mind || c.meaning) + '</p></div></li>' +
        '</ul>' +
      '</section>';

    /* ① 겉 MBTI vs 속 내면 */
    var L = mbti.split('');
    var cmp = '';
    cmp += '<p class="para"><b>' + mbti + ' · ' + nick + '</b> — 입력한 겉 성향과, 사주·타로로 읽은 속 성향을 글자마다 비교해요.</p>';
    cmp += '<div class="rp-cmp-list">';
    cmp += cmpRow('E/I', L[0], MBTI_LETTER[L[0]][1],
      n.strength === '신강'
        ? '사주에 내 힘(비겁·인성)이 넘치는 신강 사주예요. 혼자서도 판을 끌고 가는 중심이 있어서, 겉이 내향으로 보여도 속에는 "내가 정하고 싶다"는 의지가 있어요.'
        : n.strength === '신약'
          ? '사주에 내 힘이 조금 약한 신약 사주예요. 사람과 제도를 쓰는 쪽이 유리하고, 좋은 사람을 만나면 탄력이 세 배로 올라요. 에너지가 사람에게서 차오르는 구조예요.'
          : '중화 사주라 어느 쪽으로도 기울지 않아요. 사람들 사이에서도, 혼자 있을 때도 균형을 잡는 사람이에요.');
    cmp += cmpRow('S/N', L[1], MBTI_LETTER[L[1]][1],
      (n.myElement === '목' || n.myElement === '수')
        ? '일간이 ' + n.myElement + '(' + E.EL_H[n.myElement] + ') — 씨앗과 물처럼 앞을 내다보고 판을 그리는 결이에요. 보이는 것보다 "다음에 뭐가 올까"를 먼저 그려요.'
        : '일간이 ' + n.myElement + '(' + E.EL_H[n.myElement] + ') — ' + dg.image + '처럼 눈앞의 실물과 결과를 먼저 보는 결이에요. 말보다 실제 증거가 있어야 마음이 놓여요.');
    cmp += cmpRow('T/F', L[2], MBTI_LETTER[L[2]][1],
      (['갑', '병', '경', '무', '임'].indexOf(d.stem) !== -1)
        ? '일간 ' + d.stem + d.n.myElement + '는 결단과 원칙으로 움직이는 결이에요. 다만 ' + dg.caution + ' 그래서 맞는 말을 해도 다정하게 포장하는 연습이 필요해요.'
        : '일간 ' + d.stem + d.n.myElement + '는 섬세함과 공감으로 움직이는 결이에요. 다만 ' + dg.caution + ' 그래서 괜찮은 척하다 한 번에 쏟아내지 않게 일찍 말하는 게 좋아요.');
    cmp += cmpRow('J/P', L[3], MBTI_LETTER[L[3]][1],
      (n.strength === '신강')
        ? '신강 사주는 계획을 세우고 밀고 나가는 쪽(J)에 힘이 붙어요. 다만 ' + (d.strongest.el) + ' 기운이 과해질 때 벌여놓은 일이 많아지니, 오늘 할 일 3개로 줄이면 성과가 두 배가 돼요.'
        : '신약·중화 사주는 흐름을 보고 유연하게 움직이는 쪽(P)에 힘이 붙어요. 다만 마감이 몰리지 않도록 큰 일정 하나만 미리 잡아 두면 든든해요.');
    cmp += '</div>';

    var sec1 = secWrap('01', '겉으로 보이는 나 vs 속의 나', 'MBTI 4글자 × 사주', cmp);

    /* ② 타고난 성향의 뼈대 */
    var sec2 = '';
    sec2 += '<div class="rp-sub-head">일간 ' + d.stem + d.n.myElement + ' · ' + dg.image + ' (' + d.n.strength + ')</div>';
    sec2 += d.structure.map(function (s) { return '<div class="rp-quote-s"><b>' + s.title + '</b><p>' + s.text + '</p></div>'; }).join('');
    sec2 += '<div class="rp-sub-head">타고난 무기 / 그림자 / 숙제</div>';
    sec2 += '<ul class="rp-ul">' + d.themes.map(function (t) { return '<li><b>' + t.title + '</b> ' + t.body + '</li>'; }).join('') + '</ul>';
    sec2 += '<div class="rp-sub-head">별자리 · 베딕 · 자미두수로 본 결</div>';
    sec2 += '<ul class="rp-ul">' +
      '<li><b>' + sig.sym + ' ' + sig.name + ' — ' + sig.core + '</b> ' + sig.gift + '</li>' +
      '<li><b>그림자</b> ' + sig.shadow + ' <b>일터에서</b> ' + sig.work + '</li>';
    if (d.zw && d.zw.ming.stars.length) {
      var ms = d.zw.ming.stars.map(function (s) {
        var zs = E.ZW_STARS[s.name] || {};
        return '<b>' + s.name + '(' + s.hanja + ') · ' + (zs.key || s.key) + '</b> — ' + (zs.self || '');
      }).join('<br>');
      sec2 += '<li><b>자미두수 명궁 — ' + d.zw.ming.palace.branch + '(' + d.zw.ming.palace.branchHanja + ') 자리</b><br>' + ms + '</li>';
    }
    if (d.vr) {
      sec2 += '<li><b>베딕 라그나 — ' + d.vr.lagna.key + '</b> ' + d.vr.lagna.self + ' ' + d.vr.lagna.path + '</li>';
      sec2 += '<li><b>달의 나크샤트라 — ' + d.vr.nakInfo.ko + '</b> ' + d.vr.nak.self + '</li>';
    }
    sec2 += '</ul>';
    sec2 = secWrap('02', '타고난 성향의 뼈대', '사주 · 별 · 궁', sec2);

    /* ③ 타로로 본 진짜 내면 */
    var labels = ['겉으로 보이는 나', '아무도 모르는 진짜 내면', '숨은 강점과 성장의 문'];
    var sec3 = tarotSummary(dr) + '<div class="rp-cards">' + tarotCardsHtml(dr, labels) + '</div>' +
      '<div class="tip-box"><b>세 장이 겹쳐 말하는 것</b><p>' + dr.mirror + ' 겉으로는 <b>' + a.card.name + (a.reversed ? '(역)' : '') + '</b>처럼 보이지만, 속에서는 <b>' + b.card.name + (b.reversed ? '(역)' : '') + '</b>의 목소리가 들려요. 그 목소리를 현실로 꺼내 주는 문이 <b>' + c.card.name + (c.reversed ? '(역)' : '') + '</b>이에요. ' + (c.oneAction || c.card.advice) + '</p></div>';
    sec3 = secWrap('03', '타로로 본 진짜 내면', '3카드 심층 리딩', sec3);

    /* ④ 숨은 강점 3 */
    var strengths = [
      { t: '① ' + (deep.gift ? deep.gift.split('.')[0] : dg.core), b: deep.gift || dg.text },
      { t: '② ' + (sig.gift ? sig.gift.split('.')[0] : sig.core), b: sig.gift + ' ' + (astro.elementText || '') },
      { t: '③ ' + (d.vr ? d.vr.lagna.path.split('.')[0] : dg.keys.join(' · ')), b: d.vr ? d.vr.lagna.path : dg.text }
    ];
    var sec4 = '<ul class="rp-ul rp-strength">' + strengths.map(function (s) { return '<li><b>' + s.t + '</b> ' + s.b + '</li>'; }).join('') + '</ul>' +
      '<div class="tip-box"><b>일터에서 쓰는 법</b><p>' + (deep.fit || dg.work) + ' ' + sig.work + '</p></div>';
    sec4 = secWrap('04', '숨은 강점 3가지', '타고난 무기', sec4);

    /* ⑤ 그림자 관리 */
    var sec5 = '<ul class="rp-ul">' +
      '<li><b>가장 조심할 패턴</b> ' + (deep.trap || dg.caution) + '</li>' +
      '<li><b>몸에 오는 신호</b> ' + (deep.stress || '') + '</li>' +
      '<li><b>모자란 ' + d.lucky.fill.el + '(' + d.lucky.fill.hanja + ') 기운 채우기</b> ' + (d.lucky.fill.under || '') + ' 오늘의 처방: ' + d.lucky.fill.routine + ' (' + d.lucky.fill.color + ' · ' + d.lucky.fill.direction + ' 방향 · ' + d.lucky.fill.number + ')</li>' +
      '</ul>' +
      '<div class="tip-box"><b>월하 도령의 한마디</b><p>MBTI는 당신이 스스로를 설명하는 언어고, 사주는 태어난 순간이 새겨 둔 뼈대예요. 둘이 조금 다르면 틀린 게 아니라, 겉으로 다듬은 나와 안쪽의 진짜 나 사이에 여백이 있다는 뜻이에요. ' + (c.oneAction || c.card.advice) + ' 오늘 이것 하나만 해보세요.</p></div>';
    sec5 = secWrap('05', '그림자 관리법', '오늘부터', sec5);

    var extraQ = q ? qbox(q, '고민의 결에 맞춰 타로 카드를 다시 뽑았어요.') : '';
    return summary + extraQ + sec1 + sec2 + sec3 + sec4 + sec5;
  }

  function cmpRow(key, letter, visible, inner) {
    return '<div class="rp-cmp">' +
      '<div class="rp-cmp-top"><span class="rp-cmp-key">' + key + '</span><span class="rp-cmp-letter">' + letter + ' · ' + MBTI_LETTER[letter][0] + '</span></div>' +
      '<p class="rp-cmp-vis"><b>겉</b> ' + visible + '</p>' +
      '<p class="rp-cmp-in"><b>속</b> ' + inner + '</p>' +
      '</div>';
  }

  /* ════════════════════════════════════════════════════════
     ③ 2027 연애·재물 전환점 리포트 · 2,900원
     ════════════════════════════════════════════════════════ */
  function buildY2027(d, ctx) {
    var n = d.n, dg = d.dg, deep = d.deep, sig = d.sig, astro = d.astro, yf = d.yf, ff = d.ff, mf = d.mf;
    var q = (d.meta.question || '').trim();
    var attempt = (d.meta.attempts && d.meta.attempts.y2027) || 0;
    var seed = [n.solar.y, n.solar.m, n.solar.d, n.hourBranch, d.inp.gender, q, attempt, 'y2027'].join('|');
    var dr = drawReading('reunion', seed);

    var bestMonths = mf.best.slice(0, 3).map(function (r) { return r.monthName + '(' + r.start + '~' + r.end + ')'; }).join(', ');
    var cautionMonths = mf.caution.slice(0, 2).map(function (r) { return r.monthName + '(' + r.start + '~' + r.end + ')'; }).join(', ');

    var summary =
      '<section class="tldr" aria-label="한눈에 보기">' +
        '<div class="tldr-head"><h3 class="tldr-title">한눈에 보기</h3><span class="tldr-note">2027 정미년 · 전환점 요약</span></div>' +
        '<ul class="tldr-list">' +
          '<li class="tldr-row"><span class="tldr-no">01</span><div class="tldr-body"><div class="tldr-top"><span class="tldr-label">2027 한 줄</span><span class="tldr-value">' + yf.label + ' · ' + yf.tenGod + '</span></div><p class="tldr-desc">' + yf.keyword + ' — ' + yf.hook + '</p></div></li>' +
          '<li class="tldr-row"><span class="tldr-no">02</span><div class="tldr-body"><div class="tldr-top"><span class="tldr-label">힘이 실리는 달</span><span class="tldr-value">' + bestMonths + '</span></div><p class="tldr-desc">' + mf.short + '에서 가장 힘이 실리는 달이에요. 큰 결정·시작은 이 달들에 맞추세요.</p></div></li>' +
          '<li class="tldr-row"><span class="tldr-no">03</span><div class="tldr-body"><div class="tldr-top"><span class="tldr-label">속도를 낮출 달</span><span class="tldr-value">' + cautionMonths + '</span></div><p class="tldr-desc">' + mf.caution[0].monthName + '은 ' + mf.caution[0].god + ' 기운 — ' + mf.caution[0].avoid + ' 쪽을 피하세요.</p></div></li>' +
          '<li class="tldr-row"><span class="tldr-no">04</span><div class="tldr-body"><div class="tldr-top"><span class="tldr-label">재회·연락운</span><span class="tldr-value">' + dr.flow.label + '</span></div><p class="tldr-desc">' + dr.headline + '</p></div></li>' +
        '</ul>' +
      '</section>';

    /* ① 총운 */
    var s1 = '<p class="para"><b>' + yf.label + '</b>은 <b>' + yf.tenGod + ' · ' + yf.keyword + '</b>의 해예요. ' + yf.hook + '</p>' +
      '<p class="para">' + (ff.plain || '') + '</p>' +
      '<p class="para">' + (ff.note && ff.note.text ? ff.note.text : '') + '</p>' +
      '<p class="para">' + ff.strengthLine + '</p>' +
      '<div class="tip-box"><b>2027에 특히 조심할 것</b><p>' + yf.caution + '</p></div>';
    s1 = secWrap('01', '2027 정미년 총운', yf.tenGod + ' · ' + yf.keyword, s1);

    /* ② 4대 분야 */
    var s2 = '<div class="field-list">' + ff.fields.map(function (f) {
      return '<div class="field-card">' +
        '<div class="field-head"><span class="field-icon" aria-hidden="true">' + f.icon + '</span><span class="field-name">' + f.name + '</span>' + dots(f.score) + '</div>' +
        '<p class="field-body">' + f.body + '</p>' +
        '<div class="field-ma"><span class="ma"><b>할 것</b> ' + f.do + '</span><span class="ma warn"><b>피할 것</b> ' + f.avoid + '</span></div>' +
        '</div>';
    }).join('') + '</div>';
    s2 = secWrap('02', '2027 4대 분야', '연애 · 재물 · 직장 · 건강', s2);

    /* ③ 연애·재회·연락운 */
    var s3 = '<p class="para"><b>사주로 본 연애운</b> ' + yf.love + '</p>' +
      '<p class="para"><b>별자리로 본 2027</b> ' + sig.y2027 + ' <b>키워드</b> ' + sig.k2027 + ' — ' + sig.keys.join(' / ') + '</p>' +
      (d.vr ? '<p class="para"><b>베딕 다샤로 본 2027</b> ' + d.vr.y2027.main + ' — ' + d.vr.y2027.mdTheme + ' ' + d.vr.y2027.adTheme + ' <b>연애</b> ' + d.vr.y2027.love + '</p>' : '') +
      '<div class="rp-sub-head">재회 · 연락운 3카드 (타로 심층 리딩)</div>' +
      tarotSummary(dr) + '<div class="rp-cards">' + tarotCardsHtml(dr) + '</div>' +
      dr.paras.map(function (p) { return '<p class="para">' + p + '</p>'; }).join('') +
      '<div class="tip-box"><b>카드가 말하는 재회의 순서</b><p>' + dr.mirror + ' 먼저 <b>' + dr.doText + '</b> 그리고 <b>' + dr.avoidText + '</b>은(는) 피하세요.</p></div>' +
      (q ? '<p class="para"><b>«' + esc(q) + '»</b> — 질문에 대한 2027의 답: ' + dr.headline + ' ' + dr.flow.note + '</p>' : '');
    s3 = secWrap('03', '연애 · 재회 · 연락운', '타로 · 사주 · 다샤', s3);

    /* ④ 재물 전환점 */
    var s4 = '<p class="para"><b>사주로 본 재물운</b> ' + yf.money + '</p>' +
      '<p class="para"><b>별자리로 본 재물</b> ' + sig.money + '</p>' +
      (d.vr ? '<p class="para"><b>베딕 재물</b> ' + d.vr.money.house2 + ' ' + d.vr.money.house11 + ' ' + d.vr.y2027.money + '</p>' : '') +
      '<div class="rp-mini-grid">' +
        '<div class="rp-mini"><b>돈이 모이는 달</b><p>' + bestMonths + '</p></div>' +
        '<div class="rp-mini"><b>지출을 조심할 달</b><p>' + cautionMonths + '</p></div>' +
        '<div class="rp-mini"><b>채울 기운</b><p>' + d.lucky.fill.el + '(' + d.lucky.fill.hanja + ') · ' + d.lucky.fill.color + ' · ' + d.lucky.fill.direction + ' · ' + d.lucky.fill.number + '</p></div>' +
        '<div class="rp-mini"><b>오늘의 루틴</b><p>' + d.lucky.fill.routine + '</p></div>' +
      '</div>' +
      '<div class="tip-box"><b>재물 전환점 한 가지</b><p>' + ff.fields[1].do + ' — ' + ff.fields[1].avoid + ' 쪽은 이 해에 특히 조심하세요.</p></div>';
    s4 = secWrap('04', '재물 전환점', '돈이 모이는 달 · 새는 달', s4);

    /* 05 월별 흐름 12달 */
    var months = mf.rows.map(function (r) {
      var cls = r.tag === 'best' ? ' is-best' : r.tag === 'caution' ? ' is-caution' : '';
      var tag = r.tag === 'best' ? '<span class="rp-mtag best">힘 실림</span>' : r.tag === 'caution' ? '<span class="rp-mtag warn">주의</span>' : '';
      return '<div class="rp-month' + cls + '">' +
        '<div class="rp-month-top"><span class="rp-m-name">' + r.monthName + ' <em>' + r.gz + '</em></span><span class="rp-m-date">' + r.start + '~' + r.end + '</span>' + tag + dots(r.score) + '</div>' +
        '<div class="rp-month-gist"><b>' + r.god + ' · ' + r.gist + '</b></div>' +
        '<p class="rp-month-detail">' + r.detail + '</p>' +
        '<p class="rp-month-ma"><span>✔ ' + r.do + '</span><span>✘ ' + r.avoid + '</span></p>' +
        '</div>';
    }).join('');
    var s5 = '<p class="para">' + mf.summary + '</p>' + months;
    s5 = secWrap('05', '2027 월별 흐름 12달', '절기 기준 · ' + mf.short, s5);

    /* 06 전환점 캘린더 */
    var s6 = '<div class="rp-sub-head">전환점 — 크게 움직일 달</div><ul class="rp-ul">' +
      mf.best.slice(0, 3).map(function (r) {
        return '<li><b>' + r.monthName + ' (' + r.start + '~' + r.end + ') · ' + r.god + '</b> ' + r.gist + ' — ' + r.do + '</li>';
      }).join('') + '</ul>' +
      '<div class="rp-sub-head">브레이크 — 속도를 낮출 달</div><ul class="rp-ul">' +
      mf.caution.slice(0, 2).map(function (r) {
        return '<li><b>' + r.monthName + ' (' + r.start + '~' + r.end + ') · ' + r.god + '</b> ' + r.gist + ' — ' + r.avoid + ' 쪽을 피하고 무리하지 않기</li>';
      }).join('') + '</ul>' +
      '<div class="rp-quote-s"><b>계절로 보면</b><p>' + mf.quarters.map(function (q2) {
        return q2.name + '(' + q2.range + ') ' + q2.avg.toFixed(1);
      }).join(' · ') + ' — 점수가 높은 계절에 큰일을 배치하세요.</p></div>' +
      '<div class="tip-box"><b>월하 도령의 2027 한마디</b><p>' + esc(d.name) + ', 2027은 <b>' + yf.keyword + '</b>의 해예요. ' + yf.hook + ' 가장 좋은 달은 ' + mf.best[0].monthName + ', 조심할 달은 ' + mf.caution[0].monthName + '. 달력에 미리 표시해 두면 마음이 흔들릴 때 기준이 돼요.</p></div>';
    s6 = secWrap('06', '2027 전환점 캘린더', '언제 움직일까', s6);

    return summary + s1 + s2 + s3 + s4 + s5 + s6;
  }

  /* ════════════════════════════════════════════════════════
     ④ 1:1 맞춤 심리·타로·사주 종합 리포트 · 4,900원
     ════════════════════════════════════════════════════════ */
  function buildFull(d, ctx) {
    var n = d.n, dg = d.dg, deep = d.deep, sig = d.sig, astro = d.astro, yf = d.yf, ff = d.ff, mf = d.mf;
    var q = (d.meta.question || '').trim();
    var attempt = (d.meta.attempts && d.meta.attempts.full) || 0;
    var tOp = topicFromQuestion(q);
    var seed = [n.solar.y, n.solar.m, n.solar.d, n.hourBranch, d.inp.gender, q, attempt, 'full', tOp.key].join('|');
    var dr = drawReading(tOp.key, seed);
    var a = dr.cards[0], b = dr.cards[1], c = dr.cards[2];

    var verdictBad = d.verdicts.filter(function (v) { return v.state !== '보통'; });
    var bestMonths = mf.best.slice(0, 3).map(function (r) { return r.monthName + '(' + r.start + '~' + r.end + ')'; }).join(', ');
    var cautionMonths = mf.caution.slice(0, 2).map(function (r) { return r.monthName + '(' + r.start + '~' + r.end + ')'; }).join(', ');

    var summary =
      '<section class="tldr" aria-label="한눈에 보기">' +
        '<div class="tldr-head"><h3 class="tldr-title">한눈에 보기</h3><span class="tldr-note">사주 원국 · 오행 · 2027</span></div>' +
        '<ul class="tldr-list">' +
          '<li class="tldr-row"><span class="tldr-no">01</span><div class="tldr-body"><div class="tldr-top"><span class="tldr-label">사주 원국</span><span class="tldr-value">' + gzText(n) + '</span></div><p class="tldr-desc">한자 원국: ' + gzHanjaText(n) + ' · ' + birthLine(d.inp, n) + '</p></div></li>' +
          '<li class="tldr-row"><span class="tldr-no">02</span><div class="tldr-body"><div class="tldr-top"><span class="tldr-label">타고난 기질</span><span class="tldr-value">' + d.stem + n.myElement + ' · ' + dg.image + ' (' + n.strength + ')</span></div><p class="tldr-desc">' + dg.core + ' — ' + dg.text + '</p></div></li>' +
          '<li class="tldr-row"><span class="tldr-no">03</span><div class="tldr-body"><div class="tldr-top"><span class="tldr-label">강한 기운 · 채울 기운</span><span class="tldr-value">' + d.strongest.el + ' ' + Math.round(d.strongest.pct) + '% · ' + d.weakest.el + ' ' + Math.round(d.weakest.pct) + '%</span></div><p class="tldr-desc">' + d.weakest.el + '(' + d.weakest.hanja + ') 기운이 가장 적어요. ' + (d.lucky.fill.under || '') + '</p></div></li>' +
          '<li class="tldr-row"><span class="tldr-no">04</span><div class="tldr-body"><div class="tldr-top"><span class="tldr-label">2027 흐름</span><span class="tldr-value">' + yf.label + ' · ' + yf.tenGod + '</span></div><p class="tldr-desc">' + yf.keyword + ' — ' + yf.hook + '</p></div></li>' +
          '<li class="tldr-row"><span class="tldr-no">05</span><div class="tldr-body"><div class="tldr-top"><span class="tldr-label">지금 이 질문에 대한 카드</span><span class="tldr-value">' + dr.flow.label + '</span></div><p class="tldr-desc">' + dr.headline + '</p></div></li>' +
        '</ul>' +
      '</section>';

    var qIntro = q
      ? '<div class="rp-qbox"><span class="rp-qtag">Q</span><div><p class="rp-qtext">' + esc(q) + '</p><p class="rp-qsub">질문의 결을 읽어 「' + tOp.label + '」 주제로 타로 카드를 뽑고, 사주·자미두수·점성술·베딕을 모두 함께 봤어요.</p></div></div>'
      : '<div class="rp-qbox is-empty"><span class="rp-qtag">Q</span><div><p class="rp-qtext">아직 질문을 적지 않으셨어요.</p><p class="rp-qsub">위의 「고민 한 줄」 칸에 지금 가장 궁금한 것을 적고 「이 고민으로 다시 풀기」를 누르면, 이 리포트의 타로와 맞춤 풀이가 그 질문에 맞춰 다시 태어나요.</p></div></div>';

    /* 01 사주 원국 정밀 */
    var pillars = n.pillars.map(function (p, i) {
      var s = n.stems[i], br = n.branches[i];
      if (!s) return '<div class="pillar"><div class="pillar-label">' + p.label + '</div><div class="pillar-empty">?</div><div class="pillar-kr">시간 모름</div></div>';
      var color = E.ELEM_INFO[s.el].color;
      return '<div class="pillar ' + (i === 2 ? 'is-day' : '') + '">' +
        '<div class="pillar-label">' + p.label + '</div>' +
        '<div class="pillar-hj"><span style="color:' + color + '">' + s.hj + '</span><span style="color:' + E.ELEM_INFO[br.el].color + '">' + br.hj + '</span></div>' +
        '<div class="pillar-kr">' + s.ch + br.ch + '</div>' +
        '<div class="pillar-elems"><span style="color:' + color + '">' + s.el + '</span><span style="color:' + E.ELEM_INFO[br.el].color + '">' + br.el + '</span></div>' +
        '</div>';
    }).join('');
    var bars = E.ELEMENTS.map(function (el) {
      var info = E.ELEM_INFO[el];
      var pct = Math.round(n.ratio[el]);
      return '<div class="elem-row"><div class="elem-name"><span class="elem-dot" style="background:' + info.color + '"></span>' + el + '<span style="color:var(--muted-2);font-size:10px">' + info.hanja + '</span></div>' +
        '<div class="elem-track"><div class="elem-fill" style="width:' + Math.max(pct, 0) + '%;background:linear-gradient(90deg,' + info.color + ',' + info.color + 'cc)"></div></div>' +
        '<div class="elem-pct">' + n.counts[el] + ' · ' + pct + '%</div></div>';
    }).join('');
    var s1 = '<p class="para"><b>' + d.stem + n.myElement + '(' + dg.hanja + ') · ' + n.strength + '</b> — ' + dg.text + ' ' + (deep.plain || '') + '</p>' +
      '<div class="res-head rp-res-head"><h3>사주 원국 <span class="res-head-sub">여덟 글자</span></h3><div class="res-meta">' + birthLine(d.inp, n) + '</div><div class="pillars">' + pillars + '</div></div>' +
      '<div class="rp-sub-head">오행 분포</div><div class="elem-bars">' + bars + '</div>' +
      '<div class="rp-sub-head">원국 구조 읽기</div>' +
      d.structure.map(function (s) { return '<div class="rp-quote-s"><b>' + s.title + '</b><p>' + s.text + '</p></div>'; }).join('') +
      (verdictBad.length ? '<div class="rp-sub-head">치우친 기운 · 채워야 할 기운</div>' + verdictBad.map(function (v) {
        return '<div class="verdict"><div class="verdict-top"><span class="verdict-el" style="color:' + v.color + '">' + v.el + ' ' + v.hanja + '</span><span class="verdict-state ' + (v.state === '과다' ? 'st-over' : 'st-low') + '">' + v.state + '</span><span class="verdict-keys">' + v.keys + '</span></div><p>' + (v.state === '과다' ? (E.ELEM_FORTUNE[v.el] || {}).over || v.text : (E.ELEM_FORTUNE[v.el] || {}).under || v.text) + '</p><div class="verdict-care">몸 — ' + v.care + '</div></div>';
      }).join('') : '') +
      '<div class="rp-sub-head">타고난 무기 · 그림자 · 숙제</div><ul class="rp-ul">' + d.themes.map(function (t) { return '<li><b>' + t.title + '</b> ' + t.body + '</li>'; }).join('') + '</ul>' +
      '<div class="rp-sub-head">개운 포인트</div><div class="rp-mini-grid">' +
        '<div class="rp-mini"><b>채울 기운</b><p>' + d.lucky.fill.el + '(' + d.lucky.fill.hanja + ') · ' + d.lucky.fill.scene + '</p></div>' +
        '<div class="rp-mini"><b>색 · 방향 · 숫자</b><p>' + d.lucky.fill.color + ' · ' + d.lucky.fill.direction + ' · ' + d.lucky.fill.number + ' · ' + d.lucky.fill.weekday + '</p></div>' +
        '<div class="rp-mini"><b>곁에 두면 좋은 것</b><p>' + d.lucky.fill.item + '</p></div>' +
        '<div class="rp-mini"><b>추천 루틴</b><p>' + d.lucky.fill.routine + '</p></div>' +
      '</div>';
    s1 = secWrap('01', '사주 원국 정밀 풀이', d.stem + n.myElement + ' · ' + n.strength, qIntro + s1);

    /* 02 자미두수 */
    var s2 = '';
    if (d.zw) {
      var z = d.zw;
      var pal = function (label, obj) {
        var stars = obj.stars.length ? obj.stars.map(function (s) {
          var zs = E.ZW_STARS[s.name] || {};
          return '<div class="rp-star"><b>' + s.name + ' <em>' + s.hanja + '</em> · ' + (zs.key || s.key) + '</b><p>' + (zs.self || '') + '</p></div>';
        }).join('') : '<p class="para">주성이 없는 궁 — 맞은편 궁의 기운으로 읽어요. ' + label + '은 겉으로 드러나기보다, 상대나 환경을 통해 드러나는 자리예요.</p>';
        return '<div class="rp-quote-s"><b>' + label + ' — ' + obj.palace.name + ' · ' + obj.palace.branch + '(' + obj.palace.branchHanja + ')</b>' + stars + '</div>';
      };
      s2 += '<p class="para">음력 ' + z.lunar.m + '월 ' + z.lunar.d + '일 ' + z.hourName + ' · <b>' + z.bureau.name + '</b> — ' + z.bureau.text + '</p>';
      s2 += pal('명궁 (타고난 중심)', z.ming);
      s2 += pal('부처궁 (인연·관계)', z.spouse);
      s2 += pal('재백궁 (돈·자산)', z.wealth);
      s2 += '<div class="rp-sub-head">지금의 10년 대운</div>' +
        '<div class="rp-quote-s"><b>' + z.age + '세 · ' + z.daePalace.name + ' 흐름 (' + (z.daeForward ? '순행' : '역행') + ')</b><p>' + (z.daePalace.stars.length ? z.daePalace.stars.map(function (s) { return s.name + '(' + s.hanja + ')'; }).join(' · ') + '의 기운이 이 10년을 이끌어요. ' + ((E.ZW_STARS[z.daePalace.stars[0].name] || {}).advice || '') : '주성이 없는 대운이라 맞은편 궁의 기운을 함께 봐요.') + '</p></div>';
    } else {
      s2 = '<p class="para">음력 변환 정보가 부족해 자미두수 차트는 이번엔 생략했어요. 양력 생년월일을 다시 확인해 주세요.</p>';
    }
    s2 = secWrap('02', '자미두수 — 명궁 · 부처궁 · 재백궁', d.zw ? d.zw.bureau.name : '', s2);

    /* 03 서양 점성술 */
    var s3 = '<div class="sign-card"><span class="sign-symbol" aria-hidden="true">' + sig.sym + '</span><div><div class="sign-name">' + sig.name + ' <em>' + sig.hanja + '</em></div><div class="sign-meta">' + n.solar.y + '년 ' + n.solar.m + '월 ' + n.solar.d + '일생 · ' + astro.dateRange + '</div></div></div>' +
      '<p class="para"><b>성격</b> ' + sig.core + ' <b>타고난 재능</b> ' + sig.gift + ' <b>그림자</b> ' + sig.shadow + '</p>' +
      '<p class="para"><b>연애</b> ' + sig.love + ' <b>끌리는 사람</b> ' + sig.attract + ' <b>반복하는 패턴</b> ' + sig.pattern + '</p>' +
      '<p class="para"><b>돈</b> ' + sig.money + ' <b>일</b> ' + sig.work + '</p>' +
      '<p class="para"><b>2027</b> ' + sig.y2027 + '</p>' +
      '<div class="kv">' + kv('원소', astro.elementText) + kv('성질', astro.modalityText) + kv('잘 맞는 사람', astro.matchEl + ' 원소 — ' + astro.matchText) + kv('부딪히기 쉬운 사람', astro.clashEl + ' 원소 — ' + astro.clashText) + '</div>';
    s3 = secWrap('03', '서양 점성술 — 태양 별자리', sig.sym + ' ' + sig.name + ' · ' + astro.element, s3);

    /* 04 베딕 점성술 */
    var s4 = '';
    if (d.vr) {
      var vr = d.vr;
      s4 = '<p class="para"><b>라그나(상승궁) — ' + d.vd.asc.sign.ko + ' ' + d.vd.asc.deg.toFixed(1) + '°</b> ' + vr.lagna.self + ' ' + vr.lagna.path + '</p>' +
        '<p class="para"><b>찬드라 라시(달) — ' + d.vd.moon.sign + ' ' + d.vd.moon.deg.toFixed(1) + '°</b> ' + vr.moon + '</p>' +
        '<div class="rp-quote-s"><b>나크샤트라 — ' + vr.nakInfo.ko + ' (' + vr.nakInfo.sa + ') · ' + vr.nakInfo.lord + '</b><p>' + vr.nak.key + ' — ' + vr.nak.self + ' <b>연애</b> ' + vr.nak.love + ' <b>재물</b> ' + vr.nak.money + '</p></div>' +
        '<p class="para"><b>지금 마하다샤</b> ' + vr.dasha.key + ' — ' + vr.dasha.theme + ' <b>안타르다샤</b> ' + vr.sub.key + ' — ' + vr.sub.theme + ' <b>조언</b> ' + vr.dasha.advice + '</p>' +
        '<p class="para"><b>2027 흐름</b> ' + vr.y2027.main + ' — ' + vr.y2027.mdTheme + ' ' + vr.y2027.adTheme + '</p>' +
        '<div class="kv">' + kv('목성 2027', vr.y2027.jup) + kv('토성 2027', vr.y2027.sat) + kv('사데 사티', vr.y2027.sade) + '</div>' +
        '<p class="fine">' + d.vd.place.name + ' 기준 · ' + d.vd.timeNote + ' · 라히리 아야남샤 ' + d.vd.ayanamsa.toFixed(2) + '°</p>';
    } else {
      s4 = '<p class="para">베딕 차트를 계산하지 못했어요.</p>';
    }
    s4 = secWrap('04', '베딕 점성술 — 라그나 · 다샤', d.vd ? d.vd.asc.sign.ko : '', s4);

    /* 05 종합 타로 */
    var s5 = '<p class="para">질문의 결을 읽어 <b>' + tOp.label + '</b> 주제로 카드 세 장을 뽑았어요. ' + (q ? '«' + esc(q) + '»' : '지금의 흐름을') + ' 기준으로 읽어드려요.</p>' +
      tarotSummary(dr) + '<div class="rp-cards">' + tarotCardsHtml(dr) + '</div>' +
      dr.paras.map(function (p) { return '<p class="para">' + p + '</p>'; }).join('') +
      '<div class="tip-box"><b>세 장이 겹쳐 말하는 것</b><p>' + dr.mirror + '</p></div>';
    s5 = secWrap('05', '종합 타로 리딩 — ' + tOp.label, '3카드 심층 리딩', s5);

    /* 06 고민 맞춤 풀이 */
    var qTitle = q ? '«' + esc(q) + '»' : '지금의 고민';
    var s6 = '<div class="rp-answer">' +
      '<div class="rp-ans-block"><b>① 사주가 말하는 원인</b><p>' + esc(d.name) + '의 사주에서 <b>' + d.weakest.el + '(' + d.weakest.hanja + ')</b> 기운이 가장 적고 <b>' + d.strongest.el + '(' + d.strongest.hanja + ')</b> 기운이 ' + Math.round(d.strongest.pct) + '%로 가장 강해요. ' + (E.ELEM_FORTUNE[d.weakest.el] || {}).lack + ' ' + (deep.trap || dg.caution) + ' 이 결이 ' + qTitle + ' 앞에서 반복되는 패턴이에요.</p></div>' +
      '<div class="rp-ans-block"><b>② 타로가 가리키는 방향</b><p>' + dr.headline + ' 첫 카드 <b>' + a.card.name + (a.reversed ? '(역)' : '') + '</b>은 ' + (a.mind || a.meaning) + ' 가운데 카드 <b>' + b.card.name + (b.reversed ? '(역)' : '') + '</b>은 ' + (b.story || b.meaning) + ' 마지막 카드 <b>' + c.card.name + (c.reversed ? '(역)' : '') + '</b>은 ' + (c.oneAction || c.card.advice) + '을(를) 가리켜요.</p></div>' +
      '<div class="rp-ans-block"><b>③ 지금 할 것 3가지</b><ol class="rp-ol"><li>' + dg.tip + '</li><li>' + dr.action + ' — ' + (dr.actionExtra || a.card.advice) + '</li><li>' + d.lucky.fill.routine + ' (' + d.lucky.fill.color + ' · ' + d.lucky.fill.direction + ' 방향)</li></ol></div>' +
      '<div class="rp-ans-block is-warn"><b>④ 피할 것</b><ul class="rp-ul"><li>' + yf.caution + '</li><li>' + dg.caution + '</li><li>' + dr.avoidText + '</li></ul></div>' +
      '<div class="rp-ans-block"><b>⑤ 때 — 2027 언제 움직일까</b><p>2027은 <b>' + yf.label + ' · ' + yf.tenGod + '</b> — ' + yf.keyword + '. ' + yf.hook + ' 힘이 실리는 달은 <b>' + bestMonths + '</b>, 속도를 낮출 달은 <b>' + cautionMonths + '</b>이에요. ' + mf.summary + '</p></div>' +
      '<div class="rp-ans-block"><b>⑥ 이 해의 4대 분야 한 줄</b><p>' + ff.fields.map(function (f) { return '<b>' + f.name.split(' ')[0] + '</b> ' + f.do + ' (' + f.score + '/5)'; }).join(' · ') + '</p></div>' +
      '</div>' +
      '<div class="tip-box"><b>월하 도령의 한마디</b><p>' + esc(d.name) + ', 사주는 타고난 판이고 타로는 지금 당신이 그 판 위에서 어디에 서 있는지를 보여줘요. ' + (q ? '«' + esc(q) + '»' : '지금의 고민') + '에 대한 답은 결국 <b>' + dr.doText + '</b> 쪽에 있어요. ' + yf.hook + ' 오늘은 이 한 가지만 기억하세요: ' + dg.tip + '</p></div>';
    s6 = secWrap('06', '고민 맞춤 풀이', q ? '1:1 질문 반영' : '질문을 적으면 더 정확해져요', s6);

    return summary + s1 + s2 + s3 + s4 + s5 + s6;
  }

  function kv(label, text) {
    return '<div class="kv-row"><span class="kv-label">' + label + '</span><p>' + text + '</p></div>';
  }

  function secWrap(no, title, sub, body) {
    return '<section class="sec rp-sec">' +
      '<div class="sec-head">' +
        '<div class="rp-sec-title-wrap"><span class="rp-sec-no">' + no + '</span><h3 class="sec-title">' + title + '</h3></div>' +
        (sub ? '<span class="sec-sub">' + sub + '</span>' : '') +
      '</div>' +
      body +
      '</section>';
  }

  /* ── 공개 API ── */
  function build(id, ctx) {
    var d = context(ctx);
    var body = '';
    if (id === 'love') body = buildLove(d, ctx);
    else if (id === 'mbti') body = buildMbti(d, ctx);
    else if (id === 'y2027') body = buildY2027(d, ctx);
    else if (id === 'full') body = buildFull(d, ctx);
    else return { html: '', title: '' };
    var r = reportOf(id);
    var html = '<div class="rp-report" data-report="' + id + '">' + cover(id, d, ctx) + body +
      '<p class="fine center">이 리포트는 재미와 참고를 위한 것입니다. 중요한 결정은 언제나 내 몫이에요. · 월하 月下</p>' +
      '</div>';
    return { html: html, title: r.full };
  }

  return { build: build, SITE_URL: SITE_URL, MIRROR_URL: MIRROR_URL };
})();
