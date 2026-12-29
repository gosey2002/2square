/* ==========================================================================
   투스퀘어 (2Square) — 화면 동작
   ========================================================================== */
(function () {
  "use strict";

  /* ── 공통: GA4 이벤트 전송 ─────────────────────────── */
  var PAGE = (location.pathname.split("/").pop() || "index").replace(/\.html$/, "") || "index";
  function track(name, params) {
    if (typeof window.gtag === "function") {
      window.gtag("event", name, params || {});
    }
  }

  /* ── 공통: 헤더 스크롤 ─────────────────────────────── */
  var header = document.querySelector(".site-header");
  function onScroll() {
    if (header) header.classList.toggle("is-scrolled", window.scrollY > 6);
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* ── 공통: 모바일 메뉴 ─────────────────────────────── */
  var navToggle = document.querySelector(".nav-toggle");
  var nav = document.querySelector(".nav");
  if (navToggle && nav) {
    navToggle.addEventListener("click", function () {
      var open = nav.classList.toggle("open");
      navToggle.setAttribute("aria-expanded", open ? "true" : "false");
    });
    nav.addEventListener("click", function (e) {
      if (e.target.closest("a")) {
        nav.classList.remove("open");
        navToggle.setAttribute("aria-expanded", "false");
      }
    });
  }

  /* ── 공통: 연도 ────────────────────────────────────── */
  document.querySelectorAll("[data-year]").forEach(function (el) {
    el.textContent = String(new Date().getFullYear());
  });

  /* ── 공통: 도움말 유틸 ─────────────────────────────── */
  function esc(s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }
  function norm(s) {
    return esc(s).toLowerCase().replace(/\s+/g, "");
  }
  function feeBadge(c) {
    if (c.feeType === "무료") return '<span class="badge badge-free">무료</span>';
    if (c.feeType === "유료") return '<span class="badge badge-pay">유료</span>';
    return '<span class="badge badge-check">지자체 확인</span>';
  }
  function areaText(c) {
    var sido = c.sido || "";
    var city = c.city || "";
    if (sido === "세종") return "세종";
    var area = city.indexOf(sido) === 0 ? city : (sido + " " + city);
    return c.region === sido ? area : c.region + " · " + area;
  }
  function reserveBadge(c) {
    var map = {
      온라인: "badge-online",
      현장: "badge",
      전화: "badge",
      확인: "badge-check"
    };
    var label = c.reserveType === "확인" ? "예약 확인 필요" : c.reserveType + " 접수";
    return '<span class="badge ' + (map[c.reserveType] || "badge") + '">' + esc(label) + "</span>";
  }

  /* ==================================================================
     파크골프장 목록
     ================================================================== */
  var grid = document.getElementById("courseGrid");

  if (grid && window.SQ_COURSES) {
    var state = { q: "", region: "전체", holes: "전체", fee: "전체", reserve: "전체", winter: "전체", sort: "기본" };
    var countEl = document.getElementById("courseCount");
    var searchEl = document.getElementById("courseSearch");
    var holesEl = document.getElementById("filterHoles");
    var feeEl = document.getElementById("filterFee");
    var reserveEl = document.getElementById("filterReserve");
    var sortEl = document.getElementById("filterSort");
    var resetEl = document.getElementById("filterReset");

    var params = new URLSearchParams(window.location.search);
    if (params.get("q")) state.q = params.get("q");
    if (params.get("region")) state.region = params.get("region");
    if (params.get("holes")) state.holes = params.get("holes");
    if (params.get("fee")) state.fee = params.get("fee");
    if (params.get("reserve")) state.reserve = params.get("reserve");
    if (params.get("sort")) state.sort = params.get("sort");
    if (params.get("winter")) state.winter = params.get("winter");
    function syncControls() {
      if (searchEl) searchEl.value = state.q;
      if (holesEl) holesEl.value = state.holes;
      if (feeEl) feeEl.value = state.fee;
      if (reserveEl) reserveEl.value = state.reserve;
      if (sortEl) sortEl.value = state.sort;
    }
    syncControls();

    function matches(c) {
      if (state.region !== "전체" && c.region !== state.region) return false;
      if (state.holes === "9홀 이하" && c.holes > 9) return false;
      if (state.holes === "18홀" && c.holes !== 18) return false;
      if (state.holes === "27홀 이상" && c.holes < 27) return false;
      if (state.fee === "무료" && c.feeType !== "무료") return false;
      if (state.fee === "유료" && c.feeType !== "유료") return false;
      if (state.reserve !== "전체" && c.reserveType !== state.reserve) return false;
      if (state.winter === "휴장" && !c.winterClosed) return false;
      if (state.q) {
        var hay = norm(c.name + c.address + c.city + c.sido + c.region + c.reserve + c.fee + c.closed + c.hours);
        var needle = norm(state.q);
        if (hay.indexOf(needle) === -1) return false;
      }
      return true;
    }

    function sorted(list) {
      var arr = list.slice();
      if (state.sort === "이름순") {
        arr.sort(function (a, b) { return a.name.localeCompare(b.name, "ko"); });
      } else if (state.sort === "홀 많은 순") {
        arr.sort(function (a, b) { return b.holes - a.holes; });
      } else {
        var order = { 수도권: 1, 강원: 2, 충청: 3, 영남: 4, 호남: 5, 제주: 6 };
        arr.sort(function (a, b) { return (order[a.region] || 9) - (order[b.region] || 9); });
      }
      return arr;
    }

    function card(c) {
      return (
        '<article class="course-card">' +
          '<div class="course-top">' +
            '<span class="course-region">' + esc(areaText(c)) + "</span>" +
            '<h3 class="course-name">' + esc(c.name) + "</h3>" +
            '<p class="course-addr">' + esc(c.address) + "</p>" +
          "</div>" +
          '<div class="course-body">' +
            '<dl class="spec"><dt>규모</dt><dd>' + c.holes + "홀</dd></dl>" +
            '<dl class="spec"><dt>이용료</dt><dd>' + esc(c.fee) + "</dd></dl>" +
            '<dl class="spec"><dt>예약</dt><dd>' + esc(c.reserve) + "</dd></dl>" +
            '<dl class="spec"><dt>휴장</dt><dd>' + esc(c.closed) + "</dd></dl>" +
            '<dl class="spec"><dt>운영</dt><dd>' + esc(c.hours) + "</dd></dl>" +
            '<div class="badges">' +
              '<span class="badge badge-holes">' + c.holes + "홀</span>" +
              feeBadge(c) + reserveBadge(c) +
              (c.winterClosed ? '<span class="badge badge-winter">동절기 휴장</span>' : "") +
            "</div>" +
            '<p class="course-note">' + esc(c.note) + "</p>" +
          "</div>" +
          '<div class="course-foot">' +
            '<a class="btn btn-ghost btn-sm" href="' + esc(c.link) + '" target="_blank" rel="noopener noreferrer">' +
              esc(c.linkLabel) + ' <span aria-hidden="true">↗</span></a>' +
          "</div>" +
        "</article>"
      );
    }

    function render() {
      var list = sorted(window.SQ_COURSES.filter(matches));
      grid.innerHTML = list.length
        ? list.map(card).join("")
        : '<div class="empty-state"><div class="big" aria-hidden="true">⛳</div>' +
          "<p><strong>조건에 맞는 구장이 없습니다.</strong></p>" +
          "<p>권역이나 조건을 바꿔 다시 찾아보세요.</p></div>";
      if (countEl) countEl.textContent = String(list.length);
      document.querySelectorAll("[data-region]").forEach(function (b) {
        b.setAttribute("aria-pressed", b.getAttribute("data-region") === state.region ? "true" : "false");
      });
      document.querySelectorAll("[data-quick-filter]").forEach(function (b) {
        var spec = (b.getAttribute("data-quick-filter") || "").split(":");
        var on = state[spec[0]] === spec.slice(1).join(":");
        b.setAttribute("aria-pressed", on ? "true" : "false");
      });
    }

    document.querySelectorAll("[data-quick-filter]").forEach(function (b) {
      b.addEventListener("click", function () {
        var spec = (b.getAttribute("data-quick-filter") || "").split(":");
        var key = spec[0];
        var val = spec.slice(1).join(":");
        if (key === "region" || key === "fee" || key === "reserve" || key === "holes" || key === "winter" || key === "q") {
          state[key] = val;
          syncControls();
          render();
          track("parkgolf_quick_filter", { page: PAGE, filter: key, value: val });
          grid.scrollIntoView({ behavior: "smooth", block: "start" });
        }
      });
    });

    document.querySelectorAll("[data-region]").forEach(function (b) {
      b.addEventListener("click", function () {
        state.region = b.getAttribute("data-region");
        render();
      });
    });
    if (searchEl) {
      searchEl.addEventListener("input", function () {
        state.q = searchEl.value.trim();
        render();
      });
    }
    if (holesEl) holesEl.addEventListener("change", function () { state.holes = holesEl.value; render(); });
    if (feeEl) feeEl.addEventListener("change", function () { state.fee = feeEl.value; render(); });
    if (reserveEl) reserveEl.addEventListener("change", function () { state.reserve = reserveEl.value; render(); });
    if (sortEl) sortEl.addEventListener("change", function () { state.sort = sortEl.value; render(); });
    if (resetEl) {
      resetEl.addEventListener("click", function () {
        state = { q: "", region: "전체", holes: "전체", fee: "전체", reserve: "전체", winter: "전체", sort: "기본" };
        syncControls();
        render();
      });
    }

    render();

    var form = document.getElementById("courseSearchForm");
    if (form) {
      form.addEventListener("submit", function (e) {
        e.preventDefault();
        render();
        grid.scrollIntoView({ behavior: "smooth", block: "start" });
      });
    }
  }

  /* ==================================================================
     홈: 추천 구장
     ================================================================== */
  var featured = document.getElementById("featuredGrid");
  if (featured && window.SQ_COURSES) {
    var picks = ["woldeukeop", "solteo", "soyanggang", "busan-hwamyeong", "suncheon-sangsa", "jeju-chilsipri"];
    featured.innerHTML = picks.map(function (id) {
      var c = window.SQ_COURSES.filter(function (x) { return x.id === id; })[0];
      if (!c) return "";
      return (
        '<a class="hub-card" href="parkgolf.html?q=' + encodeURIComponent(c.name.split(" ")[0]) + '">' +
          '<span class="course-region">' + esc(c.region) + " · " + esc(c.city) + "</span>" +
          "<h3>" + esc(c.name) + "</h3>" +
          "<p>" + c.holes + "홀 · " + esc(c.fee) + "</p>" +
          '<span class="hub-more">자세히 보기 <span aria-hidden="true">→</span></span>' +
        "</a>"
      );
    }).join("");
  }

  /* ==================================================================
     문화·관광 혜택
     ================================================================== */
  var bGrid = document.getElementById("benefitGrid");
  if (bGrid && window.SQ_BENEFITS) {
    var bState = { q: "", region: "전체", type: "전체" };
    var bCount = document.getElementById("benefitCount");
    var bSearch = document.getElementById("benefitSearch");

    var bParams = new URLSearchParams(window.location.search);
    if (bParams.get("bregion")) bState.region = bParams.get("bregion");
    if (bParams.get("btype")) bState.type = bParams.get("btype");
    if (bParams.get("bq")) {
      bState.q = bParams.get("bq");
      if (bSearch) bSearch.value = bState.q;
    }

    function bMatch(b) {
      if (bState.region !== "전체" && b.region !== bState.region && !(bState.region !== "전국" && b.region === "전국")) return false;
      if (bState.type !== "전체" && b.type !== bState.type) return false;
      if (bState.q) {
        var hay = norm(b.title + b.target + b.value + b.note + b.type + b.region);
        if (hay.indexOf(norm(bState.q)) === -1) return false;
      }
      return true;
    }

    function bCard(b) {
      return (
        '<article class="benefit-card">' +
          '<div class="benefit-head">' +
            '<span class="course-region">' + esc(b.region) + "</span>" +
            '<span class="badge">' + esc(b.type) + "</span>" +
          "</div>" +
          "<h3>" + esc(b.title) + "</h3>" +
          '<p class="benefit-value">' + esc(b.value) + "</p>" +
          '<p class="benefit-target"><strong>대상</strong> · ' + esc(b.target) + "</p>" +
          '<p class="benefit-note">' + esc(b.note) + "</p>" +
          '<a class="benefit-link" href="' + esc(b.link) + '" target="_blank" rel="noopener noreferrer">' +
            esc(b.linkLabel) + " 바로가기 <span aria-hidden=\"true\">↗</span></a>" +
        "</article>"
      );
    }

    function bRender() {
      var list = window.SQ_BENEFITS.filter(bMatch);
      bGrid.innerHTML = list.length
        ? list.map(bCard).join("")
        : '<div class="empty-state"><div class="big" aria-hidden="true">🍃</div>' +
          "<p><strong>조건에 맞는 혜택이 없습니다.</strong></p>" +
          "<p>권역이나 유형을 바꿔 다시 찾아보세요.</p></div>";
      if (bCount) bCount.textContent = String(list.length);
      document.querySelectorAll("[data-bregion]").forEach(function (el) {
        el.setAttribute("aria-pressed", el.getAttribute("data-bregion") === bState.region ? "true" : "false");
      });
      document.querySelectorAll("[data-btype]").forEach(function (el) {
        el.setAttribute("aria-pressed", el.getAttribute("data-btype") === bState.type ? "true" : "false");
      });
      document.querySelectorAll("[data-bquick]").forEach(function (el) {
        var spec = (el.getAttribute("data-bquick") || "").split(":");
        var key = spec[0];
        var val = spec.slice(1).join(":");
        var on = (key === "region" && bState.region === val) || (key === "type" && bState.type === val) || (key === "q" && bState.q === val);
        el.setAttribute("aria-pressed", on ? "true" : "false");
      });
    }

    document.querySelectorAll("[data-bquick]").forEach(function (el) {
      el.addEventListener("click", function () {
        var spec = (el.getAttribute("data-bquick") || "").split(":");
        var key = spec[0];
        var val = spec.slice(1).join(":");
        if (key === "region" || key === "type" || key === "q") {
          bState[key] = val;
          if (key === "q" && bSearch) bSearch.value = val;
          bRender();
          track("benefits_quick_filter", { page: PAGE, filter: key, value: val });
          bGrid.scrollIntoView({ behavior: "smooth", block: "start" });
        }
      });
    });

    document.querySelectorAll("[data-bregion]").forEach(function (el) {
      el.addEventListener("click", function () { bState.region = el.getAttribute("data-bregion"); bRender(); });
    });
    document.querySelectorAll("[data-btype]").forEach(function (el) {
      el.addEventListener("click", function () { bState.type = el.getAttribute("data-btype"); bRender(); });
    });
    if (bSearch) {
      bSearch.addEventListener("input", function () { bState.q = bSearch.value.trim(); bRender(); });
    }
    bRender();
  }

  /* ==================================================================
     상담 신청 폼 (FormSubmit)
     ================================================================== */
  var SUBMIT_EMAIL = "realoio@naver.com";
  var FORM_ENDPOINT = "https://formsubmit.co/ajax/" + SUBMIT_EMAIL;
  var startedAt = Date.now();

  document.querySelectorAll("[data-consult-form]").forEach(function (form) {
    var status = form.querySelector(".form-status");
    var kind = form.getAttribute("data-consult-form");

    function setStatus(cls, msg) {
      if (!status) return;
      status.className = "form-status show " + cls;
      status.textContent = msg;
    }

    form.addEventListener("submit", function (e) {
      e.preventDefault();

      var name = form.querySelector('[name="name"]');
      var phone = form.querySelector('[name="phone"]');
      var agree = form.querySelector('[name="agree"]');
      var honey = form.querySelector('[name="_honey"]');

      if (honey && honey.value) return; // 스팸 봇
      if (Date.now() - startedAt < 2500) {
        setStatus("err", "잠시 후 다시 신청해 주세요.");
        return;
      }
      if (!name || name.value.trim().length < 2) {
        setStatus("err", "이름을 두 글자 이상 입력해 주세요.");
        if (name) name.focus();
        return;
      }
      var digits = (phone ? phone.value : "").replace(/[^0-9]/g, "");
      if (digits.length < 9 || digits.length > 11) {
        setStatus("err", "연락처를 정확히 입력해 주세요. (예: 010-1234-5678)");
        if (phone) phone.focus();
        return;
      }
      if (!agree || !agree.checked) {
        setStatus("err", "개인정보 수집·이용에 동의해 주세요.");
        if (agree) agree.focus();
        return;
      }

      var data = { _subject: "[투스퀘어] " + kind + " 상담 신청", _template: "table", _captcha: "false" };
      new FormData(form).forEach(function (value, key) {
        if (key === "agree" || key === "_honey") return;
        data[key] = value;
      });
      data["접수 구분"] = kind;
      data["신청 페이지"] = window.location.href;

      setStatus("busy", "신청 내용을 보내는 중입니다…");
      var btn = form.querySelector('[type="submit"]');
      if (btn) btn.disabled = true;

      fetch(FORM_ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify(data)
      })
        .then(function (res) { return res.json().catch(function () { return {}; }); })
        .then(function (res) {
          if (res && (res.success === "true" || res.success === true)) {
            var ev = kind === "통신 3사" ? "telecom_consult_click" : "coway_consult_click";
            track(ev, { page: PAGE, method: "form_submit", consult_type: kind, interest: data.interest || "" });
            track("generate_lead", { page: PAGE, consult_type: kind, method: "form_submit" });
            setStatus("ok", "상담 신청이 접수되었습니다. 영업일 기준 1~2일 안에 연락드리겠습니다.");
            form.reset();
          } else {
            throw new Error("fail");
          }
        })
        .catch(function () {
          setStatus(
            "err",
            "전송이 되지 않았습니다. 잠시 후 다시 시도하시거나 070-8984-7400으로 전화 주세요."
          );
        })
        .finally(function () {
          if (btn) btn.disabled = false;
        });
    });
  });

  /* ── 공유하기 · 링크 복사 ───────────────────────────── */
  var toastEl = null;
  var toastTimer = null;
  var COPY_MSG = "링크가 복사되었습니다. 카카오톡에 붙여넣기 하세요!";
  var COPY_FAIL = "링크를 복사하지 못했습니다. 주소창의 주소를 직접 복사해 주세요.";

  function ensureToast() {
    if (toastEl) return toastEl;
    toastEl = document.createElement("div");
    toastEl.className = "toast";
    toastEl.setAttribute("role", "status");
    toastEl.setAttribute("aria-live", "polite");
    document.body.appendChild(toastEl);
    return toastEl;
  }
  function showToast(msg) {
    var el = ensureToast();
    el.textContent = msg;
    el.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      el.classList.remove("show");
    }, 5000);
  }
  function legacyCopy(text) {
    var ta = document.createElement("textarea");
    ta.value = text;
    ta.setAttribute("readonly", "");
    ta.style.position = "fixed";
    ta.style.top = "-1000px";
    ta.style.left = "0";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    try {
      ta.setSelectionRange(0, ta.value.length);
    } catch (e) {
      /* noop */
    }
    var ok = false;
    try {
      ok = document.execCommand("copy");
    } catch (e) {
      ok = false;
    }
    document.body.removeChild(ta);
    return ok;
  }
  function copyLink(url, done) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(url).then(
        function () {
          done(true);
        },
        function () {
          done(legacyCopy(url));
        }
      );
    } else {
      done(legacyCopy(url));
    }
  }
  function shareData(btn) {
    var canon = document.querySelector('link[rel="canonical"]');
    var desc = document.querySelector('meta[name="description"]');
    var title = (btn && btn.getAttribute("data-share-title")) || document.title;
    var text = (btn && btn.getAttribute("data-share-text")) || (desc ? desc.content : document.title);
    return {
      title: title,
      text: text,
      url: canon && canon.href ? canon.href : window.location.href
    };
  }
  function afterCopy(ok) {
    showToast(ok ? COPY_MSG : COPY_FAIL);
  }

  document.querySelectorAll("[data-share]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var data = shareData(btn);
      if (navigator.share) {
        track("share_click", { page: PAGE, method: "native_share" });
        navigator.share(data).catch(function (err) {
          // 사용자가 공유 시트를 닫은 경우는 그대로 종료
          if (err && err.name === "AbortError") return;
          copyLink(data.url, afterCopy);
        });
      } else {
        track("share_click", { page: PAGE, method: "copy_link" });
        copyLink(data.url, afterCopy);
      }
    });
  });

  document.querySelectorAll("[data-copy-link]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      track("share_click", { page: PAGE, method: "copy_link" });
      copyLink(shareData(btn).url, afterCopy);
    });
  });

  /* ── 개인정보 처리방침 모달 ────────────────────────── */
  var modal = document.getElementById("privacyModal");
  if (modal) {
    document.querySelectorAll("[data-open-privacy]").forEach(function (btn) {
      btn.addEventListener("click", function (e) {
        e.preventDefault();
        modal.classList.add("open");
        modal.querySelector(".modal-close").focus();
      });
    });
    modal.addEventListener("click", function (e) {
      if (e.target === modal || e.target.hasAttribute("data-close-privacy")) {
        modal.classList.remove("open");
      }
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") modal.classList.remove("open");
    });
  }
  /* ── 공통: PWA (서비스워커 등록 + 홈 화면 설치) ────── */
  var isStandalone =
    (window.matchMedia && window.matchMedia("(display-mode: standalone)").matches) ||
    window.navigator.standalone === true;

  if ("serviceWorker" in navigator) {
    window.addEventListener("load", function () {
      navigator.serviceWorker.register("/sw.js").catch(function () {});
    });
  }

  if (!isStandalone) {
    var ua = navigator.userAgent || "";
    var isIOS = /iPad|iPhone|iPod/.test(ua) ||
      (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
    var isAndroid = /Android/.test(ua);
    var DISMISS_KEY = "t2s_install_hide_until";
    var deferredPrompt = null;
    var installBar = null;

    function installHidden() {
      try {
        return Number(localStorage.getItem(DISMISS_KEY) || 0) > Date.now();
      } catch (e) {
        return false;
      }
    }

    function hideInstallBar() {
      try {
        localStorage.setItem(DISMISS_KEY, String(Date.now() + 1000 * 60 * 60 * 24 * 30));
      } catch (e) {}
      if (installBar && installBar.parentNode) installBar.parentNode.removeChild(installBar);
      installBar = null;
    }

    function closeGuide() {
      var guide = document.getElementById("installGuide");
      if (guide) guide.classList.remove("open");
    }

    function guideSteps() {
      if (isIOS) {
        return [
          "화면 <b>아래 가운데</b>의 <b>공유 버튼</b>(□ 안에 ↑)을 누릅니다.",
          "목록을 조금 내려 <b>홈 화면에 추가</b>를 누릅니다.",
          "오른쪽 위 <b>추가</b>를 누르면 바탕화면에 <b>투스퀘어</b> 앱이 생깁니다.",
          "다음부터는 바탕화면의 투스퀘어 아이콘을 누르면 바로 열립니다."
        ];
      }
      return [
        "브라우저 <b>오른쪽 위 메뉴</b>(⋮ 또는 ≡)를 누릅니다.",
        "<b>앱 설치</b> 또는 <b>홈 화면에 추가</b>를 누릅니다.",
        "<b>설치</b>를 누르면 바탕화면에 <b>투스퀘어</b> 앱이 생깁니다.",
        "다음부터는 바탕화면의 투스퀘어 아이콘을 누르면 바로 열립니다."
      ];
    }

    function openGuide() {
      var guide = document.getElementById("installGuide");
      if (!guide) {
        guide = document.createElement("div");
        guide.className = "modal";
        guide.id = "installGuide";
        var list = guideSteps().map(function (t) {
          return "<li>" + t + "</li>";
        }).join("");
        guide.innerHTML =
          '<div class="modal-box install-guide" role="dialog" aria-modal="true" aria-labelledby="installGuideTitle">' +
            '<h3 id="installGuideTitle">홈 화면에 앱 설치</h3>' +
            '<p class="install-guide-lead">바탕화면에 아이콘을 만들어 두면 주소를 치지 않고 한 번에 열 수 있습니다.</p>' +
            '<ol class="install-guide-list">' + list + "</ol>" +
            '<button type="button" class="btn btn-primary modal-close" data-close-install>확인했습니다</button>' +
          "</div>";
        document.body.appendChild(guide);
        guide.addEventListener("click", function (e) {
          if (e.target === guide || e.target.hasAttribute("data-close-install")) closeGuide();
        });
        document.addEventListener("keydown", function (e) {
          if (e.key === "Escape") closeGuide();
        });
      }
      guide.classList.add("open");
      var btn = guide.querySelector("[data-close-install]");
      if (btn) btn.focus();
    }

    function startInstall() {
      track("pwa_install_click", {
        page: PAGE,
        method: deferredPrompt ? "browser_prompt" : "manual_guide",
        platform: isIOS ? "ios" : isAndroid ? "android" : "other"
      });
      if (deferredPrompt) {
        var p = deferredPrompt;
        deferredPrompt = null;
        p.prompt();
        if (p.userChoice && p.userChoice.then) {
          p.userChoice.then(function (choice) {
            if (choice && choice.outcome === "accepted") hideInstallBar();
          }).catch(function () {});
        }
        return;
      }
      openGuide();
    }

    function showInstallBar() {
      if (installBar || document.getElementById("installBar") || installHidden()) return;
      var bar = document.createElement("div");
      bar.className = "install-cta";
      bar.id = "installBar";
      bar.innerHTML =
        '<button type="button" class="install-cta-main">' +
          '<svg class="install-cta-icon" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">' +
            '<rect x="7" y="2.5" width="10" height="19" rx="3"></rect><path d="M10.4 18.6h3.2"></path>' +
          "</svg>" +
          "홈 화면에 앱 설치" +
        "</button>" +
        '<button type="button" class="install-cta-x" aria-label="설치 안내 닫기">✕</button>';
      document.body.appendChild(bar);
      bar.querySelector(".install-cta-main").addEventListener("click", startInstall);
      bar.querySelector(".install-cta-x").addEventListener("click", hideInstallBar);
      installBar = bar;
    }

    window.addEventListener("beforeinstallprompt", function (e) {
      e.preventDefault();
      deferredPrompt = e;
      showInstallBar();
    });

    window.addEventListener("appinstalled", function () {
      track("pwa_installed", { page: PAGE, platform: isIOS ? "ios" : isAndroid ? "android" : "other" });
      deferredPrompt = null;
      if (installBar && installBar.parentNode) installBar.parentNode.removeChild(installBar);
      installBar = null;
    });

    if (isIOS) {
      if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", showInstallBar);
      } else {
        showInstallBar();
      }
    } else if (isAndroid) {
      // 원터치 프롬프트가 아직 준비되지 않은 첫 방문에서도 안내는 보이게
      if ("serviceWorker" in navigator) {
        navigator.serviceWorker.ready.then(showInstallBar).catch(function () {});
      } else {
        setTimeout(showInstallBar, 1500);
      }
    }
  }

  /* ── 공통: 전환 클릭 추적 (OiO 스토어·전화·상담 이동) ── */
  document.addEventListener(
    "click",
    function (e) {
      var el = e.target;
      var a = el && el.closest ? el.closest("a") : null;
      if (!a) return;
      var href = a.getAttribute("href") || "";
      var label = (a.textContent || "").replace(/\s+/g, " ").trim().slice(0, 60);

      if (href.indexOf("smartstore.naver.com") !== -1) {
        track("oio_store_click", { page: PAGE, link_url: href, link_text: label });
      } else if (href.indexOf("tel:") === 0) {
        track("phone_click", { page: PAGE, link_text: label });
      } else if (href.indexOf("#consult") !== -1) {
        var target = href.split("#")[0] || PAGE + ".html";
        var ev = target.indexOf("telecom") !== -1 ? "telecom_consult_click" : "coway_consult_click";
        track(ev, { page: PAGE, method: "cta", target: href || "#consult", link_text: label });
      }
    },
    true
  );
})();
