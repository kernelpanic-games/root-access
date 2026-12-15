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
  { id: 'kiddie', name: 'Script kiddie', baseCost: 15,  dps: 0.1 },
  { id: 'hacker', name: 'Hacker',        baseCost: 100, dps: 1 },
];

const state = { data: 0, clickValue: 1, dps: 0, owned: {} };
ITEMS.forEach(i => { state.owned[i.id] = 0; });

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

render();

// ---- shop ----
const itemEls = {};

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
  fx.buy();
  render();
}

function buildShop() {
  list.innerHTML = '';
  ITEMS.forEach(item => {
    const btn = document.createElement('button');
    btn.className = 'item';
    btn.innerHTML = `
      <span class="item-top"><span>${item.name}</span><span class="owned"></span></span>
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
    btn.classList.toggle('can-buy', state.data >= c);
    btn.querySelector('.owned').textContent = 'x' + state.owned[item.id];
    btn.querySelector('.price').textContent = c.toLocaleString() + ' data';
    btn.querySelector('.rate').textContent = '+' + item.dps + '/s each';
  });
}

buildShop();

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