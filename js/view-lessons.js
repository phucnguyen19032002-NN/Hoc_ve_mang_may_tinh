/* NetLab VN — Structured Interactive Lessons View */
(function (global) {
  'use strict';

  function renderT568BWidget() {
    const pins = global.NetLab.T568BPins;
    return `
      <div class="card card-compact" style="margin-top:10px;background:var(--bg-subtle);">
        <div class="row-between" style="margin-bottom:8px;">
          <strong style="font-size:12.5px;">Sơ đồ màu chân RJ45 chuẩn T568B (trực quan)</strong>
          <span class="badge badge-l2">Thứ tự 1 → 8 từ trái sang phải</span>
        </div>
        <div style="display:grid;grid-template-columns:repeat(8,minmax(0,1fr));gap:6px;">
          ${pins.map(p => `
            <div style="text-align:center;">
              <div style="height:44px;border-radius:6px 6px 2px 2px;border:1px solid var(--border-strong);position:relative;overflow:hidden;background:${p.color};">
                ${p.stripe ? `<div style="position:absolute;inset:0;background:repeating-linear-gradient(-45deg, transparent 0 5px, ${p.stripe} 5px 9px);opacity:0.85;"></div>` : ''}
                <span style="position:absolute;top:2px;left:0;right:0;font-size:10px;font-weight:800;color:#0f172a;text-shadow:0 0 3px #fff;">${p.pin}</span>
              </div>
              <div style="font-size:9.5px;margin-top:3px;font-weight:600;line-height:1.2;color:var(--text-secondary);">${p.name}</div>
              <div style="font-size:9px;color:var(--text-muted);">${p.role}</div>
            </div>
          `).join('')}
        </div>
      </div>
    `;
  }

  function renderLessons(container, ctx, params) {
    const lessons = global.NetLab.LessonsData;
    const activeId = (params && params.lessonId) || ctx.state.activeLessonId || lessons[0].id;
    ctx.state.activeLessonId = activeId;
    const currentIdx = Math.max(0, lessons.findIndex(l => l.id === activeId));
    const lesson = lessons[currentIdx];
    const completed = ctx.state.completedLessons || [];
    const isDone = completed.includes(lesson.id);

    const draw = (selectedOpt = null) => {
      const doneNow = (ctx.state.completedLessons || []).includes(lesson.id);
      container.innerHTML = `
        <div class="view-header">
          <div>
            <h1 class="view-title">Bài học nền tảng về Mạng máy tính</h1>
            <p class="view-subtitle">8 chương cốt lõi đi từ con số 0 đến hiểu bản chất và tự tin triển khai, cấu hình, xử lý sự cố mạng thực tế.</p>
          </div>
          <div class="row">
            <span class="badge badge-success">Đã hoàn thành: ${(ctx.state.completedLessons || []).length}/${lessons.length}</span>
          </div>
        </div>

        <div class="lesson-layout">
          <aside class="card card-compact">
            <div style="font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:0.05em;color:var(--text-muted);padding:4px 8px 8px;">Danh sách bài học</div>
            <div class="stack-sm" style="gap:4px;">
              ${lessons.map(l => {
                const act = l.id === lesson.id;
                const d = (ctx.state.completedLessons || []).includes(l.id);
                return `
                  <button class="lesson-list-item ${act ? 'active' : ''} ${d ? 'done' : ''}" data-select="${l.id}">
                    <span class="lesson-num">${d ? '✓' : l.num}</span>
                    <div style="min-width:0;">
                      <div style="font-size:12.8px;font-weight:650;line-height:1.3;color:var(--text-primary);">${l.title}</div>
                      <div style="font-size:11px;color:var(--text-muted);margin-top:2px;">${l.tag} • ${l.duration}</div>
                    </div>
                  </button>
                `;
              }).join('')}
            </div>
          </aside>

          <article class="card stack-lg">
            <div style="border-bottom:1px solid var(--border);padding-bottom:16px;">
              <div class="row" style="margin-bottom:8px;">
                <span class="badge ${lesson.tagClass}">Bài ${lesson.num} • ${lesson.tag}</span>
                <span class="badge">${lesson.level}</span>
                <span class="badge">⏱ ${lesson.duration}</span>
              </div>
              <h2 style="font-size:22px;margin-bottom:6px;">${lesson.title}</h2>
              <p style="font-size:14px;">${lesson.subtitle}</p>

              <div class="card card-compact" style="margin-top:14px;background:var(--bg-subtle);">
                <strong style="font-size:12.5px;display:block;margin-bottom:5px;">🎯 Mục tiêu sau bài học này:</strong>
                <ul style="margin:0 0 0 18px;font-size:12.8px;color:var(--text-secondary);">
                  ${lesson.objectives.map(o => `<li>${o}</li>`).join('')}
                </ul>
              </div>
            </div>

            <div class="lesson-prose">
              ${lesson.sections.map((sec, idx) => `
                <section class="lesson-section">
                  <h3>${sec.heading}</h3>
                  <div>${sec.body}</div>
                  ${lesson.id === 'lesson-1' && idx === 2 ? renderT568BWidget() : ''}
                </section>
              `).join('')}
            </div>

            <!-- Interactive Quick Launch -->
            <div class="guide-banner success" style="margin-bottom:0;">
              <div class="guide-icon">🔬</div>
              <div style="flex:1;">
                <h4>Học đi đôi với hành: Quan sát trực tiếp trên mô phỏng!</h4>
                <p>Mở kịch bản thực hành gắn với Bài ${lesson.num} để xem gói tin chạy và tự tay chỉnh sửa cấu hình thiết bị.</p>
                <div class="row" style="margin-top:8px;">
                  <button class="btn btn-sm btn-success" id="btn-launch-sim">Mở trên Mô phỏng Mạng →</button>
                  ${lesson.id === 'lesson-2' || lesson.id === 'lesson-3' ? `<button class="btn btn-sm btn-soft" id="btn-launch-subnet">Mở Lab Chia Mạng (VLSM)</button>` : ''}
                  ${lesson.id === 'lesson-4' ? `<button class="btn btn-sm btn-soft" id="btn-launch-osi">Mở Mô hình OSI tương tác</button>` : ''}
                  ${lesson.id === 'lesson-8' ? `<button class="btn btn-sm btn-soft" id="btn-launch-cli">Mở Thực hành CLI</button>` : ''}
                </div>
              </div>
            </div>

            <!-- Check your understanding -->
            <div class="check-box">
              <div class="row-between" style="margin-bottom:8px;">
                <strong style="font-size:14px;">❓ Kiểm tra nhanh hiểu bài</strong>
                ${selectedOpt !== null ? `<span class="badge ${selectedOpt === lesson.check.answer ? 'badge-success' : 'badge-danger'}">${selectedOpt === lesson.check.answer ? 'Chính xác!' : 'Chưa đúng, xem giải thích'}</span>` : ''}
              </div>
              <p style="font-size:13.5px;font-weight:600;color:var(--text-primary);margin-bottom:10px;">${lesson.check.question}</p>
              <div class="stack-sm">
                ${lesson.check.options.map((opt, idx) => {
                  let cls = '';
                  if (selectedOpt !== null) {
                    if (idx === lesson.check.answer) cls = 'correct';
                    else if (idx === selectedOpt) cls = 'wrong';
                  }
                  return `
                    <button class="quiz-option ${cls}" data-opt="${idx}">
                      <span class="opt-key">${String.fromCharCode(65 + idx)}</span>
                      <span>${opt}</span>
                    </button>
                  `;
                }).join('')}
              </div>
              ${selectedOpt !== null ? `
                <div class="${selectedOpt === lesson.check.answer ? 'tip-box' : 'warn-box'}" style="margin-top:10px;">
                  <strong>Giải thích:</strong> ${lesson.check.explain}
                </div>
              ` : ''}
            </div>

            <!-- Lesson Footer Controls -->
            <div class="row-between" style="border-top:1px solid var(--border);padding-top:14px;">
              <button class="btn" id="btn-prev-lesson" ${currentIdx === 0 ? 'disabled' : ''}>← Bài trước</button>
              <button class="btn ${doneNow ? 'btn-soft' : 'btn-success'}" id="btn-toggle-done">
                ${doneNow ? '✓ Đã hoàn thành (nhấn để bỏ)' : 'Đánh dấu hoàn thành bài này'}
              </button>
              <button class="btn btn-primary" id="btn-next-lesson" ${currentIdx === lessons.length - 1 ? 'disabled' : ''}>Bài tiếp theo →</button>
            </div>
          </article>
        </div>
      `;

      container.querySelectorAll('[data-select]').forEach(btn => {
        btn.addEventListener('click', () => {
          renderLessons(container, ctx, { lessonId: btn.dataset.select });
          window.scrollTo({ top: 0, behavior: 'smooth' });
        });
      });

      container.querySelectorAll('[data-opt]').forEach(btn => {
        btn.addEventListener('click', () => {
          const choice = Number(btn.dataset.opt);
          if (choice === lesson.check.answer && !(ctx.state.completedLessons || []).includes(lesson.id)) {
            ctx.toggleLessonComplete(lesson.id, true);
            ctx.toast(`Tuyệt vời! Đã tự động đánh dấu hoàn thành Bài ${lesson.num}.`);
          }
          draw(choice);
        });
      });

      container.querySelector('#btn-toggle-done').addEventListener('click', () => {
        ctx.toggleLessonComplete(lesson.id);
        draw(selectedOpt);
      });
      container.querySelector('#btn-prev-lesson').addEventListener('click', () => {
        if (currentIdx > 0) {
          renderLessons(container, ctx, { lessonId: lessons[currentIdx - 1].id });
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }
      });
      container.querySelector('#btn-next-lesson').addEventListener('click', () => {
        if (currentIdx < lessons.length - 1) {
          renderLessons(container, ctx, { lessonId: lessons[currentIdx + 1].id });
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }
      });
      container.querySelector('#btn-launch-sim').addEventListener('click', () => {
        ctx.navigate('simulator', { scenarioId: lesson.simScenario });
      });
      const subBtn = container.querySelector('#btn-launch-subnet');
      if (subBtn) subBtn.addEventListener('click', () => ctx.navigate('subnet'));
      const osiBtn = container.querySelector('#btn-launch-osi');
      if (osiBtn) osiBtn.addEventListener('click', () => ctx.navigate('osi'));
      const cliBtn = container.querySelector('#btn-launch-cli');
      if (cliBtn) cliBtn.addEventListener('click', () => ctx.navigate('cli'));
    };

    draw(null);
  }

  global.NetLab = global.NetLab || {};
  global.NetLab.ViewLessons = { render: renderLessons };
})(window);
