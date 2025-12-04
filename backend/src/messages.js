import express from "express";
import { PrismaClient } from "@prisma/client";
import { authMiddleware } from "./authMiddleware.js";

const router = express.Router();
const prisma = new PrismaClient();

// GET /messages/channel/:id?limit=20&before=<iso>
router.get("/channel/:id", authMiddleware, async (req, res) => {
  const channelId = Number(req.params.id);
  const limit = Number(req.query.limit) || 20;
  const before = req.query.before ? new Date(req.query.before) : new Date();

  const messages = await prisma.message.findMany({
    where: {
      channelId,
      createdAt: {
        lt: before
      }
    },
    orderBy: { createdAt: "desc" },
    take: limit,
    include: {
      sender: { select: { id: true, name: true } }
    }
  });

  const sorted = messages.reverse(); // for ascending time on client
  const nextCursor = sorted.length
    ? sorted[0].createdAt.toISOString()
    : null;

  res.json({
    messages: sorted.map(m => ({
      id: m.id,
      content: m.content,
      createdAt: m.createdAt,
      sender: m.sender,
      channelId: m.channelId
    })),
    nextCursor
  });
});

export default router;
