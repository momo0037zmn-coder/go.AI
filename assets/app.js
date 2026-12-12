/* ============================================================
   يام — Yam | app.js
   ============================================================ */
(function () {
  "use strict";

  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

  /* ---------- تذييل السنة ---------- */
  $("#year").textContent = new Date().getFullYear();

  /* ---------- الشريط العلوي ---------- */
  const navbar = $("#navbar");
  const navLinks = $("#navLinks");
  window.addEventListener("scroll", () => {
    navbar.classList.toggle("scrolled", window.scrollY > 12);
  }, { passive: true });
  $("#navToggle").addEventListener("click", () => navLinks.classList.toggle("open"));
  $$("#navLinks a").forEach((a) => a.addEventListener("click", () => navLinks.classList.remove("open")));

  /* ---------- الظهور عند التمرير ---------- */
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("visible"); io.unobserve(e.target); } });
  }, { threshold: 0.12 });
  $$(".reveal").forEach((el) => io.observe(el));

  /* ---------- التنبيهات ---------- */
  const toastEl = $("#toast");
  let toastTimer = null;
  function toast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove("show"), 2800);
  }

  /* ============================================================
     المساعد الذكي (الدردشة)
     ============================================================ */
  const chatMessages = $("#chatMessages");
  const chatText = $("#chatText");
  const initialChatHTML = chatMessages.innerHTML;

  function scrollChat() { chatMessages.scrollTop = chatMessages.scrollHeight; }

  function addMsg(text, who) {
    const wrap = document.createElement("div");
    wrap.className = `msg ${who}`;
    const av = document.createElement("div");
    av.className = "msg-avatar";
    av.textContent = who === "bot" ? "ي" : "أ";
    const bubble = document.createElement("div");
    bubble.className = "msg-bubble";
    bubble.textContent = text;
    wrap.append(av, bubble);
    chatMessages.appendChild(wrap);
    scrollChat();
    return wrap;
  }

  function botReply(text) {
    const typing = document.createElement("div");
    typing.className = "msg bot";
    typing.innerHTML = '<div class="msg-avatar">ي</div><div class="msg-bubble"><span class="typing"><i></i><i></i><i></i></span></div>';
    chatMessages.appendChild(typing);
    scrollChat();
    const delay = 550 + Math.min(text.length * 8, 900);
    setTimeout(() => {
      typing.remove();
      addMsg(text, "bot");
    }, delay);
  }

  function sendChat(text) {
    const t = (text || "").trim();
    if (!t) return;
    addMsg(t, "user");
    chatText.value = "";
    chatText.style.height = "auto";
    const answer = window.YamQuestions.answerFor(t);
    botReply(answer);
  }

  $("#chatForm").addEventListener("submit", (e) => {
    e.preventDefault();
    sendChat(chatText.value);
  });
  chatText.addEventListener("keydown", (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      $("#chatForm").requestSubmit();
    }
  });
  chatText.addEventListener("input", () => {
    chatText.style.height = "auto";
    chatText.style.height = Math.min(chatText.scrollHeight, 130) + "px";
  });
  chatMessages.addEventListener("click", (e) => {
    const chip = e.target.closest(".chip[data-q]");
    if (chip) sendChat(chip.dataset.q);
  });
  $("#chatClear").addEventListener("click", () => {
    chatMessages.innerHTML = initialChatHTML;
    toast("تم مسح المحادثة 🧹");
  });

  /* ============================================================
     الواجبات (يأخذ ويعطي)
     ============================================================ */
  const STORE_KEY = "yam_assignments_v1";
  const SUBJECT_ICONS = {
    "رياضيات": "🔢", "علوم": "🔬", "لغة عربية": "✍️",
    "لغة إنجليزية": "🔤", "دراسات إسلامية": "🕌", "اجتماعيات": "🌍",
  };
  const STATUS_LABEL = { assigned: "مستلمة", submitted: "قيد المراجعة", graded: "مصحّحة" };

  function seedData() {
    const day = 86400000;
    const fmt = (off) => new Date(Date.now() + off * day).toISOString().slice(0, 10);
    return [
      { id: 1, title: "تمارين الفصل الثالث — المعادلات", subject: "رياضيات", due: fmt(2), desc: "حل التمارين من 1 إلى 10 في الكتاب صفحة 45، مع خطوات الحل كاملة.", status: "assigned", answer: "", grade: null, feedback: "" },
      { id: 2, title: "تقرير عن البناء الضوئي", subject: "علوم", due: fmt(5), desc: "تقرير من 300 كلمة يشرح خطوات البناء الضوئي ومكوناته.", status: "assigned", answer: "", grade: null, feedback: "" },
      { id: 3, title: "تلخيص نص «الأمير الصغير»", subject: "لغة عربية", due: fmt(-1), desc: "تلخيص النص في 10 أسطر وتحديد الفكرة الرئيسة.", status: "submitted", answer: "القصة تتحدث عن طيار يلتقي طفلاً من كوكب آخر...", grade: null, feedback: "" },
      { id: 4, title: "اختبار قصير — الماضي البسيط", subject: "لغة إنجليزية", due: fmt(-3), desc: "أجب عن 15 سؤالاً من وحدة Past Simple.", status: "graded", answer: "1. went 2. played 3. watched...", grade: 95, feedback: "ممتاز! أخطأت بسيطة في السؤال 12 فقط." },
    ];
  }

  function loadAssignments() {
    try {
      const raw = localStorage.getItem(STORE_KEY);
      if (raw) return JSON.parse(raw);
    } catch (e) { /* تجاهل */ }
    const seed = seedData();
    saveAssignments(seed);
    return seed;
  }
  function saveAssignments(list) {
    try { localStorage.setItem(STORE_KEY, JSON.stringify(list)); } catch (e) { /* تجاهل */ }
  }

  let assignments = loadAssignments();
  let studentFilter = "all";
  let modalMode = "submit";
  let modalId = null;

  function fmtDate(iso) {
    try {
      return new Intl.DateTimeFormat("ar-SA-u-ca-gregory-nu-latn", { day: "numeric", month: "long" }).format(new Date(iso));
    } catch (e) { return iso; }
  }

  function cardHTML(a, mode) {
    const icon = SUBJECT_ICONS[a.subject] || "📚";
    const st = a.status;
    let actions = "";
    if (mode === "student") {
      if (st === "assigned") {
        actions = `<button class="btn btn-primary btn-xs" data-act="submit" data-id="${a.id}">تسليم الواجب</button>
                   <button class="btn btn-ghost btn-xs" data-act="ask" data-id="${a.id}">اسأل يام 🤖</button>`;
      } else if (st === "submitted") {
        actions = `<span class="a-status st-submitted">⏳ بانتظار التصحيح</span>
                   <button class="btn btn-ghost btn-xs" data-act="ask" data-id="${a.id}">اسأل يام 🤖</button>`;
      } else {
        actions = `<span class="a-grade">الدرجة: ${a.grade}/100</span>
                   <button class="btn btn-ghost btn-xs" data-act="ask" data-id="${a.id}">اسأل يام 🤖</button>`;
      }
    } else { // teacher
      if (st === "assigned") {
        actions = `<span class="a-status st-assigned">لم تُسلّم بعد</span>`;
      } else if (st === "submitted") {
        actions = `<span class="a-status st-submitted">⏳ تسليم وارد</span>
                   <button class="btn btn-primary btn-xs" data-act="grade" data-id="${a.id}">تصحيح ✅</button>`;
      } else {
        actions = `<span class="a-grade">${a.grade}/100</span>
                   <span class="a-status st-graded">معتمدة</span>`;
      }
    }
    const feedback = st === "graded" && a.feedback ? `<p class="a-desc">💬 ${a.feedback}</p>` : "";
    const answerLine = st !== "assigned" && a.answer
      ? `<p class="a-desc">${mode === "student" ? "📤 إجابتي" : "📥 إجابة الطالب"}: ${escapeHTML(a.answer.slice(0, 90))}${a.answer.length > 90 ? "…" : ""}</p>` : "";
    return `
      <article class="assign-card">
        <div class="a-subject">${icon}</div>
        <div class="a-info">
          <h4>${escapeHTML(a.title)}</h4>
          <div class="a-meta">
            <span>📘 ${escapeHTML(a.subject)}</span>
            <span>📅 الموعد: ${fmtDate(a.due)}</span>
            <span class="a-status ${st === "assigned" ? "st-assigned" : st === "submitted" ? "st-submitted" : "st-graded"}">${STATUS_LABEL[st]}</span>
          </div>
          <p class="a-desc">${escapeHTML(a.desc || "")}</p>
          ${answerLine}${feedback}
        </div>
        <div class="a-actions">${actions}</div>
      </article>`;
  }

  function escapeHTML(s) {
    return String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  }

  function renderStudent() {
    const list = assignments.filter((a) => studentFilter === "all" || a.status === studentFilter);
    const el = $("#studentList");
    el.innerHTML = list.length
      ? list.map((a) => cardHTML(a, "student")).join("")
      : `<div class="empty-list"><span>📭</span>لا توجد واجبات بهذه الحالة الآن.</div>`;
  }

  function renderTeacher() {
    const el = $("#teacherList");
    const order = { submitted: 0, assigned: 1, graded: 2 };
    const list = [...assignments].sort((a, b) => order[a.status] - order[b.status]);
    el.innerHTML = list.length
      ? list.map((a) => cardHTML(a, "teacher")).join("")
      : `<div class="empty-list"><span>📭</span>لا توجد واجبات بعد — أنشئ أول واجب 👆</div>`;
  }

  function renderAll() { renderStudent(); renderTeacher(); }

  /* التبويبات */
  $$(".board-tab").forEach((tab) => {
    tab.addEventListener("click", () => {
      $$(".board-tab").forEach((t) => t.classList.remove("active"));
      $$(".board-panel").forEach((p) => p.classList.remove("active"));
      tab.classList.add("active");
      $(`#panel-${tab.dataset.tab}`).classList.add("active");
    });
  });

  /* الفلاتر */
  $("#studentFilters").addEventListener("click", (e) => {
    const chip = e.target.closest(".chip");
    if (!chip) return;
    $$("#studentFilters .chip").forEach((c) => c.classList.remove("active"));
    chip.classList.add("active");
    studentFilter = chip.dataset.filter;
    renderStudent();
  });

  /* إنشاء واجب (المعلّم) */
  $("#assignForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const title = $("#aTitle").value.trim();
    const due = $("#aDue").value;
    if (!title || !due) return;
    assignments.unshift({
      id: Date.now(),
      title,
      subject: $("#aSubject").value,
      due,
      desc: $("#aDesc").value.trim(),
      status: "assigned",
      answer: "",
      grade: null,
      feedback: "",
    });
    saveAssignments(assignments);
    renderAll();
    e.target.reset();
    toast("تم نشر الواجب للطلاب ✅");
  });

  /* نافذة التسليم / التصحيح */
  const modal = $("#submitModal");
  const modalTitle = $("#modalTitle");
  const modalSub = $("#modalSub");
  const submitText = $("#submitText");
  const modalSubmit = $("#modalSubmit");

  function openModal(mode, id) {
    modalMode = mode;
    modalId = id;
    const a = assignments.find((x) => x.id === id);
    if (!a) return;
    const submitLabel = $("#submitLabel");
    const gradeRow = $("#gradeRow");
    if (mode === "submit") {
      modalTitle.textContent = "تسليم الواجب";
      modalSub.textContent = `${a.title} — ${a.subject}`;
      submitText.placeholder = "اكتب إجابتك هنا أو الصق رابط الملف (Google Drive…)";
      submitText.value = "";
      submitLabel.firstChild.textContent = "إجابتك / رابط ملفك";
      modalSubmit.textContent = "تسليم الواجب ✅";
      if (gradeRow) gradeRow.remove();
    } else {
      modalTitle.textContent = "تصحيح الواجب";
      modalSub.textContent = `${a.title} — ${a.subject} ${a.answer ? "• تم استلام الإجابة" : ""}`;
      submitText.placeholder = "ملاحظات التصحيح للطالب…";
      submitText.value = a.feedback || "";
      submitLabel.firstChild.textContent = "ملاحظات التصحيح";
      modalSubmit.textContent = "اعتماد الدرجة 🎉";
      if (gradeRow) {
        $("#gradeInput").value = a.grade != null ? a.grade : 85;
      } else {
        const row = document.createElement("label");
        row.id = "gradeRow";
        row.innerHTML = `الدرجة (0 – 100)<input type="number" id="gradeInput" min="0" max="100" value="${a.grade != null ? a.grade : 85}" />`;
        submitLabel.parentElement.insertBefore(row, submitLabel);
      }
    }
    modal.hidden = false;
    document.body.style.overflow = "hidden";
    setTimeout(() => submitText.focus(), 60);
  }
  function closeModal() {
    modal.hidden = true;
    document.body.style.overflow = "";
  }
  $("#modalClose").addEventListener("click", closeModal);
  $("#modalCancel").addEventListener("click", closeModal);
  modal.addEventListener("click", (e) => { if (e.target === modal) closeModal(); });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape" && !modal.hidden) closeModal(); });

  modalSubmit.addEventListener("click", () => {
    const a = assignments.find((x) => x.id === modalId);
    if (!a) return closeModal();
    if (modalMode === "submit") {
      const text = submitText.value.trim();
      if (!text) return toast("اكتب إجابتك أولًا ✍️");
      a.answer = text;
      a.status = "submitted";
      toast("تم تسليم الواجب — بانتظار التصحيح ⏳");
    } else {
      const g = parseInt($("#gradeInput").value, 10);
      if (isNaN(g) || g < 0 || g > 100) return toast("أدخل درجة صحيحة بين 0 و100");
      a.grade = g;
      a.feedback = submitText.value.trim();
      a.status = "graded";
      toast("تم اعتماد الدرجة 🎉");
    }
    saveAssignments(assignments);
    renderAll();
    closeModal();
  });

  /* أزرار البطاقات */
  function boardClick(e) {
    const btn = e.target.closest("[data-act]");
    if (!btn) return;
    const id = Number(btn.dataset.id);
    const act = btn.dataset.act;
    if (act === "submit") openModal("submit", id);
    else if (act === "grade") openModal("grade", id);
    else if (act === "ask") {
      const a = assignments.find((x) => x.id === id);
      if (!a) return;
      document.getElementById("assistant").scrollIntoView({ behavior: "smooth" });
      setTimeout(() => sendChat(`ساعدني في حل واجب ${a.title} (${a.subject})`), 550);
    }
  }
  $("#studentList").addEventListener("click", boardClick);
  $("#teacherList").addEventListener("click", boardClick);

  /* تاريخ افتراضي للواجب */
  const dueInput = $("#aDue");
  dueInput.min = new Date().toISOString().slice(0, 10);
  dueInput.value = new Date(Date.now() + 3 * 86400000).toISOString().slice(0, 10);

  renderAll();

  /* ============================================================
     مولّد نماذج الاختبارات
     ============================================================ */
  const SUBJECT_NAMES = {
    math: "رياضيات", science: "علوم", arabic: "لغة عربية",
    english: "لغة إنجليزية", islamic: "دراسات إسلامية", social: "اجتماعيات",
  };
  const LEVEL_NAMES = { easy: "مستوى أساسي", medium: "مستوى متوسط", hard: "مستوى متقدم" };
  const TYPE_NAMES = { mcq: "اختيار من متعدد", tf: "صح / خطأ", draw: "رسم", essay: "كتابة (مقالي)", mixed: "أسئلة مختلطة" };

  let currentExam = null;
  let answersShown = false;

  const OPTION_LETTERS = ["أ", "ب", "ج", "د", "هـ"];

  function syncAnsBtn() {
    const btn = $("#btnToggleAns");
    btn.disabled = !currentExam;
    btn.textContent = answersShown ? "🙈 إخفاء الإجابة" : "👁 إظهار الإجابة";
    btn.classList.toggle("btn-primary", answersShown);
    btn.classList.toggle("btn-ghost", !answersShown);
  }

  $("#btnToggleAns").addEventListener("click", () => {
    if (!currentExam) return;
    answersShown = !answersShown;
    syncAnsBtn();
    renderExam();
  });

  $("#examForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const subject = $("#eSubject").value;
    const level = $("#eLevel").value;
    const type = $("#eType").value;
    const count = Math.min(30, Math.max(3, parseInt($("#eCount").value, 10) || 10));
    $("#eCount").value = count;

    const questions = window.YamQuestions.buildExam({ subject, level, count, type });
    currentExam = {
      subject, level, type, count: questions.length, questions,
      title: $("#eTitle").value.trim() || `اختبار ${SUBJECT_NAMES[subject]} — ${LEVEL_NAMES[level]}`,
    };
    answersShown = false;
    renderExam();
    $("#btnPrint").disabled = false;
    syncAnsBtn();
    toast(`تم توليد نموذج من ${questions.length} سؤالاً 🎉`);
    setTimeout(() => $("#examPreview").scrollIntoView({ behavior: "smooth", block: "start" }), 150);
  });

  function renderExam() {
    const ex = currentExam;
    const per = Math.round((100 / ex.count) * 10) / 10;
    const today = new Intl.DateTimeFormat("ar-SA-u-ca-gregory-nu-latn", { year: "numeric", month: "long", day: "numeric" }).format(new Date());

    const qHTML = ex.questions.map((q, i) => {
      let body;
      if (q.type === "tf") {
        body = `<div class="ep-opts">${["صح", "خطأ"].map((lab, j) => {
          const correct = answersShown && j === q.chosen;
          return `<div class="${correct ? "opt-correct" : ""}">☐ ${lab}${correct ? " ✓" : ""}</div>`;
        }).join("")}</div>`;
      } else if (q.type === "draw") {
        body = `
          <div class="ep-draw">
            <div class="draw-bar"><span>✏️ مكان الرسم</span><button type="button" class="draw-clear" title="مسح الرسم">🧹 مسح</button></div>
            <canvas class="draw-canvas" aria-label="منطقة الرسم"></canvas>
          </div>${answersShown ? `<div class="ep-model">💡 نموذج: ${escapeHTML(String(q.answer))}</div>` : ""}`;
      } else if (q.type === "essay") {
        body = `
          <div class="ep-write-wrap">
            <div class="ep-write" contenteditable="true" spellcheck="false" data-ph="اكتب إجابتك هنا…"></div>
          </div>${answersShown ? `<div class="ep-model">💡 نموذج: ${escapeHTML(String(q.answer))}</div>` : ""}`;
      } else {
        body = `<div class="ep-opts">${q.options.map((o, j) => {
          const correct = answersShown && j === q.chosen;
          return `<div class="${correct ? "opt-correct" : ""}">${OPTION_LETTERS[j] || "هـ"}) ${escapeHTML(String(o))}${correct ? " ✓" : ""}</div>`;
        }).join("")}</div>`;
      }
      return `
        <div class="ep-q">
          <div class="q-text"><span class="q-num">${i + 1}.</span> ${escapeHTML(q.text)} <span class="ep-score">${per} درجة</span></div>
          ${body}
        </div>`;
    }).join("");

    const keyHTML = ex.questions.map((q, i) => {
      let ans;
      if (q.type === "mcq") {
        ans = `<span class="ak-ok">✓</span> <strong class="ak-letter">(${OPTION_LETTERS[q.chosen] || "؟"})</strong> ${escapeHTML(String(q.answer))}`;
      } else if (q.type === "draw" || q.type === "essay") {
        ans = `<span class="ak-ok">✓</span> <em>نموذج:</em> ${escapeHTML(String(q.answer))}`;
      } else {
        ans = `<span class="ak-ok">✓</span> ${escapeHTML(String(q.answer))}`;
      }
      return `<div class="ak-item"><strong class="ak-num">${i + 1}.</strong> ${ans}</div>`;
    }).join("");

    $("#examPreview").innerHTML = `
      <div class="exam-paper" id="examPaper">
        <div class="ep-head">
          <h3>${escapeHTML(ex.title)}</h3>
          <p>${SUBJECT_NAMES[ex.subject]} • ${LEVEL_NAMES[ex.level]} • ${TYPE_NAMES[ex.type]} • ${ex.count} أسئلة • الدرجة الكلية: 100</p>
        </div>
        <div class="ep-fields">
          <div class="ep-field">الاسم: ................................</div>
          <div class="ep-field">الصف / الشعبة: ......................</div>
          <div class="ep-field">التاريخ: ${today}</div>
          <div class="ep-field">الدرجة: ......... / 100</div>
        </div>
        ${qHTML}
        <div class="ep-answer-key">
          <h4>🔒 نموذج الإجابات (للمعلّم)</h4>
          <div class="ak-grid">${keyHTML}</div>
        </div>
        <div class="ep-footer">أُنشئ بواسطة يام — منصة ذكاء اصطناعي تعليمية • yam</div>
      </div>`;

    initDrawAreas($("#examPreview"));
  }

  /* ---------- صناديق الرسم التفاعلية داخل النموذج ---------- */
  function initDrawAreas(root) {
    root.querySelectorAll(".ep-draw").forEach((box) => {
      const cv = box.querySelector(".draw-canvas");
      if (!cv) return;
      const w = Math.max(cv.clientWidth || box.clientWidth || 0, 280);
      const h = Math.max(cv.clientHeight || 0, 120) || 130;
      cv.width = w;
      cv.height = h;
      const ctx = cv.getContext && cv.getContext("2d");
      if (!ctx) return;
      ctx.lineWidth = 2.2;
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      ctx.strokeStyle = "#16224a";

      let drawing = false;
      const pos = (e) => {
        const r = cv.getBoundingClientRect();
        const sx = r.width ? cv.width / r.width : 1;
        const sy = r.height ? cv.height / r.height : 1;
        return [(e.clientX - r.left) * sx, (e.clientY - r.top) * sy];
      };
      cv.addEventListener("pointerdown", (e) => {
        drawing = true;
        if (cv.setPointerCapture && e.pointerId != null) { try { cv.setPointerCapture(e.pointerId); } catch (err) { /* تجاهل */ } }
        const [x, y] = pos(e);
        ctx.beginPath();
        ctx.moveTo(x, y);
        e.preventDefault();
      });
      cv.addEventListener("pointermove", (e) => {
        if (!drawing) return;
        const [x, y] = pos(e);
        ctx.lineTo(x, y);
        ctx.stroke();
      });
      const stop = () => { drawing = false; };
      cv.addEventListener("pointerup", stop);
      cv.addEventListener("pointercancel", stop);
      cv.addEventListener("pointerleave", stop);

      const clear = box.querySelector(".draw-clear");
      if (clear) clear.addEventListener("click", () => ctx.clearRect(0, 0, cv.width, cv.height));
    });
  }

  $("#btnPrint").addEventListener("click", () => {
    if (!currentExam) return;
    window.print();
  });

})();
