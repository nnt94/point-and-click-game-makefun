// Every tuning number, colour, hotspot and line in one place. The playfield is a
// fixed 1280x720 logical area; the renderer scales it to the window, so no rule
// below depends on the screen size.

export const FIELD = { width: 1280, height: 720 };

/** The simulation's fixed step, in seconds: 60 updates a second whatever the display's rate. */
export const STEP = 1 / 60;

/** Mira walks along this line (her feet), in front of the stalls, above the dialogue bar. */
export const WALK_Y = 580;

/** Mira, the player character: a girl in a red raincoat and yellow hood. */
export const MIRA = { height: 150, width: 64, speed: 260 };

/** Hotspots in the painted scene. walkX is where Mira stands to use one. */
export const HOTSPOTS = [
  { id: 'noodle', label: 'Noodle Cart', x: 70, y: 300, w: 280, h: 250, walkX: 210 },
  { id: 'barrel', label: 'Rain Barrel', x: 420, y: 440, w: 110, h: 140, walkX: 475 },
  { id: 'fisherman', label: 'Old Fisherman', x: 610, y: 330, w: 160, h: 250, walkX: 690 },
  { id: 'lantern', label: 'Lantern Stall', x: 950, y: 290, w: 270, h: 260, walkX: 1085 },
];

/** Inventory items. Mira starts with the coin and the note: two objects in the strip. */
export const ITEMS = {
  coin: { name: 'Copper Coin', blurb: 'One copper coin, warm from your pocket.' },
  note: { name: "Grandma's Note", blurb: 'Folded twice, edges soft from rain.' },
  fish: { name: 'Silver Fish', blurb: 'Still flopping. The fisherman’s best catch.' },
  noodles: { name: 'Bowl of Noodles', blurb: 'Steaming, fragrant, too hot to hold long.' },
  lantern: { name: 'Paper Lantern', blurb: 'Small, warm, and yours to keep.' },
};

/** The story's dialogue, by speaker. */
export const LINES = {
  intro: { who: 'Mira', text: 'Rain over the night market, and every lantern dark. Grandma’s note says kindness lights what rain cannot — I’d better start with the fisherman.' },
  fishermanFirst: { who: 'Old Fisherman', text: 'Rain’s drowned the market, and my ferry fare with it. One copper coin, and my silver fish is yours.' },
  fishermanAfter: { who: 'Old Fisherman', text: 'A coin! The ferry leaves at dawn — thanks to you, I’ll be on it. That fish will feed someone tonight.' },
  fishermanFed: { who: 'Old Fisherman', text: 'Noodles! You remembered an old man. The river is kinder than it looks tonight.' },
  vendorFirst: { who: 'Noodle Vendor', text: 'Noodles hot, broth rich! Bring me a silver fish and I’ll fill a bowl for you.' },
  vendorFish: { who: 'Noodle Vendor', text: 'A silver fish! One bowl of noodles, steaming, for you. Eat it while it sings.' },
  vendorNoFish: { who: 'Noodle Vendor', text: 'Fish first, then noodles — the broth needs the river’s blessing.' },
  keeperFirst: { who: 'Lantern Keeper', text: 'My lanterns won’t light in this rain… unless someone shares something warm.' },
  keeperLit: { who: 'Lantern Keeper', text: 'Warm noodles on a rainy night! Watch — the lantern lights itself. And take this little one; it’s yours now.' },
  keeperCoin: { who: 'Lantern Keeper', text: 'A coin won’t light a lantern, dear. Bring me something warm.' },
  barrel: { who: 'Mira', text: 'Rainwater, brimming. The market’s thirst is not for water tonight.' },
  noteRead: { who: "Grandma's Note", text: '“Buy the silver fish, trade it for noodles, share them. Kindness lights what rain cannot.”' },
  coinFisherman: { who: 'Old Fisherman', text: 'A coin! The ferry leaves at dawn — thanks to you, I’ll be on it.' },
  fishVendor: { who: 'Noodle Vendor', text: 'A silver fish! One bowl of noodles, steaming, for you.' },
  noodlesKeeper: { who: 'Lantern Keeper', text: 'Warm noodles on a rainy night! Watch — the lantern lights itself.' },
  wrongUse: { who: 'Mira', text: 'That doesn’t belong here. Grandma’s note knows the way — fish, then noodles, then warmth.' },
  alreadyFish: { who: 'Old Fisherman', text: 'He already gave you his best catch. The ferry waits for no one — but it waits for dawn.' },
  win: { who: 'Mira', text: 'The lantern is lit. The market glows again — and so does the rain.' },
};

export const PALETTE = {
  backdrop: '#101223',
  skyTop: '#252e55',
  skyMid: '#3d3a72',
  skyLow: '#5e4478',
  roof: '#232a4e',
  roofEdge: '#353d6e',
  ground: '#2e3242',
  cobble: '#3a4056',
  cobbleLight: '#4d5578',
  puddle: '#5d6d99',
  awningRed: '#c0392b',
  awningCream: '#f5e6c8',
  wood: '#6b4a2f',
  woodDark: '#4a3220',
  lanternGlow: '#ffb347',
  lanternLight: '#ffcf7d',
  stringLight: '#ffd98a',
  miraCoat: '#d94f3d',
  miraHood: '#e8b93e',
  miraBoots: '#f2c94c',
  miraSkin: '#f2c9a0',
  fishSilver: '#cfd8e6',
  panel: 'rgba(16, 18, 35, 0.88)',
  panelEdge: '#3a3f5c',
  text: '#f5ead2',
  speaker: '#ffcf7d',
  muted: '#9aa3bd',
  slot: '#232742',
  slotEdge: '#3a3f5c',
  selected: '#ffcf7d',
  hotspotRing: 'rgba(255, 207, 125, 0.9)',
  rain: 'rgba(190, 206, 232, 0.5)',
  steam: 'rgba(245, 245, 250, 0.65)',
};

export const FONT = 'Georgia, "Times New Roman", serif';
export const FONT_UI = 'system-ui, -apple-system, "Segoe UI", sans-serif';

/** Where the best result is kept between visits (this browser only). */
export const BEST_KEY = 'mira-rainy-market.best';
