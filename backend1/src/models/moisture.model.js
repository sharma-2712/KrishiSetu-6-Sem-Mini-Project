import mongoose from "mongoose";

// models/moisture.model.js
const moistureSchema = new mongoose.Schema({
  value:       { type: Number, required: true },
  temperature: { type: Number, default: 0 },
  humidity:    { type: Number, default: 0 },  // ✅ add
  airTemp:     { type: Number, default: 0 },  // ✅ add
  user:        { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  createdAt:   { type: Date, default: Date.now },
});

const Moisture = mongoose.model("Moisture", moistureSchema);

export default Moisture; // ✅ IMPORTANT