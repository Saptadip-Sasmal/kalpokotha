// ---------- Sydney line-art: skyline + opera house (left), harbour bridge (right) ----------
(function () {
  const cv = document.getElementById('scene');
  const c = cv.getContext('2d');
  let W, H, DPR;

  const rng = s => () => (s = (s * 16807) % 2147483647) / 2147483647;
  const line = (x1, y1, x2, y2) => { c.moveTo(x1, y1); c.lineTo(x2, y2); };

  function building(x, w, top, hz, r) {
    c.strokeStyle = 'rgba(255,255,255,.7)'; c.lineWidth = 1;
    c.fillStyle = '#000'; c.fillRect(x, top, w, hz - top); c.strokeRect(x, top, w, hz - top);
    c.strokeStyle = 'rgba(255,255,255,.22)'; c.beginPath();
    for (let hx = x + 3; hx < x + w; hx += 3) line(hx, top, hx, hz);
    c.stroke();
    c.strokeStyle = 'rgba(255,255,255,.28)'; c.beginPath();
    for (let hy = top + 8; hy < hz; hy += 8) line(x, hy, x + w, hy);
    c.stroke();
    if (r() < .5) {                       // little roof block
      c.strokeStyle = 'rgba(255,255,255,.6)';
      c.strokeRect(x + w * .25, top - 8, w * .5, 8);
    }
  }

  function tower(x, hz, k) {
    c.strokeStyle = 'rgba(255,255,255,.85)'; c.lineWidth = 1.2;
    c.beginPath(); line(x, hz, x, hz - 300 * k); c.stroke();
    c.beginPath(); line(x - 7 * k, hz, x, hz - 140 * k); line(x + 7 * k, hz, x, hz - 140 * k); c.stroke();
    // turret with hatch rings
    const ty = hz - 215 * k;
    c.fillStyle = '#000'; c.beginPath(); c.ellipse(x, ty, 17 * k, 12 * k, 0, 0, 7); c.fill(); c.stroke();
    c.strokeStyle = 'rgba(255,255,255,.5)'; c.beginPath();
    for (let i = -10; i <= 10; i += 3) { const yy = ty + i * k; const hw = Math.sqrt(Math.max(0, 1 - (i / 12) ** 2)) * 17 * k; line(x - hw, yy, x + hw, yy); }
    c.stroke();
    c.strokeStyle = 'rgba(255,255,255,.85)';
    c.beginPath(); line(x, hz - 300 * k, x, hz - 330 * k); c.stroke();
  }

  function opera(x, hz, k) {
    const shells = [
      { o: [0, 0],   a: [-40, -50], c: [0, -75],  b: [38, -22] },
      { o: [34, 0],  a: [-4, -62],  c: [44, -92], b: [78, -20] },
      { o: [74, 0],  a: [40, -34],  c: [84, -52], b: [112, -14] },
      { o: [24, 0],  a: [10, -20],  c: [44, -34], b: [58, -10] }
    ];
    shells.forEach(s => {
      const P = p => [x + p[0] * k, hz - 4 + p[1] * k];
      const o = P(s.o), a = P(s.a), cc = P(s.c), b = P(s.b);
      c.fillStyle = '#000'; c.beginPath(); c.moveTo(...o); c.lineTo(...a); c.quadraticCurveTo(...cc, ...b); c.closePath(); c.fill();
      c.strokeStyle = 'rgba(255,255,255,.35)'; c.lineWidth = .7; c.beginPath();
      for (let i = 0; i <= 28; i++) { const t = i / 28; const px = (1-t)*(1-t)*a[0] + 2*(1-t)*t*cc[0] + t*t*b[0]; const py = (1-t)*(1-t)*a[1] + 2*(1-t)*t*cc[1] + t*t*b[1]; line(o[0], o[1], px, py); }
      c.stroke();
      c.strokeStyle = 'rgba(255,255,255,.9)'; c.lineWidth = 1.2; c.beginPath();
      c.moveTo(...o); c.lineTo(...a); c.quadraticCurveTo(...cc, ...b); c.lineTo(...o); c.stroke();
    });
    c.strokeStyle = 'rgba(255,255,255,.5)'; c.lineWidth = 1;
    c.strokeRect(x - 10 * k, hz - 4, 134 * k, 4);
  }

  function trees(x0, x1, hz, r, n) {
    c.strokeStyle = 'rgba(255,255,255,.5)'; c.lineWidth = .8; c.beginPath();
    for (let i = 0; i < n; i++) {
      const x = x0 + r() * (x1 - x0), y = hz - r() * 38 * (0.4 + Math.sin((x - x0) / (x1 - x0) * Math.PI) * .6);
      line(x, y, x + 5, y - 5 - r() * 3);
    }
    c.stroke();
  }

  function bridge(bx0, bx1, hz, r, k) {
    const deck = hz - 62 * k, A = 270 * k;
    const outer = t => deck - A * 4 * t * (1 - t) * (0.95 + 0.05 * t);
    const gap   = t => 12 * k + 26 * k * (1 - 4 * t * (1 - t));     // arch thickness
    const X = t => bx0 + (bx1 - bx0) * t;

    // hangers + lattice
    c.strokeStyle = 'rgba(255,255,255,.45)'; c.lineWidth = .8; c.beginPath();
    const N = 56;
    for (let i = 0; i <= N; i++) {
      const t = i / N, x = X(t), yo = outer(t), yi = yo + gap(t);
      line(x, yi, x, deck);                                   // hanger
      if (i < N) { const t2 = (i + 1) / N; line(x, yo, X(t2), outer(t2) + gap(t2)); line(x, yi, X(t2), outer(t2)); } // zigzag
    }
    c.stroke();
    // arch chords
    c.strokeStyle = 'rgba(255,255,255,.9)'; c.lineWidth = 1.4;
    c.beginPath(); for (let i = 0; i <= 80; i++) { const t = i / 80; i ? c.lineTo(X(t), outer(t)) : c.moveTo(X(t), outer(t)); } c.stroke();
    c.beginPath(); for (let i = 0; i <= 80; i++) { const t = i / 80; i ? c.lineTo(X(t), outer(t) + gap(t)) : c.moveTo(X(t), outer(t) + gap(t)); } c.stroke();
    // deck
    c.strokeStyle = 'rgba(255,255,255,.8)'; c.lineWidth = 1.2; c.beginPath();
    line(bx0 - 10, deck, W + 10, deck); line(bx0 - 10, deck + 8, W + 10, deck + 8); c.stroke();
    c.strokeStyle = 'rgba(255,255,255,.25)'; c.beginPath();
    for (let x = bx0; x < W; x += 4) line(x, deck, x, deck + 8);
    c.stroke();
    // pylon
    const px = X(0.045);
    c.fillStyle = '#000'; c.fillRect(px - 10 * k, deck - 70 * k, 20 * k, 70 * k + 10);
    c.strokeStyle = 'rgba(255,255,255,.8)'; c.strokeRect(px - 10 * k, deck - 70 * k, 20 * k, 70 * k + 10);
    c.strokeStyle = 'rgba(255,255,255,.3)'; c.beginPath();
    for (let y = deck - 66 * k; y < deck + 8; y += 5) line(px - 10 * k, y, px + 10 * k, y);
    c.stroke();
  }

  function water(hz, r) {
    c.strokeStyle = 'rgba(255,255,255,.4)'; c.lineWidth = 1;
    c.beginPath(); line(0, hz, W, hz); c.stroke();
    for (let i = 0; i < 70; i++) {
      const y = hz + 6 + i * ((H - hz) / 78);
      c.strokeStyle = `rgba(255,255,255,${0.26 * (1 - i / 78)})`;
      c.beginPath();
      let x = r() * W * .15;
      while (x < W) {
        const len = 30 + r() * 160;
        line(x, y + (r() - .5), Math.min(x + len, W), y + (r() - .5));
        x += len + 6 + r() * 40;
      }
      c.stroke();
    }
  }

  function draw() {
    DPR = Math.min(window.devicePixelRatio || 1, 2);
    W = cv.clientWidth; H = cv.clientHeight;
    cv.width = W * DPR; cv.height = H * DPR;
    c.setTransform(DPR, 0, 0, DPR, 0, 0);
    const r = rng(11);
    const mobile = W < 760;
    const hz = mobile ? 400 : 440;
    const k = mobile ? .62 : 1;

    // stars
    for (let i = 0; i < 260; i++) {
      c.fillStyle = `rgba(255,255,255,${r() * .7})`;
      const s = r() < .08 ? 2 : 1; c.fillRect(r() * W, r() * hz * .95, s, s);
    }

    water(hz, r);

    // ----- left: skyline -----
    const leftEnd = mobile ? W * .55 : W * .34;
    let x = -10;
    while (x < leftEnd) {
      const w = (22 + r() * 40) * (mobile ? .75 : 1);
      const top = hz - (50 + r() * 150) * k * (0.5 + 0.5 * Math.min(1, (x + 80) / (W * .2)));
      building(x, w, top, hz, r);
      x += w * (.6 + r() * .4);
    }
    tower(W * (mobile ? .1 : .115), hz, k);
    opera(W * (mobile ? .26 : .205), hz, k * .95);
    trees(0, leftEnd * .85, hz, r, mobile ? 500 : 1000);

    // ----- right: harbour bridge -----
    bridge(W * (mobile ? .55 : .7), W * (mobile ? 1.5 : 1.12), hz, r, k);
    trees(W * (mobile ? .7 : .74), W, hz, r, mobile ? 300 : 700);
  }

  window.addEventListener('resize', draw);
  draw();
})();