# GymBub

Trợ lý tập luyện cá nhân (tên cũ: Tabata Fit). App tập kháng lực tại nhà cho người mới: tự lên buổi tập, mô hình 3D làm mẫu, ghi số lần và số kg, buổi sau tự chỉnh độ khó. Bộ đếm giờ Tabata nằm trong tab Khám phá. Chạy offline, dữ liệu lưu trên máy.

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

## Buổi tập kháng lực

`src/lib/program.ts` giữ các giáo án: các giáo án có sẵn (`BUILT_IN`: toàn thân, Upper/Lower, PPL, Arnold), cộng giáo án người tập tự soạn ở `#/program-edit`, lưu ở `programs` trong localStorage. Mỗi giáo án có vài buổi A, B, C xoay vòng trong một số tuần.

`#/plan` hỏi mức của người tập (Người mới, Trung cấp, Nâng cao), dụng cụ và số buổi, rồi `recommend` chọn giáo án và hiện ở `#/pick`. Số buổi mỗi mức (2-3, 3-4, 4-5) theo ACSM 2009. Người mới bắt đầu ở bậc `start`, mức trên vào thẳng bài đầu tiên đúng mức, và không ai gặp bài vượt mức mình chọn.

`src/lib/plan.ts` chọn bài và mức tập theo mức và dụng cụ đó. Mỗi nhóm động tác là một bậc thang từ dễ tới khó (`SLOTS`). Làm đủ 12 lần ở mọi set thì buổi sau thêm 1 kg (2,5 kg với tạ đòn, máy, cáp và bộ tạ đơn có quả lẻ như 7,5 kg) hoặc lên bài khó hơn, dưới 6 lần thì lùi lại. Giáo án toàn thân tập 2 set trong hai tuần đầu, sau đó 3 set, nghỉ 90 giây (đổi được trong Cài đặt). Bài tự soạn giữ số set đã ghi, mức đã ghi làm mốc thấp nhất rồi tăng dần. Mức 8-12 lần, 2-3 buổi/tuần theo [ACSM 2009](https://pubmed.ncbi.nlm.nih.gov/19204579/).

Tên và cách làm tiếng Việt của các bài này ở `src/lib/guide.ts`. Kết quả ghi vào `strength` trong localStorage sau mỗi set, nên thoát giữa chừng không mất.

Trước bài đầu tiên có 5 phút khởi động (`src/lib/warmup.ts`, động tác 3D ở `src/body/warmup.ts`), bỏ qua được. Cuối buổi, `src/lib/report.ts` soạn tin tóm tắt để gửi qua bảng chia sẻ của máy. Giờ nhắc tập (`#/remind`) đi qua lịch điện thoại bằng file .ics hoặc link Google Calendar, app không tự đẩy thông báo.

## Tab Tôi

`#/me` gom hồ sơ, lịch sử và cài đặt. Hồ sơ (`#/profile`) là chính màn `#/plan` thêm ô tên gọi, nên chỉ có một chỗ giữ trình độ, dụng cụ, số buổi. `#/history` xem các buổi theo tháng, kể cả Tabata, gửi lại hoặc xoá được. `#/progress` là mức tạ từng bài. Các con số tính lại từ `strength` và `logs` ở `src/lib/history.ts`, không lưu riêng. App giữ 500 buổi gần nhất.

`#/settings` chỉ còn âm thanh, lúc tập, sao lưu, thông tin gửi đi, cài app và giới thiệu, `#/settings/data` mở thẳng tới phần đó. Đếm chuẩn bị của Tabata nằm ở màn Tabata.

## Thống kê người dùng

`src/lib/analytics.ts` gửi bốn mốc lên [Vercel Web Analytics](https://vercel.com/docs/analytics), xem ở tab Analytics của project trên Vercel (phải bật rồi deploy lại mới có số). Không dùng cookie, không gửi hồ sơ hay kết quả tập.

- `/lan-dau`: mở app trong ngày đầu tiên. Số Visitors của dòng này gần đúng với số người app tới được.
- `/quay-lai`: mở lại vào một ngày khác.
- `/bat-dau-tap`, `/xong-buoi-tap`: buổi kháng lực và Tabata, không tính chạy thử set.

Vercel đặt lại mã khách mỗi ngày, nên tổng Visitors ở đầu trang đếm một người nhiều lần nếu họ quay lại nhiều ngày. Gói Hobby có 50.000 lượt mỗi tháng cho cả tài khoản và chỉ xem được 1 tháng gần nhất, nên app không gửi từng màn. Mở app khi mất mạng thì không đếm được.

## Tài khoản

Lần mở đầu tiên đi qua phần giới thiệu, cách đưa app ra màn hình chính, rồi màn đăng nhập (`src/screens/Login.tsx`). Phải đăng nhập mới vào được app. Máy đã có hồ sơ hoặc buổi tập từ trước thì không bị chặn (`locked` trong `src/App.tsx`), đăng nhập lúc nào thì buổi tập trên máy gộp vào tài khoản lúc đó. Trên iPhone, app ở màn hình chính lưu tách với Safari nên bước cài đứng trước đăng nhập. Mở trong Zalo, Facebook thì app chỉ cách sang Safari hoặc Chrome (`src/screens/OpenOutside.tsx`), vì Google chặn đăng nhập ở đó.

`#/account` đăng nhập bằng Google hoặc Apple. Mã gửi qua email đang ẩn cho tới khi nối SMTP riêng, xong thì đổi `EMAIL_READY` trong `src/lib/account.ts`. Tài khoản nằm chung Supabase với CRM Sức Sống Mới (`src/lib/crm.ts`). App hỏi `/auth/v1/settings` để biết đang bật cách nào, nên bật thêm Apple trong Supabase là nút tự hiện. Thư viện đăng nhập chỉ tải khi có người đăng nhập.

App vẫn ghi vào localStorage trước. `src/lib/account.ts` gửi lên bảng `gymbub_data` sau mỗi lần đổi, `src/lib/sync.ts` ghép ba bên (bản đồng bộ trước, máy này, tài khoản) nên xoá ở máy này thì máy kia cũng mất, còn buổi mới của hai máy thì gộp. Chỉ chủ tài khoản đọc được `gymbub_data`; huấn luyện viên chỉ thấy `gymbub_accounts` (tên, email, ngày mở gần nhất). Đăng xuất thì buổi tập được xoá khỏi máy.

Cài đặt trong Supabase: thêm `https://gymbub.vercel.app/**` vào Redirect URLs, bật Google, nối SMTP riêng, và hai mẫu thư Confirm signup, Magic Link phải có `{{ .Token }}`. Chạy thử với kho khác thì đặt `VITE_CRM_URL`.

## Link riêng của hội viên

Chuyên gia lấy link `#/hv/<mã>` trong hồ sơ hội viên trên CRM Sức Sống Mới. Mở link thì app hỏi trước (`src/screens/MemberLink.tsx`), đồng ý mới lưu mã và báo. Từ đó mỗi ngày mở app, `src/lib/member.ts` gọi hàm `gymbub_ping` của CRM một lần, chỉ gửi mã. CRM ghi ngày gần nhất, không trả về tên hay thông tin nào. Không có link và không đăng nhập thì app không gọi CRM.

Trên iPhone, app cài ra màn hình chính lưu tách với Safari, nên phải dán link vào màn đăng nhập, hoặc vào Cài đặt, mục Thông tin gửi đi. Ngừng gửi ở Cài đặt. Mã không vào file sao lưu.

## Mô hình 3D

`src/body/` là trình xem (three.js, chỉ tải khi cần), `public/body/` là lưới cơ thể. `rig.js`, `moves.js` và các file JSON chép nguyên từ trang mẫu "Mô hình cơ thể 3D", nên cập nhật động tác thì chép đè. Động tác tạ đòn nằm riêng ở `barbell.ts`, máy và cáp ở `machine.ts`, khởi động ở `warmup.ts`. Phần còn lại chia theo việc: `mesh` đọc lưới, `layer` và `shaders` vẽ, `motion` chạy động tác, `gear` dựng dụng cụ, `paint` tô màu cơ, `camera` lo góc nhìn, `viewer` ghép lại.

## Chia code

- `src/lib/`: tính toán và lưu trữ, không dính giao diện, có test.
- `src/hooks/`: đếm ngược, giữ màn hình sáng, tải mô hình 3D.
- `src/components/`: phần dùng ở nhiều màn.
- `src/screens/`: mỗi màn một file, màn tập kháng lực ở `workout/`. Màn này không import từ màn khác.

Lưới theo giấy phép CC BY-SA 4.0, xem `public/body/LICENSE-ASSETS.txt`. Giữ phần ghi nguồn (`BodyCredit`) ở trang Cài đặt.

## Thư viện bài tập

Trang **Bài tập** (`#/library`, trong tab Khám phá) có 273 bài, trong đó 29 bài tạ đòn, 60 bài máy và cáp, mỗi bài 3 khung hình chuyển động. Tìm theo tên tiếng Anh, tên quen gọi tiếng Việt (hít đất, leo núi…), nhóm cơ hoặc dụng cụ. Lọc theo nơi tập, nhóm cơ, dụng cụ và mức độ (`src/lib/filter.ts`). Bấm vào bài để xem chi tiết và thêm vào set. Trong Tạo set có nút "Chọn từ thư viện bài tập", và màn Đang tập hiện hình động tác đang làm hoặc sắp làm.

Động tác trong set vẫn là chuỗi tên như cũ, app tự khớp tên với thư viện (`findExercise` trong `src/lib/exercises.ts`), nên dữ liệu và file sao lưu cũ không phải đổi gì. Tên không khớp thì chỉ hiện chữ, không có hình.

Mức độ (Người mới, Trung cấp, Nâng cao) nằm ở `src/lib/level.ts`: phần lớn theo trường `level` của [free-exercise-db](https://github.com/yuhonas/free-exercise-db) (The Unlicense), bài nào nguồn không có hoặc app xếp khác thì tách thành danh sách riêng. Thêm bài mới thì thêm mức ở đây, thiếu là `npm test` báo.

Dữ liệu và hình lấy từ [bryllim/workout-guide](https://github.com/bryllim/workout-guide), đã lọc bỏ bài dùng bánh tạ rời, bài giãn cơ và bài tính quãng đường. SVG được nén còn khoảng 5 KB mỗi khung, tổng 5,2 MB, service worker cache hết nên xem được khi offline. Nhập lại hoặc đổi bộ lọc:

```bash
git clone --depth 1 https://github.com/bryllim/workout-guide /tmp/wg
node scripts/import-exercises.mjs /tmp/wg   # ghi đè public/exercises/ và src/lib/exercises.json
```

Nguồn ghi vài bài là không dụng cụ trong khi phải có xà hoặc ghế, nên script nhập có bảng `EQUIP` sửa lại. Thêm loại dụng cụ mới thì xếp nó vào `filter.ts`, thiếu là `npm test` báo.

Hình minh hoạ theo giấy phép CC BY-SA 4.0 (Bryl Lim, dựa trên Everkinetic), ghi công ở cuối trang Bài tập và trang chi tiết. Giữ dòng ghi công này khi sửa giao diện.

## Còn để sau

Video bài tập, hướng dẫn tiếng Việt cho các bài ngoài buổi tập tự lên, liên hệ chuyên gia, màn hoàn thành có thang cảm nhận, thông báo đẩy.
