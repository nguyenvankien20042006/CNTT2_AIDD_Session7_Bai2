# Báo cáo kiểm tra và chuyển đổi Spec (`ex09/app`)

Tuân thủ thứ tự bắt buộc: **Kiểm bản hiện tại -> Sửa spec -> Lập lại plan -> Sửa code -> Kiểm theo spec mới**.

---

## 1. Bước 1: Kiểm bản hiện tại theo 3 tiêu chí của Spec cũ

Thực nghiệm trên bản gốc trước khi sửa ([server/index.js](../server/index.js), [server/duration.js](../server/duration.js)) qua `http://localhost:5191`:

| Tiêu chí spec cũ | Thao tác kiểm | Kết quả thực tế | Đánh giá |
|---|---|---|---|
| 1. Đặt `09:00-11:00` thành công; `09:00-11:01` bị từ chối | `POST /api/bookings` (`09:00-11:00` và `09:00-11:01`) | `201 {"ok":true}` và `400 {"error":"Mỗi lịch dài tối đa 2 giờ"}` | **Đạt** |
| 2. Đặt `09:00-09:15` thành công; `09:00-09:14` bị từ chối | `POST /api/bookings` (`09:00-09:15` và `09:00-09:14`) | `201 {"ok":true}` và `400 {"error":"Mỗi lịch cần dài ít nhất 15 phút"}` | **Đạt** |
| 3. Đổi giờ một lịch thành `08:00-12:00` thì bị từ chối, lịch cũ giữ nguyên | `PATCH /api/bookings/1/reschedule` (`08:00-12:00`, lịch #1 Phòng Sen) | Trả `200 {"ok":true,"booking":{"id":6,...,"startTime":"08:00","endTime":"12:00"}}` (đã cho đổi thành 4 giờ) | **KHÔNG ĐẠT** |

**Nguyên nhân không đạt ở tiêu chí 3**: Nhánh `PATCH /api/bookings/:id/reschedule` trong `server/index.js` không gọi hàm `checkDuration`.

---

## 2. Bước 2: Sửa Spec theo tin nhắn mới và chốt thêm điểm chưa nói

Đã cập nhật [specs/duration-limit.md](specs/duration-limit.md) theo [change-request.md](change-request.md):
- **Phòng Mai**: tối đa **4 giờ** (240 phút).
- **Hai phòng còn lại (Phòng Sen, Phòng Trúc)**: tối đa **2 giờ** (120 phút).
- **Các điểm tin nhắn chưa nói rõ đã được chốt thêm trong spec**:
  1. Thời lượng tối thiểu của **Phòng Mai** vẫn là **15 phút** như các phòng khác.
  2. Không tự hủy hay sửa các lịch đã đặt từ trước; nhưng khi người dùng chủ động thao tác **Đổi giờ** (`PATCH /api/bookings/:id/reschedule`), khoảng giờ mới vẫn phải tuân theo giới hạn của đúng phòng đó (nếu vi phạm thì từ chối và giữ nguyên lịch cũ).
  3. Phân biệt hạn mức theo tên phòng (`Phòng Mai` -> 4 giờ, phòng còn lại -> 2 giờ), kiểm tra phòng tồn tại trước khi kiểm thời lượng, và trả thông báo lỗi nêu rõ giới hạn đúng của phòng (`Mỗi lịch tại Phòng Mai dài tối đa 4 giờ` / `Mỗi lịch dài tối đa 2 giờ`).

---

## 3. Bước 3: Lập lại Plan (gồm sửa lỗi ở Bước 1)

Đã cập nhật [plans/duration-limit.md](plans/duration-limit.md) với 4 task:
1. `server/duration.js`: hỗ trợ giới hạn tối đa theo phòng (`Phòng Mai` 240 phút, mặc định 120 phút), giữ tối thiểu 15 phút.
2. `server/index.js` (`POST /api/bookings`): tra phòng theo `roomId` và gọi `checkDuration(startTime, endTime, room.name)`.
3. `server/index.js` (`PATCH /api/bookings/:id/reschedule` — **sửa lỗi Bước 1**): lấy `roomName` của lịch hiện tại qua `JOIN rooms` và gọi `checkDuration(startTime, endTime, existing.roomName)` trước khi cập nhật DB.
4. Kiểm tra build (`npm run build`) và kiểm thử theo spec mới.

---

## 4. Bước 4: Sửa code & kiểm thử theo Spec mới

- Đã sửa [server/duration.js](../server/duration.js) và [server/index.js](../server/index.js).
- Build production (`npm run build`): `✓ built in 430ms`, không có lỗi.
- Kiểm thử hàm `checkDuration` trực tiếp (`14m`, `15m`, `120m`, `121m`, `240m`, `241m`): tất cả đúng kỳ vọng.
- Kiểm thử thực tế qua Vite proxy (`http://localhost:5190/api/...` -> `http://localhost:5191/api/...`):

| Phòng | Thao tác | Thời lượng | Phải thấy | Thấy |
|---|---|---|---|---|
| Phòng Mai | đặt mới | 4 giờ (`08:00-12:00`) | thành công | `201 {"ok":true}`; lịch mới (`Đào tạo 4h`, `08:00-12:00`) xuất hiện trong `GET /api/bookings?owner=Nam` |
| Phòng Sen | đổi giờ | 2 giờ 1 phút (`09:00-11:01`) | từ chối, lịch cũ còn | `400 {"error":"Mỗi lịch dài tối đa 2 giờ"}`; lịch #1 (`Họp nhóm tuần`, `09:00-10:00`) giữ nguyên trong danh sách |

**Các ca kiểm bổ sung theo spec mới (API `http://localhost:5191`)**:
- Đặt mới Phòng Mai `4 giờ 1 phút` (`08:00-12:01`): `400 {"error":"Mỗi lịch tại Phòng Mai dài tối đa 4 giờ"}` (từ chối).
- Đặt mới Phòng Sen `2 giờ` (`09:00-11:00`): `201 {"ok":true}` (thành công); `2 giờ 1 phút`: `400 {"error":"Mỗi lịch dài tối đa 2 giờ"}` (từ chối).
- Đặt mới Phòng Mai `15 phút`: `201 {"ok":true}`; `14 phút`: `400 {"error":"Mỗi lịch cần dài ít nhất 15 phút"}`.
- Đổi giờ lịch Phòng Mai thành `4 giờ` (`13:00-17:00`): `200 {"ok":true,...}` (thành công); đổi giờ thành `4 giờ 1 phút`: `400 {"error":"Mỗi lịch tại Phòng Mai dài tối đa 4 giờ"}` (từ chối, lịch cũ còn).
- Lịch seed có sẵn của Hà (`Phỏng vấn`, Phòng Trúc): giữ nguyên.

*Lưu ý*: Phiên kiểm thử qua công cụ trình duyệt `chrome_devtools` bị quá thời gian chờ hộp thoại xác nhận `Allow remote debugging?` nên phần xác minh thực thi được kiểm tra qua máy chủ API + Vite proxy (`localhost:5190`) và `npm run build` kết hợp kiểm tra mã hiển thị lỗi trên [BookingForm.jsx](../src/BookingForm.jsx) và [MyBookings.jsx](../src/MyBookings.jsx).
