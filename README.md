<p align="center">
  <img src="assets/banner.svg" alt="Post For You" width="100%" />
</p>

# Post For You

![HTML5](assets/badges/html5.svg)
![CSS3](assets/badges/css3.svg)
![JavaScript](assets/badges/javascript.svg)
![PHP](assets/badges/php.svg)
![MySQL](assets/badges/mysql.svg)
![CI](https://github.com/Danilo-Pinto/post-for-you/actions/workflows/ci.yml/badge.svg)

An **Instagram-style photo-sharing web app** — save your photos as social-network
posts, browse other users' posts, and manage your profile. Built with HTML, CSS,
JavaScript, PHP and MySQL.

> **Live demo:** https://post-for-you.infinityfreeapp.com/
> Open [`login.html`](https://post-for-you.infinityfreeapp.com/login.html) and
> click **"Ver demonstração sem login"** to explore the demo feed without an account.

> Banner designed in Canva — [view and edit it in Canva](https://www.canva.com/d/v3QHK-7GtMX_7sl).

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

## Security

- **Passwords** are stored with `password_hash()` (bcrypt by default)
  and checked with `password_verify()` — never in plain text or md5.
- **Session tokens** are random 64-character values generated at
  sign-up; authenticated endpoints resolve the user from the token
  (`settings/auth.php`) instead of trusting a username sent by the client.
- **Prepared statements** on every query that receives user input,
  which prevents SQL injection.
- **Ownership checks:** deleting a post only works for its author
  (`DELETE ... WHERE id = ? AND author = ?`).
- **Upload validation:** uploaded files are checked with
  `getimagesize()` before being stored.

## API endpoints

All endpoints are PHP files at the project root and answer with JSON
or plain status messages consumed by the front-end scripts in `app/`.

| Endpoint | Method | Auth | Description |
| --- | --- | --- | --- |
| `logup.php` | POST | — | Create account (username, email, password) |
| `login.php` | POST | — | Log in and receive the session token |
| `view_posts.php` | GET | — | Feed: latest posts with author data |
| `profile.php` | POST | token | Profile data and the user's posts |
| `create_post.php` | POST | token | Upload a photo with a title |
| `delete_post.php` | POST | token | Delete one of your own posts |

## Project status

The live demo runs the full interface in **demo mode** (example posts,
no account needed). The PHP/MySQL backend in this repository is
complete, but the demo host's database connection is still being wired
up, so real sign-up/login on the public demo may fall back to demo
content. Running locally with PHP + MySQL (below) exercises the real
backend end to end.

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

The fastest way to see the interface is the live demo:
https://post-for-you.infinityfreeapp.com/ — open `login.html`, click
**"Ver demonstração sem login"** and explore the feed with stories, the
Reels viewer and the 3-column profile grid. The demo needs no account
and shows example posts when the backend is unreachable.

## Author

**Danilo Pinto** — https://github.com/Danilo-Pinto

## License

MIT — see [LICENSE](LICENSE).
