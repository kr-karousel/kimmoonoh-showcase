/*!
 * Live margin calculator UI — uses calc.js (MarginCalc) for the maths.
 * Everything runs in the browser; nothing is sent anywhere.
 */
(function () {
  "use strict";

  var CALC = window.MarginCalc;
  if (!CALC) return;

  var MARKETS = [
    {
      id: "smartstore",
      name: "스마트스토어",
      currency: "KRW",
      tiers: [
        { label: "영세 (연 3억 이하)", referral: 2.73, payment: 1.947 },
        { label: "중소1 (3~5억)", referral: 2.73, payment: 2.563 },
        { label: "중소2 (5~10억)", referral: 2.73, payment: 2.728 },
        { label: "일반 (30억 초과)", referral: 2.73, payment: 3.63 }
      ]
    },
    {
      id: "coupang",
      name: "쿠팡",
      currency: "KRW",
      tiers: [
        { label: "패션의류", referral: 10.5, feetax: 10 },
        { label: "뷰티", referral: 8, feetax: 10 },
        { label: "식품", referral: 8, feetax: 10 },
        { label: "생활용품", referral: 10, feetax: 10 },
        { label: "가전·디지털", referral: 7.8, feetax: 10 }
      ]
    },
    {
      id: "etsy",
      name: "Etsy",
      currency: "USD",
      tiers: [
        { label: "기본 (광고 유입 제외)", referral: 6.5, payment: 3, fixed: 0.25 },
        { label: "오프사이트 광고 (15%)", referral: 21.5, payment: 3, fixed: 0.25 }
      ]
    },
    {
      id: "amazon",
      name: "아마존",
      currency: "USD",
      tiers: [
        { label: "홈·주방 (FBA)", referral: 15, fulfilment: 4.25 },
        { label: "전자 (FBA)", referral: 8, fulfilment: 4.6 },
        { label: "의류 (FBA)", referral: 17, fulfilment: 4.25 },
        { label: "직접 배송 (FBM)", referral: 15 }
      ]
    },
    {
      id: "shopify",
      name: "Shopify",
      currency: "USD",
      tiers: [{ label: "Basic 플랜", referral: 0, payment: 2.9, fixed: 0.3 }]
    },
    {
      id: "custom",
      name: "직접 입력",
      currency: "KRW",
      tiers: [{ label: "요율을 직접 입력", referral: 0, payment: 0 }]
    }
  ];

  var DEFAULTS = {
    KRW: { price: 29900, cogs: 12000, ship: 3100, pack: 500, ad: 2000, units: 300 },
    USD: { price: 34.99, cogs: 9.2, ship: 0, pack: 0.55, ad: 2.1, units: 60 }
  };

  var $ = function (id) {
    return document.getElementById(id);
  };
  var fields = {
    market: $("c-market"),
    tier: $("c-tier"),
    price: $("c-price"),
    cogs: $("c-cogs"),
    ship: $("c-ship"),
    pack: $("c-pack"),
    ad: $("c-ad"),
    ret: $("c-ret"),
    units: $("c-units"),
    referral: $("c-referral"),
    payment: $("c-payment"),
    fixed: $("c-fixed"),
    fulfil: $("c-fulfil"),
    target: $("c-target")
  };
  if (!fields.market) return;

  var out = {
    profit: $("out-profit"),
    margin: $("out-margin"),
    fees: $("out-fees"),
    payout: $("out-payout"),
    be: $("out-be"),
    target: $("out-target"),
    month: $("out-month"),
    discount: $("out-discount"),
    warn: $("out-warn"),
    currencyTags: document.querySelectorAll("[data-cur]")
  };
  var bars = [$("bar-fee"), $("bar-cogs"), $("bar-other"), $("bar-profit")];

  function market() {
    return MARKETS.filter(function (m) {
      return m.id === fields.market.value;
    })[0];
  }

  function num(v) {
    var n = parseFloat(String(v).replace(/,/g, ""));
    return isFinite(n) ? n : 0;
  }

  function money(v, cur) {
    if (v === null || !isFinite(v)) return "—";
    if (cur === "KRW") return Math.round(v).toLocaleString("ko-KR") + "원";
    return (
      "$" +
      v.toLocaleString("en-US", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
      })
    );
  }

  function fillTiers() {
    var m = market();
    fields.tier.innerHTML = m.tiers
      .map(function (t, i) {
        return '<option value="' + i + '">' + t.label + "</option>";
      })
      .join("");
    fields.tier.disabled = m.tiers.length < 2;
    applyTier();
  }

  function applyTier() {
    var m = market();
    var t = m.tiers[parseInt(fields.tier.value, 10) || 0];
    fields.referral.value = t.referral || 0;
    fields.payment.value = t.payment || 0;
    fields.fixed.value = t.fixed || 0;
    fields.fulfil.value = t.fulfilment || 0;
    fields.referral.dataset.feeTax = t.feetax || 0;
    update();
  }

  function setCurrency(cur) {
    out.currencyTags.forEach(function (n) {
      n.textContent = cur === "KRW" ? "원" : "$";
    });
  }

  function update() {
    var m = market();
    var cur = m.currency;
    setCurrency(cur);

    var r = CALC.calculate({
      price: num(fields.price.value),
      cogs: num(fields.cogs.value),
      shipping: num(fields.ship.value),
      packing: num(fields.pack.value),
      fulfilment: num(fields.fulfil.value),
      fixedFee: num(fields.fixed.value),
      adCost: num(fields.ad.value),
      returnRate: num(fields.ret.value) / 100,
      referral: num(fields.referral.value) / 100,
      payment: num(fields.payment.value) / 100,
      feeTax: num(fields.referral.dataset.feeTax || 0) / 100,
      units: num(fields.units.value),
      targetMargin: num(fields.target.value) / 100
    });

    var price = Math.max(0, num(fields.price.value));
    out.profit.textContent = money(r.profit, cur);
    out.profit.classList.toggle("is-loss", r.profit < 0);

    var pct = (r.margin * 100).toFixed(1);
    out.margin.textContent = (r.margin >= 0 ? "" : "") + pct + "%";
    out.margin.className =
      "chip" + (r.profit < 0 ? " bad" : r.margin < 0.1 ? " warn" : "");

    out.fees.textContent = money(r.totalFees, cur) + " (" + (r.feeShare * 100).toFixed(1) + "%)";
    out.payout.textContent = money(r.netPayout, cur);
    out.be.textContent = money(r.breakeven, cur);
    out.target.textContent = money(r.targetPrice, cur);
    out.month.textContent = money(r.monthlyProfit, cur);
    out.discount.textContent =
      r.maxDiscount === null ? "—" : Math.max(0, r.maxDiscount * 100).toFixed(1) + "%";

    var segs = [
      Math.max(0, r.totalFees),
      Math.max(0, num(fields.cogs.value)),
      Math.max(0, num(fields.ship.value) + num(fields.pack.value) + r.returnAllowance + num(fields.ad.value)),
      Math.max(0, r.profit)
    ];
    var sum = segs.reduce(function (a, b) {
      return a + b;
    }, 0) || 1;
    segs.forEach(function (v, i) {
      bars[i].style.width = (v / sum) * 100 + "%";
    });

    var msg = "";
    if (price <= 0) msg = "판매가를 입력하면 계산이 시작됩니다.";
    else if (r.profit < 0) msg = "이 조건에서는 팔수록 손해입니다. 판매가를 올리거나 원가·광고비를 줄여 보세요.";
    else if (r.margin < 0.1) msg = "마진이 10% 미만입니다. 반품·광고비가 조금만 늘어도 손해가 될 수 있습니다.";
    out.warn.textContent = msg;
    out.warn.hidden = !msg;
  }

  fields.market.addEventListener("change", function () {
    var m = market();
    var d = DEFAULTS[m.currency];
    fields.price.value = d.price;
    fields.cogs.value = d.cogs;
    fields.ship.value = d.ship;
    fields.pack.value = d.pack;
    fields.ad.value = d.ad;
    fields.units.value = d.units;
    fillTiers();
  });
  fields.tier.addEventListener("change", applyTier);

  Object.keys(fields).forEach(function (k) {
    if (k === "market" || k === "tier") return;
    fields[k].addEventListener("input", update);
  });

  var reset = $("c-reset");  if (reset) {
    reset.addEventListener("click", function () {
      var m = market();
      var d = DEFAULTS[m.currency];
      fields.price.value = d.price;
      fields.cogs.value = d.cogs;
      fields.ship.value = d.ship;
      fields.pack.value = d.pack;
      fields.ad.value = d.ad;
      fields.ret.value = 3;
      fields.units.value = d.units;
      fields.target.value = 20;
      fields.tier.value = 0;
      applyTier();
    });
  }

  fillTiers();
  update();
})();
