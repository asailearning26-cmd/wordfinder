// ------------------------------------------------------------
// WORDFINDER
// Classic 4x4 dice, drag-to-select, dictionary validation,
// Easy / Hard boards, and a full word list at the end of each round.
// Depends on: wordlist.js (window.BOGGLE_WORDS) and solver.js (window.BoggleSolver)
// ------------------------------------------------------------

// Classic 16-cube letter dice (16 cubes, 6 faces each). 'Qu' is a single face
// that counts as two letters, as on the classic dice.
const DICE = [
  ['A','A','E','E','G','N'],
  ['A','B','B','J','O','O'],
  ['A','C','H','O','P','S'],
  ['A','F','F','K','P','S'],
  ['A','O','O','T','T','W'],
  ['C','I','M','O','T','U'],
  ['D','E','I','L','R','X'],
  ['D','E','L','R','V','Y'],
  ['D','I','S','T','T','Y'],
  ['E','E','G','H','N','W'],
  ['E','E','I','N','S','U'],
  ['E','H','R','T','V','W'],
  ['E','L','R','T','T','Y'],
  ['E','I','O','S','S','T'],
  ['H','I','M','N','Qu','U'],
  ['H','L','N','N','R','Z']
];

const GRID_SIZE = 4;
const GAME_SECONDS = 120;
const MIN_WORD_LEN = 3;
const LONGEST_WORD_BONUS = 1;

// Difficulty is decided by how many words the board contains.
// Measured over thousands of random boards with the bundled dictionary,
// the median board has ~89 words:
//   easy: 130+ words (median ~160), longest word is usually 7-8 letters
//   hard: 35-65 words (median ~52),  longest word is usually 5-7 letters
// minLongest keeps the longest-word bonus from being trivial on a dull board.
const MODES = {
  easy: { label: 'Easy', minWords: 130, maxWords: Infinity, minLongest: 6 },
  hard: { label: 'Hard', minWords: 35,  maxWords: 65,       minLongest: 5 }
};
const MAX_BOARD_ATTEMPTS = 1500;

// ---------- Sound ----------
// audio.js provides GameAudio. If it is missing, the game still works silently.
const sound = window.GameAudio || {
  init() {}, startMusic() {}, stopMusic() {}, duck() {}, tick() {},
  setMuted() {}, isMuted() { return true; }, isSupported() { return false; }
};
const TICK_SECONDS = 10;     // the clock ticks during the last 10 seconds

// ---------- Dictionary + solver ----------

const dictionaryWords = (window.BOGGLE_WORDS || []).map(w => w.toUpperCase());
const dictionary = new Set(dictionaryWords);
const trie = BoggleSolver.buildTrie(dictionaryWords);

// ---------- DOM ----------

const boardEl = document.getElementById('board');
const timerEl = document.getElementById('timer');
const scoreEl = document.getElementById('score');
const wordCountEl = document.getElementById('wordCount');
const modeLabelEl = document.getElementById('modeLabel');
const currentWordEl = document.getElementById('currentWord');
const messageEl = document.getElementById('message');
const wordListEl = document.getElementById('wordList');
const foundHeaderCountEl = document.getElementById('foundHeaderCount');
const startOverlay = document.getElementById('startOverlay');
const resultsEl = document.getElementById('results');
const resultsSummaryEl = document.getElementById('resultsSummary');
const longestCalloutEl = document.getElementById('longestCallout');
const resultsGroupsEl = document.getElementById('resultsGroups');
const pathWordEl = document.getElementById('pathWord');
const pathGridEl = document.getElementById('pathGrid');
const pathHintEl = document.getElementById('pathHint');
const soundBtn = document.getElementById('soundBtn');

// The hero (avatar + name) is optional from the game's point of view: if hero.js
// is missing, a stub keeps everything else working.
const hero = window.Hero || { init(cb) { cb && cb(); }, open() {}, say() {}, beginRound() {}, endRound() {}, stopRound() {}, get: () => null };
const startTitleEl = document.getElementById('startTitle');
const stripWordEl = document.getElementById('stripWord');
const stripMsgEl = document.getElementById('stripMsg');
const srStatusEl = document.getElementById('srStatus');
const startBtnEl = document.getElementById('startBtn');

// Screen-reader announcements (a polite live region, so they don't interrupt)
function announce(text) {
  srStatusEl.textContent = '';
  setTimeout(() => { srStatusEl.textContent = text; }, 30);
}

// ---------- State ----------

let cells = [];              // {letter, row, col, el}
let selection = [];          // indices into cells, in order
let dragging = false;
let foundWords = new Map();  // word -> points earned (including any bonus)
let score = 0;
let timeLeft = GAME_SECONDS;
let timerInterval = null;
let gameActive = false;

let mode = 'easy';
try {
  const saved = localStorage.getItem('boggleMode');
  if (saved && MODES[saved]) mode = saved;
} catch (e) { /* storage unavailable, keep default */ }

let boardWords = [];         // every valid word on the current board (uppercase, sorted)
let longestLen = 0;          // length of the longest word on the board
let longestWords = new Set();// all words of that length (ties are possible)
let foundLongest = false;    // has the player earned the bonus this round
let boardPaths = new Map();  // word -> tile path (indices into cells) for every board word
let viewingWord = null;      // word currently shown in the path viewer

// ---------- Mode picker (start screen + results screen share state) ----------

function setMode(newMode) {
  if (!MODES[newMode]) return;
  mode = newMode;
  try { localStorage.setItem('boggleMode', mode); } catch (e) { /* ignore */ }
  document.querySelectorAll('.mode-option').forEach(btn => {
    const selected = btn.dataset.mode === mode;
    btn.setAttribute('aria-checked', selected ? 'true' : 'false');
    btn.classList.toggle('selected', selected);
  });
}

document.querySelectorAll('.mode-option').forEach(btn => {
  btn.addEventListener('click', () => setMode(btn.dataset.mode));
});

// ---------- Board generation ----------

function rollFaces() {
  const dice = [...DICE];
  for (let i = dice.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [dice[i], dice[j]] = [dice[j], dice[i]];
  }
  return dice.map(die => die[Math.floor(Math.random() * die.length)]);
}

// Re-roll until the board's word count fits the chosen mode.
// If nothing fits within the attempt limit, use the closest board found.
function generateBoard(modeKey) {
  const { minWords, maxWords, minLongest } = MODES[modeKey];
  let best = null;
  let bestGap = Infinity;

  for (let attempt = 0; attempt < MAX_BOARD_ATTEMPTS; attempt++) {
    const faces = rollFaces();
    const words = BoggleSolver.solve(faces, trie, GRID_SIZE, MIN_WORD_LEN);
    const n = words.length;
    const longest = words.reduce((max, w) => Math.max(max, w.length), 0);
    if (n >= minWords && n <= maxWords && longest >= minLongest) return { faces, words };

    let gap = n < minWords ? minWords - n : (n > maxWords ? n - maxWords : 0);
    if (longest < minLongest) gap += 50 * (minLongest - longest);
    if (gap < bestGap) { bestGap = gap; best = { faces, words }; }
  }
  return best;
}

function renderBoard(faces) {
  boardEl.innerHTML = '';
  cells = [];
  for (let r = 0; r < GRID_SIZE; r++) {
    for (let c = 0; c < GRID_SIZE; c++) {
      const idx = r * GRID_SIZE + c;
      const letter = faces[idx];
      const tile = document.createElement('div');
      tile.className = 'tile';
      tile.textContent = letter;
      tile.dataset.index = idx;
      tile.setAttribute('role', 'img');
      tile.setAttribute('aria-label', `${letter === 'Qu' ? 'Q U' : letter}, row ${r + 1}, column ${c + 1}`);
      boardEl.appendChild(tile);
      cells.push({ letter, row: r, col: c, el: tile });
    }
  }
}

function setupBoard() {
  const { faces, words } = generateBoard(mode);
  boardWords = words;
  boardPaths = BoggleSolver.solveWithPaths(faces, trie, GRID_SIZE, MIN_WORD_LEN);
  viewingWord = null;
  longestLen = words.reduce((max, w) => Math.max(max, w.length), 0);
  longestWords = new Set(words.filter(w => w.length === longestLen));
  foundLongest = false;
  renderBoard(faces);
}

// ---------- Selection helpers ----------

function isAdjacent(i, j) {
  const a = cells[i], b = cells[j];
  return Math.abs(a.row - b.row) <= 1 && Math.abs(a.col - b.col) <= 1 && i !== j;
}

function currentWordString() {
  return selection.map(i => cells[i].letter).join('').toUpperCase();
}

function updateCurrentWordDisplay() {
  currentWordEl.textContent = selection.length ? currentWordString() : ' ';
  stripWordEl.textContent = selection.length ? currentWordString() : '\u00a0';
}

function clearSelection() {
  selection.forEach(i => cells[i].el.classList.remove('selected'));
  selection = [];
  updateCurrentWordDisplay();
}

function showMessage(text, isError) {
  messageEl.textContent = text;
  messageEl.className = 'message' + (isError ? ' error' : '');
  stripMsgEl.textContent = text;
  stripMsgEl.className = 'strip-msg' + (isError ? ' error' : '');
  clearTimeout(showMessage._t);
  showMessage._t = setTimeout(() => { messageEl.textContent = ''; stripMsgEl.textContent = ''; }, 1800);
}

// ---------- Scoring ----------
// 3 letters = 1 point, 4 = 2, 5 = 3, and so on (letters minus 2).
// Finding a longest word on the board earns a bonus point, once per round.

function pointsForLength(len) {
  return Math.max(0, len - (MIN_WORD_LEN - 1));
}

function submitSelection() {
  if (!gameActive) { clearSelection(); return; }
  const word = currentWordString();

  // The word string is uppercase, so 'Qu' is already two characters long.
  if (word.length < MIN_WORD_LEN) {
    clearSelection();
    return;
  }

  if (foundWords.has(word)) {
    showMessage('Already found', true);
    announce(`${word} already found`);
    flashInvalid();
  } else if (!dictionary.has(word)) {
    showMessage('Not a word', true);
    announce(`${word} is not a word`);
    flashInvalid();
    if (Math.random() < 0.15) hero.say('oops');
  } else {
    let pts = pointsForLength(word.length);
    let isLongest = false;
    if (longestWords.has(word) && !foundLongest) {
      foundLongest = true;
      isLongest = true;
      pts += LONGEST_WORD_BONUS;
    }
    foundWords.set(word, pts);
    score += pts;
    scoreEl.textContent = score;
    wordCountEl.textContent = foundWords.size;
    foundHeaderCountEl.textContent = foundWords.size;
    addWordToList(word, pts, isLongest);
    showMessage(isLongest
      ? `Longest word on the board! +${pts} (includes +${LONGEST_WORD_BONUS} bonus)`
      : `+${pts}`, false);
    announce(`${word}, ${pts} ${pts === 1 ? 'point' : 'points'}${isLongest ? ', the longest word on the board' : ''}. Score ${score}.`);
    // The companion reacts: always for the longest word, usually for big words, sometimes for the rest
    if (isLongest) hero.say('longest', { force: true });
    else if (word.length >= 5) hero.say('big', { force: true });
    else if (Math.random() < 0.3) hero.say('found');
  }
  clearSelection();
}

function flashInvalid() {
  selection.forEach(i => {
    const el = cells[i].el;
    el.classList.add('invalid-flash');
    setTimeout(() => el.classList.remove('invalid-flash'), 350);
  });
}

function addWordToList(word, pts, isLongest) {
  const li = document.createElement('li');
  if (isLongest) li.classList.add('longest');
  const label = document.createElement('span');
  label.textContent = isLongest ? `${word} (longest)` : word;
  const span = document.createElement('span');
  span.className = 'pts';
  span.textContent = '+' + pts;
  li.appendChild(label);
  li.appendChild(span);
  wordListEl.appendChild(li);
}

// ---------- Selection input handling (mouse + touch) ----------

function tileIndexFromPoint(x, y) {
  const el = document.elementFromPoint(x, y);
  if (!el || !el.classList.contains('tile')) return null;
  return Number(el.dataset.index);
}

function startSelection(idx) {
  if (!gameActive) return;
  dragging = true;
  selection = [idx];
  cells[idx].el.classList.add('selected');
  updateCurrentWordDisplay();
}

function extendSelection(idx) {
  if (!dragging || idx === null) return;
  const last = selection[selection.length - 1];
  if (idx === last) return;

  // Backtrack: moving onto the second-to-last cell undoes the last pick
  if (selection.length > 1 && idx === selection[selection.length - 2]) {
    cells[last].el.classList.remove('selected');
    selection.pop();
    updateCurrentWordDisplay();
    return;
  }

  if (selection.includes(idx)) return;
  if (!isAdjacent(last, idx)) return;

  selection.push(idx);
  cells[idx].el.classList.add('selected');
  updateCurrentWordDisplay();
}

function endSelection() {
  if (!dragging) return;
  dragging = false;
  submitSelection();
}

boardEl.addEventListener('mousedown', (e) => {
  const tile = e.target.closest('.tile');
  if (!tile) return;
  startSelection(Number(tile.dataset.index));
});

document.addEventListener('mousemove', (e) => {
  if (!dragging) return;
  extendSelection(tileIndexFromPoint(e.clientX, e.clientY));
});

document.addEventListener('mouseup', endSelection);

boardEl.addEventListener('touchstart', (e) => {
  const touch = e.touches[0];
  const idx = tileIndexFromPoint(touch.clientX, touch.clientY);
  if (idx !== null) {
    e.preventDefault();
    startSelection(idx);
  }
}, { passive: false });

document.addEventListener('touchmove', (e) => {
  if (!dragging) return;
  e.preventDefault();
  const touch = e.touches[0];
  extendSelection(tileIndexFromPoint(touch.clientX, touch.clientY));
}, { passive: false });

document.addEventListener('touchend', endSelection);

// ---------- Results screen ----------

function plural(n, singular, pluralForm) {
  return n === 1 ? singular : (pluralForm || singular + 's');
}

function makeChip(word) {
  const chip = document.createElement('button');
  chip.type = 'button';
  chip.className = 'word-chip';
  chip.textContent = word;
  chip.dataset.word = word;
  chip.setAttribute('aria-pressed', 'false');
  if (longestWords.has(word)) chip.classList.add('longest');
  chip.classList.add(foundWords.has(word) ? 'found' : 'missed');
  chip.addEventListener('click', () => {
    // Selecting the word that is already shown clears the highlight.
    showWordPath(viewingWord === word ? null : word);
  });
  return chip;
}

// ---------- Word path viewer ----------
// Highlights the chosen word on the main board and in a small preview that
// stays beside/above the word list, with numbers showing the tile order.

function clearBoardPath() {
  cells.forEach(c => {
    c.el.classList.remove('path');
    c.el.removeAttribute('data-step');
  });
}

function renderPathGrid(path) {
  pathGridEl.innerHTML = '';
  const stepOf = new Map();
  if (path) path.forEach((cellIndex, step) => stepOf.set(cellIndex, step + 1));
  cells.forEach((c, i) => {
    const mini = document.createElement('div');
    mini.className = 'path-cell';
    mini.textContent = c.letter;
    if (stepOf.has(i)) {
      mini.classList.add('on-path');
      mini.dataset.step = stepOf.get(i);
    }
    pathGridEl.appendChild(mini);
  });
}

function showWordPath(word) {
  viewingWord = word;
  clearBoardPath();

  document.querySelectorAll('#resultsGroups .word-chip').forEach(chip => {
    const selected = chip.dataset.word === word;
    chip.classList.toggle('viewing', selected);
    chip.setAttribute('aria-pressed', selected ? 'true' : 'false');
  });

  if (!word || !boardPaths.has(word)) {
    pathWordEl.textContent = 'Pick a word';
    pathHintEl.textContent = 'Select any word to see where it sits on the board.';
    renderPathGrid(null);
    return;
  }

  const path = boardPaths.get(word);
  path.forEach((cellIndex, step) => {
    cells[cellIndex].el.classList.add('path');
    cells[cellIndex].el.dataset.step = step + 1;
  });

  const status = foundWords.has(word) ? 'You found this one' : 'You missed this one';
  const longest = longestWords.has(word) ? ', and it is a longest word' : '';
  pathWordEl.textContent = word;
  pathHintEl.textContent = `${status}${longest}.`;
  renderPathGrid(path);
}

function renderResults() {
  const total = boardWords.length;
  const foundCount = foundWords.size;

  resultsSummaryEl.textContent =
    `${MODES[mode].label} board: you found ${foundCount} of ${total} possible ${plural(total, 'word')} ` +
    `and scored ${score} ${plural(score, 'point')}.`;

  // Longest word callout (ties are listed together)
  const longestList = Array.from(longestWords).sort();
  const lengthText = `${longestLen} letters`;
  const namesText = longestList.join(', ');
  const heading = longestList.length === 1 ? 'Longest word' : 'Longest words';
  const outcome = foundLongest
    ? `You found it and earned the +${LONGEST_WORD_BONUS} bonus.`
    : `You missed it. Finding it earns a +${LONGEST_WORD_BONUS} bonus.`;
  longestCalloutEl.innerHTML = '';
  const h = document.createElement('strong');
  h.textContent = `${heading} (${lengthText}): `;
  const names = document.createElement('span');
  names.className = 'longest-names';
  names.textContent = namesText;
  const note = document.createElement('p');
  note.textContent = outcome;
  longestCalloutEl.appendChild(h);
  longestCalloutEl.appendChild(names);
  longestCalloutEl.appendChild(note);
  longestCalloutEl.classList.toggle('got-it', foundLongest);

  // Group every word by length, longest first
  const byLength = new Map();
  boardWords.forEach(w => {
    if (!byLength.has(w.length)) byLength.set(w.length, []);
    byLength.get(w.length).push(w);
  });
  const lengths = Array.from(byLength.keys()).sort((a, b) => b - a);

  resultsGroupsEl.innerHTML = '';
  lengths.forEach(len => {
    const words = byLength.get(len);
    const foundInGroup = words.filter(w => foundWords.has(w)).length;

    const group = document.createElement('div');
    group.className = 'word-group';

    const title = document.createElement('h4');
    title.textContent = `${len} letters`;
    const count = document.createElement('span');
    count.className = 'group-count';
    count.textContent = `${foundInGroup} of ${words.length} found`;
    title.appendChild(count);

    const list = document.createElement('div');
    list.className = 'chip-list';
    words.forEach(w => list.appendChild(makeChip(w)));

    group.appendChild(title);
    group.appendChild(list);
    resultsGroupsEl.appendChild(group);
  });
}

function showResults() {
  renderResults();
  showWordPath(Array.from(longestWords).sort()[0]);
  resultsEl.classList.remove('hidden');
  const reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  resultsEl.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' });
}

// ---------- Timer & game flow ----------

function formatTime(sec) {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${m}:${s.toString().padStart(2, '0')}`;
}

function startGame() {
  document.body.classList.remove('time-urgent');
  setupBoard();
  clearBoardPath();
  boardEl.classList.remove('locked');
  foundWords.clear();
  score = 0;
  timeLeft = GAME_SECONDS;
  scoreEl.textContent = '0';
  wordCountEl.textContent = '0';
  foundHeaderCountEl.textContent = '0';
  modeLabelEl.textContent = MODES[mode].label;
  wordListEl.innerHTML = '';
  clearSelection();
  timerEl.textContent = formatTime(timeLeft);
  timerEl.classList.remove('low');
  startOverlay.classList.add('hidden');
  resultsEl.classList.add('hidden');
  gameActive = true;
  // Tell screen-reader users the new letters, row by row
  const rows = [];
  for (let r = 0; r < GRID_SIZE; r++) rows.push(`Row ${r + 1}: ` + cells.slice(r * GRID_SIZE, (r + 1) * GRID_SIZE).map(c => c.letter).join(', '));
  announce(`New round, ${Math.round(GAME_SECONDS / 60)} minutes, ${MODES[mode].label} mode. ${rows.join('. ')}.`);
  boardEl.tabIndex = -1;
  boardEl.focus({ preventScroll: true });
  hero.beginRound();
  sound.startMusic();   // runs inside a click handler, which browsers require for audio

  clearInterval(timerInterval);
  timerInterval = setInterval(() => {
    timeLeft--;
    timerEl.textContent = formatTime(timeLeft);
    if (timeLeft <= 20) timerEl.classList.add('low');
    // Last 10 seconds: a visual warning for anyone playing with the sound off
    if (timeLeft <= TICK_SECONDS && timeLeft > 0) document.body.classList.add('time-urgent');
    if (timeLeft === 60 || timeLeft === 30 || timeLeft === 10) announce(`${timeLeft} seconds left`);
    if (timeLeft === 20) hero.say('hurry', { force: true });
    if (timeLeft === TICK_SECONDS) sound.duck(true);          // quieten the music so the ticks stand out
    if (timeLeft <= TICK_SECONDS && timeLeft > 0) sound.tick();
    if (timeLeft <= 0) endGame();
  }, 1000);
}

function endGame() {
  document.body.classList.remove('time-urgent');
  gameActive = false;
  dragging = false;
  clearInterval(timerInterval);
  clearSelection();
  boardEl.classList.add('locked');
  sound.stopMusic(1.2);
  hero.endRound(score);
  showResults();
}

function updateSoundButton() {
  soundBtn.textContent = sound.isMuted() ? 'Sound off' : 'Sound on';
}
if (sound.isSupported()) {
  soundBtn.addEventListener('click', () => {
    sound.init();
    sound.setMuted(!sound.isMuted());
    updateSoundButton();
  });
  updateSoundButton();
} else {
  soundBtn.hidden = true;
}

document.getElementById('startBtn').addEventListener('click', startGame);
document.getElementById('playAgainBtn').addEventListener('click', () => {
  window.scrollTo({ top: 0 });
  startGame();
});
document.getElementById('newGameBtn').addEventListener('click', startGame);

// ---------- Typed entry (an alternative to dragging) ----------
// Finds the word's path on the board and submits it exactly as if it had been dragged.

const typeForm = document.getElementById('typeForm');
const typeInput = document.getElementById('typeInput');
typeForm.addEventListener('submit', (e) => {
  e.preventDefault();
  const word = typeInput.value.toUpperCase().replace(/[^A-Z]/g, '');
  typeInput.value = '';
  if (!word) return;
  if (!gameActive) { showMessage('Start a round first', true); announce('Start a round first'); return; }
  if (word.length < MIN_WORD_LEN) { showMessage(`Use ${MIN_WORD_LEN}+ letters`, true); announce(`Words need ${MIN_WORD_LEN} or more letters`); return; }
  const path = boardPaths.get(word);
  if (!path) {
    if (foundWords.has(word)) { showMessage('Already found', true); announce(`${word} already found`); return; }
    showMessage('Not on this board', true);
    announce(`${word} is not on this board`);
    return;
  }
  selection = path.slice();
  submitSelection();
  typeInput.focus();
});

// ---------- Reduce motion and effects ----------

const reduceFxBox = document.getElementById('reduceFx');
function applyReduceFx(on) {
  document.body.classList.toggle('reduce-fx', on);
  reduceFxBox.checked = on;
}
(function initReduceFx() {
  let stored = null;
  try { stored = localStorage.getItem('boggleReduceFx'); } catch (e) { /* ignore */ }
  const system = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  applyReduceFx(stored === null ? system : stored === 'on');
})();
reduceFxBox.addEventListener('change', () => {
  applyReduceFx(reduceFxBox.checked);
  try { localStorage.setItem('boggleReduceFx', reduceFxBox.checked ? 'on' : 'off'); } catch (e) { /* ignore */ }
});

// Initial state: show a board behind the splash and start overlay
setMode(mode);
modeLabelEl.textContent = MODES[mode].label;
setupBoard();

// Splash -> start screen. "Change hero" (from the start screen) reopens the splash.
function showStartScreen() {
  const h = hero.get();
  setTimeout(() => startBtnEl.focus({ preventScroll: true }), 50);
  startTitleEl.textContent = h ? `Ready, ${h.name}?` : 'Wordfinder';
  startOverlay.classList.remove('hidden');
  window.scrollTo({ top: 0 });
}
document.getElementById('changeHeroBtn').addEventListener('click', () => hero.open());

// Home returns to the splash screen. Any round in progress is abandoned quietly.
document.getElementById('homeBtn').addEventListener('click', (e) => {
  e.preventDefault();
  document.body.classList.remove('time-urgent');
  gameActive = false;
  dragging = false;
  clearInterval(timerInterval);
  clearSelection();
  sound.stopMusic(0.3);
  resultsEl.classList.add('hidden');
  boardEl.classList.add('locked');
  startOverlay.classList.remove('hidden');
  hero.open();
});
hero.init(showStartScreen);
