import { fileURLToPath } from "url";
import { dirname, join } from "path";
import dotenv from "dotenv";

// Recreate __dirname
const loadEnv = () => {
  const __filename = fileURLToPath(import.meta.url);
  const __dirname = dirname(__filename);

  // Load .env file
  dotenv.config({ path: join(__dirname, "../.env") });
};

export default loadEnv;
