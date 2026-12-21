# NOCTURNE NEXUS
Static game-inspired character archive built with HTML, CSS, and vanilla JavaScript.

## Preview locally
Run `python -m http.server 8000` from this folder and open `http://localhost:8000`.

## GitHub Pages
Push this repository to `cafdycaffy/cafdycaffy.github.io`, then open Settings → Pages → Deploy from a branch → `main` → `/ (root)`.

## Add a character
Create `karakter/<id>/data.json`, `information.md`, `image/`, and optional `video/`. Example:
```json
{"id":"new-id","name":"NEW CHARACTER","subtitle":"SUBTITLE","releaseDate":"2026-04-15","description":"Description","thumbnail":"image/thumbnail.jpg","information":"information.md","tags":["ARCHIVE"],"images":["image/thumbnail.jpg"],"videos":[],"other":[]}
```
Public GitHub repository tree discovery is automatic. Clear the character cache in Settings or wait for cache expiry after adding content.

## Add music
Put files under `music/tracks/` and add entries to `music/music-data.json` with `id`, `title`, `artist`, `album`, `src`, `cover`, and optional `duration`. Browser autoplay is restricted until a visitor interacts with the page.

## Configuration
Edit `assets/js/config.js` to change repository owner, repository name, branch, or character directory. Use only media you own or have permission to publish. Replace the sample contact email before public release.
