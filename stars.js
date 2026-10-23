// ---------- Night sky: twinkling stars + an occasional shooting star ----------
(function () {
  const cv = document.getElementById('sky');
  const c = cv.getContext('2d');
  let W, H, DPR, stars = [], shoot = null, nextShoot = 3000;

  function init() {
    DPR = Math.min(window.devicePixelRatio || 1, 2);
    W = window.innerWidth; H = window.innerHeight;
    cv.width = W * DPR; cv.height = H * DPR;
    const n = Math.round(W * H / 4500);               // density scales with screen
    stars = Array.from({ length: n }, () => ({
      x: Math.random() * W,
      y: Math.random() * H,
      r: Math.random() < .08 ? 1.6 : Math.random() * .9 + .3,
      base: Math.random() * .6 + .2,
      speed: Math.random() * .002 + .0006,            // twinkle speed
      phase: Math.random() * 6.28
    }));
  }

  function frame(t) {
    c.setTransform(DPR, 0, 0, DPR, 0, 0);
    c.clearRect(0, 0, W, H);

    stars.forEach(s => {
      const a = Math.max(0, s.base + Math.sin(t * s.speed + s.phase) * .45);
      c.fillStyle = `rgba(255,255,255,${a})`;
      c.beginPath(); c.arc(s.x, s.y, s.r, 0, 6.28); c.fill();
      if (s.r > 1.4) {                                // big stars get a soft glow
        c.fillStyle = `rgba(165,180,252,${a * .15})`;
        c.beginPath(); c.arc(s.x, s.y, s.r * 4, 0, 6.28); c.fill();
      }
    });

    // shooting star
    if (!shoot && t > nextShoot) {
      shoot = { x: Math.random() * W * .8 + W * .1, y: Math.random() * H * .35, life: 0 };
    }
    if (shoot) {
      shoot.life += 1; shoot.x += 9; shoot.y += 4.5;
      const a = 1 - shoot.life / 55;
      const g = c.createLinearGradient(shoot.x, shoot.y, shoot.x - 120, shoot.y - 60);
      g.addColorStop(0, `rgba(255,255,255,${a})`); g.addColorStop(1, 'rgba(255,255,255,0)');
      c.strokeStyle = g; c.lineWidth = 1.5;
      c.beginPath(); c.moveTo(shoot.x, shoot.y); c.lineTo(shoot.x - 120, shoot.y - 60); c.stroke();
      if (shoot.life > 55) { shoot = null; nextShoot = t + 5000 + Math.random() * 6000; }
    }
    requestAnimationFrame(frame);
  }

  window.addEventListener('resize', init);
  init();
  requestAnimationFrame(frame);
})();