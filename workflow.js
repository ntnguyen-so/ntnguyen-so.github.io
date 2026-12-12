document.documentElement.classList.add("has-js");

const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

document.querySelectorAll("[data-workflow]").forEach((demo) => {
  const frames = [...demo.querySelectorAll("[data-workflow-frame]")];
  if (!frames.length) return;

  const steps = [...demo.querySelectorAll("[data-workflow-step]")];
  const prevBtn = demo.querySelector("[data-workflow-prev]");
  const nextBtn = demo.querySelector("[data-workflow-next]");
  const toggle = demo.querySelector("[data-workflow-toggle]");
  const replay = demo.querySelector("[data-workflow-replay]");
  const status = demo.querySelector("[data-workflow-status]");
  const progress = demo.querySelector("[data-workflow-progress]");
  const nav = demo.querySelector(".workflow-nav");
  const canvas = demo.querySelector(".workflow-canvas");
  const interval = Number(demo.dataset.interval) || 6200;

  let current = reducedMotion.matches ? frames.length - 1 : 0;
  let timer = null;
  let paused = reducedMotion.matches;
  let hovered = false;
  let visible = false;
  let remaining = interval;
  let startedAt = 0;

  demo.style.setProperty("--workflow-duration", `${interval}ms`);

  function isHeld() {
    return paused || hovered || !visible || reducedMotion.matches;
  }

  function syncPauseClass() {
    demo.classList.toggle("is-paused", paused || hovered);
  }

  function resetProgress() {
    demo.classList.remove("is-progressing");
    if (progress) {
      void progress.offsetWidth;
    }
    if (!paused && visible && !reducedMotion.matches) {
      demo.classList.add("is-progressing");
    }
    syncPauseClass();
  }

  function clearTimer(recordElapsed) {
    if (timer !== null) {
      if (recordElapsed && startedAt > 0) {
        remaining = Math.max(250, remaining - (performance.now() - startedAt));
      }
      window.clearTimeout(timer);
      timer = null;
      startedAt = 0;
    }
  }

  function schedule() {
    clearTimer(false);
    if (isHeld()) return;

    startedAt = performance.now();
    timer = window.setTimeout(() => {
      timer = null;
      startedAt = 0;
      show((current + 1) % frames.length);
    }, remaining);
  }

  function show(index) {
    current = (index + frames.length) % frames.length;
    remaining = interval;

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
    if (status) {
      const label = activeStep && activeStep.dataset ? activeStep.dataset.label : "";
      status.textContent = label
        ? `Step ${current + 1} of ${frames.length} · ${label}`
        : `Step ${current + 1} of ${frames.length}`;
    }
    if (nav && activeStep && window.matchMedia("(max-width: 680px)").matches) {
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
    if (!toggle) {
      syncPauseClass();
      return;
    }
    if (reducedMotion.matches) {
      toggle.textContent = "Manual";
      toggle.disabled = true;
      syncPauseClass();
      return;
    }
    toggle.textContent = paused ? "Play" : "Pause";
    syncPauseClass();
  }

  function setPaused(nextPaused) {
    const wasRunning = !isHeld();
    if (nextPaused && wasRunning) {
      clearTimer(true);
    } else {
      clearTimer(false);
    }
    paused = nextPaused;
    updateToggle();
    if (!paused && !demo.classList.contains("is-progressing")) {
      remaining = interval;
      resetProgress();
    }
    schedule();
  }

  steps.forEach((step, index) => {
    step.addEventListener("click", () => {
      setPaused(true);
      show(index);
    });
  });

  if (prevBtn) {
    prevBtn.addEventListener("click", () => {
      setPaused(true);
      show(current - 1);
    });
  }

  if (nextBtn) {
    nextBtn.addEventListener("click", () => {
      setPaused(true);
      show(current + 1);
    });
  }

  if (toggle) {
    toggle.addEventListener("click", () => {
      setPaused(!paused);
    });
  }

  if (replay) {
    replay.addEventListener("click", () => {
      paused = reducedMotion.matches;
      hovered = false;
      updateToggle();
      show(0);
    });
  }

  if (canvas) {
    canvas.addEventListener("mouseenter", () => {
      if (reducedMotion.matches) return;
      hovered = true;
      clearTimer(true);
      syncPauseClass();
    });

    canvas.addEventListener("mouseleave", () => {
      if (reducedMotion.matches) return;
      hovered = false;
      syncPauseClass();
      schedule();
    });
  }

  demo.addEventListener("keydown", (event) => {
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    if (event.key === "ArrowLeft") {
      event.preventDefault();
      setPaused(true);
      show(current - 1);
    } else if (event.key === "ArrowRight") {
      event.preventDefault();
      setPaused(true);
      show(current + 1);
    }
  });

  if (typeof IntersectionObserver !== "undefined") {
    const observer = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting;
        if (visible) {
          remaining = interval;
          resetProgress();
          schedule();
        } else {
          clearTimer(false);
          demo.classList.remove("is-progressing");
        }
      },
      { threshold: 0.35 }
    );
    observer.observe(demo);
  } else {
    visible = true;
  }

  updateToggle();
  show(current);
});
