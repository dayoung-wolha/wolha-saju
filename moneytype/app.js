/* 월하 · 1분 돈길 테스트 — 앱 로직 (서버·AI 없이 기기 안에서만 계산) */
(function () {
  "use strict";

  var KEY = "wolha.moneytype.v1";
  var APP = "wolha-moneytype";
  var AD_GROUP = "ait.v2.live.1f14040961284a96";
  var NOTIFY_CODE = "wolha-moneytype-daily";

  /* ── 문항 ─────────────────────────────────── */
  var QUIZ = [
    { q: "여윳돈 벌 아이디어가 떠오른 주말이에요. 제일 끌리는 건?",
      opts: [
        { t: "내가 잘하는 걸로 하나 만들어 꾸준히 올려볼래요", c: "MHP", i: "✍️" },
        { t: "안 쓰는 물건·포인트부터 오늘 바로 정리해요", c: "LHI", i: "🪙" },
        { t: "친구랑 같이 채널 하나 만들어볼래요", c: "MTP", i: "🤝" },
        { t: "요즘 뜨는 걸 빠르게 소개해서 반응 보는 재미", c: "LTI", i: "📣" }
      ] },
    { q: "새 부업을 알게 됐어요. 가장 먼저 하는 행동은?",
      opts: [
        { t: "일단 오늘 밤에 하나 만들어서 올려봐요", c: "MHI", i: "⚡" },
        { t: "한 달 계획표부터 그리고 시작해요", c: "LHP", i: "🧮" },
        { t: "같이 할 사람부터 찾아서 판을 벌여요", c: "MTI", i: "🎪" },
        { t: "이미 하는 사람 이야기부터 차근차근 들어봐요", c: "LTP", i: "📚" }
      ] },
    { q: "돈이 안 되는 시기가 왔어요. 나를 다시 움직이게 하는 건?",
      opts: [
        { t: "내 기록이 쌓이는 걸 보는 재미", c: "MHP", i: "📈" },
        { t: "오늘 당장 잔돈이라도 들어오는 짜릿함", c: "LHI", i: "🪙" },
        { t: "같이 하는 사람들과의 다음 약속", c: "MTP", i: "🤝" },
        { t: "누가 내 걸 보고 반응해줄 때", c: "LTI", i: "💬" }
      ] },
    { q: "부업을 고를 때 제일 중요한 건?",
      opts: [
        { t: "내가 오래 할 수 있는 것", c: "MHP", i: "🌱" },
        { t: "지금 사람들이 많이 찾는 것", c: "LTI", i: "🔥" },
        { t: "한 번 익히면 계속 굴러가는 것", c: "LHP", i: "⚙️" },
        { t: "새롭고 재미있는 것", c: "MTI", i: "✨" }
      ] },
    { q: "친구가 \"나도 돈 벌고 싶어\"라고 해요. 나는?",
      opts: [
        { t: "내가 아는 방법을 순서대로 알려줘요", c: "LTP", i: "📚" },
        { t: "같이 당장 뭐라도 시작해보자고 해요", c: "MTI", i: "🎪" },
        { t: "내가 해본 것 하나만 콕 집어 알려줘요", c: "MHI", i: "💡" },
        { t: "오늘 바로 할 수 있는 소액 일을 알려줘요", c: "LHI", i: "🪙" }
      ] },
    { q: "첫 수입이 들어왔어요. 어떻게 할까요?",
      opts: [
        { t: "다음 준비에 쓰려고 따로 모아둬요", c: "MHP", i: "🏦" },
        { t: "바로 다음 일감을 찾아봐요", c: "LHI", i: "🔍" },
        { t: "같이 한 사람들과 나눠요", c: "MTP", i: "🤝" },
        { t: "기분 좋으니까 한턱 쏴요", c: "LTI", i: "🎉" }
      ] },
    { q: "1년 뒤, 어떤 모습이면 만족할까요?",
      opts: [
        { t: "내 작업물이 조용히 쌓여 있는 모습", c: "MHP", i: "🗂️" },
        { t: "매달 정해진 돈이 들어오는 구조", c: "LHP", i: "🧮" },
        { t: "같이 하는 사람들과 작게라도 팀이 된 모습", c: "MTP", i: "🤝" },
        { t: "여러 가지를 재미있게 오가며 하는 모습", c: "LTI", i: "🎈" }
      ] }
  ];

  /* ── 8가지 돈길 캐릭터 ─────────────────────── */
  var TYPES = {
    MHP: {
      name: "콘텐츠 크리에이터형", emoji: "✍️",
      tag: "내가 만든 걸 조용히 쌓아 두는 사람",
      sum: "머릿속 생각을 글로, 그림으로, 영상으로 꺼내놓는 데 익숙한 타입이에요. 남들보다 느려 보여도 한 번 시작한 걸 몇 달씩 이어가고, 쌓인 기록이 결국 내 이름값이 돼요.",
      good: ["한 번 시작하면 오래 이어가요", "내 이름으로 남는 결과물을 만들어요"],
      weak: ["완성도에 막혀 첫 올리기를 미뤄요", "'이 정도면 됐지'에서 멈춰 반응을 못 받아요"],
      routes: [
        { n: "기록형 글·영상 채널", how: "휴대폰 메모장 하나로 시작해요. 오늘 겪은 일을 세 줄로 쓰고, 그중 한 줄을 다듬어 올리는 것부터.", why: "완성도보다 꾸준함이 무기인 나에게 가장 잘 맞아요." },
        { n: "내가 정리한 자료 나눔", how: "자주 쓰는 체크리스트·양식을 하나 만들어 두고, 반응이 오는 것만 다듬어 올려요.", why: "만드는 과정 자체가 즐거운 성향과 맞아요." }
      ],
      mate: { key: "MTI", why: "크리에이터가 조용히 쌓는 동안, 기획자가 '언제 어떻게 보여줄지'를 정해줘요." },
      tips: ["오늘 만든 초안 하나를 '완성 전' 상태로 올려보기", "지난 글·영상 중 반응 좋았던 것 하나만 다시 다듬기", "다음 콘텐츠 주제 세 개를 메모에 적어두기"],
      checks: ["초안 하나 올리기", "지난 작업물 하나 다시 보기", "다음 주제 세 개 적기", "올린 링크 한 곳에 모아두기"],
      tipsDay: [
        "오늘은 30분만 써서 초안 하나를 끝까지 써보세요.",
        "잘 된 것 하나를 골라 왜 잘 됐는지 한 줄 적어보세요.",
        "오늘은 남의 콘텐츠 하나를 보고 배운 점만 적어두세요."
      ]
    },
    MHI: {
      name: "아이디어 뱅크형", emoji: "💡",
      tag: "번뜩이면 바로 만들어보는 사람",
      sum: "새로운 게 보이면 손이 먼저 가는 타입이에요. 시작이 빠른 대신 마무리에서 힘이 빠지기 쉬워서, 하나를 끝까지 가는 연습이 돈길을 바꿔요.",
      good: ["아이디어가 마르지 않아요", "첫 시도가 남들보다 빨라요"],
      weak: ["새것만 찾다 아무것도 안 남아요", "재료·강의를 사 모으느라 오히려 돈이 나가요"],
      routes: [
        { n: "1주 실험 노트", how: "일주일에 하나씩만 시도하고, 끝나면 '남길 것 하나'만 골라 기록으로 남겨요. 재료비는 0원으로 고정해요.", why: "빠른 시도가 강점인 나에게 맞는 방식이에요." },
        { n: "만든 조각 모아 올리기", how: "중간에 접은 결과물도 버리지 말고 한곳에 모아 두고, 완성된 것만 골라 올려요.", why: "벌여놓은 것들이 자산이 되는 구조예요." }
      ],
      mate: { key: "LHP", why: "번뜩임을 굴러가는 일정으로 바꿔주는 사람이 옆에 있으면 결과가 남아요." },
      tips: ["지금 벌여둔 시도 중 하나만 골라 마무리하기", "새 강의·재료 결제는 사흘 미루기", "실험 노트에 '오늘 배운 것' 한 줄 남기기"],
      checks: ["벌여둔 일 하나 끝내기", "새로 사고 싶은 것 장바구니에만 담기", "오늘 배운 것 한 줄 적기", "접은 시도에서 건진 것 하나 적기"],
      tipsDay: [
        "오늘은 새로 시작하는 대신, 하던 것 하나를 끝내보세요.",
        "벌여둔 일 중 제일 오래된 것 하나만 손대보세요.",
        "오늘은 재료를 사는 대신 이미 있는 걸로 만들어보세요."
      ]
    },
    MTP: {
      name: "크루 크리에이터형", emoji: "🤝",
      tag: "사람과 함께 만들 때 힘이 나는 사람",
      sum: "혼자보다 둘, 셋일 때 결과물이 커지는 타입이에요. 같이 하는 재미로 오래 가지만, 역할과 몫을 처음에 정하지 않으면 사이가 상해요.",
      good: ["같이 할수록 결과물이 커져요", "사람을 모으고 분위기를 만드는 힘이 있어요"],
      weak: ["역할이 흐려져 일이 한쪽으로 몰려요", "수입 나누는 말을 안 해두고 나중에 서운해져요"],
      routes: [
        { n: "친구와 함께하는 공동 채널", how: "한 사람은 만들고 한 사람은 올리는 식으로 역할을 나눠서, 주 1회만 같이 올려요.", why: "함께할 때 오래 가는 성향과 맞아요." },
        { n: "취미 기반 모임 콘텐츠", how: "동네·취미 모임에서 나온 이야기를 짧게 정리해 공유해요. 장소와 재료는 이미 있는 걸 써요.", why: "사람 사이에서 나온 게 콘텐츠가 돼요." }
      ],
      mate: { key: "MHP", why: "크루가 사람을 모으면, 크리에이터가 꾸준히 남기는 일을 맡아줘요." },
      tips: ["같이 하는 사람과 역할·몫을 오늘 말로 정리하기", "이번 주에 올릴 것 하나만 같이 정하기", "혼자 떠안은 일 하나를 나눠 맡기기"],
      checks: ["역할 정리한 메모 공유하기", "이번 주 같이 할 것 하나 정하기", "지난 결과물 함께 보기", "다음 달 몫 이야기 꺼내기"],
      tipsDay: [
        "오늘은 혼자 하던 일 하나를 나눠 맡겨보세요.",
        "같이 하는 사람에게 고맙다고 먼저 말해보세요.",
        "오늘은 역할을 글로 적어 서로 확인해보세요."
      ]
    },
    MTI: {
      name: "이벤트 기획자형", emoji: "🎪",
      tag: "재미있는 판을 빠르게 벌리는 사람",
      sum: "번뜩이는 아이디어를 사람들과 바로 판으로 만드는 타입이에요. 한 번의 반응은 크지만, 다음 판을 준비하지 않으면 금방 잊혀요.",
      good: ["판을 벌리는 추진력이 있어요", "사람을 즐겁게 만드는 감각이 있어요"],
      weak: ["기획만 하고 정산을 놓쳐요", "준비 비용이 먼저 나가요"],
      routes: [
        { n: "작은 오프라인 모임·클래스", how: "사람 4~6명, 두 시간짜리로 시작해요. 장소는 무료인 곳, 준비물은 참가자가 가져오는 방식.", why: "판 벌리는 힘이 그대로 무기가 돼요." },
        { n: "기간 정한 챌린지 콘텐츠", how: "'7일 동안 같이 해보기'처럼 끝이 정해진 기획을 하나 만들어 초대해요.", why: "기간이 있으면 끝까지 갈 수 있어요." }
      ],
      mate: { key: "LHP", why: "판을 벌리는 사람 옆에 계산과 일정을 챙기는 사람이 있으면 오래가요." },
      tips: ["다음 판 날짜를 오늘 정해두기", "준비 비용은 한도 정해서 쓰기", "끝나고 30분은 정산에 쓰기"],
      checks: ["다음 모임 날짜 정하기", "준비물 0원으로 바꿀 방법 찾기", "지난 모임 정산 마무리하기", "참여한 사람에게 감사 인사 보내기"],
      tipsDay: [
        "오늘은 새 기획보다 지난 판 정산부터 끝내보세요.",
        "준비물을 하나 줄여도 되는지 따져보세요.",
        "다음 판 날짜를 지금 정해두세요."
      ]
    },
    LHP: {
      name: "꼼꼼 N잡러형", emoji: "🧮",
      tag: "여러 일을 계획적으로 굴리는 사람",
      sum: "한 번 익힌 일을 여러 곳에 잘 붙여 쓰는 타입이에요. 안정적이지만, 일이 늘어날수록 내 시간이 먼저 닳아요.",
      good: ["한 번 배운 걸 여러 곳에 써요", "계획대로 끝내는 힘이 있어요"],
      weak: ["일을 다 받아서 내 시간이 남지 않아요", "단가를 낮게 잡고 오래 끌어요"],
      routes: [
        { n: "익힌 기술로 작은 일 여러 개", how: "이미 잘하는 일(문서 정리, 번역, 자료 조사 같은 것)을 작은 단위로 쪼개 한 곳에서 먼저 해봐요.", why: "계획적으로 굴리는 힘이 그대로 살아요." },
        { n: "안 쓰는 물건 정리 판매", how: "집에 있는 것부터 목록으로 만들고, 일주일에 몇 개씩만 올려요. 재료비 0원.", why: "작은 일을 꾸준히 쌓는 방식이 맞아요." }
      ],
      mate: { key: "MHI", why: "새 아이디어로 판을 넓혀주면, 굴러가는 일이 두 배가 돼요." },
      tips: ["이번 주에 할 일 세 개만 골라 달력에 넣기", "단가 낮은 일 하나는 정리해서 그만두기", "내 시간당 얼마인지 한 번 계산해보기"],
      checks: ["이번 주 할 일 3개 정하기", "안 쓰는 물건 3개 목록 만들기", "단가 다시 정하기", "일 마감 뒤 쉬는 시간 정해두기"],
      tipsDay: [
        "오늘은 받은 일 중 하나를 '안 하기'로 정해보세요.",
        "내 시간을 돈으로 계산해 한 번 적어보세요.",
        "오늘 할 일은 세 개까지만 정해보세요."
      ]
    },
    LHI: {
      name: "실속 절약형", emoji: "🪙",
      tag: "새는 돈부터 막는 사람",
      sum: "큰돈보다 잔돈을 잘 줍는 타입이에요. 안 쓰는 것 정리, 포인트·쿠폰 찾기처럼 바로 되는 일에 강하고, 그게 쌓이면 꽤 큰 차이가 돼요.",
      good: ["새는 돈을 금방 찾아내요", "작은 이득도 놓치지 않아요"],
      weak: ["아끼는 데만 집중해 버는 길을 안 봐요", "'얼마 안 되니까'로 계산을 안 해요"],
      routes: [
        { n: "안 쓰는 물건 정리 판매", how: "서랍부터 열어 '3개월 안 쓴 것'만 골라 한 번에 정리해요. 재료비 0원.", why: "바로 눈에 보이는 성과가 나오는 일이 맞아요." },
        { n: "포인트·쿠폰 정리 루틴", how: "매주 한 번 10분, 쌓인 포인트와 쿠폰을 확인하고 쓸 수 있는 것만 써요.", why: "짧고 반복되는 일에 강한 성향과 맞아요." }
      ],
      mate: { key: "LHP", why: "줍는 돈을 굴러가는 구조로 바꿔주는 사람이 옆에 있으면 좋아요." },
      tips: ["이번 주 쓸 수 있는 포인트·쿠폰 확인하기", "안 쓰는 물건 3개 골라 정리하기", "아낀 돈을 따로 모아두는 칸 만들기"],
      checks: ["포인트 잔액 확인하기", "안 쓰는 물건 3개 정리하기", "이번 달 구독 점검하기", "아낀 돈 기록해보기"],
      tipsDay: [
        "오늘은 10분만 써서 포인트·쿠폰부터 확인해보세요.",
        "아낀 돈을 세어보고 어디에 쓸지 정해보세요.",
        "오늘은 하나 사는 대신 하나 정리해보세요."
      ]
    },
    LTP: {
      name: "정보 큐레이터형", emoji: "📚",
      tag: "좋은 걸 찾아 알려주는 사람",
      sum: "내가 아는 것과 좋은 정보를 정리해서 남에게 건네는 타입이에요. 신뢰를 쌓는 데 강하고, 그 신뢰가 결국 내 몫을 만들어요.",
      good: ["정보를 믿을 수 있게 정리해요", "꾸준히 알려줘서 신뢰를 쌓아요"],
      weak: ["정보만 모으고 정리를 미뤄요", "공짜로 다 알려주고 나를 안 챙겨요"],
      routes: [
        { n: "주제 하나 정해 정리 노트", how: "내가 잘 아는 주제 하나만 골라, 매주 한 편씩 짧게 정리해 올려요.", why: "꾸준한 정리가 신뢰가 되는 성향과 맞아요." },
        { n: "좋은 것 링크 정리 공유", how: "내가 실제로 써본 것만 골라 이유와 함께 짧게 소개해요.", why: "사람에게 건네는 일이 즐거운 성향과 맞아요." }
      ],
      mate: { key: "MTI", why: "정리한 걸 판으로 만들어 사람을 모아주는 사람과 잘 맞아요." },
      tips: ["정리해둔 정보 중 하나만 오늘 올리기", "내가 써본 것만 소개하는 원칙 지키기", "알려준 것 중 반응 좋은 것 다시 다듬기"],
      checks: ["주제 하나 정하기", "정리해둔 글 하나 올리기", "안 써본 것은 소개하지 않기", "반응 온 것 하나 다시 보기"],
      tipsDay: [
        "오늘은 모으기만 한 정보 하나를 정리해 올려보세요.",
        "내가 실제로 써본 것 하나만 소개해보세요.",
        "알려준 것 중 하나는 내 몫으로 남겨두세요."
      ]
    },
    LTI: {
      name: "입소문 마케터형", emoji: "📣",
      tag: "말로 퍼뜨리는 게 즐거운 사람",
      sum: "좋은 걸 보면 알리고 싶고, 사람들 반응이 곧 에너지인 타입이에요. 관계가 자산이지만, 무료로 다 해주다 지치기 쉬워요.",
      good: ["사람들 사이에서 말이 퍼지게 해요", "관계를 오래 이어가요"],
      weak: ["호의로 시작해 무료로만 해줘요", "약속한 마감을 잊어버려요"],
      routes: [
        { n: "좋아하는 것 소개하는 계정", how: "내가 진짜 좋아하는 것만 골라 하루 한 줄 소개해요. 0원으로 바로 시작.", why: "말로 퍼뜨리는 힘이 그대로 살아요." },
        { n: "동네 가게·서비스 소개 글", how: "자주 가는 곳 몇 곳을 골라 솔직한 후기 형식으로 써요. 먼저 직접 가본 곳만.", why: "관계에서 시작하는 방식이 맞아요." }
      ],
      mate: { key: "MHP", why: "꾸준히 쌓아주는 사람과 짝이 되면 입소문이 오래가요." },
      tips: ["오늘 소개할 것 하나 정해 한 줄 쓰기", "무료로 해주던 일 하나에 조건 붙이기", "약속한 마감을 캘린더에 넣기"],
      checks: ["소개 글 한 줄 쓰기", "무료로 해준 일 정리해보기", "약속 마감 캘린더에 넣기", "고맙다고 말해준 사람 기억하기"],
      tipsDay: [
        "오늘은 좋아하는 것 하나를 한 줄로 소개해보세요.",
        "다 해주는 대신 '여기까지만'을 말해보세요.",
        "약속한 것 하나를 오늘 미리 끝내보세요."
      ]
    }
  };

  var PAL = {
    MHP: { tint: "#E8F5EC", deep: "#1E7A4E", soft: "#C3E6D0", accent: "#F2A93B" },
    MHI: { tint: "#FFF4DA", deep: "#B9850F", soft: "#F6DFAC", accent: "#2AA37A" },
    MTP: { tint: "#E6F1FB", deep: "#2C6FB8", soft: "#C6DDF4", accent: "#F2A93B" },
    MTI: { tint: "#FDEDE3", deep: "#C05A26", soft: "#F6D3BE", accent: "#2FA37F" },
    LHP: { tint: "#EDEAF9", deep: "#5B49B8", soft: "#D6CFF2", accent: "#F2A93B" },
    LHI: { tint: "#FBF1D5", deep: "#A87C08", soft: "#F2E0A6", accent: "#22936B" },
    LTP: { tint: "#E4F3F1", deep: "#1D7E76", soft: "#BFE5E1", accent: "#F0A63C" },
    LTI: { tint: "#FCE9EE", deep: "#B94A6C", soft: "#F5CBD6", accent: "#2E9E78" }
  };

  /* ── 그림 (인라인 SVG · 외부 이미지 없음) ──── */
  function spark(x, y, s, color, op) {
    var w = s * 0.34;
    return '<path d="M' + x + " " + (y - s) + " L" + (x + w) + " " + y + " L" + x + " " + (y + s) +
      " L" + (x - w) + " " + y + ' Z" fill="' + color + '" opacity="' + (op || ".95") + '"/>';
  }
  function coin(x, y, r, deep, accent) {
    return '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="' + accent + '"/>' +
      '<circle cx="' + x + '" cy="' + y + '" r="' + (r - 4) + '" fill="none" stroke="#FFFFFF" stroke-opacity=".55" stroke-width="2.5"/>' +
      '<rect x="' + (x - r * 0.18) + '" y="' + (y - r * 0.42) + '" width="' + (r * 0.36) + '" height="' + (r * 0.84) + '" rx="' + (r * 0.18) + '" fill="' + deep + '" opacity=".55"/>';
  }

  function artInner(k) {
    var c = PAL[k];
    if (k === "MHP") {
      return '<rect x="66" y="46" width="108" height="138" rx="14" fill="#FFFFFF" stroke="' + c.deep + '" stroke-width="5"/>' +
        '<rect x="84" y="76" width="72" height="9" rx="4.5" fill="' + c.soft + '"/>' +
        '<rect x="84" y="98" width="58" height="9" rx="4.5" fill="' + c.soft + '"/>' +
        '<rect x="84" y="120" width="66" height="9" rx="4.5" fill="' + c.soft + '"/>' +
        '<g transform="rotate(24 168 132)"><rect x="160" y="86" width="16" height="66" rx="6" fill="' + c.accent + '"/>' +
        '<path d="M160 152 h16 l-8 16z" fill="' + c.deep + '"/><rect x="160" y="86" width="16" height="10" rx="4" fill="' + c.deep + '"/></g>' +
        spark(186, 66, 10, c.accent) + spark(56, 120, 7, c.accent, ".7");
    }
    if (k === "MHI") {
      return '<path d="M120 40 a44 44 0 0 1 26 79 v14 h-52 v-14 a44 44 0 0 1 26 -79z" fill="#FFFFFF" stroke="' + c.deep + '" stroke-width="5"/>' +
        '<rect x="99" y="140" width="42" height="13" rx="6" fill="' + c.deep + '"/>' +
        '<rect x="104" y="158" width="32" height="11" rx="5.5" fill="' + c.soft + '"/>' +
        '<path d="M120 74 l7 16 17 2 -13 12 4 17 -15 -9 -15 9 4 -17 -13 -12 17 -2z" fill="' + c.accent + '"/>' +
        spark(176, 58, 11, c.accent) + spark(64, 78, 8, c.accent, ".75") + spark(188, 122, 7, c.deep, ".4");
    }
    if (k === "MTP") {
      return '<circle cx="96" cy="108" r="34" fill="#FFFFFF" stroke="' + c.deep + '" stroke-width="5"/>' +
        '<circle cx="146" cy="108" r="34" fill="none" stroke="' + c.accent + '" stroke-width="5"/>' +
        '<path d="M120 96 a34 34 0 0 1 22 34" fill="none" stroke="' + c.soft + '" stroke-width="5"/>' +
        '<rect x="86" y="152" width="70" height="12" rx="6" fill="' + c.deep + '" opacity=".22"/>' +
        coin(170, 64, 17, c.deep, c.accent) +
        spark(58, 62, 9, c.accent, ".8");
    }
    if (k === "MTI") {
      return '<path d="M56 62 h128" stroke="' + c.deep + '" stroke-width="5" stroke-linecap="round"/>' +
        '<path d="M72 62 l16 30 16 -30z" fill="' + c.accent + '"/>' +
        '<path d="M112 62 l16 30 16 -30z" fill="' + c.deep + '" opacity=".75"/>' +
        '<path d="M152 62 l16 30 16 -30z" fill="' + c.soft + '" stroke="' + c.deep + '" stroke-width="3"/>' +
        '<rect x="92" y="104" width="56" height="60" rx="10" fill="#FFFFFF" stroke="' + c.deep + '" stroke-width="5"/>' +
        '<rect x="108" y="160" width="24" height="12" rx="5" fill="' + c.deep + '"/>' +
        coin(166, 140, 16, c.deep, c.accent) +
        spark(60, 130, 8, c.accent, ".8");
    }
    if (k === "LHP") {
      return '<rect x="62" y="62" width="104" height="122" rx="14" fill="#FFFFFF" stroke="' + c.deep + '" stroke-width="5"/>' +
        '<rect x="78" y="82" width="72" height="24" rx="6" fill="' + c.soft + '"/>' +
        '<circle cx="94" cy="128" r="8" fill="' + c.accent + '"/><circle cx="118" cy="128" r="8" fill="' + c.accent + '"/><circle cx="142" cy="128" r="8" fill="' + c.accent + '"/>' +
        '<circle cx="94" cy="152" r="8" fill="' + c.soft + '"/><circle cx="118" cy="152" r="8" fill="' + c.soft + '"/><circle cx="142" cy="152" r="8" fill="' + c.soft + '"/>' +
        coin(180, 168, 20, c.deep, c.accent) +
        spark(184, 62, 9, c.accent, ".85");
    }
    if (k === "LHI") {
      return '<path d="M70 92 h100 l-9 74 a12 12 0 0 1 -12 11 H91 a12 12 0 0 1 -12 -11z" fill="' + c.soft + '" stroke="' + c.deep + '" stroke-width="5" stroke-linejoin="round"/>' +
        '<rect x="62" y="82" width="116" height="16" rx="8" fill="' + c.deep + '"/>' +
        '<rect x="112" y="60" width="16" height="22" rx="5" fill="' + c.deep + '" opacity=".5"/>' +
        coin(112, 132, 21, c.deep, "#FFFFFF") +
        coin(152, 156, 15, c.deep, c.accent) +
        spark(186, 76, 9, c.accent, ".85") + spark(56, 140, 7, c.accent, ".6");
    }
    if (k === "LTP") {
      return '<rect x="64" y="58" width="94" height="120" rx="10" fill="#FFFFFF" stroke="' + c.deep + '" stroke-width="5"/>' +
        '<rect x="150" y="58" width="16" height="120" rx="6" fill="' + c.deep + '"/>' +
        '<path d="M150 58 h16 v26 l-8 -7 -8 7z" fill="' + c.accent + '"/>' +
        '<rect x="80" y="84" width="60" height="8" rx="4" fill="' + c.soft + '"/>' +
        '<rect x="80" y="104" width="48" height="8" rx="4" fill="' + c.soft + '"/>' +
        '<rect x="80" y="124" width="56" height="8" rx="4" fill="' + c.soft + '"/>' +
        coin(178, 158, 19, c.deep, c.accent) +
        spark(186, 78, 8, c.accent, ".8");
    }
    return '<path d="M74 96 h22 l30 44 a10 10 0 0 0 16 0 l30 -44 h22" fill="none" stroke="' + c.deep + '" stroke-width="6" stroke-linejoin="round" stroke-linecap="round"/>' +
      '<path d="M74 96 l-14 -20 h30z" fill="' + c.accent + '" transform="rotate(-6 70 86)"/>' +
      '<rect x="86" y="112" width="52" height="20" rx="10" fill="' + c.soft + '" opacity=".6"/>' +
      '<rect x="126" y="140" width="52" height="20" rx="10" fill="' + c.soft + '" opacity=".45"/>' +
      spark(176, 74, 11, c.accent) + spark(60, 132, 8, c.accent, ".7") + coin(184, 158, 15, c.deep, c.accent);
  }

  function artSVG(k, size) {
    var c = PAL[k];
    return '<svg viewBox="0 0 240 240" width="' + (size || 150) + '" height="' + (size || 150) + '" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="' + TYPES[k].name + ' 캐릭터">' +
      '<circle cx="120" cy="120" r="106" fill="' + c.tint + '"/>' +
      '<circle cx="120" cy="120" r="106" fill="none" stroke="' + c.soft + '" stroke-width="3"/>' +
      artInner(k) + "</svg>";
  }

  function heroSVG() {
    return '<svg viewBox="0 0 320 200" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="동전이 놓인 돈길 그림">' +
      '<ellipse cx="160" cy="178" rx="104" ry="12" fill="#D9C9A4" opacity=".3"/>' +
      '<path d="M34 170 C 78 170 74 128 112 124 C 152 119 150 76 196 72 C 224 70 240 60 252 46" fill="none" stroke="#CFE3CE" stroke-width="30" stroke-linecap="round"/>' +
      '<path d="M34 170 C 78 170 74 128 112 124 C 152 119 150 76 196 72 C 224 70 240 60 252 46" fill="none" stroke="#FFFFFF" stroke-width="16" stroke-linecap="round" stroke-dasharray="1 22"/>' +
      coin(112, 124, 20, "#8A5E0C", "#F2A93B") +
      coin(196, 72, 16, "#8A5E0C", "#FFD066") +
      coin(60, 158, 13, "#0F5F47", "#8FD6B4") +
      '<path d="M252 46 v-26 h22 v26" fill="none" stroke="#17795B" stroke-width="4" stroke-linejoin="round"/>' +
      '<path d="M252 22 h22 v12 h-22z" fill="#17795B"/>' +
      spark(276, 96, 10, "#F2A93B") + spark(42, 74, 8, "#8FD6B4", ".9") + spark(282, 152, 7, "#F2A93B", ".8") +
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
    var m = 0, t = 0, p = 0;
    for (var i = 0; i < ans.length; i++) {
      var c = ans[i] || "MHP";
      if (c.charAt(0) === "M") m++;
      if (c.charAt(1) === "T") t++;
      if (c.charAt(2) === "P") p++;
    }
    var n = ans.length || 7;
    var key = (m >= 4 ? "M" : "L") + (t >= 4 ? "T" : "H") + (p >= 4 ? "P" : "I");
    return { m: m, t: t, p: p, key: key, n: n };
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
    var T = TYPES[sc.key] || TYPES.MHP;
    var M = TYPES[T.mate.key];
    var mc = PAL[T.mate.key];

    document.getElementById("res-title").textContent = T.name;
    document.getElementById("res-tag").textContent = T.tag;
    document.getElementById("char-art").innerHTML = artSVG(sc.key, 150);
    document.getElementById("char-sum").textContent = T.sum;

    var axes = [
      { a: "만들기", b: "연결·거래", v: sc.m, color: "#17795B" },
      { a: "혼자", b: "함께", v: sc.n - sc.t, color: "#2C6FB8" },
      { a: "차곡차곡", b: "번개", v: sc.p, color: "#D29208" }
    ];
    for (var i = 0; i < 3; i++) {
      var ax = axes[i], left = pct(ax.v, sc.n), right = 100 - left;
      var domName = left >= 50 ? ax.a : ax.b, domPct = left >= 50 ? left : right;
      var subName = left >= 50 ? ax.b : ax.a, subPct = 100 - domPct;
      document.getElementById("axis-l-" + i).textContent = domName + " " + domPct + "%";
      document.getElementById("axis-r-" + i).textContent = subName + " " + subPct + "%";
      var fill = document.getElementById("axis-fill-" + i);
      fill.style.background = "linear-gradient(90deg," + ax.color + "aa," + ax.color + ")";
      fill.style.width = domPct + "%";
    }

    document.getElementById("res-good").innerHTML = T.good.map(function (g) { return "<li>" + g + "</li>"; }).join("");
    document.getElementById("res-weak").innerHTML = T.weak.map(function (g) { return "<li>" + g + "</li>"; }).join("");

    document.getElementById("res-routes").innerHTML = T.routes.map(function (r, i) {
      return '<article class="route">' +
        '<div class="route-top"><span class="route-no">' + (i + 1) + '</span><p class="route-n">' + r.n + "</p></div>" +
        '<p class="route-how">' + r.how + "</p>" +
        '<p class="route-why">' + r.why + "</p></article>";
    }).join("");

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
      "광고를 보면 「" + T.name + "」에게 맞는 상황별 돈길 액션 팁 3개와 오늘 해볼 체크리스트가 열려요.";

    renderPlan(sc.key, T);
  }

  /* ── 오늘의 돈길 액션 플랜 (리워드 광고) ───── */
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

    if (unlocked) { lock.hidden = true; body.hidden = false; }
    else { lock.hidden = false; body.hidden = true; }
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
    var sc = score(state.ans);
    var T = TYPES[sc.key] || TYPES.MHP;
    var M = TYPES[T.mate.key];
    var c = PAL[sc.key];

    return svgImage(artSVG(sc.key, 260)).then(function (img) {
      var cv = document.createElement("canvas");
      cv.width = W; cv.height = H;
      var x = cv.getContext("2d");

      x.fillStyle = "#FFFCF3";
      x.fillRect(0, 0, W, H);

      x.textAlign = "left";
      x.fillStyle = "#2A2318";
      x.font = "800 36px " + FONT;
      x.fillText("1분 돈길 테스트", 80, 108);
      x.textAlign = "right";
      x.fillStyle = "#A2957F";
      x.font = "700 26px " + FONT;
      x.fillText("월하", W - 80, 108);

      if (img) x.drawImage(img, W / 2 - 120, 148, 240, 240);
      else {
        x.beginPath(); x.arc(W / 2, 268, 118, 0, Math.PI * 2);
        x.fillStyle = c.tint; x.fill();
      }

      x.textAlign = "center";
      x.fillStyle = "#17795B";
      x.font = "800 28px " + FONT;
      x.fillText("나의 돈길 캐릭터", W / 2, 456);

      x.fillStyle = "#2A2318";
      x.font = "800 62px " + FONT;
      x.fillText(T.name, W / 2, 524);

      x.fillStyle = "#7A6C57";
      x.font = "600 27px " + FONT;
      var tl = wrap(x, T.tag, W - 240, 2);
      for (var i = 0; i < tl.length; i++) x.fillText(tl[i], W / 2, 574 + i * 37);

      // 돈길 지도
      roundRect(x, 80, 640, W - 160, 216, 36);
      x.fillStyle = "#FFFFFF"; x.fill();
      x.strokeStyle = "#F0E6D2"; x.lineWidth = 2; x.stroke();

      var rows = [
        { a: "만들기", b: "연결·거래", v: sc.m, col: "#17795B" },
        { a: "혼자", b: "함께", v: sc.n - sc.t, col: "#2C6FB8" },
        { a: "차곡차곡", b: "번개", v: sc.p, col: "#D29208" }
      ];
      for (var r = 0; r < rows.length; r++) {
        var row = rows[r], y = 688 + r * 62, lp = pct(row.v, sc.n);
        var dom = lp >= 50 ? row.a : row.b;
        var dp = lp >= 50 ? lp : 100 - lp;
        x.textAlign = "left";
        x.fillStyle = "#2A2318";
        x.font = "800 26px " + FONT;
        x.fillText(dom, 120, y + 8);

        roundRect(x, 284, y - 10, 540, 18, 9);
        x.fillStyle = "#F4EEDF"; x.fill();
        roundRect(x, 284, y - 10, Math.max(18, 540 * dp / 100), 18, 9);
        x.fillStyle = row.col; x.fill();

        x.textAlign = "right";
        x.fillStyle = "#2A2318";
        x.font = "800 26px " + FONT;
        x.fillText(dp + "%", W - 120, y + 9);
      }

      // 0원 루트
      x.textAlign = "left";
      x.fillStyle = "#8A5E0C";
      x.font = "800 25px " + FONT;
      x.fillText("0원으로 시작하는 부업 루트", 80, 884);
      for (var t = 0; t < 2; t++) {
        x.fillStyle = "#17795B";
        x.font = "800 27px " + FONT;
        x.fillText((t + 1) + ". " + T.routes[t].n, 80, 932 + t * 48);
      }

      // 돈 새는 습관
      x.fillStyle = "#C2502F";
      x.font = "800 24px " + FONT;
      x.fillText("피해야 할 돈 새는 습관", 80, 1036);
      x.fillStyle = "#463C2C";
      x.font = "600 24px " + FONT;
      for (var w2 = 0; w2 < 2; w2++) {
        var wl = wrap(x, T.weak[w2], W - 170, 1);
        if (wl.length) x.fillText("· " + wl[0], 84, 1074 + w2 * 36);
      }

      // 찰떡 파트너
      x.fillStyle = "#17795B";
      x.font = "800 24px " + FONT;
      x.fillText("찰떡 파트너 · " + M.name, 80, 1162);
      x.fillStyle = "#7A6C57";
      x.font = "600 23px " + FONT;
      var ml = wrap(x, T.mate.why, W - 170, 2);
      for (var m2 = 0; m2 < ml.length; m2++) x.fillText(ml[m2], 84, 1200 + m2 * 33);

      x.textAlign = "center";
      x.fillStyle = "#A2957F";
      x.font = "600 22px " + FONT;
      x.fillText("1분 돈길 테스트 · 월하 · 재미로 보는 테스트", W / 2, H - 44);

      return cv;
    });
  }

  function shareText() {
    var sc = score(state.ans);
    var T = TYPES[sc.key] || TYPES.MHP;
    var M = TYPES[T.mate.key];
    function dom(a, b, v) {
      var p = pct(v, sc.n);
      return p >= 50 ? a + " " + p + "%" : b + " " + (100 - p) + "%";
    }
    return [
      "내 돈길 캐릭터는 「" + T.name + "」 " + T.emoji,
      T.tag,
      dom("만들기", "연결·거래", sc.m) + " · " + dom("혼자", "함께", sc.t) + " · " + dom("차곡차곡", "번개", sc.p),
      "찰떡 파트너는 " + M.name + "!",
      "",
      "1분 돈길 테스트 · 월하 (재미로 보는 테스트)"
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
      var file = new File([ blob ], "1분돈길테스트.png", { type: "image/png" });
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
