/**
 * =======================================================================
 * PHASE 4 CAPSTONE: High-Performance Vanilla JS Task Manager SPA
 * =======================================================================
 * We will build this application incrementally — ONE small brick at a time!
 */

// Requirement 1: Build createTaskStore() below

function createTaskStore() {
    let nextId = 1;
    let tasks = [];
    const metaCache = new WeakMap();
    const listeners = new Set();

    function notify() {
        listeners.forEach(fn => fn([...tasks]));
    }

    return {
        addTask(title) {
            const task = {
                id: nextId++,
                title,
                done: false
            }
            tasks.push(task);

            metaCache.set(task, {
                createdAt: new Date().toLocaleTimeString(),
                views: 0
            });
            notify();

            return task;
        },

        viewTask(id) {
            const findTask = tasks.find(t => t.id === id);

            if (!findTask) return null;

            const data = metaCache.get(findTask);

            data.views++;

            return { task: findTask, meta: data };
        },

        deleteTask(id) {
            tasks = tasks.filter(t => t.id !== id);
            notify();

            return true;
        },

        getTasks() {
            // Returning safe copy of the tasks
            return [...tasks];
        },

        toggleTask(id) {
            const task = tasks.find(t => t.id === id);

            if (!task) return false;

            task.done = !task.done;
            notify();

            return true;
        },

        subscribe(listener) {
            listeners.add(listener);

            // Returns an unsubscribe function
            return () => listeners.delete(listener);
        }
    }
}

function createTaskComponent(store, container) {
    let renderQueued = false;
    let unsubscribe = null;

    function render() {
        const tasks = store.getTasks();

        if (!tasks.length) {
            container.innerHTML = "<p> No tasks yet.</p>";
            return;
        }

        container.innerHTML = tasks.map(
            task => `<div>${task.done ? "✅" : "⏳"} [#${task.id}] ${task.title}</div>`
        ).join("\n")
    }

    function requestRender() {
        if (renderQueued) return;

        renderQueued = true;

        queueMicrotask(() => {
            renderQueued = false;
            render();
        })
    }

    return {
        mount() {
            render();
            unsubscribe = store.subscribe(() => requestRender());
        },

        unmount() {
            if (unsubscribe) {
                unsubscribe();
                unsubscribe = null;
            }

            container.innerHTML = "";
        }
    }
}


// =======================================================================
// REQUIREMENT 4: VERIFICATION SUITE
// =======================================================================

console.log("=== 🧪 STARTING VANILLA SPA CAPSTONE SUITE ===\n");

// 1. Create simulated DOM container
const appContainer = { innerHTML: "" };

// 2. Initialize Store & Component
const store = createTaskStore();
const component = createTaskComponent(store, appContainer);

// 3. Mount Component
console.log("1️⃣ Mounting Component...");
component.mount();
console.log("DOM after mount:\n", appContainer.innerHTML);

// 4. Add 3 Tasks (Testing Microtask Batching)
console.log("\n2️⃣ Rapidly Adding 3 Tasks (Testing Microtask Batching)...");
const t1 = store.addTask("Master JavaScript Patterns");
const t2 = store.addTask("Learn React Internals");
const t3 = store.addTask("Build Full-Stack Next.js Project");

// 5. Inspect Rendered DOM on Next Microtask Tick
queueMicrotask(() => {
    console.log("\n3️⃣ DOM after Batch Render:\n" + appContainer.innerHTML);

    console.log("\n4️⃣ Testing Task Metadata & Views...");
    const viewResult = store.viewTask(t1.id);
    console.log("Viewed Task:", viewResult.task.title, "| Views:", viewResult.meta.views);

    console.log("\n5️⃣ Toggling Task 2 & Deleting Task 3...");
    store.toggleTask(t2.id);
    store.deleteTask(t3.id);

    // 6. Inspect Updated DOM
    queueMicrotask(() => {
        console.log("\n6️⃣ DOM after Toggle & Delete:\n" + appContainer.innerHTML);

        console.log("\n7️⃣ Unmounting Component (Testing Cleanup)...");
        component.unmount();
        console.log("DOM after unmount:", JSON.stringify(appContainer.innerHTML));

        store.addTask("Ghost Task (Should not paint)");
        console.log("DOM after post-unmount add:", JSON.stringify(appContainer.innerHTML));

        console.log("\n=== ✅ ALL CAPSTONE TESTS PASSED! ===");
    });
});