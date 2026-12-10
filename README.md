# Sổ tay Bootstrap 6

Tài liệu tra cứu **tiếng Việt** cho Bootstrap **6.0.0-alpha.2** — 104 trang, site tĩnh tự chứa,
mở được không cần mạng và không cần bước build. Kèm **Bootstrap Studio**: bàn dựng trang chạy
ngay trong trình duyệt, ghép 19 khối, đổi màu thương hiệu và xuất mã HTML.

**Trang chạy:** <https://ktzung.github.io/so-tay-bootstrap-6/>

## Cách dùng

- Mở trực tuyến theo link ở trên.
- Hoặc tải cả thư mục này về, đúp chuột vào `index.html` — chạy nguyên vẹn qua `file://`.
  Toàn bộ Bootstrap, phông chữ và highlight.js đều nằm trong `assets/`.

## 104 trang chia theo nhóm

| Nhóm | Số trang | Phạm vi |
| --- | --- | --- |
| `bat-dau` | 7 | `install` `javascript` `css-variables` `approach` `browsers-devices` `accessibility` `ai` |
| `bo-cuc` | 8 | `grid` `columns` `containers` `breakpoints` `css-grid` `gutters` `utilities` `z-index` |
| `tien-ich` | 10 | `colors` `spacing` `type` `borders` `effects` `sizing` `layout` `flex-grid` `interactions` `api` |
| `thanh-phan` | 30 | `accordion` `alert` `avatar` `badge` `breadcrumb` `button` `button-group` `card` `carousel` `chips` `close-button` `collapse` `dialog` `drawer` `list-group` `menu` `nav` `nav-overflow` `navbar` `pagination` `placeholder` `popover` `progress` `scrollspy` `spinner` `stepper` `tab` `toasts` `toggler` `tooltip` |
| `bieu-mau` | 16 | `form-control` `field` `checkbox` `radio` `switch` `input-group` `floating-labels` `form-adorn` `validation` `combobox` `datepicker` `range` `otp-input` `password-strength` `layout` `overview` |
| `noi-dung` | 5 | `reboot` `typography` `prose` `images` `tables` |
| `tuy-bien` | 10 | `sass` `color` `color-modes` `theme` `components` `options` `transitions` `optimize` `rtl` `overview` |
| `huong-dan` | 7 | `quickstart` `vite` `webpack` `parcel` `npm` `migration` (v5 → v6) `contribute` |
| `tro-giup` | 9 | `visually-hidden` `focus-ring` `hover-lift` `icon-link` `position` `stacks` `stretched-link` `text-truncation` `vertical-rule` |
| `studio` | 2 | `xuong` (bàn dựng trang: 19 khối · 5 mẫu · 4 núm xoay · xuất HTML) · `khoi` (gỡ từng khối ra khỏi lớp) |

Mọi trang tra cứu đều có **khung demo trực tiếp** (sửa HTML, kết quả cập nhật ngay) và mục
**Nghiệm lại bằng lệnh** — các con số trong sách tái tạo được bằng `grep` trên chính bản dist.
Hai trang `studio` là mục **tự dựng** (docs chính thức không có trang tương đương): khung xem là
`iframe` nạp `bootstrap.min.css` thật, nên những gì bạn ghép trên sổ tay cũng chính là mã chạy
trong dự án — không phải ảnh chụp hay mô phỏng.

## Cấu trúc thư mục

```text
index.html                  # trang chủ + mục lục + tìm kiếm
tai-lieu/<nhóm>/<slug>.html # 104 trang nội dung
assets/bootstrap/           # dist 6.0.0-alpha.2 (4 CSS + 4 JS, gồm shim IIFE cho file://)
assets/css/                 # hệ thống thiết kế của sổ tay
assets/js/                  # chủ đề sáng/tối, demo, tìm kiếm, scrollspy + studio.js (bàn dựng trang)
assets/fonts/               # Be Vietnam Pro (nạp từ máy, không gọi CDN)
assets/anh/                 # ảnh SVG mẫu để demo srcset/loading chạy offline
```

## Ghi chú về độ chính xác

Sổ tay đối chiếu **docs chính thức** với **bản dist thật**; khi hai bên lệch nhau thì tin dist,
và nói rõ chỗ lệch. Vài ví dụ đã kiểm bằng lệnh:

- `Modal` đổi thành `Dialog`, `Offcanvas` thành `Drawer`, `Dropdown` thành `Menu`;
  `.btn-primary` không còn — thay bằng `.btn-solid theme-primary` (đếm được: `.btn-primary` = **0**,
  `.btn-solid` = **20** selector trong `bootstrap.css`).
- Popper bị bỏ hẳn: `grep -oi 'popper'` trên cả bốn tệp JS đều **0**; engine định vị là Floating UI
  (`computePosition` = **8** trong `bootstrap.bundle.js`).
- Docs v6 vẫn minh hoạ `<body style="--bs-body-color: #333">`, nhưng tên token đó **không tồn tại**
  trong dist — bản dựng thật dùng `--bs-fg-body` / `--bs-bg-body`.
- `bootstrap.rtl.min.css` không còn; hướng văn bản xử lý bằng thuộc tính logic và `dir`.
- Dist **không** giao kèm `.scss`, `.map` hay RTL — `find assets/bootstrap -name '*.scss'` = **0**,
  nên `@use "bootstrap/scss/bootstrap"` chỉ chạy khi cài qua npm.

Bootstrap là dự án mã nguồn mở theo giấy phép MIT của nhóm phát triển Bootstrap. Đây là tài liệu học
tập không chính thức, không phải ấn phẩm của Bootstrap.
