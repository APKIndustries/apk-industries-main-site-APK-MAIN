/**
 * APK INDUSTRIES — High-Contrast Studio Frontend Controller
 * Strict textContent DOM rendering + safe inline SVG icons (zero innerHTML injection).
 */
(function () {
  "use strict";

  const cfg = window.APK_CONFIG || { divisions: [], projects: [] };
  let csrfToken = "";
  let currentUser = null;

  function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined && text !== null) node.textContent = String(text);
    return node;
  }

  function makeSvgIcon(pathD) {
    const NS = "http://www.w3.org/2000/svg";
    const svg = document.createElementNS(NS, "svg");
    svg.setAttribute("viewBox", "0 0 24 24");
    svg.setAttribute("fill", "none");
    svg.setAttribute("stroke", "currentColor");
    svg.setAttribute("stroke-width", "1.6");
    svg.setAttribute("stroke-linecap", "round");
    svg.setAttribute("stroke-linejoin", "round");
    const path = document.createElementNS(NS, "path");
    path.setAttribute("d", pathD);
    svg.appendChild(path);
    return svg;
  }

  const DIVISION_ICONS = [
    "M12 3l8 4.5v9L12 21l-8-4.5v-9L12 3zM12 12l8-4.5M12 12v9M12 12L4 7.5",
    "M12 3l2.6 5.6L21 9.5l-4.5 4.3 1.1 6.2L12 17l-5.6 3 1.1-6.2L3 9.5l6.4-.9L12 3z",
    "M3 15l2-5c.5-1.3 1.7-2 3-2h8c1.3 0 2.5.7 3 2l2 5M5 15h14v4h-2v-1H7v1H5v-4z",
    "M4 5h16v11H4V5zm4 14h8m-4-3v3",
    "M9 3v3m6-3v3M9 18v3m6-3v3M3 9h3m12 0h3M3 15h3m12 0h3M7 7h10v10H7V7z",
    "M5 6h14a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2zm5 3.5l5.5 2.5-5.5 2.5v-5z",
  ];

  // ---------- Render Floating Staggered Division Flaps (Bold Title + Normal Text) ----------
  const divGrid = document.getElementById("divisions-grid");
  if (divGrid) {
    cfg.divisions.forEach((d, idx) => {
      const card = el("button", "flap-card");
      card.type = "button";
      const iconBox = el("div", "flap-icon");
      iconBox.appendChild(makeSvgIcon(DIVISION_ICONS[idx % DIVISION_ICONS.length]));
      card.append(
        iconBox,
        el("h3", "flap-title", d.name),
        el("p", "flap-desc", d.summary),
        el("div", "flap-meta", `${d.num} · ${d.tag} →`)
      );
      card.addEventListener("click", () =>
        openDetailModal({
          kicker: `Division ${d.num} · ${d.tag}`,
          title: d.name,
          description: d.detail,
          tags: d.deliverables,
          artClass: "art-obsidian-cobalt",
          divisionName: d.name,
          externalUrl: d.externalUrl,
          externalLabel: d.externalLabel,
        })
      );
      divGrid.appendChild(card);
    });
  }

  // ---------- Render Selected Work ----------
  const workGrid = document.getElementById("work-grid");
  function renderWork(filterKey) {
    if (!workGrid) return;
    workGrid.innerHTML = "";
    cfg.projects.forEach((p) => {
      if (filterKey !== "all" && p.divisionKey !== filterKey) return;
      const card = el("button", `work-card${p.featured && filterKey === "all" ? " featured" : ""}`);
      card.type = "button";
      const vis = el("div", `work-visual ${p.artClass}`);
      const body = el("div", "work-body");
      const kicker = el("div", "work-kicker");
      kicker.append(el("span", "", p.divisionLabel), el("span", "", "↗"));
      body.append(kicker, el("h3", "work-title", p.title), el("p", "work-summary", p.summary));
      card.append(vis, body);
      card.addEventListener("click", () =>
        openDetailModal({
          kicker: p.kicker,
          title: p.title,
          description: p.description,
          tags: p.tags,
          artClass: p.artClass,
          divisionName: p.divisionKey === "cars" ? "APK . Cars" : p.divisionKey === "digital" ? "Interactive Digital Worlds" : "APK Customz",
        })
      );
      workGrid.appendChild(card);
    });
  }
  renderWork("all");

  document.querySelectorAll(".filter-pill").forEach((pill) => {
    pill.addEventListener("click", () => {
      document.querySelectorAll(".filter-pill").forEach((b) => b.setAttribute("aria-pressed", String(b === pill)));
      renderWork(pill.dataset.filter || "all");
    });
  });

  // ---------- Subtle Hero Medallion Parallax ----------
  const medallion = document.getElementById("heroMedallion");
  window.addEventListener(
    "mousemove",
    (e) => {
      if (!medallion) return;
      const x = (e.clientX / Math.max(1, window.innerWidth) - 0.5) * 18;
      const y = (e.clientY / Math.max(1, window.innerHeight) - 0.5) * 12;
      medallion.style.transform = `translate3d(${x}px, ${y}px, 0)`;
    },
    { passive: true }
  );

  // ---------- Detail Modal ----------
  const detailModal = document.getElementById("detail-modal");
  const detailArt = document.getElementById("detail-art");
  const detailKicker = document.getElementById("detail-kicker");
  const detailTitle = document.getElementById("detail-title");
  const detailDesc = document.getElementById("detail-desc");
  const detailTags = document.getElementById("detail-tags");
  const detailExt = document.getElementById("detail-ext-link");
  let selectedBriefDivision = "APK 3D Studio";

  function openDetailModal(info) {
    selectedBriefDivision = info.divisionName || "APK 3D Studio";
    detailArt.className = `modal-art ${info.artClass || "art-obsidian-cobalt"}`;
    detailKicker.textContent = info.kicker;
    detailTitle.textContent = info.title;
    detailDesc.textContent = info.description;
    detailTags.innerHTML = "";
    (info.tags || []).forEach((t) => detailTags.appendChild(el("span", "tag-chip", t)));
    if (info.externalUrl) {
      detailExt.hidden = false;
      detailExt.href = info.externalUrl;
      detailExt.textContent = info.externalLabel || "Open ↗";
    } else {
      detailExt.hidden = true;
    }
    detailModal.hidden = false;
  }
  function closeDetailModal() { detailModal.hidden = true; }
  document.getElementById("detail-close")?.addEventListener("click", closeDetailModal);
  detailModal?.addEventListener("click", (e) => { if (e.target === detailModal) closeDetailModal(); });
  document.getElementById("detail-brief-btn")?.addEventListener("click", () => {
    closeDetailModal();
    openBriefDrawer(selectedBriefDivision);
  });

  // ---------- Project Brief Drawer ----------
  const briefDrawer = document.getElementById("brief-drawer");
  const briefDivision = document.getElementById("brief-division");
  const briefStatus = document.getElementById("brief-status");

  function openBriefDrawer(preselect) {
    if (preselect && briefDivision) briefDivision.value = preselect;
    briefStatus.textContent = "";
    briefDrawer.hidden = false;
  }
  function closeBriefDrawer() { briefDrawer.hidden = true; }

  document.querySelectorAll("[data-open-brief]").forEach((btn) => btn.addEventListener("click", () => openBriefDrawer()));
  document.getElementById("brief-close")?.addEventListener("click", closeBriefDrawer);
  briefDrawer?.addEventListener("click", (e) => { if (e.target === briefDrawer) closeBriefDrawer(); });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      closeDetailModal();
      closeBriefDrawer();
    }
  });

  document.getElementById("brief-form")?.addEventListener("submit", async (e) => {
    e.preventDefault();
    const submitBtn = document.getElementById("brief-submit");
    submitBtn.disabled = true;
    briefStatus.className = "form-status";
    briefStatus.textContent = "Submitting encrypted brief...";
    try {
      const res = await fetch("/api/inquiries", {
        method: "POST",
        credentials: "same-origin",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: document.getElementById("brief-name").value.trim(),
          email: document.getElementById("brief-email").value.trim(),
          company: document.getElementById("brief-company").value.trim(),
          division: document.getElementById("brief-division").value,
          message: document.getElementById("brief-message").value.trim(),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        briefStatus.className = "form-status err";
        briefStatus.textContent = data.error || "Could not submit brief.";
      } else {
        briefStatus.className = "form-status ok";
        briefStatus.textContent = `Brief received! Reference: ${data.inquiry.reference_code}`;
        e.target.reset();
      }
    } catch {
      briefStatus.className = "form-status err";
      briefStatus.textContent = "Network error while submitting brief.";
    } finally {
      submitBtn.disabled = false;
    }
  });

  // ---------- Approved Community Reviews ----------
  async function loadReviews() {
    const stream = document.getElementById("reviews-stream");
    if (!stream) return;
    try {
      const res = await fetch("/api/reviews", { credentials: "same-origin" });
      const data = await res.json();
      const rows = data.reviews || [];
      stream.innerHTML = "";
      if (!rows.length) {
        const empty = el("div", "review-entry");
        empty.appendChild(el("p", "review-comment", "No approved reviews yet."));
        stream.appendChild(empty);
        return;
      }
      rows.forEach((r) => {
        const card = el("article", "review-entry");
        const top = el("div", "review-top");
        const n = Math.max(1, Math.min(5, r.rating || 5));
        top.append(el("span", "review-author", r.author_name), el("span", "review-stars", "★".repeat(n) + "☆".repeat(5 - n)));
        card.append(top, el("p", "review-comment", r.comment));
        stream.appendChild(card);
      });
    } catch {
      stream.textContent = "";
    }
  }
  loadReviews();

  fetch("/api/auth/me", { credentials: "same-origin" })
    .then((r) => r.json())
    .then((data) => {
      const lbl = document.getElementById("nav-auth-label");
      const hint = document.getElementById("rev-signin-hint");
      if (data && data.authenticated && data.user) {
        currentUser = data.user;
        csrfToken = data.csrf_token || "";
        if (lbl) lbl.textContent = currentUser.role === "admin" ? "Admin" : "Portal";
        const rn = document.getElementById("rev-name");
        if (rn && !rn.value) rn.value = currentUser.full_name;
      } else if (hint) {
        hint.hidden = false;
      }
    })
    .catch(() => {});

  document.getElementById("review-form")?.addEventListener("submit", async (e) => {
    e.preventDefault();
    const st = document.getElementById("rev-status");
    if (!currentUser) {
      st.className = "form-status err";
      st.textContent = "Please Log In before posting a review.";
      return;
    }
    st.className = "form-status";
    st.textContent = "Submitting for moderation...";
    try {
      const res = await fetch("/api/reviews", {
        method: "POST",
        credentials: "same-origin",
        headers: { "Content-Type": "application/json", "X-CSRF-Token": csrfToken },
        body: JSON.stringify({
          author_name: document.getElementById("rev-name").value.trim(),
          rating: Number(document.getElementById("rev-rating").value),
          comment: document.getElementById("rev-comment").value.trim(),
        }),
      });
      const data = await res.json();
      st.className = res.ok ? "form-status ok" : "form-status err";
      st.textContent = res.ok ? data.message || "Submitted for approval!" : data.error || "Failed.";
      if (res.ok) document.getElementById("rev-comment").value = "";
    } catch {
      st.className = "form-status err";
      st.textContent = "Network error.";
    }
  });

  // ---------- Mailing List Signup (Image 5 -> POST /api/newsletter) ----------
  document.getElementById("newsletter-form")?.addEventListener("submit", async (e) => {
    e.preventDefault();
    const st = document.getElementById("news-status");
    const btn = document.getElementById("news-submit");
    btn.disabled = true;
    st.className = "form-status";
    st.textContent = "Subscribing...";
    try {
      const res = await fetch("/api/newsletter", {
        method: "POST",
        credentials: "same-origin",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: document.getElementById("news-email").value.trim(),
          consent: document.getElementById("news-consent").checked,
        }),
      });
      const data = await res.json();
      st.className = res.ok ? "form-status ok" : "form-status err";
      st.textContent = data.message || data.error || "Done.";
      if (res.ok) e.target.reset();
    } catch {
      st.className = "form-status err";
      st.textContent = "Network error.";
    } finally {
      btn.disabled = false;
    }
  });

  // ---------- Scroll Reveal, Topbar & Mood Switcher ----------
  const obs = new IntersectionObserver(
    (entries) => entries.forEach((en) => en.isIntersecting && en.target.classList.add("in-view")),
    { threshold: 0.12 }
  );
  document.querySelectorAll(".reveal").forEach((n) => obs.observe(n));

  const topbar = document.getElementById("topbar");
  const progress = document.getElementById("scrollProgress");
  function onScroll() {
    const y = window.scrollY;
    const maxS = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    topbar?.classList.toggle("scrolled", y > 48);
    if (progress) progress.style.transform = `scaleX(${Math.min(1, y / maxS)})`;
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  document.querySelectorAll(".mood-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      window.APKWorld?.setMode(btn.dataset.mood);
      document.querySelectorAll(".mood-btn").forEach((b) => b.classList.toggle("active", b === btn));
    });
  });
})();
