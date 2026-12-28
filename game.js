const modal = document.getElementById('shop-modal');
const list = document.getElementById('shop-list');

document.getElementById('shop-btn').onclick = () => modal.classList.add('open');
document.getElementById('shop-close').onclick = () => modal.classList.remove('open');
modal.addEventListener('click', e => { if (e.target === modal) modal.classList.remove('open'); });
document.addEventListener('keydown', e => { if (e.key === 'Escape') modal.classList.remove('open'); });

document.querySelectorAll('.tab').forEach(tab => {
  tab.onclick = () => showTab(tab.dataset.tab);
});

// ---- game state ----
const ITEMS = [
  { id: 'kiddie',  name: 'Script kiddie',    baseCost: 15,             dps: 1 },
  { id: 'hacker',  name: 'Hacker',           baseCost: 150,            dps: 6 },
  { id: 'botnet',  name: 'Botnet',           baseCost: 1500,           dps: 40 },
  { id: 'ai',      name: 'AI cracker',       baseCost: 15000,          dps: 250 },
  { id: 'leak',    name: 'Database leak',    baseCost: 150000,         dps: 1600 },
  { id: 'quantum', name: 'Quantum rig',      baseCost: 1500000,        dps: 10000 },
  { id: 'agi',     name: 'Rogue AGI',        baseCost: 15000000,       dps: 65000 },
  { id: 'sat',     name: 'Satellite uplink', baseCost: 150000000,      dps: 420000 },
  { id: 'orbital', name: 'Orbital mainframe',baseCost: 1500000000,     dps: 2700000 },
  { id: 'planet',  name: 'Planetary botnet', baseCost: 15000000000,    dps: 18000000 },
  { id: 'sim',     name: 'Simulation breaker',baseCost: 150000000000,  dps: 120000000 },
  { id: 'reality', name: 'Reality exploit',  baseCost: 1500000000000,  dps: 780000000 },
  { id: 'dyson',   name: 'Dyson server',      baseCost: 2e13, dps: 1.1e10 },
  { id: 'galaxy',  name: 'Galactic botnet',   baseCost: 3e14, dps: 1.5e11 },
  { id: 'timeloop',name: 'Time-loop miner',   baseCost: 5e15, dps: 2.5e12 },
  { id: 'multi',   name: 'Multiverse breach', baseCost: 1e17, dps: 4e13 },
];

const UPGRADES = [
  { id: 'keyboard', name: 'Mechanical keyboard', cost: 100,           desc: 'Click +1 each',        add: 1,         rep: true },
  { id: 'monitors', name: 'Dual monitors',       cost: 500,           desc: 'Click +6 each',        add: 6,         rep: true },
  { id: 'distro',   name: 'Custom Linux distro', cost: 5000,          desc: 'Click +40 each',       add: 40,        rep: true },
  { id: 'exploit',  name: 'Exploit kit',         cost: 100000,        desc: 'Click +400 each',      add: 400,       rep: true },
  { id: 'zeroday',  name: 'Zero-day script',     cost: 500000,        desc: 'One-time: clicks give +1% of Data/sec', pct: 0.01 },
  { id: 'neural',   name: 'Neural interface',    cost: 1000000,       desc: 'Click +2,500 each',    add: 2500,      rep: true },
  { id: 'fpga',     name: 'FPGA rig',            cost: 10000000,      desc: 'Click +16K each',      add: 16000,     rep: true },
  { id: 'rootkit',  name: 'Root kit',            cost: 50000000,      desc: 'One-time: clicks give +3% of Data/sec', pct: 0.03 },
  { id: 'asic',     name: 'Custom ASIC',         cost: 100000000,     desc: 'Click +100K each',     add: 100000,    rep: true },
  { id: 'relay',    name: 'Satellite relay',     cost: 1000000000,    desc: 'Click +700K each',     add: 700000,    rep: true },
  { id: 'chain',    name: 'Zero-click chain',    cost: 5000000000,    desc: 'One-time: clicks give +6% of Data/sec', pct: 0.06 },
  { id: 'mesh',     name: 'Planetary mesh',      cost: 10000000000,   desc: 'Click +4.5M each',     add: 4500000,   rep: true },
  { id: 'simhook',  name: 'Sim injector',        cost: 100000000000,  desc: 'Click +30M each',      add: 30000000,  rep: true },
  { id: 'realhook', name: 'Reality hook',        cost: 1000000000000, desc: 'Click +200M each',     add: 200000000, rep: true },
  { id: 'dysontap',  name: 'Dyson tap',      cost: 2e13, desc: 'Click +4B each',  add: 4e9,  rep: true },
  { id: 'galhook',   name: 'Galaxy hook',    cost: 3e14, desc: 'Click +60B each', add: 6e10, rep: true },
  { id: 'splice',    name: 'Time splice',    cost: 5e15, desc: 'Click +1T each',  add: 1e12, rep: true },
  { id: 'multitap',  name: 'Multiverse tap', cost: 1e17, desc: 'Click +20T each', add: 2e13, rep: true },
];
const UP_GROWTH = 1.25;   // price growth per repeat buy
// ---- key shop perks ----
const PERKS = [
  { id: 'lucky',     name: 'Lucky fingers',  desc: 'Crit chance +1%',            base: 3,  growth: 1.5, max: 10, now: () => 'crit ' + Math.round(critChance() * 100) + '%' },
  { id: 'heavy',     name: 'Heavy hitter',   desc: 'Crit multiplier +1x',        base: 2,  growth: 1.6, max: 15, now: () => 'crit x' + critMult() },
  { id: 'discount',  name: 'Bulk discount',  desc: 'Auto items cost 2% less',    base: 4,  growth: 1.5, max: 10, now: () => '-' + 2 * perk('discount') + '%' },
  { id: 'overclock', name: 'Overclock',      desc: 'Boost +2s longer, 4s less cooldown', base: 5, growth: 2, max: 5, now: () => boostLen() + 's / ' + boostCooldown() + 's cd' },
  { id: 'magnet',    name: 'Anomaly magnet', desc: 'Anomalies come sooner, last longer', base: 4, growth: 2, max: 5, now: () => '-' + 6 * perk('magnet') + '% wait' },
  { id: 'head',      name: 'Head start',     desc: 'Start rebirths with free data (x2.5 per level)', base: 3, growth: 1.6, max: 10, now: () => fmt(headStart()) + ' data' },
  { id: 'night',     name: 'Night shift',    desc: 'Offline earnings cap +2h',   base: 12, growth: 2.5, max: 4,  now: () => (offlineCap() / 3600) + 'h cap' },
  { id: 'forge',     name: 'Key forge',      desc: '+10% keys per rebirth',      base: 3,  growth: 1.7,          now: () => '+' + 10 * perk('forge') + '% keys' },
  { id: 'tuning',    name: 'Kernel tuning',  desc: '+5% all income',             base: 5,  growth: 2,            now: () => '+' + 5 * perk('tuning') + '% income' },
];

function perk(id) { return Number(state.perks[id]) || 0; }
function perkCost(p) { return Math.ceil(p.base * Math.pow(p.growth, perk(p.id))); }
function perkMaxed(p) { return p.max ? perk(p.id) >= p.max : false; }

function critChance() { return CRIT_CHANCE + 0.01 * perk('lucky') + tierSum('crit'); }
function critMult() { return CRIT_MULT + perk('heavy'); }
function boostLen() { return BOOST_LEN + 2 * perk('overclock'); }
function boostCooldown() { return Math.max(30, BOOST_CD - 4 * perk('overclock')); }
function headStart() { const n = perk('head'); return n ? Math.round(1000 * Math.pow(2.5, n - 1)) : 0; }
function offlineCap() { return OFFLINE_CAP + 7200 * perk('night'); }

function buyPerk(p) {
  if (perkMaxed(p)) return;
  const c = perkCost(p);
  if (state.keys < c) { fx.error(); return; }
  state.keys -= c;
  state.perks[p.id] = perk(p.id) + 1;
  recalcAll();
  updateSetup();
  save();
  fx.buy();
  render();
}

const ACHIEVEMENTS = [
  { id: 'first',     name: 'First blood',       desc: 'Click the laptop once',            test: () => state.clicks >= 1 },
  { id: 'hello',     name: 'Hello, world',      desc: 'Buy your first item',              test: () => ITEMS.some(i => state.owned[i.id] > 0) },
  { id: 'clicks100', name: 'Carpal tunnel',     desc: 'Click 100 times',                  test: () => state.clicks >= 100 },
  { id: 'clicks1k',  name: 'Mouse destroyer',   desc: 'Click 1,000 times',                test: () => state.clicks >= 1000 },
  { id: 'kilo',      name: 'Kilobyte club',     desc: 'Hold 1K data',                     test: () => state.data >= 1e3 },
  { id: 'mega',      name: 'Megabyte',          desc: 'Hold 1M data',                     test: () => state.data >= 1e6 },
  { id: 'giga',      name: 'Gigabyte',          desc: 'Hold 1B data',                     test: () => state.data >= 1e9 },
  { id: 'skids',     name: 'Skid army',         desc: 'Own 10 Script kiddies',            test: () => state.owned.kiddie >= 10 },
  { id: 'variety',   name: 'Full stack',        desc: 'Own at least one of every item',   test: () => ITEMS.every(i => state.owned[i.id] > 0) },
  { id: 'tinker',    name: 'Tinkerer',          desc: 'Buy 3 click upgrades',             test: () => UPGRADES.filter(u => state.bought[u.id]).length >= 3 },
  { id: 'oc',        name: 'Overclocked',       desc: 'Reach 100 data/sec',               test: () => state.dps >= 100 },
  { id: 'dc',        name: 'Data center',       desc: 'Reach 10K data/sec',               test: () => state.dps >= 1e4 },
  { id: 'agi',       name: 'It is alive',       desc: 'Buy a Rogue AGI',                  test: () => state.owned.agi >= 1 },
  { id: 'ghost', name: 'Ghost in the machine', desc: 'Catch a bonus anomaly', test: () => state.bonuses >= 1 },
  { id: 'tera',      name: 'Terabyte',            desc: 'Hold 1T data',                      test: () => state.data >= 1e12 },
  { id: 'peta',      name: 'Petabyte',            desc: 'Hold 1Qa data',                     test: () => state.data >= 1e15 },
  { id: 'life1b',    name: 'Data baron',          desc: 'Earn 1B data in total',             test: () => state.total >= 1e9 },
  { id: 'life1t',    name: 'Data emperor',        desc: 'Earn 1T data in total',             test: () => state.total >= 1e12 },
  { id: 'dps1m',     name: 'Server farm',         desc: 'Reach 1M data/sec',                 test: () => state.dps >= 1e6 },
  { id: 'dps1b',     name: 'Internet backbone',   desc: 'Reach 1B data/sec',                 test: () => state.dps >= 1e9 },
  { id: 'clicks10k', name: 'Repetitive strain',   desc: 'Click 10,000 times',                test: () => state.clicks >= 1e4 },
  { id: 'clicks100k',name: 'Clicker deity',       desc: 'Click 100,000 times',               test: () => state.clicks >= 1e5 },
  { id: 'skids50',   name: 'Skid horde',          desc: 'Own 50 Script kiddies',             test: () => state.owned.kiddie >= 50 },
  { id: 'skids100',  name: 'Skid apocalypse',     desc: 'Own 100 Script kiddies',            test: () => state.owned.kiddie >= 100 },
  { id: 'sat1',      name: 'Eyes in the sky',     desc: 'Buy a Satellite uplink',            test: () => state.owned.sat >= 1 },
  { id: 'reality1',  name: 'Glitch in the matrix',desc: 'Buy a Reality exploit',             test: () => state.owned.reality >= 1 },
  { id: 'wipe5',     name: 'Serial reformatter',  desc: 'Rebirth 5 times',            test: () => state.prestiges >= 5 },
  { id: 'wipe25',    name: 'Phoenix',             desc: 'Rebirth 25 times',           test: () => state.prestiges >= 25 },
  { id: 'keys100',   name: 'Keymaster',           desc: 'Earn 100 root keys in total',       test: () => state.keysEarned >= 100 },
  { id: 'bonus10',   name: 'Anomaly hunter',      desc: 'Catch 10 bonus anomalies',          test: () => state.bonuses >= 10 },
  { id: 'spree',     name: 'Click spree',         desc: 'Own 25 flat click upgrades total',  test: () => UPGRADES.reduce((s, u) => s + (u.rep ? upCount(u) : 0), 0) >= 25 },
  { id: 'totalacc',  name: 'Total access',        desc: 'Own both % click upgrades',         test: () => upCount(UPGRADES.find(u => u.id === 'zeroday')) > 0 && upCount(UPGRADES.find(u => u.id === 'rootkit')) > 0 },
  { id: 'life1qa',    name: 'Quadrillionaire',  desc: 'Earn 1Qa data in total',          test: () => state.total >= 1e15 },
  { id: 'life1qi',    name: 'Beyond counting',  desc: 'Earn 1Qi data in total',          test: () => state.total >= 1e18 },
  { id: 'life1sx',    name: 'Data god',         desc: 'Earn 1Sx data in total',          test: () => state.total >= 1e21 },
  { id: 'run1t',      name: 'Big run',          desc: 'Earn 1T data in a single run',    test: () => state.run >= 1e12 },
  { id: 'run1qa',     name: 'Marathon',         desc: 'Earn 1Qa data in a single run',   test: () => state.run >= 1e15 },
  { id: 'run1qi',     name: 'Ultramarathon',    desc: 'Earn 1Qi data in a single run',   test: () => state.run >= 1e18 },
  { id: 'dps1t',      name: 'Planet scale',     desc: 'Reach 1T data/sec',               test: () => state.dps >= 1e12 },
  { id: 'dps1qa',     name: 'Solar scale',      desc: 'Reach 1Qa data/sec',              test: () => state.dps >= 1e15 },
  { id: 'clicks250k', name: 'Click maniac',     desc: 'Click 250,000 times',             test: () => state.clicks >= 2.5e5 },
  { id: 'items100',   name: 'Hoarder',          desc: 'Own 100 of any one item',         test: () => ITEMS.some(i => state.owned[i.id] >= 100) },
  { id: 'all10',      name: 'Well rounded',     desc: 'Own 10 of every item',            test: () => ITEMS.every(i => state.owned[i.id] >= 10) },
  { id: 'all25',      name: 'Fully upgraded',   desc: 'Own 25 of every item',            test: () => ITEMS.every(i => state.owned[i.id] >= 25) },
  { id: 'wipe10',     name: 'Cycle of rebirth', desc: 'Rebirth 10 times',                test: () => state.prestiges >= 10 },
  { id: 'wipe50',     name: 'Eternal return',   desc: 'Rebirth 50 times',                test: () => state.prestiges >= 50 },
  { id: 'keys500',    name: 'Keyring',          desc: 'Earn 500 root keys in total',     test: () => state.keysEarned >= 500 },
  { id: 'perks20',    name: 'Power user',       desc: 'Own 20 perk levels',              test: () => PERKS.reduce((s, p) => s + perk(p.id), 0) >= 20 },
  { id: 'perkmax',    name: 'Maxed out',        desc: 'Max out a capped perk',           test: () => PERKS.some(p => p.max && perk(p.id) >= p.max) },
  { id: 'bonus50',    name: 'Anomaly addict',   desc: 'Catch 50 bonus anomalies',        test: () => state.bonuses >= 50 },
  { id: 'collector',  name: 'Collector',        desc: 'Own every click upgrade',         test: () => UPGRADES.every(u => upCount(u) > 0) },
  { id: 'trophy25',   name: 'Trophy hunter',    desc: 'Collect 25 trophies',             test: () => trophyCount() >= 25 },
  { id: 'wipe', name: 'Fresh install', desc: 'Rebirth for the first time', test: () => state.prestiges >= 1 },
  { id: 'dyson1',  name: 'Star eater',      desc: 'Buy a Dyson server',            test: () => state.owned.dyson >= 1 },
  { id: 'galaxy1', name: 'Milky way owned', desc: 'Buy a Galactic botnet',         test: () => state.owned.galaxy >= 1 },
  { id: 'time1',   name: 'Deja vu',         desc: 'Buy a Time-loop miner',         test: () => state.owned.timeloop >= 1 },
  { id: 'multi1',  name: 'Every timeline',  desc: 'Buy a Multiverse breach',       test: () => state.owned.multi >= 1 },
  { id: 'dps10qa', name: 'Galactic scale',  desc: 'Reach 10Qa data/sec',           test: () => state.dps >= 1e16 },
  { id: 'run1sx',  name: 'Endgame',         desc: 'Earn 1Sx data in a single run', test: () => state.run >= 1e21 },
];

// older "own everything" trophies only count the original items
const CORE_ITEMS = ITEMS.slice(0, 12), CORE_UPS = UPGRADES.slice(0, 14);
const CORE_TESTS = {
  variety:   () => CORE_ITEMS.every(i => state.owned[i.id] > 0),
  all10:     () => CORE_ITEMS.every(i => state.owned[i.id] >= 10),
  all25:     () => CORE_ITEMS.every(i => state.owned[i.id] >= 25),
  collector: () => CORE_UPS.every(u => upCount(u) > 0),
};
ACHIEVEMENTS.forEach(a => { if (CORE_TESTS[a.id]) a.test = CORE_TESTS[a.id]; });

const state = {
  played: 0, crits: 0, breaches: 0, bestRun: 0,
  data: 0, clickValue: 1, clickAdd: 0, clickPct: 0, dps: 0, clicks: 0,
  run: 0, total: 0, keys: 0, keysEarned: 0, perks: {}, prestiges: 0, bonuses: 0,
  owned: {}, seen: {}, bought: {}, ach: {},
};
ITEMS.forEach(i => { state.owned[i.id] = 0; state.seen[i.id] = false; });
UPGRADES.forEach(u => { state.bought[u.id] = false; });
ACHIEVEMENTS.forEach(a => { state.ach[a.id] = false; });

// ---- prestige math ----
const KEY_BONUS = 0.01;   // +1% income per lifetime root key
const KEY_DIV = 1e9;      // run earnings needed for the first key

const TROPHY_BONUS = 0.01;   // +1% income per trophy

function trophyCount() { return ACHIEVEMENTS.filter(a => state.ach[a.id]).length; }
function mult() { return 1 + KEY_BONUS * state.keysEarned + TROPHY_BONUS * trophyCount() + 0.05 * perk('tuning') + tierSum('inc'); }
function keysGain() { return Math.floor(Math.cbrt(state.run / KEY_DIV) * (1 + 0.10 * perk('forge'))); }
function earn(n) { state.data += n; state.run += n; state.total += n; }
ITEMS.forEach(i => { state.owned[i.id] = 0; state.seen[i.id] = false; });
UPGRADES.forEach(u => { state.bought[u.id] = false; });
ACHIEVEMENTS.forEach(a => { state.ach[a.id] = false; });
ITEMS.forEach(i => { state.owned[i.id] = 0; state.seen[i.id] = false; });
UPGRADES.forEach(u => { state.bought[u.id] = false; });

const dataEl = document.getElementById('data');
const dpsEl = document.getElementById('dps');
const hintEl = document.querySelector('.hint');
const center = document.querySelector('.center');

// ---- number formatting ----
const SUFFIXES = ['', 'K', 'M', 'B', 'T', 'Qa', 'Qi', 'Sx', 'Sp', 'Oc', 'No', 'Dc'];

function fmt(n) {
  if (n < 1000) return String(Math.floor(n));
  let tier = Math.min(Math.floor(Math.log10(n) / 3), SUFFIXES.length - 1);
  let scaled = n / Math.pow(1000, tier);
  let text = scaled.toFixed(scaled < 10 ? 2 : scaled < 100 ? 1 : 0);
  if (parseFloat(text) >= 1000 && tier < SUFFIXES.length - 1) {   // 999.9K -> 1M
    tier++;
    scaled = n / Math.pow(1000, tier);
    text = scaled.toFixed(2);
  }
  if (text.includes('.')) text = text.replace(/\.?0+$/, '');      // 1.50 -> 1.5
  return text + SUFFIXES[tier];
}

function fmtRate(n) {
  if (n < 1000) return n.toLocaleString(undefined, { maximumFractionDigits: 1 });
  return fmt(n);
}

// ---- clicking ----
function clickGain() {
  return (state.clickValue + state.clickAdd) * mult() + state.clickPct * state.dps;
}

function render() {
  dataEl.textContent = fmt(state.data);
  dpsEl.textContent = fmtRate(state.dps);
  hintEl.textContent = 'click to hack  (+' + fmtRate(clickGain()) + ')';
  updateShop();
  checkAch();
  updatePrestige();
  updateTier();
  updateUnlocks();
  updateGoal();
  updatePctRates();
  renderStats();
}

function floatText(text, x, y, cls) {
  const el = document.createElement('span');
  el.className = 'float' + (cls ? ' ' + cls : '');
  el.textContent = text;
  el.style.left = x + 'px';
  el.style.top = y + 'px';
  center.appendChild(el);
  el.addEventListener('animationend', () => el.remove());
}

const laptopEl = document.getElementById('laptop');
const CRIT_CHANCE = 0.05, CRIT_MULT = 5;

laptopEl.addEventListener('click', e => {
  state.clicks++;
  const crit = Math.random() < critChance();
  if (crit) state.crits++;
  const gain = clickGain() * (crit ? critMult() : 1);
  earn(gain);
  addProgress(CLICK_PTS);
  render();
  const r = center.getBoundingClientRect();
  const x = e.clientX - r.left;
  const y = e.clientY - r.top;
  floatText((crit ? 'CRIT +' : '+') + fmtRate(gain), x, y, crit ? 'crit' : '');
  fx.click();
  if (crit) { fx.crit(); fx.burst(center, x, y); }
  fx.burst(center, x, y);
  fx.glitch(laptopEl);
});

// ---- shop ----
const itemEls = {};
const upgradeEls = {};
let activeTab = 'auto';

let buyMode = 1;   // 1, 10 or 'max'

function cost(item, have = state.owned[item.id]) {
  const disc = 1 - 0.02 * perk('discount');
  return Math.ceil(item.baseCost * Math.pow(1.15, have) * disc);
}

// how many to buy in the current mode, and the total price
function bulk(priceAt, have) {
  const limit = buyMode === 'max' ? 1000 : buyMode;
  let n = 0, total = 0;
  while (n < limit) {
    const c = priceAt(have + n);
    if (buyMode === 'max' && total + c > state.data) break;
    total += c;
    n++;
  }
  if (!n) return { n: 1, total: priceAt(have) };
  return { n, total };
}
function itemBulk(item) { return bulk(h => cost(item, h), state.owned[item.id]); }
function upBulk(u) {
  return u.rep ? bulk(h => upCost(u, h), upCount(u)) : { n: 1, total: u.cost };
}

function buildModes() {
  const row = document.createElement('div');
  row.className = 'buy-modes';
  [1, 10, 'max'].forEach(m => {
    const b = document.createElement('button');
    b.className = 'btn' + (m === buyMode ? ' active' : '');
    b.textContent = m === 'max' ? 'Max' : 'x' + m;
    b.onclick = () => { buyMode = m; showTab(activeTab); };
    row.appendChild(b);
  });
  list.appendChild(row);
}

function recalcDps() {
  state.dps = ITEMS.reduce((sum, i) => sum + i.dps * state.owned[i.id], 0) * mult();
}

function buy(item) {
  const { n, total } = itemBulk(item);
  if (state.data < total) { fx.error(); return; }
  state.data -= total;
  state.owned[item.id] += n;
  recalcDps();
  updateSetup();
  fx.buy();
  render();
}

function upCount(u) { return Number(state.bought[u.id]) || 0; }
function upCost(u, have = upCount(u)) { return u.rep ? Math.ceil(u.cost * Math.pow(UP_GROWTH, have)) : u.cost; }
function upMaxed(u) { return !u.rep && upCount(u) >= 1; }

function buyUpgrade(u) {
  if (upMaxed(u)) return;
  const { n, total } = upBulk(u);
  if (state.data < total) { fx.error(); return; }
  state.data -= total;
  state.bought[u.id] = upCount(u) + n;
  recalcAll();
  updateSetup();
  fx.buy();
  render();
}

function buildItems() {
  buildModes();
  ITEMS.forEach(item => {
    const btn = document.createElement('button');
    btn.className = 'item';
    btn.innerHTML = `
      <span class="item-top"><span class="name"></span><span class="owned"></span></span>
      <span class="item-bottom"><span class="price"></span><span class="rate"></span></span>`;
    btn.onclick = () => buy(item);
    list.appendChild(btn);
    itemEls[item.id] = btn;
  });
}

function buildUpgrades() {
  buildModes();
  UPGRADES.forEach(u => {
    const btn = document.createElement('button');
    btn.className = 'item';
    btn.innerHTML = `
      <span class="item-top"><span>${u.name}</span><span class="owned"></span></span>
      <span class="item-bottom"><span class="price"></span><span class="rate">${u.desc}</span></span>`;
    btn.onclick = () => buyUpgrade(u);
    list.appendChild(btn);
    upgradeEls[u.id] = btn;
  });
}

function updateItems() {
  ITEMS.forEach(item => {
    const btn = itemEls[item.id];
    if (!btn) return;
    const c = cost(item);
    if (!state.seen[item.id] && state.data >= item.baseCost * 0.5) state.seen[item.id] = true;
    const seen = state.seen[item.id];
    btn.classList.toggle('locked', !seen);
    const buyN = itemBulk(item);
    btn.classList.toggle('can-buy', state.data >= buyN.total);
    btn.querySelector('.name').textContent = seen ? item.name : '???';
    btn.querySelector('.owned').textContent = 'x' + state.owned[item.id];
    btn.querySelector('.price').textContent = fmt(buyN.total) + ' data' + (buyN.n > 1 ? ' (x' + buyN.n + ')' : '');
    const pb = c / (item.dps * mult());
    btn.classList.toggle('slow', pb > 3600);
    btn.querySelector('.rate').textContent = seen ? '+' + fmtRate(item.dps) + '/s each · back in ' + fmtTime(pb) : 'locked';
  });
}

function updateUpgrades() {
  UPGRADES.forEach(u => {
    const btn = upgradeEls[u.id];
    if (!btn) return;
    const maxed = upMaxed(u);
    const n = upCount(u);
    const c = upCost(u);
    const clicks = u.add ? c / (u.add * mult()) : Infinity;
    const showPb = !maxed && u.add && isFinite(clicks);
    btn.classList.toggle('done', maxed);
    const buyN = upBulk(u);
    btn.classList.toggle('can-buy', !maxed && state.data >= buyN.total);
    btn.classList.toggle('slow', !!showPb && clicks > 5000);
    btn.querySelector('.owned').textContent = maxed ? 'OWNED' : (u.rep && n ? 'x' + n : '');
    btn.querySelector('.price').textContent = maxed ? '' : fmt(buyN.total) + ' data' + (buyN.n > 1 ? ' (x' + buyN.n + ')' : '');
    btn.querySelector('.rate').textContent = u.desc +
      (showPb ? ' · back in ' + fmt(Math.ceil(clicks)) + ' clicks' : '');
  });
}

function updateShop() {
  const canBuyItem = ITEMS.some(i => state.data >= cost(i));
  const canBuyUpgrade = UPGRADES.some(u => !upMaxed(u) && state.data >= upCost(u));
  const canBuyPerk = PERKS.some(p => !perkMaxed(p) && state.keys >= perkCost(p));
  document.getElementById('shop-badge').style.display =
    (canBuyItem || canBuyUpgrade || canBuyPerk) ? 'block' : 'none';
  if (activeTab === 'auto') updateItems();
  else if (activeTab === 'click') updateUpgrades();
  else if (activeTab === 'keys') updatePerks();
  else updateAch();
}

function showTab(name) {
  activeTab = name;
  document.querySelectorAll('.tab').forEach(t => {
    t.classList.toggle('active', t.dataset.tab === name);
  });
  list.innerHTML = '';
  if (name === 'auto') buildItems();
  else if (name === 'click') buildUpgrades();
  else if (name === 'keys') buildPerks();
  else buildAch();
  updateShop();
  updateTrophyTab();
}

const perkEls = {};

function buildPerks() {
  const info = document.createElement('p');
  info.className = 'muted';
  info.id = 'perk-info';
  list.appendChild(info);
  PERKS.forEach(p => {
    const btn = document.createElement('button');
    btn.className = 'item';
    btn.innerHTML = `
      <span class="item-top"><span>${p.name}</span><span class="owned"></span></span>
      <span class="item-bottom"><span class="price"></span><span class="rate"></span></span>`;
    btn.onclick = () => buyPerk(p);
    list.appendChild(btn);
    perkEls[p.id] = btn;
  });
}

function updatePerks() {
  const info = document.getElementById('perk-info');
  if (info) {
    info.textContent = state.keysEarned > 0
      ? 'keys to spend: ' + fmt(state.keys) + '   (lifetime ' + fmt(state.keysEarned) + ')'
      : 'rebirth to earn keys (needs 1B data in one run)';
  }
  PERKS.forEach(p => {
    const btn = perkEls[p.id];
    if (!btn) return;
    const maxed = perkMaxed(p);
    const n = perk(p.id);
    btn.classList.toggle('done', maxed);
    btn.classList.toggle('can-buy', !maxed && state.keys >= perkCost(p));
    btn.querySelector('.owned').textContent = maxed ? 'MAX' : (n ? 'Lv ' + n : '');
    btn.querySelector('.price').textContent = maxed ? '' : perkCost(p) + ' keys';
    btn.querySelector('.rate').textContent = p.desc + (n ? '  ·  now: ' + p.now() : '');
  });
}
// ---- trophies ----
const achEls = {};

function buildAch() {
  ACHIEVEMENTS.forEach(a => {
    const row = document.createElement('div');
    row.className = 'ach-row';
    row.innerHTML = `
      <span class="top"><span>${a.name}</span><span class="state"></span></span>
      <span class="desc">${a.desc}</span>`;
    list.appendChild(row);
    achEls[a.id] = row;
  });
}

function updateAch() {
  ACHIEVEMENTS.forEach(a => {
    const row = achEls[a.id];
    if (!row) return;
    const done = state.ach[a.id];
    row.classList.toggle('got', done);
    row.querySelector('.state').textContent = done ? 'UNLOCKED' : 'locked';
  });
}

function updateTrophyTab() {
  const n = ACHIEVEMENTS.filter(a => state.ach[a.id]).length;
  document.querySelector('[data-tab="ach"]').textContent = 'Trophies ' + n + '/' + ACHIEVEMENTS.length;
}

function unlockToast(a) {
  fx.trophy();
  const bonus = '+' + Math.round(TROPHY_BONUS * 100) + '% income';
  logLine('[+] trophy unlocked: ' + a.name + ' (' + bonus + ')');
  const t = document.createElement('div');
  t.className = 'toast ach';
  t.textContent = 'TROPHY: ' + a.name + '  (' + bonus + ')';
  document.body.appendChild(t);
  setTimeout(() => t.remove(), 5000);
}

function checkAch() {
  ACHIEVEMENTS.forEach(a => {
    if (state.ach[a.id] || !a.test()) return;
    state.ach[a.id] = true;
    unlockToast(a);
    updateTrophyTab();
    if (activeTab === 'ach') updateAch();
    recalcAll();
    updateSetup();
  });
}

function updateSetup() {
  const box = document.getElementById('setup-list');
  const mine = ITEMS.filter(i => state.owned[i.id] > 0);
  const ups = UPGRADES.filter(u => upCount(u) > 0);
  if (!mine.length && !ups.length) {
    box.innerHTML = '<p class="muted">nothing yet. open the shop.</p>';
    return;
  }
  let html = '';
  if (mine.length) {
    html += '<div class="setup-head">auto</div>' + mine.map(i => `
      <div class="setup-row">
        <span>${i.name}</span>
        <span>x${state.owned[i.id]}</span>
        <span class="rate">+${fmtRate(i.dps * state.owned[i.id] * mult())}/s</span>
      </div>`).join('');
  }
  if (ups.length) {
    html += '<div class="setup-head">click</div>' + ups.map(u => {
      const n = upCount(u);
      const eff = u.pct
        ? '<span class="pct-rate" data-pct="' + u.pct + '"></span>'
        : '+' + fmtRate(u.add * n * mult()) + '/click';
      return `
      <div class="setup-row">
        <span>${u.name}</span>
        <span>x${n}</span>
        <span class="rate">${eff}</span>
      </div>`;
    }).join('');
  }
  box.innerHTML = html;
  updatePctRates();
}

function updatePctRates() {
  document.querySelectorAll('.pct-rate').forEach(el => {
    el.textContent = '+' + fmtRate(Number(el.dataset.pct) * state.dps) + '/click';
  });
}

// ---- saving ----
const SAVE_KEY = 'rootaccess_save_v1';
const OFFLINE_CAP = 8 * 60 * 60;   // max seconds of offline earnings (8 hours)
let savedTime = 0;

function recalcAll() {
  recalcDps();
  state.clickAdd = UPGRADES.reduce((s, u) => s + (u.add ? u.add * upCount(u) : 0), 0);
  state.clickPct = UPGRADES.reduce((s, u) => s + (u.pct ? u.pct * upCount(u) : 0), 0);
}

function makeSnapshot() {
  return {
    v: 1,
    data: state.data,
    owned: state.owned,
    seen: state.seen,
    bought: state.bought,
    time: hiddenAt || Date.now(),
    played: state.played,
    crits: state.crits,
    breaches: state.breaches,
    bestRun: state.bestRun,
    clicks: state.clicks,
    ach: state.ach,
    run: state.run,
    total: state.total,
    keys: state.keys,
    keysEarned: state.keysEarned,
    perks: state.perks,
    prestiges: state.prestiges,
    bonuses: state.bonuses,
  };
}

function applySnapshot(s) {
  state.data = Number(s.data) || 0;
  savedTime = Number(s.time) || 0;
  ITEMS.forEach(i => {
    state.owned[i.id] = Number(s.owned && s.owned[i.id]) || 0;
    state.seen[i.id] = !!(s.seen && s.seen[i.id]);
  });
  UPGRADES.forEach(u => {
    state.bought[u.id] = Number(s.bought && s.bought[u.id]) || 0;
  });
  state.clicks = Number(s.clicks) || 0;
  ACHIEVEMENTS.forEach(a => { state.ach[a.id] = !!(s.ach && s.ach[a.id]); });
  state.run = Number(s.run) || 0;
  state.total = Number(s.total) || 0;
  state.keys = Number(s.keys) || 0;
  state.keysEarned = Math.max(Number(s.keysEarned) || 0, state.keys);   // old saves: current keys count as lifetime
  PERKS.forEach(p => { state.perks[p.id] = Number(s.perks && s.perks[p.id]) || 0; });
  state.prestiges = Number(s.prestiges) || 0;
  state.bonuses = Number(s.bonuses) || 0;
  state.played = Number(s.played) || 0;
  state.crits = Number(s.crits) || 0;
  state.breaches = Number(s.breaches) || 0;
  state.bestRun = Math.max(Number(s.bestRun) || 0, state.run);
}

function save() {
  try { localStorage.setItem(SAVE_KEY, JSON.stringify(makeSnapshot())); } catch (e) {}
}

function load() {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (raw) applySnapshot(JSON.parse(raw));
  } catch (e) {
    // broken or missing save: just start fresh
  }
}

function refreshAll() {
  recalcAll();
  save();
  showTab(activeTab);
  updateSetup();
  render();
}

function exportSave() {
  return 'RA1:' + btoa(JSON.stringify(makeSnapshot()));
}

function importSave(code) {
  try {
    code = code.trim();
    if (!code.startsWith('RA1:')) return false;
    const s = JSON.parse(atob(code.slice(4)));
    if (!s || typeof s !== 'object') return false;
    applySnapshot(s);
    refreshAll();
    return true;
  } catch (e) {
    return false;
  }
}

function resetGame() {
  ITEMS.forEach(i => { state.owned[i.id] = 0; state.seen[i.id] = false; });
  UPGRADES.forEach(u => { state.bought[u.id] = false; });
  state.clicks = 0;
  ACHIEVEMENTS.forEach(a => { state.ach[a.id] = false; });
  state.run = 0;
  state.total = 0;
  state.keys = 0;
  state.keysEarned = 0;
  PERKS.forEach(p => { state.perks[p.id] = 0; });
  state.prestiges = 0;
  state.bonuses = 0;
  state.played = 0;
  state.crits = 0;
  state.breaches = 0;
  state.bestRun = 0;
  state.data = 0;
  refreshAll();
}

// ---- save popup ----
const saveModal = document.getElementById('save-modal');
const saveText = document.getElementById('save-text');
const saveMsg = document.getElementById('save-msg');
const resetBtn = document.getElementById('reset-btn');
let resetTimer = null;

function disarmReset() {
  clearTimeout(resetTimer);
  resetBtn.classList.remove('armed');
  resetBtn.textContent = 'Reset';
}

function closeSaveModal() {
  saveModal.classList.remove('open');
  disarmReset();
}

document.getElementById('save-btn').onclick = () => {
  saveText.value = '';
  saveMsg.textContent = '';
  saveModal.classList.add('open');
};
document.getElementById('save-close').onclick = closeSaveModal;
saveModal.addEventListener('click', e => { if (e.target === saveModal) closeSaveModal(); });
document.addEventListener('keydown', e => { if (e.key === 'Escape') closeSaveModal(); });

document.getElementById('export-btn').onclick = () => {
  const code = exportSave();
  saveText.value = code;
  saveText.select();
  if (navigator.clipboard) {
    navigator.clipboard.writeText(code).then(
      () => { saveMsg.textContent = 'save code copied. keep it somewhere safe.'; },
      () => { saveMsg.textContent = 'copy the code from the box above.'; }
    );
  } else {
    saveMsg.textContent = 'copy the code from the box above.';
  }
};

document.getElementById('import-btn').onclick = () => {
  saveMsg.textContent = importSave(saveText.value) ? 'save imported.' : 'that code is not valid.';
};

resetBtn.onclick = () => {
  if (!resetBtn.classList.contains('armed')) {
    resetBtn.classList.add('armed');
    resetBtn.textContent = 'Click again to wipe';
    resetTimer = setTimeout(disarmReset, 4000);
    return;
  }
  disarmReset();
  resetGame();
  saveMsg.textContent = 'progress wiped.';
};

// ---- terminal log + welcome back ----
function logClass(text) {
  if (/trophy unlocked|unlocked:|hardware upgraded/.test(text)) return 'l-ach';
  if (text.startsWith('[!]')) return 'l-ach';
  if (text.startsWith('[-]')) return 'l-warn';
  if (text.startsWith('[*]')) return 'l-info';
  if (text.startsWith('>')) return 'l-cmd';
  return '';
}

function logLine(text) {
  const log = document.getElementById('log');
  const row = document.createElement('div');
  row.textContent = text;
  const cls = logClass(text);
  if (cls) row.className = cls;
  log.appendChild(row);
  while (log.children.length > 8) log.removeChild(log.firstChild);
}

function fmtTime(sec) {
  sec = Math.floor(sec);
  const h = Math.floor(sec / 3600);
  const m = Math.floor((sec % 3600) / 60);
  if (h > 0) return h + 'h ' + m + 'm';
  if (m > 0) return m + 'm ' + (sec % 60) + 's';
  return sec + 's';
}

function applyOffline(seconds) {
  seconds = Math.min(Math.max(seconds, 0), offlineCap());
  if (seconds < 10 || state.dps <= 0) return;
  const earned = state.dps * seconds;
  earn(earned);
  const msg = 'welcome back. away ' + fmtTime(seconds) + ', earned +' + fmt(earned) + ' data';
  logLine('[+] ' + msg);
  const toast = document.createElement('div');
  toast.className = 'toast';
  toast.textContent = msg;
  document.body.appendChild(toast);
  setTimeout(() => toast.remove(), 5000);
}

// save often, and handle the tab being hidden then shown again
let hiddenAt = document.hidden ? Date.now() : 0;
setInterval(save, 5000);
window.addEventListener('beforeunload', save);
document.addEventListener('visibilitychange', () => {
  if (document.hidden) {
    hiddenAt = Date.now();
    save();
  } else if (hiddenAt) {
    applyOffline((Date.now() - hiddenAt) / 1000);
    hiddenAt = 0;
    last = performance.now();   // stop the game loop counting that gap twice
  }
});

// ---- prestige ----
const prestigeBtn = document.getElementById('prestige-btn');
const keysLine = document.getElementById('keys-line');
let prestigeTimer = null;

const keyFillEl = document.getElementById('key-fill');
const keyNextEl = document.getElementById('key-next');

function keyProgress() {
  const f = 1 + 0.10 * perk('forge');
  const g = keysGain();
  const lo = g > 0 ? KEY_DIV * Math.pow(g / f, 3) : 0;
  const hi = KEY_DIV * Math.pow((g + 1) / f, 3);
  return { hi, p: Math.max(0, Math.min(1, (state.run - lo) / (hi - lo))) };
}
function updatePrestige() {
  const gain = keysGain();
  const kp = keyProgress();
  keysLine.textContent = 'keys ' + fmt(state.keys) + ' · bonus +' + Math.round(state.keysEarned * KEY_BONUS * 100) +
    '% · trophies +' + Math.round(trophyCount() * TROPHY_BONUS * 100) + '%';
  keyFillEl.style.transform = 'scaleX(' + kp.p + ')';
  keyNextEl.textContent = 'this run ' + fmt(state.run) + '  /  next key at ' + fmt(kp.hi);
  prestigeBtn.disabled = gain < 1;
  prestigeBtn.classList.toggle('ready', gain >= 1);
  if (!prestigeBtn.classList.contains('armed')) {
    prestigeBtn.textContent = gain < 1
      ? 'Rebirth (earn 1B first)'
      : 'Rebirth (+' + fmt(gain) + ' keys)';
  }
}

function disarmPrestige() {
  clearTimeout(prestigeTimer);
  prestigeBtn.classList.remove('armed');
}

function prestige() {
  const gain = keysGain();
  if (gain < 1) return;
  state.keys += gain;
  state.keysEarned += gain;
  state.prestiges++;
  state.data = headStart();
  state.run = 0;
  ITEMS.forEach(i => { state.owned[i.id] = 0; });
  UPGRADES.forEach(u => { state.bought[u.id] = false; });
  refreshAll();
  logLine('[*] rebirth complete. +' + fmt(gain) + ' root keys');
  fx.buy();
}

prestigeBtn.onclick = () => {
  if (keysGain() < 1) return;
  if (!prestigeBtn.classList.contains('armed')) {
    prestigeBtn.classList.add('armed');
    prestigeBtn.textContent = 'Click again to confirm';
    prestigeTimer = setTimeout(disarmPrestige, 4000);
    return;
  }
  disarmPrestige();
  prestige();
};

// ---- laptop tiers ----
const TIERS = [
  { at: 0,    name: 'old laptop',   perk: '' },
  { at: 1e6,  name: 'gaming rig',   perk: 'crit +3%',                   crit: 0.03 },
  { at: 1e9,  name: 'server rack',  perk: '+15% income',                inc: 0.15 },
  { at: 1e12, name: 'quantum core', perk: 'breach rewards +25%',        breach: 0.25 },
  { at: 1e15, name: 'orbital node', perk: 'anomalies +50%, 20% sooner', anomaly: 0.5, wait: 0.2 },
  { at: 1e18, name: 'singularity',  perk: '+25% income, crit +5%',      inc: 0.25, crit: 0.05 },
  { at: 1e21, name: 'multiverse core', perk: '+50% income', inc: 0.5 },
];
const tierEl = document.getElementById('tier-name');
const tierPerkEl = document.getElementById('tier-perk');
let curTier = -1;

function tierSum(key) {
  let s = 0;
  for (let i = 0; i <= curTier; i++) s += TIERS[i][key] || 0;
  return s;
}

const tierActiveEl = document.getElementById('tier-active');

function tierSummary() {
  const pct = k => Math.round(tierSum(k) * 100);
  const parts = [];
  if (tierSum('inc'))     parts.push('+' + pct('inc') + '% income');
  if (tierSum('crit'))    parts.push('crit +' + pct('crit') + '%');
  if (tierSum('breach'))  parts.push('breach rewards +' + pct('breach') + '%');
  if (tierSum('anomaly')) parts.push('anomalies +' + pct('anomaly') + '%');
  if (tierSum('wait'))    parts.push('anomalies ' + pct('wait') + '% sooner');
  return parts.length ? parts.join(', ') : 'none yet';
}
function updateTier() {
  let t = 0;
  TIERS.forEach((x, i) => { if (state.run >= x.at) t = i; });
  if (t === curTier) return;
  if (curTier !== -1 && t > curTier) {
    logLine('[+] hardware upgraded: ' + TIERS[t].name + ' (' + TIERS[t].perk + ')');
    fx.buy();
  }
  curTier = t;
  TIERS.forEach((_, i) => {
    laptopEl.classList.toggle('t' + i, i === t);
    laptopEl.classList.toggle('u' + i, i <= t);
  });
  tierEl.textContent = TIERS[t].name;
  tierActiveEl.textContent = 'hardware bonuses: ' + tierSummary();
  const nxt = TIERS[t + 1];
  tierPerkEl.textContent = nxt
    ? 'next: ' + nxt.name + ' at ' + fmt(nxt.at) + ' (' + nxt.perk + ')'
    : 'max tier reached';
  recalcAll();
  updateSetup();
}
// ---- leaderboard ----
const SB_URL = 'https://twzdbevqmxfbzrwqubgu.supabase.co';
const SB_KEY = 'sb_publishable_dbFxmM9NUsvmtVH2hw3SJg_IGxmCEWY';
const PLAYER_KEY = 'rootaccess_player';

const lbModal = document.getElementById('lb-modal');
const lbList = document.getElementById('lb-list');
const lbMsg = document.getElementById('lb-msg');
const lbNameIn = document.getElementById('lb-name');
let lbBoard = 'score';
let lastSubmittedTotal = -1;

function newId() {
  if (window.crypto && crypto.randomUUID) return crypto.randomUUID();
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, c => {
    const r = Math.random() * 16 | 0;
    return (c === 'x' ? r : (r & 3 | 8)).toString(16);
  });
}

let player = { id: newId(), name: '' };
try {
  const p = JSON.parse(localStorage.getItem(PLAYER_KEY));
  if (p && p.id) player = p;
} catch (e) {}

function savePlayer() {
  try { localStorage.setItem(PLAYER_KEY, JSON.stringify(player)); } catch (e) {}
}

function validName(n) { return /^[A-Za-z0-9_.\- ]{2,16}$/.test(n); }

async function submitScore() {
  if (!player.name || SB_URL.includes('YOUR-')) return;
  try {
    const res = await fetch(SB_URL + '/rest/v1/rpc/submit_score', {
      method: 'POST',
      headers: { apikey: SB_KEY, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        p_id: player.id,
        p_name: player.name,
        p_total: state.total,
        p_run: Math.min(state.run, state.total),
      }),
    });
    if (!res.ok) {
      const body = await res.text();
      if (body.includes('name rejected')) {
        lbMsg.textContent = 'that name is not allowed. pick another.';
        player.name = '';
        savePlayer();
        fx.error();
      } else {
        lbMsg.textContent = 'score not sent (error ' + res.status + ')';
      }
    }
  } catch (e) {
    lbMsg.textContent = 'offline: score not sent';
  }
}

async function loadBoard() {
  lbList.textContent = 'loading...';
  try {
    const url = SB_URL + '/rest/v1/scores?select=name,score,run_score&order=' +
      lbBoard + '.desc&limit=50';
    const res = await fetch(url, { headers: { apikey: SB_KEY } });
    if (!res.ok) throw new Error(res.status);
    const rows = await res.json();
    lbList.textContent = '';
    if (!rows.length) { lbList.textContent = 'no scores yet. be the first.'; return; }
    rows.forEach((r, i) => {
      const row = document.createElement('div');
      row.className = 'lb-row' + (r.name === player.name ? ' me' : '');
      const rank = document.createElement('span');
      rank.textContent = '#' + (i + 1);
      const nm = document.createElement('span');
      nm.textContent = r.name;
      const sc = document.createElement('span');
      sc.className = 'lb-score';
      sc.textContent = fmt(r[lbBoard]);
      row.append(rank, nm, sc);
      lbList.appendChild(row);
    });
  } catch (e) {
    lbList.textContent = 'could not load the board.';
  }
}

function openBoard() {
  lbNameIn.value = player.name;
  lbMsg.textContent = '';
  lbModal.classList.add('open');
  submitScore().then(loadBoard);
}

function closeBoard() { lbModal.classList.remove('open'); }

document.getElementById('lb-btn').onclick = openBoard;
document.getElementById('lb-close').onclick = closeBoard;
lbModal.addEventListener('click', e => { if (e.target === lbModal) closeBoard(); });
document.addEventListener('keydown', e => { if (e.key === 'Escape') closeBoard(); });

document.querySelectorAll('.lb-tab').forEach(t => {
  t.onclick = () => {
    lbBoard = t.dataset.board;
    document.querySelectorAll('.lb-tab').forEach(x => x.classList.toggle('active', x === t));
    loadBoard();
  };
});

document.getElementById('lb-save-name').onclick = () => {
  const n = lbNameIn.value.trim();
  if (!validName(n)) {
    lbMsg.textContent = 'name: 2-16 chars, letters, numbers, space . _ -';
    fx.error();
    return;
  }
  player.name = n;
  savePlayer();
  lbMsg.textContent = 'name saved.';
  submitScore().then(loadBoard);
};

// auto-submit once a minute while playing
setInterval(() => {
  if (document.hidden || !player.name || state.total === lastSubmittedTotal) return;
  lastSubmittedTotal = state.total;
  submitScore();
}, 60000);

// ---- guided next step ----
const goalEl = document.getElementById('goal');
const shopBtnEl = document.getElementById('shop-btn');
let lastGoal = null;

function bestPayback() {
  let best = Infinity;
  ITEMS.forEach(i => {
    if (!state.seen[i.id]) return;
    best = Math.min(best, cost(i) / (i.dps * mult()));
  });
  return best;
}

function currentGoal() {
  const kid = ITEMS[0];
  const items = ITEMS.reduce((s, i) => s + state.owned[i.id], 0);
  const ups = UPGRADES.reduce((s, u) => s + upCount(u), 0);
  if (state.clicks < 5 && items === 0) return { text: 'Click the laptop to earn data', shop: false };
  if (state.owned[kid.id] === 0) {
    return state.data >= cost(kid)
      ? { text: 'Open the SHOP (top right) and buy a Script kiddie. It earns data for you', shop: true }
      : { text: 'Keep clicking. You need ' + fmt(cost(kid)) + ' data for your first Script kiddie', shop: false };
  }
  if (items < 5) return { text: 'Buy more items in the shop. They earn data every second', shop: false };
  if (ups === 0) return { text: 'Try the Click tab in the shop. Upgrades make every click bigger', shop: false };
    if (UNLOCKS.terminal() && state.run < 1e6) return { text: 'Terminal (left): fill the target bar for a big payout. scan swaps the target', shop: false };
  if (state.prestiges === 0 && keysGain() >= 1) return { text: 'You can Rebirth now! It restarts your run but gives keys for permanent perks', shop: false };
  if (state.prestiges === 0 && state.run >= 5e8) return { text: 'Almost there: earn 1B data in one run, then Rebirth for permanent perks', shop: false };
  if (UNLOCKS.rebirth() && keysGain() >= 1 && bestPayback() > 3600) {
    return { text: 'Buying has slowed down. Rebirth now for +' + fmt(keysGain()) + ' keys (+' + Math.round(keysGain() * KEY_BONUS * 100) + '% income)', shop: false };
  }
  if (state.keys > 0 && PERKS.some(p => !perkMaxed(p) && state.keys >= perkCost(p))) {
    return { text: 'You have keys to spend. Open the shop, Keys tab', shop: false };
  }
  return { text: '', shop: false };
}

function updateGoal() {
  const g = currentGoal();
  if (g.text !== lastGoal) { goalEl.textContent = g.text; lastGoal = g.text; }
  shopBtnEl.classList.toggle('attn', g.shop);
}

// ---- progressive unlocks ----
const UNLOCKS = {
  terminal: () => state.total >= 1e3,
  hardware: () => state.total >= 1e5,
  rebirth:  () => state.total >= 1e8 || state.prestiges > 0,
  keys:     () => state.prestiges > 0,
};
const UNLOCK_MSG = {
  terminal: 'TERMINAL unlocked: breach targets for big payouts',
  hardware: 'HARDWARE bonuses unlocked: upgrade your laptop for perks',
  rebirth:  'REBIRTH unlocked: earn 1B in one run to get keys for permanent perks',
  keys:     'KEYS SHOP unlocked: spend keys on permanent perks',
};
let seenUnlocks = null;

function announceUnlock(k) {
  fx.trophy();
  logLine('[+] ' + UNLOCK_MSG[k]);
  const t = document.createElement('div');
  t.className = 'toast ach';
  t.textContent = UNLOCK_MSG[k];
  document.body.appendChild(t);
  setTimeout(() => t.remove(), 6000);
}

const runStatEl = document.getElementById('runstat');
const runvEl = document.getElementById('runv');

function updateUnlocks() {
  const now = {};
  Object.keys(UNLOCKS).forEach(k => { now[k] = UNLOCKS[k](); });
  if (seenUnlocks) {
    Object.keys(now).forEach(k => { if (now[k] && !seenUnlocks[k]) announceUnlock(k); });
  }
  seenUnlocks = now;
  document.querySelector('.terminal').classList.toggle('locked', !now.terminal);
  document.getElementById('tier-active').classList.toggle('hide', !now.hardware);
  document.getElementById('tier-perk').classList.toggle('hide', !now.hardware);
  document.querySelector('.prestige').classList.toggle('hide', !now.rebirth);
  document.querySelector('[data-tab="keys"]').classList.toggle('hide', !now.keys);
  runStatEl.classList.toggle('hide', !now.terminal);
  runvEl.textContent = fmt(state.run);
  if (!now.keys && activeTab === 'keys') showTab('auto');
}

// ---- stats popup ----
const statsModal = document.getElementById('stats-modal');
const statsList = document.getElementById('stats-list');
const closeStats = () => statsModal.classList.remove('open');
document.getElementById('stats-btn').onclick = () => { statsModal.classList.add('open'); renderStats(); };
document.getElementById('stats-close').onclick = closeStats;
statsModal.addEventListener('click', e => { if (e.target === statsModal) closeStats(); });
document.addEventListener('keydown', e => { if (e.key === 'Escape') closeStats(); });

function renderStats() {
  if (!statsModal.classList.contains('open')) return;
  const rows = [
    ['time played', fmtTime(state.played)],
    ['total data earned', fmt(state.total)],
    ['best run', fmt(Math.max(state.bestRun, state.run))],
    ['data per second', fmtRate(state.dps)],
    ['data per click', fmtRate(clickGain())],
    ['clicks', state.clicks.toLocaleString()],
    ['critical hits', state.crits.toLocaleString()],
    ['crit chance', Math.round(critChance() * 100) + '% (x' + critMult() + ')'],
    ['targets breached', state.breaches.toLocaleString()],
    ['anomalies caught', state.bonuses.toLocaleString()],
    ['rebirths', state.prestiges.toLocaleString()],
    ['keys earned', fmt(state.keysEarned)],
    ['trophies', trophyCount() + ' / ' + ACHIEVEMENTS.length],
  ];
  statsList.innerHTML = rows.map(r =>
    '<div class="stat-row"><span>' + r[0] + '</span><b>' + r[1] + '</b></div>').join('');
}

load();
updateTier();   // set tier first so offline earnings get its bonus
recalcAll();
if (savedTime) applyOffline((Date.now() - savedTime) / 1000);
showTab('auto');
updateSetup();
render();

// ---- bonus events ----
const BONUS_LIFE = 9000;          // ms the anomaly stays on screen
let bonusTimer = rand(30, 60);    // seconds until the first one
let bonusEl = null;

function rand(a, b) { return a + Math.random() * (b - a); }
function bonusWait() { return rand(60, 120) * Math.max(0.3, 1 - 0.06 * perk('magnet') - tierSum('wait')); }
function bonusLife() { return BONUS_LIFE + 1500 * perk('magnet'); }

function bonusReward() {
  return Math.max(clickGain() * 30, state.dps * 45, 25) * (1 + tierSum('anomaly'));
}

function spawnBonus() {
  const btn = document.createElement('button');
  btn.className = 'bonus';
  btn.textContent = '[ ANOMALY ]';
  btn.style.left = rand(8, 78) + 'vw';
  btn.style.top = rand(18, 75) + 'vh';
  document.body.appendChild(btn);
  bonusEl = btn;
  logLine('[!] anomaly detected. grab it.');
  fx.anomaly();

  const gone = setTimeout(() => {
    if (bonusEl !== btn) return;
    btn.remove();
    bonusEl = null;
    logLine('[-] anomaly lost');
    bonusTimer = bonusWait();
  }, bonusLife());

  btn.onclick = () => {
    clearTimeout(gone);
    const gain = bonusReward();
    earn(gain);
    state.bonuses++;
    btn.remove();
    bonusEl = null;
    bonusTimer = bonusWait();
    fx.buy();
    logLine('[+] anomaly cracked: +' + fmt(gain) + ' data');
    const t = document.createElement('div');
    t.className = 'toast';
    t.textContent = 'BONUS +' + fmt(gain) + ' data';
    document.body.appendChild(t);
    setTimeout(() => t.remove(), 5000);
  };
}

function bonusTick(dt) {
  if (!UNLOCKS.terminal() || document.hidden || bonusEl) return;
  bonusTimer -= dt;
  if (bonusTimer <= 0) spawnBonus();
}

// ---- terminal: breach targets + commands ----
const TARGETS = [
  { name: 'wifi.router', size: 1,   pay: 1   },   // quick, small
  { name: 'cafe.pos',    size: 1.3, pay: 2   },   // decent
  { name: 'school.db',   size: 1.8, pay: 1.8 },   // meh, slow for the pay
  { name: 'bank.db',     size: 2.5, pay: 5   },   // juicy
  { name: 'gov.vault',   size: 4,   pay: 7   },   // slow but huge
];
const CLICK_PTS = 0.01;     // progress per click (size-1 target)
const PASSIVE_PTS = 0.008;  // progress per second while you have income
const BOOST_UNLOCK = 150;   // clicks needed to unlock boost
const BOOST_LEN = 10, BOOST_CD = 60, BOOST_MULT = 3, SCAN_CD = 15;

const tNameEl = document.getElementById('target-name');
const tRewardEl = document.getElementById('target-reward');
const tBarEl = document.getElementById('target-bar');
const tPctEl = document.getElementById('target-pct');
const cmdEl = document.getElementById('cmd');

let target = pickTarget(null);
let progress = 0, boostLeft = 0, boostCd = 0, scanCd = 0;

function pickTarget(exclude) {
  let t;
  do { t = TARGETS[Math.floor(Math.random() * TARGETS.length)]; } while (t === exclude);
  return t;
}

function targetReward() {
  return Math.max(state.dps * 90, clickGain() * 60) * target.pay * (1 + tierSum('breach'));
}

function addProgress(pts) {
  if (!UNLOCKS.terminal()) return;
  const speed = boostLeft > 0 ? BOOST_MULT : 1;
  progress += pts * speed / target.size;
  if (progress >= 1) breach();
}

function breach() {
  const gain = targetReward();
  earn(gain);
  state.breaches++;
  logLine('[+] ' + target.name + ' breached: +' + fmt(gain) + ' data');
  fx.breach();
  progress = 0;
  target = pickTarget(target);
}

function updateBreach() {
  tNameEl.textContent = 'target: ' + target.name;
  tRewardEl.textContent = 'reward ' + fmt(targetReward());
  tBarEl.style.transform = 'scaleX(' + Math.min(progress, 1) + ')';
  tBarEl.classList.toggle('boosted', boostLeft > 0);
  const speed = boostLeft > 0 ? BOOST_MULT : 1;
  const perSec = state.dps > 0 ? PASSIVE_PTS * speed / target.size : 0;
  const eta = perSec > 0 ? fmtTime((1 - progress) / perSec) : 'needs income';
  tPctEl.textContent = Math.floor(progress * 100) + '% breached  |  idle ETA ' + eta +
    (boostLeft > 0 ? '   [BOOST ' + Math.ceil(boostLeft) + 's]' : '');
}

function breachTick(dt) {
  boostLeft = Math.max(0, boostLeft - dt);
  boostCd = Math.max(0, boostCd - dt);
  scanCd = Math.max(0, scanCd - dt);
  if (state.dps > 0) addProgress(PASSIVE_PTS * dt);
  updateBreach();
}

const COMMANDS = {
  help() {
    logLine('[*] commands:');
    logLine('    scan  - new target (resets progress)');
    logLine('    boost - 3x breach speed');
  },
  scan() {
    if (scanCd > 0) { logLine('[-] scan cooling down: ' + Math.ceil(scanCd) + 's'); return; }
    target = pickTarget(target);
    progress = 0;
    scanCd = SCAN_CD;
    logLine('[*] new target: ' + target.name + ' (progress reset)');
  },
  boost() {
    if (state.clicks < BOOST_UNLOCK) {
      logLine('[-] boost locked: ' + (BOOST_UNLOCK - state.clicks) + ' more clicks'); return;
    }
    if (boostLeft > 0) { logLine('[-] boost already running'); return; }
    if (boostCd > 0) { logLine('[-] boost cooling down: ' + Math.ceil(boostCd) + 's'); return; }
    boostLeft = boostLen();
    boostCd = boostLeft + boostCooldown();   // cooldown counts down while it runs
    fx.buy();
    logLine('[+] boost on: ' + BOOST_MULT + 'x for ' + boostLen() + 's');
  },
};

cmdEl.addEventListener('keydown', e => {
  if (e.key !== 'Enter') return;
  const word = cmdEl.value.trim().toLowerCase();
  cmdEl.value = '';
  if (!word) return;
  logLine('> ' + word);
  if (Object.prototype.hasOwnProperty.call(COMMANDS, word)) COMMANDS[word]();
  else logLine('[-] unknown command. type help');
});

// ---- game loop ----
let last = performance.now();
function loop(now) {
  const dt = Math.min((now - last) / 1000, 1);   // seconds since last frame (max 1)
  last = now;
  earn(state.dps * dt);
  state.played += dt;
  state.bestRun = Math.max(state.bestRun, state.run);
  bonusTick(dt);
  breachTick(dt);
  render();
  requestAnimationFrame(loop);
}
requestAnimationFrame(loop);

// ---- tap command buttons ----
document.addEventListener('click', e => {
  const b = e.target.closest('[data-cmd]');
  if (!b) return;
  const name = b.dataset.cmd;
  logLine('> ' + name);
  COMMANDS[name]();
});

// ---- how to play ----
const HELP_KEY = 'rootaccess_help_seen';
const helpModal = document.getElementById('help-modal');

function openHelp() { helpModal.classList.add('open'); }
function closeHelp() {
  helpModal.classList.remove('open');
  try { localStorage.setItem(HELP_KEY, '1'); } catch (e) {}
}

document.getElementById('help-btn').onclick = openHelp;
document.getElementById('help-ok').onclick = closeHelp;
document.getElementById('help-close').onclick = closeHelp;
helpModal.addEventListener('click', e => { if (e.target === helpModal) closeHelp(); });
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && helpModal.classList.contains('open')) closeHelp();
});

try { if (!localStorage.getItem(HELP_KEY)) openHelp(); } catch (e) { openHelp(); }

// ---- low effects ----
const LOWFX_KEY = 'rootaccess_lowfx';
const lowfxBox = document.getElementById('lowfx');

function setLowFx(on, store) {
  document.body.classList.toggle('lowfx', on);
  lowfxBox.checked = on;
  if (store) { try { localStorage.setItem(LOWFX_KEY, on ? '1' : '0'); } catch (e) {} }
}

let savedFx = null;
try { savedFx = localStorage.getItem(LOWFX_KEY); } catch (e) {}
setLowFx(savedFx === null ? matchMedia('(prefers-reduced-motion: reduce)').matches : savedFx === '1', false);
lowfxBox.onchange = () => setLowFx(lowfxBox.checked, true);