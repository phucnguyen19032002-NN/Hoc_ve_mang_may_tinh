/* NetLab VN — Interactive Topology & Packet Simulator View */
(function (global) {
  'use strict';

  const IPMath = global.NetLab.IPMath;
  const SimEngine = global.NetLab.SimEngine;

  let simState = {
    scenarioId: 'same-lan',
    topology: null,
    srcId: '',
    dstId: '',
    mode: 'icmp',
    selectedNodeId: null,
    inspectorTab: 'packet', // packet | device | tables
    tool: 'select', // select | link
    linkFromId: null,
    simResult: null,
    stepIdx: -1,
    playing: false,
    speed: 1,
    rafId: null,
    stepStartTime: 0,
    packetProgress: 0,
    nodeSeq: 10
  };

  function deepClone(x) { return JSON.parse(JSON.stringify(x)); }

  function stopAnim() {
    simState.playing = false;
    if (simState.rafId) {
      cancelAnimationFrame(simState.rafId);
      simState.rafId = null;
    }
  }

  function loadScenario(id) {
    stopAnim();
    const sc = global.NetLab.ScenariosData.find(s => s.id === id) || global.NetLab.ScenariosData[0];
    simState.scenarioId = sc.id;
    simState.topology = {
      zones: deepClone(sc.zones || []),
      nodes: deepClone(sc.nodes),
      links: deepClone(sc.links)
    };
    simState.srcId = sc.srcId;
    simState.dstId = sc.dstId;
    simState.mode = sc.mode || 'icmp';
    simState.selectedNodeId = sc.srcId;
    simState.tool = 'select';
    simState.linkFromId = null;
    simState.simResult = null;
    simState.stepIdx = -1;
    simState.packetProgress = 0;
  }

  function deviceIconSvg(node) {
    if (node.type === 'router') {
      return `
        <circle class="topo-node-bg" r="28" fill="#1d4ed8" style="fill:var(--c-l3-soft);stroke:var(--c-l3);"/>
        <circle r="21" fill="var(--c-l3)"/>
        <path d="M-9,0 L9,0 M0,-9 L0,9 M-6,-6 L6,6 M6,-6 L-6,6" stroke="#fff" stroke-width="1.6" stroke-opacity="0.35"/>
        <path d="M-11,0 L-5,-4 L-5,4 Z M11,0 L5,-4 L5,4 Z M0,-11 L-4,-5 L4,-5 Z M0,11 L-4,5 L4,5 Z" fill="#fff"/>
      `;
    }
    if (node.type === 'switch') {
      return `
        <rect class="topo-node-bg" x="-32" y="-22" width="64" height="44" rx="10" style="fill:var(--c-l2-soft);stroke:var(--c-l2);"/>
        <rect x="-23" y="-12" width="46" height="24" rx="5" fill="var(--c-l2)"/>
        <path d="M-14,-4 H6 M2,-8 L7,-4 L2,0 M14,4 H-6 M-2,0 L-7,4 L-2,8" stroke="#fff" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
      `;
    }
    if (node.type === 'cloud') {
      return `
        <path class="topo-node-bg" d="M-24,14 C-36,14 -38,-4 -26,-8 C-24,-22 -4,-26 8,-16 C22,-22 36,-10 30,4 C36,8 32,14 22,14 Z" style="fill:var(--c-cyan-soft);stroke:var(--c-cyan);"/>
        <text y="3" text-anchor="middle" fill="var(--c-cyan)" font-size="11" font-weight="800">ISP</text>
      `;
    }
    if (node.type === 'server' || node.type === 'dns') {
      const col = node.type === 'dns' ? 'var(--c-l7)' : 'var(--c-l4)';
      const soft = node.type === 'dns' ? 'var(--c-l7-soft)' : 'var(--c-l4-soft)';
      return `
        <rect class="topo-node-bg" x="-26" y="-26" width="52" height="52" rx="11" style="fill:${soft};stroke:${col};"/>
        <rect x="-14" y="-16" width="28" height="9" rx="2" fill="${col}"/>
        <rect x="-14" y="-4" width="28" height="9" rx="2" fill="${col}"/>
        <rect x="-14" y="8" width="28" height="9" rx="2" fill="${col}"/>
        <circle cx="9" cy="-11.5" r="1.6" fill="#fff"/>
        <circle cx="9" cy="0.5" r="1.6" fill="#fff"/>
        <circle cx="9" cy="12.5" r="1.6" fill="#fff"/>
      `;
    }
    // PC default
    return `
      <rect class="topo-node-bg" x="-28" y="-24" width="56" height="48" rx="11"/>
      <rect x="-16" y="-14" width="32" height="20" rx="3" fill="var(--text-primary)" fill-opacity="0.08" stroke="var(--text-primary)" stroke-width="2"/>
      <line x1="-10" y1="12" x2="10" y2="12" stroke="var(--text-primary)" stroke-width="2.2" stroke-linecap="round"/>
      <line x1="0" y1="6" x2="0" y2="12" stroke="var(--text-primary)" stroke-width="2"/>
      <circle cx="11" cy="-9" r="2" fill="var(--c-l2)"/>
    `;
  }

  function renderSimulator(container, ctx, params) {
    if (params && params.scenarioId && params.scenarioId !== simState.scenarioId) {
      loadScenario(params.scenarioId);
    } else if (!simState.topology) {
      loadScenario(simState.scenarioId);
    }

    const scenarios = global.NetLab.ScenariosData;

    const runSimulation = (autoPlay = true) => {
      stopAnim();
      const res = SimEngine.generateSimulation(simState.topology, {
        mode: simState.mode,
        srcId: simState.srcId,
        dstId: simState.dstId
      });
      simState.simResult = res;
      if (res.steps.length > 0) {
        simState.stepIdx = 0;
        simState.packetProgress = 0;
        updateUiAfterStep();
        if (autoPlay) startPlayback();
      } else {
        simState.stepIdx = -1;
        updateUiAfterStep();
      }
    };

    const getStepDuration = () => 1350 / simState.speed;

    const tick = (ts) => {
      if (!simState.playing || !simState.simResult || !simState.simResult.steps.length) return;
      if (!simState.stepStartTime) simState.stepStartTime = ts;
      const elapsed = ts - simState.stepStartTime;
      const dur = getStepDuration();
      const t = Math.min(1, elapsed / dur);
      simState.packetProgress = t;
      updatePacketOrbPosition();

      if (t >= 1) {
        const curStep = simState.simResult.steps[simState.stepIdx];
        if (curStep && curStep.applyIpChange) {
          const nd = simState.topology.nodes.find(n => n.id === curStep.applyIpChange.nodeId);
          if (nd) {
            nd.ip = curStep.applyIpChange.ip;
            nd.mask = curStep.applyIpChange.mask;
            nd.gateway = curStep.applyIpChange.gateway;
            nd.dns = curStep.applyIpChange.dns;
            refreshCanvas();
          }
        }
        if (simState.stepIdx < simState.simResult.steps.length - 1) {
          simState.stepIdx++;
          simState.stepStartTime = ts;
          simState.packetProgress = 0;
          updateUiAfterStep();
        } else {
          simState.playing = false;
          simState.rafId = null;
          updatePlaybackButtons();
          return;
        }
      }
      simState.rafId = requestAnimationFrame(tick);
    };

    const startPlayback = () => {
      if (!simState.simResult || !simState.simResult.steps.length) {
        runSimulation(true);
        return;
      }
      if (simState.stepIdx >= simState.simResult.steps.length - 1 && simState.packetProgress >= 0.99) {
        simState.stepIdx = 0;
      }
      if (simState.stepIdx < 0) simState.stepIdx = 0;
      simState.playing = true;
      simState.stepStartTime = 0;
      updatePlaybackButtons();
      updateUiAfterStep();
      simState.rafId = requestAnimationFrame(tick);
    };

    const pausePlayback = () => {
      simState.playing = false;
      if (simState.rafId) {
        cancelAnimationFrame(simState.rafId);
        simState.rafId = null;
      }
      updatePlaybackButtons();
    };

    const getSvgCoords = (svgEl, clientX, clientY) => {
      const pt = svgEl.createSVGPoint();
      pt.x = clientX;
      pt.y = clientY;
      const ctm = svgEl.getScreenCTM();
      if (!ctm) return { x: 460, y: 235 };
      return pt.matrixTransform(ctm.inverse());
    };

    const renderShell = () => {
      const sc = scenarios.find(s => s.id === simState.scenarioId) || scenarios[0];
      const endpointOptions = simState.topology.nodes
        .filter(n => ['pc', 'server', 'dns'].includes(n.type))
        .map(n => `<option value="${n.id}">${n.label} (${n.ip || '0.0.0.0'})</option>`)
        .join('');

      container.innerHTML = `
        <div class="view-header" style="margin-bottom:12px;">
          <div>
            <h1 class="view-title">Mô phỏng Mạng &amp; Giao tiếp Gói tin</h1>
            <p class="view-subtitle">Quan sát trực tiếp cách máy tính, Switch, Router, DNS, DHCP, NAT và VLAN giao tiếp — sửa IP hoặc cắt cáp để xem chuyện gì xảy ra!</p>
          </div>
          <div class="row">
            <button class="btn btn-sm" id="btn-reset-scenario">↺ Đặt lại kịch bản</button>
          </div>
        </div>

        <div class="sim-scenario-strip">
          ${scenarios.map(s => `
            <button class="scenario-chip ${s.id === simState.scenarioId ? 'active' : ''}" data-sc="${s.id}">
              <span class="badge ${s.id === simState.scenarioId ? '' : s.badgeClass}" style="${s.id === simState.scenarioId ? 'background:rgba(255,255,255,0.22);color:#fff;border-color:transparent;' : ''}">${s.badge}</span>
              ${s.short}
            </button>
          `).join('')}
        </div>

        <div class="guide-banner" style="margin-bottom:12px;">
          <div class="guide-icon">🎯</div>
          <div style="flex:1;">
            <h4>${sc.name}</h4>
            <p>${sc.goal}</p>
            <p style="margin-top:3px;font-weight:600;color:var(--brand);">💡 Hướng dẫn: ${sc.guide}</p>
          </div>
        </div>

        <div class="sim-workspace">
          <!-- LEFT: Interactive SVG Canvas + Playback + Narration -->
          <div class="card canvas-card">
            <div class="canvas-toolbar">
              <div class="row">
                <button class="btn btn-sm ${simState.tool === 'select' ? 'btn-soft' : ''}" id="tool-select" title="Chọn & kéo thiết bị">✋ Chọn/Kéo</button>
                <button class="btn btn-sm ${simState.tool === 'link' ? 'btn-soft' : ''}" id="tool-link" title="Nhấp 2 thiết bị để nối cáp">🔗 Nối dây</button>
                <span style="width:1px;height:20px;background:var(--border);"></span>
                <button class="btn btn-sm" data-add="pc">+ PC</button>
                <button class="btn btn-sm" data-add="switch">+ Switch</button>
                <button class="btn btn-sm" data-add="router">+ Router</button>
                <button class="btn btn-sm" data-add="server">+ Server</button>
              </div>
              <div class="canvas-legend">
                <span><i class="legend-dot" style="background:var(--c-l2);"></i>ARP/L2</span>
                <span><i class="legend-dot" style="background:var(--c-l3);"></i>ICMP/IP</span>
                <span><i class="legend-dot" style="background:var(--c-l4);"></i>TCP/NAT</span>
                <span><i class="legend-dot" style="background:var(--c-l7);"></i>DNS/DHCP</span>
                <span><i class="legend-dot" style="background:var(--c-danger);"></i>Lỗi/Đứt cáp</span>
              </div>
            </div>

            <div class="canvas-stage">
              <svg id="topo-svg" class="topo-svg" viewBox="0 0 920 470" xmlns="http://www.w3.org/2000/svg"></svg>
            </div>

            <!-- Send Config & Playback -->
            <div class="playback-bar">
              <div class="row">
                <select class="select" id="sel-mode" style="padding:5px 8px;font-size:12px;">
                  <option value="icmp" ${simState.mode === 'icmp' ? 'selected' : ''}>Ping (ICMP + ARP)</option>
                  <option value="dhcp" ${simState.mode === 'dhcp' ? 'selected' : ''}>DHCP (DORA)</option>
                  <option value="http" ${simState.mode === 'http' ? 'selected' : ''}>Web (DNS + TCP + HTTP)</option>
                  <option value="nat" ${simState.mode === 'nat' ? 'selected' : ''}>NAT/PAT (Private→Public)</option>
                </select>
                <select class="select" id="sel-src" style="padding:5px 8px;font-size:12px;" title="Thiết bị nguồn">${endpointOptions}</select>
                <span style="color:var(--text-muted);font-weight:700;">→</span>
                <select class="select" id="sel-dst" style="padding:5px 8px;font-size:12px;" title="Thiết bị đích">${endpointOptions}</select>
              </div>
              <div class="row">
                <button class="btn btn-sm" id="btn-step-prev" title="Bước trước">⏮</button>
                <button class="btn btn-sm btn-primary" id="btn-play">▶ Phát mô phỏng</button>
                <button class="btn btn-sm" id="btn-step-next" title="Bước tiếp theo">⏭</button>
                <select class="select" id="sel-speed" style="padding:4px 6px;font-size:11.5px;" title="Tốc độ">
                  <option value="0.6" ${simState.speed === 0.6 ? 'selected' : ''}>0.6×</option>
                  <option value="1" ${simState.speed === 1 ? 'selected' : ''}>1×</option>
                  <option value="1.8" ${simState.speed === 1.8 ? 'selected' : ''}>1.8×</option>
                </select>
              </div>
            </div>

            <div class="narration-box" id="narration-box"></div>
          </div>

          <!-- RIGHT: Packet Inspector / Device Config / Live Tables -->
          <div class="card card-compact stack-md">
            <div class="tabs" style="width:100%;display:grid;grid-template-columns:repeat(3,1fr);">
              <button class="tab-btn ${simState.inspectorTab === 'packet' ? 'active' : ''}" data-tab="packet" style="justify-content:center;font-size:12px;">Gói tin</button>
              <button class="tab-btn ${simState.inspectorTab === 'device' ? 'active' : ''}" data-tab="device" style="justify-content:center;font-size:12px;">Thiết bị</button>
              <button class="tab-btn ${simState.inspectorTab === 'tables' ? 'active' : ''}" data-tab="tables" style="justify-content:center;font-size:12px;">Bảng mạng</button>
            </div>
            <div id="inspector-body"></div>
          </div>
        </div>
      `;

      const selSrc = container.querySelector('#sel-src');
      const selDst = container.querySelector('#sel-dst');
      if (selSrc) selSrc.value = simState.srcId;
      if (selDst) selDst.value = simState.dstId;

      // Wire controls
      container.querySelectorAll('[data-sc]').forEach(btn => {
        btn.addEventListener('click', () => {
          loadScenario(btn.dataset.sc);
          renderShell();
          refreshCanvas();
          renderInspector();
          renderNarration();
        });
      });

      container.querySelector('#btn-reset-scenario').addEventListener('click', () => {
        loadScenario(simState.scenarioId);
        renderShell();
        refreshCanvas();
        renderInspector();
        renderNarration();
        ctx.toast('Đã đặt lại kịch bản về trạng thái ban đầu.');
      });

      container.querySelector('#tool-select').addEventListener('click', () => {
        simState.tool = 'select';
        simState.linkFromId = null;
        renderShell();
        refreshCanvas();
        renderInspector();
        renderNarration();
      });

      container.querySelector('#tool-link').addEventListener('click', () => {
        simState.tool = simState.tool === 'link' ? 'select' : 'link';
        simState.linkFromId = null;
        if (simState.tool === 'link') {
          ctx.toast('Chế độ Nối dây: nhấp vào thiết bị thứ 1, rồi thiết bị thứ 2.');
        }
        renderShell();
        refreshCanvas();
        renderInspector();
        renderNarration();
      });

      container.querySelectorAll('[data-add]').forEach(btn => {
        btn.addEventListener('click', () => {
          const type = btn.dataset.add;
          simState.nodeSeq++;
          const id = `${type}_${simState.nodeSeq}`;
          const macHex = String(simState.nodeSeq).padStart(2, '0');
          const newNode = {
            id,
            type,
            label: type === 'pc' ? `PC${simState.nodeSeq}` : type === 'switch' ? `SW${simState.nodeSeq}` : type === 'router' ? `R${simState.nodeSeq}` : `SRV${simState.nodeSeq}`,
            ip: type === 'switch' ? '' : (type === 'router' ? `192.168.1.1` : `192.168.1.${Math.min(250, 10 + simState.nodeSeq)}`),
            mask: type === 'switch' ? '' : '255.255.255.0',
            gateway: (type === 'pc' || type === 'server') ? '192.168.1.1' : '',
            dns: '8.8.8.8',
            mac: `${type.slice(0, 2).toUpperCase()}:AA:BB:CC:00:${macHex}`,
            vlan: 1,
            x: 160 + ((simState.nodeSeq * 73) % 600),
            y: 130 + ((simState.nodeSeq * 59) % 240)
          };
          simState.topology.nodes.push(newNode);
          simState.selectedNodeId = id;
          simState.inspectorTab = 'device';
          ctx.toast(`Đã thêm ${newNode.label}. Dùng nút "🔗 Nối dây" để kết nối!`);
          renderShell();
          refreshCanvas();
          renderInspector();
          renderNarration();
        });
      });

      container.querySelector('#sel-mode').addEventListener('change', e => {
        simState.mode = e.target.value;
        simState.simResult = null;
        simState.stepIdx = -1;
        stopAnim();
        updatePlaybackButtons();
        renderNarration();
        renderInspector();
      });
      selSrc.addEventListener('change', e => { simState.srcId = e.target.value; simState.simResult = null; simState.stepIdx = -1; stopAnim(); updatePlaybackButtons(); renderNarration(); renderInspector(); });
      selDst.addEventListener('change', e => { simState.dstId = e.target.value; simState.simResult = null; simState.stepIdx = -1; stopAnim(); updatePlaybackButtons(); renderNarration(); renderInspector(); });
      container.querySelector('#sel-speed').addEventListener('change', e => { simState.speed = Number(e.target.value); });

      container.querySelector('#btn-play').addEventListener('click', () => {
        if (simState.playing) {
          pausePlayback();
        } else if (!simState.simResult || !simState.simResult.steps.length) {
          runSimulation(true);
        } else {
          startPlayback();
        }
      });
      container.querySelector('#btn-step-prev').addEventListener('click', () => {
        pausePlayback();
        if (simState.simResult && simState.stepIdx > 0) {
          simState.stepIdx--;
          simState.packetProgress = 0.5;
          updateUiAfterStep();
        }
      });
      container.querySelector('#btn-step-next').addEventListener('click', () => {
        pausePlayback();
        if (!simState.simResult || !simState.simResult.steps.length) {
          runSimulation(false);
          return;
        }
        if (simState.stepIdx < simState.simResult.steps.length - 1) {
          simState.stepIdx++;
          simState.packetProgress = 0.5;
          const cur = simState.simResult.steps[simState.stepIdx];
          if (cur && cur.applyIpChange) {
            const nd = simState.topology.nodes.find(n => n.id === cur.applyIpChange.nodeId);
            if (nd) {
              nd.ip = cur.applyIpChange.ip;
              nd.mask = cur.applyIpChange.mask;
              nd.gateway = cur.applyIpChange.gateway;
              nd.dns = cur.applyIpChange.dns;
              refreshCanvas();
            }
          }
          updateUiAfterStep();
        }
      });

      container.querySelectorAll('[data-tab]').forEach(btn => {
        btn.addEventListener('click', () => {
          simState.inspectorTab = btn.dataset.tab;
          container.querySelectorAll('[data-tab]').forEach(b => b.classList.toggle('active', b === btn));
          renderInspector();
        });
      });

      refreshCanvas();
      renderInspector();
      renderNarration();
      updatePlaybackButtons();
    };

    const updatePlaybackButtons = () => {
      const playBtn = container.querySelector('#btn-play');
      if (!playBtn) return;
      if (simState.playing) {
        playBtn.textContent = '⏸ Tạm dừng';
      } else if (simState.simResult && simState.stepIdx >= simState.simResult.steps.length - 1) {
        playBtn.textContent = '↺ Chạy lại';
      } else if (simState.simResult && simState.stepIdx >= 0) {
        playBtn.textContent = '▶ Tiếp tục';
      } else {
        playBtn.textContent = '▶ Phát mô phỏng';
      }
    };

    const refreshCanvas = () => {
      const svg = container.querySelector('#topo-svg');
      if (!svg) return;
      const topo = simState.topology;
      const nodeMap = {};
      topo.nodes.forEach(n => { nodeMap[n.id] = n; });

      const activeStep = (simState.simResult && simState.stepIdx >= 0) ? simState.simResult.steps[simState.stepIdx] : null;

      const zonesSvg = (topo.zones || []).map(z => `
        <g>
          <rect class="zone-rect" x="${z.x}" y="${z.y}" width="${z.w}" height="${z.h}" fill="${z.bg}" stroke="${z.color}"/>
          <text class="zone-label" x="${z.x + 14}" y="${z.y + 20}" fill="${z.color}">${z.label}</text>
        </g>
      `).join('');

      const linksSvg = topo.links.map(l => {
        const a = nodeMap[l.a];
        const b = nodeMap[l.b];
        if (!a || !b) return '';
        const isActive = activeStep && ((activeStep.from === l.a && activeStep.to === l.b) || (activeStep.from === l.b && activeStep.to === l.a));
        const mx = (a.x + b.x) / 2;
        const my = (a.y + b.y) / 2;
        return `
          <g class="topo-link-group" data-link="${l.id}">
            <line x1="${a.x}" y1="${a.y}" x2="${b.x}" y2="${b.y}" stroke="transparent" stroke-width="16" style="cursor:pointer;"/>
            <line class="topo-link ${l.up ? 'up' : 'down'} ${isActive ? 'active' : ''}" x1="${a.x}" y1="${a.y}" x2="${b.x}" y2="${b.y}"/>
            ${!l.up ? `
              <g transform="translate(${mx},${my})">
                <circle r="10" fill="var(--c-danger)"/>
                <path d="M-4,-4 L4,4 M4,-4 L-4,4" stroke="#fff" stroke-width="2" stroke-linecap="round"/>
              </g>
            ` : (l.vlan ? `
              <rect x="${mx - 19}" y="${my - 9}" width="38" height="17" rx="5" fill="var(--bg-surface)" stroke="var(--border-strong)"/>
              <text x="${mx}" y="${my + 3.5}" text-anchor="middle" font-size="9.5" font-weight="700" fill="${l.vlan === 10 ? '#2563eb' : '#7c3aed'}">V${l.vlan}</text>
            ` : '')}
          </g>
        `;
      }).join('');

      const nodesSvg = topo.nodes.map(n => {
        const sel = n.id === simState.selectedNodeId;
        const isLinkSrc = n.id === simState.linkFromId;
        const isTarget = activeStep && (activeStep.from === n.id || activeStep.to === n.id);
        const cidr = (n.ip && n.mask && IPMath.isValidMask(n.mask)) ? `/${IPMath.maskToCidr(n.mask)}` : '';
        const ipLine = n.type === 'switch' ? 'Layer 2' : (n.ip ? `${n.ip}${cidr}` : '0.0.0.0');
        const vlanTag = (n.type === 'pc' && n.vlan && n.vlan > 1)
          ? `<rect x="-22" y="-42" width="44" height="15" rx="4" fill="${n.vlan === 10 ? '#2563eb' : '#7c3aed'}"/><text class="topo-node-vlan" x="0" y="-31.5" fill="#fff">VLAN ${n.vlan}</text>`
          : '';
        return `
          <g class="topo-node ${sel ? 'selected' : ''} ${isLinkSrc ? 'link-source' : ''} ${isTarget && !sel ? 'highlight' : ''}" data-node="${n.id}" transform="translate(${n.x},${n.y})">
            ${vlanTag}
            ${deviceIconSvg(n)}
            <text class="topo-node-label" y="42">${n.label}</text>
            <text class="topo-node-ip" y="55">${ipLine}</text>
          </g>
        `;
      }).join('');

      svg.innerHTML = `${zonesSvg}${linksSvg}${nodesSvg}<g id="packet-layer"></g>`;

      // Click link to toggle up/down (simulate cable cut!)
      svg.querySelectorAll('[data-link]').forEach(g => {
        g.addEventListener('click', e => {
          e.stopPropagation();
          const lid = g.dataset.link;
          const lk = topo.links.find(x => x.id === lid);
          if (!lk) return;
          lk.up = !lk.up;
          ctx.toast(lk.up ? 'Đã cắm lại dây cáp (Link UP).' : 'Đã ngắt dây cáp (Link DOWN) — thử chạy Ping để xem lỗi!');
          simState.simResult = null;
          simState.stepIdx = -1;
          stopAnim();
          refreshCanvas();
          renderNarration();
          updatePlaybackButtons();
        });
      });

      // Drag / click nodes
      svg.querySelectorAll('[data-node]').forEach(g => {
        let dragging = false;
        let moved = false;
        let startPt = null;
        let origX = 0;
        let origY = 0;

        const nid = g.dataset.node;
        const node = nodeMap[nid];

        g.addEventListener('pointerdown', e => {
          e.stopPropagation();
          if (simState.tool === 'link') {
            handleLinkClick(nid);
            return;
          }
          dragging = true;
          moved = false;
          startPt = getSvgCoords(svg, e.clientX, e.clientY);
          origX = node.x;
          origY = node.y;
          g.setPointerCapture(e.pointerId);
        });

        g.addEventListener('pointermove', e => {
          if (!dragging) return;
          const pt = getSvgCoords(svg, e.clientX, e.clientY);
          const dx = pt.x - startPt.x;
          const dy = pt.y - startPt.y;
          if (Math.abs(dx) > 3 || Math.abs(dy) > 3) moved = true;
          node.x = Math.max(46, Math.min(874, origX + dx));
          node.y = Math.max(52, Math.min(410, origY + dy));
          g.setAttribute('transform', `translate(${node.x},${node.y})`);
          // update connected lines directly for 60fps smooth drag
          topo.links.forEach(l => {
            if (l.a === nid || l.b === nid) {
              const a = nodeMap[l.a];
              const b = nodeMap[l.b];
              const grp = svg.querySelector(`[data-link="${l.id}"]`);
              if (grp) {
                grp.querySelectorAll('line').forEach(ln => {
                  ln.setAttribute('x1', a.x);
                  ln.setAttribute('y1', a.y);
                  ln.setAttribute('x2', b.x);
                  ln.setAttribute('y2', b.y);
                });
              }
            }
          });
          updatePacketOrbPosition();
        });

        g.addEventListener('pointerup', () => {
          if (!dragging) return;
          dragging = false;
          if (!moved) {
            simState.selectedNodeId = nid;
            simState.inspectorTab = 'device';
            container.querySelectorAll('[data-tab]').forEach(b => b.classList.toggle('active', b.dataset.tab === 'device'));
            refreshCanvas();
            renderInspector();
          } else {
            refreshCanvas();
          }
        });
      });

      updatePacketOrbPosition();
    };

    const handleLinkClick = (nid) => {
      if (!simState.linkFromId) {
        simState.linkFromId = nid;
        refreshCanvas();
        return;
      }
      if (simState.linkFromId === nid) {
        simState.linkFromId = null;
        refreshCanvas();
        return;
      }
      const exists = simState.topology.links.some(l => (l.a === simState.linkFromId && l.b === nid) || (l.a === nid && l.b === simState.linkFromId));
      if (exists) {
        ctx.toast('Hai thiết bị này đã có dây nối rồi!');
      } else {
        const lid = `l_${Date.now()}`;
        simState.topology.links.push({ id: lid, a: simState.linkFromId, b: nid, portA: 'Port', portB: 'Port', up: true });
        ctx.toast('Đã nối dây cáp thành công!');
      }
      simState.linkFromId = null;
      refreshCanvas();
    };

    const updatePacketOrbPosition = () => {
      const svg = container.querySelector('#topo-svg');
      if (!svg) return;
      const layer = svg.querySelector('#packet-layer');
      if (!layer) return;
      const step = (simState.simResult && simState.stepIdx >= 0) ? simState.simResult.steps[simState.stepIdx] : null;
      if (!step) {
        layer.innerHTML = '';
        return;
      }
      const nodeMap = {};
      simState.topology.nodes.forEach(n => { nodeMap[n.id] = n; });
      const a = nodeMap[step.from];
      const b = nodeMap[step.to];
      if (!a || !b) return;
      const t = Math.max(0, Math.min(1, simState.packetProgress));
      const x = a.x + (b.x - a.x) * t;
      const y = a.y + (b.y - a.y) * t;
      const isBcast = step.status === 'broadcast';
      const isDrop = step.status === 'drop';
      const w = Math.max(46, step.proto.length * 8.5 + 16);

      layer.innerHTML = `
        <g class="packet-orb" transform="translate(${x},${y})">
          ${isBcast ? `<circle r="${16 + t * 18}" fill="none" stroke="${step.color}" stroke-width="2" stroke-opacity="${(1 - t * 0.7).toFixed(2)}"/>` : ''}
          ${isDrop ? `<circle r="${22 + Math.sin(t * Math.PI) * 8}" fill="none" stroke="#e11d48" stroke-width="3" stroke-dasharray="4 3"/>` : ''}
          <rect x="${-w / 2}" y="-13" width="${w}" height="26" rx="13" fill="${step.color}" stroke="#ffffff" stroke-width="2"/>
          <text class="packet-orb-label" y="0">${step.proto}</text>
        </g>
      `;
    };

    const renderNarration = () => {
      const box = container.querySelector('#narration-box');
      if (!box) return;
      const res = simState.simResult;
      if (!res || !res.steps.length || simState.stepIdx < 0) {
        box.innerHTML = `
          <span class="step-badge" style="background:var(--text-muted);">Sẵn sàng</span>
          <div>
            <div style="font-weight:700;font-size:13px;">Nhấn "▶ Phát mô phỏng" để xem từng gói tin di chuyển</div>
            <p style="font-size:12.5px;">Mẹo: Bạn có thể <strong>nhấp vào dây cáp</strong> để ngắt/cắm lại dây, hoặc <strong>nhấp vào thiết bị</strong> (như PC1) để sửa IP, Subnet Mask, Default Gateway và VLAN.</p>
          </div>
        `;
        return;
      }
      const step = res.steps[simState.stepIdx];
      box.innerHTML = `
        <span class="step-badge" style="background:${step.color};">Bước ${step.index}/${res.steps.length}</span>
        <div style="flex:1;min-width:0;">
          <div style="font-weight:700;font-size:13.2px;color:${step.status === 'drop' ? 'var(--c-danger)' : 'var(--text-primary)'};">${step.title}</div>
          <p style="font-size:12.6px;margin-top:2px;">${step.narration}</p>
          ${simState.stepIdx === res.steps.length - 1 ? `
            <div class="badge ${res.ok ? 'badge-success' : 'badge-danger'}" style="margin-top:6px;">${res.summary}</div>
          ` : ''}
        </div>
      `;
    };

    const renderInspector = () => {
      const body = container.querySelector('#inspector-body');
      if (!body) return;

      if (simState.inspectorTab === 'packet') {
        const res = simState.simResult;
        if (!res || !res.steps.length) {
          body.innerHTML = `<div class="empty-state">Chưa có gói tin nào.<br/>Hãy nhấn <strong>▶ Phát mô phỏng</strong> để ghi lại quá trình trao đổi gói tin.</div>`;
          return;
        }
        const cur = res.steps[Math.max(0, simState.stepIdx)];
        body.innerHTML = `
          <div class="stack-md">
            <div>
              <div style="font-size:11px;font-weight:700;color:var(--text-muted);text-transform:uppercase;margin-bottom:6px;">Tiêu đề gói tin (Bước ${cur.index})</div>
              <div class="stack-sm">
                ${(cur.layers || []).map(l => `
                  <div class="layer-card ${l.cls}">
                    <strong style="font-size:12px;">${l.name}</strong>
                    <div class="layer-kv">
                      ${Object.entries(l.fields).map(([k, v]) => `<span>${k}:</span><span style="word-break:break-all;">${v}</span>`).join('')}
                    </div>
                  </div>
                `).join('') || '<div class="empty-state" style="padding:10px;">Không có header chi tiết.</div>'}
              </div>
            </div>
            <div>
              <div style="font-size:11px;font-weight:700;color:var(--text-muted);text-transform:uppercase;margin-bottom:6px;">Dòng thời gian (${res.steps.length} bước)</div>
              <div class="trace-list">
                ${res.steps.map((s, idx) => `
                  <button class="trace-item ${idx === simState.stepIdx ? 'active' : (idx < simState.stepIdx ? 'past' : '')}" data-jump="${idx}">
                    <span style="color:var(--text-muted);font-family:var(--font-mono);">#${s.index}</span>
                    <span class="badge ${s.badgeClass}" style="justify-content:center;padding:1px 5px;font-size:10px;">${s.proto}</span>
                    <span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${s.title}</span>
                  </button>
                `).join('')}
              </div>
            </div>
          </div>
        `;
        body.querySelectorAll('[data-jump]').forEach(btn => {
          btn.addEventListener('click', () => {
            pausePlayback();
            simState.stepIdx = Number(btn.dataset.jump);
            simState.packetProgress = 0.55;
            updateUiAfterStep();
          });
        });
        return;
      }

      if (simState.inspectorTab === 'device') {
        const node = simState.topology.nodes.find(n => n.id === simState.selectedNodeId);
        if (!node) {
          body.innerHTML = `<div class="empty-state">Nhấp vào bất kỳ thiết bị nào trên sơ đồ để xem và chỉnh sửa cấu hình.</div>`;
          return;
        }
        const canEditIp = node.type !== 'switch';
        body.innerHTML = `
          <div class="stack-md">
            <div class="row-between">
              <div>
                <div style="font-weight:750;font-size:15px;">${node.label}</div>
                <div style="font-size:11.5px;color:var(--text-muted);text-transform:uppercase;">Loại: ${node.type}</div>
              </div>
              <span class="badge mono" style="font-size:10.5px;">MAC: ${node.mac}</span>
            </div>

            <div class="field">
              <label>Tên hiển thị</label>
              <input class="input" id="cfg-label" value="${node.label}"/>
            </div>

            ${canEditIp ? `
              <div class="field">
                <label>Địa chỉ IPv4</label>
                <input class="input mono" id="cfg-ip" value="${node.ip || ''}" placeholder="192.168.1.10"/>
              </div>
              <div class="field">
                <label>Subnet Mask</label>
                <input class="input mono" id="cfg-mask" value="${node.mask || ''}" placeholder="255.255.255.0"/>
              </div>
              ${node.type !== 'router' && node.type !== 'cloud' ? `
                <div class="field">
                  <label>Default Gateway</label>
                  <input class="input mono" id="cfg-gw" value="${node.gateway || ''}" placeholder="192.168.1.1"/>
                </div>
                <div class="field">
                  <label>DNS Server</label>
                  <input class="input mono" id="cfg-dns" value="${node.dns || ''}" placeholder="8.8.8.8"/>
                </div>
                <div class="field">
                  <label>VLAN ID (1 = mặc định)</label>
                  <input class="input mono" type="number" min="1" max="4094" id="cfg-vlan" value="${node.vlan || 1}"/>
                </div>
              ` : ''}
            ` : `
              <div class="tip-box">Switch Layer 2 chuyển tiếp dựa trên <strong>địa chỉ MAC</strong> (không cần đặt IP cho PC khi đi qua Switch). Hãy chuyển sang tab <strong>Bảng mạng</strong> để xem Switch tự học bảng MAC!</div>
            `}

            ${node.interfaces ? `
              <div>
                <div style="font-size:11.5px;font-weight:700;color:var(--text-muted);margin-bottom:4px;">Các cổng Router</div>
                <div class="table-wrap">
                  <table class="data-table">
                    <thead><tr><th>Cổng</th><th>IP</th><th>Mask</th></tr></thead>
                    <tbody>
                      ${Object.values(node.interfaces).map(inf => `
                        <tr><td class="mono">${inf.name}</td><td class="mono">${inf.ip}</td><td class="mono">/${IPMath.maskToCidr(inf.mask)}</td></tr>
                      `).join('')}
                    </tbody>
                  </table>
                </div>
              </div>
            ` : ''}

            <div class="row">
              <button class="btn btn-primary btn-sm" style="flex:1;" id="btn-save-cfg">Lưu &amp; Chạy lại</button>
              <button class="btn btn-danger btn-sm" id="btn-del-node">Xóa</button>
            </div>
          </div>
        `;

        body.querySelector('#btn-save-cfg').addEventListener('click', () => {
          node.label = body.querySelector('#cfg-label').value.trim() || node.label;
          if (canEditIp) {
            const ipVal = body.querySelector('#cfg-ip').value.trim();
            const maskVal = body.querySelector('#cfg-mask').value.trim();
            if (ipVal && ipVal !== '0.0.0.0' && !IPMath.isValidIp(ipVal)) {
              ctx.toast('Địa chỉ IP không hợp lệ! Ví dụ đúng: 192.168.1.10');
              return;
            }
            if (maskVal && maskVal !== '0.0.0.0' && !IPMath.isValidMask(maskVal)) {
              ctx.toast('Subnet Mask không hợp lệ! Ví dụ đúng: 255.255.255.0');
              return;
            }
            node.ip = ipVal;
            node.mask = maskVal;
            const gwEl = body.querySelector('#cfg-gw');
            if (gwEl) node.gateway = gwEl.value.trim();
            const dnsEl = body.querySelector('#cfg-dns');
            if (dnsEl) node.dns = dnsEl.value.trim();
            const vlEl = body.querySelector('#cfg-vlan');
            if (vlEl) node.vlan = Math.max(1, Math.min(4094, Number(vlEl.value) || 1));
          }
          // sync src/dst dropdown labels
          const selSrc = container.querySelector('#sel-src');
          const selDst = container.querySelector('#sel-dst');
          const opts = simState.topology.nodes.filter(n => ['pc', 'server', 'dns'].includes(n.type))
            .map(n => `<option value="${n.id}">${n.label} (${n.ip || '0.0.0.0'})</option>`).join('');
          if (selSrc) { selSrc.innerHTML = opts; selSrc.value = simState.srcId; }
          if (selDst) { selDst.innerHTML = opts; selDst.value = simState.dstId; }
          refreshCanvas();
          simState.inspectorTab = 'packet';
          container.querySelectorAll('[data-tab]').forEach(b => b.classList.toggle('active', b.dataset.tab === 'packet'));
          runSimulation(true);
          ctx.toast(`Đã lưu cấu hình ${node.label} và chạy lại mô phỏng!`);
        });

        body.querySelector('#btn-del-node').addEventListener('click', () => {
          if (simState.topology.nodes.length <= 2) {
            ctx.toast('Cần giữ lại ít nhất 2 thiết bị trên sơ đồ.');
            return;
          }
          simState.topology.nodes = simState.topology.nodes.filter(n => n.id !== node.id);
          simState.topology.links = simState.topology.links.filter(l => l.a !== node.id && l.b !== node.id);
          simState.selectedNodeId = simState.topology.nodes[0].id;
          simState.simResult = null;
          simState.stepIdx = -1;
          renderShell();
          ctx.toast(`Đã xóa thiết bị ${node.label}.`);
        });
        return;
      }

      // Live Tables Tab
      const curStep = (simState.simResult && simState.stepIdx >= 0) ? simState.simResult.steps[simState.stepIdx] : null;
      const snap = curStep ? curStep.snapshot : { macTables: {}, arpTables: {}, natTable: [] };
      const nodeMap = {};
      simState.topology.nodes.forEach(n => { nodeMap[n.id] = n; });
      const routers = simState.topology.nodes.filter(n => n.type === 'router' && n.routes);

      const macHtml = Object.keys(snap.macTables).length
        ? Object.entries(snap.macTables).map(([swId, rows]) => `
            <div style="margin-bottom:8px;">
              <strong style="font-size:12px;">Switch ${(nodeMap[swId] && nodeMap[swId].label) || swId} — Bảng MAC</strong>
              <div class="table-wrap" style="margin-top:4px;">
                <table class="data-table"><thead><tr><th>MAC</th><th>Cổng</th><th>VLAN</th></tr></thead>
                <tbody>${rows.map(r => `<tr><td class="mono">${r.mac}</td><td class="mono">${r.port}</td><td>${r.vlan}</td></tr>`).join('')}</tbody></table>
              </div>
            </div>
          `).join('')
        : `<p style="font-size:12px;color:var(--text-muted);">Chưa có dữ liệu — chạy mô phỏng để thấy Switch tự học MAC!</p>`;

      const arpHtml = Object.keys(snap.arpTables).length
        ? Object.entries(snap.arpTables).map(([nid, rows]) => `
            <div style="margin-bottom:8px;">
              <strong style="font-size:12px;">${(nodeMap[nid] && nodeMap[nid].label) || nid} — ARP Cache</strong>
              <div class="table-wrap" style="margin-top:4px;">
                <table class="data-table"><thead><tr><th>IP</th><th>MAC</th></tr></thead>
                <tbody>${rows.map(r => `<tr><td class="mono">${r.ip}</td><td class="mono">${r.mac}</td></tr>`).join('')}</tbody></table>
              </div>
            </div>
          `).join('')
        : `<p style="font-size:12px;color:var(--text-muted);">Trống.</p>`;

      const routeHtml = routers.length
        ? routers.map(r => `
            <div style="margin-bottom:8px;">
              <strong style="font-size:12px;">Router ${r.label} — Routing Table</strong>
              <div class="table-wrap" style="margin-top:4px;">
                <table class="data-table"><thead><tr><th>Mã</th><th>Đích</th><th>Next-Hop</th><th>Cổng</th></tr></thead>
                <tbody>${r.routes.map(rt => `<tr><td><code>${rt.type}</code></td><td class="mono">${rt.dest}/${IPMath.maskToCidr(rt.mask)}</td><td class="mono">${rt.nextHop}</td><td class="mono">${rt.iface}</td></tr>`).join('')}</tbody></table>
              </div>
            </div>
          `).join('')
        : '';

      const natHtml = (snap.natTable && snap.natTable.length)
        ? `
          <div>
            <strong style="font-size:12px;color:var(--c-warn);">Bảng NAT Translation (PAT)</strong>
            <div class="table-wrap" style="margin-top:4px;">
              <table class="data-table"><thead><tr><th>Inside (Private)</th><th>Outside (Public)</th><th>Đích</th></tr></thead>
              <tbody>${snap.natTable.map(nt => `<tr><td class="mono">${nt.inside}</td><td class="mono">${nt.outside}</td><td class="mono">${nt.dst}</td></tr>`).join('')}</tbody></table>
            </div>
          </div>
        ` : '';

      body.innerHTML = `<div class="stack-md">${macHtml}${arpHtml}${natHtml}${routeHtml}</div>`;
    };

    const updateUiAfterStep = () => {
      refreshCanvas();
      renderNarration();
      renderInspector();
      updatePlaybackButtons();
    };

    renderShell();
  }

  global.NetLab = global.NetLab || {};
  global.NetLab.ViewSimulator = {
    render: renderSimulator,
    cleanup: stopAnim
  };
})(window);
