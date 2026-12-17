import * as chatService from "../services/chat.service.js";
import { env } from "../config/env.js";

export async function reply(req, res) {
  const { message, context, history } = req.valid?.body || req.body || {};

  if (!env.aiApiKey) {
    return res.status(503).json({
      success: false,
      message: "AI is not configured. Using built-in replies.",
    });
  }

  try {
    const text = await chatService.chatCompletion(message, context, history);
    return res.json({ success: true, reply: text });
  } catch (error) {
    console.error("[chat] request failed", error.message);
    return res.status(502).json({
      success: false,
      message: "AI request failed. Please try again.",
    });
  }
}