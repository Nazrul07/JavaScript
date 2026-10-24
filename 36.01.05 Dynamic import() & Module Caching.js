// In production apps (like Next.js or heavy web dashboards),
// loading every single JavaScript file up front makes the initial page load slow.

// To solve this, modern JavaScript gives us Dynamic Imports: await import("./path.mjs")


/*
    Static import vs Dynamic import() (Comparison)
    Static Import:
        1. Only at the top of the file
        2. Immediately at app startup
        3. Return value: Direct binding (real-time)
        4. Production Use Case: Core Logic needed immediately
        5. Caching: Loaded & cached automatically
        6. Error Handling: Parse-time (compile error)

    Dynamic Import():
        1. Any location (inside functions, under conditions, etc.)
        2. Loaded on-demand (when code runs)
        3. Return value: Promise (asynchronous)
        4. Production Use Case: Optional features, large libraries, routes
        5. Caching: Manual control (browser caches by default)
        6. Error Handling: Runtime (try/catch)
*/


/*
    Modules are Cached Singletons!

    The Singleton Rule:
        A module is executed only once.
        If 5 different files import the same module,
        JavaScript runs that module's code only on the first import,
        caches the result in memory,
        and shares the exact same instance with all 5 files!
*/
