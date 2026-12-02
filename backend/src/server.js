import express from "express";
import dotenv from "dotenv";
import connectDB from "./lib/db.js";
import {clerkMiddleware} from "@clerk/express";
import cors from "cors";
import fs from "fs";
import path from "path";

dotenv.config({path: "./.env"});

const app = express();
const FRONTEND_URL = process.env.FRONTEND_URL;

const publicDir = path.join(process.cwd(), "public");

app.use(express.json());
app.use(cors({origin: FRONTEND_URL, credentials: true}));
app.use(clerkMiddleware());


app.get("/health", (req, res) => {
    res.status(200).json({ message: "API is running successfully" });
});

if(fs.existsSync(publicDir)) {
    app.use(express.static(publicDir));
    app.get("/{*any}", (req, res, next) => {
        res.sendFile(path.join(publicDir, "index.html"), (err) => next(err));
    })
}

app.listen(process.env.PORT || 3000, () => {
    connectDB(); 
    console.log(`http://localhost:${process.env.PORT}`);
});

