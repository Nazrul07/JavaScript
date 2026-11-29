// ==========================================
// 1. DOM Element Selectors & API Base
// ==========================================
const searchForm = document.getElementById("search-form");
const usernameInput = document.getElementById("username-input");
const searchBtn = document.getElementById("search-btn");
const statusBanner = document.getElementById("status-banner");
const profileContainer = document.getElementById("profile-container");

const GITHUB_API = "https://api.github.com/users";

// ==========================================
// 2. Helper Utilities
// ==========================================
function escapeHtml(str) {
  const div = document.createElement("div");
  div.textContent = str;
  return div.innerHTML;
}

function showStatus(message, isLoading = false) {
  statusBanner.textContent = message;
  statusBanner.classList.remove("hidden");
  statusBanner.classList.toggle("loading", isLoading);
}

function hideStatus() {
  statusBanner.textContent = "";
  statusBanner.classList.add("hidden");
  statusBanner.classList.remove("loading");
}

function formatJoinDate(isoString) {
  return new Date(isoString).toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

// ==========================================
// 3. Render Engine (DOM Injection)
// ==========================================
function renderProfile(user, repos) {
  const displayName = user.name ?? user.login;
  const bioText = user.bio ?? "This profile has no bio.";
  const locationText = user.location ?? "Location not specified";
  const joinedText = formatJoinDate(user.created_at);

  const reposHtml =
    repos.length === 0
      ? `<span class="no-repos">No public repositories yet.</span>`
      : repos
        .map(
          (repo) => `
              <a
                class="repo-tag"
                href="${repo.html_url}"
                target="_blank"
                rel="noopener noreferrer"
              >
                ${escapeHtml(repo.name)} ★ ${repo.stargazers_count}
              </a>
            `
        )
        .join("");

  profileContainer.innerHTML = `
    <div class="profile-top">
      <img class="avatar" src="${user.avatar_url}" alt="${escapeHtml(user.login)} avatar" />
      <div class="profile-identity">
        <h2 class="profile-name">${escapeHtml(displayName)}</h2>
        <a
          class="profile-handle"
          href="${user.html_url}"
          target="_blank"
          rel="noopener noreferrer"
        >
          @${escapeHtml(user.login)}
        </a>
        <p class="profile-meta">📍 ${escapeHtml(locationText)} • Joined ${joinedText}</p>
      </div>
    </div>

    <p class="profile-bio">${escapeHtml(bioText)}</p>

    <div class="stats-grid">
      <div>
        <span class="stat-value">${user.public_repos}</span>
        <span class="stat-label">Repos</span>
      </div>
      <div>
        <span class="stat-value">${user.followers}</span>
        <span class="stat-label">Followers</span>
      </div>
      <div>
        <span class="stat-value">${user.following}</span>
        <span class="stat-label">Following</span>
      </div>
    </div>

    <div class="repos-section">
      <h3>Latest Public Repositories</h3>
      <div class="repos-list">${reposHtml}</div>
    </div>
  `;

  profileContainer.classList.remove("hidden");
}

// ==========================================
// 4. Async GitHub REST API Fetcher
// ==========================================
async function fetchGitHubProfile(rawUsername) {
  const safeUser = encodeURIComponent(rawUsername);
  const userUrl = `${GITHUB_API}/${safeUser}`;
  const reposUrl = `${GITHUB_API}/${safeUser}/repos?sort=updated&per_page=5`;

  searchBtn.disabled = true;
  searchBtn.textContent = "Searching...";
  profileContainer.classList.add("hidden");
  showStatus(`Looking up @${rawUsername}...`, true);

  try {
    const fetchOptions = {
      headers: { Accept: "application/vnd.github+json" },
      signal: AbortSignal.timeout(8000),
    };

    // Fetch user profile and recent repos concurrently
    const [userRes, reposRes] = await Promise.all([
      fetch(userUrl, fetchOptions),
      fetch(reposUrl, fetchOptions),
    ]);

    // Explicit HTTP Status Guards
    if (userRes.status === 404) {
      throw new Error(`No GitHub account found for "@${rawUsername}".`);
    }
    if (userRes.status === 403) {
      throw new Error("GitHub API rate limit reached (60 req/hr). Please wait a bit.");
    }
    if (!userRes.ok) {
      throw new Error(`GitHub API error (HTTP ${userRes.status}).`);
    }

    const userData = await userRes.json();
    const reposData = reposRes.ok ? await reposRes.json() : [];

    hideStatus();
    renderProfile(userData, reposData);
  } catch (error) {
    if (error.name === "TimeoutError") {
      showStatus("Request timed out after 8 seconds. Check your connection.");
    } else {
      showStatus(error.message);
    }
  } finally {
    searchBtn.disabled = false;
    searchBtn.textContent = "Search";
  }
}

// ==========================================
// 5. Event Listener
// ==========================================
searchForm.addEventListener("submit", (e) => {
  e.preventDefault();
  const username = usernameInput.value.trim();
  if (!username) return;
  fetchGitHubProfile(username);
});
