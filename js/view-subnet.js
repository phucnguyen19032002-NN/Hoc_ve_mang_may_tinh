/* NetLab VN — Interactive IPv4 Classful, CIDR 32-Bit Binary, Split/Join, VLSM & Drill Lab */
(function (global) {
  'use strict';

  const IPMath = global.NetLab.IPMath;
  const PALETTE = ['#2563eb', '#7c3aed', '#059669', '#d97706', '#0891b2', '#e11d48', '#4f46e5', '#0d9488'];

  const state = {
    tab: 'cidr', // cidr | split | vlsm | drill
    ip: '192.168.10.135',
    cidr: 26,
    splitBaseIp: '192.168.1.0',
    splitBaseCidr: 24,
    splitBlocks: [{ id: 'b0', netInt: IPMath.ipToInt('192.168.1.0'), cidr: 24, label: 'Mạng gốc' }],
    vlsmBase: '192.168.10.0/24',
    vlsmReqs: [
      { id: 1, name: 'Kinh doanh', hosts: 60 },
      { id: 2, name: 'Kỹ thuật', hosts: 25 },
      { id: 3, name: 'IT / Quản trị', hosts: 10 },
      { id: 4, name: 'WAN P2P (R1–R2)', hosts: 2 }
    ],
    vlsmSeq: 5,
    drillDiff: 'easy',
    drillProb: null,
    drillScore: { ok: 0, total: 0 },
    drillResult: null
  };

  function generateDrill(diff) {
    const rand = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;
    let ip, cidr;
    if (diff === 'easy') {
      ip = `192.168.${rand(1, 50)}.${rand(10, 240)}`;
      cidr = rand(24, 29);
    } else if (diff === 'medium') {
      ip = `172.${rand(16, 31)}.${rand(0, 250)}.${rand(1, 250)}`;
      cidr = rand(19, 28);
    } else {
      ip = `10.${rand(0, 120)}.${rand(0, 250)}.${rand(1, 250)}`;
      cidr = rand(12, 29);
    }
    return IPMath.analyze(ip, cidr);
  }

  function renderSubnet(container, ctx) {
    const draw = () => {
      container.innerHTML = `
        <div class="view-header">
          <div>
            <h1 class="view-title">Phòng Lab Chia Mạng (Subnetting, CIDR &amp; VLSM)</h1>
            <p class="view-subtitle">Làm chủ cách phân lớp IPv4, bấm trực tiếp từng bit nhị phân 32-bit, chia đôi mạng con trực quan và thiết kế VLSM chuẩn thực tế.</p>
          </div>
          <div class="tabs">
            <button class="tab-btn ${state.tab === 'cidr' ? 'active' : ''}" data-subtab="cidr">Máy tính 32-bit</button>
            <button class="tab-btn ${state.tab === 'split' ? 'active' : ''}" data-subtab="split">Chia đôi trực quan</button>
            <button class="tab-btn ${state.tab === 'vlsm' ? 'active' : ''}" data-subtab="vlsm">Bộ giải VLSM</button>
            <button class="tab-btn ${state.tab === 'drill' ? 'active' : ''}" data-subtab="drill">Luyện tập</button>
          </div>
        </div>
        <div id="subnet-body"></div>
      `;

      container.querySelectorAll('[data-subtab]').forEach(btn => {
        btn.addEventListener('click', () => {
          state.tab = btn.dataset.subtab;
          draw();
        });
      });

      const body = container.querySelector('#subnet-body');
      if (state.tab === 'cidr') renderCidrTab(body, ctx, draw);
      else if (state.tab === 'split') renderSplitTab(body, ctx, draw);
      else if (state.tab === 'vlsm') renderVlsmTab(body, ctx, draw);
      else renderDrillTab(body, ctx, draw);
    };

    draw();
  }

  function renderCidrTab(body, ctx) {
    const info = IPMath.analyze(state.ip, state.cidr) || IPMath.analyze('192.168.10.135', 26);
    const binIp = IPMath.toBinary32(info.ipInt);
    const binMask = IPMath.toBinary32(info.maskInt);
    const binNet = IPMath.toBinary32(info.netInt);
    const defCidr = info.classInfo.defaultCidr || info.cidr;
    const weights = [128, 64, 32, 16, 8, 4, 2, 1];
    const steps = IPMath.explainSubnetStepByStep(info.ip, info.cidr);

    const buildOctetGrid = () => {
      let html = '<div class="bit-octets">';
      for (let o = 0; o < 4; o++) {
        const octVal = (info.ipInt >>> ((3 - o) * 8)) & 255;
        html += `<div class="octet-box">
          <div class="octet-header"><span>Octet ${o + 1}</span><span class="octet-dec">${octVal}</span></div>
          <div class="bit-row">`;
        for (let b = 0; b < 8; b++) {
          const gIdx = o * 8 + b;
          const bit = binIp[gIdx];
          let cls = 'bit-host';
          if (gIdx < Math.min(defCidr, info.cidr)) cls = 'bit-net';
          else if (gIdx < info.cidr) cls = 'bit-sub';
          html += `<button class="bit-btn ${cls} ${bit === '1' ? 'bit-one' : ''}" data-bit="${gIdx}" title="Nhấn để đảo bit ${gIdx + 1} (trọng số ${weights[b]})">
            <span>${bit}</span>
            <small>${weights[b]}</small>
          </button>`;
        }
        html += `</div></div>`;
      }
      html += '</div>';
      return html;
    };

    body.innerHTML = `
      <div class="stack-lg">
        <div class="guide-banner" style="margin-bottom:0;">
          <div class="guide-icon">🧮</div>
          <div>
            <h4>Hướng dẫn nhanh</h4>
            <p>Nhập địa chỉ IP bất kỳ và kéo thanh trượt <strong>CIDR (/n)</strong> — hoặc <strong>nhấp trực tiếp vào các ô bit 0/1</strong> để thấy giá trị thập phân, Network ID và Broadcast thay đổi tức thì! Màu sắc: <strong style="color:var(--c-l3);">Xanh dương = Bit Mạng gốc</strong>, <strong style="color:var(--c-l4);">Tím = Bit mượn chia Subnet</strong>, <strong style="color:var(--c-l2);">Xanh lá = Bit Host</strong>.</p>
          </div>
        </div>

        <div class="card stack-md">
          <div class="row-between">
            <div class="row" style="flex:1;">
              <div class="field" style="width:190px;">
                <label>Địa chỉ IPv4</label>
                <input class="input mono" id="cidr-ip" value="${info.ip}"/>
              </div>
              <div class="field" style="width:105px;">
                <label>Prefix CIDR</label>
                <select class="select mono" id="cidr-sel">
                  ${Array.from({ length: 32 }, (_, i) => i + 1).map(c => `<option value="${c}" ${c === info.cidr ? 'selected' : ''}>/${c}</option>`).join('')}
                </select>
              </div>
              <div class="field" style="flex:1;min-width:190px;">
                <label>Kéo nhanh CIDR: <strong>/${info.cidr}</strong> (Mask: <code>${info.mask}</code>)</label>
                <input type="range" class="cidr-slider" id="cidr-range" min="1" max="32" value="${info.cidr}"/>
              </div>
            </div>
          </div>

          <div class="row">
            <span style="font-size:11.5px;color:var(--text-muted);font-weight:600;">Mẫu nhanh:</span>
            ${['192.168.1.10/24', '192.168.10.135/26', '172.16.50.20/20', '10.0.0.1/8', '192.168.100.5/30', '169.254.12.3/16'].map(p => `
              <button class="btn btn-sm" data-preset="${p}">${p}</button>
            `).join('')}
          </div>

          ${buildOctetGrid()}

          <div class="code-block" style="font-size:12px;">IP:          ${IPMath.formatBinaryDotted(info.ipInt)}   (${info.ip})
Subnet Mask: ${IPMath.formatBinaryDotted(info.maskInt)}   (${info.mask} /${info.cidr})
------------------------------------------------------------------------- [Phép toán AND]
Network ID:  ${IPMath.formatBinaryDotted(info.netInt)}   (${info.network}/${info.cidr})</div>
        </div>

        <div class="grid-4">
          <div class="card card-compact"><div class="stat-label">Địa chỉ mạng (Network ID)</div><div class="stat-val mono" style="font-size:16.5px;color:var(--c-l3);">${info.network}/${info.cidr}</div></div>
          <div class="card card-compact"><div class="stat-label">Địa chỉ Broadcast</div><div class="stat-val mono" style="font-size:16.5px;color:var(--c-danger);">${info.broadcast}</div></div>
          <div class="card card-compact"><div class="stat-label">Host đầu → Host cuối</div><div class="stat-val mono" style="font-size:13.5px;color:var(--c-l2);">${info.firstHost}<br/>→ ${info.lastHost}</div></div>
          <div class="card card-compact"><div class="stat-label">Số Host dùng được / Tổng IP</div><div class="stat-val mono" style="font-size:16px;">${IPMath.formatNumber(info.usableHosts)} <span style="font-size:12px;color:var(--text-muted);">/ ${IPMath.formatNumber(info.totalIps)}</span></div></div>
        </div>

        <div class="grid-2">
          <div class="card stack-sm">
            <h3 style="font-size:15px;margin-bottom:4px;">Phân loại &amp; Chi tiết kỹ thuật</h3>
            <div class="table-wrap">
              <table class="data-table">
                <tbody>
                  <tr><td><strong>Lớp mặc định (Classful)</strong></td><td><span class="badge badge-l3">Lớp ${info.classInfo.ipClass}</span> <span style="font-size:11.5px;color:var(--text-muted);">${info.classInfo.range}</span></td></tr>
                  <tr><td><strong>Phạm vi địa chỉ</strong></td><td><span class="badge ${info.classInfo.scopeType === 'private' ? 'badge-success' : (info.classInfo.scopeType === 'special' ? 'badge-warn' : 'badge-l4')}">${info.classInfo.scope}</span></td></tr>
                  <tr><td><strong>Subnet Mask</strong></td><td class="mono">${info.mask}</td></tr>
                  <tr><td><strong>Wildcard Mask (ACL/OSPF)</strong></td><td class="mono">${info.wildcard}</td></tr>
                  <tr><td><strong>Số bit mượn chia subnet</strong></td><td>${info.borrowedBits} bit → <strong>${IPMath.formatNumber(Math.pow(2, info.borrowedBits))}</strong> subnet con trong lớp gốc</td></tr>
                  <tr><td><strong>Số bit Host còn lại</strong></td><td>${info.hostBits} bit</td></tr>
                  <tr><td><strong>Bước nhảy (Magic Number)</strong></td><td><code>256 − ${info.maskOctetVal} = ${info.magicNumber}</code> (Octet thứ ${info.interestingOctetIdx + 1})</td></tr>
                </tbody>
              </table>
            </div>
            ${info.note ? `<div class="tip-box">${info.note}</div>` : ''}
          </div>

          <div class="card stack-sm">
            <h3 style="font-size:15px;margin-bottom:4px;">Giải từng bước theo "Số kỳ diệu"</h3>
            <div class="stack-sm">
              ${steps.map(s => `<div style="padding:8px 10px;border-radius:7px;background:var(--bg-subtle);border:1px solid var(--border);font-size:12.6px;">${s}</div>`).join('')}
            </div>
          </div>
        </div>

        <!-- Classful Reference Table -->
        <div class="card">
          <h3 style="font-size:15px;margin-bottom:10px;">Bảng tham chiếu nhanh Phân lớp IPv4 (A / B / C / D / E)</h3>
          <div class="table-wrap">
            <table class="data-table">
              <thead><tr><th>Lớp</th><th>Octet đầu</th><th>Mask gốc</th><th>Dải Private (RFC 1918)</th><th>Số host / mạng gốc</th></tr></thead>
              <tbody>
                <tr><td><strong>Lớp A</strong></td><td class="mono">1 – 126</td><td class="mono">/8 (255.0.0.0)</td><td class="mono">10.0.0.0/8</td><td>16.777.214</td></tr>
                <tr><td><strong>Lớp B</strong></td><td class="mono">128 – 191</td><td class="mono">/16 (255.255.0.0)</td><td class="mono">172.16.0.0/12 (.16 → .31)</td><td>65.534</td></tr>
                <tr><td><strong>Lớp C</strong></td><td class="mono">192 – 223</td><td class="mono">/24 (255.255.255.0)</td><td class="mono">192.168.0.0/16</td><td>254</td></tr>
                <tr><td><strong>Lớp D</strong></td><td class="mono">224 – 239</td><td>—</td><td>Multicast</td><td>—</td></tr>
                <tr><td><strong>Lớp E</strong></td><td class="mono">240 – 255</td><td>—</td><td>Dự trữ nghiên cứu</td><td>—</td></tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>
    `;

    const rerender = () => renderCidrTab(body, ctx);
    const ipIn = body.querySelector('#cidr-ip');
    ipIn.addEventListener('change', () => {
      const v = ipIn.value.trim();
      const parsed = IPMath.parseIpCidr(v, state.cidr);
      if (!parsed) {
        ipIn.classList.add('invalid');
        ctx.toast('Địa chỉ IP không hợp lệ! Ví dụ: 192.168.10.5 hoặc 10.0.0.1/16');
        return;
      }
      state.ip = parsed.ip;
      state.cidr = parsed.cidr;
      rerender();
    });
    body.querySelector('#cidr-sel').addEventListener('change', e => {
      state.cidr = Number(e.target.value);
      rerender();
    });
    body.querySelector('#cidr-range').addEventListener('input', e => {
      state.cidr = Number(e.target.value);
      rerender();
    });
    body.querySelectorAll('[data-preset]').forEach(b => {
      b.addEventListener('click', () => {
        const p = IPMath.parseIpCidr(b.dataset.preset);
        state.ip = p.ip;
        state.cidr = p.cidr;
        rerender();
      });
    });
    body.querySelectorAll('[data-bit]').forEach(b => {
      b.addEventListener('click', () => {
        const idx = Number(b.dataset.bit);
        const maskBit = (1 << (31 - idx)) >>> 0;
        const nextInt = (info.ipInt ^ maskBit) >>> 0;
        state.ip = IPMath.intToIp(nextInt);
        rerender();
      });
    });
  }

  function renderSplitTab(body, ctx) {
    const baseInfo = IPMath.analyze(state.splitBaseIp, state.splitBaseCidr);
    const total = baseInfo.totalIps;

    const resetBase = (ip, cidr) => {
      const b = IPMath.analyze(ip, cidr);
      if (!b) return;
      state.splitBaseIp = b.network;
      state.splitBaseCidr = b.cidr;
      state.splitBlocks = [{ id: `b_${Date.now()}`, netInt: b.netInt, cidr: b.cidr, label: 'Mạng gốc' }];
    };

    const canMergeWithNext = (idx) => {
      const cur = state.splitBlocks[idx];
      const next = state.splitBlocks[idx + 1];
      if (!cur || !next) return false;
      if (cur.cidr !== next.cidr || cur.cidr <= state.splitBaseCidr) return false;
      const blockSize = Math.pow(2, 32 - cur.cidr);
      const parentSize = blockSize * 2;
      return (cur.netInt % parentSize === 0) && (next.netInt === cur.netInt + blockSize);
    };

    body.innerHTML = `
      <div class="stack-lg">
        <div class="guide-banner" style="margin-bottom:0;">
          <div class="guide-icon">✂️</div>
          <div>
            <h4>Chia đôi mạng con trực quan (Interactive Block Splitter)</h4>
            <p>Nhấn nút <strong>"Chia đôi"</strong> trên bất kỳ hàng nào để tách một mạng <code>/24</code> thành hai mạng <code>/25</code>, tách tiếp thành <code>/26</code>, <code>/27</code>… — hoặc nhấn <strong>"Gộp"</strong> để gộp hai mạng con liền kề lại như cũ!</p>
          </div>
        </div>

        <div class="card stack-md">
          <div class="row-between">
            <div class="row">
              <div class="field" style="width:200px;">
                <label>Mạng gốc (ví dụ 192.168.1.0/24)</label>
                <input class="input mono" id="split-base" value="${state.splitBaseIp}/${state.splitBaseCidr}"/>
              </div>
              <button class="btn btn-primary btn-sm" id="btn-apply-split-base" style="margin-top:18px;">Đặt lại mạng gốc</button>
            </div>
            <div class="row">
              <span style="font-size:11.5px;color:var(--text-muted);">Gợi ý:</span>
              <button class="btn btn-sm" data-sbase="192.168.1.0/24">192.168.1.0/24</button>
              <button class="btn btn-sm" data-sbase="10.10.0.0/16">10.10.0.0/16</button>
              <button class="btn btn-sm" data-sbase="172.16.0.0/22">172.16.0.0/22</button>
            </div>
          </div>

          <!-- Proportional Overview Bar -->
          <div class="alloc-bar">
            ${state.splitBlocks.map((bl, idx) => {
              const info = IPMath.analyze(IPMath.intToIp(bl.netInt), bl.cidr);
              const pct = (info.totalIps / total) * 100;
              return `<div class="alloc-seg" style="width:${pct}%;background:${PALETTE[idx % PALETTE.length]};" title="${info.network}/${info.cidr} (${info.usableHosts} host)">
                ${pct > 9 ? `/${info.cidr}` : ''}
              </div>`;
            }).join('')}
          </div>

          <div class="table-wrap">
            <table class="data-table">
              <thead><tr><th>Mạng con (CIDR)</th><th>Mask</th><th>Dải Host dùng được</th><th>Broadcast</th><th>Host usable</th><th>Vị trí trên khối</th><th>Thao tác</th></tr></thead>
              <tbody>
                ${state.splitBlocks.map((bl, idx) => {
                  const info = IPMath.analyze(IPMath.intToIp(bl.netInt), bl.cidr);
                  const leftPct = ((info.netInt - baseInfo.netInt) / total) * 100;
                  const widthPct = (info.totalIps / total) * 100;
                  const mergeable = canMergeWithNext(idx);
                  return `
                    <tr>
                      <td class="mono" style="font-weight:700;color:${PALETTE[idx % PALETTE.length]};">${info.network}/${info.cidr}</td>
                      <td class="mono" style="font-size:11.5px;">${info.mask}</td>
                      <td class="mono" style="font-size:11.5px;">${info.firstHost} – ${info.lastHost}</td>
                      <td class="mono" style="font-size:11.5px;">${info.broadcast}</td>
                      <td><strong>${IPMath.formatNumber(info.usableHosts)}</strong></td>
                      <td style="min-width:120px;">
                        <div class="subnet-pill-bar">
                          <div class="subnet-pill-fill" style="left:${leftPct}%;width:${Math.max(2, widthPct)}%;background:${PALETTE[idx % PALETTE.length]};"></div>
                        </div>
                      </td>
                      <td>
                        <div class="row" style="gap:4px;">
                          <button class="btn btn-sm btn-soft" data-split="${idx}" ${bl.cidr >= 30 ? 'disabled' : ''}>Chia đôi</button>
                          ${mergeable ? `<button class="btn btn-sm" data-merge="${idx}">Gộp ↓</button>` : ''}
                        </div>
                      </td>
                    </tr>
                  `;
                }).join('')}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    `;

    body.querySelector('#btn-apply-split-base').addEventListener('click', () => {
      const p = IPMath.parseIpCidr(body.querySelector('#split-base').value, 24);
      if (!p || p.cidr > 29) {
        ctx.toast('Vui lòng nhập dải hợp lệ với prefix ≤ /29 (ví dụ 192.168.1.0/24).');
        return;
      }
      resetBase(p.ip, p.cidr);
      renderSplitTab(body, ctx);
    });
    body.querySelectorAll('[data-sbase]').forEach(b => {
      b.addEventListener('click', () => {
        const p = IPMath.parseIpCidr(b.dataset.sbase);
        resetBase(p.ip, p.cidr);
        renderSplitTab(body, ctx);
      });
    });
    body.querySelectorAll('[data-split]').forEach(b => {
      b.addEventListener('click', () => {
        const idx = Number(b.dataset.split);
        const cur = state.splitBlocks[idx];
        if (cur.cidr >= 30) return;
        const newCidr = cur.cidr + 1;
        const half = Math.pow(2, 32 - newCidr);
        state.splitBlocks.splice(idx, 1,
          { id: `b_${Date.now()}_a`, netInt: cur.netInt, cidr: newCidr },
          { id: `b_${Date.now()}_b`, netInt: (cur.netInt + half) >>> 0, cidr: newCidr }
        );
        renderSplitTab(body, ctx);
      });
    });
    body.querySelectorAll('[data-merge]').forEach(b => {
      b.addEventListener('click', () => {
        const idx = Number(b.dataset.merge);
        if (!canMergeWithNext(idx)) return;
        const cur = state.splitBlocks[idx];
        state.splitBlocks.splice(idx, 2, { id: `b_${Date.now()}_m`, netInt: cur.netInt, cidr: cur.cidr - 1 });
        renderSplitTab(body, ctx);
      });
    });
  }

  function renderVlsmTab(body, ctx) {
    const parsed = IPMath.parseIpCidr(state.vlsmBase, 24);
    const res = parsed ? IPMath.allocateVLSM(parsed.ip, parsed.cidr, state.vlsmReqs) : { error: 'Địa chỉ mạng gốc không hợp lệ.' };

    const ciscoSnippet = (!res.error && res.results)
      ? res.results.filter(r => !r.error).map((r, i) =>
          `! ${r.name} (cần ${r.needed} host, cấp ${r.usableHosts} host)\ninterface GigabitEthernet0/${i}\n description ${r.name}\n ip address ${r.firstHost} ${r.mask}\n no shutdown`
        ).join('\n!\n')
      : '';

    body.innerHTML = `
      <div class="stack-lg">
        <div class="guide-banner" style="margin-bottom:0;">
          <div class="guide-icon">📐</div>
          <div>
            <h4>Bộ giải VLSM tự động (Chuẩn thiết kế IP doanh nghiệp)</h4>
            <p>Nhập dải mạng gốc và số lượng máy cần cho từng phòng ban. Hệ thống tự động <strong>sắp xếp từ LỚN → NHỎ</strong>, cấp phát không chồng lấn, tính phần trăm lãng phí và sinh sẵn đoạn cấu hình Cisco IOS!</p>
          </div>
        </div>

        <div class="grid-2" style="grid-template-columns:360px minmax(0,1fr);align-items:start;">
          <div class="card stack-md">
            <div class="field">
              <label>Dải mạng gốc (Base Network)</label>
              <input class="input mono" id="vlsm-base" value="${state.vlsmBase}" placeholder="192.168.10.0/24"/>
            </div>

            <div>
              <div class="row-between" style="margin-bottom:8px;">
                <strong style="font-size:13px;">Danh sách phòng ban / liên kết</strong>
                <button class="btn btn-sm btn-soft" id="btn-add-req">+ Thêm phòng</button>
              </div>
              <div class="stack-sm">
                ${state.vlsmReqs.map((req, idx) => `
                  <div class="row" style="gap:6px;flex-wrap:nowrap;">
                    <input class="input" data-rname="${idx}" value="${req.name}" placeholder="Tên phòng" style="flex:1;min-width:0;padding:6px 8px;"/>
                    <input class="input mono" type="number" min="1" data-rhost="${idx}" value="${req.hosts}" style="width:76px;padding:6px 8px;" title="Số host cần"/>
                    <button class="btn btn-sm btn-danger" data-rdel="${idx}" title="Xóa" style="padding:6px 8px;">✕</button>
                  </div>
                `).join('')}
              </div>
            </div>

            <button class="btn btn-primary" id="btn-calc-vlsm">Tính toán VLSM</button>
          </div>

          <div class="card stack-md">
            ${res.error ? `<div class="warn-box">${res.error}</div>` : `
              <div class="row-between">
                <div>
                  <h3 style="font-size:15.5px;">Kết quả phân bổ từ ${res.base.network}/${res.base.cidr}</h3>
                  <p style="font-size:12.5px;">Đã dùng <strong>${IPMath.formatNumber(res.totalAllocated)} / ${IPMath.formatNumber(res.base.totalIps)} IP</strong> (${res.usedPct}%) • Còn trống <strong>${IPMath.formatNumber(res.freeIps)} IP</strong>${res.nextFreeIp ? ` (từ <code>${res.nextFreeIp}</code>)` : ''}</p>
                </div>
                ${res.overflow ? '<span class="badge badge-danger">⚠ Không đủ IP!</span>' : '<span class="badge badge-success">✓ Hợp lệ, không chồng lấn</span>'}
              </div>

              <div class="alloc-bar">
                ${res.results.filter(r => !r.error).map((r, i) => `
                  <div class="alloc-seg" style="width:${(r.blockSize / res.base.totalIps) * 100}%;background:${PALETTE[i % PALETTE.length]};" title="${r.name}: ${r.network}/${r.cidr}">
                    ${(r.blockSize / res.base.totalIps) * 100 > 11 ? r.name : `/${r.cidr}`}
                  </div>
                `).join('')}
                ${res.freeIps > 0 ? `<div class="alloc-seg free" style="width:${(res.freeIps / res.base.totalIps) * 100}%;">Trống (${res.freeIps})</div>` : ''}
              </div>

              <div class="table-wrap">
                <table class="data-table">
                  <thead><tr><th>Tên mạng (lớn→nhỏ)</th><th>Cần</th><th>Network / CIDR</th><th>Mask</th><th>Host đầu – cuối</th><th>Broadcast</th><th>Thừa</th></tr></thead>
                  <tbody>
                    ${res.results.map((r, i) => r.error ? `
                      <tr style="background:var(--c-danger-soft);"><td colspan="7" style="color:var(--c-danger);font-weight:600;">${r.name} (${r.needed} host): ${r.reason}</td></tr>
                    ` : `
                      <tr>
                        <td><strong style="color:${PALETTE[i % PALETTE.length]};">${r.name}</strong></td>
                        <td>${r.needed}</td>
                        <td class="mono" style="font-weight:700;">${r.network}/${r.cidr}</td>
                        <td class="mono" style="font-size:11.5px;">${r.mask}</td>
                        <td class="mono" style="font-size:11.5px;">${r.firstHost} – ${r.lastHost}</td>
                        <td class="mono" style="font-size:11.5px;">${r.broadcast}</td>
                        <td><span class="badge ${r.waste <= 4 ? 'badge-success' : 'badge-l1'}">${r.waste} IP</span></td>
                      </tr>
                    `).join('')}
                  </tbody>
                </table>
              </div>

              <div>
                <div class="row-between" style="margin-bottom:6px;">
                  <strong style="font-size:12.5px;">Đoạn cấu hình mẫu Cisco IOS (lấy Gateway là Host đầu)</strong>
                  <button class="btn btn-sm" id="btn-copy-cisco">📋 Sao chép lệnh</button>
                </div>
                <div class="code-block" style="max-height:210px;overflow-y:auto;">${ciscoSnippet}</div>
              </div>
            `}
          </div>
        </div>
      </div>
    `;

    const syncInputs = () => {
      state.vlsmBase = body.querySelector('#vlsm-base').value.trim();
      body.querySelectorAll('[data-rname]').forEach(inp => {
        state.vlsmReqs[Number(inp.dataset.rname)].name = inp.value;
      });
      body.querySelectorAll('[data-rhost]').forEach(inp => {
        state.vlsmReqs[Number(inp.dataset.rhost)].hosts = Math.max(1, Number(inp.value) || 1);
      });
    };

    body.querySelector('#btn-calc-vlsm').addEventListener('click', () => {
      syncInputs();
      renderVlsmTab(body, ctx);
    });
    body.querySelector('#btn-add-req').addEventListener('click', () => {
      syncInputs();
      state.vlsmReqs.push({ id: state.vlsmSeq++, name: `Phòng ${state.vlsmSeq}`, hosts: 12 });
      renderVlsmTab(body, ctx);
    });
    body.querySelectorAll('[data-rdel]').forEach(b => {
      b.addEventListener('click', () => {
        syncInputs();
        state.vlsmReqs.splice(Number(b.dataset.rdel), 1);
        renderVlsmTab(body, ctx);
      });
    });
    const cpBtn = body.querySelector('#btn-copy-cisco');
    if (cpBtn) {
      cpBtn.addEventListener('click', () => {
        if (navigator.clipboard) navigator.clipboard.writeText(ciscoSnippet);
        ctx.toast('Đã sao chép cấu hình Cisco IOS!');
      });
    }
  }

  function renderDrillTab(body, ctx) {
    if (!state.drillProb) state.drillProb = generateDrill(state.drillDiff);
    const p = state.drillProb;
    const explainSteps = IPMath.explainSubnetStepByStep(p.ip, p.cidr);

    body.innerHTML = `
      <div class="stack-lg">
        <div class="row-between">
          <div class="row">
            <span style="font-weight:600;font-size:13px;">Độ khó:</span>
            <div class="tabs">
              <button class="tab-btn ${state.drillDiff === 'easy' ? 'active' : ''}" data-diff="easy">Dễ (Lớp C)</button>
              <button class="tab-btn ${state.drillDiff === 'medium' ? 'active' : ''}" data-diff="medium">Trung bình (Lớp B)</button>
              <button class="tab-btn ${state.drillDiff === 'hard' ? 'active' : ''}" data-diff="hard">Khó (Lớp A)</button>
            </div>
          </div>
          <span class="badge badge-success">Điểm luyện tập: ${state.drillScore.ok} / ${state.drillScore.total}</span>
        </div>

        <div class="card stack-md">
          <div class="row-between">
            <div>
              <div style="font-size:12px;color:var(--text-muted);font-weight:600;">Cho địa chỉ IP và CIDR sau:</div>
              <div class="mono" style="font-size:28px;font-weight:800;color:var(--brand);margin-top:4px;">${p.ip}/${p.cidr}</div>
              <div style="font-size:12.5px;color:var(--text-secondary);">Subnet Mask tương ứng: <code>${p.mask}</code></div>
            </div>
            <button class="btn btn-sm" id="btn-new-drill">🎲 Đề mới</button>
          </div>

          <div class="grid-2">
            <div class="field"><label>Địa chỉ mạng (Network ID)</label><input class="input mono" id="ans-net" placeholder="vd: 192.168.10.128"/></div>
            <div class="field"><label>Địa chỉ Broadcast</label><input class="input mono" id="ans-bcast" placeholder="vd: 192.168.10.191"/></div>
            <div class="field"><label>Host dùng được ĐẦU TIÊN</label><input class="input mono" id="ans-first" placeholder="vd: 192.168.10.129"/></div>
            <div class="field"><label>Host dùng được CUỐI CÙNG</label><input class="input mono" id="ans-last" placeholder="vd: 192.168.10.190"/></div>
            <div class="field"><label>Số lượng host dùng được (2ʰ − 2)</label><input class="input mono" id="ans-hosts" placeholder="vd: 62"/></div>
          </div>

          <div class="row">
            <button class="btn btn-primary" id="btn-check-drill">Kiểm tra đáp án</button>
            <button class="btn" id="btn-show-drill">Xem lời giải từng bước</button>
          </div>

          ${state.drillResult ? `
            <div class="${state.drillResult.isSolution ? 'tip-box' : (state.drillResult.allOk ? 'tip-box' : 'warn-box')}">
              <strong>${state.drillResult.isSolution ? '📖 Đáp án & lời giải từng bước:' : (state.drillResult.allOk ? '🎉 Chính xác 100%! Bạn tính nhẩm rất tốt!' : 'Chưa khớp hết — hãy xem lại đáp án & giải thích bên dưới:')}</strong>
              <ul style="margin:6px 0 0 18px;font-size:12.5px;">
                ${state.drillResult.details.map(d => state.drillResult.isSolution
                  ? `<li>• <strong>${d.label}:</strong> <code>${d.exp}</code></li>`
                  : `<li>${d.ok ? '✅' : '❌'} <strong>${d.label}:</strong> Bạn nhập <code>${d.got || '(trống)'}</code> — Đáp án đúng: <code>${d.exp}</code></li>`
                ).join('')}
              </ul>
            </div>
            <div class="card card-compact" style="background:var(--bg-subtle);">
              <strong style="font-size:12.8px;display:block;margin-bottom:6px;">Lời giải từng bước ("Số kỳ diệu"):</strong>
              <div class="stack-sm">
                ${explainSteps.map(s => `<div style="font-size:12.5px;">${s}</div>`).join('')}
              </div>
            </div>
          ` : ''}
        </div>
      </div>
    `;

    body.querySelectorAll('[data-diff]').forEach(b => {
      b.addEventListener('click', () => {
        state.drillDiff = b.dataset.diff;
        state.drillProb = generateDrill(state.drillDiff);
        state.drillResult = null;
        renderDrillTab(body, ctx);
      });
    });

    body.querySelector('#btn-new-drill').addEventListener('click', () => {
      state.drillProb = generateDrill(state.drillDiff);
      state.drillResult = null;
      renderDrillTab(body, ctx);
    });

    body.querySelector('#btn-check-drill').addEventListener('click', () => {
      const checks = [
        { label: 'Network ID', got: body.querySelector('#ans-net').value.trim(), exp: p.network },
        { label: 'Broadcast', got: body.querySelector('#ans-bcast').value.trim(), exp: p.broadcast },
        { label: 'First Host', got: body.querySelector('#ans-first').value.trim(), exp: p.firstHost },
        { label: 'Last Host', got: body.querySelector('#ans-last').value.trim(), exp: p.lastHost },
        { label: 'Số Host usable', got: body.querySelector('#ans-hosts').value.trim(), exp: String(p.usableHosts) }
      ].map(c => ({ ...c, ok: c.got === c.exp }));
      const allOk = checks.every(c => c.ok);
      state.drillScore.total++;
      if (allOk) state.drillScore.ok++;
      state.drillResult = { allOk, details: checks };
      renderDrillTab(body, ctx);
    });

    body.querySelector('#btn-show-drill').addEventListener('click', () => {
      state.drillResult = {
        allOk: false,
        isSolution: true,
        details: [
          { label: 'Network ID', exp: p.network },
          { label: 'Broadcast', exp: p.broadcast },
          { label: 'First Host', exp: p.firstHost },
          { label: 'Last Host', exp: p.lastHost },
          { label: 'Số Host usable', exp: String(p.usableHosts) }
        ]
      };
      renderDrillTab(body, ctx);
    });
  }

  global.NetLab = global.NetLab || {};
  global.NetLab.ViewSubnet = { render: renderSubnet };
})(window);
