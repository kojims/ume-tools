(() => {
  const menu = document.querySelector('.chapter-menu');
  const form = document.querySelector('.search');
  const results = document.querySelector('.search-results');
  const status = results.querySelector('.search-status');
  const list = results.querySelector('ul');
  const desktop = matchMedia('(min-width: 48rem)');
  const japanese = document.documentElement.lang === 'ja';
  const updateMenu = () => { menu.open = desktop.matches; };
  updateMenu();
  desktop.addEventListener('change', updateMenu);
  form.hidden = false;

  let index;
  const normalize = value => value.normalize('NFKC').toLocaleLowerCase();
  let request = 0;
  form.addEventListener('submit', async event => {
    event.preventDefault();
    const current = ++request;
    const words = normalize(form.querySelector('input').value).trim().split(/\s+/u).filter(Boolean);
    list.replaceChildren();
    results.hidden = !words.length;
    if (!words.length) return;
    status.textContent = japanese ? '検索中…' : 'Searching…';
    try {
      if (!index) {
        const response = await fetch(document.body.dataset.searchIndex);
        if (!response.ok) throw new Error('Search index unavailable');
        index = await response.json();
      }
      if (current !== request) return;
      const matches = index.filter(page => {
        const haystack = normalize(page.title + ' ' + page.text);
        return words.every(word => haystack.includes(word));
      });
      status.textContent = matches.length
        ? (japanese ? `${matches.length} ページ` : `${matches.length} matching pages`)
        : (japanese ? '一致するページがありません。' : 'No matching pages.');
      for (const page of matches) {
        const item = document.createElement('li');
        const link = document.createElement('a');
        const publishedPath = new URL(page.url).pathname;
        const currentPath = new URL(document.body.dataset.searchIndex, location.href).pathname;
        link.href = currentPath.split('/uvtool/manual/assets/')[0] + publishedPath.replace(/^\/ume-tools/, '');
        link.textContent = page.title;
        item.append(link);
        list.append(item);
      }
    } catch {
      if (current === request) status.textContent = japanese ? '検索を読み込めません。目次をお使いください。' : 'Search is unavailable. Use the guide contents.';
    }
  });
})();
