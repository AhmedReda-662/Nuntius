import express from "express";
import dotenv from "dotenv";
import connectDB from "./lib/db.js";
import {clerkMiddleware} from "@clerk/express";
import cors from "cors";

dotenv.config({path: "./.env"});

const app = express();
const FRONTEND_URL = process.env.FRONTEND_URL;;

app.use(express.json());
app.use(cors({origin: FRONTEND_URL, credentials: true}));
app.use(clerkMiddleware());


app.get("/health", (req, res) => {
    res.status(200).json({ message: "API is running successfully" });
});

app.listen(process.env.PORT || 3000, () => {
    connectDB(); 
    console.log(`http://localhost:${process.env.PORT}`);
});

