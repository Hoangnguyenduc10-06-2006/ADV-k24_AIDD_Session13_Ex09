# Trả lời câu hỏi — S13 Bài 09: Tách phần lịch ra file riêng

## 1. Các đường API và trường hợp chưa có test (liệt kê trước khi refactor)

| Đường API / Trường hợp | Trạng thái test ban đầu | Đã bổ sung trong `tests/characterization.test.js`? |
|---|---|---|
| `GET /api/bookings` không truyền `?owner=` (trả tất cả mọi người, sắp xếp tăng dần) | Chưa có test | Có (ca 1) |
| `POST /api/bookings` đặt lặp hằng tuần trùng toàn bộ các tuần (`availableDates.length === 0` -> `409`) | Chưa có test | Có (ca 2) |
| `POST /api/bookings/:id/cancel` với body rỗng `""` (mặc định `scope = 'single'`) | Chưa có test | Có (ca 3) |
| `PATCH /api/bookings/:id/cancel` với JSON hỏng (`400 Dữ liệu không hợp lệ`) | Chưa có test | Có (ca 4) |
| `GET /api/rooms` không truyền `?date=` hoặc `GET /api/unknown` (`404`) | Chưa có test riêng | Ghi nhận (giữ nguyên khi tách) |

- **Ghi chú hành vi lạ phát hiện được:** `POST /api/bookings` xử lý body rỗng thành `400 Dữ liệu không hợp lệ`, trong khi `cancel` và `reschedule` lại chấp nhận body rỗng; giữ nguyên 100% hành vi này khi refactor sang `server/bookings.js`.

## 2. So sánh trước và sau khi tách `server/bookings.js`

| Mục kiểm tra | Trước refactor (sau commit test giữ hành vi) | Sau refactor (`server/bookings.js`) |
|---|---|---|
| `npm test` | **31/31** ca đạt (`pass 31, fail 0`) | **31/31** ca đạt (`pass 31, fail 0`) |
| Danh sách file đổi ở commit refactor (`git diff --stat HEAD~1 HEAD`) | — | `server/bookings.js` (+238), `server/index.js` (+3/-202). Không sửa file test nào. |

## 3. Kiểm thử trên trình duyệt (`http://localhost:5191`)
- **Đặt một lịch:** `Phòng Sen`, `05/01/2027` (`09:00–10:00`), `"Đặt đơn Ex09"` -> hiện `"Đã đặt phòng"`.
- **Hủy một lịch:** Vào `Lịch của tôi`, bấm `Hủy lịch` -> `Xác nhận hủy` -> thẻ chuyển sang `"Đã hủy"`.
- **Đặt và hủy chuỗi lặp 3 tuần:** Đặt `Phòng Trúc`, `06/01/2027` (`14:00–15:00`), `"Chuỗi lặp Ex09"` lặp 3 tuần -> hiện `"Đã đặt 3 buổi hằng tuần"`; bấm `Hủy lịch` ở buổi đầu chọn `Hủy các buổi còn lại` -> cả 3 buổi chuyển sang `"Đã hủy"`.
- Ảnh chụp lưu tại `evidence/ui-series-cancelled.png`, kết quả test lưu tại `evidence/test-before.txt` và `evidence/test-after.txt`.
