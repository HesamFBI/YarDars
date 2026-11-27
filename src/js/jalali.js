/**
 * YarDars — Jalali (Persian) Calendar & Date Utilities
 */
(function (global) {
  const YD = (global.YarDars = global.YarDars || {});

  const FA_DIGITS = ["۰", "۱", "۲", "۳", "۴", "۵", "۶", "۷", "۸", "۹"];
  const JALALI_MONTHS = [
    "فروردین", "اردیبهشت", "خرداد", "تیر", "مرداد", "شهریور",
    "مهر", "آبان", "آذر", "دی", "بهمن", "اسفند"
  ];
  const PERSIAN_WEEKDAYS = [
    "یکشنبه", "دوشنبه", "سه‌شنبه", "چهارشنبه", "پنج‌شنبه", "جمعه", "شنبه"
  ];

  function toFaDigits(input) {
    return String(input == null ? "" : input).replace(/\d/g, function (d) {
      return FA_DIGITS[Number(d)];
    });
  }

  function toEnDigits(input) {
    return String(input == null ? "" : input).replace(/[۰-۹]/g, function (d) {
      return String(FA_DIGITS.indexOf(d));
    });
  }

  function gregorianToJalali(gy, gm, gd) {
    const g_d_m = [0, 31, 59, 90, 120, 151, 181, 212, 243, 273, 304, 334];
    const gy2 = gm > 2 ? gy + 1 : gy;
    let days =
      355666 +
      365 * gy +
      Math.floor((gy2 + 3) / 4) -
      Math.floor((gy2 + 99) / 100) +
      Math.floor((gy2 + 399) / 400) +
      gd +
      g_d_m[gm - 1];
    let jy = -1595 + 33 * Math.floor(days / 12053);
    days %= 12053;
    jy += 4 * Math.floor(days / 1461);
    days %= 1461;
    if (days > 365) {
      jy += Math.floor((days - 1) / 365);
      days = (days - 1) % 365;
    }
    const jm = days < 186 ? 1 + Math.floor(days / 31) : 7 + Math.floor((days - 186) / 30);
    const jd = 1 + (days < 186 ? days % 31 : (days - 186) % 30);
    return { jy: jy, jm: jm, jd: jd };
  }

  function parseISODate(isoStr) {
    const parts = String(isoStr || "").split("-").map(Number);
    if (parts.length !== 3 || parts.some(isNaN)) return null;
    return new Date(parts[0], parts[1] - 1, parts[2]);
  }

  function toISODate(date) {
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, "0");
    const d = String(date.getDate()).padStart(2, "0");
    return y + "-" + m + "-" + d;
  }

  function todayISO() {
    return toISODate(new Date());
  }

  function addDaysISO(baseIso, offsetDays) {
    const dt = parseISODate(baseIso) || new Date();
    dt.setDate(dt.getDate() + offsetDays);
    return toISODate(dt);
  }

  function diffDaysFromToday(isoStr) {
    const target = parseISODate(isoStr);
    if (!target) return 999;
    const now = new Date();
    const startToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const startTarget = new Date(target.getFullYear(), target.getMonth(), target.getDate());
    return Math.round((startTarget - startToday) / 86400000);
  }

  function formatJalaliFull(isoStr) {
    const dt = parseISODate(isoStr);
    if (!dt) return "نامشخص";
    const j = gregorianToJalali(dt.getFullYear(), dt.getMonth() + 1, dt.getDate());
    const wd = PERSIAN_WEEKDAYS[dt.getDay()];
    return wd + " " + toFaDigits(j.jd) + " " + JALALI_MONTHS[j.jm - 1] + " " + toFaDigits(j.jy);
  }

  function formatJalaliShort(isoStr) {
    const dt = parseISODate(isoStr);
    if (!dt) return "نامشخص";
    const j = gregorianToJalali(dt.getFullYear(), dt.getMonth() + 1, dt.getDate());
    return toFaDigits(j.jd) + " " + JALALI_MONTHS[j.jm - 1];
  }

  function formatJalaliNumeric(isoStr) {
    const dt = parseISODate(isoStr);
    if (!dt) return "";
    const j = gregorianToJalali(dt.getFullYear(), dt.getMonth() + 1, dt.getDate());
    return (
      toFaDigits(j.jy) +
      "/" +
      toFaDigits(String(j.jm).padStart(2, "0")) +
      "/" +
      toFaDigits(String(j.jd).padStart(2, "0"))
    );
  }

  function countdownLabel(isoStr, status) {
    if (status === "done") {
      return { text: "تحویل‌شده", tone: "success", diff: 0 };
    }
    const diff = diffDaysFromToday(isoStr);
    if (diff < 0) {
      return {
        text: toFaDigits(Math.abs(diff)) + " روز تاخیر",
        tone: "danger",
        diff: diff
      };
    }
    if (diff === 0) {
      return { text: "امروز (فوری)", tone: "danger", diff: 0 };
    }
    if (diff === 1) {
      return { text: "فردا (کمتر از ۲۴ ساعت)", tone: "danger", diff: 1 };
    }
    if (diff <= 3) {
      return { text: toFaDigits(diff) + " روز مانده", tone: "warning", diff: diff };
    }
    return { text: toFaDigits(diff) + " روز مانده", tone: "primary", diff: diff };
  }

  YD.Jalali = {
    toFaDigits: toFaDigits,
    toEnDigits: toEnDigits,
    gregorianToJalali: gregorianToJalali,
    parseISODate: parseISODate,
    toISODate: toISODate,
    todayISO: todayISO,
    addDaysISO: addDaysISO,
    diffDaysFromToday: diffDaysFromToday,
    formatJalaliFull: formatJalaliFull,
    formatJalaliShort: formatJalaliShort,
    formatJalaliNumeric: formatJalaliNumeric,
    countdownLabel: countdownLabel,
    WEEK_DAYS_ACADEMIC: ["شنبه", "یکشنبه", "دوشنبه", "سه‌شنبه", "چهارشنبه", "پنج‌شنبه"]
  };
})(window);
