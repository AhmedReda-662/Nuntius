import express from "express";
import User from "../models/user.model.js";

import { verifyWebhook } from "@clerk/express/webhooks";

const router = express.Router();

router.post("/", async (req, res) => {
    const webhookSecret = process.env.CLERK_SIGNING_SECRET;

    if (!webhookSecret) {
        console.error("CLERK_SIGNING_SECRET is not set; cannot verify webhook.");
        return res.status(500).json({ error: "Webhook secret not configured" });
    }

    // Verify the signature first. `express.raw()` on this route gives us
    // req.body as a Buffer, and the Express adapter converts req internally.
    // Do NOT build a Web Request here: the adapter expects an Express request,
    // and wrapping it again drops the svix-* headers and corrupts the body.
    let evt;
    try {
        evt = await verifyWebhook(req, { signingSecret: webhookSecret });
    } catch (error) {
        console.error("Webhook verification failed:", error);
        return res.status(400).json({ error: "Webhook verification failed" });
    }

    try {
        if (evt.type === "user.created" || evt.type === "user.updated") {
            const u = evt.data;
            const email =
                u.email_addresses?.find((e) => e.id === u.primary_email_address_id)?.email_address ??
                u.email_addresses?.[0]?.email_address;

            if (!email) {
                console.warn(`User ${u.id} has no email address; skipping.`);
                return res.status(200).json({ message: "Skipped: user has no email" });
            }

            const fullName =
                [u.first_name, u.last_name].filter(Boolean).join(" ") ||
                u.username ||
                email.split("@")[0];

            await User.findOneAndUpdate(
                { clerkId: u.id },
                { clerkId: u.id, email, fullName, profilePic: u.image_url },
                { new: true, upsert: true, setDefaultsOnInsert: true }
            );
        }

        if (evt.type === "user.deleted") {
            if (evt.data?.id) {
                await User.findOneAndDelete({ clerkId: evt.data.id });
            }
        }

        return res.status(200).json({ message: "Webhook processed successfully" });
    } catch (error) {
        console.error("Error processing webhook:", error);
        return res.status(500).json({ error: "Error processing webhook" });
    }
});

export default router;
