import express from "express";
import path from "path";
import { fileURLToPath } from "url";
import mongoose from "mongoose";
import dotenv from "dotenv";
import cors from "cors";
import connectDB from "./config/DB.js";
import subscriptionRoutes from "./routes/subscription.routes.js";
import bundleRoutes from "./routes/bundle.routes.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

dotenv.config();

const app = express();

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, "../public")));

// ─── Razorpay Subscription POC Routes ────────────────────
app.use("/api/subscriptions", subscriptionRoutes);

// ─── Multi-Product Bundle Routes ─────────────────────────
app.use("/api/bundles", bundleRoutes);

const PORT = process.env.PORT || 5000;

const startServer = async () => {

try {
    await connectDB();
    app.listen(PORT, () => console.log(`Server running on ${PORT}`));
} catch (error) {
    console.log(error);
    process.exit(1);
}
}

startServer();

