# Dr. Vinh Thinh Le — Personal Academic Website

Trang web học thuật cá nhân của **TS. Lê Vĩnh Thịnh (Dr. Vinh Thinh Le)** — Giảng viên & Nhà nghiên cứu, Khoa Công nghệ Thông tin, Trường Đại học Sư phạm Kỹ thuật TP. HCM (HCMUTE).

## Điểm nổi bật
- **Giao diện tương tác 3D hiện đại**:
  - Mạng lưới 3D **Federated Trust & Fog Computing** ở phần Hero (kéo chuột xoay 3D, chuyển đổi cấu trúc *Federated / Fog Torus / Protocol Lattice*).
  - **Bản đồ 3D Công trình & Hướng nghiên cứu**: Toàn bộ 42 bài báo hiển thị trong không gian 3D theo 4 lĩnh vực, lọc nhanh Tác giả chính / Đồng tác giả, rê chuột xem chi tiết và nhấn để nhảy thẳng tới bài báo.
  - Hiệu ứng nghiêng 3D + phản chiếu ánh sáng trên thẻ và mô hình sách bìa cứng 3D.
- **Clip Video Lộ trình Nghiên cứu & Xuất bản (`2011–2026`)**: Video dạng roadmap thuyết minh giọng nữ trầm nhẹ nhàng kèm các mốc bấm chuyển nhanh từng giai đoạn.
- **Không cần sửa HTML/CSS khi cập nhật**: Toàn bộ dữ liệu tách biệt thành 4 file JSON sạch trong thư mục `data/`.
- **Công bố khoa học thông minh**:
  - Đầy đủ **42 công trình** (29 tác giả chính gồm First & Corresponding) từ **Google Scholar + ORCID + OpenAlex + CrossRef**, hiển thị chỉ số xác thực (**407 trích dẫn · h-index 8 · i10-index 8**).
  - Tự động chia theo **Năm (2026 → 2011)** hoặc **Ưu tiên Tác giả chính (Main Author First)**.
  - Bộ lọc nhanh: **Tất cả / ★ Tác giả chính / Đồng tác giả**, theo loại hình, tìm kiếm tức thì, nút **DOI / Code / Scholar** và sao chép **APA / BibTeX** 1 cú click.
- **Song ngữ Anh / Việt** + **Giao diện Sáng / Tối** + **In CV trực tiếp**.
- **Trình quản lý nội dung trực quan (`admin.html`)**: Thêm bài báo, nhập nhanh từ BibTeX, cập nhật chỉ số Scholar, thêm đề tài/tin mới mà không cần biết lập trình.

---

## Gắn tên miền trường `vinhthinhle.fit.hcmute.edu.vn`
- Website hiện chạy miễn phí, có HTTPS công khai tại: **`https://thinhle269.github.io/`**
- Để chạy trực tiếp bằng tên miền trường **`https://vinhthinhle.fit.hcmute.edu.vn`**:
  1. Gửi yêu cầu tới bộ phận IT Khoa CNTT (FIT-HCMUTE) tạo 1 bản ghi DNS:
     - **Type**: `CNAME`
     - **Host / Name**: `vinhthinhle` (tạo thành `vinhthinhle.fit.hcmute.edu.vn`)
     - **Target / Value**: `thinhle269.github.io`
  2. Sau khi IT trỏ DNS xong, vào GitHub **Settings → Pages → Custom domain**, nhập `vinhthinhle.fit.hcmute.edu.vn` → bấm **Save** và tích **Enforce HTTPS**. Website sẽ tự cấp chứng chỉ SSL miễn phí và chạy thẳng tại `https://vinhthinhle.fit.hcmute.edu.vn`!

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
