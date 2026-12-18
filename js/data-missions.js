/* NetLab VN — CLI Guided Missions, Quiz Bank & Troubleshooting Cases */
(function (global) {
  'use strict';

  const CLI_MISSIONS = [
    {
      id: 'm-pc-diag',
      title: '1. Chẩn đoán cơ bản trên PC (Windows CMD)',
      mode: 'pc',
      difficulty: 'Dễ',
      goal: 'Kiểm tra địa chỉ IP của máy tính, xem bảng ARP, phân giải tên miền và ping kiểm tra Gateway.',
      steps: [
        { id: 's1', text: 'Gõ lệnh xem thông tin IP/Mask/Gateway đầy đủ', hint: 'ipconfig /all', check: s => s.cmds.some(c => /^ipconfig(\s+\/all)?$/.test(c)) },
        { id: 's2', text: 'Kiểm tra kết nối tới Default Gateway 192.168.1.1', hint: 'ping 192.168.1.1', check: s => s.cmds.some(c => /^ping\s+192\.168\.1\.1$/.test(c)) },
        { id: 's3', text: 'Xem bảng ánh xạ IP ↔ MAC hiện tại', hint: 'arp -a', check: s => s.cmds.some(c => /^arp\s+-a$/.test(c)) },
        { id: 's4', text: 'Kiểm tra phân giải DNS cho web.netlab.vn', hint: 'nslookup web.netlab.vn', check: s => s.cmds.some(c => /^nslookup\s+web\.netlab\.vn$/.test(c)) }
      ]
    },
    {
      id: 'm-router-if',
      title: '2. Đặt IP & Bật cổng Router Cisco (G0/0)',
      mode: 'router',
      difficulty: 'Cơ bản',
      goal: 'Vào chế độ đặc quyền, vào cấu hình toàn cục, gán IP 192.168.10.1/24 cho cổng Gig0/0 và bật cổng (no shutdown).',
      steps: [
        { id: 's1', text: 'Vào chế độ đặc quyền (Privileged EXEC)', hint: 'enable', check: s => s.router.privEver },
        { id: 's2', text: 'Vào chế độ cấu hình toàn cục (Global Config)', hint: 'configure terminal  (hoặc conf t)', check: s => s.router.confEver },
        { id: 's3', text: 'Đặt IP 192.168.10.1 255.255.255.0 cho cổng G0/0', hint: 'int g0/0  →  ip address 192.168.10.1 255.255.255.0', check: s => s.router.ifaces['g0/0'] && s.router.ifaces['g0/0'].ip === '192.168.10.1' && s.router.ifaces['g0/0'].mask === '255.255.255.0' },
        { id: 's4', text: 'Bật cổng G0/0 hoạt động (status up)', hint: 'no shutdown  (hoặc no shut)', check: s => s.router.ifaces['g0/0'] && s.router.ifaces['g0/0'].up }
      ]
    },
    {
      id: 'm-static-route',
      title: '3. Cấu hình Static Route & Default Route',
      mode: 'router',
      difficulty: 'Trung bình',
      goal: 'Dạy Router R1 đường tới mạng chi nhánh 192.168.20.0/24 qua 10.0.0.2 và đường mặc định ra Internet qua 203.0.113.254.',
      steps: [
        { id: 's1', text: 'Thêm Static Route tới 192.168.20.0/24 qua next-hop 10.0.0.2', hint: 'conf t  →  ip route 192.168.20.0 255.255.255.0 10.0.0.2', check: s => s.router.routes.some(r => r.dest === '192.168.20.0' && r.mask === '255.255.255.0' && r.nextHop === '10.0.0.2') },
        { id: 's2', text: 'Thêm Default Route 0.0.0.0/0 qua 203.0.113.254', hint: 'ip route 0.0.0.0 0.0.0.0 203.0.113.254', check: s => s.router.routes.some(r => r.dest === '0.0.0.0' && r.mask === '0.0.0.0' && r.nextHop === '203.0.113.254') },
        { id: 's3', text: 'Kiểm tra lại bảng định tuyến', hint: 'do show ip route  (hoặc thoát ra gõ show ip route)', check: s => s.cmds.some(c => /(sh|show)\s+ip\s+route/.test(c)) }
      ]
    },
    {
      id: 'm-switch-vlan',
      title: '4. Tạo VLAN 10 & Gán cổng Access + Trunk',
      mode: 'switch',
      difficulty: 'Trung bình',
      goal: 'Tạo VLAN 10 (tên KeToan), gán cổng Fa0/1 vào VLAN 10 chế độ Access và cấu hình cổng G0/1 làm đường Trunk.',
      steps: [
        { id: 's1', text: 'Tạo VLAN 10', hint: 'en → conf t → vlan 10', check: s => Boolean(s.sw.vlans[10]) },
        { id: 's2', text: 'Đặt tên VLAN 10 là KeToan', hint: 'name KeToan', check: s => s.sw.vlans[10] && s.sw.vlans[10].name.toLowerCase() === 'ketoan' },
        { id: 's3', text: 'Gán cổng Fa0/1 sang Access VLAN 10', hint: 'int fa0/1 → switchport mode access → switchport access vlan 10', check: s => s.sw.ports['fa0/1'] && s.sw.ports['fa0/1'].mode === 'access' && s.sw.ports['fa0/1'].vlan === 10 },
        { id: 's4', text: 'Đặt cổng G0/1 làm đường Trunk', hint: 'int g0/1 → switchport mode trunk', check: s => s.sw.ports['g0/1'] && s.sw.ports['g0/1'].mode === 'trunk' }
      ]
    },
    {
      id: 'm-save-verify',
      title: '5. Xác minh & Lưu cấu hình chuẩn đi làm',
      mode: 'router',
      difficulty: 'Dễ',
      goal: 'Đổi hostname Router thành R-HCM, kiểm tra trạng thái cổng bằng show ip int brief và lưu cấu hình vào NVRAM.',
      steps: [
        { id: 's1', text: 'Đổi hostname thành R-HCM', hint: 'en → conf t → hostname R-HCM', check: s => s.router.hostname === 'R-HCM' },
        { id: 's2', text: 'Chạy lệnh kiểm tra nhanh danh sách cổng', hint: 'end → show ip interface brief  (hoặc sh ip int br)', check: s => s.cmds.some(c => /(sh|show)\s+ip\s+(int|interface)\s+(br|brief)/.test(c)) },
        { id: 's3', text: 'Lưu cấu hình chạy vào startup-config', hint: 'write memory  (hoặc copy running-config startup-config)', check: s => s.router.saved }
      ]
    }
  ];

  const QUIZ_BANK = [
    {
      id: 'q1', topic: 'Thiết bị mạng',
      question: 'Sự khác biệt quan trọng nhất giữa Switch Layer 2 và Hub là gì?',
      options: [
        'Switch chuyển tiếp dựa vào địa chỉ IP, Hub dùng MAC',
        'Switch học bảng MAC để gửi đúng cổng đích (giảm xung đột), còn Hub phát lặp ra mọi cổng',
        'Hub có tốc độ cao hơn Switch nhờ không phải đọc frame',
        'Switch chỉ chạy được Wi-Fi, Hub chạy cáp đồng'
      ],
      answer: 1,
      explain: 'Switch Layer 2 đọc Source MAC để học vị trí thiết bị và chỉ chuyển tiếp ra cổng đích (Unicast). Hub chỉ là bộ lặp tín hiệu tầng 1 nên gây xung đột liên tục.'
    },
    {
      id: 'q2', topic: 'IPv4 & Lớp mạng',
      question: 'Dải địa chỉ nào sau đây KHÔNG phải là IP Private (RFC 1918)?',
      options: ['10.25.0.1', '172.20.15.8', '172.32.10.1', '192.168.100.5'],
      answer: 2,
      explain: 'Private Lớp B chỉ nằm từ 172.16.0.0 đến 172.31.255.255 (172.16.0.0/12). Do đó 172.32.10.1 là địa chỉ Public!'
    },
    {
      id: 'q3', topic: 'Subnetting',
      question: 'Mạng /26 (Subnet Mask 255.255.255.192) có bao nhiêu địa chỉ host dùng được cho thiết bị?',
      options: ['30', '62', '64', '126'],
      answer: 1,
      explain: 'Còn 32 − 26 = 6 bit host. Tổng IP = 2⁶ = 64. Trừ 1 Network ID và 1 Broadcast → 64 − 2 = 62 host dùng được.'
    },
    {
      id: 'q4', topic: 'Subnetting',
      question: 'Bạn cần kết nối điểm-điểm giữa 2 Router (chỉ cần đúng 2 IP dùng được) theo chuẩn truyền thống. Nên chọn prefix nào tiết kiệm nhất?',
      options: ['/24', '/28', '/29', '/30'],
      answer: 3,
      explain: '/30 có 2² = 4 IP → trừ Network và Broadcast còn đúng 2 IP dùng được (tiết kiệm hơn hẳn /29 hay /28). Với thiết bị hỗ trợ RFC 3021 thậm chí có thể dùng /31.'
    },
    {
      id: 'q5', topic: 'Subnetting',
      question: 'Khi chia mạng con theo kỹ thuật VLSM, bước đầu tiên bắt buộc phải làm là gì?',
      options: [
        'Cấp phát cho mạng con nhỏ nhất trước',
        'Sắp xếp các yêu cầu phòng ban từ số lượng host LỚN NHẤT xuống NHỎ NHẤT',
        'Luôn bắt đầu từ địa chỉ 192.168.1.1',
        'Cấp phát ngẫu nhiên miễn tổng host nhỏ hơn 256'
      ],
      answer: 1,
      explain: 'Sắp xếp giảm dần theo số host giúp mỗi khối CIDR tự căn thẳng hàng ranh giới nhị phân (boundary), tránh chồng lấn IP và tối ưu không gian còn trống.'
    },
    {
      id: 'q6', topic: 'Mô hình OSI',
      question: 'PDU (đơn vị dữ liệu) ở Tầng 2 (Data Link) và Tầng 3 (Network) lần lượt có tên là gì?',
      options: ['Packet và Segment', 'Frame và Packet', 'Bits và Frame', 'Segment và Data'],
      answer: 1,
      explain: 'Thứ tự chuẩn OSI từ trên xuống: Data (L7-5) → Segment (L4) → Packet (L3) → Frame (L2) → Bits (L1).'
    },
    {
      id: 'q7', topic: 'ARP & L2',
      question: 'Khi PC1 (192.168.1.10/24) muốn ping Google (8.8.8.8), PC1 sẽ hỏi ARP cho địa chỉ IP nào?',
      options: [
        '8.8.8.8',
        'Địa chỉ IP của Default Gateway (ví dụ 192.168.1.1)',
        'Địa chỉ IP của DNS Server',
        '127.0.0.1'
      ],
      answer: 1,
      explain: 'PC1 so sánh bằng phép AND thấy 8.8.8.8 KHÁC mạng LAN 192.168.1.0/24 → nó gửi gói tới MAC của Default Gateway. Vì vậy nó phát ARP hỏi MAC của Gateway.'
    },
    {
      id: 'q8', topic: 'VLAN',
      question: 'Đường kết nối giữa 2 Switch cần truyền dữ liệu đồng thời của VLAN 10, VLAN 20 và VLAN 30. Cổng này phải cấu hình chế độ gì?',
      options: ['Access Port', 'Trunk Port (802.1Q)', 'Half-Duplex', 'Loopback Port'],
      answer: 1,
      explain: 'Access port chỉ mang 1 VLAN. Trunk port gắn thẻ chuẩn IEEE 802.1Q (4 byte) để mang nhiều VLAN cùng lúc trên một sợi cáp.'
    },
    {
      id: 'q9', topic: 'Routing',
      question: 'Trong bảng định tuyến có tuyến S* 0.0.0.0/0 [1/0] via 203.0.113.254. Ý nghĩa của 0.0.0.0/0 là gì?',
      options: [
        'Chặn toàn bộ lưu lượng đi ra ngoài',
        'Tuyến mặc định (Default Route) — mọi mạng đích không khớp tuyến cụ thể sẽ đi qua 203.0.113.254',
        'Địa chỉ Loopback kiểm tra nội bộ',
        'Tuyến chỉ áp dụng cho DHCP Broadcast'
      ],
      answer: 1,
      explain: '0.0.0.0/0 khớp với mọi địa chỉ IPv4 với độ dài tiền tố nhỏ nhất (0), đóng vai trò "lối ra mặc định" hướng tới ISP.'
    },
    {
      id: 'q10', topic: 'NAT',
      question: 'Tính năng nào trên Router cho phép hàng chục máy tính có IP 192.168.1.x cùng truy cập Internet chỉ bằng 1 địa chỉ IP Public?',
      options: ['ARP Proxy', 'PAT / NAT Overload', 'Spanning Tree (STP)', 'ICMP Echo'],
      answer: 1,
      explain: 'PAT (Port Address Translation) phân biệt các phiên của từng máy nội bộ bằng số Port nguồn khác nhau đi kèm IP Public chung.'
    },
    {
      id: 'q11', topic: 'Giao thức & Port',
      question: 'Bộ cổng (Port) chuẩn nào tương ứng đúng thứ tự: SSH, DNS, HTTP, HTTPS?',
      options: [
        '23, 53, 80, 443',
        '22, 53, 80, 443',
        '21, 67, 80, 8080',
        '22, 25, 443, 80'
      ],
      answer: 1,
      explain: 'SSH = TCP 22, DNS = UDP/TCP 53, HTTP = TCP 80, HTTPS = TCP 443. (Port 23 là Telnet — không mã hóa!)'
    },
    {
      id: 'q12', topic: 'DHCP',
      question: 'Thứ tự 4 thông điệp đúng trong quy trình cấp IP tự động DHCP (DORA) là gì?',
      options: [
        'Discover → Request → Offer → Acknowledge',
        'Offer → Discover → Request → Acknowledge',
        'Discover → Offer → Request → Acknowledge',
        'Request → Offer → Discover → Acknowledge'
      ],
      answer: 2,
      explain: 'D-O-R-A: Client Discover (Broadcast) → Server Offer → Client Request (Broadcast) → Server Acknowledge.'
    },
    {
      id: 'q13', topic: 'TCP/UDP',
      question: 'Tại sao gọi video trực tuyến (Zoom/Meet) hoặc truy vấn DNS thường ưu tiên UDP hơn TCP?',
      options: [
        'UDP tự mã hóa dữ liệu tốt hơn TCP',
        'UDP độ trễ thấp, không tốn bước bắt tay 3 bước và không gửi lại làm khựng hình/tiếng',
        'UDP có thể truyền dữ liệu mà không cần địa chỉ IP',
        'Router không hỗ trợ chuyển tiếp TCP'
      ],
      answer: 1,
      explain: 'UDP nhẹ (header 8 byte), gửi ngay không chờ ACK — phù hợp cho dữ liệu thời gian thực hoặc gói hỏi-đáp nhỏ như DNS.'
    },
    {
      id: 'q14', topic: 'Subnetting',
      question: 'Hai máy PC1 (192.168.1.50/25) và PC2 (192.168.1.140/25) có nằm cùng một mạng con (subnet) không?',
      options: [
        'Có, vì cả hai đều bắt đầu bằng 192.168.1',
        'Không, vì /25 chia đôi tại mốc 128 (.0–.127 và .128–.255)',
        'Có, nếu cắm vào cùng một Switch không có VLAN',
        'Không xác định được nếu thiếu DNS'
      ],
      answer: 1,
      explain: '/25 có bước nhảy 128 → subnet 1 là 192.168.1.0–127, subnet 2 là 192.168.1.128–255. PC1 (.50) và PC2 (.140) KHÁC mạng nên phải qua Router!'
    },
    {
      id: 'q15', topic: 'Cáp mạng',
      question: 'Hai chân dây nào mở đầu chuẩn bấm cáp mạng thông dụng T568B (chân 1 và chân 2)?',
      options: [
        'Trắng-Xanh lá, Xanh lá',
        'Trắng-Cam, Cam',
        'Trắng-Xanh dương, Xanh dương',
        'Trắng-Nâu, Nâu'
      ],
      answer: 1,
      explain: 'T568B bắt đầu bằng cặp Cam (Trắng-Cam, Cam). T568A mới bắt đầu bằng cặp Xanh lá (Trắng-Xanh lá, Xanh lá).'
    },
    {
      id: 'q16', topic: 'Xử lý sự cố',
      question: 'Trên máy tính Windows, lệnh nào vừa cho biết IP, Subnet Mask, Default Gateway vừa hiển thị địa chỉ MAC (Physical Address) và DNS Server?',
      options: ['ipconfig /all', 'ping localhost', 'netstat -r', 'route delete'],
      answer: 0,
      explain: 'ipconfig chỉ hiển thị tóm tắt (IP/Mask/Gateway), còn "ipconfig /all" hiển thị đầy đủ MAC, trạng thái DHCP, Lease time và DNS Servers.'
    },
    {
      id: 'q17', topic: 'Routing',
      question: 'Bạn cấu hình Static Route trên Router A hướng sang Router B xong, nhưng ping giữa 2 LAN vẫn báo "Request timed out". Lỗi phổ biến nhất bị bỏ quên là gì?',
      options: [
        'Quên đặt DNS trên Switch',
        'Quên cấu hình đường về (Return Route) trên Router B hướng ngược lại mạng LAN của A',
        'Đổi tên hostname Router sai chuẩn',
        'Không dùng cáp quang cho liên kết LAN'
      ],
      answer: 1,
      explain: 'Gói tin ICMP Echo Request đến được đích nhờ route ở A, nhưng gói Echo Reply không tìm thấy đường quay về A nếu B thiếu route ngược lại!'
    },
    {
      id: 'q18', topic: 'Xử lý sự cố',
      question: 'Trong header IPv4, trường TTL (Time To Live) tồn tại để làm gì?',
      options: [
        'Tăng tốc độ truyền tải khi đi qua cáp quang',
        'Giới hạn số chặng Router tối đa để ngăn gói tin chạy vòng lặp vĩnh viễn trên mạng',
        'Lưu trữ mật khẩu Wi-Fi WPA3',
        'Đánh số thứ tự byte cho TCP'
      ],
      answer: 1,
      explain: 'Mỗi Router giảm TTL đi 1. Nếu có Routing Loop, TTL sẽ về 0 → Router hủy gói và trả lại thông báo "Time Exceeded".'
    }
  ];

  const TROUBLESHOOT_CASES = [
    {
      id: 'ts1',
      title: 'Ca 1: Máy nhân viên mới chỉ nhận IP 169.254.18.92',
      symptom: 'Bạn cắm dây cho một PC mới, đèn cổng mạng vẫn sáng xanh nhưng không truy cập được cả mạng nội bộ lẫn Internet. ipconfig cho thấy IP 169.254.18.92, Gateway trống.',
      clues: ['Đèn L1 sáng bình thường → dây chưa đứt.', 'IP bắt đầu bằng 169.254.x.x (APIPA).', 'Các máy khác cùng phòng vẫn đang làm việc bình thường.'],
      question: 'Hướng xử lý chính xác nhất là gì?',
      options: [
        'Thay card mạng mới vì chip Wi-Fi bị hỏng',
        'Kiểm tra xem cổng Switch đó có gán đúng VLAN có DHCP Server không, hoặc kiểm tra pool DHCP đã đầy chưa',
        'Đổi địa chỉ DNS máy tính thành 1.1.1.1',
        'Khởi động lại Web Server của công ty'
      ],
      answer: 1,
      explain: '169.254.x.x có nghĩa là PC gửi DHCP Discover nhưng không nhận được Offer nào. Rất thường gặp khi cổng Switch bị để sai VLAN, chặn DHCP Snooping hoặc dải DHCP đã cạn!'
    },
    {
      id: 'ts2',
      title: 'Ca 2: Ping cùng phòng được, ping phòng khác rớt sạch',
      symptom: 'PC Kế toán (192.168.10.25/24) ping được máy in cùng phòng (192.168.10.50) nhưng ping Server (10.0.10.5) báo Destination host unreachable.',
      clues: ['Gateway thực của VLAN Kế toán là 192.168.10.1.', 'ipconfig trên PC hiển thị Default Gateway: 192.168.1.1.'],
      question: 'Nguyên nhân gốc rễ nằm ở đâu?',
      options: [
        'Cáp mạng PC bị bấm sai chân 4 và 5',
        'PC cấu hình sai Default Gateway (192.168.1.1 không nằm trong cùng subnet 192.168.10.0/24)',
        'Máy in 192.168.10.50 đang chặn Firewall',
        'Trình duyệt chưa xóa cache'
      ],
      answer: 1,
      explain: 'Default Gateway bắt buộc phải thuộc CÙNG mạng con với chính máy tính đó! Do điền nhầm 192.168.1.1 (khác .10.x), PC không bao giờ đẩy được gói ra khỏi LAN.',
      jumpScenario: 'troubleshoot'
    },
    {
      id: 'ts3',
      title: 'Ca 3: Chỉ ping được 8.8.8.8, không mở được trang web nào',
      symptom: 'Sáng thứ 2, một số máy văn phòng vẫn chat được bằng app cũ hoặc ping 8.8.8.8 thấy reply 25ms, nhưng Chrome mở bất kỳ tên miền nào đều lỗi không tìm thấy địa chỉ máy chủ.',
      clues: ['Ping 192.168.1.1: OK.', 'Ping 8.8.8.8: OK (25ms).', 'nslookup google.com: Timeout.'],
      question: 'Lớp nào đang gặp sự cố và bạn kiểm tra gì?',
      options: [
        'L1 — Dây cáp quang nhà mạng bị đứt',
        'L7 (DNS) — Kiểm tra máy chủ DNS nội bộ hoặc đổi DNS sang 8.8.8.8 / 1.1.1.1',
        'L2 — Switch bị vòng lặp STP',
        'L3 — Hết hạn gói NAT Public IP'
      ],
      answer: 1,
      explain: 'Ping IP ngoài Internet thành công chứng tỏ L1→L3 và NAT hoàn toàn ổn. `nslookup` timeout khẳng định vấn đề nằm ở DNS Server!'
    },
    {
      id: 'ts4',
      title: 'Ca 4: PC1 (192.168.1.10/25) và PC2 (192.168.1.200/24) cắm chung Switch',
      symptom: 'Hai kỹ thuật viên đặt IP tĩnh cho 2 máy cạnh nhau cùng cắm Switch không chia VLAN, nhưng PC1 gửi sang PC2 không phản hồi dù PC2 thấy ARP Request từ PC1.',
      clues: ['PC1 có Mask /25 (255.255.255.128) → chỉ coi .0 đến .127 là cùng mạng!', 'PC2 có Mask /24 (255.255.255.0) → coi .0 đến .255 là cùng mạng!'],
      question: 'Chuyện bất đối xứng gì đang xảy ra ở đây?',
      options: [
        'PC1 coi PC2 là KHÁC mạng nên gửi gói lên Gateway, trong khi PC2 lại coi PC1 là CÙNG mạng',
        'Hai máy bị trùng địa chỉ IP hoàn toàn',
        'Switch L2 không hỗ trợ địa chỉ .200',
        'Tốc độ cổng 100Mbps và 1Gbps xung đột'
      ],
      answer: 0,
      explain: 'Sai lệch Subnet Mask là lỗi cực khó thấy bằng mắt thường! PC1 (/25) đẩy gói lên Gateway thay vì ARP trực tiếp cho .200. Cách sửa: thống nhất Subnet Mask trên tất cả thiết bị cùng một LAN!'
    }
  ];

  global.NetLab = global.NetLab || {};
  global.NetLab.CLIMissions = CLI_MISSIONS;
  global.NetLab.QuizBank = QUIZ_BANK;
  global.NetLab.TroubleshootCases = TROUBLESHOOT_CASES;
})(window);
