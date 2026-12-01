(() => {
  const monthInParis = new Intl.DateTimeFormat("fr-FR", {
    month: "numeric",
    timeZone: "Europe/Paris",
  }).format(new Date());
  if (Number(monthInParis) !== 12 || window.top !== window.self ||
      matchMedia("(prefers-reduced-motion: reduce)").matches) {
    return;
  }

  const stylesheet = document.createElement("link");
  stylesheet.rel = "stylesheet";
  const scriptUrl = new URL(document.currentScript.src);
  const styleUrl = new URL("noel.css", scriptUrl);
  styleUrl.search = scriptUrl.search;
  stylesheet.href = styleUrl.href;
  stylesheet.addEventListener("load", mountSnow, { once: true });
  document.head.append(stylesheet);

  function mountSnow() {
    const preferenceKey = "marie-rivier.noel.masquer-flocons";
    const snow = document.createElement("div");
    snow.id = "noel-neige";
    snow.className = "noel-neige";
    snow.setAttribute("aria-hidden", "true");

    const sleigh = document.createElement("img");
    sleigh.className = "noel-traineau";
    sleigh.src = new URL("pere-noel-traineau.webp", styleUrl).href;
    sleigh.alt = "";
    sleigh.decoding = "async";
    snow.append(sleigh);

    for (let index = 0; index < 26; index += 1) {
      const flake = document.createElement("span");
      const duration = 9700 + (index % 9) * 950;
      flake.className = "noel-flocon";
      flake.textContent = "\u2744\uFE0E";
      flake.style.setProperty("--noel-x", (4 + (index * 19) % 93) + "%");
      flake.style.setProperty("--noel-taille", (9 + (index * 7) % 13) + "px");
      flake.style.setProperty("--noel-derive", (index % 2 ? 23 : -23) + "px");
      flake.style.setProperty("--noel-duree", duration + "ms");
      flake.style.setProperty("--noel-delai", -((index * 3119) % duration) + "ms");
      snow.append(flake);
    }

    const snowbank = document.createElement("div");
    snowbank.className = "noel-couche";
    snow.append(snowbank);

    const visitKey = "marie-rivier.noel.debut-visite";
    const pageOpenedAt = Date.now();
    let visitStartedAt = pageOpenedAt;
    try {
      const savedStart = Number(sessionStorage.getItem(visitKey));
      if (savedStart > 0 && savedStart <= pageOpenedAt) {
        visitStartedAt = savedStart;
      } else {
        sessionStorage.setItem(visitKey, String(pageOpenedAt));
      }
    } catch {
      // La couche de neige grandit pendant la visite de la page ouverte.
    }

    const toggle = document.createElement("button");
    toggle.type = "button";
    toggle.className = "noel-commande";
    toggle.setAttribute("aria-controls", snow.id);

    function setHidden(hidden) {
      if (!hidden) {
        const elapsed = Math.max(0, Date.now() - visitStartedAt);
        snow.style.setProperty("--noel-decalage-visite", -elapsed + "ms");
      }
      snow.hidden = hidden;
      toggle.textContent = hidden ? "Afficher les animations de Noël" : "Masquer les animations de Noël";
    }

    let initiallyHidden = false;
    try {
      initiallyHidden = localStorage.getItem(preferenceKey) === "1";
    } catch {
      // Le bouton reste utilisable lorsque le stockage est indisponible.
    }
    setHidden(initiallyHidden);

    toggle.addEventListener("click", () => {
      setHidden(!snow.hidden);
      try {
        localStorage.setItem(preferenceKey, snow.hidden ? "1" : "0");
      } catch {
        // Le choix s’applique à la page ouverte.
      }
    });
    window.addEventListener("storage", (event) => {
      if (event.key === preferenceKey) {
        setHidden(event.newValue === "1");
      }
    });

    const skipLink = document.querySelector(".skip-link");
    if (skipLink) {
      skipLink.after(toggle);
    } else {
      document.body.prepend(toggle);
    }
    document.body.append(snow);
  }
})();
