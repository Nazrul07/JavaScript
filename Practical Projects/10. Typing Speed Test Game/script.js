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
  "JavaScript is one of the most popular programming languages in the world. It allows developers to build interactive websites, dynamic user interfaces, and powerful web applications. Understanding variables, functions, objects, arrays, and asynchronous programming is essential for becoming a confident JavaScript developer.",
  "Clean code is not simply about writing fewer lines of code. It is about making your programs easier to understand, maintain, debug, and extend. Meaningful variable names, small functions, consistent formatting, and proper error handling help developers work efficiently on both small and large software projects.",
  "Frontend development involves creating the visual and interactive parts of websites that users interact with every day. HTML provides structure, CSS controls presentation, and JavaScript adds functionality. Modern frontend developers also work with frameworks, APIs, responsive layouts, accessibility, and performance optimization.",
  "Competitive programming is an excellent way to improve logical thinking and problem-solving skills. By solving algorithmic challenges, developers learn about data structures, sorting, searching, recursion, dynamic programming, and graph algorithms. Regular practice helps build confidence when approaching unfamiliar programming problems.",
  "Asynchronous JavaScript allows applications to perform time-consuming operations without blocking the main thread. Promises, async functions, and await expressions make asynchronous code easier to organize and understand. These concepts are especially important when working with APIs, database requests, file uploads, and external services.",
  "Git and GitHub are essential tools in modern software development. Git tracks changes in source code, while GitHub provides a platform for hosting repositories and collaborating with other developers. Understanding commits, branches, merges, pull requests, and conflict resolution is important when working on professional development teams.",
  "A successful software engineer does more than write code that works. They understand the requirements, identify potential problems, choose appropriate solutions, test their implementations, and communicate effectively with teammates. Writing maintainable software requires patience, consistency, critical thinking, and continuous learning.",
  "Application programming interfaces allow different software systems to communicate with each other. A frontend application can request information from a backend server using HTTP methods such as GET, POST, PUT, PATCH, and DELETE. Understanding request headers, response status codes, JSON data, and error handling is essential for building reliable applications.",
  "Responsive web design ensures that websites work properly across different screen sizes and devices. Developers use flexible layouts, CSS Grid, Flexbox, media queries, and relative units to create adaptable interfaces. A well-designed website should provide a consistent and comfortable experience on mobile phones, tablets, laptops, and desktop computers.",
  "Debugging is an important part of every developer's daily work. When something goes wrong, developers inspect error messages, examine variable values, trace program execution, and identify the actual source of the problem. Instead of randomly changing code, a systematic debugging process helps produce reliable and maintainable solutions.",
  "Learning a programming language requires more than watching tutorials or memorizing syntax. Developers improve through hands-on practice, building real projects, reading documentation, solving problems, and understanding their mistakes. Consistency matters more than studying for many hours on a single day and then stopping for an entire week.",
  "Modern e-commerce applications involve several interconnected components, including product catalogs, shopping carts, user authentication, payment processing, order management, and inventory systems. Building a reliable online store requires careful attention to security, performance, usability, data validation, and error handling.",
  "Web application security is an important responsibility for every developer. Common security concerns include cross-site scripting, SQL injection, insecure authentication, exposed credentials, and unauthorized access. Developers should validate untrusted input, protect sensitive information, follow secure coding practices, and understand how browsers and servers communicate.",
  "The Document Object Model represents an HTML document as a tree of objects that JavaScript can access and modify. Developers can select elements, update text, change styles, create new elements, remove existing elements, and respond to user interactions. Understanding DOM manipulation is fundamental to building interactive web applications.",
  "Becoming a professional developer is a continuous journey of learning and improvement. Technology changes frequently, frameworks evolve, and new tools appear regularly. However, strong programming fundamentals, problem-solving abilities, communication skills, and the willingness to learn remain valuable throughout a software engineering career."
];

const TIME_LIMIT = 100;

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
