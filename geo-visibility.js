(() => {
  "use strict";

  const nonVietnamContent = document.querySelectorAll("[data-non-vietnam]");

  function revealForCountry(countryCode) {
    if (!/^[A-Z]{2}$/.test(countryCode) || countryCode === "VN") return;
    nonVietnamContent.forEach((element) => {
      element.hidden = false;
    });
  }

  if (!window.fetch || !window.AbortController) {
    console.warn("Country lookup is unavailable; Norway-specific content remains hidden.");
    return;
  }

  const controller = new AbortController();
  const timeout = window.setTimeout(() => controller.abort(), 2500);

  fetch("https://api.country.is/", {
    credentials: "omit",
    referrerPolicy: "no-referrer",
    signal: controller.signal,
  })
    .then((response) => {
      if (!response.ok) {
        throw new Error(`Country lookup returned HTTP ${response.status}.`);
      }
      return response.json();
    })
    .then((payload) => {
      if (!payload || typeof payload.country !== "string") {
        throw new Error("Country lookup returned an invalid response.");
      }
      revealForCountry(payload.country.trim().toUpperCase());
    })
    .catch((error) => {
      console.warn("Country lookup failed; Norway-specific content remains hidden.", error);
    })
    .finally(() => {
      window.clearTimeout(timeout);
    });
})();
