(() => {
  "use strict";

  const outsideAsiaContent = document.querySelectorAll("[data-outside-asia]");
  const insideAsiaContent = document.querySelectorAll("[data-in-asia]");
  if (!outsideAsiaContent.length && !insideAsiaContent.length) {
    return;
  }

  // Includes XK, used by GeoIP providers for Kosovo.
  const countryCodes = new Set(`
    AD AE AF AG AI AL AM AO AQ AR AS AT AU AW AX AZ BA BB BD BE BF BG BH BI BJ BL BM BN BO BQ
    BR BS BT BV BW BY BZ CA CC CD CF CG CH CI CK CL CM CN CO CR CU CV CW CX CY CZ DE DJ DK DM
    DO DZ EC EE EG EH ER ES ET FI FJ FK FM FO FR GA GB GD GE GF GG GH GI GL GM GN GP GQ GR GS
    GT GU GW GY HK HM HN HR HT HU ID IE IL IM IN IO IQ IR IS IT JE JM JO JP KE KG KH KI KM KN
    KP KR KW KY KZ LA LB LC LI LK LR LS LT LU LV LY MA MC MD ME MF MG MH MK ML MM MN MO MP MQ
    MR MS MT MU MV MW MX MY MZ NA NC NE NF NG NI NL NO NP NR NU NZ OM PA PE PF PG PH PK PL PM
    PN PR PS PT PW PY QA RE RO RS RU RW SA SB SC SD SE SG SH SI SJ SK SL SM SN SO SR SS ST SV
    SX SY SZ TC TD TF TG TH TJ TK TL TM TN TO TR TT TV TW TZ UA UG UM US UY UZ VA VC VE VG VI
    VN VU WF WS XK YE YT ZA ZM ZW
  `.trim().split(/\s+/));
  // Also group transcontinental countries and Asian Indian Ocean territories.
  const asiaCountries = new Set(`
    AE AF AM AZ BD BH BN BT CC CN CX CY EG GE HK ID IL IN IO IQ IR JO JP KG KH KP KR KW KZ LA
    LB LK MM MN MO MV MY NP OM PH PK PS QA RU SA SG SY TH TJ TL TM TR TW UZ VN YE
  `.trim().split(/\s+/));

  function showAudience(isAsia) {
    outsideAsiaContent.forEach((element) => {
      element.hidden = isAsia;
    });
    insideAsiaContent.forEach((element) => {
      element.hidden = !isAsia;
    });
  }

  function revealForCountry(countryCode) {
    if (!countryCodes.has(countryCode)) {
      throw new Error("Country lookup returned an unknown country code.");
    }
    showAudience(asiaCountries.has(countryCode));
  }

  if (!window.fetch || !window.AbortController) {
    console.warn("Country lookup is unavailable; showing default international links.");
    showAudience(false);
    return;
  }

  const controller = new AbortController();
  const timeout = window.setTimeout(() => controller.abort(), 3500);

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
      console.warn("Country lookup failed; showing default international links.", error);
      showAudience(false);
    })
    .finally(() => {
      window.clearTimeout(timeout);
    });
})();
