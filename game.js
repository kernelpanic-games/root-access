const modal = document.getElementById('shop-modal');
const list = document.getElementById('shop-list');

document.getElementById('shop-btn').onclick = () => modal.classList.add('open');
document.getElementById('shop-close').onclick = () => modal.classList.remove('open');
modal.addEventListener('click', e => { if (e.target === modal) modal.classList.remove('open'); });
document.addEventListener('keydown', e => { if (e.key === 'Escape') modal.classList.remove('open'); });

document.querySelectorAll('.tab').forEach(tab => {
  tab.onclick = () => {
    document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
    tab.classList.add('active');
    if (tab.dataset.tab === 'auto') { buildShop(); updateShop(); }
    else { list.textContent = 'click upgrades coming soon'; }
  };
});

// ---- game state ----
const ITEMS = [
  { id: 'kiddie',  name: 'Script kiddie',  baseCost: 15,       dps: 1 },
  { id: 'hacker',  name: 'Hacker',         baseCost: 150,      dps: 6 },
  { id: 'botnet',  name: 'Botnet',         baseCost: 1500,     dps: 40 },
  { id: 'ai',      name: 'AI cracker',     baseCost: 15000,    dps: 250 },
  { id: 'leak',    name: 'Database leak',  baseCost: 150000,   dps: 1600 },
  { id: 'quantum', name: 'Quantum rig',    baseCost: 1500000,  dps: 10000 },
  { id: 'agi',     name: 'Rogue AGI',      baseCost: 15000000, dps: 65000 },
];

const state = { data: 0, clickValue: 1, dps: 0, owned: {}, seen: {} };
ITEMS.forEach(i => { state.owned[i.id] = 0; state.seen[i.id] = false; });
const dataEl = document.getElementById('data');
const dpsEl = document.getElementById('dps');
const center = document.querySelector('.center');

function render() {
  dataEl.textContent = Math.floor(state.data).toLocaleString();
  dpsEl.textContent = state.dps.toLocaleString(undefined, { maximumFractionDigits: 1 });
  updateShop();
}

function floatText(text, x, y) {
  const el = document.createElement('span');
  el.className = 'float';
  el.textContent = text;
  el.style.left = x + 'px';
  el.style.top = y + 'px';
  center.appendChild(el);
  el.addEventListener('animationend', () => el.remove());
}

const laptopEl = document.getElementById('laptop');
laptopEl.addEventListener('click', e => {
  state.data += state.clickValue;
  render();
  const r = center.getBoundingClientRect();
  const x = e.clientX - r.left;
  const y = e.clientY - r.top;
  floatText('+' + state.clickValue, x, y);
  fx.click();
  fx.burst(center, x, y);
  fx.glitch(laptopEl);
});


// ---- shop ----
const itemEls = {};

function fmtRate(n) {
  return n.toLocaleString(undefined, { maximumFractionDigits: 1 });
}

function cost(item) {
  return Math.ceil(item.baseCost * Math.pow(1.15, state.owned[item.id]));
}

function recalcDps() {
  state.dps = ITEMS.reduce((sum, i) => sum + i.dps * state.owned[i.id], 0);
}

function buy(item) {
  const c = cost(item);
  if (state.data < c) { fx.error(); return; }
  state.data -= c;
  state.owned[item.id]++;
  recalcDps();
  updateSetup();
  fx.buy();
  render();
}

function buildShop() {
  list.innerHTML = '';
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

function updateShop() {
  document.getElementById('shop-badge').style.display =
    ITEMS.some(i => state.data >= cost(i)) ? 'block' : 'none';
  ITEMS.forEach(item => {
    const btn = itemEls[item.id];
    if (!btn) return;
    const c = cost(item);
    // reveal an item once you're halfway to affording it
    if (!state.seen[item.id] && state.data >= item.baseCost * 0.5) state.seen[item.id] = true;
    const seen = state.seen[item.id];
    btn.classList.toggle('locked', !seen);
    btn.classList.toggle('can-buy', state.data >= c);
    btn.querySelector('.name').textContent = seen ? item.name : '???';
    btn.querySelector('.owned').textContent = 'x' + state.owned[item.id];
    btn.querySelector('.price').textContent = c.toLocaleString() + ' data';
    btn.querySelector('.rate').textContent = seen ? '+' + fmtRate(item.dps) + '/s each' : 'locked';
  });
}

function updateSetup() {
  const box = document.getElementById('setup-list');
  const mine = ITEMS.filter(i => state.owned[i.id] > 0);
  if (!mine.length) {
    box.innerHTML = '<p class="muted">nothing yet. open the shop.</p>';
    return;
  }
  box.innerHTML = mine.map(i => `
    <div class="setup-row">
      <span>${i.name}</span>
      <span>x${state.owned[i.id]}</span>
      <span class="rate">+${fmtRate(i.dps * state.owned[i.id])}/s</span>
    </div>`).join('');
}

buildShop();
updateSetup();
render();

// ---- game loop ----
let last = performance.now();
function loop(now) {
  const dt = (now - last) / 1000;   // seconds since last frame
  last = now;
  state.data += state.dps * dt;
  render();
  requestAnimationFrame(loop);
}
requestAnimationFrame(loop);