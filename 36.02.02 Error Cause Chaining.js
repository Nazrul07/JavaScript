/*
    // The Lost Error

    try {
        connectToPaymentGateway(); // Low-level network crash!
    } catch (rawNetworkError) {
        // We throw a user-friendly error:
        throw new Error("Checkout failed. Please try again.");
    }

    // By throwing a new Error("Checkout failed"), the original network error was completely erased from memory!
*/


/*
    // The Modern Solution (ES2022): new Error(message, { cause })
    try {
        connectToPaymentGateway();
    } catch (rawNetworkError) {
        // We wrap it, but keep the original error inside { cause }:
        throw new Error("Checkout failed. Please try again.", { cause: rawNetworkError });
    }

    // Now, the error object has an .cause property holding the original error, its original message, and its original line numbers!
    // This is called "Error Cause Chaining".
*/

// ====================================================================
// LAYER 1: LOW-LEVEL DATABASE FUNCTION
// ====================================================================
function queryDatabase() {
    // Simulating a low-level database socket disconnect:
    throw new Error("ECONNREFUSED: Connection refused on port 5432");
}

// ====================================================================
// LAYER 2: SERVICE LAYER (Wraps low-level error with context)
// ====================================================================
function getUserAccount(userId) {
    try {
        queryDatabase();
    } catch (dbError) {
        // We throw a high-level domain error, but preserve dbError as the 'cause':
        throw new Error(`Failed to load account for user #${userId}`, { cause: dbError });
    }
}

// ====================================================================
// LAYER 3: CONTROLLER / UI LAYER (Inspects the full causal chain)
// ====================================================================
function handleUserRequest(userId) {
    try {
        getUserAccount(userId);
    } catch (appError) {
        console.log("--- High-Level Error (What to show the user) ---");
        console.log("Message:", appError.message);

        console.log("\n--- Root Cause (What to log for developers/monitoring) ---");
        console.log("Original Cause Message:", appError.cause?.message);
        console.log("Is cause an Error instance?", appError.cause instanceof Error);
    }
}

handleUserRequest(42);