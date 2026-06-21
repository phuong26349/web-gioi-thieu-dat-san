# Đặc sản Ninh Thuận

Web giới thiệu đặc sản và địa danh nổi tiếng của Ninh Thuận (Phan Rang - Tháp Chàm).
Stack: **Node.js + Express + MySQL + React + Vite + Tailwind**.

## Tính năng

- **Guest**: xem danh sách đặc sản, chi tiết sản phẩm, tìm kiếm, xem địa điểm bán, xem địa danh.
- **User**: đăng ký, đăng nhập, lưu yêu thích, **check-in tại cửa hàng** (GPS), bình luận (chỉ khi đã check-in).
- **Owner**: đăng sản phẩm, quản lý sản phẩm, quản lý cửa hàng.
- **Admin**: thống kê, quản lý người dùng, duyệt sản phẩm.

## Cách hoạt động Check-in

Khi user nhấn nút "Check-in bằng GPS" tại trang chi tiết cửa hàng:
1. Trình duyệt yêu cầu quyền định vị → trả về toạ độ user.
2. Server nhận toạ độ + so sánh với toạ độ cửa hàng (Haversine formula).
3. Nếu khoảng cách ≤ **200m** → cho phép check-in, mở quyền bình luận.
4. Nếu > 200m → trả về thông báo "Bạn đang cách X m. Cần đến trong bán kính 200m".

Nút "Demo (giả lập)" dùng đúng toạ độ cửa hàng để test mà không cần đi thực tế.

## Khởi chạy

### MySQL
Mở MySQL với `root/root`. Trên Windows mặc định ở `C:\Program Files\MySQL\MySQL Server 8.0\bin\mysql.exe`.

### Backend
```bash
cd server
npm install
node seed.js   # tạo DB + dữ liệu mẫu
node index.js  # chạy server tại http://localhost:4000
```

### Frontend
```bash
cd client
npm install
npm run build  # build production vào client/dist (server tự serve)
# hoặc dev:
npm run dev    # http://localhost:5173 (proxy về 4000)
```

Truy cập: **http://localhost:4000**

## Tài khoản demo

| Vai trò | Email | Mật khẩu |
|---|---|---|
| Admin | admin@nt.vn | admin123 |
| Owner | owner@nt.vn | owner123 |
| User  | user@nt.vn  | user123 |

## Test E2E

```bash
cd tests
npm install
npx playwright install chromium
npx playwright test
```
Screenshot lưu tại `screenshots/`.
