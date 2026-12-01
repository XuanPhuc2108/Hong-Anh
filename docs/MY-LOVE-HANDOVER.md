# My Love — báo cáo hoàn thiện và chuẩn bị phát hành

## 1. Phạm vi

- Repository: `XuanPhuc2108/Hong-Anh` — đây là repository đang mở, khác repository được nêu trong onboarding ban đầu.
- Branch: `xuanphucgh001-my-love-release-polish`
- Chỉ chỉnh microcopy và nhãn khôi phục mật khẩu; không sửa schema, migration, chính sách CORS hoặc giao diện ngoài phạm vi này.

## 2. Nội dung và khu vực đã chỉnh

Đã thay các câu giới thiệu chung chung bằng nội dung ngắn, tự nhiên hơn; làm rõ album nào chứa loại ảnh nào và nội dung nào chỉ lưu trên thiết bị so với nội dung dùng chung. Đã bỏ ví dụ địa điểm có thể bị hiểu nhầm là kỷ niệm có thật. Luồng khôi phục mật khẩu yêu cầu email tài khoản; tên đăng nhập `honganh` vẫn dùng cho đăng nhập Ánh.

File đã chỉnh:

- `index.html`
- `src/components/CoupleAuthGate.tsx`
- `src/components/PhotoUploadDialog.tsx`
- `src/lib/photoLetterRepository.ts`
- `src/sections/Corner.tsx`
- `src/sections/Hero.tsx`
- `src/sections/JournalMoment.tsx`
- `src/sections/JournalSpaces.tsx`
- `src/sections/Letter.tsx`
- `src/sections/OurStory.tsx`
- `src/sections/PersonalNotes.tsx`

## 3. Kết quả kiểm thử

| Hạng mục | Trạng thái | Bằng chứng / giới hạn |
|---|---|---|
| Production build | PASS | `npm run build` |
| TypeScript | PASS | `npm run typecheck` |
| Lint | PASS | `npm run lint` |
| Guest vào trang chủ và điều hướng nội dung công khai | PASS | Mở trang bằng preview; menu, các section và ba nút album hiển thị. |
| Guest chuyển album | PASS | Chuyển từ “Tụi mình” sang “Góc của Phúc”; nhãn album và mô tả đổi đúng. |
| Guest xem dữ liệu ảnh/thư riêng tư qua giao diện | PASS | Album và hộp thư hiển thị trạng thái khóa; mở khóa chuyển tới màn hình đăng nhập. |
| Guest truy cập REST các bảng riêng tư bằng anon key | PASS | Kiểm tra bảo mật trước đó nhận từ chối truy cập ở các endpoint riêng tư đã thử. |
| Guest truy cập object thật trong Storage | BLOCKED | Listing bucket trả danh sách rỗng; chưa xác nhận quyền tải một object đã tồn tại. |
| Form đăng nhập Ánh và giao diện khôi phục | PASS | Username vẫn được hỗ trợ ở form đăng nhập; chế độ khôi phục chuyển sang yêu cầu email tài khoản. |
| Đăng nhập và khôi phục mật khẩu của Phúc/Ánh | BLOCKED | Không có session hoặc thông tin tài khoản thử nghiệm; không thử mật khẩu production. |
| Quay lại album đã khóa sau khi đăng nhập | BLOCKED | Chưa thể hoàn tất đăng nhập để xác minh điều hướng trở về vị trí ban đầu. |
| Upload, sửa, xóa và đồng bộ ảnh hai tài khoản | BLOCKED | Cần hai tài khoản đăng nhập và môi trường Supabase có dữ liệu. |
| Gửi/nhận thư, mở thư, cập nhật trạng thái và đồng bộ Realtime | BLOCKED | Cần hai tài khoản đăng nhập; chưa xác minh ghi dữ liệu production. |
| Lưu/khôi phục bản nháp thư | NOT TESTED | Chưa chạy luồng tương tác bằng tài khoản thành viên. |
| Settings/đổi mật khẩu/quản lý phiên | NOT TESTED | Không tìm thấy khu vực Settings trong giao diện hiện tại. |
| Responsive ở 375/390/430px | NOT TESTED | Công cụ preview không cho đặt viewport; ảnh headless trả trang trắng, nên không được coi là kiểm thử hợp lệ. |
| iPhone Safari thật | BLOCKED | Chưa có thiết bị iPhone để kiểm tra. |
| Routes chính | PASS | Ứng dụng hiện dùng một trang với các section/anchor; trang chủ và luồng guest được mở trong preview. |

Không có lỗi chức năng nào được tái hiện trong các luồng guest đã thử. Điều này không thay thế kiểm thử tài khoản thành viên hoặc thiết bị thật.

## 4. Bảo mật và dữ liệu

- Không xác nhận được lỗ hổng khai thác trong phạm vi đã rà soát.
- Guest bị chặn ở giao diện đối với gallery và thư; kiểm tra anon REST các bảng riêng tư đã thử bị từ chối.
- Source có các migration `20261124154500_two_person_shared_journal.sql` và `20261125120000_guest_mode_access_control.sql` định nghĩa RLS/Storage policy. Trạng thái áp dụng trên Supabase production chưa xác minh.
- Chưa xác minh allowlist với hai UUID thật, quyền truy cập bằng tài khoản thành viên, sender/recipient khi gọi API trực tiếp, Realtime authorization hoặc tải object Storage.
- `.env.local` đang được Git theo dõi và chỉ có tên biến `VITE_SUPABASE_URL` cùng `VITE_SUPABASE_PUBLISHABLE_KEY`; không thấy Service Role Key, mật khẩu hoặc token trong file này. Publishable key được thiết kế để dùng ở frontend, nhưng nên cấu hình biến tương ứng trong Vercel và không đưa secret vào client.
- Không sửa/xóa migration, không reset database và không thay đổi dữ liệu production.

## 5. Cấu hình phát hành

- Environment variables frontend cần có: `VITE_SUPABASE_URL`, `VITE_SUPABASE_PUBLISHABLE_KEY`.
- Không tìm thấy liên kết Vercel trong worktree (`.vercel/project.json`); deployment settings và trạng thái deployment chưa xác minh.
- Không xác minh được trạng thái apply migration, cấu hình bucket/policy, Edge Function hoặc redirect URLs trong Supabase dashboard.
- Commit local: `b6819c9` (`Polish My Love copy and handover`).
- Push: BLOCKED — GitHub trả HTTP 403, từ chối quyền ghi vào `XuanPhuc2108/Hong-Anh.git` cho tài khoản `xuanphucgh001`.
- Pull Request: chưa tạo vì branch chưa push được lên remote.

## 6. Việc còn lại trước khi phát hành

1. Dùng staging với hai tài khoản thành viên được cấp quyền để kiểm tra đăng nhập, đổi tài khoản, reset password, ảnh, thư, Realtime và quyền trực tiếp ở REST/Storage.
2. Xác minh migration, allowlist, bucket private, Storage policies và Edge Function trong Supabase; không thử hoặc thay đổi thông tin đăng nhập production trong quá trình này.
3. Kiểm tra giao diện ở 375/390/430px bằng browser có điều khiển viewport và thử trên iPhone Safari thật.
4. Xác minh biến môi trường và deployment settings trong Vercel, sau đó kiểm tra deployment thực tế.
5. Hoàn tất các luồng kiểm thử thành viên trước khi đánh giá My Love sẵn sàng phát hành.
