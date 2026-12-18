/* NetLab VN — Dashboard & Learning Roadmap View */
(function (global) {
  'use strict';

  function renderDashboard(container, ctx) {
    const lessons = global.NetLab.LessonsData;
    const completedLessons = ctx.state.completedLessons || [];
    const doneMissions = ctx.state.completedMissions || [];
    const quizBest = ctx.state.quizBest || 0;
    const totalLessons = lessons.length;
    const pct = Math.round((completedLessons.length / totalLessons) * 100);

    container.innerHTML = `
      <div class="stack-lg">
        <div class="hero-card">
          <div class="hero-content">
            <div class="hero-eyebrow">⚡ Phòng Lab Học Mạng Trực Quan • 100% Tiếng Việt</div>
            <h1>Hiểu tận gốc cách mạng hoạt động &amp; tự tin cấu hình thực tế</h1>
            <p>Học lý thuyết dễ hiểu qua hình ảnh, kéo thả sơ đồ mô phỏng gói tin ARP / Router / DHCP / DNS / HTTP / NAT / VLAN, luyện chia Subnet &amp; VLSM trực quan 32-bit, và thực hành gõ lệnh CLI như trên thiết bị thật.</p>
            <div class="row">
              <button class="btn btn-primary" style="background:#fff;color:#0f172a;border-color:#fff;" data-nav="simulator">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polygon points="5 3 19 12 5 21 5 3"/></svg>
                Chạy Mô phỏng Gói tin
              </button>
              <button class="btn" style="background:rgba(255,255,255,0.14);color:#fff;border-color:rgba(255,255,255,0.28);" data-nav="subnet">
                Lab Chia Mạng (VLSM)
              </button>
              <button class="btn" style="background:rgba(255,255,255,0.1);color:#fff;border-color:rgba(255,255,255,0.22);" data-nav="lessons">
                Bắt đầu Bài 1
              </button>
            </div>
          </div>

          <div class="hero-visual">
            <svg viewBox="0 0 360 190" style="width:100%;height:auto;display:block;filter:drop-shadow(0 8px 18px rgba(0,0,0,0.28));">
              <defs>
                <linearGradient id="hLine" x1="0" x2="1">
                  <stop offset="0%" stop-color="#60a5fa"/>
                  <stop offset="100%" stop-color="#34d399"/>
                </linearGradient>
              </defs>
              <!-- Links -->
              <line x1="58" y1="54" x2="152" y2="96" stroke="url(#hLine)" stroke-width="2.5" stroke-opacity="0.7"/>
              <line x1="58" y1="140" x2="152" y2="96" stroke="url(#hLine)" stroke-width="2.5" stroke-opacity="0.7"/>
              <line x1="152" y1="96" x2="232" y2="96" stroke="#93c5fd" stroke-width="3"/>
              <line x1="232" y1="96" x2="306" y2="54" stroke="#fbbf24" stroke-width="2.5" stroke-opacity="0.8"/>
              <line x1="232" y1="96" x2="306" y2="140" stroke="#a78bfa" stroke-width="2.5" stroke-opacity="0.8"/>

              <!-- Animated packet dots -->
              <circle r="5" fill="#34d399">
                <animateMotion dur="2.2s" repeatCount="indefinite" path="M58,54 L152,96 L232,96 L306,140"/>
              </circle>
              <circle r="4.5" fill="#fbbf24" visibility="hidden">
                <set attributeName="visibility" to="visible" begin="0.9s"/>
                <animateMotion dur="2.8s" begin="0.9s" repeatCount="indefinite" path="M306,54 L232,96 L152,96 L58,140"/>
              </circle>

              <!-- PC1 -->
              <g transform="translate(58,54)">
                <rect x="-24" y="-20" width="48" height="40" rx="10" fill="rgba(15,23,42,0.88)" stroke="#60a5fa" stroke-width="1.8"/>
                <rect x="-12" y="-11" width="24" height="16" rx="2" fill="none" stroke="#e2e8f0" stroke-width="1.8"/>
                <line x1="-8" y1="10" x2="8" y2="10" stroke="#e2e8f0" stroke-width="1.8"/>
                <text y="33" text-anchor="middle" fill="#cbd5e1" font-size="9.5" font-family="monospace">192.168.1.10</text>
              </g>
              <!-- PC2 -->
              <g transform="translate(58,140)">
                <rect x="-24" y="-20" width="48" height="40" rx="10" fill="rgba(15,23,42,0.88)" stroke="#34d399" stroke-width="1.8"/>
                <rect x="-12" y="-11" width="24" height="16" rx="2" fill="none" stroke="#e2e8f0" stroke-width="1.8"/>
                <line x1="-8" y1="10" x2="8" y2="10" stroke="#e2e8f0" stroke-width="1.8"/>
                <text y="33" text-anchor="middle" fill="#cbd5e1" font-size="9.5" font-family="monospace">192.168.1.20</text>
              </g>
              <!-- Switch -->
              <g transform="translate(152,96)">
                <rect x="-24" y="-18" width="48" height="36" rx="8" fill="#065f46" stroke="#34d399" stroke-width="2"/>
                <text y="4" text-anchor="middle" fill="#fff" font-size="10" font-weight="700">SW1</text>
                <text y="30" text-anchor="middle" fill="#a7f3d0" font-size="9">Layer 2 MAC</text>
              </g>
              <!-- Router -->
              <g transform="translate(232,96)">
                <circle r="22" fill="#1d4ed8" stroke="#93c5fd" stroke-width="2"/>
                <text y="4" text-anchor="middle" fill="#fff" font-size="10.5" font-weight="700">R1</text>
                <text y="35" text-anchor="middle" fill="#bfdbfe" font-size="9">Layer 3 NAT/IP</text>
              </g>
              <!-- DNS -->
              <g transform="translate(306,54)">
                <rect x="-24" y="-18" width="48" height="36" rx="9" fill="rgba(120,53,15,0.9)" stroke="#fbbf24" stroke-width="1.8"/>
                <text y="4" text-anchor="middle" fill="#fef3c7" font-size="9.5" font-weight="700">DNS</text>
              </g>
              <!-- Web -->
              <g transform="translate(306,140)">
                <rect x="-24" y="-18" width="48" height="36" rx="9" fill="rgba(76,29,149,0.9)" stroke="#c4b5fd" stroke-width="1.8"/>
                <text y="4" text-anchor="middle" fill="#ede9fe" font-size="9.5" font-weight="700">WEB</text>
              </g>
            </svg>
          </div>
        </div>

        <!-- Progress KPIs -->
        <div class="grid-4">
          <div class="card stat-card">
            <div class="stat-icon" style="background:var(--c-l3-soft);color:var(--c-l3);">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/></svg>
            </div>
            <div>
              <div class="stat-val">${completedLessons.length} / ${totalLessons}</div>
              <div class="stat-label">Bài học đã hoàn thành (${pct}%)</div>
            </div>
          </div>
          <div class="card stat-card">
            <div class="stat-icon" style="background:var(--c-l2-soft);color:var(--c-l2);">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M8 12l2.5 2.5L16 9"/></svg>
            </div>
            <div>
              <div class="stat-val">8 kịch bản</div>
              <div class="stat-label">Mô phỏng ARP, NAT, VLAN, HTTP…</div>
            </div>
          </div>
          <div class="card stat-card">
            <div class="stat-icon" style="background:var(--c-l4-soft);color:var(--c-l4);">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="4" width="18" height="16" rx="2"/><path d="M7 10l3 3-3 3"/><line x1="12" y1="16" x2="17" y2="16"/></svg>
            </div>
            <div>
              <div class="stat-val">${doneMissions.length} / ${global.NetLab.CLIMissions.length}</div>
              <div class="stat-label">Nhiệm vụ CLI đã hoàn thành</div>
            </div>
          </div>
          <div class="card stat-card">
            <div class="stat-icon" style="background:var(--c-l7-soft);color:var(--c-l7);">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>
            </div>
            <div>
              <div class="stat-val">${quizBest} / ${global.NetLab.QuizBank.length}</div>
              <div class="stat-label">Điểm Quiz cao nhất</div>
            </div>
          </div>
        </div>

        <!-- Quick Guide -->
        <div class="guide-banner">
          <div class="guide-icon">🧭</div>
          <div>
            <h4>Gợi ý lộ trình tự học hiệu quả nhất (cho người mới bắt đầu → tự tin cấu hình)</h4>
            <p><strong>Chặng 1:</strong> Đọc Bài 1–4 để nắm thiết bị, IPv4, Subnetting và OSI. &nbsp;•&nbsp;
               <strong>Chặng 2:</strong> Chơi ngay trên <em>Mô phỏng Mạng</em> &amp; <em>Lab Chia Mạng (VLSM)</em> để hiểu bằng mắt. &nbsp;•&nbsp;
               <strong>Chặng 3:</strong> Đọc Bài 5–8 (VLAN, Routing, NAT, Troubleshooting) rồi gõ đủ 5 bài <em>Thực hành CLI</em> và thử sức <em>Kiểm tra &amp; Sửa lỗi</em>!</p>
          </div>
        </div>

        <!-- Roadmap cards -->
        <div>
          <div class="row-between" style="margin-bottom:12px;">
            <h2 style="font-size:18px;">Lộ trình 8 bài học nền tảng &amp; thực hành</h2>
            <button class="btn btn-sm btn-soft" data-nav="lessons">Mở thư viện bài học →</button>
          </div>
          <div class="grid-4">
            ${lessons.map(l => {
              const isDone = completedLessons.includes(l.id);
              return `
                <div class="card card-compact roadmap-card ${isDone ? 'done' : ''}" data-open-lesson="${l.id}">
                  <div class="row-between">
                    <span class="badge ${l.tagClass}">${l.tag}</span>
                    ${isDone ? '<span class="badge badge-success">✓ Đã học</span>' : `<span style="font-size:11px;color:var(--text-muted);">${l.duration}</span>`}
                  </div>
                  <div style="font-weight:700;font-size:13.8px;line-height:1.35;">Bài ${l.num}: ${l.title}</div>
                  <p style="font-size:12px;line-height:1.45;">${l.subtitle}</p>
                </div>
              `;
            }).join('')}
          </div>
        </div>

        <!-- Interactive Lab Shortcuts -->
        <div>
          <h2 style="font-size:18px;margin-bottom:12px;">Các phòng thực hành tương tác</h2>
          <div class="grid-3">
            <div class="card roadmap-card" data-nav="simulator">
              <div class="row"><span class="badge badge-l2">Mô phỏng trực quan</span><span class="badge">8 kịch bản</span></div>
              <h3 style="font-size:15.5px;">Mô phỏng Mạng &amp; Gói tin</h3>
              <p style="font-size:12.8px;">Xem trực tiếp ARP Broadcast, Switch học MAC, Router đổi MAC &amp; giảm TTL, DHCP DORA, DNS+TCP+HTTP, NAT/PAT, VLAN và chế độ Tự thiết kế kéo thả!</p>
            </div>
            <div class="card roadmap-card" data-nav="subnet">
              <div class="row"><span class="badge badge-l4">IPv4 / 32-bit</span><span class="badge">VLSM</span></div>
              <h3 style="font-size:15.5px;">Lab Chia Mạng &amp; Phân lớp</h3>
              <p style="font-size:12.8px;">Bật/tắt từng bit nhị phân, phép AND trực tiếp, kéo thanh chia đôi khối CIDR trực quan, bộ giải VLSM tự động theo phòng ban và bài tập luyện nhẩm vô hạn.</p>
            </div>
            <div class="card roadmap-card" data-nav="cli">
              <div class="row"><span class="badge badge-warn">Terminal thật</span><span class="badge">5 nhiệm vụ</span></div>
              <h3 style="font-size:15.5px;">Thực hành CLI (CMD &amp; Cisco IOS)</h3>
              <p style="font-size:12.8px;">Tự gõ <code>ipconfig</code>, <code>ping</code>, <code>arp</code>, <code>nslookup</code>, đặt IP cổng Router, viết Static Route, tạo VLAN Access/Trunk và được chấm hoàn thành từng bước!</p>
            </div>
          </div>
        </div>
      </div>
    `;

    container.querySelectorAll('[data-nav]').forEach(el => {
      el.addEventListener('click', () => ctx.navigate(el.dataset.nav));
    });
    container.querySelectorAll('[data-open-lesson]').forEach(el => {
      el.addEventListener('click', () => ctx.navigate('lessons', { lessonId: el.dataset.openLesson }));
    });
  }

  global.NetLab = global.NetLab || {};
  global.NetLab.ViewDashboard = { render: renderDashboard };
})(window);
