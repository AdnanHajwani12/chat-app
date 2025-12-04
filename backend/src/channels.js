import express from "express";
import { authMiddleware } from "./authMiddleware.js";

const router = express.Router();

// ✅ SIMPLE IN-MEMORY CHANNEL STORAGE
let channels = [
  { id: 1, name: "general", memberCount: 1 },
  { id: 2, name: "random", memberCount: 1 }
];

// ✅ GET channels
router.get("/", authMiddleware, (req, res) => {
  res.json(channels);
});

// ✅ CREATE channel
router.post("/", authMiddleware, (req, res) => {
  const { name } = req.body;
  if (!name) return res.status(400).json({ message: "Name required" });

  const exists = channels.find(c => c.name === name);
  if (exists) {
    return res.status(400).json({ message: "Channel already exists" });
  }

  const newChannel = {
    id: channels.length + 1,
    name,
    memberCount: 1
  };

  channels.push(newChannel);
  res.status(201).json(newChannel);
});

export default router;
