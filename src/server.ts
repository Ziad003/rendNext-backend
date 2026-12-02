
import "dotenv/config";
import app from "./app.js";
import config from "./config/index.js";

const PORT = config.port || 5000;

const server = app.listen(PORT, () => {
  console.log(`RentNest server running on port ${PORT}`);
});

process.on("unhandledRejection", (error) => {
  console.error("Unhandled Rejection:", error);

  server.close(() => {
    process.exit(1);
  });
});
