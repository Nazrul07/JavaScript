// In beginner projects, we junior developers write generic errors everywhere:

// throw new Error("Something went wrong...!");     // Uninformative, no status code, no error type

/*
    In Production web applications, Our code must distinguish between different categories of failures:
        1. ValidationError: Invalid email format -> HTTP 400
        2. UnauthorizedError: Expired session token -> HTTP 401
        3. NotFoundError: User ID does not exist in database -> HTTP 404
        4. DatabaseError: Server crash or timeout -> HTTP 500

    By creating Custom Error Subclasses, our frontend or backend can inspect if(error instanceof ValidationError)
    and respond with the exact right status code and message!
*/

/*
    The Modern ES2022 Error Features

    When bulding custom errors in modern JavaScript, we take advantage of:
        1. Inheritance: class AppError extends Error
        2. super(message): Passes the human-readable message to the native Error class.
        3. this.name: Overrides "Error" with the actual class name ("ValidationError").
        4. { cause } (ES2022 Standard): Preservers the original lower-level error that caused the crash.
*/


// ====================================================================
// 1. BASE APPLICATION ERROR CLASS
// ====================================================================
// All our domain errors will inherit from this base class:
class AppError extends Error {
    constructor(message, statusCode = 500, options = {}) {
        // Pass message and options (like { cause }) to the native Error:
        super(message, options);

        this.name = this.constructor.name; // Automatically sets class name
        this.statusCode = statusCode;
        this.isOperational = true; // Distinguishes expected errors from bug crashes
    }
}

// ====================================================================
// 2. SPECIFIC DOMAIN ERROR SUBCLASSES
// ====================================================================

// For bad user input (Form errors, invalid emails, missing fields):
class ValidationError extends AppError {
    constructor(message, invalidField) {
        super(message, 400);
        this.invalidField = invalidField;
    }
}

// For resources that do not exist (User not found, product missing):
class NotFoundError extends AppError {
    constructor(resource, id) {
        super(`${resource} with ID "${id}" was not found.`, 404);
        this.resource = resource;
        this.id = id;
    }
}

// ====================================================================
// 3. CENTRALIZED ERROR HANDLER FUNCTION (How production code uses it)
// ====================================================================
function handleApiError(error) {
    console.log("\n--- Centralized Error Handler ---");

    if (error instanceof ValidationError) {
        console.log(`[HTTP 400 BAD REQUEST] Field: "${error.invalidField}" | Error: ${error.message}`);
    } else if (error instanceof NotFoundError) {
        console.log(`[HTTP 404 NOT FOUND] Resource: ${error.resource} #${error.id}`);
    } else if (error instanceof AppError) {
        console.log(`[HTTP ${error.statusCode}] General App Error: ${error.message}`);
    } else {
        // Unknown bug crash (programming error):
        console.log("[HTTP 500 INTERNAL SERVER ERROR] Unexpected crash!");
    }
}

// ====================================================================
// 4. TEST SCENARIOS
// ====================================================================
function findUser(id) {
    if (typeof id !== "number") {
        throw new ValidationError("User ID must be a number", "id");
    }
    if (id !== 101) {
        throw new NotFoundError("User", id);
    }
    return { id: 101, name: "Nazrul" };
}

// Test Case 1: Bad Input
try {
    findUser("invalid-id-string");
} catch (err) {
    handleApiError(err);
}

// Test Case 2: User Doesn't Exist
try {
    findUser(999);
} catch (err) {
    handleApiError(err);
}

// Test Case 3: Success
try {
    const user = findUser(101);
    console.log("\n--- Success ---");
    console.log("User Loaded:", user.name);
} catch (err) {
    handleApiError(err);
}
