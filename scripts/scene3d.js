/* ==========================================================================
   NMAP SUNUMU — 7 SAHNELİ OFFLINE 3D PROJEKSİYON MOTORU (60 FPS)
   1) Slayt 01: Çift Halkalı 3D Ağ Küresi & Radar Taraması
   2) Slayt 03: 3D İzometrik Sızma Testi Boru Hattı (Nmap -> Burp -> SQLmap -> MSF)
   3) Slayt 04: 3D Güvenlik Duvarı & Port Kapıları (open / filtered / closed)
   4) Slayt 05: 3D Sunucu Kabini & Parabolik Paket Akışı (-sS / -sT / -sU)
   5) Slayt 07: 3D Faceted Lua Çekirdeği & 3 Risk Yörüngesi (NSE)
   6) Slayt 08: Ataletli Sürükle-Döndür 3D Zenmap Topoloji Haritası
   7) Slayt 12: 1–4 Adımlarla Senkron 3D scanme.nmap.org Port Radarı
   ========================================================================== */

(function () {
  'use strict';

  const REDUCED_MOTION = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function drawRoundedRect(ctx, x, y, w, h, r) {
    if (typeof ctx.roundRect === 'function') {
      ctx.beginPath();
      ctx.roundRect(x, y, w, h, r);
      return;
    }
    const rad = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + rad, y);
    ctx.arcTo(x + w, y, x + w, y + h, rad);
    ctx.arcTo(x + w, y + h, x, y + h, rad);
    ctx.arcTo(x, y + h, x, y, rad);
    ctx.arcTo(x, y, x + w, y, rad);
    ctx.closePath();
  }

  function setupHiDPI(canvas, logicalW, logicalH) {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(logicalW * dpr);
    canvas.height = Math.round(logicalH * dpr);
    const ctx = canvas.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    return ctx;
  }

  function rotate3D(p, rotX, rotY) {
    const cosY = Math.cos(rotY);
    const sinY = Math.sin(rotY);
    const x1 = p.x * cosY - p.z * sinY;
    const z1 = p.x * sinY + p.z * cosY;

    const cosX = Math.cos(rotX);
    const sinX = Math.sin(rotX);
    const y2 = p.y * cosX - z1 * sinX;
    const z2 = p.y * sinX + z1 * cosX;

    return { x: x1, y: y2, z: z2 };
  }

  function project3D(p, cx, cy, fov) {
    const scale = fov / (fov + p.z + 240);
    return { x: cx + p.x * scale, y: cy + p.y * scale, scale: scale, z: p.z };
  }

  function drawIsoBlock(ctx, x, y, w, h, d, topC, leftC, rightC, strokeC) {
    ctx.save();
    ctx.strokeStyle = strokeC || 'rgba(242, 232, 216, 0.25)';
    ctx.lineWidth = 1;
    // Top face
    ctx.beginPath();
    ctx.moveTo(x, y - h / 2 - d);
    ctx.lineTo(x + w / 2, y - h / 2);
    ctx.lineTo(x, y - h / 2 + d);
    ctx.lineTo(x - w / 2, y - h / 2);
    ctx.closePath();
    ctx.fillStyle = topC;
    ctx.fill();
    ctx.stroke();
    // Left face
    ctx.beginPath();
    ctx.moveTo(x - w / 2, y - h / 2);
    ctx.lineTo(x, y - h / 2 + d);
    ctx.lineTo(x, y + h / 2 + d);
    ctx.lineTo(x - w / 2, y + h / 2);
    ctx.closePath();
    ctx.fillStyle = leftC;
    ctx.fill();
    ctx.stroke();
    // Right face
    ctx.beginPath();
    ctx.moveTo(x + w / 2, y - h / 2);
    ctx.lineTo(x, y - h / 2 + d);
    ctx.lineTo(x, y + h / 2 + d);
    ctx.lineTo(x + w / 2, y + h / 2);
    ctx.closePath();
    ctx.fillStyle = rightC;
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  /* ========================================================================
     1) SLAYT 01 — ÇİFT HALKALI 3D AĞ KÜRESİ & RADAR TARAMASI
     ======================================================================== */
  function createCoverScene(canvas) {
    if (!canvas) return null;
    const W = 520;
    const H = 490;
    const ctx = setupHiDPI(canvas, W, H);
    const cx = W / 2;
    const cy = H / 2 - 6;

    let rotY = 0.4;
    let rotX = 0.24;
    let curMX = 0;
    let curMY = 0;
    let tgtMX = 0;
    let tgtMY = 0;
    let tick = 0;

    const meshPoints = [];
    const N = 38;
    const R = 162;
    const goldenAngle = Math.PI * (3 - Math.sqrt(5));
    for (let i = 0; i < N; i++) {
      const y = 1 - (i / (N - 1)) * 2;
      const r = Math.sqrt(1 - y * y);
      const theta = goldenAngle * i;
      meshPoints.push({ x: Math.cos(theta) * r * R, y: y * R, z: Math.sin(theta) * r * R });
    }

    const portNodes = [
      { label: '80/http', state: 'open', x: 178, y: -92, z: 42 },
      { label: '443/https', state: 'open', x: -176, y: -64, z: 68 },
      { label: '22/ssh', state: 'open', x: 164, y: 102, z: -58 },
      { label: '9929/nping', state: 'open', x: -162, y: 112, z: -42 },
      { label: '5432/filt', state: 'filtered', x: 12, y: -184, z: -26 },
      { label: '31337/tcp', state: 'accent', x: 16, y: 178, z: 74 }
    ];

    const edges = [];
    for (let i = 0; i < meshPoints.length; i++) {
      for (let j = i + 1; j < meshPoints.length; j++) {
        const d = Math.hypot(
          meshPoints[i].x - meshPoints[j].x,
          meshPoints[i].y - meshPoints[j].y,
          meshPoints[i].z - meshPoints[j].z
        );
        if (d < 104) edges.push([i, j]);
      }
    }

    canvas.addEventListener('pointermove', function (e) {
      const rect = canvas.getBoundingClientRect();
      tgtMX = ((e.clientX - rect.left) / rect.width - 0.5) * 0.65;
      tgtMY = ((e.clientY - rect.top) / rect.height - 0.5) * 0.5;
    });
    canvas.addEventListener('pointerleave', function () {
      tgtMX = 0;
      tgtMY = 0;
    });

    function drawOrbitalRing(radius, tiltX, tiltZ, color, curRotY, curRotX) {
      ctx.save();
      ctx.strokeStyle = color;
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      for (let s = 0; s <= 64; s++) {
        const a = (s / 64) * Math.PI * 2;
        const p0 = { x: Math.cos(a) * radius, y: Math.sin(a) * radius * Math.sin(tiltX), z: Math.sin(a) * radius * Math.cos(tiltX) };
        const p1 = {
          x: p0.x * Math.cos(tiltZ) - p0.y * Math.sin(tiltZ),
          y: p0.x * Math.sin(tiltZ) + p0.y * Math.cos(tiltZ),
          z: p0.z
        };
        const pr = project3D(rotate3D(p1, curRotX, curRotY), cx, cy, 460);
        if (s === 0) ctx.moveTo(pr.x, pr.y);
        else ctx.lineTo(pr.x, pr.y);
      }
      ctx.stroke();
      ctx.restore();
    }

    function draw() {
      ctx.clearRect(0, 0, W, H);
      if (!REDUCED_MOTION) {
        tick += 0.015;
        rotY += 0.0046;
      }
      curMX += (tgtMX - curMX) * 0.08;
      curMY += (tgtMY - curMY) * 0.08;
      const curRotY = rotY + curMX;
      const curRotX = rotX + curMY;

      // Dual 3D tilted brass/sage orbital meridian rings
      drawOrbitalRing(202, 0.35, 0.42, 'rgba(217, 155, 82, 0.24)', curRotY * 0.7, curRotX);
      drawOrbitalRing(186, -0.5, -0.58, 'rgba(114, 176, 155, 0.20)', -curRotY * 0.5, curRotX);

      // Sweeping 3D radar scan plane inside globe
      ctx.save();
      const sweepY = Math.sin(tick * 1.1) * 125;
      const sweepR = Math.sqrt(Math.max(100, R * R - sweepY * sweepY));
      ctx.strokeStyle = 'rgba(114, 176, 155, 0.42)';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      for (let s = 0; s <= 48; s++) {
        const a = (s / 48) * Math.PI * 2;
        const pr = project3D(rotate3D({ x: Math.cos(a) * sweepR, y: sweepY, z: Math.sin(a) * sweepR }, curRotX, curRotY), cx, cy, 460);
        if (s === 0) ctx.moveTo(pr.x, pr.y);
        else ctx.lineTo(pr.x, pr.y);
      }
      ctx.stroke();
      ctx.restore();

      const projectedMesh = meshPoints.map(function (p) {
        return project3D(rotate3D(p, curRotX, curRotY), cx, cy, 460);
      });

      ctx.lineWidth = 1;
      for (let k = 0; k < edges.length; k++) {
        const a = projectedMesh[edges[k][0]];
        const b = projectedMesh[edges[k][1]];
        const avgZ = (a.z + b.z) * 0.5;
        const alpha = Math.max(0.06, Math.min(0.32, 0.24 - avgZ / 620));
        ctx.strokeStyle = 'rgba(217, 155, 82, ' + alpha.toFixed(3) + ')';
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
        ctx.stroke();
      }

      const items = [{ kind: 'core', x: cx, y: cy, z: 0, scale: 1 }];
      projectedMesh.forEach(function (pm) {
        items.push({ kind: 'dot', x: pm.x, y: pm.y, z: pm.z, scale: pm.scale });
      });
      portNodes.forEach(function (pn, idx) {
        const pr = project3D(rotate3D(pn, curRotX, curRotY), cx, cy, 460);
        items.push({ kind: 'port', x: pr.x, y: pr.y, z: pr.z, scale: pr.scale, label: pn.label, state: pn.state, idx: idx });
      });
      items.sort(function (a, b) { return b.z - a.z; });

      items.forEach(function (it) {
        if (it.kind === 'dot') {
          ctx.fillStyle = it.z < 0 ? 'rgba(242, 232, 216, 0.65)' : 'rgba(158, 139, 120, 0.28)';
          ctx.beginPath();
          ctx.arc(it.x, it.y, Math.max(1.4, 2.5 * it.scale), 0, Math.PI * 2);
          ctx.fill();
        } else if (it.kind === 'core') {
          const grad = ctx.createRadialGradient(cx, cy, 4, cx, cy, 38);
          grad.addColorStop(0, 'rgba(217, 155, 82, 0.95)');
          grad.addColorStop(0.5, 'rgba(156, 92, 52, 0.42)');
          grad.addColorStop(1, 'rgba(156, 92, 52, 0)');
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.arc(cx, cy, 38, 0, Math.PI * 2);
          ctx.fill();

          ctx.fillStyle = '#231812';
          ctx.strokeStyle = '#D99B52';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.arc(cx, cy, 17, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();

          ctx.fillStyle = '#F5EFE6';
          ctx.font = '700 9.5px "JetBrains Mono", monospace';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText('NMAP', cx, cy + 0.5);
        } else {
          const color = it.state === 'open' ? '#72B09B' : it.state === 'filtered' ? '#E4A85F' : '#D99B52';
          const depthAlpha = Math.max(0.48, Math.min(1, 0.94 - it.z / 420));

          ctx.save();
          ctx.strokeStyle = it.state === 'open'
            ? 'rgba(114, 176, 155, ' + (depthAlpha * 0.44).toFixed(2) + ')'
            : 'rgba(217, 155, 82, ' + (depthAlpha * 0.36).toFixed(2) + ')';
          ctx.lineWidth = 1.25;
          ctx.setLineDash([4, 4]);
          ctx.beginPath();
          ctx.moveTo(cx, cy);
          ctx.lineTo(it.x, it.y);
          ctx.stroke();
          ctx.setLineDash([]);

          const pulseT = (tick * 0.72 + it.idx * 0.19) % 1;
          ctx.fillStyle = color;
          ctx.beginPath();
          ctx.arc(cx + (it.x - cx) * pulseT, cy + (it.y - cy) * pulseT, 2.8 * it.scale, 0, Math.PI * 2);
          ctx.fill();

          ctx.globalAlpha = depthAlpha;
          ctx.fillStyle = '#231812';
          ctx.strokeStyle = color;
          ctx.lineWidth = 2.2;
          ctx.beginPath();
          ctx.arc(it.x, it.y, 6.5 * it.scale, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();

          ctx.font = '600 11px "JetBrains Mono", monospace';
          const tw = ctx.measureText(it.label).width;
          const badgeW = tw + 12;
          const bx = it.x > cx + 75 ? it.x - badgeW - 10 : it.x + 10;
          const by = it.y - 10;
          ctx.fillStyle = 'rgba(35, 24, 18, 0.92)';
          ctx.strokeStyle = 'rgba(217, 155, 82, 0.36)';
          ctx.lineWidth = 1;
          drawRoundedRect(ctx, bx, by, badgeW, 20, 4);
          ctx.fill();
          ctx.stroke();

          ctx.fillStyle = color;
          ctx.textAlign = 'left';
          ctx.textBaseline = 'middle';
          ctx.fillText(it.label, bx + 6, by + 10.5);
          ctx.restore();
        }
      });
    }

    draw();
    return { draw: draw };
  }

  /* ========================================================================
     2) SLAYT 03 — 3D İZOMETRİK SIZMA TESTİ BORU HATTI
     ======================================================================== */
  function createChainScene(canvas) {
    if (!canvas) return null;
    const W = 1168;
    const H = 154;
    const ctx = setupHiDPI(canvas, W, H);
    let t = 0;

    const stages = [
      { x: 155, label: '01 · NMAP', sub: 'KEŞİF', top: '#D99B52', left: '#9C5C34', right: '#6B3B1E', hero: true },
      { x: 465, label: '02 · BURP / ZAP', sub: 'WEB PROXY', top: '#5D9C89', left: '#2F5D50', right: '#1E3F36', hero: false },
      { x: 755, label: '03 · SQLMAP', sub: 'ENJEKSİYON', top: '#B6855E', left: '#7B5439', right: '#533825', hero: false },
      { x: 1020, label: '04 · METASPLOIT', sub: 'İSTİSMAR', top: '#A85C4B', left: '#783B2E', right: '#4F241B', hero: false }
    ];

    const flows = [
      { from: 0, to: 1, tag: '8080/http', color: '#72B09B', offset: 0.0 },
      { from: 1, to: 2, tag: '/admin?id=', color: '#E7BC82', offset: 0.34 },
      { from: 2, to: 3, tag: 'report.xml', color: '#D99B52', offset: 0.67 }
    ];

    function draw() {
      ctx.clearRect(0, 0, W, H);
      if (!REDUCED_MOTION) t += 0.014;

      // Subtle isometric perspective floor grid
      ctx.save();
      ctx.strokeStyle = 'rgba(217, 155, 82, 0.08)';
      ctx.lineWidth = 1;
      for (let gx = -100; gx < W + 200; gx += 54) {
        ctx.beginPath();
        ctx.moveTo(gx, H);
        ctx.lineTo(gx + 110, 0);
        ctx.stroke();
      }
      for (let gy = 26; gy < H; gy += 32) {
        ctx.beginPath();
        ctx.moveTo(0, gy);
        ctx.lineTo(W, gy);
        ctx.stroke();
      }
      ctx.restore();

      // Parabolic 3D data conduits between pedestals
      flows.forEach(function (fl) {
        const a = stages[fl.from];
        const b = stages[fl.to];
        const x1 = a.x + 48;
        const x2 = b.x - 48;
        const yBase = 76;
        const ctrlX = (x1 + x2) / 2;
        const ctrlY = 18;

        ctx.save();
        ctx.strokeStyle = 'rgba(242, 232, 216, 0.22)';
        ctx.lineWidth = 1.6;
        ctx.setLineDash([5, 5]);
        ctx.beginPath();
        ctx.moveTo(x1, yBase);
        ctx.quadraticCurveTo(ctrlX, ctrlY, x2, yBase);
        ctx.stroke();
        ctx.setLineDash([]);

        // Animated 3D packet along Bezier arc
        const p = REDUCED_MOTION ? 0.5 : (t * 0.55 + fl.offset) % 1;
        const inv = 1 - p;
        const px = inv * inv * x1 + 2 * inv * p * ctrlX + p * p * x2;
        const py = inv * inv * yBase + 2 * inv * p * ctrlY + p * p * yBase;

        // Glow dot
        const g = ctx.createRadialGradient(px, py, 1, px, py, 12);
        g.addColorStop(0, fl.color);
        g.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(px, py, 12, 0, Math.PI * 2);
        ctx.fill();

        ctx.font = '700 10.5px "JetBrains Mono", monospace';
        const tw = ctx.measureText(fl.tag).width;
        drawRoundedRect(ctx, px - tw / 2 - 7, py - 10, tw + 14, 20, 10);
        ctx.fillStyle = '#1B120D';
        ctx.fill();
        ctx.strokeStyle = fl.color;
        ctx.lineWidth = 1.3;
        ctx.stroke();

        ctx.fillStyle = fl.color;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(fl.tag, px, py + 0.5);
        ctx.restore();
      });

      // 3D Isometric Pedestals
      stages.forEach(function (st, i) {
        const bob = REDUCED_MOTION ? 0 : Math.sin(t * 2 + i * 1.1) * 3.5;
        const y = 76 + bob;

        // Soft floor shadow
        ctx.fillStyle = 'rgba(0, 0, 0, 0.34)';
        ctx.beginPath();
        ctx.ellipse(st.x, 122, st.hero ? 52 : 42, 11, 0, 0, Math.PI * 2);
        ctx.fill();

        if (st.hero) {
          // Extra copper foundation plate under Nmap hero
          drawIsoBlock(ctx, st.x, y + 18, 98, 12, 20, '#3C281D', '#281A13', '#1C120D', 'rgba(217, 155, 82, 0.45)');
          drawIsoBlock(ctx, st.x, y - 4, 72, 34, 16, st.top, st.left, st.right, 'rgba(255, 245, 230, 0.4)');
        } else {
          drawIsoBlock(ctx, st.x, y + 4, 64, 28, 14, st.top, st.left, st.right, 'rgba(242, 232, 216, 0.28)');
        }

        ctx.fillStyle = st.hero ? '#FFF7EB' : '#E8DDD0';
        ctx.font = '700 11px "JetBrains Mono", monospace';
        ctx.textAlign = 'center';
        ctx.fillText(st.label, st.x, 140);
      });
    }

    draw();
    return { draw: draw };
  }

  /* ========================================================================
     3) SLAYT 04 — 3D İZOMETRİK GÜVENLİK DUVARI & PORT KAPILARI
     ======================================================================== */
  function createPortsScene(canvas) {
    if (!canvas) return null;
    const W = 620;
    const H = 144;
    const ctx = setupHiDPI(canvas, W, H);
    let tick = 0;

    const lanes = [
      { y: 34, label: 'OPEN (80/tcp)', color: '#72B09B', type: 'open', offset: 0.0 },
      { y: 74, label: 'FILTERED (FW)', color: '#E4A85F', type: 'filtered', offset: 0.35 },
      { y: 114, label: 'CLOSED (RST)', color: '#C96B59', type: 'closed', offset: 0.68 }
    ];

    function draw() {
      ctx.clearRect(0, 0, W, H);
      if (!REDUCED_MOTION) tick += 0.018;

      const srcX = 72;
      const wallX = 300;
      const dstX = 528;

      // Subtle background grid
      ctx.strokeStyle = 'rgba(217, 155, 82, 0.08)';
      ctx.lineWidth = 1;
      for (let x = 24; x < W; x += 44) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, H);
        ctx.stroke();
      }

      // 3D Isometric Scanner block on left
      drawIsoBlock(ctx, srcX, 74, 48, 46, 12, '#B87648', '#7B4625', '#5A3219');
      ctx.fillStyle = '#F5EFE6';
      ctx.font = '700 10px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      ctx.fillText('NMAP', srcX, 126);

      // 3D Isometric Target Service block on right
      drawIsoBlock(ctx, dstX, 74, 48, 46, 12, '#4E8A78', '#2F5D50', '#1E3F36');
      ctx.fillStyle = '#F5EFE6';
      ctx.fillText('HEDEF', dstX, 126);

      // 3D Angled Translucent Firewall Slab in Center
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(wallX - 16, 10);
      ctx.lineTo(wallX + 14, 18);
      ctx.lineTo(wallX + 14, 134);
      ctx.lineTo(wallX - 16, 126);
      ctx.closePath();
      ctx.fillStyle = 'rgba(217, 155, 82, 0.14)';
      ctx.fill();
      ctx.strokeStyle = 'rgba(217, 155, 82, 0.5)';
      ctx.lineWidth = 1.4;
      ctx.stroke();
      ctx.restore();

      lanes.forEach(function (lane) {
        const xStart = srcX + 30;
        const xEnd = dstX - 30;
        const p = REDUCED_MOTION ? 0.55 : (tick * 0.65 + lane.offset) % 1;

        // Guide line
        ctx.strokeStyle = 'rgba(242, 232, 216, 0.14)';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(xStart, lane.y);
        ctx.lineTo(xEnd, lane.y);
        ctx.stroke();

        // Gate ring on firewall
        ctx.fillStyle = '#231812';
        ctx.strokeStyle = lane.color;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.ellipse(wallX, lane.y, 6, 10, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        // Animated probe behavior per port state
        if (lane.type === 'open') {
          const px = xStart + (xEnd - xStart) * p;
          ctx.fillStyle = lane.color;
          ctx.beginPath();
          ctx.arc(px, lane.y, 4.5, 0, Math.PI * 2);
          ctx.fill();
        } else if (lane.type === 'filtered') {
          if (p < 0.55) {
            const px = xStart + (wallX - 8 - xStart) * (p / 0.55);
            ctx.fillStyle = lane.color;
            ctx.beginPath();
            ctx.arc(px, lane.y, 4.5, 0, Math.PI * 2);
            ctx.fill();
          } else {
            const rp = (p - 0.55) / 0.45;
            ctx.strokeStyle = 'rgba(228, 168, 95, ' + (1 - rp).toFixed(2) + ')';
            ctx.lineWidth = 1.8;
            ctx.beginPath();
            ctx.arc(wallX - 4, lane.y, 5 + rp * 16, 0, Math.PI * 2);
            ctx.stroke();
          }
        } else {
          // Closed: hits target then bounces back as RST
          const px = p < 0.5
            ? xStart + (xEnd - xStart) * (p * 2)
            : xEnd - (xEnd - xStart) * ((p - 0.5) * 2);
          ctx.fillStyle = p < 0.5 ? '#E7BC82' : lane.color;
          ctx.beginPath();
          ctx.arc(px, lane.y, 4.5, 0, Math.PI * 2);
          ctx.fill();
        }

        // State badge on right of wall
        ctx.font = '700 10px "JetBrains Mono", monospace';
        const tw = ctx.measureText(lane.label).width;
        const bx = wallX + 24;
        drawRoundedRect(ctx, bx, lane.y - 9, tw + 12, 18, 4);
        ctx.fillStyle = 'rgba(27, 18, 13, 0.9)';
        ctx.fill();
        ctx.strokeStyle = lane.color;
        ctx.lineWidth = 1;
        ctx.stroke();
        ctx.fillStyle = lane.color;
        ctx.textAlign = 'left';
        ctx.textBaseline = 'middle';
        ctx.fillText(lane.label, bx + 6, lane.y + 0.5);
      });
    }

    draw();
    return { draw: draw };
  }

  /* ========================================================================
     4) SLAYT 05 — 3D SUNUCU KABİNİ & PARABOLİK PAKET AKIŞI (-sS/-sT/-sU)
     ======================================================================== */
  function createPacketScene(canvas) {
    if (!canvas) return null;
    const W = 920;
    const H = 224;
    const ctx = setupHiDPI(canvas, W, H);
    let mode = 'syn';
    let phase = 0;
    let parallaxX = 0;
    let tgtPX = 0;

    canvas.addEventListener('pointermove', function (e) {
      const r = canvas.getBoundingClientRect();
      tgtPX = ((e.clientX - r.left) / r.width - 0.5) * 18;
    });
    canvas.addEventListener('pointerleave', function () { tgtPX = 0; });

    const MODES = {
      syn: {
        caption: 'SYN → SYN-ACK → RST (Yarım Açık · Daha Az İz)',
        steps: [
          { from: 'left', label: '1. SYN', color: '#D99B52', yOffset: -44 },
          { from: 'right', label: '2. SYN-ACK (Port Açık)', color: '#72B09B', yOffset: 0 },
          { from: 'left', label: '3. RST (Bağlantı Kapatılır)', color: '#C96B59', yOffset: 44 }
        ]
      },
      connect: {
        caption: 'SYN → SYN-ACK → ACK (Tam 3\'lü El Sıkışma · Loglanır)',
        steps: [
          { from: 'left', label: '1. SYN', color: '#D99B52', yOffset: -48 },
          { from: 'right', label: '2. SYN-ACK', color: '#72B09B', yOffset: -16 },
          { from: 'left', label: '3. ACK (Tam Bağlantı)', color: '#8AC4AE', yOffset: 16 },
          { from: 'left', label: '4. FIN / RST (Kapatma)', color: '#C96B59', yOffset: 48 }
        ]
      },
      udp: {
        caption: 'UDP Probe → Yanıt Yok (open|filtered) veya ICMP Unreachable (closed)',
        steps: [
          { from: 'left', label: '1. UDP Paketi (DNS 53)', color: '#D99B52', yOffset: -36 },
          { from: 'right', label: '2a. UDP Yanıt → OPEN', color: '#72B09B', yOffset: 4 },
          { from: 'right', label: '2b. ICMP Unreachable → CLOSED', color: '#C96B59', yOffset: 44 }
        ]
      }
    };

    function drawServerRack3D(x, y, title, sub, isTarget) {
      // 3 stacked 3D server blades
      const colors = isTarget
        ? [['#559582', '#2F5D50', '#1E3F36'], ['#477E6E', '#274F44', '#18342C'], ['#3A695B', '#1F4138', '#142A24']]
        : [['#C58352', '#8C4E29', '#61341A'], ['#B07043', '#7A4322', '#522C15'], ['#9A5E35', '#67381C', '#452411']];

      for (let b = 2; b >= 0; b--) {
        const by = y + (b - 1) * 20;
        drawIsoBlock(ctx, x, by, 78, 14, 16, colors[b][0], colors[b][1], colors[b][2]);
        // Blinking 3D LED indicator on front-right face
        const ledOn = Math.sin(phase * 56 + b * 2) > 0;
        ctx.fillStyle = isTarget ? (ledOn ? '#9AE3C8' : '#3C6E5F') : (ledOn ? '#FFD08A' : '#6B4628');
        ctx.beginPath();
        ctx.arc(x + 14, by + 6, 2.3, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.fillStyle = '#F5EFE6';
      ctx.font = '700 13px "Plus Jakarta Sans", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(title, x, y + 66);
      ctx.fillStyle = '#A38E7C';
      ctx.font = '600 11px "JetBrains Mono", monospace';
      ctx.fillText(sub, x, y + 82);
    }

    function draw() {
      ctx.clearRect(0, 0, W, H);
      if (!REDUCED_MOTION) phase = (phase + 0.0024) % 1;
      parallaxX += (tgtPX - parallaxX) * 0.08;

      const leftX = 148 + parallaxX * 0.4;
      const rightX = W - 148 + parallaxX * 0.4;
      const midX = W / 2 + parallaxX * 0.8;
      const centerY = 98;

      ctx.strokeStyle = 'rgba(217, 155, 82, 0.07)';
      ctx.lineWidth = 1;
      for (let gx = 40; gx < W; gx += 48) {
        ctx.beginPath();
        ctx.moveTo(gx, 0);
        ctx.lineTo(gx, H);
        ctx.stroke();
      }

      // 3D translucent glass firewall pane
      ctx.save();
      ctx.fillStyle = 'rgba(217, 155, 82, 0.07)';
      ctx.strokeStyle = 'rgba(217, 155, 82, 0.28)';
      ctx.setLineDash([5, 5]);
      drawRoundedRect(ctx, midX - 42, 16, 84, 184, 8);
      ctx.fill();
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = '#9E8B78';
      ctx.font = '600 10px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      ctx.fillText('AĞ / FW', midX, 30);
      ctx.restore();

      drawServerRack3D(leftX, centerY, 'Nmap Tarayıcı', '192.168.1.10', false);
      drawServerRack3D(rightX, centerY, 'Hedef Sunucu', '45.33.32.156', true);

      const config = MODES[mode];
      const totalSteps = config.steps.length;
      const scaled = phase * totalSteps;
      const activeIdx = Math.floor(scaled) % totalSteps;
      const localT = REDUCED_MOTION ? 0.55 : (scaled - Math.floor(scaled));

      config.steps.forEach(function (st, idx) {
        const y = centerY + st.yOffset;
        const x1 = leftX + 48;
        const x2 = rightX - 48;
        const isCurrent = idx === activeIdx;
        const arcLift = isCurrent ? -10 : 0;

        ctx.save();
        ctx.strokeStyle = isCurrent ? st.color : 'rgba(242, 232, 216, 0.16)';
        ctx.lineWidth = isCurrent ? 2.2 : 1.1;
        ctx.beginPath();
        ctx.moveTo(x1, y);
        ctx.quadraticCurveTo((x1 + x2) / 2, y + arcLift, x2, y);
        ctx.stroke();

        const dir = st.from === 'left' ? 1 : -1;
        const ax = dir === 1 ? x2 : x1;
        ctx.fillStyle = isCurrent ? st.color : 'rgba(242, 232, 216, 0.25)';
        ctx.beginPath();
        ctx.moveTo(ax, y);
        ctx.lineTo(ax - dir * 9, y - 4.5);
        ctx.lineTo(ax - dir * 9, y + 4.5);
        ctx.closePath();
        ctx.fill();

        const t = isCurrent ? localT : (idx < activeIdx ? 0.92 : 0.08);
        const px = st.from === 'left' ? x1 + (x2 - x1) * t : x2 - (x2 - x1) * t;
        const py = y + 4 * t * (1 - t) * arcLift;

        ctx.font = '700 11.5px "JetBrains Mono", monospace';
        const tw = ctx.measureText(st.label).width;
        const pillW = tw + 18;
        const pillH = 22;
        const clampedX = Math.max(x1 + pillW / 2 + 4, Math.min(x2 - pillW / 2 - 4, px));

        ctx.fillStyle = isCurrent ? '#231812' : 'rgba(35, 24, 18, 0.78)';
        ctx.strokeStyle = isCurrent ? st.color : 'rgba(242, 232, 216, 0.22)';
        ctx.lineWidth = isCurrent ? 1.8 : 1;
        drawRoundedRect(ctx, clampedX - pillW / 2, py - pillH / 2, pillW, pillH, 11);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = isCurrent ? st.color : '#CBBBA8';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(st.label, clampedX, py + 0.5);
        ctx.restore();
      });
    }

    function setMode(nextMode) {
      if (!MODES[nextMode]) return;
      mode = nextMode;
      phase = 0;
      const cap = document.getElementById('packet-caption');
      if (cap) cap.textContent = MODES[mode].caption;
      draw();
    }

    draw();
    return { draw: draw, setMode: setMode };
  }

  /* ========================================================================
     5) SLAYT 07 — 3D FACETED LUA ÇEKİRDEĞİ & 3 RİSK YÖRÜNGESİ (NSE)
     ======================================================================== */
  function createNseScene(canvas) {
    if (!canvas) return null;
    const W = 510;
    const H = 258;
    const ctx = setupHiDPI(canvas, W, H);
    const cx = W / 2;
    const cy = H / 2 - 8;
    let angle = 0.4;

    // Octahedron vertices & triangular faces
    const R = 29;
    const verts = [
      { x: 0, y: -R * 1.15, z: 0 },
      { x: R, y: 0, z: 0 },
      { x: 0, y: 0, z: R },
      { x: -R, y: 0, z: 0 },
      { x: 0, y: 0, z: -R },
      { x: 0, y: R * 1.15, z: 0 }
    ];
    const faces = [
      [0, 1, 2], [0, 2, 3], [0, 3, 4], [0, 4, 1],
      [5, 2, 1], [5, 3, 2], [5, 4, 3], [5, 1, 4]
    ];

    const rings = [
      { r: 98, tiltX: 0.44, tiltZ: -0.22, speed: 1.0, color: '#72B09B', sats: ['default', 'safe'] },
      { r: 140, tiltX: 0.56, tiltZ: 0.24, speed: -0.75, color: '#E4A85F', sats: ['vuln', 'auth'] },
      { r: 182, tiltX: 0.38, tiltZ: -0.14, speed: 0.55, color: '#C96B59', sats: ['intrusive', 'exploit'] }
    ];

    function ringPoint(r, a, tiltX, tiltZ) {
      const p0 = { x: Math.cos(a) * r, y: Math.sin(a) * r * Math.sin(tiltX), z: Math.sin(a) * r * Math.cos(tiltX) };
      return {
        x: p0.x * Math.cos(tiltZ) - p0.y * Math.sin(tiltZ),
        y: p0.x * Math.sin(tiltZ) + p0.y * Math.cos(tiltZ),
        z: p0.z
      };
    }

    function draw() {
      ctx.clearRect(0, 0, W, H);
      if (!REDUCED_MOTION) angle += 0.013;

      // Draw 3 tilted 3D orbital tracks
      rings.forEach(function (rg) {
        ctx.save();
        ctx.strokeStyle = rg.color;
        ctx.globalAlpha = 0.34;
        ctx.lineWidth = 1.25;
        ctx.beginPath();
        for (let s = 0; s <= 64; s++) {
          const a = (s / 64) * Math.PI * 2;
          const pr = project3D(ringPoint(rg.r, a, rg.tiltX, rg.tiltZ), cx, cy, 420);
          if (s === 0) ctx.moveTo(pr.x, pr.y);
          else ctx.lineTo(pr.x, pr.y);
        }
        ctx.stroke();
        ctx.restore();
      });

      // Project & depth-sort octahedron faces + satellites
      const rotVerts = verts.map(function (v) { return rotate3D(v, 0.35, angle * 1.1); });
      const projVerts = rotVerts.map(function (v) { return project3D(v, cx, cy, 420); });

      const drawList = [];

      faces.forEach(function (f, fi) {
        const v0 = rotVerts[f[0]];
        const v1 = rotVerts[f[1]];
        const v2 = rotVerts[f[2]];
        const avgZ = (v0.z + v1.z + v2.z) / 3;
        drawList.push({ kind: 'face', z: avgZ, f: f, fi: fi });
      });

      rings.forEach(function (rg, rIdx) {
        rg.sats.forEach(function (label, sIdx) {
          const a = angle * rg.speed + sIdx * Math.PI + rIdx * 0.9;
          const p3 = ringPoint(rg.r, a, rg.tiltX, rg.tiltZ);
          const pr = project3D(p3, cx, cy, 420);
          drawList.push({ kind: 'sat', z: pr.z, x: pr.x, y: pr.y, scale: pr.scale, label: label, color: rg.color });
        });
      });

      drawList.sort(function (a, b) { return b.z - a.z; });

      drawList.forEach(function (it) {
        if (it.kind === 'face') {
          const p0 = projVerts[it.f[0]];
          const p1 = projVerts[it.f[1]];
          const p2 = projVerts[it.f[2]];
          const shade = it.fi < 4 ? (it.z < 0 ? '#D99B52' : '#9C5C34') : (it.z < 0 ? '#7E4725' : '#4E2C17');
          ctx.beginPath();
          ctx.moveTo(p0.x, p0.y);
          ctx.lineTo(p1.x, p1.y);
          ctx.lineTo(p2.x, p2.y);
          ctx.closePath();
          ctx.fillStyle = shade;
          ctx.globalAlpha = 0.9;
          ctx.fill();
          ctx.globalAlpha = 1;
          ctx.strokeStyle = 'rgba(255, 244, 228, 0.35)';
          ctx.lineWidth = 1;
          ctx.stroke();
        } else {
          ctx.save();
          ctx.globalAlpha = Math.max(0.55, Math.min(1, 0.95 - it.z / 320));
          ctx.font = '700 10.5px "JetBrains Mono", monospace';
          const tw = ctx.measureText(it.label).width;
          drawRoundedRect(ctx, it.x - tw / 2 - 7, it.y - 9, tw + 14, 18, 9);
          ctx.fillStyle = '#1D140F';
          ctx.fill();
          ctx.strokeStyle = it.color;
          ctx.lineWidth = 1.4;
          ctx.stroke();
          ctx.fillStyle = it.color;
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(it.label, it.x, it.y + 0.5);
          ctx.restore();
        }
      });

      // Center LUA label
      ctx.fillStyle = '#FFF7EB';
      ctx.font = '700 10px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      ctx.fillText('LUA', cx, cy + 3);
    }

    draw();
    return { draw: draw };
  }

  /* ========================================================================
     6) SLAYT 08 — ATALETLİ 3D ZENMAP TOPOLOJİ HARİTASI (3D PEDESTALLER)
     ======================================================================== */
  function createZenmapScene(canvas) {
    if (!canvas) return null;
    const W = 640;
    const H = 360;
    const ctx = setupHiDPI(canvas, W, H);
    const cx = W / 2;
    const cy = H / 2 - 4;

    let rotY = 0.22;
    let rotX = 0.40;
    let velY = 0;
    let velX = 0;
    let isDragging = false;
    let lastX = 0;
    let lastY = 0;
    let movedDist = 0;
    let selectedId = 'web';
    let pulse = 0;

    const nodes = [
      { id: 'gw', name: 'gateway-gw', ip: '192.168.1.1', ports: '53/udp, 80/tcp open', role: 'router', x: 0, y: 12, z: 0 },
      { id: 'web', name: 'web-srv-01', ip: '192.168.1.20', ports: '80/tcp, 443/tcp open', role: 'open', x: 214, y: 8, z: 72 },
      { id: 'ssh', name: 'ssh-bastion', ip: '192.168.1.15', ports: '22/tcp OpenSSH open', role: 'open', x: -206, y: -22, z: 64 },
      { id: 'fw', name: 'edge-firewall', ip: '192.168.1.2', ports: '22, 8080/tcp filtered', role: 'filtered', x: -118, y: 92, z: -128 },
      { id: 'db', name: 'db-postgres', ip: '192.168.1.35', ports: '5432/tcp filtered', role: 'filtered', x: 128, y: 90, z: -124 },
      { id: 'scanme', name: 'scanme.nmap.org', ip: '45.33.32.156', ports: '22, 80, 9929, 31337 open', role: 'target', x: -22, y: -120, z: -84 }
    ];

    const links = [
      ['gw', 'web'], ['gw', 'ssh'], ['gw', 'fw'], ['gw', 'db'], ['gw', 'scanme'], ['web', 'db'], ['fw', 'scanme']
    ];

    let screenCache = [];

    function updateInspector(node) {
      const nameEl = document.getElementById('z-node-name');
      const portsEl = document.getElementById('z-node-ports');
      if (nameEl) nameEl.textContent = node.name + ' (' + node.ip + ')';
      if (portsEl) {
        portsEl.textContent = node.ports;
        portsEl.style.color = node.role === 'filtered' ? '#E4A85F' : '#8AC4AE';
      }
    }

    canvas.addEventListener('pointerdown', function (e) {
      isDragging = true;
      movedDist = 0;
      velY = 0;
      velX = 0;
      lastX = e.clientX;
      lastY = e.clientY;
      canvas.setPointerCapture(e.pointerId);
    });

    canvas.addEventListener('pointermove', function (e) {
      if (!isDragging) return;
      const dx = e.clientX - lastX;
      const dy = e.clientY - lastY;
      movedDist += Math.hypot(dx, dy);
      velY = dx * 0.008;
      velX = dy * 0.006;
      rotY += velY;
      rotX = Math.max(-0.85, Math.min(0.85, rotX + velX));
      lastX = e.clientX;
      lastY = e.clientY;
      draw();
    });

    canvas.addEventListener('pointercancel', function () { isDragging = false; });

    canvas.addEventListener('pointerup', function (e) {
      isDragging = false;
      if (movedDist < 6) {
        const rect = canvas.getBoundingClientRect();
        const mx = ((e.clientX - rect.left) / rect.width) * W;
        const my = ((e.clientY - rect.top) / rect.height) * H;
        for (let i = screenCache.length - 1; i >= 0; i--) {
          const item = screenCache[i];
          if (Math.hypot(mx - item.x, my - item.y) <= 24) {
            selectedId = item.node.id;
            updateInspector(item.node);
            draw();
            break;
          }
        }
      }
    });

    function draw() {
      ctx.clearRect(0, 0, W, H);
      if (!isDragging && !REDUCED_MOTION) {
        rotY += 0.0036 + velY;
        rotX = Math.max(-0.85, Math.min(0.85, rotX + velX));
        velY *= 0.93;
        velX *= 0.93;
        pulse += 0.055;
      }

      // 3D Perspective Floor Grid Plane (y = 82)
      ctx.save();
      ctx.strokeStyle = 'rgba(217, 155, 82, 0.09)';
      ctx.lineWidth = 1;
      for (let g = -180; g <= 180; g += 60) {
        const a1 = project3D(rotate3D({ x: g, y: 86, z: -180 }, rotX, rotY), cx, cy, 480);
        const a2 = project3D(rotate3D({ x: g, y: 86, z: 180 }, rotX, rotY), cx, cy, 480);
        ctx.beginPath(); ctx.moveTo(a1.x, a1.y); ctx.lineTo(a2.x, a2.y); ctx.stroke();

        const b1 = project3D(rotate3D({ x: -180, y: 86, z: g }, rotX, rotY), cx, cy, 480);
        const b2 = project3D(rotate3D({ x: 180, y: 86, z: g }, rotX, rotY), cx, cy, 480);
        ctx.beginPath(); ctx.moveTo(b1.x, b1.y); ctx.lineTo(b2.x, b2.y); ctx.stroke();
      }

      // Concentric 3D radar rings on floor plane
      [96, 178].forEach(function (ringR) {
        ctx.strokeStyle = 'rgba(114, 176, 155, 0.16)';
        ctx.beginPath();
        for (let a = 0; a <= 48; a++) {
          const ang = (a / 48) * Math.PI * 2;
          const pt = project3D(rotate3D({ x: Math.cos(ang) * ringR, y: 86, z: Math.sin(ang) * ringR }, rotX, rotY), cx, cy, 480);
          if (a === 0) ctx.moveTo(pt.x, pt.y);
          else ctx.lineTo(pt.x, pt.y);
        }
        ctx.stroke();
      });
      ctx.restore();

      const map = {};
      screenCache = nodes.map(function (n) {
        const pr = project3D(rotate3D(n, rotX, rotY), cx, cy, 480);
        const base = project3D(rotate3D({ x: n.x, y: 86, z: n.z }, rotX, rotY), cx, cy, 480);
        const obj = { node: n, x: pr.x, y: pr.y, z: pr.z, scale: pr.scale, bx: base.x, by: base.y };
        map[n.id] = obj;
        return obj;
      });

      links.forEach(function (pair) {
        const a = map[pair[0]];
        const b = map[pair[1]];
        const hi = pair[0] === selectedId || pair[1] === selectedId;
        ctx.strokeStyle = hi ? 'rgba(217, 155, 82, 0.78)' : 'rgba(203, 187, 168, 0.26)';
        ctx.lineWidth = hi ? 2.1 : 1.1;
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
        ctx.stroke();
      });

      screenCache.sort(function (a, b) { return b.z - a.z; });

      screenCache.forEach(function (item) {
        const n = item.node;
        const isSel = n.id === selectedId;
        const color = n.role === 'router' ? '#D99B52'
          : n.role === 'filtered' ? '#E4A85F'
          : n.role === 'target' ? '#E7BC82' : '#72B09B';
        const s = item.scale;

        // Vertical telemetry stem down to 3D floor grid
        ctx.save();
        ctx.strokeStyle = isSel ? 'rgba(217, 155, 82, 0.45)' : 'rgba(203, 187, 168, 0.16)';
        ctx.setLineDash([3, 3]);
        ctx.beginPath();
        ctx.moveTo(item.x, item.y + 8 * s);
        ctx.lineTo(item.bx, item.by);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.fillStyle = color;
        ctx.globalAlpha = 0.45;
        ctx.beginPath();
        ctx.arc(item.bx, item.by, 2.5 * s, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        // 3D Extruded Isometric Host Prism
        const pw = (n.role === 'router' ? 28 : 22) * s;
        const ph = (n.role === 'router' ? 18 : 14) * s;
        const pd = 6 * s;
        const topC = n.role === 'open' ? '#6DB29D' : n.role === 'filtered' ? '#E4A85F' : '#D99B52';
        const leftC = n.role === 'open' ? '#36695A' : n.role === 'filtered' ? '#9C6B29' : '#8C4E29';
        const rightC = n.role === 'open' ? '#21453B' : n.role === 'filtered' ? '#684519' : '#5A3119';

        if (isSel) {
          ctx.strokeStyle = 'rgba(217, 155, 82, 0.8)';
          ctx.lineWidth = 1.8;
          ctx.beginPath();
          ctx.arc(item.x, item.y, pw * 0.9 + Math.sin(pulse) * 2.5, 0, Math.PI * 2);
          ctx.stroke();
        }

        drawIsoBlock(ctx, item.x, item.y, pw, ph, pd, topC, leftC, rightC, isSel ? '#FFF7EB' : 'rgba(242,232,216,0.35)');

        ctx.font = (isSel ? '700 ' : '600 ') + '11px "JetBrains Mono", monospace';
        ctx.textAlign = 'center';
        ctx.fillStyle = isSel ? '#FFF7EB' : '#CBBBA8';
        ctx.fillText(n.name, item.x, item.y + ph / 2 + pd + 13);
      });
    }

    updateInspector(nodes[1]);
    draw();
    return { draw: draw };
  }

  /* ========================================================================
     7) SLAYT 12 — 1–4 ADIMLA SENKRON 3D scanme.nmap.org PORT RADARI
     ======================================================================== */
  function createScanmeScene(canvas) {
    if (!canvas) return null;
    const W = 380;
    const H = 126;
    const ctx = setupHiDPI(canvas, W, H);
    const cx = 104;
    const cy = H / 2;
    let tick = 0;
    let step = 1;

    const ports = [
      { code: '22/ssh', angle: -0.65, y: -32, open: true },
      { code: '80/http', angle: -0.18, y: -6, open: true, nse: true },
      { code: '9929/nping', angle: 0.30, y: 20, open: true },
      { code: '31337/tcp', angle: 0.72, y: 44, open: true }
    ];

    function draw() {
      ctx.clearRect(0, 0, W, H);
      if (!REDUCED_MOTION) tick += 0.024;

      // 3D tilted wireframe radar rings around target core
      ctx.save();
      [26, 44].forEach(function (r, ri) {
        ctx.strokeStyle = step === 2 ? 'rgba(201, 107, 89, 0.45)' : 'rgba(217, 155, 82, 0.24)';
        ctx.lineWidth = step === 2 && ri === 1 ? 2 : 1;
        ctx.setLineDash(step === 2 && ri === 1 ? [4, 4] : []);
        ctx.beginPath();
        ctx.ellipse(cx, cy, r, r * 0.52, -0.22, 0, Math.PI * 2);
        ctx.stroke();
      });
      ctx.setLineDash([]);

      // Step 1: Expanding latency ping pulse
      if (step === 1) {
        const pr = (tick * 0.8) % 1;
        ctx.strokeStyle = 'rgba(114, 176, 155, ' + (1 - pr).toFixed(2) + ')';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.ellipse(cx, cy, 18 + pr * 46, (18 + pr * 46) * 0.52, -0.22, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.restore();

      // 3D Isometric Core Prism (45.33.32.156)
      const bob = REDUCED_MOTION ? 0 : Math.sin(tick * 2) * 2.5;
      drawIsoBlock(ctx, cx, cy + bob, 36, 26, 9, '#D99B52', '#9C5C34', '#5F351C');

      ctx.fillStyle = '#CBBBA8';
      ctx.font = '700 9.5px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      ctx.fillText('45.33.32.156', cx, H - 9);

      // Right-side 3D Telemetry Beams for the 4 Open Ports
      ports.forEach(function (pt, i) {
        const tx = 266;
        const ty = cy + pt.y;
        const lit = (step === 3) || (step === 4 && pt.nse);
        const dim = (step === 4 && !pt.nse) || step === 2;
        const color = pt.nse && step === 4 ? '#D99B52' : '#72B09B';

        ctx.save();
        ctx.globalAlpha = dim ? 0.25 : (lit ? 1 : 0.62);
        ctx.strokeStyle = color;
        ctx.lineWidth = lit ? 2 : 1.1;
        ctx.beginPath();
        ctx.moveTo(cx + 22, cy + bob);
        ctx.quadraticCurveTo(180, ty, tx - 6, ty);
        ctx.stroke();

        if (lit && !REDUCED_MOTION) {
          const p = (tick * 0.9 + i * 0.22) % 1;
          const px = (cx + 22) + (tx - 6 - (cx + 22)) * p;
          const py = (cy + bob) + (ty - (cy + bob)) * p;
          ctx.fillStyle = color;
          ctx.beginPath();
          ctx.arc(px, py, 3, 0, Math.PI * 2);
          ctx.fill();
        }

        const label = (step === 4 && pt.nse) ? '80/http · NSE' : pt.code;
        ctx.font = '700 10.5px "JetBrains Mono", monospace';
        const tw = ctx.measureText(label).width;
        drawRoundedRect(ctx, tx, ty - 9, tw + 12, 18, 4);
        ctx.fillStyle = lit ? 'rgba(217, 155, 82, 0.16)' : '#231812';
        ctx.fill();
        ctx.strokeStyle = color;
        ctx.lineWidth = lit ? 1.5 : 1;
        ctx.stroke();

        ctx.fillStyle = color;
        ctx.textAlign = 'left';
        ctx.textBaseline = 'middle';
        ctx.fillText(label, tx + 6, ty + 0.5);
        ctx.restore();
      });

      // Step status pill top-left
      const statusText = step === 1 ? 'PING · 0.045s' : step === 2 ? '996 CLOSED' : step === 3 ? '4 OPEN PORTS' : 'NSE · http-title';
      ctx.fillStyle = '#D99B52';
      ctx.font = '700 9.5px "JetBrains Mono", monospace';
      ctx.textAlign = 'left';
      ctx.fillText(statusText, 12, 16);
    }

    function setStep(n) {
      step = n;
      draw();
    }

    draw();
    return { draw: draw, setStep: setStep };
  }

  /* ========================================================================
     8) SLAYT 11 — 3D İZOMETRİK HTTP & TLS KATMAN TARAYICISI
     (Tablo Satırlarıyla Etkileşimli · 5 NSE Web Katmanı)
     ======================================================================== */
  function createWebScene(canvas) {
    if (!canvas) return null;
    const W = 430;
    const H = 114;
    const ctx = setupHiDPI(canvas, W, H);
    let tick = 0;
    let manualLayer = -1;

    const layers = [
      { script: 'http-title', tag: '<title> Analizi', color: '#72B09B', top: '#63A893', left: '#2F5D50', right: '#1E3F36' },
      { script: 'http-headers', tag: 'CSP / HSTS Kontrol', color: '#72B09B', top: '#569783', left: '#295247', right: '#1A362E' },
      { script: 'http-methods', tag: 'PUT / DELETE Testi', color: '#8AC4AE', top: '#4A8573', left: '#24473D', right: '#162D27' },
      { script: 'http-enum', tag: '/admin Dizin Keşfi', color: '#E4A85F', top: '#C78A44', left: '#8A5B25', right: '#593915' },
      { script: 'ssl-enum-ciphers', tag: 'TLS 1.3 · A–F Skor', color: '#D99B52', top: '#B87648', left: '#7B4625', right: '#522D17' }
    ];

    function draw() {
      ctx.clearRect(0, 0, W, H);
      if (!REDUCED_MOTION) tick += 0.022;

      const activeIdx = manualLayer >= 0 ? manualLayer : (Math.floor(tick * 0.65) % layers.length);

      // Background subtle perspective lines
      ctx.strokeStyle = 'rgba(217, 155, 82, 0.08)';
      ctx.lineWidth = 1;
      for (let gx = 16; gx < W; gx += 42) {
        ctx.beginPath();
        ctx.moveTo(gx, H);
        ctx.lineTo(gx + 34, 0);
        ctx.stroke();
      }

      // Draw 5 stacked 3D isometric protocol slabs (bottom to top)
      const baseX = 104;
      for (let i = layers.length - 1; i >= 0; i--) {
        const ly = layers[i];
        const isAct = i === activeIdx;
        const slideOut = isAct ? 14 : 0;
        const y = 26 + i * 16 - (isAct ? 2 : 0);
        const x = baseX + slideOut;

        drawIsoBlock(
          ctx,
          x,
          y,
          isAct ? 116 : 106,
          7,
          13,
          isAct ? ly.color : ly.top,
          ly.left,
          ly.right,
          isAct ? '#FFF7EB' : 'rgba(242, 232, 216, 0.25)'
        );
      }

      // Active layer telemetry beam & HUD card on right
      const act = layers[activeIdx];
      const actY = 24 + activeIdx * 16;
      const beamStartX = baseX + 14 + 58;
      const cardX = 216;

      ctx.save();
      ctx.strokeStyle = act.color;
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(beamStartX, actY);
      ctx.bezierCurveTo(196, actY, 196, 57, cardX, 57);
      ctx.stroke();

      ctx.fillStyle = act.color;
      ctx.beginPath();
      ctx.arc(beamStartX, actY, 3, 0, Math.PI * 2);
      ctx.fill();

      // Right 3D HUD readout card
      drawRoundedRect(ctx, cardX, 20, 196, 74, 8);
      ctx.fillStyle = 'rgba(26, 18, 13, 0.92)';
      ctx.fill();
      ctx.strokeStyle = act.color;
      ctx.lineWidth = 1.3;
      ctx.stroke();

      ctx.fillStyle = '#9E8B78';
      ctx.font = '700 9.5px "JetBrains Mono", monospace';
      ctx.textAlign = 'left';
      ctx.fillText('AKTİF 3D WEB KATMANI (' + (activeIdx + 1) + '/5)', cardX + 12, 37);

      ctx.fillStyle = act.color;
      ctx.font = '700 12.5px "JetBrains Mono", monospace';
      ctx.fillText(act.script, cardX + 12, 57);

      ctx.fillStyle = '#EAE0D2';
      ctx.font = '600 11px "Plus Jakarta Sans", sans-serif';
      ctx.fillText(act.tag, cardX + 12, 76);
      ctx.restore();
    }

    function setLayer(idx) {
      manualLayer = idx;
      draw();
    }

    draw();
    return { draw: draw, setLayer: setLayer };
  }

  /* ========================================================================
     ANİMASYON DÖNGÜSÜ & 3D KAMERA GİRİŞ ZOOM EFEKTİ
     ======================================================================== */
  const coverScene = createCoverScene(document.getElementById('canvas-cover-3d'));
  const chainScene = createChainScene(document.getElementById('canvas-chain-3d'));
  const portsScene = createPortsScene(document.getElementById('canvas-ports-3d'));
  const packetScene = createPacketScene(document.getElementById('canvas-packet-3d'));
  const nseScene = createNseScene(document.getElementById('canvas-nse-3d'));
  const zenmapScene = createZenmapScene(document.getElementById('canvas-zenmap-3d'));
  const webScene = createWebScene(document.getElementById('canvas-web-3d'));
  const scanmeScene = createScanmeScene(document.getElementById('canvas-scanme-3d'));

  // Slide 11 table hover -> 3D Web layer sync
  document.querySelectorAll('[data-web-layer]').forEach(function (row) {
    row.addEventListener('pointerenter', function () {
      if (webScene) webScene.setLayer(Number(row.getAttribute('data-web-layer')));
    });
    row.addEventListener('pointerleave', function () {
      if (webScene) webScene.setLayer(-1);
    });
  });

  const CANVAS_BY_SLIDE = {
    1: document.getElementById('canvas-cover-3d'),
    3: document.getElementById('canvas-chain-3d'),
    4: document.getElementById('canvas-ports-3d'),
    5: document.getElementById('canvas-packet-3d'),
    7: document.getElementById('canvas-nse-3d'),
    8: document.getElementById('canvas-zenmap-3d'),
    11: document.getElementById('canvas-web-3d'),
    12: document.getElementById('canvas-scanme-3d')
  };

  let activeSlide = 1;
  let introProgress = 1;
  let rafId = null;

  function drawSlide(num) {
    if (num === 1 && coverScene) coverScene.draw();
    else if (num === 3 && chainScene) chainScene.draw();
    else if (num === 4 && portsScene) portsScene.draw();
    else if (num === 5 && packetScene) packetScene.draw();
    else if (num === 7 && nseScene) nseScene.draw();
    else if (num === 8 && zenmapScene) zenmapScene.draw();
    else if (num === 11 && webScene) webScene.draw();
    else if (num === 12 && scanmeScene) scanmeScene.draw();
  }

  function loop() {
    if (!document.hidden) {
      if (introProgress < 1) {
        introProgress = Math.min(1, introProgress + 0.045);
        const eased = 1 - Math.pow(1 - introProgress, 3);
        const c = CANVAS_BY_SLIDE[activeSlide];
        if (c) {
          const sc = 0.91 + 0.09 * eased;
          c.style.transform = introProgress >= 1 ? '' : 'scale(' + sc.toFixed(4) + ')';
        }
      }
      drawSlide(activeSlide);
    }
    rafId = window.requestAnimationFrame(loop);
  }

  if (!REDUCED_MOTION) {
    rafId = window.requestAnimationFrame(loop);
  }

  window.addEventListener('beforeunload', function () {
    if (rafId) window.cancelAnimationFrame(rafId);
  });

  document.querySelectorAll('[data-packet-mode]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      document.querySelectorAll('[data-packet-mode]').forEach(function (b) {
        b.classList.remove('is-active');
        b.setAttribute('aria-selected', 'false');
      });
      btn.classList.add('is-active');
      btn.setAttribute('aria-selected', 'true');
      if (packetScene) packetScene.setMode(btn.getAttribute('data-packet-mode'));
    });
  });

  window.NmapScene3D = {
    setActiveSlide: function (num) {
      const prevC = CANVAS_BY_SLIDE[activeSlide];
      if (prevC) prevC.style.transform = '';
      activeSlide = num;
      introProgress = REDUCED_MOTION ? 1 : 0;
      drawSlide(num);
    },
    setScanmeStep: function (stepNum) {
      if (scanmeScene) scanmeScene.setStep(Number(stepNum));
    },
    renderAllStatic: function () {
      Object.values(CANVAS_BY_SLIDE).forEach(function (c) {
        if (c) c.style.transform = '';
      });
      [1, 3, 4, 5, 7, 8, 11, 12].forEach(drawSlide);
    },
    destroy: function () {
      if (rafId) window.cancelAnimationFrame(rafId);
    }
  };
})();
