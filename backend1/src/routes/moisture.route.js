import express from "express";
import { protectRoute } from "../middleware/auth.middleware.js";
import { getMoisture } from "../controller/moistureController.js";

const router = express.Router();

router.get("/", protectRoute, getMoisture);

export default router;