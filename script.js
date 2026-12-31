(() => {
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const header = document.getElementById("siteHeader");
  const progressBar = document.getElementById("scrollProgressBar");
  const altitudeReadout = document.getElementById("altitudeReadout");
  const activeStationLabel = document.getElementById("activeStationLabel");
  const contourProgress = document.getElementById("contourProgress");

  const parallaxLayers = Array.from(document.querySelectorAll(".parallax-layer"));
  const parallaxColumns = Array.from(document.querySelectorAll(".parallax-column"));
  const revealItems = Array.from(document.querySelectorAll(".reveal"));
  const navLinks = Array.from(document.querySelectorAll(".nav-link"));
  const stations = Array.from(document.querySelectorAll(".station"));
  const sections = Array.from(document.querySelectorAll("section[data-altitude]"));

  // Prepare SVG contour stroke animation
  let contourLength = 0;
  if (contourProgress && typeof contourProgress.getTotalLength === "function") {
    contourLength = contourProgress.getTotalLength();
    contourProgress.style.strokeDasharray = `${contourLength}`;
    contourProgress.style.strokeDashoffset = `${contourLength}`;
  }

  // Reveal-on-scroll observer
  if ("IntersectionObserver" in window && !prefersReducedMotion) {
    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      {
        threshold: 0.14,
        rootMargin: "0px 0px -40px 0px",
      }
    );

    revealItems.forEach((el, idx) => {
      const delay = (idx % 4) * 70;
      el.style.transitionDelay = `${delay}ms`;
      revealObserver.observe(el);
    });
  } else {
    revealItems.forEach((el) => el.classList.add("is-visible"));
  }

  // Track active section for header nav, altitude readout & elevation stations
  const updateActiveSection = () => {
    const pivot = window.scrollY + window.innerHeight * 0.36;
    let activeId = "hero";
    let activeAlt = "2,100 M";

    for (const section of sections) {
      const top = section.offsetTop;
      const bottom = top + section.offsetHeight;
      if (pivot >= top && pivot < bottom) {
        if (section.id) activeId = section.id;
        if (section.dataset.altitude) activeAlt = section.dataset.altitude;
        break;
      }
    }

    if (altitudeReadout && altitudeReadout.textContent !== activeAlt) {
      altitudeReadout.textContent = activeAlt;
    }

    navLinks.forEach((link) => {
      const target = link.getAttribute("href")?.slice(1);
      link.classList.toggle("is-active", target === activeId);
    });

    stations.forEach((station) => {
      const target = station.getAttribute("href")?.slice(1);
      const isMatch = target === activeId;
      station.classList.toggle("is-active", isMatch);
      if (isMatch && activeStationLabel && station.dataset.station) {
        activeStationLabel.textContent = `Station: ${station.dataset.station}`;
      }
    });
  };

  // Smooth interpolated parallax loop using rAF
  let targetScrollY = window.scrollY;
  let currentScrollY = window.scrollY;
  let ticking = false;

  const applyFrame = () => {
    const vh = window.innerHeight;
    const maxScroll = Math.max(1, document.documentElement.scrollHeight - vh);
    const rawProgress = Math.min(1, Math.max(0, targetScrollY / maxScroll));

    // Smooth lerp for silky parallax glide
    currentScrollY += (targetScrollY - currentScrollY) * 0.14;
    if (Math.abs(targetScrollY - currentScrollY) < 0.08) {
      currentScrollY = targetScrollY;
    }

    // Header surface & scroll progress bar
    if (header) {
      header.classList.toggle("is-scrolled", targetScrollY > 48);
    }

    if (progressBar) {
      progressBar.style.transform = `scaleX(${rawProgress.toFixed(4)})`;
    }

    if (contourLength > 0 && contourProgress) {
      const offset = contourLength * (1 - rawProgress);
      contourProgress.style.strokeDashoffset = `${offset.toFixed(2)}`;
    }

    if (!prefersReducedMotion) {
      // Layer parallax relative to its parent section's viewport position
      for (const layer of parallaxLayers) {
        const container = layer.closest("section") || layer.parentElement;
        if (!container) continue;

        const rect = container.getBoundingClientRect();
        // Skip off-screen layers with generous buffer
        if (rect.bottom < -vh * 0.5 || rect.top > vh * 1.5) continue;

        const speed = parseFloat(layer.dataset.speed || "0");
        const scaleFactor = parseFloat(layer.dataset.scale || "0");
        const shouldFade = layer.dataset.fade === "true";

        // Distance of container center from viewport center
        const centerOffset = rect.top + rect.height / 2 - vh / 2;
        const delta = Math.max(-vh * 1.2, Math.min(vh * 1.2, centerOffset));
        const translateY = -delta * speed;

        let transform = `translate3d(0, ${translateY.toFixed(2)}px, 0)`;

        if (scaleFactor > 0) {
          const norm = Math.min(1, Math.abs(delta) / vh);
          const scale = 1.06 + norm * scaleFactor;
          transform += ` scale(${scale.toFixed(4)})`;
        }

        layer.style.transform = transform;

        if (shouldFade) {
          const fadeStart = Math.min(1, Math.max(0, -rect.top / (vh * 0.72)));
          layer.style.opacity = `${(1 - fadeStart * 0.82).toFixed(3)}`;
        }
      }

      // Counter-moving gallery columns (desktop only)
      const isDesktop = window.innerWidth > 960;
      for (const col of parallaxColumns) {
        if (!isDesktop) {
          col.style.transform = "translate3d(0, 0, 0)";
          continue;
        }
        const rect = col.getBoundingClientRect();
        if (rect.bottom < -vh * 0.4 || rect.top > vh * 1.4) continue;
        const offsetSpeed = parseFloat(col.dataset.offsetSpeed || "0");
        const centerOffset = rect.top + rect.height / 2 - vh / 2;
        const y = centerOffset * offsetSpeed;
        col.style.transform = `translate3d(0, ${y.toFixed(2)}px, 0)`;
      }
    }

    updateActiveSection();

    if (Math.abs(targetScrollY - currentScrollY) > 0.08) {
      window.requestAnimationFrame(applyFrame);
    } else {
      ticking = false;
    }
  };

  const requestTick = () => {
    targetScrollY = window.scrollY;
    if (!ticking) {
      ticking = true;
      window.requestAnimationFrame(applyFrame);
    }
  };

  window.addEventListener("scroll", requestTick, { passive: true });
  window.addEventListener("resize", requestTick, { passive: true });

  // Initial paint
  applyFrame();
})();
