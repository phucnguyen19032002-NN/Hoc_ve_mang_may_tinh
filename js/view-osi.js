/* NetLab VN — Interactive OSI 7-Layer Encapsulation / Decapsulation Visualizer */
(function (global) {
  'use strict';

  const LAYERS = [
    {
      num: 7, name: 'Application', vn: 'Ứng dụng', tcpip: 'Application', pdu: 'Data', color: '#d97706',
      device: 'PC, Server, Firewall L7', protos: 'HTTP/HTTPS, DNS, DHCP, SSH, FTP, SMTP',
      desc: 'Nơi ứng dụng người dùng tạo ra dữ liệu (ví dụ trình duyệt soạn yêu cầu GET /index.html).',
      chunk: { label: 'HTTP Data', sub: 'GET /' }
    },
    {
      num: 6, name: 'Presentation', vn: 'Trình diễn', tcpip: 'Application', pdu: 'Data', color: '#ea580c',
      device: 'PC, Server', protos: 'TLS/SSL (mã hóa), UTF-8, JSON, JPEG, gzip',
      desc: 'Định dạng, nén và mã hóa dữ liệu để bên nhận hiểu được và an toàn khi đi trên mạng.',
      chunk: { label: 'TLS/UTF-8', sub: 'Mã hóa & nén' }
    },
    {
      num: 5, name: 'Session', vn: 'Phiên', tcpip: 'Application', pdu: 'Data', color: '#c2410c',
      device: 'PC, Server', protos: 'Session Mgmt, RPC, NetBIOS',
      desc: 'Mở, duy trì và đóng các phiên làm việc giữa hai ứng dụng giao tiếp với nhau.',
      chunk: { label: 'Session ID', sub: 'Quản lý phiên' }
    },
    {
      num: 4, name: 'Transport', vn: 'Giao vận', tcpip: 'Transport', pdu: 'Segment', color: '#7c3aed',
      device: 'PC, Firewall L4, Load Balancer', protos: 'TCP (tin cậy), UDP (nhanh), Số Port',
      desc: 'Gắn Port nguồn/đích (ví dụ 52341 → 80) để biết dữ liệu thuộc ứng dụng nào; kiểm soát độ tin cậy và chia nhỏ gói.',
      chunk: { label: 'TCP Header', sub: 'Port 52341→80' }
    },
    {
      num: 3, name: 'Network', vn: 'Mạng', tcpip: 'Internet', pdu: 'Packet', color: '#2563eb',
      device: 'Router, Switch Layer 3', protos: 'IPv4, IPv6, ICMP, OSPF, BGP, NAT',
      desc: 'Định địa chỉ logic IP đầu-cuối (Src IP → Dst IP), gắn TTL và tìm đường đi xuyên qua các mạng khác nhau.',
      chunk: { label: 'IP Header', sub: '192.168.1.10→203.0.113.10' }
    },
    {
      num: 2, name: 'Data Link', vn: 'Liên kết dữ liệu', tcpip: 'Network Access', pdu: 'Frame', color: '#059669',
      device: 'Switch Layer 2, Bridge, Card mạng NIC', protos: 'Ethernet, Wi-Fi 802.11, MAC, VLAN 802.1Q, ARP',
      desc: 'Đóng gói Frame cho từng chặng LAN cục bộ với địa chỉ MAC nguồn/đích và thêm đuôi kiểm lỗi FCS (CRC).',
      chunk: { label: 'Ethernet MAC', sub: 'Hop-by-hop + FCS' }
    },
    {
      num: 1, name: 'Physical', vn: 'Vật lý', tcpip: 'Network Access', pdu: 'Bits', color: '#475569',
      device: 'Cáp đồng, Cáp quang, Sóng Wi-Fi, Hub', protos: 'Tín hiệu điện, xung ánh sáng, sóng RF',
      desc: 'Biến đổi chuỗi bit 0 và 1 thành tín hiệu vật lý thực sự để truyền qua dây cáp hoặc không khí!',
      chunk: { label: '01011001 10110010…', sub: 'Xung điện / ánh sáng' }
    }
  ];

  let state = { activeLayer: 7, direction: 'down', timer: null };

  function cleanup() {
    if (state.timer) {
      clearInterval(state.timer);
      state.timer = null;
    }
  }

  function renderOsi(container) {
    const draw = () => {
      const cur = LAYERS.find(l => l.num === state.activeLayer) || LAYERS[0];

      // Build encapsulation visual blocks
      const chunks = [];
      if (cur.num === 1) {
        chunks.push({ label: '01010110 10011011 11001010 01101100 00110101…', sub: 'Chuỗi Bit vật lý chạy trên cáp mạng', bg: '#475569' });
      } else {
        if (cur.num <= 2) chunks.push({ label: 'L2 Header', sub: 'Src/Dst MAC', bg: '#059669' });
        if (cur.num <= 3) chunks.push({ label: 'IP Header', sub: 'Src/Dst IP + TTL', bg: '#2563eb' });
        if (cur.num <= 4) chunks.push({ label: 'TCP Header', sub: 'Port 52341 → 80', bg: '#7c3aed' });
        chunks.push({ label: 'HTTP Data', sub: cur.num <= 6 ? 'Đã mã hóa TLS' : 'GET /index.html', bg: '#d97706' });
        if (cur.num <= 2) chunks.push({ label: 'FCS', sub: 'Kiểm lỗi CRC', bg: '#047857' });
      }

      container.innerHTML = `
        <div class="view-header">
          <div>
            <h1 class="view-title">Mô hình OSI 7 tầng &amp; Cơ chế Đóng gói</h1>
            <p class="view-subtitle">Nhấn từng tầng hoặc bấm "Chạy hoạt ảnh" để xem gói dữ liệu được bọc thêm Header khi gửi đi (Đóng gói) và bóc ra khi nhận (Giải đóng gói).</p>
          </div>
          <div class="row">
            <div class="tabs">
              <button class="tab-btn ${state.direction === 'down' ? 'active' : ''}" data-dir="down">↓ Gửi đi (Đóng gói)</button>
              <button class="tab-btn ${state.direction === 'up' ? 'active' : ''}" data-dir="up">↑ Nhận về (Giải đóng gói)</button>
            </div>
            <button class="btn btn-primary btn-sm" id="btn-osi-play">${state.timer ? '⏸ Dừng' : '▶ Chạy hoạt ảnh'}</button>
          </div>
        </div>

        <div class="osi-grid">
          <!-- Stack -->
          <div class="card card-compact">
            <div style="font-size:11.5px;font-weight:700;color:var(--text-muted);margin-bottom:8px;text-transform:uppercase;">7 tầng OSI (nhấn để xem)</div>
            <div class="osi-stack">
              ${LAYERS.map(l => {
                const act = l.num === state.activeLayer;
                return `
                  <button class="osi-layer-btn ${act ? 'active' : ''}" data-layer="${l.num}" style="border-color:${act ? l.color : 'var(--border)'};background:${act ? l.color + '14' : 'var(--bg-surface)'};">
                    <span class="osi-num" style="background:${l.color};">${l.num}</span>
                    <div style="flex:1;min-width:0;">
                      <div style="font-weight:700;font-size:13px;">${l.name} <span style="font-weight:500;color:var(--text-muted);">(${l.vn})</span></div>
                      <div style="font-size:11px;color:var(--text-muted);">PDU: <strong>${l.pdu}</strong> • TCP/IP: ${l.tcpip}</div>
                    </div>
                  </button>
                `;
              }).join('')}
            </div>
          </div>

          <!-- Center live encapsulation -->
          <div class="card stack-md">
            <div class="row-between">
              <div>
                <span class="badge" style="background:${cur.color};color:#fff;border-color:transparent;">Tầng ${cur.num} • ${cur.name}</span>
                <h2 style="font-size:20px;margin-top:6px;">${cur.vn} — Đơn vị dữ liệu: <span style="color:${cur.color};">${cur.pdu}</span></h2>
              </div>
            </div>

            <p style="font-size:14px;">${cur.desc}</p>

            <div>
              <div style="font-size:11.5px;font-weight:700;color:var(--text-muted);text-transform:uppercase;margin-bottom:6px;">
                Hình dạng gói dữ liệu tại Tầng ${cur.num} (${state.direction === 'down' ? 'Đóng gói từ L7 → L1' : 'Giải đóng gói từ L1 → L7'})
              </div>
              <div class="encap-wrap">
                ${chunks.map(c => `
                  <div class="encap-chunk" style="background:${c.bg};${cur.num === 1 ? 'width:100%;' : ''}">
                    <span>${c.label}</span>
                    <small>${c.sub}</small>
                  </div>
                `).join('')}
              </div>
            </div>

            <div class="table-wrap">
              <table class="data-table">
                <tbody>
                  <tr><td style="width:140px;"><strong>Giao thức tiêu biểu</strong></td><td>${cur.protos}</td></tr>
                  <tr><td><strong>Thiết bị hoạt động</strong></td><td>${cur.device}</td></tr>
                  <tr><td><strong>Ánh xạ TCP/IP</strong></td><td><span class="badge">${cur.tcpip}</span></td></tr>
                </tbody>
              </table>
            </div>
          </div>

          <!-- TCP/IP mapping summary -->
          <div class="card card-compact stack-sm">
            <div style="font-size:11.5px;font-weight:700;color:var(--text-muted);text-transform:uppercase;">So sánh với TCP/IP (4 tầng)</div>
            <div style="padding:14px 10px;border-radius:8px;background:var(--c-l7-soft);border:1px solid var(--c-l7-border);text-align:center;">
              <strong style="color:var(--c-l7);">Application</strong>
              <div style="font-size:11px;color:var(--text-secondary);">Gồm OSI tầng 7, 6, 5</div>
            </div>
            <div style="padding:12px 10px;border-radius:8px;background:var(--c-l4-soft);border:1px solid var(--c-l4-border);text-align:center;">
              <strong style="color:var(--c-l4);">Transport</strong>
              <div style="font-size:11px;color:var(--text-secondary);">Tương ứng OSI tầng 4 (TCP/UDP)</div>
            </div>
            <div style="padding:12px 10px;border-radius:8px;background:var(--c-l3-soft);border:1px solid var(--c-l3-border);text-align:center;">
              <strong style="color:var(--c-l3);">Internet</strong>
              <div style="font-size:11px;color:var(--text-secondary);">Tương ứng OSI tầng 3 (IP)</div>
            </div>
            <div style="padding:14px 10px;border-radius:8px;background:var(--c-l2-soft);border:1px solid var(--c-l2-border);text-align:center;">
              <strong style="color:var(--c-l2);">Network Access</strong>
              <div style="font-size:11px;color:var(--text-secondary);">Gồm OSI tầng 2 &amp; tầng 1</div>
            </div>

            <div class="tip-box" style="font-size:12px;margin-top:4px;">
              <strong>Mẹo thực tế:</strong> Router chỉ bóc gói lên đến <strong>Tầng 3</strong> để đổi IP/định tuyến rồi đóng lại <strong>Tầng 2</strong> mới. Switch L2 chỉ đọc đến <strong>Tầng 2</strong> (MAC).
            </div>
          </div>
        </div>
      `;

      container.querySelectorAll('[data-layer]').forEach(btn => {
        btn.addEventListener('click', () => {
          cleanup();
          state.activeLayer = Number(btn.dataset.layer);
          draw();
        });
      });

      container.querySelectorAll('[data-dir]').forEach(btn => {
        btn.addEventListener('click', () => {
          cleanup();
          state.direction = btn.dataset.dir;
          state.activeLayer = state.direction === 'down' ? 7 : 1;
          draw();
        });
      });

      container.querySelector('#btn-osi-play').addEventListener('click', () => {
        if (state.timer) {
          cleanup();
          draw();
          return;
        }
        state.timer = setInterval(() => {
          if (state.direction === 'down') {
            state.activeLayer = state.activeLayer > 1 ? state.activeLayer - 1 : 7;
          } else {
            state.activeLayer = state.activeLayer < 7 ? state.activeLayer + 1 : 1;
          }
          draw();
        }, 1200);
        draw();
      });
    };

    draw();
  }

  global.NetLab = global.NetLab || {};
  global.NetLab.ViewOsi = { render: renderOsi, cleanup };
})(window);
