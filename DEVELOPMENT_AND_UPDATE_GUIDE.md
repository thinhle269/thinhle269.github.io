# Development & Update Guide — Dr. Vinh Thinh Le Academic Website

Tài liệu này ghi nhớ toàn bộ kiến trúc, quy trình xây dựng, dữ liệu nguồn, cấu hình deploy và hướng dẫn cập nhật lâu dài cho trang web học thuật của **TS. Lê Vĩnh Thịnh (Dr. Vinh Thinh Le)**.

> **Gợi ý khi cần update nhanh bằng AI (Antigravity)**: Chỉ cần mở workspace `C:\Users\Admin\.gemini\antigravity\scratch\thinhle-academic-site`, nhắc AI *"Đọc `DEVELOPMENT_AND_UPDATE_GUIDE.md` và cập nhật thêm thông tin sau: ..."* rồi dán bài báo/đề tài/môn học mới!

---

## 1. Thông tin triển khai & Định danh chính thức

| Thành phần | Giá trị |
| :--- | :--- |
| **Website chính (Cloudflare Pages · Free HTTPS)** | `https://vinhthinhle-fit-hcmute.pages.dev/` |
| **Trang quản lý nội dung không cần code** | `https://vinhthinhle-fit-hcmute.pages.dev/admin.html` |
| **Mirror GitHub Pages** | `https://thinhle269.github.io/` |
| **Kho mã nguồn GitHub** | `https://github.com/thinhle269/thinhle269.github.io` (nhánh `main`) |
| **Thư mục local** | `C:\Users\Admin\.gemini\antigravity\scratch\thinhle-academic-site` |
| **Tên miền trường mục tiêu** | `vinhthinhle.fit.hcmute.edu.vn` |
| **Google Scholar ID** | `06yen7sAAAAJ` (`https://scholar.google.com/citations?hl=en&user=06yen7sAAAAJ&view_op=list_works&sortby=pubdate`) |
| **ORCID** | `0000-0001-5951-096X` (`https://orcid.org/0000-0001-5951-096X`) |
| **OpenAlex Author IDs** | `A5080434649` (chính) & `A5135671190` (hồ sơ phụ cùng ORCID) |
| **Email công vụ** | `thinhlv@hcmute.edu.vn` |
| **Cloudflare Account** | `Thinhlv@hcmute.edu.vn` · Project `vinhthinhle-fit-hcm-ute` |

---

## 2. Kiến trúc hệ thống (Zero-Build Static + Auto-Sync)

Website không cần Node.js hay bước biên dịch (`npm build`), chạy thuần HTML5 + CSS3 + ES6 JavaScript + JSON dữ liệu tách biệt:

```text
thinhle-academic-site/
├── index.html                        # Trang chủ chính + JSON-LD SEO + 3D UI + Roadmap Video
├── admin.html                        # Trình quản lý nội dung trực quan (thêm bài, nhập BibTeX)
├── robots.txt                        # Khai báo cho Googlebot/Bingbot lập chỉ mục
├── sitemap.xml                       # Sơ đồ trang gửi Google Search Console
├── DEVELOPMENT_AND_UPDATE_GUIDE.md   # Tài liệu ghi nhớ quy trình phát triển & cập nhật (file này)
├── README.md                         # Hướng dẫn tóm tắt
├── css/
│   └── style.css                     # Giao diện Academic Editorial (Light/Dark, 3D tilt, Print CV)
├── js/
│   ├── app.js                        # Render toàn bộ dữ liệu từ data/*.json + bộ lọc + Live Auto-Sync
│   ├── scene3d.js                    # Engine 3D Canvas (Hero Federated Network + 3D Publication Galaxy + 3D Tilt)
│   └── admin.js                      # Logic cho admin.html (CRUD + BibTeX parser + save/download JSON)
├── data/                             # TOÀN BỘ NỘI DUNG — CHỈ CẦN SỬA THƯ MỤC NÀY KHI UPDATE
│   ├── profile.json                  # Hồ sơ, tiểu sử EN/VI, chỉ số Scholar, tin nổi bật, timeline
│   ├── publications.json             # 42 công trình (chia năm, isMainAuthor, DOI, Code, Scholar, citations)
│   ├── projects.json                 # Đề tài NCKH, sách (ISBN 978-632-608-401-4), nhóm nghiên cứu
│   └── teaching.json                 # Học phần giảng dạy & chủ đề hướng dẫn sinh viên
├── assets/
│   ├── images/
│   │   ├── avatar.png                # Chân dung TS. Lê Vĩnh Thịnh
│   │   └── hcmute-fit.png            # Logo Khoa CNTT - HCMUTE
│   └── media/
│       ├── research-roadmap.mp4      # Clip roadmap 29s tiếng Anh, không voice (430 KB)
│       ├── roadmap-poster.jpg        # Ảnh bìa clip roadmap (kiêm ảnh og:image khi chia sẻ)
│       └── roadmap-chapters.json     # 5 mốc thời gian bấm chuyển nhanh (2011-2014 -> 2025-2026)
├── scripts/
│   ├── serve.py                      # Server chạy local (http://127.0.0.1:8080) + API lưu JSON cho admin.html
│   ├── sync_publications.py          # Script đồng bộ đa nguồn (Google Scholar + ORCID + OpenAlex + BibTeX)
│   └── build_roadmap_video.py        # Script Python (Pillow + numpy + imageio-ffmpeg) tạo lại clip roadmap
└── .github/
    └── workflows/
        └── sync-scholar.yml          # GitHub Actions tự động đồng bộ mỗi ngày lúc 02:00 UTC (09:00 giờ VN)
```

---

## 3. Quy trình tự động cập nhật & Deploy

```mermaid
flowchart LR
  A["Google Scholar / ORCID / OpenAlex"] -->|"Hằng ngày 09:00 VN (sync-scholar.yml)"| B["GitHub Repo: thinhle269/thinhle269.github.io (main)"]
  U["Cập nhật thủ công (admin.html / sửa data/*.json / AI)"] --> B
  B -->|"Tự động deploy (~15 giây)"| C["Cloudflare Pages: vinhthinhle-fit-hcm-ute.pages.dev"]
  B -->|"Tự động deploy (~45 giây)"| D["GitHub Pages: thinhle269.github.io"]
  E["Khách truy cập web"] -->|"Live Auto-Sync trong trình duyệt"| A
```

### Luồng vận hành 2 lớp:
1. **Tự động hằng ngày (Backend miễn phí qua GitHub Actions)**:
   - Workflow `.github/workflows/sync-scholar.yml` chạy lúc `02:00 UTC` mỗi ngày (hoặc bấm **Run workflow** trong tab Actions trên GitHub bất cứ lúc nào).
   - Chạy `python scripts/sync_publications.py` → đối chiếu Google Scholar (`06yen7sAAAAJ`), ORCID và OpenAlex (`A5080434649`, `A5135671190`).
   - Nếu có bài mới hoặc trích dẫn tăng → tự commit vào `data/publications.json` và `data/profile.json` → **Cloudflare Pages tự động deploy bản mới sau ~15 giây**.
2. **Tự động tức thì trên trình duyệt (`Live Auto-Sync`)**:
   - Hàm `liveSyncFromScholarEcosystem()` trong `js/app.js` tự gọi OpenAlex API ngay khi tải trang (hoặc khi người dùng nhấn *Sync Now / Đồng bộ ngay*) để hiển thị ngay các bài báo vừa xuất bản trước cả chu kỳ hằng ngày.

---

## 4. Hướng dẫn chi tiết từng loại cập nhật (Update Playbook)

### 4.1. Thêm hoặc sửa bài báo mới
**Cách A — Qua giao diện trực quan (không cần code):**
1. Chạy `python scripts/serve.py` tại thư mục dự án.
2. Mở `http://127.0.0.1:8080/admin.html`.
3. Điền form hoặc dán **BibTeX** từ Google Scholar/IEEE/Springer → bấm **Lưu thay đổi**.
4. Đẩy file `data/publications.json` lên nhánh `main` của GitHub (`git push` hoặc upload trực tiếp trên GitHub web UI) → Cloudflare Pages tự cập nhật.

**Cách B — Sửa trực tiếp `data/publications.json` (cấu trúc 1 bài báo):**
```json
{
  "id": "ten-bai-bao-2027",
  "year": 2027,
  "title": "Exact Title of the Paper",
  "authors": ["Vinh Thinh Le", "Co-author Name"],
  "venue": "Journal or Conference Name, Vol(Issue), pp.",
  "publisher": "IEEE",
  "type": "journal",
  "isMainAuthor": true,
  "authorRole": "first_and_corresponding",
  "doi": "10.1109/...",
  "url": "https://doi.org/10.1109/...",
  "codeUrl": "https://github.com/thinhle269/...",
  "scholarUrl": "https://scholar.google.com/...",
  "citations": 0,
  "tags": ["Federated Learning", "Zero-Trust"]
}
```
- `type`: `"journal"` | `"conference"` | `"book-chapter"` | `"preprint"` | `"thesis"` | `"artifact"`.
- `authorRole`: `"first_and_corresponding"` | `"first"` | `"sole"` | `"senior"` | `"coauthor"`.
- Đặt `"isMainAuthor": true` để bài báo xuất hiện trong tab **★ Main Author** và có viền xanh ngọc nổi bật (cả trong danh sách lẫn trên bản đồ 3D!).

### 4.2. Cập nhật chỉ số Scholar, tiểu sử, tin mới, đề tài hoặc môn học
- **Tiểu sử / Chỉ số Scholar (`citationsAll`, `hIndexAll`, `i10IndexAll`) / Tin mới (`news`)**: sửa `data/profile.json`.
- **Đề tài NCKH / Sách / Nhóm nghiên cứu**: sửa `data/projects.json`.
- **Học phần giảng dạy / Chủ đề khóa luận**: sửa `data/teaching.json`.

### 4.3. Cập nhật lại Clip Roadmap (khi có giai đoạn mới, ví dụ 2027+)
1. Sửa danh sách `SCENES` (nội dung tiếng Anh & các chỉ số KPI) trong `scripts/build_roadmap_video.py`.
2. Chạy:
   ```bash
   python scripts/build_roadmap_video.py
   ```
   (Yêu cầu Python đã cài `pillow`, `numpy`, `imageio-ffmpeg` — đã cài sẵn trên máy).
3. Script tự xuất ra 3 file siêu nhẹ trong `assets/media/`: `research-roadmap.mp4` (~430 KB), `roadmap-poster.jpg`, `roadmap-chapters.json`.
4. Commit & đẩy lên GitHub → Cloudflare Pages tự cập nhật.

### 4.4. Xử lý đẩy Git trực tiếp từ máy (nếu cần `git push` nhanh)
Nếu lệnh `git push` báo lỗi xác thực cũ trên Windows:
```powershell
git credential-manager github login
git push origin main
```

### 4.5. Gắn tên miền trường `vinhthinhle.fit.hcmute.edu.vn`
1. Nhờ IT Khoa CNTT (FIT-HCMUTE) tạo 1 bản ghi DNS:
   - **Type**: `CNAME`
   - **Name / Host**: `vinhthinhle` (→ `vinhthinhle.fit.hcmute.edu.vn`)
   - **Target**: `vinhthinhle-fit-hcm-ute.pages.dev`
2. Vào **Cloudflare Dashboard → Workers & Pages → `vinhthinhle-fit-hcm-ute` → Custom domains → Set up a custom domain**, nhập `vinhthinhle.fit.hcmute.edu.vn` → Cloudflare tự cấp SSL miễn phí.

---

## 5. Chiến lược SEO — Tăng thứ hạng khi tìm kiếm "Thinh", "Thinh Le", "Lê Vĩnh Thịnh"

### Đã tích hợp sẵn kỹ thuật SEO trên website:
- **Title & Meta Description chuẩn học thuật**: bao phủ đầy đủ biến thể tìm kiếm (`Dr. Vinh Thinh Le`, `TS. Lê Vĩnh Thịnh`, `Thinh Le Vinh`, `Thinh Le`, `FIT HCMUTE`, `vinhthinhle.fit.hcmute.edu.vn`).
- **Schema.org JSON-LD (`Person` + `ProfilePage`)**: khai báo `alternateName` gồm mọi biến thể tên (`Thinh`, `Thinh Le`, `Vinh Thinh Le`, `Thinh Le Vinh`, `Lê Vĩnh Thịnh`, `TS. Lê Vĩnh Thịnh`, `Thinh HCMUTE`) và liên kết `sameAs` tới Google Scholar, ORCID, OpenAlex, GitHub, FIT-HCMUTE để Google xây dựng **Thực thể tri thức (Knowledge Graph)**.
- **Open Graph & Twitter Cards**: hiển thị ảnh preview chuyên nghiệp (`roadmap-poster.jpg`) khi chia sẻ lên LinkedIn, Facebook, Zalo, Email.
- **`robots.txt` & `sitemap.xml`**: hướng dẫn Googlebot/Bingbot lập chỉ mục đầy đủ.
- **Nội dung `<noscript>` ngữ nghĩa**: giúp mọi công cụ tìm kiếm đọc trực tiếp hồ sơ và danh sách công trình tiêu biểu ngay cả không chạy JS.

### 4 việc thầy nên làm ngay (chỉ mất 3 phút, tăng mạnh lượt xuất hiện trên Google):
1. **Google Search Console** (quan trọng nhất — giúp Google index trong 24–48 giờ):
   - Vào `https://search.google.com/search-console` → **Add property** → **URL prefix**: `https://vinhthinhle-fit-hcm-ute.pages.dev/`
   - Xác minh bằng thẻ HTML (gửi thẻ `<meta name="google-site-verification" ...>` vào chat để tôi gắn ngay vào `index.html`).
   - Vào mục **Sitemaps** → nộp `sitemap.xml`, và dùng **URL Inspection → Request Indexing** cho trang chủ.
2. **Gắn link trang chủ trên Google Scholar (`06yen7sAAAAJ`)**:
   - Bấm nút **Edit (cây bút)** cạnh tên trên Google Scholar → ô **Homepage** nhập `https://vinhthinhle-fit-hcm-ute.pages.dev/` → Save. (Backlink cực mạnh từ `scholar.google.com`!)
3. **Gắn link trên ORCID (`0000-0001-5951-096X`) & GitHub (`thinhle269`)**:
   - Thêm `https://vinhthinhle-fit-hcm-ute.pages.dev/` vào mục **Websites & social links** của ORCID và mục **Website** của hồ sơ GitHub `thinhle269`.
4. **Gắn link trên trang Khoa CNTT (`fit.hcmute.edu.vn`) / ResearchGate / LinkedIn**:
   - Backlink từ tên miền giáo dục `.edu.vn` giúp từ khóa *"Thinh FIT HCMUTE"*, *"Lê Vĩnh Thịnh"*, *"Thinh Le"* leo thẳng lên Top 1–3 Google!
