/**
 * YarDars — SPA Router, Auth Guard, Modal & Toast Manager, and Pomodoro Timer
 */
(function (global) {
  const YD = (global.YarDars = global.YarDars || {});

  function escapeHtml(str) {
    return String(str == null ? "" : str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  /* ==================== Toast Notifications ==================== */
  function toast(message, tone) {
    const root = document.getElementById("toast-root");
    if (!root) return;
    const el = document.createElement("div");
    el.className = "toast " + (tone || "info");
    el.textContent = message;
    root.appendChild(el);
    setTimeout(function () {
      if (el.parentNode) el.parentNode.removeChild(el);
    }, 3200);
  }

  /* ==================== Modal Dialog Manager ==================== */
  function closeModal() {
    const root = document.getElementById("modal-root");
    if (!root) return;
    root.classList.add("hidden");
    root.setAttribute("aria-hidden", "true");
    root.innerHTML = "";
  }

  function openModal(title, bodyHtml, footHtml, onMount) {
    const root = document.getElementById("modal-root");
    if (!root) return;
    root.innerHTML =
      '<div class="modal-card" role="dialog" aria-modal="true">' +
      '  <div class="modal-head">' +
      "    <h2>" + escapeHtml(title) + "</h2>" +
      '    <button type="button" class="btn-icon" data-modal-close title="بستن">✕</button>' +
      "  </div>" +
      '  <div class="modal-body">' + bodyHtml + "</div>" +
      (footHtml ? '<div class="modal-foot">' + footHtml + "</div>" : "") +
      "</div>";

    root.classList.remove("hidden");
    root.setAttribute("aria-hidden", "false");

    root.querySelectorAll("[data-modal-close]").forEach(function (btn) {
      btn.addEventListener("click", closeModal);
    });
    root.onclick = function (e) {
      if (e.target === root) closeModal();
    };
    if (typeof onMount === "function") onMount(root);
  }

  function confirmModal(title, message, onConfirm) {
    openModal(
      title,
      '<p style="color:#475569;font-size:13.5px;line-height:1.7;">' + escapeHtml(message) + "</p>",
      '<button type="button" class="btn btn-secondary" data-modal-close>انصراف</button>' +
        '<button type="button" class="btn btn-danger-soft" id="btn-confirm-ok">تایید و ادامه</button>',
      function (root) {
        const okBtn = root.querySelector("#btn-confirm-ok");
        if (okBtn) {
          okBtn.addEventListener("click", function () {
            closeModal();
            if (typeof onConfirm === "function") onConfirm();
          });
        }
      }
    );
  }

  /* ==================== Persistent Pomodoro Timer ==================== */
  const Timer = {
    presetMinutes: 25,
    remainingSeconds: 25 * 60,
    running: false,
    courseId: "",
    taskId: "",
    intervalId: null,
    onTick: null,

    setPreset: function (mins) {
      this.stopInterval();
      this.running = false;
      this.presetMinutes = mins;
      this.remainingSeconds = mins * 60;
      if (this.onTick) this.onTick();
    },
    setTarget: function (courseId, taskId) {
      this.courseId = courseId || "";
      this.taskId = taskId || "";
    },
    toggle: function () {
      const self = this;
      if (this.running) {
        this.running = false;
        this.stopInterval();
      } else {
        this.running = true;
        this.stopInterval();
        this.intervalId = setInterval(function () {
          if (self.remainingSeconds > 0) {
            self.remainingSeconds -= 1;
            if (self.onTick) self.onTick();
          } else {
            self.completeSession();
          }
        }, 1000);
      }
      if (this.onTick) this.onTick();
    },
    stopInterval: function () {
      if (this.intervalId) {
        clearInterval(this.intervalId);
        this.intervalId = null;
      }
    },
    completeSession: function () {
      this.stopInterval();
      this.running = false;
      const elapsed = Math.max(1, Math.round((this.presetMinutes * 60 - this.remainingSeconds) / 60) || this.presetMinutes);
      const courses = YD.Store.getCourses();
      const targetCourse = this.courseId || (courses[0] ? courses[0].id : "");
      if (targetCourse) {
        YD.Store.addStudySession(targetCourse, this.taskId, elapsed);
        toast("جلسه مطالعه (" + YD.Jalali.toFaDigits(elapsed) + " دقیقه) با موفقیت ثبت شد!", "success");
      }
      this.remainingSeconds = this.presetMinutes * 60;
      if (this.onTick) this.onTick();
      YD.Router.render();
    },
    formatClock: function () {
      const m = Math.floor(this.remainingSeconds / 60);
      const s = this.remainingSeconds % 60;
      return (
        YD.Jalali.toFaDigits(String(m).padStart(2, "0")) +
        ":" +
        YD.Jalali.toFaDigits(String(s).padStart(2, "0"))
      );
    }
  };

  /* ==================== Router & App State ==================== */
  const Router = {
    currentRoute: "dashboard",
    routeParams: {},
    _suppressHash: null,

    _setHashQuietly: function (targetHash) {
      if (global.location.hash !== targetHash) {
        this._suppressHash = targetHash;
        global.location.hash = targetHash;
      }
    },

    parseHash: function () {
      const raw = (global.location.hash || "").replace(/^#\/?/, "").trim();
      if (!raw) return "dashboard";
      const seg = raw.split("?")[0].split("/")[0];
      const allowed = ["login", "dashboard", "courses", "tasks", "schedule", "profile"];
      return allowed.indexOf(seg) !== -1 ? seg : "dashboard";
    },

    navigate: function (route, params) {
      this.routeParams = params || {};
      this.currentRoute = route;
      this._setHashQuietly("#/" + route);
      this.render();
    },

    render: function () {
      const state = YD.Store.getState();
      let route = this.parseHash();

      if (!state.isAuthenticated && route !== "login") {
        route = "login";
        this._setHashQuietly("#/login");
      } else if (state.isAuthenticated && route === "login") {
        route = "dashboard";
        this._setHashQuietly("#/dashboard");
      }

      this.currentRoute = route;
      if (YD.Views && typeof YD.Views.renderRoute === "function") {
        YD.Views.renderRoute(route, this.routeParams);
      }
    },

    init: function () {
      const self = this;
      global.addEventListener("hashchange", function () {
        if (self._suppressHash && global.location.hash === self._suppressHash) {
          self._suppressHash = null;
          return;
        }
        self._suppressHash = null;
        self.render();
      });
      document.addEventListener("keydown", function (e) {
        if (e.key === "Escape") closeModal();
      });
      this.render();
    }
  };

  YD.UI = {
    escapeHtml: escapeHtml,
    toast: toast,
    openModal: openModal,
    closeModal: closeModal,
    confirmModal: confirmModal
  };
  YD.Timer = Timer;
  YD.Router = Router;
})(window);
