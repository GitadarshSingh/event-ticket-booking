import "dotenv/config";
import { createApp } from "./app";

// Read the port from .env, fall back to 3000 if it is not set.
const port = Number(process.env.PORT) || 3000;

createApp().listen(port, () => {
  console.log(`Server running on http://localhost:${port}`);
});