// The Pub/Sub (Publish-Subscribe) Pattern

/*
    Imagine a YouTube Channel or a Newspaper Delivery Service:    
    
    We don't call the newspaper printing press every 5 minutes asking "Is today's paper ready?" (that would be polling).
    Instead, WE subscribe by leaving our address.
    When a new edition is ready, the publisher broadcasts (publishes) it to all subscribed addresses.
    The publisher doesn't care who we are, what job our have, or what we do with the newspaper. We are completely decoupled.
*/

class EventBus {
    // Step 1: How the event bus stores subscribers.
    constructor() {
        // A notebook of who is listening to what event:
        // Example structure:
        // this.events = {
        // "new-video" : [notifyPhone, notifyEmail, notifyDiscord]
        // }
        this.events = {};
    }

    // Step 2: The subscribe Method(Hitting the notification bell)
    subscribe(eventName, callback) {
        // 1. If nobody has subscribed to this event yet, initailize an empty array:
        if (!this.events[eventName]) {
            this.events[eventName] = [];
        }

        // 2. Add the subscriber's function to the list:
        this.events[eventName].push(callback);

        // 3. Return an "unsubscribe" function (Hitting the bell again to turn it off):
        return () => {
            this.events[eventName] = this.events[eventName].filter(fn => fn !== callback);
        };
    }

    publish(eventName, data) {
        // If nobody is listening to this event, do nothing:
        if (!this.events[eventName]) return;

        // Call every subscriber's function and pass the data:
        this.events[eventName].forEach(callback => callback(data));
    }
}


// Real-Life Simulation: Youtube Notification Bell
const youtubeChannel = new EventBus();

// Subscriber 1: Nazrul's Phone
const unsubscribePhone = youtubeChannel.subscribe("new-video", (video) => {
    console.log(`[Phone Notification]: New Video Uploaded -> "${video.title}"`);
});

// Subscriber 2: Alex's Email
youtubeChannel.subscribe("new-video", (video) => {
    console.log(`[Email Alert]: Hey Alex, check out "${video.title}" (${video.duration})`);
});

// Subscriber: Discord bot
youtubeChannel.subscribe("new-video", (video) => {
    console.log(`[Discord Bot]: Posted announcement in #general channel!`);
});


// --- BROADCAST 1 ---
console.log("--- Creator Uploads Video 1 ---");
youtubeChannel.publish("new-video", {
    title: "JavaScript Event Loop in 10 Minutes",
    duration: "10:15"
});
// --- NAZRUL TURNS OFF NOTIFICATIONS ---
console.log("\n🔕 Nazrul unsubscribed from phone notifications...\n");
unsubscribePhone();
// --- BROADCAST 2 ---
console.log("--- Creator Uploads Video 2 ---");
youtubeChannel.publish("new-video", {
    title: "Mastering Promises & Async/Await",
    duration: "15:30"
});