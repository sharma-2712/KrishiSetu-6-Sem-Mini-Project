import express from "express";
import authRoutes from "./routes/auth.route.js";
import processRoutes from "./routes/process.route.js";
import irrigationRoutes from "./routes/irrigation.route.js";
import translationRoutes from "./routes/translation.route.js";
import deviceRoutes from "./routes/device.route.js"; // ✅ ADD
import moistureRoutes from "./routes/moisture.route.js"; // ✅ ADD

import dotenv from "dotenv";
import "./models/data.model.js";
import "./models/irrigation.model.js";

import { connectDb } from "./lib/db.js";
import cookieParser from "cookie-parser";
import cors from "cors";

dotenv.config();

const app = express();

app.use(express.json());
app.use(cookieParser());

app.use(
  cors({
    origin: "http://localhost:5173",
    credentials: true,
  })
);

// Routes
app.use("/api/auth", authRoutes);
app.use("/api/processing", processRoutes);
app.use("/api/irrigation", irrigationRoutes);
app.use("/api/translate", translationRoutes);

app.use("/api/device", deviceRoutes);     // ✅ ESP32 route
app.use("/api/moisture", moistureRoutes); // ✅ Dashboard route

app.listen(process.env.PORT, () => {
  console.log(`Server running on port ${process.env.PORT}`);
  connectDb();
});