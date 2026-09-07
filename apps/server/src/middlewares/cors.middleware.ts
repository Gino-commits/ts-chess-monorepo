import cors from "cors";
import { envs } from "../config/envs.js";

export const corsMiddleware = ({ acceptedOrigins = envs.ACCEPTED_ORIGINS } = {}) =>
  cors({
    origin: (origin, callback) => {
      if (!origin) {
        return callback(null, true);
      }

      if (acceptedOrigins.includes(origin)) {
        return callback(null, true);
      }

      return callback(new Error(`Origin ${origin} not allowed by CORS`));
    },

    methods: ["GET", "POST", "DELETE", "PATCH"],

    allowedHeaders: ["Content-Type", "Authorization"],

    credentials: true,

    maxAge: 86400,

    optionsSuccessStatus: 200, // For legacy browsers compatibility
  });
