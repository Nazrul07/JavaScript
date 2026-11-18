/**
 * =======================================================================
 * TOPIC: 38.03 Performance Optimization & Memory Management
 *        (Garbage Collection, Memory Leaks, WeakMap, WeakRef, FinalizationRegistry)
 * =======================================================================
 *
 * MENTAL MODEL FOR A CP PROGRAMMER:
 * In C++, you manually allocate and free memory (new / delete).
 * In JavaScript (V8 Engine), Garbage Collection uses a Graph Reachability
 * algorithm called "Mark-and-Sweep":
 *   - Starting from "GC Roots" (Global Scope + Active Call Stack), V8 runs a
 *     graph traversal (BFS/DFS) following every object reference.
 *   - Any node (object) NOT reachable from a Root is swept and freed.
 *
 * THE MEMORY LEAK TRAP:
 * A memory leak happens in JS when an object you NO LONGER NEED is accidentally
 * left connected to a GC Root (e.g., inside a global Map, Array, or unclosed timer).
 * V8 thinks it is still needed and NEVER frees the RAM!
 *
 * HOW TO RUN WITH EXPLICIT GC VERIFICATION:
 *   node --expose-gc "38.03 Memory Management WeakMap and FinalizationRegistry.js"
 * (Works cleanly without --expose-gc too, though GC timing is automatic.)
 * =======================================================================
 */

// Helper to create a heavy JS heap payload to visibly demonstrate RAM consumption
function createHeavyPayload(label) {
    return {
        label,
        data: new Array(500_000).fill(42.5) // ~4 MB on V8 JavaScript Heap
    };
}

function getHeapMB() {
    return (process.memoryUsage().heapUsed / (1024 * 1024)).toFixed(2) + " MB";
}

// =======================================================================
// PART 1: THE MEMORY LEAK TRAP (Map vs. WeakMap)
// =======================================================================

console.log("=== 🧪 PART 1: STRONG REFERENCE LEAK (Map) vs SAFE CACHE (WeakMap) ===");

// GC Lifecycle Observer: Fires automatically AFTER V8 destroys a tracked object
const tracker = new FinalizationRegistry((description) => {
    console.log(`   🧹 [GC Swept!]: "${description}" has been freed from RAM!`);
});

const strongCache = new Map();   // ❌ Strong reference: PREVENTS GC!
const weakCache = new WeakMap(); // ✅ Weak reference: ALLOWS GC!

function simulateUserSessions() {
    // 1. User A uses standard Map (LEAK!)
    let userA = { id: 101, name: "User_A_StrongMap" };
    strongCache.set(userA, createHeavyPayload("User A Analytics"));
    tracker.register(userA, "User A Object (in strong Map)");

    // 2. User B uses WeakMap (SAFE!)
    let userB = { id: 102, name: "User_B_WeakMap" };
    weakCache.set(userB, createHeavyPayload("User B Analytics"));
    tracker.register(userB, "User B Object (in WeakMap)");

    console.log("   Allocated User A (Map) and User B (WeakMap). Current Heap:", getHeapMB());
    // Function exits here: local variables 'userA' and 'userB' pop off the Call Stack!
}

simulateUserSessions();

// =======================================================================
// PART 2: SOFT CACHING WITH WeakRef (ES2021)
// =======================================================================

console.log("\n=== 📦 PART 2: SOFT-CACHING LARGE ASSETS WITH WeakRef ===");

let cachedThumbnailRef = null;

function loadHighResAsset() {
    const asset = createHeavyPayload("4K_Hero_Banner.png");
    cachedThumbnailRef = new WeakRef(asset);
    tracker.register(asset, "4K_Hero_Banner Asset");
    console.log("   Loaded asset into WeakRef. .deref() exists?", Boolean(cachedThumbnailRef.deref()));
}

loadHighResAsset();

// =======================================================================
// PART 3: TRIGGERING GARBAGE COLLECTION & INSPECTING SURVIVORS
// =======================================================================

setTimeout(() => {
    console.log("\n--- ⏳ Running Garbage Collector (Mark-and-Sweep) ---");
    const gcTriggered = typeof globalThis.gc === "function";

    if (gcTriggered) {
        globalThis.gc();
    } else {
        console.log("   ⚠️ Manual GC flag missing. V8 waits lazily when RAM has plenty of room.");
        console.log('   👉 To force immediate GC, run in terminal: node --expose-gc "38.03 Memory Management WeakMap and FinalizationRegistry.js"');
    }

    // Wait a tick for FinalizationRegistry callbacks to run on microtask/macrotask loop:
    setTimeout(() => {
        console.log("\n=== 📊 POST-GC DIAGNOSTIC REPORT ===");
        console.log("1. strongCache (Map) size:", strongCache.size, "-> User A is STILL TRAPPED in memory! (LEAK)");

        if (gcTriggered) {
            console.log("2. weakCache (WeakMap): User B and its ~4MB payload were automatically swept!");
        } else {
            console.log("2. weakCache (WeakMap): User B is unreferenced & ready to be swept whenever V8 needs RAM.");
        }

        const assetStillInRam = cachedThumbnailRef.deref();
        console.log("3. WeakRef.deref() after GC:", assetStillInRam ? "Still Cached (V8 hasn't swept yet)" : "undefined (Safely reclaimed by V8!)");
        console.log("4. Final Heap Usage:", getHeapMB());

        // Clear the strong leak so Node exits cleanly
        strongCache.clear();
    }, 100);
}, 100);
