// The game's rules and state, with no drawing and no browser in it: Mira's walk,
// the hotspots, the inventory, the dialogue, and the trade chain that lights the
// lantern. step() advances one fixed step; clicks arrive as actions and resolve
// the moment Mira reaches what was clicked, so walking and using answer at once.
// The fisherman remembers: his lines change after the coin, and again after the
// noodles, because the story is the puzzle.

import { FIELD, HOTSPOTS, LINES, MIRA, STEP, WALK_Y } from './config.js';

export const EVENT_PICKUP = 1;
export const EVENT_WIN = 2;

function hotspotAt(x, y) {
  for (const hot of HOTSPOTS) {
    if (x >= hot.x && x <= hot.x + hot.w && y >= hot.y && y <= hot.y + hot.h) return hot;
  }
  return null;
}

export function createWorld() {
  const state = {
    mira: { x: 560, targetX: 560, facing: 1, bob: 0 },
    inventory: ['coin', 'note'],
    selected: null,
    dialogue: { ...LINES.intro },
    dialogueQueue: [],
    flags: { metFisherman: false, coinGiven: false, fedFisherman: false, lanternLit: false, won: false },
    rain: 1,
    time: 0,
    pending: null,
  };

  function say(line) {
    state.dialogue = { ...line };
  }

  function queue(line) {
    state.dialogueQueue.push({ ...line });
  }

  function nextDialogue() {
    if (state.dialogueQueue.length > 0) {
      state.dialogue = state.dialogueQueue.shift();
      return true;
    }
    return false;
  }

  function give(item) {
    if (!state.inventory.includes(item)) state.inventory.push(item);
  }

  function take(item) {
    const at = state.inventory.indexOf(item);
    if (at >= 0) state.inventory.splice(at, 1);
    if (state.selected === item) state.selected = null;
  }

  function has(item) {
    return state.inventory.includes(item);
  }

  /** What clicking a hotspot means, once Mira is standing at it. */
  function arrive(hot) {
    const f = state.flags;
    if (hot.id === 'fisherman') {
      if (state.selected === 'coin' && !f.coinGiven) {
        take('coin');
        f.coinGiven = true;
        give('fish');
        say(LINES.coinFisherman);
        queue(LINES.fishermanAfter);
        return EVENT_PICKUP;
      }
      if (state.selected === 'noodles' && f.coinGiven && !f.fedFisherman) {
        f.fedFisherman = true;
        say(LINES.fishermanFed);
        return 0;
      }
      if (state.selected === 'fish') {
        say(LINES.alreadyFish);
        return 0;
      }
      if (state.selected) {
        say(LINES.wrongUse);
        return 0;
      }
      if (f.coinGiven) say(LINES.fishermanAfter);
      else {
        say(LINES.fishermanFirst);
        f.metFisherman = true;
      }
      return 0;
    }
    if (hot.id === 'noodle') {
      if (state.selected === 'fish') {
        take('fish');
        give('noodles');
        say(LINES.fishVendor);
        return EVENT_PICKUP;
      }
      if (state.selected) {
        say(state.selected === 'coin' ? LINES.vendorNoFish : LINES.wrongUse);
        return 0;
      }
      say(has('fish') ? LINES.vendorFirst : LINES.vendorFirst);
      return 0;
    }
    if (hot.id === 'lantern') {
      if (state.selected === 'noodles' && !f.lanternLit) {
        take('noodles');
        f.lanternLit = true;
        f.won = true;
        give('lantern');
        say(LINES.keeperLit);
        queue(LINES.win);
        return EVENT_WIN;
      }
      if (state.selected === 'coin') {
        say(LINES.keeperCoin);
        return 0;
      }
      if (state.selected) {
        say(LINES.wrongUse);
        return 0;
      }
      say(f.lanternLit ? LINES.win : LINES.keeperFirst);
      return 0;
    }
    if (hot.id === 'barrel') {
      if (state.selected === 'note') {
        say(LINES.noteRead);
        return 0;
      }
      if (state.selected) {
        say(LINES.wrongUse);
        return 0;
      }
      say(LINES.barrel);
      return 0;
    }
    return 0;
  }

  /** A click at (x, y) in playfield coordinates. Returns an event flag. */
  function click(x, y) {
    if (state.flags.won) return 0;
    const hot = hotspotAt(x, y);
    if (hot) {
      state.mira.targetX = hot.walkX;
      state.pending = hot;
      return 0;
    }
    // Clicking open ground just walks there.
    if (y > 480 && y < WALK_Y + 40) {
      state.mira.targetX = Math.max(40, Math.min(FIELD.width - 40, x));
      state.pending = null;
    }
    return 0;
  }

  function selectItem(item) {
    if (!has(item)) return;
    state.selected = state.selected === item ? null : item;
  }

  /** Read Grandma's note wherever you are. */
  function readNote() {
    if (has('note')) say(LINES.noteRead);
  }

  function step() {
    state.time += STEP;
    const mira = state.mira;
    const dx = mira.targetX - mira.x;
    if (Math.abs(dx) > 2) {
      const move = Math.sign(dx) * Math.min(Math.abs(dx), MIRA.speed * STEP);
      mira.x += move;
      mira.facing = Math.sign(dx);
      mira.bob += STEP * 10;
    } else {
      mira.x = mira.targetX;
      mira.bob = 0;
      if (state.pending) {
        const hot = state.pending;
        state.pending = null;
        return arrive(hot);
      }
    }
    // The rain eases once the lantern is lit.
    const target = state.flags.lanternLit ? 0.25 : 1;
    state.rain += (target - state.rain) * STEP * 0.5;
    return 0;
  }

  function reset() {
    state.mira.x = 560;
    state.mira.targetX = 560;
    state.mira.facing = 1;
    state.mira.bob = 0;
    state.inventory = ['coin', 'note'];
    state.selected = null;
    state.dialogue = { ...LINES.intro };
    state.dialogueQueue = [];
    state.flags = { metFisherman: false, coinGiven: false, fedFisherman: false, lanternLit: false, won: false };
    state.rain = 1;
    state.time = 0;
    state.pending = null;
  }

  return { state, click, selectItem, readNote, nextDialogue, step, reset, say, hotspotAt };
}
