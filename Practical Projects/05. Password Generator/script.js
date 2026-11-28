// ==========================================
// 1. DOM Element Selectors
// ==========================================
const passwordOutput = document.getElementById("password-output");
const copyBtn = document.getElementById("copy-btn");
const statusMsg = document.getElementById("status-msg");
const generatorForm = document.getElementById("generator-form");
const lengthSlider = document.getElementById("length-slider");
const lengthValue = document.getElementById("length-value");
const uppercaseEl = document.getElementById("include-uppercase");
const lowercaseEl = document.getElementById("include-lowercase");
const numbersEl = document.getElementById("include-numbers");
const symbolsEl = document.getElementById("include-symbols");
const strengthLabel = document.getElementById("strength-label");

// ==========================================
// 2. ASCII Character Code Pools
// ==========================================
function buildAsciiRange(startCode, endCode) {
  const codes = [];
  for (let code = startCode; code <= endCode; code++) {
    codes.push(code);
  }
  return codes;
}

const UPPERCASE_CODES = buildAsciiRange(65, 90);  // 'A' - 'Z'
const LOWERCASE_CODES = buildAsciiRange(97, 122); // 'a' - 'z'
const NUMBER_CODES = buildAsciiRange(48, 57);     // '0' - '9'
const SYMBOL_CODES = [
  ...buildAsciiRange(33, 47), // ! " # $ % & ' ( ) * + , - . /
  ...buildAsciiRange(58, 64), // : ; < = > ? @
  ...buildAsciiRange(91, 96), // [ \ ] ^ _ `
];

// ==========================================
// 3. Password Generation & Strength Logic
// ==========================================
function generatePassword(length, options) {
  const activePool = [];
  if (options.upper) activePool.push(...UPPERCASE_CODES);
  if (options.lower) activePool.push(...LOWERCASE_CODES);
  if (options.number) activePool.push(...NUMBER_CODES);
  if (options.symbol) activePool.push(...SYMBOL_CODES);

  // Guard: at least one criteria checkbox must be checked
  if (activePool.length === 0) {
    return null;
  }

  const passwordChars = [];
  for (let i = 0; i < length; i++) {
    const randomIndex = Math.floor(Math.random() * activePool.length);
    const asciiCode = activePool[randomIndex];
    passwordChars.push(String.fromCharCode(asciiCode));
  }

  return passwordChars.join("");
}

function updateStrengthBadge(length, criteriaCount) {
  let level = "weak";
  if (length >= 12 && criteriaCount >= 3) {
    level = "strong";
  } else if (length >= 8 && criteriaCount >= 2) {
    level = "medium";
  }

  strengthLabel.textContent = level;
  strengthLabel.className = `strength-label ${level}`;
}

function showStatus(message, isError = false) {
  statusMsg.textContent = message;
  statusMsg.classList.toggle("error", isError);
}

// ==========================================
// 4. Event Listeners
// ==========================================
lengthSlider.addEventListener("input", () => {
  lengthValue.textContent = lengthSlider.value;
});

generatorForm.addEventListener("submit", (e) => {
  e.preventDefault();

  const length = Number(lengthSlider.value);
  const options = {
    upper: uppercaseEl.checked,
    lower: lowercaseEl.checked,
    number: numbersEl.checked,
    symbol: symbolsEl.checked,
  };

  const password = generatePassword(length, options);
  if (password === null) {
    passwordOutput.value = "";
    showStatus("Select at least one character type!", true);
    return;
  }

  passwordOutput.value = password;
  showStatus("");

  const activeCriteriaCount = Object.values(options).filter(Boolean).length;
  updateStrengthBadge(length, activeCriteriaCount);
});

copyBtn.addEventListener("click", async () => {
  const password = passwordOutput.value;
  if (!password) {
    showStatus("Generate a password first!", true);
    return;
  }

  try {
    await navigator.clipboard.writeText(password);
    showStatus("Password copied to clipboard!");
  } catch {
    showStatus("Clipboard blocked by browser permissions.", true);
  }
});
