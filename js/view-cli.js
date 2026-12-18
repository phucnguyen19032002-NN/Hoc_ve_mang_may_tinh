/* NetLab VN — Simulated Windows CMD & Cisco IOS CLI Lab with Guided Missions */
(function (global) {
  'use strict';

  const IPMath = global.NetLab.IPMath;

  function createFreshSession() {
    return {
      cmds: [],
      history: [],
      histIdx: -1,
      mode: 'pc', // pc | router | switch
      lines: [
        { cls: 'info', text: 'NetLab VN — Trình mô phỏng CLI (Windows CMD & Cisco IOS)' },
        { cls: 'dim', text: 'Gõ "help" để xem danh sách lệnh hỗ trợ, hoặc chọn Nhiệm vụ ở cột bên trái để làm theo hướng dẫn.' },
        { cls: '', text: '' }
      ],
      router: {
        hostname: 'Router',
        level: 'user', // user | priv | conf | if | vlan
        privEver: false,
        confEver: false,
        curIface: null,
        saved: false,
        ifaces: {
          'g0/0': { name: 'GigabitEthernet0/0', ip: 'unassigned', mask: '', up: false },
          'g0/1': { name: 'GigabitEthernet0/1', ip: '10.0.0.1', mask: '255.255.255.252', up: true }
        },
        routes: [
          { type: 'C', dest: '10.0.0.0', mask: '255.255.255.252', nextHop: 'directly connected', iface: 'G0/1' }
        ]
      },
      sw: {
        hostname: 'Switch',
        level: 'user',
        curPort: null,
        curVlan: null,
        vlans: {
          1: { name: 'default' }
        },
        ports: {
          'fa0/1': { name: 'FastEthernet0/1', mode: 'access', vlan: 1 },
          'fa0/2': { name: 'FastEthernet0/2', mode: 'access', vlan: 1 },
          'g0/1': { name: 'GigabitEthernet0/1', mode: 'access', vlan: 1 }
        }
      }
    };
  }

  let s = createFreshSession();
  let activeMissionId = global.NetLab.CLIMissions[0].id;

  function getPrompt() {
    if (s.mode === 'pc') return 'C:\\Users\\NetLab>';
    if (s.mode === 'router') {
      const r = s.router;
      if (r.level === 'user') return `${r.hostname}>`;
      if (r.level === 'priv') return `${r.hostname}#`;
      if (r.level === 'conf') return `${r.hostname}(config)#`;
      if (r.level === 'if') return `${r.hostname}(config-if)#`;
    }
    const w = s.sw;
    if (w.level === 'user') return `${w.hostname}>`;
    if (w.level === 'priv') return `${w.hostname}#`;
    if (w.level === 'conf') return `${w.hostname}(config)#`;
    if (w.level === 'if') return `${w.hostname}(config-if)#`;
    if (w.level === 'vlan') return `${w.hostname}(config-vlan)#`;
    return '>';
  }

  function out(text, cls = '') {
    s.lines.push({ cls, text });
  }

  function normIface(raw) {
    const x = raw.toLowerCase().replace(/\s+/g, '');
    if (/^(g|gi|gig|gigabitethernet)0\/0$/.test(x)) return 'g0/0';
    if (/^(g|gi|gig|gigabitethernet)0\/1$/.test(x)) return 'g0/1';
    if (/^(f|fa|fastethernet)0\/1$/.test(x)) return 'fa0/1';
    if (/^(f|fa|fastethernet)0\/2$/.test(x)) return 'fa0/2';
    return null;
  }

  function runPcCmd(low, raw) {
    if (low === 'help' || low === '?') {
      out('Lệnh Windows CMD hỗ trợ:', 'info');
      out('  ipconfig [/all]        Xem cấu hình IP, Mask, Gateway, MAC, DNS');
      out('  ping <ip>              Kiểm tra kết nối ICMP (vd: ping 192.168.1.1)');
      out('  tracert <ip>           Theo dõi từng chặng Router');
      out('  arp -a                 Xem bảng ánh xạ IP ↔ MAC');
      out('  nslookup <domain>      Kiểm tra phân giải DNS (vd: nslookup web.netlab.vn)');
      out('  cls                    Xóa màn hình terminal');
      return;
    }
    if (low === 'cls' || low === 'clear') { s.lines = []; return; }
    if (low === 'ipconfig') {
      out('Ethernet adapter LAN0:');
      out('   IPv4 Address. . . . . . . . . . . : 192.168.1.10');
      out('   Subnet Mask . . . . . . . . . . . : 255.255.255.0');
      out('   Default Gateway . . . . . . . . . : 192.168.1.1');
      return;
    }
    if (low === 'ipconfig /all') {
      out('Windows IP Configuration');
      out('   Host Name . . . . . . . . . . . . : PC-NETLAB-01');
      out('Ethernet adapter LAN0:');
      out('   Physical Address. . . . . . . . . : AA-AA-AA-01-01-10');
      out('   DHCP Enabled. . . . . . . . . . . : Yes');
      out('   IPv4 Address. . . . . . . . . . . : 192.168.1.10(Preferred)');
      out('   Subnet Mask . . . . . . . . . . . : 255.255.255.0');
      out('   Default Gateway . . . . . . . . . : 192.168.1.1');
      out('   DNS Servers . . . . . . . . . . . : 203.0.113.53');
      return;
    }
    if (low.startsWith('ping ')) {
      const target = raw.trim().split(/\s+/)[1];
      if (!target) { out('Cách dùng: ping <ip>', 'warn'); return; }
      if (target === '127.0.0.1' || target === 'localhost' || IPMath.isValidIp(target)) {
        out(`Pinging ${target} with 32 bytes of data:`);
        const ttl = target.startsWith('192.168.1.') || target === '127.0.0.1' ? 128 : 56;
        for (let i = 0; i < 4; i++) {
          out(`Reply from ${target === 'localhost' ? '127.0.0.1' : target}: bytes=32 time=${i + 1}ms TTL=${ttl}`, 'ok');
        }
        out(`Ping statistics: Packets: Sent = 4, Received = 4, Lost = 0 (0% loss)`, 'dim');
      } else {
        out(`Ping request could not find host ${target}.`, 'err');
      }
      return;
    }
    if (low.startsWith('tracert ')) {
      const target = raw.trim().split(/\s+/)[1] || '8.8.8.8';
      out(`Tracing route to ${target} over a maximum of 30 hops:`);
      out(`  1    <1 ms    <1 ms    <1 ms  192.168.1.1 (Default Gateway)`);
      out(`  2     4 ms     3 ms     4 ms  10.0.0.2 (Core Router)`);
      out(`  3    12 ms    11 ms    12 ms  203.0.113.254 (ISP Gateway)`);
      out(`  4    24 ms    22 ms    25 ms  ${target}`, 'ok');
      out('Trace complete.', 'dim');
      return;
    }
    if (low === 'arp -a') {
      out('Interface: 192.168.1.10 --- 0x5');
      out('  Internet Address      Physical Address      Type');
      out('  192.168.1.1           rr-00-01-00-00-01     dynamic');
      out('  192.168.1.20          bb-bb-bb-00-02-02     dynamic');
      out('  192.168.1.255         ff-ff-ff-ff-ff-ff     static');
      return;
    }
    if (low.startsWith('nslookup')) {
      const dom = raw.trim().split(/\s+/)[1] || 'web.netlab.vn';
      out('Server:  dns.netlab.vn');
      out('Address:  203.0.113.53');
      out('');
      const ip = dom.includes('netlab') ? '203.0.113.10' : '93.184.216.34';
      out(`Name:    ${dom}`);
      out(`Address: ${ip}`, 'ok');
      return;
    }
    out(`'${raw.trim()}' không được nhận diện. Gõ "help" để xem các lệnh hỗ trợ.`, 'err');
  }

  function runIosShow(sub, devType) {
    if (/^ip\s+(int|interface)\s+(br|brief)$/.test(sub)) {
      if (devType === 'router') {
        out('Interface          IP-Address     OK? Method Status                Protocol');
        Object.values(s.router.ifaces).forEach(inf => {
          const st = inf.up ? 'up' : 'administratively down';
          const pr = inf.up ? 'up' : 'down';
          const shortName = inf.name.replace('GigabitEthernet', 'GigEth');
          out(`${shortName.padEnd(19)}${inf.ip.padEnd(15)}YES manual ${st.padEnd(22)}${pr}`, inf.up ? 'ok' : 'warn');
        });
      } else {
        out('Port      Mode     VLAN');
        Object.values(s.sw.ports).forEach(p => {
          out(`${p.name.padEnd(20)} ${p.mode.padEnd(8)} ${p.mode === 'trunk' ? 'all (802.1Q)' : p.vlan}`);
        });
      }
      return;
    }
    if (/^ip\s+route$/.test(sub) && devType === 'router') {
      out('Codes: C - connected, S - static, * - candidate default');
      s.router.routes.forEach(r => {
        const prefix = IPMath.maskToCidr(r.mask);
        out(`${r.type.padEnd(3)} ${r.dest}/${prefix} via ${r.nextHop} ${r.iface ? `(${r.iface})` : ''}`, 'info');
      });
      return;
    }
    if (/^vlan(\s+brief)?$/.test(sub) && devType === 'switch') {
      out('VLAN Name                             Status    Ports');
      Object.entries(s.sw.vlans).forEach(([vid, v]) => {
        const ports = Object.values(s.sw.ports)
          .filter(p => p.mode === 'access' && String(p.vlan) === String(vid))
          .map(p => p.name.replace('FastEthernet', 'Fa').replace('GigabitEthernet', 'Gi')).join(', ');
        out(`${vid.padEnd(5)}${v.name.padEnd(33)}active    ${ports}`);
      });
      return;
    }
    if (/^mac\s+address-table$/.test(sub) && devType === 'switch') {
      out('Vlan    Mac Address       Type        Ports');
      out('----    -----------       --------    -----');
      out('   1    aa:aa:aa:00:01:01 DYNAMIC     Fa0/1');
      out('  10    bb:bb:bb:00:02:02 DYNAMIC     Fa0/2');
      return;
    }
    if (/^(run|running-config)$/.test(sub)) {
      if (devType === 'router') {
        out(`hostname ${s.router.hostname}`);
        Object.values(s.router.ifaces).forEach(inf => {
          out(`interface ${inf.name}`);
          if (inf.ip !== 'unassigned') out(` ip address ${inf.ip} ${inf.mask}`);
          out(inf.up ? ' no shutdown' : ' shutdown');
        });
        s.router.routes.filter(r => r.type.startsWith('S')).forEach(r => {
          out(`ip route ${r.dest} ${r.mask} ${r.nextHop}`);
        });
      } else {
        out(`hostname ${s.sw.hostname}`);
        Object.entries(s.sw.vlans).forEach(([vid, v]) => {
          if (vid !== '1') out(`vlan ${vid}\n name ${v.name}`);
        });
        Object.values(s.sw.ports).forEach(p => {
          out(`interface ${p.name}\n switchport mode ${p.mode}${p.mode === 'access' ? `\n switchport access vlan ${p.vlan}` : ''}`);
        });
      }
      return;
    }
    out('% Lệnh show không hợp lệ. Thử: show ip int brief | show ip route | show vlan brief | show run', 'warn');
  }

  function runRouterCmd(low, raw) {
    const r = s.router;
    if (low === 'help' || low === '?') {
      out('Lệnh Router Cisco IOS hỗ trợ:', 'info');
      out('  enable / en                          Vào chế độ đặc quyền (#)');
      out('  configure terminal / conf t          Vào chế độ cấu hình');
      out('  hostname <tên>                       Đặt tên Router');
      out('  interface g0/0  (hoặc int g0/0)      Chọn cổng mạng');
      out('  ip address <ip> <mask>               Gán địa chỉ IP cho cổng');
      out('  no shutdown / shutdown               Bật / tắt cổng');
      out('  ip route <net> <mask> <next-hop>     Thêm Static / Default Route');
      out('  show ip interface brief              Xem nhanh trạng thái cổng');
      out('  show ip route | show running-config  Xem định tuyến / cấu hình');
      out('  write memory (hoặc copy run start)   Lưu cấu hình');
      out('  do <show-cmd> | end | exit | clear');
      return;
    }
    if (low === 'clear' || low === 'cls') { s.lines = []; return; }

    if (low.startsWith('do ')) {
      const inner = low.slice(3).trim().replace(/^(sh|show)\s+/, '');
      runIosShow(inner, 'router');
      return;
    }

    if (low === 'exit') {
      if (r.level === 'if') r.level = 'conf';
      else if (r.level === 'conf') r.level = 'priv';
      else if (r.level === 'priv') r.level = 'user';
      return;
    }
    if (low === 'end') {
      if (r.level === 'conf' || r.level === 'if') r.level = 'priv';
      return;
    }
    if (r.level === 'user') {
      if (low === 'en' || low === 'enable') { r.level = 'priv'; r.privEver = true; return; }
      out('% Vui lòng gõ "enable" để vào chế độ đặc quyền trước.', 'warn');
      return;
    }
    if (r.level === 'priv') {
      if (/^(conf|configure)\s+(t|terminal)$/.test(low)) { r.level = 'conf'; r.confEver = true; return; }
      if (/^(sh|show)\s+/.test(low)) { runIosShow(low.replace(/^(sh|show)\s+/, ''), 'router'); return; }
      if (low === 'wr' || low === 'write' || low === 'write memory' || /^copy\s+(run|running-config)\s+(start|startup-config)$/.test(low)) {
        r.saved = true;
        out('Building configuration...\n[OK] Đã lưu running-config vào startup-config!', 'ok');
        return;
      }
      out('% Lệnh không hợp lệ ở chế độ #. Thử "conf t", "show ip int brief", "show ip route", "write memory".', 'err');
      return;
    }
    if (r.level === 'conf' || r.level === 'if') {
      if (/^hostname\s+/.test(low)) {
        r.hostname = raw.trim().split(/\s+/)[1] || r.hostname;
        return;
      }
      if (/^(int|interface)\s+/.test(low)) {
        const key = normIface(raw.trim().split(/\s+/).slice(1).join(''));
        if (!key || !r.ifaces[key]) { out('% Chỉ hỗ trợ cổng g0/0 hoặc g0/1 trên lab này.', 'err'); return; }
        r.curIface = key;
        r.level = 'if';
        return;
      }
      if (/^ip\s+route\s+/.test(low)) {
        const parts = raw.trim().split(/\s+/);
        if (parts.length >= 5 && IPMath.isValidIp(parts[2]) && IPMath.isValidMask(parts[3]) && IPMath.isValidIp(parts[4])) {
          const isDef = parts[2] === '0.0.0.0' && parts[3] === '0.0.0.0';
          r.routes.push({ type: isDef ? 'S*' : 'S', dest: parts[2], mask: parts[3], nextHop: parts[4], iface: '' });
          out(`Đã thêm ${isDef ? 'Default Route' : 'Static Route'} → ${parts[2]}/${IPMath.maskToCidr(parts[3])} via ${parts[4]}`, 'ok');
        } else {
          out('% Cú pháp: ip route <network> <mask> <next-hop-ip>', 'err');
        }
        return;
      }
    }
    if (r.level === 'if') {
      const inf = r.ifaces[r.curIface];
      if (/^ip\s+(addr|address)\s+/.test(low)) {
        const parts = raw.trim().split(/\s+/);
        if (parts.length >= 4 && IPMath.isValidIp(parts[2]) && IPMath.isValidMask(parts[3])) {
          inf.ip = parts[2];
          inf.mask = parts[3];
          out(`Đã gán ${inf.ip}/${IPMath.maskToCidr(inf.mask)} cho ${inf.name}.`, 'ok');
        } else {
          out('% IP hoặc Subnet Mask không hợp lệ. Cú pháp: ip address 192.168.10.1 255.255.255.0', 'err');
        }
        return;
      }
      if (low === 'no shutdown' || low === 'no shut') {
        inf.up = true;
        out(`%LINK-3-UPDOWN: Interface ${inf.name}, changed state to up`, 'ok');
        return;
      }
      if (low === 'shutdown' || low === 'shut') {
        inf.up = false;
        out(`%LINK-5-CHANGED: Interface ${inf.name}, changed state to administratively down`, 'warn');
        return;
      }
    }
    out('% Lệnh chưa được nhận diện. Gõ "help" để xem gợi ý.', 'err');
  }

  function runSwitchCmd(low, raw) {
    const w = s.sw;
    if (low === 'help' || low === '?') {
      out('Lệnh Switch Cisco IOS hỗ trợ:', 'info');
      out('  enable | conf t | exit | end');
      out('  vlan <id>                            Tạo VLAN (vd: vlan 10)');
      out('  name <tên>                           Đặt tên VLAN (vd: name KeToan)');
      out('  int fa0/1  |  int g0/1               Chọn cổng Switch');
      out('  switchport mode access | trunk       Đặt chế độ cổng');
      out('  switchport access vlan <id>          Gán cổng Access vào VLAN');
      out('  show vlan brief | show mac address-table | show ip int brief');
      return;
    }
    if (low === 'clear' || low === 'cls') { s.lines = []; return; }
    if (low.startsWith('do ')) {
      runIosShow(low.slice(3).trim().replace(/^(sh|show)\s+/, ''), 'switch');
      return;
    }
    if (low === 'exit') {
      if (w.level === 'if' || w.level === 'vlan') w.level = 'conf';
      else if (w.level === 'conf') w.level = 'priv';
      else if (w.level === 'priv') w.level = 'user';
      return;
    }
    if (low === 'end') {
      if (w.level !== 'user') w.level = 'priv';
      return;
    }
    if (w.level === 'user') {
      if (low === 'en' || low === 'enable') { w.level = 'priv'; return; }
      out('% Gõ "enable" trước.', 'warn');
      return;
    }
    if (w.level === 'priv') {
      if (/^(conf|configure)\s+(t|terminal)$/.test(low)) { w.level = 'conf'; return; }
      if (/^(sh|show)\s+/.test(low)) { runIosShow(low.replace(/^(sh|show)\s+/, ''), 'switch'); return; }
      out('% Thử "conf t", "show vlan brief", "show mac address-table".', 'err');
      return;
    }
    if (w.level === 'conf' || w.level === 'if' || w.level === 'vlan') {
      if (/^vlan\s+\d+$/.test(low)) {
        const vid = Number(low.split(/\s+/)[1]);
        w.vlans[vid] = w.vlans[vid] || { name: `VLAN${String(vid).padStart(4, '0')}` };
        w.curVlan = vid;
        w.level = 'vlan';
        return;
      }
      if (/^(int|interface)\s+/.test(low)) {
        const key = normIface(raw.trim().split(/\s+/).slice(1).join(''));
        if (!key || !w.ports[key]) { out('% Hỗ trợ cổng fa0/1, fa0/2 hoặc g0/1.', 'err'); return; }
        w.curPort = key;
        w.level = 'if';
        return;
      }
    }
    if (w.level === 'vlan' && /^name\s+/.test(low)) {
      w.vlans[w.curVlan].name = raw.trim().split(/\s+/).slice(1).join(' ');
      out(`Đã đặt tên VLAN ${w.curVlan} = "${w.vlans[w.curVlan].name}".`, 'ok');
      return;
    }
    if (w.level === 'if') {
      const p = w.ports[w.curPort];
      if (/^switchport\s+mode\s+(access|trunk)$/.test(low)) {
        p.mode = low.endsWith('trunk') ? 'trunk' : 'access';
        out(`Đã đặt ${p.name} sang chế độ ${p.mode.toUpperCase()}.`, 'ok');
        return;
      }
      if (/^switchport\s+access\s+vlan\s+\d+$/.test(low)) {
        const vid = Number(low.split(/\s+/)[3]);
        w.vlans[vid] = w.vlans[vid] || { name: `VLAN${String(vid).padStart(4, '0')}` };
        p.mode = 'access';
        p.vlan = vid;
        out(`Đã gán ${p.name} vào Access VLAN ${vid}.`, 'ok');
        return;
      }
    }
    out('% Lệnh chưa được nhận diện. Gõ "help" để xem gợi ý.', 'err');
  }

  function renderCli(container, ctx) {
    const missions = global.NetLab.CLIMissions;

    const checkAllMissions = () => {
      missions.forEach(m => {
        const done = m.steps.every(st => st.check(s));
        if (done && !(ctx.state.completedMissions || []).includes(m.id)) {
          ctx.markMissionComplete(m.id);
          ctx.toast(`🎉 Hoàn thành nhiệm vụ: ${m.title}`);
        }
      });
    };

    const draw = () => {
      const mission = missions.find(m => m.id === activeMissionId) || missions[0];
      const doneList = ctx.state.completedMissions || [];

      container.innerHTML = `
        <div class="view-header">
          <div>
            <h1 class="view-title">Thực hành CLI Cấu hình &amp; Chẩn đoán</h1>
            <p class="view-subtitle">Tự tay gõ lệnh Windows CMD và Cisco IOS như đang cấu hình trên Router/Switch thật — có nhiệm vụ dẫn dắt từng bước và chấm tự động!</p>
          </div>
          <div class="row">
            <div class="tabs">
              <button class="tab-btn ${s.mode === 'pc' ? 'active' : ''}" data-mode="pc">💻 PC (CMD)</button>
              <button class="tab-btn ${s.mode === 'router' ? 'active' : ''}" data-mode="router">🌐 Router (IOS)</button>
              <button class="tab-btn ${s.mode === 'switch' ? 'active' : ''}" data-mode="switch">🔀 Switch (IOS)</button>
            </div>
            <button class="btn btn-sm" id="btn-cli-reset">↺ Reset Lab</button>
          </div>
        </div>

        <div class="cli-layout">
          <!-- Left: Missions -->
          <div class="card card-compact stack-sm">
            <div class="row-between">
              <strong style="font-size:13px;">5 Nhiệm vụ có hướng dẫn</strong>
              <span class="badge badge-success">${doneList.length}/${missions.length}</span>
            </div>
            <div>
              ${missions.map(m => {
                const isDone = doneList.includes(m.id) || m.steps.every(st => st.check(s));
                return `
                  <button class="mission-item ${m.id === mission.id ? 'active' : ''} ${isDone ? 'done' : ''}" data-mission="${m.id}">
                    <div class="row-between">
                      <span style="font-size:12.5px;font-weight:700;">${isDone ? '✅ ' : ''}${m.title}</span>
                    </div>
                    <div style="font-size:11px;color:var(--text-muted);margin-top:2px;">Thiết bị: <strong>${m.mode.toUpperCase()}</strong> • ${m.difficulty}</div>
                  </button>
                `;
              }).join('')}
            </div>

            <div class="divider" style="margin:6px 0;"></div>
            <div>
              <strong style="font-size:12.5px;color:var(--brand);display:block;margin-bottom:4px;">Yêu cầu nhiệm vụ đang chọn:</strong>
              <p style="font-size:12px;margin-bottom:8px;">${mission.goal}</p>
              <div class="stack-sm">
                ${mission.steps.map(st => {
                  const ok = st.check(s);
                  return `
                    <div style="padding:7px 9px;border-radius:7px;background:${ok ? 'var(--c-l2-soft)' : 'var(--bg-subtle)'};border:1px solid ${ok ? 'var(--c-l2-border)' : 'var(--border)'};font-size:11.8px;">
                      <div>${ok ? '✅' : '⬜'} <strong>${st.text}</strong></div>
                      ${!ok ? `<div style="margin-top:3px;color:var(--text-muted);font-family:var(--font-mono);font-size:10.8px;">Gợi ý: ${st.hint}</div>` : ''}
                    </div>
                  `;
                }).join('')}
              </div>
            </div>
          </div>

          <!-- Right: Terminal -->
          <div class="stack-md">
            <div class="terminal-shell">
              <div class="terminal-chrome">
                <div class="term-dots">
                  <span class="term-dot" style="background:#ef4444;"></span>
                  <span class="term-dot" style="background:#f59e0b;"></span>
                  <span class="term-dot" style="background:#22c55e;"></span>
                  <span style="color:#94a3b8;font-family:var(--font-mono);font-size:12px;margin-left:8px;">
                    ${s.mode === 'pc' ? 'Windows Command Prompt — PC-NETLAB-01' : (s.mode === 'router' ? `Console — ${s.router.hostname} (Cisco IOS)` : `Console — ${s.sw.hostname} (Catalyst IOS)`)}
                  </span>
                </div>
                <span class="badge" style="background:rgba(255,255,255,0.08);color:#cbd5e1;border-color:rgba(255,255,255,0.14);font-family:var(--font-mono);">${s.mode.toUpperCase()}</span>
              </div>
              <div class="terminal-output" id="term-out">${s.lines.map(l => `<div class="term-line ${l.cls}">${l.text.replace(/&/g, '&amp;').replace(/</g, '&lt;')}</div>`).join('')}</div>
              <div class="terminal-input-row">
                <span class="terminal-prompt" id="term-prompt">${getPrompt()}</span>
                <input class="terminal-input" id="term-in" autocomplete="off" spellcheck="false" placeholder="Nhập lệnh rồi nhấn Enter (gõ 'help' nếu cần)..."/>
              </div>
            </div>

            <div class="card card-compact">
              <div style="font-size:11.5px;font-weight:700;color:var(--text-muted);margin-bottom:6px;">Lệnh bấm nhanh (nhấp để điền vào terminal):</div>
              <div class="row">
                ${(s.mode === 'pc'
                  ? ['help', 'ipconfig /all', 'ping 192.168.1.1', 'tracert 8.8.8.8', 'arp -a', 'nslookup web.netlab.vn', 'cls']
                  : (s.mode === 'router'
                    ? ['help', 'enable', 'conf t', 'int g0/0', 'ip address 192.168.10.1 255.255.255.0', 'no shutdown', 'show ip int brief', 'show ip route', 'write memory']
                    : ['help', 'enable', 'conf t', 'vlan 10', 'name KeToan', 'int fa0/1', 'switchport mode access', 'switchport access vlan 10', 'show vlan brief'])
                ).map(cmd => `<button class="btn btn-sm mono" style="font-size:11.5px;" data-quick="${cmd}">${cmd}</button>`).join('')}
              </div>
            </div>
          </div>
        </div>
      `;

      const outEl = container.querySelector('#term-out');
      outEl.scrollTop = outEl.scrollHeight;
      const inp = container.querySelector('#term-in');
      inp.focus();

      const execCommand = (raw) => {
        const trimmed = raw.trim();
        out(`${getPrompt()} ${trimmed}`, 'cmd');
        if (trimmed) {
          s.history.push(trimmed);
          s.histIdx = s.history.length;
          const low = trimmed.toLowerCase();
          s.cmds.push(low);
          if (s.mode === 'pc') runPcCmd(low, trimmed);
          else if (s.mode === 'router') runRouterCmd(low, trimmed);
          else runSwitchCmd(low, trimmed);
          checkAllMissions();
        }
        draw();
      };

      inp.addEventListener('keydown', e => {
        if (e.key === 'Enter') {
          execCommand(inp.value);
        } else if (e.key === 'ArrowUp') {
          e.preventDefault();
          if (s.histIdx > 0) {
            s.histIdx--;
            inp.value = s.history[s.histIdx] || '';
          }
        } else if (e.key === 'ArrowDown') {
          e.preventDefault();
          if (s.histIdx < s.history.length - 1) {
            s.histIdx++;
            inp.value = s.history[s.histIdx] || '';
          } else {
            s.histIdx = s.history.length;
            inp.value = '';
          }
        }
      });

      container.querySelectorAll('[data-quick]').forEach(b => {
        b.addEventListener('click', () => {
          inp.value = b.dataset.quick;
          inp.focus();
        });
      });

      container.querySelectorAll('[data-mode]').forEach(b => {
        b.addEventListener('click', () => {
          s.mode = b.dataset.mode;
          out(`--- Đã chuyển sang thiết bị: ${s.mode.toUpperCase()} ---`, 'info');
          draw();
        });
      });

      container.querySelectorAll('[data-mission]').forEach(b => {
        b.addEventListener('click', () => {
          activeMissionId = b.dataset.mission;
          const m = missions.find(x => x.id === activeMissionId);
          if (m && m.mode !== s.mode) {
            s.mode = m.mode;
            out(`--- Đã chuyển sang ${s.mode.toUpperCase()} cho nhiệm vụ "${m.title}" ---`, 'info');
          }
          draw();
        });
      });

      container.querySelector('#btn-cli-reset').addEventListener('click', () => {
        s = createFreshSession();
        ctx.toast('Đã reset trạng thái PC, Router và Switch.');
        draw();
      });
    };

    draw();
  }

  global.NetLab = global.NetLab || {};
  global.NetLab.ViewCli = { render: renderCli };
})(window);
