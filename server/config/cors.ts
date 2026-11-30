import type { CorsOptions } from "cors";
import { appConfig } from "./app.config";
import { platformOrigins } from "./platform";
import { ApiError } from "../utils/ApiError";

const isDev = appConfig.nodeEnv === "development";

const allowedOrigins = [
  ...appConfig.frontendUrl.split(",").map((origin) => origin.trim()),
  ...platformOrigins,
].filter(Boolean);

export const corsOptions: CorsOptions = {
  origin(origin, callback) {
    if (isDev || !origin || allowedOrigins.includes(origin)) {
      callback(null, true);
      return;
    }
    callback(new ApiError(403, "Origin not allowed"));
  },
  credentials: true,
  methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
  exposedHeaders: ["X-Request-ID"],
};
