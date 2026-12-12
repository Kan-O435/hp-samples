// 3サイト共通のスクリプト: スライドメニュー、ライトボックス、スクロール表示、見本用の操作とフォーム
// 初期化が終わってから <html> に js クラスを付ける(読み込みに失敗したときは、メニューを隠さない)
(() => {
  const root = document.documentElement;
  const $ = (sel, scope = document) => scope.querySelector(sel);
  const $$ = (sel, scope = document) => Array.from(scope.querySelectorAll(sel));

  // --- スライドメニュー ---
  const nav = $('.nav');
  const toggle = $('.menu-btn');
  if (nav && toggle) {
    if (!nav.id) nav.id = 'site-nav';
    toggle.setAttribute('aria-controls', nav.id);
    const isOpen = () => nav.classList.contains('is-open');
    const setMenu = (open, returnFocus = false) => {
      nav.classList.toggle('is-open', open);
      toggle.setAttribute('aria-expanded', String(open));
      toggle.setAttribute('aria-label', open ? 'メニューを閉じる' : 'メニューを開く');
      if (toggle.firstElementChild) toggle.firstElementChild.textContent = open ? 'close' : 'menu';
      if (returnFocus) toggle.focus();
    };
    toggle.addEventListener('click', () => setMenu(!isOpen()));
    nav.addEventListener('click', (e) => { if (e.target.closest('a')) setMenu(false); });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && isOpen()) setMenu(false, true);
    });
    document.addEventListener('click', (e) => {
      if (isOpen() && !nav.contains(e.target) && !toggle.contains(e.target)) setMenu(false);
    });
    // 閉じている間は、中のリンクにキーボードで入れないようにする(スマホ幅のときだけ)
    const syncInert = () => {
      const closedOnPhone = !isOpen() && getComputedStyle(toggle).display !== 'none';
      nav.toggleAttribute('inert', closedOnPhone);
    };
    new MutationObserver(syncInert).observe(nav, { attributes: true, attributeFilter: ['class'] });
    addEventListener('resize', syncInert);
    root.classList.add('js');
    syncInert();
  }

  // --- ライトボックス: 閉じたら、開いたボタンにフォーカスを戻す ---
  const box = $('dialog.lightbox');
  if (box && typeof box.showModal === 'function') {
    const boxImg = $('img', box);
    const boxText = $('p', box);
    const closeBtn = $('button', box);
    let opener = null;
    $$('[data-lightbox]').forEach((b) => b.addEventListener('click', () => {
      const img = $('img', b);
      if (!img || !boxImg) return;
      opener = b;
      boxImg.src = img.currentSrc || img.src;
      boxImg.alt = img.alt;
      if (boxText) boxText.textContent = b.dataset.caption || img.alt;
      box.showModal();
      if (closeBtn) closeBtn.focus();
    }));
    box.addEventListener('click', (e) => { if (e.target === box || e.target.closest('button')) box.close(); });
    box.addEventListener('close', () => { if (opener) opener.focus(); opener = null; });
  }

  // --- スクロールで現れる動き: 使えない環境でも内容は最初から見えている ---
  if ('IntersectionObserver' in window) {
    const seen = new IntersectionObserver((list) => list.forEach((x) => {
      if (x.isIntersecting) { x.target.classList.add('is-in'); seen.unobserve(x.target); }
    }), { threshold: 0.15 });
    $$('.reveal').forEach((el) => seen.observe(el));
  }

  // --- 画面下の固定ボタン: 最初の画面に同じボタンがあるあいだは出さない ---
  const fixbar = $('.fixbar');
  const hero = $('.hero');
  if (fixbar && hero && 'IntersectionObserver' in window) {
    new IntersectionObserver(([x]) => fixbar.classList.toggle('is-on', !x.isIntersecting)).observe(hero);
  }

  // --- 見本用の操作: 予約などのボタンは、実際には何も起こさず説明を出す ---
  $$('[data-sample-action]').forEach((btn) => btn.addEventListener('click', () => {
    const note = btn.parentElement && $('.sample-note', btn.parentElement);
    if (note) note.textContent = btn.dataset.sampleAction;
  }));

  // --- 「この内容で相談する」: リンクを押すと、フォームの項目を選んでおく ---
  $$('[data-fill]').forEach((a) => a.addEventListener('click', () => {
    const [sel, value] = a.dataset.fill.split('=');
    const field = $(sel);
    if (field) field.value = value;
  }));

  // --- 見本用フォーム: 入力チェックはするが、送信はしない ---
  $$('form[data-sample]').forEach((form) => {
    form.noValidate = true;
    const status = $('[role="status"]', form);
    const fields = $$('input, select, textarea', form);
    const errorOf = (field) => {
      let el = form.querySelector('[data-error-for="' + field.id + '"]');
      if (!el) {
        el = document.createElement('span');
        el.className = 'field-error';
        el.dataset.errorFor = field.id;
        el.id = field.id + '-error';
        field.insertAdjacentElement('afterend', el);
      }
      return el;
    };
    const check = (field) => {
      const el = errorOf(field);
      if (field.dataset.digits) {
        const range = field.dataset.digits.split(',').map(Number);
        const digits = field.value.replace(/[-\s]/g, '');
        const good = !field.value || (/^[0-9]+$/.test(digits) && digits.length >= range[0] && digits.length <= range[range.length - 1]);
        field.setCustomValidity(good ? '' : field.title);
      }
      const ok = field.checkValidity();
      field.toggleAttribute('aria-invalid', !ok);
      if (ok) {
        el.textContent = '';
        field.removeAttribute('aria-describedby');
      } else {
        el.textContent = field.validity.valueMissing ? 'この項目は必須です。' : (field.title || '入力内容を確認してください。');
        field.setAttribute('aria-describedby', el.id);
      }
      return ok;
    };
    fields.forEach((f) => {
      f.addEventListener('input', () => { if (f.hasAttribute('aria-invalid')) check(f); });
      f.addEventListener('blur', () => { if (f.value) check(f); });
    });
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const bad = fields.filter((f) => !check(f));
      if (!status) return;
      if (bad.length) {
        status.textContent = '入力内容を確認してください(' + bad.length + '件)。';
        bad[0].focus();
        return;
      }
      status.textContent = '入力内容に問題はありません。見本サイトのため、送信はされません。';
    });
  });
})();
