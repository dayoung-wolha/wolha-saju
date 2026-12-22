/* 월하 · 1분 소비 테스트 — 앱 로직 (서버·AI 없이 기기 안에서만 계산) */
(function () {
  "use strict";

  var KEY = "wolha.spendtest.v1";
  var APP = "wolha-spendtest";
  var AD_GROUP = "ait.v2.live.ebd9db421cd84aee";
  var NOTIFY_CODE = "wolha-spendtest-daily";

  /* ── 문항 ─────────────────────────────────── */
  var QUIZ = [
    { q: "월급(용돈) 들어온 날, 제일 먼저 하는 일은?",
      opts: [
        { t: "저축·고정비 자동이체부터 확인해요", c: "PSM", i: "🏦" },
        { t: "이번 달에 살 것과 쓸 돈을 정리해요", c: "PEM", i: "📝" },
        { t: "모임 회비랑 생일 선물 예산부터 챙겨요", c: "PEU", i: "🎁" },
        { t: "갖고 싶던 것 하나만 골라서 사요", c: "ISM", i: "🛍️" }
      ] },
    { q: "쇼핑 앱에 '오늘만 반값' 알림이 떴어요.",
      opts: [
        { t: "필요 목록에 있던 것만 확인해요", c: "PSM", i: "✅" },
        { t: "일단 장바구니에 담아두고 내일 다시 봐요", c: "ISM", i: "🛒" },
        { t: "최저가인지 비교하고, 진짜 싸면 사요", c: "PEM", i: "🔍" },
        { t: "친구한테 링크 보내서 같이 골라요", c: "IEU", i: "💬" }
      ] },
    { q: "친구가 갑자기 \"오늘 저녁 한잔?\"",
      opts: [
        { t: "예산 맞춰서, 친구가 가고 싶은 데로 가요", c: "PEU", i: "📅" },
        { t: "오늘 기분 좋으니까 그냥 나가요", c: "IEM", i: "🍻" },
        { t: "이번 주는 아껴야 해서 다음으로 미뤄요", c: "ISM", i: "🙅" },
        { t: "내가 살게, 요즘 다들 힘들잖아요", c: "IEU", i: "💸" }
      ] },
    { q: "갖고 싶은 물건이 생겼어요.",
      opts: [
        { t: "리뷰·최저가·적립까지 비교해요", c: "PEM", i: "🔎" },
        { t: "사흘만 참아보고, 그래도 갖고 싶으면 사요", c: "ISM", i: "⏳" },
        { t: "그 자리에서 바로 사요", c: "IEM", i: "⚡" },
        { t: "같이 쓸 수 있는지 보고, 선물도 같이 챙겨요", c: "PEU", i: "🎀" }
      ] },
    { q: "이번 달 지출 내역을 봤어요.",
      opts: [
        { t: "예상대로예요, 다음 달 예산만 살짝 조정해요", c: "PSM", i: "📊" },
        { t: "쓴 만큼 줄여서 다음 모임·경조사에 보태요", c: "PSU", i: "🤝" },
        { t: "친구랑 쓴 돈도 많네, 다음에 또 모여야겠어요", c: "IEU", i: "🥳" },
        { t: "남은 돈 계획해서 부모님이나 친구한테 뭐 해줄지 정해요", c: "PSU", i: "💌" }
      ] },
    { q: "무인 카페, 4천 원 커피 앞이에요.",
      opts: [
        { t: "오늘은 물 마시고, 그 돈은 친구 커피에 보태요", c: "PSU", i: "🥤" },
        { t: "친구가 마시고 싶다 하면 내 건 참아요", c: "ISU", i: "☕" },
        { t: "오늘 한 잔은 필요하니까 그냥 사요", c: "IEM", i: "🧋" },
        { t: "생각해보니 안 마셔도 될 것 같아요", c: "ISM", i: "💧" }
      ] },
    { q: "여행을 간다면?",
      opts: [
        { t: "같이 가는 사람이 좋아하는 곳 위주로 짜요", c: "PEU", i: "🗺️" },
        { t: "발길 닿는 대로 다니고, 쓰는 건 같이 나눠요", c: "ISU", i: "🚶" },
        { t: "가장 저렴한 길로, 함께 쓸 돈은 넉넉히 챙겨요", c: "PSU", i: "🎒" },
        { t: "일단 가서 기분 좋은 대로, 내가 한턱 쏘기도 해요", c: "IEU", i: "✨" }
      ] }
  ];

  /* ── 8가지 소비 캐릭터 ─────────────────────── */
  var TYPES = {
    PSM: {
      name: "절약 요정", emoji: "🧚",
      tag: "아낀 돈이 조용히 불어나는 걸 아는 사람",
      sum: "쓸 때보다 아낄 때 마음이 편한 타입이에요. 필요한 것과 아닌 걸 금방 갈라내고, 아낀 돈이 쌓이는 걸 보며 하루를 버텨요.",
      good: ["새는 돈을 먼저 찾아내요", "한 번 정한 예산은 끝까지 지켜요"],
      weak: ["아낀 만큼 스스로에게 인색해져요", "쓸 때도 죄책감이 따라와요"],
      mate: { key: "IEM", why: "요정이 계획을 세우고, 플렉서가 '오늘은 좀 써도 돼'를 알려줘요." },
      tips: ["자동이체 금액을 1%만 올려보기", "안 쓰는 구독 하나 찾아 끊기", "쓴 돈 대신 '아낀 돈'을 적는 노트 만들기"],
      checks: ["이번 주 고정비 3개 점검하기", "통장을 '쓰는 돈·모으는 돈'으로 나누기", "안 쓴 구독 하나 해지하기", "이번 달 목표 금액 숫자로 적기"],
      tipsDay: [
        "오늘은 아낀 돈 중 3천 원만 써보세요. 아끼는 연습만큼 쓰는 연습도 필요해요.",
        "장 볼 때 '이거 안 사면 얼마 남지'를 한 번 세어보세요.",
        "오늘은 가격보다 '얼마까지 쓸지'를 먼저 정해보세요."
      ]
    },
    PSU: {
      name: "알뜰 총무", emoji: "🧾",
      tag: "모임의 회계와 쿠폰을 챙기는 사람",
      sum: "여럿이 쓰는 돈을 깔끔하게 정리하는 타입이에요. 좋은 조건을 찾으면 혼자 쓰기보다 같이 나누고, 계산이 틀어지지 않게 챙겨요.",
      good: ["여럿이 쓰는 돈을 깔끔하게 정리해요", "좋은 조건을 찾아 함께 나눠요"],
      weak: ["내 몫은 늘 마지막 순서예요", "남의 계산까지 대신 하다 지쳐요"],
      mate: { key: "IEU", why: "총무가 계산을 맡고, 지갑이 분위기를 맡으면 모임이 오래가요." },
      tips: ["모임 회비는 첫날에 한 번에 받아두기", "단체 할인·쿠폰은 모임 채팅방에 공유하기", "내 몫도 회비에 꼭 넣어두기"],
      checks: ["다음 모임 회비 미리 정하기", "단체 할인되는 곳 하나 찾아두기", "내 이번 달 '관계비' 한도 정하기", "먼저 낸 돈 정산 요청하기"],
      tipsDay: [
        "오늘은 정산 요청을 미루지 말고 한 번에 보내보세요.",
        "모임 전에 '내 몫'을 먼저 정해두면 마음이 편해요.",
        "오늘은 쿠폰보다 내 지갑부터 확인해보세요."
      ]
    },
    PEM: {
      name: "계획형 전략가", emoji: "🔎",
      tag: "큰돈은 리서치 끝에 쓰는 사람",
      sum: "갖고 싶은 게 생기면 비교하고 따져보는 타입이에요. 시간이 걸려도 후회 없는 선택을 하고, 큰 지출엔 스스로 납득해야 움직여요.",
      good: ["비교하고 고르는 데 시간을 아끼지 않아요", "큰 지출 뒤 후회가 적어요"],
      weak: ["고르다 지쳐 결국 안 사기도 해요", "작은 지출은 놓치기 쉬워요"],
      mate: { key: "PSM", why: "전략가의 큰 그림에 요정의 잔돈 관리가 붙으면 최고의 조합이에요." },
      tips: ["큰 지출 전 '3일 뒤에도 살까' 메모해두기", "비교는 세 곳까지만, 그다음엔 정하기", "결제 전 배송비·취소 조건 확인하기"],
      checks: ["사려던 것 비교표 하나 만들기", "이번 달 큰 지출 날짜 정해두기", "구독·멤버십 실제 사용량 확인하기", "산 물건 후기 한 줄 남기기"],
      tipsDay: [
        "오늘은 비교를 세 곳에서 멈춰보세요.",
        "오늘 산 것 중 하나는 '3일 뒤에 다시 보기'로 미뤄보세요.",
        "작은 지출 하나를 오늘만 기록해보세요."
      ]
    },
    PEU: {
      name: "마음 기획자", emoji: "🎁",
      tag: "선물과 기념일을 미리 준비하는 사람",
      sum: "받는 사람 취향을 기억하고 미리 준비하는 타입이에요. 쓸 돈도 계획적이지만, 그 계획의 중심엔 늘 누군가가 있어요.",
      good: ["받는 사람 취향을 오래 기억해요", "마음을 정확한 타이밍에 전해요"],
      weak: ["내 생일과 내 몫은 자꾸 잊어요", "관계 예산이 계획보다 자주 늘어요"],
      mate: { key: "ISU", why: "기획자가 챙길 것을, 짠돌이가 결제 타이밍을 맡아요." },
      tips: ["기념일 예산은 1년치로 한 번에 정하기", "선물은 미리 사두고 카드만 그때 쓰기", "내 생일도 캘린더에 저장해두기"],
      checks: ["올해 남은 기념일 다 적기", "선물 예산 상한 정하기", "내 생일에 원하는 것 하나 적기", "받은 선물 고마움 전하기"],
      tipsDay: [
        "오늘은 나를 위한 지출 하나를 계획에 넣어보세요.",
        "선물 살 때 '내 것도 하나' 규칙을 써보세요.",
        "오늘은 누군가에게 받은 것 하나를 떠올려보세요."
      ]
    },
    ISM: {
      name: "참기 챔피언", emoji: "⏳",
      tag: "장바구니에 넣고 사흘 참는 사람",
      sum: "충동이 올라와도 결정을 미룰 줄 아는 타입이에요. 사고 싶은 마음과 안 사도 되는 마음을 잘 갈라서, 결국엔 지갑을 닫아요.",
      good: ["충동이 와도 결정을 미룰 줄 알아요", "안 사도 아쉽지 않다는 걸 알아요"],
      weak: ["참는 데 에너지를 너무 써요", "가끔 필요한 것까지 미뤄요"],
      mate: { key: "PEM", why: "참는 사이 전략가가 비교해 주면 후회 없는 선택이 돼요." },
      tips: ["장바구니는 3일 뒤에 다시 열기", "쇼핑 앱 알림·푸시는 꺼두기", "참아서 아낀 돈은 눈에 보이는 곳에 옮겨두기"],
      checks: ["장바구니 비우기 (필요한 것만 남기기)", "쇼핑 앱 알림 끄기", "참아서 아낀 돈 세어보기", "정말 필요한 것 하나는 사기"],
      tipsDay: [
        "오늘은 참은 것 하나를 적어보세요. 그게 오늘의 성과예요.",
        "사고 싶은 게 생기면 메모만 하고 앱은 닫아보세요.",
        "오늘은 '필요한 것' 하나만 사도 충분해요."
      ]
    },
    ISU: {
      name: "의리 짠돌이", emoji: "💌",
      tag: "나한테는 짜고 남한테는 쓰는 사람",
      sum: "내 것엔 잘 안 쓰지만 좋아하는 사람 앞에선 지갑이 열리는 타입이에요. 갑자기 생긴 부탁에도 마음이 먼저 움직여요.",
      good: ["좋아하는 사람에게 아낌없어요", "갑작스러운 부탁에도 지갑을 열어요"],
      weak: ["내 통장은 늘 마지막 순서예요", "호의가 부담으로 기억될 때가 있어요"],
      mate: { key: "PSU", why: "총무가 내 몫까지 챙겨줘서 마음 편히 베풀 수 있어요." },
      tips: ["'이번엔 내가'는 한 달에 두 번까지만", "베푼 돈은 기록해두고 다음엔 같이 내기", "나를 위한 지출 칸을 따로 만들기"],
      checks: ["이번 달 '내 것' 지출 하나 정하기", "선물·접대 지출 한도 정하기", "받은 호의에 고맙다고 말하기", "정산은 미루지 않기"],
      tipsDay: [
        "오늘은 내 몫으로 쓰는 돈을 하나 정해보세요.",
        "누가 사겠다고 하면 오늘은 한 번 양보해보세요.",
        "베푼 돈을 세어보고, 그만큼 나에게도 써보세요."
      ]
    },
    IEM: {
      name: "기분파 플렉서", emoji: "🛍️",
      tag: "기분이 오늘의 예산을 정하는 사람",
      sum: "기분이 좋으면 오늘의 나에게 선물하는 타입이에요. 그 순간의 즐거움을 아는 대신, 기분이 식은 뒤에 카드값을 만나요.",
      good: ["오늘을 즐기는 감각이 좋아요", "나를 위한 지출에 주저가 없어요"],
      weak: ["기분이 식으면 카드값이 남아요", "'이번만'이 자주 와요"],
      mate: { key: "PSM", why: "플렉서의 텐션을 요정이 통장에 맞춰줘요." },
      tips: ["카드 대신 현금·체크로 하루 한도 정하기", "'이번만'이 나오면 하루만 미루기", "기분 좋은 날엔 큰 결제 대신 작은 걸로"],
      checks: ["이번 주 '기분 지출' 한도 정하기", "결제 전 3초 멈추기", "오늘 쓴 돈 저녁에 한 번 보기", "기분 전환을 사는 것 말고 다른 걸로 해보기"],
      tipsDay: [
        "오늘은 결제 전에 '이거 사면 내일 기분은?'을 물어보세요.",
        "기분이 좋을수록 결제는 하루 미뤄보세요.",
        "오늘의 선물은 5천 원 안에서 골라보세요."
      ]
    },
    IEU: {
      name: "텐션 지갑", emoji: "🥳",
      tag: "'내가 살게'가 먼저 나오는 사람",
      sum: "모임의 분위기를 살리는 데 지갑이 아깝지 않은 타입이에요. 사람 사이를 따뜻하게 만드는 대신, 혼자 남은 밤에 카드값을 봐요.",
      good: ["분위기를 살리는 데 지갑이 아깝지 않아요", "사람 사이를 따뜻하게 만들어요"],
      weak: ["한 번 산 뒤 후회하는 밤이 있어요", "늘 내는 사람이 되기 쉬워요"],
      mate: { key: "PEU", why: "지갑은 즉흥을, 기획자는 방법을 줘요." },
      tips: ["모임 전에 '오늘은 더치페이' 정해두기", "한 번은 사고 다음엔 양보하는 규칙 만들기", "큰 지출은 모임이 끝난 뒤에 결정하기"],
      checks: ["다음 모임에서 더치페이 제안하기", "모임 예산 한도 정하기", "카드값 알림 켜기", "고마운 사람에게 말로 표현하기"],
      tipsDay: [
        "오늘은 계산대 앞에서 한 번만 더 생각해보세요.",
        "'내가 살게' 대신 '다음에 살게'를 써보세요.",
        "오늘은 같이 쓰는 돈을 반으로 나눠보세요."
      ]
    }
  };

  var PAL = {
    PSM: { tint: "#E7F6ED", deep: "#1E9E68", soft: "#BFE9D3", accent: "#FFD166" },
    PSU: { tint: "#E7F0FC", deep: "#2F6FD0", soft: "#C6DCF7", accent: "#FF9F68" },
    PEM: { tint: "#FDF0E0", deep: "#C97A1E", soft: "#F5DABC", accent: "#4FBFA0" },
    PEU: { tint: "#FDE9F0", deep: "#D14E7A", soft: "#F7CBD9", accent: "#FFB27A" },
    ISM: { tint: "#EFE9FC", deep: "#7A5BD6", soft: "#DACFF6", accent: "#FFD166" },
    ISU: { tint: "#FBE8E3", deep: "#C9503C", soft: "#F5CBC2", accent: "#FFC29E" },
    IEM: { tint: "#FFF3D6", deep: "#D29208", soft: "#F9E4A6", accent: "#FF7A59" },
    IEU: { tint: "#E5F6F4", deep: "#1F9A93", soft: "#BEE7E3", accent: "#FF8FA3" }
  };

  /* ── 그림 (인라인 SVG · 외부 이미지 없음) ──── */
  function star(x, y, s, color, op) {
    var w = s * 0.34;
    return '<path d="M' + x + " " + (y - s) + " L" + (x + w) + " " + y + " L" + x + " " + (y + s) +
      " L" + (x - w) + " " + y + ' Z" fill="' + color + '" opacity="' + (op || ".95") + '"/>';
  }

  function artInner(k) {
    var c = PAL[k];
    if (k === "PSM") {
      return '<rect x="88" y="52" width="64" height="18" rx="9" fill="' + c.deep + '"/>' +
        '<rect x="78" y="68" width="84" height="106" rx="20" fill="#FFFFFF" stroke="' + c.deep + '" stroke-width="5"/>' +
        '<circle cx="104" cy="118" r="13" fill="' + c.accent + '"/><circle cx="126" cy="134" r="13" fill="' + c.accent + '"/>' +
        '<circle cx="118" cy="102" r="11" fill="' + c.accent + '" opacity=".85"/>' +
        star(178, 86, 11, c.accent) + star(64, 128, 8, c.accent, ".7");
    }
    if (k === "PSU") {
      return '<g transform="rotate(-6 120 118)">' +
        '<rect x="80" y="58" width="80" height="106" rx="12" fill="#FFFFFF" stroke="' + c.deep + '" stroke-width="5"/>' +
        '<rect x="94" y="80" width="52" height="8" rx="4" fill="' + c.soft + '"/>' +
        '<rect x="94" y="98" width="52" height="8" rx="4" fill="' + c.soft + '"/>' +
        '<rect x="94" y="116" width="34" height="8" rx="4" fill="' + c.soft + '"/></g>' +
        '<circle cx="164" cy="156" r="27" fill="' + c.deep + '"/>' +
        '<path d="M152 156 l8 9 16 -19" stroke="#FFFFFF" stroke-width="5.5" fill="none" stroke-linecap="round" stroke-linejoin="round"/>' +
        '<circle cx="70" cy="160" r="15" fill="' + c.accent + '"/>' +
        star(186, 74, 10, c.accent);
    }
    if (k === "PEM") {
      return '<rect x="54" y="88" width="88" height="62" rx="14" fill="' + c.soft + '"/>' +
        '<rect x="70" y="104" width="46" height="9" rx="4.5" fill="#FFFFFF" opacity=".85"/>' +
        '<rect x="70" y="122" width="30" height="9" rx="4.5" fill="#FFFFFF" opacity=".6"/>' +
        '<circle cx="134" cy="110" r="36" fill="#FFFFFF" fill-opacity=".92" stroke="' + c.deep + '" stroke-width="8"/>' +
        '<rect x="118" y="100" width="30" height="8" rx="4" fill="' + c.accent + '"/>' +
        '<rect x="118" y="116" width="18" height="8" rx="4" fill="' + c.soft + '"/>' +
        '<path d="M160 137 L184 161" stroke="' + c.deep + '" stroke-width="12" stroke-linecap="round"/>' +
        star(182, 82, 9, c.accent);
    }
    if (k === "PEU") {
      return '<rect x="70" y="106" width="100" height="72" rx="12" fill="' + c.soft + '" stroke="' + c.deep + '" stroke-width="4"/>' +
        '<rect x="62" y="84" width="116" height="26" rx="9" fill="' + c.deep + '"/>' +
        '<rect x="112" y="84" width="16" height="94" fill="' + c.accent + '"/>' +
        '<path d="M120 84 c-13 -22 -34 -13 -27 1 4 8 17 11 27 8z" fill="' + c.accent + '"/>' +
        '<path d="M120 84 c13 -22 34 -13 27 1 -4 8 -17 11 -27 8z" fill="' + c.accent + '"/>' +
        star(186, 118, 10, c.deep, ".55") + star(58, 132, 7, c.deep, ".4");
    }
    if (k === "ISM") {
      return '<path d="M60 74 h16 l15 52 h58" stroke="' + c.deep + '" stroke-width="7" fill="none" stroke-linecap="round" stroke-linejoin="round"/>' +
        '<path d="M86 92 h74 l-11 42 H97z" fill="#FFFFFF" stroke="' + c.deep + '" stroke-width="6" stroke-linejoin="round"/>' +
        '<circle cx="106" cy="160" r="10" fill="' + c.deep + '"/><circle cx="146" cy="160" r="10" fill="' + c.deep + '"/>' +
        '<circle cx="172" cy="72" r="24" fill="#FFFFFF" stroke="' + c.accent + '" stroke-width="6"/>' +
        '<path d="M172 60 v13 h10" stroke="' + c.accent + '" stroke-width="5" fill="none" stroke-linecap="round"/>' +
        star(62, 132, 9, c.accent);
    }
    if (k === "ISU") {
      return '<rect x="62" y="94" width="116" height="78" rx="18" fill="' + c.deep + '"/>' +
        '<rect x="62" y="94" width="116" height="24" rx="12" fill="#FFFFFF" opacity=".2"/>' +
        '<circle cx="162" cy="134" r="9" fill="' + c.accent + '"/>' +
        '<path d="M104 124 c0 -10 13 -14 17 -5 4 -9 17 -5 17 5 0 11 -17 20 -17 20 s-17 -9 -17 -20z" fill="' + c.accent + '"/>' +
        star(190, 96, 9, c.accent, ".8") + star(54, 178, 7, c.accent, ".6");
    }
    if (k === "IEM") {
      return '<path d="M96 96 v-9 a24 24 0 0 1 48 0 v9" stroke="' + c.deep + '" stroke-width="7" fill="none" stroke-linecap="round"/>' +
        '<path d="M80 96 h80 l8 76 a11 11 0 0 1 -11 12 H83 a11 11 0 0 1 -11 -12z" fill="' + c.soft + '" stroke="' + c.deep + '" stroke-width="5" stroke-linejoin="round"/>' +
        '<rect x="110" y="126" width="34" height="22" rx="7" fill="' + c.accent + '"/>' +
        star(178, 78, 12, c.accent) + star(62, 118, 8, c.accent, ".7") + star(190, 152, 7, c.deep, ".45");
    }
    return '<rect x="64" y="100" width="112" height="74" rx="18" fill="' + c.deep + '"/>' +
      '<rect x="64" y="100" width="112" height="22" rx="11" fill="#FFFFFF" opacity=".18"/>' +
      '<circle cx="160" cy="138" r="10" fill="' + c.accent + '"/>' +
      '<rect x="88" y="52" width="9" height="15" rx="3.5" fill="#FFD166" transform="rotate(-20 92 59)"/>' +
      '<rect x="118" y="44" width="9" height="15" rx="3.5" fill="' + c.accent + '" transform="rotate(14 122 51)"/>' +
      '<rect x="148" y="52" width="9" height="15" rx="3.5" fill="#FF8FA3" transform="rotate(-8 152 59)"/>' +
      '<circle cx="176" cy="66" r="5" fill="#FFD166"/>';
  }

  function artSVG(k, size) {
    var c = PAL[k];
    return '<svg viewBox="0 0 240 240" width="' + (size || 150) + '" height="' + (size || 150) + '" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="' + TYPES[k].name + ' 캐릭터">' +
      '<circle cx="120" cy="120" r="106" fill="' + c.tint + '"/>' +
      '<circle cx="120" cy="120" r="106" fill="none" stroke="' + c.soft + '" stroke-width="3"/>' +
      artInner(k) + "</svg>";
  }

  function heroSVG() {
    return '<svg viewBox="0 0 320 200" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="지갑과 동전 그림">' +
      '<ellipse cx="160" cy="176" rx="96" ry="12" fill="#E9C6B4" opacity=".35"/>' +
      '<g transform="rotate(-7 140 120)">' +
        '<rect x="66" y="84" width="142" height="88" rx="18" fill="#FFFFFF" stroke="#E3BFA9" stroke-width="4"/>' +
        '<rect x="66" y="102" width="142" height="20" fill="#FFE0D2"/>' +
        '<rect x="150" y="120" width="42" height="26" rx="9" fill="#FFF1E9" stroke="#E3BFA9" stroke-width="3"/>' +
      "</g>" +
      '<circle cx="222" cy="146" r="27" fill="#FFD166" stroke="#E0A94A" stroke-width="4"/>' +
      '<circle cx="222" cy="146" r="15" fill="none" stroke="#E0A94A" stroke-width="3" opacity=".55"/>' +
      '<circle cx="228" cy="58" r="34" fill="#FF6A4D"/>' +
      '<text x="228" y="72" text-anchor="middle" font-family="-apple-system,\'Apple SD Gothic Neo\',sans-serif" font-size="40" font-weight="800" fill="#FFFFFF">?</text>' +
      star(268, 96, 10, "#FFB27A") + star(52, 62, 8, "#FFB27A", ".8") + star(276, 176, 7, "#FFD166", ".9") +
      "</svg>";
  }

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

  /* ── 채점 ─────────────────────────────────── */
  var state = { idx: 0, ans: [], key: null };

  function score(ans) {
    var p = 0, s = 0, m = 0;
    for (var i = 0; i < ans.length; i++) {
      var c = ans[i] || "PSM";
      if (c.charAt(0) === "P") p++;
      if (c.charAt(1) === "S") s++;
      if (c.charAt(2) === "M") m++;
    }
    var key = (p >= 4 ? "P" : "I") + (s >= 4 ? "S" : "E") + (m >= 4 ? "M" : "U");
    return { p: p, s: s, m: m, key: key, n: ans.length || 7 };
  }
  function pct(v, n) { return Math.round((v / n) * 100); }

  var views = {
    start: document.getElementById("view-start"),
    quiz: document.getElementById("view-quiz"),
    result: document.getElementById("view-result")
  };
  function show(name) {
    for (var k in views) if (views.hasOwnProperty(k)) views[k].hidden = (k !== name);
    window.scrollTo(0, 0);
  }

  /* ── 문항 그리기 ───────────────────────────── */
  var dots = document.getElementById("quiz-dots");
  dots.innerHTML = QUIZ.map(function () { return "<i></i>"; }).join("");
  var dotEls = dots.querySelectorAll("i");

  function renderQuiz() {
    var q = QUIZ[state.idx];
    document.getElementById("quiz-step").textContent = (state.idx + 1) + " / " + QUIZ.length;
    for (var d = 0; d < dotEls.length; d++) dotEls[d].className = d <= state.idx ? "on" : "";
    document.getElementById("quiz-q").textContent = q.q;
    var box = document.getElementById("quiz-options");
    box.innerHTML = q.opts.map(function (o, i) {
      return '<button class="opt" type="button" data-i="' + i + '">' +
        '<span class="opt-ico" aria-hidden="true">' + o.i + "</span><span>" + o.t + "</span></button>";
    }).join("");
    var btns = box.querySelectorAll(".opt");
    for (var i = 0; i < btns.length; i++) {
      btns[i].addEventListener("click", function () {
        var idx = Number(this.getAttribute("data-i"));
        state.ans[state.idx] = QUIZ[state.idx].opts[idx].c;
        state.ans = state.ans.slice(0, state.idx + 1);
        if (state.idx + 1 < QUIZ.length) {
          state.idx++;
          renderQuiz();
        } else {
          finish();
        }
      });
    }
    document.getElementById("btn-quiz-back").hidden = state.idx === 0;
  }

  document.getElementById("btn-quiz-back").addEventListener("click", function () {
    if (state.idx > 0) { state.idx--; renderQuiz(); }
  });

  function finish() {
    state.key = score(state.ans).key;
    saveStore({ ans: state.ans, key: state.key, done: 1 });
    renderResult();
    show("result");
  }

  /* ── 결과 그리기 ───────────────────────────── */
  function renderResult() {
    var sc = score(state.ans);
    var T = TYPES[sc.key] || TYPES.PSM;
    var M = TYPES[T.mate.key];
    var mc = PAL[T.mate.key];

    document.getElementById("res-title").textContent = T.name;
    document.getElementById("res-tag").textContent = T.tag;
    document.getElementById("char-art").innerHTML = artSVG(sc.key, 150);
    document.getElementById("char-sum").textContent = T.sum;

    var axes = [
      { a: "계획형", b: "즉흥형", v: sc.p, color: "#FF6A4D" },
      { a: "아끼는 편", b: "쓰는 편", v: sc.s, color: "#20A981" },
      { a: "나 중심", b: "관계 중심", v: sc.m, color: "#E8A317" }
    ];
    for (var i = 0; i < 3; i++) {
      var ax = axes[i], left = pct(ax.v, sc.n), right = 100 - left;
      document.getElementById("axis-l-" + i).textContent = ax.a + " " + left + "%";
      document.getElementById("axis-r-" + i).textContent = ax.b + " " + right + "%";
      var fill = document.getElementById("axis-fill-" + i);
      fill.style.background = "linear-gradient(90deg," + ax.color + "aa," + ax.color + ")";
      fill.style.width = left + "%";
    }

    document.getElementById("res-good").innerHTML = T.good.map(function (g) { return "<li>" + g + "</li>"; }).join("");
    document.getElementById("res-weak").innerHTML = T.weak.map(function (g) { return "<li>" + g + "</li>"; }).join("");

    document.getElementById("mate-emoji").textContent = M.emoji;
    document.getElementById("mate-emoji").style.background = mc.tint;
    document.getElementById("mate-name").textContent = M.name;
    document.getElementById("mate-why").textContent = T.mate.why;

    var now = new Date();
    var ti = hash(sc.key + "|" + ymd(now)) % T.tipsDay.length;
    document.getElementById("tip-date").textContent = dateKR(now) + " · 내 유형 맞춤";
    document.getElementById("tip-text").textContent = T.tipsDay[ti];
    document.getElementById("tip-sub").textContent = "내일은 또 다른 팁이 준비돼 있어요.";

    document.getElementById("plan-b").textContent =
      "광고를 보면 「" + T.name + "」에게 맞는 돈 모으기 팁 3개와 오늘 해볼 체크리스트가 열려요.";

    renderPlan(sc.key, T);
  }

  /* ── 돈 모으기 플랜 (리워드 광고) ──────────── */
  function renderPlan(key, T) {
    var store = loadStore();
    var unlocked = !!(store.unlocked && store.unlocked[key]);
    var lock = document.getElementById("plan-lock");
    var body = document.getElementById("plan-body");
    var tipEl = document.getElementById("plan-tips");
    var checkEl = document.getElementById("plan-checks");

    tipEl.innerHTML = T.tips.map(function (t, i) {
      return "<li><b>" + (i + 1) + "</b>" + t + "</li>";
    }).join("");

    var marks = (store.checks && store.checks[key]) || [ false, false, false, false ];
    checkEl.innerHTML = T.checks.map(function (c, i) {
      var on = !!marks[i];
      return '<button class="check' + (on ? " on" : "") + '" type="button" data-i="' + i + '" aria-pressed="' + on + '">' +
        '<span class="box" aria-hidden="true">✓</span><span>' + c + "</span></button>";
    }).join("");
    var cbs = checkEl.querySelectorAll(".check");
    for (var i = 0; i < cbs.length; i++) {
      cbs[i].addEventListener("click", function () {
        var idx = Number(this.getAttribute("data-i"));
        var s = loadStore();
        if (!s.checks) s.checks = {};
        if (!s.checks[key]) s.checks[key] = [ false, false, false, false ];
        s.checks[key][idx] = !s.checks[key][idx];
        saveStore({ checks: s.checks });
        this.classList.toggle("on", !!s.checks[key][idx]);
        this.setAttribute("aria-pressed", s.checks[key][idx] ? "true" : "false");
      });
    }

    if (unlocked) {
      lock.hidden = true;
      body.hidden = false;
    } else {
      lock.hidden = false;
      body.hidden = true;
    }
  }

  document.getElementById("plan-open").addEventListener("click", function () {
    var btn = this;
    var note = document.getElementById("plan-note");
    btn.disabled = true;
    note.hidden = true;
    function openIt(msg) {
      var s = loadStore();
      if (!s.unlocked) s.unlocked = {};
      s.unlocked[state.key] = 1;
      saveStore({ unlocked: s.unlocked });
      document.getElementById("plan-lock").hidden = true;
      document.getElementById("plan-body").hidden = false;
      if (msg) { note.textContent = msg; note.hidden = false; }
      btn.disabled = false;
    }
    if (window.TK && window.TK.reward) {
      window.TK.reward({
        groupId: AD_GROUP,
        onGranted: function () { openIt(""); },
        onDenied: function () {
          btn.disabled = false;
          note.textContent = "광고를 끝까지 보면 열려요. 다시 눌러 주세요.";
          note.hidden = false;
        },
        onUnavailable: function () { openIt("지금은 광고 없이 열었어요."); }
      });
    } else {
      openIt("지금은 광고 없이 열었어요.");
    }
  });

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
  function svgImage(svg, w, h) {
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
    var sc = score(state.ans);
    var T = TYPES[sc.key] || TYPES.PSM;
    var M = TYPES[T.mate.key];
    var c = PAL[sc.key];

    return svgImage(artSVG(sc.key, 260), 260, 260).then(function (img) {
      var cv = document.createElement("canvas");
      cv.width = W; cv.height = H;
      var x = cv.getContext("2d");

      x.fillStyle = "#FFF9F4";
      x.fillRect(0, 0, W, H);

      // 헤더
      x.textAlign = "left";
      x.fillStyle = "#241C18";
      x.font = "800 36px " + FONT;
      x.fillText("1분 소비 테스트", 80, 108);
      x.textAlign = "right";
      x.fillStyle = "#A2948A";
      x.font = "700 26px " + FONT;
      x.fillText("월하", W - 80, 108);

      // 캐릭터
      if (img) x.drawImage(img, W / 2 - 130, 158, 260, 260);
      else {
        x.beginPath(); x.arc(W / 2, 288, 120, 0, Math.PI * 2);
        x.fillStyle = c.tint; x.fill();
      }

      x.textAlign = "center";
      x.fillStyle = "#FF6A4D";
      x.font = "800 28px " + FONT;
      x.fillText("나의 소비 캐릭터", W / 2, 486);

      x.fillStyle = "#241C18";
      x.font = "800 68px " + FONT;
      x.fillText(T.name, W / 2, 556);

      x.fillStyle = "#7B6A5F";
      x.font = "600 27px " + FONT;
      var tl = wrap(x, T.tag, W - 240, 2);
      for (var i = 0; i < tl.length; i++) x.fillText(tl[i], W / 2, 606 + i * 38);

      // 소비 지도
      roundRect(x, 80, 676, W - 160, 236, 36);
      x.fillStyle = "#FFFFFF";
      x.fill();
      x.strokeStyle = "#F2E4D8";
      x.lineWidth = 2;
      x.stroke();

      var rows = [
        { a: "계획", b: "즉흥", v: sc.p, col: "#FF6A4D" },
        { a: "절약", b: "지출", v: sc.s, col: "#20A981" },
        { a: "나", b: "관계", v: sc.m, col: "#E8A317" }
      ];
      for (var r = 0; r < rows.length; r++) {
        var row = rows[r], y = 724 + r * 66, lp = pct(row.v, sc.n);
        var dom = lp >= 50 ? row.a : row.b;
        var dp = lp >= 50 ? lp : 100 - lp;
        x.textAlign = "left";
        x.fillStyle = "#241C18";
        x.font = "800 25px " + FONT;
        x.fillText(dom, 120, y + 8);

        roundRect(x, 274, y - 10, 560, 18, 9);
        x.fillStyle = "#F6EDE6"; x.fill();
        roundRect(x, 274, y - 10, Math.max(18, 560 * dp / 100), 18, 9);
        x.fillStyle = row.col; x.fill();

        x.textAlign = "right";
        x.fillStyle = "#241C18";
        x.font = "800 26px " + FONT;
        x.fillText(dp + "%", W - 120, y + 9);
      }

      // 강점 · 약점
      roundRect(x, 80, 940, W - 160, 214, 36);
      x.fillStyle = "#FFFFFF"; x.fill();
      x.strokeStyle = "#F2E4D8"; x.stroke();

      x.textAlign = "left";
      x.fillStyle = "#15805F";
      x.font = "800 24px " + FONT;
      x.fillText("소비 강점", 120, 992);
      x.fillStyle = "#C2502F";
      x.fillText("소비 약점", 580, 992);

      x.fillStyle = "#4C4038";
      x.font = "600 23px " + FONT;
      var g1 = wrap(x, T.good[0], 400, 2);
      for (var a = 0; a < g1.length; a++) x.fillText(g1[a], 120, 1036 + a * 32);
      var g2 = wrap(x, T.good[1], 400, 2);
      for (var b = 0; b < g2.length; b++) x.fillText(g2[b], 120, 1100 + b * 32);
      var w1 = wrap(x, T.weak[0], 400, 2);
      for (var d2 = 0; d2 < w1.length; d2++) x.fillText(w1[d2], 580, 1036 + d2 * 32);

      // 찰떡 메이트
      x.fillStyle = "#FF6A4D";
      x.font = "800 23px " + FONT;
      x.fillText("찰떡 소비 메이트 · " + M.name, 80, 1204);
      x.fillStyle = "#4C4038";
      x.font = "600 24px " + FONT;
      var ml = wrap(x, T.mate.why, W - 160, 2);
      for (var e = 0; e < ml.length; e++) x.fillText(ml[e], 80, 1248 + e * 34);

      x.textAlign = "center";
      x.fillStyle = "#A2948A";
      x.font = "600 22px " + FONT;
      x.fillText("1분 소비 테스트 · 월하 · 재미로 보는 테스트", W / 2, H - 44);

      return cv;
    });
  }

  function shareText() {
    var sc = score(state.ans);
    var T = TYPES[sc.key] || TYPES.PSM;
    var M = TYPES[T.mate.key];
    function dom(a, b, v) {
      var p = pct(v, sc.n);
      return p >= 50 ? a + " " + p + "%" : b + " " + (100 - p) + "%";
    }
    return [
      "내 소비 캐릭터는 「" + T.name + "」 " + T.emoji,
      T.tag,
      dom("계획형", "즉흥형", sc.p) + " · " + dom("아끼는 편", "쓰는 편", sc.s) + " · " + dom("나 중심", "관계 중심", sc.m),
      "찰떡 소비 메이트는 " + M.name + "!",
      "",
      "1분 소비 테스트 · 월하 (재미로 보는 테스트)"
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
      var file = new File([ blob ], "1분소비테스트.png", { type: "image/png" });
      if (navigator.canShare && navigator.canShare({ files: [ file ] })) {
        btn.hidden = false;
        btn.onclick = function () {
          navigator.share({ files: [ file ], text: shareText() }).catch(function () {});
        };
      }
    } catch (e) {}
  }

  document.getElementById("btn-card").addEventListener("click", openShare);
  document.getElementById("btn-sheet-close").addEventListener("click", function () { sheet.hidden = true; });
  sheet.addEventListener("click", function (e) { if (e.target === sheet) sheet.hidden = true; });

  /* ── 시작 · 다시 ───────────────────────────── */
  document.getElementById("btn-start").addEventListener("click", function () {
    state.ans = [];
    state.idx = 0;
    renderQuiz();
    show("quiz");
  });

  document.getElementById("btn-again").addEventListener("click", function () {
    state.ans = [];
    state.idx = 0;
    renderQuiz();
    show("quiz");
  });

  document.getElementById("btn-resume").addEventListener("click", function () {
    var s = loadStore();
    if (s.ans && s.ans.length) {
      state.ans = s.ans;
      state.key = s.key;
      renderResult();
      show("result");
    }
  });

  /* ── 초기화 ───────────────────────────────── */
  document.getElementById("hero-art").innerHTML = heroSVG();

  var store = loadStore();
  if (store.done && store.ans && store.ans.length) {
    document.getElementById("btn-resume").hidden = false;
    state.ans = store.ans;
    state.key = store.key || score(store.ans).key;
    renderResult();
  } else {
    renderResult();
  }
  show("start");

  if (window.TK) {
    window.TK.init({
      appName: APP,
      deepAdGroupId: AD_GROUP,
      notifyTemplateCode: NOTIFY_CODE,
      shareText: shareText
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
})();
