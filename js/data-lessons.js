/* NetLab VN — 8 Comprehensive Vietnamese Networking Lessons */
(function (global) {
  'use strict';

  const LESSONS = [
    {
      id: 'lesson-1',
      num: 1,
      title: 'Tổng quan mạng & Thiết bị mạng',
      subtitle: 'Hiểu bản chất LAN/WAN, Hub, Switch, Router, AP, Firewall và cách chọn cáp đúng chuẩn',
      duration: '12 phút',
      level: 'Cơ bản',
      tag: 'Nền tảng',
      tagClass: 'badge-l1',
      simScenario: 'same-lan',
      objectives: [
        'Phân biệt rõ mạng LAN, MAN, WAN và Internet.',
        'Biết chính xác khi nào dùng Switch, Router, Access Point, Modem và Firewall.',
        'Nhận biết các loại cáp đồng UTP (Cat5e/6/6A), chuẩn bấm T568B và cáp quang.'
      ],
      sections: [
        {
          heading: '1. Mạng máy tính thực chất là gì?',
          body: `<p>Mạng máy tính là tập hợp hai hay nhiều thiết bị (máy tính, điện thoại, máy chủ, máy in, camera…) được kết nối với nhau bằng <strong>đường truyền có dây hoặc không dây</strong> để chia sẻ dữ liệu và tài nguyên (file, Internet, máy in…).</p>
          <ul>
            <li><strong>LAN (Local Area Network):</strong> Mạng cục bộ phạm vi nhỏ như gia đình, phòng lab, văn phòng, một tòa nhà. Tốc độ cao (1 Gbps – 10 Gbps), chi phí thấp, do bạn tự quản trị.</li>
            <li><strong>MAN (Metropolitan Area Network):</strong> Mạng đô thị kết nối nhiều LAN trong một thành phố (ví dụ mạng chi nhánh ngân hàng).</li>
            <li><strong>WAN (Wide Area Network):</strong> Mạng diện rộng kết nối qua khoảng cách tỉnh/quốc gia thông qua nhà mạng (ISP). <strong>Internet</strong> là mạng WAN lớn nhất thế giới — là "mạng của các mạng".</li>
          </ul>
          <div class="analogy-box"><strong>Ví dụ dễ hình dung:</strong> Hãy xem mỗi <strong>LAN</strong> là một <em>khu phố nhỏ</em>. Trong khu phố, người dân gửi đồ trực tiếp qua bác tổ trưởng (<strong>Switch</strong>). Muốn gửi hàng sang khu phố khác, bưu kiện phải qua <strong>bưu cục trung chuyển</strong> (<strong>Router</strong>). Còn <strong>Internet</strong> chính là mạng lưới giao thông kết nối hàng triệu khu phố trên toàn cầu!</div>`
        },
        {
          heading: '2. Phân biệt các thiết bị mạng cốt lõi',
          body: `<p>Người mới thường nhầm giữa <em>Modem</em>, <em>Router</em>, <em>Switch</em> và <em>Access Point</em> (vì ở nhà cục Wi-Fi của nhà mạng thường gộp cả 4 trong 1). Khi làm mạng doanh nghiệp, chúng được tách rời:</p>
          <div class="table-wrap">
            <table class="data-table">
              <thead><tr><th>Thiết bị</th><th>Tầng OSI</th><th>Địa chỉ sử dụng</th><th>Nhiệm vụ chính</th></tr></thead>
              <tbody>
                <tr><td><strong>Hub</strong> (cũ)</td><td><span class="badge badge-l1">L1</span></td><td>Không có</td><td>Nhận điện vào 1 cổng → phát lặp ra <em>tất cả</em> các cổng khác. Gây xung đột (Collision), nay đã lỗi thời.</td></tr>
                <tr><td><strong>Switch</strong></td><td><span class="badge badge-l2">L2</span></td><td>Địa chỉ MAC</td><td>Kết nối thiết bị trong <strong>cùng 1 mạng LAN</strong>. Học bảng MAC để gửi đúng cổng đích, Full-Duplex.</td></tr>
                <tr><td><strong>Access Point (AP)</strong></td><td><span class="badge badge-l2">L2</span></td><td>MAC / Wi-Fi</td><td>Phát sóng Wi-Fi, đóng vai trò cầu nối từ thiết bị không dây vào mạng dây LAN.</td></tr>
                <tr><td><strong>Router</strong></td><td><span class="badge badge-l3">L3</span></td><td>Địa chỉ IP</td><td>Kết nối <strong>nhiều mạng khác nhau</strong> (LAN ↔ LAN, LAN ↔ Internet). Chọn đường đi tối ưu, cấp NAT, chạy định tuyến.</td></tr>
                <tr><td><strong>Modem / ONT</strong></td><td><span class="badge badge-l1">L1–L2</span></td><td>Quang / DSL</td><td>Chuyển đổi tín hiệu nhà mạng (cáp quang GPON, cáp đồng trục) thành Ethernet cho Router sử dụng.</td></tr>
                <tr><td><strong>Firewall</strong></td><td><span class="badge badge-l4">L3–L7</span></td><td>IP, Port, App</td><td>Kiểm soát lưu lượng ra/vào theo chính sách bảo mật (chặn cổng, chặn web, VPN, IPS).</td></tr>
              </tbody>
            </table>
          </div>`
        },
        {
          heading: '3. Cáp mạng & Chuẩn bấm T568B thực tế',
          body: `<p>Khi kéo dây thực tế trong văn phòng, 90% sự cố chập chờn lại nằm ở <strong>tầng vật lý</strong> (đầu bấm lỏng, dây đứt ngầm, sai chuẩn).</p>
          <ul>
            <li><strong>Cat5e:</strong> Tốc độ tối đa 1 Gbps (100m). Đủ cho nhu cầu cơ bản, chi phí rẻ.</li>
            <li><strong>Cat6:</strong> Tốc độ 1 Gbps (100m) và 10 Gbps (tới ~55m), lõi nhựa chữ thập chống nhiễu. <strong>Nên chọn mặc định cho lắp mới.</strong></li>
            <li><strong>Cat6A:</strong> Hỗ trợ 10 Gbps đủ 100m, dùng cho server room, uplink Access Point Wi-Fi 6/7.</li>
            <li><strong>Cáp quang (Fiber):</strong> <em>Single-mode (SMF, vỏ vàng)</em> truyền xa hàng km giữa tòa nhà/ISP; <em>Multi-mode (MMF, vỏ xanh ngọc/cam)</em> truyền nhanh 10–100 Gbps cự ly ngắn trong phòng máy chủ.</li>
          </ul>
          <p><strong>Chuẩn bấm RJ45 thông dụng nhất là T568B</strong> (nhìn mặt lá đồng hướng về mình, ngàm bấm ở phía sau, đếm từ trái sang phải chân 1 → 8):</p>
          <div class="code-block">Chân 1: Trắng - Cam          (TX+)
Chân 2: Cam                  (TX-)
Chân 3: Trắng - Xanh lá      (RX+)
Chân 4: Xanh dương
Chân 5: Trắng - Xanh dương
Chân 6: Xanh lá              (RX-)
Chân 7: Trắng - Nâu
Chân 8: Nâu</div>
          <div class="tip-box"><strong>Mẹo đi làm:</strong> Ngày nay cả 2 đầu dây đều bấm <strong>thẳng (T568B – T568B)</strong> nhờ tính năng <em>Auto-MDIX</em> tự đảo cực trên hầu hết Switch/Router hiện đại. Bạn không cần bấm cáp chéo nữa trừ khi gặp thiết bị rất cũ!</div>`
        }
      ],
      check: {
        question: 'Công ty bạn có 2 phòng ban khác dải mạng IP (192.168.10.0/24 và 192.168.20.0/24). Thiết bị nào bắt buộc phải có để hai phòng ban giao tiếp được với nhau?',
        options: [
          'Hub 24 cổng',
          'Switch Layer 2 thông thường',
          'Router (hoặc Switch Layer 3 có bật định tuyến)',
          'Modem cáp quang'
        ],
        answer: 2,
        explain: 'Switch Layer 2 chỉ chuyển tiếp trong cùng một mạng/VLAN dựa vào MAC. Muốn giao tiếp giữa 2 dải mạng IP khác nhau (Layer 3), bắt buộc phải có Router hoặc Switch Layer 3.'
      }
    },
    {
      id: 'lesson-2',
      num: 2,
      title: 'Địa chỉ IPv4, Nhị phân & Phân lớp mạng',
      subtitle: 'Hiểu sâu cấu trúc 32-bit, đổi nhị phân cực nhanh, phân biệt Lớp A/B/C/D/E và Private vs Public',
      duration: '15 phút',
      level: 'Cơ bản',
      tag: 'IPv4',
      tagClass: 'badge-l3',
      simScenario: 'diff-lan',
      objectives: [
        'Đọc và chuyển đổi nhanh giữa thập phân (0–255) và nhị phân 8-bit.',
        'Thuộc lòng 5 lớp địa chỉ A, B, C, D, E và Mask mặc định tương ứng.',
        'Phân biệt chính xác IP Private (RFC 1918), Public, Loopback và APIPA.'
      ],
      sections: [
        {
          heading: '1. Cấu trúc địa chỉ IPv4 (32-bit)',
          body: `<p>Mỗi thiết bị tham gia mạng IP đều cần một địa chỉ IPv4 duy nhất trong phạm vi mạng đó. IPv4 dài <strong>32 bit</strong>, chia làm <strong>4 octet</strong> (mỗi octet 8 bit, cách nhau bằng dấu chấm), giá trị mỗi octet từ <code>0</code> đến <code>255</code>.</p>
          <p><strong>Bảng trọng số 8 bit (bắt buộc thuộc lòng để tính nhẩm Subnetting!):</strong></p>
          <div class="table-wrap">
            <table class="data-table">
              <thead><tr><th>Bit vị trí</th><th>Bit 7</th><th>Bit 6</th><th>Bit 5</th><th>Bit 4</th><th>Bit 3</th><th>Bit 2</th><th>Bit 1</th><th>Bit 0</th></tr></thead>
              <tbody>
                <tr><td><strong>Lũy thừa</strong></td><td>2⁷</td><td>2⁶</td><td>2⁵</td><td>2⁴</td><td>2³</td><td>2²</td><td>2¹</td><td>2⁰</td></tr>
                <tr><td><strong>Giá trị</strong></td><td><strong>128</strong></td><td><strong>64</strong></td><td><strong>32</strong></td><td><strong>16</strong></td><td><strong>8</strong></td><td><strong>4</strong></td><td><strong>2</strong></td><td><strong>1</strong></td></tr>
              </tbody>
            </table>
          </div>
          <p style="margin-top:8px;">Ví dụ: Đổi <code>192</code> sang nhị phân: <code>192 = 128 + 64</code> → <code>11000000</code>. Đổi <code>168</code>: <code>128 + 32 + 8</code> → <code>10101000</code>. Đổi <code>224</code> (rất hay gặp trong Subnet Mask!): <code>128 + 64 + 32</code> → <code>11100000</code>.</p>
          <div class="tip-box"><strong>Dãy cộng dồn "thần thánh" của Subnet Mask:</strong> <code>128 → 192 → 224 → 240 → 248 → 252 → 254 → 255</code> (tương ứng 1, 2, 3, 4, 5, 6, 7, 8 bit 1 liên tiếp từ trái sang!).</div>`
        },
        {
          heading: '2. Phân lớp địa chỉ IPv4 (Classful)',
          body: `<p>Trước đây, IPv4 được chia cứng thành 5 lớp dựa trên giá trị octet đầu tiên:</p>
          <div class="table-wrap">
            <table class="data-table">
              <thead><tr><th>Lớp</th><th>Octet đầu</th><th>Subnet Mask mặc định</th><th>Bit mạng / host</th><th>Host tối đa mỗi mạng</th><th>Ứng dụng</th></tr></thead>
              <tbody>
                <tr><td><span class="badge badge-l3">Lớp A</span></td><td><code>1 – 126</code></td><td><code>255.0.0.0 (/8)</code></td><td>8 / 24</td><td>16.777.214</td><td>Mạng khổng lồ, ISP</td></tr>
                <tr><td><span class="badge badge-l4">Lớp B</span></td><td><code>128 – 191</code></td><td><code>255.255.0.0 (/16)</code></td><td>16 / 16</td><td>65.534</td><td>Doanh nghiệp vừa &amp; lớn</td></tr>
                <tr><td><span class="badge badge-l2">Lớp C</span></td><td><code>192 – 223</code></td><td><code>255.255.255.0 (/24)</code></td><td>24 / 8</td><td>254</td><td>Văn phòng, gia đình, LAN</td></tr>
                <tr><td><span class="badge badge-l7">Lớp D</span></td><td><code>224 – 239</code></td><td>Không có</td><td>—</td><td>—</td><td>Multicast (OSPF, IPTV)</td></tr>
                <tr><td><span class="badge badge-l1">Lớp E</span></td><td><code>240 – 255</code></td><td>Không có</td><td>—</td><td>—</td><td>Dự trữ nghiên cứu</td></tr>
              </tbody>
            </table>
          </div>
          <p style="margin-top:8px;">Tại sao thiếu <code>127</code>? Toàn bộ dải <code>127.0.0.0/8</code> (quen thuộc nhất là <code>127.0.0.1</code>) dành cho <strong>Loopback</strong> — máy tự gửi gói cho chính mình để kiểm tra TCP/IP stack còn hoạt động hay không.</p>`
        },
        {
          heading: '3. IP Private vs Public & Các địa chỉ đặc biệt',
          body: `<p>Vì IPv4 chỉ có khoảng ~4,3 tỷ địa chỉ (không đủ cấp riêng cho từng thiết bị trên thế giới), người ta quy định <strong>3 dải IP Private (RFC 1918)</strong> dùng miễn phí bên trong mạng nội bộ — không đi thẳng ra Internet được nếu thiếu <strong>NAT</strong>:</p>
          <div class="table-wrap">
            <table class="data-table">
              <thead><tr><th>Loại dải</th><th>Phạm vi IP</th><th>CIDR</th><th>Ghi chú thực tế</th></tr></thead>
              <tbody>
                <tr><td>Private Lớp A</td><td><code>10.0.0.0 – 10.255.255.255</code></td><td><code>10.0.0.0/8</code></td><td>Rất ưa chuộng trong doanh nghiệp/cloud để dễ quy hoạch VLAN</td></tr>
                <tr><td>Private Lớp B</td><td><code>172.16.0.0 – 172.31.255.255</code></td><td><code>172.16.0.0/12</code></td><td>Lưu ý: 172.15 và 172.32 là <strong>Public</strong>! Docker hay dùng 172.17.x.x</td></tr>
                <tr><td>Private Lớp C</td><td><code>192.168.0.0 – 192.168.255.255</code></td><td><code>192.168.0.0/16</code></td><td>Router gia đình thường dùng <code>192.168.1.0/24</code> hoặc <code>192.168.0.0/24</code></td></tr>
                <tr><td>APIPA</td><td><code>169.254.0.0 – 169.254.255.255</code></td><td><code>169.254.0.0/16</code></td><td>Thấy máy nhận IP này → <strong>DHCP server bị lỗi/không phản hồi!</strong></td></tr>
                <tr><td>Broadcast giới hạn</td><td><code>255.255.255.255</code></td><td>—</td><td>Gửi cho tất cả thiết bị trong LAN hiện tại (ví dụ DHCP Discover)</td></tr>
              </tbody>
            </table>
          </div>
          <div class="warn-box" style="margin-top:10px;"><strong>Lỗi kinh điển khi phỏng vấn &amp; đi làm:</strong> Nhiều bạn tưởng <code>172.200.1.1</code> hoặc <code>172.32.0.1</code> là Private — <strong>SAI!</strong> Private lớp B chỉ chạy từ <code>172.16</code> đến <code>172.31</code> thôi.</div>`
        }
      ],
      check: {
        question: 'Bạn thấy máy tính nhân viên đột nhiên có địa chỉ IP 169.254.45.12 và không vào được mạng. Nguyên nhân khả dĩ nhất là gì?',
        options: [
          'Máy đang bị xung đột IP với Gateway',
          'Máy bật nhận IP tự động nhưng không liên lạc được với DHCP Server',
          'Cáp mạng đang kết nối tới VLAN 100',
          'Địa chỉ DNS bị cấu hình sai'
        ],
        answer: 1,
        explain: '169.254.0.0/16 là dải APIPA (Link-Local). Windows/macOS tự gán địa chỉ này khi yêu cầu DHCP thất bại. Hãy kiểm tra cáp, port Switch hoặc dịch vụ DHCP!'
      }
    },
    {
      id: 'lesson-3',
      num: 3,
      title: 'Chia mạng con (Subnetting), CIDR & VLSM',
      subtitle: 'Làm chủ phép AND, phương pháp Số kỳ diệu (256 − x), bảng tra /24–/32 và thiết kế VLSM thực chiến',
      duration: '20 phút',
      level: 'Trọng tâm',
      tag: 'Subnetting',
      tagClass: 'badge-l4',
      simScenario: 'diff-lan',
      objectives: [
        'Hiểu tại sao phải chia nhỏ mạng (giảm broadcast, bảo mật, tiết kiệm IP).',
        'Tính nhẩm được Network ID, First Host, Last Host, Broadcast trong 15 giây.',
        'Biết áp dụng VLSM sắp xếp từ phòng ban lớn nhất xuống nhỏ nhất để không chồng lấn.'
      ],
      sections: [
        {
          heading: '1. Bản chất của Subnet Mask & Phép toán AND',
          body: `<p>Mỗi địa chỉ IP luôn đi kèm một <strong>Subnet Mask</strong> (hoặc ký hiệu rút gọn <strong>CIDR</strong> <code>/n</code>). Mask cho thiết bị biết <em>n bit đầu tiên</em> là <strong>phần Mạng (Network)</strong> và <em>32 − n bit còn lại</em> là <strong>phần Máy (Host)</strong>.</p>
          <p>Máy tính xác định hai IP có cùng mạng hay không bằng phép toán logic <strong>AND từng bit</strong> (<code>1 AND 1 = 1</code>, các trường hợp khác = <code>0</code>):</p>
          <div class="code-block">IP của PC1:   192.168.10.135  →  11000000.10101000.00001010.10000111
Subnet /26:   255.255.255.192 →  11111111.11111111.11111111.11000000
--------------------------------------------------------------------
Kết quả AND:  192.168.10.128  →  11000000.10101000.00001010.10000000  (Network ID)</div>
          <p style="margin-top:8px;"><strong>Công thức vàng (hãy thuộc lòng 2 công thức này):</strong></p>
          <ul>
            <li>Số mạng con tạo ra khi mượn <code>n</code> bit: <strong>2ⁿ</strong> mạng con.</li>
            <li>Số host dùng được mỗi mạng khi còn <code>h</code> bit host: <strong>2ʰ − 2</strong> (trừ 1 địa chỉ <em>Network ID</em> đầu dải và 1 địa chỉ <em>Broadcast</em> cuối dải).</li>
          </ul>`
        },
        {
          heading: '2. Phương pháp "Số kỳ diệu" (Magic Number) cực nhanh',
          body: `<p>Không cần viết 32 bit nhị phân mỗi lần tính! Chỉ cần 3 bước sau cho mọi bài chia lớp C:</p>
          <ol>
            <li><strong>Tìm bước nhảy (Số kỳ diệu):</strong> Lấy <code>256 − giá trị octet mask đang chia</code>. Ví dụ <code>/26</code> có mask <code>255.255.255.192</code> → bước nhảy = <code>256 − 192 = 64</code>.</li>
            <li><strong>Liệt kê mốc mạng (bội số của bước nhảy):</strong> <code>0, 64, 128, 192</code> (mỗi mốc là 1 Network ID).</li>
            <li><strong>Xác định Broadcast &amp; Host:</strong> Broadcast = <em>mốc kế tiếp trừ 1</em>. Host đầu = <em>Network + 1</em>, Host cuối = <em>Broadcast − 1</em>.</li>
          </ol>
          <div class="table-wrap">
            <table class="data-table">
              <thead><tr><th>CIDR</th><th>Subnet Mask (octet 4)</th><th>Bước nhảy (IP)</th><th>Host dùng được (2ʰ−2)</th><th>Số subnet trong /24</th></tr></thead>
              <tbody>
                <tr><td><code>/24</code></td><td><code>255.255.255.0</code></td><td>256</td><td>254</td><td>1</td></tr>
                <tr><td><code>/25</code></td><td><code>255.255.255.128</code></td><td>128</td><td>126</td><td>2</td></tr>
                <tr><td><code>/26</code></td><td><code>255.255.255.192</code></td><td>64</td><td>62</td><td>4</td></tr>
                <tr><td><code>/27</code></td><td><code>255.255.255.224</code></td><td>32</td><td>30</td><td>8</td></tr>
                <tr><td><code>/28</code></td><td><code>255.255.255.240</code></td><td>16</td><td>14</td><td>16</td></tr>
                <tr><td><code>/29</code></td><td><code>255.255.255.248</code></td><td>8</td><td>6</td><td>32</td></tr>
                <tr><td><code>/30</code></td><td><code>255.255.255.252</code></td><td>4</td><td>2</td><td>64 (Link P2P chuẩn)</td></tr>
                <tr><td><code>/31</code></td><td><code>255.255.255.254</code></td><td>2</td><td>2 (RFC 3021)</td><td>128 (P2P tiết kiệm IP)</td></tr>
                <tr><td><code>/32</code></td><td><code>255.255.255.255</code></td><td>1</td><td>1 (Host Route)</td><td>256</td></tr>
              </tbody>
            </table>
          </div>`
        },
        {
          heading: '3. VLSM — Chia mạng có độ dài mặt nạ thay đổi',
          body: `<p>Nếu chia đều (FLSM), một đường nối giữa 2 Router (chỉ cần 2 IP) mà cấp cả mạng <code>/26</code> (62 IP) thì lãng phí 60 IP! <strong>VLSM</strong> giải quyết bằng cách cấp phát mỗi phòng ban đúng kích cỡ vừa đủ.</p>
          <div class="tip-box"><strong>Quy tắc bất di bất dịch của VLSM:</strong> Luôn <strong>sắp xếp nhu cầu từ LỚN NHẤT đến NHỎ NHẤT</strong> trước khi chia! Nếu chia phòng nhỏ trước rồi mới chia phòng lớn, rất dễ bị lệch ranh giới nhị phân (alignment) và chồng lấn dải IP.</div>
          <p style="margin-top:8px;">Ví dụ với dải <code>192.168.10.0/24</code>: Cần Kinh doanh (60 máy), Kỹ thuật (25 máy), IT (10 máy), Nối 2 Router (2 IP):</p>
          <ul>
            <li>Kinh doanh (60) → cần <code>/26</code> (62 host): <code>192.168.10.0/26</code> (0 → 63)</li>
            <li>Kỹ thuật (25) → cần <code>/27</code> (30 host): <code>192.168.10.64/27</code> (64 → 95)</li>
            <li>IT (10) → cần <code>/28</code> (14 host): <code>192.168.10.96/28</code> (96 → 111)</li>
            <li>WAN P2P (2) → cần <code>/30</code> (2 host): <code>192.168.10.112/30</code> (112 → 115)</li>
            <li>Còn trống: <code>192.168.10.116 – .255</code> để dự phòng mở rộng!</li>
          </ul>
          <p>👉 Hãy mở mục <strong>Lab Chia Mạng</strong> ở menu bên trái để tự kéo bit 32-bit, chia đôi khối CIDR và thử ngay bộ giải VLSM tự động!</p>`
        }
      ],
      check: {
        question: 'Địa chỉ 192.168.10.100/27 nằm trong mạng con nào và có Broadcast là bao nhiêu?',
        options: [
          'Network .64, Broadcast .127',
          'Network .96, Broadcast .127',
          'Network .96, Broadcast .111',
          'Network .0, Broadcast .255'
        ],
        answer: 1,
        explain: '/27 có mask 255.255.255.224 → bước nhảy = 256 − 224 = 32. Các mốc mạng: 0, 32, 64, 96, 128… Số 100 nằm giữa 96 và 127 → Network = .96, Broadcast = .127.'
      }
    },
    {
      id: 'lesson-4',
      num: 4,
      title: 'Mô hình OSI 7 tầng & Đóng gói dữ liệu',
      subtitle: 'Hiểu đường đi của dữ liệu từ ứng dụng xuống tín hiệu điện/quang — công cụ tư duy số 1 khi sửa lỗi mạng',
      duration: '14 phút',
      level: 'Trọng tâm',
      tag: 'OSI & TCP/IP',
      tagClass: 'badge-l7',
      simScenario: 'http-flow',
      objectives: [
        'Nắm vững tên, chức năng, giao thức và PDU của 7 tầng OSI.',
        'So sánh OSI 7 tầng với mô hình TCP/IP 4 tầng thực tế.',
        'Hiểu quá trình Đóng gói (Encapsulation) và Giải đóng gói (Decapsulation).'
      ],
      sections: [
        {
          heading: '1. Tại sao dân mạng phải hiểu mô hình OSI?',
          body: `<p>OSI chia việc truyền thông phức tạp thành <strong>7 tầng độc lập</strong>. Khi có sự cố "không vào được web", bạn không đoán mò — bạn kiểm tra lần lượt từ tầng 1 lên tầng 7 (cáp → link/MAC → IP/Gateway → Port/Firewall → DNS/HTTP).</p>
          <div class="table-wrap">
            <table class="data-table">
              <thead><tr><th>Tầng</th><th>Tên OSI</th><th>PDU</th><th>Giao thức / Ví dụ</th><th>TCP/IP</th></tr></thead>
              <tbody>
                <tr><td><span class="badge badge-l7">7</span></td><td>Application (Ứng dụng)</td><td>Data</td><td>HTTP/HTTPS, DNS, DHCP, SSH, FTP</td><td rowspan="3">Application</td></tr>
                <tr><td><span class="badge badge-l7">6</span></td><td>Presentation (Trình diễn)</td><td>Data</td><td>TLS/SSL mã hóa, JPEG, UTF-8, gzip</td></tr>
                <tr><td><span class="badge badge-l7">5</span></td><td>Session (Phiên)</td><td>Data</td><td>Quản lý phiên kết nối, NetBIOS, RPC</td></tr>
                <tr><td><span class="badge badge-l4">4</span></td><td>Transport (Giao vận)</td><td><strong>Segment / Datagram</strong></td><td>TCP (tin cậy), UDP (nhanh), Số Port</td><td>Transport</td></tr>
                <tr><td><span class="badge badge-l3">3</span></td><td>Network (Mạng)</td><td><strong>Packet</strong></td><td>IPv4, IPv6, ICMP, OSPF, NAT, Router</td><td>Internet</td></tr>
                <tr><td><span class="badge badge-l2">2</span></td><td>Data Link (Liên kết dữ liệu)</td><td><strong>Frame</strong></td><td>Ethernet, Wi-Fi (802.11), MAC, VLAN, Switch</td><td rowspan="2">Network Access</td></tr>
                <tr><td><span class="badge badge-l1">1</span></td><td>Physical (Vật lý)</td><td><strong>Bits</strong></td><td>Cáp đồng, quang, sóng RF, tín hiệu điện</td></tr>
              </tbody>
            </table>
          </div>
          <div class="analogy-box" style="margin-top:10px;"><strong>Mẹo nhớ 7 tầng từ trên xuống (7 → 1):</strong> <em>"<strong>A</strong>nh <strong>P</strong>húc <strong>S</strong>ẽ <strong>T</strong>ập <strong>N</strong>ói <strong>D</strong>ễ <strong>P</strong>hân biệt"</em> — hoặc từ dưới lên (1 → 7): <em>"<strong>P</strong>hi <strong>D</strong>ội <strong>N</strong>ước <strong>T</strong>ới <strong>S</strong>ân <strong>P</strong>hố <strong>A</strong>"</em> (Physical, Data Link, Network, Transport, Session, Presentation, Application).</div>`
        },
        {
          heading: '2. Đóng gói (Encapsulation) như gửi một bức thư',
          body: `<p>Khi bạn gửi một yêu cầu web (<code>GET /</code>), dữ liệu đi từ tầng 7 xuống tầng 1; mỗi tầng <strong>bọc thêm phong bì (Header)</strong> của riêng mình:</p>
          <ul>
            <li><strong>Tầng 7–5:</strong> Tạo dữ liệu ứng dụng (<code>HTTP GET /index.html</code>).</li>
            <li><strong>Tầng 4 (TCP):</strong> Bọc thêm <code>Src Port: 52341</code>, <code>Dst Port: 80</code>, <code>Seq/Ack</code> → thành <strong>Segment</strong>.</li>
            <li><strong>Tầng 3 (IP):</strong> Bọc thêm <code>Src IP: 192.168.1.10</code>, <code>Dst IP: 203.0.113.10</code>, <code>TTL: 64</code> → thành <strong>Packet</strong>.</li>
            <li><strong>Tầng 2 (Ethernet):</strong> Bọc thêm <code>Src MAC</code>, <code>Dst MAC</code> (của hop kế tiếp!) và đuôi kiểm lỗi <code>FCS</code> → thành <strong>Frame</strong>.</li>
            <li><strong>Tầng 1 (Physical):</strong> Chuyển thành chuỗi xung điện / ánh sáng / sóng radio <code>01011001…</code> chạy trên dây!</li>
          </ul>
          <p>Ở đầu nhận (máy chủ), quá trình diễn ra <strong>ngược lại (Decapsulation)</strong>: bóc từng lớp từ L1 lên L7. Riêng <strong>Router</strong> ở giữa đường chỉ bóc đến <strong>L3</strong>, đổi địa chỉ MAC (L2) mới rồi gửi tiếp — <strong>IP nguồn và IP đích giữ nguyên</strong> (trừ khi có NAT).</p>`
        }
      ],
      check: {
        question: 'Trong quá trình gói tin đi từ PC1 → Router → Web Server, thông tin nào BỊ THAY ĐỔI ở mỗi chặng (hop) qua Router (không tính NAT)?',
        options: [
          'IP nguồn và IP đích',
          'Port nguồn và Port đích TCP',
          'Địa chỉ MAC nguồn/đích (Layer 2) và giá trị TTL (giảm 1)',
          'Nội dung yêu cầu HTTP GET'
        ],
        answer: 2,
        explain: 'Địa chỉ MAC chỉ có ý nghĩa trong từng chặng mạng LAN cục bộ (hop-by-hop). Mỗi khi qua Router, Router gỡ header L2 cũ, giảm TTL đi 1, rồi bọc header L2 mới chứa MAC của chính Router và MAC của hop kế tiếp.'
      }
    },
    {
      id: 'lesson-5',
      num: 5,
      title: 'ARP, Switching & VLAN (Lớp 2)',
      subtitle: 'Cách Switch học bảng MAC, vai trò "thám tử" ARP và cách chia VLAN để cô lập Broadcast bảo mật hơn',
      duration: '16 phút',
      level: 'Thực hành',
      tag: 'L2 & VLAN',
      tagClass: 'badge-l2',
      simScenario: 'vlan-isolation',
      objectives: [
        'Giải thích chính xác cách Switch học MAC (từ Source MAC) và chuyển tiếp Frame.',
        'Hiểu từng bước ARP Request (Broadcast) và ARP Reply (Unicast).',
        'Phân biệt Access Port vs Trunk Port (802.1Q) khi cấu hình VLAN.'
      ],
      sections: [
        {
          heading: '1. Switch hoạt động thông minh như thế nào?',
          body: `<p>Mỗi cổng trên Switch ban đầu <strong>trống bảng MAC</strong> (CAM Table). Khi một frame đi vào cổng <code>Fa0/1</code>:</p>
          <ol>
            <li><strong>Học (Learn):</strong> Switch luôn đọc <strong>Source MAC</strong> của frame và ghi lại: <em>"MAC này nằm ở cổng Fa0/1"</em> (kèm bộ đếm thời gian aging ~300s).</li>
            <li><strong>Tra cứu (Forward / Filter):</strong> Switch xem <strong>Destination MAC</strong>:
              <ul>
                <li>Nếu có trong bảng MAC và ở cổng khác → Gửi thẳng (<strong>Unicast Forwarding</strong>) đúng 1 cổng đó!</li>
                <li>Nếu chưa biết MAC đích (Unknown Unicast) hoặc là Broadcast (<code>FF:FF:FF:FF:FF:FF</code>) → Nhân bản ra <strong>tất cả các cổng cùng VLAN</strong> trừ cổng nguồn (<strong>Flooding</strong>).</li>
                <li>Nếu ở chính cổng vừa nhận → Hủy frame (<strong>Filtering</strong>).</li>
              </ul>
            </li>
          </ol>`
        },
        {
          heading: '2. ARP — Cầu nối giữa IP (L3) và MAC (L2)',
          body: `<p>Bạn gõ <code>ping 192.168.1.20</code> (bạn biết IP), nhưng card mạng Ethernet cần biết <strong>MAC đích</strong> mới đóng gói được Frame L2! Giao thức <strong>ARP</strong> giải quyết việc đó:</p>
          <ul>
            <li><strong>ARP Request (Broadcast):</strong> PC1 hét lên toàn LAN: <em>"Ai có IP 192.168.1.20? Hãy trả lời cho 192.168.1.10!"</em> (Dst MAC = <code>FF:FF:FF:FF:FF:FF</code>).</li>
            <li><strong>ARP Reply (Unicast):</strong> Chỉ PC2 trả lời riêng cho PC1: <em>"Tôi là 192.168.1.20, MAC của tôi là BB:BB:BB:BB:BB:02!"</em></li>
            <li>PC1 lưu vào <strong>ARP Cache</strong> (xem bằng lệnh <code>arp -a</code>) để lần gửi sau không phải hỏi lại.</li>
          </ul>
          <div class="analogy-box"><strong>Quy tắc cực quan trọng:</strong> Khi gửi gói tin ra <strong>khác mạng LAN</strong>, PC1 <strong>KHÔNG</strong> hỏi ARP cho IP đích ở xa! PC1 hỏi ARP cho <strong>IP của Default Gateway (Router)</strong>, rồi gửi Frame tới MAC của Router.</div>`
        },
        {
          heading: '3. VLAN — Chia nhỏ Switch thành nhiều "Switch ảo"',
          body: `<p>Nếu cả công ty 200 máy dùng chung 1 mạng phẳng, gói Broadcast (ARP, DHCP) sẽ làm chậm mạng và nhân viên Kế toán có thể dò quét máy Phòng Server! <strong>VLAN (Virtual LAN - chuẩn 802.1Q)</strong> giải quyết triệt để:</p>
          <ul>
            <li><strong>Access Port:</strong> Cắm máy tính, máy in, camera — chỉ thuộc <strong>1 VLAN duy nhất</strong> (frame không gắn thẻ tag).</li>
            <li><strong>Trunk Port:</strong> Cắm giữa <em>Switch ↔ Switch</em> hoặc <em>Switch ↔ Router</em> — chở được <strong>nhiều VLAN cùng lúc</strong> nhờ chèn thêm nhãn <code>VLAN ID (4 byte 802.1Q)</code>.</li>
            <li><strong>Inter-VLAN Routing (Router-on-a-Stick):</strong> Hai VLAN khác nhau <em>không nói chuyện trực tiếp</em> qua Switch L2 được — phải đi lên Router (sub-interface <code>G0/0.10</code>, <code>G0/0.20</code>) hoặc Switch Layer 3 (SVI).</li>
          </ul>
          <div class="code-block">Switch(config)# vlan 10
Switch(config-vlan)# name KeToan
Switch(config)# interface fastEthernet 0/1
Switch(config-if)# switchport mode access
Switch(config-if)# switchport access vlan 10
Switch(config)# interface gigabitEthernet 0/1
Switch(config-if)# switchport mode trunk</div>`
        }
      ],
      check: {
        question: 'Switch nhận được một frame từ cổng Fa0/1 có Src MAC = AA:01 và Dst MAC = BB:02. Switch chưa hề biết BB:02 nằm ở đâu. Switch sẽ làm gì?',
        options: [
          'Hủy gói tin và gửi báo lỗi về Fa0/1',
          'Học AA:01 ở Fa0/1, sau đó Flood frame ra tất cả các cổng cùng VLAN (trừ Fa0/1)',
          'Học BB:02 ở Fa0/1 rồi gửi lại cổng Fa0/1',
          'Chuyển frame thẳng lên Router để hỏi DNS'
        ],
        answer: 1,
        explain: 'Switch luôn học Source MAC (AA:01 → Fa0/1). Vì chưa biết Destination MAC (BB:02), nó thực hiện Unknown Unicast Flooding ra mọi cổng khác trong cùng VLAN.'
      }
    },
    {
      id: 'lesson-6',
      num: 6,
      title: 'Định tuyến (Routing) & NAT (Lớp 3)',
      subtitle: 'Hiểu bảng định tuyến, Longest Prefix Match, Static/Default Route và cơ chế NAT giúp cả công ty ra Internet bằng 1 IP Public',
      duration: '15 phút',
      level: 'Thực hành',
      tag: 'Routing & NAT',
      tagClass: 'badge-l3',
      simScenario: 'nat-internet',
      objectives: [
        'Đọc hiểu một bảng định tuyến (Routing Table) thực tế (C, L, S, O, D).',
        'Viết đúng câu lệnh Static Route và Default Route (0.0.0.0/0).',
        'Hiểu NAT/PAT (Overload) và Port Forwarding để mở dịch vụ từ xa.'
      ],
      sections: [
        {
          heading: '1. Router đọc Bảng Định tuyến như thế nào?',
          body: `<p>Mỗi khi nhận một Packet IP, Router tra địa chỉ <strong>IP đích</strong> trong Bảng Định tuyến theo nguyên tắc <strong>Longest Prefix Match</strong> (ưu tiên tuyến có <code>/n</code> cụ thể/dài nhất! Ví dụ giữa <code>0.0.0.0/0</code>, <code>192.168.0.0/16</code> và <code>192.168.10.0/24</code>, gói tới <code>192.168.10.5</code> luôn chọn <code>/24</code>).</p>
          <div class="table-wrap">
            <table class="data-table">
              <thead><tr><th>Mã</th><th>Loại tuyến</th><th>Ý nghĩa thực tế</th></tr></thead>
              <tbody>
                <tr><td><code>C</code></td><td>Connected</td><td>Mạng gắn trực tiếp vào cổng đang <em>up/up</em> của Router (tự sinh ra).</td></tr>
                <tr><td><code>S</code></td><td>Static Route</td><td>Quản trị viên gõ tay (dùng cho mạng nhỏ, nhánh ít thay đổi).</td></tr>
                <tr><td><code>S*</code></td><td>Default Route</td><td>Tuyến mặc định <code>0.0.0.0/0</code> — "không biết đi đâu thì đẩy hết ra ISP!".</td></tr>
                <tr><td><code>O / R / B</code></td><td>Dynamic (OSPF/RIP/BGP)</td><td>Các Router tự trao đổi thông tin đường đi khi mạng lớn &amp; có nhiều đường dự phòng.</td></tr>
              </tbody>
            </table>
          </div>
          <div class="code-block">! Cú pháp Cisco IOS: ip route [mạng đích] [subnet mask] [next-hop IP hoặc cổng ra]
Router(config)# ip route 192.168.2.0 255.255.255.0 10.0.0.2
Router(config)# ip route 0.0.0.0 0.0.0.0 203.0.113.254   ! Default route ra Internet</div>`
        },
        {
          heading: '2. NAT & PAT — Vì sao 100 máy nhà/văn phòng chỉ cần 1 IP Public?',
          body: `<p>Địa chỉ Private (<code>192.168.1.x</code>) không thể định tuyến trên Internet. Khi PC gửi gói ra ngoài, Router biên thực hiện <strong>PAT (Port Address Translation — hay gọi tắt là NAT Overload)</strong>:</p>
          <ul>
            <li>Lưu lại ánh xạ: <code>192.168.1.10:52341 ↔ 203.0.113.1:41001</code> trong <strong>Bảng NAT</strong>.</li>
            <li>Đổi IP nguồn thành IP Public <code>203.0.113.1</code> trước khi đẩy ra nhà mạng.</li>
            <li>Khi Web Server trả về <code>203.0.113.1:41001</code>, Router nhìn bảng NAT và dịch ngược về đúng PC <code>192.168.1.10:52341</code>!</li>
            <li><strong>Port Forwarding (DNAT):</strong> Dùng khi bạn đặt camera/web server trong LAN và muốn người ở ngoài truy cập qua cổng Public (ví dụ <code>IP_Public:8080 → 192.168.1.50:80</code>).</li>
          </ul>
          <div class="warn-box"><strong>Bẫy thường gặp:</strong> Khi ping từ Router A sang Router B có thể mất gói dù bạn đã khai báo Static Route ở chiều đi — vì <strong>bạn quên khai báo đường về (Return Route)</strong> ở Router B! Mạng luôn phải thông <em>cả 2 chiều</em>.</div>`
        }
      ],
      check: {
        question: 'Bảng định tuyến có 3 tuyến: 0.0.0.0/0, 10.1.0.0/16 và 10.1.5.0/24. Gói tin đến 10.1.5.42 sẽ chọn tuyến nào?',
        options: [
          '0.0.0.0/0 vì là tuyến mặc định',
          '10.1.0.0/16 vì bao phủ rộng hơn',
          '10.1.5.0/24 vì có prefix dài/cụ thể nhất (Longest Prefix Match)',
          'Router chia tải đều cho cả 3 tuyến'
        ],
        answer: 2,
        explain: 'Router luôn áp dụng quy tắc Longest Prefix Match — chọn mạng đích khớp có độ dài tiền tố (/n) lớn nhất (/24 > /16 > /0).'
      }
    },
    {
      id: 'lesson-7',
      num: 7,
      title: 'TCP, UDP & Dịch vụ cốt lõi (DHCP, DNS, HTTP)',
      subtitle: 'Thuộc cổng (Port) thông dụng, bắt tay 3 bước TCP, DHCP DORA và trọn bộ đường đi khi mở 1 trang web',
      duration: '15 phút',
      level: 'Thực hành',
      tag: 'L4 & L7',
      tagClass: 'badge-l4',
      simScenario: 'http-flow',
      objectives: [
        'Phân biệt chính xác TCP và UDP để biết ứng dụng nào dùng giao thức nào.',
        'Nhớ quy trình DHCP DORA và cách DNS phân giải tên miền thành IP.',
        'Nắm vững các Port kinh điển: 22, 23, 53, 67/68, 80, 443, 3389…'
      ],
      sections: [
        {
          heading: '1. TCP vs UDP — Tin cậy hay Tốc độ?',
          body: `<div class="grid-2">
            <div class="card card-compact" style="border-top:3px solid var(--c-l4);">
              <h4 style="margin-bottom:6px;">TCP (Transmission Control Protocol)</h4>
              <ul style="font-size:12.8px;margin-left:18px;color:var(--text-secondary);">
                <li><strong>Hướng kết nối:</strong> Bắt tay 3 bước <code>SYN → SYN-ACK → ACK</code> trước khi truyền.</li>
                <li>Đảm bảo dữ liệu đủ, đúng thứ tự, tự gửi lại nếu mất gói (ACK + Seq).</li>
                <li>Dùng cho: <strong>Web (HTTP/HTTPS), SSH, Email, tải file</strong>.</li>
              </ul>
            </div>
            <div class="card card-compact" style="border-top:3px solid var(--c-l7);">
              <h4 style="margin-bottom:6px;">UDP (User Datagram Protocol)</h4>
              <ul style="font-size:12.8px;margin-left:18px;color:var(--text-secondary);">
                <li><strong>Không kết nối:</strong> Bắn dữ liệu đi ngay, không kiểm tra ACK.</li>
                <li>Độ trễ cực thấp, header siêu nhẹ (8 byte so với TCP ≥ 20 byte).</li>
                <li>Dùng cho: <strong>DNS, DHCP, gọi video/VoIP, livestream, game online</strong>.</li>
              </ul>
            </div>
          </div>`
        },
        {
          heading: '2. Các dịch vụ sống còn & Bảng Port bắt buộc nhớ',
          body: `<ul>
            <li><strong>DHCP (DORA — UDP 67/68):</strong> Tự động cấp <em>IP, Subnet Mask, Default Gateway, DNS</em> qua 4 bước: <strong>D</strong>iscover (Broadcast) → <strong>O</strong>ffer → <strong>R</strong>equest (Broadcast) → <strong>A</strong>cknowledge.</li>
            <li><strong>DNS (UDP/TCP 53):</strong> "Danh bạ điện thoại của Internet" — dịch tên miền <code>web.netlab.vn</code> thành IP <code>203.0.113.10</code>. Mẹo nhớ: <em>Ping IP được nhưng không mở được web bằng tên miền → nghi ngay DNS!</em></li>
            <li><strong>HTTP (TCP 80) / HTTPS (TCP 443):</strong> Truyền tải web. HTTPS mã hóa bằng TLS để kẻ nghe lén không đọc được mật khẩu. Mã trạng thái hay gặp: <code>200 OK</code>, <code>301/302 Redirect</code>, <code>403 Forbidden</code>, <code>404 Not Found</code>, <code>500 Server Error</code>.</li>
          </ul>
          <div class="table-wrap" style="margin-top:8px;">
            <table class="data-table">
              <thead><tr><th>Port</th><th>Giao thức</th><th>Dịch vụ</th><th>Lưu ý bảo mật / quản trị</th></tr></thead>
              <tbody>
                <tr><td><code>20/21</code></td><td>TCP</td><td>FTP</td><td>Truyền file không mã hóa — nên thay bằng SFTP (22)</td></tr>
                <tr><td><code>22</code></td><td>TCP</td><td>SSH</td><td>Điều khiển thiết bị từ xa <strong>có mã hóa</strong> (chuẩn hiện nay)</td></tr>
                <tr><td><code>23</code></td><td>TCP</td><td>Telnet</td><td>Gửi mật khẩu dạng rõ (plaintext) — <strong>tránh dùng!</strong></td></tr>
                <tr><td><code>25 / 587</code></td><td>TCP</td><td>SMTP</td><td>Gửi email</td></tr>
                <tr><td><code>53</code></td><td>UDP/TCP</td><td>DNS</td><td>UDP cho truy vấn thường, TCP cho zone transfer / phản hồi lớn</td></tr>
                <tr><td><code>67 / 68</code></td><td>UDP</td><td>DHCP</td><td>67: Server, 68: Client</td></tr>
                <tr><td><code>80 / 443</code></td><td>TCP</td><td>HTTP / HTTPS</td><td>Truy cập web thường / web bảo mật TLS</td></tr>
                <tr><td><code>3389</code></td><td>TCP/UDP</td><td>RDP</td><td>Remote Desktop Windows — <strong>không mở thẳng ra Internet!</strong></td></tr>
              </tbody>
            </table>
          </div>`
        }
      ],
      check: {
        question: 'Bạn gõ "ping 8.8.8.8" thành công 100%, nhưng mở trình duyệt gõ tên miền báo lỗi "DNS_PROBE_FINISHED_NXDOMAIN" hoặc không truy cập được. Bạn kiểm tra gì đầu tiên?',
        options: [
          'Cáp mạng bị đứt ở tầng 1',
          'Default Gateway bị xóa',
          'Cấu hình DNS Server trên máy hoặc DHCP cấp sai DNS',
          'Switch bị đầy bảng MAC'
        ],
        answer: 2,
        explain: 'Ping 8.8.8.8 thành công chứng tỏ L1 (cáp), L2 (MAC/Switch), L3 (IP/Gateway/NAT) và Internet đều thông! Lỗi chỉ nằm ở bước phân giải tên miền → kiểm tra DNS Server.'
      }
    },
    {
      id: 'lesson-8',
      num: 8,
      title: 'Cấu hình thực tế & Xử lý sự cố (Troubleshooting)',
      subtitle: 'Quy trình triển khai mạng văn phòng từ con số 0, cô lập lỗi 6 bước và bộ lệnh chẩn đoán Windows/Cisco IOS',
      duration: '14 phút',
      level: 'Thực chiến',
      tag: 'Vận hành',
      tagClass: 'badge-warn',
      simScenario: 'troubleshoot',
      objectives: [
        'Tự tin lên sơ đồ IP, VLAN, DHCP cho một văn phòng nhỏ/vừa.',
        'Áp dụng quy trình 6 bước cô lập sự cố từ Layer 1 → Layer 7.',
        'Thành thạo lệnh ipconfig, ping, tracert, arp -a, nslookup và show trên Router/Switch.'
      ],
      sections: [
        {
          heading: '1. Checklist thiết kế & cấu hình 1 văn phòng nhỏ (chuẩn đi làm)',
          body: `<ol>
            <li><strong>Quy hoạch dải IP sạch &amp; có dự phòng:</strong> Ví dụ VLAN 10 Quản trị (<code>10.10.10.0/24</code>), VLAN 20 Nhân viên (<code>10.10.20.0/24</code>), VLAN 30 Wi-Fi Khách (<code>10.10.30.0/24</code> — <em>cô lập khỏi nội bộ!</em>), VLAN 40 Camera/IoT (<code>10.10.40.0/24</code>).</li>
            <li><strong>Đặt quy ước IP cố định dễ nhớ:</strong> Gateway luôn là <code>.1</code> (hoặc <code>.254</code>); Switch/AP quản trị <code>.2 – .10</code>; Server/máy in <code>.11 – .50</code>; DHCP cấp từ <code>.100 – .240</code>.</li>
            <li><strong>Bảo mật tối thiểu ngay ngày đầu:</strong> Đổi mật khẩu mặc định admin; tắt Telnet, bật SSH; cập nhật firmware; cấu hình Firewall rule chặn Guest VLAN truy cập LAN nội bộ; lưu cấu hình (<code>write memory</code> / backup config!).</li>
            <li><strong>Ghi tài liệu (Documentation):</strong> Luôn vẽ sơ đồ cổng Switch/Router, nhãn dán đầu dây, danh sách IP/VLAN để khi có sự cố không mất 3 tiếng dò dây.</li>
          </ol>`
        },
        {
          heading: '2. Quy trình 6 bước chẩn đoán mất mạng (Bottom-Up từ L1 → L7)',
          body: `<div class="code-block">Bước 1 [L1 - Vật lý]:     Đèn cổng LAN/Switch có sáng xanh không? Dây có lỏng không?
Bước 2 [L2 - Link/VLAN]:  Interface trên Router/Switch có "up/up"? Cắm đúng VLAN chưa?
Bước 3 [L3 - IP nội bộ]:  ipconfig → Có đúng IP, Subnet Mask, Gateway không? (Tránh 169.254.x.x!)
Bước 4 [L3 - Ping đích]:  ping 127.0.0.1 (card mạng) → ping Gateway → ping 8.8.8.8 → tracert 8.8.8.8
Bước 5 [L4 - Port/FW]:    Có bị Firewall chặn cổng (80/443/22/3389) hay chưa bật dịch vụ?
Bước 6 [L7 - DNS/App]:    nslookup google.com → Kiểm tra DNS, Proxy, chứng chỉ HTTPS, log server.</div>
          <div class="tip-box" style="margin-top:10px;"><strong>Mẹo đọc kết quả ping:</strong>
            <br>• <code>Request timed out</code>: Gói đi được nhưng không thấy trả lời (Firewall chặn ICMP, rớt mạng giữa đường, hoặc <em>thiếu đường về</em>!).
            <br>• <code>Destination host unreachable</code>: Thiết bị cục bộ/Router <strong>không tìm thấy đường hoặc không hỏi được ARP</strong> (chưa cắm cáp, sai Gateway, thiếu route).
            <br>• <code>TTL expired in transit</code>: Bị <strong>vòng lặp định tuyến (Routing Loop)</strong> — hai Router cứ đá gói qua lại cho nhau!
          </div>`
        },
        {
          heading: '3. Bộ lệnh bỏ túi phải nằm lòng',
          body: `<div class="table-wrap">
            <table class="data-table">
              <thead><tr><th>Môi trường</th><th>Lệnh</th><th>Tác dụng</th></tr></thead>
              <tbody>
                <tr><td>Windows</td><td><code>ipconfig /all</code></td><td>Xem IP, Mask, Gateway, MAC, DNS, trạng thái DHCP</td></tr>
                <tr><td>Windows</td><td><code>ping -t 192.168.1.1</code></td><td>Kiểm tra kết nối &amp; độ trễ liên tục tới Gateway</td></tr>
                <tr><td>Windows</td><td><code>tracert 8.8.8.8</code></td><td>Xem từng chặng Router (hop) gói tin đi qua và nghẽn ở đâu</td></tr>
                <tr><td>Windows</td><td><code>arp -a</code></td><td>Xem bảng ánh xạ IP ↔ MAC trong bộ nhớ đệm</td></tr>
                <tr><td>Windows</td><td><code>nslookup web.netlab.vn</code></td><td>Kiểm tra phân giải DNS có trả về đúng IP không</td></tr>
                <tr><td>Cisco IOS</td><td><code>show ip interface brief</code></td><td>Xem nhanh toàn bộ cổng, IP và trạng thái up/down</td></tr>
                <tr><td>Cisco IOS</td><td><code>show ip route</code></td><td>Kiểm tra bảng định tuyến của Router</td></tr>
                <tr><td>Cisco IOS</td><td><code>show mac address-table</code></td><td>Kiểm tra Switch đang học MAC nào ở cổng nào</td></tr>
              </tbody>
            </table>
          </div>
          <p style="margin-top:10px;">👉 Hãy vào ngay mục <strong>Thực hành CLI</strong> để tự tay gõ lệnh cấu hình Router, Switch, sửa VLAN và hoàn thành 5 nhiệm vụ có hướng dẫn!</p>`
        }
      ],
      check: {
        question: 'Bạn gõ lệnh tracert đến một máy ở chi nhánh xa và thấy gói tin lặp đi lặp lại giữa 10.0.0.1 và 10.0.0.2 cho đến khi báo "TTL expired in transit". Đó là lỗi gì?',
        options: [
          'Lỗi phân giải DNS',
          'Vòng lặp định tuyến (Routing Loop) giữa hai Router',
          'Hết địa chỉ DHCP trong pool',
          'Cáp mạng bị bấm sai chuẩn T568A'
        ],
        answer: 1,
        explain: 'Routing Loop xảy ra khi Router A đẩy gói sang Router B, rồi Router B lại đẩy ngược về Router A (thường do cấu hình Static Route sai). TTL giảm 1 mỗi lần qua Router đến khi bằng 0 thì gói bị hủy để tránh nghẽn vĩnh viễn.'
      }
    }
  ];

  global.NetLab = global.NetLab || {};
  global.NetLab.LessonsData = LESSONS;
})(window);
