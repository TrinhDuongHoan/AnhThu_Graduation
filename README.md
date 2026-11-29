# Thiệp mời tốt nghiệp Anh Thư

Website tĩnh HTML/CSS/JavaScript, không cần cài thư viện hoặc bước build.

Giao diện dùng tông xanh navy, xanh nhạt và điểm nhấn vàng: bìa thiệp với tên lớn, khung chân dung nhiều lớp, lá thư trên nền giấy, vé buổi lễ có ô ngày riêng và album ảnh dạng Polaroid. Bố cục chuyển thành một cột trên điện thoại; hỗ trợ tùy chọn giảm chuyển động của thiết bị.

## Xem website

Mở `index.html` trực tiếp bằng trình duyệt, hoặc chạy từ thư mục này:

```bash
python3 -m http.server 8080
```

Truy cập `http://localhost:8080`. Dừng server bằng Ctrl+C.

## Chuẩn bị bản đưa lên mạng

Chạy `node scripts/build-static.mjs` để tạo thư mục `dist/`, gồm thiệp, trang admin, JavaScript, CSS và ảnh. Chỉ triển khai nội dung thư mục này; không cần máy chủ Python hay cài thư viện. Cấu hình Sites nằm trong `.openai/hosting.json`; giữ nguyên `project_id` khi cập nhật lần sau.

`siteUrl` trong `config.js` chứa địa chỉ website online. Trang admin tự dùng địa chỉ này, kể cả khi bạn mở admin trên máy; địa chỉ localhost cũ đã nhớ sẽ không thay thế địa chỉ online. Nếu đổi tên miền, cập nhật `siteUrl` và các thẻ URL/ảnh chia sẻ trong `index.html`, rồi tạo lại bản `dist/`.

## Triển khai bằng Vercel

Đã có `vercel.json`, không cần cài thư viện. Khi tạo project trong Vercel, dùng các thiết lập:

- Framework Preset: **Other**.
- Build Command: **`node scripts/build-static.mjs`**.
- Output Directory: **`dist`**.
- Install Command: **để trống / bỏ qua**.
- Root Directory: thư mục chứa `vercel.json`; nếu repository gồm nhiều dự án, chọn `AnhThu_Graduation`.

Trang quản trị trên Vercel dùng đường dẫn **`/admin`**. Đường dẫn cũ `/admin.html` tự chuyển sang `/admin`; file mã nguồn vẫn là `admin.html`. Khi mở file trên máy hoặc dùng `python3 -m http.server`, tiếp tục mở `admin.html` vì máy chủ tĩnh đó không đọc quy tắc định tuyến của Vercel.

Có thể kết nối Vercel với repository GitHub để triển khai. Nếu muốn giữ riêng để xem trước, bật **Vercel Authentication** cho deployment trong phần Deployment Protection trước khi chia sẻ. Chỉ mở công khai cho khách khi bạn muốn.

Khi build trên Vercel, script tự đặt URL trong bản `dist/` theo `VERCEL_URL` cho bản preview hoặc `VERCEL_PROJECT_PRODUCTION_URL` cho production. Có thể đặt biến `SITE_URL` để dùng tên miền riêng. Các thay đổi URL chỉ áp dụng cho bản build, không sửa `config.js` gốc. Trang admin đang xem online mặc định tạo link theo chính tên miền đang mở.

## Nội dung đã thiết lập

- Nguyễn Huỳnh Anh Thư · Đại học Ngân hàng TP.HCM.
- Hệ thống Thông tin Quản lý · K38.
- Chủ nhật 10/01/2027, 13:30–16:30 (UTC+7).
- 56 Hoàng Diệu 2, phường Thủ Đức, TP.HCM.
- Phong bì mở thiệp; icon tốt nghiệp; tờ lịch tháng 01/2027 khoanh ngày 10; đếm ngược; Google Maps; tải lịch `.ics` với nhắc trước một ngày; nhạc nhẹ tự tạo chỉ phát khi bấm nút; giao diện điện thoại. Tờ lịch tự đổi tháng và ngày đánh dấu theo `eventStart`, dùng giờ Việt Nam.
- Có mẫu xác nhận trực tiếp trên thiệp: tên khách (điền sẵn từ link mời), Có/Không tham dự và lời nhắn. Phản hồi được gửi về Google Form mới đã cung cấp. Giờ chụp ảnh đang chờ bổ sung.

## Gửi thiệp có tên từng người

Trên website Vercel, mở **`/admin`**; trên máy, mở **`admin.html`** (hoặc `http://localhost:8080/admin.html`). Nhập mã **`AnhThu2027`** để vào trang tạo link:

1. Kiểm tra ô địa chỉ website thiệp mời; mặc định tự lấy `index.html` cùng thư mục. Khi đưa lên mạng, điền địa chỉ công khai để gửi cho khách.
2. Nhập tên khách. Phần xem trước sẽ hiện tên đó.
3. Bấm **Tạo link mời riêng**, rồi **Sao chép link** hoặc **Mở thiệp xem trước**. Bấm **Tạo cho người khác** để tiếp tục.

Trang tự mã hóa tên tiếng Việt và ký tự đặc biệt; link `file:`, localhost hoặc mạng nội bộ có lời nhắc vì không dùng được cho khách trên Internet. Khi trình duyệt không cho sao chép tự động, link sẽ được chọn sẵn để bạn sao chép thủ công. Chỉ địa chỉ website được nhớ trên trình duyệt; tên khách không được lưu thành danh sách.

Trang có màn hình nhập mã chạy hoàn toàn trên trình duyệt, không cần server hay cài thêm thư viện. Đổi mã bằng cách sửa `ADMIN_ACCESS_CODE` ở đầu `admin.js`. Mã phân biệt chữ hoa/chữ thường; mỗi lần tải lại trang cần nhập mã. Nút **Khóa trang** ẩn công cụ, xóa tên/link vừa tạo và trở về màn hình nhập mã.

Đây chỉ là **khóa giao diện**, không phải xác thực bảo mật: mã và các file đều nằm ở phía trình duyệt, người biết kỹ thuật có thể xem mã nguồn hoặc vượt qua màn hình khóa. Không dùng lớp khóa này để bảo vệ dữ liệu nhạy cảm. Không có liên kết tới trang admin trong thiệp dành cho khách.

Nếu muốn tạo link thủ công:

Thêm `?to=` cùng tên khách vào cuối địa chỉ website. Ví dụ, khi xem trên máy:

```text
http://localhost:8080/?to=Minh%20Anh
http://localhost:8080/?to=Nguy%E1%BB%85n%20Th%E1%BB%8B%20Lan
```

Link đầu hiển thị **Thân mời, Minh Anh** và lời mở đầu **Minh Anh thân mến,**; link sau hiển thị **Thân mời, Nguyễn Thị Lan** và **Nguyễn Thị Lan thân mến,**. Tên và chữ ký của Anh Thư vẫn giữ nguyên. Khi website có địa chỉ chính thức, thay `http://localhost:8080/` bằng địa chỉ đó để gửi cho khách; link localhost chỉ dùng xem trên máy của bạn.

Mỗi người cần nhận đúng link chứa tên của họ. Tên được đọc từ link, website không tự nhận diện người mở. Nếu không có tên hoặc tên chỉ gồm khoảng trắng, thiệp hiện **Thân mời, Bạn**; có thể sửa `defaultGuestName` trong `config.js`.

Tên tiếng Việt và khoảng trắng được hỗ trợ. Để tạo phần tên trong link, dùng `encodeURIComponent('Tên người nhận')` trong JavaScript; giữ `?to=...` trước phần `#` nếu đường dẫn có dấu `#`.

## Cập nhật nội dung

Sửa `config.js`. Ngày giờ luôn kèm múi giờ `+07:00`:

```js
eventStart: '2027-01-10T13:30:00+07:00',
eventEnd: '2027-01-10T16:30:00+07:00',
photoTime: '', // Điền sau, ví dụ '13:00 · Hẹn chụp ảnh tại sân trường'.
googleFormUrl: '', // Dán link công khai dành cho người điền Form.
```

Mẫu xác nhận trên thiệp đã nối với ba câu hỏi của Google Form mới: tên (bắt buộc), tham dự Có/Không (bắt buộc) và lời nhắn (không bắt buộc). Hai lựa chọn gửi đúng giá trị `Có, mình sẽ đến ♡` và `Không thể tham dự`. Câu người đi cùng đã được bỏ theo Form mới.

Website gửi bằng HTML POST trực tiếp đến Google Form và hiển thị trang phản hồi của Google trong khung ngay trên thiệp. Không cần backend và không lưu phản hồi trong trình duyệt. Sự kiện tải khung không được coi là xác nhận đã lưu: người điền xem thông báo thật của Google; nếu mạng hoặc khung bị chặn, dùng liên kết mở phiếu riêng. Không có JavaScript, mẫu vẫn gửi và chuyển sang trang phản hồi của Google.

Link `googleFormUrl` phải là link dài `https://docs.google.com/forms/d/e/.../viewform` để mẫu trên thiệp gửi trực tiếp; link rút gọn chỉ dùng cho nút mở riêng. Nếu thay Form, tạo lại câu hỏi hoặc đổi giá trị lựa chọn, cần cập nhật `name="entry.…"` và `value` của các ô tương ứng trong `index.html`; chỉ đổi link không đủ. Ánh xạ hiện tại: tên `entry.1141095261`, tham dự `entry.1071736360`, lời nhắn `entry.721703366`.

Để bạn bè ngoài trường điền được, kiểm tra quyền truy cập của Form. Có thể liên kết Form với Google Sheets trong thẻ Câu trả lời của Google Forms để xem phản hồi tập trung.

## Thay icon bằng ảnh thật

Đã gắn `assets/avt.jpg` làm ảnh chính và `assets/bar1.jpg`, `assets/bar2.jpg`, `assets/bar3.jpg` vào album. Khung album dùng tỷ lệ dọc 3:4 để giữ trọn ảnh. Trường `alt` mô tả ảnh cho trình đọc màn hình; `caption` là lời chú thích dưới ảnh.

Chép ảnh vào `assets/`, sau đó sửa cấu hình:

```js
portrait: 'assets/anh-thu.jpg',
gallery: [
  { src: 'assets/ky-niem-1.jpg', alt: 'Những ngày miệt mài' },
  { src: 'assets/ky-niem-2.jpg', alt: 'Những người thương mến' },
  { src: 'assets/ky-niem-3.jpg', alt: 'Một khởi đầu mới' },
],
```

Ảnh chân dung nên theo tỷ lệ 4:5. Ảnh kỷ niệm gần vuông, nên nén dưới 500 KB mỗi ảnh. Giữ icon nếu chưa có ảnh hoặc ảnh không tải được.

Font chữ được tải từ Google Fonts khi có Internet; nếu không có mạng, trình duyệt dùng font hệ thống. Icon, nhạc và các chức năng còn lại không cần thư viện bên ngoài. Google Maps và Google Form cần Internet.

Đây là bản mã nguồn chạy cục bộ. Muốn gửi link cho khách, cần đưa toàn bộ thư mục lên dịch vụ hosting tĩnh.
