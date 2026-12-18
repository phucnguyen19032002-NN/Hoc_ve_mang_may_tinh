/* NetLab VN — Mathematically Faithful IPv4 / CIDR / VLSM Engine */
(function (global) {
  'use strict';

  const IPMath = {
    isValidIp(ip) {
      if (typeof ip !== 'string') return false;
      const parts = ip.trim().split('.');
      if (parts.length !== 4) return false;
      for (const p of parts) {
        if (!/^\d+$/.test(p)) return false;
        const n = Number(p);
        if (n < 0 || n > 255) return false;
        if (p.length > 1 && p.startsWith('0')) return false;
      }
      return true;
    },

    ipToInt(ip) {
      const [a, b, c, d] = ip.trim().split('.').map(Number);
      return (((a << 24) >>> 0) + (b << 16) + (c << 8) + d) >>> 0;
    },

    intToIp(n) {
      const u = n >>> 0;
      return [
        (u >>> 24) & 255,
        (u >>> 16) & 255,
        (u >>> 8) & 255,
        u & 255
      ].join('.');
    },

    toBinary32(intVal) {
      return (intVal >>> 0).toString(2).padStart(32, '0');
    },

    formatBinaryDotted(intVal) {
      const b = this.toBinary32(intVal);
      return [b.slice(0, 8), b.slice(8, 16), b.slice(16, 24), b.slice(24, 32)].join('.');
    },

    cidrToMaskInt(cidr) {
      const c = Math.max(0, Math.min(32, Math.floor(Number(cidr))));
      if (c === 0) return 0;
      return ((0xffffffff << (32 - c)) >>> 0);
    },

    cidrToMask(cidr) {
      return this.intToIp(this.cidrToMaskInt(cidr));
    },

    maskToCidr(maskIp) {
      if (!this.isValidIp(maskIp)) return null;
      const val = this.ipToInt(maskIp);
      const bin = this.toBinary32(val);
      if (!/^1*0*$/.test(bin)) return null;
      return bin.indexOf('0') === -1 ? 32 : bin.indexOf('0');
    },

    isValidMask(maskIp) {
      return this.maskToCidr(maskIp) !== null;
    },

    wildcardFromCidr(cidr) {
      return this.intToIp((~this.cidrToMaskInt(cidr)) >>> 0);
    },

    getClassInfo(ipOrInt) {
      const val = typeof ipOrInt === 'string' ? this.ipToInt(ipOrInt) : (ipOrInt >>> 0);
      const first = (val >>> 24) & 255;
      const second = (val >>> 16) & 255;

      let ipClass = 'A';
      let defaultCidr = 8;
      let range = '1.0.0.0 – 126.255.255.255';
      let desc = 'Mạng quy mô rất lớn (tập đoàn, ISP)';

      if (first === 0) {
        ipClass = 'Đặc biệt';
        defaultCidr = 8;
        range = '0.0.0.0 – 0.255.255.255';
        desc = 'Mạng hiện tại / Default Route (0.0.0.0/0)';
      } else if (first === 127) {
        ipClass = 'A (Loopback)';
        defaultCidr = 8;
        range = '127.0.0.0 – 127.255.255.255';
        desc = 'Địa chỉ tự kiểm tra nội bộ máy (localhost)';
      } else if (first >= 1 && first <= 126) {
        ipClass = 'A';
        defaultCidr = 8;
        range = '1.0.0.0 – 126.255.255.255';
        desc = 'Dành cho mạng rất lớn (~16,7 triệu host/mạng)';
      } else if (first >= 128 && first <= 191) {
        ipClass = 'B';
        defaultCidr = 16;
        range = '128.0.0.0 – 191.255.255.255';
        desc = 'Dành cho mạng cỡ vừa & lớn (65.534 host/mạng)';
      } else if (first >= 192 && first <= 223) {
        ipClass = 'C';
        defaultCidr = 24;
        range = '192.0.0.0 – 223.255.255.255';
        desc = 'Phổ biến nhất cho LAN/văn phòng nhỏ (254 host/mạng)';
      } else if (first >= 224 && first <= 239) {
        ipClass = 'D';
        defaultCidr = null;
        range = '224.0.0.0 – 239.255.255.255';
        desc = 'Multicast (gửi cho nhóm thiết bị, ví dụ OSPF 224.0.0.5)';
      } else {
        ipClass = 'E';
        defaultCidr = null;
        range = '240.0.0.0 – 255.255.255.255';
        desc = 'Dự trữ nghiên cứu & thử nghiệm (255.255.255.255 là Broadcast)';
      }

      let scope = 'Public (Công cộng)';
      let scopeType = 'public';
      if (first === 10) {
        scope = 'Private (RFC 1918)';
        scopeType = 'private';
      } else if (first === 172 && second >= 16 && second <= 31) {
        scope = 'Private (RFC 1918)';
        scopeType = 'private';
      } else if (first === 192 && second === 168) {
        scope = 'Private (RFC 1918)';
        scopeType = 'private';
      } else if (first === 127) {
        scope = 'Loopback';
        scopeType = 'special';
      } else if (first === 169 && second === 254) {
        scope = 'APIPA (Link-Local)';
        scopeType = 'special';
      } else if (first >= 224 && first <= 239) {
        scope = 'Multicast';
        scopeType = 'special';
      } else if (first >= 240 || first === 0) {
        scope = 'Reserved (Dự trữ)';
        scopeType = 'special';
      } else if (
        (first === 203 && second === 0 && ((val >>> 8) & 255) === 113) ||
        (first === 198 && second === 51 && ((val >>> 8) & 255) === 100) ||
        (first === 192 && second === 0 && ((val >>> 8) & 255) === 2)
      ) {
        scope = 'Tài liệu mẫu (RFC 5737)';
        scopeType = 'public';
      }

      return { ipClass, defaultCidr, range, desc, scope, scopeType };
    },

    analyze(ip, cidr) {
      if (!this.isValidIp(ip)) return null;
      const c = Math.max(0, Math.min(32, Math.floor(Number(cidr))));
      const ipInt = this.ipToInt(ip);
      const maskInt = this.cidrToMaskInt(c);
      const wildcardInt = (~maskInt) >>> 0;
      const netInt = (ipInt & maskInt) >>> 0;
      const bcastInt = (netInt | wildcardInt) >>> 0;

      const totalIps = Math.pow(2, 32 - c);
      let usableHosts = 0;
      let firstHost = 'Không áp dụng';
      let lastHost = 'Không áp dụng';
      let note = '';

      if (c === 32) {
        usableHosts = 1;
        firstHost = this.intToIp(netInt);
        lastHost = this.intToIp(netInt);
        note = '/32 chỉ định đúng 1 địa chỉ host duy nhất (Host Route / Loopback).';
      } else if (c === 31) {
        usableHosts = 2;
        firstHost = this.intToIp(netInt);
        lastHost = this.intToIp(bcastInt);
        note = '/31 dùng cho kết nối điểm-điểm (P2P) theo chuẩn RFC 3021 (không cần địa chỉ broadcast).';
      } else {
        usableHosts = totalIps - 2;
        firstHost = this.intToIp((netInt + 1) >>> 0);
        lastHost = this.intToIp((bcastInt - 1) >>> 0);
      }

      const classInfo = this.getClassInfo(ipInt);
      const borrowedBits = (classInfo.defaultCidr && c > classInfo.defaultCidr)
        ? (c - classInfo.defaultCidr)
        : 0;

      // Interesting octet for Magic Number explanation
      const interestingOctetIdx = c === 32 ? 3 : Math.floor(c / 8);
      const maskOctetVal = (maskInt >>> ((3 - interestingOctetIdx) * 8)) & 255;
      const magicNumber = 256 - maskOctetVal;

      return {
        ip: this.intToIp(ipInt),
        ipInt,
        cidr: c,
        mask: this.intToIp(maskInt),
        maskInt,
        wildcard: this.intToIp(wildcardInt),
        network: this.intToIp(netInt),
        netInt,
        broadcast: this.intToIp(bcastInt),
        bcastInt,
        firstHost,
        lastHost,
        totalIps,
        usableHosts,
        hostBits: 32 - c,
        borrowedBits,
        note,
        classInfo,
        interestingOctetIdx,
        maskOctetVal,
        magicNumber
      };
    },

    isSameSubnet(ipA, maskA, ipB) {
      if (!this.isValidIp(ipA) || !this.isValidMask(maskA) || !this.isValidIp(ipB)) return false;
      const m = this.ipToInt(maskA);
      return ((this.ipToInt(ipA) & m) >>> 0) === ((this.ipToInt(ipB) & m) >>> 0);
    },

    parseIpCidr(input, fallbackCidr = 24) {
      if (typeof input !== 'string') return null;
      const clean = input.trim();
      if (!clean) return null;
      if (clean.includes('/')) {
        const [ipPart, cidrPart] = clean.split('/');
        if (!this.isValidIp(ipPart) || !/^\d+$/.test(cidrPart)) return null;
        const c = Number(cidrPart);
        if (c < 0 || c > 32) return null;
        return { ip: ipPart, cidr: c };
      }
      if (!this.isValidIp(clean)) return null;
      return { ip: clean, cidr: fallbackCidr };
    },

    cidrForHosts(neededHosts) {
      const h = Math.max(1, Math.floor(Number(neededHosts)));
      if (h === 1) return 32;
      if (h === 2) return 30; // standard LAN subnet with network + bcast
      for (let hostBits = 2; hostBits <= 30; hostBits++) {
        if (Math.pow(2, hostBits) - 2 >= h) {
          return 32 - hostBits;
        }
      }
      return 0;
    },

    allocateVLSM(baseIp, baseCidr, requirements) {
      const base = this.analyze(baseIp, baseCidr);
      if (!base) return { error: 'Địa chỉ mạng gốc không hợp lệ.' };

      const validReqs = requirements
        .map((r, idx) => ({
          id: r.id || idx,
          name: (r.name || `Subnet ${idx + 1}`).trim(),
          needed: Math.max(1, Math.floor(Number(r.hosts) || 0)),
          allow31: Boolean(r.allow31)
        }))
        .filter(r => r.needed > 0);

      if (!validReqs.length) return { error: 'Vui lòng thêm ít nhất 1 phòng ban/mạng con với số host > 0.' };

      // Sort largest-first (core VLSM rule)
      const sorted = [...validReqs].sort((a, b) => b.needed - a.needed);

      let cursor = base.netInt;
      const maxEnd = base.bcastInt;
      const results = [];
      let overflow = false;
      let totalAllocated = 0;
      let totalNeeded = 0;

      for (const req of sorted) {
        let reqCidr;
        if (req.needed === 2 && req.allow31) {
          reqCidr = 31;
        } else {
          reqCidr = this.cidrForHosts(req.needed);
        }
        const blockSize = Math.pow(2, 32 - reqCidr);

        // Align cursor to block boundary
        if (cursor % blockSize !== 0) {
          cursor = Math.ceil(cursor / blockSize) * blockSize;
        }

        const blockEnd = cursor + blockSize - 1;
        if (blockEnd > maxEnd || reqCidr < base.cidr) {
          overflow = true;
          results.push({
            ...req,
            cidr: reqCidr,
            blockSize,
            error: true,
            reason: `Không đủ không gian trong ${base.network}/${base.cidr} (cần ${blockSize} IP).`
          });
          continue;
        }

        const info = this.analyze(this.intToIp(cursor), reqCidr);
        const waste = info.usableHosts - req.needed;
        const utilPct = Math.round((req.needed / info.usableHosts) * 100);
        results.push({
          ...req,
          ...info,
          blockSize,
          waste,
          utilPct,
          offset: cursor - base.netInt,
          error: false
        });
        cursor = blockEnd + 1;
        totalAllocated += blockSize;
        totalNeeded += req.needed;
      }

      const freeIps = Math.max(0, base.totalIps - totalAllocated);
      return {
        base,
        results,
        overflow,
        totalAllocated,
        totalNeeded,
        freeIps,
        usedPct: ((totalAllocated / base.totalIps) * 100).toFixed(1),
        nextFreeIp: cursor <= maxEnd ? this.intToIp(cursor) : null
      };
    },

    explainSubnetStepByStep(ip, cidr) {
      const a = this.analyze(ip, cidr);
      if (!a) return [];
      const octIdx = a.interestingOctetIdx;
      const ipOct = (a.ipInt >>> ((3 - octIdx) * 8)) & 255;
      const netOct = (a.netInt >>> ((3 - octIdx) * 8)) & 255;
      const bcastOct = (a.bcastInt >>> ((3 - octIdx) * 8)) & 255;
      const octNames = ['1', '2', '3', '4'];

      return [
        `Bước 1 — Xác định Subnet Mask của /${a.cidr}: ${a.mask} (${a.hostBits} bit host còn lại).`,
        `Bước 2 — Tìm "octet đang chia" (octet có giá trị khác 255 và 0, hoặc octet cuối): Octet thứ ${octNames[octIdx]} có mask = ${a.maskOctetVal}.`,
        `Bước 3 — Tính "Số kỳ diệu" (bước nhảy mạng): 256 − ${a.maskOctetVal} = ${a.magicNumber}. Các mạng con sẽ cách nhau đúng ${a.magicNumber} đơn vị ở octet ${octNames[octIdx]}.`,
        `Bước 4 — Tìm bội số của ${a.magicNumber} gần nhất ≤ ${ipOct}: đó là ${netOct} → Network ID = ${a.network}/${a.cidr}.`,
        `Bước 5 — Mạng kế tiếp bắt đầu ở ${netOct + a.magicNumber} → Broadcast = ${bcastOct} → ${a.broadcast}.`,
        a.cidr >= 31
          ? `Bước 6 — Trường hợp đặc biệt /${a.cidr}: ${a.note}`
          : `Bước 6 — Dải host dùng được: First = Network + 1 (${a.firstHost}), Last = Broadcast − 1 (${a.lastHost}). Số host = 2^${a.hostBits} − 2 = ${a.usableHosts.toLocaleString('vi-VN')}.`
      ];
    },

    formatNumber(n) {
      return Number(n).toLocaleString('vi-VN');
    }
  };

  global.NetLab = global.NetLab || {};
  global.NetLab.IPMath = IPMath;
})(window);
