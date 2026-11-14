// ---------- 1. Ten animation quotes (first 5 move right -> left, last 5 left -> right) ----------
const QUOTES = [
  { q: "Animation can explain whatever the mind of man can conceive.", a: "Walt Disney", r: "Founder, Walt Disney Productions" },
  { q: "Laughter is timeless, imagination has no age, and dreams are forever.", a: "Walt Disney", r: "Founder, Walt Disney Productions" },
  { q: "It’s kind of fun to do the impossible.", a: "Walt Disney", r: "Founder, Walt Disney Productions" },
  { q: "Animation is not the art of drawings that move but the art of movements that are drawn.", a: "Norman McLaren", r: "Pioneer animator" },
  { q: "What happens between each frame is more important than what exists on each frame.", a: "Norman McLaren", r: "Pioneer animator" },

  { q: "Animation is not a genre. It’s a medium.", a: "Brad Bird", r: "Director, The Incredibles" },
  { q: "The art challenges the technology, and the technology inspires the art.", a: "John Lasseter", r: "Pixar co-founder" },
  { q: "Failure is a necessary consequence of doing something new.", a: "Ed Catmull", r: "Pixar co-founder" },
  { q: "The greatest story commandment: make me care.", a: "Andrew Stanton", r: "Director, WALL·E" },
  { q: "One person’s craziness is another person’s reality.", a: "Tim Burton", r: "Director & animator" }
];

(function () {
  const card = x => `
    <figure class="q">
      <div><div class="mark">&ldquo;</div><blockquote>${x.q}</blockquote></div>
      <figcaption><b>${x.a}</b><span>${x.r}</span></figcaption>
    </figure>`;

  const lanes = [];
  function fill(id, list) {
    const lane = document.getElementById(id);
    const html = list.map(card).join('');
    lane.innerHTML = html + html;                 // doubled so the loop never has a gap
    lanes.push(lane);
  }
  // ~70px per second feels calm; the duration follows the row width
  function setSpeed() {
    lanes.forEach(l => l.style.setProperty('--dur', (l.scrollWidth / 2 / 70) + 's'));
  }

  fill('rowA', QUOTES.slice(0, 5));
  fill('rowB', QUOTES.slice(5, 10));
  requestAnimationFrame(setSpeed);
  window.addEventListener('load', setSpeed);
  window.addEventListener('resize', setSpeed);
})();


// ---------- 2. Our Audience: country drawings (edit this list to add or remove countries) ----------
//  id    = country name used inside worldmap.js
//  label = name shown under the drawing
//  main  = true -> draw only the main landmass (used for the United States, so Alaska and Hawaii don't shrink it)
const AUDIENCE = [
  { id: 'India',                    label: 'India' },
  { id: 'Bangladesh',               label: 'Bangladesh' },
  { id: 'Saudi Arabia',             label: 'Saudi Arabia' },
  { id: 'United States of America', label: 'United States', main: true },
  { id: 'Oman',                     label: 'Oman' },
  { id: 'Malaysia',                 label: 'Malaysia' }
];

(function () {
  const grid = document.getElementById('countryGrid');
  const DEG = Math.PI / 180;

  grid.innerHTML = AUDIENCE.map(c => `
    <article class="country">
      <div class="art"><canvas aria-label="Map outline of ${c.label}" role="img"></canvas></div>
      <h3>${c.label}</h3>
    </article>`).join('');

  const cards = [...grid.querySelectorAll('.country')];

  // draws one country, scaled to fit its canvas
  function drawCountry(cv, spec) {
    const co = WORLD.find(w => w.n === spec.id);
    if (!co) return;

    const DPR = Math.min(window.devicePixelRatio || 1, 2);
    const w = cv.clientWidth, h = cv.clientHeight;
    if (!w || !h) return;
    cv.width = w * DPR; cv.height = h * DPR;
    const c = cv.getContext('2d');
    c.setTransform(DPR, 0, 0, DPR, 0, 0);

    // keep the rings we want
    const rings = co.p.filter(r => {
      if (!spec.main) return true;
      let minLon = 1e9;
      for (let i = 0; i < r.length; i += 2) minLon = Math.min(minLon, r[i] / 10);
      return minLon > -130;                               // drops Alaska and Hawaii
    });

    // bounding box (degrees)
    let minLon = 1e9, maxLon = -1e9, minLat = 1e9, maxLat = -1e9;
    rings.forEach(r => {
      for (let i = 0; i < r.length; i += 2) {
        const lon = r[i] / 10, lat = r[i + 1] / 10;
        if (lon < minLon) minLon = lon; if (lon > maxLon) maxLon = lon;
        if (lat < minLat) minLat = lat; if (lat > maxLat) maxLat = lat;
      }
    });

    // flat projection with the east-west squeeze for this latitude
    const kx = Math.cos((minLat + maxLat) / 2 * DEG);
    const bw = (maxLon - minLon) * kx, bh = maxLat - minLat;
    const pad = Math.min(w, h) * 0.14;
    const s = Math.min((w - 2 * pad) / bw, (h - 2 * pad) / bh);
    const ox = (w - bw * s) / 2, oy = (h - bh * s) / 2;
    const px = lon => ox + (lon - minLon) * kx * s;
    const py = lat => oy + (maxLat - lat) * s;

    const path = new Path2D();
    rings.forEach(r => {
      for (let i = 0; i < r.length; i += 2) {
        const x = px(r[i] / 10), y = py(r[i + 1] / 10);
        i ? path.lineTo(x, y) : path.moveTo(x, y);
      }
      path.closePath();
    });

    c.fillStyle = '#08080c'; c.fill(path);

    c.save(); c.clip(path);                               // vertical hatch lines inside the country
    c.strokeStyle = 'rgba(255,255,255,.14)'; c.lineWidth = .8; c.beginPath();
    for (let x = 0; x <= w; x += 3) { c.moveTo(x, 0); c.lineTo(x, h); }
    c.stroke(); c.restore();

    c.lineJoin = 'round';
    c.strokeStyle = 'rgba(165,180,252,.14)'; c.lineWidth = 5; c.stroke(path);     // soft glow
    c.strokeStyle = 'rgba(236,240,252,.92)'; c.lineWidth = 1.3; c.stroke(path);   // crisp outline
  }

  function drawAll() {
    cards.forEach((card, i) => drawCountry(card.querySelector('canvas'), AUDIENCE[i]));
  }

  // reveal on scroll, a little stagger per row
  const cols = () => window.innerWidth > 760 ? 3 : 2;
  cards.forEach((el, i) => el.style.setProperty('--d', (i % cols()) * 0.12 + 's'));
  const io = new IntersectionObserver(es => es.forEach(en => {
    if (en.isIntersecting) { en.target.classList.add('show'); io.unobserve(en.target); }
  }), { threshold: 0.15 });
  cards.forEach(el => io.observe(el));

  let lastW = 0;
  window.addEventListener('resize', () => {
    if (window.innerWidth === lastW) return;
    lastW = window.innerWidth; drawAll();
  });
  lastW = window.innerWidth;
  drawAll();
})();