// ====================================================================
// TOPIC 37.03.01: CURRYING & FUNCTION COMPOSITION
// ====================================================================

// ====================================================================
// PART 1: CURRYING
// ====================================================================
// What is Currying?
// Transforming a function with multiple arguments: f(a, b, c)
// into a sequence of functions that take ONE argument each: f(a)(b)(c)

// REAL-LIFE ANALOGY: A Custom Pricing & Tax Factory
// Instead of passing (taxRate, discount, price) all at once everywhere in your app,
// you configure the rules in stages.

// Standard multi-argument function:
// function calculatePrice(taxRate, discountPercent, price) { ... }

// Curried Version (Stage-by-Stage Configuration):
const applyTax = (taxRate) => (discountPercent) => (price) => {
    const discountedPrice = price - (price * (discountPercent / 100));
    const finalPrice = discountedPrice + (discountedPrice * taxRate);
    return Number(finalPrice.toFixed(2));
};

// --- REAL-WORLD REUSABILITY IN ACTION ---
// Stage 1: Configure tax rate for Bangladesh (15% VAT):
const bangladeshPricing = applyTax(0.15);

// Stage 2: Configure a special "Eid Festival" 10% discount:
const eidSpecialBD = bangladeshPricing(10);

// Stage 3: Calculate for different products with zero repetition!
console.log("=== 1. CURRYING IN ACTION ===");
console.log("Product A ($100 with 10% off + 15% VAT):", eidSpecialBD(100)); // $103.50
console.log("Product B ($250 with 10% off + 15% VAT):", eidSpecialBD(250)); // $258.75


// ====================================================================
// PART 2: FUNCTION COMPOSITION (THE PIPELINE PATTERN)
// ====================================================================
// REAL-LIFE ANALOGY: A Factory Assembly Line
// Raw Material ---> [ Station 1: Clean ] ---> [ Station 2: Shape ] ---> [ Station 3: Paint ] ---> Finished Product

// Instead of messy nesting:
// slugify(cleanText(trimSpaces(input)))

// We build a "pipe" utility that passes the result of each function to the next!
const pipe = (...functions) => (initialValue) => {
    return functions.reduce((currentValue, currentFunction) => {
        return currentFunction(currentValue);
    }, initialValue);
};

// --- E-COMMERCE REAL-LIFE EXAMPLE: PRODUCT TITLE TO SEO SLUG ---
// Small, pure, single-purpose building blocks:
const trimWhitespace = (text) => text.trim();
const convertToLowercase = (text) => text.toLowerCase();
const removeSpecialCharacters = (text) => text.replaceAll(/[^a-z0-9\s-]/g, "").trim();
const replaceSpacesWithHyphens = (text) => text.replaceAll(/\s+/g, "-");
const addProductPrefix = (slug) => `/products/${slug}`;

// Assemble the pipeline:
const generateProductUrl = pipe(
    trimWhitespace,
    convertToLowercase,
    removeSpecialCharacters,
    replaceSpacesWithHyphens,
    addProductPrefix
);

console.log("\n=== 2. PIPELINE (FUNCTION COMPOSITION) IN ACTION ===");
const rawTitle = "   🔥 Apple MacBook Pro M4 (16-Inch, 32GB RAM)!   ";
const finalUrl = generateProductUrl(rawTitle);

console.log("Raw Title :", `"${rawTitle}"`);
console.log("SEO URL   :", finalUrl);