import { env } from "./config/env.js";
import { logger } from "./config/logger.js";
import { createApp } from "./app.js";
import { initFulfilmentQueue, shutdownFulfilmentQueue } from "./queue/fulfilmentQueue.js";

initFulfilmentQueue();

const app = createApp();

const server = app.listen(env.PORT, () => {
  logger.info("Nowear POD backend listening", {
    port: env.PORT,
    storageMode: env.STORAGE_MODE,
    queueMode: env.QUEUE_MODE,
    podProvider: env.POD_PROVIDER,
  });
});

async function gracefulShutdown(signal: string) {
  logger.info("Received shutdown signal", { signal });
  await shutdownFulfilmentQueue();
  server.close(() => {
    process.exit(0);
  });
}

process.on("SIGINT", () => void gracefulShutdown("SIGINT"));
process.on("SIGTERM", () => void gracefulShutdown("SIGTERM"));
