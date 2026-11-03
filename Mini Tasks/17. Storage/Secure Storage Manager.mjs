// Base Storage Error:
export class StorageError extends Error {
    constructor(message, options) {
        super(message, options);
        this.name = this.constructor.name;
    }
}

// Specific error for when an item's TTL time runs out:
export class ExpiredItemError extends StorageError {
    constructor(key) {
        super(`Storage item "${key}" has expired.`);
        this.key = key;
    }
}

export class StorageManager {
    constructor() {
        this.store = {};
    }

    setItem(key, value, ttlSeconds = null) {
        let expiresAt = null;

        if (ttlSeconds) {
            expiresAt = Date.now() + ttlSeconds * 1000;
        }

        const envelope = {
            value: value,
            expiresAt: expiresAt
        };

        this.store[key] = JSON.stringify(envelope);
    }

    getItem(key) {
        const raw = this.store[key];
        if (!raw) return null;  // if missing, return null immediately

        const data = JSON.parse(raw);

        // Only expire if expiresAt was set AND current time has passed it:
        if (data.expiresAt !== null && Date.now() > data.expiresAt) {
            delete this.store[key];

            throw new ExpiredItemError(key);
        }

        return data.value;
    }

    removeItem(key) {
        delete this.store[key];
    }
}