import Moisture from "../models/moisture.model.js";

// GET user-specific moisture data
// controller/moistureController.js
export const getMoisture = async (req, res) => {
  try {
    const history = await Moisture.find({ user: req.user._id })
      .sort({ createdAt: -1 })
      .limit(10);

    res.json({
      current: history[0]?.value || 0,
      temperature: history[0]?.temperature || 0, // ✅ now actually comes from DB
      history: history.reverse().map((item) => ({
        day: new Date(item.createdAt).toLocaleTimeString(),
        value: item.value,
        temperature: item.temperature, // ✅ included
      })),
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};