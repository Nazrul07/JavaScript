import { StorageManager, ExpiredItemError } from "./Secure Storage Manager.mjs";

const storage = new StorageManager();

console.log("--- 1. Storing Data ---");
// Permanent item (no TTL):
storage.setItem("theme", { mode: "dark", fontSize: 16 });

// Temporary item (expires in 1 second):
storage.setItem("coupon", "SAVE50", 1);

console.log("Immediate Theme:", storage.getItem("theme"));
console.log("Immediate Coupon:", storage.getItem("coupon"));

// 2. Wait 1.5 seconds using Top-Level Await:
console.log("\n⏳ Waiting 1.5 seconds for coupon to expire...");
await new Promise((resolve) => setTimeout(resolve, 1500));

console.log("\n--- 2. Reading After 1.5 Seconds ---");
// Theme should still exist:
console.log("Theme after wait:", storage.getItem("theme"));

// Coupon should have expired and throw ExpiredItemError:
try {
    storage.getItem("coupon");
} catch (err) {
    if (err instanceof ExpiredItemError) {
        console.log(`✅ Success! Caught expected expiration: "${err.message}"`);
    } else {
        console.error("Unexpected error:", err);
    }
}

// 3. Test Manual Removal:
storage.removeItem("theme");
console.log("\nTheme after removeItem():", storage.getItem("theme")); // should be null
