import mongoose from "mongoose";

const connectDB = async () => {
    try {
        const mongooURI = process.env.DB_URI;
        if(!mongooURI) {
            console.error("Failed to connect to MongoDB");
            throw new Error("Failed to connect to MongoDB");
        }
        const conn = await mongoose.connect(mongooURI);
        console.log(`MongoDB Connected: ${conn.connection.host}`);
    } catch (error) {
        console.error("Error connecting to MongoDB:", error);
        process.exit(1); // Exit the process with failure
    }
}

export default connectDB;