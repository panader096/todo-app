// Highlight the active nav link based on scroll position
(function () {
  const links = document.querySelectorAll('nav a');
  const sections = Array.from(links).map(a => document.querySelector(a.getAttribute('href')));

  function onScroll() {
    const scrollY = window.scrollY + 120;
    let current = sections[0];
    for (const section of sections) {
      if (section && section.offsetTop <= scrollY) current = section;
    }
    links.forEach(a => {
      a.classList.toggle('active', a.getAttribute('href') === '#' + current.id);
    });
  }

  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
})();
