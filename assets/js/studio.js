/* BOOTSTRAP STUDIO — bàn dựng trang trực tiếp cho Sổ tay Bootstrap 6.
 *
 * Vì sao tồn tại: cả sổ tay dạy từng thành phần riêng lẻ, nhưng người học dựng trang thật bằng
 * cách GHÉP chúng. Trang studio/* nạp tệp này qua frontmatter `script: studio` (xem build/gen.py,
 * hàm thuoc_trang). Không có bước build, không fetch, không module — mở bằng file:// vẫn chạy.
 *
 * Ba quyết định thiết kế ảnh hưởng tới mọi thứ dưới đây:
 *  1) Khung xem là <iframe> thật, ghi nội dung bằng contentDocument.write(). Dùng srcdoc thì
 *     document của iframe kế thừa gốc "about:blank", mọi đường dẫn relative chết; nên ghi thẳng
 *     kèm <base href> tuyệt đối tới assets/. Tách CSS của sổ tay khỏi trang đang dựng cũng là lý
 *     do chọn iframe: Bootstrap 6 đặt biến trên :root, nhúng inline sẽ nhuộm cả giao diện sổ tay.
 *  2) Trong trang dựng KHÔNG có data-bs-toggle. Bootstrap 6 cần JS cho collapse/dropdown, mà
 *     nạp bundle vào iframe khi mở bằng file:// là rủi ro CORS. Mọi khối vì thế chỉ dùng markup
 *     tĩnh + <details> cho accordion — đúng tinh thần "Bớt JavaScript" của v6.
 *  3) Núm xoay chỉ chỉnh biến ĐÃ ĐỌC THẲNG từ bootstrap.css và ĐÃ ĐO trong iframe: nhóm
 *     --bs-primary-* (hue thương hiệu), --bs-radius-5 + --bs-radius-7 (độ bo — hai bậc thang mà
 *     .btn và .card/.badge thật sự tham chiếu), --bs-spacer + --bs-gutter-x (khoảng cách).
 *     Không có núm "cỡ chữ" vì v6 không còn --bs-font-size-base.
 */
(function () {
  "use strict";

  var the = document.querySelector('script[src*="studio.js"]');
  var AS = new URL("../", the.src).href;            // .../assets/
  var GOC_SITE = new URL("../../", the.src).href;   // gốc site — dùng cho <base>
  var KHO_LUU = "so-tay-studio-v1";

  var TEN_HUE = {
    blue: "Xanh dương", indigo: "Chàm", violet: "Tím", purple: "Tím huệ", pink: "Hồng",
    red: "Đỏ", orange: "Cam", amber: "Hổ phách", yellow: "Vàng", lime: "Chanh",
    green: "Xanh lá", teal: "Mòng két", cyan: "Lơ", gray: "Xám", pewter: "Thiếc", brown: "Nâu"
  };

  /* ── KHO KHỐI ─────────────────────────────────────────────────────────────
     Mỗi khối là một đoạn HTML tự đóng. Tên lớp lấy nguyên từ kho lớp của dist
     (build/kiem_lop.py quét cả tệp .js này) — không có `card-title`/`card-text`
     vì v6 đã bỏ, không có `lead`/`display-3`, chữ mờ dùng `.fg-secondary`. */
  var KHOI = [
    {
      id: "navbar", nhom: "Đầu trang", ten: "Thanh điều hướng", mo_ta: "Brand + link + nút, không cần JS",
      html: '<header class="border-bottom bg-body position-sticky top-0">\n' +
            '  <nav class="container d-flex align-items-center py-3 gap-4">\n' +
            '    <a class="d-flex align-items-center gap-2 fw-bold text-decoration-none fg-body" href="#">\n' +
            '      <span class="badge theme-primary">N</span> Nova\n' +
            '    </a>\n' +
            '    <div class="d-none lg:d-flex gap-4 ms-auto">\n' +
            '      <a class="text-decoration-none fg-secondary" href="#">Sản phẩm</a>\n' +
            '      <a class="text-decoration-none fg-secondary" href="#">Bảng giá</a>\n' +
            '      <a class="text-decoration-none fg-secondary" href="#">Tài liệu</a>\n' +
            '    </div>\n' +
            '    <a class="btn btn-outline btn-sm ms-auto lg:ms-0" href="#">Đăng nhập</a>\n' +
            '    <a class="btn btn-solid theme-primary btn-sm" href="#">Dùng thử</a>\n' +
            '  </nav>\n' +
            '</header>'
    },
    {
      id: "hero-split", nhom: "Đầu trang", ten: "Hero hai cột", mo_ta: "Tiêu đề lớn, nút đôi, ảnh gradient",
      html: '<section class="py-8 py-10 bg-subtle-primary">\n' +
            '  <div class="container row gy-8 gx-8 align-items-center">\n' +
            '    <div class="col-12 lg:col-6">\n' +
            '      <span class="badge badge-subtle theme-secondary mb-4">Ra mắt bản 6.0</span>\n' +
            '      <h1 class="text-5xl text-balance fw-bold mb-4">Bàn làm việc của cả đội, gọn trong một cửa sổ</h1>\n' +
            '      <p class="fs-lg lh-lg fg-secondary mb-5 text-pretty">Nova gom task, tài liệu và chat vào cùng một luồng. Không còn phải đoán việc của ai đang ở đâu.</p>\n' +
            '      <div class="d-flex flex-wrap gap-3 mb-5">\n' +
            '        <a class="btn btn-solid theme-primary btn-lg" href="#">Bắt đầu miễn phí</a>\n' +
            '        <a class="btn btn-outline theme-secondary btn-lg" href="#">Xem demo</a>\n' +
            '      </div>\n' +
            '      <div class="d-flex align-items-center gap-3">\n' +
            '        <div class="avatar-stack">\n' +
            '          <span class="avatar avatar-sm badge theme-primary">MH</span>\n' +
            '          <span class="avatar avatar-sm badge theme-secondary">TL</span>\n' +
            '          <span class="avatar avatar-sm badge theme-accent">DQ</span>\n' +
            '        </div>\n' +
            '        <span class="small fg-secondary">Hơn 12.000 đội đang dùng</span>\n' +
            '      </div>\n' +
            '    </div>\n' +
            '    <div class="col-12 lg:col-6">\n' +
            '      <img class="rounded-4 shadow-lg w-100" src="anh/studio-aurora.svg" alt="Giao diện bàn làm việc" width="1200" height="800" loading="lazy">\n' +
            '    </div>\n' +
            '  </div>\n' +
            '</section>'
    },
    {
      id: "hero-center", nhom: "Đầu trang", ten: "Hero giữa trang", mo_ta: "Dòng chạy chữ, nền ngược",
      html: '<section class="py-10 text-center theme-inverse bg-inverse">\n' +
            '  <div class="container">\n' +
            '    <h1 class="text-6xl fw-bolder mb-4 text-balance">Đơn giản đến mức đáng ngờ</h1>\n' +
            '    <p class="fs-xl lh-lg opacity-75 mb-6 mx-auto text-pretty" style="max-width:44rem">Một file, không đăng ký, không hướng dẫn sử dụng. Mở lên là viết được ngay.</p>\n' +
            '    <div class="d-flex justify-content-center flex-wrap gap-3">\n' +
            '      <a class="btn btn-solid theme-contrast btn-lg" href="#">Tải về</a>\n' +
            '      <a class="btn btn-text fg-inverse btn-lg" href="#">Đọc câu chuyện →</a>\n' +
            '    </div>\n' +
            '  </div>\n' +
            '</section>'
    },
    {
      id: "logos", nhom: "Đầu trang", ten: "Dải đối tác", mo_ta: "Hàng chữ mờ, thế chỗ logo",
      html: '<section class="py-6 border-bottom">\n' +
            '  <div class="container text-center">\n' +
            '    <p class="small text-uppercase fg-secondary mb-4">Được tin dùng bởi</p>\n' +
            '    <div class="d-flex flex-wrap justify-content-center gap-8 opacity-50 fw-bold fs-xl">\n' +
            '      <span>Northwind</span><span>Acme</span><span>Contoso</span><span>Fabrikam</span><span>Tailspin</span>\n' +
            '    </div>\n' +
            '  </div>\n' +
            '</section>'
    },
    {
      id: "features", nhom: "Nội dung", ten: "Lưới tính năng", mo_ta: "Sáu thẻ, mỗi thẻ một icon",
      html: '<section class="py-8 py-10">\n' +
            '  <div class="container">\n' +
            '    <div class="row align-items-end mb-8">\n' +
            '      <div class="col-12 md:col-7">\n' +
            '        <h2 class="text-4xl fw-bold mb-3 text-balance">Sáu thứ làm nên khác biệt</h2>\n' +
            '      </div>\n' +
            '      <div class="col-12 md:col-5 md:text-end">\n' +
            '        <a class="text-decoration-none fg-primary fw-semibold" href="#">Xem tất cả →</a>\n' +
            '      </div>\n' +
            '    </div>\n' +
            '    <div class="row g-5">\n' +
            feature_card("theme-primary", "◈", "Nhanh như tắt đèn", "Trang đầu tải trong 90ms kể cả khi mạng chậm.") +
            feature_card("theme-secondary", "◎", "Đồng bộ tức thì", "Mọi thiết bị cùng một trạng thái, không nút Làm mới.") +
            feature_card("theme-accent", "✦", "Tìm là thấy", "Chỉ mục tìm kiếm chạy ngay trong trình duyệt.") +
            feature_card("theme-success", "✓", "Rõ trách nhiệm", "Ai sở hữu việc nào, hiện ngay trên tiêu đề.") +
            feature_card("theme-warning", "⬡", "Tuỳ giao diện", "Đổi bảng màu của cả đội bằng ba biến CSS.") +
            feature_card("theme-info", "◍", "Xuất dữ liệu", "Kéo thẳng ra CSV, JSON hoặc API.") +
            '    </div>\n' +
            '  </div>\n' + '</section>'
    },
    {
      id: "bento", nhom: "Nội dung", ten: "Lưới Bento", mo_ta: "Ô to ô nhỏ xen ảnh",
      html: '<section class="py-8 bg-muted-secondary">\n' +
            '  <div class="container row g-5">\n' +
            '    <div class="col-12 lg:col-7 card card-subtle border-0 p-6">\n' +
            '      <span class="badge badge-subtle theme-primary align-self-start mb-4">Bảng điều khiển</span>\n' +
            '      <h3 class="text-3xl fw-bold mb-3">Việc hôm nay của bạn, xếp theo deadline</h3>\n' +
            '      <p class="fg-secondary lh-lg mb-5 text-pretty">Không cần lọc thủ công. Nova đọc lịch họp và tự đẩy việc sắp tới lên đầu.</p>\n' +
            '      <img class="rounded-4 w-100" src="anh/studio-deep.svg" alt="Bảng điều khiển" width="1200" height="800" loading="lazy">\n' +
            '    </div>\n' +
            '    <div class="col-12 lg:col-5 d-grid gap-5">\n' +
            '      <div class="card bg-body p-5 border-0 shadow-sm">\n' +
            '        <p class="text-4xl fw-bolder mb-2 fg-primary">4,8★</p>\n' +
            '        <p class="mb-0 fg-secondary">Điểm trung bình từ 1.204 lượt đánh giá.</p>\n' +
            '      </div>\n' +
            '      <div class="card bg-body p-5 border-0 shadow-sm">\n' +
            '        <p class="text-4xl fw-bolder mb-2">−38%</p>\n' +
            '        <p class="mb-0 fg-secondary">Số tin nhắn nội bộ sau hai tháng dùng thử.</p>\n' +
            '      </div>\n' +
            '    </div>\n' +
            '  </div>\n' + '</section>'
    },
    {
      id: "stats", nhom: "Nội dung", ten: "Bốn con số", mo_ta: "Hàng số liệu lớn",
      html: '<section class="py-8 border-top border-bottom">\n' +
            '  <div class="container row gy-4 text-center">\n' +
            stats_cell("12.400", "đội đang hoạt động") +
            stats_cell("90 ms", "thời gian tải trang đầu") +
            stats_cell("38", "quốc gia có người dùng") +
            stats_cell("4,8★", "điểm đánh giá trung bình") +
            '  </div>\n' + '</section>'
    },
    {
      id: "pricing", nhom: "Nội dung", ten: "Bảng giá", mo_ta: "Ba gói, gói giữa nổi bật",
      html: '<section class="py-8 py-10">\n' +
            '  <div class="container">\n' +
            '    <div class="text-center mb-8"><h2 class="text-4xl fw-bold mb-3">Giá rõ ràng, không phí ẩn</h2>' +
            '    <p class="fs-lg fg-secondary mb-0">Huỷ bất cứ lúc nào. Bản miễn phí giữ dữ liệu của bạn 12 tháng.</p></div>\n' +
            '    <div class="row g-5 align-items-stretch">\n' +
            '      <div class="col-12 lg:col-4 card bg-body p-6">\n' +
            '        <h3 class="h5 fw-semibold mb-2">Cá nhân</h3><p class="text-3xl fw-bolder mb-4">0₫</p>\n' +
            '        <ul class="list-unstyled lh-lg mb-6 fg-secondary"><li>3 dự án</li><li>Tìm kiếm nâng cao</li><li>Hỗ trợ cộng đồng</li></ul>\n' +
            '        <a class="btn btn-outline theme-secondary mt-auto" href="#">Chọn gói</a>\n' +
            '      </div>\n' +
            '      <div class="col-12 lg:col-4 card theme-primary bg-body p-6 shadow-lg">\n' +
            '        <div class="d-flex align-items-center justify-content-between mb-2"><h3 class="h5 fw-semibold mb-0">Đội</h3>' +
            '        <span class="badge theme-primary">Đông nhất</span></div>\n' +
            '        <p class="text-3xl fw-bolder mb-4">199.000₫ <span class="fs-sm fw-normal fg-secondary">/ người</span></p>\n' +
            '        <ul class="list-unstyled lh-lg mb-6"><li>Dự án không giới hạn</li><li>Quyền theo vai trò</li><li>Tích hợp lịch</li><li>Hỗ trợ 24 giờ</li></ul>\n' +
            '        <a class="btn btn-solid theme-primary mt-auto" href="#">Dùng thử 14 ngày</a>\n' +
            '      </div>\n' +
            '      <div class="col-12 lg:col-4 card bg-body p-6">\n' +
            '        <h3 class="h5 fw-semibold mb-2">Doanh nghiệp</h3><p class="text-3xl fw-bolder mb-4">Liên hệ</p>\n' +
            '        <ul class="list-unstyled lh-lg mb-6 fg-secondary"><li>SSO / SAML</li><li>Kho lưu trữ riêng</li><li>Cam kết SLA</li></ul>\n' +
            '        <a class="btn btn-text fg-primary mt-auto" href="#">Bán hàng →</a>\n' +
            '      </div>\n' +
            '    </div>\n' +
            '  </div>\n' + '</section>'
    },
    {
      id: "testimonial", nhom: "Nội dung", ten: "Trích dẫn", mo_ta: "Dấu ngoặc lớn + tác giả",
      html: '<section class="py-10 bg-subtle-accent">\n' +
            '  <div class="container text-center">\n' +
            '    <p class="text-6xl fw-bolder fg-accent mb-4" aria-hidden="true">“</p>\n' +
            '    <blockquote class="mx-auto text-2xl lh-lg text-balance" style="max-width:52rem;margin:0 auto">\n' +
            '      Chúng tôi bỏ ba công cụ nội bộ trong tuần đầu. Điều bất ngờ nhất là đội không ai đòi quay lại cái cũ.\n' +
            '    </blockquote>\n' +
            '    <div class="d-flex justify-content-center align-items-center gap-3 mt-6">\n' +
            '      <span class="avatar badge theme-accent">LT</span>\n' +
            '      <div class="text-start"><p class="mb-0 fw-semibold">Lê Thu</p><p class="small mb-0 fg-secondary">Trưởng sản phẩm, Kiến Group</p></div>\n' +
            '    </div>\n' +
            '  </div>\n' + '</section>'
    },
    {
      id: "team", nhom: "Nội dung", ten: "Đội ngũ", mo_ta: "Bốn thẻ avatar",
      html: '<section class="py-8">\n' +
            '  <div class="container">\n' +
            '    <h2 class="text-4xl fw-bold mb-7 text-center">Người đứng sau Nova</h2>\n' +
            '    <div class="row g-5 text-center">\n' +
            team_card("MH", "theme-primary", "Mai Hương", "Kiến trúc sư") +
            team_card("TL", "theme-secondary", "Trần Long", "Thiết kế sản phẩm") +
            team_card("DQ", "theme-accent", "Đỗ Quân", "Kỹ thuật dữ liệu") +
            team_card("NA", "theme-success", "Ngọc Anh", "Vận hành") +
            '    </div>\n' +
            '  </div>\n' + '</section>'
    },
    {
      id: "gallery", nhom: "Nội dung", ten: "Thư viện ảnh", mo_ta: "srcset + loading + aspect",
      html: '<section class="py-8 bg-body">\n' +
            '  <div class="container">\n' +
            '    <h2 class="text-3xl fw-bold mb-6">Ảnh công trình</h2>\n' +
            '    <div class="row g-4">\n' +
            gallery_cell("studio-aurora", "aurora", "col-12 md:col-6 lg:col-4") +
            gallery_cell("studio-sunset", "sunset", "col-12 md:col-6 lg:col-4") +
            gallery_cell("studio-forest", "forest", "col-12 md:col-6 lg:col-4") +
            gallery_cell("studio-plum", "plum", "col-12 md:col-6") +
            gallery_cell("studio-amber", "amber", "col-12 md:col-6") +
            '    </div>\n' +
            '  </div>\n' + '</section>'
    },
    {
      id: "steps", nhom: "Nội dung", ten: "Các bước", mo_ta: "Ba cột có số thứ tự",
      html: '<section class="py-10">\n' +
            '  <div class="container row g-8">\n' +
            step_cell("1", "theme-primary", "Kết nối nguồn", "Chỉ đường dẫn tới kho dữ liệu, Nova tự đọc cấu trúc.") +
            step_cell("2", "theme-secondary", "Ghép khối", "Kéo thả khối vào trang như đang làm ở Studio này.") +
            step_cell("3", "theme-accent", "Xuất bản", "Nhận một trang tĩnh tự chứa, không máy chủ.") +
            '  </div>\n' + '</section>'
    },
    {
      id: "faq", nhom: "Nội dung", ten: "Câu hỏi thường gặp", mo_ta: "Accordion bằng <details>, không JS",
      html: '<section class="py-8">\n' +
            '  <div class="container">\n' +
            '    <h2 class="text-3xl fw-bold mb-6 text-center">Người học hay hỏi</h2>\n' +
            '    <div class="accordion mx-auto" style="max-width:48rem">\n' +
            '      <details class="accordion-item" open><summary class="accordion-header fw-semibold">Dữ liệu của tôi nằm ở đâu?</summary>' +
            '      <div class="accordion-body fg-secondary lh-lg">Toàn bộ chạy trong trình duyệt của bạn. Trang dựng ra là HTML tĩnh, không gọi máy chủ nào.</div></details>\n' +
            '      <details class="accordion-item"><summary class="accordion-header fw-semibold">Có dùng được khi mất mạng?</summary>' +
            '      <div class="accordion-body fg-secondary lh-lg">Có. Bootstrap, phông chữ và ảnh mẫu đều nằm trong thư mục assets/.</div></details>\n' +
            '      <details class="accordion-item"><summary class="accordion-header fw-semibold">Xuất ra code có sạch không?</summary>' +
            '      <div class="accordion-body fg-secondary lh-lg">Chỉ có lớp của Bootstrap 6 và biến CSS — không lớp thừa, không wrapper vô nghĩa.</div></details>\n' +
            '    </div>\n' +
            '  </div>\n' + '</section>'
    },
    {
      id: "table", nhom: "Nội dung", ten: "Bảng dữ liệu", mo_ta: "Bảng có badge trạng thái",
      html: '<section class="py-8">\n' +
            '  <div class="container">\n' +
            '    <div class="d-flex align-items-end justify-content-between mb-5">\n' +
            '      <h2 class="text-3xl fw-bold mb-0">Đơn gần đây</h2>\n' +
            '      <a class="btn btn-outline btn-sm theme-secondary" href="#">Xuất CSV</a>\n' +
            '    </div>\n' +
            '    <div class="table-responsive card bg-body p-2">\n' +
            '      <table class="table table-hover align-middle mb-0">\n' +
            '        <thead><tr><th class="fw-semibold">Mã đơn</th><th class="fw-semibold">Khách</th>' +
            '        <th class="fw-semibold">Kênh</th><th class="fw-semibold">Trạng thái</th><th class="fw-semibold text-end">Tổng</th></tr></thead>\n' +
            '        <tbody>\n' +
            row_cell("#4821", "Chu Minh Anh", "Web", "theme-success", "Đã giao", "1.240.000₫") +
            row_cell("#4820", "Hà Duy Khang", "App", "theme-info", "Đang vận chuyển", "890.000₫") +
            row_cell("#4819", "Ngô Thu Hà", "Web", "theme-warning", "Chờ xác nhận", "2.150.000₫") +
            row_cell("#4818", "Bùi Quốc Bảo", "Điện thoại", "theme-danger", "Hoàn tiền", "460.000₫") +
            '        </tbody>\n' +
            '      </table>\n' +
            '    </div>\n' +
            '  </div>\n' + '</section>'
    },
    {
      id: "contact", nhom: "Tương tác", ten: "Form liên hệ", mo_ta: "Ô nhập, adorn, nút gửi",
      html: '<section class="py-8 py-10 bg-subtle-secondary">\n' +
            '  <div class="container">\n' +
            '    <div class="row g-8 align-items-center">\n' +
            '      <div class="col-12 lg:col-5">\n' +
            '        <h2 class="text-4xl fw-bold mb-4 text-balance">Bạn cần nói với chúng tôi?</h2>\n' +
            '        <p class="fs-lg lh-lg fg-secondary mb-5 text-pretty">Điền vài dòng, đội hỗ trợ trả lời trong vòng một ngày làm việc.</p>\n' +
            '        <ul class="list-unstyled lh-lg mb-0"><li class="mb-2">◎ support@nova.example</li><li>◎ 024 0000 0000</li></ul>\n' +
            '      </div>\n' +
            '      <div class="col-12 lg:col-7 card bg-body p-6 border-0 shadow-sm">\n' +
            '        <div class="row g-4">\n' +
            '          <div class="col-12 md:col-6 form-field"><label class="form-label" for="st-ten">Họ tên</label>' +
            '          <input class="form-control" id="st-ten" placeholder="Nguyễn Văn A"></div>\n' +
            '          <div class="col-12 md:col-6 form-field"><label class="form-label" for="st-mail">Email</label>' +
            '          <div class="form-adorn"><span class="form-adorn-text">@</span>' +
            '          <input class="form-control" id="st-mail" placeholder="ban@congty.vn"></div></div>\n' +
            '        </div>\n' +
            '        <div class="form-field mt-4"><label class="form-label" for="st-nn">Ngôn ngữ lập trình chính</label>' +
            '        <select class="form-control" id="st-nn"><option>JavaScript</option><option>Python</option><option>Go</option></select></div>\n' +
            '        <div class="form-field mt-4"><label class="form-label" for="st-nd">Nội dung</label>' +
            '        <textarea class="form-control" id="st-nd" rows="4" placeholder="Bạn cần giúp gì?"></textarea>' +
            '        <p class="form-text mb-0">Chúng tôi không chia sẻ email của bạn cho bên thứ ba.</p></div>\n' +
            '        <div class="d-flex flex-wrap gap-4 align-items-center mt-5">\n' +
            '          <button class="btn btn-solid theme-primary" type="button">Gửi</button>\n' +
            '          <button class="btn btn-text fg-secondary" type="button">Xoá trắng</button>\n' +
            '          <span class="ms-auto small fg-secondary">Thời gian phản hồi trung bình: 6 giờ</span>\n' +
            '        </div>\n' +
            '      </div>\n' +
            '    </div>\n' +
            '  </div>\n' + '</section>'
    },
    {
      id: "subscribe", nhom: "Tương tác", ten: "Thanh đăng ký", mo_ta: "Input group gọn một dòng",
      html: '<section class="py-8 bg-body border-top">\n' +
            '  <div class="container d-flex flex-column md:flex-row md:align-items-center justify-content-between gap-5">\n' +
            '    <div><h3 class="h4 fw-bold mb-2">Nhận thư mỗi tháng</h3>' +
            '    <p class="mb-0 fg-secondary">Ba lá thư, toàn kỹ thuật, không quảng cáo.</p></div>\n' +
            '    <div class="input-group" style="width:min(100%,26rem)">\n' +
            '      <span class="input-group-text">@</span>\n' +
            '      <input class="form-control" placeholder="ban@email.vn" aria-label="Email đăng ký">\n' +
            '      <button class="btn btn-solid theme-primary" type="button">Gửi</button>\n' +
            '    </div>\n' +
            '  </div>\n' + '</section>'
    },
    {
      id: "checklist", nhom: "Tương tác", ten: "Danh sách việc", mo_ta: "List group có badge đếm",
      html: '<section class="py-8">\n' +
            '  <div class="container row g-6 align-items-start">\n' +
            '    <div class="col-12 lg:col-8">\n' +
            '      <h2 class="text-3xl fw-bold mb-5">Tuần này</h2>\n' +
            '      <div class="list-group">\n' +
            '        <div class="list-group-item d-flex align-items-center gap-4"><input class="check" type="checkbox" id="c1">' +
            '        <label class="mb-0 flex-fill" for="c1">Viết mô tả bản phát hành</label><span class="badge badge-subtle theme-success">Xong</span></div>\n' +
            '        <div class="list-group-item d-flex align-items-center gap-4"><input class="check" type="checkbox" id="c2" checked>' +
            '        <label class="mb-0 flex-fill" for="c2">Rà soát lỗi chính tả chương 4</label><span class="badge badge-subtle theme-info">Đang làm</span></div>\n' +
            '        <div class="list-group-item d-flex align-items-center gap-4"><input class="check" type="checkbox" id="c3">' +
            '        <label class="mb-0 flex-fill" for="c3">Xuất PDF cho học viên</label><span class="badge badge-subtle theme-warning">Chờ</span></div>\n' +
            '      </div>\n' +
            '    </div>\n' +
            '    <div class="col-12 lg:col-4 card theme-secondary bg-subtle-secondary p-5">\n' +
            '      <p class="small text-uppercase mb-2 opacity-75">Tiến độ</p>\n' +
            '      <p class="text-3xl fw-bolder mb-4">68%</p>\n' +
            '      <div class="progress" style="height:.5rem"><div class="progress-bar theme-secondary" style="width:68%"></div></div>\n' +
            '    </div>\n' +
            '  </div>\n' + '</section>'
    },
    {
      id: "cta", nhom: "Chốt", ten: "Dải kêu gọi", mo_ta: "Nền màu nổi, hai nút",
      html: '<section class="py-10 theme-primary bg-primary">\n' +
            '  <div class="container text-center">\n' +
            '    <h2 class="text-4xl fw-bolder mb-4 fg-contrast-primary text-balance">Dựng trang đầu tiên trong mười phút</h2>\n' +
            '    <p class="fs-lg opacity-75 mb-6 mx-auto text-pretty" style="max-width:42rem">Không thẻ tín dụng. Không cài đặt. Kết quả là một tệp HTML bạn sở hữu.</p>\n' +
            '    <div class="d-flex justify-content-center flex-wrap gap-3">\n' +
            '      <a class="btn btn-solid theme-contrast btn-lg" href="#">Dùng thử ngay</a>\n' +
            '      <a class="btn btn-outline fg-contrast-primary btn-lg" href="#">Đặt lịch nói chuyện</a>\n' +
            '    </div>\n' +
            '  </div>\n' + '</section>'
    },
    {
      id: "footer", nhom: "Chốt", ten: "Chân trang", mo_ta: "Bốn cột link + bản quyền",
      html: '<footer class="py-8 bg-body border-top">\n' +
            '  <div class="container">\n' +
            '    <div class="row g-6">\n' +
            '      <div class="col-12 lg:col-4"><p class="d-flex align-items-center gap-2 fw-bold mb-3"><span class="badge theme-primary">N</span> Nova</p>' +
            '      <p class="small fg-secondary lh-lg mb-4 text-pretty">Công cụ làm việc cho đội nhỏ. Làm tại Việt Nam.</p>' +
            '      <div class="d-flex gap-3"><span class="btn btn-icon btn-sm btn-outline theme-secondary">◉</span>' +
            '      <span class="btn btn-icon btn-sm btn-outline theme-secondary">▶</span>' +
            '      <span class="btn btn-icon btn-sm btn-outline theme-secondary">◎</span></div></div>\n' +
            '      <div class="col-6 md:col-4 lg:col-2"><p class="small text-uppercase fw-semibold mb-3">Sản phẩm</p>' +
            '      <ul class="list-unstyled lh-lg small fg-secondary mb-0"><li>Tính năng</li><li>Bảng giá</li><li>Lịch phát hành</li></ul></div>\n' +
            '      <div class="col-6 md:col-4 lg:col-2"><p class="small text-uppercase fw-semibold mb-3">Tài liệu</p>' +
            '      <ul class="list-unstyled lh-lg small fg-secondary mb-0"><li>Bắt đầu</li><li>API</li><li>Hỏi đáp</li></ul></div>\n' +
            '      <div class="col-12 md:col-4 lg:col-2"><p class="small text-uppercase fw-semibold mb-3">Công ty</p>' +
            '      <ul class="list-unstyled lh-lg small fg-secondary mb-0"><li>Về chúng tôi</li><li>Tuyển dụng</li><li>Bảo mật</li></ul></div>\n' +
            '    </div>\n' +
            '    <div class="border-top mt-8 pt-5 d-flex flex-wrap justify-content-between gap-3 small fg-secondary">\n' +
            '      <span>© 2026 Nova. Giữ mọi quyền.</span><span>Điều khoản · Bảo mật · Trạng thái hệ thống</span>\n' +
            '    </div>\n' +
            '  </div>\n' + '</footer>'
    }
  ];

  function feature_card(mau, icon, ten, mo) {
    return '      <div class="col-12 sm:col-6 lg:col-4">\n' +
           '        <div class="card h-100 bg-body p-5 border-0 shadow-sm">\n' +
           '          <span class="' + mau + ' badge mb-4" style="width:2.5rem;height:2.5rem;display:grid;place-items:center;font-size:1.1rem">' + icon + '</span>\n' +
           '          <h3 class="h5 fw-bold mb-2">' + ten + '</h3>\n' +
           '          <p class="mb-0 fg-secondary lh-lg text-pretty">' + mo + '</p>\n' +
           '        </div>\n' +
           '      </div>\n';
  }
  function stats_cell(so, nhan) {
    return '    <div class="col-6 lg:col-3 py-4"><p class="text-4xl fw-bolder mb-2 fg-primary">' + so + '</p>' +
           '    <p class="small text-uppercase fg-secondary mb-0">' + nhan + '</p></div>\n';
  }
  function team_card(chu, mau, ten, vai) {
    return '      <div class="col-6 lg:col-3">\n' +
           '        <span class="avatar badge ' + mau + '" style="width:4.5rem;height:4.5rem;font-size:1.25rem">' + chu + '</span>\n' +
           '        <p class="fw-semibold mt-4 mb-1">' + ten + '</p>\n' +
           '        <p class="small fg-secondary mb-0">' + vai + '</p>\n' +
           '      </div>\n';
  }
  function gallery_cell(tep, nhan, cot) {
    return '      <div class="' + cot + '"><figure class="mb-0">\n' +
           '        <img class="rounded-4 w-100 object-fit-cover" style="aspect-ratio:4/3" src="anh/' + tep + '.svg"\n' +
           '             srcset="anh/mat-cat-tuong-480.svg 480w, anh/mat-cat-tuong-1200.svg 1200w, anh/mat-cat-tuong-2400.svg 2400w"\n' +
           '             sizes="(max-width: 768px) 100vw, 33vw" alt="Ảnh mẫu ' + nhan + '" loading="lazy" width="1200" height="800">\n' +
           '        <figcaption class="figure-caption small mt-2">' + nhan.toUpperCase() + '</figcaption>\n' +
           '      </figure></div>\n';
  }
  function step_cell(so, mau, ten, mo) {
    return '    <div class="col-12 md:col-4">\n' +
           '      <span class="badge ' + mau + ' mb-4" style="width:2.75rem;height:2.75rem;display:grid;place-items:center;font-size:1.15rem">' + so + '</span>\n' +
           '      <h3 class="h5 fw-bold mb-2">' + ten + '</h3>\n' +
           '      <p class="mb-0 fg-secondary lh-lg">' + mo + '</p>\n' +
           '    </div>\n';
  }
  function row_cell(ma, khach, ken, mau, trang, tong) {
    return '          <tr><td class="font-monospace">' + ma + '</td><td class="fw-medium">' + khach + '</td>' +
           '          <td class="fg-secondary">' + ken + '</td><td><span class="badge badge-subtle ' + mau + '">' + trang + '</span></td>' +
           '          <td class="text-end font-tabular-nums">' + tong + '</td></tr>\n';
  }

  // `bo` của mẫu phải nằm trong {1, 5, 9}: đó đúng ba nấc mà núm "Độ bo" hiển thị. Trước đây các
  // mẫu dùng 4/6/7/8, nên sau khi bấm mẫu không nút nào được đánh dấu — người đọc tưởng núm hỏng.
  var MAU_TRON = {
    "saas": { ten: "Trang ra mắt sản phẩm", mo_ta: "Hero + tính năng + số liệu + giá + chốt", khoi: ["navbar", "hero-split", "logos", "features", "stats", "pricing", "cta", "footer"], hue: "violet", bo: 5, gian: 1, toi: false },
    "hang": { ten: "Cửa hàng nhỏ", mo_ta: "Hero giữa + thư viện ảnh + bảng đơn + đăng ký", khoi: ["navbar", "hero-center", "gallery", "table", "subscribe", "footer"], hue: "orange", bo: 1, gian: 1, toi: false },
    "doi": { ten: "Trang đội ngũ", mo_ta: "Hero + Bento + đội ngũ + câu hỏi", khoi: ["navbar", "hero-split", "bento", "team", "testimonial", "checklist", "footer"], hue: "teal", bo: 9, gian: 1, toi: false },
    "toi": { ten: "Bản tối", mo_ta: "Cùng khối nhưng nền ngược", khoi: ["navbar", "hero-center", "bento", "steps", "faq", "cta", "footer"], hue: "indigo", bo: 5, gian: 1, toi: true },
    "trong": { ten: "Trang trắng", mo_ta: "Chỉ có thanh điều hướng và chân trang", khoi: ["navbar", "footer"], hue: "blue", bo: 5, gian: 1, toi: false }
  };

  var BY_ID = {};
  KHOI.forEach(function (k) { BY_ID[k.id] = k; });

  /* ── TRẠNG THÁI ─────────────────────────────────────────────────────────── */
  var BIEN = { khoi: ["navbar", "hero-split", "features", "pricing", "cta", "footer"], hue: "violet", bo: 5, gian: 1, toi: false, khpo: 0, tile: "fit" };

  function luu() { try { localStorage.setItem(KHO_LUU, JSON.stringify(BIEN)); } catch (e) { /* file:// chặn localStorage ở một số trình duyệt — bỏ qua, Studio vẫn chạy */ } }
  function doc() {
    try {
      var t = localStorage.getItem(KHO_LUU);
      if (t) {
        var b = JSON.parse(t);
        if (b && Array.isArray(b.khoi)) {
          b.khoi = b.khoi.filter(function (x) { return BY_ID[x]; });   // khối bị đổi tên không được làm vỡ Studio
          if (b.khoi.length) BIEN = Object.assign(BIEN, b);
        }
        // Bản lưu cũ (trước khi có núm tỉ lệ) không có `tile`; localStorage cũng từng ghi số.
        // Ép về chuỗi để `BIEN.tile === "fit"` và `parseFloat(BIEN.tile)` luôn tiên quyết.
        if (typeof BIEN.tile !== "string") BIEN.tile = BIEN.tile === 1 ? "1" : "fit";
        if (["fit", "1", "0.75", "0.5"].indexOf(BIEN.tile) < 0) BIEN.tile = "fit";
      }
    } catch (e) {}
  }

  /* ── SINH PHƯƠNG THỨC (CSS ghi vào iframe) ───────────────────────────────── */
  function phuong_thuc() {
    var h = BIEN.hue;
    var mau = ":root{\n" +
      "  --bs-primary-base: var(--bs-" + h + "-500);\n" +
      "  --bs-primary-bg: var(--bs-" + h + "-500);\n" +
      "  --bs-primary-fg: light-dark(var(--bs-" + h + "-600), var(--bs-" + h + "-400));\n" +
      "  --bs-primary-fg-emphasis: light-dark(var(--bs-" + h + "-800), var(--bs-" + h + "-200));\n" +
      "  --bs-primary-bg-subtle: light-dark(var(--bs-" + h + "-100), var(--bs-" + h + "-900));\n" +
      "  --bs-primary-bg-muted: light-dark(var(--bs-" + h + "-200), var(--bs-" + h + "-800));\n" +
      "  --bs-primary-border: light-dark(var(--bs-" + h + "-300), var(--bs-" + h + "-600));\n" +
      "  --bs-primary-focus-ring: light-dark(color-mix(in oklch, var(--bs-" + h + "-500) 50%, var(--bs-bg-body)), color-mix(in oklch, var(--bs-" + h + "-500) 75%, var(--bs-bg-body)));\n";
    // --bs-secondary-* đi cùng hue để nút .theme-secondary không lệch tông với thương hiệu.
    mau += "  --bs-secondary-base: var(--bs-" + h + "-700);\n" +
      "  --bs-secondary-bg: var(--bs-" + h + "-700);\n" +
      "  --bs-secondary-fg: light-dark(var(--bs-" + h + "-800), var(--bs-" + h + "-300));\n" +
      "  --bs-secondary-bg-subtle: light-dark(var(--bs-" + h + "-100), var(--bs-" + h + "-900));\n" +
      "  --bs-secondary-border: light-dark(var(--bs-" + h + "-300), var(--bs-" + h + "-600));\n";
    // ĐỘ BO. Đã đo trong iframe: gán --bs-control-border-radius / --bs-btn-border-radius trên
    // :root KHÔNG đổi gì cả — hai biến ấy được khai báo lại trên chính .form-control/.btn nên
    // chúng thắng ở phần tử. Thứ mà linh kiện thật sự đọc là BẬC THANG --bs-radius-N:
    //   .btn  → var(--bs-radius-5)      .card/.badge → var(--bs-radius-7)
    // Vì thế núm này dịch đúng hai bậc đó. Ghi số rem trần (lấy từ dist) chứ không
    // `--bs-radius-5: var(--bs-radius-5)` — tự tham chiếu là vòng lặp, biến thành vô hiệu.
    var BAC = ["0", ".125rem", ".1875rem", ".25rem", ".375rem", ".5rem", ".625rem", ".75rem", ".875rem", "1rem"];
    var bo = BAC[BIEN.bo] || BAC[5];
    mau += "  --bs-radius-5: " + bo + ";\n  --bs-radius-7: " + bo + ";\n";
    var sp = ["0.75rem", "1rem", "1.5rem"][BIEN.gian] || "1rem";
    var gu = ["1rem", "1.5rem", "2.25rem"][BIEN.gian] || "1.5rem";
    mau += "  --bs-spacer: " + sp + ";\n  --bs-gutter-x: " + gu + ";\n}\n";
    mau += "body{background:var(--bs-bg-body);color:var(--bs-fg-body);margin:0}\n";
    return mau;
  }

  function noi_dung() {
    return BIEN.khoi.map(function (id, i) {
      return "<!-- " + (i + 1) + ". " + BY_ID[id].ten + " -->\n" + BY_ID[id].html + "\n";
    }).join("\n");
  }

  function tai_nguyen(tron) {
    var ten = "Trang dựng bằng Bootstrap Studio";
    return '<!doctype html>\n<html lang="vi" data-bs-theme="' + (BIEN.toi ? "dark" : "light") + '">\n<head>\n' +
      '<meta charset="utf-8">\n<meta name="viewport" content="width=device-width, initial-scale=1">\n' +
      '<title>' + ten + '</title>\n' +
      '<link rel="stylesheet" href="' + (tron ? "https://cdn.jsdelivr.net/npm/bootstrap@6.0.0-alpha.2/dist/css/bootstrap.min.css" : AS + "bootstrap/css/bootstrap.min.css") + '">\n' +
      '<style>\n' + phuong_thuc() + '</style>\n</head>\n<body>\n' + noi_dung() + '</body>\n</html>\n';
  }

  /* ── VẼ ─────────────────────────────────────────────────────────────────── */
  var khung, lop, danhmuc, ma;
  var CHON = -1;   // chỉ số khối đang được chọn trong "Trang của bạn", -1 = không khối nào
  var NHIP = -1;   // chỉ số khối đang được di chuột tới trên hàng danh sách (viền nét đứt)

  function ve_canvas() {
    var tai = BIEN.khoi.length ? noi_dung()
      : '<div class="container py-10 text-center"><p class="fs-lg fg-secondary mb-0">Chưa có khối nào. Chọn khối ở cột trái để bắt đầu.</p></div>';
    var html = '<!doctype html><html lang="vi" data-bs-theme="' + (BIEN.toi ? "dark" : "light") + '">' +
      '<head><meta charset="utf-8"><base href="' + AS + '">' +
      '<meta name="viewport" content="width=device-width, initial-scale=1">' +
      '<link rel="stylesheet" href="bootstrap/css/bootstrap.min.css"><style>' + phuong_thuc() + '</style></head>' +
      '<body>' + tai + '</body></html>';
    var d = khung.contentDocument;
    d.open(); d.write(html); d.close();
  }

  function esc(s) {
    // Mô tả khối có chứa ký hiệu HTML thật ("Accordion bằng <details>"), và nó được nạp bằng
    // innerHTML — không escape thì trình duyệt CẤM TRÚC một thẻ <details> ngay trong danh sách.
    return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  }

  /* ── CHỌN KHỐI TRONG KHUNG XEM ──────────────────────────────────────────────
    ánh xạ hàng trong "Trang của bạn" → phần tử thật trong iframe đi qua CHÍNH chú thích
     mà noi_dung() viết ra ("<!-- 1. Thanh điều hướng -->"). Không gắn thêm thuộc tính
     data-* nào vào nội dung: khung xem phải hiển thị đúng mã mà nút "Chép mã" xuất ra. */
  function phan_tu_khoi(d) {
    var ra = [], hien = null;
    Array.prototype.forEach.call(d.body.childNodes, function (n) {
      if (n.nodeType === 8 && /^\s*\d+\.\s/.test(n.data)) { hien = []; ra.push(hien); return; }
      if (n.nodeType === 1 && hien) hien.push(n);
    });
    return ra;
  }

  function ve_le_chon() {
    var d;
    try { d = khung.contentDocument; } catch (e) { return; }
    if (!d || !d.body) return;
    var st = d.getElementById("st-le-chon");
    if (!st) { st = d.createElement("style"); st.id = "st-le-chon"; d.head.appendChild(st); }
    st.textContent = ".st-chon{outline:3px solid #7c3aed;outline-offset:-3px}" +
                     ".st-nhip{outline:2px dashed rgba(124,58,237,.65);outline-offset:-2px}";
    phan_tu_khoi(d).forEach(function (ds, i) {
      ds.forEach(function (el2) {
        el2.classList.toggle("st-chon", i === CHON);
        el2.classList.toggle("st-nhip", i === NHIP);
      });
    });
  }

  /* Cuộn tới khối: iframe bị co bằng transform và CHÍNH NÓ cao bằng nội dung (không tự cuộn),
     nên thứ phải cuộn là .st-viewport. Nhân tọa độ trong iframe bằng tỉ lệ rồi cộng hiệu
     đỉnh iframe − đỉnh panel (rect đã tính cả transform). */
  function cuon_toi(i) {
    var ch = el("#st-khung"), d;
    try { d = khung.contentDocument; } catch (e) { return; }
    if (!ch || !d) return;
    var ds = phan_tu_khoi(d)[i];
    if (!ds || !ds[0]) return;
    var ti_le = parseFloat(khung.dataset.tile || "1") || 1;
    var dich = (khung.getBoundingClientRect().top - ch.getBoundingClientRect().top) +
               ch.scrollTop + ds[0].getBoundingClientRect().top * ti_le - 20;
    ch.scrollTo({ top: Math.max(0, dich), behavior: "smooth" });
  }

  function chon_khoi(i) {
    CHON = (i === CHON) ? -1 : i;
    ve_le_chon(); ve_lop();
    if (CHON >= 0) cuon_toi(CHON);
  }

  function ve_danh_sach() {
    var nhom = [];
    KHOI.forEach(function (k) { if (nhom.indexOf(k.nhom) < 0) nhom.push(k.nhom); });
    var loc = (danhmuc.value || "").toLowerCase();
    var ra = nhom.map(function (n) {
      var dc = KHOI.filter(function (k) {
        return k.nhom === n && (!loc || (k.ten + " " + k.mo_ta + " " + k.id).toLowerCase().indexOf(loc) >= 0);
      });
      if (!dc.length) return "";
      return '<p class="st-studio__group">' + esc(n) + '</p>' + dc.map(function (k) {
        return '<button class="st-studio__block" type="button" data-khoi="' + k.id + '">' +
          '<strong>' + esc(k.ten) + '</strong><span>' + esc(k.mo_ta) + '</span></button>';
      }).join("");
    }).join("");
    el("#st-khoi-danhmuc").innerHTML = ra || '<p class="st-studio__empty">Không có khối nào khớp.</p>';
  }

  function ve_lop() {
    if (!BIEN.khoi.length) { el("#st-danh-sach").innerHTML = '<p class="st-studio__empty">Trang đang trống. Bấm một khối ở trên để xếp xuống cuối trang.</p>'; return; }
    el("#st-danh-sach").innerHTML = BIEN.khoi.map(function (id, i) {
      return '<li class="st-studio__lop" data-i="' + i + '" draggable="true">' +
        '<span class="st-studio__so">' + (i + 1) + '</span>' +
        '<span class="st-studio__ten"><button type="button" data-h="chọn" title="Cuộn tới khối này">' + esc(BY_ID[id].ten) + '</button></span>' +
        '<span class="st-studio__hanh">' +
        '<button type="button" data-h="len" title="Đẩy lên">↑</button>' +
        '<button type="button" data-h="xuống" title="Hạ xuống">↓</button>' +
        '<button type="button" data-h="nhân đôi" title="Nhân đôi">⧉</button>' +
        '<button type="button" data-h="xoá" title="Xoá">✕</button></span></li>';
    }).join("");
    var hang = lop.querySelector('[data-i="' + CHON + '"]');
    if (hang) hang.classList.add("is-chon");
  }

  function ve_ma() {
    var n = noi_dung();
    ma.value = truncate(n, 4000);
    el("#st-dems").textContent = BIEN.khoi.length + " khối";
    var d = el("#st-dem-ky");
    if (d) d.textContent = n.length.toLocaleString("vi-VN") + " ký tự";
  }
  function truncate(s, n) { return s.length > n ? s.slice(0, n) + "\n… (còn " + (s.length - n) + " ký tự — bấm Tải .html để lấy đủ)\n" : s; }

  function ve_num() {
    document.querySelectorAll("[data-hue]").forEach(function (b) { b.classList.toggle("is-on", b.dataset.hue === BIEN.hue); });
    document.querySelectorAll("[data-bo]").forEach(function (b) { b.classList.toggle("is-on", +b.dataset.bo === BIEN.bo); });
    document.querySelectorAll("[data-gian]").forEach(function (b) { b.classList.toggle("is-on", +b.dataset.gian === BIEN.gian); });
    document.querySelectorAll("[data-khpo]").forEach(function (b) { b.classList.toggle("is-on", +b.dataset.khpo === BIEN.khpo); });
    document.querySelectorAll("[data-tile]").forEach(function (b) { b.classList.toggle("is-on", b.dataset.tile === BIEN.tile); });
    var t = document.querySelector("[data-toi]");
    if (t) { t.classList.toggle("is-on", BIEN.toi); t.textContent = BIEN.toi ? "Nền tối" : "Nền sáng"; }
    // Một mẫu chỉ được coi là "đang bật" khi đúng công thức của nó còn nguyên trên trang.
    document.querySelectorAll("[data-mau]").forEach(function (b) {
      var m = MAU_TRON[b.dataset.mau];
      b.classList.toggle("is-on", !!m && m.khoi.join(",") === BIEN.khoi.join(",") && m.hue === BIEN.hue && m.bo === BIEN.bo);
    });
    do_khung();
  }

  /* KHỔ XEM + TỈ LỆ. iframe mang bề rộng *thật* của thiết bị (1280/768/375), còn panel thì hẹp,
     nên khi rộng hơn chỗ khả dụng ta co nó lại bằng transform — đúng cách trình dựng thật hiển
     thị bản desktop trong cửa sổ nhỏ. Không co thì "Đầy đủ" chỉ là một khung ~520px và mọi lưới
     lg:col-6 xếp chồng: người đọc tưởng khối hỏng.
     Núm TỈ LỆ tồn tại vì phép co tự động có cái giá đo được: ở panel 861px, bản 1280px render
     ra chữ 10,7px (0,67) — đủ thấy bố cục, không đủ để đọc. "100%" trả chữ về 16px thật và
     để .st-viewport cuộn ngang; đó là hai việc khác nhau, không ai làm hộ việc kia. */
  var MO_RONG = { 375: 375, 768: 768, 1200: 1200 };   // khpo = 0 nghĩa là "tự chọn" (xem do_khung)
  function do_khung() {
    var ch = el("#st-khung"); if (!ch) return;
    // Panel kẹp bởi `min-width: 0` trong CSS nên clientWidth không phụ thuộc bề rộng iframe;
    // đo một lần ở đây là đủ.
    var cs = getComputedStyle(ch);
    var kha_dung = ch.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
    // "Đầy đủ" = khổ desktop 1280px, nhưng trên màn điện thoại (panel dưới 520px) thì co 1280
    // về 42% chỉ tổ không đọc được — ở đó "đầy đủ" chính là khổ 375px, vẽ 1:1.
    var rong = MO_RONG[BIEN.khpo] || (kha_dung < 520 ? 375 : 1280);
    khung.style.width = rong + "px";
    khung.style.transformOrigin = "top left";
    // Bề rộng hộp thật của iframe = khổ xem + hai viền. KHÔNG đọc offsetWidth: `transition: width`
    // làm con số đó là giá trị đang chạy giữa hai khổ (đo được 770 khi đích là 1282), tỉ lệ
    // ra ~0,97 và khung bị cắt thay vì co.
    var vi_en = parseFloat(getComputedStyle(khung).borderLeftWidth) || 0;
    var tu_nhien = kha_dung > 0 ? kha_dung / (rong + vi_en * 2) : 1;
    var ti_le = BIEN.tile === "fit" ? Math.min(1, tu_nhien) : parseFloat(BIEN.tile);
    khung.style.transform = ti_le < 1 ? "scale(" + ti_le.toFixed(4) + ")" : "none";
    // Hộp bao mang kích thước ĐÃ CO. Không có nó thì vùng cuộn của .st-viewport tính theo hộp
    // layout chưa co của iframe (đo: 2.678px vùng cuộn cho một bản chỉ 2.178px hiển thị),
    // thành ra bên dưới trang luôn là một khoảng sọc trống cuộn được.
    var hop = el("#st-canvas-hop");
    if (hop) {
      hop.style.width = Math.round((rong + vi_en * 2) * ti_le) + "px";
      hop.style.height = Math.round(khung.offsetHeight * ti_le) + "px";
    }
    khung.dataset.tile = ti_le;
    ti_le_el(ti_le, rong, tu_nhien, BIEN.tile);
  }
  function ti_le_el(ti_le, rong, tu_nhien, che_do) {
    var g = el("#st-tile");
    if (!g) return;
    var chu = rong + "px · ";
    if (che_do !== "fit" && ti_le > tu_nhien + .001) g.textContent = chu + Math.round(ti_le * 100) + "% · kéo ngang";
    else if (ti_le >= .999) g.textContent = chu + "tỉ lệ 1:1";
    else g.textContent = chu + "co còn " + Math.round(ti_le * 100) + "%";
  }

  function ve_tat_ca() { ve_lop(); ve_canvas(); ve_ma(); ve_num(); luu(); }

  /* ── XỬ LÝ BẤM ──────────────────────────────────────────────────────────── */
  function el(s, r) { return (r || document).querySelector(s); }

  var can_cuon = false;   // chỉ cuộn tới khối sau khi vẽ vì VỪA CHÈN/NHẤN chọn, không phải mỗi lần đổi màu

  function them(id) {
    BIEN.khoi.push(id);
    CHON = BIEN.khoi.length - 1;
    can_cuon = true;
    ve_tat_ca();
  }

  function xu_ly_lop(e) {
    var b = e.target.closest("[data-h]"); if (!b) return;
    var hang = b.closest("[data-i]"), i = +hang.dataset.i, h = b.dataset.h, k = BIEN.khoi;
    if (h === "chọn") { chon_khoi(i); return; }
    if (h === "xoá") { k.splice(i, 1); if (CHON === i) CHON = -1; else if (CHON > i) CHON--; }
    else if (h === "len" && i > 0) { k.splice(i - 1, 0, k.splice(i, 1)[0]); if (CHON === i) CHON--; else if (CHON === i - 1) CHON++; }
    else if (h === "xuống" && i < k.length - 1) { k.splice(i + 1, 0, k.splice(i, 1)[0]); if (CHON === i) CHON++; else if (CHON === i + 1) CHON--; }
    else if (h === "nhân đôi") { k.splice(i + 1, 0, k[i]); CHON = i + 1; can_cuon = true; }
    ve_tat_ca();
  }

  /* KÉO–THẢ để đổi thứ tự. Bốn mũi tên ↑↓ trong bản cũ là cách duy nhất và chúng rộng
     1,4rem — chạm hỏng nhiều hơn chạm đúng; kéo cả hàng thì tự nhiên hơn. Mũi tên vẫn còn
     (bàn phím và người dùng không kéo được), nên đây là thêm đường, không thay đường. */
  var keo_i = -1;
  function keo_danh_sach(e) {
    var hang = e.target.closest("[data-i]");
    if (e.type === "dragstart") { if (!hang) return; keo_i = +hang.dataset.i; e.dataTransfer.effectAllowed = "move"; try { e.dataTransfer.setData("text/plain", String(keo_i)); } catch (err) {} return; }
    if (e.type === "dragover") {
      if (keo_i < 0 || !hang) return;
      e.preventDefault(); e.dataTransfer.dropEffect = "move";
      lop.querySelectorAll(".is-denh").forEach(function (x) { if (x !== hang) x.classList.remove("is-denh"); });
      hang.classList.add("is-denh");
      return;
    }
    if (e.type === "drop") {
      e.preventDefault();
      var j = hang ? +hang.dataset.i : -1;
      if (j >= 0 && j !== keo_i) {
        var di = BIEN.khoi.splice(keo_i, 1)[0];
        BIEN.khoi.splice(j, 0, di);
        CHON = j; can_cuon = true;
        ve_tat_ca(); bao("Đã chuyển " + BY_ID[di].ten + " xuống vị trí " + (j + 1));
      }
      keo_i = -1; lop.querySelectorAll(".is-denh").forEach(function (x) { x.classList.remove("is-denh"); });
      return;
    }
    if (e.type === "dragend") {
      keo_i = -1; lop.querySelectorAll(".is-denh").forEach(function (x) { x.classList.remove("is-denh"); });
    }
  }

  /* Di chuột trên hàng = gạch khối tương ứng trong khung xem. Không có phản hồi này thì
     người đọc không biết hàng "Bảng giá" nói về phần nào của trang đang dựng. */
  function nhip_danh_sach(e) {
    var hang = e.target.closest("[data-i]");
    var i = hang ? +hang.dataset.i : -1;
    if (i === NHIP) return;
    NHIP = i; ve_le_chon();
  }

  function nap_mau(t) {
    BIEN.khoi = t.khoi.slice(); BIEN.hue = t.hue; BIEN.bo = t.bo; BIEN.gian = t.gian; BIEN.toi = t.toi;
    CHON = -1; NHIP = -1;
    ve_tat_ca();
  }

  function chep() {
    var doi = ma.value;
    function xong() { bao("Đã chép mã HTML"); }
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(doi).then(xong, thay);
    else thay();
    function thay() { ma.removeAttribute("readonly"); ma.select(); try { document.execCommand("copy"); xong(); } catch (e) { bao("Bấm Ctrl/⌘+C để chép"); } ma.setAttribute("readonly", ""); }
  }
  function tai_xuong() {
    var b = new Blob([tai_nguyen(true)], { type: "text/html;charset=utf-8" });
    var a = document.createElement("a");
    a.href = URL.createObjectURL(b); a.download = "bootstrap-studio.html";
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 4000);
    bao("Đã tải trang .html (link CDN)");
  }
  var bao_t = null;
  function bao(t) {
    var e = el("#st-bao"); e.textContent = t; e.classList.add("is-on");
    clearTimeout(bao_t); bao_t = setTimeout(function () { e.classList.remove("is-on"); }, 2200);
  }

  /* ── GỬI KHỐI TỪ TRANG THƯ VIỆN SANG STUDIO ─────────────────────────────────
     Nút "Chèn vào Studio" nằm ở trang khoi.md. Không dùng ?khoi=... trong href vì
     bộ kiểm liên kết đối chiếu URL với danh mục slug, và dấu ? làm hỏng phép so khớp đó.
     Cách khác: ghi vào localStorage rồi sang trang — Studio đọc KEY_GUI lúc khởi động. */
  var KEY_GUI = "so-tay-studio-gui";
  function dang_khi_gui() {
    document.addEventListener("click", function (e) {
      var b = e.target.closest("[data-studio-khoi]");
      if (!b) return;
      e.preventDefault();
      try {
        var cu = JSON.parse(localStorage.getItem(KEY_GUI) || "[]");
        cu.push(b.dataset.studioKhoi);
        localStorage.setItem(KEY_GUI, JSON.stringify(cu));
      } catch (err) {}
      location.href = b.getAttribute("href") || DUONG_STUDIO;
    });
  }
  var DUONG_STUDIO = GOC_SITE + "tai-lieu/studio/xuong.html";

  /* ── KHỞI ĐỘNG ──────────────────────────────────────────────────────────── */
  function khoi_dong() {
    dang_khi_gui();
    if (!el("#st-studio")) return;
    khung = el("#st-canvas"); lop = el("#st-danh-sach"); ma = el("#st-ma");
    danhmuc = el("#st-khoi-loc");
    doc();
    try {
      var gui = JSON.parse(localStorage.getItem(KEY_GUI) || "[]");
      gui.forEach(function (id) { if (BY_ID[id] && BIEN.khoi.indexOf(id) < 0) BIEN.khoi.push(id); });
      if (gui.length) localStorage.removeItem(KEY_GUI);
    } catch (e) {}

    var mau = el("#st-mau");
    mau.innerHTML = Object.keys(MAU_TRON).map(function (id) {
      var m = MAU_TRON[id];
      return '<button class="st-studio__preset" type="button" data-mau="' + id + '"><strong>' + esc(m.ten) + '</strong><span>' + esc(m.mo_ta) + '</span></button>';
    }).join("");
    mau.addEventListener("click", function (e) {
      var b = e.target.closest("[data-mau]"); if (b) { nap_mau(MAU_TRON[b.dataset.mau]); bao("Đã nạp mẫu: " + MAU_TRON[b.dataset.mau].ten); }
    });

    el("#st-khoi-danhmuc").addEventListener("click", function (e) {
      var b = e.target.closest("[data-khoi]"); if (b) them(b.dataset.khoi);
    });
    danhmuc.addEventListener("input", ve_danh_sach);
    lop.addEventListener("click", xu_ly_lop);
    lop.addEventListener("mouseover", nhip_danh_sach);
    lop.addEventListener("mouseleave", function () { if (NHIP !== -1) { NHIP = -1; ve_le_chon(); } });
    ["dragstart", "dragover", "drop", "dragend"].forEach(function (loai) {
      lop.addEventListener(loai, keo_danh_sach);
    });

    document.querySelectorAll("[data-hue]").forEach(function (b) {
      b.addEventListener("click", function () { BIEN.hue = b.dataset.hue; ve_tat_ca(); });
    });
    document.querySelectorAll("[data-bo]").forEach(function (b) {
      b.addEventListener("click", function () { BIEN.bo = +b.dataset.bo; ve_tat_ca(); });
    });
    document.querySelectorAll("[data-gian]").forEach(function (b) {
      b.addEventListener("click", function () { BIEN.gian = +b.dataset.gian; ve_tat_ca(); });
    });
    document.querySelectorAll("[data-khpo]").forEach(function (b) {
      b.addEventListener("click", function () { BIEN.khpo = +b.dataset.khpo; ve_tat_ca(); });
    });
    // Đổi TỈ LỆ không đổi nội dung: chỉ `transform` trên iframe, nên vẽ lại cả trang là phí
    // (và làm mất vị trí cuộn mà người dùng đang xem).
    document.querySelectorAll("[data-tile]").forEach(function (b) {
      b.addEventListener("click", function () { BIEN.tile = b.dataset.tile; ve_num(); luu(); });
    });
    document.querySelectorAll("[data-toi]").forEach(function (b) {
      b.addEventListener("click", function () { BIEN.toi = !BIEN.toi; ve_tat_ca(); });
    });
    el("#st-xoan").addEventListener("click", function () { BIEN.khoi = []; CHON = -1; NHIP = -1; ve_tat_ca(); bao("Đã xoá hết khối"); });
    el("#st-ngau-hung").addEventListener("click", function () {
      var c = KHOI.map(function (k) { return k.id; }).filter(function (x) { return x !== "footer"; });
      BIEN.khoi = ["navbar"];
      while (BIEN.khoi.length < 5) { var t = c.splice(Math.floor(Math.random() * c.length), 1)[0]; if (t) BIEN.khoi.push(t); }
      BIEN.khoi.push("footer"); ve_tat_ca(); bao("Đã ghép 7 khối ngẫu nhiên");
    });
    el("#st-chep").addEventListener("click", chep);
    el("#st-tai").addEventListener("click", tai_xuong);

    // Trang thư viện khối gửi người đọc sang đây: ?studio=hero-split chèn một khối, ?mau=saas nạp cả trang mẫu.
    var h = new URLSearchParams(location.search);
    if (h.get("khoi") && BY_ID[h.get("khoi")]) { BIEN.khoi = ["navbar", h.get("khoi"), "cta"]; }
    if (h.get("mau") && MAU_TRON[h.get("mau")]) nap_mau(MAU_TRON[h.get("mau")]);

    ve_danh_sach(); ve_tat_ca();
    // iframe cao đúng bằng nội dung để phần cuộn thuộc về .st-viewport — một thanh cuộn duy
    // nhất. Nếu iframe tự cuộn thì hai thanh lồng nhau, Page Down rơi vào ô sai.
    // Trần 16.000px (không phải 4.000 như bản cũ): ở khổ Điện thoại 375px, bảy khối xếp chồng
    // cao 4.763px — trần cũ cắt mất 763px cuối trang, người đọc tưởng khối biến mất.
    khung.addEventListener("load", function () {
      try {
        var d = khung.contentDocument;
        khung.style.height = Math.min(Math.max(360, d.body.scrollHeight + 8), 16000) + "px";
        do_khung();
        ve_le_chon();
        if (can_cuon && CHON >= 0) { cuon_toi(CHON); can_cuon = false; }
      } catch (e) {}
    });
    // Panel đổi bề rộng khi thu cửa sổ → tỉ lệ co phải tính lại, nếu không khung 1280px
    // sẽ tràn ra ngoài hoặc để lại một khoảng sọc rất lớn.
    var goi_lai = 0;
    addEventListener("resize", function () {
      cancelAnimationFrame(goi_lai);
      goi_lai = requestAnimationFrame(do_khung);
    });
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", khoi_dong);
  else khoi_dong();
})();
