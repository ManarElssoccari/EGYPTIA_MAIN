import express from "express";
import chatWithBot  from "../controllers/chatBotController.js";

const router = express.Router();

// send message to chatbot
router.post("/", chatWithBot);

export default router;