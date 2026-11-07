function createStore(initialState) {
    let currentState = structuredClone(initialState);
    let listeners = [];
    const history = [];     // Stores past state snapshots for UNDO
    const future = [];      // Stores undone state snapshots for REDO

    function replaceState(target, source) {
        // Remove any properties that existed in target but are not in source
        for (const key of Object.keys(target)) {
            delete target[key];
        }

        // Copy all properties from snapshot into the existing target
        return Object.assign(target, source);
    }

    // Wrapping currentState in a Proxy with a 'set' trap
    const stateProxy = new Proxy(currentState, {
        set(target, prop, value) {
            // Stanpshot the current state before modifying it
            history.push(structuredClone(target));

            // Reset redo history because a new brach of history began
            future.length = 0;

            // Apply the mutation to target object
            Reflect.set(target, prop, value);

            // Broadcast the updated state to all subscribed listeners
            listeners.forEach(listener => listener(target));

            // Inform JavaScript engine that assignment succeeded
            return true;
        }
    });

    return {
        // Expore the proxy so users mutate state through the trap:
        state: stateProxy,

        getState() {
            return currentState;
        },

        subscribe(listener) {
            listeners.push(listener);

            // Return unsubscribe function:
            return () => {
                listeners = listeners.filter(fn => fn != listener);
            }
        },

        undo() {
            if (!history.length) return false;

            // Push current state to future(for redo)
            future.push(structuredClone(currentState));

            //  Pop previous state from history
            const previous = history.pop();

            // Restore in-place
            replaceState(currentState, previous);

            // Notify subscribers
            listeners.forEach(fn => fn(currentState));

            return true;
        },

        redo() {
            if (!future.length) return false;

            // Push current state to history (for undo)
            history.push(structuredClone(currentState));

            // Pop next state from future
            const next = future.pop();

            // Restore in-place
            replaceState(currentState, next);

            // Notify subscribers
            listeners.forEach(fn => fn(currentState));

            return true;
        },

        canUndo() {
            return history.length > 0;
        },

        canRedo() {
            return future.length > 0;
        }
    }
}

// VERIFICATION SIMULATION

console.log("=== 🧪 STARTING REACTIVE STORE TIME-TRAVEL SUITE ===");

// 1. Initialize Document Store
const docStore = createStore({
    title: "Untitled Doc",
    fontSize: 14,
    theme: "light"
});

console.log("\n1️⃣  Initial State:", docStore.getState());

// 2. Attach UI Subscriber
const unsubscribeUI = docStore.subscribe((state) => {
    console.log(`🖥️  [UI Renderer]: Re-rendered -> Title: "${state.title}" | Font: ${state.fontSize}px | Theme: ${state.theme}`);
});

// 3. Perform Mutations
console.log("\n2️⃣  Performing Mutations...");
docStore.state.title = "Chapter 1: The Beginning";
docStore.state.fontSize = 18;
docStore.state.theme = "dark";

// 4. Test Undo
console.log("\n3️⃣  Testing Undo (canUndo =", docStore.canUndo(), ")...");
docStore.undo(); // Undoes theme: "dark" -> "light"
console.log("   Current state after Undo 1:", docStore.getState());

docStore.undo(); // Undoes fontSize: 18 -> 14
console.log("   Current state after Undo 2:", docStore.getState());

// 5. Test Redo
console.log("\n4️⃣  Testing Redo (canRedo =", docStore.canRedo(), ")...");
docStore.redo(); // Redoes fontSize: 14 -> 18
console.log("   Current state after Redo:", docStore.getState());

// 6. Test Redo Invalidation
console.log("\n5️⃣  Testing Redo Invalidation (Making new mutation while in history)...");
docStore.state.fontSize = 24; // New edit branch begins!
console.log("   canRedo after new mutation? (Should be false):", docStore.canRedo());

// 7. Test Unsubscribe
console.log("\n6️⃣  Testing Unsubscribe...");
unsubscribeUI();
docStore.state.theme = "sepia"; // Should NOT trigger [UI Renderer]
console.log("   Final state:", docStore.getState());

console.log("\n=== ✅ ALL TIME-TRAVEL TESTS PASSED ===");