/**
 * =======================================================================
 * TOPIC: 38.02 Reactive Vanilla Component Architecture (No Libraries)
 * =======================================================================
 *
 * MENTAL MODEL:
 * Before React or Vue existed, developers had to manually update every single
 * piece of the DOM when data changed:
 *   button.innerText = count;
 *   title.innerText = "Count is " + count;
 *
 * A "Component" is a self-contained State Machine:
 *                      UI = f(State)
 * When state changes, the Component automatically re-renders its template.
 *
 * CORE CAPABILITIES DEMONSTRATED:
 * 1. Base Component Class with reactive internal state (Proxy)
 * 2. Microtask-Based Batch Rendering (queueMicrotask):
 *    Multiple rapid state mutations trigger only ONE efficient re-render!
 * 3. Lifecycle Hooks: onMount(), onUpdate(prevState, newState), onUnmount()
 * 4. Component Composition & Event Handling
 * 5. Memory Leak Prevention & Cleanup
 * =======================================================================
 */

// Simulated Lightweight DOM Container for cross-environment compatibility (Node & Browser)
class DOMContainer {
    #html = "";
    constructor(name = "root") {
        this.name = name;
    }
    get innerHTML() {
        return this.#html;
    }
    set innerHTML(val) {
        this.#html = val;
    }
}

/*
 * Base Component Class
 * All UI components extend this class.
 */

class Component {
    #rawState;
    #state;
    #container = null;
    #isMounted = false;
    #renderQueued = false;
    #oldStateSnapshot = null;

    constructor(props = {}, initialState = {}) {
        this.props = Object.freeze({ ...props });
        this.#rawState = { ...initialState };

        // Wrap internal state in a reactive Proxy:
        this.#state = new Proxy(this.#rawState, {
            set: (target, prop, value) => {
                if (target[prop] === value) return true; // No-op if value hasn't changed

                // Capture snapshot for onUpdate hook before mutation (clone raw target, not proxy):
                if (!this.#oldStateSnapshot) {
                    this.#oldStateSnapshot = structuredClone(target);
                }

                Reflect.set(target, prop, value);

                // Queue batched re-render in the microtask queue:
                this.#requestRender();
                return true;
            }
        });
    }

    /**
     * Public accessor for reactive state.
     */
    get state() {
        return this.#state;
    }

    /**
     * Batch state updater (resembling React's setState).
     */
    setState(partialState) {
        Object.assign(this.#state, partialState);
    }

    /**
     * Microtask Re-render Batcher.
     * If 5 properties are changed in a row, re-render runs only ONCE.
     */
    #requestRender() {
        if (!this.#isMounted || this.#renderQueued) return;

        this.#renderQueued = true;

        // Schedule re-render on microtask tick (like React 18 Automatic Batching)
        queueMicrotask(() => {
            this.#renderQueued = false;
            this.#performRender();
        });
    }

    #performRender() {
        if (!this.#container) return;

        const previousHtml = this.#container.innerHTML;
        const newHtml = this.render();

        if (previousHtml !== newHtml) {
            this.#container.innerHTML = newHtml;

            // Trigger onUpdate lifecycle hook:
            const prevState = this.#oldStateSnapshot || {};
            this.#oldStateSnapshot = null;
            this.onUpdate(prevState, structuredClone(this.#rawState));
        }
    }

    /**
     * Mounts the component into a parent container.
     */
    mount(container) {
        if (this.#isMounted) {
            console.warn("Component is already mounted.");
            return;
        }

        this.#container = container;
        this.#isMounted = true;

        // Initial paint:
        this.#container.innerHTML = this.render();

        // Trigger onMount lifecycle hook:
        this.onMount();
    }

    /**
     * Unmounts and tears down the component.
     */
    unmount() {
        if (!this.#isMounted) return;

        // Trigger onUnmount lifecycle hook for cleanup:
        this.onUnmount();

        this.#container.innerHTML = "";
        this.#container = null;
        this.#isMounted = false;
    }

    // --- LIFECYCLE HOOKS (Override in subclasses) ---
    onMount() { }
    onUpdate(prevState, newState) { }
    onUnmount() { }

    /**
     * Must be overridden by subclasses. Returns HTML template string.
     */
    render() {
        throw new Error("Component must implement a render() method.");
    }
}

// =======================================================================
// REAL-WORLD COMPONENT: ShoppingCartWidget
// =======================================================================

class ShoppingCartWidget extends Component {
    #timerId = null;

    constructor(props) {
        super(props, {
            itemsCount: 0,
            totalPrice: 0.0,
            isDiscountActive: false,
            lastAddedItem: null
        });
    }

    // 1. Lifecycle: Component entered the DOM
    onMount() {
        console.log(`\n🌱 [Lifecycle: onMount]: Cart widget mounted for user "${this.props.userName}"!`);
        console.log(`   Initial Cart Render:\n${this.render()}`);

        // Setup background sync timer (must be cleaned up on unmount!)
        this.#timerId = setInterval(() => {
            // Heartbeat/analytics sync
        }, 5000);
    }

    // 2. Lifecycle: State changed and UI re-rendered
    onUpdate(prevState, newState) {
        console.log(`\n🔄 [Lifecycle: onUpdate]: Re-rendered!`);
        console.log(`   Items changed: ${prevState.itemsCount} -> ${newState.itemsCount}`);
        console.log(`   Total changed: $${prevState.totalPrice} -> $${newState.totalPrice}`);
        console.log(`   Updated HTML Output:\n${this.render()}`);
    }

    // 3. Lifecycle: Component removed from the DOM
    onUnmount() {
        console.log(`\n🍂 [Lifecycle: onUnmount]: Cart widget unmounting. Cleaning up timers...`);
        if (this.#timerId) {
            clearInterval(this.#timerId);
            this.#timerId = null;
        }
        console.log(`   ✅ Timer cleared. Zero memory leaks!`);
    }

    // Business Action: Add product
    addItem(productName, price) {
        // Direct reactive mutations:
        this.state.itemsCount++;
        this.state.totalPrice += price;
        this.state.lastAddedItem = productName;

        if (this.state.totalPrice >= 100) {
            this.state.isDiscountActive = true;
        }
    }

    // Pure Render Template: UI = f(State)
    render() {
        const discountBadge = this.state.isDiscountActive
            ? `<span class="badge">🔥 10% VIP Discount Applied!</span>`
            : `<span class="badge">Add $${(100 - this.state.totalPrice).toFixed(2)} more for VIP discount</span>`;

        return [
            `<div class="shopping-cart">`,
            `  <h3>🛒 ${this.props.userName}'s Cart</h3>`,
            `  <p>Items: <strong>${this.state.itemsCount}</strong></p>`,
            `  <p>Total: <strong>$${this.state.totalPrice.toFixed(2)}</strong></p>`,
            `  <p>Latest: <em>${this.state.lastAddedItem || "None"}</em></p>`,
            `  <div class="footer">${discountBadge}</div>`,
            `</div>`
        ].join("\n");
    }
}

// =======================================================================
// SIMULATION & DEMONSTRATION
// =======================================================================

console.log("=== 📦 INITIALIZING VANILLA COMPONENT ARCHITECTURE ===");

const simulatedAppRoot = new DOMContainer("app-root");

// 1. Create and Mount Component
const cart = new ShoppingCartWidget({ userName: "Nazrul" });
cart.mount(simulatedAppRoot);

// 2. Demonstrate Batched Reactive Updates
console.log("\n--- Triggering Rapid Sequential State Mutations ---");
console.log("Adding: Mechanical Keyboard ($60.00)...");
cart.addItem("Mechanical Keyboard", 60.00);

// Notice: In the current synchronous tick, render has NOT happened yet.
// It is queued in the microtask queue!

// Wait for microtask tick:
queueMicrotask(() => {
    console.log("\n--- Triggering Another Mutation (Crossing $100 Threshold) ---");
    cart.addItem("Gaming Mouse", 55.00);

    // Test Unmount after updates finish:
    queueMicrotask(() => {
        console.log("\n--- Unmounting Component (Navigating Away) ---");
        cart.unmount();
        console.log("Container innerHTML after unmount:", JSON.stringify(simulatedAppRoot.innerHTML));
    });
});
