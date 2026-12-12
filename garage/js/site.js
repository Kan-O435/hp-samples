// スライドメニュー、ライトボックス、スクロール表示、見本用フォーム
(() => {
  const nav = document.querySelector('.nav');
  const toggle = document.querySelector('.menu-btn');
  const setMenu = (open) => {
    nav.classList.toggle('is-open', open);
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'メニューを閉じる' : 'メニューを開く');
    toggle.firstElementChild.textContent = open ? 'close' : 'menu';
  };
  toggle.addEventListener('click', () => setMenu(!nav.classList.contains('is-open')));
  nav.addEventListener('click', (e) => { if (e.target.closest('a')) setMenu(false); });
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && nav.classList.contains('is-open')) { setMenu(false); toggle.focus(); } });

  const box = document.querySelector('dialog.lightbox');
  if (box) {
    document.querySelectorAll('[data-lightbox]').forEach((b) => b.addEventListener('click', () => {
      const img = b.querySelector('img');
      box.querySelector('img').src = img.currentSrc || img.src;
      box.querySelector('img').alt = img.alt;
      box.querySelector('p').textContent = b.dataset.caption || img.alt;
      box.showModal();
    }));
    box.addEventListener('click', (e) => { if (e.target === box || e.target.closest('button')) box.close(); });
  }

  if ('IntersectionObserver' in window) {
    const seen = new IntersectionObserver((list) => list.forEach((x) => {
      if (x.isIntersecting) { x.target.classList.add('is-in'); seen.unobserve(x.target); }
    }), { threshold: 0.15 });
    document.querySelectorAll('.reveal').forEach((el) => seen.observe(el));
  }

  document.querySelectorAll('form[data-sample]').forEach((f) => f.addEventListener('submit', (e) => {
    e.preventDefault();
    f.querySelector('[role="status"]').textContent = '見本サイトのため、送信はされません。';
  }));
})();
