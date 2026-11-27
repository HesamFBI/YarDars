/**
 * YarDars — Complete Interactive UI Views (6 Core Pages + Modals + Tour)
 */
(function (global) {
  const YD = (global.YarDars = global.YarDars || {});

  const COURSE_COLORS = [
    "#4338ca", "#0891b2", "#7c3aed", "#059669",
    "#d97706", "#dc2626", "#db2777", "#0284c7"
  ];

  const TASK_TYPES = ["تمرین", "پروژه گروهی", "پروژه", "آزمون", "ارائه"];

  // Persistent filter state for Tasks page
  const tasksFilter = {
    viewMode: "kanban",
    courseId: "all",
    priority: "all",
    status: "all",
    search: ""
  };

  let authMode = "login";

  function esc(v) {
    return YD.UI.escapeHtml(v);
  }

  function fa(v) {
    return YD.Jalali.toFaDigits(v);
  }

  /* ==================== SVG Icons (Offline-Safe) ==================== */
  function icon(name) {
    const icons = {
      dash: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/></svg>',
      book: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/></svg>',
      tasks: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M9 11l3 3L22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/></svg>',
      cal: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>',
      user: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>',
      clock: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><polyline points="12 7 12 12 15 15"/></svg>',
      plus: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>'
    };
    return icons[name] || "";
  }

  /* ==================== Tour Modal ==================== */
  function openTourModal() {
    const steps = [
      { n: "۱", t: "داشبورد هوشمند", d: "مرور آمار ترم، لیست اولویت‌های بحرانی محاسبه‌شده و ویجت تایمر تمرکز پومودورو.", r: "dashboard" },
      { n: "۲", t: "افزودن درس در «دروس من»", d: "تعریف درس جدید همراه با کد، نام استاد، تعداد واحد، رنگ اختصاصی و برنامه هفتگی کلاس.", r: "courses" },
      { n: "۳", t: "ثبت پروژه و زیرکارها", d: "ایجاد تکلیف یا پروژه گروهی، تعیین ددلاین شمسی، افزودن زیرکار با نام عضو تیم و تغییر وضعیت کانبان.", r: "tasks" },
      { n: "۴", t: "بررسی برنامه هفتگی و ددلاین‌ها", d: "مشاهده جدول کلاس‌های شنبه تا پنج‌شنبه (با تشخیص تداخل زمانی) و خط زمانی ددلاین‌های پیش‌رو.", r: "schedule" },
      { n: "۵", t: "تکمیل و مشاهده آمار پروفایل", d: "تغییر وضعیت یک تکلیف به «تکمیل‌شده»، مشاهده افزایش درصد پیشرفت و دریافت فایل پشتیبان JSON.", r: "profile" }
    ];

    const body =
      '<p style="font-size:13px;color:#475569;margin-bottom:14px;">این راهنما سناریوی کامل ارزیابی نمونه اولیه «یاردرس» را نشان می‌دهد. روی هر گام کلیک کنید تا به صفحه مربوطه هدایت شوید:</p>' +
      '<div style="display:flex;flex-direction:column;gap:9px;">' +
      steps.map(function (s) {
        return (
          '<div style="display:flex;align-items:center;justify-content:space-between;gap:12px;padding:10px 13px;background:#f8fafc;border:1px solid #e2e8f0;border-radius:11px;">' +
          '  <div style="display:flex;align-items:flex-start;gap:10px;">' +
          '    <span style="width:24px;height:24px;border-radius:50%;background:#4338ca;color:#fff;font-size:12px;font-weight:800;display:inline-flex;align-items:center;justify-content:center;flex-shrink:0;">' + s.n + "</span>" +
          '    <div><strong style="font-size:13px;display:block;">' + s.t + '</strong><span style="font-size:11.5px;color:#475569;">' + s.d + "</span></div>" +
          "  </div>" +
          '  <button type="button" class="btn btn-sm btn-soft" data-tour-go="' + s.r + '">مشاهده</button>' +
          "</div>"
        );
      }).join("") +
      "</div>";

    YD.UI.openModal(
      "راهنمای اجرای سناریوی دمو",
      body,
      '<button type="button" class="btn btn-primary" data-modal-close>متوجه شدم</button>',
      function (root) {
        root.querySelectorAll("[data-tour-go]").forEach(function (btn) {
          btn.addEventListener("click", function () {
            const target = btn.getAttribute("data-tour-go");
            YD.UI.closeModal();
            YD.Router.navigate(target);
          });
        });
      }
    );
  }

  /* ==================== Shell Wrapper ==================== */
  function renderShell(route, pageTitle, topActionsHtml, contentHtml) {
    const state = YD.Store.getState();
    const metrics = YD.Priority.getDashboardMetrics(state);
    const initials = (state.user.fullName || "ح").trim().slice(0, 1);

    const navItems = [
      { id: "dashboard", label: "داشبورد هوشمند", icon: "dash", badge: metrics.urgentCount ? fa(metrics.urgentCount) + " فوری" : "" },
      { id: "courses", label: "دروس من", icon: "book", badge: fa(metrics.courseCount) },
      { id: "tasks", label: "تکالیف و پروژه‌ها", icon: "tasks", badge: fa(metrics.openCount) },
      { id: "schedule", label: "برنامه هفتگی و تقویم", icon: "cal", badge: "" },
      { id: "profile", label: "پروفایل و گزارش", icon: "user", badge: "" }
    ];

    const todayJalali = YD.Jalali.formatJalaliFull(YD.Jalali.todayISO());

    const html =
      '<div class="app-shell">' +
      '  <aside class="sidebar">' +
      '    <div class="brand-box">' +
      '      <div class="brand-logo">ی</div>' +
      "      <div>" +
      '        <div class="brand-title">یاردرس (YarDars)</div>' +
      '        <div class="brand-sub">مدیریت هوشمند دروس و ددلاین‌ها</div>' +
      "      </div>" +
      "    </div>" +
      '    <nav class="nav-list">' +
      navItems.map(function (n) {
        return (
          '<button type="button" class="nav-item ' + (route === n.id ? "active" : "") + '" data-nav="' + n.id + '">' +
          icon(n.icon) +
          "<span>" + n.label + "</span>" +
          (n.badge ? '<span class="nav-badge">' + n.badge + "</span>" : "") +
          "</button>"
        );
      }).join("") +
      "    </nav>" +
      '    <div class="sidebar-footer">' +
      '      <div class="user-chip">' +
      '        <div class="avatar-circle">' + esc(initials) + "</div>" +
      '        <div style="min-width:0;">' +
      '          <div class="user-chip-name">' + esc(state.user.fullName) + "</div>" +
      '          <div class="user-chip-id ltr">' + esc(state.user.studentId) + "</div>" +
      "        </div>" +
      "      </div>" +
      '      <button type="button" class="btn-logout" id="btn-sidebar-logout">خروج از حساب</button>' +
      "    </div>" +
      "  </aside>" +
      '  <div class="main-wrap">' +
      '    <header class="topbar">' +
      '      <div class="topbar-title-area">' +
      "        <h1>" + esc(pageTitle) + "</h1>" +
      '        <div class="topbar-meta">' +
      "          <span>امروز: " + esc(todayJalali) + "</span>" +
      "          <span>•</span>" +
      "          <span>" + esc(state.user.semester) + "</span>" +
      "        </div>" +
      "      </div>" +
      '      <div class="topbar-actions">' +
      '        <button type="button" class="btn btn-soft btn-sm" id="btn-open-tour">راهنمای سناریوی دمو</button>' +
      (topActionsHtml || "") +
      "      </div>" +
      "    </header>" +
      '    <main class="page-content">' + contentHtml + "</main>" +
      "  </div>" +
      "</div>";

    const app = document.getElementById("app");
    app.innerHTML = html;

    app.querySelectorAll("[data-nav]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        const target = btn.getAttribute("data-nav");
        if (target === "tasks") tasksFilter.courseId = "all";
        YD.Router.navigate(target);
      });
    });

    const logoutBtn = document.getElementById("btn-sidebar-logout");
    if (logoutBtn) {
      logoutBtn.addEventListener("click", function () {
        YD.Store.logout();
        YD.UI.toast("از حساب کاربری خارج شدید.", "info");
        YD.Router.navigate("login");
      });
    }

    const tourBtn = document.getElementById("btn-open-tour");
    if (tourBtn) tourBtn.addEventListener("click", openTourModal);
  }

  /* ==================== 1. Login & Register View ==================== */
  function renderLoginView() {
    const state = YD.Store.getState();

    const loginFormHtml =
      '<form id="form-login">' +
      '  <div class="form-group">' +
      "    <label>شماره دانشجویی یا ایمیل</label>" +
      '    <input type="text" class="form-control ltr" id="login-identifier" value="' + esc(state.user.studentId) + '" required />' +
      "  </div>" +
      '  <div class="form-group">' +
      "    <label>رمز عبور</label>" +
      '    <input type="password" class="form-control ltr" id="login-password" value="demo1234" required />' +
      "  </div>" +
      '  <button type="submit" class="btn btn-primary" style="width:100%;padding:11px;">ورود به پنل دانشجو</button>' +
      "</form>" +
      '<div class="auth-divider">یا شروع سریع برای ارزیابی دمو</div>' +
      '<button type="button" id="btn-demo-login" class="btn btn-soft" style="width:100%;padding:11px;">ورود فوری با حساب دمو (' + esc(state.user.fullName) + ")</button>";

    const registerFormHtml =
      '<form id="form-register">' +
      '  <div class="form-row">' +
      '    <div class="form-group"><label>نام و نام خانوادگی</label><input type="text" class="form-control" id="reg-name" placeholder="مثلاً حسام عزیززاده" required /></div>' +
      '    <div class="form-group"><label>شماره دانشجویی</label><input type="text" class="form-control ltr" id="reg-sid" placeholder="04121129705029" required /></div>' +
      "  </div>" +
      '  <div class="form-row">' +
      '    <div class="form-group"><label>رشته تحصیلی</label><input type="text" class="form-control" id="reg-major" value="مهندسی کامپیوتر" required /></div>' +
      '    <div class="form-group"><label>نیم‌سال تحصیلی</label><input type="text" class="form-control" id="reg-sem" value="نیم‌سال اول ۱۴۰۵-۱۴۰۶" required /></div>' +
      "  </div>" +
      '  <div class="form-group"><label>ایمیل دانشگاهی</label><input type="email" class="form-control ltr" id="reg-email" placeholder="student@uni.ac.ir" required /></div>' +
      '  <button type="submit" class="btn btn-primary" style="width:100%;padding:11px;">ثبت‌نام و ورود به داشبورد</button>' +
      "</form>";

    const html =
      '<div class="auth-page">' +
      '  <div class="auth-shell">' +
      '    <div class="auth-form-side">' +
      '      <div class="auth-brand">' +
      '        <div class="brand-logo">ی</div>' +
      '        <div><h1 style="font-size:20px;font-weight:800;">سامانه هوشمند «یاردرس»</h1><p style="font-size:12px;color:#64748b;">مدیریت دروس، ددلاین تکالیف و پروژه‌های دانشجویی</p></div>' +
      "      </div>" +
      '      <div class="auth-tabs">' +
      '        <button type="button" class="auth-tab ' + (authMode === "login" ? "active" : "") + '" data-auth-tab="login">ورود دانشجو</button>' +
      '        <button type="button" class="auth-tab ' + (authMode === "register" ? "active" : "") + '" data-auth-tab="register">ثبت‌نام جدید</button>' +
      "      </div>" +
      (authMode === "login" ? loginFormHtml : registerFormHtml) +
      "    </div>" +
      '    <div class="auth-hero-side">' +
      "      <div>" +
      '        <span style="display:inline-block;background:rgba(255,255,255,0.16);padding:4px 12px;border-radius:999px;font-size:11.5px;margin-bottom:14px;">نسخه نمونه اولیه (Demo) • مهندسی نرم‌افزار</span>' +
      "        <h2>خداحافظی با فراموشی ددلاین‌ها و ناهماهنگی پروژه‌های درسی</h2>" +
      "        <p>تمام دروس ترم، تمرین‌ها، پروژه‌های گروهی، تقویم شمسی و تایمر مطالعه خود را در یک داشبورد یکپارچه مدیریت کنید.</p>" +
      '        <div class="hero-features">' +
      '          <div class="hero-feat"><span class="hero-feat-num">۱</span><div><strong>موتور اولویت‌بندی هوشمند</strong><span>رتبه‌بندی خودکار تکالیف بر اساس فوریت زمانی و واحد درس</span></div></div>' +
      '          <div class="hero-feat"><span class="hero-feat-num">۲</span><div><strong>تخته کانبان و زیرکارهای تیمی</strong><span>تقسیم کار پروژه بین هم‌تیمی‌ها و رصد لحظه‌ای پیشرفت</span></div></div>' +
      '          <div class="hero-feat"><span class="hero-feat-num">۳</span><div><strong>برنامه کلاسی و تقویم شمسی</strong><span>نمایش هم‌زمان کلاس‌های هفته و مهلت تحویل‌ها بدون نیاز به سرور</span></div></div>' +
      "        </div>" +
      "      </div>" +
      '      <div class="hero-footer-note">تمامی تغییرات شما به‌صورت خودکار در حافظه مرورگر (<span class="ltr">LocalStorage</span>) ذخیره می‌شود و در صفحه پروفایل قابل بازنشانی است.</div>' +
      "    </div>" +
      "  </div>" +
      "</div>";

    const app = document.getElementById("app");
    app.innerHTML = html;

    app.querySelectorAll("[data-auth-tab]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        authMode = btn.getAttribute("data-auth-tab");
        renderLoginView();
      });
    });

    const demoBtn = document.getElementById("btn-demo-login");
    if (demoBtn) {
      demoBtn.addEventListener("click", function () {
        YD.Store.loginDemo();
        YD.UI.toast("خوش آمدید، " + YD.Store.getState().user.fullName + "!", "success");
        YD.Router.navigate("dashboard");
      });
    }

    const loginForm = document.getElementById("form-login");
    if (loginForm) {
      loginForm.addEventListener("submit", function (e) {
        e.preventDefault();
        const id = document.getElementById("login-identifier").value;
        if (YD.Store.loginCredentials(id)) {
          YD.UI.toast("ورود با موفقیت انجام شد.", "success");
          YD.Router.navigate("dashboard");
        }
      });
    }

    const regForm = document.getElementById("form-register");
    if (regForm) {
      regForm.addEventListener("submit", function (e) {
        e.preventDefault();
        YD.Store.registerStudent({
          fullName: document.getElementById("reg-name").value,
          studentId: document.getElementById("reg-sid").value,
          major: document.getElementById("reg-major").value,
          semester: document.getElementById("reg-sem").value,
          email: document.getElementById("reg-email").value
        });
        YD.UI.toast("حساب دانشجویی شما ایجاد و فعال شد!", "success");
        YD.Router.navigate("dashboard");
      });
    }
  }

  /* ==================== Course Modal ==================== */
  function openCourseModal(existingCourse) {
    const isEdit = Boolean(existingCourse);
    const c = existingCourse || {
      code: "",
      title: "",
      instructor: "",
      credits: 3,
      color: COURSE_COLORS[0],
      schedule: [{ day: "شنبه", time: "۱۰:۰۰ تا ۱۱:۳۰", room: "کلاس ۲۰۱" }]
    };
    let selectedColor = c.color || COURSE_COLORS[0];
    let slots = (c.schedule && c.schedule.length ? c.schedule : [{ day: "شنبه", time: "۱۰:۰۰ تا ۱۱:۳۰", room: "" }]).map(function (s) {
      return Object.assign({}, s);
    });

    function renderSlotsEditor(container) {
      container.innerHTML = slots.map(function (sl, idx) {
        const dayOpts = YD.Jalali.WEEK_DAYS_ACADEMIC.map(function (d) {
          return '<option value="' + d + '" ' + (sl.day === d ? "selected" : "") + ">" + d + "</option>";
        }).join("");
        return (
          '<div class="subtask-editor-row" data-slot-idx="' + idx + '">' +
          '  <select class="form-control slot-day">' + dayOpts + "</select>" +
          '  <input type="text" class="form-control slot-time" value="' + esc(sl.time) + '" placeholder="۱۰:۰۰ تا ۱۱:۳۰" />' +
          '  <div style="display:flex;gap:5px;">' +
          '    <input type="text" class="form-control slot-room" style="width:110px;" value="' + esc(sl.room) + '" placeholder="کلاس" />' +
          '    <button type="button" class="btn btn-danger-soft btn-sm" data-del-slot="' + idx + '">✕</button>' +
          "  </div>" +
          "</div>"
        );
      }).join("");

      container.querySelectorAll("[data-del-slot]").forEach(function (b) {
        b.addEventListener("click", function () {
          const i = Number(b.getAttribute("data-del-slot"));
          slots.splice(i, 1);
          renderSlotsEditor(container);
        });
      });
    }

    const swatchesHtml = COURSE_COLORS.map(function (col) {
      return '<button type="button" class="swatch ' + (col === selectedColor ? "selected" : "") + '" data-swatch="' + col + '" style="background:' + col + ';"></button>';
    }).join("");

    const bodyHtml =
      '<form id="modal-course-form">' +
      '  <div class="form-row">' +
      '    <div class="form-group"><label>عنوان درس</label><input type="text" id="crs-title" class="form-control" value="' + esc(c.title) + '" placeholder="مثلاً طراحی الگوریتم" required /></div>' +
      '    <div class="form-group"><label>کد درس</label><input type="text" id="crs-code" class="form-control ltr" value="' + esc(c.code) + '" placeholder="CE-310" required /></div>' +
      "  </div>" +
      '  <div class="form-row">' +
      '    <div class="form-group"><label>نام استاد</label><input type="text" id="crs-instructor" class="form-control" value="' + esc(c.instructor) + '" placeholder="دکتر ..." required /></div>' +
      '    <div class="form-group"><label>تعداد واحد</label><input type="number" id="crs-credits" class="form-control" min="1" max="6" value="' + esc(c.credits) + '" required /></div>' +
      "  </div>" +
      '  <div class="form-group"><label>رنگ اختصاصی درس</label><div class="color-swatches" id="crs-swatches">' + swatchesHtml + "</div></div>" +
      '  <div class="form-group">' +
      '    <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;"><label>برنامه کلاسی هفتگی</label><button type="button" class="btn btn-sm btn-soft" id="btn-add-slot">+ افزودن جلسه</button></div>' +
      '    <div id="slots-editor"></div>' +
      "  </div>" +
      "</form>";

    const footHtml =
      '<button type="button" class="btn btn-secondary" data-modal-close>انصراف</button>' +
      '<button type="submit" form="modal-course-form" class="btn btn-primary">' + (isEdit ? "ذخیره تغییرات" : "افزودن درس") + "</button>";

    YD.UI.openModal(isEdit ? "ویرایش مشخصات درس" : "افزودن درس جدید", bodyHtml, footHtml, function (root) {
      const slotsBox = root.querySelector("#slots-editor");
      renderSlotsEditor(slotsBox);

      root.querySelectorAll("[data-swatch]").forEach(function (sw) {
        sw.addEventListener("click", function () {
          selectedColor = sw.getAttribute("data-swatch");
          root.querySelectorAll("[data-swatch]").forEach(function (x) { x.classList.remove("selected"); });
          sw.classList.add("selected");
        });
      });

      root.querySelector("#btn-add-slot").addEventListener("click", function () {
        slots.push({ day: "دوشنبه", time: "۱۰:۰۰ تا ۱۱:۳۰", room: "کلاس ۱۰۱" });
        renderSlotsEditor(slotsBox);
      });

      root.querySelector("#modal-course-form").addEventListener("submit", function (e) {
        e.preventDefault();
        const collectedSlots = [];
        slotsBox.querySelectorAll("[data-slot-idx]").forEach(function (row) {
          const day = row.querySelector(".slot-day").value;
          const time = row.querySelector(".slot-time").value.trim();
          const room = row.querySelector(".slot-room").value.trim();
          if (day && time) collectedSlots.push({ day: day, time: time, room: room });
        });

        const payload = {
          title: root.querySelector("#crs-title").value.trim(),
          code: root.querySelector("#crs-code").value.trim(),
          instructor: root.querySelector("#crs-instructor").value.trim(),
          credits: Number(root.querySelector("#crs-credits").value) || 3,
          color: selectedColor,
          schedule: collectedSlots
        };

        if (isEdit) {
          YD.Store.updateCourse(c.id, payload);
          YD.UI.toast("اطلاعات درس بروزرسانی شد.", "success");
        } else {
          YD.Store.addCourse(payload);
          YD.UI.toast("درس «" + payload.title + "» با موفقیت اضافه شد.", "success");
        }
        YD.UI.closeModal();
        YD.Router.render();
      });
    });
  }

  /* ==================== Task Modal ==================== */
  function openTaskModal(existingTask, defaultCourseId) {
    const courses = YD.Store.getCourses();
    if (courses.length === 0) {
      YD.UI.toast("ابتدا حداقل یک درس در بخش «دروس من» تعریف کنید.", "warning");
      return;
    }

    const isEdit = Boolean(existingTask);
    const today = YD.Jalali.todayISO();
    const t = existingTask || {
      courseId: defaultCourseId && defaultCourseId !== "all" ? defaultCourseId : courses[0].id,
      title: "",
      type: "تمرین",
      priority: "high",
      status: "todo",
      dueDate: YD.Jalali.addDaysISO(today, 2),
      description: "",
      subtasks: [{ title: "", assignee: "خودم", done: false }]
    };

    let subtasks = (t.subtasks || []).map(function (s) { return Object.assign({}, s); });

    function renderSubtasksEditor(container) {
      if (subtasks.length === 0) {
        container.innerHTML = '<div style="font-size:12px;color:#64748b;padding:6px 0;">هنوز زیرکاری اضافه نشده است. برای پروژه‌های گروهی زیرکار تعریف کنید.</div>';
        return;
      }
      container.innerHTML = subtasks.map(function (st, idx) {
        return (
          '<div class="subtask-editor-row" data-st-idx="' + idx + '">' +
          '  <input type="text" class="form-control st-input-title" value="' + esc(st.title) + '" placeholder="عنوان گام یا زیرکار..." />' +
          '  <input type="text" class="form-control st-input-assignee" value="' + esc(st.assignee || "خودم") + '" placeholder="مسئول (مثلاً سارا)" />' +
          '  <button type="button" class="btn btn-danger-soft btn-sm" data-del-st="' + idx + '">✕</button>' +
          "</div>"
        );
      }).join("");

      container.querySelectorAll("[data-del-st]").forEach(function (b) {
        b.addEventListener("click", function () {
          syncSubtasksFromDom(container);
          subtasks.splice(Number(b.getAttribute("data-del-st")), 1);
          renderSubtasksEditor(container);
        });
      });
    }

    function syncSubtasksFromDom(container) {
      const next = [];
      container.querySelectorAll("[data-st-idx]").forEach(function (row, idx) {
        const prev = subtasks[idx] || {};
        next.push({
          id: prev.id,
          title: row.querySelector(".st-input-title").value,
          assignee: row.querySelector(".st-input-assignee").value,
          done: Boolean(prev.done)
        });
      });
      subtasks = next;
    }

    const courseOpts = courses.map(function (c) {
      return '<option value="' + esc(c.id) + '" ' + (c.id === t.courseId ? "selected" : "") + ">" + esc(c.title) + " (" + esc(c.code) + ")</option>";
    }).join("");

    const typeOpts = TASK_TYPES.map(function (tp) {
      return '<option value="' + tp + '" ' + (tp === t.type ? "selected" : "") + ">" + tp + "</option>";
    }).join("");

    const bodyHtml =
      '<form id="modal-task-form">' +
      '  <div class="form-group"><label>عنوان تکلیف / پروژه</label><input type="text" id="tsk-title" class="form-control" value="' + esc(t.title) + '" placeholder="مثلاً پیاده‌سازی گراف کوتاه‌ترین مسیر" required /></div>' +
      '  <div class="form-row">' +
      '    <div class="form-group"><label>درس مرتبط</label><select id="tsk-course" class="form-control">' + courseOpts + "</select></div>" +
      '    <div class="form-group"><label>نوع فعالیت</label><select id="tsk-type" class="form-control">' + typeOpts + "</select></div>" +
      "  </div>" +
      '  <div class="form-row">' +
      '    <div class="form-group"><label>اولویت</label><select id="tsk-priority" class="form-control"><option value="high" ' + (t.priority === "high" ? "selected" : "") + '>فوری</option><option value="medium" ' + (t.priority === "medium" ? "selected" : "") + '>متوسط</option><option value="low" ' + (t.priority === "low" ? "selected" : "") + '>عادی</option></select></div>' +
      '    <div class="form-group"><label>وضعیت فعلی</label><select id="tsk-status" class="form-control"><option value="todo" ' + (t.status === "todo" ? "selected" : "") + '>در انتظار</option><option value="doing" ' + (t.status === "doing" ? "selected" : "") + '>در حال انجام</option><option value="done" ' + (t.status === "done" ? "selected" : "") + '>تکمیل‌شده</option></select></div>' +
      "  </div>" +
      '  <div class="form-group">' +
      '    <div style="display:flex;justify-content:space-between;align-items:center;"><label>تاریخ سررسید (ددلاین)</label><span id="tsk-jalali-preview" class="badge badge-primary">' + esc(YD.Jalali.formatJalaliFull(t.dueDate)) + "</span></div>" +
      '    <div style="display:flex;gap:8px;align-items:center;margin-top:4px;flex-wrap:wrap;">' +
      '      <input type="date" id="tsk-due" class="form-control ltr" style="width:170px;" value="' + esc(t.dueDate) + '" required />' +
      '      <button type="button" class="btn btn-sm btn-secondary" data-preset-days="0">امروز</button>' +
      '      <button type="button" class="btn btn-sm btn-secondary" data-preset-days="1">فردا</button>' +
      '      <button type="button" class="btn btn-sm btn-secondary" data-preset-days="3">۳ روز دیگر</button>' +
      '      <button type="button" class="btn btn-sm btn-secondary" data-preset-days="7">هفته آینده</button>' +
      "    </div>" +
      "  </div>" +
      '  <div class="form-group"><label>توضیحات تکمیلی</label><textarea id="tsk-desc" class="form-control" rows="2" placeholder="جزئیات تحویل یا نیازمندی‌های تمرین...">' + esc(t.description) + "</textarea></div>" +
      '  <div class="form-group">' +
      '    <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;"><label>زیرکارها و تخصیص به اعضای تیم</label><button type="button" class="btn btn-sm btn-soft" id="btn-add-subtask">+ افزودن زیرکار</button></div>' +
      '    <div id="subtasks-editor"></div>' +
      "  </div>" +
      "</form>";

    const footHtml =
      '<button type="button" class="btn btn-secondary" data-modal-close>انصراف</button>' +
      '<button type="submit" form="modal-task-form" class="btn btn-primary">' + (isEdit ? "ذخیره تغییرات" : "ثبت تکلیف") + "</button>";

    YD.UI.openModal(isEdit ? "ویرایش تکلیف / پروژه" : "ثبت تکلیف یا پروژه جدید", bodyHtml, footHtml, function (root) {
      const subBox = root.querySelector("#subtasks-editor");
      const dueInput = root.querySelector("#tsk-due");
      const jalaliBadge = root.querySelector("#tsk-jalali-preview");

      renderSubtasksEditor(subBox);

      dueInput.addEventListener("change", function () {
        jalaliBadge.textContent = YD.Jalali.formatJalaliFull(dueInput.value);
      });

      root.querySelectorAll("[data-preset-days]").forEach(function (btn) {
        btn.addEventListener("click", function () {
          const offset = Number(btn.getAttribute("data-preset-days"));
          const nextIso = YD.Jalali.addDaysISO(today, offset);
          dueInput.value = nextIso;
          jalaliBadge.textContent = YD.Jalali.formatJalaliFull(nextIso);
        });
      });

      root.querySelector("#btn-add-subtask").addEventListener("click", function () {
        syncSubtasksFromDom(subBox);
        subtasks.push({ title: "", assignee: "خودم", done: false });
        renderSubtasksEditor(subBox);
      });

      root.querySelector("#modal-task-form").addEventListener("submit", function (e) {
        e.preventDefault();
        syncSubtasksFromDom(subBox);
        const payload = {
          courseId: root.querySelector("#tsk-course").value,
          title: root.querySelector("#tsk-title").value.trim(),
          type: root.querySelector("#tsk-type").value,
          priority: root.querySelector("#tsk-priority").value,
          status: root.querySelector("#tsk-status").value,
          dueDate: dueInput.value,
          description: root.querySelector("#tsk-desc").value.trim(),
          subtasks: subtasks.filter(function (s) { return s.title.trim().length > 0; })
        };

        if (isEdit) {
          YD.Store.updateTask(t.id, payload);
          YD.UI.toast("تکلیف با موفقیت بروزرسانی شد.", "success");
        } else {
          YD.Store.addTask(payload);
          YD.UI.toast("تکلیف «" + payload.title + "» ثبت شد.", "success");
        }
        YD.UI.closeModal();
        YD.Router.render();
      });
    });
  }

  /* ==================== 2. Dashboard View ==================== */
  function renderDashboardView() {
    const state = YD.Store.getState();
    const m = YD.Priority.getDashboardMetrics(state);
    const totalHoursText = m.totalStudyMinutes >= 60
      ? fa(Math.floor(m.totalStudyMinutes / 60)) + " ساعت و " + fa(m.totalStudyMinutes % 60) + " دقیقه"
      : fa(m.totalStudyMinutes) + " دقیقه";

    const kpiHtml =
      '<section class="kpi-grid">' +
      '  <div class="kpi-card">' +
      '    <div class="kpi-top"><span class="kpi-label">دروس فعال ترم</span><span class="kpi-icon" style="background:#eef2ff;color:#4338ca;">' + icon("book") + "</span></div>" +
      '    <div class="kpi-val">' + fa(m.courseCount) + " درس</div>" +
      '    <div class="kpi-sub">مجموع ' + fa(m.totalCredits) + " واحد درسی ثبت‌شده</div>" +
      "  </div>" +
      '  <div class="kpi-card">' +
      '    <div class="kpi-top"><span class="kpi-label">تکالیف پیش‌رو</span><span class="kpi-icon" style="background:#fffbeb;color:#d97706;">' + icon("tasks") + "</span></div>" +
      '    <div class="kpi-val">' + fa(m.openCount) + " مورد</div>" +
      '    <div class="kpi-sub">' + (m.urgentCount > 0 ? '<span style="color:#dc2626;font-weight:700;">' + fa(m.urgentCount) + " مورد فوری یا نزدیک به ددلاین</span>" : "همه موارد تحت کنترل است") + "</div>" +
      "  </div>" +
      '  <div class="kpi-card">' +
      '    <div class="kpi-top"><span class="kpi-label">نرخ تکمیل تکالیف</span><span class="kpi-icon" style="background:#ecfdf5;color:#059669;">' + icon("dash") + "</span></div>" +
      '    <div class="kpi-val">' + fa(m.completionRate) + "٪</div>" +
      '    <div class="progress-track"><div class="progress-fill" style="width:' + m.completionRate + '%;"></div></div>' +
      "  </div>" +
      '  <div class="kpi-card">' +
      '    <div class="kpi-top"><span class="kpi-label">زمان مطالعه ثبت‌شده</span><span class="kpi-icon" style="background:#ecfeff;color:#0891b2;">' + icon("clock") + "</span></div>" +
      '    <div class="kpi-val">' + fa(m.totalStudyMinutes) + " دقیقه</div>" +
      '    <div class="kpi-sub">' + totalHoursText + " تمرکز پومودورو</div>" +
      "  </div>" +
      "</section>";

    const priorityHtml = m.rankedOpenTasks.length
      ? m.rankedOpenTasks.slice(0, 6).map(function (item) {
          const t = item.task;
          const c = item.course;
          const pi = item.priorityInfo;
          const cd = YD.Jalali.countdownLabel(t.dueDate, t.status);
          const subProg = YD.Priority.getSubtaskProgress(t);
          return (
            '<div class="priority-item">' +
            '  <div class="priority-score-box score-' + pi.band + '">' +
            "    <strong>" + fa(pi.score) + "</strong><span>امتیاز فوریت</span>" +
            "  </div>" +
            '  <div class="priority-body">' +
            '    <div class="priority-title">' + esc(t.title) + "</div>" +
            '    <div class="priority-meta">' +
            (c ? '<span class="badge badge-neutral"><span class="course-dot" style="background:' + esc(c.color) + ';"></span>' + esc(c.title) + "</span>" : "") +
            '      <span class="badge badge-' + cd.tone + '">' + esc(cd.text) + " • " + esc(YD.Jalali.formatJalaliShort(t.dueDate)) + "</span>" +
            pi.reasons.map(function (r) { return '<span class="badge badge-primary">' + esc(r) + "</span>"; }).join("") +
            (subProg.total > 0 ? '<span>زیرکارها: ' + fa(subProg.done) + "/" + fa(subProg.total) + "</span>" : "") +
            "    </div>" +
            "  </div>" +
            '  <div style="display:flex;gap:6px;flex-shrink:0;">' +
            (t.status === "todo"
              ? '<button type="button" class="btn btn-sm btn-soft" data-dash-start="' + esc(t.id) + '">شروع</button>'
              : "") +
            '    <button type="button" class="btn btn-sm btn-success" data-dash-done="' + esc(t.id) + '">تکمیل ✓</button>' +
            "  </div>" +
            "</div>"
          );
        }).join("")
      : '<div class="empty-state">تبریک! تمام تکالیف و پروژه‌های شما تکمیل شده است.</div>';

    const courseOptsTimer = state.courses.map(function (c) {
      return '<option value="' + esc(c.id) + '" ' + (YD.Timer.courseId === c.id ? "selected" : "") + ">" + esc(c.title) + "</option>";
    }).join("");

    const courseStatsHtml = m.courseStats.map(function (cs) {
      return (
        '<div style="margin-bottom:12px;">' +
        '  <div style="display:flex;justify-content:space-between;font-size:12.5px;margin-bottom:4px;">' +
        '    <span style="display:flex;align-items:center;gap:7px;font-weight:700;"><span class="course-dot" style="background:' + esc(cs.course.color) + ';"></span>' + esc(cs.course.title) + "</span>" +
        '    <span style="color:#475569;">' + fa(cs.done) + " از " + fa(cs.total) + " تکلیف (" + fa(cs.percent) + "٪)</span>" +
        "  </div>" +
        '  <div class="progress-track"><div class="progress-fill" style="width:' + cs.percent + "%;background:" + esc(cs.course.color) + ';"></div></div>' +
        "</div>"
      );
    }).join("");

    const bodyHtml =
      kpiHtml +
      '<div class="dash-grid">' +
      '  <section class="card">' +
      '    <div class="card-header">' +
      '      <div class="card-title">فهرست اولویت‌های هوشمند امروز</div>' +
      '      <button type="button" class="btn btn-sm btn-secondary" id="btn-dash-all-tasks">مشاهده همه تکالیف</button>' +
      "    </div>" +
      '    <div class="priority-list">' + priorityHtml + "</div>" +
      "  </section>" +
      "  <div>" +
      '    <section class="timer-card">' +
      '      <div style="display:flex;justify-content:space-between;align-items:center;">' +
      '        <strong style="font-size:14.5px;">تایمر تمرکز مطالعه (Pomodoro)</strong>' +
      '        <span style="font-size:11.5px;color:#94a3b8;">متصل به سابقه درس</span>' +
      "      </div>" +
      '      <div class="timer-display" id="timer-clock-el">' + YD.Timer.formatClock() + "</div>" +
      '      <div class="timer-presets">' +
      '        <button type="button" class="timer-preset ' + (YD.Timer.presetMinutes === 25 ? "active" : "") + '" data-timer-min="25">۲۵ دقیقه</button>' +
      '        <button type="button" class="timer-preset ' + (YD.Timer.presetMinutes === 50 ? "active" : "") + '" data-timer-min="50">۵۰ دقیقه</button>' +
      '        <button type="button" class="timer-preset ' + (YD.Timer.presetMinutes === 5 ? "active" : "") + '" data-timer-min="5">مرور ۵ دقیقه‌ای</button>' +
      "      </div>" +
      '      <select id="timer-course-select" class="form-control" style="background:rgba(255,255,255,0.1);color:#fff;border-color:rgba(255,255,255,0.2);">' + courseOptsTimer + "</select>" +
      '      <div class="timer-controls">' +
      '        <button type="button" class="btn btn-primary btn-sm" id="btn-timer-toggle">' + (YD.Timer.running ? "توقف موقت" : "شروع تمرکز") + "</button>" +
      '        <button type="button" class="btn btn-success btn-sm" id="btn-timer-finish">ثبت جلسه مطالعه ✓</button>' +
      "      </div>" +
      "    </section>" +
      '    <section class="card">' +
      '      <div class="card-header"><div class="card-title">پیشرفت به تفکیک درس</div></div>' +
      courseStatsHtml +
      "    </section>" +
      "  </div>" +
      "</div>";

    const topActions =
      '<button type="button" class="btn btn-secondary btn-sm" id="btn-dash-add-course">' + icon("plus") + " درس جدید</button>" +
      '<button type="button" class="btn btn-primary btn-sm" id="btn-dash-add-task">' + icon("plus") + " تکلیف جدید</button>";

    renderShell("dashboard", "داشبورد هوشمند دانشجو", topActions, bodyHtml);

    document.getElementById("btn-dash-add-course").addEventListener("click", function () { openCourseModal(null); });
    document.getElementById("btn-dash-add-task").addEventListener("click", function () { openTaskModal(null, null); });
    document.getElementById("btn-dash-all-tasks").addEventListener("click", function () { YD.Router.navigate("tasks"); });

    document.querySelectorAll("[data-dash-start]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        YD.Store.setTaskStatus(btn.getAttribute("data-dash-start"), "doing");
        YD.UI.toast("وضعیت تکلیف به «در حال انجام» تغییر یافت.", "info");
        YD.Router.render();
      });
    });

    document.querySelectorAll("[data-dash-done]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        YD.Store.setTaskStatus(btn.getAttribute("data-dash-done"), "done");
        YD.UI.toast("عالی! تکلیف تکمیل شد و پیشرفت ترم بروزرسانی گردید.", "success");
        YD.Router.render();
      });
    });

    const timerCourseSel = document.getElementById("timer-course-select");
    if (timerCourseSel) {
      timerCourseSel.addEventListener("change", function () {
        YD.Timer.setTarget(timerCourseSel.value, "");
      });
    }

    document.querySelectorAll("[data-timer-min]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        YD.Timer.setPreset(Number(btn.getAttribute("data-timer-min")));
        YD.Router.render();
      });
    });

    document.getElementById("btn-timer-toggle").addEventListener("click", function () {
      if (timerCourseSel) YD.Timer.setTarget(timerCourseSel.value, "");
      YD.Timer.toggle();
      YD.Router.render();
    });

    document.getElementById("btn-timer-finish").addEventListener("click", function () {
      if (timerCourseSel) YD.Timer.setTarget(timerCourseSel.value, "");
      YD.Timer.completeSession();
    });

    YD.Timer.onTick = function () {
      const el = document.getElementById("timer-clock-el");
      if (el) el.textContent = YD.Timer.formatClock();
    };
  }

  /* ==================== 3. Courses View ==================== */
  function renderCoursesView() {
    const state = YD.Store.getState();
    const m = YD.Priority.getDashboardMetrics(state);

    const cardsHtml = m.courseStats.length
      ? m.courseStats.map(function (cs) {
          const c = cs.course;
          const slotsHtml = (c.schedule || []).map(function (s) {
            return '<span class="slot-pill">' + esc(s.day) + " • " + esc(s.time) + (s.room ? " (" + esc(s.room) + ")" : "") + "</span>";
          }).join("");

          return (
            '<article class="course-card">' +
            '  <div class="course-accent" style="background:' + esc(c.color) + ';"></div>' +
            '  <div class="course-body">' +
            '    <div class="course-top">' +
            "      <div>" +
            '        <div class="course-title">' + esc(c.title) + "</div>" +
            '        <div class="course-instructor">' + esc(c.instructor) + "</div>" +
            "      </div>" +
            '      <div style="display:flex;flex-direction:column;align-items:flex-end;gap:4px;">' +
            '        <span class="badge badge-neutral ltr">' + esc(c.code) + "</span>" +
            '        <span class="badge badge-primary">' + fa(c.credits) + " واحد</span>" +
            "      </div>" +
            "    </div>" +
            '    <div class="slot-pills">' + (slotsHtml || '<span class="slot-pill">زمان کلاس ثبت نشده</span>') + "</div>" +
            "    <div>" +
            '      <div style="display:flex;justify-content:space-between;font-size:12px;margin-bottom:5px;color:#475569;">' +
            "        <span>تکالیف: " + fa(cs.done) + " از " + fa(cs.total) + " تکمیل‌شده</span>" +
            "        <strong>" + fa(cs.percent) + "٪</strong>" +
            "      </div>" +
            '      <div class="progress-track"><div class="progress-fill" style="width:' + cs.percent + "%;background:" + esc(c.color) + ';"></div></div>' +
            "    </div>" +
            '    <div class="course-actions">' +
            '      <button type="button" class="btn btn-sm btn-soft" data-crs-tasks="' + esc(c.id) + '">مشاهده تکالیف</button>' +
            '      <div style="display:flex;gap:6px;">' +
            '        <button type="button" class="btn btn-sm btn-secondary" data-crs-edit="' + esc(c.id) + '">ویرایش</button>' +
            '        <button type="button" class="btn btn-sm btn-danger-soft" data-crs-del="' + esc(c.id) + '">حذف</button>' +
            "      </div>" +
            "    </div>" +
            "  </div>" +
            "</article>"
          );
        }).join("")
      : '<div class="empty-state">هیچ درسی ثبت نشده است. برای شروع روی «+ افزودن درس جدید» کلیک کنید.</div>';

    const summaryBar =
      '<div class="toolbar-card">' +
      '  <div style="font-size:13.5px;color:#334155;">تعداد کل دروس: <strong>' + fa(m.courseCount) + " درس</strong> &nbsp;|&nbsp; مجموع واحدهای اخذشده: <strong>" + fa(m.totalCredits) + " واحد</strong></div>" +
      '  <button type="button" class="btn btn-primary btn-sm" id="btn-courses-add">' + icon("plus") + " افزودن درس جدید</button>" +
      "</div>";

    renderShell("courses", "مدیریت دروس ترم", "", summaryBar + '<div class="courses-grid">' + cardsHtml + "</div>");

    document.getElementById("btn-courses-add").addEventListener("click", function () { openCourseModal(null); });

    document.querySelectorAll("[data-crs-tasks]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        tasksFilter.courseId = btn.getAttribute("data-crs-tasks");
        YD.Router.navigate("tasks");
      });
    });

    document.querySelectorAll("[data-crs-edit]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        const c = YD.Store.getCourseById(btn.getAttribute("data-crs-edit"));
        if (c) openCourseModal(c);
      });
    });

    document.querySelectorAll("[data-crs-del]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        const id = btn.getAttribute("data-crs-del");
        const c = YD.Store.getCourseById(id);
        if (!c) return;
        YD.UI.confirmModal(
          "حذف درس",
          "آیا از حذف درس «" + c.title + "» و تمام تکالیف متصل به آن مطمئن هستید؟",
          function () {
            YD.Store.deleteCourse(id);
            YD.UI.toast("درس «" + c.title + "» حذف شد.", "warning");
            YD.Router.render();
          }
        );
      });
    });
  }

  /* ==================== 4. Tasks & Kanban View ==================== */
  function renderTasksView() {
    const state = YD.Store.getState();
    const courses = state.courses;

    const filtered = state.tasks.filter(function (t) {
      if (tasksFilter.courseId !== "all" && t.courseId !== tasksFilter.courseId) return false;
      if (tasksFilter.priority !== "all" && t.priority !== tasksFilter.priority) return false;
      if (tasksFilter.viewMode === "list" && tasksFilter.status !== "all" && t.status !== tasksFilter.status) return false;
      if (tasksFilter.search.trim()) {
        const q = tasksFilter.search.trim().toLowerCase();
        const subText = (t.subtasks || []).map(function (s) { return s.title + " " + s.assignee; }).join(" ");
        const hay = (t.title + " " + t.description + " " + t.type + " " + subText).toLowerCase();
        if (hay.indexOf(q) === -1) return false;
      }
      return true;
    });

    function buildTaskCard(t) {
      const c = YD.Store.getCourseById(t.courseId);
      const pr = YD.Priority.PRIORITY_LABELS[t.priority] || YD.Priority.PRIORITY_LABELS.medium;
      const cd = YD.Jalali.countdownLabel(t.dueDate, t.status);
      const subProg = YD.Priority.getSubtaskProgress(t);

      const subtasksHtml = (t.subtasks && t.subtasks.length)
        ? '<div class="subtask-box">' +
          '  <div style="display:flex;justify-content:space-between;font-size:11px;color:#475569;margin-bottom:2px;"><span>زیرکارها (' + fa(subProg.done) + "/" + fa(subProg.total) + ")</span><strong>" + fa(subProg.percent) + "٪</strong></div>" +
          t.subtasks.map(function (st) {
            return (
              '<label class="subtask-row ' + (st.done ? "done" : "") + '">' +
              '  <input type="checkbox" data-toggle-st="' + esc(t.id) + ":" + esc(st.id) + '" ' + (st.done ? "checked" : "") + " />" +
              '  <span class="st-title">' + esc(st.title) + "</span>" +
              (st.assignee ? '<span class="assignee-tag">' + esc(st.assignee) + "</span>" : "") +
              "</label>"
            );
          }).join("") +
          "</div>"
        : "";

      const moveButtons =
        (t.status !== "todo" ? '<button type="button" class="btn btn-sm btn-secondary" data-move-task="' + esc(t.id) + ':prev">◀ قبلی</button>' : "") +
        (t.status !== "done" ? '<button type="button" class="btn btn-sm btn-soft" data-move-task="' + esc(t.id) + ':next">مرحله بعد ▶</button>' : "");

      return (
        '<article class="task-card">' +
        '  <div class="task-card-top">' +
        (c ? '<span class="badge badge-neutral"><span class="course-dot" style="background:' + esc(c.color) + ';"></span>' + esc(c.title) + "</span>" : "") +
        '    <span class="badge ' + pr.badge + '">' + pr.text + "</span>" +
        '    <span class="badge badge-neutral">' + esc(t.type) + "</span>" +
        "  </div>" +
        '  <div class="task-card-title">' + esc(t.title) + "</div>" +
        (t.description ? '<div class="task-card-desc">' + esc(t.description) + "</div>" : "") +
        '  <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;font-size:11.5px;">' +
        '    <span class="badge badge-' + cd.tone + '">' + esc(cd.text) + "</span>" +
        '    <span style="color:#64748b;">' + esc(YD.Jalali.formatJalaliShort(t.dueDate)) + "</span>" +
        "  </div>" +
        subtasksHtml +
        '  <div class="task-card-foot">' +
        '    <div style="display:flex;gap:5px;flex-wrap:wrap;">' + moveButtons + "</div>" +
        '    <div style="display:flex;gap:5px;">' +
        '      <button type="button" class="btn btn-sm btn-secondary" data-edit-task="' + esc(t.id) + '">ویرایش</button>' +
        '      <button type="button" class="btn btn-sm btn-danger-soft" data-del-task="' + esc(t.id) + '">حذف</button>' +
        "    </div>" +
        "  </div>" +
        "</article>"
      );
    }

    const kanbanColumns = [
      { key: "todo", title: "در انتظار انجام", dot: "#64748b" },
      { key: "doing", title: "در حال انجام", dot: "#d97706" },
      { key: "done", title: "تکمیل‌شده", dot: "#059669" }
    ];

    const mainTasksHtml = tasksFilter.viewMode === "kanban"
      ? '<div class="kanban-grid">' +
        kanbanColumns.map(function (col) {
          const items = filtered.filter(function (t) { return t.status === col.key; });
          return (
            '<div class="kanban-col">' +
            '  <div class="kanban-col-head">' +
            '    <h3><span class="course-dot" style="background:' + col.dot + ';"></span>' + col.title + "</h3>" +
            '    <span class="badge badge-neutral">' + fa(items.length) + "</span>" +
            "  </div>" +
            '  <div class="kanban-list">' +
            (items.length ? items.map(buildTaskCard).join("") : '<div class="empty-state" style="padding:20px;font-size:12px;">موردی در این ستون نیست</div>') +
            "  </div>" +
            "</div>"
          );
        }).join("") +
        "</div>"
      : '<div class="task-list-table">' +
        (filtered.length ? filtered.map(function (t) {
          const c = YD.Store.getCourseById(t.courseId);
          const pr = YD.Priority.PRIORITY_LABELS[t.priority] || YD.Priority.PRIORITY_LABELS.medium;
          const st = YD.Priority.STATUS_LABELS[t.status] || YD.Priority.STATUS_LABELS.todo;
          const cd = YD.Jalali.countdownLabel(t.dueDate, t.status);
          const pi = YD.Priority.scoreTask(t, c);
          return (
            '<div class="task-list-row">' +
            '  <div style="flex:1;min-width:0;">' +
            '    <div style="display:flex;gap:7px;align-items:center;flex-wrap:wrap;margin-bottom:4px;">' +
            (c ? '<span class="badge badge-neutral"><span class="course-dot" style="background:' + esc(c.color) + ';"></span>' + esc(c.title) + "</span>" : "") +
            '      <span class="badge ' + st.badge + '">' + st.text + "</span>" +
            '      <span class="badge ' + pr.badge + '">' + pr.text + "</span>" +
            '      <span class="badge badge-' + cd.tone + '">' + esc(cd.text) + " (" + esc(YD.Jalali.formatJalaliShort(t.dueDate)) + ")</span>" +
            (t.status !== "done" ? '<span class="badge badge-primary">فوریت: ' + fa(pi.score) + "</span>" : "") +
            "    </div>" +
            '    <div style="font-size:14.5px;font-weight:800;">' + esc(t.title) + "</div>" +
            (t.description ? '<div style="font-size:12px;color:#475569;margin-top:2px;">' + esc(t.description) + "</div>" : "") +
            "  </div>" +
            '  <div style="display:flex;gap:7px;flex-shrink:0;">' +
            (t.status !== "done" ? '<button type="button" class="btn btn-sm btn-success" data-done-task="' + esc(t.id) + '">تکمیل ✓</button>' : "") +
            '    <button type="button" class="btn btn-sm btn-secondary" data-edit-task="' + esc(t.id) + '">ویرایش</button>' +
            '    <button type="button" class="btn btn-sm btn-danger-soft" data-del-task="' + esc(t.id) + '">حذف</button>' +
            "  </div>" +
            "</div>"
          );
        }).join("") : '<div class="empty-state">هیچ تکلیفی مطابق فیلترهای انتخابی یافت نشد.</div>') +
        "</div>";

    const courseOpts = '<option value="all">همه دروس</option>' + courses.map(function (c) {
      return '<option value="' + esc(c.id) + '" ' + (tasksFilter.courseId === c.id ? "selected" : "") + ">" + esc(c.title) + "</option>";
    }).join("");

    const toolbarHtml =
      '<div class="toolbar-card">' +
      '  <div class="filters-group">' +
      '    <input type="search" id="tsk-flt-search" class="form-control" style="min-width:210px;" value="' + esc(tasksFilter.search) + '" placeholder="جستجوی عنوان یا نام هم‌تیمی..." />' +
      '    <select id="tsk-flt-course" class="form-control">' + courseOpts + "</select>" +
      '    <select id="tsk-flt-priority" class="form-control">' +
      '      <option value="all" ' + (tasksFilter.priority === "all" ? "selected" : "") + ">همه اولویت‌ها</option>" +
      '      <option value="high" ' + (tasksFilter.priority === "high" ? "selected" : "") + ">فوری</option>" +
      '      <option value="medium" ' + (tasksFilter.priority === "medium" ? "selected" : "") + ">متوسط</option>" +
      '      <option value="low" ' + (tasksFilter.priority === "low" ? "selected" : "") + ">عادی</option>" +
      "    </select>" +
      "  </div>" +
      '  <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;">' +
      '    <div class="view-toggle">' +
      '      <button type="button" class="' + (tasksFilter.viewMode === "kanban" ? "active" : "") + '" data-view-mode="kanban">تخته کانبان</button>' +
      '      <button type="button" class="' + (tasksFilter.viewMode === "list" ? "active" : "") + '" data-view-mode="list">فهرست</button>' +
      "    </div>" +
      '    <button type="button" class="btn btn-primary btn-sm" id="btn-tasks-add">' + icon("plus") + " تکلیف / پروژه جدید</button>" +
      "  </div>" +
      "</div>";

    renderShell("tasks", "تکالیف و پروژه‌های درسی", "", toolbarHtml + mainTasksHtml);

    document.getElementById("btn-tasks-add").addEventListener("click", function () {
      openTaskModal(null, tasksFilter.courseId);
    });

    document.getElementById("tsk-flt-search").addEventListener("input", function (e) {
      tasksFilter.search = e.target.value;
      renderTasksView();
      const inp = document.getElementById("tsk-flt-search");
      if (inp) { inp.focus(); inp.setSelectionRange(inp.value.length, inp.value.length); }
    });

    document.getElementById("tsk-flt-course").addEventListener("change", function (e) {
      tasksFilter.courseId = e.target.value;
      renderTasksView();
    });

    document.getElementById("tsk-flt-priority").addEventListener("change", function (e) {
      tasksFilter.priority = e.target.value;
      renderTasksView();
    });

    document.querySelectorAll("[data-view-mode]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        tasksFilter.viewMode = btn.getAttribute("data-view-mode");
        renderTasksView();
      });
    });

    document.querySelectorAll("[data-toggle-st]").forEach(function (chk) {
      chk.addEventListener("change", function () {
        const parts = chk.getAttribute("data-toggle-st").split(":");
        YD.Store.toggleSubtask(parts[0], parts[1]);
        renderTasksView();
      });
    });

    document.querySelectorAll("[data-move-task]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        const parts = btn.getAttribute("data-move-task").split(":");
        const task = YD.Store.getTaskById(parts[0]);
        if (!task) return;
        const order = ["todo", "doing", "done"];
        const idx = order.indexOf(task.status);
        const nextIdx = parts[1] === "next" ? Math.min(2, idx + 1) : Math.max(0, idx - 1);
        YD.Store.setTaskStatus(task.id, order[nextIdx]);
        YD.UI.toast("وضعیت تکلیف تغییر یافت.", "success");
        renderTasksView();
      });
    });

    document.querySelectorAll("[data-done-task]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        YD.Store.setTaskStatus(btn.getAttribute("data-done-task"), "done");
        YD.UI.toast("تکلیف تکمیل شد.", "success");
        renderTasksView();
      });
    });

    document.querySelectorAll("[data-edit-task]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        const t = YD.Store.getTaskById(btn.getAttribute("data-edit-task"));
        if (t) openTaskModal(t, null);
      });
    });

    document.querySelectorAll("[data-del-task]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        const id = btn.getAttribute("data-del-task");
        const t = YD.Store.getTaskById(id);
        if (!t) return;
        YD.UI.confirmModal(
          "حذف تکلیف",
          "آیا از حذف «" + t.title + "» مطمئن هستید؟",
          function () {
            YD.Store.deleteTask(id);
            YD.UI.toast("تکلیف حذف شد.", "warning");
            renderTasksView();
          }
        );
      });
    });
  }

  /* ==================== 5. Weekly Schedule & Calendar View ==================== */
  function renderScheduleView() {
    const state = YD.Store.getState();
    const days = YD.Jalali.WEEK_DAYS_ACADEMIC;

    // Group class sessions by day and detect exact time conflicts
    const dayMap = {};
    const conflicts = [];
    days.forEach(function (d) { dayMap[d] = []; });

    state.courses.forEach(function (c) {
      (c.schedule || []).forEach(function (s) {
        if (!dayMap[s.day]) dayMap[s.day] = [];
        dayMap[s.day].forEach(function (existing) {
          if (existing.time === s.time) {
            conflicts.push(s.day + " (" + s.time + "): «" + existing.course.title + "» و «" + c.title + "»");
          }
        });
        dayMap[s.day].push({ course: c, time: s.time, room: s.room });
      });
    });

    const tableColsHead = days.map(function (d) { return "<th>" + d + "</th>"; }).join("");
    const tableColsBody = days.map(function (d) {
      const blocks = dayMap[d];
      if (!blocks || blocks.length === 0) {
        return '<td style="color:#94a3b8;font-size:11.5px;">بدون کلاس</td>';
      }
      return "<td>" + blocks.map(function (b) {
        return (
          '<div class="class-block" style="border-right-color:' + esc(b.course.color) + ';">' +
          "  <strong>" + esc(b.course.title) + "</strong>" +
          "  <span>" + esc(b.time) + "</span>" +
          (b.room ? "<span>" + esc(b.room) + "</span>" : "") +
          "</div>"
        );
      }).join("") + "</td>";
    }).join("");

    const sortedTasks = state.tasks.slice().sort(function (a, b) {
      return (a.dueDate || "").localeCompare(b.dueDate || "");
    });

    const timelineHtml = sortedTasks.length
      ? sortedTasks.map(function (t) {
          const c = YD.Store.getCourseById(t.courseId);
          const cd = YD.Jalali.countdownLabel(t.dueDate, t.status);
          return (
            '<div class="timeline-item" style="border-right-color:' + esc(c ? c.color : "#4338ca") + ';">' +
            '  <div style="min-width:0;">' +
            '    <div style="font-size:13px;font-weight:800;">' + esc(t.title) + "</div>" +
            '    <div style="font-size:11.5px;color:#475569;margin-top:2px;">' +
            (c ? esc(c.title) + " • " : "") + esc(YD.Jalali.formatJalaliFull(t.dueDate)) +
            "    </div>" +
            "  </div>" +
            '  <div style="display:flex;align-items:center;gap:6px;flex-shrink:0;">' +
            '    <span class="badge badge-' + cd.tone + '">' + esc(cd.text) + "</span>" +
            (t.status !== "done"
              ? '<button type="button" class="btn btn-sm btn-success" data-sch-done="' + esc(t.id) + '">✓</button>'
              : "") +
            "  </div>" +
            "</div>"
          );
        }).join("")
      : '<div class="empty-state">هیچ ددلاینی در تقویم ثبت نشده است.</div>';

    const conflictBanner = conflicts.length
      ? '<div class="card" style="background:#fef2f2;border-color:#fecaca;color:#991b1b;margin-bottom:18px;padding:13px 18px;">' +
        "  <strong>هشدار تداخل زمانی در برنامه کلاسی:</strong> " + esc(conflicts.join(" | ")) +
        "</div>"
      : "";

    const bodyHtml =
      conflictBanner +
      '<div class="schedule-grid">' +
      '  <section class="card">' +
      '    <div class="card-header">' +
      '      <div class="card-title">جدول برنامه کلاسی هفتگی (شنبه تا پنج‌شنبه)</div>' +
      '      <button type="button" class="btn btn-sm btn-soft" id="btn-sch-add-course">+ افزودن درس</button>' +
      "    </div>" +
      '    <div style="overflow-x:auto;">' +
      '      <table class="week-table"><thead><tr>' + tableColsHead + "</tr></thead><tbody><tr>" + tableColsBody + "</tr></tbody></table>" +
      "    </div>" +
      "  </section>" +
      '  <section class="card">' +
      '    <div class="card-header">' +
      '      <div class="card-title">خط زمانی ددلاین‌های شمسی</div>' +
      '      <button type="button" class="btn btn-sm btn-primary" id="btn-sch-add-task">+ تکلیف</button>' +
      "    </div>" +
      '    <div class="timeline-list">' + timelineHtml + "</div>" +
      "  </section>" +
      "</div>";

    renderShell("schedule", "تقویم شمسی و برنامه هفتگی", "", bodyHtml);

    document.getElementById("btn-sch-add-course").addEventListener("click", function () { openCourseModal(null); });
    document.getElementById("btn-sch-add-task").addEventListener("click", function () { openTaskModal(null, null); });

    document.querySelectorAll("[data-sch-done]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        YD.Store.setTaskStatus(btn.getAttribute("data-sch-done"), "done");
        YD.UI.toast("تکلیف تکمیل شد.", "success");
        renderScheduleView();
      });
    });
  }

  /* ==================== 6. Profile & Analytics View ==================== */
  function renderProfileView() {
    const state = YD.Store.getState();
    const m = YD.Priority.getDashboardMetrics(state);
    const maxMins = Math.max(25, Math.max.apply(null, m.courseStats.map(function (x) { return x.studyMinutes; }).concat([25])));

    const studyBarsHtml = m.courseStats.map(function (cs) {
      const pct = Math.round((cs.studyMinutes / maxMins) * 100);
      return (
        "<div>" +
        '  <div style="display:flex;justify-content:space-between;font-size:12.5px;margin-bottom:4px;">' +
        "    <span>" + esc(cs.course.title) + "</span>" +
        "    <strong>" + fa(cs.studyMinutes) + " دقیقه مطالعه</strong>" +
        "  </div>" +
        '  <div class="progress-track"><div class="progress-fill" style="width:' + pct + "%;background:" + esc(cs.course.color) + ';"></div></div>' +
        "</div>"
      );
    }).join("");

    const bodyHtml =
      '<div class="profile-grid">' +
      '  <section class="card">' +
      '    <div class="card-header"><div class="card-title">مشخصات دانشجو و تنظیمات ترم</div></div>' +
      '    <form id="form-profile">' +
      '      <div class="form-row">' +
      '        <div class="form-group"><label>نام و نام خانوادگی</label><input type="text" id="prof-name" class="form-control" value="' + esc(state.user.fullName) + '" required /></div>' +
      '        <div class="form-group"><label>شماره دانشجویی</label><input type="text" id="prof-sid" class="form-control ltr" value="' + esc(state.user.studentId) + '" required /></div>' +
      "      </div>" +
      '      <div class="form-row">' +
      '        <div class="form-group"><label>رشته تحصیلی</label><input type="text" id="prof-major" class="form-control" value="' + esc(state.user.major) + '" required /></div>' +
      '        <div class="form-group"><label>نیم‌سال جاری</label><input type="text" id="prof-sem" class="form-control" value="' + esc(state.user.semester) + '" required /></div>' +
      "      </div>" +
      '      <div class="form-group"><label>ایمیل دانشگاهی</label><input type="email" id="prof-email" class="form-control ltr" value="' + esc(state.user.email) + '" required /></div>' +
      '      <button type="submit" class="btn btn-primary">ذخیره مشخصات دانشجو</button>' +
      "    </form>" +
      "  </section>" +
      '  <div style="display:flex;flex-direction:column;gap:18px;">' +
      '    <section class="card">' +
      '      <div class="card-header"><div class="card-title">خلاصه عملکرد تحصیلی ترم</div><span class="badge badge-success">' + fa(m.completionRate) + "٪ تکمیل‌شده</span></div>" +
      '      <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:10px;margin-bottom:16px;text-align:center;">' +
      '        <div style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:10px;padding:10px;"><strong style="font-size:18px;display:block;">' + fa(m.doneCount) + '</strong><span style="font-size:11.5px;color:#475569;">تکلیف تکمیل‌شده</span></div>' +
      '        <div style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:10px;padding:10px;"><strong style="font-size:18px;display:block;">' + fa(m.openCount) + '</strong><span style="font-size:11.5px;color:#475569;">در دست اقدام</span></div>' +
      '        <div style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:10px;padding:10px;"><strong style="font-size:18px;display:block;">' + fa(m.totalStudyMinutes) + '</strong><span style="font-size:11.5px;color:#475569;">دقیقه مطالعه</span></div>' +
      "      </div>" +
      '      <div class="stat-bars">' + studyBarsHtml + "</div>" +
      "    </section>" +
      '    <section class="card">' +
      '      <div class="card-header"><div class="card-title">مدیریت داده‌ها و پشتیبان‌گیری</div></div>' +
      '      <p style="font-size:12.5px;color:#475569;margin-bottom:14px;">می‌توانید از تمام دروس و تکالیف خود نسخه پشتیبان JSON تهیه کنید یا داده‌های نمونه اولیه دمو را بازنشانی نمایید.</p>' +
      '      <div style="display:flex;gap:10px;flex-wrap:wrap;">' +
      '        <button type="button" class="btn btn-soft btn-sm" id="btn-export-json">دانلود پشتیبان JSON</button>' +
      '        <label class="btn btn-secondary btn-sm" style="cursor:pointer;">بازیابی از فایل JSON<input type="file" id="inp-import-json" accept="application/json" style="display:none;" /></label>' +
      '        <button type="button" class="btn btn-danger-soft btn-sm" id="btn-reset-demo">بازنشانی داده‌های نمونه</button>' +
      "      </div>" +
      "    </section>" +
      "  </div>" +
      "</div>";

    renderShell("profile", "پروفایل و گزارش عملکرد", "", bodyHtml);

    document.getElementById("form-profile").addEventListener("submit", function (e) {
      e.preventDefault();
      YD.Store.updateProfile({
        fullName: document.getElementById("prof-name").value.trim(),
        studentId: document.getElementById("prof-sid").value.trim(),
        major: document.getElementById("prof-major").value.trim(),
        semester: document.getElementById("prof-sem").value.trim(),
        email: document.getElementById("prof-email").value.trim()
      });
      YD.UI.toast("مشخصات پروفایل ذخیره شد.", "success");
      renderProfileView();
    });

    document.getElementById("btn-export-json").addEventListener("click", function () {
      const dataStr = YD.Store.exportJSON();
      const blob = new Blob([dataStr], { type: "application/json;charset=utf-8" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "yardars-backup.json";
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      YD.UI.toast("فایل پشتیبان JSON دانلود شد.", "success");
    });

    document.getElementById("inp-import-json").addEventListener("change", function (e) {
      const file = e.target.files && e.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = function () {
        try {
          YD.Store.importJSON(String(reader.result || ""));
          YD.UI.toast("داده‌های پشتیبان با موفقیت بازیابی شد.", "success");
          renderProfileView();
        } catch (err) {
          YD.UI.toast(err.message || "خطا در خواندن فایل پشتیبان", "danger");
        }
      };
      reader.readAsText(file, "utf-8");
    });

    document.getElementById("btn-reset-demo").addEventListener("click", function () {
      YD.UI.confirmModal(
        "بازنشانی داده‌های نمونه",
        "تمام تغییرات محلی به وضعیت اولیه نمونه دمو بازگردانده می‌شود. ادامه می‌دهید؟",
        function () {
          YD.Store.resetDemoData(true);
          YD.UI.toast("داده‌های نمونه دمو بازنشانی شد.", "info");
          renderProfileView();
        }
      );
    });
  }

  /* ==================== Route Dispatcher & Boot ==================== */
  YD.Views = {
    renderRoute: function (route) {
      if (route === "login") return renderLoginView();
      if (route === "courses") return renderCoursesView();
      if (route === "tasks") return renderTasksView();
      if (route === "schedule") return renderScheduleView();
      if (route === "profile") return renderProfileView();
      return renderDashboardView();
    }
  };

  document.addEventListener("DOMContentLoaded", function () {
    YD.Router.init();
  });
})(window);
