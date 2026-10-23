// ---------- 50 cartoon names (first 25 move right -> left, last 25 left -> right) ----------
const ROW_A = ["Tom and Jerry", "Mickey Mouse", "Bugs Bunny", "Donald Duck", "Popeye", "The Flintstones", "The Jetsons", "Scooby-Doo", "The Pink Panther", "Doraemon", "Shin-chan", "Ben 10", "Dexter's Laboratory", "Johnny Bravo", "The Powerpuff Girls", "Courage the Cowardly Dog", "SpongeBob SquarePants", "Chhota Bheem", "Motu Patlu", "Oggy and the Cockroaches", "Pokémon", "Naruto", "Dragon Ball Z", "Bob the Builder", "Looney Tunes"];
const ROW_B = ["Teen Titans", "Adventure Time", "Gravity Falls", "Phineas and Ferb", "Avatar: The Last Airbender", "The Simpsons", "Family Guy", "Peppa Pig", "Kung Fu Panda", "Tintin", "Asterix", "Pingu", "Masha and the Bear", "Ninja Hattori", "Kiteretsu", "Little Singham", "Roll No 21", "Mighty Raju", "Chacha Chaudhary", "Noddy", "Winnie the Pooh", "Garfield", "DuckTales", "Tweety and Sylvester", "Chip 'n' Dale"];

// ---------- Timeline (placeholder text, change freely). Order: right, left, right, left... ----------
const STORY = [
  { year: "2022", text: "It was during our college days that we first dreamed of building something of our own. We didn't know exactly where the journey would lead, but we knew we wanted to create something meaningful and turn our dreams into reality." },
  { year: "2023", text: "As college students, we created our very first game, In the Jungle. It received a modest response and didn't achieve the success we had hoped for. But we refused to give up. Every challenge became a lesson, and our dream continued to grow stronger." },
  { year: "2024", text: "We created many small games, hoping that one of them would succeed. But success remained out of reach, and slowly, we began to feel demotivated. We questioned ourselves, wondering what to do next and whether our dream would ever come true. Still, deep inside, a small spark of hope remained alive." },
  { year: "2025", text: "In 2025, we decided to take one last risk. We created Eternal Dungeon, a game that became our first real taste of success. For the first time, we felt that our efforts were leading somewhere. We stopped looking back and kept moving forward, eventually creating around 33 games. We hadn't achieved the level of success we dreamed of, but Eternal Dungeon gave us something far more valuable — hope, belief, and a reason to keep going." },
  { year: "2026", text: "In 2026, we made a bold decision to change direction. After years of creating games, facing challenges, and learning from failures, we chose to step into the world of animation and storytelling. It was time to tell our stories in a different way, bringing imagination to life through animated characters and unforgettable tales.And that's how KALPOKOTHA was born — a new beginning, a new vision, and another dream worth fighting for."}
];

(function () {
  // cartoon rows
  function fill(id, list) {
    const lane = document.getElementById(id);
    const html = list.map(n => `<span class="pill">${n}</span>`).join('');
    lane.innerHTML = html + html;                         // doubled = seamless loop
    requestAnimationFrame(() => lane.style.setProperty('--dur', (lane.scrollWidth / 2 / 70) + 's'));
  }
  fill('toonsA', ROW_A);
  fill('toonsB', ROW_B);

  // timeline
  const tl = document.getElementById('timeline');
  tl.innerHTML = STORY.map((s, i) => `
    <div class="item ${i % 2 === 0 ? 'right' : 'left'} reveal">
      <div class="card"><div class="year">${s.year}</div><p>${s.text}</p></div>
    </div>`).join('');

  const io = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add('show'); io.unobserve(e.target); }
  }), { threshold: 0.15 });
  tl.querySelectorAll('.item').forEach(el => io.observe(el));
})();