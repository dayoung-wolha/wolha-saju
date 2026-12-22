/* ============================================================
   월하 · 사주와 타로 — 화면 (app.js)
   브랜드명·문구는 아래 CONFIG 한 곳에서 바꾸면 전체에 반영됩니다.
   ============================================================ */

const CONFIG = {
  brand: '월하',            // ← 브랜드명 (여기만 바꾸면 상단·푸터·공유문구에 모두 반영)
  brandHanja: '月下',       // ← 한자 표기 (없으면 빈 문자열)
  title: '월하 · 사주와 타로',
  tagline: '달빛 아래, 오늘의 나를 읽다',
  littly: 'https://litt.ly/wolha.saju',   // ← 유료 리포트(리틀리) 주소
  chat: 'https://litt.ly/wolha.saju',     // ← 1:1 상담·맞춤 리포트 신청 (검증된 링크)
  kakao: 'https://pf.kakao.com/_xgMtDX/chat',  // ← 카카오톡 1:1 채널 상담 (2026-12-22 개설)
  kakaoChannel: '월하 사주 타로',
  kakaoId: '@wolha_moon',
  site: 'https://wolha-saju.netlify.app',  // ← 블로그·릴스에 남길 주소
  mirror: 'https://dayoung-wolha.github.io/wolha-saju/',  // ← 지금 여는 체험단 주소
};

(function () {
  'use strict';

  const E = SajuEngine;
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

  /* ── 상태 ── */
  const state = {
    cal: 'solar',
    gender: '여성',
    hour: '',           // '' = 시간 모름, 그 외 0~11 (시지 index)
    natal: null,
    input: null,
    vedic: null,
    vedicReading: null,
    topic: null,
    picks: [],
    deck: [],
    year: 2027,
    coupon: null,        // { tier:'master'|'w4'|'w1', unlocked:[...], appliedAt }
    pendingReport: null, // 생년월일 입력 후 바로 열 리포트 id
  };

  /* ── 저장소 키 (체험단 무료 쿠폰 · 마지막 입력 · 리포트 질문) ── */
  const LS_INPUT = 'wolha_last_input_v1';
  const LS_COUPON = 'wolha_coupon_v1';
  const LS_RMETA = 'wolha_report_meta_v1';
  let nextRoute = null;   // 입력 제출 뒤 이동할 경로 (예: #/report/love)
  let couponPending = null; // W1 코드 확인 후 '1종 선택' 대기 상태 { tier:'w1', code }
  let couponShowInput = false;

  /* ── 토스 미니앱 (무료 · 설치 없이 1초) ── */
  const TOSS_APPS = [
    { id: 'suhoryeong', icon: '🐣', name: '사주 수호령', line: '매일 3초, 내 오행 수호령 키우기', url: 'https://tossminiapp.com/d/wolha-suhoryeong' },
    { id: 'oneul', icon: '🃏', name: '오늘의 한 장', line: '오늘 뽑는 타로 한 장', url: 'https://tossminiapp.com/d/wolha-oneul-hanjang' },
    { id: 'jaemul', icon: '💰', name: '2027 재물운 사주', line: '생년월일로 보는 2027 돈운', url: 'https://tossminiapp.com/d/wolha-2027-jaemul' },
    { id: 'sowon', icon: '🕯️', name: '매일 소원 촛불', line: '하루 한 줄 소원 · 오늘의 부적', url: 'https://tossminiapp.com/d/wolha-daily-sowon' },
    { id: 'lucky', icon: '🎨', name: '오늘의 개운 컬러', line: '복 부르는 색과 점심 메뉴', url: 'https://tossminiapp.com/d/wolha-lucky-pick' },
  ];

  /* ── 상품 데이터 (스토어 홈·상세 공용) ── */
  const PRICE_LABEL = (n) => n.toLocaleString('ko-KR') + '원';
  const PRODUCTS = [
    {
      id: 'saju-free', kind: 'free', cats: ['free', 'money'],
      art: 'saju', hanja: '四柱', badge: 'FREE',
      route: '#/saju', cta: '무료로 보기',
      title: '내 사주 원국 & 2027 총운',
      line: '원국·오행·일간 성향 + 2027 운세',
      desc: '원국·오행·일간 성향부터 2027 분야별 운세와 월별 흐름까지',
    },
    {
      id: 'tarot-free', kind: 'free', cats: ['free', 'love'],
      art: 'tarotfree', hanja: '塔羅', badge: 'FREE',
      route: '#/tarot', cta: '무료로 뽑기',
      title: '오늘의 타로 3장 리딩',
      line: '카드 세 장으로 지금 마음 읽기',
      desc: '고민을 고르고 카드 세 장으로 지금 마음의 흐름 읽기',
    },
    {
      id: 'taste', kind: 'paid', tier: 0, cats: ['love', 'money'],
      art: 'taste', hanja: '三', badge: '맛보기', price: 990,
      title: '연애·재물 핵심 3포인트',
      line: '막힌 곳 · 기회 달 · 바로 쓸 팁',
      desc: '지금 막힌 곳 · 다가오는 기회 달 · 바로 쓸 팁까지 짧고 선명하게',
      hooks: [
        '지금 어디서 막혔는지.',
        '기회가 열리는 달은 언제인지.',
        '바로 써먹을 한 가지는 무엇인지.',
      ],
      headline: '길게 볼 필요 없이, 딱 세 가지.<br />990원으로 짚어드려요.',
      includes: [
        { no: '01', title: '지금 막힌 포인트', text: '연애와 재물에서 지금 발목을 잡는 지점을 짧게 짚어드려요.' },
        { no: '02', title: '다가오는 기회 달', text: '앞으로 3~6개월 안에서 기회가 열리는 달을 골라 드려요.' },
        { no: '03', title: '바로 쓸 한 가지 팁', text: '오늘부터 해볼 수 있는 행동 하나로 마무리해 드려요.' },
      ],
      needs: '궁금한 분야(연애 / 재물)를 적어 주세요',
      diff: { free: '월별 흐름의 요약', paid: '막힌 포인트 · 기회 달 · 바로 쓸 팁' },
    },
    {
      id: 'love', kind: 'paid', tier: 1, cats: ['love'],
      art: 'love', hanja: '緣', badge: '1위', price: 1900,
      title: '연애·인연 심층 리포트',
      line: '열리는 달 · 끌리는 상대 유형',
      desc: '2026~2027 연애운이 열리는 달과 끌리는 상대 유형까지',
      hooks: [
        '2026~2027, 연애운이 열리는 달.',
        '끌리는 사람과 오래 가는 사람은 달라.',
        '꼬이기 전에 피해야 할 달.',
      ],
      headline: '두루뭉술한 위로 대신,<br />시기와 상대 유형까지.',
      includes: [
        { no: '01', title: '연애운이 열리는 정확한 달', text: '2026~2027 흐름에서 인연이 들어오는 달과 계기를 짚어드려요.' },
        { no: '02', title: '끌리고 잘 맞는 상대의 성향', text: '나와 잘 맞는 사람의 특징, 처음에 끌리는 유형과 오래 가는 유형을 구분해 드려요.' },
        { no: '03', title: '연애가 꼬이는 지점 · 주의할 달', text: '관계가 어긋나기 쉬운 패턴과 조심해야 할 달을 미리 알려드려요.' },
      ],
      diff: { free: '올해 연애운의 큰 흐름까지', paid: '열리는 달 · 상대 유형 · 주의할 달까지' },
    },
    {
      id: 'compat', kind: 'paid', tier: 1, cats: ['love'],
      art: 'compat', hanja: '合', badge: '인기', price: 1900,
      title: '두 사람 궁합 정밀 리포트',
      line: '끌림 · 갈등 패턴 · 관계 흐름',
      desc: '일주·오행으로 보는 끌림과 갈등 패턴, 올해~내년 관계 흐름',
      hooks: [
        '왜 이 사람에게 끌리는지.',
        '어디서 부딪히고 어떻게 풀지.',
        '올해~내년, 관계가 깊어지는 달.',
      ],
      headline: '좋아하는 마음만으로는 부족할 때.<br />두 사람의 결을 정밀하게.',
      includes: [
        { no: '01', title: '두 사람의 끌림 포인트', text: '일주·오행으로 어디서 끌리고 무엇이 잘 맞는지 짚어드려요.' },
        { no: '02', title: '싸우기 쉬운 갈등 패턴 & 해결법', text: '부딪히는 지점과 그때 넘기는 방법을 구체적으로 알려드려요.' },
        { no: '03', title: '올해~내년 관계 흐름', text: '관계가 깊어지는 달과 흔들리는 달을 짚어드려요.' },
      ],
      needs: '두 사람의 생년월일 (상대는 태어난 시간 몰라도 OK)',
      diff: { free: '내 사주만 보는 운세', paid: '두 사람의 끌림 · 갈등 · 관계 흐름' },
    },
    {
      id: 'money', kind: 'paid', tier: 1, cats: ['money'],
      art: 'money', hanja: '財', badge: '추천', price: 1900,
      title: '금전·직장 심층 리포트',
      line: '돈 모이는 달 · 맞는 수입 루트',
      desc: '돈이 모이는 달과 이직·부업 타이밍, 맞는 수입 루트까지',
      hooks: [
        '돈이 모이는 달, 새는 달.',
        '이직·합격·부업이 터지는 때.',
        '나에게 맞는 수입 루트.',
      ],
      headline: '열심히 버는 것만으로는 부족할 때.<br />언제, 어디서 벌어야 하는지.',
      includes: [
        { no: '01', title: '돈이 모이는 달 vs 조심할 달', text: '재물운이 트이는 달과 새는 달을 2026~2027 흐름에서 짚어드려요.' },
        { no: '02', title: '이직·합격·부업 타이밍', text: '움직여도 좋은 때와 버텨야 할 때를 알려드려요.' },
        { no: '03', title: '맞는 수입 루트 & 귀인 방향', text: '나에게 맞는 벌이 방식과 도움을 주는 사람의 방향을 짚어드려요.' },
      ],
      diff: { free: '올해 재물·직장운의 큰 흐름', paid: '모이는 달 · 움직일 때 · 수입 루트' },
    },
    {
      id: 'tarot', kind: 'paid', tier: 1, cats: ['love'],
      art: 'tarot', hanja: '心', badge: 'NEW', price: 1900,
      title: '1:1 속마음·관계 타로 리딩',
      line: '상대 속마음 · 연락 타이밍',
      desc: '상대 속마음·연락 타이밍 맞춤 질문 풀이',
      hooks: [
        '그 사람의 지금 속마음.',
        '연락이 닿는 타이밍.',
        '내가 물러서야 할 순간.',
      ],
      headline: '카드 세 장으로는 다 못 물었죠.<br />내 질문으로 다시 읽어드릴게요.',
      includes: [
        { no: '01', title: '상대의 지금 속마음', text: '겉으로 보이는 태도 뒤에 있는 마음을 카드로 읽어드려요.' },
        { no: '02', title: '연락·관계의 타이밍', text: '먼저 연락해도 되는지, 기다려야 하는지 지금 흐름으로 정리해요.' },
        { no: '03', title: '내 질문에 맞춘 카드 풀이', text: '지금 가장 궁금한 질문을 적어 주시면 그 질문에 맞춰 풀어드려요.' },
      ],
      diff: { free: '세 장으로 보는 지금의 흐름', paid: '내 질문에 맞춘 1:1 심층 리딩' },
    },
    {
      id: 'full', kind: 'paid', tier: 2, cats: ['love', 'money'],
      art: 'full', hanja: '運', badge: '종합', price: 2900,
      title: '2026~2027 종합운세 리포트',
      cardTitle: '2026~2027 종합운세',
      line: '4대 분야 × 24개월 월별 핵심',
      desc: '올해·내년 연애·금전·직장·건강 4대 분야와 월별 핵심 포인트',
      hooks: [
        '올해와 내년을 한 번에.',
        '네 분야를 한 장에 정리.',
        '월별로 언제 힘을 쓸지.',
      ],
      headline: '한 분야만 보면 놓치는 것들.<br />2026~2027을 통째로 정리.',
      includes: [
        { no: '01', title: '4대 분야 흐름 총정리', text: '연애·금전·직장·건강을 각각 올해와 내년 흐름으로 나눠 담아드려요.' },
        { no: '02', title: '월별 핵심 포인트', text: '2026~2027 중 힘을 싣어야 할 달과 조심할 달을 짚어드려요.' },
        { no: '03', title: '분야별 할 일 · 피할 일', text: '지금 바로 움직일 것과 미뤄야 할 것을 분야별로 정리해요.' },
      ],
      diff: { free: '무료 리포트의 요약된 운세', paid: '4대 분야 × 24개월 · 월별 핵심까지' },
    },
    {
      id: 'lifetime', kind: 'paid', tier: 3, cats: ['love', 'money'],
      art: 'lifetime', hanja: '命', badge: 'VIP', price: 4900,
      title: '평생 대운 · 전 분야 풀 리포트',
      cardTitle: '평생 대운 · 전 분야 풀',
      line: '10년 대운 + 기질·전 분야 풀이',
      desc: '평생 10년 대운 + 타고난 기질·재물·연애·직장 총망라',
      hooks: [
        '한 해가 아니라, 평생의 지도.',
        '타고난 기질부터 전 분야까지.',
        '지금 고민을 반영한 1:1 풀 분석.',
      ],
      headline: '가장 깊게, 가장 오래.<br />내 인생의 지도를 통째로.',
      includes: [
        { no: '01', title: '평생 10년 대운의 흐름', text: '지금 내가 어느 대운 위에 서 있는지, 다음 10년에 무엇이 바뀌는지 짚어드려요.' },
        { no: '02', title: '타고난 기질 · 재물 · 연애 · 직장', text: '내 사주에 새어진 기질을 골라, 각 분야를 깊게 풀어드려요.' },
        { no: '03', title: '1:1 맞춤 풀 분석', text: '지금 상황과 고민을 반영해, 어느 리포트보다 개인에 맞춰 해석해 드려요.' },
      ],
      diff: { free: '2026~2027 요약 운세', paid: '평생 대운 + 기질·전 분야 + 1:1 풀이' },
    },
  ];
  const paidProducts = PRODUCTS.filter((p) => p.kind === 'paid');

  /* 카테고리·2027 문구 정리 (2026-12-08 리뉴얼) */
  const PRODUCT_CATS = {
    taste: ['love', 'newyear', 'star', 'tarot', 'money'],
    love: ['love'],
    compat: ['love'],
    money: ['newyear', 'star', 'money'],
    tarot: ['love', 'tarot'],
    full: ['newyear', 'star', 'love'],
    lifetime: ['newyear', 'star', 'love'],
  };
  PRODUCTS.forEach((p) => { if (PRODUCT_CATS[p.id]) p.cats = PRODUCT_CATS[p.id]; });
  const P2027 = {
    full: { title: '2027 신년운세 리포트', cardTitle: '2027 신년운세 리포트', line: '12개월 흐름 · 4대 분야 · 조언', desc: '2027 정미년 12개월 흐름과 연애·금전·직장·건강 4대 분야, 주의할 달까지' },
    lifetime: { title: '2027 신년운세 + 평생 대운', cardTitle: '2027 신년운세 + 평생 대운', line: '10년 대운 + 신년운세 15~20쪽', desc: '2027 신년운세에 평생 10년 대운과 기질·전 분야 풀이를 더한 풀 리포트' },
  };
  PRODUCTS.forEach((p) => { if (P2027[p.id]) Object.assign(p, P2027[p.id]); });
  // 연도 표기 2027로 통일
  PRODUCTS.forEach((p) => {
    ['title', 'desc', 'line', 'headline'].forEach((k) => {
      if (typeof p[k] === 'string') p[k] = p[k].replace(/2026~2027/g, '2027');
    });
    if (Array.isArray(p.hooks)) p.hooks = p.hooks.map((h) => h.replace(/2026~2027/g, '2027'));
    if (Array.isArray(p.includes)) p.includes = p.includes.map((it) => Object.assign({}, it, { text: it.text.replace(/2026~2027/g, '2027') }));
    if (p.diff) { p.diff.free = p.diff.free.replace(/2026~2027/g, '2027'); p.diff.paid = p.diff.paid.replace(/2026~2027/g, '2027'); }
  });


  /* ── 브랜드 반영 ── */
  function applyBrand() {
    $$('[data-brand]').forEach((el) => { el.textContent = CONFIG.brand; });
    $$('[data-brand-hanja]').forEach((el) => { el.textContent = CONFIG.brandHanja; });
    document.title = CONFIG.title;
  }

  /* ── 토스트 ── */
  let toastTimer = null;
  function toast(msg) {
    const el = $('#toast');
    if (!el) return;
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('show'), 2200);
  }

  /* ── 라우터 ── */
  const ROUTES = {
    '': 'home',
    'saju': 'saju',
    'saju/result': 'saju-result',
    'astro/result': 'astro-result',
    'ziwei/result': 'ziwei-result',
    'vedic/result': 'vedic-result',
    'tarot': 'tarot',
    'tarot/read': 'tarot-read',
    'reviews': 'reviews',
    'coupon': 'coupon',
  };
  function go(hash) {
    if (location.hash === hash) render(hash);
    else location.hash = hash;
  }
  function parseRoute(hash) {
    const key = (hash || '#/').replace(/^#\/?/, '').split('?')[0];
    const seg = key.split('/');
    if (seg[0] === 'product') return { id: 'product', param: seg[1] || '' };
    if (seg[0] === 'character') return { id: 'saju', param: seg[1] || 'doryeong' };
    if (seg[0] === 'report') return { id: 'report', param: seg[1] || '' };
    return { id: ROUTES[key] || 'home', param: null };
  }
  function highlightNav(id) {
    const map = { home: 'home', saju: 'saju', 'saju-result': 'saju', 'astro-result': 'saju', 'ziwei-result': 'saju', 'vedic-result': 'saju', tarot: 'tarot', 'tarot-read': 'tarot' };
    $$('.bn-item').forEach((el) => el.classList.remove('is-on'));
    const key = map[id];
    if (!key) return;
    const el = $('[data-nav-' + key + ']');
    if (el) el.classList.add('is-on');
  }
  function render(hash) {
    const route = parseRoute(hash);
    const id = route.id;
    if (id === 'saju' && route.param) state.char = route.param;
    if (id === 'saju') state.char = state.char || 'doryeong';
    $$('.screen').forEach((s) => s.classList.toggle('is-active', s.id === 'screen-' + id));
    const reset = $('#btnRestart');
    if (reset) reset.hidden = id === 'home' || id === 'product' || id === 'reviews' || id === 'coupon' || id === 'report';
    window.scrollTo({ top: 0, behavior: 'instant' in window ? 'instant' : 'auto' });
    if (id === 'saju') renderEntry();
    if (id === 'saju-result') renderSajuResult();
    if (id === 'astro-result') renderAstro();
    if (id === 'ziwei-result') renderZiwei();
    if (id === 'vedic-result') renderVedic();
    if (id === 'tarot') renderTopics();
    if (id === 'product') renderProduct(route.param);
    if (id === 'reviews') renderReviews();
    if (id === 'coupon') renderCoupon();
    if (id === 'report') renderReport(route.param);
    highlightNav(id);
    updateSticky(id);
  }

  /* ── 하단 고정 CTA ── */
  let stickyRoute = false;
  function applySticky() {
    const el = $('#stickyCta');
    if (!el) return;
    el.hidden = !(stickyRoute && window.scrollY > 140);
  }
  function updateSticky(id) {
    const allowed = id === 'home' || id === 'saju-result' || id === 'astro-result' || id === 'ziwei-result' || (id === 'tarot-read' && state.picks.length === 3);
    stickyRoute = allowed;
    document.body.classList.toggle('has-sticky', allowed);
    applySticky();
  }
  window.addEventListener('scroll', applySticky, { passive: true });
  window.addEventListener('hashchange', () => render(location.hash));
  document.addEventListener('click', (e) => {
    const link = e.target.closest('[data-go]');
    if (link) { e.preventDefault(); go(link.dataset.go); }
  });
  $('#btnRestart').addEventListener('click', () => go('#/'));

  /* ── 셀렉트 채우기 ── */
  const NOW_YEAR = new Date().getFullYear();

  function fillYear() {
    const sel = $('#f-year');
    let html = '';
    for (let y = NOW_YEAR; y >= 1930; y--) html += `<option value="${y}">${y}</option>`;
    sel.innerHTML = html;
    sel.value = 1999;
  }
  function fillMonth() {
    let html = '';
    for (let m = 1; m <= 12; m++) html += `<option value="${m}">${m}</option>`;
    $('#f-month').innerHTML = html;
  }
  function daysInMonth(y, m) {
    return new Date(y, m, 0).getDate();
  }
  function fillDay() {
    const y = +$('#f-year').value;
    const m = +$('#f-month').value;
    const max = state.cal === 'lunar' ? 30 : daysInMonth(y, m);
    const prev = +$('#f-day').value || 1;
    let html = '';
    for (let d = 1; d <= max; d++) html += `<option value="${d}">${d}</option>`;
    $('#f-day').innerHTML = html;
    $('#f-day').value = Math.min(prev, max);
  }
  function fillPlace() {
    const sel = $('#f-place');
    if (!sel) return;
    sel.innerHTML = E.VD_PLACE.map((p) => `<option value="${p.name}">${p.name}</option>`).join('');
    sel.value = '서울';
  }
  function fillHour() {
    const sel = $('#f-hour');
    let html = '<option value="">시간 모름</option>';
    E.HOUR_RANGES.forEach(([name, range], i) => {
      html += `<option value="${i}">${name} (${range})</option>`;
    });
    sel.innerHTML = html;
    sel.value = '';
  }

  /* ── 입력 이벤트 ── */
  function bindForm() {
    $('#genderRow').addEventListener('click', (e) => {
      const btn = e.target.closest('[data-gender]');
      if (!btn) return;
      state.gender = btn.dataset.gender;
      $$('#genderRow .chip').forEach((c) => {
        const on = c === btn;
        c.classList.toggle('is-on', on);
        c.setAttribute('aria-checked', on ? 'true' : 'false');
      });
    });

    $('#calSeg').addEventListener('click', (e) => {
      const btn = e.target.closest('[data-cal]');
      if (!btn) return;
      state.cal = btn.dataset.cal;
      $$('#calSeg .seg-btn').forEach((b) => {
        const on = b === btn;
        b.classList.toggle('is-on', on);
        b.setAttribute('aria-checked', on ? 'true' : 'false');
      });
      $('#leapWrap').hidden = state.cal !== 'lunar';
      fillDay();
    });

    ['#f-year', '#f-month'].forEach((s) => $(s).addEventListener('change', fillDay));

    $('#sajuForm').addEventListener('submit', (e) => {
      e.preventDefault();
      submitSaju();
    });
  }

  function submitSaju() {
    const y = +$('#f-year').value;
    const m = +$('#f-month').value;
    const d = +$('#f-day').value;
    const leap = state.cal === 'lunar' && $('#f-leap').checked;
    const hourVal = $('#f-hour').value;
    state.hour = hourVal;
    const hourBranch = hourVal === '' ? null : parseInt(hourVal, 10);

    if (state.cal === 'lunar') {
      const converted = E.lunarToSolar(y, m, d, leap);
      if (!converted) {
        toast(leap ? '그 해에는 윤달이 없어요. 윤달 표시를 해제해 주세요.' : '음력 날짜를 확인해 주세요.');
        return;
      }
    }

    const natal = E.natal({ y, m, d, lunar: state.cal === 'lunar', leap, hourBranch });
    if (natal.error) { toast(natal.error); return; }

    state.natal = natal;
    state.input = { y, m, d, leap, hourBranch, gender: state.gender, name: $('#f-name').value.trim(), cal: state.cal };
    state.year = 2027;
    rememberInput(state.input);
    const goAfter = (fallback) => {
      const nxt = nextRoute;
      nextRoute = null;
      state.pendingReport = null;
      go(nxt || fallback);
    };
    const mode = (charOf(state.char) || {}).mode || 'saju';
    if (mode === 'astro') {
      state.astro = E.westernAstrology(natal);
      goAfter('#/astro/result');
      return;
    }
    if (mode === 'ziwei') {
      state.ziwei = E.ziweiChart(natal, state.gender);
      if (state.ziwei && state.ziwei.error) { toast(state.ziwei.error); return; }
      goAfter('#/ziwei/result');
      return;
    }
    if (mode === 'vedic') {
      const placeName = $('#f-place') ? $('#f-place').value : '서울';
      const place = E.VD_PLACE.find((x) => x.name === placeName) || E.VD_PLACE[0];
      let hourDec = null;
      const tval = $('#f-time') ? $('#f-time').value : '';
      const mt = /^(\d{1,2}):(\d{2})/.exec(tval);
      if (mt) hourDec = parseInt(mt[1], 10) + parseInt(mt[2], 10) / 60;
      state.vedic = E.vedicChart({
        y: natal.solar.y, m: natal.solar.m, d: natal.solar.d,
        hourDec: hourDec, hourBranch: hourBranch,
        lat: place.lat, lon: place.lon, placeName: place.name,
      });
      state.vedicReading = E.vedicReading(state.vedic);
      goAfter('#/vedic/result');
      return;
    }
    goAfter('#/saju/result');
  }

  /* ── 저장소: 마지막 입력 · 쿠폰 · 리포트 질문 ── */
  function rememberInput(inp) {
    try { localStorage.setItem(LS_INPUT, JSON.stringify(inp)); } catch (e) {}
  }
  function restoreInput() {
    try {
      const raw = localStorage.getItem(LS_INPUT);
      if (!raw) return;
      const inp = JSON.parse(raw);
      if (!inp || !inp.y || !inp.m || !inp.d) return;
      const hb = (inp.hourBranch === '' || inp.hourBranch === undefined) ? null : inp.hourBranch;
      const natal = E.natal({ y: inp.y, m: inp.m, d: inp.d, lunar: inp.cal === 'lunar', leap: !!inp.leap, hourBranch: hb });
      if (!natal || natal.error) return;
      state.input = inp;
      state.natal = natal;
      state.cal = inp.cal === 'lunar' ? 'lunar' : 'solar';
      state.gender = inp.gender || '';
    } catch (e) {}
  }
  function clearSavedInput() {
    state.natal = null;
    state.input = null;
    state.astro = null;
    state.ziwei = null;
    state.vedic = null;
    state.vedicReading = null;
    try { localStorage.removeItem(LS_INPUT); } catch (e) {}
  }
  function loadCoupon() {
    try {
      const raw = localStorage.getItem(LS_COUPON);
      if (!raw) return null;
      const c = JSON.parse(raw);
      if (c && c.tier && Array.isArray(c.unlocked)) return c;
    } catch (e) {}
    return null;
  }
  function saveCoupon(c) {
    state.coupon = c;
    try { localStorage.setItem(LS_COUPON, JSON.stringify(c)); } catch (e) {}
  }
  function clearCoupon() {
    state.coupon = null;
    try { localStorage.removeItem(LS_COUPON); } catch (e) {}
  }
  function loadRMeta() {
    let m = { question: '', mbti: '', attempts: {} };
    try {
      const raw = localStorage.getItem(LS_RMETA);
      if (raw) {
        const p = JSON.parse(raw);
        if (p && typeof p === 'object') m = Object.assign(m, p);
      }
    } catch (e) {}
    if (!m.attempts || typeof m.attempts !== 'object') m.attempts = {};
    return m;
  }
  function saveRMeta(m) {
    try { localStorage.setItem(LS_RMETA, JSON.stringify(m)); } catch (e) {}
  }
  function isUnlocked(id) {
    return !!(state.coupon && state.coupon.unlocked && state.coupon.unlocked.indexOf(id) !== -1);
  }
  function couponLabel(c, plain) {
    if (!c) return '';
    if (c.tier === 'master') return plain ? '마스터 무제한 이용권 적용됨' : '👑 마스터 무제한 이용권 적용됨';
    return plain ? '체험단 무료 이용권 적용됨' : '🎟️ 체험단 무료 이용권 적용됨';
  }
  function couponTierNote(c) {
    if (!c) return '';
    if (c.tier === 'master') return '무제한 · 유료 리포트 4종 전체 열람';
    if (c.tier === 'w4') return '릴스·클립 추가 혜택 · 유료 리포트 4종 전체 열람';
    return '기본 1종 무료 · 선택한 리포트 1종 열람';
  }

  /* ── 인물 입력 화면 ── */
  function renderEntry() {
    const c = charOf(state.char) || CHARACTERS[0];
    const kicker = $('#entryKicker');
    const title = $('#entryTitle');
    const head = $('#entryHead');
    const label = $('#btnSajuLabel');
    const hint = $('#hourHint');
    if (kicker) kicker.textContent = c.kicker;
    if (title) title.textContent = c.entryTitle;
    if (label) label.textContent = c.cta;
    if (hint && c.hourHint) hint.innerHTML = c.hourHint;
    if (head) {
      head.innerHTML = `
        <div class="entry-hero">
          <img src="${c.img}" alt="${c.name}" width="900" height="1200" />
          <span class="eh-shade"></span>
          <span class="eh-body">
            <span class="eh-hanja">${c.hanja}</span>
            <span class="eh-name">${c.name}</span>
            <span class="eh-line">${c.cardLine}</span>
          </span>
        </div>
        <p class="entry-quote">${c.quote}</p>
        <div class="entry-chips">${c.chips.map((x) => `<span class="entry-chip">${x}</span>`).join('')}</div>
        ${(() => { const rv = reviewById(c.id, 1)[0]; return rv ? `<div class="feed-head" style="margin:6px 0 8px"><h2 style="font-size:14.5px">먼저 본 사람</h2><a href="#/reviews">후기 전체 ›</a></div><div class="review-row">${reviewCardHtml(rv)}</div>` : ''; })()}`;
    }
    const resKicker = $('#resKicker');
    if (resKicker) resKicker.textContent = c.kicker;
    const extra = $('#vedicExtra');
    if (extra) extra.hidden = c.mode !== 'vedic';
    if (c.mode === 'vedic' && c.hourHint && hint) hint.innerHTML = c.hourHint;
  }

  function renderReviews() {
    const box = $('#reviewList');
    if (!box) return;
    box.innerHTML = REVIEWS.map((r) => reviewCardHtml(r).replace('class="review-card"', 'class="review-card"')).join('')
      + '<p class="review-note">후기는 이용자들이 남긴 개인적인 감상이에요.</p>';
  }

  /* ── 인물(캐릭터) 데이터 ── */
  const CHARACTERS = [
    {
      id: 'doryeong', name: '월하 도령', hanja: '月下道令',
      img: 'assets/doryeong.jpg', sm: 'assets/doryeong-sm.jpg',
      mode: 'saju', cats: ['love', 'saju'],
      badges: [{ t: 'HOT', c: 'is-hot' }, { t: '1위', c: 'is-top' }],
      cardCat: '緣 · 연애사주', cardSub: '연애·속마음 사주',
      cardLine: '끝난 줄 알았던 그 사람, 아직 마음이 있을까',
      kicker: '월하 도령 · 연애사주', entryTitle: '그 사람 마음, 아직 남아 있을까',
      chips: ['사주 원국·오행', '연애·인연 운세', '2027 월별 흐름', '속마음 포인트'],
      quote: '“끝난 줄 알았던 그 사람도 인연의 끈은 남아 있어요. 지금 어디쯤인지, 같이 읽어볼까요.”',
      cta: '도령에게 내 사주 보기',
      hourHint: '태어난 시간을 알면 시주까지 넣어 더 정확하게 봐요. 모르면 <b>시간 모름</b>으로 괜찮아요.',
    },
    {
      id: 'seonyeo', name: '아기 선녀', hanja: '神堂仙女',
      img: 'assets/seonyeo.jpg', sm: 'assets/seonyeo-sm.jpg',
      mode: 'saju', cats: ['newyear', 'money'],
      badges: [{ t: '2027', c: 'is-year' }, { t: 'NEW', c: 'is-new' }],
      cardCat: '丁未年 · 신년운세', cardSub: '2027 신년운세',
      cardLine: '2027 정미년, 내게 오는 재물복과 귀인',
      kicker: '아기 선녀 · 2027 신년운세', entryTitle: '2027년, 내게 오는 복은',
      chips: ['2027 정미년 총운', '재물·귀인운', '12개월 흐름', '개운 포인트'],
      quote: '“2027년은 천천히 익어가는 해예요. 어느 달에 씨를 뿌리고 어느 달에 거둘지, 제가 짚어드릴게요.”',
      cta: '선녀에게 2027년 물어보기',
      hourHint: '시간을 모르면 시주를 뺀 여섯 글자로 풀어요. 그래도 2027년 흐름은 충분히 보여요.',
    },
    {
      id: 'jami', name: '자미 현인', hanja: '紫微賢人',
      img: 'assets/jami.jpg', sm: 'assets/jami-sm.jpg',
      mode: 'ziwei', cats: ['star', 'newyear'],
      badges: [{ t: 'HOT', c: 'is-hot' }],
      cardCat: '紫微斗數 · 명궁', cardSub: '자미두수 명궁·대운',
      cardLine: '명궁과 부처궁, 재백궁으로 읽는 타고난 판',
      kicker: '자미 현인 · 자미두수', entryTitle: '명궁에 새겨진 타고난 판',
      chips: ['명궁·신궁', '부처궁·재백궁', '14주성 배치', '10년 대운'],
      quote: '“자미두수는 태어난 날의 별을 열두 칸에 놓고 읽어요. 명궁 한 칸에 당신의 중심이 적혀 있지요.”',
      cta: '현인에게 명궁 물어보기',
      hourHint: '자미두수는 태어난 시간이 중요해요. 모르면 정오(오시) 기준으로 계산하고 그 사실을 결과에 적어둘게요.',
    },
    {
      id: 'byeol', name: '별의 서기', hanja: '星之書記',
      img: 'assets/byeol.jpg', sm: 'assets/byeol-sm.jpg',
      mode: 'astro', cats: ['star', 'love'],
      badges: [{ t: 'NEW', c: 'is-new' }],
      cardCat: '占星術 · 태양', cardSub: '서양 점성술 연애',
      cardLine: '태양 별자리로 읽는 내 연애 성향과 2027',
      kicker: '별의 서기 · 서양 점성술', entryTitle: '별이 그린 나의 지도',
      chips: ['태양 별자리', '원소·성질', '연애 성향', '2027 키워드'],
      quote: '“별은 명령하지 않아요. 다만 당신이 어느 계절에 태어났고, 어떤 빛을 타고났는지 알려줄 뿐이죠.”',
      cta: '서기에게 별자리 물어보기',
      hourHint: '태양 별자리는 생년월일만으로 계산해요. 시간은 몰라도 괜찮아요.',
    },
    {
      id: 'vedic', name: '베다의 점성술사', hanja: '吠陀占星',
      img: 'assets/vedic.jpg', sm: 'assets/vedic-sm.jpg',
      mode: 'vedic', cats: ['star', 'love'],
      badges: [{ t: 'NEW', c: 'is-new' }],
      cardCat: '吠陀 · 조티시', cardSub: '베딕 점성술 · 다샤',
      cardLine: '라그나와 다샤로 읽는 인연의 시기',
      kicker: '베다의 점성술사 · 베딕 점성술', entryTitle: '항성의 지도 위에 내가 있다',
      chips: ['라그나(상승궁)', '달의 나크샤트라', '9행성 배치', '빔쇼타리 다샤'],
      quote: '“서양의 별은 계절을 보고, 베다의 별은 하늘의 진짜 자리를 봐요. 라그나 한 칸에 인생의 방향이 적혀 있지요.”',
      cta: '점성술사에게 베딕 차트 보기',
      hourHint: '베딕은 태어난 시각이 중요해요. 모르면 시지 중간값으로 계산하고 결과에 그 사실을 적어둘게요. 출생지를 고르면 라그나가 더 정확해져요.',
    },
    {
      id: 'tarot', name: '밤의 타로', hanja: '塔羅',
      img: 'assets/tarot.jpg', sm: 'assets/tarot-sm.jpg',
      mode: 'tarot', cats: ['tarot', 'love'],
      badges: [{ t: 'FREE', c: 'is-year' }],
      cardCat: '塔羅 · 카드 3장', cardSub: '타로 3장 리딩',
      cardLine: '고민을 고르고 카드 세 장으로 지금 마음 읽기',
    },
  ];
  const CAT_LABEL = { love: '연애·재회', newyear: '2027 신년운세', star: '자미두수·점성술', tarot: '타로', money: '재물·총운', saju: '사주' };

  function charOf(id) { return CHARACTERS.find((c) => c.id === id) || null; }

  /* ── 후기 (홈·결과 화면 공용) ── */
  const REVIEWS = [
    { char: 'doryeong', stars: 5, nick: '익명 · 20대 후반', text: '3년 전에 헤어진 사람 얘기를 넣었는데 지금 상황이랑 너무 비슷해서 조금 무서웠어요. 연락이 올 달까지 짚어줘서 그때까지는 마음 정리하고 기다려보려고요.' },
    { char: 'doryeong', stars: 4, nick: '익명 · 30대 초반', text: '재회된다고만 말해주는 곳이 많은데 여기는 "상대가 이미 정리한 것 같다"고 솔직하게 말해줘서 오히려 정신 차렸어요. 아프긴 했지만 필요한 말이었어요.' },
    { char: 'vedic', stars: 5, nick: '익명 · 20대 후반', text: '서양 점성술에선 염소자리인데 여기선 사수자리로 나와서 처음엔 헷갈렸어요. 설명 읽고 왜 한 칸 다른지 알았고, 다샤로 \'언제\'를 짚어주는 게 확실히 달라요.' },
    { char: 'vedic', stars: 5, nick: '익명 · 30대 초반', text: '라그나 설명이 제 첫인상이랑 너무 똑같아서 웃었어요. 2027년에 관계 자리가 바뀐다고 해서 그때까지 마음을 정리해보려고요.' },
    { char: 'seonyeo', stars: 5, nick: '익명 · 20대 후반', text: '2027년 재물운 보려고 들어왔는데 부업 방향까지 나와서 놀랐어요. 지금 하는 게 맞는 방향이라고 해서 안심하고 계속해보려고요.' },
    { char: 'byeol', stars: 5, nick: '익명 · 30대 초반', text: '점성술은 반신반의했는데 연애할 때 왜 그렇게 매달렸는지 설명이 되더라고요. 태양 별자리 하나로 이렇게 얘기해주는 게 신기했어요.' },
    { char: 'jami', stars: 5, nick: '익명 · 30대 중반', text: '자미두수는 처음 들어봤는데 명궁 설명 읽고 "아 내가 왜 이렇게 사는지 알겠다" 싶었어요. 무료인데 이 정도면 충분합니다.' },
    { char: 'tarot', stars: 5, nick: '익명 · 20대 초반', text: '카드 뽑는 맛이 있어서 밤마다 한 번씩 봐요. 그림이 예뻐서 저장해뒀어요. 고민 고르고 세 장 뽑으면 진짜 제 얘기 같아요.' },
    { char: 'doryeong', stars: 5, nick: '익명 · 20대 초반', text: '남자친구랑 싸우고 봤는데 "지금은 밀어붙이지 말라"고 나와서 참았어요. 다음 날 먼저 연락 왔습니다. 이런 건 맞으면 신기하네요.' },
    { char: 'seonyeo', stars: 4, nick: '익명 · 30대 초반', text: '신년운세 12개월 흐름이 표로 나와서 보기 편했어요. 3월이랑 9월 조심하라고 해서 캘린더에 메모해뒀어요.' },
    { char: 'byeol', stars: 5, nick: '익명 · 20대 후반', text: '제 별자리랑 친구 별자리 둘 다 넣어보고 비교했는데 설명이 완전 달라서 웃었어요. 궁합이 궁금해서 유료도 봤어요.' },
    { char: 'jami', stars: 4, nick: '익명 · 40대 초반', text: '명궁이랑 재백궁 설명이 오래 일한 제 경력이랑 맞아떨어져서 놀랐어요. 대운 표는 조금 더 풀어주면 좋겠어요.' },
    { char: 'tarot', stars: 5, nick: '익명 · 30대 초반', text: '속마음 타로만 계속 봤는데 카드마다 "숨은 마음"까지 적혀 있어서 좋아요. 친구한테도 링크 보냈어요.' },
    { char: 'doryeong', stars: 5, nick: '익명 · 30대 중반', text: '생일만 넣었는데 원국에 오행, 월별 흐름까지 다 나와서 놀랐어요. 유료로 산 리포트랑 크게 다르지 않아서 만족합니다.' },
  ];

  function reviewById(charId, n) {
    const list = REVIEWS.filter((r) => r.char === charId);
    return n ? list.slice(0, n) : list;
  }

  function reviewCardHtml(r) {
    const ch = charOf(r.char);
    const filled = '★'.repeat(r.stars);
    const empty = '★'.repeat(5 - r.stars);
    return `<article class="review-card">
      <div class="review-top">
        <span class="review-stars" aria-label="별점 5점 만점에 ${r.stars}점">${filled}<span style="opacity:.25">${empty}</span></span>
        <span class="review-char">${ch ? ch.name : '월하'}</span>
      </div>
      <p class="review-text">${r.text}</p>
      <div class="review-who">
        ${ch ? `<img src="${ch.sm}" alt="" width="24" height="24" loading="lazy" />` : ''}
        <span>${r.nick}</span>
      </div>
    </article>`;
  }

  function reviewSection(n) {
    return `<div class="feed-head">
        <h2>먼저 읽어본 사람들</h2>
        <a href="#/reviews">전체 보기 ›</a>
      </div>
      <div class="review-row">${REVIEWS.slice(0, n || 6).map(reviewCardHtml).join('')}</div>
      <p class="review-note">후기는 이용자들이 남긴 개인적인 감상이에요.</p>`;
  }

  function reviewStrip(charId) {
    const list = reviewById(charId, 2);
    if (!list.length) return '';
    const ch = charOf(charId);
    return `<div class="feed-head"><h2>${ch ? ch.name : '월하'}를 본 사람들</h2><a href="#/reviews">더 보기 ›</a></div>
      <div class="review-row">${list.map(reviewCardHtml).join('')}</div>`;
  }

  function charHeader(charId) {
    const c = charOf(charId);
    if (!c) return '';
    return `<div class="res-char">
      <img src="${c.sm}" alt="${c.name}" width="46" height="58" />
      <div>
        <div class="rcn">${c.name}</div>
        <div class="rcq">${c.quote}</div>
      </div>
    </div>`;
  }

  function charSwitch(currentId) {
    const others = CHARACTERS.filter((c) => c.id !== currentId && c.mode !== 'tarot');
    return `<div class="feed-head"><h2>다른 인물에게 묻기</h2><span>무료</span></div>
      <div class="char-switch">
        ${others.map((c) => `<a class="cs-item ${c.id === currentId ? 'is-on' : ''}" href="#/character/${c.id}">
          <img src="${c.sm}" alt="${c.name}" width="68" height="86" loading="lazy" />
          <span>${c.name}</span>
        </a>`).join('')}
        <a class="cs-item ${currentId === 'tarot' ? 'is-on' : ''}" href="#/tarot">
          <img src="assets/tarot-sm.jpg" alt="밤의 타로" width="68" height="86" loading="lazy" />
          <span>밤의 타로</span>
        </a>
      </div>`;
  }

  /* ── 홈: 캐릭터 화보 카드 ── */
  function posterCard(c, i) {
    const badges = (c.badges || []).map((b) => `<span class="pbadge ${b.c}">${b.t}</span>`).join('');
    const href = c.mode === 'tarot' ? '#/tarot' : `#/character/${c.id}`;
    const cta = c.mode === 'tarot' ? '카드 뽑으러 가기' : '무료로 보기';
    const no = String((i || 0) + 1).padStart(2, '0');
    return `<a class="poster" href="${href}" aria-label="${c.name} ${c.cardSub}">
      <img src="${c.img}" alt="${c.name}" width="900" height="1200" loading="lazy" />
      <span class="poster-shade"></span>
      <span class="poster-badges">${badges}</span>
      <span class="poster-no" aria-hidden="true">${no}</span>
      <span class="poster-body">
        <span class="poster-hanja">${c.hanja}</span>
        <span class="poster-title">${c.name}</span>
        <span class="poster-sub">${c.cardSub}</span>
        <span class="poster-line">${c.cardLine}</span>
        <span class="poster-cta">${cta} <b aria-hidden="true">→</b></span>
      </span>
    </a>`;
  }

  function productCard(p, featured) {
    const badge = `<span class="pcard-badge paid${p.tier === 3 ? ' is-vip' : ''}">${p.badge}</span>`;
    const cls = ['pcard'];
    if (p.tier === 3) cls.push('is-vip');
    return `<a class="${cls.join(' ')}" href="#/product/${p.id}">
        <span class="pcard-head">${badge}<span class="pcard-price">${PRICE_LABEL(p.price)}</span></span>
        <span class="pcard-title">${p.cardTitle || p.title}</span>
        <span class="pcard-line">${p.line || p.desc}</span>
        <span class="pcard-go">미리 보기 <b aria-hidden="true">→</b></span>
      </a>`;
  }

  function goldBanner() {
    return `<a class="gold-banner" href="${CONFIG.littly}" target="_blank" rel="noopener noreferrer">
      <span class="gb-spark" aria-hidden="true">🌙</span>
      <span class="gb-body">
        <b>1:1 맞춤 심층 리포트</b>
        <em>990원~ · 리틀리에서 바로 신청</em>
      </span>
      <span class="gb-arrow" aria-hidden="true">→</span>
    </a>`;
  }

  /* ── 토스 미니앱 안내 (홈) ── */
  function tossBanner() {
    const rows = TOSS_APPS.map((a) => `
      <a class="toss-item" href="${a.url}" target="_blank" rel="noopener noreferrer" aria-label="${a.name} — 토스 앱에서 열기">
        <span class="ti-ico" aria-hidden="true">${a.icon}</span>
        <span class="ti-body">
          <b>${a.name}</b>
          <em>${a.line}</em>
        </span>
        <span class="ti-go">열기 ↗</span>
      </a>`).join('');
    return `<div class="toss-sec">
      <div class="toss-head">
        <span class="toss-kicker">토스 앱에서 1초 만에 보기 <b>무료</b></span>
        <span class="toss-sub">설치 없이 · 로그인 없이</span>
      </div>
      <div class="toss-list">${rows}</div>
      <p class="toss-note">토스 앱 검색창에 <b>월하</b> 또는 <b>사주 수호령</b>을 쳐도 바로 나와요.</p>
    </div>`;
  }

  /* ── 토스 미니앱 안내 (결과 하단 · 짧게) ── */
  function tossStrip() {
    const chips = TOSS_APPS.map((a) => `
      <a class="toss-chip" href="${a.url}" target="_blank" rel="noopener noreferrer"><span aria-hidden="true">${a.icon}</span>${a.name}</a>`).join('');
    return `<div class="toss-strip">
      <p class="ts-head"><b>토스 앱</b>에서 1초 만에 · 무료</p>
      <div class="toss-chips">${chips}</div>
    </div>`;
  }

  function miniNote() {
    return `<div class="mini-note">
      <p>이렇게 봐요</p>
      <ol>
        <li>마음에 닿는 인물을 고르고 생년월일과 태어난 시간을 넣어요.</li>
        <li>사주는 만세력으로 원국을, 자미두수는 음력으로 열두 궁을, 점성술은 태양 별자리를 계산해요.</li>
        <li>베딕 점성술은 항성 황도(라히리 아야남샤)로 라그나와 달의 나크샤트라, 다샤까지 계산해요.</li>
        <li>타로는 고민 주제를 고르고 카드 세 장을 직접 뽑아요.</li>
        <li>더 깊은 대운·궁합·맞춤 질문은 1:1 리포트에서 이어져요.</li>
      </ol>
    </div>`;
  }

  function renderHome(filter) {
    const feed = $('#storeFeed');
    if (!feed) return;
    const cat = filter || 'all';
    const chars = cat === 'all' ? CHARACTERS : CHARACTERS.filter((c) => c.cats.indexOf(cat) !== -1);
    const paid = PRODUCTS.filter((p) => p.kind === 'paid' && (cat === 'all' || p.cats.indexOf(cat) !== -1));

    let html = '';
    html += `<div class="feed-head"><h2>${cat === 'all' ? '지금 많이 보는 풀이' : CAT_LABEL[cat] + ' 풀이'}</h2><span>${cat === 'all' ? '오늘 가장 많이 열린 순' : '무료'}</span></div>`;
    html += `<div class="poster-row">${chars.map((c, i) => posterCard(c, i)).join('')}</div>`;
    if (cat === 'all') {
      html += goldBanner();
      html += tossBanner();
    }

    if (paid.length) {
      html += `<div class="feed-head"><h2>더 깊이 보는 심층 리포트</h2><a href="${CONFIG.littly}" target="_blank" rel="noopener noreferrer">전체 보기 ›</a></div>`;
      html += `<div class="feed-sub">캐릭터 풀이로 부족할 때 · 990원부터</div>`;
      html += paid.map((p) => productCard(p)).join('');
    }

    html += couponEntry();
    html += reviewSection(6);
    html += miniNote();
    feed.innerHTML = html;
  }

  function bindStore() {
    const tabs = $('#catTabs');
    if (!tabs) return;
    tabs.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-cat]');
      if (!btn) return;
      $$('#catTabs .cat').forEach((b) => {
        const on = b === btn;
        b.classList.toggle('is-on', on);
        b.setAttribute('aria-pressed', on ? 'true' : 'false');
      });
      renderHome(btn.dataset.cat);
    });
    renderHome('all');
  }

  /* ── 유료 상품 상세 ── */
  function renderProduct(id) {
    const p = PRODUCTS.find((x) => x.id === id && x.kind === 'paid');
    if (!p) { go('#/'); return; }
    const box = $('#productBody');
    if (!box) return;

    box.innerHTML = `
      <div class="pd-hero art-${p.art}">
        <span class="art-ring" aria-hidden="true"></span>
        <span class="art-glyph" aria-hidden="true">${p.hanja}</span>
        <div class="pd-hero-text">
          <span class="pd-badge">${p.badge} · ${PRICE_LABEL(p.price)}</span>
          <h2>${p.title}</h2>
          <p>${p.desc}</p>
        </div>
      </div>

      <div class="pd-hooks">
        ${p.hooks.map((h, i) => `<p><b>0${i + 1}</b><span>${h}</span></p>`).join('')}
      </div>

      <p class="pd-headline">${p.headline}</p>

      <div class="pd-points-head">
        <h3>이 리포트에 담기는 것</h3>
        <span>${p.tier === 0 ? '맛보기' : p.tier === 1 ? '단일 주제 택1' : p.tier === 2 ? '종합운세' : '평생 풀'}</span>
      </div>
      <div class="pd-points">
        ${p.includes.map((pt) => `
          <div class="pd-point">
            <span class="pd-no">${pt.no}</span>
            <div><b>${pt.title}</b><p>${pt.text}</p></div>
          </div>`).join('')}
      </div>

      <div class="pd-diff">
        <span class="pd-diff-head">무료 리포트와 다른 점</span>
        <div class="pd-diff-row"><span>무료</span><p>${p.diff.free}</p></div>
        <div class="pd-diff-row on"><span>유료</span><p>${p.diff.paid}</p></div>
      </div>

      <div class="pd-buy">
        <div class="pd-price"><span>리틀리에서 결제</span><b>${PRICE_LABEL(p.price)}</b></div>
        ${p.needs ? `<p class="pd-needs">준비물 · ${p.needs}</p>` : ''}
        <a class="pd-cta" href="${CONFIG.littly}" target="_blank" rel="noopener noreferrer">리틀리에서 바로 신청하기 (${PRICE_LABEL(p.price)}) <b aria-hidden="true">↗</b></a>
        <p class="pd-fine">신청과 결제는 리틀리에서 진행돼요. 자세한 안내는 리틀리 상품 페이지에서 확인해 주세요.</p>
      </div>

      <div class="pd-more">
        <span>다른 리포트도 볼까요?</span>
        ${paidProducts.filter((x) => x.id !== p.id).map((x) => `<a href="#/product/${x.id}">${x.title} <em>${PRICE_LABEL(x.price)}</em></a>`).join('')}
      </div>

      <p class="fine center">풀이는 재미와 참고를 위한 것입니다. 중요한 결정은 언제나 내 몫이에요.</p>
    `;
  }

  /* ── 공통 조각 ── */
  function fmtDate(y, m, d) {
    return `${y}년 ${m}월 ${d}일`;
  }

  function tldrCard(rows, note) {
    return `
      <section class="tldr" aria-label="한눈에 보는 요약">
        <div class="tldr-head">
          <h3 class="tldr-title">한눈에 보기</h3>
          <span class="tldr-note">${note || '30초 요약'}</span>
        </div>
        <ul class="tldr-list">
          ${rows.map((r, i) => `
            <li class="tldr-row">
              <span class="tldr-no">${String(i + 1).padStart(2, '0')}</span>
              <div class="tldr-body">
                <div class="tldr-top">
                  <span class="tldr-label">${r.label}</span>
                  ${r.value ? `<span class="tldr-value">${r.value}</span>` : ''}
                </div>
                <p class="tldr-desc">${r.desc}</p>
              </div>
            </li>`).join('')}
        </ul>
      </section>`;
  }

  function kvRow(label, text) {
    return `<div class="kv-row"><span class="kv-label">${label}</span><p>${text}</p></div>`;
  }

  function scoreDots(score) {
    let h = '';
    for (let i = 1; i <= 5; i++) h += `<i class="${i <= score ? 'on' : ''}"></i>`;
    return `<span class="score" role="img" aria-label="5점 만점에 ${score}점">${h}</span>`;
  }

  const LOCK_SVG = '<svg class="ic-lock" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" aria-hidden="true"><rect x="4.6" y="10.4" width="14.8" height="9.8" rx="2.4"/><path d="M8.2 10.4V8a3.8 3.8 0 0 1 7.6 0v2.4"/></svg>';

  const KIND_COPY = {
    saju: {
      bar: '내 사주 10년 대운·궁합·1:1 맞춤 풀 리포트 보기',
      items: ['나만의 10년 대운 흐름과 큰 전환점', '상대방과의 궁합 · 연애 타이밍 정밀 분석', '지금 고민에 맞춘 1:1 맞춤 풀이'],
      title: '무료 리포트에 없는 심층 분석',
      note: '무료 리포트는 여기까지 — 시기와 상대, 행동까지 내려가려면',
      cta: '연애·인연, 궁합, 금전·직장 중 하나를 골라 깊게 — 2027 신년운세와 평생 대운 리포트까지.',
    },
    astro: {
      bar: '별자리 궁합·연애 심층 리포트 보기',
      items: ['두 사람 별자리로 보는 궁합과 끌림', '2027년 연애·재물 흐름 달별 정리', '내 별자리에 맞춘 1:1 질문 풀이'],
      title: '무료 별자리 풀이에 없는 것',
      note: '태양 별자리는 여기까지 — 궁합과 시기까지 내려가려면',
      cta: '태양 별자리로 성향을 봤다면, 이제 두 사람의 별과 2027년 흐름까지. 내 질문에 맞춘 1:1 풀이로 이어드려요.',
    },
    ziwei: {
      bar: '자미두수 대운·궁합 정밀 리포트 보기',
      items: ['12궁 전체와 10년 대운 상세 풀이', '부처궁·자녀궁까지 보는 인연과 가족', '지금 고민에 맞춘 1:1 맞춤 풀이'],
      title: '열두 궁을 다 읽은 심층 풀이',
      note: '무료 풀이는 세 궁까지 — 나머지 아홉 궁과 대운까지',
      cta: '명궁·부처궁·재백궁을 봤다면, 나머지 궁과 10년 대운까지. 자미두수는 판이 클수록 정확해져요.',
    },
    vedic: {
      bar: '베딕 궁합·다샤 정밀 리포트 보기',
      items: ['두 사람의 라그나·달로 보는 베딕 궁합', '2027~2029 다샤·안타르다샤 시기별 흐름', '지금 고민에 맞춘 1:1 맞춤 풀이'],
      title: '무료 베딕 풀이에 없는 것',
      note: '라그나와 다샤는 여기까지 — 궁합과 시기별 타이밍까지 내려가려면',
      cta: '라그나와 달의 나크샤트라를 봤다면, 이제 두 사람의 베딕 궁합과 앞으로의 다샤 흐름까지. 질문에 맞춘 1:1 풀이로 이어드려요.',
    },
    tarot: {
      bar: '상대 속마음·재회·맞춤 질문 1:1 풀 리딩',
      items: ['상대 속마음과 연락 타이밍 정밀 리딩', '재회·관계 회복의 현실적인 순서', '지금 고민에 맞춘 질문별 1:1 풀이'],
      title: '무료 리딩에 없는 1:1 심층 풀이',
      note: '무료 리딩은 여기까지 — 시기와 상대, 행동까지 내려가려면',
      cta: '상대 속마음과 연락 타이밍, 관계를 풀어가는 순서까지. 내 질문에 맞춘 1:1 리딩으로 풀어드려요.',
    },
  };

  function premiumBar(kind) {
    const c = KIND_COPY[kind] || KIND_COPY.saju;
    return `<a class="premium-bar" href="${CONFIG.littly}" target="_blank" rel="noopener noreferrer">
      <span class="pb-lock">${LOCK_SVG}</span>
      <span class="pb-text">${c.bar} <b>990원~</b></span>
      <span class="pb-arrow" aria-hidden="true">→</span>
    </a>`;
  }

  function lockTeaser(kind) {
    const c = KIND_COPY[kind] || KIND_COPY.saju;
    return `<div class="lock-teaser">
      <div class="lt-top">
        <span class="lt-tag">${LOCK_SVG} PREMIUM</span>
        <span class="lt-price">990원~</span>
      </div>
      <h4 class="lt-title">${c.title}</h4>
      <ul class="lt-list">
        ${c.items.map((t) => `<li><span class="lt-lock">${LOCK_SVG}</span>${t}</li>`).join('')}
      </ul>
      <p class="lt-note">${c.note}</p>
      <a class="lt-btn" href="${CONFIG.littly}" target="_blank" rel="noopener noreferrer">리틀리에서 바로 확인하기 ↗</a>
    </div>`;
  }

  function ctaCard(kind) {
    const c = KIND_COPY[kind] || KIND_COPY.saju;
    return `
      <a class="cta-card" href="${CONFIG.littly}" target="_blank" rel="noopener noreferrer">
        <span class="cta-top">
          <span class="cta-kicker">${CONFIG.brand} 유료 리포트</span>
          <span class="cta-badge">리틀리 · 990원~</span>
        </span>
        <span class="cta-title">무료 리포트가 짚지 못한 것까지 <b>1:1 풀 리포트</b></span>
        <span class="cta-desc">${c.cta}</span>
        <span class="cta-tiers">
          <span><b>990원</b> 맛보기</span>
          <span><b>1,900원</b> 단일 주제</span>
          <span><b>2,900원</b> 2027 신년운세</span>
          <span><b>4,900원</b> 신년+평생</span>
        </span>
        <span class="cta-btn">리틀리에서 보기 <b>↗</b></span>
      </a>`;
  }

  /* ── 체험단 무료 쿠폰: 작은 진입 카드 ── */
  function couponEntry() {
    const on = !!state.coupon;
    const ico = on && state.coupon.tier === 'master' ? '👑' : '🎟️';
    return `<a class="coupon-entry${on ? ' is-applied' : ''}" href="#/coupon" data-coupon-entry>
      <span class="ce-ico" aria-hidden="true">${ico}</span>
      <span class="ce-body">
        <b>${on ? couponLabel(state.coupon, true) : '체험단 무료 쿠폰 입력'}</b>
        <em>${on ? couponTierNote(state.coupon) + ' · 내 무료 리포트 보기' : '체험단이신가요? 유료 리포트 1종 또는 4종 전부 무료로'}</em>
      </span>
      <span class="ce-btn">${on ? '열기' : '코드 입력'} →</span>
    </a>`;
  }

  function couponBadge() {
    if (!state.coupon) return '';
    return `<a class="coupon-badge" href="#/coupon">${couponLabel(state.coupon)} <b aria-hidden="true">›</b></a>`;
  }

  /* ── 카카오톡 1:1 상담 버튼 (결과 화면 하단) ── */
  function kakaoBar() {
    return `<a class="kakao-bar" href="${CONFIG.kakao}" target="_blank" rel="noopener noreferrer" data-kakao>
      <span class="kb-body">
        <b>💬 카톡으로 1:1 질문하기 (질문 1개 2,900원)</b>
        <em>카카오톡 채널 · ${CONFIG.kakaoChannel} (${CONFIG.kakaoId})</em>
      </span>
      <span class="kb-go" aria-hidden="true">→</span>
    </a>`;
  }

  function elemExtremes(verdicts) {
    const sorted = verdicts.slice().sort((a, b) => b.pct - a.pct);
    const strongest = sorted[0];
    let weakest = sorted[sorted.length - 1];
    if (weakest.el === strongest.el) weakest = sorted[sorted.length - 2] || weakest;
    return { strongest, weakest };
  }

  /* ── 사주 결과 ── */
  function renderSajuResult() {
    const n = state.natal;
    if (!n) { go('#/saju'); return; }
    const box = $('#sajuResult');
    const input = state.input || {};
    const stem = E.STEMS[n.dayStem];
    const dg = E.DAY_STEM_INFO[stem];
    const deep = E.STEM_DEEP[stem] || {};
    const charId = charOf(state.char) ? state.char : 'doryeong';
    $('#res-title').textContent = `${input.name ? input.name + ' 님의' : '당신의'} 사주`;

    const calTxt = state.cal === 'lunar'
      ? `음력 ${fmtDate(input.y, input.m, input.d)}${input.leap ? ' (윤달)' : ''} · 양력 ${fmtDate(n.solar.y, n.solar.m, n.solar.d)}`
      : `${fmtDate(n.solar.y, n.solar.m, n.solar.d)} (양력)`;
    const hourTxt = n.hourBranch === null ? '시간 모름' : E.HOUR_RANGES[n.hourBranch][0];
    const genderTxt = input.gender ? ` · ${input.gender}` : '';
    const lunarTxt = state.cal === 'lunar' ? '' : (n.lunar ? ` · 음력 ${n.lunar.month}월 ${n.lunar.day}일${n.lunar.intercalation ? '(윤)' : ''}` : '');

    const badges = [
      `<span class="badge">${dg.hanja} · ${dg.image}</span>`,
      `<span class="badge soft">일간 강약 ${n.strength}</span>`,
      n.termInfo ? `<span class="badge soft">${n.termInfo.name}(${n.termInfo.month}/${n.termInfo.day}) 이후 출생</span>` : '',
    ].join('');

    const pillarsHtml = n.pillars.map((p, i) => {
      const s = n.stems[i];
      const b = n.branches[i];
      const color = s ? E.ELEM_INFO[s.el].color : 'var(--muted-2)';
      return `
        <div class="pillar ${i === 2 ? 'is-day' : ''}">
          <div class="pillar-label">${p.label}</div>
          ${s ? `
            <div class="pillar-hj"><span style="color:${color}">${s.hj}</span><span style="color:${E.ELEM_INFO[b.el].color}">${b.hj}</span></div>
            <div class="pillar-kr">${s.ch}${b.ch}</div>
            <div class="pillar-elems">
              <span style="color:${E.ELEM_INFO[s.el].color}">${s.el}</span>
              <span style="color:${E.ELEM_INFO[b.el].color}">${b.el}</span>
            </div>
          ` : `<div class="pillar-empty">?</div><div class="pillar-kr">시간 모름</div>`}
        </div>`;
    }).join('');

    const barsHtml = E.ELEMENTS.map((el) => {
      const info = E.ELEM_INFO[el];
      const pct = Math.round(n.ratio[el]);
      return `
        <div class="elem-row">
          <div class="elem-name"><span class="elem-dot" style="background:${info.color}"></span>${el}<span style="color:var(--muted-2);font-size:10px">${info.hanja}</span></div>
          <div class="elem-track"><div class="elem-fill" data-w="${Math.max(pct, 0)}" style="background:linear-gradient(90deg,${info.color},${info.color}cc)"></div></div>
          <div class="elem-pct">${n.counts[el]} · ${pct}%</div>
        </div>`;
    }).join('');

    const verdicts = E.elementVerdicts(n.counts, n.total);
    const strongest = E.strongestElement(n);
    const weakest = E.weakestElement(n);

    const verdictHtml = verdicts.filter((v) => v.state !== '보통').map((v) => `
      <div class="verdict">
        <div class="verdict-top">
          <span class="verdict-el" style="color:${v.color}">${v.el} ${v.hanja}</span>
          <span class="verdict-state ${v.state === '과다' ? 'st-over' : 'st-low'}">${v.state}</span>
          <span class="verdict-keys">${v.keys}</span>
        </div>
        <p>${v.state === '과다' ? (E.ELEM_FORTUNE[v.el] || {}).over || v.text : (E.ELEM_FORTUNE[v.el] || {}).under || v.text}</p>
        <div class="verdict-care">몸 — ${v.care}</div>
      </div>`).join('') || `<div class="verdict"><p>다섯 기운이 고르게 섞여 있어요. 큰 치우침 없이 필요한 힘을 꺼내 쓸 수 있는 구성입니다.</p></div>`;

    const structure = E.structureReading(n);
    const themes = E.coreThemes(n);
    const lucky = E.luckyPoints(n);
    const yf = E.yearFortune(n.dayStem, state.year);

    const summaryHtml = tldrCard([
      {
        label: '타고난 기질',
        value: `${stem}${n.myElement} · ${dg.image}`,
        desc: `${dg.core}. 일간 강약은 ${n.strength}이에요.`,
      },
      {
        label: '강한 기운 · 채울 기운',
        value: `${strongest.el} ${Math.round(strongest.pct)}% · ${weakest.el} ${Math.round(weakest.pct)}%`,
        desc: `${strongest.el} ${strongest.state} — ${strongest.shortOver}<br>${weakest.el} ${weakest.state} — ${weakest.shortFill}`,
      },
      {
        label: `${state.year}년 흐름`,
        value: `${yf.label.replace(/\(.*?\)/, '')} · ${yf.tenGod}`,
        desc: `${yf.keyword} · ${yf.hook}`,
      },
      {
        label: '오늘 바로 해볼 것',
        desc: dg.tip,
      },
    ], `${n.total}글자 기준`);

    const shareBtn = `<div class="actions">
        <button class="btn btn-primary" type="button" id="btnShare">결과 공유하기</button>
        <button class="btn btn-ghost" type="button" id="btnCopy">복사</button>
      </div>`;

    box.innerHTML = `
      ${charHeader(charId)}
      ${summaryHtml}
      ${premiumBar('saju')}
      ${couponBadge()}

      <div class="res-head">
        <h3>사주 원국 <span class="res-head-sub">여덟 글자</span></h3>
        <div class="res-meta">${calTxt}${lunarTxt} · ${hourTxt}${genderTxt}</div>
        <div class="res-badges">${badges}</div>
        <div class="pillars">${pillarsHtml}</div>
        <p class="pillar-note">${E.PILLAR_MEANING.map((m) => `<span>${m}</span>`).join('')}</p>
      </div>

      <div class="sec">
        <div class="sec-head">
          <h3 class="sec-title">이 사주를 한 장으로 읽으면</h3>
          <span class="sec-sub">원국 구조</span>
        </div>
        <div class="read-list">
          ${structure.map((s) => `
            <div class="read-item">
              <div class="read-title">${s.title}</div>
              <p>${s.text}</p>
            </div>`).join('')}
        </div>
        <div class="theme-list">
          ${themes.map((t) => `
            <div class="theme">
              <span class="theme-title">${t.title}</span>
              <p>${t.body}</p>
            </div>`).join('')}
        </div>
      </div>

      <div class="sec">
        <div class="sec-head">
          <h3 class="sec-title">오행의 균형</h3>
          <span class="sec-sub">${n.total}글자 기준</span>
        </div>
        <div class="elem-bars">${barsHtml}</div>
        <p class="sec-line">
          <b style="color:${strongest.color}">${strongest.el}</b> ${Math.round(strongest.pct)}% 가장 강함 ·
          <b style="color:${weakest.color}">${weakest.el}</b> ${Math.round(weakest.pct)}% 가장 약함
        </p>
        <div class="gloss">쉽게 말하면 — ${E.GLOSSARY.오행}</div>
        <div class="verdict-list">${verdictHtml}</div>
      </div>

      <div class="sec">
        <div class="dg-head">
          <div class="dg-symbol">${E.STEMS_H[n.dayStem]}</div>
          <div>
            <div class="dg-title">${stem}${n.myElement} · ${dg.image}</div>
            <div class="dg-sub">일간(나)의 기운 · ${n.strength}</div>
          </div>
        </div>
        <div class="keys">${dg.keys.map((k) => `<span class="key">${k}</span>`).join('')}</div>
        <p class="para">${deep.plain || dg.core}</p>
        <div class="kv">
          ${kvRow('성격', dg.text)}
          ${kvRow('강점', deep.gift || dg.text)}
          ${kvRow('연애', dg.love)}
          ${kvRow('인간관계', deep.trap || dg.caution)}
          ${kvRow('스트레스', deep.stress || '')}
          ${kvRow('잘 맞는 일', deep.fit || dg.work)}
        </div>
        <div class="tip-box"><b>오늘 해볼 것</b><p>${dg.tip}</p></div>
      </div>

      <div class="sec" id="yearZone">${yearZoneHtml(n)}</div>

      <details class="gloss-box">
        <summary>명리 용어 한 번에 보기</summary>
        <div class="gloss-body">
          <p class="gloss-lead">리포트에 나오는 말들을 쉬운 말로 바꾸면 이렇습니다.</p>
          <ul class="gloss-list">
            <li><b>일간</b> 사주에서 "나" — 태어난 날의 천간</li>
            <li><b>신강 / 신약</b> 내 힘이 센 편 / 주변 기운이 센 편</li>
            <li><b>세운 · 월운</b> 그 해에 들어오는 기운 / 그 달에 들어오는 기운</li>
            ${E.TEN_GOD_GLOSS.map(([k, v]) => `<li><b>${k}</b> ${v}</li>`).join('')}
            <li><b>개운</b> 모자란 기운을 색·방향·습관으로 채우는 것</li>
          </ul>
        </div>
      </details>

      <div class="sec">
        <div class="sec-head">
          <h3 class="sec-title">개운 포인트</h3>
          <span class="sec-sub">${lucky.fill.el} ${lucky.fill.pct}% 채우기</span>
        </div>
        <p class="para">${lucky.note}</p>
        <div class="lucky-grid">
          <div class="lucky-item"><span class="lk-label">행운의 색</span><span class="lk-value"><i style="background:${lucky.fill.hex}"></i>${lucky.fill.color}</span></div>
          <div class="lucky-item"><span class="lk-label">방향</span><span class="lk-value">${lucky.fill.direction}</span></div>
          <div class="lucky-item"><span class="lk-label">숫자</span><span class="lk-value">${lucky.fill.number}</span></div>
          <div class="lucky-item"><span class="lk-label">요일</span><span class="lk-value">${lucky.fill.weekday}</span></div>
        </div>
        <div class="lucky-block"><b>추천 루틴</b><p>${lucky.fill.routine}</p></div>
        <div class="lucky-block"><b>곁에 두면 좋은 것</b><p>${lucky.fill.item}</p></div>
        <div class="lucky-block"><b>몸 관리</b><p>${lucky.fill.careTip}</p></div>
        <div class="lucky-block soft"><b>보조 기운 — ${lucky.support.el}(${lucky.support.hanja})</b><p>${lucky.support.el} 기운은 나를 낳아주는 기운(인성)이에요. 지칠 때 ${lucky.support.color} 계열이나 ${lucky.support.direction} 방향을 가까이 두면 회복이 빨라집니다. — ${lucky.support.note}</p></div>
      </div>

      ${reviewStrip(charId)}

      ${ctaCard('saju')}
      ${kakaoBar()}
      ${tossStrip()}

      ${charSwitch(charId)}
      ${shareBtn}
      <p class="fine center">${CONFIG.brand}의 사주 풀이는 재미와 참고를 위한 것입니다. 삶의 결정은 언제나 내 몫이에요.</p>
    `;

    // 바 애니메이션
    requestAnimationFrame(() => {
      $$('#sajuResult .elem-fill').forEach((el) => { el.style.width = el.dataset.w + '%'; });
    });

    bindYearTabs();

    const copyBtn = $('#btnCopy');
    const shareBtnEl = $('#btnShare');
    if (copyBtn) copyBtn.addEventListener('click', () => copyText(shareText(n)));
    if (shareBtnEl) shareBtnEl.addEventListener('click', () => shareTextAction(n));
  }

  function yearZoneHtml(n) {
    const yf = E.yearFortune(n.dayStem, state.year);
    const ff = E.fieldFortune(n, state.year);
    const mf = E.monthlyFlow(n, state.year);
    return `
      <div class="sec-head">
        <h3 class="sec-title">${state.year}년 운세 · 분야별</h3>
        <span class="sec-sub">${yf.label}</span>
      </div>
      <div class="year-tabs">
        <button class="year-tab ${state.year === 2026 ? 'is-on' : ''}" type="button" data-year="2026">2026 병오년<small>${E.yearFortune(n.dayStem, 2026).tenGod}</small></button>
        <button class="year-tab ${state.year === 2027 ? 'is-on' : ''}" type="button" data-year="2027">2027 정미년<small>${E.yearFortune(n.dayStem, 2027).tenGod}</small></button>
      </div>

      <div class="year-sum">
        <div class="res-badges" style="margin:0">
          <span class="badge">${ff.tenGod}</span>
          <span class="badge soft">${ff.keyword}</span>
          <span class="badge soft">${ff.mood}</span>
        </div>
        <p class="year-hook">${ff.headline}</p>
        <p class="year-plain"><b>쉽게 말하면</b> ${ff.plain}</p>
        <p class="year-note">${ff.note.text}</p>
        <p class="year-note soft">${ff.strengthLine}</p>
      </div>

      <div class="field-list">
        ${ff.fields.map((f) => `
          <div class="field-card">
            <div class="field-head">
              <span class="field-icon" aria-hidden="true">${f.icon}</span>
              <span class="field-name">${f.name}</span>
              ${scoreDots(f.score)}
            </div>
            <p class="field-body">${f.body}</p>
            <div class="field-ma">
              <span class="ma"><b>할 것</b> ${f.do}</span>
              <span class="ma warn"><b>피할 것</b> ${f.avoid}</span>
            </div>
          </div>`).join('')}
      </div>

      ${lockTeaser('saju')}
      ${couponEntry()}

      <div class="sec-head sub">
        <h3 class="sec-title">${state.year}년 월별 흐름</h3>
        <span class="sec-sub">절기 기준 · ${mf.short}</span>
      </div>
      <div class="month-summary">${mf.summary}</div>
      <div class="quarter-row">
        ${mf.quarters.map((q) => `<span class="quarter"><b>${q.name}</b> ${q.range} · ${scoreDots(Math.max(1, Math.min(5, Math.round(q.avg))))}</span>`).join('')}
      </div>
      <div class="month-rows">
        ${mf.rows.map((r) => `
          <div class="month-row ${r.tag ? 'is-' + r.tag : ''}">
            <div class="m-top">
              <span class="m-date">${r.start}~${r.end}</span>
              <span class="m-name">${r.monthName} <em>${r.gz}</em> · ${r.god}</span>
              ${r.tag === 'best' ? '<span class="m-tag best">좋은 달</span>' : r.tag === 'caution' ? '<span class="m-tag caution">조심</span>' : ''}
              ${scoreDots(r.score)}
            </div>
            <div class="m-gist">${r.gist}</div>
            <p class="m-detail">${r.detail}</p>
          </div>`).join('')}
      </div>
      <p class="fine">월 경계는 절기(입춘·경칩 등) 기준이라 양력 1일과 다를 수 있어요.</p>
    `;
  }

  function bindYearTabs() {
    $$('#yearZone .year-tab').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.year = +btn.dataset.year;
        const zone = $('#yearZone');
        const y = window.scrollY;
        zone.innerHTML = yearZoneHtml(state.natal);
        bindYearTabs();
        window.scrollTo({ top: y });
      });
    });
  }

  function shareText(n) {
    const input = state.input || {};
    const stem = E.STEMS[n.dayStem];
    const dg = E.DAY_STEM_INFO[stem];
    const ff = E.fieldFortune(n, state.year);
    const mf = E.monthlyFlow(n, state.year);
    const lucky = E.luckyPoints(n);
    const { strongest, weakest } = elemExtremes(E.elementVerdicts(n.counts, n.total));
    return [
      `🌙 ${CONFIG.brand} — 사주 리포트`,
      `${input.name ? input.name + ' 님' : ''} ${fmtDate(n.solar.y, n.solar.m, n.solar.d)}생${n.hourBranch === null ? ' (시간 모름)' : ' ' + E.HOUR_RANGES[n.hourBranch][0]}`,
      '',
      `· 기질 — ${stem}${n.myElement}(${dg.image}) ${dg.core}`,
      `· 기운 — ${strongest.el} ${Math.round(strongest.pct)}% 가장 강함 · ${weakest.el} ${Math.round(weakest.pct)}% 채울 것`,
      `· ${state.year}년 — ${ff.label} ${ff.tenGod}, ${ff.keyword}`,
      ...ff.fields.map((f) => `  ${f.icon} ${f.name} ${f.score}/5 — ${f.do}`),
      `· 월별 — ${mf.summary}`,
      `· 개운 — ${lucky.fill.color} / ${lucky.fill.direction} / ${lucky.fill.number}`,
      `· 오늘 해볼 것 — ${dg.tip}`,
      '',
      `년주 ${n.gz.split(' ')[0]} · 월주 ${n.gz.split(' ')[1]} · 일주 ${n.gz.split(' ')[2]}${n.gz.split(' ')[3] !== '?' ? ' · 시주 ' + n.gz.split(' ')[3] : ''}`,
      '',
      `${CONFIG.brand}에서 무료로 보기`,
    ].join('\n');
  }
  async function copyText(text, okMsg) {
    const done = okMsg || '결과를 복사했어요';
    try {
      await navigator.clipboard.writeText(text);
      toast(done);
    } catch (err) {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      try { document.execCommand('copy'); toast(done); }
      catch (e2) { toast('복사가 안 됐어요. 길게 눌러 복사해 주세요.'); }
      document.body.removeChild(ta);
    }
  }

  async function shareTextAction(n) {
    const text = shareText(n);
    if (navigator.share) {
      try {
        await navigator.share({ title: `${CONFIG.brand} 사주 리포트`, text });
        return;
      } catch (err) { /* 사용자가 취소한 경우 */ }
    } else {
      copyText(text);
    }
  }

  /* ── 서양 점성술 결과 ── */
  function renderAstro() {
    const a = state.astro;
    const n = state.natal;
    if (!a || !n) { go('#/saju'); return; }
    const box = $('#astroResult');
    if (!box) return;
    const z = a.sign;
    const input = state.input || {};
    const who = input.name ? `${input.name} 님` : '당신';

    const summary = tldrCard([
      { label: '태양 별자리', value: `${z.sym} ${z.name}`, desc: `${z.hanja} · ${a.dateRange}생` },
      { label: '원소 · 성질', value: `${a.element} · ${a.modality}`, desc: `${z.elHanja}의 기운, ${a.ruler}의 지배를 받는 자리예요.` },
      { label: '연애 성향', desc: z.love },
      { label: '2027 키워드', value: z.k2027, desc: z.keys[0] },
    ], '태양 별자리 기준');

    box.innerHTML = `
      ${charHeader('byeol')}
      ${summary}
      ${premiumBar('astro')}
      ${couponBadge()}

      <div class="sign-card">
        <span class="sign-symbol" aria-hidden="true">${z.sym}</span>
        <div>
          <div class="sign-name">${z.name}</div>
          <div class="sign-meta">${n.solar.y}년 ${n.solar.m}월 ${n.solar.d}일생 · ${a.dateRange}</div>
        </div>
      </div>

      <div class="astro-grid">
        <div class="astro-cell"><div class="ac-label">원소</div><div class="ac-value">${a.element} ${z.elHanja}</div></div>
        <div class="astro-cell"><div class="ac-label">성질</div><div class="ac-value">${a.modality}</div></div>
        <div class="astro-cell"><div class="ac-label">지배 행성</div><div class="ac-value">${a.ruler}</div></div>
        <div class="astro-cell"><div class="ac-label">올해 키워드</div><div class="ac-value">${z.k2027}</div></div>
      </div>

      <div class="sec">
        <div class="sec-head">
          <h3 class="sec-title">${z.name}가 말하는 나</h3>
          <span class="sec-sub">성향</span>
        </div>
        <div class="read-list">
          <div class="read-item"><div class="read-title">기본 성향</div><p>${z.core}</p></div>
          <div class="read-item"><div class="read-title">타고난 강점</div><p>${z.gift}</p></div>
          <div class="read-item"><div class="read-title">조심할 그림자</div><p>${z.shadow}</p></div>
        </div>
      </div>

      <div class="sec">
        <div class="sec-head">
          <h3 class="sec-title">원소와 균형</h3>
          <span class="sec-sub">${a.element} · ${a.modality}</span>
        </div>
        <p class="para">${a.elementText}</p>
        <p class="para">${a.modalityText}</p>
        <div class="kv">
          ${kvRow('돈·일', z.money)}
          ${kvRow('일하는 방식', z.work)}
        </div>
      </div>

      <div class="sec">
        <div class="sec-head">
          <h3 class="sec-title">연애 성향</h3>
          <span class="sec-sub">${who}의 사랑</span>
        </div>
        <div class="kv">
          ${kvRow('사랑할 때', z.love)}
          ${kvRow('끌리는 사람', z.attract)}
          ${kvRow('반복하는 패턴', z.pattern)}
          ${kvRow('잘 통하는 사람', `${a.matchEl} 원소의 사람 — ${a.matchText}`)}
          ${kvRow('부딪히기 쉬운 사람', `${a.clashEl} 원소의 사람 — ${a.clashText}`)}
        </div>
        <div class="tip-box"><b>별의 서기가 건네는 한마디</b><p>${z.pattern.split('.')[0]}. 이 한 가지만 바꿔도 관계가 훨씬 편해져요.</p></div>
      </div>

      <div class="sec">
        <div class="sec-head">
          <h3 class="sec-title">2027 정미년 핵심 키워드</h3>
          <span class="sec-sub">${z.k2027}</span>
        </div>
        <p class="para">${z.y2027}</p>
        <div class="key-2027">
          ${z.keys.map((k, i) => `<div class="key-item"><span class="ki-no">0${i + 1}</span><span class="ki-text">${k}</span></div>`).join('')}
        </div>
      </div>

      ${reviewStrip('byeol')}

      ${lockTeaser('astro')}
      ${couponEntry()}

      ${ctaCard('astro')}
      ${kakaoBar()}
      ${tossStrip()}

      <p class="fine center">${a.note}</p>
      ${charSwitch('byeol')}
      <p class="fine center">별자리 풀이는 재미와 참고를 위한 것입니다. 결정은 언제나 내 몫이에요.</p>
    `;
  }

  /* ── 자미두수 결과 ── */
  function zwStarLine(stars) {
    return stars.map((s) => `${s.name}(${s.hanja})`).join(' · ');
  }

  function zwStarText(stars, field) {
    return stars.map((s) => E.ZW_STARS[s.name][field]).join('<br>');
  }

  const PALACE_HINT = {
    명궁: '나의 중심', 형제궁: '형제·동료', 부처궁: '배우자·연인', 자녀궁: '자녀·아랫사람',
    재백궁: '돈과 버는 방식', 질액궁: '건강·체력', 천이궁: '이동·바깥 활동', 노복궁: '친구·사람',
    관록궁: '일과 직업', 전택궁: '집·재산', 복덕궁: '취미·마음', 부모궁: '부모·윗사람',
  };

  function zwPalaceRows(z) {
    const ORDER = ['명궁', '형제궁', '부처궁', '자녀궁', '재백궁', '질액궁', '천이궁', '노복궁', '관록궁', '전택궁', '복덕궁', '부모궁'];
    return ORDER.map((nm) => {
      const p = z.palaces.find((x) => x.name === nm);
      if (!p) return '';
      const stars = p.stars.length ? p.stars.map((s) => s.name).join('·') : '무주성';
      const key = p.stars.length ? E.ZW_STARS[p.stars[0].name].key : '맞은편 궁';
      return `<div class="palace-mini ${p.isMing ? 'is-ming' : ''}">
        <div class="pm-top"><span class="pm-name">${p.name}</span><span class="pm-stars">${stars}</span></div>
        <div class="pm-hint">${PALACE_HINT[p.name]} · ${key}</div>
      </div>`;
    }).join('');
  }

  function renderZiwei() {
    const z = state.ziwei;
    const n = state.natal;
    if (!z || !n) { go('#/saju'); return; }
    const box = $('#ziweiResult');
    if (!box) return;
    const input = state.input || {};
    const who = input.name ? `${input.name} 님` : '당신';

    const mingName = z.ming.stars.length ? z.ming.stars[0].name : '무주성';
    const mingKey = z.ming.stars.length ? E.ZW_STARS[z.ming.stars[0].name].key : '맞은편 궁으로 읽기';
    const areaMap = { 5: 'a', 6: 'b', 7: 'c', 8: 'd', 4: 'e', 9: 'f', 3: 'g', 10: 'h', 2: 'i', 1: 'j', 0: 'k', 11: 'l' };
    const mainStars = ['자미', '천부', '태양', '태음'];

    const cells = z.palaces.map((p) => `
      <div class="zw-cell ${p.isMing ? 'is-ming' : ''} ${p.isShen ? 'is-shen' : ''}" style="grid-area:${areaMap[p.index]}">
        <div class="zc-top"><span class="zc-name">${p.name}</span><span class="zc-branch">${p.branchHanja}</span></div>
        <div class="zc-stars">
          ${p.stars.length
            ? p.stars.map((s) => `<span class="zc-star ${mainStars.indexOf(s.name) !== -1 ? 'is-main' : ''}">${s.name}</span>`).join('')
            : '<span class="zc-star" style="background:transparent;color:#7f7668">주성 없음</span>'}
        </div>
      </div>`).join('');

    const daeNow = z.daeun.find((d) => z.age >= d.ageStart && z.age <= d.ageEnd);

    const summary = tldrCard([
      { label: '명궁 주성', value: `${mingName}${z.ming.stars.length ? `(${z.ming.stars[0].hanja})` : ''}`, desc: `명궁은 ${z.ming.palace.branch}(${z.ming.palace.branchHanja}) 자리 — ${mingKey}` },
      { label: '오행국', value: z.bureau.name, desc: z.bureau.text },
      { label: '부처궁', value: z.spouse.stars.length ? zwStarLine(z.spouse.stars) : '무주성', desc: z.spouse.stars.length ? E.ZW_STARS[z.spouse.stars[0].name].key : '맞은편 궁의 주성으로 읽어요' },
      { label: '지금 대운', value: `${z.daePalace.name}${daeNow ? ` (${daeNow.ageStart}~${daeNow.ageEnd}세)` : ''}`, desc: `${z.daePalace.stars.length ? zwStarLine(z.daePalace.stars) : '무주성'} 흐름` },
    ], `음력 ${z.lunar.m}월 ${z.lunar.d}일 · ${z.hourName}`);

    box.innerHTML = `
      ${charHeader('jami')}
      ${summary}
      ${premiumBar('ziwei')}
      ${couponBadge()}

      <div class="sec" style="margin-top:0">
        <div class="sec-head">
          <h3 class="sec-title">열두 궁 방격</h3>
          <span class="sec-sub">${z.yearGz}년 · ${z.bureau.name}</span>
        </div>
        <div class="zw-chart">
          ${cells}
          <div class="zw-center">
            <div class="zc-ming">${mingName} 명궁</div>
            <div class="zc-sub">${z.bureau.name} · ${z.mingStemBranch}</div>
            <div class="zc-lunar">음력 ${z.lunar.m}월 ${z.lunar.d}일 ${z.hourName}</div>
          </div>
        </div>
        <p class="fine">금박 테두리는 명궁, 붉은 테두리는 신궁이에요. 칸의 한자는 그 자리의 지지(자·축·인…)입니다.</p>
      </div>

      <div class="sec">
        <div class="sec-head">
          <h3 class="sec-title">명궁 — 타고난 중심</h3>
          <span class="sec-sub">${z.ming.palace.stem}${z.ming.palace.branch} 자리</span>
        </div>
        <div class="palace-card">
          <div class="pc-head"><span class="pc-name">명궁</span><span class="pc-stars">${z.ming.stars.length ? zwStarLine(z.ming.stars) : '무주성'}</span></div>
          <div class="pc-body">${z.ming.stars.length ? zwStarText(z.ming.stars, 'self') : `명궁에 주성이 없어 맞은편 ${z.ming.oppName}의 주성(${zwStarLine(z.ming.stars)})으로 함께 읽어요.<br>${zwStarText(z.ming.stars, 'self')}`}</div>
          ${z.ming.fromOpposite ? `<div class="pc-note">맞은편 ${z.ming.oppName}의 기운을 빌려 읽었어요.</div>` : ''}
        </div>
        <div class="palace-card">
          <div class="pc-head"><span class="pc-name">부처궁 — 인연과 배우자</span><span class="pc-stars">${z.spouse.stars.length ? zwStarLine(z.spouse.stars) : '무주성'}</span></div>
          <div class="pc-body">${z.spouse.stars.length ? zwStarText(z.spouse.stars, 'love') : `부처궁에 주성이 없어 맞은편 ${z.spouse.oppName}로 읽어요.<br>${zwStarText(z.spouse.stars, 'love')}`}</div>
          ${z.spouse.fromOpposite ? `<div class="pc-note">맞은편 ${z.spouse.oppName}의 주성으로 읽었어요.</div>` : ''}
        </div>
        <div class="palace-card">
          <div class="pc-head"><span class="pc-name">재백궁 — 돈과 버는 방식</span><span class="pc-stars">${z.wealth.stars.length ? zwStarLine(z.wealth.stars) : '무주성'}</span></div>
          <div class="pc-body">${z.wealth.stars.length ? zwStarText(z.wealth.stars, 'money') : `재백궁에 주성이 없어 맞은편 ${z.wealth.oppName}로 읽어요.<br>${zwStarText(z.wealth.stars, 'money')}`}</div>
          ${z.wealth.fromOpposite ? `<div class="pc-note">맞은편 ${z.wealth.oppName}의 주성으로 읽었어요.</div>` : ''}
        </div>
        <div class="tip-box"><b>자미 현인의 한마디</b><p>${z.ming.stars.length ? E.ZW_STARS[z.ming.stars[0].name].advice : '빈 궁은 비어 있는 게 아니라, 맞은편에서 채워 오는 자리예요.'}</p></div>
      </div>

      <div class="sec">
        <div class="sec-head">
          <h3 class="sec-title">열두 궁 한 줄 풀이</h3>
          <span class="sec-sub">명궁부터 逆순서</span>
        </div>
        <div class="palace-mini-grid">${zwPalaceRows(z)}</div>
      </div>

      <div class="sec">
        <div class="sec-head">
          <h3 class="sec-title">10년 대운</h3>
          <span class="sec-sub">${z.daeForward ? '순행' : '역행'} · ${z.bureau.n}세 시작</span>
        </div>
        <p class="para">${who}은 ${z.age}세, 지금은 <b>${z.daePalace.name}</b>${daeNow ? `(${daeNow.ageStart}~${daeNow.ageEnd}세)` : ''} 흐름 위에 있어요. ${z.daePalace.stars.length ? `${zwStarLine(z.daePalace.stars)}의 기운이 이 10년을 이끌어요.` : '주성이 없는 대운이라 맞은편 궁의 기운을 함께 봐요.'}</p>
        <div class="daeun-row">
          ${z.daeun.map((d) => `<div class="daeun-cell ${daeNow && daeNow.ageStart === d.ageStart ? 'is-now' : ''}">
            <div class="dc-age">${d.ageStart}~${d.ageEnd}세</div>
            <div class="dc-name">${d.palace}</div>
            <div class="dc-star">${d.stars.length ? d.stars.join('·') : '무주성'}</div>
          </div>`).join('')}
        </div>
        <p class="fine">${z.genderKnown ? '' : '성별을 선택하지 않아 순행 기준으로 계산했어요. '}${z.hourKnown ? '' : '태어난 시간을 몰라 정오(오시) 기준으로 계산했어요. 시간을 알면 명궁이 달라질 수 있어요.'}</p>
      </div>

      ${reviewStrip('jami')}

      ${lockTeaser('ziwei')}
      ${couponEntry()}

      ${ctaCard('ziwei')}
      ${kakaoBar()}
      ${tossStrip()}

      ${charSwitch('jami')}
      <p class="fine center">자미두수 풀이는 재미와 참고를 위한 것입니다. 결정은 언제나 내 몫이에요.</p>
    `;
  }

  /* ── 베딕 점성술 결과 ── */
  const VD_AREA = { 0: 'p2', 1: 'p3', 2: 'p4', 3: 'p6', 4: 'p8', 5: 'p12', 6: 'p11', 7: 'p10', 8: 'p9', 9: 'p7', 10: 'p5', 11: 'p1' };

  function vdChartHtml(c) {
    const cells = c.houses.map((h) => {
      const sIdx = h.signIdx;
      const ps = c.grahas.filter((g) => g.signIdx === sIdx);
      return `<div class="vd-cell ${h.no === 1 ? 'is-asc' : ''}" style="grid-area:${VD_AREA[sIdx]}">
        <div class="vc-top"><span class="vc-house">${h.no}</span><span class="vc-sign">${E.VD_SIGN[sIdx].short}</span></div>
        <div class="vc-planets">${ps.length
          ? ps.map((g) => `<span class="vc-chip${g.key === '라후' || g.key === '케투' ? ' is-node' : ''}">${g.key}</span>`).join('')
          : '<span class="vc-none">·</span>'}</div>
      </div>`;
    }).join('');
    return `<div class="vd-chart">${cells}
      <div class="vd-center">
        <div class="vdc-sign">${c.asc.sign.ko}</div>
        <div class="vdc-deg">${c.asc.deg.toFixed(1)}°</div>
        <div class="vdc-label">라그나 · 1하우스</div>
        <div class="vdc-sub">라히리 ${c.ayanamsa.toFixed(2)}°</div>
      </div>
    </div>`;
  }

  function vdPlanetRows(c) {
    return c.grahas.map((g) => `<div class="vd-prow">
      <span class="vp-name${g.dignity && g.dignity.indexOf('쇠약') !== -1 ? ' is-weak' : ''}">${g.key}</span>
      <span class="vp-sign">${g.sign} <em>${g.deg.toFixed(1)}°</em></span>
      <span class="vp-house">${g.house}H</span>
      <span class="vp-nak">${g.nak.ko} <b>${g.pada}</b></span>
      <span class="vp-retro${g.retro ? '' : ' is-off'}">${g.retro ? '역' : '·'}</span>
    </div>`).join('');
  }

  function renderVedic() {
    const c = state.vedic;
    const r = state.vedicReading;
    const n = state.natal;
    if (!c || !r || !n) { go('#/saju'); return; }
    const box = $('#vedicResult');
    if (!box) return;
    const input = state.input || {};
    const who = input.name ? `${input.name} 님` : '당신';
    const asc = c.asc;
    const moon = c.moon;
    const nk = c.nak;
    const cur = c.cur;
    const dash = c.dashas;

    const summary = tldrCard([
      { label: '라그나 (상승궁)', value: `${asc.sign.ko} ${asc.deg.toFixed(1)}°`, desc: `${r.lagna.key} — ${r.lagna.self.split('.')[0]}.` },
      { label: '찬드라 라시 (달)', value: `${moon.sign} ${moon.deg.toFixed(1)}°`, desc: `속마음은 ${moon.sign}의 결로 움직여요. ${r.moon.split('.')[0]}.` },
      { label: '나크샤트라', value: `${nk.info.ko} ${nk.pada}파다`, desc: `${nk.info.sa} · 지배행성 ${nk.info.lord} — ${r.nak.key}` },
      { label: '지금 다샤', value: `${cur.md.lord}${cur.ad ? ' · ' + cur.ad.lord : ''}`, desc: `${r.dasha.key} 안에서 ${cur.ad ? cur.ad.lord : cur.md.lord} 안타르다샤가 돌고 있어요.` },
    ], `${c.place.name} · ${c.timeNote}`);

    const dashaRows = dash.list.map((d, i) => {
      const on = d === cur.md;
      const start = i === 0 ? '출생' : E.vdYMD(d.startJd).slice(0, 7);
      return `<div class="vd-dash-cell${on ? ' is-now' : ''}">
        <div class="dc-lord">${d.lord}</div>
        <div class="dc-when">${start}<br>~ ${E.vdYMD(d.endJd).slice(0, 7)}</div>
        <div class="dc-key">${d.years}년 · ${E.VD_DASHA_TEXT[d.lord].key.split(' ')[0]}</div>
      </div>`;
    }).join('');

    const adRows = (cur.md.ads || []).map((a) => {
      const on = cur.ad && a.lord === cur.ad.lord && a.startJd === cur.ad.startJd;
      return `<div class="vd-ad-row${on ? ' is-now' : ''}">
        <span class="va-lord">${a.lord}</span>
        <span class="va-when">${E.vdYMD(a.startJd)} ~ ${E.vdYMD(a.endJd)}</span>
        <span class="va-key">${E.VD_DASHA_TEXT[a.lord].key}</span>
      </div>`;
    }).join('');

    const y27 = r.y2027;

    box.innerHTML = `
      ${charHeader('vedic')}
      ${summary}
      ${premiumBar('vedic')}
      ${couponBadge()}

      <div class="sec" style="margin-top:0">
        <div class="sec-head">
          <h3 class="sec-title">항성(니라야나) 차트</h3>
          <span class="sec-sub">${cur.md.lord} 마하다샤</span>
        </div>
        ${vdChartHtml(c)}
        <p class="fine">남인도식 고정 배치예요. 칸 위 숫자는 라그나 기준 하우스, 금색 테두리가 라그나(1하우스)예요. 별자리는 열대 황도가 아니라 <b>항성 황도</b>라 서양 점성술보다 한 칸쯤 앞당겨 보여요.</p>
      </div>

      <div class="sec">
        <div class="sec-head">
          <h3 class="sec-title">라그나 — 타고난 그릇</h3>
          <span class="sec-sub">${asc.sign.ko} ${asc.deg.toFixed(1)}°</span>
        </div>
        <div class="read-list">
          <div class="read-item"><div class="read-title">첫인상과 기질</div><p>${r.lagna.self}</p></div>
          <div class="read-item"><div class="read-title">인생의 방향</div><p>${r.lagna.path}</p></div>
          <div class="read-item"><div class="read-title">라그나의 나크샤트라</div><p>${E.VD_NAK_TEXT[asc.nak.idx].key} — ${E.VD_NAK_TEXT[asc.nak.idx].self}</p></div>
        </div>
      </div>

      <div class="sec">
        <div class="sec-head">
          <h3 class="sec-title">찬드라 라시 — 속마음의 달</h3>
          <span class="sec-sub">${moon.sign} ${moon.deg.toFixed(1)}°</span>
        </div>
        <p class="para">${r.moon}</p>
        <div class="vd-nak">
          <div class="vn-top">
            <span class="vn-name">${nk.info.ko} <em>${nk.info.sa}</em></span>
            <span class="vn-pada">${nk.pada}파다 · ${nk.info.lord}</span>
          </div>
          <div class="vn-key">${r.nak.key}</div>
          <div class="vn-body">
            <p>${r.nak.self}</p>
            <p><b>연애</b> ${r.nak.love}</p>
            <p><b>재물</b> ${r.nak.money}</p>
          </div>
          <div class="vn-foot">달의 나밤샤(D9)는 ${E.VD_SIGN[moon.navamsa].ko} — 감정과 인연이 더 깊어질 때 드러나는 결이에요.</div>
        </div>
      </div>

      <div class="sec">
        <div class="sec-head">
          <h3 class="sec-title">9행성 배치</h3>
          <span class="sec-sub">${c.houses[0].sign} 라그나</span>
        </div>
        <div class="vd-planets">
          <div class="vd-prow is-head">
            <span class="vp-name">행성</span><span class="vp-sign">별자리</span><span class="vp-house">하우스</span><span class="vp-nak">나크샤트라</span><span class="vp-retro">역</span>
          </div>
          ${vdPlanetRows(c)}
        </div>
        <div class="vd-points">
          ${c.points.map((p) => `<p>${p}</p>`).join('')}
        </div>
      </div>

      <div class="sec">
        <div class="sec-head">
          <h3 class="sec-title">연애 · 인연</h3>
          <span class="sec-sub">배우자 자리 · 7하우스</span>
        </div>
        <div class="kv">
          ${kvRow('7하우스', r.love.house)}
          ${kvRow('끌리는 상대', r.love.style)}
          ${kvRow('인연 자리', r.love.lord)}
          ${kvRow('금성', r.love.venus)}
        </div>
        <div class="tip-box"><b>베다의 점성술사가 건네는 한마디</b><p>${r.dasha.love}</p></div>
      </div>

      <div class="sec">
        <div class="sec-head">
          <h3 class="sec-title">재물 · 일</h3>
          <span class="sec-sub">2 · 11하우스</span>
        </div>
        <div class="kv">
          ${kvRow('2하우스', r.money.house2)}
          ${kvRow('11하우스', r.money.house11)}
          ${kvRow('목성', r.money.jup)}
        </div>
      </div>

      <div class="sec">
        <div class="sec-head">
          <h3 class="sec-title">빔쇼타리 다샤</h3>
          <span class="sec-sub">${dash.firstLord}부터 · 달의 나크샤트라 기준</span>
        </div>
        <p class="para">${who}은 지금 <b>${cur.md.lord} 마하다샤</b>${cur.ad ? ` · <b>${cur.ad.lord} 안타르다샤</b>` : ''} 위에 있어요. ${r.dasha.theme}</p>
        <div class="vd-dash-row">${dashaRows}</div>
        <p class="fine">달이 놓인 나크샤트라의 지배행성 <b>${dash.firstLord}</b> 다샤가 ${dash.balance.toFixed(2)}년 남은 상태로 태어났어요. 거기서부터 120년 주기를 이어 계산했고, 첫 칸은 출생 시점이에요.</p>
      </div>

      <div class="sec">
        <div class="sec-head">
          <h3 class="sec-title">지금 이 다샤의 결</h3>
          <span class="sec-sub">${cur.md.lord} · ${cur.ad ? cur.ad.lord : '—'}</span>
        </div>
        <div class="kv">
          ${kvRow('큰 흐름', '<b>' + r.dasha.key + '</b> — ' + r.dasha.theme)}
          ${kvRow('연애', r.dasha.love)}
          ${kvRow('재물', r.dasha.money)}
          ${kvRow('안타르다샤', '<b>' + r.sub.key + '</b> — ' + r.sub.theme)}
          ${kvRow('그 안의 결', r.sub.love + ' ' + r.sub.money)}
        </div>
        <div class="vd-ad-list">
          <div class="vd-ad-head">${cur.md.lord} 마하다샤 안의 안타르다샤</div>
          ${adRows}
        </div>
        <div class="tip-box"><b>한마디</b><p>${r.dasha.advice}</p></div>
      </div>

      <div class="sec">
        <div class="sec-head">
          <h3 class="sec-title">2027년 정미년 흐름</h3>
          <span class="sec-sub">${y27.main}</span>
        </div>
        <p class="para">${y27.mdTheme}</p>
        <p class="para"><b>${y27.adKey}</b> — ${y27.adTheme}</p>
        <div class="vd-seg">${y27.segs.map((s) => `<div class="vs-row">${s}</div>`).join('')}</div>
        <div class="kv">
          ${kvRow('연애', y27.love)}
          ${kvRow('재물', y27.money)}
          ${kvRow('목성 이동', y27.jup)}
          ${kvRow('토성 이동', y27.sat)}
          ${kvRow('사데 사티', y27.sade)}
        </div>
      </div>

      ${reviewStrip('vedic')}

      ${lockTeaser('vedic')}
      ${couponEntry()}

      ${ctaCard('vedic')}
      ${kakaoBar()}
      ${tossStrip()}

      <p class="fine">${c.place.name}(위도 ${c.place.lat.toFixed(2)}, 경도 ${c.place.lon.toFixed(2)}) · ${c.timeNote} · 라히리 아야남샤 ${c.ayanamsa.toFixed(2)}° 기준으로 계산했어요. 서머타임은 반영하지 않아요.</p>
      ${charSwitch('vedic')}
      <p class="fine center">베딕 풀이는 재미와 참고를 위한 것입니다. 결정은 언제나 내 몫이에요.</p>
    `;
  }

  /* ── 타로 ── */
  function renderTopics() {
    const grid = $('#topicGrid');
    const syms = { love: '♡', reunion: '⧗', money: '◈', today: '☀' };
    grid.innerHTML = Object.values(E.TOPICS).map((t) => `
      <button class="topic-card" type="button" data-topic="${t.key}">
        <span class="topic-sym">${syms[t.key] || '✦'}</span>
        <span class="topic-title">${t.title}</span>
        <span class="topic-desc">${t.desc}</span>
      </button>`).join('');
    grid.onclick = (e) => {
      const btn = e.target.closest('[data-topic]');
      if (!btn) return;
      startReading(btn.dataset.topic);
    };
  }

  function startReading(topicKey) {
    state.topic = topicKey;
    state.picks = [];
    state.deck = shuffleDeck();
    $('#read-topic').textContent = E.TOPICS[topicKey].title;
    $('#readTitle').textContent = '카드 세 장을 골라주세요';
    $('#tarotResult').innerHTML = '';
    document.querySelector('.deck-stage').classList.remove('is-done');
    document.querySelector('.deck-actions').hidden = false;
    updateSticky('tarot-read');
    go('#/tarot/read');
    buildDeck();
    updatePickUI();
  }

  function shuffleDeck() {
    const arr = E.TAROT.map((c) => c.n);
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
  }

  function buildDeck() {
    const deck = $('#deck');
    deck.innerHTML = '';
    const cols = 6;
    state.deck.forEach((cardN, i) => {
      const col = i % cols;
      const row = Math.floor(i / cols);
      const tilt = (col % 2 === 0 ? -1 : 1) * 1.4;
      const lift = 0;
      const card = document.createElement('button');
      card.type = 'button';
      card.className = 'tcard';
      card.dataset.idx = String(i);
      card.setAttribute('aria-label', '카드 ' + (i + 1));
      card.style.transformOrigin = '50% 50%';
      card.style.transform = `rotate(${tilt}deg) translateY(${lift}px)`;
      card.style.zIndex = String(30 - row * 6 + col);
      deck.appendChild(card);
    });
    // 그리드 배치 (6열)
    const size = { w: 52, h: 80, gapX: 8, gapY: 9 };
    const totalW = cols * size.w + (cols - 1) * size.gapX;
    deck.style.width = totalW + 'px';
    deck.style.left = '50%';
    deck.style.marginLeft = (-totalW / 2) + 'px';
    deck.style.bottom = 'auto';
    deck.style.top = '0px';
    const rows = Math.ceil(state.deck.length / cols);
    const stage = deck.parentElement;
    stage.style.height = (rows * (size.h + size.gapY) - size.gapY) + 'px';
    $$('.tcard', deck).forEach((card, i) => {
      const col = i % cols;
      const row = Math.floor(i / cols);
      card.style.left = (col * (size.w + size.gapX)) + 'px';
      card.style.top = (row * (size.h + size.gapY)) + 'px';
      card.style.bottom = 'auto';
      card.style.width = size.w + 'px';
      card.style.height = size.h + 'px';
    });
    deck.onclick = (e) => {
      const btn = e.target.closest('.tcard');
      if (btn) pickCard(+btn.dataset.idx, btn);
    };
  }

  function pickCard(idx, el) {
    if (state.picks.length >= 3) return;
    if (state.picks.some((p) => p.deckIdx === idx)) return;
    const cardN = state.deck[idx];
    const reversed = Math.random() < 0.35;
    state.picks.push({ deckIdx: idx, cardN, reversed });
    el.classList.add('is-picked');
    updatePickUI();
    if (state.picks.length === 3) {
      setTimeout(() => {
        renderTarotResult();
        document.querySelector('.deck-stage').classList.add('is-done');
        document.querySelector('.deck-actions').hidden = true;
        $('#readTitle').textContent = '카드가 말하는 것';
        updateSticky('tarot-read');
        setTimeout(() => window.scrollTo({ top: 0, behavior: 'smooth' }), 480);
      }, 560);
    }
  }

  function updatePickUI() {
    const picked = state.picks;
    $('#pickNum').textContent = String(picked.length);
    const hints = ['첫 번째 카드를 골라주세요', '두 번째 카드를 골라주세요', '마지막 카드를 골라주세요', '해석을 보고 있어요'];
    $('#pickHint').textContent = picked.length === 3 ? '세 장의 해석이 나왔어요' : hints[picked.length];

    const row = $('#pickedRow');
    const cards = picked.map((p) => E.TAROT.find((c) => c.n === p.cardN));
    let html = '';
    for (let i = 0; i < 3; i++) {
      if (cards[i]) {
        const c = cards[i];
        html += `
          <div class="picked-slot filled">
            <div class="fcard ${picked[i].reversed ? 'rev' : ''}">
              <span class="fcard-sym">${c.symbol}</span>
              <span class="fcard-roman">${c.roman}</span>
              <span class="fcard-name">${c.name}</span>
            </div>
          </div>`;
      } else {
        html += `<div class="picked-slot">${['1번', '2번', '3번'][i]}</div>`;
      }
    }
    row.innerHTML = html;
  }

  function renderTarotResult() {
    const topic = E.TOPICS[state.topic];
    const reading = E.tarotDeepReading(state.topic, state.picks.map((p) => ({
      card: E.TAROT.find((c) => c.n === p.cardN),
      deckIndex: p.cardN,
      reversed: p.reversed,
    })));

    const cardsHtml = reading.cards.map((c, i) => `
      <div class="reading-card" style="animation-delay:${i * 0.1}s">
        <div class="rc-top">
          <span class="rc-no">${i + 1}</span>
          <div>
            <div class="rc-pos">${c.position}</div>
            <div class="rc-name">${c.card.name}${c.reversed ? '<span class="rev">역방향</span>' : ''}</div>
          </div>
        </div>
        <div class="rc-keys">${c.card.keys.map((k) => `<span>${k}</span>`).join('')}</div>
        <p class="rc-scene">${c.scene}</p>
        <p class="rc-text">${c.story || c.meaning}</p>
        <p class="rc-mind"><b>숨은 마음</b> ${c.mind}</p>
        <div class="kv">
          ${c.rows.map((r) => kvRow(r.label, r.text)).join('')}
        </div>
        <div class="rc-advice"><b>할 것</b><span>${c.card.advice}</span></div>
      </div>`).join('');

    const summaryHtml = tldrCard([
      { label: '핵심 결론', desc: reading.headline },
      { label: '흐름', value: `<span class="flow-tag ${reading.flow.tone}">${reading.flow.label}</span>`, desc: reading.flow.note },
      { label: '지금 할 것', desc: reading.doText },
      { label: '피할 것', desc: reading.avoidText },
    ], topic.summaryTitle);

    $('#tarotResult').innerHTML = `
      <div class="reading">
        ${summaryHtml}
        ${premiumBar('tarot')}
        ${couponBadge()}

        ${cardsHtml}

        <div class="sec">
          <div class="sec-head">
            <h3 class="sec-title">세 장을 겹쳐 읽으면</h3>
            <span class="sec-sub">종합 리딩</span>
          </div>
          <div class="read-list">
            ${reading.paras.map((p) => `<p class="para">${p}</p>`).join('')}
          </div>
          <div class="gloss">${reading.mirror}</div>
        </div>

        ${lockTeaser('tarot')}
        ${couponEntry()}

        <div class="sec action-box">
          <div class="sec-head">
            <h3 class="sec-title">오늘 바로 해볼 한 가지</h3>
            <span class="sec-sub">${topic.title}</span>
          </div>
          <p class="action-text">${reading.action}</p>
          <div class="tip-box"><b>이번 주에 하나 더</b><p>${reading.actionExtra}</p></div>
        </div>

        ${ctaCard('tarot')}
        ${kakaoBar()}
        ${tossStrip()}

        <div class="actions">
          <button class="btn btn-ghost" type="button" id="btnRetry">다시 뽑기</button>
          <button class="btn btn-primary" type="button" id="btnShareTarot">결과 복사</button>
        </div>
        <p class="fine center">카드는 정답이 아니라 지금의 나를 비추는 거울이에요.</p>
      </div>`;

    $('#btnRetry').addEventListener('click', () => startReading(state.topic));
    $('#btnShareTarot').addEventListener('click', () => {
      const t = [
        `🌙 ${CONFIG.brand} — ${topic.title} 타로`,
        '',
        `· 결론 — ${reading.headline}`,
        `· 흐름 — ${reading.flow.label}`,
        `· 할 것 — ${reading.doText}`,
        `· 피할 것 — ${reading.avoidText}`,
        '',
        ...reading.cards.map((c, i) => `${i + 1}. ${c.position} — ${c.card.name}${c.reversed ? ' (역)' : ''}: ${c.card.advice}`),
        '',
        `오늘 해볼 것 — ${reading.action}`,
      ].join('\n');
      copyText(t);
    });
  }

  /* ══════════ 체험단 무료 쿠폰 화면 (#/coupon) ══════════ */
  function escHtml(s) {
    return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  const REPORT_NUM = ['①', '②', '③', '④'];
  function reportNum(r) {
    const i = REPORT_NUM.indexOf(r && r.no);
    return i >= 0 ? String(i + 1) : String((r && r.no) || '');
  }

  function couponReportCard(r, unlocked) {
    const href = unlocked ? '#/report/' + r.id : CONFIG.littly;
    const attrs = unlocked ? '' : ' target="_blank" rel="noopener noreferrer"';
    return `<a class="cr-card ${unlocked ? 'is-open' : 'is-lock'}" href="${href}"${attrs} data-report-card="${r.id}">
      <span class="cr-no">${reportNum(r)}</span>
      <span class="cr-body">
        <span class="cr-top"><b class="cr-name">${r.name}</b><span class="cr-price">${PRICE_LABEL(r.price)}</span></span>
        <span class="cr-full">${r.full}</span>
        <span class="cr-line">${r.line}</span>
        <span class="cr-state">${unlocked ? '✦ 무료로 열림 · 바로 보기 →' : '🔒 이용권 1종에 미포함 · 리틀리에서 보기 ↗'}</span>
      </span>
    </a>`;
  }

  function couponErrorText(reason) {
    if (reason === 'empty') return '쿠폰 코드를 입력해 주세요.';
    return '일치하는 쿠폰 코드를 찾지 못했어요. 코드를 한 글자씩 다시 확인해 주세요. (예: W1-ABCD / W4-ABCD)';
  }

  function renderCoupon() {
    const box = $('#couponBody');
    if (!box) return;
    const W = window.WolhaCoupon;
    if (!W) { box.innerHTML = '<p class="para">쿠폰 모듈을 불러오지 못했어요. 페이지를 새로고침해 주세요.</p>'; return; }
    const c = state.coupon;
    let html = '';

    /* W1 코드 확인 → 1종 선택 대기 */
    if (!c && couponPending && couponPending.tier === 'w1') {
      html += `<div class="coupon-applied">
        <div class="ca-top"><span class="ca-ico">🎟️</span><div><b>코드 확인 완료!</b><em>기본 1종 무료 이용권 — 원하는 리포트 1종을 골라 주세요</em></div></div>
      </div>`;
      html += `<div class="coupon-choose">
        <p class="cc-title">어떤 리포트를 무료로 열어드릴까요?</p>
        <p class="cc-sub">코드 1개당 1종을 고를 수 있어요. 선택한 뒤에는 바꿀 수 없어요.</p>
        <div class="cc-list">${W.REPORTS.map((r) => `
          <button class="cc-item" type="button" data-choose="${r.id}" aria-pressed="false">
            <span class="cc-no">${reportNum(r)}</span>
            <span class="cc-body"><b>${r.name}</b><em>${r.full}</em><span>${r.line} · 정가 ${PRICE_LABEL(r.price)}</span></span>
            <span class="cc-check" aria-hidden="true"></span>
          </button>`).join('')}</div>
        <button class="btn btn-primary" type="button" id="btnChooseOpen" disabled>이 리포트 열기 →</button>
      </div>`;
      box.innerHTML = html;
      let chosen = null;
      $$('#couponBody [data-choose]').forEach((btn) => {
        btn.addEventListener('click', () => {
          chosen = btn.dataset.choose;
          $$('#couponBody [data-choose]').forEach((b2) => {
            const on = b2 === btn;
            b2.classList.toggle('is-on', on);
            b2.setAttribute('aria-pressed', on ? 'true' : 'false');
            b2.querySelector('.cc-check').textContent = on ? '✓' : '';
          });
          const goBtn = $('#btnChooseOpen');
          if (goBtn) goBtn.disabled = false;
        });
      });
      const openBtn = $('#btnChooseOpen');
      if (openBtn) openBtn.addEventListener('click', () => {
        if (!chosen) return;
        saveCoupon({ tier: 'w1', unlocked: [chosen], appliedAt: new Date().toISOString() });
        couponPending = null;
        toast('🎟️ 체험단 무료 이용권이 적용됐어요!');
        go('#/report/' + chosen);
      });
      return;
    }

    /* 쿠폰 미적용 → 코드 입력 */
    if (!c) {
      html += `<div class="coupon-intro">
        <p class="ci-kicker">月下 · 체험단 전용</p>
        <h3 class="ci-title">🎟️ 체험단 무료 쿠폰 입력</h3>
        <p class="ci-lead">체험단 안내로 받은 코드를 입력하면 유료 리포트를 앱 안에서 바로 무료로 열람할 수 있어요.</p>
        <ul class="ci-list">
          <li><b>W1-XXXX</b> 기본 1종 무료 — 유료 리포트 4종 중 <b>원하는 1종</b> 선택</li>
          <li><b>W4-XXXX</b> 릴스·클립 추가 혜택 — 유료 리포트 <b>4종 전부</b> 무료</li>
        </ul>
      </div>`;
      html += `<form class="coupon-form card" id="couponForm" autocomplete="off" novalidate>
        <label class="field-label" for="couponInput">쿠폰 코드</label>
        <input class="input coupon-input" id="couponInput" name="coupon" type="text" placeholder="W1-ABCD / W4-ABCD" autocapitalize="characters" autocorrect="off" spellcheck="false" maxlength="24" />
        <p class="coupon-err" id="couponErr" role="alert" hidden></p>
        <button class="btn btn-primary" type="submit" id="btnCouponApply">쿠폰 적용하기</button>
        <p class="fine">코드는 대소문자·공백·하이픈을 자동으로 정리해 인식해요. 적용한 이용권은 새로고침해도 이 브라우저에 유지돼요.</p>
      </form>`;
      html += `<div class="coupon-guide">
        <b>무료로 열리는 유료 리포트 4종</b>
        <p>${W.REPORTS.map((r) => `${r.no} ${r.name}`).join(' · ')}</p>
      </div>`;
      box.innerHTML = html;
      const form = $('#couponForm');
      const errEl = $('#couponErr');
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        const res = W.check($('#couponInput').value);
        if (!res.ok) {
          errEl.textContent = couponErrorText(res.reason);
          errEl.hidden = false;
          return;
        }
        errEl.hidden = true;
        if (res.tier === 'w1') {
          couponPending = { tier: 'w1', code: res.code };
          renderCoupon();
          return;
        }
        saveCoupon({ tier: res.tier, unlocked: W.ALL_IDS.slice(), appliedAt: new Date().toISOString() });
        toast(res.tier === 'master' ? '👑 마스터 무제한 이용권이 적용됐어요!' : '🎟️ 4종 리포트가 모두 열렸어요!');
        renderCoupon();
      });
      return;
    }

    /* 적용된 상태 */
    const isMaster = c.tier === 'master';
    html += `<div class="coupon-applied ${isMaster ? 'is-master' : ''}">
      <div class="ca-top"><span class="ca-ico">${isMaster ? '👑' : '🎟️'}</span><div><b>${couponLabel(c, true)}</b><em>${couponTierNote(c)}</em></div></div>
      <p class="ca-note">${isMaster ? '다영 님 전용 마스터 코드로 열렸어요. 횟수 제한 없이 언제든 4종을 다시 열람할 수 있어요.' : (c.tier === 'w4' ? '릴스·클립 추가 혜택 코드로 4종이 모두 열렸어요. 아래에서 바로 열람하세요.' : '선택한 1종 리포트가 열려 있어요. 생년월일을 넣으면 심층 리포트가 바로 생성돼요.')}</p>
    </div>`;
    html += `<div class="coupon-report-list">${W.REPORTS.map((r) => couponReportCard(r, isUnlocked(r.id))).join('')}</div>`;
    html += `<div class="coupon-actions">
      <button class="btn btn-ghost" type="button" id="btnCouponRetest">🔄 초기화 · 생년월일 다시 넣고 재테스트</button>
      <button class="btn btn-ghost btn-sm" type="button" id="btnCouponMore">다른 코드 입력 / 업그레이드</button>
      <button class="btn btn-ghost btn-sm" type="button" id="btnCouponReset">이용권 초기화</button>
    </div>`;
    if (couponShowInput) {
      html += `<form class="coupon-form card" id="couponForm" autocomplete="off" novalidate>
        <label class="field-label" for="couponInput">다른 쿠폰 코드</label>
        <input class="input coupon-input" id="couponInput" name="coupon" type="text" placeholder="W1-ABCD / W4-ABCD" autocapitalize="characters" autocorrect="off" spellcheck="false" maxlength="24" />
        <p class="coupon-err" id="couponErr" role="alert" hidden></p>
        <button class="btn btn-primary" type="submit">쿠폰 적용하기</button>
      </form>`;
    }
    html += `<div class="coupon-guide"><b>블로그·릴스에 남길 주소</b><p>${CONFIG.site}</p>
      <button class="rp-tool-btn" type="button" id="btnCouponCopySite">📋 주소 복사</button></div>`;
    html += kakaoBar();
    box.innerHTML = html;

    const more = $('#btnCouponMore');
    if (more) more.addEventListener('click', () => { couponShowInput = !couponShowInput; renderCoupon(); });
    const rst = $('#btnCouponReset');
    if (rst) rst.addEventListener('click', () => {
      clearCoupon();
      couponPending = null;
      couponShowInput = false;
      toast('이용권을 초기화했어요.');
      renderCoupon();
    });
    const retest = $('#btnCouponRetest');
    if (retest) retest.addEventListener('click', () => {
      clearSavedInput();
      nextRoute = null;
      go('#/character/doryeong');
    });
    const copyBtn = $('#btnCouponCopySite');
    if (copyBtn) copyBtn.addEventListener('click', () => copyText(CONFIG.site, '주소가 복사됐어요'));
    const form2 = $('#couponForm');
    if (form2) form2.addEventListener('submit', (e) => {
      e.preventDefault();
      const res = W.check($('#couponInput').value);
      const errEl = $('#couponErr');
      if (!res.ok) {
        errEl.textContent = couponErrorText(res.reason);
        errEl.hidden = false;
        return;
      }
      if (res.tier === 'w1') {
        if (state.coupon.tier === 'w4' || state.coupon.tier === 'master') {
          errEl.textContent = '이미 4종 전체 이용권이 적용돼 있어요.';
        } else {
          errEl.textContent = '이미 기본 1종 이용권이 적용돼 있어요. 다른 리포트로 바꾸려면 「이용권 초기화」 후 다시 넣어 주세요.';
        }
        errEl.hidden = false;
        return;
      }
      saveCoupon({ tier: res.tier, unlocked: W.ALL_IDS.slice(), appliedAt: new Date().toISOString() });
      couponShowInput = false;
      toast(res.tier === 'master' ? '👑 마스터 무제한 이용권이 적용됐어요!' : '🎟️ 4종 리포트가 모두 열렸어요!');
      renderCoupon();
    });
  }

  /* ══════════ 체험단 무료 리포트 화면 (#/report/:id) ══════════ */
  function renderReport(id) {
    const box = $('#reportBody');
    if (!box) return;
    const W = window.WolhaCoupon;
    const r = W ? W.reportOf(id) : null;
    if (!r) { go('#/coupon'); return; }
    const kick = $('#reportKicker');
    const title = $('#reportTitle');
    if (kick) kick.textContent = `체험단 무료 리포트 · ${r.no} 정가 ${PRICE_LABEL(r.price)}`;
    if (title) title.textContent = r.name;

    if (!isUnlocked(id)) {
      box.innerHTML = `<div class="rp-lock">
        <span class="rp-lock-ico" aria-hidden="true">${LOCK_SVG}</span>
        <h3>이 리포트는 아직 열려 있지 않아요</h3>
        <p>${r.no} <b>${r.name}</b> — ${escHtml(r.full)} (정가 ${PRICE_LABEL(r.price)})</p>
        <a class="btn btn-primary" href="#/coupon">🎟️ 체험단 무료 쿠폰 입력하러 가기</a>
        <a class="btn btn-ghost" href="${CONFIG.littly}" target="_blank" rel="noopener noreferrer">리틀리에서 바로 보기 ↗</a>
      </div>`;
      return;
    }
    if (!state.natal || !state.input) {
      box.innerHTML = `<div class="rp-need">
        <span class="rp-need-ico" aria-hidden="true">☾</span>
        <h3>먼저 생년월일을 알려주세요</h3>
        <p>${r.no} <b>${escHtml(r.full)}</b>을(를) 만들려면 생년월일(과 태어난 시간)이 필요해요. 입력한 정보는 서버로 전송되지 않고 이 브라우저에만 저장돼요.</p>
        <button class="btn btn-primary" type="button" id="btnReportNeedBirth">생년월일 입력하고 이 리포트 열기 →</button>
        <a class="btn btn-ghost" href="#/coupon">← 체험단 무료 리포트 목록</a>
      </div>`;
      const nb = $('#btnReportNeedBirth');
      if (nb) nb.addEventListener('click', () => { nextRoute = '#/report/' + id; go('#/character/doryeong'); });
      return;
    }

    const meta = loadRMeta();
    const isMbti = id === 'mbti';
    const mbtiOpts = ['', 'ISTJ', 'ISFJ', 'INFJ', 'INTJ', 'ISTP', 'ISFP', 'INFP', 'INTP', 'ESTP', 'ESFP', 'ENFP', 'ENTP', 'ESTJ', 'ESFJ', 'ENFJ', 'ENTJ'];
    const built = window.WolhaReports.build(id, { natal: state.natal, input: state.input, meta });
    const hasTarot = id === 'love' || id === 'mbti' || id === 'y2027' || id === 'full';

    box.innerHTML = `
      <div class="rp-topbar">
        <span class="coupon-badge is-static">${couponLabel(state.coupon)}</span>
        <span class="rp-top-note">후기 캡처하기 편한 리포트 화면 · 화면을 길게 눌러 저장하거나 캡처해 주세요</span>
      </div>
      <div class="rp-tools">
        <div class="rp-tool-line">
          <span class="rp-tool-label">블로그/릴스에 남길 주소</span>
          <code class="rp-tool-url">${CONFIG.site}</code>
          <button class="rp-tool-btn" type="button" id="btnCopySiteUrl">📋 복사</button>
        </div>
        <div class="rp-tool-line is-sub">
          <span class="rp-tool-label">지금 체험단 앱 주소</span>
          <code class="rp-tool-url">${CONFIG.mirror}</code>
          <button class="rp-tool-btn" type="button" id="btnCopyMirrorUrl">📋 복사</button>
        </div>
      </div>
      <form class="rp-meta" id="reportMetaForm" autocomplete="off" novalidate>
        <label class="field-label" for="reportQ">지금 가장 궁금한 고민 한 줄 <span class="opt">선택</span></label>
        <textarea class="input rp-q-input" id="reportQ" rows="2" maxlength="120" placeholder="예: 그 사람이 다시 연락할까? / 2027년에 이직해도 될까?">${escHtml(meta.question || '')}</textarea>
        ${isMbti ? `<label class="field-label" for="reportMbti">내 MBTI <span class="opt">선택 — 넣으면 겉 MBTI와 비교해요</span></label>
          <select class="select" id="reportMbti">${mbtiOpts.map((m) => `<option value="${m}"${m === String(meta.mbti || '').toUpperCase() ? ' selected' : ''}>${m || '모름 / 입력 안 함'}</option>`).join('')}</select>` : ''}
        <div class="rp-meta-btns">
          <button class="btn btn-primary btn-sm" type="submit" id="btnReportApply">이 고민으로 다시 풀기</button>
          ${hasTarot ? `<button class="btn btn-ghost btn-sm" type="button" id="btnReportRedraw">🃏 카드 다시 뽑기</button>` : ''}
        </div>
      </form>
      <div id="reportContent">${built.html}</div>
      <div class="rp-bottom">
        <a class="btn btn-ghost" href="#/coupon">← 체험단 무료 리포트 4종 보기</a>
        <button class="btn btn-ghost" type="button" id="btnReportRetest">🔄 생년월일 다시 입력 · 재테스트</button>
        ${kakaoBar()}
      </div>
    `;

    const form = $('#reportMetaForm');
    if (form) form.addEventListener('submit', (e) => {
      e.preventDefault();
      const m = loadRMeta();
      m.question = (($('#reportQ') || {}).value || '').trim();
      if ($('#reportMbti')) m.mbti = $('#reportMbti').value;
      saveRMeta(m);
      toast('질문을 반영해 다시 풀었어요.');
      renderReport(id);
      const rc = $('#reportContent');
      if (rc) rc.scrollIntoView({ block: 'start' });
    });
    const redraw = $('#btnReportRedraw');
    if (redraw) redraw.addEventListener('click', () => {
      const m = loadRMeta();
      m.question = (($('#reportQ') || {}).value || '').trim();
      if ($('#reportMbti')) m.mbti = $('#reportMbti').value;
      m.attempts[id] = (m.attempts[id] || 0) + 1;
      saveRMeta(m);
      toast('카드를 새로 뽑았어요.');
      renderReport(id);
      const rc = $('#reportContent');
      if (rc) rc.scrollIntoView({ block: 'start' });
    });
    const cs = $('#btnCopySiteUrl');
    if (cs) cs.addEventListener('click', () => copyText(CONFIG.site, '주소가 복사됐어요'));
    const cm = $('#btnCopyMirrorUrl');
    if (cm) cm.addEventListener('click', () => copyText(CONFIG.mirror, '주소가 복사됐어요'));
    const rt = $('#btnReportRetest');
    if (rt) rt.addEventListener('click', () => { clearSavedInput(); nextRoute = null; go('#/character/doryeong'); });
  }

  /* ── 시작 ── */
  function init() {
    state.coupon = loadCoupon();
    restoreInput();
    applyBrand();
    bindStore();
    fillYear();
    fillMonth();
    fillDay();
    fillHour();
    fillPlace();
    bindForm();
    $('#btnShuffle').addEventListener('click', () => {
      state.picks = [];
      state.deck = shuffleDeck();
      $('#tarotResult').innerHTML = '';
      buildDeck();
      updatePickUI();
    });
    if (!location.hash) location.hash = '#/';
    render(location.hash);
  }

  document.addEventListener('DOMContentLoaded', init);
})();
