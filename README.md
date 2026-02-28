# Muséum Lofi — Pomodoro & Lofi Radio

A beautiful, art-museum-inspired Pomodoro timer with curated lofi music. Soft, feminine, divine.

## Features

- 🕰️ **Pomodoro Timer** — 25 min focus / 5 min short break / 15 min long break
- 🎵 **Lofi Radio Player** — 3 curated YouTube lofi streams with custom controls
- 🎨 **Art Museum Aesthetic** — glassmorphism cards, animated bokeh, Cormorant Garamond typography
- 💾 **Local persistence** — remembers your session count and preferred station
- 🔔 **Browser notifications** — gentle alerts when a session ends
- 📱 **Responsive** — works beautifully on mobile

## Running Locally

```bash
# Option A — Python (no install needed)
cd lofi-pomodoro
python3 -m http.server 8080
# then open http://localhost:8080

# Option B — Node serve
npx serve .
```

> **Note:** You need to serve over HTTP (not file://) for the YouTube IFrame API to work correctly.

## Deployment

### GitHub Pages
1. Push this folder to a GitHub repo
2. Go to **Settings → Pages → Source: main branch / root**
3. Your site is live at `https://<username>.github.io/<repo-name>/`

### Netlify (drag & drop — easiest)
1. Go to [netlify.com](https://netlify.com) → **Add new site → Deploy manually**
2. Drag the `lofi-pomodoro/` folder onto the upload area
3. Done — live URL in seconds

### Vercel
```bash
npm i -g vercel
cd lofi-pomodoro
vercel
```

## Music Sources

| Station | Description |
|---------|-------------|
| 🌙 Lofi Girl | lofi hip hop radio – beats to study/relax to |
| 🌸 Dreamy Jazz | user-referenced lofi jazz stream |
| 🍵 Chillhop | jazzy & lofi chillhop radio |

All streams are free YouTube embeds — no API key required.
