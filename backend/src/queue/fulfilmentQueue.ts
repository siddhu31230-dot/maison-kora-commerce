import { Queue, Worker } from "bullmq";
import IORedis from "ioredis";
import { env } from "../config/env.js";
import { logger } from "../config/logger.js";
import { processOrderFulfilmentJob } from "../services/fulfilmentService.js";

const QUEUE_NAME = "pod-fulfilment";

let bullQueue: Queue | null = null;
let bullWorker: Worker | null = null;
let redisConn: IORedis | null = null;

export function initFulfilmentQueue() {
  if (env.QUEUE_MODE !== "bullmq" || !env.REDIS_URL) {
    logger.info("Fulfilment queue initialized in in-process dev mode", {
      queueMode: env.QUEUE_MODE,
    });
    return;
  }

  try {
    redisConn = new IORedis(env.REDIS_URL, { maxRetriesPerRequest: null });
    bullQueue = new Queue(QUEUE_NAME, { connection: redisConn });
    bullWorker = new Worker(
      QUEUE_NAME,
      async (job) => {
        const result = await processOrderFulfilmentJob(job.data.orderId as string);
        if (!result.success) {
          throw new Error(result.error || "Fulfilment failed");
        }
        return result;
      },
      { connection: redisConn }
    );

    bullWorker.on("failed", (job, err) => {
      logger.error("BullMQ fulfilment job failed", {
        jobId: job?.id,
        orderId: job?.data?.orderId,
        error: err.message,
      });
    });

    logger.info("Fulfilment queue initialized with BullMQ + Redis");
  } catch (err) {
    logger.warn("Failed to initialize BullMQ; falling back to in-process fulfilment runner", {
      error: err instanceof Error ? err.message : "unknown",
    });
    bullQueue = null;
  }
}

export async function enqueueFulfilmentJob(orderId: string): Promise<void> {
  if (bullQueue) {
    await bullQueue.add(
      "submit-order",
      { orderId },
      {
        jobId: `fulfil-${orderId}`,
        attempts: 3,
        backoff: { type: "exponential", delay: 5000 },
        removeOnComplete: true,
      }
    );
    return;
  }

  // In-process async queue runner for local dev / test without Redis
  setImmediate(async () => {
    try {
      await processOrderFulfilmentJob(orderId);
    } catch (err) {
      logger.error("In-process fulfilment job crashed", {
        orderId,
        error: err instanceof Error ? err.message : "unknown",
      });
    }
  });
}

export async function shutdownFulfilmentQueue() {
  await bullWorker?.close();
  await bullQueue?.close();
  await redisConn?.quit();
}
