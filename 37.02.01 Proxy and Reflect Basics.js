// Smart Bank Account with Automatic SMS Alerts & Validation:

// 1. The Raw Target Object (The VIP):
const rawAccount = {
    owner: "Nazrul",
    balance: 500
};

// 2. The Handler (The Assistant with Rules / Traps):
const accountHandler = {
    // GET TRAP: Intercepts property reads
    get(target, prop) {
        console.log(`🔍 [Audit Log]: Someone checked property "${prop}"`);
        return Reflect.get(target, prop); // Read value normally
    },

    // SET TRAP: Intercepts property modifications
    set(target, prop, value) {
        // Validation Rule: Balance cannot be negative!
        if (prop === "balance" && value < 0) {
            console.log(`❌ [Rejected]: Balance cannot be negative! ($${value})`);
            return false; // Rejects the change!
        }

        // Apply the change to the raw object using Reflect:
        const success = Reflect.set(target, prop, value);

        // REACTIVE NOTIFICATION:
        if (success && prop === "balance") {
            console.log(`🔔 [SMS Alert]: ${target.owner}, your new balance is: $${value}`);
        }

        return success;
    }
};

// 3. Create the Proxy (Wrapping the raw object):
const smartAccount = new Proxy(rawAccount, accountHandler);

// ====================================================================
// TEST SCENARIOS
// ====================================================================

console.log("=== 1. Reading Balance ===");
console.log("Current Balance:", smartAccount.balance);

console.log("\n=== 2. Depositing $200 ===");
smartAccount.balance = 700; // Triggers SET trap and SMS alert!

console.log("\n=== 3. Attempting Invalid Negative Balance ===");
smartAccount.balance = -100; // Blocked by validation rule!

console.log("\n=== 4. Final Balance Check ===");
console.log("Balance remains safe at:", smartAccount.balance);