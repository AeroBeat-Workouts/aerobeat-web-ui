// @ts-check

/** Display only: the host checks the secondary wrist against the returned design pixels. */
export function createWristConfirm(kit) {
  let pill, region;

  function remove() {
    if (pill) {
      // The old region stops accepting input immediately, before the kit's exit fade.
      pill.hidden = true;
      kit.remove(pill);
    }
    pill = region = null;
  }

  /** @param {{primary:'left'|'right', filled:boolean, center?:{x:number,y:number}, bounds:{left:number,top:number,right:number,bottom:number}}} state */
  function update({ primary, filled, center, bounds }) {
    if (!filled || !bounds || !(bounds.right > bounds.left && bounds.bottom > bounds.top)) {
      if (pill) pill.hidden = true;
      return null;
    }
    const side = primary === 'left' ? 'right' : 'left';
    const w = Math.min(288, (bounds.right - bounds.left) / 2);
    const h = Math.min(144, (bounds.bottom - bounds.top) / 2);
    // Each wrist maps from its own shoulder. Aim 0.55 reach outward and 0.375 down.
    const aimX = center?.x ?? bounds.left + (bounds.right - bounds.left) * (side === 'left' ? .30 : .70);
    const aimY = center?.y ?? bounds.top + (bounds.bottom - bounds.top) * .75;
    const x = Math.max(bounds.left + w / 2, Math.min(bounds.right - w / 2, aimX));
    const y = Math.max(bounds.top + h / 2, Math.min(bounds.bottom - h / 2, aimY));
    const left = x - w / 2, bottom = y + h / 2;
    if (!pill || pill.removing || pill.alive === false || pill.w !== w || pill.h !== h) {
      remove();
      pill = kit.add({ kind: 'pill', name: 'wrist-confirm', label: 'Confirm', corner: true,
        overlay: true, order: 500, x, y, w, h });
    } else if (pill.x !== x || pill.y !== y) {
      pill.x = x; pill.y = y;
      pill.base = kit.ctx.worldAt(x, y, pill.depth);
    }
    pill.hidden = false;
    if (!region || region.side !== side || region.left !== left || region.bottom !== bottom) {
      region = { side, left, top: bottom - h, right: left + w, bottom };
    }
    return region;
  }
  return { update, remove };
}
