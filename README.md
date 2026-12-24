# 🏛️ Herald – Unofficial setup companion for Imperium

A small **React** web app that randomly deals nations for the board games **Imperium: Horizons**, **Classics** and **Legends**.

> Herald is an unofficial fan-made tool. It is not affiliated with or endorsed by the publisher or designers of Imperium.

Perfect for starting a game quickly without wasting time debating who plays which nation.

---

## 🚀 Demo

👉 [Live Demo](https://chinozanotti.github.io/herald/)

---

## 🎲 How it works

Herald works like a physical deck of nation cards:

1. When the app opens, the deck is **shuffled** and you see the card back.
2. Press **Draw nation** to reveal a nation with its box, complexity, aggression and any special requirement. Each player draws in turn.
3. A nation drawn once won't come up again, so no two players get the same nation. A counter shows how many are left.
4. When every card has been drawn, a **Deck exhausted** card is shown.
5. Press **Reshuffle** at any time to put all the nations back and start over. Reshuffled by mistake? Tap **Undo** in the message that appears.

Everything runs in your browser: there is no account and no server. Your filters, the number of players, any names you type and the last nations dealt to a group are saved only on your own device. "End game" discards the dealt nations and keeps the rest, and you can erase everything with "Clear data" in About. The deck you draw from is not saved.

### Nations included

The deck holds **30 nations**:

- **Horizons** (14): Abbasids\* · Aksumites\* · Cultists · Guptas\* · Inuit · Japanese · Magyars · Martians · Mayans · Polynesians · Sassanids\* · Taino · Tang\* · Wagadou\*
- **Classics** (8): Carthaginians · Celts · Greeks · Macedonians · Persians · Romans · Scythians · Vikings
- **Legends** (8): Arthurians · Atlanteans · Egyptians · Mauryans · Minoans · Olmecs · Qin · Utopians

\* Can only be played with Trade Routes, included in *Horizons*.

Use **Filters** to pick the boxes to draw from and to say whether you are playing with Trade Routes. Your choice is remembered on your device.

---

## ✨ Features

- Fair random draw (Fisher–Yates shuffle), without repeats until you reshuffle.
- Filters by box and Trade Routes, remembered between visits.
- Works on phones, tablets and desktop: open it at the table and pass it around.
- Accessible controls: real buttons with labels, and the revealed nation is announced to screen readers.
- Fully static: loads fast and works anywhere GitHub Pages does.
- Its own visual identity (the Herald design system): no artwork, logos or fonts from the game.

---

## 🛠️ Built With

- [React 19](https://react.dev/) (function components and hooks)
- [Vite 7](https://vitejs.dev/)
- [ESLint 9](https://eslint.org/) and [Vitest](https://vitest.dev/)
- [Atkinson Hyperlegible Next](https://github.com/googlefonts/atkinson-hyperlegible-next), licensed under the [SIL Open Font License 1.1](src/design-system/fonts/OFL.txt)
- GitHub Pages, deployed with GitHub Actions

---

## ⚡ Getting Started

**Requirements:** [Node.js](https://nodejs.org/) 20.19 or later (current LTS recommended) and npm.

1. Clone this repository:
   ```bash
   git clone https://github.com/ChinoZanotti/herald.git
   cd herald
   ```
2. Install the dependencies:
   ```bash
   npm install
   ```
3. Start the development server:
   ```bash
   npm run dev
   ```
   Vite prints the local URL to open (the app is served under `/herald/`).

### Available scripts

| Command           | What it does                              |
| ----------------- | ----------------------------------------- |
| `npm run dev`     | Starts the development server             |
| `npm run build`   | Builds the production site into `dist/`   |
| `npm run preview` | Serves the production build locally       |
| `npm run lint`    | Checks the code with ESLint               |
| `npm test`        | Runs the tests with Vitest                |
| `npm run tokens`  | Regenerates `tokens.css` from `tokens.json` |

To browse the design system components while developing, open `/herald/?gallery` on the dev server.

---

## 📁 Project structure

```
herald/
├── public/             # Favicons and third-party licenses
├── scripts/            # build-tokens.mjs: tokens.json -> tokens.css
├── src/
│   ├── design-system/  # Herald design system: tokens, fonts, brand, icons, components
│   ├── game/           # Nation list, shuffle and the deck reducer (with tests)
│   ├── dev/            # Component gallery (development only)
│   ├── App.jsx         # Draw screen
│   └── main.jsx        # Entry point
├── .github/workflows/  # CI checks, and build + deploy to GitHub Pages
└── vite.config.js      # base: '/herald/'
```

---

## ➕ Adding a nation

1. Add an entry to the `NATIONS` list in `src/game/deck.js` (no images: the card is drawn by the design system):
   ```js
   { id: 'a-15', name: 'New Nation', box: 'horizons', complexity: 2, aggression: 'peaceful' },
   ```
   Add `tradeRoutes: true` if it can only be played with Trade Routes, and `exhaustTokens: 3` if it uses 3 Exhaust tokens instead of 5 (without Trade Routes, which adds one for everyone).
2. Run `npm test`, `npm run lint` and `npm run build` to check that everything still works.

---

## 🚢 Deployment

Every push to `main` triggers the GitHub Actions workflow in `.github/workflows/main.yml`, which builds the app and publishes it to GitHub Pages at `https://chinozanotti.github.io/herald/`.

The site is served from the `/herald/` path, set by `base` in `vite.config.js`. If you fork the project under a different repository name, update `base` to match.

---

## 🗺️ Roadmap

- Filter nations by complexity and aggression.

---

## ⚖️ Disclaimer

*Imperium: Horizons* and its nations, artwork and trademarks belong to their respective owners. Herald is a free, non-commercial fan project made to help players set up their games.
