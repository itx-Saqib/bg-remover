import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Target upload directory
const uploadDir = path.join(__dirname, "../uploads");

/**
 * Cleanup temp files older than a certain duration (e.g. 15 minutes)
 * @param {Number} maxAgeMs Maximum age in milliseconds (default 15 mins)
 */
export const cleanTempFiles = (maxAgeMs = 15 * 60 * 1000) => {
  if (!fs.existsSync(uploadDir)) {
    return;
  }

  fs.readdir(uploadDir, (err, files) => {
    if (err) {
      console.error(`[Cleanup Job Error] Could not read directory: ${err.message}`);
      return;
    }

    const now = Date.now();
    let deletedCount = 0;

    files.forEach((file) => {
      // Never delete the .gitkeep file
      if (file === ".gitkeep") return;

      const filePath = path.join(uploadDir, file);
      
      fs.stat(filePath, (statErr, stats) => {
        if (statErr) {
          console.error(`[Cleanup Job Error] Could not stat file ${file}: ${statErr.message}`);
          return;
        }

        const fileAge = now - stats.mtimeMs;
        if (fileAge > maxAgeMs) {
          fs.unlink(filePath, (unlinkErr) => {
            if (unlinkErr) {
              console.error(`[Cleanup Job Error] Could not delete file ${file}: ${unlinkErr.message}`);
            } else {
              deletedCount++;
            }
          });
        }
      });
    });

    if (deletedCount > 0) {
      console.log(`[Cleanup Job] Cleaned up ${deletedCount} orphaned temporary file(s).`);
    }
  });
};

/**
 * Starts the cleanup job interval
 * @param {Number} intervalMs Interval frequency in milliseconds (default: every 1 hour)
 */
export const startCleanupJob = (intervalMs = 60 * 60 * 1000) => {
  console.log(`[Cleanup Job] Initialized. Sweeping temp uploads folder every hour.`);
  
  // Run once immediately on start
  cleanTempFiles();

  // Schedule interval
  setInterval(() => {
    try {
      cleanTempFiles();
    } catch (err) {
      console.error(`[Cleanup Job Exception]: ${err.message}`);
    }
  }, intervalMs);
};
