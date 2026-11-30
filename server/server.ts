import "dotenv/config";
import { createServer } from "http";
import { initializeApp } from "./app";
import { logger } from "./utils/logger";
import { serveStatic } from "./static";
import { appConfig } from "./config/app.config";
import { prisma } from "./db/prisma";
import { initJobs, closeJobs } from "./jobs";
import { stopOutboxRelay } from "./modules/shared/outbox/outbox.service";

const SHUTDOWN_TIMEOUT_MS = 10_000;

const errorMessage = (err: unknown) =>
  err instanceof Error ? err.message : String(err);

const startServer = async () => {
  try {
    const app = await initializeApp();
    const httpServer = createServer(app);

    if (appConfig.isProduction) {
      serveStatic(app);
      logger.info("Static file serving enabled");
    } else {
      const { setupVite } = await import("./vite");
      await setupVite(httpServer, app);
      logger.info("Vite dev server initialized");
    }

    initJobs();

    httpServer.listen({ port: appConfig.port, host: "0.0.0.0" }, () => {
      logger.info(
        `Server running in ${appConfig.nodeEnv} mode on port ${appConfig.port}`
      );
      logger.info(`API available at http://localhost:${appConfig.port}/api`);
    });

    const gracefulShutdown = async (signal: string) => {
      logger.info(`${signal} received. Closing server gracefully...`);
      setTimeout(() => {
        logger.error("Forcing shutdown after timeout");
        process.exit(1);
      }, SHUTDOWN_TIMEOUT_MS).unref();

      stopOutboxRelay();
      closeJobs();

      httpServer.close(async () => {
        logger.info("HTTP server closed");
        try {
          await prisma.$disconnect();
          process.exit(0);
        } catch (err) {
          logger.error("Error during shutdown", { error: errorMessage(err) });
          process.exit(1);
        }
      });
    };

    process.on("SIGTERM", () => void gracefulShutdown("SIGTERM"));
    process.on("SIGINT", () => void gracefulShutdown("SIGINT"));

    process.on("uncaughtException", (err) => {
      logger.error("Uncaught exception — shutting down", {
        error: err.message,
        stack: err.stack,
      });
      process.exit(1);
    });
  } catch (error) {
    logger.error("Failed to start server", { error: errorMessage(error) });
    process.exit(1);
  }
};

process.on("unhandledRejection", (err: unknown) => {
  logger.error("Unhandled rejection — shutting down", {
    error: errorMessage(err),
  });
  process.exit(1);
});

void startServer();
