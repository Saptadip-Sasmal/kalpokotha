// ---------- 20 engineer quotes (first 10 move right -> left, last 10 left -> right) ----------
const PEOPLE = [
  { q: "The best way to predict the future is to invent it.", a: "Alan Kay", r: "Computer scientist" },
  { q: "The most dangerous phrase in the language is: we've always done it this way.", a: "Grace Hopper", r: "Computing pioneer" },
  { q: "Talk is cheap. Show me the code.", a: "Linus Torvalds", r: "Creator of Linux" },
  { q: "Premature optimization is the root of all evil.", a: "Donald Knuth", r: "Computer scientist" },
  { q: "Simplicity is prerequisite for reliability.", a: "Edsger Dijkstra", r: "Computer scientist" },
  { q: "The Analytical Engine weaves algebraic patterns, just as the Jacquard loom weaves flowers and leaves.", a: "Ada Lovelace", r: "First programmer" },
  { q: "We can only see a short distance ahead, but we can see plenty there that needs to be done.", a: "Alan Turing", r: "Mathematician" },
  { q: "The Web does not just connect machines, it connects people.", a: "Tim Berners-Lee", r: "Inventor of the World Wide Web" },
  { q: "Make it work, make it right, make it fast.", a: "Kent Beck", r: "Software engineer" },
  { q: "Debugging is twice as hard as writing the program in the first place.", a: "Brian Kernighan", r: "Computer scientist" },

  { q: "The present is theirs; the future, for which I really worked, is mine.", a: "Nikola Tesla", r: "Inventor & engineer" },
  { q: "Genius is one percent inspiration, ninety-nine percent perspiration.", a: "Thomas Edison", r: "Inventor" },
  { q: "Adding manpower to a late software project makes it later.", a: "Fred Brooks", r: "Software engineer" },
  { q: "I have always wished for my computer to be as easy to use as my telephone.", a: "Bjarne Stroustrup", r: "Creator of C++" },
  { q: "Simplicity is complicated.", a: "Rob Pike", r: "Co-creator of Go" },
  { q: "Focus is a matter of deciding what things you're not going to do.", a: "John Carmack", r: "Game programmer" },
  { q: "Hope and curiosity about the future seemed better than guarantees.", a: "Hedy Lamarr", r: "Inventor & actress" },
  { q: "A distributed system is one where a computer you didn't know existed can break yours.", a: "Leslie Lamport", r: "Computer scientist" },
  { q: "Any fool can write code that a computer can understand. Good programmers write code humans can understand.", a: "Martin Fowler", r: "Software engineer" },
  { q: "When in doubt, use brute force.", a: "Ken Thompson", r: "Co-creator of Unix" }
];

(function () {
  const card = x => `
    <figure class="q">
      <div><div class="mark">&ldquo;</div><blockquote>${x.q}</blockquote></div>
      <figcaption><b>${x.a}</b><span>${x.r}</span></figcaption>
    </figure>`;

  function fill(id, list) {
    const lane = document.getElementById(id);
    const html = list.map(card).join('');
    lane.innerHTML = html + html;                 // doubled so the loop never has a gap
    // ~70px per second feels calm; scale duration with row width
    requestAnimationFrame(() => lane.style.setProperty('--dur', (lane.scrollWidth / 2 / 70) + 's'));
  }

  fill('rowA', PEOPLE.slice(0, 10));
  fill('rowB', PEOPLE.slice(10, 20));
})();