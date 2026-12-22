/* ============================================================
   월하 月下 — 체험단 무료 쿠폰 코드 검증 (coupon.js, 2026-12-22)
   - 코드 원문은 저장하지 않고 SHA-256 해시 집합만 둡니다.
   - 클라이언트(브라우저)에서 검증하는 구조라 서버 DRM은 아니에요.
     (코드를 아는 사람이 브라우저 저장소만 지우면 다시 쓸 수 있는 한계가 있음)
   - 발급: 마스터 1개(무제한·4종) / W1 60개(1종 선택) / W4 60개(4종 전체)
   ============================================================ */
window.WolhaCoupon = (function () {
  'use strict';

  var PEPPER = 'wolha-ticket-v1:';

  var HASHES = {
  master: [
    "4fc3efa089f50cd0508370bc5277b07f8c6ad5ff6e5f0976ee90b9aacac9ce50",
  ],
  w4: [
    "80317d36f67202de8708dddf73697f9b1aebc9f21dc5442e00899e7d46366928", "0553e45b00381b472de663a5f4812ca446feb229449e267bcef6cc69c2e87079", "d7f3b2e6d74cb0cd2a0b832a39bb09fa11b9a1f6fcfb846d1c5eeb87d7c5c0a4",
    "e7d822389ef68aaa32d095eb3c4ae78d1871cbd37507acd9b176fda07d954e7c", "111f72e227b0a66ae9d4736235f2f92d456d4ab55c4c8ba99a0a30eb7e3c57f2", "f519f2725f150102579564c0368c5f62da11b09f17839aca4b1471b7d631187c",
    "a1608d6183291c1614ed6ede50af27d8df6b174a0874c001b32f1d51ea420def", "a732c48a6630bd76e05fc68a73417b78e92ab1bde569f1454e8140c4010fa9f7", "cd8a02c67c2e7cd7962f3269916d22c6fbe61dbbaf4ac794b0377bb5e97fa0e5",
    "0c46f1b31934438a208178afef024fd53bb9f1bb8ff9f1b48fc6b65895c35c39", "74beff6abf090aec9a251fb25c853e721d8da4c313b2934645f2a502990df5b7", "d492e47a6fe07e10d29dbe48ad0676bd458a6c1d82b6af41178b6173a617ec18",
    "544e069b837759a0cc42514294bec0caddf5c3fa59439e9a5f7272695311fce9", "e184d27e75520cd55b1770685adf5b9db68bf824215afcbe663e03b2d5e2d11b", "4eb79aff6bfa39ef9a17a7a30bc01cde4b9b3cc2bf7c36a44d232e5a8ba2b252",
    "c17b48f13677e40ce7a82b85656043d7a739a853d0abac64a9804925d8b4ae4f", "2b8764d52aeb9d7822816d8f9834fd2b38f523b964a6e4e34713bdb982a6a0ab", "da77b87a1421e3346d1b04cdc451ecdff1875a720ce0b69a740a991c9114c333",
    "021f19b9e87179b750bca071391990250a19829d02a2da96c8948c98f7627623", "218ed4ba7b840b34b7f1f82385644a9a2b816c58ede475f3c0e979fd6e74c174", "5cff422fe8abc1ef3884dcd13eddc1d0c0ef2af840e5ecbadc06b427783715fd",
    "592674e33957da869f483e6b5f93a3a3b61265fffbca37723de2d79b20a0b979", "8bb431bc65c122f4841649b3f2e7214ab39363f8971c1bab9b4f6464a09ee985", "93e2279371c7f21dd3e8326935a63b318b18e1973066801c407e7d13be64ede8",
    "c1e0573b5d194b24d9deb224cddf144eac8611308070e07d713435cd6915c766", "7d952b4a7268cf7f7c54c6b77c8ef87bbae4605506281362b5ae2ce45e2c6551", "48b4f00895f3bc3c41e5cecc402a9e52aac0ef8389dd23cd9f423f5c61682e95",
    "dc6992a1421251fd1f2f286f4287e17b89931271fdbb6488fccdd2bcbe5c540f", "c93202686758bba335d39a2c8302cc9aaa37bc7b13023b658b0f705699879406", "c3c34d785e85a39097c6cec713ace6e9374ce363a7713787e2c10da776016d6a",
    "d8f2e42a917e1d410a939ea639ed672c0475390ca9068578abe3a2f5b03c35a7", "3cf304de61b586326e2bc98e12e01c2c4b1cad92f36fda044abe6b758c473379", "e0e11a003d87f78c818f4b675ddf919ac2237976435569c9755a0ade1007e59e",
    "aa40a1c5aa2b0413a2d5de505311a213efde6a3616da157a24d70b529da5580c", "9a260d6cc4cf47d949940d5c31bd7729c7cb439da065d7bbbb51a8ea755a23dc", "8d0db764c7891ca1894c26c730701093501f0a8f8637fa8cd60ffd69960a6424",
    "2da9ca1672ae0687f39633a661899a4bb94ac6c2efda592c657ac4a435f8db59", "66f8541cd82b426b3d1602bde3f76ad5d7177ea419c3344857a50f03ed80471e", "5a361209515feae6153fb96ec19e4b3e4d194e0f1b47196acd68f38254bed956",
    "7295ee6c05f280451ed278b366116dc99bbee412fd6c2fd87055cbb696b2f79c", "dee08f9c10eac43e3778342f9d721f74d726e366549c8535c85bb7a012104971", "81746f66795447554ae1ae9d3e406874329bc82e67ad963a2dbad31f5c80b492",
    "d16df09c44055159c4ead868b6669b89293b3de761b722d7a5ae07aacf1b4fd3", "183aa2630c236197bb2a88e955d451de8bb1ae46be3fb41a8e735d9f6a9c1ddf", "6b9b8953e83e0f479b1b607951a3cea2b14fcc0f35fd91f6086692d1269d6f17",
    "f7e93cbc05c787061b0fa5ef6e81d87c7c5946d3acddd1b63cfa1c15da87aa22", "220d7b916b8e22a04a2c821eb7054e5cb0269f9e106eac0364c56df264f6efc6", "42c9f8a79a41f5433b803a31ef03b77fa947ed65e76ef305fdf9cf41fce5c18e",
    "032127f1d1200ca4f5797a4b484a9f2742012b1576efc63505d7ec92c5d7e8d9", "9a9a859b8e7f61a1d21b70802e9ce3073ebff6c0daf6411740b6296807715c96", "41f2b7d5b4f4fa87ed1dc7ca80db1d0b19770146395e0b7d8a57e9c9624cc72c",
    "f397b7f2833f085c718eda92b68075a0452f312f53741d995cfec04634b1d7ae", "e6eaea5606e8367774e5793f1b29561333add2c779623f1740975f43690625e3", "e571e789e6ba453f5a8fb541013c252c9297f52d9c08f710110562da750d994e",
    "2c6829f46e708c4ad7750e9d58fe29c372a80928e5aa886efb314029f5d52ee4", "5c1334b7cb7a90f3d06e8e87a24a50eba545e69c35cfdffc489aae0d929b6406", "84200343c59041aa6d964cfdeee73c6b455dfae905552b69922be048a4cb24a2",
    "9f32892a740450e61aeb5f88adf76c6fd6ad2e1f79b55265e6e6d71387a6c658", "e1f334950cfbdd8dab2eea3157640a8363c9456b43f6c53127a6c11e85df64a1", "170e2f9a832fdec164e3489143d2b66f6fe6b4b43a96fad8f3afefaeb3694f99",
  ],
  w1: [
    "70b7adeefed03a39e2ff613cf39d5d6bedea11b5db14325518a397b4cd9b036f", "9975ce40e49479ef3874f70214783c2bf07da8237197e4dbe939a0b5d87e631b", "93dd39000b203ed4f6f4639c2ff8f732130436bd95701ff261e3ca5852668745",
    "a55a9561fd352081dba3027a477caabf67fd67fb5629f85c16d074a07f9490ae", "46baaf54f49f440e8542b2464da09234c5e1127f7aa6fecc09d36f17226bfcc7", "242e692b1a07dcc010b640346e89eb8e7bf383dd8cc5a1ae6b3c54ee6561832f",
    "7644d27ca064d7eea2482904143bc2fc34b9948d38ba143742810eeed4f78198", "f35507adad93bb84193347d37faaf95d47e662006e00624c1008a263e361b35d", "32fa1a3aadc2219a40e4766009d7213201f739aa6e9551a118cf28736c269295",
    "1476ffe953ccca8b30f4644a34738f2c59bf960dd7e09b8417aa7ab8941a462f", "64e71ea68efce56972e9ad3fc3db57778015e116266ea2fa8051ba7f67516f5c", "d8ec9ccee5b812f8e9552638e5236f6ba2d41a0da81ebdad956941027de7e80b",
    "fac3bd0d7650d6db0af05e960e1b7efbb8d8c5dcd01445eca96c8ac7957b7a09", "d86ea7e57f2443a4264009b0e8b5add3186c6fcb98e3a93ebb6273eda0c85c54", "4b3222e3e84f349b6dadf06651862aa92f01b9a479d4f87a86898c1722a049b1",
    "e744b9d666f442815043c83ea97e3277ccebccb9ff2b2dd55205108091fbd4c8", "d33e0547e6c008be491127edd5cd3175975924b9260f1049fc1be7254afa5737", "1a2ab7773220615da0120ea129eb0600328348895fe9756d35768b9286d7f0ad",
    "66f45c36ce050945dc2d101035c534e0ca0cf8f980506116f8fcf0d07910628a", "d03dc71cb6509aae0f9951683f044e794b8ed7f434310061a0d75c9f01bed4d5", "7f51a926fe361fc14fa433a071f03b5319face440cee41af858bf07225b6594d",
    "bfd130bdc04fd8f02fc455397121f2d7e6a8522618cc2d2eb24a4e3256bab7a6", "93b74d3d153eb01e06642e8e79ff0626571461177477264992d9062483bd9e18", "5204f16e558b99ea86549f3974846588be053cf7101dde19d5c52a27e12497af",
    "52b3362a64f10ec0e42de943aba12dccfa815b8f6cd96651a42d703c5826d01c", "cf1ca681cc2700e169dd656b39ccbabb6b2e29f5f4503fef7fa65cb9e724f194", "bdb7e1ed51989f37de7c03bf9ef57e4afec49a6d3edd7fc42763d18b4b8634a5",
    "f43f348442e5c9ce0963c09f90163a64c04913131b974f79262d6c63419e4155", "edc8712f6a185bc10b54d7f8244bcee885ce63c0ed35ae1290227863c265baef", "42ddb70bd372fa9347fa848f5225286534c6afdad4c3e6f74de96b334bcd9699",
    "3c8a4c514616a835cd2e8b5feb45017d8ad2eed5655712b728aff54b84c08e79", "1ef7a6399a3c8f9ce837a1b3548f038c7fe3ef0e1d930a74bc782a8519ab714a", "b7ef9a8f315961cf1f1f0e4aa49f446c5402ff8115b372dfb3fda8db3e8199af",
    "2e62f1f1ce954aacad389bae7d1a25f9926f7d827aeefe906fbc18f1aa0626df", "16e1d392a44cbd4fec4157fe401f4dac04752532f467285de64d3c68e8c6bf49", "892bf991b5bf55a1e71aee0eec1975c8c6500cad97da9fa4fcf1b3699321d0fb",
    "50413c85d85c978e17c340a41d1e69a0f32b4aa8486f7da3b8add4ea7d161d62", "f74893550896427d0bf1e985a0c8e20b5854f03bdbad386d52bd5705d2c9d781", "ead7543942f679e83c5662012a0c031e28aad0f1e9c32fb96b05ce5053d64760",
    "1d917f1bec2d9ad9388a8e5f4e94d869ecf92ceaf98a4e264fa3c72c6f02e3cd", "bd4aa9be21a04bca1b678cc932f7f8f488682166f796d9fb222e5e023c921709", "c9e48e071c2289ef324352ced29010294af929386835974eb2abd2ab9035f0c7",
    "d1a3f9544dd02f40a5b86216034c8b3ddefe18bf8dd89612dec46ae24270cbf0", "a122495a86823eb58693b3918216d8ebfb690f84675249981ef903c48ec0ec75", "3f3ba20005e1a8628243891cae883ccb52702a454da20cb6462842fff3f2fefb",
    "861995222d4d5b8b514ec147ee3b766296d2571abb930f5961e17a79d38d97ec", "64f78819f6623cde67ca6c85a346e60208df3c0012f006d0603c97825afc91f7", "80a5e66058b20bd12afb9119660e022f6892106b596f74d9c2db46889536c0ec",
    "0948b3bfdad9297c7651ef31d96b8538f80cd2a8a369b700ace4aadce75c4a0c", "69d61dee838773dd0af4b90c1536ada1d9f8cb8c4acd95d909d82f3aacaa159b", "54fb32a7bf42d96a61d97d9896f2da5750c355c03b2ccff304edd74f489fa081",
    "297642873a18e63a8a600b6be2bb99994425ceb4a0dc7a1007d36f936c0dc154", "f3a5a94c34f1223fbb31079236215e09375ee2792978ce8f38454efc65c80e31", "1a988084d6e802a67567b7bdeae209c66f7d5452a1c08d8dead408d39d21190c",
    "b618450b1684679a6b5378bfed6d614dfe8fe14fd9ebe6682928ee2ca2364620", "161723a11e215196d11aa1b2d892d093d8e0e8bb9c6c716404047f7d73b9003b", "092dc9722654b5a8292bbf5f13dec5afe97e18835879fbac05ce44d5e85f8131",
    "873143921cf468e67f456c86fbbe67eab6485c9ec3e96c66de3fe13db4837115", "87d572eb87036c5800ffa57bfe551896ddd6908c7bfc9efa2dcbe3362ba2b681", "218a6c13077d92a95ebeb8ccb24aa2cc300e0ff547335b1f0d2e9a323fe394de",
  ],
  };

  /* ── SHA-256 (순수 JS · https/file 모두에서 동작) ── */
  function sha256Hex(str) {
    function utf8(s) {
      var out = [];
      for (var i = 0; i < s.length; i++) {
        var c = s.charCodeAt(i);
        if (c < 0x80) out.push(c);
        else if (c < 0x800) out.push(0xc0 | (c >> 6), 0x80 | (c & 63));
        else if (c >= 0xd800 && c <= 0xdbff && i + 1 < s.length) {
          var c2 = s.charCodeAt(++i);
          var cp = 0x10000 + ((c - 0xd800) << 10) + (c2 - 0xdc00);
          out.push(0xf0 | (cp >> 18), 0x80 | ((cp >> 12) & 63), 0x80 | ((cp >> 6) & 63), 0x80 | (cp & 63));
        } else out.push(0xe0 | (c >> 12), 0x80 | ((c >> 6) & 63), 0x80 | (c & 63));
      }
      return out;
    }
    var bytes = utf8(str);
    var bitLen = bytes.length * 8;
    bytes.push(0x80);
    while (bytes.length % 64 !== 56) bytes.push(0);
    for (var i = 7; i >= 0; i--) {
      var sh = i * 8;
      bytes.push((bitLen / Math.pow(2, sh)) & 0xff);
    }
    var K = [
      0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5,
      0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174,
      0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
      0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
      0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85,
      0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
      0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3,
      0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2
    ];
    var H = [0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a, 0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19];
    function rotr(x, n) { return (x >>> n) | (x << (32 - n)); }
    var w = new Array(64);
    for (var off = 0; off < bytes.length; off += 64) {
      for (var t = 0; t < 16; t++) {
        w[t] = (bytes[off + t * 4] << 24) | (bytes[off + t * 4 + 1] << 16) | (bytes[off + t * 4 + 2] << 8) | bytes[off + t * 4 + 3];
      }
      for (t = 16; t < 64; t++) {
        var s0 = rotr(w[t - 15], 7) ^ rotr(w[t - 15], 18) ^ (w[t - 15] >>> 3);
        var s1 = rotr(w[t - 2], 17) ^ rotr(w[t - 2], 19) ^ (w[t - 2] >>> 10);
        w[t] = (w[t - 16] + s0 + w[t - 7] + s1) | 0;
      }
      var a = H[0], b = H[1], c = H[2], d = H[3], e = H[4], f = H[5], g = H[6], hh = H[7];
      for (t = 0; t < 64; t++) {
        var S1 = rotr(e, 6) ^ rotr(e, 11) ^ rotr(e, 25);
        var ch = (e & f) ^ (~e & g);
        var t1 = (hh + S1 + ch + K[t] + w[t]) | 0;
        var S0 = rotr(a, 2) ^ rotr(a, 13) ^ rotr(a, 22);
        var maj = (a & b) ^ (a & c) ^ (b & c);
        var t2 = (S0 + maj) | 0;
        hh = g; g = f; f = e; e = (d + t1) | 0; d = c; c = b; b = a; a = (t1 + t2) | 0;
      }
      H[0] = (H[0] + a) | 0; H[1] = (H[1] + b) | 0; H[2] = (H[2] + c) | 0; H[3] = (H[3] + d) | 0;
      H[4] = (H[4] + e) | 0; H[5] = (H[5] + f) | 0; H[6] = (H[6] + g) | 0; H[7] = (H[7] + hh) | 0;
    }
    var hex = '';
    for (var k = 0; k < 8; k++) hex += ('00000000' + (H[k] >>> 0).toString(16)).slice(-8);
    return hex;
  }

  /* ── 입력 정규화: 소문자·공백·하이픈 누락도 허용 ── */
  function normalize(raw) {
    var s = String(raw || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
    if (/^WOLHAMASTER[A-Z0-9]{4}$/.test(s)) return 'WOLHA-MASTER-' + s.slice(11);
    if (/^W[14][A-Z0-9]{4}$/.test(s)) return s.slice(0, 2) + '-' + s.slice(2);
    return s;
  }

  /* ── 코드 확인 → {ok, tier, code} 또는 {ok:false, reason} ── */
  function check(raw) {
    var code = normalize(raw);
    if (!code) return { ok: false, reason: 'empty' };
    var hash = sha256Hex(PEPPER + code);
    var order = ['master', 'w4', 'w1'];
    for (var i = 0; i < order.length; i++) {
      var tier = order[i];
      if (HASHES[tier].indexOf(hash) !== -1) return { ok: true, tier: tier, code: code };
    }
    return { ok: false, reason: 'not_found' };
  }

  /* ── 체험단 무료 리포트 4종 (리틀리 '심리 × 타로 · 정밀 MBTI 리포트' 기준) ── */
  var REPORTS = [
    { id: 'love', no: '①', name: '속마음·연애', full: '연애 심리 × 타로 속마음 리포트', price: 990, line: '무의식 연애 패턴 + 상대 속마음 3카드', hanja: '緣' },
    { id: 'mbti', no: '②', name: '성향·MBTI', full: '정밀 MBTI × 타로 성향 분석', price: 1900, line: '겉 MBTI vs 타로로 본 진짜 내면 · 숨은 강점', hanja: '性' },
    { id: 'y2027', no: '③', name: '2027 재회·연락운·전환점', full: '2027 연애·재물 전환점 리포트', price: 2900, line: '심리 성향별 맞춤 타로 + 사주 월별 흐름', hanja: '運' },
    { id: 'full', no: '④', name: '종합 사주·타로', full: '1:1 맞춤 심리·타로·사주 종합 리포트', price: 4900, line: '고민 1가지 지정 + 심층 풀이', hanja: '命' }
  ];
  var ALL_IDS = REPORTS.map(function (r) { return r.id; });

  function reportOf(id) {
    for (var i = 0; i < REPORTS.length; i++) if (REPORTS[i].id === id) return REPORTS[i];
    return null;
  }

  return {
    check: check, normalize: normalize, sha256Hex: sha256Hex,
    REPORTS: REPORTS, ALL_IDS: ALL_IDS, reportOf: reportOf
  };
})();
