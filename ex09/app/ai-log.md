# Nhật ký giao việc (`ex09/app`)

## 1. Lời giao đã dùng

| Lần | Lời giao (chép nguyên văn) | Agent trả về gì | Bạn kiểm thế nào |
|---|---|---|---|
| 1 | `Kiểm bản ex09/app hiện tại theo đủ 3 tiêu chí của spec cũ (ex09/app/docs/specs/duration-limit.md), chưa sửa code.` | Chạy kiểm thử API trên server hiện tại: tiêu chí 1 và 2 đạt; tiêu chí 3 (`đổi giờ 08:00-12:00 bị từ chối`) **không đạt** vì `PATCH /api/bookings/:id/reschedule` không kiểm tra thời lượng. | Đối chiếu output HTTP thực tế (`200 {"ok":true,...}` thay vì `400`) và đọc `ex09/app/server/index.js`. |
| 2 | `Cùng sửa spec ex09/app/docs/specs/duration-limit.md theo ex09/app/docs/change-request.md, chốt thêm các trường hợp tin nhắn chưa nói. Chưa sửa code.` | Cập nhật spec với giới hạn 4 giờ cho Phòng Mai, 2 giờ cho phòng khác, giữ nguyên lịch cũ và chốt thêm 3 điểm chưa nói trong tin nhắn. | Đọc lại toàn bộ `ex09/app/docs/specs/duration-limit.md` đối chiếu từng ý với `change-request.md`. |
| 3 | `Lập lại plan ex09/app/docs/plans/duration-limit.md theo spec mới, có cả task sửa lỗi không đạt ở Bước 1. Chưa sửa code.` | Lập bảng 4 task gồm sửa `server/duration.js`, `POST /api/bookings`, `PATCH /api/bookings/:id/reschedule` (sửa lỗi Bước 1), và bước build/kiểm thử. | Đọc lại `ex09/app/docs/plans/duration-limit.md`, xác nhận đủ phần sửa lỗi đổi giờ trước khi code. |
| 4 | `Thực hiện theo plan mới: sửa server/duration.js và server/index.js, chạy npm run build và kiểm thử đầy đủ theo spec mới.` | Sửa 2 tệp server, chạy `npm run build` thành công, kiểm thử `checkDuration`, API trực tiếp và qua Vite proxy `localhost:5190`. | Kiểm tra kết quả đặt mới Phòng Mai 4 giờ (`201`), đổi giờ Phòng Sen 2 giờ 1 phút (`400`, lịch cũ còn), và các mốc biên 14/15/120/121/240/241 phút. |

## 2. Quyết định đã chốt

| Tình huống | Bạn chọn | Lý do |
|---|---|---|
| Thời lượng tối thiểu của Phòng Mai | Giữ nguyên **15 phút** như các phòng khác. | Tin nhắn chỉ nới giới hạn tối đa cho nhu cầu đào tạo ("tối đa 4 tiếng"), không bỏ giới hạn tối thiểu 15 phút để tránh đặt lịch quá ngắn vô nghĩa. |
| Đổi giờ (`reschedule`) trên lịch cũ hoặc lịch hiện có | Không tự động xóa/sửa lịch cũ đang tồn tại; nhưng khi người dùng chủ động bấm **Đổi giờ**, máy chủ kiểm tra theo giới hạn của phòng đó và từ chối (giữ nguyên lịch cũ) nếu vượt quá. | Đáp ứng đúng "mấy lịch đã đặt rồi thì thôi, đừng đụng vào" ở trạng thái tĩnh, đồng thời bịt lỗ hổng không kiểm tra thời lượng khi đổi giờ đã phát hiện ở Bước 1. |
| Cách nhận diện Phòng Mai và lời báo lỗi | Tra bảng `rooms` theo `roomId` ở máy chủ và kiểm tra `room.name === 'Phòng Mai'`; trả lỗi nêu rõ giới hạn `4 giờ` với Phòng Mai và `2 giờ` với phòng thường. | Tránh hardcode `roomId = 3` thiếu an toàn, xử lý được trường hợp `roomId` không tồn tại, và bảo đảm lời báo lỗi nói rõ giới hạn từng phòng theo spec. |

## 3. Một chỗ agent làm lệch, làm thiếu hoặc tự đoán

- Lệch gì: Ở phiên bản gốc trước khi làm bài này, agent trước đó làm **thiếu** bước kiểm tra thời lượng trong nhánh `PATCH /api/bookings/:id/reschedule` của `server/index.js` (chỉ kiểm tra ở `POST /api/bookings`) dù `plan` và `spec` cũ ghi rõ áp dụng cho cả **đặt mới** và **đổi giờ**. Trong phiên làm việc hiện tại, công cụ kiểm duyệt trình duyệt `chrome_devtools` bị timeout khi chờ bấm `Allow remote debugging?`.
- Phát hiện bằng cách nào: Kiểm thử đủ cả 3 tiêu chí của spec cũ ở Bước 1 phát hiện tiêu chí 3 trả `200 OK` cho lịch đổi giờ 4 giờ ở Phòng Sen; khi gọi `browser` subagent ở Bước 4 nhận thông báo timeout của `chrome_devtools`.
- Đã xử lý và kiểm lại ra sao: Đưa việc sửa `PATCH /api/bookings/:id/reschedule` thành Task 3 riêng trong `ex09/app/docs/plans/duration-limit.md`, sửa code kèm `JOIN rooms` lấy `roomName` để gọi `checkDuration`, kiểm lại bằng cả `npm run build`, gọi API trực tiếp lẫn qua Vite proxy `http://localhost:5190`, đồng thời ghi rõ giới hạn kiểm thử trình duyệt trong báo cáo.
