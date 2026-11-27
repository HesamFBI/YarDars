/**
 * YarDars — Realistic Initial Semester Seed Data
 */
(function (global) {
  const YD = (global.YarDars = global.YarDars || {});

  function createSeedState() {
    const today = YD.Jalali.todayISO();

    const user = {
      id: "stu-01",
      fullName: "حسام عزیززاده",
      studentId: "04121129705029",
      major: "مهندسی کامپیوتر",
      semester: "نیم‌سال اول ۱۴۰۵-۱۴۰۶",
      email: "hesam.azizzadeh@uni.ac.ir"
    };

    const courses = [
      {
        id: "crs-se",
        code: "CE-304",
        title: "مهندسی نرم‌افزار ۱",
        instructor: "دکتر محمدی",
        credits: 3,
        color: "#4338ca",
        schedule: [
          { day: "شنبه", time: "۱۰:۰۰ تا ۱۱:۳۰", room: "کلاس ۲۰۴" },
          { day: "دوشنبه", time: "۱۰:۰۰ تا ۱۱:۳۰", room: "کلاس ۲۰۴" }
        ]
      },
      {
        id: "crs-db",
        code: "CE-302",
        title: "پایگاه داده‌ها",
        instructor: "دکتر کریمی",
        credits: 3,
        color: "#0891b2",
        schedule: [
          { day: "یکشنبه", time: "۰۸:۳۰ تا ۱۰:۰۰", room: "سایت ۳" },
          { day: "سه‌شنبه", time: "۰۸:۳۰ تا ۱۰:۰۰", room: "سایت ۳" }
        ]
      },
      {
        id: "crs-ai",
        code: "CE-401",
        title: "هوش مصنوعی",
        instructor: "دکتر صادقی",
        credits: 3,
        color: "#7c3aed",
        schedule: [
          { day: "شنبه", time: "۱۳:۳۰ تا ۱۵:۰۰", room: "کلاس ۱۰۸" },
          { day: "چهارشنبه", time: "۱۳:۳۰ تا ۱۵:۰۰", room: "کلاس ۱۰۸" }
        ]
      },
      {
        id: "crs-os",
        code: "CE-305",
        title: "سیستم‌های عامل",
        instructor: "دکتر نادری",
        credits: 3,
        color: "#059669",
        schedule: [
          { day: "یکشنبه", time: "۱۳:۳۰ تا ۱۵:۰۰", room: "کلاس ۳۰۱" },
          { day: "سه‌شنبه", time: "۱۳:۳۰ تا ۱۵:۰۰", room: "کلاس ۳۰۱" }
        ]
      },
      {
        id: "crs-net",
        code: "CE-308",
        title: "شبکه‌های کامپیوتری",
        instructor: "مهندس رضایی",
        credits: 2,
        color: "#d97706",
        schedule: [
          { day: "پنج‌شنبه", time: "۱۰:۰۰ تا ۱۲:۰۰", room: "آزمایشگاه شبکه" }
        ]
      }
    ];

    const tasks = [
      {
        id: "tsk-1",
        courseId: "crs-db",
        title: "تحویل تمرین سری سوم: نرمال‌سازی و SQL",
        type: "تمرین",
        priority: "high",
        status: "doing",
        dueDate: YD.Jalali.addDaysISO(today, 1),
        description: "طراحی اسکیمای ۳NF برای سیستم کتابخانه و نوشتن ۸ پرس‌وجوی تودرتو.",
        subtasks: [
          { id: "st-11", title: "رسم نمودار ER نهایی", assignee: "خودم", done: true },
          { id: "st-12", title: "نوشتن دستورات CREATE و JOIN", assignee: "خودم", done: false }
        ]
      },
      {
        id: "tsk-2",
        courseId: "crs-se",
        title: "پروژه تیمی: مستندات و نمونه اولیه (Demo)",
        type: "پروژه گروهی",
        priority: "high",
        status: "doing",
        dueDate: YD.Jalali.addDaysISO(today, 2),
        description: "تکمیل مراحل ۱ تا ۸ مهندسی نرم‌افزار، نمودار معماری، طراحی UI و ثبت در GitHub.",
        subtasks: [
          { id: "st-21", title: "تحلیل نیازمندی‌ها و پرسوناها", assignee: "حسام", done: true },
          { id: "st-22", title: "طراحی معماری و نمودار جریان کاربر", assignee: "سارا", done: true },
          { id: "st-23", title: "پیاده‌سازی دمو و خروجی PDF", assignee: "حسام", done: false }
        ]
      },
      {
        id: "tsk-3",
        courseId: "crs-ai",
        title: "کوییز عملی الگوریتم‌های جستجوی آگاهانه (A-Star)",
        type: "آزمون",
        priority: "medium",
        status: "todo",
        dueDate: YD.Jalali.addDaysISO(today, 4),
        description: "مرور فصل ۳ راسل و نورویک، تحلیل هیوریستیک مجاز و پیاده‌سازی پایتون.",
        subtasks: [
          { id: "st-31", title: "مرور اسلایدهای فصل ۳", assignee: "خودم", done: false },
          { id: "st-32", title: "حل ۳ نمونه سوال امتحانی", assignee: "خودم", done: false }
        ]
      },
      {
        id: "tsk-4",
        courseId: "crs-os",
        title: "گزارش آزمایشگاه زمان‌بندی پردازنده (Round Robin)",
        type: "پروژه",
        priority: "medium",
        status: "todo",
        dueDate: YD.Jalali.addDaysISO(today, 6),
        description: "مقایسه میانگین زمان انتظار الگوریتم‌های FCFS، SJF و RR با نمودار.",
        subtasks: [
          { id: "st-41", title: "شبیه‌ساز صف پردازش‌ها", assignee: "علی", done: true },
          { id: "st-42", title: "تولید جدول مقایسه و گزارش", assignee: "حسام", done: false }
        ]
      },
      {
        id: "tsk-5",
        courseId: "crs-net",
        title: "تحلیل بسته‌های TCP در Wireshark",
        type: "تمرین",
        priority: "low",
        status: "done",
        dueDate: YD.Jalali.addDaysISO(today, -2),
        description: "بررسی دست‌تکانی سه‌مرحله‌ای و پنجره لغزان در فایل pcap نمونه.",
        subtasks: [
          { id: "st-51", title: "فیلتر بسته‌های SYN/ACK", assignee: "خودم", done: true },
          { id: "st-52", title: "آپلود گزارش در LMS", assignee: "خودم", done: true }
        ]
      },
      {
        id: "tsk-6",
        courseId: "crs-se",
        title: "ارائه کلاسی الگوهای معماری لایه‌ای",
        type: "ارائه",
        priority: "low",
        status: "done",
        dueDate: YD.Jalali.addDaysISO(today, -5),
        description: "تهیه اسلاید ۱۲ صفحه‌ای از فصل ۶ کتاب سامرویل و ارائه ۱۵ دقیقه‌ای.",
        subtasks: [
          { id: "st-61", title: "ساخت اسلایدها و مثال عملی", assignee: "حسام", done: true }
        ]
      }
    ];

    const studySessions = [
      { id: "ses-1", courseId: "crs-se", taskId: "tsk-2", minutes: 50, date: YD.Jalali.addDaysISO(today, -1) },
      { id: "ses-2", courseId: "crs-db", taskId: "tsk-1", minutes: 25, date: YD.Jalali.addDaysISO(today, -1) },
      { id: "ses-3", courseId: "crs-ai", taskId: "tsk-3", minutes: 50, date: YD.Jalali.addDaysISO(today, -2) },
      { id: "ses-4", courseId: "crs-net", taskId: "tsk-5", minutes: 25, date: YD.Jalali.addDaysISO(today, -3) }
    ];

    return {
      isAuthenticated: false,
      user: user,
      courses: courses,
      tasks: tasks,
      studySessions: studySessions
    };
  }

  YD.Seed = {
    createSeedState: createSeedState
  };
})(window);
