// ==========================================
// 1. DOM Element Selectors
// ==========================================
const boardEl = document.getElementById("board");
const statusTextEl = document.getElementById("status-text");
const scoreXEl = document.getElementById("score-x");
const scoreOEl = document.getElementById("score-o");
const scoreTiesEl = document.getElementById("score-ties");
const resetRoundBtn = document.getElementById("reset-round-btn");
const resetScoresBtn = document.getElementById("reset-scores-btn");

// ==========================================
// 2. Game Constants & State Matrix
// ==========================================
// All 8 winning coordinate triples on a 3x3 grid: [row, col]
const WINNING_LINES = [
  [[0, 0], [0, 1], [0, 2]], // Row 0
  [[1, 0], [1, 1], [1, 2]], // Row 1
  [[2, 0], [2, 1], [2, 2]], // Row 2
  [[0, 0], [1, 0], [2, 0]], // Col 0
  [[0, 1], [1, 1], [2, 1]], // Col 1
  [[0, 2], [1, 2], [2, 2]], // Col 2
  [[0, 0], [1, 1], [2, 2]], // Main diagonal
  [[0, 2], [1, 1], [2, 0]], // Anti-diagonal
];

function createEmptyBoard() {
  return Array.from({ length: 3 }, () => Array(3).fill(""));
}

let board = createEmptyBoard();
let currentPlayer = "X";
let isGameOver = false;
let winningCells = [];
const scores = { X: 0, O: 0, ties: 0 };

// ==========================================
// 3. Win & Draw Evaluation Logic
// ==========================================
function findWinner(matrix) {
  for (const line of WINNING_LINES) {
    const [[r1, c1], [r2, c2], [r3, c3]] = line;
    const first = matrix[r1][c1];

    if (first !== "" && first === matrix[r2][c2] && first === matrix[r3][c3]) {
      return { winner: first, line };
    }
  }
  return null;
}

function isBoardFull(matrix) {
  return matrix.flat().every((cell) => cell !== "");
}

function isWinningCell(row, col) {
  return winningCells.some(([r, c]) => r === row && c === col);
}

// ==========================================
// 4. Render Engine
// ==========================================
function renderBoard() {
  const cellsHtml = [];

  for (let row = 0; row < 3; row++) {
    for (let col = 0; col < 3; col++) {
      const value = board[row][col];
      const markClass = value === "X" ? "x-mark" : value === "O" ? "o-mark" : "";
      const winClass = isWinningCell(row, col) ? "win" : "";
      const disabledAttr = isGameOver || value !== "" ? "disabled" : "";

      cellsHtml.push(`
        <button
          type="button"
          class="cell ${markClass} ${winClass}"
          data-row="${row}"
          data-col="${col}"
          ${disabledAttr}
          aria-label="Row ${row + 1} Column ${col + 1}"
        >
          ${value}
        </button>
      `);
    }
  }

  boardEl.innerHTML = cellsHtml.join("");
}

function renderScores() {
  scoreXEl.textContent = scores.X;
  scoreOEl.textContent = scores.O;
  scoreTiesEl.textContent = scores.ties;
}

function setStatus(message, stateClass = "") {
  statusTextEl.textContent = message;
  statusTextEl.className = `status-text ${stateClass}`.trim();
}

// ==========================================
// 5. Game Turn & Reset Handlers
// ==========================================
function handleCellClick(row, col) {
  if (isGameOver || board[row][col] !== "") return;

  board[row][col] = currentPlayer;

  const result = findWinner(board);
  if (result) {
    isGameOver = true;
    winningCells = result.line;
    scores[result.winner] += 1;
    setStatus(`Player ${result.winner} Wins!`, "winner");
    renderScores();
    renderBoard();
    return;
  }

  if (isBoardFull(board)) {
    isGameOver = true;
    scores.ties += 1;
    setStatus("It's a Draw!", "draw");
    renderScores();
    renderBoard();
    return;
  }

  currentPlayer = currentPlayer === "X" ? "O" : "X";
  setStatus(`Player ${currentPlayer}'s Turn`);
  renderBoard();
}

function resetRound() {
  board = createEmptyBoard();
  currentPlayer = "X";
  isGameOver = false;
  winningCells = [];
  setStatus("Player X's Turn");
  renderBoard();
}

// Event Delegation on the 3x3 Grid
boardEl.addEventListener("click", (e) => {
  const cell = e.target.closest(".cell");
  if (!cell) return;

  const row = Number(cell.dataset.row);
  const col = Number(cell.dataset.col);
  handleCellClick(row, col);
});

resetRoundBtn.addEventListener("click", resetRound);

resetScoresBtn.addEventListener("click", () => {
  scores.X = 0;
  scores.O = 0;
  scores.ties = 0;
  renderScores();
  resetRound();
});

// ==========================================
// 6. Bootstrap
// ==========================================
renderScores();
renderBoard();
