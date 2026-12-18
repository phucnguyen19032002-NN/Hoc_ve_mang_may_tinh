# NetLab VN — Học & Mô Phỏng Mạng Máy Tính Trực Quan

Phần mềm giao diện web giúp học cách mạng máy tính hoạt động, chia lớp mạng (Subnetting, CIDR, VLSM), mô hình OSI 7 tầng và thực hành lệnh cấu hình mạng — **100% tiếng Việt, chạy trực tiếp trên trình duyệt không cần cài đặt**.

## Tính năng chính

- **Tổng quan & Lộ trình học:** Theo dõi tiến độ tự động qua `localStorage`.
- **8 Bài học nền tảng & thực chiến:** Thiết bị mạng & cáp RJ45 T568B, IPv4 & phân lớp A/B/C/D/E (Private vs Public, Loopback, APIPA), Subnetting/CIDR/VLSM, Mô hình OSI 7 tầng, ARP/Switching/VLAN, Routing & NAT/PAT, TCP/UDP & dịch vụ (DHCP, DNS, HTTP), Quy trình cấu hình & Troubleshooting 6 bước.
- **Mô phỏng Mạng & Gói tin (8 kịch bản):**
  - Cùng mạng LAN (ARP Broadcast + Switch học bảng MAC)
  - Khác mạng LAN (Router & Default Gateway, thay đổi MAC & giảm TTL)
  - Cấp IP tự động (DHCP DORA)
  - Truy cập Web đầy đủ (DNS + TCP 3-Way Handshake + HTTP)
  - NAT/PAT (Private → Public)
  - VLAN & Cách ly Broadcast (802.1Q)
  - Sự cố thực tế (chẩn đoán & sửa lỗi Default Gateway)
  - Tự thiết kế (Sandbox kéo thả thêm thiết bị, nối/ngắt cáp, sửa IP/Mask/Gateway/VLAN)
- **Phòng Lab Chia Mạng (Subnetting, CIDR & VLSM):** Máy tính 32-bit bấm trực tiếp từng bit, phép toán `AND`, giải thích theo *Số kỳ diệu* (`256 − octet mask`), công cụ chia đôi/gộp khối CIDR trực quan, bộ giải VLSM tự động xuất lệnh Cisco IOS và bài luyện tập vô hạn.
- **Mô hình OSI 7 tầng tương tác:** Minh họa Đóng gói (`L7 → L1`) và Giải đóng gói (`L1 → L7`), đối chiếu TCP/IP 4 tầng.
- **Thực hành CLI (Windows CMD & Cisco IOS):** 5 nhiệm vụ có hướng dẫn và chấm tự động (`ipconfig`, `ping`, `tracert`, `arp`, `nslookup`, đặt IP/bật cổng Router, Static/Default Route, VLAN Access/Trunk, `show`, `write memory`).
- **Kiểm tra & Tình huống sự cố:** 18 câu trắc nghiệm có giải thích + 4 ca xử lý sự cố thực tế.
- **Tiện ích:** Từ điển thuật ngữ có tìm kiếm, bảng Port chuẩn, bảng CIDR `/24`–`/32`, chế độ Sáng/Tối.

## Cách chạy

### Cách 1: Mở trực tiếp (Offline)
Nhấp đúp vào file `index.html` để mở ngay trên bất kỳ trình duyệt hiện đại nào (Chrome, Edge, Firefox).

### Cách 2: Chạy qua local server
```powershell
python -m http.server 8080
```
Sau đó mở `http://localhost:8080`.

### Cách 3: Bật GitHub Pages
Vào **Settings → Pages → Build and deployment → Deploy from a branch (`main` / `/root`)** để học trực tuyến mọi lúc mọi nơi.
