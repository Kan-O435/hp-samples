// トップページ: 設定されたプロフィールURLだけを、リンクとして表示する
(() => {
  const list = document.getElementById('profile-links');
  const links = (window.PROFILE_LINKS || []).filter((l) => {
    try { return l.url && new URL(l.url).protocol === 'https:'; } catch (e) { return false; }
  });
  if (!list) return;
  if (!links.length) { list.remove(); return; }
  links.forEach((l) => {
    const li = document.createElement('li');
    const a = document.createElement('a');
    a.className = 'btn btn--ghost';
    a.href = l.url;
    a.rel = 'noopener';
    a.textContent = l.name + 'のプロフィールを見る';
    li.appendChild(a);
    list.appendChild(li);
  });
})();
