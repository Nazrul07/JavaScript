// ==========================================
// 1. DOM Element Selectors & API Config
// ==========================================
const quoteBox = document.getElementById("quote-box");
const quoteTextEl = document.getElementById("quote-text");
const quoteAuthorEl = document.getElementById("quote-author");
const errorBanner = document.getElementById("error-banner");
const newQuoteBtn = document.getElementById("new-quote-btn");
const copyBtn = document.getElementById("copy-btn");

const API_URL = "https://dummyjson.com/quotes/random"; // API URL for fetching random quotes

// ==========================================
// 2. UI State Helpers
// ==========================================
function setLoading(isLoading) {
  newQuoteBtn.disabled = isLoading;
  copyBtn.disabled = isLoading;
  newQuoteBtn.textContent = isLoading ? "Fetching..." : "New Quote";
  quoteBox.classList.toggle("loading", isLoading);
}

function showError(message) {
  errorBanner.textContent = message;
  errorBanner.classList.remove("hidden");
}

function clearError() {
  errorBanner.textContent = "";
  errorBanner.classList.add("hidden");
}

// ==========================================
// 3. Async Network Fetch Pipeline
// ==========================================
async function fetchQuote() {
  setLoading(true);
  clearError();

  try {
    const response = await fetch(API_URL, {
      headers: { Accept: "application/json" },
      signal: AbortSignal.timeout(8000)
    });

    // fetch() only rejects on network failure, NOT HTTP 404/500
    if (!response.ok) {
      throw new Error(`Server responded with HTTP ${response.status}`);
    }

    const data = await response.json();
    quoteTextEl.textContent = data.quote;
    quoteAuthorEl.textContent = `— ${data.author}`;
  } catch (error) {
    if (error.name === "TimeoutError") {
      showError("Request timed out after 8 seconds. Please try again.");
    } else {
      showError(`Could not load quote: ${error.message}`);
    }
  } finally {
    // Always re-enable buttons whether try succeeded OR catch ran
    setLoading(false);
  }
}

// ==========================================
// 4. Event Listeners & Bootstrap
// ==========================================
newQuoteBtn.addEventListener("click", fetchQuote);

copyBtn.addEventListener("click", async () => {
  const quote = quoteTextEl.textContent.trim();
  const author = quoteAuthorEl.textContent.trim();
  if (!quote || !author) return;

  try {
    await navigator.clipboard.writeText(`"${quote}" ${author}`);
    copyBtn.textContent = "Copied!";
    setTimeout(() => {
      copyBtn.textContent = "Copy";
    }, 1500);
  } catch {
    showError("Clipboard permission denied by browser.");
  }
});

// Load initial quote immediately
fetchQuote();
