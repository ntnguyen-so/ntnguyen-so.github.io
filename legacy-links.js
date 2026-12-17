(() => {
  const destinations = {
    "#projects": "projects.html",
    "#adapad": "projects.html#adapad",
    "#mumsad": "projects.html#mumsad",
    "#subsea-lens": "projects.html#subsea-lens",
    "#paper-lens": "projects.html#paper-lens"
  };
  const destination = destinations[window.location.hash];
  if (destination) window.location.replace(destination);
})();
