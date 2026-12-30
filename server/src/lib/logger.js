import fs from "node:fs";
import path from "node:path";
import pino from "pino";

const logsDir = path.resolve(process.cwd(), "logs");
fs.mkdirSync(logsDir, { recursive: true });

export const logFilePath = path.join(logsDir, "server.txt");

const destination = pino.destination({
  dest: logFilePath,
  mkdir: true,
  sync: false,
});

const logger = pino(
  {
    level:
      process.env.LOG_LEVEL ||
      (process.env.NODE_ENV === "production" ? "info" : "debug"),
    redact: {
      paths: [
        "req.headers.authorization",
        "req.headers.cookie",
        "res.headers['set-cookie']",
      ],
      censor: "[Redacted]",
    },
  },
  destination,
);

export default logger;
