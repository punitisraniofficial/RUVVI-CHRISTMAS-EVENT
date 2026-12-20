# Ruvvi’s Christmas Fiesta

Explore the Winter Burrow Express, a static Christmas event site for Nanase Ruvvi’s community. The map opens four stations plus Schedule, Credits, and Team Credits.

## Run locally

Open `index.html` in a browser, or serve this directory with `python -m http.server 8000`. No dependency installation or build step is needed.

- `index.html`: views, SVGs, and embedded illustrations.
- `styles.css`: map and station styling, including responsive layouts.
- `app.js`: navigation, Advent preview, demo hunt scores, and optional form links.

The clues are demo data; progress stays in the current browser. To enable event submissions, set the public Google Form and Discord art-ticket URLs in `CONFIG` in `app.js`. This front end does not include a shared leaderboard, accounts, or a backend.
