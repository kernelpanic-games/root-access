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
    list.textContent = tab.dataset.tab === 'auto'
      ? 'auto items coming soon'
      : 'click upgrades coming soon';
  };
});

// ---- game state ----
const state = { data: 0, clickValue: 1, dps: 0 };

const dataEl = document.getElementById('data');
const dpsEl = document.getElementById('dps');
const center = document.querySelector('.center');

function render() {
  dataEl.textContent = Math.floor(state.data).toLocaleString();
  dpsEl.textContent = state.dps.toLocaleString(undefined, { maximumFractionDigits: 1 });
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

document.getElementById('laptop').addEventListener('click', e => {
  state.data += state.clickValue;
  render();
  const r = center.getBoundingClientRect();
  floatText('+' + state.clickValue, e.clientX - r.left, e.clientY - r.top);
});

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