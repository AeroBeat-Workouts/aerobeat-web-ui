// @ts-check
/** Fit a tooltip's world-space envelope on its existing overlay plane. Offsets are
 * relative to origin, including depth, frame and external controls. Camera clip
 * planes give linear constraints on the allowed centres, for every XR eye too.
 * Returns a rigid group position and uniform scale; owns no parts or listeners.
 */
// side ('above' | 'below', VR): never beside or over the source. It slides along that edge to stay
// in view, and takes the opposite edge only when its own is out of view.
export function fitTooltip(ctx, pc, source, depth, origin, offsets, gap, insideTopRight = false, avoid = null, side = null) {
  const camera = ctx.camera.camera.camera;
  const right = ctx.worldAt(801, 500, depth).sub(ctx.worldAt(800, 500, depth));
  const down = ctx.worldAt(800, 501, depth).sub(ctx.worldAt(800, 500, depth));
  const normal = new pc.Vec3().cross(right, down).normalize();
  const eye = ctx.camera.getPosition(), planeDepth = normal.dot(origin.clone().sub(eye));
  const matrices = camera.xrViews?.length
    ? camera.xrViews.map(view => new pc.Mat4().mul2(view.projMat, view.viewOffMat))
    : [new pc.Mat4().mul2(camera.projectionMatrix, camera.viewMatrix)];
  const planes = [];
  for (const matrix of matrices) {
    const m = matrix.data;
    // Homogeneous clip bounds: -w <= x,y,z <= w; z rejects behind-eye geometry.
    for (const axis of [0, 1, 2]) for (const sign of [-1, 1]) {
      const n = new pc.Vec3(m[3] + sign * m[axis], m[7] + sign * m[axis + 4], m[11] + sign * m[axis + 8]);
      planes.push({ a: n.dot(right), b: n.dot(down), c: n.dot(origin) + m[15] + sign * m[axis + 12],
        inset: Math.min(...offsets.map(p => n.dot(p))) });
    }
  }
  // Intersections form the convex region of valid centres. Its edges give the
  // nearest contained centre when none of the four preferred placements fits.
  const region = scale => {
    const edges = planes.map(p => ({ ...p, c: p.c + scale * p.inset }));
    const inside = p => edges.every(e => e.a * p.x + e.b * p.y + e.c >= -1e-7);
    const vertices = [];
    for (let i = 0; i < edges.length; i++) for (let j = i + 1; j < edges.length; j++) {
      const p = edges[i], q = edges[j], determinant = p.a * q.b - q.a * p.b;
      if (Math.abs(determinant) < 1e-14) continue;
      const v = { x: (p.b * q.c - q.b * p.c) / determinant, y: (p.c * q.a - q.c * p.a) / determinant };
      if (inside(v)) vertices.push(v);
    }
    if (vertices.length) {
      const x = vertices.reduce((sum, p) => sum + p.x, 0) / vertices.length;
      const y = vertices.reduce((sum, p) => sum + p.y, 0) / vertices.length;
      vertices.sort((p, q) => Math.atan2(p.y - y, p.x - x) - Math.atan2(q.y - y, q.x - x));
    }
    return { inside, vertices };
  };
  let scale = 1, allowed = region(scale);
  if (!allowed.vertices.length) {
    if (!region(0).vertices.length) return null;
    // Oversized geometry scales as one group, including its native hit roots.
    let low = 0, high = 1;
    for (let i = 0; i < 24; i++) {
      const mid = (low + high) / 2;
      if (region(mid).vertices.length) low = mid; else high = mid;
    }
    scale = low; allowed = region(scale);
  }
  // Project live source corners, including hover/hold scaling and panel yaw.
  const transform = source.inner.getWorldTransform(), points = [];
  for (const x of [-source.w / 2, source.w / 2]) for (const y of [-(source.h ?? source.w) / 2, (source.h ?? source.w) / 2]) {
    const ray = transform.transformPoint(new pc.Vec3(x, y, 0)).sub(eye);
    const denominator = normal.dot(ray);
    if (Math.abs(denominator) < 1e-9 || planeDepth / denominator <= 0) return null;
    const point = ray.mulScalar(planeDepth / denominator).add(eye).sub(origin);
    points.push({ x: point.dot(right) / right.lengthSq(), y: point.dot(down) / down.lengthSq() });
  }
  const left = Math.min(...points.map(p => p.x)), rightEdge = Math.max(...points.map(p => p.x));
  const top = Math.min(...points.map(p => p.y)), bottom = Math.max(...points.map(p => p.y));
  const xs = offsets.map(p => p.dot(right) / right.lengthSq() * scale);
  const ys = offsets.map(p => p.dot(down) / down.lengthSq() * scale);
  const l = Math.min(...xs), r = Math.max(...xs), t = Math.min(...ys), b = Math.max(...ys);
  const x = (left + rightEdge - l - r) / 2, y = (top + bottom - t - b) / 2;
  if (side) {
    // The chosen side, else (only when it is out of view) the opposite side; never over the source.
    const rows = side === 'below' ? [bottom + gap - t, top - gap - b] : [top - gap - b, bottom + gap - t];
    for (const y of rows) {
      // Slide horizontally only: the allowed centres on this row form one interval (a x + b y + c >= 0).
      let lo = -Infinity, hi = Infinity;
      for (const e of planes) {
        const a = e.a, k = e.b * y + e.c + scale * e.inset;
        if (Math.abs(a) < 1e-14) { if (k < -1e-7) { lo = Infinity; break; } continue; }
        if (a > 0) lo = Math.max(lo, -k / a); else hi = Math.min(hi, -k / a);
      }
      if (lo > hi + 1e-9) continue;
      const cx = Math.max(lo, Math.min(hi, x));
      return { position: origin.clone().add(right.mulScalar(cx)).add(down.mulScalar(y)), scale };
    }
    // Neither edge has room (oversized copy): fall back to the nearest in-view centre below.
  }
  const candidates = [{ x, y: top - gap - b }, { x, y: bottom + gap - t },
    { x: left - gap - r, y }, { x: rightEdge + gap - l, y }];
  if (insideTopRight) candidates.unshift({ x: rightEdge - gap - r, y: top + gap - t });
  // avoid (design-pixel rectangles relative to origin): other live controls. Prefer the in-view
  // placement that covers the least of them, keeping the normal order on ties.
  // With nowhere clear beside it, the text may sit over its own source instead of a neighbour.
  if (avoid) candidates.push({ x, y: (top + bottom - t - b) / 2 });
  const covered = c => (avoid ?? []).reduce((sum, a) => sum + Math.max(0, Math.min(c.x + r, a.right) - Math.max(c.x + l, a.left))
    * Math.max(0, Math.min(c.y + b, a.bottom) - Math.max(c.y + t, a.top)), 0);
  let chosen = candidates.filter(allowed.inside).map(c => ({ c, area: covered(c) }))
    .reduce((best, next) => !best || next.area < best.area - 1e-6 ? next : best, null)?.c;
  if (!chosen) {
    let distance = Infinity;
    for (const candidate of candidates) for (let i = 0; i < allowed.vertices.length; i++) {
      const a = allowed.vertices[i], b = allowed.vertices[(i + 1) % allowed.vertices.length];
      const dx = b.x - a.x, dy = b.y - a.y;
      const fraction = Math.max(0, Math.min(1, ((candidate.x - a.x) * dx + (candidate.y - a.y) * dy) / (dx * dx + dy * dy || 1)));
      const p = { x: a.x + fraction * dx, y: a.y + fraction * dy };
      const d = (p.x - candidate.x) ** 2 + (p.y - candidate.y) ** 2;
      if (d < distance) { distance = d; chosen = p; }
    }
  }
  return { position: origin.clone().add(right.mulScalar(chosen.x)).add(down.mulScalar(chosen.y)), scale };
}

/**
 * Hover text over a control on an angled VR side panel faces the athlete like the panel:
 * it keeps its fitted centre and takes the panel's rotation. Elsewhere it faces the camera.
 */
export function alignToSourcePanel(kit, part, source) {
  const ctx = kit.ctx, panel = source?.containingPanel;
  const yawed = kit.metrics?.id === 'vr' && panel && !panel.frontFacing && Math.abs(panel.x - 800) > 1e-9 && source.root;
  part.root.setRotation(yawed ? source.root.getRotation() : ctx.cameraRotation);
  return Boolean(yawed);
}
