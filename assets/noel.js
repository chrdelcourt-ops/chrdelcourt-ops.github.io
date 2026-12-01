(() => {
  const monthInParis = new Intl.DateTimeFormat("fr-FR", {
    month: "numeric",
    timeZone: "Europe/Paris",
  }).format(new Date());
  if (Number(monthInParis) !== 12 || matchMedia("(prefers-reduced-motion: reduce)").matches) {
    return;
  }

  const hero = document.querySelector(".v54-home-hero");
  if (!hero) {
    return;
  }

  const snow = document.createElement("div");
  snow.className = "noel-neige";
  snow.setAttribute("aria-hidden", "true");
  snow.style.setProperty("--neige-trajet", (hero.clientHeight + 44) + "px");

  for (let index = 0; index < 23; index += 1) {
    const flake = document.createElement("span");
    const left = 5 + (index * 19) % 91;
    flake.className = "noel-flocon";
    flake.textContent = "\u2744\uFE0E";
    flake.style.setProperty("--neige-x", left + "%");
    flake.style.setProperty("--neige-taille", (12 + (index * 7) % 13) + "px");
    flake.style.setProperty("--neige-derive", ((index % 2 ? 1 : -1) * (12 + index % 20)) + "px");
    flake.style.setProperty("--neige-opacite", left < 27 || left > 73 ? "0.64" : "0.27");
    flake.style.setProperty("--neige-duree", (3600 + (index % 6) * 130) + "ms");
    flake.style.setProperty("--neige-delai", ((index % 6) * 85) + "ms");
    snow.append(flake);
  }

  hero.append(snow);
  window.setTimeout(() => snow.remove(), 4850);
})();
