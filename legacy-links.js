(() => {
  const destinations = {
    "#projects": "projects.html",
    "#adapad": "adapad.html#adapad",
    "#mumsad": "mumsad.html#mumsad",
    "#subsea-lens": "subsea-lens.html#subsea-lens",
    "#paper-lens": "paper-lens.html#paper-lens",
    "#experience": "experience.html#experience",
    "#about": "experience.html#about",
    "#approach": "experience.html#approach"
  };
  const destination = destinations[window.location.hash];
  if (destination) window.location.replace(destination);
})();
