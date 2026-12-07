import express from "express";
import dotenv from "dotenv";
import connectDB from "./lib/db.js";
import { clerkMiddleware } from "@clerk/express";
import cors from "cors";
import fs from "fs";
import path from "path";
import job from "./lib/cron.js";
import clerkWebhooks from "./webhooks/clerk.webhook.js";
import authRoutes from "./routes/auth.route.js";
import messageRoutes from "./routes/message.route.js";
import { server, app } from "./lib/socket.js";

dotenv.config({ path: "./.env" });

const FRONTEND_URL = process.env.FRONTEND_URL;

const publicDir = path.join(process.cwd(), "public");
const indexFile = path.join(publicDir, "index.html");

app.use(
  "/api/webhooks/clerk",
  express.raw({ type: "application/json" }),
  clerkWebhooks,
);

app.use(express.json());
app.use(cors({ origin: FRONTEND_URL, credentials: true }));
app.use(clerkMiddleware());

app.use("/api/auth", authRoutes);
app.use("/api/messages", messageRoutes);

app.get("/health", (req, res) => {
  res.status(200).json({ message: "API is running successfully" });
});

if (fs.existsSync(indexFile)) {
  // The SPA is built without a Clerk key. Inject the public key at runtime
  // so the same image can be deployed with different environments.
  const clerkPublishableKey =
    process.env.CLERK_PUBLISHABLE_KEY || process.env.VITE_CLERK_PUBLISHABLE_KEY;

  if (!clerkPublishableKey) {
    console.warn(
      "CLERK_PUBLISHABLE_KEY is not set; the frontend will not be able to initialize Clerk.",
    );
  }

  const serializedKey = JSON.stringify(clerkPublishableKey || "").replace(
    /</g,
    "\\u003c",
  );
  const indexHtml = fs
    .readFileSync(indexFile, "utf-8")
    .replace(
      "</head>",
      `<script>window.__CLERK_PUBLISHABLE_KEY__ = ${serializedKey};</script>\n</head>`,
    );

  const sendIndexHtml = (req, res) => {
    res.set("Cache-Control", "no-cache");
    res.type("html").send(indexHtml);
  };

  app.get(["/", "/index.html"], sendIndexHtml);
  app.use(express.static(publicDir, { index: false }));
  app.get("/{*any}", sendIndexHtml);
}

server.listen(process.env.PORT || 3000, () => {
  connectDB();
  console.log(`http://localhost:${process.env.PORT}`);

  if (process.env.NODE_ENV === "production") {
    job.start();
    console.log("Cron job started to keep the backend alive.");
  }
});
