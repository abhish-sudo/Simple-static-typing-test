/**
 * TypeForge — Typing Speed Test
 * script.js  |  Vanilla JS, no dependencies
 * ─────────────────────────────────────────
 * Modules:
 *   1. Paragraphs pool
 *   2. State management
 *   3. DOM references
 *   4. Rendering (text display)
 *   5. Timer
 *   6. Stats calculation
 *   7. Input handling
 *   8. Results
 *   9. Theme toggle
 *  10. Init
 */

/* ══════════════════════════════════════════
   1. PARAGRAPHS POOL
   ══════════════════════════════════════════ */
const PARAGRAPHS = [
  "The best programmers are not marginally better than merely good ones. They are an order of magnitude better, measured by whatever standard you choose: conceptual creativity, speed, ingenuity of design, or problem-solving ability.",
  "Simplicity is the soul of efficiency. Any fool can write code that a computer can understand. Good programmers write code that humans can understand. Clean code always looks like it was written by someone who cares.",
  "First, solve the problem. Then, write the code. Programs must be written for people to read, and only incidentally for machines to execute. Make it work, make it right, make it fast.",
  "The function of good software is to make the complex appear simple. Code is like humor. When you have to explain it, it's bad. Debugging is twice as hard as writing the code in the first place.",
  "There are only two hard things in computer science: cache invalidation and naming things. A language that doesn't affect the way you think about programming is not worth knowing. Keep it simple.",
  "Software is a great combination between artistry and engineering. When you finally get the code right, it feels like poetry. The art of programming is the art of organizing complexity.",
  "Every great developer you know got there by solving problems they were unqualified to solve until they actually did it. The only way to learn a new programming language is by writing programs in it.",
  "Measuring programming progress by lines of code is like measuring aircraft building progress by weight. The most important property of a program is whether it accomplishes the intention of its user.",
  "Talk is cheap. Show me the code. Any sufficiently advanced technology is indistinguishable from magic. The most disastrous thing you can ever learn is your first programming language.",
  "Computers are good at following instructions but not at reading your mind. Before software can be reusable it first has to be usable. Make each program do one thing well to build systems that work.",
  "The best error message is the one that never shows up. Writing software is one of the most intensely creative activities humans undertake. Good code is its own best documentation.",
  "Without requirements or design, programming is the art of adding bugs to an empty text file. The hardest part of programming is consistently producing clean, readable, maintainable code every single day.",
];

/** Returns a random paragraph different from the current one */
function getRandomParagraph(currentText = '') {
  const pool = PARAGRAPHS.filter(p => p !== currentText);
  return pool[Math.floor(Math.random() * pool.length)];
}

/* ══════════════════════════════════════════
   2. STATE
   ══════════════════════════════════════════ */
const TIMER_DURATION = 60; // seconds

const state = {
  paragraph      : '',       // current paragraph string
  charIndex      : 0,        // how many chars user has processed
  correctCount   : 0,        // total correct keystrokes
  incorrectCount : 0,        // total incorrect keystrokes
  isRunning      : false,    // whether timer is counting
  isFinished     : false,    // whether test ended
  timeLeft       : TIMER_DURATION,
  timerInterval  : null,
  startTime      : null,
};

/** Reset state to defaults (keeps paragraph unless swapped) */
function resetState(newParagraph) {
  clearInterval(state.timerInterval);
  state.paragraph      = newParagraph || state.paragraph;
  state.charIndex      = 0;
  state.correctCount   = 0;
  state.incorrectCount = 0;
  state.isRunning      = false;
  state.isFinished     = false;
  state.timeLeft       = TIMER_DURATION;
  state.timerInterval  = null;
  state.startTime      = null;
}

/* ══════════════════════════════════════════
   3. DOM REFERENCES
   ══════════════════════════════════════════ */
const dom = {
  textDisplay      : document.getElementById('textDisplay'),
  typeInput        : document.getElementById('typeInput'),
  wpmValue         : document.getElementById('wpmValue'),
  accValue         : document.getElementById('accValue'),
  timeValue        : document.getElementById('timeValue'),
  progressBar      : document.getElementById('progressBar'),
  statTime         : document.getElementById('statTime'),
  restartBtn       : document.getElementById('restartBtn'),
  newTextBtn       : document.getElementById('newTextBtn'),
  resultsOverlay   : document.getElementById('resultsOverlay'),
  resultsRestartBtn: document.getElementById('resultsRestartBtn'),
  finalWpm         : document.getElementById('finalWpm'),
  finalAcc         : document.getElementById('finalAcc'),
  finalCorrect     : document.getElementById('finalCorrect'),
  finalErrors      : document.getElementById('finalErrors'),
  resultRating     : document.getElementById('resultRating'),
  themeToggle      : document.getElementById('themeToggle'),
  themeIcon        : document.getElementById('themeIcon'),
  themeLabel       : document.getElementById('themeLabel'),
};

/* ══════════════════════════════════════════
   4. RENDERING — TEXT DISPLAY
   ══════════════════════════════════════════ */

/**
 * Renders the paragraph as individual <span> elements per character.
 * Classes: 'char', plus 'correct' | 'incorrect' | 'current' based on state.
 */
function renderText() {
  dom.textDisplay.innerHTML = '';

  state.paragraph.split('').forEach((char, i) => {
    const span = document.createElement('span');
    span.classList.add('char');
    span.textContent = char;

    if (i < state.charIndex) {
      // Already typed
      // We track correctness via charCorrectness array
      span.classList.add(charCorrectness[i] ? 'correct' : 'incorrect');
    } else if (i === state.charIndex) {
      span.classList.add('current');
    }

    dom.textDisplay.appendChild(span);
  });
}

/* Per-character correctness tracking */
let charCorrectness = []; // bool[]

/** Rebuild charCorrectness from input vs paragraph */
function syncCorrectness(inputValue) {
  charCorrectness = inputValue.split('').map((ch, i) => ch === state.paragraph[i]);
}

/* ══════════════════════════════════════════
   5. TIMER
   ══════════════════════════════════════════ */

function startTimer() {
  if (state.isRunning) return;
  state.isRunning = true;
  state.startTime = Date.now();

  state.timerInterval = setInterval(() => {
    state.timeLeft--;

    updateTimerDisplay();

    if (state.timeLeft <= 0) {
      endTest();
    }
  }, 1000);
}

function updateTimerDisplay() {
  dom.timeValue.textContent = state.timeLeft;

  // Update progress bar
  const pct = (state.timeLeft / TIMER_DURATION) * 100;
  dom.progressBar.style.width = pct + '%';

  // Low-time visual warning
  if (state.timeLeft <= 10) {
    dom.statTime.classList.add('timer-low');
    dom.progressBar.classList.add('low');
  } else {
    dom.statTime.classList.remove('timer-low');
    dom.progressBar.classList.remove('low');
  }
}

/* ══════════════════════════════════════════
   6. STATS CALCULATION
   ══════════════════════════════════════════ */

/** Returns WPM based on correct characters typed so far */
function calculateWPM() {
  if (!state.startTime) return 0;
  const elapsed = (Date.now() - state.startTime) / 1000 / 60; // in minutes
  if (elapsed === 0) return 0;
  // Standard: 1 word = 5 characters (including spaces)
  const wordsTyped = state.correctCount / 5;
  return Math.round(wordsTyped / elapsed);
}

/** Returns accuracy as percentage of correct / total typed */
function calculateAccuracy() {
  const total = state.correctCount + state.incorrectCount;
  if (total === 0) return 100;
  return Math.round((state.correctCount / total) * 100);
}

function updateStats() {
  dom.wpmValue.textContent = calculateWPM();
  dom.accValue.textContent = calculateAccuracy();
}

/* ══════════════════════════════════════════
   7. INPUT HANDLING
   ══════════════════════════════════════════ */

dom.typeInput.addEventListener('input', handleInput);

function handleInput(e) {
  // Don't process if test is over
  if (state.isFinished) {
    dom.typeInput.value = '';
    return;
  }

  const inputVal = dom.typeInput.value;

  // Start timer on first keystroke
  if (!state.isRunning && inputVal.length > 0) {
    startTimer();
  }

  // Keep input in sync with paragraph length
  if (inputVal.length > state.paragraph.length) {
    dom.typeInput.value = inputVal.slice(0, state.paragraph.length);
    return;
  }

  // Sync correctness map
  syncCorrectness(inputVal);

  // Update state counters
  state.charIndex = inputVal.length;

  // Recalculate correct/incorrect from full input
  let correct = 0, incorrect = 0;
  for (let i = 0; i < inputVal.length; i++) {
    if (charCorrectness[i]) correct++;
    else incorrect++;
  }
  state.correctCount   = correct;
  state.incorrectCount = incorrect;

  // Re-render text highlights
  renderText();

  // Update stats panel
  updateStats();

  // Check if user finished the paragraph
  if (inputVal.length === state.paragraph.length) {
    endTest();
  }
}

/* Prevent paste (anti-cheat) */
dom.typeInput.addEventListener('paste', (e) => {
  e.preventDefault();
});

/* Prevent drag-drop text (anti-cheat) */
dom.typeInput.addEventListener('drop', (e) => {
  e.preventDefault();
});

/* Prevent context menu copy shortcuts */
dom.textDisplay.addEventListener('contextmenu', (e) => e.preventDefault());

/* ══════════════════════════════════════════
   8. RESULTS
   ══════════════════════════════════════════ */

function endTest() {
  clearInterval(state.timerInterval);
  state.isFinished = true;
  state.isRunning  = false;
  dom.typeInput.disabled = true;

  const wpm      = calculateWPM();
  const accuracy = calculateAccuracy();

  // Populate results card
  dom.finalWpm.textContent     = wpm;
  dom.finalAcc.textContent     = accuracy;
  dom.finalCorrect.textContent = state.correctCount;
  dom.finalErrors.textContent  = state.incorrectCount;
  dom.resultRating.textContent = getRating(wpm, accuracy);

  // Show overlay
  dom.resultsOverlay.hidden = false;
  dom.resultsOverlay.removeAttribute('hidden');
}

/** Returns a flavor text rating based on WPM + accuracy */
function getRating(wpm, accuracy) {
  if (accuracy < 70) return '💀 Try to be more accurate next time!';
  if (wpm < 20)      return '🐢 Keep practicing — you\'ll get faster!';
  if (wpm < 35)      return '🌱 Decent start! Practice makes perfect.';
  if (wpm < 50)      return '⚡ Not bad! You\'re above average.';
  if (wpm < 70)      return '🔥 Great speed! You\'re a solid typist.';
  if (wpm < 90)      return '🚀 Impressive! You\'re in the top tier.';
  return '🏆 Elite typist! Absolutely blazing speed!';
}

/* ══════════════════════════════════════════
   9. CONTROLS
   ══════════════════════════════════════════ */

/** Full restart — same paragraph */
function restartGame() {
  dom.resultsOverlay.hidden = true;
  resetState();
  charCorrectness = [];
  dom.typeInput.disabled = false;
  dom.typeInput.value    = '';
  dom.wpmValue.textContent  = '0';
  dom.accValue.textContent  = '100';
  dom.timeValue.textContent = TIMER_DURATION;
  dom.progressBar.style.width = '100%';
  dom.progressBar.classList.remove('low');
  dom.statTime.classList.remove('timer-low');
  renderText();
  dom.typeInput.focus();
}

/** New text — pick a different paragraph */
function newText() {
  const para = getRandomParagraph(state.paragraph);
  dom.resultsOverlay.hidden = true;
  resetState(para);
  charCorrectness = [];
  dom.typeInput.disabled = false;
  dom.typeInput.value    = '';
  dom.wpmValue.textContent  = '0';
  dom.accValue.textContent  = '100';
  dom.timeValue.textContent = TIMER_DURATION;
  dom.progressBar.style.width = '100%';
  dom.progressBar.classList.remove('low');
  dom.statTime.classList.remove('timer-low');
  renderText();
  dom.typeInput.focus();
}

dom.restartBtn.addEventListener('click', restartGame);
dom.newTextBtn.addEventListener('click', newText);
dom.resultsRestartBtn.addEventListener('click', newText);

/* Keyboard shortcut: Tab to restart (common in typing tools) */
document.addEventListener('keydown', (e) => {
  if (e.key === 'Tab') {
    e.preventDefault();
    newText();
  }
});

/* ══════════════════════════════════════════
   9. THEME TOGGLE
   ══════════════════════════════════════════ */

const html = document.documentElement;

function applyTheme(theme) {
  html.setAttribute('data-theme', theme);
  if (theme === 'light') {
    dom.themeIcon.textContent  = '🌙';
    dom.themeLabel.textContent = 'Dark';
  } else {
    dom.themeIcon.textContent  = '☀️';
    dom.themeLabel.textContent = 'Light';
  }
  localStorage.setItem('tf-theme', theme);
}

dom.themeToggle.addEventListener('click', () => {
  const current = html.getAttribute('data-theme');
  applyTheme(current === 'dark' ? 'light' : 'dark');
});

/* Restore saved theme */
(function loadTheme() {
  const saved = localStorage.getItem('tf-theme');
  if (saved) applyTheme(saved);
})();

/* ══════════════════════════════════════════
   10. INIT
   ══════════════════════════════════════════ */

function init() {
  state.paragraph = getRandomParagraph();
  charCorrectness = [];
  dom.progressBar.style.width = '100%';
  renderText();
  dom.typeInput.focus();
}

init();