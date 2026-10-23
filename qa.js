// ==========================================================
// 1. World map: country outlines + names in two columns,
//    each joined to its country by a STAIRCASE line
//    (down, sideways, down, sideways ... like a swastika arm).
//    Edit LABELS to change which countries get a name.
//    id = name used in worldmap.js, n = text shown,
//    m = shorter text for phones (optional),
//    at = [longitude, latitude] of the dot (must be inside the country)
// ==========================================================
const LABELS = [
  { id: 'India', n: 'India', at: [79, 22] },
  { id: 'United States of America', n: 'USA', at: [-98, 39] },
  { id: 'China', n: 'China', at: [103, 35] },
  { id: 'Brazil', n: 'Brazil', at: [-52, -10] },
  { id: 'Russia', n: 'Russia', at: [95, 61] },
  { id: 'Australia', n: 'Australia', at: [134, -25] },
  { id: 'Canada', n: 'Canada', at: [-105, 60] },
  { id: 'United Kingdom', n: 'UK', at: [-1.5, 52.8] },
  { id: 'Japan', n: 'Japan', at: [138, 37] },
  { id: 'Germany', n: 'Germany', at: [10.3, 51] },
  { id: 'France', n: 'France', at: [2.5, 46.5] },
  { id: 'Egypt', n: 'Egypt', at: [30, 26.5] },
  { id: 'South Africa', n: 'South Africa', m: 'S. Africa', at: [24.5, -29] },
  { id: 'Argentina', n: 'Argentina', at: [-65, -35] },
  { id: 'Mexico', n: 'Mexico', at: [-102, 23.5] },
  { id: 'Saudi Arabia', n: 'Saudi Arabia', m: 'S. Arabia', at: [44, 24] },
  { id: 'Indonesia', n: 'Indonesia', at: [114, -1] },
  { id: 'Nigeria', n: 'Nigeria', at: [8, 9.5] },
  { id: 'Turkey', n: 'Turkey', at: [35, 39] },
  { id: 'Kazakhstan', n: 'Kazakhstan', at: [67, 48] },
  { id: 'Iran', n: 'Iran', at: [54, 32.5] },
  { id: 'Pakistan', n: 'Pakistan', at: [69, 30] },
  { id: 'Bangladesh', n: 'Bangladesh', at: [90.3, 23.8] },
  { id: 'Italy', n: 'Italy', at: [12.5, 42.8] },
  { id: 'Spain', n: 'Spain', at: [-3.7, 40] },
  { id: 'Sweden', n: 'Sweden', at: [16, 62] },
  { id: 'Algeria', n: 'Algeria', at: [3, 28] },
  { id: 'Ethiopia', n: 'Ethiopia', at: [39.5, 8.5] },
  { id: 'Dem. Rep. Congo', n: 'DR Congo', at: [23.5, -2.5] },
  { id: 'Peru', n: 'Peru', at: [-75, -10] },
  { id: 'Colombia', n: 'Colombia', at: [-73, 4] },
  { id: 'Chile', n: 'Chile', at: [-71, -33] },
  { id: 'Thailand', n: 'Thailand', at: [101, 15] },
  { id: 'Vietnam', n: 'Vietnam', at: [108, 14.5] },
  { id: 'South Korea', n: 'South Korea', m: 'S. Korea', at: [128, 36.5] },
  { id: 'Mongolia', n: 'Mongolia', at: [103, 46.5] },
  { id: 'Greenland', n: 'Greenland', at: [-42, 74] },
  { id: 'New Zealand', n: 'New Zealand', at: [172, -41.5] },
  { id: 'Kenya', n: 'Kenya', at: [38, 0.5] },
  { id: 'Madagascar', n: 'Madagascar', at: [46.7, -19.5] }
];

(function () {
  const cv = document.getElementById('map');
  const box = cv.parentElement;
  const ctx = cv.getContext('2d');
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const LAT_TOP = 84, LAT_BOT = -58;                 // visible latitude band
  const ASPECT = 360 / (LAT_TOP - LAT_BOT);          // map width : height

  let W, H, DPR, lastW = 0, layer, items = [], fontPx = 13, t0 = null;

  // Staircase: vertical, horizontal, vertical, horizontal, vertical, horizontal.
  // Starts at the country dot, ends horizontally at the name.
  function stairs(x, y, tx, ty) {
    const dx = tx - x, dy = ty - y;
    return [
      [x, y],
      [x, y + dy / 3],
      [x + dx / 3, y + dy / 3],
      [x + dx / 3, y + dy * 2 / 3],
      [x + dx * 2 / 3, y + dy * 2 / 3],
      [x + dx * 2 / 3, ty],
      [tx, ty]
    ];
  }

  function build() {
    DPR = Math.min(window.devicePixelRatio || 1, 2);
    W = box.clientWidth; lastW = window.innerWidth;

    // desktop (>=900px): names in a column on each side of the map
    // phone / tablet: map on top, ALL names in two columns underneath
    const sides = W >= 900;
    fontPx = sides ? (W >= 1100 ? 13 : 11) : (W < 520 ? 10 : 11);
    const rowH = Math.round(fontPx * 1.75);
    const half = Math.ceil(LABELS.length / 2);       // names per column

    let mapX0, mapY0, mapW, mapH, colW = 0, pad = 0, blockTop = 0;
    if (sides) {
      const col = W >= 1100 ? 170 : 130;
      mapX0 = col; mapW = W - 2 * col; mapH = mapW / ASPECT;
      H = Math.max(mapH, half * rowH) + 80;
      mapY0 = (H - mapH) / 2;
    } else {
      pad = W < 520 ? 10 : 20;
      colW = W < 520 ? 66 : 84;
      mapX0 = pad; mapW = W - 2 * pad; mapH = mapW / ASPECT; mapY0 = 10;
      blockTop = mapY0 + mapH + 18;
      H = blockTop + half * rowH + 16;
    }
    cv.width = W * DPR; cv.height = H * DPR;
    cv.style.height = H + 'px';

    const px = lon => mapX0 + (lon + 180) / 360 * mapW;
    const py = lat => mapY0 + (LAT_TOP - lat) / (LAT_TOP - LAT_BOT) * mapH;

    // ----- static layer: land, hatching, outlines -----
    layer = document.createElement('canvas');
    layer.width = W * DPR; layer.height = H * DPR;
    const c = layer.getContext('2d');
    c.setTransform(DPR, 0, 0, DPR, 0, 0);

    const land = new Path2D(), lit = new Path2D();
    const litIds = new Set(LABELS.map(l => l.id));
    for (const co of WORLD) {
      for (const ring of co.p) {
        const p = new Path2D();
        for (let i = 0; i < ring.length; i += 2) {
          const x = px(ring[i] / 10), y = py(ring[i + 1] / 10);
          i ? p.lineTo(x, y) : p.moveTo(x, y);
        }
        p.closePath();
        land.addPath(p);
        if (litIds.has(co.n)) lit.addPath(p);
      }
    }
    c.fillStyle = '#08080c'; c.fill(land);
    c.fillStyle = 'rgba(99,102,241,.14)'; c.fill(lit);

    c.save(); c.clip(land);                           // vertical hatch lines inside the land only
    c.strokeStyle = 'rgba(255,255,255,.13)'; c.lineWidth = .8; c.beginPath();
    for (let x = mapX0; x <= mapX0 + mapW; x += 3) { c.moveTo(x, mapY0); c.lineTo(x, mapY0 + mapH); }
    c.stroke(); c.restore();

    c.lineJoin = 'round';
    c.strokeStyle = 'rgba(255,255,255,.5)'; c.lineWidth = .7; c.stroke(land);
    c.strokeStyle = 'rgba(165,180,252,.85)'; c.lineWidth = 1; c.stroke(lit);

    // ----- where every name goes -----
    const pts = LABELS.map((l, i) => ({
      i, name: (!sides && l.m) ? l.m : l.n, x: px(l.at[0]), y: py(l.at[1])
    }));
    const byX = [...pts].sort((a, b) => a.x - b.x);
    const left = byX.slice(0, half), right = byX.slice(half);

    if (sides) {
      [[left, 'L'], [right, 'R']].forEach(([g, side]) => {
        g.sort((a, b) => a.y - b.y);                  // same top-to-bottom order as on the map
        const y0 = 40, y1 = H - 40;
        g.forEach((p, k) => {
          p.ty = y0 + (k + .5) * (y1 - y0) / g.length;
          p.lx = side === 'L' ? mapX0 - 20 : mapX0 + mapW + 20;
          p.align = side === 'L' ? 'right' : 'left';
          p.tx = side === 'L' ? p.lx + 6 : p.lx - 6;
        });
      });
    } else {
      left.sort((a, b) => a.x - b.x);                 // left column: leftmost country on the top row
      right.sort((a, b) => b.x - a.x);                // right column: rightmost country on the top row
      [[left, 'L'], [right, 'R']].forEach(([g, side]) => {
        g.forEach((p, k) => {
          p.ty = blockTop + (k + .5) * rowH;
          p.lx = side === 'L' ? pad + colW : W - pad - colW;
          p.align = side === 'L' ? 'right' : 'left';
          p.tx = side === 'L' ? p.lx + 6 : p.lx - 6;
        });
      });
    }

    items = pts.map(p => {
      const path = stairs(p.x, p.y, p.tx, p.ty);
      let total = 0; const lens = [];
      for (let k = 1; k < path.length; k++) {
        const d = Math.hypot(path[k][0] - path[k - 1][0], path[k][1] - path[k - 1][1]);
        lens.push(d); total += d;
      }
      return { i: p.i, name: p.name, x: p.x, y: p.y, path, lens, total, lx: p.lx, ly: p.ty, align: p.align };
    });
  }

  // ----- animated layer: staircase lines draw in, dots pulse -----
  function paint(e) {
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, cv.width, cv.height);
    ctx.drawImage(layer, 0, 0);
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    ctx.font = `300 ${fontPx}px Outfit, system-ui, sans-serif`;
    ctx.textBaseline = 'middle';

    for (const it of items) {
      const k = Math.min(1, Math.max(0, (e - 300 - it.i * 45) / 900));
      if (k <= 0) continue;
      const ease = 1 - Math.pow(1 - k, 3);

      // line, drawn up to `ease` of its length
      ctx.strokeStyle = `rgba(165,180,252,${.7 * ease + .1})`; ctx.lineWidth = 1;
      ctx.lineJoin = 'miter';
      ctx.beginPath(); ctx.moveTo(it.path[0][0], it.path[0][1]);
      let rem = ease * it.total;
      for (let s = 0; s < it.lens.length; s++) {
        const a = it.path[s], b = it.path[s + 1];
        if (rem >= it.lens[s]) { ctx.lineTo(b[0], b[1]); rem -= it.lens[s]; }
        else { const f = it.lens[s] ? rem / it.lens[s] : 0; ctx.lineTo(a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f); break; }
      }
      ctx.stroke();

      // dot on the country + soft pulse ring
      ctx.fillStyle = `rgba(199,210,254,${.4 + .6 * k})`;
      ctx.beginPath(); ctx.arc(it.x, it.y, 2.2, 0, Math.PI * 2); ctx.fill();
      if (k >= 1) {
        const ph = ((e / 1800) + it.i * 0.13) % 1;
        ctx.strokeStyle = `rgba(165,180,252,${(1 - ph) * .45})`; ctx.lineWidth = 1;
        ctx.beginPath(); ctx.arc(it.x, it.y, 2.2 + ph * 7, 0, Math.PI * 2); ctx.stroke();
      }

      // name
      ctx.fillStyle = `rgba(228,228,231,${k})`;
      ctx.textAlign = it.align;
      ctx.fillText(it.name, it.lx, it.ly);
    }
  }

  let visible = true;
  new IntersectionObserver(e => { visible = e[0].isIntersecting; }).observe(box);

  function frame(t) {
    if (t0 === null) t0 = t;
    if (visible) paint(t - t0);
    requestAnimationFrame(frame);
  }

  window.addEventListener('resize', () => {
    if (window.innerWidth === lastW) return;
    build();
    if (reduce) paint(1e9);
  });

  build();
  if (reduce) paint(1e9);                             // finished picture, no motion
  else requestAnimationFrame(frame);
})();


// ==========================================================
// 2. Favourite QA cards (edit this list to change them)
// ==========================================================
const QA = [
  { q: "What is Kalpokotha Studio?",
    a: "Kalpokotha Studio is a creative studio focused on animation development, character design, comics, and innovative digital experiences." },
  { q: "What services does Kalpokotha Studio provide?",
    a: "We work on animation development, 2D animation, character design, comic creation, storytelling . " },
  { q: "Which software do you use?",
    a: "Unity, Moho, Google Flow, Clipchamp, Canva and Grok, depending on what each project needs." },
  { q: "Does Kalpokotha Studio create animations?",
    a: "Yes, we focus on animation and visual storytelling to bring imaginative characters, stories, and creative ideas to life." },
  { q: "Who inspires you?",
    a: "Walt Disney, Norman McLaren, Brad Bird, Hayao Miyazaki and many more animators whose words and work keep us going." },
  { q: "Where can I watch your work?",
    a: "Open Our Works to see our shorts, and find us on YouTube, Instagram, Play Store and itch.io." },
  { q: "Can I explore games developed by Kalpokotha Studio?",
    a: "Yes, you can explore our games and creative projects through our official website and available gaming platforms." },
  { q: "What is our dream?",
    a: "To bring our own cartoons and characters to life, one frame at a time, and get one step closer every year." },
  { q: "Where can I follow Kalpokotha Studio's latest updates?",
    a: "You can follow us on our social media platforms and subscribe to our newsletter for the latest updates and announcements."},
  { q: "What is the vision of Kalpokotha Studio?",
    a: "Our vision is to build imaginative digital worlds through games, animation, characters, and storytelling, creating memorable experiences for audiences everywhere."},
  { q: "Does Kalpokotha Studio design original characters?",
    a: "Yes! We currently use AI tools to create original character concepts with unique appearances, personalities, and stories for games, animations, and comics. In the near future, we also plan to create characters manually through our own artistic design process."}
];

(function () {
  const grid = document.getElementById('qaGrid');
  if (!grid) return;

  grid.innerHTML = QA.map((x, i) => `
    <article class="qa-card">
      <span class="n">${String(i + 1).padStart(2, '0')}</span>
      <h3>${x.q}</h3>
      <p>${x.a}</p>
    </article>`).join('');

  const cards = grid.querySelectorAll('.qa-card');
  const cols = () => window.innerWidth > 700 ? 2 : 1;

  cards.forEach((el, i) => {
    el.style.setProperty('--d', (i % cols()) * 0.1 + 's');
    el.addEventListener('pointermove', e => {
      const r = el.getBoundingClientRect();
      el.style.setProperty('--mx', (e.clientX - r.left) + 'px');
      el.style.setProperty('--my', (e.clientY - r.top) + 'px');
    });
  });

  const io = new IntersectionObserver(es => es.forEach(en => {
    if (en.isIntersecting) { en.target.classList.add('show'); io.unobserve(en.target); }
  }), { threshold: 0.15 });
  cards.forEach(el => io.observe(el));
})();