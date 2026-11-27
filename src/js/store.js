/**
 * YarDars — Centralized Application Store & Persistence Layer (LocalStorage)
 */
(function (global) {
  const YD = (global.YarDars = global.YarDars || {});
  const STORAGE_KEY = "yardars_app_state_v1";

  let state = null;
  const listeners = [];
  state = loadState();

  function loadState() {
    try {
      const raw = global.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && parsed.user && Array.isArray(parsed.courses) && Array.isArray(parsed.tasks)) {
          if (!Array.isArray(parsed.studySessions)) parsed.studySessions = [];
          return parsed;
        }
      }
    } catch (err) {
      console.warn("Could not read LocalStorage, falling back to seed state.", err);
    }
    const fresh = YD.Seed.createSeedState();
    saveState(fresh);
    return fresh;
  }

  function saveState(nextState) {
    state = nextState || state;
    try {
      global.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (err) {
      console.warn("LocalStorage save failed:", err);
    }
    listeners.forEach(function (fn) {
      try { fn(state); } catch (e) { console.error(e); }
    });
  }

  function uid(prefix) {
    return prefix + "-" + Date.now().toString(36) + "-" + Math.random().toString(36).slice(2, 6);
  }

  YD.Store = {
    subscribe: function (fn) {
      listeners.push(fn);
    },
    getState: function () {
      return state;
    },
    loginDemo: function () {
      state.isAuthenticated = true;
      saveState(state);
    },
    loginCredentials: function (identifier) {
      const clean = String(identifier || "").trim();
      if (!clean) return false;
      state.isAuthenticated = true;
      if (clean !== state.user.studentId && clean !== state.user.email) {
        // Keep friendly demo profile unless explicitly registering new user
      }
      saveState(state);
      return true;
    },
    registerStudent: function (profile) {
      state.user = {
        id: uid("stu"),
        fullName: String(profile.fullName || "").trim() || "دانشجوی جدید",
        studentId: String(profile.studentId || "").trim() || "0412000000",
        major: String(profile.major || "").trim() || "مهندسی کامپیوتر",
        semester: String(profile.semester || "").trim() || "نیم‌سال اول ۱۴۰۵-۱۴۰۶",
        email: String(profile.email || "").trim() || "student@uni.ac.ir"
      };
      state.isAuthenticated = true;
      saveState(state);
    },
    logout: function () {
      state.isAuthenticated = false;
      saveState(state);
    },
    updateProfile: function (patch) {
      state.user = Object.assign({}, state.user, patch);
      saveState(state);
    },

    /* Courses CRUD */
    getCourses: function () {
      return state.courses;
    },
    getCourseById: function (courseId) {
      return state.courses.find(function (c) { return c.id === courseId; }) || null;
    },
    addCourse: function (courseData) {
      const course = {
        id: uid("crs"),
        code: String(courseData.code || "GEN-101").trim(),
        title: String(courseData.title || "").trim(),
        instructor: String(courseData.instructor || "نامشخص").trim(),
        credits: Number(courseData.credits) || 3,
        color: courseData.color || "#4338ca",
        schedule: Array.isArray(courseData.schedule) ? courseData.schedule : []
      };
      state.courses.push(course);
      saveState(state);
      return course;
    },
    updateCourse: function (courseId, patch) {
      state.courses = state.courses.map(function (c) {
        return c.id === courseId ? Object.assign({}, c, patch) : c;
      });
      saveState(state);
    },
    deleteCourse: function (courseId) {
      state.courses = state.courses.filter(function (c) { return c.id !== courseId; });
      state.tasks = state.tasks.filter(function (t) { return t.courseId !== courseId; });
      state.studySessions = state.studySessions.filter(function (s) { return s.courseId !== courseId; });
      saveState(state);
    },

    /* Tasks CRUD */
    getTasks: function () {
      return state.tasks;
    },
    getTaskById: function (taskId) {
      return state.tasks.find(function (t) { return t.id === taskId; }) || null;
    },
    addTask: function (taskData) {
      const task = {
        id: uid("tsk"),
        courseId: taskData.courseId || (state.courses[0] ? state.courses[0].id : ""),
        title: String(taskData.title || "").trim(),
        type: taskData.type || "تمرین",
        priority: taskData.priority || "medium",
        status: taskData.status || "todo",
        dueDate: taskData.dueDate || YD.Jalali.addDaysISO(YD.Jalali.todayISO(), 3),
        description: String(taskData.description || "").trim(),
        subtasks: Array.isArray(taskData.subtasks)
          ? taskData.subtasks.map(function (st) {
              return {
                id: st.id || uid("st"),
                title: String(st.title || "").trim(),
                assignee: String(st.assignee || "خودم").trim() || "خودم",
                done: Boolean(st.done)
              };
            }).filter(function (st) { return st.title.length > 0; })
          : []
      };
      state.tasks.unshift(task);
      saveState(state);
      return task;
    },
    updateTask: function (taskId, patch) {
      state.tasks = state.tasks.map(function (t) {
        return t.id === taskId ? Object.assign({}, t, patch) : t;
      });
      saveState(state);
    },
    setTaskStatus: function (taskId, nextStatus) {
      this.updateTask(taskId, { status: nextStatus });
    },
    toggleSubtask: function (taskId, subtaskId) {
      state.tasks = state.tasks.map(function (t) {
        if (t.id !== taskId) return t;
        const nextSubs = (t.subtasks || []).map(function (s) {
          return s.id === subtaskId ? Object.assign({}, s, { done: !s.done }) : s;
        });
        return Object.assign({}, t, { subtasks: nextSubs });
      });
      saveState(state);
    },
    deleteTask: function (taskId) {
      state.tasks = state.tasks.filter(function (t) { return t.id !== taskId; });
      saveState(state);
    },

    /* Study Sessions */
    addStudySession: function (courseId, taskId, minutes) {
      const session = {
        id: uid("ses"),
        courseId: courseId || (state.courses[0] ? state.courses[0].id : ""),
        taskId: taskId || "",
        minutes: Number(minutes) || 25,
        date: YD.Jalali.todayISO()
      };
      state.studySessions.unshift(session);
      saveState(state);
      return session;
    },

    /* Backup & Reset */
    exportJSON: function () {
      return JSON.stringify(state, null, 2);
    },
    importJSON: function (jsonText) {
      const parsed = JSON.parse(jsonText);
      if (!parsed || !parsed.user || !Array.isArray(parsed.courses) || !Array.isArray(parsed.tasks)) {
        throw new Error("ساختار فایل پشتیبان معتبر نیست.");
      }
      parsed.isAuthenticated = true;
      if (!Array.isArray(parsed.studySessions)) parsed.studySessions = [];
      saveState(parsed);
    },
    resetDemoData: function (keepAuth) {
      const fresh = YD.Seed.createSeedState();
      fresh.isAuthenticated = Boolean(keepAuth);
      saveState(fresh);
    }
  };
})(window);
