import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import authRouter from "./auth.js";
import channelsRouter from "./channels.js";
import messagesRouter from "./messages.js";

dotenv.config();

const app = express();

app.use(cors({
  origin: process.env.CLIENT_ORIGIN,
  credentials: true
}));
app.use(express.json());

app.get("/", (req, res) => {
  res.send({ status: "ok", message: "Chat backend running" });
});

app.use("/auth", authRouter);
app.use("/channels", channelsRouter);
app.use("/messages", messagesRouter);

export default app;