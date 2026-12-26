"use strict";

const about = document.querySelector("#about");
const works = document.querySelector("#works");
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

function showPage() {
  const showWorks = location.hash === "#works";
  about.hidden = showWorks;
  works.hidden = !showWorks;
  document.title = "Nanyi Jiang — " + (showWorks ? "Works" : "About");

  for (const link of document.querySelectorAll("nav a:not(.name)")) {
    if (link.hash === (showWorks ? "#works" : "#about")) {
      link.setAttribute("aria-current", "page");
    } else {
      link.removeAttribute("aria-current");
    }
  }
  window.scrollTo(0, 0);
}

function setupNews() {
  // Show the latest entries; the arrow reveals the rest.
  const older = Array.from(document.querySelectorAll(".news .entry")).slice(5);
  const more = document.querySelector(".more");
  if (!more || !older.length) return;

  function toggle(expanded) {
    for (const entry of older) entry.hidden = !expanded;
    more.setAttribute("aria-expanded", expanded);
    more.setAttribute("aria-label", expanded ? "Show fewer news" : "Show older news");
  }

  more.addEventListener("click", () => {
    toggle(more.getAttribute("aria-expanded") !== "true");
    more.scrollIntoView({ block: "nearest" });
  });
  toggle(false);
  more.hidden = false;
}

function setupStars() {
  const sky = document.querySelector(".sky");
  const paths = [
    "M25 2 Q23 23 4 27 Q23 25 26 48 Q26 28 47 24 Q26 24 25 2Z",
    "M24 3L26 46 M5 14L45 35 M6 37L43 11",
    "M24 2L29 19L47 17L33 29L39 46L25 35L9 45L15 28L2 17L20 19Z",
    "M25 2L24 46 M3 24L47 26 M11 9L37 40 M10 39L39 10",
  ];

  // Decorative stars: horizontal %, vertical %, width in pixels.
  const specks = [
    [7, 43, 15], [34, 10, 11], [67, 85, 17], [92, 45, 13],
    [31, 88, 12], [65, 15, 18], [9, 83, 9], [90, 10, 10],
  ];

  for (const [left, top, size] of specks) {
    const dot = document.createElement("div");
    dot.className = "speck";
    dot.style.cssText = `left: ${left}%; top: ${top}%; width: ${size}px`;
    sky.append(dot);
  }

  const stars = Array.from(sky.querySelectorAll("a, .speck"), (item, index) => {
    const isLink = item.matches("a");
    const path = paths[(index + (isLink ? 0 : 1)) % paths.length];
    item.insertAdjacentHTML("afterbegin", `
      <svg aria-hidden="true" viewBox="0 0 50 50">
        <path d="${path}"/>
        <path d="${path}" transform="rotate(4 25 25) translate(1 -0.6)" stroke-width=".9"/>
      </svg>`);
    return { item, angle: 0 };
  });

  let frame;
  function track(event) {
    if (reducedMotion.matches || about.hidden || event.pointerType === "touch") return;
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(() => {
      const bounds = stars.map(star => star.item.getBoundingClientRect());
      stars.forEach((star, index) => {
        const box = bounds[index];
        const dx = event.clientX - box.left - box.width / 2;
        const dy = event.clientY - box.top - box.height / 2;
        // Take the shortest turn across the -180 / 180 degree boundary.
        const delta = Math.atan2(dy, dx) * 180 / Math.PI - star.angle;
        star.angle += delta - 360 * Math.round(delta / 360);
        star.item.style.setProperty("--angle", star.angle + "deg");
      });
    });
  }

  window.addEventListener("pointermove", track);
}

function setupPortrait(image) {
  // Keep the static image if the canvas is unavailable or loaded via file://.
  const canvas = document.createElement("canvas");
  canvas.width = image.naturalWidth;
  canvas.height = image.naturalHeight;
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  if (!ctx) return;
  ctx.drawImage(image, 0, 0);

  let pixels;
  try {
    pixels = ctx.getImageData(0, 0, canvas.width, canvas.height);
  } catch (error) {
    if (error.name === "SecurityError") return;
    throw error;
  }

  // Turn the paper transparent while retaining soft graphite edges.
  const rgba = pixels.data;
  for (let i = 0; i < rgba.length; i += 4) {
    const shade = Math.min(rgba[i], rgba[i + 1], rgba[i + 2]);
    rgba[i] = rgba[i + 1] = rgba[i + 2] = 0;
    rgba[i + 3] *= (1 - shade / 255) * Math.max(0, Math.min(1, (238 - shade) / 22));
  }
  ctx.putImageData(pixels, 0, 0);

  const ink = document.createElement("canvas");
  ink.width = canvas.width;
  ink.height = canvas.height;
  ink.getContext("2d").drawImage(canvas, 0, 0);
  ctx.globalAlpha = .4;
  for (const [x, y] of [[0, 1], [0, -1], [1, 0], [-1, 0]]) {
    ctx.drawImage(ink, x, y);
  }
  ctx.globalAlpha = 1;
  canvas.id = image.id;
  canvas.setAttribute("role", "img");
  canvas.setAttribute("aria-label", image.alt);
  image.replaceWith(canvas);
  setupEyes(canvas, ctx);
}

function setupEyes(canvas, ctx) {
  // Coordinates are native pixels in portrait.png. Only repaint the eye region.
  const region = [555, 126, 186, 112];
  const original = ctx.getImageData(...region);
  const eyes = [[624, 187], [692, 157]].map(([x, y]) => {
    const dot = document.createElement("canvas");
    dot.width = dot.height = 24;
    dot.getContext("2d").drawImage(canvas, x - 12, y - 12, 24, 24, 0, 0, 24, 24);
    ctx.clearRect(x - 12, y - 12, 24, 24);
    return { dot, x, y };
  });
  const background = ctx.getImageData(...region);
  ctx.putImageData(original, region[0], region[1]);

  let x = 0, y = 0, targetX = 0, targetY = 0;
  let frame = 0, lastTime = 0;

  function render(time) {
    const dt = lastTime ? Math.min(50, time - lastTime) : 16;
    const blend = 1 - Math.exp(-dt / 85);
    x += (targetX - x) * blend;
    y += (targetY - y) * blend;
    if (Math.hypot(x - targetX, y - targetY) < .06) {
      x = targetX;
      y = targetY;
      frame = lastTime = 0;
    } else {
      lastTime = time;
      frame = requestAnimationFrame(render);
    }

    const resting = x === 0 && y === 0;
    ctx.putImageData(resting ? original : background, region[0], region[1]);
    if (!resting) {
      for (const eye of eyes) ctx.drawImage(eye.dot, eye.x - 12 + x, eye.y - 12 + y);
    }
  }

  function move(event) {
    if (reducedMotion.matches || about.hidden || event.pointerType === "touch") return;
    const box = canvas.getBoundingClientRect();
    if (!box.width) return;
    const dx = (event.clientX - box.left) / box.width - .525;
    const dy = (event.clientY - box.top) / box.height - .137;
    const distance = Math.hypot(dx, dy, .32);
    targetX = -9 + 26 * dx / distance;
    targetY = 9 + 15 * dy / distance - .36 * targetX;
    if (!frame) frame = requestAnimationFrame(render);
  }

  function reset() {
    targetX = targetY = 0;
    if (reducedMotion.matches) x = y = 0;
    if (!frame) frame = requestAnimationFrame(render);
  }

  window.addEventListener("pointermove", move);
  document.documentElement.addEventListener("pointerleave", reset);
  window.addEventListener("blur", reset);
  window.addEventListener("hashchange", reset);
  reducedMotion.addEventListener("change", reset);
}

showPage();
window.addEventListener("hashchange", showPage);
setupNews();
setupStars();

const portrait = document.querySelector("#portrait");
if (portrait.complete && portrait.naturalWidth) setupPortrait(portrait);
else portrait.addEventListener("load", () => setupPortrait(portrait), { once: true });
