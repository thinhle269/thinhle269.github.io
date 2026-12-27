# Dr. Vinh Thinh Le — Personal Academic Website

Trang web học thuật cá nhân của **TS. Lê Vĩnh Thịnh (Dr. Vinh Thinh Le)** — Giảng viên & Nhà nghiên cứu, Khoa Công nghệ Thông tin, Trường Đại học Sư phạm Kỹ thuật TP. HCM (HCMUTE).

## Điểm nổi bật
- **Không cần sửa HTML/CSS khi cập nhật**: Toàn bộ dữ liệu tách biệt thành 4 file JSON sạch trong thư mục `data/`.
- **Công bố khoa học thông minh**:
  - Đầy đủ công trình từ **Google Scholar + ORCID + OpenAlex + CrossRef**.
  - Tự động chia theo **Năm (2026 → 2011)** hoặc **Ưu tiên Tác giả chính (Main Author First)**.
  - Bộ lọc nhanh: **Tất cả / ★ Tác giả chính / Đồng tác giả**, theo loại hình (Tạp chí, Hội nghị, Chương sách, Preprint, Luận án, Artifact), tìm kiếm tức thì, sao chép **APA** & **BibTeX** 1 cú click.
- **Song ngữ Anh / Việt** + **Giao diện Sáng / Tối** + **In CV trực tiếp**.
- **Trình quản lý nội dung trực quan (`admin.html`)**: Thêm bài báo, nhập nhanh từ BibTeX, cập nhật chỉ số Scholar, thêm đề tài/tin mới mà không cần biết lập trình.

---

## Cách xem và cập nhật nội dung ở máy cá nhân

1. Mở terminal trong thư mục dự án và chạy:
   ```bash
   python scripts/serve.py
   ```
2. Mở trình duyệt:
   - Trang web chính: `http://127.0.0.1:8080/`
   - Trình quản lý nội dung (thêm bài báo, nhập BibTeX, sửa hồ sơ): `http://127.0.0.1:8080/admin.html`
3. Hoặc đồng bộ tự động công bố mới từ ORCID/OpenAlex (hoặc từ file `.bib` xuất từ Google Scholar):
   ```bash
   python scripts/sync_publications.py
   # Hoặc nhập từ file BibTeX xuất từ Google Scholar:
   python scripts/sync_publications.py --bibtex scholar.bib
   ```
4. Đẩy lên GitHub (`git add . && git commit -m "Update publications" && git push`) → Website tự động cập nhật sau ~30 giây!

---

## Cách Deploy miễn phí (Domain Free)

### Cách 1: GitHub Pages (Khuyên dùng — 100% miễn phí, domain `https://<username>.github.io`)
1. Tạo repository mới trên GitHub tên `<username>.github.io` (Public).
2. Chạy trong thư mục này:
   ```bash
   git remote add origin https://github.com/<username>/<username>.github.io.git
   git branch -M main
   git push -u origin main
   ```
3. Vào **Settings → Pages → Build and deployment → Source: GitHub Actions**.
4. File `.github/workflows/deploy.yml` đã có sẵn — mỗi lần cập nhật & `git push`, web tự động deploy lên `https://<username>.github.io`!

### Cách 2: Cloudflare Pages (`https://thinhle.pages.dev`) hoặc Vercel (`https://thinhle.vercel.app`)
- Kết nối repo GitHub vào Cloudflare Pages / Vercel → chọn **Framework preset: None / Static**, **Output directory: `.`** → Deploy miễn phí ngay lập tức (có HTTPS tự động và hỗ trợ gắn domain riêng `thinhle.fit.hcmute.edu.vn` nếu cần).
