/* post-for-you — profile (redesign)
   Preserved from the original:
   - token / user in localStorage; logout clears storage and goes to login.html
   - load: GET ./profile.php with Authorization header
   - create: POST ./create_post.php (FormData image + title, Authorization)
   - delete: POST ./delete_post.php (id_post, Authorization)
   - create modal fields keep the same ids: #title, #file, #post
   Changed:
   - No token / API unreachable = demo mode (picsum posts) so the page previews
     without PHP/MySQL. With a working backend, the real posts load.
   - Instagram-like header (avatar, stats, bio, Edit/Share), tabs and 3-column
     square grid; likes/comments/saved are local-only (app/common.js). */

(function () {
  'use strict';

  var token = localStorage.getItem('token');
  var user = localStorage.getItem('user') || 'danilo';
  var demoMode = PFY.isDemo() || !token;

  var posts = [];
  var currentTab = 'posts';
  var lightboxPostId = null;

  var gridEl = document.getElementById('grid');
  var statPosts = document.getElementById('stat-posts');
  var profileNameEl = document.getElementById('profile-username');
  var profileBioEl = document.getElementById('profile-bio');
  var avatarEls = document.querySelectorAll('[data-avatar-user]');
  var createModal = document.getElementById('create-modal');
  var editModal = document.getElementById('edit-modal');
  var lightbox = document.getElementById('lightbox');

  // Bio / display name: editable locally (localStorage). The PHP API has no
  // profile/bio endpoint, so this is stored on the device only.
  var profileMeta = (function () {
    try { return JSON.parse(localStorage.getItem('pfy_profile_meta') || '{}'); } catch (e) { return {}; }
  })();

  function saveMeta() {
    try { localStorage.setItem('pfy_profile_meta', JSON.stringify(profileMeta)); } catch (e) { /* ignore */ }
  }

  function renderIdentity() {
    var name = profileMeta.displayName || user;
    if (profileNameEl) profileNameEl.textContent = name;
    if (profileBioEl) {
      profileBioEl.textContent = profileMeta.bio || '📸 Compartilhe suas fotos como posts\nHTML • CSS • JS • PHP • MySQL';
    }
    avatarEls.forEach(function (el) {
      el.textContent = PFY.initials(user);
    });
    var topAvatar = document.querySelector('.topbar-avatar');
    if (topAvatar) topAvatar.textContent = PFY.initials(user);
  }

  function renderStats() {
    if (statPosts) statPosts.textContent = posts.length;
    var followers = document.getElementById('stat-followers');
    var following = document.getElementById('stat-following');
    // Placeholder counts — the PHP API has no followers/following endpoints.
    if (followers) followers.textContent = profileMeta.followers != null ? profileMeta.followers : '214';
    if (following) following.textContent = profileMeta.following != null ? profileMeta.following : '180';
  }

  function savedPosts() { return posts.filter(function (p) { return PFY.isSaved(p.id); }); }

  function renderGrid() {
    var items = currentTab === 'saved' ? savedPosts() : posts;
    if (currentTab === 'tagged') {
      gridEl.innerHTML = '<div class="grid-empty" style="grid-column: 1 / -1;">'
        + '<i class="material-icons">person_outline</i><h3>Nenhuma foto marcada</h3>'
        + '<p>Quando alguém marcar você em uma foto, ela aparece aqui.</p></div>';
      return;
    }
    if (!items.length) {
      gridEl.innerHTML = '<div class="grid-empty" style="grid-column: 1 / -1;">'
        + '<i class="material-icons">photo_camera</i><h3>' + (currentTab === 'saved' ? 'Nada salvo ainda' : 'Nenhuma publicação ainda') + '</h3>'
        + '<p>' + (currentTab === 'saved' ? 'Toque no ícone de salvar em uma publicação para guardá-la aqui.' : 'Crie sua primeira publicação com o botão + abaixo.') + '</p></div>';
      return;
    }
    gridEl.innerHTML = items.map(function (p) {
      return '<div class="grid-item" data-grid-post="' + PFY.escapeHTML(p.id) + '">'
        + '<img src="' + PFY.escapeHTML(p.photo) + '" alt="' + PFY.escapeHTML(p.title) + '" loading="lazy">'
        + '<span class="grid-badge"><i class="material-icons">collections</i></span>'
        + '<span class="grid-overlay"><span>❤️ ' + PFY.likesCount(p) + '</span><span>💬 ' + PFY.commentsFor(p.id).length + '</span></span>'
        + '</div>';
    }).join('');
    gridEl.querySelectorAll('[data-grid-post]').forEach(function (el) {
      el.addEventListener('click', function () { openLightbox(el.getAttribute('data-grid-post')); });
    });
  }

  function renderAll() { renderIdentity(); renderStats(); renderGrid(); }

  // ---- Lightbox (post opened from the grid) ----
  function openLightbox(id) {
    var post = posts.find(function (p) { return p.id === id; });
    if (!post) return;
    lightboxPostId = id;
    document.getElementById('lightbox-img').src = post.photo;
    document.getElementById('lightbox-user').textContent = post.author;
    document.getElementById('lightbox-caption').innerHTML = '<b>' + PFY.escapeHTML(post.author) + '</b> ' + PFY.escapeHTML(post.title);
    document.getElementById('lightbox-likes').textContent = PFY.likesCount(post) + ' curtidas';
    var comments = PFY.commentsFor(id);
    document.getElementById('lightbox-comments').innerHTML = comments.map(function (c, i) {
      return '<div class="comment-item"><b>' + PFY.escapeHTML(c.user) + '</b> ' + PFY.escapeHTML(c.text)
        + (c.user === user ? ' <button class="comment-del" data-idx="' + i + '">Excluir</button>' : '') + '</div>';
    }).join('') || '<p style="color: var(--muted); font-size: 14px;">Seja o primeiro a comentar.</p>';
    var likeBtn = document.getElementById('lightbox-like');
    likeBtn.classList.toggle('liked', PFY.isLiked(id));
    likeBtn.querySelector('.material-icons').textContent = PFY.isLiked(id) ? 'favorite' : 'favorite_border';
    var saveBtn = document.getElementById('lightbox-save');
    saveBtn.classList.toggle('saved', PFY.isSaved(id));
    saveBtn.querySelector('.material-icons').textContent = PFY.isSaved(id) ? 'bookmark' : 'bookmark_border';
    var delBtn = document.getElementById('lightbox-delete');
    delBtn.style.display = post.author === user ? '' : 'none';
    lightbox.classList.add('show');
    lightbox.querySelectorAll('.comment-del').forEach(function (btn) {
      btn.addEventListener('click', function () {
        PFY.deleteComment(id, parseInt(btn.getAttribute('data-idx'), 10));
        openLightbox(id);
        renderGrid();
      });
    });
  }
  function closeLightbox() { lightbox.classList.remove('show'); lightboxPostId = null; }

  function sendLightboxComment() {
    var input = document.getElementById('lightbox-comment-input');
    if (!lightboxPostId || !input.value.trim()) return;
    PFY.addComment(lightboxPostId, user, input.value.trim());
    input.value = '';
    openLightbox(lightboxPostId);
    renderGrid();
  }

  // ---- Load posts: real API first, demo fallback ----
  function loadDemo(reason) {
    demoMode = true;
    // Demo profile shows all demo posts as the user's own, so the grid is visible.
    posts = PFY.DEMO_POSTS.map(function (p, i) {
      var post = PFY.normalisePost(p, i);
      post.author = user;
      return post;
    });
    var banner = document.querySelector('.demo-banner');
    if (banner) banner.classList.add('show');
    renderAll();
    if (reason) console.info('[post-for-you] modo demonstração:', reason);
  }

  function loadPosts() {
    gridEl.innerHTML = '<div class="loading" style="grid-column: 1 / -1;">Carregando publicações...</div>';
    if (demoMode) { loadDemo('sem login / modo demonstração ativo'); return; }
    axios.get('./profile.php', { headers: { 'Authorization': token } })
      .then(function (res) {
        var data = Array.isArray(res.data) ? res.data : [];
        if (!data.length) { loadDemo('API respondeu sem publicações'); return; }
        posts = data.map(function (p, i) { return PFY.normalisePost(p, i); });
        renderAll();
      })
      .catch(function () { loadDemo('API localhost indisponível'); });
  }

  // ---- Create post (same endpoint + fields as the original) ----
  function createPost() {
    var title = document.querySelector('#title');
    var photo = document.querySelector('#file');
    if (!title.value.trim() || !photo.files[0]) { PFY.toast('Escreva um título e escolha uma imagem'); return; }

    if (demoMode) {
      // No backend: add the photo locally (object URL) so the flow can be tried.
      var url = URL.createObjectURL(photo.files[0]);
      posts.unshift({ id: 'demo-local-' + Date.now(), author: user, title: title.value.trim(), photo: url, created: 'agora' });
      title.value = '';
      photo.value = '';
      document.getElementById('file-preview').classList.remove('show');
      closeCreateModal();
      renderAll();
      PFY.toast('Publicação criada (demonstração — não foi salva no servidor)');
      return;
    }

    var formData = new FormData();
    formData.append('image', photo.files[0]);
    formData.append('title', title.value);
    axios.post('./create_post.php', formData, {
      headers: { 'Authorization': token, 'Content-Type': 'multipart/form-data; boundary=' + formData._boundary }
    }).then(function () {
      loadPosts();
      title.value = '';
      photo.value = '';
      document.getElementById('file-preview').classList.remove('show');
      closeCreateModal();
      PFY.toast('Publicação criada!');
    }).catch(function () { alert('Algo deu errado, tente novamente!'); });
  }

  function deleteCurrentPost() {
    if (!lightboxPostId) return;
    var post = posts.find(function (p) { return p.id === lightboxPostId; });
    if (!post) return;
    if (String(post.id).indexOf('demo-') === 0 || String(post.id).indexOf('demo-local-') === 0) {
      posts = posts.filter(function (p) { return p.id !== post.id; });
      closeLightbox();
      renderAll();
      PFY.toast('Publicação de demonstração removida');
      return;
    }
    var params = new URLSearchParams();
    params.append('id_post', post.id);
    axios.post('./delete_post.php', params, { headers: { 'Authorization': token } })
      .then(function () { closeLightbox(); loadPosts(); PFY.toast('Publicação excluída'); })
      .catch(function (err) { console.log(err); PFY.toast('Não foi possível excluir. Tente novamente.'); });
  }

  // ---- Modals ----
  function openCreateModal() { createModal.classList.add('show'); }
  function closeCreateModal() { createModal.classList.remove('show'); }
  function openEditModal() {
    document.getElementById('edit-name').value = profileMeta.displayName || user;
    document.getElementById('edit-bio').value = profileMeta.bio || '';
    editModal.classList.add('show');
  }
  function closeEditModal() { editModal.classList.remove('show'); }
  function saveEdit() {
    profileMeta.displayName = document.getElementById('edit-name').value.trim() || user;
    profileMeta.bio = document.getElementById('edit-bio').value.trim();
    saveMeta();
    closeEditModal();
    renderIdentity();
    PFY.toast('Perfil atualizado (salvo neste dispositivo)');
  }

  // ---- Static wiring ----
  document.querySelector('.logo').addEventListener('click', function () { window.location = './index.html'; });
  document.getElementById('logout').addEventListener('click', function () {
    localStorage.clear();
    window.location = './login.html';
  });
  document.getElementById('nav-home').addEventListener('click', function () { window.location = './index.html'; });
  document.getElementById('nav-search').addEventListener('click', function () { window.location = './index.html'; PFY.toast('Use a busca no feed'); });
  document.getElementById('nav-create').addEventListener('click', openCreateModal);
  document.getElementById('nav-reels').addEventListener('click', function () { window.location = './index.html'; });
  document.getElementById('nav-profile').addEventListener('click', function () { window.scrollTo({ top: 0, behavior: 'smooth' }); });
  document.getElementById('open-create').addEventListener('click', openCreateModal);
  document.getElementById('create-close').addEventListener('click', closeCreateModal);
  createModal.addEventListener('click', function (e) { if (e.target === createModal) closeCreateModal(); });
  document.getElementById('post').addEventListener('click', createPost);
  document.getElementById('file').addEventListener('change', function (e) {
    var preview = document.getElementById('file-preview');
    if (e.target.files[0]) { preview.src = URL.createObjectURL(e.target.files[0]); preview.classList.add('show'); }
    else { preview.classList.remove('show'); }
  });
  document.getElementById('edit-profile').addEventListener('click', openEditModal);
  document.getElementById('edit-close').addEventListener('click', closeEditModal);
  editModal.addEventListener('click', function (e) { if (e.target === editModal) closeEditModal(); });
  document.getElementById('edit-save').addEventListener('click', saveEdit);
  document.getElementById('share-profile').addEventListener('click', function () {
    PFY.copyText(window.location.origin + window.location.pathname, 'Link do perfil copiado!');
  });
  document.querySelectorAll('.tab').forEach(function (tab) {
    tab.addEventListener('click', function () {
      document.querySelectorAll('.tab').forEach(function (t) { t.classList.remove('active'); });
      tab.classList.add('active');
      currentTab = tab.getAttribute('data-tab');
      renderGrid();
    });
  });
  document.querySelectorAll('.highlight').forEach(function (h) {
    h.addEventListener('click', function () { PFY.toast('Destaque "' + h.getAttribute('data-highlight') + '" — em breve'); });
  });
  document.getElementById('lightbox-close').addEventListener('click', closeLightbox);
  lightbox.addEventListener('click', function (e) { if (e.target === lightbox) closeLightbox(); });
  document.getElementById('lightbox-like').addEventListener('click', function () {
    if (!lightboxPostId) return;
    PFY.toggleLike(lightboxPostId);
    openLightbox(lightboxPostId);
    renderGrid();
  });
  document.getElementById('lightbox-save').addEventListener('click', function () {
    if (!lightboxPostId) return;
    var nowSaved = PFY.toggleSaved(lightboxPostId);
    PFY.toast(nowSaved ? 'Salvo nos seus favoritos' : 'Removido dos salvos');
    openLightbox(lightboxPostId);
    renderGrid();
  });
  document.getElementById('lightbox-share').addEventListener('click', function () {
    if (!lightboxPostId) return;
    PFY.copyText(window.location.origin + window.location.pathname + '#post-' + lightboxPostId, 'Link copiado!');
  });
  document.getElementById('lightbox-delete').addEventListener('click', deleteCurrentPost);
  document.getElementById('lightbox-comment-focus').addEventListener('click', function () {
    document.getElementById('lightbox-comment-input').focus();
  });
  document.getElementById('lightbox-comment-send').addEventListener('click', sendLightboxComment);
  document.getElementById('lightbox-comment-input').addEventListener('keydown', function (e) { if (e.key === 'Enter') sendLightboxComment(); });
  document.getElementById('demo-login-link').addEventListener('click', function (e) {
    e.preventDefault();
    PFY.setDemo(false);
    window.location = './login.html';
  });

  // Keep the original global delete helper (used by older markup, if any).
  window.isChecking = function (id) {
    var post = posts.find(function (p) { return String(p.id) === String(id); });
    if (post) { lightboxPostId = post.id; deleteCurrentPost(); }
  };

  // Open the create modal when arriving from the feed's "+" button.
  if (window.location.hash === '#create') openCreateModal();

  renderIdentity();
  loadPosts();
})();
