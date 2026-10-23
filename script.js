// ---------- Mobile menu ----------
const burger = document.getElementById('burger');
const links = document.getElementById('links');
burger.addEventListener('click', () => {
  const open = links.classList.toggle('open');
  burger.classList.toggle('open', open);
  burger.setAttribute('aria-expanded', open);
});
links.querySelectorAll('a').forEach(a => a.addEventListener('click', () => {
  links.classList.remove('open'); burger.classList.remove('open');
}));

// ---------- Stat counters ----------
document.querySelectorAll('[data-count]').forEach(el => {
  const target = +el.dataset.count; let t0;
  const step = ts => {
    t0 = t0 || ts;
    const p = Math.min((ts - t0) / 1400, 1);
    el.textContent = Math.round(target * (1 - Math.pow(1 - p, 3))) + '+';
    if (p < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
});

// ---------- Line-graph background (skyline + flowing waves) ----------
const cv = document.getElementById('bg');
const ctx = cv.getContext('2d');
let W, H, DPR, layer;

function rng(seed) { return () => (seed = (seed * 16807) % 2147483647) / 2147483647; }

function buildSkyline() {
  layer = document.createElement('canvas');
  layer.width = W * DPR; layer.height = H * DPR;
  const c = layer.getContext('2d');
  c.scale(DPR, DPR);
  const r = rng(42);
  const mobile = W < 760;
  const horizon = H * (mobile ? 0.84 : 0.7);

  // stars
  for (let i = 0; i < 260; i++) {
    c.fillStyle = `rgba(255,255,255,${r() * 0.7})`;
    c.fillRect(r() * W, r() * H * 0.85, r() < 0.1 ? 2 : 1, r() < 0.1 ? 2 : 1);
  }

  // buildings drawn as outlined bars with hatch lines
  const startX = mobile ? W * 0.05 : W * 0.36;
  let x = startX;
  const maxH = mobile ? H * 0.2 : H * 0.34;
  while (x < W * 0.98) {
    const bw = (mobile ? 24 : 38) + r() * (mobile ? 30 : 60);
    const bh = maxH * (0.25 + r() * 0.75);
    const y = horizon - bh;
    c.strokeStyle = 'rgba(255,255,255,0.55)'; c.lineWidth = 1;
    c.strokeRect(x, y, bw, bh);
    c.strokeStyle = 'rgba(255,255,255,0.18)';
    c.beginPath();
    for (let hx = x + 4; hx < x + bw; hx += 4) { c.moveTo(hx, y); c.lineTo(hx, horizon); }
    c.stroke();
    x += bw * (0.55 + r() * 0.5);
  }

  // tower
  const tx = mobile ? W * 0.55 : W * 0.4;
  c.strokeStyle = 'rgba(255,255,255,0.75)'; c.lineWidth = 1.2;
  const th = maxH * 1.5;
  c.beginPath(); c.moveTo(tx, horizon); c.lineTo(tx, horizon - th); c.stroke();
  c.beginPath(); c.ellipse(tx, horizon - th * 0.72, 9, 16, 0, 0, Math.PI * 2); c.stroke();
  c.beginPath(); c.moveTo(tx - 4, horizon - th * 0.5); c.lineTo(tx - 1, horizon - th * 0.7);
  c.moveTo(tx + 4, horizon - th * 0.5); c.lineTo(tx + 1, horizon - th * 0.7); c.stroke();

  // opera-house style shells
  const shells = mobile ? 3 : 5;
  c.strokeStyle = 'rgba(255,255,255,0.6)';
  for (let i = 0; i < shells; i++) {
    const sx = (mobile ? 0 : W * 0.02) + i * (mobile ? 40 : 52);
    const sh = (mobile ? 40 : 70) - i * 6;
    c.beginPath();
    c.moveTo(sx, horizon);
    c.quadraticCurveTo(sx + 8, horizon - sh * 1.3, sx + 55, horizon - sh * 0.2);
    c.quadraticCurveTo(sx + 34, horizon - sh * 0.5, sx, horizon);
    c.stroke();
  }

  // ground / water line + reflection
  c.strokeStyle = 'rgba(255,255,255,0.35)';
  c.beginPath(); c.moveTo(0, horizon); c.lineTo(W, horizon); c.stroke();
  for (let i = 0; i < 38; i++) {
    const yy = horizon + 14 + i * (H - horizon) / 42;
    c.strokeStyle = `rgba(255,255,255,${0.2 * (1 - i / 42)})`;
    c.beginPath(); c.moveTo(r() * W * 0.3, yy); c.lineTo(W * (0.6 + r() * 0.4), yy); c.stroke();
  }
}

function resize() {
  DPR = Math.min(window.devicePixelRatio || 1, 2);
  W = window.innerWidth; H = window.innerHeight;
  cv.width = W * DPR; cv.height = H * DPR;
  buildSkyline();
}

function waves(t) {
  const lines = 46;
  const x0 = W * 0.45;
  // fade the lines in from the left so there is no hard vertical edge
  const g = ctx.createLinearGradient(x0, 0, W, 0);
  g.addColorStop(0, 'rgba(255,255,255,0)');
  g.addColorStop(0.3, 'rgba(255,255,255,1)');
  ctx.strokeStyle = g;
  for (let i = 0; i < lines; i++) {
    const k = i / lines;
    ctx.beginPath();
    for (let x = x0; x <= W; x += 14) {
      const u = (x - x0) / (W - x0);
      const y = H * 0.12 + k * H * 0.34
        + Math.sin(u * 3.2 + t * 0.0006 + k * 2.2) * 38 * (0.3 + u)
        - u * u * H * 0.22 * (1 - k * 0.4);
      x === x0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
    }
    ctx.globalAlpha = 0.12 + 0.4 * (1 - k);
    ctx.lineWidth = 1;
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
}

function frame(t) {
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.clearRect(0, 0, cv.width, cv.height);
  ctx.drawImage(layer, 0, 0);
  ctx.scale(DPR, DPR);
  waves(t);
  requestAnimationFrame(frame);
}

window.addEventListener('resize', resize);
resize();
requestAnimationFrame(frame);

// ---------- Software cards: scroll reveal + mouse glow ----------
const cards = document.querySelectorAll('.tool');
cards.forEach((card, i) => {
  card.style.setProperty('--d', (i % 3) * 0.12 + 's');
  card.addEventListener('pointermove', e => {
    const r = card.getBoundingClientRect();
    card.style.setProperty('--mx', (e.clientX - r.left) + 'px');
    card.style.setProperty('--my', (e.clientY - r.top) + 'px');
  });
});

const io = new IntersectionObserver(entries => {
  entries.forEach(en => {
    if (en.isIntersecting) { en.target.classList.add('show'); io.unobserve(en.target); }
  });
}, { threshold: 0.15 });
document.querySelectorAll('.reveal').forEach(el => io.observe(el));


// ---------- Famous animators marquee (195 names, right -> left) ----------
const animators = ["Walt Disney", "Winsor McCay", "Max Fleischer", "Dave Fleischer", "Ub Iwerks", "Tex Avery", "Chuck Jones", "Friz Freleng", "Bob Clampett", "Robert McKimson", "Walter Lantz", "Paul Terry", "Otto Messmer", "Hayao Miyazaki", "Isao Takahata", "Osamu Tezuka", "Satoshi Kon", "Mamoru Oshii", "Katsuhiro Otomo", "Makoto Shinkai", "Mamoru Hosoda", "Hideaki Anno", "Yoshiyuki Tomino", "Shinichiro Watanabe", "Rintaro", "Yasuji Mori", "Yoichi Kotabe", "Yoshifumi Kondo", "Hiromasa Yonebayashi", "Masaaki Yuasa", "Naoko Yamada", "Hiroyuki Okiura", "Koji Morimoto", "Mitsuo Iso", "Yoshinori Kanada", "Norman McLaren", "Ray Harryhausen", "Willis O'Brien", "Nick Park", "Peter Lord", "Henry Selick", "Tim Burton", "Will Vinton", "Jan Svankmajer", "Jiri Trnka", "Karel Zeman", "Yuri Norstein", "Fyodor Khitruk", "Garri Bardin", "Aleksandr Petrov", "Ivan Ivanov-Vano", "Lotte Reiniger", "Oskar Fischinger", "Len Lye", "Michel Ocelot", "Sylvain Chomet", "Paul Grimault", "Frederic Back", "Richard Williams", "Glen Keane", "Eric Goldberg", "Andreas Deja", "Mark Henn", "Ollie Johnston", "Frank Thomas", "Milt Kahl", "Eric Larson", "Ward Kimball", "Les Clark", "John Lounsbery", "Wolfgang Reitherman", "Marc Davis", "Don Bluth", "Brad Bird", "John Lasseter", "Pete Docter", "Andrew Stanton", "Lee Unkrich", "Ed Catmull", "Joe Ranft", "Brenda Chapman", "Chris Sanders", "Dean DeBlois", "Jennifer Lee", "Chris Buck", "Byron Howard", "Rich Moore", "Phil Lord", "Christopher Miller", "Genndy Tartakovsky", "Craig McCracken", "Matt Groening", "Seth MacFarlane", "Trey Parker", "Matt Stone", "Mike Judge", "Butch Hartman", "Stephen Hillenburg", "Pendleton Ward", "Rebecca Sugar", "Alex Hirsch", "Dan Povenmire", "Joe Murray", "Tom Warburton", "Bill Hanna", "Joseph Barbera", "Ralph Bakshi", "Gene Deitch", "Bill Plympton", "Don Hertzfeldt", "Bruce Bickford", "Terry Gilliam", "Nina Paley", "Signe Baumane", "Michael Dudok de Wit", "Theodore Ushev", "Georges Schwizgebel", "Priit Parn", "Co Hoedeman", "Caroline Leaf", "Wendy Tilby", "Chris Landreth", "Raoul Servais", "Paul Driessen", "Richard Condie", "Ishu Patel", "Ryan Larkin", "Faith Hubley", "John Hubley", "Emile Cohl", "Emile Reynaud", "Georges Melies", "J. Stuart Blackton", "Ladislas Starevich", "Quirino Cristiani", "Lev Atamanov", "Bruno Bozzetto", "Osvaldo Cavandoli", "Emanuele Luzzati", "Giulio Gianini", "Ram Mohan", "Bhimsain Khurana", "Nina Sabnani", "Gitanjali Rao", "Suresh Eriyat", "Joanna Quinn", "Run Wrake", "Barry Purves", "Wan Laiming", "Wan Guchan", "Te Wei", "Tomm Moore", "Nora Twomey", "Ron Clements", "John Musker", "Rob Minkoff", "Roger Allers", "Kevin Lima", "Mike Gabriel", "Eric Darnell", "Tom McGrath", "Tim Johnson", "Vicky Jenson", "Andrew Adamson", "Kelly Asbury", "Pierre Coffin", "Chris Renaud", "Kyle Balda", "Carlos Saldanha", "Chris Wedge", "Jorge Gutierrez", "Sergio Pablos", "Peter Ramsey", "Bob Persichetti", "Joaquim Dos Santos", "Domee Shi", "Mark Andrews", "Enrico Casarosa", "Dan Scanlon", "Angus MacLane", "Preston Blair", "Art Babbitt", "Bill Tytla", "Grim Natwick", "Fred Moore", "Shamus Culhane", "Bill Melendez", "Ken Harris", "Abe Levitow", "Virgil Ross", "Rudolf Ising", "Hugh Harman", "Ben Sharpsteen", "Burt Gillett", "Dick Huemer"];

const track = document.getElementById('track');
const html = animators.map(n => '<span>' + n + '</span>').join('');
track.innerHTML = html + html;            // doubled so the loop is seamless

function setMarqueeSpeed() {
  const pxPerSec = window.innerWidth < 760 ? 70 : 100;
  track.style.setProperty('--dur', (track.scrollWidth / 2 / pxPerSec) + 's');
}
setMarqueeSpeed();
window.addEventListener('resize', setMarqueeSpeed);