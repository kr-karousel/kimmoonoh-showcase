/*!
 * Store app demo — vanilla component, no dependencies.
 * mount(el) builds the phone UI and wires real interactions:
 * tabs, period switch, big-type switch, brand colour, staff detail, booking status.
 */
(function (global) {
  "use strict";

  var DATA = {
    store: "살롱 뤼미에르",
    owner: "원장님",
    date: "12월 17일 목요일",
    today: { total: 1284000, count: 12, avg: 107000, delta: 8.4 },
    month: { total: 21900000, delta: 12.4, revisit: 62, passSold: 7 },
    periods: {
      day: {
        label: "오늘 매출",
        total: 1284000,
        delta: 8.4,
        count: "12건",
        avg: "107,000원",
        pass: "3건",
        labels: ["10", "12", "14", "16", "18", "20"],
        values: [164000, 240000, 220000, 260000, 250000, 150000],
        unit: "시"
      },
      week: {
        label: "최근 7일 매출",
        total: 9944000,
        delta: 3.1,
        count: "94건",
        avg: "105,800원",
        pass: "21건",
        labels: ["금", "토", "일", "월", "화", "수", "목"],
        values: [1480000, 2240000, 1620000, 940000, 1360000, 1020000, 1284000],
        unit: ""
      },
      month: {
        label: "12월 누적 매출",
        total: 21900000,
        delta: 12.4,
        count: "206건",
        avg: "106,300원",
        pass: "48건",
        labels: ["1주", "2주", "3주"],
        values: [7120000, 8840000, 5940000],
        unit: ""
      }
    },
    menus: [
      { name: "컷", amount: 420000, count: 6 },
      { name: "염색", amount: 396000, count: 3 },
      { name: "펌", amount: 288000, count: 2 },
      { name: "클리닉", amount: 180000, count: 1 }
    ],
    staff: [
      { name: "김서연", role: "원장", sales: 7280000, count: 68, fresh: 14, rate: 0.1 },
      { name: "이지은", role: "디자이너", sales: 5900000, count: 54, fresh: 11, rate: 0.1 },
      { name: "박하늘", role: "디자이너", sales: 4960000, count: 47, fresh: 9, rate: 0.1 },
      { name: "최유진", role: "스태프", sales: 2100000, count: 39, fresh: 0, rate: 0.05 }
    ],
    staffOther: 1660000,
    staffTotal: 21900000,
    passes: [
      { name: "10회 정액권", price: 350000, sold: 7, used: 28, total: 70 },
      { name: "5회 정액권", price: 190000, sold: 12, used: 22, total: 60 },
      { name: "3회 정액권", price: 120000, sold: 9, used: 11, total: 27 }
    ],
    bookings: [
      { time: "10:30", name: "김민지", menu: "컷 · 김서연", status: "ok" },
      { time: "13:00", name: "이수현", menu: "염색 · 이지은", status: "ok" },
      { time: "15:30", name: "박지영", menu: "펌 · 박하늘", status: "wait" },
      { time: "17:00", name: "최아름", menu: "컷 · 김서연", status: "wait" }
    ]
  };

  var ICONS = {
    home:
      '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 10.5 12 4l8 6.5V20a1 1 0 0 1-1 1h-4.5v-6h-5v6H5a1 1 0 0 1-1-1z"/></svg>',
    sales:
      '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 20V9m5 11V5m5 15v-8m5 8V11"/></svg>',
    staff:
      '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="9" cy="8" r="3.2"/><path d="M3.5 20c0-3.1 2.5-5.2 5.5-5.2s5.5 2.1 5.5 5.2"/><path d="M16.5 5.6a3 3 0 0 1 0 5.8M18 14.6c1.7.7 2.7 2.3 2.7 4.2"/></svg>',
    pass:
      '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3.5" y="6" width="17" height="13" rx="2.4"/><path d="M3.5 10.5h17M8 3.8v3M16 3.8v3"/></svg>',
    bell:
      '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M18 15.5V11a6 6 0 1 0-12 0v4.5L4.5 18h15z"/><path d="M10 21h4"/></svg>'
  };

  function fmt(n) {
    return Math.round(n).toLocaleString("ko-KR");
  }

  function won(n) {
    return fmt(n) + "원";
  }

  function el(html) {
    var t = document.createElement("template");
    t.innerHTML = html.trim();
    return t.content.firstElementChild;
  }

  function mount(root, opts) {
    opts = opts || {};
    var animate = opts.animate !== false;
    var tab = opts.tab || "home";
    var period = opts.period || "day";
    var brand = opts.brand || "rose";
    var big = opts.big ? "on" : "off";

    root.classList.add("phone");
    root.dataset.tab = tab;
    root.dataset.period = period;
    root.dataset.brand = brand;
    root.dataset.big = big;
    if (!animate) root.classList.add("no-anim");

    var stats = DATA.periods[period];

    root.innerHTML =
      '<div class="device"><div class="screen">' +
      '<div class="notch"></div>' +
      '<div class="statusbar"><span>9:41</span><span class="sb-right">' +
      '<svg viewBox="0 0 18 12" aria-hidden="true"><path d="M1 9v2M5 6.5V11M9 4v7M13 1.5V11" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" fill="none"/></svg>' +
      '<svg viewBox="0 0 16 12" aria-hidden="true"><path d="M1 4.2a10 10 0 0 1 14 0M3.6 7a6.4 6.4 0 0 1 8.8 0M6.2 9.6a2.7 2.7 0 0 1 3.6 0" stroke="currentColor" stroke-width="1.4" fill="none" stroke-linecap="round"/></svg>' +
      '<svg viewBox="0 0 26 12" aria-hidden="true"><rect x="0.6" y="0.6" width="21" height="10.8" rx="2.6" stroke="currentColor" stroke-width="1.1" fill="none"/><rect x="2.2" y="2.2" width="15" height="7.6" rx="1.4" fill="currentColor"/><path d="M23.2 4v4" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>' +
      "</span></div>" +
      '<header class="appbar">' +
      '<div class="logo" aria-hidden="true"><span>L</span></div>' +
      '<div class="store"><strong>' +
      DATA.store +
      "</strong><span>" +
      DATA.owner +
      " · 오늘 4건 예약</span></div>" +
      '<div class="appbar-actions">' +
      '<button class="big-toggle" type="button" role="switch" aria-checked="' +
      (big === "on") +
      '" aria-label="큰글씨 모드">' +
      '<span class="bt-label">큰글씨</span><span class="sw" aria-hidden="true"></span></button>' +
      '<button class="bell" type="button" aria-label="알림 2건">' +
      ICONS.bell +
      "</button></div></header>" +
      '<div class="brandbar"><span class="brandbar-label">로고 컬러</span>' +
      '<div class="dots" role="group" aria-label="매장 로고 컬러">' +
      '<button class="dot" type="button" data-brand="rose" aria-pressed="' +
      (brand === "rose") +
      '" aria-label="로즈"></button>' +
      '<button class="dot" type="button" data-brand="sage" aria-pressed="' +
      (brand === "sage") +
      '" aria-label="세이지 그린"></button>' +
      '<button class="dot" type="button" data-brand="gold" aria-pressed="' +
      (brand === "gold") +
      '" aria-label="골드"></button>' +
      "</div></div>" +
      '<main class="screen-body">' +
      renderHome(stats) +
      renderSales(stats) +
      renderStaff() +
      renderPass() +
      "</main>" +
      '<nav class="tabbar" aria-label="앱 메뉴">' +
      tabBtn("home", "홈", ICONS.home) +
      tabBtn("sales", "매출", ICONS.sales) +
      tabBtn("staff", "직원", ICONS.staff) +
      tabBtn("pass", "예약", ICONS.pass) +
      "</nav>" +
      "</div></div>";

    var q = function (sel) {
      return root.querySelector(sel);
    };
    var qa = function (sel) {
      return Array.prototype.slice.call(root.querySelectorAll(sel));
    };

    /* ------------------------------------------------------------ tabs */
    function showTab(name, scroll) {
      tab = name;
      root.dataset.tab = name;
      qa(".panel").forEach(function (p) {
        p.classList.toggle("is-on", p.dataset.panel === name);
      });
      qa(".tabbar button").forEach(function (b) {
        b.setAttribute("aria-selected", b.dataset.tab === name ? "true" : "false");
      });
      if (scroll !== false) q(".screen-body").scrollTop = 0;
      drawChart();
    }

    qa(".tabbar button").forEach(function (b) {
      b.addEventListener("click", function () {
        showTab(b.dataset.tab);
      });
    });

    /* ---------------------------------------------------------- periods */
    function numberTo(node, value, suffix) {
      if (!animate) {
        node.textContent = fmt(value) + (suffix || "");
        return;
      }
      var from = 0;
      var start = performance.now();
      var dur = 420;
      function step(now) {
        var p = Math.min(1, (now - start) / dur);
        var e = 1 - Math.pow(1 - p, 3);
        node.textContent = fmt(from + (value - from) * e) + (suffix || "");
        if (p < 1) requestAnimationFrame(step);
      }
      requestAnimationFrame(step);
    }

    function setPeriod(p) {
      period = p;
      root.dataset.period = p;
      var d = DATA.periods[p];
      qa(".seg button").forEach(function (b) {
        b.setAttribute("aria-selected", b.dataset.period === p ? "true" : "false");
      });
      q('[data-role="sales-label"]').textContent = d.label;
      numberTo(q('[data-role="sales-total"]'), d.total, "원");
      q('[data-role="sales-delta"]').textContent = "+" + d.delta + "%";
      q('[data-role="stat-count"]').textContent = d.count;
      q('[data-role="stat-avg"]').textContent = d.avg;
      q('[data-role="stat-pass"]').textContent = d.pass;
      drawChart();
    }

    qa(".seg button").forEach(function (b) {
      b.addEventListener("click", function () {
        setPeriod(b.dataset.period);
      });
    });

    function drawChart() {
      var d = DATA.periods[period];
      var max = Math.max.apply(null, d.values);
      var wrap = q(".chart");
      wrap.innerHTML = d.values
        .map(function (v, i) {
          var h = Math.max(12, Math.round((v / max) * 100));
          return (
            '<div class="bar-col' +
            (v === max ? " is-top" : "") +
            '"><div class="bar-track"><span class="bar-fill" data-v="' +
            v +
            '" style="height:' +
            h +
            '%"></span></div><span class="bar-label">' +
            d.labels[i] +
            "</span></div>"
          );
        })
        .join("");
    }

    /* ------------------------------------------------------------- big */
    q(".big-toggle").addEventListener("click", function () {
      setBig(root.dataset.big !== "on");
    });

    function setBig(on) {
      root.dataset.big = on ? "on" : "off";
      var b = q(".big-toggle");
      b.setAttribute("aria-checked", on ? "true" : "false");
    }

    /* ----------------------------------------------------------- brand */
    qa(".dot").forEach(function (b) {
      b.addEventListener("click", function () {
        setBrand(b.dataset.brand);
      });
    });

    function setBrand(name) {
      root.dataset.brand = name;
      qa(".dot").forEach(function (b) {
        b.setAttribute("aria-pressed", b.dataset.brand === name ? "true" : "false");
      });
    }

    /* ----------------------------------------------------------- staff */
    qa(".staff-row").forEach(function (row) {
      row.querySelector(".staff-main").addEventListener("click", function () {
        var open = row.classList.toggle("is-open");
        row.querySelector(".staff-main").setAttribute("aria-expanded", open ? "true" : "false");
      });
    });

    /* -------------------------------------------------------- bookings */
    function updateWait() {
      var wait = qa('.bk-status[data-state="wait"]').length;
      var node = q('[data-role="home-wait"]');
      if (node) node.textContent = wait + "건";
      var sub = q(".store span");
      if (sub) sub.textContent = DATA.owner + " · 오늘 " + DATA.bookings.length + "건 예약";
    }

    qa(".bk-status").forEach(function (b) {
      b.addEventListener("click", function () {
        var ok = b.dataset.state === "ok";
        b.dataset.state = ok ? "wait" : "ok";
        b.textContent = ok ? "대기" : "확정";
        b.setAttribute("aria-label", (ok ? "대기" : "확정") + " 상태 — 눌러서 변경");
        updateWait();
      });
    });

    /* ------------------------------------------------------------ init */
    showTab(tab, false);
    setPeriod(period);
    updateWait();

    return {
      root: root,
      setTab: function (t) {
        showTab(t);
      },
      setPeriod: setPeriod,
      setBig: setBig,
      setBrand: setBrand,
      data: DATA
    };
  }

  function tabBtn(id, label, icon) {
    return (
      '<button type="button" data-tab="' +
      id +
      '" aria-selected="false">' +
      icon +
      "<span>" +
      label +
      "</span></button>"
    );
  }

  function renderHome(s) {
    return (
      '<section class="panel" data-panel="home">' +
      '<div class="p-hello"><h4>루미에르 원장님,<br>오늘도 좋은 하루예요</h4><span>' +
      DATA.date +
      "</span></div>" +
      '<div class="p-card p-hero">' +
      '<div class="ph-top"><span>오늘 매출</span><span>영업 중</span></div>' +
      '<div class="ph-value">' +
      fmt(DATA.today.total) +
      "원</div>" +
      '<div class="ph-sub"><span class="ph-delta">▲ ' +
      DATA.today.delta +
      "%</span><span>어제보다 · 시술 " +
      DATA.today.count +
      "건</span></div>" +
      "</div>" +
      '<div class="p-grid2">' +
      stat("이번 달 매출", won(DATA.month.total), "▲ " + DATA.month.delta + "%", true) +
      stat("재방문율", DATA.month.revisit + "%", "단골 손님 기준") +
      stat("정액권 판매", DATA.month.passSold + "건", "이번 달") +
      stat("대기 예약", "2건", "확인 필요", false, "home-wait") +
      "</div>" +
      '<div class="p-title"><h5>다음 예약</h5><span>오늘 4건</span></div>' +
      '<div class="p-next"><span class="pn-time">10:30</span><span class="pn-body"><strong>김민지 · 컷</strong><span>김서연 원장 · 40분</span></span><span class="pn-go">확정</span></div>' +
      '<div class="p-title"><h5>12월 목표</h5><span>73%</span></div>' +
      '<div class="p-card"><div class="pass-bar" style="height:.5em"><i style="width:73%"></i></div>' +
      '<div class="pass-meta" style="margin-top:.55em"><span>21,900,000원</span><span>목표 30,000,000원</span></div></div>' +
      '<div class="p-note">영업 마감 후 오늘 매출이 장부에 자동 반영됩니다</div>' +
      "</section>"
    );
  }

  function stat(label, value, sub, up, role) {
    return (
      '<div class="p-stat"><span class="ps-label">' +
      label +
      '</span><span class="ps-value"' +
      (role ? ' data-role="' + role + '"' : "") +
      ">" +
      value +
      '</span><span class="ps-sub' +
      (up ? " up" : "") +
      '">' +
      sub +
      "</span></div>"
    );
  }

  function renderSales(s) {
    return (
      '<section class="panel" data-panel="sales">' +
      '<div class="seg" role="tablist" aria-label="기간">' +
      '<button type="button" data-period="day" role="tab">일</button>' +
      '<button type="button" data-period="week" role="tab">주</button>' +
      '<button type="button" data-period="month" role="tab">월</button>' +
      "</div>" +
      '<div class="p-figure"><div><span class="pf-label" data-role="sales-label">' +
      s.label +
      '</span><span class="pf-value" data-role="sales-total">' +
      fmt(s.total) + "원" +
      '</span></div><span class="pf-chip" data-role="sales-delta">+' +
      s.delta +
      "%</span></div>" +
      '<div class="p-card"><div class="chart" aria-hidden="true"></div></div>' +
      '<div class="mini3">' +
      stat("시술 건수", s.count, "기간 합계", false, "stat-count") +
      stat("객단가", s.avg, "VAT 포함", false, "stat-avg") +
      stat("정액권 차감", s.pass, "횟수 차감", false, "stat-pass") +
      "</div>" +
      '<div class="p-title"><h5>시술별 매출</h5><span>오늘 기준</span></div>' +
      '<div class="p-card"><div class="p-list">' +
      DATA.menus
        .map(function (m) {
          return (
            '<div class="p-row"><span class="pr-name">' +
            m.name +
            ' <span style="color:var(--muted);font-weight:500">' +
            m.count +
            '건</span></span><span class="pr-track"><i style="width:' +
            Math.round((m.amount / DATA.menus[0].amount) * 100) +
            '%"></i></span><span class="pr-val">' +
            fmt(m.amount) +
            "</span></div>"
          );
        })
        .join("") +
      "</div></div>" +
      '<div class="p-title"><h5>결제 수단</h5><span>이번 달</span></div>' +
      '<div class="p-card"><div class="p-list">' +
      '<div class="p-row"><span class="pr-name">카드</span><span class="pr-track"><i style="width:78%"></i></span><span class="pr-val">78%</span></div>' +
      '<div class="p-row"><span class="pr-name">현금</span><span class="pr-track"><i style="width:22%"></i></span><span class="pr-val">22%</span></div>' +
      "</div></div>" +
      "</section>"
    );
  }

  function renderStaff() {
    var total = DATA.staff.reduce(function (a, b) {
      return a + b.sales;
    }, 0);
    return (
      '<section class="panel" data-panel="staff">' +
      '<div class="staff-head"><span>이번 달 매출</span><span>인센티브 <b>10%</b> · 스태프 5%</span></div>' +
      '<div class="staff-list">' +
      DATA.staff
        .map(function (p) {
          var inc = Math.round(p.sales * p.rate);
          return (
            '<div class="staff-row"><button type="button" class="staff-main" aria-expanded="false">' +
            '<span class="avatar">' +
            p.name.charAt(0) +
            '</span><span class="staff-id"><strong>' +
            p.name +
            "</strong><span>" +
            p.role +
            "</span></span>" +
            '<span class="staff-fig"><b>' +
            fmt(p.sales) +
            "</b><i>인센 " +
            fmt(inc) +
            "</i></span>" +
            '<span class="chev" aria-hidden="true"></span></button>' +
            '<div class="staff-detail"><dl>' +
            "<dt>시술</dt><dd>" +
            p.count +
            (p.role === "스태프" ? "회 어시스트" : "건") +
            "</dd><dt>신규</dt><dd>" +
            (p.fresh ? p.fresh + "명" : "—") +
            "</dd><dt>매출</dt><dd>" +
            won(p.sales) +
            "</dd><dt>인센티브</dt><dd>" +
            won(inc) +
            "</dd></dl></div></div>"
          );
        })
        .join("") +
      "</div>" +
      '<div class="staff-total"><span>디자이너 합계 ' +
      fmt(total) +
      " · 정액권·제품 " +
      fmt(DATA.staffOther) +
      "</span><strong>" +
      fmt(DATA.staffTotal) +
      "</strong></div>" +
      '<div class="p-title"><h5>인센티브 비중</h5><span>이번 달</span></div>' +
      '<div class="p-card"><div class="p-list">' +
      DATA.staff
        .map(function (p) {
          var inc = Math.round(p.sales * p.rate);
          return (
            '<div class="p-row"><span class="pr-name">' +
            p.name +
            '</span><span class="pr-track"><i style="width:' +
            Math.round((inc / 728000) * 100) +
            '%"></i></span><span class="pr-val">' +
            fmt(inc) +
            "</span></div>"
          );
        })
        .join("") +
      "</div></div>" +
      '<div class="p-note">인센티브율은 매장 기준값으로 바꿀 수 있습니다</div>' +
      "</section>"
    );
  }

  function renderPass() {
    return (
      '<section class="panel" data-panel="pass">' +
      '<div class="p-title"><h5>정액권</h5><span>이번 달 판매</span></div>' +
      '<div class="pass-list">' +
      DATA.passes
        .map(function (p) {
          return (
            '<div class="pass-card"><div class="pass-top"><strong>' +
            p.name +
            "</strong><b>" +
            won(p.price) +
            '</b></div><div class="pass-bar"><i style="width:' +
            Math.round((p.used / p.total) * 100) +
            '%"></i></div><div class="pass-meta"><span>판매 ' +
            p.sold +
            "건 · 잔여 " +
            (p.total - p.used) +
            "회</span><span>" +
            p.used +
            " / " +
            p.total +
            "회 사용</span></div></div>"
          );
        })
        .join("") +
      "</div>" +
      '<div class="p-title"><h5>오늘 예약</h5><span>눌러서 상태 변경</span></div>' +
      '<div class="book-list">' +
      DATA.bookings
        .map(function (b) {
          return (
            '<div class="book"><span class="bk-time">' +
            b.time +
            '</span><span class="bk-body"><strong>' +
            b.name +
            "</strong><span>" +
            b.menu +
            '</span></span><button type="button" class="bk-status" data-state="' +
            b.status +
            '" aria-label="' +
            (b.status === "ok" ? "확정" : "대기") +
            ' 상태 — 눌러서 변경">' +
            (b.status === "ok" ? "확정" : "대기") +
            "</button></div>"
          );
        })
        .join("") +
      "</div>" +
      '<div class="p-note">예약·정액권은 매장 운영 방식에 맞춰 항목을 바꿉니다</div>' +
      "</section>"
    );
  }

  global.StoreDemo = { mount: mount, data: DATA };
})(typeof window !== "undefined" ? window : this);
