import {CronJob} from "cron";
import http from "node:http";
import https from "node:https";

// every 15 minutes, send a GET request to the /health endpoint of the frontend URL
const job = new CronJob("*/15 * * * *", function() {
    const base = process.env.FRONTEND_URL;
    if(!base) return;
    const url = new URL("/health", base).href;
    const client = url.startsWith("https") ? https : http;

    client.get(url, (res) => {
        if(res.statusCode == 200) console.log("GET request sent successfully");
        else console.log(`GET request failed with status code: ${res.statusCode}`);
    }).on("error", (err) => console.error("Error sending GET request: ", err));
});

export default job;

/**
 * This file for Render service to keep the backend alive.
 * This application is deployed on Vercel, which has a free plan that puts the app to sleep after 15 minutes of inactivity. To prevent this, we use a cron job to send a GET request to the /health endpoint every 14 minutes, which keeps the app awake.
 * 
 * Note: This is a workaround and not a recommended practice for production applications. In production, you should use a proper hosting service that does not put your app to sleep.
 */ 