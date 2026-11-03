// In modern web development, saving data in the browser is essential (themes, user sessions, form drafts, offline data).
// However, storing data in the wrong place is the #1 cause of security vulnerabilities (XSS and token theft) in junior web applications!


/*
    There are 4 primary client-side storage system in JavaScript.

    Storage Type        -   Lifetime                            -   Capacity        -   Accessible by Js?                 -   Send with HTTP Requests?  -   Best Use Case
    --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------
    1. Cookie           -   Set by expiration date              -   4KB             -   Depends(HttpOnly flag)            -   Yes                       -   Authentication session tokens(HttpOnly)
    2. Local Storage    -   Forever(Until cleared)              -   5MB             -   Yes                               -   No                        -   UI preferences, dark/light theme, language selection, cached API data
    3. Session Storage  -   Single Tab(deleted when tab closes) -   5MB             -   Yes                               -   No                        -   Multi-step form wizards, temporary checkout data, user session data
    4. Indexed DB       -   Forever(browser database)           -   500MB - 2GB     -   Yes                               -   No                        -   Client-side database for large amounts of structured data (Offline data, caches)
*/


/*
    Big Security Rule
        - Never store JWT Authentication Tokens or sensitive passwords in localstorage!
        - Always use HttpOnly cookies for authentication tokens!
        - Never store sensitive data in browser storage!

    - Any 3rd-party script, analytics tag, or malicious Cross-Site Scripting (XSS) payload can simply run window.localStorage.getItem("token")
    and steal the user's account!

    The Production Standard: Store authentication tokens in HttpOnly Cookies.
    When a cookie has HttpOnly, JavaScript is physically blocked by the browser engine from reading it via document.cookie.
    Only the backend server can receive and read it over HTTPS!
*/

/*
    Both localStorage and sessionStorage can ONLY store string!

    If we try to store an object or array directly:
        localStorage.setItem("user", { name: "Nazrul" });
        console.log(localStorage.getItem("user")); // Prints "[object Object]"! (Ruined!)

    To store objects, we must convert them to JSON strings first:

    const user = { name: "Nazrul", theme: "dark" };

    // Convert to string before saving
    localStorage.setItem("user", JSON.stringify(user));

    // Retrieve and parse back to object
    const storedUser = JSON.parse(localStorage.getItem("user"));
*/



// ====================================================================
// 1. WHY OBJECTS BREAK WITHOUT JSON.stringify()
// ====================================================================
const userProfile = {
    id: 101,
    name: "Nazrul",
    theme: "dark",
    roles: ["admin", "developer"]
};

// Simulated Storage Engine (Demonstrates what localStorage does under the hood):
class MockLocalStorage {
    constructor() {
        this.store = {};
    }

    // ❌ The Raw Way (Stores strings only, turns objects into "[object Object]"):
    setRaw(key, value) {
        this.store[key] = String(value);
    }

    // ✅ The Senior Way (Safe JSON serialization):
    setItem(key, value) {
        this.store[key] = JSON.stringify(value);
    }

    getItem(key) {
        const item = this.store[key];
        if (!item) return null;

        try {
            return JSON.parse(item); // Deserializes back into real Objects/Arrays!
        } catch {
            return item; // Fallback if it was a plain string
        }
    }
}

const storage = new MockLocalStorage();

console.log("--- 1. The Rookie Mistake (Without JSON.stringify) ---");
storage.setRaw("bad_user", userProfile);
console.log("Raw Stored Value:", storage.store["bad_user"]); // "[object Object]"

console.log("\n--- 2. The Production Way (With Safe Serialization) ---");
storage.setItem("good_user", userProfile);
console.log("Stored JSON String:", storage.store["good_user"]);

const retrievedUser = storage.getItem("good_user");
console.log("Retrieved Object Name:", retrievedUser.name);
console.log("Retrieved Roles Array:", retrievedUser.roles.join(", "));
console.log("Is it a real object?", typeof retrievedUser === "object");

// ====================================================================
// 2. COOKIE SECURITY FLAGS CHEAT SHEET (INTERVIEW ESSENTIALS)
// ====================================================================
console.log("\n--- 3. Cookie Security Standards ---");
console.log("• HttpOnly -> JavaScript cannot access document.cookie (Immune to XSS).");
console.log("• Secure   -> Sent only over encrypted HTTPS connections.");
console.log("• SameSite=Strict -> Protects against Cross-Site Request Forgery (CSRF).");

// By default, localStorage has no expiration feature (items stay forever).
// If we cache an API response or a temporary user preference for 2 minutes, localStorage cannot delete it on its own.
