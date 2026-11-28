# Thiệp mời tốt nghiệp Anh Thư

Website tĩnh HTML/CSS/JavaScript, không cần cài thư viện hoặc bước build.

Giao diện dùng tông xanh navy, xanh nhạt và điểm nhấn vàng: bìa thiệp với tên lớn, khung chân dung nhiều lớp, lá thư trên nền giấy, vé buổi lễ có ô ngày riêng và album ảnh dạng Polaroid. Bố cục chuyển thành một cột trên điện thoại; hỗ trợ tùy chọn giảm chuyển động của thiết bị.

## Xem website

Mở `index.html` trực tiếp bằng trình duyệt, hoặc chạy từ thư mục này:

```bash
python3 -m http.server 8080
```

Truy cập `http://localhost:8080`. Dừng server bằng Ctrl+C.

## Nội dung đã thiết lập

- Nguyễn Huỳnh Anh Thư · Đại học Ngân hàng TP.HCM.
- Hệ thống Thông tin Quản lý · K38.
- Chủ nhật 10/01/2027, 13:30–16:30 (UTC+7).
- 56 Hoàng Diệu 2, phường Thủ Đức, TP.HCM.
- Phong bì mở thiệp; icon tốt nghiệp; tờ lịch tháng 01/2027 khoanh ngày 10; đếm ngược; Google Maps; tải lịch `.ics` với nhắc trước một ngày; nhạc nhẹ tự tạo chỉ phát khi bấm nút; giao diện điện thoại. Tờ lịch tự đổi tháng và ngày đánh dấu theo `eventStart`, dùng giờ Việt Nam.
- Giờ chụp ảnh và Google Form đang chờ bổ sung. Nút xác nhận chưa hoạt động khi chưa có Form; website không giả lập việc gửi phản hồi.

## Gửi thiệp có tên từng người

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

Tạo Google Form trong tài khoản của bạn và dán link `https://forms.gle/...` hoặc `https://docs.google.com/forms/...` vào `googleFormUrl`. Nút xác nhận sẽ tự mở Form ở tab mới. Để bạn bè ngoài trường điền được, kiểm tra cài đặt quyền truy cập của Form.

Gợi ý câu hỏi: Họ tên; bạn có tham dự được không; số người đi cùng; lời nhắn cho Thư. Có thể liên kết Form với Google Sheets trong thẻ Câu trả lời của Google Forms.

## Thay icon bằng ảnh thật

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
