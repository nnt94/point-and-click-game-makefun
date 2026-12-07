// The screenshot scenes behind ?shot=start|trade|noodles|lit. Each one plays the
// real rules forward from a fresh world — the same clicks a player would make,
// driven to their hotspots and resolved by the world itself — so every frame is
// what a short game really looks like, and the same seed always gives the same
// frame. The cover shows the market, Mira, the hotspots, a dialogue line and
// two objects in the inventory; the later shots show the trade chain working.

import { STEP } from './config.js';
import { SCREEN_OVER, SCREEN_PLAY, SCREEN_TITLE } from './render.js';

/** Step the world until Mira has arrived and the pending action resolved. */
function settle(world, maxSeconds) {
  const steps = Math.round(maxSeconds / STEP);
  for (let i = 0; i < steps; i += 1) {
    world.step();
    if (!world.state.pending && Math.abs(world.state.mira.x - world.state.mira.targetX) < 2) return;
  }
}

/** Walk Mira to a hotspot and let its action resolve. */
function visit(world, hotId) {
  const spots = { noodle: [210, 400], barrel: [475, 500], fisherman: [690, 500], lantern: [1085, 500] };
  const [x, y] = spots[hotId];
  world.click(x, y);
  settle(world, 6);
}

/** Select an inventory item, then visit a hotspot to use it there. */
function useOn(world, item, hotId) {
  world.selectItem(item);
  visit(world, hotId);
}

/**
 * Set `world` to the named scene and return the screen to draw over it.
 * start: the title over the fresh market. trade: the coin given to the
 * fisherman, the silver fish in hand. noodles: the fish traded for a bowl of
 * noodles. lit: the lantern lit and the win panel up.
 */
export function stageShot(name, world) {
  world.reset();
  if (name === 'trade') {
    useOn(world, 'coin', 'fisherman');
    return { screen: SCREEN_PLAY };
  }
  if (name === 'noodles') {
    useOn(world, 'coin', 'fisherman');
    useOn(world, 'fish', 'noodle');
    return { screen: SCREEN_PLAY };
  }
  if (name === 'lit') {
    useOn(world, 'coin', 'fisherman');
    useOn(world, 'fish', 'noodle');
    useOn(world, 'noodles', 'lantern');
    return { screen: SCREEN_OVER };
  }
  // Any other name is the start: a few seconds of rain over the fresh market,
  // shown in play so the cover shows the game itself, not the title panel.
  for (let i = 0; i < Math.round(3 / STEP); i += 1) world.step();
  return { screen: SCREEN_PLAY };
}
