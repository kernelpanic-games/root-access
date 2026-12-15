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