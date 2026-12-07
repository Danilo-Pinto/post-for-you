/* post-for-you — shared helpers (NEW in the redesign)
   - Demo posts (picsum) shown only when the localhost PHP API is unreachable
   - Likes / comments / saved posts stored in localStorage, keyed by post id
   - Avatar initials + deterministic colours, toast, time-ago
   The PHP API is still tried first and is unchanged. */

(function (global) {
  'use strict';

  var DEMO_AUTHORS = ['danilo', 'ana.souza', 'pedro.dev', 'marina.fotos', 'lucas.jpg', 'bia.travel'];

  // Demo posts — picsum seeds, 600x600 (square, Instagram-like)
  var DEMO_POSTS = [
    { id: 'demo-1', author: 'danilo', title: 'Pôr do sol no fim de semana 🌅', photo: 'https://picsum.photos/seed/post-for-you-1/600/600', created: '2 h' },
    { id: 'demo-2', author: 'ana.souza', title: 'Café da manhã com vista ☕', photo: 'https://picsum.photos/seed/post-for-you-2/600/600', created: '5 h' },
    { id: 'demo-3', author: 'pedro.dev', title: 'Novo setup de trabalho 💻', photo: 'https://picsum.photos/seed/post-for-you-3/600/600', created: '8 h' },
    { id: 'demo-4', author: 'marina.fotos', title: 'Trilha de sábado, que vista! 🥾', photo: 'https://picsum.photos/seed/post-for-you-4/600/600', created: '1 d' },
    { id: 'demo-5', author: 'lucas.jpg', title: 'Cidade à noite ✨', photo: 'https://picsum.photos/seed/post-for-you-5/600/600', created: '2 d' },
    { id: 'demo-6', author: 'bia.travel', title: 'Praia, sol e mar 🌊', photo: 'https://picsum.photos/seed/post-for-you-6/600/600', created: '3 d' }
  ];

  var DEMO_COMMENTS = {
    'demo-1': [{ user: 'ana.souza', text: 'Que foto linda! 😍' }, { user: 'pedro.dev', text: 'Top demais!' }],
    'demo-2': [{ user: 'danilo', text: 'Quero esse café! ☕' }],
    'demo-4': [{ user: 'bia.travel', text: 'Que lugar incrível!' }]
  };

  function readStore(key, fallback) {
    try {
      var raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (e) { return fallback; }
  }
  function writeStore(key, value) {
    try { localStorage.setItem(key, JSON.stringify(value)); } catch (e) { /* storage unavailable */ }
  }

  // Deterministic pseudo-random base likes from the post id, so demo counts are stable.
  function baseLikes(id) {
    var h = 0;
    for (var i = 0; i < String(id).length; i++) { h = (h * 31 + String(id).charCodeAt(i)) % 997; }
    return 12 + (h % 180);
  }

  function initials(name) {
    var clean = String(name || 'user').replace(/[^a-zA-Z0-9._]/g, '');
    var parts = clean.split(/[._]/).filter(Boolean);
    var first = (parts[0] || 'u').charAt(0).toUpperCase();
    var second = parts.length > 1 ? parts[1].charAt(0).toUpperCase() : '';
    return first + second;
  }

  function avatarHue(name) {
    var h = 0;
    for (var i = 0; i < String(name).length; i++) { h = (h * 31 + String(name).charCodeAt(i)) % 360; }
    return h;
  }

  function avatarHTML(name, sizeClass) {
    var hue = avatarHue(name);
    var style = 'background: linear-gradient(135deg, hsl(' + hue + ', 70%, 50%), hsl(' + ((hue + 80) % 360) + ', 70%, 55%));';
    return '<span class="' + (sizeClass || 'avatar-inner') + '" style="' + style + '">' + initials(name) + '</span>';
  }

  function escapeHTML(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }

  // ---- Likes / comments / saved (localStorage only — no PHP endpoint exists for these) ----
  function getLikes() { return readStore('pfy_likes', {}); }
  function isLiked(id) { return !!getLikes()[String(id)]; }
  function toggleLike(id) {
    var likes = getLikes();
    if (likes[String(id)]) { delete likes[String(id)]; } else { likes[String(id)] = true; }
    writeStore('pfy_likes', likes);
    return !!likes[String(id)];
  }
  function likesCount(post) {
    return baseLikes(post.id) + (isLiked(post.id) ? 1 : 0);
  }

  function getComments() { return readStore('pfy_comments', {}); }
  function commentsFor(id) {
    var stored = getComments()[String(id)];
    if (stored) return stored;
    return (DEMO_COMMENTS[String(id)] || []).slice();
  }
  function addComment(id, user, text) {
    var all = getComments();
    var list = commentsFor(id);
    list.push({ user: user, text: text });
    all[String(id)] = list;
    writeStore('pfy_comments', all);
    return list;
  }
  function deleteComment(id, index) {
    var all = getComments();
    var list = commentsFor(id);
    list.splice(index, 1);
    all[String(id)] = list;
    writeStore('pfy_comments', all);
    return list;
  }

  function getSaved() { return readStore('pfy_saved', {}); }
  function isSaved(id) { return !!getSaved()[String(id)]; }
  function toggleSaved(id) {
    var saved = getSaved();
    if (saved[String(id)]) { delete saved[String(id)]; } else { saved[String(id)] = true; }
    writeStore('pfy_saved', saved);
    return !!saved[String(id)];
  }

  function getSeenStories() { return readStore('pfy_seen_stories', {}); }
  function markStorySeen(author) {
    var seen = getSeenStories();
    seen[String(author)] = true;
    writeStore('pfy_seen_stories', seen);
  }

  // ---- Demo mode flag ----
  function isDemo() { return localStorage.getItem('pfy_demo') === '1'; }
  function setDemo(on) {
    if (on) { localStorage.setItem('pfy_demo', '1'); }
    else { localStorage.removeItem('pfy_demo'); }
  }

  // ---- Toast ----
  var toastTimer = null;
  function toast(msg) {
    var el = document.querySelector('.toast');
    if (!el) {
      el = document.createElement('div');
      el.className = 'toast';
      document.body.appendChild(el);
    }
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { el.classList.remove('show'); }, 2600);
  }

  function copyText(text, doneMsg) {
    function done() { toast(doneMsg || 'Link copiado!'); }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(done, done);
    } else {
      var ta = document.createElement('textarea');
      ta.value = text;
      document.body.appendChild(ta);
      ta.select();
      try { document.execCommand('copy'); } catch (e) { /* ignore */ }
      document.body.removeChild(ta);
      done();
    }
  }

  // Normalise a post from the PHP API (id, photo, title, author) or a demo post.
  function normalisePost(raw, index) {
    return {
      id: raw.id != null ? String(raw.id) : ('post-' + index),
      author: raw.author || 'danilo',
      title: raw.title || '',
      photo: raw.photo || ('https://picsum.photos/seed/post-for-you-' + (index + 1) + '/600/600'),
      created: raw.created || ''
    };
  }

  global.PFY = {
    DEMO_POSTS: DEMO_POSTS,
    DEMO_AUTHORS: DEMO_AUTHORS,
    escapeHTML: escapeHTML,
    initials: initials,
    avatarHTML: avatarHTML,
    baseLikes: baseLikes,
    isLiked: isLiked,
    toggleLike: toggleLike,
    likesCount: likesCount,
    commentsFor: commentsFor,
    addComment: addComment,
    deleteComment: deleteComment,
    isSaved: isSaved,
    toggleSaved: toggleSaved,
    getSeenStories: getSeenStories,
    markStorySeen: markStorySeen,
    isDemo: isDemo,
    setDemo: setDemo,
    toast: toast,
    copyText: copyText,
    normalisePost: normalisePost
  };
})(window);
