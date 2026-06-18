/**
 * TicMaster — Tic Tac Toe Game Script
 * Developed by Mahendra Yadav
 * Clean, production-ready implementation of Tic Tac Toe game logic,
 * Minimax AI, LocalStorage tracking, and Web Audio API synthesizer.
 */

document.addEventListener('DOMContentLoaded', () => {
  // --- STATE ---
  let gameMode = 'multiplayer'; // 'multiplayer' | 'computer'
  let difficulty = 'easy'; // 'easy' | 'medium' | 'hard'
  let p1Name = 'Player X';
  let p2Name = 'Player O';
  
  let scores = {
    multiplayer: { p1: 0, p2: 0, draws: 0 },
    computer: {
      easy: { player: 0, ai: 0, draws: 0 },
      medium: { player: 0, ai: 0, draws: 0 },
      hard: { player: 0, ai: 0, draws: 0 }
    },
    totalMatches: 0,
    aiStreak: 0 // Keeps track of how many consecutive times AI won/drew against human on Hard
  };

  let board = Array(9).fill(null);
  let isXTurn = true;
  let isGameActive = true;
  let soundEnabled = true;

  // --- AUDIO SYNTH ENGINE (Web Audio API) ---
  let audioCtx = null;

  function initAudio() {
    if (!audioCtx) {
      audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    }
    if (audioCtx.state === 'suspended') {
      audioCtx.resume();
    }
  }

  function playSound(type) {
    if (!soundEnabled) return;
    try {
      initAudio();
      const now = audioCtx.currentTime;
      
      if (type === 'click') {
        // Simple crisp wooden click sound
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(400, now);
        osc.frequency.exponentialRampToValueAtTime(150, now + 0.08);
        
        gain.gain.setValueAtTime(0.3, now);
        gain.gain.exponentialRampToValueAtTime(0.01, now + 0.08);
        
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        osc.start(now);
        osc.stop(now + 0.08);
      } 
      else if (type === 'win') {
        // Upbeat major arpeggio fanfare (C4 -> E4 -> G4 -> C5)
        const notes = [261.63, 329.63, 392.00, 523.25];
        notes.forEach((freq, idx) => {
          const osc = audioCtx.createOscillator();
          const gain = audioCtx.createGain();
          osc.type = 'sine';
          osc.frequency.setValueAtTime(freq, now + idx * 0.08);
          
          gain.gain.setValueAtTime(0.2, now + idx * 0.08);
          gain.gain.exponentialRampToValueAtTime(0.01, now + idx * 0.08 + 0.15);
          
          osc.connect(gain);
          gain.connect(audioCtx.destination);
          osc.start(now + idx * 0.08);
          osc.stop(now + idx * 0.08 + 0.15);
        });
      } 
      else if (type === 'draw') {
        // Melancholic descending beep
        const notes = [293.66, 220.00];
        notes.forEach((freq, idx) => {
          const osc = audioCtx.createOscillator();
          const gain = audioCtx.createGain();
          osc.type = 'triangle';
          osc.frequency.setValueAtTime(freq, now + idx * 0.15);
          
          gain.gain.setValueAtTime(0.2, now + idx * 0.15);
          gain.gain.exponentialRampToValueAtTime(0.01, now + idx * 0.15 + 0.25);
          
          osc.connect(gain);
          gain.connect(audioCtx.destination);
          osc.start(now + idx * 0.15);
          osc.stop(now + idx * 0.15 + 0.25);
        });
      }
      else if (type === 'reset') {
        // Double sweep sound
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(150, now);
        osc.frequency.exponentialRampToValueAtTime(600, now + 0.15);
        
        gain.gain.setValueAtTime(0.15, now);
        gain.gain.exponentialRampToValueAtTime(0.01, now + 0.15);
        
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        osc.start(now);
        osc.stop(now + 0.15);
      }
    } catch (e) {
      console.warn("Web Audio failed to initialize or play sound:", e);
    }
  }

  // --- LOCALSTORAGE & SCORE MANAGER ---
  function loadScores() {
    const savedScores = localStorage.getItem('ticmaster_scores');
    if (savedScores) {
      try {
        scores = JSON.parse(savedScores);
      } catch (e) {
        console.error("Failed to parse saved scores", e);
      }
    }
    const savedSound = localStorage.getItem('ticmaster_sound');
    if (savedSound !== null) {
      soundEnabled = savedSound === 'true';
    }
    updateStartScreenStats();
  }

  function saveScores() {
    localStorage.setItem('ticmaster_scores', JSON.stringify(scores));
    updateStartScreenStats();
  }

  function updateStartScreenStats() {
    document.getElementById('totalWinsCount').textContent = scores.totalMatches || 0;
    document.getElementById('aiStreakCount').textContent = scores.aiStreak || 0;
  }

  // --- UI SELECTORS ---
  const startScreen = document.getElementById('startScreen');
  const gameScreen = document.getElementById('gameScreen');
  const resultDialog = document.getElementById('resultDialog');

  const themeToggle = document.getElementById('themeToggle');
  const modeMultiplayer = document.getElementById('modeMultiplayer');
  const modeComputer = document.getElementById('modeComputer');
  const difficultyContainer = document.getElementById('difficultyContainer');
  const player2InputGroup = document.getElementById('player2InputGroup');

  const player1Input = document.getElementById('player1Input');
  const player2Input = document.getElementById('player2Input');
  const player1Label = document.getElementById('player1Label');

  const diffEasy = document.getElementById('diffEasy');
  const diffMedium = document.getElementById('diffMedium');
  const diffHard = document.getElementById('diffHard');

  const startGameBtn = document.getElementById('startGameBtn');
  const backToMenuBtn = document.getElementById('backToMenuBtn');
  const audioToggleBtn = document.getElementById('audioToggleBtn');
  const resetBoardBtn = document.getElementById('resetBoardBtn');
  const resetStatsBtn = document.getElementById('resetStatsBtn');

  const playAgainBtn = document.getElementById('playAgainBtn');
  const modalMainMenuBtn = document.getElementById('modalMainMenuBtn');

  const boardCells = document.querySelectorAll('.grid-cell');
  const winningLine = document.getElementById('winningLine');
  const turnPlayerName = document.getElementById('turnPlayerName');

  const scoreName1 = document.getElementById('scoreName1');
  const scoreName2 = document.getElementById('scoreName2');
  const scoreVal1 = document.getElementById('scoreVal1');
  const scoreVal2 = document.getElementById('scoreVal2');
  const scoreValDraw = document.getElementById('scoreValDraw');
  const gameModeBadge = document.getElementById('gameModeBadge');

  const audioOnIcon = audioToggleBtn.querySelector('.audio-on-icon');
  const audioOffIcon = audioToggleBtn.querySelector('.audio-off-icon');

  // --- LIGHT/DARK THEME TOGGLE ---
  themeToggle.addEventListener('click', () => {
    playSound('click');
    let currentTheme = document.documentElement.getAttribute('data-theme') || 'dark';
    let newTheme = currentTheme === 'light' ? 'dark' : 'light';
    
    document.documentElement.setAttribute('data-theme', newTheme);
    document.querySelector('meta[name="color-scheme"]').content = newTheme;
    localStorage.setItem('color-scheme', newTheme);
  });

  // --- AUDIO TOGGLE ---
  function updateAudioButtonUI() {
    if (soundEnabled) {
      audioOnIcon.classList.remove('hidden');
      audioOffIcon.classList.add('hidden');
    } else {
      audioOnIcon.classList.add('hidden');
      audioOffIcon.classList.remove('hidden');
    }
  }

  audioToggleBtn.addEventListener('click', () => {
    soundEnabled = !soundEnabled;
    localStorage.setItem('ticmaster_sound', soundEnabled);
    updateAudioButtonUI();
    if (soundEnabled) {
      playSound('click');
    }
  });

  // --- TAB TOGGLE: GAME MODES ---
  function setGameMode(mode) {
    gameMode = mode;
    if (mode === 'multiplayer') {
      modeMultiplayer.classList.add('active');
      modeComputer.classList.remove('active');
      
      // Show P2 input, hide difficulty selector
      player2InputGroup.classList.remove('hidden');
      difficultyContainer.classList.add('hidden');
      
      player1Label.textContent = "Player 1 (X) Name";
      player1Input.value = "Player X";
    } else {
      modeMultiplayer.classList.remove('active');
      modeComputer.classList.add('active');
      
      // Hide P2 input, show difficulty selector
      player2InputGroup.classList.add('hidden');
      difficultyContainer.classList.remove('hidden');
      
      player1Label.textContent = "Player Name (X)";
      player1Input.value = "Player";
    }
  }

  modeMultiplayer.addEventListener('click', () => { playSound('click'); setGameMode('multiplayer'); });
  modeComputer.addEventListener('click', () => { playSound('click'); setGameMode('computer'); });

  // --- DIFFICULTY OPTION SELECTION ---
  const diffBtns = [diffEasy, diffMedium, diffHard];
  diffBtns.forEach(btn => {
    btn.addEventListener('click', (e) => {
      playSound('click');
      diffBtns.forEach(b => b.classList.remove('active'));
      const target = e.currentTarget;
      target.classList.add('active');
      difficulty = target.dataset.diff;
    });
  });

  // --- GAME START TRANSITION ---
  startGameBtn.addEventListener('click', () => {
    playSound('click');
    initAudio(); // Warm up AudioContext

    // Set player names
    p1Name = player1Input.value.trim() || (gameMode === 'multiplayer' ? 'Player X' : 'Player');
    if (gameMode === 'multiplayer') {
      p2Name = player2Input.value.trim() || 'Player O';
      gameModeBadge.textContent = 'VS Player';
    } else {
      const diffLabel = difficulty.charAt(0).toUpperCase() + difficulty.slice(1);
      p2Name = `AI (${diffLabel})`;
      gameModeBadge.textContent = `VS Computer (${diffLabel})`;
    }

    // Update Scorecard Names
    scoreName1.textContent = p1Name;
    scoreName2.textContent = p2Name;

    // Transition Screens
    startScreen.classList.remove('active');
    setTimeout(() => {
      startScreen.style.display = 'none';
      gameScreen.style.display = 'flex';
      setTimeout(() => {
        gameScreen.classList.add('active');
      }, 50);
    }, 400);

    // Initial Score Display
    updateScoreboardUI();

    // Start Game Round
    resetBoard();
  });

  // --- BACK TO MENU ---
  backToMenuBtn.addEventListener('click', () => {
    playSound('click');
    gameScreen.classList.remove('active');
    setTimeout(() => {
      gameScreen.style.display = 'none';
      startScreen.style.display = 'flex';
      setTimeout(() => {
        startScreen.classList.add('active');
      }, 50);
    }, 400);
  });

  // --- GAMEPLAY CONTROL LOGIC ---
  const winConditions = [
    [0, 1, 2], [3, 4, 5], [6, 7, 8], // Rows
    [0, 3, 6], [1, 4, 7], [2, 5, 8], // Columns
    [0, 4, 8], [2, 4, 6]             // Diagonals
  ];

  function handleCellClick(e) {
    if (!isGameActive) return;
    
    // In computer mode, block clicks if it's the AI's turn
    if (gameMode === 'computer' && !isXTurn) return;

    const cell = e.currentTarget;
    const idx = parseInt(cell.dataset.index);

    if (board[idx] !== null) return; // Cell already occupied

    makeMove(idx);

    if (isGameActive && gameMode === 'computer' && !isXTurn) {
      // Trigger AI turn after a short delay
      setTimeout(makeAIMove, 600);
    }
  }

  function makeMove(idx) {
    const symbol = isXTurn ? 'X' : 'O';
    board[idx] = symbol;

    // Render in UI
    const cell = boardCells[idx];
    cell.classList.add(symbol === 'X' ? 'cell-x' : 'cell-o');
    cell.setAttribute('aria-label', `Cell ${Math.floor(idx/3)+1}, ${idx%3+1}: Filled with ${symbol}`);
    
    playSound('click');

    // Check game results
    const winInfo = checkWinner(board);
    
    if (winInfo) {
      handleWin(winInfo);
    } else if (isBoardFull(board)) {
      handleDraw();
    } else {
      // Toggle turns
      isXTurn = !isXTurn;
      updateActivePlayerCard();
    }
  }

  function updateActivePlayerCard() {
    const scoreCard1 = document.getElementById('scoreCard1');
    const scoreCard2 = document.getElementById('scoreCard2');
    
    if (isXTurn) {
      scoreCard1.classList.add('active');
      scoreCard2.classList.remove('active');
      turnPlayerName.textContent = p1Name;
    } else {
      scoreCard1.classList.remove('active');
      scoreCard2.classList.add('active');
      turnPlayerName.textContent = p2Name;
    }
  }

  function checkWinner(tempBoard) {
    for (let i = 0; i < winConditions.length; i++) {
      const [a, b, c] = winConditions[i];
      if (tempBoard[a] && tempBoard[a] === tempBoard[b] && tempBoard[a] === tempBoard[c]) {
        return { symbol: tempBoard[a], combo: [a, b, c], comboIdx: i };
      }
    }
    return null;
  }

  function isBoardFull(tempBoard) {
    return tempBoard.every(cell => cell !== null);
  }

  // Handle Win State
  function handleWin(winInfo) {
    isGameActive = false;
    playSound('win');
    
    // 1. Add classes for winning cells pulse animation
    winInfo.combo.forEach(idx => {
      boardCells[idx].classList.add('winning-cell');
    });

    // 2. Display winning strike line animation
    const lineNames = ['row-0', 'row-1', 'row-2', 'col-0', 'col-1', 'col-2', 'diag-0', 'diag-1'];
    winningLine.className = `winning-line ${lineNames[winInfo.comboIdx]}`;

    // 3. Update scores
    scores.totalMatches += 1;
    let winnerText = "";
    let emoji = "🏆";
    
    if (gameMode === 'multiplayer') {
      if (winInfo.symbol === 'X') {
        scores.multiplayer.p1 += 1;
        winnerText = `${p1Name} wins the match!`;
      } else {
        scores.multiplayer.p2 += 1;
        winnerText = `${p2Name} wins the match!`;
      }
    } else {
      // VS Computer
      if (winInfo.symbol === 'X') {
        scores.computer[difficulty].player += 1;
        winnerText = `Incredible! You beat the AI!`;
        emoji = "🥇";
        if (difficulty === 'hard') {
          scores.aiStreak = 0; // Human broke AI's streak
        }
      } else {
        scores.computer[difficulty].ai += 1;
        winnerText = `${p2Name} takes this round!`;
        emoji = "🤖";
        if (difficulty === 'hard') {
          scores.aiStreak += 1; // Increment AI's winning streak
        }
      }
    }

    saveScores();
    updateScoreboardUI();

    // 4. Show dialog box with a delay so the winning stroke animation is seen
    setTimeout(() => {
      showResultModal(emoji, "Winner Announcement", winnerText);
    }, 1200);
  }

  // Handle Draw State
  function handleDraw() {
    isGameActive = false;
    playSound('draw');
    
    scores.totalMatches += 1;
    
    if (gameMode === 'multiplayer') {
      scores.multiplayer.draws += 1;
    } else {
      scores.computer[difficulty].draws += 1;
      if (difficulty === 'hard') {
        scores.aiStreak += 1; // Draw against hard AI keeps the streak alive
      }
    }

    saveScores();
    updateScoreboardUI();

    setTimeout(() => {
      showResultModal("🤝", "It's a Draw!", "Both sides played brilliantly.");
    }, 800);
  }

  // Show Modal Dialogue
  function showResultModal(emoji, title, desc) {
    document.getElementById('resultBadge').textContent = emoji;
    document.getElementById('dialogTitle').textContent = title;
    document.getElementById('resultText').textContent = desc;
    resultDialog.showModal();
  }

  // Update Scoreboard Values
  function updateScoreboardUI() {
    if (gameMode === 'multiplayer') {
      scoreVal1.textContent = scores.multiplayer.p1;
      scoreVal2.textContent = scores.multiplayer.p2;
      scoreValDraw.textContent = scores.multiplayer.draws;
    } else {
      scoreVal1.textContent = scores.computer[difficulty].player;
      scoreVal2.textContent = scores.computer[difficulty].ai;
      scoreValDraw.textContent = scores.computer[difficulty].draws;
    }
  }

  // Reset current board round
  function resetBoard() {
    board = Array(9).fill(null);
    isXTurn = true;
    isGameActive = true;
    
    // Clear styles
    boardCells.forEach(cell => {
      cell.className = 'grid-cell';
      cell.setAttribute('aria-label', `Cell empty`);
    });
    
    winningLine.className = 'winning-line';
    updateActivePlayerCard();
  }

  // Reset Scores completely
  function resetAllScores() {
    playSound('reset');
    if (gameMode === 'multiplayer') {
      scores.multiplayer = { p1: 0, p2: 0, draws: 0 };
    } else {
      scores.computer[difficulty] = { player: 0, ai: 0, draws: 0 };
      if (difficulty === 'hard') {
        scores.aiStreak = 0;
      }
    }
    saveScores();
    updateScoreboardUI();
  }

  resetBoardBtn.addEventListener('click', () => {
    playSound('reset');
    resetBoard();
  });
  
  resetStatsBtn.addEventListener('click', () => {
    if (confirm("Are you sure you want to reset the scoreboard values for this game setup?")) {
      resetAllScores();
    }
  });

  // Modal actions
  playAgainBtn.addEventListener('click', () => {
    resultDialog.close();
    resetBoard();
  });

  modalMainMenuBtn.addEventListener('click', () => {
    resultDialog.close();
    backToMenuBtn.click();
  });

  // Dialog Backdrop Click Light Dismiss Fallback for Safari
  if (!('closedBy' in HTMLDialogElement.prototype)) {
    resultDialog.addEventListener('click', (event) => {
      if (event.target !== resultDialog) return;
      const rect = resultDialog.getBoundingClientRect();
      const isInside = (
        rect.top <= event.clientY &&
        event.clientY <= rect.top + rect.height &&
        rect.left <= event.clientX &&
        event.clientX <= rect.left + rect.width
      );
      if (!isInside) {
        resultDialog.close();
      }
    });
  }

  // Setup click listeners for cells
  boardCells.forEach(cell => {
    cell.addEventListener('click', handleCellClick);
  });

  // --- ARTIFICIAL INTELLIGENCE MOVE ENGINE ---
  function makeAIMove() {
    if (!isGameActive) return;

    let moveIdx;
    
    if (difficulty === 'easy') {
      moveIdx = getRandomMove();
    } else if (difficulty === 'medium') {
      moveIdx = getMediumMove();
    } else {
      // Unbeatable Hard (Minimax)
      moveIdx = getBestMoveMinimax();
    }

    if (moveIdx !== undefined && moveIdx !== null) {
      makeMove(moveIdx);
    }
  }

  function getRandomMove() {
    const emptyCells = board.map((val, idx) => val === null ? idx : null).filter(val => val !== null);
    if (emptyCells.length === 0) return null;
    return emptyCells[Math.floor(Math.random() * emptyCells.length)];
  }

  function getMediumMove() {
    // 1. Check if AI ('O') can win in this move
    for (let i = 0; i < winConditions.length; i++) {
      const [a, b, c] = winConditions[i];
      if (board[a] === 'O' && board[b] === 'O' && board[c] === null) return c;
      if (board[a] === 'O' && board[c] === 'O' && board[b] === null) return b;
      if (board[b] === 'O' && board[c] === 'O' && board[a] === null) return a;
    }

    // 2. Check if Human ('X') is winning in this move and block them
    for (let i = 0; i < winConditions.length; i++) {
      const [a, b, c] = winConditions[i];
      if (board[a] === 'X' && board[b] === 'X' && board[c] === null) return c;
      if (board[a] === 'X' && board[c] === 'X' && board[b] === null) return b;
      if (board[b] === 'X' && board[c] === 'X' && board[a] === null) return a;
    }

    // 3. Take center if open (50% chance for medium difficulty)
    if (board[4] === null && Math.random() > 0.4) {
      return 4;
    }

    // 4. Take corners if open
    const corners = [0, 2, 6, 8].filter(idx => board[idx] === null);
    if (corners.length > 0 && Math.random() > 0.5) {
      return corners[Math.floor(Math.random() * corners.length)];
    }

    // 5. Fallback to random
    return getRandomMove();
  }

  // --- MINIMAX CORE (Hard AI) ---
  function getBestMoveMinimax() {
    let bestScore = -Infinity;
    let bestMove = null;

    // Root call
    for (let i = 0; i < 9; i++) {
      if (board[i] === null) {
        board[i] = 'O'; // AI places 'O'
        let score = minimax(board, 0, false);
        board[i] = null; // Undo move

        if (score > bestScore) {
          bestScore = score;
          bestMove = i;
        }
      }
    }
    return bestMove;
  }

  function minimax(tempBoard, depth, isMaximizing) {
    const result = checkWinner(tempBoard);
    
    if (result) {
      // Return score relative to current recursion depth
      // Subtracting/adding depth encourages quicker wins / slower losses
      return result.symbol === 'O' ? (10 - depth) : (depth - 10);
    }
    
    if (isBoardFull(tempBoard)) {
      return 0;
    }

    if (isMaximizing) {
      let bestScore = -Infinity;
      for (let i = 0; i < 9; i++) {
        if (tempBoard[i] === null) {
          tempBoard[i] = 'O';
          let score = minimax(tempBoard, depth + 1, false);
          tempBoard[i] = null;
          bestScore = Math.max(score, bestScore);
        }
      }
      return bestScore;
    } else {
      let bestScore = Infinity;
      for (let i = 0; i < 9; i++) {
        if (tempBoard[i] === null) {
          tempBoard[i] = 'X';
          let score = minimax(tempBoard, depth + 1, true);
          tempBoard[i] = null;
          bestScore = Math.min(score, bestScore);
        }
      }
      return bestScore;
    }
  }

  // --- INITIALIZATION ---
  loadScores();
  updateAudioButtonUI();
  setGameMode('multiplayer'); // Default view
});
