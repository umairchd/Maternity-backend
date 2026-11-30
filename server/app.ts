import "dotenv/config";
import express, { type Express } from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import compression from "compression";
import cookieParser from "cookie-parser";
import { requestId } from "./middlewares/requestId";
import { errorHandler, notFoundHandler } from "./middlewares/errorHandler";
import { logger } from "./utils/logger";
import { apiLimiter } from "./middlewares/rateLimiter";
import { sanitizeInput } from "./middlewares/inputSanitizer";
import { corsOptions } from "./config/cors";
import { buildCspDirectives } from "./config/csp";
import { uploadDir } from "./config/multer.config";
import router from "./routes";
import { appConfig } from "./config/app.config";
import { isServerless } from "./config/platform";
import { prisma } from "./db/prisma";
import { registerOutboxHandlers } from "./modules/shared/outbox/outbox.handlers";
import { startOutboxRelay } from "./modules/shared/outbox/outbox.service";

declare global {
  namespace Express {
    interface Request {
      rawBody?: Buffer;
    }
  }
}

const app: Express = express();

if (appConfig.isProduction) {
  app.set("trust proxy", 1);
}

app.use(
  helmet({
    contentSecurityPolicy: appConfig.isProduction
      ? { directives: buildCspDirectives() }
      : false,
    crossOriginResourcePolicy: { policy: "cross-origin" },
  })
);
app.use(requestId);
app.use(compression());

if (!appConfig.isDevelopment) {
  app.use(apiLimiter);
}

app.use(cors(corsOptions));
app.use(cookieParser());
app.use(
  "/uploads",
  express.static(uploadDir, {
    maxAge: "365d",
    immutable: true,
    fallthrough: false,
  })
);

const isMultipart = (req: express.Request) =>
  (req.headers["content-type"] || "").includes("multipart/form-data");

const jsonParser = express.json({
  limit: "100kb",
  verify: (req, _res, buf) => {
    (req as express.Request).rawBody = buf;
  },
});
const urlencodedParser = express.urlencoded({ extended: true, limit: "100kb" });

app.use((req, res, next) =>
  isMultipart(req) ? next() : jsonParser(req, res, next)
);
app.use((req, res, next) =>
  isMultipart(req) ? next() : urlencodedParser(req, res, next)
);

app.use(sanitizeInput);
if (appConfig.isDevelopment) {
  app.use(morgan("dev"));
} else {
  app.use(
    morgan("combined", {
      stream: { write: (message: string) => logger.info(message.trim()) },
    })
  );
}

let initialization: Promise<Express> | null = null;

export function initializeApp(): Promise<Express> {
  initialization ??= buildApp();
  return initialization;
}

async function buildApp(): Promise<Express> {
  prisma.$connect().catch((err: unknown) =>
    logger.error("Prisma prewarm failed", {
      error: err instanceof Error ? err.message : String(err),
    })
  );

  registerOutboxHandlers();
  if (!isServerless) {
    startOutboxRelay();
  }

  app.use(appConfig.apiPrefix, router);
  app.use(appConfig.apiPrefix, notFoundHandler);
  app.use(errorHandler);

  return app;
}

export default app;
