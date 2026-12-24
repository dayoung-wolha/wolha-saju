/* 1분 번아웃 테스트 — 서버·외부 API·외부 이미지 없이 도는 정적 미니앱 */
(function () {
  "use strict";

  var KEY = "wolha.burnout.v1";
  var APP = "wolha-burnout";
  var AD_GROUP = "ait.v2.live.0920db1d38d941e9";
  var NOTIFY_CODE = "wolha-burnout-daily";

  /* ── 문항 (7문항 · 선택지 가중치 0~3 · 3문항은 사람/혼자 성향 표시) ── */
  var QUIZ = [
    {
      q: "아침에 알람이 울리면 제일 먼저 드는 생각은?",
      opts: [
        { i: "☀", t: "좋아, 오늘 할 일 시작해 볼까", v: 0 },
        { i: "😴", t: "5분만… 조금만 더", v: 1 },
        { i: "😑", t: "벌써부터 하루가 길게 느껴져", v: 2 },
        { i: "🫠", t: "일어나는 것부터가 숙제 같아", v: 3 }
      ]
    },
    {
      q: "요즘 나를 가장 지치게 하는 건?",
      opts: [
        { i: "📚", t: "끝나지 않는 할 일과 마감", v: 3, f: "혼" },
        { i: "👀", t: "사람들 사이 눈치와 기싸움", v: 2, f: "사" },
        { i: "🌫", t: "아무 일도 없는데 드는 무기력", v: 1, f: "혼" },
        { i: "🙌", t: "요즘은 사람 만나면 오히려 기운이 나", v: 0, f: "사" }
      ]
    },
    {
      q: "일·공부·집안일 중간에 자주 드는 생각은?",
      opts: [
        { i: "🎈", t: "이거 끝나면 뭐 하고 놀지", v: 0 },
        { i: "🛏", t: "빨리 끝내고 눕고 싶다", v: 1 },
        { i: "❓", t: "이걸 왜 하고 있지", v: 2 },
        { i: "🚪", t: "다 놓고 나가 버리고 싶다", v: 3 }
      ]
    },
    {
      q: "주말이 생기면 제일 먼저 하는 건?",
      opts: [
        { i: "🎨", t: "하고 싶던 걸 하나 제대로 한다", v: 0 },
        { i: "🗓", t: "밀린 약속과 모임을 챙긴다", v: 1 },
        { i: "📱", t: "계획 없이 휴대폰만 본다", v: 2 },
        { i: "🫥", t: "연락 다 끊고 누워만 있고 싶다", v: 3 }
      ]
    },
    {
      q: "에너지가 뚝 빠지는 순간은?",
      opts: [
        { i: "💬", t: "단체 대화 한복판에 있을 때", v: 1, f: "사" },
        { i: "🗯", t: "누가 내 일에 이래라저래라 할 때", v: 2, f: "사" },
        { i: "🗻", t: "혼자 감당할 일이 산더미처럼 쌓였을 때", v: 3, f: "혼" },
        { i: "🍃", t: "요즘은 그런 순간이 잘 없다", v: 0, f: "혼" }
      ]
    },
    {
      q: "약속이 잡혔을 때 솔직한 마음은?",
      opts: [
        { i: "🥰", t: "기대된다, 오히려 기운이 난다", v: 0 },
        { i: "🙂", t: "가면 재밌지만 가기 전까지가 힘들다", v: 1 },
        { i: "😶", t: "핑계 대고 미루고 싶다", v: 2 },
        { i: "🙅", t: "취소하고 싶은 마음이 더 크다", v: 3 }
      ]
    },
    {
      q: "지금 나에게 가장 필요한 건?",
      opts: [
        { i: "🍹", t: "친구들과 수다 떨며 웃는 시간", v: 0, f: "사" },
        { i: "💌", t: "좋아하는 사람에게 안부 연락하기", v: 2, f: "사" },
        { i: "🕯", t: "아무도 없는 조용한 방에서 혼자", v: 1, f: "혼" },
        { i: "😴", t: "밀린 잠 실컷 자기", v: 3, f: "혼" }
      ]
    }
  ];

  /* ── 6가지 유형 ───────────────────────────── */
  var TYPES = {
    LS: {
      name: "겉바속촉 불꽃형", emoji: "🔥",
      tag: "겉은 활활, 속은 은근히 눌려 있어요",
      sum: "사람들 앞에서는 여전히 웃고 분위기도 띄우는데, 집에 돌아오면 말수가 확 줄어요. 아직 잘 타고 있지만 심지가 조금씩 타고 있는 상태예요.",
      signals: [
        "약속은 즐거운데, 끝나고 나면 하루는 통 무기력해요",
        "웃다가 갑자기 '나 왜 이러지' 싶은 순간이 있어요"
      ],
      routines: [
        "이번 주 약속 하나를 미루고, 그 시간엔 아무것도 안 하기",
        "집에 오면 10분 불 끄고 좋아하는 노래 한 곡만 듣기"
      ],
      mate: { key: "LC", why: "내 텐션을 낮춰 주는 조용한 친구예요. 말이 없어도 어색하지 않아서, 같이 있으면 심지가 천천히 식어요." },
      tips: [
        "약속은 '하루 하나'까지만. 남는 저녁이 심지를 살려요.",
        "'괜찮아?'에 '괜찮아'만 하지 말고, 한 사람에게는 오늘 진짜 상태를 말해 보세요.",
        "잠들기 30분 전 휴대폰을 침대 밖에 두면 다음 날 아침 무거움이 조금 가벼워져요."
      ],
      checks: [
        "이번 주 약속 하나 미루기",
        "오늘 밤 10분 불 끄고 노래 듣기",
        "한 사람에게 진짜 상태 말하기",
        "잠들기 30분 전 휴대폰 내려놓기"
      ],
      tipsDay: [
        "오늘은 웃는 얼굴로 버티지 말고, 한 번은 '오늘 좀 힘들어'라고 말해 보세요.",
        "5분만 창문 열고 바깥 공기 마시기. 불꽃에도 산소가 필요해요.",
        "오늘 잘한 일 하나만 적어 보세요. 불씨는 작은 데서 다시 붙어요.",
        "누군가에게 안부를 먼저 물어보세요. 지금은 받는 것보다 주는 쪽이 덜 지쳐요."
      ]
    },
    LC: {
      name: "초연한 선비형", emoji: "🍵",
      tag: "혼자만의 리듬으로 조용히 충전하는 타입",
      sum: "사람 많은 자리보다 혼자만의 시간에서 충전돼요. 아직은 내 속도를 잘 지키고 있지만, 남에게 맞춰 주는 일이 길어지면 그때 확 지쳐요.",
      signals: [
        "사람들과 하루 종일 있은 날은 저녁에 말이 안 나와요",
        "혼자 있는 시간을 뺏기면 그날 하루가 다 망가진 기분이에요"
      ],
      routines: [
        "아무도 없는 30분을 오늘 달력에 먼저 박아 두기",
        "따뜻한 차 한 잔을 아무것도 안 하면서 천천히 마시기"
      ],
      mate: { key: "LS", why: "내 조용한 방에 불을 켜 주는 친구예요. 가끔은 나를 밖으로 데리고 나가 주는 사람이 필요해요." },
      tips: [
        "사람 만나는 날과 혼자인 날을 번갈아 두면 지치는 속도가 확 줄어요.",
        "'오늘은 안 돼'라고 미리 말해 두는 게, 당일에 변명하는 것보다 훨씬 편해요.",
        "혼자 있는 시간에도 목적을 만들지 마세요. 아무것도 안 하는 30분이 진짜 충전이에요."
      ],
      checks: [
        "오늘 혼자만의 30분 확보하기",
        "이번 주 약속 하나는 안 간다고 미리 말하기",
        "차 한 잔 아무것도 안 하고 마시기",
        "잠들기 전 10분 조용히 앉아 있기"
      ],
      tipsDay: [
        "오늘은 누군가의 부탁에 '조금만 생각해 볼게'라고 답해 보세요.",
        "혼자인 10분, 아무 화면도 없이 창밖만 봐도 충전돼요.",
        "좋아하는 문장 하나를 소리 내어 읽어 보세요. 조용한 날의 작은 온도가 돼요.",
        "오늘은 알림을 1시간 꺼 두세요. 세상은 그동안에도 잘 돌아가요."
      ]
    },
    MS: {
      name: "다정한 과열 라떼형", emoji: "☕",
      tag: "남 챙기다 내 열이 먼저 식는 중",
      sum: "누가 힘들면 먼저 달려가고, 어색한 분위기는 내가 띄워요. 그런데 정작 내 이야기를 할 자리는 없어서, 요즘은 웃다가도 갑자기 허해져요.",
      signals: [
        "내가 힘든 건 아무도 물어봐 주지 않아요",
        "싫다는 말을 삼키고 '괜찮아'를 먼저 말해요"
      ],
      routines: [
        "오늘 '괜찮아' 대신 '지금은 좀 힘들어'를 한 번 써 보기",
        "누가 도와주겠다고 하면 '하나만 부탁할게'라고 말해 보기"
      ],
      mate: { key: "MC", why: "같이 말없이 있어도 편한 친구예요. 내가 아무것도 챙기지 않아도 어색하지 않은 사람이에요." },
      tips: [
        "대화에서 내 이야기를 한 번만 먼저 꺼내 보세요. 순서를 바꾸는 것만으로 덜 지쳐요.",
        "도와주는 사람 한 명을 정해 두고, 그 사람에게만은 '힘들다'를 말해도 괜찮아요.",
        "하루에 한 번은 '내가 좋아서 하는 일'을 하세요. 남을 위한 일만 남으면 열이 먼저 식어요."
      ],
      checks: [
        "오늘 내 이야기 한 번 먼저 꺼내기",
        "'괜찮아' 대신 '힘들어' 한 번 말하기",
        "부탁 하나 진짜로 해 보기",
        "좋아서 하는 일 10분 하기"
      ],
      tipsDay: [
        "오늘은 '내가 살게' 대신 '다음에 내가 살게'를 써 보세요.",
        "누군가의 고민을 들어줄 때, 마지막 1분은 내 하루 이야기로 채워 보세요.",
        "따뜻한 물 한 잔을 내 자리에서, 내 속도로 마셔 보세요.",
        "오늘은 30분만 '아무에게도 쓸모없는 시간'으로 남겨 두세요."
      ]
    },
    MC: {
      name: "조용한 과부하 서랍형", emoji: "🗂",
      tag: "혼자 다 담아 두느라 서랍이 안 닫히는 중",
      sum: "티 내지 않고 혼자 정리하는 편이에요. 할 일, 걱정, 서운한 마음을 하나씩 서랍에 넣다 보니 지금은 서랍이 잘 안 닫혀요.",
      signals: [
        "머릿속 목록이 꺼지지 않아서 잠들기 전까지 생각이 돌아요",
        "누가 물어보기 전에는 '힘들다'는 말을 안 해요"
      ],
      routines: [
        "머릿속 목록을 종이에 다 쏟고, 오늘 할 한 개만 동그라미 치기",
        "안 해도 되는 일 하나를 오늘 목록에서 지우기"
      ],
      mate: { key: "MS", why: "먼저 물어봐 주는 친구예요. 내가 말하기 전에 '요즘 어때?'를 물어봐 줘서 서랍이 조금 열려요." },
      tips: [
        "서랍은 한 칸씩 비워요. 오늘은 '안 해도 되는 일' 하나만 지워도 충분해요.",
        "생각이 돌 때는 종이에 다 쓰고 덮어 두세요. 머릿속보다 종이가 덜 무거워요.",
        "'괜찮아' 대신 '지금은 좀 벅차'라고 말해 보세요. 설명은 다음에 해도 돼요."
      ],
      checks: [
        "머릿속 목록 종이에 다 쓰기",
        "안 해도 되는 일 하나 지우기",
        "한 사람에게 벅차다고 말하기",
        "잠들기 전 오늘 한 일 세 개 떠올리기"
      ],
      tipsDay: [
        "오늘 할 일 목록에서 세 개를 지우고 하나만 남겨 보세요.",
        "5분만 아무 생각 없이 손을 움직여 보세요. 설거지도 산책도 괜찮아요.",
        "누군가에게 '요즘 좀 벅차'라고 문자 한 줄 보내 보세요.",
        "오늘은 완벽하게 하지 말고, 절반만 하고 접어 두세요."
      ]
    },
    HS: {
      name: "방전 직전 배터리형", emoji: "🔋",
      tag: "인사는 하는데 눈은 꺼져 가는 상태",
      sum: "해야 할 일은 다 하는데, 그 안에 '나'는 없어요. 요즘은 사람 만나는 것도 혼자 있는 것도 다 힘들고, 웃는 얼굴이 제일 무거워요.",
      signals: [
        "웃어도 눈이 안 웃는다는 말을 들었어요",
        "하루가 끝나도 아무 기분이 안 남아요"
      ],
      routines: [
        "오늘 약속 하나를 진짜로 취소하고, 그 시간에 그냥 눕기",
        "3분만 눈 감고 숨 세기 — 들이쉬고 4초, 내쉬고 6초"
      ],
      mate: { key: "LC", why: "아무것도 요구하지 않는 친구예요. 말을 안 해도, 안 만나도 미안하지 않은 사람이에요." },
      tips: [
        "지금은 '더 잘하기'보다 '덜 하기'가 회복이에요. 이번 주 일정을 하나씩 비워 보세요.",
        "아무것도 못 한 날도 살아 있는 날이에요. 물 마시고 잠자기만 해도 충분해요.",
        "이 상태가 2주 넘게 이어지면 혼자 견디지 말고, 믿을 수 있는 사람에게 말하고 전문가 상담(국번 없이 109)도 받아 보세요."
      ],
      checks: [
        "오늘 약속 하나 취소하기",
        "3분 호흡 한 번 하기",
        "이번 주 일정 하나 비우기",
        "힘들다는 말 한 사람에게 하기"
      ],
      tipsDay: [
        "오늘은 아무것도 안 해도 돼요. 물 한 잔이면 충분해요.",
        "5분만 이불 밖에 나와 앉아 있어 보세요. 그걸로 오늘은 성공이에요.",
        "누군가에게 '오늘 좀 힘들어'라고 한 줄만 보내 보세요.",
        "지금 이 상태는 게으름이 아니에요. 배터리가 다 닳아서 그래요."
      ]
    },
    HC: {
      name: "텅 빈 유리병형", emoji: "🫙",
      tag: "아무것도 하기 싫고 세상이 뿌옇게 보이는 상태",
      sum: "예전엔 재밌던 것도 지금은 무덤덤해요. 몸은 멀쩡한데 마음이 텅 빈 것 같아서, 하루가 그냥 흘러가요.",
      signals: [
        "좋아하던 것도 손이 안 가요",
        "사람보다 혼자가 편하고, 그마저도 귀찮아요"
      ],
      routines: [
        "이불 밖으로 나와 물 한 컵 마시고 창문 3분 열기",
        "5분짜리 몸 움직임 하나 — 샤워, 산책, 스트레칭 아무거나"
      ],
      mate: { key: "MS", why: "말없이 곁에 있어 주는 친구예요. 뭘 하자고 하지 않고 물만 따라줘서 편해요." },
      tips: [
        "기분이 안 올라와도 괜찮아요. 지금은 '했으면 하는 것'을 아주 작게 줄여 보세요.",
        "5분만 몸을 움직이면 머리가 조금 맑아져요. 목표는 기분 전환이 아니라 '물 한 잔'이에요.",
        "이 느낌이 2주 넘게 이어지면 혼자 두지 말고, 믿을 수 있는 사람에게 말하고 전문가 상담(국번 없이 109)도 받아 보세요."
      ],
      checks: [
        "물 한 컵 마시기",
        "창문 3분 열기",
        "5분 몸 움직이기",
        "믿는 사람에게 상태 말하기"
      ],
      tipsDay: [
        "오늘은 기분이 안 좋아도 괜찮아요. 물 한 컵만 챙겨요.",
        "3분만 햇빛 아래 서 있어 보세요. 유리병도 빛을 받으면 조금 따뜻해져요.",
        "좋아했던 것 하나를 5분만 꺼내 보세요. 안 해도 괜찮아요.",
        "오늘은 누군가에게 '그냥 좀 그래'라고 말해 봐도 돼요."
      ]
    }
  };

  var PAL = {
    LS: { tint: "#FDEEE4", deep: "#C4552F", soft: "#F7D2BE", accent: "#FF7A45" },
    LC: { tint: "#E9F5EE", deep: "#2F7A5C", soft: "#C6E8D6", accent: "#5FB894" },
    MS: { tint: "#FDF0DC", deep: "#B8791B", soft: "#F4DDB6", accent: "#E7A83C" },
    MC: { tint: "#EFEDF7", deep: "#6C5FA6", soft: "#D6D0EE", accent: "#9A8BD6" },
    HS: { tint: "#FCE6E0", deep: "#C0452F", soft: "#F6C3B7", accent: "#E4674C" },
    HC: { tint: "#EAF0F5", deep: "#4A6E86", soft: "#CBDBE6", accent: "#7FA3B8" }
  };

  /* ── 그림 (인라인 SVG · 외부 이미지 0) ───────── */
  function spark(x, y, s, color, op) {
    var w = s * 0.36;
    return '<path d="M' + x + " " + (y - s) + " L" + (x + w) + " " + y + " L" + x + " " + (y + s) +
      " L" + (x - w) + " " + y + ' Z" fill="' + color + '" opacity="' + (op || ".9") + '"/>';
  }

  function artInner(k) {
    var c = PAL[k];
    if (k === "LS") {
      return '<rect x="98" y="128" width="46" height="66" rx="10" fill="#FFFFFF" stroke="' + c.deep + '" stroke-width="5"/>' +
        '<rect x="104" y="150" width="8" height="24" rx="4" fill="' + c.soft + '"/>' +
        '<path d="M121 124 v-10" stroke="' + c.deep + '" stroke-width="5" stroke-linecap="round"/>' +
        '<path d="M121 58 c20 28 27 40 27 52 a27 27 0 0 1 -54 0 c0 -12 7 -24 27 -52z" fill="' + c.accent + '"/>' +
        '<path d="M121 84 c10 15 13 21 13 27 a13 13 0 0 1 -26 0 c0 -6 3 -12 13 -27z" fill="#FFE29A"/>' +
        spark(176, 96, 10, c.accent, ".85") + spark(68, 150, 8, c.accent, ".6");
    }
    if (k === "LC") {
      return '<ellipse cx="120" cy="176" rx="62" ry="13" fill="' + c.soft + '" opacity=".7"/>' +
        '<path d="M74 118 h92 l-9 46 a14 14 0 0 1 -14 12 H97 a14 14 0 0 1 -14 -12z" fill="#FFFFFF" stroke="' + c.deep + '" stroke-width="5" stroke-linejoin="round"/>' +
        '<path d="M166 126 c22 2 24 30 2 33" fill="none" stroke="' + c.deep + '" stroke-width="5" stroke-linecap="round"/>' +
        '<path d="M100 108 c-8 -12 6 -18 0 -30" fill="none" stroke="' + c.soft + '" stroke-width="5" stroke-linecap="round"/>' +
        '<path d="M124 108 c-8 -12 6 -18 0 -30" fill="none" stroke="' + c.soft + '" stroke-width="5" stroke-linecap="round"/>' +
        '<path d="M146 106 c-8 -12 6 -18 0 -28" fill="none" stroke="' + c.soft + '" stroke-width="5" stroke-linecap="round"/>' +
        '<rect x="88" y="132" width="30" height="5" rx="2.5" fill="' + c.accent + '"/>' +
        spark(176, 96, 9, c.accent, ".8");
    }
    if (k === "MS") {
      return '<ellipse cx="120" cy="178" rx="60" ry="12" fill="' + c.soft + '" opacity=".65"/>' +
        '<path d="M78 112 h84 v46 a16 16 0 0 1 -16 16 H94 a16 16 0 0 1 -16 -16z" fill="#FFFFFF" stroke="' + c.deep + '" stroke-width="5" stroke-linejoin="round"/>' +
        '<path d="M162 122 c20 0 22 28 0 30" fill="none" stroke="' + c.deep + '" stroke-width="5" stroke-linecap="round"/>' +
        '<ellipse cx="120" cy="112" rx="42" ry="11" fill="' + c.soft + '"/>' +
        '<path d="M120 106 c-6 -8 -18 -3 -13 6 3 6 13 11 13 11 s10 -5 13 -11 c5 -9 -7 -14 -13 -6z" fill="' + c.accent + '"/>' +
        '<path d="M96 96 c-8 -12 6 -16 0 -28" fill="none" stroke="' + c.soft + '" stroke-width="5" stroke-linecap="round"/>' +
        '<path d="M122 94 c-8 -12 6 -16 0 -28" fill="none" stroke="' + c.soft + '" stroke-width="5" stroke-linecap="round"/>' +
        '<path d="M146 96 c-8 -12 6 -16 0 -30" fill="none" stroke="' + c.soft + '" stroke-width="5" stroke-linecap="round"/>' +
        spark(184, 104, 8, c.accent, ".75");
    }
    if (k === "MC") {
      return '<rect x="74" y="60" width="34" height="46" rx="4" fill="#FFFFFF" stroke="' + c.soft + '" stroke-width="4" transform="rotate(-11 91 83)"/>' +
        '<rect x="122" y="56" width="30" height="50" rx="4" fill="#FFFFFF" stroke="' + c.soft + '" stroke-width="4" transform="rotate(8 137 81)"/>' +
        '<rect x="80" y="98" width="84" height="34" rx="9" fill="#FFFFFF" stroke="' + c.deep + '" stroke-width="5"/>' +
        '<rect x="80" y="136" width="84" height="34" rx="9" fill="#FFFFFF" stroke="' + c.deep + '" stroke-width="5"/>' +
        '<rect x="80" y="174" width="84" height="30" rx="9" fill="' + c.soft + '" stroke="' + c.deep + '" stroke-width="5"/>' +
        '<rect x="106" y="111" width="32" height="8" rx="4" fill="' + c.deep + '"/>' +
        '<rect x="106" y="149" width="32" height="8" rx="4" fill="' + c.deep + '"/>' +
        '<rect x="106" y="185" width="32" height="7" rx="3.5" fill="#FFFFFF" opacity=".9"/>' +
        spark(180, 74, 9, c.accent, ".8");
    }
    if (k === "HS") {
      return '<rect x="62" y="92" width="104" height="64" rx="14" fill="#FFFFFF" stroke="' + c.deep + '" stroke-width="6"/>' +
        '<rect x="170" y="112" width="12" height="24" rx="4" fill="' + c.deep + '"/>' +
        '<rect x="76" y="106" width="22" height="36" rx="7" fill="' + c.accent + '"/>' +
        '<rect x="104" y="106" width="22" height="36" rx="7" fill="' + c.soft + '" opacity=".55"/>' +
        '<rect x="132" y="106" width="22" height="36" rx="7" fill="' + c.soft + '" opacity=".55"/>' +
        '<path d="M118 66 l-14 26 h13 l-8 24 24 -30 h-13z" fill="' + c.deep + '"/>' +
        '<path d="M58 176 q14 12 28 0 q14 -12 28 0" fill="none" stroke="' + c.soft + '" stroke-width="5" stroke-linecap="round"/>' +
        spark(186, 78, 9, c.accent, ".75");
    }
    return '<rect x="110" y="58" width="22" height="16" rx="5" fill="' + c.accent + '"/>' +
      '<rect x="105" y="72" width="32" height="16" rx="4" fill="#FFFFFF" stroke="' + c.deep + '" stroke-width="4.5"/>' +
      '<path d="M98 88 h46 c14 0 22 10 22 24 v46 a22 22 0 0 1 -22 22 H98 a22 22 0 0 1 -22 -22 V112 c0 -14 8 -24 22 -24z" fill="#FFFFFF" fill-opacity=".7" stroke="' + c.deep + '" stroke-width="5" stroke-linejoin="round"/>' +
      '<path d="M96 118 v46" stroke="#FFFFFF" stroke-width="6" stroke-linecap="round"/>' +
      '<path d="M93 156 h58" stroke="' + c.soft + '" stroke-width="4.5" stroke-linecap="round" stroke-dasharray="7 8"/>' +
      '<circle cx="118" cy="140" r="3" fill="' + c.soft + '"/><circle cx="134" cy="132" r="2.4" fill="' + c.soft + '"/>' +
      '<path d="M186 152 c6 6 4 14 -2 17" fill="none" stroke="' + c.accent + '" stroke-width="4" stroke-linecap="round" opacity=".7"/>' +
      spark(184, 104, 9, c.accent, ".7");
  }

  function artSVG(k, size) {
    var c = PAL[k];
    return '<svg viewBox="0 0 240 240" width="' + (size || 150) + '" height="' + (size || 150) + '" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="' + TYPES[k].name + ' 그림">' +
      '<circle cx="120" cy="120" r="106" fill="' + c.tint + '"/>' +
      '<circle cx="120" cy="120" r="106" fill="none" stroke="' + c.soft + '" stroke-width="3"/>' +
      artInner(k) + "</svg>";
  }

  function heroSVG() {
    return '<svg viewBox="0 0 320 200" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="배터리 게이지와 새싹 그림">' +
      '<rect x="40" y="84" width="212" height="92" rx="26" fill="#FFFFFF" stroke="#EDCDBA" stroke-width="5"/>' +
      '<rect x="256" y="112" width="18" height="36" rx="7" fill="#EDCDBA"/>' +
      '<rect x="60" y="104" width="42" height="52" rx="12" fill="#FF8B67"/>' +
      '<rect x="112" y="104" width="42" height="52" rx="12" fill="#FFD9A8"/>' +
      '<rect x="164" y="104" width="42" height="52" rx="12" fill="#F1F5F7"/>' +
      '<path d="M186 82 c0 -26 14 -40 30 -52" fill="none" stroke="#3C8F6E" stroke-width="6" stroke-linecap="round"/>' +
      '<path d="M196 66 c-16 2 -26 -8 -30 -20 16 -3 27 5 30 20z" fill="#5FB894"/>' +
      '<path d="M206 50 c14 4 20 -6 22 -18 -14 -2 -22 5 -22 18z" fill="#8CD0B2"/>' +
      '<path d="M60 188 q52 8 104 0 q30 -4 58 0" fill="none" stroke="#F0DCCD" stroke-width="5" stroke-linecap="round"/>' +
      spark(268, 66, 10, "#FFC65C", ".95") + spark(40, 62, 8, "#FFB27A", ".85") + spark(292, 168, 7, "#FFD166", ".8") +
      "</svg>";
  }

  /* ── 저장 ──────────────────────────────────── */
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

  /* ── 채점 ──────────────────────────────────── */
  var state = { idx: 0, ans: [], key: null, pct: 0 };
  var MAXSUM = 21;

  function score(ans) {
    var sum = 0, sa = 0;
    for (var i = 0; i < ans.length; i++) {
      var q = QUIZ[i];
      if (!q) continue;
      var o = q.opts[ans[i]] || q.opts[0];
      sum += o.v || 0;
      if (o.f === "사") sa++;
    }
    var pct = Math.round((sum / MAXSUM) * 100);
    var band = pct <= 33 ? "L" : (pct <= 66 ? "M" : "H");
    var style = sa >= 2 ? "S" : "C";
    return { sum: sum, pct: pct, key: band + style, level: band };
  }

  var LEVEL_TEXT = {
    L: "아직은 충전 구간",
    M: "경고 구간 · 슬슬 충전이 필요해요",
    H: "방전 구간 · 지금은 회복이 먼저예요"
  };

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
        '<span class="opt-ico" aria-hidden="true">' + o.i + '</span><span>' + o.t + "</span></button>";
    }).join("");
    var btns = box.querySelectorAll(".opt");
    for (var i = 0; i < btns.length; i++) {
      btns[i].addEventListener("click", function () {
        var pick = Number(this.getAttribute("data-i"));
        state.ans[state.idx] = pick;
        if (state.idx < QUIZ.length - 1) {
          state.idx++;
          renderQuiz();
        } else {
          finish();
        }
      });
    }
    window.scrollTo(0, 0);
  }

  function finish() {
    var sc = score(state.ans);
    state.key = sc.key;
    state.pct = sc.pct;
    saveStore({ done: 1, ans: state.ans, key: sc.key, pct: sc.pct, at: new Date().toISOString() });
    renderResult();
    show("result");
  }

  /* ── 결과 그리기 ───────────────────────────── */
  function renderResult() {
    var sc = state.ans.length ? score(state.ans) : null;
    if (!sc) return;
    state.key = sc.key;
    state.pct = sc.pct;
    var T = TYPES[sc.key] || TYPES.MS;
    var M = TYPES[T.mate.key];

    var view = document.getElementById("view-result");
    view.setAttribute("data-level", sc.level === "L" ? "low" : (sc.level === "M" ? "mid" : "high"));

    document.getElementById("res-pct").textContent = sc.pct;
    document.getElementById("gauge-fill").style.width = Math.max(3, sc.pct) + "%";
    document.getElementById("gauge-mark").style.left = "calc(" + Math.max(0, Math.min(100, sc.pct)) + "% - 2px)";
    document.getElementById("res-level").textContent = LEVEL_TEXT[sc.level];

    document.getElementById("res-title").textContent = T.name;
    document.getElementById("res-tag").textContent = T.tag;
    document.getElementById("char-art").innerHTML = artSVG(sc.key, 148);
    document.getElementById("char-sum").textContent = T.sum;

    document.getElementById("res-signals").innerHTML = T.signals.map(function (s) {
      return "<li>" + s + "</li>";
    }).join("");

    document.getElementById("res-routines").innerHTML = T.routines.map(function (s) {
      return "<li>" + s + "</li>";
    }).join("");

    document.getElementById("mate-emoji").textContent = M.emoji;
    document.getElementById("mate-name").textContent = M.name;
    document.getElementById("mate-why").textContent = T.mate.why;

    var now = new Date();
    var ti = hash(sc.key + "|" + ymd(now)) % T.tipsDay.length;
    document.getElementById("tip-date").textContent = dateKR(now) + " · " + T.name + " 맞춤";
    document.getElementById("tip-text").textContent = T.tipsDay[ti];
    document.getElementById("tip-sub").textContent = "내일은 또 다른 팁이 준비돼 있어요.";

    document.getElementById("plan-b").textContent =
      "광고를 보면 「" + T.name + "」에게 맞는 회복 팁 3개와 오늘 해볼 체크리스트가 열려요.";

    /* 방전 구간(HS·HC)에는 상담 안내를 광고 없이 바로 보여 줌 */
    document.getElementById("res-help").hidden = sc.level !== "H";

    renderPlan(sc.key, T);
  }

  /* ── 상황별 맞춤 회복 플랜 (리워드 광고) ────── */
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

    var marks = (store.checks && store.checks[key]) || [false, false, false, false];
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
        if (!s.checks[key]) s.checks[key] = [false, false, false, false];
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
    var T = TYPES[sc.key] || TYPES.MS;
    var M = TYPES[T.mate.key];
    var c = PAL[sc.key];
    var lvlColor = sc.level === "L" ? "#2E9E7E" : (sc.level === "M" ? "#C98A18" : "#D0503B");

    return svgImage(artSVG(sc.key, 240), 240, 240).then(function (img) {
      var cv = document.createElement("canvas");
      cv.width = W; cv.height = H;
      var x = cv.getContext("2d");

      x.fillStyle = "#FFF8F4";
      x.fillRect(0, 0, W, H);

      x.textAlign = "left";
      x.fillStyle = "#241C18";
      x.font = "800 36px " + FONT;
      x.fillText("1분 번아웃 테스트", 80, 96);
      x.textAlign = "right";
      x.fillStyle = "#A2938A";
      x.font = "700 26px " + FONT;
      x.fillText("월하", W - 80, 96);

      if (img) x.drawImage(img, W / 2 - 120, 118, 240, 240);
      else {
        x.beginPath(); x.arc(W / 2, 238, 110, 0, Math.PI * 2);
        x.fillStyle = c.tint; x.fill();
      }

      x.textAlign = "center";
      x.fillStyle = lvlColor;
      x.font = "800 27px " + FONT;
      x.fillText("나의 번아웃 지수", W / 2, 418);

      x.fillStyle = lvlColor;
      x.font = "800 104px " + FONT;
      x.fillText(sc.pct + "%", W / 2, 522);

      x.fillStyle = "#6B5A50";
      x.font = "700 25px " + FONT;
      x.fillText(LEVEL_TEXT[sc.level], W / 2, 566);

      roundRect(x, 80, 600, W - 160, 22, 11);
      x.fillStyle = "#F1E3D8"; x.fill();
      roundRect(x, 80, 600, Math.max(26, (W - 160) * sc.pct / 100), 22, 11);
      x.fillStyle = lvlColor; x.fill();

      x.fillStyle = "#241C18";
      x.font = "800 64px " + FONT;
      x.fillText(T.name, W / 2, 726);

      x.fillStyle = "#7B6A5F";
      x.font = "600 28px " + FONT;
      var tl = wrap(x, T.tag, W - 220, 2);
      for (var i = 0; i < tl.length; i++) x.fillText(tl[i], W / 2, 772 + i * 38);

      // 번아웃 신호
      roundRect(x, 80, 832, W - 160, 176, 30);
      x.fillStyle = "#FFFFFF"; x.fill();
      x.strokeStyle = "#F0E2D8"; x.lineWidth = 2; x.stroke();

      x.textAlign = "left";
      x.fillStyle = lvlColor;
      x.font = "800 23px " + FONT;
      x.fillText("지금 내 번아웃 신호", 116, 878);
      x.fillStyle = "#4C4038";
      x.font = "600 24px " + FONT;
      for (var s = 0; s < T.signals.length; s++) {
        var sl = wrap(x, "· " + T.signals[s], W - 232, 1);
        x.fillText(sl[0] || "", 116, 922 + s * 40);
      }

      // 0원 회복 루틴
      roundRect(x, 80, 1030, W - 160, 176, 30);
      x.fillStyle = "#FFFDF2"; x.fill();
      x.strokeStyle = "#F3E6C2"; x.lineWidth = 2; x.stroke();

      x.fillStyle = "#B07A12";
      x.font = "800 23px " + FONT;
      x.fillText("오늘 당장 0원 회복 루틴", 116, 1076);
      x.fillStyle = "#5C4A22";
      x.font = "600 24px " + FONT;
      for (var r = 0; r < T.routines.length; r++) {
        var rl = wrap(x, "· " + T.routines[r], W - 232, 1);
        x.fillText(rl[0] || "", 116, 1120 + r * 40);
      }

      x.textAlign = "center";
      x.fillStyle = "#8A5A45";
      x.font = "800 24px " + FONT;
      x.fillText("휴식 메이트 · " + M.emoji + " " + M.name, W / 2, 1252);

      x.fillStyle = "#A2938A";
      x.font = "600 21px " + FONT;
      x.fillText("1분 번아웃 테스트 · 월하 · 재미로 보는 테스트", W / 2, H - 44);

      return cv;
    });
  }

  function shareText() {
    var sc = score(state.ans);
    var T = TYPES[sc.key] || TYPES.MS;
    var M = TYPES[T.mate.key];
    return [
      "내 번아웃 지수는 " + sc.pct + "% — 「" + T.name + "」 " + T.emoji,
      T.tag,
      "오늘의 0원 회복 루틴: " + T.routines[0],
      "휴식 메이트는 " + M.name + "!",
      "",
      "1분 번아웃 테스트 · 월하 (재미로 보는 테스트)"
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
      var file = new File([blob], "1분번아웃테스트.png", { type: "image/png" });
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

  document.getElementById("btn-quiz-back").addEventListener("click", function () {
    if (state.idx > 0) {
      state.idx--;
      renderQuiz();
    } else {
      show("start");
    }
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
