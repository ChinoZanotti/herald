# 🏛️ Herald – Unofficial setup companion for Imperium

A small **React** web app that randomly deals nations for the board game **Imperium: Horizons**.

> Herald is an unofficial fan-made tool. It is not affiliated with or endorsed by the publisher or designers of Imperium.

Perfect for starting a game quickly without wasting time debating who plays which nation.

---

## 🚀 Demo

👉 [Live Demo](https://chinozanotti.github.io/herald/)

---

## 🎲 How it works

Herald works like a physical deck of nation cards:

1. When the app opens, the deck is **shuffled** and you see the card back.
2. Press **Draw** to reveal a nation. Each player draws in turn.
3. A nation drawn once won't come up again, so no two players get the same nation.
4. When every card has been drawn, an **empty deck** card is shown.
5. Press **Shuffle** at any time to put all the nations back and start over.

Everything runs in your browser: there is no account, no server and no data stored.

### Nations included

The deck currently holds **14 nations**:

Abbasids · Aksumites · Cultists · Guptas · Inuit · Japanese · Magyars · Martians · Mayans · Polynesians · Sassanids · Taino · Tang · Wagadou

---

## ✨ Features

- Fair random draw (Fisher–Yates shuffle), without repeats until you reshuffle.
- Works on phones, tablets and desktop: open it at the table and pass it around.
- Accessible controls: real buttons with labels, and the revealed nation is announced to screen readers.
- Fully static: loads fast and works anywhere GitHub Pages does.

---

## 🛠️ Built With

- [React 19](https://react.dev/) (function components and hooks)
- [Vite 7](https://vitejs.dev/)
- [ESLint 9](https://eslint.org/)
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

---

## 📁 Project structure

```
herald/
├── public/
│   └── cards/          # Nation card images (card-<suit>-<NN>.jpg)
├── src/
│   ├── assets/         # Card back, empty-deck card and background
│   ├── App.jsx         # Deck state (draw / shuffle)
│   ├── Card.jsx        # Shows the current card
│   ├── Navbar.jsx      # Draw and Shuffle buttons
│   ├── Deck.js         # Nation list and shuffle function
│   └── main.jsx        # Entry point
├── .github/workflows/  # Build and deploy to GitHub Pages
└── vite.config.js      # base: '/herald/'
```

---

## ➕ Adding a nation

1. Add the card image to `public/cards/`, following the naming pattern (e.g. `card-a-15.jpg`).
2. Add an entry to the `NATIONS` list in `src/Deck.js`:
   ```js
   { suit: "a", value: "15", name: "New Nation" },
   ```
3. Run `npm run lint` and `npm run build` to check that everything still works.

---

## 🚢 Deployment

Every push to `main` triggers the GitHub Actions workflow in `.github/workflows/main.yml`, which builds the app and publishes it to GitHub Pages at `https://chinozanotti.github.io/herald/`.

The site is served from the `/herald/` path, set by `base` in `vite.config.js`. If you fork the project under a different repository name, update `base` to match.

---

## 🗺️ Roadmap

- Add the remaining nations of *Imperium: Horizons*.
- Show more details for each nation (box/expansion and other attributes).

---

## ⚖️ Disclaimer

*Imperium: Horizons* and its nations, artwork and trademarks belong to their respective owners. Herald is a free, non-commercial fan project made to help players set up their games.
