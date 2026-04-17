# Birthday Emmiuu Web

Web frontend mobile-first theo flow:

1. Mèo bắn tim tạo dòng chữ **happy birthday emmiuu**.
2. Xuất hiện hộp quà, nhấn để mở.
3. Hiện thiệp chúc mừng sinh nhật.
4. Chuyển sang album ảnh xoay vòng 3D.

## Chạy dự án

```bash
python3 -m http.server 8080
```

Mở trình duyệt tại:

```
http://localhost:8080
```

## Dùng ảnh của bạn

- Ở màn **Album của tụi mình**, bấm chọn nhiều ảnh tại mục **Tải ảnh của bạn lên**.
- Hoặc thay ảnh mặc định trong thư mục:

```
assets/photos/
```

## Tạo mã QR để chia sẻ

Sau khi deploy website lên hosting (Vercel, Netlify, GitHub Pages...), lấy URL public và tạo QR từ URL đó.
