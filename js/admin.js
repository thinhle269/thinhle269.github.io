/* ==========================================================================
   No-Code Visual Content Manager for Dr. Vinh Thinh Le's Academic Website
   Saves directly to data/*.json when running `python scripts/serve.py`,
   or downloads JSON files cleanly when hosted statically.
   ========================================================================== */

const adm = {
  liveServer: false,
  profile: null,
  publications: null,
  projects: null
};

function toast(msg) {
  const el = document.getElementById("toast");
  el.textContent = msg;
  el.classList.add("show");
  clearTimeout(toast._t);
  toast._t = setTimeout(() => el.classList.remove("show"), 2600);
}

function esc(s) {
  return String(s || "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

function slugify(str, year) {
  return (String(str || "pub").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 32) || "pub") + "-" + year;
}

function isOwner(name) {
  const s = (name || "").toLowerCase();
  return s.includes("thinh") && (s.includes("le") || s.includes("lê"));
}

async function checkServer() {
  try {
    const res = await fetch("/api/health");
    if (res.ok) {
      adm.liveServer = true;
      const pill = document.getElementById("server-status");
      pill.textContent = "Local Server Connected (Auto-Save Enabled)";
      pill.classList.add("live");
    }
  } catch {
    adm.liveServer = false;
  }
}

async function saveFile(name, data) {
  const res = await fetch(`/api/save/${name}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data, null, 2)
  });
  if (!res.ok) throw new Error("Save failed");
}

function downloadJson(filename, data) {
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

function renderPubList() {
  const q = (document.getElementById("adm-pub-search").value || "").toLowerCase();
  const list = adm.publications.publications || [];
  document.getElementById("adm-pub-count").textContent = list.length;

  const container = document.getElementById("adm-pub-list");
  container.innerHTML = list.map((p, idx) => {
    const hay = `${p.title} ${(p.authors || []).join(" ")} ${p.venue} ${p.year}`.toLowerCase();
    if (q && !hay.includes(q)) return "";
    return `
      <div class="item-row">
        <div>
          <div style="display:flex; gap:6px; flex-wrap:wrap; margin-bottom:4px;">
            <span class="badge badge-subtle">${p.year}</span>
            <span class="badge badge-type">${esc(p.type)}</span>
            ${p.isMainAuthor ? '<span class="badge badge-main">★ Main Author</span>' : '<span class="badge badge-subtle">Co-author</span>'}
            ${p.citations ? `<span class="badge badge-cited">${p.citations} cited</span>` : ""}
          </div>
          <strong>${esc(p.title)}</strong>
          <div style="font-size:0.84rem; color:var(--ink-muted); margin-top:2px;">${esc((p.authors || []).join(", "))} — <em>${esc(p.venue)}</em></div>
        </div>
        <div class="item-row-actions">
          <button type="button" class="btn btn-secondary btn-sm" onclick="editPub(${idx})">Sửa</button>
          <button type="button" class="btn btn-danger btn-sm" onclick="deletePub(${idx})">Xóa</button>
        </div>
      </div>
    `;
  }).join("");
}

window.editPub = function(idx) {
  const p = adm.publications.publications[idx];
  if (!p) return;
  document.getElementById("pub-edit-idx").value = idx;
  document.getElementById("pub-form-heading").textContent = "Chỉnh sửa công bố";
  document.getElementById("pub-cancel-edit").classList.remove("hidden");
  document.getElementById("f-title").value = p.title || "";
  document.getElementById("f-authors").value = (p.authors || []).join(", ");
  document.getElementById("f-venue").value = p.venue || "";
  document.getElementById("f-publisher").value = p.publisher || "";
  document.getElementById("f-year").value = p.year || 2026;
  document.getElementById("f-type").value = p.type || "journal";
  document.getElementById("f-role").value = p.authorRole || (p.isMainAuthor ? "first" : "coauthor");
  document.getElementById("f-main").checked = !!p.isMainAuthor;
  document.getElementById("f-doi").value = p.doi || "";
  document.getElementById("f-citations").value = p.citations || 0;
  document.getElementById("f-tags").value = (p.tags || []).join(", ");
  window.scrollTo({ top: 0, behavior: "smooth" });
};

window.deletePub = function(idx) {
  if (!confirm("Xóa bài báo này khỏi danh sách?")) return;
  adm.publications.publications.splice(idx, 1);
  renderPubList();
  toast("Đã xóa (nhớ bấm Lưu thay đổi)");
};

function resetPubForm() {
  document.getElementById("pub-form").reset();
  document.getElementById("pub-edit-idx").value = "-1";
  document.getElementById("pub-form-heading").textContent = "Thêm công bố mới";
  document.getElementById("pub-cancel-edit").classList.add("hidden");
  document.getElementById("f-year").value = new Date().getFullYear();
  document.getElementById("f-main").checked = true;
}

function renderNewsAndMetrics() {
  const sm = adm.profile.scholarMetrics || {};
  document.getElementById("m-cit").value = sm.citationsAll || 0;
  document.getElementById("m-cit21").value = sm.citationsSince2021 || 0;
  document.getElementById("m-h").value = sm.hIndexAll || 0;
  document.getElementById("m-i10").value = sm.i10IndexAll || 0;

  document.getElementById("adm-news-list").innerHTML = (adm.profile.news || []).map((n, idx) => `
    <div class="item-row">
      <div>
        <span class="badge badge-type">${esc(n.date)}</span>
        <div style="margin-top:4px; font-size:0.9rem;"><strong>EN:</strong> ${esc(n.text.en)}</div>
        <div style="font-size:0.86rem; color:var(--ink-muted);"><strong>VI:</strong> ${esc(n.text.vi)}</div>
      </div>
      <button type="button" class="btn btn-danger btn-sm" onclick="deleteNews(${idx})">Xóa</button>
    </div>
  `).join("");
}

window.deleteNews = function(idx) {
  adm.profile.news.splice(idx, 1);
  renderNewsAndMetrics();
};

function renderProjList() {
  document.getElementById("adm-proj-list").innerHTML = (adm.projects.projects || []).map((p, idx) => `
    <div class="item-row">
      <div>
        <strong>${esc(p.title)}</strong>
        <div style="font-size:0.84rem; color:var(--ink-muted);">${esc(p.period)} · ${esc(p.level.en || p.level)} · ${esc(p.role.en || p.role)}</div>
      </div>
      <button type="button" class="btn btn-danger btn-sm" onclick="deleteProj(${idx})">Xóa</button>
    </div>
  `).join("");
}

window.deleteProj = function(idx) {
  adm.projects.projects.splice(idx, 1);
  renderProjList();
};

function parseBibtex(raw) {
  const entries = [];
  const blocks = raw.split(/@(?=[a-zA-Z]+\s*\{)/).map((b) => b.trim()).filter(Boolean);
  for (const block of blocks) {
    const header = block.match(/^([a-zA-Z]+)\s*\{\s*([^,]+),([\s\S]*)\}\s*$/);
    if (!header) continue;
    const rawType = header[1].toLowerCase();
    const body = header[3];
    const fields = {};
    const rx = /([a-zA-Z0-9_-]+)\s*=\s*(?:\{((?:[^{}]|\{[^{}]*\})*)\}|"([^"]*)"|([0-9]+))/g;
    let m;
    while ((m = rx.exec(body)) !== null) {
      fields[m[1].toLowerCase()] = (m[2] ?? m[3] ?? m[4] ?? "").replace(/\s+/g, " ").replace(/[{}]/g, "").trim();
    }
    if (!fields.title) continue;
    const year = parseInt(fields.year, 10) || new Date().getFullYear();
    const authors = (fields.author || "").split(/\s+and\s+/i).map((a) => {
      if (a.includes(",")) {
        const [last, first] = a.split(",").map((s) => s.trim());
        return `${first} ${last}`.trim();
      }
      return a.trim();
    }).filter(Boolean);
    const isMain = authors.length > 0 && isOwner(authors[0]);
    const type = rawType === "article" ? "journal" : rawType === "inproceedings" ? "conference" : rawType === "incollection" ? "book-chapter" : rawType === "phdthesis" ? "thesis" : "preprint";
    const doi = (fields.doi || "").replace(/^https?:\/\/doi\.org\//i, "");
    entries.push({
      id: slugify(fields.title, year),
      year,
      title: fields.title,
      authors,
      venue: fields.journal || fields.booktitle || fields.school || "Preprint",
      publisher: fields.publisher || "",
      type,
      isMainAuthor: isMain,
      authorRole: authors.length === 1 && isMain ? "sole" : isMain ? "first" : "coauthor",
      doi,
      url: doi ? `https://doi.org/${doi}` : (fields.url || ""),
      scholarUrl: "",
      citations: 0,
      tags: []
    });
  }
  return entries;
}

async function initAdmin() {
  await checkServer();
  const [profile, publications, projects] = await Promise.all([
    fetch("data/profile.json").then((r) => r.json()),
    fetch("data/publications.json").then((r) => r.json()),
    fetch("data/projects.json").then((r) => r.json())
  ]);
  adm.profile = profile;
  adm.publications = publications;
  adm.projects = projects;

  renderPubList();
  renderNewsAndMetrics();
  renderProjList();

  // Tabs
  document.querySelectorAll(".admin-tab").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll(".admin-tab").forEach((b) => b.classList.remove("active"));
      document.querySelectorAll(".admin-panel").forEach((p) => p.classList.remove("active"));
      btn.classList.add("active");
      document.getElementById("panel-" + btn.dataset.tab).classList.add("active");
    });
  });

  // Auto-sync role -> checkbox (First, Sole, or Corresponding = Main Author)
  document.getElementById("f-role").addEventListener("change", (e) => {
    document.getElementById("f-main").checked = ["first_and_corresponding", "first", "corresponding", "sole"].includes(e.target.value);
  });

  // Submit pub form
  document.getElementById("pub-form").addEventListener("submit", (e) => {
    e.preventDefault();
    const idx = parseInt(document.getElementById("pub-edit-idx").value, 10);
    const title = document.getElementById("f-title").value.trim();
    const year = parseInt(document.getElementById("f-year").value, 10);
    const doi = document.getElementById("f-doi").value.trim().replace(/^https?:\/\/doi\.org\//i, "");
    const item = {
      id: idx >= 0 ? adm.publications.publications[idx].id : slugify(title, year),
      year,
      title,
      authors: document.getElementById("f-authors").value.split(",").map((s) => s.trim()).filter(Boolean),
      venue: document.getElementById("f-venue").value.trim(),
      publisher: document.getElementById("f-publisher").value.trim(),
      type: document.getElementById("f-type").value,
      isMainAuthor: document.getElementById("f-main").checked,
      authorRole: document.getElementById("f-role").value,
      doi,
      url: doi ? `https://doi.org/${doi}` : (idx >= 0 ? adm.publications.publications[idx].url : ""),
      scholarUrl: idx >= 0 ? (adm.publications.publications[idx].scholarUrl || "") : "",
      citations: parseInt(document.getElementById("f-citations").value, 10) || 0,
      tags: document.getElementById("f-tags").value.split(",").map((s) => s.trim()).filter(Boolean)
    };
    if (idx >= 0) {
      adm.publications.publications[idx] = item;
    } else {
      adm.publications.publications.unshift(item);
    }
    adm.publications.publications.sort((a, b) => b.year - a.year || Number(b.isMainAuthor) - Number(a.isMainAuthor));
    resetPubForm();
    renderPubList();
    toast("Đã cập nhật danh sách (bấm 'Lưu thay đổi' để ghi file)");
  });

  document.getElementById("pub-cancel-edit").addEventListener("click", resetPubForm);
  document.getElementById("adm-pub-search").addEventListener("input", renderPubList);

  // Import BibTeX
  document.getElementById("import-bibtex-btn").addEventListener("click", () => {
    const raw = document.getElementById("bibtex-input").value.trim();
    const parsed = parseBibtex(raw);
    if (!parsed.length) {
      toast("Không tìm thấy mục BibTeX hợp lệ");
      return;
    }
    const existingTitles = new Set(adm.publications.publications.map((p) => p.title.toLowerCase()));
    let added = 0;
    for (const item of parsed) {
      if (!existingTitles.has(item.title.toLowerCase())) {
        adm.publications.publications.unshift(item);
        added++;
      }
    }
    adm.publications.publications.sort((a, b) => b.year - a.year || Number(b.isMainAuthor) - Number(a.isMainAuthor));
    renderPubList();
    document.getElementById("bibtex-input").value = "";
    toast(`Đã nhập ${added} công trình mới từ BibTeX!`);
  });

  // Add news
  document.getElementById("add-news-btn").addEventListener("click", () => {
    const date = document.getElementById("n-date").value.trim() || String(new Date().getFullYear());
    const en = document.getElementById("n-en").value.trim();
    const vi = document.getElementById("n-vi").value.trim() || en;
    if (!en && !vi) return;
    adm.profile.news.unshift({ date, text: { en: en || vi, vi } });
    document.getElementById("n-en").value = "";
    document.getElementById("n-vi").value = "";
    renderNewsAndMetrics();
    toast("Đã thêm tin mới");
  });

  // Add project
  document.getElementById("add-proj-btn").addEventListener("click", () => {
    const title = document.getElementById("p-title").value.trim();
    if (!title) return;
    adm.projects.projects.unshift({
      id: slugify(title, new Date().getFullYear()),
      title,
      period: document.getElementById("p-period").value.trim(),
      level: { en: document.getElementById("p-level").value.trim(), vi: document.getElementById("p-level").value.trim() },
      role: { en: document.getElementById("p-role").value.trim(), vi: document.getElementById("p-role").value.trim() },
      endDate: "",
      result: { en: document.getElementById("p-result").value.trim(), vi: document.getElementById("p-result").value.trim() }
    });
    document.getElementById("p-title").value = "";
    renderProjList();
    toast("Đã thêm đề tài");
  });

  // Sync metrics inputs before saving
  function syncProfileFields() {
    adm.profile.scholarMetrics = {
      citationsAll: parseInt(document.getElementById("m-cit").value, 10) || 0,
      citationsSince2021: parseInt(document.getElementById("m-cit21").value, 10) || 0,
      hIndexAll: parseInt(document.getElementById("m-h").value, 10) || 0,
      hIndexSince2021: adm.profile.scholarMetrics?.hIndexSince2021 || 0,
      i10IndexAll: parseInt(document.getElementById("m-i10").value, 10) || 0,
      i10IndexSince2021: adm.profile.scholarMetrics?.i10IndexSince2021 || 0
    };
    const today = new Date().toISOString().slice(0, 10);
    adm.profile.lastUpdated = today;
    adm.publications.lastSynced = today;
  }

  document.getElementById("save-all-btn").addEventListener("click", async () => {
    syncProfileFields();
    if (!adm.liveServer) {
      downloadJson("publications.json", adm.publications);
      downloadJson("profile.json", adm.profile);
      downloadJson("projects.json", adm.projects);
      toast("Đang ở chế độ tĩnh — đã tải 3 file JSON về máy!");
      return;
    }
    try {
      await Promise.all([
        saveFile("publications.json", adm.publications),
        saveFile("profile.json", adm.profile),
        saveFile("projects.json", adm.projects)
      ]);
      toast("Đã lưu trực tiếp vào thư mục data/ thành công!");
    } catch {
      toast("Lỗi khi lưu file. Hãy kiểm tra scripts/serve.py.");
    }
  });

  document.getElementById("download-all-btn").addEventListener("click", () => {
    syncProfileFields();
    downloadJson("publications.json", adm.publications);
    downloadJson("profile.json", adm.profile);
    downloadJson("projects.json", adm.projects);
    toast("Đã tải 3 file JSON!");
  });
}

document.addEventListener("DOMContentLoaded", initAdmin);
