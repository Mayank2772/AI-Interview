import "dotenv/config";
import express from "express";
import connectDB from "./config/connectDB.js";
import cookieParser from "cookie-parser";
import cors from "cors";

import authRouter from "./routes/auth.route.js";
import userRouter from "./routes/user.route.js";
import interviewRouter from "./routes/interview.route.js";
import paymentRouter from "./routes/payment.route.js";


const app = express();

app.use(cors({
  origin: process.env.CLIENT_URL || "http://localhost:5173",
  credentials: true,
}));

app.use(express.json());
app.use(cookieParser());

app.get("/api/health", (_req, res) => res.json({ status: "ok" }));
app.use("/api", async (req, res, next) => {
  res.set("Cache-Control", "no-store");
  if (req.path === "/auth/logout") return next();
  if (!req.cookies.token && !req.path.startsWith("/auth/")) {
    return res.status(401).json({ message: "Please sign in to continue." });
  }
  if (!process.env.JWT_SECRET) {
    return res.status(503).json({ message: "Sign-in is not configured on the server." });
  }
  try {
    await connectDB();
  } catch (error) {
    console.error("Database unavailable:", error.name, error.code);
    return res.status(503).json({ message: "Database unavailable. Please try again shortly." });
  }
  next();
});

app.use("/api/user", userRouter);
app.use("/api/auth", authRouter);
app.use("/api/interview", interviewRouter);
app.use("/api/payment", paymentRouter);

app.use((error, req, res, next) => {
  if (res.headersSent) return next(error);
  console.error(req.path, error.name, error.code);
  if (error.code === "LIMIT_FILE_SIZE" || error.status === 413) {
    return res.status(413).json({ message: "Upload too large. Choose a smaller file." });
  }
  if (error.status === 400 || error.name === "MulterError") {
    return res.status(400).json({ message: "Invalid request." });
  }
  res.status(500).json({ message: "Server error. Please try again." });
});

export default app;
if (!process.env.VERCEL && process.env.NODE_ENV !== "test") {
  const port = process.env.PORT || 8000;
  app.listen(port, () => console.log("Server running on port", port));
}
