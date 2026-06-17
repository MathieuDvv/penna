/* =====================================================================
   PenCanvas — a small but faithful vector pen-tool engine on SVG.

   Interaction model (mirrors Illustrator / Figma):
     • click            → corner anchor (no handles, straight segments)
     • click + drag     → smooth anchor with symmetric direction handles
     • click first point → close the path
   Plus: undo, reset, grid-snap, live rubber-band preview, and a static
   path-similarity scorer used to grade traces.
   ===================================================================== */

const NS = "http://www.w3.org/2000/svg";
const r1 = (n) => Math.round(n * 10) / 10;
const dist2 = (a, b) => {
  const dx = a.x - b.x, dy = a.y - b.y; return dx * dx + dy * dy;
};

class PenCanvas {
  constructor(svg, els, opts = {}) {
    this.svg = svg;
    this.userPath = els.userPath;
    this.draftPath = els.draftPath;
    this.overlay = els.overlay;
    this.cursor = els.cursorMarker;
    this.onChange = opts.onChange || (() => {});

    this.anchors = [];
    this.closed = false;
    this.current = null;     // anchor being placed during the current press
    this.isDown = false;
    this.didDrag = false;
    this.closing = false;
    this.downPt = null;
    this.hover = null;
    this.snap = false;
    this.locked = false;     // sandbox keeps false; set true to freeze a finished path

    this.CLOSE_R = 13;
    this.DRAG_T = 5;
    this.GRID = 20;
    this._raf = 0;

    this._bind();
  }

  /* ---------- public ---------- */
  setSnap(on) { this.snap = !!on; }

  reset() {
    this.anchors = [];
    this.closed = false;
    this.current = null;
    this.isDown = false;
    this.didDrag = false;
    this.closing = false;
    this.locked = false;
    this._emit();
    this._render();
  }

  undo() {
    if (this.closed) { this.closed = false; }
    else if (this.anchors.length) { this.anchors.pop(); }
    this.current = null;
    this._emit();
    this._render();
  }

  getUserD() {
    return this.buildD(this.anchors, this.closed);
  }

  /* build an SVG path "d" from a list of anchors */
  buildD(list, closed) {
    if (!list.length) return "";
    const seg = (p, q) => {
      if (!p.hOut && !q.hIn) return ` L ${r1(q.x)} ${r1(q.y)}`;
      const c1 = p.hOut || p, c2 = q.hIn || q;
      return ` C ${r1(c1.x)} ${r1(c1.y)} ${r1(c2.x)} ${r1(c2.y)} ${r1(q.x)} ${r1(q.y)}`;
    };
    let d = `M ${r1(list[0].x)} ${r1(list[0].y)}`;
    for (let i = 1; i < list.length; i++) d += seg(list[i - 1], list[i]);
    if (closed && list.length >= 2) d += seg(list[list.length - 1], list[0]) + " Z";
    return d;
  }

  /* ---------- coordinate transform ---------- */
  _pt(e) {
    const p = this.svg.createSVGPoint();
    p.x = e.clientX; p.y = e.clientY;
    const m = this.svg.getScreenCTM().inverse();
    const t = p.matrixTransform(m);
    let x = t.x, y = t.y;
    if (this.snap) {
      x = Math.round(x / this.GRID) * this.GRID;
      y = Math.round(y / this.GRID) * this.GRID;
    }
    return { x, y };
  }

  /* ---------- events ---------- */
  _bind() {
    this.svg.addEventListener("pointerdown", (e) => this._onDown(e));
    this.svg.addEventListener("pointermove", (e) => this._onMove(e));
    this.svg.addEventListener("pointerup", (e) => this._onUp(e));
    this.svg.addEventListener("pointerleave", () => { this.hover = null; this._schedule(); });
  }

  _onDown(e) {
    if (this.locked || this.closed) return;
    e.preventDefault();
    try { this.svg.setPointerCapture(e.pointerId); } catch (_) {}
    const p = this._pt(e);
    this.isDown = true;
    this.didDrag = false;
    this.downPt = p;

    // close the path?
    if (this.anchors.length >= 2 &&
        dist2(p, this.anchors[0]) <= this.CLOSE_R * this.CLOSE_R) {
      this.closing = true;
      this.current = null;
      this._render();
      return;
    }
    this.closing = false;
    this.current = { x: p.x, y: p.y, hIn: null, hOut: null };
    this._render();
  }

  _onMove(e) {
    const p = this._pt(e);
    this.hover = p;
    if (this.isDown && this.current) {
      if (dist2(p, this.downPt) > this.DRAG_T * this.DRAG_T) this.didDrag = true;
      if (this.didDrag) {
        this.current.hOut = { x: p.x, y: p.y };
        this.current.hIn = { x: 2 * this.current.x - p.x, y: 2 * this.current.y - p.y };
      }
    }
    this._schedule();
  }

  _onUp(e) {
    try { this.svg.releasePointerCapture(e.pointerId); } catch (_) {}
    if (!this.isDown) return;
    this.isDown = false;

    if (this.closing) {
      this.closing = false;
      this.closed = true;
      this.current = null;
      this._emit();
      this._render();
      return;
    }
    if (this.current) {
      this.anchors.push(this.current);
      this.current = null;
      this._emit();
    }
    this._render();
  }

  /* ---------- render ---------- */
  _schedule() {
    if (this._raf) return;
    this._raf = requestAnimationFrame(() => { this._raf = 0; this._render(); });
  }

  _emit() {
    this.onChange({ anchors: this.anchors, closed: this.closed });
  }

  _render() {
    const live = this.current ? this.anchors.concat([this.current]) : this.anchors;
    this.userPath.setAttribute("d", this.buildD(live, this.closed && !this.current));

    // rubber-band preview from last anchor to the cursor
    let draft = "";
    if (!this.isDown && this.hover && this.anchors.length && !this.closed) {
      const last = this.anchors[this.anchors.length - 1];
      const c1 = last.hOut || last;
      draft = `M ${r1(last.x)} ${r1(last.y)} C ${r1(c1.x)} ${r1(c1.y)} ${r1(this.hover.x)} ${r1(this.hover.y)} ${r1(this.hover.x)} ${r1(this.hover.y)}`;
    }
    this.draftPath.setAttribute("d", draft);

    // cursor crosshair
    if (this.hover && !this.locked && !this.closed) {
      this.cursor.removeAttribute("hidden");
      this.cursor.setAttribute("transform", `translate(${r1(this.hover.x)} ${r1(this.hover.y)})`);
    } else {
      this.cursor.setAttribute("hidden", "");
    }

    // overlay: handles + anchors
    const f = document.createDocumentFragment();
    const canClose = this.anchors.length >= 2 && this.hover && !this.closed &&
      dist2(this.hover, this.anchors[0]) <= this.CLOSE_R * this.CLOSE_R;

    const drawHandles = (a) => {
      [a.hIn, a.hOut].forEach((h) => {
        if (!h) return;
        f.appendChild(this._line(a.x, a.y, h.x, h.y, "handle-line"));
        f.appendChild(this._circle(h.x, h.y, 4, "handle-dot"));
      });
    };
    live.forEach(drawHandles);

    live.forEach((a, i) => {
      const cls = ["anchor"];
      if (i === 0) cls.push("is-first");
      if (this.current && i === live.length - 1) cls.push("is-current");
      if (i === 0 && (canClose || this.closing)) cls.push("can-close");
      f.appendChild(this._square(a.x, a.y, 5.5, cls.join(" ")));
    });

    this.overlay.replaceChildren(f);
  }

  _line(x1, y1, x2, y2, cls) {
    const l = document.createElementNS(NS, "line");
    l.setAttribute("x1", r1(x1)); l.setAttribute("y1", r1(y1));
    l.setAttribute("x2", r1(x2)); l.setAttribute("y2", r1(y2));
    l.setAttribute("class", cls);
    return l;
  }
  _circle(cx, cy, r, cls) {
    const c = document.createElementNS(NS, "circle");
    c.setAttribute("cx", r1(cx)); c.setAttribute("cy", r1(cy));
    c.setAttribute("r", r); c.setAttribute("class", cls);
    return c;
  }
  _square(cx, cy, s, cls) {
    const rect = document.createElementNS(NS, "rect");
    rect.setAttribute("x", r1(cx - s)); rect.setAttribute("y", r1(cy - s));
    rect.setAttribute("width", s * 2); rect.setAttribute("height", s * 2);
    rect.setAttribute("rx", 1.5);
    rect.setAttribute("class", cls);
    return rect;
  }

  /* =================== static scoring ===================
     Sampling is done analytically from anchor data (no SVG geometry API),
     so grading is deterministic and works regardless of rendering. */

  static _bez(p0, p1, p2, p3, t) {
    const mt = 1 - t;
    const a = mt * mt * mt, b = 3 * mt * mt * t, c = 3 * mt * t * t, d = t * t * t;
    return {
      x: a * p0.x + b * p1.x + c * p2.x + d * p3.x,
      y: a * p0.y + b * p1.y + c * p2.y + d * p3.y,
    };
  }

  /* walk every segment and return a dense polyline of points */
  static sampleAnchors(anchors, closed, perSeg = 28) {
    const pts = [];
    if (!anchors || !anchors.length) return pts;
    const n = anchors.length;
    const segCount = closed ? n : n - 1;
    for (let i = 0; i < segCount; i++) {
      const p = anchors[i], q = anchors[(i + 1) % n];
      const straight = !p.hOut && !q.hIn;
      const c1 = p.hOut || p, c2 = q.hIn || q;
      for (let s = 0; s < perSeg; s++) {
        const t = s / perSeg;
        pts.push(straight
          ? { x: p.x + (q.x - p.x) * t, y: p.y + (q.y - p.y) * t }
          : PenCanvas._bez(p, c1, c2, q, t));
      }
    }
    const end = closed ? anchors[0] : anchors[n - 1];
    pts.push({ x: end.x, y: end.y });
    return pts;
  }

  /* grade a user trace against a target, both given as anchor lists */
  static scoreAnchors(ua, uc, ta, tc, tol) {
    const U = PenCanvas.sampleAnchors(ua, uc);
    const G = PenCanvas.sampleAnchors(ta, tc);
    if (U.length < 2 || G.length < 2) return { coverage: 0, precision: 0, score: 0 };
    const t2 = tol * tol;
    let cov = 0;
    for (let i = 0; i < G.length; i++) if (PenCanvas._minDist2(G[i], U) <= t2) cov++;
    let prec = 0;
    for (let i = 0; i < U.length; i++) if (PenCanvas._minDist2(U[i], G) <= t2) prec++;
    const coverage = cov / G.length;
    const precision = prec / U.length;
    const score = Math.round((coverage * 0.62 + precision * 0.38) * 100);
    return { coverage, precision, score };
  }

  static samplePath(el, n) {
    const pts = [];
    let L = 0;
    try { L = el.getTotalLength(); } catch (_) { return pts; }
    if (!L) return pts;
    for (let i = 0; i <= n; i++) {
      const p = el.getPointAtLength((L * i) / n);
      pts.push({ x: p.x, y: p.y });
    }
    return pts;
  }

  static _minDist2(p, pts) {
    let m = Infinity;
    for (let i = 0; i < pts.length; i++) {
      const dx = p.x - pts[i].x, dy = p.y - pts[i].y;
      const d = dx * dx + dy * dy;
      if (d < m) m = d;
    }
    return m;
  }

  /* coverage = how much of the target the user traced;
     precision = how much of the user's stroke stayed on target. */
  static scoreTrace(userEl, ghostEl, tol) {
    const t2 = tol * tol;
    const U = PenCanvas.samplePath(userEl, 440);
    const G = PenCanvas.samplePath(ghostEl, 440);
    if (U.length < 2 || G.length < 2) return { coverage: 0, precision: 0, score: 0 };

    let cov = 0;
    for (let i = 0; i < G.length; i++) if (PenCanvas._minDist2(G[i], U) <= t2) cov++;
    let prec = 0;
    for (let i = 0; i < U.length; i++) if (PenCanvas._minDist2(U[i], G) <= t2) prec++;

    const coverage = cov / G.length;
    const precision = prec / U.length;
    const score = Math.round((coverage * 0.62 + precision * 0.38) * 100);
    return { coverage, precision, score };
  }
}
