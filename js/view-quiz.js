/* NetLab VN — Interactive Quiz & Troubleshooting Cases View */
(function (global) {
  'use strict';

  const state = {
    tab: 'quiz', // quiz | cases
    answers: {},
    submitted: false,
    caseAnswers: {}
  };

  function renderQuiz(container, ctx) {
    const bank = global.NetLab.QuizBank;
    const cases = global.NetLab.TroubleshootCases;

    const draw = () => {
      const answeredCount = Object.keys(state.answers).length;
      const correctCount = bank.filter(q => state.answers[q.id] === q.answer).length;

      container.innerHTML = `
        <div class="view-header">
          <div>
            <h1 class="view-title">Kiểm tra kiến thức &amp; Tình huống Sự cố</h1>
            <p class="view-subtitle">Đánh giá mức độ sẵn sàng làm việc thực tế với 18 câu trắc nghiệm nền tảng và 4 ca xử lý sự cố mạng hay gặp nhất.</p>
          </div>
          <div class="tabs">
            <button class="tab-btn ${state.tab === 'quiz' ? 'active' : ''}" data-qtab="quiz">Trắc nghiệm (${bank.length} câu)</button>
            <button class="tab-btn ${state.tab === 'cases' ? 'active' : ''}" data-qtab="cases">Tình huống sự cố (${cases.length} ca)</button>
          </div>
        </div>

        ${state.tab === 'quiz' ? `
          <div class="stack-md">
            <div class="card card-compact row-between">
              <div class="row">
                <span class="badge badge-l3">Đã chọn: ${answeredCount}/${bank.length}</span>
                ${state.submitted ? `<span class="badge ${correctCount >= 14 ? 'badge-success' : 'badge-warn'}">Kết quả: ${correctCount}/${bank.length} (${Math.round((correctCount / bank.length) * 100)}%)</span>` : ''}
                <span class="badge">Kỷ lục: ${ctx.state.quizBest || 0}/${bank.length}</span>
              </div>
              <div class="row">
                <button class="btn btn-primary btn-sm" id="btn-grade">Chấm điểm</button>
                <button class="btn btn-sm" id="btn-retry">↺ Làm lại</button>
              </div>
            </div>

            <div class="stack-md">
              ${bank.map((q, qi) => {
                const pick = state.answers[q.id];
                const showExp = state.submitted || pick !== undefined;
                return `
                  <div class="card stack-sm">
                    <div class="row-between">
                      <span class="badge badge-l1">Câu ${qi + 1} • ${q.topic}</span>
                      ${pick !== undefined ? `<span class="badge ${pick === q.answer ? 'badge-success' : 'badge-danger'}">${pick === q.answer ? '✓ Đúng' : '✕ Sai'}</span>` : ''}
                    </div>
                    <div style="font-size:14.2px;font-weight:650;color:var(--text-primary);margin:2px 0 4px;">${q.question}</div>
                    <div class="grid-2" style="gap:8px;">
                      ${q.options.map((opt, oi) => {
                        let cls = '';
                        if (pick !== undefined || state.submitted) {
                          if (oi === q.answer) cls = 'correct';
                          else if (oi === pick) cls = 'wrong';
                        }
                        return `
                          <button class="quiz-option ${cls}" data-qid="${q.id}" data-oi="${oi}">
                            <span class="opt-key">${String.fromCharCode(65 + oi)}</span>
                            <span>${opt}</span>
                          </button>
                        `;
                      }).join('')}
                    </div>
                    ${showExp ? `<div class="${pick === q.answer ? 'tip-box' : 'warn-box'}" style="margin-top:4px;font-size:12.6px;"><strong>Giải thích:</strong> ${q.explain}</div>` : ''}
                  </div>
                `;
              }).join('')}
            </div>
          </div>
        ` : `
          <div class="stack-md">
            <div class="guide-banner" style="margin-bottom:0;">
              <div class="guide-icon">🛠️</div>
              <div>
                <h4>Đóng vai kỹ sư mạng trực vận hành</h4>
                <p>Đọc kỹ triệu chứng và các manh mối thu thập từ lệnh chẩn đoán, sau đó chọn hướng xử lý gốc rễ đúng nhất.</p>
              </div>
            </div>
            ${cases.map(c => {
              const pick = state.caseAnswers[c.id];
              return `
                <div class="card stack-sm">
                  <div class="row-between">
                    <h3 style="font-size:16px;">${c.title}</h3>
                    ${pick !== undefined ? `<span class="badge ${pick === c.answer ? 'badge-success' : 'badge-danger'}">${pick === c.answer ? 'Chẩn đoán đúng!' : 'Chưa đúng'}</span>` : ''}
                  </div>
                  <p style="font-size:13.5px;"><strong>Triệu chứng:</strong> ${c.symptom}</p>
                  <div class="card card-compact" style="background:var(--bg-subtle);">
                    <strong style="font-size:12px;">🔍 Manh mối đo kiểm:</strong>
                    <ul style="margin:4px 0 0 18px;font-size:12.6px;color:var(--text-secondary);">
                      ${c.clues.map(cl => `<li>${cl}</li>`).join('')}
                    </ul>
                  </div>
                  <div style="font-weight:650;font-size:13.5px;margin-top:2px;">${c.question}</div>
                  <div class="stack-sm">
                    ${c.options.map((opt, oi) => {
                      let cls = '';
                      if (pick !== undefined) {
                        if (oi === c.answer) cls = 'correct';
                        else if (oi === pick) cls = 'wrong';
                      }
                      return `
                        <button class="quiz-option ${cls}" data-cid="${c.id}" data-oi="${oi}">
                          <span class="opt-key">${String.fromCharCode(65 + oi)}</span>
                          <span>${opt}</span>
                        </button>
                      `;
                    }).join('')}
                  </div>
                  ${pick !== undefined ? `
                    <div class="${pick === c.answer ? 'tip-box' : 'warn-box'}" style="margin-top:6px;">
                      <strong>Phân tích gốc rễ:</strong> ${c.explain}
                    </div>
                  ` : ''}
                  ${c.jumpScenario ? `<div><button class="btn btn-sm btn-soft" data-jump-sc="${c.jumpScenario}">Mở mô phỏng để tự tay sửa lỗi này →</button></div>` : ''}
                </div>
              `;
            }).join('')}
          </div>
        `}
      `;

      container.querySelectorAll('[data-qtab]').forEach(b => {
        b.addEventListener('click', () => { state.tab = b.dataset.qtab; draw(); });
      });
      container.querySelectorAll('[data-qid]').forEach(b => {
        b.addEventListener('click', () => {
          state.answers[b.dataset.qid] = Number(b.dataset.oi);
          draw();
        });
      });
      container.querySelectorAll('[data-cid]').forEach(b => {
        b.addEventListener('click', () => {
          state.caseAnswers[b.dataset.cid] = Number(b.dataset.oi);
          draw();
        });
      });
      container.querySelectorAll('[data-jump-sc]').forEach(b => {
        b.addEventListener('click', () => ctx.navigate('simulator', { scenarioId: b.dataset.jumpSc }));
      });
      const gradeBtn = container.querySelector('#btn-grade');
      if (gradeBtn) {
        gradeBtn.addEventListener('click', () => {
          state.submitted = true;
          const score = bank.filter(q => state.answers[q.id] === q.answer).length;
          ctx.updateQuizBest(score);
          ctx.toast(`Bạn đạt ${score}/${bank.length} câu đúng!`);
          draw();
        });
      }
      const retryBtn = container.querySelector('#btn-retry');
      if (retryBtn) {
        retryBtn.addEventListener('click', () => {
          state.answers = {};
          state.submitted = false;
          draw();
        });
      }
    };

    draw();
  }

  global.NetLab = global.NetLab || {};
  global.NetLab.ViewQuiz = { render: renderQuiz };
})(window);
