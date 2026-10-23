// ---------- 1. Golden Gate hero: bridge + moving water + flying plane ----------
(function () {
  const cv = document.getElementById('scene');
  const hero = cv.parentElement;
  const ctx = cv.getContext('2d');                       // visible canvas (animated part)
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  let c;                                                 // context used by the static drawing helpers
  let W, H, DPR, lastW = 0, layer, hz, mobile, rows = [];
  const ROWS = 44;

  const rng = s => () => (s = (s * 16807) % 2147483647) / 2147483647;
  const line = (x1, y1, x2, y2) => { c.moveTo(x1, y1); c.lineTo(x2, y2); };
  const qp = (a, k, b, t) => [
    (1 - t) * (1 - t) * a[0] + 2 * (1 - t) * t * k[0] + t * t * b[0],
    (1 - t) * (1 - t) * a[1] + 2 * (1 - t) * t * k[1] + t * t * b[1]
  ];

  // one tower: two hatched legs, portal beams, cross bracing
  function tower(x, top, base, w) {
    const lw = w * 0.3, x0 = x - w / 2, x1 = x + w / 2 - lw;
    [x0, x1].forEach(lx => {
      c.fillStyle = '#000'; c.fillRect(lx, top, lw, base - top);
      c.strokeStyle = 'rgba(255,255,255,.22)'; c.lineWidth = 1; c.beginPath();
      for (let hx = lx + 3; hx < lx + lw; hx += 3) line(hx, top, hx, base);
      c.stroke();
      c.strokeStyle = 'rgba(255,255,255,.85)'; c.lineWidth = 1.2;
      c.strokeRect(lx, top, lw, base - top);
    });

    const span = base - top, bh = w * 0.14, bx0 = x0 + lw, bx1 = x1;
    const fs = [0.02, 0.2, 0.38, 0.56];
    fs.forEach(f => {
      const by = top + span * f;
      c.fillStyle = '#000'; c.fillRect(bx0, by, bx1 - bx0, bh);
      c.strokeStyle = 'rgba(255,255,255,.28)'; c.lineWidth = 1; c.beginPath();
      for (let hy = by + 3; hy < by + bh; hy += 3) line(bx0, hy, bx1, hy);
      c.stroke();
      c.strokeStyle = 'rgba(255,255,255,.85)'; c.lineWidth = 1.2;
      c.strokeRect(bx0, by, bx1 - bx0, bh);
    });

    c.strokeStyle = 'rgba(255,255,255,.4)'; c.lineWidth = .8; c.beginPath();
    for (let i = 0; i < fs.length - 1; i++) {
      const ya = top + span * fs[i] + bh, yb = top + span * fs[i + 1];
      line(bx0, ya, bx1, yb); line(bx1, ya, bx0, yb);
    }
    c.stroke();

    c.strokeStyle = 'rgba(255,255,255,.85)'; c.lineWidth = 1.4;
    c.beginPath(); line(x0 - 2, top, x + w / 2 + 2, top); c.stroke();
  }

  // a main cable (curve) plus thin vertical hangers down to the deck
  function cable(a, k, b, deckY, step) {
    c.strokeStyle = 'rgba(255,255,255,.9)'; c.lineWidth = 1.5; c.beginPath();
    c.moveTo(a[0], a[1]); c.quadraticCurveTo(k[0], k[1], b[0], b[1]); c.stroke();

    c.strokeStyle = 'rgba(255,255,255,.38)'; c.lineWidth = .8; c.beginPath();
    const n = Math.max(8, Math.round(Math.abs(b[0] - a[0]) / step));
    for (let i = 1; i < n; i++) {
      const p = qp(a, k, b, i / n), dy = deckY(p[0]);
      if (dy > p[1] + 3) line(p[0], p[1], p[0], dy);
    }
    c.stroke();
  }

  // ----- static layer: stars, skyline, bridge (drawn once per size) -----
  function build() {
    DPR = Math.min(window.devicePixelRatio || 1, 2);
    W = hero.clientWidth; H = hero.clientHeight; lastW = window.innerWidth;
    cv.width = W * DPR; cv.height = H * DPR;

    layer = document.createElement('canvas');
    layer.width = W * DPR; layer.height = H * DPR;
    c = layer.getContext('2d');
    c.setTransform(DPR, 0, 0, DPR, 0, 0);

    const r = rng(21);
    mobile = W < 760;
    hz = H * (mobile ? 0.8 : 0.78);

    // stars
    for (let i = 0; i < 300; i++) {
      c.fillStyle = `rgba(255,255,255,${r() * .7})`;
      const s = r() < .08 ? 2 : 1;
      c.fillRect(r() * W, r() * hz * .95, s, s);
    }

    // horizon line
    c.strokeStyle = 'rgba(255,255,255,.4)'; c.lineWidth = 1;
    c.beginPath(); line(0, hz, W, hz); c.stroke();

    // little skyline on the far left
    let sx = W * 0.02;
    while (sx < W * (mobile ? 0.14 : 0.2)) {
      const bw = 10 + r() * 16, bh = 14 + r() * 40;
      c.fillStyle = '#000'; c.fillRect(sx, hz - bh, bw, bh);
      c.strokeStyle = 'rgba(255,255,255,.4)'; c.lineWidth = 1;
      c.strokeRect(sx, hz - bh, bw, bh);
      sx += bw + 4 + r() * 14;
    }

    // bridge layout
    const nx = W * (mobile ? 0.74 : 0.8);          // near tower
    const fx = W * (mobile ? 0.36 : 0.56);         // far tower
    const nW = mobile ? 36 : Math.min(W * 0.06, 84);
    const fW = nW * 0.5;
    const nTop = hz - H * (mobile ? 0.5 : 0.62);
    const fTop = hz - H * (mobile ? 0.27 : 0.33);
    const deckAtN = hz - H * 0.09, deckAtF = hz - H * 0.04;
    const slope = (deckAtN - deckAtF) / (nx - fx);
    const deckY = x => deckAtF + Math.max(0, x - fx) * slope;

    const leftEnd = fx - W * 0.22;
    const A = [nx, nTop], B = [fx, fTop];

    const mid = [(fx + nx) / 2, 0];
    mid[1] = 2 * ((deckY(mid[0]) - H * 0.05) - (A[1] + B[1]) / 4);
    cable(B, mid, A, deckY, 9);

    const rEnd = [W + 30, deckY(W) - H * 0.02];
    cable(A, [(nx + rEnd[0]) / 2, (nTop + rEnd[1]) / 2 + (rEnd[1] - nTop) * 0.25], rEnd, deckY, 9);

    const lEnd = [leftEnd, deckAtF - H * 0.01];
    cable(B, [(fx + lEnd[0]) / 2, (fTop + lEnd[1]) / 2 + (lEnd[1] - fTop) * 0.25], lEnd, deckY, 7);

    tower(fx, fTop, hz, fW);
    tower(nx, nTop, hz, nW);

    c.strokeStyle = 'rgba(255,255,255,.85)'; c.lineWidth = 1.2;
    [0, 7].forEach(off => {
      c.beginPath();
      for (let x = leftEnd, first = true; x <= W + 10; x += 8) {
        const y = deckY(x) + off;
        first ? c.moveTo(x, y) : c.lineTo(x, y); first = false;
      }
      c.stroke();
    });
    c.strokeStyle = 'rgba(255,255,255,.25)'; c.lineWidth = 1; c.beginPath();
    for (let x = leftEnd; x < W + 10; x += 4) line(x, deckY(x), x, deckY(x) + 7);
    c.stroke();

    // ----- data for the moving water lines -----
    rows = [];
    const span = W + 400;
    for (let i = 0; i < ROWS; i++) {
      const segs = [];
      let x = r() * 100;
      while (x < span) {
        const len = 30 + r() * 160;
        segs.push({ x, len });
        x += len + 6 + r() * 40;
      }
      rows.push({
        y: hz + 6 + i * ((H - hz) / (ROWS + 4)),
        a: 0.26 * (1 - i / ROWS),
        speed: 8 + i * 1.6,                          // lines near the viewer drift faster
        segs
      });
    }
  }

  // ----- moving water -----
  function water(t) {
    const span = W + 400;
    ctx.lineWidth = 1;
    for (let i = 0; i < rows.length; i++) {
      const row = rows[i];
      const off = (t / 1000 * row.speed) % span;
      const shimmer = 0.75 + 0.25 * Math.sin(t * 0.002 + i);
      ctx.strokeStyle = `rgba(255,255,255,${row.a * shimmer})`;
      ctx.beginPath();
      for (let k = 0; k < row.segs.length; k++) {
        const s = row.segs[k];
        const sx = ((s.x + off) % span) - 200, ex = sx + s.len;
        if (ex < 0 || sx > W) continue;
        const y = row.y + Math.sin(t * 0.0015 + s.x * 0.02 + i) * 1.4;
        ctx.moveTo(Math.max(sx, 0), y);
        ctx.lineTo(Math.min(ex, W), y);
      }
      ctx.stroke();
    }
  }

  // ----- airplane (line-art, flies left -> right above the bridge) -----
  const CYCLE = 22000, FLY = 17000;                   // 17 s flight, 5 s pause

  function plane(t) {
    const k = t % CYCLE;
    if (k > FLY) return;
    const p = k / FLY;
    const s = Math.max(0.7, Math.min(1.3, W / 1100));
    const x = -140 + (W + 280) * p;
    const y = H * (mobile ? 0.05 : 0.08) + Math.sin(p * Math.PI * 3) * H * 0.008;

    ctx.save();
    ctx.translate(x, y); ctx.scale(s, s); ctx.rotate(-0.03);

    // contrail
    const g = ctx.createLinearGradient(-54, 0, -300, 0);
    g.addColorStop(0, 'rgba(255,255,255,.4)');
    g.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.strokeStyle = g; ctx.lineWidth = 1; ctx.beginPath();
    ctx.moveTo(-54, 0);  ctx.lineTo(-300, 0);
    ctx.moveTo(-54, 5);  ctx.lineTo(-300, 5);
    ctx.stroke();

    ctx.fillStyle = '#000';
    ctx.strokeStyle = 'rgba(255,255,255,.9)'; ctx.lineWidth = 1.2; ctx.lineJoin = 'round';

    // tail fin
    ctx.beginPath();
    ctx.moveTo(-34, -6); ctx.lineTo(-50, -20); ctx.lineTo(-57, -20); ctx.lineTo(-49, -4);
    ctx.closePath(); ctx.fill(); ctx.stroke();

    // tail stabiliser
    ctx.beginPath();
    ctx.moveTo(-40, 0); ctx.lineTo(-57, 7); ctx.lineTo(-50, 7); ctx.lineTo(-33, 2);
    ctx.closePath(); ctx.fill(); ctx.stroke();

    // fuselage
    ctx.beginPath();
    ctx.moveTo(48, 1);
    ctx.quadraticCurveTo(44, -6, 30, -7);
    ctx.lineTo(-30, -6);
    ctx.lineTo(-52, -4);
    ctx.lineTo(-52, -1);
    ctx.lineTo(-30, 5);
    ctx.lineTo(32, 6);
    ctx.quadraticCurveTo(45, 6, 48, 1);
    ctx.closePath(); ctx.fill(); ctx.stroke();

    // wing + engine
    ctx.beginPath();
    ctx.moveTo(10, 3); ctx.lineTo(-16, 22); ctx.lineTo(-27, 22); ctx.lineTo(-6, 3);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(-6, 13, 8, 3, 0, 0, Math.PI * 2);
    ctx.fill(); ctx.stroke();

    // windows
    ctx.fillStyle = 'rgba(255,255,255,.6)';
    for (let wx = -26; wx <= 24; wx += 6) ctx.fillRect(wx, -3, 2, 2);

    // blinking tail light
    const blink = Math.max(0, Math.sin(t * 0.006));
    ctx.fillStyle = `rgba(255,255,255,${blink})`;
    ctx.beginPath(); ctx.arc(-54, -20, 1.8, 0, Math.PI * 2); ctx.fill();

    ctx.restore();
  }

  // ----- render loop (pauses when the hero is off screen) -----
  let visible = true;
  new IntersectionObserver(e => { visible = e[0].isIntersecting; }).observe(hero);

  function paint(t, withPlane) {
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, cv.width, cv.height);
    ctx.drawImage(layer, 0, 0);
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    water(t);
    if (withPlane) plane(t);
  }

  function frame(t) {
    if (visible) paint(t, true);
    requestAnimationFrame(frame);
  }

  window.addEventListener('resize', () => {
    if (window.innerWidth === lastW) return;
    build();
    if (reduce) paint(0, false);
  });

  build();
  if (reduce) paint(0, false);                        // still picture, no motion
  else requestAnimationFrame(frame);
})();


// ---------- 2. Our Shorts: Picture/2.jpg ... Picture/19.jpg (9 + 9) ----------
(function () {
  const rows = [
    { id: 'reelA', from: 2,  to: 10 },
    { id: 'reelB', from: 11, to: 19 }
  ];

  const cards = [];
  rows.forEach(row => {
    const reel = document.getElementById(row.id);
    for (let n = row.from; n <= row.to; n++) {
      const fig = document.createElement('figure');
      fig.className = 'clip';
      fig.style.setProperty('--d', ((n - row.from) * 0.06) + 's');

      const img = new Image();
      img.src = 'Picture/' + n + '.jpg';
      img.alt = 'Short ' + (n - 1);
      img.width = 768; img.height = 1376;
      img.loading = 'lazy';
      img.onerror = () => fig.remove();       // missing file -> no empty card

      fig.appendChild(img);
      reel.appendChild(fig);
      cards.push(fig);
    }
  });

  const io = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add('show'); io.unobserve(e.target); }
  }), { threshold: 0.15 });
  cards.forEach(el => io.observe(el));
})();