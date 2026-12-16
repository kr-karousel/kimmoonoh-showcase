/*!
 * Margin & Fee Calculator - calculation core
 * Shared by the browser extension popup and the standalone web page.
 * No dependencies. Pure functions, no DOM access, no storage.
 * (c) 2026. Licensed for use with the product; do not redistribute separately.
 */
(function (root) {
  "use strict";

  /* ---------------------------------------------------------------- presets
   * referral  : marketplace commission, as a decimal of the sale price
   * payment   : payment processing, as a decimal of the sale price
   * fixed     : flat charge per order
   * fulfilment: flat charge per unit (FBA, WFS, pick and pack)
   * feeTax    : tax a marketplace charges on its own fees (EU/UK VAT, KR VAT)
   */
  var PRESETS = [
    {
      id: "amazon",
      name: { en: "Amazon", ko: "\uc544\ub9c8\uc874" },
      currency: "USD",
      tiers: [
        { id: "home", name: { en: "Home & Kitchen", ko: "\ud648\u00b7\uc8fc\ubc29" }, referral: 0.15, payment: 0, fixed: 0, fulfilment: 4.25, feeTax: 0 },
        { id: "electronics", name: { en: "Electronics", ko: "\uac00\uc804\u00b7\uc804\uc790" }, referral: 0.08, payment: 0, fixed: 0, fulfilment: 4.60, feeTax: 0 },
        { id: "apparel", name: { en: "Apparel", ko: "\uc758\ub958" }, referral: 0.17, payment: 0, fixed: 0, fulfilment: 4.25, feeTax: 0 },
        { id: "beauty", name: { en: "Beauty & Personal Care", ko: "\ubdf0\ud2f0\u00b7\uc0dd\ud65c\uc6a9\ud488" }, referral: 0.15, payment: 0, fixed: 0, fulfilment: 4.10, feeTax: 0 },
        { id: "toys", name: { en: "Toys & Games", ko: "\uc7a5\ub09c\uac10\u00b7\uac8c\uc784" }, referral: 0.15, payment: 0, fixed: 0, fulfilment: 4.40, feeTax: 0 },
        { id: "sports", name: { en: "Sports & Outdoors", ko: "\uc2a4\ud3ec\ucd08\u00b7\uc544\uc6c3\ub3c4\uc5b4" }, referral: 0.15, payment: 0, fixed: 0, fulfilment: 4.60, feeTax: 0 },
        { id: "books", name: { en: "Books", ko: "\ub3c4\uc11c" }, referral: 0.15, payment: 0, fixed: 0, fulfilment: 3.90, feeTax: 0 },
        { id: "pets", name: { en: "Pet Supplies", ko: "\ubc18\ub824\ub3d9\ubb3c\uc6a9\ud488" }, referral: 0.15, payment: 0, fixed: 0, fulfilment: 4.25, feeTax: 0 },
        { id: "fbm", name: { en: "FBM (you ship)", ko: "FBM(\uc9c1\uc811 \ubc30\uc1a1)" }, referral: 0.15, payment: 0, fixed: 0, fulfilment: 0, feeTax: 0 }
      ]
    },
    {
      id: "etsy",
      name: { en: "Etsy", ko: "\ucd5c\uc2a4\ud2b8\uc5d0\uc2f8" },
      currency: "USD",
      tiers: [
        { id: "std", name: { en: "Standard (no Offsite Ads)", ko: "\uae30\ubcf8(\uad11\uace0 \ubc31\uc5d0\uc11c \uc720\uc785 \uc81c\uc678)" }, referral: 0.065, payment: 0.03, fixed: 0.25, fulfilment: 0, feeTax: 0 },
        { id: "offsite", name: { en: "Offsite Ads (15% on sale)", ko: "\uc624\ud504\uc0ac\uc774\ud2b8 \uad11\uace0(15%)" }, referral: 0.215, payment: 0.03, fixed: 0.25, fulfilment: 0, feeTax: 0 },
        { id: "digital", name: { en: "Digital download", ko: "\ub514\uc9c0\ud138 \ub2e4\uc6b4\ub85c\ub4dc" }, referral: 0.065, payment: 0.03, fixed: 0.25, fulfilment: 0, feeTax: 0 }
      ]
    },
    {
      id: "shopify",
      name: { en: "Shopify", ko: "\uc1fc\ud53c\ud30c\uc774" },
      currency: "USD",
      tiers: [
        { id: "basic", name: { en: "Basic plan", ko: "Basic \ud50c\ub79c" }, referral: 0, payment: 0.029, fixed: 0.30, fulfilment: 0, feeTax: 0 },
        { id: "grow", name: { en: "Grow plan", ko: "Grow \ud50c\ub79c" }, referral: 0, payment: 0.027, fixed: 0.30, fulfilment: 0, feeTax: 0 },
        { id: "advanced", name: { en: "Advanced plan", ko: "Advanced \ud50c\ub79c" }, referral: 0, payment: 0.025, fixed: 0.30, fulfilment: 0, feeTax: 0 }
      ]
    },
    {
      id: "ebay",
      name: { en: "eBay", ko: "\uc774\ubca0\uc774" },
      currency: "USD",
      tiers: [
        { id: "most", name: { en: "Most categories", ko: "\ub300\ubd80\ubd84 \uce74\ud14c\uace0\ub9ac" }, referral: 0.1325, payment: 0, fixed: 0.30, fulfilment: 0, feeTax: 0 },
        { id: "apparel", name: { en: "Apparel & Accessories", ko: "\uc758\ub958\u00b7\uc561\uc138\uc11c\ub9ac" }, referral: 0.15, payment: 0, fixed: 0.30, fulfilment: 0, feeTax: 0 }
      ]
    },
    {
      id: "walmart",
      name: { en: "Walmart", ko: "\uc6d4\ub9c8\ud2b8" },
      currency: "USD",
      tiers: [
        { id: "home", name: { en: "Home", ko: "\ud648" }, referral: 0.15, payment: 0, fixed: 0, fulfilment: 0, feeTax: 0 },
        { id: "electronics", name: { en: "Electronics", ko: "\uac00\uc804\u00b7\uc804\uc790" }, referral: 0.08, payment: 0, fixed: 0, fulfilment: 0, feeTax: 0 },
        { id: "sports", name: { en: "Sports & Outdoors", ko: "\uc2a4\ud3ec\ucd08\u00b7\uc544\uc6c3\ub3c4\uc5b4" }, referral: 0.15, payment: 0, fixed: 0, fulfilment: 0, feeTax: 0 }
      ]
    },
    {
      id: "tiktok",
      name: { en: "TikTok Shop", ko: "\ud2f1\ud1a1\uc20d" },
      currency: "USD",
      tiers: [
        { id: "std", name: { en: "Standard referral", ko: "\ud45c\uc900 \uc218\uc218\ub8cc" }, referral: 0.06, payment: 0, fixed: 0, fulfilment: 0, feeTax: 0 }
      ]
    },
    {
      id: "woo",
      name: { en: "WooCommerce", ko: "\uc6b0\ucf00\uba38\uc2a4" },
      currency: "USD",
      tiers: [
        { id: "stripe", name: { en: "Stripe (US cards)", ko: "Stripe(\uad6d\ub0b4 \uce74\ub4dc)" }, referral: 0, payment: 0.029, fixed: 0.30, fulfilment: 0, feeTax: 0 }
      ]
    },
    {
      id: "smartstore",
      name: { en: "NAVER Smart Store", ko: "\uc2a4\ub9c8\ud2b8\uc2a4\ud1a0\uc5b4" },
      currency: "KRW",
      tiers: [
        { id: "small", name: { en: "Micro (under 300M KRW)", ko: "\uc601\uc138(3\uc5b5 \uc774\ud558)" }, referral: 0.0273, payment: 0.01947, fixed: 0, fulfilment: 0, feeTax: 0 },
        { id: "s1", name: { en: "Small 1 (300-500M)", ko: "\uc911\uc18c1(3~5\uc5b5)" }, referral: 0.0273, payment: 0.02563, fixed: 0, fulfilment: 0, feeTax: 0 },
        { id: "s2", name: { en: "Small 2 (500M-1B)", ko: "\uc911\uc18c2(5~10\uc5b5)" }, referral: 0.0273, payment: 0.02728, fixed: 0, fulfilment: 0, feeTax: 0 },
        { id: "s3", name: { en: "Small 3 (1-3B)", ko: "\uc911\uc18c3(10~30\uc5b5)" }, referral: 0.0273, payment: 0.03003, fixed: 0, fulfilment: 0, feeTax: 0 },
        { id: "std", name: { en: "Standard (over 3B)", ko: "\uc77c\ubc18(30\uc5b5 \ucd08\uacfc)" }, referral: 0.0273, payment: 0.03630, fixed: 0, fulfilment: 0, feeTax: 0 }
      ]
    },
    {
      id: "coupang",
      name: { en: "Coupang", ko: "\ucfe0\ud321" },
      currency: "KRW",
      tiers: [
        { id: "fashion", name: { en: "Fashion", ko: "\ud328\uc158\uc758\ub958" }, referral: 0.105, payment: 0, fixed: 0, fulfilment: 0, feeTax: 0.1 },
        { id: "beauty", name: { en: "Beauty", ko: "\ubdf0\ud2f0" }, referral: 0.08, payment: 0, fixed: 0, fulfilment: 0, feeTax: 0.1 },
        { id: "food", name: { en: "Food", ko: "\uc2dd\ud488" }, referral: 0.08, payment: 0, fixed: 0, fulfilment: 0, feeTax: 0.1 },
        { id: "digital", name: { en: "Electronics", ko: "\uac00\uc804\u00b7\ub514\uc9c0\ud138" }, referral: 0.078, payment: 0, fixed: 0, fulfilment: 0, feeTax: 0.1 },
        { id: "living", name: { en: "Home & Living", ko: "\uc0dd\ud65c\uc6a9\ud488" }, referral: 0.10, payment: 0, fixed: 0, fulfilment: 0, feeTax: 0.1 },
        { id: "books", name: { en: "Books & Music", ko: "\ub3c4\uc11c\u00b7\uc74c\ubc18" }, referral: 0.05, payment: 0, fixed: 0, fulfilment: 0, feeTax: 0.1 }
      ]
    },
    {
      id: "custom",
      name: { en: "Custom / other", ko: "\uc9c1\uc811 \uc785\ub825" },
      currency: "USD",
      tiers: [
        { id: "custom", name: { en: "Enter your own rates", ko: "\uc694\uc728\uc744 \uc9c1\uc811 \uc785\ub825" }, referral: 0, payment: 0, fixed: 0, fulfilment: 0, feeTax: 0 }
      ]
    }
  ];

  function findPreset(id) {
    for (var i = 0; i < PRESETS.length; i++) if (PRESETS[i].id === id) return PRESETS[i];
    return PRESETS[0];
  }

  function findTier(preset, tierId) {
    if (!preset) return null;
    for (var i = 0; i < preset.tiers.length; i++) if (preset.tiers[i].id === tierId) return preset.tiers[i];
    return preset.tiers[0];
  }

  function num(v, fallback) {
    var n = typeof v === "number" ? v : parseFloat(String(v == null ? "" : v).replace(/[,\s\u20a9\uFFE6$]/g, ""));
    return isFinite(n) ? n : (fallback || 0);
  }

  function round2(v) {
    return Math.round((v + Number.EPSILON) * 100) / 100;
  }

  /* Prices are rounded up to the next cent: a break-even price rounded down
     would be a loss-making price. */
  function ceil2(v) {
    return Math.ceil(v * 100 - 1e-9) / 100;
  }

  /* ------------------------------------------------------------- calculate
   * All rates are decimals (0.15 = 15%). Percent inputs are converted by the
   * caller. Returns null for a figure that cannot exist (negative denominator).
   */
  function calculate(input) {
    var i = input || {};
    var price = num(i.price);
    var cogs = num(i.cogs);
    var shipping = num(i.shipping);
    var packing = num(i.packing);
    var fulfilment = num(i.fulfilment);
    var fixedFee = num(i.fixedFee);
    var adCost = num(i.adCost);
    var returnRate = Math.max(0, num(i.returnRate));
    var referral = Math.max(0, num(i.referral));
    var payment = Math.max(0, num(i.payment));
    var feeTax = Math.max(0, num(i.feeTax));
    var units = Math.max(0, num(i.units));
    var targetMargin = num(i.targetMargin, 0.2);

    var feePct = (referral + payment) * (1 + feeTax);
    var feeAmount = round2(price * feePct);
    var returnAllowance = round2(price * returnRate);
    var fixedCosts = cogs + shipping + packing + adCost + fixedFee + fulfilment;
    var profit = price - feeAmount - fixedFee - fulfilment - cogs - shipping - packing - returnAllowance - adCost;
    var margin = price > 0 ? profit / price : 0;
    var totalFees = feeAmount + fixedFee + fulfilment;
    var variableCost = cogs + shipping + packing;
    var grossMargin = price > 0 ? (price - totalFees - variableCost) / price : 0;
    var markup = variableCost > 0 ? (price - variableCost) / variableCost : null;

    var beDenom = 1 - feePct - returnRate;
    var breakeven = beDenom > 0 ? ceil2(fixedCosts / beDenom) : null;
    var tgtDenom = 1 - targetMargin - feePct - returnRate;
    var targetPrice = tgtDenom > 0 ? ceil2(fixedCosts / tgtDenom) : null;

    var monthlyProfit = profit * units;
    var monthlyRevenue = price * units;
    var breakevenRoas = margin > 0 ? 1 / margin : null;
    // highest discount (as a decimal of the price) before the unit earns nothing
    var maxDiscount = price > 0 && beDenom > 0 ? 1 - (fixedCosts / beDenom) / price : null;

    var warnings = [];
    if (price <= 0) warnings.push("price");
    if (profit < 0) warnings.push("loss");
    else if (margin < 0.1) warnings.push("thin");
    if (beDenom <= 0) warnings.push("fees");
    if (tgtDenom <= 0) warnings.push("target");

    return {
      feePct: feePct,
      feeAmount: feeAmount,
      fixedFee: fixedFee,
      fulfilment: fulfilment,
      totalFees: totalFees,
      feeShare: price > 0 ? totalFees / price : 0,
      returnAllowance: returnAllowance,
      netPayout: price - totalFees,
      profit: profit,
      margin: margin,
      grossMargin: grossMargin,
      markup: markup,
      breakeven: breakeven,
      targetPrice: targetPrice,
      targetMargin: targetMargin,
      monthlyProfit: monthlyProfit,
      monthlyRevenue: monthlyRevenue,
      breakevenRoas: breakevenRoas,
      maxDiscount: maxDiscount,
      warnings: warnings
    };
  }

  function formatMoney(value, currency, locale) {
    if (value === null || value === undefined || !isFinite(value)) return "\u2014";
    var digits = currency === "KRW" ? 0 : 2;
    try {
      return new Intl.NumberFormat(locale === "ko" ? "ko-KR" : "en-US", {
        style: "currency", currency: currency || "USD",
        minimumFractionDigits: digits, maximumFractionDigits: digits
      }).format(value);
    } catch (e) {
      return groupMoney(value, currency === "KRW" ? "\u20a9" : "$", digits);
    }
  }

  /* Thousands-separated fallback for engines without Intl (older embedded views). */
  function groupMoney(value, symbol, digits) {
    var neg = value < 0;
    var fixed = Math.abs(value).toFixed(digits);
    var parts = fixed.split(".");
    parts[0] = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, ",");
    return (neg ? "-" : "") + symbol + parts.join(".");
  }

  function formatPct(value, digits) {
    if (value === null || value === undefined || !isFinite(value)) return "\u2014";
    return (value * 100).toFixed(digits === undefined ? 1 : digits) + "%";
  }

  var api = {
    PRESETS: PRESETS,
    findPreset: findPreset,
    findTier: findTier,
    calculate: calculate,
    round2: round2,
    ceil2: ceil2,
    formatMoney: formatMoney,
    groupMoney: groupMoney,
    formatPct: formatPct
  };

  if (typeof module !== "undefined" && module.exports) module.exports = api;
  root.MarginCalc = api;
})(typeof globalThis !== "undefined" ? globalThis : this);
