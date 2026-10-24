console.log("1. App started. Heavy analytics module is NOT loaded yet.");

async function handleUserClick(userRole) {
    // CONDITIONAL LAZY LOADING:
    // Only import analytics if the user is an 'admin'!
    if (userRole === "admin") {
        console.log("\n2. Admin detected. Dynamically loading analytics module...");

        // Dynamic import returns a Promise that resolves to the module:
        const analytics = await import("./36.01.06 analyticsService.mjs");

        analytics.trackEvent("Admin Login");
        analytics.trackEvent("Dashboard Viewed");
    } else {
        console.log("\n2. Regular user. Analytics was never imported (saved bandwidth!).");
    }
}

// First call as Admin (Loads module for the first time):
await handleUserClick("admin");

// Second call as Admin (Notice it does NOT re-run the file; it reuses the cached module!):
console.log("\n3. Calling again to test Module Caching:");
const analyticsAgain = await import("./36.01.06 analyticsService.mjs");
analyticsAgain.trackEvent("Settings Changed");
