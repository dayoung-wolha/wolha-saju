/* 로또 6/45 번호뽑기 — 와플용 독립 실행 버전
 * 서버 없이 동행복권(dhlottery.co.kr) 공개 JSON 을 브라우저에서 직접 조회하고,
 * 연결이 막히면 빌드 시점 스냅샷(baked.js)으로 대신 답한다. */
(function () {
  var BAKED = window.L645_BAKED || {};
  var ENDPOINT = 'https://www.dhlottery.co.kr/lt645/selectPstLt645Info.do';

  function mapItem(it) {
    if (!it) return null;
    var epsd = parseInt(it.ltEpsd, 10);
    if (!(epsd > 0)) return null;
    var nums = [];
    for (var i = 1; i <= 6; i++) {
      var v = parseInt(it['tm' + i + 'WnNo'], 10);
      if (!(v >= 1 && v <= 45)) return null;
      nums.push(v);
    }
    var ymd = String(it.ltRflYmd || '');
    var date = ymd.length === 8
      ? ymd.slice(0, 4) + '-' + ymd.slice(4, 6) + '-' + ymd.slice(6, 8)
      : ymd;
    return {
      epsd: epsd,
      date: date,
      nums: nums,
      bonus: parseInt(it.bnsWnNo, 10),
      ranks: {
        r1n: it.rnk1WnNope, r1a: it.rnk1WnAmt, r1s: it.rnk1SumWnAmt,
        r2n: it.rnk2WnNope, r2a: it.rnk2WnAmt,
        r3n: it.rnk3WnNope, r3a: it.rnk3WnAmt,
        r4n: it.rnk4WnNope, r4a: it.rnk4WnAmt,
        r5n: it.rnk5WnNope, r5a: it.rnk5WnAmt,
        sell: it.wholEpsdSumNtslAmt,
        auto: it.winType1, man: it.winType2, semi: it.winType3
      }
    };
  }

  function getList(params) {
    var q = ['_=' + Date.now()];
    for (var k in params) {
      if (Object.prototype.hasOwnProperty.call(params, k)) q.push(k + '=' + encodeURIComponent(params[k]));
    }
    return fetch(ENDPOINT + '?' + q.join('&'), { cache: 'no-store', credentials: 'omit' })
      .then(function (r) {
        if (!r.ok) throw new Error('http ' + r.status);
        return r.json();
      })
      .then(function (j) {
        var d = (j && j.data) || {};
        return d.list || [];
      });
  }

  function bakedSnapshot() {
    if (!BAKED.latest) return null;
    return { latest: BAKED.latest, stats: BAKED.stats || null, source: '동행복권' };
  }

  window.L645 = {
    /* 최신 회차 + 통계. 네트워크가 막히면 빌드 시점 스냅샷. */
    latest: function () {
      return getList({}).then(function (list) {
        var d = mapItem(list && list[0]);
        if (!d) throw new Error('empty');
        var out = { latest: d, stats: BAKED.stats || null, source: '동행복권' };
        if (BAKED.latest && BAKED.latest.epsd > d.epsd) {
          out.latest = BAKED.latest;
          out.source = '동행복권';
        }
        return out;
      }).catch(function () {
        var b = bakedSnapshot();
        if (b) return b;
        throw new Error('no data');
      });
    },
    /* 특정 회차. 스냅샷에 있으면 즉시, 없으면 동행복권에서 조회. */
    round: function (epsd) {
      var b = BAKED.draws && BAKED.draws[String(epsd)];
      if (b) return Promise.resolve(b);
      return getList({ srchLtEpsd: String(epsd) }).then(function (list) {
        var d = mapItem(list && list[0]);
        if (!d) throw new Error('empty');
        return d;
      });
    }
  };

  window.initialData = bakedSnapshot();
})();
