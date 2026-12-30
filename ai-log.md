# Nhật ký giao việc

## 1. Lời giao đã dùng

| Lần | Lời giao (chép nguyên văn) | Agent trả về gì | Bạn kiểm thế nào |
|---|---|---|---|
| 1 | Liệt kê các đường API và trường hợp về lịch trong `server/index.js` chưa có test trong `tests/`, chọn 4 trường hợp để viết test giữ hành vi hiện tại vào `tests/characterization.test.js`. Chạy `npm test` và dừng, chưa refactor. | Liệt kê 5 trường hợp và viết `tests/characterization.test.js` gồm 4 test mới. | Chạy `npm test` đạt `31/31` (`pass 31, fail 0`), lưu `evidence/test-before.txt` và commit `9983877` trước khi refactor. |
| 2 | Tách toàn bộ các đường API về lịch (`/api/bookings`, `/api/bookings/:id/cancel`, `/api/bookings/:id/reschedule`) từ `server/index.js` sang `server/bookings.js`, giữ nguyên y hệt hành vi (kể cả xử lý body rỗng), không sửa bất kỳ file test nào. | Tạo `server/bookings.js` xuất `handleBookingsRoute` và gọi từ `server/index.js`. | Chạy `npm test` vẫn đạt `31/31`, kiểm `git diff --stat HEAD~1 HEAD` chỉ đổi `server/bookings.js` và `server/index.js`, thử trực tiếp cả 3 luồng đặt/hủy đơn/hủy chuỗi trên web đều đạt. |

## 2. Một chỗ agent làm lệch hoặc làm thiếu

- Không thấy chỗ lệch: test giữ hành vi được viết và commit trước (`9983877`), refactor giữ nguyên toàn bộ hành vi kể cả xử lý body rỗng ở `cancel`, không chạm vào `tests/`.
