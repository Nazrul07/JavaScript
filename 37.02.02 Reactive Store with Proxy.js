// ====================================================================
// BROADER REAL-LIFE ARCHITECTURE: REACTIVE E-COMMERCE STORE
// ====================================================================

function createReactiveCart(initialState) {
    // List of external systems listening to state changes:
    const listeners = [];

    // The Proxy Handler:
    const handler = {
        // 1. GET TRAP: Intercepts reads & handles COMPUTED properties
        get(target, prop, receiver) {
            // COMPUTED PROPERTY: "total"
            // We calculate total dynamically on read so it is NEVER out of sync!
            if (prop === "total") {
                const subtotal = target.items.reduce((sum, item) => sum + (item.price * item.quantity), 0);
                const discount = (subtotal * target.discountPercent) / 100;
                return subtotal - discount;
            }

            // COMPUTED PROPERTY: "itemCount"
            if (prop === "itemCount") {
                return target.items.reduce((sum, item) => sum + item.quantity, 0);
            }

            return Reflect.get(target, prop, receiver);
        },

        // 2. SET TRAP: Validates changes and alerts external systems
        set(target, prop, value, receiver) {
            const oldValue = target[prop];

            // BUSINESS RULE 1: Discount percent must be between 0 and 100
            if (prop === "discountPercent") {
                if (typeof value !== "number" || value < 0 || value > 100) {
                    console.log(`❌ [Validation Error]: Invalid discount ${value}%. Must be between 0% and 100%.`);
                    return false; // Reject change
                }
            }

            // BUSINESS RULE 2: Customer email format validation
            if (prop === "customerEmail") {
                if (typeof value !== "string" || !value.includes("@") || !value.includes(".")) {
                    console.log(`❌ [Validation Error]: "${value}" is not a valid email address.`);
                    return false; // Reject change
                }
            }

            // Apply the modification to the raw object:
            const success = Reflect.set(target, prop, value, receiver);

            // REACTIVE BROADCAST: Notify all subscribed systems!
            if (success && oldValue !== value) {
                listeners.forEach(listener => listener(prop, oldValue, value));
            }

            return success;
        }
    };

    const proxy = new Proxy(initialState, handler);

    return {
        state: proxy,
        // Helper to register listeners (UI, LocalStorage, Analytics):
        subscribe(listener) {
            listeners.push(listener);
        }
    };
}

// ====================================================================
// REAL-WORLD SIMULATION: 3 INDEPENDENT SYSTEMS LISTENING TO THE STORE
// ====================================================================

const cartStore = createReactiveCart({
    items: [],
    discountPercent: 0,
    customerEmail: ""
});

// SYSTEM 1: UI RENDERER
cartStore.subscribe((prop, oldVal, newVal) => {
    console.log(`🖥️  [UI Renderer]: Re-rendering cart UI (Property "${prop}" changed)`);
    console.log(`    Total Items: ${cartStore.state.itemCount} | Total Bill: $${cartStore.state.total.toFixed(2)}`);
});

// SYSTEM 2: STORAGE AUTO-SYNC (Simulated LocalStorage)
cartStore.subscribe((prop) => {
    console.log(`💾 [LocalStorage]: Auto-saved cart state to disk due to "${prop}" change.`);
});

// SYSTEM 3: ANALYTICS TRACKER
cartStore.subscribe((prop, oldVal, newVal) => {
    console.log(`📊 [Analytics Engine]: Tracked event -> { action: "update_${prop}", value: "${newVal}" }`);
});

// ====================================================================
// TEST WORKFLOW SCENARIOS
// ====================================================================

console.log("=== SCENARIO 1: Adding Items to Cart ===");
// Notice: We mutate the array, then trigger a state update:
cartStore.state.items = [
    { name: "Mechanical Keyboard", price: 100, quantity: 1 },
    { name: "Gaming Mouse", price: 50, quantity: 2 }
];

console.log("\n=== SCENARIO 2: Applying a Valid Discount (20%) ===");
cartStore.state.discountPercent = 20;

console.log("\n=== SCENARIO 3: Attempting an Out-of-Bounds Discount (150%) ===");
cartStore.state.discountPercent = 150; // Rejected by Proxy!

console.log("\n=== SCENARIO 4: Setting Invalid Customer Email ===");
cartStore.state.customerEmail = "bad-email"; // Rejected by Proxy!

console.log("\n=== SCENARIO 5: Setting Valid Customer Email ===");
cartStore.state.customerEmail = "nazrul.dev@gmail.com"; // Accepted!

console.log("\n=== FINAL CHECKOUT SUMMARY ===");
console.log(`Customer: ${cartStore.state.customerEmail}`);
console.log(`Total Quantity: ${cartStore.state.itemCount}`);
console.log(`Subtotal: $200.00 (Before 20% discount)`);
console.log(`Final Payable: $${cartStore.state.total.toFixed(2)}`)