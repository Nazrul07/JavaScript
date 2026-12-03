// ==========================================
// 1. DOM Element Selectors & Passages
// ==========================================
const passageDisplay = document.getElementById("passage-display");
const typingInput = document.getElementById("typing-input");
const timeLeftEl = document.getElementById("time-left");
const wpmValueEl = document.getElementById("wpm-value");
const accuracyValueEl = document.getElementById("accuracy-value");
const mistakesValueEl = document.getElementById("mistakes-value");
const resultBanner = document.getElementById("result-banner");
const restartBtn = document.getElementById("restart-btn");
const newPassageBtn = document.getElementById("new-passage-btn");

const PASSAGES = [
  "JavaScript powers the modern web by turning static documents into reactive applications through the event loop and DOM APIs.",
  "Clean code is not written by following a rigid checklist; it emerges when functions stay small, focused, and easy to reason about.",
  "Competitive programming sharpens algorithmic thinking, while real-world engineering balances correctness, readability, and maintainability.",
  "Asynchronous programming with promises and async await lets applications fetch remote data without freezing the user interface.",
];

const TIME_LIMIT = 60;

// ==========================================
// 2. Game State
// ==========================================
let currentPassage = "";
let timeLeft = TIME_LIMIT;
let timerId = null;
let hasStarted = false;

// ==========================================
// 3. Passage Rendering & Token Diffing
// ==========================================
function loadPassage(passageText) {
  clearInterval(timerId);
  timerId = null;
  hasStarted = false;
  timeLeft = TIME_LIMIT;
  currentPassage = passageText;

  // Render each character as an individual <span> token
  passageDisplay.innerHTML = currentPassage
    .split("")
    .map((char, index) => `<span class="char ${index === 0 ? "current" : ""}">${char}</span>`)
    .join("");

  typingInput.value = "";
  typingInput.disabled = false;
  timeLeftEl.textContent = `${TIME_LIMIT}s`;
  wpmValueEl.textContent = "0";
  accuracyValueEl.textContent = "100%";
  mistakesValueEl.textContent = "0";
  resultBanner.classList.add("hidden");
  typingInput.focus();
}

function pickRandomPassage() {
  const randomIndex = Math.floor(Math.random() * PASSAGES.length);
  return PASSAGES[randomIndex];
}

function evaluateTyping() {
  const charSpans = passageDisplay.querySelectorAll(".char");
  const typedText = typingInput.value;

  let correctChars = 0;
  let mistakes = 0;

  charSpans.forEach((span, index) => {
    const typedChar = typedText[index];
    const targetChar = span.textContent;

    span.classList.remove("correct", "incorrect", "current");

    if (typedChar === undefined) {
      // Untouched character; mark the next expected character as cursor
      if (index === typedText.length) {
        span.classList.add("current");
      }
    } else if (typedChar === targetChar) {
      span.classList.add("correct");
      correctChars += 1;
    } else {
      span.classList.add("incorrect");
      mistakes += 1;
    }
  });

  // Update Metrics: 1 standard word = 5 characters
  const elapsedSeconds = TIME_LIMIT - timeLeft;
  const elapsedMinutes = Math.max(elapsedSeconds, 1) / 60;
  const wpm = typedText.length > 0 ? Math.round(correctChars / 5 / elapsedMinutes) : 0;
  const accuracy = typedText.length > 0 ? Math.round((correctChars / typedText.length) * 100) : 100;

  wpmValueEl.textContent = wpm;
  accuracyValueEl.textContent = `${accuracy}%`;
  mistakesValueEl.textContent = mistakes;

  // End early if user typed the entire passage
  if (typedText.length >= currentPassage.length) {
    finishTest("Passage completed!");
  }
}

// ==========================================
// 4. Interval Timer Lifecycle
// ==========================================
function startTimer() {
  timerId = setInterval(() => {
    timeLeft -= 1;
    timeLeftEl.textContent = `${timeLeft}s`;
    evaluateTyping(); // Refresh WPM as elapsed time ticks

    if (timeLeft <= 0) {
      finishTest("Time's up!");
    }
  }, 1000);
}

function finishTest(reason) {
  clearInterval(timerId);
  timerId = null;
  typingInput.disabled = true;

  resultBanner.textContent = `${reason} Final Speed: ${wpmValueEl.textContent} WPM (${accuracyValueEl.textContent} accuracy)`;
  resultBanner.classList.remove("hidden");
}

// ==========================================
// 5. Event Listeners & Bootstrap
// ==========================================
typingInput.addEventListener("input", () => {
  if (!hasStarted) {
    hasStarted = true;
    startTimer();
  }
  evaluateTyping();
});

restartBtn.addEventListener("click", () => loadPassage(currentPassage));
newPassageBtn.addEventListener("click", () => loadPassage(pickRandomPassage()));

loadPassage(pickRandomPassage());
