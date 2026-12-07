(() => {
  'use strict';
  const root = document.documentElement;
  const toggle = document.getElementById('dark-toggle');
  function updateToggle() {
    const dark = root.dataset.theme === 'dark';
    toggle.setAttribute('aria-label', dark ? '切换浅色模式' : '切换深色模式');
    toggle.setAttribute('aria-pressed', String(dark));
    toggle.title = dark ? '切换浅色模式' : '切换深色模式';
  }
  if (toggle) {
    updateToggle();
    toggle.addEventListener('click', () => {
      const theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
      root.dataset.theme = theme;
      try { localStorage.setItem('theme', theme); } catch (_) { /* Storage may be disabled. */ }
      updateToggle();
    });
  }

  const escape = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
  const href = post => '/' + post.path.replace(/post\.md$/, '');
  const date = post => post.date.replaceAll('-', '.');
  const summary = post => (post.excerpt || '').trim() || '这篇笔记还没有摘要，点击阅读原文。';
  const category = post => post.category || '学习笔记';
  async function get(url, type = 'json') {
    const response = await fetch(url);
    if (!response.ok) throw new Error('HTTP ' + response.status);
    return type === 'json' ? response.json() : response.text();
  }
  function showError(container, retry) {
    container.replaceChildren();
    const message = document.createElement('p');
    message.className = 'status-note';
    message.textContent = '内容暂时加载失败。';
    const button = document.createElement('button');
    button.className = 'retry-button';
    button.textContent = '重新加载';
    button.addEventListener('click', retry);
    message.append(button);
    container.append(message);
  }
  function card(post, i) {
    const colors = ['', 'sand', 'blue'];
    return `<article class="post-card"><a href="${escape(href(post))}">
      <div class="note-cover ${colors[i % 3]}" aria-hidden="true"><span class="cover-title">${escape(post.topic || post.title)}</span><span class="cover-caption">${escape(post.caption || 'Study notes')}</span></div>
      <div class="card-body"><div class="card-meta"><span class="tag">${escape(category(post))}</span><time datetime="${escape(post.date)}">${date(post)}</time></div>
      <h3>${escape(post.title)}</h3><p class="excerpt">${escape(summary(post))}</p>
      <div class="card-bottom"><span>${escape(post.topic || '学习笔记')}</span><span class="read-more">阅读 <span aria-hidden="true">↗</span></span></div></div></a></article>`;
  }
  function row(post, i) {
    return `<li class="note-row"><a href="${escape(href(post))}"><span class="note-number">${String(i + 1).padStart(2, '0')}</span><span class="note-title">${escape(post.title)}<span class="note-subtitle">${escape(post.topic || category(post))}</span></span><span class="tag">${escape(category(post))}</span><time class="note-date" datetime="${escape(post.date)}">${date(post)}</time><span class="note-arrow" aria-hidden="true">→</span></a></li>`;
  }
  function renderHome(posts) {
    document.getElementById('post-list').innerHTML = posts.length ? posts.slice(0, 3).map(card).join('') : '<p class="status-note">暂无文章</p>';
    document.getElementById('note-list').innerHTML = posts.map(row).join('');
    document.getElementById('note-count').textContent = `${posts.length} 篇记录`;
  }
  function renderArchive(posts) {
    document.getElementById('archive-count').textContent = `共 ${posts.length} 篇记录，按年份收在这里。`;
    const years = [...new Set(posts.map(post => post.date.slice(0, 4)))];
    document.getElementById('archive-content').innerHTML = years.length ? years.map(year => {
      const entries = posts.filter(post => post.date.startsWith(year));
      return `<section class="archive-group" aria-labelledby="year-${year}"><h2 class="archive-year" id="year-${year}">${year}<span class="year-count">${entries.length} 篇记录</span></h2><ul class="archive-list">${entries.map(post => `<li class="archive-item"><a href="${escape(href(post))}"><time class="date" datetime="${escape(post.date)}">${post.date.slice(5).replace('-', '.')}</time><span class="archive-title">${escape(post.title)}<span class="note-subtitle">${escape(post.topic || category(post))}</span></span><span aria-hidden="true">↗</span></a></li>`).join('')}</ul></section>`;
    }).join('') : '<p class="status-note">暂无文章</p>';
  }
  async function renderPost(posts) {
    const index = posts.findIndex(post => post.slug === document.body.dataset.slug);
    const post = posts[index];
    const body = document.getElementById('post-body');
    if (!post) { body.textContent = '文章未找到，请返回归档查看其他笔记。'; return; }
    document.getElementById('post-title').textContent = post.title;
    document.getElementById('post-meta').textContent = `${date(post)} · zhdu · ${category(post)}`;
    const markdown = await get('/' + post.path, 'text');
    // Markdown is authored in this repository, not submitted by visitors.
    if (!window.marked) throw new Error('Markdown renderer unavailable');
    body.innerHTML = marked.parse(markdown);
    const newer = posts[index - 1];
    const older = posts[index + 1];
    document.getElementById('post-nav').innerHTML =
      (newer ? `<a class="prev" href="${escape(href(newer))}"><small>← 上一篇</small>${escape(newer.title)}</a>` : '') +
      (older ? `<a class="next" href="${escape(href(older))}"><small>下一篇 →</small>${escape(older.title)}</a>` : '');
  }
  async function load() {
    const page = document.body.dataset.page;
    const container = document.getElementById(page === 'home' ? 'post-list' : page === 'archive' ? 'archive-content' : 'post-body');
    if (!container) return;
    container.setAttribute('aria-busy', 'true');
    try {
      const posts = (await get('/posts/posts.json')).slice().reverse().sort((a, b) => b.date.localeCompare(a.date));
      if (page === 'home') renderHome(posts);
      else if (page === 'archive') renderArchive(posts);
      else await renderPost(posts);
    } catch (error) {
      console.error('Blog content could not be loaded:', error);
      showError(container, load);
    } finally {
      container.setAttribute('aria-busy', 'false');
    }
  }
  load();
})();
