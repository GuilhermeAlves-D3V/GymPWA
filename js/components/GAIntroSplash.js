/**
 * Self-contained GA octagonal emblem splash overlay shown once on initial load.
 */
export function mountGAIntroSplash({
  brandLabel = 'MYHOME',
  appName = 'GYM',
  durationMs = 1450
} = {}) {
  if (typeof document === 'undefined' || !document.body) {
    return;
  }

  const existing = document.querySelector('.ga-intro-overlay');
  if (existing) {
    existing.remove();
  }

  const overlay = document.createElement('div');
  overlay.className = 'ga-intro-overlay';
  overlay.setAttribute('role', 'status');
  overlay.setAttribute('aria-label', 'GA loading animation');

  overlay.innerHTML = `
    <div class="ga-intro-stage">
      <svg class="ga-intro-svg" viewBox="0 0 200 200" fill="none" aria-hidden="true">
        <polygon
          class="ga-intro-ring"
          pathLength="100"
          points="66,18 134,18 182,66 182,134 134,182 66,182 18,134 18,66"
          stroke-width="13"
          stroke-linejoin="miter"
        />
        <path
          class="ga-intro-g"
          pathLength="100"
          d="M 87 72 L 87 43 L 75 43 L 43 75 L 43 125 L 75 157 L 87 157 L 87 104 L 66 104"
          stroke-width="13"
          stroke-linecap="butt"
          stroke-linejoin="miter"
        />
        <path
          class="ga-intro-a"
          pathLength="100"
          d="M 113 164 L 113 43 L 125 43 L 157 75 L 157 125 L 134 148"
          stroke-width="13"
          stroke-linecap="butt"
          stroke-linejoin="miter"
        />
        <line
          class="ga-intro-a-bar"
          pathLength="100"
          x1="113"
          y1="104"
          x2="157"
          y2="104"
          stroke-width="13"
          stroke-linecap="butt"
        />
      </svg>

      <div class="ga-intro-caption">
        <span class="ga-intro-accent">${brandLabel}</span>
        ${appName ? `<span>·</span><span>${appName}</span>` : ''}
      </div>
    </div>
  `;

  document.body.appendChild(overlay);

  const reduced =
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const exitMs = reduced ? 160 : 380;
  const holdMs = reduced ? 260 : Math.max(400, durationMs - exitMs);

  let exiting = false;
  const timers = [];

  function cleanup() {
    for (const id of timers) {
      window.clearTimeout(id);
    }
    timers.length = 0;
    window.removeEventListener('keydown', onKeyDown);
    overlay.remove();
  }

  function dismiss() {
    if (exiting) return;
    exiting = true;
    for (const id of timers) {
      window.clearTimeout(id);
    }
    timers.length = 0;
    overlay.classList.add('is-exiting');
    timers.push(window.setTimeout(cleanup, 220));
  }

  function onKeyDown(event) {
    if (event.key === 'Escape') {
      dismiss();
    }
  }

  overlay.addEventListener('click', dismiss);
  window.addEventListener('keydown', onKeyDown);

  timers.push(
    window.setTimeout(() => {
      if (exiting) return;
      exiting = true;
      overlay.classList.add('is-exiting');
    }, holdMs)
  );

  timers.push(window.setTimeout(cleanup, holdMs + exitMs));
}
