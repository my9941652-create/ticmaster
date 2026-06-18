# TicMaster — Premium Tic Tac Toe Game

A production-ready, fully responsive Tic Tac Toe game website with advanced features including Minimax AI, pass-and-play multiplayer, local storage statistics tracking, and programmatic chiptune sound synthesis.

**Developed by Mahendra Yadav**

🎮 **Live Demo:** [https://my9941652-create.github.io/ticmaster/](https://my9941652-create.github.io/ticmaster/)

---

## 🎯 Key Features

- **🎯 Game Modes**:
  - **VS Player**: Local pass-and-play multiplayer with customizable player names.
  - **VS Computer**: Challenge the computer with three difficulty levels:
    - **Easy**: AI makes randomized moves.
    - **Medium**: AI actively blocks your winning rows and goes for open victories.
    - **Unbeatable (Hard)**: Runs the **Minimax Algorithm** for an unbeatable opponent (always results in AI win or a draw).
- **🖥️ UI & Responsive Design**:
  - Premium Dark/Light mode theme with smooth transition fades.
  - Dynamic glassmorphic panels (`backdrop-filter`) with glowing active player indicators.
  - Custom vector SVGs for marker tokens (X and O) utilizing native CSS keyframe scaling animations.
  - Smooth winning strike line transition showing exactly where the winning combination was achieved.
- **📊 Scoreboard & State Persistence**:
  - Score counters for Player 1, Player 2/AI, and Ties.
  - Auto-saved statistics in `localStorage` which persist across page reloads.
  - Total matches played counter and AI Winning Streak counter displayed on the home menu.
  - Option to reset scoreboard records at any time.
- **🔊 Web Audio API Sound System**:
  - Programmatically synthesized retro game audio sounds for cell clicks, game win fanfares, draws, and clear sweeps.
  - No external audio asset downloads required (zero latency, offline support).
  - Sound on/off controls.

---

## 🔧 Technology Stack

- **HTML5**: Semantic structure, SVG icons, and HTML `<dialog>` components.
- **CSS3**: Layout design system, dark mode toggle overrides, responsive grids, and animations.
- **JavaScript (ES6+)**: Game loop state controller, LocalStorage engine, Web Audio nodes, and Minimax recursive intelligence.

---

## 📁 File Structure

```bash
ticmaster/
├── index.html     # Game screens, SVG icons, and modal dialogs
├── index.css      # Theme variables, glassmorphic layout, and transitions
├── index.js       # Game controller, Minimax engine, and synth sound board
└── .gitignore     # IGNORE system files (.DS_Store, node_modules)
```

---

## 🚀 How to Run Locally

1. **Clone the repository**:
   ```bash
   git clone https://github.com/my9941652-create/ticmaster.git
   cd ticmaster
   ```
2. **Start a local server**:
   You can run any static file server, for example with Python:
   ```bash
   python3 -m http.server 8080
   ```
3. **Open in browser**:
   Open [http://localhost:8080](http://localhost:8080) to play the game.
