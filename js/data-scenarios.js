/* NetLab VN — Topology Scenarios, Glossary & Cheat Sheets */
(function (global) {
  'use strict';

  const SCENARIOS = [
    {
      id: 'same-lan',
      name: 'Cùng mạng LAN (ARP + Switch)',
      short: 'Cùng LAN',
      badge: 'L2',
      badgeClass: 'badge-l2',
      mode: 'icmp',
      srcId: 'pc1',
      dstId: 'pc2',
      goal: 'Quan sát cách PC1 kiểm tra cùng mạng, phát gói ARP Request Broadcast, Switch học bảng MAC và gửi gói Ping (ICMP) chính xác tới PC2.',
      guide: 'Nhấn "Phát mô phỏng" (hoặc nút Bước tiếp) để xem từng gói tin di chuyển. Nhìn tab "Bảng mạng" để thấy Switch học MAC và PC1 lưu ARP Cache ngay khi gói đi qua!',
      zones: [
        { x: 40, y: 70, w: 840, h: 360, label: 'Mạng LAN Văn phòng • 192.168.1.0/24', color: '#059669', bg: 'rgba(5, 150, 105, 0.06)' }
      ],
      nodes: [
        { id: 'pc1', type: 'pc', label: 'PC1', ip: '192.168.1.10', mask: '255.255.255.0', gateway: '192.168.1.1', dns: '192.168.1.1', mac: 'AA:AA:AA:00:01:01', vlan: 1, x: 180, y: 180 },
        { id: 'sw1', type: 'switch', label: 'SW1', ip: '', mask: '', gateway: '', mac: '00:11:22:SW:01:00', x: 460, y: 255 },
        { id: 'pc2', type: 'pc', label: 'PC2', ip: '192.168.1.20', mask: '255.255.255.0', gateway: '192.168.1.1', dns: '192.168.1.1', mac: 'BB:BB:BB:00:02:02', vlan: 1, x: 740, y: 180 },
        { id: 'pc3', type: 'pc', label: 'PC3', ip: '192.168.1.30', mask: '255.255.255.0', gateway: '192.168.1.1', dns: '192.168.1.1', mac: 'CC:CC:CC:00:03:03', vlan: 1, x: 460, y: 390 }
      ],
      links: [
        { id: 'l1', a: 'pc1', b: 'sw1', portA: 'Eth0', portB: 'Fa0/1', up: true },
        { id: 'l2', a: 'pc2', b: 'sw1', portA: 'Eth0', portB: 'Fa0/2', up: true },
        { id: 'l3', a: 'pc3', b: 'sw1', portA: 'Eth0', portB: 'Fa0/3', up: true }
      ]
    },
    {
      id: 'diff-lan',
      name: 'Khác mạng LAN (Router & Gateway)',
      short: 'Khác LAN',
      badge: 'L3',
      badgeClass: 'badge-l3',
      mode: 'icmp',
      srcId: 'pc1',
      dstId: 'pc3',
      goal: 'Xem điều gì xảy ra khi PC1 (192.168.1.10/24) ping PC3 (192.168.2.20/24): PC1 KHÔNG hỏi ARP của PC3 mà gửi Frame tới Default Gateway (Router R1), Router giảm TTL và thay MAC mới!',
      guide: 'Chú ý trong bảng "Chi tiết gói tin": IP nguồn/đích giữ nguyên xuyên suốt, nhưng MAC nguồn/đích thay đổi hoàn toàn sau khi đi qua Router R1!',
      zones: [
        { x: 30, y: 80, w: 370, h: 340, label: 'LAN A • 192.168.1.0/24', color: '#2563eb', bg: 'rgba(37, 99, 235, 0.06)' },
        { x: 520, y: 80, w: 370, h: 340, label: 'LAN B • 192.168.2.0/24', color: '#7c3aed', bg: 'rgba(124, 58, 237, 0.06)' }
      ],
      nodes: [
        { id: 'pc1', type: 'pc', label: 'PC1', ip: '192.168.1.10', mask: '255.255.255.0', gateway: '192.168.1.1', dns: '8.8.8.8', mac: 'AA:AA:AA:01:01:10', vlan: 1, x: 115, y: 255 },
        { id: 'sw1', type: 'switch', label: 'SW-A', ip: '', mask: '', gateway: '', mac: '00:11:22:SW:A0:00', x: 275, y: 255 },
        { id: 'r1', type: 'router', label: 'R1', ip: '192.168.1.1', mask: '255.255.255.0', gateway: '', mac: 'RR:00:01:00:00:01', x: 460, y: 255,
          interfaces: {
            sw1: { name: 'G0/0', ip: '192.168.1.1', mask: '255.255.255.0', mac: 'RR:00:01:00:00:01' },
            sw2: { name: 'G0/1', ip: '192.168.2.1', mask: '255.255.255.0', mac: 'RR:00:02:00:00:01' }
          },
          routes: [
            { dest: '192.168.1.0', mask: '255.255.255.0', type: 'C', nextHop: 'Trực tiếp', iface: 'G0/0' },
            { dest: '192.168.2.0', mask: '255.255.255.0', type: 'C', nextHop: 'Trực tiếp', iface: 'G0/1' }
          ]
        },
        { id: 'sw2', type: 'switch', label: 'SW-B', ip: '', mask: '', gateway: '', mac: '00:11:22:SW:B0:00', x: 645, y: 255 },
        { id: 'pc3', type: 'pc', label: 'PC3', ip: '192.168.2.20', mask: '255.255.255.0', gateway: '192.168.2.1', dns: '8.8.8.8', mac: 'CC:CC:CC:02:02:20', vlan: 1, x: 805, y: 255 }
      ],
      links: [
        { id: 'l1', a: 'pc1', b: 'sw1', portA: 'Eth0', portB: 'Fa0/1', up: true },
        { id: 'l2', a: 'sw1', b: 'r1', portA: 'G0/1', portB: 'G0/0', up: true },
        { id: 'l3', a: 'r1', b: 'sw2', portA: 'G0/1', portB: 'G0/1', up: true },
        { id: 'l4', a: 'sw2', b: 'pc3', portA: 'Fa0/1', portB: 'Eth0', up: true }
      ]
    },
    {
      id: 'dhcp-dora',
      name: 'Cấp IP tự động (DHCP DORA)',
      short: 'DHCP DORA',
      badge: 'L7',
      badgeClass: 'badge-l7',
      mode: 'dhcp',
      srcId: 'pc_new',
      dstId: 'dhcp1',
      goal: 'Mô phỏng 4 bước xin địa chỉ IP tự động (Discover → Offer → Request → Acknowledge) khi một máy tính mới vừa cắm dây mạng.',
      guide: 'Chú ý ban đầu máy "PC-Mới" chưa có IP (0.0.0.0), nên phải gửi Broadcast (255.255.255.255). Sau bước ACK, hãy bấm vào PC-Mới để xem nó đã tự nhận được IP/Mask/Gateway/DNS!',
      zones: [
        { x: 40, y: 70, w: 840, h: 360, label: 'Mạng LAN có DHCP Server • 192.168.10.0/24', color: '#d97706', bg: 'rgba(217, 119, 6, 0.06)' }
      ],
      nodes: [
        { id: 'pc_new', type: 'pc', label: 'PC-Mới', ip: '0.0.0.0', mask: '0.0.0.0', gateway: '', dns: '', mac: 'DD:DD:DD:00:09:99', vlan: 1, x: 170, y: 255, leaseTarget: { ip: '192.168.10.101', mask: '255.255.255.0', gateway: '192.168.10.1', dns: '192.168.10.2' } },
        { id: 'sw1', type: 'switch', label: 'SW1', ip: '', mask: '', gateway: '', mac: '00:11:22:SW:10:00', x: 460, y: 255 },
        { id: 'dhcp1', type: 'server', label: 'DHCP Server', ip: '192.168.10.2', mask: '255.255.255.0', gateway: '192.168.10.1', dns: '192.168.10.2', mac: 'SS:SS:DD:00:10:02', vlan: 1, x: 740, y: 175 },
        { id: 'pc_other', type: 'pc', label: 'PC-Khác', ip: '192.168.10.50', mask: '255.255.255.0', gateway: '192.168.10.1', dns: '192.168.10.2', mac: 'EE:EE:EE:00:10:50', vlan: 1, x: 740, y: 345 }
      ],
      links: [
        { id: 'l1', a: 'pc_new', b: 'sw1', portA: 'Eth0', portB: 'Fa0/1', up: true },
        { id: 'l2', a: 'sw1', b: 'dhcp1', portA: 'Fa0/10', portB: 'Eth0', up: true },
        { id: 'l3', a: 'sw1', b: 'pc_other', portA: 'Fa0/2', portB: 'Eth0', up: true }
      ]
    },
    {
      id: 'http-flow',
      name: 'Truy cập Web (DNS + TCP + HTTP)',
      short: 'DNS+TCP+HTTP',
      badge: 'Full',
      badgeClass: 'badge-l4',
      mode: 'http',
      srcId: 'pc1',
      dstId: 'web1',
      goal: 'Xem trọn vẹn chuyện gì xảy ra khi bạn gõ "http://web.netlab.vn" vào trình duyệt: hỏi DNS → bắt tay 3 bước TCP (SYN, SYN-ACK, ACK) → gửi HTTP GET → nhận HTTP 200 OK!',
      guide: 'Đây là quy trình phỏng vấn & thực tế kinh điển nhất. Hãy đọc kỹ phần Port nguồn/đích và cờ TCP (Flags) ở khung "Chi tiết gói tin" bên phải!',
      zones: [
        { x: 26, y: 80, w: 320, h: 340, label: 'Mạng nội bộ • 192.168.1.0/24', color: '#2563eb', bg: 'rgba(37, 99, 235, 0.06)' },
        { x: 540, y: 70, w: 355, h: 360, label: 'Internet / Data Center • 203.0.113.0/24', color: '#d97706', bg: 'rgba(217, 119, 6, 0.06)' }
      ],
      nodes: [
        { id: 'pc1', type: 'pc', label: 'PC1', ip: '192.168.1.10', mask: '255.255.255.0', gateway: '192.168.1.1', dns: '203.0.113.53', mac: 'AA:AA:AA:01:01:10', vlan: 1, x: 115, y: 255 },
        { id: 'sw1', type: 'switch', label: 'SW1', ip: '', mask: '', gateway: '', mac: '00:11:22:SW:01:00', x: 265, y: 255 },
        { id: 'r1', type: 'router', label: 'Router Biên', ip: '192.168.1.1', mask: '255.255.255.0', gateway: '', mac: 'RR:00:01:AA:00:01', x: 440, y: 255,
          interfaces: {
            sw1: { name: 'LAN G0/0', ip: '192.168.1.1', mask: '255.255.255.0', mac: 'RR:00:01:AA:00:01' },
            inet: { name: 'WAN G0/1', ip: '203.0.113.1', mask: '255.255.255.0', mac: 'RR:00:02:BB:00:01' }
          },
          routes: [
            { dest: '192.168.1.0', mask: '255.255.255.0', type: 'C', nextHop: 'Trực tiếp', iface: 'G0/0' },
            { dest: '0.0.0.0', mask: '0.0.0.0', type: 'S*', nextHop: '203.0.113.254', iface: 'G0/1' }
          ]
        },
        { id: 'inet', type: 'cloud', label: 'ISP / Internet', ip: '203.0.113.254', mask: '255.255.255.0', gateway: '', mac: 'II:SP:00:00:00:FE', x: 620, y: 255 },
        { id: 'dns1', type: 'dns', label: 'DNS Server', ip: '203.0.113.53', mask: '255.255.255.0', gateway: '203.0.113.254', mac: 'DD:NS:00:00:00:53', x: 800, y: 155, domain: 'web.netlab.vn', resolvesTo: '203.0.113.10' },
        { id: 'web1', type: 'server', label: 'Web Server', ip: '203.0.113.10', mask: '255.255.255.0', gateway: '203.0.113.254', mac: 'WW:EB:00:00:00:10', x: 800, y: 345, hostname: 'web.netlab.vn' }
      ],
      links: [
        { id: 'l1', a: 'pc1', b: 'sw1', portA: 'Eth0', portB: 'Fa0/1', up: true },
        { id: 'l2', a: 'sw1', b: 'r1', portA: 'G0/1', portB: 'G0/0', up: true },
        { id: 'l3', a: 'r1', b: 'inet', portA: 'G0/1', portB: 'Gi1/0', up: true },
        { id: 'l4', a: 'inet', b: 'dns1', portA: 'Gi1/1', portB: 'Eth0', up: true },
        { id: 'l5', a: 'inet', b: 'web1', portA: 'Gi1/2', portB: 'Eth0', up: true }
      ]
    },
    {
      id: 'nat-internet',
      name: 'NAT/PAT ra Internet (Private → Public)',
      short: 'NAT/PAT',
      badge: 'NAT',
      badgeClass: 'badge-l3',
      mode: 'nat',
      srcId: 'pc1',
      dstId: 'web1',
      goal: 'Xem Router gia đình/văn phòng dịch IP Private (192.168.1.10:52341) sang IP Public (203.0.113.1:41001) để ra Internet và dịch ngược khi gói trả lời quay về.',
      guide: 'Chuyển sang tab "Bảng mạng" sau bước Router biên để quan sát Bảng dịch địa chỉ NAT (NAT Translation Table) hoạt động trực tiếp!',
      zones: [
        { x: 30, y: 75, w: 340, h: 350, label: 'Mạng Private (RFC 1918) • 192.168.1.0/24', color: '#059669', bg: 'rgba(5, 150, 105, 0.06)' },
        { x: 540, y: 75, w: 350, h: 350, label: 'Internet (Public IP)', color: '#ea580c', bg: 'rgba(234, 88, 12, 0.06)' }
      ],
      nodes: [
        { id: 'pc1', type: 'pc', label: 'PC1', ip: '192.168.1.10', mask: '255.255.255.0', gateway: '192.168.1.1', dns: '8.8.8.8', mac: 'AA:AA:AA:01:01:10', vlan: 1, x: 115, y: 175 },
        { id: 'pc2', type: 'pc', label: 'Laptop', ip: '192.168.1.15', mask: '255.255.255.0', gateway: '192.168.1.1', dns: '8.8.8.8', mac: 'AA:BB:CC:01:01:15', vlan: 1, x: 115, y: 340 },
        { id: 'sw1', type: 'switch', label: 'SW1', ip: '', mask: '', gateway: '', mac: '00:11:22:SW:01:00', x: 280, y: 255 },
        { id: 'r1', type: 'router', label: 'NAT Router', ip: '192.168.1.1', publicIp: '203.0.113.1', natEnabled: true, mask: '255.255.255.0', gateway: '', mac: 'RR:NA:01:00:00:01', x: 455, y: 255,
          interfaces: {
            sw1: { name: 'Inside G0/0', ip: '192.168.1.1', mask: '255.255.255.0', mac: 'RR:NA:01:00:00:01' },
            inet: { name: 'Outside G0/1', ip: '203.0.113.1', mask: '255.255.255.0', mac: 'RR:NA:02:00:00:01' }
          },
          routes: [
            { dest: '192.168.1.0', mask: '255.255.255.0', type: 'C', nextHop: 'Trực tiếp', iface: 'G0/0' },
            { dest: '0.0.0.0', mask: '0.0.0.0', type: 'S*', nextHop: '203.0.113.254', iface: 'G0/1' }
          ]
        },
        { id: 'inet', type: 'cloud', label: 'Internet', ip: '203.0.113.254', mask: '255.255.255.0', gateway: '', mac: 'II:SP:00:00:00:FE', x: 635, y: 255 },
        { id: 'web1', type: 'server', label: 'Máy chủ Web', ip: '198.51.100.80', mask: '255.255.255.0', gateway: '198.51.100.1', mac: 'WW:WW:00:00:00:80', x: 805, y: 255 }
      ],
      links: [
        { id: 'l1', a: 'pc1', b: 'sw1', portA: 'Eth0', portB: 'Fa0/1', up: true },
        { id: 'l2', a: 'pc2', b: 'sw1', portA: 'Eth0', portB: 'Fa0/2', up: true },
        { id: 'l3', a: 'sw1', b: 'r1', portA: 'G0/1', portB: 'G0/0', up: true },
        { id: 'l4', a: 'r1', b: 'inet', portA: 'G0/1', portB: 'WAN', up: true },
        { id: 'l5', a: 'inet', b: 'web1', portA: 'Core', portB: 'Eth0', up: true }
      ]
    },
    {
      id: 'vlan-isolation',
      name: 'VLAN & Cách ly Broadcast (802.1Q)',
      short: 'VLAN',
      badge: 'VLAN',
      badgeClass: 'badge-l2',
      mode: 'icmp',
      srcId: 'pc_kt1',
      dstId: 'pc_it1',
      goal: 'Chứng minh hai máy cắm chung một Switch nhưng khác VLAN (VLAN 10 Kế toán vs VLAN 20 Kỹ thuật) sẽ KHÔNG giao tiếp trực tiếp được ở tầng 2 — bắt buộc phải có Router Inter-VLAN!',
      guide: 'Chạy thử mô phỏng mặc định (sẽ bị CHẶN do khác VLAN và chưa có Router), sau đó thử bấm vào PC-KT2 (cùng VLAN 10) đổi đích để thấy gói tin chạy thông ngay!',
      zones: [
        { x: 40, y: 65, w: 340, h: 365, label: 'VLAN 10 — Kế toán (192.168.10.0/24)', color: '#2563eb', bg: 'rgba(37, 99, 235, 0.06)' },
        { x: 540, y: 65, w: 340, h: 365, label: 'VLAN 20 — Kỹ thuật (192.168.20.0/24)', color: '#7c3aed', bg: 'rgba(124, 58, 237, 0.06)' }
      ],
      nodes: [
        { id: 'pc_kt1', type: 'pc', label: 'KT-01', ip: '192.168.10.10', mask: '255.255.255.0', gateway: '192.168.10.1', dns: '8.8.8.8', mac: 'AA:10:00:00:00:10', vlan: 10, x: 150, y: 170 },
        { id: 'pc_kt2', type: 'pc', label: 'KT-02', ip: '192.168.10.20', mask: '255.255.255.0', gateway: '192.168.10.1', dns: '8.8.8.8', mac: 'AA:10:00:00:00:20', vlan: 10, x: 150, y: 340 },
        { id: 'sw1', type: 'switch', label: 'SW-VLAN', ip: '', mask: '', gateway: '', mac: '00:11:22:VL:00:01', x: 460, y: 255 },
        { id: 'pc_it1', type: 'pc', label: 'IT-01', ip: '192.168.20.10', mask: '255.255.255.0', gateway: '192.168.20.1', dns: '8.8.8.8', mac: 'BB:20:00:00:00:10', vlan: 20, x: 770, y: 170 },
        { id: 'pc_it2', type: 'pc', label: 'IT-02', ip: '192.168.20.20', mask: '255.255.255.0', gateway: '192.168.20.1', dns: '8.8.8.8', mac: 'BB:20:00:00:00:20', vlan: 20, x: 770, y: 340 }
      ],
      links: [
        { id: 'l1', a: 'pc_kt1', b: 'sw1', portA: 'Eth0', portB: 'Fa0/1 (V10)', up: true, vlan: 10 },
        { id: 'l2', a: 'pc_kt2', b: 'sw1', portA: 'Eth0', portB: 'Fa0/2 (V10)', up: true, vlan: 10 },
        { id: 'l3', a: 'sw1', b: 'pc_it1', portA: 'Fa0/10 (V20)', portB: 'Eth0', up: true, vlan: 20 },
        { id: 'l4', a: 'sw1', b: 'pc_it2', portA: 'Fa0/11 (V20)', portB: 'Eth0', up: true, vlan: 20 }
      ]
    },
    {
      id: 'troubleshoot',
      name: 'Sự cố thực tế: Tìm & sửa lỗi mất Ping!',
      short: 'Sửa lỗi',
      badge: 'Lab',
      badgeClass: 'badge-danger',
      mode: 'icmp',
      srcId: 'pc1',
      dstId: 'srv1',
      goal: 'PC1 đang KHÔNG ping được Server! Hãy chạy mô phỏng để đọc lỗi, bấm vào PC1 (hoặc cáp mạng) để kiểm tra cấu hình Default Gateway/Subnet Mask, sửa lại cho đúng và ping lại!',
      guide: 'Gợi ý nhỏ: Hãy kiểm tra kỹ địa chỉ Default Gateway của PC1 so với cổng G0/0 của Router R1 (192.168.1.1)! Sửa xong nhấn "Lưu & Chạy lại".',
      zones: [
        { x: 30, y: 80, w: 365, h: 340, label: 'LAN Văn phòng • 192.168.1.0/24', color: '#e11d48', bg: 'rgba(225, 29, 72, 0.05)' },
        { x: 525, y: 80, w: 365, h: 340, label: 'Phòng Server • 10.0.10.0/24', color: '#059669', bg: 'rgba(5, 150, 105, 0.06)' }
      ],
      nodes: [
        { id: 'pc1', type: 'pc', label: 'PC1', ip: '192.168.1.15', mask: '255.255.255.0', gateway: '192.168.1.254', dns: '8.8.8.8', mac: 'AA:AA:AA:01:01:15', vlan: 1, x: 115, y: 255 },
        { id: 'sw1', type: 'switch', label: 'SW1', ip: '', mask: '', gateway: '', mac: '00:11:22:SW:01:00', x: 270, y: 255 },
        { id: 'r1', type: 'router', label: 'R1', ip: '192.168.1.1', mask: '255.255.255.0', gateway: '', mac: 'RR:00:01:00:00:01', x: 460, y: 255,
          interfaces: {
            sw1: { name: 'G0/0', ip: '192.168.1.1', mask: '255.255.255.0', mac: 'RR:00:01:00:00:01' },
            sw2: { name: 'G0/1', ip: '10.0.10.1', mask: '255.255.255.0', mac: 'RR:00:10:00:00:01' }
          },
          routes: [
            { dest: '192.168.1.0', mask: '255.255.255.0', type: 'C', nextHop: 'Trực tiếp', iface: 'G0/0' },
            { dest: '10.0.10.0', mask: '255.255.255.0', type: 'C', nextHop: 'Trực tiếp', iface: 'G0/1' }
          ]
        },
        { id: 'sw2', type: 'switch', label: 'SW-SRV', ip: '', mask: '', gateway: '', mac: '00:11:22:SW:10:00', x: 650, y: 255 },
        { id: 'srv1', type: 'server', label: 'App Server', ip: '10.0.10.50', mask: '255.255.255.0', gateway: '10.0.10.1', dns: '8.8.8.8', mac: 'SS:10:00:00:00:50', vlan: 1, x: 805, y: 255 }
      ],
      links: [
        { id: 'l1', a: 'pc1', b: 'sw1', portA: 'Eth0', portB: 'Fa0/1', up: true },
        { id: 'l2', a: 'sw1', b: 'r1', portA: 'G0/1', portB: 'G0/0', up: true },
        { id: 'l3', a: 'r1', b: 'sw2', portA: 'G0/1', portB: 'G0/1', up: true },
        { id: 'l4', a: 'sw2', b: 'srv1', portA: 'Fa0/5', portB: 'Eth0', up: true }
      ]
    },
    {
      id: 'sandbox',
      name: 'Tự thiết kế (Sandbox)',
      short: 'Tự vẽ',
      badge: 'Free',
      badgeClass: 'badge-l1',
      mode: 'icmp',
      srcId: 'pc1',
      dstId: 'pc2',
      goal: 'Tự do kéo thả thiết bị, thêm PC/Switch/Router/Server, nối dây cáp, đặt địa chỉ IP/Mask/Gateway và chạy Ping thật!',
      guide: 'Dùng thanh công cụ "+ PC", "+ Switch", "+ Router", "Nối dây" trên canvas. Nhấp vào dây cáp để Bật/Tắt (giả lập đứt cáp). Nhấp thiết bị để sửa IP/Subnet Mask/Gateway.',
      zones: [],
      nodes: [
        { id: 'pc1', type: 'pc', label: 'PC1', ip: '192.168.1.10', mask: '255.255.255.0', gateway: '192.168.1.1', dns: '8.8.8.8', mac: 'AA:AA:AA:00:10:01', vlan: 1, x: 200, y: 255 },
        { id: 'sw1', type: 'switch', label: 'SW1', ip: '', mask: '', gateway: '', mac: '00:11:22:SW:01:00', x: 460, y: 255 },
        { id: 'pc2', type: 'pc', label: 'PC2', ip: '192.168.1.20', mask: '255.255.255.0', gateway: '192.168.1.1', dns: '8.8.8.8', mac: 'BB:BB:BB:00:20:02', vlan: 1, x: 720, y: 255 }
      ],
      links: [
        { id: 'l1', a: 'pc1', b: 'sw1', portA: 'Eth0', portB: 'Fa0/1', up: true },
        { id: 'l2', a: 'sw1', b: 'pc2', portA: 'Fa0/2', portB: 'Eth0', up: true }
      ]
    }
  ];

  const GLOSSARY = [
    { term: 'ARP (Address Resolution Protocol)', tag: 'L2/L3', def: 'Giao thức tìm địa chỉ MAC tương ứng với một địa chỉ IPv4 trong cùng mạng LAN. Request gửi Broadcast, Reply gửi Unicast.' },
    { term: 'Broadcast Domain', tag: 'L2', def: 'Phạm vi mà một gói tin Broadcast (FF:FF:FF:FF:FF:FF) lan tỏa đến được. Switch giữ nguyên 1 Broadcast Domain; Router và VLAN chia tách Broadcast Domain.' },
    { term: 'CIDR (Classless Inter-Domain Routing)', tag: 'L3', def: 'Cách ký hiệu địa chỉ mạng không phụ thuộc lớp cứng A/B/C, dùng dấu gạch chéo /n (ví dụ 192.168.1.0/24 có 24 bit mạng).' },
    { term: 'Collision Domain', tag: 'L1/L2', def: 'Phạm vi các thiết bị có thể xung đột tín hiệu nếu truyền cùng lúc. Hub gom chung 1 Collision Domain; mỗi cổng Switch tách riêng 1 Collision Domain.' },
    { term: 'Default Gateway', tag: 'L3', def: 'Địa chỉ IP của Router nội bộ mà máy tính gửi gói tin tới khi nhận thấy địa chỉ IP đích nằm NGOÀI mạng con (subnet) hiện tại.' },
    { term: 'DHCP (Dynamic Host Configuration Protocol)', tag: 'L7', def: 'Dịch vụ tự động cấp phát IP, Subnet Mask, Default Gateway và DNS cho máy trạm theo quy trình 4 bước DORA (UDP 67/68).' },
    { term: 'DNS (Domain Name System)', tag: 'L7', def: 'Hệ thống phân giải tên miền dễ nhớ (ví dụ web.netlab.vn) sang địa chỉ IP (203.0.113.10) qua cổng 53.' },
    { term: 'Encapsulation (Đóng gói)', tag: 'OSI', def: 'Quá trình dữ liệu đi từ tầng cao xuống tầng thấp, mỗi tầng thêm tiêu đề (header) riêng: Data → Segment → Packet → Frame → Bits.' },
    { term: 'Full-Duplex', tag: 'L1/L2', def: 'Chế độ gửi và nhận dữ liệu đồng thời trên cùng một đường truyền (tiêu chuẩn của Switch hiện đại), loại bỏ xung đột.' },
    { term: 'ICMP', tag: 'L3', def: 'Giao thức báo cáo lỗi và kiểm tra kết nối mạng. Lệnh ping (Echo Request/Reply) và tracert sử dụng ICMP.' },
    { term: 'MAC Address', tag: 'L2', def: 'Địa chỉ vật lý 48-bit (12 ký tự hex, ví dụ AA:BB:CC:11:22:33) gắn trên card mạng NIC, chỉ có ý nghĩa trong phạm vi mạng LAN cục bộ.' },
    { term: 'NAT / PAT', tag: 'L3/L4', def: 'Dịch địa chỉ IP Private sang IP Public khi ra Internet. PAT (Overload) dùng kèm số Port để hàng chục/hàng trăm máy dùng chung 1 IP Public.' },
    { term: 'Static Route & Default Route', tag: 'L3', def: 'Đường định tuyến do quản trị viên cấu hình tay trên Router. Default Route là 0.0.0.0/0 — đường thoát cho mọi mạng không khớp cụ thể.' },
    { term: 'Subnet Mask', tag: 'L3', def: 'Dãy 32-bit phân tách đâu là phần Mạng (bit 1) và đâu là phần Host (bit 0) của một địa chỉ IPv4.' },
    { term: 'TCP 3-Way Handshake', tag: 'L4', def: 'Cơ chế thiết lập kết nối tin cậy giữa Client và Server qua 3 gói tin: SYN → SYN-ACK → ACK.' },
    { term: 'TTL (Time To Live)', tag: 'L3', def: 'Bộ đếm giới hạn số Router mà gói tin được phép đi qua (Linux/macOS thường 64, Windows 128). Mỗi Router trừ 1 để chống vòng lặp vô hạn.' },
    { term: 'VLAN (802.1Q)', tag: 'L2', def: 'Mạng LAN ảo chia một Switch vật lý thành nhiều mạng độc lập về Broadcast và bảo mật. Access port thuộc 1 VLAN; Trunk port chở nhiều VLAN.' },
    { term: 'VLSM', tag: 'L3', def: 'Variable Length Subnet Mask — kỹ thuật chia các mạng con có kích thước khác nhau từ một dải gốc để tiết kiệm tối đa địa chỉ IP.' }
  ];

  const CHEAT_PORTS = [
    { port: '20 / 21', proto: 'TCP', name: 'FTP', note: 'Truyền file (không mã hóa)' },
    { port: '22', proto: 'TCP', name: 'SSH / SFTP', note: 'Quản trị & truyền file mã hóa' },
    { port: '23', proto: 'TCP', name: 'Telnet', note: 'Cũ, không an toàn' },
    { port: '25', proto: 'TCP', name: 'SMTP', note: 'Gửi email' },
    { port: '53', proto: 'UDP/TCP', name: 'DNS', note: 'Phân giải tên miền' },
    { port: '67 / 68', proto: 'UDP', name: 'DHCP', note: 'Cấp phát IP tự động' },
    { port: '80', proto: 'TCP', name: 'HTTP', note: 'Web không mã hóa' },
    { port: '123', proto: 'UDP', name: 'NTP', note: 'Đồng bộ thời gian hệ thống' },
    { port: '161 / 162', proto: 'UDP', name: 'SNMP', note: 'Giám sát thiết bị mạng' },
    { port: '443', proto: 'TCP', name: 'HTTPS', note: 'Web bảo mật TLS/SSL' },
    { port: '445', proto: 'TCP', name: 'SMB', note: 'Chia sẻ file Windows LAN' },
    { port: '3389', proto: 'TCP/UDP', name: 'RDP', note: 'Remote Desktop Windows' }
  ];

  const T568B_PINS = [
    { pin: 1, name: 'Trắng - Cam', color: '#fed7aa', stripe: '#f97316', role: 'TX+' },
    { pin: 2, name: 'Cam', color: '#f97316', stripe: null, role: 'TX-' },
    { pin: 3, name: 'Trắng - Xanh lá', color: '#bbf7d0', stripe: '#16a34a', role: 'RX+' },
    { pin: 4, name: 'Xanh dương', color: '#2563eb', stripe: null, role: 'PoE / Dự phòng' },
    { pin: 5, name: 'Trắng - Xanh dương', color: '#bfdbfe', stripe: '#2563eb', role: 'PoE / Dự phòng' },
    { pin: 6, name: 'Xanh lá', color: '#16a34a', stripe: null, role: 'RX-' },
    { pin: 7, name: 'Trắng - Nâu', color: '#e7d5c9', stripe: '#78350f', role: 'PoE / Dự phòng' },
    { pin: 8, name: 'Nâu', color: '#78350f', stripe: null, role: 'PoE / Dự phòng' }
  ];

  global.NetLab = global.NetLab || {};
  global.NetLab.ScenariosData = SCENARIOS;
  global.NetLab.GlossaryData = GLOSSARY;
  global.NetLab.CheatPorts = CHEAT_PORTS;
  global.NetLab.T568BPins = T568B_PINS;
})(window);
