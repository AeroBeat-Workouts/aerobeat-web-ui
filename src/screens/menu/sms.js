// @ts-check
// The host supplies eligibility, validation, legal copy and all SMS operations.
import { part, button, disableTarget, rowBackground, T, palette, wrapLines } from '../../menu-kit/index.js';

/**
 * @param {{kit:any,menu?:any}} context
 * @param {{model:{step:string,available:boolean,saving:boolean,phone:string,code:string,checked:boolean,consentText:string,maskedPhone:string,sent:boolean,tz:string,error:string,canSubmit:boolean},actions:{key:(key:string)=>void,toggle:()=>void,submit:()=>void,change:()=>void,cancel:()=>void,stop:()=>void,terms:()=>void,privacy:()=>void}}} options
 */
export function createSmsScreen({ kit, menu = kit.menu }, { model, actions }) {
  let current, removed = false, revealed = false, revealOptions;
  function build(s) {
    const c = kit.layout.homeCentre, m = kit.metrics, gap = m.TARGET_GAP, h = m.TARGET_MIN;
    const w = c.w - 48, left = c.left + 24, size = m.TEXT_MIN, pitch = h + gap;
    const code = s.step === 'code', enabled = s.step === 'enabled', entry = !enabled && (code || s.available);
    const last = c.bottom - 24 - h / 2, firstKey = last - 2 * pitch;
    const parts = [], gates = [];
    const panel = part(kit, 'sms-panel', c.x, c.y, c.w, c.h, undefined, undefined, { v2Centre: true });
    parts.push(panel);
    function add(it, blocked) {
      it.panel = panel; parts.push(it);
      if (blocked) gates.push(() => { if (disableTarget(menu, it, Boolean(blocked()))) it.redraw(); });
      return it;
    }
    function line(g, text, width, y, fontSize = size, weight = 400) {
      T(g, text, width / 2, y + fontSize * .35, { size: fontSize, weight, align: 'center', color: palette.text, max: width });
    }
    function copy(g, text, width, height) {
      const lines = wrapLines(g, text, width, { size });
      const step = Math.min(size * 1.25, height / lines.length);
      lines.forEach((text, i) => line(g, text, width, height / 2 + (i - (lines.length - 1) / 2) * step));
    }
    function plate(name, top, height, draw, onSelect, blocked) {
      return add(part(kit, name, c.x, top + height / 2, w, height, draw, onSelect,
        { kind: 'plate', noMat: true, depth: 1.7 }), blocked);
    }
    const busy = () => s.saving;
    function control(name, label, x, y, width, action, blocked = busy, labelSize = m.BODY) {
      return add(button(kit, `sms-${name}`, x, y, width, h, label, () => action(), false, false, { labelSize }), blocked);
    }
    const half = (w - gap) / 2, lx = left + half / 2, rx = c.x + (half + gap) / 2;
    const inputH = m.H2 + size + 6, top = c.top + 24;
    const noteH = size * 2.4, noteTop = entry ? top + inputH : c.y;
    const status = plate('sms-status', noteTop, noteH, (g, W, H) => {
      const note = s.error || (s.saving && !s.consentText ? 'Loading text alert settings…'
        : !s.available && !enabled && !code ? 'Text alerts are available only to adults (18+).'
        : !s.tz && !enabled ? 'Browser time zone unavailable. Enable it before requesting a code.'
        : !code && !enabled ? `Time zone: ${s.tz}. Use the keypad or your keyboard.` : '');
      if (note) copy(g, note, W, H);
    });
    let input, consent;
    if (enabled) {
      plate('sms-enabled', top, c.y - top, (g, W, H) => {
        line(g, `Text alerts enabled: ${s.maskedPhone || 'your verified number'}`, W, H / 2 - m.BODY, m.BODY, 700);
        line(g, 'You can turn them off at any time.', W, H / 2 + size);
      });
      control('stop', 'Turn off texts', rx, last, half, actions.stop);
    } else if (entry) {
      input = plate(code ? 'sms-code-input' : 'sms-phone-input', top, inputH, (g, W) => {
        line(g, code ? '6-digit code' : 'US mobile number (digits, with optional +1)', W, size / 2);
        line(g, (code ? s.code : s.phone) || (code ? '_ _ _ _ _ _' : 'Enter number'), W, size + 4 + m.H2 / 2, m.H2, 700);
      });
      const bodyTop = noteTop + noteH, links = firstKey - pitch;
      if (code) {
        plate('sms-delivery', bodyTop, links - h / 2 - gap - bodyTop, (g, W, H) => {
          copy(g, s.sent === true ? 'A code was sent. Enter the 6-digit code.' : "Texts aren't being sent yet. No text was sent.", W, H / 2);
          g.save(); g.translate(0, H / 2);
          copy(g, s.sent === true ? 'Use Change phone to start again.' : 'Your request is pending; delivery awaits registration.', W, H / 2);
          g.restore();
        });
      } else {
        consent = plate('sms-consent', bodyTop, links - h / 2 - gap - bodyTop, (g, W, H) => {
          rowBackground(g, W, H);
          g.strokeStyle = palette.text; g.lineWidth = m.STROKE_MIN;
          g.strokeRect(10, H / 2 - 15, 30, 30);
          if (s.checked) { g.beginPath(); g.moveTo(15, H / 2); g.lineTo(23, H / 2 + 8); g.lineTo(36, H / 2 - 9); g.stroke(); }
          g.save(); g.translate(50, 0); copy(g, s.consentText, W - 60, H); g.restore();
        }, () => actions.toggle(), busy);
        control('terms', 'Terms ↗', lx, links, half, actions.terms, null, size);
        control('privacy', 'Privacy Policy ↗', rx, links, half, actions.privacy, null, size);
      }
      const keyW = m.id === 'mobile' ? h : (w - 5 * gap) / 6;
      const editW = w - 5 * (keyW + gap);
      [...'1234567890', 'Backspace', 'Clear'].forEach((key, i) => {
        const col = i < 10 ? i % 5 : 5, row = i < 10 ? Math.floor(i / 5) : i - 10;
        const width = col === 5 ? editW : keyW;
        control(`key-${key.toLowerCase()}`, key === 'Backspace' ? '⌫' : key, left + width / 2 + col * (keyW + gap), firstKey + row * pitch,
          width, () => actions.key(key), busy, key === 'Clear' ? size : m.BODY);
      });
      if (code) control('change-phone', 'Change phone / Back', c.x, links, w, actions.change, busy, size);
      control(code ? 'confirm' : 'send', s.saving ? 'Saving…' : code ? 'Confirm' : 'Send code',
        rx, last, half, actions.submit, () => busy() || !s.canSubmit);
    }
    control('cancel', 'Cancel', entry || enabled ? lx : c.x, last, half, actions.cancel, null);
    gates.forEach(sync => sync());
    return { parts,
      matches(next) { return kit.metrics.id === m.id && kit.layout.homeCentre.h === c.h && kit.layout.homeCentre.w === c.w && next.step === s.step && next.available === s.available && next.saving === s.saving && next.sent === s.sent && next.maskedPhone === s.maskedPhone; },
      update(next) { s = next; status.redraw(); input?.redraw(); consent?.redraw(); gates.forEach(sync => sync()); },
      remove() { for (const it of parts) { disableTarget(menu, it, true); kit.remove(it); } },
    };
  }
  function install(next) {
    const candidate = build(next);
    if (revealed) kit.reveal(candidate.parts, revealOptions);
    current?.remove(); current = candidate;
  }
  install(model);
  return {
    get parts() { return current.parts; },
    reveal(options) { if (!removed) { kit.reveal(current.parts, options); revealed = true; revealOptions = options; } },
    update(next) { if (!removed) { if (current.matches(next)) current.update(next); else install(next); } },
    remove() { if (!removed) { removed = true; current.remove(); } },
  };
}
