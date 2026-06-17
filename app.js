/* =====================================================================
   PENNA // Pen Tool Trainer — app controller
   Onboarding → 5 modules → graduation. Builds lesson UI, grades traces.
   ===================================================================== */

/* anchor helpers ----------------------------------------------------- */
const A = (x, y) => ({ x, y, hIn: null, hOut: null });                 // corner
const S = (x, y, hx, hy) => ({                                          // smooth
  x, y, hOut: { x: x + hx, y: y + hy }, hIn: { x: x - hx, y: y - hy },
});
/* N-point star as corner anchors */
function star(cx, cy, outer, inner, pts) {
  const a = [], step = Math.PI / pts;
  for (let i = 0; i < pts * 2; i++) {
    const r = i % 2 ? inner : outer, ang = -Math.PI / 2 + i * step;
    a.push(A(+(cx + Math.cos(ang) * r).toFixed(1), +(cy + Math.sin(ang) * r).toFixed(1)));
  }
  return a;
}

/* small SVG concept diagrams (blue ink on cream paper) --------------- */
const BL = "#1d1ae6", CR = "#f2efe3", DT = "#6c6a96";
const dia = (inner, caption) =>
  `<svg viewBox="0 0 320 132"><rect width="320" height="132" fill="${CR}"/>
   ${inner}
   <text x="160" y="122" fill="${DT}" font-family="'Space Mono',monospace" font-size="10.5" letter-spacing=".06em" text-anchor="middle">${caption}</text></svg>`;
const sq = (x, y, fill = CR) => `<rect x="${x - 6}" y="${y - 6}" width="12" height="12" fill="${fill}" stroke="${BL}" stroke-width="2.4"/>`;
const DIA = {
  corner: dia(`
    <path d="M60 92 L160 38 L260 92" fill="none" stroke="${BL}" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>
    ${sq(60, 92)}${sq(160, 38)}${sq(260, 92)}`, "anchors · straight segments"),
  curve: dia(`
    <line x1="160" y1="52" x2="160" y2="18" stroke="${BL}" stroke-width="1.4"/>
    <line x1="160" y1="52" x2="160" y2="86" stroke="${BL}" stroke-width="1.4"/>
    <circle cx="160" cy="18" r="4.5" fill="${CR}" stroke="${BL}" stroke-width="2"/>
    <circle cx="160" cy="86" r="4.5" fill="${CR}" stroke="${BL}" stroke-width="2"/>
    <path d="M48 92 C108 92 160 30 160 30 C160 30 212 92 272 92" fill="none" stroke="${BL}" stroke-width="2.6" stroke-linecap="round"/>
    ${sq(160, 52, BL)}`, "drag → handle bends the path"),
  mix: dia(`
    <path d="M70 98 L70 50 C70 22 250 22 250 50" fill="none" stroke="${BL}" stroke-width="2.6" stroke-linecap="round"/>
    <line x1="70" y1="50" x2="70" y2="22" stroke="${BL}" stroke-width="1.4"/>
    <circle cx="70" cy="22" r="4" fill="${CR}" stroke="${BL}" stroke-width="2"/>
    ${sq(70, 98)}${sq(70, 50, BL)}`, "corner (click) + smooth (drag)"),
  close: dia(`
    <circle cx="160" cy="60" r="38" fill="none" stroke="${BL}" stroke-width="2.6"/>
    ${sq(160, 22, BL)}${sq(198, 60)}${sq(160, 98)}${sq(122, 60)}`, "click first point to close"),
  serp: dia(`
    <path d="M40 66 C75 26 110 26 145 66 C180 106 215 106 250 66 C268 44 282 44 290 54" fill="none" stroke="${BL}" stroke-width="2.6" stroke-linecap="round"/>
    ${sq(40, 66, BL)}${sq(145, 66, BL)}${sq(250, 66, BL)}`, "chain smooth points into one flow"),
  teardrop: dia(`
    <path d="M160 24 C202 52 202 96 160 96 C118 96 118 52 160 24 Z" fill="none" stroke="${BL}" stroke-width="2.6"/>
    ${sq(160, 24)}${sq(160, 96, BL)}`, "sharp tip (corner) + round body"),
  starD: dia(`
    <path d="M160 22 L170.6 51.4 L201.8 52.4 L177.1 71.6 L185.9 101.6 L160 84 L134.1 101.6 L142.9 71.6 L118.2 52.4 L149.4 51.4 Z" fill="none" stroke="${BL}" stroke-width="2.2" stroke-linejoin="round"/>`,
    "ten corners · pure precision"),
  free: dia(`
    <path d="M62 92 C62 38 128 38 160 66 C192 94 254 38 256 70" fill="none" stroke="${BL}" stroke-width="2.6" stroke-linecap="round"/>`,
    "your canvas — no rules"),
};

/* ===================== LESSON DEFINITIONS ===================== */
const LESSONS = [
  {
    code: "01", id: "anchors", title: "The Anchor Point", tier: "foundation",
    subtitle: "Every vector path is a chain of points. Click to plant them; straight segments snap between.",
    file: "ridgeline.path", diagram: DIA.corner,
    target: { anchors: [A(70, 340), A(170, 160), A(280, 300), A(390, 150), A(520, 330)], closed: false },
    tol: 20, pass: 80,
    steps: [
      "Move over the canvas — the crosshair is your pen.",
      "<b>Click</b> once on each guide dot to drop an <b>anchor point</b>. Do <b>not</b> drag yet.",
      "Watch the blue line snap straight between points. Trace the whole ridgeline.",
    ],
  },
  {
    code: "02", id: "curves", title: "Curves & Handles", tier: "foundation",
    subtitle: "A curve is just an anchor with attitude. Click and drag to pull out direction handles that bend the path.",
    file: "hillcrest.path", diagram: DIA.curve,
    target: { anchors: [A(90, 330), S(300, 150, 120, 0), A(510, 330)], closed: false },
    tol: 22, pass: 78,
    steps: [
      "<b>Click</b> the left point to start with a corner.",
      "At the top dot, <b>click and drag sideways</b> — handles fan out and the path curves.",
      "Release, then <b>click</b> the right point to land the hill.",
    ],
  },
  {
    code: "03", id: "mix", title: "Corners Meet Curves", tier: "foundation",
    subtitle: "Real shapes blend straight runs with smooth bends. The skill is knowing when to click and when to drag.",
    file: "cane.path", diagram: DIA.mix,
    target: { anchors: [A(175, 370), S(175, 190, 0, -92), S(420, 190, 0, 92)], closed: false },
    tol: 24, pass: 76,
    steps: [
      "<b>Click</b> the bottom point — a clean corner.",
      "At the bend, <b>drag straight up</b>: the lower stroke stays straight, the top sets up the curve.",
      "At the end, <b>drag downward</b> so the path arcs over the top.",
    ],
  },
  {
    code: "04", id: "circle", title: "Close the Loop", tier: "foundation",
    subtitle: "The legendary four-point circle. Drag a handle at each compass point, then click your first anchor to close.",
    file: "orbit.path", diagram: DIA.close, requireClosed: true,
    target: { anchors: [S(300, 90, 72, 0), S(430, 220, 0, 72), S(300, 350, -72, 0), S(170, 220, 0, -72)], closed: true },
    tol: 22, pass: 74,
    steps: [
      "Top point: <b>drag right</b>. Right point: <b>drag down</b>. Always drag the way the curve travels.",
      "Bottom point: <b>drag left</b>. Left point: <b>drag up</b>.",
      "Hover the first anchor — it <b>fills in</b> — and <b>click to close</b> the loop.",
    ],
  },
  {
    code: "05", id: "serpentine", title: "The Serpentine", tier: "advanced",
    subtitle: "The pro move: chaining many smooth points so the curve flows without kinks. Keep every drag horizontal.",
    file: "serpentine.path", diagram: DIA.serp,
    target: { anchors: [S(90, 150, 47, 0), S(230, 290, 47, 0), S(370, 150, 47, 0), S(510, 290, 47, 0)], closed: false },
    tol: 22, pass: 78,
    steps: [
      "At every dot, <b>drag horizontally to the right</b> — same direction each time.",
      "Equal handle lengths keep the wave smooth and even.",
      "Four points, four drags, one continuous S-curve.",
    ],
  },
  {
    code: "06", id: "teardrop", title: "The Teardrop", tier: "advanced",
    subtitle: "A cusp: one sharp corner where two curves meet at a point. Click the tip, drag the body.",
    file: "teardrop.path", diagram: DIA.teardrop, requireClosed: true,
    target: { anchors: [A(300, 90), S(430, 230, 0, 70), S(300, 360, -70, 0), S(170, 230, 0, -70)], closed: true },
    tol: 24, pass: 74,
    steps: [
      "<b>Click</b> the top point — a sharp corner makes the tip.",
      "Drag the right, bottom, and left points to round the body (drag the way the curve travels).",
      "<b>Click the tip</b> again to close — the two curves pinch into a point.",
    ],
  },
  {
    code: "07", id: "star", title: "The Five-Star", tier: "advanced",
    subtitle: "Pure precision. Ten corner points, no handles — alternate outer tips and inner valleys, then close.",
    file: "star.path", diagram: DIA.starD, requireClosed: true,
    target: { anchors: star(300, 225, 150, 62, 5), closed: true },
    tol: 20, pass: 76,
    steps: [
      "<b>Click only</b> — no dragging. Start at the top tip.",
      "Alternate: an outer <b>point</b>, then an inner <b>valley</b>, all the way around.",
      "<b>Click the first tip</b> to close the star.",
    ],
  },
  {
    code: "08", id: "sandbox", title: "Free Canvas", tier: "sandbox", sandbox: true,
    subtitle: "No targets. No scoring. Click for corners, drag for curves, close loops. The pen is yours now.",
    file: "sandbox.path", diagram: DIA.free,
    steps: [
      "Mix everything you learned: corners, curves, closed shapes.",
      "Load a reference silhouette below to trace for fun, or draw freehand.",
      "When you're satisfied, graduate.",
    ],
    refs: {
      heart: "M 300 360 C 170 270 170 130 270 130 C 320 130 300 200 300 200 C 300 200 280 130 330 130 C 430 130 430 270 300 360 Z",
      wave: "M 60 220 C 130 90 200 90 270 220 C 340 350 410 350 480 220 C 520 150 550 150 560 200",
      star: "M 300 70 L 340 200 L 470 200 L 365 280 L 405 410 L 300 330 L 195 410 L 235 280 L 130 200 L 260 200 Z",
    },
  },
];

/* ===================== DAILY CHALLENGE ===================== */
/* a pool of figures; today's pick is deterministic from the date */
const CHALLENGE_POOL = [
  { name: "The Heart", anchors: [A(300, 175), S(440, 110, 60, 25), A(300, 385), S(160, 110, -60, 25)], closed: true, tol: 26 },
  { name: "The Five-Star", anchors: star(300, 225, 150, 62, 5), closed: true, tol: 18 },
  { name: "The Teardrop", anchors: [A(300, 90), S(430, 230, 0, 70), S(300, 360, -70, 0), S(170, 230, 0, -70)], closed: true, tol: 22 },
  { name: "The Serpentine", anchors: [S(90, 150, 47, 0), S(230, 290, 47, 0), S(370, 150, 47, 0), S(510, 290, 47, 0)], closed: false, tol: 20 },
  { name: "The Orbit", anchors: [S(300, 90, 72, 0), S(430, 220, 0, 72), S(300, 350, -72, 0), S(170, 220, 0, -72)], closed: true, tol: 18 },
  { name: "The Six-Star", anchors: star(300, 225, 150, 70, 6), closed: true, tol: 18 },
  { name: "The Lens", anchors: [S(140, 220, 0, -80), S(460, 220, 0, 80)], closed: true, tol: 22 },
  { name: "The Wave Run", anchors: [A(70, 300), S(190, 160, 50, 0), S(330, 300, 50, 0), S(470, 160, 50, 0), A(540, 300)], closed: false, tol: 22 },
];

const KEYS_HTML = `
  <span class="key"><kbd>Z</kbd> undo</span>
  <span class="key"><kbd>R</kbd> reset</span>
  <span class="key"><kbd>Enter</kbd> check</span>`;

/* ===================== STATE ===================== */
const state = { index: 0, unlocked: LESSONS.length - 1, scores: {}, screen: "onboarding", mode: "course", current: null };

/* ===================== DOM ===================== */
const $ = (id) => document.getElementById(id);
const els = {
  topbar: $("topbar"), stepper: $("stepper"), metaIndex: $("metaIndex"), progressBar: $("progressBar"),
  modulesIndex: $("modulesIndex"),
  briefIndex: $("briefIndex"), briefTitle: $("briefTitle"), briefSubtitle: $("briefSubtitle"),
  briefDiagram: $("briefDiagram"), briefSteps: $("briefSteps"), briefKeys: $("briefKeys"),
  canvasLabel: $("canvasLabel"), statAnchors: $("statAnchors"), statClosed: $("statClosed"),
  ghostPath: $("ghostPath"), ghostDots: $("ghostDots"),
  undoBtn: $("undoBtn"), resetBtn: $("resetBtn"), snapToggle: $("snapToggle"), ghostToggle: $("ghostToggle"),
  hintBtn: $("hintBtn"), checkBtn: $("checkBtn"), nextBtn: $("nextBtn"),
  result: $("result"), resultRing: $("resultRing"), resultPct: $("resultPct"),
  resultLabel: $("resultLabel"), resultMsg: $("resultMsg"),
  toast: $("toast"), finishScores: $("finishScores"),
  dailyBanner: $("dailyBanner"), dailyDate: $("dailyDate"), dailyName: $("dailyName"),
  dailyMeta: $("dailyMeta"), dailyStreak: $("dailyStreak"), dailyBtn: $("dailyBtn"), dailyBtnText: $("dailyBtnText"),
  homeBtn: $("homeBtn"), siteFooter: $("siteFooter"),
};

/* ===================== PERSISTENCE ===================== */
const STORE_KEY = "vector_pen_v1";
function loadStore() { try { return JSON.parse(localStorage.getItem(STORE_KEY)) || {}; } catch (_) { return {}; } }
function saveStore(s) { try { localStorage.setItem(STORE_KEY, JSON.stringify(s)); } catch (_) {} }
function persistScores() {
  const s = loadStore(); s.scores = state.scores; saveStore(s);
}

/* ===================== DAILY HELPERS ===================== */
function dayKey(offset = 0) {
  const d = new Date(); d.setDate(d.getDate() + offset);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}
function seedOf(str) { let h = 2166136261; for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
function pickDaily() {
  const key = dayKey();
  return { key, ...CHALLENGE_POOL[seedOf(key) % CHALLENGE_POOL.length] };
}
function dailyData() { return loadStore().daily || { lastDate: null, streak: 0, history: {} }; }
function displayStreak() {
  const d = dailyData();
  if (!d.lastDate) return 0;
  return (d.lastDate === dayKey(0) || d.lastDate === dayKey(-1)) ? d.streak : 0;
}
function completeDaily(key, score) {
  const store = loadStore();
  const d = store.daily || { lastDate: null, streak: 0, history: {} };
  d.history = d.history || {};
  if (d.history[key] == null) {                       // first clear today
    d.streak = (d.lastDate === dayKey(-1)) ? d.streak + 1 : 1;
    d.lastDate = key;
  }
  d.history[key] = Math.max(d.history[key] || 0, score);
  // keep storage tight: retain only the 60 most recent days
  const keys = Object.keys(d.history).sort();
  while (keys.length > 60) delete d.history[keys.shift()];
  store.daily = d; saveStore(store);
  return d;
}

/* ===================== PEN ENGINE ===================== */
const pen = new PenCanvas($("penCanvas"), {
  userPath: $("userPath"), draftPath: $("draftPath"),
  overlay: $("overlay"), cursorMarker: $("cursorMarker"),
}, { onChange: onPenChange });

let activeRefShape = null;

function onPenChange({ anchors, closed }) {
  els.statAnchors.textContent = anchors.length;
  els.statClosed.textContent = closed ? "closed" : "open";
  els.statClosed.classList.toggle("is-closed", closed);
  updateGhostDots(anchors);
  hideResult();
}

/* ===================== SCREEN ROUTER ===================== */
function showScreen(name) {
  state.screen = name;
  document.querySelectorAll(".screen").forEach((s) => {
    s.classList.toggle("screen--active", s.dataset.screen === name);
  });
  els.topbar.hidden = name === "onboarding";
  els.siteFooter.hidden = name === "lesson";   // keep the workspace focused
  window.scrollTo({ top: 0, behavior: "smooth" });
}

/* return to the landing page (brand click) */
function goHome() {
  state.mode = "course";
  renderDailyBanner();
  buildModulesIndex();
  showScreen("onboarding");
}

/* ===================== ONBOARDING ===================== */
const GROUPS = [
  { key: "foundation", label: "Foundations", tag: "the core mechanics" },
  { key: "advanced", label: "Advanced", tag: "pro techniques" },
  { key: "sandbox", label: "Sandbox", tag: "free play" },
];

function buildModulesIndex() {
  els.modulesIndex.innerHTML = "";
  GROUPS.forEach((g) => {
    const items = LESSONS.map((L, i) => ({ L, i })).filter((x) => x.L.tier === g.key);
    if (!items.length) return;
    const group = document.createElement("div");
    group.innerHTML = `<div class="mod-group__head"><h2>${g.label}</h2><span class="tagline">${g.tag}</span></div>`;
    const strip = document.createElement("div");
    strip.className = "modules";
    strip.style.setProperty("--cols", items.length);
    items.forEach(({ L, i }) => {
      const best = state.scores[L.id];
      const right = best != null ? `<span class="best">★ ${best}%</span>` : "";
      const card = document.createElement("button");
      card.className = "mod-card";
      card.innerHTML = `<span class="num"><span>MODULE ${L.code}</span>${right}</span>
        <h3>${L.title}</h3><p>${L.subtitle}</p>`;
      card.addEventListener("click", () => startCourse(i));
      strip.appendChild(card);
    });
    group.appendChild(strip);
    els.modulesIndex.appendChild(group);
  });
}

function renderDailyBanner() {
  const c = pickDaily();
  const streak = displayStreak();
  const doneToday = (dailyData().history || {})[c.key] != null;
  els.dailyDate.textContent = c.key;
  els.dailyName.textContent = c.name;
  els.dailyStreak.textContent = streak;
  els.dailyBanner.classList.toggle("is-done", doneToday);
  if (doneToday) {
    els.dailyMeta.textContent = `Cleared today at ${dailyData().history[c.key]}% — come back tomorrow.`;
    els.dailyBtnText.textContent = "REPLAY";
  } else {
    els.dailyMeta.textContent = "One figure. One shot a day. Build your streak.";
    els.dailyBtnText.textContent = "START TODAY";
  }
}

function startCourse(i = 0) {
  state.mode = "course";
  showScreen("lesson");
  loadLesson(i);
}

function startDaily() {
  const c = pickDaily();
  state.mode = "daily";
  state.current = {
    code: "★", id: "daily-" + c.key, title: c.name, tier: "daily",
    subtitle: "Daily Challenge — one figure, one streak. Trace it as cleanly as you can.",
    file: `daily/${c.key}.path`, diagram: DIA.free,
    target: { anchors: c.anchors, closed: c.closed },
    tol: c.tol, pass: 78, requireClosed: c.closed, dailyKey: c.key,
    steps: [
      "Study the dashed guide, then trace it with the pen.",
      "Click for corners, drag for curves, close the loop if it's a solid shape.",
      "Beat the bar to extend your streak.",
    ],
  };
  showScreen("lesson");
  applyLesson(state.current);
  refreshStepper();
}

/* ===================== STEPPER ===================== */
function buildStepper() {
  els.stepper.innerHTML = "";
  LESSONS.forEach((L, i) => {
    const pip = document.createElement("button");
    pip.className = "step-pip";
    pip.title = L.title;
    pip.innerHTML = `<span class="pip-num">${L.code}</span>`;
    pip.addEventListener("click", () => startCourse(i));
    els.stepper.appendChild(pip);
  });
}

function refreshStepper() {
  const courseActive = state.mode === "course";
  [...els.stepper.children].forEach((pip, i) => {
    pip.classList.toggle("is-active", courseActive && i === state.index);
    pip.classList.toggle("is-done", state.scores[LESSONS[i].id] != null);
  });
  const done = LESSONS.filter((L) => state.scores[L.id] != null || L.sandbox).length;
  els.progressBar.style.width = `${(done / LESSONS.length) * 100}%`;
  els.metaIndex.textContent = state.mode === "daily"
    ? "[ DAILY ★ ]"
    : `[ ${String(state.index + 1).padStart(2, "0")} / ${String(LESSONS.length).padStart(2, "0")} ]`;
}

/* ===================== GHOST DOTS ===================== */
function renderGhostDots(L) {
  els.ghostDots.innerHTML = "";
  if (!L.target) return;
  L.target.anchors.forEach((a) => {
    const c = document.createElementNS(NS, "circle");
    c.setAttribute("cx", a.x); c.setAttribute("cy", a.y);
    c.setAttribute("r", 6); c.setAttribute("class", "ghost-dot");
    els.ghostDots.appendChild(c);
  });
}

function updateGhostDots(anchors) {
  const dots = els.ghostDots.children;
  for (let i = 0; i < dots.length; i++) {
    const cx = +dots[i].getAttribute("cx"), cy = +dots[i].getAttribute("cy");
    const hit = anchors.some((a) => (a.x - cx) ** 2 + (a.y - cy) ** 2 <= 18 * 18);
    dots[i].classList.toggle("is-hit", hit);
  }
}

/* ===================== LOAD LESSON ===================== */
function loadLesson(i) {
  state.mode = "course";
  state.index = i;
  if (i > state.unlocked) state.unlocked = i;
  state.current = LESSONS[i];
  applyLesson(state.current);
  refreshStepper();
}

/* renders any lesson-like object (course module OR daily challenge) */
function applyLesson(L) {
  const daily = state.mode === "daily";
  els.briefIndex.textContent = daily ? "[ DAILY ★ ]" : `[ ${L.code} ]`;
  els.briefTitle.textContent = L.title;
  els.briefSubtitle.textContent = L.subtitle;
  els.briefDiagram.innerHTML = L.diagram;
  els.canvasLabel.textContent = `// ${L.file}`;

  els.briefSteps.innerHTML = L.steps.map((t, n) =>
    `<div class="bstep"><span class="bstep__n">${n + 1}</span><span class="bstep__t">${t}</span></div>`
  ).join("");
  els.briefKeys.innerHTML = KEYS_HTML;

  // ghost / target
  activeRefShape = null;
  els.ghostPath.setAttribute("d", L.target ? pen.buildD(L.target.anchors, L.target.closed) : "");
  els.ghostPath.classList.toggle("is-hidden", !els.ghostToggle.checked);
  els.ghostPath.classList.remove("is-hint");
  renderGhostDots(L);

  pen.reset();
  hideResult();

  // toolbar state per mode
  const sandbox = !!L.sandbox;
  els.hintBtn.style.display = sandbox ? "none" : "";
  els.checkBtn.hidden = sandbox;
  els.nextBtn.hidden = !sandbox;       // sandbox shows the finish button immediately
  if (sandbox) {
    els.nextBtn.textContent = "graduate →";
    buildRefButtons(L);
  } else {
    els.nextBtn.textContent = daily ? "back to menu →" : "next module →";
    clearRefButtons();
  }
}

/* sandbox reference shapes ------------------------------------------- */
function buildRefButtons(L) {
  clearRefButtons();
  if (!L.refs) return;
  const wrap = document.createElement("div");
  wrap.className = "tool-group";
  wrap.id = "refButtons";
  wrap.innerHTML = `<span class="key" style="margin-right:4px">trace:</span>`;
  Object.entries(L.refs).forEach(([name, d]) => {
    const b = document.createElement("button");
    b.className = "btn btn--ghost";
    b.textContent = name;
    b.addEventListener("click", () => {
      const on = activeRefShape !== name;
      activeRefShape = on ? name : null;
      els.ghostPath.setAttribute("d", on ? d : "");
      els.ghostPath.classList.toggle("is-hidden", !on);
      els.ghostDots.innerHTML = "";
      [...wrap.querySelectorAll(".btn")].forEach((x) => x.classList.toggle("is-on", x === b && on));
    });
    wrap.appendChild(b);
  });
  document.querySelector(".toolbar").insertBefore(wrap, document.querySelector(".tool-group--right"));
}
function clearRefButtons() {
  const ex = document.getElementById("refButtons");
  if (ex) ex.remove();
}

/* ===================== CHECK / GRADE ===================== */
function checkTrace() {
  const L = state.current;
  if (!L || !L.target) return;
  if (pen.anchors.length < 2) {
    toast("Draw the path first — drop at least two anchors.", "err");
    return;
  }
  if (L.requireClosed && !pen.closed) {
    toast("Almost — click your first anchor to close the loop.", "err");
    return;
  }
  const { score, coverage, precision } = PenCanvas.scoreAnchors(
    pen.anchors, pen.closed, L.target.anchors, L.target.closed, L.tol
  );
  const passed = score >= L.pass && coverage >= 0.74;

  showResult(score, passed,
    passed ? "Locked in. That's a clean trace." :
    coverage < 0.6 ? "You missed parts of the guide — trace the whole shape." :
    precision < 0.6 ? "Some strokes wandered off. Hug the guide more tightly." :
    "So close. Nudge your points and try once more.");

  if (!passed) { toast(`${score}% — not yet. Keep refining.`, "err"); return; }

  els.checkBtn.hidden = true;
  els.nextBtn.hidden = false;

  if (state.mode === "daily") {
    const d = completeDaily(L.dailyKey, score);
    els.nextBtn.textContent = "back to menu →";
    toast(`Daily cleared · ${score}% · ${d.streak}-day streak ★`, "ok");
  } else {
    state.scores[L.id] = Math.max(state.scores[L.id] || 0, score);
    persistScores();
    state.unlocked = Math.max(state.unlocked, state.index + 1);
    els.nextBtn.textContent = state.index >= LESSONS.length - 2 ? "final module →" : "next module →";
    toast(`Module ${L.code} cleared · ${score}% accuracy`, "ok");
    refreshStepper();
  }
}

function gotoNext() {
  if (state.mode === "daily") { goHome(); return; }
  const next = state.index + 1;
  if (next >= LESSONS.length) { finishCourse(); return; }
  loadLesson(next);
}

function finishCourse() {
  persistScores();
  buildModulesIndex();
  els.finishScores.innerHTML = LESSONS.map((L) => {
    const sc = L.sandbox ? "✓" : (state.scores[L.id] != null ? state.scores[L.id] + "%" : "—");
    return `<div class="score-card"><div class="sc-mod">${L.code} · ${L.title}</div><div class="sc-pct">${sc}</div></div>`;
  }).join("");
  showScreen("finish");
}

/* ===================== RESULT RING / TOAST ===================== */
function showResult(score, passed, msg) {
  els.result.hidden = false;
  els.result.classList.toggle("is-pass", passed);
  els.resultRing.style.setProperty("--ring", score + "%");
  els.resultPct.textContent = score + "%";
  els.resultLabel.textContent = passed ? "// cleared" : "// accuracy";
  els.resultMsg.textContent = msg;
}
function hideResult() { els.result.hidden = true; }

let toastTimer;
function toast(msg, type = "") {
  clearTimeout(toastTimer);
  els.toast.className = "toast";
  els.toast.hidden = false;
  const ic = type === "ok" ? "✦" : type === "err" ? "⚠" : "›";
  els.toast.innerHTML = `<span class="t-ic">${ic}</span><span>${msg}</span>`;
  requestAnimationFrame(() => els.toast.classList.add("is-show", type ? `is-${type}` : ""));
  toastTimer = setTimeout(() => els.toast.classList.remove("is-show"), 2600);
}

/* ===================== HINT ===================== */
let hintTimer;
function flashHint() {
  const L = state.current;
  if (!L || !L.target) return;
  els.ghostToggle.checked = true;
  els.ghostPath.classList.remove("is-hidden");
  els.ghostPath.classList.add("is-hint");
  clearTimeout(hintTimer);
  hintTimer = setTimeout(() => els.ghostPath.classList.remove("is-hint"), 1300);
  toast("Trace the highlighted guide, point by point.", "");
}

/* ===================== EVENTS ===================== */
$("beginBtn").addEventListener("click", () => startCourse(0));
els.dailyBtn.addEventListener("click", startDaily);
els.homeBtn.addEventListener("click", goHome);
$("restartBtn").addEventListener("click", () => { startCourse(0); });
els.undoBtn.addEventListener("click", () => pen.undo());
els.resetBtn.addEventListener("click", () => pen.reset());
els.snapToggle.addEventListener("change", (e) => pen.setSnap(e.target.checked));
els.ghostToggle.addEventListener("change", (e) => {
  els.ghostPath.classList.toggle("is-hidden", !e.target.checked);
});
els.hintBtn.addEventListener("click", flashHint);
els.checkBtn.addEventListener("click", checkTrace);
els.nextBtn.addEventListener("click", gotoNext);
els.result.addEventListener("click", hideResult);   // tap the veil to return to the canvas

document.addEventListener("keydown", (e) => {
  if (state.screen !== "lesson") return;
  const tag = (e.target.tagName || "").toLowerCase();
  if (tag === "input" || tag === "textarea") return;
  if (e.key === "z" || e.key === "Z" || e.key === "Backspace") { e.preventDefault(); pen.undo(); }
  else if (e.key === "r" || e.key === "R") { pen.reset(); }
  else if (e.key === "Enter") {
    e.preventDefault();
    if (!els.nextBtn.hidden) gotoNext();
    else if (!els.checkBtn.hidden) checkTrace();
  }
});

/* ===================== HERO ENGRAVING ===================== */
function buildHeroArt() {
  const svg = document.getElementById("heroArt");
  if (!svg) return;
  const cx = 200, cy = 200;
  const mk = (tag, attrs) => {
    const el = document.createElementNS(NS, tag);
    for (const k in attrs) el.setAttribute(k, attrs[k]);
    return el;
  };

  // radiating engraved rays
  const rays = mk("g", { class: "rays" });
  const N = 120;
  for (let i = 0; i < N; i++) {
    const ang = (i / N) * Math.PI * 2;
    const r0 = 60;
    const r1 = 150 + (i % 4 === 0 ? 48 : i % 2 ? 16 : 32);
    rays.appendChild(mk("line", {
      x1: (cx + Math.cos(ang) * r0).toFixed(1), y1: (cy + Math.sin(ang) * r0).toFixed(1),
      x2: (cx + Math.cos(ang) * r1).toFixed(1), y2: (cy + Math.sin(ang) * r1).toFixed(1),
    }));
  }
  svg.appendChild(rays);

  // dotted concentric rings (halftone feel)
  [72, 100, 132].forEach((r) =>
    svg.appendChild(mk("circle", { cx, cy, r, class: "ring-dot" })));

  // central pen-nib diamond
  svg.appendChild(mk("path", { class: "nib", d: "M200 150 L236 200 L200 250 L164 200 Z" }));
  svg.appendChild(mk("circle", { cx, cy, r: 6, class: "nib-eye" }));

  // a vector bezier drawn across the emblem, with anchors + handles
  svg.appendChild(mk("path", { class: "emblem-path", d: "M120 280 C120 180 280 220 280 120" }));
  [[120, 280], [280, 120]].forEach(([x, y]) =>
    svg.appendChild(mk("rect", { x: x - 6, y: y - 6, width: 12, height: 12, class: "emblem-anchor" })));
  [[120, 200], [280, 200]].forEach(([x, y]) => {
    svg.appendChild(mk("line", { x1: x, y1: 280 - (x === 120 ? 80 : -80), x2: x, y2: y, class: "emblem-handle" }));
    svg.appendChild(mk("circle", { cx: x, cy: y, r: 4.5, class: "emblem-dot" }));
  });
}

/* ===================== ANIMATED FAVICON ===================== */
/* a little vector pen-curve drawing itself, in the brand colors */
function startFavicon() {
  const link = document.getElementById("favicon");
  if (!link) return;
  const cv = document.createElement("canvas");
  cv.width = cv.height = 64;
  const g = cv.getContext("2d");
  if (!g) return;
  const BLUE = "#1d1ae6", CREAM = "#f2efe3";
  let off = 0;
  function frame() {
    if (document.hidden) return;                       // idle when tab is hidden
    g.clearRect(0, 0, 64, 64);
    g.fillStyle = BLUE; g.fillRect(0, 0, 64, 64);
    g.strokeStyle = "rgba(242,239,227,.6)"; g.lineWidth = 2;          // handles
    g.beginPath(); g.moveTo(15, 46); g.lineTo(15, 22); g.stroke();
    g.beginPath(); g.moveTo(49, 18); g.lineTo(49, 42); g.stroke();
    g.strokeStyle = CREAM; g.lineWidth = 5; g.lineCap = "round";       // marching-ants curve
    g.setLineDash([7, 6]); g.lineDashOffset = off;
    g.beginPath(); g.moveTo(15, 46); g.bezierCurveTo(15, 22, 49, 42, 49, 18); g.stroke();
    g.setLineDash([]);
    g.fillStyle = CREAM; g.fillRect(10, 41, 10, 10); g.fillRect(44, 13, 10, 10); // anchors
    g.fillStyle = BLUE; g.strokeStyle = CREAM; g.lineWidth = 2;        // handle dots
    [[15, 22], [49, 42]].forEach(([x, y]) => { g.beginPath(); g.arc(x, y, 3, 0, Math.PI * 2); g.fill(); g.stroke(); });
    off -= 1;
    try { link.href = cv.toDataURL("image/png"); } catch (_) {}
  }
  frame();
  setInterval(frame, 90);
}

/* ===================== INIT ===================== */
(function init() {
  const store = loadStore();
  state.scores = store.scores || {};
  buildHeroArt();
  buildModulesIndex();
  buildStepper();
  renderDailyBanner();
  startFavicon();
})();
