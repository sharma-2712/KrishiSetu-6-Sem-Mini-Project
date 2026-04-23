import Moisture from "../models/moisture.model.js";

// GET user-specific moisture data
// controller/moistureController.js
export const getMoisture = async (req, res) => {
  try {
    const history = await Moisture.find({ user: req.user._id })
      .sort({ createdAt: -1 })
      .limit(10);

    res.json({
  current:     history[0]?.value       || 0,
  temperature: history[0]?.temperature || 0,
  humidity:    history[0]?.humidity    || 0,  // ✅ add
  airTemp:     history[0]?.airTemp     || 0,  // ✅ add
  history: history.reverse().map((item) => ({
    day:         new Date(item.createdAt).toLocaleTimeString(),
    value:       item.value,
    temperature: item.temperature,
    humidity:    item.humidity,
    airTemp:     item.airTemp,
  })),
});
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};