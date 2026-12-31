# HORTON — Above the Cloud Line

An atmospheric parallax smooth-scrolling editorial web page journeying through misty highland peaks, sculpted tea terraces, and ancient cloud forests.

## Features

- **Smooth layered parallax engine**: GPU-composited `translate3d` and subtle scale transforms driven by a `requestAnimationFrame` scroll loop with smooth interpolation.
- **Reduced motion support**: Respects `prefers-reduced-motion: reduce` for both smooth scrolling and parallax/reveal animations.
- **Topographic transect**: Scroll-linked SVG elevation contour path that traces your ascent and updates the active waypoint and header altitude readout.
- **Counter-moving field gallery**: Asymmetric three-column photography with subtle opposing scroll velocities on desktop.
- **Multi-layer twilight escarpment finale**: Four independent vector ridge silhouettes layered over a dawn-to-dusk gradient.
- **Static & zero-dependency**: Pure HTML, CSS, and vanilla JavaScript deployed cleanly on Vercel.

## Local Preview

```bash
python3 -m http.server 8080
```

Then open `http://localhost:8080` in your browser.
