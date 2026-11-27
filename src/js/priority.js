/**
 * YarDars — Smart Priority Engine & Analytics Service
 */
(function (global) {
  const YD = (global.YarDars = global.YarDars || {});

  const PRIORITY_WEIGHTS = {
    high: 28,
    medium: 16,
    low: 6
  };

  const PRIORITY_LABELS = {
    high: { text: "فوری", badge: "badge-danger" },
    medium: { text: "متوسط", badge: "badge-warning" },
    low: { text: "عادی", badge: "badge-primary" }
  };

  const STATUS_LABELS = {
    todo: { text: "در انتظار", badge: "badge-neutral" },
    doing: { text: "در حال انجام", badge: "badge-warning" },
    done: { text: "تکمیل‌شده", badge: "badge-success" }
  };

  function scoreTask(task, course) {
    if (task.status === "done") {
      return { score: 0, band: "low", reasons: ["تکمیل‌شده"] };
    }
    const diff = YD.Jalali.diffDaysFromToday(task.dueDate);
    const reasons = [];

    // 1. Time proximity factor (max 50 pts)
    let timeScore = 8;
    if (diff < 0) {
      timeScore = 50;
      reasons.push("دارای تاخیر در ددلاین");
    } else if (diff === 0) {
      timeScore = 48;
      reasons.push("تحویل امروز");
    } else if (diff === 1) {
      timeScore = 44;
      reasons.push("کمتر از ۲۴ ساعت مانده");
    } else if (diff <= 3) {
      timeScore = 36;
      reasons.push(YD.Jalali.toFaDigits(diff) + " روز تا ددلاین");
    } else if (diff <= 7) {
      timeScore = 24;
      reasons.push("ددلاین این هفته");
    } else {
      timeScore = 10;
    }

    // 2. Priority factor (max 28 pts)
    const pWeight = PRIORITY_WEIGHTS[task.priority] || 14;
    if (task.priority === "high") reasons.push("اولویت فوری");

    // 3. Course credit factor (max 12 pts)
    const credits = course ? Number(course.credits) || 3 : 3;
    const creditScore = Math.min(12, credits * 3);

    // 4. Unfinished subtasks factor (max 10 pts)
    const subs = task.subtasks || [];
    const remainingSubs = subs.filter(function (s) { return !s.done; }).length;
    const subScore = subs.length === 0 ? 5 : Math.min(10, Math.round((remainingSubs / subs.length) * 10));
    if (remainingSubs > 0) {
      reasons.push(YD.Jalali.toFaDigits(remainingSubs) + " زیرکار باقی‌مانده");
    }

    const total = Math.min(99, timeScore + pWeight + creditScore + subScore);
    const band = total >= 70 ? "high" : total >= 45 ? "med" : "low";

    return {
      score: total,
      band: band,
      reasons: reasons.slice(0, 3)
    };
  }

  function getSubtaskProgress(task) {
    const subs = task.subtasks || [];
    if (subs.length === 0) {
      return { total: 0, done: 0, percent: task.status === "done" ? 100 : 0 };
    }
    const done = subs.filter(function (s) { return s.done; }).length;
    return {
      total: subs.length,
      done: done,
      percent: Math.round((done / subs.length) * 100)
    };
  }

  function getDashboardMetrics(state) {
    const courses = state.courses || [];
    const tasks = state.tasks || [];
    const sessions = state.studySessions || [];

    const totalCredits = courses.reduce(function (acc, c) { return acc + (Number(c.credits) || 0); }, 0);
    const doneTasks = tasks.filter(function (t) { return t.status === "done"; });
    const openTasks = tasks.filter(function (t) { return t.status !== "done"; });
    const urgentTasks = openTasks.filter(function (t) {
      return YD.Jalali.diffDaysFromToday(t.dueDate) <= 2 || t.priority === "high";
    });

    const completionRate = tasks.length ? Math.round((doneTasks.length / tasks.length) * 100) : 0;
    const totalStudyMinutes = sessions.reduce(function (acc, s) { return acc + (Number(s.minutes) || 0); }, 0);

    const rankedOpenTasks = openTasks
      .map(function (t) {
        const course = courses.find(function (c) { return c.id === t.courseId; }) || null;
        return {
          task: t,
          course: course,
          priorityInfo: scoreTask(t, course)
        };
      })
      .sort(function (a, b) {
        return b.priorityInfo.score - a.priorityInfo.score;
      });

    const courseStats = courses.map(function (c) {
      const cTasks = tasks.filter(function (t) { return t.courseId === c.id; });
      const cDone = cTasks.filter(function (t) { return t.status === "done"; }).length;
      const cMins = sessions
        .filter(function (s) { return s.courseId === c.id; })
        .reduce(function (acc, s) { return acc + (Number(s.minutes) || 0); }, 0);
      return {
        course: c,
        total: cTasks.length,
        done: cDone,
        percent: cTasks.length ? Math.round((cDone / cTasks.length) * 100) : 0,
        studyMinutes: cMins
      };
    });

    return {
      courseCount: courses.length,
      totalCredits: totalCredits,
      openCount: openTasks.length,
      urgentCount: urgentTasks.length,
      doneCount: doneTasks.length,
      totalTasks: tasks.length,
      completionRate: completionRate,
      totalStudyMinutes: totalStudyMinutes,
      rankedOpenTasks: rankedOpenTasks,
      courseStats: courseStats
    };
  }

  YD.Priority = {
    PRIORITY_LABELS: PRIORITY_LABELS,
    STATUS_LABELS: STATUS_LABELS,
    scoreTask: scoreTask,
    getSubtaskProgress: getSubtaskProgress,
    getDashboardMetrics: getDashboardMetrics
  };
})(window);
