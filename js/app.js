/* NetLab VN — Main App Controller, Routing, State Persistence & Glossary Drawer */
(function (global) {
  'use strict';

  const STORAGE_KEY = 'netlab_vn_state_v1';

  const defaultState = {
    theme: 'light',
    view: 'dashboard',
    activeLessonId: 'lesson-1',
    completedLessons: [],
    completedMissions: [],
    quizBest: 0
  };

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return { ...defaultState };
      return { ...defaultState, ...JSON.parse(raw) };
    } catch {
      return { ...defaultState };
    }
  }

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch { /* ignore storage errors */ }
  }

  const state = loadState();
  let drawerTab = 'glossary';

  function applyTheme() {
    document.documentElement.setAttribute('data-theme', state.theme === 'dark' ? 'dark' : 'light');
    const iconEl = document.getElementById('theme-toggle-icon');
    const lblEl = document.getElementById('theme-toggle-label');
    if (iconEl) iconEl.textContent = state.theme === 'dark' ? '☀️' : '🌙';
    if (lblEl) lblEl.textContent = state.theme === 'dark' ? 'Sáng' : 'Tối';
  }

  function updateProgressUI() {
    const total = global.NetLab.LessonsData.length;
    const done = (state.completedLessons || []).length;
    const pct = Math.round((done / total) * 100);
    const fill = document.getElementById('top-progress-fill');
    const txt = document.getElementById('top-progress-text');
    const badgeLessons = document.getElementById('badge-lessons');
    const badgeCli = document.getElementById('badge-cli');
    if (fill) fill.style.width = `${pct}%`;
    if (txt) txt.textContent = `${done}/${total} bài (${pct}%)`;
    if (badgeLessons) badgeLessons.textContent = `${done}/${total}`;
    if (badgeCli) badgeCli.textContent = `${(state.completedMissions || []).length}/${global.NetLab.CLIMissions.length}`;
  }

  function toast(msg) {
    const wrap = document.getElementById('toast-container');
    if (!wrap) return;
    const el = document.createElement('div');
    el.className = 'toast';
    el.textContent = msg;
    wrap.appendChild(el);
    setTimeout(() => {
      el.style.opacity = '0';
      el.style.transform = 'translateY(6px)';
      el.style.transition = 'opacity 180ms ease, transform 180ms ease';
      setTimeout(() => el.remove(), 200);
    }, 2900);
  }

  const ctx = {
    state,
    navigate,
    toast,
    toggleLessonComplete(lessonId, forceTrue) {
      const list = new Set(state.completedLessons || []);
      if (forceTrue) list.add(lessonId);
      else if (list.has(lessonId)) list.delete(lessonId);
      else list.add(lessonId);
      state.completedLessons = Array.from(list);
      saveState();
      updateProgressUI();
    },
    markMissionComplete(missionId) {
      const list = new Set(state.completedMissions || []);
      list.add(missionId);
      state.completedMissions = Array.from(list);
      saveState();
      updateProgressUI();
    },
    updateQuizBest(score) {
      if (score > (state.quizBest || 0)) {
        state.quizBest = score;
        saveState();
      }
    }
  };

  function cleanupActiveView() {
    if (global.NetLab.ViewSimulator && global.NetLab.ViewSimulator.cleanup) {
      global.NetLab.ViewSimulator.cleanup();
    }
    if (global.NetLab.ViewOsi && global.NetLab.ViewOsi.cleanup) {
      global.NetLab.ViewOsi.cleanup();
    }
  }

  function navigate(viewName, params) {
    cleanupActiveView();
    state.view = viewName;
    saveState();

    document.querySelectorAll('.nav-item').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.view === viewName);
    });

    // Close mobile sidebar
    const sidebar = document.getElementById('sidebar');
    const sbBackdrop = document.getElementById('sidebar-backdrop');
    if (sidebar) sidebar.classList.remove('open');
    if (sbBackdrop) sbBackdrop.classList.remove('open');

    const mount = document.getElementById('view-root');
    if (!mount) return;
    mount.innerHTML = '';

    const wrap = document.createElement('div');
    wrap.className = 'view-container';
    mount.appendChild(wrap);

    if (viewName === 'dashboard') global.NetLab.ViewDashboard.render(wrap, ctx, params);
    else if (viewName === 'lessons') global.NetLab.ViewLessons.render(wrap, ctx, params);
    else if (viewName === 'simulator') global.NetLab.ViewSimulator.render(wrap, ctx, params);
    else if (viewName === 'osi') global.NetLab.ViewOsi.render(wrap, ctx, params);
    else if (viewName === 'subnet') global.NetLab.ViewSubnet.render(wrap, ctx, params);
    else if (viewName === 'cli') global.NetLab.ViewCli.render(wrap, ctx, params);
    else if (viewName === 'quiz') global.NetLab.ViewQuiz.render(wrap, ctx, params);
    else global.NetLab.ViewDashboard.render(wrap, ctx, params);

    window.scrollTo({ top: 0, behavior: 'auto' });
  }

  function renderDrawerContent(filterText = '') {
    const body = document.getElementById('drawer-body');
    if (!body) return;
    const q = filterText.trim().toLowerCase();

    if (drawerTab === 'glossary') {
      const items = global.NetLab.GlossaryData.filter(g =>
        !q || g.term.toLowerCase().includes(q) || g.def.toLowerCase().includes(q) || g.tag.toLowerCase().includes(q)
      );
      body.innerHTML = `
        <input class="input" id="glossary-search" placeholder="Tìm thuật ngữ (ARP, VLAN, NAT, TTL…)" value="${filterText}" style="width:100%;margin-bottom:12px;"/>
        ${items.map(g => `
          <div class="glossary-item">
            <div class="glossary-term"><span>${g.term}</span><span class="badge badge-l3">${g.tag}</span></div>
            <div class="glossary-def">${g.def}</div>
          </div>
        `).join('') || '<div class="empty-state">Không tìm thấy thuật ngữ phù hợp.</div>'}
      `;
      const inp = body.querySelector('#glossary-search');
      if (inp) {
        inp.focus();
        inp.setSelectionRange(inp.value.length, inp.value.length);
        inp.addEventListener('input', e => renderDrawerContent(e.target.value));
      }
      return;
    }

    if (drawerTab === 'ports') {
      body.innerHTML = `
        <p style="font-size:12.5px;margin-bottom:10px;">Bảng tra cứu các cổng (Port) phổ biến nhất khi cấu hình Firewall &amp; xử lý sự cố.</p>
        <div class="table-wrap">
          <table class="data-table">
            <thead><tr><th>Port</th><th>Giao thức</th><th>Dịch vụ</th><th>Ghi chú</th></tr></thead>
            <tbody>
              ${global.NetLab.CheatPorts.map(p => `
                <tr><td class="mono" style="font-weight:700;">${p.port}</td><td><span class="badge badge-l4">${p.proto}</span></td><td><strong>${p.name}</strong></td><td>${p.note}</td></tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      `;
      return;
    }

    // CIDR quick sheet
    const rows = [];
    for (let c = 24; c <= 32; c++) {
      const a = global.NetLab.IPMath.analyze('192.168.1.0', c);
      rows.push(a);
    }
    body.innerHTML = `
      <p style="font-size:12.5px;margin-bottom:10px;">Bảng tra nhanh CIDR <code>/24</code> → <code>/32</code> (rất hữu ích khi chia Subnet lớp C và thiết kế LAN/WAN).</p>
      <div class="table-wrap">
        <table class="data-table">
          <thead><tr><th>CIDR</th><th>Mask</th><th>Bước nhảy</th><th>Host usable</th></tr></thead>
          <tbody>
            ${rows.map(r => `
              <tr>
                <td class="mono" style="font-weight:700;color:var(--brand);">/${r.cidr}</td>
                <td class="mono" style="font-size:11.5px;">${r.mask}</td>
                <td class="mono">${r.totalIps}</td>
                <td class="mono"><strong>${r.usableHosts}</strong></td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>
    `;
  }

  function openDrawer(tab = 'glossary') {
    drawerTab = tab;
    document.querySelectorAll('[data-dtab]').forEach(b => b.classList.toggle('active', b.dataset.dtab === tab));
    document.getElementById('drawer-backdrop').classList.add('open');
    document.getElementById('drawer-panel').classList.add('open');
    renderDrawerContent('');
  }

  function closeDrawer() {
    document.getElementById('drawer-backdrop').classList.remove('open');
    document.getElementById('drawer-panel').classList.remove('open');
  }

  function init() {
    applyTheme();
    updateProgressUI();

    document.querySelectorAll('.nav-item').forEach(btn => {
      btn.addEventListener('click', () => navigate(btn.dataset.view));
    });
    document.getElementById('brand-home').addEventListener('click', () => navigate('dashboard'));

    document.getElementById('btn-theme-toggle').addEventListener('click', () => {
      state.theme = state.theme === 'dark' ? 'light' : 'dark';
      saveState();
      applyTheme();
    });

    document.getElementById('btn-open-glossary').addEventListener('click', () => openDrawer('glossary'));
    document.getElementById('btn-close-drawer').addEventListener('click', closeDrawer);
    document.getElementById('drawer-backdrop').addEventListener('click', closeDrawer);
    document.querySelectorAll('[data-dtab]').forEach(b => {
      b.addEventListener('click', () => {
        drawerTab = b.dataset.dtab;
        document.querySelectorAll('[data-dtab]').forEach(x => x.classList.toggle('active', x === b));
        renderDrawerContent('');
      });
    });

    const mobileBtn = document.getElementById('btn-mobile-menu');
    const sidebar = document.getElementById('sidebar');
    const sbBackdrop = document.getElementById('sidebar-backdrop');
    mobileBtn.addEventListener('click', () => {
      sidebar.classList.toggle('open');
      sbBackdrop.classList.toggle('open');
    });
    sbBackdrop.addEventListener('click', () => {
      sidebar.classList.remove('open');
      sbBackdrop.classList.remove('open');
    });

    document.getElementById('btn-reset-progress').addEventListener('click', () => {
      if (confirm('Bạn có chắc muốn đặt lại toàn bộ tiến độ học (bài học, nhiệm vụ CLI, kỷ lục Quiz)?')) {
        state.completedLessons = [];
        state.completedMissions = [];
        state.quizBest = 0;
        saveState();
        updateProgressUI();
        navigate(state.view);
        toast('Đã đặt lại tiến độ học.');
      }
    });

    document.addEventListener('keydown', e => {
      if (e.key === 'Escape') closeDrawer();
    });

    navigate(state.view || 'dashboard');
  }

  document.addEventListener('DOMContentLoaded', init);
})(window);
