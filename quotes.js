// ---------- 16 animation quote cards (edit this list to change them) ----------
const QUOTES = [
  { q: "Animation can explain whatever the mind of man can conceive.", a: "Walt Disney", r: "Founder, Walt Disney Productions" },
  { q: "Laughter is timeless, imagination has no age, and dreams are forever.", a: "Walt Disney", r: "Founder, Walt Disney Productions" },
  { q: "Failure is a necessary consequence of doing something new.", a: "Ed Catmull", r: "Pixar co-founder" },
  { q: "Quality is the best business plan, period.", a: "John Lasseter", r: "Pixar co-founder" },
  { q: "Drama is anticipation mingled with uncertainty.", a: "Andrew Stanton", r: "Director, Finding Nemo" },
  { q: "Every artist has thousands of bad drawings in them, and the sooner you get them out the better.", a: "Chuck Jones", r: "Director, Looney Tunes" },
  { q: "What happens between each frame is more important than what exists on each frame.", a: "Norman McLaren", r: "Pioneer animator" },
  { q: "The wind is rising! We must try to live!", a: "Hayao Miyazaki", r: "The Wind Rises" },
  { q: "To infinity and beyond!", a: "Buzz Lightyear", r: "Toy Story" },
  { q: "Just keep swimming.", a: "Dory", r: "Finding Nemo" },
  { q: "Anyone can cook.", a: "Chef Gusteau", r: "Ratatouille" },
  { q: "Yesterday is history, tomorrow is a mystery, but today is a gift.", a: "Master Oogway", r: "Kung Fu Panda" },
  { q: "Once you've met someone, you never really forget them.", a: "Zeniba", r: "Spirited Away" },
  { q: "Animation should be an art. That is how I conceived it.", a: "Winsor McCay", r: "Creator of Gertie the Dinosaur" },
  { q: "We keep moving forward, opening new doors, and doing new things, because we're curious.", a: "Walt Disney", r: "Founder, Walt Disney Productions" },
  { q: "I only hope that we never lose sight of one thing: that it was all started by a mouse.", a: "Walt Disney", r: "Founder, Walt Disney Productions" }
];

(function () {
  const grid = document.getElementById('qgrid');
  if (!grid) return;

  grid.innerHTML = QUOTES.map((x, i) => `
    <figure class="qcard">
      <span class="n">${String(i + 1).padStart(2, '0')}</span>
      <div>
        <div class="mark">&ldquo;</div>
        <blockquote>${x.q}</blockquote>
      </div>
      <figcaption><b>${x.a}</b><span>${x.r}</span></figcaption>
    </figure>`).join('');

  const cards = grid.querySelectorAll('.qcard');
  const cols = () => window.innerWidth > 1024 ? 4 : window.innerWidth > 560 ? 2 : 1;

  cards.forEach((c, i) => {
    c.style.setProperty('--d', (i % cols()) * 0.1 + 's');       // stagger per row
    c.addEventListener('pointermove', e => {
      const r = c.getBoundingClientRect();
      c.style.setProperty('--mx', (e.clientX - r.left) + 'px');
      c.style.setProperty('--my', (e.clientY - r.top) + 'px');
    });
  });

  const io = new IntersectionObserver(es => es.forEach(en => {
    if (en.isIntersecting) { en.target.classList.add('show'); io.unobserve(en.target); }
  }), { threshold: 0.15 });
  cards.forEach(c => io.observe(c));
})();