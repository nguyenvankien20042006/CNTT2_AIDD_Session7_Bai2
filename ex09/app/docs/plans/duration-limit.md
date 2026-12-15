# Plan: Giới hạn thời lượng theo phòng

| Task | File sẽ sửa | Kết quả mong đợi | Cách kiểm |
|---|---|---|---|
| 1 | `server/duration.js` | Hỗ trợ giới hạn tối đa theo phòng (`Phòng Mai`: 240 phút / 4 giờ; các phòng khác: 120 phút / 2 giờ), tối thiểu 15 phút, trả lỗi nêu rõ giới hạn phòng. | Kiểm tra hàm với các mốc: 14, 15 phút; 120, 121 phút (Phòng Sen); 240, 241 phút (Phòng Mai). |
| 2 | `server/index.js` (`POST /api/bookings`) | Tra thông tin phòng theo `roomId` và gọi `checkDuration(startTime, endTime, room.name)` khi đặt mới. | Đặt mới Phòng Mai 4 giờ (thành công), 4 giờ 1 phút (từ chối 400); Phòng Sen 2 giờ (thành công), 2 giờ 1 phút (từ chối 400). |
| 3 | `server/index.js` (`PATCH /api/bookings/:id/reschedule`) — **Sửa lỗi không đạt ở Bước 1** | Bổ sung kiểm tra `checkDuration(startTime, endTime, existing.roomName)` khi đổi giờ (trước khi `UPDATE`/`INSERT`); nếu vi phạm thì từ chối HTTP 400 và giữ nguyên lịch cũ. | Đổi giờ lịch Phòng Sen thành 2 giờ 1 phút hoặc 4 giờ -> bị từ chối 400, lịch cũ còn nguyên; đổi giờ lịch Phòng Mai thành 4 giờ -> thành công; đổi giờ thành 14 phút -> bị từ chối. |
| 4 | Không sửa code UI (`src/BookingForm.jsx`, `src/MyBookings.jsx` đã hiển thị `result.error` từ API) | Build sạch và kiểm thử end-to-end toàn bộ tiêu chí spec mới (cả API và giao diện web), không đụng tới lịch cũ đang tồn tại. | Chạy `npm run build`, kiểm tra danh sách lịch cũ giữ nguyên và thử trực tiếp các ca ở Bước 4. |
