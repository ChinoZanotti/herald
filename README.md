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
4. When the last nation comes up, the main button becomes **Reshuffle deck**.
5. You can also press **Reshuffle** at any time to put all the nations back and start over. Reshuffled by mistake? Tap **Undo** in the message that appears.

Playing with a group? **Players** deals to 2, 3 or 4 people at once:

- Add names if you like, and give each player one nation or two to choose from. Everyone chooses on their own turn, passing the device around.
- **Draw first player** picks who starts, **Redraw** changes a single player's nation, and **Players** on the first screen brings the table back later, under **In progress**.

**Playing solo?** In **Players**, go down to 1. In **Solo**, Herald draws a nation for you (or two, and you pick one) and another for the Bot. Choose one of the five difficulty levels, which you can change later without drawing again, and open **Bot setup** when the Bot's nation is prepared differently.

**Practice Mode** is there for learning a nation on your own, with no Bot: in **Players**, go down to 1 and choose **Practice**. Herald draws your nation (or two, and you pick one), lists what changes in the setup, counts up to 12 turns and shows two reference scores to compare yours with. You can stop early or step back a turn at any time.

**Campaign Mode** links solo games with one nation: win 5 before you lose 4. In **Players**, go down to 1 and choose **Campaign**. For each game, Herald draws a Bot you have not beaten yet and tells you its difficulty, your starting resources and the cards added to or removed from your starting deck, which you write down after each win. To continue another day, go back to **Players** and pick it under **In progress**. For a harder one, choose **Supreme Ruler** as the difficulty: every game is played at that level, and Herald also counts the Unrest cards for the Commons.

Only one game is kept at a time: dealing a new one replaces it, and **Undo** brings it back. A campaign is kept apart, so you can play other games in between.

Some nations have a **Special setup** button with what to do differently before the first turn.

Once the nations are dealt, open **Setup checklist** to prepare the table step by step: each player, the Commons and, in Solo, the Bot. The steps match the number of players, the nations and whether you use Trade Routes, and Herald asks which box your Commons cards come from. Your checks are kept with the game, and drawing another nation clears them. It is a reminder for people who know the rules, and it does not cover the rulebook's variants.

**Install it** to open Herald full screen from its own icon. On Android and desktop, use **Install** in the app or the browser menu; on iPhone and iPad, tap Share and then **Add to Home Screen**. After the first visit it also works with no connection. When there is a new version, Herald tells you and waits until you tap **Update** or reopen it. On iPhone and iPad, the installed app does not see what the browser saved, so move your game and campaign with **Export data** and **Import data**.

**Settings** has the theme: light, dark, or the same as your device. From there you also open **About**.

**Export data**, also in Settings, saves your filters, names, current game and campaign to a file, as a copy or to continue on another device. **Import data** there shows what the file brings and what it replaces before changing anything, and **Undo** takes it back.

Everything runs in your browser: there is no account and no server. Your filters, the number of players, any names you type, the current game, the campaign and the theme are saved only on your own device, along with whether you have visited before and closed the install notice. "End game" discards the dealt nations and keeps the rest, and "Clear data" in Settings erases your filters, names, game and campaign. The deck you draw from is not saved.

### Nations included

The deck holds **30 nations**:

- **Horizons** (14): Abbasids\* · Aksumites\* · Cultists · Guptas\* · Inuit · Japanese · Magyars · Martians · Mayans · Polynesians · Sassanids\* · Taino · Tang\* · Wagadou\*
- **Classics** (8): Carthaginians · Celts · Greeks · Macedonians · Persians · Romans · Scythians · Vikings
- **Legends** (8): Arthurians · Atlanteans · Egyptians · Mauryans · Minoans · Olmecs · Qin · Utopians

\* Can only be played with Trade Routes, included in *Horizons*.

Use **Filters** to pick the boxes to draw from, the complexity and aggression levels, and whether you are playing with Trade Routes (off until you turn it on, since it needs the *Horizons* box). Levels follow the *Horizons* rulebook, also for the nations in *Classics* and *Legends*. Your choice is remembered on your device.

---

## ✨ Features

- Fair random draw (Fisher–Yates shuffle), without repeats until you reshuffle.
- Deals for 2 to 4 players, with optional names, a choice between two nations and a random first player.
- Solo games against the Bot, with its nation, difficulty and special setup.
- Practice Mode for one player, with a turn counter.
- Campaign Mode: linked solo games that get harder, with what changes in each setup, or a grand campaign at Supreme Ruler level.
- Setup checklist for each game, with every step for the players, the Commons and the Bot.
- Filters by box, complexity, aggression and Trade Routes, remembered between visits.
- Works on phones, tablets and desktop: open it at the table and pass it around.
- Accessible controls: real buttons with labels, and the revealed nation is announced to screen readers.
- Installable, and works offline after the first visit.
- Fully static: loads fast and works anywhere GitHub Pages does.
- Its own visual identity (the Herald design system): no artwork, logos or fonts from the game.

---

## 🛠️ Built With

- [React 19](https://react.dev/) (function components and hooks)
- [Vite 7](https://vitejs.dev/)
- [ESLint 10](https://eslint.org/) and [Vitest](https://vitest.dev/)
- [Atkinson Hyperlegible Next](https://github.com/googlefonts/atkinson-hyperlegible-next), licensed under the [SIL Open Font License 1.1](src/design-system/fonts/OFL.txt)
- GitHub Pages, deployed with GitHub Actions

---

## ⚡ Getting Started

**Requirements:** [Node.js](https://nodejs.org/) 22.13 or later and npm. Version 24, set in `.nvmrc`, is the one used to test and publish.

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
| `npm run lint`    | Checks the code with ESLint and stylelint |
| `npm test`        | Runs the tests with Vitest                |
| `npm run tokens`  | Regenerates `tokens.css` from `tokens.json` |

To browse the design system components while developing, open `/herald/?gallery` on the dev server.

---

## 📁 Project structure

```
herald/
├── public/             # Favicons and third-party licenses
├── scripts/            # Design tokens build, offline settings and the checks run on dist/
├── src/
│   ├── design-system/  # Herald design system: tokens, fonts, brand, icons, components
│   ├── draw/           # Home screen: draw one nation at a time
│   ├── multiplayer/    # Deal to 1-4 players: settings, choosing, results and storage
│   ├── solo/           # Solo Mode: the Bot's nation and difficulty
│   ├── campaign/       # Campaign Mode: results, next game's setup and storage
│   ├── practice/       # Practice Mode: setup, turn counter and final screen
│   ├── filters/        # Filters: logic, storage and panel
│   ├── setup/          # Special setup steps
│   ├── checklist/      # Setup checklist: steps for each game, and what is done
│   ├── pwa/            # Install, offline use and updates
│   ├── settings/       # Settings screen
│   ├── transfer/       # Export and import saved data
│   ├── about/          # About screen: disclaimer, privacy and licences
│   ├── theme/          # Light and dark theme
│   ├── game/           # Nation list, shuffle and the deck reducer
│   ├── dev/            # Component gallery (development only)
│   ├── App.jsx         # Screens and the state they share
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
2. Update the nation counts in `src/game/deck.test.js` and `src/filters/filters.test.js`.
3. Run `npm test`, `npm run lint` and `npm run build` to check that everything still works.

---

## 🚢 Deployment

Every push to `main` triggers the GitHub Actions workflow in `.github/workflows/main.yml`, which builds the app and publishes it to GitHub Pages at `https://chinozanotti.github.io/herald/`.

The site is served from the `/herald/` path, set by `base` in `vite.config.js`. If the repository is ever renamed, `base` has to match the new name.

---

## 📄 License

The code is available under the [MIT License](LICENSE).

The license does not cover:

- **The Herald name, logo, icons and card back** (`src/design-system/brand/`, and the icons in `public/`). If you publish your own version, please use a different name and artwork.
- **Third-party material**, which keeps its own license: see `public/licenses/`.

---

## ⚖️ Disclaimer

*Imperium: Classics*, *Imperium: Legends*, *Imperium: Horizons* and their nations, artwork and trademarks belong to their respective owners. Herald is a free, non-commercial fan project made to help players set up their games.
