/* ==========================================================================
   Dr. Vinh Thinh Le — Academic Website Frontend Engine
   Zero-build static architecture: loads all content dynamically from data/*.json
   ========================================================================== */

const I18N = {
  en: {
    nav_about: "About",
    nav_roadmap: "Roadmap",
    nav_research: "Research",
    nav_publications: "Publications",
    nav_projects: "Projects",
    nav_teaching: "Teaching",
    nav_contact: "Contact",
    cta_publications: "Browse Publications",
    cta_print: "Print CV",
    stat_total: "Total Works",
    stat_main: "Main Author",
    stat_citations: "Scholar Citations",
    stat_hindex: "h-index / i10",
    eyebrow_about: "Academic Profile",
    heading_about: "About & Background",
    heading_bio: "Biography",
    heading_timeline: "Education & Academic Appointments",
    heading_news: "Recent Highlights",
    eyebrow_research: "Focus Areas",
    heading_research: "Research Interests",
    eyebrow_pubs: "Scholarly Output",
    heading_pubs: "Publications",
    mode_by_year: "Group by Year",
    mode_by_role: "Main Author First",
    filter_all: "All Works",
    filter_main: "Main Author",
    filter_coauthor: "Co-author",
    reset_filters: "Reset filters",
    all_years: "All Years",
    search_placeholder: "Search title, author, venue, DOI...",
    eyebrow_projects: "Funded Research & Collaboration",
    heading_projects: "Projects, Books & Research Groups",
    heading_funded_projects: "Research Projects",
    th_title: "Project Title",
    th_period: "Period",
    th_level: "Level",
    th_role: "Role",
    th_result: "Result",
    eyebrow_book: "Monograph / Textbook",
    heading_book: "Published Book",
    eyebrow_groups: "Collaborations",
    heading_groups: "Research Groups",
    eyebrow_teaching: "Education & Mentorship",
    heading_teaching: "Teaching & Supervision",
    heading_supervision: "Thesis & Research Topics for Students",
    cta_supervision: "Inquire about Thesis Supervision",
    eyebrow_contact: "Get in Touch",
    heading_contact: "Contact & Academic Profiles",
    contact_desc: "For research collaboration, peer review invitations, graduate/undergraduate thesis supervision, or academic inquiries, please reach out via institutional email.",
    footer_manage: "Content Manager",
    part_main_author: "Part I — Main Author (First / Sole / Corresponding)",
    part_coauthor: "Part II — Co-authored & Supervised Works",
    role_first_and_corresponding: "★ Main Author (First & Corresponding)",
    role_first: "★ Main Author (First)",
    role_sole: "★ Sole Author",
    role_senior: "Senior / Last Author",
    role_coauthor: "Co-author",
    type_all: "All Types",
    type_journal: "Journal",
    type_conference: "Conference",
    type_book_chapter: "Book Chapter",
    type_preprint: "Preprint",
    type_thesis: "Ph.D. Thesis",
    type_artifact: "Software / Artifact",
    cited_label: "citations",
    showing_works: (n, total) => `Showing ${n} of ${total} works`,
    empty_works: "No publications match your current filters.",
    copied_email: "Email copied to clipboard",
    copied_apa: "APA citation copied",
    copied_bibtex: "BibTeX entry copied",
    contact_email: "Institutional Email",
    contact_office: "Institution & Address",
    contact_ids: "Researcher Identifiers",
    hint_3d_drag: "3D Network · Drag to orbit",
    eyebrow_3d: "Interactive 3D Explorer",
    heading_3d_galaxy: "3D Research & Publication Constellation",
    desc_3d_galaxy: "Drag 360° to orbit, scroll to zoom, hover any node to inspect a paper, and click to jump directly to it below. Larger glowing nodes represent higher citations; emerald-ringed nodes mark Main Author works.",
    legend_main: "Main Author",
    eyebrow_roadmap: "Video Introduction · 2011–2026",
    heading_roadmap: "Research & Publication Roadmap",
    desc_roadmap: "A visual roadmap narrating Dr. Vinh Thinh Le's 15-year academic journey from foundational mobile cloud security and Ph.D. research at CNAM Paris to Zero-Trust Federated Learning and Smart City IoT.",
    badge_voice: "Vietnamese Narration · Soft Warm Voice",
    btn_sync_now: "Sync Now",
    sync_checking: "⟳ Checking Scholar/OpenAlex...",
    sync_up_to_date: "✓ Live Synced",
    sync_found_new: (n) => `✓ Live Synced (+${n} new)`
  },
  vi: {
    nav_about: "Giới thiệu",
    nav_roadmap: "Hành trình",
    nav_research: "Hướng nghiên cứu",
    nav_publications: "Công bố khoa học",
    nav_projects: "Đề tài & Nhóm",
    nav_teaching: "Giảng dạy",
    nav_contact: "Liên hệ",
    cta_publications: "Xem công bố khoa học",
    cta_print: "In hồ sơ CV",
    stat_total: "Tổng công trình",
    stat_main: "Tác giả chính",
    stat_citations: "Trích dẫn Scholar",
    stat_hindex: "h-index / i10",
    eyebrow_about: "Hồ sơ học thuật",
    heading_about: "Giới thiệu & Quá trình công tác",
    heading_bio: "Tiểu sử khoa học",
    heading_timeline: "Đào tạo & Công tác",
    heading_news: "Điểm nhấn gần đây",
    eyebrow_research: "Lĩnh vực chuyên sâu",
    heading_research: "Hướng nghiên cứu chính",
    eyebrow_pubs: "Công trình nghiên cứu",
    heading_pubs: "Danh mục Công bố Khoa học",
    mode_by_year: "Chia theo năm",
    mode_by_role: "Ưu tiên tác giả chính",
    filter_all: "Tất cả",
    filter_main: "Tác giả chính",
    filter_coauthor: "Đồng tác giả",
    reset_filters: "Xóa bộ lọc",
    all_years: "Tất cả các năm",
    search_placeholder: "Tìm tên bài báo, tác giả, tạp chí, DOI...",
    eyebrow_projects: "Nghiên cứu & Hợp tác",
    heading_projects: "Đề tài, Sách & Nhóm nghiên cứu",
    heading_funded_projects: "Đề tài Nghiên cứu Khoa học",
    th_title: "Tên đề tài",
    th_period: "Thời gian",
    th_level: "Cấp đề tài",
    th_role: "Vai trò",
    th_result: "Kết quả",
    eyebrow_book: "Sách chuyên khảo / Giáo trình",
    heading_book: "Sách đã xuất bản",
    eyebrow_groups: "Hợp tác nghiên cứu",
    heading_groups: "Các nhóm nghiên cứu",
    eyebrow_teaching: "Đào tạo & Hướng dẫn",
    heading_teaching: "Giảng dạy & Hướng dẫn Sinh viên",
    heading_supervision: "Định hướng Khóa luận & Nghiên cứu",
    cta_supervision: "Liên hệ hướng dẫn nghiên cứu",
    eyebrow_contact: "Thông tin liên hệ",
    heading_contact: "Liên hệ & Hồ sơ Khoa học",
    contact_desc: "Quý đồng nghiệp, sinh viên và học viên quan tâm đến hợp tác nghiên cứu, phản biện khoa học hoặc hướng dẫn khóa luận/luận văn vui lòng liên hệ qua email công vụ.",
    footer_manage: "Quản lý nội dung",
    part_main_author: "Phần I — Tác giả chính (Tác giả đầu / Duy nhất / Liên hệ)",
    part_coauthor: "Phần II — Đồng tác giả & Hướng dẫn",
    role_first_and_corresponding: "★ Tác giả chính (Đầu & Liên hệ)",
    role_first: "★ Tác giả chính",
    role_sole: "★ Tác giả duy nhất",
    role_senior: "Tác giả cuối / Hướng dẫn",
    role_coauthor: "Đồng tác giả",
    type_all: "Tất cả loại hình",
    type_journal: "Tạp chí",
    type_conference: "Hội nghị",
    type_book_chapter: "Chương sách",
    type_preprint: "Preprint",
    type_thesis: "Luận án TS",
    type_artifact: "Phần mềm / Artifact",
    cited_label: "trích dẫn",
    showing_works: (n, total) => `Đang hiển thị ${n} / ${total} công trình`,
    empty_works: "Không tìm thấy công trình nào khớp với bộ lọc hiện tại.",
    copied_email: "Đã sao chép email",
    copied_apa: "Đã sao chép trích dẫn APA",
    copied_bibtex: "Đã sao chép mã BibTeX",
    contact_email: "Email công vụ",
    contact_office: "Đơn vị & Địa chỉ",
    contact_ids: "Định danh nhà nghiên cứu",
    hint_3d_drag: "Mạng 3D · Kéo chuột để xoay",
    eyebrow_3d: "Khám phá 3D tương tác",
    heading_3d_galaxy: "Bản đồ 3D Công trình & Hướng nghiên cứu",
    desc_3d_galaxy: "Kéo chuột xoay 360°, cuộn để phóng to/thu nhỏ, rê chuột lên từng nút để xem chi tiết và nhấn để nhảy thẳng tới bài báo bên dưới. Nút viền xanh ngọc đánh dấu công trình Tác giả chính.",
    legend_main: "Tác giả chính",
    eyebrow_roadmap: "Video giới thiệu · 2011–2026",
    heading_roadmap: "Lộ trình Nghiên cứu & Xuất bản Khoa học",
    desc_roadmap: "Clip giới thiệu trực quan dạng roadmap kể lại hành trình 15 năm nghiên cứu và công bố khoa học của TS. Lê Vĩnh Thịnh — từ nền tảng bảo mật di động tại CNAM Paris đến Học liên kết Zero-Trust và Đô thị thông minh.",
    badge_voice: "Thuyết minh giọng nữ trầm nhẹ nhàng",
    btn_sync_now: "Đồng bộ ngay",
    sync_checking: "⟳ Đang kiểm tra bài mới...",
    sync_up_to_date: "✓ Đã đồng bộ mới nhất",
    sync_found_new: (n) => `✓ Đã cập nhật (+${n} bài mới)`
  }
};

const ICONS = {
  shield: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="m9 12 2 2 4-4"/></svg>',
  lock: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>',
  network: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="5" r="3"/><circle cx="5" cy="19" r="3"/><circle cx="19" cy="19" r="3"/><path d="M10.4 7.5 6.6 16.5M13.6 7.5l3.8 9M8 19h8"/></svg>',
  cpu: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="4" y="4" width="16" height="16" rx="2"/><rect x="9" y="9" width="6" height="6"/><path d="M9 1v3m6-3v3M9 20v3m6-3v3M20 9h3m-3 6h3M1 9h3M1 15h3"/></svg>',
  external: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/></svg>'
};

const state = {
  lang: localStorage.getItem("site_lang") || "en",
  theme: localStorage.getItem("site_theme") || "light",
  roleFilter: "all",       // all | main | coauthor
  typeFilter: "all",       // all | journal | conference | book-chapter | preprint | thesis | artifact
  yearFilter: "all",
  search: "",
  groupMode: "year",       // year | role
  data: {
    profile: null,
    publications: null,
    projects: null,
    teaching: null
  }
};

function t(key) {
  return (I18N[state.lang] && I18N[state.lang][key]) || I18N.en[key] || key;
}

function pick(val) {
  if (val && typeof val === "object" && !Array.isArray(val)) {
    return val[state.lang] || val.en || Object.values(val)[0] || "";
  }
  return val || "";
}

function escapeHtml(str) {
  return String(str || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function showToast(msg) {
  const el = document.getElementById("toast");
  if (!el) return;
  el.textContent = msg;
  el.classList.add("show");
  clearTimeout(showToast._timer);
  showToast._timer = setTimeout(() => el.classList.remove("show"), 2400);
}

async function copyText(text, successMsg) {
  try {
    await navigator.clipboard.writeText(text);
    showToast(successMsg);
  } catch {
    const ta = document.createElement("textarea");
    ta.value = text;
    document.body.appendChild(ta);
    ta.select();
    document.execCommand("copy");
    ta.remove();
    showToast(successMsg);
  }
}

function applyTheme(theme) {
  state.theme = theme;
  document.documentElement.setAttribute("data-theme", theme);
  localStorage.setItem("site_theme", theme);
}

function applyStaticTranslations() {
  document.documentElement.lang = state.lang;
  const langLabel = document.getElementById("lang-label");
  if (langLabel) langLabel.textContent = state.lang === "en" ? "VI" : "EN";

  document.querySelectorAll("[data-i18n]").forEach((el) => {
    const key = el.getAttribute("data-i18n");
    const val = t(key);
    if (typeof val === "string") el.textContent = val;
  });

  const searchInput = document.getElementById("pub-search");
  if (searchInput) searchInput.placeholder = t("search_placeholder");
}

function renderProfile() {
  const p = state.data.profile;
  if (!p) return;

  const displayName = state.lang === "vi" && p.vietnameseName ? `${p.vietnameseName} (${p.name})` : p.name;
  document.getElementById("nav-name").textContent = state.lang === "vi" && p.vietnameseName ? p.vietnameseName : p.name;
  document.getElementById("hero-name").textContent = displayName;
  document.getElementById("hero-title").textContent = pick(p.title);
  document.getElementById("hero-affiliation").textContent = `${pick(p.faculty)} · vinhthinhle.fit.hcmute.edu.vn`;
  document.getElementById("hero-org").textContent = `${pick(p.department)}, ${pick(p.university)}`;
  document.getElementById("hero-email-text").textContent = p.email;
  document.getElementById("hero-avatar").src = p.avatar;
  document.getElementById("hero-orcid").textContent = p.orcid;
  document.getElementById("hero-orcid").href = `https://orcid.org/${p.orcid}`;
  document.getElementById("last-updated-badge").textContent = `${state.lang === "vi" ? "Cập nhật" : "Updated"} ${p.lastUpdated || "2026"}`;
  document.getElementById("pubs-meta-note").textContent = pick(p.metricsNote);

  // Profile links
  const linksEl = document.getElementById("hero-links");
  linksEl.innerHTML = (p.links || []).map((l) => `
    <a class="profile-pill" href="${escapeHtml(l.url)}" target="_blank" rel="noopener">
      <span>${escapeHtml(l.label)}</span>
      ${ICONS.external}
    </a>
  `).join("");

  // Bio
  const bioArr = pick(p.biography) || [];
  document.getElementById("bio-paragraphs").innerHTML = (Array.isArray(bioArr) ? bioArr : [bioArr])
    .map((para) => `<p>${escapeHtml(para)}</p>`).join("");

  // Timeline
  document.getElementById("timeline-list").innerHTML = (p.timeline || []).map((item) => `
    <div class="timeline-item">
      <div class="timeline-period">${escapeHtml(item.period)}</div>
      <div class="timeline-role">${escapeHtml(pick(item.role))}</div>
      <div class="timeline-inst">${escapeHtml(item.institution)}</div>
      <div class="timeline-detail">${escapeHtml(pick(item.detail))}</div>
    </div>
  `).join("");

  // News
  document.getElementById("news-list").innerHTML = (p.news || []).map((n) => `
    <li class="news-item">
      <span class="news-date">${escapeHtml(n.date)}</span>
      <span>${escapeHtml(pick(n.text))}</span>
    </li>
  `).join("");

  // Research interests
  document.getElementById("interests-grid").innerHTML = (p.researchInterests || []).map((item) => `
    <article class="interest-card">
      <div class="interest-icon">${ICONS[item.icon] || ICONS.shield}</div>
      <h3>${escapeHtml(pick(item.title))}</h3>
      <p>${escapeHtml(pick(item.description))}</p>
    </article>
  `).join("");

  // Contact details
  document.getElementById("contact-details").innerHTML = `
    <div class="contact-row">
      <div>
        <span class="contact-label">${escapeHtml(t("contact_email"))}</span>
        <a href="mailto:${escapeHtml(p.email)}"><strong>${escapeHtml(p.email)}</strong></a>
      </div>
    </div>
    <div class="contact-row">
      <div>
        <span class="contact-label">${escapeHtml(t("contact_office"))}</span>
        <div>${escapeHtml(pick(p.department))}, ${escapeHtml(pick(p.faculty))}<br/>${escapeHtml(pick(p.university))}<br/><small style="color:var(--ink-muted)">${escapeHtml(pick(p.address))}</small></div>
      </div>
    </div>
    <div class="contact-row">
      <div>
        <span class="contact-label">${escapeHtml(t("contact_ids"))}</span>
        <div>
          ORCID: <a href="https://orcid.org/${escapeHtml(p.orcid)}" target="_blank" rel="noopener">${escapeHtml(p.orcid)}</a> ·
          <a href="https://scholar.google.com/citations?hl=en&user=${escapeHtml(p.scholarId)}&view_op=list_works&sortby=pubdate" target="_blank" rel="noopener">Google Scholar</a> ·
          <a href="https://openalex.org/authors/${escapeHtml(p.openAlexId)}" target="_blank" rel="noopener">OpenAlex</a>
        </div>
      </div>
    </div>
  `;

  document.getElementById("footer-copy").textContent =
    `© ${new Date().getFullYear()} ${p.name} · vinhthinhle.fit.hcmute.edu.vn`;
}

function isOwnerName(authorStr) {
  const s = (authorStr || "").toLowerCase();
  return (
    s.includes("thinh") &&
    (s.includes("le") || s.includes("lê"))
  );
}

function formatAuthorsHtml(authors) {
  return (authors || []).map((a) => {
    const safe = escapeHtml(a);
    return isOwnerName(a) ? `<span class="author-self">${safe}</span>` : safe;
  }).join(", ");
}

function formatRoleBadge(pub) {
  if (pub.isMainAuthor) {
    const key = `role_${pub.authorRole || "first"}`;
    return `<span class="badge badge-main">${escapeHtml(t(key))}</span>`;
  }
  if (pub.authorRole === "senior") {
    return `<span class="badge badge-senior">${escapeHtml(t("role_senior"))}</span>`;
  }
  return `<span class="badge badge-subtle">${escapeHtml(t("role_coauthor"))}</span>`;
}

function formatTypeLabel(type) {
  const key = `type_${(type || "journal").replace("-", "_")}`;
  return t(key);
}

function buildApaCitation(pub) {
  const authors = (pub.authors || []).join(", ");
  const doi = pub.doi ? ` https://doi.org/${pub.doi}` : "";
  return `${authors} (${pub.year}). ${pub.title}. ${pub.venue}.${doi}`;
}

function buildBibtex(pub) {
  const entryType =
    pub.type === "journal" ? "article" :
    pub.type === "conference" ? "inproceedings" :
    pub.type === "book-chapter" ? "incollection" :
    pub.type === "thesis" ? "phdthesis" : "misc";
  const venueKey = pub.type === "journal" ? "journal" : "booktitle";
  const authors = (pub.authors || []).join(" and ");
  const key = (pub.id || `le${pub.year}`).replace(/[^a-zA-Z0-9_-]/g, "");
  const lines = [
    `@${entryType}{${key},`,
    `  author  = {${authors}},`,
    `  title   = {${pub.title}},`,
    `  ${venueKey} = {${pub.venue}},`,
    `  year    = {${pub.year}},`
  ];
  if (pub.publisher) lines.push(`  publisher = {${pub.publisher}},`);
  if (pub.doi) lines.push(`  doi     = {${pub.doi}},`);
  lines.push("}");
  return lines.join("\n");
}

function updateStatsAndFilters() {
  const pubs = (state.data.publications && state.data.publications.publications) || [];
  const mainCount = pubs.filter((p) => p.isMainAuthor).length;
  const coauthorCount = pubs.length - mainCount;
  const sm = (state.data.profile && state.data.profile.scholarMetrics) || null;
  const totalCitations = sm ? sm.citationsAll : pubs.reduce((sum, p) => sum + (Number(p.citations) || 0), 0);

  document.getElementById("stat-total").textContent = pubs.length;
  document.getElementById("stat-main").textContent = mainCount;
  document.getElementById("stat-citations").textContent = totalCitations;
  const hEl = document.getElementById("stat-hindex");
  if (hEl) hEl.textContent = sm ? `${sm.hIndexAll} / ${sm.i10IndexAll}` : "--";

  document.getElementById("count-all").textContent = pubs.length;
  document.getElementById("count-main").textContent = mainCount;
  document.getElementById("count-coauthor").textContent = coauthorCount;

  // Years dropdown
  const yearSelect = document.getElementById("pub-year-filter");
  const years = [...new Set(pubs.map((p) => p.year))].sort((a, b) => b - a);
  const prevYear = state.yearFilter;
  yearSelect.innerHTML = `<option value="all">${escapeHtml(t("all_years"))}</option>` +
    years.map((y) => `<option value="${y}">${y}</option>`).join("");
  yearSelect.value = prevYear;

  // Type chips
  const typesOrder = ["all", "journal", "conference", "book-chapter", "preprint", "thesis", "artifact"];
  const typeCounts = {};
  pubs.forEach((p) => { typeCounts[p.type] = (typeCounts[p.type] || 0) + 1; });

  const chipsEl = document.getElementById("type-chips");
  chipsEl.innerHTML = typesOrder
    .filter((tp) => tp === "all" || typeCounts[tp])
    .map((tp) => {
      const count = tp === "all" ? pubs.length : typeCounts[tp];
      const active = state.typeFilter === tp ? "active" : "";
      return `<button type="button" class="type-chip ${active}" data-type="${tp}">${escapeHtml(formatTypeLabel(tp))} (${count})</button>`;
    }).join("");
}

function renderPubCard(pub) {
  const titleHtml = pub.url
    ? `<a href="${escapeHtml(pub.url)}" target="_blank" rel="noopener">${escapeHtml(pub.title)}</a>`
    : escapeHtml(pub.title);

  const citedBadge = pub.citations > 0
    ? `<span class="badge badge-cited">${pub.citations} ${escapeHtml(t("cited_label"))}</span>`
    : "";

  const doiBtn = pub.doi
    ? `<a class="pub-action-btn" href="https://doi.org/${escapeHtml(pub.doi)}" target="_blank" rel="noopener">DOI ↗</a>`
    : (pub.url ? `<a class="pub-action-btn" href="${escapeHtml(pub.url)}" target="_blank" rel="noopener">Link ↗</a>` : "");

  const scholarBtn = pub.scholarUrl
    ? `<a class="pub-action-btn" href="${escapeHtml(pub.scholarUrl)}" target="_blank" rel="noopener">Scholar ↗</a>`
    : "";

  const codeBtn = pub.codeUrl
    ? `<a class="pub-action-btn" href="${escapeHtml(pub.codeUrl)}" target="_blank" rel="noopener">Code ↗</a>`
    : "";

  const tagsHtml = (pub.tags || []).slice(0, 4)
    .map((tg) => `<span class="pub-tag">${escapeHtml(tg)}</span>`).join("");

  return `
    <article class="pub-card ${pub.isMainAuthor ? "is-main" : ""}" data-id="${escapeHtml(pub.id)}">
      <div class="pub-badges">
        ${formatRoleBadge(pub)}
        <span class="badge badge-type">${escapeHtml(formatTypeLabel(pub.type))}</span>
        ${pub.publisher ? `<span class="badge badge-subtle">${escapeHtml(pub.publisher)}</span>` : ""}
        ${citedBadge}
      </div>
      <h4 class="pub-title">${titleHtml}</h4>
      <div class="pub-authors">${formatAuthorsHtml(pub.authors)}</div>
      <div class="pub-venue">${escapeHtml(pub.venue)} <strong>(${pub.year})</strong></div>
      <div class="pub-footer">
        <div class="pub-actions">
          ${doiBtn}
          ${codeBtn}
          ${scholarBtn}
          <button type="button" class="pub-action-btn" data-copy="apa" data-pub-id="${escapeHtml(pub.id)}">APA</button>
          <button type="button" class="pub-action-btn" data-copy="bibtex" data-pub-id="${escapeHtml(pub.id)}">BibTeX</button>
        </div>
        <div class="pub-tags">${tagsHtml}</div>
      </div>
    </article>
  `;
}

function renderYearGrouped(list) {
  const byYear = new Map();
  list.forEach((p) => {
    if (!byYear.has(p.year)) byYear.set(p.year, []);
    byYear.get(p.year).push(p);
  });

  const sortedYears = [...byYear.keys()].sort((a, b) => b - a);
  return sortedYears.map((yr) => {
    const items = byYear.get(yr).sort((a, b) => Number(b.isMainAuthor) - Number(a.isMainAuthor));
    return `
      <div class="year-group">
        <div class="year-header">
          <span class="year-number">${yr}</span>
          <span class="year-count">${items.length}</span>
          <span class="year-line"></span>
        </div>
        <div class="pub-list">
          ${items.map(renderPubCard).join("")}
        </div>
      </div>
    `;
  }).join("");
}

function renderPublications() {
  const allPubs = (state.data.publications && state.data.publications.publications) || [];
  const q = state.search.trim().toLowerCase();

  const filtered = allPubs.filter((pub) => {
    if (state.roleFilter === "main" && !pub.isMainAuthor) return false;
    if (state.roleFilter === "coauthor" && pub.isMainAuthor) return false;
    if (state.typeFilter !== "all" && pub.type !== state.typeFilter) return false;
    if (state.yearFilter !== "all" && String(pub.year) !== String(state.yearFilter)) return false;
    if (q) {
      const hay = [
        pub.title,
        (pub.authors || []).join(" "),
        pub.venue,
        pub.publisher,
        pub.doi,
        String(pub.year),
        (pub.tags || []).join(" ")
      ].join(" ").toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  const summaryEl = document.getElementById("results-summary");
  summaryEl.textContent = I18N[state.lang].showing_works(filtered.length, allPubs.length);

  const hasFilters = state.roleFilter !== "all" || state.typeFilter !== "all" || state.yearFilter !== "all" || q.length > 0;
  document.getElementById("reset-filters-btn").classList.toggle("hidden", !hasFilters);

  const container = document.getElementById("publications-container");
  if (!filtered.length) {
    container.innerHTML = `<div class="empty-state">${escapeHtml(t("empty_works"))}</div>`;
    return;
  }

  if (state.groupMode === "role" && state.roleFilter === "all") {
    const mainList = filtered.filter((p) => p.isMainAuthor);
    const coList = filtered.filter((p) => !p.isMainAuthor);
    let html = "";
    if (mainList.length) {
      html += `<div class="role-section-heading"><span>★ ${escapeHtml(t("part_main_author"))} (${mainList.length})</span></div>`;
      html += renderYearGrouped(mainList);
    }
    if (coList.length) {
      html += `<div class="role-section-heading coauthor-heading"><span>${escapeHtml(t("part_coauthor"))} (${coList.length})</span></div>`;
      html += renderYearGrouped(coList);
    }
    container.innerHTML = html;
  } else {
    container.innerHTML = renderYearGrouped(filtered);
  }
}

function renderProjects() {
  const data = state.data.projects;
  if (!data) return;

  document.getElementById("projects-tbody").innerHTML = (data.projects || []).map((proj, idx) => `
    <tr>
      <td>${idx + 1}</td>
      <td class="proj-title-cell">${escapeHtml(proj.title)}</td>
      <td class="proj-period">${escapeHtml(proj.period)}</td>
      <td>${escapeHtml(pick(proj.level))}</td>
      <td><span class="badge badge-type">${escapeHtml(pick(proj.role))}</span></td>
      <td><span class="badge badge-main">${escapeHtml(pick(proj.result))}</span></td>
    </tr>
  `).join("");

  document.getElementById("books-list").innerHTML = (data.books || []).map((b) => `
    <div class="book-3d-stage">
      <div class="book-3d-cover" aria-hidden="true">
        <span class="book-3d-tag">HCMUTE · MCC</span>
        <span class="book-3d-name">${escapeHtml(b.title)}</span>
        <span class="book-3d-author">${escapeHtml(b.authors || "Dr. Vinh Thinh Le")}</span>
      </div>
      <div>
        <div class="book-title">${escapeHtml(b.title)}</div>
        <div class="book-sub">${escapeHtml(pick(b.subtitle))}</div>
        <div class="book-isbn">ISBN ${escapeHtml(b.isbn)}</div>
      </div>
    </div>
  `).join("");

  document.getElementById("groups-list").innerHTML = (data.researchGroups || []).map((g) => `
    <div class="group-tile">
      <h4>${escapeHtml(g.name)}</h4>
      <p class="group-focus">${escapeHtml(pick(g.focus))}</p>
      <ul class="group-members">
        ${(g.members || []).map((m) => {
          const nameHtml = m.url
            ? `<a href="${escapeHtml(m.url)}" target="_blank" rel="noopener">${escapeHtml(m.name)}</a>`
            : escapeHtml(m.name);
          const aff = m.affiliation ? ` <small style="color:var(--ink-muted)">(${escapeHtml(m.affiliation)})</small>` : "";
          return `<li>• ${nameHtml}${aff}</li>`;
        }).join("")}
      </ul>
    </div>
  `).join("");
}

function renderTeaching() {
  const data = state.data.teaching;
  if (!data) return;

  document.getElementById("teaching-intro").textContent = pick(data.intro);

  document.getElementById("courses-list").innerHTML = (data.courses || []).map((c) => `
    <article class="course-card">
      <div class="course-top">
        <span class="course-code">${escapeHtml(c.code)}</span>
        <span class="badge badge-subtle">${escapeHtml(pick(c.level))}</span>
      </div>
      <h3>${escapeHtml(pick(c.name))}</h3>
      <p>${escapeHtml(pick(c.description))}</p>
    </article>
  `).join("");

  document.getElementById("supervision-list").innerHTML = (data.supervisionTopics || [])
    .map((topic) => `<li>${escapeHtml(pick(topic))}</li>`).join("");
}

function renderAll() {
  applyStaticTranslations();
  renderProfile();
  updateStatsAndFilters();
  renderPublications();
  renderProjects();
  renderTeaching();
  if (window.Academic3D) {
    window.Academic3D.init((state.data.publications && state.data.publications.publications) || []);
  }
}

function bindEvents() {
  document.getElementById("theme-toggle").addEventListener("click", () => {
    applyTheme(state.theme === "light" ? "dark" : "light");
  });

  document.getElementById("lang-toggle").addEventListener("click", () => {
    state.lang = state.lang === "en" ? "vi" : "en";
    localStorage.setItem("site_lang", state.lang);
    renderAll();
  });

  const menuToggle = document.getElementById("menu-toggle");
  const navLinks = document.getElementById("nav-links");
  menuToggle.addEventListener("click", () => navLinks.classList.toggle("open"));
  navLinks.querySelectorAll("a").forEach((a) => {
    a.addEventListener("click", () => navLinks.classList.remove("open"));
  });

  document.getElementById("copy-email-btn").addEventListener("click", () => {
    const email = state.data.profile ? state.data.profile.email : "thinhlv@hcmute.edu.vn";
    copyText(email, t("copied_email"));
  });

  // Authorship role tabs
  document.querySelectorAll(".role-tab").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll(".role-tab").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      state.roleFilter = btn.getAttribute("data-role");
      renderPublications();
    });
  });

  // Group mode toggle
  document.querySelectorAll(".mode-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll(".mode-btn").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      state.groupMode = btn.getAttribute("data-mode");
      renderPublications();
    });
  });

  // Type filter chips (delegated)
  document.getElementById("type-chips").addEventListener("click", (e) => {
    const btn = e.target.closest(".type-chip");
    if (!btn) return;
    state.typeFilter = btn.getAttribute("data-type");
    document.querySelectorAll(".type-chip").forEach((c) => c.classList.remove("active"));
    btn.classList.add("active");
    renderPublications();
  });

  // Year filter
  document.getElementById("pub-year-filter").addEventListener("change", (e) => {
    state.yearFilter = e.target.value;
    renderPublications();
  });

  // Search box
  document.getElementById("pub-search").addEventListener("input", (e) => {
    state.search = e.target.value;
    renderPublications();
  });

  // Reset filters
  document.getElementById("reset-filters-btn").addEventListener("click", () => {
    state.roleFilter = "all";
    state.typeFilter = "all";
    state.yearFilter = "all";
    state.search = "";
    document.getElementById("pub-search").value = "";
    document.getElementById("pub-year-filter").value = "all";
    document.querySelectorAll(".role-tab").forEach((b) => b.classList.toggle("active", b.getAttribute("data-role") === "all"));
    updateStatsAndFilters();
    renderPublications();
  });

  // Copy APA / BibTeX (delegated)
  document.getElementById("publications-container").addEventListener("click", (e) => {
    const btn = e.target.closest("[data-copy]");
    if (!btn) return;
    const mode = btn.getAttribute("data-copy");
    const pubId = btn.getAttribute("data-pub-id");
    const pub = (state.data.publications.publications || []).find((p) => p.id === pubId);
    if (!pub) return;
    if (mode === "apa") copyText(buildApaCitation(pub), t("copied_apa"));
    if (mode === "bibtex") copyText(buildBibtex(pub), t("copied_bibtex"));
  });
}

function formatTime(sec) {
  const s = Math.max(0, Math.floor(sec || 0));
  const m = Math.floor(s / 60);
  const r = s % 60;
  return `${m}:${String(r).padStart(2, "0")}`;
}

async function initRoadmapVideo() {
  const video = document.getElementById("roadmap-video");
  const chaptersEl = document.getElementById("roadmap-chapters");
  if (!video || !chaptersEl) return;

  try {
    const res = await fetch("assets/media/roadmap-chapters.json");
    if (!res.ok) return;
    const data = await res.json();
    const chapters = data.chapters || [];
    chaptersEl.innerHTML = chapters.map((ch, idx) => `
      <button type="button" class="chapter-btn ${idx === 0 ? "active" : ""}" data-start="${ch.start}" data-idx="${idx}">
        <span class="chapter-time">${formatTime(ch.start)}</span>
        <span class="chapter-label">${escapeHtml(ch.short)}</span>
        <span class="chapter-sub">${escapeHtml(ch.title)}</span>
      </button>
    `).join("");

    const btns = [...chaptersEl.querySelectorAll(".chapter-btn")];
    btns.forEach((btn) => {
      btn.addEventListener("click", () => {
        const start = parseFloat(btn.dataset.start) || 0;
        video.currentTime = start;
        video.play().catch(() => {});
      });
    });

    video.addEventListener("timeupdate", () => {
      const ct = video.currentTime;
      let active = 0;
      for (let i = 0; i < chapters.length; i++) {
        if (ct >= chapters[i].start - 0.15) active = i;
      }
      btns.forEach((b, i) => b.classList.toggle("active", i === active));
    });
  } catch {
    // Chapters optional
  }
}

function normTitleKey(str) {
  return String(str || "").toLowerCase().replace(/[^a-z0-9]+/g, "");
}

async function liveSyncFromScholarEcosystem(showFeedback = false) {
  const badge = document.getElementById("live-sync-badge");
  if (badge) badge.textContent = t("sync_checking");

  const authorIds = ["A5080434649", "A5135671190"];
  const pubs = (state.data.publications && state.data.publications.publications) || [];
  const byDoi = new Map(pubs.filter((p) => p.doi).map((p) => [p.doi.toLowerCase(), p]));
  const byTitle = new Map(pubs.map((p) => [normTitleKey(p.title), p]));

  let added = 0;
  let updated = 0;

  try {
    const responses = await Promise.all(
      authorIds.map((id) =>
        fetch(`https://api.openalex.org/works?filter=author.id:${id}&per-page=100&sort=publication_year:desc`)
          .then((r) => (r.ok ? r.json() : { results: [] }))
          .catch(() => ({ results: [] }))
      )
    );

    for (const res of responses) {
      for (const w of res.results || []) {
        const title = (w.title || "").trim();
        if (!title) continue;
        const doi = (w.doi || "").replace(/^https?:\/\/doi\.org\//i, "");
        const doiKey = doi.toLowerCase();
        const tKey = normTitleKey(title);

        let existing = (doiKey && byDoi.get(doiKey)) || byTitle.get(tKey);
        if (!existing && tKey.length > 24) {
          for (const [ek, ep] of byTitle.entries()) {
            if (tKey.startsWith(ek.slice(0, 30)) || ek.startsWith(tKey.slice(0, 30))) {
              existing = ep;
              break;
            }
          }
        }

        if (existing) {
          if ((w.cited_by_count || 0) > (existing.citations || 0)) {
            existing.citations = w.cited_by_count;
            updated++;
          }
          continue;
        }

        const authors = (w.authorships || []).map((a) => a.author && a.author.display_name).filter(Boolean);
        const isMain = authors.length > 0 && isOwnerName(authors[0]);
        const isCorr = (w.authorships || []).some((a) => isOwnerName(a.author && a.author.display_name) && a.is_corresponding);
        const rawType = w.type || "article";
        const ptype =
          rawType === "conference-paper" ? "conference" :
          rawType === "dissertation" ? "thesis" :
          rawType === "preprint" ? "preprint" :
          rawType === "software" ? "artifact" : "journal";
        const year = w.publication_year || new Date().getFullYear();
        const venue = (w.primary_location && w.primary_location.source && w.primary_location.source.display_name) || "";

        const newPub = {
          id: `live-${year}-${tKey.slice(0, 20)}`,
          year,
          title,
          authors,
          venue,
          publisher: "",
          type: ptype,
          isMainAuthor: isMain,
          authorRole: authors.length === 1 && isMain ? "sole" : isMain && isCorr ? "first_and_corresponding" : isMain ? "first" : "coauthor",
          doi,
          url: doi ? `https://doi.org/${doi}` : "",
          scholarUrl: "",
          citations: w.cited_by_count || 0,
          tags: ["Auto-Synced"]
        };

        pubs.push(newPub);
        if (doiKey) byDoi.set(doiKey, newPub);
        byTitle.set(tKey, newPub);
        added++;
      }
    }

    if (added > 0 || updated > 0) {
      pubs.sort((a, b) => b.year - a.year || Number(b.isMainAuthor) - Number(a.isMainAuthor));
      renderAll();
    }

    if (badge) {
      badge.className = "badge badge-main";
      badge.textContent = added > 0 ? I18N[state.lang].sync_found_new(added) : t("sync_up_to_date");
    }
    if (showFeedback) {
      showToast(added > 0 ? I18N[state.lang].sync_found_new(added) : t("sync_up_to_date"));
    }
  } catch {
    if (badge) badge.textContent = "Synced (Cached)";
  }
}

async function init() {
  applyTheme(state.theme);
  bindEvents();
  initRoadmapVideo();

  const syncBtn = document.getElementById("live-sync-btn");
  if (syncBtn) {
    syncBtn.addEventListener("click", () => liveSyncFromScholarEcosystem(true));
  }

  try {
    const [profile, publications, projects, teaching] = await Promise.all([
      fetch("data/profile.json").then((r) => r.json()),
      fetch("data/publications.json").then((r) => r.json()),
      fetch("data/projects.json").then((r) => r.json()),
      fetch("data/teaching.json").then((r) => r.json())
    ]);
    state.data = { profile, publications, projects, teaching };
    renderAll();
    // Dynamically check for newly indexed publications in the background
    liveSyncFromScholarEcosystem(false);
  } catch (err) {
    console.error("Failed to load site data:", err);
    document.getElementById("publications-container").innerHTML =
      `<div class="empty-state">Unable to load JSON data files. Please run via a local web server (<code>python scripts/serve.py</code>) or deployed hosting.</div>`;
  }
}

document.addEventListener("DOMContentLoaded", init);
