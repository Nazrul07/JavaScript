class AdvancedEventBus {
    constructor() {
        this.events = {};
    }

    subscribe(eventName, callback) {
        if (!this.events[eventName]) {
            this.events[eventName] = [];
        }
        this.events[eventName].push(callback);

        // Return unsubscribe function:
        return () => {
            this.events[eventName] = this.events[eventName].filter(fn => fn !== callback);
        };
    }

    // THE ONCE METHOD:
    once(eventName, callback) {
        // We explicitly name this wrapper function so we can see it in memory:
        const selfDestructingWrapper = (data) => {
            callback(data); // 1. Run the original callback
            unsubscribe();  // 2. Self-destruct by removing selfDestructingWrapper!
        };

        const unsubscribe = this.subscribe(eventName, selfDestructingWrapper);
    }

    publish(eventName, data) {
        if (!this.events[eventName]) return;

        this.events[eventName].forEach(callback => callback(data));
    }
}

// ====================================================================
// REAL-LIFE SIMULATION: FOOD DELIVERY APP SESSIONS
// ====================================================================

const appEvents = new AdvancedEventBus();

// 1. Explicitly named regular subscriber function:
function refreshRestaurantList(session) {
    console.log(`🔄 [Regular]: Refreshed restaurant list for session #${session.id}`);
}

// 2. Explicitly named one-time welcome function:
function showWelcomeVoucher(session) {
    console.log(`🎁 [ONE-TIME WELCOME]: Hello ${session.userName}! Here is your 50% Welcome Voucher!`);
}

// Register both functions:
appEvents.subscribe("app:opened", refreshRestaurantList);
appEvents.once("app:opened", showWelcomeVoucher);

// --- INSPECT MEMORY BEFORE SESSION 1 ---
console.log("--- Memory State BEFORE Session 1 ---");
console.log("Subscribed functions in memory:", appEvents.events["app:opened"]);

// --- SESSION 1: User opens app for the first time ---
console.log("\n=== User Opens App (Session 1) ===");
appEvents.publish("app:opened", { id: 101, userName: "Nazrul" });

// --- INSPECT MEMORY AFTER SESSION 1 ---
console.log("\n--- Memory State AFTER Session 1 (Self-destruction happened!) ---");
console.log("Subscribed functions in memory:", appEvents.events["app:opened"]);

// --- SESSION 2: User opens app later the same day ---
console.log("\n=== User Opens App Later (Session 2) ===");
appEvents.publish("app:opened", { id: 102, userName: "Nazrul" });
