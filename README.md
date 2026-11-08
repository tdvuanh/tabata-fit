# Tabata PWA (MVP)

Tạo set Tabata, hẹn lịch tập (xuất .ics vào lịch điện thoại), bộ đếm có bíp và giọng đọc. Chạy offline, dữ liệu lưu trên máy.

Thiết kế: canvas "Tabata PWA" trang MVP. Tài liệu bàn giao: "Tabata PWA · Tài liệu bàn giao MVP".

## Chạy

```bash
npm install
npm run dev      # http://localhost:5173
npm test         # test logic timeline, lịch, lưu trữ
npm run build    # ra thư mục dist/, deploy lên host tĩnh bất kỳ (Vercel, Netlify, Cloudflare Pages)
npm run preview  # xem bản build, có service worker
```

PWA cần HTTPS (localhost thì không cần). Muốn thử trên điện thoại khi dev: `npm run dev -- --host` rồi mở bằng IP máy tính, nhưng service worker và wake lock chỉ chạy đầy đủ trên HTTPS.

## Thư viện bài tập

Tab **Bài tập** (`#/library`) có 184 bài tập được ở nhà, mỗi bài 3 khung hình chuyển động. Tìm theo tên tiếng Anh, tên quen gọi tiếng Việt (hít đất, leo núi…), nhóm cơ hoặc dụng cụ, lọc theo nhóm và "Không dụng cụ". Bấm vào bài để xem chi tiết và thêm vào set. Trong Tạo set có nút "Chọn từ thư viện bài tập", và màn Đang tập hiện hình động tác đang làm hoặc sắp làm.

Động tác trong set vẫn là chuỗi tên như cũ, app tự khớp tên với thư viện (`findExercise` trong `src/lib/exercises.ts`), nên dữ liệu và file sao lưu cũ không phải đổi gì. Tên không khớp thì chỉ hiện chữ, không có hình.

Dữ liệu và hình lấy từ [bryllim/workout-guide](https://github.com/bryllim/workout-guide), đã lọc bỏ bài dùng máy, cáp, đòn tạ, bài giãn cơ và bài tính quãng đường. SVG được nén còn khoảng 5 KB mỗi khung, tổng 3 MB, service worker cache hết nên xem được khi offline. Nhập lại hoặc đổi bộ lọc:

```bash
git clone --depth 1 https://github.com/bryllim/workout-guide /tmp/wg
node scripts/import-exercises.mjs /tmp/wg   # ghi đè public/exercises/ và src/lib/exercises.json
```

Hình minh hoạ theo giấy phép CC BY-SA 4.0 (Bryl Lim, dựa trên Everkinetic), ghi công ở cuối tab Bài tập và trang chi tiết. Giữ dòng ghi công này khi sửa giao diện.

## Còn để sau

Video bài tập, hướng dẫn kỹ thuật tiếng Việt cho từng bài, màn tiến độ, màn hoàn thành có thang cảm nhận, thông báo đẩy.
