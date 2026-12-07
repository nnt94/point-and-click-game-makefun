// Pointer and keyboard input. Hovering a hotspot names it beside the cursor and
// turns the cursor into a pointer, so the cursor says what answers back; a click
// walks Mira there, and a click with an item selected uses it. Keys 1 and 2 pick
// inventory slots, N reads the note, Space or Enter advances the dialogue.

import { FIELD } from './config.js';

export function createInput(canvas, world, hooks) {
  let hover = null;
  let mouse = { x: 0, y: 0 };

  function toField(event) {
    const rect = canvas.getBoundingClientRect();
    const scaleX = FIELD.width / rect.width;
    const scaleY = FIELD.height / rect.height;
    return {
      x: (event.clientX - rect.left) * scaleX,
      y: (event.clientY - rect.top) * scaleY,
    };
  }

  canvas.addEventListener('pointermove', (event) => {
    mouse = toField(event);
    const hot = world.hotspotAt(mouse.x, mouse.y);
    hover = hot;
    canvas.style.cursor = hot ? 'pointer' : 'default';
  });
  canvas.addEventListener('pointerleave', () => {
    hover = null;
    canvas.style.cursor = 'default';
  });
  canvas.addEventListener('pointerdown', (event) => {
    const at = toField(event);
    hooks.onTap(at.x, at.y);
  });

  window.addEventListener('keydown', (event) => {
    if (event.code === 'Digit1') hooks.onSelectSlot(0);
    else if (event.code === 'Digit2') hooks.onSelectSlot(1);
    else if (event.code === 'KeyN') hooks.onReadNote();
    else if (event.code === 'Space' || event.code === 'Enter') {
      hooks.onAdvance();
      event.preventDefault();
    } else if (event.code === 'Escape') hooks.onEscape();
  });

  return {
    hover() {
      return hover;
    },
    mouse() {
      return mouse;
    },
  };
}
