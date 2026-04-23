import express from "express";
import Moisture from "../models/moisture.model.js";

const router = express.Router();

// ✅ TEST ROUTE (check in browser)
router.get("/test", (req, res) => {
  res.send("Device route working");
});

// ✅ ESP32 / Postman data route
router.post("/data", async (req, res) => {
  try {
    // console.log("DEVICE API HIT");

    const { value, userId, temperature, humidity, dhtTemp } = req.body;// ✅ destructure temperature



    if (value === undefined || value === null || !userId) {
  return res.status(400).json({ message: "Missing data" });
}
    

    await Moisture.create({ value, temperature, humidity,airTemp: dhtTemp, user: userId });

    res.json({ message: "Data stored successfully" });
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: error.message });
  }
});

export default router;