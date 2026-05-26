import { execFile } from "child_process";
import { fileURLToPath } from "url";
import path from "path";
import fs from "fs";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const scriptPath = path.resolve(__dirname, "../../remove.py");

export const removeBackground = (filePath) => {
  return new Promise((resolve, reject) => {
    const outputPath = path.join(
      path.dirname(filePath),
      `${path.parse(filePath).name}-no-bg.png`
    );

    // Using execFile is much safer than exec on Windows.
    // It prevents shell parsing issues with spaces or backslashes in paths.
    execFile("python", [scriptPath, filePath, outputPath], (err, stdout, stderr) => {
      if (err) {
        console.error("❌ Python Execution Failed");
        console.error("STDERR:", stderr);
        console.error("STDOUT:", stdout);
        
        const errorMsg = stderr || stdout || err.message;
        return reject(new Error(errorMsg));
      }

      console.log("✅ Background removal success");
      console.log("📄 Output file:", outputPath);
      console.log("🐍 Python output:", stdout);

      // Verify that the output file was successfully created
      if (!fs.existsSync(outputPath)) {
        return reject(new Error("Python execution succeeded but output file was not created."));
      }

      try {
        // Read the file content into a buffer as expected by uploadController
        const buffer = fs.readFileSync(outputPath);
        
        // Clean up the temporary python output file to save space
        fs.unlinkSync(outputPath);
        
        resolve(buffer);
      } catch (readErr) {
        reject(readErr);
      }
    });
  });
};