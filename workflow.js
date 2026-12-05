document.documentElement.classList.add("has-js");

const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

document.querySelectorAll("[data-workflow]").forEach((demo) => {
  const frames = [...demo.querySelectorAll("[data-workflow-frame]")];
  const steps = [...demo.querySelectorAll("[data-workflow-step]")];
  const toggle = demo.querySelector("[data-workflow-toggle]");
  const replay = demo.querySelector("[data-workflow-replay]");
  const status = demo.querySelector("[data-workflow-status]");
  const progress = demo.querySelector("[data-workflow-progress]");
  const nav = demo.querySelector(".workflow-nav");
  const interval = Number(demo.dataset.interval) || 6200;

  let current = reducedMotion.matches ? frames.length - 1 : 0;
  let timer = null;
  let paused = reducedMotion.matches;
  let visible = false;

  demo.style.setProperty("--workflow-duration", `${interval}ms`);

  function resetProgress() {
    demo.classList.remove("is-progressing");
    void progress.offsetWidth;
    if (!paused && visible && !reducedMotion.matches) {
      demo.classList.add("is-progressing");
    }
  }

  function schedule() {
    window.clearTimeout(timer);
    if (paused || !visible || reducedMotion.matches) return;

    timer = window.setTimeout(() => {
      show((current + 1) % frames.length);
    }, interval);
  }

  function show(index) {
    current = (index + frames.length) % frames.length;

    frames.forEach((frame, frameIndex) => {
      const active = frameIndex === current;
      frame.classList.toggle("is-active", active);
      frame.setAttribute("aria-hidden", String(!active));
    });

    steps.forEach((step, stepIndex) => {
      const active = stepIndex === current;
      step.classList.toggle("is-active", active);
      step.setAttribute("aria-current", active ? "step" : "false");
    });

    const activeStep = steps[current];
    status.textContent = `Step ${current + 1} of ${frames.length} · ${activeStep.dataset.label}`;
    if (window.matchMedia("(max-width: 680px)").matches) {
      const left = activeStep.offsetLeft - (nav.clientWidth - activeStep.offsetWidth) / 2;
      nav.scrollTo({
        left: Math.max(0, left),
        behavior: visible && !reducedMotion.matches ? "smooth" : "auto",
      });
    }
    resetProgress();
    schedule();
  }

  function updateToggle() {
    if (reducedMotion.matches) {
      toggle.textContent = "Manual";
      toggle.disabled = true;
      demo.classList.add("is-paused");
      return;
    }
    toggle.textContent = paused ? "Play" : "Pause";
    demo.classList.toggle("is-paused", paused);
  }

  function setPaused(nextPaused) {
    paused = nextPaused;
    window.clearTimeout(timer);
    updateToggle();
    resetProgress();
    schedule();
  }

  steps.forEach((step, index) => {
    step.addEventListener("click", () => {
      setPaused(true);
      show(index);
    });
  });

  toggle.addEventListener("click", () => {
    setPaused(!paused);
  });

  replay.addEventListener("click", () => {
    paused = reducedMotion.matches;
    updateToggle();
    show(0);
  });

  const observer = new IntersectionObserver(
    ([entry]) => {
      visible = entry.isIntersecting;
      if (visible) {
        resetProgress();
        schedule();
      } else {
        window.clearTimeout(timer);
        demo.classList.remove("is-progressing");
      }
    },
    { threshold: 0.35 }
  );

  observer.observe(demo);
  updateToggle();
  show(current);
});
