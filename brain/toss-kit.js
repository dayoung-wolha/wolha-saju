/* 월하 · 공통 키트 — 공유하기 / 리워드 광고 / 알림 동의 (토스 앱 안에서만 동작, 밖에서는 자동 대체) */
(function () {
  "use strict";

  var STORE = "wolha.tosskit.v1";

  function sdk() { return window.__wolhaSdk || null; }
  function inToss() { return !!(window.ReactNativeWebView); }
  function load() {
    try { return JSON.parse(localStorage.getItem(STORE)) || {}; } catch (e) { return {}; }
  }
  function save(s) {
    try { localStorage.setItem(STORE, JSON.stringify(s)); } catch (e) {}
  }
  function todayKey() {
    var d = new Date();
    return d.getFullYear() + "-" + (d.getMonth() + 1) + "-" + d.getDate();
  }

  /* ── 공유하기 ──────────────────────────────────────────── */
  function fallbackShare(text) {
    if (navigator.share) {
      return navigator.share({ text: text }).then(function () { return "native"; },
        function () { return copyText(text) ? "clipboard" : "fail"; });
    }
    return Promise.resolve(copyText(text) ? "clipboard" : "fail");
  }

  function copyText(text) {
    try {
      var ta = document.createElement("textarea");
      ta.value = text;
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      var ok = document.execCommand("copy");
      document.body.removeChild(ta);
      return ok;
    } catch (e) { return false; }
  }

  function shareResult(o) {
    var s = sdk();
    var text = o.text || "";
    if (!s || !s.Share || !s.Share.createLink || !inToss()) return fallbackShare(text);
    var link;
    try {
      link = s.Share.createLink({ path: "intoss://" + o.appName });
    } catch (e) {
      return fallbackShare(text);
    }
    return link.then(function (url) {
      return s.Share.sendMessage({ message: url ? text + "\n" + url : text });
    }).then(function () {
      return "toss";
    }).catch(function () {
      return fallbackShare(text);
    });
  }

  /* ── 리워드 광고 ───────────────────────────────────────── */
  function safeCall(fn, dflt) {
    try { return fn(); } catch (e) { return dflt; }
  }

  function showReward(o) {
    var s = sdk();
    var Ads = s && s.Ads;
    var done = false;
    var timer = null;

    function finish(kind) {
      if (done) return;
      done = true;
      if (timer) clearTimeout(timer);
      if (kind === "granted") { if (o.onGranted) o.onGranted(); return; }
      if (kind === "denied") { if (o.onDenied) o.onDenied(); return; }
      if (o.onUnavailable) o.onUnavailable(kind);
    }

    var supported = safeCall(function () { return Ads.loadFullScreenAd.isSupported(); }, null);
    if (!Ads || !Ads.loadFullScreenAd || supported === false) {
      finish("unsupported");
      return;
    }
    var earned = false;
    try {
      Ads.loadFullScreenAd({
        options: { adGroupId: o.groupId },
        onEvent: function (ev) {
          if (ev.type !== "loaded") return;
          try {
            Ads.showFullScreenAd({
              options: { adGroupId: o.groupId },
              onEvent: function (e2) {
                if (e2.type === "userEarnedReward") earned = true;
                if (e2.type === "dismissed") finish(earned ? "granted" : "denied");
                if (e2.type === "failedToShow") finish(earned ? "granted" : "unavailable");
              },
              onError: function () { finish(earned ? "granted" : "unavailable"); }
            });
          } catch (e) { finish("unavailable"); }
        },
        onError: function () { finish("unavailable"); }
      });
      timer = setTimeout(function () { finish("unavailable"); }, 15000);
    } catch (e) {
      finish("unavailable");
    }
  }

  /* ── 알림 동의 ─────────────────────────────────────────── */
  function askNotify(o) {
    var s = sdk();
    var N = s && s.Notification;
    if (!N || !N.requestAgreement) {
      o.onResult("unsupported");
      return;
    }
    var supported = safeCall(function () { return N.requestAgreement.isSupported(); }, null);
    if (supported === false) {
      o.onResult("unsupported");
      return;
    }
    var cleanup = null;
    try {
      cleanup = N.requestAgreement({
        options: { templateCode: o.templateCode },
        onEvent: function (r) {
          if (cleanup) cleanup();
          o.onResult(r.type);
        },
        onError: function () {
          if (cleanup) cleanup();
          o.onResult("error");
        }
      });
    } catch (e) {
      o.onResult("error");
    }
  }

  /* ── 심층 풀이 그리기 ─────────────────────────────────── */
  function esc(s) {
    return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  }

  function renderDeep(el, spec) {
    var html = [];
    if (spec.lead) html.push('<p class="tk-deep-lead">' + esc(spec.lead) + "</p>");
    if (spec.rows && spec.rows.length) {
      html.push('<div class="tk-rows">');
      for (var i = 0; i < spec.rows.length; i++) {
        var r = spec.rows[i];
        var w = Math.max(6, Math.min(100, r.pct));
        html.push(
          '<div class="tk-row">' +
            '<span class="tk-row-k">' + esc(r.k) + "</span>" +
            '<span class="tk-row-bar"><i style="width:' + w + '%"></i></span>' +
            '<span class="tk-row-v">' + esc(r.label) + "</span>" +
          "</div>"
        );
      }
      html.push("</div>");
    }
    if (spec.notes && spec.notes.length) {
      html.push('<div class="tk-notes">');
      for (var j = 0; j < spec.notes.length; j++) {
        html.push(
          '<div class="tk-note">' +
            '<p class="tk-note-t">' + esc(spec.notes[j].t) + "</p>" +
            '<p class="tk-note-b">' + esc(spec.notes[j].b) + "</p>" +
          "</div>"
        );
      }
      html.push("</div>");
    }
    var foot = spec.foot || '재미로 보는 예고예요. 중요한 결정의 근거로 쓰지 마세요.';
    html.push('<p class="tk-deep-foot">' + esc(foot) + '</p>');
    el.innerHTML = html.join("");
  }

  /* ── 초기 연결 ─────────────────────────────────────────── */
  function init(cfg) {
    var store = load();
    var tk = { id: todayKey() + "|" + cfg.appName };

    /* 공유 버튼 */
    var shareBtns = document.querySelectorAll("[data-tk-share]");
    for (var i = 0; i < shareBtns.length; i++) {
      (function (btn) {
        btn.addEventListener("click", function () {
          var text = "";
          try { text = cfg.shareText ? cfg.shareText() : ""; } catch (e) {}
          btn.disabled = true;
          shareResult({ appName: cfg.appName, text: text }).then(function (how) {
            btn.disabled = false;
            if (how === "clipboard") flash(btn, "복사했어요");
            else if (how === "fail") flash(btn, "잠시 뒤 다시");
            else flash(btn, "공유 창을 열었어요");
          });
        });
      })(shareBtns[i]);
    }

    /* 심층 풀이 */
    var lock = document.getElementById("tk-deep-lock");
    var body = document.getElementById("tk-deep-body");
    var openBtn = document.getElementById("tk-deep-open");
    var note = document.getElementById("tk-deep-note");

    function paintDeep() {
      try { renderDeep(body, cfg.deep()); } catch (e) {}
      body.hidden = false;
      if (lock) lock.hidden = true;
      if (note) note.hidden = true;
    }

    function noteText(msg) {
      if (!note) return;
      note.textContent = msg;
      note.hidden = !msg;
    }

    if (openBtn) {
      if (store["deep:" + tk.id]) paintDeep();
      openBtn.addEventListener("click", function () {
        openBtn.disabled = true;
        noteText("");
        showReward({
          groupId: cfg.deepAdGroupId,
          onGranted: function () {
            openBtn.disabled = false;
            var s2 = load();
            s2["deep:" + tk.id] = 1;
            save(s2);
            paintDeep();
          },
          onDenied: function () {
            openBtn.disabled = false;
            noteText("광고를 끝까지 보면 열려요. 다시 눌러 주세요.");
          },
          onUnavailable: function () {
            openBtn.disabled = false;
            var s3 = load();
            s3["deep:" + tk.id] = 1;
            save(s3);
            paintDeep();
            if (note) { note.textContent = "지금은 광고 없이 열었어요."; note.hidden = false; }
          }
        });
      });
    }

    /* 알림 받기 */
    var notifyBtn = document.getElementById("tk-notify-btn");
    var notifyMsg = document.getElementById("tk-notify-msg");
    if (notifyBtn) {
      var agreed = store["notify:" + cfg.appName];
      if (agreed === "on") {
        notifyBtn.textContent = "알림 켜짐";
        notifyBtn.disabled = true;
        if (notifyMsg) notifyMsg.textContent = "매일 아침 8시에 알려드릴게요.";
      }
      notifyBtn.addEventListener("click", function () {
        notifyBtn.disabled = true;
        askNotify({
          templateCode: cfg.notifyTemplateCode,
          onResult: function (type) {
            notifyBtn.disabled = false;
            if (type === "newAgreement" || type === "alreadyAgreed") {
              var s4 = load();
              s4["notify:" + cfg.appName] = "on";
              save(s4);
              notifyBtn.textContent = "알림 켜짐";
              notifyBtn.disabled = true;
              if (notifyMsg) notifyMsg.textContent = "매일 아침 8시에 알려드릴게요.";
            } else if (type === "agreementRejected") {
              if (notifyMsg) notifyMsg.textContent = "알림을 받지 않기로 했어요.";
            } else if (type === "unsupported") {
              if (notifyMsg) notifyMsg.textContent = "토스 앱 최신 버전에서 알림을 켤 수 있어요.";
            } else {
              if (notifyMsg) notifyMsg.textContent = "지금은 알림을 켤 수 없어요. 조금 뒤 다시 시도해 주세요.";
            }
          }
        });
      });
    }
  }

  function flash(btn, msg) {
    var old = btn.textContent;
    btn.textContent = msg;
    setTimeout(function () { btn.textContent = old; }, 1600);
  }

  window.TK = {
    init: init,
    share: shareResult,
    reward: showReward,
    notify: askNotify,
    renderDeep: renderDeep,
    inToss: inToss
  };
})();
