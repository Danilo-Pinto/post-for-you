/* post-for-you — feed (redesign)
   Preserved from the original:
   - token / user in localStorage
   - first try: GET ./view_posts.php (axios), same as before
   - posts have { id, photo, title, author }
   Changed:
   - No token + no backend = demo mode (picsum posts) so the preview works
     without PHP/MySQL. With a token and a working backend, the real feed loads.
   - Likes / comments / saved are local-only (localStorage, app/common.js),
     because there is no likes/comments endpoint in the PHP API. */

(function () {
  'use strict';

  var token = localStorage.getItem('token');
  var user = localStorage.getItem('user') || 'danilo';
  var demoMode = PFY.isDemo() || !token;

  var feedEl = document.querySelector('.feed');
  var cardList = document.querySelector('.cards');
  var storiesEl = document.querySelector('.stories');
  var bannerEl = document.querySelector('.demo-banner');
  var currentUserEl = document.querySelector('.topbar-avatar');
  var searchOverlay = document.getElementById('search-overlay');
  var searchInput = document.getElementById('search-input');
  var searchResults = document.getElementById('search-results');
  var storyViewer = document.getElementById('story-viewer');
  var reelsViewer = document.getElementById('reels-viewer');
  var postMenuOverlay = document.getElementById('post-menu-overlay');

  var posts = [];
  var menuPostId = null;
  var reelsIndex = 0;

  if (currentUserEl) {
    currentUserEl.textContent = PFY.initials(user);
    currentUserEl.title = user;
  }

  function showDemoBanner() {
    if (bannerEl) bannerEl.classList.add('show');
  }

  function renderStories() {
    if (!storiesEl) return;
    var authors = [];
    posts.forEach(function (p) { if (authors.indexOf(p.author) === -1) authors.push(p.author); });
    var seen = PFY.getSeenStories();
    var html = ''
      + '<div class="story" data-story-user="' + PFY.escapeHTML(user) + '">'
      + '<div class="story-ring"><span class="story-initials">' + PFY.initials(user) + '</span>'
      + '<span class="story-add">+</span></div>'
      + '<div class="story-name muted">Seu story</div></div>';
    authors.forEach(function (author) {
      html += '<div class="story" data-story-user="' + PFY.escapeHTML(author) + '">'
        + '<div class="story-ring' + (seen[author] ? ' seen' : '') + '">'
        + '<span class="story-initials">' + PFY.initials(author) + '</span></div>'
        + '<div class="story-name">' + PFY.escapeHTML(author) + '</div></div>';
    });
    storiesEl.innerHTML = html;
    storiesEl.querySelectorAll('.story').forEach(function (el) {
      el.addEventListener('click', function () { openStory(el.getAttribute('data-story-user')); });
    });
  }

  function postHTML(post) {
    var liked = PFY.isLiked(post.id);
    var saved = PFY.isSaved(post.id);
    var comments = PFY.commentsFor(post.id);
    var firstComments = comments.slice(0, 2).map(function (c, i) {
      return '<div class="comment-item"><b>' + PFY.escapeHTML(c.user) + '</b> '
        + PFY.escapeHTML(c.text)
        + (c.user === user ? ' <button class="comment-del" data-post="' + PFY.escapeHTML(post.id) + '" data-idx="' + i + '">Excluir</button>' : '')
        + '</div>';
    }).join('');
    var commentsLink = comments.length > 2
      ? '<button class="post-comments-link" data-comments-for="' + PFY.escapeHTML(post.id) + '">Ver todos os ' + comments.length + ' comentários</button>'
      : (comments.length === 2 ? '' : '');

    return ''
      + '<article class="post" data-post-id="' + PFY.escapeHTML(post.id) + '">'
      + '<div class="post-header">'
      + '<div class="post-avatar">' + PFY.avatarHTML(post.author) + '</div>'
      + '<div class="post-who"><div class="post-user">' + PFY.escapeHTML(post.author) + '</div>'
      + '<div class="post-time">' + PFY.escapeHTML(post.created || 'agora') + '</div></div>'
      + '<button class="post-menu" data-menu-for="' + PFY.escapeHTML(post.id) + '" aria-label="Mais opções"><i class="material-icons">more_horiz</i></button>'
      + '</div>'
      + '<img class="post-img" src="' + PFY.escapeHTML(post.photo) + '" alt="' + PFY.escapeHTML(post.title) + '" loading="lazy" data-like-dbl="' + PFY.escapeHTML(post.id) + '">'
      + '<div class="post-actions">'
      + '<button class="action-btn' + (liked ? ' liked' : '') + '" data-like="' + PFY.escapeHTML(post.id) + '" aria-label="Curtir"><i class="material-icons">' + (liked ? 'favorite' : 'favorite_border') + '</i></button>'
      + '<button class="action-btn" data-comment-focus="' + PFY.escapeHTML(post.id) + '" aria-label="Comentar"><i class="material-icons">chat_bubble_outline</i></button>'
      + '<button class="action-btn" data-share="' + PFY.escapeHTML(post.id) + '" aria-label="Compartilhar"><i class="material-icons">send</i></button>'
      + '<span class="action-spacer"></span>'
      + '<button class="action-btn' + (saved ? ' saved' : '') + '" data-save="' + PFY.escapeHTML(post.id) + '" aria-label="Salvar"><i class="material-icons">' + (saved ? 'bookmark' : 'bookmark_border') + '</i></button>'
      + '</div>'
      + '<div class="post-likes" data-likes-for="' + PFY.escapeHTML(post.id) + '">' + PFY.likesCount(post) + ' curtidas</div>'
      + '<div class="post-caption"><b>' + PFY.escapeHTML(post.author) + '</b> ' + PFY.escapeHTML(post.title) + '</div>'
      + commentsLink
      + '<div class="comments-list" data-comments-list="' + PFY.escapeHTML(post.id) + '">' + firstComments + '</div>'
      + '<div class="add-comment">'
      + '<span class="mini-avatar">' + PFY.initials(user) + '</span>'
      + '<input type="text" placeholder="Adicionar um comentário..." data-comment-input="' + PFY.escapeHTML(post.id) + '">'
      + '<button class="post-comment-btn" data-comment-send="' + PFY.escapeHTML(post.id) + '">Publicar</button>'
      + '</div>'
      + '</article>';
  }

  function renderFeed() {
    if (!posts.length) {
      cardList.innerHTML = '<div class="empty-state"><i class="material-icons">photo_camera</i>'
        + '<h2>Ainda não há publicações</h2><p>Quando você ou alguém postar uma foto, ela aparece aqui.</p>'
        + '<p><a href="profile.html">Criar sua primeira publicação</a></p></div>';
      return;
    }
    cardList.innerHTML = posts.map(postHTML).join('');
    bindPostEvents();
  }

  function refreshPost(postId) {
    var post = posts.find(function (p) { return p.id === postId; });
    var article = cardList.querySelector('[data-post-id="' + CSS.escape(postId) + '"]');
    if (!post || !article) return;
    var fresh = document.createElement('div');
    fresh.innerHTML = postHTML(post);
    article.replaceWith(fresh.firstChild);
    bindPostEvents();
  }

  function bindPostEvents() {
    cardList.querySelectorAll('[data-like]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var id = btn.getAttribute('data-like');
        var nowLiked = PFY.toggleLike(id);
        if (nowLiked) PFY.toast('Curtido ❤️');
        refreshPost(id);
      });
    });
    cardList.querySelectorAll('[data-like-dbl]').forEach(function (img) {
      img.addEventListener('dblclick', function () {
        var id = img.getAttribute('data-like-dbl');
        if (!PFY.isLiked(id)) { PFY.toggleLike(id); PFY.toast('Curtido ❤️'); refreshPost(id); }
      });
    });
    cardList.querySelectorAll('[data-save]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var id = btn.getAttribute('data-save');
        var nowSaved = PFY.toggleSaved(id);
        PFY.toast(nowSaved ? 'Salvo nos seus favoritos' : 'Removido dos salvos');
        refreshPost(id);
      });
    });
    cardList.querySelectorAll('[data-share]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var id = btn.getAttribute('data-share');
        var post = posts.find(function (p) { return p.id === id; });
        PFY.copyText(window.location.origin + window.location.pathname + '#post-' + id, 'Link copiado!');
        if (post) PFY.toast('Link de @' + post.author + ' copiado!');
      });
    });
    cardList.querySelectorAll('[data-menu-for]').forEach(function (btn) {
      btn.addEventListener('click', function () { openPostMenu(btn.getAttribute('data-menu-for')); });
    });
    cardList.querySelectorAll('[data-comment-focus]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var id = btn.getAttribute('data-comment-focus');
        var input = cardList.querySelector('[data-comment-input="' + CSS.escape(id) + '"]');
        if (input) input.focus();
      });
    });
    cardList.querySelectorAll('[data-comment-input]').forEach(function (input) {
      var id = input.getAttribute('data-comment-input');
      var sendBtn = cardList.querySelector('[data-comment-send="' + CSS.escape(id) + '"]');
      input.addEventListener('input', function () {
        if (sendBtn) sendBtn.classList.toggle('show', input.value.trim().length > 0);
      });
      input.addEventListener('keydown', function (e) { if (e.key === 'Enter') sendComment(id); });
      if (sendBtn) sendBtn.addEventListener('click', function () { sendComment(id); });
    });
    cardList.querySelectorAll('[data-comments-for]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var id = btn.getAttribute('data-comments-for');
        var list = cardList.querySelector('[data-comments-list="' + CSS.escape(id) + '"]');
        if (!list) return;
        var all = PFY.commentsFor(id);
        list.innerHTML = all.map(function (c, i) {
          return '<div class="comment-item"><b>' + PFY.escapeHTML(c.user) + '</b> ' + PFY.escapeHTML(c.text)
            + (c.user === user ? ' <button class="comment-del" data-post="' + PFY.escapeHTML(id) + '" data-idx="' + i + '">Excluir</button>' : '') + '</div>';
        }).join('');
        btn.style.display = 'none';
        bindCommentDeletes();
      });
    });
    bindCommentDeletes();
  }

  function bindCommentDeletes() {
    cardList.querySelectorAll('.comment-del').forEach(function (btn) {
      btn.addEventListener('click', function () {
        PFY.deleteComment(btn.getAttribute('data-post'), parseInt(btn.getAttribute('data-idx'), 10));
        refreshPost(btn.getAttribute('data-post'));
      });
    });
  }

  function sendComment(id) {
    var input = cardList.querySelector('[data-comment-input="' + CSS.escape(id) + '"]');
    if (!input || !input.value.trim()) return;
    PFY.addComment(id, user, input.value.trim());
    refreshPost(id);
    PFY.toast('Comentário publicado');
  }

  // ---- Post menu (•••) ----
  function openPostMenu(id) {
    menuPostId = id;
    var post = posts.find(function (p) { return p.id === id; });
    var isMine = post && post.author === user;
    document.getElementById('post-menu-body').innerHTML = ''
      + '<div class="menu-list">'
      + '<button data-menu-action="copy">Copiar link</button>'
      + '<button data-menu-action="goto">Ir para o perfil de @' + PFY.escapeHTML(post ? post.author : '') + '</button>'
      + (isMine ? '<button class="danger" data-menu-action="delete">Excluir publicação</button>' : '')
      + '<button data-menu-action="close">Cancelar</button>'
      + '</div>';
    postMenuOverlay.classList.add('show');
    postMenuOverlay.querySelectorAll('[data-menu-action]').forEach(function (btn) {
      btn.addEventListener('click', function () { handleMenuAction(btn.getAttribute('data-menu-action')); });
    });
  }
  function closePostMenu() { postMenuOverlay.classList.remove('show'); menuPostId = null; }
  function handleMenuAction(action) {
    if (!menuPostId) return closePostMenu();
    var id = menuPostId;
    var post = posts.find(function (p) { return p.id === id; });
    if (action === 'copy') { PFY.copyText(window.location.origin + window.location.pathname + '#post-' + id, 'Link copiado!'); }
    if (action === 'goto') { window.location = './profile.html'; }
    if (action === 'delete' && post) { deletePost(post); }
    closePostMenu();
  }
  function deletePost(post) {
    if (String(post.id).indexOf('demo-') === 0) {
      posts = posts.filter(function (p) { return p.id !== post.id; });
      renderFeed(); renderStories();
      PFY.toast('Publicação de demonstração removida');
      return;
    }
    if (!token) return;
    var params = new URLSearchParams();
    params.append('id_post', post.id);
    axios.post('./delete_post.php', params, { headers: { 'Authorization': token } })
      .then(function () { posts = posts.filter(function (p) { return p.id !== post.id; }); renderFeed(); renderStories(); PFY.toast('Publicação excluída'); })
      .catch(function () { PFY.toast('Não foi possível excluir. Tente novamente.'); });
  }

  // ---- Story viewer ----
  var storyTimer = null;
  function openStory(author) {
    var authorPosts = posts.filter(function (p) { return p.author === author; });
    var post = authorPosts[0] || { id: 'story-' + author, author: author, title: '', photo: 'https://picsum.photos/seed/post-for-you-story-' + encodeURIComponent(author) + '/600/800', created: 'agora' };
    PFY.markStorySeen(author);
    document.getElementById('story-viewer-user').textContent = author;
    document.getElementById('story-viewer-avatar').textContent = PFY.initials(author);
    document.getElementById('story-viewer-img').src = post.photo;
    storyViewer.classList.add('show');
    var bar = storyViewer.querySelector('.story-progress span i');
    if (bar) { bar.style.transition = 'none'; bar.style.width = '0'; void bar.offsetWidth; bar.style.transition = 'width 5s linear'; bar.style.width = '100%'; }
    clearTimeout(storyTimer);
    storyTimer = setTimeout(closeStory, 5000);
    renderStories();
  }
  function closeStory() {
    storyViewer.classList.remove('show');
    clearTimeout(storyTimer);
  }

  // ---- Search ----
  function openSearch() {
    searchOverlay.classList.add('show');
    if (searchInput) searchInput.focus();
    renderSearch('');
  }
  function closeSearch() { searchOverlay.classList.remove('show'); }
  function renderSearch(q) {
    if (!searchResults) return;
    var query = (q || '').toLowerCase().trim();
    var found = posts.filter(function (p) {
      return !query || p.author.toLowerCase().indexOf(query) !== -1 || (p.title || '').toLowerCase().indexOf(query) !== -1;
    });
    searchResults.innerHTML = found.length
      ? found.map(function (p) { return '<img src="' + PFY.escapeHTML(p.photo) + '" alt="' + PFY.escapeHTML(p.title) + '" data-search-post="' + PFY.escapeHTML(p.id) + '">'; }).join('')
      : '<p style="grid-column: 1 / -1; color: var(--muted); font-size: 14px; text-align: center; padding: 20px 0;">Nenhum resultado para "' + PFY.escapeHTML(q) + '"</p>';
    searchResults.querySelectorAll('[data-search-post]').forEach(function (img) {
      img.addEventListener('click', function () {
        closeSearch();
        var article = cardList.querySelector('[data-post-id="' + CSS.escape(img.getAttribute('data-search-post')) + '"]');
        if (article) article.scrollIntoView({ behavior: 'smooth', block: 'center' });
      });
    });
  }

  // ---- Reels ----
  function openReels() {
    if (!posts.length) { PFY.toast('Ainda não há reels'); return; }
    reelsIndex = 0;
    showReel();
    reelsViewer.classList.add('show');
  }
  function closeReels() { reelsViewer.classList.remove('show'); }
  function showReel() {
    var post = posts[reelsIndex % posts.length];
    document.getElementById('reels-img').src = post.photo;
    document.getElementById('reels-caption').innerHTML = '<b>@' + PFY.escapeHTML(post.author) + '</b> ' + PFY.escapeHTML(post.title);
    var likeBtn = document.getElementById('reels-like');
    likeBtn.classList.toggle('liked', PFY.isLiked(post.id));
    likeBtn.querySelector('.material-icons').textContent = PFY.isLiked(post.id) ? 'favorite' : 'favorite_border';
  }

  // ---- Load: real API first, demo fallback ----
  function loadDemo(reason) {
    demoMode = true;
    posts = PFY.DEMO_POSTS.map(function (p, i) { return PFY.normalisePost(p, i); });
    showDemoBanner();
    renderStories();
    renderFeed();
    if (reason) console.info('[post-for-you] modo demonstração:', reason);
  }

  function loadFeed() {
    cardList.innerHTML = '<div class="loading">Carregando publicações...</div>';
    if (demoMode) { loadDemo('sem login / modo demonstração ativo'); return; }
    axios.get('./view_posts.php').then(function (res) {
      var data = Array.isArray(res.data) ? res.data : [];
      if (!data.length) { loadDemo('API respondeu sem publicações'); return; }
      posts = data.map(function (p, i) { return PFY.normalisePost(p, i); });
      renderStories();
      renderFeed();
    }).catch(function () {
      loadDemo('API localhost indisponível');
    });
  }

  // ---- Static wiring ----
  document.getElementById('logo-home').addEventListener('click', function () { window.scrollTo({ top: 0, behavior: 'smooth' }); });
  document.getElementById('top-notifications').addEventListener('click', function () { PFY.toast('Sem notificações novas'); });
  document.getElementById('top-messages').addEventListener('click', function () { PFY.toast('Mensagens em breve'); });
  document.getElementById('nav-home').addEventListener('click', function () { window.scrollTo({ top: 0, behavior: 'smooth' }); });
  document.getElementById('nav-search').addEventListener('click', openSearch);
  document.getElementById('nav-create').addEventListener('click', function () { window.location = './profile.html#create'; });
  document.getElementById('nav-reels').addEventListener('click', openReels);
  document.getElementById('nav-profile').addEventListener('click', function () { window.location = './profile.html'; });
  document.getElementById('search-close').addEventListener('click', closeSearch);
  searchOverlay.addEventListener('click', function (e) { if (e.target === searchOverlay) closeSearch(); });
  if (searchInput) searchInput.addEventListener('input', function () { renderSearch(searchInput.value); });
  document.getElementById('story-close').addEventListener('click', closeStory);
  storyViewer.addEventListener('click', function (e) { if (e.target === storyViewer) closeStory(); });
  document.getElementById('post-menu-close').addEventListener('click', closePostMenu);
  postMenuOverlay.addEventListener('click', function (e) { if (e.target === postMenuOverlay) closePostMenu(); });
  document.getElementById('reels-close').addEventListener('click', closeReels);
  document.getElementById('reels-next').addEventListener('click', function () { reelsIndex++; showReel(); });
  document.getElementById('reels-prev').addEventListener('click', function () { reelsIndex = (reelsIndex + posts.length - 1) % posts.length; showReel(); });
  document.getElementById('reels-like').addEventListener('click', function () {
    var post = posts[reelsIndex % posts.length];
    PFY.toggleLike(post.id);
    showReel();
  });
  document.getElementById('demo-login-link').addEventListener('click', function (e) {
    e.preventDefault();
    PFY.setDemo(false);
    window.location = './login.html';
  });

  loadFeed();
})();
