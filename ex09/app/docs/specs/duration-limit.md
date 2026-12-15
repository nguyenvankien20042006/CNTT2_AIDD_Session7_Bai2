# Spec: Giới hạn thời lượng một lịch

## Vấn đề
Có người giữ phòng cả ngày rồi chỉ dùng một tiếng. Tuy nhiên, Phòng Mai thường dùng cho đào tạo nên cần thời lượng dài hơn các phòng họp thường.

## Phạm vi
- Làm:
  - Thời lượng tối thiểu cho mọi phòng là **15 phút**.
  - Thời lượng tối đa theo từng phòng: **Phòng Mai** tối đa **4 giờ** (240 phút); các phòng còn lại (**Phòng Sen**, **Phòng Trúc**) tối đa **2 giờ** (120 phút).
  - Áp dụng kiểm tra tại máy chủ cho cả **đặt mới** (`POST /api/bookings`) và **đổi giờ** (`PATCH /api/bookings/:id/reschedule`).
  - Giữ nguyên các lịch đã đặt từ trước (không tự hủy hay sửa các lịch cũ đang tồn tại).
- Không làm: hạn mức theo người; sửa/cắt giờ các lịch đã đặt trước đây; màn quản trị cấu hình thời lượng từng phòng.

## Hành vi
- Lịch quá ngắn (< 15 phút) ở bất kỳ phòng nào thì không lưu và từ chối (HTTP `400`), báo rõ: `Mỗi lịch cần dài ít nhất 15 phút`.
- Lịch quá dài thì không lưu và từ chối (HTTP `400`), hiện lời báo nói rõ giới hạn tối đa của phòng đó:
  - Với Phòng Mai (> 4 giờ / 240 phút): `Mỗi lịch tại Phòng Mai dài tối đa 4 giờ`.
  - Với các phòng còn lại (> 2 giờ / 120 phút): `Mỗi lịch dài tối đa 2 giờ`.
- Khi **đổi giờ** một lịch đã có (`PATCH /api/bookings/:id/reschedule`), máy chủ tra phòng của lịch đó để kiểm tra theo đúng giới hạn của phòng:
  - Nếu hợp lệ (15 phút đến đúng mức tối đa của phòng) và không trùng giờ: hủy dòng cũ, tạo dòng mới theo quy ước dự án.
  - Nếu vi phạm thời lượng (quá ngắn hoặc vượt quá giới hạn của phòng đó): từ chối (HTTP `400`), **không hủy dòng cũ**, lịch cũ giữ nguyên hoàn toàn trên giao diện và trong cơ sở dữ liệu.

## Trường hợp đã chốt thêm (tin nhắn chưa nói rõ)
- **Thời lượng tối thiểu của Phòng Mai**: giữ nguyên **15 phút** như các phòng khác.
- **Lịch đã đặt từ trước khi đổi giờ**: không đụng vào các lịch đang tồn tại (giữ nguyên dữ liệu cũ), nhưng nếu người dùng chủ động thao tác **Đổi giờ** trên một lịch (kể cả lịch cũ), khoảng giờ mới phải tuân thủ giới hạn của phòng đó; nếu vượt quá (ví dụ đổi giờ ở Phòng Sen thành 2 giờ 1 phút) thì từ chối và giữ nguyên lịch cũ.
- **Cách xác định Phòng Mai & phòng mới phát sinh**: xác định hạn mức tối đa theo tên phòng (`Phòng Mai` -> 4 giờ, các phòng còn lại mặc định 2 giờ), đồng thời kiểm tra phòng tồn tại trước khi kiểm tra thời lượng.

## Tiêu chí nghiệm thu
1. Đặt mới **Phòng Mai** thời lượng **4 giờ** (ví dụ `08:00-12:00`) thì thành công; đặt **4 giờ 1 phút** (`08:00-12:01`) thì bị từ chối và báo rõ giới hạn 4 giờ.
2. Đặt mới **Phòng Sen** hoặc **Phòng Trúc** thời lượng **2 giờ** (`09:00-11:00`) thì thành công; đặt **2 giờ 1 phút** (`09:00-11:01`) thì bị từ chối và báo rõ giới hạn 2 giờ.
3. Đặt **15 phút** (`09:00-09:15`) ở cả Phòng Mai và phòng thường đều thành công; đặt **14 phút** (`09:00-09:14`) bị từ chối.
4. Đổi giờ một lịch ở **Phòng Mai** thành **4 giờ** (`08:00-12:00`) thì thành công; thành **4 giờ 1 phút** thì bị từ chối và lịch cũ còn nguyên.
5. Đổi giờ một lịch ở **Phòng Sen** thành **2 giờ 1 phút** (`09:00-11:01`) hoặc **4 giờ** (`08:00-12:00`) thì bị từ chối, lịch cũ còn nguyên.
6. Các lịch đã đặt từ trước khi áp dụng quy tắc mới vẫn giữ nguyên không bị xóa hay sửa.
