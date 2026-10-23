// ---------- Sydney Opera House line-art (draws into #opera canvas) ----------
(function () {
  const cv = document.getElementById('opera');
  if (!cv) return;
  const ctx = cv.getContext('2d');
  const sec = cv.parentElement;
  let W, H, DPR, layer;

  // each sail: o = bottom point, a/b = ends of the curved top edge, c = curve control
  const SAILS = [
    { o: [190, 340], a: [100, 225], c: [170, 205], b: [235, 262] },
    { o: [300, 350], a: [215, 180], c: [300, 165], b: [365, 262] },
    { o: [395, 372], a: [335,  15], c: [480,  55], b: [475, 305] },
    { o: [545, 372], a: [470, 262], c: [585, 225], b: [650, 285] },
    { o: [655, 362], a: [610, 305], c: [665, 285], b: [705, 325] },
    { o: [745, 362], a: [700, 328], c: [765, 300], b: [815, 335] }
  ];

  function rng(s) { return () => (s = (s * 16807) % 2147483647) / 2147483647; }
  const q = (a, c, b, t) => [
    (1-t)*(1-t)*a[0] + 2*(1-t)*t*c[0] + t*t*b[0],
    (1-t)*(1-t)*a[1] + 2*(1-t)*t*c[1] + t*t*b[1]
  ];

  function build() {
    layer = document.createElement('canvas');
    layer.width = W * DPR; layer.height = H * DPR;
    const c = layer.getContext('2d');
    c.scale(DPR, DPR);
    const r = rng(7);

    // stars
    for (let i = 0; i < 200; i++) {
      c.fillStyle = `rgba(255,255,255,${r() * 0.7})`;
      const big = r() < 0.08 ? 2 : 1;
      c.fillRect(r() * W, r() * H * 0.8, big, big);
    }

    // opera house, scaled into a 1000 x 400 box
    const s = Math.min(W * 0.72, 1000) / 1000;
    const ox = (W - 1000 * s) / 2 + (W < 700 ? 0 : -W * 0.04);
    const ground = H * 0.78;
    const oy = ground - 380 * s;
    const P = p => [ox + p[0] * s, oy + p[1] * s];

    // podium
    c.strokeStyle = 'rgba(255,255,255,.5)'; c.lineWidth = 1;
    const [px1, py1] = P([120, 345]), [px2, py2] = P([830, 380]);
    c.strokeRect(px1, py1, px2 - px1, py2 - py1);
    c.strokeStyle = 'rgba(255,255,255,.15)';
    c.beginPath();
    for (let x = px1 + 5; x < px2; x += 5) { c.moveTo(x, py1); c.lineTo(x, py2); }
    c.stroke();

    // sails: outline + fan of hatch lines
    SAILS.forEach(sl => {
      const o = P(sl.o), a = P(sl.a), cc = P(sl.c), b = P(sl.b);
      // black fill so overlapping sails hide the ones behind
      c.beginPath(); c.moveTo(o[0], o[1]); c.lineTo(a[0], a[1]);
      c.quadraticCurveTo(cc[0], cc[1], b[0], b[1]); c.closePath();
      c.fillStyle = '#000'; c.fill();
      c.strokeStyle = 'rgba(255,255,255,.28)'; c.lineWidth = .8;
      c.beginPath();
      for (let i = 0; i <= 70; i++) {
        const p = q(a, cc, b, i / 70);
        c.moveTo(o[0], o[1]); c.lineTo(p[0], p[1]);
      }
      c.stroke();
      c.strokeStyle = 'rgba(255,255,255,.85)'; c.lineWidth = 1.3;
      c.beginPath();
      c.moveTo(o[0], o[1]); c.lineTo(a[0], a[1]);
      c.quadraticCurveTo(cc[0], cc[1], b[0], b[1]);
      c.lineTo(o[0], o[1]);
      c.stroke();
    });

    // ground line + water reflection
    c.strokeStyle = 'rgba(255,255,255,.4)';
    c.beginPath(); c.moveTo(0, ground + 6); c.lineTo(W, ground + 6); c.stroke();
    for (let i = 0; i < 26; i++) {
      const y = ground + 16 + i * ((H - ground) * 0.7 / 26);
      c.strokeStyle = `rgba(255,255,255,${0.22 * (1 - i / 26)})`;
      c.beginPath();
      const x0 = W * (0.1 + r() * 0.3), x1 = W * (0.5 + r() * 0.4);
      for (let x = x0; x < x1; x += 12) c.lineTo(x, y + (r() - .5) * 2);
      c.stroke();
    }
  }

  function resize() {
    DPR = Math.min(window.devicePixelRatio || 1, 2);
    W = sec.clientWidth; H = sec.clientHeight;
    cv.width = W * DPR; cv.height = H * DPR;
    cv.style.width = W + 'px'; cv.style.height = H + 'px';
    build();
  }

  // flowing lines on the right side (same idea as the hero)
  function waves(t) {
    const x0 = W * 0.55, g = ctx.createLinearGradient(x0, 0, W, 0);
    g.addColorStop(0, 'rgba(255,255,255,0)');
    g.addColorStop(.3, 'rgba(255,255,255,1)');
    ctx.strokeStyle = g; ctx.lineWidth = 1;
    for (let i = 0; i < 34; i++) {
      const k = i / 34;
      ctx.beginPath();
      for (let x = x0; x <= W; x += 14) {
        const u = (x - x0) / (W - x0);
        const y = H * 0.4 + k * H * 0.3
          + Math.sin(u * 3 + t * 0.0006 + k * 2.2) * 26 * (0.3 + u)
          - u * u * H * 0.2 * (1 - k * 0.4);
        x === x0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
      }
      ctx.globalAlpha = 0.1 + 0.3 * (1 - k);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
  }

  let visible = true;
  new IntersectionObserver(e => { visible = e[0].isIntersecting; }).observe(sec);

  function frame(t) {
    if (visible) {
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, cv.width, cv.height);
      ctx.drawImage(layer, 0, 0);
      ctx.scale(DPR, DPR);
      waves(t);
    }
    requestAnimationFrame(frame);
  }

  window.addEventListener('resize', resize);
  resize();
  requestAnimationFrame(frame);
})();