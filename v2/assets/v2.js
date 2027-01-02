(function () {
  // 1. Header scroll state & mobile nav toggle
  const header = document.getElementById("v2Header");
  const menuBtn = document.getElementById("v2MenuBtn");
  const nav = document.getElementById("v2Nav");
  const topBtn = document.getElementById("v2TopBtn");

  function onScroll() {
    const y = window.scrollY || 0;
    if (header && header.classList.contains("v2-header-dark")) {
      header.classList.toggle("is-scrolled", y > 40);
    }
    if (topBtn) {
      topBtn.classList.toggle("visible", y > 480);
    }
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  if (menuBtn && nav) {
    menuBtn.addEventListener("click", function () {
      const open = nav.classList.toggle("open");
      menuBtn.setAttribute("aria-expanded", String(open));
      menuBtn.textContent = open ? "닫기" : "메뉴";
    });
  }
  if (topBtn) {
    topBtn.addEventListener("click", function () {
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  }

  // 2. Main page 3-Axis Service Tabs
  const axisBtns = document.querySelectorAll("[data-axis-tab]");
  const axisCards = document.querySelectorAll("[data-axis-card]");
  if (axisBtns.length && axisCards.length) {
    axisBtns.forEach(function (btn) {
      btn.addEventListener("click", function () {
        const axis = btn.getAttribute("data-axis-tab");
        axisBtns.forEach(function (b) { b.classList.toggle("active", b === btn); });
        axisCards.forEach(function (c) {
          const ok = axis === "all" || c.getAttribute("data-axis-card") === axis;
          c.style.display = ok ? "" : "none";
        });
      });
    });
  }

  // 3. Track Record 4-Axis Filter
  const trBtns = document.querySelectorAll("[data-tr-filter]");
  const trCards = document.querySelectorAll("[data-tr-axis]");
  const trCount = document.getElementById("v2CaseCount");
  if (trBtns.length && trCards.length) {
    trBtns.forEach(function (btn) {
      btn.addEventListener("click", function () {
        const key = btn.getAttribute("data-tr-filter");
        trBtns.forEach(function (b) { b.classList.toggle("active", b === btn); });
        let vis = 0;
        trCards.forEach(function (c) {
          const axes = (c.getAttribute("data-tr-axis") || "").split(",");
          const ok = key === "all" || axes.indexOf(key) !== -1;
          c.style.display = ok ? "" : "none";
          if (ok) vis += 1;
        });
        if (trCount) trCount.textContent = "표시된 사례: " + vis + "건";
      });
    });
  }

  // 4. Blog Single 5-Topic Filter + Search
  const blogBtns = document.querySelectorAll("[data-blog-filter]");
  const blogCards = document.querySelectorAll("[data-blog-topic]");
  const blogSearch = document.getElementById("v2BlogSearch");
  const blogCount = document.getElementById("v2BlogCount");
  let activeBlogTopic = "all";
  function filterBlogs() {
    if (!blogCards.length) return;
    const q = (blogSearch ? blogSearch.value : "").trim().toLowerCase();
    let vis = 0;
    blogCards.forEach(function (card) {
      const tp = card.getAttribute("data-blog-topic") || "";
      const txt = (card.textContent || "").toLowerCase();
      const ok = (activeBlogTopic === "all" || tp === activeBlogTopic) && (!q || txt.indexOf(q) !== -1);
      card.style.display = ok ? "" : "none";
      if (ok) vis += 1;
    });
    if (blogCount) blogCount.textContent = "총 " + vis + "편";
  }
  blogBtns.forEach(function (btn) {
    btn.addEventListener("click", function () {
      activeBlogTopic = btn.getAttribute("data-blog-filter") || "all";
      blogBtns.forEach(function (b) { b.classList.toggle("active", b === btn); });
      filterBlogs();
    });
  });
  if (blogSearch) blogSearch.addEventListener("input", filterBlogs);

  // 5. Accordions (Partners & Service FAQ) + Show More FAQ
  document.querySelectorAll(".v2-acc-btn").forEach(function (btn) {
    btn.addEventListener("click", function () {
      const item = btn.closest(".v2-acc-item");
      if (!item) return;
      const open = item.classList.toggle("open");
      btn.setAttribute("aria-expanded", String(open));
      const ico = btn.querySelector(".v2-acc-ico");
      if (ico) ico.textContent = open ? "－" : "＋";
    });
  });
  const faqMoreBtn = document.getElementById("v2FaqMoreBtn");
  if (faqMoreBtn) {
    faqMoreBtn.addEventListener("click", function () {
      const hidden = document.querySelectorAll(".v2-acc-item.is-hidden-faq");
      hidden.forEach(function (el) { el.classList.remove("is-hidden-faq"); });
      faqMoreBtn.style.display = "none";
    });
  }

  // 6. Consult Form (5 topics + mailto/copy fallback)
  const form = document.getElementById("v2ConsultForm");
  const topicInput = document.getElementById("v2TopicInput");
  document.querySelectorAll("[data-v2-topic]").forEach(function (chip) {
    chip.addEventListener("click", function () {
      document.querySelectorAll("[data-v2-topic]").forEach(function (c) { c.classList.toggle("active", c === chip); });
      if (topicInput) topicInput.value = chip.getAttribute("data-v2-topic") || "";
    });
  });
  if (form) {
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      const name = (document.getElementById("v2Name") || {}).value || "";
      const phone = (document.getElementById("v2Phone") || {}).value || "";
      const org = (document.getElementById("v2Org") || {}).value || "";
      const email = (document.getElementById("v2Email") || {}).value || "";
      const topic = topicInput ? topicInput.value : "";
      const source = (document.getElementById("v2Source") || {}).value || "미선택";
      const memo = (document.getElementById("v2Memo") || {}).value || "";
      const summary = [
        "[TWOLENS 1차 사전검토 신청 (v2)]",
        "이름·직책: " + name,
        "연락처: " + phone,
        "이메일: " + (email || "-"),
        "기관명: " + org,
        "관심 영역: " + topic,
        "유입 경로: " + source,
        "문의 메모: " + memo
      ].join("\n");
      const fb = document.getElementById("v2Feedback");
      const mailto = document.getElementById("v2MailtoBtn");
      const copyBtn = document.getElementById("v2CopyBtn");
      if (mailto) {
        mailto.href = "mailto:lh20261001@gmail.com?subject=" + encodeURIComponent("[TWOLENS 사전검토] " + org + " - " + topic) + "&body=" + encodeURIComponent(summary);
      }
      if (copyBtn) {
        copyBtn.onclick = function () {
          navigator.clipboard.writeText(summary).then(function () { copyBtn.textContent = "복사 완료"; });
        };
      }
      if (fb) fb.classList.add("show");
    });
  }

  // 7. Print Executive Brief
  const printBtn = document.getElementById("v2PrintBtn");
  if (printBtn) printBtn.addEventListener("click", function () { window.print(); });
})();
