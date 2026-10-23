// ---------- 1. Rotating globe with a teal bloom ----------
(function () {
  const cv = document.getElementById('globe');
  const box = cv.parentElement;
  const ctx = cv.getContext('2d');
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const DEG = Math.PI / 180;
  const TILT = 18 * DEG;                       // we look at the globe slightly from above
  const SPEED = 0.008;                         // degrees per millisecond (~45 s per turn)
  const START_LON = 80;                        // first view is centred on India

  // pre-compute sin/cos of every border point once
  const rings = [];
  for (const co of WORLD) {
    for (const ring of co.p) {
      const n = ring.length / 2;
      const r = { n, sl: new Float32Array(n), cl: new Float32Array(n), sp: new Float32Array(n), cp: new Float32Array(n) };
      for (let i = 0; i < n; i++) {
        const lon = ring[i * 2] / 10 * DEG, lat = ring[i * 2 + 1] / 10 * DEG;
        r.sl[i] = Math.sin(lon); r.cl[i] = Math.cos(lon);
        r.sp[i] = Math.sin(lat); r.cp[i] = Math.cos(lat);
      }
      rings.push(r);
    }
  }
  const sp0 = Math.sin(TILT), cp0 = Math.cos(TILT);

  let W, H, DPR, R, cx, cy, lastW = 0, back, front;

  function size() {
    DPR = Math.min(window.devicePixelRatio || 1, 2);
    W = box.clientWidth; lastW = window.innerWidth;
    R = Math.min(W * 0.4, 300);
    H = Math.round(R * 2.9);                   // room for the glow above and below
    cv.width = W * DPR; cv.height = H * DPR;
    cv.style.height = H + 'px';
    cx = W / 2; cy = H / 2;

    // layer behind the borders: outer halo + dark disc
    back = document.createElement('canvas');
    back.width = W * DPR; back.height = H * DPR;
    let c = back.getContext('2d');
    c.setTransform(DPR, 0, 0, DPR, 0, 0);

    let g = c.createRadialGradient(cx, cy, R * 0.96, cx, cy, R * 1.5);
    g.addColorStop(0,   'rgba(70,200,222,.42)');
    g.addColorStop(.25, 'rgba(56,189,208,.2)');
    g.addColorStop(.6,  'rgba(40,150,175,.07)');
    g.addColorStop(1,   'rgba(40,150,175,0)');
    c.fillStyle = g; c.fillRect(0, 0, W, H);

    c.fillStyle = '#020d12';
    c.beginPath(); c.arc(cx, cy, R, 0, Math.PI * 2); c.fill();

    // layer in front of the borders: glowing rim that tints the edge of the globe
    front = document.createElement('canvas');
    front.width = W * DPR; front.height = H * DPR;
    c = front.getContext('2d');
    c.setTransform(DPR, 0, 0, DPR, 0, 0);

    g = c.createRadialGradient(cx, cy, R * 0.7, cx, cy, R);
    g.addColorStop(0,   'rgba(60,170,195,0)');
    g.addColorStop(.7,  'rgba(60,170,195,.14)');
    g.addColorStop(.93, 'rgba(70,185,208,.38)');
    g.addColorStop(1,   'rgba(140,225,238,.75)');
    c.fillStyle = g;
    c.beginPath(); c.arc(cx, cy, R, 0, Math.PI * 2); c.fill();

    c.strokeStyle = 'rgba(120,215,232,.18)'; c.lineWidth = 7;
    c.beginPath(); c.arc(cx, cy, R, 0, Math.PI * 2); c.stroke();
    c.strokeStyle = 'rgba(190,240,248,.95)'; c.lineWidth = 1.5;
    c.beginPath(); c.arc(cx, cy, R - .5, 0, Math.PI * 2); c.stroke();
  }

  function paint(lon0deg) {
    const lon0 = lon0deg * DEG, sl0 = Math.sin(lon0), cl0 = Math.cos(lon0);

    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, cv.width, cv.height);
    ctx.drawImage(back, 0, 0);
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);

    // country borders: only the points on the near side of the globe
    ctx.beginPath();
    for (let k = 0; k < rings.length; k++) {
      const r = rings[k];
      let pen = false;
      for (let i = 0; i < r.n; i++) {
        const cd = r.cl[i] * cl0 + r.sl[i] * sl0;                    // cos(lon - lon0)
        const cosc = sp0 * r.sp[i] + cp0 * r.cp[i] * cd;
        if (cosc <= 0) { pen = false; continue; }
        const x = cx + R * r.cp[i] * (r.sl[i] * cl0 - r.cl[i] * sl0);
        const y = cy - R * (cp0 * r.sp[i] - sp0 * r.cp[i] * cd);
        pen ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
        pen = true;
      }
    }
    ctx.lineJoin = 'round';
    ctx.strokeStyle = 'rgba(110,210,230,.14)'; ctx.lineWidth = 3.5; ctx.stroke();   // soft bloom
    ctx.strokeStyle = 'rgba(232,247,250,.9)';  ctx.lineWidth = .9;  ctx.stroke();   // crisp line

    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.drawImage(front, 0, 0);
  }

  let visible = true;
  new IntersectionObserver(e => { visible = e[0].isIntersecting; }).observe(box);

  function frame(t) {
    if (visible) paint(START_LON - t * SPEED);   // west -> east, like the real Earth
    requestAnimationFrame(frame);
  }

  window.addEventListener('resize', () => {
    if (window.innerWidth === lastW) return;
    size();
    if (reduce) paint(START_LON);
  });

  size();
  if (reduce) paint(START_LON);                  // still picture, no spinning
  else requestAnimationFrame(frame);
})();


// ---------- 2. Contact form -> EmailJS ----------
// The Public Key is meant to be public. NEVER put your Private Key in this file.
const EMAILJS = {
  publicKey:  'GMyvEo53dqo6Krsp6',
  serviceId:  'service_0tr4x8p',
  templateId: 'template_7uzwo0s'
};

(function () {
  const form   = document.getElementById('contactForm');
  const btn    = document.getElementById('submitBtn');
  const status = document.getElementById('formStatus');
  if (!form) return;

  const configured = !Object.values(EMAILJS).some(v => v.startsWith('YOUR_'));

  if (window.emailjs && configured) {
    emailjs.init({ publicKey: EMAILJS.publicKey });
  }

  function say(text, type) {
    status.textContent = text;
    status.className = 'status show ' + type;     // type: 'ok' or 'err'
  }

  form.addEventListener('submit', async e => {
    e.preventDefault();
    status.className = 'status';                  // hide the old message

    // spam trap: a bot filled the hidden field -> pretend it worked, send nothing
    if (form.website.value.trim() !== '') {
      say('Thank you! Your message has been sent.', 'ok');
      form.reset();
      return;
    }

    if (!window.emailjs) {
      say('The email service could not load. Please check your internet and try again.', 'err');
      return;
    }
    if (!configured) {
      say('Email is not set up yet: add your EmailJS keys at the top of the form code in contact.js.', 'err');
      return;
    }

    const label = btn.textContent;
    btn.disabled = true;
    btn.textContent = 'Sending…';

    try {
      // sends the fields named: name, phone, email, summary (these must match the template variables)
      await emailjs.sendForm(EMAILJS.serviceId, EMAILJS.templateId, form);
      say('Thank you! Your message has been sent. We will get back to you soon.', 'ok');
      form.reset();
    } catch (err) {
      console.error('EmailJS error:', err);        // open the browser console (F12) to see the exact reason
      say('Sorry, your message could not be sent. Please try again in a moment.', 'err');
    } finally {
      btn.disabled = false;
      btn.textContent = label;
    }
  });
})();