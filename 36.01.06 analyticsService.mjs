// This message will prove that the module executes ONLY ONCE (Cached Singleton):
console.log("⚡ [analyticsService.mjs] Module loaded into memory!");

export let requestCount = 0;

export function trackEvent(eventName) {
    requestCount++;
    console.log(`📊 Event Tracked: "${eventName}" | Total Requests: ${requestCount}`);
}
