import express from "express";
import dotenv from "dotenv";

dotenv.config({path: "./.env"});

const app = express();

app.use(express.json());

app.get("/", (req, res) => {
    res.json({ message: "Hello, World!" });
});

app.listen(process.env.PORT || 3000, () => {
    console.log(`http://localhost:${process.env.PORT}`);
})