# Post For You

![HTML5](https://img.shields.io/badge/HTML5-E34F26?logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-1572B6?logo=css3&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?logo=javascript&logoColor=black)
![PHP](https://img.shields.io/badge/PHP-777BB4?logo=php&logoColor=white)
![MySQL](https://img.shields.io/badge/MySQL-4479A1?logo=mysql&logoColor=white)
![CI](https://github.com/Danilo-Pinto/post-for-you/actions/workflows/ci.yml/badge.svg)

An **Instagram-style photo-sharing web app** — save your photos as social-network
posts, browse other users' posts, and manage your profile. Built with HTML, CSS,
JavaScript, PHP and MySQL.

> **Live demo:** https://post-for-you.infinityfreeapp.com/
> Open [`login.html`](https://post-for-you.infinityfreeapp.com/login.html) and
> click **"Ver demonstração sem login"** to explore the demo feed without an account.

![Post For You banner](assets/banner.png)

> Banner 1280×640, designed in Canva — [view and edit it in Canva](https://www.canva.com/d/v3QHK-7GtMX_7sl).

## Features

- **Feed** — Instagram-style post cards (max 470px), square 1:1 photos, post header
  with avatar, username and time, like / comment / share / save actions, like counts,
  captions and inline comments.
- **Stories** — story row with gradient-ring avatars and a story viewer with a
  5-second progress bar and seen state.
- **Reels** — vertical Reels viewer with like and next/previous navigation.
- **Search** — filter posts by user or title.
- **Profile** — large avatar, post/follower/following stats, editable bio, Edit
  profile / Share profile buttons, highlights, tabs, and a 3-column square photo grid.
  Clicking a photo opens a lightbox with like, comment, save, share and delete.
- **Login / Sign up** — Instagram-style centred cards, same fields and flow as the
  original app.
- **Create post** — upload a photo (jpeg, jpg, png, gif) with a title.
- **Demo mode** — when the PHP/MySQL backend is unreachable, the app shows example
  posts so the interface can be explored without a database.
- **Likes, comments, saved posts and seen stories** are stored in the browser
  (`localStorage`); the PHP API has no likes/comments endpoint, so these are
  client-side only.

## Tech stack

| Layer | Technologies |
| --- | --- |
| Front-end | HTML, CSS, JavaScript (no framework) |
| Back-end | PHP |
| Database | MySQL |
| Hosting (live demo) | InfinityFree (free PHP + MySQL hosting) |
| CI | GitHub Actions |

## Project structure

```text
.
├── index.html            # Feed
├── profile.html          # Profile page (3-column grid)
├── login.html / logup.html
├── app/                  # index.js, profile.js, login.js, logup.js, common.js
├── styles/               # index.css, profile.css, login.css
├── *.php                 # API endpoints: login, logup, view_posts, profile,
│                         # create_post, delete_post
├── settings/
│   ├── database.php      # DB connection — template with placeholders (see below)
│   ├── erroMsg.php
│   └── migrates.sql      # Creates the database and the login / posts tables
└── .github/workflows/ci.yml
```

## How to run locally

### Demo preview (no backend needed)

```bash
python3 -m http.server 8000
# open http://localhost:8000/login.html
# click "Ver demonstração sem login"
```

### Full app with PHP + MySQL

1. Import `settings/migrates.sql` into MySQL. It creates the database
   `social_media` and the tables `login` and `posts`.
2. Copy the database credentials into `settings/database.php` (host, database
   name, username, password). The file in this repo is a template with
   placeholders only — never commit real credentials.
3. Serve the folder with PHP, for example:

```bash
php -S localhost:8000
# open http://localhost:8000/login.html and sign up / log in
```

API endpoints: `login.php`, `logup.php`, `view_posts.php`, `profile.php`,
`create_post.php`, `delete_post.php`.

## How to deploy to InfinityFree

1. Create a free hosting account at InfinityFree and a MySQL database.
2. Upload this whole folder to the hosting `htdocs` folder and delete the
   default `index2.html` placeholder.
3. In phpMyAdmin, open your database and import `settings/migrates.sql`. On
   InfinityFree the database already exists, so remove the
   `CREATE DATABASE` / `USE social_media` lines first (or change `USE` to your
   database name).
4. Fill in the real host, database name, username and password in
   `settings/database.php` on the server. Keep that file out of screenshots and
   out of Git — the copy in this repo contains placeholders only.
5. Open `https://<your-subdomain>.infinityfreeapp.com/login.html` and test
   login / create post. If the backend is not connected yet, the app falls back
   to demo posts.

## Screenshots

See the app live at https://post-for-you.infinityfreeapp.com/ — feed with
stories, Reels viewer, and the 3-column profile grid.

## Author

**Danilo Pinto** — https://github.com/Danilo-Pinto

## License

MIT — see [LICENSE](LICENSE).
