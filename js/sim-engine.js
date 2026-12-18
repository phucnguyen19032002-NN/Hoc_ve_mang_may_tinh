/* NetLab VN — Faithful Topology & Packet Simulation Engine */
(function (global) {
  'use strict';

  const IPMath = global.NetLab.IPMath;

  function clone(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function findShortestPath(nodes, links, startId, endId, requireSameVlan) {
    if (startId === endId) return [startId];
    const adj = {};
    nodes.forEach(n => { adj[n.id] = []; });
    links.forEach(l => {
      if (!l.up) return;
      adj[l.a] = adj[l.a] || [];
      adj[l.b] = adj[l.b] || [];
      adj[l.a].push({ to: l.b, link: l });
      adj[l.b].push({ to: l.a, link: l });
    });

    const nodeMap = {};
    nodes.forEach(n => { nodeMap[n.id] = n; });

    const queue = [[startId]];
    const visited = new Set([startId]);

    while (queue.length) {
      const path = queue.shift();
      const curr = path[path.length - 1];
      if (curr === endId) return path;
      for (const edge of (adj[curr] || [])) {
        if (visited.has(edge.to)) continue;
        // Stop traversal through endpoints (only switch/router/cloud relay)
        const nextNode = nodeMap[edge.to];
        if (!nextNode) continue;
        if (edge.to !== endId && !['switch', 'router', 'cloud'].includes(nextNode.type)) {
          continue;
        }
        if (requireSameVlan && nextNode.type === 'switch') {
          // check vlan later accurately
        }
        visited.add(edge.to);
        queue.push([...path, edge.to]);
      }
    }
    return null;
  }

  function getLinkBetween(links, a, b) {
    return links.find(l => l.up && ((l.a === a && l.b === b) || (l.a === b && l.b === a))) || null;
  }

  function getPortName(link, nodeId) {
    if (!link) return '—';
    return link.a === nodeId ? (link.portA || 'Port') : (link.portB || 'Port');
  }

  function getRouterIfaceToward(router, neighborId) {
    if (router.interfaces && router.interfaces[neighborId]) {
      return router.interfaces[neighborId];
    }
    return {
      name: 'G0/0',
      ip: router.ip || '192.168.1.1',
      mask: router.mask || '255.255.255.0',
      mac: router.mac || 'RR:00:00:00:00:01'
    };
  }

  function generateSimulation(topology, opts) {
    const nodes = topology.nodes;
    const links = topology.links;
    const nodeMap = {};
    nodes.forEach(n => { nodeMap[n.id] = n; });

    const mode = opts.mode || 'icmp';
    const src = nodeMap[opts.srcId];
    const dst = nodeMap[opts.dstId];
    const steps = [];
    const tables = {
      macTables: {}, // swId -> [{mac, port, vlan}]
      arpTables: {}, // nodeId -> [{ip, mac, iface}]
      natTable: []   // [{inside, outside, proto, dst}]
    };

    if (!src || !dst || src.id === dst.id) {
      return {
        ok: false,
        summary: 'Vui lòng chọn hai thiết bị nguồn và đích khác nhau.',
        steps: [],
        tables
      };
    }

    const pushStep = (s) => {
      steps.push({
        index: steps.length + 1,
        proto: s.proto,
        color: s.color,
        badgeClass: s.badgeClass || 'badge-l3',
        from: s.from,
        to: s.to,
        title: s.title,
        narration: s.narration,
        status: s.status || 'ok', // ok | broadcast | drop
        layers: s.layers || [],
        snapshot: clone(tables)
      });
    };

    const recordMac = (swId, mac, port, vlan) => {
      if (!mac || !swId) return;
      tables.macTables[swId] = tables.macTables[swId] || [];
      const existing = tables.macTables[swId].find(e => e.mac === mac);
      if (existing) {
        existing.port = port;
        existing.vlan = vlan || 1;
      } else {
        tables.macTables[swId].push({ mac, port, vlan: vlan || 1 });
      }
    };

    const recordArp = (nodeId, ip, mac, iface) => {
      if (!ip || !mac || ip === '0.0.0.0') return;
      tables.arpTables[nodeId] = tables.arpTables[nodeId] || [];
      const existing = tables.arpTables[nodeId].find(e => e.ip === ip);
      if (!existing) {
        tables.arpTables[nodeId].push({ ip, mac, iface: iface || 'Eth0' });
      }
    };

    // Helper to get connected neighbors of a switch on same VLAN (for broadcast viz)
    const getSwitchBroadcastPeers = (swId, excludeId, vlan) => {
      return links
        .filter(l => l.up && (l.a === swId || l.b === swId))
        .map(l => ({ peer: l.a === swId ? l.b : l.a, link: l }))
        .filter(item => {
          if (item.peer === excludeId) return false;
          const pNode = nodeMap[item.peer];
          if (!pNode) return false;
          if (vlan && vlan > 1 && pNode.type === 'pc' && pNode.vlan && pNode.vlan !== vlan) return false;
          return true;
        });
    };

    // -----------------------------------------
    // MODE: DHCP DORA
    // -----------------------------------------
    if (mode === 'dhcp') {
      const path = findShortestPath(nodes, links, src.id, dst.id);
      if (!path) {
        pushStep({
          proto: 'DHCP',
          color: '#e11d48',
          badgeClass: 'badge-danger',
          from: src.id, to: src.id, status: 'drop',
          title: 'Đứt kết nối tới DHCP Server',
          narration: `${src.label} không tìm thấy đường vật lý nào tới ${dst.label}. Hãy kiểm tra dây cáp đang bật (xanh/xám) hay đã đứt (đỏ nét đứt)!`
        });
        return { ok: false, summary: 'Không có đường truyền tới DHCP Server.', steps, tables };
      }

      const swId = path.find(id => nodeMap[id].type === 'switch') || path[1];
      const lease = src.leaseTarget || { ip: '192.168.10.101', mask: '255.255.255.0', gateway: '192.168.10.1', dns: dst.ip || '192.168.10.2' };

      // 1. Discover
      pushStep({
        proto: 'DHCP',
        color: '#d97706',
        badgeClass: 'badge-l7',
        from: src.id, to: swId, status: 'broadcast',
        title: 'D — DHCP Discover (Broadcast)',
        narration: `${src.label} chưa có IP (0.0.0.0) nên phát gói DHCP Discover Broadcast: "Có DHCP Server nào ở đây cấp IP cho tôi không?"`,
        layers: [
          { cls: 'l7', name: 'L7 — DHCP', fields: { Message: 'DHCP Discover', 'Client MAC': src.mac } },
          { cls: 'l4', name: 'L4 — UDP', fields: { 'Src Port': '68 (BootPC)', 'Dst Port': '67 (BootPS)' } },
          { cls: 'l3', name: 'L3 — IPv4', fields: { 'Src IP': '0.0.0.0', 'Dst IP': '255.255.255.255 (Broadcast)' } },
          { cls: 'l2', name: 'L2 — Ethernet', fields: { 'Src MAC': src.mac, 'Dst MAC': 'FF:FF:FF:FF:FF:FF' } }
        ]
      });

      const linkIn = getLinkBetween(links, src.id, swId);
      recordMac(swId, src.mac, getPortName(linkIn, swId), src.vlan || 1);

      const peers = getSwitchBroadcastPeers(swId, src.id, src.vlan || 1);
      for (const item of peers) {
        pushStep({
          proto: 'DHCP',
          color: '#d97706',
          badgeClass: 'badge-l7',
          from: swId, to: item.peer, status: 'broadcast',
          title: `Switch Flood Discover → ${nodeMap[item.peer].label}`,
          narration: `${nodeMap[swId].label} học MAC ${src.mac} ở cổng ${getPortName(linkIn, swId)}. Vì Dst MAC là Broadcast (FF:FF:FF:FF:FF:FF), Switch nhân bản gói Discover sang ${nodeMap[item.peer].label}.`,
          layers: [
            { cls: 'l2', name: 'L2 — Switch Action', fields: { 'Học Src MAC': `${src.mac} → ${getPortName(linkIn, swId)}`, 'Hành động': 'Flood Broadcast' } },
            { cls: 'l3', name: 'L3 — IPv4', fields: { 'Src IP': '0.0.0.0', 'Dst IP': '255.255.255.255' } }
          ]
        });
      }

      // 2. Offer
      pushStep({
        proto: 'DHCP',
        color: '#059669',
        badgeClass: 'badge-l2',
        from: dst.id, to: swId,
        title: 'O — DHCP Offer (Đề nghị IP)',
        narration: `${dst.label} kiểm tra pool IP còn trống và đề nghị cấp cho ${src.label}: IP ${lease.ip}, Mask ${lease.mask}, Gateway ${lease.gateway}.`,
        layers: [
          { cls: 'l7', name: 'L7 — DHCP', fields: { Message: 'DHCP Offer', 'Your IP': lease.ip, Mask: lease.mask, Gateway: lease.gateway, DNS: lease.dns, 'Lease Time': '24 giờ' } },
          { cls: 'l4', name: 'L4 — UDP', fields: { 'Src Port': '67', 'Dst Port': '68' } },
          { cls: 'l3', name: 'L3 — IPv4', fields: { 'Src IP': dst.ip, 'Dst IP': lease.ip } }
        ]
      });
      const linkSrv = getLinkBetween(links, dst.id, swId);
      recordMac(swId, dst.mac, getPortName(linkSrv, swId), dst.vlan || 1);

      pushStep({
        proto: 'DHCP',
        color: '#059669',
        badgeClass: 'badge-l2',
        from: swId, to: src.id,
        title: `Switch chuyển Offer → ${src.label}`,
        narration: `${nodeMap[swId].label} đã biết MAC của ${src.label} ở cổng ${getPortName(linkIn, swId)} nên chuyển thẳng (Unicast) không làm phiền máy khác!`,
        layers: [
          { cls: 'l2', name: 'L2 — Ethernet', fields: { 'Src MAC': dst.mac, 'Dst MAC': src.mac, 'Forwarding': 'Unicast' } }
        ]
      });

      // 3. Request
      pushStep({
        proto: 'DHCP',
        color: '#7c3aed',
        badgeClass: 'badge-l4',
        from: src.id, to: swId, status: 'broadcast',
        title: 'R — DHCP Request (Xác nhận chọn)',
        narration: `${src.label} gửi Broadcast thông báo chấp nhận thuê IP ${lease.ip} từ Server ${dst.ip} (để các DHCP Server khác nếu có sẽ thu hồi đề nghị).`,
        layers: [
          { cls: 'l7', name: 'L7 — DHCP', fields: { Message: 'DHCP Request', 'Requested IP': lease.ip, 'Server ID': dst.ip } },
          { cls: 'l3', name: 'L3 — IPv4', fields: { 'Src IP': '0.0.0.0', 'Dst IP': '255.255.255.255' } }
        ]
      });
      pushStep({
        proto: 'DHCP',
        color: '#7c3aed',
        badgeClass: 'badge-l4',
        from: swId, to: dst.id, status: 'broadcast',
        title: `Request chuyển tới ${dst.label}`,
        narration: `Gói DHCP Request đi qua ${nodeMap[swId].label} tới ${dst.label}.`,
        layers: [{ cls: 'l7', name: 'L7 — DHCP', fields: { Message: 'DHCP Request', 'Selected Server': dst.ip } }]
      });

      // 4. Acknowledge
      pushStep({
        proto: 'DHCP',
        color: '#2563eb',
        badgeClass: 'badge-l3',
        from: dst.id, to: swId,
        title: 'A — DHCP ACK (Cấp phát thành công)',
        narration: `${dst.label} xác nhận ghi vào bảng Lease và gửi gói ACK chốt cấu hình cho ${src.label}!`,
        layers: [
          { cls: 'l7', name: 'L7 — DHCP', fields: { Message: 'DHCP ACK', 'Assigned IP': lease.ip, Mask: lease.mask, Gateway: lease.gateway, DNS: lease.dns } },
          { cls: 'l3', name: 'L3 — IPv4', fields: { 'Src IP': dst.ip, 'Dst IP': lease.ip } }
        ]
      });
      pushStep({
        proto: 'DHCP',
        color: '#2563eb',
        badgeClass: 'badge-l3',
        from: swId, to: src.id,
        title: `${src.label} nhận IP ${lease.ip}!`,
        narration: `Hoàn tất 4 bước DORA! ${src.label} đã chính thức nhận địa chỉ ${lease.ip}/${IPMath.maskToCidr(lease.mask)}, Gateway ${lease.gateway} và sẵn sàng vào mạng.`,
        layers: [
          { cls: 'l7', name: 'L7 — Kết quả cấu hình trên PC', fields: { IPv4: lease.ip, 'Subnet Mask': lease.mask, Gateway: lease.gateway, DNS: lease.dns } }
        ],
        applyIpChange: { nodeId: src.id, ip: lease.ip, mask: lease.mask, gateway: lease.gateway, dns: lease.dns }
      });

      return {
        ok: true,
        summary: `DHCP DORA hoàn tất: ${src.label} đã nhận ${lease.ip}/${IPMath.maskToCidr(lease.mask)} (Gateway ${lease.gateway}).`,
        steps,
        tables
      };
    }

    // -----------------------------------------
    // MODE: DNS + TCP 3-WAY HANDSHAKE + HTTP
    // -----------------------------------------
    if (mode === 'http') {
      const dnsNode = nodes.find(n => n.type === 'dns') || dst;
      const webNode = dst;
      const domain = dnsNode.domain || webNode.hostname || 'web.netlab.vn';
      const pathToDns = findShortestPath(nodes, links, src.id, dnsNode.id);
      const pathToWeb = findShortestPath(nodes, links, src.id, webNode.id);
      if (!pathToDns || !pathToWeb) {
        pushStep({
          proto: 'HTTP', color: '#e11d48', badgeClass: 'badge-danger',
          from: src.id, to: src.id, status: 'drop',
          title: 'Không thể kết nối tới DNS / Web Server',
          narration: `Đường truyền từ ${src.label} tới DNS hoặc Web Server bị gián đoạn. Kiểm tra lại các dây cáp trên sơ đồ!`
        });
        return { ok: false, summary: 'Mất kết nối tới DNS hoặc Web Server.', steps, tables };
      }

      const emitAlongPath = (path, optsStep) => {
        for (let i = 0; i < path.length - 1; i++) {
          const u = path[i];
          const v = path[i + 1];
          const ln = getLinkBetween(links, u, v);
          if (nodeMap[v].type === 'switch') {
            recordMac(v, nodeMap[u].mac, getPortName(ln, v), nodeMap[u].vlan || 1);
          }
          const isLast = i === path.length - 2;
          pushStep({
            ...optsStep,
            from: u,
            to: v,
            title: isLast ? optsStep.title : `${optsStep.shortTitle || optsStep.proto} (${nodeMap[u].label} → ${nodeMap[v].label})`,
            narration: (typeof optsStep.hopNarration === 'function')
              ? optsStep.hopNarration(nodeMap[u], nodeMap[v], i, path.length - 1)
              : optsStep.narration
          });
        }
      };

      const revDns = [...pathToDns].reverse();
      const revWeb = [...pathToWeb].reverse();

      // 1. DNS Query
      emitAlongPath(pathToDns, {
        proto: 'DNS', color: '#d97706', badgeClass: 'badge-l7',
        title: `DNS Query: Hỏi IP của ${domain}`,
        shortTitle: 'DNS Query',
        hopNarration: (u, v, i) => i === 0
          ? `${src.label} chưa biết IP của "${domain}" nên gửi truy vấn DNS (UDP Port 53) tới DNS Server ${dnsNode.ip}.`
          : `${u.label} chuyển tiếp gói DNS Query sang ${v.label}.`,
        layers: [
          { cls: 'l7', name: 'L7 — DNS', fields: { Type: 'Standard Query (A Record)', Domain: domain } },
          { cls: 'l4', name: 'L4 — UDP', fields: { 'Src Port': '51420', 'Dst Port': '53 (DNS)' } },
          { cls: 'l3', name: 'L3 — IPv4', fields: { 'Src IP': src.ip, 'Dst IP': dnsNode.ip } }
        ]
      });

      // 2. DNS Response
      emitAlongPath(revDns, {
        proto: 'DNS', color: '#0891b2', badgeClass: 'badge-l7',
        title: `DNS Response: ${domain} → ${webNode.ip}`,
        shortTitle: 'DNS Reply',
        hopNarration: (u, v, i, total) => i === 0
          ? `DNS Server tra bản ghi A thấy "${domain}" trỏ về ${webNode.ip}, gửi trả về cho ${src.label}!`
          : (i === total - 1 ? `${src.label} đã biết IP Web Server là ${webNode.ip} và lưu vào DNS cache.` : `${u.label} chuyển trả DNS Response về ${v.label}.`),
        layers: [
          { cls: 'l7', name: 'L7 — DNS Answer', fields: { Name: domain, Type: 'A', Address: webNode.ip, TTL: '300s' } },
          { cls: 'l4', name: 'L4 — UDP', fields: { 'Src Port': '53', 'Dst Port': '51420' } },
          { cls: 'l3', name: 'L3 — IPv4', fields: { 'Src IP': dnsNode.ip, 'Dst IP': src.ip } }
        ]
      });

      // 3. TCP SYN
      emitAlongPath(pathToWeb, {
        proto: 'TCP', color: '#7c3aed', badgeClass: 'badge-l4',
        title: 'TCP [SYN] — Bắt tay bước 1/3',
        shortTitle: 'TCP SYN',
        hopNarration: (u, v, i) => i === 0
          ? `${src.label} mở kết nối tin cậy tới ${webNode.ip}:80 bằng cờ SYN (Seq=100).`
          : `${u.label} định tuyến gói TCP SYN tới ${v.label}.`,
        layers: [
          { cls: 'l4', name: 'L4 — TCP', fields: { Flags: 'SYN', 'Src Port': '52341', 'Dst Port': '80 (HTTP)', Seq: '100', Ack: '0' } },
          { cls: 'l3', name: 'L3 — IPv4', fields: { 'Src IP': src.ip, 'Dst IP': webNode.ip } }
        ]
      });

      // 4. TCP SYN-ACK
      emitAlongPath(revWeb, {
        proto: 'TCP', color: '#7c3aed', badgeClass: 'badge-l4',
        title: 'TCP [SYN, ACK] — Bắt tay bước 2/3',
        shortTitle: 'SYN-ACK',
        hopNarration: (u, v, i) => i === 0
          ? `Web Server ${webNode.label} đồng ý mở kết nối, trả lời SYN-ACK (Seq=300, Ack=101).`
          : `${u.label} chuyển trả TCP SYN-ACK tới ${v.label}.`,
        layers: [
          { cls: 'l4', name: 'L4 — TCP', fields: { Flags: 'SYN, ACK', 'Src Port': '80', 'Dst Port': '52341', Seq: '300', Ack: '101' } },
          { cls: 'l3', name: 'L3 — IPv4', fields: { 'Src IP': webNode.ip, 'Dst IP': src.ip } }
        ]
      });

      // 5. TCP ACK
      emitAlongPath(pathToWeb, {
        proto: 'TCP', color: '#7c3aed', badgeClass: 'badge-l4',
        title: 'TCP [ACK] — Bắt tay bước 3/3 (Đã kết nối!)',
        shortTitle: 'TCP ACK',
        hopNarration: (u, v, i) => i === 0
          ? `${src.label} gửi ACK cuối (Seq=101, Ack=301). Kênh truyền TCP 2 chiều đã sẵn sàng!`
          : `${u.label} chuyển gói ACK tới ${v.label}.`,
        layers: [
          { cls: 'l4', name: 'L4 — TCP', fields: { Flags: 'ACK', 'Src Port': '52341', 'Dst Port': '80', Seq: '101', Ack: '301' } },
          { cls: 'l3', name: 'L3 — IPv4', fields: { 'Src IP': src.ip, 'Dst IP': webNode.ip } }
        ]
      });

      // 6. HTTP GET
      emitAlongPath(pathToWeb, {
        proto: 'HTTP', color: '#2563eb', badgeClass: 'badge-l3',
        title: 'HTTP GET /index.html',
        shortTitle: 'HTTP GET',
        hopNarration: (u, v, i) => i === 0
          ? `Trình duyệt gửi yêu cầu HTTP GET tải trang chủ từ ${domain}.`
          : `${u.label} chuyển tiếp gói HTTP GET sang ${v.label}.`,
        layers: [
          { cls: 'l7', name: 'L7 — HTTP Request', fields: { Method: 'GET /index.html HTTP/1.1', Host: domain } },
          { cls: 'l4', name: 'L4 — TCP', fields: { Flags: 'PSH, ACK', 'Src Port': '52341', 'Dst Port': '80' } },
          { cls: 'l3', name: 'L3 — IPv4', fields: { 'Src IP': src.ip, 'Dst IP': webNode.ip } }
        ]
      });

      // 7. HTTP 200 OK
      emitAlongPath(revWeb, {
        proto: 'HTTP', color: '#059669', badgeClass: 'badge-l2',
        title: 'HTTP 200 OK — Hiển thị trang web!',
        shortTitle: '200 OK',
        hopNarration: (u, v, i, total) => i === 0
          ? `Web Server trả mã 200 OK kèm mã HTML/CSS của trang ${domain}.`
          : (i === total - 1 ? `Hoàn tất! Trình duyệt trên ${src.label} hiển thị trọn vẹn trang web "${domain}".` : `${u.label} chuyển dữ liệu trang web về ${v.label}.`),
        layers: [
          { cls: 'l7', name: 'L7 — HTTP Response', fields: { Status: 'HTTP/1.1 200 OK', 'Content-Type': 'text/html; charset=utf-8', Size: '4.2 KB' } },
          { cls: 'l4', name: 'L4 — TCP', fields: { Flags: 'PSH, ACK', 'Src Port': '80', 'Dst Port': '52341' } },
          { cls: 'l3', name: 'L3 — IPv4', fields: { 'Src IP': webNode.ip, 'Dst IP': src.ip } }
        ]
      });

      return {
        ok: true,
        summary: `Hoàn tất tải trang http://${domain} (${webNode.ip}): DNS → TCP 3-way handshake → HTTP GET → 200 OK.`,
        steps,
        tables
      };
    }

    // -----------------------------------------
    // MODE: ICMP PING & NAT (Real IPv4/Mask/GW/VLAN/TTL Math!)
    // -----------------------------------------
    const isNatMode = mode === 'nat';
    if (!IPMath.isValidIp(src.ip) || !IPMath.isValidMask(src.mask)) {
      pushStep({
        proto: 'ICMP', color: '#e11d48', badgeClass: 'badge-danger',
        from: src.id, to: src.id, status: 'drop',
        title: 'Cấu hình IP nguồn không hợp lệ',
        narration: `${src.label} chưa có địa chỉ IP hoặc Subnet Mask hợp lệ (${src.ip} / ${src.mask}). Hãy nhấp vào ${src.label} để cấu hình!`
      });
      return { ok: false, summary: `IP nguồn ${src.label} chưa hợp lệ.`, steps, tables };
    }
    if (!IPMath.isValidIp(dst.ip) || !IPMath.isValidMask(dst.mask)) {
      pushStep({
        proto: 'ICMP', color: '#e11d48', badgeClass: 'badge-danger',
        from: dst.id, to: dst.id, status: 'drop',
        title: 'Cấu hình IP đích không hợp lệ',
        narration: `${dst.label} chưa có địa chỉ IP hoặc Subnet Mask hợp lệ.`
      });
      return { ok: false, summary: `IP đích ${dst.label} chưa hợp lệ.`, steps, tables };
    }

    const srcSameAsDst = IPMath.isSameSubnet(src.ip, src.mask, dst.ip);
    const path = findShortestPath(nodes, links, src.id, dst.id);

    if (!path) {
      pushStep({
        proto: 'ICMP', color: '#e11d48', badgeClass: 'badge-danger',
        from: src.id, to: src.id, status: 'drop',
        title: 'Destination Host Unreachable (Đứt cáp / Không có đường)',
        narration: `Không tồn tại đường truyền hoạt động từ ${src.label} đến ${dst.label}. Hãy kiểm tra xem có dây cáp nào bị tắt (đỏ nét đứt) hoặc thiếu kết nối không!`
      });
      return { ok: false, summary: `Mất kết nối vật lý từ ${src.label} tới ${dst.label}.`, steps, tables };
    }

    // Check VLAN isolation when no router in path
    const routersInPath = path.filter(id => nodeMap[id].type === 'router');
    if (routersInPath.length === 0 && src.vlan && dst.vlan && src.vlan !== dst.vlan) {
      const swId = path[1];
      pushStep({
        proto: 'ICMP', color: '#2563eb', badgeClass: 'badge-l3',
        from: src.id, to: swId,
        title: `${src.label} gửi Frame trong VLAN ${src.vlan}`,
        narration: `${src.label} (VLAN ${src.vlan}, ${src.ip}) muốn gửi tới ${dst.label} (VLAN ${dst.vlan}, ${dst.ip}). Frame đi vào ${nodeMap[swId].label}.`,
        layers: [
          { cls: 'l3', name: 'L3 — IPv4', fields: { 'Src IP': src.ip, 'Dst IP': dst.ip } },
          { cls: 'l2', name: 'L2 — Ethernet (802.1Q)', fields: { 'VLAN ID': `VLAN ${src.vlan}`, 'Src MAC': src.mac } }
        ]
      });
      pushStep({
        proto: 'DROP', color: '#e11d48', badgeClass: 'badge-danger',
        from: swId, to: swId, status: 'drop',
        title: `CHẶN! Khác VLAN (${src.vlan} ≠ ${dst.vlan})`,
        narration: `${nodeMap[swId].label} cô lập Broadcast Domain theo VLAN! ${src.label} ở VLAN ${src.vlan} KHÔNG thể chuyển tiếp Layer 2 sang ${dst.label} ở VLAN ${dst.vlan} khi không có Router (Inter-VLAN Routing).`,
        layers: [
          { cls: 'l2', name: 'L2 — Switch Security', fields: { 'Nguồn VLAN': String(src.vlan), 'Đích VLAN': String(dst.vlan), 'Kết quả': 'DROPPED (Cần Router)' } }
        ]
      });
      return {
        ok: false,
        summary: `Thất bại: ${src.label} (VLAN ${src.vlan}) và ${dst.label} (VLAN ${dst.vlan}) bị cô lập hoàn toàn bởi Switch. Cần Router để định tuyến Inter-VLAN!`,
        steps,
        tables
      };
    }

    // If different subnet, check Default Gateway!
    if (!srcSameAsDst) {
      if (routersInPath.length === 0) {
        pushStep({
          proto: 'DROP', color: '#e11d48', badgeClass: 'badge-danger',
          from: src.id, to: src.id, status: 'drop',
          title: 'Khác mạng con nhưng không có Router!',
          narration: `${src.label} (${src.ip}/${IPMath.maskToCidr(src.mask)}) thực hiện phép AND thấy ${dst.ip} KHÁC mạng con, nhưng giữa hai máy không có Router nào để chuyển tiếp!`,
          layers: [
            { cls: 'l3', name: 'L3 — Kiểm tra Subnet', fields: { 'Mạng nguồn': `${IPMath.analyze(src.ip, IPMath.maskToCidr(src.mask)).network}`, 'IP đích': dst.ip, 'Kết quả': 'Khác subnet (Cần Router)' } }
          ]
        });
        return { ok: false, summary: `Thất bại: Khác subnet nhưng không có Router trên đường đi.`, steps, tables };
      }

      const firstRouterId = routersInPath[0];
      const rIdx = path.indexOf(firstRouterId);
      const rPrev = path[rIdx - 1];
      const rIface = getRouterIfaceToward(nodeMap[firstRouterId], rPrev);

      if (!src.gateway || !IPMath.isValidIp(src.gateway)) {
        pushStep({
          proto: 'DROP', color: '#e11d48', badgeClass: 'badge-danger',
          from: src.id, to: src.id, status: 'drop',
          title: 'Thiếu Default Gateway!',
          narration: `${src.label} biết ${dst.ip} khác mạng con, nhưng chưa được đặt Default Gateway nên không biết gửi gói tin ra đâu → "Destination host unreachable".`,
          layers: [{ cls: 'l3', name: 'L3 — Lỗi cấu hình', fields: { 'Default Gateway': 'Trống', 'Khắc phục': `Đặt Gateway = ${rIface.ip}` } }]
        });
        return { ok: false, summary: `Lỗi: ${src.label} thiếu Default Gateway (đề xuất: ${rIface.ip}).`, steps, tables };
      }

      if (!IPMath.isSameSubnet(src.ip, src.mask, src.gateway)) {
        pushStep({
          proto: 'DROP', color: '#e11d48', badgeClass: 'badge-danger',
          from: src.id, to: src.id, status: 'drop',
          title: `Default Gateway sai dải mạng (${src.gateway})!`,
          narration: `${src.label} (${src.ip}/${IPMath.maskToCidr(src.mask)}) không thể liên lạc tới Gateway ${src.gateway} vì khác mạng con! Hãy sửa Default Gateway thành IP cùng mạng với ${src.label} (ví dụ ${rIface.ip}).`,
          layers: [{ cls: 'l3', name: 'L3 — Lỗi Subnet Gateway', fields: { 'PC IP': src.ip, 'PC Gateway': src.gateway, 'Router IP': rIface.ip } }]
        });
        return { ok: false, summary: `Lỗi: Default Gateway ${src.gateway} của ${src.label} nằm ngoài subnet!`, steps, tables };
      }

      if (src.gateway !== rIface.ip) {
        const swId = path[1];
        pushStep({
          proto: 'ARP', color: '#e11d48', badgeClass: 'badge-danger',
          from: src.id, to: swId, status: 'broadcast',
          title: `ARP hỏi Gateway ${src.gateway} (Không ai trả lời!)`,
          narration: `${src.label} hỏi ARP tìm địa chỉ Gateway ${src.gateway}, nhưng cổng ${rIface.name} của Router ${nodeMap[firstRouterId].label} lại có IP là ${rIface.ip}! Sửa Gateway của ${src.label} về ${rIface.ip} sẽ sửa được lỗi ngay.`,
          layers: [
            { cls: 'l2', name: 'L2 — ARP Request', fields: { 'Target IP': src.gateway, 'Phản hồi': 'Không có (Sai Gateway!)' } },
            { cls: 'l3', name: 'Gợi ý sửa lỗi', fields: { 'Gateway đang đặt': src.gateway, 'Gateway đúng (Router)': rIface.ip } }
          ]
        });
        return {
          ok: false,
          summary: `Request Timed Out: ${src.label} đang đặt Gateway sai (${src.gateway}). IP cổng ${rIface.name} của ${nodeMap[firstRouterId].label} là ${rIface.ip}!`,
          steps,
          tables
        };
      }
    }

    // Check dst gateway if crossing router (Return path!)
    if (!srcSameAsDst && routersInPath.length > 0 && dst.type !== 'cloud') {
      const lastRouterId = routersInPath[routersInPath.length - 1];
      const lrIdx = path.indexOf(lastRouterId);
      const lrNext = path[lrIdx + 1];
      const lrIface = getRouterIfaceToward(nodeMap[lastRouterId], lrNext);
      if (!dst.gateway || dst.gateway !== lrIface.ip) {
        pushStep({
          proto: 'ICMP', color: '#ea580c', badgeClass: 'badge-warn',
          from: src.id, to: dst.id, status: 'drop',
          title: `Gói đi tới được ${dst.label} nhưng KHÔNG có đường về!`,
          narration: `${dst.label} đặt Default Gateway (${dst.gateway || 'trống'}) không khớp với cổng Router (${lrIface.ip}) nên gói Echo Reply không quay về ${src.label} được!`,
          layers: [{ cls: 'l3', name: 'L3 — Lỗi Return Path', fields: { 'Đích Gateway': dst.gateway || 'Trống', 'Cổng Router gần đích': lrIface.ip } }]
        });
        return { ok: false, summary: `Request Timed Out: ${dst.label} sai Default Gateway nên không trả lời được.`, steps, tables };
      }
    }

    // Segment the path by Router/Cloud boundaries to do realistic L2 ARP + L3 forwarding!
    const forwardWalk = (p, isReply, activeSrcIp, activeDstIp, startTtl) => {
      let ttl = startTtl;
      let currSrcIp = activeSrcIp;
      let currDstIp = activeDstIp;
      const srcPort = 52341;
      const natOutsidePort = 41001;
      let natRouter = null;

      // Identify hop endpoints: indices of src, routers, dst
      for (let i = 0; i < p.length; i++) {
        const node = nodeMap[p[i]];
        if (i === p.length - 1) break;
        const nextNode = nodeMap[p[i + 1]];
        const ln = getLinkBetween(links, node.id, nextNode.id);

        // When leaving a host or router onto a segment, figure out L2 target (next router or dst)
        if (i === 0 || node.type === 'router') {
          let segEndIdx = i + 1;
          while (segEndIdx < p.length - 1 && nodeMap[p[segEndIdx]].type === 'switch') {
            segEndIdx++;
          }
          const segEndNode = nodeMap[p[segEndIdx]];
          const segEndIp = segEndNode.type === 'router'
            ? getRouterIfaceToward(segEndNode, p[segEndIdx - 1]).ip
            : segEndNode.ip;
          const segEndMac = segEndNode.type === 'router'
            ? getRouterIfaceToward(segEndNode, p[segEndIdx - 1]).mac
            : segEndNode.mac;

          const currSrcMac = node.type === 'router'
            ? getRouterIfaceToward(node, p[i + 1]).mac
            : node.mac;
          const currIfaceIp = node.type === 'router'
            ? getRouterIfaceToward(node, p[i + 1]).ip
            : node.ip;

          // First hop ARP only on forward request for educational clarity
          if (!isReply && i === 0) {
            const firstNote = srcSameAsDst
              ? `${src.label} kiểm tra phép AND: ${dst.ip} CÙNG mạng con! Bắt đầu hỏi ARP tìm MAC của ${dst.label}.`
              : `${src.label} kiểm tra phép AND: ${dst.ip} KHÁC mạng con → giữ Dst IP=${dst.ip}, nhưng gửi Frame tới Default Gateway ${segEndIp}.`;

            if (nextNode.type === 'switch') {
              pushStep({
                proto: 'ARP', color: '#059669', badgeClass: 'badge-l2',
                from: node.id, to: nextNode.id, status: 'broadcast',
                title: `ARP Request: Ai có IP ${segEndIp}?`,
                narration: firstNote,
                layers: [
                  { cls: 'l2', name: 'L2 — ARP Request', fields: { 'Sender IP / MAC': `${currIfaceIp} / ${currSrcMac}`, 'Target IP': segEndIp, 'Dst MAC': 'FF:FF:FF:FF:FF:FF' } }
                ]
              });
              recordMac(nextNode.id, currSrcMac, getPortName(ln, nextNode.id), node.vlan || 1);

              // Show broadcast to other peers briefly
              const peers = getSwitchBroadcastPeers(nextNode.id, node.id, node.vlan || 1);
              peers.forEach(peerObj => {
                pushStep({
                  proto: 'ARP', color: '#059669', badgeClass: 'badge-l2',
                  from: nextNode.id, to: peerObj.peer, status: 'broadcast',
                  title: `Switch Flood ARP → ${nodeMap[peerObj.peer].label}`,
                  narration: `${nextNode.label} học MAC ${currSrcMac} ở cổng ${getPortName(ln, nextNode.id)}, rồi nhân bản gói ARP Request ra cổng ${getPortName(peerObj.link, nextNode.id)}.`,
                  layers: [
                    { cls: 'l2', name: 'L2 — Switch Action', fields: { 'Bảng MAC +': `${currSrcMac} → ${getPortName(ln, nextNode.id)}`, 'Hành động': 'Broadcast Flood' } }
                  ]
                });
              });

              const lnBack = getLinkBetween(links, segEndNode.id, nextNode.id);
              if (lnBack) recordMac(nextNode.id, segEndMac, getPortName(lnBack, nextNode.id), segEndNode.vlan || 1);

              pushStep({
                proto: 'ARP', color: '#0891b2', badgeClass: 'badge-l2',
                from: segEndNode.id, to: nextNode.id,
                title: `ARP Reply (Unicast): Tôi là ${segEndIp}`,
                narration: `Chỉ ${segEndNode.label} khớp IP ${segEndIp} nên trả lời riêng (Unicast): "MAC của tôi là ${segEndMac}".`,
                layers: [
                  { cls: 'l2', name: 'L2 — ARP Reply', fields: { 'Sender IP': segEndIp, 'Sender MAC': segEndMac, 'Target MAC': currSrcMac } }
                ]
              });
              recordArp(node.id, segEndIp, segEndMac, getPortName(ln, node.id));
              pushStep({
                proto: 'ARP', color: '#0891b2', badgeClass: 'badge-l2',
                from: nextNode.id, to: node.id,
                title: `${node.label} lưu ARP Cache`,
                narration: `${node.label} cập nhật ARP Cache: ${segEndIp} ↔ ${segEndMac}. Giờ mới đủ thông tin để đóng gói Frame ICMP!`,
                layers: [
                  { cls: 'l2', name: 'ARP Cache cập nhật', fields: { IP: segEndIp, MAC: segEndMac } }
                ]
              });
            }
          }

          // NAT rewrite at router
          if (node.type === 'router' && (node.natEnabled || isNatMode)) {
            natRouter = node;
            if (!isReply && node.publicIp) {
              const oldSrc = currSrcIp;
              currSrcIp = node.publicIp;
              tables.natTable = [{
                inside: `${oldSrc}:${srcPort}`,
                outside: `${node.publicIp}:${natOutsidePort}`,
                proto: 'ICMP / PAT',
                dst: activeDstIp
              }];
            } else if (isReply && node.publicIp) {
              currDstIp = src.ip;
            }
          }

          if (node.type === 'router') {
            ttl = Math.max(1, ttl - 1);
          }

          // Walk ICMP hop-by-hop across this segment
          for (let h = i; h < segEndIdx; h++) {
            const u = nodeMap[p[h]];
            const v = nodeMap[p[h + 1]];
            const hLink = getLinkBetween(links, u.id, v.id);
            if (v.type === 'switch') {
              recordMac(v.id, currSrcMac, getPortName(hLink, v.id), u.vlan || 1);
            }

            const isNatRewriteStep = !isReply && u.type === 'router' && u.publicIp && (u.natEnabled || isNatMode);
            const isNatReturnStep = isReply && u.type === 'router' && u.publicIp && (u.natEnabled || isNatMode);

            let nar = '';
            if (isNatRewriteStep) {
              nar = `NAT Router đổi IP nguồn Private ${src.ip}:${srcPort} → IP Public ${currSrcIp}:${natOutsidePort} và lưu vào Bảng NAT, TTL còn ${ttl}, thay MAC L2 mới rồi đẩy ra Internet!`;
            } else if (isNatReturnStep) {
              nar = `NAT Router tra Bảng NAT thấy cổng ${natOutsidePort} thuộc về ${src.ip}:${srcPort} → dịch ngược IP đích về ${src.ip} và đẩy vào mạng LAN!`;
            } else if (u.type === 'router') {
              nar = `${u.label} gỡ Header L2 cũ, tra bảng định tuyến thấy đường tới ${currDstIp}, giảm TTL xuống ${ttl}, bọc Header L2 mới (MAC đích ${segEndMac}) rồi chuyển tiếp!`;
            } else if (u.type === 'switch') {
              nar = `${u.label} tra bảng MAC (Unicast Forwarding) chuyển Frame thẳng ra cổng ${getPortName(hLink, u.id)} tới ${v.label}.`;
            } else {
              nar = isReply
                ? `${u.label} gửi gói ICMP Echo Reply trả về ${currDstIp} (qua ${v.label}).`
                : `${u.label} gửi gói ICMP Echo Request tới ${currDstIp} (L2 đóng MAC đích là ${segEndMac}).`;
            }

            const layers = [
              { cls: 'l3', name: isReply ? 'L3 — ICMP Echo Reply' : 'L3 — ICMP Echo Request', fields: { 'Src IP': currSrcIp, 'Dst IP': currDstIp, TTL: String(ttl), Type: isReply ? '0 (Echo Reply)' : '8 (Echo Request)' } },
              { cls: 'l2', name: 'L2 — Ethernet Frame', fields: { 'Src MAC': currSrcMac, 'Dst MAC': segEndMac } }
            ];
            if (isNatMode && (isNatRewriteStep || isNatReturnStep)) {
              layers.unshift({
                cls: 'l4',
                name: 'NAT / PAT Translation',
                fields: { Inside: `${src.ip}:${srcPort}`, Outside: `${(natRouter && natRouter.publicIp) || '203.0.113.1'}:${natOutsidePort}` }
              });
            }

            pushStep({
              proto: isNatMode && (isNatRewriteStep || isNatReturnStep) ? 'NAT' : 'ICMP',
              color: isReply ? '#059669' : (isNatRewriteStep ? '#ea580c' : '#2563eb'),
              badgeClass: isReply ? 'badge-l2' : (isNatRewriteStep ? 'badge-warn' : 'badge-l3'),
              from: u.id, to: v.id,
              title: isReply ? `ICMP Reply (${u.label} → ${v.label})` : `ICMP Request (${u.label} → ${v.label})`,
              narration: nar,
              layers
            });
          }

          i = segEndIdx - 1;
        }
      }
      return ttl;
    };

    const endTtl = forwardWalk(path, false, src.ip, dst.ip, 64);
    const revPath = [...path].reverse();
    forwardWalk(revPath, true, dst.ip, (isNatMode ? '203.0.113.1' : src.ip), 64);

    // Final success marker
    const last = steps[steps.length - 1];
    if (last) {
      last.title = `Ping thành công! Reply từ ${dst.ip} (TTL=${endTtl})`;
      last.narration += ` Kết nối 2 chiều hoàn hảo!`;
    }

    return {
      ok: true,
      summary: `Ping thành công ${src.ip} → ${dst.ip} (${path.length - 1} chặng, ${srcSameAsDst ? 'Cùng mạng LAN' : 'Khác mạng — qua Router'}).`,
      steps,
      tables
    };
  }

  global.NetLab = global.NetLab || {};
  global.NetLab.SimEngine = {
    generateSimulation,
    findShortestPath
  };
})(window);
