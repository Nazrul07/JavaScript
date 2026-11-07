/**
 * =======================================================================
 * TOPIC: 38.01 Client-Side Routing & History API (Pure Vanilla SPA Router)
 * =======================================================================
 *
 * MENTAL MODEL:
 * In a traditional website, clicking a link causes the browser to reload the
 * entire page from the server.
 * In a Single Page Application (SPA), JavaScript intercepts link clicks, updates
 * the browser URL silently using the HTML5 History API, and dynamically swaps
 * the view without any network page reload.
 *
 * CORE CAPABILITIES:
 * 1. Dynamic route matching with path parameters (e.g., "/users/:id")
 * 2. Query string parsing (e.g., "?tab=activity&sort=desc")
 * 3. Navigation Guards (beforeEach hooks for Auth/Permissions)
 * 4. Browser History stack simulation (push, replace, back, forward)
 * =======================================================================
 */

class VanillaRouter {
    #routes = [];           // Array of registerd route objects
    #currentPath = "/";     // The URL currently active
    #historyStack = [];     // Array simulating browser history
    #historyIndex = -1;     // Pointer to where we are in history
    #beforeHooks = [];      // Array if guard functions(like auth checkers)
    #notFoundHandler = () => "404 - Page Not Found";    // Fallback view of no route matches

    constructor(initialPath = "/") {
        this.#currentPath = initialPath;
        this.#historyStack.push(initialPath);
        this.#historyIndex = 0;
    }

    /**
     * Registers a route pattern and its corresponding view/component function.
     * Supports dynamic parameter syntax (e.g. "/users/:id/posts/:postId")
     */
    addRoute(pattern, handler) {
        const paramNames = [];

        // Convert route pattern into regex:
        // "/users/:id" -> /^\/users\/([^/]+)$/
        const regexPattern = pattern
            .replace(/:([a-zA-Z0-9_]+)/g, (_, paramName) => {
                paramNames.push(paramName);     // Records "id"
                return "([^/]+)";               // Captures dynamic value
            })
            .replace(/\//g, "\\/");             // escapes "/"

        // Lock start (^) and end ($)
        const regex = new RegExp(`^${regexPattern}$`);

        // Store route object in the list
        this.#routes.push({
            pattern,
            regex,
            paramNames,
            handler
        });

        return this; // Enable method chaining
    }

    /**
     * Registers a global navigation guard (e.g., auth check).
     * If the hook returns false or a redirect path string, navigation halts or redirects.
     */
    beforeEach(hookFn) {
        this.#beforeHooks.push(hookFn);
        return this;
    }

    /**
     * Sets a fallback handler when no route matches.
     */
    setNotFound(handler) {
        this.#notFoundHandler = handler;
        return this;
    }

    /**
     * Navigates to a new URL, pushing a new entry onto the history stack.
     */
    navigate(targetUrl) {
        this.#executeNavigation(targetUrl, "PUSH");
    }

    /**
     * Replaces the current URL in place without creating a new history entry.
     */
    replace(targetUrl) {
        this.#executeNavigation(targetUrl, "REPLACE");
    }

    /**
     * Simulates clicking the browser BACK button.
     */
    back() {
        if (this.#historyIndex > 0) {
            this.#historyIndex--;
            const previousPath = this.#historyStack[this.#historyIndex];
            this.#executeNavigation(previousPath, "TRAVERSE");
        } else {
            console.log("⚠️ [Router]: Already at the earliest history entry.");
        }
    }

    /**
     * Simulates clicking the browser FORWARD button.
     */
    forward() {
        if (this.#historyIndex < this.#historyStack.length - 1) {
            this.#historyIndex++;
            const nextPath = this.#historyStack[this.#historyIndex];
            this.#executeNavigation(nextPath, "TRAVERSE");
        } else {
            console.log("⚠️ [Router]: Already at the latest history entry.");
        }
    }

    /**
     * Core resolution pipeline: Guards -> Match -> Params -> Render
     */
    #executeNavigation(url, mode) {
        // URL Decomposition & Query Parsing
        const [path, queryString] = url.split("?");
        const queryParams = this.#parseQuery(queryString);

        // Run navigation guards:
        for (const hook of this.#beforeHooks) {
            const verdict = hook(path, this.#currentPath);
            if (verdict === false) {
                console.log(`🚫 [Navigation Guard]: Navigation to "${path}" was blocked.`);
                return;
            }
            if (typeof verdict === "string" && verdict !== path) {
                console.log(`🔀 [Navigation Guard]: Redirecting from "${path}" to "${verdict}"`);
                return this.navigate(verdict);
            }
        }

        // Manage History Stack:
        if (mode === "PUSH") {
            // Discard any forward history if navigating from an earlier point:
            this.#historyStack = this.#historyStack.slice(0, this.#historyIndex + 1);
            this.#historyStack.push(url);
            this.#historyIndex++;
        } else if (mode === "REPLACE") {
            this.#historyStack[this.#historyIndex] = url;
        }

        this.#currentPath = url;

        // Route Matching:
        const match = this.#matchRoute(path);

        console.log(`\n🚗 [Router (${mode})]: Navigated to "${url}"`);

        if (match) {
            const context = {
                path,
                params: match.params,
                query: queryParams
            };
            const renderedOutput = match.route.handler(context);
            console.log(`   📄 [Rendered View]: ${renderedOutput}`);
        } else {
            const fallbackOutput = this.#notFoundHandler({ path, query: queryParams });
            console.log(`   ❓ [Rendered View]: ${fallbackOutput}`);
        }
    }

    #matchRoute(path) {
        for (const route of this.#routes) {
            const match = path.match(route.regex);
            if (match) {
                const params = {};
                route.paramNames.forEach((name, index) => {
                    params[name] = match[index + 1];
                });
                return { route, params };
            }
        }
        return null;
    }

    #parseQuery(queryString) {
        const params = {};
        if (!queryString) return params;

        const searchParams = new URLSearchParams(queryString);
        for (const [key, value] of searchParams.entries()) {
            params[key] = value;
        }
        return params;
    }

    getCurrentUrl() {
        return this.#currentPath;
    }
}

// =======================================================================
// REAL-WORLD SIMULATION: E-Commerce Store SPA
// =======================================================================

console.log("=== 🌐 INITIALIZING VANILLA CLIENT-SIDE ROUTER ===");

const router = new VanillaRouter("/");

// Simulated User Auth State:
let isAuthenticated = false;

// 1. Setup Navigation Guard (Auth Protection for /dashboard and /checkout)
router.beforeEach((toPath, fromPath) => {
    const protectedRoutes = ["/dashboard", "/checkout"];
    if (protectedRoutes.includes(toPath) && !isAuthenticated) {
        return "/login"; // Redirect unauthenticated users
    }
    return true; // Allow navigation
});

// 2. Define Routes
router
    .addRoute("/", (ctx) => "🏠 Home Page: Welcome to our online storefront!")
    .addRoute("/login", (ctx) => "🔐 Login Page: Please enter your credentials.")
    .addRoute("/dashboard", (ctx) => "📊 User Dashboard: Welcome back, member!")
    .addRoute("/products", (ctx) => {
        const category = ctx.query.category || "All";
        const sort = ctx.query.sort || "featured";
        return `🛍️ Products Catalog (Category: ${category}, Sort: ${sort})`;
    })
    .addRoute("/products/:id", (ctx) => {
        return `📦 Product Details for Product ID #${ctx.params.id}`;
    })
    .setNotFound((ctx) => `404: The requested path "${ctx.path}" does not exist.`);

// =======================================================================
// EXECUTION & NAVIGATION TRACE
// =======================================================================

console.log("\n--- Step 1: Normal Public Navigation ---");
router.navigate("/products?category=laptops&sort=price_asc");
router.navigate("/products/4089");

console.log("\n--- Step 2: Testing Auth Guard (Unauthorized Attempt) ---");
router.navigate("/dashboard"); // Should redirect to /login

console.log("\n--- Step 3: Logging In & Accessing Dashboard ---");
isAuthenticated = true; // User logs in
router.navigate("/dashboard"); // Now allowed!

console.log("\n--- Step 4: Testing 404 Not Found ---");
router.navigate("/non-existent-page");

console.log("\n--- Step 5: Testing Browser Back & Forward Navigation ---");
console.log("Current URL:", router.getCurrentUrl());
console.log("\n⬅️ Clicking Browser Back Button:");
router.back();

console.log("\n⬅️ Clicking Browser Back Button again:");
router.back();

console.log("\n➡️ Clicking Browser Forward Button:");
router.forward();

