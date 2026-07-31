/* Cambio site behaviour
   ---------------------------------------------------------------------------
   One idea drives the page: direction. Flipping it repaints the theme and
   re-renders every number, the same way the app does when you change your
   primary currency.
   RATE is a sample used for illustration only — edit it here.
--------------------------------------------------------------------------- */

const RATE = 17.48;              // 1 USD in MXN
const RATE_ASOF = "July 2026";   // shown next to the sample rate

const QUICK = {
  usd: [10, 50, 100, 1000],
  mxn: [10, 20, 100, 1000],
};

const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const fmt = (n, max = 2) =>
  n.toLocaleString("en-US", { minimumFractionDigits: 0, maximumFractionDigits: max });

const convert = (amount, dir) => (dir === "usd" ? amount * RATE : amount / RATE);

const sym = (dir) => (dir === "usd" ? "$" : "MX$");
const symOut = (dir) => (dir === "usd" ? "MX$" : "$");

/* ------------------------------------------------------------------ flip */
function setDirection(dir) {
  document.documentElement.dataset.dir = dir;

  document.querySelectorAll("[data-flip]").forEach((btn) => {
    btn.setAttribute("aria-pressed", String(btn.dataset.flip === dir));
  });

  // Hero readout
  const label = document.querySelector("[data-readout-label]");
  const value = document.querySelector("[data-readout-value]");
  if (label && value) {
    label.textContent = dir === "usd" ? "1 US dollar buys" : "1 Mexican peso buys";
    const n = dir === "usd" ? RATE : 1 / RATE;
    countTo(value, n, dir === "usd" ? 2 : 4, dir === "usd" ? "MXN" : "USD");
  }

  // Quick-amount pills and ticker
  renderQuick(dir);
  renderTicker(dir);

  // Floating widget chip
  const chip = document.querySelector("[data-chip-value]");
  if (chip) {
    const base = dir === "usd" ? 100 : 1000;
    chip.textContent = `${sym(dir)}${fmt(base)} → ${symOut(dir)}${fmt(convert(base, dir), dir === "usd" ? 0 : 2)}`;
  }

  // Hero device screenshot follows the app's own theme change
  document.querySelectorAll("[data-screen]").forEach((img) => {
    img.classList.toggle("is-live", img.dataset.screen === dir);
  });

  try { localStorage.setItem("cambio-dir", dir); } catch (e) { /* private mode */ }
}

/* Small count-up so the flip reads as a live recalculation, not a swap. */
function countTo(el, target, decimals, unit) {
  const write = (v) =>
    (el.innerHTML = `${v.toLocaleString("en-US", {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals,
    })}<span>${unit}</span>`);

  if (reduceMotion) return write(target);

  const from = parseFloat((el.textContent || "0").replace(/[^0-9.]/g, "")) || 0;
  const t0 = performance.now();
  const dur = 520;
  const step = (t) => {
    const p = Math.min(1, (t - t0) / dur);
    const eased = 1 - Math.pow(1 - p, 3);
    write(from + (target - from) * eased);
    if (p < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}

/* --------------------------------------------------------------- renders */
function renderQuick(dir) {
  const grid = document.querySelector("[data-quick]");
  if (!grid) return;
  grid.innerHTML = QUICK[dir]
    .map((a) => {
      const out = convert(a, dir);
      return `<div class="pill"><b>${sym(dir)}${fmt(a, 0)}</b>
        <span><span class="arw">→</span> ${symOut(dir)}${fmt(out, out < 10 ? 2 : 0)}</span></div>`;
    })
    .join("");
}

function renderTicker(dir) {
  const track = document.querySelector("[data-ticker]");
  if (!track) return;
  const amounts = dir === "usd" ? [5, 20, 50, 100, 250, 500, 1000, 2500] : [20, 50, 100, 500, 1000, 2000, 5000, 10000];
  const items = amounts
    .map((a) => {
      const out = convert(a, dir);
      return `<span class="tick"><b>${sym(dir)}${fmt(a, 0)}</b><span class="arw">→</span><b>${symOut(dir)}${fmt(out, out < 10 ? 2 : 0)}</b></span>`;
    })
    .join("");
  track.innerHTML = items + items; // duplicated for a seamless loop
}

/* ---------------------------------------------------------------- reveal */
function initReveal() {
  const items = document.querySelectorAll(".reveal");
  if (!items.length) return;
  if (reduceMotion || !("IntersectionObserver" in window)) {
    items.forEach((el) => el.classList.add("is-in"));
    return;
  }
  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) {
          e.target.classList.add("is-in");
          io.unobserve(e.target);
        }
      });
    },
    { rootMargin: "0px 0px -12% 0px" }
  );
  items.forEach((el) => io.observe(el));
}

/* ------------------------------------------------------------ boot */
document.addEventListener("DOMContentLoaded", () => {
  /* Apple's badge artwork isn't redistributable, so it ships empty. Until
     assets/app-store-badge.svg exists, fall back to a plain text button
     rather than showing a broken image. */
  const badgeFallback = (img) => {
    const link = img.closest("[data-appstore]");
    if (!link) return;
    link.classList.add("btn", "btn-primary");
    link.textContent = "Download on the App Store";
  };
  document.querySelectorAll("[data-appstore] img").forEach((img) => {
    if (img.complete && img.naturalWidth === 0) badgeFallback(img);
    else img.addEventListener("error", () => badgeFallback(img));
  });

  document.querySelectorAll("[data-flip]").forEach((btn) => {
    btn.addEventListener("click", () => setDirection(btn.dataset.flip));
  });

  document.querySelectorAll("[data-rate-asof]").forEach((el) => {
    el.textContent = RATE_ASOF;
  });
  document.querySelectorAll("[data-rate-value]").forEach((el) => {
    el.textContent = RATE.toFixed(2);
  });

  let saved = null;
  try { saved = localStorage.getItem("cambio-dir"); } catch (e) { /* private mode */ }
  setDirection(saved === "mxn" ? "mxn" : "usd");

  initReveal();

  // Pause demo videos that aren't on screen
  const vids = document.querySelectorAll("video[data-lazy]");
  if (vids.length && "IntersectionObserver" in window) {
    const vo = new IntersectionObserver(
      (entries) => entries.forEach((e) => (e.isIntersecting ? e.target.play().catch(() => {}) : e.target.pause())),
      { threshold: 0.35 }
    );
    vids.forEach((v) => vo.observe(v));
  }
});
