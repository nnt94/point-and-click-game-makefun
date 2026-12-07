// Boot and the one loop: input is read every frame, the world advances in fixed
// 1/60 s steps, and the renderer paints what is there. The game moves between
// three screens: title, play and the win panel. Clicking a hotspot walks Mira
// there and the world answers; clicking an inventory item selects it, and the
// next hotspot click uses it there.
//
// ?seed=N fixes the rain. ?shot=start|trade|noodles|lit (with &seed=N) stages
// that scene instead of running the loop, paints it twice and sets
// window.__shotReady for a screenshot.

import { BEST_KEY, STEP } from './config.js';
import { createRandom } from './random.js';
import { createAudio } from './audio.js';
import { createWorld, EVENT_PICKUP, EVENT_WIN } from './world.js';
import { createInput } from './input.js';
import { createRenderer, SCREEN_OVER, SCREEN_PLAY, SCREEN_TITLE } from './render.js';
import { stageShot } from './shots.js';

const MAX_FRAME = 0.25;

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : Math.floor(Math.random() * 4294967296);

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const world = createWorld();
// A small debug hook (also handy for automated play-tests): the live world
// and the current screen, readable from the console.
window.__world = world;
window.__getScreen = () => screen;
const renderer = createRenderer(canvas, createRandom(seed));
const audio = createAudio();
const input = createInput(canvas, world, {
  onTap(x, y) {
    audio.unlock();
    handleTap(x, y);
  },
  onSelectSlot(index) {
    const item = world.state.inventory[index];
    if (item) {
      world.selectItem(item);
      audio.click();
    }
  },
  onReadNote() {
    world.readNote();
    audio.click();
  },
  onAdvance() {
    if (!world.nextDialogue()) audio.click();
  },
  onEscape() {
    world.state.selected = null;
  },
});

function readBest() {
  try {
    return Number.parseInt(window.localStorage.getItem(BEST_KEY) ?? '0', 10) || 0;
  } catch {
    return 0;
  }
}

function saveBest(value) {
  try {
    window.localStorage.setItem(BEST_KEY, String(value));
  } catch {
    // Storage can be off (private windows): the best then lasts this visit only.
  }
}

let screen = SCREEN_TITLE;
let best = readBest();

function announce(message) {
  status.textContent = message;
}

function startGame() {
  world.reset();
  screen = SCREEN_PLAY;
  announce('Playing. Mira and the Rainy Market.');
}

function handleTap(x, y) {
  if (screen === SCREEN_TITLE) {
    startGame();
    return;
  }
  if (screen === SCREEN_OVER) {
    startGame();
    return;
  }
  // The inventory strip: tapping a slot selects that object.
  if (y >= 668 && y <= 716) {
    for (let i = 0; i < world.state.inventory.length; i += 1) {
      const sx = 150 + i * 200;
      if (x >= sx && x <= sx + 180) {
        world.selectItem(world.state.inventory[i]);
        audio.click();
        return;
      }
    }
  }
  // Tapping the dialogue bar advances queued lines.
  if (y >= 600 && y <= 664) {
    world.nextDialogue();
    return;
  }
  const event = world.click(x, y);
  if (event !== 0) audio.click();
}

function runShot(name) {
  const scene = stageShot(name, world);
  screen = scene.screen;
  let painted = 0;
  function paint() {
    // Announce the staged scene for screen readers; the DOM write also makes
    // headless Chrome present the freshly painted frame for the screenshot.
    status.textContent = `Scene ${name}, take ${painted + 1}.`;
    renderer.draw(world.state, screen, null);
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

function runGame() {
  let accumulator = 0;
  let last = performance.now();

  function step() {
    const event = world.step();
    if (event & EVENT_PICKUP) audio.chime();
    if (event & EVENT_WIN) {
      audio.win();
      screen = SCREEN_OVER;
      if (1 > best) {
        best = 1;
        saveBest(best);
      }
      announce('The lantern is lit. You win.');
    }
  }

  function frame(now) {
    requestAnimationFrame(frame);
    accumulator += Math.min((now - last) / 1000, MAX_FRAME);
    last = now;
    while (accumulator >= STEP) {
      if (screen === SCREEN_PLAY) step();
      else world.state.time += STEP;
      accumulator -= STEP;
    }
    renderer.draw(world.state, screen, input.hover());
  }

  // Leaving the tab pauses the rain's clock rather than letting it run unseen.
  document.addEventListener('visibilitychange', () => {
    last = performance.now();
    accumulator = 0;
  });

  announce('Mira and the Rainy Market. Click anywhere to begin.');
  requestAnimationFrame(frame);
}

if (shot) runShot(shot);
else runGame();
