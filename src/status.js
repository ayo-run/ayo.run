import "@ayo-run/status-indicator";

// Uptime Kuma's badge endpoint is the only one that sends CORS headers, and it
// only answers for monitors that are on the public status page.
const BADGE_URL = (id) =>
  `https://up.ayo.run/api/badge/${encodeURIComponent(id)}/status` +
  "?upLabel=up&downLabel=down&pendingLabel=pending&maintenanceLabel=maintenance";
const STATUS = {
  up: "positive",
  down: "negative",
  pending: "intermediary",
  maintenance: "active",
};
const TIMEOUT_MS = 5_000;
const REFRESH_MS = 5 * 60_000; // same cadence as Kuma's own status page
const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)");

async function fetchState(id) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  try {
    const res = await fetch(BADGE_URL(id), { signal: controller.signal });
    if (!res.ok) return "unknown";
    const svg = await res.text();
    return svg.match(/>(up|down|pending|maintenance)<\/text>/)?.[1] ?? "unknown";
  } catch {
    return "unknown";
  } finally {
    clearTimeout(timer);
  }
}

// Up gets a subtle heartbeat, down keeps its alarm; neither under reduced motion.
const PULSE = new Set(["up", "down"]);

function setPulse(el) {
  el.toggleAttribute("pulse", PULSE.has(el.dataset.state) && !reduceMotion.matches);
}

function render(el, state) {
  const text = `Status: ${state}`;
  if (STATUS[state]) el.setAttribute("status", STATUS[state]);
  else el.removeAttribute("status");
  el.dataset.state = state;
  setPulse(el);
  el.title = text;
  el.querySelector(".visually-hidden").textContent = text;
}

async function refresh() {
  const indicators = document.querySelectorAll("status-indicator[data-monitor]");
  await Promise.all(
    [...indicators].map(async (el) => render(el, await fetchState(el.dataset.monitor))),
  );
}

refresh();
setInterval(refresh, REFRESH_MS);
reduceMotion.addEventListener("change", () =>
  document.querySelectorAll("status-indicator[data-state]").forEach(setPulse),
);
