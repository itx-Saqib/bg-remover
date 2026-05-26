import dotenv from "dotenv";
import path from "path";
import { fileURLToPath } from "url";
import app from "./app.js";
import connectDB from "./config/db.js";
import { startCleanupJob } from "./jobs/cleanupJob.js";
import { startSubscriptionJob } from "./jobs/subscriptionJob.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

// Load backend/.env, then optional repo-root .env (monorepo)
dotenv.config({ path: path.join(__dirname, "../.env") });
dotenv.config({ path: path.join(__dirname, "../../.env") });

// Handle uncaught exceptions (e.g. referencing an undefined variable)
process.on("uncaughtException", (err) => {
  console.error("CRITICAL: Uncaught Exception detected! Shutting down...");
  console.error(err.name, err.message, err.stack);
  process.exit(1);
});

// Connect to Database
connectDB();

// Start periodic temp file cleanup jobs
startCleanupJob();
startSubscriptionJob();

// Start Server Listening
const PORT = process.env.PORT || 5000;
const server = app.listen(PORT, () => {
  console.log(
    `[Server] SnapCut API running in [${process.env.NODE_ENV}] mode on port ${PORT}`
  );
});

// Handle unhandled promise rejections (e.g. database disconnect)
process.on("unhandledRejection", (err) => {
  console.error("CRITICAL: Unhandled Promise Rejection! Shutting down gracefully...");
  console.error(err.name, err.message);
  server.close(() => {
    process.exit(1);
  });
});
