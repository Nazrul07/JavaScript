// ==========================================
// 1. DOM Element Selectors
// ==========================================
const todoForm = document.getElementById("todo-form");
const todoInput = document.getElementById("todo-input");
const todoList = document.getElementById("todo-list");
const itemsLeftSpan = document.getElementById("items-left");
const clearCompletedBtn = document.getElementById("clear-completed");
const filterButtons = document.querySelectorAll(".filter-btn");

// ==========================================
// 2. Application State
// ==========================================
const STORAGE_KEY = "vanilla_todos_v1";

// Load initial state from LocalStorage (or empty array if first visit)
let todos = JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];

// Current active filter: 'all' | 'active' | 'completed'
let currentFilter = "all";

// ==========================================
// 3. State Persistence Helper
// ==========================================
function saveToStorage() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(todos));
}

// ==========================================
// 4. Render Engine (UI matches State)
// ==========================================
function render() {
  // Step 4.1: Filter the dataset based on currentFilter
  const filteredTodos = todos.filter((todo) => {
    if (currentFilter === "active") return !todo.completed;
    if (currentFilter === "completed") return todo.completed;
    return true; // 'all'
  });

  // Step 4.2: Build list HTML
  if (filteredTodos.length === 0) {
    todoList.innerHTML = `<li class="empty-state">No tasks to display</li>`;
  } else {
    todoList.innerHTML = filteredTodos
      .map(
        (todo) => `
        <li class="todo-item ${todo.completed ? "completed" : ""}" data-id="${todo.id}">
          <label class="todo-content">
            <input 
              type="checkbox" 
              class="todo-checkbox" 
              ${todo.completed ? "checked" : ""}
            />
            <span class="todo-text">${escapeHtml(todo.text)}</span>
          </label>
          <button class="btn-delete" title="Delete task">&times;</button>
        </li>
      `
      )
      .join("");
  }

  // Step 4.3: Update items left counter (count of incomplete tasks)
  const activeCount = todos.filter((t) => !t.completed).length;
  itemsLeftSpan.textContent = `${activeCount} item${activeCount === 1 ? "" : "s"} left`;
}

// Helper to sanitize text against XSS injection
function escapeHtml(str) {
  const div = document.createElement("div");
  div.textContent = str;
  return div.innerHTML;
}

// ==========================================
// 5. User Interaction Handlers
// ==========================================

// Create: Add new todo item
todoForm.addEventListener("submit", (e) => {
  e.preventDefault(); // Prevent full page reload

  const text = todoInput.value.trim();
  if (!text) return;

  const newTodo = {
    id: Date.now().toString(), // Unique timestamp ID
    text: text,
    completed: false,
  };

  todos.push(newTodo);
  saveToStorage();
  render();

  todoInput.value = ""; // Reset input field
});

// Event Delegation on <ul>: Toggle completion OR Delete item
todoList.addEventListener("click", (e) => {
  const itemElement = e.target.closest(".todo-item");
  if (!itemElement) return;

  const targetId = itemElement.dataset.id;

  // Case A: User clicked Delete button
  if (e.target.classList.contains("btn-delete")) {
    todos = todos.filter((todo) => todo.id !== targetId);
    saveToStorage();
    render();
    return;
  }

  // Case B: User toggled Checkbox
  if (e.target.classList.contains("todo-checkbox")) {
    const todo = todos.find((t) => t.id === targetId);
    if (todo) {
      todo.completed = e.target.checked;
      saveToStorage();
      render();
    }
  }
});

// Filter Switching
filterButtons.forEach((btn) => {
  btn.addEventListener("click", () => {
    // Update visual active tab
    filterButtons.forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");

    // Update filter state and re-render
    currentFilter = btn.dataset.filter;
    render();
  });
});

// Clear All Completed Tasks
clearCompletedBtn.addEventListener("click", () => {
  todos = todos.filter((todo) => !todo.completed);
  saveToStorage();
  render();
});

// ==========================================
// 6. Application Bootstrap
// ==========================================
render();
